/**
 * @mim/bazi-core 对外数据契约。
 *
 * UI 层（apps/app）只依赖这里导出的类型和 index.ts 里的函数，
 * 不直接调用 lunar-typescript。字段改名/删除前要同步通知 UI 侧。
 */

export type Gender = 'male' | 'female';
export type WuXing = '木' | '火' | '土' | '金' | '水';
export type YinYang = '阳' | '阴';
export type TianGan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';
export type DiZhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';
export type ShiShen =
  | '比肩' | '劫财'
  | '食神' | '伤官'
  | '偏财' | '正财'
  | '七杀' | '正官'
  | '偏印' | '正印';

/** 吉凶三档，UI 用来上色（吉=朱红/金，平=墨灰，凶=青黛之类，由 UI 决定） */
export type Luck = 'good' | 'neutral' | 'bad';

export type PillarKey = 'year' | 'month' | 'day' | 'time';

// ───────────────────────── 输入 ─────────────────────────

export interface BirthLocation {
  /** 显示名，如 "广东 广州" "美国 纽约" */
  name: string;
  /** 东经为正，西经为负 */
  longitude: number;
  latitude?: number;
  /**
   * 出生地 IANA 时区，如 'America/New_York'（用 placeToLocation 生成时自动带上）。
   * 缺省时：名称以 台湾/香港/澳门 开头的按当地时区，其余按北京时间（老档案兼容）。
   */
  timeZone?: string;
  /** 自定义地点：当地标准时间相对 UTC 的分钟数（UTC−5 → -300，UTC+5:30 → 330）。设置后忽略 timeZone */
  utcOffset?: number;
  /** 自定义地点：出生时当地正在实行夏令时（钟表比标准时间快 1 小时） */
  dst?: boolean;
  /** 国家/地区代码（ISO 3166-1），如 'CN' 'US'；自定义地点可省略 */
  countryCode?: string;
}

export interface BirthInput {
  name?: string;
  gender: Gender;
  /** 输入的是公历还是农历日期 */
  calendar: 'solar' | 'lunar';
  year: number;
  /** 1-12；农历闰月用 isLeapMonth 标记 */
  month: number;
  day: number;
  /** 仅 calendar = 'lunar' 时有意义 */
  isLeapMonth?: boolean;
  /** 0-23，出生地当地的钟表时间（出生证明上的时间；国内即北京时间） */
  hour: number;
  minute: number;
  /**
   * 不知道出生时辰：按年、月、日三柱（六字）排盘，不排时柱。
   * 此时 hour/minute 只用来确定年月日柱（表单默认填 12:00；出生当天恰好交节时，
   * 「模糊生辰」会给出交节前/后的具体时间）。
   */
  timeUnknown?: boolean;
  /** 出生地；提供后才能做真太阳时校正 */
  location?: BirthLocation;
  /** 是否按真太阳时排盘。默认：有 location 时为 true */
  useTrueSolarTime?: boolean;
  /**
   * 夏令时自动换算（默认 true）：国内 1986–1991 年夏令时期间减 1 小时；
   * 港澳台与海外按当地历史时区数据（IANA tz）自动处理。false 表示填写的时间已是标准时间。
   */
  autoDst?: boolean;
  /**
   * 子时换日规则：
   *  - 'split'：早晚子时，23:00–24:00 日柱仍算当天（默认）
   *  - 'whole'：23:00 即换日，日柱算次日
   */
  ziHourMode?: 'split' | 'whole';
}

// ───────────────────────── 命盘 ─────────────────────────

export interface HiddenGan {
  gan: TianGan;
  wuXing: WuXing;
  shiShen: ShiShen;
}

export interface Pillar {
  key: PillarKey;
  label: '年柱' | '月柱' | '日柱' | '时柱';
  ganZhi: string;
  gan: TianGan;
  zhi: DiZhi;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  ganYinYang: YinYang;
  zhiYinYang: YinYang;
  /** 天干十神；日柱天干为 '日主' */
  ganShiShen: ShiShen | '日主';
  /** 地支藏干（本气在前） */
  hiddenGans: HiddenGan[];
  /** 纳音，如 "海中金" */
  naYin: string;
  /** 十二长生（日主在该地支的状态），如 "长生" "帝旺"，即"星运" */
  diShi: string;
  /** 自坐：本柱天干在本柱地支的十二长生状态 */
  ziZuo: string;
  /** 旬空，如 "戌亥" */
  xunKong: string;
  /** 落在本柱的神煞 */
  shenSha: string[];
}

