/**
 * 命理术语的英文名（英文内容的统一命名标准）。
 * 所有 en/*.ts 和英文模板里提到术语时，都用这里的写法：
 *   天干地支用不带声调的拼音（Jia、Zi），干支写成 "Jia-Zi"；
 *   日主写成 "Ding Fire"（天干拼音 + 五行）；
 *   十神、强弱、纳音等用下表的英文。
 */
import type { DiZhi, ShiShen, StrengthLevel, TianGan, WuXing } from '../types';

export const GAN_EN: Record<TianGan, string> = {
  甲: 'Jia', 乙: 'Yi', 丙: 'Bing', 丁: 'Ding', 戊: 'Wu', 己: 'Ji', 庚: 'Geng', 辛: 'Xin', 壬: 'Ren', 癸: 'Gui',
};
export const ZHI_EN: Record<DiZhi, string> = {
  子: 'Zi', 丑: 'Chou', 寅: 'Yin', 卯: 'Mao', 辰: 'Chen', 巳: 'Si', 午: 'Wu', 未: 'Wei', 申: 'Shen', 酉: 'You', 戌: 'Xu', 亥: 'Hai',
};
export const WUXING_EN: Record<WuXing, string> = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
export const ZODIAC_EN: Record<string, string> = {
  鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit', 龙: 'Dragon', 蛇: 'Snake',
  马: 'Horse', 羊: 'Goat', 猴: 'Monkey', 鸡: 'Rooster', 狗: 'Dog', 猪: 'Pig',
};
export const SHI_SHEN_EN: Record<ShiShen | '日主', string> = {
  比肩: 'Companion', 劫财: 'Rob Wealth', 食神: 'Eating God', 伤官: 'Hurting Officer',
  偏财: 'Indirect Wealth', 正财: 'Direct Wealth', 七杀: 'Seven Killings', 正官: 'Direct Officer',
  偏印: 'Indirect Resource', 正印: 'Direct Resource', 日主: 'Day Master',
};
export const STRENGTH_EN: Record<StrengthLevel, string> = {
  从强: 'Dominant', 身强: 'Strong', 偏强: 'Somewhat strong', 中和: 'Balanced',
  偏弱: 'Somewhat weak', 身弱: 'Weak', 从弱: 'Yielding',
};

/** 纳音 */
export const NAYIN_EN: Record<string, string> = {
  海中金: 'Gold in the Sea', 炉中火: 'Fire in the Furnace', 大林木: 'Great Forest Wood', 路旁土: 'Roadside Earth',
  剑锋金: 'Sword-Edge Metal', 山头火: 'Mountaintop Fire', 涧下水: 'Ravine Water', 城头土: 'City-Wall Earth',
  白蜡金: 'White Wax Metal', 杨柳木: 'Willow Wood', 泉中水: 'Spring Water', 屋上土: 'Rooftop Earth',
  霹雳火: 'Thunderbolt Fire', 松柏木: 'Pine and Cypress Wood', 长流水: 'Long-Flowing Water', 沙中金: 'Gold in the Sand',
  山下火: 'Fire at the Mountain Foot', 平地木: 'Flatland Wood', 壁上土: 'Wall Earth', 金箔金: 'Gold Leaf Metal',
  覆灯火: 'Lamp Fire', 天河水: 'Milky Way Water', 大驿土: 'Highway Earth', 钗钏金: 'Hairpin Metal',
  桑柘木: 'Mulberry Wood', 大溪水: 'Great Stream Water', 沙中土: 'Sand Earth', 天上火: 'Heavenly Fire',
  石榴木: 'Pomegranate Wood', 大海水: 'Ocean Water',
};

/** 十二长生 */
export const CHANG_SHENG_EN: Record<string, string> = {
  长生: 'Growth', 沐浴: 'Bath', 冠带: 'Crowning', 临官: 'Coming of Age', 帝旺: 'Peak', 衰: 'Decline',
  病: 'Sickness', 死: 'Death', 墓: 'Tomb', 绝: 'Severance', 胎: 'Conception', 养: 'Nurture',
};

