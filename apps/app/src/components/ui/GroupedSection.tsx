import { useTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

/** iOS 分组圆角列表容器：分组标题 + surface 圆角容器 + 可选分组脚注 */
export function GroupedSection({
  title,
  titleRight,
  footer,
  children,
  style,
  cardStyle,
}: {
  title?: string;
  titleRight?: React.ReactNode;
  footer?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  cardStyle?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, type } = useTheme();

  return (
    <View style={[styles.wrap, style]}>
      {title || titleRight ? (
        <View style={styles.headerRow}>
          {title ? (
            <Text style={[type.footnote, styles.headerText, { color: colors.secondaryLabel }]}>
              {title}
            </Text>
          ) : (
            <View />
          )}
          {titleRight}
        </View>
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderRadius: radius.card },
          cardStyle,
        ]}
      >
        {children}
      </View>

      {footer ? (
        <Text style={[type.footnote, styles.footerText, { color: colors.secondaryLabel }]}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerText: {
    fontWeight: '500',
  },
  card: {
    overflow: 'hidden',
  },
  footerText: {
    paddingHorizontal: 16,
    paddingTop: 2,
  },
});
