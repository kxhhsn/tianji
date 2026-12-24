/**
 * 模糊生辰：只记得出生时间的大概范围时，把范围内所有可能的命盘列出来，让用户自己对比。
 *
 * - precision = 'hour'：细到时辰（四柱）。在范围内按 30 分钟取样，相邻样本八字不同时二分到分钟，
 *   找出每一个换柱的时刻（时辰交界、换日、交节、立春），每一段就是一种可能。
 *   干支只会往前走、不会回头，所以两个样本相同就说明中间没有变化。
 * - precision = 'day'：不知道时辰，只看年、月、日三柱（六字），每个日历日一种；
 *   当天恰好交节时，以交节时刻为界拆成两种。
 */
import { BirthInputError, computeChart, nearestJie, pillarContext, sectOf, toSolarWallTime } from './chart';
import { computeGeJu } from './geju';
import { formatWallTime, fromMs, instantToClock, resolveBirthTime, toMs, type WallTime } from './solarTime';
import type {
  BaziChart,
  BirthCandidate,
  BirthInput,
  BirthMoment,
  BirthRangeInput,
  BirthRangeResult,
  CandidateRow,
  DiZhi,
  PillarKey,
  ShiShen,
} from './types';
import { L, isEn } from './lang';
import { FOLK_EN, HOUR_SHISHEN_PLAIN_EN } from './en/misc';
import {
  GAN_EN, GE_JU_EN, JIE_QI_EN, SHI_SHEN_EN, STRENGTH_EN, WUXING_EN, ZHI_EN, ZODIAC_EN, ganZhiEn, listEn,
} from './en/terms';

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const KEY_LABEL_EN: Record<PillarKey, string> = { year: 'Year pillar', month: 'Month pillar', day: 'Day pillar', time: 'Hour pillar' };
const gzList = (xs: string[]) => (isEn() ? xs.map(ganZhiEn).join(' ') : xs.join(' '));

const MS_MIN = 60_000;
const MS_DAY = 86_400_000;
const MAX_SPAN_DAYS = { hour: 7, day: 366 };
export const MAX_CANDIDATES = { hour: 48, day: 62 };
const KEYS: PillarKey[] = ['year', 'month', 'day', 'time'];
const KEY_LABEL: Record<PillarKey, string> = { year: '年柱', month: '月柱', day: '日柱', time: '时柱' };

/** 时柱十神的白话：时柱管子女、晚年，也反映内心深处的性格 */
export const HOUR_SHISHEN_PLAIN: Record<ShiShen, string> = {
  比肩: '时柱见比肩：骨子里独立、自尊心强，做事喜欢靠自己；和子女相处像朋友，晚年也闲不下来。',
  劫财: '时柱见劫财：好胜心强、讲义气、花钱大方；晚年要管好钱袋子，别轻易替人担保。',
  食神: '时柱见食神：性情温和、有口福、懂得享受；子女缘好，晚年生活安逸舒心。',
  伤官: '时柱见伤官：脑子活、点子多、嘴上不饶人；子女个性强、有才华，晚年想法依旧多。',
  偏财: '时柱见偏财：大方、人缘好、有生意头脑；晚年常有意外进账，子女能干。',
  正财: '时柱见正财：踏实顾家、精打细算；晚年有积蓄，日子过得稳当。',
  七杀: '时柱见七杀：性子急、有魄力、不服输，压力常伴；子女有出息，但管教要多费心。',
  正官: '时柱见正官：守规矩、要面子、有责任感；子女孝顺争气，晚年受人敬重。',
  偏印: '时柱见偏印：心思细、爱独处、想法独特；晚年偏爱清静，适合钻研自己的兴趣。',
  正印: '时柱见正印：心地善良、有长辈缘；晚年有福气，子女贴心，生活有人照应。',
};

/** 民间定时辰的说法（仅供参考） */
export const FOLK: { zhis: DiZhi[]; hints: string[]; short: string }[] = [
  { zhis: ['子', '午', '卯', '酉'], hints: ['头顶发旋多在正中', '睡觉习惯仰面朝天', '家中排行多为老大'], short: '旋在正中 · 仰睡 · 老大' },
  { zhis: ['寅', '申', '巳', '亥'], hints: ['头顶发旋多偏向一侧', '睡觉习惯侧身', '家中排行多在中间'], short: '旋偏一侧 · 侧睡 · 排行居中' },
  { zhis: ['辰', '戌', '丑', '未'], hints: ['头顶常有两个发旋或旋不明显', '睡觉习惯趴着', '家中排行多为老幺'], short: '双旋 · 趴睡 · 老幺' },
];