/** 神煞 */
export const SHEN_SHA_EN: Record<string, string> = {
  天乙贵人: 'Heavenly Noble', 太极贵人: 'Taiji Noble', 文昌贵人: 'Academic Star', 禄神: 'Prosperity Star',
  羊刃: 'Goat Blade', 桃花: 'Peach Blossom', 驿马: 'Traveling Horse', 华盖: 'Canopy Star', 将星: 'General Star',
  红鸾: 'Red Phoenix', 天喜: 'Heavenly Joy', 孤辰: 'Lonely Star', 寡宿: 'Solitary Star',
  月德贵人: 'Monthly Virtue Noble', 天德贵人: 'Heavenly Virtue Noble', 魁罡: 'Kui Gang', 空亡: 'Void',
  阴阳差错: 'Yin-Yang Mismatch', 孤鸾: 'Lone Phoenix', 十恶大败: 'Ten Great Defeats', 日德: 'Day Virtue',
  日贵: 'Day Noble', 日坐禄: 'Self-Seated Prosperity', 日坐刃: 'Self-Seated Blade', 金神: 'Metal Spirit',
  天赦: 'Heavenly Pardon', 学堂: 'Study Hall', 词馆: 'Literary Hall', 国印贵人: 'State Seal Noble',
  福星贵人: 'Fortune Star Noble', 天厨贵人: 'Heavenly Kitchen Noble', 德秀贵人: 'Virtue Grace Noble',
  劫煞: 'Robbery Star', 灾煞: 'Disaster Star', 亡神: 'Loss Spirit', 元辰: 'Yuan Chen', 勾绞: 'Hook and Snare',
  血刃: 'Blood Blade', 流霞: 'Flowing Mist', 红艳: 'Red Allure', 咸池: 'Salty Pool', 旬空: 'Void',
};

/** 十二时辰名：'子时' → 'Zi hour' */
export const SHI_CHEN_EN = (zhi: DiZhi): string => `${ZHI_EN[zhi]} hour`;

/** 二十四节气 */
export const JIE_QI_EN: Record<string, string> = {
  立春: 'Start of Spring', 雨水: 'Rain Water', 惊蛰: 'Awakening of Insects', 春分: 'Spring Equinox',
  清明: 'Clear and Bright', 谷雨: 'Grain Rain', 立夏: 'Start of Summer', 小满: 'Grain Buds',
  芒种: 'Grain in Ear', 夏至: 'Summer Solstice', 小暑: 'Minor Heat', 大暑: 'Major Heat',
  立秋: 'Start of Autumn', 处暑: 'End of Heat', 白露: 'White Dew', 秋分: 'Autumn Equinox',
  寒露: 'Cold Dew', 霜降: "Frost's Descent", 立冬: 'Start of Winter', 小雪: 'Minor Snow',
  大雪: 'Major Snow', 冬至: 'Winter Solstice', 小寒: 'Minor Cold', 大寒: 'Major Cold',
  // lunar-typescript 用于跨年的别名
  DONG_ZHI: 'Winter Solstice', XIAO_HAN: 'Minor Cold', DA_HAN: 'Major Cold', LI_CHUN: 'Start of Spring',
  YU_SHUI: 'Rain Water', JING_ZHE: 'Awakening of Insects',
};

/** 西洋星座 */
export const XING_ZUO_EN: Record<string, string> = {
  白羊座: 'Aries', 金牛座: 'Taurus', 双子座: 'Gemini', 巨蟹座: 'Cancer', 狮子座: 'Leo', 处女座: 'Virgo',
  天秤座: 'Libra', 天蝎座: 'Scorpio', 射手座: 'Sagittarius', 摩羯座: 'Capricorn', 水瓶座: 'Aquarius', 双鱼座: 'Pisces',
};

