import { AiReadingCard } from '@/components/AiReadingCard';
import { InkFadeIn, StampSeal } from '@/components/InkMotion';
import { PageScrollView } from '@/components/InkUI';
import {
  BambooStickIcon,
  Button,
  Card,
  CheckSymbol,
  ChevronDown,
  EmptyState,
  LevelSeal,
  ListRow,
  LoadingState,
  Sheet,
} from '@/components/ui';
import { Fonts, getLotLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiLotReading } from '@/lib/ai';
import { useDailyLot, useProfiles, useSelfProfile } from '@/lib/bazi';
import { useFormat, useLocale, useT, useTc } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { isLotDrawn, markLotDrawn } from '@/store/lotDraws';
import { useProfilesHydrated } from '@/store/profiles';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

/** SVG 精绘竹签筒 + 升起灵签动画组件 */
function BambooLotCylinder({
  shaking,
  risingStick,
}: {
  shaking: boolean;
  risingStick: boolean;
}) {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const tc = useTc();
  const rotate = useSharedValue(0);
  const translateX = useSharedValue(0);
  const stickY = useSharedValue(0);
  const stickOpacity = useSharedValue(0);

  useEffect(() => {
    if (shaking) {
      rotate.value = withSequence(
        withTiming(-11, { duration: 75 }),
        withTiming(11, { duration: 90 }),
        withTiming(-10, { duration: 85 }),
        withTiming(10, { duration: 85 }),
        withTiming(-7, { duration: 80 }),
        withTiming(7, { duration: 80 }),
        withTiming(-4, { duration: 75 }),
        withTiming(0, { duration: 100 }),
      );
      translateX.value = withSequence(
        withTiming(-6, { duration: 75 }),
        withTiming(6, { duration: 90 }),
        withTiming(-5, { duration: 85 }),
        withTiming(5, { duration: 85 }),
        withTiming(-3, { duration: 80 }),
        withTiming(3, { duration: 80 }),
        withTiming(0, { duration: 100 }),
      );
    } else {
      rotate.value = withSpring(0);
      translateX.value = withSpring(0);
    }
  }, [shaking, rotate, translateX]);

  useEffect(() => {
    if (risingStick) {
      stickOpacity.value = withTiming(1, { duration: 160 });
      stickY.value = withDelay(
        60,
        withTiming(-64, { duration: 520, easing: Easing.out(Easing.back(1.2)) }),
      );
    } else {
      stickOpacity.value = 0;
      stickY.value = 0;
    }
  }, [risingStick, stickOpacity, stickY]);

  const cupStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { rotate: `${rotate.value}deg` }],
  }));

  const stickStyle = useAnimatedStyle(() => ({
    opacity: stickOpacity.value,
    transform: [{ translateY: stickY.value }],
  }));

  return (
    <View style={styles.cylinderStage}>
      {/* 升起的选中竹签 */}
      <Animated.View style={[styles.risingStickWrap, stickStyle]} pointerEvents="none">
        <View style={styles.risingStickTip} />
        <View style={styles.risingStickBody}>
          <Text style={styles.risingStickText}>灵</Text>
          <Text style={styles.risingStickText}>签</Text>
        </View>
      </Animated.View>

      {/* 竹签筒主体 */}
      <Animated.View style={cupStyle}>
        <Svg width={176} height={224} viewBox="0 0 176 224">
          <Defs>
            <LinearGradient id="bambooBody" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#8E683F" />
              <Stop offset="0.32" stopColor="#BA925F" />
              <Stop offset="0.72" stopColor="#A67E4C" />
              <Stop offset="1" stopColor="#775531" />
            </LinearGradient>
            <LinearGradient id="stickGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#DFC79A" />
              <Stop offset="1" stopColor="#C3A16B" />
            </LinearGradient>
          </Defs>

          {/* 筒内多支露头竹签 */}
          {[
            { x: 56, y: 34, rot: -10 },
            { x: 68, y: 26, rot: -5 },
            { x: 80, y: 22, rot: -1 },
            { x: 92, y: 24, rot: 4 },
            { x: 104, y: 30, rot: 9 },
            { x: 112, y: 38, rot: 14 },
          ].map((s, idx) => (
            <Rect
              key={idx}
              x={s.x}
              y={s.y}
              width={9}
              height={74}
              rx={3}
              fill="url(#stickGrad)"
              stroke="#8E6E42"
              strokeWidth={0.8}
              transform={`rotate(${s.rot} ${s.x + 4} ${s.y + 68})`}
            />
          ))}

          {/* 筒口深影 */}
          <Ellipse cx={88} cy={88} rx={44} ry={12} fill="#4D351E" />

          {/* 签筒筒身 */}
          <Path
            d="M44 88 L50 198 C50 208 126 208 126 198 L132 88 Z"
            fill="url(#bambooBody)"
            stroke="#6C4C2B"
            strokeWidth={1.3}
          />

          {/* 筒口竹沿 */}
          <Ellipse
            cx={88}
            cy={88}
            rx={44}
            ry={11}
            fill="none"
            stroke="#D6B580"
            strokeWidth={2.4}
          />

          {/* 竹节箍线 */}
          <Path d="M46 124 Q88 134 130 124" stroke="#6E4E2D" strokeWidth={2.2} fill="none" />
          <Path d="M48 170 Q88 180 128 170" stroke="#6E4E2D" strokeWidth={2.2} fill="none" />

          {/* 中央朱砂方印「签」 */}
          <Rect
            x={71}
            y={131}
            width={34}
            height={34}
            rx={4}
            fill={colors.tint}
            stroke="#F6E9D7"
            strokeWidth={1.2}
          />
          <SvgText
            x={88}
            y={155}
            fontSize={20}
            fontWeight="700"
            fill={colors.onTint}
            textAnchor="middle"
          >
            {tc('签')}
          </SvgText>

          {/* 底部投影 */}
          <Ellipse
            cx={88}
            cy={214}
            rx={48}
            ry={6}
            fill={isDark ? 'rgba(0,0,0,0.45)' : 'rgba(31,26,23,0.12)'}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** 四句签诗：中文竖排书法感，英文四行横排 */
function VerticalPoem({ poem }: { poem: [string, string, string, string] }) {
  const styles = useThemedStyles(makeStyles);
  const { isRTL, contentLang } = useLocale();
  if (contentLang === 'en') {
    return (
      <View style={styles.poemFrame}>
        <View style={[styles.poemInnerBorder, styles.poemHorizontalInner]}>
          {poem.map((line, idx) => (
            <Text key={idx} style={styles.poemHorizontalLine}>
              {line}
            </Text>
          ))}
        </View>
      </View>
    );
  }
  // 传统竖排由右至左阅读，数组顺序反排显示让视觉更契合古帖习惯
  const columns = [...poem].reverse();
  return (
    <View style={styles.poemFrame}>
      <View style={styles.poemInnerBorder}>
        <View style={[styles.poemColumns, isRTL && styles.ltrRowInRtl]}>
          {columns.map((line, colIdx) => {
            const chars = Array.from(line.replace(/[，。！？、]/g, ''));
            return (
              <View
                key={`${line}-${colIdx}`}
                style={[styles.poemCol, colIdx > 0 && styles.poemColBorder]}
              >
                {chars.map((ch, charIdx) => (
                  <Text key={charIdx} style={styles.poemChar}>
                    {ch}
                  </Text>
                ))}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function LotScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const { profileId: paramProfileId } = useLocalSearchParams<{ profileId?: string }>();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const [chosenProfileId, setChosenProfileId] = useState<string | null>(paramProfileId ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeProfile = useMemo(() => {
    if (chosenProfileId) {
      const found = profiles.find((p) => p.id === chosenProfileId);
      if (found) return found;
    }
    return selfProfile ?? profiles[0];
  }, [chosenProfileId, profiles, selfProfile]);

  const dailyLot = useDailyLot(activeProfile?.id);
  const aiLot = useAiLotReading(activeProfile?.id);

  const ownerId = activeProfile?.id;
  const lotDate = dailyLot?.date;
  const drawKey = ownerId && lotDate ? `${ownerId}-${lotDate}` : null;

  const [drawnMap, setDrawnMap] = useState<Record<string, boolean>>({});
  const [loadedKeys, setLoadedKeys] = useState<Record<string, boolean>>({});
  const [shaking, setShaking] = useState(false);
  const [risingStick, setRisingStick] = useState(false);

  useEffect(() => {
    if (!ownerId || !lotDate) return;
    const key = `${ownerId}-${lotDate}`;
    let active = true;
    void isLotDrawn(ownerId, lotDate).then((drawn) => {
      if (!active) return;
      setDrawnMap((prev) => ({ ...prev, [key]: drawn }));
      setLoadedKeys((prev) => ({ ...prev, [key]: true }));
    });
    return () => {
      active = false;
    };
  }, [ownerId, lotDate]);

  const isLoaded = drawKey ? Boolean(loadedKeys[drawKey]) : true;
  const isDrawn = drawKey ? Boolean(drawnMap[drawKey]) : false;

  const handleDraw = () => {
    if (!ownerId || !lotDate || !drawKey || shaking || isDrawn) return;
    setShaking(true);

    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 220);
      setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 440);
    }

    setTimeout(() => {
      setShaking(false);
      setRisingStick(true);
      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }, 660);

    setTimeout(() => {
      setRisingStick(false);
      setDrawnMap((prev) => ({ ...prev, [drawKey]: true }));
      void markLotDrawn(ownerId, lotDate);
    }, 1260);
  };

  if (!hydrated) {
    return <LoadingState fullScreen label={t('lot.loading')} />;
  }

  if (!activeProfile || !dailyLot) {
    return (
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text={t('lot.emptySeal')} tone="tint" variant="outline" size="lg" />}
          title={t('charts.emptyTitle')}
          description={t('lot.emptyDesc')}
          actionTitle={t('common.goChart')}
          onAction={() => router.push('/new')}
        />
      </PageScrollView>
    );
  }

  const levelPalette = getLotLevelToken(dailyLot.lot.level, colors);
  const dateParts = dailyLot.date.split('-').map(Number);
  const lotDateDisplay =
    dateParts.length === 3 && !dateParts.some(Number.isNaN)
      ? f.date(dateParts[0], dateParts[1], dateParts[2])
      : dailyLot.date;

  return (
    <>
      <Stack.Screen options={{ title: t('nav.lot') }} />

      <PageScrollView>
        {/* 顶部命主切换 + 今日日期 */}
        <Card padded={false} delay={0}>
          <View style={styles.topRow}>
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [styles.whoBtn, pressed && { opacity: 0.72 }]}
            >
              <Text style={styles.whoPrefix}>{t('lot.seekerLabel')}</Text>
              <Text style={styles.whoName} numberOfLines={1}>
                {activeProfile.input.name?.trim() || t('common.unnamed')}
              </Text>
              {selfProfile?.id === activeProfile.id ? (
                <LevelSeal text={t('common.me')} tone="tint" size="xs" />
              ) : null}
              <ChevronDown size={14} color={colors.secondaryLabel} />
            </Pressable>

            <View style={styles.dateBadge}>
              <Text style={styles.dateBadgeText}>
                {lotDateDisplay} · {t('common.ganZhiDay', { gz: f.termWith(dailyLot.dayGanZhi) })}
              </Text>
            </View>
          </View>
        </Card>

        {/* 未求签：摇签仪式 */}
        {!isLoaded ? (
          <LoadingState label={t('lot.loadingStatus')} />
        ) : !isDrawn ? (
          <Card large style={styles.drawCard} delay={50}>
            <Text style={[styles.ritualTitle, !isChinese && { letterSpacing: 0 }]}>
              {t('lot.ritualTitle')}
            </Text>
            <Text style={styles.ritualSub}>{t('lot.ritualSub')}</Text>

            <BambooLotCylinder shaking={shaking} risingStick={risingStick} />

            <Button
              title={
                shaking
                  ? t('lot.shakingBtn')
                  : risingStick
                    ? t('lot.risingBtn')
                    : t('lot.drawBtn')
              }
              variant="filled"
              size="large"
              haptic
              disabled={shaking || risingStick}
              onPress={handleDraw}
              style={{ minWidth: 196 }}
            />
          </Card>
        ) : (
          <>
            {/* 签文展开卡片 */}
            <InkFadeIn delay={0} offsetY={10} duration={240}>
              <Card
                large
                category={t('lot.todayLotCat')}
                categoryColor={iconColors.yellow}
                categoryIcon={<BambooStickIcon size={15} color={iconColors.yellow} />}
                headerRight={
                  <Text style={styles.lotNoText}>{t('lot.lotNo', { no: dailyLot.lot.no })}</Text>
                }
                style={styles.lotResultCard}
              >
                {/* 标题 + 级别印章 */}
                <View style={styles.lotHeader}>
                  <Text style={[styles.lotTitle, !isChinese && { letterSpacing: 0 }]}>
                    {dailyLot.lot.title}
                  </Text>
                  <StampSeal delay={120} tiltDeg={-6}>
                    <LevelSeal
                      text={f.termWith(dailyLot.lot.level)}
                      color={levelPalette.color}
                      size="lg"
                    />
                  </StampSeal>
                </View>

                {/* 竖排四句七言签诗 */}
                <VerticalPoem poem={dailyLot.lot.poem} />

                {/* 结合个人命盘的专属提示 */}
                <View style={styles.personalHintBox}>
                  <LevelSeal
                    text={t('lot.chartMatchSeal')}
                    tone="tint"
                    variant="outline"
                    size="xs"
                  />
                  <Text style={styles.personalHintText}>{dailyLot.personalHint}</Text>
                </View>

                <View style={styles.divider} />

                {/* 解曰 */}
                <View style={styles.explainBlock}>
                  <Text style={[type.headline, styles.blockHeading]}>{t('lot.explainTitle')}</Text>
                  <Text style={[type.reading, styles.explainText]}>{dailyLot.lot.explain}</Text>
                </View>

                <View style={styles.divider} />

                {/* 四宜：事业 / 财运 / 感情 / 健康 */}
                <View style={styles.adviceBlock}>
                  <Text style={[type.headline, styles.blockHeading]}>{t('lot.adviceTitle')}</Text>
                  <View style={styles.adviceGrid}>
                    {(
                      [
                        { label: t('common.aspect.career'), value: dailyLot.lot.advice.career },
                        { label: t('common.aspect.wealth'), value: dailyLot.lot.advice.wealth },
                        { label: t('common.aspect.love'), value: dailyLot.lot.advice.love },
                        { label: t('common.aspect.health'), value: dailyLot.lot.advice.health },
                      ] as const
                    ).map((item) => (
                      <View key={item.label} style={styles.adviceCell}>
                        <Text style={styles.adviceLabel}>{item.label}</Text>
                        <Text style={styles.adviceVal}>{item.value}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Card>
            </InkFadeIn>

            {/* AI 解签 */}
            <InkFadeIn delay={90} offsetY={8} duration={200}>
              <AiReadingCard
                result={aiLot}
                title={t('lot.aiLotTitle')}
                subtitle={t('lot.aiLotSub')}
                actionLabel={t('lot.aiLotTitle')}
                estimateText={t('lot.aiLotEstimate')}
              />
            </InkFadeIn>
          </>
        )}

        {/* 切换求签人弹层 */}
        <Sheet
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title={t('lot.switchSeekerTitle')}
          subtitle={t('lot.switchSeekerSub')}
        >
          <ScrollView style={styles.pickerScroll}>
            {profiles.map((p, idx) => {
              const selected = activeProfile.id === p.id;
              const isSelf = selfProfile?.id === p.id;
              return (
                <ListRow
                  key={p.id}
                  title={p.input.name?.trim() || t('common.unnamed')}
                  titleColor={selected ? colors.tint : undefined}
                  titleAccessory={
                    <View style={styles.pickerTags}>
                      <Text style={styles.pickerGender}>
                        {p.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')}
                      </Text>
                      {isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
                    </View>
                  }
                  right={selected ? <CheckSymbol size={17} color={colors.tint} /> : undefined}
                  showSeparator={idx < profiles.length - 1}
                  onPress={() => {
                    setChosenProfileId(p.id);
                    setPickerOpen(false);
                  }}
                />
              );
            })}
          </ScrollView>
        </Sheet>
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingVertical: 12,
      gap: space.sm,
      flexWrap: 'wrap',
    },
    whoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 32,
    },
    whoPrefix: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    whoName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
      maxWidth: 140,
    },
    dateBadge: {
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    dateBadgeText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    drawCard: {
      alignItems: 'center',
      paddingVertical: space.xxl,
      gap: space.md,
    },
    ritualTitle: {
      fontFamily: Fonts.serif,
      fontSize: 21,
      fontWeight: '700',
      color: colors.label,
      letterSpacing: 1.5,
    },
    ritualSub: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
      textAlign: 'center',
      maxWidth: 300,
    },
    cylinderStage: {
      height: 244,
      alignItems: 'center',
      justifyContent: 'flex-end',
      position: 'relative',
      marginVertical: 4,
    },
    risingStickWrap: {
      position: 'absolute',
      top: 56,
      zIndex: 5,
      alignItems: 'center',
    },
    risingStickTip: {
      width: 24,
      height: 10,
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      backgroundColor: colors.tint,
    },
    risingStickBody: {
      width: 24,
      height: 82,
      backgroundColor: '#E5CFA2',
      borderWidth: 1,
      borderColor: '#A8864F',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    risingStickText: {
      fontFamily: Fonts.serif,
      fontSize: 13,
      fontWeight: '700',
      color: '#1F1A17',
    },
    lotResultCard: {
      gap: space.md,
    },
    lotNoText: {
      fontFamily: Fonts.serif,
      fontSize: 13,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    lotHeader: {
      alignItems: 'center',
      gap: 10,
      paddingVertical: 4,
    },
    lotTitle: {
      fontFamily: Fonts.serif,
      fontSize: 23,
      fontWeight: '700',
      color: colors.label,
      letterSpacing: 1.4,
      textAlign: 'center',
    },
    poemFrame: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.card,
      padding: 6,
    },
    poemInnerBorder: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.separator,
      borderRadius: radius.sm,
      paddingVertical: 20,
      paddingHorizontal: 10,
    },
    poemColumns: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'stretch',
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    poemCol: {
      flex: 1,
      maxWidth: 68,
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 6,
    },
    poemColBorder: {
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: colors.separator,
    },
    poemChar: {
      fontFamily: Fonts.serif,
      fontSize: 19,
      fontWeight: '700',
      color: colors.label,
      lineHeight: 25,
    },
    poemHorizontalInner: {
      paddingVertical: 18,
      paddingHorizontal: 16,
      gap: 8,
    },
    poemHorizontalLine: {
      fontFamily: Fonts.serif,
      fontSize: 16,
      fontStyle: 'italic',
      fontWeight: '600',
      color: colors.label,
      lineHeight: 24,
      textAlign: 'center',
    },
    personalHintBox: {
      backgroundColor: colors.tintSoft,
      borderRadius: radius.input,
      padding: 13,
      gap: 7,
    },
    personalHintText: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.label,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    blockHeading: {
      color: colors.label,
      marginBottom: 4,
    },
    explainBlock: {
      gap: 4,
    },
    explainText: {
      color: colors.label,
    },
    adviceBlock: {
      gap: 6,
    },
    adviceGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: space.sm,
    },
    adviceCell: {
      width: '47%',
      flexGrow: 1,
      minWidth: 138,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 12,
      gap: 4,
    },
    adviceLabel: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.tint,
    },
    adviceVal: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    pickerScroll: {
      maxHeight: 360,
    },
    pickerTags: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    pickerGender: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
  });
