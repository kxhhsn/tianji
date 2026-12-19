import { CheckSymbol, StopSymbol } from '@/components/ui';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import type { AiProgress, AiStage } from '@/lib/ai';
import { useT, type TFunction } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

/** 每秒刷新一次的「已用时」 */
function useElapsedSeconds(startedAt: number | undefined): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
}

const STAGE_ORDER: AiStage[] = ['connecting', 'thinking', 'writing'];

function stageTitle(stage: AiStage, t: TFunction): string {
  if (stage === 'connecting') return t('ai.stage.connecting');
  if (stage === 'thinking') return t('ai.stage.thinking');
  return t('ai.stage.writing');
}

function stageActiveText(stage: AiStage, t: TFunction): string {
  if (stage === 'connecting') return t('ai.stage.connectingActive');
  if (stage === 'thinking') return t('ai.stage.thinkingActive');
  return '';
}

function writingDetail(p: AiProgress, t: TFunction): string {
  const parts = [t('ai.progress.writtenChars', { n: p.chars.toLocaleString() })];
  if (p.sectionTotal > 0 && p.sectionIndex > 0) {
    parts.push(
      t('ai.progress.sectionProgress', {
        cur: Math.min(p.sectionIndex, p.sectionTotal),
        total: p.sectionTotal,
      }),
    );
  }
  if (p.section) parts.push(t('ai.progress.sectionName', { name: p.section }));
  return parts.join(' · ');
}

/**
 * AI 生成进度面板：三步走（连接 → 推演 → 撰写）+ 已用时 + 进度条 + 停止
 */
export function AiProgressPanel({
  progress,
  onStop,
  hint,
}: {
  progress: AiProgress;
  onStop: () => void;
  hint?: string;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const elapsed = useElapsedSeconds(progress.startedAt);
  const current = STAGE_ORDER.indexOf(progress.stage);
  const resolvedHint = hint ?? t('ai.progress.defaultHint');
  const fraction =
    progress.stage === 'writing' && progress.sectionTotal > 0
      ? Math.min(0.98, Math.max(0.05, (progress.sectionIndex - 0.5) / progress.sectionTotal))
      : undefined;

  return (
    <View style={styles.panel}>
      {progress.stage !== 'writing' ? (
        <View style={styles.activeBanner}>
          <ActivityIndicator size="small" color={colors.tint} />
          <Text style={styles.activeBannerText}>{stageActiveText(progress.stage, t)}</Text>
        </View>
      ) : null}

      <View style={styles.steps}>
        {STAGE_ORDER.map((stage, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <View key={stage} style={styles.stepRow}>
              <View style={[styles.dot, done && styles.dotDone, active && styles.dotActive]}>
                {done ? (
                  <CheckSymbol size={12} color={colors.onTint} />
                ) : (
                  <Text style={[styles.dotNum, active && styles.dotNumActive]}>{i + 1}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.stepTitle, (done || active) && styles.stepTitleOn]}>
                  {stageTitle(stage, t)}
                </Text>
                {active && stage === 'writing' ? (
                  <Text style={styles.stepDetail}>{writingDetail(progress, t)}</Text>
                ) : null}
              </View>
              {done ? (
                <Text style={styles.stepDone}>{t('ai.progress.done')}</Text>
              ) : active ? (
                <Text style={styles.stepActive}>{t('ai.progress.active')}</Text>
              ) : null}
            </View>
          );
        })}
      </View>

      {fraction !== undefined ? (
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${Math.round(fraction * 100)}%` }]} />
        </View>
      ) : null}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {t('ai.progress.elapsed', { sec: elapsed, hint: resolvedHint })}
        </Text>
        <Pressable
          onPress={onStop}
          hitSlop={8}
          style={({ pressed }) => [styles.stopBtn, pressed && { opacity: 0.7 }]}
        >
          <StopSymbol size={12} color={colors.tint} />
          <Text style={styles.stopText}>{t('common.stop')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** 单行阶段提示（问命对话气泡等紧凑场景） */
export function AiStageLine({ progress }: { progress?: AiProgress }) {
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const elapsed = useElapsedSeconds(progress?.startedAt);
  if (!progress) return null;
  const label =
    progress.stage === 'connecting'
      ? t('ai.stageLine.connecting')
      : progress.stage === 'thinking'
        ? t('ai.stageLine.thinking')
        : t('ai.stageLine.writing', { n: progress.chars });
  return <Text style={styles.stageLine}>{t('ai.stageLine.format', { label, sec: elapsed })}</Text>;
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    panel: {
      gap: space.md,
      padding: space.lg,
      borderRadius: radius.card,
      backgroundColor: colors.tintSoft,
    },
    activeBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    activeBannerText: {
      flex: 1,
      fontSize: 13.5,
      color: colors.label,
      fontWeight: '500',
    },
    steps: { gap: 10 },
    stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dot: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: colors.separator,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    dotDone: { backgroundColor: colors.tint, borderColor: colors.tint },
    dotActive: { borderColor: colors.tint },
    dotNum: { fontSize: 11, fontWeight: '700', color: colors.secondaryLabel },
    dotNumActive: { color: colors.tint },
    stepTitle: { fontSize: 14, color: colors.secondaryLabel },
    stepTitleOn: { color: colors.label, fontWeight: '600' },
    stepDetail: { fontSize: 12, color: colors.secondaryLabel, marginTop: 2 },
    stepDone: { fontSize: 12, color: colors.secondaryLabel },
    stepActive: { fontSize: 12, color: colors.tint, fontWeight: '600' },
    barTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    barFill: { height: 6, borderRadius: 3, backgroundColor: colors.tint },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.sm,
    },
    footerText: { flex: 1, fontSize: 12, color: colors.secondaryLabel, lineHeight: 17 },
    stopBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
    },
    stopText: { fontSize: 12.5, color: colors.tint, fontWeight: '600' },
    stageLine: { fontSize: 12, color: colors.secondaryLabel, marginTop: 4 },
  });