/** 格局名 */
export const GE_JU_EN: Record<string, string> = {
  正官格: 'Direct Officer Structure', 七杀格: 'Seven Killings Structure', 正财格: 'Direct Wealth Structure',
  偏财格: 'Indirect Wealth Structure', 正印格: 'Direct Resource Structure', 偏印格: 'Indirect Resource Structure',
  食神格: 'Eating God Structure', 伤官格: 'Hurting Officer Structure', 建禄格: 'Prosperous Self Structure',
  月刃格: 'Month Blade Structure', 月劫格: 'Month Rob Structure',
  曲直格: 'Straight-and-Bending (Wood) Structure', 炎上格: 'Flaring-Up (Fire) Structure',
  稼穑格: 'Sowing-and-Reaping (Earth) Structure', 从革格: 'Reforming (Metal) Structure', 润下格: 'Flowing-Down (Water) Structure',
  从财格: 'Following-Wealth Structure', 从杀格: 'Following-Power Structure', 从儿格: 'Following-Output Structure',
  专旺格: 'Dominant Element', 从格: 'Following Structure', 建禄月刃: 'Self-Prosperity', 正格: 'Regular Structure',
  成格: 'Well-formed', 有瑕疵: 'Flawed', 破格: 'Broken',
};

export const COLOR_EN: Record<string, string> = {
  绿色: 'green', 青色: 'teal', 红色: 'red', 紫色: 'purple', 黄色: 'yellow', 棕色: 'brown',
  白色: 'white', 金色: 'gold', 黑色: 'black', 蓝色: 'blue',
};
export const DIRECTION_EN: Record<string, string> = {
  东方: 'east', 南方: 'south', 本地或中部: 'close to home or the center', 西方: 'west', 北方: 'north',
  东: 'east', 南: 'south', 西: 'west', 北: 'north',
  正东: 'due east', 正南: 'due south', 正西: 'due west', 正北: 'due north',
  东北: 'northeast', 东南: 'southeast', 西北: 'northwest', 西南: 'southwest',
};
export const INDUSTRY_EN: Record<string, string> = {
  教育: 'education', 文化出版: 'culture and publishing', 园林农林: 'gardening and forestry', 医药: 'medicine and pharmacy',
  服装纺织: 'fashion and textiles', 设计: 'design',
  互联网与科技: 'internet and technology', 电子电力: 'electronics and power', 餐饮: 'food and hospitality',
  传媒演艺: 'media and entertainment', 能源: 'energy', 美容: 'beauty',
  房地产: 'real estate', 建筑: 'construction', 农业: 'agriculture', 仓储物流: 'warehousing and logistics',
  咨询中介: 'consulting and brokerage', 保险: 'insurance',
  金融: 'finance', 机械制造: 'machinery and manufacturing', 汽车: 'automotive', 法律: 'law',
  珠宝五金: 'jewelry and hardware', 军警: 'military and police',
  贸易: 'trade', 运输航运: 'transport and shipping', 旅游: 'travel and tourism', 水产饮品: 'seafood and beverages',
  营销: 'marketing', 传播: 'communications',
};

/** 吉凶等级、签等 */
export const LEVEL_EN: Record<string, string> = {
  大吉: 'Excellent', 吉: 'Good', 平: 'Fair', 小凶: 'Low', 凶: 'Poor', 大凶: 'Very poor',
  半吉: 'Mixed',
  非常契合: 'Highly compatible', 比较契合: 'Quite compatible', 一般: 'Average', 需要磨合: 'Needs work', 差异较大: 'Very different',
  上等婚: 'Excellent match', 中上婚: 'Good match', 中等婚: 'Fair match', 中下婚: 'Below-average match', 下等婚: 'Poor match',
  上上签: 'Supreme Fortune', 上吉签: 'Great Fortune', 中吉签: 'Good Fortune', 中平签: 'Average Fortune', 下下签: 'Poor Fortune',
};

