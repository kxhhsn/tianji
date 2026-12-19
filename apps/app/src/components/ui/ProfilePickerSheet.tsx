import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { currentLocale, formatDate, t as translateGlobal, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import type { Profile } from '@/store/profiles';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { CheckSymbol, PlusSymbol } from './Icons';
import { LevelSeal } from './LevelSeal';
import { ListRow } from './ListRow';
import { Sheet } from './Sheet';

export function formatProfileMeta(p: Profile): string {
  const g = p.input.gender === 'male' ? translateGlobal('common.maleTitle') : translateGlobal('common.femaleTitle');
  const cal = p.input.calendar === 'lunar' ? translateGlobal('common.lunar') : translateGlobal('common.solar');
  const dateStr =
    p.input.calendar === 'solar'
      ? formatDate(currentLocale(), p.input.year, p.input.month, p.input.day)
      : `${p.input.year}-${String(p.input.month).padStart(2, '0')}-${String(p.input.day).padStart(2, '0')}`;
  const unknownPart = p.input.timeUnknown ? ` · ${translateGlobal('common.timeUnknown')}` : '';
  return `${g} · ${cal} ${dateStr}${unknownPart}`;
}

export function ProfileAvatarSeal({
  name,
  highlight = false,
  size = 38,
}: {
  name?: string;
  highlight?: boolean;
  size?: number;
}) {
  const { colors } = useTheme();
  const t = useT();
  const ch = name?.trim().slice(0, 1) || t('profilePicker.avatarFallback');
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.26),
          backgroundColor: highlight ? colors.tint : colors.tintSoft,
        },
      ]}
    >
      <Text
        style={[
          styles.avatarText,
          {
            fontSize: Math.round(size * 0.45),
            color: highlight ? colors.onTint : colors.tint,
          },
        ]}
      >
        {ch}
      </Text>
    </View>
  );
}

/** 单选档案弹层（支持可选「不关联/跟随我」空选项与排除某档案） */
export function ProfilePickerSheet({
  visible,
  onClose,
  title,
  subtitle,
  profiles,
  selfId,
  selectedId,
  disabledId,
  noneOption,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  profiles: Profile[];
  selfId?: string | null;
  selectedId?: string | null;
  disabledId?: string | null;
  noneOption?: { label: string; subtitle?: string };
  onSelect: (id: string | null) => void;
}) {
  const { colors } = useTheme();
  const t = useT();

  return (
    <Sheet visible={visible} onClose={onClose} title={title ?? t('profilePicker.title')} subtitle={subtitle}>
      <ScrollView style={styles.scroll}>
        {noneOption ? (
          <ListRow
            title={noneOption.label}
            subtitle={noneOption.subtitle}
            titleColor={!selectedId ? colors.tint : colors.label}
            right={!selectedId ? <CheckSymbol size={18} color={colors.tint} /> : undefined}
            showSeparator={profiles.length > 0}
            onPress={() => {
              onSelect(null);
              onClose();
            }}
          />
        ) : null}

        {profiles.map((p, idx) => {
          const selected = selectedId === p.id;
          const isSelf = selfId === p.id;
          const disabled = disabledId === p.id;
          return (
            <ListRow
              key={p.id}
              left={<ProfileAvatarSeal name={p.input.name} highlight={selected} size={34} />}
              title={p.input.name?.trim() || t('common.unnamed')}
              titleColor={selected ? colors.tint : undefined}
              titleAccessory={isSelf ? <LevelSeal text={t('common.me')} tone="tint" size="xs" /> : undefined}
              subtitle={disabled ? t('profilePicker.selectedOnOther') : formatProfileMeta(p)}
              disabled={disabled}
              right={selected ? <CheckSymbol size={18} color={colors.tint} /> : undefined}
              showSeparator={idx < profiles.length - 1}
              onPress={() => {
                onSelect(p.id);
                onClose();
              }}
            />
          );
        })}
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.separator }]}>
        <Button
          title={t('common.newProfile')}
          variant="tinted"
          size="medium"
          icon={<PlusSymbol size={16} color={colors.tint} />}
          onPress={() => {
            onClose();
            router.push('/new');
          }}
          style={{ width: '100%' }}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Fonts.serif,
    fontWeight: '700',
  },
  scroll: {
    maxHeight: 360,
  },
  footer: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
