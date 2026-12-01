// 把运行所需文件复制到 Ulanzi Studio 的插件目录
//
// 用法:
//   node install.mjs                 -> 装到本机 Ulanzi Studio
//   node install.mjs --sim           -> 装到官方 SDK 模拟器
//   node install.mjs --target <绝对路径>
//
// 路径都以本脚本所在目录（插件文件夹）为准，从任何目录运行都一致。
//
// 环境变量:
//   ULANZI_PLUGINS_DIR   插件根目录（默认 Windows: %APPDATA%\Ulanzi\UlanziDeck\Plugins，
//                        macOS: ~/Library/Application Support/Ulanzi/UlanziDeck/Plugins）
//   ULANZI_SIM_DIR       模拟器插件根目录（--sim 时用）
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");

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

// 模拟器插件目录：优先环境变量，其次仓库内的官方 SDK 副本
function defaultSimDir() {
  const bundled = path.join(REPO_ROOT, "ulanzi_plugin_example", "UlanziDeckSimulator", "plugins");
  if (fs.existsSync(bundled)) return bundled;
  return path.join(process.cwd(), "UlanziDeckSimulator", "plugins");
}

const base = args.includes("--sim")
  ? (process.env.ULANZI_SIM_DIR || defaultSimDir())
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
  fs.rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
} catch (e) {
  const aside = target + ".old-" + Date.now();
  fs.renameSync(target, aside);
  try { fs.rmSync(aside, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch {}
}
fs.mkdirSync(target, { recursive: true });
let copied = 0;
for (const f of FILES) {
  const src = path.join(HERE, f);
  if (!fs.existsSync(src)) { console.log("skip (missing): " + f); continue; }
  fs.cpSync(src, path.join(target, f), { recursive: true });
  copied++;
}
for (const [f, c] of Object.entries(keep)) {
  fs.writeFileSync(path.join(target, f), c);
}
console.log("installed " + copied + " items -> " + target);
console.log("main service: node " + path.join(target, "dist", "app.js") + " 127.0.0.1 3906 zh_CN");