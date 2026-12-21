// Ulanzi Deck 天气插件 —— 主服务（CodePath 指向打包产物 dist/app.js）
// 协议：Studio 通过 WebSocket 下发 add / setactive / run，插件回 state。
// 运行：node dist/app.js <ws-ip> <ws-port> <lang>
// 键面只画两行（图标+度数 / 天气+地名），细节经 sendToPropertyInspector 推给设置页。
import WebSocket from "ws";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import { normalizeLang, strings, condText, cityName } from "./i18n.mjs";
import { svgPng, svgText } from "./render.mjs";
import { lookupCity, toLocation } from "./cities.mjs";
import { ctxKeyOf, readStore, writeStore, configFor, mergeCtx, normalizeParam } from "./config.mjs";

const UUID = "com.ulanzi.ulanzistudio.weather";
const WS_IP = process.argv[2] || "127.0.0.1";
const WS_PORT = process.argv[3] || "3906";
const LANG = normalizeLang(process.argv[4]);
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

const STR = strings(LANG);

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJson(file, obj) {
  // 先写临时文件再改名。直接 writeFileSync 的窗口期内进程被杀，settings.json 会
  // 剩半个 JSON，readStore 解析失败就整份丢掉 —— 所有键一起回落到默认城市（北京），
  // 表现就是「隔一段时间所有键变成同一个城市」。
  const tmp = file + ".tmp";
  try {
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) {
    console.log("[weather] write " + file + " failed: " + e.message);
    try { fs.unlinkSync(tmp); } catch (_) {}
  }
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
      timeout: 6000,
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
async function locate(city, lang) {
  const hit = lookupCity(city);
  if (hit) return toLocation(hit);
  try {
    const u = "https://geocoding-api.open-meteo.com/v1/search?name="
      + encodeURIComponent(city) + "&count=1&language=" + ((lang || LANG) === "en" ? "en" : "zh") + "&format=json";
    const j = await getJSON(u);
    const r = j.results && j.results[0];
    if (r) return { lat: r.latitude, lon: r.longitude, name: r.name || city };
  } catch (e) {
    console.log("[weather] geocoding fallback failed: " + e.message);
  }
  throw new Error("city not found: " + city);
}

async function loadWeather(cfg, lang) {
  const loc = await locate(cfg.city, lang);
  const u = "https://api.open-meteo.com/v1/forecast?latitude=" + loc.lat
    + "&longitude=" + loc.lon
    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation"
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
    wind: c.wind_speed_10m ?? null,
    precip: c.precipitation ?? null,
    code: c.weather_code ?? -1,
    cond: condText(c.weather_code, lang || LANG),
    hi: hi === null || hi === undefined ? null : Math.round(hi),
    lo: lo === null || lo === undefined ? null : Math.round(lo),
    city: cityName(loc, lang || LANG),
    isDay: c.is_day === 1,
    tz: j.timezone || null,
    at: new Date().toISOString(),
    offline: false
  };
}

// ---------- 上下文 ----------
// 每个键一份配置、一份天气、一个定时器；不再有「全局那一份」
const activeCtx = new Set();     // 键面（有上下文的 key）
const piCtxs = new Set();        // 设置页（连着 inspector 的 key）
const ctxById = new Map();       // ctxKey -> {uuid,key,actionid}
const weatherByCtx = new Map();  // ctxKey -> {w, at}
const langByCtx = new Map();     // ctxKey -> 键面正在使用的界面语言
// 界面语言是 Studio 的全局设置（每个设置页读的是同一个 navigator.language），
// 不是每个键各有一份。所以只要有一个设置页上报，就当成全局切换。
let studioLang = null;
const timers = new Map();        // ctxKey -> {id, ms}

function rememberCtx(m) {
  if (!m || !m.key) return null;
  const k = ctxKeyOf(m);
  ctxById.set(k, { uuid: m.uuid, key: m.key, actionid: m.actionid });
  // argv[4] 实测恒为 zh-CN（Studio 写死），不能当权威；设置页上报过的语言优先保留。
  if (!langByCtx.has(k)) langByCtx.set(k, studioLang || LANG);
  return k;
}

let last = null;

// 缓存里的 cond / city 是「上次画它时的语言」写死的字符串，换语言必须重算，
// 否则英文界面里会看到 “Overcast · 西宁” 这种一半英文一半中文的键面。
function relabel(w, cfg, lang) {
  const hit = lookupCity(cfg && cfg.city) || { n: cfg && cfg.city };
  const out = Object.assign({}, w, { city: cityName(hit, lang) });
  if (typeof out.code === "number") out.cond = condText(out.code, lang);
  return out;
}

