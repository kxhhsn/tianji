import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  CheckSymbol,
  LevelSeal,
  LuckyDayIcon,
  ProfileAvatarSeal,
  SegmentedControl,
} from '@/components/ui';
import { Fonts, getDailyLevelToken } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useLuckyDays,
  useLuckyEvents,
  useProfiles,
  useSelfProfile,
  type LuckyEvent,
} from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type RangeMonths = '1' | '3' | '6' | '12';

const EVENT_KEYS: Record<LuckyEvent, UiKey> = {
  marriage: 'luckyDays.event.marriage',
  engagement: 'luckyDays.event.engagement',
  moving: 'luckyDays.event.moving',
  business: 'luckyDays.event.business',
  travel: 'luckyDays.event.travel',
  contract: 'luckyDays.event.contract',
  renovation: 'luckyDays.event.renovation',
  bed: 'luckyDays.event.bed',
  medical: 'luckyDays.event.medical',
  prayer: 'luckyDays.event.prayer',
};

function addMonths(base: Date, months: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth() + months, base.getDate());
  // 确保严格不超过 365 天
  const maxMs = base.getTime() + 364 * 24 * 3600 * 1000;
  return d.getTime() > maxMs ? new Date(maxMs) : d;
}

export default function LuckyDaysScreen() {
  const { colors, iconColors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();
  const luckyEvents = useLuckyEvents();

  const [event, setEvent] = useState<LuckyEvent>('marriage');
  const [rangeMonths, setRangeMonths] = useState<RangeMonths>('3');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [daJiOnly, setDaJiOnly] = useState(false);

  const { fromDate, toDate } = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = addMonths(start, Number(rangeMonths));
    return { fromDate: start, toDate: end };
  }, [rangeMonths]);

  const result = useLuckyDays(event, fromDate, toDate, selectedIds);

  const filteredDays = useMemo(() => {
    return result.days.filter((d) => {
      if (weekendOnly && !d.isWeekend) return false;
      if (daJiOnly && d.level !== '大吉') return false;
      return true;
    });
  }, [result.days, weekendOnly, daJiOnly]);

  const toggleProfile = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const formatIso = (dateStr: string) => {
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return { full: dateStr, year: '', md: dateStr, wd: '' };
    }
    const [y, m, d] = parts;
    return {
      full: f.date(y, m, d),
      year: String(y),
      md: f.monthDay(m, d),
      wd: f.weekday(new Date(y, m - 1, d).getDay()),
    };
  };

  return (
    <PageScrollView>
      {/* 1. 选择事项（10 种事件宫格） */}
      <Card
        category={t('luckyDays.eventCat')}
        categoryColor={colors.tint}
        categoryIcon={<LuckyDayIcon size={15} color={colors.tint} />}
        headerRight={
          <Text style={[type.caption1, { color: colors.secondaryLabel }]}>
            {result.event.desc}
          </Text>
        }
      >
        <View style={styles.eventsGrid}>
          {luckyEvents.map((ev) => {
            const active = ev.key === event;
            return (
              <Pressable
                key={ev.key}
                onPress={() => setEvent(ev.key)}
                style={({ pressed }) => [
                  styles.eventChip,
                  {
                    backgroundColor: active ? colors.tint : colors.fillSecondary,
                  },
                  pressed && { opacity: 0.72 },
                ]}
              >
                <Text
                  style={[
                    styles.eventChipText,
                    { color: active ? colors.onTint : colors.label },
                  ]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                >
                  {EVENT_KEYS[ev.key] ? t(EVENT_KEYS[ev.key]) : ev.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* 2. 日期范围 + 当事人多选 */}
      <Card category={t('luckyDays.configCat')} categoryColor={iconColors.orange}>
        <View style={styles.configBlock}>
          <View style={styles.configRowHead}>
            <Text style={styles.configLabel}>{t('luckyDays.rangeLabel')}</Text>
            <Text style={styles.configMeta}>
              {t('luckyDays.rangeTo', {
                from: formatIso(result.from).full,
                to: formatIso(result.to).full,
              })}
            </Text>
          </View>
          <SegmentedControl
            size="sm"
            options={[
              { value: '1', label: t('luckyDays.range1m') },
              { value: '3', label: t('luckyDays.range3m') },
              { value: '6', label: t('luckyDays.range6m') },
              { value: '12', label: t('luckyDays.range12m') },
            ]}
            value={rangeMonths}
            onChange={setRangeMonths}
          />
        </View>

        {profiles.length > 0 ? (
          <View style={[styles.configBlock, styles.configBlockBorder]}>
            <View style={styles.configRowHead}>
              <Text style={styles.configLabel}>{t('luckyDays.peopleLabel')}</Text>
              <Text style={styles.configMeta}>
                {selectedIds.length > 0
                  ? t('luckyDays.selectedPeople', { n: selectedIds.length })
                  : t('luckyDays.anyZodiac')}
              </Text>
            </View>
            <View style={styles.profilesWrap}>
              {profiles.map((p) => {
                const checked = selectedIds.includes(p.id);
                const isSelf = selfProfile?.id === p.id;
                const pname = p.input.name?.trim() || t('common.unnamed');
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => toggleProfile(p.id)}
                    style={({ pressed }) => [
                      styles.profileChip,
                      {
                        backgroundColor: checked ? colors.tintSoft : colors.fillSecondary,
                        borderColor: checked ? colors.tint : 'transparent',
                      },
                      pressed && { opacity: 0.72 },
                    ]}
                  >
                    <ProfileAvatarSeal name={pname} highlight={checked} size={24} />
                    <Text
                      style={[
                        styles.profileChipText,
                        { color: checked ? colors.tint : colors.label },
                      ]}
                      numberOfLines={1}
                    >
                      {isSelf ? t('common.meParen', { name: pname }) : pname}
                    </Text>
                    {checked ? <CheckSymbol size={14} color={colors.tint} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </Card>

      {/* 3. 筛选栏与数量统计 */}
      <View style={styles.filterBar}>
        <Text style={[type.footnote, { color: colors.secondaryLabel, flex: 1 }]}>
          {filteredDays.length !== result.days.length
            ? t('luckyDays.foundCountFiltered', {
                n: filteredDays.length,
                total: result.days.length,
              })
            : t('luckyDays.foundCount', { n: filteredDays.length })}
        </Text>

        <View style={styles.filterPills}>
          <Pressable
            onPress={() => setWeekendOnly((v) => !v)}
            style={({ pressed }) => [
              styles.filterPill,
              {
                backgroundColor: weekendOnly ? colors.tint : colors.surface,
                borderColor: weekendOnly ? colors.tint : colors.separator,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text
              style={[
                styles.filterPillText,
                { color: weekendOnly ? colors.onTint : colors.label },
              ]}
            >
              {t('luckyDays.weekendOnly')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setDaJiOnly((v) => !v)}
            style={({ pressed }) => [
              styles.filterPill,
              {
                backgroundColor: daJiOnly ? colors.tint : colors.surface,
                borderColor: daJiOnly ? colors.tint : colors.separator,
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text
              style={[
                styles.filterPillText,
                { color: daJiOnly ? colors.onTint : colors.label },
              ]}
            >
              {t('luckyDays.daJiOnly')}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* 4. 吉日结果列表 */}
      {filteredDays.length === 0 ? (
        <Card>
          <View style={styles.emptyBox}>
            <Text style={[type.headline, { color: colors.label }]}>
              {t('luckyDays.emptyTitle')}
            </Text>
            <Text style={[type.footnote, { color: colors.secondaryLabel, textAlign: 'center' }]}>
              {t('luckyDays.emptyDesc')}
            </Text>
          </View>
        </Card>
      ) : (
        <View style={styles.daysList}>
          {filteredDays.slice(0, 60).map((day) => {
            const iso = formatIso(day.date);
            const lt = getDailyLevelToken(day.level, colors);
            return (
              <Card key={day.date}>
                <View style={styles.dayTop}>
                  <View style={styles.dateCol}>
                    <Text style={styles.dateBig}>{iso.md}</Text>
                    <Text style={styles.dateSub}>
                      {iso.year} · {iso.wd || day.weekday}
                    </Text>
                  </View>

                  <View style={styles.dayMid}>
                    <Text style={styles.lunarLine}>
                      {t('chart.lunarLine', { text: day.lunarText })} ·{' '}
                      {t('common.ganZhiDay', { gz: f.termWith(day.dayGanZhi) })}
                    </Text>
                    <Text style={styles.shenLine}>
                      {day.tianShen} · {day.zhiXing}
                    </Text>
                    <View style={styles.dayTags}>
                      {day.holiday ? (
                        <View style={[styles.tagPill, { backgroundColor: colors.tintSoft }]}>
                          <Text style={[styles.tagPillText, { color: colors.tint }]}>
                            {day.holiday}
                          </Text>
                        </View>
                      ) : null}
                      {day.isWeekend ? (
                        <View style={[styles.tagPill, { backgroundColor: colors.goodSoft }]}>
                          <Text style={[styles.tagPillText, { color: colors.good }]}>
                            {t('luckyDays.weekendTag')}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.dayScoreCol}>
                    <LevelSeal text={f.termWith(day.level)} color={lt.color} size="sm" />
                    <Text style={[styles.dayScore, { color: lt.color }]}>
                      {t('common.scorePoints', { n: day.score })}
                    </Text>
                  </View>
                </View>

                {day.reasons.length > 0 ? (
                  <View style={styles.reasonsBox}>
                    {day.reasons.map((r, i) => (
                      <Text key={i} style={styles.reasonText}>
                        · {r}
                      </Text>
                    ))}
                  </View>
                ) : null}

                {day.warnings.length > 0 ? (
                  <View style={styles.warningsBox}>
                    {day.warnings.map((w, i) => (
                      <Text key={i} style={[styles.warningText, { color: colors.bad }]}>
                        {t('luckyDays.warningPrefix', { text: w })}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </View>
      )}

      {/* 底部说明 */}
      <View style={styles.noteBox}>
        <Text style={styles.noteText}>{result.note}</Text>
      </View>
    </PageScrollView>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    eventsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    eventChip: {
      minWidth: 96,
      flexGrow: 1,
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: radius.input,
      alignItems: 'center',
      justifyContent: 'center',
    },
    eventChipText: {
      fontSize: 13.5,
      fontWeight: '600',
    },
    configBlock: {
      gap: 10,
    },
    configBlockBorder: {
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
    },
    configRowHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    configLabel: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.label,
    },
    configMeta: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    profilesWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    profileChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 5,
      paddingEnd: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
      borderWidth: 1.5,
    },
    profileChipText: {
      fontSize: 13,
      fontWeight: '600',
      maxWidth: 110,
    },
    filterBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 4,
    },
    filterPills: {
      flexDirection: 'row',
      gap: 8,
    },
    filterPill: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
    },
    filterPillText: {
      fontSize: 12.5,
      fontWeight: '600',
    },
    emptyBox: {
      alignItems: 'center',
      paddingVertical: 20,
      gap: 8,
    },
    daysList: {
      gap: 12,
    },
    dayTop: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    dateCol: {
      minWidth: 78,
      gap: 2,
    },
    dateBig: {
      fontFamily: Fonts.serif,
      fontSize: 21,
      fontWeight: '700',
      color: colors.label,
    },
    dateSub: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    dayMid: {
      flex: 1,
      gap: 4,
    },
    lunarLine: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
    },
    shenLine: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    dayTags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 2,
    },
    tagPill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 5,
    },
    tagPillText: {
      fontSize: 11,
      fontWeight: '600',
    },
    dayScoreCol: {
      alignItems: 'flex-end',
      gap: 4,
    },
    dayScore: {
      fontSize: 13,
      fontWeight: '700',
    },
    reasonsBox: {
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      gap: 4,
    },
    reasonText: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.secondaryLabel,
    },
    warningsBox: {
      marginTop: 8,
      backgroundColor: colors.badSoft,
      borderRadius: radius.sm,
      paddingHorizontal: 10,
      paddingVertical: 7,
      gap: 3,
    },
    warningText: {
      fontSize: 12.5,
      lineHeight: 18,
      fontWeight: '500',
    },
    noteBox: {
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    noteText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.tertiaryLabel,
      textAlign: 'center',
    },
  });
