/**
 * 犯太岁：生肖（年支）与流年地支的值、冲、刑、害、破关系。
 */
import { Solar } from 'lunar-typescript';
import { ZHIS, isChong, isHai, isXing } from './constants';
import type { BaziChart, DiZhi, TaiSuiItem, TaiSuiRelation, TaiSuiYear } from './types';
import { L, isEn } from './lang';
import { TAI_SUI_TEXT_EN } from './en/misc';
import { TAI_SUI_EN, ZODIAC_EN, ganZhiEn, listEn } from './en/terms';

const SHENG_XIAO: Record<DiZhi, string> = {
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔', 辰: '龙', 巳: '蛇', 午: '马', 未: '羊', 申: '猴', 酉: '鸡', 戌: '狗', 亥: '猪',
};

const PO: [DiZhi, DiZhi][] = [['子', '酉'], ['卯', '午'], ['辰', '丑'], ['未', '戌'], ['寅', '亥'], ['巳', '申']];
const isPo = (a: DiZhi, b: DiZhi) => PO.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export const TAI_SUI_TEXT: Record<TaiSuiRelation, string> = {
  值太岁: '本命年，传统说"太岁当头坐"：这一年容易有变动和压力。宜稳不宜冒进，大事多想想、多听人劝；穿戴点红色讨个吉利也无妨。',
  冲太岁: '冲太岁，这一年变动最大：工作、住所、人际关系都可能有变化。与其被动应付，不如提前规划、主动求变；出行注意安全。',
  刑太岁: '刑太岁，容易有口舌是非和小麻烦。说话做事留余地，签合同、办手续多看两遍。',
  害太岁: '害太岁，容易遇到小人或人际隔阂。多做事少议论，重要的事留好凭证。',
  破太岁: '破太岁，影响较轻，可能有点小破财或计划被打乱。花钱有计划，别太在意就好。',
};

const LEVEL: Record<TaiSuiRelation, TaiSuiItem['level']> = {
  值太岁: 'high', 冲太岁: 'high', 刑太岁: 'mid', 害太岁: 'low', 破太岁: 'low',
};
const LEVEL_RANK = { none: 0, low: 1, mid: 2, high: 3 } as const;

/** 生肖地支 zhi 在 yearZhi 年的太岁关系（按 值、冲、刑、害、破 顺序） */
export function taiSuiRelations(zhi: DiZhi, yearZhi: DiZhi): TaiSuiRelation[] {
  if (zhi === yearZhi) return ['值太岁'];
  const r: TaiSuiRelation[] = [];
  if (isChong(zhi, yearZhi)) r.push('冲太岁');
  if (isXing(zhi, yearZhi)) r.push('刑太岁');
  if (isHai(zhi, yearZhi)) r.push('害太岁');
  if (isPo(zhi, yearZhi)) r.push('破太岁');
  return r;
}

export function taiSuiItem(zhi: DiZhi, yearZhi: DiZhi): TaiSuiItem {
  const relations = taiSuiRelations(zhi, yearZhi);
  const level = relations.reduce<TaiSuiItem['level']>(
    (lv, r) => (LEVEL_RANK[LEVEL[r]] > LEVEL_RANK[lv] ? LEVEL[r] : lv),
    'none',
  );
  return {
    zhi,
    shengXiao: SHENG_XIAO[zhi],
    relations,
    level,
    text: relations.length
      ? relations.map((r) => L(TAI_SUI_TEXT, TAI_SUI_TEXT_EN)[r]).join(L('', ' '))
      : L('今年与太岁没有冲犯，按部就班就好，适合稳步推进计划。', 'No conflict with Tai Sui this year: carry on as usual and move your plans forward steadily.'),
  };
}

/** 某一年的犯太岁一览（年份按立春划分的命理年；这里取该公历年年中的干支） */
export function getTaiSuiYear(year: number): TaiSuiYear {
  const ganZhi = Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiExact();
  const yearZhi = ganZhi[1] as DiZhi;
  const items = ZHIS.map((z) => taiSuiItem(z, yearZhi));
  const parts: string[] = [];
  for (const rel of ['值太岁', '冲太岁', '刑太岁', '害太岁', '破太岁'] as TaiSuiRelation[]) {
    const holders = items.filter((i) => i.relations.includes(rel));
    if (!holders.length) continue;
    parts.push(
      isEn()
        ? `${listEn(holders.map((i) => ZODIAC_EN[i.shengXiao]))}: ${TAI_SUI_EN[rel]}`
        : `${holders.map((i) => `属${i.shengXiao}`).join('、')}${rel}`,
    );
  }
  return {
    year,
    ganZhi,
    shengXiao: SHENG_XIAO[yearZhi],
    items,
    summary: L(
      `${year} ${ganZhi}年（${SHENG_XIAO[yearZhi]}年）：${parts.join('；')}。`,
      `${year}, the ${ganZhiEn(ganZhi)} year (Year of the ${ZODIAC_EN[SHENG_XIAO[yearZhi]]}): ${parts.join('; ')}.`,
    ),
  };
}

/** 个人：本人生肖在某年的太岁情况 */
export function personalTaiSui(chart: BaziChart, year: number): TaiSuiItem {
  const ganZhi = Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiExact();
  return taiSuiItem(chart.pillars[0].zhi, ganZhi[1] as DiZhi);
}

export { SHENG_XIAO };
