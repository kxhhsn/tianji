import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { STRENGTH_BANDS, type Strength, type WuXing, type WuXingStats } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Polygon, Stop, Text as SvgText } from 'react-native-svg';

import { AnimatedNumber } from './InkMotion';
import { LevelSeal, Term } from './ui';

const ORDER: WuXing[] = ['木', '火', '土', '金', '水'];

// 刻度条分区与核心库旺衰阈值保持一致
const NEUTRAL_MIN = STRENGTH_BANDS.find((b) => b.level === '中和')!.min;
const NEUTRAL_MAX = STRENGTH_BANDS.find((b) => b.level === '偏强')!.min;

/** 五行力量：五边形雷达图 + 百分比条形与个数 + 缺项提示（支持浅深色 + 术语可点） */
export function WuXingChart({ stats }: { stats: WuXingStats }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const { colors, wuXing } = theme;

  const size = 212;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const maxR = isChinese ? 70 : 62;

  const angleFor = (idx: number) => ((idx * 72 - 90) * Math.PI) / 180;
  const pointAt = (idx: number, radius: number) => {
    const a = angleFor(idx);
    return { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
  };

  const maxPct = Math.max(45, ...ORDER.map((w) => stats.percent[w]));

  const dataPoints = ORDER.map((w, idx) => {
    const ratio = Math.max(0.08, Math.min(1, stats.percent[w] / maxPct));
    const pt = pointAt(idx, maxR * ratio);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const rings = [0.33, 0.66, 1];

  return (
    <View style={styles.wxContainer}>
      <View style={styles.wxTopRow}>
        {/* 雷达图 */}
        <View style={styles.radarWrap}>
          <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {rings.map((r) => {
              const pts = ORDER.map((_, i) => {
                const p = pointAt(i, maxR * r);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              }).join(' ');
              return (
                <Polygon
                  key={r}
                  points={pts}
                  fill="none"
                  stroke={colors.separator}
                  strokeOpacity={r === 1 ? 0.8 : 0.45}
                  strokeWidth={r === 1 ? 1.1 : 0.85}
                  strokeDasharray={r === 1 ? undefined : '3,3'}
                />
              );
            })}
            {ORDER.map((_, i) => {
              const p = pointAt(i, maxR);
              return (
                <Line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={p.x}
                  y2={p.y}
                  stroke={colors.separator}
                  strokeOpacity={0.5}
                  strokeWidth={0.85}
                />
              );
            })}
            <Polygon
              points={dataPoints}
              fill={colors.tintSoft}
              stroke={colors.tint}
              strokeWidth={2}
            />
            {ORDER.map((w, i) => {
              const ratio = Math.max(0.08, Math.min(1, stats.percent[w] / maxPct));
              const pt = pointAt(i, maxR * ratio);
              const lp = pointAt(i, maxR + (isChinese ? 20 : 22));
              const color = wuXing[w].color;
              return (
                <React.Fragment key={w}>
                  <Circle
                    cx={pt.x}
                    cy={pt.y}
                    r={3.8}
                    fill={color}
                    stroke={colors.surface}
                    strokeWidth={1.5}
                  />
                  <SvgText
                    x={lp.x}
                    y={lp.y + (isChinese ? 5 : 4)}
                    fontSize={isChinese ? 14 : 11.5}
                    fontWeight="700"
                    fill={color}
                    textAnchor="middle"
                  >
                    {f.termWith(w)}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>

        {/* 右侧条形分布 */}
        <View style={styles.barsWrap}>
          {ORDER.map((w) => {
            const pct = stats.percent[w];
            const cnt = stats.count[w];
            const palette = wuXing[w];
            const isMissing = stats.missing.includes(w);
            const isStrongest = stats.strongest === w;
            return (
              <View key={w} style={styles.barRow}>
                <View style={styles.barLabelRow}>
                  <View style={styles.barNameGroup}>
                    <Term
                      term={w}
                      category="五行"
                      label={f.termWith(w)}
                      variant="plain"
                      textStyle={[styles.barName, { color: palette.color }]}
                    />
                    <Text style={styles.barCount}>{t('chartsComp.count', { n: cnt })}</Text>
                    {isStrongest ? (
                      <View style={[styles.barTag, { backgroundColor: colors.tintSoft }]}>
                        <Text style={[styles.barTagText, { color: colors.tint }]}>
                          {t('chartsComp.strongest')}
                        </Text>
                      </View>
                    ) : null}
                    {isMissing ? (
                      <View style={[styles.barTag, { backgroundColor: colors.badSoft }]}>
                        <Text style={[styles.barTagText, { color: colors.bad }]}>
                          {t('chartsComp.missingTag')}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <AnimatedNumber value={pct} suffix="%" style={styles.barPct} />
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${Math.max(pct, pct > 0 ? 4 : 0)}%`,
                        backgroundColor: palette.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* 缺五行提示 / 五行俱全 */}
      {stats.missing.length > 0 ? (
        <View style={styles.missingBanner}>
          <LevelSeal
            text={t('chartsComp.missingSeal', {
              items: stats.missing.map((w) => f.termWith(w)).join(' / '),
            })}
            tone="tint"
            size="sm"
          />
          <Text style={styles.missingText}>
            {t('chartsComp.missingDesc', {
              items: stats.missing.map((w) => f.termWith(w)).join(' / '),
            })}
          </Text>
        </View>
      ) : (
        <View style={styles.completeBanner}>
          <Text style={styles.completeText}>
            {t('chartsComp.completeDesc', {
              strongest: f.termWith(stats.strongest),
              strongPct: stats.percent[stats.strongest],
              weakest: f.termWith(stats.weakest),
              weakPct: stats.percent[stats.weakest],
            })}
          </Text>
        </View>
      )}
    </View>
  );
}

/** 旺衰刻度仪表：0–100（中和区间取自 STRENGTH_BANDS），含得令/得地/得势（支持术语点击） */
export function StrengthMeter({ strength }: { strength: Strength }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const clamped = Math.max(0, Math.min(100, strength.score));
  const badges = [
    { label: '得令', sub: t('chartsComp.deLingSub'), active: strength.deLing },
    { label: '得地', sub: t('chartsComp.deDiSub'), active: strength.deDi },
    { label: '得势', sub: t('chartsComp.deShiSub'), active: strength.deShi },
  ];

  return (
    <View style={styles.strengthWrap}>
      <View style={styles.strengthTop}>
        <View style={styles.strengthScoreGroup}>
          <AnimatedNumber value={strength.score} style={styles.strengthScoreNum} />
          <Text style={styles.strengthScoreUnit}>/ 100</Text>
        </View>
        <Term
          term={strength.level}
          label={f.termWith(strength.level)}
          category="术语"
          variant="plain"
          textStyle={{ color: colors.tint }}
          style={styles.strengthLevelWrap}
        />
      </View>

      {/* 刻度条 */}
      <View style={styles.meterTrackWrap}>
        <View style={styles.meterTrack}>
          <View style={[styles.meterZone, { flex: NEUTRAL_MIN, backgroundColor: colors.badSoft }]} />
          <View
            style={[
              styles.meterZone,
              { flex: NEUTRAL_MAX - NEUTRAL_MIN, backgroundColor: colors.fill },
            ]}
          />
          <View
            style={[
              styles.meterZone,
              { flex: 100 - NEUTRAL_MAX, backgroundColor: colors.tintSoft },
            ]}
          />
        </View>
        <View style={[styles.meterNeutralTick, { start: `${(NEUTRAL_MIN + NEUTRAL_MAX) / 2}%` }]} />
        <View style={[styles.meterPointerWrap, { start: `${clamped}%` }]}>
          <View style={styles.meterPointerDot} />
        </View>
      </View>

      <View style={styles.meterLabels}>
        <Text style={styles.meterLabelText}>
          {t('chartsComp.strengthWeakEnd')}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.meterLabelText,
            { textAlign: 'center', color: colors.label, fontWeight: '600' },
          ]}
        >
          {t('chartsComp.strengthNeutral')}
        </Text>
        <Text style={styles.meterLabelText}>{t('chartsComp.strengthStrongEnd')}</Text>
      </View>

      {/* 得令 / 得地 / 得势 */}
      <View style={styles.triRow}>
        {badges.map((b) => (
          <View
            key={b.label}
            style={[styles.triItem, b.active ? styles.triItemActive : styles.triItemInactive]}
          >
            <View style={styles.triHeader}>
              <View
                style={[
                  styles.triDot,
                  { backgroundColor: b.active ? colors.tint : colors.tertiaryLabel },
                ]}
              />
              <Term
                term={b.label}
                label={f.termWith(b.label)}
                category="术语"
                variant="underline"
                textStyle={[
                  styles.triTitle,
                  { color: b.active ? colors.label : colors.secondaryLabel },
                ]}
              />
            </View>
            <Text style={styles.triSub}>
              {t('chartsComp.triSub', {
                status: b.active ? t('chartsComp.gained') : t('chartsComp.notGained'),
                sub: b.sub,
              })}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.strengthSummary}>{strength.summary}</Text>
    </View>
  );
}

/** Apple Fitness 风格分数圆环：圆头进度弧 + 中心大数字 + 底部方形印章 */
export function ScoreRing({
  score,
  level,
  accentColor,
  size = 108,
  caption,
  showSeal = true,
}: {
  score: number;
  level?: string;
  accentColor?: string;
  size?: number;
  caption?: string;
  showSeal?: boolean;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const resolvedCaption = caption ?? t('chartsComp.scoreCaption');
  const strokeColor = accentColor ?? colors.tint;
  const strokeWidth = Math.max(7, Math.round(size * 0.085));
  const r = (size - strokeWidth * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const dashOffset = circumference * (1 - pct);
  const gradId = `ringGrad-${size}-${Math.round(score)}`;

  return (
    <View style={styles.ringWrap}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={strokeColor} stopOpacity="1" />
              <Stop offset="1" stopColor={strokeColor} stopOpacity="0.72" />
            </LinearGradient>
          </Defs>
          {/* 底轨 */}
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={colors.fill}
            strokeWidth={strokeWidth}
          />
          {/* 进度弧（圆头） */}
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <AnimatedNumber
            value={score}
            style={[
              styles.ringScore,
              { color: colors.label, fontSize: Math.round(size * 0.3), lineHeight: Math.round(size * 0.34) },
            ]}
          />
          {resolvedCaption ? <Text style={styles.ringCaption}>{resolvedCaption}</Text> : null}
        </View>
      </View>
      {showSeal && level ? (
        <LevelSeal
          text={f.termWith(level)}
          color={strokeColor}
          size="sm"
          animated
          style={{ marginTop: -8 }}
        />
      ) : null}
    </View>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    wxContainer: {
      gap: space.md,
    },
    wxTopRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.lg,
    },
    radarWrap: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    barsWrap: {
      flex: 1,
      minWidth: 190,
      gap: 10,
    },
    barRow: {
      gap: 5,
    },
    barLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    barNameGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    barName: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
    },
    barCount: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    barTag: {
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 5,
    },
    barTagText: {
      fontSize: 10.5,
      fontWeight: '600',
    },
    barPct: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.label,
    },
    barTrack: {
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: 3.5,
    },
    missingBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.tintSoft,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    missingText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.label,
    },
    completeBanner: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    completeText: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    strengthWrap: {
      gap: space.md,
    },
    strengthTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    strengthScoreGroup: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 4,
    },
    strengthScoreNum: {
      fontSize: 32,
      fontWeight: '700',
      color: colors.label,
    },
    strengthScoreUnit: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    strengthLevelWrap: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 6,
      backgroundColor: colors.tintSoft,
    },
    meterTrackWrap: {
      position: 'relative',
      height: 22,
      justifyContent: 'center',
    },
    meterTrack: {
      flexDirection: 'row',
      height: 10,
      borderRadius: 5,
      overflow: 'hidden',
    },
    meterZone: {
      height: '100%',
    },
    meterNeutralTick: {
      position: 'absolute',
      width: 1.5,
      height: 16,
      backgroundColor: colors.secondaryLabel,
      top: 3,
      marginStart: -0.75,
    },
    meterPointerWrap: {
      position: 'absolute',
      top: 2,
      marginStart: -9,
      width: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    meterPointerDot: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: colors.tint,
      borderWidth: 2.5,
      borderColor: colors.surface,
    },
    meterLabels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6,
      marginTop: -6,
    },
    meterLabelText: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    triRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    triItem: {
      flex: 1,
      borderRadius: radius.input,
      paddingHorizontal: 10,
      paddingVertical: 9,
      gap: 4,
    },
    triItemActive: {
      backgroundColor: colors.tintSoft,
    },
    triItemInactive: {
      backgroundColor: colors.fillSecondary,
    },
    triHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    triDot: {
      width: 6.5,
      height: 6.5,
      borderRadius: 3.25,
    },
    triTitle: {
      fontSize: 14,
      fontWeight: '600',
    },
    triSub: {
      fontSize: 11,
      color: colors.secondaryLabel,
    },
    strengthSummary: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.secondaryLabel,
    },
    ringWrap: {
      alignItems: 'center',
    },
    ringCenter: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringScore: {
      fontWeight: '700',
    },
    ringCaption: {
      fontSize: 11,
      color: colors.secondaryLabel,
      marginTop: 1,
    },
  });
