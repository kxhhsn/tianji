import { LevelSeal, Term } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import type { DaYunItem, YunInfo } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

/** 大运横向时间轴 + 点击展开该步大运的 10 个流年（支持浅深色 + 术语可点） */
export function DaYunTimeline({ yun }: { yun: YunInfo }) {
  const { colors, luck } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const [selectedIndex, setSelectedIndex] = useState<number>(yun.currentIndex);
  const currentYear = useToday().getFullYear();

  const activeDaYun: DaYunItem | undefined =
    yun.daYun[selectedIndex] ?? yun.daYun[yun.currentIndex] ?? yun.daYun[0];

  const startDateFormatted = (() => {
    const parts = yun.startDate.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      return f.date(parts[0], parts[1], parts[2]);
    }
    return yun.startDate;
  })();

  return (
    <View style={styles.wrap}>
      {/* 起运说明 */}
      <View style={styles.startBox}>
        <View style={styles.startTitleRow}>
          <Term
            term="起运"
            label={f.termWith('起运')}
            category="术语"
            variant="chip"
            textStyle={styles.startTermText}
          />
          <Text style={styles.startDesc}>{yun.startDesc}</Text>
        </View>
        <Text style={styles.startMeta}>
          {t('dayun.startMeta', {
            date: startDateFormatted,
            dir: yun.forward ? t('dayun.forward') : t('dayun.backward'),
          })}
        </Text>
      </View>

      {/* 大运横向时间轴 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.timelineRow}
      >
        {yun.daYun.map((dy, idx) => {
          const isCurrent = idx === yun.currentIndex;
          const isSelected = idx === selectedIndex;
          const luckStyle = luck[dy.luck];
          const label = dy.ganZhi ? f.termWith(dy.ganZhi) : t('dayun.childhood');

          return (
            <Pressable
              key={dy.index}
              onPress={() => setSelectedIndex(idx)}
              style={({ pressed }) => [
                styles.dyCard,
                !isChinese && styles.dyCardWide,
                isSelected && styles.dyCardSelected,
                isCurrent && !isSelected && styles.dyCardCurrent,
                pressed && { opacity: 0.78 },
              ]}
            >
              <View style={[styles.dyTopBar, { backgroundColor: luckStyle.color }]} />
              <View style={styles.dyTopRow}>
                {isCurrent ? (
                  <View style={styles.currentPill}>
                    <Text style={styles.currentPillText}>{t('dayun.current')}</Text>
                  </View>
                ) : (
                  <Text style={[styles.dyLuckMini, { color: luckStyle.color }]} numberOfLines={1}>
                    {f.termWith(luckStyle.label)}
                  </Text>
                )}
              </View>

              <Text
                style={[
                  styles.dyGanZhi,
                  !isChinese && (dy.ganZhi ? styles.dyGanZhiEn : styles.dyGanZhiText),
                  isSelected && { color: colors.tint },
                ]}
                numberOfLines={!dy.ganZhi && !isChinese ? 2 : 1}
                adjustsFontSizeToFit
              >
                {label}
              </Text>

              <Text style={styles.dyShiShen} numberOfLines={2}>
                {dy.ganShiShen ? f.termWith(dy.ganShiShen) : t('dayun.beforeStart')}
              </Text>

              <Text style={styles.dyRange}>
                {t('dayun.ageRange', { start: dy.startAge, end: dy.endAge })}
              </Text>
              <Text style={styles.dyYearRange}>
                {dy.startYear}–{dy.endYear}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 当前选中大运的简要提示 + 10 个流年 */}
      {activeDaYun ? (
        <View style={styles.detailPanel}>
          <View style={styles.detailHeader}>
            <View style={styles.detailTitleRow}>
              <View style={styles.detailTitleLeft}>
                <Text style={styles.detailTitle}>
                  {activeDaYun.ganZhi
                    ? t('dayun.detailTitle', { gz: f.termWith(activeDaYun.ganZhi) })
                    : t('dayun.childhoodStage')}
                </Text>
                {activeDaYun.ganShiShen ? (
                  <Term
                    term={activeDaYun.ganShiShen}
                    label={f.termWith(activeDaYun.ganShiShen)}
                    category="十神"
                    variant="chip"
                    textStyle={styles.detailShiShenText}
                  />
                ) : (
                  <Term
                    term="童限"
                    label={t('dayun.childhood')}
                    category="术语"
                    variant="chip"
                    textStyle={styles.detailShiShenText}
                  />
                )}
              </View>
              <LevelSeal
                text={f.termWith(luck[activeDaYun.luck].label)}
                tone={activeDaYun.luck}
                variant="soft"
                size="xs"
              />
            </View>
            <Text style={styles.detailRange}>
              {t('dayun.detailRange', {
                startAge: activeDaYun.startAge,
                endAge: activeDaYun.endAge,
                startYear: activeDaYun.startYear,
                endYear: activeDaYun.endYear,
              })}
            </Text>
            {activeDaYun.hint ? <Text style={styles.detailHint}>{activeDaYun.hint}</Text> : null}
          </View>

          <View style={styles.divider} />

          {/* 流年列表 */}
          <View style={styles.liuNianList}>
            {activeDaYun.liuNian.map((ln, idx) => {
              const isThisYear = ln.year === currentYear;
              const lp = luck[ln.luck];
              const isLast = idx === activeDaYun.liuNian.length - 1;
              return (
                <View
                  key={ln.year}
                  style={[
                    styles.lnRow,
                    isThisYear && styles.lnRowCurrent,
                    isLast && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={styles.lnLeft}>
                    <View style={styles.lnYearRow}>
                      <Text style={[styles.lnYear, isThisYear && styles.lnYearCurrent]}>
                        {ln.year}
                      </Text>
                      <Text style={styles.lnAge}>{t('common.ageYears', { n: ln.age })}</Text>
                      {isThisYear ? (
                        <LevelSeal text={t('common.thisYear')} tone="tint" size="xs" />
                      ) : null}
                    </View>
                    <Text style={styles.lnHint}>{ln.hint}</Text>
                  </View>

                  <View style={styles.lnRight}>
                    <Text style={[styles.lnGanZhi, !isChinese && styles.lnGanZhiEn]}>
                      {f.termWith(ln.ganZhi)}
                    </Text>
                    <View style={styles.lnMetaRow}>
                      <Term
                        term={ln.ganShiShen}
                        label={f.termWith(ln.ganShiShen)}
                        category="十神"
                        variant="underline"
                        textStyle={styles.lnShiShen}
                      />
                      <View style={[styles.lnLuckDot, { backgroundColor: lp.soft }]}>
                        <Text style={[styles.lnLuckText, { color: lp.color }]}>
                          {f.termWith(lp.label)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    wrap: {
      gap: space.md,
    },
    startBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 4,
    },
    startTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    startTermText: {
      fontSize: 11.5,
      fontWeight: '600',
    },
    startDesc: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
    },
    startMeta: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    timelineRow: {
      gap: 8,
      paddingVertical: 2,
    },
    dyCard: {
      width: 84,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      borderWidth: 1.5,
      borderColor: 'transparent',
      paddingBottom: 9,
      paddingHorizontal: 6,
      alignItems: 'center',
      overflow: 'hidden',
    },
    dyCardWide: {
      width: 104,
      paddingHorizontal: 7,
    },
    dyCardSelected: {
      backgroundColor: colors.tintSoft,
      borderColor: colors.tint,
    },
    dyCardCurrent: {
      borderColor: colors.good,
    },
    dyTopBar: {
      width: '120%',
      height: 3,
      marginBottom: 5,
    },
    dyTopRow: {
      minHeight: 21,
      justifyContent: 'center',
      alignItems: 'center',
    },
    currentPill: {
      backgroundColor: colors.tint,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 4,
    },
    currentPillText: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.onTint,
    },
    dyLuckMini: {
      fontSize: 10.5,
      fontWeight: '700',
    },
    dyGanZhi: {
      fontFamily: Fonts.serif,
      fontSize: 20,
      fontWeight: '700',
      color: colors.label,
      marginTop: 2,
      letterSpacing: 1,
      textAlign: 'center',
    },
    dyGanZhiEn: {
      fontSize: 15,
      letterSpacing: 0,
      marginTop: 4,
    },
    dyGanZhiText: {
      fontFamily: Fonts.sans,
      fontSize: 13.5,
      lineHeight: 21,
      letterSpacing: 0,
      marginTop: 5,
      marginBottom: 2,
    },
    dyShiShen: {
      fontSize: 10.5,
      lineHeight: 14,
      color: colors.secondaryLabel,
      marginTop: 2,
      textAlign: 'center',
    },
    dyRange: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.label,
      marginTop: 5,
    },
    dyYearRange: {
      fontSize: 10,
      color: colors.secondaryLabel,
      marginTop: 1,
    },
    detailPanel: {
      backgroundColor: colors.background,
      borderRadius: radius.card,
      overflow: 'hidden',
    },
    detailHeader: {
      padding: 14,
      gap: 5,
    },
    detailTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
    },
    detailTitleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      flexShrink: 1,
    },
    detailTitle: {
      fontFamily: Fonts.serif,
      fontSize: 16,
      fontWeight: '700',
      color: colors.label,
    },
    detailShiShenText: {
      fontSize: 11.5,
      fontWeight: '600',
    },
    detailRange: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    detailHint: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
      marginTop: 2,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    liuNianList: {
      paddingVertical: 2,
    },
    lnRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 11,
      gap: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    lnRowCurrent: {
      backgroundColor: colors.tintSoft,
    },
    lnLeft: {
      flex: 1,
      gap: 3,
    },
    lnYearRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    lnYear: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.label,
    },
    lnYearCurrent: {
      color: colors.tint,
    },
    lnAge: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    lnHint: {
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    lnRight: {
      alignItems: 'flex-end',
      gap: 4,
    },
    lnGanZhi: {
      fontFamily: Fonts.serif,
      fontSize: 16,
      fontWeight: '700',
      color: colors.label,
      letterSpacing: 1,
    },
    lnGanZhiEn: {
      fontSize: 14.5,
      letterSpacing: 0,
    },
    lnMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    lnShiShen: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    lnLuckDot: {
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 5,
    },
    lnLuckText: {
      fontSize: 10.5,
      fontWeight: '700',
    },
  });
