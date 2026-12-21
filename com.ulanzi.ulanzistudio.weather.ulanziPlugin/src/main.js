// Ulanzi Deck 天气插件 —— 主服务（CodePath 指向打包产物 dist/app.js）
// 协议：Studio 通过 WebSocket 下发 add / setactive / run，插件回 state。
// 每个键一份配置、一份磁盘缓存、一个刷新定时器；键面先用本键缓存立即绘制，再按需联网更新。
import WebSocket from "ws";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import { normalizeLang, strings, condText, cityName } from "./i18n.mjs";
import { svgPng, svgText } from "./render.mjs";
import { lookupCity, toLocation } from "./cities.mjs";
import { ctxKeyOf, readStore, writeStore, configFor, mergeCtx, normalizeParam } from "./config.mjs";
import { readCache, writeCache, entryFor, putCache, dropCache, sameCity } from "./cache.mjs";

const UUID = "com.ulanzi.ulanzistudio.weather";
const WS_IP = process.argv[2] || "127.0.0.1";
const WS_PORT = process.argv[3] || "3906";
const LANG = normalizeLang(process.argv[4]);
const WS_URL = "ws://" + WS_IP + ":" + WS_PORT;
const OFFLINE = process.env.YUI_WEATHER_OFFLINE === "1";
function msFromEnv(name, fallback) {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
const FORCE_GAP_MS = msFromEnv("YUI_WEATHER_FORCE_GAP_MS", 10 * 1000); // 手动刷新/点击风暴的最小间隔
const FAIL_BASE_MS = msFromEnv("YUI_WEATHER_FAIL_BASE_MS", 15 * 1000); // 失败退避起点：15s、30s、60s…
const FAIL_CAP_MS = msFromEnv("YUI_WEATHER_FAIL_CAP_MS", 5 * 60 * 1000);
const HEARTBEAT_MS = msFromEnv("YUI_WEATHER_HEARTBEAT_MS", 5000);
const RESUME_GAP_MS = msFromEnv("YUI_WEATHER_RESUME_GAP_MS", 20000);
const RETRY_MIN_MS = msFromEnv("YUI_WEATHER_RETRY_MIN_MS", 1000);
const REPLAY_DELAYS = [600, 1800, 4000]; // Studio 刚启动时界面可能尚未就绪，有限重放最新键面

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

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJson(file, obj) {
  // 先写临时文件再改名，避免进程在写入中途被杀时留下半个 JSON。
  const tmp = file + ".tmp";
  try {
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
    fs.renameSync(tmp, file);
  } catch (e) {
    console.log("[weather] write " + path.basename(file) + " failed: " + e.message);
    try { fs.unlinkSync(tmp); } catch (_) {}
  }
}

let cooldownUntil = 0;

// Open-Meteo 的 geocoding 主机同时有 A/AAAA 记录；部分 Node 不会自动回退 IPv4。
// 统一走 node:https 并强制 family:4，另加一个覆盖整个请求（含响应体）的总超时。
function getJSON(url) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch (e) { return reject(new Error("bad url")); }
    let done = false;
    const finish = (fn, value) => { if (done) return; done = true; clearTimeout(guard); fn(value); };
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
        const retryAfter = Number(res.headers["retry-after"]);
        const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5 * 60 * 1000;
        const until = Date.now() + wait;
        cooldownUntil = Math.max(cooldownUntil, until);
        res.resume();
        const e = new Error("HTTP 429 (rate limited, cool down)");
        e.rateLimited = true;
        e.retryUntil = until;
        return finish(reject, e);
      }
      if (status < 200 || status >= 300) {
        res.resume();
        return finish(reject, new Error("HTTP " + status));
      }
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (d) => { body += d; });
      res.on("end", () => {
        try { finish(resolve, JSON.parse(body)); }
        catch (e) { finish(reject, new Error("bad json: " + e.message)); }
      });
    });
    const guard = setTimeout(() => { req.destroy(); finish(reject, new Error("timeout")); }, 9000);
    req.on("error", (e) => finish(reject, new Error(e.message)));
    req.on("timeout", () => { req.destroy(); finish(reject, new Error("timeout")); });
    req.end();
  });
}

