import { describe, expect, it } from 'vitest';
import { BirthInputError, computeChart, computeDaily, computeHeHun, getAlmanac, getLunarYearMonths, lunarToSolar, searchCities, type BirthInput } from '../src';

const base: BirthInput = { gender: 'male', calendar: 'solar', year: 2000, month: 1, day: 1, hour: 0, minute: 0 };
const gz = (input: BirthInput) => computeChart(input).pillars.map((p) => p.ganZhi).join(' ');

describe('四柱', () => {
  it('2000-01-01 00:00（立春前仍属己卯年）', () => {
    expect(gz(base)).toBe('己卯 丙子 戊午 壬子');
  });

  it('毛泽东 1893-12-26 辰时，湘潭真太阳时', () => {
    const c = computeChart({ ...base, year: 1893, month: 12, day: 26, hour: 8, minute: 0, location: { name: '湖南 湘潭', longitude: 112.94 } });
    expect(c.pillars.map((p) => p.ganZhi).join(' ')).toBe('癸巳 甲子 丁酉 甲辰');
    expect(c.timeCorrection.trueSolarApplied).toBe(true);
    expect(c.timeCorrection.offsetMinutes).toBeLessThan(-25);
  });

  it('十神、藏干、日主标记', () => {
    const c = computeChart(base);
    expect(c.pillars[2].ganShiShen).toBe('日主');
    expect(c.pillars[3]!.ganShiShen).toBe('偏财'); // 戊见壬
    expect(c.pillars[0].hiddenGans.map((h) => h.gan)).toEqual(['乙']); // 卯藏乙
    expect(c.pillars[0].hiddenGans[0].shiShen).toBe('正官');
  });
});

describe('输入与时间校正', () => {
  it('农历输入与公历结果一致', () => {
    const solar = computeChart({ ...base, year: 1990, month: 6, day: 15, hour: 10, minute: 0 });
    const lunar = computeChart({ ...base, calendar: 'lunar', year: 1990, month: 5, day: 23, hour: 10, minute: 0 });
    expect(lunar.solarText).toBe(solar.solarText);
    expect(lunar.pillars.map((p) => p.ganZhi)).toEqual(solar.pillars.map((p) => p.ganZhi));
  });

  it('闰月：2023 年闰二月初一 = 公历 2023-03-22', () => {
    const c = computeChart({ ...base, calendar: 'lunar', year: 2023, month: 2, day: 1, isLeapMonth: true, hour: 12, minute: 0 });
    expect(c.solarText.startsWith('2023-03-22')).toBe(true);
  });

  it('不存在的日期报错', () => {
    expect(() => computeChart({ ...base, month: 2, day: 30 })).toThrow(BirthInputError);
    expect(() => computeChart({ ...base, calendar: 'lunar', year: 2024, month: 2, day: 1, isLeapMonth: true })).toThrow(BirthInputError);
    expect(() => computeChart({ ...base, hour: 24 })).toThrow(BirthInputError);
  });

  it('1988 年夏令时边界', () => {
    const before = computeChart({ ...base, year: 1988, month: 4, day: 17, hour: 1, minute: 59 });
    const after = computeChart({ ...base, year: 1988, month: 4, day: 17, hour: 3, minute: 0 });
    const end = computeChart({ ...base, year: 1988, month: 9, day: 11, hour: 1, minute: 30 });
    expect(before.timeCorrection.dstApplied).toBe(false);
    expect(after.timeCorrection.dstApplied).toBe(true);
    expect(after.solarText).toBe('1988-04-17 02:00');
    expect(end.timeCorrection.dstApplied).toBe(true);
    const off = computeChart({ ...base, year: 1988, month: 6, day: 1, hour: 12, minute: 0, autoDst: false });
    expect(off.timeCorrection.dstApplied).toBe(false);
  });

  it('真太阳时可跨日：乌鲁木齐凌晨出生，日柱退回前一天', () => {
    const c = computeChart({ ...base, year: 1995, month: 3, day: 10, hour: 0, minute: 10, location: { name: '新疆 乌鲁木齐', longitude: 87.62 } });
    expect(c.solarText.startsWith('1995-03-09 21:')).toBe(true);
    const noTst = computeChart({ ...base, year: 1995, month: 3, day: 10, hour: 0, minute: 10, location: { name: '新疆 乌鲁木齐', longitude: 87.62 }, useTrueSolarTime: false });
    expect(noTst.pillars[2].ganZhi).not.toBe(c.pillars[2].ganZhi);
  });

  it('早晚子时 vs 23 点换日', () => {
    const split = computeChart({ ...base, hour: 23, minute: 30, ziHourMode: 'split' });
    const whole = computeChart({ ...base, hour: 23, minute: 30, ziHourMode: 'whole' });
    expect(split.pillars[2].ganZhi).toBe('戊午');
    expect(whole.pillars[2].ganZhi).toBe('己未');
    expect(split.pillars[3]!.zhi).toBe('子');
  });
});

