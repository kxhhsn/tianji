/**
 * 命盘并排对比 + 双人合盘（朋友 / 合伙 / 亲子 / 同事）。合婚另见 hehun.ts。
 */
import { KE, SHENG, WUXINGS, isChong, isHai, isLiuHe, isSanHe, isXing, shiShenOf } from './constants';
import { computeGeJu } from './geju';
import { topShiShen } from './readings';
import type {
  BaziChart,
  ChartCompare,
  ChartCompareRow,
  Luck,
  RelationItem,
  RelationResult,
  RelationType,
  ShiShen,
  WuXing,
} from './types';
import { isEn } from './lang';
import { ADVICE_EN, TYPE_LABEL_EN } from './en/misc';
import { GE_JU_EN, NAYIN_EN, SHI_SHEN_EN, STRENGTH_EN, WUXING_EN, ZODIAC_EN, cap, ganZhiEn, listEn, withArticle } from './en/terms';

const LEVEL_EN_REL: Record<string, string> = {
  非常契合: 'highly compatible', 比较契合: 'quite compatible', 一般: 'average', 需要磨合: 'needs work', 差异较大: 'very different',
};

const nameOf = (c: BaziChart, fallback: string) => c.input.name?.trim() || fallback;
const strongLevels = ['从强', '身强', '偏强'];
const weakLevels = ['从弱', '身弱', '偏弱'];

function strongWuXing(c: BaziChart): WuXing[] {
  return WUXINGS.filter((w) => c.wuXing.percent[w] >= 24);
}

// ───────────────────────── 命盘对比 ─────────────────────────

