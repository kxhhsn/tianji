import { GAN_HE, SAN_HE, ZHIS, isChong, isGanChong, isHai, isLiuHe } from './constants';
import type { DiZhi, GanZhiRelation, Luck, PillarKey, TianGan, WuXing } from './types';
import { isEn } from './lang';
import { GAN_EN, WUXING_EN as W, ZHI_EN, cap, listEn } from './en/terms';

interface RawPillar {
  key: PillarKey;
  gan: TianGan;
  zhi: DiZhi;
}

const PILLAR_NAME: Record<PillarKey, string> = { year: '年', month: '月', day: '日', time: '时' };
const PILLAR_DOMAIN: Record<PillarKey, string> = {
  year: '祖上与童年',
  month: '父母兄弟与青年',
  day: '自身与配偶',
  time: '子女与晚年',
};

const PILLAR_NAME_EN: Record<PillarKey, string> = { year: 'year', month: 'month', day: 'day', time: 'hour' };
const PILLAR_DOMAIN_EN: Record<PillarKey, string> = {
  year: 'ancestors and childhood',
  month: 'parents, siblings and young adulthood',
  day: 'yourself and your spouse',
  time: 'children and later life',
};
const XING_NAME_EN: Record<string, string> = { 无礼之刑: 'discourtesy', 无恩之刑: 'ingratitude', 恃势之刑: 'bullying' };
/** 'Zi-Chou'：几个天干或地支用连字符连接 */
const joinEn = (xs: string[]) => xs.map((x) => GAN_EN[x as TianGan] ?? ZHI_EN[x as DiZhi] ?? x).join('-');

const SAN_HUI: { zhis: DiZhi[]; wuXing: WuXing }[] = [
  { zhis: ['寅', '卯', '辰'], wuXing: '木' },
  { zhis: ['巳', '午', '未'], wuXing: '火' },
  { zhis: ['申', '酉', '戌'], wuXing: '金' },
  { zhis: ['亥', '子', '丑'], wuXing: '水' },
];
const PO: [DiZhi, DiZhi][] = [['子', '酉'], ['午', '卯'], ['巳', '申'], ['寅', '亥'], ['辰', '丑'], ['戌', '未']];
const SELF_XING: DiZhi[] = ['辰', '午', '酉', '亥'];
const XING_PAIRS: { pair: [DiZhi, DiZhi]; name: string }[] = [
  { pair: ['子', '卯'], name: '无礼之刑' },
  { pair: ['寅', '巳'], name: '无恩之刑' },
  { pair: ['巳', '申'], name: '无恩之刑' },
  { pair: ['寅', '申'], name: '无恩之刑' },
  { pair: ['丑', '戌'], name: '恃势之刑' },
  { pair: ['戌', '未'], name: '恃势之刑' },
  { pair: ['丑', '未'], name: '恃势之刑' },
];

const same = <T,>(a: T, b: T, x: T, y: T) => (a === x && b === y) || (a === y && b === x);

function domains(keys: PillarKey[]): string {
  return keys.map((k) => PILLAR_DOMAIN[k]).join('、');
}
function where(keys: PillarKey[]): string {
  return keys.map((k) => PILLAR_NAME[k]).join('');
}

