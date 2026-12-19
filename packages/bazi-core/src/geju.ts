/**
 * 格局：以月令为主，按《子平真诠》的取格思路做简化判断。
 *  1. 日主从强/从弱 → 专旺格 / 从格；
 *  2. 月令为日主禄地 → 建禄格；为阳干帝旺 → 月刃格（阴干帝旺称月劫格）；
 *  3. 否则看月令藏干哪个透出天干（本气优先），取其十神为格；都不透取本气。
 * 然后按"喜忌"判断成格质量。结果仅作参考，复杂格局以人工判断为准。
 */
import type { BaziChart, GeJu, ShiShen, TianGan, WuXing } from './types';
import { L } from './lang';
import { GEJU_TEXT_EN } from './en/fortune';
import { GAN_EN, SHI_SHEN_EN, WUXING_EN as W, ZHI_EN, listEn } from './en/terms';

const LU: Record<TianGan, string> = { 甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' };
/** 帝旺：阳干为羊刃 */
const DI_WANG: Record<TianGan, string> = { 甲: '卯', 乙: '寅', 丙: '午', 丁: '巳', 戊: '午', 己: '巳', 庚: '酉', 辛: '申', 壬: '子', 癸: '亥' };
const YANG_GANS: TianGan[] = ['甲', '丙', '戊', '庚', '壬'];

const ZHUAN_WANG: Record<WuXing, string> = { 木: '曲直格', 火: '炎上格', 土: '稼穑格', 金: '从革格', 水: '润下格' };

interface GeJuText {
  description: string;
  plain: string;
  keywords: string[];
}

export const GEJU_TEXT: Record<string, GeJuText> = {
  正官格: {
    description: '月令正官当权，主为人端方守正、重名誉。喜财星生官、印星护官，忌伤官见官、官杀混杂。',
    plain: '你的命局以"规则和责任"为主线：做人正派、守规矩、看重名声，适合在制度清晰的环境里（单位、大公司、体制内）一步步往上走。',
    keywords: ['正派', '守规矩', '重名誉', '宜体制'],
  },
  七杀格: {
    description: '月令七杀当权，主魄力过人、敢于任事。喜食神制杀、印星化杀，身强为贵；忌财星滋杀而身弱。',
    plain: '你的命局以"压力和挑战"为主线：越有压力越能激发斗志，敢拼敢闯、有魄力，适合竞争激烈、需要担当的岗位，关键是把压力变成动力。',
    keywords: ['魄力', '抗压', '敢担当', '宜竞争'],
  },
  正财格: {
    description: '月令正财当权，主勤俭务实、重视家庭。喜身强任财、食伤生财、官星护财，忌比劫夺财。',
    plain: '你的命局以"踏实赚钱"为主线：勤快务实、会过日子，靠稳定的收入和经营一点点积累财富。',
    keywords: ['务实', '勤俭', '顾家', '稳中求财'],
  },
  偏财格: {
    description: '月令偏财当权，主慷慨豪爽、善于交际与经营。喜身强、食伤生财，忌比劫争财。',
    plain: '你的命局以"机会和交际"为主线：大方、会交朋友、对商机很敏感，适合做生意、投资或靠人脉吃饭的工作。',
    keywords: ['豪爽', '善交际', '商业嗅觉', '机会多'],
  },
  正印格: {
    description: '月令正印当权，主仁厚好学、得长辈庇荫。喜官杀生印，忌财星坏印。',
    plain: '你的命局以"学习和庇护"为主线：爱学习、有涵养，容易得到长辈和贵人照顾，适合教育、研究、文化这类越老越吃香的行业。',
    keywords: ['好学', '仁厚', '贵人多', '重学历'],
  },
  偏印格: {
    description: '月令偏印当权，主悟性独特、喜钻研偏门学问。喜官杀生印、财星制枭，忌枭神夺食。',
    plain: '你的命局以"独特的悟性"为主线：想法与众不同，对冷门技术、专业领域有钻研精神，适合做专家、技术、研究或走小众赛道。',
    keywords: ['悟性高', '独特', '专精', '冷门技艺'],
  },
  食神格: {
    description: '月令食神当权，主温和乐观、才艺出众、有口福。喜财星泄秀，忌偏印夺食。',
    plain: '你的命局以"才华和享受"为主线：乐观随和、有才艺、会生活，适合靠手艺、创意、服务吃饭。',
    keywords: ['乐观', '才艺', '会生活', '口福'],
  },
  伤官格: {
    description: '月令伤官当权，主聪明好胜、才华横溢。喜伤官生财、伤官配印，忌伤官见官。',
    plain: '你的命局以"才华和突破"为主线：聪明、点子多、不爱被管，适合技术、创作、自由职业这类能发挥个性的工作。',
    keywords: ['聪明', '创意', '不服管', '才华外露'],
  },
  建禄格: {
    description: '月令为日主禄地，身旺自立，不靠祖荫。喜官杀、财星、食伤透出以为用。',
    plain: '你的命局以"自立自强"为主线：一切靠自己打拼，独立能干，不靠家里，越努力越有成就。',
    keywords: ['自立', '能干', '白手起家', '靠自己'],
  },
  月刃格: {
    description: '月令为阳干帝旺（羊刃），身旺性刚。喜七杀制刃、官星约束，忌刃旺无制。',
    plain: '你的命局以"刚强和冲劲"为主线：个性强、行动快、敢冒险，适合竞争强、需要魄力的行业（如军警、体育、销售、创业），但要防冲动。',
    keywords: ['刚强', '冲劲', '果断', '防冲动'],
  },
  月劫格: {
    description: '月令为日主比劫旺地，身旺好胜。喜官杀约束、食伤泄秀，忌比劫争财。',
    plain: '你的命局以"独立和好胜"为主线：主意大、不服输，朋友多、竞争也多，适合靠自己打拼，和人合作时要把规矩说清楚。',
    keywords: ['好胜', '独立', '朋友多', '宜立规矩'],
  },
  从财格: {
    description: '日主极弱无根，财星当权，弃命从财。喜财、食伤，忌比劫、印星。',
    plain: '你自身力量很弱、"财"的力量很强，属于"从财"的特殊格局：适合顺着形势做与钱、商业相关的事，跟对平台反而大有作为。',
    keywords: ['顺势', '商业', '借平台', '财运'],
  },
  从杀格: {
    description: '日主极弱无根，官杀当权，弃命从杀。喜官杀、财星，忌比劫、食伤制杀。',
    plain: '你自身力量很弱、"官杀"（规则与权力）的力量很强，属于"从杀"的特殊格局：适合在大组织、强势平台里发展，借势而上。',
    keywords: ['借势', '大平台', '服从规则', '权力'],
  },
  从儿格: {
    description: '日主极弱，食伤当权，弃命从儿。喜食伤、财星，忌印星。',
    plain: '你自身力量很弱、"食伤"（才华与表达）的力量很强，属于"从儿"的特殊格局：才华就是你的饭碗，顺着才华发展最好。',
    keywords: ['才华', '表达', '创作', '顺势'],
  },
};

/** 按当前语言取格局说明 */
const gejuText = (name: string): GeJuText => L(GEJU_TEXT, GEJU_TEXT_EN)[name];

function zhuanWangText(name: string, wx: WuXing): GeJuText {
  return L<GeJuText>({
    description: `日主极旺，${wx}气专一，成${name}（专旺格）。喜${wx}及生扶${wx}之神，忌克泄过重。`,
    plain: `你的命局「${wx}」的力量特别集中，属于"专旺"的特殊格局：顺着这股力量发挥长处最好，不必硬去补短板。`,
    keywords: ['专旺', `${wx}气集中`, '顺势发挥', '个性鲜明'],
  }, {
    description: `The Day Master is extremely strong and purely ${W[wx]}, forming a dominant-element structure. ${W[wx]} and whatever supports it are favorable; heavy control or draining is not.`,
    plain: `Your chart's ${W[wx]} energy is unusually concentrated, a special "dominant element" pattern: you do best by playing to that strength rather than forcing yourself to fix every weakness.`,
    keywords: ['Dominant element', `Concentrated ${W[wx]}`, 'Go with the flow', 'Strong personality'],
  });
}

const SS_GEJU: Record<ShiShen, string> = {
  正官: '正官格', 七杀: '七杀格', 正财: '正财格', 偏财: '偏财格', 正印: '正印格',
  偏印: '偏印格', 食神: '食神格', 伤官: '伤官格', 比肩: '建禄格', 劫财: '月劫格',
};

const PILLAR_NAME = ['年', '月', '日', '时'];
const PILLAR_NAME_EN = ['year', 'month', 'day', 'hour'];

/** 天干透出的十神（不含日干），附位置 */
function exposedShiShen(chart: BaziChart): { ss: ShiShen; gan: TianGan; pos: string }[] {
  return chart.pillars
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.ganShiShen !== '日主')
    .map(({ p, i }) => ({ ss: p.ganShiShen as ShiShen, gan: p.gan, pos: L(PILLAR_NAME, PILLAR_NAME_EN)[i] }));
}

