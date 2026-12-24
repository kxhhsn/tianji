/**
 * 发布前随机压力测试发现的问题（1901–2099 年随机生辰 × 全部内容函数 × 中英文）。
 */
import { describe, expect, it } from 'vitest';

import {
  analyzeName,
  computeChart,
  computeChengGu,
  computeZiWei,
  describeChartForAI,
  enumerateBirthRange,
  getMonthCalendar,
  splitName,
  toHant,
  wholeDayRange,
  withContentLang,
  type BaziChart,
  type BirthInput,
} from '../src';
import { TRAD_PAIRS } from '../src/strokesData';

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

const NEW_YORK = { name: 'New York', longitude: -74, latitude: 40.7, timeZone: 'America/New_York' };
const ganZhi = (c: BaziChart) => c.pillars.map((p) => p.ganZhi).join(' ');

describe('时辰不详（1.5.3）', () => {
  const base = { gender: 'male' as const, calendar: 'solar' as const, timeUnknown: true };

  it('公历日期就是填写的那一天，不会因为夏令时、时区换算退到前一天', () => {
    for (const hour of [0, 12, 23]) {
      const cn = computeChart({ ...base, year: 1988, month: 6, day: 15, hour, minute: 30 });
      expect(cn.solarText).toBe('1988-06-15');
      expect(cn.timeCorrection.usedTime).toBe('1988-06-15');
      expect(cn.lunarText).toContain('五月初二');
      const ny = computeChart({ ...base, year: 1995, month: 5, day: 18, hour, minute: 30, location: NEW_YORK });
      expect(ny.solarText).toBe('1995-05-18');
      expect(ny.lunarText).toContain('四月十九');
    }
  });

  it('起运一律按当天中午估算，和 hour 填什么无关', () => {
    const at = (hour: number, minute: number) => computeChart({ ...base, year: 2024, month: 2, day: 5, hour, minute }).yun;
    expect(at(0, 0).startDate).toBe(at(12, 0).startDate);
    expect(at(23, 59).startDate).toBe(at(12, 0).startDate);
    expect(at(0, 0).startDesc).toContain('按当天中午估算');
  });

  it('交节当天拆出来的候选，中午在交节另一侧时按所选时刻估算起运', () => {
    // 2024-02-04 16:27 立春：晚上那段的年月柱是甲辰 丙寅，中午还是癸卯 乙丑
    const c = computeChart({ ...base, year: 2024, month: 2, day: 4, hour: 20, minute: 13 });
    expect(ganZhi(c)).toBe('甲辰 丙寅 戊戌');
    expect(c.yun.startDesc).toContain('按当天 20:13 估算');
    // 顺排：离下一个节（惊蛰 3 月 5 日）约 29.6 天，折合 9 年多
    expect(c.yun.startDesc).toMatch(/^出生后 9 年/);
  });

  it('推算时辰不把「时辰不详」存的 false 当成用户关掉了真太阳时', () => {
    const input: BirthInput = { ...base, year: 1995, month: 5, day: 3, hour: 12, minute: 0, useTrueSolarTime: false, location: { name: '新疆 喀什', longitude: 75.99 } };
    expect(wholeDayRange(input).useTrueSolarTime).toBeUndefined();
    expect(wholeDayRange({ ...input, timeUnknown: undefined }).useTrueSolarTime).toBe(false);
  });
});

describe('模糊生辰按天列举（1.5.3）', () => {
  const day = (year: number, month: number, d: number, time?: { hour: number; minute: number }) => ({ calendar: 'solar' as const, year, month, day: d, ...time });

  it('交节当天切在真正换月柱的那一分钟，每段首尾按排盘算出来都一致', () => {
    for (const [y, m, d, location] of [
      [2024, 2, 4, undefined],
      [1995, 5, 6, undefined],
      [2000, 3, 5, undefined],
      [1988, 6, 5, undefined],
      [2024, 2, 4, NEW_YORK],
    ] as const) {
      const r = enumerateBirthRange({ gender: 'male', from: day(y, m, d - 1), to: day(y, m, d + 1), precision: 'day', location });
      expect(r.candidates).toHaveLength(4);
      for (const c of r.candidates) {
        for (const t of [c.from, c.to]) {
          const [year, month, dd, hour, minute] = t.split(/[- :]/).map(Number);
          const edge = computeChart({ gender: 'male', calendar: 'solar', year, month, day: dd, hour, minute, timeUnknown: true, location });
          expect(ganZhi(edge)).toBe(c.ganZhi.join(' '));
        }
        expect(ganZhi(c.chart)).toBe(c.ganZhi.join(' '));
      }
    }
  });

  it('2024 年立春在 16:27:09：16:27 还没交节，说明里写的是真正的交节时刻', () => {
    const r = enumerateBirthRange({ gender: 'male', from: day(2024, 2, 4), to: day(2024, 2, 4), precision: 'day' });
    expect(r.candidates.map((c) => [c.from.slice(-5), c.to.slice(-5)])).toEqual([['00:00', '16:27'], ['16:28', '23:59']]);
    expect(r.notes.join()).toContain('2月4日 16:27 交「立春」');
    // 范围恰好到 16:27 为止：只有一种可能
    const only = enumerateBirthRange({ gender: 'male', from: day(2024, 2, 4, { hour: 0, minute: 0 }), to: day(2024, 2, 4, { hour: 16, minute: 27 }), precision: 'day' });
    expect(only.candidates.map((c) => c.ganZhi.join(' '))).toEqual(['癸卯 乙丑 戊戌']);
  });
});

