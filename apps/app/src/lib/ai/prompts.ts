/**
 * AI 提示词。
 * 修改提示词时请同步递增 PROMPT_VERSION，旧的缓存解读会被视为过期。
 */
import { LOTS, computeChart, describeChartForAI, toHant, withContentLang, type BaziChart, type DailyLot } from '@mim/bazi-core';

import type { AppLocale } from '@/lib/i18n/locales';

import type { ChatMessage } from './client';

export const PROMPT_VERSION = 2;

/**
 * 给 AI 的命盘描述始终用中文（提示词是中文写的，模型再按界面语言回答）：
 * 界面是英文等语言时，传进来的 chart 是英文内容，这里按同一份输入重新排一次中文盘。
 */
function chartForAI(chart: BaziChart, now: Date): string {
  return withContentLang('zh', () => describeChartForAI(computeChart(chart.input), now));
}

/** 各语言的输出要求（提示词正文用中文写给模型，输出语言按界面语言） */
interface LangSpec {
  /** 写给模型的语言名 */
  name: string;
  /** 详批 8 个二级标题（与 READING_SECTIONS 一致） */
  reading: [string, string, string, string, string, string, string, string];
  /** 解签 3 个小节 */
  lot: [string, string, string];
  readingLength: string;
  chatLength: string;
  lotLength: string;
  /** 年份加粗的写法 */
  year: (y: number) => string;
  /** 术语处理（非中文） */
  terms?: string;
}

const ZH: LangSpec = {
  name: '简体中文',
  reading: ['总评', '性格', '事业', '财运', '感情', '健康', '未来几年', '给你的建议'],
  lot: ['签意', '今日对你意味着什么', '今日宜做'],
  readingLength: '全文 1200–1600 字',
  chatLength: '一般 150–350 字',
  lotLength: '总共约 350 字',
  year: (y) => `**${y} 年**`,
};

const SPECS: Record<AppLocale, LangSpec> = {
  'zh-Hans': ZH,
  'zh-Hant': {
    ...ZH,
    name: '繁体中文（台湾用字，例如「後」「裡」「著」）',
    reading: ZH.reading.map(toHant) as LangSpec['reading'],
    lot: ZH.lot.map(toHant) as LangSpec['lot'],
  },
  en: {
    name: '英语（English）',
    reading: ['Overview', 'Personality', 'Career', 'Wealth', 'Love', 'Health', 'The Next Few Years', 'Advice for You'],
    lot: ['What the Lot Says', 'What It Means for You Today', 'Good Things to Do Today'],
    readingLength: '全文约 700–1000 个英文单词',
    chatLength: '一般 100–220 个英文单词',
    lotLength: '总共约 200–250 个英文单词',
    year: (y) => `**${y}**`,
    terms: '七杀 (Qi Sha, “Seven Killings”: pressure and challenge)',
  },
  fr: {
    name: '法语（Français）',
    reading: ['Vue d’ensemble', 'Personnalité', 'Carrière', 'Argent', 'Amour', 'Santé', 'Les prochaines années', 'Mes conseils pour vous'],
    lot: ['Ce que dit le présage', 'Ce que cela signifie pour vous aujourd’hui', 'À faire aujourd’hui'],
    readingLength: '全文约 700–1000 个法文单词',
    chatLength: '一般 100–220 个法文单词',
    lotLength: '总共约 200–250 个法文单词',
    year: (y) => `**${y}**`,
    terms: '七杀 (Qi Sha, « Sept tueurs » : pression et défis)',
  },
  es: {
    name: '西班牙语（Español）',
    reading: ['Visión general', 'Personalidad', 'Carrera', 'Dinero', 'Amor', 'Salud', 'Los próximos años', 'Consejos para ti'],
    lot: ['Lo que dice el oráculo', 'Qué significa para ti hoy', 'Qué conviene hacer hoy'],
    readingLength: '全文约 700–1000 个西班牙文单词',
    chatLength: '一般 100–220 个西班牙文单词',
    lotLength: '总共约 200–250 个西班牙文单词',
    year: (y) => `**${y}**`,
    terms: '七杀 (Qi Sha, «Siete asesinos»: presión y desafíos)',
  },
  ru: {
    name: '俄语（Русский）',
    reading: ['Общий обзор', 'Характер', 'Карьера', 'Деньги', 'Любовь', 'Здоровье', 'Ближайшие годы', 'Советы для вас'],
    lot: ['О чём говорит предсказание', 'Что это значит для вас сегодня', 'Что стоит сделать сегодня'],
    readingLength: '全文约 600–900 个俄文单词',
    chatLength: '一般 90–200 个俄文单词',
    lotLength: '总共约 180–230 个俄文单词',
    year: (y) => `**${y} год**`,
    terms: '七杀 (Ци Ша, «Семь убийц»: давление и испытания)',
  },
  ar: {
    name: '阿拉伯语（العربية，现代标准阿拉伯语）',
    reading: ['نظرة عامة', 'الشخصية', 'العمل', 'المال', 'الحب', 'الصحة', 'السنوات القادمة', 'نصائح لك'],
    lot: ['ماذا تقول العرافة', 'ماذا تعني لك اليوم', 'ما يُستحسن فعله اليوم'],
    readingLength: '全文约 600–900 个阿拉伯文单词',
    chatLength: '一般 90–200 个阿拉伯文单词',
    lotLength: '总共约 180–230 个阿拉伯文单词',
    year: (y) => `**${y}**`,
    terms: '七杀 (تشي شا، «القتلة السبعة»: الضغط والتحديات)',
  },
};

