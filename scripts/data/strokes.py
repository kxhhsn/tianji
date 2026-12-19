"""从 Unihan 生成康熙笔画表：python3 -I strokes.py <unihan_dir> <out.ts>"""
import sys, re, collections
d, out = sys.argv[1], sys.argv[2]

def load(fname, fields):
    res = collections.defaultdict(dict)
    with open(f'{d}/{fname}', encoding='utf-8') as f:
        for line in f:
            if line.startswith('#') or not line.strip():
                continue
            cp, field, val = line.rstrip('\n').split('\t', 2)
            if field in fields:
                res[chr(int(cp[2:], 16))][field] = val
    return res

irg = load('Unihan_IRGSources.txt', {'kRSUnicode', 'kTotalStrokes'})
var = load('Unihan_Variants.txt', {'kTraditionalVariant', 'kSimplifiedVariant'})
oth = load('Unihan_OtherMappings.txt', {'kGB0'})
rd = load('Unihan_Readings.txt', {'kTGHZ2013'})

def rad_strokes(r):
    ranges = [(6, 1), (29, 2), (60, 3), (94, 4), (117, 5), (146, 6), (166, 7), (175, 8), (186, 9), (194, 10), (200, 11), (204, 12), (208, 13), (210, 14), (211, 15), (213, 16), (214, 17)]
    for hi, s in ranges:
        if r <= hi:
            return s
    return None

NUMERAL = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}

def kangxi(ch):
    if ch in NUMERAL:
        return NUMERAL[ch]
    info = irg.get(ch, {})
    rs = info.get('kRSUnicode')
    total = info.get('kTotalStrokes')
    if not rs:
        return None
    toks = [t for t in rs.split() if "'" not in t]
    if not toks:
        return None
    best = None
    for tok in toks:
        rad, res = tok.split('.')
        rad, res = int(rad), int(res)
        if res <= 0:
            # 字本身就是部首（或部首变体），用字本身的笔画
            val = int(total.split()[0]) if total else rad_strokes(rad)
        else:
            val = rad_strokes(rad) + res
        # 有多个部首归属时取较大值（康熙按部首原形计，如"萬"归艸部 = 15）
        best = val if best is None else max(best, val)
    return best

# 简体字本身也是常用繁体写法（多为姓氏或名字常用义）的，保持原字
SELF_SET = set('朱胡余后干范谷沈姜于郁秋松千才致志台卜斗里面党曲朴克表蒙征合同向回家御折旋板栗注涂系累舍采冬出制卷咸芸')
OVERRIDE = {'苏': '蘇', '历': '歷', '当': '當', '纤': '纖', '绣': '繡'}

def trad_of(ch):
    if ch in OVERRIDE:
        return OVERRIDE[ch]
    v = var.get(ch, {}).get('kTraditionalVariant')
    if not v:
        return ch
    cands = [chr(int(x[2:], 16)) for x in v.split()]
    if ch in SELF_SET and ch in cands:
        return ch
    # 其余取第一个不同于自身的繁体
    for c in cands:
        if c != ch:
            return c
    return cands[0]

common = [c for c in set(oth) | set(rd) if 'kGB0' in oth.get(c, {}) or 'kTGHZ2013' in rd.get(c, {})]
common.sort()
strokes = {}
trad_map = {}
missing = []
for ch in common:
    t = trad_of(ch)
    s = kangxi(t)
    if s is None:
        s = kangxi(ch)
    if s is None:
        missing.append(ch)
        continue
    strokes[ch] = s
    if t != ch:
        trad_map[ch] = t
        ts = kangxi(t)
        if ts is not None and t not in strokes:
            strokes[t] = ts

by = collections.defaultdict(list)
for ch, s in strokes.items():
    by[s].append(ch)
lines = ['/* 由 Unihan（Unicode 汉字数据库）生成：康熙笔画 = 部首原形笔画 + 余笔；数字字按数值计。勿手改。 */',
         '/** 笔画数 → 该笔画的所有字（简体常用字 + 对应繁体） */',
         'export const KANGXI_STROKES: Record<number, string> = {']
for s in sorted(by):
    lines.append(f"  {s}: '{''.join(sorted(by[s]))}',")
lines.append('};')
pairs = ''.join(k + v for k, v in sorted(trad_map.items()))
lines.append('/** 简体 → 繁体，两字一组 */')
lines.append(f"export const TRAD_PAIRS = '{pairs}';")
open(out, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('common', len(common), 'strokes', len(strokes), 'trad', len(trad_map), 'missing', len(missing), ''.join(missing[:30]))
for ch in '张王李刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾萧涛浩明伟芳娜静丽强磊军洋勇艳杰娟超秀霞平刚桂欧阳诸葛四五六七九十':
    print(ch, trad_of(ch), strokes.get(ch), end=' | ')
