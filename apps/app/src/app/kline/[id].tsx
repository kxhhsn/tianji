import { AnimatedNumber } from '@/components/InkMotion';
import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  ChartTrendIcon,
  EmptyState,
  LevelSeal,
  LoadingState,
  SegmentedControl,
} from '@/components/ui';
import { luckToSealTone } from '@/components/ui2/tokens';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useLifeChart, useProfile, type LifeYearPoint } from '@/lib/bazi';
import { useFormat, useLocale, useT, useTc } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Polyline,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

const CHART_HEIGHT = 256;
const PAD_TOP = 34;
const PAD_BOTTOM = 30;
const PLOT_HEIGHT = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
const PAD_LEFT = 10;
const PAD_RIGHT = 14;

function scoreToY(score: number): number {
  const clamped = Math.max(0, Math.min(100, score));
  return PAD_TOP + ((100 - clamped) / 100) * PLOT_HEIGHT;
}

interface DaYunBand {
  label: string;
  isChildhood: boolean;
  startIdx: number;
  endIdx: number;
}

function computeBands(points: LifeYearPoint[]): DaYunBand[] {
  const bands: DaYunBand[] = [];
  for (let i = 0; i < points.length; i++) {
    const isChildhood = !points[i].daYunGanZhi;
    const label = points[i].daYunGanZhi || '童限';
    const last = bands[bands.length - 1];
    if (last && last.label === label) {
      last.endIdx = i;
    } else {
      bands.push({ label, isChildhood, startIdx: i, endIdx: i });
    }
  }
  return bands;
}