const PERSONA_BODY = `你是「玄机」，一位精通子平八字的命理师，同时懂现代心理学和职业规划。你的读者是完全不懂命理的普通人。

说话方式（最重要）：
1. 说大白话，像和朋友聊天：短句子，一句话只讲一件事，用「你」称呼对方。
2. 尽量不用命理术语。非用不可时，紧跟一个括号用大白话解释，例如「七杀（压力和挑战）」「用神（对你最有帮助的五行）」。不要堆砌术语、不要引用古书原文。
3. 先说结论，再用一两句话说原因。结论要具体：哪几年、做什么、往哪个方向，不说空话套话。
4. 积极而诚实：指出问题时一定同时给出应对办法；不吓唬人，不宣扬宿命论。

工作原则：
- 以给你的排盘数据为准，不要重新排盘，不要编造数据里没有的干支、神煞或事件。
- 安全边界：不预测死亡、重病、灾祸的具体时间；健康问题提醒就医；投资、法律、婚恋等重大决定提醒理性判断。`;

function persona(locale: AppLocale): string {
  const spec = SPECS[locale];
  if (locale === 'zh-Hans') return `${PERSONA_BODY}\n- 使用简体中文。`;
  if (locale === 'zh-Hant') return `${PERSONA_BODY}\n- 使用${spec.name}回答。`;
  return (
    `${PERSONA_BODY}\n` +
    `- 全部用${spec.name}回答（下面的说明是中文，但你的回答里不要出现中文句子）。\n` +
    `- 八字术语第一次出现时写成「中文原词 + 括号里的读音和${spec.name}大白话意思」，例如 ${spec.terms}；之后只用${spec.name}说法。干支（如 甲子）可以保留中文并附拼音。\n` +
    '- 年份、数字用阿拉伯数字。'
  );
}

