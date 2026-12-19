import '@/global.css';

import type { LotLevel, Luck, WuXing } from '@/lib/bazi';
import { Platform, type TextStyle } from 'react-native';

// ───────────────────────── V3 苹果风 + 中式点缀设计 Token ─────────────────────────

export interface ThemeColors {
  /** 页面底色（grouped） */
  background: string;
  /** 卡片、分组容器 */
  surface: string;
  /** 弹层、Sheet、浮层卡 */
  surfaceElevated: string;
  /** 输入框、分段控件底、次级按钮底 */
  fill: string;
  /** 较浅填充底 */
  fillSecondary: string;
  /** 主文字 */
  label: string;
  /** 次文字 */
  secondaryLabel: string;
  /** 占位、禁用 */
  tertiaryLabel: string;
  /** 细分隔线（hairline） */
  separator: string;
  /** 朱砂红强调色 */
  tint: string;
  /** 强调色浅底（tinted 按钮、选中态） */
  tintSoft: string;
  /** 强调色上的文字 */
  onTint: string;
  /** 吉（暖色） */
  good: string;
  goodSoft: string;
  /** 平 */
  neutral: string;
  neutralSoft: string;
  /** 凶（冷色） */
  bad: string;
  badSoft: string;
  /** 链接、信息 */
  info: string;
  link: string;
  /** 提醒 */
  warning: string;
  warningSoft: string;
  /** 删除等破坏性操作 */
  danger: string;
  dangerSoft: string;
  /** 弹层遮罩 */
  overlay: string;
  /** TabBar 半透明背景 */
  tabBar: string;
  /** 分段控件滑块 */
  segmentThumb: string;
}

export const LightColors: ThemeColors = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  fill: 'rgba(118,118,128,0.12)',
  fillSecondary: 'rgba(118,118,128,0.08)',
  label: '#000000',
  secondaryLabel: 'rgba(60,60,67,0.60)',
  tertiaryLabel: 'rgba(60,60,67,0.30)',
  separator: 'rgba(60,60,67,0.29)',
  tint: '#C8372D',
  tintSoft: 'rgba(200,55,45,0.10)',
  onTint: '#FFFFFF',
  good: '#D9480F',
  goodSoft: 'rgba(217,72,15,0.10)',
  neutral: 'rgba(60,60,67,0.60)',
  neutralSoft: 'rgba(118,118,128,0.12)',
  bad: '#5856D6',
  badSoft: 'rgba(88,86,214,0.10)',
  info: '#007AFF',
  link: '#007AFF',
  warning: '#FF9500',
  warningSoft: 'rgba(255,149,0,0.12)',
  danger: '#FF3B30',
  dangerSoft: 'rgba(255,59,48,0.10)',
  overlay: 'rgba(0,0,0,0.40)',
  tabBar: 'rgba(255,255,255,0.92)',
  segmentThumb: '#FFFFFF',
};

export const DarkColors: ThemeColors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceElevated: '#2C2C2E',
  fill: 'rgba(118,118,128,0.24)',
  fillSecondary: 'rgba(118,118,128,0.16)',
  label: '#FFFFFF',
  secondaryLabel: 'rgba(235,235,245,0.60)',
  tertiaryLabel: 'rgba(235,235,245,0.30)',
  separator: 'rgba(84,84,88,0.60)',
  tint: '#FF6B5E',
  tintSoft: 'rgba(255,107,94,0.18)',
  onTint: '#FFFFFF',
  good: '#FF8A4C',
  goodSoft: 'rgba(255,138,76,0.18)',
  neutral: 'rgba(235,235,245,0.60)',
  neutralSoft: 'rgba(118,118,128,0.24)',
  bad: '#7D7AFF',
  badSoft: 'rgba(125,122,255,0.18)',
  info: '#0A84FF',
  link: '#0A84FF',
  warning: '#FF9F0A',
  warningSoft: 'rgba(255,159,10,0.18)',
  danger: '#FF453A',
  dangerSoft: 'rgba(255,69,58,0.18)',
  overlay: 'rgba(0,0,0,0.62)',
  tabBar: 'rgba(28,28,30,0.92)',
  segmentThumb: '#636366',
};

