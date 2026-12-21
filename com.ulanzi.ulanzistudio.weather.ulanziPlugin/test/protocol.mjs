// 协议与持久化回归：假 Studio（WebSocket）+ 本机假 Open-Meteo（HTTP），驱动真正构建出来的 dist/app.js。
// 覆盖：按上下文持久缓存、同城合并、语言切换、切城不串键、断网回退、429 冷却、唤醒重绘、clear 数组、重连、进程重启。
// mock-net.cjs 是测试专用预加载，只把 https.request 转到本机 mock，不参与打包。
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { WebSocketServer } from "ws";
import { lookupCity } from "../src/cities.mjs";
import { condText, cityName, strings } from "../src/i18n.mjs";
import { ctxKeyOf } from "../src/config.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const APP = path.join(ROOT, "dist", "app.js");
const PRELOAD = path.join(HERE, "mock-net.cjs");
const SETTINGS = path.join(ROOT, "settings.json");
const CACHE = path.join(ROOT, "cache.json");
const STALL_FILE = path.join(HERE, "out-protocol-stall.flag");

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const backups = new Map([[SETTINGS, fs.existsSync(SETTINGS) ? fs.readFileSync(SETTINGS) : null], [CACHE, fs.existsSync(CACHE) ? fs.readFileSync(CACHE) : null]]);
function restore() {
  for (const [file, buf] of backups) {
    try { if (buf === null) { if (fs.existsSync(file)) fs.unlinkSync(file); } else fs.writeFileSync(file, buf); }
    catch (e) { console.log("warn: 还原 " + path.basename(file) + " 失败: " + e.message); }
  }
  try { if (fs.existsSync(STALL_FILE)) fs.unlinkSync(STALL_FILE); } catch (e) {}
}

execFileSync(process.execPath, [path.join(ROOT, "build.mjs")], { cwd: ROOT, stdio: "ignore" });

// ---------- 假 Open-Meteo ----------
const WEATHER = { "北京": [6, 2], "东京": [11, 1], "上海": [15, 3], "巴黎": [9, 0], "伦敦": [7, 61], "柏林": [2, 3], "纽约": [4, 45] };
const coordCity = new Map();
for (const city of Object.keys(WEATHER)) { const h = lookupCity(city); coordCity.set(h.lat + "," + h.lon, city); }
const mock = { mode: "ok", delay: 0, requests: [] };
const server = http.createServer(async (req, res) => {
  const m = /^\/__mock\/([^/]+)(\/.*)$/.exec(req.url || "");
  if (!m) { res.writeHead(404); res.end(); return; }
  const host = m[1];
  const u = new URL(m[2], "http://" + host);
  let city = null;
  if (host === "api.open-meteo.com") city = coordCity.get(u.searchParams.get("latitude") + "," + u.searchParams.get("longitude")) || null;
  mock.requests.push({ host, path: u.pathname, city, mode: mock.mode, at: Date.now() });
  const delay = mock.delay;
  if (delay > 0) await sleep(delay);
  if (res.writableEnded || res.destroyed) return;
  if (mock.mode === "down") { res.destroy(); return; }
  if (mock.mode === "429") { res.writeHead(429, { "Content-Type": "application/json", "Retry-After": "1" }); res.end("{\"error\":true}"); return; }
  if (host !== "api.open-meteo.com" || !city) { res.writeHead(404); res.end(); return; }
  const [temp, code] = WEATHER[city];
  const body = {
    current: { temperature_2m: temp, relative_humidity_2m: 55, apparent_temperature: temp - 2, weather_code: code, wind_speed_10m: 5, precipitation: 0, is_day: 1 },
    daily: { temperature_2m_max: [temp + 3], temperature_2m_min: [temp - 4] },
    timezone: "Asia/Shanghai"
  };
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const MOCK_PORT = server.address().port;

// ---------- 假 Studio ----------
const wss = new WebSocketServer({ host: "127.0.0.1", port: 0 });
await once(wss, "listening");
const WS_PORT = wss.address().port;
let sock = null, inbox = [], logs = [], connections = 0;
wss.on("connection", (s) => {
  sock = s; connections++;
  s.on("message", (b) => { try { inbox.push(JSON.parse(b.toString())); } catch (e) { /* 坏帧忽略 */ } });
  s.on("error", () => {});
});

const FAST = {
  YUI_WEATHER_MOCK_PORT: String(MOCK_PORT),
  YUI_WEATHER_TEST_STALL_FILE: STALL_FILE,
  YUI_WEATHER_TEST_STALL_MS: "450",
  YUI_WEATHER_FORCE_GAP_MS: "150",
  YUI_WEATHER_FAIL_BASE_MS: "80",
  YUI_WEATHER_FAIL_CAP_MS: "320",
  YUI_WEATHER_RETRY_MIN_MS: "30",
  YUI_WEATHER_HEARTBEAT_MS: "50",
  YUI_WEATHER_RESUME_GAP_MS: "200"
};
let child = null;

function waitFor(pred, ms, label) {
  return (async () => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (pred()) return true; await sleep(20); }
    throw new Error("超时：" + label + "\n--- plugin log ---\n" + logs.join("").slice(-2200));
  })();
}
async function startPlugin(locale, extraEnv) {
  inbox = []; logs = []; sock = null; connections = 0;
  const env = Object.assign({}, process.env, FAST, extraEnv || {});
  delete env.YUI_WEATHER_OFFLINE;
  if (extraEnv && extraEnv.YUI_WEATHER_OFFLINE) env.YUI_WEATHER_OFFLINE = extraEnv.YUI_WEATHER_OFFLINE;
  child = spawn(process.execPath, ["-r", PRELOAD, APP, "127.0.0.1", String(WS_PORT), locale], { cwd: ROOT, env });
  child.stdout.on("data", (d) => logs.push(d.toString()));
  child.stderr.on("data", (d) => logs.push(d.toString()));
  await waitFor(() => sock && sock.readyState === 1 && inbox.some((m) => m.code === 0 && m.cmd === "connected"), 8000, "插件连上假 Studio");
  await sleep(60);
}
async function stopPlugin() {
  if (!child || child.exitCode !== null) return;
  const c = child;
  c.kill();
  await Promise.race([once(c, "exit"), sleep(2500)]);
  if (c.exitCode === null) c.kill("SIGKILL");
  child = null;
  await sleep(80);
}
const send = (obj) => { if (sock && sock.readyState === 1) sock.send(JSON.stringify(obj)); };
const logText = () => logs.join("");
const countLog = (needle) => logText().split(needle).length - 1;
const forecastReqs = () => mock.requests.filter((r) => r.host === "api.open-meteo.com");

