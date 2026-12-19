import {
  Button,
  Card,
  CheckSymbol,
  CopySymbol,
  LevelSeal,
  RefreshSymbol,
  SlidersIcon,
  SparklesIcon,
} from '@/components/ui';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useAiProviders, useAiStatus, type AiTextResult } from '@/lib/ai';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AiProgressPanel } from './AiProgress';
import { MarkdownView } from './MarkdownView';

/** 通用 AI 详批 / AI 解签卡片（苹果风 + 支持深浅色） */
export function AiReadingCard({
  result,
  title,
  subtitle,
  actionLabel,
  estimateText,
}: {
  result: AiTextResult;
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  /** @deprecated 进度面板自带阶段文案 */
  thinkingText?: string;
  estimateText?: string;
}) {
  const { colors, iconColors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const f = useFormat();
  const aiStatus = useAiStatus();
  const providers = useAiProviders();
  const [copied, setCopied] = useState(false);

  const resolvedTitle = title ?? t('ai.card.defaultTitle');
  const resolvedSubtitle = subtitle ?? t('ai.card.defaultSubtitle');
  const resolvedAction = actionLabel ?? t('ai.card.defaultAction');
  const resolvedEstimate = estimateText ?? t('ai.card.defaultEstimate');

  const handleCopy = async () => {
    if (!result.text) return;
    await Clipboard.setStringAsync(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const needsConfigError =
    result.errorKind === 'config' ||
    result.errorKind === 'auth' ||
    result.errorKind === 'model';

  const recordProviderName = result.record?.providerId
    ? (providers.find((p) => p.id === result.record?.providerId)?.name ?? result.record.providerId)
    : (aiStatus.provider?.name ?? '');
  const recordModel = result.record?.model || aiStatus.model || '';
  const recordTime = (() => {
    const ts = result.record?.createdAt;
    if (!ts) return '';
    const d = new Date(ts);
    return `${f.monthDay(d.getMonth() + 1, d.getDate())} ${f.time(d.getHours(), d.getMinutes())}`;
  })();

  return (
    <Card
      category={resolvedTitle}
      categoryColor={iconColors.purple}
      categoryIcon={<SparklesIcon size={15} color={iconColors.purple} />}
      headerRight={
        <LevelSeal
          text={t('ai.xuanji')}
          tone="tint"
          variant={result.status === 'done' ? 'solid' : 'outline'}
          size="xs"
        />
      }
    >
      <Text style={styles.subtitle}>{resolvedSubtitle}</Text>

      {/* 1. 未配置 AI 且无缓存结果 */}
      {!aiStatus.configured && result.status === 'idle' ? (
        <View style={styles.guideBox}>
          <View style={styles.guideIconCircle}>
            <SparklesIcon size={22} color={colors.tint} />
          </View>
          <Text style={styles.guideTitle}>{t('ai.card.guideTitle')}</Text>
          <Text style={styles.guideDesc}>{t('ai.card.guideDesc')}</Text>
          <Button
            title={t('ai.card.guideBtn')}
            variant="filled"
            size="medium"
            icon={<SlidersIcon size={15} color={colors.onTint} />}
            onPress={() => router.push('/ai-settings')}
            style={{ marginTop: 4 }}
          />
        </View>
      ) : null}

      {/* 2. 已配置，尚未生成 */}
      {aiStatus.configured && result.status === 'idle' ? (
        <View style={styles.idleBox}>
          <Button
            title={resolvedAction}
            variant="filled"
            size="large"
            haptic
            icon={<SparklesIcon size={17} color={colors.onTint} />}
            onPress={result.start}
            style={{ width: '100%' }}
          />
          <View style={styles.idleMetaRow}>
            <View style={styles.providerPill}>
              <View style={styles.providerDot} />
              <Text style={styles.providerText}>
                {aiStatus.provider?.name} · {aiStatus.model}
              </Text>
            </View>
            <Text style={styles.estimateText}>{resolvedEstimate}</Text>
          </View>
        </View>
      ) : null}

      {/* 3. 生成中 */}
      {result.busy && result.progress ? (
        <View style={styles.streamBox}>
          <AiProgressPanel progress={result.progress} onStop={result.stop} />
          {result.text ? <MarkdownView content={result.text} streaming /> : null}
        </View>
      ) : null}

      {/* 4. 生成完成 */}
      {result.status === 'done' ? (
        <View style={styles.doneBox}>
          <MarkdownView content={result.text} />
          <View style={styles.doneDivider} />
          <View style={styles.doneFooter}>
            <Text style={styles.metaFooterText} numberOfLines={1}>
              {[recordProviderName, recordModel, recordTime].filter(Boolean).join(' · ')}
            </Text>
            <View style={styles.doneActions}>
              <Pressable
                onPress={handleCopy}
                style={({ pressed }) => [styles.actionChip, pressed && { opacity: 0.7 }]}
              >
                {copied ? (
                  <CheckSymbol size={13} color={colors.good} />
                ) : (
                  <CopySymbol size={13} color={colors.secondaryLabel} />
                )}
                <Text style={[styles.actionChipText, copied && { color: colors.good }]}>
                  {copied ? t('common.copied') : t('common.copyAll')}
                </Text>
              </Pressable>
              <Pressable
                onPress={result.regenerate}
                style={({ pressed }) => [styles.actionChip, pressed && { opacity: 0.7 }]}
              >
                <RefreshSymbol size={13} color={colors.tint} />
                <Text style={[styles.actionChipText, { color: colors.tint }]}>
                  {t('common.regenerate')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {/* 5. 停止或出错 */}
      {result.status === 'stopped' || result.status === 'error' ? (
        <View style={styles.errorWrap}>
          {result.text ? (
            <View style={styles.partialBox}>
              <MarkdownView content={result.text} />
            </View>
          ) : null}

          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              {result.error ||
                (result.status === 'stopped'
                  ? t('ai.card.stoppedFallback')
                  : t('ai.card.errorFallback'))}
            </Text>
            <View style={styles.errorActions}>
              {needsConfigError ? (
                <Button
                  title={t('common.goSettings')}
                  variant="filled"
                  size="small"
                  onPress={() => router.push('/ai-settings')}
                />
              ) : null}
              <Button
                title={t('common.retry')}
                variant={needsConfigError ? 'gray' : 'filled'}
                size="small"
                onPress={result.regenerate}
              />
            </View>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

const makeStyles = ({ colors, iconColors, radius, space }: AppTheme) =>
  StyleSheet.create({
    subtitle: {
      fontSize: 13,
      color: colors.secondaryLabel,
      marginBottom: 14,
      marginTop: -4,
    },
    guideBox: {
      alignItems: 'center',
      backgroundColor: colors.fillSecondary,
      borderRadius: radius.card,
      padding: space.xl,
      gap: 8,
    },
    guideIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.tintSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 2,
    },
    guideTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.label,
    },
    guideDesc: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.secondaryLabel,
      textAlign: 'center',
      maxWidth: 360,
    },
    idleBox: {
      gap: 10,
      alignItems: 'center',
    },
    idleMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    providerPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.fill,
      paddingHorizontal: 9,
      paddingVertical: 3.5,
      borderRadius: radius.pill,
    },
    providerDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: iconColors.green,
    },
    providerText: {
      fontSize: 12,
      color: colors.secondaryLabel,
      fontWeight: '500',
    },
    estimateText: {
      fontSize: 12,
      color: colors.secondaryLabel,
    },
    streamBox: {
      gap: space.md,
    },
    doneBox: {
      gap: 4,
    },
    doneDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginTop: space.md,
      marginBottom: space.sm,
    },
    doneFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
    },
    metaFooterText: {
      fontSize: 12,
      color: colors.secondaryLabel,
      flexShrink: 1,
    },
    doneActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    actionChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.sm,
      backgroundColor: colors.fill,
    },
    actionChipText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: colors.secondaryLabel,
    },
    errorWrap: {
      gap: space.md,
    },
    partialBox: {
      opacity: 0.9,
    },
    errorBanner: {
      backgroundColor: colors.badSoft,
      borderRadius: radius.input,
      padding: space.md,
      gap: 10,
    },
    errorText: {
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.bad,
    },
    errorActions: {
      flexDirection: 'row',
      gap: 8,
    },
  });
