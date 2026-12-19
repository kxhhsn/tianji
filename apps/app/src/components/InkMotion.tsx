import { Fonts, Palette } from '@/constants/theme';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

/** 页面顶部淡墨远山与流云装饰（极低透明度，增添水墨层次与呼吸感，不抢主体内容） */
export function InkBackdrop({ variant = 'mountain' }: { variant?: 'mountain' | 'cloud' }) {
  return (
    <View style={styles.backdropWrap} pointerEvents="none">
      <Svg
        width="100%"
        height={136}
        viewBox="0 0 720 136"
        preserveAspectRatio="xMidYMin slice"
      >
        <Defs>
          <LinearGradient id="inkMountainFar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8B7E70" stopOpacity="0.11" />
            <Stop offset="1" stopColor="#F6F1E7" stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id="inkMountainNear" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#6B6259" stopOpacity="0.085" />
            <Stop offset="1" stopColor="#F6F1E7" stopOpacity="0" />
          </LinearGradient>
          <LinearGradient id="inkSunGlow" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#B23A2E" stopOpacity="0.09" />
            <Stop offset="1" stopColor="#A8864F" stopOpacity="0.02" />
          </LinearGradient>
        </Defs>

        {variant === 'mountain' ? (
          <>
            {/* 淡朱砂残阳/印月晕 */}
            <Circle cx={612} cy={34} r={26} fill="url(#inkSunGlow)" />
            {/* 远山 */}
            <Path
              d="M0 92 Q95 36 188 64 T392 42 T596 68 T720 48 L720 136 L0 136 Z"
              fill="url(#inkMountainFar)"
            />
            {/* 近山 */}
            <Path
              d="M0 108 Q130 62 256 88 T520 66 T720 92 L720 136 L0 136 Z"
              fill="url(#inkMountainNear)"
            />
            {/* 细流云线 */}
            <Path
              d="M64 36 C96 28 124 42 158 34 C182 28 202 32 222 36"
              stroke="#A8864F"
              strokeOpacity="0.18"
              strokeWidth={1.1}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M474 26 C504 20 528 31 558 24"
              stroke="#8B7E70"
              strokeOpacity="0.18"
              strokeWidth={1}
              fill="none"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <Circle cx={116} cy={30} r={22} fill="url(#inkSunGlow)" />
            <Path
              d="M0 84 C110 54 198 96 320 68 C452 38 564 82 720 56 L720 136 L0 136 Z"
              fill="url(#inkMountainFar)"
            />
            <Path
              d="M140 42 C182 32 220 48 264 38 M448 34 C490 24 532 42 580 30"
              stroke="#A8864F"
              strokeOpacity="0.2"
              strokeWidth={1.1}
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
      </Svg>
    </View>
  );
}

/** 卡片错落淡入上浮动画（60fps，兼容 Android / iOS / Web） */
export function InkFadeIn({
  children,
  delay = 0,
  offsetY = 12,
  duration = 380,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  offsetY?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(offsetY);

  useEffect(() => {
    const easing = Easing.out(Easing.cubic);
    opacity.value = withDelay(delay, withTiming(1, { duration, easing }));
    translateY.value = withDelay(delay, withTiming(0, { duration, easing }));
  }, [delay, duration, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

/** 印章「盖章」落定动画（缩放 + 轻微倾角旋转 + 弹性落定） */
export function StampSeal({
  children,
  delay = 160,
  tiltDeg = -5,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  tiltDeg?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useSharedValue(1.36);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(tiltDeg);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 180 }));
    scale.value = withDelay(
      delay,
      withSpring(1, { damping: 14, stiffness: 220, mass: 0.75 }),
    );
    rotate.value = withDelay(
      delay,
      withSpring(0, { damping: 13, stiffness: 180 }),
    );
  }, [delay, opacity, rotate, scale]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

/** 数值滚动动画（用于运势分、合婚分、旺衰分、百分比等） */
export function AnimatedNumber({
  value,
  duration = 620,
  suffix = '',
  prefix = '',
  style,
}: {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  style?: StyleProp<TextStyle>;
}) {
  const canAnimate = typeof requestAnimationFrame === 'function';
  const [display, setDisplay] = useState<number>(() => (canAnimate ? 0 : Math.round(value)));
  const prevRef = useRef<number>(canAnimate ? 0 : Math.round(value));

  useEffect(() => {
    if (typeof requestAnimationFrame !== 'function') return;
    const from = prevRef.current;
    const to = Math.round(value);
    if (from === to) return;

    let frameId = 0;
    const start = Date.now();

    const step = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (to - from) * eased);
      setDisplay(next);
      if (t < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevRef.current = to;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      prevRef.current = to;
    };
  }, [value, duration]);

  return (
    <Text style={style}>
      {prefix}
      {display}
      {suffix}
    </Text>
  );
}

/** 按压弹性缩放反馈包装器 */
export function InkScalePressable({
  children,
  scaleTo = 0.975,
  style,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, 'children' | 'style'> & {
  children: React.ReactNode;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // 布局类样式（flex、宽度、对齐、外边距、定位）必须放在外层 Pressable 上：
  // 父容器是用 Pressable 来分配空间的，若放在内层，Android 上按钮会被压成 0 宽、文字消失。
  const { outer, inner } = splitLayoutStyle(style);

  return (
    <Pressable
      disabled={disabled}
      onPressIn={(e) => {
        if (!disabled) {
          scale.set(withSpring(scaleTo, { damping: 18, stiffness: 320 }));
        }
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, { damping: 15, stiffness: 260 }));
        onPressOut?.(e);
      }}
      style={outer}
      {...rest}
    >
      <Animated.View style={[animStyle, inner, outer.flex !== undefined || outer.flexGrow !== undefined ? styles.fillParent : null]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const LAYOUT_KEYS = new Set([
  'flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf',
  'width', 'minWidth', 'maxWidth',
  'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
  'marginHorizontal', 'marginVertical', 'marginStart', 'marginEnd',
  'position', 'top', 'bottom', 'left', 'right', 'start', 'end', 'zIndex',
]);

function splitLayoutStyle(style: StyleProp<ViewStyle>): { outer: ViewStyle; inner: ViewStyle } {
  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) (LAYOUT_KEYS.has(k) ? outer : inner)[k] = v;
  return { outer: outer as ViewStyle, inner: inner as ViewStyle };
}

/** 水墨晕染呼吸加载态（替代系统菊花，用于 AI 推演/解签/对话思考中） */
export function InkLoader({
  label,
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  const t = useT();
  const displayLabel = label ?? t('ask.thinkingText');
  const ring = useSharedValue(0.65);
  const ringOpacity = useSharedValue(0.45);
  const dot1 = useSharedValue(0.35);
  const dot2 = useSharedValue(0.35);
  const dot3 = useSharedValue(0.35);

  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    ring.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 1100, easing: ease }),
        withTiming(0.68, { duration: 1100, easing: ease }),
      ),
      -1,
      false,
    );
    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(0.12, { duration: 1100, easing: ease }),
        withTiming(0.42, { duration: 1100, easing: ease }),
      ),
      -1,
      false,
    );
    const pulse = (delay: number) =>
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 480, easing: ease }),
            withTiming(0.28, { duration: 620, easing: ease }),
          ),
          -1,
          false,
        ),
      );
    dot1.value = pulse(0);
    dot2.value = pulse(200);
    dot3.value = pulse(400);
  }, [dot1, dot2, dot3, ring, ringOpacity]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ring.value }],
    opacity: ringOpacity.value,
  }));
  const d1Style = useAnimatedStyle(() => ({
    opacity: dot1.value,
    transform: [{ scale: 0.8 + dot1.value * 0.35 }],
  }));
  const d2Style = useAnimatedStyle(() => ({
    opacity: dot2.value,
    transform: [{ scale: 0.8 + dot2.value * 0.35 }],
  }));
  const d3Style = useAnimatedStyle(() => ({
    opacity: dot3.value,
    transform: [{ scale: 0.8 + dot3.value * 0.35 }],
  }));

  if (compact) {
    return (
      <View style={styles.compactLoader}>
        <View style={styles.dotsRow}>
          <Animated.View style={[styles.inkDotSm, d1Style]} />
          <Animated.View style={[styles.inkDotSm, styles.inkDotAccent, d2Style]} />
          <Animated.View style={[styles.inkDotSm, d3Style]} />
        </View>
        {displayLabel ? <Text style={styles.compactLabel}>{displayLabel}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.loaderWrap}>
      <View style={styles.inkDropStage}>
        <Animated.View style={[styles.inkHaloOuter, haloStyle]} />
        <View style={styles.inkCoreSeal}>
          <Text style={styles.inkCoreText}>{t('ai.xuanjiShort')}</Text>
        </View>
      </View>
      <View style={styles.dotsRow}>
        <Animated.View style={[styles.inkDot, d1Style]} />
        <Animated.View style={[styles.inkDot, styles.inkDotAccent, d2Style]} />
        <Animated.View style={[styles.inkDot, d3Style]} />
      </View>
      {displayLabel ? <Text style={styles.loaderLabel}>{displayLabel}</Text> : null}
    </View>
  );
}

