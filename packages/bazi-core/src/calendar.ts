/**
 * 万年历（月历网格）与择吉日。
 */
import { HolidayUtil, Solar } from 'lunar-typescript';
import { isChong } from './constants';
import { computeDaily } from './daily';
import type {
  BaziChart,
  CalendarCell,
  DiZhi,
  LuckyDay,
  LuckyDaysResult,
  LuckyEvent,
  LuckyEventInfo,
  MonthCalendar,
} from './types';
import { L, isEn } from './lang';
import { festivalText, jieQiText, yiJiText } from './daily';
import { LUCKY_EVENTS_EN, ZHI_XING_EN } from './en/misc';
import { HOLIDAY_EN, TIAN_SHEN_EN, WEEKDAY_EN, XIU_EN, ZODIAC_EN, lunarCellEn, lunarMonthEn, listEn, withArticle } from './en/terms';

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function lunarMonthLabel(m: number, chinese: string): string {
  const zh = `${m < 0 ? '闰' : ''}${chinese}月`;
  return isEn() ? (m < 0 ? `Leap ${lunarMonthEn(zh.slice(1))}` : lunarMonthEn(zh)) : zh;
}

const holidayText = (name: string) => (isEn() ? (HOLIDAY_EN[name] ?? festivalText(name)) : name);

// ───────────────────────── 万年历 ─────────────────────────

