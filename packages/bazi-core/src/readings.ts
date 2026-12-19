import { WUXING_ORGANS, isChong, isLiuHe, isXing } from './constants';
import {
  CAREER_PLAIN,
  DAY_MASTER_PLAIN,
  SHEN_SHA_PLAIN,
  SHI_SHEN_PLAIN,
  STRENGTH_PLAIN,
  WUXING_PLAIN,
  spousePlain,
} from './plainText';
import { SHEN_SHA_DESC } from './shensha';
import type { BaziChart, Reading, ShiShen, TianGan, WuXing } from './types';
import { L, isEn } from './lang';
import { GAN_EN, SHEN_SHA_EN, SHI_SHEN_EN, STRENGTH_EN, WUXING_EN as W, ZHI_EN, cap, listEn, termEn } from './en/terms';
import { CAREER_BY_GROUP_EN, DAY_MASTER_PROFILE_EN, SHI_SHEN_TRAIT_EN, WUXING_ORGANS_EN, spousePalaceTextEn } from './en/readings';
import { SHEN_SHA_DESC_EN } from './en/shensha';
import * as P from './en/plainText';

export const DAY_MASTER_PROFILE: Record<
  TianGan,
  { image: string; nature: string; strengths: string; weaknesses: string; tags: string[] }
> = {
  甲: {
    image: '参天大树',
    nature: '甲木为阳木，如参天大树，正直向上、有担当，具有开拓精神和领导气质。',
    strengths: '为人正直仁厚，有上进心和责任感，做事有原则、有远见，乐于帮助他人。',
    weaknesses: '有时过于固执、不善变通，自尊心强，不轻易低头认错。',
    tags: ['正直', '进取', '有担当'],
  },
  乙: {
    image: '花草藤萝',
    nature: '乙木为阴木，如花草藤萝，柔韧灵活、适应力强，善于借力而上。',
    strengths: '性情温和、细腻体贴，善解人意，适应力与韧性都很强，懂得审时度势。',
    weaknesses: '有时缺乏主见、依赖心较重，容易多愁善感、患得患失。',
    tags: ['温柔', '灵活', '坚韧'],
  },
  丙: {
    image: '太阳之火',
    nature: '丙火为阳火，如普照万物的太阳，热情奔放、光明磊落，充满感染力。',
    strengths: '热情大方、积极乐观，为人坦荡，行动力强，乐于表现与分享。',
    weaknesses: '性子急、好面子，做事容易三分钟热度，有时显得冲动。',
    tags: ['热情', '开朗', '慷慨'],
  },
  丁: {
    image: '灯烛之火',
    nature: '丁火为阴火，如灯烛星光，外柔内明，心思细腻，富有洞察力。',
    strengths: '细心周到、思维敏锐，重情重义，有艺术气质和奉献精神。',
    weaknesses: '情绪起伏较大，容易多思多虑，内心敏感。',
    tags: ['细腻', '敏锐', '重情'],
  },
  戊: {
    image: '高山厚土',
    nature: '戊土为阳土，如高山城墙，厚重稳健、诚信可靠，给人安全感。',
    strengths: '稳重踏实、守信用、包容力强，处事沉着，是值得信赖的人。',
    weaknesses: '有时反应偏慢、保守固执，不善表达情感。',
    tags: ['稳重', '诚信', '包容'],
  },
  己: {
    image: '田园沃土',
    nature: '己土为阴土，如田园沃土，温和谦逊、包容滋养，善于经营积累。',
    strengths: '为人谦和、心思缜密，多才多艺，善于照顾他人，做事有条理。',
    weaknesses: '有时多疑、顾虑多，容易委屈自己，决断力稍弱。',
    tags: ['谦和', '细致', '务实'],
  },
  庚: {
    image: '刀剑钢铁',
    nature: '庚金为阳金，如刀剑钢铁，刚毅果断、讲义气，具有很强的执行力。',
    strengths: '果断干练、重义气、敢作敢当，有魄力和正义感，抗压能力强。',
    weaknesses: '脾气刚硬、说话直接，容易得罪人，有时好胜心过强。',
    tags: ['果断', '义气', '刚毅'],
  },
  辛: {
    image: '珠玉首饰',
    nature: '辛金为阴金，如珠玉首饰，温润精致、追求完美，品味出众。',
    strengths: '聪明清秀、注重品质与细节，自尊自爱，有审美眼光和表达能力。',
    weaknesses: '有时虚荣、爱面子，比较挑剔敏感，不耐挫折。',
    tags: ['精致', '聪慧', '重品味'],
  },
  壬: {
    image: '江河大海',
    nature: '壬水为阳水，如江河大海，智慧通达、胸怀宽广，善于变通。',
    strengths: '聪明机智、思维开阔，适应力和社交能力强，富有开创精神。',
    weaknesses: '有时随性散漫、缺乏耐心，容易变来变去，不够专一。',
    tags: ['聪明', '豁达', '善变通'],
  },
  癸: {
    image: '雨露甘霖',
    nature: '癸水为阴水，如雨露清泉，内敛智慧、温柔细腻，富有想象力。',
    strengths: '心思细密、聪慧内秀，善于观察与思考，有耐心，直觉敏锐。',
    weaknesses: '有时想得多做得少，情绪内藏，容易悲观或钻牛角尖。',
    tags: ['内秀', '敏感', '富想象力'],
  },
};

type ShiShenGroup = '比劫' | '食伤' | '财星' | '官杀' | '印星';
const GROUP: Record<ShiShen, ShiShenGroup> = {
  比肩: '比劫', 劫财: '比劫',
  食神: '食伤', 伤官: '食伤',
  偏财: '财星', 正财: '财星',
  七杀: '官杀', 正官: '官杀',
  偏印: '印星', 正印: '印星',
};

