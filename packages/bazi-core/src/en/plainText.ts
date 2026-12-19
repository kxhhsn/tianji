/** 白话解读（plainText.ts）的英文版。译者：Antigravity；校对：Claude。键与中文表一致。 */
import type { ShiShen, StrengthLevel, TianGan, WuXing } from '../types';

/** 同 DAY_MASTER_PLAIN */
export const DAY_MASTER_PLAIN_EN: Record<TianGan, { who: string; good: string; watch: string }> = {
  甲: {
    who: "You're like a tall tree growing upward: upright, dependable, and steady once you pick a direction.",
    good: "You're principled and responsible, happy to look out for the people around you, and you plan for the long term.",
    watch: "You can be a bit stubborn and slow to bend, with strong pride that makes admitting mistakes hard.",
  },
  乙: {
    who: "You're like flowers and vines: gentle, flexible, highly adaptable, and skilled at using outside support to climb.",
    good: "You're thoughtful and attentive to others' feelings, resilient under pressure, and good at reading the right moment.",
    watch: "You can sometimes be indecisive or lean too much on others, overthinking and worrying about gains and losses.",
  },
  丙: {
    who: "You're like the sun: warm, generous, and open-hearted, lifting the mood wherever you go.",
    good: "You're optimistic, action-oriented, candid, and happy to share and help others.",
    watch: "You can be impatient and prideful, lose steam after an initial burst, or speak too sharply on impulse.",
  },
  丁: {
    who: "You're like a steady lamp: gentle on the outside, bright within, thoughtful, and a keen judge of people.",
    good: "You're attentive and observant, deeply loyal to people you care about, and gifted with artistic taste.",
    watch: "Your moods can swing easily, and you tend to overthink and take things sensitively to heart.",
  },
  戊: {
    who: "You're like a mountain: steady, reliable, and true to your word, making people feel safe around you.",
    good: "You're grounded, dependable, forgiving, and calm under pressure—someone everyone trusts.",
    watch: "You can be a little slow to react or overly cautious, and you're not always quick to express your feelings.",
  },
  己: {
    who: "You're like fertile farmland: gentle, humble, quietly devoted, and skilled at nurturing and building over time.",
    good: "You're modest, careful, versatile, organized, and naturally caring toward others.",
    watch: "You can worry too much, grow overly guarded, put your own needs last, and hesitate at key moments.",
  },
  庚: {
    who: "You're like a forged blade: decisive, strong-willed, loyal, and driven to get things done.",
    good: "You're direct, accountable, guided by a strong sense of fairness, and even tougher under pressure.",
    watch: "Your temper can be sharp and your words blunt, making it easy to rub people the wrong way, and your competitive streak can run too hot.",
  },
  辛: {
    who: "You're like fine jewelry: refined, discerning, perfectionistic, and gifted with great taste.",
    good: "You're bright and poised, attentive to detail and quality, with a sharp aesthetic eye and clear expression.",
    watch: "You can care a lot about appearances, grow overly critical or sensitive, and take setbacks hard.",
  },
  壬: {
    who: "You're like rivers and seas: clever, open-minded, full of ideas, and quick to adapt anywhere.",
    good: "You think fast, see the big picture, connect easily with people, and aren't afraid to try new things.",
    watch: "You can sometimes be a bit too freewheeling or impatient, shifting ideas quickly and struggling to stay focused on one thing.",
  },
  癸: {
    who: "You're like rain and spring water: quiet, sharp, nuanced, and richly imaginative.",
    good: "You're perceptive, observant, and patient, with intuition that is often right on the mark.",
    watch: "You can think more than you act, bottle up your feelings, and get stuck going in circles.",
  },
};

/** 同 STRENGTH_PLAIN */
export const STRENGTH_PLAIN_EN: Record<StrengthLevel, { short: string; text: string }> = {
  从强: {
    short: "your personal energy is very strong",
    text: "Your chart carries an abundance of supporting energy, making you strong-minded with a commanding presence. You thrive best by leaning into your natural strengths rather than forcing yourself to fix weak spots.",
  },
  身强: {
    short: "your personal energy is on the strong side",
    text: "Your chart has plenty of supporting energy, giving you high stamina, strong opinions, and resilience under stress. You need good outlets for that drive—like work, exercise, or leading a team—since sitting idle easily makes you restless.",
  },
  偏强: {
    short: "your personal energy is slightly strong",
    text: "Your personal energy leans a little strong: you're independent, motivated, and able to carry heavy loads. Just watch out for being too self-focused—listening more to others will make things flow more smoothly.",
  },
  中和: {
    short: "your personal energy is well balanced",
    text: "The forces in your chart are fairly balanced, giving you strong adaptability, flexibility, and a good sense of how to handle different situations.",
  },
  偏弱: {
    short: "your personal energy is slightly low",
    text: "Your personal energy leans a little light: you're easygoing and pleasant to be around, though you can tire easily and pick up on your surroundings. With the right platform and reliable friends, your potential shines through.",
  },
  身弱: {
    short: "your personal energy is on the low side",
    text: "Your chart has more draining forces than supporting ones, so you can tire more easily or hesitate over big decisions. Your strength lies in teamwork—leaning on collaborators, mentors, and a steady environment helps you go steadier and farther.",
  },
  从弱: {
    short: "your personal energy is very low, so going with the flow suits you best",
    text: "Your personal energy is very light, which actually makes going with the flow your biggest advantage: aligning with the right people, platform, and industry lets you ride a larger wave far more effectively than going it alone.",
  },
};

