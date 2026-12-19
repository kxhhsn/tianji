import { Fonts } from '@/constants/theme';
import { useThemedStyles, type AppTheme } from '@/hooks/use-theme';
import { Text } from '@/lib/i18n/Text';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { InkCursor } from './InkMotion';

type Block =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'h4'; text: string }
  | { type: 'quote'; lines: string[] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: { num: string; text: string }[] }
  | { type: 'hr' }
  | { type: 'p'; text: string };

function parseMarkdownBlocks(raw: string): Block[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('#### ')) {
      blocks.push({ type: 'h4', text: trimmed.slice(5).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(2).trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'quote', lines: quoteLines });
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
        if (!m) break;
        items.push({ num: m[1], text: m[2] });
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^#{1,4}\s+/.test(next) ||
        next.startsWith('>') ||
        /^[-*•]\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        /^[-*_]{3,}$/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'p', text: paraLines.join('\n') });
  }

  return blocks;
}

/** 轻量 Markdown 渲染组件（支持浅深色与长文阅读排版 16/26） */
export function MarkdownView({
  content,
  streaming = false,
  compact = false,
  style,
}: {
  content: string;
  streaming?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useThemedStyles(makeStyles);
  const blocks = parseMarkdownBlocks(content);

  const renderInline = (text: string): React.ReactNode[] => {
    const nodes: React.ReactNode[] = [];
    const regex = /(\*\*[^*]+?\*\*|`[^`]+?`|\*[^*\n]+?\*)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.slice(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        nodes.push(
          <Text key={`b-${keyIdx++}`} style={styles.bold}>
            {token.slice(2, -2)}
          </Text>,
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        nodes.push(
          <Text key={`c-${keyIdx++}`} style={styles.inlineCode}>
            {token.slice(1, -1)}
          </Text>,
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        nodes.push(
          <Text key={`i-${keyIdx++}`} style={styles.italic}>
            {token.slice(1, -1)}
          </Text>,
        );
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes;
  };

  return (
    <View style={[styles.root, compact && styles.rootCompact, style]}>
      {blocks.map((block, idx) => {
        const isLast = idx === blocks.length - 1;
        const showCursor = streaming && isLast;

        switch (block.type) {
          case 'h2':
            return (
              <View key={idx} style={[styles.h2Wrap, idx === 0 && { marginTop: 0 }]}>
                <View style={styles.h2Bar} />
                <Text style={styles.h2Text}>
                  {renderInline(block.text)}
                  {showCursor ? <InkCursor /> : null}
                </Text>
              </View>
            );

          case 'h3':
            return (
              <Text key={idx} style={[styles.h3Text, idx === 0 && { marginTop: 0 }]}>
                {renderInline(block.text)}
                {showCursor ? <InkCursor /> : null}
              </Text>
            );

          case 'h4':
            return (
              <Text key={idx} style={styles.h4Text}>
                {renderInline(block.text)}
                {showCursor ? <InkCursor /> : null}
              </Text>
            );

          case 'hr':
            return <View key={idx} style={styles.hr} />;

          case 'quote':
            return (
              <View key={idx} style={styles.quoteBox}>
                <Text style={styles.quoteText}>
                  {renderInline(block.lines.join('\n'))}
                  {showCursor ? <InkCursor /> : null}
                </Text>
              </View>
            );

          case 'ul':
            return (
              <View key={idx} style={styles.listWrap}>
                {block.items.map((item, j) => (
                  <View key={j} style={styles.listRow}>
                    <View style={styles.ulDot} />
                    <Text style={[styles.bodyText, compact && styles.bodyTextCompact, { flex: 1 }]}>
                      {renderInline(item)}
                      {showCursor && j === block.items.length - 1 ? <InkCursor /> : null}
                    </Text>
                  </View>
                ))}
              </View>
            );

          case 'ol':
            return (
              <View key={idx} style={styles.listWrap}>
                {block.items.map((item, j) => (
                  <View key={j} style={styles.listRow}>
                    <Text style={styles.olNum}>{item.num}.</Text>
                    <Text style={[styles.bodyText, compact && styles.bodyTextCompact, { flex: 1 }]}>
                      {renderInline(item.text)}
                      {showCursor && j === block.items.length - 1 ? <InkCursor /> : null}
                    </Text>
                  </View>
                ))}
              </View>
            );

          case 'p':
          default:
            return (
              <Text key={idx} style={[styles.bodyText, compact && styles.bodyTextCompact]}>
                {renderInline(block.text)}
                {showCursor ? <InkCursor /> : null}
              </Text>
            );
        }
      })}
      {streaming && blocks.length === 0 ? <InkCursor /> : null}
    </View>
  );
}

const makeStyles = ({ colors, radius, space }: AppTheme) =>
  StyleSheet.create({
    root: {
      gap: 10,
    },
    rootCompact: {
      gap: 7,
    },
    h2Wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
      paddingBottom: 6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    h2Bar: {
      width: 3,
      height: 16,
      borderRadius: 1.5,
      backgroundColor: colors.tint,
    },
    h2Text: {
      flex: 1,
      fontSize: 17,
      fontWeight: '700',
      color: colors.label,
      lineHeight: 24,
    },
    h3Text: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.label,
      marginTop: 4,
      lineHeight: 23,
    },
    h4Text: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.secondaryLabel,
      lineHeight: 22,
    },
    bodyText: {
      fontSize: 16,
      lineHeight: 26,
      color: colors.label,
    },
    bodyTextCompact: {
      fontSize: 15,
      lineHeight: 23,
    },
    bold: {
      fontWeight: '700',
      color: colors.label,
    },
    italic: {
      fontStyle: 'italic',
      color: colors.secondaryLabel,
    },
    inlineCode: {
      fontFamily: Fonts.mono,
      fontSize: 13.5,
      backgroundColor: colors.fill,
      color: colors.tint,
      paddingHorizontal: 5,
      borderRadius: 4,
    },
    quoteBox: {
      borderStartWidth: 3,
      borderStartColor: colors.tint,
      backgroundColor: colors.fillSecondary,
      paddingHorizontal: space.md,
      paddingVertical: 10,
      borderTopEndRadius: radius.sm,
      borderBottomEndRadius: radius.sm,
    },
    quoteText: {
      fontSize: 14.5,
      lineHeight: 23,
      color: colors.secondaryLabel,
    },
    listWrap: {
      gap: 6,
    },
    listRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
    },
    ulDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: colors.tint,
      marginTop: 11,
    },
    olNum: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.tint,
      minWidth: 20,
      lineHeight: 26,
    },
    hr: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
      marginVertical: 4,
    },
  });
