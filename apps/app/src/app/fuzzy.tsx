import { CityPickerModal, DatePickerModal, TimePickerModal } from '@/components/BirthPickers';
import { PageScrollView } from '@/components/InkUI';
import {
  Button,
  CalendarIcon,
  Card,
  CheckSymbol,
  ChevronDown,
  ChevronUp,
  ClockSymbol,
  CompareIcon,
  ConfirmDialog,
  GroupedSection,
  InfoSymbol,
  ListRow,
  LoadingState,
  PinSymbol,
  SegmentedControl,
  Sheet,
} from '@/components/ui';
import { Fonts, Layout } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  getLunarYearMonths,
  lunarDayLabel,
  lunarToSolar,
  useAdoptCandidate,
  useBirthRange,
  useFuzzyPrefill,
  usePlaceName,
  useProfile,
  withContentLang,
  type BirthCandidate,
  type BirthLocation,
  type BirthMoment,
  type BirthRangeInput,
  type Gender,
  type PillarKey,
} from '@/lib/bazi';
import { useFormat, useLocale, useT, type Formatters, type TFunction } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated, useProfilesStore, type Profile } from '@/store/profiles';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

const PILLAR_KEYS: PillarKey[] = ['year', 'month', 'day', 'time'];
const PILLAR_TERMS = ['年柱', '月柱', '日柱', '时柱'] as const;

const HOUR_PRESETS: {
  labelKey: UiKey;
  range: string;
  fromH: number;
  fromM: number;
  toH: number;
  toM: number;
}[] = [
  { labelKey: 'fuzzy.presetAllDay', range: '00:00–23:59', fromH: 0, fromM: 0, toH: 23, toM: 59 },
  { labelKey: 'fuzzy.presetDawn', range: '00:00–05:59', fromH: 0, fromM: 0, toH: 5, toM: 59 },
  { labelKey: 'fuzzy.presetMorning', range: '06:00–11:59', fromH: 6, fromM: 0, toH: 11, toM: 59 },
  { labelKey: 'fuzzy.presetAfternoon', range: '12:00–17:59', fromH: 12, fromM: 0, toH: 17, toM: 59 },
  { labelKey: 'fuzzy.presetEvening', range: '18:00–23:59', fromH: 18, fromM: 0, toH: 23, toM: 59 },
];

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function parseWallTime(
  s: string,
): { year: number; month: number; day: number; hour: number; minute: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s);
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
    hour: Number(m[4]),
    minute: Number(m[5]),
  };
}

function formatCandidateRange(
  candidate: BirthCandidate,
  precision: 'hour' | 'day',
  isChinese: boolean,
  f: Formatters,
  t: TFunction,
): string {
  if (isChinese) return candidate.label;
  const a = parseWallTime(candidate.from);
  const b = parseWallTime(candidate.to);
  if (!a || !b) return candidate.label;
  const sameDay = a.year === b.year && a.month === b.month && a.day === b.day;
  if (
    precision === 'day' &&
    sameDay &&
    a.hour === 0 &&
    a.minute === 0 &&
    b.hour === 23 &&
    b.minute === 59
  ) {
    return t('fuzzy.candAllDay', { date: f.monthDay(a.month, a.day) });
  }
  if (sameDay) {
    return `${f.monthDay(a.month, a.day)} \u2066${f.time(a.hour, a.minute)}–${f.time(b.hour, b.minute)}\u2069`;
  }
  return `\u2066${f.monthDay(a.month, a.day)} ${f.time(a.hour, a.minute)} – ${f.monthDay(b.month, b.day)} ${f.time(b.hour, b.minute)}\u2069`;
}

function momentToSolarClock(
  m: BirthMoment,
  isEnd: boolean,
): { year: number; month: number; day: number; hour: number; minute: number } {
  const hour = m.hour ?? (isEnd ? 23 : 0);
  const minute = m.minute ?? (isEnd ? 59 : 0);
  if (m.calendar === 'lunar') {
    const solar = lunarToSolar(m.year, m.month, m.day, Boolean(m.isLeapMonth));
    if (solar) return { ...solar, hour, minute };
  }
  return { year: m.year, month: m.month, day: m.day, hour, minute };
}

