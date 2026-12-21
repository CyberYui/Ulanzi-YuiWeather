// 渲染层 + 城市表 + i18n 冒烟测试（不连网）
// 运行：node test/smoke.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svgPng, svgText, layoutLabel } from "../src/render.mjs";
import { normalizeLang, strings, condText, cityName, fmtTime } from "../src/i18n.mjs";
import { lookupCity, listCities, cityCount, toLocation } from "../src/cities.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const decode = (s) => Buffer.from(String(s).split(",").pop(), "base64").toString("utf8");
const toUnitNum = (c, u) => (c === null || c === undefined) ? null : (u === "f" ? Math.round(c * 9 / 5 + 32) : Math.round(c));
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; console.log("FAIL: " + msg); } }

const XN = lookupCity("西宁");
const W = { temp: 6, feels: 3, hum: 41, code: 2, cond: condText(2, "zh_CN"), hi: 10, lo: -3,
            city: cityName(XN, "zh_CN"), isDay: true, tz: "Asia/Shanghai", at: "2026-12-01T11:43:27.481Z", offline: false };
const cfg = { unit: "c", showCity: true, bgMode: "auto" };

// 1. SVG 基本结构（svgPng/svgText 返回 base64 data URI）
for (const code of [0, 1, 2, 3, 45, 51, 61, 71, 95, 999]) {
  const raw = svgPng(Object.assign({}, W, { code }), cfg, "zh_CN");
  ok(raw.startsWith("data:image/svg+xml;base64,"), "data uri for code " + code);
  const s = decode(raw);
  ok(s.startsWith("<svg") && s.includes('width="256"') && s.includes('height="256"') && s.trim().endsWith("</svg>"),
     "svg well-formed for code " + code);
  ok(s.includes("<linearGradient"), "auto bg uses gradient for code " + code);
}

// 2. bgMode
const off = decode(svgPng(W, { unit: "c", showCity: true, bgMode: "off" }, "zh_CN"));
ok(!off.includes("<linearGradient"), "bgMode=off has no gradient");
ok(off.includes("#14161a"), "bgMode=off uses flat #14161a");
const plain = decode(svgPng(W, { unit: "c", showCity: true, bgMode: "plain" }, "zh_CN"));
ok(plain.includes("<linearGradient"), "bgMode=plain uses gradient");
ok(!plain.includes("<image "), "bgMode=plain embeds no image");
const auto = decode(svgPng(W, { unit: "c", showCity: true, bgMode: "auto" }, "zh_CN"));
ok(auto.includes("<image ") && auto.includes("data:image/jpeg;base64,"), "bgMode=auto embeds weather background");
ok(auto.includes('text-anchor="end"') && /x="250" y="136"/.test(auto), "temperature right-aligned");
ok(decode(svgPng(Object.assign({}, W, { code: 61 }), cfg, "zh_CN")).includes("data:image/jpeg;base64,"),
   "rain code maps to a background image");
// 2b. 主题渐变键必须与 pictoKind() 对齐 —— 曾经写成 clear/overcast，
// 与 pictoKind 的 sun/cloud 错配 ⇒ 晴天/阴天静默落到 none 的灰色渐变。
const sunGrad = decode(svgPng(Object.assign({}, W, { code: 0 }), cfg, "zh_CN"));
const cloudGrad = decode(svgPng(Object.assign({}, W, { code: 3 }), cfg, "zh_CN"));
ok(sunGrad.includes("#3A2410"), "sunny gradient uses themed warm stop");
ok(cloudGrad.includes("#3A4149"), "overcast gradient uses themed steel stop");
ok(sunGrad !== cloudGrad, "sunny and overcast gradients differ");
ok(!sunGrad.includes("#2A2D33"), "sunny does not fall back to the neutral gradient");
ok(decode(svgPng(Object.assign({}, W, { temp: -12 }), cfg, "zh_CN")).includes("-12°"), "negative temp renders");

