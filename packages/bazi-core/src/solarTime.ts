import { formatUtcOffset, hasTimeZone, wallToUtc, zoneOffsetAt } from './timezone';
import { locationNameEn } from './cities';
import { L } from './lang';
import type { BirthLocation, TimeCorrection } from './types';

/** 一个与时区无关的"钟表时间"，内部用 UTC 毫秒表示，只取年月日时分 */
export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

const MS_MIN = 60_000;
const BEIJING = 480;

export function toMs(t: WallTime): number {
  return Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute);
}

export function fromMs(ms: number): WallTime {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatWallTime(t: WallTime): string {
  return `${t.year}-${pad(t.month)}-${pad(t.day)} ${pad(t.hour)}:${pad(t.minute)}`;
}

/**
 * 中国 1986–1991 年夏令时（钟表拨快 1 小时）区间，钟表时间 [start, end)。
 * 数据来自 IANA tz 数据库 Asia/Shanghai：4 月第 2 个周日（>=11 日）02:00 开始，
 * 9 月 >=11 日的周日 02:00 结束（1986 年为 5 月 4 日开始）。
 * 国内只认这一段：tz 库里 1919、1940 年代的夏令时只在上海等部分地区实行，全国套用反而出错。
 */
const CHINA_DST: { year: number; start: [number, number]; end: [number, number] }[] = [
  { year: 1986, start: [5, 4], end: [9, 14] },
  { year: 1987, start: [4, 12], end: [9, 13] },
  { year: 1988, start: [4, 17], end: [9, 11] },
  { year: 1989, start: [4, 16], end: [9, 17] },
  { year: 1990, start: [4, 15], end: [9, 16] },
  { year: 1991, start: [4, 14], end: [9, 15] },
];

export function isChinaDst(t: WallTime): boolean {
  const rule = CHINA_DST.find((r) => r.year === t.year);
  if (!rule) return false;
  const ms = toMs(t);
  const start = Date.UTC(t.year, rule.start[0] - 1, rule.start[1], 2, 0);
  const end = Date.UTC(t.year, rule.end[0] - 1, rule.end[1], 2, 0);
  return ms >= start && ms < end;
}

/** 均时差（分钟），NOAA / Spencer 近似公式，误差 < 1 分钟 */
export function equationOfTime(t: WallTime): number {
  const startOfYear = Date.UTC(t.year, 0, 1);
  const dayOfYear = Math.floor((toMs(t) - startOfYear) / 86_400_000) + 1;
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (t.hour - 12) / 24);
  return (
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g))
  );
}

// ───────────────────────── 出生地用的时间制度 ─────────────────────────

/**
 * 出生地钟表所用的时间：
 *  - china：北京时间（UTC+8），只处理 1986–1991 年夏令时
 *  - zone：IANA 时区（港澳台与海外），夏令时、历史时区变更按 tz 数据自动处理
 *  - fixed：自定义地点，用户给出的 UTC 偏移 + 是否夏令时
 */
export type TimeSystem =
  | { kind: 'china' }
  | { kind: 'zone'; zone: string }
  | { kind: 'fixed'; offset: number; dst: boolean; estimated?: boolean };

const LEGACY_ZONES: [string, string][] = [
  ['台湾', 'Asia/Taipei'],
  ['香港', 'Asia/Hong_Kong'],
  ['澳门', 'Asia/Macau'],
];

export function timeSystemOf(location?: BirthLocation): TimeSystem {
  if (!location) return { kind: 'china' };
  if (typeof location.utcOffset === 'number') return { kind: 'fixed', offset: location.utcOffset, dst: !!location.dst };
  const zone = location.timeZone ?? LEGACY_ZONES.find(([p]) => location.name.startsWith(p))?.[1];
  if (!zone || zone === 'Asia/Shanghai' || zone === 'Asia/Urumqi') return { kind: 'china' };
  // 时区数据里没有这个时区（理论上不会出现）：不要当成北京时间，按经度估算标准时区
  if (!hasTimeZone(zone)) return { kind: 'fixed', offset: Math.round(location.longitude / 15) * 60, dst: false, estimated: true };
  return { kind: 'zone', zone };
}

export interface ClockInstant {
  /** 出生时刻（UTC 毫秒） */
  utcMs: number;
  /** 出生时钟表所用的总偏移（分钟，含夏令时） */
  offset: number;
  /** 当时的标准偏移（分钟） */
  std: number;
  /** 钟表时间处于夏令时，且已按夏令时换算 */
  dstApplied: boolean;
  /** 当地尚未采用标准时区（LMT），钟表时间按出生地平太阳时理解 */
  lmt: boolean;
  gap: boolean;
  ambiguous: boolean;
}

