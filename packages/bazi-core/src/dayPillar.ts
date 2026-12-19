/**
 * 日柱论命：六十甲子日柱的解读。
 * 由「日干性格 × 坐下十神（日支本气）× 日主在日支的十二长生 × 特殊日柱」组合生成，
 * 每个日柱都有自己的一套说法，文字为原创白话。
 */
import { DAY_MASTER_PLAIN } from './plainText';
import type { BaziChart, DayPillarReading, ShiShen } from './types';
import { isEn } from './lang';
import { DAY_MASTER_PLAIN_EN } from './en/plainText';
import { SITTING_EN, SPECIAL_DAYS_EN, STATE_PLAIN_EN } from './en/dayPillar';
import { CHANG_SHENG_EN, GAN_EN, NAYIN_EN, SHEN_SHA_EN, SHI_SHEN_EN, WUXING_EN as W, ZHI_EN, ganZhiEn, listEn } from './en/terms';

export const SPECIAL_DAYS: { name: string; days: string[]; text: string }[] = [
  {
    name: '魁罡',
    days: ['庚辰', '庚戌', '壬辰', '戊戌'],
    text: '魁罡日生人性格刚烈、聪明果断，有领导力，敢爱敢恨；人生起伏较大，适合挑大梁，但要收着点脾气。',
  },
  {
    name: '日贵',
    days: ['丁酉', '丁亥', '癸卯', '癸巳'],
    text: '日坐贵人，自带贵气，为人善良有教养，关键时刻容易得到贵人相助。',
  },
  {
    name: '日德',
    days: ['甲寅', '丙辰', '戊辰', '庚辰', '壬戌'],
    text: '日德生人心地善良、福气厚，遇事常能逢凶化吉，越行善越有福。',
  },
  {
    name: '阴阳差错',
    days: ['丙子', '丁丑', '戊寅', '辛卯', '壬辰', '癸巳', '丙午', '丁未', '戊申', '辛酉', '壬戌', '癸亥'],
    text: '传统说法认为婚姻上容易有些小波折，或与另一半的家人缘分浅一些；晚婚、多沟通、互相体谅就好。',
  },
  {
    name: '十恶大败',
    days: ['甲辰', '乙巳', '丙申', '丁亥', '戊戌', '己丑', '庚辰', '辛巳', '壬申', '癸亥'],
    text: '古书说这天出生"禄神落空"，现代理解主要是理财要稳：不过度消费、不投机、不轻易借钱给人。',
  },
  {
    name: '孤鸾',
    days: ['乙巳', '丁巳', '辛亥', '戊申', '甲寅', '壬子', '丙午', '戊午'],
    text: '古称"孤鸾日"，指感情上容易有孤独感或晚婚；用心经营感情、晚一点结婚反而更好。',
  },
  {
    name: '日坐禄',
    days: ['甲寅', '乙卯', '庚申', '辛酉'],
    text: '日坐禄神（专禄），自立自强，靠自己就有饭吃，身体和意志都比较强。',
  },
  {
    name: '日坐刃',
    days: ['丙午', '戊午', '壬子'],
    text: '日坐羊刃，个性刚强、冲劲十足；和另一半相处容易硬碰硬，要多体谅对方。',
  },
];