// 3. 多语（简中 / 繁中 / 英 / 德 / 西 / 葡 / 日 / 韩）
ok(condText(0, "zh_CN") === "晴" && condText(0, "en") === "Clear" && condText(0, "zh_HK") === "晴", "condText trilingual");
ok(condText(0, "ja") === "晴れ" && condText(2, "ja") === "くもり" && condText(3, "ja") === "曇り", "condText ja");
ok(condText(0, "ko") === "맑음" && condText(2, "ko") === "구름 많음" && condText(3, "ko") === "흐림", "condText ko");
ok(condText(0, "de") === "Klar" && condText(2, "de") === "Teils wolkig" && condText(3, "de") === "Bedeckt", "condText de");
ok(condText(0, "es") === "Despejado" && condText(2, "es") === "Poco nublado" && condText(3, "es") === "Nublado", "condText es");
ok(condText(0, "pt") === "Limpo" && condText(2, "pt") === "Parcialmente nublado" && condText(3, "pt") === "Encoberto", "condText pt");
ok(condText(999, "ja") === strings("ja").unknown && condText(999, "ko") === strings("ko").unknown,
   "unknown code falls back per language");
ok(strings("en").nodata === "NO DATA" && strings("zh_HK").nodata === "無資料", "strings fallback table");
ok(strings("ja").nodata === "データなし" && strings("ko").nodata === "데이터 없음", "strings ja/ko");
ok(strings("de").nodata === "KEINE DATEN" && strings("es").nodata === "SIN DATOS" && strings("pt").nodata === "SEM DADOS", "strings de/es/pt");
for (const [lang, word] of [["de", "Teils wolkig"], ["es", "Poco nublado"], ["pt", "Parcialmente nublado"]]) {
  const s = decode(svgPng(Object.assign({}, W, { city: cityName(toLocation(XN), lang), cond: condText(2, lang) }), cfg, lang));
  ok(s.includes(word) && s.includes("Xining"), "key face localized for " + lang);
}
// Long Latin labels stay legible: two lines instead of shrinking to 12–14px.
// A natural break keeps the condition whole when it fits at >= 20px; otherwise
// the condition wraps by words and the city stays with the separator.
const zhShort = layoutLabel("多云", "上海", 31, 244);
ok(zhShort.lines.length === 1 && zhShort.fs === 31 && zhShort.lines[0] === "多云 · 上海", "short CJK label keeps one 31px line");
const deLong = layoutLabel(condText(56, "de"), "Hamburg", 31, 244);
ok(deLong.lines.length === 2 && deLong.fs >= 22 && deLong.lines[0] === "Gefrierender Niesel" && deLong.lines[1] === "Hamburg", "de long phrase uses two readable lines");
const esLong = layoutLabel(condText(82, "es"), "Buenos Aires", 31, 244);
ok(esLong.lines.length === 2 && esLong.fs >= 22 && esLong.lines[0] === "Chubascos fuertes" && esLong.lines[1] === "Buenos Aires", "es long phrase uses two readable lines");
const ptLong = layoutLabel(condText(86, "pt"), "São Paulo", 31, 244);
ok(ptLong.lines.length === 2 && ptLong.fs >= 22 && ptLong.fs <= 25 && (ptLong.lines.join(" ") === "Aguaceiros de neve fortes · São Paulo"), "pt longest phrase wraps by words and keeps the city separator");
const ptSvg = decode(svgPng(Object.assign({}, W, { code: 86, cond: condText(86, "pt"), city: "São Paulo" }), cfg, "pt"));
ok(ptSvg.includes('font-size="' + ptLong.fs + '"') && ptLong.lines.every((ln) => ptSvg.includes(">" + ln + "</text>")), "renderer emits both wrapped label lines");
const enSvg = decode(svgPng(Object.assign({}, W, { city: cityName(XN, "en"), cond: condText(2, "en") }), cfg, "en"));
ok(enSvg.includes("Xining"), "en key face shows English city name");
ok(!enSvg.includes("多云"), "en key face has no Chinese condition");
const hkSvg = decode(svgPng(Object.assign({}, W, { city: cityName(XN, "zh_HK") }), cfg, "zh_HK"));
ok(hkSvg.includes("西宁"), "zh_HK key face city name");
// 走本地表取到的城市（toLocation）也必须能出英文，否则键面就是「Overcast · 西宁」
const locW = Object.assign({}, W, { city: cityName(toLocation(XN), "en"), cond: condText(2, "en") });
const locSvg = decode(svgPng(locW, cfg, "en"));
ok(locSvg.includes("Xining") && !/[一-鿿]/.test(locSvg), "en key face has no CJK at all");
const jaSvg = decode(svgPng(Object.assign({}, W, { city: cityName(toLocation(XN), "ja"), cond: condText(2, "ja") }), cfg, "ja"));
ok(jaSvg.includes("Xining") && jaSvg.includes("くもり"), "ja key face: English city + Japanese condition");