function folkOf(zhi: DiZhi) {
  const i = FOLK.findIndex((f) => f.zhis.includes(zhi));
  return isEn() ? { zhis: FOLK[i].zhis, ...FOLK_EN[i] } : FOLK[i];
}

const pad = (n: number) => String(n).padStart(2, '0');
const md = (t: WallTime) => (isEn() ? `${MONTH_ABBR[t.month - 1]} ${t.day}` : `${t.month}月${t.day}日`);
const hm = (t: WallTime) => `${pad(t.hour)}:${pad(t.minute)}`;

function momentToWall(m: BirthMoment, end: boolean): WallTime {
  return toSolarWallTime({
    calendar: m.calendar,
    year: m.year,
    month: m.month,
    day: m.day,
    isLeapMonth: m.isLeapMonth,
    hour: m.hour ?? (end ? 23 : 0),
    minute: m.minute ?? (end ? 59 : 0),
  });
}

interface Segment {
  /** 钟表时间（Date.UTC 形式的读数），首尾都含 */
  from: number;
  to: number;
  key: string[];
  /** 该段排盘用的输入时间（中点） */
  at: number;
}

/** 列出时间范围内所有可能的命盘 */
export function enumerateBirthRange(range: BirthRangeInput, options: { now?: Date } = {}): BirthRangeResult {
  const fromWall = momentToWall(range.from, false);
  const toWall = momentToWall(range.to, true);
  const from = toMs(fromWall);
  const to = toMs(toWall);
  if (to < from) throw new BirthInputError('结束时间不能早于开始时间', 'rangeOrder');
  const precision = range.precision;
  const spanDays = (to - from) / MS_DAY;
  if (spanDays > MAX_SPAN_DAYS[precision]) {
    throw precision === 'hour'
      ? new BirthInputError('按时辰列举最多 7 天，请把范围缩小一些；如果连哪天都不确定，可以改成「只看年月日」', 'rangeTooLongHour')
      : new BirthInputError('范围最多一年，请缩小一些', 'rangeTooLongDay');
  }
  if (fromWall.year < 1800 || toWall.year > 2100) throw new BirthInputError('年份需在 1800–2100 之间', 'year');

  const opts = {
    location: range.location,
    useTrueSolarTime: range.useTrueSolarTime ?? !!range.location,
    autoDst: range.autoDst ?? true,
  };
  const sect = sectOf(range.ziHourMode);

  const segments = precision === 'hour' ? hourSegments(from, to, opts, sect) : daySegments(from, to, opts, sect);
  const max = MAX_CANDIDATES[precision];
  const truncated = segments.length > max;
  const used = segments.slice(0, max);

  const base: Omit<BirthInput, 'year' | 'month' | 'day' | 'hour' | 'minute'> = {
    ...(range.name ? { name: range.name } : {}),
    gender: range.gender,
    calendar: 'solar',
    ...(range.location ? { location: range.location } : {}),
    ...(range.useTrueSolarTime !== undefined ? { useTrueSolarTime: range.useTrueSolarTime } : {}),
    ...(range.autoDst !== undefined ? { autoDst: range.autoDst } : {}),
    ...(range.ziHourMode ? { ziHourMode: range.ziHourMode } : {}),
  };

  const candidates: BirthCandidate[] = used.map((seg, i) => {
    const at = fromMs(seg.at);
    const input: BirthInput = {
      ...base,
      year: at.year,
      month: at.month,
      day: at.day,
      hour: at.hour,
      minute: at.minute,
      ...(precision === 'day' ? { timeUnknown: true } : {}),
    };
    const chart = computeChart(input, options);
    const prev = i > 0 ? used[i - 1].key : undefined;
    return buildCandidate(i + 1, seg, input, chart, prev, precision, range.ziHourMode);
  });

  const varying = KEYS.filter((k, idx) => idx < (candidates[0]?.ganZhi.length ?? 0) && new Set(candidates.map((c) => c.ganZhi[idx])).size > 1);
  return {
    rangeText: rangeText(fromWall, toWall, precision, range),
    candidates,
    varying,
    summary: summarize(candidates, used, varying, precision, truncated, segments.length),
    notes: transitionNotes(used, opts, precision),
    table: buildTable(candidates, precision),
    truncated,
  };
}

