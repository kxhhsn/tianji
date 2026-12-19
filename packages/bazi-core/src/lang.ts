/**
 * 内容语言：核心库生成的命理文字用哪种语言。
 * - 'zh'：简体中文（默认；繁体由界面层 toHant 转换）
 * - 'en'：英文
 *
 * 数据里的「术语标识」（天干地支、五行、十神、神煞名、强弱等级等类型字段）始终是中文，
 * 逻辑靠它们判断；只有给人看的说明文字（summary、段落、标签、宜忌等）随语言变化。
 * 术语的英文名用 termEn()（见 en/terms.ts）。
 */
export type ContentLang = 'zh' | 'en';

let current: ContentLang = 'zh';

/** 设置全局内容语言（App 切换界面语言时调用） */
export function setContentLang(lang: ContentLang): void {
  current = lang;
}

export function contentLang(): ContentLang {
  return current;
}

export const isEn = (): boolean => current === 'en';

/** 临时用某种语言计算（同步），结束后恢复。例如给 AI 的命盘描述始终用中文 */
export function withContentLang<T>(lang: ContentLang, fn: () => T): T {
  const prev = current;
  current = lang;
  try {
    return fn();
  } finally {
    current = prev;
  }
}

/** 按当前语言取值：L('中文', 'English') */
export function L<T>(zh: T, en: T): T {
  return current === 'en' ? en : zh;
}