/** 当地钟表时间 → 出生时刻 */
export function clockToInstant(clock: WallTime, sys: TimeSystem, autoDst: boolean, longitude?: number): ClockInstant {
  const wall = toMs(clock);
  if (sys.kind === 'china') {
    const dst = autoDst && isChinaDst(clock);
    const offset = BEIJING + (dst ? 60 : 0);
    return { utcMs: wall - offset * MS_MIN, offset, std: BEIJING, dstApplied: dst, lmt: false, gap: false, ambiguous: false };
  }
  if (sys.kind === 'fixed') {
    const offset = sys.offset + (sys.dst ? 60 : 0);
    return { utcMs: wall - offset * MS_MIN, offset, std: sys.offset, dstApplied: sys.dst, lmt: false, gap: false, ambiguous: false };
  }
  const r = wallToUtc(sys.zone, wall)!;
  if (r.period.lmt && typeof longitude === 'number') {
    // 当地还没有标准时区：钟表时间就是当地平太阳时
    const offset = Math.round(longitude * 4);
    return { utcMs: wall - offset * MS_MIN, offset, std: offset, dstApplied: false, lmt: true, gap: false, ambiguous: false };
  }
  const isDst = r.period.offset !== r.period.std;
  if (isDst && !autoDst) {
    // 用户声明填写的已是标准时间
    return { utcMs: wall - r.period.std * MS_MIN, offset: r.period.std, std: r.period.std, dstApplied: false, lmt: false, gap: false, ambiguous: false };
  }
  return { utcMs: r.utcMs, offset: r.period.offset, std: r.period.std, dstApplied: isDst, lmt: false, gap: r.gap, ambiguous: r.ambiguous };
}

/** 出生时刻 → 出生地钟表时间（用来把交节时刻换成当地时间给用户看） */
export function instantToClock(utcMs: number, sys: TimeSystem, autoDst: boolean): WallTime {
  if (sys.kind === 'china') {
    const bj = fromMs(utcMs + BEIJING * MS_MIN);
    return autoDst && isChinaDst(bj) ? fromMs(utcMs + (BEIJING + 60) * MS_MIN) : bj;
  }
  if (sys.kind === 'fixed') return fromMs(utcMs + (sys.offset + (sys.dst ? 60 : 0)) * MS_MIN);
  const p = zoneOffsetAt(sys.zone, utcMs)!;
  return fromMs(utcMs + (autoDst ? p.offset : p.std) * MS_MIN);
}

export function beijingOf(utcMs: number): WallTime {
  return fromMs(utcMs + BEIJING * MS_MIN);
}

// ───────────────────────── 排盘时间 ─────────────────────────

export interface CorrectionOptions {
  location?: BirthLocation;
  useTrueSolarTime: boolean;
  autoDst: boolean;
}

export interface ResolvedBirthTime {
  /** 排盘用的当地时间（真太阳时，或不校正时的当地标准时间）：定日柱、时柱 */
  local: WallTime;
  /** 出生时刻对应的北京时间：定年柱、月柱（与节气比较）和起运 */
  beijing: WallTime;
  instant: ClockInstant;
  system: TimeSystem;
  info: TimeCorrection;
}

/**
 * 把用户填写的出生地钟表时间换算成排盘时间：
 *   1. 按出生地时区（含历史夏令时）换成出生时刻
 *   2. 年柱、月柱：出生时刻对应的北京时间，与节气时刻（北京时间）直接比较——交节是同一个天文时刻
 *   3. 日柱、时柱：出生地真太阳时 = 世界时 + 经度×4 分钟 + 均时差（不开真太阳时则用当地标准时间）
 * 国内出生：第 3 步等价于 北京时间 + (经度 − 120°)×4 分钟 + 均时差，与旧版完全一致。
 */