// reuse=true 时直接用已算好的天气重画（不联网），用于切界面语言、重连、休眠唤醒：
// 语言变了但数据不用重新请求，键面要立刻跟上。
async function renderAndPush(ctx, cfg, lang, reuse) {
  const L2 = lang || LANG;
  const k = ctxKeyOf(ctx);
  let w = null;
  const cached = readJson(CACHE_FILE, null);
  const inCooldown = Date.now() < cooldownUntil;
  const remembered = weatherByCtx.get(k);
  if (reuse && remembered && remembered.w && Date.now() - remembered.at < 3600000) {
    w = remembered.w;
  } else if (process.env.YUI_WEATHER_OFFLINE === "1" || inCooldown) {
    // 限流冷却期内一律用缓存，避免把额度继续打爆
    w = cached
      ? Object.assign({}, cached, { offline: true })
      : { temp: null, cond: STR.nodata, at: new Date().toISOString(), offline: true };
  } else {
    try {
      w = await loadWeather(cfg, L2);
      writeJson(CACHE_FILE, w);
    } catch (e) {
      console.log("[weather] fetch failed: " + e.message + " -> cache");
      const c = readJson(CACHE_FILE, null);
      w = c ? Object.assign({}, c, { offline: true })
            : { temp: null, cond: STR.nodata, at: new Date().toISOString(), offline: true };
    }
  }
  w = relabel(w, cfg, L2);
  last = w;
  weatherByCtx.set(k, { w, at: Date.now() });
  const data = w.temp === null ? svgText(STR.nodata, L2) : svgPng(w, cfg, L2);
  sendState(ctx, data);
  // 只回给这个键自己的设置页：广播会让每个设置页都显示最后一次编辑的城市
  if (piCtxs.has(k)) sendDetail(k, w);
}

// renderAndPush 是 async，而调用点全是「发出去就不管」。以前任何一处抛错都会变成
// unhandledRejection —— Node 20 默认直接退出进程，现象是键面全黑、要重启 Studio。
function paint(ctx, cfg, lang, reuse) {
  if (!ctx) return;
  renderAndPush(ctx, cfg, lang, reuse).catch((e) => {
    console.log("[weather] paint failed: " + (e && e.message));
  });
}

function sendState(ctx, data) {
  rawSend({
    cmd: "state",
    param: { statelist: [{ uuid: ctx.uuid, key: ctx.key, type: 1, actionid: ctx.actionid, data }] }
  });
}

// 细节推给「这个键自己」的设置页（高低温/湿度/体感/更新时间）
function sendDetail(k, w) {
  const c = ctxById.get(k);
  if (!c || !w) return;
  rawSend({
    cmd: "sendToPropertyInspector",
    uuid: c.uuid, key: c.key, actionid: c.actionid,
    payload: { weather: w, cfg: configFor(store, k), lang: langByCtx.get(k) || LANG, tz: w.tz }
  });
}

function rawSend(obj) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(obj));
    console.log("[weather] -> " + obj.cmd);
  }
}

// ---------- WebSocket ----------
let ws = null;
// 配置按上下文分份；旧扁平文件由 readStore 搬进 legacy 当全局兜底
let store = readStore(readJson(SETTINGS_FILE, null));

function saveStore() {
  writeJson(SETTINGS_FILE, writeStore(store));
}

function connect() {
  console.log("[weather] connect " + WS_URL + " as " + UUID);
  ws = new WebSocket(WS_URL);
  ws.on("open", () => {
    rawSend({ code: 0, cmd: "connected", uuid: UUID });
    // 休眠唤醒/掉线重连后 Studio 不一定重发 add：先按每个键自己的配置重画一次，
    // 用缓存先顶住，用户不用逐个按键去点。
    for (const k of activeCtx) {
      const c = ctxById.get(k);
      if (c) paint(c, configFor(store, k), langByCtx.get(k), true);
    }
  });
  ws.on("message", (buf) => {
    let m;
    try { m = JSON.parse(buf.toString()); } catch (e) {
      console.log("[weather] bad frame: " + e.message);
      return;
    }
    try {
      onMessage(m);
    } catch (e) {
      console.log("[weather] handle " + (m && m.cmd) + " failed: " + e.message);
    }
  });
  ws.on("close", () => { console.log("[weather] closed, reconnect"); setTimeout(connect, 1500); });
  ws.on("error", (e) => console.log("[weather] ws error: " + e.message));
}

// 每个键按自己的刷新间隔跑；改配置只重建那个键的定时器
function ensureTimer(k, cfg) {
  if (!k) return;
  const ms = Math.max(1, Number(cfg.refreshMin) || 15) * 60 * 1000;
  const cur = timers.get(k);
  if (cur && cur.ms === ms) return;
  if (cur) clearInterval(cur.id);
  const id = setInterval(() => {
    const c = ctxById.get(k);
    if (c && activeCtx.has(k)) paint(c, configFor(store, k), langByCtx.get(k), false);
  }, ms);
  timers.set(k, { id, ms });
  console.log("[weather] timer " + k + " " + Math.round(ms / 60000) + "min");
}

function dropTimer(k) {
  const t = timers.get(k);
  if (!t) return;
  clearInterval(t.id);
  timers.delete(k);
}