export function computeGeJu(chart: BaziChart): GeJu {
  const dm = chart.dayMaster.gan;
  const month = chart.pillars[1];
  const exposed = exposedShiShen(chart);
  const has = (...ss: ShiShen[]) => exposed.some((e) => ss.includes(e.ss));
  const level = chart.strength.level;

  // 1. 从格 / 专旺格
  if (level === '从强') {
    const name = ZHUAN_WANG[chart.dayMaster.wuXing];
    const t = zhuanWangText(name, chart.dayMaster.wuXing);
    return {
      name,
      kind: '专旺格',
      basis: L(
        `日主${dm}${chart.dayMaster.wuXing}极旺，比劫印星满局，${chart.dayMaster.wuXing}气专一`,
        `The Day Master ${GAN_EN[dm]} ${W[chart.dayMaster.wuXing]} is extremely strong; Peers and Resource stars fill the chart with pure ${W[chart.dayMaster.wuXing]}`,
      ),
      ...t,
      quality: '成格',
      qualityNote: L(
        '命局一气专旺，顺其旺势为吉，行运逆其旺势时宜谨慎。',
        'The chart is dominated by a single element: going with that strength is favorable, so be careful in luck periods that run against it.',
      ),
    };
  }
  if (level === '从弱') {
    const g = { 财: 0, 官杀: 0, 食伤: 0 };
    for (const p of chart.pillars) {
      const list: ShiShen[] = [...(p.ganShiShen === '日主' ? [] : [p.ganShiShen as ShiShen]), p.hiddenGans[0].shiShen];
      for (const s of list) {
        if (s === '正财' || s === '偏财') g.财 += 1;
        if (s === '正官' || s === '七杀') g.官杀 += 1;
        if (s === '食神' || s === '伤官') g.食伤 += 1;
      }
    }
    const top = (Object.keys(g) as (keyof typeof g)[]).sort((a, b) => g[b] - g[a])[0];
    const name = top === '财' ? '从财格' : top === '官杀' ? '从杀格' : '从儿格';
    return {
      name,
      kind: '从格',
      basis: L(
        `日主${dm}极弱无根，${top === '财' ? '财星' : top === '官杀' ? '官杀' : '食伤'}之势最盛`,
        `The Day Master ${GAN_EN[dm]} is extremely weak and unrooted, and ${top === '财' ? 'Wealth stars' : top === '官杀' ? 'Power stars' : 'Output'} dominate`,
      ),
      ...gejuText(name),
      quality: '成格',
      qualityNote: L(
        '弃命从势，顺势而为为吉；行运遇到生扶日主的比劫、印星时，反而容易起波折。',
        'The chart follows the dominant force, so going with the flow is favorable; luck periods of Peers or Resource stars that prop up the Day Master can actually bring setbacks.',
      ),
    };
  }

  // 2. 建禄 / 月刃
  if (LU[dm] === month.zhi) {
    const useful = has('正官', '七杀', '正财', '偏财', '食神', '伤官');
    return {
      name: '建禄格',
      kind: '建禄月刃',
      basis: L(`月令${month.zhi}为日主${dm}的禄地`, `The month branch ${ZHI_EN[month.zhi]} is the Prosperity position of the Day Master ${GAN_EN[dm]}`),
      ...gejuText('建禄格'),
      quality: useful ? '成格' : '有瑕疵',
      qualityNote: useful
        ? L(
            '天干透出官杀、财星或食伤，能把旺盛的自身力量用出去，格局有用。',
            'Power stars, Wealth stars or Output show in the stems, so your abundant energy has an outlet and the structure works well.',
          )
        : L(
            '天干缺少官杀、财星、食伤来"用"这股力量，宜靠后天找到明确目标和舞台。',
            'The stems lack Power stars, Wealth stars or Output to put this energy to use, so find a clear goal and a stage for yourself.',
          ),
    };
  }
  if (DI_WANG[dm] === month.zhi) {
    const isYang = YANG_GANS.includes(dm);
    const name = isYang ? '月刃格' : '月劫格';
    const controlled = has('七杀', '正官');
    return {
      name,
      kind: '建禄月刃',
      basis: L(
        `月令${month.zhi}为日主${dm}的帝旺之地${isYang ? '（羊刃）' : ''}`,
        `The month branch ${ZHI_EN[month.zhi]} is the Peak position of the Day Master ${GAN_EN[dm]}${isYang ? ' (Goat Blade)' : ''}`,
      ),
      ...gejuText(name),
      quality: controlled ? '成格' : has('食神', '伤官') ? '有瑕疵' : '破格',
      qualityNote: controlled
        ? L('天干有官杀约束刚旺之气，刚柔相济，格局清贵。', 'Power stars in the stems rein in the fierce energy, balancing firmness with restraint: a refined structure.')
        : has('食神', '伤官')
          ? L(
              '没有官杀约束，好在有食伤把力量泄出去，宜把冲劲用在才华和事业上。',
              'There are no Power stars to rein it in, but Output channels the energy; put your drive into your talents and career.',
            )
          : L(
              '刚旺之气缺少约束，个性容易过刚，需要规则、目标和良师益友来引导。',
              'The fierce energy lacks restraint and can make you too rigid; rules, goals and good mentors help guide it.',
            ),
    };
  }

  // 3. 月令藏干透出取格
  const hidden = month.hiddenGans;
  const exposedGans = new Set(exposed.map((e) => e.gan));
  let pick = hidden.find((h, i) => i === 0 && exposedGans.has(h.gan));
  pick = pick ?? hidden.find((h) => exposedGans.has(h.gan) && h.shiShen !== '比肩' && h.shiShen !== '劫财');
  pick = pick ?? hidden[0];
  let ss = pick.shiShen;
  // 本气为比劫且无他神可取时按建禄 / 月劫论
  if ((ss === '比肩' || ss === '劫财') && hidden.length > 1) {
    const alt = hidden.slice(1).find((h) => exposedGans.has(h.gan));
    if (alt) {
      pick = alt;
      ss = alt.shiShen;
    }
  }
  const name = SS_GEJU[ss];
  const exposedAt = exposed.find((e) => e.gan === pick.gan);
  const basis = L(
    `月令${month.zhi}，藏${hidden.map((h) => h.gan).join('、')}；` +
      (exposedAt ? `${pick.gan}${pick.wuXing}透出${exposedAt.pos}干，取${ss}为格` : `藏干均未透出，取本气${pick.gan}${pick.wuXing}（${ss}）为格`),
    `The month branch ${ZHI_EN[month.zhi]} hides ${listEn(hidden.map((h) => GAN_EN[h.gan]))}; ` +
      (exposedAt
        ? `${GAN_EN[pick.gan]} ${W[pick.wuXing]} shows in the ${exposedAt.pos} stem, so the structure is ${SHI_SHEN_EN[ss]}`
        : `none of them show in the stems, so the main qi ${GAN_EN[pick.gan]} ${W[pick.wuXing]} (${SHI_SHEN_EN[ss]}) sets the structure`),
  );

  const { quality, qualityNote } = judgeQuality(ss, has, chart);
  return {
    name,
    kind: ss === '比肩' || ss === '劫财' ? '建禄月刃' : '正格',
    basis,
    ...gejuText(name),
    quality,
    qualityNote,
  };
}

