/** 格局、大运、流年、每日、人格画像的静态表英文版（geju / yun / yearFortune / daily / persona）。 */
import type { DailyAspect, FortuneAspect, FortuneLevel, ShiShen } from '../types';

/** 同 geju.ts 的 GEJU_TEXT（键相同） */
export const GEJU_TEXT_EN: Record<string, { description: string; plain: string; keywords: string[] }> = {
  正官格: {
    description:
      'Direct Officer commands the Month branch, indicating integrity, respect for order, and care for reputation. Favors Wealth stars to nourish and Resource stars to protect it; dislikes Hurting Officer clashing with Direct Officer or mixed Direct Officer and Seven Killings.',
    plain:
      'Your chart centers on order and responsibility: you are principled, reliable, and mindful of your reputation. You thrive in structured environments, such as established companies or public institutions, where steady advancement is rewarded.',
    keywords: ['Principled', 'Orderly', 'Reputable', 'Structured path'],
  },
  七杀格: {
    description:
      'Seven Killings commands the Month branch, indicating boldness and readiness to take on major responsibilities. Favors Eating God to control it or Resource stars to transform it, especially with a strong Day Master; dislikes Wealth stars fueling it when the Day Master is weak.',
    plain:
      'Your chart centers on pressure and challenge: the higher the stakes, the sharper your drive. Bold and willing to shoulder tough roles, you fit competitive arenas where turning pressure into momentum is your edge.',
    keywords: ['Bold', 'Resilient', 'Decisive', 'Competitive'],
  },
  正财格: {
    description:
      'Direct Wealth commands the Month branch, indicating diligence, thrift, practicality, and devotion to family. Favors a strong Day Master to hold wealth, Output to generate it, and Power stars to guard it; dislikes Peers competing for wealth.',
    plain:
      'Your chart centers on steady wealth-building: you are hardworking, practical, and good at managing daily life, growing your resources step by step through reliable income and careful management.',
    keywords: ['Practical', 'Thrifty', 'Family-minded', 'Steady wealth'],
  },
  偏财格: {
    description:
      'Indirect Wealth commands the Month branch, indicating generosity, social ease, and business acumen. Favors a strong Day Master and Output to generate wealth; dislikes Peers competing for it.',
    plain:
      'Your chart centers on opportunity and connection: you are openhanded, sociable, and quick to spot commercial openings, making you well suited to business, investing, or relationship-driven work.',
    keywords: ['Generous', 'Sociable', 'Business sense', 'Opportunity-driven'],
  },
  正印格: {
    description:
      'Direct Resource commands the Month branch, indicating kindness, love of learning, and support from elders or mentors. Favors Power stars to nourish Resource; dislikes Wealth stars undermining Resource.',
    plain:
      'Your chart centers on learning and support: you are thoughtful, eager to grow, and often backed by mentors or elders. You suit fields like education, research, and culture where experience compounds with age.',
    keywords: ['Scholarly', 'Kindhearted', 'Well-supported', 'Credential-focused'],
  },
  偏印格: {
    description:
      'Indirect Resource commands the Month branch, indicating keen intuition and a taste for specialized or unconventional fields. Favors Power stars to nourish it and Wealth stars to keep it in check; dislikes Indirect Resource overriding Eating God.',
    plain:
      'Your chart centers on original insight: you think differently and love digging deep into niche skills or specialized subjects. You thrive as a technical specialist, researcher, or independent expert in a focused lane.',
    keywords: ['Perceptive', 'Unconventional', 'Specialized', 'Niche mastery'],
  },
  食神格: {
    description:
      'Eating God commands the Month branch, indicating a gentle, optimistic nature, artistic talent, and enjoyment of life. Favors Wealth stars to channel its expression; dislikes Indirect Resource overriding Eating God.',
    plain:
      'Your chart centers on talent and enjoyment: you are easygoing, optimistic, and know how to savor life. Work built on craft, creativity, or hospitality suits you naturally.',
    keywords: ['Optimistic', 'Talented', 'Good taste', 'Easygoing'],
  },
  伤官格: {
    description:
      'Hurting Officer commands the Month branch, indicating sharp intellect, competitiveness, and standout talent. Favors Output generating Wealth stars or pairing with Resource stars; dislikes clashing with Direct Officer.',
    plain:
      'Your chart centers on talent and breakthroughs: you are sharp, full of ideas, and dislike rigid control. Roles in technology, creative work, or freelancing give your individuality room to shine.',
    keywords: ['Sharp', 'Creative', 'Independent', 'Expressive'],
  },
  建禄格: {
    description:
      "The Month branch is the Day Master's Prosperity position, showing a strong, self-reliant chart built on personal effort rather than inheritance. Favors Power stars, Wealth stars, or Output emerging on the stems to channel this strength.",
    plain:
      'Your chart centers on self-reliance: you build your path through your own grit and capability rather than leaning on family backing, and the harder you work, the further you go.',
    keywords: ['Self-reliant', 'Capable', 'Self-made', 'Driven'],
  },
  月刃格: {
    description:
      "The Month branch sits at the Yang Day Master's Peak (Goat Blade), showing formidable strength and a fierce temperament. Favors Seven Killings to temper it or Direct Officer to restrain it; dislikes unchecked Goat Blade energy.",
    plain:
      'Your chart centers on grit and momentum: strong-willed, decisive, and willing to take risks, you fit competitive, high-drive fields such as sales, sports, entrepreneurship, or uniformed service, as long as you watch out for impulsiveness.',
    keywords: ['Strong-willed', 'Driven', 'Decisive', 'Watch impulse'],
  },
  月劫格: {
    description:
      'The Month branch sits in strong Peer energy, making the Day Master assertive and competitive. Favors Power stars for discipline and Output to channel energy; dislikes Peers competing for Wealth stars.',
    plain:
      'Your chart centers on independence and competitive drive: you have strong opinions, hate losing, and draw both friends and rivals. You do best forging your own path and setting clear ground rules in any partnership.',
    keywords: ['Competitive', 'Independent', 'Well-connected', 'Clear rules'],
  },
  从财格: {
    description:
      'The Day Master is extremely weak and unrooted while Wealth stars dominate, yielding to the wealth current. Favors Wealth stars and Output; dislikes Peers and Resource stars.',
    plain:
      'Your own element is very gentle while Wealth energy dominates, forming a special Following-Wealth pattern: you do best going with the flow in business or finance, and backing the right platform can take you far.',
    keywords: ['Go with the flow', 'Business', 'Right platform', 'Wealth focus'],
  },
  从杀格: {
    description:
      'The Day Master is extremely weak and unrooted while Power stars dominate, yielding to authority and momentum. Favors Power stars and Wealth stars; dislikes Peers and Output opposing Power.',
    plain:
      'Your own element is very gentle while Power energy (structure and authority) dominates, forming a special Following-Power pattern: you thrive inside strong organizations and large platforms where you can rise with the tide.',
    keywords: ['Leverage momentum', 'Large platform', 'Disciplined', 'Authority'],
  },
  从儿格: {
    description:
      'The Day Master is extremely weak while Output dominates, yielding to creative expression. Favors Output and Wealth stars; dislikes Resource stars.',
    plain:
      'Your own element is very gentle while Output energy (talent and expression) dominates, forming a special Following-Output pattern: your skill and creativity are your greatest asset, so follow your craft wholeheartedly.',
    keywords: ['Talent', 'Expression', 'Creativity', 'Flow with craft'],
  },
};

