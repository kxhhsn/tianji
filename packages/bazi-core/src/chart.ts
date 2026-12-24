import { Lunar, LunarUtil, Solar, type EightChar } from 'lunar-typescript';
import {
  GAN_WUXING,
  GAN_YINYANG,
  ZHI_HIDDEN,
  ZHI_WUXING,
  ZHI_YINYANG,
  shiShenOf,
} from './constants';
import { computeFavorable, computeStrength, computeWuXing, type RawPillar } from './analysis';
import {
  beijingOf,
  formatWallTime,
  fromMs,
  instantToClock,
  resolveBirthTime,
  toMs,
  type ResolvedBirthTime,
  type WallTime,
} from './solarTime';
import { lunarOfBirth } from './lunarCalendar';
import { computeShenSha } from './shensha';
import { changSheng, computeRelations } from './relations';
import { formatUtcOffset } from './timezone';
import { computeYun } from './yun';
import { buildReadings, DAY_MASTER_PROFILE } from './readings';
import { DAY_MASTER_PROFILE_EN } from './en/readings';
import { GAN_EN, JIE_QI_EN, WUXING_EN, XING_ZUO_EN, ZHI_EN, ganZhiEn, lunarMonthEn } from './en/terms';
import { L, isEn } from './lang';
import type { BaziChart, BirthInput, BirthMoment, ChartNotice, DiZhi, Pillar, PillarKey, TianGan } from './types';

const DISCLAIMER_ZH =
  '本结果依据传统八字命理规则自动推算，仅供文化娱乐与自我参考，不构成任何医疗、投资、婚恋等决策建议。命运掌握在自己手中。';
const DISCLAIMER_EN =
  'These results are calculated automatically from traditional BaZi rules, for cultural interest and self-reflection only. They are not medical, financial, relationship or any other decision-making advice. Your future is in your own hands.';
/** 免责声明（中文）；按当前内容语言取用 disclaimerText() */
export const DISCLAIMER = DISCLAIMER_ZH;
export const disclaimerText = (): string => L(DISCLAIMER_ZH, DISCLAIMER_EN);

/** 农历日期文字：'一九九五年五月十八' / '1995, 5th month, day 18' */
function lunarDateText(l: Lunar): string {
  if (!isEn()) return `${l.getYearInChinese()}年${l.getMonthInChinese()}月${l.getDayInChinese()}`;
  return `${l.getYear()}, ${lunarMonthEn(`${l.getMonthInChinese()}月`)}, day ${l.getDay()}`;
}

const LABELS: Record<PillarKey, Pillar['label']> = { year: '年柱', month: '月柱', day: '日柱', time: '时柱' };
const MS_MIN = 60_000;

/** 输入错误的种类：界面多语言时按 code 翻译，message 是简体中文原文 */
export type BirthErrorCode =
  | 'year' | 'month' | 'day' | 'hour' | 'minute' | 'longitude' | 'utcOffset'
  | 'lunarLeap' | 'lunarDate' | 'solarDate'
  | 'rangeOrder' | 'rangeTooLongHour' | 'rangeTooLongDay' | 'name';

export class BirthInputError extends Error {
  constructor(
    message: string,
    public readonly code: BirthErrorCode = 'day',
    public readonly params: Record<string, string | number> = {},
  ) {
    super(message);
  }
}

export function validateBirthInput(input: BirthInput) {
  const { year, month, day, hour, minute } = input;
  if (!Number.isInteger(year) || year < 1800 || year > 2100) throw new BirthInputError('年份需在 1800–2100 之间', 'year');
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new BirthInputError('月份无效', 'month');
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new BirthInputError('日期无效', 'day');
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new BirthInputError('小时需在 0–23 之间', 'hour');
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new BirthInputError('分钟需在 0–59 之间', 'minute');
  const loc = input.location;
  if (loc) {
    if (!Number.isFinite(loc.longitude) || loc.longitude < -180 || loc.longitude > 180) {
      throw new BirthInputError('出生地经度需在 -180° 到 180° 之间', 'longitude');
    }
    if (loc.utcOffset !== undefined && (!Number.isFinite(loc.utcOffset) || loc.utcOffset < -720 || loc.utcOffset > 840)) {
      throw new BirthInputError('时区需在 UTC−12 到 UTC+14 之间', 'utcOffset');
    }
  }
}

