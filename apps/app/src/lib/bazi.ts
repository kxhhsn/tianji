/**
 * UI 访问命理数据的唯一入口。
 * 页面组件只用这里的 hooks，不直接 import lunar-typescript。
 */
import {
  BirthInputError,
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
  drawDailyLot,
  enumerateBirthRange,
  explainTerm,
  describeLocation,
  locationName,
  luckyEvents,
  placeDisplayName,
  findLuckyDays,
  getAlmanac,
  getMonthCalendar,
  getTaiSuiYear,
  personalTaiSui,
  searchPlaces,
  wholeDayRange,
  withContentLang,
  type Almanac,
  type BaziChart,
  type BirthCandidate,
  type BirthLocation,
  type GlossaryCategory,
  type GlossaryEntry,
  type BirthInput,
  type BirthRangeInput,
  type BirthRangeResult,
  type ChartCompare,
  type ChengGuResult,
  type DailyFortune,
  type DailyLot,
  type DayPillarReading,
  type GeJu,
  type HeHunResult,
  type LifeChartData,
  type LuckyDaysResult,
  type LuckyEvent,
  type MonthCalendar,
  type MonthFortune,
  type NameAnalysis,
  type Place,
  type Persona,
  type RelationResult,
  type RelationType,
  type TaiSuiItem,
  type TaiSuiYear,
  type YearCompare,
  type YearFortune,
  type ZiWeiChart,
} from '@mim/bazi-core';
import { useCallback, useMemo } from 'react';

import { t, useContentLang, type TKey } from '@/lib/i18n';
import { useToday } from '@/lib/today';
import { useProfilesStore, type Profile } from '@/store/profiles';

export * from '@mim/bazi-core';

export type ChartResult =
  | { status: 'ok'; chart: BaziChart }
  | { status: 'error'; message: string };

/** 输入错误 → 当前语言的提示 */
export function birthErrorMessage(e: unknown, fallback: TKey = 'error.chart'): string {
  if (e instanceof BirthInputError) return t(`error.input.${e.code}` as TKey, e.params);
  return t(fallback);
}

/** 计算命盘，不抛异常，错误以 message 返回（已按当前语言翻译，可直接展示给用户）；now 用来判断当前大运 */
export function safeComputeChart(input: BirthInput, now?: Date): ChartResult {
  try {
    return { status: 'ok', chart: computeChart(input, { now }) };
  } catch (e) {
    if (!(e instanceof BirthInputError)) console.error(e);
    return { status: 'error', message: birthErrorMessage(e) };
  }
}

/** 校验输入，返回错误信息；无错误返回 null。用于表单提交前检查 */
export function validateBirthInput(input: BirthInput): string | null {
  const r = safeComputeChart(input);
  return r.status === 'error' ? r.message : null;
}

export function useProfile(id: string | undefined): Profile | undefined {
  return useProfilesStore((s) => s.profiles.find((p) => p.id === id));
}

export function useProfiles(): Profile[] {
  return useProfilesStore((s) => s.profiles);
}

export function useSelfProfile(): Profile | undefined {
  return useProfilesStore((s) => s.profiles.find((p) => p.id === s.selfId));
}

/** 某个档案的命盘；档案不存在返回 undefined */
export function useChart(profileId: string | undefined): ChartResult | undefined {
  const profile = useProfile(profileId);
  const lang = useContentLang();
  const today = useToday();
  return useMemo(
    () => (profile ? withContentLang(lang, () => safeComputeChart(profile.input, today)) : undefined),
    [profile, lang, today],
  );
}

/** 个人每日运势；date 默认今天（过零点自动更新，下同） */
export function useDailyFortune(profileId: string | undefined, date?: Date): DailyFortune | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  const today = useToday();
  const day = date ?? today;
  const key = day.toDateString();
  return useMemo(
    () => (chart?.status === 'ok' ? withContentLang(lang, () => computeDaily(chart.chart, day)) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, key, lang],
  );
}

/** 通用黄历（不需要档案） */
export function useAlmanac(date?: Date): Almanac {
  const today = useToday();
  const day = date ?? today;
  const key = day.toDateString();
  const lang = useContentLang();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => withContentLang(lang, () => getAlmanac(day)), [key, lang]);
}

/** 两个档案合婚 */
export function useHeHun(aId: string | undefined, bId: string | undefined): HeHunResult | undefined {
  const a = useChart(aId);
  const b = useChart(bId);
  const lang = useContentLang();
  return useMemo(
    () => (a?.status === 'ok' && b?.status === 'ok' ? withContentLang(lang, () => computeHeHun(a.chart, b.chart)) : undefined),
    [a, b, lang],
  );
}

