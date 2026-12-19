import { Lunar, LunarYear } from 'lunar-typescript';
import { isEn } from './lang';
import { LUNAR_MONTH_EN } from './en/terms';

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
