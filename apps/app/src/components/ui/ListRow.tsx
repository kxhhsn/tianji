import type { IconColorKey } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { ChevronRight, IconBadge } from './Icons';

export interface ListRowProps {
  /** 左侧彩色圆角方块图标内容（配合 iconColor 自动包成 29×29 IconBadge） */
  icon?: React.ReactNode;
  iconColor?: IconColorKey | string;
  /** 或直接传自定义左侧元素（如印章头像） */
  left?: React.ReactNode;
  title: string;
  titleColor?: string;
  titleStyle?: StyleProp<TextStyle>;
  subtitle?: string;
  /** 标题旁徽标（如 "我" 或状态标签） */
  titleAccessory?: React.ReactNode;
  /** 右侧值文字 */
  value?: string;
  valueColor?: string;
  /** 右侧自定义内容（如 Switch、徽标、按钮） */
  right?: React.ReactNode;
  /** 显示右侧箭头 */
  chevron?: boolean;
  /** 破坏性操作文字色 */
  destructive?: boolean;
  disabled?: boolean;
  /** 是否在底部画左缩进细分隔线（默认 false，组内非末行可设为 true） */
  showSeparator?: boolean;
  /** 分隔线左缩进距离（默认自动按是否有图标计算） */
  separatorInset?: number;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** iOS 分组列表行：最小高度 44，按压高亮，缩进 hairline 分隔线 */
export function ListRow({
  icon,
  iconColor,
  left,
  title,
  titleColor,
  titleStyle,
  subtitle,
  titleAccessory,
  value,
  valueColor,
  right,
  chevron = false,
  destructive = false,
  disabled = false,
  showSeparator = false,
  separatorInset,
  onPress,
  onLongPress,
  style,
  accessibilityLabel,
}: ListRowProps) {
  const { colors, type } = useTheme();
  const hasLeading = !!(left || icon);
  const inset = separatorInset ?? (hasLeading ? 58 : 16);

  const resolvedTitleColor = titleColor
    ? titleColor
    : destructive
      ? colors.danger
      : disabled
        ? colors.tertiaryLabel
        : colors.label;

  const content = (
    <>
      <View style={styles.rowInner}>
        {left ? (
          <View style={styles.leftWrap}>{left}</View>
        ) : icon ? (
          <View style={styles.leftWrap}>
            {iconColor ? <IconBadge color={iconColor}>{icon}</IconBadge> : icon}
          </View>
        ) : null}

        <View style={styles.center}>
          <View style={styles.titleRow}>
            <Text
              style={[type.body, styles.titleText, { color: resolvedTitleColor }, titleStyle]}
              numberOfLines={2}
            >
              {title}
            </Text>
            {titleAccessory}
          </View>
          {subtitle ? (
            <Text
              style={[
                type.footnote,
                { color: disabled ? colors.tertiaryLabel : colors.secondaryLabel, marginTop: 2 },
              ]}
              numberOfLines={3}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.right}>
          {value ? (
            <Text
              style={[
                type.subheadline,
                { color: valueColor ?? colors.secondaryLabel, maxWidth: 185 },
              ]}
              numberOfLines={2}
            >
              {value}
            </Text>
          ) : null}
          {right}
          {chevron ? (
            <ChevronRight
              size={15}
              color={disabled ? colors.tertiaryLabel : colors.tertiaryLabel}
            />
          ) : null}
        </View>
      </View>

      {showSeparator ? (
        <View
          style={[
            styles.separator,
            { marginStart: inset, backgroundColor: colors.separator },
          ]}
        />
      ) : null}
    </>
  );

  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={disabled ? undefined : onPress}
        onLongPress={disabled ? undefined : onLongPress}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel ?? title}
        style={({ pressed }) => [
          styles.pressable,
          pressed && !disabled && { backgroundColor: colors.fill },
          style,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.pressable, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  rowInner: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  leftWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  titleText: {
    fontWeight: '400',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
});
