/**
 * 紫微斗数：用开源库 iztro（MIT）排星盘，转换成本项目的数据契约，并配白话解读。
 * 时间用排盘实际所用的时间（已含真太阳时 / 夏令时校正），23 点多出生的按所选子时规则归日，和八字日柱一致。
 */
import { astro } from 'iztro';
import { lunarBirthday } from './lunarCalendar';
import type { BaziChart, DiZhi, ZiWeiChart, ZiWeiPalace, ZiWeiStar } from './types';
import { isEn } from './lang';
import { MAJOR_EN, PALACE_MEANING_EN, SUBJECT_EN } from './en/dayPillar';
import { MISC_EN, PALACE_EN, ZHI_EN, ZIWEI_STAR_EN, cap, listEn, lunarMonthEn } from './en/terms';

const PALACE_ORDER = ['命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '交友', '官禄', '田宅', '福德', '父母'];
const normalizeName = (n: string) => (n === '仆役' ? '交友' : n);

export const PALACE_MEANING: Record<string, string> = {
  命宫: '性格与一生格局',
  兄弟: '兄弟姐妹与合作伙伴',
  夫妻: '感情与婚姻',
  子女: '子女与晚辈',
  财帛: '赚钱方式与财运',
  疾厄: '身体与健康',
  迁移: '外出发展与在外表现',
  交友: '朋友、同事与下属',
  官禄: '事业与工作',
  田宅: '房产与家庭环境',
  福德: '精神生活与福气',
  父母: '父母长辈与文书',
};

/** 十四主星：性格 / 财运 / 事业 / 感情 白话 */
export const MAJOR: Record<string, { trait: string; wealth: string; career: string; love: string }> = {
  紫微: { trait: '有领导气质、自尊心强，喜欢被尊重', wealth: '财运稳健，适合靠地位和管理赚钱', career: '适合当领导、做管理，能掌大局', love: '另一半有主见、有气质；你在感情里也希望被尊重' },
  天机: { trait: '聪明灵活、善于谋划，心思多、爱变化', wealth: '靠头脑和策划赚钱，收入有波动', career: '适合策划、技术、咨询、研究类工作', love: '感情里想得多，适合聪明、聊得来的伴侣' },
  太阳: { trait: '热情大方、乐于付出，重名誉、讲公道', wealth: '先名后利，越公开透明越能赚钱', career: '适合公职、教育、媒体等面向大众的工作', love: '对伴侣付出多，另一半往往开朗外向' },
  武曲: { trait: '果断务实、执行力强，对目标很执着', wealth: '正财运好，适合金融、实业，钱靠实干挣来', career: '适合金融、财务、技术、军警等实干型工作', love: '感情表达偏直接、不够浪漫，多些温柔会更好' },
  天同: { trait: '温和随缘、懂得享受，人缘好、不爱争', wealth: '财运平顺，越不强求越有福', career: '适合服务、福利、餐饮、娱乐等轻松愉快的行业', love: '感情温馨，重视陪伴和生活情趣' },
  廉贞: { trait: '有个性有才华，好胜心强，做事投入', wealth: '赚钱靠能力与魄力，财运起伏较大', career: '适合公关、法律、军警、设计等需要魄力或才艺的工作', love: '感情浓烈、爱恨分明，注意占有欲' },
  天府: { trait: '稳重保守、宽厚包容，善于守成', wealth: '善于理财存钱，财运稳健', career: '适合管理、财务、行政等守成型岗位', love: '另一半稳重可靠，家庭生活安稳' },
  太阴: { trait: '温柔细腻、重感情，善于积累', wealth: '财运细水长流，适合储蓄和置业', career: '适合文艺、设计、财务、房地产等细致的工作', love: '感情细腻，重视家庭与安全感' },
  贪狼: { trait: '多才多艺、交际广，兴趣多变', wealth: '偏财运好，赚钱路子多，但要防贪多', career: '适合销售、公关、娱乐、艺术等靠交际和才艺的工作', love: '魅力足、桃花旺，感情要专一' },
  巨门: { trait: '口才好、善于分析，但容易惹口舌是非', wealth: '靠口才和专业赚钱', career: '适合教育、法律、传媒、咨询等"用嘴吃饭"的工作', love: '感情里容易拌嘴，多沟通、少争辩' },
  天相: { trait: '正直稳重、乐于助人，擅长协调', wealth: '财运平稳，适合拿稳定收入', career: '适合辅佐、协调、行政、服务类工作', love: '重视承诺，另一半体面可靠' },
  天梁: { trait: '有长者风范、乐于照顾人，常能逢凶化吉', wealth: '财运稳定，不宜投机，靠专业和信誉赚钱', career: '适合医疗、教育、公益、监察等助人或把关的工作', love: '喜欢照顾对方，伴侣可能和你年龄差较大' },
  七杀: { trait: '冲劲十足、敢闯敢拼，独立性强', wealth: '敢拼能赚，财运起伏大，要防大起大落', career: '适合开创、军警、竞技、业务开拓等需要魄力的工作', love: '感情直接热烈，双方都要学会让步' },
  破军: { trait: '喜欢破旧立新、敢于冒险，人生变动多', wealth: '赚钱靠开创，财来财去，要学会储蓄', career: '适合改革、创业、技术革新等"在变化中找机会"的工作', love: '感情变化多，晚婚更稳' },
};

export const SUBJECT: Record<string, string> = {
  命宫: '你的性格：',
  兄弟: '兄弟朋友的特点：',
  子女: '子女晚辈的特点：',
  迁移: '在外的表现：',
  交友: '朋友同事的特点：',
  田宅: '家宅和居住：',
  福德: '精神生活：',
  父母: '父母长辈的特点：',
};

function starPhrase(palace: string, stars: string[]): string {
  const en = isEn();
  const M = en ? MAJOR_EN : MAJOR;
  const sep = en ? '; ' : '；';
  const known = stars.filter((s) => M[s]);
  if (!known.length) return '';
  if (palace === '财帛') return known.map((s) => M[s].wealth).join(sep);
  if (palace === '官禄') return known.map((s) => M[s].career).join(sep);
  if (palace === '夫妻') return known.map((s) => M[s].love).join(sep);
  if (palace === '疾厄') return en ? 'keep regular routines and rely on medical checkups for any health concerns' : '平时注意作息规律，身体问题以医院检查为准';
  return known.map((s) => M[s].trait).join(sep);
}

const starsEn = (xs: string[]) => listEn(xs.map((x) => ZIWEI_STAR_EN[x] ?? x));

function palacePlainEn(name: string, majors: string[], oppMajors: string[]): string {
  const subject = SUBJECT_EN[name] ?? '';
  const meaning = PALACE_MEANING_EN[name] ?? name;
  if (majors.length) return `${meaning}. Major star${majors.length > 1 ? 's' : ''} ${starsEn(majors)} — ${subject}${starPhrase(name, majors)}.`;
  if (oppMajors.length)
    return `${meaning}. This palace has no major star (an empty palace), so it is read through the opposite palace's ${starsEn(oppMajors)} — ${subject}${starPhrase(name, oppMajors)}; this area is shaped a lot by your surroundings.`;
  return `${meaning}. This palace has no major star, so this area tends to change with circumstances.`;
}

function palacePlain(name: string, majors: string[], oppMajors: string[]): string {
  if (isEn()) return palacePlainEn(name, majors, oppMajors);
  const subject = SUBJECT[name] ?? '';
  if (majors.length) {
    return `${PALACE_MEANING[name]}。主星${majors.join('、')}——${subject}${starPhrase(name, majors)}。`;
  }
  if (oppMajors.length) {
    return `${PALACE_MEANING[name]}。本宫没有主星（空宫），借对宫的${oppMajors.join('、')}来看：${subject}${starPhrase(name, oppMajors)}；这方面受环境影响较大。`;
  }
  return `${PALACE_MEANING[name]}。本宫没有主星，这方面比较随环境变化。`;
}

const MUTAGENS = ['禄', '权', '科', '忌'] as const;
type Mutagen = (typeof MUTAGENS)[number];
const toMutagen = (m: string): Mutagen | undefined => (MUTAGENS as readonly string[]).includes(m) ? (m as Mutagen) : undefined;

/** 紫微斗数排盘。需要时辰：时辰不详（三柱排盘）时返回 null */
export function computeZiWei(chart: BaziChart, now: Date = new Date()): ZiWeiChart | null {
  if (chart.timeUnknown) return null;
  const [datePart, timePart] = chart.solarText.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  const hour = Number(timePart.split(':')[0]);
  // 哪一天由我们自己按子时规则定好再交给 iztro（它对晚子时默认一律算第二天，会和日柱、农历生日对不上）；
  // 所以时辰序号只用 0–11：0 子时、1 丑时 … 11 亥时，23 点多也传 0
  const lunar = lunarBirthday(chart);
  const day = lunar.getSolar();
  const timeIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2);
  const a = astro.bySolar(`${day.getYear()}-${day.getMonth()}-${day.getDay()}`, timeIndex, chart.input.gender === 'male' ? '男' : '女', true, 'zh-CN');
  // 23 点换日的规则下没有早晚子时之分
  const time = timeIndex > 0 ? a.time : chart.input.ziHourMode === 'whole' ? '子时' : hour === 23 ? '晚子时' : '早子时';

  const raw = a.palaces;
  const majorsAt = (idx: number) => raw[idx].majorStars.map((s) => s.name);
  const palaces: ZiWeiPalace[] = raw.map((p, idx) => {
    const name = normalizeName(p.name);
    const majors = majorsAt(idx);
    const opp = majorsAt((idx + 6) % 12);
    const star = (s: { name: string; brightness?: string; mutagen?: string }, type: ZiWeiStar['type']): ZiWeiStar => ({
      name: s.name,
      type,
      ...(s.brightness ? { brightness: s.brightness } : {}),
      ...(toMutagen(s.mutagen ?? '') ? { mutagen: toMutagen(s.mutagen ?? '') } : {}),
    });
    return {
      name,
      ganZhi: `${p.heavenlyStem}${p.earthlyBranch}`,
      zhi: p.earthlyBranch as DiZhi,
      isBodyPalace: p.isBodyPalace,
      majorStars: p.majorStars.map((s) => star(s, 'major')),
      minorStars: p.minorStars.map((s) => star(s, 'minor')),
      adjectiveStars: p.adjectiveStars.map((s) => s.name),
      decadal: [p.decadal.range[0], p.decadal.range[1]] as [number, number],
      changSheng: p.changsheng12,
      plain: palacePlain(name, majors, opp),
    };
  });
  palaces.sort((x, z) => PALACE_ORDER.indexOf(x.name) - PALACE_ORDER.indexOf(z.name));

  // 出生日期在将来（如择日剖腹产、预产期排盘）：iztro 的大限序号是 -1，按出生那天算「当前」大限和流年
  const born = new Date(y, m - 1, d, hour);
  const h = a.horoscope(now.getTime() < born.getTime() ? born : now);
  const decadalRaw = raw[h.decadal.index] ?? raw.find((p) => p.decadal.range[0] === Math.min(...raw.map((x) => x.decadal.range[0])))!;
  const ming = palaces[0];
  const byName = (n: string) => palaces.find((p) => p.name === n)!;
  const mingMajors = ming.majorStars.map((s) => s.name);
  const mingOpp = palaces.find((p) => p.name === '迁移')!.majorStars.map((s) => s.name);
  const mingStars = mingMajors.length ? mingMajors : mingOpp;

  const decadalName = normalizeName(decadalRaw.name);
  const summary = isEn()
    ? [
        `Your Life Palace is in ${ZHI_EN[ming.zhi]}, ${mingMajors.length ? `with major star${mingMajors.length > 1 ? 's' : ''} ${starsEn(mingMajors)}` : `an empty palace read through the Travel palace's ${starsEn(mingOpp)}`}: ${starPhrase('命宫', mingStars) || 'your personality adapts to circumstances'}.`,
        `Wealth (Wealth palace): ${cap(starPhrase('财帛', byName('财帛').majorStars.map((s) => s.name)) || 'an empty Wealth palace; your finances depend a lot on surroundings and partners')}.`,
        `Career (Career palace): ${cap(starPhrase('官禄', byName('官禄').majorStars.map((s) => s.name)) || 'an empty Career palace; your career direction is flexible and changeable')}.`,
        `Love (Spouse palace): ${cap(starPhrase('夫妻', byName('夫妻').majorStars.map((s) => s.name)) || 'an empty Spouse palace; your love life is shaped a lot by your partner, so keep communicating')}.`,
        `Your element bureau is ${MISC_EN[a.fiveElementsClass] ?? a.fiveElementsClass}, Life Ruler ${ZIWEI_STAR_EN[a.soul] ?? a.soul} and Body Ruler ${ZIWEI_STAR_EN[a.body] ?? a.body}; you are now in the ${PALACE_EN[decadalName] ?? decadalName} palace decade (ages ${decadalRaw.decadal.range[0]}–${decadalRaw.decadal.range[1]}).`,
      ]
    : [
    `命宫在${ming.zhi}，${mingMajors.length ? `主星${mingMajors.join('、')}` : `空宫借迁移宫${mingOpp.join('、')}`}：${starPhrase('命宫', mingStars) || '性格比较随环境变化'}。`,
    `财运（财帛宫）：${starPhrase('财帛', byName('财帛').majorStars.map((s) => s.name)) || '财帛宫空宫，财运受环境和合作伙伴影响较大'}。`,
    `事业（官禄宫）：${starPhrase('官禄', byName('官禄').majorStars.map((s) => s.name)) || '官禄宫空宫，事业方向比较灵活多变'}。`,
    `感情（夫妻宫）：${starPhrase('夫妻', byName('夫妻').majorStars.map((s) => s.name)) || '夫妻宫空宫，感情受对方影响较大，宜多沟通'}。`,
    `你是${a.fiveElementsClass}，命主${a.soul}、身主${a.body}；现在走${decadalName.endsWith('宫') ? decadalName : `${decadalName}宫`}大限（${decadalRaw.decadal.range[0]}–${decadalRaw.decadal.range[1]} 岁）。`,
      ];
  const lunarEn = () => `${lunar.getYear()}, ${lunarMonthEn(`${lunar.getMonthInChinese()}月`)}, day ${lunar.getDay()}`;

  return {
    fiveElementsClass: a.fiveElementsClass,
    soul: a.soul,
    body: a.body,
    lunarDate: isEn() ? lunarEn() : a.lunarDate,
    time,
    soulZhi: a.earthlyBranchOfSoulPalace as DiZhi,
    bodyZhi: a.earthlyBranchOfBodyPalace as DiZhi,
    palaces,
    current: {
      decadalPalace: normalizeName(decadalRaw.name),
      decadalRange: [decadalRaw.decadal.range[0], decadalRaw.decadal.range[1]],
      yearlyGanZhi: `${h.yearly.heavenlyStem}${h.yearly.earthlyBranch}`,
      yearlyMutagen: h.yearly.mutagen,
      nominalAge: h.age.nominalAge,
    },
    summary,
  };
}