export function compareCharts(a: BaziChart, b: BaziChart): ChartCompare {
  const en = isEn();
  const A = nameOf(a, en ? 'A' : '甲');
  const B = nameOf(b, en ? 'B' : '乙');
  const ga = computeGeJu(a);
  const gb = computeGeJu(b);
  /** 元素名 / 元素列表 */
  const w = (x: WuXing) => (en ? WUXING_EN[x] : x);
  const ws = (xs: WuXing[]) => (en ? listEn(xs.map((x) => WUXING_EN[x])) : xs.join('、'));
  /** same 按原始值判断，显示值按语言翻译 */
  const row = (key: string, label: string, labelEn: string, va: string, vb: string, tr?: (v: string) => string): ChartCompareRow => ({
    key,
    label: en ? labelEn : label,
    a: en && tr ? tr(va) : va,
    b: en && tr ? tr(vb) : vb,
    same: va === vb,
  });
  const wList = (v: string) => (v === '—' || v === '无' ? (v === '无' ? 'none' : v) : listEn(v.split('、').map((x) => WUXING_EN[x as WuXing] ?? x)));
  const rows: ChartCompareRow[] = [
    row('shengXiao', '生肖', 'Zodiac', a.shengXiao, b.shengXiao, (v) => ZODIAC_EN[v] ?? v),
    row('dayPillar', '日柱', 'Day pillar', a.pillars[2].ganZhi, b.pillars[2].ganZhi, ganZhiEn),
    row('dayMaster', '日主', 'Day Master', a.dayMaster.title, b.dayMaster.title),
    row('strength', '旺衰', 'Strength', a.strength.level, b.strength.level, (v) => STRENGTH_EN[v as keyof typeof STRENGTH_EN] ?? v),
    row('geju', '格局', 'Structure', ga.name, gb.name, (v) => GE_JU_EN[v] ?? v),
    row('yong', '用神', 'Useful element', a.favorable.yongShen.join('、'), b.favorable.yongShen.join('、'), wList),
    row('xi', '喜神', 'Favorable element', a.favorable.xiShen.join('、') || '—', b.favorable.xiShen.join('、') || '—', wList),
    row('ji', '忌神', 'Unfavorable element', a.favorable.jiShen.join('、') || '—', b.favorable.jiShen.join('、') || '—', wList),
    row('strongest', '最旺五行', 'Strongest element', a.wuXing.strongest, b.wuXing.strongest, wList),
    row('missing', '缺失五行', 'Missing elements', a.wuXing.missing.join('、') || '无', b.wuXing.missing.join('、') || '无', wList),
    row('top', '突出十神', 'Leading Ten Gods', topShiShen(a, 2).join('、'), topShiShen(b, 2).join('、'), (v) =>
      listEn(v.split('、').map((x) => SHI_SHEN_EN[x as ShiShen] ?? x)),
    ),
    row('naYin', '年命纳音', 'Year Nayin', a.pillars[0].naYin, b.pillars[0].naYin, (v) => NAYIN_EN[v] ?? v),
  ];
  const wuXing = WUXINGS.map((x) => ({ wuXing: x, a: a.wuXing.percent[x], b: b.wuXing.percent[x] }));

  const highlights: string[] = [];
  const wa = a.dayMaster.wuXing;
  const wb = b.dayMaster.wuXing;
  const H = (zh: string, enText: string) => highlights.push(en ? enText : zh);
  if (wa === wb)
    H(`你们的本命元素都是「${wa}」：脾气相近，容易理解彼此，但也容易互不相让。`, `You share the same core element, ${w(wa)}: similar temperaments that understand each other easily, but neither likes to back down.`);
  else if (SHENG[wa] === wb)
    H(
      `${A}的「${wa}」生${B}的「${wb}」：${A}更像付出、支持的一方，${B}容易从${A}身上得到力量。`,
      `${A}'s ${w(wa)} feeds ${B}'s ${w(wb)}: ${A} tends to be the giving, supportive one, and ${B} draws strength from ${A}.`,
    );
  else if (SHENG[wb] === wa)
    H(
      `${B}的「${wb}」生${A}的「${wa}」：${B}更像付出、支持的一方，${A}容易从${B}身上得到力量。`,
      `${B}'s ${w(wb)} feeds ${A}'s ${w(wa)}: ${B} tends to be the giving, supportive one, and ${A} draws strength from ${B}.`,
    );
  else if (KE[wa] === wb)
    H(
      `${A}的「${wa}」克${B}的「${wb}」：${A}在关系里更强势，${B}有时会觉得被管着。`,
      `${A}'s ${w(wa)} controls ${B}'s ${w(wb)}: ${A} is more dominant in the relationship, and ${B} may sometimes feel managed.`,
    );
  else if (KE[wb] === wa)
    H(
      `${B}的「${wb}」克${A}的「${wa}」：${B}在关系里更强势，${A}有时会觉得被管着。`,
      `${B}'s ${w(wb)} controls ${A}'s ${w(wa)}: ${B} is more dominant in the relationship, and ${A} may sometimes feel managed.`,
    );

  const giveAtoB = b.favorable.yongShen.filter((x) => strongWuXing(a).includes(x));
  const giveBtoA = a.favorable.yongShen.filter((x) => strongWuXing(b).includes(x));
  if (giveBtoA.length)
    H(
      `${B}身上「${giveBtoA.join('、')}」很旺，正好是${A}最需要的：和${B}在一起，${A}会觉得舒服、被支持。`,
      `${B} has plenty of ${ws(giveBtoA)}, exactly what ${A} needs most: with ${B}, ${A} feels comfortable and supported.`,
    );
  if (giveAtoB.length)
    H(
      `${A}身上「${giveAtoB.join('、')}」很旺，正好是${B}最需要的：和${A}在一起，${B}会觉得舒服、被支持。`,
      `${A} has plenty of ${ws(giveAtoB)}, exactly what ${B} needs most: with ${A}, ${B} feels comfortable and supported.`,
    );
  const hurtA = a.favorable.jiShen.filter((x) => strongWuXing(b).includes(x));
  const hurtB = b.favorable.jiShen.filter((x) => strongWuXing(a).includes(x));
  if (hurtA.length)
    H(
      `${B}的「${hurtA.join('、')}」偏旺，恰好是${A}要少碰的，相处久了${A}可能会觉得累或有压力。`,
      `${B}'s strong ${ws(hurtA)} is just what ${A} should limit, so over time ${A} may feel tired or pressured.`,
    );
  if (hurtB.length)
    H(
      `${A}的「${hurtB.join('、')}」偏旺，恰好是${B}要少碰的，相处久了${B}可能会觉得累或有压力。`,
      `${A}'s strong ${ws(hurtB)} is just what ${B} should limit, so over time ${B} may feel tired or pressured.`,
    );

  const sa = strongLevels.includes(a.strength.level);
  const sb = strongLevels.includes(b.strength.level);
  const ka = weakLevels.includes(a.strength.level);
  const kb = weakLevels.includes(b.strength.level);
  if (sa && sb)
    H('你们两个都很有主见，遇事容易各执己见，提前说好谁拍板会省很多事。', "You both have strong opinions and tend to dig in; agreeing in advance on who makes the final call saves a lot of trouble.");
  else if (ka && kb)
    H('你们两个都比较随和，相处舒服；但遇到大事时，要有人站出来拿主意。', "You're both easygoing and comfortable together, but when big decisions come, someone needs to step up.");
  else if ((sa && kb) || (ka && sb))
    H(
      `${sa ? A : B}能量偏强、${sa ? B : A}偏弱：一个主导一个配合，分工明确反而很合拍。`,
      `${sa ? A : B} has stronger energy and ${sa ? B : A} softer: one leads and one supports, and clear roles make you a good fit.`,
    );

  if (a.favorable.yongShen[0] === b.favorable.yongShen[0]) {
    H(
      `你们最需要的五行一样（都是「${a.favorable.yongShen[0]}」），对生活环境、发展方向的偏好容易一致。`,
      `You both need the same element most (${w(a.favorable.yongShen[0])}), so you tend to agree on lifestyle and direction.`,
    );
  }
  const za = a.pillars[0].zhi;
  const zb = b.pillars[0].zhi;
  const zA = en ? ZODIAC_EN[a.shengXiao] : a.shengXiao;
  const zB = en ? ZODIAC_EN[b.shengXiao] : b.shengXiao;
  if (isLiuHe(za, zb) || isSanHe(za, zb)) H(`生肖${a.shengXiao}和${b.shengXiao}相合，天生投缘。`, `The ${zA} and the ${zB} are a harmonious pair: a natural affinity.`);
  else if (isChong(za, zb))
    H(`生肖${a.shengXiao}和${b.shengXiao}相冲，性格差异明显，多欣赏彼此的不同。`, `The ${zA} and the ${zB} clash: clear personality differences, so learn to appreciate them.`);

  return { rows, wuXing, highlights };
}