const keys = {
  K1: { uuid: "U1", key: "K1", actionid: "A1", city: "北京", param: { bgMode: "auto", city: "北京", refreshMin: "60", showCity: "1", unit: "c" }, temp: 6, code: 2 },
  K2: { uuid: "U2", key: "K2", actionid: "A2", city: "东京", param: { bgMode: "auto", city: "东京", refreshMin: "60", showCity: "1", unit: "c" }, temp: 11, code: 1 },
  K3: { uuid: "U3", key: "K3", actionid: "A3", city: "上海", temp: 15, code: 3 },
  K4: { uuid: "U4", key: "K4", actionid: "A4", city: "北京", param: { bgMode: "auto", city: "北京", refreshMin: "60", showCity: "1", unit: "c" }, temp: 6, code: 2 },
  K5: { uuid: "U5", key: "K5", actionid: "A5", city: "伦敦", param: { bgMode: "auto", city: "伦敦", refreshMin: "5", showCity: "1", unit: "c" }, temp: 7, code: 61 }
};
for (const c of Object.values(keys)) c.ctx = ctxKeyOf(c);
const msgOf = (c, cmd, extra) => Object.assign({ cmd, uuid: c.uuid, key: c.key, actionid: c.actionid }, extra || {});
const addKey = (c, param) => send(msgOf(c, "add", param === undefined ? (c.param ? { param: c.param } : {}) : (param ? { param } : {})));
const states = (from) => inbox.slice(from || 0).filter((m) => m.cmd === "state");
const details = (from) => inbox.slice(from || 0).filter((m) => m.cmd === "sendToPropertyInspector");
const stKey = (m) => m.param.statelist[0].key;
const decode = (m) => Buffer.from(String(m.param.statelist[0].data).split(",").pop(), "base64").toString("utf8");
const lastState = (key, from) => states(from).reverse().find((m) => stKey(m) === key) || null;
const face = (c, from) => { const m = lastState(typeof c === "string" ? c : c.key, from); return m ? decode(m) : ""; };
const expectedLine = (c, lang) => condText(c.code, lang) + " · " + cityName(lookupCity(c.city), lang);
// The label may be one line ("Clear · Beijing") or two lines chosen by the
// adaptive layout; compare the visible text nodes, not raw SVG markup.
const visibleText = (svg) => [...String(svg).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const svgShows = (svg, c, lang) => {
  const lines = visibleText(svg).slice(1);
  const flat = (s) => s.replace(/ · /g, " ");
  return flat(lines.join(" ")).includes(flat(expectedLine(c, lang)));
};
const faceShows = (c, lang, from) => svgShows(face(c.key, from), c, lang);
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj, null, 2));
const D = "___";
const now = Date.now();