export interface GanZhiRelation {
  kind: 'gan' | 'zhi';
  type:
    | '天干五合' | '天干相冲'
    | '地支六合' | '地支六冲' | '地支三合' | '地支半合' | '地支三会'
    | '地支相刑' | '地支自刑' | '地支相害' | '地支相破';
  /** 涉及的柱 */
  pillars: PillarKey[];
  /** 如 "乙庚合化金" "子午相冲" "申子辰三合水局" */
  label: string;
  /** 合为吉、冲刑害破为凶，三会为中性 */
  luck: Luck;
  /** 一句话说明，如 "年月柱地支相冲，主动荡变化…，涉及祖上与童年、父母兄弟与青年。" */
  description: string;
}

export interface TimeCorrection {
  /** 用户输入的钟表时间（公历） 'YYYY-MM-DD HH:mm' */
  clockTime: string;
  /** 实际用于排盘的时间 'YYYY-MM-DD HH:mm' */
  usedTime: string;
  dstApplied: boolean;
  trueSolarApplied: boolean;
  /** 真太阳时相对钟表时间的总偏移（分钟，含夏令时），可正可负 */
  offsetMinutes: number;
  /** 给用户看的说明，如 "出生地东经113.3°，真太阳时比北京时间晚 28 分钟" */
  notes: string[];
  /** 与 notes 一一对应的说明种类（dst / lmt / gap / ambiguous / beijing / solar / noPlace） */
  noteKinds?: string[];
  /** 出生地钟表所用时区，如 "UTC+8" "UTC−4（夏令时）"（简体中文；多语言界面请用 zone 自己格式化） */
  zoneText: string;
  /** 时区的结构化信息：offset 出生时钟表的 UTC 偏移（分钟，含夏令时）、std 当时的标准偏移、dst 是否夏令时、lmt 当地尚未采用标准时区 */
  zone: { offset: number; std: number; dst: boolean; lmt: boolean };
  /** 出生时刻对应的北京时间 'YYYY-MM-DD HH:mm'：年柱、月柱按这个时刻与节气比较 */
  beijingTime: string;
  /** 出生地不用北京时间（港澳台、海外、自定义时区） */
  foreign: boolean;
}

export interface WuXingStats {
  /** 八字（4 干 4 支本气）中各五行的个数 */
  count: Record<WuXing, number>;
  /** 加权力量（含藏干、月令加成），用于画柱状图/雷达图 */
  score: Record<WuXing, number>;
  /** score 的百分比，五项加起来 = 100 */
  percent: Record<WuXing, number>;
  /** 八字中完全没有出现的五行（只看天干地支本气 + 藏干） */
  missing: WuXing[];
  strongest: WuXing;
  weakest: WuXing;
}

export type StrengthLevel = '从强' | '身强' | '偏强' | '中和' | '偏弱' | '身弱' | '从弱';

export interface Strength {
  level: StrengthLevel;
  /** 生扶日主的力量占比，0–100，50 左右为中和 */
  score: number;
  /** 得令：月令生扶日主 */
  deLing: boolean;
  /** 得地：地支有根 */
  deDi: boolean;
  /** 得势：天干比劫印星多 */
  deShi: boolean;
  summary: string;
}

export interface Favorable {
  /** 用神（最需要的五行），通常 1 个 */
  yongShen: WuXing[];
  /** 喜神（辅助用神） */
  xiShen: WuXing[];
  /** 忌神 */
  jiShen: WuXing[];
  luckyColors: string[];
  luckyDirections: string[];
  luckyNumbers: number[];
  suitableIndustries: string[];
  /** 取用理由，一两句话 */
  reason: string;
}

export type ReadingKey = 'overview' | 'personality' | 'career' | 'wealth' | 'love' | 'health';

