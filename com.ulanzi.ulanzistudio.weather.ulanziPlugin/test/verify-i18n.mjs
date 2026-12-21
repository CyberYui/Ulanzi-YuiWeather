// 八语一致性 + 城市表规模 + 语言归一（不连网，不需要模拟器）
// 运行：node test/verify-i18n.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeLang, strings, condText, cityName } from "../src/i18n.mjs";
import { cityCount, lookupCity, listCities } from "../src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };

const LANGS = ["zh_CN", "zh_HK", "en", "de", "es", "pt", "ja", "ko"];
const WMO = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67,
             71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];

// 1. strings() 各语言键位必须完全一致
const base = Object.keys(strings("zh_CN")).sort().join(",");
for (const l of LANGS) {
  ok(Object.keys(strings(l)).sort().join(",") === base,
     "strings() 键位在 " + l + " 与 zh_CN 不一致");
}

// 2. 天气码每种语言都要有短语，且不能是空串或没翻译的裸数字
for (const l of LANGS) {
  for (const code of WMO) {
    const t = condText(code, l);
    ok(typeof t === "string" && t.length > 0, "condText(" + code + ", " + l + ") 为空");
    ok(!/^[0-9]/.test(t), "condText(" + code + ", " + l + ") 像是没翻译: " + t);
  }
}

// 3. 语言归一：Studio / 模拟器传进来的各种形态都要落到收录的语言之一
const CASES = [
  [undefined, "zh_CN"], ["", "zh_CN"], ["zh", "zh_CN"], ["zh_CN", "zh_CN"],
  ["zh-CN", "zh_CN"], ["zh-Hans", "zh_CN"], ["zh-SG", "zh_CN"],
  ["zh-HK", "zh_HK"], ["zh-TW", "zh_HK"], ["zh-Hant", "zh_HK"], ["zh-MO", "zh_HK"],
  ["en", "en"], ["en-US", "en"], ["en_GB", "en"],
  ["de", "de"], ["de-DE", "de"], ["de_DE", "de"], ["de-AT", "de"], ["de-CH", "de"],
  ["es", "es"], ["es-ES", "es"], ["es_ES", "es"], ["es-419", "es"], ["es-MX", "es"],
  ["pt", "pt"], ["pt-PT", "pt"], ["pt_PT", "pt"], ["pt-BR", "pt"],
  ["ja", "ja"], ["ja-JP", "ja"], ["ja_JP", "ja"],
  ["ko", "ko"], ["ko-KR", "ko"], ["ko_KR", "ko"]
];
for (const pair of CASES) {
  const raw = pair[0], want = pair[1];
  ok(normalizeLang(raw) === want,
     "normalizeLang(" + JSON.stringify(raw) + ") 期望 " + want + "，实际 " + normalizeLang(raw));
}
// 没收录的语言按英文走（插件上架海外社区，退回中文不合适）
ok(normalizeLang("fr-FR") === "en", "未知语言应归一到 en");
ok(normalizeLang("it-IT") === "en" && normalizeLang("nl-NL") === "en", "未知语言应归一到 en");
ok(strings("fr-FR") === strings("en"), "未知语言回退到 en 而不是中文");
// 德/西/葡的天气短语必须是各自的翻译，而不是回退到英文或中文
ok(condText(0, "de") !== condText(0, "en") && condText(0, "de") !== condText(0, "zh_CN"), "德语天气短语未本地化");
ok(condText(0, "es") !== condText(0, "en") && condText(0, "es") !== condText(0, "zh_CN"), "西语天气短语未本地化");
ok(condText(0, "pt") !== condText(0, "en") && condText(0, "pt") !== condText(0, "zh_CN"), "葡语天气短语未本地化");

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

