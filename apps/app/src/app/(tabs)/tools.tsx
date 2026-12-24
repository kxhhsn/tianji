import {
  CalendarIcon,
  ClockSymbol,
  GroupedSection,
  LargeTitleScreen,
  ListRow,
  LuckyDayIcon,
  NamePenIcon,
  SunIcon,
  TaiSuiIcon,
} from '@/components/ui';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useProfiles, useSelfProfile } from '@/lib/bazi';
import { useT } from '@/lib/i18n';
import { useToday } from '@/lib/today';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export default function ToolsScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();
  const activeProfile = selfProfile ?? profiles[0];
  const currentYear = useToday().getFullYear();

  return (
    <LargeTitleScreen title={t('tabs.tools')} subtitle={t('tools.subtitle')}>
      <View style={styles.sections}>
        <GroupedSection title={t('tools.groupCalendar')}>
          <ListRow
            title={t('nav.almanac')}
            subtitle={t('tools.almanacSub')}
            icon={<CalendarIcon size={16} color="#FFFFFF" />}
            iconColor="cinnabar"
            chevron
            showSeparator
            onPress={() => router.push('/almanac')}
          />
          <ListRow
            title={t('nav.luckyDays')}
            subtitle={t('tools.luckyDaysSub')}
            icon={<LuckyDayIcon size={16} color="#FFFFFF" />}
            iconColor="orange"
            chevron
            showSeparator
            onPress={() => router.push('/lucky-days')}
          />
          <ListRow
            title={t('tools.taiSuiTitle')}
            subtitle={t('tools.taiSuiSub', { year: currentYear })}
            icon={<TaiSuiIcon size={16} color="#FFFFFF" />}
            iconColor="purple"
            chevron
            onPress={() =>
              router.push({ pathname: '/taisui', params: { year: String(currentYear) } })
            }
          />
        </GroupedSection>

        <GroupedSection title={t('tools.groupCalc')}>
          <ListRow
            title={t('tools.fuzzyTitle')}
            subtitle={t('tools.fuzzySub')}
            icon={<ClockSymbol size={16} color="#FFFFFF" />}
            iconColor="teal"
            chevron
            showSeparator
            onPress={() => router.push('/fuzzy')}
          />
          <ListRow
            title={t('nav.name')}
            subtitle={t('tools.nameSub')}
            icon={<NamePenIcon size={16} color="#FFFFFF" />}
            iconColor="indigo"
            chevron
            onPress={() => router.push('/name')}
          />
        </GroupedSection>

        <GroupedSection title={t('tools.groupPersonal')}>
          <ListRow
            title={t('nav.calendar')}
            subtitle={
              activeProfile
                ? t('tools.calendarSubProfile', {
                    name: activeProfile.input.name?.trim() || t('common.me'),
                  })
                : t('tools.calendarSubEmpty')
            }
            icon={<CalendarIcon size={16} color="#FFFFFF" />}
            iconColor="green"
            value={activeProfile ? undefined : t('tools.chartFirst')}
            valueColor={colors.tint}
            chevron
            showSeparator
            onPress={() => {
              if (activeProfile) {
                router.push(`/calendar/${activeProfile.id}`);
              } else {
                router.push('/new');
              }
            }}
          />
          <ListRow
            title={t('nav.daily')}
            subtitle={t('tools.dailySub')}
            icon={<SunIcon size={16} color="#FFFFFF" filled />}
            iconColor="blue"
            chevron
            onPress={() =>
              router.push(
                activeProfile
                  ? { pathname: '/daily', params: { profileId: activeProfile.id } }
                  : '/daily',
              )
            }
          />
        </GroupedSection>
      </View>
    </LargeTitleScreen>
  );
}

const makeStyles = ({ space }: AppTheme) =>
  StyleSheet.create({
    sections: {
      gap: space.section,
    },
  });
