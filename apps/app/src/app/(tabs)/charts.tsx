import {
  ChevronRight,
  ConfirmDialog,
  EditSymbol,
  EllipsisIcon,
  EmptyState,
  GroupedSection,
  LargeTitleScreen,
  LevelSeal,
  ListRow,
  LoadingState,
  PersonIcon,
  PillarsIcon,
  PlusSymbol,
  Sheet,
  TrashSymbol,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { safeComputeChart, useProfiles, withContentLang } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated, useProfilesStore, type Profile } from '@/store/profiles';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function ChartsScreen() {
  const { colors, wuXing, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isRTL, isChinese, contentLang } = useLocale();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfId = useProfilesStore((s) => s.selfId);
  const setSelf = useProfilesStore((s) => s.setSelf);
  const removeProfile = useProfilesStore((s) => s.removeProfile);

  const [menuProfile, setMenuProfile] = useState<Profile | null>(null);
  const [deletingProfile, setDeletingProfile] = useState<Profile | null>(null);

  const selfProfile = profiles.find((p) => p.id === selfId);
  const otherProfiles = profiles.filter((p) => p.id !== selfId);

  const formatBirthBrief = (p: Profile): string => {
    const { calendar, year, month, day, isLeapMonth, hour, minute, timeUnknown } = p.input;
    const cal =
      calendar === 'lunar'
        ? isLeapMonth
          ? t('common.lunarLeapPrefix')
          : `${t('common.lunar')} `
        : `${t('common.solar')} `;
    const dateStr = f.date(year, month, day);
    if (timeUnknown) return `${cal}${dateStr} · ${t('common.timeUnknown')}`;
    return `${cal}${dateStr} ${f.time(hour, minute)}`;
  };

  const renderProfileRow = (p: Profile, isSelf: boolean, isLast: boolean) => {
    const res = withContentLang(contentLang, () => safeComputeChart(p.input));
    const chart = res.status === 'ok' ? res.chart : null;
    const displayName = p.input.name?.trim() || t('common.unnamed');
    const sealChar =
      p.input.name?.trim().slice(0, 1) ||
      (isChinese ? chart?.dayMaster.gan || '命' : displayName.slice(0, 1));
    const dmColor = chart ? wuXing[chart.dayMaster.wuXing] : null;

    return (
      <View key={p.id}>
        <Pressable
          onPress={() => router.push(`/chart/${p.id}`)}
          onLongPress={() => setMenuProfile(p)}
          style={({ pressed }) => [
            styles.profileRow,
            pressed && { backgroundColor: colors.fill },
          ]}
        >
          {/* 方形小印章头像（姓氏或日主字） */}
          <View
            style={[
              styles.sealAvatar,
              {
                backgroundColor: isSelf ? colors.tint : (dmColor?.soft ?? colors.fill),
              },
            ]}
          >
            <Text
              style={[
                styles.sealAvatarText,
                { color: isSelf ? colors.onTint : (dmColor?.color ?? colors.label) },
              ]}
            >
              {sealChar}
            </Text>
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={[type.headline, { color: colors.label }]} numberOfLines={1}>
                {displayName}
              </Text>
              <View style={styles.genderBadge}>
                <Text style={styles.genderText}>
                  {p.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')}
                </Text>
              </View>
              {isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
              {chart ? (
                <Text style={styles.strengthTag}>{f.termWith(chart.strength.level)}</Text>
              ) : null}
            </View>

            {chart ? (
              <View style={styles.pillarsRow}>
                <View style={[styles.pillarsGroup, isRTL && styles.ltrRowInRtl]}>
                  {chart.pillars.map((pil) => (
                    <Text
                      key={pil.key}
                      style={[styles.pillarPair, !isChinese && styles.pillarPairLatin]}
                    >
                      <Text style={{ color: wuXing[pil.ganWuXing].color }}>
                        {f.termWith(pil.gan)}
                      </Text>
                      {!isChinese ? <Text style={{ color: colors.tertiaryLabel }}>-</Text> : null}
                      <Text style={{ color: wuXing[pil.zhiWuXing].color }}>
                        {f.termWith(pil.zhi)}
                      </Text>
                    </Text>
                  ))}
                  {chart.timeUnknown ? (
                    <Text style={[styles.pillarPair, { color: colors.tertiaryLabel }]}>?</Text>
                  ) : null}
                </View>
                <Text style={styles.xiaoText}>
                  · {t('common.zodiac', { z: f.termWith(chart.shengXiao) })}
                </Text>
              </View>
            ) : (
              <Text style={styles.errorText}>{t('charts.parseError')}</Text>
            )}

            <Text style={styles.dateText}>{formatBirthBrief(p)}</Text>
          </View>

          <View style={styles.rowRight}>
            <Pressable
              onPress={(e) => {
                e.stopPropagation?.();
                setMenuProfile(p);
              }}
              hitSlop={10}
              accessibilityLabel={t('charts.manageA11y', { name: displayName })}
              style={({ pressed }) => [
                styles.moreBtn,
                pressed && { backgroundColor: colors.fill },
              ]}
            >
              <EllipsisIcon size={18} color={colors.secondaryLabel} />
            </Pressable>
            <ChevronRight size={15} color={colors.tertiaryLabel} />
          </View>
        </Pressable>

        {!isLast ? <View style={styles.rowSeparator} /> : null}
      </View>
    );
  };

  return (
    <LargeTitleScreen
      title={t('tabs.charts')}
      subtitle={
        hydrated && profiles.length > 0 ? t('charts.savedCount', { n: profiles.length }) : undefined
      }
      headerRight={
        <Pressable
          onPress={() => router.push('/new')}
          hitSlop={10}
          accessibilityLabel={t('common.newChart')}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: colors.tintSoft },
            pressed && { opacity: 0.65 },
          ]}
        >
          <PlusSymbol size={18} color={colors.tint} />
        </Pressable>
      }
    >
      {!hydrated ? (
        <LoadingState label={t('charts.loading')} />
      ) : profiles.length === 0 ? (
        <EmptyState
          icon={<LevelSeal text={t('charts.emptySeal')} tone="tint" variant="outline" size="lg" />}
          title={t('charts.emptyTitle')}
          description={t('charts.emptyDesc')}
          actionTitle={t('common.newChart')}
          onAction={() => router.push('/new')}
        />
      ) : (
        <View style={styles.groups}>
          {selfProfile ? (
            <GroupedSection title={t('charts.groupSelf')} footer={t('charts.groupSelfFooter')}>
              {renderProfileRow(selfProfile, true, true)}
            </GroupedSection>
          ) : null}

          {otherProfiles.length > 0 ? (
            <GroupedSection title={t('charts.groupFamily')}>
              {otherProfiles.map((p, idx) =>
                renderProfileRow(p, false, idx === otherProfiles.length - 1),
              )}
            </GroupedSection>
          ) : null}
        </View>
      )}

      {/* 右侧「…」或长按操作菜单 */}
      <Sheet
        visible={!!menuProfile}
        onClose={() => setMenuProfile(null)}
        title={menuProfile?.input.name?.trim() || t('common.unnamedChart')}
        subtitle={menuProfile ? formatBirthBrief(menuProfile) : undefined}
      >
        {menuProfile ? (
          <View style={styles.menuBody}>
            <GroupedSection>
              <ListRow
                title={t('charts.menuView')}
                icon={<PillarsIcon size={16} color="#FFFFFF" />}
                iconColor="cinnabar"
                chevron
                showSeparator
                onPress={() => {
                  const id = menuProfile.id;
                  setMenuProfile(null);
                  router.push(`/chart/${id}`);
                }}
              />
              <ListRow
                title={t('charts.menuEdit')}
                icon={<EditSymbol size={16} color="#FFFFFF" />}
                iconColor="blue"
                chevron
                showSeparator={menuProfile.id !== selfId}
                onPress={() => {
                  const id = menuProfile.id;
                  setMenuProfile(null);
                  router.push(`/edit/${id}`);
                }}
              />
              {menuProfile.id !== selfId ? (
                <ListRow
                  title={t('charts.menuSetSelf')}
                  subtitle={t('charts.menuSetSelfSub')}
                  icon={<PersonIcon size={16} color="#FFFFFF" />}
                  iconColor="orange"
                  onPress={() => {
                    setSelf(menuProfile.id);
                    setMenuProfile(null);
                  }}
                />
              ) : null}
            </GroupedSection>

            <GroupedSection>
              <ListRow
                title={t('charts.menuDelete')}
                destructive
                icon={<TrashSymbol size={16} color="#FFFFFF" />}
                iconColor="cinnabar"
                onPress={() => {
                  const target = menuProfile;
                  setMenuProfile(null);
                  setDeletingProfile(target);
                }}
              />
            </GroupedSection>
          </View>
        ) : null}
      </Sheet>

      {/* 删除确认框 */}
      <ConfirmDialog
        visible={!!deletingProfile}
        title={t('charts.deleteTitle')}
        message={t('charts.deleteMessage', {
          name: deletingProfile?.input.name?.trim() || t('common.unnamed'),
        })}
        confirmText={t('common.delete')}
        destructive
        onCancel={() => setDeletingProfile(null)}
        onConfirm={() => {
          if (deletingProfile) {
            removeProfile(deletingProfile.id);
          }
          setDeletingProfile(null);
        }}
      />
    </LargeTitleScreen>
  );
}

const makeStyles = ({ colors, space }: AppTheme) =>
  StyleSheet.create({
    addBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
    },
    groups: {
      gap: space.section,
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 12,
    },
    sealAvatar: {
      width: 44,
      height: 44,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    sealAvatarText: {
      fontFamily: Fonts.serif,
      fontSize: 20,
      fontWeight: '700',
    },
    profileInfo: {
      flex: 1,
      gap: 4,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    genderBadge: {
      backgroundColor: colors.fill,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 5,
    },
    genderText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    strengthTag: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.tint,
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 5,
      overflow: 'hidden',
    },
    pillarsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    pillarsGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    pillarPair: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    pillarPairLatin: {
      fontSize: 13,
      letterSpacing: 0,
    },
    xiaoText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    dateText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    errorText: {
      fontSize: 12.5,
      color: colors.danger,
    },
    rowRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    moreBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowSeparator: {
      height: StyleSheet.hairlineWidth,
      marginStart: 72,
      backgroundColor: colors.separator,
    },
    menuBody: {
      padding: 16,
      gap: 16,
    },
  });