describe('子时换日规则：八字、农历生日、称骨、紫微一致（1.5.3）', () => {
  const at2330 = (year: number, month: number, day: number, ziHourMode: 'split' | 'whole') =>
    computeChart({ gender: 'male', calendar: 'solar', year, month, day, hour: 23, minute: 30, ziHourMode });
  const all = (c: BaziChart) => ({
    day: c.pillars[2].ganZhi,
    lunar: c.lunarText,
    chengGu: computeChengGu(c)!.parts.day.label,
    ziwei: computeZiWei(c)!.lunarDate,
    time: computeZiWei(c)!.time,
  });

  it('早晚子时：23 点多仍算当天', () => {
    expect(all(at2330(2000, 5, 10, 'split'))).toEqual({
      day: '戊辰', lunar: '二〇〇〇年四月初七 子时', chengGu: '初七日', ziwei: '二〇〇〇年四月初七', time: '晚子时',
    });
  });

  it('23 点换日：一律算第二天', () => {
    expect(all(at2330(2000, 5, 10, 'whole'))).toEqual({
      day: '己巳', lunar: '二〇〇〇年四月初八 子时', chengGu: '初八日', ziwei: '二〇〇〇年四月初八', time: '子时',
    });
  });

  it('换日后和第二天凌晨是同一个盘，除夕夜跨到正月初一', () => {
    const eve = at2330(2000, 2, 4, 'whole');
    const morning = computeChart({ gender: 'male', calendar: 'solar', year: 2000, month: 2, day: 5, hour: 0, minute: 30, ziHourMode: 'whole' });
    expect(eve.lunarText).toBe('二〇〇〇年正月初一 子时');
    expect(eve.lunarText).toBe(morning.lunarText);
    expect(computeZiWei(eve)!.palaces).toEqual(computeZiWei(morning)!.palaces);
    expect(computeChengGu(eve)!.weight).toBe(computeChengGu(morning)!.weight);
  });

  it('夏令时期间的 0 点多，换算后是前一天 23 点多，同样按规则归日', () => {
    const mk = (ziHourMode: 'split' | 'whole') => computeChart({ gender: 'male', calendar: 'solar', year: 1990, month: 8, day: 15, hour: 0, minute: 30, ziHourMode });
    expect(mk('split').solarText).toBe('1990-08-14 23:30');
    expect(all(mk('split'))).toMatchObject({ lunar: '一九九〇年六月廿四 子时', chengGu: '廿四日', ziwei: '一九九〇年六月廿四' });
    expect(all(mk('whole'))).toMatchObject({ lunar: '一九九〇年六月廿五 子时', chengGu: '廿五日', ziwei: '一九九〇年六月廿五' });
  });

  it('不是 23 点多出生的，两种规则结果相同', () => {
    for (const hour of [0, 1, 12, 22]) {
      const mk = (ziHourMode: 'split' | 'whole') => computeChart({ gender: 'female', calendar: 'solar', year: 1995, month: 8, day: 15, hour, minute: 30, ziHourMode });
      expect(mk('whole').lunarText).toBe(mk('split').lunarText);
      expect(computeZiWei(mk('whole'))!.palaces).toEqual(computeZiWei(mk('split'))!.palaces);
    }
  });
});

describe('姓名测试（1.5.3）', () => {
  it('复姓的繁体写法也认得，结果和简体一样', () => {
    for (const s of ['欧阳', '司马', '诸葛', '东方', '独孤', '长孙', '尉迟', '令狐', '钟离', '澹台', '谷梁', '万俟', '颛孙', '褚师']) {
      expect(splitName(`${s}明月`).surname.join('')).toBe(s);
      expect(splitName(`${toHant(s)}明月`).surname.join('')).toBe(toHant(s));
    }
    for (const s of ['萬俟', '鍾離', '鐘離', '澹臺', '穀梁']) expect(splitName(`${s}明月`).surname).toHaveLength(2);
    const pick = (n: string) => analyzeName(n).wuGe.map((x) => x.number);
    expect(pick('歐陽明月')).toEqual(pick('欧阳明月'));
    expect(pick('諸葛亮')).toEqual(pick('诸葛亮'));
    expect(splitName('張偉明').surname).toEqual(['張']);
  });

  it('每个字的繁体都对得上（表里有生僻字时不会错位）', () => {
    const pairs = Array.from(TRAD_PAIRS);
    const seen = new Set<string>();
    const wrong: string[] = [];
    for (let i = 0; i + 1 < pairs.length; i += 2) {
      if (seen.has(pairs[i])) continue;
      seen.add(pairs[i]);
      const got = analyzeName(`王${pairs[i]}`).given[0].traditional;
      if (got !== pairs[i + 1]) wrong.push(`${pairs[i]}→${got}`);
    }
    expect(wrong).toEqual([]);
    expect(analyzeName('杨权').surname[0].traditional).toBe('楊');
  });
});

describe('给 AI 的当前时间（1.5.3）', () => {
  const mk = (month: number, day: number) => computeChart({ gender: 'male', calendar: 'solar', year: 1990, month, day, hour: 10, minute: 0 });

  it('元旦到立春之间说明流年还是上一年', () => {
    expect(describeChartForAI(mk(5, 15), new Date(2027, 0, 15, 12))).toContain('还没到立春，流年仍按 2026 丙午年算');
    expect(describeChartForAI(mk(5, 15), new Date(2027, 1, 5, 12))).not.toContain('还没到立春');
    expect(describeChartForAI(mk(5, 15), new Date(2026, 11, 23, 12))).not.toContain('还没到立春');
  });

  it('元旦到春节之间出生的，说明大运、流年的岁数比虚岁小 1 岁', () => {
    const now = new Date(2026, 11, 23, 12);
    expect(describeChartForAI(mk(1, 10), now)).toContain('比虚岁小 1 岁');
    expect(describeChartForAI(mk(5, 15), now)).not.toContain('比虚岁小 1 岁');
  });
});
