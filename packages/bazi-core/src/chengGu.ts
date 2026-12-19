/**
 * 袁天罡称骨：农历出生年（干支）、月、日、时辰各有一个"重量"，相加得总重（2 两 1 钱 – 7 两 1 钱），
 * 再查对应的称骨歌。属于民俗趣味算法，不看八字全局。
 * 重量表已与公开资料核对（k366 称骨表）。
 */
import { Solar } from 'lunar-typescript';
import type { BaziChart, ChengGuResult, Luck } from './types';
import { L, isEn } from './lang';
import { SONGS_EN } from './en/lot';
import { LUNAR_MONTH_EN, ZHI_EN, ganZhiEn, ordinal } from './en/terms';

/** 单位：钱 */
const YEAR_WEIGHT: Record<string, number> = {
  甲子: 12, 乙丑: 9, 丙寅: 6, 丁卯: 7, 戊辰: 12, 己巳: 5, 庚午: 9, 辛未: 8, 壬申: 7, 癸酉: 8,
  甲戌: 15, 乙亥: 9, 丙子: 16, 丁丑: 8, 戊寅: 8, 己卯: 19, 庚辰: 12, 辛巳: 6, 壬午: 8, 癸未: 7,
  甲申: 5, 乙酉: 15, 丙戌: 6, 丁亥: 16, 戊子: 15, 己丑: 7, 庚寅: 9, 辛卯: 12, 壬辰: 10, 癸巳: 7,
  甲午: 15, 乙未: 6, 丙申: 5, 丁酉: 14, 戊戌: 14, 己亥: 9, 庚子: 7, 辛丑: 7, 壬寅: 9, 癸卯: 12,
  甲辰: 8, 乙巳: 7, 丙午: 13, 丁未: 5, 戊申: 14, 己酉: 5, 庚戌: 9, 辛亥: 17, 壬子: 5, 癸丑: 7,
  甲寅: 12, 乙卯: 8, 丙辰: 8, 丁巳: 6, 戊午: 19, 己未: 6, 庚申: 8, 辛酉: 16, 壬戌: 10, 癸亥: 6,
};

/** 农历月 1–12 */
const MONTH_WEIGHT = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];

/** 农历日 1–30 */
const DAY_WEIGHT = [
  5, 10, 8, 15, 16, 15, 8, 16, 8, 16,
  9, 17, 8, 17, 10, 8, 9, 18, 5, 15,
  10, 9, 8, 9, 15, 18, 7, 8, 16, 6,
];

/** 时辰：子丑寅卯辰巳午未申酉戌亥 */
const HOUR_WEIGHT: Record<string, number> = {
  子: 16, 丑: 6, 寅: 7, 卯: 10, 辰: 9, 巳: 16, 午: 10, 未: 8, 申: 8, 酉: 9, 戌: 6, 亥: 6,
};