/** 同 yun.ts 的 SHI_SHEN_THEME */
export const SHI_SHEN_THEME_EN: Record<ShiShen, { good: string; bad: string; neutral: string }> = {
  比肩: {
    good: 'strong support from peers, favorable for partnerships and teamwork, with growing confidence',
    bad: 'stiffer competition and potential disputes; be careful with partnerships and splitting finances',
    neutral: 'a stronger sense of independence, relying more on yourself with increased peer interaction',
  },
  劫财: {
    good: 'bold drive and expanding connections, making it easier to succeed through collective effort',
    bad: 'higher risk of financial loss; avoid lending, co-signing, and impulse spending, and expect relationship friction',
    neutral: 'busier social life and higher expenses; stay mindful of your budget',
  },
  食神: {
    good: 'room to showcase your talents, lighter spirits, greater enjoyment of life, and favorable energy for creative work',
    bad: 'a tendency toward comfort, slackening, or procrastination; watch your diet and health',
    neutral: 'a slower pace of life, with more focus on hobbies and quality of living',
  },
  伤官: {
    good: 'a surge of creativity and strong expression, favoring technical breakthroughs, independent ventures, and visibility',
    bad: 'higher risk of gossip, friction with superiors, or legal trouble; watch your words and tone',
    neutral: 'an active, shifting mind well suited to picking up new skills',
  },
  偏财: {
    good: 'broadening income channels, potential windfalls or investment openings, and strong popularity',
    bad: 'high speculative risk where money comes and goes quickly; steer clear of gambling-style bets',
    neutral: 'wide socializing and generous spending; keep a solid financial plan',
  },
  正财: {
    good: 'steady income growth, fair rewards for hard work, and favorable timing for property and family matters',
    bad: 'heavy pressure chasing money and financial strain; play defense rather than taking big risks',
    neutral: 'a practical focus on steady accumulation as daily life settles down',
  },
  七杀: {
    good: 'pressure turning into drive, bold leadership, and strong chances for promotion or authority',
    bad: 'heavy stress and difficult rivals; watch your health and safety, and think twice before acting',
    neutral: 'more challenges and change, calling for greater resilience under pressure',
  },
  正官: {
    good: 'rising standing and reputation, favorable for promotions, formal exams, and recognition',
    bad: 'tighter rules and heavy responsibilities that can leave you feeling boxed in or drained',
    neutral: 'following proper channels, with steady focus on reputation and order',
  },
  偏印: {
    good: 'sharp inspiration and insight, well suited to deep technical study, metaphysics, or niche fields',
    bad: 'overthinking, isolation, or skepticism, with plans prone to unexpected shifts',
    neutral: 'a preference for solitude and reflection, good for further study and inner work',
  },
  正印: {
    good: 'helpful mentors and supporters, favorable for study, certifications, and backing from elders',
    bad: 'over-reliance on others and low momentum, risking missed opportunities',
    neutral: 'focus on learning and inner cultivation, with a calm and steady rhythm',
  },
};