export interface Reading {
  key: ReadingKey;
  /** 如 "性格特点" */
  title: string;
  /** 一句话总结（专业说法），适合放在卡片标题下 */
  summary: string;
  /** 专业版正文（命理术语，UI 标为「原文」或「专业解读」） */
  paragraphs: string[];
  /** 关键词标签，如 ["稳重", "有主见"] */
  tags: string[];
  /** 白话版一句话总结：不用术语，普通人一看就懂 */
  plainSummary: string;
  /** 白话版正文：口语化、以「你」称呼，每段一两句话；UI 默认先展示这一版 */
  plain: string[];
}

export interface LiuNianItem {
  year: number;
  /** 虚岁 */
  age: number;
  ganZhi: string;
  /** 流年天干相对日主的十神 */
  ganShiShen: ShiShen;
  luck: Luck;
  hint: string;
}

export interface DaYunItem {
  index: number;
  /** 起运前的童限为 ''（index 0），UI 可显示为 "童限" */
  ganZhi: string;
  startYear: number;
  endYear: number;
  startAge: number;
  endAge: number;
  ganShiShen?: ShiShen;
  zhiShiShen?: ShiShen;
  luck: Luck;
  hint: string;
  liuNian: LiuNianItem[];
}

export interface YunInfo {
  forward: boolean;
  /** 如 "出生后 3 年 4 个月 2 天起运" */
  startDesc: string;
  /** 起运公历日期 'YYYY-MM-DD' */
  startDate: string;
  daYun: DaYunItem[];
  /** 当前所在大运在 daYun 中的下标，未起运为 0 */
  currentIndex: number;
}

export interface BaziChart {
  version: 1;
  input: BirthInput;
  /** 排盘所用公历时间 'YYYY-MM-DD HH:mm' */
  solarText: string;
  /** 如 "一九九〇年五月廿一 午时" */
  lunarText: string;
  shengXiao: string;
  xingZuo: string;
  timeCorrection: TimeCorrection;
  /** 时辰不详（三柱 / 六字排盘）：pillars 只有年、月、日三柱，mingGong / shenGong 为空串 */
  timeUnknown: boolean;
  /** 四柱；时辰不详时只有三柱（下标 3 不存在） */
  pillars: [Pillar, Pillar, Pillar] | [Pillar, Pillar, Pillar, Pillar];
  dayMaster: {
    gan: TianGan;
    wuXing: WuXing;
    yinYang: YinYang;
    /** 如 "甲木 · 参天大树" */
    title: string;
    description: string;
  };
  taiYuan: string;
  /** 命宫、身宫；时辰不详时为 '' */
  mingGong: string;
  shenGong: string;
  /** 原局干支关系（合冲刑害破），可能为空数组 */
  relations: GanZhiRelation[];
  wuXing: WuXingStats;
  strength: Strength;
  favorable: Favorable;
  readings: Reading[];
  yun: YunInfo;
  /** 排盘提醒（时辰不详、临近交节、临近时辰交界等），UI 放在命盘顶部 */
  notices: ChartNotice[];
  /** 免责声明，UI 必须在结果页底部展示 */
  disclaimer: string;
}

export interface ChartNotice {
  kind: 'timeUnknown' | 'jieQiDay' | 'nearJieQi' | 'nearShiChen';
  /** 白话说明，一两句话 */
  text: string;
  /**
   * 建议对比的出生时间范围：UI 显示「对比可能的命盘」按钮，
   * 把 range 交给「模糊生辰」页（enumerateBirthRange）即可
   */
  range?: { from: BirthMoment; to: BirthMoment; precision: 'hour' | 'day' };
}

// ───────────────────────── 每日运势 ─────────────────────────

export interface Almanac {
  /** 'YYYY-MM-DD' */
  date: string;
  weekday: string;
  lunarText: string;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  yi: string[];
  ji: string[];
  /** 如 "冲马(甲午)煞南" */
  chongSha: string;
  pengZu: string[];
  jiShen: string[];
  xiongSha: string[];
  /** 喜神/财神/福神方位描述 */
  positions: { xi: string; cai: string; fu: string };
  /** 当天的节气（若恰逢）或节日 */
  festivals: string[];
  jieQi?: string;
}

export interface DailyAspect {
  key: 'career' | 'wealth' | 'love' | 'health';
  title: string;
  /** 1–5 星 */
  stars: number;
  text: string;
}

