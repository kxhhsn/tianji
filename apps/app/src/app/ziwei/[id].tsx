import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  EmptyState,
  LevelSeal,
  LoadingState,
  SegmentedControl,
  Sheet,
  Term,
  ZiWeiGridIcon,
} from '@/components/ui';
import { Fonts, Layout } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useProfile, useZiWei, type DiZhi, type ZiWeiPalace, type ZiWeiStar } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesHydrated } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

/**
 * 4×4 紫微十二宫固定地支布局：
 * 巳 午 未 申
 * 辰 □  □  酉
 * 卯 □  □  戌
 * 寅 丑 子 亥
 */
const TOP_ROW: DiZhi[] = ['巳', '午', '未', '申'];
const MID_LEFT: DiZhi[] = ['辰', '卯'];
const MID_RIGHT: DiZhi[] = ['酉', '戌'];
const BOTTOM_ROW: DiZhi[] = ['寅', '丑', '子', '亥'];

const MUTAGEN_LABELS = ['禄', '权', '科', '忌'] as const;

export default function ZiWeiScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isRTL } = useLocale();
  const { isWide } = useResponsive();
  const hydrated = useProfilesHydrated();

  const profile = useProfile(id);
  const chart = useZiWei(id);

  const [selectedZhi, setSelectedZhi] = useState<DiZhi | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [boardMode, setBoardMode] = useState<'fit' | 'wide'>('fit');

  const palaceByZhi = useMemo(() => {
    const map = new Map<DiZhi, ZiWeiPalace>();
    if (chart) {
      for (const p of chart.palaces) {
        map.set(p.zhi, p);
      }
    }
    return map;
  }, [chart]);

  if (!hydrated) {
    return <LoadingState label={t('ziwei.loading')} fullScreen />;
  }

  if (!profile || chart === undefined) {
    return (
      <PageScrollView>
        <EmptyState
          title={t('ziwei.errorTitle')}
          description={t('ziwei.errorDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
        />
      </PageScrollView>
    );
  }

  if (chart === null) {
    const ownerName = profile.input.name?.trim() || t('common.thisProfile');
    return (
      <>
        <Stack.Screen options={{ title: t('ziwei.titleNamed', { name: ownerName }) }} />
        <PageScrollView>
          <EmptyState
            icon={<ZiWeiGridIcon size={36} color={colors.secondaryLabel} />}
            title={t('ziwei.needHourTitle')}
            description={t('ziwei.needHourDesc', { name: ownerName })}
            actionTitle={t('nav.fuzzy')}
            onAction={() =>
              router.push({ pathname: '/fuzzy', params: { profileId: profile.id } })
            }
            secondaryActionTitle={t('chart.editBirth')}
            onSecondaryAction={() => router.push(`/edit/${profile.id}`)}
          />
        </PageScrollView>
      </>
    );
  }

  const name = profile.input.name?.trim() || t('common.unnamed');
  const activePalace =
    (selectedZhi ? palaceByZhi.get(selectedZhi) : undefined) ??
    palaceByZhi.get(chart.soulZhi) ??
    chart.palaces[0];

  const getMutagenColor = (m: ZiWeiStar['mutagen']) => {
    if (m === '禄') return colors.good;
    if (m === '权') return colors.tint;
    if (m === '科') return colors.info;
    return colors.bad;
  };

  const openPalace = (zhi: DiZhi) => {
    setSelectedZhi(zhi);
    setSheetOpen(true);
  };

  const renderPalaceCell = (zhi: DiZhi) => {
    const p = palaceByZhi.get(zhi);
    if (!p) return <View key={zhi} style={styles.cell} />;
    const isMing = p.zhi === chart.soulZhi;
    const isBody = p.isBodyPalace;
    const isDecadal = p.name === chart.current.decadalPalace;
    const isSelected = activePalace?.zhi === zhi;
    const compact = !isWide && boardMode === 'fit';

    return (
      <Pressable
        key={zhi}
        onPress={() => openPalace(zhi)}
        style={({ pressed }) => [
          styles.cell,
          compact && styles.cellCompact,
          isMing && { backgroundColor: colors.tintSoft },
          !isMing && isBody && { backgroundColor: colors.warningSoft },
          isSelected && { borderColor: colors.tint, borderWidth: 1.6 },
          pressed && { opacity: 0.72 },
        ]}
      >
        {/* 主星区 */}
        <View style={styles.starsBlock}>
          {p.majorStars.length > 0 ? (
            p.majorStars.map((st) => (
              <View key={st.name} style={styles.starLine}>
                <Text
                  style={[
                    styles.majorStarName,
                    compact && styles.majorStarNameCompact,
                    { color: colors.tint },
                  ]}
                  numberOfLines={1}
                >
                  {f.star(st.name)}
                </Text>
                {st.brightness ? (
                  <Text style={[styles.brightnessText, compact && styles.brightnessCompact]}>
                    {f.brightness(st.brightness)}
                  </Text>
                ) : null}
                {st.mutagen ? (
                  <View
                    style={[
                      styles.mutagenDot,
                      { backgroundColor: getMutagenColor(st.mutagen) },
                    ]}
                  >
                    <Text style={styles.mutagenDotText}>{f.mutagen(st.mutagen)}</Text>
                  </View>
                ) : null}
              </View>
            ))
          ) : (
            <Text style={styles.emptyMajorText}>{t('ziwei.emptyPalace')}</Text>
          )}

          {/* 辅星（紧凑模式最多 3 颗） */}
          {p.minorStars.length > 0 ? (
            <View style={styles.minorWrap}>
              {p.minorStars.slice(0, compact ? 3 : 6).map((st) => (
                <Text
                  key={st.name}
                  style={[styles.minorStarName, compact && styles.minorStarCompact]}
                  numberOfLines={1}
                >
                  {f.star(st.name)}
                </Text>
              ))}
            </View>
          ) : null}
        </View>

        {/* 底部宫名与干支大限 */}
        <View style={styles.cellFooter}>
          <View style={styles.cellFooterTop}>
            <Text
              style={[
                styles.palaceName,
                compact && styles.palaceNameCompact,
                isMing && { color: colors.tint },
              ]}
              numberOfLines={1}
            >
              {f.termWith(p.name)}
            </Text>
            {isBody ? (
              <View style={[styles.miniTag, { backgroundColor: colors.warning }]}>
                <Text style={styles.miniTagText}>{t('ziwei.bodyTag')}</Text>
              </View>
            ) : null}
            {isDecadal ? (
              <View style={[styles.miniTag, { backgroundColor: colors.info }]}>
                <Text style={styles.miniTagText}>{t('ziwei.decadalTag')}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.cellFooterBottom}>
            <Text style={styles.decadalText}>
              {p.decadal[0]}-{p.decadal[1]}
            </Text>
            <Text style={styles.ganZhiText}>{f.termWith(p.ganZhi)}</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  const boardInner = (
    <View style={[styles.board, !isWide && boardMode === 'wide' && styles.boardWide]}>
      {/* Row 0: 巳 午 未 申 */}
      <View style={[styles.boardRow, isRTL && styles.ltrRowInRtl]}>
        {TOP_ROW.map((z) => renderPalaceCell(z))}
      </View>

      {/* Row 1-2: 辰/卯 + 中宫 2×2 + 酉/戌 */}
      <View style={[styles.boardMiddle, isRTL && styles.ltrRowInRtl]}>
        <View style={styles.sideCol}>{MID_LEFT.map((z) => renderPalaceCell(z))}</View>

        {/* 中宫 2×2 命主信息 */}
        <View style={styles.centerBox}>
          <Text style={styles.centerName} numberOfLines={1}>
            {name}
          </Text>
          <View style={[styles.centerBadge, { backgroundColor: colors.tintSoft }]}>
            <Text style={[styles.centerBadgeText, { color: colors.tint }]}>
              {f.termWith(chart.fiveElementsClass)}
            </Text>
          </View>
          <Text style={styles.centerInfo} numberOfLines={2}>
            {chart.lunarDate} {f.shiChen(chart.time)}
          </Text>
          <View style={styles.centerMetaRow}>
            <Text style={styles.centerMeta}>
              {t('ziwei.soulLord', { star: f.star(chart.soul) })}
            </Text>
            <Text style={styles.centerMeta}>
              {t('ziwei.bodyLord', { star: f.star(chart.body) })}
            </Text>
          </View>
          <View style={styles.centerDivider} />
          <Text style={styles.centerCurrent} numberOfLines={2}>
            {t('ziwei.decadalCenter', {
              palace: f.termWith(chart.current.decadalPalace),
              start: chart.current.decadalRange[0],
              end: chart.current.decadalRange[1],
            })}
          </Text>
          <Text style={styles.centerCurrent} numberOfLines={2}>
            {t('ziwei.yearlyCenter', {
              gz: f.termWith(chart.current.yearlyGanZhi),
              age: chart.current.nominalAge,
            })}
          </Text>
          {chart.current.yearlyMutagen.length > 0 ? (
            <View style={styles.centerMutagenRow}>
              {chart.current.yearlyMutagen.slice(0, 4).map((star, idx) => (
                <View key={idx} style={styles.centerMutagenChip}>
                  <Text
                    style={[
                      styles.centerMutagenTag,
                      { color: getMutagenColor(MUTAGEN_LABELS[idx]) },
                    ]}
                  >
                    {f.mutagen(MUTAGEN_LABELS[idx])}
                  </Text>
                  <Text style={styles.centerMutagenStar} numberOfLines={1}>
                    {f.star(star)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.sideCol}>{MID_RIGHT.map((z) => renderPalaceCell(z))}</View>
      </View>

      {/* Row 3: 寅 丑 子 亥 */}
      <View style={[styles.boardRow, isRTL && styles.ltrRowInRtl]}>
        {BOTTOM_ROW.map((z) => renderPalaceCell(z))}
      </View>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: t('ziwei.titleNamed', { name }) }} />
      <PageScrollView maxWidth={Layout.wideDashboardWidth}>
        {/* 窄屏切换全景 / 放大横向滚动 */}
        {!isWide ? (
          <View style={styles.modeBar}>
            <Text style={[type.footnote, { color: colors.secondaryLabel, flex: 1 }]}>
              {t('ziwei.tapPalaceHint')}
            </Text>
            <View style={{ minWidth: 148, maxWidth: 184 }}>
              <SegmentedControl
                size="sm"
                options={[
                  { value: 'fit', label: t('ziwei.modeFit') },
                  { value: 'wide', label: t('ziwei.modeWide') },
                ]}
                value={boardMode}
                onChange={setBoardMode}
              />
            </View>
          </View>
        ) : null}

        {/* 4×4 星盘 */}
        <Card padded={false} style={styles.boardCard}>
          {!isWide && boardMode === 'wide' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.hScrollPad}>
              {boardInner}
            </ScrollView>
          ) : (
            <View style={styles.fitPad}>{boardInner}</View>
          )}
        </Card>

        {/* 当前选中宫位解读卡 */}
        {activePalace ? (
          <Card
            category={t('ziwei.palaceSheetTitle', {
              name: f.termWith(activePalace.name),
              gz: f.termWith(activePalace.ganZhi),
            })}
            categoryColor={colors.tint}
            categoryIcon={<ZiWeiGridIcon size={15} color={colors.tint} />}
            headerRight={
              <View style={styles.palaceBadges}>
                {activePalace.zhi === chart.soulZhi ? (
                  <LevelSeal text={t('ziwei.mingPalace')} tone="tint" size="xs" />
                ) : null}
                {activePalace.isBodyPalace ? (
                  <LevelSeal text={t('ziwei.bodyPalace')} color={iconColors.orange} size="xs" />
                ) : null}
                <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
                  {t('ziwei.decadalAge', {
                    start: `\u2066${activePalace.decadal[0]}`,
                    end: `${activePalace.decadal[1]}\u2069`,
                  })}
                </Text>
              </View>
            }
          >
            <Text style={[type.reading, styles.palacePlain]}>{activePalace.plain}</Text>

            <View style={styles.starTermsSection}>
              <Text style={styles.starTermsLabel}>{t('ziwei.majorStarsLabel')}</Text>
              <View style={styles.starTermsWrap}>
                {activePalace.majorStars.length > 0 ? (
                  activePalace.majorStars.map((st) => (
                    <View key={st.name} style={styles.starTermChip}>
                      <Term
                        term={st.name}
                        label={f.star(st.name)}
                        category="紫微"
                        variant="underline"
                        textStyle={{ fontSize: 14, fontWeight: '600', color: colors.tint }}
                      />
                      {st.brightness ? (
                        <Text style={styles.starTermMeta}>{f.brightness(st.brightness)}</Text>
                      ) : null}
                      {st.mutagen ? (
                        <View
                          style={[
                            styles.mutagenBadge,
                            { backgroundColor: getMutagenColor(st.mutagen) },
                          ]}
                        >
                          <Text style={styles.mutagenBadgeText}>
                            {t('ziwei.huaMutagen', { m: f.mutagen(st.mutagen) })}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ))
                ) : (
                  <Text style={styles.mutedLine}>{t('ziwei.noMajorStars')}</Text>
                )}
              </View>
            </View>

            {activePalace.minorStars.length > 0 ? (
              <View style={styles.starTermsSection}>
                <Text style={styles.starTermsLabel}>{t('ziwei.minorStarsLabel')}</Text>
                <View style={styles.starTermsWrap}>
                  {activePalace.minorStars.map((st) => (
                    <Term
                      key={st.name}
                      term={st.name}
                      label={f.star(st.name)}
                      category="紫微"
                      variant="chip"
                      textStyle={{ fontSize: 12.5, fontWeight: '500' }}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {activePalace.adjectiveStars.length > 0 ? (
              <View style={styles.starTermsSection}>
                <Text style={styles.starTermsLabel}>
                  {t('ziwei.adjStarsLabel', { state: f.termWith(activePalace.changSheng) })}
                </Text>
                <Text style={styles.adjText}>
                  {activePalace.adjectiveStars.map((s) => f.star(s)).join(' · ')}
                </Text>
              </View>
            ) : null}
          </Card>
        ) : null}

        {/* 白话总览 */}
        {chart.summary.length > 0 ? (
          <Card category={t('ziwei.summaryCat')} categoryColor={iconColors.indigo}>
            <View style={styles.summaryList}>
              {chart.summary.map((line, idx) => (
                <View key={idx} style={styles.summaryRow}>
                  <View style={[styles.summaryDot, { backgroundColor: colors.tint }]} />
                  <Text style={[type.reading, styles.summaryText]}>{line}</Text>
                </View>
              ))}
            </View>
          </Card>
        ) : null}
      </PageScrollView>

      {/* 点宫位弹出详析 Sheet */}
      <Sheet
        visible={sheetOpen && !!activePalace}
        onClose={() => setSheetOpen(false)}
        title={
          activePalace
            ? t('ziwei.palaceSheetTitle', {
                name: f.termWith(activePalace.name),
                gz: f.termWith(activePalace.ganZhi),
              })
            : ''
        }
        subtitle={
          activePalace
            ? t('ziwei.palaceSheetSub', {
                start: activePalace.decadal[0],
                end: activePalace.decadal[1],
                state: f.termWith(activePalace.changSheng),
              })
            : undefined
        }
      >
        {activePalace ? (
          <ScrollView contentContainerStyle={styles.sheetContent}>
            <Text style={[type.reading, { color: colors.label }]}>{activePalace.plain}</Text>

            <View style={styles.starTermsSection}>
              <Text style={styles.starTermsLabel}>{t('ziwei.majorStarsSheetLabel')}</Text>
              <View style={styles.starTermsWrap}>
                {activePalace.majorStars.length > 0 ? (
                  activePalace.majorStars.map((st) => (
                    <View key={st.name} style={styles.starTermChip}>
                      <Term
                        term={st.name}
                        label={f.star(st.name)}
                        category="紫微"
                        variant="underline"
                        textStyle={{ fontSize: 14.5, fontWeight: '600', color: colors.tint }}
                      />
                      {st.brightness ? (
                        <Text style={styles.starTermMeta}>{f.brightness(st.brightness)}</Text>
                      ) : null}
                      {st.mutagen ? (
                        <View
                          style={[
                            styles.mutagenBadge,
                            { backgroundColor: getMutagenColor(st.mutagen) },
                          ]}
                        >
                          <Text style={styles.mutagenBadgeText}>
                            {t('ziwei.huaMutagen', { m: f.mutagen(st.mutagen) })}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ))
                ) : (
                  <Text style={styles.mutedLine}>{t('ziwei.emptyPalaceLong')}</Text>
                )}
              </View>
            </View>

            {activePalace.minorStars.length > 0 ? (
              <View style={styles.starTermsSection}>
                <Text style={styles.starTermsLabel}>{t('ziwei.minorStarsSheetLabel')}</Text>
                <View style={styles.starTermsWrap}>
                  {activePalace.minorStars.map((st) => (
                    <Term
                      key={st.name}
                      term={st.name}
                      label={f.star(st.name)}
                      category="紫微"
                      variant="chip"
                      textStyle={{ fontSize: 13 }}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {activePalace.adjectiveStars.length > 0 ? (
              <View style={styles.starTermsSection}>
                <Text style={styles.starTermsLabel}>{t('ziwei.adjStarsShort')}</Text>
                <Text style={styles.adjText}>
                  {activePalace.adjectiveStars.map((s) => f.star(s)).join(' · ')}
                </Text>
              </View>
            ) : null}
          </ScrollView>
        ) : null}
      </Sheet>
    </>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    modeBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 2,
    },
    boardCard: {
      overflow: 'hidden',
    },
    fitPad: {
      padding: 6,
    },
    hScrollPad: {
      padding: 8,
    },
    board: {
      gap: 4,
      width: '100%',
    },
    ltrRowInRtl: {
      flexDirection: 'row-reverse',
    },
    boardWide: {
      width: 640,
    },
    boardRow: {
      flexDirection: 'row',
      gap: 4,
    },
    boardMiddle: {
      flexDirection: 'row',
      gap: 4,
    },
    sideCol: {
      flex: 1,
      gap: 4,
    },
    cell: {
      flex: 1,
      minHeight: 112,
      backgroundColor: colors.fillSecondary,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.separator,
      padding: 6,
      justifyContent: 'space-between',
      gap: 4,
    },
    cellCompact: {
      minHeight: 96,
      padding: 4,
    },
    starsBlock: {
      gap: 2,
    },
    starLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      flexWrap: 'wrap',
    },
    majorStarName: {
      fontSize: 12.5,
      fontWeight: '700',
    },
    majorStarNameCompact: {
      fontSize: 11,
    },
    brightnessText: {
      fontSize: 9.5,
      color: colors.secondaryLabel,
    },
    brightnessCompact: {
      fontSize: 8.5,
    },
    mutagenDot: {
      paddingHorizontal: 3,
      paddingVertical: 0.5,
      borderRadius: 3,
    },
    mutagenDotText: {
      fontSize: 8.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    emptyMajorText: {
      fontSize: 10.5,
      color: colors.tertiaryLabel,
    },
    minorWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 3,
      marginTop: 2,
    },
    minorStarName: {
      fontSize: 10.5,
      color: colors.secondaryLabel,
    },
    minorStarCompact: {
      fontSize: 9.5,
    },
    cellFooter: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      paddingTop: 3,
      gap: 1,
    },
    cellFooterTop: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 3,
    },
    palaceName: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.label,
      flexShrink: 1,
    },
    palaceNameCompact: {
      fontSize: 10.5,
    },
    miniTag: {
      paddingHorizontal: 3,
      paddingVertical: 0.5,
      borderRadius: 3,
    },
    miniTagText: {
      fontSize: 8.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    cellFooterBottom: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 2,
    },
    decadalText: {
      fontSize: 9,
      color: colors.tertiaryLabel,
    },
    ganZhiText: {
      fontFamily: Fonts.serif,
      fontSize: 10,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    centerBox: {
      flex: 2,
      backgroundColor: colors.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.separator,
      padding: 8,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    centerName: {
      fontFamily: Fonts.serif,
      fontSize: 16,
      fontWeight: '700',
      color: colors.label,
    },
    centerBadge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    centerBadgeText: {
      fontSize: 11.5,
      fontWeight: '700',
    },
    centerInfo: {
      fontSize: 10.5,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    centerMetaRow: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    centerMeta: {
      fontSize: 10.5,
      fontWeight: '600',
      color: colors.label,
    },
    centerDivider: {
      width: '80%',
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: 2,
    },
    centerCurrent: {
      fontSize: 10,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    centerMutagenRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 4,
      marginTop: 2,
    },
    centerMutagenChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 5,
      paddingVertical: 1.5,
      borderRadius: 4,
    },
    centerMutagenTag: {
      fontSize: 9.5,
      fontWeight: '700',
    },
    centerMutagenStar: {
      fontSize: 9.5,
      color: colors.label,
    },
    palaceBadges: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      flexShrink: 1,
      gap: 6,
    },
    palacePlain: {
      color: colors.label,
      marginBottom: 12,
    },
    starTermsSection: {
      gap: 8,
      marginTop: 8,
    },
    starTermsLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    starTermsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      alignItems: 'center',
    },
    starTermChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
    },
    starTermMeta: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    mutagenBadge: {
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 4,
    },
    mutagenBadgeText: {
      fontSize: 10.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    mutedLine: {
      fontSize: 13,
      color: colors.tertiaryLabel,
    },
    adjText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    summaryList: {
      gap: 10,
    },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    summaryDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 10,
    },
    summaryText: {
      flex: 1,
      color: colors.label,
    },
    sheetContent: {
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 28,
      gap: 12,
    },
  });
