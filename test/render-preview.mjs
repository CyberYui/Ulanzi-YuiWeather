// 渲染预览：node test/render-preview.mjs [outdir]
// 生成各 WMO 码 + 离线 + 华氏 + 隐藏城市的样例 SVG，用来目视校验键面排版
import fs from "node:fs";
import path from "node:path";
import { svgPng, svgText, pictoKind, toUnit, condText } from "../src/render.mjs";

const out = process.argv[2] || "scratch/ulanzi-preview";
fs.mkdirSync(out, { recursive: true });
const STR = { offline: "离线", nodata: "无数据", updated: "更新", feels: "体感" };
const base = { city: "北京", at: new Date().toISOString(), hum: 40, offline: false };

const cases = [
  ["01-sun", 0, 7], ["02-partly", 2, 12], ["03-cloud", 3, 9], ["45-fog", 45, 4],
  ["61-rain", 61, 11], ["71-snow", 71, -3], ["95-storm", 95, 18]
];
for (const [name, code, temp] of cases) {
  const w = Object.assign({}, base, { code, cond: condText(code), temp, feels: temp, hi: temp + 3, lo: temp - 4 });
  fs.writeFileSync(path.join(out, name + ".svg"), decode(svgPng(w, { unit: "c", showCity: true }, STR)));
}
// 离线（有缓存）
{
  const w = Object.assign({}, base, { code: 2, cond: "多云", temp: 7, hi: 9, lo: 3, offline: true });
  fs.writeFileSync(path.join(out, "90-offline.svg"), decode(svgPng(w, {}, STR)));
}
// 华氏 + 隐藏城市
{
  const w = Object.assign({}, base, { code: 0, cond: "晴", temp: 21, hi: 25, lo: 15 });
  fs.writeFileSync(path.join(out, "91-f-nocity.svg"), decode(svgPng(w, { unit: "f", showCity: false }, STR)));
}
// 无数据
fs.writeFileSync(path.join(out, "92-nodata.svg"), decode(svgText("无数据", STR)));

function decode(dataUrl) {
  const i = dataUrl.indexOf("base64,");
  return Buffer.from(dataUrl.slice(i + 7), "base64");
}
console.log("wrote " + (cases.length + 3) + " svg to " + out);
console.log("pictoKind spot-check:", [0, 2, 3, 45, 61, 71, 95, 999].map(pictoKind).join(","));
console.log("toUnit 0c->f:", toUnit(0, "f"), " 100c->f:", toUnit(100, "f"));
