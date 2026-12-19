import {
  DarkColors,
  Fonts,
  IconColors,
  LightColors,
  Radii,
  Space,
  Typography,
  WuXingColorsDark,
  WuXingColorsLight,
  getLuckPalette,
  type LuckToken,
  type ThemeColors,
  type WuXingToken,
} from '@/constants/theme';
import type { Luck, WuXing } from '@/lib/bazi';
import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  wuXing: Record<WuXing, WuXingToken>;
  luck: Record<Luck, LuckToken>;
  iconColors: typeof IconColors;
  type: typeof Typography;
  fonts: typeof Fonts;
  space: typeof Space;
  radius: typeof Radii;
}

const LIGHT_THEME: AppTheme = {
  isDark: false,
  colors: LightColors,
  wuXing: WuXingColorsLight,
  luck: getLuckPalette(LightColors),
  iconColors: IconColors,
  type: Typography,
  fonts: Fonts,
  space: Space,
  radius: Radii,
};

const DARK_THEME: AppTheme = {
  isDark: true,
  colors: DarkColors,
  wuXing: WuXingColorsDark,
  luck: getLuckPalette(DarkColors),
  iconColors: IconColors,
  type: Typography,
  fonts: Fonts,
  space: Space,
  radius: Radii,
};

/** 跟随系统浅色/深色模式返回不可变主题快照（React Compiler 安全） */
export function useTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? DARK_THEME : LIGHT_THEME;
}

/** 按主题生成并缓存样式表 */
export function useThemedStyles<T>(makeStyles: (theme: AppTheme) => T): T {
  const theme = useTheme();
  return useMemo(() => makeStyles(theme), [makeStyles, theme]);
}