/** 把日期（公历或农历）统一成公历钟表时间 */
export function toSolarWallTime(
  input: Pick<BirthInput, 'calendar' | 'year' | 'month' | 'day' | 'isLeapMonth' | 'hour' | 'minute'>,
): WallTime {
  if (input.calendar === 'lunar') {
    let lunar: Lunar;
    try {
      lunar = Lunar.fromYmdHms(input.year, input.isLeapMonth ? -input.month : input.month, input.day, input.hour, input.minute, 0);
    } catch {
      throw input.isLeapMonth
        ? new BirthInputError(`${input.year} 年没有闰${input.month}月或该日期不存在`, 'lunarLeap', { year: input.year, month: input.month })
        : new BirthInputError('农历日期不存在', 'lunarDate');
    }
    const s = lunar.getSolar();
    return { year: s.getYear(), month: s.getMonth(), day: s.getDay(), hour: input.hour, minute: input.minute };
  }
  // 校验公历日期是否存在（如 2 月 30 日）
  const d = new Date(Date.UTC(input.year, input.month - 1, input.day));
  if (d.getUTCMonth() !== input.month - 1) throw new BirthInputError('公历日期不存在', 'solarDate');
  return { year: input.year, month: input.month, day: input.day, hour: input.hour, minute: input.minute };
}

export interface ComputeOptions {
  /** 用于判断"当前大运"，默认当前时间 */
  now?: Date;
}

// ───────────────────────── 起柱 ─────────────────────────

export interface PillarContext {
  /** 出生时刻（北京时间）的八字：取年柱、月柱、胎元、起运 */
  ecB: EightChar;
  lunarB: Lunar;
  /** 出生地排盘时间的八字：取日柱、时柱 */
  ecL: EightChar;
  solarL: Solar;
  raw: RawPillar[];
}

export function sectOf(mode: BirthInput['ziHourMode']): 1 | 2 {
  return mode === 'whole' ? 1 : 2;
}

function eightChar(t: WallTime, sect: 1 | 2) {
  const solar = Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(sect);
  return { solar, lunar, ec };
}

/**
 * 年柱、月柱看出生时刻与「节」的先后——交节是同一个天文时刻，统一换成北京时间比较；
 * 日柱、时柱看出生地的当地时间（真太阳时）。国内出生两者只在交节前后一两个小时内可能不同。
 */
export function pillarContext(r: Pick<ResolvedBirthTime, 'local' | 'beijing'>, sect: 1 | 2, withHour: boolean): PillarContext {
  const b = eightChar(r.beijing, sect);
  const l = eightChar(r.local, sect);
  const raw: RawPillar[] = [
    { key: 'year', gan: b.ec.getYearGan() as TianGan, zhi: b.ec.getYearZhi() as DiZhi },
    { key: 'month', gan: b.ec.getMonthGan() as TianGan, zhi: b.ec.getMonthZhi() as DiZhi },
    { key: 'day', gan: l.ec.getDayGan() as TianGan, zhi: l.ec.getDayZhi() as DiZhi },
  ];
  if (withHour) raw.push({ key: 'time', gan: l.ec.getTimeGan() as TianGan, zhi: l.ec.getTimeZhi() as DiZhi });
  return { ecB: b.ec, lunarB: b.lunar, ecL: l.ec, solarL: l.solar, raw };
}

/** 命宫（与 lunar-typescript EightChar.getMingGong 同一算法：月支取节气月，时支取当地时间） */
function mingGongOf(yearGanIndex: number, monthZhi: string, timeZhi: string): string {
  const m = LunarUtil.MONTH_ZHI.indexOf(monthZhi);
  const t = LunarUtil.MONTH_ZHI.indexOf(timeZhi);
  let offset = m + t;
  offset = (offset >= 14 ? 26 : 14) - offset;
  let ganIndex = (yearGanIndex + 1) * 2 + offset;
  while (ganIndex > 10) ganIndex -= 10;
  return LunarUtil.GAN[ganIndex] + LunarUtil.MONTH_ZHI[offset];
}

