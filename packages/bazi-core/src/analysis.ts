import {
  GAN_WUXING,
  KE,
  SHENG,
  WUXINGS,
  WUXING_COLORS,
  WUXING_DIRECTIONS,
  WUXING_INDUSTRIES,
  WUXING_NUMBERS,
  ZHI_HIDDEN,
  ZHI_WUXING,
  keWo,
  shengWo,
} from './constants';
import { L } from './lang';
import { GAN_EN, STRENGTH_EN, WUXING_EN as W, ZHI_EN } from './en/terms';
import type { DiZhi, Favorable, PillarKey, Strength, StrengthLevel, TianGan, WuXing, WuXingStats } from './types';

export interface RawPillar {
  key: PillarKey;
  gan: TianGan;
  zhi: DiZhi;
}

const zero = (): Record<WuXing, number> => ({ 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 });

/** 各位置权重：月令最重，日支次之 */
const GAN_WEIGHT: Record<PillarKey, number> = { year: 0.8, month: 1, day: 1, time: 0.9 };
const ZHI_WEIGHT: Record<PillarKey, number> = { year: 1, month: 2.4, day: 1.3, time: 1 };

export function computeWuXing(pillars: RawPillar[]): WuXingStats {
  const count = zero();
  const score = zero();
  const present = new Set<WuXing>();

  for (const p of pillars) {
    count[GAN_WUXING[p.gan]] += 1;
    count[ZHI_WUXING[p.zhi]] += 1;
    present.add(GAN_WUXING[p.gan]);
    score[GAN_WUXING[p.gan]] += GAN_WEIGHT[p.key];
    for (const h of ZHI_HIDDEN[p.zhi]) {
      present.add(GAN_WUXING[h.gan]);
      score[GAN_WUXING[h.gan]] += h.weight * ZHI_WEIGHT[p.key];
    }
  }

  const total = WUXINGS.reduce((s, w) => s + score[w], 0);
  const percent = zero();
  let acc = 0;
  WUXINGS.forEach((w, i) => {
    if (i < WUXINGS.length - 1) {
      percent[w] = Math.round((score[w] / total) * 100);
      acc += percent[w];
    } else {
      percent[w] = 100 - acc;
    }
  });
  for (const w of WUXINGS) score[w] = Math.round(score[w] * 100) / 100;

  const sorted = [...WUXINGS].sort((a, b) => score[b] - score[a]);
  return {
    count,
    score,
    percent,
    missing: WUXINGS.filter((w) => !present.has(w)),
    strongest: sorted[0],
    weakest: sorted[sorted.length - 1],
  };
}

/**
 * 旺衰分档（按 score 从高到低匹配第一个 min）。UI 的刻度条也用它，保证与算法一致。
 * 阈值按随机八字分布校准：中位数约 40，中和区间 35–46，从格约各占 1%。
 */
export const STRENGTH_BANDS: { level: StrengthLevel; min: number }[] = [
  { level: '从强', min: 80 },
  { level: '身强', min: 55 },
  { level: '偏强', min: 46 },
  { level: '中和', min: 35 },
  { level: '偏弱', min: 26 },
  { level: '身弱', min: 9 },
  { level: '从弱', min: 0 },
];

/**
 * 日主旺衰：统计除日主本身外，生扶日主（比劫 + 印）的力量占比。
 * 随机八字的占比中位数约 40%，阈值据此设定。
 */
