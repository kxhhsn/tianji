import { BirthInputError } from './chart';
/**
 * 姓名测试：五格剖象法（天格、人格、地格、外格、总格）+ 三才配置 + 与八字喜用的配合。
 * 笔画用康熙笔画（strokesData.ts 由 Unihan 生成），数字字按数值计。
 */
import { KE, SHENG } from './constants';
import { KANGXI_STROKES, TRAD_PAIRS } from './strokesData';
import type { BaziChart, Luck, NameAnalysis, NameChar, NameLuck, WuGeItem, WuXing } from './types';
import { isEn } from './lang';
import { ROLE_EN, SHU_LI_EN } from './en/dayPillar';
import { LEVEL_EN, MISC_EN, WUXING_EN, listEn } from './en/terms';

const STROKES = new Map<string, number>();
for (const [n, chars] of Object.entries(KANGXI_STROKES)) {
  for (const ch of chars) STROKES.set(ch, Number(n));
}
const TRAD = new Map<string, string>();
// 表里有生僻字（占两个 UTF-16 单元），要按「字」拆开再配对，直接用下标取会从第一个生僻字起整段错位
const tradChars = Array.from(TRAD_PAIRS);
for (let i = 0; i + 1 < tradChars.length; i += 2) TRAD.set(tradChars[i], tradChars[i + 1]);

const COMPOUND_SURNAMES = (
  '欧阳 太史 端木 上官 司马 东方 独孤 南宫 万俟 闻人 夏侯 诸葛 尉迟 公羊 赫连 澹台 皇甫 宗政 濮阳 公冶 太叔 申屠 公孙 慕容 仲孙 ' +
  '钟离 长孙 宇文 司徒 鲜于 司空 闾丘 子车 亓官 司寇 巫马 公西 颛孙 壤驷 公良 漆雕 乐正 宰父 谷梁 拓跋 夹谷 轩辕 令狐 段干 ' +
  '百里 呼延 东郭 南门 羊舌 微生 公户 公玉 公仪 梁丘 公仲 公上 公门 公山 公坚 左丘 公伯 西门 公祖 第五 公乘 贯丘 公皙 南荣 ' +
  '东里 东宫 仲长 子书 子桑 即墨 达奚 褚师'
).split(' ');

/** 繁体字 → 简体字，只用来认复姓（歐陽、諸葛、司馬……）；表里没有的几个姓氏用字在这里补 */
const SIMPLIFIED = new Map<string, string>([['臺', '台'], ['穀', '谷'], ['鐘', '钟']]);
for (const [simp, trad] of TRAD) if (!SIMPLIFIED.has(trad)) SIMPLIFIED.set(trad, simp);

function isCompoundSurname(two: string[]): boolean {
  return COMPOUND_SURNAMES.includes(two.map((c) => SIMPLIFIED.get(c) ?? c).join(''));
}