export interface DailyFortune {
  date: string;
  /** 0–100 */
  score: number;
  level: '大吉' | '吉' | '平' | '小凶' | '凶';
  /** 流日天干相对日主的十神 */
  dayShiShen: ShiShen;
  summary: string;
  aspects: DailyAspect[];
  lucky: {
    colors: string[];
    direction: string;
    numbers: number[];
    /** 吉时，如 ["辰时 7-9点", "午时 11-13点"] */
    hours: string[];
  };
  almanac: Almanac;
}

// ───────────────────────── 合婚 ─────────────────────────

export interface HeHunItem {
  key: 'shengXiao' | 'dayGan' | 'dayZhi' | 'wuXing' | 'naYin' | 'yongShen';
  title: string;
  score: number;
  maxScore: number;
  luck: Luck;
  detail: string;
}

export interface HeHunResult {
  /** 0–100 */
  score: number;
  level: '上等婚' | '中上婚' | '中等婚' | '中下婚' | '下等婚';
  summary: string;
  items: HeHunItem[];
  advice: string[];
}

// ───────────────────────── 城市 ─────────────────────────

/** 国内城市（省份 → 城市），老接口，新页面请用 Place */
export interface City {
  province: string;
  name: string;
  longitude: number;
  latitude: number;
}

export type Continent = '亚洲' | '北美洲' | '欧洲' | '大洋洲' | '南美洲' | '非洲';

export interface Country {
  /** ISO 3166-1 代码，如 'US' */
  code: string;
  /** 中文名，如 '美国' */
  name: string;
  nameEn: string;
  continent: Continent;
}

/** 出生地（国内外统一）。用 placeToLocation(place) 转成 BirthLocation 存进档案 */
export interface Place {
  /** 唯一 id，如 'CN:广东:广州' 'US:纽约' */
  id: string;
  /** 城市名，如 '广州' '纽约' */
  name: string;
  /** 英文名（海外城市，搜索用） */
  nameEn?: string;
  /** 国内为省份（如 '广东'、'香港'），海外为国家名（如 '美国'） */
  region: string;
  /** 国家/地区中文名：国内（含港澳台）为 '中国' */
  country: string;
  countryCode: string;
  longitude: number;
  latitude: number;
  /** IANA 时区 */
  timeZone: string;
}

// ───────────────────────── 人生 K 线 ─────────────────────────

export interface LifeYearPoint {
  year: number;
  /** 虚岁 */
  age: number;
  /** 流年干支 */
  ganZhi: string;
  /** 所在大运干支，童限为 '' */
  daYunGanZhi: string;
  /** K 线四价，0–100：open=上一年收盘，close=全年均值，high/low=流月最高/最低 */
  open: number;
  close: number;
  high: number;
  low: number;
  luck: Luck;
  isCurrent: boolean;
  /** 简短提示，如 "正财年 · 收入稳定增长" */
  hint: string;
  /** 12 个流月分数（正月→腊月），用于点开某年后画月度折线 */
  months: { label: string; ganZhi: string; score: number }[];
}

export interface LifeChartData {
  points: LifeYearPoint[];
  currentYear: number;
  peak: { year: number; age: number; score: number };
  trough: { year: number; age: number; score: number };
  /** 一句话概括，如 "人生高点在 2031 年前后（42 岁），当前处于上升通道" */
  summary: string;
}

// ───────────────────────── 运势日历 ─────────────────────────

export interface CalendarDay {
  /** 'YYYY-MM-DD' */
  date: string;
  day: number;
  /** 0=周日 */
  weekday: number;
  score: number;
  level: DailyFortune['level'];
  dayGanZhi: string;
  /** 农历日，如 "初一"；初一显示月份如 "冬月" */
  lunarDay: string;
  /** 节气或节日，可选 */
  mark?: string;
}

export interface MonthFortune {
  year: number;
  month: number;
  days: CalendarDay[];
  bestDays: string[];
  worstDays: string[];
  average: number;
}

// ───────────────────────── 每日灵签 ─────────────────────────

export type LotLevel = '上上签' | '上吉签' | '中吉签' | '中平签' | '下下签';

