import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Button } from './Button';

/** 居中空状态卡片 */
export function EmptyState({
  icon,
  title,
  description,
  actionTitle,
  onAction,
  secondaryActionTitle,
  onSecondaryAction,
  style,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionTitle?: string;
  onAction?: () => void;
  secondaryActionTitle?: string;
  onSecondaryAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, type } = useTheme();

  return (
    <View
      style={[
        styles.emptyCard,
        { backgroundColor: colors.surface, borderRadius: radius.largeCard },
        style,
      ]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text style={[type.title3, styles.title, { color: colors.label }]}>{title}</Text>
      {description ? (
        <Text style={[type.subheadline, styles.desc, { color: colors.secondaryLabel }]}>
          {description}
        </Text>
      ) : null}
      {actionTitle && onAction ? (
        <View style={styles.actions}>
          <Button title={actionTitle} onPress={onAction} variant="filled" size="medium" />
          {secondaryActionTitle && onSecondaryAction ? (
            <Button
              title={secondaryActionTitle}
              onPress={onSecondaryAction}
              variant="tinted"
              size="medium"
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/** 系统加载指示器 + 一行说明 */
export function LoadingState({
  label,
  fullScreen = false,
  style,
}: {
  label?: string;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, type } = useTheme();
  const t = useT();
  const text = label ?? t('common.loading');
  return (
    <View
      style={[
        styles.loadingWrap,
        fullScreen && [styles.loadingFull, { backgroundColor: colors.background }],
        style,
      ]}
    >
      <ActivityIndicator size="small" color={colors.tint} />
      <Text style={[type.subheadline, { color: colors.secondaryLabel }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 10,
  },
  iconWrap: {
    marginBottom: 4,
  },
  title: {
    textAlign: 'center',
  },
  desc: {
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
  },
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    gap: 10,
  },
  loadingFull: {
    flex: 1,
  },
});
