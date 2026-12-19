import type { DiZhi, ShiShen, TianGan, WuXing, YinYang } from './types';

export const GANS: TianGan[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const ZHIS: DiZhi[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const WUXINGS: WuXing[] = ['木', '火', '土', '金', '水'];

export const GAN_WUXING: Record<TianGan, WuXing> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
};

export const ZHI_WUXING: Record<DiZhi, WuXing> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};

export const GAN_YINYANG: Record<TianGan, YinYang> = {
  甲: '阳', 乙: '阴', 丙: '阳', 丁: '阴', 戊: '阳', 己: '阴', 庚: '阳', 辛: '阴', 壬: '阳', 癸: '阴',
};

export const ZHI_YINYANG: Record<DiZhi, YinYang> = {
  子: '阳', 丑: '阴', 寅: '阳', 卯: '阴', 辰: '阳', 巳: '阴',
  午: '阳', 未: '阴', 申: '阳', 酉: '阴', 戌: '阳', 亥: '阴',
};

/** 地支藏干，本气在前，权重按本气/中气/余气 */
export const ZHI_HIDDEN: Record<DiZhi, { gan: TianGan; weight: number }[]> = {
  子: [{ gan: '癸', weight: 1 }],
  丑: [{ gan: '己', weight: 0.6 }, { gan: '癸', weight: 0.3 }, { gan: '辛', weight: 0.1 }],
  寅: [{ gan: '甲', weight: 0.6 }, { gan: '丙', weight: 0.3 }, { gan: '戊', weight: 0.1 }],
  卯: [{ gan: '乙', weight: 1 }],
  辰: [{ gan: '戊', weight: 0.6 }, { gan: '乙', weight: 0.3 }, { gan: '癸', weight: 0.1 }],
  巳: [{ gan: '丙', weight: 0.6 }, { gan: '庚', weight: 0.3 }, { gan: '戊', weight: 0.1 }],
  午: [{ gan: '丁', weight: 0.7 }, { gan: '己', weight: 0.3 }],
  未: [{ gan: '己', weight: 0.6 }, { gan: '丁', weight: 0.3 }, { gan: '乙', weight: 0.1 }],
  申: [{ gan: '庚', weight: 0.6 }, { gan: '壬', weight: 0.3 }, { gan: '戊', weight: 0.1 }],
  酉: [{ gan: '辛', weight: 1 }],
  戌: [{ gan: '戊', weight: 0.6 }, { gan: '辛', weight: 0.3 }, { gan: '丁', weight: 0.1 }],
  亥: [{ gan: '壬', weight: 0.7 }, { gan: '甲', weight: 0.3 }],
};

/** 五行相生：key 生 value */
export const SHENG: Record<WuXing, WuXing> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
/** 五行相克：key 克 value */
export const KE: Record<WuXing, WuXing> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

/** 生我者 */
export function shengWo(w: WuXing): WuXing {
  return (Object.keys(SHENG) as WuXing[]).find((k) => SHENG[k] === w)!;
}
/** 克我者 */
export function keWo(w: WuXing): WuXing {
  return (Object.keys(KE) as WuXing[]).find((k) => KE[k] === w)!;
}

/** 以日主 dayGan 看 other 天干的十神 */
export function shiShenOf(dayGan: TianGan, other: TianGan): ShiShen {
  const me = GAN_WUXING[dayGan];
  const it = GAN_WUXING[other];
  const same = GAN_YINYANG[dayGan] === GAN_YINYANG[other];
  if (it === me) return same ? '比肩' : '劫财';
  if (SHENG[me] === it) return same ? '食神' : '伤官';
  if (KE[me] === it) return same ? '偏财' : '正财';
  if (KE[it] === me) return same ? '七杀' : '正官';
  return same ? '偏印' : '正印';
}

/** 以日主看地支（取本气）的十神 */
export function shiShenOfZhi(dayGan: TianGan, zhi: DiZhi): ShiShen {
  return shiShenOf(dayGan, ZHI_HIDDEN[zhi][0].gan);
}

/** 十神所代表的五行相对日主的关系 */
export function shiShenWuXing(dayGan: TianGan, s: ShiShen): WuXing {
  const me = GAN_WUXING[dayGan];
  switch (s) {
    case '比肩': case '劫财': return me;
    case '食神': case '伤官': return SHENG[me];
    case '偏财': case '正财': return KE[me];
    case '七杀': case '正官': return keWo(me);
    default: return shengWo(me);
  }
}

