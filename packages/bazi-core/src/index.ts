export * from './types';
export { computeChart, getZiHourInfo, BirthInputError, DISCLAIMER } from './chart';
export type { BirthErrorCode, ComputeOptions, ZiHourInfo } from './chart';
export { computeDaily, getAlmanac } from './daily';
export { computeHeHun } from './hehun';
export {
  CITIES,
  PROVINCES,
  citiesOfProvince,
  searchCities,
  cityLabel,
  // 第六轮：全球出生地
  CHINA_PLACES,
  WORLD_PLACES,
  COUNTRIES,
  CONTINENTS,
  POPULAR_COUNTRY_CODES,
  countriesOfContinent,
  citiesOfCountry,
  placesOfProvince,
  getCountry,
  searchPlaces,
  placeLabel,
  placeToLocation,
  customLocation,
  UTC_OFFSETS,
  guessUtcOffset,
  describeLocation,
  formatUtcOffset,
} from './cities';
export { SHEN_SHA_DESC } from './shensha';
export { STRENGTH_BANDS } from './analysis';
export { getLunarYearMonths, lunarToSolar, lunarDayLabel } from './lunarCalendar';
export { computeMonthFortune } from './daily';
export { computeLifeChart, liuYueGanZhi } from './lifeChart';
export { drawDailyLot, LOTS } from './lot';
export { computePersona } from './persona';
export { describeChartForAI } from './aiContext';
export type { LunarMonthInfo } from './lunarCalendar';
export { DAY_MASTER_PROFILE } from './readings';
export { GANS, ZHIS, WUXINGS, GAN_WUXING, ZHI_WUXING, SHI_CHEN, WUXING_COLORS } from './constants';
export { GLOSSARY, explainTerm } from './glossary';
// ── 第五轮新增
export { computeGeJu } from './geju';
export { computeDayPillar } from './dayPillar';
export { computeChengGu, weightText } from './chengGu';
export { computeYearFortune, compareYears, yearLevel } from './yearFortune';
export { compareCharts, computeRelation } from './compare';
export { getMonthCalendar, findLuckyDays, LUCKY_EVENTS } from './calendar';
export { getTaiSuiYear, personalTaiSui, taiSuiRelations } from './taiSui';
export { analyzeName, splitName, numberWuXing } from './nameTest';
export { computeZiWei } from './ziwei';
export { DAY_MASTER_PLAIN, STRENGTH_PLAIN, WUXING_PLAIN } from './plainText';
// ── 第六轮新增
export { enumerateBirthRange, wholeDayRange, HOUR_SHISHEN_PLAIN, MAX_CANDIDATES } from './birthRange';
export { toHant } from './hant';
// ── 多语言内容（英文）
export { setContentLang, contentLang, withContentLang, type ContentLang } from './lang';
export {
  termEn,
  termEnOrUndefined,
  ganZhiEn,
  dayMasterEn,
  lunarMonthEn,
  GAN_EN,
  ZHI_EN,
  WUXING_EN,
  SHI_SHEN_EN,
  ZODIAC_EN,
  BRIGHTNESS_EN,
  MUTAGEN_EN,
  NAYIN_EN,
  GE_JU_EN,
  PALACE_EN,
  ZIWEI_STAR_EN,
} from './en/terms';
export {
  placeDisplayName,
  placeLabelEn,
  locationName,
  locationNameEn,
  countryDisplayName,
  continentDisplayName,
  provinceDisplayName,
} from './cities';
export { disclaimerText } from './chart';
export { glossaryEntries } from './glossary';
export { lots } from './lot';
export { luckyEvents } from './calendar';