/** 干支关系 */
export const RELATION_EN: Record<string, string> = {
  天干五合: 'Stem Combination', 天干相冲: 'Stem Clash', 地支六合: 'Six Harmony', 地支六冲: 'Six Clash',
  地支三合: 'Three Harmony', 地支半合: 'Half Harmony', 地支三会: 'Directional Combination', 地支相刑: 'Punishment',
  地支自刑: 'Self-Punishment', 地支相害: 'Harm', 地支相破: 'Destruction',
  六合: 'Six Harmony', 六冲: 'Six Clash', 三合: 'Three Harmony', 半合: 'Half Harmony', 三会: 'Directional Combination',
  相刑: 'Punishment', 自刑: 'Self-Punishment', 相害: 'Harm', 相破: 'Destruction', 拱合: 'Arching Combination',
};

/** 太岁 */
export const TAI_SUI_EN: Record<string, string> = {
  值太岁: 'Same-Sign Tai Sui', 冲太岁: 'Clashing Tai Sui', 刑太岁: 'Punishing Tai Sui', 害太岁: 'Harming Tai Sui',
  破太岁: 'Breaking Tai Sui', 太岁: 'Tai Sui', 犯太岁: 'Offending Tai Sui', 本命年: 'Zodiac Year',
};

/** 其他常用术语 */
export const MISC_EN: Record<string, string> = {
  阴: 'Yin', 阳: 'Yang', 五行: 'Five Elements', 八字: 'BaZi', 六字: 'Three Pillars', 四柱: 'Four Pillars',
  年柱: 'Year pillar', 月柱: 'Month pillar', 日柱: 'Day pillar', 时柱: 'Hour pillar',
  天干: 'Heavenly Stems', 地支: 'Earthly Branches', 藏干: 'Hidden Stems', 纳音: 'Nayin', 星运: 'Life Stage',
  自坐: 'Self-Seated Stage', 神煞: 'Symbolic Stars', 十神: 'Ten Gods', 十二长生: 'Twelve Life Stages',
  大运: 'Luck period', 流年: 'Annual luck', 流月: 'Monthly luck', 流日: 'Daily luck', 起运: 'Luck starts',
  童限: 'Childhood period', 胎元: 'Conception pillar', 命宫: 'Life Palace', 身宫: 'Body Palace',
  用神: 'Useful element', 喜神: 'Favorable element', 忌神: 'Unfavorable element', 喜用神: 'Favorable elements',
  喜用: 'Favorable elements', 调候: 'Climate balance', 格局: 'Chart structure', 旺衰: 'Strength',
  身强身弱: 'Chart strength', 得令: 'In season', 得地: 'Rooted', 得势: 'Supported',
  月令: 'Month branch', 禄地: 'Prosperity position', 枭神: 'Indirect Resource',
  真太阳时: 'True solar time', 早晚子时: 'Early/late Zi hour', 夏令时: 'Daylight saving time',
  早子时: 'Early Zi hour', 晚子时: 'Late Zi hour',
  比劫: 'Peers', 食伤: 'Output', 财星: 'Wealth stars', 官杀: 'Power stars', 印星: 'Resource stars', 偏官: 'Seven Killings', 日元: 'Day Master',
  事业: 'Career', 财运: 'Wealth', 感情: 'Love', 健康: 'Health',
  黄道吉日: 'Auspicious day', 黑道日: 'Inauspicious day', 建除十二神: 'Twelve Day Officers', 宜: 'Do', 忌: 'Avoid',
  冲煞: 'Clash', 彭祖百忌: "Peng Zu's taboos", 节气: 'Solar terms', 称骨: 'Bone Weight',
  五格: 'Five Grids', 三才: 'Three Talents', 天格: 'Heaven Grid', 人格: 'Person Grid', 地格: 'Earth Grid', 外格: 'Outer Grid', 总格: 'Total Grid',
  生肖: 'Zodiac sign', 术语: 'Terms',
  夫妻宫: 'Spouse Palace',
  紫微斗数: 'Zi Wei Dou Shu', 命主: 'Life Ruler', 身主: 'Body Ruler', 五行局: 'Element Bureau', 大限: 'Decade',
  四化: 'Four Transformations', 化禄: 'Hua Lu (Prosperity)', 化权: 'Hua Quan (Power)', 化科: 'Hua Ke (Fame)', 化忌: 'Hua Ji (Obstacle)',
  禄: 'Lu', 权: 'Quan', 科: 'Ke',
  水二局: 'Water Bureau 2', 木三局: 'Wood Bureau 3', 金四局: 'Metal Bureau 4', 土五局: 'Earth Bureau 5', 火六局: 'Fire Bureau 6',
  无: 'none',
};

