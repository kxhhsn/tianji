import { Lunar, LunarYear, Solar } from 'lunar-typescript';
import { isEn } from './lang';
import { LUNAR_MONTH_EN } from './en/terms';
import type { BaziChart, BirthInput } from './types';

/** 排盘用的当地时间（年月日时分） */
interface LocalTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/**
 * 出生时间算农历的哪一天，跟着「子时换日规则」走，和日柱保持一致：
 *  - 23 点换日（whole）：23:00 以后算第二天
 *  - 早晚子时（split，默认）：0 点才换日，23 点多仍算当天
 */
export function lunarOfBirth(t: LocalTime, ziHourMode: BirthInput['ziHourMode']): Lunar {
  if (ziHourMode !== 'whole' || t.hour !== 23) return Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar();
  const next = new Date(Date.UTC(t.year, t.month - 1, t.day + 1));
  return Solar.fromYmdHms(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), 0, t.minute, 0).getLunar();
}

/**
 * 命盘主人的农历生日。命盘顶部、称骨、紫微斗数、虚岁都从这里取，
 * 否则 23 点多出生的人会在不同页面看到两个农历生日。
 */
export function lunarBirthday(chart: Pick<BaziChart, 'solarText' | 'input'>): Lunar {
  // 'YYYY-MM-DD HH:mm'；时辰不详时只有日期，按中午
  const [year, month, day, hour = 12, minute = 0] = chart.solarText.split(/[- :]/).map(Number);
  return lunarOfBirth({ year, month, day, hour, minute }, chart.input.ziHourMode);
}

export interface LunarMonthInfo {
  /** 1-12 */
  month: number;
  isLeap: boolean;
  /** 29 或 30 */
  dayCount: number;
  /** 如 "正月" "闰二月"；英文内容时 "1st month" "Leap 2nd month" */
  label: string;
}

const MONTH_NAMES = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];

/** 某农历年的全部月份（含闰月，按顺序），供农历日期选择器限定大小月与闰月 */
export function getLunarYearMonths(year: number): LunarMonthInfo[] {
  return LunarYear.fromYear(year)
    .getMonthsInYear()
    .map((m) => {
      const month = Math.abs(m.getMonth());
      const isLeap = m.isLeap();
      const label = isEn() ? `${isLeap ? 'Leap ' : ''}${LUNAR_MONTH_EN[month - 1]}` : `${isLeap ? '闰' : ''}${MONTH_NAMES[month - 1]}月`;
      return { month, isLeap, dayCount: m.getDayCount(), label };
    });
}

/** 农历日期转公历；日期不存在时返回 null */
export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  isLeapMonth = false,
): { year: number; month: number; day: number } | null {
  try {
    const months = getLunarYearMonths(year);
    const m = months.find((x) => x.month === month && x.isLeap === isLeapMonth);
    if (!m || day < 1 || day > m.dayCount) return null;
    const s = Lunar.fromYmd(year, isLeapMonth ? -month : month, day).getSolar();
    return { year: s.getYear(), month: s.getMonth(), day: s.getDay() };
  } catch {
    return null;
  }
}

const DAY_ZH = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

/** 农历日的显示名：'初五' / 英文内容时 'Day 5' */
export function lunarDayLabel(day: number): string {
  return isEn() ? `Day ${day}` : (DAY_ZH[day - 1] ?? String(day));
}