/** 81 数理：吉凶 + 白话含义（超过 81 减 80 循环） */
export const SHU_LI: [NameLuck, string][] = [
  ['大吉', '万物开端，独立自主，容易成功'],
  ['大凶', '根基不稳，做事容易劳而少功'],
  ['大吉', '进取兴旺，名利双收'],
  ['大凶', '根基易断，人生波折较多'],
  ['大吉', '福寿绵长，家庭和睦'],
  ['大吉', '安稳顺利，福气有余'],
  ['吉', '刚毅果断、锐意进取，但过刚易折'],
  ['吉', '意志坚定，勤奋开拓'],
  ['凶', '盛极转衰，容易陷入困境'],
  ['凶', '运势低落，消耗较多'],
  ['大吉', '稳健顺遂，家道兴旺'],
  ['凶', '意志偏弱，孤独少助'],
  ['大吉', '博学多才，聪明通达'],
  ['凶', '漂泊失意，缘分较薄'],
  ['大吉', '福寿双全，家道兴旺'],
  ['大吉', '贵人扶持，事业有成'],
  ['吉', '刚柔并济，能突破困难'],
  ['大吉', '志向坚定，有权有谋'],
  ['凶', '有才但多难，常要辛苦重来'],
  ['凶', '进退两难，不易安稳'],
  ['大吉', '独立自主，适合当领导'],
  ['凶', '半途受挫，容易力不从心'],
  ['大吉', '旭日东升，刚毅稳健'],
  ['大吉', '家道兴旺，财源丰厚'],
  ['大吉', '聪慧刚毅，才思敏捷'],
  ['半吉', '变化奇特，人生起伏较大'],
  ['半吉', '智谋过人，先苦后甜'],
  ['凶', '亲缘较薄，容易孤立无援'],
  ['半吉', '才智兼备，但欲望难以满足'],
  ['半吉', '成败交替，转机难料'],
  ['大吉', '智勇双全，做事顺利'],
  ['大吉', '机遇来得意外，常得人提携'],
  ['大吉', '才德显扬，家门兴旺'],
  ['凶', '波折多，容易有破损'],
  ['大吉', '温和雅正，平稳发展'],
  ['半吉', '风浪不断，起伏动荡'],
  ['大吉', '有权威，福泽深厚'],
  ['半吉', '勤学成器，艺术方面见长'],
  ['半吉', '富贵多变，吉中藏险'],
  ['半吉', '胆识过人，但得失难料'],
  ['大吉', '德高望重，诸事顺遂'],
  ['凶', '多才多艺，但难专一成事'],
  ['半吉', '表面平顺，暗中有消耗'],
  ['凶', '刚强难展，困境较多'],
  ['大吉', '顺势而行，事业通达'],
  ['凶', '外出多阻，起伏艰难'],
  ['大吉', '进取有成，福及子孙'],
  ['大吉', '德才兼备，名望很高'],
  ['凶', '吉凶交错，辛劳不息'],
  ['半吉', '一成一败，盈满有险'],
  ['半吉', '盛衰交替，中途有挫折'],
  ['吉', '有远见，理想可以实现'],
  ['半吉', '前途多忧，盛衰参半'],
  ['凶', '多难不断，难以成功'],
  ['凶', '外表风光，内里辛苦'],
  ['凶', '历经艰辛，四处受阻'],
  ['吉', '历经磨砺，终得荣显'],
  ['半吉', '先苦后甜，晚年有福'],
  ['凶', '意志衰退，容易愁苦'],
  ['凶', '争夺纷扰，方向不明'],
  ['吉', '名利双收，修德则安'],
  ['凶', '根基虚弱，容易衰退'],
  ['大吉', '身心康泰，富贵安稳'],
  ['凶', '亲人离散，孤独烦恼'],
  ['大吉', '长寿光明，家庭兴旺'],
  ['凶', '内外不和，欲多失福'],
  ['吉', '贵人相助，心愿达成'],
  ['吉', '稳健发展，名利兼得'],
  ['凶', '动荡不安，外界多难'],
  ['凶', '家运衰退，晚年寂寞'],
  ['半吉', '劳心多、实效少'],
  ['凶', '先乐后苦'],
  ['半吉', '志高力薄，尚得平安'],
  ['凶', '逆境较多，衣食勉强'],
  ['半吉', '守成可安，冒进受挫'],
  ['凶', '辛劳多、收获少'],
  ['半吉', '前半生顺利，后半生要求稳'],
  ['半吉', '中年得意，晚年平淡'],
  ['凶', '身心疲惫，难以挽回'],
  ['凶', '困难较多，退守为安'],
  ['大吉', '返本归元，生机旺盛'],
];

export const ROLE: Record<WuGeItem['key'], string> = {
  tian: '由姓氏决定，代表祖上和长辈，对个人运势影响较小',
  ren: '主格，代表你的性格和一生的核心运势（最重要）',
  di: '代表前半生（青少年时期）、家庭和晚辈',
  wai: '代表人际关系、社交和外界助力',
  zong: '代表后半生（中晚年）的整体运势',
};
const TITLE: Record<WuGeItem['key'], WuGeItem['title']> = { tian: '天格', ren: '人格', di: '地格', wai: '外格', zong: '总格' };
const WEIGHT: Record<WuGeItem['key'], number> = { tian: 5, ren: 30, di: 20, wai: 10, zong: 20 };
const LUCK_VALUE: Record<NameLuck, number> = { 大吉: 1, 吉: 0.85, 半吉: 0.6, 凶: 0.3, 大凶: 0.1 };

function reduce81(n: number): number {
  let x = n;
  while (x > 81) x -= 80;
  return Math.max(1, x);
}

/** 数理五行：尾数 1、2 木；3、4 火；5、6 土；7、8 金；9、0 水 */
export function numberWuXing(n: number): WuXing {
  const d = n % 10;
  return d === 1 || d === 2 ? '木' : d === 3 || d === 4 ? '火' : d === 5 || d === 6 ? '土' : d === 7 || d === 8 ? '金' : '水';
}

function relation(from: WuXing, to: WuXing): 'sheng' | 'same' | 'ke' | 'beSheng' | 'beKe' {
  if (from === to) return 'same';
  if (SHENG[from] === to) return 'sheng';
  if (KE[from] === to) return 'ke';
  if (SHENG[to] === from) return 'beSheng';
  return 'beKe';
}

