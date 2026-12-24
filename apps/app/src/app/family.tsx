import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  Card,
  ChevronRight,
  EmptyState,
  LevelSeal,
  LoadingState,
  PlusSymbol,
  ProfileAvatarSeal,
  SegmentedControl,
} from '@/components/ui';
import { getDailyLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useFamilyFortunes } from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import { useProfilesHydrated } from '@/store/profiles';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type FamilyScope = 'today' | 'tomorrow' | 'year';

function formatDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function FamilyFortunesScreen() {
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const hydrated = useProfilesHydrated();

  const [scope, setScope] = useState<FamilyScope>('today');

  const today = useToday();
  const targetDate = useMemo(
    () =>
      scope === 'tomorrow'
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
        : today,
    [scope, today],
  );

  const rawList = useFamilyFortunes(targetDate);

  const list = useMemo(() => {
    if (scope !== 'year') return rawList;
    return [...rawList].sort((a, b) => (b.year?.score ?? -1) - (a.year?.score ?? -1));
  }, [rawList, scope]);

  const targetDateStr = formatDateStr(targetDate);
  const targetDateDisplay = f.date(
    targetDate.getFullYear(),
    targetDate.getMonth() + 1,
    targetDate.getDate(),
  );
  const currentYear = targetDate.getFullYear();

  if (!hydrated) {
    return <LoadingState label={t('family.loading')} fullScreen />;
  }

  if (list.length === 0) {
    return (
      <PageScrollView>
        <EmptyState
          icon={<LevelSeal text={t('family.emptySeal')} tone="tint" variant="outline" size="lg" />}
          title={t('charts.emptyTitle')}
          description={t('family.emptyDesc')}
          actionTitle={t('common.newProfile')}
          onAction={() => router.push('/new')}
        />
      </PageScrollView>
    );
  }

  return (
    <PageScrollView>
      <SegmentedControl
        options={[
          { value: 'today', label: t('common.todayPlain') },
          { value: 'tomorrow', label: t('common.tomorrow') },
          { value: 'year', label: t('family.scopeYear', { year: currentYear }) },
        ]}
        value={scope}
        onChange={setScope}
      />

      <View style={styles.metaBar}>
        <Text style={[type.footnote, { color: colors.secondaryLabel }]}>
          {scope === 'today'
            ? t('family.metaToday', { date: targetDateDisplay, n: list.length })
            : scope === 'tomorrow'
              ? t('family.metaTomorrow', { date: targetDateDisplay, n: list.length })
              : t('family.metaYear', { year: currentYear, n: list.length })}
        </Text>
      </View>

      <View style={styles.cards}>
        {list.map((entry, idx) => {
          const name = entry.profile.input.name?.trim() || t('common.unnamed');
          const isYear = scope === 'year';
          const score = isYear ? entry.year?.score : entry.daily?.score;
          const level = isYear ? entry.year?.level : entry.daily?.level;
          const summary = isYear ? entry.year?.summary : entry.daily?.summary;
          const token = level ? getDailyLevelToken(level, colors) : null;

          return (
            <Card
              key={entry.profile.id}
              delay={idx * 25}
              onPress={() => {
                if (isYear) {
                  router.push({
                    pathname: '/year/[id]',
                    params: { id: entry.profile.id, year: String(currentYear) },
                  });
                } else {
                  router.push({
                    pathname: '/daily',
                    params: { profileId: entry.profile.id, date: targetDateStr },
                  });
                }
              }}
            >
              <View style={styles.rowTop}>
                <ProfileAvatarSeal name={name} highlight={entry.isSelf} size={44} />

                <View style={styles.rowMid}>
                  <View style={styles.nameRow}>
                    <Text style={[type.headline, { color: colors.label }]} numberOfLines={1}>
                      {name}
                    </Text>
                    {entry.isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
                    {isYear && entry.year && entry.year.taiSui.length > 0 ? (
                      <LevelSeal
                        text={f.termWith(entry.year.taiSui[0])}
                        tone="bad"
                        variant="soft"
                        size="xs"
                      />
                    ) : null}
                  </View>
                  <Text style={styles.subLine} numberOfLines={2}>
                    {isYear
                      ? entry.year
                        ? t('family.yearSubLine', {
                            gz: f.termWith(entry.year.ganZhi),
                            age: entry.year.age,
                            shiShen: f.termWith(entry.year.shiShen),
                          })
                        : t('family.outOfRange')
                      : entry.daily
                        ? t('family.daySubLine', {
                            shiShen: f.termWith(entry.daily.dayShiShen),
                            gz: f.termWith(entry.daily.almanac.dayGanZhi),
                          })
                        : t('family.cannotCompute')}
                  </Text>
                </View>

                <View style={styles.rowRight}>
                  {typeof score === 'number' && token && level ? (
                    <View style={styles.scoreCol}>
                      <Text style={[styles.scoreNum, { color: token.color }]}>{score}</Text>
                      <LevelSeal
                        text={f.termWith(level)}
                        color={token.color}
                        variant="soft"
                        size="xs"
                      />
                    </View>
                  ) : (
                    <Text style={styles.emptyScore}>--</Text>
                  )}
                  <ChevronRight size={15} color={colors.tertiaryLabel} />
                </View>
              </View>

              {summary ? (
                <Text style={styles.summaryText} numberOfLines={2}>
                  {summary}
                </Text>
              ) : null}
            </Card>
          );
        })}
      </View>

      <Button
        title={t('family.addBtn')}
        variant="tinted"
        size="medium"
        icon={<PlusSymbol size={16} color={colors.tint} />}
        onPress={() => router.push('/new')}
        style={{ width: '100%' }}
      />
    </PageScrollView>
  );
}

const makeStyles = ({ colors }: AppTheme) =>
  StyleSheet.create({
    metaBar: {
      paddingHorizontal: 4,
      marginTop: -4,
    },
    cards: {
      gap: 12,
    },
    rowTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    rowMid: {
      flex: 1,
      gap: 3,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    subLine: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    rowRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    scoreCol: {
      alignItems: 'flex-end',
      gap: 3,
    },
    scoreNum: {
      fontSize: 24,
      fontWeight: '700',
      lineHeight: 26,
    },
    emptyScore: {
      fontSize: 16,
      color: colors.tertiaryLabel,
    },
    summaryText: {
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
  });
