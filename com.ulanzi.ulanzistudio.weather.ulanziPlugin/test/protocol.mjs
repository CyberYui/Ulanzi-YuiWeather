// 协议层测试：起一个假 Studio（WebSocket 服务端）把 dist/app.js 拉起来，
// 断言四件事：
//   ① 配置按「键上下文」分份，A 键改城市不会影响 B 键
//   ② 天气详情只推给本键的设置页，不再广播
//   ③ 设置页上报的界面语言能切换键面城市名的写法（中文界面「北京」/ 英文界面「Beijing」）
//   ④ 断线重连（模拟休眠唤醒）后，各键按自己的配置自动重画，不用手动点按键
//   ⑤ 键面（state 里的 SVG）本身跟着界面语言走：英文界面必须是英文城市 + 英文天气，
//      且之后点键（run）不会把键面退回中文 —— 回归「Overcast · 西宁」
// 全程 YUI_WEATHER_OFFLINE=1 强制走缓存，不连网。
// 运行：node test/protocol.mjs   （会先跑一次 build，确保测的是当前源码）
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const APP = path.join(ROOT, "dist", "app.js");
const SETTINGS = path.join(ROOT, "settings.json");
const PORT = 39081;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 测试会覆写 settings.json（运行期文件，已在 .gitignore 里），跑完还原
const CACHE = path.join(ROOT, "cache.json");
const backup = fs.existsSync(SETTINGS) ? fs.readFileSync(SETTINGS) : null;
const cacheBackup = fs.existsSync(CACHE) ? fs.readFileSync(CACHE) : null;
function restore() {
  try {
    if (backup === null) { if (fs.existsSync(SETTINGS)) fs.unlinkSync(SETTINGS); }
    else fs.writeFileSync(SETTINGS, backup);
    if (cacheBackup === null) { if (fs.existsSync(CACHE)) fs.unlinkSync(CACHE); }
    else fs.writeFileSync(CACHE, cacheBackup);
  } catch (e) { console.log("warn: 还原 settings.json 失败: " + e.message); }
}

execFileSync(process.execPath, [path.join(ROOT, "build.mjs")], { cwd: ROOT, stdio: "ignore" });

// 旧扁平格式：用来验证升级后新键仍能继承全局值
fs.writeFileSync(SETTINGS, JSON.stringify({ city: "上海", unit: "f", refreshMin: 30, showCity: true, bgMode: "auto" }, null, 2));
// 离线模式下 renderAndPush 只用 cache.json；没有它键面就只剩「NO DATA」，
// 断言不到城市名与天气短语。
fs.writeFileSync(CACHE, JSON.stringify({
  temp: 6, feels: 3, hum: 41, wind: 5, precip: 0, code: 2, hi: 10, lo: -3,
  cond: "Partly cloudy", city: "Beijing", isDay: true, tz: "Asia/Shanghai",
  at: new Date().toISOString(), offline: false
}, null, 2));

const inbox = [];
let sock = null;
let connections = 0;
const wss = new WebSocketServer({ port: PORT });
const connected = new Promise((resolve) => {
  wss.on("connection", (s) => {
    sock = s;
    connections++;
    s.on("message", (b) => { try { inbox.push(JSON.parse(b.toString())); } catch (e) { /* 坏帧忽略 */ } });
    resolve();
  });
});

const logs = [];
const child = spawn(process.execPath, [APP, "127.0.0.1", String(PORT), "en"], {
  cwd: ROOT,
  env: Object.assign({}, process.env, { YUI_WEATHER_OFFLINE: "1" })
});
child.stdout.on("data", (d) => logs.push(d.toString()));
child.stderr.on("data", (d) => logs.push(d.toString()));

const send = (obj) => { if (sock && sock.readyState === 1) sock.send(JSON.stringify(obj)); };

async function waitFor(pred, ms, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (pred()) return true;
    await sleep(25);
  }
  throw new Error("超时：" + label + "\n" + logs.join("").slice(-1200));
}

// 问一次配置：返回该键的 settings
async function ask(uuid, key, actionid, label) {
  const from = inbox.length;
  send({ cmd: "getSettings", uuid, key, actionid });
  await waitFor(() => inbox.slice(from).some((m) => m.cmd === "didReceiveSettings" && m.key === key), 4000, label);
  const hit = inbox.slice(from).reverse().find((m) => m.cmd === "didReceiveSettings" && m.key === key);
  return hit ? hit.settings : null;
}

// 下发一次配置变更，等它把键面画出来
async function apply(uuid, key, actionid, param, label) {
  const from = inbox.length;
  send({ cmd: "run", uuid, key, actionid, param });
  await waitFor(() => inbox.slice(from).some((m) => m.cmd === "state"), 4000, label);
  await sleep(120);
}