/** 同 yearFortune.ts 的 LEVEL_WORD */
export const LEVEL_WORD_EN: Record<FortuneLevel, string> = {
  大吉: 'smooth and rewarding, well suited to bold moves',
  吉: 'generally smooth and well suited to moving forward',
  平: 'mostly steady and best taken step by step',
  小凶: 'mildly challenging and best approached with steady caution',
  凶: 'demanding and better suited to holding steady than pushing ahead',
};

/** 同 yearFortune.ts 的 SS_THEME */
export const SS_THEME_EN: Record<ShiShen, { year: string; month: string; keywords: string[] }> = {
  比肩: {
    year: 'This year, peers and close circles play a bigger role: friends, coworkers, and partners shape your path, and you feel a stronger urge to rely on yourself.',
    month: 'Active peer interaction, well suited to teamwork',
    keywords: ['Peers', 'Teamwork', 'Independence'],
  },
  劫财: {
    year: 'This year brings more socializing, higher expenses, and stiffer competition; bold action can pay off, as long as you guard your budget.',
    month: 'Busy socializing and higher spending; watch your budget',
    keywords: ['Competition', 'Social life', 'Spending'],
  },
  食神: {
    year: 'This year feels more relaxed, and your talents are easier to notice; it is a good time to learn something new, nurture hobbies, and enjoy life.',
    month: 'Upbeat mood, great for creating and learning',
    keywords: ['Talent', 'Enjoyment', 'Good spirits'],
  },
  伤官: {
    year: 'This year sparks fresh ideas and a strong urge to speak up, favoring innovation and reinvention; just watch your tone with bosses and elders.',
    month: 'Full of fresh ideas; be tactful when speaking',
    keywords: ['Innovation', 'Expression', 'Change'],
  },
  偏财: {
    year: 'This year opens up more earning opportunities and useful contacts, great for side projects and partnerships; take profits in time if you invest.',
    month: 'Promising openings; a good time to discuss partnerships',
    keywords: ['Opportunity', 'Connections', 'Side income'],
  },
  正财: {
    year: 'This year revolves around finances and home: steady income makes it a good time to budget or invest in property, and partnered folks may handle more family matters.',
    month: 'Steady income, well suited to financial planning',
    keywords: ['Income', 'Finances', 'Family'],
  },
  七杀: {
    year: 'This year brings heavier pressure and bigger tests, along with a chance to prove yourself; handle it well and you can level up. Take good care of your health and safety.',
    month: 'High pressure, yet a real chance to stand out',
    keywords: ['Pressure', 'Challenge', 'Breakthrough'],
  },
  正官: {
    year: 'This year highlights rules, reputation, and status, bringing chances for promotion, certification, or recognition; playing by the book makes things go smoother.',
    month: 'Favorable for promotions, exams, and formal matters',
    keywords: ['Promotion', 'Reputation', 'Responsibility'],
  },
  偏印: {
    year: 'This year favors quiet study, deep focus, and original thinking; just avoid overthinking and moving too slowly, or you may miss good openings.',
    month: 'Good for deep study; think less and act more',
    keywords: ['Study', 'Deep focus', 'Solitude'],
  },
  正印: {
    year: 'This year makes it easier to receive support from mentors and elders, with calm energy well suited to studying, earning credentials, and recharging.',
    month: 'Supportive people around; great for studying and exams',
    keywords: ['Mentors', 'Learning', 'Peace of mind'],
  },
};