function formatRangeSummary(
  range: BirthRangeInput | undefined,
  fallback: string,
  isChinese: boolean,
  f: Formatters,
): string {
  if (isChinese || !range) return fallback;
  const a = momentToSolarClock(range.from, false);
  const b = momentToSolarClock(range.to, true);
  const withTime =
    range.precision === 'hour' ||
    range.from.hour !== undefined ||
    range.to.hour !== undefined;
  const sameDay = a.year === b.year && a.month === b.month && a.day === b.day;
  const sameYear = a.year === b.year;
  if (!withTime) {
    if (sameDay) return f.date(a.year, a.month, a.day);
    const endPart = sameYear ? f.monthDay(b.month, b.day) : f.date(b.year, b.month, b.day);
    return `${f.date(a.year, a.month, a.day)} – ${endPart}`;
  }
  if (sameDay) {
    return `${f.date(a.year, a.month, a.day)} \u2066${f.time(a.hour, a.minute)} – ${f.time(b.hour, b.minute)}\u2069`;
  }
  const endPart = sameYear ? f.monthDay(b.month, b.day) : f.date(b.year, b.month, b.day);
  return `${f.date(a.year, a.month, a.day)} ${f.time(a.hour, a.minute)} – ${endPart} ${f.time(b.hour, b.minute)}`;
}

function defaultMoment(isEnd: boolean): BirthMoment {
  return {
    calendar: 'solar',
    year: 1995,
    month: 6,
    day: 15,
    hour: isEnd ? 23 : 0,
    minute: isEnd ? 59 : 0,
  };
}

export default function FuzzyScreen() {
  const { profileId: rawProfileId, range: rawRange } = useLocalSearchParams<{
    profileId?: string;
    range?: string;
  }>();
  const profileId = Array.isArray(rawProfileId) ? rawProfileId[0] : rawProfileId;
  const rangeJson = Array.isArray(rawRange) ? rawRange[0] : rawRange;

  const t = useT();
  const hydrated = useProfilesHydrated();
  const targetProfile = useProfile(profileId);
  const prefill = useFuzzyPrefill(profileId, rangeJson);

  if (profileId && !hydrated) {
    return (
      <>
        <Stack.Screen options={{ title: t('nav.fuzzy') }} />
        <LoadingState label={t('editProfile.loading')} fullScreen />
      </>
    );
  }

  const formKey = `${profileId ?? 'blank'}:${rangeJson ?? ''}:${targetProfile?.id ?? ''}`;
  return (
    <>
      <Stack.Screen options={{ title: t('nav.fuzzy') }} />
      <FuzzyInner key={formKey} prefill={prefill} targetProfile={targetProfile} />
    </>
  );
}

