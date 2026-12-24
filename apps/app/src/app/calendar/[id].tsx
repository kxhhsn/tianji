import { AnimatedNumber } from '@/components/InkMotion';
import { PageScrollView } from '@/components/InkUI';
import {
  CalendarIcon,
  Card,
  ChevronRight,
  EmptyState,
  LevelSeal,
  LoadingState,
} from '@/components/ui';
import { ChevronLeft } from '@/components/ui2/Icons';
import { getFortuneHeatmapToken } from '@/components/ui2/tokens';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useMonthFortune, useProfile, type CalendarDay } from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import { useProfilesHydrated } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

const WEEKDAY_INDICES = [0, 1, 2, 3, 4, 5, 6] as const;

function dateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const HEAT_LEGEND = [
  { label: '大吉', score: 88 },
  { label: '吉', score: 74 },
  { label: '平', score: 60 },
  { label: '小凶', score: 44 },
  { label: '凶', score: 30 },
];

export default function CalendarScreen() {
  const theme = useTheme();
  const { colors, iconColors, type } = theme;
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);

  const shortDayLabel = (dateStr: string): string => {
    const parts = dateStr.split('-');
    return parts.length === 3 ? f.monthDay(Number(parts[1]), Number(parts[2])) : dateStr;
  };

  const now = useToday();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const monthData = useMonthFortune(id, year, month);
  const todayStr = dateKey(now);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;

  const changeMonth = (delta: number) => {
    let nextM = month + delta;
    let nextY = year;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    if (nextY >= 1901 && nextY <= 2099) {
      setYear(nextY);
      setMonth(nextM);
    }
  };

  // 按周日开头补齐前后空格，切分为 7 列多行
  const weeks = useMemo(() => {
    if (!monthData || monthData.days.length === 0) return [];
    const cells: (CalendarDay | null)[] = [];
    const lead = monthData.days[0].weekday;
    for (let i = 0; i < lead; i++) cells.push(null);
    for (const d of monthData.days) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    const rows: (CalendarDay | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [monthData]);

  const openDaily = (dateStr: string) => {
    router.push({ pathname: '/daily', params: { date: dateStr, profileId: id } });
  };

  if (!hydrated) {
    return <LoadingState fullScreen label={t('calendar.loading')} />;
  }

  if (!profile || !monthData) {
    return (
      <PageScrollView>
        <EmptyState
          icon={
            <LevelSeal text={t('calendar.emptySeal')} tone="neutral" variant="outline" size="lg" />
          }
          title={t('calendar.emptyTitle')}
          description={t('calendar.emptyDesc')}
          actionTitle={t('common.backHome')}
          onAction={() => router.replace('/')}
        />
      </PageScrollView>
    );
  }

  const displayName = profile.input.name?.trim() || t('common.unnamed');
  const avgStyle = getFortuneHeatmapToken(monthData.average, theme);

  return (
    <>
      <Stack.Screen options={{ title: t('calendar.titleNamed', { name: displayName }) }} />

      <PageScrollView>
        {/* 1. 月份切换 + 本月摘要 */}
        <Card large delay={0}>
          <View style={styles.monthBar}>
            <Pressable
              onPress={() => changeMonth(-1)}
              hitSlop={8}
              style={({ pressed }) => [styles.arrowBtn, pressed && { opacity: 0.65 }]}
              accessibilityLabel={t('almanac.prevMonthA11y')}
            >
              <ChevronLeft size={18} color={colors.label} />
            </Pressable>

            <View style={styles.monthCenter}>
              <Text style={[type.title3, styles.monthTitle]}>{f.yearMonth(year, month)}</Text>
              {!isCurrentMonth ? (
                <Pressable
                  onPress={() => {
                    setYear(now.getFullYear());
                    setMonth(now.getMonth() + 1);
                  }}
                  hitSlop={6}
                >
                  <Text style={styles.backCurrentText}>{t('calendar.backCurrentMonth')}</Text>
                </Pressable>
              ) : (
                <Text style={styles.monthSub}>{t('calendar.tapDateHint')}</Text>
              )}
            </View>

            <Pressable
              onPress={() => changeMonth(1)}
              hitSlop={8}
              style={({ pressed }) => [styles.arrowBtn, pressed && { opacity: 0.65 }]}
              accessibilityLabel={t('almanac.nextMonthA11y')}
            >
              <ChevronRight size={18} color={colors.label} />
            </Pressable>
          </View>

          <View style={styles.divider} />

          {/* 本月均分 + 最佳 3 天 + 需谨慎 3 天 */}
          <View style={styles.summaryGrid}>
            <View style={styles.avgBox}>
              <Text style={styles.summaryLabel}>{t('calendar.monthAvg')}</Text>
              <AnimatedNumber
                value={monthData.average}
                style={[styles.avgNum, { color: avgStyle.text }]}
              />
              <LevelSeal text={f.termWith(avgStyle.tier)} tone={avgStyle.tone} size="xs" animated />
            </View>

            <View style={styles.daysPickCol}>
              <View style={styles.pickGroup}>
                <Text style={styles.pickLabel}>{t('calendar.bestThreeDays')}</Text>
                <View style={styles.pickChips}>
                  {monthData.bestDays.slice(0, 3).map((d) => (
                    <Pressable
                      key={d}
                      onPress={() => openDaily(d)}
                      style={({ pressed }) => [styles.bestChip, pressed && { opacity: 0.72 }]}
                    >
                      <Text style={styles.bestChipText}>{shortDayLabel(d)}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.pickGroup}>
                <Text style={styles.pickLabel}>{t('calendar.cautionDays')}</Text>
                <View style={styles.pickChips}>
                  {monthData.worstDays.slice(0, 3).map((d) => (
                    <Pressable
                      key={d}
                      onPress={() => openDaily(d)}
                      style={({ pressed }) => [styles.worstChip, pressed && { opacity: 0.72 }]}
                    >
                      <Text style={styles.worstChipText}>{shortDayLabel(d)}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </Card>

        {/* 2. 月历热力网格 */}
        <Card
          delay={60}
          category={t('calendar.heatmapCardTitle')}
          categoryColor={iconColors.cinnabar}
          categoryIcon={<CalendarIcon size={15} color={iconColors.cinnabar} />}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('calendar.heatmapHeaderRight')}
            </Text>
          }
        >
          {/* 星期表头（周日开头） */}
          <View style={styles.weekHeadRow}>
            {WEEKDAY_INDICES.map((wd) => (
              <View key={wd} style={styles.weekHeadCell}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    styles.weekHeadText,
                    (wd === 0 || wd === 6) && { color: colors.tint },
                  ]}
                >
                  {f.weekday(wd)}
                </Text>
              </View>
            ))}
          </View>

          {/* 日期网格 */}
          <View style={styles.gridWrap}>
            {weeks.map((row, rIdx) => (
              <View key={rIdx} style={styles.gridRow}>
                {row.map((cell, cIdx) => {
                  if (!cell) {
                    return <View key={`empty-${rIdx}-${cIdx}`} style={styles.dayCellEmpty} />;
                  }
                  const heat = getFortuneHeatmapToken(cell.score, theme);
                  const isToday = cell.date === todayStr;
                  return (
                    <Pressable
                      key={cell.date}
                      onPress={() => openDaily(cell.date)}
                      style={({ pressed }) => [
                        styles.dayCell,
                        {
                          backgroundColor: heat.bg,
                          borderColor: isToday ? colors.tint : heat.border,
                          borderWidth: isToday ? 1.8 : StyleSheet.hairlineWidth,
                        },
                        pressed && { opacity: 0.72 },
                      ]}
                      accessibilityLabel={t('calendar.dayA11y', {
                        date: cell.date,
                        lunar: cell.lunarDay,
                        score: cell.score,
                      })}
                    >
                      {isToday ? <View style={styles.todayDot} /> : null}
                      <Text
                        style={[
                          styles.dayNum,
                          { color: isToday ? colors.tint : colors.label },
                        ]}
                      >
                        {cell.day}
                      </Text>
                      <Text
                        style={[
                          styles.lunarTxt,
                          cell.mark ? styles.markTxt : { color: heat.text },
                        ]}
                        numberOfLines={1}
                      >
                        {cell.mark || cell.lunarDay}
                      </Text>
                      <Text style={[styles.scoreMini, { color: heat.text }]}>{cell.score}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          {/* 五档图例 */}
          <View style={styles.legendBar}>
            <Text style={styles.legendTitle}>{t('calendar.legendTitle')}</Text>
            <View style={styles.legendItems}>
              {HEAT_LEGEND.map((item) => {
                const st = getFortuneHeatmapToken(item.score, theme);
                return (
                  <View key={item.label} style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendSwatch,
                        { backgroundColor: st.bg, borderColor: st.border },
                      ]}
                    />
                    <Text style={styles.legendText}>{f.termWith(item.label)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </Card>
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    monthBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    arrowBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.fill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthCenter: {
      alignItems: 'center',
      gap: 3,
    },
    monthTitle: {
      color: colors.label,
    },
    monthSub: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    backCurrentText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: space.md,
    },
    summaryGrid: {
      flexDirection: 'row',
      gap: space.md,
      alignItems: 'stretch',
    },
    avgBox: {
      width: 96,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingVertical: 12,
      paddingHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    summaryLabel: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    avgNum: {
      fontSize: 30,
      fontWeight: '700',
      lineHeight: 34,
    },
    daysPickCol: {
      flex: 1,
      justifyContent: 'space-between',
      gap: 10,
    },
    pickGroup: {
      gap: 6,
    },
    pickLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    pickChips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    bestChip: {
      backgroundColor: colors.tintSoft,
      borderRadius: radius.sm,
      paddingHorizontal: 9,
      paddingVertical: 4.5,
    },
    bestChipText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    worstChip: {
      backgroundColor: colors.badSoft,
      borderRadius: radius.sm,
      paddingHorizontal: 9,
      paddingVertical: 4.5,
    },
    worstChipText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.bad,
    },
    weekHeadRow: {
      flexDirection: 'row',
      marginBottom: 6,
    },
    weekHeadCell: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 4,
    },
    weekHeadText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    gridWrap: {
      gap: 5,
    },
    gridRow: {
      flexDirection: 'row',
      gap: 5,
    },
    dayCellEmpty: {
      flex: 1,
      minHeight: 58,
    },
    dayCell: {
      flex: 1,
      minHeight: 58,
      borderRadius: radius.input,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 4,
      paddingHorizontal: 2,
      position: 'relative',
      gap: 1.5,
    },
    todayDot: {
      position: 'absolute',
      top: 4,
      end: 4,
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: colors.tint,
    },
    dayNum: {
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 19,
    },
    lunarTxt: {
      fontSize: 9.5,
      lineHeight: 13,
    },
    markTxt: {
      color: colors.tint,
      fontWeight: '700',
    },
    scoreMini: {
      fontSize: 9.5,
      fontWeight: '600',
      opacity: 0.85,
    },
    legendBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: space.md,
      paddingTop: space.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      flexWrap: 'wrap',
      gap: 8,
    },
    legendTitle: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    legendItems: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 10,
      rowGap: 6,
      flexWrap: 'wrap',
      flexShrink: 1,
      maxWidth: '100%',
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    legendSwatch: {
      width: 12,
      height: 12,
      borderRadius: 3.5,
      borderWidth: 1,
    },
    legendText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
  });
