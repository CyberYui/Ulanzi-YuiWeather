// 生成 README / 商店用的键面样张（SVG，平台无关）
// 运行：node test/make-screenshots.mjs
// 产物：resources/screenshots/*.svg（再由 scripts/svg2png 之类的工具转 PNG；
// 仓库里只提交 SVG，避免把某个渲染器的产物钉死）。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svgPng, svgText } from "../src/render.mjs";
import { condText, cityName, normalizeLang } from "../src/i18n.mjs";
import { lookupCity } from "../src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "..", "..", "resources", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

function decode(dataUrl) {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf("base64,") + 7), "base64");
}
// 样张全部用真实城市表里的城市，保证地名/坐标与线上行为一致
const CASES = [
  ["keyface-sunny",     "北京",   0,  7,  "zh_CN", true,  false],
  ["keyface-partly",    "上海",   2,  14, "zh_CN", true,  false],
  ["keyface-rain",      "广州",   61, 19, "zh_CN", true,  false],
  ["keyface-snow",      "哈尔滨", 71, -5, "zh_CN", true,  false],
  ["keyface-storm",     "重庆",   95, 24, "zh_CN", false, false],
  ["keyface-night-en",  "东京",   0,  12, "en",    false, false],
  ["keyface-overcast-en","伦敦",  3,  8,  "en",    true,  false],
  ["keyface-offline",   "北京",   2,  7,  "zh_CN", true,  true],
  ["keyface-nodata",    null,     2,  null,"zh_CN", true,  false]
];

for (const [name, city, code, temp, lang, isDay, offline] of CASES) {
  const cfg = { unit: "c", showCity: true, bgMode: "auto" };
  const l = normalizeLang(lang);
  let buf;
  if (!city) {
    buf = decode(svgText("无数据", l));
  } else {
    const hit = lookupCity(city);
    const w = {
      temp, feels: temp, hum: 55, wind: 12, precip: code >= 61 ? 1.2 : 0,
      code, cond: condText(code, l), hi: temp + 3, lo: temp - 4,
      city: cityName(hit, l), isDay, tz: "Asia/Shanghai",
      at: new Date().toISOString(), offline
    };
    buf = decode(svgPng(w, cfg, l));
  }
  fs.writeFileSync(path.join(OUT, name + ".svg"), buf);
  console.log("wrote " + name + ".svg (" + buf.length + " bytes)");
}
