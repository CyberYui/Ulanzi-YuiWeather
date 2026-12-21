// 快照缓存的单元测试：分键独立、城市不匹配不复用、旧版单全局快照只作匹配兜底、落盘回读（不连网、不起进程）
// 运行：node test/cache.mjs
import {
  emptyCache, readCache, writeCache, entryFor, putCache, dropCache, sameCity
} from "../src/cache.mjs";

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("FAIL: " + msg); } };
const K1 = "U1___K1___A1";
const K2 = "U2___K2___A2";

const data = (temp, code, extra) => Object.assign({
  temp, feels: temp - 1, hum: 40, wind: 5, precip: 0, code, hi: temp + 3, lo: temp - 4,
  isDay: true, tz: "Asia/Shanghai", at: new Date(1700000000000).toISOString(), offline: false
}, extra || {});
const v1 = data(6, 2, { city: "Beijing", cond: "Partly cloudy" });

// 1. 坏输入都给空仓库，不抛异常
for (const bad of [null, undefined, 0, "x", [], [1], { keys: [] }, { version: 2, keys: "x" }]) {
  const c = readCache(bad);
  ok(c.version === 2 && Object.keys(c.keys).length === 0 && c.legacy === null, "readCache(" + JSON.stringify(bad) + ") 应为空");
}

// 2. 旧版是整份文件一个快照：存为 legacy，不伪造任何分键记录
const old = readCache(v1);
ok(Object.keys(old.keys).length === 0, "旧快照不该产生分键记录");
ok(old.legacy && old.legacy.temp === 6 && old.legacy.code === 2, "旧快照没进 legacy");
ok(!("cond" in old.legacy) && old.legacy.city === "Beijing", "legacy 只该留下匹配城市用的原始名，不该留下天气短语");

// 3. 同一个城市的不同写法应认成同一个；不同城市绝不匹配
ok(sameCity("北京", "北京"), "同串不匹配");
ok(sameCity("北京", "Beijing") && sameCity("北京", "beijing"), "中英文/大小写别名不匹配");
ok(!sameCity("北京", "上海") && !sameCity("东京", "北京"), "不同城市被认成同一个");
ok(!sameCity("", "北京") && !sameCity(null, "北京"), "空城市不该匹配");

// 4. 旧快照只借给城市确实匹配的那个键；别的键拿不到，不能把北京天气套到上海/东京
ok(entryFor(old, K1, "北京") && entryFor(old, K1, "北京").data.temp === 6, "旧快照应能匹配北京键");
ok(entryFor(old, K1, "Beijing") && entryFor(old, K1, "Beijing").data.code === 2, "旧快照的英文写法匹配失败");
ok(entryFor(old, K1, "上海") === null, "旧快照被错套给了上海键");
ok(entryFor(old, K1, "东京") === null, "旧快照被错套给了东京键");

// 5. 写入：每键各存自己的城市/时间/数据，互不覆盖
let c = emptyCache();
const beijing = data(6, 2);
const tokyo = data(11, 1);
const berlin = data(2, 3);
c = putCache(c, K1, "北京", beijing, 1000);
c = putCache(c, K2, "东京", tokyo, 2000);
ok(entryFor(c, K1, "北京").data.temp === 6 && entryFor(c, K2, "东京").data.temp === 11, "两键快照相互覆盖");
ok(entryFor(c, K1, "北京").savedAt === 1000 && entryFor(c, K2, "东京").savedAt === 2000, "savedAt 没按各键各存");
ok(entryFor(c, K1, "东京") === null, "K1 改了城市还能拿旧城快照");
ok(entryFor(c, {} + K2, "北京") === null, "K2 被错给了 K1 城市的数据");
ok(entryFor(c, "新键", "北京") === null, "新键不该继承别的键快照");

