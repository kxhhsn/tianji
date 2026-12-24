"""简体 → 繁体（台湾用字）转换表，数据来自 OpenCC（Apache-2.0，https://github.com/BYVoid/OpenCC）。

用法：python3 -I hant.py <OpenCC data/dictionary 目录> <out.ts> [语料目录...]
需要该目录下的 STCharacters.txt、STPhrases.txt、TWVariants.txt。
语料目录（如 packages/bazi-core/src apps/app/src）：三字及以上的词组只保留在语料里出现过的，
两字词全部保留——表从近 100KB 缩到约 25KB，对本应用自己的文字仍然逐词准确。
界面文字或命理文案有较大改动后，重新运行一次。

输出两张表：
  CHARS   单字默认转换（取 OpenCC 第一个候选，再按台湾用字调整；命理用语有几处改了默认值）
  PHRASES 只保留「逐字默认转换会出错」的词组（如 头发→頭髮、农历→農曆、签名→簽名）
运行时按词组最长匹配，其余逐字转换。
"""
import json
import sys

import os
import re

src, out = sys.argv[1:3]
corpus_dirs = sys.argv[3:]
corpus = ''
for d in corpus_dirs:
    for root, _, files in os.walk(d):
        if 'node_modules' in root:
            continue
        for f in files:
            if f.endswith(('.ts', '.tsx')) and f not in ('hantData.ts', 'strokesData.ts', 'worldData.ts', 'tzData.ts'):
                corpus += '\n'.join(re.findall(r'[\u4e00-\u9fff]+', open(os.path.join(root, f), encoding='utf-8').read())) + '\n'



def load(name):
    d = {}
    for line in open(f'{src}/{name}', encoding='utf-8'):
        if not line.strip() or line.startswith('#'):
            continue
        k, v = line.rstrip('\n').split('\t')
        d[k] = v.split(' ')
    return d


st_chars = load('STCharacters.txt')
st_phrases = load('STPhrases.txt')
tw_var = {k: v[0] for k, v in load('TWVariants.txt').items()}


def tw(s):
    return ''.join(tw_var.get(c, c) for c in s)


# 命理与本应用常用义项：改单字默认值（其余义项靠词组表）
DOMAIN_DEFAULT = {
    '冲': '沖',  # 相沖、六沖、沖太歲；衝動、衝突等走词组
    '干': '干',  # 天干、干支；乾淨、幹部等走词组
    '斗': '斗',  # 紫微斗數、北斗；奮鬥、鬥志等走词组
    '克': '剋',  # 相剋、剋妻；克服、克制等走词组
    '准': '準',
    '余': '餘',
    '着': '著',  # 台湾用字：著急、睡著、穿著
    '丑': '丑',  # 地支「丑」；「醜」义走词组（丑陋、丑闻…）
}
# 词组补充（OpenCC 没收或与本应用义项不同）
EXTRA_PHRASES = {
    '丑陋': '醜陋', '丑恶': '醜惡', '出丑': '出醜', '美丑': '美醜', '丑闻': '醜聞', '丑态': '醜態', '丑八怪': '醜八怪', '家丑': '家醜',
    '天干': '天干', '干支': '干支', '十天干': '十天干', '天干地支': '天干地支',
    '发旋': '髮旋', '双旋': '雙旋', '黄历': '黃曆', '老黄历': '老黃曆', '万年历': '萬年曆', '历法': '曆法',
    '阳历': '陽曆', '阴历': '陰曆', '公历': '公曆', '农历': '農曆', '日历': '日曆', '月历': '月曆', '年历': '年曆',
    '克服': '克服', '克制': '克制', '克己': '克己', '千克': '千克', '攻克': '攻克', '克勤克俭': '克勤克儉',
    '冲动': '衝動', '冲突': '衝突', '冲刺': '衝刺', '冲击': '衝擊', '冲劲': '衝勁', '冲破': '衝破', '冲锋': '衝鋒',
    '首当其冲': '首當其衝', '冲浪': '衝浪', '要冲': '要衝',
    '干净': '乾淨', '干燥': '乾燥', '干旱': '乾旱', '干枯': '乾枯', '干杯': '乾杯', '饼干': '餅乾', '外强中干': '外強中乾',
    '能干': '能幹', '干活': '幹活', '干部': '幹部', '才干': '才幹', '实干': '實幹', '苦干': '苦幹', '干劲': '幹勁', '骨干': '骨幹',
    '主干': '主幹', '树干': '樹幹', '干事': '幹事', '干嘛': '幹嘛', '干练': '幹練', '精干': '精幹',
    '奋斗': '奮鬥', '斗志': '鬥志', '斗争': '鬥爭', '争斗': '爭鬥', '战斗': '戰鬥', '打斗': '打鬥', '斗嘴': '鬥嘴', '搏斗': '搏鬥',
    '斗气': '鬥氣', '好斗': '好鬥', '斗智': '鬥智', '斗殴': '鬥毆', '明争暗斗': '明爭暗鬥',
    '签名': '簽名', '签字': '簽字', '签约': '簽約', '签订': '簽訂', '签署': '簽署', '签证': '簽證', '签合同': '簽合同',
    '签到': '簽到', '签收': '簽收', '签单': '簽單',
}

