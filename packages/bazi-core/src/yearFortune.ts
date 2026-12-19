/**
 * 流年运程（某一年 + 12 个流月）与流年对比。
 * 分数与人生 K 线同源（computeLifeChart），保证两处看到的同一年分数一致。
 */
import { Solar } from 'lunar-typescript';
import { isChong, isLiuHe, shiShenOf } from './constants';
import { computeLifeChart } from './lifeChart';
import { WUXING_PLAIN } from './plainText';
import { taiSuiRelations } from './taiSui';
import { L, isEn } from './lang';
import { ASPECT_TEXT_EN, LEVEL_WORD_EN, SS_THEME_EN } from './en/fortune';
import { WUXING_PLAIN_EN } from './en/plainText';
import { TAI_SUI_EN, WUXING_EN, ZODIAC_EN, cap, ganZhiEn, listEn, withArticle } from './en/terms';
import type {
  BaziChart,
  DiZhi,
  FortuneAspect,
  FortuneLevel,
  LifeChartData,
  MonthFortuneItem,
  ShiShen,
  TianGan,
  YearCompare,
  YearFortune,
} from './types';

const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** 流年 / 流月分数 → 等级（K 线分数中位数约 56） */
export function yearLevel(score: number): FortuneLevel {
  return score >= 72 ? '大吉' : score >= 62 ? '吉' : score >= 50 ? '平' : score >= 40 ? '小凶' : '凶';
}

export const LEVEL_WORD: Record<FortuneLevel, string> = {
  大吉: '顺风顺水、可以大胆进取',
  吉: '整体顺利、适合往前推进',
  平: '平稳为主、按部就班',
  小凶: '有些阻力、宜稳扎稳打',
  凶: '挑战较多、宜守不宜攻',
};

/** 十神 → 这一年 / 这个月的主题（白话） */
export const SS_THEME: Record<ShiShen, { year: string; month: string; keywords: string[] }> = {
  比肩: { year: '这一年"自己人"和同辈的作用变大：朋友、同事、合伙人都会影响你，凡事更想靠自己。', month: '同辈往来多，适合团队合作', keywords: ['同辈', '合作', '独立'] },
  劫财: { year: '这一年社交和开销都会变多，竞争也更激烈；敢闯能成事，但要管好钱袋子。', month: '应酬多、开销大，管好钱', keywords: ['竞争', '社交', '开销'] },
  食神: { year: '这一年心情比较放松，才华容易被看见，适合学点新东西、发展爱好、享受生活。', month: '心情舒畅，适合创作和学习', keywords: ['才华', '享受', '好心情'] },
  伤官: { year: '这一年想法多、表达欲强，适合创新和转型；但说话容易冲，和领导、长辈相处要注意分寸。', month: '点子多，说话注意分寸', keywords: ['创新', '表达', '变化'] },
  偏财: { year: '这一年赚钱机会和人脉都变多，适合拓展副业、谈合作；投资要见好就收。', month: '机会多，适合谈合作', keywords: ['机会', '人脉', '偏财'] },
  正财: { year: '这一年和"钱"、"家"关系密切：收入稳定、适合理财置业；有伴的人家庭事务变多。', month: '收入稳定，适合理财', keywords: ['收入', '理财', '家庭'] },
  七杀: { year: '这一年压力和挑战变大，但也是证明能力的机会；扛住了就能上一个台阶。注意身体和安全。', month: '压力大，也是表现机会', keywords: ['压力', '挑战', '突破'] },
  正官: { year: '这一年规则、名誉、职位的事情多：有升职、考证、得到认可的机会，做事按规矩来更顺。', month: '利于升职、考试、办正事', keywords: ['升职', '名誉', '责任'] },
  偏印: { year: '这一年适合静下心来学习、钻研，想法比较独特；但容易想太多、行动慢，别错过机会。', month: '适合学习钻研，少想多做', keywords: ['学习', '钻研', '独处'] },
  正印: { year: '这一年容易得到长辈、贵人的帮助，适合学习、考证、修养身心，心态也比较稳。', month: '贵人帮忙，适合学习考证', keywords: ['贵人', '学习', '安稳'] },
};