/** 紫微星曜亮度（与吉凶等级的「平」区分，单独一张表） */
export const BRIGHTNESS_EN: Record<string, string> = {
  庙: 'Brilliant', 旺: 'Bright', 得: 'Strong', 利: 'Favorable', 平: 'Neutral', 不: 'Weak', 陷: 'Fallen',
};

/** 紫微四化（与黄历的「忌」区分，单独一张表） */
export const MUTAGEN_EN: Record<string, string> = { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' };

/** 紫微十二宫 */
export const PALACE_EN: Record<string, string> = {
  命宫: 'Life', 兄弟: 'Siblings', 夫妻: 'Spouse', 子女: 'Children', 财帛: 'Wealth', 疾厄: 'Health',
  迁移: 'Travel', 交友: 'Friends', 仆役: 'Friends', 官禄: 'Career', 田宅: 'Property', 福德: 'Wellbeing', 父母: 'Parents',
};

/** 紫微星曜（主星带意象，辅星用拼音） */
export const ZIWEI_STAR_EN: Record<string, string> = {
  紫微: 'Zi Wei', 天机: 'Tian Ji', 太阳: 'Tai Yang', 武曲: 'Wu Qu', 天同: 'Tian Tong', 廉贞: 'Lian Zhen',
  天府: 'Tian Fu', 太阴: 'Tai Yin', 贪狼: 'Tan Lang', 巨门: 'Ju Men', 天相: 'Tian Xiang', 天梁: 'Tian Liang',
  七杀: 'Qi Sha', 七杀星: 'Qi Sha', 破军: 'Po Jun',
  左辅: 'Zuo Fu', 右弼: 'You Bi', 文昌: 'Wen Chang', 文曲: 'Wen Qu', 禄存: 'Lu Cun', 天马: 'Tian Ma',
  擎羊: 'Qing Yang', 陀罗: 'Tuo Luo', 火星: 'Huo Xing', 铃星: 'Ling Xing', 天魁: 'Tian Kui', 天钺: 'Tian Yue',
  地空: 'Di Kong', 地劫: 'Di Jie', 天空: 'Tian Kong', 天刑: 'Tian Xing', 天姚: 'Tian Yao', 解神: 'Jie Shen',
  阴煞: 'Yin Sha', 天喜: 'Tian Xi', 天官: 'Tian Guan', 天福: 'Tian Fu (Blessing)', 天哭: 'Tian Ku', 天虚: 'Tian Xu',
  龙池: 'Long Chi', 凤阁: 'Feng Ge', 红鸾: 'Hong Luan', 孤辰: 'Gu Chen', 寡宿: 'Gua Su', 蜚廉: 'Fei Lian',
  破碎: 'Po Sui', 台辅: 'Tai Fu (Aide)', 封诰: 'Feng Gao', 天巫: 'Tian Wu', 天月: 'Tian Yue (Moon)',
  三台: 'San Tai', 八座: 'Ba Zuo', 恩光: 'En Guang', 天贵: 'Tian Gui', 天才: 'Tian Cai', 天寿: 'Tian Shou',
  截路: 'Jie Lu', 空亡: 'Kong Wang', 旬空: 'Xun Kong', 天伤: 'Tian Shang', 天使: 'Tian Shi', 天厨: 'Tian Chu',
  咸池: 'Xian Chi', 年解: 'Nian Jie', 月德: 'Yue De', 天德: 'Tian De', 华盖: 'Hua Gai', 劫煞: 'Jie Sha',
  大耗: 'Da Hao', 天空亡: 'Tian Kong Wang', 截空: 'Jie Kong', 旬中: 'Xun Zhong',
};

/** 法定节假日（HolidayUtil 的名称） */
export const HOLIDAY_EN: Record<string, string> = {
  元旦节: "New Year's Day", 春节: 'Spring Festival', 劳动节: 'Labor Day', 国庆节: 'National Day', 清明节: 'Qingming Festival',
  端午节: 'Dragon Boat Festival', 中秋节: 'Mid-Autumn Festival', 抗战胜利日: 'Victory Day', 国庆中秋: 'National Day & Mid-Autumn',
};

/** 二十八宿 */
export const XIU_EN: Record<string, string> = {
  角: 'Horn', 亢: 'Neck', 氐: 'Root', 房: 'Room', 心: 'Heart', 尾: 'Tail', 箕: 'Winnowing Basket',
  斗: 'Dipper', 牛: 'Ox', 女: 'Girl', 虚: 'Emptiness', 危: 'Rooftop', 室: 'Encampment', 壁: 'Wall',
  奎: 'Legs', 娄: 'Bond', 胃: 'Stomach', 昴: 'Hairy Head', 毕: 'Net', 觜: 'Turtle Beak', 参: 'Three Stars',
  井: 'Well', 鬼: 'Ghost', 柳: 'Willow', 星: 'Star', 张: 'Extended Net', 翼: 'Wings', 轸: 'Chariot',
};

/** 黄道黑道十二神 */
export const TIAN_SHEN_EN: Record<string, string> = {
  青龙: 'Azure Dragon', 明堂: 'Bright Hall', 天刑: 'Heavenly Punishment', 朱雀: 'Vermilion Bird', 金匮: 'Golden Coffer',
  天德: 'Heavenly Virtue', 白虎: 'White Tiger', 玉堂: 'Jade Hall', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise',
  司命: 'Life Governor', 勾陈: 'Hook Array',
};

/** 农历月名 */
export const LUNAR_MONTH_EN = [
  '1st month', '2nd month', '3rd month', '4th month', '5th month', '6th month',
  '7th month', '8th month', '9th month', '10th month', '11th month', '12th month',
];
const LUNAR_MONTH_ZH = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const ALT_MONTH_ZH: Record<string, number> = { 一月: 1, 十一月: 11, 十二月: 12, 冬: 11, 腊: 12, 正: 1 };

/** 英文序数 1st 2nd 3rd 4th… */
export function ordinal(n: number): string {
  const s = n % 100;
  if (s >= 11 && s <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** 农历月名 → 序号（'冬月' → 11，'闰四月' → 4） */
export function lunarMonthIndex(name: string): number | undefined {
  const n = name.replace(/^闰/, '').replace(/月$/, '');
  const i = LUNAR_MONTH_ZH.indexOf(`${n}月`);
  if (i >= 0) return i + 1;
  return ALT_MONTH_ZH[n] ?? ALT_MONTH_ZH[`${n}月`];
}

/** 农历日 '初五' '十五' '廿三' '三十' → 数字 */
export function lunarDayIndex(name: string): number | undefined {
  const d = name.replace(/日$/, '');
  const DIG: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  if (d.startsWith('初')) return DIG[d[1]];
  if (d === '十') return 10;
  if (d === '二十') return 20;
  if (d === '三十') return 30;
  if (d.startsWith('十')) return 10 + DIG[d[1]];
  if (d.startsWith('廿')) return 20 + DIG[d[1]];
  return undefined;
}

/** '冬月' → '11th month'，'闰四月' → 'leap 4th month' */
export function lunarMonthEn(name: string): string {
  const i = lunarMonthIndex(name);
  if (!i) return name;
  return `${name.startsWith('闰') ? 'leap ' : ''}${LUNAR_MONTH_EN[i - 1]}`;
}

export const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** 时辰钟点：'23-1点' → '23:00–01:00' */
export function hourRangeEn(range: string): string {
  const m = /^(\d+)-(\d+)点$/.exec(range);
  if (!m) return range;
  const p = (n: string) => `${n.padStart(2, '0')}:00`;
  return `${p(m[1])}–${p(m[2])}`;
}

/** 农历日期（英文）：'Bing-Wu year, 11th month, day 5'；不传年份则只有月日 */
export function lunarTextEn(monthName: string, day: number, yearGanZhi?: string): string {
  return `${yearGanZhi ? `${ganZhiEn(yearGanZhi)} year, ` : ''}${lunarMonthEn(monthName)}, day ${day}`;
}

/** 日历格子里的农历简写：初一显示月份 '11th mo.'，其余显示日数 */
export function lunarCellEn(monthName: string, day: number): string {
  if (day !== 1) return String(day);
  const i = lunarMonthIndex(monthName);
  return i ? `${monthName.startsWith('闰') ? 'Leap ' : ''}${ordinal(i)} mo.` : String(day);
}

/** 干支 '甲子' → 'Jia-Zi'；单字也可 */
export function ganZhiEn(gz: string): string {
  const parts = [...gz].map((c) => GAN_EN[c as TianGan] ?? ZHI_EN[c as DiZhi]);
  return parts.every(Boolean) ? parts.join('-') : gz;
}

/** 日主写法：'丁' → 'Ding Fire' */
export function dayMasterEn(gan: TianGan, wx: WuXing): string {
  return `${GAN_EN[gan]} ${WUXING_EN[wx]}`;
}

const TABLES: Record<string, string>[] = [
  WUXING_EN, ZODIAC_EN, SHI_SHEN_EN, STRENGTH_EN, NAYIN_EN, CHANG_SHENG_EN, SHEN_SHA_EN, JIE_QI_EN, XING_ZUO_EN,
  GE_JU_EN, COLOR_EN, DIRECTION_EN, INDUSTRY_EN, LEVEL_EN, RELATION_EN, TAI_SUI_EN, MISC_EN,
];

/**
 * 任意术语的英文名；认不出返回 undefined。
 * 支持：单个天干地支、干支组合、'X时'、'X年'(干支年)、农历月、节气、上表里的所有词。
 */
export function termEnOrUndefined(term: string): string | undefined {
  for (const t of TABLES) if (term in t) return t[term];
  if (/^[甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥]{1,2}$/.test(term)) {
    const g = ganZhiEn(term);
    return g === term ? undefined : g;
  }
  const hour = /^(早|晚)?([子丑寅卯辰巳午未申酉戌亥])时$/.exec(term);
  if (hour) return `${hour[1] === '早' ? 'Early ' : hour[1] === '晚' ? 'Late ' : ''}${ZHI_EN[hour[2] as DiZhi]} hour`;
  const year = /^([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])年$/.exec(term);
  if (year) return `${ganZhiEn(year[1])} year`;
  if (/^闰?.{1,2}月$/.test(term) && lunarMonthIndex(term)) return lunarMonthEn(term);
  if (term in PALACE_EN) return PALACE_EN[term];
  if (term in ZIWEI_STAR_EN) return ZIWEI_STAR_EN[term];
  if (term in BRIGHTNESS_EN) return BRIGHTNESS_EN[term];
  return undefined;
}

/** 任意术语的英文名；认不出原样返回 */
export function termEn(term: string): string {
  return termEnOrUndefined(term) ?? term;
}

/** 列表：'木、火' 风格的连接 → 'Wood and Fire' / 'Wood, Fire, and Water'（三项以上加牛津逗号） */
export function listEn(items: string[], conj = 'and'): string {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} ${conj} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, ${conj} ${items[items.length - 1]}`;
}

/** 不定冠词：'an Ox'、'a Rat' */
export const withArticle = (w: string): string => `${/^[AEIOU]/i.test(w) ? 'an' : 'a'} ${w}`;

/** 首字母大写 */
export const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);
