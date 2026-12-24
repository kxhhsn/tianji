/**
 * 网页版导出海报时，把用到的网页字体写进 SVG。
 *
 * 浏览器把 SVG 当图片加载时不让它读页面里的 @font-face：电脑没装宋体的话，
 * 预览是宋体、导出的 PNG 却变成普通字体。这里挑出文字用到的字体分片（按 unicode-range），
 * 转成 data: 地址，作为 SVG 自己的样式。分片在预览时已经下载过，一般直接走浏览器缓存。
 */

/** '4e00-4e10, U+ff0c' 这样的范围里有没有需要的字 */
function covers(unicodeRange: string, codePoints: Set<number>): boolean {
  const ranges = unicodeRange.split(',').map((part) => {
    const [from, to = from] = part.trim().replace(/^U\+/i, '').split('-');
    return [parseInt(from, 16), parseInt(to, 16)] as const;
  });
  return Array.from(codePoints).some((c) => ranges.some(([from, to]) => c >= from && c <= to));
}

async function toDataURL(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** text 用到的 family 字体分片，写成内嵌的 @font-face；拿不到的分片跳过（用系统字体顶上，不影响导出） */
export async function embeddedFontCss(family: string, text: string): Promise<string> {
  const need = new Set(Array.from(text, (c) => c.codePointAt(0) as number));
  const jobs: Promise<string>[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // 跨域样式表（如浏览器插件加的）读不到
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const prop = (name: string) => rule.style.getPropertyValue(name);
      if (prop('font-family').replace(/["']/g, '').trim() !== family) continue;
      const range = prop('unicode-range');
      const src = prop('src').match(/url\(\s*["']?([^"')]+)/)?.[1];
      if (!src || (range && !covers(range, need))) continue;
      jobs.push(
        toDataURL(new URL(src, sheet.href ?? document.baseURI).href)
          .then(
            (data) =>
              `@font-face{font-family:'${family}';font-weight:${prop('font-weight') || 'normal'};src:url(${data}) format('woff2');${range ? `unicode-range:${range};` : ''}}`,
          )
          .catch(() => ''),
      );
    }
  }
  return (await Promise.all(jobs)).join('');
}
