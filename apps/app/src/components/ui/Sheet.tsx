import { useDismissKeyboardOnOpen } from '@/hooks/use-dismiss-keyboard';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseSymbol } from './Icons';

/**
 * 苹果风底部弹层（替代 InkModal）：
 * - 窄屏底部抽屉 + 顶部抓手条，宽屏居中卡片
 * - 完整保留 KeyboardAvoidingView (behavior="padding") 键盘避让逻辑
 */
export function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  maxHeight = '84%',
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  maxHeight?: `${number}%`;
}) {
  const { isWide } = useResponsive();
  const { colors, radius, type } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useT();
  useDismissKeyboardOnOpen(visible);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* 弹层内有输入框（如城市搜索）时，键盘弹出后整个面板上移到键盘上方 */}
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.backdrop,
          { backgroundColor: colors.overlay },
          isWide ? styles.center : styles.bottom,
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surfaceElevated },
            isWide
              ? [styles.panelWide, { borderRadius: radius.sheet }]
              : [
                  styles.panelMobile,
                  {
                    borderTopLeftRadius: radius.sheet,
                    borderTopRightRadius: radius.sheet,
                    paddingBottom: Math.max(insets.bottom, 16),
                  },
                ],
            { maxHeight },
          ]}
        >
          {!isWide ? (
            <View style={styles.grabberWrap}>
              <View style={[styles.grabber, { backgroundColor: colors.tertiaryLabel }]} />
            </View>
          ) : null}

          {title ? (
            <>
              <View style={styles.header}>
                <View style={styles.headerText}>
                  <Text style={[type.headline, { color: colors.label }]}>{title}</Text>
                  {subtitle ? (
                    <Text
                      style={[type.footnote, { color: colors.secondaryLabel, marginTop: 2 }]}
                      numberOfLines={1}
                    >
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
                <Pressable
                  onPress={onClose}
                  hitSlop={10}
                  accessibilityLabel={t('common.close')}
                  style={({ pressed }) => [
                    styles.closeBtn,
                    { backgroundColor: colors.fill },
                    pressed && { opacity: 0.65 },
                  ]}
                >
                  <CloseSymbol size={14} color={colors.secondaryLabel} />
                </Pressable>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.separator }]} />
            </>
          ) : null}

          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  bottom: {
    justifyContent: 'flex-end',
  },
  panel: {
    flexShrink: 1,
    overflow: 'hidden',
  },
  panelWide: {
    width: '100%',
    maxWidth: 480,
  },
  panelMobile: {
    width: '100%',
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 2,
  },
  grabber: {
    width: 36,
    height: 4.5,
    borderRadius: 2.25,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 13,
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
