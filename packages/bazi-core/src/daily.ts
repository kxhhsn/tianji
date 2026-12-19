import { Solar } from 'lunar-typescript';
import {
  GAN_WUXING,
  SHI_CHEN,
  WUXING_COLORS,
  WUXING_DIRECTIONS,
  WUXING_NUMBERS,
  ZHI_WUXING,
  isChong,
  isLiuHe,
  isSanHe,
  isXing,
  shiShenOf,
} from './constants';
import { wuXingLuckValue } from './analysis';
import { SHI_SHEN_THEME, shiShenTheme } from './yun';
import { L, isEn } from './lang';
import { DAILY_ASPECT_TEXT_EN } from './en/fortune';
import { FESTIVAL_EN, JI_SHEN_EN, PENG_ZU_EN, XIONG_SHA_EN, YI_JI_EN } from './en/almanac';
import {
  DIRECTION_EN, JIE_QI_EN, SHI_SHEN_EN, WEEKDAY_EN, ZHI_EN, ZODIAC_EN, cap, ganZhiEn, hourRangeEn, lunarCellEn, lunarTextEn,
} from './en/terms';
import type { Almanac, BaziChart, CalendarDay, DailyAspect, DailyFortune, DiZhi, MonthFortune, ShiShen, TianGan } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

/** lunar-typescript 漏译的凶煞名 */
const SHA_FIX: Record<string, string> = { 'sn.daTui': '大退', 'sn.guiKu': '鬼哭', 'sn.sanSang': '三丧', 'sn.siLi': '四离' };

/** 黄历词汇按当前语言（中文原样；英文查表，查不到原样） */
const tr = (table: Record<string, string>) => (x: string) => (isEn() ? (table[x] ?? x) : x);
export const yiJiText = tr(YI_JI_EN);
export const festivalText = tr(FESTIVAL_EN);
export const jieQiText = tr(JIE_QI_EN);
const jiShenText = tr(JI_SHEN_EN);
const xiongShaText = tr(XIONG_SHA_EN);
const pengZuText = tr(PENG_ZU_EN);
const positionText = tr(DIRECTION_EN);

