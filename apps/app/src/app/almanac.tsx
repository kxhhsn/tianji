import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  CalendarIcon,
  Card,
  ChevronLeft,
  ChevronRight,
  LevelSeal,
  SunIcon,
} from '@/components/ui';
import { Fonts, Layout } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useAlmanac,
  useMonthCalendar,
  useProfiles,
  useSelfProfile,
  type CalendarCell,
} from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

const WEEKDAYS_MON = [1, 2, 3, 4, 5, 6, 0] as const;
const WEEKDAYS_SUN = [0, 1, 2, 3, 4, 5, 6] as const;

function formatDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function getCellSubLabel(cell: CalendarCell): { text: string; highlight: boolean } {
  if (cell.jieQi) return { text: cell.jieQi, highlight: true };
  if (cell.festivals.length > 0) return { text: cell.festivals[0], highlight: true };
  if (cell.lunarDay === '初一') return { text: cell.lunarMonth, highlight: false };
  return { text: cell.lunarDay, highlight: false };
}

export default function AlmanacScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const selfProfile = useSelfProfile();
  const profiles = useProfiles();
  const activeProfile = selfProfile ?? profiles[0];

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => formatDateStr(today), [today]);

  const [year, setYear] = useState(() => today.getFullYear());
  const [month, setMonth] = useState(() => today.getMonth() + 1);
  const [weekStartsOn, setWeekStartsOn] = useState<0 | 1>(1);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);

  const calendar = useMonthCalendar(year, month, weekStartsOn);
  const selectedDate = useMemo(() => parseDateStr(selectedDateStr), [selectedDateStr]);
  const almanac = useAlmanac(selectedDate);

  const selectedCell = useMemo(
    () => calendar.cells.find((c) => c.date === selectedDateStr),
    [calendar.cells, selectedDateStr],
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
    setSelectedDateStr(formatDateStr(d));
  };

  const jumpToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth() + 1);
    setSelectedDateStr(todayStr);
  };

  const weekHeaders = weekStartsOn === 1 ? WEEKDAYS_MON : WEEKDAYS_SUN;

  return (
    <PageScrollView maxWidth={Layout.wideDashboardWidth}>
      {/* 月历卡片 */}
      <Card padded={false}>
        {/* 顶部月份栏 */}
        <View style={styles.monthBar}>
          <Pressable
            onPress={() => shiftMonth(-1)}
            hitSlop={8}
            accessibilityLabel={t('almanac.prevMonthA11y')}
            style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.65 }]}
          >
            <ChevronLeft size={18} color={colors.label} />
          </Pressable>

          <View style={styles.monthCenter}>
            <Text style={styles.monthTitle}>{f.yearMonth(year, month)}</Text>
            <Text style={styles.monthSub}>
              {t('common.ganZhiYear', { gz: f.termWith(calendar.yearGanZhi) })} ·{' '}
              {t('common.zodiac', { z: f.termWith(calendar.shengXiao) })}
            </Text>
          </View>

          <View style={styles.monthRight}>
            <Pressable
              onPress={jumpToday}
              style={({ pressed }) => [styles.todayBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.todayBtnText}>{t('common.todayPlain')}</Text>
            </Pressable>
            <Pressable
              onPress={() => shiftMonth(1)}
              hitSlop={8}
              accessibilityLabel={t('almanac.nextMonthA11y')}
              style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.65 }]}
            >
              <ChevronRight size={18} color={colors.label} />
            </Pressable>
          </View>
        </View>

        {/* 星期头 */}
        <View style={styles.weekHeaderRow}>
          {weekHeaders.map((wd) => {
            const isWeekend = wd === 6 || wd === 0;
            return (
              <Text
                key={wd}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.weekHeaderText,
                  isWeekend && { color: colors.tint },
                ]}
              >
                {f.weekday(wd)}
              </Text>
            );
          })}
        </View>

        {/* 日期网格 */}
        <View style={styles.grid}>
          {calendar.cells.map((cell) => {
            const selected = cell.date === selectedDateStr;
            const sub = getCellSubLabel(cell);
            const isWeekend = cell.weekday === 0 || cell.weekday === 6;
            const isHuangDao = cell.tianShenType === '黄道';

            return (
              <Pressable
                key={cell.date}
                onPress={() => {
                  setSelectedDateStr(cell.date);
                  if (!cell.inMonth) {
                    const d = parseDateStr(cell.date);
                    setYear(d.getFullYear());
                    setMonth(d.getMonth() + 1);
                  }
                }}
                style={({ pressed }) => [
                  styles.dayCell,
                  selected && { backgroundColor: colors.tint },
                  !selected && cell.isToday && {
                    backgroundColor: colors.tintSoft,
                    borderColor: colors.tint,
                    borderWidth: 1,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                {/* 休 / 班角标 */}
                {cell.holiday ? (
                  <View
                    style={[
                      styles.holidayBadge,
                      {
                        backgroundColor: selected
                          ? 'rgba(255,255,255,0.24)'
                          : cell.holiday.work
                            ? colors.fill
                            : colors.tintSoft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.holidayBadgeText,
                        {
                          color: selected
                            ? colors.onTint
                            : cell.holiday.work
                              ? colors.secondaryLabel
                              : colors.tint,
                        },
                      ]}
                    >
                      {cell.holiday.work ? t('almanac.workBadge') : t('almanac.restBadge')}
                    </Text>
                  </View>
                ) : null}

                <Text
                  style={[
                    styles.dayNum,
                    !cell.inMonth && { color: colors.tertiaryLabel },
                    cell.inMonth && isWeekend && { color: colors.tint },
                    selected && { color: colors.onTint },
                  ]}
                >
                  {cell.day}
                </Text>

                <Text
                  numberOfLines={1}
                  style={[
                    styles.lunarSub,
                    !cell.inMonth && { color: colors.tertiaryLabel },
                    cell.inMonth && sub.highlight && { color: colors.tint, fontWeight: '600' },
                    selected && { color: colors.onTint },
                  ]}
                >
                  {sub.text}
                </Text>

                {/* 黄道日小点 */}
                <View
                  style={[
                    styles.huangDaoDot,
                    {
                      backgroundColor: isHuangDao
                        ? selected
                          ? colors.onTint
                          : colors.good
                        : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {/* 图例 + 节气条 */}
        <View style={styles.calendarFooter}>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.good }]} />
              <Text style={styles.legendText}>{t('almanac.huangDaoLegend')}</Text>
            </View>
            <Pressable
              onPress={() => setWeekStartsOn((w) => (w === 1 ? 0 : 1))}
              style={({ pressed }) => [styles.weekToggle, pressed && { opacity: 0.65 }]}
            >
              <Text style={styles.weekToggleText}>
                {weekStartsOn === 1 ? t('almanac.weekMon') : t('almanac.weekSun')}
              </Text>
            </Pressable>
          </View>

          {calendar.jieQi.length > 0 ? (
            <View style={styles.jieQiRow}>
              {calendar.jieQi.map((jq) => (
                <View key={jq.name} style={styles.jieQiPill}>
                  <Text style={styles.jieQiName}>{jq.name}</Text>
                  <Text style={styles.jieQiTime}>
                    {jq.date.slice(5)} {jq.time}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </Card>

      {/* 选中日黄历详情卡 */}
      <Card
        large
        category={t('almanac.selectedDayCard')}
        categoryColor={iconColors.orange}
        categoryIcon={<CalendarIcon size={15} color={iconColors.orange} />}
        headerRight={
          selectedCell ? (
            <LevelSeal
              text={
                selectedCell.tianShenType === '黄道'
                  ? t('almanac.tianShenHuang')
                  : t('almanac.tianShenHei')
              }
              tone={selectedCell.tianShenType === '黄道' ? 'good' : 'neutral'}
              variant="soft"
              size="xs"
            />
          ) : undefined
        }
      >
        <View style={styles.detailHead}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.detailDateBig}>
              {f.date(
                selectedDate.getFullYear(),
                selectedDate.getMonth() + 1,
                selectedDate.getDate(),
              )}{' '}
              {f.weekday(selectedDate.getDay())}
            </Text>
            <Text style={styles.detailLunar}>
              {t('chart.lunarLine', { text: almanac.lunarText })}
            </Text>
            <Text style={styles.detailGanZhi}>
              {t('common.ganZhiDate', {
                y: f.termWith(almanac.yearGanZhi),
                m: f.termWith(almanac.monthGanZhi),
                d: f.termWith(almanac.dayGanZhi),
              })}
            </Text>
          </View>
          {almanac.jieQi ? (
            <LevelSeal text={almanac.jieQi} tone="tint" size="sm" />
          ) : null}
        </View>

        {almanac.festivals.length > 0 ? (
          <View style={styles.festRow}>
            {almanac.festivals.map((fest) => (
              <View key={fest} style={styles.festPill}>
                <Text style={styles.festPillText}>{fest}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.hairline} />

        {/* 宜 */}
        <View style={styles.yiJiRow}>
          <LevelSeal text={t('today.yiSeal')} tone="good" size="sm" />
          <View style={styles.tagsWrap}>
            {(almanac.yi.length > 0 ? almanac.yi : [t('today.yiEmpty')]).map((item) => (
              <View key={item} style={[styles.tagChip, { backgroundColor: colors.goodSoft }]}>
                <Text style={[styles.tagChipText, { color: colors.good }]}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.hairline} />

        {/* 忌 */}
        <View style={styles.yiJiRow}>
          <LevelSeal text={t('today.jiSeal')} tone="bad" size="sm" />
          <View style={styles.tagsWrap}>
            {(almanac.ji.length > 0 ? almanac.ji : [t('today.jiEmpty')]).map((item) => (
              <View key={item} style={[styles.tagChip, { backgroundColor: colors.badSoft }]}>
                <Text style={[styles.tagChipText, { color: colors.bad }]}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.hairline} />

        {/* 冲煞 + 方位 */}
        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoBoxLabel}>{t('daily.chongSha')}</Text>
            <Text style={styles.infoBoxVal}>{almanac.chongSha}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoBoxLabel}>{t('almanac.luckyPositions')}</Text>
            <Text style={styles.infoBoxVal}>
              {t('almanac.posFormat', {
                xi: almanac.positions.xi,
                cai: almanac.positions.cai,
                fu: almanac.positions.fu,
              })}
            </Text>
          </View>
        </View>

        {/* 彭祖百忌 */}
        {almanac.pengZu.length > 0 ? (
          <View style={styles.subBlock}>
            <Text style={styles.subBlockLabel}>{t('daily.pengZu')}</Text>
            <Text style={[type.subheadline, styles.subBlockVal]}>
              {almanac.pengZu.join(' · ')}
            </Text>
          </View>
        ) : null}

        {/* 吉神宜趋 / 凶神宜忌 */}
        <View style={styles.shenGrid}>
          {almanac.jiShen.length > 0 ? (
            <View style={styles.shenCol}>
              <Text style={[styles.subBlockLabel, { color: colors.good }]}>
                {t('daily.jiShen')}
              </Text>
              <Text style={styles.shenVal}>{almanac.jiShen.join(' · ')}</Text>
            </View>
          ) : null}
          {almanac.xiongSha.length > 0 ? (
            <View style={styles.shenCol}>
              <Text style={[styles.subBlockLabel, { color: colors.bad }]}>
                {t('almanac.xiongShen')}
              </Text>
              <Text style={styles.shenVal}>{almanac.xiongSha.join(' · ')}</Text>
            </View>
          ) : null}
        </View>

        <Button
          title={t('almanac.viewMyFortune')}
          variant="filled"
          size="large"
          icon={<SunIcon size={17} color={colors.onTint} filled />}
          onPress={() =>
            router.push({
              pathname: '/daily',
              params: activeProfile
                ? { profileId: activeProfile.id, date: almanac.date }
                : { date: almanac.date },
            })
          }
          style={{ width: '100%', marginTop: 14 }}
        />
      </Card>
    </PageScrollView>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    monthBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    navBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthCenter: {
      alignItems: 'center',
      gap: 2,
    },
    monthTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.label,
    },
    monthSub: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    monthRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    todayBtn: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 9,
      backgroundColor: colors.tintSoft,
    },
    todayBtnText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    weekHeaderRow: {
      flexDirection: 'row',
      paddingHorizontal: 6,
      paddingTop: 10,
      paddingBottom: 6,
    },
    weekHeaderText: {
      flex: 1,
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 6,
      paddingBottom: 8,
    },
    dayCell: {
      width: '14.285%',
      minHeight: 54,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 5,
      paddingHorizontal: 2,
      gap: 2,
      position: 'relative',
    },
    holidayBadge: {
      position: 'absolute',
      top: 3,
      end: 3,
      minWidth: 14,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 3,
      paddingVertical: 0.5,
      borderRadius: 3,
    },
    holidayBadgeText: {
      fontSize: 8.5,
      fontWeight: '700',
    },
    dayNum: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.label,
    },
    lunarSub: {
      fontSize: 10,
      color: colors.secondaryLabel,
    },
    huangDaoDot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      marginTop: 1,
    },
    calendarFooter: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 8,
    },
    legendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    legendDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    legendText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    weekToggle: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: colors.fillSecondary,
    },
    weekToggleText: {
      fontSize: 11.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    jieQiRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    jieQiPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    jieQiName: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.tint,
    },
    jieQiTime: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    detailHead: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
    },
    detailDateBig: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.label,
    },
    detailLunar: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    detailGanZhi: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    festRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 10,
    },
    festPill: {
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: radius.pill,
    },
    festPillText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.tint,
    },
    hairline: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: 12,
    },
    yiJiRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    tagsWrap: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    tagChip: {
      paddingHorizontal: 9,
      paddingVertical: 3.5,
      borderRadius: 7,
    },
    tagChipText: {
      fontSize: 13,
      fontWeight: '500',
    },
    infoGrid: {
      gap: 8,
    },
    infoBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 9,
      gap: 3,
    },
    infoBoxLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    infoBoxVal: {
      fontSize: 14,
      color: colors.label,
      lineHeight: 20,
    },
    subBlock: {
      marginTop: 12,
      gap: 4,
    },
    subBlockLabel: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    subBlockVal: {
      color: colors.label,
      lineHeight: 21,
    },
    shenGrid: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 12,
    },
    shenCol: {
      flex: 1,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 10,
      gap: 4,
    },
    shenVal: {
      fontSize: 12.5,
      lineHeight: 19,
      color: colors.secondaryLabel,
    },
  });
