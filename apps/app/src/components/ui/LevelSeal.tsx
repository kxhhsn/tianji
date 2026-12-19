import { StampSeal } from '@/components/InkMotion';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useLocale } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

export type LevelSealTone = 'tint' | 'good' | 'neutral' | 'bad' | 'custom';

/** 中式点睛方形小印章：宋体 + 朱砂/吉凶色（用于吉凶等级、"我" 等小标记） */
export function LevelSeal({
  text,
  tone = 'tint',
  color,
  variant = 'solid',
  size = 'md',
  animated = false,
  delay = 100,
  style,
}: {
  text: string;
  tone?: LevelSealTone;
  color?: string;
  variant?: 'solid' | 'outline' | 'soft';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  animated?: boolean;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const { isChinese } = useLocale();

  const resolvedColor =
    color ??
    (tone === 'good'
      ? colors.good
      : tone === 'bad'
        ? colors.bad
        : tone === 'neutral'
          ? colors.neutral
          : colors.tint);

  const resolvedSoft =
    color
      ? colors.fill
      : tone === 'good'
        ? colors.goodSoft
        : tone === 'bad'
          ? colors.badSoft
          : tone === 'neutral'
            ? colors.neutralSoft
            : colors.tintSoft;

  const dims =
    size === 'xs'
      ? { px: 5, py: 1.5, fs: 10.5 }
      : size === 'sm'
        ? { px: 6.5, py: 2, fs: 11.5 }
        : size === 'lg'
          ? { px: 12, py: 5, fs: 15 }
          : { px: 8, py: 3, fs: 12.5 };

  const bg = variant === 'solid' ? resolvedColor : variant === 'soft' ? resolvedSoft : 'transparent';
  const fg = variant === 'solid' ? colors.onTint : resolvedColor;
  const borderColor = variant === 'soft' ? 'transparent' : resolvedColor;

  const badge = (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'soft' ? 0 : 1.2,
          paddingHorizontal: dims.px,
          paddingVertical: dims.py,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: fg, fontSize: dims.fs, letterSpacing: isChinese ? 1 : 0 },
        ]}
      >
        {text}
      </Text>
    </View>
  );

  if (animated) {
    return <StampSeal delay={delay}>{badge}</StampSeal>;
  }
  return badge;
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 4,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: Fonts.serif,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
