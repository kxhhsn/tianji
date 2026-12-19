import type { LevelSealTone } from '@/components/ui';
import type { AppTheme } from '@/hooks/use-theme';
import type { Luck } from '@/lib/bazi';

export interface HeatmapToken {
  bg: string;
  border: string;
  text: string;
  tier: '大吉' | '吉' | '平' | '小凶' | '凶';
  tone: LevelSealTone;
}

/** 运势日历五档热力色（跟随浅色 / 深色主题，暖色为吉、冷色为凶，不用绿色） */
export function getFortuneHeatmapToken(score: number, theme: AppTheme): HeatmapToken {
  const { colors, isDark } = theme;
  if (score >= 82) {
    return {
      bg: isDark ? 'rgba(255,107,94,0.24)' : 'rgba(200,55,45,0.16)',
      border: isDark ? 'rgba(255,107,94,0.42)' : 'rgba(200,55,45,0.34)',
      text: colors.tint,
      tier: '大吉',
      tone: 'tint',
    };
  }
  if (score >= 68) {
    return {
      bg: isDark ? 'rgba(255,138,76,0.18)' : 'rgba(217,72,15,0.10)',
      border: isDark ? 'rgba(255,138,76,0.34)' : 'rgba(217,72,15,0.24)',
      text: colors.good,
      tier: '吉',
      tone: 'good',
    };
  }
  if (score >= 52) {
    return {
      bg: colors.fillSecondary,
      border: isDark ? 'rgba(118,118,128,0.26)' : 'rgba(60,60,67,0.12)',
      text: colors.secondaryLabel,
      tier: '平',
      tone: 'neutral',
    };
  }
  if (score >= 38) {
    return {
      bg: isDark ? 'rgba(125,122,255,0.16)' : 'rgba(88,86,214,0.09)',
      border: isDark ? 'rgba(125,122,255,0.32)' : 'rgba(88,86,214,0.22)',
      text: colors.bad,
      tier: '小凶',
      tone: 'bad',
    };
  }
  return {
    bg: isDark ? 'rgba(125,122,255,0.26)' : 'rgba(88,86,214,0.16)',
    border: isDark ? 'rgba(125,122,255,0.46)' : 'rgba(88,86,214,0.34)',
    text: colors.bad,
    tier: '凶',
    tone: 'bad',
  };
}

/** 合婚等级语义配色（跟随浅色 / 深色主题） */
export function getHeHunLevelToken(
  level: '上等婚' | '中上婚' | '中等婚' | '中下婚' | '下等婚',
  theme: AppTheme,
): { color: string; soft: string; tone: LevelSealTone } {
  const { colors } = theme;
  if (level === '上等婚') {
    return { color: colors.tint, soft: colors.tintSoft, tone: 'tint' };
  }
  if (level === '中上婚') {
    return { color: colors.good, soft: colors.goodSoft, tone: 'good' };
  }
  if (level === '中等婚') {
    return { color: colors.warning, soft: colors.warningSoft, tone: 'custom' };
  }
  return { color: colors.bad, soft: colors.badSoft, tone: 'bad' };
}

/** Luck 映射到 LevelSealTone */
export function luckToSealTone(luck: Luck): LevelSealTone {
  if (luck === 'good') return 'good';
  if (luck === 'bad') return 'bad';
  return 'neutral';
}
