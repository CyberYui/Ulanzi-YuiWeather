
// 把插件文件夹打成 <plugin>.zip（商店 / GitHub Release 用的分发包）
//
// 不依赖系统 zip / PowerShell：PowerShell 的 Compress-Archive 会在 zip 里写
// 反斜杠路径，部分平台的解压库读不了。这里自己写一个「存储型」zip
// （method 0，不压缩），路径统一用 /，任何标准解压库都能读。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN_ID = "com.ulanzi.ulanzistudio.weather.ulanziPlugin";
const DIR = path.join(ROOT, PLUGIN_ID);
const OUT = path.join(ROOT, "dist", PLUGIN_ID + ".zip");

if (!fs.existsSync(path.join(DIR, "manifest.json"))) {
  console.error("missing " + path.join(DIR, "manifest.json"));
  process.exit(1);
}
if (!fs.existsSync(path.join(DIR, "dist", "app.js"))) {
  console.error("missing " + path.join(DIR, "dist", "app.js") + " — run: npm run build");
  process.exit(1);
}

// CRC32（IEEE 802.3，与 zip 一致）
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

// 只带运行时需要的文件：src、test、构建脚本、缓存与本机设置升级残留
// 不进分发包，避免把开发/测试文件和旧配置一起交给用户。新增运行时目录
// 或语言元数据文件时必须同步更新这里的白名单。
const RUNTIME_FILES = [
  "manifest.json", "package.json", "settings.json",
  "en.json", "zh_CN.json", "zh_HK.json", "de_DE.json", "es_ES.json", "pt_PT.json", "ja_JP.json", "ko_KR.json",
  "dist/app.js",
];
const RUNTIME_DIRS = ["assets", "libs", "property-inspector"];
const entries = [];
function collect(abs, rel) {
  for (const name of fs.readdirSync(abs).sort()) {
    if (name.startsWith(".")) continue;
    const a = path.join(abs, name);
    const r = rel ? rel + "/" + name : name;
    const st = fs.statSync(a);
    if (st.isDirectory()) collect(a, r);
    else if (st.isFile() && !name.endsWith(".map")) entries.push({ abs: a, rel: r, size: st.size, mtime: st.mtime });
  }
}
for (const file of RUNTIME_FILES) {
  const abs = path.join(DIR, file);
  if (!fs.existsSync(abs)) { console.error("missing runtime file: " + file); process.exit(1); }
  entries.push({ abs, rel: PLUGIN_ID + "/" + file, size: fs.statSync(abs).size, mtime: fs.statSync(abs).mtime });
}
for (const dir of RUNTIME_DIRS) collect(path.join(DIR, dir), PLUGIN_ID + "/" + dir);
if (entries.some((e) => /(^|\/)(src|test|node_modules)\/|\.log$|cache\.json$/.test(e.rel))) throw new Error("development-only file leaked into package");

const chunks = [];
const central = [];
let offset = 0;

function dosDateTime(d) {
  const y = Math.max(1980, d.getFullYear());
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

for (const e of entries) {
  const data = fs.readFileSync(e.abs);
  const crc = crc32(data);
  const { time, date } = dosDateTime(e.mtime);
  const nameBuf = Buffer.from(e.rel, "utf8");

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);   // local file header signature
  local.writeUInt16LE(20, 4);           // version needed
  local.writeUInt16LE(0, 6);            // flags
  local.writeUInt16LE(0, 8);            // method 0 = stored
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(date, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(e.size, 18);      // compressed size
  local.writeUInt32LE(e.size, 22);      // uncompressed size
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);           // extra length
  chunks.push(local, nameBuf, data);

  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0);     // central directory signature
  cen.writeUInt16LE(20, 4);             // version made by
  cen.writeUInt16LE(20, 6);             // version needed
  cen.writeUInt16LE(0, 8);
  cen.writeUInt16LE(0, 10);
  cen.writeUInt16LE(time, 12);
  cen.writeUInt16LE(date, 14);
  cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(e.size, 20);
  cen.writeUInt32LE(e.size, 24);
  cen.writeUInt16LE(nameBuf.length, 28);
  cen.writeUInt16LE(0, 30);
  cen.writeUInt16LE(0, 32);
  cen.writeUInt16LE(0, 34);
  cen.writeUInt16LE(0, 36);
  cen.writeUInt32LE(0, 38);
  cen.writeUInt32LE(offset, 42);
  central.push(cen, nameBuf);

  offset += 30 + nameBuf.length + e.size;
}

const centralBuf = Buffer.concat(central);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0);
eocd.writeUInt16LE(0, 4);
eocd.writeUInt16LE(0, 6);
eocd.writeUInt16LE(entries.length, 8);
eocd.writeUInt16LE(entries.length, 10);
eocd.writeUInt32LE(centralBuf.length, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, Buffer.concat([...chunks, centralBuf, eocd]));
console.log("packaged " + OUT + " (" + fs.statSync(OUT).size + " bytes, " + entries.length + " files)");
