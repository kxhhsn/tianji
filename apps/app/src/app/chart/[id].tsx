import { AiReadingCard } from '@/components/AiReadingCard';
import { StrengthMeter, WuXingChart } from '@/components/Charts';
import { DaYunTimeline } from '@/components/DaYunTimeline';
import { FourPillarsTable } from '@/components/FourPillarsTable';
import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  CalendarIcon,
  Card,
  ChartTrendIcon,
  ChatBubbleIcon,
  ChevronDown,
  ChevronUp,
  EditSymbol,
  EmptyState,
  GeJuIcon,
  GroupedSection,
  IconBadge,
  InfoSymbol,
  LanguageNoticeBanner,
  LevelSeal,
  ListRow,
  LoadingState,
  PosterIcon,
  ScaleIcon,
  SegmentedControl,
  SunIcon,
  Term,
  YearOrbitIcon,
  ZiWeiGridIcon,
} from '@/components/ui';
import { Fonts, getLuckyColorSwatch } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiReading } from '@/lib/ai';
import {
  useChart,
  useDayPillar,
  useGeJu,
  usePlaceName,
  useProfile,
  type GanZhiRelation,
  type PillarKey,
  type Reading,
  type ReadingKey,
  type WuXing,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import { useProfilesHydrated, useProfilesStore } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type ChartSection = 'overview' | 'reading' | 'fortune' | 'pro';
type ReadingMode = 'plain' | 'pro';

const PILLAR_NAMES: Record<PillarKey, string> = {
  year: '年柱',
  month: '月柱',
  day: '日柱',
  time: '时柱',
};

/** 命理解读单卡：默认展示白话（plainSummary + plain），底部可展开「专业解读（原文）」 */
function ReadingCard({
  reading,
  mode,
}: {
  reading: Reading;
  mode: ReadingMode;
}) {
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const [secondaryOpen, setSecondaryOpen] = useState(false);

  const showPlainPrimary = mode === 'plain';
  const primarySummary = showPlainPrimary ? reading.plainSummary : reading.summary;
  const primaryParagraphs = showPlainPrimary ? reading.plain : reading.paragraphs;
  const secondarySummary = showPlainPrimary ? reading.summary : reading.plainSummary;
  const secondaryParagraphs = showPlainPrimary ? reading.paragraphs : reading.plain;

  return (
    <Card>
      <View style={styles.readingTop}>
        <Text style={[type.headline, { color: colors.label }]}>{reading.title}</Text>
        <View style={styles.readingTopRight}>
          {!showPlainPrimary ? (
            <View style={[styles.originBadge, { backgroundColor: colors.fill }]}>
              <Text style={[styles.originBadgeText, { color: colors.secondaryLabel }]}>
                {t('chart.originalBadge')}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {reading.tags.length > 0 ? (
        <View style={styles.readingTags}>
          {reading.tags.slice(0, 4).map((tag) => (
            <View key={tag} style={[styles.readingTag, { backgroundColor: colors.tintSoft }]}>
              <Text style={[styles.readingTagText, { color: colors.tint }]}>{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Text style={[type.headline, styles.readingHeadline]}>{primarySummary}</Text>

      <View style={styles.readingParas}>
        {primaryParagraphs.map((p, i) => (
          <Text key={i} style={[type.reading, styles.readingPara]}>
            {p}
          </Text>
        ))}
      </View>

      {/* 底部展开专业解读（原文）或白话版 */}
      <View style={styles.readingFooter}>
        <Pressable
          onPress={() => setSecondaryOpen((v) => !v)}
          style={({ pressed }) => [styles.readingToggleBtn, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.readingToggleLeft}>
            <Text style={styles.readingToggleText}>
              {showPlainPrimary ? t('chart.proReadingToggle') : t('chart.plainReadingToggle')}
            </Text>
            {showPlainPrimary ? (
              <View style={[styles.originBadge, { backgroundColor: colors.fill }]}>
                <Text style={[styles.originBadgeText, { color: colors.secondaryLabel }]}>
                  {t('chart.originalBadge')}
                </Text>
              </View>
            ) : null}
          </View>
          {secondaryOpen ? (
            <ChevronUp size={15} color={colors.secondaryLabel} />
          ) : (
            <ChevronDown size={15} color={colors.secondaryLabel} />
          )}
        </Pressable>

        {secondaryOpen ? (
          <View style={styles.secondaryBox}>
            <Text style={styles.secondarySummary}>{secondarySummary}</Text>
            {secondaryParagraphs.map((p, i) => (
              <Text key={i} style={styles.secondaryPara}>
                {p}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

export default function ChartScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, wuXing, luck, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const placeName = usePlaceName();

  const formatWallText = (raw: string): string => {
    if (isChinese) return raw;
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(raw);
    if (!m) return raw;
    const dateStr = f.date(Number(m[1]), Number(m[2]), Number(m[3]));
    return m[4] !== undefined && m[5] !== undefined
      ? `${dateStr} ${f.time(Number(m[4]), Number(m[5]))}`
      : dateStr;
  };

  const hydrated = useProfilesHydrated();
  const profile = useProfile(id);
  const result = useChart(id);
  const geJu = useGeJu(id);
  const dayPillar = useDayPillar(id);
  const aiReading = useAiReading(id);
  const selfId = useProfilesStore((s) => s.selfId);
  const setSelf = useProfilesStore((s) => s.setSelf);
  const currentYear = useToday().getFullYear();

  const [section, setSection] = useState<ChartSection>('overview');
  const [readingMode, setReadingMode] = useState<ReadingMode>('plain');
  const [showTimeNotes, setShowTimeNotes] = useState(false);
  const [activeRelKey, setActiveRelKey] = useState<string | null>(null);
  const [geJuProOpen, setGeJuProOpen] = useState(false);
  const [dayPillarClassicOpen, setDayPillarClassicOpen] = useState(false);

  if (!hydrated) {
    return <LoadingState label={t('chart.loading')} fullScreen />;
  }

  if (!result || !profile) {
    return (
      <PageScrollView>
        <EmptyState
          title={t('chart.notFoundTitle')}
          description={t('chart.notFoundDesc')}
          actionTitle={t('common.backToCharts')}
          onAction={() => router.replace('/charts')}
          secondaryActionTitle={t('common.newChart')}
          onSecondaryAction={() => router.push('/new')}
        />
      </PageScrollView>
    );
  }

  if (result.status === 'error') {
    return (
      <PageScrollView>
        <EmptyState
          title={t('chart.errorTitle')}
          description={result.message}
          actionTitle={t('chart.editBirth')}
          onAction={() => router.push(`/edit/${profile.id}`)}
        />
      </PageScrollView>
    );
  }

  const c = result.chart;
  const isSelf = selfId === profile.id;
  const displayName = c.input.name?.trim() || t('common.unnamedChart');
  const genderLabel = c.input.gender === 'male' ? t('common.maleFull') : t('common.femaleFull');
  const dmToken = wuXing[c.dayMaster.wuXing];

  const ganRelations = c.relations.filter((r) => r.kind === 'gan');
  const zhiRelations = c.relations.filter((r) => r.kind === 'zhi');
  const activeRelation = activeRelKey
    ? c.relations.find((r, i) => `${r.kind}-${r.label}-${i}` === activeRelKey)
    : undefined;

  const tc = c.timeCorrection;
  const hasCorrection = tc.trueSolarApplied || tc.dstApplied;
  const offsetSign = tc.offsetMinutes >= 0 ? '+' : '';
  const correctionKinds = [
    tc.trueSolarApplied && t('chart.kindTrueSolar'),
    tc.dstApplied && t('chart.kindDst'),
  ]
    .filter(Boolean)
    .join(' / ');
  const correctionSummary = hasCorrection
    ? t('chart.correctedSummary', {
        kinds: correctionKinds,
        offset: `${offsetSign}${tc.offsetMinutes}`,
        zone: f.zone(tc.zone),
      })
    : tc.foreign
      ? t('chart.localZoneSummary', { zone: f.zone(tc.zone) })
      : t('chart.beijingZoneSummary', { zone: f.zone(tc.zone) });
  const showCorrectionBox = tc.notes.length > 0 || tc.foreign;

  const overviewReading = c.readings.find((r) => r.key === ('overview' as ReadingKey)) ?? c.readings[0];

  const renderGeJuCard = (defaultProOpen = false) => {
    if (!geJu) return null;
    const qualityTone =
      geJu.quality === '成格' ? 'good' : geJu.quality === '破格' ? 'bad' : 'neutral';
    const proVisible = defaultProOpen || geJuProOpen;

    return (
      <Card
        category={t('chart.geJuCardTitle')}
        categoryColor={colors.tint}
        categoryIcon={<GeJuIcon size={15} color={colors.tint} />}
        headerRight={<LevelSeal text={f.termWith(geJu.quality)} tone={qualityTone} size="xs" />}
      >
        <View style={styles.geJuHead}>
          <Text style={[styles.geJuName, !isChinese && styles.geJuNameEn]}>
            {f.termWith(geJu.name)}
          </Text>
          <View style={styles.geJuKindPill}>
            <Text style={styles.geJuKindText}>{f.termWith(geJu.kind)}</Text>
          </View>
        </View>

        <Text style={[type.subheadline, styles.geJuQualityNote]}>{geJu.qualityNote}</Text>
        <Text style={[type.reading, styles.geJuPlain]}>{geJu.plain}</Text>

        {geJu.keywords.length > 0 ? (
          <View style={styles.readingTags}>
            {geJu.keywords.map((kw) => (
              <View key={kw} style={[styles.readingTag, { backgroundColor: colors.tintSoft }]}>
                <Text style={[styles.readingTagText, { color: colors.tint }]}>{kw}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {!defaultProOpen ? (
          <View style={styles.readingFooter}>
            <Pressable
              onPress={() => setGeJuProOpen((v) => !v)}
              style={({ pressed }) => [styles.readingToggleBtn, pressed && { opacity: 0.65 }]}
            >
              <View style={styles.readingToggleLeft}>
                <Text style={styles.readingToggleText}>{t('chart.geJuProToggle')}</Text>
                <View style={[styles.originBadge, { backgroundColor: colors.fill }]}>
                  <Text style={[styles.originBadgeText, { color: colors.secondaryLabel }]}>
                    {t('chart.geJuProBadge')}
                  </Text>
                </View>
              </View>
              {proVisible ? (
                <ChevronUp size={15} color={colors.secondaryLabel} />
              ) : (
                <ChevronDown size={15} color={colors.secondaryLabel} />
              )}
            </Pressable>
          </View>
        ) : null}

        {proVisible ? (
          <View style={styles.secondaryBox}>
            <Text style={styles.secondarySummary}>
              {t('chart.geJuBasis', { basis: geJu.basis })}
            </Text>
            <Text style={styles.secondaryPara}>{geJu.description}</Text>
          </View>
        ) : null}
      </Card>
    );
  };

  const renderDayPillarCard = () => {
    if (!dayPillar) return null;
    return (
      <Card
        category={t('chart.dayPillarCardTitle')}
        categoryColor={dmToken.color}
        headerRight={
          <View style={styles.dpMetaRow}>
            <Term
              term={dayPillar.sitting}
              label={f.termWith(dayPillar.sitting)}
              category="十神"
              variant="chip"
              textStyle={{ fontSize: 11, fontWeight: '600' }}
            />
            <Term
              term={dayPillar.state}
              label={f.termWith(dayPillar.state)}
              category="十二长生"
              variant="chip"
              textStyle={{ fontSize: 11, fontWeight: '600' }}
            />
          </View>
        }
      >
        <Text style={styles.dpTitle}>{dayPillar.title}</Text>

        {dayPillar.specials.length > 0 ? (
          <View style={styles.dpSpecialsWrap}>
            {dayPillar.specials.map((sp) => (
              <View
                key={sp.name}
                style={[styles.dpSpecialBox, !isChinese && styles.dpSpecialBoxEn]}
              >
                <LevelSeal text={f.termWith(sp.name)} tone="tint" variant="soft" size="xs" />
                <Text style={styles.dpSpecialText}>{sp.text}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {dayPillar.keywords.length > 0 ? (
          <View style={styles.readingTags}>
            {dayPillar.keywords.map((kw) => (
              <View key={kw} style={[styles.readingTag, { backgroundColor: dmToken.soft }]}>
                <Text style={[styles.readingTagText, { color: dmToken.color }]}>{kw}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.dpPlainList}>
          {[
            { label: t('chart.dpPersonality'), text: dayPillar.plain.personality },
            { label: t('chart.dpLove'), text: dayPillar.plain.love },
            { label: t('chart.dpCareer'), text: dayPillar.plain.career },
          ].map((seg) => (
            <View key={seg.label} style={styles.dpPlainItem}>
              <Text style={[styles.dpPlainLabel, { color: dmToken.color }]}>{seg.label}</Text>
              <Text style={[type.reading, styles.dpPlainText]}>{seg.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.readingFooter}>
          <Pressable
            onPress={() => setDayPillarClassicOpen((v) => !v)}
            style={({ pressed }) => [styles.readingToggleBtn, pressed && { opacity: 0.65 }]}
          >
            <View style={styles.readingToggleLeft}>
              <Text style={styles.readingToggleText}>{t('chart.classicToggle')}</Text>
              <View style={[styles.originBadge, { backgroundColor: colors.fill }]}>
                <Text style={[styles.originBadgeText, { color: colors.secondaryLabel }]}>
                  {t('chart.originalBadge')}
                </Text>
              </View>
            </View>
            {dayPillarClassicOpen ? (
              <ChevronUp size={15} color={colors.secondaryLabel} />
            ) : (
              <ChevronDown size={15} color={colors.secondaryLabel} />
            )}
          </Pressable>
          {dayPillarClassicOpen ? (
            <View style={styles.secondaryBox}>
              <Text style={styles.secondaryPara}>{dayPillar.classic}</Text>
            </View>
          ) : null}
        </View>
      </Card>
    );
  };

  const renderWuXingPill = (w: WuXing, isMain?: boolean) => {
    const token = wuXing[w];
    const wxText = f.termWith(w);
    return (
      <Term
        key={`${w}-${isMain ? 'main' : ''}`}
        term={w}
        category="五行"
        label={isMain ? t('chart.yongShenMain', { wx: wxText }) : wxText}
        variant="plain"
        style={[styles.wxPill, { backgroundColor: token.soft }]}
        textStyle={[styles.wxPillText, { color: token.color }]}
      />
    );
  };

  const renderRelationTags = (list: GanZhiRelation[]) => (
    <View style={styles.relTagsWrap}>
      {list.map((rel) => {
        const globalIdx = c.relations.indexOf(rel);
        const key = `${rel.kind}-${rel.label}-${globalIdx}`;
        const active = activeRelKey === key;
        const p = luck[rel.luck];
        return (
          <Pressable
            key={key}
            onPress={() => setActiveRelKey((prev) => (prev === key ? null : key))}
            style={({ pressed }) => [
              styles.relTag,
              {
                backgroundColor: p.soft,
                borderColor: active ? p.color : 'transparent',
                borderWidth: 1.5,
              },
              pressed && { opacity: 0.72 },
            ]}
          >
            <Text style={[styles.relTagText, { color: p.color }]}>{rel.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderRelationsCard = () => (
    <Card category={t('chart.relationsCardTitle')} categoryColor={colors.tint}>
      <Text style={styles.cardHint}>{t('chart.relationsHint')}</Text>
      {c.relations.length === 0 ? (
        <View style={styles.relEmptyBox}>
          <Text style={styles.relEmptyText}>{t('chart.relationsEmpty')}</Text>
        </View>
      ) : (
        <View style={styles.relGroups}>
          <View style={styles.relGroupRow}>
            <Term
              term="天干"
              label={f.termWith('天干')}
              category="术语"
              variant="underline"
              textStyle={styles.relGroupLabel}
            />
            {ganRelations.length > 0 ? (
              renderRelationTags(ganRelations)
            ) : (
              <Text style={styles.relNoneInline}>{t('chart.noGanRel')}</Text>
            )}
          </View>
          <View style={styles.hairline} />
          <View style={styles.relGroupRow}>
            <Term
              term="地支"
              label={f.termWith('地支')}
              category="术语"
              variant="underline"
              textStyle={styles.relGroupLabel}
            />
            {zhiRelations.length > 0 ? (
              renderRelationTags(zhiRelations)
            ) : (
              <Text style={styles.relNoneInline}>{t('chart.noZhiRel')}</Text>
            )}
          </View>

          {activeRelation ? (
            <View style={styles.relDetailBox}>
              <View style={styles.relDetailHead}>
                <View style={styles.relDetailLeft}>
                  <Term
                    term={activeRelation.type}
                    label={f.termWith(activeRelation.type)}
                    category="术语"
                    variant="chip"
                    textStyle={styles.relDetailTypeText}
                  />
                  <Text style={styles.relDetailTitle}>{activeRelation.label}</Text>
                </View>
                <Text style={styles.relDetailPillars}>
                  {activeRelation.pillars.map((k) => f.termWith(PILLAR_NAMES[k])).join(' / ')}
                </Text>
              </View>
              <Text style={styles.relDetailDesc}>{activeRelation.description}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Card>
  );

  const renderFavorableCard = () => (
    <Card category={t('chart.favorableCardTitle')} categoryColor={colors.tint}>
      <View style={styles.favGroups}>
        <View style={styles.favRow}>
          <Term
            term="用神"
            label={f.termWith('用神')}
            category="术语"
            variant="underline"
            textStyle={styles.favLabel}
          />
          <View style={styles.chipWrap}>
            {c.favorable.yongShen.map((w) => renderWuXingPill(w, true))}
          </View>
        </View>

        <View style={styles.favRow}>
          <Term
            term="喜神"
            label={f.termWith('喜神')}
            category="术语"
            variant="underline"
            textStyle={styles.favLabel}
          />
          <View style={styles.chipWrap}>
            {c.favorable.xiShen.length > 0 ? (
              c.favorable.xiShen.map((w) => renderWuXingPill(w))
            ) : (
              <Text style={styles.mutedVal}>{t('common.none')}</Text>
            )}
          </View>
        </View>

        <View style={styles.favRow}>
          <Term
            term="忌神"
            label={f.termWith('忌神')}
            category="术语"
            variant="underline"
            textStyle={styles.favLabel}
          />
          <View style={styles.chipWrap}>
            {c.favorable.jiShen.map((w) => renderWuXingPill(w))}
          </View>
        </View>
      </View>

      <Text style={styles.favReason}>{c.favorable.reason}</Text>

      <View style={[styles.hairline, { marginVertical: 14 }]} />

      <View style={styles.luckyGrid}>
        <View style={styles.luckyItem}>
          <Text style={styles.luckyKey}>{t('chart.luckyColors')}</Text>
          <View style={styles.colorRow}>
            {c.favorable.luckyColors.map((colorName) => {
              const sw = getLuckyColorSwatch(colorName);
              return (
                <View key={colorName} style={styles.colorPill}>
                  <View
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: sw.hex, borderColor: sw.border },
                    ]}
                  />
                  <Text style={styles.colorText}>{f.termWith(colorName)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.luckyDualRow}>
          <View style={[styles.luckyItem, { flex: 1 }]}>
            <Text style={styles.luckyKey}>{t('chart.luckyDirections')}</Text>
            <Text style={styles.luckyVal}>
              {c.favorable.luckyDirections.map((d) => f.termWith(d)).join(' · ')}
            </Text>
          </View>
          <View style={[styles.luckyItem, { flex: 1 }]}>
            <Text style={styles.luckyKey}>{t('chart.luckyNumbers')}</Text>
            <Text style={styles.luckyVal}>{c.favorable.luckyNumbers.join(', ')}</Text>
          </View>
        </View>

        <View style={styles.luckyItem}>
          <Text style={styles.luckyKey}>{t('chart.industries')}</Text>
          <View style={styles.industryWrap}>
            {c.favorable.suitableIndustries.map((ind) => (
              <View key={ind} style={styles.industryTag}>
                <Text style={styles.industryText}>{f.termWith(ind)}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </Card>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: c.input.name?.trim()
            ? t('chart.titleNamed', { name: c.input.name.trim() })
            : t('nav.chart'),
          headerRight: () => (
            <Pressable
              onPress={() => router.push(`/edit/${profile.id}`)}
              hitSlop={10}
              style={({ pressed }) => [styles.headerEditBtn, pressed && { opacity: 0.6 }]}
            >
              <EditSymbol size={16} color={colors.tint} />
              <Text style={[styles.headerEditText, { color: colors.tint }]}>
                {t('common.edit')}
              </Text>
            </Pressable>
          ),
        }}
      />

      <PageScrollView>
        <LanguageNoticeBanner />

        {/* 0. 排盘提醒（chart.notices） */}
        {c.notices.length > 0 ? (
          <View style={styles.noticesStack}>
            {c.notices.map((notice, idx) => {
              const btnLabel =
                notice.kind === 'timeUnknown' ? t('nav.fuzzy') : t('chart.compareCandidates');
              const hasAction = Boolean(notice.range || notice.kind === 'timeUnknown');
              return (
                <View key={`${notice.kind}-${idx}`} style={styles.noticeCard}>
                  <View style={styles.noticeTopRow}>
                    <InfoSymbol size={16} color={colors.warning} />
                    <Text style={styles.noticeText}>{notice.text}</Text>
                  </View>
                  {hasAction ? (
                    <Button
                      title={btnLabel}
                      variant="tinted"
                      size="small"
                      onPress={() => {
                        if (notice.range) {
                          router.push({
                            pathname: '/fuzzy',
                            params: {
                              profileId: profile.id,
                              range: JSON.stringify(notice.range),
                            },
                          });
                        } else {
                          router.push({
                            pathname: '/fuzzy',
                            params: { profileId: profile.id },
                          });
                        }
                      }}
                      style={styles.noticeBtn}
                    />
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {/* 1. 头部信息大卡 */}
        <Card large>
          <View style={styles.headTop}>
            <View style={{ flex: 1, gap: 8 }}>
              <View style={styles.nameRow}>
                <Text style={[type.title1, { color: colors.label }]}>{displayName}</Text>
                {isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="sm" animated /> : null}
              </View>

              {/* 胶囊行：乾坤造、生肖、星座、时辰不详 / 真太阳时校正 */}
              <View style={styles.capsuleRow}>
                <View style={styles.capsule}>
                  <Text style={styles.capsuleText}>{genderLabel}</Text>
                </View>
                <View style={styles.capsule}>
                  <Text style={styles.capsuleText}>
                    {t('common.zodiac', { z: f.termWith(c.shengXiao) })}
                  </Text>
                </View>
                <View style={styles.capsule}>
                  <Text style={styles.capsuleText}>{c.xingZuo}</Text>
                </View>
                {c.timeUnknown ? (
                  <View style={[styles.capsule, { backgroundColor: colors.warningSoft }]}>
                    <Text style={[styles.capsuleText, { color: colors.warning }]}>
                      {t('chart.timeUnknownCapsule')}
                    </Text>
                  </View>
                ) : hasCorrection ? (
                  <View style={[styles.capsule, { backgroundColor: colors.tintSoft }]}>
                    <Text style={[styles.capsuleText, { color: colors.tint }]}>
                      {t('chart.trueSolarCapsule')}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.headActions}>
              {!isSelf ? (
                <Button
                  title={t('chart.setSelf')}
                  variant="tinted"
                  size="small"
                  onPress={() => setSelf(profile.id)}
                />
              ) : null}
            </View>
          </View>

          <View style={styles.headMeta}>
            <Text style={styles.birthLineText}>
              {tc.foreign
                ? t('chart.solarLineZone', { text: formatWallText(c.solarText), zone: f.zone(tc.zone) })
                : t('chart.solarLine', { text: formatWallText(c.solarText) })}
            </Text>
            <Text style={styles.birthLineText}>
              {t('chart.lunarLine', { text: c.lunarText })}
              {c.input.location ? ` · ${placeName.location(c.input.location)}` : ''}
            </Text>
            {/* 时辰不详时没有「出生时刻」，换算成北京时间没有意义 */}
            {tc.foreign && !c.timeUnknown ? (
              <Text style={styles.birthLineText}>
                {t('chart.beijingLine', { time: formatWallText(tc.beijingTime) })}
              </Text>
            ) : null}
          </View>

          {showCorrectionBox ? (
            <Pressable
              onPress={() => setShowTimeNotes((v) => !v)}
              style={styles.correctionBox}
            >
              <View style={styles.correctionHead}>
                <InfoSymbol size={14} color={colors.secondaryLabel} />
                <Text style={styles.correctionTitle}>{correctionSummary}</Text>
                {showTimeNotes ? (
                  <ChevronUp size={14} color={colors.secondaryLabel} />
                ) : (
                  <ChevronDown size={14} color={colors.secondaryLabel} />
                )}
              </View>
              {showTimeNotes ? (
                <View style={styles.correctionBody}>
                  <Text style={styles.correctionNote}>
                    {t('chart.noteLocalTz', { zone: f.zone(tc.zone) })}
                  </Text>
                  <Text style={styles.correctionNote}>
                    {t('chart.noteClockTime', { time: formatWallText(tc.clockTime) })}
                  </Text>
                  <Text style={styles.correctionNote}>
                    {t('chart.noteUsedTime', { time: formatWallText(tc.usedTime) })}
                  </Text>
                  {tc.foreign && !c.timeUnknown ? (
                    <Text style={styles.correctionNote}>
                      {t('chart.noteEquivBeijing', { time: formatWallText(tc.beijingTime) })}
                    </Text>
                  ) : null}
                  {tc.notes.map((n, i) => (
                    <Text key={i} style={styles.correctionNote}>
                      · {n}
                    </Text>
                  ))}
                </View>
              ) : null}
            </Pressable>
          ) : null}
        </Card>

        {/* 2. 分区切换：总览 / 解读 / 运势 / 专业 */}
        <SegmentedControl
          options={[
            { value: 'overview', label: t('chart.segOverview') },
            { value: 'reading', label: t('chart.segReading') },
            { value: 'fortune', label: t('chart.segFortune') },
            { value: 'pro', label: t('chart.segPro') },
          ]}
          value={section}
          onChange={setSection}
        />

        {/* ══════ 总览 ══════ */}
        {section === 'overview' ? (
          <View style={styles.sectionStack}>
            {/* 四柱八字（所有术语可点） */}
            <View style={styles.blockGap}>
              <View style={styles.blockHead}>
                <Text style={styles.blockTitle}>
                  {c.timeUnknown ? t('chart.threePillarsTitle') : t('chart.fourPillarsTitle')}
                </Text>
                <Text style={styles.blockSub}>{t('chart.tapTermHint')}</Text>
              </View>
              <FourPillarsTable
                pillars={c.pillars}
                gender={c.input.gender}
                profileId={profile.id}
                defaultExpanded
              />
            </View>

            {/* 快捷入口（6 项 3×2 网格） */}
            <View style={styles.quickGrid}>
              <Card
                onPress={() => router.push(`/ask/${profile.id}`)}
                style={styles.quickCard}
              >
                <IconBadge color="cinnabar" size={34}>
                  <ChatBubbleIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.ask')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {t('chart.quickAskSub')}
                </Text>
              </Card>

              <Card
                onPress={() => router.push(`/kline/${profile.id}`)}
                style={styles.quickCard}
              >
                <IconBadge color="orange" size={34}>
                  <ChartTrendIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.kline')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {t('chart.quickKlineSub')}
                </Text>
              </Card>

              <Card
                onPress={() =>
                  router.push({
                    pathname: '/year/[id]',
                    params: { id: profile.id, year: String(currentYear) },
                  })
                }
                style={styles.quickCard}
              >
                <IconBadge color="blue" size={34}>
                  <YearOrbitIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.year')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {t('chart.quickYearSub', { year: currentYear })}
                </Text>
              </Card>

              <Card
                onPress={() => router.push(`/chenggu/${profile.id}`)}
                style={styles.quickCard}
              >
                <IconBadge color="yellow" size={34}>
                  <ScaleIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.chenggu')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {c.timeUnknown ? t('explore.needHourSub') : t('chart.quickChengGuSub')}
                </Text>
              </Card>

              <Card
                onPress={() => router.push(`/ziwei/${profile.id}`)}
                style={styles.quickCard}
              >
                <IconBadge color="purple" size={34}>
                  <ZiWeiGridIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.ziwei')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {c.timeUnknown ? t('explore.needHourSub') : t('chart.quickZiWeiSub')}
                </Text>
              </Card>

              <Card
                onPress={() => router.push(`/poster/${profile.id}`)}
                style={styles.quickCard}
              >
                <IconBadge color="indigo" size={34}>
                  <PosterIcon size={17} color="#FFFFFF" />
                </IconBadge>
                <Text style={styles.quickTitle} numberOfLines={2}>
                  {t('nav.poster')}
                </Text>
                <Text style={styles.quickSub} numberOfLines={2}>
                  {t('chart.quickPosterSub')}
                </Text>
              </Card>
            </View>

            {/* 格局卡 */}
            {renderGeJuCard(false)}

            {/* 日柱论命卡 */}
            {renderDayPillarCard()}

            {/* 命理解读精选（白话默认 + 白话/专业切换 + 底部展开原文） */}
            {overviewReading ? (
              <View style={styles.blockGap}>
                <View style={styles.blockHeadRow}>
                  <Text style={styles.blockTitle}>{t('chart.readingsTitle')}</Text>
                  <View style={styles.modeSwitchWrap}>
                    <SegmentedControl
                      size="sm"
                      options={[
                        { value: 'plain', label: t('chart.modePlain') },
                        { value: 'pro', label: t('chart.modePro') },
                      ]}
                      value={readingMode}
                      onChange={setReadingMode}
                    />
                  </View>
                </View>

                <ReadingCard reading={overviewReading} mode={readingMode} />

                <Button
                  title={t('chart.viewAllReadings', { n: c.readings.length })}
                  variant="tinted"
                  size="medium"
                  onPress={() => setSection('reading')}
                  style={{ width: '100%' }}
                />
              </View>
            ) : null}

            {/* 日主本命 */}
            <Card category={t('chart.dayMasterCardTitle')} categoryColor={dmToken.color}>
              <View style={styles.dmRow}>
                <View
                  style={[
                    styles.dmGlyphBox,
                    !isChinese && styles.dmGlyphBoxEn,
                    { backgroundColor: dmToken.soft },
                  ]}
                >
                  <Term
                    term={c.dayMaster.gan}
                    category="天干"
                    variant="plain"
                    textStyle={[styles.dmGlyph, { color: dmToken.color }]}
                  />
                  <Text
                    style={[styles.dmGlyphSub, { color: dmToken.color }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {isChinese
                      ? `${c.dayMaster.yinYang}${c.dayMaster.wuXing}`
                      : `${f.termWith(c.dayMaster.yinYang)} ${f.termWith(c.dayMaster.wuXing)}`}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={styles.dmTitleRow}>
                    <Text style={[type.headline, { color: colors.label }]}>
                      {c.dayMaster.title}
                    </Text>
                    <Term
                      term="日主"
                      label={f.termWith('日主')}
                      category="十神"
                      variant="chip"
                      textStyle={{ fontSize: 11, fontWeight: '600' }}
                    />
                  </View>
                  <Text style={[type.subheadline, { color: colors.secondaryLabel, lineHeight: 22 }]}>
                    {c.dayMaster.description}
                  </Text>
                </View>
              </View>
            </Card>

            {/* 五行力量 + 旺衰 */}
            <Card category={t('chart.wuXingCardTitle')} categoryColor={colors.tint}>
              <Text style={styles.cardHint}>{t('chart.wuXingHint')}</Text>
              <WuXingChart stats={c.wuXing} />
            </Card>

            <Card category={t('chart.strengthCardTitle')} categoryColor={colors.tint}>
              <Text style={styles.cardHint}>{t('chart.strengthHint')}</Text>
              <StrengthMeter strength={c.strength} />
            </Card>

            {/* 喜用神 */}
            {renderFavorableCard()}

            {/* AI 详批 */}
            <AiReadingCard result={aiReading} subtitle={t('chart.aiReadingSub')} />
          </View>
        ) : null}

        {/* ══════ 解读（全 6 项 + 白话/专业切换） ══════ */}
        {section === 'reading' ? (
          <View style={styles.sectionStack}>
            <View style={styles.readingControlBar}>
              <View style={{ flex: 1 }}>
                <Text style={[type.headline, { color: colors.label }]}>
                  {t('chart.sixReadingsTitle')}
                </Text>
                <Text style={[type.footnote, { color: colors.secondaryLabel, marginTop: 2 }]}>
                  {readingMode === 'plain'
                    ? t('chart.sixReadingsPlainSub')
                    : t('chart.sixReadingsProSub')}
                </Text>
              </View>
              <View style={styles.modeSwitchWrap}>
                <SegmentedControl
                  size="sm"
                  options={[
                    { value: 'plain', label: t('chart.modePlain') },
                    { value: 'pro', label: t('chart.modePro') },
                  ]}
                  value={readingMode}
                  onChange={setReadingMode}
                />
              </View>
            </View>

            {c.readings.map((r) => (
              <ReadingCard key={r.key} reading={r} mode={readingMode} />
            ))}

            <AiReadingCard result={aiReading} subtitle={t('chart.aiReadingSub')} />
          </View>
        ) : null}

        {/* ══════ 运势（大运流年 + 运势入口） ══════ */}
        {section === 'fortune' ? (
          <View style={styles.sectionStack}>
            <Card category={t('chart.daYunCardTitle')} categoryColor={colors.tint}>
              <Text style={styles.cardHint}>{t('chart.daYunHint')}</Text>
              {/* 改了生辰后大运会变，用起运日期当 key，让选中项回到新的当前大运 */}
              <DaYunTimeline key={`${c.yun.startDate}:${c.yun.currentIndex}`} yun={c.yun} />
            </Card>

            <GroupedSection title={t('chart.moreLinksTitle')}>
              <ListRow
                title={t('chart.todayFortuneTitle')}
                subtitle={t('chart.todayFortuneSub')}
                icon={<SunIcon size={16} color="#FFFFFF" filled />}
                iconColor="orange"
                chevron
                showSeparator
                onPress={() =>
                  router.push({ pathname: '/daily', params: { profileId: profile.id } })
                }
              />
              <ListRow
                title={t('chart.monthCalendarTitle')}
                subtitle={t('chart.monthCalendarSub')}
                icon={<CalendarIcon size={16} color="#FFFFFF" />}
                iconColor="green"
                chevron
                showSeparator
                onPress={() => router.push(`/calendar/${profile.id}`)}
              />
              <ListRow
                title={t('chart.yearFortuneLinkTitle', { year: currentYear })}
                subtitle={t('chart.yearFortuneLinkSub')}
                icon={<YearOrbitIcon size={16} color="#FFFFFF" />}
                iconColor="blue"
                chevron
                showSeparator
                onPress={() =>
                  router.push({
                    pathname: '/year/[id]',
                    params: { id: profile.id, year: String(currentYear) },
                  })
                }
              />
              <ListRow
                title={t('chart.lifeKlineTitle')}
                subtitle={t('chart.lifeKlineSub')}
                icon={<ChartTrendIcon size={16} color="#FFFFFF" />}
                iconColor="cinnabar"
                chevron
                onPress={() => router.push(`/kline/${profile.id}`)}
              />
            </GroupedSection>
          </View>
        ) : null}

        {/* ══════ 专业（全量专业参数、干支关系、旺衰喜用、三宫） ══════ */}
        {section === 'pro' ? (
          <View style={styles.sectionStack}>
            <FourPillarsTable
              pillars={c.pillars}
              gender={c.input.gender}
              profileId={profile.id}
              defaultExpanded
            />
            {renderGeJuCard(true)}
            {renderRelationsCard()}
            <Card category={t('chart.wuXingCardTitle')} categoryColor={colors.tint}>
              <WuXingChart stats={c.wuXing} />
            </Card>
            <Card category={t('chart.strengthCardTitle')} categoryColor={colors.tint}>
              <StrengthMeter strength={c.strength} />
            </Card>
            {renderFavorableCard()}
            <Card category={t('chart.sanGongCardTitle')} categoryColor={colors.tint}>
              <View style={styles.sanGongRow}>
                {[
                  { label: '胎元', value: c.taiYuan, desc: t('chart.taiYuanDesc') },
                  { label: '命宫', value: c.mingGong, desc: t('chart.mingGongDesc') },
                  { label: '身宫', value: c.shenGong, desc: t('chart.shenGongDesc') },
                ].map((item) => (
                  <View key={item.label} style={styles.sanGongItem}>
                    <Term
                      term={item.label}
                      label={f.termWith(item.label)}
                      category="术语"
                      variant="underline"
                      textStyle={styles.sanGongLabel}
                    />
                    <Text
                      style={[
                        styles.sanGongValue,
                        !isChinese && styles.sanGongValueEn,
                        !item.value && styles.sanGongEmpty,
                      ]}
                    >
                      {item.value ? f.termWith(item.value) : t('chart.needHourShort')}
                    </Text>
                    <Text style={styles.sanGongDesc}>{item.desc}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </View>
        ) : null}

        {/* 免责声明 */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>{t('common.disclaimer')}</Text>
        </View>
      </PageScrollView>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    headerEditBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    headerEditText: {
      fontSize: 15,
      fontWeight: '600',
    },
    noticesStack: {
      gap: 10,
    },
    noticeCard: {
      backgroundColor: colors.warningSoft,
      borderRadius: radius.card,
      padding: 14,
      gap: 10,
    },
    noticeTopRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    noticeText: {
      flex: 1,
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.label,
    },
    noticeBtn: {
      alignSelf: 'flex-start',
    },
    headTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: space.sm,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    capsuleRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    capsule: {
      backgroundColor: colors.fill,
      paddingHorizontal: 9,
      paddingVertical: 3.5,
      borderRadius: radius.pill,
    },
    capsuleText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    headActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    headMeta: {
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 4,
    },
    birthLineText: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    correctionBox: {
      marginTop: 12,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    correctionHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    correctionTitle: {
      flex: 1,
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    correctionBody: {
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 4,
    },
    correctionNote: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    sectionStack: {
      gap: space.lg,
    },
    blockGap: {
      gap: 10,
    },
    blockHead: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
    },
    blockHeadRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
      gap: 12,
    },
    blockTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    blockSub: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    modeSwitchWrap: {
      width: 128,
    },
    quickGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    quickCard: {
      width: '31%',
      flexGrow: 1,
      minWidth: 102,
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 8,
      gap: 6,
    },
    geJuHead: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 6,
    },
    geJuName: {
      fontFamily: Fonts.serif,
      fontSize: 24,
      fontWeight: '700',
      color: colors.label,
    },
    geJuNameEn: {
      fontSize: 20,
    },
    geJuKindPill: {
      backgroundColor: colors.fill,
      paddingHorizontal: 8,
      paddingVertical: 2.5,
      borderRadius: radius.pill,
    },
    geJuKindText: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    geJuQualityNote: {
      color: colors.secondaryLabel,
      marginBottom: 8,
    },
    geJuPlain: {
      color: colors.label,
      marginBottom: 10,
    },
    dpMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dpTitle: {
      fontFamily: Fonts.serif,
      fontSize: 21,
      fontWeight: '700',
      color: colors.label,
      marginBottom: 10,
    },
    dpSpecialsWrap: {
      gap: 8,
      marginBottom: 10,
    },
    dpSpecialBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 10,
    },
    dpSpecialBoxEn: {
      flexDirection: 'column',
      gap: 6,
    },
    dpSpecialText: {
      flex: 1,
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    dpPlainList: {
      gap: 12,
    },
    dpPlainItem: {
      gap: 4,
    },
    dpPlainLabel: {
      fontSize: 13,
      fontWeight: '700',
    },
    dpPlainText: {
      color: colors.label,
    },
    quickTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
      marginTop: 2,
    },
    quickSub: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    readingControlBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 4,
    },
    readingTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    readingTopRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    originBadge: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 5,
    },
    originBadgeText: {
      fontSize: 11,
      fontWeight: '600',
    },
    readingTags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 10,
    },
    readingTag: {
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: radius.pill,
    },
    readingTagText: {
      fontSize: 12,
      fontWeight: '600',
    },
    readingHeadline: {
      color: colors.label,
      marginBottom: 10,
    },
    readingParas: {
      gap: 10,
    },
    readingPara: {
      color: colors.label,
    },
    readingFooter: {
      marginTop: 14,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    readingToggleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 4,
    },
    readingToggleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    readingToggleText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    secondaryBox: {
      marginTop: 10,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 13,
      gap: 8,
    },
    secondarySummary: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.label,
      lineHeight: 22,
    },
    secondaryPara: {
      fontSize: 14,
      lineHeight: 23,
      color: colors.secondaryLabel,
    },
    dmRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    dmGlyphBox: {
      width: 64,
      height: 64,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
    },
    dmGlyphBoxEn: {
      width: 76,
      paddingHorizontal: 6,
    },
    dmGlyph: {
      fontFamily: Fonts.serif,
      fontSize: 30,
      fontWeight: '700',
      lineHeight: 34,
    },
    dmGlyphSub: {
      fontSize: 11.5,
      fontWeight: '600',
    },
    dmTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    cardHint: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      marginBottom: 12,
      marginTop: -4,
    },
    hairline: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    relEmptyBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 14,
      alignItems: 'center',
    },
    relEmptyText: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    relGroups: {
      gap: 12,
    },
    relGroupRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    relGroupLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    relTagsWrap: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    relTag: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
    },
    relTagText: {
      fontSize: 13,
      fontWeight: '600',
    },
    relNoneInline: {
      fontSize: 13,
      color: colors.tertiaryLabel,
      paddingTop: 2,
    },
    relDetailBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 13,
      gap: 6,
    },
    relDetailHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      flexWrap: 'wrap',
    },
    relDetailLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    relDetailTypeText: {
      fontSize: 11.5,
      fontWeight: '600',
    },
    relDetailTitle: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.label,
    },
    relDetailPillars: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    relDetailDesc: {
      fontSize: 13.5,
      lineHeight: 21,
      color: colors.secondaryLabel,
    },
    favGroups: {
      gap: 10,
      marginBottom: 12,
    },
    favRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    favLabel: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    chipWrap: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    wxPill: {
      paddingHorizontal: 11,
      paddingVertical: 4.5,
      borderRadius: radius.pill,
    },
    wxPillText: {
      fontSize: 13,
      fontWeight: '600',
    },
    mutedVal: {
      fontSize: 13.5,
      color: colors.tertiaryLabel,
    },
    favReason: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.secondaryLabel,
    },
    luckyGrid: {
      gap: 12,
    },
    luckyDualRow: {
      flexDirection: 'row',
      gap: 12,
    },
    luckyItem: {
      gap: 6,
    },
    luckyKey: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    luckyVal: {
      fontSize: 14.5,
      color: colors.label,
      fontWeight: '500',
    },
    colorRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    colorPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
    },
    colorSwatch: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 1,
    },
    colorText: {
      fontSize: 13,
      color: colors.label,
      fontWeight: '500',
    },
    industryWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    industryTag: {
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 7,
    },
    industryText: {
      fontSize: 13,
      color: colors.label,
    },
    sanGongRow: {
      flexDirection: 'row',
      gap: 10,
    },
    sanGongItem: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingVertical: 14,
      paddingHorizontal: 8,
      gap: 4,
    },
    sanGongLabel: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    sanGongValue: {
      fontFamily: Fonts.serif,
      fontSize: 22,
      fontWeight: '700',
      color: colors.label,
      marginTop: 2,
      textAlign: 'center',
    },
    sanGongValueEn: {
      fontSize: 16,
    },
    sanGongEmpty: {
      fontFamily: Fonts.sans,
      fontSize: 13,
      fontWeight: '500',
      color: colors.tertiaryLabel,
      marginTop: 6,
      marginBottom: 4,
    },
    sanGongDesc: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    disclaimerBox: {
      paddingHorizontal: 8,
      paddingVertical: 6,
    },
    disclaimerText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.tertiaryLabel,
      textAlign: 'center',
    },
  });
