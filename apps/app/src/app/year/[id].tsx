import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  Card,
  ChevronLeft,
  ChevronRight,
  CompareIcon,
  EmptyState,
  LevelSeal,
  LoadingState,
  Sheet,
  StarSymbol,
  Term,
  YearOrbitIcon,
} from '@/components/ui';
import { Fonts, getDailyLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useBeforeLiChun, useChart, useProfile, useYearFortune, type MonthFortuneItem } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

const ASPECT_KEYS: Record<string, UiKey> = {
  career: 'common.aspect.career',
  wealth: 'common.aspect.wealth',
  love: 'common.aspect.love',
  health: 'common.aspect.health',
};

function parseYearParam(raw?: string): number {
  const n = raw ? Number(raw) : NaN;
  const current = new Date().getFullYear();
  if (!Number.isFinite(n) || n < 1900 || n > 2150) return current;
  return Math.round(n);
}

export default function YearFortuneScreen() {
  const { id, year: yearParam } = useLocalSearchParams<{ id: string; year?: string }>();
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const hydrated = useProfilesHydrated();

  const formatIsoDate = (iso: string): string => {
    if (isChinese) return iso;
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(iso);
    if (!m) return iso;
    return f.date(Number(m[1]), Number(m[2]), Number(m[3]));
  };

  const currentYear = useToday().getFullYear();
  const [year, setYear] = useState<number>(() => parseYearParam(yearParam));
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(1);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);

  const profile = useProfile(id);
  const chartRes = useChart(id);
  const fortune = useYearFortune(id, year);
  const beforeLiChun = useBeforeLiChun(fortune);

  const availableYears = useMemo(() => {
    if (chartRes?.status !== 'ok') return [];
    const list: number[] = [];
    for (const dy of chartRes.chart.yun.daYun) {
      for (const ln of dy.liuNian) {
        if (!list.includes(ln.year)) list.push(ln.year);
      }
    }
    return list.sort((a, b) => a - b);
  }, [chartRes]);

  const minYear = availableYears[0];
  const maxYear = availableYears[availableYears.length - 1];

  if (!hydrated) {
    return <LoadingState label={t('year.loading')} fullScreen />;
  }

  if (!profile) {
    return (
      <PageScrollView>
        <EmptyState
          title={t('chart.notFoundTitle')}
          description={t('year.notFoundDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
        />
      </PageScrollView>
    );
  }

  const name = profile.input.name?.trim() || t('common.unnamed');
  const levelToken = fortune ? getDailyLevelToken(fortune.level, colors) : null;
  const activeMonth: MonthFortuneItem | undefined = fortune
    ? fortune.months.find((m) => m.index === selectedMonthIdx) ?? fortune.months[0]
    : undefined;

  const bestLabels = fortune
    ? fortune.bestMonths
        .map((idx) => fortune.months.find((m) => m.index === idx)?.label)
        .filter(Boolean)
        .join(' · ')
    : '';
  const worstLabels = fortune
    ? fortune.worstMonths
        .map((idx) => fortune.months.find((m) => m.index === idx)?.label)
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <>
      <Stack.Screen options={{ title: t('year.titleNamed', { name }) }} />
      <PageScrollView>
        {/* 年份切换栏 */}
        <View style={styles.yearBar}>
          <Pressable
            onPress={() => setYear((y) => y - 1)}
            hitSlop={8}
            accessibilityLabel={t('taisui.prevYearA11y')}
            style={({ pressed }) => [styles.yearArrowBtn, pressed && { opacity: 0.6 }]}
          >
            <ChevronLeft size={18} color={colors.label} />
          </Pressable>

          <Pressable
            onPress={() => setYearPickerOpen(true)}
            style={({ pressed }) => [styles.yearCenterBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.yearCenterText}>{t('common.yearNum', { year })}</Text>
            {fortune ? (
              <Text style={styles.yearCenterSub}>
                {t('common.ganZhiYear', { gz: f.termWith(fortune.ganZhi) })} ·{' '}
                {t('common.ageYearsSpaced', { n: fortune.age })}
              </Text>
            ) : (
              <Text style={styles.yearCenterSub}>{t('year.pickYearHint')}</Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => setYear((y) => y + 1)}
            hitSlop={8}
            accessibilityLabel={t('taisui.nextYearA11y')}
            style={({ pressed }) => [styles.yearArrowBtn, pressed && { opacity: 0.6 }]}
          >
            <ChevronRight size={18} color={colors.label} />
          </Pressable>
        </View>

        {fortune && beforeLiChun ? (
          <Text style={styles.yearNote}>
            {t('year.beforeLiChun', {
              gz: f.termWith(fortune.ganZhi),
              date: f.date(beforeLiChun.year, beforeLiChun.month, beforeLiChun.day),
              prev: f.termWith(beforeLiChun.currentGanZhi),
            })}
          </Text>
        ) : null}

        {/* 超出大运范围提示 */}
        {!fortune || !levelToken ? (
          <EmptyState
            icon={<LevelSeal text={t('nav.year')} tone="neutral" variant="outline" size="lg" />}
            title={t('year.outOfRangeTitle', { year })}
            description={
              minYear && maxYear
                ? t('year.outOfRangeDescRange', { min: minYear, max: maxYear })
                : t('year.outOfRangeDescGeneric')
            }
            actionTitle={
              minYear && maxYear && currentYear >= minYear && currentYear <= maxYear
                ? t('year.backYearBtn', { year: currentYear })
                : minYear
                  ? t('year.jumpYearBtn', { year: minYear })
                  : t('year.backThisYear')
            }
            onAction={() => {
              if (minYear && maxYear && currentYear >= minYear && currentYear <= maxYear) {
                setYear(currentYear);
              } else if (minYear) {
                setYear(minYear);
              } else {
                setYear(currentYear);
              }
            }}
          />
        ) : (
          <>
            {/* 年度大卡 */}
            <Card
              large
              category={t('year.cardCat', { year, gz: f.termWith(fortune.ganZhi) })}
              categoryColor={levelToken.color}
              categoryIcon={<YearOrbitIcon size={15} color={levelToken.color} />}
              headerRight={
                <View style={styles.topRightMeta}>
                  <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
                    {fortune.daYunGanZhi
                      ? t('dayun.detailTitle', { gz: f.termWith(fortune.daYunGanZhi) })
                      : t('dayun.childhood')}
                  </Text>
                  <Term
                    term={fortune.shiShen}
                    label={f.termWith(fortune.shiShen)}
                    category="十神"
                    variant="chip"
                    textStyle={{ fontSize: 11, fontWeight: '600' }}
                  />
                </View>
              }
            >
              <View style={styles.heroRow}>
                <ScoreRing
                  score={fortune.score}
                  level={fortune.level}
                  accentColor={levelToken.color}
                  size={112}
                  caption={t('year.scoreCaption')}
                />
                <View style={styles.heroRight}>
                  {/* 太岁徽标 */}
                  {fortune.taiSui.length > 0 ? (
                    <Pressable
                      onPress={() =>
                        router.push({ pathname: '/taisui', params: { year: String(year) } })
                      }
                      style={({ pressed }) => [styles.taiSuiRow, pressed && { opacity: 0.7 }]}
                    >
                      {fortune.taiSui.map((ts) => (
                        <LevelSeal
                          key={ts}
                          text={f.termWith(ts)}
                          tone="bad"
                          variant="soft"
                          size="xs"
                        />
                      ))}
                      <Text style={styles.taiSuiLink}>{t('year.taiSuiLink')}</Text>
                      <ChevronRight size={12} color={colors.bad} />
                    </Pressable>
                  ) : null}

                  <Text style={[type.callout, styles.summaryText]}>{fortune.summary}</Text>

                  {fortune.keywords.length > 0 ? (
                    <View style={styles.keywordsRow}>
                      {fortune.keywords.map((kw) => (
                        <View key={kw} style={styles.keywordChip}>
                          <Text style={styles.keywordText}>{kw}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
            </Card>

            {/* 四方面运势 */}
            <Card category={t('year.aspectsCat')} categoryColor={colors.tint}>
              <View style={styles.aspectsList}>
                {fortune.aspects.map((asp, idx) => (
                  <View
                    key={asp.key}
                    style={[styles.aspectItem, idx > 0 && styles.aspectItemBorder]}
                  >
                    <View style={styles.aspectHead}>
                      <View style={styles.aspectTitleRow}>
                        <Text style={[type.headline, { color: colors.label }]}>
                          {ASPECT_KEYS[asp.key] ? t(ASPECT_KEYS[asp.key]) : asp.title}
                        </Text>
                        <View style={styles.starsRow}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <StarSymbol
                              key={n}
                              size={12}
                              filled={n <= asp.stars}
                              color={iconColors.orange}
                              emptyColor={colors.fill}
                            />
                          ))}
                        </View>
                      </View>
                      <Text style={[styles.aspectScore, { color: levelToken.color }]}>
                        {t('common.scorePoints', { n: asp.score })}
                      </Text>
                    </View>
                    <View style={styles.aspectBarTrack}>
                      <View
                        style={[
                          styles.aspectBarFill,
                          {
                            width: `${Math.max(8, Math.min(100, asp.score))}%`,
                            backgroundColor: levelToken.color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.aspectText}>{asp.text}</Text>
                  </View>
                ))}
              </View>
            </Card>

            {/* 十二流月节奏 */}
            <Card
              category={t('year.monthsCat')}
              categoryColor={colors.tint}
              headerRight={
                <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
                  {t('year.monthsHint')}
                </Text>
              }
            >
              {/* 最佳 / 注意月份提示 */}
              {bestLabels || worstLabels ? (
                <View style={styles.highlightRow}>
                  {bestLabels ? (
                    <View style={[styles.highlightPill, { backgroundColor: colors.goodSoft }]}>
                      <Text style={[styles.highlightPillText, { color: colors.good }]}>
                        {t('year.bestMonths', { months: bestLabels })}
                      </Text>
                    </View>
                  ) : null}
                  {worstLabels ? (
                    <View style={[styles.highlightPill, { backgroundColor: colors.badSoft }]}>
                      <Text style={[styles.highlightPillText, { color: colors.bad }]}>
                        {t('year.worstMonths', { months: worstLabels })}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* 12 月柱状趋势 + 可点击网格 */}
              <View style={styles.monthsGrid}>
                {fortune.months.map((m) => {
                  const selected = activeMonth?.index === m.index;
                  const mt = getDailyLevelToken(m.level, colors);
                  const isBest = fortune.bestMonths.includes(m.index);
                  const isWorst = fortune.worstMonths.includes(m.index);
                  return (
                    <Pressable
                      key={m.index}
                      onPress={() => setSelectedMonthIdx(m.index)}
                      style={({ pressed }) => [
                        styles.monthCell,
                        {
                          backgroundColor: selected ? mt.soft : colors.fillSecondary,
                          borderColor: selected ? mt.color : 'transparent',
                        },
                        pressed && { opacity: 0.72 },
                      ]}
                    >
                      <Text
                        style={[
                          styles.monthLabel,
                          { color: selected ? mt.color : colors.label },
                        ]}
                      >
                        {m.label}
                      </Text>
                      <View style={styles.monthMiniBarWrap}>
                        <View
                          style={[
                            styles.monthMiniBar,
                            {
                              height: Math.max(6, Math.round((m.score / 100) * 28)),
                              backgroundColor: mt.color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.monthScore, { color: mt.color }]}>{m.score}</Text>
                      <Text style={styles.monthSub} numberOfLines={1}>
                        {isBest
                          ? t('year.bestMark')
                          : isWorst
                            ? t('year.worstMark')
                            : f.termWith(m.jieQi)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* 选中月份详情面板 */}
              {activeMonth ? (
                <View style={styles.monthDetailBox}>
                  <View style={styles.monthDetailHead}>
                    <View style={styles.monthDetailLeft}>
                      <Text style={styles.monthDetailTitle}>
                        {activeMonth.label} ·{' '}
                        {t('common.ganZhiMonth', { gz: f.termWith(activeMonth.ganZhi) })}
                      </Text>
                      <LevelSeal
                        text={f.termWith(activeMonth.level)}
                        color={getDailyLevelToken(activeMonth.level, colors).color}
                        size="xs"
                      />
                      <Term
                        term={activeMonth.shiShen}
                        label={f.termWith(activeMonth.shiShen)}
                        category="十神"
                        variant="chip"
                        textStyle={{ fontSize: 11, fontWeight: '600' }}
                      />
                    </View>
                    <Text style={styles.monthDetailScore}>
                      {t('common.scorePoints', { n: activeMonth.score })}
                    </Text>
                  </View>
                  <Text style={styles.monthDateRange}>
                    {t('year.monthRange', {
                      jieQi: f.termWith(activeMonth.jieQi),
                      start: formatIsoDate(activeMonth.start),
                      end: formatIsoDate(activeMonth.end),
                    })}
                  </Text>
                  <Text style={[type.callout, styles.monthSummary]}>{activeMonth.summary}</Text>
                  <View style={styles.monthTipBox}>
                    <Text style={styles.monthTipLabel}>{t('year.monthTipLabel')}</Text>
                    <Text style={styles.monthTipText}>{activeMonth.tip}</Text>
                  </View>
                </View>
              ) : null}
            </Card>

            {/* 年度行动建议 */}
            {fortune.advice.length > 0 ? (
              <Card category={t('year.adviceCat')} categoryColor={iconColors.blue}>
                <View style={styles.adviceList}>
                  {fortune.advice.map((item, i) => (
                    <View key={i} style={styles.adviceRow}>
                      <View style={[styles.adviceDot, { backgroundColor: colors.tint }]} />
                      <Text style={[type.reading, styles.adviceText]}>{item}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            ) : null}

            {/* 对比按钮 */}
            <Button
              title={t('year.compareBtn', { a: year, b: year + 1 })}
              variant="tinted"
              size="large"
              icon={<CompareIcon size={17} color={colors.tint} />}
              onPress={() =>
                router.push({
                  pathname: '/year-compare/[id]',
                  params: { id: profile.id, a: String(year), b: String(year + 1) },
                })
              }
              style={{ width: '100%' }}
            />
          </>
        )}
      </PageScrollView>

      {/* 年份快速选择 Sheet */}
      <Sheet
        visible={yearPickerOpen}
        onClose={() => setYearPickerOpen(false)}
        title={t('year.pickYearTitle')}
        subtitle={
          minYear && maxYear ? t('year.pickYearRange', { min: minYear, max: maxYear }) : undefined
        }
      >
        <ScrollView contentContainerStyle={styles.yearGrid}>
          {(availableYears.length > 0
            ? availableYears
            : Array.from({ length: 21 }, (_, i) => currentYear - 5 + i)
          ).map((y) => {
            const selected = y === year;
            return (
              <Pressable
                key={y}
                onPress={() => {
                  setYear(y);
                  setYearPickerOpen(false);
                }}
                style={({ pressed }) => [
                  styles.yearOption,
                  selected && { backgroundColor: colors.tint },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  style={[
                    styles.yearOptionText,
                    { color: selected ? colors.onTint : colors.label },
                  ]}
                >
                  {y}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Sheet>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    yearBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    yearArrowBtn: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    yearCenterBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 4,
    },
    yearCenterText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    yearNote: {
      fontSize: 12.5,
      lineHeight: 18,
      textAlign: 'center',
      color: colors.secondaryLabel,
      paddingHorizontal: 8,
    },
    yearCenterSub: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      marginTop: 2,
    },
    topRightMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    heroRight: {
      flex: 1,
      gap: 10,
    },
    taiSuiRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    taiSuiLink: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.bad,
    },
    summaryText: {
      color: colors.label,
      lineHeight: 23,
    },
    keywordsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    keywordChip: {
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 9,
      paddingVertical: 3.5,
      borderRadius: radius.pill,
    },
    keywordText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    aspectsList: {
      gap: 14,
    },
    aspectItem: {
      gap: 6,
    },
    aspectItemBorder: {
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    aspectHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    aspectTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 2,
    },
    aspectScore: {
      fontSize: 14,
      fontWeight: '700',
    },
    aspectBarTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    aspectBarFill: {
      height: '100%',
      borderRadius: 3,
    },
    aspectText: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.secondaryLabel,
    },
    highlightRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    highlightPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    highlightPillText: {
      fontSize: 12.5,
      fontWeight: '600',
    },
    monthsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    monthCell: {
      width: '23%',
      flexGrow: 1,
      minWidth: 68,
      borderRadius: radius.input,
      borderWidth: 1.5,
      paddingVertical: 8,
      paddingHorizontal: 4,
      alignItems: 'center',
      gap: 3,
    },
    monthLabel: {
      fontSize: 12.5,
      fontWeight: '600',
    },
    monthMiniBarWrap: {
      height: 30,
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    monthMiniBar: {
      width: 10,
      borderRadius: 4,
    },
    monthScore: {
      fontSize: 13,
      fontWeight: '700',
    },
    monthSub: {
      fontSize: 10.5,
      color: colors.secondaryLabel,
    },
    monthDetailBox: {
      marginTop: 14,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.card,
      padding: 14,
      gap: 8,
    },
    monthDetailHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    monthDetailLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      flex: 1,
    },
    monthDetailTitle: {
      fontFamily: Fonts.serif,
      fontSize: 17,
      fontWeight: '700',
      color: colors.label,
    },
    monthDetailScore: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.tint,
    },
    monthDateRange: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    monthSummary: {
      color: colors.label,
      lineHeight: 22,
    },
    monthTipBox: {
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      paddingHorizontal: 10,
      paddingVertical: 8,
      gap: 3,
    },
    monthTipLabel: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.tint,
    },
    monthTipText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    adviceList: {
      gap: 10,
    },
    adviceRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    adviceDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 10,
    },
    adviceText: {
      flex: 1,
      color: colors.label,
    },
    yearGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 16,
      gap: 8,
    },
    yearOption: {
      width: '22.5%',
      flexGrow: 1,
      minWidth: 70,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
    },
    yearOptionText: {
      fontSize: 14.5,
      fontWeight: '600',
    },
  });