/** 当天黄历（与个人命盘无关） */
export function getAlmanac(date: Date = new Date()): Almanac {
  const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const lunar = solar.getLunar();
  const festivals = [...solar.getFestivals(), ...lunar.getFestivals()].map(festivalText);
  const jieQi = lunar.getJieQi() || undefined;
  const real = (xs: string[]) => xs.filter((x) => x !== '无');
  const chong = `${lunar.getDayChongGan()}${lunar.getDayChong()}`;
  return {
    date: `${solar.getYear()}-${pad(solar.getMonth())}-${pad(solar.getDay())}`,
    weekday: L(`星期${solar.getWeekInChinese()}`, WEEKDAY_EN[solar.getWeek()]),
    lunarText: L(
      `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      lunarTextEn(`${lunar.getMonthInChinese()}月`, lunar.getDay(), lunar.getYearInGanZhi()),
    ),
    yearGanZhi: lunar.getYearInGanZhiExact(),
    monthGanZhi: lunar.getMonthInGanZhiExact(),
    dayGanZhi: lunar.getDayInGanZhiExact(),
    yi: isEn() ? real(lunar.getDayYi()).map(yiJiText) : lunar.getDayYi(),
    ji: isEn() ? real(lunar.getDayJi()).map(yiJiText) : lunar.getDayJi(),
    chongSha: L(
      `冲${lunar.getDayChongShengXiao()}(${chong})煞${lunar.getDaySha()}`,
      `${ZODIAC_EN[lunar.getDayChongShengXiao()] ?? lunar.getDayChongShengXiao()} (${ganZhiEn(chong)}), sha in the ${DIRECTION_EN[lunar.getDaySha()] ?? lunar.getDaySha()}`,
    ),
    pengZu: [lunar.getPengZuGan(), lunar.getPengZuZhi()].map(pengZuText),
    jiShen: isEn() ? real(lunar.getDayJiShen()).map(jiShenText) : lunar.getDayJiShen(),
    xiongSha: lunar.getDayXiongSha().map((x) => SHA_FIX[x] ?? x).filter((x) => !isEn() || x !== '无').map(xiongShaText),
    positions: {
      xi: positionText(lunar.getDayPositionXiDesc()),
      cai: positionText(lunar.getDayPositionCaiDesc()),
      fu: positionText(lunar.getDayPositionFuDesc()),
    },
    festivals,
    jieQi: jieQi && jieQiText(jieQi),
  };
}

/** 流日十神对四个方面的加减分 */
const DAY_THEME: Record<ShiShen, { career: number; wealth: number; love: number; health: number }> = {
  比肩: { career: 0, wealth: -0.5, love: 0, health: 0.5 },
  劫财: { career: 0, wealth: -1, love: -0.5, health: 0 },
  食神: { career: 0.5, wealth: 0.5, love: 1, health: 0.5 },
  伤官: { career: 0.5, wealth: 0, love: -0.5, health: 0 },
  偏财: { career: 0.5, wealth: 1, love: 0.5, health: 0 },
  正财: { career: 0.5, wealth: 1, love: 0.5, health: 0 },
  七杀: { career: 0.5, wealth: 0, love: -0.5, health: -1 },
  正官: { career: 1, wealth: 0.5, love: 0.5, health: 0 },
  偏印: { career: 0, wealth: -0.5, love: -0.5, health: 0 },
  正印: { career: 0.5, wealth: 0, love: 0.5, health: 0.5 },
};

export const DAILY_ASPECT_TEXT: Record<DailyAspect['key'], [string, string, string]> = {
  career: ['工作推进受阻，宜按部就班、少做重大决定', '工作平稳，按计划推进即可', '工作顺利，适合主动争取机会、推进重要项目'],
  wealth: ['财运偏弱，忌冲动消费与高风险投资', '财运平稳，收支均衡', '财运旺，可留意合作与投资机会'],
  love: ['感情上易有误会，多些耐心与倾听', '感情平稳，适合日常陪伴', '桃花运佳，单身者易遇心仪对象，有伴者感情升温'],
  health: ['注意休息，避免熬夜与过度劳累', '身体状况平稳，保持规律作息', '精力充沛，适合运动锻炼'],
};

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

/** 个人每日运势：流日干支 × 命盘 */
export function computeDaily(chart: BaziChart, date: Date = new Date()): DailyFortune {
  const almanac = getAlmanac(date);
  const dayGz = almanac.dayGanZhi;
  const g = dayGz[0] as TianGan;
  const z = dayGz[1] as DiZhi;
  const fav = chart.favorable;
  const dayMaster = chart.dayMaster.gan;
  const myDayZhi = chart.pillars[2].zhi;
  const ss = shiShenOf(dayMaster, g);

  // 五行喜忌（地支力量略大于天干）
  let value = wuXingLuckValue(GAN_WUXING[g], fav) * 11 + wuXingLuckValue(ZHI_WUXING[z], fav) * 13;
  // 与日支的关系
  const relations: string[] = [];
  if (isChong(z, myDayZhi)) {
    value -= 8;
    relations.push(
      L(
        `今日${z}冲你的日支${myDayZhi}，情绪与计划易有波动，出行注意安全`,
        `today's ${ZHI_EN[z]} clashes with your day branch ${ZHI_EN[myDayZhi]}: moods and plans may be unsettled, so take care when out and about`,
      ),
    );
  } else if (isLiuHe(z, myDayZhi)) {
    value += 8;
    relations.push(
      L(
        `今日${z}与你的日支${myDayZhi}相合，人际和顺，易得助力`,
        `today's ${ZHI_EN[z]} combines with your day branch ${ZHI_EN[myDayZhi]}: smooth relationships and easy help from others`,
      ),
    );
  } else if (isSanHe(z, myDayZhi)) {
    value += 4;
    relations.push(
      L(`今日${z}与日支${myDayZhi}半合，做事配合度高`, `today's ${ZHI_EN[z]} half-combines with your day branch ${ZHI_EN[myDayZhi]}: teamwork goes well`),
    );
  }
  if (isXing(z, myDayZhi)) {
    value -= 4;
    relations.push(L('今日与日支相刑，言行宜谨慎', 'today punishes your day branch: be careful in what you say and do'));
  }
  const score = Math.round(clamp(64 + value, 30, 96));
  const level: DailyFortune['level'] =
    score >= 84 ? '大吉' : score >= 70 ? '吉' : score >= 55 ? '平' : score >= 44 ? '小凶' : '凶';

  const theme = DAY_THEME[ss];
  const base = (score - 64) / 16; // 约 -2 ~ +2
  const aspects: DailyAspect[] = (['career', 'wealth', 'love', 'health'] as const).map((key) => {
    const raw = 3 + base + theme[key];
    const stars = Math.round(clamp(raw, 1, 5));
    const tier = stars <= 2 ? 0 : stars === 3 ? 1 : 2;
    const title = L(
      ({ career: '事业', wealth: '财运', love: '感情', health: '健康' } as const)[key],
      ({ career: 'Career', wealth: 'Wealth', love: 'Love', health: 'Health' } as const)[key],
    );
    return { key, title, stars, text: L(DAILY_ASPECT_TEXT, DAILY_ASPECT_TEXT_EN)[key][tier] };
  });

  const good = [...fav.yongShen, ...fav.xiShen];
  const luckyWx = good[0];
  const luckyHours = SHI_CHEN.filter((s) => good.includes(ZHI_WUXING[s.zhi]) && !isChong(s.zhi, myDayZhi))
    .slice(0, 3)
    .map((s) => L(`${s.zhi}时 ${s.range}`, `${ZHI_EN[s.zhi]} hour ${hourRangeEn(s.range)}`));

  // 文案按当天吉凶选择，避免「大吉」却写「压力很大」
  const tone = score >= 70 ? 'good' : score < 55 ? 'bad' : 'neutral';
  const summary = L(
    `今日${dayGz}日，逢${ss}，${SHI_SHEN_THEME[ss][tone]}。` + (relations.length ? relations.join('；') + '。' : ''),
    `Today is a ${ganZhiEn(dayGz)} day, bringing ${SHI_SHEN_EN[ss]}: ${shiShenTheme()[ss][tone]}.` +
      (relations.length ? ` ${relations.map(cap).join('. ')}.` : ''),
  );

  return {
    date: almanac.date,
    score,
    level,
    dayShiShen: ss,
    summary,
    aspects,
    lucky: {
      colors: WUXING_COLORS[luckyWx],
      direction: WUXING_DIRECTIONS[luckyWx],
      numbers: WUXING_NUMBERS[luckyWx],
      hours: luckyHours,
    },
    almanac,
  };
}

