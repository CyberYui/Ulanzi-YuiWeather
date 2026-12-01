// 把 src/main.js 打成单文件 dist/app.js
// Ulanzi Studio 用自带 node 直接运行 dist/app.js，不需要 node_modules
import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "dist", "app.js");

await build({
  entryPoints: [path.join(HERE, "src", "main.js")],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "cjs",
  outfile: OUT,
  logLevel: "info",
});
console.log("built " + OUT);
