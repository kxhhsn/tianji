import type { EightChar } from 'lunar-typescript';
import { GAN_WUXING, ZHI_WUXING, isChong, isLiuHe, shiShenOf, shiShenOfZhi } from './constants';
import { wuXingLuckValue } from './analysis';
import { L, isEn } from './lang';
import { SHI_SHEN_THEME_EN } from './en/fortune';
import { SHI_SHEN_EN, cap } from './en/terms';
import type { DaYunItem, DiZhi, Favorable, Gender, LiuNianItem, Luck, ShiShen, TianGan, YunInfo } from './types';

/** 十神在运程中的主题：[吉时, 凶时] */
export const SHI_SHEN_THEME: Record<ShiShen, { good: string; bad: string; neutral: string }> = {
  比肩: {
    good: '朋友助力多，适合合伙与团队协作，自信心增强',
    bad: '竞争加剧，易与人争执，合伙需谨慎，注意钱财分配',
    neutral: '自我意识增强，凡事靠自己，同辈往来增多',
  },
  劫财: {
    good: '敢闯敢拼，人脉拓展，可借众人之力成事',
    bad: '破财风险上升，慎防借贷担保与冲动消费，感情易起波折',
    neutral: '社交应酬增多，开支变大，宜量入为出',
  },
  食神: {
    good: '才华得以发挥，心情舒畅，口福与享受增加，利于创作',
    bad: '易安于享乐、懈怠拖延，注意饮食健康',
    neutral: '生活节奏放缓，重视兴趣爱好与生活品质',
  },
  伤官: {
    good: '创意迸发，表达力强，利于技术突破、自主创业与展示才华',
    bad: '易口舌是非、与上司冲突，言行宜收敛，防官非',
    neutral: '思维活跃，想法多变，适合学习新技能',
  },
  偏财: {
    good: '财路广开，有意外之财与投资机会，人缘佳',
    bad: '投机风险大，钱来得快去得也快，忌赌博式投资',
    neutral: '交际广泛，花钱大方，宜做好理财规划',
  },
  正财: {
    good: '收入稳定增长，勤劳有回报，利于置业与家庭',
    bad: '为钱奔忙压力大，财务易受拖累，宜稳守不宜冒进',
    neutral: '重视务实与积累，生活趋于稳定',
  },
  七杀: {
    good: '压力转化为动力，有魄力担当，易获提拔与权柄',
    bad: '压力大、小人多，注意健康与意外，凡事三思',
    neutral: '挑战与变动增多，需提升抗压能力',
  },
  正官: {
    good: '名誉地位提升，利于升职、考公与获得认可',
    bad: '规矩束缚多，工作责任重，易感拘束与疲惫',
    neutral: '处事守规矩，重视名声与秩序',
  },
  偏印: {
    good: '灵感与悟性强，利于钻研专业技术、玄学与另类领域',
    bad: '思虑过多，易孤独、多疑，计划易生变故',
    neutral: '喜欢独处思考，适合进修与内省',
  },
  正印: {
    good: '贵人扶持，利于学业、考证与获得长辈帮助',
    bad: '依赖心重，行动力不足，易错失良机',
    neutral: '重视学习与精神修养，生活较为安稳',
  },
};

export function luckFromValue(v: number): Luck {
  if (v >= 0.35) return 'good';
  if (v <= -0.35) return 'bad';
  return 'neutral';
}

function ganZhiLuckValue(gan: TianGan, zhi: DiZhi, fav: Favorable, zhiWeight = 1.2): number {
  const g = wuXingLuckValue(GAN_WUXING[gan], fav);
  const z = wuXingLuckValue(ZHI_WUXING[zhi], fav);
  return (g + z * zhiWeight) / (1 + zhiWeight);
}

/** 按当前内容语言的十神运程主题 */
export function shiShenTheme(): typeof SHI_SHEN_THEME {
  return L(SHI_SHEN_THEME, SHI_SHEN_THEME_EN);
}

export function luckHint(shiShen: ShiShen, luck: Luck): string {
  return shiShenTheme()[shiShen][luck === 'good' ? 'good' : luck === 'bad' ? 'bad' : 'neutral'];
}

/** 流年地支与本命年支、日支（夫妻宫）的关系提示 */
function liuNianNotes(z: DiZhi, yearZhi: DiZhi, dayZhi: DiZhi): string[] {
  const notes: string[] = [];
  if (z === yearZhi) notes.push(L('本命年值太岁，宜稳守、少冒进', 'your zodiac year (Tai Sui): play it safe and avoid rash moves'));
  else if (isChong(z, yearZhi)) notes.push(L('冲太岁，环境多变动，注意出行与健康', 'clashing Tai Sui: expect change; take care when traveling and with your health'));
  if (isChong(z, dayZhi)) notes.push(L('流年冲夫妻宫，感情与家庭易有波动', 'the year clashes with your Spouse Palace: love and family may be unsettled'));
  else if (isLiuHe(z, dayZhi)) notes.push(L('流年合夫妻宫，利于恋爱婚姻', 'the year harmonizes with your Spouse Palace: good for romance and marriage'));
  return notes;
}