function CandidateCard({
  candidate,
  prevCandidate,
  precision,
  varying,
  isCompared,
  showCompareToggle,
  onToggleCompare,
  onAdopt,
}: {
  candidate: BirthCandidate;
  prevCandidate?: BirthCandidate;
  precision: 'hour' | 'day';
  varying: PillarKey[];
  isCompared: boolean;
  showCompareToggle: boolean;
  onToggleCompare: () => void;
  onAdopt: () => void;
}) {
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const [folkOpen, setFolkOpen] = useState(false);

  const displayLabel = formatCandidateRange(candidate, precision, isChinese, f, t);
  const displayShiChen = candidate.shiChen ? f.shiChen(candidate.shiChen) : undefined;
  const displayChanges: string[] = isChinese
    ? candidate.changes
    : prevCandidate
      ? candidate.ganZhi.reduce<string[]>((acc, gz, idx) => {
          const prevGz = prevCandidate.ganZhi[idx];
          if (prevGz && prevGz !== gz) {
            const pTerm = PILLAR_TERMS[idx];
            const pillar = pTerm ? f.termWith(pTerm) : '';
            acc.push(
              t('fuzzy.changeItem', {
                pillar,
                from: f.termWith(prevGz),
                to: f.termWith(gz),
              }),
            );
          }
          return acc;
        }, [])
      : [];

  return (
    <Card>
      {/* 头部：序号 + 时间段 + 时辰标签 */}
      <View style={styles.candHeader}>
        <View style={styles.candNoBadge}>
          <Text style={styles.candNoText}>{candidate.no}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={styles.candTitleRow}>
            <Text style={[type.headline, { color: colors.label }]} numberOfLines={2}>
              {displayLabel}
            </Text>
            {displayShiChen ? (
              <View style={styles.shiChenTag}>
                <Text style={styles.shiChenTagText}>{displayShiChen}</Text>
              </View>
            ) : null}
          </View>
          {displayChanges.length > 0 ? (
            <Text style={styles.changesText}>
              {t('fuzzy.changesPrefix', { changes: displayChanges.join(' · ') })}
            </Text>
          ) : null}
        </View>
      </View>

      {/* 干支大字块（3 柱或 4 柱；varying 里的柱用 tint 色高亮） */}
      <View style={styles.ganZhiGrid}>
        {candidate.ganZhi.map((gz, idx) => {
          const pKey = PILLAR_KEYS[idx];
          const isVarying = pKey ? varying.includes(pKey) : false;
          const pTerm = PILLAR_TERMS[idx];
          return (
            <View
              key={`${pKey ?? idx}-${gz}`}
              style={[
                styles.ganZhiBlock,
                isVarying && styles.ganZhiBlockVarying,
              ]}
            >
              <Text
                style={[styles.ganZhiColLabel, isVarying && { color: colors.tint }]}
                numberOfLines={2}
              >
                {pTerm ? f.termWith(pTerm) : ''}
              </Text>
              <Text
                style={[
                  styles.ganZhiChars,
                  !isChinese && styles.ganZhiCharsLatin,
                  isVarying && { color: colors.tint },
                ]}
              >
                {f.termWith(gz)}
              </Text>
            </View>
          );
        })}
      </View>

      {/* 一句话特征 + 白话性格 */}
      <Text style={styles.candHeadline}>{candidate.headline}</Text>
      <Text style={[type.reading, styles.candPersonality]}>{candidate.personality}</Text>

      {/* 时柱白话 */}
      {candidate.hourHint ? (
        <View style={styles.hourHintBox}>
          <Text style={styles.hourHintLabel}>{t('fuzzy.hourHintLabel')}</Text>
          <Text style={styles.hourHintText}>{candidate.hourHint}</Text>
        </View>
      ) : null}

      {/* 折叠的民间定时辰参考 */}
      {candidate.folkHints && candidate.folkHints.length > 0 ? (
        <View style={styles.folkSection}>
          <Pressable
            onPress={() => setFolkOpen((v) => !v)}
            style={({ pressed }) => [styles.folkToggle, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.folkToggleText}>{t('fuzzy.folkToggle')}</Text>
            {folkOpen ? (
              <ChevronUp size={15} color={colors.secondaryLabel} />
            ) : (
              <ChevronDown size={15} color={colors.secondaryLabel} />
            )}
          </Pressable>
          {folkOpen ? (
            <View style={styles.folkBody}>
              {candidate.folkHints.map((hint, idx) => (
                <Text key={idx} style={styles.folkItem}>
                  · {hint}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* 底部操作：加入对比 + 就是这个 */}
      <View style={styles.candActions}>
        {showCompareToggle ? (
          <Pressable
            onPress={onToggleCompare}
            style={({ pressed }) => [
              styles.compareCheckBtn,
              isCompared && styles.compareCheckBtnActive,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View style={[styles.checkboxBox, isCompared && styles.checkboxBoxActive]}>
              {isCompared ? <CheckSymbol size={12} color={colors.onTint} /> : null}
            </View>
            <Text
              style={[
                styles.compareCheckText,
                isCompared && { color: colors.tint, fontWeight: '600' },
              ]}
            >
              {isCompared ? t('fuzzy.addedCompare') : t('fuzzy.addCompare')}
            </Text>
          </Pressable>
        ) : null}

        <Button
          title={t('fuzzy.adoptBtn')}
          variant="filled"
          size="small"
          haptic
          onPress={onAdopt}
          style={showCompareToggle ? { flex: 1 } : { width: '100%' }}
        />
      </View>
    </Card>
  );
}

function FuzzyInner({
  prefill,
  targetProfile,
}: {
  prefill?: BirthRangeInput;
  targetProfile?: Profile;
}) {
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese, contentLang } = useLocale();
  const placeName = usePlaceName();
  const settings = useProfilesStore((s) => s.settings);
  const adopt = useAdoptCandidate();

  const formatMomentDate = (m: BirthMoment): string => {
    if (m.calendar === 'lunar') {
      const months = withContentLang(contentLang, () => getLunarYearMonths(m.year));
      const matched =
        months.find((x) => x.month === m.month && x.isLeap === Boolean(m.isLeapMonth)) ??
        months.find((x) => x.month === m.month && !x.isLeap);
      const day = withContentLang(contentLang, () => lunarDayLabel(m.day));
      return t('picker.lunarSub', {
        year: m.year,
        leap: matched ? '' : m.isLeapMonth ? t('form.leapChar') : '',
        month: matched?.label ?? t('picker.solarMonthItem', { m: m.month }),
        day,
      });
    }
    return t('picker.solarSub', { date: f.date(m.year, m.month, m.day) });
  };

  const [gender, setGender] = useState<Gender>(prefill?.gender ?? 'male');
  const [location, setLocation] = useState<BirthLocation | undefined>(prefill?.location);
  const [precision, setPrecision] = useState<'hour' | 'day'>(prefill?.precision ?? 'hour');
  const [from, setFrom] = useState<BirthMoment>(
    prefill?.from
      ? {
          ...prefill.from,
          hour: prefill.from.hour ?? 0,
          minute: prefill.from.minute ?? 0,
        }
      : defaultMoment(false),
  );
  const [to, setTo] = useState<BirthMoment>(
    prefill?.to
      ? {
          ...prefill.to,
          hour: prefill.to.hour ?? 23,
          minute: prefill.to.minute ?? 59,
        }
      : defaultMoment(true),
  );

  // 如果是从档案/提醒进来的，直接计算并展示结果；空白进入等用户点「列出所有可能」
  const [submittedRange, setSubmittedRange] = useState<BirthRangeInput | undefined>(prefill);
  const rangeState = useBirthRange(submittedRange);

  // 弹层状态
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [dateTarget, setDateTarget] = useState<'from' | 'to' | null>(null);
  const [timeTarget, setTimeTarget] = useState<'from' | 'to' | null>(null);

  // 对比勾选（记录候选序号 no，仅在候选 > 4 个时用于筛选对比表）
  const [comparedNos, setComparedNos] = useState<number[]>([]);

  // 「就是这个」弹窗状态
  const [adoptingCandidate, setAdoptingCandidate] = useState<BirthCandidate | null>(null);
  const [draftName, setDraftName] = useState('');

  const handleApplyPreset = (preset: (typeof HOUR_PRESETS)[number]) => {
    setFrom((prev) => ({ ...prev, hour: preset.fromH, minute: preset.fromM }));
    setTo((prev) => ({ ...prev, hour: preset.toH, minute: preset.toM }));
  };

  const handleSubmit = () => {
    const next: BirthRangeInput = {
      gender,
      name: targetProfile?.input.name,
      location,
      useTrueSolarTime: location ? settings.useTrueSolarTime : false,
      ziHourMode: settings.ziHourMode,
      from:
        precision === 'hour'
          ? { ...from, hour: from.hour ?? 0, minute: from.minute ?? 0 }
          : {
              calendar: from.calendar,
              year: from.year,
              month: from.month,
              day: from.day,
              isLeapMonth: from.calendar === 'lunar' ? from.isLeapMonth : undefined,
            },
      to:
        precision === 'hour'
          ? { ...to, hour: to.hour ?? 23, minute: to.minute ?? 59 }
          : {
              calendar: to.calendar,
              year: to.year,
              month: to.month,
              day: to.day,
              isLeapMonth: to.calendar === 'lunar' ? to.isLeapMonth : undefined,
            },
      precision,
    };
    setSubmittedRange(next);
    setComparedNos([]);
  };

  const toggleCompare = (no: number) => {
    setComparedNos((prev) =>
      prev.includes(no) ? prev.filter((x) => x !== no) : [...prev, no],
    );
  };

  const openAdopt = (c: BirthCandidate) => {
    setDraftName('');
    setAdoptingCandidate(c);
  };

  const confirmAdoptExisting = () => {
    if (!adoptingCandidate || !targetProfile) return;
    const id = adopt(adoptingCandidate, { profileId: targetProfile.id });
    setAdoptingCandidate(null);
    // 从命盘页进来推算时辰的，回到原来那一页（同 edit/[id].tsx）
    router.dismissTo(`/chart/${id}`);
  };

  const confirmAdoptNew = () => {
    if (!adoptingCandidate) return;
    const id = adopt(adoptingCandidate, { name: draftName.trim() || undefined });
    setAdoptingCandidate(null);
    router.push(`/chart/${id}`);
  };

  const result = rangeState?.status === 'ok' ? rangeState.result : undefined;
  const candidates = result?.candidates ?? [];
  const autoCompareAll = candidates.length > 0 && candidates.length <= 4;
  const comparedIndices: number[] = autoCompareAll
    ? candidates.map((_, idx) => idx)
    : candidates
        .map((c, idx) => (comparedNos.includes(c.no) ? idx : -1))
        .filter((idx) => idx >= 0);

  const showTable =
    result &&
    result.table.length > 0 &&
    (autoCompareAll ? candidates.length >= 2 : comparedIndices.length >= 2);

  const activeDateMoment = dateTarget === 'to' ? to : from;
  const activeTimeMoment = timeTarget === 'to' ? to : from;
  const targetName = targetProfile?.input.name?.trim() || t('common.unnamedChart');
  const submittedPrecision = submittedRange?.precision ?? precision;
  const rangeHeaderText = result
    ? formatRangeSummary(submittedRange, result.rangeText, isChinese, f)
    : '';
  const adoptingLabel = adoptingCandidate
    ? formatCandidateRange(adoptingCandidate, submittedPrecision, isChinese, f, t)
    : '';

  return (
    <>
      <PageScrollView maxWidth={Layout.wideDashboardWidth}>
        {/* 关联档案提示 */}
        {targetProfile ? (
          <View style={styles.contextBanner}>
            <InfoSymbol size={15} color={colors.tint} />
            <Text style={styles.contextBannerText}>
              {t('fuzzy.contextBanner', { name: targetName })}
            </Text>
          </View>
        ) : null}

        {/* 1. 输入卡 */}
        <GroupedSection
          title={t('fuzzy.sectionTitle')}
          footer={precision === 'hour' ? t('fuzzy.footerHour') : t('fuzzy.footerDay')}
        >
          {/* 性别 */}
          <View style={styles.segmentField}>
            <Text style={styles.fieldLabel}>{t('form.gender')}</Text>
            <SegmentedControl
              options={[
                { value: 'male', label: t('common.maleFull') },
                { value: 'female', label: t('common.femaleFull') },
              ]}
              value={gender}
              onChange={setGender}
            />
          </View>

          <View style={styles.separator} />

          {/* 出生地 */}
          <ListRow
            title={t('form.birthPlace')}
            subtitle={location ? placeName.describe(location) : t('fuzzy.birthPlaceSub')}
            icon={<PinSymbol size={16} color="#FFFFFF" />}
            iconColor="blue"
            value={location ? placeName.location(location) : t('form.birthPlaceUnset')}
            valueColor={location ? colors.label : colors.secondaryLabel}
            chevron
            showSeparator
            onPress={() => setCityModalOpen(true)}
          />

          {/* 精度分段 */}
          <View style={styles.segmentField}>
            <Text style={styles.fieldLabel}>{t('fuzzy.precisionLabel')}</Text>
            <SegmentedControl
              options={[
                { value: 'hour', label: t('fuzzy.precisionHour') },
                { value: 'day', label: t('fuzzy.precisionDay') },
              ]}
              value={precision}
              onChange={setPrecision}
            />
          </View>

          <View style={styles.separator} />

          {/* 开始日期 + 时间 */}
          <ListRow
            title={t('fuzzy.startDate')}
            icon={<CalendarIcon size={16} color="#FFFFFF" />}
            iconColor="cinnabar"
            value={formatMomentDate(from)}
            valueColor={colors.label}
            chevron
            showSeparator
            onPress={() => setDateTarget('from')}
          />

          {precision === 'hour' ? (
            <ListRow
              title={t('fuzzy.startTime')}
              icon={<ClockSymbol size={16} color="#FFFFFF" />}
              iconColor="orange"
              value={`${pad2(from.hour ?? 0)}:${pad2(from.minute ?? 0)}`}
              valueColor={colors.label}
              chevron
              showSeparator
              onPress={() => setTimeTarget('from')}
            />
          ) : null}

          {/* 结束日期 + 时间 */}
          <ListRow
            title={t('fuzzy.endDate')}
            icon={<CalendarIcon size={16} color="#FFFFFF" />}
            iconColor="teal"
            value={formatMomentDate(to)}
            valueColor={colors.label}
            chevron
            showSeparator={precision === 'hour'}
            onPress={() => setDateTarget('to')}
          />

          {precision === 'hour' ? (
            <ListRow
              title={t('fuzzy.endTime')}
              icon={<ClockSymbol size={16} color="#FFFFFF" />}
              iconColor="purple"
              value={`${pad2(to.hour ?? 23)}:${pad2(to.minute ?? 59)}`}
              valueColor={colors.label}
              chevron
              onPress={() => setTimeTarget('to')}
            />
          ) : null}

          {/* hour 精度快捷时段按钮 */}
          {precision === 'hour' ? (
            <>
              <View style={styles.separator} />
              <View style={styles.presetBlock}>
                <Text style={styles.fieldLabel}>{t('fuzzy.presetsLabel')}</Text>
                <View style={styles.presetRow}>
                  {HOUR_PRESETS.map((preset) => {
                    const active =
                      (from.hour ?? 0) === preset.fromH &&
                      (from.minute ?? 0) === preset.fromM &&
                      (to.hour ?? 23) === preset.toH &&
                      (to.minute ?? 59) === preset.toM;
                    return (
                      <Pressable
                        key={preset.labelKey}
                        onPress={() => handleApplyPreset(preset)}
                        style={({ pressed }) => [
                          styles.presetChip,
                          active && styles.presetChipActive,
                          pressed && { opacity: 0.72 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.presetChipLabel,
                            active && { color: colors.tint, fontWeight: '700' },
                          ]}
                        >
                          {t(preset.labelKey)}
                        </Text>
                        <Text
                          style={[
                            styles.presetChipRange,
                            active && { color: colors.tint },
                          ]}
                        >
                          {preset.range}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          ) : null}
        </GroupedSection>

        <Button
          title={t('fuzzy.submitBtn')}
          variant="filled"
          size="large"
          haptic
          onPress={handleSubmit}
          style={{ width: '100%' }}
        />

        {/* 错误提示 */}
        {rangeState?.status === 'error' ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{rangeState.message}</Text>
          </View>
        ) : null}

        {/* 2. 结果区 */}
        {result ? (
          <View style={styles.resultSection}>
            {/* 总结卡 */}
            <Card large category={rangeHeaderText} categoryColor={colors.tint}>
              <Text style={[type.reading, styles.summaryText]}>{result.summary}</Text>

              {result.notes.length > 0 ? (
                <View style={styles.notesList}>
                  {result.notes.map((n, idx) => (
                    <Text key={idx} style={styles.noteLine}>
                      · {n}
                    </Text>
                  ))}
                </View>
              ) : null}

              {result.truncated ? (
                <View style={styles.truncWarning}>
                  <InfoSymbol size={15} color={colors.warning} />
                  <Text style={styles.truncWarningText}>
                    {t('fuzzy.truncatedWarn', { n: result.candidates.length })}
                  </Text>
                </View>
              ) : null}

              {result.varying.length > 0 ? (
                <Text style={styles.varyingLegend}>{t('fuzzy.varyingLegend')}</Text>
              ) : null}
            </Card>

            {/* 对比表 */}
            {candidates.length >= 2 ? (
              <Card
                category={t('fuzzy.compareTableTitle')}
                categoryColor={colors.tint}
                categoryIcon={<CompareIcon size={15} color={colors.tint} />}
                headerRight={
                  !autoCompareAll ? (
                    <Text style={styles.compareCountText}>
                      {t('fuzzy.compareSelected', {
                        selected: comparedIndices.length,
                        total: candidates.length,
                      })}
                    </Text>
                  ) : null
                }
              >
                {showTable ? (
                  <>
                    <Text style={styles.tableHint}>{t('fuzzy.tableHint')}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator>
                      <View style={styles.tableWrap}>
                        {/* 表头 */}
                        <View style={[styles.tableRow, styles.tableHeaderRow]}>
                          <View style={styles.tableLabelCell}>
                            <Text style={styles.tableHeaderText}>{t('fuzzy.tableItemCol')}</Text>
                          </View>
                          {comparedIndices.map((idx) => {
                            const cand = candidates[idx];
                            const candShiChen = cand.shiChen ? f.shiChen(cand.shiChen) : '';
                            const candRange = formatCandidateRange(
                              cand,
                              submittedPrecision,
                              isChinese,
                              f,
                              t,
                            );
                            return (
                              <View key={cand.no} style={styles.tableValCell}>
                                <Text style={styles.tableColNo} numberOfLines={2}>
                                  #{cand.no}{candShiChen ? ` ${candShiChen}` : ''}
                                </Text>
                                <Text style={styles.tableColSub} numberOfLines={2}>
                                  {candRange}
                                </Text>
                              </View>
                            );
                          })}
                        </View>

                        {/* 数据行 */}
                        {result.table.map((row) => (
                          <View
                            key={row.key}
                            style={[
                              styles.tableRow,
                              row.differs && { backgroundColor: colors.tintSoft },
                            ]}
                          >
                            <View style={styles.tableLabelCell}>
                              <Text
                                style={[
                                  styles.tableRowLabel,
                                  row.differs && { color: colors.tint, fontWeight: '700' },
                                ]}
                              >
                                {row.label}
                              </Text>
                            </View>
                            {comparedIndices.map((idx) => {
                              const cellText =
                                row.key === 'time' && !isChinese && candidates[idx]
                                  ? formatCandidateRange(
                                      candidates[idx],
                                      submittedPrecision,
                                      isChinese,
                                      f,
                                      t,
                                    )
                                  : (row.values[idx] ?? '—');
                              return (
                                <View key={idx} style={styles.tableValCell}>
                                  <Text
                                    style={[
                                      styles.tableCellText,
                                      row.differs && { color: colors.label, fontWeight: '600' },
                                    ]}
                                  >
                                    {cellText}
                                  </Text>
                                </View>
                              );
                            })}
                          </View>
                        ))}
                      </View>
                    </ScrollView>
                  </>
                ) : (
                  <View style={styles.compareEmptyBox}>
                    <Text style={styles.compareEmptyText}>
                      {t('fuzzy.compareEmpty', { n: candidates.length })}
                    </Text>
                  </View>
                )}
              </Card>
            ) : null}

            {/* 候选列表 */}
            <View style={styles.candListHeader}>
              <Text style={styles.candListTitle}>
                {t('fuzzy.allCandidatesTitle', { n: candidates.length })}
              </Text>
            </View>

            {candidates.map((cand, idx) => (
              <CandidateCard
                key={cand.no}
                candidate={cand}
                prevCandidate={idx > 0 ? candidates[idx - 1] : undefined}
                precision={submittedPrecision}
                varying={result.varying}
                isCompared={comparedNos.includes(cand.no)}
                showCompareToggle={!autoCompareAll}
                onToggleCompare={() => toggleCompare(cand.no)}
                onAdopt={() => openAdopt(cand)}
              />
            ))}
          </View>
        ) : null}
      </PageScrollView>

      {/* 日期选择弹层（支持切换公历/农历） */}
      <DatePickerModal
        visible={dateTarget !== null}
        calendar={activeDateMoment.calendar}
        year={activeDateMoment.year}
        month={activeDateMoment.month}
        day={activeDateMoment.day}
        isLeapMonth={Boolean(activeDateMoment.isLeapMonth)}
        allowCalendarSwitch
        titleOverride={dateTarget === 'to' ? t('fuzzy.pickEndDate') : t('fuzzy.pickStartDate')}
        onConfirm={(next) => {
          if (dateTarget === 'to') {
            setTo((prev) => ({
              ...prev,
              calendar: next.calendar,
              year: next.year,
              month: next.month,
              day: next.day,
              isLeapMonth: next.calendar === 'lunar' ? next.isLeapMonth : undefined,
            }));
          } else {
            setFrom((prev) => ({
              ...prev,
              calendar: next.calendar,
              year: next.year,
              month: next.month,
              day: next.day,
              isLeapMonth: next.calendar === 'lunar' ? next.isLeapMonth : undefined,
            }));
          }
        }}
        onClose={() => setDateTarget(null)}
      />

      {/* 时间选择弹层 */}
      <TimePickerModal
        visible={timeTarget !== null}
        hour={activeTimeMoment.hour ?? (timeTarget === 'to' ? 23 : 0)}
        minute={activeTimeMoment.minute ?? (timeTarget === 'to' ? 59 : 0)}
        onConfirm={(next) => {
          if (timeTarget === 'to') {
            setTo((prev) => ({ ...prev, hour: next.hour, minute: next.minute }));
          } else {
            setFrom((prev) => ({ ...prev, hour: next.hour, minute: next.minute }));
          }
        }}
        onClose={() => setTimeTarget(null)}
      />

      {/* 出生地选择弹层 */}
      <CityPickerModal
        visible={cityModalOpen}
        selectedLocation={location}
        onSelect={(loc) => setLocation(loc)}
        onClose={() => setCityModalOpen(false)}
      />

      {/* 「就是这个」：更新已有档案确认框 */}
      <ConfirmDialog
        visible={Boolean(adoptingCandidate && targetProfile)}
        title={t('fuzzy.adoptExistingTitle')}
        message={
          adoptingCandidate
            ? t('fuzzy.adoptExistingMsg', {
                label: adoptingLabel,
                name: targetName,
              })
            : ''
        }
        confirmText={t('fuzzy.adoptExistingConfirm')}
        onCancel={() => setAdoptingCandidate(null)}
        onConfirm={confirmAdoptExisting}
      />

      {/* 「就是这个」：新建档案输入称呼 Sheet（内置键盘避让） */}
      <Sheet
        visible={Boolean(adoptingCandidate && !targetProfile)}
        onClose={() => setAdoptingCandidate(null)}
        title={t('common.newProfile')}
        subtitle={
          adoptingCandidate
            ? t('fuzzy.adoptNewSub', { label: adoptingLabel })
            : undefined
        }
      >
        <View style={styles.adoptSheetBody}>
          <Text style={styles.adoptSheetLabel}>{t('fuzzy.adoptNewNameLabel')}</Text>
          <TextInput
            value={draftName}
            onChangeText={setDraftName}
            placeholder={t('fuzzy.adoptNewNamePlaceholder')}
            placeholderTextColor={colors.tertiaryLabel}
            style={styles.adoptSheetInput}
            maxLength={24}
            returnKeyType="done"
            onSubmitEditing={confirmAdoptNew}
          />
          <View style={styles.adoptSheetActions}>
            <Button
              title={t('common.cancel')}
              variant="gray"
              size="medium"
              onPress={() => setAdoptingCandidate(null)}
              style={{ flex: 1 }}
            />
            <Button
              title={t('fuzzy.adoptNewConfirm')}
              variant="filled"
              size="medium"
              haptic
              onPress={confirmAdoptNew}
              style={{ flex: 1.5 }}
            />
          </View>
        </View>
      </Sheet>
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    contextBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.tintSoft,
      borderRadius: radius.card,
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    contextBannerText: {
      flex: 1,
      fontSize: 13.5,
      fontWeight: '500',
      color: colors.tint,
      lineHeight: 19,
    },
    segmentField: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 8,
    },
    fieldLabel: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      marginStart: 16,
      backgroundColor: colors.separator,
    },
    presetBlock: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 8,
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    presetChip: {
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      alignItems: 'center',
      gap: 1,
    },
    presetChipActive: {
      backgroundColor: colors.tintSoft,
    },
    presetChipLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.label,
    },
    presetChipRange: {
      fontSize: 10.5,
      color: colors.secondaryLabel,
    },
    errorBox: {
      backgroundColor: colors.dangerSoft,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    errorText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.danger,
      fontWeight: '500',
    },
    resultSection: {
      gap: space.lg,
    },
    summaryText: {
      color: colors.label,
    },
    notesList: {
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 4,
    },
    noteLine: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    truncWarning: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      marginTop: 12,
      backgroundColor: colors.warningSoft,
      borderRadius: radius.input,
      padding: 11,
    },
    truncWarningText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.label,
    },
    varyingLegend: {
      marginTop: 10,
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    compareCountText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    tableHint: {
      fontSize: 12,
      color: colors.secondaryLabel,
      marginBottom: 10,
    },
    tableWrap: {
      borderRadius: radius.sm,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.separator,
      overflow: 'hidden',
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    tableHeaderRow: {
      backgroundColor: colors.fillSecondary,
    },
    tableLabelCell: {
      width: 82,
      paddingHorizontal: 10,
      paddingVertical: 9,
      justifyContent: 'center',
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: colors.separator,
      backgroundColor: colors.fillSecondary,
    },
    tableHeaderText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.secondaryLabel,
    },
    tableRowLabel: {
      fontSize: 12.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    tableValCell: {
      width: 112,
      paddingHorizontal: 10,
      paddingVertical: 9,
      justifyContent: 'center',
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: colors.separator,
    },
    tableColNo: {
      fontSize: 12.5,
      fontWeight: '700',
      color: colors.label,
    },
    tableColSub: {
      fontSize: 11,
      color: colors.secondaryLabel,
      marginTop: 1,
    },
    tableCellText: {
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    compareEmptyBox: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 12,
    },
    compareEmptyText: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    candListHeader: {
      paddingHorizontal: 4,
    },
    candListTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.label,
    },
    candHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      marginBottom: 12,
    },
    candNoBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    candNoText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.tint,
    },
    candTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    shiChenTag: {
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    shiChenTagText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.tint,
    },
    changesText: {
      fontSize: 12,
      color: colors.secondaryLabel,
      marginTop: 2,
    },
    ganZhiGrid: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    ganZhiBlock: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
      gap: 3,
    },
    ganZhiBlockVarying: {
      backgroundColor: colors.tintSoft,
    },
    ganZhiColLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    ganZhiColSub: {
      fontSize: 9.5,
      lineHeight: 12,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    ganZhiChars: {
      fontFamily: Fonts.serif,
      fontSize: 22,
      fontWeight: '700',
      color: colors.label,
      letterSpacing: 1,
    },
    ganZhiCharsLatin: {
      fontSize: 13.5,
      letterSpacing: 0,
      textAlign: 'center',
    },
    candHeadline: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.label,
      marginBottom: 6,
    },
    candPersonality: {
      color: colors.secondaryLabel,
    },
    hourHintBox: {
      marginTop: 10,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 11,
      gap: 4,
    },
    hourHintLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.tint,
    },
    hourHintText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.label,
    },
    folkSection: {
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    folkToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 4,
    },
    folkToggleText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    folkBody: {
      marginTop: 6,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      padding: 10,
      gap: 4,
    },
    folkItem: {
      fontSize: 12.5,
      lineHeight: 19,
      color: colors.secondaryLabel,
    },
    candActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    compareCheckBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 12,
      height: 34,
      borderRadius: radius.button,
      backgroundColor: colors.fill,
    },
    compareCheckBtnActive: {
      backgroundColor: colors.tintSoft,
    },
    checkboxBox: {
      width: 16,
      height: 16,
      borderRadius: 4,
      borderWidth: 1.5,
      borderColor: colors.secondaryLabel,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxBoxActive: {
      backgroundColor: colors.tint,
      borderColor: colors.tint,
    },
    compareCheckText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.label,
    },
    adoptSheetBody: {
      padding: space.lg,
      gap: space.md,
    },
    adoptSheetLabel: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    adoptSheetInput: {
      backgroundColor: colors.fill,
      borderRadius: radius.input,
      paddingHorizontal: 13,
      height: 46,
      fontSize: 16,
      color: colors.label,
    },
    adoptSheetActions: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
  });