function sanCaiOf(tian: WuXing, ren: WuXing, di: WuXing): NameAnalysis['sanCai'] {
  const top = relation(tian, ren); // 天 → 人
  const bottom = relation(di, ren); // 地 → 人
  const supportive = (r: string) => r === 'sheng' || r === 'same';
  const hurt = (r: string) => r === 'ke';
  let luck: NameLuck;
  if (hurt(top) && hurt(bottom)) luck = '大凶';
  else if (hurt(top) || hurt(bottom)) luck = '凶';
  else if (supportive(top) && supportive(bottom)) luck = '大吉';
  else if (supportive(top) || supportive(bottom)) luck = '吉';
  else luck = '半吉';
  const desc = (r: string, who: string) =>
    r === 'sheng' ? `${who}能扶持你` : r === 'same' ? `${who}和你同心` : r === 'ke' ? `${who}给你的压力较大` : r === 'beSheng' ? `你常要为${who}付出` : `你对${who}比较强势`;
  const descEn = (r: string, who: string) =>
    r === 'sheng'
      ? `${who} support you`
      : r === 'same'
        ? `${who} are on the same page as you`
        : r === 'ke'
          ? `${who} put considerable pressure on you`
          : r === 'beSheng'
            ? `you often give a lot to ${who}`
            : `you tend to be assertive with ${who}`;
  const cfgEn = [tian, ren, di].map((w) => WUXING_EN[w]).join('-');
  const text = isEn()
    ? `Three Talents ${cfgEn} (${LEVEL_EN[luck]}): Heaven to Person shows your relationship with elders and superiors: ${descEn(top, 'elders and superiors')}; ` +
      `Earth to Person shows your relationship with family and subordinates: ${descEn(bottom, 'family and subordinates')}.`
    : `三才配置「${tian}${ren}${di}」（${luck}）：天格到人格看你和长辈、上级的关系——${desc(top, '长辈和上级')}；` +
      `地格到人格看你和家人、下属的关系——${desc(bottom, '家人和下属')}。`;
  return { config: `${tian}${ren}${di}`, luck, text };
}

/** 拆分姓名：识别复姓（简体、繁体写法都认），名字 1–3 个字 */
export function splitName(fullName: string): { surname: string[]; given: string[] } {
  const chars = Array.from(fullName.replace(/\s/g, ''));
  if (chars.length < 2 || chars.length > 5 || chars.some((c) => !/\p{Script=Han}/u.test(c))) {
    throw new BirthInputError('请输入 2–5 个汉字的姓名', 'name');
  }
  const sLen = chars.length >= 3 && isCompoundSurname(chars.slice(0, 2)) ? 2 : 1;
  return { surname: chars.slice(0, sLen), given: chars.slice(sLen) };
}

function nameChar(ch: string, unknown: string[]): NameChar {
  const strokes = STROKES.get(ch);
  if (strokes === undefined) unknown.push(ch);
  return { char: ch, traditional: TRAD.get(ch) ?? ch, strokes: strokes ?? 10 };
}