/** 身宫（与 EightChar.getShenGong 同一算法） */
function shenGongOf(yearGanIndex: number, monthZhi: string, timeZhi: string): string {
  const m = LunarUtil.MONTH_ZHI.indexOf(monthZhi);
  const t = LunarUtil.ZHI.indexOf(timeZhi);
  let offset = m + t;
  if (offset > 12) offset -= 12;
  let ganIndex = (yearGanIndex + 1) * 2 + offset;
  while (ganIndex > 10) ganIndex -= 10;
  return LunarUtil.GAN[ganIndex] + LunarUtil.MONTH_ZHI[offset];
}

// ───────────────────────── 排盘 ─────────────────────────

export function resolveInputTime(input: BirthInput) {
  const clock = toSolarWallTime(input);
  const resolved = resolveBirthTime(clock, {
    location: input.location,
    // 时辰不详：真太阳时没有意义（日柱按日历日），只用出生时刻定年月柱
    useTrueSolarTime: input.timeUnknown ? false : (input.useTrueSolarTime ?? !!input.location),
    autoDst: input.autoDst ?? true,
  });
  return { clock, resolved };
}

export function computeChart(input: BirthInput, options: ComputeOptions = {}): BaziChart {
  validateBirthInput(input);
  const timeUnknown = !!input.timeUnknown;
  const { clock, resolved } = resolveInputTime(input);
  const sect = sectOf(input.ziHourMode);
  // 时辰不详：公历、农历、日柱都按出生地的日历日（当天中午），不受夏令时、时区换算影响；
  // 年月柱按 hour/minute 对应的出生时刻（只在交节当天有区别，由「模糊生辰」给出）
  const local = timeUnknown ? { ...clock, hour: 12, minute: 0 } : resolved.local;
  const ctx = pillarContext({ local, beijing: resolved.beijing }, sect, !timeUnknown);
  const { raw, ecB, lunarB, solarL } = ctx;
  const dayGan = raw[2].gan;

  const shenSha = computeShenSha(raw, LunarUtil.getXunKong(raw[2].gan + raw[2].zhi));

  const pillars = raw.map((p): Pillar => {
    const gz = p.gan + p.zhi;
    return {
      key: p.key,
      label: LABELS[p.key],
      ganZhi: gz,
      gan: p.gan,
      zhi: p.zhi,
      ganWuXing: GAN_WUXING[p.gan],
      zhiWuXing: ZHI_WUXING[p.zhi],
      ganYinYang: GAN_YINYANG[p.gan],
      zhiYinYang: ZHI_YINYANG[p.zhi],
      ganShiShen: p.key === 'day' ? '日主' : shiShenOf(dayGan, p.gan),
      hiddenGans: ZHI_HIDDEN[p.zhi].map((h) => ({
        gan: h.gan,
        wuXing: GAN_WUXING[h.gan],
        shiShen: shiShenOf(dayGan, h.gan),
      })),
      naYin: LunarUtil.NAYIN[gz] ?? '',
      diShi: changSheng(dayGan, p.zhi),
      ziZuo: changSheng(p.gan, p.zhi),
      xunKong: LunarUtil.getXunKong(gz),
      shenSha: shenSha[p.key],
    };
  }) as BaziChart['pillars'];

  const wuXing = computeWuXing(raw);
  const strength = computeStrength(raw);
  const favorable = computeFavorable(raw, strength, wuXing);
  const now = options.now ?? new Date();
  const estimate = timeUnknown ? unknownHourYunBasis(input, clock, ecB, sect) : undefined;
  const yun = computeYun(estimate?.ec ?? ecB, dayGan, { yearZhi: raw[0].zhi, dayZhi: raw[2].zhi }, input.gender, favorable, now.getFullYear());
  if (estimate) {
    yun.startDesc += estimate.noon
      ? L('（时辰不详，按当天中午估算）', ' (birth hour unknown; estimated from noon)')
      : L(`（时辰不详，按当天 ${wallHm(clock)} 估算）`, ` (birth hour unknown; estimated from ${wallHm(clock)})`);
  }

  const profile = L(DAY_MASTER_PROFILE, DAY_MASTER_PROFILE_EN)[dayGan];
  const lunarDate = lunarDateText(lunarOfBirth(local, input.ziHourMode));
  const timeZhi = raw[3]?.zhi;
  const yearGanIndex = lunarB.getYearGanIndexExact();

  const chart: BaziChart = {
    version: 1,
    input,
    solarText: timeUnknown ? resolved.info.clockTime.slice(0, 10) : resolved.info.usedTime,
    lunarText: timeUnknown
      ? L(`${lunarDate} 时辰不详`, `${lunarDate} · hour unknown`)
      : L(`${lunarDate} ${timeZhi}时`, `${lunarDate} · ${ZHI_EN[timeZhi!]} hour`),
    shengXiao: lunarB.getYearShengXiaoExact(),
    xingZuo: L(`${solarL.getXingZuo()}座`, XING_ZUO_EN[`${solarL.getXingZuo()}座`] ?? `${solarL.getXingZuo()}座`),
    timeCorrection: timeUnknown ? timeUnknownCorrection(resolved) : resolved.info,
    timeUnknown,
    pillars,
    dayMaster: {
      gan: dayGan,
      wuXing: GAN_WUXING[dayGan],
      yinYang: GAN_YINYANG[dayGan],
      title: L(`${dayGan}${GAN_WUXING[dayGan]} · ${profile.image}`, `${GAN_EN[dayGan]} ${WUXING_EN[GAN_WUXING[dayGan]]} · ${profile.image}`),
      description: profile.nature,
    },
    taiYuan: ecB.getTaiYuan(),
    mingGong: timeZhi ? mingGongOf(yearGanIndex, raw[1].zhi, timeZhi) : '',
    shenGong: timeZhi ? shenGongOf(yearGanIndex, raw[1].zhi, timeZhi) : '',
    relations: computeRelations(raw),
    wuXing,
    strength,
    favorable,
    readings: [],
    yun,
    notices: computeNotices(input, clock, resolved, sect),
    disclaimer: disclaimerText(),
  };
  chart.readings = buildReadings(chart);
  return chart;
}

