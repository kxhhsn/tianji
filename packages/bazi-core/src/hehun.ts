import { GAN_HE, KE, SHENG, isChong, isGanChong, isGanHe, isHai, isLiuHe, isSanHe, isXing } from './constants';
import type { BaziChart, HeHunItem, HeHunResult, Luck, WuXing } from './types';
import { isEn } from './lang';
import { COLOR_EN, GAN_EN, LEVEL_EN, NAYIN_EN, WUXING_EN, ZHI_EN, ZODIAC_EN, cap, listEn, withArticle } from './en/terms';

const NAYIN_WUXING = (naYin: string): WuXing => naYin.slice(-1) as WuXing;

function luckOf(score: number, max: number): Luck {
  const r = score / max;
  if (r >= 0.7) return 'good';
  if (r <= 0.4) return 'bad';
  return 'neutral';
}

function name(chart: BaziChart, fallback: string) {
  return chart.input.name?.trim() || fallback;
}

/** 八字合婚：a、b 无顺序要求，但文案里按"甲方/乙方" */
export function computeHeHun(a: BaziChart, b: BaziChart): HeHunResult {
  const en = isEn();
  const A = name(a, en ? 'A' : '甲方');
  const B = name(b, en ? 'B' : '乙方');
  const items: HeHunItem[] = [];
  const T = (zh: string, e: string) => (en ? e : zh);
  const w = (x: WuXing) => (en ? WUXING_EN[x] : x);
  const ws = (xs: WuXing[]) => (en ? listEn(xs.map((x) => WUXING_EN[x])) : xs.join('、'));

  // 1. 生肖（年支）
  {
    const za = a.pillars[0].zhi;
    const zb = b.pillars[0].zhi;
    let score = 10;
    let detail = T(`${A}属${a.shengXiao}，${B}属${b.shengXiao}，`, `${A} is ${withArticle(ZODIAC_EN[a.shengXiao])} and ${B} ${withArticle(ZODIAC_EN[b.shengXiao])}: `);
    if (isLiuHe(za, zb)) { score = 15; detail += T('生肖六合，天生投缘，相处融洽。', 'a Six Harmony pair, a natural affinity and an easy rapport.'); }
    else if (isSanHe(za, zb)) { score = 14; detail += T('生肖三合，志趣相投，彼此扶持。', 'a Three Harmony pair with shared interests who support each other.'); }
    else if (isChong(za, zb)) { score = 4; detail += T('生肖相冲，性格差异较大，需要更多包容。', 'clashing signs with quite different personalities, so more patience is needed.'); }
    else if (isHai(za, zb)) { score = 6; detail += T('生肖相害，容易因小事产生隔阂。', 'harming signs: small things can drive a wedge between you.'); }
    else if (isXing(za, zb)) { score = 7; detail += T('生肖相刑，相处中易互相较劲。', 'punishing signs: you tend to compete with each other.'); }
    else detail += T('生肖无冲无合，关系平和。', 'no clash and no harmony, a calm relationship.');
    items.push({ key: 'shengXiao', title: T('生肖配对', 'Zodiac match'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  // 2. 日干（本人）
  {
    const ga = a.dayMaster.gan;
    const gb = b.dayMaster.gan;
    const wa = a.dayMaster.wuXing;
    const wb = b.dayMaster.wuXing;
    let score = 12;
    let detail = T(
      `${A}日主${ga}${wa}，${B}日主${gb}${wb}，`,
      `${A}'s Day Master is ${GAN_EN[ga]} ${WUXING_EN[wa]} and ${B}'s is ${GAN_EN[gb]} ${WUXING_EN[wb]}: `,
    );
    if (isGanHe(ga, gb)) {
      const hua = GAN_HE.find((g) => g.pair.includes(ga) && g.pair.includes(gb))!.wuXing;
      score = 20; detail += T(`天干${ga}${gb}相合（化${hua}），彼此吸引，心意相通，是合婚中的上佳组合。`, `the stems ${GAN_EN[ga]} and ${GAN_EN[gb]} combine (into ${WUXING_EN[hua]}), a mutual attraction and meeting of minds, one of the best pairings.`);
    } else if (SHENG[wa] === wb || SHENG[wb] === wa) {
      score = 16; detail += T(`五行相生，一方能滋养、成就另一方。`, 'the elements feed each other, so one nurtures and uplifts the other.');
    } else if (wa === wb) {
      score = 12; detail += T('五行相同，性格相近，容易理解对方，但也容易互不相让。', "the same element: similar natures that understand each other easily, but neither likes to give way.");
    } else if (isGanChong(ga, gb)) {
      score = 5; detail += T('天干相冲，观念差异明显，需要求同存异。', 'the stems clash: clearly different outlooks, so seek common ground and accept differences.');
    } else if (KE[wa] === wb || KE[wb] === wa) {
      score = 8; detail += T('五行相克，一方易对另一方形成压力，相处中宜多尊重。', 'one element controls the other, so one partner may put pressure on the other; show each other more respect.');
    }
    items.push({ key: 'dayGan', title: T('日主关系', 'Day Masters'), score, maxScore: 20, luck: luckOf(score, 20), detail });
  }

  // 3. 日支（夫妻宫）
  {
    const za = a.pillars[2].zhi;
    const zb = b.pillars[2].zhi;
    let score = 12;
    let detail = T(`夫妻宫${za}与${zb}，`, `Spouse Palaces ${ZHI_EN[za]} and ${ZHI_EN[zb]}: `);
    if (isLiuHe(za, zb)) { score = 20; detail += T('六合，家庭生活和谐，彼此依恋。', 'Six Harmony, a harmonious home life and deep attachment.'); }
    else if (isSanHe(za, zb)) { score = 17; detail += T('三合，婚后同心协力。', 'Three Harmony, pulling together after marriage.'); }
    else if (isChong(za, zb)) { score = 4; detail += T('相冲，婚后易有分歧或聚少离多，需多经营。', 'a clash, so disagreements or time apart may follow marriage; the relationship needs extra care.'); }
    else if (isHai(za, zb) || isXing(za, zb)) { score = 7; detail += T('刑害，生活习惯上容易有摩擦。', 'punishment or harm, so daily habits may rub against each other.'); }
    else if (za === zb) { score = 13; detail += T('相同，生活节奏相近。', 'the same branch, with similar rhythms of life.'); }
    else detail += T('无冲无合，关系平稳。', 'no clash and no harmony, a steady relationship.');
    items.push({ key: 'dayZhi', title: T('夫妻宫', 'Spouse Palace'), score, maxScore: 20, luck: luckOf(score, 20), detail });
  }

  // 4. 五行互补：一方喜用是否为另一方的旺五行
  {
    const favA = [...a.favorable.yongShen, ...a.favorable.xiShen];
    const favB = [...b.favorable.yongShen, ...b.favorable.xiShen];
    const strongA = topWuXing(a);
    const strongB = topWuXing(b);
    const aGetsFromB = favA.filter((w) => strongB.includes(w));
    const bGetsFromA = favB.filter((w) => strongA.includes(w));
    const jiHitA = a.favorable.jiShen.filter((w) => strongB.includes(w));
    const jiHitB = b.favorable.jiShen.filter((w) => strongA.includes(w));
    let score = 10 + aGetsFromB.length * 4 + bGetsFromA.length * 4 - jiHitA.length * 3 - jiHitB.length * 3;
    score = Math.max(2, Math.min(20, score));
    const parts: string[] = [];
    if (aGetsFromB.length) parts.push(T(`${B}五行中${aGetsFromB.join('、')}较旺，正是${A}所喜`, `${B} is strong in ${ws(aGetsFromB)}, which ${A} favors`));
    if (bGetsFromA.length) parts.push(T(`${A}五行中${bGetsFromA.join('、')}较旺，正是${B}所喜`, `${A} is strong in ${ws(bGetsFromA)}, which ${B} favors`));
    if (jiHitA.length) parts.push(T(`${B}的${jiHitA.join('、')}偏旺，为${A}所忌`, `${B}'s strong ${ws(jiHitA)} is unfavorable for ${A}`));
    if (jiHitB.length) parts.push(T(`${A}的${jiHitB.join('、')}偏旺，为${B}所忌`, `${A}'s strong ${ws(jiHitB)} is unfavorable for ${B}`));
    const detail = parts.length
      ? en
        ? `${cap(parts.join('; '))}.`
        : parts.join('；') + '。'
      : T('双方五行互补关系一般，相互影响不大。', "Your elements complement each other only modestly and don't affect each other much.");
    items.push({ key: 'wuXing', title: T('五行互补', 'Element balance'), score, maxScore: 20, luck: luckOf(score, 20), detail });
  }

  // 5. 年柱纳音
  {
    const na = a.pillars[0].naYin;
    const nb = b.pillars[0].naYin;
    const wa = NAYIN_WUXING(na);
    const wb = NAYIN_WUXING(nb);
    let score = 6;
    let detail = T(`${A}为${na}命，${B}为${nb}命，`, `${A}'s Nayin is ${NAYIN_EN[na] ?? na} and ${B}'s is ${NAYIN_EN[nb] ?? nb}: `);
    if (SHENG[wa] === wb || SHENG[wb] === wa) { score = 10; detail += T('纳音相生，主家运兴旺。', 'the Nayin elements feed each other, a sign of a thriving household.'); }
    else if (wa === wb) { score = 7; detail += T('纳音同属，比和平稳。', 'the same Nayin element, steady and harmonious.'); }
    else { score = 3; detail += T('纳音相克，宜多包容互让。', 'the Nayin elements conflict, so be tolerant and give way to each other.'); }
    items.push({ key: 'naYin', title: T('纳音五行', 'Nayin'), score, maxScore: 10, luck: luckOf(score, 10), detail });
  }

  // 6. 喜用神一致性
  {
    const ya = a.favorable.yongShen[0];
    const yb = b.favorable.yongShen[0];
    let score = 9;
    let detail: string;
    if (ya === yb) { score = 15; detail = T(`双方用神同为${ya}，人生方向与偏好一致，容易同频共振。`, `You both have ${w(ya)} as the Useful element: aligned directions and preferences, easily in sync.`); }
    else if (b.favorable.jiShen.includes(ya) && a.favorable.jiShen.includes(yb)) {
      score = 4; detail = T(`${A}所需的${ya}恰为${B}所忌，反之亦然，在居住地、生活方式选择上可能分歧较多。`, `The ${w(ya)} that ${A} needs is unfavorable for ${B}, and vice versa, so you may disagree about where and how to live.`);
    } else if (SHENG[ya] === yb || SHENG[yb] === ya) {
      score = 12; detail = T(`${A}用${ya}、${B}用${yb}，用神相生，能相互成就。`, `${A} uses ${w(ya)} and ${B} uses ${w(yb)}: the Useful elements feed each other, so you help each other succeed.`);
    } else {
      detail = T(`${A}用${ya}、${B}用${yb}，需求不同，可各取所需、互相尊重。`, `${A} uses ${w(ya)} and ${B} uses ${w(yb)}: different needs, so each can take what suits them, with mutual respect.`);
    }
    items.push({ key: 'yongShen', title: T('喜用协调', 'Favorable elements'), score, maxScore: 15, luck: luckOf(score, 15), detail });
  }

  const total = items.reduce((s, i) => s + i.score, 0);
  const max = items.reduce((s, i) => s + i.maxScore, 0);
  const score = Math.round((total / max) * 100);
  const level: HeHunResult['level'] =
    score >= 85 ? '上等婚' : score >= 72 ? '中上婚' : score >= 58 ? '中等婚' : score >= 45 ? '中下婚' : '下等婚';

  const best = [...items].sort((x, y) => y.score / y.maxScore - x.score / x.maxScore)[0];
  const goodTitles = items.filter((i) => i.luck === 'good').map((i) => i.title);
  const badTitles = items.filter((i) => i.luck === 'bad').map((i) => i.title);
  const lower = (xs: string[]) => listEn(xs.map((x) => x.toLowerCase()));
  const summary = en
    ? `Overall compatibility: ${score} points, a "${LEVEL_EN[level]}". ` +
      (goodTitles.length ? `You match well on ${lower(goodTitles)}; ` : `Your scores are fairly even, with ${best.title.toLowerCase()} the strongest; `) +
      (badTitles.length ? `pay more attention to ${lower(badTitles)}.` : 'there are no obvious weak spots overall.')
    : `合婚综合 ${score} 分，属「${level}」。` +
      (goodTitles.length ? `${goodTitles.join('、')}方面相合度高，` : `各项相合度较为平均，相对较好的是${best.title}，`) +
      (badTitles.length ? `需要多加留意的是${badTitles.join('、')}。` : '整体没有明显硬伤。');

  const advice: string[] = [];
  if (items.find((i) => i.key === 'dayZhi')!.luck === 'bad')
    advice.push(T('婚后宜多安排共同时间，遇到分歧冷静沟通，不翻旧账。', "Make time together after marriage, talk calmly through disagreements, and don't bring up old grievances."));
  if (items.find((i) => i.key === 'shengXiao')!.luck === 'bad')
    advice.push(T('生肖相冲多表现为性格差异，学会欣赏对方与自己的不同。', 'Clashing zodiac signs usually show up as personality differences; learn to appreciate how you differ.'));
  if (items.find((i) => i.key === 'wuXing')!.luck === 'good')
    advice.push(T('五行互补，两人在一起能取长补短，适合共同创业或规划。', "Your elements complement each other, so together you cover each other's gaps; good for building or planning something together."));
  const sharedColors = a.favorable.luckyColors.filter((c) => b.favorable.luckyColors.includes(c));
  if (sharedColors.length)
    advice.push(
      T(
        `双方共同的幸运色为${sharedColors.join('、')}，可用于婚房布置。`,
        `Your shared lucky colors are ${listEn(sharedColors.map((c) => COLOR_EN[c] ?? c))}; use them when decorating your home.`,
      ),
    );
  advice.push(T('合婚分数仅反映传统命理视角，真正的感情靠彼此理解、信任与经营。', 'The compatibility score reflects only the traditional view; real love is built on understanding, trust and effort.'));

  return { score, level, summary, items, advice };
}

function topWuXing(chart: BaziChart): WuXing[] {
  const p = chart.wuXing.percent;
  return (Object.keys(p) as WuXing[]).filter((w) => p[w] >= 24);
}
