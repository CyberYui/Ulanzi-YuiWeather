// Ulanzi Deck 天气插件 —— 主服务（CodePath 指向打包产物 dist/app.js）
// 协议：Studio 通过 WebSocket 下发 add / setactive / run，插件回 state。
// 运行：node dist/app.js <ws-ip> <ws-port> <lang>
// 键面只画两行（图标+度数 / 天气+地名），细节经 sendToPropertyInspector 推给设置页。
import WebSocket from "ws";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";

const UUID = "com.ulanzi.ulanzistudio.weather";
const WS_IP = process.argv[2] || "127.0.0.1";
const WS_PORT = process.argv[3] || "3906";
const LANG = process.argv[4] || "zh_CN";
const WS_URL = "ws://" + WS_IP + ":" + WS_PORT;

// 插件根目录：从脚本路径里找以 ulanziPlugin 结尾的那一段
function pluginRoot(script) {
  const sep = script.includes("\\") ? "\\" : "/";
  const parts = script.split(sep);
  const i = parts.findIndex((p) => p.endsWith("ulanziPlugin"));
  if (i >= 0) return parts.slice(0, i + 1).join("/");
  return path.dirname(script);
}
const ROOT = pluginRoot(process.argv[1] || "");
const CACHE_FILE = path.join(ROOT, "cache.json");
const SETTINGS_FILE = path.join(ROOT, "settings.json");

const DEFAULTS = { city: "北京", refreshMin: 15, unit: "c", showCity: true };
const T = {
  "zh_CN": { offline: "离线", nodata: "无数据", updated: "更新", feels: "体感" },
  "en": { offline: "OFFLINE", nodata: "NO DATA", updated: "UPD", feels: "FEELS" }
};
const STR = T[LANG] || T.zh_CN;

// WMO 天气码 -> 短语
const WMO = {
  0: "晴", 1: "晴间多云", 2: "多云", 3: "阴",
  45: "雾", 48: "雾凇",
  51: "毛毛雨", 53: "毛毛雨", 55: "毛毛雨",
  56: "冻毛毛雨", 57: "冻毛毛雨",
  61: "小雨", 63: "中雨", 65: "大雨",
  66: "冻雨", 67: "冻雨",
  71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒",
  80: "阵雨", 81: "强阵雨", 82: "暴雨",
  85: "阵雪", 86: "阵雪",
  95: "雷阵雨", 96: "雷阵雨伴冰雹", 99: "雷阵雨伴冰雹"
};

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJson(file, obj) {
  try { fs.writeFileSync(file, JSON.stringify(obj, null, 2)); } catch (e) {
    console.log("[weather] write " + file + " failed: " + e.message);
  }
}
function config() {
  return Object.assign({}, DEFAULTS, readJson(SETTINGS_FILE, {}));
}

let cooldownUntil = 0;

// Open-Meteo 的 geocoding 主机同时有 A/AAAA 记录，本机 IPv6 不通；
// 部分 Node（含 Studio 自带 v20）的 undici 不会自动回退到 IPv4，
// 直接 fetch 会立刻 fetch failed。这里改用 node:https 并强制 family:4。
function getJSON(url) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch (e) { return reject(new Error("bad url")); }
    const mod = u.protocol === "http:" ? http : https;
    const req = mod.request({
      host: u.hostname,
      port: u.port || (u.protocol === "http:" ? 80 : 443),
      path: u.pathname + u.search,
      method: "GET",
      family: 4,
      timeout: 12000,
      headers: {
        "User-Agent": "ulanzi-deck-weather/1.0 (local key-face plugin)",
        "Host": u.hostname,
        "Accept": "application/json"
      }
    }, (res) => {
      const status = res.statusCode || 0;
      if (status === 429) {
        cooldownUntil = Date.now() + 5 * 60 * 1000;
        res.resume();
        return reject(new Error("HTTP 429 (rate limited, cool down 5min)"));
      }
      if (status < 200 || status >= 300) {
        res.resume();
        return reject(new Error("HTTP " + status));
      }
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (d) => { body += d; });
      res.on("end", () => {
        try { resolve(JSON.parse(body)); }
        catch (e) { reject(new Error("bad json: " + e.message)); }
      });
    });
    req.on("error", (e) => reject(new Error(e.message)));
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
    req.end();
  });
}

