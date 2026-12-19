/**
 * 支持的界面语言（联合国六种官方语言 + 繁體中文）。
 */
export type AppLocale = 'zh-Hans' | 'zh-Hant' | 'en' | 'fr' | 'es' | 'ru' | 'ar';
/** 用户设置：跟随系统，或指定一种语言 */
export type LocaleSetting = 'system' | AppLocale;
/** 有独立词典的语言（繁體由简体自动转换，没有单独词典） */
export type DictLocale = Exclude<AppLocale, 'zh-Hant'>;

export interface LocaleInfo {
  id: AppLocale;
  /** 该语言自己的写法，语言列表里显示 */
  native: string;
  /** 从右往左书写（阿拉伯语） */
  rtl: boolean;
  /** <html lang> 与日期等格式用的 BCP 47 标签 */
  tag: string;
}

export const LOCALES: LocaleInfo[] = [
  { id: 'zh-Hans', native: '简体中文', rtl: false, tag: 'zh-CN' },
  { id: 'zh-Hant', native: '繁體中文', rtl: false, tag: 'zh-TW' },
  { id: 'en', native: 'English', rtl: false, tag: 'en' },
  { id: 'fr', native: 'Français', rtl: false, tag: 'fr' },
  { id: 'es', native: 'Español', rtl: false, tag: 'es' },
  { id: 'ru', native: 'Русский', rtl: false, tag: 'ru' },
  { id: 'ar', native: 'العربية', rtl: true, tag: 'ar' },
];

export function localeInfo(id: AppLocale): LocaleInfo {
  return LOCALES.find((l) => l.id === id) ?? LOCALES[0];
}

/**
 * 系统语言（BCP 47，按偏好排序）→ 本应用语言。
 * 中文：带 Hant 或台港澳地区的用繁體，其余简体；其他不支持的语言用英语。
 */
export function matchLocale(tags: string[]): AppLocale {
  for (const raw of tags) {
    const tag = raw.replace('_', '-');
    const [lang, ...rest] = tag.split('-');
    const l = lang.toLowerCase();
    if (l === 'zh') {
      const sub = rest.map((x) => x.toLowerCase());
      return sub.includes('hant') || sub.some((x) => ['tw', 'hk', 'mo'].includes(x)) ? 'zh-Hant' : 'zh-Hans';
    }
    if (l === 'en' || l === 'fr' || l === 'es' || l === 'ru' || l === 'ar') return l;
  }
  return 'en';
}
