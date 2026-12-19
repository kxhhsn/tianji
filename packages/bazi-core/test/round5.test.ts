import { describe, expect, it } from 'vitest';
import {
  analyzeName,
  compareCharts,
  compareYears,
  computeChart,
  computeChengGu,
  computeDayPillar,
  computeGeJu,
  computeLifeChart,
  computeRelation,
  computeYearFortune,
  computeZiWei,
  explainTerm,
  findLuckyDays,
  getMonthCalendar,
  getTaiSuiYear,
  type BirthInput,
} from '../src/index';

const zhang: BirthInput = { name: '张三', gender: 'male', calendar: 'solar', year: 1995, month: 6, day: 15, hour: 12, minute: 0 };
const li: BirthInput = { name: '李四', gender: 'female', calendar: 'solar', year: 1996, month: 3, day: 8, hour: 8, minute: 30 };
const mao: BirthInput = { gender: 'male', calendar: 'solar', year: 1893, month: 12, day: 26, hour: 7, minute: 30, useTrueSolarTime: false };

let seed = 11;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
function randomInput(): BirthInput {
  return {
    gender: rnd() < 0.5 ? 'male' : 'female',
    calendar: 'solar',
    year: 1940 + Math.floor(rnd() * 80),
    month: 1 + Math.floor(rnd() * 12),
    day: 1 + Math.floor(rnd() * 28),
    hour: Math.floor(rnd() * 24),
    minute: Math.floor(rnd() * 60),
  };
}

describe('白话解读与名词解释', () => {
  it('每条解读都有白话版', () => {
    for (let i = 0; i < 60; i++) {
      const c = computeChart(randomInput());
      for (const r of c.readings) {
        expect(r.plainSummary.length).toBeGreaterThan(4);
        expect(r.plain.length).toBeGreaterThan(0);
        r.plain.forEach((p) => expect(p).not.toMatch(/undefined|NaN/));
      }
    }
  });

  it('命盘上出现的术语都能查到解释', () => {
    const missing = new Set<string>();
    for (let i = 0; i < 80; i++) {
      const c = computeChart(randomInput());
      const terms = [
        c.strength.level,
        ...c.pillars.flatMap((p) => [
          p.ganShiShen,
          p.diShi,
          p.ziZuo,
          p.gan,
          p.zhi,
          ...p.hiddenGans.map((h) => h.shiShen),
          ...p.shenSha,
        ]),
        ...c.relations.map((r) => r.type),
        computeGeJu(c).name.endsWith('格') ? '格局' : '',
      ].filter(Boolean);
      for (const t of terms) if (!explainTerm(t)) missing.add(t);
    }
    expect([...missing]).toEqual([]);
  });

  it('同名术语可按分类区分', () => {
    expect(explainTerm('七杀')?.category).toBe('十神');
    expect(explainTerm('七杀', '紫微')?.category).toBe('紫微');
    expect(explainTerm('不存在的词')).toBeUndefined();
  });
});

describe('格局与日柱', () => {
  it('癸巳 甲子 丁酉 甲辰：月令子水，癸水透出取七杀格', () => {
    const g = computeGeJu(computeChart(mao));
    expect(g.name).toBe('七杀格');
    expect(g.basis).toContain('癸');
  });

  it('随机命盘都能给出格局', () => {
    for (let i = 0; i < 100; i++) {
      const g = computeGeJu(computeChart(randomInput()));
      expect(g.name).toMatch(/格$/);
      expect(g.plain.length).toBeGreaterThan(10);
    }
  });

  it('丁酉日坐日贵', () => {
    const d = computeDayPillar(computeChart(mao));
    expect(d.ganZhi).toBe('丁酉');
    expect(d.specials.map((s) => s.name)).toContain('日贵');
    expect(d.plain.personality).toContain('灯火');
  });
});

describe('称骨', () => {
  it('乙亥年五月十八午时 = 四两二钱', () => {
    const r = computeChengGu(computeChart(zhang))!;
    expect(r.weight).toBe(9 + 5 + 18 + 10);
    expect(r.weightText).toBe('四两二钱');
    expect(r.poem).toContain('得宽怀处且宽怀');
  });

  it('随机生日的总重都在 2 两 1 钱到 7 两 1 钱之间且有歌诀', () => {
    for (let i = 0; i < 200; i++) {
      const r = computeChengGu(computeChart(randomInput()))!;
      expect(r.weight).toBeGreaterThanOrEqual(21);
      expect(r.weight).toBeLessThanOrEqual(71);
      expect(r.poem.length).toBeGreaterThan(20);
    }
  });
});