export const SHI_SHEN_TRAIT: Record<ShiShen, string> = {
  比肩: '独立自主、意志坚定，重视平等与友情，不喜欢被人管束',
  劫财: '行动力强、敢于冒险，讲义气、善交际，但花钱较大方',
  食神: '温和乐观、懂得享受生活，有才艺和口才，心态平和',
  伤官: '聪明好胜、才华横溢，思维新颖、敢于突破常规，个性鲜明',
  偏财: '豪爽大方、善于交际，商业嗅觉灵敏，敢于把握机会',
  正财: '勤劳务实、节俭稳重，重视家庭和责任，理财有方',
  七杀: '有魄力、敢担当，行事果决、不畏挑战，带有威严感',
  正官: '端正守纪、重视名誉，责任心强，循规蹈矩、自律性好',
  偏印: '悟性高、思维独特，对冷门学问、技术或玄学有兴趣，略显孤僻',
  正印: '仁慈宽厚、好学上进，有涵养，重视精神层面，易得长辈照顾',
};

export const CAREER_BY_GROUP: Record<ShiShenGroup, string> = {
  比劫: '比劫旺的人独立性强、不甘人下，适合自主创业、销售、体育、合伙经营等需要拼劲与人脉的领域，但合伙时要明确权责。',
  食伤: '食伤旺的人才华与表达力突出，适合技术研发、设计创作、自媒体、教育培训、餐饮服务等靠手艺与创意吃饭的行业，也适合自由职业。',
  财星: '财星旺的人对数字与市场敏感，适合经商、金融投资、贸易、财务管理等与钱打交道的工作，讲求实际回报。',
  官杀: '官杀旺的人有管理才能和执行力，适合公务员、企事业单位管理岗、法律、军警、大型组织中的晋升路线。',
  印星: '印星旺的人好学、重知识与资历，适合学术研究、教育、医疗、文化出版、咨询顾问等需要专业积累的领域。',
};

function groupScores(chart: BaziChart): Record<ShiShenGroup, number> {
  const s: Record<ShiShenGroup, number> = { 比劫: 0, 食伤: 0, 财星: 0, 官杀: 0, 印星: 0 };
  for (const p of chart.pillars) {
    if (p.ganShiShen !== '日主') s[GROUP[p.ganShiShen]] += 1;
    p.hiddenGans.forEach((h, i) => {
      s[GROUP[h.shiShen]] += i === 0 ? (p.key === 'month' ? 1.6 : 1) : 0.3;
    });
  }
  return s;
}

function shiShenCounts(chart: BaziChart): Map<ShiShen, number> {
  const m = new Map<ShiShen, number>();
  for (const p of chart.pillars) {
    if (p.ganShiShen !== '日主') m.set(p.ganShiShen, (m.get(p.ganShiShen) ?? 0) + 1);
    const main = p.hiddenGans[0].shiShen;
    m.set(main, (m.get(main) ?? 0) + (p.key === 'month' ? 1.2 : 0.8));
  }
  return m;
}