// 离线城市表优先，表里没有的城市才回退到 geocoding。
async function locate(city, lang) {
  const hit = lookupCity(city);
  if (hit) return toLocation(hit);
  try {
    // 只有中文界面向 geocoding 要中文名；其余七种界面统一取国际通用英文名，
    // 与离线城市表 cityName() 的展示口径一致（原先日/韩/德等会拿到中文名）。
    const uiLang = lang || LANG;
    const placeLang = (uiLang === "zh_CN" || uiLang === "zh_HK") ? "zh" : "en";
    const u = "https://geocoding-api.open-meteo.com/v1/search?name="
      + encodeURIComponent(city) + "&count=1&language=" + placeLang + "&format=json";
    const j = await getJSON(u);
    const r = j.results && j.results[0];
    if (r) return { lat: r.latitude, lon: r.longitude, name: r.name || city };
  } catch (e) {
    console.log("[weather] geocoding failed: " + e.message);
  }
  throw new Error("city not found: " + city);
}

// 返回与界面语言无关的快照；cond/city 在绘制时按当前语言重算。
async function loadWeather(cfg) {
  const loc = await locate(cfg.city, LANG);
  const u = "https://api.open-meteo.com/v1/forecast?latitude=" + loc.lat
    + "&longitude=" + loc.lon
    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation"
    + "&daily=temperature_2m_max,temperature_2m_min"
    + "&timezone=auto&forecast_days=1";
  const j = await getJSON(u);
  const c = j.current || {};
  if (c.temperature_2m === undefined || c.temperature_2m === null || c.weather_code === undefined) {
    throw new Error("weather payload incomplete");
  }
  const d = j.daily || {};
  const hi = Array.isArray(d.temperature_2m_max) ? d.temperature_2m_max[0] : null;
  const lo = Array.isArray(d.temperature_2m_min) ? d.temperature_2m_min[0] : null;
  return {
    temp: Math.round(c.temperature_2m),
    feels: Math.round(c.apparent_temperature ?? c.temperature_2m),
    hum: c.relative_humidity_2m ?? 0,
    wind: c.wind_speed_10m ?? null,
    precip: c.precipitation ?? null,
    code: c.weather_code,
    hi: hi === null || hi === undefined ? null : Math.round(hi),
    lo: lo === null || lo === undefined ? null : Math.round(lo),
    isDay: c.is_day === 1,
    tz: j.timezone || null,
    at: new Date().toISOString(),
    offline: false
  };
}

// ---------- 运行状态 ----------
let ws = null;
let store = readStore(readJson(SETTINGS_FILE, null));
let cache = readCache(readJson(CACHE_FILE, null));
let studioLang = LANG;

const activeCtx = new Set();      // 有键面上下文的 key
const piCtxs = new Set();         // 设置页当前连着 inspector 的 key
const ctxById = new Map();        // ctxKey -> {uuid,key,actionid}
const langByCtx = new Map();      // 键面正在使用的界面语言
const faceByCtx = new Map();      // ctxKey -> {data, w} 最近发出的键面，重放用
const offlineKeys = new Set();    // 最近一次联网失败的键（仍显示自己的缓存，带离线标记）
const timers = new Map();         // ctxKey -> {id, ms} 周期刷新
const retryTimers = new Map();    // ctxKey -> timeout；失败退避
const replayTimers = new Map();   // ctxKey -> Set<timeout>；启动重放
const inflightKeys = new Set();
const inflightByCity = new Map(); // 归一城市 -> Promise（同城多键合并请求）
const lastAttemptAt = new Map();
const failCounts = new Map();