export function computeStrength(pillars: RawPillar[]): Strength {
  const day = pillars.find((p) => p.key === 'day')!;
  const month = pillars.find((p) => p.key === 'month')!;
  const me = GAN_WUXING[day.gan];
  const yin = shengWo(me);
  const isSupport = (w: WuXing) => w === me || w === yin;

  let support = 0;
  let total = 0;
  for (const p of pillars) {
    if (p.key !== 'day') {
      const w = GAN_WUXING[p.gan];
      total += GAN_WEIGHT[p.key];
      if (isSupport(w)) support += GAN_WEIGHT[p.key];
    }
    for (const h of ZHI_HIDDEN[p.zhi]) {
      const w = GAN_WUXING[h.gan];
      const v = h.weight * ZHI_WEIGHT[p.key];
      total += v;
      if (isSupport(w)) support += v;
    }
  }
  const score = Math.round((support / total) * 100);

  const deLing = isSupport(ZHI_WUXING[month.zhi]);
  const deDi = pillars.some((p) => ZHI_HIDDEN[p.zhi].some((h) => GAN_WUXING[h.gan] === me));
  const deShi = pillars.filter((p) => p.key !== 'day' && isSupport(GAN_WUXING[p.gan])).length >= 2;

  let level = STRENGTH_BANDS.find((b) => score >= b.min)!.level;

  // 从格要求极端：从强须得令，从弱须不得令且无根
  if (level === '从强' && !deLing) level = '身强';
  if (level === '从弱' && (deLing || deDi)) level = '身弱';

  const flags = [deLing ? '得令' : '失令', deDi ? '得地' : '失地', deShi ? '得势' : '失势'];
  const flagsEn = [deLing ? 'in season' : 'out of season', deDi ? 'rooted' : 'unrooted', deShi ? 'supported' : 'unsupported'];
  const summary = L(
    `日主${day.gan}${me}生于${month.zhi}月，${flags.join('、')}，生扶力量约占 ${score}%，判为「${level}」。`,
    `The Day Master ${GAN_EN[day.gan]} ${W[me]} was born in a ${ZHI_EN[month.zhi]} month: ${flagsEn.join(', ')}. Supporting forces make up about ${score}% of the chart, so it is rated "${STRENGTH_EN[level]}".`,
  );

  return { level, score, deLing, deDi, deShi, summary };
}

