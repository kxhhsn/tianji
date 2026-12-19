import { describe, expect, it } from 'vitest';
import {
  BirthInputError,
  computeChart,
  computeChengGu,
  computeZiWei,
  customLocation,
  enumerateBirthRange,
  getZiHourInfo,
  placeToLocation,
  searchPlaces,
  wholeDayRange,
  WORLD_PLACES,
  type BirthInput,
  type BirthRangeInput,
} from '../src';
import { wallToUtc, zoneOffsetAt } from '../src/timezone';
import { TZ_INDEX } from '../src/tzData';

const base: BirthInput = { gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 12, minute: 0 };
const gz = (c: { pillars: { ganZhi: string }[] }) => c.pillars.map((p) => p.ganZhi).join(' ');
const place = (q: string) => placeToLocation(searchPlaces(q)[0]);

describe('历史时区', () => {
  it('纽约夏令时、跳过与重复的一小时', () => {
    expect(wallToUtc('America/New_York', Date.UTC(2024, 6, 1, 12, 0))!.utcMs).toBe(Date.UTC(2024, 6, 1, 16, 0));
    expect(wallToUtc('America/New_York', Date.UTC(2024, 0, 15, 12, 0))!.utcMs).toBe(Date.UTC(2024, 0, 15, 17, 0));
    const gap = wallToUtc('America/New_York', Date.UTC(2024, 2, 10, 2, 30))!;
    expect(gap.gap).toBe(true);
    expect(gap.utcMs).toBe(Date.UTC(2024, 2, 10, 7, 30));
    const amb = wallToUtc('America/New_York', Date.UTC(2024, 10, 3, 1, 30))!;
    expect(amb.ambiguous).toBe(true);
    expect(amb.utcMs).toBe(Date.UTC(2024, 10, 3, 5, 30));
  });

  it('南半球、半小时时区、台湾 1975 夏令时', () => {
    expect(zoneOffsetAt('Australia/Sydney', Date.UTC(2024, 0, 15))!.offset).toBe(660);
    expect(zoneOffsetAt('Australia/Sydney', Date.UTC(2024, 6, 15))!.offset).toBe(600);
    expect(zoneOffsetAt('Asia/Kolkata', Date.UTC(1990, 0, 1))!.offset).toBe(330);
    expect(zoneOffsetAt('Asia/Kathmandu', Date.UTC(2000, 0, 1))!.offset).toBe(345);
    const tw = zoneOffsetAt('Asia/Taipei', Date.UTC(1975, 5, 1))!;
    expect(tw.offset).toBe(540);
    expect(tw.std).toBe(480);
  });

  it('与 Node 内置 ICU 时区数据逐一核对（1970–2037 随机 3000 个时刻）', () => {
    const zones = Object.keys(TZ_INDEX);
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const mismatches: string[] = [];
    for (let i = 0; i < 3000; i++) {
      const zone = zones[Math.floor(rnd() * zones.length)];
      const utc = Date.UTC(1970, 0, 1) + Math.floor(rnd() * (Date.UTC(2037, 0, 1) - Date.UTC(1970, 0, 1)) / 60_000) * 60_000;
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
      }).formatToParts(new Date(utc));
      const v = (t: string) => Number(parts.find((p) => p.type === t)!.value);
      const wall = Date.UTC(v('year'), v('month') - 1, v('day'), v('hour'), v('minute'));
      const icu = Math.round((wall - utc) / 60_000);
      const ours = zoneOffsetAt(zone, utc)!.offset;
      if (icu !== ours) mismatches.push(`${zone} ${new Date(utc).toISOString()} icu=${icu} ours=${ours}`);
    }
    // Node 自带的 ICU 时区版本可能比系统 tzdata 旧，个别近年改过规则的地区允许不同
    expect(mismatches.length, mismatches.slice(0, 10).join('\n')).toBeLessThan(15);
  });
});