/** 十神对四个方面的加减（-1 ~ +1） */
const SS_ASPECT: Record<ShiShen, Record<FortuneAspect['key'], number>> = {
  比肩: { career: 0.2, wealth: -0.4, love: 0, health: 0.4 },
  劫财: { career: 0.2, wealth: -0.9, love: -0.4, health: 0 },
  食神: { career: 0.3, wealth: 0.4, love: 0.6, health: 0.5 },
  伤官: { career: 0.2, wealth: 0.2, love: -0.3, health: -0.1 },
  偏财: { career: 0.3, wealth: 0.9, love: 0.4, health: 0 },
  正财: { career: 0.3, wealth: 0.8, love: 0.4, health: 0 },
  七杀: { career: 0.4, wealth: 0, love: -0.3, health: -0.7 },
  正官: { career: 0.9, wealth: 0.3, love: 0.4, health: 0 },
  偏印: { career: 0, wealth: -0.4, love: -0.3, health: 0.1 },
  正印: { career: 0.5, wealth: -0.1, love: 0.2, health: 0.5 },
};

export const ASPECT_TEXT: Record<FortuneAspect['key'], [string, string, string]> = {
  career: [
    '工作上阻力偏多，宜守住本职、积累实力，不急着跳槽或扩张。',
    '工作平稳，按计划推进就好，可以为明年的机会做准备。',
    '事业运不错，适合争取晋升、推进重要项目或开拓新方向。',
  ],
  wealth: [
    '财运偏弱，控制开支，别借钱给人，不碰高风险投资。',
    '财运平稳，收支基本平衡，适合做长期稳健的理财。',
    '财运旺，正职和副业都有机会，可以适度投资，但要见好就收。',
  ],
  love: [
    '感情容易有摩擦或误会，多沟通、多体谅；单身者别急着定下来。',
    '感情平稳，有伴的人适合多陪伴，单身者可以多参加社交。',
    '桃花运好，单身者容易遇到心动的人，有伴的人感情升温，适合谈婚论嫁。',
  ],
  health: [
    '注意身体，少熬夜、少应酬，定期体检，出行注意安全。',
    '身体总体平稳，保持规律作息和适量运动。',
    '精力充沛，适合开始一项运动或健身计划。',
  ],
};

/** 分数 → 1–5 星（中位数 56 分约 3 星） */
function stars(score: number): number {
  return clamp(Math.round((score - 26) / 12), 1, 5);
}

function tier(score: number): 0 | 1 | 2 {
  return score < 48 ? 0 : score < 62 ? 1 : 2;
}

/** 本命理年（立春至次年立春）的 12 个节（每个流月的起点） */
function monthStarts(year: number): { name: string; date: string }[] {
  const t = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable();
  const keys = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', 'XIAO_HAN', 'LI_CHUN'];
  const names = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒', '立春'];
  return keys.map((k, i) => {
    const s = t[k];
    return { name: names[i], date: `${s.getYear()}-${pad(s.getMonth())}-${pad(s.getDay())}` };
  });
}

