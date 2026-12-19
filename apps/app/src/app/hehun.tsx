import { InkFadeIn } from '@/components/InkMotion';
import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  Card,
  CheckSymbol,
  ChevronRight,
  EmptyState,
  HeartsRingsIcon,
  LevelSeal,
  ListRow,
  LoadingState,
  PlusSymbol,
  Sheet,
} from '@/components/ui';
import { SwapSymbol } from '@/components/ui2/Icons';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { safeComputeChart, useProfiles, useSelfProfile } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated, type Profile } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

function useProfileSummary(p: Profile | undefined): {
  title: string;
  gender: string;
  ganZhi: string;
  date: string;
} | null {
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  if (!p) return null;
  const res = safeComputeChart(p.input);
  const ganZhi =
    res.status === 'ok'
      ? res.chart.pillars.map((x) => f.termWith(x.ganZhi)).join(isChinese ? ' ' : ' · ') +
        (res.chart.timeUnknown ? ' ?' : '')
      : '';
  const calPrefix = p.input.calendar === 'lunar' ? t('common.lunar') : t('common.solar');
  const dateBase = `${calPrefix} ${f.date(p.input.year, p.input.month, p.input.day)}`;
  return {
    title: p.input.name?.trim() || t('common.unnamed'),
    gender: p.input.gender === 'male' ? t('common.maleFull') : t('common.femaleFull'),
    ganZhi,
    date: p.input.timeUnknown ? `${dateBase} · ${t('common.timeUnknown')}` : dateBase,
  };
}

