// 读取 assets/backgrounds/bg-<kind>.jpg，生成 src/backgrounds.mjs（base64 data URI）。
// 源图 256×256、已压暗，白字可读。改图后重跑：node gen-backgrounds.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(HERE, "assets", "backgrounds");
const KINDS = ["sun", "partly", "cloud", "fog", "rain", "snow", "storm"];

const out = [
  "// 由 gen-backgrounds.mjs 生成，请勿手改。源图：assets/backgrounds/bg-<kind>.jpg",
  "export const BG_IMAGES = {"
];
let total = 0;
for (const k of KINDS) {
  const p = path.join(DIR, "bg-" + k + ".jpg");
  if (!fs.existsSync(p)) { console.error("missing " + p); process.exit(1); }
  const buf = fs.readFileSync(p);
  total += buf.length;
  out.push("  " + k + ': "data:image/jpeg;base64,' + buf.toString("base64") + '",');
}
out.push("};", "");
fs.writeFileSync(path.join(HERE, "src", "backgrounds.mjs"), out.join("\n"));
console.log("generated src/backgrounds.mjs (" + KINDS.length + " images, " + total + " bytes raw)");