// 5. 设置页的八份文案键位必须一致，英文/德/西/葡不能夹带中文或日韩文字，
//    日文必须有假名，韩文必须有谚文，德/西/葡必须各自有本语言的拼写特征
//    设置页是普通脚本不好 import，这里按文件里的字面量静态比对
const insp = fs.readFileSync(path.join(HERE, "..", "property-inspector", "weather", "inspector.js"), "utf8");
const dicts = {};
let dm;
const dre = /const (S_[A-Z_]+) = \{([\s\S]*?)\n\};/g;
while ((dm = dre.exec(insp))) dicts[dm[1]] = dm[2];
const DICT_NAMES = ["S_EN", "S_HK", "S_CN", "S_JA", "S_KO", "S_DE", "S_PT", "S_ES"];
ok(DICT_NAMES.every((n) => dicts[n]), "S 字典缺份：" + DICT_NAMES.filter((n) => !dicts[n]).join(","));
const keySet = (body) => {
  const ks = new Set();
  for (const mm of String(body).matchAll(/^\s{2}([A-Za-z][A-Za-z0-9_]*):/gm)) ks.add(mm[1]);
  return ks;
};
const QUICK_KEYS = { zh_CN: 13, zh_HK: 13, en: 13, de: 13, pt: 13, es: 13, ja: 13, ko: 13 };
const baseKeys = Array.from(keySet(dicts.S_CN)).sort().join(",");
ok(baseKeys.length > 30, "S_CN 只解析出 " + baseKeys.split(",").length + " 个键，正则可能失配");
for (const n of DICT_NAMES) {
  const got = Array.from(keySet(dicts[n])).sort().join(",");
  ok(got === baseKeys, "设置页 " + n + " 的键位与 S_CN 不一致：缺 " +
     Array.from(keySet(dicts.S_CN)).filter((k) => !keySet(dicts[n]).has(k)).join(",") + "，多 " +
     Array.from(keySet(dicts[n])).filter((k) => !keySet(dicts.S_CN).has(k)).join(","));
}
ok(!/[\u4e00-\u9fff]/.test(dicts.S_EN), "设置页英文文案里夹带了中文");
ok(!/[\u3040-\u30ff]/.test(dicts.S_EN), "设置页英文文案里夹带了日文假名");
ok(!/[\uac00-\ud7af]/.test(dicts.S_EN), "设置页英文文案里夹带了韩文");
ok(/[\u3040-\u30ff]/.test(dicts.S_JA), "设置页日文文案里没有假名，可能没翻译");
ok(/[\uac00-\ud7af]/.test(dicts.S_KO), "设置页韩文文案里没有谚文，可能没翻译");
ok(keySet(dicts.S_JA).has("title") && keySet(dicts.S_KO).has("title"), "设置页日/韩缺 title");
const NON_CJK = [/\p{Script=Han}/u, /\p{Script=Hiragana}|\p{Script=Katakana}/u, /\p{Script=Hangul}/u];
for (const n of ["S_EN", "S_DE", "S_ES", "S_PT"]) {
  const bad = NON_CJK.map((re) => re.test(dicts[n]));
  ok(!bad.some(Boolean), "设置页 " + n + " 夹带了中日韩文字");
}
ok(/[äöüß]/i.test(dicts.S_DE) && /Luftfeuchtigkeit/.test(dicts.S_DE), "设置页德语缺本语言拼写或未翻译湿度");
ok(/[áéíóúñü]/i.test(dicts.S_ES) && /Sensación térmica/.test(dicts.S_ES), "设置页西语缺本语言拼写或未翻译体感温度");
ok(/[ãõçáéíóú]/i.test(dicts.S_PT) && /Sensação térmica/.test(dicts.S_PT), "设置页葡语缺本语言拼写或未翻译体感温度");
ok(/refreshN:\s*\(n\)\s*=>/.test(dicts.S_DE) && /refreshN:\s*\(n\)\s*=>/.test(dicts.S_ES) && /refreshN:\s*\(n\)\s*=>/.test(dicts.S_PT), "德/西/葡的刷新间隔模板不是函数");

// 常用城市 chips 必须都能在城市表里查到，否则点了没反应（静默丢 chip）
const qm = insp.match(/const QUICK_BY_LANG = (\{[\s\S]*?\n\})/);
ok(!!qm, "inspector.js 里找不到 QUICK_BY_LANG");
if (qm) {
  const table = new Function("return " + qm[1])();
  for (const lang of Object.keys(QUICK_KEYS)) ok(!!table[lang], "QUICK_BY_LANG 缺 " + lang);
  for (const [lang, names] of Object.entries(table)) {
    ok(Array.isArray(names) && names.length === QUICK_KEYS[lang],
       "QUICK_BY_LANG." + lang + " 不是 " + QUICK_KEYS[lang] + " 个（实际 " + ((names || []).length) + "）");
    for (const n of names) ok(lookupCity(n) != null, "常用城市 " + lang + " 的「" + n + "」查不到记录");
  }
}

// 6. Studio 插件列表/动作元数据：八个官方文件名齐全，字段与非空内容一致，且各自是目标语言
const META = ["en.json", "zh_CN.json", "zh_HK.json", "ja_JP.json", "ko_KR.json", "de_DE.json", "es_ES.json", "pt_PT.json"];
const meta = {};
for (const f of META) {
  try { meta[f] = JSON.parse(fs.readFileSync(path.join(HERE, "..", f), "utf8")); }
  catch (e) { ok(false, "读取本地化元数据 " + f + " 失败: " + e.message); }
}
const enKeys = meta["en.json"] ? Object.keys(meta["en.json"]).sort().join(",") : "";
for (const f of META) {
  const m = meta[f];
  if (!m) continue;
  ok(Object.keys(m).sort().join(",") === enKeys, f + " 顶层键与 en.json 不一致");
  ok(typeof m.Name === "string" && m.Name.length > 0 && typeof m.Overview === "string" && m.Overview.length > 0 && typeof m.Description === "string" && m.Description.length > 0, f + " 缺少 Name/Overview/Description");
  ok(Array.isArray(m.Actions) && m.Actions.length === 1 && m.Actions[0].Name && m.Actions[0].Tooltip, f + " 缺少动作的本地化名称或提示");
}
ok(meta["zh_CN.json"] && meta["zh_CN.json"].Actions[0].Name === "天气" && meta["zh_HK.json"].Actions[0].Name === "天氣", "中文元数据的动作名不对");
ok(meta["ja_JP.json"] && /[\u3040-\u30ff]/.test(meta["ja_JP.json"].Description) && meta["ko_KR.json"] && /[\uac00-\ud7af]/.test(meta["ko_KR.json"].Description), "日/韩元数据未翻译");
ok(meta["de_DE.json"] && /[äöüß]/i.test(meta["de_DE.json"].Description) && /Wetter/.test(meta["de_DE.json"].Actions[0].Name), "德语元数据未翻译");
ok(meta["es_ES.json"] && /[áéíóúñ]/i.test(meta["es_ES.json"].Description) && /[Tt]iempo/.test(meta["es_ES.json"].Actions[0].Name), "西语元数据未翻译");
ok(meta["pt_PT.json"] && /[ãõçáéíóú]/i.test(meta["pt_PT.json"].Description) && /Meteorologia/.test(meta["pt_PT.json"].Actions[0].Name), "葡语元数据未翻译");

console.log("verify-i18n: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