/** 同 WUXING_PLAIN；另加 bodyShort：body 的简短说法（中文模板用 body.split('（')[0]），如 "liver and eyes" */
export const WUXING_PLAIN_EN: Record<WuXing, { meaning: string; life: string; body: string; bodyShort: string; jiTip: string }> = {
  木: {
    meaning: "growth, learning, and kindness",
    life: "spend time around plants, parks, and trees, keep early hours, and read and learn regularly",
    body: "liver, gallbladder, eyes, and tendons (avoid staying up late, heavy drinking, and sitting too long)",
    bodyShort: "liver, gallbladder, eyes, and tendons",
    jiTip: "don't overload yourself with too many brand-new projects from scratch",
  },
  火: {
    meaning: "warmth, expression, and recognition",
    life: "get plenty of sunlight, join gatherings and social activities, and express yourself openly",
    body: "heart, blood pressure, and sleep (try not to get overly worked up, and keep a steady routine)",
    bodyShort: "heart, blood pressure, and sleep",
    jiTip: "avoid staying up late or acting on impulse, and don't stay constantly overstimulated",
  },
  土: {
    meaning: "stability, trust, and steady accumulation",
    life: "keep a regular routine, stay grounded, try hiking or gardening, and maintain a stable home base",
    body: "stomach and digestion (eat regular meals, and go easy on raw, cold, or greasy food)",
    bodyShort: "stomach and digestion",
    jiTip: "don't play it too safe or stay stuck in one place",
  },
  金: {
    meaning: "structure, decisiveness, and execution",
    life: "work with clear plans and routines, try strength training, or wear metal accessories",
    body: "lungs, airways, and skin (stay warm, avoid smoke and dust, and cut back on smoking)",
    bodyShort: "lungs, airways, and skin",
    jiTip: "watch out for blunt words, and avoid clashing head-on with people",
  },
  水: {
    meaning: "wisdom, communication, and flow",
    life: "drink plenty of water, visit rivers or the coast, keep learning and talking with others, and welcome travel",
    body: "kidneys, lower back, and urinary health (drink plenty of water, don't hold your urine, and keep your lower back warm)",
    bodyShort: "kidneys, lower back, and urinary health",
    jiTip: "try not to overthink or keep changing direction",
  },
};

/** 同 SHI_SHEN_PLAIN；short 为第一小句（中文模板用 split('，')[0]） */
export const SHI_SHEN_PLAIN_EN: Record<ShiShen, { text: string; short: string }> = {
  比肩: {
    short: "independent and strong-minded",
    text: "independent and strong-minded, loyal to friends, and not fond of being controlled",
  },
  劫财: {
    short: "quick to act and willing to take risks",
    text: "quick to act and willing to take risks, loyal with a wide social circle, and generous with money",
  },
  食神: {
    short: "optimistic, easygoing, and good at enjoying life",
    text: "optimistic, easygoing, and good at enjoying life, with creative talent and an engaging way of speaking",
  },
  伤官: {
    short: "sharp, competitive, and full of ideas",
    text: "sharp, competitive, and full of ideas, eager to break the mold, with a vivid personality",
  },
  偏财: {
    short: "generous, open-hearted, and good at making friends",
    text: "generous, open-hearted, and good at making friends, with a sharp eye for moneymaking opportunities",
  },
  正财: {
    short: "hardworking, practical, and sensible in daily life",
    text: "hardworking, practical, and sensible in daily life, family-minded, and measured with spending",
  },
  七杀: {
    short: "bold and decisive",
    text: "bold and decisive, unfazed by challenges, with a natural air of authority",
  },
  正官: {
    short: "principled, reputation-minded, and responsible",
    text: "principled, reputation-minded, and responsible, with strong self-discipline",
  },
  偏印: {
    short: "perceptive with original ideas",
    text: "perceptive with original ideas, drawn to niche knowledge and skills, and a bit of a lone wolf",
  },
  正印: {
    short: "kind-hearted, tolerant, and eager to learn",
    text: "kind-hearted, tolerant, and eager to learn, refined, and well-liked by elders",
  },
};

