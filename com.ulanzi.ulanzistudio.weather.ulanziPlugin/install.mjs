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
import { execFileSync } from "node:child_process";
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

// 八个 Ulanzi Studio 默认语言文件都必须进安装目录（文件名取自官方 SDK adaptLanguage 的输出）。
const FILES = ["manifest.json", "package.json", "en.json", "zh_CN.json", "zh_HK.json", "ja_JP.json", "ko_KR.json", "de_DE.json", "es_ES.json", "pt_PT.json", "settings.json", "dist", "assets", "libs", "property-inspector"];

// 装文件时把正在跑的插件进程一起换掉，Studio 并不会自动重新拉起它：
// 旧进程读的还是已经被删掉的那份代码，界面上就是「改了没效果」。
// 这里只做提示，不去结束别人的进程。
function runningPluginPids(dir) {
  if (process.platform !== "win32") return [];
  const key = dir.toLowerCase().replace(/\\/g, "/");
  try {
    const out = execFileSync(
      "powershell",
      ["-NoProfile", "-NonInteractive", "-Command",
        "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { \"$($_.ProcessId)|$($_.CommandLine)\" }"],
      { encoding: "utf8", timeout: 8000, windowsHide: true }
    );
    const pids = [];
    for (const line of String(out).split(/\r?\n/)) {
      const i = line.indexOf("|");
      if (i <= 0) continue;
      const cmd = line.slice(i + 1).toLowerCase().replace(/\\/g, "/");
      if (cmd.includes(key)) pids.push(line.slice(0, i));
    }
    return pids;
  } catch {
    return [];
  }
}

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

const running = runningPluginPids(target);
if (running.length) {
  console.log("");
  console.log("注意：检测到插件进程仍在运行（pid " + running.join(", ") + "）。");
  console.log("      它读的是旧代码，必须**完全退出 Ulanzi Studio 再重新打开**才会加载新版本。");
} else {
  console.log("提示：如果 Ulanzi Studio 正在运行，请完全退出再打开——Studio 不会自动加载被替换的插件文件。");
}
console.log("main service: node " + path.join(target, "dist", "app.js") + " 127.0.0.1 3906 zh_CN");
