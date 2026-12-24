/**
 * 多语言入口（界面 7 种语言：简体、繁體、英、法、西、俄、阿）。
 *
 * - 界面文字：`const t = useT(); t('chart.title')`，词典在 src/locales/*.ts，
 *   lib 自己的文字在 ./strings.ts。占位符 {name}：`t('fuzzy.count', { n: 3 })`。
 * - 繁體中文没有单独词典：简体文字经 toHant() 自动转换（OpenCC 词表），命理解读等核心库文字也一样。
 *   核心库返回的中文（解读、提醒、术语）显示时用 `useTc()` 包一下，或直接用本目录的 <Text>（自动转换）。
 * - 命理解读正文（核心库生成）：中文界面为中文；其他语言一律用英文内容（核心库的英文模式，见 ContentLang）。
 *   语言切换时 setContentLang() 同步更新；lib/bazi.ts 的 hooks 按 useContentLang() 重新计算。
 *   术语标识（天干、十神、神煞名……）在数据里始终是中文，显示时用 f.term() / f.termWith() 取译名。
 * - 阿拉伯语从右往左：切换时 setLocale() 会调用 I18nManager.forceRTL 并重载应用（原生端），网页端改 <html dir>。
 *
 * 注意（React Compiler）：useT()/useTc() 在语言变化时返回新的函数，依赖它们的 memo 会自动更新。
 */
import { getLunarYearMonths, lunarDayLabel, setContentLang, toHant, withContentLang, type BirthInput, type ContentLang } from '@mim/bazi-core';
import { reloadAppAsync } from 'expo';
import { getLocales } from 'expo-localization';
import { useCallback, useEffect, useMemo } from 'react';
import { I18nManager, Platform } from 'react-native';

import ar from '@/locales/ar';
import en from '@/locales/en';
import es from '@/locales/es';
import fr from '@/locales/fr';
import ru from '@/locales/ru';
import zhHans, { type UiKey } from '@/locales/zh-Hans';
import { useLocaleHydrated, useLocaleStore } from '@/store/locale';

import { formatDate, formatMonthDay, formatTime, formatWeekday, formatYearMonth, formatZone } from './format';
import { localeInfo, LOCALES, matchLocale, type AppLocale, type DictLocale, type LocaleInfo, type LocaleSetting } from './locales';
import { LIB_STRINGS, type LibKey } from './strings';
import { brightnessLabel, mutagenLabel, shiChenLabel, starLabel, termBilingual, termLabel, termWithLabel } from './terms';

export { LOCALES, localeInfo, matchLocale };
export type { AppLocale, LocaleSetting, LocaleInfo, DictLocale };
export { formatDate, formatMonthDay, formatYearMonth, formatTime, formatWeekday, formatZone, shiChenLabel, termBilingual, termLabel, termWithLabel };

export type TKey = UiKey | LibKey;
export type TParams = Record<string, string | number>;

const UI: Record<DictLocale, Record<UiKey, string>> = { 'zh-Hans': zhHans, en, fr, es, ru, ar };

// ───────────────────────── 当前语言 ─────────────────────────

/** 系统语言（每次调用实时读取，用户在系统里改了语言也能跟上） */
export function systemLocale(): AppLocale {
  try {
    return matchLocale(getLocales().map((l) => l.languageTag));
  } catch {
    return 'zh-Hans';
  }
}

export function resolveLocale(setting: LocaleSetting): AppLocale {
  return setting === 'system' ? systemLocale() : setting;
}

/** 当前界面语言（非 hook，lib 代码里用） */
export function currentLocale(): AppLocale {
  return resolveLocale(useLocaleStore.getState().setting);
}

/** 界面语言 → 命理内容语言：中文界面用中文，其他语言用英文 */
export function contentLangOf(locale: AppLocale): ContentLang {
  return locale === 'zh-Hans' || locale === 'zh-Hant' ? 'zh' : 'en';
}

// 核心库的全局内容语言与界面语言保持一致（store 变化时同步执行，早于界面重绘）
setContentLang(contentLangOf(currentLocale()));
useLocaleStore.subscribe((s) => setContentLang(contentLangOf(resolveLocale(s.setting))));

/** 当前命理内容语言（hook）：lib/bazi.ts 的计算按它缓存 */
export function useContentLang(): ContentLang {
  const setting = useLocaleStore((s) => s.setting);
  return contentLangOf(resolveLocale(setting));
}