function saveStore() { writeJson(SETTINGS_FILE, writeStore(store)); }
function saveCache() { writeJson(CACHE_FILE, writeCache(cache)); }

function rememberCtx(m) {
  if (!m || !m.key) return null;
  const k = ctxKeyOf(m);
  ctxById.set(k, { uuid: m.uuid, key: m.key, actionid: m.actionid });
  if (!langByCtx.has(k)) langByCtx.set(k, studioLang || LANG);
  return k;
}

function langOf(k) { return langByCtx.get(k) || studioLang || LANG; }
function ttlFor(cfg) { return Math.max(1, Number(cfg.refreshMin) || 15) * 60 * 1000; }

// 缓存里的数值快照与语言无关；绘制前按这个键当前的语言重算城市名和天气短语。
function relabel(w, cfg, lang) {
  const hit = lookupCity(cfg && cfg.city) || { n: cfg && cfg.city };
  const out = Object.assign({}, w, { city: cityName(hit, lang) });
  if (typeof out.code === "number") out.cond = condText(out.code, lang);
  return out;
}

function rawSend(obj) {
  if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; }
  return false;
}

function sendState(ctx, data) {
  if (!ctx || data === undefined || data === null) return;
  rawSend({
    cmd: "state",
    param: { statelist: [{ uuid: ctx.uuid, key: ctx.key, type: 1, actionid: ctx.actionid, data }] }
  });
}

function sendDetail(k, w) {
  const c = ctxById.get(k);
  if (!c || !w) return;
  rawSend({
    cmd: "sendToPropertyInspector",
    uuid: c.uuid, key: c.key, actionid: c.actionid,
    payload: { weather: w, cfg: configFor(store, k), lang: langOf(k), tz: w.tz }
  });
}

function emitFace(k, w, cfg) {
  const c = ctxById.get(k);
  if (!c) return;
  const lang = langOf(k);
  const shown = relabel(w, cfg, lang);
  const data = svgPng(shown, cfg, lang);
  faceByCtx.set(k, { data, w: shown });
  sendState(c, data);
  if (piCtxs.has(k)) sendDetail(k, shown);
}

function emitPlaceholder(k, text) {
  const c = ctxById.get(k);
  if (!c) return;
  const data = svgText(text, langOf(k));
  faceByCtx.set(k, { data, w: null });
  sendState(c, data);
  if (piCtxs.has(k)) {
    rawSend({ cmd: "sendToPropertyInspector", uuid: c.uuid, key: c.key, actionid: c.actionid, payload: { weather: null, cfg: configFor(store, k), lang: langOf(k) } });
  }
}

function clearReplays(k) {
  const ids = replayTimers.get(k);
  if (ids) { for (const id of ids) clearTimeout(id); replayTimers.delete(k); }
}

function scheduleReplays(k) {
  clearReplays(k);
  const ids = new Set();
  for (const ms of REPLAY_DELAYS) {
    const id = setTimeout(() => {
      ids.delete(id);
      if (!ids.size) replayTimers.delete(k);
      if (!activeCtx.has(k)) return;
      const f = faceByCtx.get(k), c = ctxById.get(k);
      if (!f || !c) return;
      sendState(c, f.data);
      if (f.w && piCtxs.has(k)) sendDetail(k, f.w);
    }, ms);
    ids.add(id);
  }
  replayTimers.set(k, ids);
}

// 纯本地重绘：只读本键缓存（或加载占位），绝不发网络请求。
function renderKey(k, opts) {
  if (!activeCtx.has(k) || !ctxById.has(k)) return false;
  const o = opts || {};
  const cfg = configFor(store, k);
  const lang = langOf(k);
  try {
    const entry = entryFor(cache, k, cfg.city);
    const offline = o.offline !== undefined ? !!o.offline : offlineKeys.has(k);
    if (entry) {
      emitFace(k, Object.assign({}, entry.data, { offline }), cfg);
    } else {
      // 还没取到过数据：联网中显示「加载中」，已经离线/冷却则直接说明无数据。
      emitPlaceholder(k, strings(lang)[offline ? "nodata" : "loading"]);
    }
    return true;
  } catch (e) {
    console.log("[weather] render failed: " + (e && e.message));
    return false;
  }
}

