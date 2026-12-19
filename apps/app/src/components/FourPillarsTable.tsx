import { ChevronDown, ChevronUp, Term } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import type { BaziChart, Gender } from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

/**
 * 苹果风四柱排盘表（支持深浅色 + 全术语可点解释 + 时辰不详三柱占位）：
 * - 宋体大字干支按五行着色，所有十神/天干/地支/藏干/十二长生/神煞均由 Term 包裹
 * - 只有 3 柱时仍画 4 列，时柱以「?」占位并可点击前往推算时辰
 * - 支持折叠/展开完整专业参数（藏干、纳音、星运、自坐、旬空、神煞）
 */
export function FourPillarsTable({
  pillars,
  gender,
  profileId,
  defaultExpanded = true,
}: {
  pillars: BaziChart['pillars'];
  gender: Gender;
  profileId?: string;
  defaultExpanded?: boolean;
}) {
  const { isCompact } = useResponsive();
  const { colors, wuXing } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const [expanded, setExpanded] = useState(defaultExpanded);

  const ganZhiSize = isCompact ? 30 : 35;
  const labelColWidth = isCompact ? (isChinese ? 50 : 58) : isChinese ? 60 : 68;
  const dayPillarRole = gender === 'male' ? t('pillars.dayMasterMale') : t('pillars.dayMasterFemale');
  const timeUnknown = pillars.length < 4;

  const openFuzzy = () => {
    if (profileId) {
      router.push({ pathname: '/fuzzy', params: { profileId } });
    } else {
      router.push('/fuzzy');
    }
  };

  return (
    <View style={styles.tableCard}>
      {/* 表头：年柱 / 月柱 / 日柱 / 时柱 */}
      <View style={[styles.row, styles.headerRow]}>
        <View style={[styles.labelCell, { width: labelColWidth }]}>
          <Term
            term="四柱"
            label={t('pillars.row.fourPillars')}
            category="术语"
            variant="plain"
            textStyle={styles.headerLabel}
          />
        </View>
        {pillars.map((p) => {
          const isDay = p.key === 'day';
          return (
            <View key={p.key} style={[styles.pillarCell, isDay && styles.dayColHeader]}>
              <Term
                term={p.label}
                label={f.termWith(p.label)}
                category="术语"
                variant="plain"
                textStyle={[
                  styles.pillarTitle,
                  !isChinese && styles.pillarTitleEn,
                  isDay && styles.dayTitle,
                ]}
              />
            </View>
          );
        })}
        {timeUnknown ? (
          <View style={styles.pillarCell}>
            <Term
              term="时柱"
              label={f.termWith('时柱')}
              category="术语"
              variant="plain"
              textStyle={[
                styles.pillarTitle,
                !isChinese && styles.pillarTitleEn,
                { color: colors.tertiaryLabel },
              ]}
            />
          </View>
        ) : null}
      </View>

      {/* 1. 十神 */}
      <View style={styles.row}>
        <View style={[styles.labelCell, { width: labelColWidth }]}>
          <Term
            term="十神"
            label={t('pillars.row.shiShen')}
            category="十神"
            variant="underline"
            textStyle={styles.rowLabel}
          />
        </View>
        {pillars.map((p) => {
          const isDay = p.key === 'day';
          return (
            <View key={p.key} style={[styles.pillarCell, isDay && styles.dayColBg]}>
              {isDay ? (
                <Term
                  term="日主"
                  category="十神"
                  label={dayPillarRole}
                  variant="plain"
                  style={styles.dayMasterTag}
                  textStyle={styles.dayMasterTagText}
                />
              ) : (
                <Term
                  term={p.ganShiShen}
                  label={f.termWith(p.ganShiShen)}
                  category="十神"
                  variant="underline"
                  textStyle={[styles.shiShenText, !isChinese && styles.shiShenTextEn]}
                />
              )}
            </View>
          );
        })}
        {timeUnknown ? (
          <View style={styles.pillarCell}>
            <Text style={styles.emptyDash}>—</Text>
          </View>
        ) : null}
      </View>

      {/* 2. 天干（宋体大字 + 五行色） */}
      <View style={[styles.row, styles.ganZhiRow]}>
        <View style={[styles.labelCell, { width: labelColWidth }]}>
          <Term
            term="天干"
            label={t('pillars.row.tianGan')}
            category="术语"
            variant="underline"
            textStyle={styles.rowLabel}
          />
        </View>
        {pillars.map((p) => {
          const isDay = p.key === 'day';
          const color = wuXing[p.ganWuXing].color;
          const pinyin = f.term(p.gan);
          const wxLabel = isChinese
            ? `${p.ganYinYang}${p.ganWuXing}`
            : `${f.term(p.ganYinYang) ?? p.ganYinYang} ${f.term(p.ganWuXing) ?? p.ganWuXing}`;
          return (
            <View
              key={p.key}
              style={[styles.pillarCell, styles.ganZhiCell, isDay && styles.dayColBg]}
            >
              <Term
                term={p.gan}
                category="天干"
                variant="plain"
                textStyle={[styles.ganZhiChar, { fontSize: ganZhiSize, color }]}
              />
              {pinyin ? <Text style={styles.pinyinMini}>{pinyin}</Text> : null}
              <Text
                style={[styles.wxMini, wxLabel.length > 9 && styles.wxMiniLong, { color }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {wxLabel}
              </Text>
            </View>
          );
        })}
        {timeUnknown ? (
          <Pressable
            onPress={openFuzzy}
            accessibilityLabel={t('pillars.a11yUnknown')}
            style={({ pressed }) => [
              styles.pillarCell,
              styles.ganZhiCell,
              styles.unknownCell,
              pressed && { backgroundColor: colors.fill },
            ]}
          >
            <Text
              style={[
                styles.ganZhiChar,
                { fontSize: ganZhiSize, color: colors.tertiaryLabel },
              ]}
            >
              ?
            </Text>
            <Text style={styles.unknownSub} numberOfLines={2}>
              {t('common.timeUnknown')}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* 3. 地支（宋体大字 + 五行色） */}
      <View style={[styles.row, styles.ganZhiRow]}>
        <View style={[styles.labelCell, { width: labelColWidth }]}>
          <Term
            term="地支"
            label={t('pillars.row.diZhi')}
            category="术语"
            variant="underline"
            textStyle={styles.rowLabel}
          />
        </View>
        {pillars.map((p) => {
          const isDay = p.key === 'day';
          const color = wuXing[p.zhiWuXing].color;
          const pinyin = f.term(p.zhi);
          const wxLabel = isChinese
            ? `${p.zhiYinYang}${p.zhiWuXing}`
            : `${f.term(p.zhiYinYang) ?? p.zhiYinYang} ${f.term(p.zhiWuXing) ?? p.zhiWuXing}`;
          return (
            <View
              key={p.key}
              style={[styles.pillarCell, styles.ganZhiCell, isDay && styles.dayColBg]}
            >
              <Term
                term={p.zhi}
                category="地支"
                variant="plain"
                textStyle={[styles.ganZhiChar, { fontSize: ganZhiSize, color }]}
              />
              {pinyin ? <Text style={styles.pinyinMini}>{pinyin}</Text> : null}
              <Text
                style={[styles.wxMini, wxLabel.length > 9 && styles.wxMiniLong, { color }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {wxLabel}
              </Text>
            </View>
          );
        })}
        {timeUnknown ? (
          <Pressable
            onPress={openFuzzy}
            accessibilityLabel={t('pillars.a11yGuess')}
            style={({ pressed }) => [
              styles.pillarCell,
              styles.ganZhiCell,
              styles.unknownCell,
              pressed && { backgroundColor: colors.fill },
            ]}
          >
            <Text
              style={[
                styles.ganZhiChar,
                { fontSize: ganZhiSize, color: colors.tertiaryLabel },
              ]}
            >
              ?
            </Text>
            <Text style={[styles.unknownSub, { color: colors.tint }]} numberOfLines={2}>
              {t('nav.fuzzy')}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* 可折叠的详细专业参数行 */}
      {expanded ? (
        <>
          {/* 4. 藏干 */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="藏干"
                label={t('pillars.row.hiddenGan')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => {
              const isDay = p.key === 'day';
              return (
                <View
                  key={p.key}
                  style={[styles.pillarCell, styles.hiddenCol, isDay && styles.dayColBg]}
                >
                  {p.hiddenGans.map((h) => (
                    <View
                      key={h.gan}
                      style={[styles.hiddenItem, !isChinese && styles.hiddenItemEn]}
                    >
                      <Term
                        term={h.gan}
                        label={f.termWith(h.gan)}
                        category="天干"
                        variant="plain"
                        textStyle={[
                          styles.hiddenGan,
                          !isChinese && styles.hiddenGanEn,
                          { color: wuXing[h.wuXing].color },
                        ]}
                      />
                      <Term
                        term={h.shiShen}
                        label={f.termWith(h.shiShen)}
                        category="十神"
                        variant="underline"
                        textStyle={[styles.hiddenShiShen, !isChinese && styles.hiddenShiShenEn]}
                        numberOfLines={isChinese ? 1 : undefined}
                      />
                    </View>
                  ))}
                </View>
              );
            })}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>

          {/* 5. 纳音 */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="纳音"
                label={t('pillars.row.naYin')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => (
              <View key={p.key} style={[styles.pillarCell, p.key === 'day' && styles.dayColBg]}>
                <Text style={[styles.metaText, !isChinese && styles.metaTextEn]}>
                  {f.termWith(p.naYin)}
                </Text>
              </View>
            ))}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>

          {/* 6. 星运（日主在该地支的十二长生） */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="星运"
                label={t('pillars.row.starLuck')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => (
              <View key={p.key} style={[styles.pillarCell, p.key === 'day' && styles.dayColBg]}>
                <Term
                  term={p.diShi}
                  label={f.termWith(p.diShi)}
                  category="十二长生"
                  variant="underline"
                  textStyle={[styles.metaText, !isChinese && styles.metaTextEn]}
                />
              </View>
            ))}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>

          {/* 7. 自坐 */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="自坐"
                label={t('pillars.row.selfSit')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => (
              <View key={p.key} style={[styles.pillarCell, p.key === 'day' && styles.dayColBg]}>
                <Term
                  term={p.ziZuo}
                  label={f.termWith(p.ziZuo)}
                  category="十二长生"
                  variant="underline"
                  textStyle={[styles.metaText, !isChinese && styles.metaTextEn]}
                />
              </View>
            ))}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>

          {/* 8. 旬空 */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="旬空"
                label={t('pillars.row.xunKong')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => (
              <View key={p.key} style={[styles.pillarCell, p.key === 'day' && styles.dayColBg]}>
                <Text style={[styles.metaText, !isChinese && styles.metaTextEn]}>
                  {f.termWith(p.xunKong)}
                </Text>
              </View>
            ))}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>

          {/* 9. 神煞 */}
          <View style={styles.row}>
            <View style={[styles.labelCell, { width: labelColWidth }]}>
              <Term
                term="神煞"
                label={t('pillars.row.shenSha')}
                category="术语"
                variant="underline"
                textStyle={styles.rowLabel}
              />
            </View>
            {pillars.map((p) => (
              <View
                key={p.key}
                style={[styles.pillarCell, styles.shenShaCol, p.key === 'day' && styles.dayColBg]}
              >
                {p.shenSha.length === 0 ? (
                  <Text style={styles.emptyDash}>—</Text>
                ) : (
                  p.shenSha.map((name) => (
                    <Term
                      key={name}
                      term={name}
                      label={f.termWith(name)}
                      category="神煞"
                      variant="chip"
                      style={styles.shenShaChip}
                      textStyle={[styles.shenShaText, !isChinese && styles.shenShaTextEn]}
                      numberOfLines={isChinese ? 1 : 2}
                    />
                  ))
                )}
              </View>
            ))}
            {timeUnknown ? (
              <View style={styles.pillarCell}>
                <Text style={styles.emptyDash}>—</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : null}

      {/* 底部展开/收起切换条 */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={({ pressed }) => [
          styles.toggleBar,
          pressed && { backgroundColor: colors.fill },
        ]}
      >
        <Text style={styles.toggleText}>
          {expanded ? t('pillars.collapse') : t('pillars.expand')}
        </Text>
        {expanded ? (
          <ChevronUp size={14} color={colors.secondaryLabel} />
        ) : (
          <ChevronDown size={14} color={colors.secondaryLabel} />
        )}
      </Pressable>
    </View>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    tableCard: {
      backgroundColor: colors.surface,
      borderRadius: radius.card,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    headerRow: {
      backgroundColor: colors.fillSecondary,
    },
    labelCell: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      backgroundColor: colors.fillSecondary,
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: colors.separator,
    },
    headerLabel: {
      fontSize: 11.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    rowLabel: {
      fontSize: 11,
      fontWeight: '500',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    pillarCell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 3,
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: colors.separator,
    },
    pinyinMini: {
      fontSize: 10.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
    dayColHeader: {
      backgroundColor: colors.tintSoft,
    },
    dayColBg: {
      backgroundColor: colors.tintSoft,
      opacity: 0.98,
    },
    pillarTitle: {
      fontSize: 13.5,
      fontWeight: '600',
      color: colors.label,
      textAlign: 'center',
    },
    pillarTitleEn: {
      fontSize: 11.5,
    },
    dayTitle: {
      color: colors.tint,
      fontWeight: '700',
    },
    dayMasterTag: {
      backgroundColor: colors.tint,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 4,
    },
    dayMasterTagText: {
      fontFamily: Fonts.serif,
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.onTint,
    },
    shiShenText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.label,
      textAlign: 'center',
    },
    shiShenTextEn: {
      fontSize: 11,
      lineHeight: 14,
    },
    ganZhiRow: {
      minHeight: 74,
    },
    ganZhiCell: {
      paddingVertical: 8,
      gap: 2,
    },
    ganZhiChar: {
      fontFamily: Fonts.serif,
      fontWeight: '700',
      lineHeight: 40,
    },
    wxMini: {
      fontSize: 11,
      fontWeight: '600',
      opacity: 0.88,
    },
    // 外文较长的「阴阳 + 五行」（Yang Madera、Инь Металл）：网页端不支持 adjustsFontSizeToFit，直接小一号
    wxMiniLong: {
      fontSize: 9.5,
    },
    unknownCell: {
      backgroundColor: colors.fillSecondary,
    },
    unknownSub: {
      fontSize: 10.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
      textAlign: 'center',
    },
    hiddenCol: {
      gap: 4,
      paddingVertical: 9,
    },
    hiddenItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    hiddenItemEn: {
      flexDirection: 'column',
      gap: 1,
    },
    hiddenGan: {
      fontFamily: Fonts.serif,
      fontSize: 13.5,
      fontWeight: '700',
    },
    hiddenGanEn: {
      fontFamily: Fonts.sans,
      fontSize: 11.5,
      textAlign: 'center',
    },
    hiddenShiShen: {
      fontSize: 11,
      color: colors.secondaryLabel,
    },
    hiddenShiShenEn: {
      fontSize: 9.5,
      lineHeight: 12,
      textAlign: 'center',
    },
    metaText: {
      fontSize: 12.5,
      color: colors.label,
      textAlign: 'center',
    },
    metaTextEn: {
      fontSize: 11,
      lineHeight: 14,
    },
    shenShaCol: {
      gap: 4,
      paddingVertical: 9,
      paddingHorizontal: 3,
    },
    shenShaChip: {
      maxWidth: '100%',
      alignSelf: 'center',
      paddingHorizontal: 5,
      paddingVertical: 2,
      borderRadius: 5,
    },
    shenShaText: {
      fontSize: 10.5,
      fontWeight: '600',
      textAlign: 'center',
    },
    shenShaTextEn: {
      fontSize: 9.5,
      lineHeight: 12,
    },
    emptyDash: {
      fontSize: 12,
      color: colors.tertiaryLabel,
    },
    toggleBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingVertical: 11,
      backgroundColor: colors.surface,
    },
    toggleText: {
      fontSize: 12.5,
      fontWeight: '500',
      color: colors.secondaryLabel,
    },
  });
