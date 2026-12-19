/**
 * 简体 → 繁体（台湾用字）。界面选「繁體中文」时，界面文字和命理解读都用它转换；
 * AI 回答则直接让模型用繁体写，不走这里。
 *
 * 算法：词组最长匹配（只收录逐字转换会出错的词，如 头发→頭髮、农历→農曆），其余逐字转换。
 * 数据见 hantData.ts（OpenCC 生成）。结果有缓存，同一段文字只转换一次。
 */
import { HANT_CHARS, HANT_PHRASES } from './hantData';

let chars: Map<string, string> | undefined;
let phrases: Map<string, string> | undefined;
/** 以某字开头 / 结尾的词组最长有几个字 */
let firstMax: Map<string, number> | undefined;
let lastMax: Map<string, number> | undefined;

function init() {
  chars = new Map();
  const cs = Array.from(HANT_CHARS);
  for (let i = 0; i + 1 < cs.length; i += 2) chars.set(cs[i], cs[i + 1]);
  phrases = new Map();
  firstMax = new Map();
  lastMax = new Map();
  for (const item of HANT_PHRASES.split(',')) {
    const bar = item.indexOf('|');
    if (bar <= 0) continue;
    const k = item.slice(0, bar);
    phrases.set(k, item.slice(bar + 1));
    const ks = Array.from(k);
    const f = ks[0];
    const l = ks[ks.length - 1];
    if ((firstMax.get(f) ?? 0) < ks.length) firstMax.set(f, ks.length);
    if ((lastMax.get(l) ?? 0) < ks.length) lastMax.set(l, ks.length);
  }
}

const CJK = /[\u3400-\u9fff]/;
const cache = new Map<string, string>();
const CACHE_LIMIT = 4000;

interface Seg {
  out: string[];
  /** 词组个数（越多越好：说明更多字按词处理） */
  words: number;
  /** 逐字转换的字数（越少越好） */
  singles: number;
}

/** 正向最长匹配 */
function forward(s: string[]): Seg {
  const out: string[] = [];
  let words = 0;
  let singles = 0;
  let i = 0;
  while (i < s.length) {
    const max = Math.min(firstMax!.get(s[i]) ?? 0, s.length - i);
    let len = 0;
    for (let L = max; L >= 2; L--) {
      const v = phrases!.get(s.slice(i, i + L).join(''));
      if (v !== undefined) {
        out.push(v);
        len = L;
        break;
      }
    }
    if (len) {
      words++;
      i += len;
    } else {
      out.push(chars!.get(s[i]) ?? s[i]);
      singles++;
      i++;
    }
  }
  return { out, words, singles };
}

/** 逆向最长匹配 */
function backward(s: string[]): Seg {
  const out: string[] = [];
  let words = 0;
  let singles = 0;
  let j = s.length;
  while (j > 0) {
    const max = Math.min(lastMax!.get(s[j - 1]) ?? 0, j);
    let len = 0;
    for (let L = max; L >= 2; L--) {
      const v = phrases!.get(s.slice(j - L, j).join(''));
      if (v !== undefined) {
        out.push(v);
        len = L;
        break;
      }
    }
    if (len) {
      words++;
      j -= len;
    } else {
      out.push(chars!.get(s[j - 1]) ?? s[j - 1]);
      singles++;
      j--;
    }
  }
  out.reverse();
  return { out, words, singles };
}

/**
 * 简体 → 繁体；不含汉字的文字原样返回。
 * 双向最长匹配，取逐字转换更少的一种（两者相同时取逆向，中文里逆向切分通常更准），
 * 例如「的钟表」正向会切成「的钟|表」，逆向切成「的|钟表」→ 的鐘錶。
 */
export function toHant(text: string): string {
  if (!text || !CJK.test(text)) return text;
  const hit = cache.get(text);
  if (hit !== undefined) return hit;
  if (!chars) init();
  const s = Array.from(text);
  const f = forward(s);
  const b = backward(s);
  const best = f.singles < b.singles || (f.singles === b.singles && f.words > b.words) ? f : b;
  const result = best.out.join('');
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(text, result);
  return result;
}
