import { SegmentThumbLightShadow } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useLocale } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

const TRACK_PADDING = 2;

/** iOS 风格分段控件：选中项白底（深色 #636366）+ 滑块 spring 动画，支持 RTL 与多语言长文本 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  style,
}: {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, isDark } = useTheme();
  const { isRTL } = useLocale();
  const [trackSize, setTrackSize] = useState({ width: 0, height: 0 });

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const count = Math.max(1, options.length);
  const segWidth = trackSize.width > 0 ? (trackSize.width - TRACK_PADDING * 2) / count : 0;

  const translateX = useSharedValue(0);

  useEffect(() => {
    if (segWidth > 0) {
      const target = (isRTL ? -1 : 1) * activeIndex * segWidth;
      translateX.set(
        withSpring(target, {
          damping: 22,
          stiffness: 320,
          mass: 0.7,
        }),
      );
    }
  }, [activeIndex, segWidth, translateX, isRTL]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w > 0 && (w !== trackSize.width || h !== trackSize.height)) {
      setTrackSize({ width: w, height: h });
      translateX.set((isRTL ? -1 : 1) * activeIndex * ((w - TRACK_PADDING * 2) / count));
    }
  };

  const minHeight = size === 'sm' ? 32 : 36;
  const thumbHeight = Math.max(minHeight, trackSize.height) - TRACK_PADDING * 2;

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.track,
        {
          minHeight,
          backgroundColor: colors.fill,
          borderRadius: 9,
        },
        style,
      ]}
    >
      {segWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            Platform.OS === 'web'
              ? isRTL
                ? { right: TRACK_PADDING }
                : { left: TRACK_PADDING }
              : { start: TRACK_PADDING },
            {
              width: segWidth,
              height: thumbHeight,
              backgroundColor: colors.segmentThumb,
              ...(!isDark ? SegmentThumbLightShadow : undefined),
            },
            thumbStyle,
          ]}
        />
      ) : null}

      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              if (opt.value !== value) {
                if (Platform.OS !== 'web') {
                  Haptics.selectionAsync().catch(() => {});
                }
                onChange(opt.value);
              }
            }}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Text
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              style={[
                styles.label,
                size === 'sm' && styles.labelSm,
                {
                  color: selected ? colors.label : colors.secondaryLabel,
                  fontWeight: selected ? '600' : '500',
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: TRACK_PADDING,
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    top: TRACK_PADDING,
    borderRadius: 7,
  },
  item: {
    flex: 1,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 4,
    zIndex: 1,
  },
  label: {
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  labelSm: {
    fontSize: 12,
    lineHeight: 15,
  },
});