export interface Lot {
  /** 签号 1–30 */
  no: number;
  /** 如 "第七签 · 春江水暖" */
  title: string;
  level: LotLevel;
  /** 四句七言签诗 */
  poem: [string, string, string, string];
  /** 解曰 */
  explain: string;
  advice: { career: string; wealth: string; love: string; health: string };
}

export interface DailyLot {
  date: string;
  lot: Lot;
  dayGanZhi: string;
  /** 结合个人命盘的一句话提示 */
  personalHint: string;
}

// ───────────────────────── 命格人格（海报用） ─────────────────────────

export interface Persona {
  /** 如 "灯烛之火 · 创意破局者" */
  title: string;
  /** 日主意象，如 "灯烛之火" */
  image: string;
  /** 人格原型，如 "创意破局者" */
  archetype: string;
  /** 一句话签名 */
  motto: string;
  /** 3–5 个关键词 */
  keywords: string[];
  strengths: string[];
  growth: string[];
  /** 五行百分比（海报上画小雷达/条） */
  element: WuXing;
}

// ═════════════════════════ 第五轮新增 ═════════════════════════

// ───────────────────────── 名词解释 ─────────────────────────

export type GlossaryCategory = '天干' | '地支' | '五行' | '十神' | '十二长生' | '神煞' | '术语' | '紫微';

export interface GlossaryEntry {
  term: string;
  category: GlossaryCategory;
  /** 一句话白话解释（20–40 字），用于点按术语弹出的小卡片 */
  short: string;
  /** 稍详细的说明（60–150 字），可选 */
  detail?: string;
  /** 英文内容模式下术语的英文名（中文模式不提供） */
  label?: string;
}

// ───────────────────────── 格局 ─────────────────────────

export interface GeJu {
  /** 如 "正官格" "建禄格" "从财格" */
  name: string;
  kind: '正格' | '建禄月刃' | '从格' | '专旺格';
  /** 取格依据（专业说法），如 "月令午火，本气丁火透出时干" */
  basis: string;
  /** 专业说明 */
  description: string;
  /** 白话说明 */
  plain: string;
  /** 成格质量 */
  quality: '成格' | '有瑕疵' | '破格';
  /** 质量说明（白话），如 "官星有财生、有印护，格局清纯" */
  qualityNote: string;
  keywords: string[];
}

// ───────────────────────── 日柱论命 ─────────────────────────

export interface DayPillarReading {
  /** 如 "丁丑" */
  ganZhi: string;
  /** 如 "丁丑日 · 涧下水" */
  title: string;
  /** 坐下十神（日支本气相对日主） */
  sitting: ShiShen;
  /** 日主在日支的十二长生状态，如 "墓" */
  state: string;
  /** 特殊日柱：魁罡、日贵、日德、阴阳差错、十恶大败、孤鸾等 */
  specials: { name: string; text: string }[];
  /** 专业说法 */
  classic: string;
  /** 白话：性格 / 感情 / 事业 */
  plain: { personality: string; love: string; career: string };
  keywords: string[];
}

// ───────────────────────── 称骨算命 ─────────────────────────

export interface ChengGuPart {
  /** 如 "乙亥年" "五月" "十八日" "午时" */
  label: string;
  /** 重量，单位：钱（1 两 = 10 钱） */
  weight: number;
}

export interface ChengGuResult {
  /** 总重，单位：钱，如 42 表示四两二钱 */
  weight: number;
  /** 如 "四两二钱" */
  weightText: string;
  parts: { year: ChengGuPart; month: ChengGuPart; day: ChengGuPart; hour: ChengGuPart };
  /** 称骨歌原文 */
  poem: string;
  /** 白话解释 */
  plain: string;
  /** 档次（用于上色） */
  luck: Luck;
  /** 算法说明，如 "按农历生日计算，闰月按本月算" */
  note: string;
}

// ───────────────────────── 流年运程 / 流年对比 ─────────────────────────

export type FortuneLevel = DailyFortune['level'];

export interface FortuneAspect {
  key: 'career' | 'wealth' | 'love' | 'health';
  title: string;
  /** 0–100 */
  score: number;
  /** 1–5 星 */
  stars: number;
  /** 白话说明 */
  text: string;
}