export function computeYun(
  ec: EightChar,
  dayGan: TianGan,
  natal: { yearZhi: DiZhi; dayZhi: DiZhi },
  gender: Gender,
  fav: Favorable,
  currentYear: number,
): YunInfo {
  // getYun 的第二个参数是「起运算法」，与子时规则无关：固定用 2（按出生到交节的分钟数精确折算），
  // 不能传子时规则（以前传了，导致改子时规则会连带改变所有人的起运时间）
  const yun = ec.getYun(gender === 'male' ? 1 : 0, 2);
  const startSolar = yun.getStartSolar();
  const parts = [`${yun.getStartYear()} 年`];
  if (yun.getStartMonth()) parts.push(`${yun.getStartMonth()} 个月`);
  if (yun.getStartDay()) parts.push(`${yun.getStartDay()} 天`);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const partsEn = [plural(yun.getStartYear(), 'year')];
  if (yun.getStartMonth()) partsEn.push(plural(yun.getStartMonth(), 'month'));
  if (yun.getStartDay()) partsEn.push(plural(yun.getStartDay(), 'day'));
  const startDesc = L(`出生后 ${parts.join(' ')}起运`, `Luck periods start ${partsEn.join(' ')} after birth`);

  const daYun: DaYunItem[] = yun.getDaYun(10).map((dy) => {
    const gz = dy.getGanZhi();
    const liuNian: LiuNianItem[] = dy.getLiuNian().map((ln) => {
      const lgz = ln.getGanZhi();
      const g = lgz[0] as TianGan;
      const z = lgz[1] as DiZhi;
      const ss = shiShenOf(dayGan, g);
      const luck = luckFromValue(ganZhiLuckValue(g, z, fav, 1));
      const hintParts = [luckHint(ss, luck), ...liuNianNotes(z, natal.yearZhi, natal.dayZhi)];
      const hint = isEn() ? cap(hintParts.join('; ')) : hintParts.join('；');
      return { year: ln.getYear(), age: ln.getAge(), ganZhi: lgz, ganShiShen: ss, luck, hint };
    });

    if (!gz) {
      return {
        index: dy.getIndex(),
        ganZhi: '',
        startYear: dy.getStartYear(),
        endYear: dy.getEndYear(),
        startAge: dy.getStartAge(),
        endAge: dy.getEndAge(),
        luck: 'neutral' as Luck,
        hint: L(
          '起运之前为童限，运势主要看原局与流年，以健康成长、读书启蒙为重。',
          'Before the luck periods begin is the childhood period: fortune depends on the natal chart and annual luck, and the focus is on healthy growth and early learning.',
        ),
        liuNian,
      };
    }
    const g = gz[0] as TianGan;
    const z = gz[1] as DiZhi;
    const ganSS = shiShenOf(dayGan, g);
    const zhiSS = shiShenOfZhi(dayGan, z);
    const luck = luckFromValue(ganZhiLuckValue(g, z, fav));
    const lead =
      luck === 'good'
        ? L('此运整体顺遂', 'A smooth period overall')
        : luck === 'bad'
          ? L('此运起伏较大，宜守不宜攻', 'A period of ups and downs; better to hold steady than to push')
          : L('此运平稳，吉凶参半', 'A steady period with a mix of good and bad');
    return {
      index: dy.getIndex(),
      ganZhi: gz,
      startYear: dy.getStartYear(),
      endYear: dy.getEndYear(),
      startAge: dy.getStartAge(),
      endAge: dy.getEndAge(),
      ganShiShen: ganSS,
      zhiShiShen: zhiSS,
      luck,
      hint: L(
        `${lead}。行${ganSS}、${zhiSS}运：${luckHint(ganSS, luck)}。`,
        `${lead}. ${SHI_SHEN_EN[ganSS]} and ${SHI_SHEN_EN[zhiSS]} period: ${luckHint(ganSS, luck)}.`,
      ),
      liuNian,
    };
  });

  let currentIndex = 0;
  daYun.forEach((d, i) => {
    if (currentYear >= d.startYear && currentYear <= d.endYear) currentIndex = i;
  });

  return {
    forward: yun.isForward(),
    startDesc,
    startDate: startSolar.toYmd(),
    daYun,
    currentIndex,
  };
}
