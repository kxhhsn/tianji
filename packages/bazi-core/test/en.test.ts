import { describe, expect, it } from 'vitest';
import { setContentLang } from '../src/lang';
import { DAY_MASTER_PLAIN, STRENGTH_PLAIN, WUXING_PLAIN, SHI_SHEN_PLAIN, CAREER_PLAIN, SHEN_SHA_PLAIN } from '../src/plainText';
import { SHEN_SHA_DESC } from '../src/shensha';
import { GLOSSARY } from '../src/glossary';
import { DAY_MASTER_PROFILE, SHI_SHEN_TRAIT, CAREER_BY_GROUP } from '../src/readings';
import { WUXING_ORGANS } from '../src/constants';
import { GEJU_TEXT } from '../src/geju';
import { SHI_SHEN_THEME } from '../src/yun';
import { LEVEL_WORD, SS_THEME, ASPECT_TEXT } from '../src/yearFortune';
import { DAILY_ASPECT_TEXT } from '../src/daily';
import { ARCHETYPE } from '../src/persona';
import { LOT_RAW } from '../src/lot';
import { SONGS } from '../src/chengGu';
import { SPECIAL_DAYS, SITTING, STATE_PLAIN } from '../src/dayPillar';
import { SHU_LI, ROLE } from '../src/nameTest';
import { PALACE_MEANING, MAJOR, SUBJECT } from '../src/ziwei';
import { TAI_SUI_TEXT } from '../src/taiSui';
import { TYPE_LABEL, ADVICE } from '../src/compare';
import { FOLK, HOUR_SHISHEN_PLAIN } from '../src/birthRange';
import { LUCKY_EVENTS, ZHI_XING } from '../src/calendar';
import * as P from '../src/en/plainText';
import * as SS from '../src/en/shensha';
import * as G from '../src/en/glossary';
import * as R from '../src/en/readings';
import * as F from '../src/en/fortune';
import * as LOT from '../src/en/lot';
import * as D from '../src/en/dayPillar';
import * as A from '../src/en/almanac';
import * as M from '../src/en/misc';
import { termEnOrUndefined } from '../src/en/terms';
import { buildCorpus } from './corpus';
import { leaksOf } from './enLeaks';
import vocab from './almanac-vocab.json';

const CJK = /[㐀-鿿豈-﫿]/;

