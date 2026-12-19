import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  Card,
  CompareIcon,
  EmptyState,
  HeartsRingsIcon,
  LevelSeal,
  LoadingState,
  ProfileAvatarSeal,
  ProfilePickerSheet,
  SwapIcon,
  UsersIcon,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useChartCompare, useProfiles, useSelfProfile } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function ChartCompareScreen() {
  const { a, b } = useLocalSearchParams<{ a?: string; b?: string }>();
  const { colors, wuXing, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const [pickedA, setPickedA] = useState<string | null>(a ?? null);
  const [pickedB, setPickedB] = useState<string | null>(b ?? null);
  const [pickerSide, setPickerSide] = useState<'a' | 'b' | null>(null);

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
  const compare = useChartCompare(aId ?? undefined, bId ?? undefined);

  if (!hydrated) {
    return <LoadingState label={t('today.loading')} fullScreen />;
  }

  if (profiles.length < 2) {
    return (
      <PageScrollView>
        <EmptyState
          icon={
            <LevelSeal text={t('compare.emptySeal')} tone="tint" variant="outline" size="lg" />
          }
          title={t('compare.emptyTitle')}
          description={t('compare.emptyDesc')}
          actionTitle={t('common.newProfile')}
          onAction={() => router.push('/new')}
        />
      </PageScrollView>
    );
  }

  const nameA = profileA?.input.name?.trim() || t('compare.profileAFallback');
  const nameB = profileB?.input.name?.trim() || t('compare.profileBFallback');

  return (
    <>
      <PageScrollView>
        {/* 两人选择器 */}
        <View style={styles.pickerBar}>
          <Pressable
            onPress={() => setPickerSide('a')}
            style={({ pressed }) => [styles.personBtn, pressed && { opacity: 0.72 }]}
          >
            <ProfileAvatarSeal name={nameA} highlight size={36} />
            <View style={styles.personInfo}>
              <Text style={styles.personTag}>{t('compare.personA')}</Text>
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
            accessibilityLabel={t('compare.swapA11y')}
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
              <Text style={styles.personTag}>{t('compare.personB')}</Text>
              <Text style={styles.personName} numberOfLines={1}>
                {nameB}
              </Text>
            </View>
          </Pressable>
        </View>

        {compare ? (
          <>
            {/* 亮点要点 */}
            {compare.highlights.length > 0 ? (
              <Card
                category={t('compare.highlightsCat')}
                categoryColor={colors.tint}
                categoryIcon={<CompareIcon size={15} color={colors.tint} />}
              >
                <View style={styles.highlightsList}>
                  {compare.highlights.map((h, i) => (
                    <View key={i} style={styles.highlightRow}>
                      <View style={[styles.dot, { backgroundColor: colors.tint }]} />
                      <Text style={[type.reading, styles.highlightText]}>{h}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            ) : null}

            {/* 命盘项并排对比表 */}
            <Card
              category={t('compare.coreTableCat')}
              categoryColor={colors.tint}
              headerRight={
                <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
                  {t('compare.diffHighlightHint')}
                </Text>
              }
            >
              <View style={styles.tableHead}>
                <Text style={[styles.colLabel, styles.colHeadText]}>{t('fuzzy.tableItemCol')}</Text>
                <Text style={[styles.colVal, styles.colHeadText, { color: colors.tint }]} numberOfLines={1}>
                  {nameA}
                </Text>
                <Text style={[styles.colVal, styles.colHeadText, { color: colors.info }]} numberOfLines={1}>
                  {nameB}
                </Text>
              </View>

              {compare.rows.map((row, idx) => (
                <View
                  key={row.key}
                  style={[
                    styles.tableRow,
                    idx > 0 && styles.tableRowBorder,
                    !row.same && styles.tableRowDiff,
                  ]}
                >
                  <View style={styles.colLabelWrap}>
                    <Text style={styles.rowLabel}>{row.label}</Text>
                    {row.same ? (
                      <Text style={styles.sameTag}>{t('compare.sameTag')}</Text>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.colVal,
                      styles.rowVal,
                      row.same ? styles.rowValSame : styles.rowValDiff,
                    ]}
                  >
                    {row.a}
                  </Text>
                  <Text
                    style={[
                      styles.colVal,
                      styles.rowVal,
                      row.same ? styles.rowValSame : styles.rowValDiff,
                    ]}
                  >
                    {row.b}
                  </Text>
                </View>
              ))}
            </Card>

            {/* 五行左右对比条 */}
            <Card category={t('compare.wuXingCat')} categoryColor={colors.tint}>
              <View style={styles.wxLegend}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.wxLegendSide, { color: colors.tint }]} numberOfLines={1}>
                    {nameA}
                  </Text>
                </View>
                <Text style={styles.wxLegendMid}>{f.termWith('五行')}</Text>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={[styles.wxLegendSide, { color: colors.info }]} numberOfLines={1}>
                    {nameB}
                  </Text>
                </View>
              </View>

              <View style={styles.wxList}>
                {compare.wuXing.map((item) => {
                  const token = wuXing[item.wuXing];
                  const maxVal = Math.max(
                    45,
                    ...compare.wuXing.flatMap((x) => [x.a, x.b]),
                  );
                  const pctA = Math.max(4, Math.min(100, Math.round((item.a / maxVal) * 100)));
                  const pctB = Math.max(4, Math.min(100, Math.round((item.b / maxVal) * 100)));
                  return (
                    <View key={item.wuXing} style={styles.wxRow}>
                      <Text style={styles.wxPct}>{Math.round(item.a)}%</Text>
                      <View style={styles.wxTrackLeft}>
                        <View
                          style={[
                            styles.wxFill,
                            { width: `${pctA}%`, backgroundColor: token.color },
                          ]}
                        />
                      </View>
                      <View
                        style={[
                          styles.wxBadge,
                          !isChinese && styles.wxBadgeLatin,
                          { backgroundColor: token.soft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.wxBadgeText,
                            !isChinese && styles.wxBadgeTextLatin,
                            { color: token.color },
                          ]}
                          numberOfLines={1}
                        >
                          {f.termWith(item.wuXing)}
                        </Text>
                      </View>
                      <View style={styles.wxTrackRight}>
                        <View
                          style={[
                            styles.wxFill,
                            { width: `${pctB}%`, backgroundColor: token.color },
                          ]}
                        />
                      </View>
                      <Text style={styles.wxPct}>{Math.round(item.b)}%</Text>
                    </View>
                  );
                })}
              </View>
            </Card>

            {/* 延伸入口 */}
            <View style={styles.actionRow}>
              <Button
                title={t('nav.relation')}
                variant="tinted"
                size="medium"
                icon={<UsersIcon size={16} color={colors.tint} />}
                onPress={() =>
                  router.push({
                    pathname: '/relation',
                    params: { a: aId ?? '', b: bId ?? '' },
                  })
                }
                style={{ flex: 1 }}
              />
              <Button
                title={t('nav.hehun')}
                variant="gray"
                size="medium"
                icon={<HeartsRingsIcon size={16} color={colors.label} />}
                onPress={() =>
                  router.push({
                    pathname: '/hehun',
                    params: { a: aId ?? '', b: bId ?? '' },
                  })
                }
                style={{ flex: 1 }}
              />
            </View>
          </>
        ) : null}
      </PageScrollView>

      <ProfilePickerSheet
        visible={pickerSide !== null}
        onClose={() => setPickerSide(null)}
        title={pickerSide === 'a' ? t('compare.pickATitle') : t('compare.pickBTitle')}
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

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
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
      gap: 2,
    },
    personTag: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.secondaryLabel,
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
    highlightsList: {
      gap: 10,
    },
    highlightRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 10,
    },
    highlightText: {
      flex: 1,
      color: colors.label,
    },
    tableHead: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingBottom: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
      gap: 8,
    },
    colLabel: {
      width: 68,
    },
    colLabelWrap: {
      width: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    colVal: {
      flex: 1,
    },
    colHeadText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: colors.secondaryLabel,
    },
    tableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      gap: 8,
      borderRadius: 6,
    },
    tableRowBorder: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    tableRowDiff: {
      backgroundColor: colors.fillSecondary,
    },
    rowLabel: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    sameTag: {
      fontSize: 10,
      color: colors.tertiaryLabel,
    },
    rowVal: {
      fontSize: 13.5,
      lineHeight: 19,
    },
    rowValSame: {
      color: colors.tertiaryLabel,
    },
    rowValDiff: {
      color: colors.label,
      fontWeight: '600',
    },
    wxLegend: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    wxLegendSide: {
      fontSize: 13,
      fontWeight: '700',
    },
    wxLegendMid: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
      minWidth: 44,
      paddingHorizontal: 4,
      textAlign: 'center',
    },
    wxList: {
      gap: 10,
    },
    wxRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    wxPct: {
      width: 34,
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    wxTrackLeft: {
      flex: 1,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.fill,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    wxTrackRight: {
      flex: 1,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.fill,
      overflow: 'hidden',
    },
    wxFill: {
      height: '100%',
      borderRadius: 5,
    },
    wxBadge: {
      width: 28,
      height: 28,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wxBadgeLatin: {
      width: 'auto',
      minWidth: 54,
      paddingHorizontal: 8,
    },
    wxBadgeText: {
      fontFamily: Fonts.serif,
      fontSize: 14,
      fontWeight: '700',
    },
    wxBadgeTextLatin: {
      fontFamily: Fonts.sans,
      fontSize: 12,
    },
    actionRow: {
      flexDirection: 'row',
      gap: 10,
    },
  });