/** 某一年的流年运程。life 可传入已算好的人生 K 线以免重复计算 */
export function computeYearFortune(chart: BaziChart, year: number, life?: LifeChartData): YearFortune | undefined {
  const lc = life ?? computeLifeChart(chart, new Date(year, 6, 1));
  const point = lc.points.find((p) => p.year === year);
  if (!point) return undefined;

  const dayGan = chart.dayMaster.gan;
  const yearZhi = chart.pillars[0].zhi;
  const dayZhi = chart.pillars[2].zhi;
  const lnZhi = point.ganZhi[1] as DiZhi;
  const ss = shiShenOf(dayGan, point.ganZhi[0] as TianGan);
  const score = Math.round(point.close);
  const level = yearLevel(score);
  const taiSui = taiSuiRelations(yearZhi, lnZhi);
  const male = chart.input.gender === 'male';

  // 四个方面
  const spouseStars: ShiShen[] = male ? ['正财', '偏财'] : ['正官', '七杀'];
  const aspects: FortuneAspect[] = (['career', 'wealth', 'love', 'health'] as const).map((key) => {
    let v = score + SS_ASPECT[ss][key] * 9;
    if (key === 'love') {
      if (isChong(lnZhi, dayZhi)) v -= 7;
      else if (isLiuHe(lnZhi, dayZhi)) v += 7;
      if (spouseStars.includes(ss)) v += 4;
    }
    if (key === 'health') {
      if (taiSui.includes('冲太岁') || isChong(lnZhi, dayZhi)) v -= 5;
    }
    if (key === 'career' && taiSui.includes('值太岁')) v -= 3;
    const s = Math.round(clamp(v, 20, 95));
    const title = L(
      ({ career: '事业', wealth: '财运', love: '感情', health: '健康' } as const)[key],
      ({ career: 'Career', wealth: 'Wealth', love: 'Love', health: 'Health' } as const)[key],
    );
    return { key, title, score: s, stars: stars(s), text: L(ASPECT_TEXT, ASPECT_TEXT_EN)[key][tier(s)] };
  });

  // 12 个流月
  const starts = monthStarts(year);
  const months: MonthFortuneItem[] = point.months.map((m, i) => {
    const mss = shiShenOf(dayGan, m.ganZhi[0] as TianGan);
    const mz = m.ganZhi[1] as DiZhi;
    const lv = yearLevel(m.score);
    const notes: string[] = [];
    if (isChong(mz, dayZhi)) notes.push(L('感情和家里易有波动', 'love and family may be unsettled'));
    else if (isLiuHe(mz, dayZhi)) notes.push(L('人际和顺、利于感情', 'smooth relationships, good for love'));
    if (isChong(mz, yearZhi)) notes.push(L('注意出行安全', 'take care when traveling'));
    const tip = isEn()
      ? (m.score >= 62 ? 'Take the initiative and push important things forward' : m.score >= 48 ? 'Take it step by step and make steady progress' : 'Hold steady and avoid major decisions') +
        (notes.length ? `; ${notes.join(', ')}` : '')
      : (m.score >= 62 ? '适合主动出击、推进重要的事' : m.score >= 48 ? '按部就班，稳中求进' : '宜守不宜攻，少做重大决定') +
        (notes.length ? `；${notes.join('，')}` : '');
    return {
      index: i + 1,
      label: m.label,
      ganZhi: m.ganZhi,
      jieQi: starts[i].name,
      start: starts[i].date,
      end: starts[i + 1].date,
      score: m.score,
      level: lv,
      shiShen: mss,
      summary: L(`${SS_THEME[mss].month}。`, `${SS_THEME_EN[mss].month}.`),
      tip,
    };
  });
  const sorted = [...months].sort((a, b) => b.score - a.score);
  const bestMonths = sorted.slice(0, 3).map((m) => m.index).sort((a, b) => a - b);
  const worstMonths = sorted.slice(-2).map((m) => m.index).sort((a, b) => a - b);

  const summary = L(
    `${year} ${point.ganZhi}年对你来说是${LEVEL_WORD[level]}的一年（${score} 分）。` +
      SS_THEME[ss].year +
      (taiSui.length ? `你属${chart.shengXiao}，今年${taiSui.join('、')}，大事宜多做准备。` : ''),
    `For you, ${year} (the ${ganZhiEn(point.ganZhi)} year) will be ${LEVEL_WORD_EN[level]} (${score} points). ` +
      SS_THEME_EN[ss].year +
      (taiSui.length
        ? ` As ${withArticle(ZODIAC_EN[chart.shengXiao] ?? chart.shengXiao)}, you face ${listEn(taiSui.map((t) => TAI_SUI_EN[t] ?? t))} this year, so prepare well for big decisions.`
        : ''),
  );

  const fav = chart.favorable;
  const weakest = [...aspects].sort((a, b) => a.score - b.score)[0];
  const monthLabel = (idx: number[]) => (isEn() ? listEn(idx.map((i) => `the ${months[i - 1].label}`)) : idx.map((i) => months[i - 1].label).join('、'));
  const advice: string[] = isEn()
    ? [
        `Schedule important things for ${monthLabel(bestMonths)}; these are your best months.`,
        `${cap(monthLabel(worstMonths))} are relatively slow, so ease the pace and avoid major decisions.`,
        `Pay extra attention to ${weakest.title.toLowerCase()} this year: ${weakest.text}`,
        `Your favorable element is ${listEn(fav.yongShen.map((w) => WUXING_EN[w]))}: ${WUXING_PLAIN_EN[fav.yongShen[0]].life}.`,
      ]
    : [
        `把重要的事安排在${monthLabel(bestMonths)}，这几个月运势最好。`,
        `${monthLabel(worstMonths)}相对低迷，宜放慢节奏、少做重大决定。`,
        `今年要多留意${weakest.title}：${weakest.text}`,
        `对你有利的五行是「${fav.yongShen.join('、')}」：${WUXING_PLAIN[fav.yongShen[0]].life}。`,
      ];
  if (taiSui.length)
    advice.push(L('犯太岁的年份变动多，提前规划、主动调整，比被动应对更好。', 'Tai Sui years bring more change; planning ahead and adjusting early beats reacting later.'));

  return {
    year,
    ganZhi: point.ganZhi,
    age: point.age,
    daYunGanZhi: point.daYunGanZhi,
    shiShen: ss,
    score,
    level,
    taiSui,
    summary,
    keywords: isEn() ? [...SS_THEME_EN[ss].keywords, ...taiSui.map((t) => TAI_SUI_EN[t] ?? t)].slice(0, 5) : [...SS_THEME[ss].keywords, ...taiSui].slice(0, 5),
    aspects,
    months,
    bestMonths,
    worstMonths,
    advice,
  };
}

