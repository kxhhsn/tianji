import { useDismissKeyboardOnOpen } from '@/hooks/use-dismiss-keyboard';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

/** iOS 风格居中确认对话框：按钮横排，破坏性操作用 danger 色 */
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
  const { colors, radius, type } = useTheme();
  const t = useT();
  const resolvedConfirm = confirmText ?? t('common.confirm');
  const resolvedCancel = cancelText ?? t('common.cancel');
  useDismissKeyboardOnOpen(visible);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceElevated, borderRadius: radius.sheet },
          ]}
        >
          <View style={styles.body}>
            <Text style={[type.headline, styles.title, { color: colors.label }]}>{title}</Text>
            <Text style={[type.subheadline, styles.message, { color: colors.secondaryLabel }]}>
              {message}
            </Text>
          </View>

          <View style={[styles.hDivider, { backgroundColor: colors.separator }]} />

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && { backgroundColor: colors.fill },
              ]}
            >
              <Text style={[type.body, styles.cancelText, { color: colors.link }]} numberOfLines={2}>
                {resolvedCancel}
              </Text>
            </Pressable>

            <View style={[styles.vDivider, { backgroundColor: colors.separator }]} />

            <Pressable
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && { backgroundColor: colors.fill },
              ]}
            >
              <Text
                style={[
                  type.headline,
                  styles.confirmText,
                  { color: destructive ? colors.danger : colors.tint },
                ]}
                numberOfLines={2}
              >
                {resolvedConfirm}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** 别名：保留旧的 Alert 命名 */
export const Alert = ConfirmDialog;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 310,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: 'center',
    gap: 8,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 20,
  },
  hDivider: {
    height: StyleSheet.hairlineWidth,
  },
  vDivider: {
    width: StyleSheet.hairlineWidth,
  },
  actions: {
    flexDirection: 'row',
    minHeight: 46,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    fontWeight: '400',
  },
  confirmText: {
    fontWeight: '600',
  },
});
