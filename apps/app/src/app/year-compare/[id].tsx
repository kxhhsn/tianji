import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  CompareIcon,
  EmptyState,
  LevelSeal,
  LoadingState,
  Sheet,
  SwapIcon,
} from '@/components/ui';
import { Fonts, getDailyLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useChart, useProfile, useYearCompare } from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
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

function parseYear(raw: string | undefined, fallback: number): number {
  const n = raw ? Number(raw) : NaN;
  return Number.isFinite(n) && n >= 1900 && n <= 2150 ? Math.round(n) : fallback;
}

export default function YearCompareScreen() {
  const { id, a, b } = useLocalSearchParams<{ id: string; a?: string; b?: string }>();
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const hydrated = useProfilesHydrated();

  const currentYear = useToday().getFullYear();
  const [yearA, setYearA] = useState<number>(() => parseYear(a, currentYear));
  const [yearB, setYearB] = useState<number>(() => parseYear(b, currentYear + 1));
  const [pickingSide, setPickingSide] = useState<'a' | 'b' | null>(null);

  const profile = useProfile(id);
  const chartRes = useChart(id);
  const cmp = useYearCompare(id, yearA, yearB);

  const availableYears = useMemo(() => {
    if (chartRes?.status !== 'ok') return [];
    const list: number[] = [];
    for (const dy of chartRes.chart.yun.daYun) {
      for (const ln of dy.liuNian) {
        if (!list.includes(ln.year)) list.push(ln.year);
      }
    }
    return list.sort((x, y) => x - y);
  }, [chartRes]);

  if (!hydrated) {
    return <LoadingState label={t('yearCompare.loading')} fullScreen />;
  }

  if (!profile) {
    return (
      <PageScrollView>
        <EmptyState
          title={t('chart.notFoundTitle')}
          description={t('yearCompare.notFoundDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
        />
      </PageScrollView>
    );
  }

  const name = profile.input.name?.trim() || t('common.unnamed');
  const tokenA = cmp ? getDailyLevelToken(cmp.a.level, colors) : null;
  const tokenB = cmp ? getDailyLevelToken(cmp.b.level, colors) : null;

  return (
    <>
      <Stack.Screen options={{ title: t('yearCompare.titleNamed', { name }) }} />
      <PageScrollView>
        {/* 顶部年份选择条 */}
        <View style={styles.selectorBar}>
          <Pressable
            onPress={() => setPickingSide('a')}
            style={({ pressed }) => [styles.yearPickBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.yearPickTag}>{t('yearCompare.yearA')}</Text>
            <Text style={styles.yearPickVal}>{t('common.yearNum', { year: yearA })}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setYearA(yearB);
              setYearB(yearA);
            }}
            hitSlop={8}
            accessibilityLabel={t('yearCompare.swapA11y')}
            style={({ pressed }) => [styles.swapBtn, pressed && { opacity: 0.65 }]}
          >
            <SwapIcon size={16} color={colors.tint} />
          </Pressable>

          <Pressable
            onPress={() => setPickingSide('b')}
            style={({ pressed }) => [styles.yearPickBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.yearPickTag}>{t('yearCompare.yearB')}</Text>
            <Text style={styles.yearPickVal}>{t('common.yearNum', { year: yearB })}</Text>
          </Pressable>
        </View>

        {!cmp || !tokenA || !tokenB ? (
          <EmptyState
            icon={
              <LevelSeal text={t('compare.emptySeal')} tone="neutral" variant="outline" size="lg" />
            }
            title={t('yearCompare.outOfRangeTitle')}
            description={
              availableYears.length > 0
                ? t('yearCompare.outOfRangeDescRange', {
                    min: availableYears[0],
                    max: availableYears[availableYears.length - 1],
                  })
                : t('yearCompare.outOfRangeDescGeneric')
            }
            actionTitle={t('yearCompare.resetBtn', { a: currentYear, b: currentYear + 1 })}
            onAction={() => {
              setYearA(currentYear);
              setYearB(currentYear + 1);
            }}
          />
        ) : (
          <>
            {/* 两年并排大卡 */}
            <View style={styles.dualRow}>
              {[
                { item: cmp.a, token: tokenA, label: 'A' },
                { item: cmp.b, token: tokenB, label: 'B' },
              ].map(({ item, token, label }) => (
                <Card
                  key={`${label}-${item.year}`}
                  onPress={() =>
                    router.push({
                      pathname: '/year/[id]',
                      params: { id: profile.id, year: String(item.year) },
                    })
                  }
                  style={styles.dualCard}
                >
                  <Text style={styles.dualYear}>{t('common.yearNum', { year: item.year })}</Text>
                  <Text style={styles.dualGanZhi}>
                    {f.termWith(item.ganZhi)} · {t('common.ageYears', { n: item.age })}
                  </Text>
                  <View style={styles.dualRingWrap}>
                    <ScoreRing
                      score={item.score}
                      level={item.level}
                      accentColor={token.color}
                      size={90}
                      caption={t('year.scoreCaption')}
                    />
                  </View>
                  <Text style={styles.dualMeta} numberOfLines={2}>
                    {item.daYunGanZhi
                      ? t('yearCompare.daYunShort', { gz: f.termWith(item.daYunGanZhi) })
                      : t('dayun.childhood')}{' '}
                    · {f.termWith(item.shiShen)}
                  </Text>
                  {item.taiSui.length > 0 ? (
                    <View style={styles.dualTaiSui}>
                      <LevelSeal
                        text={f.termWith(item.taiSui[0])}
                        tone="bad"
                        variant="soft"
                        size="xs"
                      />
                    </View>
                  ) : null}
                </Card>
              ))}
            </View>

            {/* 综合结论 */}
            <Card
              category={t('yearCompare.verdictCat')}
              categoryColor={colors.tint}
              categoryIcon={<CompareIcon size={15} color={colors.tint} />}
            >
              <Text style={[type.reading, styles.verdictText]}>{cmp.verdict}</Text>
            </Card>

            {/* 四方面左右对比条 */}
            <Card category={t('yearCompare.aspectsCat')} categoryColor={colors.tint}>
              <View style={styles.aspectLegend}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.legendSide, { color: colors.tint }]}>
                    {cmp.a.year} {f.termWith(cmp.a.ganZhi)}
                  </Text>
                </View>
                <Text style={styles.legendCenter}>{t('yearCompare.dimCol')}</Text>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={[styles.legendSide, { color: colors.info }]}>
                    {cmp.b.year} {f.termWith(cmp.b.ganZhi)}
                  </Text>
                </View>
              </View>

              <View style={styles.aspectsList}>
                {cmp.aspects.map((asp) => {
                  const aWin = asp.better === 'a';
                  const bWin = asp.better === 'b';
                  return (
                    <View key={asp.key} style={styles.cmpRow}>
                      <View style={styles.cmpRowHead}>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.cmpScore,
                              { color: aWin ? colors.tint : colors.secondaryLabel },
                            ]}
                          >
                            {t('common.scorePoints', { n: asp.a })}
                            {aWin ? ' ★' : ''}
                          </Text>
                        </View>
                        <Text style={styles.cmpTitle}>
                          {ASPECT_KEYS[asp.key] ? t(ASPECT_KEYS[asp.key]) : asp.title}
                        </Text>
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                          <Text
                            style={[
                              styles.cmpScore,
                              { color: bWin ? colors.info : colors.secondaryLabel },
                            ]}
                          >
                            {bWin ? '★ ' : ''}
                            {t('common.scorePoints', { n: asp.b })}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.cmpBars}>
                        <View style={styles.barLeftTrack}>
                          <View
                            style={[
                              styles.barLeftFill,
                              {
                                width: `${Math.max(6, Math.min(100, asp.a))}%`,
                                backgroundColor: aWin ? colors.tint : colors.tertiaryLabel,
                              },
                            ]}
                          />
                        </View>
                        <View style={styles.barRightTrack}>
                          <View
                            style={[
                              styles.barRightFill,
                              {
                                width: `${Math.max(6, Math.min(100, asp.b))}%`,
                                backgroundColor: bWin ? colors.info : colors.tertiaryLabel,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card>
          </>
        )}
      </PageScrollView>

      <Sheet
        visible={pickingSide !== null}
        onClose={() => setPickingSide(null)}
        title={pickingSide === 'a' ? t('yearCompare.pickATitle') : t('yearCompare.pickBTitle')}
      >
        <ScrollView contentContainerStyle={styles.yearGrid}>
          {(availableYears.length > 0
            ? availableYears
            : Array.from({ length: 21 }, (_, i) => currentYear - 5 + i)
          ).map((y) => {
            const selected = (pickingSide === 'a' ? yearA : yearB) === y;
            return (
              <Pressable
                key={y}
                onPress={() => {
                  if (pickingSide === 'a') setYearA(y);
                  else setYearB(y);
                  setPickingSide(null);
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

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    selectorBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    yearPickBtn: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      paddingVertical: 12,
      paddingHorizontal: 14,
      alignItems: 'center',
      gap: 2,
    },
    yearPickTag: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    yearPickVal: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.label,
    },
    swapBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dualRow: {
      flexDirection: 'row',
      gap: 12,
    },
    dualCard: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
    },
    dualYear: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    dualGanZhi: {
      fontFamily: Fonts.serif,
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    dualRingWrap: {
      marginVertical: 8,
    },
    dualMeta: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    dualTaiSui: {
      marginTop: 4,
    },
    verdictText: {
      color: colors.label,
    },
    aspectLegend: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: 10,
      marginBottom: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    legendSide: {
      fontSize: 13,
      fontWeight: '700',
    },
    legendCenter: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    aspectsList: {
      gap: 14,
    },
    cmpRow: {
      gap: 6,
    },
    cmpRowHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    cmpScore: {
      fontSize: 13,
      fontWeight: '700',
    },
    cmpTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
    },
    cmpBars: {
      flexDirection: 'row',
      gap: 6,
      alignItems: 'center',
    },
    barLeftTrack: {
      flex: 1,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.fill,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    barLeftFill: {
      height: '100%',
      borderRadius: 4,
    },
    barRightTrack: {
      flex: 1,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    barRightFill: {
      height: '100%',
      borderRadius: 4,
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