// 4. 单位与华氏
ok(toUnitNum(0, "c") === 0 && toUnitNum(100, "c") === 100, "toUnit c");
ok(toUnitNum(0, "f") === 32 && toUnitNum(100, "f") === 212, "toUnit f");
ok(decode(svgPng(W, { unit: "f", showCity: true, bgMode: "auto" }, "zh_CN")).includes("43°"), "fahrenheit rendering");

// 5. 无数据态
const nd = decode(svgText("无数据", "zh_CN"));
ok(nd.startsWith("<svg") && nd.trim().endsWith("</svg>"), "svgText well-formed");

// 6. 语言归一
ok(normalizeLang("zh-CN") === "zh_CN", "normalizeLang zh-CN");
ok(normalizeLang("zh_CN") === "zh_CN", "normalizeLang zh_CN");
ok(normalizeLang("zh-HK") === "zh_HK", "normalizeLang zh-HK");
ok(normalizeLang("zh-TW") === "zh_HK", "normalizeLang zh-TW");
ok(normalizeLang("en-US") === "en", "normalizeLang en-US");
ok(normalizeLang("") === "zh_CN" && normalizeLang(undefined) === "zh_CN", "normalizeLang empty -> zh_CN");
ok(normalizeLang("ja-JP") === "ja" && normalizeLang("ja_JP") === "ja", "normalizeLang ja-JP -> ja");
ok(normalizeLang("ko-KR") === "ko", "normalizeLang ko-KR -> ko");
ok(normalizeLang("de-DE") === "de" && normalizeLang("de_AT") === "de", "normalizeLang de-DE/de_AT -> de");
ok(normalizeLang("es-ES") === "es" && normalizeLang("es_419") === "es", "normalizeLang es-ES/es_419 -> es");
ok(normalizeLang("pt-PT") === "pt" && normalizeLang("pt-BR") === "pt", "normalizeLang pt-PT/pt-BR -> pt");
// 没收录的语言按英文走，不能退回中文（插件上架海外社区）
ok(normalizeLang("fr-FR") === "en" && normalizeLang("it-IT") === "en", "normalizeLang unknown -> en");

// 7. 城市名与时间
const hit = lookupCity("西宁");
ok(hit && hit.name === "西宁" && hit.lat > 36 && hit.lat < 38, "lookupCity 西宁");
ok(cityName(hit, "en") === "Xining", "cityName en");
ok(cityName(hit, "zh_CN") === "西宁", "cityName zh_CN");
// al 必须带出去，否则 cityName(loc, "en") 拿不到英文名，英文界面键面照样是「西宁」
ok(Array.isArray(toLocation(hit).al) && toLocation(hit).al[0] === "Xining", "toLocation keeps al");
ok(cityName(toLocation(hit), "en") === "Xining", "cityName(toLocation(..), en) is English");
ok(["en", "de", "es", "pt", "ja", "ko"].every((l) => cityName(toLocation(hit), l) === "Xining"),
   "non-Chinese cityName uses the international alias");
ok(toLocation(hit).name === "西宁" && toLocation(hit).admin === "青海" && Math.abs(toLocation(hit).lat - hit.lat) < 1e-9,
   "toLocation normalizes lookupCity result");
