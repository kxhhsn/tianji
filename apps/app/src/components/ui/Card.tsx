import { InkFadeIn, InkScalePressable } from '@/components/InkMotion';
import { LargeCardLightShadow } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ChevronRight } from './Icons';

export interface CardProps {
  children: React.ReactNode;
  /** 苹果健康 App 风格类别头：小图标 + 彩色类别名 */
  category?: string;
  categoryColor?: string;
  categoryIcon?: React.ReactNode;
  /** 右上角附加文字或节点 */
  headerRight?: React.ReactNode;
  /** 显示右上角箭头 */
  showChevron?: boolean;
  /** 底部一行说明 */
  footer?: string;
  /** 大卡模式（圆角 20，浅色模式带极轻阴影） */
  large?: boolean;
  /** 是否内置 padding（默认 true） */
  padded?: boolean;
  /** 可点击时整卡带按压缩放反馈 */
  onPress?: () => void;
  /** 入场淡入延迟（150-250ms 轻快淡入） */
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

/** 苹果健康 App 风格卡片：靠底色区分层级，深色模式无阴影 */
export function Card({
  children,
  category,
  categoryColor,
  categoryIcon,
  headerRight,
  showChevron,
  footer,
  large = false,
  padded = true,
  onPress,
  delay,
  style,
}: CardProps) {
  const { colors, isDark, radius, space, type } = useTheme();
  const catColor = categoryColor ?? colors.tint;
  const hasHeader = !!(category || headerRight || showChevron);

  const cardSurfaceStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderRadius: large ? radius.largeCard : radius.card,
    ...(large && !isDark ? LargeCardLightShadow : undefined),
  };

  const innerContent = (
    <>
      {hasHeader ? (
        <View style={[styles.header, !padded && { paddingHorizontal: space.lg, paddingTop: space.lg }]}>
          <View style={styles.headerLeft}>
            {categoryIcon}
            {category ? (
              <Text
                style={[type.footnote, styles.categoryText, { color: catColor }]}
                numberOfLines={2}
              >
                {category}
              </Text>
            ) : null}
          </View>
          <View style={styles.headerRight}>
            {headerRight}
            {showChevron ? <ChevronRight size={15} color={colors.tertiaryLabel} /> : null}
          </View>
        </View>
      ) : null}
      {children}
      {footer ? (
        <Text
          style={[
            type.footnote,
            styles.footer,
            { color: colors.secondaryLabel },
            !padded && { paddingHorizontal: space.lg, paddingBottom: space.lg },
          ]}
        >
          {footer}
        </Text>
      ) : null}
    </>
  );

  const body = onPress ? (
    <InkScalePressable
      onPress={onPress}
      scaleTo={0.98}
      style={[cardSurfaceStyle, padded && (large ? styles.padLarge : styles.padNormal), style]}
    >
      {innerContent}
    </InkScalePressable>
  ) : (
    <View style={[cardSurfaceStyle, padded && (large ? styles.padLarge : styles.padNormal), style]}>
      {innerContent}
    </View>
  );

  if (typeof delay === 'number') {
    return (
      <InkFadeIn delay={delay} duration={200} offsetY={8}>
        {body}
      </InkFadeIn>
    );
  }
  return body;
}

const styles = StyleSheet.create({
  padNormal: {
    padding: 16,
  },
  padLarge: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 10,
    rowGap: 6,
    columnGap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 110,
  },
  categoryText: {
    fontWeight: '600',
    flexShrink: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flexShrink: 1,
    gap: 4,
  },
  footer: {
    marginTop: 10,
  },
});
