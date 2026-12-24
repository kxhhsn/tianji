import {
  Button,
  CalendarIcon,
  CheckSymbol,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClockSymbol,
  GroupedSection,
  InfoSymbol,
  ListRow,
  PinSymbol,
  SegmentedControl,
} from '@/components/ui';
import { getShiChenByHour } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  getLunarYearMonths,
  getZiHourInfo,
  lunarDayLabel,
  usePlaceName,
  validateBirthInput,
  withContentLang,
  type BirthInput,
  type BirthLocation,
  type Gender,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesStore } from '@/store/profiles';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { CityPickerModal, DatePickerModal, TimePickerModal } from './BirthPickers';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export interface BirthInputFormProps {
  initialValue?: BirthInput;
  submitLabel?: string;
  onSubmit: (input: BirthInput) => void;
}

export function BirthInputForm({
  initialValue,
  submitLabel,
  onSubmit,
}: BirthInputFormProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { contentLang } = useLocale();
  const placeName = usePlaceName();
  const settings = useProfilesStore((s) => s.settings);
  const resolvedSubmitLabel = submitLabel ?? t('form.submitNew');

  const [name, setName] = useState(initialValue?.name ?? '');
  const [gender, setGender] = useState<Gender>(initialValue?.gender ?? 'male');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>(initialValue?.calendar ?? 'solar');
  const [year, setYear] = useState(initialValue?.year ?? 1995);
  const [month, setMonth] = useState(initialValue?.month ?? 6);
  const [day, setDay] = useState(initialValue?.day ?? 15);
  const [isLeapMonth, setIsLeapMonth] = useState(initialValue?.isLeapMonth ?? false);
  const [hour, setHour] = useState(initialValue?.hour ?? 12);
  const [minute, setMinute] = useState(initialValue?.minute ?? 0);
  const [timeUnknown, setTimeUnknown] = useState(Boolean(initialValue?.timeUnknown));
  const [location, setLocation] = useState<BirthLocation | undefined>(initialValue?.location);

  const [showAdvanced, setShowAdvanced] = useState(false);
  // 没填出生地或时辰不详的档案，存的 useTrueSolarTime 恒为 false（那时没得算），不是用户关掉的：
  // 之后补填城市、时辰时按「我的」里的默认设置来
  const [useTrueSolarTime, setUseTrueSolarTime] = useState(
    initialValue?.location && !initialValue.timeUnknown
      ? (initialValue.useTrueSolarTime ?? settings.useTrueSolarTime)
      : settings.useTrueSolarTime,
  );
  const [ziHourMode, setZiHourMode] = useState<'split' | 'whole'>(
    initialValue?.ziHourMode ?? settings.ziHourMode,
  );

  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shiChen = getShiChenByHour(hour);
  const shiChenText = t('form.shiChenLabel', {
    zhi: f.termWith(shiChen.zhi),
    range: t('form.shiChenRange', { start: shiChen.startHour, end: shiChen.endHour }),
  });
  const isOverseasLocation = Boolean(
    location &&
      ((location.timeZone && location.timeZone !== 'Asia/Shanghai') ||
        typeof location.utcOffset === 'number'),
  );

  const lunarMonths = useMemo(
    () => (calendar === 'lunar' ? withContentLang(contentLang, () => getLunarYearMonths(year)) : []),
    [calendar, year, contentLang],
  );
  const curLunarMonth =
    lunarMonths.find((x) => x.month === month && x.isLeap === isLeapMonth) ??
    lunarMonths.find((x) => x.month === month && !x.isLeap);

  const dateText =
    calendar === 'solar'
      ? f.date(year, month, day)
      : t('form.lunarDateText', {
          year,
          leap: curLunarMonth ? '' : isLeapMonth ? t('form.leapChar') : '',
          month: curLunarMonth?.label ?? String(month),
          day: withContentLang(contentLang, () => lunarDayLabel(day)),
        });

  const timeText = f.time(hour, minute);

  const buildInput = (): BirthInput => ({
    name: name.trim() || undefined,
    gender,
    calendar,
    year,
    month,
    day,
    isLeapMonth: calendar === 'lunar' ? isLeapMonth : undefined,
    hour: timeUnknown ? 12 : hour,
    minute: timeUnknown ? 0 : minute,
    timeUnknown: timeUnknown ? true : undefined,
    location,
    useTrueSolarTime: !timeUnknown && location ? useTrueSolarTime : false,
    ziHourMode,
  });

  // 只有知道时辰且校正后落在 23:00–23:59（晚子时）时，子时规则才影响日柱
  const ziInfo = useMemo(
    () =>
      timeUnknown
        ? null
        : getZiHourInfo({
            gender,
            calendar,
            year,
            month,
            day,
            isLeapMonth: calendar === 'lunar' ? isLeapMonth : undefined,
            hour,
            minute,
            location,
            useTrueSolarTime: location ? useTrueSolarTime : false,
          }),
    [timeUnknown, gender, calendar, year, month, day, isLeapMonth, hour, minute, location, useTrueSolarTime],
  );
  const ziAmbiguous = !timeUnknown && !!ziInfo?.ambiguous;

  const handleSubmit = () => {
    const input = buildInput();
    const err = validateBirthInput(input);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onSubmit(input);
  };

  return (
    <View style={styles.formWrap}>
      {/* 基本信息 */}
      <GroupedSection title={t('form.basicInfo')}>
        <View style={styles.inputRow}>
          <Text style={styles.rowLabel}>{t('form.name')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('form.namePlaceholder')}
            placeholderTextColor={colors.tertiaryLabel}
            style={styles.textInput}
            maxLength={24}
          />
        </View>

        <View style={styles.separator} />

        <View style={styles.segmentField}>
          <Text style={styles.segmentLabel}>{t('form.gender')}</Text>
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

        <View style={styles.segmentField}>
          <Text style={styles.segmentLabel}>{t('form.calendar')}</Text>
          <SegmentedControl
            options={[
              { value: 'solar', label: t('common.solarFull') },
              { value: 'lunar', label: t('common.lunarFull') },
            ]}
            value={calendar}
            onChange={(next) => {
              setCalendar(next);
              if (next === 'solar') setIsLeapMonth(false);
              setError(null);
            }}
          />
        </View>
      </GroupedSection>

      {/* 出生时间与地点 */}
      <GroupedSection title={t('form.birthTimeLocation')}>
        <ListRow
          title={t('form.birthDate')}
          icon={<CalendarIcon size={16} color="#FFFFFF" />}
          iconColor="cinnabar"
          value={dateText}
          valueColor={colors.label}
          chevron
          showSeparator
          onPress={() => setDateModalOpen(true)}
        />

        {!timeUnknown ? (
          <>
            <ListRow
              title={t('form.birthTime')}
              subtitle={shiChenText}
              icon={<ClockSymbol size={16} color="#FFFFFF" />}
              iconColor="orange"
              value={timeText}
              valueColor={colors.label}
              chevron
              showSeparator={!isOverseasLocation}
              onPress={() => setTimeModalOpen(true)}
            />
            {isOverseasLocation ? (
              <>
                <View style={styles.overseasHintBox}>
                  <InfoSymbol size={14} color={colors.info} />
                  <Text style={styles.overseasHintText}>{t('form.overseasHint')}</Text>
                </View>
                <View style={styles.separator} />
              </>
            ) : null}
          </>
        ) : null}

        <ListRow
          title={t('form.timeUnknownTitle')}
          subtitle={t('form.timeUnknownSub')}
          showSeparator
          right={
            <Switch
              value={timeUnknown}
              onValueChange={(next) => {
                setTimeUnknown(next);
                setError(null);
              }}
              trackColor={{ false: colors.fill, true: colors.tint }}
              thumbColor="#FFFFFF"
              {...({ activeThumbColor: '#FFFFFF' } as object)}
            />
          }
        />

        <ListRow
          title={t('form.birthPlace')}
          subtitle={location ? placeName.describe(location) : t('form.birthPlaceSub')}
          icon={<PinSymbol size={16} color="#FFFFFF" />}
          iconColor="blue"
          value={location ? placeName.location(location) : t('form.birthPlaceUnset')}
          valueColor={location ? colors.label : colors.secondaryLabel}
          chevron
          onPress={() => setCityModalOpen(true)}
        />
      </GroupedSection>

      {/* 晚子时出生（23:00–23:59）：两种规则日柱不同，必须让用户确认 */}
      {ziAmbiguous && ziInfo ? (
        <GroupedSection
          title={t('form.ziRuleTitle')}
          footer={
            ziInfo.usedTime.slice(-5) !== `${pad2(hour)}:${pad2(minute)}`
              ? t('form.ziRuleFooterAdjusted', { time: ziInfo.usedTime.slice(-5) })
              : t('form.ziRuleFooter')
          }
        >
          <ListRow
            title={t('form.ziSplitTitle', {
              gz: ziInfo.splitDayGanZhi ? f.termWith(ziInfo.splitDayGanZhi) : '',
            })}
            subtitle={t('form.ziSplitSub')}
            titleColor={ziHourMode === 'split' ? colors.tint : colors.label}
            right={
              ziHourMode === 'split' ? <CheckSymbol size={18} color={colors.tint} /> : undefined
            }
            showSeparator
            onPress={() => setZiHourMode('split')}
          />
          <ListRow
            title={t('form.ziWholeTitle', {
              gz: ziInfo.wholeDayGanZhi ? f.termWith(ziInfo.wholeDayGanZhi) : '',
            })}
            subtitle={t('form.ziWholeSub')}
            titleColor={ziHourMode === 'whole' ? colors.tint : colors.label}
            right={
              ziHourMode === 'whole' ? <CheckSymbol size={18} color={colors.tint} /> : undefined
            }
            onPress={() => setZiHourMode('whole')}
          />
        </GroupedSection>
      ) : null}

      {/* 高级排盘选项（默认折叠；不知道时辰时隐藏真太阳时选项） */}
      {!timeUnknown ? (
        <GroupedSection>
          <Pressable
            onPress={() => setShowAdvanced((v) => !v)}
            style={({ pressed }) => [
              styles.advHeader,
              pressed && { backgroundColor: colors.fill },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.advTitle}>{t('form.advancedTitle')}</Text>
              <Text style={styles.advSub}>
                {useTrueSolarTime && location
                  ? t('form.advancedSubOn')
                  : location
                    ? t('form.advancedSubOff')
                    : t('form.advancedSubUnset')}
              </Text>
            </View>
            {showAdvanced ? (
              <ChevronUp size={16} color={colors.secondaryLabel} />
            ) : (
              <ChevronDown size={16} color={colors.secondaryLabel} />
            )}
          </Pressable>

          {showAdvanced ? (
            <>
              <View style={styles.separator} />
              <ListRow
                title={t('form.trueSolarTitle')}
                subtitle={t('form.trueSolarSub')}
                right={
                  <Switch
                    value={useTrueSolarTime}
                    onValueChange={setUseTrueSolarTime}
                    trackColor={{ false: colors.fill, true: colors.tint }}
                    thumbColor="#FFFFFF"
                    {...({ activeThumbColor: '#FFFFFF' } as object)}
                  />
                }
              />
            </>
          ) : null}
        </GroupedSection>
      ) : null}

      {/* 错误提示 */}
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* 提交按钮 */}
      <Button
        title={resolvedSubmitLabel}
        variant="filled"
        size="large"
        haptic
        onPress={handleSubmit}
        style={{ width: '100%' }}
      />

      {/* 底部模糊生辰入口链接 */}
      <Pressable
        onPress={() => router.push('/fuzzy')}
        style={({ pressed }) => [styles.fuzzyLinkRow, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.fuzzyLinkText}>{t('form.fuzzyLink')}</Text>
        <ChevronRight size={15} color={colors.tint} />
      </Pressable>

      {/* 三个三端通用选择弹层（基于新 Sheet） */}
      <DatePickerModal
        visible={dateModalOpen}
        calendar={calendar}
        year={year}
        month={month}
        day={day}
        isLeapMonth={isLeapMonth}
        onConfirm={(next) => {
          setYear(next.year);
          setMonth(next.month);
          setDay(next.day);
          setIsLeapMonth(next.isLeapMonth);
          setError(null);
        }}
        onClose={() => setDateModalOpen(false)}
      />

      <TimePickerModal
        visible={timeModalOpen}
        hour={hour}
        minute={minute}
        onConfirm={(next) => {
          setHour(next.hour);
          setMinute(next.minute);
          setError(null);
        }}
        onClose={() => setTimeModalOpen(false)}
      />

      <CityPickerModal
        visible={cityModalOpen}
        selectedLocation={location}
        onSelect={(loc) => {
          setLocation(loc);
          setError(null);
        }}
        onClose={() => setCityModalOpen(false)}
      />
    </View>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    formWrap: {
      gap: space.xl,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      minHeight: 50,
      gap: 12,
    },
    rowLabel: {
      fontSize: 16,
      fontWeight: '400',
      color: colors.label,
      minWidth: 56,
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      color: colors.label,
      paddingVertical: 10,
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      marginStart: 16,
      backgroundColor: colors.separator,
    },
    segmentField: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 8,
    },
    segmentLabel: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    advHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 10,
    },
    advTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.label,
    },
    advSub: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      marginTop: 2,
    },
    errorBox: {
      backgroundColor: colors.dangerSoft,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    errorText: {
      fontSize: 13.5,
      color: colors.danger,
      fontWeight: '500',
    },
    overseasHintBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 7,
      marginHorizontal: 16,
      marginBottom: 10,
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
    },
    overseasHintText: {
      flex: 1,
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.secondaryLabel,
    },
    fuzzyLinkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: radius.input,
      backgroundColor: colors.surface,
    },
    fuzzyLinkText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.tint,
    },
  });
