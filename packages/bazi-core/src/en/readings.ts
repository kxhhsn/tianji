/** 专业解读（readings.ts）静态表英文版。 */
import type { ShiShen, TianGan, WuXing } from '../types';

/** 同 DAY_MASTER_PROFILE（tags 数量可不同） */
export const DAY_MASTER_PROFILE_EN: Record<
  TianGan,
  { image: string; nature: string; strengths: string; weaknesses: string; tags: string[] }
> = {
  甲: {
    image: 'Towering Tree',
    nature:
      'Jia Wood is Yang Wood, like a towering tree: upright, ambitious, and dependable, with a pioneering spirit and natural leadership.',
    strengths:
      'Upright, kindhearted, driven, and responsible; acts with principle and foresight and gladly helps others.',
    weaknesses:
      'Can be stubborn and inflexible at times, with strong pride and reluctance to admit mistakes.',
    tags: ['Upright', 'Ambitious', 'Dependable'],
  },
  乙: {
    image: 'Flowers and Vines',
    nature:
      'Yi Wood is Yin Wood, like flowers and vines: supple, adaptable, and resourceful, skilled at rising by leaning on support.',
    strengths:
      'Gentle, considerate, and empathetic, with strong adaptability, quiet resilience, and a keen sense of timing.',
    weaknesses:
      'Can sometimes be indecisive or overly reliant on others, and prone to sensitivity or worrying about gains and losses.',
    tags: ['Gentle', 'Adaptable', 'Resilient'],
  },
  丙: {
    image: 'Radiant Sun',
    nature:
      'Bing Fire is Yang Fire, like the sun illuminating all things: warm, openhearted, forthright, and full of presence.',
    strengths:
      'Warm, generous, optimistic, and candid, with strong initiative and a love of expressing and sharing.',
    weaknesses:
      'Can be impatient, image-conscious, quick to lose momentum, and occasionally impulsive.',
    tags: ['Warm', 'Optimistic', 'Generous'],
  },
  丁: {
    image: 'Candle Flame',
    nature:
      'Ding Fire is Yin Fire, like candlelight and starlight: gentle on the outside yet bright within, observant, and insightful.',
    strengths:
      'Thoughtful, sharp-minded, and devoted, with artistic sensibility and a spirit of quiet dedication.',
    weaknesses:
      'Prone to emotional highs and lows, overthinking, and inner sensitivity.',
    tags: ['Thoughtful', 'Insightful', 'Devoted'],
  },
  戊: {
    image: 'Mountain Earth',
    nature:
      'Wu Earth is Yang Earth, like a mountain or city wall: solid, steady, trustworthy, and grounding.',
    strengths:
      'Steady, down-to-earth, reliable, and tolerant; stays composed under pressure and earns lasting trust.',
    weaknesses:
      'Can be slow to adapt, conservative, or stubborn, and reluctant to express feelings.',
    tags: ['Steady', 'Trustworthy', 'Tolerant'],
  },
  己: {
    image: 'Garden Soil',
    nature:
      'Ji Earth is Yin Earth, like fertile garden soil: mild, modest, nurturing, and skilled at steady cultivation.',
    strengths:
      'Humble, meticulous, versatile, organized, and attentive to the needs of others.',
    weaknesses:
      'Can be overly cautious or doubtful, tending to put others first at their own expense and hesitate on tough calls.',
    tags: ['Humble', 'Meticulous', 'Practical'],
  },
  庚: {
    image: 'Forged Steel',
    nature:
      'Geng Metal is Yang Metal, like forged steel and blades: resolute, decisive, loyal, and strong in execution.',
    strengths:
      'Decisive, capable, loyal, and bold, with a strong sense of justice and high resilience under pressure.',
    weaknesses:
      'Can be blunt, headstrong, and overly competitive, sometimes offending others unintentionally.',
    tags: ['Decisive', 'Loyal', 'Resolute'],
  },
  辛: {
    image: 'Fine Jewelry',
    nature:
      'Xin Metal is Yin Metal, like fine gems and jewelry: refined, graceful, perfectionistic, and discerning in taste.',
    strengths:
      'Clever, poised, self-respecting, and articulate, with a keen eye for quality, detail, and aesthetics.',
    weaknesses:
      'Can be status-conscious, sensitive, picky, and easily discouraged by setbacks.',
    tags: ['Refined', 'Clever', 'Good taste'],
  },
  壬: {
    image: 'Rivers and Seas',
    nature:
      'Ren Water is Yang Water, like mighty rivers and seas: sharp-minded, broad-minded, and highly adaptable.',
    strengths:
      'Quick-witted, open-minded, socially adept, adaptable, and pioneering.',
    weaknesses:
      'Can be free-spirited to a fault, impatient, and prone to changing course instead of staying focused.',
    tags: ['Quick-witted', 'Open-minded', 'Adaptable'],
  },
  癸: {
    image: 'Rain and Dew',
    nature:
      'Gui Water is Yin Water, like rain, dew, and clear springs: quietly intelligent, gentle, sensitive, and imaginative.',
    strengths:
      'Perceptive, quietly clever, patient, observant, and deeply intuitive.',
    weaknesses:
      'Can overthink rather than act, bottle up emotions, and slip into pessimism or rumination.',
    tags: ['Quietly clever', 'Sensitive', 'Imaginative'],
  },
};