describe('海外出生', () => {
  it('年月柱按交节的实际时刻：洛杉矶 2024-02-04 01:00 已过立春（北京时间 16:27）', () => {
    const la = computeChart({ ...base, year: 2024, month: 2, day: 4, hour: 1, minute: 0, location: place('洛杉矶') });
    expect(la.timeCorrection.foreign).toBe(true);
    expect(la.timeCorrection.zoneText).toBe('UTC−8');
    expect(la.timeCorrection.beijingTime).toBe('2024-02-04 17:00');
    expect(la.pillars[0].ganZhi).toBe('甲辰');
    expect(la.pillars[1].ganZhi).toBe('丙寅');
    expect(la.shengXiao).toBe('龙');
    // 日柱按当地：洛杉矶 2 月 4 日凌晨（真太阳时约 00:07，早子时仍算当天）
    expect(la.solarText.startsWith('2024-02-04 00:')).toBe(true);
  });

  it('纽约 2024-02-03 20:00 还没到立春', () => {
    const ny = computeChart({ ...base, year: 2024, month: 2, day: 3, hour: 20, minute: 0, location: place('纽约') });
    expect(ny.pillars[0].ganZhi).toBe('癸卯');
    expect(ny.pillars[1].ganZhi).toBe('乙丑');
  });

  it('夏令时自动换算，可关闭', () => {
    const on = computeChart({ ...base, year: 2024, month: 7, day: 1, hour: 12, minute: 0, location: place('纽约') });
    expect(on.timeCorrection.dstApplied).toBe(true);
    expect(on.timeCorrection.zoneText).toBe('UTC−4（夏令时）');
    expect(on.timeCorrection.notes.some((n) => n.includes('夏令时'))).toBe(true);
    const off = computeChart({ ...base, year: 2024, month: 7, day: 1, hour: 12, minute: 0, location: place('纽约'), autoDst: false });
    expect(off.timeCorrection.dstApplied).toBe(false);
    // 关闭后按标准时间理解，排盘时间晚 1 小时
    const diff = Date.parse(off.solarText.replace(' ', 'T') + 'Z') - Date.parse(on.solarText.replace(' ', 'T') + 'Z');
    expect(diff).toBe(60 * 60_000);
  });

  it('自定义地点：固定时区 + 夏令时开关', () => {
    const loc = customLocation({ longitude: 100.5, utcOffset: 420 });
    const c = computeChart({ ...base, location: loc });
    expect(c.timeCorrection.zoneText).toBe('UTC+7');
    const dst = computeChart({ ...base, location: { ...loc, dst: true } });
    expect(dst.timeCorrection.dstApplied).toBe(true);
  });

  it('老档案（只有名称和经度）按名称推断港澳台时区', () => {
    const c = computeChart({ ...base, year: 1975, month: 6, day: 1, hour: 10, minute: 0, location: { name: '台湾 台北', longitude: 121.56 } });
    expect(c.timeCorrection.dstApplied).toBe(true);
    const gz1 = computeChart({ ...base, location: { name: '广东 广州', longitude: 113.26 } });
    expect(gz1.timeCorrection.foreign).toBe(false);
    expect(gz1.timeCorrection.zoneText).toBe('UTC+8');
  });
});

describe('三柱（六字）排盘', () => {
  const tu: BirthInput = { ...base, timeUnknown: true };

  it('只有三柱，时辰相关功能返回空', () => {
    const c = computeChart(tu);
    expect(c.timeUnknown).toBe(true);
    expect(c.pillars.length).toBe(3);
    expect(c.mingGong).toBe('');
    expect(c.solarText).toBe('1995-05-03');
    expect(c.lunarText.endsWith('时辰不详')).toBe(true);
    expect(c.notices[0].kind).toBe('timeUnknown');
    expect(c.notices[0].range?.precision).toBe('hour');
    expect(computeChengGu(c)).toBeNull();
    expect(computeZiWei(c)).toBeNull();
    expect(c.readings.length).toBe(6);
    expect(c.yun.startDesc).toContain('按当天中午估算');
    // 年月日三柱与知道时辰时一致
    expect(gz(c)).toBe(computeChart(base).pillars.slice(0, 3).map((p) => p.ganZhi).join(' '));
    expect(getZiHourInfo(tu)?.ambiguous).toBe(false);
  });

  it('出生当天交节时给出提醒和对比范围', () => {
    const c = computeChart({ ...tu, year: 2024, month: 2, day: 4 });
    const n = c.notices.find((x) => x.kind === 'jieQiDay');
    expect(n?.text).toContain('立春');
    expect(n?.range?.precision).toBe('day');
  });
});

describe('排盘提醒', () => {
  it('临近交节、临近时辰交界', () => {
    const jq = computeChart({ ...base, year: 2024, month: 2, day: 4, hour: 16, minute: 40 });
    expect(jq.notices.some((n) => n.kind === 'nearJieQi')).toBe(true);
    const sc = computeChart({ ...base, hour: 10, minute: 56 });
    const n = sc.notices.find((x) => x.kind === 'nearShiChen');
    expect(n?.text).toContain('巳时');
    expect(n?.text).toContain('午时');
    expect(computeChart({ ...base, hour: 12, minute: 0 }).notices).toEqual([]);
  });
});