/**
 * 时辰不详时，起运从哪一刻算：当天中午（不看 hour/minute，否则同一天会差出几个月）。
 * 例外是交节当天由「模糊生辰」拆出来的候选：中午和所选时段分在交节两侧时，中午的年月柱都不对，改用所选时刻。
 */
function unknownHourYunBasis(input: BirthInput, clock: WallTime, ecB: EightChar, sect: 1 | 2): { ec: EightChar; noon: boolean } {
  const atNoon = resolveBirthTime({ ...clock, hour: 12, minute: 0 }, { location: input.location, useTrueSolarTime: false, autoDst: input.autoDst ?? true });
  const ec = eightChar(atNoon.beijing, sect).ec;
  const sameMonth = ec.getYear() === ecB.getYear() && ec.getMonth() === ecB.getMonth();
  return sameMonth ? { ec, noon: true } : { ec: ecB, noon: false };
}

/** 时辰不详时，时间校正只保留时区相关说明（真太阳时、夏令时对三柱没有意义） */
function timeUnknownCorrection(r: ResolvedBirthTime): BaziChart['timeCorrection'] {
  const info = r.info;
  return {
    ...info,
    clockTime: info.clockTime.slice(0, 10),
    usedTime: info.clockTime.slice(0, 10),
    dstApplied: false,
    trueSolarApplied: false,
    offsetMinutes: 0,
    // 时辰不详时谈不上是否夏令时，显示标准时区
    zone: { ...info.zone, offset: info.zone.std, dst: false },
    zoneText: info.zone.lmt ? info.zoneText : formatUtcOffset(info.zone.std),
    ...keepNotes(info, (kind) => !['dst', 'beijing', 'gap', 'ambiguous'].includes(kind)),
  };
}