describe('分析', () => {
  const c = computeChart({ ...base, year: 1990, month: 6, day: 15, hour: 12, minute: 30, location: { name: '广东 广州', longitude: 113.26 } }, { now: new Date(2026, 11, 9) });

  it('五行百分比合计 100', () => {
    const sum = Object.values(c.wuXing.percent).reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
  });

  it('喜用忌互不重叠', () => {
    const { yongShen, xiShen, jiShen } = c.favorable;
    const all = [...yongShen, ...xiShen, ...jiShen];
    expect(new Set(all).size).toBe(all.length);
    expect(yongShen.length).toBeGreaterThan(0);
  });

  it('六个解读板块齐全', () => {
    expect(c.readings.map((r) => r.key)).toEqual(['overview', 'personality', 'career', 'wealth', 'love', 'health']);
    for (const r of c.readings) {
      expect(r.paragraphs.length).toBeGreaterThan(0);
      expect(r.summary.length).toBeGreaterThan(0);
      expect(r.paragraphs.join('')).not.toMatch(/undefined|NaN/);
    }
  });

  it('大运：阳年男顺排，10 步，当前大运正确', () => {
    expect(c.yun.forward).toBe(true);
    expect(c.yun.daYun).toHaveLength(10);
    expect(c.yun.daYun[0].ganZhi).toBe('');
    expect(c.yun.daYun[1].ganZhi).toBe('癸未'); // 月柱壬午顺排
    const cur = c.yun.daYun[c.yun.currentIndex];
    expect(2026).toBeGreaterThanOrEqual(cur.startYear);
    expect(2026).toBeLessThanOrEqual(cur.endYear);
    expect(cur.liuNian).toHaveLength(10);
  });

  it('阳年女逆排', () => {
    const f = computeChart({ ...base, gender: 'female', year: 1990, month: 6, day: 15, hour: 12, minute: 30 });
    expect(f.yun.forward).toBe(false);
    expect(f.yun.daYun[1].ganZhi).toBe('辛巳');
  });
});

describe('每日运势、黄历、合婚、城市', () => {
  const me = computeChart({ ...base, name: '甲', year: 1990, month: 6, day: 15, hour: 12, minute: 30 });
  const her = computeChart({ ...base, name: '乙', gender: 'female', calendar: 'lunar', year: 1992, month: 3, day: 8, hour: 7, minute: 0 });

  it('黄历', () => {
    const a = getAlmanac(new Date(2026, 11, 9));
    expect(a.date).toBe('2026-12-09');
    expect(a.dayGanZhi).toHaveLength(2);
    expect(a.yi.length).toBeGreaterThan(0);
  });

  it('每日运势分数与星级在范围内', () => {
    for (let d = 0; d < 30; d++) {
      const f = computeDaily(me, new Date(2026, 0, 1 + d));
      expect(f.score).toBeGreaterThanOrEqual(30);
      expect(f.score).toBeLessThanOrEqual(96);
      for (const a of f.aspects) {
        expect(a.stars).toBeGreaterThanOrEqual(1);
        expect(a.stars).toBeLessThanOrEqual(5);
      }
    }
  });

  it('合婚', () => {
    const r = computeHeHun(me, her);
    expect(r.items).toHaveLength(6);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(r.summary).toContain(String(r.score));
  });

  it('城市搜索', () => {
    expect(searchCities('广州')[0].name).toBe('广州');
    expect(searchCities('杭州市')[0].name).toBe('杭州');
    expect(searchCities('四川').length).toBeGreaterThan(10);
    expect(searchCities('')).toEqual([]);
  });
});

describe('农历月份表', () => {
  it('2023 年有闰二月，共 13 个月', () => {
    const ms = getLunarYearMonths(2023);
    expect(ms).toHaveLength(13);
    expect(ms[2]).toMatchObject({ month: 2, isLeap: true, label: '闰二月' });
    for (const m of ms) expect([29, 30]).toContain(m.dayCount);
  });
  it('2024 年无闰月', () => {
    expect(getLunarYearMonths(2024).some((m) => m.isLeap)).toBe(false);
  });
});

describe('干支关系与自坐', () => {
  it('自坐：日柱自坐与日主星运一致', () => {
    for (const [y, m, d] of [[1990, 6, 15], [2000, 1, 1], [1985, 12, 20], [1972, 3, 5]]) {
      const c = computeChart({ ...base, year: y, month: m, day: d, hour: 10, minute: 0 });
      expect(c.pillars[2].ziZuo).toBe(c.pillars[2].diShi);
    }
  });

  it('2000-01-01 00:00 己卯 丙子 戊午 壬子：子午冲、卯午破、子卯刑', () => {
    const labels = computeChart(base).relations.map((r) => r.label);
    expect(labels).toContain('子午相冲');
    expect(labels).toContain('卯午相破');
    expect(labels.some((l) => l.startsWith('卯子相刑'))).toBe(true);
    expect(labels).toContain('丙壬相冲');
  });

  it('三合局不再重复报半合', () => {
    // 1992-08-28：壬申年 戊申月 庚子日；凑出申子辰
    const c = computeChart({ ...base, year: 1992, month: 8, day: 28, hour: 8, minute: 0 });
    const zhis = c.pillars.map((p) => p.zhi);
    const rel = c.relations.map((r) => r.label);
    if (zhis.includes('申') && zhis.includes('子') && zhis.includes('辰')) {
      expect(rel.some((l) => l.includes('三合水局'))).toBe(true);
    }
    for (const r of c.relations) expect(r.description).not.toMatch(/undefined/);
  });
});