/** 流式输出末尾闪烁的墨点光标 */
export function InkCursor() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.15, { duration: 480 }),
        withTiming(1, { duration: 480 }),
      ),
      -1,
      false,
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.cursor, animStyle]} />;
}

const styles = StyleSheet.create({
  /** 外层 Pressable 被 flex 撑开时，内层动画容器跟着填满 */
  fillParent: { flexGrow: 1, alignSelf: 'stretch' },
  backdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 136,
    overflow: 'hidden',
  },
  loaderWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  inkDropStage: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inkHaloOuter: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.cinnabar,
  },
  inkCoreSeal: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Palette.gold,
  },
  inkCoreText: {
    fontFamily: Fonts.serif,
    fontSize: 15,
    fontWeight: '700',
    color: Palette.onAccent,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.inkSecondary,
  },
  inkDotSm: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Palette.inkSecondary,
  },
  inkDotAccent: {
    backgroundColor: Palette.cinnabar,
  },
  loaderLabel: {
    fontFamily: Fonts.serif,
    fontSize: 14,
    color: Palette.inkSecondary,
    letterSpacing: 1,
  },
  compactLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  compactLabel: {
    fontSize: 13,
    color: Palette.inkSecondary,
    fontFamily: Fonts.serif,
  },
  cursor: {
    width: 7,
    height: 15,
    borderRadius: 1.5,
    backgroundColor: Palette.cinnabar,
    marginStart: 2,
    marginBottom: -2,
  },
});