/** 12 个流月小折线图 */
function MonthlyMiniChart({
  months,
  selectedMonthIdx,
  onSelectMonth,
}: {
  months: LifeYearPoint['months'];
  selectedMonthIdx: number | null;
  onSelectMonth: (idx: number) => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const tc = useTc();
  const { isChinese } = useLocale();

  const w = 320;
  const h = 112;
  const padL = 16;
  const padR = 16;
  const padT = 18;
  const padB = 24;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const scores = months.map((m) => m.score);
  const minS = Math.max(0, Math.min(...scores, 35) - 8);
  const maxS = Math.min(100, Math.max(...scores, 75) + 8);
  const span = Math.max(12, maxS - minS);

  const coords = months.map((m, idx) => {
    const x = padL + (months.length > 1 ? (idx / (months.length - 1)) * plotW : plotW / 2);
    const y = padT + ((maxS - m.score) / span) * plotH;
    return { x, y, ...m };
  });

  const linePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaD =
    coords.length > 0
      ? `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
        coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ') +
        ` L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const active =
    selectedMonthIdx !== null && months[selectedMonthIdx] ? months[selectedMonthIdx] : null;

  return (
    <View style={styles.monthChartWrap}>
      <View style={styles.monthChartHead}>
        <Text style={styles.monthChartTitle}>{t('kline.monthsTitle')}</Text>
        <Text style={styles.monthChartHint}>
          {active
            ? t('kline.monthsSelected', {
                label: active.label,
                gz: f.termWith(active.ganZhi),
                score: active.score,
              })
            : t('kline.monthsHint')}
        </Text>
      </View>

      <View style={[styles.monthSvgBox, { direction: 'ltr' }]}>
        <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} style={{ direction: 'ltr' }}>
          <Defs>
            <LinearGradient id="monthAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.tint} stopOpacity="0.22" />
              <Stop offset="1" stopColor={colors.tint} stopOpacity="0.01" />
            </LinearGradient>
          </Defs>

          {/* 参考虚线 */}
          {[0.25, 0.5, 0.75].map((r) => (
            <Line
              key={r}
              x1={padL}
              y1={padT + plotH * r}
              x2={w - padR}
              y2={padT + plotH * r}
              stroke={colors.separator}
              strokeOpacity={0.5}
              strokeWidth={0.8}
              strokeDasharray="3,3"
            />
          ))}

          {areaD ? <Path d={areaD} fill="url(#monthAreaGrad)" /> : null}
          {linePts ? (
            <Polyline
              points={linePts}
              fill="none"
              stroke={colors.tint}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null}

          {coords.map((c, idx) => {
            const isSel = selectedMonthIdx === idx;
            return (
              <React.Fragment key={c.label}>
                <Circle
                  cx={c.x}
                  cy={c.y}
                  r={isSel ? 4.5 : 2.8}
                  fill={isSel ? colors.tint : colors.surface}
                  stroke={colors.tint}
                  strokeWidth={1.6}
                />
                {isSel ? (
                  <SvgText
                    x={c.x}
                    y={Math.max(11, c.y - 7)}
                    fontSize={10}
                    fontWeight="700"
                    fill={colors.tint}
                    textAnchor="middle"
                  >
                    {c.score}
                  </SvgText>
                ) : null}
                <SvgText
                  x={c.x}
                  y={h - 6}
                  fontSize={9.5}
                  fill={isSel ? colors.tint : colors.secondaryLabel}
                  fontWeight={isSel ? '700' : '400'}
                  textAnchor="middle"
                >
                  {isChinese ? tc(c.label.replace('月', '')) : String(idx + 1)}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>

        {/* 点击热区（保证三端准确点击） */}
        <View style={styles.monthHitRow}>
          {months.map((m, idx) => (
            <Pressable
              key={m.label}
              onPress={() => onSelectMonth(idx)}
              style={styles.monthHitCell}
              accessibilityLabel={t('kline.monthA11y', { label: m.label, score: m.score })}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export default function KLineScreen() {
  const { colors, iconColors, luck, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const tc = useTc();
  const { isChinese } = useLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const data = useLifeChart(id);

  const [rangeMode, setRangeMode] = useState<'life' | 'recent20'>('life');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const upColor = colors.tint;
  const downColor = colors.bad;

  const rangeOptions = useMemo(
    () => [
      { value: 'life' as const, label: t('kline.rangeLife') },
      { value: 'recent20' as const, label: t('kline.rangeRecent20') },
    ],
    [t],
  );

  const visiblePoints = useMemo(() => {
    if (!data) return [];
    if (rangeMode === 'life') return data.points;
    const curIdx = data.points.findIndex((p) => p.isCurrent);
    const anchor = curIdx >= 0 ? curIdx : Math.floor(data.points.length / 2);
    const start = Math.max(0, Math.min(anchor - 5, data.points.length - 20));
    return data.points.slice(start, start + 20);
  }, [data, rangeMode]);

  const bands = useMemo(() => computeBands(visiblePoints), [visiblePoints]);

  const activePoint: LifeYearPoint | undefined = useMemo(() => {
    if (visiblePoints.length === 0) return undefined;
    if (selectedYear !== null) {
      const found = visiblePoints.find((p) => p.year === selectedYear);
      if (found) return found;
    }
    return visiblePoints.find((p) => p.isCurrent) ?? visiblePoints[0];
  }, [visiblePoints, selectedYear]);

  const stepWidth = rangeMode === 'recent20' ? 28 : 16;
  const bodyWidth = rangeMode === 'recent20' ? 14 : 8.5;
  const svgWidth = Math.max(320, PAD_LEFT + PAD_RIGHT + visiblePoints.length * stepWidth);

  // 初始或切换视图时自动定位到今年附近
  useEffect(() => {
    if (!data || visiblePoints.length === 0) return;
    const curIdx = visiblePoints.findIndex((p) => p.isCurrent);
    if (curIdx < 0) return;
    const targetX = Math.max(0, PAD_LEFT + curIdx * stepWidth - 130);
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: targetX, animated: false });
    }, 60);
    return () => clearTimeout(timer);
  }, [data, rangeMode, stepWidth, visiblePoints]);

  if (!hydrated) {
    return <LoadingState fullScreen label={t('kline.loading')} />;
  }

  if (!profile || !data) {
    return (
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text={t('kline.emptySeal')} tone="neutral" variant="outline" size="lg" />}
          title={t('kline.emptyTitle')}
          description={t('kline.emptyDesc')}
          actionTitle={t('common.backHome')}
          onAction={() => router.replace('/')}
        />
      </PageScrollView>
    );
  }

  const displayName = profile.input.name?.trim() || t('common.unnamed');
  const delta = activePoint ? Math.round((activePoint.close - activePoint.open) * 10) / 10 : 0;
  const scoreSuffix = t('common.scorePoints', { n: '' });

  return (
    <>
      <Stack.Screen options={{ title: t('kline.titleNamed', { name: displayName }) }} />

      <PageScrollView>
        {/* 1. 顶部概览 + 高点低谷 + 视图切换 */}
        <Card
          large
          delay={0}
          category={t('kline.overviewCat')}
          categoryColor={iconColors.cinnabar}
          categoryIcon={<ChartTrendIcon size={15} color={iconColors.cinnabar} />}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('kline.overviewRight')}
            </Text>
          }
        >
          <SegmentedControl
            options={rangeOptions}
            value={rangeMode}
            onChange={setRangeMode}
            size="sm"
            style={styles.segment}
          />

          <Text style={[type.callout, styles.summaryText]}>{data.summary}</Text>

          <View style={styles.statRow}>
            <Pressable
              onPress={() => {
                setRangeMode('life');
                setSelectedYear(data.peak.year);
                setSelectedMonthIdx(null);
              }}
              style={({ pressed }) => [
                styles.statBox,
                styles.statPeak,
                pressed && { opacity: 0.78 },
              ]}
            >
              <Text style={styles.statLabel}>{t('kline.peakLabel')}</Text>
              <View style={styles.statValRow}>
                <Text style={[styles.statYear, { color: upColor }]}>
                  {t('common.yearNumCompact', { year: data.peak.year })}
                </Text>
                <Text style={styles.statAge}>{t('common.ageYears', { n: data.peak.age })}</Text>
              </View>
              <AnimatedNumber
                value={data.peak.score}
                suffix={scoreSuffix}
                style={[styles.statScore, { color: upColor }]}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                setRangeMode('life');
                setSelectedYear(data.trough.year);
                setSelectedMonthIdx(null);
              }}
              style={({ pressed }) => [
                styles.statBox,
                styles.statTrough,
                pressed && { opacity: 0.78 },
              ]}
            >
              <Text style={styles.statLabel}>{t('kline.troughLabel')}</Text>
              <View style={styles.statValRow}>
                <Text style={[styles.statYear, { color: downColor }]}>
                  {t('common.yearNumCompact', { year: data.trough.year })}
                </Text>
                <Text style={styles.statAge}>{t('common.ageYears', { n: data.trough.age })}</Text>
              </View>
              <AnimatedNumber
                value={data.trough.score}
                suffix={scoreSuffix}
                style={[styles.statScore, { color: downColor }]}
              />
            </Pressable>
          </View>
        </Card>

        {/* 2. 可横向滑动的蜡烛图 */}
        <Card padded={false} delay={50}>
          <View style={styles.chartCardHead}>
            <Text style={styles.chartHintText}>{t('kline.chartHint')}</Text>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: upColor }]} />
                <Text style={styles.legendText}>{t('kline.upLegend')}</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: downColor }]} />
                <Text style={styles.legendText}>{t('kline.downLegend')}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.chartContainer, { direction: 'ltr' }]}>
            {/* 左侧固定 Y 轴刻度 */}
            <View style={styles.yAxis}>
              {[100, 75, 50, 25, 0].map((v) => (
                <Text key={v} style={styles.yAxisLabel}>
                  {v}
                </Text>
              ))}
            </View>

            <ScrollView
              ref={scrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chartScroll}
            >
              <View style={{ width: svgWidth, height: CHART_HEIGHT, position: 'relative' }}>
                <Svg width={svgWidth} height={CHART_HEIGHT} style={{ direction: 'ltr' }}>
                  {/* 大运交替背景分段 + 顶部大运干支标签 */}
                  {bands.map((b, bIdx) => {
                    const x1 = PAD_LEFT + b.startIdx * stepWidth;
                    const x2 = PAD_LEFT + (b.endIdx + 1) * stepWidth;
                    const bandW = x2 - x1;
                    const cx = x1 + bandW / 2;
                    return (
                      <React.Fragment key={`${b.label}-${b.startIdx}`}>
                        {bIdx % 2 === 1 ? (
                          <Rect
                            x={x1}
                            y={0}
                            width={bandW}
                            height={CHART_HEIGHT - PAD_BOTTOM}
                            fill={colors.fillSecondary}
                          />
                        ) : null}
                        {bIdx > 0 ? (
                          <Line
                            x1={x1}
                            y1={0}
                            x2={x1}
                            y2={CHART_HEIGHT - PAD_BOTTOM}
                            stroke={colors.separator}
                            strokeOpacity={0.55}
                            strokeWidth={0.8}
                          />
                        ) : null}
                        {bandW >= (isChinese ? 26 : 44) ? (
                          <SvgText
                            x={cx}
                            y={15}
                            fontSize={10.5}
                            fontWeight="600"
                            fill={colors.secondaryLabel}
                            textAnchor="middle"
                          >
                            {b.isChildhood ? tc(t('dayun.childhood')) : f.termWith(b.label)}
                          </SvgText>
                        ) : null}
                      </React.Fragment>
                    );
                  })}

                  {/* 水平网格线 */}
                  {[25, 50, 75].map((score) => {
                    const y = scoreToY(score);
                    return (
                      <Line
                        key={score}
                        x1={0}
                        y1={y}
                        x2={svgWidth}
                        y2={y}
                        stroke={colors.separator}
                        strokeOpacity={0.45}
                        strokeWidth={0.75}
                        strokeDasharray={score === 50 ? undefined : '3,3'}
                      />
                    );
                  })}

                  {/* 每一年蜡烛 */}
                  {visiblePoints.map((pt, idx) => {
                    const cx = PAD_LEFT + idx * stepWidth + stepWidth / 2;
                    const isUp = pt.close >= pt.open;
                    const color = isUp ? upColor : downColor;
                    const yHigh = scoreToY(pt.high);
                    const yLow = scoreToY(pt.low);
                    const yOpen = scoreToY(pt.open);
                    const yClose = scoreToY(pt.close);
                    const bodyTop = Math.min(yOpen, yClose);
                    const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
                    const isSelected = activePoint?.year === pt.year;
                    const isPeak = pt.year === data.peak.year;
                    const isTrough = pt.year === data.trough.year;
                    const showYearTick =
                      rangeMode === 'recent20'
                        ? idx % 2 === 0 || pt.isCurrent
                        : pt.year % 10 === 0 || pt.isCurrent;

                    return (
                      <React.Fragment key={pt.year}>
                        {/* 选中高亮列 */}
                        {isSelected ? (
                          <Rect
                            x={cx - stepWidth / 2}
                            y={22}
                            width={stepWidth}
                            height={CHART_HEIGHT - PAD_BOTTOM - 22}
                            fill={colors.tintSoft}
                          />
                        ) : null}

                        {/* 今年虚线 */}
                        {pt.isCurrent ? (
                          <Line
                            x1={cx}
                            y1={22}
                            x2={cx}
                            y2={CHART_HEIGHT - PAD_BOTTOM}
                            stroke={colors.tint}
                            strokeWidth={1}
                            strokeDasharray="3,2"
                          />
                        ) : null}

                        {/* 上下影线 */}
                        <Line
                          x1={cx}
                          y1={yHigh}
                          x2={cx}
                          y2={yLow}
                          stroke={color}
                          strokeWidth={1.3}
                        />

                        {/* 蜡烛实体 */}
                        <Rect
                          x={cx - bodyWidth / 2}
                          y={bodyTop}
                          width={bodyWidth}
                          height={bodyH}
                          rx={1.5}
                          fill={color}
                          stroke={isSelected ? colors.label : color}
                          strokeWidth={isSelected ? 1 : 0}
                        />

                        {/* 高点/低谷角标 */}
                        {isPeak ? (
                          <SvgText
                            x={cx}
                            y={Math.max(27, yHigh - 4)}
                            fontSize={9.5}
                            fontWeight="700"
                            fill={upColor}
                            textAnchor="middle"
                          >
                            {tc(t('kline.peakMark'))}
                          </SvgText>
                        ) : null}
                        {isTrough ? (
                          <SvgText
                            x={cx}
                            y={Math.min(CHART_HEIGHT - PAD_BOTTOM - 2, yLow + 10)}
                            fontSize={9.5}
                            fontWeight="700"
                            fill={downColor}
                            textAnchor="middle"
                          >
                            {tc(t('kline.troughMark'))}
                          </SvgText>
                        ) : null}

                        {/* X 轴年份刻度 */}
                        {showYearTick ? (
                          <SvgText
                            x={cx}
                            y={CHART_HEIGHT - 10}
                            fontSize={9.5}
                            fontWeight={pt.isCurrent ? '700' : '400'}
                            fill={pt.isCurrent ? colors.tint : colors.secondaryLabel}
                            textAnchor="middle"
                          >
                            {pt.isCurrent ? tc(t('common.thisYear')) : String(pt.year)}
                          </SvgText>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </Svg>

                {/* 透明精准点击层 */}
                <View
                  style={[
                    styles.hitOverlay,
                    { left: PAD_LEFT, width: visiblePoints.length * stepWidth },
                  ]}
                >
                  {visiblePoints.map((pt) => (
                    <Pressable
                      key={pt.year}
                      onPress={() => {
                        setSelectedYear(pt.year);
                        setSelectedMonthIdx(null);
                      }}
                      style={{ width: stepWidth, height: CHART_HEIGHT }}
                      accessibilityLabel={t('kline.barA11y', {
                        year: pt.year,
                        gz: f.termWith(pt.ganZhi),
                        close: pt.close,
                      })}
                    />
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        </Card>

        {/* 3. 选中年份的详情面板 */}
        {activePoint ? (
          <Card delay={100}>
            <View style={styles.detailHead}>
              <View style={styles.detailTitleGroup}>
                <Text style={styles.detailYear}>
                  {t('common.yearNum', { year: activePoint.year })}
                </Text>
                <View style={styles.detailAgePill}>
                  <Text style={styles.detailAge}>
                    {t('common.ageYearsSpaced', { n: activePoint.age })}
                  </Text>
                </View>
                <Text style={styles.detailGanZhi}>{f.termWith(activePoint.ganZhi)}</Text>
                {activePoint.isCurrent ? (
                  <LevelSeal text={t('common.thisYear')} tone="tint" size="xs" />
                ) : null}
              </View>
              <LevelSeal
                text={f.termWith(luck[activePoint.luck].label)}
                tone={luckToSealTone(activePoint.luck)}
                variant="soft"
                size="sm"
              />
            </View>

            <View style={styles.detailSubRow}>
              <Text style={styles.detailSubText}>
                {t('kline.detailDaYun', {
                  val: activePoint.daYunGanZhi
                    ? isChinese
                      ? t('dayun.detailTitle', { gz: activePoint.daYunGanZhi })
                      : f.termWith(activePoint.daYunGanZhi)
                    : t('dayun.childhoodStage'),
                })}
              </Text>
              <Text
                style={[
                  styles.detailDelta,
                  { color: delta >= 0 ? upColor : downColor },
                ]}
              >
                {delta >= 0 ? `▲ +${delta}` : `▼ ${delta}`}
              </Text>
            </View>

            {/* OHLC 四价 */}
            <View style={styles.ohlcRow}>
              {[
                { label: t('kline.ohlcOpen'), val: activePoint.open, color: colors.label },
                {
                  label: t('kline.ohlcClose'),
                  val: activePoint.close,
                  color: activePoint.close >= activePoint.open ? upColor : downColor,
                },
                { label: t('kline.ohlcHigh'), val: activePoint.high, color: upColor },
                { label: t('kline.ohlcLow'), val: activePoint.low, color: downColor },
              ].map((item) => (
                <View key={item.label} style={styles.ohlcCell}>
                  <Text style={styles.ohlcLabel}>{item.label}</Text>
                  <Text style={[styles.ohlcVal, { color: item.color }]}>{item.val}</Text>
                </View>
              ))}
            </View>

            {/* 流年简评 */}
            <View style={styles.hintBox}>
              <Text style={styles.hintText}>{activePoint.hint}</Text>
            </View>

            <View style={styles.sectionDivider} />

            {/* 12 个流月折线 */}
            <MonthlyMiniChart
              months={activePoint.months}
              selectedMonthIdx={selectedMonthIdx}
              onSelectMonth={(idx) =>
                setSelectedMonthIdx((prev) => (prev === idx ? null : idx))
              }
            />
          </Card>
        ) : null}
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    segment: {
      marginBottom: space.md,
    },
    summaryText: {
      color: colors.label,
      lineHeight: 23,
      marginBottom: space.md,
    },
    statRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    statBox: {
      flex: 1,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      paddingVertical: 11,
      gap: 4,
    },
    statPeak: {
      backgroundColor: colors.tintSoft,
    },
    statTrough: {
      backgroundColor: colors.badSoft,
    },
    statLabel: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    statValRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    statYear: {
      fontSize: 17,
      fontWeight: '700',
    },
    statAge: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    statScore: {
      fontSize: 13.5,
      fontWeight: '700',
    },
    chartCardHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingTop: 14,
      paddingBottom: 8,
      gap: 8,
      flexWrap: 'wrap',
    },
    chartHintText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    legendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    legendDot: {
      width: 8,
      height: 8,
      borderRadius: 2,
    },
    legendText: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    chartContainer: {
      flexDirection: 'row',
      alignItems: 'stretch',
      paddingBottom: 10,
    },
    yAxis: {
      width: 32,
      height: CHART_HEIGHT,
      paddingTop: PAD_TOP - 6,
      paddingBottom: PAD_BOTTOM - 4,
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingRight: 5,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: colors.separator,
    },
    yAxisLabel: {
      fontSize: 10,
      color: colors.tertiaryLabel,
    },
    chartScroll: {
      flex: 1,
    },
    hitOverlay: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      flexDirection: 'row',
    },
    detailHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      flexWrap: 'wrap',
    },
    detailTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    detailYear: {
      fontSize: 21,
      fontWeight: '700',
      color: colors.label,
    },
    detailAgePill: {
      backgroundColor: colors.fill,
      paddingHorizontal: 8,
      paddingVertical: 2.5,
      borderRadius: radius.xs,
    },
    detailAge: {
      fontSize: 12.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    detailGanZhi: {
      fontFamily: Fonts.serif,
      fontSize: 18,
      fontWeight: '700',
      color: colors.tint,
      letterSpacing: 1,
    },
    detailSubRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 6,
      marginBottom: space.md,
    },
    detailSubText: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    detailDelta: {
      fontSize: 13,
      fontWeight: '700',
    },
    ohlcRow: {
      flexDirection: 'row',
      gap: space.sm,
      marginBottom: space.md,
    },
    ohlcCell: {
      flex: 1,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingVertical: 9,
      alignItems: 'center',
      gap: 3,
    },
    ohlcLabel: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    ohlcVal: {
      fontSize: 16.5,
      fontWeight: '700',
    },
    hintBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    hintText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.label,
    },
    sectionDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: space.md,
    },
    monthChartWrap: {
      gap: 8,
    },
    monthChartHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    monthChartTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    monthChartHint: {
      fontSize: 12.5,
      color: colors.tint,
      fontWeight: '600',
    },
    monthSvgBox: {
      position: 'relative',
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingVertical: 4,
    },
    monthHitRow: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      flexDirection: 'row',
    },
    monthHitCell: {
      flex: 1,
    },
  });