/** 按种类筛选说明，notes 与 noteKinds 保持一一对应 */
function keepNotes(info: ResolvedBirthTime['info'], keep: (kind: string) => boolean): { notes: string[]; noteKinds: string[] } {
  const idx = info.notes.map((_, i) => i).filter((i) => keep(info.noteKinds?.[i] ?? ''));
  return { notes: idx.map((i) => info.notes[i]), noteKinds: idx.map((i) => info.noteKinds?.[i] ?? '') };
}

// ───────────────────────── 排盘提醒 ─────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');
const wallHm = (t: WallTime) => `${pad(t.hour)}:${pad(t.minute)}`;

function momentOf(t: WallTime): BirthMoment {
  return { calendar: 'solar', year: t.year, month: t.month, day: t.day, hour: t.hour, minute: t.minute };
}

function dayMoment(t: WallTime, end: boolean): BirthMoment {
  return { calendar: 'solar', year: t.year, month: t.month, day: t.day, hour: end ? 23 : 0, minute: end ? 59 : 0 };
}

export interface JieMoment {
  name: string;
  utcMs: number;
}

function jieToUtc(j: { getName(): string; getSolar(): Solar }): JieMoment {
  const s = j.getSolar();
  return {
    name: j.getName(),
    utcMs: Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 480 * MS_MIN,
  };
}

/** 某时刻前后最近的「节」（定月份的 12 个节气） */
export function nearestJie(utcMs: number): { prev: JieMoment; next: JieMoment } {
  const bj = beijingOf(utcMs);
  const lunar = Solar.fromYmdHms(bj.year, bj.month, bj.day, bj.hour, bj.minute, 0).getLunar();
  return { prev: jieToUtc(lunar.getPrevJie()), next: jieToUtc(lunar.getNextJie()) };
}

/** 某时刻的年柱 + 月柱，如 "甲辰年 丙寅月" */
function yearMonthAt(utcMs: number): string {
  const bj = beijingOf(utcMs);
  const ec = Solar.fromYmdHms(bj.year, bj.month, bj.day, bj.hour, bj.minute, 0).getLunar().getEightChar();
  return L(`${ec.getYear()}年 ${ec.getMonth()}月`, `${ganZhiEn(ec.getYear())} year, ${ganZhiEn(ec.getMonth())} month`);
}