export interface MonthFortuneItem {
  /** 1–12，正月 = 1（按节气划分的命理月，不是农历月） */
  index: number;
  /** 如 "正月" */
  label: string;
  ganZhi: string;
  /** 起始节气，如 "立春" */
  jieQi: string;
  /** 本月起止公历日期 'YYYY-MM-DD'（含 start，不含 end） */
  start: string;
  end: string;
  score: number;
  level: FortuneLevel;
  shiShen: ShiShen;
  /** 一句话白话 */
  summary: string;
  /** 本月提醒，如 "适合谈合作，注意控制开销" */
  tip: string;
}

export type TaiSuiRelation = '值太岁' | '冲太岁' | '刑太岁' | '害太岁' | '破太岁';

export interface YearFortune {
  year: number;
  ganZhi: string;
  /** 虚岁 */
  age: number;
  /** 所在大运干支，童限为 '' */
  daYunGanZhi: string;
  shiShen: ShiShen;
  /** 0–100，与人生 K 线同一年的分数一致 */
  score: number;
  level: FortuneLevel;
  /** 本人生肖与流年的太岁关系，没有为空数组 */
  taiSui: TaiSuiRelation[];
  /** 白话总评（2–3 句） */
  summary: string;
  keywords: string[];
  aspects: FortuneAspect[];
  months: MonthFortuneItem[];
  /** 最好 / 最差的月份（MonthFortuneItem.index） */
  bestMonths: number[];
  worstMonths: number[];
  advice: string[];
}

export interface YearCompare {
  a: YearFortune;
  b: YearFortune;
  aspects: {
    key: FortuneAspect['key'];
    title: FortuneAspect['title'];
    a: number;
    b: number;
    better: 'a' | 'b' | 'same';
  }[];
  /** 白话结论 */
  verdict: string;
}

// ───────────────────────── 命盘并排对比 ─────────────────────────

export interface ChartCompareRow {
  key: string;
  /** 如 "日主" "旺衰" "用神" "格局" */
  label: string;
  a: string;
  b: string;
  same: boolean;
}

export interface ChartCompare {
  rows: ChartCompareRow[];
  /** 五行百分比对照 */
  wuXing: { wuXing: WuXing; a: number; b: number }[];
  /** 白话要点：互补、相似、差异 */
  highlights: string[];
}

// ───────────────────────── 双人合盘 ─────────────────────────

/** 合婚另有 computeHeHun；这里是其他关系 */
export type RelationType = 'friend' | 'partner' | 'parentChild' | 'colleague';

export interface RelationItem {
  key: string;
  title: string;
  score: number;
  maxScore: number;
  luck: Luck;
  /** 白话说明 */
  detail: string;
}

export interface RelationResult {
  type: RelationType;
  /** 如 "朋友" "合伙人" "亲子" "同事" */
  typeLabel: string;
  /** 0–100 */
  score: number;
  level: '非常契合' | '比较契合' | '一般' | '需要磨合' | '差异较大';
  /** 白话总评 */
  summary: string;
  items: RelationItem[];
  /** 你们的优势 */
  strengths: string[];
  /** 需要注意 */
  cautions: string[];
  /** 相处建议 */
  advice: string[];
}

// ───────────────────────── 择吉日 ─────────────────────────

export type LuckyEvent =
  | 'marriage' | 'engagement' | 'moving' | 'business' | 'travel'
  | 'contract' | 'renovation' | 'bed' | 'medical' | 'prayer';

export interface LuckyEventInfo {
  key: LuckyEvent;
  /** 如 "结婚" "搬家入宅" */
  label: string;
  /** 黄历里对应的「宜」词，如 ["嫁娶"] */
  yiTerms: string[];
  /** 一句话说明 */
  desc: string;
}

export interface LuckyDay {
  date: string;
  /** 如 "星期六" */
  weekday: string;
  /** 如 "冬月廿三" */
  lunarText: string;
  dayGanZhi: string;
  /** 0–100 */
  score: number;
  level: '大吉' | '吉' | '平';
  /** 如 "青龙（黄道）" */
  tianShen: string;
  /** 建除十二值，如 "成日" */
  zhiXing: string;
  /** 加分理由（白话） */
  reasons: string[];
  /** 注意事项，如 "冲鼠：属鼠的人不宜" */
  warnings: string[];
  isWeekend: boolean;
  /** 法定节假日名（放假日） */
  holiday?: string;
}