/** 人生 K 线（约 100 年，每年一根 K 线 + 12 个流月分数） */
export function useLifeChart(profileId: string | undefined): LifeChartData | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  const today = useToday();
  return useMemo(
    () => (chart?.status === 'ok' ? withContentLang(lang, () => computeLifeChart(chart.chart, today)) : undefined),
    [chart, lang, today],
  );
}

/** 月度运势日历；month 为 1–12 */
export function useMonthFortune(profileId: string | undefined, year: number, month: number): MonthFortune | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  return useMemo(
    () => (chart?.status === 'ok' ? withContentLang(lang, () => computeMonthFortune(chart.chart, year, month)) : undefined),
    [chart, year, month, lang],
  );
}

/** 每日灵签（同一人同一天结果固定）；date 默认今天 */
export function useDailyLot(profileId: string | undefined, date?: Date): DailyLot | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  const today = useToday();
  const day = date ?? today;
  const key = day.toDateString();
  return useMemo(
    () => (chart?.status === 'ok' ? withContentLang(lang, () => drawDailyLot(chart.chart, day)) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, key, lang],
  );
}

/** 命格人格画像（命格海报用） */
export function usePersona(profileId: string | undefined): Persona | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  return useMemo(() => (chart?.status === 'ok' ? withContentLang(lang, () => computePersona(chart.chart)) : undefined), [chart, lang]);
}

// ───────────────────────── 第五轮新增 ─────────────────────────

/** 用某档案的命盘算点什么；档案不存在或排盘失败返回 undefined。depKey 变化时重新计算 */
function useFromChart<T>(profileId: string | undefined, fn: (chart: BaziChart) => T, depKey: string | number = ''): T | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  return useMemo(
    () => (chart?.status === 'ok' ? withContentLang(lang, () => fn(chart.chart)) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chart, depKey, lang],
  );
}

/** 格局 */
export function useGeJu(profileId: string | undefined): GeJu | undefined {
  return useFromChart(profileId, computeGeJu);
}

/** 日柱论命 */
export function useDayPillar(profileId: string | undefined): DayPillarReading | undefined {
  return useFromChart(profileId, computeDayPillar);
}

/** 称骨算命；null = 时辰不详算不了（页面提示去「推算时辰」） */
export function useChengGu(profileId: string | undefined): ChengGuResult | null | undefined {
  return useFromChart(profileId, computeChengGu);
}

/** 流年运程（某一年 + 12 个流月）；年份超出命盘大运范围时返回 undefined */
export function useYearFortune(profileId: string | undefined, year: number): YearFortune | undefined {
  return useFromChart(profileId, (c) => computeYearFortune(c, year), year);
}

/**
 * 流年从立春算起，元旦到立春之间「今年」的流年还没开始。看的是今年、又还没到立春时，
 * 返回立春的日期和现在仍在走的上一年干支；其余情况返回 undefined
 */
export function useBeforeLiChun(
  fortune: YearFortune | undefined,
): { year: number; month: number; day: number; currentGanZhi: string } | undefined {
  const today = useToday();
  const { yearGanZhi } = useAlmanac();
  if (!fortune || fortune.year !== today.getFullYear() || fortune.ganZhi === yearGanZhi) return undefined;
  const [year, month, day] = fortune.months[0].start.split('-').map(Number);
  return { year, month, day, currentGanZhi: yearGanZhi };
}

/** 流年对比：同一个人的两年 */
export function useYearCompare(profileId: string | undefined, yearA: number, yearB: number): YearCompare | undefined {
  return useFromChart(profileId, (c) => compareYears(c, yearA, yearB), `${yearA}-${yearB}`);
}

/** 两人命盘并排对比 */
export function useChartCompare(aId: string | undefined, bId: string | undefined): ChartCompare | undefined {
  const a = useChart(aId);
  const b = useChart(bId);
  const lang = useContentLang();
  return useMemo(
    () => (a?.status === 'ok' && b?.status === 'ok' && aId !== bId ? withContentLang(lang, () => compareCharts(a.chart, b.chart)) : undefined),
    [a, b, aId, bId, lang],
  );
}

/** 双人合盘（朋友 / 合伙 / 亲子 / 同事）；亲子时 a 为家长、b 为孩子 */
export function useRelation(aId: string | undefined, bId: string | undefined, type: RelationType): RelationResult | undefined {
  const a = useChart(aId);
  const b = useChart(bId);
  const lang = useContentLang();
  return useMemo(
    () =>
      a?.status === 'ok' && b?.status === 'ok' && aId !== bId
        ? withContentLang(lang, () => computeRelation(a.chart, b.chart, type))
        : undefined,
    [a, b, aId, bId, type, lang],
  );
}