describe('模糊生辰', () => {
  const range = (from: Partial<BirthRangeInput['from']>, to: Partial<BirthRangeInput['to']>, precision: 'hour' | 'day' = 'hour'): BirthRangeInput => ({
    gender: 'female',
    from: { calendar: 'solar', year: 1995, month: 5, day: 3, ...from },
    to: { calendar: 'solar', year: 1995, month: 5, day: 3, ...to },
    precision,
  });

  it('跨两个时辰：只有时柱不同', () => {
    const r = enumerateBirthRange(range({ hour: 1, minute: 0 }, { hour: 4, minute: 30 }));
    expect(r.candidates.map((c) => c.shiChen)).toEqual(['丑时', '寅时']);
    expect(r.candidates[0].label).toBe('5月3日 01:00–02:59');
    expect(r.candidates[1].label).toBe('5月3日 03:00–04:30');
    expect(r.varying).toEqual(['time']);
    expect(r.summary).toContain('只有时柱不同');
    expect(r.candidates[1].changes[0]).toMatch(/^时柱 .+ → .+$/);
    expect(r.candidates[0].hourHint).toBeTruthy();
    expect(r.candidates[0].folkHints?.length).toBe(3);
    expect(r.table.find((t) => t.key === 'hour')?.differs).toBe(true);
    expect(r.table.find((t) => t.key === 'dayMaster')?.differs).toBe(false);
    // 候选的 input 可直接排出同样的八字
    for (const c of r.candidates) expect(gz(computeChart(c.input))).toBe(c.ganZhi.join(' '));
  });

  it('整天：早子时到晚子时共 13 种', () => {
    const r = enumerateBirthRange(wholeDayRange(base));
    expect(r.candidates.length).toBe(13);
    expect(r.candidates[0].shiChen).toBe('早子时');
    expect(r.candidates[12].shiChen).toBe('晚子时');
    expect(r.varying).toEqual(['time']);
  });

  it('跨立春：年柱、月柱也变，并说明交节时刻', () => {
    const r = enumerateBirthRange(range({ year: 2024, month: 2, day: 4, hour: 15, minute: 0 }, { year: 2024, month: 2, day: 4, hour: 18, minute: 0 }));
    expect(r.candidates.length).toBe(3);
    expect(r.candidates[0].ganZhi[0]).toBe('癸卯');
    expect(r.candidates[1].ganZhi[0]).toBe('甲辰');
    expect(r.candidates[1].from).toBe('2024-02-04 16:28');
    expect(r.varying).toEqual(['year', 'month', 'time']);
    expect(r.notes[0]).toContain('立春');
    expect(r.summary).toContain('立春');
  });

  it('只看年月日：按天列举，交节当天拆成两种', () => {
    const r = enumerateBirthRange(range({ year: 2024, month: 2, day: 1 }, { year: 2024, month: 2, day: 6 }, 'day'));
    expect(r.candidates.length).toBe(7);
    expect(r.candidates.every((c) => c.input.timeUnknown && c.ganZhi.length === 3)).toBe(true);
    const split = r.candidates.filter((c) => c.label.startsWith('2月4日'));
    expect(split.length).toBe(2);
    expect(split[0].ganZhi[0]).toBe('癸卯');
    expect(split[1].ganZhi[0]).toBe('甲辰');
    for (const c of r.candidates) expect(gz(computeChart(c.input))).toBe(c.ganZhi.join(' '));
  });

  it('范围检查', () => {
    expect(() => enumerateBirthRange(range({ hour: 5 }, { hour: 1 }))).toThrow(BirthInputError);
    expect(() => enumerateBirthRange(range({ day: 1 }, { day: 20 }))).toThrow(/7 天/);
    const big = enumerateBirthRange(range({ day: 1 }, { day: 6 }));
    expect(big.truncated).toBe(true);
    expect(big.candidates.length).toBe(48);
  });

  it('海外出生地也能列举（洛杉矶，真太阳时）', () => {
    const r = enumerateBirthRange({ ...range({ hour: 8 }, { hour: 12 }), location: place('洛杉矶') });
    expect(r.candidates.length).toBeGreaterThanOrEqual(2);
    for (const c of r.candidates) expect(gz(computeChart(c.input))).toBe(c.ganZhi.join(' '));
  });
});