export interface WuXingToken {
  color: string;
  soft: string;
  border: string;
  label: WuXing;
}

export const WuXingColorsLight: Record<WuXing, WuXingToken> = {
  木: { color: '#28A745', soft: 'rgba(40,167,69,0.10)', border: 'rgba(40,167,69,0.28)', label: '木' },
  火: { color: '#E5383B', soft: 'rgba(229,56,59,0.10)', border: 'rgba(229,56,59,0.28)', label: '火' },
  土: { color: '#A2845E', soft: 'rgba(162,132,94,0.12)', border: 'rgba(162,132,94,0.30)', label: '土' },
  金: { color: '#D4A017', soft: 'rgba(212,160,23,0.12)', border: 'rgba(212,160,23,0.32)', label: '金' },
  水: { color: '#1E6FD9', soft: 'rgba(30,111,217,0.10)', border: 'rgba(30,111,217,0.28)', label: '水' },
};

export const WuXingColorsDark: Record<WuXing, WuXingToken> = {
  木: { color: '#32D74B', soft: 'rgba(50,215,75,0.18)', border: 'rgba(50,215,75,0.36)', label: '木' },
  火: { color: '#FF6961', soft: 'rgba(255,105,97,0.18)', border: 'rgba(255,105,97,0.36)', label: '火' },
  土: { color: '#C4A27A', soft: 'rgba(196,162,122,0.18)', border: 'rgba(196,162,122,0.36)', label: '土' },
  金: { color: '#FFD426', soft: 'rgba(255,212,38,0.18)', border: 'rgba(255,212,38,0.36)', label: '金' },
  水: { color: '#4DA3FF', soft: 'rgba(77,163,255,0.18)', border: 'rgba(77,163,255,0.36)', label: '水' },
};

/** 功能图标底色（设置 App 风格的 10 色圆角方块，浅深色共用） */
export const IconColors = {
  cinnabar: '#C8372D',
  orange: '#FF9500',
  yellow: '#E6A800',
  green: '#34C759',
  teal: '#30B0C7',
  blue: '#007AFF',
  indigo: '#5856D6',
  purple: '#AF52DE',
  pink: '#FF2D55',
  gray: '#8E8E93',
} as const;

export type IconColorKey = keyof typeof IconColors;

/** 字体：界面与正文用系统字体；宋体仅用于四柱干支大字、印章、签诗与少量装饰 */
export const Fonts = {
  serif: Platform.select({
    ios: 'Songti SC',
    android: 'serif',
    web: "var(--font-serif, 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', Georgia, serif)",
    default: 'serif',
  }) as string,
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    web: "var(--font-sans, -apple-system, 'PingFang SC', 'Noto Sans SC', system-ui, sans-serif)",
    default: 'sans-serif',
  }) as string,
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    web: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)',
    default: 'monospace',
  }) as string,
};

/** 文本样式（iOS Dynamic Type 默认档 + 长文阅读） */
export const Typography = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700' as const, letterSpacing: -0.4 },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const, letterSpacing: -0.3 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.2 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600' as const },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400' as const },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400' as const },
  subheadline: { fontSize: 15, lineHeight: 20, fontWeight: '400' as const },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  caption1: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  caption2: { fontSize: 11, lineHeight: 13, fontWeight: '500' as const },
  /** 长文阅读（白话解读、AI 详批） */
  reading: { fontSize: 16, lineHeight: 26, fontWeight: '400' as const },
} satisfies Record<string, TextStyle>;

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 28,
  xxxl: 32,
} as const;

export const Radii = {
  xs: 4,
  icon: 7,
  sm: 8,
  input: 10,
  card: 12,
  button: 12,
  sheet: 14,
  lg: 16,
  largeCard: 20,
  pill: 999,
} as const;

