// 产物自检：bundle 是否完整、体积是否异常、有没有调试残留
// 运行：node test/verify-bundle.mjs（需要先 npm run build）
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(HERE, "..");
const BUNDLE = path.join(DIR, "dist", "app.js");
const MAX_BYTES = 400 * 1024;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };

ok(fs.existsSync(BUNDLE), "dist/app.js 不存在，请先跑 npm run build");

if (fs.existsSync(BUNDLE)) {
  const src = fs.readFileSync(BUNDLE, "utf8");
  const size = Buffer.byteLength(src);

  ok(size > 10000, "bundle 只有 " + size + " 字节，太小了");
  ok(size < MAX_BYTES, "bundle " + size + " 字节，超过 " + MAX_BYTES + " 上限");

  // Studio 集成必需的桥接与协议标记
  const REQUIRED = [
    "sendToPropertyInspector", "didReceiveSettings", "PropertyInspector",
    "Open-Meteo", "api.open-meteo.com", "cache.json", "429", "settings.json",
    "svgPng", "zh_HK"
  ];
  for (const m of REQUIRED) ok(src.indexOf(m) >= 0, "bundle 缺少标记 " + m);

  ok(src.indexOf("sourceMappingURL") < 0, "bundle 里残留了 sourceMappingURL");
  ok(src.indexOf("TODO") < 0 && src.indexOf("FIXME") < 0, "bundle 里残留了 TODO/FIXME");
  // 刷新定时器已按上下文拆成 ensureTimer(k)，进程末尾只需要 connect() 建立连接
  ok(/connect\(\);\s*$/.test(src), "bundle 结尾没有 connect();");
}

// 设置页是独立文件，不进 bundle
for (const f of ["property-inspector/weather/inspector.html",
                 "property-inspector/weather/inspector.js",
                 "property-inspector/weather/city-index.js"]) {
  ok(fs.existsSync(path.join(DIR, f)), "缺少设置页文件 " + f);
}

console.log("verify-bundle: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