export interface LocaleState {
  /** 用户设置（'system' = 跟随系统） */
  setting: LocaleSetting;
  /** 实际使用的语言 */
  locale: AppLocale;
  info: LocaleInfo;
  isRTL: boolean;
  /** 繁體中文：显示前要把简体文字转成繁体 */
  isHant: boolean;
  /** 中文界面（简/繁）：命理解读与界面同语言，不必再加译名 */
  isChinese: boolean;
  /** 命理内容语言：中文界面 'zh'，其他 'en' */
  contentLang: ContentLang;
  /** 切换语言；方向变化（进出阿拉伯语）时原生端会自动重载应用 */
  setLocale: (setting: LocaleSetting) => Promise<void>;
}

export function useLocale(): LocaleState {
  const setting = useLocaleStore((s) => s.setting);
  return useMemo(() => {
    const locale = resolveLocale(setting);
    const info = localeInfo(locale);
    return {
      setting,
      locale,
      info,
      isRTL: info.rtl,
      isHant: locale === 'zh-Hant',
      isChinese: locale === 'zh-Hans' || locale === 'zh-Hant',
      contentLang: contentLangOf(locale),
      setLocale,
    };
  }, [setting]);
}

/** 设置语言。返回前已持久化；需要改书写方向时，原生端会重载应用 */
export async function setLocale(setting: LocaleSetting): Promise<void> {
  useLocaleStore.getState().setSetting(setting);
  const locale = resolveLocale(setting);
  if (applyLocaleDirection(locale) === 'reload') await reloadForDirection(localeInfo(locale).rtl);
}

async function reloadForDirection(rtl: boolean) {
  const st = useLocaleStore.getState();
  // 15 秒内刚为同一个方向重载过、方向却还不对，说明设置没生效，不再重载（避免无限重启）。
  // 换到另一个方向不受限制：切到阿拉伯语后马上切回来，也要能重载
  if (st.directionReloadRtl === rtl && Date.now() - st.directionReloadAt < 15_000) return;
  st.markDirectionReload(rtl);
  // 给持久化一点时间写盘，再重载
  await new Promise((r) => setTimeout(r, 300));
  await reloadAppAsync('locale direction changed');
}

/**
 * 根布局调用一次：语言设置恢复后，让书写方向、<html lang/dir> 与语言一致
 * （例如用户上次选了阿拉伯语，或系统语言变了）。
 */
export function useLocaleSync(): void {
  const hydrated = useLocaleHydrated();
  const setting = useLocaleStore((s) => s.setting);
  useEffect(() => {
    if (!hydrated) return;
    const locale = resolveLocale(setting);
    if (applyLocaleDirection(locale) === 'reload') void reloadForDirection(localeInfo(locale).rtl);
  }, [hydrated, setting]);
}

/**
 * 让界面方向与语言一致。网页端改 <html dir/lang>；原生端如果方向不一致，
 * 设好 I18nManager 后返回 'reload'（RN 的方向只在启动时生效）。
 */
export function applyLocaleDirection(locale: AppLocale): 'ok' | 'reload' {
  const info = localeInfo(locale);
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = info.rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = info.tag;
    }
    return 'ok';
  }
  if (I18nManager.isRTL !== info.rtl) {
    I18nManager.allowRTL(info.rtl);
    I18nManager.forceRTL(info.rtl);
    return 'reload';
  }
  return 'ok';
}

// ───────────────────────── 翻译 ─────────────────────────

function lookup(locale: AppLocale, key: TKey): string {
  const base: DictLocale = locale === 'zh-Hant' ? 'zh-Hans' : locale;
  const ui = UI[base] as Record<string, string>;
  const lib = LIB_STRINGS[base] as Record<string, string>;
  return ui[key] ?? lib[key] ?? (UI.en as Record<string, string>)[key] ?? (LIB_STRINGS.en as Record<string, string>)[key] ?? (zhHans as Record<string, string>)[key] ?? (LIB_STRINGS['zh-Hans'] as Record<string, string>)[key] ?? key;
}

function interpolate(s: string, params?: TParams): string {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
}

/** 指定语言翻译 */
export function translate(locale: AppLocale, key: TKey, params?: TParams): string {
  const s = interpolate(lookup(locale, key), params);
  return locale === 'zh-Hant' ? toHant(s) : s;
}

/** 当前语言翻译（非 hook：lib 代码、事件回调里用；组件里请用 useT 以便切换语言时刷新） */
export function t(key: TKey, params?: TParams): string {
  return translate(currentLocale(), key, params);
}

export type TFunction = (key: TKey, params?: TParams) => string;

/** 组件里用的翻译函数，语言变化时会触发重渲染 */
export function useT(): TFunction {
  const { locale } = useLocale();
  return useCallback((key: TKey, params?: TParams) => translate(locale, key, params), [locale]);
}

// ───────────────────────── 核心库中文内容（繁體转换） ─────────────────────────