// ───────────────────────── 双人合盘 ─────────────────────────

export const TYPE_LABEL: Record<RelationType, string> = { friend: '朋友', partner: '合伙人', parentChild: '亲子', colleague: '同事' };

/** "A 是 B 的什么"（以 B 的日主看 A 的日主）→ 各关系类型下的得分（满分 20） */
const ROLE_SCORE: Record<RelationType, Record<ShiShen, number>> = {
  friend: { 比肩: 18, 劫财: 12, 正印: 17, 偏印: 13, 食神: 17, 伤官: 13, 正官: 12, 七杀: 8, 正财: 12, 偏财: 9 },
  partner: { 比肩: 16, 劫财: 8, 正印: 16, 偏印: 13, 食神: 16, 伤官: 13, 正官: 15, 七杀: 9, 正财: 15, 偏财: 12 },
  parentChild: { 比肩: 14, 劫财: 10, 正印: 20, 偏印: 14, 食神: 16, 伤官: 12, 正官: 14, 七杀: 8, 正财: 10, 偏财: 8 },
  colleague: { 比肩: 13, 劫财: 8, 正印: 16, 偏印: 13, 食神: 15, 伤官: 12, 正官: 16, 七杀: 10, 正财: 14, 偏财: 11 },
};

/** A 是 B 的 ss 时，这段关系的白话 */
function roleText(ss: ShiShen, A: string, B: string, type: RelationType): string {
  const parentChild = type === 'parentChild';
  switch (ss) {
    case '比肩':
      return `你们本命五行相同、阴阳也相同，是"同一类人"：志同道合、平起平坐${parentChild ? '，亲子之间更像朋友' : ''}；但都想做主，容易互不相让。`;
    case '劫财':
      return `你们本命五行相同但一阴一阳：互相欣赏又暗中较劲${type === 'partner' ? '，合伙时一定要把利益分清楚' : ''}。`;
    case '正印':
      return `${A}对${B}有"滋养"作用：${A}会自然地照顾、支持${B}，${B}在${A}身边会觉得安心。`;
    case '偏印':
      return `${A}能给${B}带来独特的启发和支持，但方式有时像说教，${B}偶尔会觉得被管得多。`;
    case '食神':
      return `${B}对${A}有"滋养"作用：${B}乐意为${A}付出，${A}的存在也让${B}心情放松、更有表现欲。`;
    case '伤官':
      return `${B}乐意为${A}付出，但${B}对${A}期望高、话也直，沟通时注意语气。`;
    case '正官':
      return `${A}对${B}有"约束"作用：${B}会敬重${A}，也愿意听${A}的安排，但会感到一些压力。`;
    case '七杀':
      return `${A}在${B}面前很强势，${B}容易感到压力；${A}多给${B}一点空间，关系会更舒服。`;
    case '正财':
      return `${B}在这段关系里更占主导，${A}更多是配合、出力的一方；只要分工清楚，彼此都舒服。`;
    case '偏财':
      return `${B}比较强势、主意多，${A}常常被${B}带着走；${B}要记得尊重${A}的想法。`;
  }
}

