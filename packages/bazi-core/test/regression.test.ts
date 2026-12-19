/**
 * 发布前随机压力测试发现的问题（1901–2099 年随机生辰 × 全部内容函数 × 中英文）。
 */
import { describe, expect, it } from 'vitest';

import { computeChart, computeZiWei, describeChartForAI, getMonthCalendar, withContentLang } from '../src';

const CJK = /[㐀-鿿]/;

describe('紫微斗数', () => {
  it('出生日期在将来（择日、预产期）不报错，按出生时算当前大限', () => {
    const now = new Date(2026, 11, 16, 12);
    for (const year of [2027, 2030, 2099]) {
      const chart = computeChart({ gender: 'female', calendar: 'solar', year, month: 6, day: 15, hour: 9, minute: 0 });
      const zw = computeZiWei(chart, now)!;
      expect(zw.current.nominalAge).toBe(1);
      expect(zw.current.decadalRange[0]).toBeLessThanOrEqual(6);
      expect(withContentLang('en', () => computeZiWei(chart, now))!.summary).toHaveLength(5);
    }
  });

  it('命宫大限不写成「命宫宫大限」', () => {
    const now = new Date(2026, 11, 16, 12);
    const chart = computeChart({ gender: 'male', calendar: 'solar', year: 2026, month: 6, day: 15, hour: 9, minute: 0 });
    const zw = computeZiWei(chart, now)!;
    expect(zw.current.decadalPalace).toBe('命宫');
    expect(zw.summary.join('')).toContain('现在走命宫大限');
    expect(zw.summary.join('')).not.toContain('宫宫');
  });
});

describe('月历（英文）', () => {
  it('宜忌里没有「无」等汉字', () => {
    const leaks: string[] = [];
    withContentLang('en', () => {
      for (let year = 1960; year <= 2060; year += 4) {
        for (const month of [1, 4, 7, 10]) {
          for (const cell of getMonthCalendar(year, month, 1).cells) {
            for (const x of [...cell.yi, ...cell.ji]) if (CJK.test(x)) leaks.push(`${cell.date} ${x}`);
          }
        }
      }
    });
    expect(leaks).toEqual([]);
  });
});

describe('起运（1.5.1 修复）', () => {
  it('子时规则只影响晚子时出生的日柱，不改变起运时间', () => {
    const now = new Date(2026, 11, 19);
    for (const [year, month, day, hour] of [
      [1990, 5, 15, 10],
      [1954, 10, 17, 15],
      [2001, 8, 20, 6],
      [1978, 11, 2, 20],
    ]) {
      const input = { gender: 'male' as const, calendar: 'solar' as const, year, month, day, hour, minute: 48 };
      const split = computeChart({ ...input, ziHourMode: 'split' }, { now });
      const whole = computeChart({ ...input, ziHourMode: 'whole' }, { now });
      expect(whole.yun.startDesc).toBe(split.yun.startDesc);
      expect(whole.yun.daYun.map((d) => d.startYear)).toEqual(split.yun.daYun.map((d) => d.startYear));
    }
  });

  it('起运按分钟精确折算（1990-05-15 10:00 男：7 年 3 个月 18 天）', () => {
    const c = computeChart({ gender: 'male', calendar: 'solar', year: 1990, month: 5, day: 15, hour: 10, minute: 0, ziHourMode: 'whole' });
    expect(c.yun.startDesc).toBe('出生后 7 年 3 个月 18 天起运');
  });
});

describe('给 AI 的命盘描述不含个人信息（1.5.1）', () => {
  const now = new Date(2026, 11, 19);
  it('不含名字和出生地名，只给时区', () => {
    const cd = computeChart({
      name: '张三丰',
      gender: 'male',
      calendar: 'solar',
      year: 1990,
      month: 5,
      day: 15,
      hour: 10,
      minute: 0,
      location: { name: '四川 成都', longitude: 104.07, latitude: 30.67 },
    });
    const text = describeChartForAI(cd, now);
    expect(text).not.toContain('张三丰');
    expect(text).not.toContain('成都');
    expect(text).toContain('真太阳时');
    const ny = computeChart({
      name: 'Alice',
      gender: 'female',
      calendar: 'solar',
      year: 2010,
      month: 7,
      day: 4,
      hour: 12,
      minute: 0,
      location: { name: 'New York', longitude: -74, latitude: 40.7, timeZone: 'America/New_York' },
    });
    const t2 = describeChartForAI(ny, now);
    expect(t2).not.toMatch(/Alice|New York/);
    expect(t2).toContain('出生地时区：UTC−4');
  });

  it('虚岁按农历年算：春节前出生的多算一岁', () => {
    const before = computeChart({ gender: 'male', calendar: 'solar', year: 1990, month: 1, day: 10, hour: 10, minute: 0 });
    const after = computeChart({ gender: 'male', calendar: 'solar', year: 1990, month: 5, day: 15, hour: 10, minute: 0 });
    expect(describeChartForAI(before, now)).toContain('虚岁 38');
    expect(describeChartForAI(after, now)).toContain('虚岁 37');
  });
});

describe('时间校正（1.5.1）', () => {
  it('无法识别的时区按经度估算，不当成北京时间', () => {
    const c = computeChart({
      gender: 'male',
      calendar: 'solar',
      year: 2000,
      month: 6,
      day: 1,
      hour: 12,
      minute: 0,
      useTrueSolarTime: false,
      location: { name: 'X', longitude: 10, timeZone: 'Mars/Base' },
    });
    expect(c.timeCorrection.zoneText).toBe('UTC+1');
    expect(c.timeCorrection.beijingTime).toBe('2000-06-01 19:00');
    expect(c.timeCorrection.noteKinds).toContain('zoneEstimated');
  });

  it('时辰不详时，说明文字与说明种类一一对应', () => {
    const c = computeChart({
      gender: 'female',
      calendar: 'solar',
      year: 1988,
      month: 7,
      day: 1,
      hour: 12,
      minute: 0,
      timeUnknown: true,
      location: { name: 'New York', longitude: -74, timeZone: 'America/New_York' },
    });
    expect(c.timeCorrection.noteKinds).toHaveLength(c.timeCorrection.notes.length);
  });
});
