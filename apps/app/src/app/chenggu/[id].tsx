import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  EmptyState,
  LevelSeal,
  LoadingState,
  ScaleIcon,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useChengGu, useProfile } from '@/lib/bazi';
import { useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

function splitPoemLines(poem: string): string[] {
  const raw = poem
    .split(/[。！？\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (raw.length >= 2) return raw;
  return poem
    .split(/[，、；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ChengGuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, luck, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const { isChinese } = useLocale();
  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const result = useChengGu(id);

  const formatWeight = (qian: number): string => {
    const liang = Math.floor(qian / 10);
    const rem = qian % 10;
    if (liang === 0) return t('chenggu.weightQianOnly', { qian: rem });
    if (rem === 0) return t('chenggu.weightLiangOnly', { liang });
    return t('chenggu.weightLiangQian', { liang, qian: rem });
  };

  if (!hydrated) {
    return <LoadingState label={t('chenggu.loading')} fullScreen />;
  }

  if (!profile || result === undefined) {
    return (
      <PageScrollView>
        <EmptyState
          title={t('chenggu.errorTitle')}
          description={t('chenggu.errorDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
        />
      </PageScrollView>
    );
  }

  if (result === null) {
    const ownerName = profile.input.name?.trim() || t('common.thisProfile');
    return (
      <>
        <Stack.Screen options={{ title: t('chenggu.titleNamed', { name: ownerName }) }} />
        <PageScrollView>
          <EmptyState
            icon={<ScaleIcon size={36} color={colors.secondaryLabel} />}
            title={t('chenggu.needHourTitle')}
            description={t('chenggu.needHourDesc', { name: ownerName })}
            actionTitle={t('nav.fuzzy')}
            onAction={() =>
              router.push({ pathname: '/fuzzy', params: { profileId: profile.id } })
            }
            secondaryActionTitle={t('chart.editBirth')}
            onSecondaryAction={() => router.push(`/edit/${profile.id}`)}
          />
        </PageScrollView>
      </>
    );
  }

  const name = profile.input.name?.trim() || t('common.unnamed');
  const luckToken = luck[result.luck];
  const luckLabel =
    result.luck === 'good'
      ? t('chenggu.luckGood')
      : result.luck === 'bad'
        ? t('chenggu.luckBad')
        : t('chenggu.luckNeutral');
  const parts = [
    { key: 'year', title: t('chenggu.birthYear'), ...result.parts.year },
    { key: 'month', title: t('chenggu.birthMonth'), ...result.parts.month },
    { key: 'day', title: t('chenggu.birthDay'), ...result.parts.day },
    { key: 'hour', title: t('chenggu.birthHour'), ...result.parts.hour },
  ];
  const maxPart = Math.max(1, ...parts.map((p) => p.weight));
  const poemLines = splitPoemLines(result.poem);

  return (
    <>
      <Stack.Screen options={{ title: t('chenggu.titleNamed', { name }) }} />
      <PageScrollView>
        {/* 头部大卡：总重量 */}
        <Card
          large
          category={t('chenggu.heroCat')}
          categoryColor={colors.tint}
          categoryIcon={<ScaleIcon size={15} color={colors.tint} />}
          headerRight={<LevelSeal text={luckLabel} color={luckToken.color} size="sm" animated />}
        >
          <View style={styles.heroWrap}>
            <Text
              style={[
                styles.weightBig,
                !isChinese && styles.weightBigLatin,
                { color: colors.label },
              ]}
            >
              {result.weightText}
            </Text>
            <View style={[styles.weightSubPill, { backgroundColor: luckToken.soft }]}>
              <Text style={[styles.weightSubText, { color: luckToken.color }]}>
                {t('chenggu.weightSub', {
                  liang: (result.weight / 10).toFixed(1),
                  qian: result.weight,
                })}
              </Text>
            </View>
            <Text style={[type.footnote, styles.heroOwner]}>
              {name} ·{' '}
              {profile.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')}
            </Text>
          </View>
        </Card>

        {/* 四项重量拆解 */}
        <Card category={t('chenggu.breakdownCat')} categoryColor={colors.tint}>
          <View style={styles.partsList}>
            {parts.map((part) => {
              const pct = Math.max(12, Math.round((part.weight / maxPart) * 100));
              return (
                <View key={part.key} style={styles.partRow}>
                  <View style={styles.partHead}>
                    <View style={styles.partLeft}>
                      <Text style={styles.partTitle}>{part.title}</Text>
                      <Text style={styles.partLabel}>{part.label}</Text>
                    </View>
                    <Text style={[styles.partWeight, { color: colors.tint }]}>
                      {formatWeight(part.weight)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${pct}%`, backgroundColor: colors.tint },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('chenggu.totalWeightLabel')}</Text>
            <Text style={[styles.totalValue, { color: colors.label }]}>
              {parts.map((p) => formatWeight(p.weight)).join(' + ')} = {result.weightText}
            </Text>
          </View>
        </Card>

        {/* 称骨歌 */}
        <Card category={t('chenggu.poemCat')} categoryColor={colors.tint}>
          <View style={styles.poemBox}>
            {poemLines.map((line, idx) => (
              <Text key={idx} style={[styles.poemLine, !isChinese && styles.poemLineLatin]}>
                {line}
              </Text>
            ))}
          </View>
        </Card>

        {/* 白话解释 */}
        <Card category={t('chenggu.plainCat')} categoryColor={colors.tint}>
          <Text style={[type.reading, styles.plainText]}>{result.plain}</Text>
        </Card>

        {/* 算法说明 */}
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>{t('chenggu.noteFooter', { note: result.note })}</Text>
        </View>
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    heroWrap: {
      alignItems: 'center',
      paddingVertical: 10,
      gap: 10,
    },
    weightBig: {
      fontFamily: Fonts.serif,
      fontSize: 42,
      fontWeight: '700',
      letterSpacing: 4,
    },
    weightBigLatin: {
      fontSize: 30,
      letterSpacing: 0,
      textAlign: 'center',
    },
    weightSubPill: {
      paddingHorizontal: 14,
      paddingVertical: 5,
      borderRadius: radius.pill,
    },
    weightSubText: {
      fontSize: 13.5,
      fontWeight: '600',
    },
    heroOwner: {
      color: colors.secondaryLabel,
    },
    partsList: {
      gap: 14,
    },
    partRow: {
      gap: 6,
    },
    partHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    partLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    partTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.secondaryLabel,
      minWidth: 44,
    },
    partLabel: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    partWeight: {
      fontSize: 14,
      fontWeight: '700',
    },
    barTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: 4,
    },
    totalRow: {
      marginTop: space.lg,
      paddingTop: space.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 4,
    },
    totalLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    totalValue: {
      fontSize: 13.5,
      fontWeight: '600',
      lineHeight: 20,
    },
    poemBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 16,
      paddingVertical: 18,
      alignItems: 'center',
      gap: 10,
    },
    poemLine: {
      fontFamily: Fonts.serif,
      fontSize: 17,
      lineHeight: 26,
      fontWeight: '600',
      color: colors.label,
      textAlign: 'center',
      letterSpacing: 1.5,
    },
    poemLineLatin: {
      fontSize: 15.5,
      lineHeight: 23,
      letterSpacing: 0,
    },
    plainText: {
      color: colors.label,
    },
    noteBox: {
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    noteText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.tertiaryLabel,
      textAlign: 'center',
    },
  });
