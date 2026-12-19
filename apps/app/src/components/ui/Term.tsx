import { useTheme } from '@/hooks/use-theme';
import { useExplainTerm, type GlossaryCategory } from '@/lib/bazi';
import { useFormat, useT } from '@/lib/i18n';
import { Text } from '@/lib/i18n/Text';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Sheet } from './Sheet';

export interface TermProps {
  /** 要查询解释的术语原文 */
  term: string;
  /** 可选分类，用于区分同名术语（如十神「七杀」与紫微星「七杀」） */
  category?: GlossaryCategory;
  /** 可选展示文本（默认展示 term 本身） */
  label?: string;
  /** 样式风格：chip=淡底胶囊，underline=淡虚下划线，plain=仅文字保持可点 */
  variant?: 'chip' | 'underline' | 'plain';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

/**
 * 可点击术语组件：
 * - 查询 explainTerm(term, category?)
 * - 找不到时渲染普通不可点文本、不加任何装饰
 * - 找到时点击弹出小 Sheet，展示术语名 + 分类 + short + detail
 */
export function Term({
  term,
  category,
  label,
  variant = 'underline',
  style,
  textStyle,
  numberOfLines,
}: TermProps) {
  const { colors, type } = useTheme();
  const t = useT();
  const f = useFormat();
  const [open, setOpen] = useState(false);

  const explain = useExplainTerm();
  const entry = explain(term, category);
  const display = label ?? term;

  if (!entry) {
    return (
      <Text style={textStyle} numberOfLines={numberOfLines}>
        {display}
      </Text>
    );
  }

  const translatedCategory = f.termWith(entry.category);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t('term.a11y', { term: f.termWith(entry.term) })}
        style={({ pressed }) => [
          variant === 'chip' && [styles.chip, { backgroundColor: colors.tintSoft }],
          variant === 'underline' && [
            styles.underlineWrap,
            { borderBottomColor: colors.tint },
          ],
          pressed && { opacity: 0.6 },
          style,
        ]}
      >
        <Text
          numberOfLines={numberOfLines}
          style={[
            styles.defaultText,
            { color: variant === 'chip' ? colors.tint : colors.label },
            textStyle,
          ]}
        >
          {display}
        </Text>
      </Pressable>

      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        title={f.termBoth(entry.term)}
        subtitle={t('term.glossarySubtitle', { category: translatedCategory })}
      >
        <View style={styles.sheetBody}>
          <View style={styles.metaRow}>
            <View style={[styles.catBadge, { backgroundColor: colors.tintSoft }]}>
              <Text style={[type.caption1, styles.catText, { color: colors.tint }]}>
                {translatedCategory}
              </Text>
            </View>
          </View>
          <Text style={[type.reading, styles.shortText, { color: colors.label }]}>
            {entry.short}
          </Text>
          {entry.detail ? (
            <View style={[styles.detailBox, { backgroundColor: colors.fillSecondary }]}>
              <Text style={[type.subheadline, styles.detailText, { color: colors.secondaryLabel }]}>
                {entry.detail}
              </Text>
            </View>
          ) : null}
        </View>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  underlineWrap: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    paddingBottom: 0.5,
  },
  defaultText: {
    fontSize: 13,
    fontWeight: '500',
  },
  sheetBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catText: {
    fontWeight: '600',
  },
  shortText: {
    fontWeight: '500',
  },
  detailBox: {
    borderRadius: 10,
    padding: 12,
  },
  detailText: {
    lineHeight: 22,
  },
});