/** 流年对比：同一个人两年各方面对比 */
export function compareYears(chart: BaziChart, yearA: number, yearB: number): YearCompare | undefined {
  const life = computeLifeChart(chart);
  const a = computeYearFortune(chart, yearA, life);
  const b = computeYearFortune(chart, yearB, life);
  if (!a || !b) return undefined;
  const aspects = a.aspects.map((x, i) => {
    const y = b.aspects[i];
    const diff = x.score - y.score;
    return {
      key: x.key,
      title: x.title,
      a: x.score,
      b: y.score,
      better: (Math.abs(diff) < 3 ? 'same' : diff > 0 ? 'a' : 'b') as 'a' | 'b' | 'same',
    };
  });
  const better = Math.abs(a.score - b.score) < 3 ? null : a.score > b.score ? a : b;
  const other = better === a ? b : a;
  const aWins = aspects.filter((x) => x.better === 'a').map((x) => x.title);
  const bWins = aspects.filter((x) => x.better === 'b').map((x) => x.title);
  if (isEn()) {
    const wins = [
      ...(aWins.length ? [`${a.year} is better for ${listEn(aWins.map((x) => x.toLowerCase()))}`] : []),
      ...(bWins.length ? [`${b.year} is better for ${listEn(bWins.map((x) => x.toLowerCase()))}`] : []),
    ];
    const verdictEn =
      (better
        ? `Overall, ${better.year} (${better.score} points) goes more smoothly than ${other.year} (${other.score} points).`
        : `${a.year} and ${b.year} are about the same overall (${a.score} vs ${b.score} points).`) +
      (wins.length ? ` ${wins.join('; ')}.` : '') +
      ' Put important plans in the smoother year, or in its best months.';
    return { a, b, aspects, verdict: verdictEn };
  }
  const verdict =
    (better
      ? `整体看，${better.year} 年（${better.score} 分）比 ${other.year} 年（${other.score} 分）更顺。`
      : `${a.year} 年和 ${b.year} 年整体运势差不多（${a.score} 分 vs ${b.score} 分）。`) +
    (aWins.length ? `${a.year} 年的${aWins.join('、')}更好；` : '') +
    (bWins.length ? `${b.year} 年的${bWins.join('、')}更好；` : '') +
    '重要的事可以放在更顺的那一年，或者那一年里最好的几个月去做。';
  return { a, b, aspects, verdict: verdict.replace(/；重要/, '。重要') };
}