function computeNotices(input: BirthInput, clock: WallTime, r: ResolvedBirthTime, sect: 1 | 2): ChartNotice[] {
  const notices: ChartNotice[] = [];
  const autoDst = input.autoDst ?? true;
  const hm = wallHm;

  if (input.timeUnknown) {
    notices.push({
      kind: 'timeUnknown',
      text: L(
        '不知道出生时辰，这里按年、月、日三柱（六字）排盘。时柱、命宫、身宫、称骨和紫微斗数需要时辰，暂时看不了；' +
          '大运起运时间按中午估算，可能差几个月。想知道自己更像哪个时辰，可以对比当天 12 个时辰的命盘。',
        'Birth hour unknown, so this chart uses only the year, month and day pillars (three pillars). The hour pillar, Life and Body Palaces, Bone Weight and Zi Wei need the birth hour and are unavailable for now; ' +
          'the start of the luck periods is estimated from noon and may be off by a few months. To see which hour fits you best, compare the charts for all 12 two-hour periods of that day.',
      ),
      range: { from: dayMoment(clock, false), to: dayMoment(clock, true), precision: 'hour' },
    });
    // 出生当天（当地 00:00–23:59）有没有交节
    const opts = { location: input.location, useTrueSolarTime: false, autoDst };
    const start = resolveBirthTime({ ...clock, hour: 0, minute: 0 }, opts).instant.utcMs;
    const end = resolveBirthTime({ ...clock, hour: 23, minute: 59 }, opts).instant.utcMs;
    const { prev } = nearestJie(end);
    if (prev.utcMs > start) {
      const at = instantToClock(prev.utcMs, r.system, autoDst);
      notices.push({
        kind: 'jieQiDay',
        text: L(
          `你出生那天 ${hm(at)}（当地时间）交「${prev.name}」，年月柱以这一刻为界：` +
            `之前出生是 ${yearMonthAt(prev.utcMs - MS_MIN)}，之后出生是 ${yearMonthAt(prev.utcMs + MS_MIN)}。` +
            `现在按 ${hm(clock)} 排的是 ${yearMonthAt(r.instant.utcMs)}，建议对比两种可能。`,
          `On the day you were born, the solar term "${JIE_QI_EN[prev.name] ?? prev.name}" began at ${hm(at)} local time, and the year and month pillars change at that moment: ` +
            `before it you'd have ${yearMonthAt(prev.utcMs - MS_MIN)}; after it, ${yearMonthAt(prev.utcMs + MS_MIN)}. ` +
            `The chart uses ${hm(clock)}, which gives ${yearMonthAt(r.instant.utcMs)}. It's worth comparing both.`,
        ),
        range: { from: dayMoment(clock, false), to: dayMoment(clock, true), precision: 'day' },
      });
    }
    return notices;
  }

  const around = {
    from: momentOf(fromMs(toMs(clock) - 60 * MS_MIN)),
    to: momentOf(fromMs(toMs(clock) + 60 * MS_MIN)),
    precision: 'hour' as const,
  };

  // 临近交节（30 分钟内）：年柱/月柱对出生时间非常敏感
  const { prev, next } = nearestJie(r.instant.utcMs);
  const near = [prev, next].find((j) => Math.abs(j.utcMs - r.instant.utcMs) <= 30 * MS_MIN);
  if (near) {
    const at = instantToClock(near.utcMs, r.system, autoDst);
    const mins = Math.round(Math.abs(near.utcMs - r.instant.utcMs) / MS_MIN);
    notices.push({
      kind: 'nearJieQi',
      text: L(
        `出生时间离「${near.name}」交节（当地时间 ${at.month}月${at.day}日 ${hm(at)}）只差 ${mins} 分钟：` +
          `早一点是 ${yearMonthAt(near.utcMs - MS_MIN)}，晚一点是 ${yearMonthAt(near.utcMs + MS_MIN)}。` +
          '如果出生时间不是很准，建议对比两种可能。',
        `Your birth time is only ${mins} min from the start of the solar term "${JIE_QI_EN[near.name] ?? near.name}" (${at.year}-${pad(at.month)}-${pad(at.day)} ${hm(at)} local time): ` +
          `a little earlier gives ${yearMonthAt(near.utcMs - MS_MIN)}, a little later ${yearMonthAt(near.utcMs + MS_MIN)}. ` +
          'If your birth time isn\'t exact, compare both.',
      ),
      range: around,
    });
  }

  // 临近时辰交界（10 分钟内）：时柱可能不同
  const t = r.local;
  const minuteOfDay = t.hour * 60 + t.minute;
  const boundary = Math.round((minuteOfDay - 60) / 120) * 120 + 60; // 最近的奇数整点
  const diff = minuteOfDay - boundary; // 负数：还没到交界
  if (Math.abs(diff) <= 10) {
    const zhiAt = (shift: number) => {
      const x = fromMs(toMs(t) + shift * MS_MIN);
      const ec = Solar.fromYmdHms(x.year, x.month, x.day, x.hour, x.minute, 0).getLunar().getEightChar();
      ec.setSect(sect);
      return ec.getTimeZhi();
    };
    const before = zhiAt(-diff - 1);
    const after = zhiAt(-diff);
    if (before !== after) {
      const b = ((boundary % 1440) + 1440) % 1440;
      const dayToo = sect === 1 && b === 23 * 60 ? L('（按 23 点换日的规则，日柱也会跟着变）', ' (with the day changing at 23:00, the day pillar changes too)') : '';
      notices.push({
        kind: 'nearShiChen',
        text: L(
          `排盘时间 ${hm(t)}${r.info.trueSolarApplied ? '（真太阳时）' : ''}离时辰交界 ${pad(Math.floor(b / 60))}:00 只差 ${Math.abs(diff)} 分钟：` +
            `早一点是${before}时，晚一点是${after}时${dayToo}。如果出生时间不是很准，建议对比两种时辰。`,
          `The chart time ${hm(t)}${r.info.trueSolarApplied ? ' (true solar time)' : ''} is only ${Math.abs(diff)} min from the hour boundary at ${pad(Math.floor(b / 60))}:00: ` +
            `a little earlier is the ${ZHI_EN[before as DiZhi]} hour, a little later the ${ZHI_EN[after as DiZhi]} hour${dayToo}. If your birth time isn't exact, compare both hours.`,
        ),
        range: around,
      });
    }
  }

  // 早晚子时规则下，午夜 0 点换日：离 0 点 10 分钟内日柱很敏感
  const toMidnight = minuteOfDay <= 720 ? minuteOfDay : minuteOfDay - 1440; // 负数：还没到 0 点
  if (sect === 2 && Math.abs(toMidnight) <= 10) {
    const dayAt = (shift: number) => {
      const x = fromMs(toMs(t) + shift * MS_MIN);
      const ec = Solar.fromYmdHms(x.year, x.month, x.day, x.hour, x.minute, 0).getLunar().getEightChar();
      ec.setSect(sect);
      return ec.getDay();
    };
    const before = dayAt(-toMidnight - 1);
    const after = dayAt(-toMidnight);
    notices.push({
      kind: 'nearShiChen',
      text: L(
        `排盘时间 ${hm(t)}${r.info.trueSolarApplied ? '（真太阳时）' : ''}离午夜 0 点换日只差 ${Math.abs(toMidnight)} 分钟：` +
          `早一点日柱是 ${before}，晚一点是 ${after}，日主可能完全不同。如果出生时间不是很准，建议对比两种可能。`,
        `The chart time ${hm(t)}${r.info.trueSolarApplied ? ' (true solar time)' : ''} is only ${Math.abs(toMidnight)} min from midnight, when the day changes: ` +
          `a little earlier the day pillar is ${ganZhiEn(before)}, a little later ${ganZhiEn(after)}, which can mean a completely different Day Master. If your birth time isn't exact, compare both.`,
      ),
      range: around,
    });
  }
  return notices;
}