/** 命局中最突出的 n 个十神（天干 + 地支本气，月令加权） */
export function topShiShen(chart: BaziChart, n: number): ShiShen[] {
  return [...shiShenCounts(chart).entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

function allShenSha(chart: BaziChart): string[] {
  return Array.from(new Set(chart.pillars.flatMap((p) => p.shenSha)));
}

function wxList(ws: WuXing[]): string {
  return isEn() ? listEn(ws.map((w) => W[w])) : ws.join('、');
}

/** 英文模式下把中文术语列表（颜色、方位、行业）翻成英文并连接 */
function termList(xs: string[]): string {
  return isEn() ? listEn(xs.map(termEn)) : xs.join('、');
}

export function buildReadings(chart: BaziChart): Reading[] {
  const en = isEn();
  const dm = chart.dayMaster;
  const profile = L(DAY_MASTER_PROFILE, DAY_MASTER_PROFILE_EN)[dm.gan];
  const strong = ['从强', '身强', '偏强'].includes(chart.strength.level);
  const weak = ['从弱', '身弱', '偏弱'].includes(chart.strength.level);
  const groups = groupScores(chart);
  const groupOrder = (Object.keys(groups) as ShiShenGroup[]).sort((a, b) => groups[b] - groups[a]);
  const top = topShiShen(chart, 2);
  const shenSha = allShenSha(chart);
  const fav = chart.favorable;
  const wx = chart.wuXing;
  const male = chart.input.gender === 'male';
  const dmEn = `${GAN_EN[dm.gan]} ${W[dm.wuXing]}`;
  const ssEn = (s: ShiShen) => SHI_SHEN_EN[s];
  const shaEn = (s: string) => SHEN_SHA_EN[s] ?? s;
  const plainEn = P.DAY_MASTER_PLAIN_EN[dm.gan];
  const strengthPlain = L(STRENGTH_PLAIN, P.STRENGTH_PLAIN_EN)[chart.strength.level];
  const shaDesc = L(SHEN_SHA_DESC, SHEN_SHA_DESC_EN);
  const shaPlain = L(SHEN_SHA_PLAIN, P.SHEN_SHA_PLAIN_EN);
  const traitOf = (s: ShiShen) => (en ? SHI_SHEN_TRAIT_EN[s].text : SHI_SHEN_TRAIT[s]);
  const ssPlainOf = (s: ShiShen) => (en ? P.SHI_SHEN_PLAIN_EN[s].text : SHI_SHEN_PLAIN[s]);

  // ── 命局总论
  const overview: Reading = {
    key: 'overview',
    title: L('命局总论', 'Chart Overview'),
    summary: L(
      `${dm.title}，${chart.strength.level}，喜${wxList([...fav.yongShen, ...fav.xiShen])}`,
      `${dm.title}, ${STRENGTH_EN[chart.strength.level]}, favors ${wxList([...fav.yongShen, ...fav.xiShen])}`,
    ),
    paragraphs: [
      L(`日主为${dm.gan}${dm.wuXing}。${profile.nature}`, `The Day Master is ${dmEn}. ${profile.nature}`),
      chart.strength.summary,
      L(
        `命局五行以${wx.strongest}最旺、${wx.weakest}最弱` +
          (wx.missing.length
            ? `，${chart.timeUnknown ? '年月日三柱中未见' : '八字中缺'}${wxList(wx.missing)}${chart.timeUnknown ? '（时柱未知，可能补上）' : ''}`
            : '，五行俱全') +
          `。${fav.reason}`,
        `${W[wx.strongest]} is the strongest element in the chart and ${W[wx.weakest]} the weakest` +
          (wx.missing.length
            ? `; ${wxList(wx.missing)} ${chart.timeUnknown ? `${wx.missing.length > 1 ? 'are' : 'is'} absent from the year, month and day pillars (the unknown hour pillar may supply it)` : `${wx.missing.length > 1 ? 'are' : 'is'} missing from the chart`}`
            : '; all five elements are present') +
          `. ${fav.reason}`,
      ),
      L(
        `用神为${wxList(fav.yongShen)}` +
          (fav.xiShen.length ? `，喜神为${wxList(fav.xiShen)}` : '') +
          (fav.jiShen.length ? `，忌神为${wxList(fav.jiShen)}` : '') +
          `。日常可多用${fav.luckyColors.slice(0, 3).join('、')}等颜色，往${fav.luckyDirections.join('、')}发展较为有利。`,
        `The Useful element${fav.yongShen.length > 1 ? 's are' : ' is'} ${wxList(fav.yongShen)}` +
          (fav.xiShen.length ? `, the Favorable element${fav.xiShen.length > 1 ? 's' : ''} ${wxList(fav.xiShen)}` : '') +
          (fav.jiShen.length ? `, and the Unfavorable element${fav.jiShen.length > 1 ? 's' : ''} ${wxList(fav.jiShen)}` : '') +
          `. In daily life, colors such as ${termList(fav.luckyColors.slice(0, 3))} help, and heading ${termList(fav.luckyDirections)} tends to go better.`,
      ),
    ],
    tags: en
      ? [STRENGTH_EN[chart.strength.level], `Favors ${wxList(fav.yongShen)}`, ...wx.missing.map((w) => `Lacks ${W[w]}`)]
      : [chart.strength.level, `喜${wxList(fav.yongShen)}`, ...wx.missing.map((w) => `缺${w}`)],
    plainSummary: L(
      `你是${dm.gan}${dm.wuXing}命，像${profile.image}；${STRENGTH_PLAIN[chart.strength.level].short}，最需要「${wxList(fav.yongShen)}」来平衡。`,
      `You're ${dmEn}, like a ${profile.image.toLowerCase()}; ${strengthPlain.short}, and "${wxList(fav.yongShen)}" is what balances you most.`,
    ),
    plain: [
      L(`简单说，你的本命元素是「${dm.wuXing}」。${DAY_MASTER_PLAIN[dm.gan].who}`, `Put simply, your core element is ${W[dm.wuXing]}. ${plainEn.who}`),
      strengthPlain.text,
      L(
        `你的五行里「${wx.strongest}」最多、「${wx.weakest}」最少` +
          (wx.missing.length
            ? chart.timeUnknown
              ? `，年月日里没有「${wxList(wx.missing)}」——不过你的出生时辰不详，时柱也许正好补上，这一点先别太在意。`
              : `，完全没有「${wxList(wx.missing)}」。缺什么并不代表不好，只是这方面要靠后天多补一补。`
            : '，五样都有，底子比较均衡。'),
        `Among your five elements, ${W[wx.strongest]} is the most plentiful and ${W[wx.weakest]} the scarcest` +
          (wx.missing.length
            ? chart.timeUnknown
              ? `, and there's no ${wxList(wx.missing)} in your year, month and day. But your birth hour is unknown and the hour pillar might fill that gap, so don't worry about it for now.`
              : `, and there's no ${wxList(wx.missing)} at all. Missing an element isn't bad; it just means that area is worth building up over time.`
            : '. You have all five, so your foundation is fairly balanced.'),
      ),
      L(
        `对你最有帮助的是「${wxList(fav.yongShen)}」（代表${fav.yongShen.map((w) => WUXING_PLAIN[w].meaning).join('；')}）` +
          (fav.xiShen.length ? `，其次是「${wxList(fav.xiShen)}」` : '') +
          `。生活里可以这样用：${WUXING_PLAIN[fav.yongShen[0]].life}；多用${fav.luckyColors.slice(0, 3).join('、')}这些颜色，往${fav.luckyDirections.join('、')}发展会更顺。`,
        `What helps you most is ${wxList(fav.yongShen)} (${fav.yongShen.map((w) => P.WUXING_PLAIN_EN[w].meaning).join('; ')})` +
          (fav.xiShen.length ? `, followed by ${wxList(fav.xiShen)}` : '') +
          `. In everyday life: ${P.WUXING_PLAIN_EN[fav.yongShen[0]].life}. Wear colors like ${termList(fav.luckyColors.slice(0, 3))}, and heading ${termList(fav.luckyDirections)} tends to go more smoothly.`,
      ),
      ...(fav.jiShen.length
        ? [
            L(
              `要少碰的是「${wxList(fav.jiShen)}」，比如${WUXING_PLAIN[fav.jiShen[0]].jiTip}。`,
              `Go easy on ${wxList(fav.jiShen)}: for example, ${P.WUXING_PLAIN_EN[fav.jiShen[0]].jiTip}.`,
            ),
          ]
        : []),
    ],
  };

  // ── 性格
  const PERSONALITY_SHA = ['魁罡', '华盖', '羊刃', '太极贵人'];
  const personality: Reading = {
    key: 'personality',
    title: L('性格特点', 'Personality'),
    summary: en
      ? `${profile.tags.join(', ')}; ${SHI_SHEN_TRAIT_EN[top[0]].short}`
      : `${profile.tags.join('、')}，${SHI_SHEN_TRAIT[top[0]].split('，')[0]}`,
    paragraphs: [
      L(`${profile.strengths}${profile.weaknesses}`, `${profile.strengths} ${profile.weaknesses}`),
      strong
        ? L(
            '日主偏旺，主观意识强，有主见、自信心足，遇事敢于拍板，但要注意倾听他人意见，避免刚愎自用。',
            'With a strong Day Master you are self-directed and confident, ready to make the call when it matters; just remember to listen to others and avoid being headstrong.',
          )
        : weak
          ? L(
              '日主偏弱，性格较为温和随缘，善于配合与合作，但有时缺乏自信、容易受环境影响，宜多培养决断力。',
              'With a weaker Day Master you are easygoing and cooperative, good at working with others, though at times you lack confidence and are swayed by your surroundings; building decisiveness will serve you well.',
            )
          : L(
              '日主中和，性格较为平衡，进退有度，能够根据环境调整自己。',
              'With a balanced Day Master your temperament is even: you know when to push and when to yield, and you adapt well to circumstances.',
            ),
      L(
        `命中${top.join('、')}较为突出：${top.map((s) => SHI_SHEN_TRAIT[s]).join('；')}。`,
        `${listEn(top.map(ssEn))} stand out in your chart: ${top.map(traitOf).join('; ')}.`,
      ),
      ...PERSONALITY_SHA.filter((s) => shenSha.includes(s)).map((s) => L(`命带${s}：${SHEN_SHA_DESC[s]}`, `${shaEn(s)}: ${shaDesc[s]}`)),
    ],
    tags: [...profile.tags, ...(en ? top.map(ssEn) : top)],
    plainSummary: en
      ? `${profile.tags.join(', ')}; ${P.SHI_SHEN_PLAIN_EN[top[0]].short}`
      : `${profile.tags.join('、')}；${SHI_SHEN_PLAIN[top[0]].split('，')[0]}`,
    plain: [
      L(`你的优点：${DAY_MASTER_PLAIN[dm.gan].good}`, `Your strengths: ${plainEn.good}`),
      L(`需要注意：${DAY_MASTER_PLAIN[dm.gan].watch}`, `Watch out for: ${plainEn.watch}`),
      strong
        ? L(
            '你主意大、有自信，认准的事会坚持到底；多听听别人的意见，会少走弯路。',
            "You know your own mind and you're confident; once you decide on something you see it through. Listening to others more will save you some detours.",
          )
        : weak
          ? L(
              '你性格随和、好相处，很会配合别人；遇到大事时要多相信自己的判断。',
              "You're easygoing and easy to get along with, and great at teaming up; when big decisions come, trust your own judgment more.",
            )
          : L(
              '你性格比较平衡，能屈能伸，懂得看场合说话做事。',
              "You're well balanced and flexible, and you know how to read the room.",
            ),
      L(
        `你身上最明显的特点：${top.map((s) => SHI_SHEN_PLAIN[s]).join('；')}。`,
        `Your most noticeable traits: ${top.map(ssPlainOf).join('; ')}.`,
      ),
      ...PERSONALITY_SHA.filter((s) => shenSha.includes(s) && SHEN_SHA_PLAIN[s]).map((s) => shaPlain[s]),
    ],
  };

  // ── 事业
  const careerGroup = groupOrder.find((g) => g !== '比劫' || groups[g] > 3) ?? groupOrder[0];
  const careerParas = [
    L(CAREER_BY_GROUP, CAREER_BY_GROUP_EN)[careerGroup],
    L(
      `从五行喜用来看，适合与${wxList([...fav.yongShen, ...fav.xiShen])}相关的行业，如${fav.suitableIndustries.slice(0, 6).join('、')}等。`,
      `Based on your favorable elements, industries related to ${wxList([...fav.yongShen, ...fav.xiShen])} suit you, such as ${termList(fav.suitableIndustries.slice(0, 6))}.`,
    ),
  ];
  const careerPlain = [
    L(CAREER_PLAIN, P.CAREER_PLAIN_EN)[careerGroup],
    L(
      `从五行看，和「${wxList([...fav.yongShen, ...fav.xiShen])}」有关的行业对你更有利，比如${fav.suitableIndustries.slice(0, 6).join('、')}。`,
      `Element-wise, fields connected to ${wxList([...fav.yongShen, ...fav.xiShen])} work better for you, for example ${termList(fav.suitableIndustries.slice(0, 6))}.`,
    ),
  ];
  const addCareer = (zhPro: string, enPro: string, zhPlain: string, enPlain: string) => {
    careerParas.push(L(zhPro, enPro));
    careerPlain.push(L(zhPlain, enPlain));
  };
  if (groups['官杀'] >= 2 && strong)
    addCareer(
      '身强能担官杀，有掌权、管理的潜质，适合往管理层发展。',
      'A strong Day Master can carry the Power stars, giving you real potential for authority and management.',
      '你扛得住压力，也有管人的本事，往管理岗位发展会很合适。',
      'You handle pressure well and have a knack for leading people, so management roles suit you.',
    );
  if (groups['官杀'] >= 2.5 && weak)
    addCareer(
      '官杀较重而日主偏弱，工作压力偏大，宜先积累实力、借助贵人，不宜急于求成。',
      'Heavy Power stars with a weaker Day Master mean more work pressure; build your strength first and lean on mentors rather than rushing ahead.',
      '你的工作压力可能会比较大，前期别急着往上冲，先把本事练扎实，多找前辈带一带。',
      "Work may bring a fair amount of pressure. Don't rush up the ladder early on; build solid skills first and find mentors to guide you.",
    );
  if (groups['食伤'] >= 2.5 && groups['官杀'] >= 1.5)
    addCareer(
      '食伤与官星同现，才华出众但易与上级意见不合，选择相对自由、重结果的岗位更合适。',
      'Output and Power stars together bring outstanding talent but friction with superiors; roles with more freedom that judge you on results suit you better.',
      '你很有想法，但容易和领导意见不合，选择自由度高、看结果说话的岗位会更舒服。',
      "You're full of ideas but may clash with bosses; you'll be happier in roles with freedom where results do the talking.",
    );
  if (shenSha.includes('驿马'))
    addCareer(
      '命带驿马，工作中多出差、外派或异地发展的机会，越动越有利。',
      'With the Traveling Horse, your work brings travel, postings or opportunities elsewhere, and moving around works in your favor.',
      '你的工作常和"动"有关，出差、外派、去外地发展，反而对你有利。',
      'Your work often involves movement: business trips, postings or moving to another city actually work in your favor.',
    );
  if (shenSha.includes('文昌贵人'))
    addCareer(
      '命带文昌，利于读书考证，凭学历和专业资质获得发展。',
      'With the Academic Star, study and exams go well, and qualifications drive your progress.',
      '你读书考试有天分，考证、提升学历能给你明显加分。',
      'You have a gift for study and exams; certifications and degrees give you a clear edge.',
    );
  if (shenSha.includes('将星'))
    addCareer(
      '命带将星，具备统领众人的气质，适合带团队。',
      'With the General Star, you have a natural air of command and suit leading a team.',
      '你有带团队的气场，适合做团队负责人。',
      'You have a leader’s presence and would make a good team lead.',
    );
  const career: Reading = {
    key: 'career',
    title: L('事业学业', 'Career & Study'),
    summary: L(
      `${careerGroup}为主导，宜${fav.suitableIndustries.slice(0, 3).join('、')}等方向`,
      `${termEn(careerGroup)} lead; good directions include ${termList(fav.suitableIndustries.slice(0, 3))}`,
    ),
    paragraphs: careerParas,
    tags: en ? [termEn(careerGroup), ...fav.suitableIndustries.slice(0, 3).map((x) => cap(termEn(x)))] : [careerGroup, ...fav.suitableIndustries.slice(0, 3)],
    plainSummary: L(
      `适合${fav.suitableIndustries.slice(0, 3).join('、')}这类方向`,
      `Suited to fields like ${termList(fav.suitableIndustries.slice(0, 3))}`,
    ),
    plain: careerPlain,
  };

  // ── 财运
  const cai = groups['财星'];
  const bijie = groups['比劫'];
  const shishang = groups['食伤'];
  const wealthParas: string[] = [];
  const wealthPlain: string[] = [];
  let wealthSummary: string;
  let wealthTag: string;
  let wealthPlainSummary: string;
  if (cai < 0.5) {
    wealthSummary = L('财星不显，财富靠技能与积累', 'Wealth stars are faint; wealth comes from skill and saving');
    wealthTag = L('财星不显', 'Faint Wealth stars');
    wealthPlainSummary = L('钱要靠本事一点点挣，不适合投机', 'Money comes from steady skill, not speculation');
    wealthParas.push(
      L(
        '原局财星不明显，并非没有财运，而是钱财多需通过自身技能、专业或后天努力获取，不宜投机。' +
          (shishang >= 1.5 ? '好在食伤有力，能以才华生财，技术、创意变现是主要财路。' : '宜先提升专业能力，再图财富增长。'),
        'Wealth stars are not prominent in the chart. That does not mean no wealth luck; it means money comes mainly through your own skills, expertise and effort, so speculation is unwise. ' +
          (shishang >= 1.5
            ? 'Fortunately Output is strong, so talent can generate income: turning technical or creative work into money is your main path.'
            : 'Build your professional ability first and wealth will follow.'),
      ),
    );
    wealthPlain.push(
      L(
        '你命里"财"不太明显，这不是说没财运，而是你的钱主要靠专业技能和长期积累，不适合炒短线、赌运气。' +
          (shishang >= 1.5 ? '你有才华，把手艺、创意变成收入，是最适合你的赚钱路子。' : '先把专业能力练强，收入自然会跟上来。'),
        "Wealth isn't very visible in your chart. That doesn't mean bad money luck; it means your income comes mainly from expertise and long-term saving, not quick trades or gambling. " +
          (shishang >= 1.5
            ? "You're talented, and turning your craft or creativity into income is the best way for you to earn."
            : 'Get really good at what you do, and income will follow.'),
      ),
    );
  } else if (strong && cai >= 1.5) {
    wealthSummary = L('身旺能任财，财运较佳', 'Strong enough to hold wealth; good wealth luck');
    wealthTag = L('身旺能任财', 'Strong enough to hold wealth');
    wealthPlainSummary = L('财运不错，能抓住赚钱的机会', 'Good money luck; you can seize opportunities');
    wealthParas.push(
      L(
        '日主有力又见财星，属于"身旺任财"之格，有能力把握赚钱机会，正偏财皆可求，中年以后财富积累明显。',
        'A strong Day Master with visible Wealth stars can "carry wealth": you can seize earning opportunities from both salary and side ventures, and wealth builds noticeably after midlife.',
      ),
    );
    wealthPlain.push(
      L(
        '你既有能力也有机会，属于"赚得到、也守得住"的类型。工资和副业都可以试试，中年以后积累会越来越明显。',
        'You have both the ability and the opportunities: you can earn money and keep it. Try both a salary and side income; your savings will grow noticeably after midlife.',
      ),
    );
  } else if (weak && cai >= 2) {
    wealthSummary = L('财多身弱，宜稳中求财', 'Much wealth, weak self; earn steadily');
    wealthTag = L('财多身弱', 'Much wealth, weak self');
    wealthPlainSummary = L('赚钱机会多，但要稳着来、别贪', "Plenty of chances to earn, but go steady and don't overreach");
    wealthParas.push(
      L(
        '财星多而日主偏弱，属"财多身弱"，看得到机会却不一定抓得住，容易为钱所累。宜与人合作、借助平台求财，大运行到比劫印星时财运更旺。',
        'Many Wealth stars with a weaker Day Master ("much wealth, weak self") means you see opportunities but may not hold on to them, and money can become a burden. Earn through partnerships and platforms; wealth luck improves in Peer or Resource luck periods.',
      ),
    );
    wealthPlain.push(
      L(
        '你身边赚钱的机会不少，但自己精力有限，容易"看得见、拿不稳"，还会为钱操心。最好借助团队、平台或靠谱的合作伙伴来赚钱，别单打独斗，更别借钱投资。',
        "There are plenty of money-making chances around you, but your energy is limited, so you may see them without being able to hold on, and money can be a worry. Earn through a team, a platform or reliable partners rather than going it alone, and never borrow to invest.",
      ),
    );
  } else {
    wealthSummary = L('财运平稳，以正财为主', 'Steady wealth, mainly from regular income');
    wealthTag = L('财运平稳', 'Steady wealth');
    wealthPlainSummary = L('财运平稳，靠稳定收入慢慢积累', 'Steady money luck; build up through regular income');
    wealthParas.push(
      L(
        '财星与日主力量相对均衡，财运平稳，适合以稳定收入为基础，循序渐进地积累财富。',
        'Wealth stars and the Day Master are fairly balanced, so wealth luck is steady: build on a stable income and accumulate step by step.',
      ),
    );
    wealthPlain.push(
      L('你的财运比较平稳，适合先有一份稳定收入，再一步步理财、慢慢攒。', 'Your money luck is steady: start with a stable income, then save and invest step by step.'),
    );
  }
  if (bijie >= 3) {
    wealthParas.push(
      L(
        '比劫较重，朋友多、开销也大，注意不要轻易借钱给人或为人担保，合伙求财需书面约定。',
        'Heavy Peers bring many friends and big expenses; be careful lending money or guaranteeing loans, and put partnerships in writing.',
      ),
    );
    wealthPlain.push(
      L(
        '你朋友多、花钱也大方，注意别随便借钱给人、别给人做担保；和朋友合伙一定要白纸黑字写清楚。',
        "You have lots of friends and spend generously. Be careful about lending money or co-signing for anyone, and always put partnerships with friends in writing.",
      ),
    );
  }
  if (top.includes('偏财')) {
    wealthParas.push(
      L(
        '偏财突出，有投资眼光和意外之财的机缘，但需控制风险，见好就收。',
        'Prominent Indirect Wealth gives an eye for investment and chances of windfalls, but manage risk and know when to stop.',
      ),
    );
    wealthPlain.push(
      L('你有投资眼光，偶尔会有意外之财，但一定要控制风险、见好就收。', 'You have an eye for investments and the occasional windfall, but always manage risk and quit while ahead.'),
    );
  }
  if (top.includes('正财')) {
    wealthParas.push(
      L(
        '正财突出，适合靠工资、经营等稳定渠道积累财富，理财宜稳健。',
        'Prominent Direct Wealth favors building wealth through steady channels like salary or running a business; keep investments conservative.',
      ),
    );
    wealthPlain.push(
      L('你适合靠工资、做生意这类稳定的方式攒钱，理财选稳健型就好。', "Steady sources like a salary or a business suit you best; stick to conservative investments."),
    );
  }
  wealthParas.push(
    L(
      `有利于求财的方位为${fav.luckyDirections.join('、')}，幸运数字为${fav.luckyNumbers.join('、')}。`,
      `Favorable directions for wealth: ${termList(fav.luckyDirections)}; lucky numbers: ${fav.luckyNumbers.join(', ')}.`,
    ),
  );
  wealthPlain.push(
    L(
      `对你求财有利的方向：${fav.luckyDirections.join('、')}；幸运数字：${fav.luckyNumbers.join('、')}。`,
      `Good directions for earning: ${termList(fav.luckyDirections)}; lucky numbers: ${fav.luckyNumbers.join(', ')}.`,
    ),
  );
  const wealth: Reading = {
    key: 'wealth',
    title: L('财富运势', 'Wealth'),
    summary: wealthSummary,
    paragraphs: wealthParas,
    tags: [wealthTag],
    plainSummary: wealthPlainSummary,
    plain: wealthPlain,
  };

  // ── 感情
  const dayPillar = chart.pillars[2];
  const spouseStar = male ? ['正财', '偏财'] : ['正官', '七杀'];
  const spouseCount = chart.pillars.reduce(
    (n, p) =>
      n +
      (p.ganShiShen !== '日主' && spouseStar.includes(p.ganShiShen) ? 1 : 0) +
      (spouseStar.includes(p.hiddenGans[0].shiShen) ? 1 : 0),
    0,
  );
  const otherZhis = chart.pillars.filter((p) => p.key !== 'day').map((p) => p.zhi);
  const dayZhiChong = otherZhis.some((z) => isChong(dayPillar.zhi, z));
  const dayZhiHe = otherZhis.some((z) => isLiuHe(dayPillar.zhi, z));
  const dayZhiXing = otherZhis.some((z) => isXing(dayPillar.zhi, z));
  const spouseSs = dayPillar.hiddenGans[0].shiShen;
  const loveParas: string[] = [
    L(
      `日支为夫妻宫，坐${dayPillar.zhi}（${spouseSs}）。` + spousePalaceText(spouseSs, male),
      `The day branch is the Spouse Palace; yours holds ${ZHI_EN[dayPillar.zhi]} (${ssEn(spouseSs)}). ` + spousePalaceTextEn(spouseSs, male),
    ),
  ];
  const lovePlain: string[] = [L(spousePlain, P.spousePlainEn)(spouseSs, male)];
  const addLove = (zhPro: string, enPro: string, zhPlain: string, enPlain: string) => {
    loveParas.push(L(zhPro, enPro));
    lovePlain.push(L(zhPlain, enPlain));
  };
  if (spouseCount === 0) {
    addLove(
      `原局${male ? '财星（妻星）' : '官星（夫星）'}不显，感情来得较晚或缘分需主动争取，适合晚婚，行运引动${male ? '财星' : '官星'}之年易遇良缘。`,
      `The ${male ? 'Wealth star (the wife star)' : 'Officer star (the husband star)'} is faint in the chart, so love may come later or need to be actively pursued; marrying later suits you, and years that activate the ${male ? 'Wealth' : 'Officer'} star make a good match more likely.`,
      '你的感情缘分可能来得晚一些，或者需要自己主动争取；晚一点结婚反而更稳。',
      'Love may come a little later for you, or you may need to take the first step; marrying a bit later can actually be more stable.',
    );
  } else if (spouseCount >= 3) {
    addLove(
      male ? '财星较多，异性缘旺盛，感情机会多，但要专一，避免多角关系。' : '官杀较多，异性追求者多，择偶时宜慎重，避免感情纠葛。',
      male
        ? 'Many Wealth stars bring strong romantic appeal and many chances in love, but stay faithful and avoid tangled relationships.'
        : 'Many Power stars bring many admirers; choose a partner carefully and avoid romantic entanglements.',
      male ? '你异性缘很好，恋爱机会多，但一定要专一，别让自己陷进复杂的感情关系。' : '你的追求者不少，选人的时候要慎重，别被一时的热情冲昏头。',
      male
        ? "You're popular and have plenty of chances at love, but stay committed and don't let yourself get caught up in complicated relationships."
        : "You have quite a few admirers. Choose carefully, and don't get swept away by a moment of passion.",
    );
  } else {
    addLove(
      `${male ? '妻星' : '夫星'}清晰有力，婚恋缘分正常，能遇到合适的伴侣。`,
      `The ${male ? 'wife' : 'husband'} star is clear and strong, so your marriage prospects are good and you can meet a suitable partner.`,
      '你的感情缘分正常，能遇到合适的人。',
      "Your love life is on a normal track; you'll be able to meet the right person.",
    );
  }
  if (dayZhiChong) {
    addLove(
      '夫妻宫逢冲，婚姻中易有分歧或聚少离多，宜多沟通、相互包容，晚婚可减少波折。',
      'A clash on the Spouse Palace can mean disagreements or time apart in marriage; communicate and be tolerant of each other, and marrying later can ease the ups and downs.',
      '你和另一半容易有分歧，或者聚少离多。多沟通、多包容就好，晚点结婚能少些波折。',
      "You and your partner may disagree or spend a lot of time apart. Talk things through and be patient with each other; marrying a bit later can smooth things out.",
    );
  } else if (dayZhiHe) {
    addLove(
      '夫妻宫逢合，夫妻感情和谐，彼此依恋，家庭关系较为稳固。',
      'A combination on the Spouse Palace brings harmony and mutual attachment, and a fairly stable home life.',
      '你和另一半感情容易和睦，彼此依恋，家庭比较稳定。',
      'You and your partner tend to get along well and rely on each other, and your home life is fairly stable.',
    );
  }
  if (dayZhiXing) {
    addLove(
      '夫妻宫逢刑，相处中容易较真、互相挑剔，宜放下执念。',
      'A punishment on the Spouse Palace makes it easy to nitpick each other; let go of small fixations.',
      '相处时你们容易较真、互相挑刺，学会放下小事，日子会轻松很多。',
      "You two may take small things too seriously and pick at each other; letting the little stuff go will make life much easier.",
    );
  }
  if (!male && groups['官杀'] >= 2 && top.includes('伤官')) {
    addLove(
      '伤官见官，对伴侣要求高、言语易伤人，宜收敛脾气。',
      'Hurting Officer meeting the Officer means high expectations of a partner and words that can sting; keep your temper in check.',
      '你对另一半要求比较高，说话有时会伤人，吵架时收一收脾气。',
      'You expect a lot from your partner and your words can sometimes hurt; rein in your temper during arguments.',
    );
  }
  if (male && bijie >= 3) {
    addLove(
      '比劫旺而夺财，感情中容易出现竞争者，需用心经营。',
      'Strong Peers competing for Wealth can bring rivals in love; nurture the relationship with care.',
      '感情里可能会出现"竞争者"，要用心经营，别让对方没有安全感。',
      "A rival may show up in your love life; put real care into the relationship so your partner feels secure.",
    );
  }
  for (const s of ['桃花', '红鸾', '天喜', '孤辰', '寡宿']) {
    if (shenSha.includes(s)) {
      loveParas.push(L(`命带${s}：${SHEN_SHA_DESC[s]}`, `${shaEn(s)}: ${shaDesc[s]}`));
      if (SHEN_SHA_PLAIN[s]) lovePlain.push(shaPlain[s]);
    }
  }
  const loveTag = dayZhiChong
    ? L('夫妻宫逢冲', 'Spouse Palace clash')
    : dayZhiHe
      ? L('夫妻宫逢合', 'Spouse Palace harmony')
      : L('夫妻宫平稳', 'Stable Spouse Palace');
  const love: Reading = {
    key: 'love',
    title: L('感情婚姻', 'Love & Marriage'),
    summary: dayZhiChong
      ? L('缘分有起伏，宜多沟通', 'Some ups and downs; keep talking')
      : dayZhiHe
        ? L('夫妻宫逢合，感情和睦', 'Harmonious Spouse Palace; a loving bond')
        : L('感情平稳，用心经营', 'Steady love life; nurture it'),
    paragraphs: loveParas,
    tags: [loveTag, ...['桃花', '红鸾'].filter((s) => shenSha.includes(s)).map((s) => (en ? shaEn(s) : s))],
    plainSummary: dayZhiChong
      ? L('感情会有些起伏，多沟通就好', 'Some ups and downs in love; talking helps')
      : dayZhiHe
        ? L('伴侣缘不错，感情容易和睦', 'Good partner luck; love comes easily')
        : L('感情平稳，用心经营就好', 'A steady love life; just keep nurturing it'),
    plain: lovePlain,
  };

  // ── 健康
  const healthParas: string[] = [];
  const healthPlain: string[] = [];
  const weakWx = wx.missing.length ? wx.missing : [wx.weakest];
  const organs = (w: WuXing) => (en ? WUXING_ORGANS_EN[w].text : WUXING_ORGANS[w]);
  healthParas.push(
    L(
      `五行中${wxList(weakWx)}较弱，需注意${weakWx.map((w) => WUXING_ORGANS[w]).join('；')}方面的保养。`,
      `${wxList(weakWx)} ${weakWx.length > 1 ? 'are' : 'is'} weak among your elements, so take care of your ${weakWx.map(organs).join('; ')}.`,
    ),
  );
  healthPlain.push(
    L(
      `你的五行里「${wxList(weakWx)}」比较弱，平时多注意${weakWx.map((w) => WUXING_PLAIN[w].body).join('；')}。`,
      `${wxList(weakWx)} ${weakWx.length > 1 ? 'are' : 'is'} on the weak side for you, so look after your ${weakWx.map((w) => P.WUXING_PLAIN_EN[w].body).join('; ')}.`,
    ),
  );
  if (wx.percent[wx.strongest] >= 35) {
    healthParas.push(
      L(
        `${wx.strongest}过旺（约 ${wx.percent[wx.strongest]}%），过旺亦为病，需留意${WUXING_ORGANS[wx.strongest]}的问题。`,
        `${W[wx.strongest]} is excessive (about ${wx.percent[wx.strongest]}%), and excess is also a weakness; watch for issues with your ${organs(wx.strongest)}.`,
      ),
    );
    healthPlain.push(
      L(
        `你的「${wx.strongest}」太多了，过犹不及，也要留意${WUXING_PLAIN[wx.strongest].body}。`,
        `You have a lot of ${W[wx.strongest]}, and too much is as bad as too little, so also look after your ${P.WUXING_PLAIN_EN[wx.strongest].body}.`,
      ),
    );
  }
  if (shenSha.includes('羊刃')) {
    healthParas.push(
      L('命带羊刃，平时注意交通与运动安全，避免刀伤、手术等意外。', 'With the Goat Blade, take care with traffic and sports, and avoid accidents involving sharp objects or surgery.'),
    );
    healthPlain.push(L('平时开车、运动要注意安全，防止磕碰受伤。', 'Be careful when driving or exercising to avoid bumps and injuries.'));
  }
  healthParas.push(
    L('以上为五行角度的养生提示，身体不适请及时就医。', 'These are wellness tips from the Five Elements perspective; if you feel unwell, please see a doctor.'),
  );
  healthPlain.push(
    L('这些只是传统五行的养生参考，身体不舒服一定要去医院。', "These are just traditional Five Elements wellness tips; if you don't feel well, please see a doctor."),
  );
  const health: Reading = {
    key: 'health',
    title: L('健康提示', 'Health'),
    summary: L(
      `注意${weakWx.map((w) => WUXING_ORGANS[w].split('、')[0]).join('、')}保养`,
      `Look after your ${listEn(weakWx.map((w) => WUXING_ORGANS_EN[w].short))}`,
    ),
    paragraphs: healthParas,
    tags: en ? weakWx.map((w) => `Weak ${W[w]}`) : weakWx.map((w) => `${w}弱`),
    plainSummary: L(
      `多注意${weakWx.map((w) => WUXING_PLAIN[w].body.split('（')[0]).join('、')}`,
      `Take care of your ${listEn(weakWx.map((w) => P.WUXING_PLAIN_EN[w].bodyShort))}`,
    ),
    plain: healthPlain,
  };

  return [overview, personality, career, wealth, love, health];
}

function spousePalaceText(s: ShiShen, male: boolean): string {
  const map: Record<ShiShen, string> = {
    比肩: '伴侣性格独立、与自己相处如朋友，但双方都有主见，需学会相互让步。',
    劫财: '伴侣性格刚强、讲义气，感情中容易有竞争或因钱财产生分歧。',
    食神: '伴侣性格温和、懂生活，夫妻相处轻松愉快，家庭氛围好。',
    伤官: '伴侣聪明有个性，但相处中容易口角，需注意说话方式。',
    偏财: male ? '妻子大方能干、善于交际，异性缘好。' : '伴侣豪爽重情，善于理财经营。',
    正财: male ? '妻子贤惠持家、务实可靠，是得力的贤内助。' : '伴侣勤恳踏实，重视家庭。',
    七杀: male ? '伴侣性格强势、有魄力，家中常由其做主。' : '丈夫有魄力、能力强，但脾气较急，需互相体谅。',
    正官: male ? '伴侣端庄守礼、有教养。' : '丈夫正派可靠、有责任心，事业心较强。',
    偏印: '伴侣思维独特、有些清高，双方需多交流内心想法。',
    正印: '伴侣温和体贴、包容心强，能给予照顾和支持。',
  };
  return map[s];
}