export function getMonthCalendar(year: number, month: number, weekStartsOn: 0 | 1 = 1, today: Date = new Date()): MonthCalendar {
  const first = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const lead = (first.getDay() - weekStartsOn + 7) % 7;
  const total = Math.ceil((lead + daysInMonth) / 7) * 7;
  const todayStr = ymd(today);

  const cells: CalendarCell[] = [];
  const jieQi: MonthCalendar['jieQi'] = [];
  for (let i = 0; i < total; i++) {
    const d = new Date(year, month - 1, 1 - lead + i);
    const solar = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const lunar = solar.getLunar();
    const jq = lunar.getJieQi() || undefined;
    const inMonth = d.getMonth() === month - 1;
    const holiday = HolidayUtil.getHoliday(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const date = ymd(d);
    if (jq && inMonth) {
      const t = lunar.getJieQiTable()[jq];
      jieQi.push({ name: jieQiText(jq), date, time: t ? t.toYmdHms().slice(11, 16) : '' });
    }
    cells.push({
      date,
      day: d.getDate(),
      weekday: d.getDay(),
      inMonth,
      isToday: date === todayStr,
      lunarDay: isEn() ? lunarCellEn(`${lunar.getMonthInChinese()}月`, lunar.getDay()) : lunar.getDayInChinese(),
      lunarMonth: lunarMonthLabel(lunar.getMonth(), lunar.getMonthInChinese()),
      jieQi: jq && jieQiText(jq),
      festivals: [...solar.getFestivals(), ...lunar.getFestivals()].map(festivalText),
      holiday: holiday && holiday.getDay() === date ? { name: holidayText(holiday.getName()), work: holiday.isWork() } : undefined,
      dayGanZhi: lunar.getDayInGanZhi(),
      // 英文模式去掉「无」（中文原样保留）
      yi: lunar.getDayYi().filter((x) => !isEn() || x !== '无').slice(0, 4).map(yiJiText),
      ji: lunar.getDayJi().filter((x) => !isEn() || x !== '无').slice(0, 4).map(yiJiText),
      tianShenType: lunar.getDayTianShenType() === '黄道' ? '黄道' : '黑道',
    });
  }
  const mid = Solar.fromYmd(year, month, 15).getLunar();
  return {
    year,
    month,
    weekStartsOn,
    cells,
    jieQi,
    yearGanZhi: mid.getYearInGanZhi(),
    shengXiao: mid.getYearShengXiao(),
  };
}

// ───────────────────────── 择吉日 ─────────────────────────

export const LUCKY_EVENTS: LuckyEventInfo[] = [
  { key: 'marriage', label: '结婚', yiTerms: ['嫁娶'], desc: '领证、办婚礼' },
  { key: 'engagement', label: '订婚', yiTerms: ['纳采', '订盟'], desc: '订婚、提亲、见家长' },
  { key: 'moving', label: '搬家入宅', yiTerms: ['移徙', '入宅'], desc: '搬新家、入住新房' },
  { key: 'business', label: '开业', yiTerms: ['开市'], desc: '开店、开业、新公司开张' },
  { key: 'contract', label: '签约交易', yiTerms: ['立券', '交易'], desc: '签合同、买卖、谈生意' },
  { key: 'travel', label: '出行', yiTerms: ['出行'], desc: '旅行、出差、远行' },
  { key: 'renovation', label: '装修动土', yiTerms: ['动土', '修造'], desc: '装修、动工、破土' },
  { key: 'bed', label: '安床', yiTerms: ['安床'], desc: '买新床、安放床位' },
  { key: 'medical', label: '求医治病', yiTerms: ['求医', '治病'], desc: '看病、做手术（仅作参考，一切以医嘱为准）' },
  { key: 'prayer', label: '祈福', yiTerms: ['祈福', '祭祀'], desc: '祈福、祭祀、拜神' },
];

export const ZHI_XING: Record<string, { score: number; desc: string }> = {
  建: { score: -2, desc: '建日：万物初生，宜出行、求职' },
  除: { score: 4, desc: '除日：除旧布新' },
  满: { score: 3, desc: '满日：丰收圆满' },
  平: { score: 0, desc: '平日：平平常常' },
  定: { score: 6, desc: '定日：安定，宜嫁娶、签约' },
  执: { score: 2, desc: '执日：执守，宜签约、建造' },
  破: { score: -100, desc: '破日：大事不宜' },
  危: { score: -3, desc: '危日：做事宜谨慎' },
  成: { score: 8, desc: '成日：万事易成' },
  收: { score: 4, desc: '收日：收获，宜纳财、入宅' },
  开: { score: 6, desc: '开日：开通，宜开业、出行' },
  闭: { score: -4, desc: '闭日：闭藏，宜收敛' },
};

const WEEKDAY = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

/** 按当前内容语言的择吉事项（key、yiTerms 不变） */
export function luckyEvents(): LuckyEventInfo[] {
  return isEn() ? LUCKY_EVENTS.map((e) => ({ ...e, ...LUCKY_EVENTS_EN[e.key] })) : LUCKY_EVENTS;
}

/**
 * 在 [from, to] 里挑选适合某事的日子（最多一年）。
 * charts 为当事人（可多人，如新郎新娘）：冲当事人生肖的日子直接排除，冲日柱的扣分。
 */
export function findLuckyDays(event: LuckyEvent, from: Date, to: Date, charts: BaziChart[] = []): LuckyDaysResult {
  const en = isEn();
  const events = luckyEvents();
  const info = events.find((e) => e.key === event) ?? events[0];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const endLimit = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate());
  const end = to < endLimit ? to : endLimit;
  const days: LuckyDay[] = [];

  for (let d = new Date(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const solar = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const lunar = solar.getLunar();
    const yi = lunar.getDayYi();
    const ji = lunar.getDayJi();
    const matched = info.yiTerms.filter((t) => yi.includes(t));
    if (!matched.length || yi.includes('诸事不宜')) continue;
    if (info.yiTerms.some((t) => ji.includes(t))) continue;
    const zx = lunar.getZhiXing();
    const zxBase = ZHI_XING[zx] ?? { score: 0, desc: `${zx}日` };
    const zxInfo = en ? { score: zxBase.score, desc: ZHI_XING_EN[zx] ?? zx } : zxBase;
    if (zxInfo.score <= -100) continue;

    const chongZhi = lunar.getDayChong() as DiZhi;
    const chongSx = lunar.getDayChongShengXiao();
    if (charts.some((c) => c.pillars[0].zhi === chongZhi)) continue;

    let score = 60;
    const reasons: string[] = [L(`黄历宜${matched.join('、')}`, `The almanac favors ${listEn(matched.map((x) => yiJiText(x).toLowerCase()))}`)];
    const warnings: string[] = [
      L(`冲${chongSx}：属${chongSx}的人不宜`, `Clashes with the ${ZODIAC_EN[chongSx]}: not suitable for people born in ${withArticle(ZODIAC_EN[chongSx])} year`),
    ];
    const tianShen = lunar.getDayTianShen();
    const huangDao = lunar.getDayTianShenType() === '黄道';
    if (huangDao) {
      score += 10;
      reasons.push(L(`${tianShen}值日，黄道吉日`, `${TIAN_SHEN_EN[tianShen] ?? tianShen} on duty: an auspicious (Yellow Path) day`));
    } else {
      score -= 6;
    }
    score += zxInfo.score;
    if (zxInfo.score > 0) reasons.push(zxInfo.desc);
    else if (zxInfo.score < 0) warnings.push(zxInfo.desc);
    if (lunar.getXiuLuck() === '吉') {
      score += 4;
      reasons.push(L(`${lunar.getXiu()}宿值日（吉）`, `${XIU_EN[lunar.getXiu()] ?? lunar.getXiu()} mansion on duty (favorable)`));
    } else {
      score -= 3;
    }
    for (const c of charts) {
      const who = c.input.name?.trim() || L('当事人', 'the person involved');
      if (isChong(lunar.getDayZhi() as DiZhi, c.pillars[2].zhi)) {
        score -= 8;
        warnings.push(
          L(`当天冲${who}的日柱，${who}情绪和状态容易波动`, `The day clashes with ${who}'s day pillar, so ${who}'s mood and energy may be unsteady`),
        );
      }
      const personal = computeDaily(c, d).score;
      score += (personal - 62) * 0.35;
      if (personal >= 75) reasons.push(L(`${who}当天个人运势不错（${personal} 分）`, `${who} has good personal luck that day (${personal} points)`));
    }
    score = Math.round(Math.max(40, Math.min(98, score)));
    const date = ymd(d);
    const holiday = HolidayUtil.getHoliday(d.getFullYear(), d.getMonth() + 1, d.getDate());
    days.push({
      date,
      weekday: L(WEEKDAY, WEEKDAY_EN)[d.getDay()],
      lunarText: en
        ? `${lunarMonthLabel(lunar.getMonth(), lunar.getMonthInChinese())}, day ${lunar.getDay()}`
        : `${lunarMonthLabel(lunar.getMonth(), lunar.getMonthInChinese())}${lunar.getDayInChinese()}`,
      dayGanZhi: lunar.getDayInGanZhi(),
      score,
      level: score >= 80 ? '大吉' : score >= 68 ? '吉' : '平',
      tianShen: L(`${tianShen}（${huangDao ? '黄道' : '黑道'}）`, `${TIAN_SHEN_EN[tianShen] ?? tianShen} (${huangDao ? 'Yellow Path' : 'Black Path'})`),
      zhiXing: L(`${zx}日`, (ZHI_XING_EN[zx] ?? zx).split(':')[0]),
      reasons,
      warnings,
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
      holiday: holiday && holiday.getDay() === date && !holiday.isWork() ? holidayText(holiday.getName()) : undefined,
    });
  }

  return {
    event: info,
    from: ymd(start),
    to: ymd(end),
    days,
    note: L(
      '先按黄历筛出"宜' + info.yiTerms.join('、') + '"且不"忌"的日子，排除破日和冲当事人生肖的日子，' +
        '再参考黄道吉日、建除十二值、二十八宿和当事人当天的个人运势打分。结果仅供参考，具体安排还要结合实际情况。',
      `First we pick days the almanac marks as good for "${listEn(info.yiTerms.map((x) => yiJiText(x).toLowerCase()))}" and not to be avoided, ` +
        "excluding Break days and days that clash with the zodiac sign of anyone involved. Then each day is scored using the Yellow Path days, the Twelve Day Officers, the 28 lunar mansions and each person's daily luck. For reference only; plan around your real-life circumstances too.",
    ),
  };
}