/** 称骨歌（总重 21–71 钱）与白话解释、档次 */
export const SONGS: Record<number, { poem: string; plain: string; luck: Luck }> = {
  21: { poem: '短命非业谓大空，平生灾难事重重，凶祸频临陷逆境，终世困苦事不成。', plain: '古歌说得很重，放到今天的意思是：起点低、早年波折多，做事阻力大。稳扎稳打、远离冒险，凡事多留后路最要紧。', luck: 'bad' },
  22: { poem: '身寒骨冷苦伶仃，此命推来行乞人，劳劳碌碌无度日，终年打拱过平生。', plain: '古歌说一生劳碌、少有依靠。现代理解就是早年辛苦、凡事要亲力亲为——勤快本身就是你最大的底气。', luck: 'bad' },
  23: { poem: '此命推来骨格轻，求谋做事事难成，妻儿兄弟应难许，别处他乡作散人。', plain: '早年求事不容易，家人能帮的有限，适合离开家乡去外面闯一闯。', luck: 'bad' },
  24: { poem: '此命推来福禄无，门庭困苦总难荣，六亲骨肉皆无靠，流到他乡作老翁。', plain: '家里助力少、早年辛苦，越往后越要靠自己积累，晚年的生活要早做规划。', luck: 'bad' },
  25: { poem: '此命推来祖业微，门庭营度似稀奇，六亲骨肉如冰炭，一世勤劳自把持。', plain: '家底薄、亲戚帮不上忙，但你能吃苦，一辈子靠勤奋自立，日子是自己挣出来的。', luck: 'neutral' },
  26: { poem: '平生衣禄苦中求，独自营谋事不休，离祖出门宜早计，晚来衣禄自无休。', plain: '年轻时赚钱比较辛苦，适合早点出去打拼，晚年衣食无忧。', luck: 'neutral' },
  27: { poem: '一生作事少商量，难靠祖宗作主张，独马单枪空做去，早年晚岁总无长。', plain: '做事多靠自己拿主意、单打独斗。多找人商量、多积累，少折腾，会稳很多。', luck: 'bad' },
  28: { poem: '一生行事似飘蓬，祖宗产业在梦中，若不过房改名姓，也当移徙二三通。', plain: '一生变动多，常换城市或工作，像浮萍一样漂。在变动中反而能找到出路。', luck: 'neutral' },
  29: { poem: '初年运限未曾亨，纵有功名在后成，须过四旬才可立，移居改姓始为良。', plain: '年轻时运气没打开，四十岁以后才逐渐顺起来，属于大器晚成型，换个环境发展更好。', luck: 'neutral' },
  30: { poem: '劳劳碌碌苦中求，东奔西走何日休，若使终身勤与俭，老来稍可免忧愁。', plain: '一生比较忙碌奔波，只要勤快又节俭，老了就能过得安稳。', luck: 'neutral' },
  31: { poem: '忙忙碌碌苦中求，何日云开见日头，难得祖基家可立，中年衣食渐能周。', plain: '前半生忙碌辛苦，靠自己立家；中年以后衣食渐渐宽裕起来。', luck: 'neutral' },
  32: { poem: '初年运蹇事难谋，渐有财源如水流，到得中年衣食旺，那时名利一齐收。', plain: '早年做事不太顺，但财路会慢慢打开，中年以后名和利一起来。', luck: 'good' },
  33: { poem: '早年作事事难成，百计徒劳枉费心，半世自如流水去，后来运到得黄金。', plain: '早年很多努力像打了水漂，但后半生运气转好，越老越有福。', luck: 'neutral' },
  34: { poem: '此命福气果如何，僧道门中衣禄多，离祖出家方为妙，朝晚拜佛念弥陀。', plain: '古歌说适合出家修行。现代可以理解为：你适合走精神、学术、心灵修养一类的路，清心寡欲反而有福。', luck: 'neutral' },
  35: { poem: '生平福量不周全，祖业根基觉少传，营事生涯宜守旧，时来衣食胜从前。', plain: '家里留下的不多，做事宜稳健守成，别冒进；时机一到，生活会比以前好。', luck: 'neutral' },
  36: { poem: '不须劳碌过平生，独自成家福不轻，早有福星常照命，任君行去百般成。', plain: '不用太辛苦也能过得不错，白手起家福气不浅，做什么都容易成。', luck: 'good' },
  37: { poem: '此命般般事不成，弟兄少力自孤行，虽然祖业须微有，来得明时去不明。', plain: '做事常遇阻力，兄弟帮不上忙；钱来得快去得也快，要学会守财。', luck: 'bad' },
  38: { poem: '一身骨肉最清高，早入黉门姓氏标，待到年将三十六，蓝衫脱去换红袍。', plain: '天资清高，读书有成；三十六岁前后会有明显的提升或晋升机会。', luck: 'good' },
  39: { poem: '此命终身运不通，劳劳作事尽皆空，苦心竭力成家计，到得那时在梦中。', plain: '一生运气起伏大，努力常常落空。量力而行、珍惜眼前，心态放平最重要。', luck: 'bad' },
  40: { poem: '平生衣禄是绵长，件件心中自主张，前面风霜多受过，后来必定享安康。', plain: '衣食长久不愁，凡事有自己的主见；前半生吃过苦，后半生享安康。', luck: 'good' },
  41: { poem: '此命推来事不同，为人能干异凡庸，中年还有逍遥福，不比前时运未通。', plain: '能力出众、与众不同，中年以后越过越逍遥。', luck: 'good' },
  42: { poem: '得宽怀处且宽怀，何用双眉皱不开，若使中年命运济，那时名利一齐来。', plain: '凡事想开一点，别总皱着眉；中年运气一到，名和利会一起来。', luck: 'good' },
  43: { poem: '为人心性最聪明，作事轩昂近贵人，衣禄一生天数定，不须劳碌过平生。', plain: '聪明、做事大气，容易得到贵人赏识，一生衣食不愁，不必太劳碌。', luck: 'good' },
  44: { poem: '万事由天莫苦求，须知福禄命里收，少壮名利难如意，晚景欣然更不忧。', plain: '福禄自有定数，不必强求；年轻时名利不太如意，晚年安乐无忧。', luck: 'neutral' },
  45: { poem: '名利推来竟若何，前番辛苦后奔波，命中难养男与女，骨肉扶持也不多。', plain: '求名求利要多奔波，前后都比较忙；亲人助力不多，要多靠自己。', luck: 'neutral' },
  46: { poem: '东西南北尽皆通，出姓移居更觉隆，衣禄无亏天数定，中年晚景一般同。', plain: '走到哪里都行得通，离开家乡发展更好，中年晚年都衣食无忧。', luck: 'good' },
  47: { poem: '此命推为旺末年，妻荣子贵自怡然，平生原有滔滔福，财源滚滚似水流。', plain: '越到晚年越旺，家庭美满、子女有出息，财源不断。', luck: 'good' },
  48: { poem: '初年运道未曾亨，若是蹉跎再不兴，兄弟六亲皆无靠，一身事业晚年成。', plain: '早年运气没打开，亲人难依靠，事业要到后半生才有成，千万别荒废时间。', luck: 'neutral' },
  49: { poem: '此命推来福不轻，自成自立显门庭，从来富贵人钦敬，使婢差奴过一生。', plain: '福气不轻，能靠自己成家立业，受人尊敬，生活富足。', luck: 'good' },
  50: { poem: '为利为名终日劳，中年福禄也多遭，老来是有财星照，不比前番目下高。', plain: '为名利奔忙，中年也有不少福气，老来财运更好。', luck: 'good' },
  51: { poem: '一世荣华事事通，不须劳碌自亨通，弟兄叔侄皆如意，家业成时福禄宏。', plain: '一生顺利、家人和睦，家业兴旺，福气很大。', luck: 'good' },
  52: { poem: '一世荣华事事能，不须劳思自然宁，宗族欣然心皆好，家业丰亨自称心。', plain: '一生顺遂，不必太辛苦，家族以你为荣，家境富足。', luck: 'good' },
  53: { poem: '此格推为气量真，兴家立业在其中，一生福禄安排定，却是人间一富翁。', plain: '福气深厚，能兴家立业，一辈子衣食都安排得妥妥当当。', luck: 'good' },
  54: { poem: '此命推来厚且清，诗书满腹看功成，丰衣足食自然稳，正是人间有福人。', plain: '有学识、事业有成，丰衣足食，是有福之人。', luck: 'good' },
  55: { poem: '走马扬鞭争利名，少年作事费筹论，一朝福禄源源至，富贵荣华显六亲。', plain: '年轻时为名利打拼、费心费力，后面福禄源源不断，还能让家人跟着风光。', luck: 'good' },
  56: { poem: '此格推来礼义通，一身福禄用无穷，甜酸苦辣皆尝过，滚滚财源稳且丰。', plain: '知书达理、福气用不完；尝过人生百味，财运稳定丰厚。', luck: 'good' },
  57: { poem: '福禄丰盈万事全，一身荣耀显双亲，名扬威震人钦敬，处世逍遥似遇春。', plain: '福禄齐全、事事顺心，名声好、受人敬重，日子过得逍遥。', luck: 'good' },
  58: { poem: '平生福禄自然来，名利兼全福寿偕，雁塔题名为贵客，紫袍金带走金阶。', plain: '福禄自然而来，名利双全、福寿兼得，在考试、晋升上很有优势。', luck: 'good' },
  59: { poem: '细推此格妙且清，必定才高礼义通，甲第之中应有分，扬鞭走马显威荣。', plain: '才华出众、为人有礼，有考取功名、出人头地的机会。', luck: 'good' },
  60: { poem: '一朝金榜快题名，显祖荣宗立大功，衣禄定然原裕足，田园财帛更丰盈。', plain: '能在重要的考试或竞争中胜出，光宗耀祖，家产丰厚。', luck: 'good' },
  61: { poem: '不作朝中金榜客，定为世上大财翁，聪明天赋经书熟，名显高科自是荣。', plain: '不做大官也能当大富翁，聪明好学，名声显扬。', luck: 'good' },
  62: { poem: '此命生来福不穷，读书必定显亲宗，紫衣金带为卿相，富贵荣华皆可同。', plain: '福气很多，读书能让家族荣耀，有机会做到高位。', luck: 'good' },
  63: { poem: '命主为官福禄长，得来富贵实丰常，名题金塔传金榜，定中高科天下扬。', plain: '适合走仕途或管理路线，富贵不凡，名扬四方。', luck: 'good' },
  64: { poem: '此格威权不可当，紫袍金带坐高堂，荣华富贵谁能及，积玉堆金满储仓。', plain: '很有权威、地位高，富贵荣华，财富积累多。', luck: 'good' },
  65: { poem: '细推此命福非轻，富贵荣华孰与争，定国安邦人极品，威声显赫震寰瀛。', plain: '福气极重，有机会担当大任，影响力很大。', luck: 'good' },
  66: { poem: '此格人间一福人，堆金积玉满堂春，从来富贵由天定，正笏垂绅谒圣君。', plain: '人间有福之人，财富多、生活美满、地位高。', luck: 'good' },
  67: { poem: '此命生来福自宏，田园家业最高隆，平生衣禄盈丰足，一世荣华万事通。', plain: '福气大、家业兴旺，一生衣食丰足、万事顺心。', luck: 'good' },
  68: { poem: '富贵由天莫苦求，万金家计不须谋，如今不比前番事，祖业根基千古留。', plain: '富贵自有天定，不用太操心钱财；家业根基稳固，能长久传下去。', luck: 'good' },
  69: { poem: '君是人间衣禄星，一生富贵众人钦，纵然福禄由天定，安享荣华过一生。', plain: '衣食富足、受人尊敬，一生安享荣华。', luck: 'good' },
  70: { poem: '此命推来福禄宏，不须愁虑苦劳心，一生天定衣与禄，富贵荣华主一生。', plain: '福禄深厚，不用为生活发愁，一生富贵。', luck: 'good' },
  71: { poem: '此命生成大不同，公侯卿相在其中，一生自有逍遥福，富贵荣华极品隆。', plain: '命格非常特殊，有做大事业、身居高位的潜力，一生逍遥。', luck: 'good' },
};

const NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 42 → "四两二钱"，40 → "四两"；英文 "4 liang 2 qian" */
export function weightText(qian: number): string {
  const liang = Math.floor(qian / 10);
  if (isEn()) return `${liang} liang${qian % 10 ? ` ${qian % 10} qian` : ''}`;
  const rest = qian % 10;
  const head = liang > 0 ? `${NUM[liang]}两` : '';
  return rest ? `${head}${NUM[rest]}钱` : head;
}

const MONTH_NAME = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];

/**
 * 称骨算命：按排盘实际所用时间（已含真太阳时/夏令时校正）的农历生日计算。
 * 需要时辰：时辰不详（三柱排盘）时返回 null。
 */
export function computeChengGu(chart: BaziChart): ChengGuResult | null {
  const hourPillar = chart.pillars[3];
  if (chart.timeUnknown || !hourPillar) return null;
  const [datePart, timePart] = chart.solarText.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  const lunar = Solar.fromYmdHms(y, m, d, hh, mm, 0).getLunar();

  const yearGz = lunar.getYearInGanZhi();
  const lunarMonth = Math.abs(lunar.getMonth());
  const lunarDay = lunar.getDay();
  const hourZhi = hourPillar.zhi;

  const en = isEn();
  const parts = {
    year: { label: en ? `${ganZhiEn(yearGz)} year` : `${yearGz}年`, weight: YEAR_WEIGHT[yearGz] },
    month: {
      label: en
        ? `${lunar.getMonth() < 0 ? 'Leap ' : ''}${LUNAR_MONTH_EN[lunarMonth - 1]}`
        : `${lunar.getMonth() < 0 ? '闰' : ''}${MONTH_NAME[lunarMonth - 1]}`,
      weight: MONTH_WEIGHT[lunarMonth - 1],
    },
    day: { label: en ? `${ordinal(lunarDay)} day` : `${lunar.getDayInChinese()}日`, weight: DAY_WEIGHT[lunarDay - 1] },
    hour: { label: en ? `${ZHI_EN[hourZhi]} hour` : `${hourZhi}时`, weight: HOUR_WEIGHT[hourZhi] },
  };
  const weight = parts.year.weight + parts.month.weight + parts.day.weight + parts.hour.weight;
  const key = SONGS[weight] ? weight : Math.max(21, Math.min(71, weight));
  const song = SONGS[key];
  const songEn = SONGS_EN[key];

  return {
    weight,
    weightText: weightText(weight),
    parts,
    poem: en ? songEn.poem : song.poem,
    plain: en ? songEn.plain : song.plain,
    luck: song.luck,
    note: L(
      '称骨是流传上千年的民俗算法，只看农历出生年、月、日、时辰四项（闰月按本月算），不看八字全局，结果当作趣味参考就好。',
      'Bone Weight is a folk method more than a thousand years old. It looks only at the lunar birth year, month, day and hour (a leap month counts as the regular month), not the whole BaZi chart, so treat the result as a bit of fun.',
    ),
  };
}
