// 三语一致性 + 城市表规模 + 语言归一（不连网，不需要模拟器）
// 运行：node test/verify-i18n.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeLang, strings, condText, cityName } from "../src/i18n.mjs";
import { cityCount, lookupCity, listCities } from "../src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };

const LANGS = ["zh_CN", "zh_HK", "en"];
const WMO = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67,
             71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];

// 1. strings() 三语键位必须完全一致
const base = Object.keys(strings("zh_CN")).sort().join(",");
for (const l of LANGS) {
  ok(Object.keys(strings(l)).sort().join(",") === base,
     "strings() 键位在 " + l + " 与 zh_CN 不一致");
}

// 2. 天气码三语都要有短语，且不能是空串或没翻译的裸数字
for (const l of LANGS) {
  for (const code of WMO) {
    const t = condText(code, l);
    ok(typeof t === "string" && t.length > 0, "condText(" + code + ", " + l + ") 为空");
    ok(!/^[0-9]/.test(t), "condText(" + code + ", " + l + ") 像是没翻译: " + t);
  }
}

// 3. 语言归一：Studio / 模拟器传进来的各种形态都要落到三语之一
const CASES = [
  [undefined, "zh_CN"], ["", "zh_CN"], ["zh", "zh_CN"], ["zh_CN", "zh_CN"],
  ["zh-CN", "zh_CN"], ["zh-Hans", "zh_CN"], ["zh-SG", "zh_CN"],
  ["zh-HK", "zh_HK"], ["zh-TW", "zh_HK"], ["zh-Hant", "zh_HK"], ["zh-MO", "zh_HK"],
  ["en", "en"], ["en-US", "en"], ["en_GB", "en"]
];
for (const pair of CASES) {
  const raw = pair[0], want = pair[1];
  ok(normalizeLang(raw) === want,
     "normalizeLang(" + JSON.stringify(raw) + ") 期望 " + want + "，实际 " + normalizeLang(raw));
}
// 认不出的语言原样小写返回，由 strings() 兜底
ok(normalizeLang("fr-FR") === "fr-fr", "未知语言应原样返回");
ok(strings("fr-FR") === strings("zh_CN"), "未知语言未回退到 zh_CN");

// 4. 城市表规模与检索（中文 / 拼音 / 英文别名）
// 注：首字母缩写（heb、qhd）不走 lookupCity，由设置页的评分器兜底，这里不测。
ok(cityCount() >= 300, "城市表只有 " + cityCount() + " 个，少于 300");
ok(listCities().length === cityCount(), "listCities() 与 cityCount() 数量不一致");
const XN = lookupCity("西宁");
ok(XN != null && XN.name === "西宁", "查不到 西宁");
ok(lookupCity("xining") != null, "拼音（去空格）查不到 xining");
ok(lookupCity("xi ning") != null, "拼音（带空格）查不到 xi ning");
ok(lookupCity("Harbin") != null, "英文别名查不到 Harbin");
ok(lookupCity("不存在的城市xyz") == null, "乱查不该有结果");
ok(cityName(XN, "zh_CN").indexOf("西宁") >= 0, "中文城市名不对: " + cityName(XN, "zh_CN"));

// 全表索引完整性：每一行的 py 与首个英文别名都要能查回来
let idxOk = 0;
const badRows = [];
for (const c of listCities()) {
  const byPy = lookupCity(c.py) != null;
  const byAl = c.al.length === 0 || lookupCity(c.al[0]) != null;
  if (byPy && byAl) idxOk++; else badRows.push(c.n);
}
ok(idxOk === cityCount(), "城市索引只覆盖了 " + idxOk + "/" + cityCount() + " 行，缺: " + badRows.slice(0, 5).join(","));

// 5. 设置页的三份文案（zh_CN / zh_HK / en）键位必须一致，英文那份不能夹带中文
//    设置页是普通脚本不好 import，这里按文件里的三块字面量静态比对
const insp = fs.readFileSync(path.join(HERE, "..", "property-inspector", "weather", "inspector.js"), "utf8");
const sStart = insp.indexOf("const S = ");
const sEnd = insp.indexOf("\nfunction t(", sStart);
ok(sStart >= 0 && sEnd > sStart, "inspector.js 里找不到 S 字典");
const block = insp.slice(sStart, sEnd);
const parts = block.split(/\n\} : /);
ok(parts.length === 3, "S 字典不是三份（实际 " + parts.length + " 份）");
if (parts.length === 3) {
  const keySets = parts.map((p) => {
    const ks = new Set();
    for (const m of p.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9_]*):/gm)) ks.add(m[1]);
    return ks;
  });
  const labels = ["en", "zh_HK", "zh_CN"];
  const baseKeys = Array.from(keySets[2]).sort().join(",");
  for (let i = 0; i < 3; i++) {
    const got = Array.from(keySets[i]).sort().join(",");
    ok(got === baseKeys, "设置页 " + labels[i] + " 的键位与 zh_CN 不一致：缺 " +
       Array.from(keySets[2]).filter((k) => !keySets[i].has(k)).join(",") + "，多 " +
       Array.from(keySets[i]).filter((k) => !keySets[2].has(k)).join(","));
  }
  const cjk = parts[0].match(/[\u4e00-\u9fff]/g);
  ok(!cjk, "设置页英文文案里夹带了中文：" + (cjk ? cjk.slice(0, 8).join("") : ""));
  ok(keySets[0].has("title") && keySets[1].has("title") && keySets[2].has("title"), "设置页三份都缺 title");

  // 常用城市 chips 必须都能在城市表里查到，否则点了没反应（静默丢 chip）
  const qm = insp.match(/const QUICK_BY_LANG = (\{[\s\S]*?\n\})/);
  ok(!!qm, "inspector.js 里找不到 QUICK_BY_LANG");
  if (qm) {
    const table = new Function("return " + qm[1])();
    for (const [lang, names] of Object.entries(table)) {
      ok(Array.isArray(names) && names.length === 13,
         "QUICK_BY_LANG." + lang + " 不是 13 个（实际 " + ((names || []).length) + "）");
      for (const n of names) ok(lookupCity(n) != null, "常用城市 " + lang + " 的「" + n + "」查不到记录");
    }
  }
}

console.log("verify-i18n: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