/** 所有叶子字符串非空、不含汉字 */
function texts(path: string, v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') {
    if (!v.trim()) out.push(`${path}: empty`);
    else if (CJK.test(v)) out.push(`${path}: ${v}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => texts(`${path}[${i}]`, x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) texts(`${path}.${k}`, x, out);
  return out;
}

function sameKeys(name: string, zh: object, en: object) {
  expect(Object.keys(en ?? {}).sort(), `${name} 键不一致`).toEqual(Object.keys(zh).sort());
  expect(texts(name, en), `${name} 有空值或汉字`).toEqual([]);
}

describe('英文静态表：完整、无汉字', () => {
  it('plainText', () => {
    sameKeys('DAY_MASTER_PLAIN_EN', DAY_MASTER_PLAIN, P.DAY_MASTER_PLAIN_EN);
    sameKeys('STRENGTH_PLAIN_EN', STRENGTH_PLAIN, P.STRENGTH_PLAIN_EN);
    sameKeys('WUXING_PLAIN_EN', WUXING_PLAIN, P.WUXING_PLAIN_EN);
    sameKeys('SHI_SHEN_PLAIN_EN', SHI_SHEN_PLAIN, P.SHI_SHEN_PLAIN_EN);
    sameKeys('CAREER_PLAIN_EN', CAREER_PLAIN, P.CAREER_PLAIN_EN);
    sameKeys('SHEN_SHA_PLAIN_EN', SHEN_SHA_PLAIN, P.SHEN_SHA_PLAIN_EN);
    for (const s of Object.keys(SHI_SHEN_PLAIN))
      for (const male of [true, false]) expect(texts(`spousePlainEn(${s})`, P.spousePlainEn(s as never, male))).toEqual([]);
  });
  it('shensha / glossary', () => {
    sameKeys('SHEN_SHA_DESC_EN', SHEN_SHA_DESC, SS.SHEN_SHA_DESC_EN);
    const zh = GLOSSARY.filter((e) => e.category !== '神煞');
    expect(Object.keys(G.GLOSSARY_EN ?? {}).sort()).toEqual([...new Set(zh.map((e) => e.term))].sort());
    expect(texts('GLOSSARY_EN', G.GLOSSARY_EN)).toEqual([]);
    for (const e of zh) expect(Boolean(G.GLOSSARY_EN[e.term]?.[1]), `${e.term} detail`).toBe(Boolean(e.detail));
  });
  it('术语英文名（Claude）', () => {
    const noName = GLOSSARY.map((e) => e.term).filter((t) => !termEnOrUndefined(t));
    expect(noName, '术语缺英文名（en/terms.ts）').toEqual([]);
  });
  it('readings / fortune', () => {
    sameKeys('DAY_MASTER_PROFILE_EN', DAY_MASTER_PROFILE, R.DAY_MASTER_PROFILE_EN);
    sameKeys('SHI_SHEN_TRAIT_EN', SHI_SHEN_TRAIT, R.SHI_SHEN_TRAIT_EN);
    sameKeys('CAREER_BY_GROUP_EN', CAREER_BY_GROUP, R.CAREER_BY_GROUP_EN);
    sameKeys('WUXING_ORGANS_EN', WUXING_ORGANS, R.WUXING_ORGANS_EN);
    for (const s of Object.keys(SHI_SHEN_TRAIT))
      for (const male of [true, false]) expect(texts(`spousePalaceTextEn(${s})`, R.spousePalaceTextEn(s as never, male))).toEqual([]);
    sameKeys('GEJU_TEXT_EN', GEJU_TEXT, F.GEJU_TEXT_EN);
    sameKeys('SHI_SHEN_THEME_EN', SHI_SHEN_THEME, F.SHI_SHEN_THEME_EN);
    sameKeys('LEVEL_WORD_EN', LEVEL_WORD, F.LEVEL_WORD_EN);
    sameKeys('SS_THEME_EN', SS_THEME, F.SS_THEME_EN);
    sameKeys('ASPECT_TEXT_EN', ASPECT_TEXT, F.ASPECT_TEXT_EN);
    sameKeys('DAILY_ASPECT_TEXT_EN', DAILY_ASPECT_TEXT, F.DAILY_ASPECT_TEXT_EN);
    sameKeys('ARCHETYPE_EN', ARCHETYPE, F.ARCHETYPE_EN);
  });
  it('lot / chengGu', () => {
    expect(LOT.LOTS_EN.length).toBe(LOT_RAW.length);
    expect(texts('LOTS_EN', LOT.LOTS_EN)).toEqual([]);
    sameKeys('SONGS_EN', SONGS, LOT.SONGS_EN);
  });
  it('dayPillar / nameTest / ziwei', () => {
    sameKeys('SPECIAL_DAYS_EN', Object.fromEntries(SPECIAL_DAYS.map((d) => [d.name, d.text])), D.SPECIAL_DAYS_EN);
    sameKeys('SITTING_EN', SITTING, D.SITTING_EN);
    sameKeys('STATE_PLAIN_EN', STATE_PLAIN, D.STATE_PLAIN_EN);
    expect(D.SHU_LI_EN.length).toBe(SHU_LI.length);
    expect(texts('SHU_LI_EN', D.SHU_LI_EN)).toEqual([]);
    sameKeys('ROLE_EN', ROLE, D.ROLE_EN);
    sameKeys('PALACE_MEANING_EN', PALACE_MEANING, D.PALACE_MEANING_EN);
    sameKeys('MAJOR_EN', MAJOR, D.MAJOR_EN);
    sameKeys('SUBJECT_EN', SUBJECT, D.SUBJECT_EN);
  });
  it('almanac', () => {
    const v = vocab as Record<string, string[]>;
    const real = (xs: string[]) => xs.filter((x) => x !== '无' && !x.startsWith('sn.'));
    sameKeys('YI_JI_EN', Object.fromEntries(real([...v.yi, ...v.ji]).map((x) => [x, x])), A.YI_JI_EN);
    sameKeys('JI_SHEN_EN', Object.fromEntries(real(v.jiShen).map((x) => [x, x])), A.JI_SHEN_EN);
    sameKeys('XIONG_SHA_EN', Object.fromEntries([...real(v.xiongSha), '大退', '鬼哭', '三丧', '四离'].map((x) => [x, x])), A.XIONG_SHA_EN);
    sameKeys('PENG_ZU_EN', Object.fromEntries([...v.pengZuGan, ...v.pengZuZhi].map((x) => [x, x])), A.PENG_ZU_EN);
    sameKeys('FESTIVAL_EN', Object.fromEntries(v.festival.map((x) => [x, x])), A.FESTIVAL_EN);
  });
  it('taiSui / compare / birthRange / calendar', () => {
    sameKeys('TAI_SUI_TEXT_EN', TAI_SUI_TEXT, M.TAI_SUI_TEXT_EN);
    sameKeys('TYPE_LABEL_EN', TYPE_LABEL, M.TYPE_LABEL_EN);
    sameKeys('ADVICE_EN', ADVICE, M.ADVICE_EN);
    sameKeys('HOUR_SHISHEN_PLAIN_EN', HOUR_SHISHEN_PLAIN, M.HOUR_SHISHEN_PLAIN_EN);
    expect(M.FOLK_EN.length).toBe(FOLK.length);
    expect(texts('FOLK_EN', M.FOLK_EN)).toEqual([]);
    sameKeys('LUCKY_EVENTS_EN', Object.fromEntries(LUCKY_EVENTS.map((e) => [e.key, e])), M.LUCKY_EVENTS_EN);
    sameKeys('ZHI_XING_EN', ZHI_XING, M.ZHI_XING_EN);
  });
});

describe('英文模式：所有内容函数的输出不含汉字（术语标识字段除外）', () => {
  it('corpus', () => {
    setContentLang('en');
    try {
      const leaks: string[] = [];
      for (const [k, v] of Object.entries(buildCorpus())) leaksOf(v, k.startsWith('#') ? k.split(' ')[1] : k.split(' ')[0], leaks);
      const uniq = [...new Set(leaks)];
      expect(uniq.slice(0, 60), `共 ${leaks.length} 处汉字`).toEqual([]);
    } finally {
      setContentLang('zh');
    }
  });
});
