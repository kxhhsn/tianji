import {
  Button,
  CheckSymbol,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloseSymbol,
  PinSymbol,
  SearchSymbol,
  SegmentedControl,
  Sheet,
} from '@/components/ui';
import { Fonts, getShiChenByHour } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  CONTINENTS,
  POPULAR_COUNTRY_CODES,
  PROVINCES,
  SHI_CHEN,
  UTC_OFFSETS,
  WORLD_PLACES,
  citiesOfCountry,
  continentDisplayName,
  countriesOfContinent,
  countryDisplayName,
  customLocation,
  formatUtcOffset,
  getCountry,
  getLunarYearMonths,
  guessUtcOffset,
  lunarDayLabel,
  placeLabel,
  placeToLocation,
  placesOfProvince,
  provinceDisplayName,
  usePlaceName,
  usePlaceSearch,
  withContentLang,
  type BirthLocation,
  type Country,
  type Place,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { UiKey } from '@/locales/zh-Hans';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';

const YEARS = Array.from({ length: 2099 - 1901 + 1 }, (_, i) => 1901 + i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function daysInSolarMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

const CONTINENT_KEYS: Record<string, UiKey> = {
  亚洲: 'picker.continent.亚洲',
  北美洲: 'picker.continent.北美洲',
  欧洲: 'picker.continent.欧洲',
  大洋洲: 'picker.continent.大洋洲',
  南美洲: 'picker.continent.南美洲',
  非洲: 'picker.continent.非洲',
};

const DECADE_JUMPS = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];