function clearRetry(k) {
  const id = retryTimers.get(k);
  if (id) { clearTimeout(id); retryTimers.delete(k); }
}

function scheduleRetry(k, delay) {
  clearRetry(k);
  const id = setTimeout(() => {
    retryTimers.delete(k);
    if (activeCtx.has(k)) refresh(k, { force: true, retry: true, reason: "retry" });
  }, Math.max(RETRY_MIN_MS, delay));
  retryTimers.set(k, id);
}

// 换了城市：旧城市的离线状态、失败退避与节流时间都不再适用。
function resetCityState(k) {
  offlineKeys.delete(k);
  failCounts.delete(k);
  clearRetry(k);
  lastAttemptAt.delete(k);
}

function handleFailure(k, err) {
  if (!activeCtx.has(k)) return;
  const now = Date.now();
  if (err && err.rateLimited) cooldownUntil = Math.max(cooldownUntil, err.retryUntil || now + 5 * 60 * 1000);
  console.log("[weather] fetch failed: " + (err && err.message) + " -> own cache");
  offlineKeys.add(k);
  renderKey(k, { offline: true });
  if (OFFLINE) return;
  const cfg = configFor(store, k);
  const ttl = ttlFor(cfg);
  const n = failCounts.get(k) || 0;
  failCounts.set(k, n + 1);
  let delay = Math.min(ttl, FAIL_CAP_MS, FAIL_BASE_MS * Math.pow(2, Math.min(n, 5)));
  if (cooldownUntil > now) delay = Math.max(delay, cooldownUntil - now);
  scheduleRetry(k, delay);
}

// 联网刷新一个键：同键单飞、同城合并；成功后把该键自己的快照落盘，失败只回退它自己的缓存。
function refresh(k, opts) {
  if (!activeCtx.has(k) || inflightKeys.has(k)) return;
  const o = opts || {};
  const cfg = configFor(store, k);
  const now = Date.now();
  const entry = entryFor(cache, k, cfg.city);
  const ttl = ttlFor(cfg);
  if (!o.force && entry && now - entry.savedAt < ttl - 2000) return;
  const lastTry = lastAttemptAt.get(k) || 0;
  if (!o.retry && now - lastTry < FORCE_GAP_MS) return;
  if (OFFLINE || now < cooldownUntil) {
    if (now < cooldownUntil && !OFFLINE) scheduleRetry(k, Math.min(cooldownUntil - now, ttl));
    offlineKeys.add(k);
    renderKey(k, { offline: true });
    return;
  }
  lastAttemptAt.set(k, now);
  inflightKeys.add(k);
  const cityId = cfg.city.trim().toLowerCase();
  let p = inflightByCity.get(cityId);
  if (!p) {
    p = loadWeather(cfg);
    inflightByCity.set(cityId, p);
    const forget = () => { if (inflightByCity.get(cityId) === p) inflightByCity.delete(cityId); };
    p.then(forget, forget);
  }
  p.then((raw) => {
    if (!inflightKeys.has(k)) return;
    inflightKeys.delete(k);
    if (!activeCtx.has(k)) return;
    const curCfg = configFor(store, k);
    if (!sameCity(curCfg.city, cfg.city)) {
      // 请求在路上时用户又换了城市：丢弃旧结果，立刻为新城市重新取。
      refresh(k, { force: true, retry: true, reason: "city-changed" });
      return;
    }
    cache = putCache(cache, k, curCfg.city, raw, Date.now());
    saveCache();
    failCounts.delete(k);
    offlineKeys.delete(k);
    clearRetry(k);
    renderKey(k, { offline: false });
  }, (err) => {
    if (!inflightKeys.has(k)) return;
    inflightKeys.delete(k);
    if (!activeCtx.has(k)) return;
    const curCfg = configFor(store, k);
    if (!sameCity(curCfg.city, cfg.city)) {
      refresh(k, { force: true, retry: true, reason: "city-changed" });
      return;
    }
    handleFailure(k, err);
  });
}