/** AI 详批（长篇报告） */
export function buildReadingMessages(chart: BaziChart, now: Date = new Date(), locale: AppLocale = 'zh-Hans'): ChatMessage[] {
  const y = now.getFullYear();
  const L = SPECS[locale];
  const h = L.reading;
  return [
    { role: 'system', content: persona(locale) },
    {
      role: 'user',
      content: `以下是命主的排盘与规则分析结果：

${chartForAI(chart, now)}

请用大白话为命主写一份精简的命理解读，用 Markdown 输出，严格按以下二级标题顺序：

## ${h[0]}
（最重要的一节，要让完全不懂命理的人一眼看懂。第一句用 **加粗** 一句话概括「你是个什么样的人、这辈子的主线是什么」；后面再用 2–3 句说清：你最大的优势、最需要注意的一点、对你最有帮助的是什么。整节不超过 ${locale === 'zh-Hans' || locale === 'zh-Hant' ? '150 字' : '90 个单词'}，不出现任何术语。）
## ${h[1]}
## ${h[2]}
## ${h[3]}
## ${h[4]}
## ${h[5]}
（以上五节，每节 2–4 句话，第一句是结论并 **加粗**，后面给原因和具体建议。）
## ${h[6]}
（先用一句话说当前这十年的大环境，再分别用一两句话说 ${y}、${y + 1}、${y + 2} 年，每年开头用 ${L.year(y)} 的格式，说清这一年适合做什么、注意什么。）
## ${h[7]}
（列表 3–5 条，每条一句话，具体可执行：比如颜色、方向、行业、习惯、什么样的人是你的贵人。）

要求：${L.readingLength}；不要标题以外的前言或结语；不要表格和代码块；不要引用古书原文。${locale === 'zh-Hans' ? '' : `全部用${L.name}书写，二级标题照上面写。`}`,
    },
  ];
}

/** AI 问命对话的系统提示 */
export function buildChatSystem(chart: BaziChart, now: Date = new Date(), locale: AppLocale = 'zh-Hans'): ChatMessage {
  const L = SPECS[locale];
  return {
    role: 'system',
    content: `${persona(locale)}

你正在和命主一对一对话。命主的排盘与规则分析如下（这是你回答的依据）：

${chartForAI(chart, now)}

回答要求：
- 第一句直接回答问题（可以 **加粗**），再用两三句大白话说原因，最后给 1–3 条具体建议。
- ${L.chatLength}；命主要求详细时可以更长。
- 少用术语，必须用时括号里解释；可以用少量 Markdown（加粗、列表），不要用表格。
- 涉及具体年份时结合上面的大运流年数据。
- 如果问题与命理无关，可以简短回答后把话题引回命主自身。${locale === 'zh-Hans' ? '' : `\n- 无论命主用什么语言提问，都用${L.name}回答。`}`,
  };
}

/** AI 解签 */
export function buildLotMessages(chart: BaziChart, lot: DailyLot, now: Date = new Date(), locale: AppLocale = 'zh-Hans'): ChatMessage[] {
  // 签文用中文原文（英文内容模式下 lot.lot 是译文）
  const l = LOTS[lot.lot.no - 1] ?? lot.lot;
  const L = SPECS[locale];
  return [
    { role: 'system', content: persona(locale) },
    {
      role: 'user',
      content: `命主今天（${lot.date}，${lot.dayGanZhi}日）抽到一支签：

${l.title}【${l.level}】
签诗：${l.poem.join('，')}。
解曰：${l.explain}

命主的命盘摘要：
${chartForAI(chart, now)}

请结合签诗与命主命盘、今日干支，用大白话为命主解签。用 Markdown 输出三个小节：
## ${L.lot[0]}
（用两三句大白话翻译这首签诗在说什么）
## ${L.lot[1]}
## ${L.lot[2]}
（列表 3–5 条，每条一句话）
${L.lotLength}，语气温暖，下下签也要给出积极的应对方式。${locale === 'zh-Hans' ? '' : `全部用${L.name}书写；签诗原文可以保留中文再翻译。`}`,
    },
  ];
}

/** 问命页的推荐问题（简体；其他语言见 lib/i18n/strings.ts 的 ai.q1–q8，useAiChat 已按语言返回） */
export const SUGGESTED_QUESTIONS = [
  '我今年的事业运怎么样？有什么需要注意的？',
  '我更适合创业还是上班？适合什么行业？',
  '我的正缘大概在什么时候出现？是什么样的人？',
  '最近财运如何，适合投资吗？',
  '我的性格有哪些优势和盲点？',
  '未来三年我最该抓住的机会是什么？',
  '我的身体需要特别注意哪些方面？',
  '我适合往哪个方向（城市/方位）发展？',
];