/** 同 yearFortune.ts 的 ASPECT_TEXT */
export const ASPECT_TEXT_EN: Record<FortuneAspect['key'], [string, string, string]> = {
  career: [
    'Work faces more friction this year; protect your core role and build your skills rather than rushing to switch jobs or expand.',
    "Work stays steady; follow your plan and use the time to prepare for next year's openings.",
    'Career momentum is strong; a great time to push for a promotion, lead key projects, or explore a new direction.',
  ],
  wealth: [
    'Finances are on the softer side; rein in spending, avoid lending money, and steer clear of high-risk bets.',
    'Finances stay steady with balanced income and expenses, well suited to long-term, conservative saving and investing.',
    'Wealth luck is bright, with openings in both main work and side ventures; moderate investing can work, as long as you know when to take profits.',
  ],
  love: [
    'Relationships are more prone to friction or misunderstandings; communicate patiently and show empathy, and if single, avoid rushing to settle down.',
    'Love stays calm and steady; spend quality time with your partner, or get out and socialize more if you are single.',
    'Romance luck shines: singles have good chances of meeting someone special, and couples grow closer and may even discuss marriage.',
  ],
  health: [
    'Take extra care of your health: cut back on late nights and heavy socializing, schedule regular checkups, and stay alert while traveling.',
    'Overall health stays steady; keep a regular routine and get moderate exercise.',
    'Energy is high, making this a great time to start a new workout routine or fitness goal.',
  ],
};

/** 同 daily.ts 的 DAILY_ASPECT_TEXT */
export const DAILY_ASPECT_TEXT_EN: Record<DailyAspect['key'], [string, string, string]> = {
  career: [
    'Work progress may hit snags; stick to your routine and put off major decisions.',
    'Work runs smoothly; simply follow your schedule.',
    'Work flows well; a great day to step up, chase opportunities, and advance key tasks.',
  ],
  wealth: [
    'Wealth luck is softer today; skip impulse purchases and high-risk investments.',
    'Finances stay steady with balanced inflow and outflow.',
    'Wealth luck is bright; keep an eye out for partnerships and investment openings.',
  ],
  love: [
    'Misunderstandings can flare up more easily today; lead with patience and listening.',
    'Relationships stay calm, ideal for relaxed everyday time together.',
    'Romance luck is strong; singles may meet someone appealing, and couples feel closer.',
  ],
  health: [
    'Make time to rest, and avoid staying up late or overworking yourself.',
    'Physical condition is steady; keep up a regular sleep and meal routine.',
    'Energy is high; a great day for a workout or active movement.',
  ],
};