/** 坐下十神 → 性格、感情（男 / 女）、事业 的白话 */
export const SITTING: Record<ShiShen, { personality: string; loveMale: string; loveFemale: string; career: string; keyword: string }> = {
  比肩: {
    personality: '骨子里很靠自己，自尊心强、不爱求人。',
    loveMale: '另一半和你像朋友一样平等相处，但两个人都有主见，容易互不相让，要学会让一步。',
    loveFemale: '另一半和你像朋友一样平等相处，但两个人都有主见，容易互不相让，要学会让一步。',
    career: '适合独立做事、自己说了算，或者和志同道合的人合伙。',
    keyword: '独立',
  },
  劫财: {
    personality: '行动力强、讲义气，好胜心也强，不服输。',
    loveMale: '感情里两人容易较劲，也要注意别因为钱的事闹矛盾。',
    loveFemale: '感情里两人容易较劲，也要注意别因为钱的事闹矛盾。',
    career: '适合竞争性强、靠冲劲的工作，比如销售、创业、体育。',
    keyword: '好胜',
  },
  食神: {
    personality: '性格随和、会享受生活，内心乐观，不爱计较。',
    loveMale: '你们相处轻松愉快，生活有情调，家里氛围好。',
    loveFemale: '你们相处轻松愉快，生活有情调；你也很会照顾家人。',
    career: '适合靠手艺、创意、服务吃饭，比如设计、餐饮、教育、内容创作。',
    keyword: '乐观',
  },
  伤官: {
    personality: '聪明有个性，表达欲强，不喜欢被约束。',
    loveMale: '感情里容易拌嘴，你说话直，吵架时注意分寸。',
    loveFemale: '你对另一半要求比较高，说话容易伤人，吵架时注意分寸。',
    career: '适合技术、设计、自媒体、自由职业这类能发挥才华的工作。',
    keyword: '有才华',
  },
  偏财: {
    personality: '大方爽快，会交朋友，对赚钱的机会很敏感。',
    loveMale: '妻子大概率能干、会交际；你异性缘也不错，要专一。',
    loveFemale: '另一半豪爽重情，家里的经济比较活络。',
    career: '适合做生意、销售、投资这类和钱、和人打交道的工作。',
    keyword: '会赚钱',
  },
  正财: {
    personality: '踏实勤快，会过日子，责任心强。',
    loveMale: '妻子大概率贤惠顾家，是你的好帮手。',
    loveFemale: '另一半踏实顾家，日子过得安稳。',
    career: '适合有稳定收入的工作，比如财务、管理、实业经营。',
    keyword: '务实',
  },
  七杀: {
    personality: '有魄力、敢拍板，对自己要求高，压力也比较大。',
    loveMale: '另一半个性比较强势，家里的事常常由对方拍板。',
    loveFemale: '丈夫有能力、有魄力，但脾气有点急，需要互相体谅。',
    career: '适合有挑战的岗位：管理、军警、法律、创业。',
    keyword: '魄力',
  },
  正官: {
    personality: '端正守规矩，要面子，自律性很好。',
    loveMale: '另一半端庄有教养，懂分寸。',
    loveFemale: '丈夫正派可靠、有责任心，事业心也比较强。',
    career: '适合体制内、大公司这类晋升路线清晰的工作。',
    keyword: '自律',
  },
  偏印: {
    personality: '想法独特、悟性高，有时显得有点孤僻。',
    loveMale: '你们要多聊聊心里话，别让对方猜，避免冷战。',
    loveFemale: '你们要多聊聊心里话，别让对方猜，避免冷战。',
    career: '适合技术、研究、偏门专业，越专越吃香。',
    keyword: '悟性高',
  },
  正印: {
    personality: '善良宽厚、有涵养，长辈缘好。',
    loveMale: '另一半温和体贴，会照顾你、支持你。',
    loveFemale: '另一半温和体贴，会照顾你、支持你。',
    career: '适合教育、医疗、文化、研究这类专业领域。',
    keyword: '有涵养',
  },
};

