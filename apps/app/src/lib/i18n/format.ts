/**
 * 日期、时间的本地化写法（不依赖 Intl，手机与网页一致）。
 * 数字一律用阿拉伯数字（0-9），阿拉伯语界面也一样，便于对照命盘。
 */
import { formatUtcOffset } from '@mim/bazi-core';

import type { AppLocale } from './locales';

const MONTHS: Record<'en' | 'fr' | 'es' | 'ru' | 'ar', string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  // 俄语日期里月份用属格：3 мая
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
};
const MONTHS_RU_NOM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

const WEEKDAYS: Record<AppLocale, string[]> = {
  'zh-Hans': ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
  'zh-Hant': ['週日', '週一', '週二', '週三', '週四', '週五', '週六'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  fr: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
  es: ['dom.', 'lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.'],
  ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

const isZh = (l: AppLocale) => l === 'zh-Hans' || l === 'zh-Hant';

/** 公历日期：1995年5月3日 / May 3, 1995 / 3 mai 1995 / 3 de mayo de 1995 / 3 мая 1995 г. / 3 مايو 1995 */
export function formatDate(locale: AppLocale, year: number, month: number, day: number): string {
  if (isZh(locale)) return `${year}年${month}月${day}日`;
  const m = MONTHS[locale][month - 1];
  switch (locale) {
    case 'en':
      return `${m} ${day}, ${year}`;
    case 'es':
      return `${day} de ${m} de ${year}`;
    case 'ru':
      return `${day} ${m} ${year} г.`;
    default:
      return `${day} ${m} ${year}`;
  }
}

/** 月日：5月3日 / May 3 / 3 mai / 3 de mayo / 3 мая / 3 مايو */
export function formatMonthDay(locale: AppLocale, month: number, day: number): string {
  if (isZh(locale)) return `${month}月${day}日`;
  const m = MONTHS[locale][month - 1];
  if (locale === 'en') return `${m} ${day}`;
  if (locale === 'es') return `${day} de ${m}`;
  return `${day} ${m}`;
}

/** 年月：1995年5月 / May 1995 / mai 1995 / mayo de 1995 / май 1995 г. / مايو 1995 */
export function formatYearMonth(locale: AppLocale, year: number, month: number): string {
  if (isZh(locale)) return `${year}年${month}月`;
  if (locale === 'ru') return `${MONTHS_RU_NOM[month - 1]} ${year} г.`;
  const m = MONTHS[locale][month - 1];
  if (locale === 'en') return `${m} ${year}`;
  if (locale === 'es') return `${m} de ${year}`;
  return `${m} ${year}`;
}

/** 时刻：各语言统一 24 小时制 08:05 */
export function formatTime(_locale: AppLocale, hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** 星期（0 = 周日） */
export function formatWeekday(locale: AppLocale, weekday: number): string {
  return WEEKDAYS[locale][((weekday % 7) + 7) % 7];
}

const DST_WORD: Record<AppLocale, string> = {
  'zh-Hans': '夏令时',
  'zh-Hant': '夏令時',
  en: 'DST',
  fr: 'heure d’été',
  es: 'horario de verano',
  ru: 'летнее время',
  ar: 'التوقيت الصيفي',
};
const LMT_WORD: Record<AppLocale, string> = {
  'zh-Hans': '当地平太阳时',
  'zh-Hant': '當地平太陽時',
  en: 'Local mean solar time',
  fr: 'Temps solaire moyen local',
  es: 'Hora solar media local',
  ru: 'Местное среднее солнечное время',
  ar: 'التوقيت الشمسي المتوسط المحلي',
};

/** 出生时钟表的时区：UTC−4（夏令时）/ UTC−4 (DST) / 当地平太阳时 … */
export function formatZone(locale: AppLocale, zone: { offset: number; dst: boolean; lmt: boolean }): string {
  if (zone.lmt) return LMT_WORD[locale];
  const base = formatUtcOffset(zone.offset);
  if (!zone.dst) return base;
  return locale === 'zh-Hans' || locale === 'zh-Hant' ? `${base}（${DST_WORD[locale]}）` : `${base} (${DST_WORD[locale]})`;
}