function judgeQuality(
  ss: ShiShen,
  has: (...ss: ShiShen[]) => boolean,
  chart: BaziChart,
): { quality: GeJu['quality']; qualityNote: string } {
  const weak = ['身弱', '偏弱'].includes(chart.strength.level);
  switch (ss) {
    case '正官':
      if (has('伤官')) return { quality: '破格', qualityNote: L('天干见伤官，"伤官见官"，容易和上级、规则起冲突，说话做事要留余地。', 'Hurting Officer shows in the stems ("Hurting Officer meets Officer"), so clashes with bosses and rules come easily; leave yourself room in what you say and do.') };
      if (has('七杀')) return { quality: '有瑕疵', qualityNote: L('官杀同时透出（官杀混杂），压力来源多、选择也多，宜专注一条路。', 'Both Officer and Seven Killings show (mixed Power stars): many sources of pressure and many options, so focus on one path.') };
      if (has('正财', '偏财', '正印', '偏印')) return { quality: '成格', qualityNote: L('官星有财来生、有印来护，格局清纯，利于稳步晋升。', 'The Officer is fed by Wealth and protected by Resource: a clean structure that favors steady promotion.') };
      return { quality: '有瑕疵', qualityNote: L('官星孤立，缺少财、印辅助，宜靠资历和人脉慢慢积累。', 'The Officer stands alone without Wealth or Resource support; build up gradually through experience and connections.') };
    case '七杀':
      if (has('食神')) return { quality: '成格', qualityNote: L('有食神制杀，能把压力化成本事，越挑战越出成绩。', 'Eating God controls Seven Killings, turning pressure into ability: the bigger the challenge, the better you perform.') };
      if (has('正印', '偏印')) return { quality: '成格', qualityNote: L('有印星化杀，压力能转化为学识和地位，常得贵人提携。', 'Resource transforms Seven Killings, turning pressure into knowledge and status, often with help from mentors.') };
      if (has('正财', '偏财') && weak) return { quality: '破格', qualityNote: L('财星生杀而自身偏弱，压力偏大，宜量力而行、先求稳。', 'Wealth feeds Seven Killings while you are on the weak side, so pressure runs high; know your limits and aim for stability first.') };
      return { quality: '有瑕疵', qualityNote: L('七杀无制无化，压力大、变化多，需要找到化解压力的方法和贵人。', 'Seven Killings is neither controlled nor transformed: lots of pressure and change, so find ways to relieve it and people who can help.') };
    case '正财':
    case '偏财':
      if (has('比肩', '劫财') && !has('正官', '七杀')) return { quality: '破格', qualityNote: L('比劫透出争财，又无官杀约束，合伙求财、借钱担保都要格外小心。', 'Peers show in the stems competing for Wealth with no Power stars to restrain them; be extra careful with partnerships, lending and guarantees.') };
      if (weak) return { quality: '有瑕疵', qualityNote: L('财多而自身偏弱（财多身弱），机会多但要量力而行，借助团队和平台求财。', 'Much Wealth with a weaker self ("much wealth, weak self"): plenty of opportunities, but know your limits and earn through teams and platforms.') };
      return { quality: '成格', qualityNote: L('自身有力能担财，财星得用，赚钱和守财都有能力。', 'You are strong enough to carry Wealth and put it to use, able both to earn and to keep money.') };
    case '正印':
    case '偏印':
      if (ss === '偏印' && has('食神')) return { quality: '有瑕疵', qualityNote: L('偏印与食神同现（枭神夺食），想法多但执行容易打折扣，宜专注一事。', 'Indirect Resource appears with Eating God ("the owl steals the food"): many ideas but weaker follow-through, so focus on one thing.') };
      if (has('正财', '偏财') && !has('正官', '七杀')) return { quality: '破格', qualityNote: L('财星透出破印（贪财坏印），容易为了钱放弃学业或原则，宜先立身再求财。', 'Wealth shows and breaks Resource ("greed spoils learning"): you may give up study or principles for money, so establish yourself first and then pursue wealth.') };
      if (has('正官', '七杀')) return { quality: '成格', qualityNote: L('官杀生印，学识与地位相互成就，利于考试、晋升。', 'Power stars feed Resource, so learning and status reinforce each other: good for exams and promotion.') };
      return { quality: '成格', qualityNote: L('印星清纯，好学有涵养，宜走专业积累的路线。', 'A clean Resource structure: studious and cultured, suited to a path of building professional expertise.') };
    case '食神':
      if (has('偏印') && !has('正财', '偏财')) return { quality: '破格', qualityNote: L('偏印透出夺食，才华和福气容易被打断，宜找到稳定的方向坚持下去。', 'Indirect Resource shows and "steals the food", so talent and good fortune can be interrupted; find a steady direction and stick with it.') };
      if (has('偏印')) return { quality: '有瑕疵', qualityNote: L('偏印夺食，好在有财星化解，才华仍能变现。', 'Indirect Resource "steals the food", but Wealth stars resolve it, so your talent can still pay off.') };
      if (has('正财', '偏财')) return { quality: '成格', qualityNote: L('食神生财，才华能直接变成收入，福气与财气兼得。', 'Eating God produces Wealth: talent turns directly into income, bringing both contentment and money.') };
      return { quality: '成格', qualityNote: L('食神清纯，心态好、才艺佳，宜把爱好发展成事业。', 'A clean Eating God: a good attitude and real talent; consider turning a hobby into a career.') };
    case '伤官':
      if (has('正官')) return { quality: '破格', qualityNote: L('伤官见官，才华外露却容易得罪人，宜选择自由度高、凭结果说话的环境。', 'Hurting Officer meets Officer: obvious talent that can rub people the wrong way, so choose environments with freedom where results speak.') };
      if (has('正财', '偏财')) return { quality: '成格', qualityNote: L('伤官生财，才华能变现，适合技术、创意、经营。', 'Hurting Officer produces Wealth: talent that pays, suited to technical, creative or business work.') };
      if (has('正印', '偏印')) return { quality: '成格', qualityNote: L('伤官配印，才华有学识约束，利于学术、专业领域出成绩。', 'Hurting Officer paired with Resource: talent guided by learning, good for achievement in academic or professional fields.') };
      return { quality: '有瑕疵', qualityNote: L('伤官无财无印，才华多但方向不定，宜早定目标、深耕一个领域。', 'Hurting Officer without Wealth or Resource: plenty of talent but no fixed direction, so set goals early and go deep in one field.') };
    default: {
      const useful = has('正官', '七杀', '正财', '偏财', '食神', '伤官');
      return useful
        ? { quality: '成格', qualityNote: L('天干透出官杀、财星或食伤，旺盛的自身力量有处可用。', 'Power stars, Wealth stars or Output show in the stems, so your abundant energy has somewhere to go.') }
        : { quality: '有瑕疵', qualityNote: L('自身力量旺而缺少可用之神，宜靠后天找到明确目标和舞台。', 'Your energy is strong but has little to use it on; find a clear goal and a stage for yourself.') };
    }
  }
}
