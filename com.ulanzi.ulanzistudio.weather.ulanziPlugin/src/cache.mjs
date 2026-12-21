// 天气快照缓存：每个键各存一份，键之间互不串用。
// 纯 ESM、无 node 依赖：主服务（经 esbuild 打进 dist/app.js）与测试共用。
//
// v2 磁盘格式：
//   { version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy?: <旧版全局快照> }
// data 只存与语言无关的数值/代码/时间，界面语言在绘制时由 relabel() 重算，
// 这样同一条记录可以在任意界面语言下直接重新画出键面。

import { lookupCity } from "./cities.mjs";

const FIELDS = ["temp", "feels", "hum", "wind", "precip", "code", "hi", "lo", "isDay", "tz", "at"];

function copyData(w) {
  const out = {};
  for (const f of FIELDS) if (w[f] !== undefined) out[f] = w[f];
  out.offline = false;
  return out;
}

function isWeather(w) {
  return !!w && typeof w === "object" && !Array.isArray(w)
    && typeof w.temp === "number" && Number.isFinite(w.temp)
    && typeof w.code === "number" && Number.isFinite(w.code);
}

// 旧版全局快照要留下当时写的城市名（可能是英文），否则升级时无从判断它属于哪个城市。
function legacyData(w) {
  const out = copyData(w);
  if (typeof w.city === "string" && w.city) out.city = w.city;
  return out;
}

export function emptyCache() {
  return { version: 2, keys: {}, legacy: null };
}

// 读盘：v2、旧版扁平快照、坏文件都能接住。
export function readCache(raw) {
  const empty = emptyCache();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return empty;
  if (raw.keys && typeof raw.keys === "object" && !Array.isArray(raw.keys)) {
    const keys = {};
    for (const [k, e] of Object.entries(raw.keys)) {
      if (!e || typeof e !== "object" || !isWeather(e.data)) continue;
      const savedAt = Number.isFinite(e.savedAt) ? e.savedAt : Date.parse(e.data.at || "");
      if (!Number.isFinite(savedAt)) continue;
      keys[k] = { city: String(e.city == null ? "" : e.city), savedAt, data: copyData(e.data) };
    }
    return {
      version: 2,
      keys,
      legacy: isWeather(raw.legacy) ? legacyData(raw.legacy) : null
    };
  }
  // 旧版只有一份全局快照（不分键）。只当 legacy 兜底，绝不拿去给别的城市着色。
  if (isWeather(raw)) return { version: 2, keys: {}, legacy: legacyData(raw) };
  return empty;
}

export function writeCache(cache) {
  const c = cache || emptyCache();
  const out = { version: 2, keys: {} };
  for (const [k, e] of Object.entries(c.keys || {})) {
    if (!e || !isWeather(e.data)) continue;
    out.keys[k] = { city: String(e.city == null ? "" : e.city), savedAt: e.savedAt, data: copyData(e.data) };
  }
  if (isWeather(c.legacy)) out.legacy = legacyData(c.legacy);
  return out;
}

function normCity(s) { return String(s == null ? "" : s).trim().toLowerCase(); }

// 同一个城市的判定：先比字符串，再经离线城市表把「北京 / Beijing / beijing」认成同一个。
export function sameCity(a, b) {
  const x = normCity(a), y = normCity(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const ha = lookupCity(String(a).trim()), hb = lookupCity(String(b).trim());
  return !!(ha && hb && ha.name && ha.name === hb.name);
}

function fresh(cache) {
  const c = cache || emptyCache();
  return c.version === 2 ? c : readCache(c);
}

// 取这个键、这个城市可用的快照。只认本键自己的条目；旧版全局快照仅在
// 城市确实匹配时借给这个键当初始缓存，不写进别的键。
export function entryFor(cache, ctx, city) {
  const c = fresh(cache);
  const own = ctx && c.keys[ctx];
  if (own && sameCity(own.city, city)) return own;
  if (own) return null;
  if (isWeather(c.legacy) && sameCity(c.legacy.city, city)) {
    const at = Date.parse(c.legacy.at || "");
    return { city: String(c.legacy.city), savedAt: Number.isFinite(at) ? at : 0, data: copyData(c.legacy) };
  }
  return null;
}

// 联网成功后写入该键自己的快照，返回新 cache（不改旧对象）。
export function putCache(cache, ctx, city, data, now) {
  const c = fresh(cache);
  if (!ctx || !isWeather(data)) return c;
  const keys = Object.assign({}, c.keys);
  keys[ctx] = { city: String(city == null ? "" : city), savedAt: Number(now == null ? Date.now() : now), data: copyData(data) };
  return { version: 2, keys, legacy: c.legacy || null };
}

export function dropCache(cache, ctx) {
  const c = fresh(cache);
  if (!ctx || !c.keys[ctx]) return c;
  const keys = Object.assign({}, c.keys);
  delete keys[ctx];
  return { version: 2, keys, legacy: c.legacy || null };
}
