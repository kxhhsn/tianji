// 黄历词汇全集（检查 packages/bazi-core/src/en/almanac.ts 是否完整）。用法（仓库根目录）：
// NODE_PATH=node_modules node scripts/data/almanac_vocab.cjs > packages/bazi-core/test/almanac-vocab.json
const { Solar } = require('lunar-typescript');
const sets = { yi: new Set(), ji: new Set(), jiShen: new Set(), xiongSha: new Set(), pengZuGan: new Set(), pengZuZhi: new Set(), position: new Set(), festival: new Set(), sha: new Set() };
let d = new Date(Date.UTC(1950, 0, 1));
const end = Date.UTC(2060, 0, 1);
while (d.getTime() < end) {
  const s = Solar.fromYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  const l = s.getLunar();
  l.getDayYi().forEach((x) => sets.yi.add(x));
  l.getDayJi().forEach((x) => sets.ji.add(x));
  l.getDayJiShen().forEach((x) => sets.jiShen.add(x));
  l.getDayXiongSha().forEach((x) => sets.xiongSha.add(x));
  sets.pengZuGan.add(l.getPengZuGan()); sets.pengZuZhi.add(l.getPengZuZhi());
  [l.getDayPositionXiDesc(), l.getDayPositionCaiDesc(), l.getDayPositionFuDesc()].forEach((x) => sets.position.add(x));
  [...s.getFestivals(), ...l.getFestivals()].forEach((x) => sets.festival.add(x));
  sets.sha.add(l.getDaySha());
  d = new Date(d.getTime() + 86400000);
}
const out = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, [...v].sort()]));
console.log(JSON.stringify(out, null, 1));