chars = {}
for k, vs in st_chars.items():
    if len(k) != 1:
        continue
    v = DOMAIN_DEFAULT.get(k, tw(vs[0]))
    if v != k:
        chars[k] = v
for k, v in DOMAIN_DEFAULT.items():
    if v == k:
        chars.pop(k, None)
    else:
        chars[k] = v


def by_char(s):
    return ''.join(chars.get(c, c) for c in s)


phrases = {}
for k, vs in st_phrases.items():
    target = tw(vs[0])
    if by_char(k) != target:
        phrases[k] = target
for k, v in EXTRA_PHRASES.items():
    phrases[k] = v
# 去掉逐字转换已经正确的；EXTRA 里的都保留——有的是「保护词」，
# 防止最长匹配时被跨词切走（如 天干地支 里的「干地」会被当成 乾地）
phrases = {k: v for k, v in phrases.items() if by_char(k) != v or k in EXTRA_PHRASES}
if corpus:
    phrases = {k: v for k, v in phrases.items() if len(k) <= 2 or k in EXTRA_PHRASES or k in corpus}

lines = [
    '/**',
    ' * 简体 → 繁体（台湾用字）转换表（自动生成，勿手改）。',
    ' * 数据来自 OpenCC（Apache-2.0，https://github.com/BYVoid/OpenCC），只保留用得到的词组并调整了几处命理用字；许可证见 licenses/，生成脚本 scripts/data/hant.py。',
    ' * CHARS：单字默认转换，"简繁简繁…" 两两成对；PHRASES：逐字转换会出错的词组 "简|繁,简|繁…"',
    ' */',
    '/* eslint-disable */',
    'export const HANT_CHARS = ' + json.dumps(''.join(k + v for k, v in sorted(chars.items())), ensure_ascii=False) + ';',
    'export const HANT_PHRASES = ' + json.dumps(','.join(f'{k}|{v}' for k, v in sorted(phrases.items())), ensure_ascii=False) + ';',
    '',
]
open(out, 'w', encoding='utf-8').write('\n'.join(lines))
size = sum(len(x) for x in lines)
print(f'chars {len(chars)}, phrases {len(phrases)}, ~{size} chars')

# 自检：命理与界面常见用语
tests = ['天干地支', '子午相冲', '冲太岁', '冲动', '农历', '万年历', '紫微斗数', '奋斗', '头发', '发旋', '发财',
         '灵签', '上上签', '签约', '五行相克', '克服困难', '干净', '能干', '后天', '皇后', '里面', '公里', '关系',
         '联系', '面条', '准确', '批准', '剩余', '复杂', '恢复', '反复', '收获', '获得', '只有', '一只猫', '台风',
         '称骨算命', '犯太岁', '择吉日', '姓名测试', '时辰不详', '真太阳时', '夏令时', '经度', '时区', '设置', '语言',
         '简体中文', '繁体中文', '下载', '模型', '历史', '经历', '钟表', '一见钟情', '占卜', '占据', '了解', '着急',
         '系统', '范围', '采取', '风采', '松树', '放松', '尽管', '尽力', '制作', '制度', '老板', '五谷', '精致', '向往']


def convert(s):
    out = []
    i = 0
    maxlen = max(len(k) for k in phrases)
    while i < len(s):
        for L in range(min(maxlen, len(s) - i), 1, -1):
            seg = s[i:i + L]
            if seg in phrases:
                out.append(phrases[seg])
                i += L
                break
        else:
            out.append(chars.get(s[i], s[i]))
            i += 1
    return ''.join(out)


print(' '.join(f'{t}→{convert(t)}' for t in tests))
