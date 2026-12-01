// 把 src/main.js 打成单文件 dist/app.js（Ulanzi Studio 用自带 node 运行，无 node_modules）
import { build } from "esbuild";

await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  platform: "node",
  target: "node20",
  format: "cjs",
  outfile: "dist/app.js",
  logLevel: "info"
});
console.log("built dist/app.js");
