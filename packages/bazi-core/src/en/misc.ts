/** 太岁、合盘、模糊生辰、择吉日的静态表英文版（taiSui / compare / birthRange / calendar）。 */
import type { RelationType, ShiShen, TaiSuiRelation } from '../types';

/** 同 taiSui.ts 的 TAI_SUI_TEXT */
export const TAI_SUI_TEXT_EN: Record<TaiSuiRelation, string> = {
  值太岁:
    "Your Zodiac Year — traditionally a year under Tai Sui's direct watch, bringing more shifts and pressure. Favor steady steps over bold risks, think big decisions through, and listen to trusted advice; wearing a touch of red for good luck is a classic custom.",
  冲太岁:
    'Clashing Tai Sui brings the biggest changes of the year — work, housing, or relationships may shift. Rather than reacting on the fly, plan ahead and initiate positive change yourself, and take extra care when traveling.',
  刑太岁:
    'Punishing Tai Sui tends to stir up disputes, gossip, or minor snags. Leave room for grace in what you say and do, and read contracts and paperwork twice before signing.',
  害太岁:
    'Harming Tai Sui can bring office politics or friction with others. Focus on your work, steer clear of rumors, and keep written records for anything important.',
  破太岁:
    "Breaking Tai Sui is milder — you may run into small unexpected expenses or disrupted plans. Stick to a budget and don't let minor hiccups weigh on you.",
};

/** 同 compare.ts 的 TYPE_LABEL（小写名词，如 'friends'） */
export const TYPE_LABEL_EN: Record<RelationType, string> = {
  friend: 'friends',
  partner: 'business partners',
  parentChild: 'parent and child',
  colleague: 'colleagues',
};

/** 同 compare.ts 的 ADVICE（每类 3 条） */
export const ADVICE_EN: Record<RelationType, string[]> = {
  friend: [
    'Spend time doing things you both enjoy — strong friendships grow through shared experiences.',
    'When you disagree, stick to the issue at hand and avoid bringing up the past.',
    'If money or business gets involved, keep the terms clear even among close friends.',
  ],
  partner: [
    'Put capital contributions, roles, profit sharing, decision rights, and exit terms in writing before you start.',
    'Divide responsibilities by strength — for instance, one leading external deals and the other managing operations.',
    "Review the books regularly and communicate early so small issues don't snowball.",
  ],
  parentChild: [
    "Encourage more and compare less — a child's talents often show up in what they genuinely enjoy.",
    'Clear rules backed by calm reasoning work far better than bare commands.',
    'Set aside dedicated one-on-one time and let your child finish what they want to say.',
  ],
  colleague: [
    'Clarify roles and boundaries upfront so both credit and responsibility are clear.',
    'Put important decisions in writing (emails or docs) to prevent misunderstandings.',
    "Focus on each other's strengths — complementary teamwork pays off more than rivalry.",
  ],
};

/** 同 birthRange.ts 的 HOUR_SHISHEN_PLAIN（以 "Hour pillar with …:" 开头） */
export const HOUR_SHISHEN_PLAIN_EN: Record<ShiShen, string> = {
  比肩: 'Hour pillar with Companion: deeply independent and proud, preferring to rely on yourself; your bond with children feels like friendship, and you stay active well into later life.',
  劫财: 'Hour pillar with Rob Wealth: competitive, loyal, and generous with money; in later years, guard your savings carefully and avoid co-signing loans lightly.',
  食神: 'Hour pillar with Eating God: gentle in temperament, appreciative of good food, and able to savor life; warm ties with children and a relaxed, comfortable later life.',
  伤官: 'Hour pillar with Hurting Officer: quick-witted, full of ideas, and sharp with words; children tend to be strong-willed and talented, and your mind stays busy in later years.',
  偏财: 'Hour pillar with Indirect Wealth: generous, well-liked, and sharp in business; later life often brings windfalls or side income, and children tend to be capable.',
  正财: 'Hour pillar with Direct Wealth: grounded, family-oriented, and careful with money; steady savings and a secure, comfortable later life.',
  七杀: 'Hour pillar with Seven Killings: driven, decisive, and unwilling to back down, often carrying pressure; children can achieve much, though raising them takes extra patience.',
  正官: 'Hour pillar with Direct Officer: principled, conscientious, and mindful of reputation; dutiful children who make you proud, and respect in your later years.',
  偏印: 'Hour pillar with Indirect Resource: observant, private, and original in your thinking; later life favors peace and quiet, well suited to exploring personal interests.',
  正印: 'Hour pillar with Direct Resource: kind-hearted and well supported by elders; a blessed later life with caring children and steady support around you.',
};

/** 同 birthRange.ts 的 FOLK（3 组，顺序相同；zhis 不用翻） */
export const FOLK_EN: { hints: string[]; short: string }[] = [
  {
    hints: [
      'Hair whorl is usually centered on the crown',
      'Tends to sleep on the back',
      'Often the eldest child in the family',
    ],
    short: 'Crown centered · Sleeps on back · Eldest',
  },
  {
    hints: [
      'Hair whorl is usually off to one side',
      'Tends to sleep on the side',
      'Often a middle child in the family',
    ],
    short: 'Crown off-center · Sleeps on side · Middle child',
  },
  {
    hints: [
      'Often has two hair whorls or an indistinct whorl',
      'Tends to sleep on the stomach',
      'Often the youngest child in the family',
    ],
    short: 'Double whorl · Sleeps on stomach · Youngest',
  },
];

/** calendar.ts 的 LUCKY_EVENTS：键为 key，label / desc 英文 */
export const LUCKY_EVENTS_EN: Record<string, { label: string; desc: string }> = {
  marriage: { label: 'Wedding', desc: 'Registering marriage, wedding ceremony' },
  engagement: { label: 'Engagement', desc: 'Getting engaged, proposing, meeting the family' },
  moving: { label: 'Moving house', desc: 'Moving to a new home, settling in' },
  business: { label: 'Grand opening', desc: 'Opening a shop, launching a business' },
  contract: { label: 'Contracts & deals', desc: 'Signing contracts, buying or selling, closing deals' },
  travel: { label: 'Travel', desc: 'Vacations, business trips, long journeys' },
  renovation: { label: 'Renovation', desc: 'Remodeling, starting construction, breaking ground' },
  bed: { label: 'Setting up a bed', desc: 'Buying a new bed, placing the bed' },
  medical: {
    label: 'Medical care',
    desc: 'Doctor visits, surgery (for reference only; always follow medical advice)',
  },
  prayer: { label: 'Prayers & rites', desc: 'Praying for blessings, ancestral rites, worship' },
};

/** calendar.ts 的 ZHI_XING：键相同，desc 英文（如 '建日：…' → 'Establish day: …'） */
export const ZHI_XING_EN: Record<string, string> = {
  建: 'Establish day: fresh beginnings; good for travel and job hunting',
  除: 'Remove day: clear out the old and welcome the new',
  满: 'Full day: abundance and completion',
  平: 'Balance day: ordinary and steady',
  定: 'Stable day: settled energy; good for weddings and contracts',
  执: 'Hold day: steady follow-through; good for contracts and construction',
  破: 'Break day: avoid major undertakings',
  危: 'Danger day: proceed with extra caution',
  成: 'Success day: things come together easily',
  收: 'Receive day: harvest energy; good for income and moving in',
  开: 'Open day: clear pathways; good for grand openings and travel',
  闭: 'Close day: quiet restraint; best to keep a low profile',
};