// 配置有变化时：写盘、重建该键的定时器、立刻按新配置重画缓存；城市变了旧缓存自然失效。
function applyConfig(k, param) {
  const patch = normalizeParam(param);
  if (!Object.keys(patch).length) return false;
  const next = mergeCtx(store, k, patch);
  if (next === store) return false;
  store = next;
  saveStore();
  return true;
}

function ensureTimer(k, cfg) {
  if (!k) return;
  const ms = ttlFor(cfg);
  const cur = timers.get(k);
  if (cur && cur.ms === ms) return;
  if (cur) clearInterval(cur.id);
  const id = setInterval(() => {
    if (!activeCtx.has(k)) return;
    refresh(k, { force: true, reason: "timer" });
  }, ms);
  timers.set(k, { id, ms });
}

function dropTimer(k) {
  const t = timers.get(k);
  if (!t) return;
  clearInterval(t.id);
  timers.delete(k);
}

function cleanupKey(k) {
  if (!k) return false;
  dropTimer(k);
  clearRetry(k);
  clearReplays(k);
  activeCtx.delete(k);
  piCtxs.delete(k);
  ctxById.delete(k);
  langByCtx.delete(k);
  faceByCtx.delete(k);
  offlineKeys.delete(k);
  inflightKeys.delete(k);
  lastAttemptAt.delete(k);
  failCounts.delete(k);
  const before = cache;
  cache = dropCache(cache, k);
  if (cache !== before) { saveCache(); return true; }
  return false;
}

function onMessage(m) {
  if (m.code !== undefined) return; // 上位机回执，不是新指令
  const cmd = m.cmd;
  if (cmd === "connected") { rawSend({ code: 0, cmd: "connected" }); return; }
  if (cmd === "init") return;

  if (cmd === "add" || cmd === "setactive") {
    const k = rememberCtx(m);
    if (!k) return;
    activeCtx.add(k);
    const before = configFor(store, k);
    const changed = !!(m.param && typeof m.param === "object" && Object.keys(m.param).length && applyConfig(k, m.param));
    const cfg = configFor(store, k);
    const cityChanged = changed && before.city !== cfg.city;
    if (cityChanged) resetCityState(k);
    ensureTimer(k, cfg);
    renderKey(k, changed ? { offline: cityChanged ? false : offlineKeys.has(k) } : undefined);
    scheduleReplays(k);
    refresh(k, { force: false, reason: cmd });
    return;
  }

  if (cmd === "getSettings") {
    const k = rememberCtx(m);
    if (!k) return;
    piCtxs.add(k);
    const cfg = configFor(store, k);
    rawSend({ cmd: "didReceiveSettings", uuid: m.uuid, key: m.key, actionid: m.actionid, settings: cfg });
    const entry = entryFor(cache, k, cfg.city);
    if (entry) sendDetail(k, relabel(Object.assign({}, entry.data, { offline: offlineKeys.has(k) }), cfg, langOf(k)));
    refresh(k, { force: false, reason: "getSettings" });
    return;
  }

  if (cmd === "sendToPlugin") {
    const p = m.payload || {};
    if (p.action !== "weatherDetail") return;
    const k = rememberCtx(m);
    if (!k) return;
    piCtxs.add(k);
    activeCtx.add(k);
    const lg = normalizeLang(p.lang || studioLang || LANG);
    if (lg !== studioLang) {
      // 界面语言是全局的：一个设置页上报新语言，所有键都用各自缓存立即重画，不联网。
      studioLang = lg;
      for (const k2 of activeCtx) {
        langByCtx.set(k2, lg);
        renderKey(k2, { offline: offlineKeys.has(k2) });
      }
    } else {
      langByCtx.set(k, lg);
      const cfg = configFor(store, k);
      const entry = entryFor(cache, k, cfg.city);
      if (entry) {
        sendDetail(k, relabel(Object.assign({}, entry.data, { offline: offlineKeys.has(k) }), cfg, lg));
      } else {
        renderKey(k);
      }
    }
    refresh(k, { force: false, reason: "weatherDetail" });
    return;
  }

  if (cmd === "run" || cmd === "paramfromapp" || cmd === "paramfromplugin") {
    const k = rememberCtx(m);
    if (!k) return;
    if (cmd === "paramfromplugin") piCtxs.add(k);
    activeCtx.add(k);
    const before = configFor(store, k);
    const changed = !!(m.param && typeof m.param === "object" && applyConfig(k, m.param));
    const cfg = configFor(store, k);
    if (changed) console.log("[weather] cfg " + k + " " + JSON.stringify(cfg));
    ensureTimer(k, cfg);
    const cityChanged = changed && before.city !== cfg.city;
    if (changed) {
      if (cityChanged) resetCityState(k);
      renderKey(k, { offline: cityChanged ? false : offlineKeys.has(k) });
    }
    if (cmd === "run") refresh(k, { force: true, reason: cmd });
    else if (changed) refresh(k, { force: false, reason: cmd });
    return;
  }

  if (cmd === "clear" || cmd === "remove") {
    let list = [];
    if (Array.isArray(m.param)) list = m.param;
    else if (m.key) list = [m];
    else if (m.param && m.param.key) list = [m.param];
    for (const item of list) cleanupKey(ctxKeyOf(item));
    return;
  }
}

