import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  EmptyState,
  HeartsRingsIcon,
  LevelSeal,
  LoadingState,
  SparklesIcon,
} from '@/components/ui';
import { getHeHunLevelToken, luckToSealTone } from '@/components/ui2/tokens';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useChart, useHeHun, type BaziChart } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

function PersonMiniCard({
  role,
  chart,
  profileId,
}: {
  role: 'a' | 'b';
  chart: BaziChart;
  profileId: string;
}) {
  const { colors, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const roleLabel = role === 'a' ? t('hehun.partyA') : t('hehun.partyB');
  const name = chart.input.name?.trim() || roleLabel;
  return (
    <Pressable
      onPress={() => router.push(`/chart/${profileId}`)}
      style={({ pressed }) => [styles.personCard, pressed && { opacity: 0.76 }]}
    >
      <View style={styles.personTop}>
        <View style={styles.personRoleBadge}>
          <Text style={styles.personRoleText}>{roleLabel}</Text>
        </View>
        <Text style={styles.personGender} numberOfLines={2}>
          {chart.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')} ·{' '}
          {t('common.zodiac', { z: f.termWith(chart.shengXiao) })}
        </Text>
      </View>
      <Text style={styles.personName} numberOfLines={1}>
        {name}
      </Text>
      <View style={styles.miniPillars}>
        {chart.pillars.map((p) => (
          <View key={p.key} style={styles.miniPillarCol}>
            <Text
              style={[
                styles.miniChar,
                !isChinese && styles.miniCharLatin,
                { color: wuXing[p.ganWuXing].color },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {f.termWith(p.gan)}
            </Text>
            <Text
              style={[
                styles.miniChar,
                !isChinese && styles.miniCharLatin,
                { color: wuXing[p.zhiWuXing].color },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {f.termWith(p.zhi)}
            </Text>
          </View>
        ))}
        {chart.timeUnknown ? (
          <View style={styles.miniPillarCol}>
            <Text style={[styles.miniChar, { color: colors.tertiaryLabel }]}>?</Text>
            <Text style={[styles.miniChar, { color: colors.tertiaryLabel }]}>?</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function HeHunResultScreen() {
  const theme = useTheme();
  const { colors, iconColors, luck, type } = theme;
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { a, b } = useLocalSearchParams<{ a?: string; b?: string }>();
  const hydrated = useProfilesHydrated();
  const chartA = useChart(a);
  const chartB = useChart(b);
  const result = useHeHun(a, b);

  if (!hydrated) {
    return <LoadingState fullScreen label={t('hehun.resultLoading')} />;
  }

  if (!result || chartA?.status !== 'ok' || chartB?.status !== 'ok' || !a || !b) {
    return (
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text={t('hehun.seal')} tone="neutral" variant="outline" size="lg" />}
          title={t('hehun.resultErrorTitle')}
          description={t('hehun.resultErrorDesc')}
          actionTitle={t('hehun.resultBackBtn')}
          onAction={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/hehun');
            }
          }}
        />
      </PageScrollView>
    );
  }

  const levelPalette = getHeHunLevelToken(result.level, theme);

  return (
    <PageScrollView>
      {/* 顶部两人四柱简写 */}
      <Card delay={0}>
        <View style={styles.coupleRow}>
          <PersonMiniCard role="a" chart={chartA.chart} profileId={a} />
          <View style={styles.ringsCenter}>
            <HeartsRingsIcon size={22} color={colors.tint} />
          </View>
          <PersonMiniCard role="b" chart={chartB.chart} profileId={b} />
        </View>
      </Card>

      {/* 总分 + 等级印章 + 总结 */}
      <Card
        large
        delay={50}
        category={t('hehun.resultSummaryCat')}
        categoryColor={levelPalette.color}
        categoryIcon={<HeartsRingsIcon size={15} color={levelPalette.color} />}
      >
        <View style={styles.scoreSection}>
          <ScoreRing
            score={result.score}
            level={result.level}
            accentColor={levelPalette.color}
            size={118}
            caption={t('hehun.resultScoreCaption')}
          />
          <View style={styles.summaryCol}>
            <Text style={[type.callout, styles.summaryText]}>{result.summary}</Text>
          </View>
        </View>
      </Card>

      {/* 6 项明细打分 */}
      <Card
        delay={100}
        category={t('hehun.resultItemsCat')}
        categoryColor={iconColors.pink}
        categoryIcon={<SparklesIcon size={15} color={iconColors.pink} />}
        headerRight={
          <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
            {t('hehun.resultItemsRight')}
          </Text>
        }
      >
        <View style={styles.itemsList}>
          {result.items.map((item, idx) => {
            const lp = luck[item.luck];
            const pct = Math.max(0, Math.min(100, Math.round((item.score / item.maxScore) * 100)));
            return (
              <View key={item.key}>
                {idx > 0 ? <View style={styles.itemDivider} /> : null}
                <View style={styles.itemBlock}>
                  <View style={styles.itemHead}>
                    <View style={styles.itemTitleGroup}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <LevelSeal
                        text={f.termWith(lp.label)}
                        tone={luckToSealTone(item.luck)}
                        variant="soft"
                        size="xs"
                      />
                    </View>
                    <Text style={[styles.itemScore, { color: lp.color }]}>
                      {item.score}
                      <Text style={styles.itemMax}> / {item.maxScore}</Text>
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${pct}%`, backgroundColor: lp.color },
                      ]}
                    />
                  </View>

                  <Text style={styles.itemDetail}>{item.detail}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      {/* 相处建议 */}
      <Card delay={150} category={t('hehun.resultAdviceCat')} categoryColor={iconColors.cinnabar}>
        <View style={styles.adviceList}>
          {result.advice.map((line, i) => (
            <View key={i} style={styles.adviceRow}>
              <View style={styles.adviceDot} />
              <Text style={styles.adviceText}>{line}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* 免责声明 */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>{t('common.disclaimer')}</Text>
      </View>
    </PageScrollView>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    coupleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
    },
    ringsCenter: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    personCard: {
      flex: 1,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 11,
      gap: 6,
    },
    personTop: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 4,
    },
    personRoleBadge: {
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: radius.xs,
    },
    personRoleText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.tint,
    },
    personGender: {
      fontSize: 11,
      color: colors.secondaryLabel,
      flexShrink: 1,
    },
    personName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.label,
    },
    miniPillars: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 6,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    miniPillarCol: {
      alignItems: 'center',
      flex: 1,
    },
    miniChar: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
      lineHeight: 20,
    },
    miniCharLatin: {
      fontFamily: Fonts.sans,
      fontSize: 10.5,
      lineHeight: 16,
    },
    scoreSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    summaryCol: {
      flex: 1,
      gap: 6,
    },
    summaryText: {
      color: colors.label,
      lineHeight: 24,
    },
    itemsList: {
      gap: 2,
    },
    itemDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: space.md,
    },
    itemBlock: {
      gap: 8,
    },
    itemHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    itemTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    itemTitle: {
      fontSize: 15.5,
      fontWeight: '600',
      color: colors.label,
    },
    itemScore: {
      fontSize: 17,
      fontWeight: '700',
    },
    itemMax: {
      fontSize: 12,
      fontWeight: '400',
      color: colors.secondaryLabel,
    },
    progressTrack: {
      height: 7,
      borderRadius: 3.5,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 3.5,
    },
    itemDetail: {
      fontSize: 14,
      lineHeight: 22,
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
      backgroundColor: colors.tint,
      marginTop: 9,
    },
    adviceText: {
      flex: 1,
      fontSize: 15,
      lineHeight: 24,
      color: colors.label,
    },
    disclaimerBox: {
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
    },
    disclaimerText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.tertiaryLabel,
      textAlign: 'center',
    },
  });
