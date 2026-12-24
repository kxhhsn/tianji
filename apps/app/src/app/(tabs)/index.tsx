import { ScoreRing } from '@/components/Charts';
import {
  BambooStickIcon,
  BellIcon,
  Button,
  CalendarIcon,
  Card,
  EmptyState,
  LanguageNoticeBanner,
  LargeTitleScreen,
  LevelSeal,
  LoadingState,
  PlusSymbol,
  ProfileAvatarSeal,
  StarSymbol,
  SunIcon,
  UsersIcon,
  YearOrbitIcon,
} from '@/components/ui';
import { Fonts, Layout, getDailyLevelToken, getLotLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useAlmanac,
  useBeforeLiChun,
  useDailyFortune,
  useDailyLot,
  useFamilyFortunes,
  useProfiles,
  useSelfProfile,
  useYearFortune,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useReminderSettings } from '@/lib/reminder';
import { useToday } from '@/lib/today';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated } from '@/store/profiles';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

const ASPECT_KEYS: Record<string, UiKey> = {
  career: 'common.aspect.career',
  wealth: 'common.aspect.wealth',
  love: 'common.aspect.love',
  health: 'common.aspect.health',
};

export default function TodayScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();
  const almanac = useAlmanac();
  const reminder = useReminderSettings();

  const currentYear = useToday().getFullYear();
  const activeProfile = selfProfile ?? profiles[0];
  const fortune = useDailyFortune(activeProfile?.id);
  const dailyLot = useDailyLot(activeProfile?.id);
  const yearFortune = useYearFortune(activeProfile?.id, currentYear);
  const beforeLiChun = useBeforeLiChun(yearFortune);
  const familyFortunes = useFamilyFortunes();

  const fortuneTone = fortune ? getDailyLevelToken(fortune.level, colors) : null;
  const lotTone = dailyLot ? getLotLevelToken(dailyLot.lot.level, colors) : null;
  const yearTone = yearFortune ? getDailyLevelToken(yearFortune.level, colors) : null;

  const dateParts = almanac.date.split('-').map(Number);
  const formattedSolar =
    dateParts.length === 3 && !dateParts.some(Number.isNaN)
      ? `${f.date(dateParts[0], dateParts[1], dateParts[2])} ${f.weekday(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]).getDay())}`
      : `${almanac.date} ${almanac.weekday}`;
  const dateSubtitle = `${formattedSolar} · ${almanac.lunarText}`;

  return (
    <LargeTitleScreen
      title={t('tabs.today')}
      subtitle={dateSubtitle}
      maxWidth={Layout.wideDashboardWidth}
      headerRight={
        <Pressable
          onPress={() => router.push('/new')}
          hitSlop={10}
          accessibilityLabel={t('common.newChart')}
          style={({ pressed }) => [
            styles.headerAction,
            { backgroundColor: colors.tintSoft },
            pressed && { opacity: 0.65 },
          ]}
        >
          <PlusSymbol size={18} color={colors.tint} />
        </Pressable>
      }
    >
      {/* 干支历法条 */}
      <View style={styles.dateMetaBar}>
        <Text style={[type.footnote, styles.ganZhiLine]}>
          {t('common.ganZhiDate', {
            y: f.termWith(almanac.yearGanZhi),
            m: f.termWith(almanac.monthGanZhi),
            d: f.termWith(almanac.dayGanZhi),
          })}
        </Text>
        {almanac.jieQi ? (
          <LevelSeal text={almanac.jieQi} tone="tint" variant="soft" size="xs" />
        ) : null}
        {almanac.festivals.slice(0, 2).map((fest) => (
          <View key={fest} style={styles.festivalPill}>
            <Text style={styles.festivalText}>{fest}</Text>
          </View>
        ))}
      </View>

      <LanguageNoticeBanner />

      {/* 加载态 / 空档案引导 / 「我」的今日运势大卡 */}
      {!hydrated ? (
        <LoadingState label={t('today.loading')} />
      ) : !activeProfile ? (
        <EmptyState
          icon={<LevelSeal text={t('today.emptySeal')} tone="tint" variant="outline" size="lg" />}
          title={t('today.emptyTitle')}
          description={t('today.emptyDesc')}
          actionTitle={t('today.emptyAction')}
          onAction={() => router.push('/new')}
        />
      ) : fortune && fortuneTone ? (
        <Card
          large
          delay={20}
          category={
            // 没起名字的档案不要拼成「Me’s Today」：用「Your Day / 我的今日运势」
            activeProfile.input.name?.trim()
              ? t('today.fortuneCardTitle', { name: activeProfile.input.name.trim() })
              : t('today.fortuneCardTitleSelf')
          }
          categoryColor={fortuneTone.color}
          categoryIcon={<SunIcon size={16} color={fortuneTone.color} filled />}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('today.dayShiShen', { shiShen: f.termWith(fortune.dayShiShen) })}
            </Text>
          }
          showChevron
          onPress={() =>
            router.push({ pathname: '/daily', params: { profileId: activeProfile.id } })
          }
        >
          <View style={styles.fortuneHero}>
            <ScoreRing
              score={fortune.score}
              level={fortune.level}
              accentColor={fortuneTone.color}
              size={104}
              caption={t('today.scoreCaption')}
            />
            <View style={styles.fortuneRight}>
              <Text style={[type.callout, styles.fortuneSummary]} numberOfLines={3}>
                {fortune.summary}
              </Text>

              {/* 四维星级速览 */}
              <View style={styles.aspectsGrid}>
                {fortune.aspects.map((asp) => (
                  <View key={asp.key} style={styles.aspectChip}>
                    <Text style={styles.aspectName}>
                      {ASPECT_KEYS[asp.key] ? t(ASPECT_KEYS[asp.key]) : asp.title}
                    </Text>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <StarSymbol
                          key={n}
                          size={10}
                          filled={n <= asp.stars}
                          color={fortuneTone.color}
                          emptyColor={colors.fill}
                        />
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {fortune.lucky.hours.length > 0 ? (
            <View style={styles.luckyFooter}>
              <Text style={styles.luckyFooterLabel}>{t('today.luckyHours')}</Text>
              <Text style={styles.luckyFooterVal} numberOfLines={1}>
                {fortune.lucky.hours.slice(0, 3).join(' · ')}
              </Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* 今日黄历卡（无需档案即可查看） */}
      <Card
        delay={70}
        category={t('today.almanacCardTitle')}
        categoryColor={iconColors.orange}
        categoryIcon={<CalendarIcon size={15} color={iconColors.orange} />}
        headerRight={
          <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
            {t('common.ganZhiDay', { gz: f.termWith(almanac.dayGanZhi) })}
          </Text>
        }
        showChevron
        onPress={() => router.push('/almanac')}
      >
        <View style={styles.almanacBlock}>
          {/* 宜 */}
          <View style={styles.almanacRow}>
            <LevelSeal text={t('today.yiSeal')} tone="good" size="sm" />
            <View style={styles.almanacTags}>
              {(almanac.yi.length > 0 ? almanac.yi.slice(0, 6) : [t('today.yiEmpty')]).map((item) => (
                <View key={item} style={[styles.almanacChip, { backgroundColor: colors.goodSoft }]}>
                  <Text style={[styles.almanacChipText, { color: colors.good }]}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.hairline} />

          {/* 忌 */}
          <View style={styles.almanacRow}>
            <LevelSeal text={t('today.jiSeal')} tone="bad" size="sm" />
            <View style={styles.almanacTags}>
              {(almanac.ji.length > 0 ? almanac.ji.slice(0, 6) : [t('today.jiEmpty')]).map((item) => (
                <View key={item} style={[styles.almanacChip, { backgroundColor: colors.badSoft }]}>
                  <Text style={[styles.almanacChipText, { color: colors.bad }]}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 冲煞与吉神方位 */}
          <View style={styles.almanacFootRow}>
            <Text style={styles.almanacFootItem} numberOfLines={1}>
              {t('today.chongSha', { val: almanac.chongSha })}
            </Text>
            <Text style={styles.almanacFootItem} numberOfLines={1}>
              {t('today.caiShen', { val: almanac.positions.cai })}
            </Text>
          </View>
        </View>
      </Card>

      {/* 每日灵签卡（有档案时显示） */}
      {hydrated && activeProfile && dailyLot && lotTone ? (
        <Card
          delay={110}
          category={t('today.lotCardTitle')}
          categoryColor={colors.tint}
          categoryIcon={<BambooStickIcon size={15} color={colors.tint} />}
          headerRight={
            <LevelSeal text={f.termWith(dailyLot.lot.level)} color={lotTone.color} size="xs" />
          }
          showChevron
          onPress={() =>
            router.push({ pathname: '/lot', params: { profileId: activeProfile.id } })
          }
        >
          <View style={styles.lotBody}>
            <Text style={styles.lotTitle}>{dailyLot.lot.title}</Text>
            <View style={styles.lotPoemBox}>
              <Text style={styles.lotPoemLine} numberOfLines={isChinese ? 1 : 2}>
                {dailyLot.lot.poem[0]}
                {isChinese ? '，' : ' / '}
                {dailyLot.lot.poem[1]}
              </Text>
            </View>
            <Text style={styles.lotHint} numberOfLines={2}>
              {dailyLot.personalHint}
            </Text>
          </View>
        </Card>
      ) : null}

      {/* 家人运势卡（有档案时显示前 3 人） */}
      {hydrated && familyFortunes.length > 0 ? (
        <Card
          delay={150}
          category={t('today.familyCardTitle')}
          categoryColor={iconColors.teal}
          categoryIcon={<UsersIcon size={15} color={iconColors.teal} />}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('today.familyCount', { n: familyFortunes.length })}
            </Text>
          }
          showChevron
          onPress={() => router.push('/family')}
        >
          <View style={styles.familyList}>
            {familyFortunes.slice(0, 3).map((item, idx) => {
              const pname = item.profile.input.name?.trim() || t('common.unnamed');
              const dt = item.daily ? getDailyLevelToken(item.daily.level, colors) : null;
              return (
                <View
                  key={item.profile.id}
                  style={[styles.familyRow, idx > 0 && styles.familyRowBorder]}
                >
                  <ProfileAvatarSeal name={pname} highlight={item.isSelf} size={32} />
                  <View style={styles.familyMid}>
                    <View style={styles.familyNameRow}>
                      <Text style={styles.familyName} numberOfLines={1}>
                        {pname}
                      </Text>
                      {item.isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
                    </View>
                    <Text style={styles.familySummary} numberOfLines={1}>
                      {item.daily?.summary ?? t('today.familyViewDetail')}
                    </Text>
                  </View>
                  {item.daily && dt ? (
                    <View style={styles.familyRight}>
                      <Text style={[styles.familyScore, { color: dt.color }]}>
                        {item.daily.score}
                      </Text>
                      <LevelSeal text={f.termWith(item.daily.level)} color={dt.color} variant="soft" size="xs" />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}

      {/* 今年运程卡 */}
      {hydrated && activeProfile && yearFortune && yearTone ? (
        <Card
          delay={190}
          category={t('today.yearCardTitle', { year: currentYear })}
          categoryColor={yearTone.color}
          categoryIcon={<YearOrbitIcon size={15} color={yearTone.color} />}
          headerRight={
            <View style={styles.yearHeadRight}>
              {yearFortune.taiSui.length > 0 ? (
                <LevelSeal
                  text={f.termWith(yearFortune.taiSui[0])}
                  tone="bad"
                  variant="soft"
                  size="xs"
                />
              ) : null}
              <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
                {t('common.ganZhiYear', { gz: f.termWith(yearFortune.ganZhi) })}
              </Text>
            </View>
          }
          showChevron
          onPress={() =>
            router.push({
              pathname: '/year/[id]',
              params: { id: activeProfile.id, year: String(currentYear) },
            })
          }
        >
          <View style={styles.yearRow}>
            <View style={[styles.yearScoreBox, { backgroundColor: yearTone.soft }]}>
              <Text style={[styles.yearScoreNum, { color: yearTone.color }]}>
                {yearFortune.score}
              </Text>
              <Text
                style={[
                  styles.yearScoreLevel,
                  // 外文等级名较长（Неблагоприятно、Poco favorable）：小一号、最多两行（网页端不支持 adjustsFontSizeToFit）
                  f.termWith(yearFortune.level).length > 7 && styles.yearScoreLevelLong,
                  { color: yearTone.color },
                ]}
                numberOfLines={f.termWith(yearFortune.level).length > 7 ? 2 : 1}
                adjustsFontSizeToFit
              >
                {f.termWith(yearFortune.level)}
              </Text>
            </View>
            <View style={styles.yearRight}>
              <Text style={styles.yearSummary} numberOfLines={2}>
                {yearFortune.summary}
              </Text>
              {yearFortune.keywords.length > 0 ? (
                <View style={styles.yearKeywords}>
                  {yearFortune.keywords.slice(0, 3).map((kw) => (
                    <View key={kw} style={styles.yearKwChip}>
                      <Text style={styles.yearKwText}>{kw}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
          {/* 元旦到立春之间：上面黄历还是上一年的干支，说明一下 */}
          {beforeLiChun ? (
            <Text style={styles.yearNote}>
              {t('year.beforeLiChun', {
                gz: f.termWith(yearFortune.ganZhi),
                date: f.date(beforeLiChun.year, beforeLiChun.month, beforeLiChun.day),
                prev: f.termWith(beforeLiChun.currentGanZhi),
              })}
            </Text>
          ) : null}
        </Card>
      ) : null}

      {/* 每日提醒未开启引导卡（仅在支持本地通知的手机端显示） */}
      {hydrated && reminder.supported && !reminder.enabled ? (
        <Card
          delay={220}
          category={t('today.reminderCardTitle')}
          categoryColor={iconColors.blue}
          categoryIcon={<BellIcon size={15} color={iconColors.blue} />}
          showChevron
          onPress={() => router.push('/me')}
        >
          <Text style={[type.subheadline, { color: colors.secondaryLabel, lineHeight: 20 }]}>
            {t('today.reminderCardDesc')}
          </Text>
        </Card>
      ) : null}

      {/* 无档案时在底部补一个温和的新建入口 */}
      {hydrated && !activeProfile ? (
        <View style={styles.bottomCta}>
          <Button
            title={t('today.bottomCta')}
            variant="tinted"
            size="medium"
            onPress={() => router.push('/new')}
          />
        </View>
      ) : null}
    </LargeTitleScreen>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    headerAction: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dateMetaBar: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 2,
      marginTop: -6,
    },
    ganZhiLine: {
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    festivalPill: {
      backgroundColor: colors.fill,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    festivalText: {
      fontSize: 11.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    fortuneHero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    fortuneRight: {
      flex: 1,
      gap: 10,
    },
    fortuneSummary: {
      color: colors.label,
      lineHeight: 22,
    },
    aspectsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    aspectChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 7,
    },
    aspectName: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 1.5,
    },
    luckyFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    luckyFooterLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.tint,
    },
    luckyFooterVal: {
      flex: 1,
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    almanacBlock: {
      gap: 12,
    },
    almanacRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    almanacTags: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    almanacChip: {
      paddingHorizontal: 9,
      paddingVertical: 3.5,
      borderRadius: 7,
    },
    almanacChipText: {
      fontSize: 13,
      fontWeight: '500',
    },
    hairline: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    almanacFootRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    almanacFootItem: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    lotBody: {
      gap: 8,
    },
    lotTitle: {
      fontFamily: Fonts.serif,
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    lotPoemBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    lotPoemLine: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      color: colors.label,
      letterSpacing: 1,
    },
    lotHint: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    familyList: {
      gap: 10,
    },
    familyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    familyRowBorder: {
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    familyMid: {
      flex: 1,
      gap: 2,
    },
    familyNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    familyName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    familySummary: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    familyRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    familyScore: {
      fontSize: 17,
      fontWeight: '700',
    },
    yearHeadRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    yearRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    yearNote: {
      marginTop: 12,
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    yearScoreBox: {
      width: 64,
      height: 64,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    yearScoreNum: {
      fontSize: 24,
      fontWeight: '700',
      lineHeight: 26,
    },
    yearScoreLevel: {
      fontFamily: Fonts.serif,
      fontSize: 11.5,
      fontWeight: '700',
    },
    yearScoreLevelLong: {
      fontSize: 9.5,
      lineHeight: 11,
      textAlign: 'center',
      paddingHorizontal: 3,
    },
    yearRight: {
      flex: 1,
      gap: 8,
    },
    yearSummary: {
      fontSize: 14.5,
      lineHeight: 21,
      color: colors.label,
    },
    yearKeywords: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    yearKwChip: {
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 8,
      paddingVertical: 2.5,
      borderRadius: radius.pill,
    },
    yearKwText: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    bottomCta: {
      alignItems: 'center',
      paddingTop: 4,
    },
  });