/** 日主在日支的十二长生 → 白话 */
export const STATE_PLAIN: Record<string, string> = {
  长生: '你的日柱自带"新生"的气息：生命力旺盛、贵人运好，做事有后劲。',
  沐浴: '你的日柱带着"沐浴"的气息：爱美、追求新鲜感，桃花和变动都比较多。',
  冠带: '你的日柱带着"冠带"的气息：好面子、有上进心，喜欢表现自己。',
  临官: '你的日柱带着"临官"的气息：独立能干、自力更生。',
  帝旺: '你的日柱处在"帝旺"状态：个性强、能量足，但有时会太强势。',
  衰: '你的日柱处在"衰"的状态：性格偏稳重保守，做事求稳不求快。',
  病: '你的日柱处在"病"的状态：心思细、容易多想，要多注意休息和身体。',
  死: '你的日柱处在"死"的状态：专注、沉静，适合钻研一门学问。',
  墓: '你的日柱处在"墓库"状态：内敛、会存钱，凡事喜欢留一手。',
  绝: '你的日柱处在"绝"的状态：人生起伏较大，但常能绝处逢生。',
  胎: '你的日柱处在"胎"的状态：充满可能性，适合不断尝试新东西。',
  养: '你的日柱处在"养"的状态：性格温和，成长环境比较安稳，被人呵护。',
};

export function computeDayPillar(chart: BaziChart): DayPillarReading {
  const p = chart.pillars[2];
  const gz = p.ganZhi;
  const sitting = p.hiddenGans[0].shiShen;
  const state = p.diShi;
  const male = chart.input.gender === 'male';
  const en = isEn();
  // name 是术语标识（中文），text 按当前语言
  const specials = SPECIAL_DAYS.filter((s) => s.days.includes(gz)).map(({ name, text }) => ({ name, text: en ? SPECIAL_DAYS_EN[name] : text }));
  const s = en ? SITTING_EN[sitting] : SITTING[sitting];

  const classic = en
    ? `${ganZhiEn(gz)} day: the Day Master ${GAN_EN[p.gan]} ${W[p.ganWuXing]} sits on ${ZHI_EN[p.zhi]} ${W[p.zhiWuXing]}, ` +
      `whose main qi ${GAN_EN[p.hiddenGans[0].gan]} is ${SHI_SHEN_EN[sitting]} (so the Spouse Palace holds ${SHI_SHEN_EN[sitting]}); the Day Master is in its ${CHANG_SHENG_EN[state] ?? state} stage, and the Nayin is ${NAYIN_EN[p.naYin] ?? p.naYin}.` +
      (specials.length ? ` Special day: ${listEn(specials.map((x) => SHEN_SHA_EN[x.name] ?? x.name))}.` : '')
    : `${gz}日，日主${p.gan}${p.ganWuXing}坐${p.zhi}${p.zhiWuXing}，` +
      `${p.zhi}中本气${p.hiddenGans[0].gan}为${sitting}（夫妻宫坐${sitting}），日主临${state}之地，纳音${p.naYin}。` +
      (specials.length ? `逢${specials.map((x) => x.name).join('、')}。` : '');

  const loveSpecial = specials.find((x) => ['阴阳差错', '孤鸾', '日坐刃'].includes(x.name));

  return {
    ganZhi: gz,
    title: en ? `${ganZhiEn(gz)} day · ${NAYIN_EN[p.naYin] ?? p.naYin}` : `${gz}日 · ${p.naYin}`,
    sitting,
    state,
    specials,
    classic,
    plain: {
      personality: en
        ? [DAY_MASTER_PLAIN_EN[p.gan].who, s.personality, STATE_PLAIN_EN[state] ?? ''].filter(Boolean).join(' ')
        : `${DAY_MASTER_PLAIN[p.gan].who}${s.personality}${STATE_PLAIN[state] ?? ''}`,
      love: en
        ? (male ? s.loveMale : s.loveFemale) + (loveSpecial ? ` Also: ${loveSpecial.text}` : '')
        : (male ? s.loveMale : s.loveFemale) + (loveSpecial ? `另外，${loveSpecial.text}` : ''),
      career: s.career,
    },
    keywords: (en
      ? [s.keyword, CHANG_SHENG_EN[state] ?? state, ...specials.map((x) => SHEN_SHA_EN[x.name] ?? x.name)]
      : [s.keyword, state, ...specials.map((x) => x.name)]
    ).slice(0, 5),
  };
}