// 6. 更新同键：换成新数据/新时间，不累加旧值
const newer = data(13, 80);
c = putCache(c, K1, "东京", newer, 3000);
ok(entryFor(c, K1, "北京") === null, "K1 换城市后旧城快照仍被复用");
ok(entryFor(c, K1, "东京").savedAt === 3000 && entryFor(c, K1, "东京").data.temp === 13, "同键更新没覆盖旧记录");
ok(entryFor(c, K2, "东京").data.temp === 11 && entryFor(c, K2, "东京").savedAt === 2000, "更新 K1 影响到了 K2");

// 7. 落盘/回读：版本、分键数据与 legacy 原样保留
let mix = readCache(v1);
mix = putCache(mix, K1, "北京", beijing, 1000);
mix = putCache(mix, K2, "柏林", berlin, 2000);
const disk = writeCache(mix);
ok(disk.version === 2 && disk.legacy && disk.legacy.temp === 6, "落盘丢了 version/legacy");
const back = readCache(JSON.parse(JSON.stringify(disk)));
ok(entryFor(back, K1, "北京").data.code === 2 && entryFor(back, K2, "柏林").data.code === 3, "回读后分键快照丢了");
ok(entryFor(back, K1, "北京").savedAt === 1000 && entryFor(back, K2, "柏林").savedAt === 2000, "回读后 savedAt 丢了");
ok(back.legacy && back.legacy.temp === 6, "回读后 legacy 丢了");

// 8. 删除只删指定键，别的键与 legacy 不受影响；删不存在的键不改对象
const beforeDrop = back;
const dropped = dropCache(beforeDrop, K1);
ok(dropped !== beforeDrop && dropped.keys[K1] === undefined, "K1 没删掉");
ok(entryFor(dropped, K1, "东京") === null, "删掉的 K1 仍能拿走它自己的快照");
ok(entryFor(dropped, K2, "柏林").data.temp === 2, "删 K1 把 K2 也删了");
ok(dropped.legacy && dropped.legacy.temp === 6, "删键把旧版兜底也删了");
ok(dropCache(beforeDrop, "不存在") === beforeDrop, "删不存在的键不该产生新对象");
ok(entryFor(beforeDrop, K1, "北京").data.temp === 6, "在原对象上发生了修改");

// 9. 新快照不受旧版 legacy 干扰：有自己记录的键只用自己的（即便 legacy 也是同城旧数据）
let own = readCache(v1);
own = putCache(own, K1, "北京", data(20, 0), 9000);
ok(entryFor(own, K1, "北京").data.temp === 20 && entryFor(own, K1, "北京").savedAt === 9000, "有本键快照时仍用了 legacy");
ok(entryFor(own, K2, "北京") && entryFor(own, K2, "北京").data.temp === 6, "无本键快照的城市匹配键应能借 legacy 升级");

// 10. 损坏的单条记录被跳过，其余键仍可读；字符串化字段被清洗
const dirty = { version: 2, keys: { [K1]: { city: "北京", savedAt: 1, data: { temp: "hot", code: 1 } }, [K2]: { city: "东京", savedAt: 2, data: tokyo } } };
const cleaned = readCache(dirty);
ok(!cleaned.keys[K1] && cleaned.keys[K2] && cleaned.keys[K2].data.code === 1, "坏条目处理不对");
const stripped = putCache(emptyCache(), K1, "北京", Object.assign({ city: "北京", cond: "晴", offline: true }, beijing), 5);
ok(!("city" in stripped.keys[K1].data) && !("cond" in stripped.keys[K1].data), "本地化文本被存进快照");
ok(stripped.keys[K1].data.offline === false, "快照不该把 offline 状态固化");
const noSaved = readCache({ version: 2, keys: { [K1]: { city: "北京", data: beijing } } });
ok(noSaved.keys[K1] && noSaved.keys[K1].savedAt === 1700000000000, "缺 savedAt 时应退回 at 时间");

// 11. 写盘不改调用方对象
const snapshotBefore = JSON.stringify(back);
writeCache(back); putCache(back, K1, "上海", data(9, 3), 99);
ok(JSON.stringify(back) === snapshotBefore, "缓存更新改到了旧对象");

console.log("cache: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