export interface FamilyFortune {
  profile: Profile;
  isSelf: boolean;
  /** 当天运势；排盘失败为 undefined */
  daily?: DailyFortune;
  /** 当年流年运程 */
  year?: YearFortune;
}

/** 家人运势一览：所有档案某天的运势 + 当年流年，按当天分数从高到低 */
export function useFamilyFortunes(date?: Date): FamilyFortune[] {
  const profiles = useProfiles();
  const selfId = useProfilesStore((s) => s.selfId);
  const today = useToday();
  const d = date ?? today;
  const key = d.toDateString();
  const lang = useContentLang();
  return useMemo(() => withContentLang(lang, () => {
    const list = profiles.map((profile) => {
      const r = safeComputeChart(profile.input, today);
      if (r.status !== 'ok') return { profile, isSelf: profile.id === selfId };
      return {
        profile,
        isSelf: profile.id === selfId,
        daily: computeDaily(r.chart, d),
        year: computeYearFortune(r.chart, d.getFullYear()),
      };
    });
    return list.sort((x, y) => (y.daily?.score ?? -1) - (x.daily?.score ?? -1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [profiles, selfId, key, lang, today]);
}

/** 择吉日：event 见 LUCKY_EVENTS；profileIds 为当事人（可为空）；范围最多一年 */
export function useLuckyDays(event: LuckyEvent, from: Date, to: Date, profileIds: string[]): LuckyDaysResult {
  const profiles = useProfiles();
  const fromKey = from.toDateString();
  const toKey = to.toDateString();
  const idsKey = profileIds.join(',');
  const lang = useContentLang();
  return useMemo(() => withContentLang(lang, () => {
    const charts = profileIds
      .map((id) => profiles.find((p) => p.id === id))
      .map((p) => (p ? safeComputeChart(p.input) : undefined))
      .filter((r): r is { status: 'ok'; chart: BaziChart } => r?.status === 'ok')
      .map((r) => r.chart);
    return findLuckyDays(event, from, to, charts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [event, fromKey, toKey, idsKey, profiles, lang]);
}

/** 万年历月视图；month 为 1–12；weekStartsOn 1 = 周一开头（默认），0 = 周日开头 */
export function useMonthCalendar(year: number, month: number, weekStartsOn: 0 | 1 = 1): MonthCalendar {
  const today = useToday();
  const lang = useContentLang();
  return useMemo(
    () => withContentLang(lang, () => getMonthCalendar(year, month, weekStartsOn, today)),
    [year, month, weekStartsOn, today, lang],
  );
}

/** 某年十二生肖犯太岁一览 */
export function useTaiSuiYear(year: number): TaiSuiYear {
  const lang = useContentLang();
  return useMemo(() => withContentLang(lang, () => getTaiSuiYear(year)), [year, lang]);
}

/** 某人某年的太岁情况 */
export function usePersonalTaiSui(profileId: string | undefined, year: number): TaiSuiItem | undefined {
  return useFromChart(profileId, (c) => personalTaiSui(c, year), year);
}

export type NameAnalysisResult = { status: 'ok'; result: NameAnalysis } | { status: 'error'; message: string };

/** 姓名测试；fullName 为空返回 undefined；profileId 可选（用来看名字五行是否补八字） */
export function useNameAnalysis(fullName: string, profileId?: string): NameAnalysisResult | undefined {
  const chart = useChart(profileId);
  const lang = useContentLang();
  return useMemo(() => {
    const name = fullName.trim();
    if (!name) return undefined;
    try {
      return { status: 'ok', result: withContentLang(lang, () => analyzeName(name, chart?.status === 'ok' ? chart.chart : undefined)) };
    } catch (e) {
      return { status: 'error', message: birthErrorMessage(e, 'error.nameAnalysis') };
    }
  }, [fullName, chart, lang]);
}

/** 紫微斗数星盘（当前大限、流年按今天计算）；null = 时辰不详排不了 */
export function useZiWei(profileId: string | undefined): ZiWeiChart | null | undefined {
  const today = useToday();
  return useFromChart(profileId, (c) => computeZiWei(c, today), today.toDateString());
}

// ═════════════════════════ 第六轮：出生地、模糊生辰 ═════════════════════════

/** 当前语言的择吉事项列表（label / desc 已翻译，key 不变） */
export function useLuckyEvents(): ReturnType<typeof luckyEvents> {
  const lang = useContentLang();
  return useMemo(() => withContentLang(lang, () => luckyEvents()), [lang]);
}

/** 当前语言的术语解释；找不到返回 undefined */
export function useExplainTerm(): (term: string, category?: GlossaryCategory) => GlossaryEntry | undefined {
  const lang = useContentLang();
  return useCallback((term, category) => withContentLang(lang, () => explainTerm(term, category)), [lang]);
}

/** 出生地显示名（英文内容时为英文） */
export function usePlaceName(): { place: (p: Place) => string; location: (l: BirthLocation) => string; describe: (l: BirthLocation) => string } {
  const lang = useContentLang();
  return useMemo(
    () => ({
      place: (p: Place) => withContentLang(lang, () => placeDisplayName(p)),
      location: (l: BirthLocation) => withContentLang(lang, () => locationName(l)),
      describe: (l: BirthLocation) => withContentLang(lang, () => describeLocation(l)),
    }),
    [lang],
  );
}

/** 出生地搜索（国内 + 海外，中英文都行）；query 为空返回 [] */
export function usePlaceSearch(query: string, limit = 30): Place[] {
  return useMemo(() => searchPlaces(query, limit), [query, limit]);
}

export type BirthRangeState = { status: 'ok'; result: BirthRangeResult } | { status: 'error'; message: string };

/**
 * 模糊生辰：列出时间范围内所有可能的命盘。range 为 undefined（表单没填完）时返回 undefined。
 * 计算是同步的：整天按时辰约 20–50 ms，7 天约 100 ms（手机上慢几倍），range 不变不会重算。
 */
export function useBirthRange(range: BirthRangeInput | undefined): BirthRangeState | undefined {
  const key = range ? JSON.stringify(range) : '';
  const lang = useContentLang();
  return useMemo(() => {
    if (!range) return undefined;
    try {
      return { status: 'ok', result: withContentLang(lang, () => enumerateBirthRange(range)) };
    } catch (e) {
      if (!(e instanceof BirthInputError)) console.error(e);
      return { status: 'error', message: birthErrorMessage(e, 'error.range') };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, lang]);
}

/**
 * 模糊生辰页的初始范围：
 *  - rangeJson：命盘提醒里的 notice.range（JSON 字符串，路由参数原样传进来）
 *  - 否则用档案那一天整天按时辰列举（「推算时辰」）
 *  - 都没有返回 undefined（空白表单）
 */
export function useFuzzyPrefill(profileId?: string, rangeJson?: string): BirthRangeInput | undefined {
  const profile = useProfile(profileId);
  const defaultTrueSolar = useProfilesStore((s) => s.settings.useTrueSolarTime);
  return useMemo(() => {
    if (!profile) return undefined;
    // 时辰不详的档案没有存过「是否用真太阳时」，按「我的」里的默认设置
    const whole = { useTrueSolarTime: !!profile.input.location && defaultTrueSolar, ...wholeDayRange(profile.input) };
    if (rangeJson) {
      try {
        const r = JSON.parse(rangeJson) as Pick<BirthRangeInput, 'from' | 'to' | 'precision'>;
        if (r?.from && r?.to && (r.precision === 'hour' || r.precision === 'day')) {
          return { ...whole, from: r.from, to: r.to, precision: r.precision };
        }
      } catch {
        // 参数坏了就退回整天
      }
    }
    return whole;
  }, [profile, rangeJson, defaultTrueSolar]);
}

/**
 * 选定某个候选：
 *  - 传 profileId：用候选的出生时间更新这个档案（保留原称呼），返回该 id
 *  - 不传：新建档案（name 作为称呼），返回新 id
 * 档案输入变了，AI 详批等缓存会自动失效重来。
 */
export function useAdoptCandidate(): (candidate: BirthCandidate, opts?: { profileId?: string; name?: string }) => string {
  const addProfile = useProfilesStore((s) => s.addProfile);
  const updateProfile = useProfilesStore((s) => s.updateProfile);
  const profiles = useProfilesStore((s) => s.profiles);
  return (candidate, opts = {}) => {
    const existing = opts.profileId ? profiles.find((p) => p.id === opts.profileId) : undefined;
    const name = opts.name?.trim() || existing?.input.name;
    const input: BirthInput = { ...candidate.input, ...(name ? { name } : {}) };
    if (existing) {
      updateProfile(existing.id, input);
      return existing.id;
    }
    return addProfile(input);
  };
}
