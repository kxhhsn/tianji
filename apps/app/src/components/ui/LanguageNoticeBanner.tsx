import { useTheme } from '@/hooks/use-theme';
import { useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { InfoSymbol } from './Icons';

/** 非中英文界面顶部提示：命理解读以英文显示，AI 会用所选语言回答 */
export function LanguageNoticeBanner() {
  const { isChinese, locale } = useLocale();
  const { colors, radius } = useTheme();
  const t = useT();

  if (isChinese || locale === 'en') return null;

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: colors.tintSoft, borderRadius: radius.card },
      ]}
    >
      <InfoSymbol size={15} color={colors.tint} />
      <Text style={[styles.text, { color: colors.label }]}>{t('language.footer')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  text: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