export interface LuckyDaysResult {
  event: LuckyEventInfo;
  from: string;
  to: string;
  /** 按日期升序，只含「宜」该事、且不冲当事人的日子 */
  days: LuckyDay[];
  /** 算法说明（白话） */
  note: string;
}

// ───────────────────────── 万年历 / 犯太岁 ─────────────────────────

export interface CalendarCell {
  date: string;
  day: number;
  /** 0 = 周日 */
  weekday: number;
  /** 是否属于当前月（月历网格首尾会补上下月的日子） */
  inMonth: boolean;
  isToday: boolean;
  /** 农历日，如 "初一" "廿三" */
  lunarDay: string;
  /** 农历月，如 "冬月" "闰六月" */
  lunarMonth: string;
  jieQi?: string;
  /** 传统节日 + 公历节日 */
  festivals: string[];
  /** 法定节假日：放假或调休上班 */
  holiday?: { name: string; work: boolean };
  dayGanZhi: string;
  /** 黄历宜 / 忌（前 4 项） */
  yi: string[];
  ji: string[];
  tianShenType: '黄道' | '黑道';
}

export interface MonthCalendar {
  year: number;
  month: number;
  /** 一周从周几开始：0 = 周日，1 = 周一 */
  weekStartsOn: 0 | 1;
  /** 5 或 6 周 × 7 天 */
  cells: CalendarCell[];
  /** 本月节气 */
  jieQi: { name: string; date: string; time: string }[];
  yearGanZhi: string;
  shengXiao: string;
}

export interface TaiSuiItem {
  zhi: DiZhi;
  shengXiao: string;
  relations: TaiSuiRelation[];
  /** 影响程度：值/冲为 high，刑为 mid，害/破为 low */
  level: 'high' | 'mid' | 'low' | 'none';
  /** 白话建议 */
  text: string;
}

export interface TaiSuiYear {
  year: number;
  ganZhi: string;
  shengXiao: string;
  /** 十二生肖，按子鼠 → 亥猪 */
  items: TaiSuiItem[];
  /** 如 "2027 丁未年：属羊值太岁，属牛冲太岁……" */
  summary: string;
}

// ───────────────────────── 姓名测试 ─────────────────────────

export type NameLuck = '大吉' | '吉' | '半吉' | '凶' | '大凶';

export interface NameChar {
  char: string;
  /** 繁体（康熙字典）字形，用于算笔画 */
  traditional: string;
  /** 康熙笔画 */
  strokes: number;
}

export interface WuGeItem {
  key: 'tian' | 'ren' | 'di' | 'wai' | 'zong';
  title: '天格' | '人格' | '地格' | '外格' | '总格';
  number: number;
  wuXing: WuXing;
  luck: NameLuck;
  /** 该数的白话含义 */
  meaning: string;
  /** 这一格管什么，如 "人格：主性格与一生核心运势" */
  role: string;
}

export interface NameAnalysis {
  surname: NameChar[];
  given: NameChar[];
  wuGe: WuGeItem[];
  sanCai: { config: string; luck: NameLuck; text: string };
  /** 提供命盘时：名字五行与八字喜用的配合 */
  baZi?: { yongShen: WuXing[]; match: Luck; text: string };
  /** 0–100 */
  score: number;
  /** 白话总评 */
  summary: string;
  /** 查不到笔画的字（结果不可靠时提示用户） */
  unknownChars: string[];
}

// ───────────────────────── 紫微斗数 ─────────────────────────

export interface ZiWeiStar {
  name: string;
  type: 'major' | 'minor';
  /** 亮度：庙 旺 得 利 平 不 陷 */
  brightness?: string;
  /** 生年四化 */
  mutagen?: '禄' | '权' | '科' | '忌';
}

export interface ZiWeiPalace {
  /** 宫名：命宫 兄弟 夫妻 子女 财帛 疾厄 迁移 交友 官禄 田宅 福德 父母 */
  name: string;
  ganZhi: string;
  /** 本宫地支（排 4×4 星盘用） */
  zhi: DiZhi;
  isBodyPalace: boolean;
  majorStars: ZiWeiStar[];
  minorStars: ZiWeiStar[];
  /** 杂曜（只给名字） */
  adjectiveStars: string[];
  /** 大限虚岁范围 */
  decadal: [number, number];
  changSheng: string;
  /** 本宫白话解读（一两句） */
  plain: string;
}

