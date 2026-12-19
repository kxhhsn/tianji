/**
 * 常用命理术语的译名（非中文界面在中文术语旁边加注）。
 * 范围：五行、阴阳、天干地支（拼音/音译）、生肖、十神、身强身弱、运势等级、四柱名称、吉凶。
 * 其余术语的英文名在核心库 en/terms.ts（termEnOrUndefined），这里查不到时自动退回英文。
 */
import { BRIGHTNESS_EN, MUTAGEN_EN, ZIWEI_STAR_EN, termEnOrUndefined } from '@mim/bazi-core';

import type { AppLocale } from './locales';

type Tr = [en: string, fr: string, es: string, ru: string, ar: string];

const TERMS: Record<string, Tr> = {
  // 五行
  木: ['Wood', 'Bois', 'Madera', 'Дерево', 'الخشب'],
  火: ['Fire', 'Feu', 'Fuego', 'Огонь', 'النار'],
  土: ['Earth', 'Terre', 'Tierra', 'Земля', 'التراب'],
  金: ['Metal', 'Métal', 'Metal', 'Металл', 'المعدن'],
  水: ['Water', 'Eau', 'Agua', 'Вода', 'الماء'],
  五行: ['Five Elements', 'Cinq éléments', 'Cinco elementos', 'Пять стихий', 'العناصر الخمسة'],
  // 阴阳
  阴: ['Yin', 'Yin', 'Yin', 'Инь', 'ين'],
  阳: ['Yang', 'Yang', 'Yang', 'Ян', 'يانغ'],
  // 天干（拼音；俄语用巴拉第转写，阿拉伯语用音译）
  甲: ['Jiǎ', 'Jiǎ', 'Jiǎ', 'Цзя', 'جيا'],
  乙: ['Yǐ', 'Yǐ', 'Yǐ', 'И', 'يي'],
  丙: ['Bǐng', 'Bǐng', 'Bǐng', 'Бин', 'بينغ'],
  丁: ['Dīng', 'Dīng', 'Dīng', 'Дин', 'دينغ'],
  戊: ['Wù', 'Wù', 'Wù', 'У', 'وو'],
  己: ['Jǐ', 'Jǐ', 'Jǐ', 'Цзи', 'جي'],
  庚: ['Gēng', 'Gēng', 'Gēng', 'Гэн', 'غنغ'],
  辛: ['Xīn', 'Xīn', 'Xīn', 'Синь', 'شين'],
  壬: ['Rén', 'Rén', 'Rén', 'Жэнь', 'رن'],
  癸: ['Guǐ', 'Guǐ', 'Guǐ', 'Гуй', 'غوي'],
  // 地支
  子: ['Zǐ', 'Zǐ', 'Zǐ', 'Цзы', 'زي'],
  丑: ['Chǒu', 'Chǒu', 'Chǒu', 'Чоу', 'تشو'],
  寅: ['Yín', 'Yín', 'Yín', 'Инь', 'ين'],
  卯: ['Mǎo', 'Mǎo', 'Mǎo', 'Мао', 'ماو'],
  辰: ['Chén', 'Chén', 'Chén', 'Чэнь', 'تشن'],
  巳: ['Sì', 'Sì', 'Sì', 'Сы', 'سي'],
  午: ['Wǔ', 'Wǔ', 'Wǔ', 'У', 'وو'],
  未: ['Wèi', 'Wèi', 'Wèi', 'Вэй', 'وي'],
  申: ['Shēn', 'Shēn', 'Shēn', 'Шэнь', 'شن'],
  酉: ['Yǒu', 'Yǒu', 'Yǒu', 'Ю', 'يو'],
  戌: ['Xū', 'Xū', 'Xū', 'Сюй', 'شو'],
  亥: ['Hài', 'Hài', 'Hài', 'Хай', 'هاي'],
  // 生肖
  鼠: ['Rat', 'Rat', 'Rata', 'Крыса', 'الفأر'],
  牛: ['Ox', 'Bœuf', 'Buey', 'Бык', 'الثور'],
  虎: ['Tiger', 'Tigre', 'Tigre', 'Тигр', 'النمر'],
  兔: ['Rabbit', 'Lapin', 'Conejo', 'Кролик', 'الأرنب'],
  龙: ['Dragon', 'Dragon', 'Dragón', 'Дракон', 'التنين'],
  蛇: ['Snake', 'Serpent', 'Serpiente', 'Змея', 'الثعبان'],
  马: ['Horse', 'Cheval', 'Caballo', 'Лошадь', 'الحصان'],
  羊: ['Goat', 'Chèvre', 'Cabra', 'Коза', 'الماعز'],
  猴: ['Monkey', 'Singe', 'Mono', 'Обезьяна', 'القرد'],
  鸡: ['Rooster', 'Coq', 'Gallo', 'Петух', 'الديك'],
  狗: ['Dog', 'Chien', 'Perro', 'Собака', 'الكلب'],
  猪: ['Pig', 'Cochon', 'Cerdo', 'Свинья', 'الخنزير'],
  // 十神
  比肩: ['Companion', 'Compagnon', 'Compañero', 'Товарищ', 'الرفيق'],
  劫财: ['Rob Wealth', 'Voleur de richesse', 'Robo de riqueza', 'Грабитель богатства', 'سالب الثروة'],
  食神: ['Eating God', 'Dieu de la nourriture', 'Dios de la comida', 'Бог еды', 'إله الطعام'],
  伤官: ['Hurting Officer', 'Officier blessant', 'Oficial herido', 'Ранящий чиновник', 'المسؤول الجارح'],
  偏财: ['Indirect Wealth', 'Richesse indirecte', 'Riqueza indirecta', 'Непрямое богатство', 'الثروة غير المباشرة'],
  正财: ['Direct Wealth', 'Richesse directe', 'Riqueza directa', 'Прямое богатство', 'الثروة المباشرة'],
  七杀: ['Seven Killings', 'Sept tueurs', 'Siete asesinos', 'Семь убийц', 'القتلة السبعة'],
  正官: ['Direct Officer', 'Officier direct', 'Oficial directo', 'Прямой чиновник', 'المسؤول المباشر'],
  偏印: ['Indirect Resource', 'Ressource indirecte', 'Recurso indirecto', 'Непрямой ресурс', 'المورد غير المباشر'],
  正印: ['Direct Resource', 'Ressource directe', 'Recurso directo', 'Прямой ресурс', 'المورد المباشر'],
  日主: ['Day Master', 'Maître du jour', 'Maestro del día', 'Хозяин дня', 'سيد اليوم'],
  // 身强身弱
  从强: ['Dominant', 'Dominant', 'Dominante', 'Доминирующий', 'مهيمن'],
  身强: ['Strong', 'Fort', 'Fuerte', 'Сильный', 'قوي'],
  偏强: ['Somewhat strong', 'Plutôt fort', 'Algo fuerte', 'Скорее сильный', 'قوي نسبيًا'],
  中和: ['Balanced', 'Équilibré', 'Equilibrado', 'Сбалансированный', 'متوازن'],
  偏弱: ['Somewhat weak', 'Plutôt faible', 'Algo débil', 'Скорее слабый', 'ضعيف نسبيًا'],
  身弱: ['Weak', 'Faible', 'Débil', 'Слабый', 'ضعيف'],
  从弱: ['Yielding', 'Cédant', 'Cedente', 'Уступающий', 'تابع'],
  // 运势等级、吉凶
  大吉: ['Excellent', 'Excellent', 'Excelente', 'Отлично', 'ممتاز'],
  吉: ['Good', 'Bon', 'Bueno', 'Хорошо', 'جيد'],
  平: ['Fair', 'Moyen', 'Normal', 'Нормально', 'عادي'],
  小凶: ['Low', 'Peu favorable', 'Poco favorable', 'Неблагоприятно', 'غير مواتٍ قليلًا'],
  凶: ['Poor', 'Défavorable', 'Desfavorable', 'Плохо', 'غير مواتٍ'],
  // 四柱
  年柱: ['Year pillar', 'Pilier de l’année', 'Pilar del año', 'Столп года', 'عمود السنة'],
  月柱: ['Month pillar', 'Pilier du mois', 'Pilar del mes', 'Столп месяца', 'عمود الشهر'],
  日柱: ['Day pillar', 'Pilier du jour', 'Pilar del día', 'Столп дня', 'عمود اليوم'],
  时柱: ['Hour pillar', 'Pilier de l’heure', 'Pilar de la hora', 'Столп часа', 'عمود الساعة'],
  八字: ['Four Pillars (BaZi)', 'Quatre piliers (BaZi)', 'Cuatro pilares (BaZi)', 'Четыре столпа (Бацзы)', 'الأعمدة الأربعة (باتسي)'],
  大运: ['Luck period', 'Cycle de chance', 'Ciclo de suerte', 'Период удачи', 'دورة الحظ'],
  流年: ['Annual luck', 'Chance annuelle', 'Suerte anual', 'Годовая удача', 'حظ السنة'],
  用神: ['Useful element', 'Élément utile', 'Elemento útil', 'Полезная стихия', 'العنصر النافع'],
  喜神: ['Favorable element', 'Élément favorable', 'Elemento favorable', 'Благоприятная стихия', 'العنصر المواتي'],
  忌神: ['Unfavorable element', 'Élément défavorable', 'Elemento desfavorable', 'Неблагоприятная стихия', 'العنصر غير المواتي'],
};