// ───────────────────────── 分段 ─────────────────────────

type Opts = Parameters<typeof resolveBirthTime>[1];

function keyAt(ms: number, opts: Opts, sect: 1 | 2, withHour: boolean): string[] {
  const r = resolveBirthTime(fromMs(ms), opts);
  return pillarContext(r, sect, withHour).raw.map((p) => p.gan + p.zhi);
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

function hourSegments(from: number, to: number, opts: Opts, sect: 1 | 2): Segment[] {
  const step = 30 * MS_MIN;
  const points: number[] = [];
  for (let t = from; t < to; t += step) points.push(t);
  points.push(to);
  const keys = points.map((t) => keyAt(t, opts, sect, true));
  const changes: { at: number; key: string[] }[] = [];

  const find = (a: number, ka: string[], b: number, kb: string[]) => {
    if (b - a <= MS_MIN) {
      changes.push({ at: b, key: kb });
      return;
    }
    const mid = a + Math.max(1, Math.floor((b - a) / 2 / MS_MIN)) * MS_MIN;
    const km = keyAt(mid, opts, sect, true);
    if (!same(km, ka)) find(a, ka, mid, km);
    if (!same(km, kb)) find(mid, km, b, kb);
  };
  for (let i = 0; i + 1 < points.length; i++) {
    if (!same(keys[i], keys[i + 1])) find(points[i], keys[i], points[i + 1], keys[i + 1]);
  }
  changes.sort((x, y) => x.at - y.at);

  const segs: Segment[] = [];
  let start = from;
  let key = keys[0];
  for (const c of changes) {
    segs.push({ from: start, to: c.at - MS_MIN, key, at: midpoint(start, c.at - MS_MIN) });
    start = c.at;
    key = c.key;
  }
  segs.push({ from: start, to, key, at: midpoint(start, to) });
  return segs;
}

function midpoint(a: number, b: number): number {
  return a + Math.floor((b - a) / 2 / MS_MIN) * MS_MIN;
}

/** 只看年月日：每个日历日一种；当天交节则以交节时刻为界拆成两种 */
function daySegments(from: number, to: number, opts: Opts, sect: 1 | 2): Segment[] {
  const segs: Segment[] = [];
  const startDay = Date.UTC(fromMs(from).year, fromMs(from).month - 1, fromMs(from).day);
  for (let day = startDay; day <= to; day += MS_DAY) {
    const a = Math.max(from, day);
    const b = Math.min(to, day + MS_DAY - MS_MIN);
    if (b < a) continue;
    // 日柱按日历日（时辰不详时按当天中午）；年月柱按交节时刻
    const noon = Math.min(Math.max(day + 12 * 60 * MS_MIN, a), b);
    const dayPillar = keyAt(noon, { ...opts, useTrueSolarTime: false }, sect, false)[2];
    const ymAt = (ms: number) => keyAt(ms, { ...opts, useTrueSolarTime: false }, sect, false).slice(0, 2);
    const ymA = ymAt(a);
    const ymB = ymAt(b);
    if (same(ymA, ymB)) {
      segs.push({ from: a, to: b, key: [...ymA, dayPillar], at: noon });
      continue;
    }
    // 当天交节：二分找出年月柱变化的第一分钟。直接用排盘的算法找，不用交节时刻取整：
    // 交节精确到秒（如 16:27:09），取整会把还没交节的 16:27 错划到后一段
    let before = a;
    let cut = b;
    while (cut - before > MS_MIN) {
      const mid = midpoint(before, cut);
      if (same(ymAt(mid), ymA)) before = mid;
      else cut = mid;
    }
    segs.push({ from: a, to: cut - MS_MIN, key: [...ymA, dayPillar], at: midpoint(a, cut - MS_MIN) });
    segs.push({ from: cut, to: b, key: [...ymB, dayPillar], at: midpoint(cut, b) });
  }
  return segs;
}

// ───────────────────────── 候选 ─────────────────────────

function segLabel(seg: Segment, precision: 'hour' | 'day'): string {
  const a = fromMs(seg.from);
  const b = fromMs(seg.to);
  const sameDay = a.year === b.year && a.month === b.month && a.day === b.day;
  if (precision === 'day' && sameDay && a.hour === 0 && a.minute === 0 && b.hour === 23 && b.minute === 59) return L(`${md(a)}（全天）`, `${md(a)} (all day)`);
  if (sameDay) return `${md(a)} ${hm(a)}–${hm(b)}`;
  return `${md(a)} ${hm(a)} – ${md(b)} ${hm(b)}`;
}

function shiChenName(chart: BaziChart, ziHourMode: BirthRangeInput['ziHourMode']): string | undefined {
  const p = chart.pillars[3];
  if (!p) return undefined;
  if (p.zhi === '子' && ziHourMode !== 'whole') {
    const h = Number(chart.solarText.slice(11, 13));
    return h === 23 ? '晚子时' : '早子时';
  }
  return `${p.zhi}时`;
}

function buildCandidate(
  no: number,
  seg: Segment,
  input: BirthInput,
  chart: BaziChart,
  prev: string[] | undefined,
  precision: 'hour' | 'day',
  ziHourMode: BirthRangeInput['ziHourMode'],
): BirthCandidate {
  const dm = chart.dayMaster;
  const fav = chart.favorable;
  const geju = computeGeJu(chart);
  const personality = chart.readings.find((r) => r.key === 'personality');
  const hour = chart.pillars[3];
  const changes: string[] = [];
  if (prev) {
    seg.key.forEach((gz, i) => {
      if (prev[i] !== gz)
        changes.push(isEn() ? `${KEY_LABEL_EN[KEYS[i]]} ${ganZhiEn(prev[i])} → ${ganZhiEn(gz)}` : `${KEY_LABEL[KEYS[i]]} ${prev[i]} → ${gz}`);
    });
  }
  return {
    no,
    from: formatWallTime(fromMs(seg.from)),
    to: formatWallTime(fromMs(seg.to)),
    label: segLabel(seg, precision),
    shiChen: precision === 'hour' ? shiChenName(chart, ziHourMode) : undefined,
    ganZhi: seg.key,
    input,
    chart,
    headline: isEn()
      ? `${GAN_EN[dm.gan]} ${WUXING_EN[dm.wuXing]} Day Master · ${STRENGTH_EN[chart.strength.level]} · favors ${listEn([...fav.yongShen, ...fav.xiShen].map((w) => WUXING_EN[w]))} · ${GE_JU_EN[geju.name] ?? geju.name}`
      : `${dm.gan}${dm.wuXing}日主 · ${chart.strength.level} · 喜${[...fav.yongShen, ...fav.xiShen].join('')} · ${geju.name}`,
    personality: personality?.plainSummary ?? '',
    hourHint: hour && hour.ganShiShen !== '日主' ? L(HOUR_SHISHEN_PLAIN, HOUR_SHISHEN_PLAIN_EN)[hour.ganShiShen] : undefined,
    folkHints: hour ? folkOf(hour.zhi).hints : undefined,
    changes,
  };
}

// ───────────────────────── 说明与对比表 ─────────────────────────

function rangeText(a: WallTime, b: WallTime, precision: 'hour' | 'day', range: BirthRangeInput): string {
  const day = (t: WallTime) => `${t.year}年${t.month}月${t.day}日`;
  const withTime = precision === 'hour' || range.from.hour !== undefined || range.to.hour !== undefined;
  const sameDay = a.year === b.year && a.month === b.month && a.day === b.day;
  if (isEn()) {
    const dayEn = (t: WallTime) => `${MONTH_ABBR[t.month - 1]} ${t.day}, ${t.year}`;
    if (!withTime) return sameDay ? dayEn(a) : `${dayEn(a)} to ${dayEn(b)}`;
    if (sameDay) return `${dayEn(a)}, ${hm(a)} to ${hm(b)}`;
    return `${dayEn(a)} ${hm(a)} to ${dayEn(b)} ${hm(b)}`;
  }
  if (!withTime) return sameDay ? day(a) : `${day(a)} 至 ${b.year === a.year ? `${b.month}月${b.day}日` : day(b)}`;
  if (sameDay) return `${day(a)} ${hm(a)} 至 ${hm(b)}`;
  return `${day(a)} ${hm(a)} 至 ${b.year === a.year ? `${b.month}月${b.day}日` : day(b)} ${hm(b)}`;
}

const JIA_ZI: string[] = Array.from({ length: 60 }, (_, i) => '甲乙丙丁戊己庚辛壬癸'[i % 10] + '子丑寅卯辰巳午未申酉戌亥'[i % 12]);

/** b 相对 a 是前一天(-1)、后一天(1)还是别的(0) */
function dayOffset(a: string, b: string): number {
  const d = (JIA_ZI.indexOf(b) - JIA_ZI.indexOf(a) + 60) % 60;
  return d === 1 ? 1 : d === 59 ? -1 : 0;
}

function summarizeEn(
  cands: BirthCandidate[],
  segs: Segment[],
  varying: PillarKey[],
  precision: 'hour' | 'day',
  truncated: boolean,
  total: number,
): string {
  const word = precision === 'hour' ? 'BaZi chart' : 'three-pillar chart (year, month and day)';
  if (cands.length === 1) {
    return `There is only 1 possible ${word} in this range: ${gzList(cands[0].ganZhi)}. Wherever the time falls in this range, the ${precision === 'hour' ? 'chart' : 'three pillars'} stay the same, so you can save it with confidence.`;
  }
  const parts = [`There are ${truncated ? total : cands.length} possible ${word}s in this range.`];
  const v = new Set(varying);
  const shiChens = (list: BirthCandidate[]) => listEn(Array.from(new Set(list.map((c) => c.shiChen).filter(Boolean))).map((x) => shiChenEn(x!)));
  const timeOnly =
    'The hour pillar mainly affects children, later life and finer personality details, while the Day Master and favorable elements stay about the same. Compare the "Hour pillar" and "Folk hints" rows below to see which fits you best.';

  let mainDay: string | undefined;
  if (precision === 'hour' && v.has('day')) {
    const cover = new Map<string, number>();
    segs.forEach((sg, i) => cover.set(cands[i].ganZhi[2], (cover.get(cands[i].ganZhi[2]) ?? 0) + sg.to - sg.from + MS_MIN));
    const sum = Array.from(cover.values()).reduce((a, b) => a + b, 0);
    const [top, topMs] = Array.from(cover.entries()).sort((a, b) => b[1] - a[1])[0];
    if (topMs >= sum * 0.85) mainDay = top;
  }
  if (mainDay) {
    const minor = cands.filter((c) => c.ganZhi[2] !== mainDay);
    const rest = cands.filter((c) => c.ganZhi[2] === mainDay);
    const where = listEn(
      minor.map((c) => {
        const off = dayOffset(mainDay!, c.ganZhi[2]);
        return `${c.label} (${off < 0 ? 'counts as the previous day' : off > 0 ? 'counts as the next day' : 'day change'}, day pillar ${ganZhiEn(c.ganZhi[2])})`;
      }),
    );
    parts.push(
      ` For almost the whole range the day pillar is ${ganZhiEn(mainDay)}; only ${where} fall${minor.length > 1 ? '' : 's'} around the day change (by true solar time and the Zi hour rule), with a different Day Master.`,
    );
    const restMonth = new Set(rest.map((c) => c.ganZhi[1])).size > 1;
    const restYear = new Set(rest.map((c) => c.ganZhi[0])).size > 1;
    if (restMonth) parts.push(' A solar term also begins in between, so the month pillar differs and the structure and favorable elements may be completely different.');
    if (restYear) parts.push(' The range also crosses the Start of Spring, so the year pillar (zodiac sign) differs too.');
    if (!restMonth && !restYear && new Set(rest.map((c) => c.ganZhi[3])).size > 1) {
      parts.push(` The rest differ only in the hour pillar (${shiChens(rest)}). ${timeOnly}`);
    }
  } else if (v.size === 1 && v.has('time')) {
    parts.push(` The year, month and day pillars are all the same; only the hour pillar differs (${shiChens(cands)}). ${timeOnly}`);
  } else {
    if (v.has('day'))
      parts.push(' The day pillar differs, which means a different Day Master and a very different overall reading, so first try to confirm which day you were born.');
    if (v.has('month')) parts.push(' A solar term begins in between, so the month pillar differs and the structure and favorable elements may be completely different.');
    if (v.has('year')) parts.push(' The range also crosses the Start of Spring, so the year pillar (zodiac sign) differs too.');
    if (v.has('time') && !v.has('day')) parts.push(' The hour pillar changes as well, affecting children, later life and personality details.');
  }
  if (truncated) parts.push(` There are too many possibilities, so only the first ${cands.length} are listed; try narrowing the range.`);
  return parts.join('');
}

/** '寅时' → 'Yin hour'，'早子时' → 'Early Zi hour' */
function shiChenEn(name: string): string {
  const m = /^(早|晚)?(.)时$/.exec(name);
  if (!m) return name;
  return `${m[1] === '早' ? 'Early ' : m[1] === '晚' ? 'Late ' : ''}${ZHI_EN[m[2] as DiZhi]} hour`;
}

function summarize(
  cands: BirthCandidate[],
  segs: Segment[],
  varying: PillarKey[],
  precision: 'hour' | 'day',
  truncated: boolean,
  total: number,
): string {
  if (isEn()) return summarizeEn(cands, segs, varying, precision, truncated, total);
  const word = precision === 'hour' ? '八字' : '「六字」（年月日三柱）';
  if (cands.length === 1) {
    return `这段时间里只有 1 种可能的${word}：${cands[0].ganZhi.join(' ')}。时间在这个范围内怎么变，${precision === 'hour' ? '八字' : '三柱'}都一样，可以放心建档。`;
  }
  const parts = [`这段时间里共有 ${truncated ? total : cands.length} 种可能的${word}。`];
  const v = new Set(varying);
  const shiChens = (list: BirthCandidate[]) => Array.from(new Set(list.map((c) => c.shiChen).filter(Boolean))).join('、');
  const timeOnly = '时柱主要影响子女、晚年和性格的细节，日主和喜用基本不变，可以对照下面的「时柱」和「民间定时辰参考」，看哪个更像你。';

  // 按时辰列举时，日柱变化如果只是范围两头的一小段（真太阳时、子时换日造成），不要吓唬用户"先确认哪一天"
  let mainDay: string | undefined;
  if (precision === 'hour' && v.has('day')) {
    const cover = new Map<string, number>();
    segs.forEach((sg, i) => cover.set(cands[i].ganZhi[2], (cover.get(cands[i].ganZhi[2]) ?? 0) + sg.to - sg.from + MS_MIN));
    const sum = Array.from(cover.values()).reduce((a, b) => a + b, 0);
    const [top, topMs] = Array.from(cover.entries()).sort((a, b) => b[1] - a[1])[0];
    if (topMs >= sum * 0.85) mainDay = top;
  }
  if (mainDay) {
    const minor = cands.filter((c) => c.ganZhi[2] !== mainDay);
    const rest = cands.filter((c) => c.ganZhi[2] === mainDay);
    const where = minor
      .map((c) => {
        const off = dayOffset(mainDay!, c.ganZhi[2]);
        return `${c.label}（${off < 0 ? '算前一天' : off > 0 ? '算后一天' : '换日'}，日柱 ${c.ganZhi[2]}）`;
      })
      .join('、');
    parts.push(`绝大部分时间日柱都是 ${mainDay}；只有 ${where}这${minor.length > 1 ? '几' : '一'}小段落在换日前后（按真太阳时和子时规则），日主不同。`);
    const restMonth = new Set(rest.map((c) => c.ganZhi[1])).size > 1;
    const restYear = new Set(rest.map((c) => c.ganZhi[0])).size > 1;
    if (restMonth) parts.push('中间还交了节气，月柱不同，格局和喜用神可能完全不同。');
    if (restYear) parts.push('还跨过了立春，年柱（生肖）也不同。');
    if (!restMonth && !restYear && new Set(rest.map((c) => c.ganZhi[3])).size > 1) {
      parts.push(`其余几种只有时柱不同（${shiChens(rest)}）。${timeOnly}`);
    }
  } else if (v.size === 1 && v.has('time')) {
    parts.push(`年、月、日三柱都一样，只有时柱不同（${shiChens(cands)}）。${timeOnly}`);
  } else {
    if (v.has('day')) parts.push('日柱不同，也就是「日主」不一样，性格和整体判断差别很大，建议先确认是哪一天出生。');
    if (v.has('month')) parts.push('中间交了节气，月柱不同，格局和喜用神可能完全不同。');
    if (v.has('year')) parts.push('还跨过了立春，年柱（生肖）也不同。');
    if (v.has('time') && !v.has('day')) parts.push('时柱也有变化，影响子女、晚年和性格细节。');
  }
  if (truncated) parts.push(`可能性太多，这里只列出前 ${cands.length} 种，建议把范围缩小一些。`);
  return parts.join('');
}

/** 交节、换年、换日的说明（钟表时间） */
function transitionNotes(segs: Segment[], opts: Opts, precision: 'hour' | 'day'): string[] {
  const notes: string[] = [];
  const dayChanges: string[] = [];
  for (let i = 1; i < segs.length; i++) {
    const a = segs[i - 1].key;
    const b = segs[i].key;
    const at = fromMs(segs[i].from);
    if (a[1] !== b[1] || a[0] !== b[0]) {
      const inst = resolveBirthTime(at, { ...opts, useTrueSolarTime: false });
      const jie = nearestJie(inst.instant.utcMs + MS_MIN).prev;
      // 写真正的交节时刻；分段从交节后的第一个整分钟开始，会晚不到 1 分钟
      const jieAt = instantToClock(jie.utcMs, inst.system, opts.autoDst);
      if (isEn()) {
        const what = [a[0] !== b[0] ? `year pillar ${ganZhiEn(a[0])} → ${ganZhiEn(b[0])}` : '', a[1] !== b[1] ? `month pillar ${ganZhiEn(a[1])} → ${ganZhiEn(b[1])}` : '']
          .filter(Boolean)
          .join(', ');
        notes.push(`${md(jieAt)} ${hm(jieAt)}: "${JIE_QI_EN[jie.name] ?? jie.name}" begins: ${what}`);
      } else {
        const what = [a[0] !== b[0] ? `年柱 ${a[0]} → ${b[0]}` : '', a[1] !== b[1] ? `月柱 ${a[1]} → ${b[1]}` : ''].filter(Boolean).join('，');
        notes.push(`${md(jieAt)} ${hm(jieAt)} 交「${jie.name}」：${what}`);
      }
    }
    if (precision === 'hour' && a[2] !== b[2]) {
      const local = resolveBirthTime(at, opts).local;
      if (isEn()) {
        const why = local.hour === 23 ? 'day changes at 23:00' : opts.useTrueSolarTime && opts.location ? 'midnight by true solar time' : 'midnight';
        dayChanges.push(`${md(at)} ${hm(at)}: new day (${why}): day pillar ${ganZhiEn(a[2])} → ${ganZhiEn(b[2])}`);
      } else {
        const why = local.hour === 23 ? '按 23 点换日' : opts.useTrueSolarTime && opts.location ? '真太阳时 0 点' : '0 点';
        dayChanges.push(`${md(at)} ${hm(at)} 换日（${why}）：日柱 ${a[2]} → ${b[2]}`);
      }
    }
  }
  // 跨好几天时换日说明太多，只在 3 次以内时列出
  return dayChanges.length <= 3 ? [...notes, ...dayChanges] : notes;
}

function buildTable(cands: BirthCandidate[], precision: 'hour' | 'day'): CandidateRow[] {
  const en = isEn();
  const row = (key: string, label: string, labelEn: string, values: string[]): CandidateRow => ({
    key,
    label: en ? labelEn : label,
    values,
    differs: new Set(values).size > 1,
  });
  const W = (xs: string[]) => listEn(xs.map((x) => WUXING_EN[x as keyof typeof WUXING_EN] ?? x));
  const rows: CandidateRow[] = [
    row('time', '时间段', 'Time', cands.map((c) => c.label)),
    row('ganZhi', precision === 'hour' ? '八字' : '六字', precision === 'hour' ? 'BaZi' : 'Three pillars', cands.map((c) => gzList(c.ganZhi))),
    row('dayMaster', '日主', 'Day Master', cands.map((c) => c.chart.dayMaster.title)),
    row('strength', '身强身弱', 'Strength', cands.map((c) => (en ? STRENGTH_EN[c.chart.strength.level] : c.chart.strength.level))),
    row('favorable', '喜用', 'Favorable', cands.map((c) => {
      const f = c.chart.favorable;
      return en
        ? `Favors ${W([...f.yongShen, ...f.xiShen])}${f.jiShen.length ? ` / avoid ${W(f.jiShen)}` : ''}`
        : `喜 ${[...f.yongShen, ...f.xiShen].join('、')}${f.jiShen.length ? ` / 忌 ${f.jiShen.join('、')}` : ''}`;
    })),
    row('geju', '格局', 'Structure', cands.map((c) => {
      const name = computeGeJu(c.chart).name;
      return en ? (GE_JU_EN[name] ?? name) : name;
    })),
    row('wuXing', '五行', 'Elements', cands.map((c) => {
      const w = c.chart.wuXing;
      return en
        ? `Most ${WUXING_EN[w.strongest]}${w.missing.length ? ` · lacks ${W(w.missing)}` : ` · least ${WUXING_EN[w.weakest]}`}`
        : `${w.strongest}最旺${w.missing.length ? ` · 缺${w.missing.join('')}` : ` · ${w.weakest}最弱`}`;
    })),
    row('shengXiao', '生肖', 'Zodiac', cands.map((c) => (en ? (ZODIAC_EN[c.chart.shengXiao] ?? c.chart.shengXiao) : c.chart.shengXiao))),
  ];
  if (precision === 'hour') {
    rows.push(row('hour', '时柱十神', 'Hour pillar', cands.map((c) => {
      const p = c.chart.pillars[3];
      if (!p) return '';
      return en ? `${ganZhiEn(p.ganZhi)} · ${SHI_SHEN_EN[p.ganShiShen as ShiShen] ?? p.ganShiShen}` : `${p.ganZhi} · ${p.ganShiShen}`;
    })));
    rows.push(row('folk', '民间参考', 'Folk hints', cands.map((c) => {
      const p = c.chart.pillars[3];
      return p ? folkOf(p.zhi).short : '';
    })));
  }
  rows.push(row('personality', '性格关键词', 'Personality', cands.map((c) =>
    (c.chart.readings.find((r) => r.key === 'personality')?.tags ?? []).slice(0, 4).join(en ? ', ' : '、'),
  )));
  rows.push(row('yun', '起运', 'Luck starts', cands.map((c) => {
    const first = c.chart.yun.daYun.find((d) => d.ganZhi);
    if (!first) return '';
    return en
      ? `Age ${first.startAge} (${c.chart.yun.forward ? 'forward' : 'reverse'})`
      : `${first.startAge} 岁起运（${c.chart.yun.forward ? '顺排' : '逆排'}）`;
  })));
  return rows;
}

/**
 * 某档案当天的「推算时辰」范围：整天按时辰列举（不知道时辰的档案用）。
 * 也可以直接用 chart.notices 里的 range。
 * 时辰不详的档案没有真太阳时可言（存的是 false），不能带过来当成「用户关掉了真太阳时」。
 */
export function wholeDayRange(input: BirthInput): BirthRangeInput {
  const clock = toSolarWallTime(input);
  const day = { calendar: 'solar' as const, year: clock.year, month: clock.month, day: clock.day };
  return {
    gender: input.gender,
    ...(input.name ? { name: input.name } : {}),
    ...(input.location ? { location: input.location } : {}),
    ...(input.useTrueSolarTime !== undefined && !input.timeUnknown ? { useTrueSolarTime: input.useTrueSolarTime } : {}),
    ...(input.autoDst !== undefined ? { autoDst: input.autoDst } : {}),
    ...(input.ziHourMode ? { ziHourMode: input.ziHourMode } : {}),
    from: { ...day, hour: 0, minute: 0 },
    to: { ...day, hour: 23, minute: 59 },
    precision: 'hour',
  };
}
