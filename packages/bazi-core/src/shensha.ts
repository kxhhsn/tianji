import { ZHIS } from './constants';
import type { DiZhi, PillarKey, TianGan } from './types';

interface RawPillar {
  key: PillarKey;
  gan: TianGan;
  zhi: DiZhi;
}

type Group = 'shui' | 'mu' | 'huo' | 'jin';
const GROUP_OF: Record<DiZhi, Group> = {
  申: 'shui', 子: 'shui', 辰: 'shui',
  亥: 'mu', 卯: 'mu', 未: 'mu',
  寅: 'huo', 午: 'huo', 戌: 'huo',
  巳: 'jin', 酉: 'jin', 丑: 'jin',
};
const TAO_HUA: Record<Group, DiZhi> = { shui: '酉', huo: '卯', jin: '午', mu: '子' };
const YI_MA: Record<Group, DiZhi> = { shui: '寅', huo: '申', jin: '亥', mu: '巳' };
const HUA_GAI: Record<Group, DiZhi> = { shui: '辰', huo: '戌', jin: '丑', mu: '未' };
const JIANG_XING: Record<Group, DiZhi> = { shui: '子', huo: '午', jin: '酉', mu: '卯' };

const TIAN_YI: Record<TianGan, DiZhi[]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
  乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'],
  壬: ['卯', '巳'], 癸: ['卯', '巳'],
  辛: ['寅', '午'],
};
const TAI_JI: Record<TianGan, DiZhi[]> = {
  甲: ['子', '午'], 乙: ['子', '午'],
  丙: ['卯', '酉'], 丁: ['卯', '酉'],
  戊: ['辰', '戌', '丑', '未'], 己: ['辰', '戌', '丑', '未'],
  庚: ['寅', '亥'], 辛: ['寅', '亥'],
  壬: ['巳', '申'], 癸: ['巳', '申'],
};
const WEN_CHANG: Record<TianGan, DiZhi> = {
  甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯',
};
const LU: Record<TianGan, DiZhi> = {
  甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子',
};
const YANG_REN: Partial<Record<TianGan, DiZhi>> = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子' };
/** 月德：以月支三合局取天干 */
const YUE_DE: Record<Group, TianGan> = { huo: '丙', shui: '壬', mu: '甲', jin: '庚' };
/** 天德：以月支取，可能是天干也可能是地支 */
const TIAN_DE: Record<DiZhi, TianGan | DiZhi> = {
  寅: '丁', 卯: '申', 辰: '壬', 巳: '辛', 午: '亥', 未: '甲',
  申: '癸', 酉: '寅', 戌: '丙', 亥: '乙', 子: '巳', 丑: '庚',
};
const KUI_GANG = ['庚辰', '庚戌', '壬辰', '戊戌'];

function guChenGuaSu(yearZhi: DiZhi): { gu: DiZhi; gua: DiZhi } {
  if (['亥', '子', '丑'].includes(yearZhi)) return { gu: '寅', gua: '戌' };
  if (['寅', '卯', '辰'].includes(yearZhi)) return { gu: '巳', gua: '丑' };
  if (['巳', '午', '未'].includes(yearZhi)) return { gu: '申', gua: '辰' };
  return { gu: '亥', gua: '未' };
}

/** 计算每一柱上的神煞 */
export function computeShenSha(pillars: RawPillar[], dayXunKong: string): Record<PillarKey, string[]> {
  const result: Record<PillarKey, string[]> = { year: [], month: [], day: [], time: [] };
  const year = pillars.find((p) => p.key === 'year')!;
  const month = pillars.find((p) => p.key === 'month')!;
  const day = pillars.find((p) => p.key === 'day')!;

  const add = (key: PillarKey, name: string) => {
    if (!result[key].includes(name)) result[key].push(name);
  };

  const yearIdx = ZHIS.indexOf(year.zhi);
  const hongLuan = ZHIS[(3 - yearIdx + 12) % 12];
  const tianXi = ZHIS[(9 - yearIdx + 12) % 12];
  const { gu, gua } = guChenGuaSu(year.zhi);

  for (const p of pillars) {
    // 以日干、年干查
    for (const base of [day.gan, year.gan]) {
      if (TIAN_YI[base].includes(p.zhi)) add(p.key, '天乙贵人');
      if (TAI_JI[base].includes(p.zhi)) add(p.key, '太极贵人');
    }
    if (WEN_CHANG[day.gan] === p.zhi) add(p.key, '文昌贵人');
    if (LU[day.gan] === p.zhi) add(p.key, '禄神');
    if (YANG_REN[day.gan] === p.zhi) add(p.key, '羊刃');

    // 以年支、日支查（不查自身）
    for (const base of [year, day]) {
      if (base.key === p.key) continue;
      const g = GROUP_OF[base.zhi];
      if (TAO_HUA[g] === p.zhi) add(p.key, '桃花');
      if (YI_MA[g] === p.zhi) add(p.key, '驿马');
      if (HUA_GAI[g] === p.zhi) add(p.key, '华盖');
      if (JIANG_XING[g] === p.zhi) add(p.key, '将星');
    }

    // 以年支查
    if (p.key !== 'year') {
      if (p.zhi === hongLuan) add(p.key, '红鸾');
      if (p.zhi === tianXi) add(p.key, '天喜');
      if (p.zhi === gu) add(p.key, '孤辰');
      if (p.zhi === gua) add(p.key, '寡宿');
    }

    // 以月支查
    const yd = YUE_DE[GROUP_OF[month.zhi]];
    if (p.gan === yd) add(p.key, '月德贵人');
    const td = TIAN_DE[month.zhi];
    if (p.gan === td || p.zhi === td) add(p.key, '天德贵人');

    // 空亡（以日柱旬空查其余三柱）
    if (p.key !== 'day' && dayXunKong.includes(p.zhi)) add(p.key, '空亡');
  }

  if (KUI_GANG.includes(day.gan + day.zhi)) add('day', '魁罡');
  return result;
}

export const SHEN_SHA_DESC: Record<string, string> = {
  天乙贵人: '命中最吉之神，一生多得贵人相助，逢凶化吉。',
  太极贵人: '聪明好学，对哲学、玄学、宗教有天然兴趣，晚景安稳。',
  文昌贵人: '聪明伶俐，利于读书考试、文职与学术。',
  禄神: '衣食丰足，自立自强，靠自身能力获得稳定收入。',
  羊刃: '性格刚烈果断，有魄力，但需防冲动与意外，宜从事有竞争性的工作。',
  桃花: '人缘好、有魅力，异性缘佳，需把握分寸。',
  驿马: '一生多奔波走动，利于出差、外出发展与迁移变动。',
  华盖: '有艺术、宗教、哲学天赋，喜独处思考，略显孤高。',
  将星: '有组织与领导才能，容易在团队中担任要职。',
  红鸾: '主婚恋喜事，异性缘佳，利于恋爱结婚。',
  天喜: '主喜庆之事，性格开朗，人缘和睦。',
  孤辰: '性格独立，偏好独处，感情上宜多沟通。',
  寡宿: '内心较为孤独，婚姻需用心经营。',
  月德贵人: '心地善良，逢凶化吉，一生少灾。',
  天德贵人: '福德深厚，多得庇佑，遇难呈祥。',
  魁罡: '性格刚强果决，聪明有领导力，个性鲜明，大起大落。',
  空亡: '该柱所代表的六亲或事物缘分较浅，作用力减弱。',
};