const IDX: Record<Exclude<AppLocale, 'zh-Hans' | 'zh-Hant'>, number> = { en: 0, fr: 1, es: 2, ru: 3, ar: 4 };

/**
 * 术语译名；中文界面返回 undefined。
 * 本表没有收录的术语（纳音、神煞、格局、星曜、宜忌……）用核心库的英文名（termEnOrUndefined），
 * 法、西、俄、阿语界面也退回英文名（这些语言的命理内容本来就是英文）。
 */
export function termLabel(locale: AppLocale, term: string): string | undefined {
  if (locale === 'zh-Hans' || locale === 'zh-Hant') return undefined;
  const direct = TERMS[term]?.[IDX[locale]];
  if (direct) return direct;
  // 干支组合 '甲子' → 'Jiǎ-Zǐ'（与单字译名一致，带声调）
  if (term.length === 2 && TERMS[term[0]] && TERMS[term[1]] && /^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(term))
    return `${TERMS[term[0]][IDX[locale]]}-${TERMS[term[1]][IDX[locale]]}`;
  return termEnOrUndefined(term);
}

/** 紫微星曜亮度（庙旺得利平不陷）的译名；与吉凶「平」、黄历「忌」等同字术语区分 */
export function brightnessLabel(locale: AppLocale, b: string): string {
  if (locale === 'zh-Hans' || locale === 'zh-Hant') return b;
  return BRIGHTNESS_EN[b] ?? b;
}

