// 配置存取的单元测试：分键存储、旧格式升级、参数归一（不连网、不起进程）
// 运行：node test/config.mjs
import {
  DEFAULTS, ctxKey, ctxKeyOf, readStore, writeStore, configFor, mergeCtx, normalizeParam
} from "../src/config.mjs";

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };

const K1 = ctxKey("U1", "K1", "A1");
const K2 = ctxKey("U2", "K2", "A2");

// 1. 坏输入不该抛异常，也不该带出字段
for (const bad of [null, undefined, 0, "", "x", [], [1, 2]]) {
  const s = readStore(bad);
  ok(s && s.version === 2 && Object.keys(s.keys).length === 0, "readStore(" + JSON.stringify(bad) + ") 应给空仓库");
}

// 2. 旧扁平格式：整份文件当成全局兜底，一个键都没单独配过
const legacy = readStore({ city: "上海", unit: "f", refreshMin: 30, showCity: true, bgMode: "auto", junk: 1 });
ok(Object.keys(legacy.keys).length === 0, "旧格式不该产生分键记录");
ok(legacy.legacy.city === "上海" && legacy.legacy.unit === "f", "旧格式字段没进 legacy");
ok(!("junk" in legacy.legacy), "旧格式里的无关字段被带进来了");
ok(configFor(legacy, K1).city === "上海", "新键没继承旧全局城市");
ok(configFor(legacy, K1).unit === "f", "新键没继承旧全局单位");
ok(configFor(legacy, K1).refreshMin === 30, "新键没继承旧全局刷新间隔");

// 3. 空仓库回落到默认值
const empty = readStore(null);
ok(configFor(empty, K1).city === DEFAULTS.city, "空仓库没回落到默认城市");

// 4. 分键写入互不干扰（Bug 1 的核心）
let store = mergeCtx(empty, K1, { city: "北京" });
store = mergeCtx(store, K2, { city: "东京", unit: "f" });
ok(configFor(store, K1).city === "北京", "K1 的城市被 K2 覆盖了");
ok(configFor(store, K2).city === "东京", "K2 的城市不对");
ok(configFor(store, K1).unit === DEFAULTS.unit, "K1 的单位被 K2 带走了");
ok(configFor(store, K2).unit === "f", "K2 的单位没写进去");

// 5. 只改一个字段时，同键的其它字段要留住
store = mergeCtx(store, K1, { unit: "f" });
ok(configFor(store, K1).city === "北京" && configFor(store, K1).unit === "f", "局部更新把同键其它字段冲掉了");

// 6. 空 patch 原样返回，避免无谓落盘
ok(mergeCtx(store, K1, {}) === store, "空 patch 应该原样返回");
ok(mergeCtx(store, K1, { junk: 1 }) === store, "不认识的字段不该触发写入");

// 7. 落盘形状与回读
const onDisk = writeStore(store);
ok(onDisk.version === 2 && onDisk.keys && onDisk.legacy, "落盘形状不对");
const back = readStore(JSON.parse(JSON.stringify(onDisk)));
ok(configFor(back, K1).city === "北京" && configFor(back, K2).city === "东京", "落盘再读回后分键配置丢了");
ok(back.legacy.city === undefined, "legacy 里不该多出字段");

// 8. 旧文件升级后 legacy 仍保留，降级/升级都不丢全局值
ok(writeStore(legacy).legacy.city === "上海", "升级后 legacy 丢了全局值");

// 9. 参数归一
ok(normalizeParam({ city: "  北京  " }).city === "北京", "城市名没去空白");
ok(normalizeParam({ city: "   " }).city === undefined, "空白城市不该写进配置");
ok(normalizeParam({ unit: "F" }).unit === "c", "单位只认小写 f，其余按 c");
ok(normalizeParam({ unit: "f" }).unit === "f", "f 没保住");
ok(normalizeParam({ refreshMin: 0 }).refreshMin === undefined, "0 分钟不该被接受");
ok(normalizeParam({ refreshMin: 99999 }).refreshMin === 1440, "刷新间隔没封顶");
ok(normalizeParam({ bgMode: "bogus" }).bgMode === undefined, "非法背景模式没被拦掉");
ok(normalizeParam({ showCity: "0" }).showCity === false, "showCity='0' 应为 false");
ok(Object.keys(normalizeParam(null)).length === 0, "null 参数应得空对象");

// 10. 上下文键的拼法要与协议一致
ok(K1 === "U1___K1___A1", "ctxKey 拼法变了: " + K1);
ok(ctxKeyOf({ uuid: "U1", key: "K1", actionid: "A1" }) === K1, "ctxKeyOf 与 ctxKey 不一致");

// 11. 上位机重复下发同一份参数（选中一键会补发两轮）不该产生新对象/写盘
const repeated = mergeCtx(store, K1, { unit: "f", city: "北京" });
ok(repeated === store, "值完全相同的重复 patch 应原样返回");
ok(mergeCtx(empty, K1, { city: DEFAULTS.city, refreshMin: 15 }).keys[K1] === undefined, "与默认值相同的 patch 不该写成显式记录");
ok(mergeCtx(legacy, K1, { city: "上海", unit: "f" }) === legacy, "与 legacy 有效值相同的 patch 不该写盘");
const oneDifferent = mergeCtx(store, K1, { unit: "f", city: "上海" });
ok(oneDifferent !== store && configFor(oneDifferent, K1).city === "上海", "有字段真的变了应产生新对象");

console.log("config: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
