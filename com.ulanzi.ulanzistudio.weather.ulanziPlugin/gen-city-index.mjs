// 从 src/cities.mjs 生成设置页用的城市索引（window.CITY_INDEX）
// 由 package.json 的 prebuild 自动执行；不要手改产物。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listCities } from "./src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "property-inspector", "weather", "city-index.js");
const rows = listCities().map((c) => ({
  n: c.n, a: c.a, al: c.al || [], py: c.py || "", lat: c.lat, lon: c.lon
}));
const body = "window.CITY_INDEX = " + JSON.stringify(rows) + ";\n";
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, body);
console.log("city-index.js: " + rows.length + " cities, " + body.length + " bytes");
