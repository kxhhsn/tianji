import { DAY_MASTER_PROFILE, topShiShen } from './readings';
import type { BaziChart, Persona, ShiShen } from './types';
import { L, isEn } from './lang';
import { ARCHETYPE_EN } from './en/fortune';
import { DAY_MASTER_PROFILE_EN } from './en/readings';
import { STRENGTH_EN } from './en/terms';

export const ARCHETYPE: Record<ShiShen, { name: string; motto: string; strengths: string[]; growth: string[]; keywords: string[] }> = {
  比肩: { name: '自主开拓者', motto: '我的路，我自己走。', strengths: ['独立自主', '意志坚定', '重情重义'], growth: ['学会借力', '适度让步'], keywords: ['独立', '坚持'] },
  劫财: { name: '热血行动派', motto: '想到就去做，边走边修正。', strengths: ['行动力强', '敢闯敢拼', '人缘广'], growth: ['控制开销', '三思而后行'], keywords: ['行动', '冒险'] },
  食神: { name: '生活美学家', motto: '把日子过成诗，也是一种才华。', strengths: ['乐观平和', '品味出众', '富有才艺'], growth: ['增强紧迫感', '少些拖延'], keywords: ['乐观', '审美'] },
  伤官: { name: '创意破局者', motto: '规则是用来被重新定义的。', strengths: ['思维新颖', '表达力强', '才华横溢'], growth: ['收敛锋芒', '照顾他人感受'], keywords: ['创意', '叛逆'] },
  偏财: { name: '机遇猎手', motto: '机会来时，我总在场。', strengths: ['眼光敏锐', '慷慨大方', '善于交际'], growth: ['控制风险', '专注长期'], keywords: ['机敏', '豪爽'] },
  正财: { name: '稳健经营者', motto: '慢一点没关系，稳才是快。', strengths: ['务实可靠', '理财有方', '责任心强'], growth: ['适当冒险', '放松享受'], keywords: ['务实', '稳健'] },
  七杀: { name: '无畏挑战者', motto: '压力越大，我越清醒。', strengths: ['魄力十足', '抗压力强', '果断决策'], growth: ['控制脾气', '学会示弱'], keywords: ['魄力', '担当'] },
  正官: { name: '秩序守护者', motto: '守规矩的人，走得最远。', strengths: ['自律守信', '责任感强', '处事得体'], growth: ['跳出框架', '允许不完美'], keywords: ['自律', '正直'] },
  偏印: { name: '灵感探索者', motto: '我对世界的好奇，永远比答案多。', strengths: ['悟性极高', '思维独特', '钻研力强'], growth: ['多与人连接', '把想法落地'], keywords: ['灵感', '独特'] },
  正印: { name: '智慧滋养者', motto: '温柔且坚定地照亮身边的人。', strengths: ['宽厚仁慈', '好学上进', '包容力强'], growth: ['增强主动性', '减少依赖'], keywords: ['温厚', '好学'] },
};

/** 命格人格画像：日主意象 × 最突出十神的人格原型 */
export function computePersona(chart: BaziChart): Persona {
  const profile = L(DAY_MASTER_PROFILE, DAY_MASTER_PROFILE_EN)[chart.dayMaster.gan];
  const top = topShiShen(chart, 1)[0];
  const a = L(ARCHETYPE, ARCHETYPE_EN)[top];
  const image = profile.image;
  return {
    title: `${image} · ${a.name}`,
    image,
    archetype: a.name,
    motto: a.motto,
    keywords: Array.from(
      new Set([...profile.tags.slice(0, 2), ...a.keywords, isEn() ? STRENGTH_EN[chart.strength.level] : chart.strength.level]),
    ).slice(0, 5),
    strengths: a.strengths,
    growth: a.growth,
    element: chart.dayMaster.wuXing,
  };
}