const siTo = (uuid) => inbox.filter((m) => m.cmd === "sendToPropertyInspector" && m.uuid === uuid).length;

let K1, K2, K3;
try {
  await Promise.race([connected, sleep(8000).then(() => { throw new Error("插件 8 秒内没连上假 Studio"); })]);
  await sleep(200);

  // 1. 旧扁平配置升级：没单独配过的键继承全局值
  const s3 = await ask("U3", "K3", "A3", "K3 getSettings");
  ok(s3 && s3.city === "上海", "旧扁平配置没被继承，K3 拿到 " + JSON.stringify(s3));
  ok(s3 && s3.unit === "f", "旧扁平单位没被继承");

  // 2. 两个键各配各的城市
  await apply("U1", "K1", "A1", { city: "北京" }, "K1 run");
  await apply("U2", "K2", "A2", { city: "东京" }, "K2 run");
  const a1 = await ask("U1", "K1", "A1", "K1 getSettings");
  const a2 = await ask("U2", "K2", "A2", "K2 getSettings");
  ok(a1 && a1.city === "北京", "K1 的城市不是北京: " + JSON.stringify(a1));
  ok(a2 && a2.city === "东京", "K2 的城市不是东京: " + JSON.stringify(a2));

  // 3. 再改 K2，K1 的配置不能跟着变（Bug 1 的回归点）
  await apply("U2", "K2", "A2", { city: "巴黎" }, "K2 run again");
  const b1 = await ask("U1", "K1", "A1", "K1 getSettings after K2");
  const b2 = await ask("U2", "K2", "A2", "K2 getSettings after K2");
  ok(b1 && b1.city === "北京", "改 K2 之后 K1 的城市变成了 " + JSON.stringify(b1));
  ok(b2 && b2.city === "巴黎", "K2 的城市没更新: " + JSON.stringify(b2));

  // 4. 详情只推给本键：改 K2 不该给 K1 的设置页发任何东西
  const before = siTo("U1");
  await apply("U2", "K2", "A2", { city: "柏林" }, "K2 run for routing");
  await sleep(400);
  ok(siTo("U1") === before, "改 K2 却给 K1 推了 " + (siTo("U1") - before) + " 条详情");
  ok(siTo("U2") > 0, "改 K2 没给 K2 自己的设置页推详情");

  // 5. 局部更新：只改单位不该动城市
  await apply("U1", "K1", "A1", { unit: "c" }, "K1 unit only");
  const c1 = await ask("U1", "K1", "A1", "K1 after unit change");
  ok(c1 && c1.city === "北京", "只改单位把城市冲掉了: " + JSON.stringify(c1));
  ok(c1 && c1.unit === "c", "单位没写进去: " + JSON.stringify(c1));

  // 6. 落盘形状：分键 + 保留 legacy
  const onDisk = JSON.parse(fs.readFileSync(SETTINGS, "utf8"));
  ok(onDisk.version === 2, "settings.json 没升级成 version 2");
  ok(onDisk.legacy && onDisk.legacy.city === "上海", "升级后 legacy 丢了全局城市");
  const keys = Object.keys(onDisk.keys || {});
  ok(keys.some((k) => k.indexOf("K1") >= 0) && keys.some((k) => k.indexOf("K2") >= 0), "分键配置没落盘: " + keys.join(","));

  // 7. 设置页上报界面语言：同一个键，中文界面显示「北京」，英文界面显示「Beijing」
  //    （Bug：英文界面里常用城市与详情里的城市名还是中文）
  async function detailCity(uuid, key, actionid, lang, label) {
    const from = inbox.length;
    send({ cmd: "sendToPlugin", uuid, key, actionid, payload: { action: "weatherDetail", lang } });
    await waitFor(
      () => inbox.slice(from).some((m) => m.cmd === "sendToPropertyInspector" && m.key === key && m.payload && m.payload.weather),
      5000, label);
    const hit = inbox.slice(from).reverse().find((m) => m.cmd === "sendToPropertyInspector" && m.key === key && m.payload && m.payload.weather);
    return hit.payload.weather.city;
  }
  const zh = await detailCity("U1", "K1", "A1", "zh_CN", "K1 detail zh_CN");
  ok(zh === "北京", "中文界面下 K1 的城市名不是「北京」: " + zh);
  const en = await detailCity("U1", "K1", "A1", "en", "K1 detail en");
  ok(en === "Beijing", "英文界面下 K1 的城市名不是「Beijing」: " + en);
  // 再切回中文：确认不是「切一次就锁死」
  const zh2 = await detailCity("U1", "K1", "A1", "zh_CN", "K1 detail zh_CN again");
  ok(zh2 === "北京", "再切回中文后 K1 的城市名不是「北京」: " + zh2);

  // 9. 键面语言（Bug：英文界面键面是「Overcast · 西宁」，一半英文一半中文；
  //    而且只有被选中的那个键会换，其余键还是中文）
  //    两个来源必须同时正确：cond 走 condText(code, lang)，city 走 cityName(loc, lang)，
  //    而 loc 由 cities.mjs 的 toLocation() 给出 —— 它以前把 al 丢掉了。
  const decodeSvg = (m, key) => {
    const st = m.param.statelist.find((x) => x.key === key);
    return Buffer.from(String(st.data).split(",").pop(), "base64").toString("utf8");
  };
  async function faceSvg(uuid, key, actionid, label) {
    const from = inbox.length;
    send({ cmd: "run", uuid, key, actionid });
    await waitFor(() => inbox.slice(from).some((m) => m.cmd === "state" && m.param && m.param.statelist && m.param.statelist.some((x) => x.key === key)), 5000, label);
    return decodeSvg(inbox.slice(from).reverse().find((m) => m.cmd === "state"), key);
  }
  // 不点键，直接读这个键最近一次画出来的键面
  const lastFace = (key) => {
    const m = inbox.slice().reverse().find((x) => x.cmd === "state" && x.param && x.param.statelist && x.param.statelist.some((s) => s.key === key));
    return m ? decodeSvg(m, key) : "";
  };
  const CJK = /[\u4e00-\u9fff]/;

  await faceSvg("U1", "K1", "A1", "K1 base face");
  await faceSvg("U2", "K2", "A2", "K2 base face");
  ok(CJK.test(lastFace("K1")), "中文界面下 K1 键面没有中文: " + lastFace("K1").slice(0, 160));

  // 只从 K1 的设置页上报 en —— K2 必须自动跟着换，不用去点它
  send({ cmd: "sendToPlugin", uuid: "U1", key: "K1", actionid: "A1", payload: { action: "weatherDetail", lang: "en" } });
  await sleep(900);
  const en1 = lastFace("K1"), en2 = lastFace("K2");
  ok(en1.includes("Beijing") && en1.includes("Partly cloudy") && !CJK.test(en1), "K1 英文键面不对: " + en1.slice(0, 200));
  ok(en2.includes("Berlin") && !CJK.test(en2), "K2 没有跟着换成英文: " + en2.slice(0, 200));

  // 日文：从 K2 上报，K1 也要跟着换；天气必须是日文
  send({ cmd: "sendToPlugin", uuid: "U2", key: "K2", actionid: "A2", payload: { action: "weatherDetail", lang: "ja" } });
  await sleep(900);
  const ja1 = lastFace("K1"), ja2 = lastFace("K2");
  ok(ja1.includes("くもり") && !CJK.test(ja1), "K1 日文键面天气不是日文: " + ja1.slice(0, 200));
  ok(ja2.includes("くもり") && !CJK.test(ja2), "K2 日文键面天气不是日文: " + ja2.slice(0, 200));

  // 切回中文：必须真的回到中文（不是「切一次就锁死」）
  send({ cmd: "sendToPlugin", uuid: "U1", key: "K1", actionid: "A1", payload: { action: "weatherDetail", lang: "zh_CN" } });
  await sleep(900);
  const back1 = lastFace("K1"), back2 = lastFace("K2");
  ok(back1.includes("北京") && back1.includes("多云"), "切回中文后 K1 键面没回到中文: " + back1.slice(0, 200));
  ok(back2.includes("柏林") && back2.includes("多云"), "切回中文后 K2 键面没回到中文: " + back2.slice(0, 200));

  // 插件进程不能因为异步错误死掉
  ok(child.exitCode === null, "插件进程已退出（exitCode=" + child.exitCode + "），异步错误没兜住");
  ok(!logs.join("").includes("unhandledRejection"), "日志里出现 unhandledRejection");

  // 8. 断线重连（休眠唤醒/网络抖动）：各键应按自己的配置自动重画，不用手动点按键
  const statesBefore = inbox.filter((m) => m.cmd === "state").length;
  try { sock.close(); } catch (e) { /* 已关闭 */ }
  await waitFor(() => connections >= 2, 8000, "插件没有自动重连");
  await waitFor(() => inbox.filter((m) => m.cmd === "state").length > statesBefore, 6000, "重连后没有自动重画");
  const replayed = inbox.slice(inbox.map((m) => m.cmd).lastIndexOf("state")).length;
  ok(replayed > 0, "重连后没有补发键面状态");
} catch (e) {
  fail++;
  console.log("ERROR: " + e.message);
} finally {
  try { child.kill(); } catch (e) { /* 已退出 */ }
  await sleep(120);
  try { wss.close(); } catch (e) { /* 已关闭 */ }
  restore();
}

console.log("protocol: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);