export function resolveBirthTime(clock: WallTime, opts: CorrectionOptions): ResolvedBirthTime {
  const notes: string[] = [];
  const noteKinds: string[] = [];
  const note = (kind: string, zh: string, en: string) => {
    notes.push(L(zh, en));
    noteKinds.push(kind);
  };
  const loc = opts.location;
  const system = timeSystemOf(loc);
  const instant = clockToInstant(clock, system, opts.autoDst, loc?.longitude);
  const foreign = system.kind !== 'china';

  if (instant.dstApplied) {
    if (system.kind === 'china')
      note('dst', `${clock.year} 年该日期处于夏令时，钟表时间已减去 1 小时`, `China observed daylight saving time on this date in ${clock.year}; 1 hour has been subtracted from the clock time`);
    else if (system.kind === 'fixed') note('dst', '出生时当地实行夏令时，钟表时间已减去 1 小时', 'Daylight saving time was in effect at birth; 1 hour has been subtracted from the clock time');
    else
      note(
        'dst',
        `出生时当地正实行夏令时（${formatUtcOffset(instant.offset)}），已按标准时间 ${formatUtcOffset(instant.std)} 换算`,
        `Daylight saving time (${formatUtcOffset(instant.offset)}) was in effect at birth; converted using standard time ${formatUtcOffset(instant.std)}`,
      );
  }
  if (system.kind === 'fixed' && system.estimated)
    note(
      'zoneEstimated',
      `未能识别出生地时区，按经度估算为 ${formatUtcOffset(system.offset)}（未考虑夏令时），如有出入请改用自定义地点`,
      `The birthplace time zone was not recognized; estimated as ${formatUtcOffset(system.offset)} from the longitude (without daylight saving time). Use a custom place if this is wrong`,
    );
  if (instant.lmt)
    note('lmt', '出生年代当地尚未采用标准时区，钟表时间按出生地的地方时理解', 'Standard time zones had not yet been adopted there; the clock time is read as local mean time at the birthplace');
  if (instant.gap)
    note('gap', '该钟表时间正好在当地夏令时开始时被跳过的一小时内，已按拨表前的时间理解', 'This clock time falls in the hour skipped when daylight saving time began; it is read as the time before the clocks changed');
  if (instant.ambiguous)
    note('ambiguous', '该钟表时间在当地夏令时结束时出现了两次，已按先出现的那次（夏令时）理解', 'This clock time occurred twice when daylight saving time ended; the first occurrence (daylight time) is used');

  const bj = beijingOf(instant.utcMs);
  if (foreign && !instant.lmt)
    note(
      'beijing',
      `出生地时区 ${formatUtcOffset(instant.offset)}，出生时刻相当于北京时间 ${formatWallTime(bj)}`,
      `Birthplace time zone ${formatUtcOffset(instant.offset)}; the moment of birth equals ${formatWallTime(bj)} Beijing time`,
    );

  let localMs: number;
  let trueSolarApplied = false;
  if (opts.useTrueSolarTime && loc) {
    // 均时差按当地标准时间的日期时刻取值（与旧版一致；换成平太阳时日期差别不到 1 秒）
    const eot = equationOfTime(fromMs(instant.utcMs + instant.std * MS_MIN));
    const lngMin = loc.longitude * 4 - instant.std;
    const delta = lngMin + eot;
    localMs = instant.utcMs + (instant.std + Math.round(delta)) * MS_MIN;
    trueSolarApplied = true;
    const rounded = Math.round(delta);
    const dir = rounded >= 0 ? '快' : '慢';
    const abs = Math.abs(rounded);
    const amount = abs >= 60 ? `${Math.floor(abs / 60)} 小时${abs % 60 ? ` ${abs % 60} 分钟` : ''}` : `${abs} 分钟`;
    const amountEn = abs >= 60 ? `${Math.floor(abs / 60)} h${abs % 60 ? ` ${abs % 60} min` : ''}` : `${abs} min`;
    const dirEn = rounded >= 0 ? 'ahead of' : 'behind';
    const lngText = `${loc.longitude >= 0 ? '东经' : '西经'} ${Math.abs(loc.longitude).toFixed(1)}°`;
    const lngTextEn = `${Math.abs(loc.longitude).toFixed(1)}°${loc.longitude >= 0 ? 'E' : 'W'}`;
    const placeEn = locationNameEn(loc);
    if (system.kind === 'china') {
      note(
        'solar',
        `出生地${loc.name}（${lngText}）：经度修正 ${fmtSigned(lngMin)} 分钟，均时差 ${fmtSigned(eot)} 分钟，` + `真太阳时比北京时间${dir} ${amount}`,
        `Birthplace ${placeEn} (${lngTextEn}): longitude correction ${fmtSigned(lngMin)} min, equation of time ${fmtSigned(eot)} min; ` +
          `true solar time is ${amountEn} ${dirEn} Beijing time`,
      );
    } else {
      note(
        'solar',
        `出生地${loc.name}（${lngText}）：真太阳时比当地标准时间${dir} ${amount}` + `（经度修正 ${fmtSigned(lngMin)} 分钟，均时差 ${fmtSigned(eot)} 分钟）`,
        `Birthplace ${placeEn} (${lngTextEn}): true solar time is ${amountEn} ${dirEn} local standard time` +
          ` (longitude correction ${fmtSigned(lngMin)} min, equation of time ${fmtSigned(eot)} min)`,
      );
    }
  } else {
    localMs = instant.utcMs + instant.std * MS_MIN;
    if (opts.useTrueSolarTime && !loc) note('noPlace', '未提供出生地，按北京时间排盘', 'No birthplace given; the chart uses Beijing time');
  }

  const local = fromMs(localMs);
  const zoneText =
    system.kind === 'china'
      ? `UTC+8${instant.dstApplied ? L('（夏令时 UTC+9）', ' (DST UTC+9)') : ''}`
      : instant.lmt
        ? L('当地平太阳时', 'Local mean time')
        : `${formatUtcOffset(instant.offset)}${instant.dstApplied ? L('（夏令时）', ' (DST)') : ''}`;
  return {
    local,
    beijing: bj,
    instant,
    system,
    info: {
      clockTime: formatWallTime(clock),
      usedTime: formatWallTime(local),
      dstApplied: instant.dstApplied,
      trueSolarApplied,
      offsetMinutes: Math.round((localMs - toMs(clock)) / MS_MIN),
      notes,
      noteKinds,
      zoneText,
      zone: { offset: instant.offset, std: instant.std, dst: instant.dstApplied, lmt: instant.lmt },
      beijingTime: formatWallTime(bj),
      foreign,
    },
  };
}

function fmtSigned(n: number): string {
  const r = Math.round(n * 10) / 10;
  return r >= 0 ? `+${r}` : `${r}`;
}