function connect() {
  console.log("[weather] connect " + WS_URL + " as " + UUID);
  ws = new WebSocket(WS_URL);
  ws.on("open", () => {
    rawSend({ code: 0, cmd: "connected", uuid: UUID });
    // 断线重连后 Studio 不一定重发 add：先用每个键自己的快照重画并有限重放，再按需刷新。
    for (const k of activeCtx) { renderKey(k); scheduleReplays(k); }
    for (const k of activeCtx) refresh(k, { force: false, reason: "open" });
  });
  ws.on("message", (buf) => {
    let m;
    try { m = JSON.parse(buf.toString()); } catch (e) { console.log("[weather] bad frame: " + e.message); return; }
    try { onMessage(m); } catch (e) { console.log("[weather] handle " + (m && m.cmd) + " failed: " + e.message); }
  });
  ws.on("close", () => { console.log("[weather] closed, reconnect"); setTimeout(connect, 1500); });
  ws.on("error", (e) => console.log("[weather] ws error: " + e.message));
}

// 休眠唤醒检测：睡眠期间定时器停摆，唤醒后第一个 tick 的间隔远大于心跳周期。
// 先用每键自己的快照立刻恢复键面（不串城），再统一强制联网更新；失败继续保留缓存。
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const gap = now - lastTick;
  lastTick = now;
  if (gap < RESUME_GAP_MS) return;
  console.log("[weather] resume after " + Math.round(gap / 1000) + "s, re-render " + activeCtx.size + " keys");
  for (const k of activeCtx) renderKey(k, { offline: offlineKeys.has(k) });
  for (const k of activeCtx) refresh(k, { force: true, retry: true, reason: "resume" });
}, HEARTBEAT_MS);

// 兜底：漏掉的异步错误只记日志，不让整个插件进程退出（否则所有键一起变黑）。
process.on("unhandledRejection", (e) => { console.log("[weather] unhandledRejection: " + (e && e.message)); });
process.on("uncaughtException", (e) => { console.log("[weather] uncaughtException: " + (e && e.message)); });

connect();
