/**
 * 内容语料：用固定输入跑一遍所有会产生文字的函数，结果用于
 * - 中文快照（重构后中文必须一字不变）
 * - 英文检查（英文模式下不能出现汉字）
 */
import {
  glossaryEntries,
  luckyEvents,
  lots,
  analyzeName,
  compareCharts,
  compareYears,
  computeChart,
  computeChengGu,
  computeDaily,
  computeDayPillar,
  computeGeJu,
  computeHeHun,
  computeLifeChart,
  computeMonthFortune,
  computePersona,
  computeRelation,
  computeYearFortune,
  computeZiWei,
  customLocation,
  describeLocation,
  drawDailyLot,
  enumerateBirthRange,
  explainTerm,
  findLuckyDays,
  getAlmanac,
  getMonthCalendar,
  getTaiSuiYear,
  getZiHourInfo,
  personalTaiSui,
  placeLabel,
  placeDisplayName,
  placeToLocation,
  searchPlaces,
  wholeDayRange,
  type BaziChart,
  type BirthInput,
  type RelationType,
} from '../src';

const NOW = new Date(2026, 11, 13, 10, 0);
const place = (q: string) => placeToLocation(searchPlaces(q)[0]);

/** 覆盖：男女、阴阳历、三柱、海外、夏令时、子时、闰月、节气日、各种强弱 */
export function corpusInputs(): BirthInput[] {
  const list: BirthInput[] = [];
  const hours = [0, 3, 7, 12, 17, 23];
  let i = 0;
  for (let y = 1950; y <= 2020; y += 7) {
    for (const m of [1, 4, 6, 9, 12]) {
      const d = 1 + ((y * 7 + m * 3) % 28);
      const hour = hours[i % hours.length];
      list.push({
        name: i % 3 === 0 ? '张三' : undefined,
        gender: i % 2 ? 'female' : 'male',
        calendar: 'solar',
        year: y,
        month: m,
        day: d,
        hour,
        minute: (i * 13) % 60,
        location: i % 4 === 0 ? place('广州') : i % 4 === 1 ? place('北京') : undefined,
        useTrueSolarTime: i % 4 < 2,
      });
      i++;
    }
  }
  list.push(
    { gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 12, minute: 0, timeUnknown: true, location: place('北京') },
    { gender: 'female', calendar: 'solar', year: 2024, month: 2, day: 4, hour: 1, minute: 0, location: place('洛杉矶'), useTrueSolarTime: true },
    { gender: 'male', calendar: 'solar', year: 1988, month: 7, day: 20, hour: 8, minute: 30, location: place('上海'), useTrueSolarTime: true },
    { gender: 'female', calendar: 'lunar', year: 2023, month: 2, day: 10, hour: 9, minute: 0, isLeapMonth: true },
    { gender: 'male', calendar: 'solar', year: 1979, month: 8, day: 8, hour: 23, minute: 30, ziHourMode: 'split' },
    { gender: 'female', calendar: 'solar', year: 2001, month: 3, day: 20, hour: 6, minute: 0, location: place('伦敦'), useTrueSolarTime: true },
    { gender: 'male', calendar: 'solar', year: 1966, month: 10, day: 1, hour: 14, minute: 0, location: customLocation({ longitude: 10, latitude: 50, utcOffset: 60, dst: false }) },
    { gender: 'female', calendar: 'solar', year: 1990, month: 9, day: 9, hour: 9, minute: 9, location: place('台北'), useTrueSolarTime: true },
  );
  return list;
}