export interface ZiWeiChart {
  /** 五行局，如 "火六局" */
  fiveElementsClass: string;
  /** 命主星、身主星 */
  soul: string;
  body: string;
  lunarDate: string;
  /** 如 "午时" */
  time: string;
  soulZhi: DiZhi;
  bodyZhi: DiZhi;
  /** 12 宫，从命宫开始按宫序排列 */
  palaces: ZiWeiPalace[];
  current: {
    /** 当前大限所在宫名 */
    decadalPalace: string;
    decadalRange: [number, number];
    yearlyGanZhi: string;
    /** 流年四化星，按 禄权科忌 顺序 */
    yearlyMutagen: string[];
    nominalAge: number;
  };
  /** 白话总览（3–5 条） */
  summary: string[];
}

// ═════════════════════════ 第六轮新增 ═════════════════════════

// ───────────────────────── 模糊生辰（时间范围 → 所有可能的命盘） ─────────────────────────

/** 范围的一端 */
export interface BirthMoment {
  calendar: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  /** 仅农历有意义 */
  isLeapMonth?: boolean;
  /** 不填：起点按当天 00:00，终点按当天 23:59 */
  hour?: number;
  minute?: number;
}

export interface BirthRangeInput {
  gender: Gender;
  name?: string;
  location?: BirthLocation;
  useTrueSolarTime?: boolean;
  autoDst?: boolean;
  ziHourMode?: 'split' | 'whole';
  from: BirthMoment;
  to: BirthMoment;
  /**
   * 'hour'：细到时辰，列出四柱（八字）的每种可能，最长 7 天；
   * 'day'：只看年、月、日三柱（六字），用于连哪天出生都不确定、也不知道时辰的情况，最长 1 年
   */
  precision: 'hour' | 'day';
}

export interface BirthCandidate {
  /** 序号，从 1 开始 */
  no: number;
  /** 这种命盘对应的钟表时间段（首尾都含），'YYYY-MM-DD HH:mm' */
  from: string;
  to: string;
  /** 给人看的时间段，如 "5月3日 03:00–04:59" "5月3日 全天" */
  label: string;
  /** 所在时辰（按排盘用时间），如 "寅时"；precision = 'day' 时为空 */
  shiChen?: string;
  /** 三柱或四柱干支 */
  ganZhi: string[];
  /** 选中后可直接建档的输入（取时间段的中点）；precision = 'day' 时 timeUnknown = true */
  input: BirthInput;
  chart: BaziChart;
  /** 一句话特征，如 "丙火日主 · 身强 · 喜土金 · 七杀格" */
  headline: string;
  /** 白话性格（取自命盘白话解读） */
  personality: string;
  /** 时柱白话：这个时辰对性格、子女、晚年的影响（precision = 'hour'） */
  hourHint?: string;
  /** 民间定时辰参考：头顶发旋、睡姿、兄弟排行（precision = 'hour'，仅供参考） */
  folkHints?: string[];
  /** 与上一种相比变了什么，如 ["时柱 丙寅 → 丁卯"]；第一种为空数组 */
  changes: string[];
}

export interface CandidateRow {
  key: string;
  label: string;
  /** 与 candidates 一一对应 */
  values: string[];
  /** 各候选之间是否不同（UI 高亮） */
  differs: boolean;
}

export interface BirthRangeResult {
  /** 范围说明，如 "1990年5月3日 01:00 至 05:00" */
  rangeText: string;
  candidates: BirthCandidate[];
  /** 在范围内会变化的柱 */
  varying: PillarKey[];
  /** 白话总结：有几种可能、差别大不大、该重点看什么 */
  summary: string;
  /** 范围内的交节、换日等说明，如 "4月5日 03:13 交清明，月柱 庚辰 → 辛巳" */
  notes: string[];
  /** 对比表 */
  table: CandidateRow[];
  /** 可能性太多时只返回前若干种（hour 最多 48 种，day 最多 62 种），UI 提示缩小范围 */
  truncated: boolean;
}
