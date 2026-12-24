import { DatePickerModal } from '@/components/BirthPickers';
import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  CalendarIcon,
  Card,
  CheckSymbol,
  ChevronDown,
  ChevronRight,
  EmptyState,
  LanguageNoticeBanner,
  LevelSeal,
  ListRow,
  LoadingState,
  Sheet,
  StarSymbol,
  SunIcon,
  Term,
} from '@/components/ui';
import { ChevronLeft } from '@/components/ui2/Icons';
import { Fonts, getDailyLevelToken, getLuckyColorSwatch } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  lunarToSolar,
  useAlmanac,
  useDailyFortune,
  useProfiles,
  useSelfProfile,
  type Almanac,
} from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useToday } from '@/lib/today';
import type { UiKey } from '@/locales/zh-Hans';
import { useProfilesHydrated } from '@/store/profiles';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

const ASPECT_KEYS: Record<string, UiKey> = {
  career: 'common.aspect.career',
  wealth: 'common.aspect.wealth',
  love: 'common.aspect.love',
  health: 'common.aspect.health',
};

function addDays(base: Date, delta: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + delta);
  return d;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function parseDateParam(raw?: string): Date | null {
  if (!raw) return null;
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1901 || y > 2099 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null;
}

export default function DailyScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { date: dateParam, profileId: profileIdParam } = useLocalSearchParams<{
    date?: string;
    profileId?: string;
  }>();
  const normalizedDateParam = Array.isArray(dateParam) ? dateParam[0] : dateParam;
  const normalizedProfileId = Array.isArray(profileIdParam) ? profileIdParam[0] : profileIdParam;
  const hydrated = useProfilesHydrated();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const today = useToday();
  // 看的是今天时为 null：过了零点自动换到新的一天
  const unlessToday = (d: Date | null) => (d && !isSameDay(d, today) ? d : null);
  const [pickedDate, setPickedDate] = useState<Date | null>(() => unlessToday(parseDateParam(normalizedDateParam)));
  const pickDate = (d: Date) => setPickedDate(unlessToday(d));
  const selectedDate = pickedDate ?? today;
  const isToday = isSameDay(selectedDate, today);
  const [prevDateParam, setPrevDateParam] = useState<string | undefined>(normalizedDateParam);
  if (normalizedDateParam !== prevDateParam) {
    setPrevDateParam(normalizedDateParam);
    const parsed = parseDateParam(normalizedDateParam);
    if (parsed) {
      pickDate(parsed);
    }
  }

  const [chosenProfileId, setChosenProfileId] = useState<string | null>(
    normalizedProfileId ?? null,
  );
  const [prevProfileIdParam, setPrevProfileIdParam] = useState<string | undefined>(
    normalizedProfileId,
  );
  if (normalizedProfileId !== prevProfileIdParam) {
    setPrevProfileIdParam(normalizedProfileId);
    if (normalizedProfileId) {
      setChosenProfileId(normalizedProfileId);
    }
  }
  const [pickerOpen, setPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [dateTip, setDateTip] = useState<string | null>(null);

  // 解析当前查看的档案：手动选择的（若仍存在） → "我" → 第一个档案
  const activeProfile = useMemo(() => {
    if (chosenProfileId) {
      const found = profiles.find((p) => p.id === chosenProfileId);
      if (found) return found;
    }
    return selfProfile ?? profiles[0];
  }, [chosenProfileId, profiles, selfProfile]);

  const fortune = useDailyFortune(activeProfile?.id, selectedDate);
  const fallbackAlmanac = useAlmanac(selectedDate);
  const almanac: Almanac = fortune?.almanac ?? fallbackAlmanac;

  const levelPalette = fortune ? getDailyLevelToken(fortune.level, colors) : null;

  return (
    <PageScrollView>
      <LanguageNoticeBanner />

      {/* 顶部日期切换栏 + 切换看谁 + 运势日历入口 */}
      <Card padded={false} delay={0}>
        <View style={styles.dateBar}>
          <Pressable
            onPress={() => {
              setDateTip(null);
              pickDate(addDays(selectedDate, -1));
            }}
            hitSlop={8}
            style={({ pressed }) => [styles.dateArrowBtn, pressed && { opacity: 0.65 }]}
            accessibilityLabel={t('daily.prevDayA11y')}
          >
            <ChevronLeft size={18} color={colors.label} />
          </Pressable>

          <Pressable
            onPress={() => setDatePickerOpen(true)}
            style={({ pressed }) => [styles.dateCenter, pressed && { opacity: 0.72 }]}
            accessibilityLabel={t('daily.pickDateA11y')}
          >
            <View style={styles.dateTitleRow}>
              <Text style={[type.headline, styles.dateMain]}>
                {f.date(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth() + 1,
                  selectedDate.getDate(),
                )}
              </Text>
              <Text style={[type.footnote, styles.dateWeek]}>
                {f.weekday(selectedDate.getDay())}
              </Text>
              <ChevronDown size={14} color={colors.tint} />
            </View>
            <Text style={[type.caption1, styles.dateLunar]}>
              {t('daily.pickDateHint', {
                lunar: almanac.lunarText,
                gz: f.termWith(almanac.dayGanZhi),
              })}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setDateTip(null);
              pickDate(addDays(selectedDate, 1));
            }}
            hitSlop={8}
            style={({ pressed }) => [styles.dateArrowBtn, pressed && { opacity: 0.65 }]}
            accessibilityLabel={t('daily.nextDayA11y')}
          >
            <ChevronRight size={18} color={colors.label} />
          </Pressable>
        </View>

        {dateTip ? (
          <View style={styles.dateTipBar}>
            <Text style={styles.dateTipText}>{dateTip}</Text>
          </View>
        ) : null}

        <View style={styles.divider} />

        <View style={styles.toolbarRow}>
          {/* 切换查看对象 */}
          {hydrated && profiles.length > 0 && activeProfile ? (
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [styles.whoBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={[type.footnote, styles.whoPrefix]}>{t('daily.viewPrefix')}</Text>
              <Text style={[type.subheadline, styles.whoName]} numberOfLines={1}>
                {activeProfile.input.name?.trim() || t('common.unnamed')}
              </Text>
              {selfProfile?.id === activeProfile.id ? (
                <LevelSeal text={t('common.me')} tone="tint" size="xs" />
              ) : null}
              <ChevronDown size={14} color={colors.secondaryLabel} />
            </Pressable>
          ) : (
            <Text style={[type.footnote, styles.whoPrefix]}>{t('daily.genericAlmanac')}</Text>
          )}

          <View style={styles.toolbarRight}>
            {hydrated && activeProfile ? (
              <Pressable
                onPress={() => router.push(`/calendar/${activeProfile.id}`)}
                style={({ pressed }) => [styles.calendarEntryBtn, pressed && { opacity: 0.72 }]}
              >
                <CalendarIcon size={14} color={colors.tint} />
                <Text style={styles.calendarEntryText}>{t('nav.calendar')}</Text>
              </Pressable>
            ) : null}

            {!isToday ? (
              <Pressable
                onPress={() => {
                  setDateTip(null);
                  setPickedDate(null);
                }}
                style={({ pressed }) => [styles.todayBtn, pressed && { opacity: 0.72 }]}
              >
                <Text style={styles.todayBtnText}>{t('daily.backToday')}</Text>
              </Pressable>
            ) : (
              <View style={styles.todayTag}>
                <Text style={styles.todayTagText}>{t('common.today')}</Text>
              </View>
            )}
          </View>
        </View>
      </Card>

      {/* 个人运势卡片（有档案时）或引导卡片（无档案时） */}
      {!hydrated ? (
        <LoadingState label={t('daily.loading')} />
      ) : fortune && levelPalette ? (
        <Card
          large
          delay={50}
          category={t('daily.personalCardTitle')}
          categoryColor={levelPalette.color}
          categoryIcon={<SunIcon size={16} color={levelPalette.color} filled />}
          headerRight={
            <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
              {t('daily.flowDay', { gz: f.termWith(almanac.dayGanZhi) })}
            </Text>
          }
        >
          <View style={styles.scoreRow}>
            <ScoreRing
              score={fortune.score}
              level={fortune.level}
              accentColor={levelPalette.color}
              size={110}
              caption={t('daily.scoreCaption')}
            />
            <View style={styles.summaryCol}>
              <View style={styles.shiShenRow}>
                <Text style={styles.shiShenLabel}>{t('daily.dayShiShen')}</Text>
                <Term
                  term={fortune.dayShiShen}
                  label={f.termWith(fortune.dayShiShen)}
                  category="十神"
                  variant="chip"
                />
              </View>
              <Text style={[type.callout, styles.fortuneSummary]}>{fortune.summary}</Text>
            </View>
          </View>

          <View style={styles.sectionDivider} />

          {/* 四项运势：事业 / 财运 / 感情 / 健康 */}
          <View style={styles.aspectsGrid}>
            {fortune.aspects.map((asp) => (
              <View key={asp.key} style={styles.aspectCard}>
                <View style={styles.aspectTop}>
                  <Text style={styles.aspectTitle}>
                    {ASPECT_KEYS[asp.key] ? t(ASPECT_KEYS[asp.key]) : asp.title}
                  </Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarSymbol
                        key={n}
                        size={12}
                        filled={n <= asp.stars}
                        color={levelPalette.color}
                        emptyColor={colors.fill}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.aspectText}>{asp.text}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sectionDivider} />

          {/* 今日开运指南 */}
          <View style={styles.luckySection}>
            <Text style={styles.subHeading}>{t('daily.luckyTitle')}</Text>
            <View style={styles.luckyRows}>
              <View style={styles.luckyItemRow}>
                <Text style={styles.luckyLabel}>{t('chart.luckyColors')}</Text>
                <View style={styles.colorRow}>
                  {fortune.lucky.colors.map((c) => {
                    const sw = getLuckyColorSwatch(c);
                    return (
                      <View key={c} style={styles.colorPill}>
                        <View
                          style={[
                            styles.swatch,
                            { backgroundColor: sw.hex, borderColor: sw.border },
                          ]}
                        />
                        <Text style={styles.colorName}>{f.termWith(c)}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              <View style={styles.luckyDual}>
                <View style={styles.luckyMiniBox}>
                  <Text style={styles.luckyLabel}>{t('daily.luckyDirection')}</Text>
                  <Text style={styles.luckyVal}>{f.termWith(fortune.lucky.direction)}</Text>
                </View>
                <View style={styles.luckyMiniBox}>
                  <Text style={styles.luckyLabel}>{t('chart.luckyNumbers')}</Text>
                  <Text style={styles.luckyVal}>{fortune.lucky.numbers.join(', ')}</Text>
                </View>
              </View>

              {fortune.lucky.hours.length > 0 ? (
                <View style={styles.luckyItemRow}>
                  <Text style={styles.luckyLabel}>{t('today.luckyHours')}</Text>
                  <View style={styles.hoursRow}>
                    {fortune.lucky.hours.map((h) => (
                      <View key={h} style={styles.hourChip}>
                        <Text style={styles.hourChipText}>{h}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          </View>
        </Card>
      ) : (
        <EmptyState
          icon={<LevelSeal text={t('daily.emptySeal')} tone="tint" variant="outline" size="md" />}
          title={t('daily.emptyTitle')}
          description={t('daily.emptyDesc')}
          actionTitle={t('daily.emptyAction')}
          onAction={() => router.push('/new')}
        />
      )}

      {/* 黄历卡片 */}
      <Card
        delay={100}
        category={t('daily.almanacCardTitle')}
        categoryColor={iconColors.orange}
        categoryIcon={<CalendarIcon size={15} color={iconColors.orange} />}
        headerRight={
          <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
            {t('common.ganZhiDate', {
              y: f.termWith(almanac.yearGanZhi),
              m: f.termWith(almanac.monthGanZhi),
              d: f.termWith(almanac.dayGanZhi),
            })}
          </Text>
        }
      >
        {/* 节日/节气横条 */}
        {almanac.festivals.length > 0 || almanac.jieQi ? (
          <View style={styles.festivalRow}>
            {almanac.jieQi ? (
              <LevelSeal
                text={t('daily.jieQiPrefix', { name: almanac.jieQi })}
                tone="tint"
                variant="soft"
                size="sm"
              />
            ) : null}
            {almanac.festivals.map((fest) => (
              <View key={fest} style={styles.festivalTag}>
                <Text style={styles.festivalText}>{fest}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* 宜 / 忌两栏 */}
        <View style={styles.yiJiRow}>
          <View style={[styles.yiJiBox, styles.yiBox]}>
            <View style={styles.yiJiHead}>
              <LevelSeal text={t('today.yiSeal')} tone="tint" size="xs" />
              <Text style={[styles.yiJiSub, { color: colors.tint }]}>{t('daily.yiSub')}</Text>
            </View>
            <View style={styles.yiJiTags}>
              {almanac.yi.map((item, i) => (
                <Text key={`${item}-${i}`} style={styles.yiText}>
                  {item}
                </Text>
              ))}
            </View>
          </View>

          <View style={[styles.yiJiBox, styles.jiBox]}>
            <View style={styles.yiJiHead}>
              <LevelSeal text={t('today.jiSeal')} tone="bad" size="xs" />
              <Text style={[styles.yiJiSub, { color: colors.bad }]}>{t('daily.jiSub')}</Text>
            </View>
            <View style={styles.yiJiTags}>
              {almanac.ji.map((item, i) => (
                <Text key={`${item}-${i}`} style={styles.jiText}>
                  {item}
                </Text>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        {/* 喜神 / 财神 / 福神方位 */}
        <View style={styles.posRow}>
          {[
            { label: t('daily.posXi'), value: almanac.positions.xi },
            { label: t('daily.posCai'), value: almanac.positions.cai },
            { label: t('daily.posFu'), value: almanac.positions.fu },
          ].map((pos) => (
            <View key={pos.label} style={styles.posItem}>
              <Text style={styles.posLabel}>{pos.label}</Text>
              <Text style={styles.posVal}>{pos.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionDivider} />

        {/* 冲煞 / 彭祖百忌 / 吉神 / 凶煞 */}
        <View style={styles.almanacMeta}>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>{t('daily.chongSha')}</Text>
            <Text style={styles.metaVal}>{almanac.chongSha}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>{t('daily.pengZu')}</Text>
            <Text style={styles.metaVal}>{almanac.pengZu.join(' · ')}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>{t('daily.jiShen')}</Text>
            <Text style={styles.metaVal}>{almanac.jiShen.join(' · ') || t('common.none')}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>{t('daily.xiongSha')}</Text>
            <Text style={styles.metaVal}>{almanac.xiongSha.join(' · ') || t('common.none')}</Text>
          </View>
        </View>
      </Card>

      {/* 公历/农历日期选择弹层 */}
      <DatePickerModal
        visible={datePickerOpen}
        calendar="solar"
        allowCalendarSwitch
        titleOverride={t('daily.pickDateTitle')}
        year={selectedDate.getFullYear()}
        month={selectedDate.getMonth() + 1}
        day={selectedDate.getDate()}
        isLeapMonth={false}
        onClose={() => setDatePickerOpen(false)}
        onConfirm={(next) => {
          setDateTip(null);
          if (next.calendar === 'solar') {
            pickDate(new Date(next.year, next.month - 1, next.day));
          } else {
            const converted = lunarToSolar(next.year, next.month, next.day, next.isLeapMonth);
            if (converted) {
              pickDate(new Date(converted.year, converted.month - 1, converted.day));
            } else {
              setDateTip(t('daily.invalidLunarTip'));
            }
          }
        }}
      />

      {/* 切换档案弹层 */}
      <Sheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t('daily.switchProfileTitle')}
        subtitle={t('daily.switchProfileSub')}
      >
        <ScrollView style={styles.profilePickerList}>
          {profiles.map((p, idx) => {
            const selected = activeProfile?.id === p.id;
            const isSelf = selfProfile?.id === p.id;
            return (
              <ListRow
                key={p.id}
                title={p.input.name?.trim() || t('common.unnamed')}
                titleColor={selected ? colors.tint : undefined}
                titleAccessory={
                  <View style={styles.pickerTags}>
                    <Text style={styles.pickerGender}>
                      {p.input.gender === 'male' ? t('common.maleTitle') : t('common.femaleTitle')}
                    </Text>
                    {isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : null}
                  </View>
                }
                subtitle={f.birthDate(p.input)}
                right={selected ? <CheckSymbol size={17} color={colors.tint} /> : undefined}
                showSeparator={idx < profiles.length - 1}
                onPress={() => {
                  setChosenProfileId(p.id);
                  setPickerOpen(false);
                }}
              />
            );
          })}
        </ScrollView>
      </Sheet>
    </PageScrollView>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    dateBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.md,
      paddingVertical: 12,
      gap: 6,
    },
    dateArrowBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.fill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dateCenter: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 4,
    },
    dateTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    dateMain: {
      color: colors.label,
    },
    dateWeek: {
      color: colors.secondaryLabel,
    },
    dateLunar: {
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    dateTipBar: {
      paddingHorizontal: space.lg,
      paddingBottom: 10,
      alignItems: 'center',
    },
    dateTipText: {
      fontSize: 12.5,
      color: colors.bad,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    sectionDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: space.lg,
    },
    toolbarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingVertical: 11,
      gap: space.sm,
      flexWrap: 'wrap',
    },
    toolbarRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    whoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 32,
    },
    whoPrefix: {
      color: colors.secondaryLabel,
    },
    whoName: {
      fontWeight: '600',
      color: colors.label,
      maxWidth: 130,
    },
    calendarEntryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    calendarEntryText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    todayBtn: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.tintSoft,
    },
    todayBtnText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.tint,
    },
    todayTag: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: radius.pill,
      backgroundColor: colors.fillSecondary,
    },
    todayTagText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    scoreRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    summaryCol: {
      flex: 1,
      gap: 8,
    },
    shiShenRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    shiShenLabel: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    fortuneSummary: {
      color: colors.label,
      lineHeight: 23,
    },
    aspectsGrid: {
      gap: space.sm,
    },
    aspectCard: {
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      paddingVertical: 11,
      gap: 5,
    },
    aspectTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    aspectTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 2.5,
    },
    aspectText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
    },
    luckySection: {
      gap: space.sm,
    },
    subHeading: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    luckyRows: {
      gap: space.md,
    },
    luckyItemRow: {
      gap: 7,
    },
    luckyLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    luckyDual: {
      flexDirection: 'row',
      gap: space.sm,
    },
    luckyMiniBox: {
      flex: 1,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 4,
    },
    luckyVal: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.label,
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
      borderRadius: radius.pill,
      paddingHorizontal: 11,
      paddingVertical: 5,
    },
    swatch: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 1,
    },
    colorName: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.label,
    },
    hoursRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    hourChip: {
      backgroundColor: colors.tintSoft,
      borderRadius: radius.sm,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    hourChipText: {
      fontSize: 12.5,
      color: colors.tint,
      fontWeight: '600',
    },
    festivalRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 6,
      marginBottom: space.md,
    },
    festivalTag: {
      backgroundColor: colors.warningSoft,
      borderRadius: radius.xs,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    festivalText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.warning,
    },
    yiJiRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    yiJiBox: {
      flex: 1,
      borderRadius: radius.input,
      padding: 12,
      gap: 10,
    },
    yiBox: {
      backgroundColor: colors.tintSoft,
    },
    jiBox: {
      backgroundColor: colors.badSoft,
    },
    yiJiHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    yiJiSub: {
      fontSize: 12,
      fontWeight: '600',
    },
    yiJiTags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 7,
    },
    yiText: {
      fontSize: 13.5,
      color: colors.label,
      fontWeight: '500',
    },
    jiText: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    posRow: {
      flexDirection: 'row',
      gap: space.sm,
    },
    posItem: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.input,
      paddingVertical: 10,
      paddingHorizontal: 6,
      gap: 4,
    },
    posLabel: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
    },
    posVal: {
      fontFamily: Fonts.serif,
      fontSize: 15,
      fontWeight: '700',
      color: colors.label,
    },
    almanacMeta: {
      gap: 10,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    metaKey: {
      width: 64,
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
      lineHeight: 20,
    },
    metaVal: {
      flex: 1,
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.label,
    },
    profilePickerList: {
      maxHeight: 360,
    },
    pickerTags: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    pickerGender: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
  });