function roleTextEn(ss: ShiShen, A: string, B: string, type: RelationType): string {
  const parentChild = type === 'parentChild';
  switch (ss) {
    case '比肩':
      return `You share the same element and polarity, "the same kind of person": like-minded equals${parentChild ? ', more like friends than parent and child' : ''}; but you both want to lead, so neither backs down easily.`;
    case '劫财':
      return `You share the same element with opposite polarity: you admire each other yet compete quietly${type === 'partner' ? '; as business partners, keep interests clearly separated' : ''}.`;
    case '正印':
      return `${A} nurtures ${B}: ${A} naturally looks after and supports ${B}, and ${B} feels secure around ${A}.`;
    case '偏印':
      return `${A} brings ${B} unique inspiration and support, though sometimes in a preachy way, and ${B} may occasionally feel overmanaged.`;
    case '食神':
      return `${B} nurtures ${A}: ${B} is happy to give to ${A}, and ${A}'s presence helps ${B} relax and shine.`;
    case '伤官':
      return `${B} is happy to give to ${A}, but expects a lot and speaks bluntly, so mind your tone when you talk.`;
    case '正官':
      return `${A} provides structure for ${B}: ${B} respects ${A} and is willing to follow ${A}'s lead, though it brings some pressure.`;
    case '七杀':
      return `${A} is very forceful around ${B}, and ${B} can feel pressured; giving ${B} more space will make things easier.`;
    case '正财':
      return `${B} leads in this relationship while ${A} mostly cooperates and contributes; with clear roles, both are comfortable.`;
    case '偏财':
      return `${B} is assertive and full of ideas, and ${A} often goes along; ${B} should remember to respect ${A}'s views.`;
  }
}

function luckOf(score: number, max: number): Luck {
  const r = score / max;
  return r >= 0.7 ? 'good' : r <= 0.42 ? 'bad' : 'neutral';
}

