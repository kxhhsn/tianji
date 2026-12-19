import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  ChevronLeft,
  ChevronRight,
  LevelSeal,
  Sheet,
  TaiSuiIcon,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  usePersonalTaiSui,
  useProfiles,
  useSelfProfile,
  useTaiSuiYear,
  type TaiSuiItem,
  type TaiSuiRelation,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

const REL_SHORT_KEYS: Record<TaiSuiRelation, UiKey> = {
  值太岁: 'taisui.relShort.zhi',
  冲太岁: 'taisui.relShort.chong',
  刑太岁: 'taisui.relShort.xing',
  害太岁: 'taisui.relShort.hai',
  破太岁: 'taisui.relShort.po',
};

function parseYearParam(raw?: string): number {
  const n = raw ? Number(raw) : NaN;
  const cur = new Date().getFullYear();
  return Number.isFinite(n) && n >= 1900 && n <= 2150 ? Math.round(n) : cur;
}

export default function TaiSuiScreen() {
  const { year: yearParam } = useLocalSearchParams<{ year?: string }>();
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const selfProfile = useSelfProfile();
  const profiles = useProfiles();
  const activeProfile = selfProfile ?? profiles[0];

  const [year, setYear] = useState<number>(() => parseYearParam(yearParam));
  const [selectedItem, setSelectedItem] = useState<TaiSuiItem | null>(null);

  const taiSuiYear = useTaiSuiYear(year);
  const myTaiSui = usePersonalTaiSui(activeProfile?.id, year);

  const levelPalette = (level: TaiSuiItem['level']) => {
    if (level === 'high') {
      return { color: colors.tint, soft: colors.tintSoft, label: t('taisui.levelHigh') };
    }
    if (level === 'mid') {
      return { color: colors.warning, soft: colors.warningSoft, label: t('taisui.levelMid') };
    }
    if (level === 'low') {
      return { color: colors.bad, soft: colors.badSoft, label: t('taisui.levelLow') };
    }
    return { color: colors.good, soft: colors.goodSoft, label: t('taisui.levelCalm') };
  };

  const myPalette = myTaiSui ? levelPalette(myTaiSui.level) : null;

  return (
    <>
      <PageScrollView>
        {/* 年份切换条 */}
        <View style={styles.yearBar}>
          <Pressable
            onPress={() => setYear((y) => y - 1)}
            hitSlop={8}
            accessibilityLabel={t('taisui.prevYearA11y')}
            style={({ pressed }) => [styles.yearArrow, pressed && { opacity: 0.65 }]}
          >
            <ChevronLeft size={18} color={colors.label} />
          </Pressable>

          <View style={styles.yearCenter}>
            <Text style={styles.yearTitle}>
              {t('taisui.yearTitle', {
                year: taiSuiYear.year,
                gz: f.termWith(taiSuiYear.ganZhi),
              })}
            </Text>
            <Text style={styles.yearSub}>
              {t('taisui.yearSub', { zodiac: f.termWith(taiSuiYear.shengXiao) })}
            </Text>
          </View>

          <Pressable
            onPress={() => setYear((y) => y + 1)}
            hitSlop={8}
            accessibilityLabel={t('taisui.nextYearA11y')}
            style={({ pressed }) => [styles.yearArrow, pressed && { opacity: 0.65 }]}
          >
            <ChevronRight size={18} color={colors.label} />
          </Pressable>
        </View>

        {/* 顶部：给「我」的提示 */}
        {activeProfile && myTaiSui && myPalette ? (
          <Card
            large
            category={`${activeProfile.input.name?.trim() || t('common.me')} · ${t('common.zodiac', { z: f.termWith(myTaiSui.shengXiao) })}`}
            categoryColor={myPalette.color}
            categoryIcon={<TaiSuiIcon size={15} color={myPalette.color} />}
            headerRight={
              <LevelSeal
                text={
                  myTaiSui.relations.length > 0
                    ? f.termWith(myTaiSui.relations[0])
                    : t('taisui.calmSeal')
                }
                color={myPalette.color}
                size="sm"
              />
            }
          >
            {myTaiSui.relations.length > 0 ? (
              <View style={styles.myRelations}>
                {myTaiSui.relations.map((r) => (
                  <View key={r} style={[styles.relChip, { backgroundColor: myPalette.soft }]}>
                    <Text style={[styles.relChipText, { color: myPalette.color }]}>
                      {f.termWith(r)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
            <Text style={[type.reading, { color: colors.label }]}>{myTaiSui.text}</Text>
          </Card>
        ) : (
          <Card
            category={t('taisui.myCardTitle')}
            categoryColor={colors.tint}
            categoryIcon={<TaiSuiIcon size={15} color={colors.tint} />}
            showChevron
            onPress={() => router.push('/new')}
          >
            <Text style={[type.subheadline, { color: colors.secondaryLabel }]}>
              {t('taisui.myCardEmptyDesc')}
            </Text>
          </Card>
        )}

        {/* 年度太岁总览 */}
        <Card category={t('taisui.overviewCat', { year: taiSuiYear.year })} categoryColor={colors.tint}>
          <Text style={[type.reading, { color: colors.label }]}>{taiSuiYear.summary}</Text>
        </Card>

        {/* 十二生肖宫格 */}
        <Card
          category={t('taisui.gridCat')}
          categoryColor={colors.tint}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('taisui.gridHint')}
            </Text>
          }
        >
          <View style={styles.zodiacGrid}>
            {taiSuiYear.items.map((item) => {
              const p = levelPalette(item.level);
              const isMine = myTaiSui?.zhi === item.zhi;
              const hasRel = item.relations.length > 0;
              return (
                <Pressable
                  key={item.zhi}
                  onPress={() => setSelectedItem(item)}
                  style={({ pressed }) => [
                    styles.zodiacCell,
                    {
                      backgroundColor: hasRel ? p.soft : colors.fillSecondary,
                      borderColor: isMine ? colors.tint : hasRel ? p.color : 'transparent',
                      borderWidth: isMine ? 1.8 : hasRel ? 1 : 0,
                    },
                    pressed && { opacity: 0.72 },
                  ]}
                >
                  <View style={styles.zodiacHead}>
                    <Text style={styles.zodiacZhi}>{f.termWith(item.zhi)}</Text>
                    {isMine ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
                  </View>
                  <Text
                    style={[
                      styles.zodiacName,
                      !isChinese && styles.zodiacNameLatin,
                      // 网页端不支持 adjustsFontSizeToFit，长名字（Обезьяна、Serpiente）直接用小一号字
                      !isChinese && f.termWith(item.shengXiao).length > 7 && styles.zodiacNameLong,
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {f.termWith(item.shengXiao)}
                  </Text>
                  <View style={styles.zodiacBadges}>
                    {hasRel ? (
                      item.relations.map((rel) => (
                        <View
                          key={rel}
                          style={[
                            styles.miniRelPill,
                            !isChinese && styles.miniRelPillWide,
                            { backgroundColor: p.color },
                          ]}
                        >
                          <Text
                            style={[styles.miniRelText, !isChinese && styles.miniRelTextLatin]}
                            numberOfLines={1}
                          >
                            {t(REL_SHORT_KEYS[rel])}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.calmText}>{t('taisui.calmSeal')}</Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </PageScrollView>

      {/* 生肖详情 Sheet */}
      <Sheet
        visible={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        title={
          selectedItem
            ? t('taisui.sheetTitle', {
                zodiac: f.termWith(selectedItem.shengXiao),
                zhi: f.termWith(selectedItem.zhi),
                year: taiSuiYear.year,
              })
            : ''
        }
        subtitle={
          selectedItem
            ? selectedItem.relations.length > 0
              ? selectedItem.relations.map((r) => f.termWith(r)).join(' / ')
              : t('taisui.sheetNoRel')
            : undefined
        }
      >
        {selectedItem ? (
          <View style={styles.sheetBody}>
            <View style={styles.sheetTags}>
              {selectedItem.relations.length > 0 ? (
                selectedItem.relations.map((r) => {
                  const p = levelPalette(selectedItem.level);
                  return (
                    <LevelSeal key={r} text={f.termWith(r)} color={p.color} size="sm" />
                  );
                })
              ) : (
                <LevelSeal text={t('taisui.levelCalm')} tone="good" variant="soft" size="sm" />
              )}
              <Text style={styles.sheetLevelLabel}>
                {t('taisui.impactLevel', { level: levelPalette(selectedItem.level).label })}
              </Text>
            </View>
            <Text style={[type.reading, { color: colors.label }]}>{selectedItem.text}</Text>
          </View>
        ) : null}
      </Sheet>
    </>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    yearBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    yearArrow: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    yearCenter: {
      alignItems: 'center',
      gap: 2,
    },
    yearTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    yearSub: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    myRelations: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 10,
    },
    relChip: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    relChipText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
    zodiacGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    zodiacCell: {
      width: '23%',
      flexGrow: 1,
      minWidth: 72,
      borderRadius: radius.card,
      paddingVertical: 10,
      paddingHorizontal: 6,
      alignItems: 'center',
      gap: 4,
    },
    zodiacHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    zodiacZhi: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    zodiacName: {
      fontFamily: Fonts.serif,
      fontSize: 20,
      fontWeight: '700',
      color: colors.label,
    },
    zodiacNameLatin: {
      fontSize: 14.5,
    },
    zodiacNameLong: {
      fontSize: 12.5,
    },
    zodiacBadges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 4,
      minHeight: 20,
      alignItems: 'center',
    },
    miniRelPill: {
      width: 20,
      height: 20,
      borderRadius: 5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    miniRelPillWide: {
      // 'auto' 而不是 undefined：网页端（react-native-web）会忽略 undefined，宽度停在 20，外文只露出首字母
      width: 'auto',
      minWidth: 20,
      paddingHorizontal: 6,
    },
    miniRelText: {
      fontFamily: Fonts.serif,
      fontSize: 11.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    miniRelTextLatin: {
      fontFamily: Fonts.sans,
      fontSize: 10.5,
    },
    calmText: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    sheetBody: {
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 28,
      gap: 14,
    },
    sheetTags: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    sheetLevelLabel: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
  });