describe('流年运程', () => {
  const chart = computeChart(zhang);

  it('与人生 K 线同一年的分数一致，12 个流月按节气排列', () => {
    const life = computeLifeChart(chart);
    const y = computeYearFortune(chart, 2027, life)!;
    const point = life.points.find((p) => p.year === 2027)!;
    expect(y.score).toBe(Math.round(point.close));
    expect(y.months).toHaveLength(12);
    expect(y.months[0].jieQi).toBe('立春');
    expect(y.months[0].start).toBe('2027-02-04');
    expect(y.months[11].end).toBe('2028-02-04');
    for (let i = 1; i < 12; i++) expect(y.months[i].start).toBe(y.months[i - 1].end);
    expect(y.aspects).toHaveLength(4);
  });

  it('流年对比给出四个方面和结论', () => {
    const c = compareYears(chart, 2026, 2027)!;
    expect(c.aspects).toHaveLength(4);
    expect(c.verdict.length).toBeGreaterThan(10);
  });
});

describe('对比与合盘', () => {
  const a = computeChart(zhang);
  const b = computeChart(li);

  it('命盘对比', () => {
    const c = compareCharts(a, b);
    expect(c.rows.length).toBeGreaterThanOrEqual(10);
    expect(c.wuXing).toHaveLength(5);
    expect(c.highlights.length).toBeGreaterThan(0);
  });

  it('四种关系合盘分数在 0–100', () => {
    for (const t of ['friend', 'partner', 'parentChild', 'colleague'] as const) {
      const r = computeRelation(a, b, t);
      expect(r.score).toBeGreaterThan(0);
      expect(r.score).toBeLessThanOrEqual(100);
      expect(r.items).toHaveLength(6);
      expect(r.advice.length).toBeGreaterThan(0);
    }
  });
});

describe('万年历、择吉日、犯太岁', () => {
  it('2026 年 10 月月历：周一开头、国庆放假、寒露霜降', () => {
    const m = getMonthCalendar(2026, 10, 1);
    expect(m.cells.length % 7).toBe(0);
    expect(m.cells[0].weekday).toBe(1);
    const oct1 = m.cells.find((c) => c.date === '2026-10-01')!;
    expect(oct1.holiday).toEqual({ name: '国庆节', work: false });
    expect(m.jieQi.map((j) => j.name)).toEqual(['寒露', '霜降']);
  });

  it('择吉日：都宜该事、不是破日、不冲当事人生肖', () => {
    const a = computeChart(zhang);
    const r = findLuckyDays('moving', new Date(2027, 0, 1), new Date(2027, 5, 30), [a]);
    expect(r.days.length).toBeGreaterThan(0);
    for (const d of r.days) {
      expect(d.reasons[0]).toMatch(/黄历宜(移徙|入宅)/);
      expect(d.zhiXing).not.toBe('破日');
      expect(d.warnings[0]).not.toContain('冲猪');
    }
  });

  it('2027 丁未年：羊值太岁、牛冲太岁、鼠害太岁、狗刑破太岁', () => {
    const t = getTaiSuiYear(2027);
    const rel = (sx: string) => t.items.find((i) => i.shengXiao === sx)!.relations;
    expect(rel('羊')).toEqual(['值太岁']);
    expect(rel('牛')).toContain('冲太岁');
    expect(rel('鼠')).toEqual(['害太岁']);
    expect(rel('狗')).toEqual(['刑太岁', '破太岁']);
    expect(rel('马')).toEqual([]);
  });
});

describe('姓名测试', () => {
  it('张三丰：康熙笔画 11、3、18', () => {
    const r = analyzeName('张三丰');
    expect([...r.surname, ...r.given].map((c) => c.strokes)).toEqual([11, 3, 18]);
    expect(r.wuGe.find((x) => x.key === 'ren')!.number).toBe(14);
    expect(r.given[1].traditional).toBe('豐');
  });

  it('识别复姓', () => {
    const r = analyzeName('欧阳修');
    expect(r.surname.map((c) => c.char).join('')).toBe('欧阳');
    expect(r.wuGe.find((x) => x.key === 'tian')!.number).toBe(15 + 17);
  });

  it('非法输入报错，生僻字标记出来', () => {
    expect(() => analyzeName('A')).toThrow();
    expect(analyzeName('王\u{20000}').unknownChars).toEqual(['\u{20000}']);
  });
});

describe('紫微斗数', () => {
  it('1995-06-15 午时男：火六局，命宫在子，武曲天府坐命', () => {
    const z = computeZiWei(computeChart({ ...zhang, useTrueSolarTime: false }), new Date(2026, 11, 10))!;
    expect(z.fiveElementsClass).toBe('火六局');
    expect(z.palaces).toHaveLength(12);
    expect(z.palaces[0].name).toBe('命宫');
    expect(z.palaces[0].zhi).toBe('子');
    expect(z.palaces[0].majorStars.map((s) => s.name)).toEqual(['武曲', '天府']);
    expect(z.palaces.map((p) => p.name)).toContain('交友');
    expect(z.summary.length).toBeGreaterThanOrEqual(4);
  });
});
