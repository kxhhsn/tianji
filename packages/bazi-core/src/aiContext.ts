import { Solar } from 'lunar-typescript';

import { computeLifeChart } from './lifeChart';
import { lunarBirthday } from './lunarCalendar';
import { computePersona } from './persona';
import type { BaziChart } from './types';

/**
 * 把命盘整理成给大模型阅读的结构化中文摘要。
 * 原则：只给事实（排盘结果与规则分析），解读交给模型；控制在约 1500 字以内。
 * 隐私：这段文字会发给第三方 AI 平台，不放名字和出生地名（解读用不到），只给排盘结果和时区。
 */
export function describeChartForAI(chart: BaziChart, now: Date = new Date()): string {
  const i = chart.input;
  const p = chart.pillars;
  const lines: string[] = [];
  const thisYear = now.getFullYear();

  lines.push('【基本信息】');
  lines.push(`性别：${i.gender === 'male' ? '男（乾造）' : '女（坤造）'}`);
  lines.push(`出生（排盘用时间）：公历 ${chart.solarText}；农历 ${chart.lunarText}；生肖${chart.shengXiao}；${chart.xingZuo}`);
  const notes = correctionNotesForAI(chart);
  if (notes.length) lines.push(`时间校正：${notes.join('；')}`);
  lines.push(`当前时间：${thisYear} 年（虚岁 ${nominalAge(chart, now)}）${beforeLiChunNote(now)}`);

  if (chart.timeUnknown) {
    lines.push('', '【三柱（六字）——出生时辰不详】');
    lines.push(`六字：${p.map((x) => x.ganZhi).join(' ')}（年 月 日；命主不知道出生时辰，没有时柱）`);
    lines.push('注意：不要编造或推测时柱；子女、晚年等通常要看时柱的内容只能粗略谈，并说明需要时辰才能更准。');
  } else {
    lines.push('', '【四柱八字】');
    lines.push(`八字：${p.map((x) => x.ganZhi).join(' ')}（年 月 日 时）`);
  }
  for (const x of p) {
    const hidden = x.hiddenGans.map((h) => `${h.gan}${h.wuXing}(${h.shiShen})`).join('、');
    lines.push(
      `${x.label} ${x.ganZhi}：天干${x.gan}${x.ganWuXing}【${x.ganShiShen}】，地支${x.zhi}${x.zhiWuXing}，藏干 ${hidden}；` +
        `纳音${x.naYin}；星运${x.diShi}；自坐${x.ziZuo}；空亡${x.xunKong}` +
        (x.shenSha.length ? `；神煞 ${x.shenSha.join('、')}` : ''),
    );
  }
  lines.push(chart.timeUnknown ? `胎元 ${chart.taiYuan}（命宫、身宫需要时辰，无法推算）` : `胎元 ${chart.taiYuan}，命宫 ${chart.mingGong}，身宫 ${chart.shenGong}`);
  if (chart.input.location && chart.timeCorrection.foreign) lines.push(`出生地时区：${chart.timeCorrection.zoneText}（不在北京时间地区）`);
  if (chart.relations.length) {
    lines.push(`干支关系：${chart.relations.map((r) => `${r.label}(${r.pillars.map((k) => ({ year: '年', month: '月', day: '日', time: '时' })[k]).join('')})`).join('；')}`);
  }

  lines.push('', '【五行与旺衰】');
  const wx = chart.wuXing;
  lines.push(`五行力量占比：${(['木', '火', '土', '金', '水'] as const).map((w) => `${w}${wx.percent[w]}%`).join(' ')}；个数：${(['木', '火', '土', '金', '水'] as const).map((w) => `${w}${wx.count[w]}`).join(' ')}`);
  if (wx.missing.length) lines.push(`五行缺：${wx.missing.join('、')}`);
  lines.push(`日主：${chart.dayMaster.title}。${chart.strength.summary}`);
  const f = chart.favorable;
  lines.push(`喜用：用神 ${f.yongShen.join('、')}；喜神 ${f.xiShen.join('、') || '无'}；忌神 ${f.jiShen.join('、') || '无'}。取用理由：${f.reason}`);
  const persona = computePersona(chart);
  lines.push(`人格原型（按最突出十神）：${persona.archetype}`);

  lines.push('', '【大运】');
  lines.push(`${chart.yun.startDesc}，${chart.yun.forward ? '顺排' : '逆排'}`);
  // 大运、流年的岁数 = 公历年份差 + 1；元旦到春节之间出生的人，虚岁要再多一岁，不说明会和上面的虚岁对不上
  if (chart.yun.daYun[0].startYear > lunarBirthday(chart).getYear()) lines.push('（命主生在元旦和春节之间：下面大运、流年标的岁数按公历年份算，比虚岁小 1 岁）');
  chart.yun.daYun.forEach((d, idx) => {
    if (!d.ganZhi) return;
    const cur = idx === chart.yun.currentIndex ? '（当前）' : '';
    lines.push(`${d.startAge}-${d.endAge}岁 ${d.startYear}-${d.endYear} ${d.ganZhi}${cur}：${d.ganShiShen}/${d.zhiShiShen}，规则判断${luckCn(d.luck)}`);
  });

  lines.push('', '【近年流年（规则判断）】');
  const life = computeLifeChart(chart, now);
  const near = life.points.filter((x) => x.year >= thisYear - 1 && x.year <= thisYear + 5);
  for (const y of near) {
    lines.push(`${y.year} ${y.ganZhi}（${y.age}岁，大运${y.daYunGanZhi || '童限'}）：${luckCn(y.luck)}，指数${Math.round(y.close)}；${y.hint}`);
  }
  lines.push(life.summary);

  lines.push('', '【规则断语摘要】');
  for (const r of chart.readings) lines.push(`${r.title}：${r.summary}`);

  return lines.join('\n');
}

/** 时间校正说明：真太阳时那条带出生地名，换成不含地名的说法 */
function correctionNotesForAI(chart: BaziChart): string[] {
  const tc = chart.timeCorrection;
  return tc.notes.map((n, idx) => (tc.noteKinds?.[idx] === 'solar' ? '已按出生地经度与均时差换算为真太阳时' : n));
}

/** 虚岁：按农历年（春节）计算，出生那年算 1 岁 */
function nominalAge(chart: BaziChart, now: Date): number {
  const born = lunarBirthday(chart).getYear();
  const cur = Solar.fromYmd(now.getFullYear(), now.getMonth() + 1, now.getDate()).getLunar().getYear();
  return cur - born + 1;
}

/** 元旦到立春之间，流年还是上一年的 */
function beforeLiChunNote(now: Date): string {
  const gz = Solar.fromDate(now).getLunar().getYearInGanZhiExact();
  const year = now.getFullYear();
  return gz === Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiExact() ? '' : `；还没到立春，流年仍按 ${year - 1} ${gz}年算`;
}

function luckCn(l: 'good' | 'neutral' | 'bad') {
  return l === 'good' ? '吉' : l === 'bad' ? '凶' : '平';
}