/** 紫微星曜名：'七杀' → 'Qi Sha'（不是十神的 Seven Killings）；其他星用星曜表，查不到再用通用术语 */
export function starLabel(locale: AppLocale, name: string): string {
  if (locale === 'zh-Hans' || locale === 'zh-Hant') return name;
  return ZIWEI_STAR_EN[name] ?? termLabel(locale, name) ?? name;
}

/** 紫微四化（禄权科忌）的译名 */
export function mutagenLabel(locale: AppLocale, m: string): string {
  if (locale === 'zh-Hans' || locale === 'zh-Hant') return m;
  return MUTAGEN_EN[m] ?? m;
}

/**
 * 术语显示名：中文界面原样返回；其他语言返回译名（内容已是外文，不再并列中文），没有译名时返回原词。
 * 需要中外文并列（如术语解释卡片的标题）时用 termBilingual()。
 */
export function termWithLabel(locale: AppLocale, term: string, sep = ' · '): string {
  void sep;
  return termLabel(locale, term) ?? term;
}

/** "七杀 · Seven Killings"：中外文并列；中文界面只返回原词 */
export function termBilingual(locale: AppLocale, term: string, sep = ' · '): string {
  const label = termLabel(locale, term);
  return label ? `${term}${sep}${label}` : term;
}

const HOUR_WORD: Record<'en' | 'fr' | 'es' | 'ru' | 'ar', (pinyin: string, part?: 'early' | 'late') => string> = {
  en: (p, part) => `${part === 'early' ? 'Early ' : part === 'late' ? 'Late ' : ''}${p} hour`,
  fr: (p, part) => `heure ${p}${part === 'early' ? ' (début)' : part === 'late' ? ' (fin)' : ''}`,
  es: (p, part) => `hora ${p}${part === 'early' ? ' temprana' : part === 'late' ? ' tardía' : ''}`,
  ru: (p, part) => `${part === 'early' ? 'ранний ' : part === 'late' ? 'поздний ' : ''}час ${p}`,
  ar: (p, part) => `ساعة ${p}${part === 'early' ? ' المبكرة' : part === 'late' ? ' المتأخرة' : ''}`,
};

/**
 * 时辰名的译名：'寅时' → 'Yín hour'，'早子时' → 'Early Zǐ hour'，'晚子时' → 'Late Zǐ hour'。
 * 中文界面原样返回（繁體请再过 tc）；认不出的原样返回。
 */
export function shiChenLabel(locale: AppLocale, name: string): string {
  if (locale === 'zh-Hans' || locale === 'zh-Hant') return name;
  const m = /^(早|晚)?([子丑寅卯辰巳午未申酉戌亥])时$/.exec(name);
  if (!m) return name;
  const pinyin = TERMS[m[2]][IDX[locale]];
  return HOUR_WORD[locale](pinyin, m[1] === '早' ? 'early' : m[1] === '晚' ? 'late' : undefined);
}
