// 把运行所需文件复制到 Ulanzi Studio 的插件目录
//
// 用法:
//   node install.mjs                 -> 装到本机 Ulanzi Studio
//   node install.mjs --sim           -> 装到官方 SDK 模拟器
//   node install.mjs --target <绝对路径>
//
// 环境变量:
//   ULANZI_PLUGINS_DIR   插件根目录（默认 Windows: %APPDATA%\Ulanzi\UlanziDeck\Plugins，
//                        macOS: ~/Library/Application Support/Ulanzi/UlanziDeck/Plugins）
//   ULANZI_SIM_DIR       模拟器插件根目录（--sim 时用）
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
function arg(name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
}

export const PLUGIN_DIR = "com.ulanzi.ulanzistudio.weather.ulanziPlugin";

function defaultPluginsDir() {
  const override = process.env.ULANZI_PLUGINS_DIR;
  if (override) return override;
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Application Support", "Ulanzi", "UlanziDeck", "Plugins");
  }
  const appdata = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  return path.join(appdata, "Ulanzi", "UlanziDeck", "Plugins");
}

const base = args.includes("--sim")
  ? (process.env.ULANZI_SIM_DIR || path.join("UlanziDeckSimulator", "plugins"))
  : defaultPluginsDir();
const target = arg("--target", path.join(base, PLUGIN_DIR));

const FILES = ["manifest.json", "package.json", "zh_CN.json", "en.json", "settings.json", "dist", "assets", "libs", "property-inspector"];

// 保留已有的设置与缓存
const keep = {};
for (const f of ["settings.json", "cache.json"]) {
  try { keep[f] = fs.readFileSync(path.join(target, f), "utf8"); } catch {}
}

// 目标目录可能被占用（模拟器/Studio 正在跑旧插件），先改名再删
try {
  fs.rmSync(target, { recursive: true, force: true });
} catch (e) {
  const aside = target + ".old-" + Date.now();
  fs.renameSync(target, aside);
  try { fs.rmSync(aside, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch {}
}
fs.mkdirSync(target, { recursive: true });
for (const f of FILES) {
  const src = path.join(process.cwd(), f);
  if (!fs.existsSync(src)) { console.log("skip (missing): " + f); continue; }
  fs.cpSync(src, path.join(target, f), { recursive: true });
}
for (const [f, c] of Object.entries(keep)) {
  fs.writeFileSync(path.join(target, f), c);
}
console.log("installed -> " + target);
console.log("main service: node " + path.join(target, "dist", "app.js") + " 127.0.0.1 39069 zh_CN");