export default function HeHunScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const { a: aParam } = useLocalSearchParams<{ a?: string }>();
  const normalizedAParam = Array.isArray(aParam) ? aParam[0] : aParam;
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const summarizeProfile = (p: Profile) => {
    const res = safeComputeChart(p.input);
    const ganZhi =
      res.status === 'ok'
        ? res.chart.pillars.map((x) => f.termWith(x.ganZhi)).join(isChinese ? ' ' : ' · ') +
          (res.chart.timeUnknown ? ' ?' : '')
        : '';
    const calPrefix = p.input.calendar === 'lunar' ? t('common.lunar') : t('common.solar');
    const dateBase = `${calPrefix} ${f.date(p.input.year, p.input.month, p.input.day)}`;
    return {
      title: p.input.name?.trim() || t('common.unnamed'),
      gender: p.input.gender === 'male' ? t('common.maleFull') : t('common.femaleFull'),
      ganZhi,
      date: p.input.timeUnknown ? `${dateBase} · ${t('common.timeUnknown')}` : dateBase,
    };
  };

  // aChoice / bChoice 为 undefined 表示用户还没主动选过（甲方默认路由参数 a 或"我"，乙方若恰好剩 1 人则自动预选）；null 表示主动清空
  const [aChoice, setAId] = useState<string | null | undefined>(normalizedAParam);
  const [prevAParam, setPrevAParam] = useState<string | undefined>(normalizedAParam);
  const [bChoice, setBId] = useState<string | null | undefined>(undefined);
  if (normalizedAParam !== prevAParam) {
    setPrevAParam(normalizedAParam);
    if (normalizedAParam) {
      setAId(normalizedAParam);
      if (bChoice === normalizedAParam) {
        setBId(undefined);
      }
    }
  }
  const [pickingSlot, setPickingSlot] = useState<'a' | 'b' | null>(null);

  // 由选择状态推导：已删除的档案视为未选；甲方未选过时优先参数 a，否则默认"我"
  const existing = (id: string | null | undefined) =>
    id && profiles.some((p) => p.id === id) ? id : undefined;
  const explicitB = existing(bChoice);
  const aId =
    aChoice === null
      ? undefined
      : (existing(aChoice) ??
        (selfProfile && selfProfile.id !== explicitB ? selfProfile.id : undefined));
  // 乙方未手动选过且除甲方外恰好只有 1 份档案时，自动预选为乙方
  const otherProfiles = aId ? profiles.filter((p) => p.id !== aId) : [];
  const bId =
    bChoice === undefined
      ? otherProfiles.length === 1
        ? otherProfiles[0].id
        : undefined
      : explicitB;

  const profileA = profiles.find((p) => p.id === aId);
  const profileB = profiles.find((p) => p.id === bId);

  const samePerson = Boolean(aId && bId && aId === bId);
  const canSubmit = Boolean(profileA && profileB && !samePerson);

  const handleSwap = () => {
    setAId(bId ?? null);
    setBId(aId ?? null);
  };

  const handleStart = () => {
    if (!aId || !bId || samePerson) return;
    router.push({ pathname: '/hehun-result', params: { a: aId, b: bId } });
  };

  return (
    <PageScrollView>
      <InkFadeIn delay={0} duration={200} offsetY={8} style={styles.hero}>
        <View style={styles.heroTitleRow}>
          <LevelSeal text={t('hehun.seal')} tone="tint" size="sm" animated delay={100} />
          <Text style={[type.title2, styles.heroTitle]}>{t('hehun.title')}</Text>
        </View>
        <Text style={[type.subheadline, styles.heroDesc]}>{t('hehun.desc')}</Text>
      </InkFadeIn>

      {!hydrated ? (
        <LoadingState label={t('editProfile.loading')} />
      ) : (
        <Card large delay={40}>
          {/* 甲方选择槽 */}
          <SlotCard
            label={t('hehun.badgeA')}
            profile={profileA}
            isSelf={profileA?.id === selfProfile?.id}
            placeholder={t('hehun.placeholderA')}
            onPress={() => setPickingSlot('a')}
          />

          {/* 中间双环 + 互换按钮 */}
          <View style={styles.midConnector}>
            <View style={styles.connectorLine} />
            <Pressable
              onPress={handleSwap}
              disabled={!aId && !bId}
              style={({ pressed }) => [
                styles.swapCircle,
                pressed && { opacity: 0.7 },
                !aId && !bId && { opacity: 0.45 },
              ]}
              accessibilityLabel={t('hehun.swapA11y')}
            >
              <HeartsRingsIcon size={17} color={colors.tint} />
              <SwapSymbol size={14} color={colors.secondaryLabel} />
            </Pressable>
            <View style={styles.connectorLine} />
          </View>

          {/* 乙方选择槽 */}
          <SlotCard
            label={t('hehun.badgeB')}
            profile={profileB}
            isSelf={profileB?.id === selfProfile?.id}
            placeholder={t('hehun.placeholderB')}
            onPress={() => setPickingSlot('b')}
          />

          {samePerson ? (
            <View style={styles.warnBox}>
              <Text style={styles.warnText}>{t('hehun.samePersonWarn')}</Text>
            </View>
          ) : null}

          <View style={styles.actionStack}>
            <Button
              title={t('hehun.startBtn')}
              variant="filled"
              size="large"
              haptic
              disabled={!canSubmit}
              onPress={handleStart}
            />
            <Button
              title={t('common.newProfile')}
              variant="gray"
              size="medium"
              icon={<PlusSymbol size={16} color={colors.label} />}
              onPress={() => router.push('/new')}
            />
          </View>

          {profiles.length < 2 ? (
            <Text style={styles.tipText}>{t('hehun.needTwoTip', { n: profiles.length })}</Text>
          ) : null}
        </Card>
      )}

      {/* 六维维度说明 */}
      <Card
        delay={90}
        category={t('hehun.dimsCat')}
        categoryColor={iconColors.pink}
        categoryIcon={<HeartsRingsIcon size={15} color={iconColors.pink} />}
      >
        <View style={styles.dimGrid}>
          {[
            { t: t('hehun.dim1Title'), d: t('hehun.dim1Desc') },
            { t: t('hehun.dim2Title'), d: t('hehun.dim2Desc') },
            { t: t('hehun.dim3Title'), d: t('hehun.dim3Desc') },
            { t: t('hehun.dim4Title'), d: t('hehun.dim4Desc') },
            { t: t('hehun.dim5Title'), d: t('hehun.dim5Desc') },
            { t: t('hehun.dim6Title'), d: t('hehun.dim6Desc') },
          ].map((item) => (
            <View key={item.t} style={styles.dimItem}>
              <Text style={styles.dimTitle}>{item.t}</Text>
              <Text style={styles.dimDesc}>{item.d}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* 选择档案弹层 */}
      <Sheet
        visible={pickingSlot !== null}
        onClose={() => setPickingSlot(null)}
        title={pickingSlot === 'a' ? t('hehun.pickATitle') : t('hehun.pickBTitle')}
        subtitle={t('hehun.pickSub')}
      >
        <View style={styles.modalBody}>
          {profiles.length === 0 ? (
            <View style={styles.emptyPicker}>
              <EmptyState
                title={t('hehun.emptyTitle')}
                description={t('hehun.emptyDesc')}
                actionTitle={t('hehun.emptyAction')}
                onAction={() => {
                  setPickingSlot(null);
                  router.push('/new');
                }}
              />
            </View>
          ) : (
            <ScrollView style={styles.pickerScroll}>
              {profiles.map((p, idx) => {
                const info = summarizeProfile(p);
                const currentId = pickingSlot === 'a' ? aId : bId;
                const otherId = pickingSlot === 'a' ? bId : aId;
                const selected = p.id === currentId;
                const usedByOther = p.id === otherId;
                return (
                  <ListRow
                    key={p.id}
                    title={info.title}
                    titleColor={selected ? colors.tint : undefined}
                    titleAccessory={
                      <View style={styles.pickerTagRow}>
                        <Text style={styles.pickerGender}>{info.gender}</Text>
                        {p.id === selfProfile?.id ? (
                          <LevelSeal text={t('common.me')} tone="tint" size="xs" />
                        ) : null}
                        {usedByOther ? (
                          <View style={styles.otherTag}>
                            <Text style={styles.otherTagText}>
                              {t('hehun.selectedAsOther', {
                                role: pickingSlot === 'a' ? t('hehun.partyB') : t('hehun.partyA'),
                              })}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    }
                    subtitle={`${info.date}${info.ganZhi ? ` · ${info.ganZhi}` : ''}`}
                    right={selected ? <CheckSymbol size={17} color={colors.tint} /> : undefined}
                    showSeparator={idx < profiles.length - 1}
                    onPress={() => {
                      if (pickingSlot === 'a') setAId(p.id);
                      else setBId(p.id);
                      setPickingSlot(null);
                    }}
                  />
                );
              })}
            </ScrollView>
          )}
          <View style={styles.modalDivider} />
          <View style={styles.modalFooter}>
            <Button
              title={t('hehun.newProfileShort')}
              variant="gray"
              size="medium"
              icon={<PlusSymbol size={15} color={colors.label} />}
              onPress={() => {
                setPickingSlot(null);
                router.push('/new');
              }}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Sheet>
    </PageScrollView>
  );
}

function SlotCard({
  label,
  profile,
  isSelf,
  placeholder,
  onPress,
}: {
  label: string;
  profile?: Profile;
  isSelf: boolean;
  placeholder: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const { isChinese } = useLocale();
  const info = useProfileSummary(profile);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.slotCard,
        profile && styles.slotCardFilled,
        pressed && { opacity: 0.76 },
      ]}
    >
      <View style={styles.slotBadge}>
        <Text style={styles.slotBadgeText} numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </Text>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        {info ? (
          <>
            <View style={styles.slotNameRow}>
              <Text style={styles.slotName}>{info.title}</Text>
              <Text style={styles.slotGender}>{info.gender}</Text>
              {isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
            </View>
            <Text style={[styles.slotGz, !isChinese && { letterSpacing: 0 }]}>
              {info.ganZhi || info.date}
            </Text>
          </>
        ) : (
          <Text style={styles.slotPlaceholder}>{placeholder}</Text>
        )}
      </View>
      <ChevronRight size={16} color={colors.tertiaryLabel} />
    </Pressable>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    hero: {
      gap: 6,
      paddingHorizontal: 2,
    },
    heroTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    heroTitle: {
      color: colors.label,
    },
    heroDesc: {
      color: colors.secondaryLabel,
      lineHeight: 21,
    },
    slotCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: radius.card,
      backgroundColor: colors.fillSecondary,
    },
    slotCardFilled: {
      backgroundColor: colors.fill,
    },
    slotBadge: {
      width: 42,
      height: 42,
      borderRadius: radius.input,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    slotBadgeText: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
      color: colors.tint,
    },
    slotNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      flexWrap: 'wrap',
    },
    slotName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.label,
    },
    slotGender: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    slotGz: {
      fontFamily: Fonts.serif,
      fontSize: 13.5,
      color: colors.secondaryLabel,
      letterSpacing: 1.4,
    },
    slotPlaceholder: {
      fontSize: 15,
      color: colors.tertiaryLabel,
    },
    midConnector: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginVertical: 10,
    },
    connectorLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    swapCircle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    warnBox: {
      marginTop: space.md,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.badSoft,
    },
    warnText: {
      fontSize: 13,
      color: colors.bad,
    },
    actionStack: {
      gap: space.sm,
      marginTop: space.lg,
    },
    tipText: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      textAlign: 'center',
      marginTop: space.md,
      lineHeight: 18,
    },
    dimGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: space.sm,
    },
    dimItem: {
      width: '48%',
      flexGrow: 1,
      minWidth: 140,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 12,
      gap: 4,
    },
    dimTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
    },
    dimDesc: {
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    modalBody: {
      maxHeight: 440,
    },
    emptyPicker: {
      padding: space.lg,
    },
    pickerScroll: {
      maxHeight: 340,
    },
    pickerTagRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    pickerGender: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    otherTag: {
      backgroundColor: colors.warningSoft,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: radius.xs,
    },
    otherTagText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.warning,
    },
    modalDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    modalFooter: {
      padding: space.md,
      flexDirection: 'row',
    },
  });
