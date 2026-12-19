import { GANS, GAN_WUXING, ZHI_WUXING, isChong, isLiuHe, shiShenOf } from './constants';
import { wuXingLuckValue } from './analysis';
import { luckFromValue, shiShenTheme } from './yun';
import { L, isEn } from './lang';
import { LUNAR_MONTH_EN, SHI_SHEN_EN, cap } from './en/terms';
import type { BaziChart, DiZhi, Favorable, LifeChartData, LifeYearPoint, TianGan } from './types';

const MONTH_LABELS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
/** 流月地支：正月建寅 */
const MONTH_ZHI: DiZhi[] = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];
/** 五虎遁：年干 → 正月天干 */
const FIRST_MONTH_GAN: Record<TianGan, TianGan> = {
  甲: '丙', 己: '丙', 乙: '戊', 庚: '戊', 丙: '庚', 辛: '庚', 丁: '壬', 壬: '壬', 戊: '甲', 癸: '甲',
};

function gzValue(gz: string, fav: Favorable, zhiWeight = 1.2): number {
  if (!gz) return 0;
  const g = wuXingLuckValue(GAN_WUXING[gz[0] as TianGan], fav);
  const z = wuXingLuckValue(ZHI_WUXING[gz[1] as DiZhi], fav);
  return (g + z * zhiWeight) / (1 + zhiWeight);
}

const clamp = (n: number) => Math.max(5, Math.min(98, n));
const r1 = (n: number) => Math.round(n * 10) / 10;

/** 流年干支 → 12 个流月干支 */
export function liuYueGanZhi(yearGanZhi: string): string[] {
  const start = GANS.indexOf(FIRST_MONTH_GAN[yearGanZhi[0] as TianGan]);
  return MONTH_ZHI.map((z, i) => GANS[(start + i) % 10] + z);
}

/** 人生 K 线：每年一根 K 线，分数由大运、流年、流月喜忌及太岁/夫妻宫冲合得出 */
export function computeLifeChart(chart: BaziChart, now: Date = new Date()): LifeChartData {
  const fav = chart.favorable;
  const dayGan = chart.dayMaster.gan;
  const yearZhi = chart.pillars[0].zhi;
  const dayZhi = chart.pillars[2].zhi;
  const currentYear = now.getFullYear();

  const points: LifeYearPoint[] = [];
  let prevClose: number | null = null;

  for (const dy of chart.yun.daYun) {
    const dyValue = gzValue(dy.ganZhi, fav);
    for (const ln of dy.liuNian) {
      const lnValue = gzValue(ln.ganZhi, fav, 1);
      const z = ln.ganZhi[1] as DiZhi;
      let adj = 0;
      if (z === yearZhi) adj -= 3; // 本命年
      else if (isChong(z, yearZhi)) adj -= 5; // 冲太岁
      if (isChong(z, dayZhi)) adj -= 3;
      else if (isLiuHe(z, dayZhi)) adj += 3;
      const yearBase = 56 + dyValue * 16 + lnValue * 15 + adj;

      const months = liuYueGanZhi(ln.ganZhi).map((gz, i) => ({
        label: L(MONTH_LABELS, LUNAR_MONTH_EN)[i],
        ganZhi: gz,
        score: Math.round(clamp(yearBase + gzValue(gz, fav, 1) * 9)),
      }));
      const scores = months.map((m) => m.score);
      const close = r1(scores.reduce((a, b) => a + b, 0) / scores.length);
      const open = prevClose ?? r1(clamp(yearBase - lnValue * 6));
      const ss = shiShenOf(dayGan, ln.ganZhi[0] as TianGan);
      const luck = luckFromValue((close - 56) / 16);
      const theme = shiShenTheme()[ss][luck === 'good' ? 'good' : luck === 'bad' ? 'bad' : 'neutral'];
      points.push({
        year: ln.year,
        age: ln.age,
        ganZhi: ln.ganZhi,
        daYunGanZhi: dy.ganZhi,
        open,
        close,
        high: Math.max(...scores, open, close),
        low: Math.min(...scores, open, close),
        luck,
        isCurrent: ln.year === currentYear,
        hint: isEn() ? `${SHI_SHEN_EN[ss]} year · ${cap(theme.split(/[,;]/)[0])}` : `${ss}年 · ${theme.split('，')[0]}`,
        months,
      });
      prevClose = close;
    }
  }

  // 高点/低谷只在 18–75 岁之间找，童年和高龄的极值对用户没有参考意义
  const working = points.filter((p) => p.age >= 18 && p.age <= 75);
  const pool = working.length ? working : points;
  const peak = pool.reduce((a, b) => (b.close > a.close ? b : a));
  const trough = pool.reduce((a, b) => (b.close < a.close ? b : a));

  const cur = points.findIndex((p) => p.year === currentYear);
  let trend = '';
  if (cur >= 0 && cur + 3 < points.length) {
    const ahead = points.slice(cur + 1, cur + 4).reduce((s, p) => s + p.close, 0) / 3;
    const diff = ahead - points[cur].close;
    trend =
      diff > 3
        ? L('，未来三年处于上升通道', '; the next three years are on an upward trend')
        : diff < -3
          ? L('，未来三年宜稳守蓄力', '; the next three years call for holding steady and building strength')
          : L('，未来三年走势平稳', '; the next three years look steady');
  }
  const summary = L(
    `人生高点在 ${peak.year} 年前后（${peak.age} 岁），低谷在 ${trough.year} 年前后（${trough.age} 岁）${trend}。`,
    `Your life peak is around ${peak.year} (age ${peak.age}) and the low point around ${trough.year} (age ${trough.age})${trend}.`,
  );

  return {
    points,
    currentYear,
    peak: { year: peak.year, age: peak.age, score: peak.close },
    trough: { year: trough.year, age: trough.age, score: trough.close },
    summary,
  };
}
