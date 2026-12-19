import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  ChevronRight,
  EmptyState,
  HeartsRingsIcon,
  IconBadge,
  LevelSeal,
  LoadingState,
  ProfileAvatarSeal,
  ProfilePickerSheet,
  SegmentedControl,
  SwapIcon,
  UsersIcon,
} from '@/components/ui';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useProfiles,
  useRelation,
  useSelfProfile,
  type RelationResult,
  type RelationType,
} from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

const RELATION_KEYS: Record<RelationType, UiKey> = {
  friend: 'relation.friend',
  partner: 'relation.partner',
  parentChild: 'relation.parentChild',
  colleague: 'relation.colleague',
};

function parseRelType(raw?: string): RelationType {
  if (raw === 'friend' || raw === 'partner' || raw === 'parentChild' || raw === 'colleague') {
    return raw;
  }
  return 'friend';
}

export default function RelationScreen() {
  const { a, b, type: typeParam } = useLocalSearchParams<{
    a?: string;
    b?: string;
    type?: string;
  }>();
  const { colors, iconColors, luck, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const [relType, setRelType] = useState<RelationType>(() => parseRelType(typeParam));
  const [pickedA, setPickedA] = useState<string | null>(a ?? null);
  const [pickedB, setPickedB] = useState<string | null>(b ?? null);
  const [pickerSide, setPickerSide] = useState<'a' | 'b' | null>(null);

  const relationOptions = useMemo(
    () =>
      (['friend', 'partner', 'parentChild', 'colleague'] as const).map((val) => ({
        value: val,
        label: t(RELATION_KEYS[val]),
      })),
    [t],
  );

  const aId = useMemo(() => {
    if (pickedA && profiles.some((p) => p.id === pickedA)) return pickedA;
    return selfProfile?.id ?? profiles[0]?.id ?? null;
  }, [pickedA, profiles, selfProfile]);

  const bId = useMemo(() => {
    if (pickedB && pickedB !== aId && profiles.some((p) => p.id === pickedB)) return pickedB;
    return profiles.find((p) => p.id !== aId)?.id ?? null;
  }, [pickedB, aId, profiles]);

  const profileA = profiles.find((p) => p.id === aId);
  const profileB = profiles.find((p) => p.id === bId);
  const result = useRelation(aId ?? undefined, bId ?? undefined, relType);

  if (!hydrated) {
    return <LoadingState label={t('relation.loading')} fullScreen />;
  }

  if (profiles.length < 2) {
    return (
      <PageScrollView>
        <EmptyState
          icon={
            <LevelSeal text={t('relation.emptySeal')} tone="tint" variant="outline" size="lg" />
          }
          title={t('compare.emptyTitle')}
          description={t('relation.emptyDesc')}
          actionTitle={t('common.newProfile')}
          onAction={() => router.push('/new')}
        />
      </PageScrollView>
    );
  }

  const nameA = profileA?.input.name?.trim() || t('compare.profileAFallback');
  const nameB = profileB?.input.name?.trim() || t('compare.profileBFallback');
  const isParentChild = relType === 'parentChild';
  const roleLabelA = isParentChild ? t('relation.parentRole') : t('hehun.partyA');
  const roleLabelB = isParentChild ? t('relation.childRole') : t('hehun.partyB');

  const getLevelColor = (lvl: RelationResult['level']) => {
    if (lvl === '非常契合') return colors.tint;
    if (lvl === '比较契合') return colors.good;
    if (lvl === '一般') return colors.neutral;
    return colors.bad;
  };

  return (
    <>
      <PageScrollView>
        {/* 关系类型分段控件 */}
        <SegmentedControl
          options={relationOptions}
          value={relType}
          onChange={setRelType}
        />

        {/* 恋人/夫妻入口 → 跳八字合婚 */}
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/hehun',
              params: { a: aId ?? '', b: bId ?? '' },
            })
          }
          style={({ pressed }) => [styles.hehunBanner, pressed && { opacity: 0.72 }]}
        >
          <IconBadge color="pink" size={28}>
            <HeartsRingsIcon size={15} color="#FFFFFF" />
          </IconBadge>
          <Text style={styles.hehunBannerText}>{t('relation.hehunBanner')}</Text>
          <ChevronRight size={15} color={colors.tertiaryLabel} />
        </Pressable>

        {/* 两人选择器（亲子模式明确标出家长 / 孩子） */}
        <View style={styles.pickerBar}>
          <Pressable
            onPress={() => setPickerSide('a')}
            style={({ pressed }) => [styles.personBtn, pressed && { opacity: 0.72 }]}
          >
            <ProfileAvatarSeal name={nameA} highlight size={36} />
            <View style={styles.personInfo}>
              <View style={styles.roleRow}>
                <View
                  style={[
                    styles.roleBadge,
                    { backgroundColor: isParentChild ? colors.tintSoft : colors.fill },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleBadgeText,
                      { color: isParentChild ? colors.tint : colors.secondaryLabel },
                    ]}
                  >
                    {roleLabelA}
                  </Text>
                </View>
              </View>
              <Text style={styles.personName} numberOfLines={1}>
                {nameA}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => {
              setPickedA(bId);
              setPickedB(aId);
            }}
            hitSlop={8}
            accessibilityLabel={
              isParentChild ? t('relation.swapParentChildA11y') : t('relation.swapBothA11y')
            }
            style={({ pressed }) => [styles.swapBtn, pressed && { opacity: 0.65 }]}
          >
            <SwapIcon size={16} color={colors.tint} />
          </Pressable>

          <Pressable
            onPress={() => setPickerSide('b')}
            style={({ pressed }) => [styles.personBtn, pressed && { opacity: 0.72 }]}
          >
            <ProfileAvatarSeal name={nameB} size={36} />
            <View style={styles.personInfo}>
              <View style={styles.roleRow}>
                <View
                  style={[
                    styles.roleBadge,
                    { backgroundColor: isParentChild ? colors.goodSoft : colors.fill },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleBadgeText,
                      { color: isParentChild ? colors.good : colors.secondaryLabel },
                    ]}
                  >
                    {roleLabelB}
                  </Text>
                </View>
              </View>
              <Text style={styles.personName} numberOfLines={1}>
                {nameB}
              </Text>
            </View>
          </Pressable>
        </View>

        {isParentChild ? (
          <Text style={styles.parentChildHint}>{t('relation.parentChildHint')}</Text>
        ) : null}

        {result ? (
          <>
            {/* 总分大卡 */}
            <Card
              large
              category={t('relation.matchCat', { type: t(RELATION_KEYS[relType]) })}
              categoryColor={getLevelColor(result.level)}
              categoryIcon={<UsersIcon size={15} color={getLevelColor(result.level)} />}
            >
              <View style={styles.heroRow}>
                <ScoreRing
                  score={result.score}
                  level={result.level}
                  accentColor={getLevelColor(result.level)}
                  size={112}
                  caption={t('relation.scoreCaption')}
                />
                <View style={styles.heroRight}>
                  <Text style={[type.callout, styles.summaryText]}>{result.summary}</Text>
                </View>
              </View>
            </Card>

            {/* 分项维度 */}
            <Card category={t('relation.itemsCat')} categoryColor={colors.tint}>
              <View style={styles.itemsList}>
                {result.items.map((item, idx) => {
                  const lt = luck[item.luck];
                  const pct =
                    item.maxScore > 0
                      ? Math.max(8, Math.min(100, Math.round((item.score / item.maxScore) * 100)))
                      : 50;
                  return (
                    <View
                      key={item.key}
                      style={[styles.itemBlock, idx > 0 && styles.itemBlockBorder]}
                    >
                      <View style={styles.itemHead}>
                        <View style={styles.itemHeadLeft}>
                          <Text style={[type.headline, { color: colors.label }]}>{item.title}</Text>
                          <LevelSeal
                            text={f.termWith(lt.label)}
                            color={lt.color}
                            variant="soft"
                            size="xs"
                          />
                        </View>
                        <Text style={[styles.itemScore, { color: lt.color }]}>
                          {item.score}/{item.maxScore}
                        </Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${pct}%`, backgroundColor: lt.color },
                          ]}
                        />
                      </View>
                      <Text style={styles.itemDetail}>{item.detail}</Text>
                    </View>
                  );
                })}
              </View>
            </Card>

            {/* 优势 / 注意 / 建议三组 */}
            {result.strengths.length > 0 ? (
              <Card category={t('relation.strengthsCat')} categoryColor={colors.good}>
                <View style={styles.bulletList}>
                  {result.strengths.map((s, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: colors.good }]} />
                      <Text style={[type.reading, styles.bulletText]}>{s}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            ) : null}

            {result.cautions.length > 0 ? (
              <Card category={t('relation.cautionsCat')} categoryColor={colors.bad}>
                <View style={styles.bulletList}>
                  {result.cautions.map((s, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: colors.bad }]} />
                      <Text style={[type.reading, styles.bulletText]}>{s}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            ) : null}

            {result.advice.length > 0 ? (
              <Card category={t('relation.adviceCat')} categoryColor={iconColors.blue}>
                <View style={styles.bulletList}>
                  {result.advice.map((s, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: iconColors.blue }]} />
                      <Text style={[type.reading, styles.bulletText]}>{s}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            ) : null}
          </>
        ) : null}
      </PageScrollView>

      <ProfilePickerSheet
        visible={pickerSide !== null}
        onClose={() => setPickerSide(null)}
        title={
          pickerSide === 'a'
            ? isParentChild
              ? t('relation.pickParentTitle')
              : t('hehun.pickATitle')
            : isParentChild
              ? t('relation.pickChildTitle')
              : t('hehun.pickBTitle')
        }
        profiles={profiles}
        selfId={selfProfile?.id}
        selectedId={pickerSide === 'a' ? aId : bId}
        disabledId={pickerSide === 'a' ? bId : aId}
        onSelect={(id) => {
          if (!id) return;
          if (pickerSide === 'a') setPickedA(id);
          else setPickedB(id);
        }}
      />
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    hehunBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    hehunBannerText: {
      flex: 1,
      fontSize: 13.5,
      fontWeight: '500',
      color: colors.label,
    },
    pickerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    personBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    personInfo: {
      flex: 1,
      gap: 3,
    },
    roleRow: {
      flexDirection: 'row',
    },
    roleBadge: {
      paddingHorizontal: 7,
      paddingVertical: 1.5,
      borderRadius: 5,
    },
    roleBadgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    personName: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.label,
    },
    swapBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    parentChildHint: {
      fontSize: 12,
      color: colors.secondaryLabel,
      paddingHorizontal: 4,
      marginTop: -6,
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    heroRight: {
      flex: 1,
    },
    summaryText: {
      color: colors.label,
      lineHeight: 24,
    },
    itemsList: {
      gap: 14,
    },
    itemBlock: {
      gap: 6,
    },
    itemBlockBorder: {
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    itemHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    itemHeadLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    itemScore: {
      fontSize: 14,
      fontWeight: '700',
    },
    barTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: 3,
    },
    itemDetail: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.secondaryLabel,
    },
    bulletList: {
      gap: 10,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    bulletDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 10,
    },
    bulletText: {
      flex: 1,
      color: colors.label,
    },
  });