/** 日期选择弹层（支持公历与农历+闰月，三端通用；可选切换公历/农历） */
export function DatePickerModal({
  visible,
  calendar,
  year,
  month,
  day,
  isLeapMonth,
  allowCalendarSwitch = false,
  titleOverride,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  calendar: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  allowCalendarSwitch?: boolean;
  titleOverride?: string;
  onConfirm: (next: {
    calendar: 'solar' | 'lunar';
    year: number;
    month: number;
    day: number;
    isLeapMonth: boolean;
  }) => void;
  onClose: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { contentLang } = useLocale();

  const [cal, setCal] = useState<'solar' | 'lunar'>(calendar);
  const [y, setY] = useState(year);
  const [m, setM] = useState(month);
  const [d, setD] = useState(day);
  const [leap, setLeap] = useState(isLeapMonth);

  // 每次打开时同步外部状态（渲染期调整 state，避免 effect 里 setState）
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setCal(calendar);
      setY(year);
      setM(month);
      setD(day);
      setLeap(isLeapMonth);
    }
  }

  const effectiveCal = allowCalendarSwitch ? cal : calendar;

  const lunarMonths = useMemo(
    () => (effectiveCal === 'lunar' ? withContentLang(contentLang, () => getLunarYearMonths(y)) : []),
    [effectiveCal, y, contentLang],
  );
  const curLunarMonth =
    lunarMonths.find((x) => x.month === m && x.isLeap === leap) ??
    lunarMonths.find((x) => x.month === m && !x.isLeap);
  const effectiveLeap = effectiveCal === 'lunar' ? (curLunarMonth?.isLeap ?? false) : false;
  const maxDay = effectiveCal === 'solar' ? daysInSolarMonth(y, m) : (curLunarMonth?.dayCount ?? 30);
  const effectiveDay = Math.min(d, maxDay);
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);

  const yearListRef = React.useRef<FlatList<number>>(null);

  const jumpToYear = (target: number) => {
    setY(target);
    const idx = YEARS.indexOf(target);
    if (idx >= 0) {
      yearListRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.35 });
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={
        titleOverride ??
        (effectiveCal === 'solar' ? t('picker.solarDateTitle') : t('picker.lunarDateTitle'))
      }
      subtitle={
        effectiveCal === 'solar'
          ? t('picker.solarSub', { date: f.date(y, m, effectiveDay) })
          : t('picker.lunarSub', {
              year: y,
              leap: curLunarMonth ? '' : effectiveLeap ? t('form.leapChar') : '',
              month: curLunarMonth?.label ?? String(m),
              day: withContentLang(contentLang, () => lunarDayLabel(effectiveDay)),
            })
      }
    >
      <View style={styles.pickerBody}>
        {allowCalendarSwitch ? (
          <SegmentedControl
            options={[
              { value: 'solar', label: t('common.solarFull') },
              { value: 'lunar', label: t('common.lunarFull') },
            ]}
            value={effectiveCal}
            onChange={(next) => {
              setCal(next);
              setLeap(false);
            }}
          />
        ) : null}

        {/* 年代快捷跳转 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.decadeRow}
        >
          {DECADE_JUMPS.map((dec) => {
            const active = y >= dec && y < dec + 10;
            return (
              <Pressable
                key={dec}
                onPress={() => jumpToYear(dec)}
                style={[styles.decadeChip, active && styles.decadeChipActive]}
              >
                <Text style={[styles.decadeText, active && styles.decadeTextActive]}>
                  {t('picker.decade', { year: dec })}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 三列滚选：年 / 月 / 日 */}
        <View style={styles.columnsRow}>
          <View style={styles.col}>
            <Text style={styles.colHeader}>{t('picker.colYear')}</Text>
            <FlatList
              ref={yearListRef}
              data={YEARS}
              keyExtractor={(item) => String(item)}
              style={styles.colList}
              initialScrollIndex={Math.max(0, YEARS.indexOf(y) - 2)}
              getItemLayout={(_, index) => ({ length: 42, offset: 42 * index, index })}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const selected = item === y;
                return (
                  <Pressable
                    onPress={() => setY(item)}
                    style={[styles.colItem, selected && styles.colItemSelected]}
                  >
                    <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>

          <View style={styles.colDivider} />

          <View style={styles.col}>
            <Text style={styles.colHeader}>{t('picker.colMonth')}</Text>
            <ScrollView style={styles.colList} showsVerticalScrollIndicator={false}>
              {effectiveCal === 'solar'
                ? MONTHS.map((item) => {
                    const selected = item === m;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setM(item)}
                        style={[styles.colItem, selected && styles.colItemSelected]}
                      >
                        <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                          {t('picker.solarMonthItem', { m: item })}
                        </Text>
                      </Pressable>
                    );
                  })
                : lunarMonths.map((item) => {
                    const selected = item.month === m && item.isLeap === effectiveLeap;
                    return (
                      <Pressable
                        key={`${item.month}-${item.isLeap ? 'L' : 'N'}`}
                        onPress={() => {
                          setM(item.month);
                          setLeap(item.isLeap);
                        }}
                        style={[styles.colItem, selected && styles.colItemSelected]}
                      >
                        <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
            </ScrollView>
          </View>

          <View style={styles.colDivider} />

          <View style={styles.col}>
            <Text style={styles.colHeader}>{t('picker.colDay')}</Text>
            <ScrollView style={styles.colList} showsVerticalScrollIndicator={false}>
              {days.map((item) => {
                const selected = item === effectiveDay;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setD(item)}
                    style={[styles.colItem, selected && styles.colItemSelected]}
                  >
                    <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                      {effectiveCal === 'solar'
                        ? t('picker.solarDayItem', { d: item })
                        : withContentLang(contentLang, () => lunarDayLabel(item))}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>

        {effectiveCal === 'lunar' ? (
          <Text style={styles.leapHint}>
            {lunarMonths.some((x) => x.isLeap)
              ? t('picker.lunarLeapYes', {
                  year: y,
                  leapMonth: lunarMonths.find((x) => x.isLeap)!.label,
                })
              : t('picker.lunarLeapNo', { year: y })}
            {curLunarMonth
              ? ` · ${
                  curLunarMonth.dayCount === 30
                    ? t('picker.lunarMonthDaysBig', { days: curLunarMonth.dayCount })
                    : t('picker.lunarMonthDaysSmall', { days: curLunarMonth.dayCount })
                }`
              : ''}
          </Text>
        ) : null}

        <View style={styles.modalFooter}>
          <Button
            title={t('common.cancel')}
            variant="gray"
            size="medium"
            onPress={onClose}
            style={{ flex: 1 }}
          />
          <Button
            title={t('common.confirm')}
            variant="filled"
            size="medium"
            onPress={() => {
              onConfirm({
                calendar: effectiveCal,
                year: y,
                month: m,
                day: effectiveDay,
                isLeapMonth: effectiveLeap,
              });
              onClose();
            }}
            style={{ flex: 1.4 }}
          />
        </View>
      </View>
    </Sheet>
  );
}

/** 时间选择弹层（时 + 分 + 十二时辰快捷点选） */
export function TimePickerModal({
  visible,
  hour,
  minute,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  hour: number;
  minute: number;
  onConfirm: (next: { hour: number; minute: number }) => void;
  onClose: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const [h, setH] = useState(hour);
  const [min, setMin] = useState(minute);

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setH(hour);
      setMin(minute);
    }
  }

  const currentShiChen = getShiChenByHour(h);

  const selectShiChen = (idx: number) => {
    const midHour = idx === 0 ? 0 : idx * 2;
    setH(midHour);
    setMin(0);
  };

  const currentShiChenLabel = t('form.shiChenLabel', {
    zhi: f.termWith(currentShiChen.zhi),
    range: t('form.shiChenRange', { start: currentShiChen.startHour, end: currentShiChen.endHour }),
  });

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t('picker.timeTitle')}
      subtitle={`${pad2(h)}:${pad2(min)} · ${currentShiChenLabel}`}
    >
      <View style={styles.pickerBody}>
        <Text style={styles.quickLabel}>{t('picker.quickShiChen')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.decadeRow}
        >
          {SHI_CHEN.map((sc, idx) => {
            const active = sc.zhi === currentShiChen.zhi;
            const startHour = idx === 0 ? 23 : idx * 2 - 1;
            const endHour = idx * 2 + 1;
            return (
              <Pressable
                key={sc.zhi}
                onPress={() => selectShiChen(idx)}
                style={[styles.decadeChip, active && styles.decadeChipActive]}
              >
                <Text style={[styles.decadeText, active && styles.decadeTextActive]}>
                  {t('form.shiChenLabel', {
                    zhi: f.termWith(sc.zhi),
                    range: t('form.shiChenRange', { start: startHour, end: endHour }),
                  })}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.columnsRow}>
          <View style={styles.col}>
            <Text style={styles.colHeader}>{t('picker.colHour')}</Text>
            <ScrollView style={styles.colList} showsVerticalScrollIndicator={false}>
              {HOURS.map((item) => {
                const selected = item === h;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setH(item)}
                    style={[styles.colItem, selected && styles.colItemSelected]}
                  >
                    <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                      {t('picker.hourItem', { h: pad2(item) })}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.colDivider} />

          <View style={styles.col}>
            <Text style={styles.colHeader}>{t('picker.colMinute')}</Text>
            <ScrollView style={styles.colList} showsVerticalScrollIndicator={false}>
              {MINUTES.map((item) => {
                const selected = item === min;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setMin(item)}
                    style={[styles.colItem, selected && styles.colItemSelected]}
                  >
                    <Text style={[styles.colItemText, selected && styles.colItemTextSelected]}>
                      {t('picker.minuteItem', { m: pad2(item) })}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>

        <View style={styles.modalFooter}>
          <Button
            title={t('common.cancel')}
            variant="gray"
            size="medium"
            onPress={onClose}
            style={{ flex: 1 }}
          />
          <Button
            title={t('common.confirm')}
            variant="filled"
            size="medium"
            onPress={() => {
              onConfirm({ hour: h, minute: min });
              onClose();
            }}
            style={{ flex: 1.4 }}
          />
        </View>
      </View>
    </Sheet>
  );
}

const COUNTRY_CITY_COUNTS: ReadonlyMap<string, number> = (() => {
  const counts = new Map<string, number>();
  for (const p of WORLD_PLACES) {
    counts.set(p.countryCode, (counts.get(p.countryCode) ?? 0) + 1);
  }
  return counts;
})();

const POPULAR_COUNTRIES: Country[] = POPULAR_COUNTRY_CODES.map((code) => getCountry(code)).filter(
  (c): c is Country => Boolean(c),
);

/** 出生地选择弹层：中英文搜索 + 国内/海外浏览 + 自定义经度与时区 + 清空 */
export function CityPickerModal({
  visible,
  selectedLocation,
  onSelect,
  onClose,
}: {
  visible: boolean;
  selectedLocation?: BirthLocation;
  onSelect: (location: BirthLocation | undefined) => void;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const { isChinese, locale, contentLang } = useLocale();
  const placeName = usePlaceName();

  const formatLongitudeShort = (lng: number): string =>
    t(lng >= 0 ? 'picker.eastShort' : 'picker.westShort', { val: Math.abs(lng).toFixed(1) });

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'cn' | 'overseas'>('cn');
  const [selectedProvince, setSelectedProvince] = useState<string>(PROVINCES[0] ?? '北京');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState(false);

  // 自定义地点表单 state
  const [customName, setCustomName] = useState('');
  const [customHemisphere, setCustomHemisphere] = useState<'E' | 'W'>('E');
  const [customLngText, setCustomLngText] = useState('');
  const [customUtcOffset, setCustomUtcOffset] = useState<number>(480);
  const [utcOffsetManual, setUtcOffsetManual] = useState(false);
  const [customDst, setCustomDst] = useState(false);
  const [tzListOpen, setTzListOpen] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setQuery('');
      setCustomMode(false);
      setTzListOpen(false);
      setCustomError(null);
      setSelectedCountryCode(null);

      if (selectedLocation) {
        if (typeof selectedLocation.utcOffset === 'number') {
          setCustomName(selectedLocation.name.startsWith('自定义地点') ? '' : selectedLocation.name);
          setCustomHemisphere(selectedLocation.longitude >= 0 ? 'E' : 'W');
          setCustomLngText(String(Math.abs(selectedLocation.longitude)));
          setCustomUtcOffset(selectedLocation.utcOffset);
          setUtcOffsetManual(true);
          setCustomDst(Boolean(selectedLocation.dst));
          setScope('overseas');
        } else if (selectedLocation.countryCode && selectedLocation.countryCode !== 'CN') {
          setScope('overseas');
          setSelectedCountryCode(selectedLocation.countryCode);
        } else {
          setScope('cn');
          const matchProv = PROVINCES.find((p) => selectedLocation.name.startsWith(p));
          if (matchProv) setSelectedProvince(matchProv);
        }
      } else {
        setScope('cn');
      }
    }
  }

  const trimmed = query.trim();
  const searchResults = usePlaceSearch(trimmed, 40);
  const provincePlaces = useMemo(() => placesOfProvince(selectedProvince), [selectedProvince]);
  const activeCountry = selectedCountryCode ? getCountry(selectedCountryCode) : undefined;
  const countryCities = useMemo(
    () => (selectedCountryCode ? citiesOfCountry(selectedCountryCode) : []),
    [selectedCountryCode],
  );

  const handlePickPlace = (place: Place) => {
    onSelect(placeToLocation(place));
    onClose();
  };

  const openCustomForm = () => {
    setCustomError(null);
    setTzListOpen(false);
    if (selectedLocation && typeof selectedLocation.utcOffset === 'number') {
      setCustomName(selectedLocation.name.startsWith('自定义地点') ? '' : selectedLocation.name);
      setCustomHemisphere(selectedLocation.longitude >= 0 ? 'E' : 'W');
      setCustomLngText(String(Math.abs(selectedLocation.longitude)));
      setCustomUtcOffset(selectedLocation.utcOffset);
      setUtcOffsetManual(true);
      setCustomDst(Boolean(selectedLocation.dst));
    } else {
      setCustomName('');
      setCustomHemisphere('E');
      setCustomLngText('');
      setCustomUtcOffset(480);
      setUtcOffsetManual(false);
      setCustomDst(false);
    }
    setCustomMode(true);
  };

  const updateLngAndGuessTz = (text: string, hemi: 'E' | 'W') => {
    setCustomLngText(text);
    setCustomError(null);
    if (!utcOffsetManual) {
      const parsed = Number.parseFloat(text.trim());
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 180) {
        const signed = hemi === 'W' ? -parsed : parsed;
        setCustomUtcOffset(guessUtcOffset(signed));
      }
    }
  };

  const handleConfirmCustom = () => {
    const parsed = Number.parseFloat(customLngText.trim());
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 180) {
      setCustomError(t('picker.customLngError'));
      return;
    }
    const signedLng = customHemisphere === 'W' ? -parsed : parsed;
    const loc = customLocation({
      name: customName.trim() || undefined,
      longitude: signedLng,
      utcOffset: customUtcOffset,
      dst: customDst,
    });
    onSelect(loc);
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={customMode ? t('picker.cityCustomTitle') : t('picker.cityTitle')}
      subtitle={
        customMode
          ? t('picker.cityCustomSub')
          : selectedLocation
            ? placeName.describe(selectedLocation)
            : t('form.birthPlaceUnset')
      }
      maxHeight="88%"
    >
      {customMode ? (
        <View style={styles.customWrap}>
          <Pressable
            onPress={() => setCustomMode(false)}
            style={({ pressed }) => [styles.subNavBar, pressed && { opacity: 0.7 }]}
          >
            <ChevronLeft size={15} color={colors.tint} />
            <Text style={styles.subNavText}>{t('picker.backCityList')}</Text>
          </Pressable>

          <ScrollView
            style={styles.customScroll}
            contentContainerStyle={styles.customScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* 地点名称 */}
            <View style={styles.customField}>
              <Text style={styles.customLabel}>{t('picker.customNameLabel')}</Text>
              <TextInput
                value={customName}
                onChangeText={setCustomName}
                placeholder={t('picker.customNamePlaceholder')}
                placeholderTextColor={colors.tertiaryLabel}
                style={styles.customInput}
                maxLength={32}
              />
            </View>

            {/* 经度 */}
            <View style={styles.customField}>
              <Text style={styles.customLabel}>{t('picker.customLngLabel')}</Text>
              <SegmentedControl
                size="sm"
                options={[
                  { value: 'E', label: t('picker.east') },
                  { value: 'W', label: t('picker.west') },
                ]}
                value={customHemisphere}
                onChange={(next) => {
                  setCustomHemisphere(next);
                  updateLngAndGuessTz(customLngText, next);
                }}
              />
              <TextInput
                value={customLngText}
                onChangeText={(val) => updateLngAndGuessTz(val, customHemisphere)}
                placeholder={t('picker.customLngPlaceholder')}
                placeholderTextColor={colors.tertiaryLabel}
                keyboardType="decimal-pad"
                style={styles.customInput}
              />
            </View>

            {/* 时区 */}
            <View style={styles.customField}>
              <Text style={styles.customLabel}>{t('picker.customTzLabel')}</Text>
              <Pressable
                onPress={() => setTzListOpen((v) => !v)}
                style={({ pressed }) => [styles.tzTrigger, pressed && { opacity: 0.75 }]}
              >
                <Text style={styles.tzTriggerText}>{formatUtcOffset(customUtcOffset)}</Text>
                <View style={styles.tzTriggerRight}>
                  <Text style={styles.tzTriggerHint}>
                    {utcOffsetManual ? t('picker.tzManual') : t('picker.tzAuto')}
                  </Text>
                  {tzListOpen ? (
                    <ChevronUp size={15} color={colors.secondaryLabel} />
                  ) : (
                    <ChevronDown size={15} color={colors.secondaryLabel} />
                  )}
                </View>
              </Pressable>

              {tzListOpen ? (
                <View style={styles.tzGrid}>
                  {UTC_OFFSETS.map((off) => {
                    const active = off === customUtcOffset;
                    return (
                      <Pressable
                        key={off}
                        onPress={() => {
                          setCustomUtcOffset(off);
                          setUtcOffsetManual(true);
                          setTzListOpen(false);
                        }}
                        style={({ pressed }) => [
                          styles.tzChip,
                          active && styles.tzChipActive,
                          pressed && { opacity: 0.75 },
                        ]}
                      >
                        <Text style={[styles.tzChipText, active && styles.tzChipTextActive]}>
                          {formatUtcOffset(off)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>

            {/* 夏令时 */}
            <View style={styles.dstRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.dstTitle}>{t('picker.dstTitle')}</Text>
                <Text style={styles.dstSub}>{t('picker.dstSub')}</Text>
              </View>
              <Switch
                value={customDst}
                onValueChange={setCustomDst}
                trackColor={{ false: colors.fill, true: colors.tint }}
                thumbColor="#FFFFFF"
                {...({ activeThumbColor: '#FFFFFF' } as object)}
              />
            </View>

            {customError ? (
              <View style={styles.customErrorBox}>
                <Text style={styles.customErrorText}>{customError}</Text>
              </View>
            ) : null}

            <View style={styles.modalFooter}>
              <Button
                title={t('common.cancel')}
                variant="gray"
                size="medium"
                onPress={() => setCustomMode(false)}
                style={{ flex: 1 }}
              />
              <Button
                title={t('picker.confirmUse')}
                variant="filled"
                size="medium"
                onPress={handleConfirmCustom}
                style={{ flex: 1.4 }}
              />
            </View>
          </ScrollView>
        </View>
      ) : (
        <View style={styles.cityModalWrap}>
          {/* 已选地点说明条 */}
          {selectedLocation ? (
            <View style={styles.selectedLocBar}>
              <PinSymbol size={14} color={colors.tint} />
              <Text style={styles.selectedLocText} numberOfLines={2}>
                {t('picker.currentSelected', { desc: placeName.describe(selectedLocation) })}
              </Text>
            </View>
          ) : null}

          {/* 顶部搜索框 */}
          <View style={styles.searchBox}>
            <SearchSymbol size={16} color={colors.secondaryLabel} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('picker.searchPlaceholder')}
              placeholderTextColor={colors.tertiaryLabel}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <CloseSymbol size={14} color={colors.secondaryLabel} />
              </Pressable>
            ) : null}
          </View>

          {/* 国内 | 海外 分段控件（非搜索时显示） */}
          {!trimmed ? (
            <View style={styles.scopeWrap}>
              <SegmentedControl
                size="sm"
                options={[
                  { value: 'cn', label: t('picker.scopeCn') },
                  { value: 'overseas', label: t('picker.scopeOverseas') },
                ]}
                value={scope}
                onChange={(next) => {
                  setScope(next);
                  if (next === 'cn') setSelectedCountryCode(null);
                }}
              />
            </View>
          ) : null}

          <View style={styles.cityDivider} />

          {/* 主体列表：搜索结果 / 国内两级 / 海外国家与城市 */}
          {trimmed ? (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              style={styles.citySearchList}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <View style={styles.emptySearch}>
                  <Text style={styles.emptySearchText}>
                    {t('picker.emptySearch', { query: trimmed })}
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const label = placeLabel(item);
                const active = selectedLocation?.name === label;
                const primaryName = placeName.place(item);
                const subParts = isChinese
                  ? [item.nameEn, formatLongitudeShort(item.longitude)].filter(Boolean)
                  : [formatLongitudeShort(item.longitude)];
                return (
                  <Pressable
                    onPress={() => handlePickPlace(item)}
                    style={({ pressed }) => [
                      styles.cityResultRow,
                      active && styles.cityResultRowActive,
                      pressed && { backgroundColor: colors.fill },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cityResultName, active && { color: colors.tint }]}>
                        {primaryName}
                      </Text>
                      <Text style={styles.cityResultCoord}>{subParts.join(' · ')}</Text>
                    </View>
                    {active ? <CheckSymbol size={16} color={colors.tint} /> : null}
                  </Pressable>
                );
              }}
            />
          ) : scope === 'cn' ? (
            <View style={styles.twoColCity}>
              <ScrollView style={styles.provCol} showsVerticalScrollIndicator={false}>
                {PROVINCES.map((prov) => {
                  const active = prov === selectedProvince;
                  return (
                    <Pressable
                      key={prov}
                      onPress={() => setSelectedProvince(prov)}
                      style={[styles.provItem, active && styles.provItemActive]}
                    >
                      <Text style={[styles.provText, active && styles.provTextActive]}>
                        {withContentLang(contentLang, () => provinceDisplayName(prov))}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView style={styles.cityCol} showsVerticalScrollIndicator={false}>
                {provincePlaces.map((place) => {
                  const label = placeLabel(place);
                  const active = selectedLocation?.name === label;
                  const primaryName = isChinese ? place.name : (place.nameEn ?? placeName.place(place));
                  return (
                    <Pressable
                      key={place.id}
                      onPress={() => handlePickPlace(place)}
                      style={({ pressed }) => [
                        styles.cityItem,
                        active && styles.cityItemActive,
                        pressed && { backgroundColor: colors.fill },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.cityName,
                            active && { color: colors.tint, fontWeight: '600' },
                          ]}
                        >
                          {primaryName}
                        </Text>
                        <Text style={styles.cityCoord}>
                          {formatLongitudeShort(place.longitude)}
                        </Text>
                      </View>
                      {active ? <CheckSymbol size={16} color={colors.tint} /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : activeCountry ? (
            <View style={styles.overseasWrap}>
              <Pressable
                onPress={() => setSelectedCountryCode(null)}
                style={({ pressed }) => [styles.subNavBar, pressed && { opacity: 0.7 }]}
              >
                <ChevronLeft size={15} color={colors.tint} />
                <Text style={styles.subNavText}>{t('picker.backCountryList')}</Text>
                <View style={styles.subNavCountryWrap}>
                  <Text style={styles.subNavCountry} numberOfLines={1}>
                    {t('picker.countryCitiesCount', {
                      country: withContentLang(contentLang, () => countryDisplayName(activeCountry)),
                      n: countryCities.length,
                    })}
                  </Text>
                </View>
              </Pressable>
              <FlatList
                data={countryCities}
                keyExtractor={(item) => item.id}
                style={styles.overseasList}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item, index }) => {
                  const label = placeLabel(item);
                  const active = selectedLocation?.name === label;
                  const primaryName = isChinese ? item.name : (item.nameEn ?? placeName.place(item));
                  const subParts = isChinese
                    ? [item.nameEn, formatLongitudeShort(item.longitude)].filter(Boolean)
                    : [formatLongitudeShort(item.longitude)];
                  return (
                    <Pressable
                      onPress={() => handlePickPlace(item)}
                      style={({ pressed }) => [
                        styles.cityResultRow,
                        active && styles.cityResultRowActive,
                        pressed && { backgroundColor: colors.fill },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.cityTitleInline}>
                          <Text style={[styles.cityResultName, active && { color: colors.tint }]}>
                            {primaryName}
                          </Text>
                          {index === 0 ? (
                            <View style={styles.capitalTag}>
                              <Text style={styles.capitalTagText}>{t('picker.capitalTag')}</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.cityResultCoord}>{subParts.join(' · ')}</Text>
                      </View>
                      {active ? <CheckSymbol size={16} color={colors.tint} /> : null}
                    </Pressable>
                  );
                }}
              />
            </View>
          ) : (
            <ScrollView
              style={styles.overseasList}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* 常用国家胶囊 */}
              <View style={styles.popularSection}>
                <Text style={styles.continentTitle}>{t('picker.popularCountries')}</Text>
                <View style={styles.popularWrap}>
                  {POPULAR_COUNTRIES.map((c) => (
                    <Pressable
                      key={c.code}
                      onPress={() => setSelectedCountryCode(c.code)}
                      style={({ pressed }) => [
                        styles.popularChip,
                        pressed && { backgroundColor: colors.tintSoft },
                      ]}
                    >
                      <Text style={styles.popularChipText}>
                        {withContentLang(contentLang, () => countryDisplayName(c))}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* 按洲分组 */}
              {CONTINENTS.map((cont) => {
                const list = countriesOfContinent(cont);
                const contKey = CONTINENT_KEYS[cont];
                const contName =
                  contKey && !isChinese && locale !== 'en'
                    ? t(contKey)
                    : withContentLang(contentLang, () => continentDisplayName(cont));
                return (
                  <View key={cont} style={styles.continentSection}>
                    <View style={styles.continentHeader}>
                      <Text style={styles.continentTitle}>
                        {t('picker.continentHeader', { name: contName, n: list.length })}
                      </Text>
                    </View>
                    {list.map((c) => {
                      const count = COUNTRY_CITY_COUNTS.get(c.code) ?? 0;
                      const primaryName = withContentLang(contentLang, () => countryDisplayName(c));
                      return (
                        <Pressable
                          key={c.code}
                          onPress={() => setSelectedCountryCode(c.code)}
                          style={({ pressed }) => [
                            styles.countryRow,
                            pressed && { backgroundColor: colors.fill },
                          ]}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={styles.countryName}>{primaryName}</Text>
                            {isChinese && c.nameEn ? (
                              <Text style={styles.countryEn} numberOfLines={1}>
                                {c.nameEn}
                              </Text>
                            ) : null}
                          </View>
                          <Text style={styles.countryCount}>
                            {t('picker.cityCountShort', { n: count })}
                          </Text>
                          <ChevronRight size={14} color={colors.tertiaryLabel} />
                        </Pressable>
                      );
                    })}
                  </View>
                );
              })}
            </ScrollView>
          )}

          {/* 底部操作条：手动填写经度时区 + 清空（不选按北京时间） */}
          <View style={styles.cityFooterBar}>
            <Pressable
              onPress={openCustomForm}
              style={({ pressed }) => [styles.customEntryBtn, pressed && { opacity: 0.72 }]}
            >
              <Text style={styles.customEntryText}>{t('picker.manualEntry')}</Text>
              <ChevronRight size={14} color={colors.tint} />
            </Pressable>

            <Pressable
              onPress={() => {
                onSelect(undefined);
                onClose();
              }}
              style={({ pressed }) => [
                styles.clearLocBtn,
                !selectedLocation && styles.clearLocBtnActive,
                pressed && { opacity: 0.72 },
              ]}
            >
              <Text
                style={[
                  styles.clearLocText,
                  !selectedLocation && { color: colors.tint, fontWeight: '600' },
                ]}
              >
                {t('picker.clearBeijing')}
              </Text>
              {!selectedLocation ? <CheckSymbol size={14} color={colors.tint} /> : null}
            </Pressable>
          </View>
        </View>
      )}
    </Sheet>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    pickerBody: {
      padding: space.lg,
      gap: space.md,
    },
    quickLabel: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    decadeRow: {
      gap: 8,
      paddingVertical: 2,
    },
    decadeChip: {
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    decadeChipActive: {
      backgroundColor: colors.tintSoft,
    },
    decadeText: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    decadeTextActive: {
      color: colors.tint,
      fontWeight: '600',
    },
    columnsRow: {
      flexDirection: 'row',
      height: 236,
      borderRadius: radius.card,
      backgroundColor: colors.background,
      overflow: 'hidden',
    },
    col: {
      flex: 1,
    },
    colHeader: {
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
      paddingVertical: 8,
      backgroundColor: colors.fillSecondary,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    colList: {
      flex: 1,
    },
    colDivider: {
      width: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    colItem: {
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
    },
    colItemSelected: {
      backgroundColor: colors.tintSoft,
    },
    colItemText: {
      fontSize: 15,
      color: colors.label,
    },
    colItemTextSelected: {
      fontFamily: Fonts.serif,
      fontSize: 16,
      fontWeight: '700',
      color: colors.tint,
    },
    leapHint: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    modalFooter: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    cityModalWrap: {
      flexShrink: 1,
      paddingTop: space.sm,
      gap: space.sm,
    },
    selectedLocBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginHorizontal: space.lg,
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: radius.input,
      backgroundColor: colors.tintSoft,
    },
    selectedLocText: {
      flex: 1,
      fontSize: 12.5,
      fontWeight: '500',
      color: colors.tint,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: space.lg,
      paddingHorizontal: 12,
      height: 40,
      borderRadius: radius.input,
      backgroundColor: colors.fill,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.label,
      paddingVertical: 0,
    },
    scopeWrap: {
      marginHorizontal: space.lg,
    },
    cityDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
    citySearchList: {
      height: 330,
      flexShrink: 1,
    },
    emptySearch: {
      padding: space.xxl,
      alignItems: 'center',
    },
    emptySearchText: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
      textAlign: 'center',
      lineHeight: 20,
    },
    cityResultRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingVertical: 11,
      gap: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    cityResultRowActive: {
      backgroundColor: colors.tintSoft,
    },
    cityTitleInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    capitalTag: {
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 6,
      paddingVertical: 1.5,
      borderRadius: 4,
    },
    capitalTagText: {
      fontSize: 10.5,
      fontWeight: '600',
      color: colors.tint,
    },
    cityResultName: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    cityResultCoord: {
      fontSize: 12,
      color: colors.secondaryLabel,
      marginTop: 2,
    },
    twoColCity: {
      flexDirection: 'row',
      height: 320,
      flexShrink: 1,
    },
    provCol: {
      width: 112,
      flexGrow: 0,
      backgroundColor: colors.background,
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: colors.separator,
    },
    provItem: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    provItemActive: {
      backgroundColor: colors.surfaceElevated,
      borderStartWidth: 3,
      borderStartColor: colors.tint,
    },
    provText: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    provTextActive: {
      color: colors.tint,
      fontWeight: '700',
    },
    cityCol: {
      flex: 1,
    },
    cityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    cityItemActive: {
      backgroundColor: colors.tintSoft,
    },
    cityName: {
      fontSize: 14.5,
      color: colors.label,
    },
    cityCoord: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
      marginTop: 1,
    },
    overseasWrap: {
      height: 330,
      flexShrink: 1,
    },
    overseasList: {
      height: 330,
      flexShrink: 1,
    },
    subNavBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: space.lg,
      paddingVertical: 10,
      backgroundColor: colors.fillSecondary,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    subNavText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.tint,
    },
    subNavCountryWrap: {
      flex: 1,
      alignItems: 'flex-end',
    },
    subNavCountry: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.label,
    },
    popularSection: {
      paddingHorizontal: space.lg,
      paddingTop: space.md,
      paddingBottom: space.md,
      gap: 8,
    },
    popularWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    popularChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: radius.pill,
      backgroundColor: colors.fill,
    },
    popularChipText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.label,
    },
    continentSection: {
      marginBottom: 4,
    },
    continentHeader: {
      paddingHorizontal: space.lg,
      paddingVertical: 7,
      backgroundColor: colors.fillSecondary,
    },
    continentTitle: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    countryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: space.lg,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    countryName: {
      fontSize: 14.5,
      fontWeight: '500',
      color: colors.label,
    },
    countryEn: {
      fontSize: 11.5,
      color: colors.secondaryLabel,
      marginTop: 1,
    },
    countryCount: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    cityFooterBar: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      paddingHorizontal: space.lg,
      paddingTop: 10,
      paddingBottom: 6,
      gap: 8,
    },
    customEntryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: radius.input,
      backgroundColor: colors.tintSoft,
    },
    customEntryText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.tint,
    },
    clearLocBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 9,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
    },
    clearLocBtnActive: {
      backgroundColor: colors.tintSoft,
    },
    clearLocText: {
      fontSize: 13,
      color: colors.secondaryLabel,
    },
    customWrap: {
      flexShrink: 1,
    },
    customScroll: {
      maxHeight: 420,
    },
    customScrollContent: {
      padding: space.lg,
      gap: space.md,
    },
    customField: {
      gap: 7,
    },
    customLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    customInput: {
      backgroundColor: colors.fill,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      height: 44,
      fontSize: 15,
      color: colors.label,
    },
    tzTrigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.fill,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      height: 44,
    },
    tzTriggerText: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.label,
    },
    tzTriggerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    tzTriggerHint: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    tzGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      padding: 8,
      borderRadius: radius.input,
      backgroundColor: colors.background,
    },
    tzChip: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceElevated,
    },
    tzChipActive: {
      backgroundColor: colors.tint,
    },
    tzChipText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.label,
    },
    tzChipTextActive: {
      color: colors.onTint,
      fontWeight: '700',
    },
    dstRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 11,
      borderRadius: radius.input,
      backgroundColor: colors.fillSecondary,
    },
    dstTitle: {
      fontSize: 14.5,
      fontWeight: '500',
      color: colors.label,
    },
    dstSub: {
      fontSize: 12,
      color: colors.secondaryLabel,
      lineHeight: 17,
    },
    customErrorBox: {
      backgroundColor: colors.dangerSoft,
      borderRadius: radius.input,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    customErrorText: {
      fontSize: 13,
      color: colors.danger,
      fontWeight: '500',
    },
  });