/** 把所有内容函数的结果收集成一个可序列化对象 */
export function buildCorpus(): Record<string, unknown> {
  const inputs = corpusInputs();
  const charts: BaziChart[] = inputs.map((x) => computeChart(x));
  const out: Record<string, unknown> = {};
  const types: RelationType[] = ['friend', 'partner', 'parentChild', 'colleague'];
  charts.forEach((c, i) => {
    const k = `#${i}`;
    out[`${k} chart`] = c;
    out[`${k} daily`] = computeDaily(c, NOW);
    out[`${k} month`] = computeMonthFortune(c, 2026, 12);
    if (i % 4 === 0) out[`${k} life`] = computeLifeChart(c, NOW);
    out[`${k} lot`] = drawDailyLot(c, NOW);
    out[`${k} persona`] = computePersona(c);
    out[`${k} geju`] = computeGeJu(c);
    out[`${k} dayPillar`] = computeDayPillar(c);
    out[`${k} chengGu`] = computeChengGu(c);
    out[`${k} year`] = computeYearFortune(c, 2027);
    if (i % 4 === 1) out[`${k} yearCmp`] = compareYears(c, 2026, 2027);
    out[`${k} taiSui`] = personalTaiSui(c, 2027);
    out[`${k} ziwei`] = computeZiWei(c, NOW);
    out[`${k} zi`] = getZiHourInfo(inputs[i]);
    if (i % 3 === 0) out[`${k} name`] = analyzeName('张伟明', c);
    const b = charts[(i + 7) % charts.length];
    out[`${k} hehun`] = computeHeHun(c, b);
    out[`${k} compare`] = compareCharts(c, b);
    out[`${k} relation`] = computeRelation(c, b, types[i % 4]);
    if (inputs[i].location) out[`${k} loc`] = describeLocation(inputs[i].location!);
  });
  for (const d of [new Date(2026, 0, 1), new Date(2026, 1, 17), new Date(2026, 3, 5), new Date(2026, 11, 13), new Date(2027, 5, 19)])
    out[`almanac ${d.toDateString()}`] = getAlmanac(d);
  out.calendar = getMonthCalendar(2026, 12, 1, NOW);
  for (const e of luckyEvents()) out[`lucky ${e.key}`] = findLuckyDays(e.key, new Date(2026, 11, 1), new Date(2027, 1, 28), charts.slice(0, 2));
  out.luckyEvents = luckyEvents();
  out.taiSuiYear = [2026, 2027, 2028].map((y) => getTaiSuiYear(y));
  out.lots = lots();
  out.glossary = glossaryEntries();
  out.explain = ['正官', '甲', '子', '桃花', '用神', '紫微'].map((t) => explainTerm(t));
  out.places = ['广州', '北京', '香港', '台北', '纽约', '伦敦', '东京', '悉尼'].map((q) => searchPlaces(q).slice(0, 2).map(placeLabel));
  out.placeNames = ['广州', '北京', '香港', '台北', '纽约', '伦敦', '东京', '悉尼'].map((q) => searchPlaces(q).slice(0, 2).map(placeDisplayName));
  out.names = ['欧阳娜娜', '李白', '王小明'].map((n) => analyzeName(n));
  const base: BirthInput = { gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 12, minute: 0 };
  type M = { day?: number; hour?: number; minute?: number };
  const mo = (m: M) => ({ calendar: 'solar' as const, year: 1995, month: 5, day: 3, hour: 0, minute: 0, ...m });
  const range = (from: M, to: M) => ({ gender: 'male' as const, from: mo(from), to: mo(to), precision: 'hour' as const });
  out.range1 = enumerateBirthRange(range({ hour: 1 }, { hour: 4, minute: 30 }), { now: NOW });
  out.range2 = enumerateBirthRange(wholeDayRange(base), { now: NOW });
  out.range3 = enumerateBirthRange(
    { gender: 'female', from: { calendar: 'solar', year: 2024, month: 2, day: 1 }, to: { calendar: 'solar', year: 2024, month: 2, day: 9 }, precision: 'day' },
    { now: NOW },
  );
  out.range4 = enumerateBirthRange(range({ day: 3, hour: 21 }, { day: 4, hour: 2 }), { now: NOW });
  return out;
}

/** 只保留文字：深度收集所有字符串（数字、布尔不参与） */
export function textsOf(v: unknown, acc: string[] = []): string[] {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) for (const x of v) textsOf(x, acc);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'noteKinds') textsOf(x, acc);
  return acc;
}

export function corpusTexts(): Record<string, string[]> {
  const c = buildCorpus();
  return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, textsOf(v)]));
}
