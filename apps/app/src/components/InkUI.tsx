import {
  CardShadow,
  Fonts,
  Layout,
  LuckPalette,
  Palette,
  Radius,
  Spacing,
  WuXingPalette,
} from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import type { Luck, WuXing } from '@/lib/bazi';
import { useDismissKeyboardOnOpen } from '@/hooks/use-dismiss-keyboard';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { CloseIcon } from './Icons';
import { InkFadeIn, InkScalePressable, StampSeal } from './InkMotion';

/** 页面滚动容器：苹果风分组底色，内置键盘避让（KeyboardAwareScrollView），宽屏居中 */
export function PageScrollView({
  children,
  contentContainerStyle,
  style,
  maxWidth = Layout.maxContentWidth,
  showBackdrop: _showBackdrop,
  backdropVariant: _backdropVariant,
  ...rest
}: ScrollViewProps & {
  maxWidth?: number;
  /** @deprecated V3 不再渲染水墨背景，保留参数兼容未迁移页面 */
  showBackdrop?: boolean;
  /** @deprecated V3 不再渲染水墨背景，保留参数兼容未迁移页面 */
  backdropVariant?: 'mountain' | 'cloud';
}) {
  const { isWide } = useResponsive();
  const { colors } = useTheme();
  // 键盘弹出时自动把正在输入的框滚到键盘上方（安卓全面屏下窗口不会自动缩小）
  return (
    <KeyboardAwareScrollView
      bottomOffset={32}
      keyboardShouldPersistTaps="handled"
      style={[styles.pageBg, { backgroundColor: colors.background }, style]}
      contentContainerStyle={[
        styles.pageScrollContent,
        isWide && styles.pageScrollWide,
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      {...rest}
    >
      <View style={[styles.pageInner, { maxWidth }]}>{children}</View>
    </KeyboardAwareScrollView>
  );
}

/** 宣纸白卡片（支持错落入场 delay） */
export function InkCard({
  children,
  style,
  padded = true,
  delay,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  delay?: number;
}) {
  const content = (
    <View style={[styles.card, padded && styles.cardPadded, style]}>{children}</View>
  );
  if (typeof delay === 'number') {
    return <InkFadeIn delay={delay}>{content}</InkFadeIn>;
  }
  return content;
}

/** 模块标题（衬线字体 + 朱砂细竖线） */
export function SectionHeader({
  title,
  subtitle,
  right,
  style,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionBar} />
        <View style={styles.sectionTextWrap}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

/** 朱砂印章徽章（纯 View/Text；animated=true 时触发盖章动画） */
export function SealBadge({
  text,
  variant = 'solid',
  color = Palette.cinnabar,
  size = 'md',
  animated = false,
  delay = 140,
  style,
}: {
  text: string;
  variant?: 'solid' | 'outline';
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const isSolid = variant === 'solid';
  const sizeStyles =
    size === 'sm'
      ? { padH: 6, padV: 2, fontSize: 11 }
      : size === 'lg'
        ? { padH: 13, padV: 5, fontSize: 15 }
        : { padH: 8, padV: 3, fontSize: 12 };

  const badge = (
    <View
      style={[
        styles.sealOuter,
        {
          backgroundColor: isSolid ? color : 'transparent',
          borderColor: color,
          paddingHorizontal: sizeStyles.padH,
          paddingVertical: sizeStyles.padV,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.sealText,
          {
            color: isSolid ? Palette.onAccent : color,
            fontSize: sizeStyles.fontSize,
          },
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

/** 五行标签 Chip */
export function WuXingChip({
  wuXing,
  label,
  size = 'md',
}: {
  wuXing: WuXing;
  label?: string;
  size?: 'sm' | 'md';
}) {
  const p = WuXingPalette[wuXing];
  return (
    <View
      style={[
        styles.chip,
        size === 'sm' && styles.chipSm,
        { backgroundColor: p.soft, borderColor: p.border },
      ]}
    >
      <View style={[styles.chipDot, { backgroundColor: p.color }]} />
      <Text style={[styles.chipText, size === 'sm' && styles.chipTextSm, { color: p.color }]}>
        {label ?? wuXing}
      </Text>
    </View>
  );
}

/** 吉/平/凶标签 */
export function LuckChip({
  luck,
  text,
  size = 'sm',
}: {
  luck: Luck;
  text?: string;
  size?: 'sm' | 'md';
}) {
  const p = LuckPalette[luck];
  return (
    <View
      style={[
        styles.chip,
        size === 'sm' && styles.chipSm,
        { backgroundColor: p.soft, borderColor: p.border },
      ]}
    >
      <Text style={[styles.chipText, size === 'sm' && styles.chipTextSm, { color: p.color }]}>
        {text ?? p.label}
      </Text>
    </View>
  );
}

/** 按钮组件（带柔和按压缩放反馈） */
export function InkButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  style,
  textStyle,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <InkScalePressable
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.97}
      style={[
        styles.btnBase,
        size === 'sm' && styles.btnSm,
        size === 'lg' && styles.btnLg,
        variant === 'primary' && styles.btnPrimary,
        variant === 'secondary' && styles.btnSecondary,
        variant === 'ghost' && styles.btnGhost,
        variant === 'danger' && styles.btnDanger,
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.btnTextBase,
          size === 'sm' && styles.btnTextSm,
          size === 'lg' && styles.btnTextLg,
          variant === 'primary' && styles.btnTextPrimary,
          variant === 'secondary' && styles.btnTextSecondary,
          variant === 'ghost' && styles.btnTextGhost,
          variant === 'danger' && styles.btnTextDanger,
          textStyle,
        ]}
      >
        {title}
      </Text>
    </InkScalePressable>
  );
}

/** 细墨分隔线 */
export function InkDivider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

/** 通用三端弹层（宽屏居中对话框，窄屏底部抽屉） */
export function InkModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  maxHeight = '82%',
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxHeight?: `${number}%`;
}) {
  const { isWide } = useResponsive();
  const t = useT();
  useDismissKeyboardOnOpen(visible);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* 弹层内有输入框（如城市搜索）时，键盘弹出后整个面板上移到键盘上方 */}
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.modalBackdrop, isWide ? styles.modalCenter : styles.modalBottom]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.modalPanel,
            isWide ? styles.modalPanelWide : styles.modalPanelMobile,
            { maxHeight },
          ]}
        >
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{title}</Text>
              {subtitle ? <Text style={styles.modalSubtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={({ pressed }) => [styles.modalCloseBtn, pressed && { opacity: 0.65 }]}
              accessibilityLabel={t('common.close')}
            >
              <CloseIcon size={18} color={Palette.inkSecondary} />
            </Pressable>
          </View>
          <InkDivider />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** 三端通用的二次确认框（兼容 Android / iOS / Web） */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  destructive = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useT();
  useDismissKeyboardOnOpen(visible);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.modalBackdrop, styles.modalCenter]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>{title}</Text>
          <Text style={styles.confirmMessage}>{message}</Text>
          <View style={styles.confirmActions}>
            <InkButton
              title={cancelText ?? t('common.cancel')}
              variant="secondary"
              size="sm"
              onPress={onCancel}
              style={{ flex: 1 }}
            />
            <InkButton
              title={confirmText ?? t('common.confirm')}
              variant={destructive ? 'danger' : 'primary'}
              size="sm"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pageBg: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  pageScrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 56,
    alignItems: 'center',
    minHeight: '100%',
  },
  pageScrollWide: {
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xxl,
    paddingBottom: 72,
  },
  pageInner: {
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    gap: Spacing.lg,
  },
  card: {
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    ...CardShadow,
  },
  cardPadded: {
    padding: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sectionBar: {
    width: 3,
    height: 17,
    borderRadius: 2,
    backgroundColor: Palette.cinnabar,
  },
  sectionTextWrap: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: Fonts.serif,
    fontSize: 17.5,
    fontWeight: '700',
    color: Palette.ink,
    letterSpacing: 1.2,
    lineHeight: 24,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Palette.inkSecondary,
    marginTop: 2,
    lineHeight: 17,
  },
  sealOuter: {
    borderWidth: 1.2,
    borderRadius: Radius.xs,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sealText: {
    fontFamily: Fonts.serif,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipSm: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSm: {
    fontSize: 11.5,
  },
  btnBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  btnSm: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  btnLg: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
  },
  btnPrimary: {
    backgroundColor: Palette.cinnabar,
    borderColor: Palette.cinnabar,
  },
  btnSecondary: {
    backgroundColor: Palette.card,
    borderColor: Palette.borderStrong,
  },
  btnGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  btnDanger: {
    backgroundColor: Palette.indigo,
    borderColor: Palette.indigo,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  btnTextBase: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.7,
  },
  btnTextSm: {
    fontSize: 13,
  },
  btnTextLg: {
    fontSize: 16,
    fontFamily: Fonts.serif,
    letterSpacing: 2.2,
  },
  btnTextPrimary: {
    color: Palette.onAccent,
  },
  btnTextSecondary: {
    color: Palette.ink,
  },
  btnTextGhost: {
    color: Palette.cinnabar,
  },
  btnTextDanger: {
    color: Palette.onAccent,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.border,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Palette.overlay,
  },
  modalCenter: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalBottom: {
    justifyContent: 'flex-end',
  },
  modalPanel: {
    // 键盘弹出、可用高度变小时允许面板压缩（内部列表跟着变矮）
    flexShrink: 1,
    backgroundColor: Palette.card,
    borderColor: Palette.border,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalPanelWide: {
    width: '100%',
    maxWidth: 480,
    borderRadius: Radius.lg,
  },
  modalPanelMobile: {
    width: '100%',
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    paddingBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  modalTitle: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: Palette.ink,
    letterSpacing: 0.8,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Palette.inkSecondary,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: Radius.pill,
    backgroundColor: Palette.bgSubtle,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Palette.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  confirmTitle: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: Palette.ink,
    letterSpacing: 0.6,
  },
  confirmMessage: {
    fontSize: 14,
    lineHeight: 22,
    color: Palette.inkSecondary,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