/** 姓名测试。输入不合法时抛出 Error（message 可直接展示） */
export function analyzeName(fullName: string, chart?: BaziChart): NameAnalysis {
  const { surname, given } = splitName(fullName);
  const unknownChars: string[] = [];
  const S = surname.map((c) => nameChar(c, unknownChars));
  const G = given.map((c) => nameChar(c, unknownChars));
  const s = S.map((c) => c.strokes);
  const g = G.map((c) => c.strokes);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  const tian = S.length === 2 ? s[0] + s[1] : s[0] + 1;
  const ren = s[s.length - 1] + g[0];
  const di = G.length === 1 ? g[0] + 1 : sum(g);
  const zong = sum(s) + sum(g);
  const wai = zong - ren + (S.length === 1 ? 1 : 0) + (G.length === 1 ? 1 : 0);

  const raw: Record<WuGeItem['key'], number> = { tian, ren, di, wai, zong };
  // 单姓单名的外格固定为 2，传统上不作重点参考，不计入总分
  const fixedWai = S.length === 1 && G.length === 1;
  const en = isEn();
  const wuGe: WuGeItem[] = (['tian', 'ren', 'di', 'wai', 'zong'] as const).map((key) => {
    const n = raw[key];
    const [luck, meaningZh] = SHU_LI[reduce81(n) - 1];
    const meaning = en ? SHU_LI_EN[reduce81(n) - 1] : meaningZh;
    const role = en
      ? key === 'wai' && fixedWai
        ? `${ROLE_EN.wai} (with a one-character surname and given name, the Outer Grid is always 2; for reference only)`
        : ROLE_EN[key]
      : key === 'wai' && fixedWai
        ? `${ROLE.wai}（单姓单名外格固定为 2，仅作参考）`
        : ROLE[key];
    return { key, title: TITLE[key], number: n, wuXing: numberWuXing(n), luck, meaning, role };
  });
  const byKey = (k: WuGeItem['key']) => wuGe.find((x) => x.key === k)!;
  const sanCai = sanCaiOf(byKey('tian').wuXing, byKey('ren').wuXing, byKey('di').wuXing);

  const weightOf = (k: WuGeItem['key']) => (k === 'wai' && fixedWai ? 0 : WEIGHT[k]);
  const weightSum = wuGe.reduce((acc, x) => acc + weightOf(x.key), 0);
  let score =
    (wuGe.reduce((acc, x) => acc + weightOf(x.key) * LUCK_VALUE[x.luck], 0) / weightSum) * 85 +
    15 * LUCK_VALUE[sanCai.luck];

  let baZi: NameAnalysis['baZi'];
  if (chart) {
    const fav = [...chart.favorable.yongShen, ...chart.favorable.xiShen];
    const ji = chart.favorable.jiShen;
    const renWx = byKey('ren').wuXing;
    const nameWx = [byKey('tian').wuXing, renWx, byKey('di').wuXing, byKey('zong').wuXing];
    const helps = nameWx.filter((w) => fav.includes(w));
    let match: Luck;
    let text: string;
    const ws = (xs: WuXing[]) => listEn(xs.map((w) => WUXING_EN[w]));
    if (fav.includes(renWx)) {
      match = 'good';
      text = en
        ? `Your name's core element (Person Grid) is ${WUXING_EN[renWx]}, exactly what your chart needs, so it helps strengthen you.`
        : `名字的核心五行（人格）是「${renWx}」，正是你命里需要的，能帮你补足力量。`;
      score += 8;
    } else if (ji.includes(renWx)) {
      match = 'bad';
      text = en
        ? `Your name's core element (Person Grid) is ${WUXING_EN[renWx]}, which your chart should limit; when choosing a name, consider numbers that carry ${ws(chart.favorable.yongShen)}.`
        : `名字的核心五行（人格）是「${renWx}」，是你命里要少碰的，起名时可以考虑换成带「${chart.favorable.yongShen.join('、')}」的数理。`;
      score -= 8;
    } else if (helps.length) {
      match = 'neutral';
      text = en
        ? `Your name contains ${ws(Array.from(new Set(helps)))}, which helps somewhat, but its core Person Grid element, ${WUXING_EN[renWx]}, has only a neutral effect.`
        : `名字里有「${Array.from(new Set(helps)).join('、')}」，对你有一定帮助，但核心的人格五行「${renWx}」作用一般。`;
      score += 2;
    } else {
      match = 'neutral';
      text = en
        ? `Your name's elements have little to do with the ${ws(chart.favorable.yongShen)} your chart needs, so the effect is neutral.`
        : `名字的五行和你命里需要的「${chart.favorable.yongShen.join('、')}」关系不大，影响中性。`;
    }
    baZi = { yongShen: chart.favorable.yongShen, match, text };
  }
  score = Math.round(Math.max(20, Math.min(99, score)));

  const counted = wuGe.filter((x) => weightOf(x.key) > 0);
  const good = counted.filter((x) => x.luck === '大吉' || x.luck === '吉').map((x) => x.title);
  const bad = counted.filter((x) => x.luck === '凶' || x.luck === '大凶').map((x) => x.title);
  const renItem = byKey('ren');
  const grid = (xs: string[]) => listEn(xs.map((x) => MISC_EN[x] ?? x));
  const summary = en
    ? `"${fullName}" scores ${score} on the Five Grids. The most important, the Person Grid, is ${renItem.number} (${LEVEL_EN[renItem.luck]}): ${renItem.meaning}. ` +
      (good.length ? `${grid(good)} ${good.length > 1 ? 'are' : 'is'} auspicious; ` : '') +
      (bad.length ? `${grid(bad)} ${bad.length > 1 ? 'are' : 'is'} weaker; ` : '') +
      `the Three Talents are ${LEVEL_EN[sanCai.luck].toLowerCase()}. ` +
      "Name analysis is a traditional cultural reference; what matters more is a name's meaning and your own effort."
    : `「${fullName}」五格综合 ${score} 分。最重要的人格是 ${renItem.number}（${renItem.luck}）：${renItem.meaning}。` +
      (good.length ? `${good.join('、')}是吉数；` : '') +
      (bad.length ? `${bad.join('、')}偏弱，` : '') +
      `三才配置${sanCai.luck}。` +
      '姓名学属于传统文化参考，名字好不好，更重要的是寓意和你自己的努力。';

  return { surname: S, given: G, wuGe, sanCai, baZi, score, summary, unknownChars: Array.from(new Set(unknownChars)) };
}