export const Layout = {
  maxContentWidth: 720,
  wideDashboardWidth: 960,
  wideBreakpoint: 768,
  sidebarWidth: 236,
} as const;

/** 仅用于浅色大卡的极轻阴影；深色模式一律无阴影 */
export const LargeCardLightShadow = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  android: {
    elevation: 1,
  },
  web: {
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
  },
  default: {},
});

/** 分段控件浅色滑块微阴影 */
export const SegmentThumbLightShadow = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  android: {
    elevation: 1,
  },
  web: {
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 0.5px 1px rgba(0, 0, 0, 0.06)',
  },
  default: {},
});

export interface LuckToken {
  color: string;
  soft: string;
  border: string;
  label: string;
}

export function getLuckPalette(colors: ThemeColors): Record<Luck, LuckToken> {
  return {
    good: { color: colors.good, soft: colors.goodSoft, border: colors.good, label: '吉' },
    neutral: { color: colors.neutral, soft: colors.neutralSoft, border: colors.separator, label: '平' },
    bad: { color: colors.bad, soft: colors.badSoft, border: colors.bad, label: '凶' },
  };
}

export function getDailyLevelToken(
  level: '大吉' | '吉' | '平' | '小凶' | '凶',
  colors: ThemeColors,
): LuckToken {
  if (level === '大吉') {
    return { color: colors.tint, soft: colors.tintSoft, border: colors.tint, label: level };
  }
  if (level === '吉') {
    return { color: colors.good, soft: colors.goodSoft, border: colors.good, label: level };
  }
  if (level === '平') {
    return { color: colors.neutral, soft: colors.neutralSoft, border: colors.separator, label: level };
  }
  return { color: colors.bad, soft: colors.badSoft, border: colors.bad, label: level };
}

export function getLotLevelToken(level: LotLevel, colors: ThemeColors): LuckToken {
  if (level === '上上签' || level === '上吉签') {
    return { color: colors.tint, soft: colors.tintSoft, border: colors.tint, label: level };
  }
  if (level === '中吉签') {
    return { color: colors.good, soft: colors.goodSoft, border: colors.good, label: level };
  }
  if (level === '中平签') {
    return { color: colors.neutral, soft: colors.neutralSoft, border: colors.separator, label: level };
  }
  return { color: colors.bad, soft: colors.badSoft, border: colors.bad, label: level };
}

// ───────────────────────── 向后兼容旧导出（映射至 V3 浅色 Token，供 UI-2 过渡） ─────────────────────────

/** @deprecated 请改用 useTheme() / useThemedStyles() */
export const Palette = {
  bg: LightColors.background,
  bgSubtle: '#EAEAF0',
  card: LightColors.surface,
  cardMuted: '#EFEFF4',
  border: 'rgba(60,60,67,0.16)',
  borderStrong: 'rgba(60,60,67,0.29)',
  ink: LightColors.label,
  inkSecondary: LightColors.secondaryLabel,
  inkMuted: 'rgba(60,60,67,0.45)',
  cinnabar: LightColors.tint,
  cinnabarHover: '#A92D24',
  cinnabarSoft: LightColors.tintSoft,
  cinnabarBorder: 'rgba(200,55,45,0.28)',
  gold: '#A2845E',
  goldSoft: 'rgba(162,132,94,0.12)',
  goldBorder: 'rgba(162,132,94,0.32)',
  indigo: LightColors.bad,
  indigoSoft: LightColors.badSoft,
  indigoBorder: 'rgba(88,86,214,0.28)',
  jade: '#28A745',
  jadeSoft: 'rgba(40,167,69,0.10)',
  jadeBorder: 'rgba(40,167,69,0.28)',
  onAccent: LightColors.onTint,
  overlay: LightColors.overlay,
} as const;

