/**
 * 发布前随机压力测试发现的问题（1901–2099 年随机生辰 × 全部内容函数 × 中英文）。
 */
import { describe, expect, it } from 'vitest';

import { computeChart, computeZiWei, getMonthCalendar, withContentLang } from '../src';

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
