import { DarkColors, Fonts, LightColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useReminderSync } from '@/lib/reminder';
import { useLocaleSync, useT } from '@/lib/i18n';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// 任何页面出错（含网页版脚本加载失败）时显示提示，而不是整屏空白
export { AppErrorBoundary as ErrorBoundary } from '@/components/AppErrorBoundary';

SplashScreen.preventAutoHideAsync();

/**
 * 网页端导航栏、标签栏的字体：React Navigation 默认用 system-ui，中文系统下会落到中文字体，
 * 外文的 ’ “ ” 等标点变成全角。改用 global.css 里按 <html lang> 切换的 --font-sans。
 */
const webNavFonts = (base: Theme['fonts']): Theme['fonts'] =>
  Platform.OS === 'web'
    ? {
        regular: { ...base.regular, fontFamily: Fonts.sans },
        medium: { ...base.medium, fontFamily: Fonts.sans },
        bold: { ...base.bold, fontFamily: Fonts.sans },
        heavy: { ...base.heavy, fontFamily: Fonts.sans },
      }
    : base;

const AppLightNavTheme: Theme = {
  ...DefaultTheme,
  fonts: webNavFonts(DefaultTheme.fonts),
  colors: {
    ...DefaultTheme.colors,
    primary: LightColors.tint,
    background: LightColors.background,
    card: LightColors.surface,
    text: LightColors.label,
    border: LightColors.separator,
    notification: LightColors.tint,
  },
};

const AppDarkNavTheme: Theme = {
  ...DarkTheme,
  fonts: webNavFonts(DarkTheme.fonts),
  colors: {
    ...DarkTheme.colors,
    primary: DarkColors.tint,
    background: DarkColors.background,
    card: DarkColors.surface,
    text: DarkColors.label,
    border: DarkColors.separator,
    notification: DarkColors.tint,
  },
};

export default function RootLayout() {
  const theme = useTheme();
  const t = useT();
  // 每日运势提醒：设置 / 档案变化或回到前台时重排本地通知，点通知跳到当天运势
  useReminderSync();
  useLocaleSync();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme.isDark ? AppDarkNavTheme : AppLightNavTheme}>
        {/*
          安卓全面屏（edge-to-edge）下窗口不会随键盘缩小，键盘避让统一交给 KeyboardProvider。
          三个开关保持现有全面屏布局不变（不额外给状态栏/导航栏留边）。
        */}
        <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: theme.colors.surface },
              headerTintColor: theme.colors.tint,
              headerShadowVisible: false,
              headerTitleStyle: {
                fontWeight: '600',
                fontSize: 17,
                color: theme.colors.label,
              },
              headerBackTitle: t('common.back'),
              contentStyle: { backgroundColor: theme.colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="new" options={{ title: t('nav.new') }} />
            <Stack.Screen name="chart/[id]" options={{ title: t('nav.chart') }} />
            <Stack.Screen name="edit/[id]" options={{ title: t('nav.edit') }} />
            <Stack.Screen name="daily" options={{ title: t('nav.daily') }} />
            <Stack.Screen name="hehun" options={{ title: t('nav.hehun') }} />
            <Stack.Screen name="hehun-result" options={{ title: t('nav.hehunResult') }} />
            <Stack.Screen name="ask/[id]" options={{ title: t('nav.ask') }} />
            <Stack.Screen name="kline/[id]" options={{ title: t('nav.kline') }} />
            <Stack.Screen name="calendar/[id]" options={{ title: t('nav.calendar') }} />
            <Stack.Screen name="lot" options={{ title: t('nav.lot') }} />
            <Stack.Screen name="poster/[id]" options={{ title: t('nav.poster') }} />
            <Stack.Screen name="ai-settings" options={{ title: t('nav.aiSettings') }} />
            <Stack.Screen name="chenggu/[id]" options={{ title: t('nav.chenggu') }} />
            <Stack.Screen name="year/[id]" options={{ title: t('nav.year') }} />
            <Stack.Screen name="year-compare/[id]" options={{ title: t('nav.yearCompare') }} />
            <Stack.Screen name="compare" options={{ title: t('nav.compare') }} />
            <Stack.Screen name="relation" options={{ title: t('nav.relation') }} />
            <Stack.Screen name="family" options={{ title: t('nav.family') }} />
            <Stack.Screen name="ziwei/[id]" options={{ title: t('nav.ziwei') }} />
            <Stack.Screen name="lucky-days" options={{ title: t('nav.luckyDays') }} />
            <Stack.Screen name="almanac" options={{ title: t('nav.almanac') }} />
            <Stack.Screen name="taisui" options={{ title: t('nav.taisui') }} />
            <Stack.Screen name="name" options={{ title: t('nav.name') }} />
            <Stack.Screen name="fuzzy" options={{ title: t('nav.fuzzy') }} />
          </Stack>
        </KeyboardProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