/** 同 CAREER_PLAIN */
export const CAREER_PLAIN_EN: Record<'比劫' | '食伤' | '财星' | '官杀' | '印星', string> = {
  比劫: "You're not keen on answering to others, so running your own business or working in sales, sports, or a partnership—fields built on drive and connections—fits you well. Just be sure to agree on clear rules up front if you partner with someone.",
  食伤: "Your biggest assets are talent and expression. You're well suited to R&D, design and creative work, independent media, teaching or training, and food and hospitality—crafts you can make a living from—as well as freelancing.",
  财星: "You have a sharp sense for numbers and markets. Business, finance and investing, trade, and accounting—work that deals directly with money and focuses on tangible results—are a natural fit.",
  官杀: "You have strong management skills and follow-through. Civil service, large organizations, management, law, or military and police work—paths with a clear ladder for advancement—suit you well.",
  印星: "You love learning and value deep expertise. Research, education, healthcare, culture and publishing, or consulting—fields where experience pays off more with age—are a great match.",
};

/** 同 SHEN_SHA_PLAIN（键相同） */
export const SHEN_SHA_PLAIN_EN: Record<string, string> = {
  天乙贵人: "You tend to meet helpful people throughout life, with someone stepping in to lend a hand at key moments.",
  太极贵人: "You have a natural curiosity and intuition for philosophy, psychology, and traditional metaphysics.",
  文昌贵人: "You have a knack for studying and exams, and degrees or certifications can give you a real boost.",
  禄神: "You're well provided for in daily life and can build a steady living through your own abilities.",
  羊刃: "You're fiery, driven, and decisive in action, though it's worth watching out for impulsiveness and accidental injuries.",
  桃花: "You're likable and charming, and tend to attract romantic attention easily.",
  驿马: "Movement often runs through your work and life—business trips, moves, or changing cities can actually bring opportunities.",
  华盖: "You enjoy solitude and reflection and have a taste for art or philosophy, which can sometimes make you seem a bit detached from crowds.",
  将星: "You carry a natural leadership presence and often end up taking charge in a group.",
  红鸾: "You tend to have more opportunities for romance, marriage, and joyful relationship milestones.",
  天喜: "You have a likable nature, and happy occasions tend to come around often in your life.",
  孤辰: "You're quite independent and sometimes prefer your own company, so remember to express your feelings in relationships.",
  寡宿: "You may feel lonely from time to time, and marriage benefits from extra care and attention.",
  月德贵人: "You're kind-hearted, and trouble often turns into safety when it counts.",
  天德贵人: "You carry strong good fortune, and difficult moments often find a way to turn around.",
  魁罡: "You have a fierce, never-give-up streak that suits taking on big responsibilities, though softening your temper helps.",
};

/** 同 spousePlain(s, male) */
export function spousePlainEn(s: ShiShen, male: boolean): string {
  const map: Record<ShiShen, string> = {
    比肩: "Your partner is likely independent and strong-minded, and you relate as equals like good friends. Since you both have strong opinions, learning to meet halfway helps.",
    劫财: "Your partner tends to be strong-willed and fiercely loyal. You may butt heads in the relationship, so take care not to let money become a source of friction.",
    食神: "Your partner is likely gentle and knows how to enjoy life, making your time together easygoing and your home warm and pleasant.",
    伤官: "Your partner is bright with a distinct personality, though words can easily get sharp between you. Try not to say harsh things in the heat of an argument.",
    偏财: male
      ? "Your wife is likely generous, capable, and sociable, with an easy way of winning people over."
      : "Your partner is open-handed and loyal, with a good head for earning and managing money.",
    正财: male
      ? "Your wife is likely caring, family-minded, and dependable—a steady partner by your side."
      : "Your partner is hardworking, grounded, and devoted to family.",
    七杀: male
      ? "Your partner tends to be strong-willed and decisive, often taking the lead on household decisions."
      : "Your husband is decisive and capable, though a bit quick-tempered—mutual patience goes a long way.",
    正官: male
      ? "Your partner is dignified, well-mannered, and mindful of propriety."
      : "Your husband is upright, dependable, and responsible, with strong career drive.",
    偏印: "Your partner thinks along original lines and can seem a bit aloof. Share what's on your mind openly rather than leaving each other guessing.",
    正印: "Your partner is warm, thoughtful, and forgiving—someone who looks after you and has your back.",
  };
  return map[s];
}