/** 原局四柱之间的天干、地支关系（合冲刑害破、三合三会） */
export function computeRelations(pillars: RawPillar[]): GanZhiRelation[] {
  const out: GanZhiRelation[] = [];
  const en = isEn();
  const push = (
    kind: GanZhiRelation['kind'],
    type: GanZhiRelation['type'],
    keys: PillarKey[],
    label: string,
    luck: Luck,
    meaning: string,
    labelEn: string,
    meaningEn: string,
  ) => {
    const description = en
      ? `${cap(listEn(keys.map((k) => PILLAR_NAME_EN[k])))} pillars: ${meaningEn}. This involves ${listEn(keys.map((k) => PILLAR_DOMAIN_EN[k]))}.`
      : `${where(keys)}柱${meaning}，涉及${domains(keys)}。`;
    out.push({ kind, type, pillars: keys, label: en ? labelEn : label, luck, description });
  };

  // ── 天干两两关系
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i];
      const b = pillars[j];
      const he = GAN_HE.find((g) => same(a.gan, b.gan, g.pair[0], g.pair[1]));
      if (he) {
        push('gan', '天干五合', [a.key, b.key], `${a.gan}${b.gan}合化${he.wuXing}`, 'good', '天干相合，彼此吸引、情谊和合',
          `${joinEn([a.gan, b.gan])} combine into ${W[he.wuXing]}`, 'the stems combine, bringing mutual attraction and goodwill');
      } else if (isGanChong(a.gan, b.gan)) {
        push('gan', '天干相冲', [a.key, b.key], `${a.gan}${b.gan}相冲`, 'bad', '天干相冲，观念易有冲突，相关事项多变动',
          `${joinEn([a.gan, b.gan])} clash`, 'the stems clash, so views tend to conflict and related matters change often');
      }
    }
  }

  // ── 地支三会、三合（三支俱全）
  const zhiKeys = (z: DiZhi) => pillars.filter((p) => p.zhi === z).map((p) => p.key);
  const usedInFull = new Set<string>();
  for (const g of SAN_HUI) {
    if (g.zhis.every((z) => zhiKeys(z).length)) {
      const keys = g.zhis.map((z) => zhiKeys(z)[0]);
      push('zhi', '地支三会', keys, `${g.zhis.join('')}三会${g.wuXing}局`, 'neutral', `会成${g.wuXing}方，${g.wuXing}的力量极强`,
        `${joinEn(g.zhis)} ${W[g.wuXing]} directional combination`, `they gather into a ${W[g.wuXing]} direction, making ${W[g.wuXing]} extremely strong`);
    }
  }
  for (const g of SAN_HE) {
    if (g.zhis.every((z) => zhiKeys(z).length)) {
      const keys = g.zhis.map((z) => zhiKeys(z)[0]);
      g.zhis.forEach((z) => usedInFull.add(`${g.wuXing}${z}`));
      push('zhi', '地支三合', keys, `${g.zhis.join('')}三合${g.wuXing}局`, 'good', `合成${g.wuXing}局，力量汇聚、彼此助力`,
        `${joinEn(g.zhis)} ${W[g.wuXing]} Three Harmony`, `they form a ${W[g.wuXing]} frame, pooling strength and supporting each other`);
    }
  }
  // 三刑俱全
  for (const trio of [['寅', '巳', '申'], ['丑', '戌', '未']] as DiZhi[][]) {
    if (trio.every((z) => zhiKeys(z).length)) {
      const keys = trio.map((z) => zhiKeys(z)[0]);
      push('zhi', '地支相刑', keys, `${trio.join('')}三刑`, 'bad', '三刑俱全，易有是非、伤病或官讼，宜修身守法',
        `${joinEn(trio)} triple punishment`, 'a full triple punishment can bring disputes, injury or legal trouble; act with integrity and stay within the law');
    }
  }

  // ── 地支两两关系
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i];
      const b = pillars[j];
      const keys = [a.key, b.key];
      if (isLiuHe(a.zhi, b.zhi)) {
        push('zhi', '地支六合', keys, `${a.zhi}${b.zhi}六合`, 'good', '地支六合，关系亲密和谐，多得助力',
          `${joinEn([a.zhi, b.zhi])} Six Harmony`, 'the branches combine in harmony, bringing closeness and plenty of support');
      }
      if (isChong(a.zhi, b.zhi)) {
        push('zhi', '地支六冲', keys, `${a.zhi}${b.zhi}相冲`, 'bad', '地支相冲，主动荡变化，相关宫位易有分离、迁移',
          `${joinEn([a.zhi, b.zhi])} clash`, 'the branches clash, bringing upheaval and change, with separation or relocation in the related areas');
      }
      const half = SAN_HE.find(
        (g) => a.zhi !== b.zhi && g.zhis.includes(a.zhi) && g.zhis.includes(b.zhi) &&
          !(usedInFull.has(`${g.wuXing}${a.zhi}`) && usedInFull.has(`${g.wuXing}${b.zhi}`)),
      );
      if (half) {
        const zhong = half.zhis[1]; // 子午卯酉为中神
        const isHalf = a.zhi === zhong || b.zhi === zhong;
        push(
          'zhi',
          '地支半合',
          keys,
          `${a.zhi}${b.zhi}${isHalf ? '半合' : '拱合'}${half.wuXing}局`,
          'good',
          isHalf ? `半合${half.wuXing}局，彼此配合、力量相聚` : `拱合${half.wuXing}局，暗中相合，力量较弱`,
          `${joinEn([a.zhi, b.zhi])} ${isHalf ? 'half combination' : 'arching combination'} into ${W[half.wuXing]}`,
          isHalf
            ? `a half ${W[half.wuXing]} frame, working together and pooling strength`
            : `an arching ${W[half.wuXing]} frame, a hidden and weaker bond`,
        );
      }
      if (a.zhi === b.zhi && SELF_XING.includes(a.zhi)) {
        push('zhi', '地支自刑', keys, `${a.zhi}${b.zhi}自刑`, 'bad', '地支自刑，易自我纠结、钻牛角尖',
          `${joinEn([a.zhi, b.zhi])} self-punishment`, 'self-punishing branches, prone to inner conflict and overthinking');
      }
      const xing = XING_PAIRS.find((x) => same(a.zhi, b.zhi, x.pair[0], x.pair[1]));
      if (xing) {
        push('zhi', '地支相刑', keys, `${a.zhi}${b.zhi}相刑（${xing.name}）`, 'bad', '地支相刑，彼此摩擦，易有是非或小伤',
          `${joinEn([a.zhi, b.zhi])} punishment (${XING_NAME_EN[xing.name]})`, 'the branches punish each other, causing friction, disputes or minor injuries');
      }
      if (isHai(a.zhi, b.zhi)) {
        push('zhi', '地支相害', keys, `${a.zhi}${b.zhi}相害`, 'bad', '地支相害，暗中损耗，需防小人与误会',
          `${joinEn([a.zhi, b.zhi])} harm`, 'the branches harm each other, a hidden drain; watch out for backstabbing and misunderstandings');
      }
      if (PO.some(([x, y]) => same(a.zhi, b.zhi, x, y))) {
        push('zhi', '地支相破', keys, `${a.zhi}${b.zhi}相破`, 'bad', '地支相破，事情易有反复、小有破损',
          `${joinEn([a.zhi, b.zhi])} destruction`, 'the branches break each other, so plans may go back and forth with minor losses');
      }
    }
  }
  return out;
}

/** 十二长生顺序 */
const CHANG_SHENG = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
/** 各天干长生之位 */
const CHANG_SHENG_START: Record<TianGan, DiZhi> = {
  甲: '亥', 乙: '午', 丙: '寅', 丁: '酉', 戊: '寅', 己: '酉', 庚: '巳', 辛: '子', 壬: '申', 癸: '卯',
};
const YANG_GAN: TianGan[] = ['甲', '丙', '戊', '庚', '壬'];

/** 天干 gan 在地支 zhi 的十二长生状态（阳干顺行、阴干逆行） */
export function changSheng(gan: TianGan, zhi: DiZhi): string {
  const start = ZHIS.indexOf(CHANG_SHENG_START[gan]);
  const target = ZHIS.indexOf(zhi);
  const step = YANG_GAN.includes(gan) ? (target - start + 12) % 12 : (start - target + 12) % 12;
  return CHANG_SHENG[step];
}
