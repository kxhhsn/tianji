import {
  BellIcon,
  BookOpenIcon,
  Button,
  CheckSymbol,
  ChevronRight,
  ClockSymbol,
  ConfirmDialog,
  CopySymbol,
  GlobeIcon,
  GroupedSection,
  LanguagePickerSheet,
  LargeTitleScreen,
  LevelSeal,
  ListRow,
  PersonIcon,
  PlusSymbol,
  ProfilePickerSheet,
  RefreshSymbol,
  Sheet,
  ShieldIcon,
  SlidersIcon,
  SparklesIcon,
  TrashSymbol,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiProviders, useAiSettings, useAiStatus } from '@/lib/ai';
import { useBackup } from '@/lib/backup';
import { useChart, useProfiles, useSelfProfile } from '@/lib/bazi';
import { localeInfo, systemLocale, useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useReminderSettings } from '@/lib/reminder';
import { useProfilesStore } from '@/store/profiles';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

const pad2 = (n: number) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

export default function MeScreen() {
  const { colors, wuXing, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { setting: localeSetting, info: currentLocaleInfo, isRTL, isChinese } = useLocale();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();
  const settings = useProfilesStore((s) => s.settings);
  const updateSettings = useProfilesStore((s) => s.updateSettings);
  const profilesCount = useProfilesStore((s) => s.profiles.length);
  const clearAll = useProfilesStore((s) => s.clearAll);
  const aiStatus = useAiStatus();
  const aiProviders = useAiProviders();
  const reminder = useReminderSettings();

  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const backup = useBackup();
  const aiSettings = useAiSettings();
  const [backupCopied, setBackupCopied] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [clearAiOpen, setClearAiOpen] = useState(false);
  const [aiCleared, setAiCleared] = useState(false);

  const handleCopyBackup = async () => {
    await backup.copy();
    setBackupCopied(true);
    setTimeout(() => setBackupCopied(false), 2500);
  };

  const handleRestore = () => {
    const r = backup.restore(restoreText);
    if (!r.ok) {
      setRestoreMsg({ ok: false, text: r.message });
      return;
    }
    const parts = [t('me.backupRestored', { added: r.added, updated: r.updated, unchanged: r.unchanged })];
    if (r.skipped) parts.push(t('me.backupSkipped', { n: r.skipped }));
    setRestoreMsg({ ok: true, text: parts.join('\n') });
    setRestoreText('');
  };
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [timeSheetOpen, setTimeSheetOpen] = useState(false);
  const [draftHour, setDraftHour] = useState(reminder.hour);
  const [draftMinute, setDraftMinute] = useState(reminder.minute);
  const [recipientSheetOpen, setRecipientSheetOpen] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);

  const appVersion = Constants.expoConfig?.version ?? '1.0';

  const selfChartRes = useChart(selfProfile?.id);
  const selfChart = selfChartRes?.status === 'ok' ? selfChartRes.chart : null;

  const selfName = selfProfile?.input.name?.trim() || t('common.unnamed');
  const selfChar =
    selfProfile?.input.name?.trim().slice(0, 1) ||
    (isChinese ? selfChart?.dayMaster.gan || '我' : t('common.me').slice(0, 1));

  const localizedProviderName = useMemo(() => {
    if (!aiStatus.provider) return '';
    return aiProviders.find((p) => p.id === aiStatus.provider?.id)?.name ?? aiStatus.provider.name;
  }, [aiProviders, aiStatus.provider]);

  const currentLangDisplay =
    localeSetting === 'system'
      ? t('language.systemValue', { lang: localeInfo(systemLocale()).native })
      : currentLocaleInfo.native;

  const reminderTargetName = useMemo(() => {
    if (reminder.profileId) {
      const found = profiles.find((p) => p.id === reminder.profileId);
      if (found) return found.input.name?.trim() || t('common.unnamed');
    }
    return selfProfile ? t('common.meParen', { name: selfName }) : t('me.recipientDefault');
  }, [reminder.profileId, profiles, selfProfile, selfName, t]);

  const handleToggleReminder = async (next: boolean) => {
    setReminderError(null);
    const res = await reminder.setEnabled(next);
    if (!res.ok && res.message) {
      setReminderError(res.message);
    }
  };

  const openTimeSheet = () => {
    setDraftHour(reminder.hour);
    setDraftMinute(reminder.minute);
    setTimeSheetOpen(true);
  };

  return (
    <LargeTitleScreen title={t('tabs.me')}>
      <View style={styles.sections}>
        {/* 1. 「我」的档案卡 */}
        <GroupedSection>
          {selfProfile ? (
            <Pressable
              onPress={() => router.push(`/chart/${selfProfile.id}`)}
              style={({ pressed }) => [
                styles.selfCard,
                pressed && { backgroundColor: colors.fill },
              ]}
            >
              <View style={[styles.selfAvatar, { backgroundColor: colors.tint }]}>
                <Text style={[styles.selfAvatarText, { color: colors.onTint }]}>{selfChar}</Text>
              </View>
              <View style={styles.selfInfo}>
                <View style={styles.selfNameRow}>
                  <Text style={[type.title3, { color: colors.label }]}>{selfName}</Text>
                  <LevelSeal text={t('common.me')} tone="tint" size="xs" />
                </View>
                {selfChart ? (
                  <View style={styles.selfBaziRow}>
                    <View style={[styles.selfBaziPillars, isRTL && styles.ltrRowInRtl]}>
                      {selfChart.pillars.map((p) => (
                        <Text
                          key={p.key}
                          style={[styles.selfBaziPair, !isChinese && styles.selfBaziPairLatin]}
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
                      {selfChart.timeUnknown ? (
                        <Text style={[styles.selfBaziPair, { color: colors.tertiaryLabel }]}>
                          {t('common.timeUnknownMark')}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={styles.selfMeta}>{selfChart.dayMaster.title}</Text>
                  </View>
                ) : null}
              </View>
              <ChevronRight size={16} color={colors.tertiaryLabel} />
            </Pressable>
          ) : (
            <ListRow
              title={t('me.newSelfTitle')}
              subtitle={t('me.newSelfSub')}
              icon={<PlusSymbol size={16} color="#FFFFFF" />}
              iconColor="cinnabar"
              chevron
              onPress={() => router.push('/new')}
            />
          )}
        </GroupedSection>

        {/* 2. 语言设置 */}
        <GroupedSection title={t('language.sectionTitle')} footer={t('language.footer')}>
          <ListRow
            title={t('language.title')}
            icon={<GlobeIcon size={16} color="#FFFFFF" />}
            iconColor="blue"
            value={currentLangDisplay}
            chevron
            onPress={() => setLangSheetOpen(true)}
          />
        </GroupedSection>

        {/* 3. AI 平台设置 */}
        <GroupedSection title={t('me.groupAi')}>
          <ListRow
            title={t('me.aiSettingsTitle')}
            subtitle={
              aiStatus.configured
                ? `${localizedProviderName} · ${aiStatus.model ?? ''}`
                : t('me.aiSettingsSubUnconfig')
            }
            icon={<SparklesIcon size={16} color="#FFFFFF" />}
            iconColor="purple"
            value={aiStatus.configured ? t('me.aiEnabled') : t('me.aiNotConfig')}
            valueColor={aiStatus.configured ? colors.good : colors.secondaryLabel}
            chevron
            onPress={() => router.push('/ai-settings')}
          />
        </GroupedSection>

        {/* 4. 每日运势提醒 */}
        <GroupedSection
          title={t('me.groupReminder')}
          footer={
            reminder.supported
              ? t('me.reminderFooterSupported')
              : t('me.reminderFooterUnsupported')
          }
        >
          {!reminder.supported ? (
            <ListRow
              title={t('me.groupReminder')}
              subtitle={t('me.reminderSub')}
              icon={<BellIcon size={16} color="#FFFFFF" />}
              iconColor="orange"
              value={t('me.reminderMobileOnly')}
              valueColor={colors.tertiaryLabel}
              disabled
            />
          ) : (
            <>
              <ListRow
                title={t('me.reminderToggleTitle')}
                subtitle={t('me.reminderToggleSub')}
                icon={<BellIcon size={16} color="#FFFFFF" />}
                iconColor="orange"
                showSeparator={reminder.enabled || !!reminderError}
                right={
                  <Switch
                    value={reminder.enabled}
                    onValueChange={(v) => {
                      void handleToggleReminder(v);
                    }}
                    trackColor={{ false: colors.fill, true: colors.tint }}
                    thumbColor="#FFFFFF"
                    {...({ activeThumbColor: '#FFFFFF' } as object)}
                  />
                }
              />

              {reminderError ? (
                <View style={styles.reminderErrorBox}>
                  <Text style={[styles.reminderErrorText, { color: colors.danger }]}>
                    {reminderError}
                  </Text>
                </View>
              ) : null}

              {reminder.enabled ? (
                <>
                  <ListRow
                    title={t('me.reminderTimeTitle')}
                    icon={<ClockSymbol size={16} color="#FFFFFF" />}
                    iconColor="blue"
                    value={`${pad2(reminder.hour)}:${pad2(reminder.minute)}`}
                    chevron
                    showSeparator
                    onPress={openTimeSheet}
                  />
                  <ListRow
                    title={t('me.reminderRecipientTitle')}
                    subtitle={t('me.reminderRecipientSub')}
                    icon={<PersonIcon size={16} color="#FFFFFF" />}
                    iconColor="teal"
                    value={reminderTargetName}
                    chevron
                    onPress={() => setRecipientSheetOpen(true)}
                  />
                </>
              ) : null}
            </>
          )}
        </GroupedSection>

        {/* 5. 默认排盘规则 */}
        <GroupedSection title={t('me.groupRules')} footer={t('me.rulesFooter')}>
          <ListRow
            title={t('me.trueSolarTitle')}
            subtitle={t('me.trueSolarSub')}
            icon={<SlidersIcon size={16} color="#FFFFFF" />}
            iconColor="blue"
            showSeparator
            right={
              <Switch
                value={settings.useTrueSolarTime}
                onValueChange={(v) => updateSettings({ useTrueSolarTime: v })}
                trackColor={{ false: colors.fill, true: colors.tint }}
                thumbColor="#FFFFFF"
                {...({ activeThumbColor: '#FFFFFF' } as object)}
              />
            }
          />
          <ListRow
            title={t('me.ziSplitTitle')}
            subtitle={t('me.ziSplitSub')}
            right={
              settings.ziHourMode === 'split' ? (
                <CheckSymbol size={18} color={colors.tint} />
              ) : undefined
            }
            showSeparator
            onPress={() => updateSettings({ ziHourMode: 'split' })}
          />
          <ListRow
            title={t('me.ziWholeTitle')}
            subtitle={t('me.ziWholeSub')}
            right={
              settings.ziHourMode === 'whole' ? (
                <CheckSymbol size={18} color={colors.tint} />
              ) : undefined
            }
            onPress={() => updateSettings({ ziHourMode: 'whole' })}
          />
        </GroupedSection>

        {/* 6. 数据与隐私 */}
        <GroupedSection title={t('me.groupData')} footer={t('me.dataFooter')}>
          <ListRow
            title={t('me.savedProfilesTitle')}
            icon={<ShieldIcon size={16} color="#FFFFFF" />}
            iconColor="green"
            value={t('me.profilesCount', { n: profilesCount })}
            showSeparator
          />
          <ListRow
            title={t('me.backupCopyTitle')}
            subtitle={backupCopied ? t('me.backupCopied', { n: profilesCount }) : t('me.backupCopySub')}
            icon={<CopySymbol size={15} color="#FFFFFF" />}
            iconColor="blue"
            disabled={profilesCount === 0}
            onPress={() => void handleCopyBackup()}
            showSeparator
          />
          <ListRow
            title={t('me.backupRestoreTitle')}
            subtitle={t('me.backupRestoreSub')}
            icon={<RefreshSymbol size={15} color="#FFFFFF" />}
            iconColor="teal"
            chevron
            onPress={() => {
              setRestoreMsg(null);
              setRestoreOpen(true);
            }}
            showSeparator
          />
          <ListRow
            title={t('me.clearAiTitle')}
            subtitle={t('me.clearAiSub')}
            icon={<TrashSymbol size={16} color="#FFFFFF" />}
            iconColor="orange"
            value={aiCleared ? t('me.clearAiDone') : undefined}
            onPress={() => setClearAiOpen(true)}
            showSeparator
          />
          <ListRow
            title={t('me.clearAllTitle')}
            subtitle={profilesCount > 0 ? t('me.clearAllSubHas') : t('me.clearAllSubEmpty')}
            icon={<TrashSymbol size={16} color="#FFFFFF" />}
            iconColor="cinnabar"
            destructive
            disabled={profilesCount === 0}
            onPress={() => setClearConfirmOpen(true)}
          />
        </GroupedSection>

        {/* 7. 关于与免责声明 */}
        <GroupedSection title={t('me.groupAbout')}>
          <ListRow
            title={t('common.appName')}
            subtitle={t('common.appSubtitle')}
            icon={<BookOpenIcon size={16} color="#FFFFFF" />}
            iconColor="gray"
            value={`v${appVersion}`}
            showSeparator
          />
          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerTitle}>{t('me.dataSourceTitle')}</Text>
            <Text style={styles.disclaimerText}>{t('me.dataSourceText')}</Text>
          </View>
          <View style={styles.aboutSeparator} />
          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerTitle}>{t('me.disclaimerTitle')}</Text>
            <Text style={styles.disclaimerText}>{t('common.disclaimer')}</Text>
          </View>
        </GroupedSection>
      </View>

      {/* 语言选择 Sheet */}
      <LanguagePickerSheet visible={langSheetOpen} onClose={() => setLangSheetOpen(false)} />

      {/* 提醒时间选择 Sheet */}
      <Sheet
        visible={timeSheetOpen}
        onClose={() => setTimeSheetOpen(false)}
        title={t('me.timeSheetTitle')}
        subtitle={t('me.timeSheetSub', { time: `${pad2(draftHour)}:${pad2(draftMinute)}` })}
      >
        <View style={styles.timeSheetBody}>
          <Text style={styles.timeSectionLabel}>{t('me.hourLabel')}</Text>
          <ScrollView style={styles.hourScroll} contentContainerStyle={styles.hourGrid}>
            {HOURS.map((h) => {
              const active = h === draftHour;
              return (
                <Pressable
                  key={h}
                  onPress={() => setDraftHour(h)}
                  style={({ pressed }) => [
                    styles.timeOption,
                    active && { backgroundColor: colors.tint },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text
                    style={[
                      styles.timeOptionText,
                      { color: active ? colors.onTint : colors.label },
                    ]}
                  >
                    {t('picker.hourItem', { h: pad2(h) })}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.timeSectionLabel}>{t('me.minuteLabel')}</Text>
          <View style={styles.minuteRow}>
            {MINUTES.map((m) => {
              const active = m === draftMinute;
              return (
                <Pressable
                  key={m}
                  onPress={() => setDraftMinute(m)}
                  style={({ pressed }) => [
                    styles.minuteOption,
                    active && { backgroundColor: colors.tint },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text
                    style={[
                      styles.timeOptionText,
                      { color: active ? colors.onTint : colors.label },
                    ]}
                  >
                    {t('picker.minuteItem', { m: pad2(m) })}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Button
            title={t('me.saveTimeBtn')}
            variant="filled"
            size="large"
            onPress={() => {
              reminder.setTime(draftHour, draftMinute);
              setTimeSheetOpen(false);
            }}
            style={{ width: '100%', marginTop: 6 }}
          />
        </View>
      </Sheet>

      {/* 提醒对象选择 Sheet */}
      <ProfilePickerSheet
        visible={recipientSheetOpen}
        onClose={() => setRecipientSheetOpen(false)}
        title={t('me.recipientSheetTitle')}
        profiles={profiles}
        selfId={selfProfile?.id}
        selectedId={reminder.profileId}
        noneOption={{
          label: t('me.recipientNoneLabel'),
          subtitle: selfProfile
            ? t('me.recipientNoneSubSelf', { name: selfName })
            : t('me.recipientNoneSubEmpty'),
        }}
        onSelect={(id) => reminder.setProfileId(id)}
      />

      <ConfirmDialog
        visible={clearConfirmOpen}
        title={t('me.clearAllTitle')}
        message={t('me.clearConfirmMsg', { n: profilesCount })}
        confirmText={t('me.clearConfirmBtn')}
        destructive
        onCancel={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          clearAll();
          setClearConfirmOpen(false);
        }}
      />

      <ConfirmDialog
        visible={clearAiOpen}
        title={t('me.clearAiTitle')}
        message={t('me.clearAiConfirmMsg')}
        confirmText={t('me.clearAiConfirmBtn')}
        destructive
        onCancel={() => setClearAiOpen(false)}
        onConfirm={() => {
          setClearAiOpen(false);
          void aiSettings.clearAllKeys().then(() => setAiCleared(true));
        }}
      />

      {/* 从备份码恢复 */}
      <Sheet
        visible={restoreOpen}
        onClose={() => setRestoreOpen(false)}
        title={t('me.backupSheetTitle')}
      >
        <View style={styles.timeSheetBody}>
          <Text style={styles.backupDesc}>{t('me.backupSheetDesc')}</Text>
          <TextInput
            value={restoreText}
            onChangeText={(v) => {
              setRestoreText(v);
              setRestoreMsg(null);
            }}
            placeholder={t('me.backupPlaceholder')}
            placeholderTextColor={colors.tertiaryLabel}
            multiline
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.backupInput}
          />
          {restoreMsg ? (
            <View style={[styles.backupMsg, { backgroundColor: restoreMsg.ok ? wuXing['木'].soft : colors.badSoft }]}>
              <Text style={[styles.backupMsgText, { color: restoreMsg.ok ? wuXing['木'].color : colors.bad }]}>
                {restoreMsg.text}
              </Text>
            </View>
          ) : null}
          <Button
            title={restoreMsg?.ok ? t('common.close') : t('me.backupRestoreBtn')}
            variant="filled"
            size="large"
            disabled={!restoreMsg?.ok && !restoreText.trim()}
            onPress={() => (restoreMsg?.ok ? setRestoreOpen(false) : handleRestore())}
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
    selfCard: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 15,
      gap: 14,
    },
    selfAvatar: {
      width: 52,
      height: 52,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selfAvatarText: {
      fontFamily: Fonts.serif,
      fontSize: 24,
      fontWeight: '700',
    },
    selfInfo: {
      flex: 1,
      gap: 5,
    },
    selfNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    selfBaziRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    selfBaziPillars: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    selfBaziPair: {
      fontFamily: Fonts.serif,
      fontSize: 14.5,
      fontWeight: '700',
    },
    selfBaziPairLatin: {
      fontSize: 13,
    },
    selfMeta: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    reminderErrorBox: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: colors.dangerSoft,
    },
    reminderErrorText: {
      fontSize: 13,
      lineHeight: 19,
    },
    timeSheetBody: {
      padding: 16,
      gap: 12,
    },
    backupInput: {
      minHeight: 120,
      maxHeight: 220,
      borderRadius: radius.input,
      backgroundColor: colors.fill,
      color: colors.label,
      fontSize: 14,
      padding: 12,
      textAlignVertical: 'top',
    },
    backupDesc: {
      fontSize: 13.5,
      lineHeight: 19,
      color: colors.secondaryLabel,
    },
    backupMsg: {
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    backupMsgText: {
      fontSize: 14,
      lineHeight: 20,
    },
    timeSectionLabel: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    hourScroll: {
      maxHeight: 200,
    },
    hourGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    timeOption: {
      width: '22.5%',
      flexGrow: 1,
      minWidth: 64,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
    },
    minuteRow: {
      flexDirection: 'row',
      gap: 8,
    },
    minuteOption: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
    },
    timeOptionText: {
      fontSize: 14,
      fontWeight: '600',
    },
    aboutSeparator: {
      height: StyleSheet.hairlineWidth,
      marginStart: 16,
      backgroundColor: colors.separator,
    },
    disclaimerBox: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 6,
    },
    disclaimerTitle: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.label,
    },
    disclaimerText: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
  });
