const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;

/** 用户输入的人名（不翻译） */
const USER_NAMES = /^[张三伟明欧阳娜李白王小張偉陽歐]+$/;

/**
 * 术语标识字段：数据里始终是中文（逻辑靠它们判断），界面用 termEn()/f.term() 显示译名。
 * 其余字段都是给人看的文字，英文模式下必须是英文。
 */
export const ID_PATHS: RegExp[] = [
  /\.(gan|zhi|ganZhi|dayGanZhi|monthGanZhi|yearGanZhi|daYunGanZhi|yearlyGanZhi|splitDayGanZhi|wholeDayGanZhi|mingGong|shenGong|taiYuan|xunKong|bodyZhi|soulZhi)(\[\])?$/,
  /\.(wuXing|ganWuXing|zhiWuXing|yinYang|ganYinYang|zhiYinYang|element|strongest|weakest|missing\[\]|yongShen\[\]|xiShen\[\])$/,
  /^chart\.favorable\.(jiShen\[\]|luckyColors\[\]|luckyDirections\[\]|suitableIndustries\[\])$/,
  /\.(shiShen|ganShiShen|zhiShiShen|dayShiShen|sitting|state|naYin|diShi|ziZuo|changSheng|shiChen|shengXiao|tianShenType)$/,
  /\.shenSha\[\]$/,
  /^(chart\.strength|daily|month\.days\[\]|year|yearCmp\.[ab]|year\.months\[\]|yearCmp\.[ab]\.months\[\]|lot\.lot|lots\[\]|lucky\.days\[\])\.level$/,
  /^chart\.pillars\[\]\.label$/,
  /^chart\.relations\[\]\.type$/,
  /^chart\.input\./,
  /^places\[\]\[\]$/,
  /^taiSui\.(zhi|relations\[\])$/,
  /^taiSuiYear\[\]\.items\[\]\.(zhi|relations\[\])$/,
  /^(year|yearCmp\.[ab])\.taiSui\[\]$/,
  /^(explain|glossary)\[\]\.(term|category)$/,
  /\.yiTerms\[\]$/,
  /^daily\.lucky\.(colors\[\]|direction)$/,
  /^names?(\[\])?\.(baZi\.yongShen\[\]|sanCai\.config|sanCai\.luck|wuGe\[\]\.luck|wuGe\[\]\.title|chars\[\]\.char|chars\[\]\.trad)$/,
  /^geju\.(name|kind|quality)$/,
  /^dayPillar\.specials\[\]\.name$/,
  /^(relation|hehun)\.level$/,
  /^ziwei\.(palaces\[\]\.name|palaces\[\]\.(majorStars|minorStars)\[\]\.(name|brightness|mutagen)|palaces\[\]\.adjectiveStars\[\]|soul|body|time|fiveElementsClass|current\.decadalPalace|current\.yearlyMutagen\[\])$/,
  /^(year|yearCmp\.[ab])\.months\[\]\.jieQi$/,
];
const norm = (p: string) =>
  p.replace(/^range\d\.candidates\[\]\.chart\./, 'chart.').replace(/^(hehun|compare|relation)\.(a|b)\./, 'chart.');

export function leaksOf(v: unknown, path: string, out: string[]) {
  if (typeof v === 'string') {
    // 用户输入的人名可以出现在英文句子里
    const text = v.replace(/张三|张伟明|欧阳娜娜|李白|王小明/g, '');
    if (CJK.test(text) && !USER_NAMES.test(v) && !ID_PATHS.some((r) => r.test(norm(path)))) out.push(`${norm(path)}: ${v.slice(0, 80)}`);
  } else if (Array.isArray(v)) v.forEach((x) => leaksOf(x, `${path}[]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'noteKinds') leaksOf(x, `${path}.${k}`, out);
}

