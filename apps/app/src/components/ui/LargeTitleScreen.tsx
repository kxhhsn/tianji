import { PageScrollView } from '@/components/InkUI';
import { Layout } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface LargeTitleScreenProps {
  title: string;
  subtitle?: string;
  /** 顶部右上角操作（如命盘页「＋」按钮） */
  headerRight?: React.ReactNode;
  /** 内容最大宽度：默认 720（列表/表单），仪表盘类可传 960 */
  maxWidth?: number;
  /** 是否在顶部计入状态栏安全区（Tab 根页面 headerShown=false 时为 true，堆栈页为 false） */
  safeTop?: boolean;
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * 苹果风大标题页面容器：
 * - 顶部 34 bold 大标题 + 可选副标题 + 右上角操作
 * - 滚动超过 40px 后顶部出现紧凑居中标题栏与 hairline 分隔线
 * - 内部滚动容器固定使用 PageScrollView（KeyboardAwareScrollView 键盘避让）
 */
export function LargeTitleScreen({
  title,
  subtitle,
  headerRight,
  maxWidth = Layout.maxContentWidth,
  safeTop = true,
  children,
  contentContainerStyle,
}: LargeTitleScreenProps) {
  const { colors, type } = useTheme();
  const { isWide } = useResponsive();
  const insets = useSafeAreaInsets();
  const [scrolled, setScrolled] = useState(false);

  const topInset = safeTop && !isWide ? insets.top : 0;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const next = y > 40;
    if (next !== scrolled) setScrolled(next);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* 紧凑顶部导航栏：窄屏始终占位以防跳动，滚动超过 40 时显现居中标题与底线 */}
      {!isWide && safeTop ? (
        <View
          style={[
            styles.compactBar,
            {
              paddingTop: topInset,
              backgroundColor: scrolled ? colors.tabBar : colors.background,
              borderBottomColor: scrolled ? colors.separator : 'transparent',
            },
          ]}
        >
          <View style={styles.compactBarInner}>
            <View style={styles.compactSide} />
            <Text
              numberOfLines={1}
              style={[
                type.headline,
                styles.compactTitle,
                { color: colors.label, opacity: scrolled ? 1 : 0 },
              ]}
            >
              {title}
            </Text>
            <View style={[styles.compactSide, styles.compactSideRight]}>
              {headerRight}
            </View>
          </View>
        </View>
      ) : null}

      <PageScrollView
        maxWidth={maxWidth}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[
          !isWide && safeTop ? styles.scrollMobile : undefined,
          contentContainerStyle,
        ]}
      >
        {/* 大标题头 */}
        <View style={styles.largeHeader}>
          <View style={styles.largeTitleCol}>
            {subtitle ? (
              <Text
                style={[type.footnote, styles.subtitle, { color: colors.secondaryLabel }]}
                numberOfLines={2}
              >
                {subtitle}
              </Text>
            ) : null}
            <Text style={[type.largeTitle, { color: colors.label }]}>{title}</Text>
          </View>
          {isWide || !safeTop ? (
            headerRight ? <View style={styles.wideRight}>{headerRight}</View> : null
          ) : null}
        </View>

        {children}
      </PageScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  compactBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 10,
  },
  compactBarInner: {
    height: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactSide: {
    minWidth: 56,
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactSideRight: {
    justifyContent: 'flex-end',
  },
  compactTitle: {
    flex: 1,
    textAlign: 'center',
  },
  scrollMobile: {
    paddingTop: 4,
  },
  largeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 2,
    marginBottom: 4,
  },
  largeTitleCol: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    fontWeight: '500',
  },
  wideRight: {
    paddingBottom: 4,
  },
});