/** 同 persona.ts 的 ARCHETYPE */
export const ARCHETYPE_EN: Record<
  ShiShen,
  { name: string; motto: string; strengths: string[]; growth: string[]; keywords: string[] }
> = {
  比肩: {
    name: 'The Independent Pioneer',
    motto: 'I walk my own road.',
    strengths: ['Self-reliant', 'Strong-willed', 'Loyal to friends'],
    growth: ['Accept support', 'Practice compromise'],
    keywords: ['Independent', 'Steadfast'],
  },
  劫财: {
    name: 'The Bold Go-Getter',
    motto: 'Act on the spark, adjust along the way.',
    strengths: ['Fast to act', 'Fearless drive', 'Wide network'],
    growth: ['Rein in spending', 'Think before leaping'],
    keywords: ['Action', 'Boldness'],
  },
  食神: {
    name: 'The Everyday Aesthete',
    motto: 'Turning daily life into poetry is a talent in itself.',
    strengths: ['Calm optimism', 'Refined taste', 'Creative gifts'],
    growth: ['Build urgency', 'Procrastinate less'],
    keywords: ['Optimistic', 'Aesthetic'],
  },
  伤官: {
    name: 'The Creative Disruptor',
    motto: 'Rules are meant to be rewritten.',
    strengths: ['Original thinking', 'Vivid expression', 'Standout talent'],
    growth: ['Soften your edge', "Mind others' feelings"],
    keywords: ['Creative', 'Unconventional'],
  },
  偏财: {
    name: 'The Opportunity Hunter',
    motto: 'When opportunity knocks, I am already there.',
    strengths: ['Sharp instincts', 'Generous spirit', 'Natural connector'],
    growth: ['Manage risk', 'Focus long-term'],
    keywords: ['Astute', 'Generous'],
  },
  正财: {
    name: 'The Steady Builder',
    motto: 'Slow is fine; steady is what gets you there fast.',
    strengths: ['Practical and reliable', 'Smart with money', 'Strong sense of duty'],
    growth: ['Take measured risks', 'Allow yourself to unwind'],
    keywords: ['Practical', 'Steady'],
  },
  七杀: {
    name: 'The Fearless Challenger',
    motto: 'The higher the pressure, the clearer I think.',
    strengths: ['Bold leadership', 'Thrives under pressure', 'Decisive judgment'],
    growth: ['Manage your temper', 'Allow vulnerability'],
    keywords: ['Courage', 'Ownership'],
  },
  正官: {
    name: 'The Guardian of Order',
    motto: 'Those who honor the rules go the farthest.',
    strengths: ['Disciplined and reliable', 'Deep responsibility', 'Graceful conduct'],
    growth: ['Think outside the box', 'Embrace imperfection'],
    keywords: ['Disciplined', 'Upright'],
  },
  偏印: {
    name: 'The Intuitive Explorer',
    motto: 'My curiosity will always outgrow the answers.',
    strengths: ['Deep intuition', 'Original mind', 'Focused researcher'],
    growth: ['Connect more with people', 'Turn ideas into action'],
    keywords: ['Inspired', 'Distinctive'],
  },
  正印: {
    name: 'The Gentle Mentor',
    motto: 'Brightening those around me with quiet strength.',
    strengths: ['Kind and generous', 'Eager to learn', 'Deeply tolerant'],
    growth: ['Take more initiative', 'Rely less on others'],
    keywords: ['Warmhearted', 'Scholarly'],
  },
};
