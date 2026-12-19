/**
 * 可直接替换 react-native 的 Text：选了「繁體中文」时，把子节点里的简体文字自动转成繁体
 * （包括核心库给出的命理解读、术语）。其他语言原样显示。
 *
 *   import { Text } from '@/lib/i18n/Text';
 *
 * 只转换直接的字符串子节点；嵌套的 <Text> 各自转换。转换结果有缓存，不影响性能。
 */
import { toHant } from '@mim/bazi-core';
import type { ReactNode } from 'react';
import { Text as RNText, type TextProps } from 'react-native';

import { useLocale } from './index';

function convert(node: ReactNode): ReactNode {
  if (typeof node === 'string') return toHant(node);
  if (Array.isArray(node)) return node.map(convert);
  return node;
}

/** TextProps 已含 ref（React 19），原样透传 */
export function Text({ children, ...rest }: TextProps) {
  const { isHant } = useLocale();
  return (
    <RNText {...rest}>
      {isHant ? convert(children) : children}
    </RNText>
  );
}
