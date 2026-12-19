import { InkScalePressable } from '@/components/InkMotion';
import { useTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

export type ButtonVariant = 'filled' | 'tinted' | 'gray' | 'plain' | 'destructive';
export type ButtonSize = 'large' | 'medium' | 'small';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  haptic?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const SIZE_HEIGHT: Record<ButtonSize, number> = {
  large: 50,
  medium: 44,
  small: 34,
};

/** 苹果风按钮：五种语义变体 + 三档尺寸 + 按压缩放与轻触感（布局样式位于最外层 Pressable） */
export function Button({
  title,
  onPress,
  variant = 'filled',
  size = 'medium',
  disabled = false,
  loading = false,
  haptic = false,
  icon,
  style,
  textStyle,
}: ButtonProps) {
  const { colors, radius } = useTheme();
  const isDisabled = disabled || loading;

  const bgColor =
    variant === 'filled'
      ? colors.tint
      : variant === 'tinted'
        ? colors.tintSoft
        : variant === 'gray'
          ? colors.fill
          : variant === 'destructive'
            ? colors.danger
            : 'transparent';

  const fgColor =
    variant === 'filled' || variant === 'destructive'
      ? colors.onTint
      : variant === 'tinted' || variant === 'plain'
        ? colors.tint
        : colors.label;

  const handlePress = () => {
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  return (
    <InkScalePressable
      onPress={handlePress}
      disabled={isDisabled}
      scaleTo={0.97}
      style={[
        styles.base,
        {
          minHeight: SIZE_HEIGHT[size],
          borderRadius: variant === 'plain' ? radius.sm : radius.button,
          backgroundColor: bgColor,
          paddingHorizontal: size === 'small' ? 12 : size === 'large' ? 20 : 16,
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fgColor} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              size === 'small'
                ? styles.textSmall
                : size === 'large'
                  ? styles.textLarge
                  : styles.textMedium,
              { color: fgColor },
              textStyle,
            ]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
          >
            {title}
          </Text>
        </>
      )}
    </InkScalePressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  disabled: {
    opacity: 0.42,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  textLarge: {
    fontSize: 17,
    lineHeight: 22,
  },
  textMedium: {
    fontSize: 15,
    lineHeight: 20,
  },
  textSmall: {
    fontSize: 13.5,
    lineHeight: 18,
  },
});