try {
  // ============================================================ Phase 1
  writeJson(SETTINGS, { city: "上海", unit: "f", refreshMin: 30, showCity: true, bgMode: "auto" });
  writeJson(CACHE, { temp: 15, feels: 13, hum: 55, wind: 5, precip: 0, code: 3, hi: 18, lo: 11, cond: "Overcast", city: "Shanghai", isDay: true, tz: "Asia/Shanghai", at: new Date().toISOString(), offline: false });
  mock.mode = "ok"; mock.delay = 0; mock.requests = [];
  await startPlugin("en-US");

  const bootFrom = inbox.length;
  addKey(keys.K1); addKey(keys.K2); addKey(keys.K3); addKey(keys.K4); addKey(keys.K5);
  for (const c of Object.values(keys)) send(msgOf(c, "setactive", { active: true, param: c.param || {} }));
  await waitFor(() => Object.values(keys).every((c) => faceShows(c, "en")), 5000, "五个键都先显示各自城市的英文键面");
  await sleep(4500); // 等 600/1800/4000ms 的有限重放全部跑完
  ok(forecastReqs().length === 3, "冷启动同城合并后应只请求 3 次（北京合并/东京/伦敦），实际 " + forecastReqs().length + " " + JSON.stringify(forecastReqs().map((r) => r.city)));
  ok(!forecastReqs().some((r) => r.city === "上海"), "继承旧缓存的 K3 不该联网");
  ok(forecastReqs().filter((r) => r.city === "北京").length === 1, "K1/K4 同城应只发 1 个请求");
  const K = keys;
  ok(states(bootFrom).some((m) => stKey(m) === "K1" && decode(m).includes(strings("en").loading)), "没有缓存的新键应先发加载占位");
  for (const c of Object.values(keys)) { ok(faceShows(c, "en"), c.key + " 英文键面应为 " + expectedLine(c, "en") + "，实际 " + face(c.key).slice(-260)); ok(!face(c.key).includes(strings("en").offline), c.key + " 在线成功不应带离线标记"); }
  ok(face(K.K3).includes(strings("en").loading) === false && face(K.K3).includes("NO DATA") === false, "K3 旧缓存迁移后不应再是占位");
  ok(face(K.K3).includes("Shanghai") && face(K.K3).includes("Overcast"), "K3 应借到旧全局缓存里同城（Shanghai）的 Overcast：" + face(K.K3).slice(-300));

  let ck = readJson(CACHE);
  ok(ck.version === 2 && ck.keys && typeof ck.keys === "object", "cache.json 应升级为 v2 keys 结构");
  for (const c of [K.K1, K.K2, K.K4, K.K5]) {
    const e = ck.keys[c.ctx];
    ok(!!e, c.key + " 应有自己的磁盘缓存");
    if (!e) continue;
    ok(e.city === c.city && e.data.temp === c.temp && e.data.code === c.code, c.key + " 缓存内容不对：" + JSON.stringify(e));
    ok(Number.isFinite(e.savedAt) && e.savedAt > now - 60000, c.key + " savedAt 应为最近时间：" + e.savedAt);
    ok(!("city" in e.data) && !("cond" in e.data), c.key + " 快照不应存本地化 city/cond");
  }
  ok(ck.keys[K.K1.ctx].data.temp === 6 && ck.keys[K.K4.ctx].data.temp === 6 && ck.keys[K.K2.ctx].data.temp === 11 && ck.keys[K.K5.ctx].data.temp === 7, "各键缓存温度应各自独立");
  let sk = readJson(SETTINGS);
  ok(sk.version === 2 && sk.keys[K.K1.ctx].city === "北京" && sk.keys[K.K1.ctx].unit === "c", "settings v2 K1 应为北京/c：" + JSON.stringify(sk.keys[K.K1.ctx]));
  ok(sk.keys[K.K2.ctx].city === "东京" && sk.keys[K.K4.ctx].city === "北京" && sk.keys[K.K5.ctx].city === "伦敦", "settings v2 各键城市不对");
  ok(!sk.keys[K.K3.ctx] && sk.legacy && sk.legacy.city === "上海" && sk.legacy.unit === "f", "K3 应继承 legacy，未改写也保留旧字段");

  // ---- 重复事件/点击风暴：同值不写盘、不重复联网
  const reqBefore = forecastReqs().length;
  const cfgLogsBefore = countLog("[weather] cfg ");
  const settingsRaw = fs.readFileSync(SETTINGS, "utf8");
  for (let i = 0; i < 2; i++) { send(msgOf(K.K1, "setactive", { active: true, param: K.K1.param })); send(msgOf(K.K1, "paramfromapp", { param: K.K1.param })); }
  await sleep(250);
  ok(forecastReqs().length === reqBefore, "重复 setactive/paramfromapp 同参数不应联网，新增 " + (forecastReqs().length - reqBefore));
  ok(fs.readFileSync(SETTINGS, "utf8") === settingsRaw, "同值 patch 不应重写 settings.json");
  ok(countLog("[weather] cfg ") === cfgLogsBefore, "同值 patch 不应刷 cfg 日志");
  ok(faceShows(K.K1, "en"), "重复事件后 K1 仍应为自己的键面");

  // ---- 打开 K1/K2 的设置页：详情只发对应键
  for (const c of [K.K1, K.K2]) {
    const from = inbox.length;
    send(msgOf(c, "sendToPlugin", { payload: { action: "weatherDetail", lang: "en" } }));
    await waitFor(() => details(from).some((m) => m.key === c.key && m.payload && m.payload.weather), 1500, c.key + " 详情下发");
    const d = details(from).find((m) => m.key === c.key);
    ok(d.payload.weather.city === cityName(lookupCity(c.city), "en") && d.payload.weather.temp === c.temp, c.key + " 详情内容不对：" + JSON.stringify(d.payload.weather));
    ok(details(from).length === 1, c.key + " 打开设置页只应推自己的详情，实际 " + details(from).map((m) => m.key));
  }
  ok(forecastReqs().length === reqBefore, "打开设置页复用新鲜缓存不应联网");

  // ---- 八语切换：一次上报，所有键用各自缓存立即重画且不联网
  for (const lang of ["zh_CN", "zh_HK", "de", "es", "pt", "ja", "ko", "en"]) {
    const from = inbox.length;
    send(msgOf(K.K1, "sendToPlugin", { payload: { action: "weatherDetail", lang } }));
    await waitFor(() => Object.values(keys).every((c) => lastState(c.key, from)) && svgShows(face(K.K5, from), K.K5, lang), 2000, "语言切换 " + lang);
    for (const c of Object.values(keys)) ok(faceShows(c, lang, from), lang + " 下 " + c.key + " 应显示「" + expectedLine(c, lang) + "」，实际：" + face(c.key, from).slice(-240));
    const dd = details(from).find((m) => m.key === K.K1.key && m.payload && m.payload.weather);
    ok(dd && dd.payload.weather.city === cityName(lookupCity(K.K1.city), lang) && dd.payload.weather.cond === condText(K.K1.code, lang), lang + " 下 K1 详情地名/天气应本地化：" + JSON.stringify(dd && dd.payload.weather));
    ok(dd && dd.payload.lang === lang, lang + " 详情应带上报语言");
    ok(forecastReqs().length === reqBefore, lang + " 切换语言不应联网，新增 " + (forecastReqs().length - reqBefore));
  }

  // ---- 单个键改城市（在线，延迟 150ms 以便观察加载占位）：只影响该键、只推该键的详情
  mock.delay = 150;
  const cityFrom = inbox.length;
  const reqParis = forecastReqs().length;
  const parisParam = { bgMode: "auto", city: "巴黎", refreshMin: "60", showCity: "1", unit: "c" };
  send(msgOf(K.K1, "paramfromplugin", { param: parisParam }));
  await waitFor(() => states(cityFrom).some((m) => stKey(m) === "K1"), 1000, "K1 切城后的加载占位");
  const firstAfterCity = states(cityFrom).find((m) => stKey(m) === "K1");
  ok(decode(firstAfterCity).includes(strings("en").loading), "切到没缓存的城市应立刻显示 LOADING 占位，实际：" + decode(firstAfterCity).slice(-240));
  ok(!decode(firstAfterCity).includes("Beijing") && !decode(firstAfterCity).includes("Partly cloudy"), "切城后占位不应残留旧北京的天气");
  const waitingDetail = details(cityFrom).find((m) => m.key === "K1");
  ok(waitingDetail && waitingDetail.payload.weather === null, "切城加载中应清空该键详情的旧天气");
  await waitFor(() => faceShows({ key: "K1", city: "巴黎", code: 0 }, "en", cityFrom), 2500, "K1 切到巴黎后成功画出");
  const paris = { key: "K1", city: "巴黎", code: 0, temp: 9 };
  Object.assign(K.K1, { city: "巴黎", temp: 9, code: 0 });
  ok(faceShows(paris, "en", cityFrom) && face("K1", cityFrom).includes("9"), "K1 应显示巴黎 9° Clear");
  ok(faceShows(K.K4, "en") && states(cityFrom).every((m) => stKey(m) === "K1"), "改 K1 不应重画或影响 K4/其它键，实际键：" + states(cityFrom).map(stKey));
  ok(details(cityFrom).every((m) => m.key === "K1"), "改 K1 的配置只应推给已连接的 K1 设置页，实际推给：" + details(cityFrom).map((m) => m.key));
  ok(forecastReqs().length === reqParis + 1 && forecastReqs().slice(-1)[0].city === "巴黎", "切到巴黎应恰好只发一次请求");
  ck = readJson(CACHE);
  ok(ck.keys[K.K1.ctx].city === "巴黎" && ck.keys[K.K1.ctx].data.temp === 9 && ck.keys[K.K4.ctx].city === "北京" && ck.keys[K.K4.ctx].data.temp === 6, "K1 新城市缓存覆盖自己，K4 仍保留北京");
  mock.delay = 0;

  // ---- 只改单位：立刻用本键缓存重画，不联网，不推别的键
  const beforeUnit = face("K1");
  const unitFrom = inbox.length;
  const reqUnit = forecastReqs().length;
  send(msgOf(K.K1, "paramfromplugin", { param: Object.assign({}, parisParam, { unit: "f" }) }));
  await waitFor(() => { const d = details(unitFrom).find((m) => m.key === "K1" && m.payload && m.payload.cfg && m.payload.cfg.unit === "f"); return !!d; }, 1000, "K1 单位改华氏后详情更新");
  await sleep(80);
  ok(faceShows(paris, "en", unitFrom) && face("K1", unitFrom) !== beforeUnit && face("K1", unitFrom).includes("48"), "单位改 °F 应立刻把缓存 9°C 重画为 48°F：" + face("K1", unitFrom).slice(-300));
  ok(forecastReqs().length === reqUnit, "只改单位不应联网");
  ok(details(unitFrom).every((m) => m.key === "K1"), "只改 K1 单位不应推给 K2 设置页");

  // ---- 成功后 10 秒内立刻换城市：不能被防点击风暴的节流挡住，否则新城市会一直停在 LOADING
  mock.delay = 20;
  const reqQuick = forecastReqs().length;
  const quickFrom = inbox.length;
  send(msgOf(K.K4, "paramfromplugin", { param: { bgMode: "auto", city: "柏林", refreshMin: "15", showCity: "1", unit: "c" } }));
  await waitFor(() => faceShows({ key: "K4", city: "柏林", code: 3 }, "en", quickFrom), 1500, "K4 切到柏林");
  send(msgOf(K.K4, "paramfromplugin", { param: { bgMode: "auto", city: "纽约", refreshMin: "15", showCity: "1", unit: "c" } }));
  await waitFor(() => faceShows({ key: "K4", city: "纽约", code: 45 }, "en", quickFrom), 1500, "成功刷新后立刻再换到纽约仍应立即联网刷新");
  ok(forecastReqs().length === reqQuick + 2 && forecastReqs().slice(-1)[0].city === "纽约", "连续切换两个新城市应各发一次请求，不能被节流卡住，实际新增：" + forecastReqs().slice(reqQuick).map((r) => r.city));
  Object.assign(K.K4, { city: "纽约", temp: 4, code: 45 });
  K.K4.param = { bgMode: "auto", city: "纽约", refreshMin: "15", showCity: "1", unit: "c" };
  mock.delay = 0;

  // ---- 模拟系统睡眠/唤醒：事件循环停 450ms → 心跳发现 → 先用各自缓存全量重画，再后台刷新
  mock.delay = 500;
  const resumeFrom = inbox.length;
  const resumeLogs = countLog("[weather] resume after");
  const reqResume = forecastReqs().length;
  const resumeStarted = Date.now();
  await sleep(120);
  fs.writeFileSync(STALL_FILE, "1");
  await waitFor(() => countLog("[weather] resume after") > resumeLogs, 2500, "唤醒日志 resume after");
  await waitFor(() => new Set(states(resumeFrom).map(stKey)).size === 5, 400, "唤醒先用缓存重画全部 5 键");
  const cachedNow = states(resumeFrom);
  ok(cachedNow.every((m) => !decode(m).includes(strings("en").loading) && !decode(m).includes("NO DATA")), "唤醒后的第一轮重画必须来自缓存，不能是占位");
  for (const c of [K.K1, K.K2, K.K3, K.K4, K.K5]) ok(cachedNow.some((m) => stKey(m) === c.key && svgShows(decode(m), c, "en")), "唤醒缓存重画 " + c.key + " 应保持自己的城市");
  await waitFor(() => forecastReqs().length >= reqResume + 5, 2500, "唤醒后台刷新 5 个城市");
  mock.delay = 0;
  await waitFor(() => { const cc = readJson(CACHE).keys; return [K.K1, K.K2, K.K3, K.K4, K.K5].every((c) => cc[c.ctx] && cc[c.ctx].savedAt >= resumeStarted - 5); }, 3000, "等唤醒后的 5 个刷新全部成功落盘");
  await waitFor(() => [K.K1, K.K2, K.K3, K.K4, K.K5].every((c) => faceShows(c, "en") && !face(c.key).includes(strings("en").offline)), 2500, "唤醒刷新成功后五键均在线显示");
  ok(logText().includes("re-render 5 keys"), "唤醒日志应说明重画了 5 个键");
  ck = readJson(CACHE);
  ok(ck.keys[K.K3.ctx] && ck.keys[K.K3.ctx].city === "上海" && ck.keys[K.K3.ctx].data.temp === 15, "唤醒刷新后 K3 应把自己的上海快照写入 v2");

  // ---- 断网：只回退自己的缓存，带离线标记；恢复网络后自动重试成功并清除离线标记
  await sleep(120);
  mock.mode = "down";
  const savedK2Before = readJson(CACHE).keys[K.K2.ctx].savedAt;
  const failBefore = countLog("[weather] fetch failed");
  const reqDown = forecastReqs().length;
  send(msgOf(K.K2, "run"));
  await waitFor(() => face(K.K2).includes(strings("en").offline), 1500, "K2 断网后带离线标记");
  ok(faceShows(K.K2, "en") && face(K.K2).includes(strings("en").offline), "断网时 K2 应仍显示东京自己的天气并带 OFFLINE：" + face(K.K2).slice(-300));
  ok(faceShows(K.K1, "en") && !face(K.K1).includes(strings("en").offline), "K2 失败不应影响 K1 的键面");
  ok(readJson(CACHE).keys[K.K2.ctx].savedAt === savedK2Before && readJson(CACHE).keys[K.K2.ctx].data.temp === 11, "失败不应改写 K2 的磁盘缓存");
  await sleep(450);
  const failedN = countLog("[weather] fetch failed") - failBefore;
  ok(failedN >= 2 && failedN <= 8, "断网 0.5s 内 K2 应有有限的退避重试，实际失败 " + failedN + " 次");
  ok(forecastReqs().slice(reqDown).every((r) => r.city === "东京"), "失败重试只应请求 K2 的东京");
  mock.mode = "ok";
  await waitFor(() => faceShows(K.K2, "en") && !face(K.K2).includes(strings("en").offline), 3000, "恢复网络后 K2 自动刷新成功");
  ok(readJson(CACHE).keys[K.K2.ctx].savedAt > savedK2Before, "恢复后 K2 savedAt 应更新");

  // ---- 429 + Retry-After: 冷却期间不发请求，到点自动恢复
  await sleep(120);
  mock.mode = "429";
  const savedK5Before = readJson(CACHE).keys[K.K5.ctx].savedAt;
  const failBefore429 = countLog("[weather] fetch failed");
  const req429 = forecastReqs().length;
  send(msgOf(K.K5, "run"));
  await waitFor(() => countLog("[weather] fetch failed") > failBefore429, 1500, "K5 收到 429");
  ok(logText().includes("HTTP 429"), "日志应记录 HTTP 429");
  ok(faceShows(K.K5, "en") && face(K.K5).includes(strings("en").offline), "429 时 K5 应显示自己的伦敦缓存并带离线标记");
  const after429 = forecastReqs().length;
  mock.mode = "ok";
  await sleep(350);
  ok(forecastReqs().length === after429, "429 冷却期内不应再打接口，期间新增 " + (forecastReqs().length - after429));
  await waitFor(() => faceShows(K.K5, "en") && !face(K.K5).includes(strings("en").offline), 3000, "冷却到点后 K5 自动成功");
  ok(readJson(CACHE).keys[K.K5.ctx].savedAt > savedK5Before, "429 恢复后 K5 savedAt 应更新");
  ok(forecastReqs().length === after429 + 1, "429 恢复应只多一次成功请求，实际新增 " + (forecastReqs().length - after429));

  // ---- clear 的真实报文：param 是数组、没有顶层 key
  send({ cmd: "clear", param: [{ uuid: K.K4.uuid, key: K.K4.key, actionid: K.K4.actionid }, { uuid: K.K5.uuid, key: K.K5.key, actionid: K.K5.actionid }] });
  await waitFor(() => { const cc = readJson(CACHE).keys; return !cc[K.K4.ctx] && !cc[K.K5.ctx]; }, 1500, "clear 数组后磁盘缓存移除 K4/K5");
  ck = readJson(CACHE);
  ok(!!ck.keys[K.K1.ctx] && !!ck.keys[K.K2.ctx] && !!ck.keys[K.K3.ctx], "clear K4/K5 不应误删其它键的缓存");
  mock.delay = 0;
  const clearMark = inbox.length;
  const reqAfterClear = forecastReqs().length;
  const resumeLogs2 = countLog("[weather] resume after");
  await sleep(100);
  fs.writeFileSync(STALL_FILE, "1");
  await waitFor(() => countLog("[weather] resume after") > resumeLogs2, 2500, "clear 后再次唤醒");
  ok(logText().includes("re-render 3 keys"), "clear 后心跳只剩 3 个 active 键，日志：" + logs.join("").slice(-700));
  await waitFor(() => forecastReqs().length >= reqAfterClear + 3, 2500, "clear 后唤醒只刷新剩余 3 键");
  await sleep(250);
  const afterClearStates = states(clearMark);
  ok(afterClearStates.every((m) => ["K1", "K2", "K3"].includes(stKey(m))), "clear 后的键面消息不应再包含 K4/K5：" + afterClearStates.map(stKey));
  ok(forecastReqs().slice(reqAfterClear).every((r) => ["巴黎", "东京", "上海"].includes(r.city)) && forecastReqs().length === reqAfterClear + 3, "clear 后只应为 K1/K2/K3 的 3 个城市联网：" + forecastReqs().slice(reqAfterClear).map((r) => r.city));

  // ---- WS 断线重连：不重新 add，按 active 的缓存自动重放键面
  const connBefore = connections;
  const reqReconnect = forecastReqs().length;
  const reconnFrom = inbox.length;
  sock.close();
  await waitFor(() => connections > connBefore && sock && sock.readyState === 1, 5000, "插件 WS 断线重连");
  await waitFor(() => ["K1", "K2", "K3"].every((k) => lastState(k, reconnFrom)), 2500, "重连后自动重放 K1/K2/K3 键面");
  ok(faceShows(K.K1, "en", reconnFrom) && faceShows(K.K2, "en", reconnFrom) && faceShows(K.K3, "en", reconnFrom), "重连后各键应保持自己的天气和城市");
  ok(states(reconnFrom).every((m) => ["K1", "K2", "K3"].includes(stKey(m))), "重连不应为已 clear 的键重放");
  ok(forecastReqs().length === reqReconnect, "重连后缓存新鲜，不应额外联网，新增 " + (forecastReqs().length - reqReconnect));
  ok(child.exitCode === null, "Phase 1 插件进程应一直存活");
  ok(!/unhandledRejection|uncaughtException|paint failed|render failed|handle .* failed/.test(logText()), "Phase 1 日志不应出现未捕获错误/渲染失败：" + logs.join("").slice(-1500));
  await stopPlugin();

  // ============================================================ Phase 2：杀进程再启动，只靠磁盘缓存；网络断了也不能串城
  ck = readJson(CACHE);
  for (const c of [K.K1, K.K2, K.K3]) ck.keys[c.ctx].savedAt = Date.now() - 2 * 3600 * 1000; // 人为让磁盘缓存过期
  writeJson(CACHE, ck);
  mock.mode = "down"; mock.delay = 250;
  const reqRestart = forecastReqs().length;
  await startPlugin("zh-CN");
  const restartFrom = inbox.length;
  addKey(K.K1, Object.assign({}, parisParam, { unit: "f" })); addKey(K.K2); addKey(K.K3);
  for (const c of [K.K1, K.K2, K.K3]) send(msgOf(c, "setactive", { active: true, param: c === K.K1 ? Object.assign({}, parisParam, { unit: "f" }) : (c === K.K2 ? K.K2.param : {}) }));
  await waitFor(() => [K.K1, K.K2, K.K3].every((c) => faceShows(c, "zh_CN", restartFrom)), 1000, "重启后立刻用磁盘缓存画出三键的中文键面");
  ok(face("K1", restartFrom).includes("48"), "K1 重启后应按保存的华氏设置画 48°F");
  ok(forecastReqs().length === reqRestart + 3, "重启后三个过期键应各请求自己城市一次，实际新增 " + (forecastReqs().length - reqRestart));
  await waitFor(() => [K.K1, K.K2, K.K3].every((c) => face(c.key, restartFrom).includes(strings("zh_CN").offline)), 3000, "断网时三键仍显示自己的缓存并带中文离线标记");
  for (const c of [K.K1, K.K2, K.K3]) ok(faceShows(c, "zh_CN", restartFrom), "断网回退后 " + c.key + " 应保持自己的中文数据：" + face(c.key, restartFrom).slice(-280));
  // 新键没有任何缓存：只能占位，绝不借别人的快照
  addKey(K.K4);
  await waitFor(() => face(K.K4, restartFrom).includes(strings("zh_CN").nodata), 2500, "无缓存新键断网后显示无数据占位");
  ok(faceShows(K.K4, "zh_CN", restartFrom) === false && face(K.K4, restartFrom).includes(strings("zh_CN").nodata), "无缓存 K4 只能显示占位，不能套用其他城市天气：" + face(K.K4, restartFrom).slice(-280));
  ok(face(K.K4, restartFrom).includes(strings("zh_CN").offline) === false, "占位只写「无数据」，不该叠加离线徽标");
  mock.mode = "ok"; mock.delay = 0;
  await waitFor(() => [K.K1, K.K2, K.K3, K.K4].every((c) => faceShows(c, "zh_CN") && !face(c.key).includes(strings("zh_CN").offline)), 3500, "网络恢复后四键自动重试成功");
  ck = readJson(CACHE);
  for (const c of [K.K1, K.K2, K.K3, K.K4]) {
    const e = ck.keys[c.ctx];
    ok(e && e.city === c.city && e.data.temp === c.temp && e.savedAt > Date.now() - 60000, "重启恢复后 " + c.key + " 应重新落盘正确快照：" + JSON.stringify(e));
  }
  ok(child.exitCode === null, "Phase 2 插件进程应一直存活");
  ok(!/unhandledRejection|uncaughtException|paint failed|render failed|handle .* failed/.test(logText()), "Phase 2 日志不应出现未捕获错误/渲染失败：" + logs.join("").slice(-1500));
  await stopPlugin();

  // ============================================================ Phase 3：YUI_WEATHER_OFFLINE=1 的强制离线（不联网，各用自己的缓存）
  ck = readJson(CACHE);
  for (const c of [K.K1, K.K2, K.K3, K.K4]) ck.keys[c.ctx].savedAt = Date.now() - 2 * 3600 * 1000;
  writeJson(CACHE, ck);
  mock.mode = "ok"; mock.delay = 0;
  const reqOffline = forecastReqs().length;
  await startPlugin("ja-JP", { YUI_WEATHER_OFFLINE: "1" });
  const offFrom = inbox.length;
  addKey(K.K2); addKey(K.K3);
  await waitFor(() => face(K.K2, offFrom).includes(strings("ja").offline) && face(K.K3, offFrom).includes(strings("ja").offline), 1500, "强制离线时显示各键日文缓存和离线标记");
  ok(faceShows(K.K2, "ja", offFrom) && faceShows(K.K3, "ja", offFrom), "强制离线时 K2/K3 应各显示东京多云间晴、上海阴的日文键面");
  ok(forecastReqs().length === reqOffline, "YUI_WEATHER_OFFLINE=1 不应发任何请求");
  // 离线时切换语言：仍然不联网、不改城市
  const offLangFrom = inbox.length;
  send(msgOf(K.K2, "sendToPlugin", { payload: { action: "weatherDetail", lang: "zh_CN" } }));
  await waitFor(() => faceShows(K.K2, "zh_CN", offLangFrom) && faceShows(K.K3, "zh_CN", offLangFrom), 1500, "离线时切回中文重画缓存");
  ok(face("K2", offLangFrom).includes(strings("zh_CN").offline) && face("K3", offLangFrom).includes(strings("zh_CN").offline), "离线切语言应保留离线标记");
  await sleep(150);
  ok(forecastReqs().length === reqOffline, "离线切语言或重试都不应联网，新增 " + (forecastReqs().length - reqOffline));
  ok(child.exitCode === null, "Phase 3 插件进程应一直存活");
  ok(!/unhandledRejection|uncaughtException|paint failed|render failed|handle .* failed/.test(logText()), "Phase 3 日志不应出现未捕获错误/渲染失败：" + logs.join("").slice(-1500));
} catch (e) {
  fail++;
  console.log("FAIL: 异常中止 " + (e && e.stack || e));
} finally {
  try { await stopPlugin(); } catch (e) {}
  try { wss.close(); } catch (e) {}
  try { server.close(); if (server.closeAllConnections) server.closeAllConnections(); } catch (e) {}
  restore();
}
console.log("protocol: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