/** 月度运势日历：当月每天的个人运势分数 */
export function computeMonthFortune(chart: BaziChart, year: number, month: number): MonthFortune {
  const daysInMonth = new Date(year, month, 0).getDate();
  const days: CalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month - 1, d);
    const f = computeDaily(chart, date);
    const lunar = Solar.fromYmd(year, month, d).getLunar();
    const lunarDay = isEn()
      ? lunarCellEn(`${lunar.getMonthInChinese()}月`, lunar.getDay())
      : lunar.getDay() === 1
        ? `${lunar.getMonthInChinese()}月`
        : lunar.getDayInChinese();
    const mark = f.almanac.jieQi || f.almanac.festivals[0];
    days.push({
      date: f.date,
      day: d,
      weekday: date.getDay(),
      score: f.score,
      level: f.level,
      dayGanZhi: f.almanac.dayGanZhi,
      lunarDay,
      ...(mark ? { mark } : {}),
    });
  }
  const sorted = [...days].sort((a, b) => b.score - a.score);
  return {
    year,
    month,
    days,
    bestDays: sorted.slice(0, 3).map((d) => d.date),
    worstDays: sorted.slice(-3).reverse().map((d) => d.date),
    average: Math.round(days.reduce((s, d) => s + d.score, 0) / days.length),
  };
}
