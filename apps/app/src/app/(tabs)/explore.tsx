import {
  BambooStickIcon,
  Button,
  ChartTrendIcon,
  ChatBubbleIcon,
  CheckSymbol,
  ChevronDown,
  CompareIcon,
  EmptyState,
  GeJuIcon,
  GroupedSection,
  HeartsRingsIcon,
  LargeTitleScreen,
  LevelSeal,
  ListRow,
  LoadingState,
  PlusSymbol,
  PosterIcon,
  ScaleIcon,
  Sheet,
  SparklesIcon,
  UsersIcon,
  YearOrbitIcon,
  ZiWeiGridIcon,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiStatus } from '@/lib/ai';
import { useChart, useProfiles, useSelfProfile } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

export default function ExploreScreen() {
  const { colors, wuXing, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isRTL, isChinese } = useLocale();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();
  const aiStatus = useAiStatus();

  const [chosenId, setChosenId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeProfile = useMemo(() => {
    if (chosenId) {
      const found = profiles.find((p) => p.id === chosenId);
      if (found) return found;
    }
    return selfProfile ?? profiles[0];
  }, [chosenId, profiles, selfProfile]);

  const activeChartRes = useChart(activeProfile?.id);
  const activeChart = activeChartRes?.status === 'ok' ? activeChartRes.chart : null;

  const activeName = activeProfile?.input.name?.trim() || t('common.unnamed');
  const sealChar =
    activeProfile?.input.name?.trim().slice(0, 1) ||
    (isChinese ? activeChart?.dayMaster.gan || '命' : activeName.slice(0, 1));
  const currentYear = new Date().getFullYear();

  return (
    <LargeTitleScreen title={t('tabs.explore')}>
      {!hydrated ? (
        <LoadingState label={t('today.loading')} />
      ) : !activeProfile ? (
        <EmptyState
          icon={<LevelSeal text={t('explore.emptySeal')} tone="tint" variant="outline" size="lg" />}
          title={t('explore.emptyTitle')}
          description={t('explore.emptyDesc')}
          actionTitle={t('today.emptyAction')}
          onAction={() => router.push('/new')}
          secondaryActionTitle={t('explore.emptySecondary')}
          onSecondaryAction={() => router.push('/almanac')}
        />
      ) : (
        <View style={styles.sections}>
          {/* 当前命主切换条 */}
          <GroupedSection>
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [
                styles.whoRow,
                pressed && { backgroundColor: colors.fill },
              ]}
            >
              <View style={[styles.whoSeal, { backgroundColor: colors.tintSoft }]}>
                <Text style={[styles.whoSealText, { color: colors.tint }]}>{sealChar}</Text>
              </View>
              <View style={styles.whoInfo}>
                <View style={styles.whoNameRow}>
                  <Text style={[type.headline, { color: colors.label }]}>{activeName}</Text>
                  <Text style={styles.whoGender}>
                    {activeProfile.input.gender === 'male'
                      ? t('common.maleTitle')
                      : t('common.femaleTitle')}
                  </Text>
                  {selfProfile?.id === activeProfile.id ? (
                    <LevelSeal text={t('common.me')} tone="tint" size="xs" />
                  ) : null}
                </View>
                {activeChart ? (
                  <View style={styles.baziRow}>
                    <View style={[styles.baziPillars, isRTL && styles.ltrRowInRtl]}>
                      {activeChart.pillars.map((p) => (
                        <Text
                          key={p.key}
                          style={[styles.baziPair, !isChinese && styles.baziPairLatin]}
                        >
                          <Text style={{ color: wuXing[p.ganWuXing].color }}>
                            {f.termWith(p.gan)}
                          </Text>
                          {!isChinese ? (
                            <Text style={{ color: colors.tertiaryLabel }}>-</Text>
                          ) : null}
                          <Text style={{ color: wuXing[p.zhiWuXing].color }}>
                            {f.termWith(p.zhi)}
                          </Text>
                        </Text>
                      ))}
                      {activeChart.timeUnknown ? (
                        <Text style={[styles.baziPair, { color: colors.tertiaryLabel }]}>
                          {t('common.timeUnknownMark')}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ) : null}
              </View>
              <View style={styles.switchPill}>
                <Text style={styles.switchText}>{t('common.switch')}</Text>
                <ChevronDown size={13} color={colors.secondaryLabel} />
              </View>
            </Pressable>
          </GroupedSection>

          {/* AI 未配置提示 */}
          {aiStatus.ready && !aiStatus.configured ? (
            <GroupedSection>
              <ListRow
                title={t('explore.aiUnconfigTitle')}
                subtitle={t('explore.aiUnconfigSub')}
                icon={<SparklesIcon size={16} color="#FFFFFF" />}
                iconColor="purple"
                value={t('explore.aiUnconfigVal')}
                chevron
                onPress={() => router.push('/ai-settings')}
              />
            </GroupedSection>
          ) : null}

          {/* 命理分析 */}
          <GroupedSection title={t('explore.groupAnalysis')}>
            <ListRow
              title={t('explore.geJuTitle')}
              subtitle={t('explore.geJuSub')}
              icon={<GeJuIcon size={16} color="#FFFFFF" />}
              iconColor="cinnabar"
              chevron
              showSeparator
              onPress={() => router.push(`/chart/${activeProfile.id}`)}
            />
            <ListRow
              title={t('nav.chenggu')}
              subtitle={
                activeChart?.timeUnknown ? t('explore.needHourSub') : t('explore.chengGuSub')
              }
              icon={<ScaleIcon size={16} color="#FFFFFF" />}
              iconColor="yellow"
              chevron
              showSeparator
              onPress={() => router.push(`/chenggu/${activeProfile.id}`)}
            />
            <ListRow
              title={t('nav.ziwei')}
              subtitle={
                activeChart?.timeUnknown ? t('explore.needHourSub') : t('explore.ziWeiSub')
              }
              icon={<ZiWeiGridIcon size={16} color="#FFFFFF" />}
              iconColor="purple"
              chevron
              showSeparator
              onPress={() => router.push(`/ziwei/${activeProfile.id}`)}
            />
            <ListRow
              title={t('nav.kline')}
              subtitle={t('explore.klineSub')}
              icon={<ChartTrendIcon size={16} color="#FFFFFF" />}
              iconColor="orange"
              chevron
              showSeparator
              onPress={() => router.push(`/kline/${activeProfile.id}`)}
            />
            <ListRow
              title={t('nav.year')}
              subtitle={t('explore.yearSub', { year: currentYear })}
              icon={<YearOrbitIcon size={16} color="#FFFFFF" />}
              iconColor="blue"
              chevron
              onPress={() =>
                router.push({
                  pathname: '/year/[id]',
                  params: { id: activeProfile.id, year: String(currentYear) },
                })
              }
            />
          </GroupedSection>

          {/* 关系与对比 */}
          <GroupedSection title={t('explore.groupRelation')}>
            <ListRow
              title={t('nav.hehun')}
              subtitle={t('explore.hehunSub')}
              icon={<HeartsRingsIcon size={16} color="#FFFFFF" />}
              iconColor="pink"
              chevron
              showSeparator
              onPress={() =>
                router.push({ pathname: '/hehun', params: { a: activeProfile.id } })
              }
            />
            <ListRow
              title={t('nav.relation')}
              subtitle={t('explore.relationSub')}
              icon={<UsersIcon size={16} color="#FFFFFF" />}
              iconColor="teal"
              chevron
              showSeparator
              onPress={() =>
                router.push({ pathname: '/relation', params: { a: activeProfile.id } })
              }
            />
            <ListRow
              title={t('nav.compare')}
              subtitle={t('explore.compareSub')}
              icon={<CompareIcon size={16} color="#FFFFFF" />}
              iconColor="indigo"
              chevron
              showSeparator
              onPress={() =>
                router.push({ pathname: '/compare', params: { a: activeProfile.id } })
              }
            />
            <ListRow
              title={t('nav.yearCompare')}
              subtitle={t('explore.yearCompareSub', { name: activeName })}
              icon={<YearOrbitIcon size={16} color="#FFFFFF" />}
              iconColor="blue"
              chevron
              showSeparator
              onPress={() =>
                router.push({
                  pathname: '/year-compare/[id]',
                  params: {
                    id: activeProfile.id,
                    a: String(currentYear),
                    b: String(currentYear + 1),
                  },
                })
              }
            />
            <ListRow
              title={t('nav.family')}
              subtitle={t('explore.familySub')}
              icon={<UsersIcon size={16} color="#FFFFFF" />}
              iconColor="green"
              value={t('explore.peopleCount', { n: profiles.length })}
              chevron
              onPress={() => router.push('/family')}
            />
          </GroupedSection>

          {/* AI 与趣味 */}
          <GroupedSection title={t('explore.groupAiFun')}>
            <ListRow
              title={t('nav.ask')}
              subtitle={t('explore.askSub')}
              icon={<ChatBubbleIcon size={16} color="#FFFFFF" />}
              iconColor="cinnabar"
              value={aiStatus.configured ? t('explore.aiReady') : t('explore.aiNeedConfig')}
              valueColor={aiStatus.configured ? colors.good : colors.secondaryLabel}
              chevron
              showSeparator
              onPress={() => router.push(`/ask/${activeProfile.id}`)}
            />
            <ListRow
              title={t('nav.lot')}
              subtitle={t('explore.lotSub')}
              icon={<BambooStickIcon size={16} color="#FFFFFF" />}
              iconColor="teal"
              chevron
              showSeparator
              onPress={() =>
                router.push({ pathname: '/lot', params: { profileId: activeProfile.id } })
              }
            />
            <ListRow
              title={t('nav.poster')}
              subtitle={t('explore.posterSub')}
              icon={<PosterIcon size={16} color="#FFFFFF" />}
              iconColor="indigo"
              chevron
              onPress={() => router.push(`/poster/${activeProfile.id}`)}
            />
          </GroupedSection>
        </View>
      )}

      {/* 切换命主 Sheet */}
      <Sheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t('explore.switchOwnerTitle')}
        subtitle={t('explore.switchOwnerSub')}
      >
        <ScrollView style={styles.pickerScroll}>
          {profiles.map((p, idx) => {
            const selected = activeProfile?.id === p.id;
            const isSelf = selfProfile?.id === p.id;
            const calPrefix = p.input.calendar === 'lunar' ? t('common.lunar') : t('common.solar');
            return (
              <ListRow
                key={p.id}
                title={p.input.name?.trim() || t('common.unnamed')}
                titleColor={selected ? colors.tint : colors.label}
                titleAccessory={
                  isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : undefined
                }
                subtitle={`${
                  p.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')
                } · ${calPrefix} ${f.date(p.input.year, p.input.month, p.input.day)}`}
                right={selected ? <CheckSymbol size={18} color={colors.tint} /> : undefined}
                showSeparator={idx < profiles.length - 1}
                onPress={() => {
                  setChosenId(p.id);
                  setPickerOpen(false);
                }}
              />
            );
          })}
        </ScrollView>
        <View style={styles.pickerFooter}>
          <Button
            title={t('common.newProfile')}
            variant="tinted"
            size="medium"
            icon={<PlusSymbol size={16} color={colors.tint} />}
            onPress={() => {
              setPickerOpen(false);
              router.push('/new');
            }}
            style={{ width: '100%' }}
          />
        </View>
      </Sheet>
    </LargeTitleScreen>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    sections: {
      gap: space.section,
    },
    whoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 12,
    },
    whoSeal: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    whoSealText: {
      fontFamily: Fonts.serif,
      fontSize: 18,
      fontWeight: '700',
    },
    whoInfo: {
      flex: 1,
      gap: 4,
    },
    whoNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    whoGender: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
      backgroundColor: colors.fill,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 5,
      overflow: 'hidden',
    },
    baziRow: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    baziPillars: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    baziPair: {
      fontFamily: Fonts.serif,
      fontSize: 14,
      fontWeight: '700',
    },
    baziPairLatin: {
      fontSize: 13,
    },
    switchPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    switchText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    pickerScroll: {
      maxHeight: 340,
    },
    pickerFooter: {
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
  });