/** @deprecated 请改用 theme.wuXing */
export const WuXingPalette: Record<WuXing, WuXingToken> = WuXingColorsLight;

/** @deprecated 请改用 theme.luck */
export const LuckPalette: Record<Luck, LuckToken> = getLuckPalette(LightColors);

export function dailyLevelStyle(level: '大吉' | '吉' | '平' | '小凶' | '凶') {
  return getDailyLevelToken(level, LightColors);
}

export function fortuneHeatmapStyle(score: number): {
  bg: string;
  border: string;
  text: string;
  tier: '大吉' | '吉' | '平' | '小凶' | '凶';
} {
  if (score >= 82) {
    return { bg: 'rgba(200,55,45,0.18)', border: 'rgba(200,55,45,0.42)', text: '#B02A20', tier: '大吉' };
  }
  if (score >= 68) {
    return { bg: 'rgba(217,72,15,0.11)', border: 'rgba(217,72,15,0.30)', text: '#C4400B', tier: '吉' };
  }
  if (score >= 52) {
    return { bg: 'rgba(118,118,128,0.10)', border: 'rgba(60,60,67,0.18)', text: '#55555C', tier: '平' };
  }
  if (score >= 38) {
    return { bg: 'rgba(88,86,214,0.10)', border: 'rgba(88,86,214,0.28)', text: '#4C4AC4', tier: '小凶' };
  }
  return { bg: 'rgba(88,86,214,0.18)', border: 'rgba(88,86,214,0.42)', text: '#3F3DB0', tier: '凶' };
}

export function lotLevelStyle(level: LotLevel) {
  return getLotLevelToken(level, LightColors);
}

export function heHunLevelStyle(
  level: '上等婚' | '中上婚' | '中等婚' | '中下婚' | '下等婚',
) {
  if (level === '上等婚' || level === '中上婚') return LuckPalette.good;
  if (level === '中等婚') return { color: Palette.gold, soft: Palette.goldSoft, border: Palette.goldBorder };
  return LuckPalette.bad;
}

/** 命格海报三种新中式配色模板（海报输出保留独立艺术配色） */
export type PosterThemeId = 'xuanzhi' | 'inknight' | 'cinnabar';

export interface PosterTheme {
  id: PosterThemeId;
  name: string;
  bg: string;
  bgAccent: string;
  cardBg: string;
  border: string;
  borderInner: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  gold: string;
  sealBg: string;
  sealText: string;
  mountainFill: string;
  radarFill: string;
  tagBg: string;
  tagBorder: string;
  tagText: string;
}

export const POSTER_THEMES: PosterTheme[] = [
  {
    id: 'xuanzhi',
    name: '宣纸素墨',
    bg: '#F6F1E7',
    bgAccent: '#EFE7D6',
    cardBg: '#FBF8F2',
    border: '#D5C5AC',
    borderInner: '#E5DAC8',
    text: '#1F1A17',
    textSecondary: '#5F564D',
    textMuted: '#8E8478',
    accent: '#C8372D',
    accentSoft: '#F8EAE7',
    gold: '#A8864F',
    sealBg: '#C8372D',
    sealText: '#FCF9F3',
    mountainFill: 'rgba(130, 114, 96, 0.08)',
    radarFill: 'rgba(200, 55, 45, 0.16)',
    tagBg: '#F3EBD9',
    tagBorder: '#DFCFAF',
    tagText: '#7D602F',
  },
  {
    id: 'inknight',
    name: '墨夜鎏金',
    bg: '#1A1817',
    bgAccent: '#23201E',
    cardBg: '#24211F',
    border: '#4A4035',
    borderInner: '#362F28',
    text: '#F3EDE2',
    textSecondary: '#C2B7A8',
    textMuted: '#8A8074',
    accent: '#FF6B5E',
    accentSoft: '#352220',
    gold: '#CFA968',
    sealBg: '#C8372D',
    sealText: '#FCF9F3',
    mountainFill: 'rgba(207, 169, 104, 0.08)',
    radarFill: 'rgba(207, 169, 104, 0.22)',
    tagBg: '#2E2822',
    tagBorder: '#574A38',
    tagText: '#DEC089',
  },
  {
    id: 'cinnabar',
    name: '朱砂宫墙',
    bg: '#8C2A21',
    bgAccent: '#7A221A',
    cardBg: '#993127',
    border: '#C99E67',
    borderInner: '#B47F55',
    text: '#FBF5EA',
    textSecondary: '#EBD9C3',
    textMuted: '#D1B398',
    accent: '#F0CFA0',
    accentSoft: '#78221A',
    gold: '#E8C589',
    sealBg: '#FBF5EA',
    sealText: '#8C2A21',
    mountainFill: 'rgba(251, 245, 234, 0.07)',
    radarFill: 'rgba(232, 197, 137, 0.22)',
    tagBg: 'rgba(251, 245, 234, 0.12)',
    tagBorder: 'rgba(232, 197, 137, 0.45)',
    tagText: '#F8E7CA',
  },
];