// 离线城市表优先：内置常用国内外城市，不依赖 geocoding 域名可达。
// 表里没有的城市才回退到 geocoding（失败则由上层回退缓存）。
async function locate(city) {
  const hit = lookupCity(city);
  if (hit) return { lat: hit.lat, lon: hit.lon, name: hit.name };
  try {
    const u = "https://geocoding-api.open-meteo.com/v1/search?name="
      + encodeURIComponent(city) + "&count=1&language=zh&format=json";
    const j = await getJSON(u);
    const r = j.results && j.results[0];
    if (r) return { lat: r.latitude, lon: r.longitude, name: r.name || city };
  } catch (e) {
    console.log("[weather] geocoding fallback failed: " + e.message);
  }
  throw new Error("city not found: " + city);
}

async function loadWeather(cfg) {
  const loc = await locate(cfg.city);
  const u = "https://api.open-meteo.com/v1/forecast?latitude=" + loc.lat
    + "&longitude=" + loc.lon
    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code"
    + "&daily=temperature_2m_max,temperature_2m_min"
    + "&timezone=auto&forecast_days=1";
  const j = await getJSON(u);
  const c = j.current || {};
  const d = j.daily || {};
  const hi = Array.isArray(d.temperature_2m_max) ? d.temperature_2m_max[0] : null;
  const lo = Array.isArray(d.temperature_2m_min) ? d.temperature_2m_min[0] : null;
  return {
    temp: Math.round(c.temperature_2m ?? 0),
    feels: Math.round(c.apparent_temperature ?? 0),
    hum: c.relative_humidity_2m ?? 0,
    code: c.weather_code ?? -1,
    cond: WMO[c.weather_code] || "未知",
    hi: hi === null || hi === undefined ? null : Math.round(hi),
    lo: lo === null || lo === undefined ? null : Math.round(lo),
    city: loc.name,
    at: new Date().toISOString(),
    offline: false
  };
}

import { svgPng as renderSvg, svgText as renderText } from "./render.mjs";
import { lookupCity } from "./cities.mjs";

function svgPng(w, cfg) { return renderSvg(w, cfg, STR); }
function svgText(msg) { return renderText(msg, STR); }

// ---------- 状态推送 ----------
// 已激活的键（键面）与已连接的设置页（inspector）
const activeCtx = new Set();
const piCtxs = new Set();
function ctxKey(m) { return [m.uuid, m.key, m.actionid].join("___"); }
function parseCtx(k) { const [uuid, key, actionid] = k.split("___"); return { uuid, key, actionid }; }

let last = null;
async function renderAndPush(ctx, cfg) {
  let w;
  const cached = readJson(CACHE_FILE, null);
  const inCooldown = Date.now() < cooldownUntil;
  if (inCooldown) {
    // 限流冷却期内一律用缓存，避免把额度继续打爆
    w = cached
      ? Object.assign({}, cached, { offline: true })
      : { temp: null, cond: STR.nodata, at: new Date().toISOString(), offline: true, city: cfg.city };
  } else {
    try {
      w = await loadWeather(cfg);
      writeJson(CACHE_FILE, w);
    } catch (e) {
      console.log("[weather] fetch failed: " + e.message + " -> cache");
      const c = readJson(CACHE_FILE, null);
      w = c ? Object.assign({}, c, { offline: true })
            : { temp: null, cond: STR.nodata, at: new Date().toISOString(), offline: true, city: cfg.city };
    }
  }
  last = w;
  const data = w.temp === null ? svgText(STR.nodata) : svgPng(w, cfg);
  sendState(ctx, data);
  pushDetail(w, cfg);
}

function sendState(ctx, data) {
  rawSend({
    cmd: "state",
    param: { statelist: [{ uuid: ctx.uuid, key: ctx.key, type: 1, actionid: ctx.actionid, data }] }
  });
}

// 细节推给设置页（高低温/湿度/体感/更新时间）
function pushDetail(w, cfg) {
  const payload = { weather: w, cfg: config() };
  const targets = new Set([...piCtxs, ...activeCtx]);
  if (!targets.size && lastCtx) targets.add(lastCtx);
  for (const k of targets) {
    const c = parseCtx(k);
    rawSend({
      cmd: "sendToPropertyInspector",
      uuid: c.uuid, key: c.key, actionid: c.actionid,
      payload
    });
  }
}

