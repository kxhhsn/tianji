import { useTheme } from '@/hooks/use-theme';
import {
  LOCALES,
  localeInfo,
  systemLocale,
  useLocale,
  useT,
  type LocaleSetting,
} from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ConfirmDialog } from './Alert';
import { CheckSymbol } from './Icons';
import { ListRow } from './ListRow';
import { Sheet } from './Sheet';

/** 语言选择弹层：跟随系统 + 7 种语言（按各自本语言写法显示），进出阿拉伯语前先提示会重载 */
export function LanguagePickerSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { colors, type } = useTheme();
  const { setting, isRTL, setLocale } = useLocale();
  const t = useT();
  const [pendingSetting, setPendingSetting] = useState<LocaleSetting | null>(null);

  const sysInfo = localeInfo(systemLocale());

  const handlePick = (next: LocaleSetting) => {
    const resolvedNext = next === 'system' ? systemLocale() : next;
    const nextRTL = localeInfo(resolvedNext).rtl;
    if (nextRTL !== isRTL) {
      setPendingSetting(next);
      return;
    }
    onClose();
    void setLocale(next);
  };

  const confirmDirectionChange = () => {
    const target = pendingSetting;
    setPendingSetting(null);
    onClose();
    if (target) {
      void setLocale(target);
    }
  };

  return (
    <>
      <Sheet visible={visible} onClose={onClose} title={t('language.title')}>
        <ScrollView style={styles.scroll}>
          <ListRow
            title={t('locale.system')}
            subtitle={sysInfo.native}
            titleColor={setting === 'system' ? colors.tint : undefined}
            right={setting === 'system' ? <CheckSymbol size={18} color={colors.tint} /> : undefined}
            showSeparator
            onPress={() => handlePick('system')}
          />

          {LOCALES.map((item, idx) => {
            const selected = setting === item.id;
            return (
              <ListRow
                key={item.id}
                title={item.native}
                titleColor={selected ? colors.tint : undefined}
                right={selected ? <CheckSymbol size={18} color={colors.tint} /> : undefined}
                showSeparator={idx < LOCALES.length - 1}
                onPress={() => handlePick(item.id)}
              />
            );
          })}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.separator }]}>
          <Text style={[type.footnote, { color: colors.secondaryLabel, lineHeight: 18 }]}>
            {t('language.footer')}
          </Text>
        </View>
      </Sheet>

      <ConfirmDialog
        visible={pendingSetting !== null}
        title={t('language.title')}
        message={t('locale.reloadHint')}
        confirmText={t('common.confirm')}
        cancelText={t('common.cancel')}
        onCancel={() => setPendingSetting(null)}
        onConfirm={confirmDirectionChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 430,
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
