import { BirthInputForm } from '@/components/BirthInputForm';
import { PageScrollView } from '@/components/InkUI';
import { GlobeIcon, LanguagePickerSheet, LevelSeal } from '@/components/ui';
import { useTheme, useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { useLocale, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import { useProfilesStore } from '@/store/profiles';
import { Stack, router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function NewChartScreen() {
  const { colors, type } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const t = useT();
  const { info } = useLocale();
  const addProfile = useProfilesStore((s) => s.addProfile);
  const [langOpen, setLangOpen] = useState(false);

  return (
    <>
      <Stack.Screen
        options={{
          title: t('nav.new'),
          headerRight: () => (
            <Pressable
              onPress={() => setLangOpen(true)}
              hitSlop={8}
              accessibilityLabel={t('language.title')}
              style={({ pressed }) => [styles.langBtn, pressed && { opacity: 0.65 }]}
            >
              <GlobeIcon size={15} color={colors.tint} />
              <Text style={[styles.langBtnText, { color: colors.tint }]} numberOfLines={1}>
                {info.native}
              </Text>
            </Pressable>
          ),
        }}
      />

      <PageScrollView>
        <View style={styles.hero}>
          <View style={styles.titleRow}>
            <LevelSeal text={t('newChart.seal')} tone="tint" size="sm" />
            <Text style={[type.title2, styles.title]}>{t('newChart.title')}</Text>
          </View>
          <Text style={[type.subheadline, styles.desc]}>{t('newChart.desc')}</Text>
        </View>

        <BirthInputForm
          submitLabel={t('form.submitNew')}
          onSubmit={(input) => {
            const id = addProfile(input);
            router.replace(`/chart/${id}`);
          }}
        />
      </PageScrollView>

      <LanguagePickerSheet visible={langOpen} onClose={() => setLangOpen(false)} />
    </>
  );
}

const makeStyles = ({ colors, radius }: AppTheme) =>
  StyleSheet.create({
    langBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
      backgroundColor: colors.tintSoft,
    },
    langBtnText: {
      fontSize: 12.5,
      fontWeight: '600',
    },
    hero: {
      gap: 6,
      paddingHorizontal: 2,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    title: {
      color: colors.label,
    },
    desc: {
      color: colors.secondaryLabel,
      lineHeight: 21,
    },
  });
