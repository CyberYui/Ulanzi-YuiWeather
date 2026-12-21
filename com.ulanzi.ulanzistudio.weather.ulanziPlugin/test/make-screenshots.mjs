// 生成 README / 商店用的八语键面样张（SVG，平台无关）
// 运行：node test/make-screenshots.mjs（根目录 npm run screenshots 同样入口）
// 产物：resources/screenshots/<bcp47>/<scene>.svg；再用 Chrome 等 SVG 渲染器
// 栅格化为同名 PNG。八种语言的键面、天气短语、离线与无数据状态都走真实渲染层。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svgPng, svgText } from "../src/render.mjs";
import { condText, cityName, normalizeLang, strings } from "../src/i18n.mjs";
import { lookupCity } from "../src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "..", "..", "resources", "screenshots");
fs.mkdirSync(OUT, { recursive: true });
function decode(dataUrl) {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf("base64,") + 7), "base64");
}
// 城市输入用离线表能命中的正式名或别名；显示名由 cityName() 按语言决定。
// 每个语言六种天气 + 离线 + 无数据，全部是样例数据，不代表实时预报。
const SCENES = {
  zh_CN: [
    ["sunny", "北京", 0, 7, true, false], ["partly", "上海", 2, 14, true, false],
    ["rain", "广州", 61, 19, true, false], ["snow", "哈尔滨", 71, -5, true, false],
    ["storm", "重庆", 95, 24, false, false], ["cloudy", "成都", 3, 16, true, false],
    ["offline", "上海", 2, 7, true, true], ["nodata", null, 2, null, true, false]
  ],
  zh_HK: [
    ["sunny", "北京", 0, 7, true, false], ["partly", "香港", 2, 22, true, false],
    ["rain", "上海", 61, 19, true, false], ["snow", "北京", 71, -3, true, false],
    ["storm", "南京", 95, 24, false, false], ["cloudy", "成都", 3, 16, true, false],
    ["offline", "香港", 2, 22, true, true], ["nodata", null, 2, null, true, false]
  ],
  en: [
    ["sunny", "Sydney", 0, 24, true, false], ["partly", "London", 2, 14, true, false],
    ["rain", "Singapore", 63, 27, true, false], ["snow", "Toronto", 71, -4, true, false],
    ["storm", "New York", 95, 24, false, false], ["cloudy", "Singapore", 3, 27, true, false],
    ["offline", "London", 2, 9, true, true], ["nodata", null, 2, null, true, false]
  ],
  de: [
    ["sunny", "Berlin", 0, 3, true, false], ["partly", "Paris", 2, 14, true, false],
    ["rain", "Hamburg", 56, 1, true, false], ["snow", "Toronto", 71, -4, true, false],
    ["storm", "New York", 95, 24, false, false], ["cloudy", "London", 3, 9, true, false],
    ["offline", "Hamburg", 2, 6, true, true], ["nodata", null, 2, null, true, false]
  ],
  es: [
    ["sunny", "Madrid", 0, 11, true, false], ["partly", "Barcelona", 2, 16, true, false],
    ["rain", "Buenos Aires", 82, 24, true, false], ["snow", "Toronto", 71, -3, true, false],
    ["storm", "New York", 95, 24, false, false], ["cloudy", "London", 3, 10, true, false],
    ["offline", "Madrid", 2, 11, true, true], ["nodata", null, 2, null, true, false]
  ],
  pt: [
    ["sunny", "Lisbon", 0, 18, true, false], ["partly", "Lisbon", 2, 16, true, false],
    ["rain", "São Paulo", 65, 23, true, false], ["snow", "Toronto", 86, -3, true, false],
    ["storm", "Rio de Janeiro", 95, 28, false, false], ["cloudy", "London", 3, 12, true, false],
    ["offline", "Lisbon", 2, 16, true, true], ["nodata", null, 2, null, true, false]
  ],
  ja: [
    ["sunny", "Tokyo", 0, 18, true, false], ["partly", "Seoul", 2, 9, true, false],
    ["rain", "Singapore", 63, 27, true, false], ["snow", "哈尔滨", 71, -4, true, false],
    ["storm", "New York", 95, 24, false, false], ["cloudy", "London", 3, 9, true, false],
    ["offline", "Tokyo", 2, 18, true, true], ["nodata", null, 2, null, true, false]
  ],
  ko: [
    ["sunny", "Seoul", 0, 5, true, false], ["partly", "Tokyo", 2, 12, true, false],
    ["rain", "Singapore", 65, 27, true, false], ["snow", "哈尔滨", 73, -4, true, false],
    ["storm", "New York", 95, 24, false, false], ["cloudy", "London", 3, 9, true, false],
    ["offline", "Seoul", 2, 5, true, true], ["nodata", null, 2, null, true, false]
  ]
};
const FOLDER = { zh_CN: "zh-CN", zh_HK: "zh-HK", en: "en", de: "de", es: "es", pt: "pt", ja: "ja", ko: "ko" };
let total = 0;
for (const [lang, scenes] of Object.entries(SCENES)) {
  const l = normalizeLang(lang);
  const dir = path.join(OUT, FOLDER[l]);
  fs.mkdirSync(dir, { recursive: true });
  for (const [theme, city, code, temp, isDay, offline] of scenes) {
    const cfg = { unit: "c", showCity: true, bgMode: "auto" };
    let buf;
    if (!city) {
      buf = decode(svgText(strings(l).nodata, l));
    } else {
      const hit = lookupCity(city);
      if (!hit) throw new Error("sample city not in offline table: " + city + " (" + lang + ")");
      const w = { temp, feels: temp - 2, hum: 58, wind: 12, precip: code >= 51 ? 1.2 : 0,
        code, cond: condText(code, l), hi: temp + 3, lo: temp - 4,
        city: cityName(hit, l), isDay, tz: "UTC", at: new Date().toISOString(), offline };
      buf = decode(svgPng(w, cfg, l));
    }
    fs.writeFileSync(path.join(dir, theme + ".svg"), buf);
    total++;
  }
  console.log(FOLDER[l] + ": " + scenes.length + " localized SVG key faces");
}
console.log("wrote " + total + " files under " + OUT);