/** 核心库给出的中文（解读、术语、提醒）显示前过一下：繁體界面转繁体，其余原样 */
export function tc(text: string, locale: AppLocale = currentLocale()): string {
  return locale === 'zh-Hant' ? toHant(text) : text;
}

/** 组件里用的 tc */
export function useTc(): (text: string) => string {
  const { locale } = useLocale();
  return useCallback((text: string) => (locale === 'zh-Hant' ? toHant(text) : text), [locale]);
}

// ───────────────────────── 格式化 ─────────────────────────

type BirthDate = Pick<BirthInput, 'calendar' | 'year' | 'month' | 'day' | 'isLeapMonth'>;

/** 出生日期按填写时的历法显示。农历月日要用农历的叫法，不能套公历格式（二月会被译成 February，闰月也会丢） */
function formatBirthDate(locale: AppLocale, b: BirthDate): string {
  if (b.calendar !== 'lunar') return `${translate(locale, 'common.solar')} ${formatDate(locale, b.year, b.month, b.day)}`;
  return withContentLang(contentLangOf(locale), () => {
    const months = getLunarYearMonths(b.year);
    const month =
      months.find((m) => m.month === b.month && m.isLeap === Boolean(b.isLeapMonth)) ?? months.find((m) => m.month === b.month);
    const date = translate(locale, 'form.lunarDateText', {
      year: b.year,
      leap: '',
      month: month?.label ?? String(b.month),
      day: lunarDayLabel(b.day),
    });
    return `${translate(locale, 'common.lunar')} ${date}`;
  });
}

export interface Formatters {
  /** 1995年5月3日 / May 3, 1995 … */
  date: (year: number, month: number, day: number) => string;
  /** 档案里填的出生日期，带历法：'公历 1995年5月3日'、'农历 2023年闰二月十五' / 'Lunar 2023 Leap 2nd month Day 15' */
  birthDate: (b: BirthDate) => string;
  /** 5月3日 / May 3 … */
  monthDay: (month: number, day: number) => string;
  /** 1995年5月 / May 1995 … */
  yearMonth: (year: number, month: number) => string;
  /** 08:05（各语言统一 24 小时制） */
  time: (hour: number, minute: number) => string;
  /** 周日 / Sun …（0 = 周日） */
  weekday: (weekday: number) => string;
  /** 术语译名（中文界面返回 undefined） */
  term: (term: string) => string | undefined;
  /** 术语显示名：中文界面原词（繁體转繁体）；其他语言为译名（如 'Seven Killings'），没有译名时原词 */
  termWith: (term: string, sep?: string) => string;
  /** 中外文并列 "七杀 · Seven Killings"（术语卡片标题等）；中文界面只返回原词 */
  termBoth: (term: string, sep?: string) => string;
  /** 紫微星曜亮度：'庙' → 'Brilliant'（中文界面原样） */
  brightness: (b: string) => string;
  /** 紫微四化：'禄' → 'Lu'（中文界面原样） */
  mutagen: (m: string) => string;
  /** 紫微星曜名：'七杀' → 'Qi Sha'、'天魁' → 'Tian Kui'（中文界面原样） */
  star: (name: string) => string;
  /** 时辰名：'寅时' → 'Yín hour'、'晚子时' → 'Late Zǐ hour'（中文界面原样，繁體转繁体） */
  shiChen: (name: string) => string;
  /** 出生时钟表的时区（传 chart.timeCorrection.zone）：'UTC−4 (DST)'、'UTC+8'… */
  zone: (zone: { offset: number; dst: boolean; lmt: boolean }) => string;
}

export function useFormat(): Formatters {
  const { locale } = useLocale();
  return useMemo(
    () => ({
      date: (y, m, d) => formatDate(locale, y, m, d),
      birthDate: (b) => formatBirthDate(locale, b),
      monthDay: (m, d) => formatMonthDay(locale, m, d),
      yearMonth: (y, m) => formatYearMonth(locale, y, m),
      time: (h, mi) => formatTime(locale, h, mi),
      weekday: (w) => formatWeekday(locale, w),
      term: (x) => termLabel(locale, x),
      termWith: (x, sep) => tc(termWithLabel(locale, x, sep), locale),
      termBoth: (x, sep) => tc(termBilingual(locale, x, sep), locale),
      brightness: (b) => tc(brightnessLabel(locale, b), locale),
      mutagen: (m) => tc(mutagenLabel(locale, m), locale),
      star: (name) => tc(starLabel(locale, name), locale),
      shiChen: (x) => tc(shiChenLabel(locale, x), locale),
      zone: (z) => formatZone(locale, z),
    }),
    [locale],
  );
}