/** 同 SHI_SHEN_TRAIT；short 为第一小句（中文模板用 split('，')[0]） */
export const SHI_SHEN_TRAIT_EN: Record<ShiShen, { text: string; short: string }> = {
  比肩: {
    short: 'independent and strong-willed',
    text: 'independent and strong-willed, valuing equality and friendship while disliking strict control',
  },
  劫财: {
    short: 'action-oriented and bold',
    text: 'action-oriented and bold, loyal and sociable, though generous to a fault with money',
  },
  食神: {
    short: 'gentle and optimistic',
    text: 'gentle and optimistic, able to enjoy life, gifted in talent and speech, with a calm outlook',
  },
  伤官: {
    short: 'clever, driven, and talented',
    text: 'clever, driven, and talented, with original thinking, a willingness to break convention, and a vivid personality',
  },
  偏财: {
    short: 'generous and sociable',
    text: 'generous and sociable, with sharp business instincts and the boldness to seize opportunities',
  },
  正财: {
    short: 'hardworking and practical',
    text: 'hardworking, practical, thrifty, and steady, valuing family and duty with sound financial sense',
  },
  七杀: {
    short: 'bold and ready to take charge',
    text: 'bold and ready to take charge, decisive under pressure, unafraid of challenges, and naturally commanding',
  },
  正官: {
    short: 'upright, disciplined, and reputation-conscious',
    text: 'upright, disciplined, and reputation-conscious, with strong responsibility, respect for order, and self-control',
  },
  偏印: {
    short: 'highly perceptive and unconventional',
    text: 'highly perceptive and unconventional in thought, drawn to niche subjects, technical craft, or metaphysics, and somewhat solitary',
  },
  正印: {
    short: 'kindhearted, scholarly, and poised',
    text: 'kindhearted, scholarly, and poised, valuing inner growth and often supported by elders or mentors',
  },
};

/** 同 CAREER_BY_GROUP */
export const CAREER_BY_GROUP_EN: Record<'比劫' | '食伤' | '财星' | '官杀' | '印星', string> = {
  比劫: 'Charts with strong Peers point to high independence and a drive to lead rather than follow. Well suited to entrepreneurship, sales, sports, or business partnerships that reward grit and networking, though it helps to define roles and finances clearly when partnering.',
  食伤: 'Charts with strong Output highlight talent and self-expression. Well suited to R&D, design, creative work, independent media, teaching, hospitality, and freelance paths that rely on craft and originality.',
  财星: 'Charts with strong Wealth stars bring sensitivity to numbers and markets. Well suited to business, finance, investing, trade, and financial management, with a focus on tangible returns.',
  官杀: 'Charts with strong Power stars point to management ability and strong execution. Well suited to public service, corporate leadership, law, military or policing, and structured advancement within large organizations.',
  印星: 'Charts with strong Resource stars favor learning, knowledge, and credentials. Well suited to academic research, education, healthcare, publishing, and consulting, where steady expertise pays off.',
};

/** 同 constants.ts 的 WUXING_ORGANS；short 为第一个器官（中文模板用 split('、')[0]） */
export const WUXING_ORGANS_EN: Record<WuXing, { text: string; short: string }> = {
  木: { text: 'liver and gallbladder, tendons and bones, and eyes', short: 'liver' },
  火: { text: 'heart, small intestine, and blood circulation', short: 'heart' },
  土: { text: 'spleen and stomach, digestive system, and muscles', short: 'spleen and stomach' },
  金: { text: 'lungs, large intestine, respiratory tract, and skin', short: 'lungs' },
  水: { text: 'kidneys, bladder, and urinary and reproductive systems', short: 'kidneys' },
};

/** 同 readings.ts 的 spousePalaceText(s, male) */
export function spousePalaceTextEn(s: ShiShen, male: boolean): string {
  const map: Record<ShiShen, string> = {
    比肩: 'Your partner tends to be independent and relate to you like a close friend; since both of you have strong opinions, mutual compromise is key.',
    劫财: 'Your partner tends to be strong-willed and loyal, though the relationship may face outside competition or disagreements over money.',
    食神: 'Your partner tends to be gentle and appreciative of life, creating an easygoing bond and a warm home atmosphere.',
    伤官: 'Your partner tends to be clever and spirited, though verbal friction can arise easily, so tact in communication matters.',
    偏财: male
      ? 'Your wife tends to be generous, capable, sociable, and attractive to others.'
      : 'Your partner tends to be warmhearted, loyal, and skilled at managing money and ventures.',
    正财: male
      ? 'Your wife tends to be devoted, practical, and dependable, serving as a steady anchor for the home.'
      : 'Your partner tends to be diligent, grounded, and family-oriented.',
    七杀: male
      ? 'Your partner tends to be assertive and decisive, often taking the lead in household decisions.'
      : 'Your husband tends to be bold and capable, though quick-tempered at times, calling for mutual patience.',
    正官: male
      ? 'Your partner tends to be poised, principled, and well-mannered.'
      : 'Your husband tends to be upright, dependable, responsible, and career-minded.',
    偏印: 'Your partner tends to think unconventionally and keep some emotional distance, so sharing your inner thoughts openly helps.',
    正印: 'Your partner tends to be gentle, considerate, and forgiving, offering steady care and support.',
  };
  return map[s];
}