function onMessage(m) {
  // 上位机对每条消息都会回一份带 code 的回执（replay），那不是新指令
  if (m.code !== undefined) return;
  const cmd = m.cmd;
  console.log("[weather] <- " + cmd + " " + JSON.stringify(m).slice(0, 180));
  if (cmd === "connected") { rawSend({ code: 0, cmd: "connected" }); return; }
  if (cmd === "init") return;
  if (cmd === "add" || cmd === "setactive") {
    const k = rememberCtx(m);
    if (k) { activeCtx.add(k); ensureTimer(k, configFor(store, k)); }
    if (!m.param || Object.keys(m.param).length === 0) {
      rawSend({ cmd: "paramfromplugin", uuid: m.uuid, key: m.key, actionid: m.actionid, param: configFor(store, k) });
    }
    paint(m, configFor(store, k), langByCtx.get(k), false);
    return;
  }
  if (cmd === "getSettings") {
    const k = rememberCtx(m);
    if (k) piCtxs.add(k);
    rawSend({ cmd: "didReceiveSettings", uuid: m.uuid, key: m.key, actionid: m.actionid, settings: configFor(store, k) });
    // 设置页刚打开就该有内容，不用等下一次刷新
    const hit = weatherByCtx.get(k);
    if (hit && hit.w) sendDetail(k, hit.w);
    return;
  }
  if (cmd === "sendToPlugin") {
    const p = m.payload || {};
    if (p.action === "weatherDetail") {
      const ctx = { uuid: m.uuid, key: m.key, actionid: m.actionid };
      const k = rememberCtx(m);
      // 设置页会把 Studio 的界面语言带上来。插件进程的 argv 语言不保证跟着界面走，
      // 键面上的城市名必须按界面语言画，否则英文界面里还是「新加坡」。
      const lg = (p && p.lang) || studioLang || LANG;
      if (k) { piCtxs.add(k); activeCtx.add(k); }
      if (studioLang !== lg) {
        // 换语言：用已算好的天气重画**所有**键的键面（reuse 不联网），
        // 否则只有被选中的那个键会变英文，其余键还停在中文 —— 用户截图里
        // 就是「设置页全英文，四个键面还是 Overcast · 西宁」。
        studioLang = lg;
        for (const k2 of activeCtx) {
          langByCtx.set(k2, lg);
          const c2 = ctxById.get(k2);
          if (c2) paint(c2, configFor(store, k2), lg, true);
        }
        return;
      }
      if (k) langByCtx.set(k, lg);
      // 一分钟内算过的直接复用，避免每次切键都打一次接口
      const hit = weatherByCtx.get(k);
      if (hit && hit.w && Date.now() - hit.at < 60000) sendDetail(k, hit.w);
      else paint(ctx, configFor(store, k), lg, false);
    }
    return;
  }
  if (cmd === "paramfromplugin" && m.key) piCtxs.add(ctxKeyOf(m));
  if (cmd === "run" || cmd === "paramfromapp" || cmd === "paramfromplugin") {
    const k = rememberCtx(m);
    if (!k) return;
    activeCtx.add(k);
    if (m.param && Object.keys(m.param).length) {
      const next = mergeCtx(store, k, normalizeParam(m.param));
      if (next !== store) {
        store = next;
        saveStore();
        console.log("[weather] cfg " + k + " " + JSON.stringify(configFor(store, k)));
      }
    }
    ensureTimer(k, configFor(store, k));
    // 这里以前漏了语言参数 —— 每次点击键面都会用 argv 的 zh-CN 重画一遍，
    // 于是「切英文后过一会儿又变中文」。
    paint(m, configFor(store, k), langByCtx.get(k), false);
    return;
  }
  // 键被移除：连定时器和缓存一起清掉，否则会在后台继续请求
  if (cmd === "clear" || cmd === "remove") {
    const k = m.key ? ctxKeyOf(m) : null;
    if (k) {
      dropTimer(k);
      activeCtx.delete(k);
      piCtxs.delete(k);
      weatherByCtx.delete(k);
    }
    return;
  }
}

// 休眠唤醒检测：系统睡眠期间定时器会停摆，唤醒后第一个 tick 会出现一个远大于 5 秒的间隔。
// 这时按每个键自己的配置重画一次（先用缓存顶住，再走一次联网刷新），
// 否则要等下一个刷新周期才更新，用户看到的就是「所有键都停在同一个城市」。
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const gap = now - lastTick;
  lastTick = now;
  if (gap < 20000) return;
  console.log("[weather] resume after " + Math.round(gap / 1000) + "s, re-render " + activeCtx.size + " keys");
  for (const k of activeCtx) {
    const c = ctxById.get(k);
    if (c) paint(c, configFor(store, k), langByCtx.get(k), true);
  }
}, 5000);

// 兜底：任何漏掉 catch 的异步错误都不该让整个插件进程消失
process.on("unhandledRejection", (e) => {
  console.log("[weather] unhandledRejection: " + (e && e.message));
});
process.on("uncaughtException", (e) => {
  console.log("[weather] uncaughtException: " + (e && e.message));
});

connect();