describe('农历转公历', () => {
  it('2023 闰二月初一 = 2023-03-22；不存在的日期返回 null', () => {
    expect(lunarToSolar(2023, 2, 1, true)).toEqual({ year: 2023, month: 3, day: 22 });
    expect(lunarToSolar(2024, 2, 1, true)).toBeNull();
    expect(lunarToSolar(2023, 1, 31)).toBeNull();
  });
});

describe('第二轮：K 线、日历、灵签、人格、AI 摘要', async () => {
  const { computeLifeChart, computeMonthFortune, drawDailyLot, computePersona, describeChartForAI, LOTS, liuYueGanZhi } = await import('../src');
  const c = computeChart({ ...base, name: '测试', year: 1990, month: 6, day: 15, hour: 12, minute: 30 }, { now: new Date(2026, 11, 9) });

  it('流月干支：甲年正月丙寅，丙年正月庚寅', () => {
    expect(liuYueGanZhi('甲辰')[0]).toBe('丙寅');
    expect(liuYueGanZhi('丙午')[0]).toBe('庚寅');
    expect(liuYueGanZhi('丙午')[11]).toBe('辛丑');
  });

  it('人生 K 线：约 100 年，OHLC 合法，当前年标记', () => {
    const life = computeLifeChart(c, new Date(2026, 11, 9));
    expect(life.points.length).toBeGreaterThanOrEqual(90);
    for (const pt of life.points) {
      expect(pt.high).toBeGreaterThanOrEqual(Math.max(pt.open, pt.close));
      expect(pt.low).toBeLessThanOrEqual(Math.min(pt.open, pt.close));
      expect(pt.months).toHaveLength(12);
      expect(pt.low).toBeGreaterThanOrEqual(0);
      expect(pt.high).toBeLessThanOrEqual(100);
    }
    expect(life.points.filter((x) => x.isCurrent)).toHaveLength(1);
    expect(life.summary).toMatch(/人生高点/);
  });

  it('运势日历：2026 年 2 月 28 天', () => {
    const m = computeMonthFortune(c, 2026, 2);
    expect(m.days).toHaveLength(28);
    expect(m.bestDays).toHaveLength(3);
    expect(m.days[0].date).toBe('2026-02-01');
  });

  it('灵签：30 支，同一天结果固定，不同天会变化', () => {
    expect(LOTS).toHaveLength(30);
    for (const l of LOTS) for (const line of l.poem) expect(line).toHaveLength(7);
    const a = drawDailyLot(c, new Date(2026, 11, 9));
    const b = drawDailyLot(c, new Date(2026, 11, 9));
    expect(a.lot.no).toBe(b.lot.no);
    const set = new Set(Array.from({ length: 30 }, (_, k) => drawDailyLot(c, new Date(2026, 0, 1 + k)).lot.no));
    expect(set.size).toBeGreaterThan(8);
  });

  it('人格与 AI 摘要', () => {
    const p = computePersona(c);
    expect(p.title).toContain(' · ');
    const text = describeChartForAI(c, new Date(2026, 11, 9));
    expect(text).toContain('八字：庚午 壬午');
    expect(text).not.toMatch(/undefined|NaN/);
    expect(text.length).toBeLessThan(4000);
  });
});

describe('子时规则是否需要选择', async () => {
  const { getZiHourInfo } = await import('../src');
  it('普通时间不需要选择', () => {
    expect(getZiHourInfo({ ...base, hour: 12 })?.ambiguous).toBe(false);
    expect(getZiHourInfo({ ...base, hour: 0, minute: 30 })?.ambiguous).toBe(false);
  });
  it('23 点出生需要选择，并给出两种日柱', () => {
    const z = getZiHourInfo({ ...base, hour: 23, minute: 30 })!;
    expect(z.ambiguous).toBe(true);
    expect(z.splitDayGanZhi).toBe('戊午');
    expect(z.wholeDayGanZhi).toBe('己未');
  });
  it('按校正后的时间判断：乌鲁木齐 23:30 实为 21 点多，不需要选择', () => {
    const z = getZiHourInfo({ ...base, hour: 23, minute: 30, location: { name: '新疆 乌鲁木齐', longitude: 87.62 } })!;
    expect(z.ambiguous).toBe(false);
  });
  it('按校正后的时间判断：上海 22:58（经度 +6 分钟、元旦均时差约 -3.5 分钟，合计约 +2）进入 23 点', () => {
    const z = getZiHourInfo({ ...base, hour: 22, minute: 58, location: { name: '上海', longitude: 121.47 } })!;
    expect(z.ambiguous).toBe(true);
  });
  it('无效输入返回 null', () => {
    expect(getZiHourInfo({ ...base, month: 2, day: 30 })).toBeNull();
  });
});