function rawSend(obj) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(obj));
    console.log("[weather] -> " + obj.cmd);
  }
}

// ---------- 设置归一化 ----------
function normalizeParam(p) {
  const out = {};
  if (p.city !== undefined && p.city !== null && String(p.city).trim()) {
    out.city = String(p.city).trim();
  }
  if (p.unit !== undefined) out.unit = p.unit === "f" ? "f" : "c";
  if (p.showCity !== undefined) {
    out.showCity = p.showCity === true || String(p.showCity) === "1" || String(p.showCity) === "true";
  }
  if (p.refreshMin !== undefined) {
    const n = parseInt(p.refreshMin, 10);
    if (Number.isFinite(n) && n > 0) out.refreshMin = Math.min(1440, n);
  }
  return out;
}

// ---------- WebSocket ----------
let ws = null;
let timer = null;
let cfg = config();
let lastCtx = null;

function connect() {
  console.log("[weather] connect " + WS_URL + " as " + UUID);
  ws = new WebSocket(WS_URL);
  ws.on("open", () => rawSend({ code: 0, cmd: "connected", uuid: UUID }));
  ws.on("message", (buf) => onMessage(JSON.parse(buf.toString())));
  ws.on("close", () => { console.log("[weather] closed, reconnect"); setTimeout(connect, 1500); });
  ws.on("error", (e) => console.log("[weather] ws error: " + e.message));
}

function restartTimer() {
  if (timer) clearInterval(timer);
  const min = Math.max(1, cfg.refreshMin || 15);
  timer = setInterval(() => {
    for (const k of Array.from(activeCtx)) {
      renderAndPush(parseCtx(k), cfg);
    }
  }, min * 60 * 1000);
  console.log("[weather] timer " + min + "min");
}

function onMessage(m) {
  // 上位机对每条消息都会回一份带 code 的回执（replay），那不是新指令
  if (m.code !== undefined) return;
  const cmd = m.cmd;
  console.log("[weather] <- " + cmd + " " + JSON.stringify(m).slice(0, 180));
  if (cmd === "connected") { rawSend({ code: 0, cmd: "connected" }); return; }
  if (cmd === "init") return;
  if (cmd === "add" || cmd === "setactive") {
    if (m.key) { activeCtx.add(ctxKey(m)); lastCtx = ctxKey(m); }
    if (!m.param || Object.keys(m.param).length === 0) {
      rawSend({ cmd: "paramfromplugin", uuid: m.uuid, key: m.key, actionid: m.actionid, param: cfg });
    }
    renderAndPush(m, cfg);
    return;
  }
  if (cmd === "getSettings") {
    if (m.key) piCtxs.add(ctxKey(m));
    rawSend({ cmd: "didReceiveSettings", uuid: m.uuid, key: m.key, actionid: m.actionid, settings: cfg });
    return;
  }
  if (cmd === "sendToPlugin") {
    const p = m.payload || {};
    if (p.action === "weatherDetail") {
      if (m.key) { piCtxs.add(ctxKey(m)); activeCtx.add(ctxKey(m)); }
      renderAndPush({ uuid: m.uuid, key: m.key, actionid: m.actionid }, cfg);
    }
    return;
  }
  if (cmd === "paramfromplugin") {
    if (m.key) piCtxs.add(ctxKey(m));
  }
  if (cmd === "run" || cmd === "paramfromapp" || cmd === "paramfromplugin") {
    if (m.key) { activeCtx.add(ctxKey(m)); lastCtx = ctxKey(m); }
    if (m.param && Object.keys(m.param).length) {
      const patch = normalizeParam(m.param);
      if (Object.keys(patch).length) {
        cfg = Object.assign({}, cfg, patch);
        writeJson(SETTINGS_FILE, cfg);
        restartTimer();
        console.log("[weather] cfg " + JSON.stringify(cfg));
      }
    }
    renderAndPush(m, cfg);
    return;
  }
  if (cmd === "clear") { return; }
}

connect();
restartTimer();