// ───────────────────────── 子时规则 ─────────────────────────

export interface ZiHourInfo {
  /** 校正后（夏令时、真太阳时）是否落在 23:00–23:59 晚子时，只有这时子时规则才会影响日柱 */
  ambiguous: boolean;
  /** 排盘实际使用的时间 'YYYY-MM-DD HH:mm'（时辰不详时为 'YYYY-MM-DD'） */
  usedTime: string;
  /** 两种规则下的日柱（仅 ambiguous 时有值） */
  splitDayGanZhi?: string;
  wholeDayGanZhi?: string;
}

/**
 * 判断子时规则是否需要用户选择。输入不完整或无效时返回 null。
 * 表单据此只在晚子时出生时显示「子时换日规则」，并展示两种规则各自的日柱。
 */
export function getZiHourInfo(input: BirthInput): ZiHourInfo | null {
  try {
    validateBirthInput(input);
    if (input.timeUnknown) return { ambiguous: false, usedTime: formatWallTime(toSolarWallTime(input)).slice(0, 10) };
    const { resolved } = resolveInputTime(input);
    if (resolved.local.hour !== 23) return { ambiguous: false, usedTime: resolved.info.usedTime };
    const day = (sect: 1 | 2) => {
      const p = pillarContext(resolved, sect, true).raw[2];
      return p.gan + p.zhi;
    };
    return { ambiguous: true, usedTime: resolved.info.usedTime, splitDayGanZhi: day(2), wholeDayGanZhi: day(1) };
  } catch {
    return null;
  }
}
