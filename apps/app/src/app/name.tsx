import { ScoreRing } from '@/components/Charts';
import { PageScrollView } from '@/components/InkUI';
import {
  Card,
  ChevronRight,
  CloseSymbol,
  LevelSeal,
  NamePenIcon,
  ProfileAvatarSeal,
  ProfilePickerSheet,
  Term,
} from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import {
  useNameAnalysis,
  useProfiles,
  useSelfProfile,
  type NameLuck,
} from '@/lib/bazi';
import { useFormat, useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

export default function NameTestScreen() {
  const { colors, iconColors, luck, wuXing, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const { isChinese } = useLocale();
  const profiles = useProfiles();
  const selfProfile = useSelfProfile();

  const [fullName, setFullName] = useState<string>(() => selfProfile?.input.name?.trim() || '');
  const [profileId, setProfileId] = useState<string | null>(() => selfProfile?.id ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const selectedProfile = profiles.find((p) => p.id === profileId) ?? null;
  const analysis = useNameAnalysis(fullName, profileId ?? undefined);

  const nameLuckColor = (l: NameLuck) => {
    if (l === '大吉') return colors.tint;
    if (l === '吉') return colors.good;
    if (l === '半吉') return colors.neutral;
    return colors.bad;
  };

  const nameLuckSoft = (l: NameLuck) => {
    if (l === '大吉') return colors.tintSoft;
    if (l === '吉') return colors.goodSoft;
    if (l === '半吉') return colors.neutralSoft;
    return colors.badSoft;
  };

  const ringColor =
    analysis?.status === 'ok'
      ? analysis.result.score >= 80
        ? colors.tint
        : analysis.result.score >= 65
          ? colors.good
          : analysis.result.score >= 50
            ? colors.neutral
            : colors.bad
      : colors.tint;

  const ringLevel =
    analysis?.status === 'ok'
      ? analysis.result.score >= 85
        ? '大吉'
        : analysis.result.score >= 70
          ? '吉'
          : analysis.result.score >= 55
            ? '平'
            : t('name.levelCaution')
      : undefined;

  return (
    <>
      <PageScrollView>
        {/* 输入与关联档案卡 */}
        <Card
          category={t('name.inputCat')}
          categoryColor={colors.tint}
          categoryIcon={<NamePenIcon size={15} color={colors.tint} />}
        >
          <View style={styles.inputRow}>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder={t('name.inputPlaceholder')}
              placeholderTextColor={colors.tertiaryLabel}
              style={styles.input}
              maxLength={8}
              returnKeyType="done"
            />
            {fullName.length > 0 ? (
              <Pressable
                onPress={() => setFullName('')}
                hitSlop={8}
                accessibilityLabel={t('name.clearA11y')}
                style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.65 }]}
              >
                <CloseSymbol size={14} color={colors.secondaryLabel} />
              </Pressable>
            ) : null}
          </View>

          {profiles.length > 0 ? (
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [styles.profileLinkRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.profileLinkLabel}>{t('name.linkProfileLabel')}</Text>
              <View style={styles.profileLinkRight}>
                {selectedProfile ? (
                  <>
                    <ProfileAvatarSeal name={selectedProfile.input.name} size={22} />
                    <Text style={styles.profileLinkVal} numberOfLines={1}>
                      {selectedProfile.input.name?.trim() || t('common.unnamed')}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.profileLinkEmpty}>{t('name.unlinked')}</Text>
                )}
                <ChevronRight size={14} color={colors.tertiaryLabel} />
              </View>
            </Pressable>
          ) : null}
        </Card>

        {/* 未输入引导 */}
        {!analysis ? (
          <Card>
            <View style={styles.idleBox}>
              <Text style={[type.headline, { color: colors.label }]}>{t('name.idleTitle')}</Text>
              <Text style={[type.subheadline, { color: colors.secondaryLabel, textAlign: 'center', lineHeight: 21 }]}>
                {t('name.idleDesc')}
              </Text>
              <View style={styles.sampleRow}>
                {['林清远', '欧阳明月', '苏知夏'].map((sample) => (
                  <Pressable
                    key={sample}
                    onPress={() => setFullName(sample)}
                    style={({ pressed }) => [styles.sampleChip, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.sampleChipText}>{t('name.trySample', { sample })}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>
        ) : analysis.status === 'error' ? (
          <Card>
            <View style={styles.errorBox}>
              <LevelSeal text={t('name.tipSeal')} tone="bad" variant="soft" size="sm" />
              <Text style={[type.subheadline, { color: colors.label, flex: 1 }]}>
                {analysis.message}
              </Text>
            </View>
          </Card>
        ) : (
          <>
            {/* 未收录笔画警告 */}
            {analysis.result.unknownChars.length > 0 ? (
              <View style={styles.warnBanner}>
                <LevelSeal text={t('name.warnSeal')} color={colors.warning} variant="soft" size="xs" />
                <Text style={styles.warnText}>
                  {t('name.unknownCharsWarn', {
                    chars: analysis.result.unknownChars.join(isChinese ? '、' : ', '),
                  })}
                </Text>
              </View>
            ) : null}

            {/* 总分大卡 */}
            <Card large category={t('name.scoreCat')} categoryColor={ringColor}>
              <View style={styles.heroRow}>
                <ScoreRing
                  score={analysis.result.score}
                  level={ringLevel}
                  accentColor={ringColor}
                  size={108}
                  caption={t('name.scoreCaption')}
                />
                <View style={styles.heroRight}>
                  <Text style={[type.callout, styles.summaryText]}>
                    {analysis.result.summary}
                  </Text>
                </View>
              </View>
            </Card>

            {/* 拆字康熙笔画 */}
            <Card category={t('name.strokesCat')} categoryColor={iconColors.indigo}>
              <View style={styles.charsRow}>
                {[
                  ...analysis.result.surname.map((c) => ({ ...c, part: t('name.surnameTag') })),
                  ...analysis.result.given.map((c) => ({ ...c, part: t('name.givenTag') })),
                ].map((item, idx) => (
                  <View key={`${item.char}-${idx}`} style={styles.charBox}>
                    <Text style={styles.charPartTag}>{item.part}</Text>
                    <Text style={styles.charMain}>{item.char}</Text>
                    <Text style={styles.charTrad}>
                      {item.traditional !== item.char
                        ? t('name.tradPrefix', { char: item.traditional })
                        : t('name.sameForm')}
                    </Text>
                    <View style={styles.strokePill}>
                      <Text style={styles.strokeText}>
                        {t('name.strokesUnit', { n: item.strokes })}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            {/* 五格五张卡 */}
            <View style={styles.wuGeSection}>
              <Text style={[type.footnote, styles.sectionTitle]}>{t('name.wuGeSection')}</Text>
              <View style={styles.wuGeGrid}>
                {analysis.result.wuGe.map((g) => {
                  const wt = wuXing[g.wuXing];
                  const lc = nameLuckColor(g.luck);
                  const ls = nameLuckSoft(g.luck);
                  return (
                    <Card key={g.key} style={styles.wuGeCard}>
                      <View style={styles.wuGeTop}>
                        <View style={styles.wuGeLeft}>
                          <Text style={styles.wuGeTitle}>{f.termWith(g.title)}</Text>
                          <View style={[styles.wxPill, { backgroundColor: wt.soft }]}>
                            <Text style={[styles.wxPillText, { color: wt.color }]}>
                              {f.termWith(g.wuXing)}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.wuGeRight}>
                          <Text style={styles.wuGeNum}>{g.number}</Text>
                          <View style={[styles.luckPill, { backgroundColor: ls }]}>
                            <Text style={[styles.luckPillText, { color: lc }]}>
                              {f.termWith(g.luck)}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.wuGeRole}>{g.role}</Text>
                      <Text style={styles.wuGeMeaning}>{g.meaning}</Text>
                    </Card>
                  );
                })}
              </View>
            </View>

            {/* 三才配置 */}
            <Card
              category={t('name.sanCaiCat')}
              categoryColor={nameLuckColor(analysis.result.sanCai.luck)}
              headerRight={
                <LevelSeal
                  text={f.termWith(analysis.result.sanCai.luck)}
                  color={nameLuckColor(analysis.result.sanCai.luck)}
                  variant="soft"
                  size="xs"
                />
              }
            >
              <Text style={styles.sanCaiConfig}>
                {isChinese
                  ? analysis.result.sanCai.config
                  : Array.from(analysis.result.sanCai.config)
                      .map((ch) => f.termWith(ch))
                      .join('-')}
              </Text>
              <Text style={[type.reading, { color: colors.label }]}>
                {analysis.result.sanCai.text}
              </Text>
            </Card>

            {/* 八字配合 */}
            {analysis.result.baZi ? (
              <Card
                category={t('name.baziMatchCat')}
                categoryColor={luck[analysis.result.baZi.match].color}
                headerRight={
                  <LevelSeal
                    text={f.termWith(luck[analysis.result.baZi.match].label)}
                    color={luck[analysis.result.baZi.match].color}
                    size="xs"
                  />
                }
              >
                <View style={styles.baziYongRow}>
                  <Text style={styles.baziYongLabel}>{t('name.yongShenLabel')}</Text>
                  <View style={styles.baziYongPills}>
                    {analysis.result.baZi.yongShen.map((w) => (
                      <Term
                        key={w}
                        term={w}
                        label={f.termWith(w)}
                        category="五行"
                        variant="plain"
                        style={[styles.wxChip, { backgroundColor: wuXing[w].soft }]}
                        textStyle={[styles.wxChipText, { color: wuXing[w].color }]}
                      />
                    ))}
                  </View>
                </View>
                <Text style={[type.reading, { color: colors.label }]}>
                  {analysis.result.baZi.text}
                </Text>
              </Card>
            ) : null}
          </>
        )}
      </PageScrollView>

      <ProfilePickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title={t('name.linkSheetTitle')}
        subtitle={t('name.linkSheetSub')}
        profiles={profiles}
        selfId={selfProfile?.id}
        selectedId={profileId}
        noneOption={{ label: t('name.linkNoneLabel'), subtitle: t('name.linkNoneSub') }}
        onSelect={(id) => {
          setProfileId(id);
          if (id && !fullName.trim()) {
            const p = profiles.find((x) => x.id === id);
            if (p?.input.name?.trim()) setFullName(p.input.name.trim());
          }
        }}
      />
    </>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.fill,
      borderRadius: radius.input,
      paddingHorizontal: 14,
      minHeight: 46,
      gap: 8,
    },
    input: {
      flex: 1,
      fontSize: 17,
      fontWeight: '600',
      color: colors.label,
      paddingVertical: 10,
    },
    clearBtn: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileLinkRow: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.separator,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    profileLinkLabel: {
      fontSize: 13.5,
      color: colors.secondaryLabel,
    },
    profileLinkRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    profileLinkVal: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.label,
      maxWidth: 120,
    },
    profileLinkEmpty: {
      fontSize: 13.5,
      color: colors.tertiaryLabel,
    },
    idleBox: {
      alignItems: 'center',
      paddingVertical: 18,
      gap: 10,
    },
    sampleRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 8,
      marginTop: 4,
    },
    sampleChip: {
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    sampleChipText: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.tint,
    },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 6,
    },
    warnBanner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      backgroundColor: colors.warningSoft,
      borderRadius: radius.card,
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    warnText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 19,
      color: colors.label,
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    heroRight: {
      flex: 1,
    },
    summaryText: {
      color: colors.label,
      lineHeight: 24,
    },
    charsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    charBox: {
      flex: 1,
      minWidth: 74,
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.card,
      paddingVertical: 12,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 4,
    },
    charPartTag: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    charMain: {
      fontFamily: Fonts.serif,
      fontSize: 28,
      fontWeight: '700',
      color: colors.label,
    },
    charTrad: {
      fontSize: 11,
      color: colors.secondaryLabel,
    },
    strokePill: {
      marginTop: 2,
      backgroundColor: colors.tintSoft,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.pill,
    },
    strokeText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: colors.tint,
    },
    wuGeSection: {
      gap: 8,
    },
    sectionTitle: {
      color: colors.secondaryLabel,
      fontWeight: '500',
      paddingHorizontal: 16,
    },
    wuGeGrid: {
      gap: 10,
    },
    wuGeCard: {
      gap: 6,
    },
    wuGeTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    wuGeLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    wuGeTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.label,
    },
    wxPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    wxPillText: {
      fontFamily: Fonts.serif,
      fontSize: 12.5,
      fontWeight: '700',
    },
    wuGeRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    wuGeNum: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.label,
    },
    luckPill: {
      paddingHorizontal: 8,
      paddingVertical: 2.5,
      borderRadius: 6,
    },
    luckPillText: {
      fontSize: 12,
      fontWeight: '700',
    },
    wuGeRole: {
      fontSize: 12.5,
      color: colors.secondaryLabel,
    },
    wuGeMeaning: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.label,
    },
    sanCaiConfig: {
      fontFamily: Fonts.serif,
      fontSize: 20,
      fontWeight: '700',
      color: colors.label,
      marginBottom: 8,
    },
    baziYongRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    baziYongLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    baziYongPills: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    wxChip: {
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: radius.pill,
    },
    wxChipText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
  });