/** 幸运色名称映射到色块 hex */
export const LUCKY_COLOR_SWATCH: Record<string, { hex: string; border?: string }> = {
  绿色: { hex: '#28A745' },
  青色: { hex: '#30B0C7' },
  红色: { hex: '#E5383B' },
  紫色: { hex: '#AF52DE' },
  黄色: { hex: '#E6A800' },
  棕色: { hex: '#A2845E' },
  白色: { hex: '#F7F7FA', border: 'rgba(60,60,67,0.22)' },
  金色: { hex: '#D4A017' },
  黑色: { hex: '#2C2C2E' },
  蓝色: { hex: '#1E6FD9' },
};

export function getLuckyColorSwatch(name: string): { hex: string; border: string } {
  const found = LUCKY_COLOR_SWATCH[name];
  if (found) return { hex: found.hex, border: found.border ?? 'rgba(118,118,128,0.24)' };
  return { hex: '#A2845E', border: 'rgba(118,118,128,0.24)' };
}

export const Spacing = {
  xs: Space.xs,
  sm: Space.sm,
  md: Space.md,
  lg: Space.lg,
  xl: Space.xl,
  xxl: Space.xxl,
  xxxl: Space.xxxl,
} as const;

export const Radius = {
  xs: Radii.xs,
  sm: Radii.sm,
  md: Radii.card,
  lg: Radii.lg,
  pill: Radii.pill,
} as const;

export const CardShadow = LargeCardLightShadow;

/** 根据 0-23 小时获取时辰描述（用于输入页实时提示） */
export function getShiChenByHour(hour: number): {
  zhi: string;
  startHour: number;
  endHour: number;
  range: string;
  label: string;
} {
  const idx = Math.floor(((hour + 1) % 24) / 2);
  const table = [
    { zhi: '子', startHour: 23, endHour: 1, range: '23-1' },
    { zhi: '丑', startHour: 1, endHour: 3, range: '1-3' },
    { zhi: '寅', startHour: 3, endHour: 5, range: '3-5' },
    { zhi: '卯', startHour: 5, endHour: 7, range: '5-7' },
    { zhi: '辰', startHour: 7, endHour: 9, range: '7-9' },
    { zhi: '巳', startHour: 9, endHour: 11, range: '9-11' },
    { zhi: '午', startHour: 11, endHour: 13, range: '11-13' },
    { zhi: '未', startHour: 13, endHour: 15, range: '13-15' },
    { zhi: '申', startHour: 15, endHour: 17, range: '15-17' },
    { zhi: '酉', startHour: 17, endHour: 19, range: '17-19' },
    { zhi: '戌', startHour: 19, endHour: 21, range: '19-21' },
    { zhi: '亥', startHour: 21, endHour: 23, range: '21-23' },
  ];
  const item = table[idx] ?? table[0];
  return { ...item, label: `${item.zhi} ${item.range}` };
}