describe('全球出生地', () => {
  it('中英文搜索、时区与国家', () => {
    expect(searchPlaces('纽约')[0].timeZone).toBe('America/New_York');
    expect(searchPlaces('new york')[0].name).toBe('纽约');
    expect(searchPlaces('Vancouver')[0].country).toBe('加拿大');
    expect(searchPlaces('广州')[0].timeZone).toBe('Asia/Shanghai');
    expect(searchPlaces('台北')[0].timeZone).toBe('Asia/Taipei');
    expect(searchPlaces('美国').length).toBeGreaterThan(20);
    expect(placeToLocation(searchPlaces('悉尼')[0]).name).toBe('澳大利亚 悉尼');
  });

  it('每个海外城市的时区都有数据', () => {
    const missing = WORLD_PLACES.filter((p) => !(p.timeZone in TZ_INDEX));
    expect(missing).toEqual([]);
  });
});

describe('午夜换日提醒', () => {
  it('早晚子时规则下 0 点前后 10 分钟内提醒日柱', () => {
    const c = computeChart({ gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 0, minute: 4 });
    const n = c.notices.find((x) => x.text.includes('换日'));
    expect(n?.kind).toBe('nearShiChen');
    expect(n?.range?.precision).toBe('hour');
    const whole = computeChart({ gender: 'male', calendar: 'solar', year: 1995, month: 5, day: 3, hour: 0, minute: 4, ziHourMode: 'whole' });
    expect(whole.notices.some((x) => x.text.includes('午夜'))).toBe(false);
  });
});

describe('简繁转换', () => {
  it('命理用语与常见易错字', async () => {
    const { toHant } = await import('../src');
    const cases: [string, string][] = [
      ['天干地支', '天干地支'], ['子午相冲，冲太岁', '子午相沖，沖太歲'], ['性格冲动', '性格衝動'],
      ['农历、万年历、黄历', '農曆、萬年曆、黃曆'], ['紫微斗数', '紫微斗數'], ['努力奋斗', '努力奮鬥'],
      ['头顶发旋', '頭頂髮旋'], ['发财', '發財'], ['灵签 · 上上签', '靈籤 · 上上籤'], ['适合签约', '適合簽約'],
      ['五行相克', '五行相剋'], ['克服困难', '克服困難'], ['后天', '後天'], ['里面', '裡面'], ['着急', '著急'],
      ['关系', '關係'], ['准确', '準確'], ['复杂', '複雜'], ['反复', '反覆'], ['收获', '收穫'],
      ['称骨算命', '稱骨算命'], ['时辰不详', '時辰不詳'], ['真太阳时', '真太陽時'], ['劫财 七杀 伤官', '劫財 七殺 傷官'],
      ['身强 从弱', '身強 從弱'], ['甲子 乙丑', '甲子 乙丑'], ['Ollama 3.5', 'Ollama 3.5'],
    ];
    for (const [s, t] of cases) expect(toHant(s)).toBe(t);
  });

  it('核心库里所有命理文字都能转换，且不改变长度', async () => {
    const core = await import('../src');
    const texts = [
      ...core.GLOSSARY.flatMap((g) => [g.term, g.short, g.detail ?? '']),
      ...core.LOTS.flatMap((l) => [l.title, ...l.poem, l.explain]),
      ...core.computeChart({ gender: 'female', calendar: 'solar', year: 1990, month: 3, day: 8, hour: 9, minute: 30 }).readings.flatMap((r) => [...r.paragraphs, ...r.plain]),
    ].filter(Boolean);
    for (const s of texts) expect(Array.from(core.toHant(s)).length).toBe(Array.from(s).length);
  });
});

describe('简繁转换（双向切分）', () => {
  it('不被跨词的短词截断', async () => {
    const { toHant } = await import('../src');
    expect(toHant('请填出生地当地的钟表时间')).toBe('請填出生地當地的鐘錶時間');
    expect(toHant('夏令时期间钟表拨快 1 小时')).toBe('夏令時期間鐘錶撥快 1 小時');
    expect(toHant('天干地支')).toBe('天干地支');
  });
});

describe('简繁转换（干支不误转）', () => {
  it('六十甲子原样保留，丑只在「丑陋」等词里变醜', async () => {
    const { GANS, ZHIS, toHant } = await import('../src');
    for (let i = 0; i < 60; i++) {
      const gz = GANS[i % 10] + ZHIS[i % 12];
      expect(toHant(gz)).toBe(gz);
      expect(toHant(`${gz}日`)).toBe(`${gz}日`);
    }
    expect(toHant('辰戌丑未')).toBe('辰戌丑未');
    expect(toHant('丑时 · 子丑合土')).toBe('丑時 · 子丑合土');
    expect(toHant('丑陋')).toBe('醜陋');
    expect(toHant('谷雨 · 松柏木 · 化忌')).toBe('穀雨 · 松柏木 · 化忌');
  });
});