export const ADVICE: Record<RelationType, string[]> = {
  friend: ['多一起做双方都喜欢的事，感情是在共同经历里攒起来的。', '有分歧时就事论事，别翻旧账。', '涉及借钱、合伙时，亲兄弟也要明算账。'],
  partner: ['合作前把出资、分工、分红、决策权和退出方式写进协议。', '一人主外一人主内，按各自的长处分工。', '定期对账、及时沟通，小问题别拖成大矛盾。'],
  parentChild: ['多鼓励、少比较，孩子的天赋往往在他喜欢的事情里。', '规矩讲清楚、讲道理，比命令更有效。', '留出专门的陪伴时间，听孩子把话说完。'],
  colleague: ['明确分工和职责边界，功劳和责任都说清楚。', '重要的事落到书面（邮件、文档），减少误会。', '多看对方的长处，互补比竞争更划算。'],
};

/**
 * 双人合盘。parentChild 时 a 为家长、b 为孩子；其他关系 a、b 无顺序要求。
 * 恋人/夫妻请用 computeHeHun。
 */
export function computeRelation(a: BaziChart, b: BaziChart, type: RelationType): RelationResult {
  const en = isEn();
  const A = nameOf(a, type === 'parentChild' ? (en ? 'the parent' : '家长') : en ? 'A' : '甲方');
  const B = nameOf(b, type === 'parentChild' ? (en ? 'the child' : '孩子') : en ? 'B' : '乙方');
  const items: RelationItem[] = [];
  const T = (zh: string, e: string) => (en ? e : zh);
  const w = (x: WuXing) => (en ? WUXING_EN[x] : x);
  const ws = (xs: WuXing[]) => (en ? listEn(xs.map((x) => WUXING_EN[x])) : xs.join('、'));

  // 1. 相处角色（日主十神关系）
  {
    const ss = shiShenOf(b.dayMaster.gan, a.dayMaster.gan);
    const score = ROLE_SCORE[type][ss];
    items.push({ key: 'role', title: T('相处角色', 'Roles'), score, maxScore: 20, luck: luckOf(score, 20), detail: en ? roleTextEn(ss, A, B, type) : roleText(ss, A, B, type) });
  }

  // 2. 生肖
  {
    const za = a.pillars[0].zhi;
    const zb = b.pillars[0].zhi;
    let score = 10;
    let detail = T(`${A}属${a.shengXiao}，${B}属${b.shengXiao}：`, `${cap(A)} is ${withArticle(ZODIAC_EN[a.shengXiao])} and ${B} ${withArticle(ZODIAC_EN[b.shengXiao])}: `);
    if (isLiuHe(za, zb)) { score = 15; detail += T('生肖六合，天生投缘，一见如故。', 'a Six Harmony pair, a natural affinity, like old friends from the start.'); }
    else if (isSanHe(za, zb)) { score = 14; detail += T('生肖三合，志趣相投，能互相扶持。', 'a Three Harmony pair with shared interests, able to support each other.'); }
    else if (za === zb) { score = 11; detail += T('生肖相同，习惯相近。', 'the same sign, with similar habits.'); }
    else if (isChong(za, zb)) { score = 5; detail += T('生肖相冲，性格和做事方式差异大，需要多包容。', 'clashing signs, with very different personalities and ways of working, so patience is needed.'); }
    else if (isHai(za, zb)) { score = 7; detail += T('生肖相害，容易因小事产生隔阂，有话直说更好。', 'harming signs: small things can create distance, so speak plainly.'); }
    else if (isXing(za, zb)) { score = 7; detail += T('生肖相刑，相处中容易较劲，各退一步。', 'punishing signs: you tend to butt heads, so meet each other halfway.'); }
    else detail += T('生肖无冲无合，关系平和。', 'no clash and no harmony, a calm relationship.');
    items.push({ key: 'shengXiao', title: T('生肖', 'Zodiac'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  // 3. 性格节奏（日支）
  {
    const za = a.pillars[2].zhi;
    const zb = b.pillars[2].zhi;
    let score = 10;
    let detail: string;
    if (isLiuHe(za, zb)) { score = 15; detail = T('你们的日支相合，生活节奏和处事习惯很合拍。', 'Your day branches combine: your daily rhythms and habits fit well together.'); }
    else if (isSanHe(za, zb)) { score = 13; detail = T('你们的日支半合，做事容易配合到一起。', 'Your day branches half-combine, so you work together easily.'); }
    else if (za === zb) { score = 11; detail = T('你们的日支相同，习惯相近，好沟通。', 'Your day branches are the same: similar habits and easy communication.'); }
    else if (isChong(za, zb)) { score = 5; detail = T('你们的日支相冲，生活节奏差异大，容易一个急一个慢，需要互相迁就。', 'Your day branches clash: very different rhythms, often one fast and one slow, so you need to accommodate each other.'); }
    else if (isHai(za, zb) || isXing(za, zb)) { score = 7; detail = T('你们的日支有刑害，相处中容易有小摩擦，学会就事论事。', 'Your day branches punish or harm each other, causing minor friction; stick to the issue at hand.'); }
    else detail = T('你们的生活节奏没有明显冲突，相处平稳。', 'Your rhythms do not clash noticeably, so things stay steady.');
    items.push({ key: 'rhythm', title: T('性格节奏', 'Rhythm'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  // 4. 五行互补
  {
    const aGets = a.favorable.yongShen.concat(a.favorable.xiShen).filter((w) => strongWuXing(b).includes(w));
    const bGets = b.favorable.yongShen.concat(b.favorable.xiShen).filter((w) => strongWuXing(a).includes(w));
    const aHurt = a.favorable.jiShen.filter((w) => strongWuXing(b).includes(w));
    const bHurt = b.favorable.jiShen.filter((w) => strongWuXing(a).includes(w));
    const score = Math.max(3, Math.min(20, 10 + (aGets.length + bGets.length) * 4 - (aHurt.length + bHurt.length) * 3));
    const parts: string[] = [];
    if (aGets.length) parts.push(T(`${B}的「${aGets.join('、')}」正是${A}需要的`, `${B}'s ${ws(aGets)} is just what ${A} needs`));
    if (bGets.length) parts.push(T(`${A}的「${bGets.join('、')}」正是${B}需要的`, `${A}'s ${ws(bGets)} is just what ${B} needs`));
    if (aHurt.length) parts.push(T(`${B}的「${aHurt.join('、')}」会让${A}有点累`, `${B}'s ${ws(aHurt)} can wear ${A} out a little`));
    if (bHurt.length) parts.push(T(`${A}的「${bHurt.join('、')}」会让${B}有点累`, `${A}'s ${ws(bHurt)} can wear ${B} out a little`));
    const detail = parts.length
      ? en
        ? `${cap(parts.join('; '))}.`
        : `${parts.join('；')}。`
      : T('你们在五行上互相影响不大，各有各的节奏。', "Your elements don't affect each other much; each of you has your own rhythm.");
    items.push({ key: 'wuXing', title: T('五行互补', 'Element balance'), score, maxScore: 20, luck: luckOf(score, 20), detail });
  }

  // 5. 目标方向（用神）
  {
    const ya = a.favorable.yongShen[0];
    const yb = b.favorable.yongShen[0];
    let score = 9;
    let detail: string;
    if (ya === yb) { score = 15; detail = T(`你们最需要的五行都是「${ya}」，对环境、方向的偏好一致，容易想到一块去。`, `You both need ${w(ya)} most, so you share preferences for surroundings and direction and tend to think alike.`); }
    else if (b.favorable.jiShen.includes(ya) && a.favorable.jiShen.includes(yb)) { score = 4; detail = T(`${A}需要的「${ya}」正是${B}要避开的，反之亦然：在选城市、选方向时容易有分歧，各取所需就好。`, `The ${w(ya)} that ${A} needs is what ${B} should avoid, and vice versa: you may disagree on where to live or which way to go, so let each take what suits them.`); }
    else if (SHENG[ya] === yb || SHENG[yb] === ya) { score = 12; detail = T(`你们需要的五行相生（${ya}与${yb}），能互相成就。`, `The elements you need feed each other (${w(ya)} and ${w(yb)}), so you can help each other succeed.`); }
    else detail = T(`${A}需要「${ya}」、${B}需要「${yb}」，方向不同但不冲突，互相尊重即可。`, `${cap(A)} needs ${w(ya)} and ${B} needs ${w(yb)}: different directions but no conflict, so just respect each other.`);
    items.push({ key: 'direction', title: T('目标方向', 'Direction'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  // 6. 主导关系（旺衰）
  {
    const sa = strongLevels.includes(a.strength.level);
    const sb = strongLevels.includes(b.strength.level);
    const ka = weakLevels.includes(a.strength.level);
    const kb = weakLevels.includes(b.strength.level);
    let score = 10;
    let detail: string;
    if ((sa && kb) || (ka && sb)) {
      score = type === 'parentChild' && sb && ka ? 9 : 14;
      detail = T(`${sa ? A : B}主意大、${sa ? B : A}更随和：一个拿主意一个配合，分工天然清楚。`, `${cap(sa ? A : B)} is decisive and ${sa ? B : A} more easygoing: one decides and one supports, so roles are naturally clear.`);
    } else if (sa && sb) {
      score = type === 'friend' ? 10 : 7;
      detail = T('你们都很有主见，容易各执己见；提前约定好谁负责拍板，能省掉很多争执。', 'You both have strong opinions and tend to dig in; agreeing in advance on who has the final say avoids many arguments.');
    } else if (ka && kb) {
      score = 10;
      detail = T('你们都偏随和，相处舒服；遇到大事要有人站出来拿主意，别互相推。', "You're both easygoing and comfortable together; when big things come up, someone needs to take charge instead of passing the buck.");
    } else detail = T('你们的主见程度差不多，有商有量，比较平衡。', 'You are about equally assertive and talk things through, a fairly balanced pair.');
    items.push({ key: 'lead', title: T('主导关系', 'Who leads'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  const total = items.reduce((s, i) => s + i.score, 0);
  const max = items.reduce((s, i) => s + i.maxScore, 0);
  const score = Math.round((total / max) * 100);
  const level: RelationResult['level'] =
    score >= 80 ? '非常契合' : score >= 68 ? '比较契合' : score >= 56 ? '一般' : score >= 45 ? '需要磨合' : '差异较大';

  const strengths = items.filter((i) => i.luck === 'good').map((i) => i.detail);
  const cautions = items.filter((i) => i.luck === 'bad').map((i) => i.detail);
  if (!strengths.length) strengths.push(items.slice().sort((x, y) => y.score / y.maxScore - x.score / x.maxScore)[0].detail);
  if (!cautions.length) cautions.push(T('没有明显的硬伤，日常多沟通就好。', 'No obvious weak spots; just keep communicating day to day.'));

  const label = en ? TYPE_LABEL_EN[type] : TYPE_LABEL[type];
  const good = level === '非常契合' || level === '比较契合';
  const summary = en
    ? `As ${label}, your compatibility is ${score} points (${LEVEL_EN_REL[level]}). ` +
      (good
        ? 'Things go fairly smoothly between you, and you can help each other succeed.'
        : level === '一般'
          ? 'You click in some ways and differ in others; with care, it gets better and better.'
          : 'Your differences are clear, so the relationship needs more understanding and ground rules.') +
      ' This is only a traditional reference; real relationships rest on trust and effort.'
    : `作为${label}，你们的契合度是 ${score} 分（${level}）。` +
      (good
        ? '你们在一起比较顺，能互相成就。'
        : level === '一般'
          ? '你们有合拍的地方也有差异，用心经营会越来越好。'
          : '你们差异比较明显，相处需要更多理解和规则。') +
      '这只是传统命理的参考，真实的关系靠彼此的信任和用心。';

  return { type, typeLabel: label, score, level, summary, items, strengths, cautions, advice: en ? ADVICE_EN[type] : ADVICE[type] };
}