export const LIU_HE: [DiZhi, DiZhi][] = [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']];
export const LIU_CHONG: [DiZhi, DiZhi][] = [['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']];
export const LIU_HAI: [DiZhi, DiZhi][] = [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']];
export const SAN_HE: { zhis: DiZhi[]; wuXing: WuXing }[] = [
  { zhis: ['申', '子', '辰'], wuXing: '水' },
  { zhis: ['亥', '卯', '未'], wuXing: '木' },
  { zhis: ['寅', '午', '戌'], wuXing: '火' },
  { zhis: ['巳', '酉', '丑'], wuXing: '金' },
];
/** 相刑（含自刑） */
export const XING: [DiZhi, DiZhi][] = [
  ['寅', '巳'], ['巳', '申'], ['申', '寅'],
  ['丑', '戌'], ['戌', '未'], ['未', '丑'],
  ['子', '卯'],
  ['辰', '辰'], ['午', '午'], ['酉', '酉'], ['亥', '亥'],
];
export const GAN_HE: { pair: [TianGan, TianGan]; wuXing: WuXing }[] = [
  { pair: ['甲', '己'], wuXing: '土' },
  { pair: ['乙', '庚'], wuXing: '金' },
  { pair: ['丙', '辛'], wuXing: '水' },
  { pair: ['丁', '壬'], wuXing: '木' },
  { pair: ['戊', '癸'], wuXing: '火' },
];

function inPairs<T>(pairs: [T, T][], a: T, b: T): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}
export const isLiuHe = (a: DiZhi, b: DiZhi) => inPairs(LIU_HE, a, b);
export const isChong = (a: DiZhi, b: DiZhi) => inPairs(LIU_CHONG, a, b);
export const isHai = (a: DiZhi, b: DiZhi) => inPairs(LIU_HAI, a, b);
export const isXing = (a: DiZhi, b: DiZhi) => inPairs(XING, a, b);
export const isSanHe = (a: DiZhi, b: DiZhi) =>
  a !== b && SAN_HE.some((g) => g.zhis.includes(a) && g.zhis.includes(b));
export const isGanHe = (a: TianGan, b: TianGan) => GAN_HE.some((g) => inPairs([g.pair], a, b));

/** 天干相冲（甲庚、乙辛、丙壬、丁癸） */
export const isGanChong = (a: TianGan, b: TianGan) =>
  inPairs<TianGan>([['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']], a, b);

export const WUXING_COLORS: Record<WuXing, string[]> = {
  木: ['绿色', '青色'],
  火: ['红色', '紫色'],
  土: ['黄色', '棕色'],
  金: ['白色', '金色'],
  水: ['黑色', '蓝色'],
};
export const WUXING_DIRECTIONS: Record<WuXing, string> = {
  木: '东方', 火: '南方', 土: '本地或中部', 金: '西方', 水: '北方',
};
export const WUXING_NUMBERS: Record<WuXing, number[]> = {
  水: [1, 6], 火: [2, 7], 木: [3, 8], 金: [4, 9], 土: [5, 0],
};
export const WUXING_INDUSTRIES: Record<WuXing, string[]> = {
  木: ['教育', '文化出版', '园林农林', '医药', '服装纺织', '设计'],
  火: ['互联网与科技', '电子电力', '餐饮', '传媒演艺', '能源', '美容'],
  土: ['房地产', '建筑', '农业', '仓储物流', '咨询中介', '保险'],
  金: ['金融', '机械制造', '汽车', '法律', '珠宝五金', '军警'],
  水: ['贸易', '运输航运', '旅游', '水产饮品', '营销', '传播'],
};
export const WUXING_ORGANS: Record<WuXing, string> = {
  木: '肝胆、筋骨、眼睛',
  火: '心脏、小肠、血液循环',
  土: '脾胃、消化系统、肌肉',
  金: '肺部、大肠、呼吸道与皮肤',
  水: '肾脏、膀胱、泌尿与生殖系统',
};

/** 十二时辰 */
export const SHI_CHEN: { zhi: DiZhi; range: string }[] = [
  { zhi: '子', range: '23-1点' }, { zhi: '丑', range: '1-3点' }, { zhi: '寅', range: '3-5点' },
  { zhi: '卯', range: '5-7点' }, { zhi: '辰', range: '7-9点' }, { zhi: '巳', range: '9-11点' },
  { zhi: '午', range: '11-13点' }, { zhi: '未', range: '13-15点' }, { zhi: '申', range: '15-17点' },
  { zhi: '酉', range: '17-19点' }, { zhi: '戌', range: '19-21点' }, { zhi: '亥', range: '21-23点' },
];