/** 取喜用神：以扶抑为主，辅以调候 */
export function computeFavorable(pillars: RawPillar[], strength: Strength, wx: WuXingStats): Favorable {
  const day = pillars.find((p) => p.key === 'day')!;
  const month = pillars.find((p) => p.key === 'month')!;
  const me = GAN_WUXING[day.gan];
  const yin = shengWo(me); // 印
  const shi = SHENG[me]; // 食伤
  const cai = KE[me]; // 财
  const guan = keWo(me); // 官杀
  const s = wx.score;

  let yong: WuXing[] = [];
  let xi: WuXing[] = [];
  let ji: WuXing[] = [];
  let reason = '';

  switch (strength.level) {
    case '从强':
      yong = [me];
      xi = [yin];
      ji = [guan, cai];
      reason = L(
        '日主极旺，气势专一，宜顺其旺势，以比劫、印星为喜，忌官杀、财星逆其锋芒。',
        'The Day Master is overwhelmingly strong and single-minded, so it is best to go with that strength: Peers and Resource stars are favorable, while Power and Wealth stars that oppose it are unfavorable.',
      );
      break;
    case '从弱': {
      const opp = [shi, cai, guan].sort((a, b) => s[b] - s[a]);
      yong = [opp[0]];
      xi = [opp[0] === guan ? cai : opp[0] === cai ? shi : cai];
      ji = [yin, me];
      reason = L(
        `日主极弱无根，宜弃命从势，顺从最旺的${opp[0]}，忌印星、比劫生扶。`,
        `The Day Master is extremely weak and unrooted, so it follows the strongest force, ${W[opp[0]]}; support from Resource stars and Peers is unfavorable.`,
      );
      break;
    }
    case '身强':
    case '偏强':
      if (s[yin] > s[me]) {
        yong = [cai];
        xi = [shi];
        ji = [yin, me];
        reason = L(
          `日主偏旺且印星（${yin}）力量重，宜用财星（${cai}）制印，食伤（${shi}）生财为辅。`,
          `The Day Master is on the strong side and the Resource stars (${W[yin]}) are heavy, so Wealth stars (${W[cai]}) are used to restrain them, helped by Output (${W[shi]}) feeding Wealth.`,
        );
      } else if (s[guan] >= 0.8) {
        yong = [guan];
        xi = [cai];
        ji = [me, yin];
        reason = L(
          `日主偏旺，比劫（${me}）有力，宜用官杀（${guan}）克制，财星（${cai}）生官为辅。`,
          `The Day Master is on the strong side with powerful Peers (${W[me]}), so Power stars (${W[guan]}) are used to keep it in check, helped by Wealth stars (${W[cai]}) feeding them.`,
        );
      } else {
        yong = [shi];
        xi = [cai];
        ji = [me, yin];
        reason = L(
          `日主偏旺，官杀不显，宜用食伤（${shi}）泄秀，财星（${cai}）为辅。`,
          `The Day Master is on the strong side with no clear Power stars, so Output (${W[shi]}) is used to channel the excess energy, helped by Wealth stars (${W[cai]}).`,
        );
      }
      break;
    case '偏弱':
    case '身弱': {
      const heaviest = [shi, cai, guan].sort((a, b) => s[b] - s[a])[0];
      if (heaviest === cai) {
        yong = [me];
        xi = [yin];
        ji = [cai, guan];
        reason = L(
          `日主偏弱而财星（${cai}）过重，身弱不胜财，宜用比劫（${me}）帮身分财，印星（${yin}）为辅。`,
          `The Day Master is on the weak side while the Wealth stars (${W[cai]}) are too heavy to carry, so Peers (${W[me]}) are used to share the load, helped by Resource stars (${W[yin]}).`,
        );
      } else {
        yong = [yin];
        xi = [me];
        ji = heaviest === guan ? [guan, cai] : [shi, cai];
        reason =
          heaviest === guan
            ? L(
                `日主偏弱，官杀（${guan}）攻身，宜用印星（${yin}）化杀生身，比劫（${me}）为辅。`,
                `The Day Master is on the weak side and under pressure from the Power stars (${W[guan]}), so Resource stars (${W[yin]}) are used to turn that pressure into support, helped by Peers (${W[me]}).`,
              )
            : L(
                `日主偏弱，食伤（${shi}）泄气过度，宜用印星（${yin}）制食伤、生日主，比劫（${me}）为辅。`,
                `The Day Master is on the weak side and drained by too much Output (${W[shi]}), so Resource stars (${W[yin]}) are used to restrain the Output and nourish the Day Master, helped by Peers (${W[me]}).`,
              );
      }
      break;
    }
    case '中和':
    default:
      if (strength.score >= 40) {
        yong = [shi];
        xi = [cai];
        ji = [yin];
        reason = L(
          `日主中和略旺，宜食伤（${shi}）泄秀生财，使五行流通。`,
          `The Day Master is balanced and slightly strong, so Output (${W[shi]}) helps channel energy into Wealth and keeps the elements flowing.`,
        );
      } else {
        yong = [yin];
        xi = [me];
        ji = [guan];
        reason = L(
          `日主中和略弱，宜印星（${yin}）生身，比劫（${me}）为辅，保持平衡。`,
          `The Day Master is balanced and slightly weak, so Resource stars (${W[yin]}) nourish it, helped by Peers (${W[me]}), to keep things in balance.`,
        );
      }
  }

  // 调候：冬生需火暖局，夏生需水润局
  const winter = ['亥', '子', '丑'].includes(month.zhi);
  const summer = ['巳', '午', '未'].includes(month.zhi);
  if (winter && wx.percent['火'] < 12 && !yong.includes('火') && strength.level !== '从弱' && strength.level !== '从强') {
    xi = uniq([...xi, '火']);
    ji = ji.filter((w) => w !== '火');
    reason += L('生于冬月，寒气重而火弱，以火调候为喜。', ' Born in winter with little Fire to warm a cold chart, Fire is also favorable for climate balance.');
  } else if (summer && wx.percent['水'] < 12 && !yong.includes('水') && strength.level !== '从弱' && strength.level !== '从强') {
    xi = uniq([...xi, '水']);
    ji = ji.filter((w) => w !== '水');
    reason += L('生于夏月，燥热而水弱，以水调候为喜。', ' Born in summer with little Water to cool a hot, dry chart, Water is also favorable for climate balance.');
  }
  xi = xi.filter((w) => !yong.includes(w));
  ji = ji.filter((w) => !yong.includes(w) && !xi.includes(w));

  const good = [...yong, ...xi];
  return {
    yongShen: yong,
    xiShen: xi,
    jiShen: ji,
    luckyColors: uniq(good.flatMap((w) => WUXING_COLORS[w])),
    luckyDirections: uniq(good.map((w) => WUXING_DIRECTIONS[w])),
    luckyNumbers: uniq(good.flatMap((w) => WUXING_NUMBERS[w])),
    suitableIndustries: uniq(good.flatMap((w) => WUXING_INDUSTRIES[w].slice(0, 4))),
    reason,
  };
}

/** 某五行对此命局的吉凶：+1 喜用，-1 忌，0 闲 */
export function wuXingLuckValue(w: WuXing, fav: Favorable): number {
  if (fav.yongShen.includes(w)) return 1;
  if (fav.xiShen.includes(w)) return 0.7;
  if (fav.jiShen.includes(w)) return -1;
  return 0;
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
