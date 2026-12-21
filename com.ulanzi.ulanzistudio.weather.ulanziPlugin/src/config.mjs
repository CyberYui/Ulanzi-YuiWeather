// 配置存取：按「键上下文」分份，旧扁平格式作为全局兜底。
// 纯 ESM、无 node 依赖：主服务（经 esbuild 打进 dist/app.js）与测试共用。
//
// 背景：早期版本只有一份全局配置，所有键共用 settings.json 里那一个对象，
// 结果「设置页显示的是哪个键的配置」取决于最后一次编辑，切键后必然错位。
// 现在每个键一份；旧文件里的扁平字段搬进 legacy，继续作为「没单独配过的键」的默认值。

export const DEFAULTS = { city: "北京", refreshMin: 15, unit: "c", showCity: true, bgMode: "auto" };

const FIELDS = Object.keys(DEFAULTS);

// 与 main.js 的上下文标识保持同一口径：uuid___key___actionid
export function ctxKey(uuid, key, actionid) {
  return [uuid, key, actionid].join("___");
}

export function ctxKeyOf(m) {
  return ctxKey(m && m.uuid, m && m.key, m && m.actionid);
}

// 只认得已知的字段，避免把协议里的多余字段写进配置
function pick(obj) {
  const out = {};
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
  for (const f of FIELDS) if (obj[f] !== undefined) out[f] = obj[f];
  return out;
}

// 读盘。三种输入都要接住：
//   ① 新格式 { version, keys, legacy }
//   ② 旧格式 { city, refreshMin, ... } —— 整份文件就是一个键的配置
//   ③ 坏文件 / 空文件
export function readStore(raw) {
  const empty = { version: 2, keys: {}, legacy: {} };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return empty;
  if (raw.keys && typeof raw.keys === "object" && !Array.isArray(raw.keys)) {
    const keys = {};
    for (const [k, v] of Object.entries(raw.keys)) {
      const p = pick(v);
      if (Object.keys(p).length) keys[k] = p;
    }
    return { version: 2, keys, legacy: pick(raw.legacy) };
  }
  return { version: 2, keys: {}, legacy: pick(raw) };
}

// 落盘形状：legacy 永远保留，升级/降级都不会丢配置
export function writeStore(store) {
  const s = store || {};
  return { version: 2, legacy: pick(s.legacy), keys: s.keys || {} };
}

// 某个键的实际配置：默认值 ← 旧全局值 ← 该键自己的值
export function configFor(store, ctx) {
  const s = store || {};
  return Object.assign({}, DEFAULTS, s.legacy || {}, (ctx && s.keys && s.keys[ctx]) || {});
}

// 只改这个键。patch 为空的调用直接原样返回，避免无谓落盘。
export function mergeCtx(store, ctx, patch) {
  const p = pick(patch);
  const s = store || { version: 2, keys: {}, legacy: {} };
  if (!ctx || !Object.keys(p).length) return s;
  const keys = Object.assign({}, s.keys);
  const before = keys[ctx] || {};
  const current = Object.assign({}, DEFAULTS, s.legacy || {}, before);
  // 上位机常把同一份参数重复发几遍（选中一个键就会补发两轮）。
  // 值没变就原样返回，调用方据此跳过写盘和重绘。
  if (Object.keys(p).every((f) => current[f] === p[f])) return s;
  keys[ctx] = Object.assign({}, before, p);
  return { version: 2, keys, legacy: s.legacy || {} };
}

// 协议进来的参数归一。字段语义与旧版一致，只是搬到这里好测。
export function normalizeParam(p) {
  const out = {};
  if (!p || typeof p !== "object") return out;
  if (p.city !== undefined && p.city !== null && String(p.city).trim()) {
    out.city = String(p.city).trim();
  }
  if (p.unit !== undefined) out.unit = p.unit === "f" ? "f" : "c";
  if (p.showCity !== undefined) {
    out.showCity = p.showCity === true || String(p.showCity) === "1" || String(p.showCity) === "true";
  }
  if (p.refreshMin !== undefined) {
    const n = parseInt(p.refreshMin, 10);
    if (Number.isFinite(n) && n > 0) out.refreshMin = Math.min(1440, n);
  }
  if (p.bgMode !== undefined) {
    const v = String(p.bgMode);
    if (v === "auto" || v === "plain" || v === "off") out.bgMode = v;
  }
  return out;
}