ok(toLocation({ n: "西宁", a: "青海", lat: 36.6, lon: 101.7 }).name === "西宁"
   && toLocation({ n: "西宁", a: "青海", lat: 36.6, lon: 101.7 }).admin === "青海",
   "toLocation accepts raw table shape");
ok(toLocation({ lat: 1, lon: 2 }).name === "" && toLocation(null) === null, "toLocation missing-name/null");
ok(/^(\d{2}):(\d{2})$/.test(fmtTime(W.at, "Asia/Shanghai", "zh_CN")), "fmtTime hh:mm");
ok(fmtTime("bad", null, "zh_CN") === "--", "fmtTime invalid");

// 8. 城市表完整性
ok(cityCount() === 352, "cityCount = 352, got " + cityCount());
const all = listCities();
ok(all.length === 352 && all.every((c) => typeof c.lat === "number" && typeof c.lon === "number"), "listCities has lat/lon");
ok(all.every((c) => c.al.length && /^[A-Z]/.test(c.al[0])), "every city has a capitalized English alias");
ok(all.every((c) => /^[a-z]+( [a-z]+)*$/.test(c.py) && c.py.length > 0), "every city has space-split pinyin");
const CN_PROV = new Set(["北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江","江苏","浙江","安徽",
  "福建","江西","山东","河南","湖北","湖南","广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆","香港","澳门"]);
const normProv = (s) => String(s || "").replace(/(维吾尔自治区|壮族自治区|回族自治区|自治区|特别行政区|省|市)$/g, "");
const cn = all.filter((c) => CN_PROV.has(normProv(c.a)));
ok(cn.length > 250, "mostly Chinese cities, got " + cn.length);

// 9. 中文/拼音/英文/首字母搜索
for (const pair of [["西宁", "西宁"], ["xi ning", "西宁"], ["xining", "西宁"],
                    ["重庆", "重庆"], ["chong qing", "重庆"],
                    ["厦门", "厦门"], ["xia men", "厦门"],
                    ["北京", "北京"], ["beijing", "北京"]]) {
  const h = lookupCity(pair[0]);
  ok(h && h.name === pair[1], "lookup " + pair[0] + " -> " + pair[1] + " (got " + (h && h.name) + ")");
}
const ini = (rec) => String(rec.py || "").split(/\s+/).filter(Boolean).map((x) => x[0]).join("");
for (const pair of [["xn", "西宁"], ["cq", "重庆"], ["xm", "厦门"], ["bj", "北京"], ["heb", "哈尔滨"]]) {
  const h = all.find((c) => ini(c) === pair[0]);
  ok(h && h.n === pair[1], "initials " + pair[0] + " -> " + pair[1] + " (got " + (h && h.n) + ")");
}
ok(all.every((c) => { const s = new Set(c.al.map((x) => x.toLowerCase())); return s.size === c.al.length; }),
   "no duplicate aliases differing only by case");

// 10. 坐标合理性
const bad = cn.filter((c) => !(c.lat >= 17 && c.lat <= 55 && c.lon >= 72 && c.lon <= 136));
ok(bad.length === 0, "CN coords in range; offenders: " + bad.map((c) => c.n + "(" + c.lat + "," + c.lon + ")").join(" "));

const outDir = path.join(HERE, "out");
fs.mkdirSync(outDir, { recursive: true });
[["zh_CN", "auto"], ["en", "auto"], ["zh_HK", "auto"], ["zh_CN", "off"], ["zh_CN", "plain"]].forEach(function (p) {
  fs.writeFileSync(path.join(outDir, "preview-" + p[0] + "-" + p[1] + ".svg"),
    decode(svgPng(W, { unit: "c", showCity: true, bgMode: p[1] }, p[0])));
});
fs.writeFileSync(path.join(outDir, "preview-nodata.svg"), decode(svgText("无数据", "zh_CN")));

console.log("pass " + pass + " / fail " + fail);
process.exit(fail ? 1 : 0);
