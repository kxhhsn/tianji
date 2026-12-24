import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import type { ErrorBoundaryProps } from 'expo-router';

import { EmptyState, LevelSeal, LoadingState } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/lib/i18n';

/**
 * 网页版每个页面是单独的脚本文件。页面开着时网站发了新版（旧脚本已删除），或者网络断了一下，
 * 点进新页面就会加载失败。
 */
const isScriptLoadError = (e: Error) =>
  Platform.OS === 'web' && /AsyncRequireError|ChunkLoadError|Loading module .+ failed/.test(`${e.name} ${e.message}`);

const RELOADED_AT = 'mim-reloaded-at';

/** 30 秒内没有自动刷新过才能再刷，避免一直失败时无限刷新；浏览器禁用存储时不自动刷 */
function canAutoReload(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) > 30_000;
  } catch {
    return false;
  }
}

function reload() {
  try {
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  } catch {
    // 用户自己点的刷新，存不下也照样刷
  }
  location.reload();
}

/**
 * 全局兜底（由 app/_layout.tsx 导出给 Expo Router）：页面出错时不要整屏空白。
 * 它会替换掉整个界面，外面没有导航和安全区，所以这里只用不依赖上下文的组件。
 */
export function AppErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const { colors } = useTheme();
  const t = useT();
  const loadFailed = isScriptLoadError(error);
  // 脚本加载失败先自动刷新一次：拿到新的 index.html 就有新的脚本地址
  const [autoReload] = useState(() => loadFailed && canAutoReload());

  useEffect(() => {
    void SplashScreen.hideAsync();
    if (autoReload) reload();
  }, [autoReload]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {autoReload ? (
        <LoadingState />
      ) : (
        <EmptyState
          style={styles.card}
          icon={<LevelSeal text="!" tone="neutral" variant="outline" size="lg" />}
          title={t(loadFailed ? 'error.loadTitle' : 'error.crashTitle')}
          description={t(loadFailed ? 'error.loadDesc' : 'error.crashDesc')}
          actionTitle={t(loadFailed ? 'error.reload' : 'common.retry')}
          onAction={loadFailed ? reload : () => void retry()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
  },
});
