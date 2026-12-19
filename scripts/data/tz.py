"""从系统 IANA tzdata（TZif 文件）生成紧凑的历史时区表，供 bazi-core 纯 JS 查询。

用法：python3 -I tz.py <world.json> <out.ts>

编码（每个时区一个字符串）："调色板|跳变"
  调色板：逗号分隔的条目，条目 = 总偏移分钟[/标准偏移分钟][L]
          （有 /std 表示夏令时；L 表示当地平太阳时 LMT，即该地尚未采用标准时）
  跳变：逗号分隔，每项 = 距上一跳变的分钟数（36 进制）+ 调色板下标（1 个 36 进制字符）
        第一项的"距上一跳变"从 1900-01-01T00:00Z 算起；第一项之前的时间使用调色板 0
只保留 1900–2037 年的数据。
"""
import json
import struct
import sys
from datetime import datetime, timezone

world_path, out_path = sys.argv[1:3]
EPOCH_1900 = int(datetime(1900, 1, 1, tzinfo=timezone.utc).timestamp())
END = int(datetime(2038, 1, 1, tzinfo=timezone.utc).timestamp())

zones = sorted({c['tz'] for c in json.load(open(world_path, encoding='utf-8'))['cities']} | {
    'Asia/Hong_Kong', 'Asia/Macau', 'Asia/Taipei',
})


def read_tzif(name):
    data = open(f'/usr/share/zoneinfo/{name}', 'rb').read()
    assert data[:4] == b'TZif', name
    cnt = struct.unpack('>6l', data[20:44])
    isutcnt, isstdcnt, leapcnt, timecnt, typecnt, charcnt = cnt
    v1len = 44 + timecnt * 5 + typecnt * 6 + charcnt + leapcnt * 8 + isstdcnt + isutcnt
    d = data[v1len:]
    assert d[:4] == b'TZif'
    isutcnt, isstdcnt, leapcnt, timecnt, typecnt, charcnt = struct.unpack('>6l', d[20:44])
    p = 44
    times = struct.unpack(f'>{timecnt}q', d[p:p + timecnt * 8]); p += timecnt * 8
    idxs = d[p:p + timecnt]; p += timecnt
    types = []
    for i in range(typecnt):
        utoff, isdst, ai = struct.unpack('>lBB', d[p:p + 6]); p += 6
        types.append((utoff, isdst, ai))
    chars = d[p:p + charcnt]
    abbr = lambda ai: chars[ai:chars.index(b'\0', ai)].decode()
    types = [(utoff, bool(isdst), abbr(ai)) for utoff, isdst, ai in types]
    return times, list(idxs), types


def periods(name):
    """[(start_unix, utoff_sec, isdst, abbr)]，第一段 start=None 表示无穷早"""
    times, idxs, types = read_tzif(name)
    out = [(None, *types[0])]
    for t, i in zip(times, idxs):
        out.append((t, *types[i]))
    return out


def build(name):
    ps = periods(name)
    # 截到 1900–2038：找 1900 年时生效的段
    cur = None
    kept = []
    for start, off, dst, ab in ps:
        if start is None or start <= EPOCH_1900:
            cur = (EPOCH_1900, off, dst, ab)
            continue
        if start >= END:
            break
        if cur is not None:
            kept.append(cur)
            cur = None
        kept.append((start, off, dst, ab))
    if cur is not None:
        kept.append(cur)
    # 合并相同的相邻段
    merged = []
    for seg in kept:
        if merged and merged[-1][1:] == seg[1:]:
            continue
        merged.append(seg)
    # 标准偏移：夏令时段取前一个非夏令时段的偏移；负夏令时（如爱尔兰冬令时）改按"冬季为标准"理解
    has_neg = any(dst and i > 0 and not merged[i - 1][2] and off < merged[i - 1][1] for i, (s, off, dst, ab) in enumerate(merged))
    rows = []
    last_std = None
    for i, (start, off, dst, ab) in enumerate(merged):
        off_m = round(off / 60)
        lmt = ab == 'LMT'
        if has_neg:
            # 负夏令时区：isdst 的段（冬季）其实是标准时；isdst=0 且比相邻冬季段多的是夏令时
            if dst:
                std = off_m
                last_std = std
            else:
                neighbors = [round(merged[j][1] / 60) for j in (i - 1, i + 1) if 0 <= j < len(merged) and merged[j][2]]
                lower = [n for n in neighbors if n < off_m]
                std = lower[0] if lower else off_m
                if not lower:
                    last_std = std
        else:
            if not dst:
                std = off_m
                last_std = std
            else:
                std = last_std if last_std is not None else off_m
                if std >= off_m:  # 找不到更小的标准偏移，往后找
                    nxt = [round(m[1] / 60) for m in merged[i + 1:] if not m[2]]
                    std = nxt[0] if nxt and nxt[0] < off_m else off_m - 60
        rows.append((start, off_m, std, lmt))
    # 调色板
    palette = []
    out_tr = []
    prev = EPOCH_1900
    for start, off_m, std, lmt in rows:
        entry = f'{off_m}' + (f'/{std}' if std != off_m else '') + ('L' if lmt else '')
        if entry not in palette:
            palette.append(entry)
        k = palette.index(entry)
        assert k < 36, name
        delta = round((start - prev) / 60)
        prev = start
        out_tr.append((delta, k))
    # 第一段从 1900 开始，delta=0：用调色板 0 表示，省掉
    assert out_tr[0][0] == 0
    first = out_tr[0][1]
    if first != 0:
        palette.insert(0, palette.pop(first))
        # 重新编号
        remap = {}
        # 简单起见重新跑一遍
        return build_with_palette(rows, palette)
    return '|'.join([','.join(palette), ','.join(to36(d) + to36(k) for d, k in out_tr[1:])])


def build_with_palette(rows, palette):
    out = []
    prev = EPOCH_1900
    for start, off_m, std, lmt in rows[1:]:
        entry = f'{off_m}' + (f'/{std}' if std != off_m else '') + ('L' if lmt else '')
        if entry not in palette:
            palette.append(entry)
        out.append(to36(round((start - prev) / 60)) + to36(palette.index(entry)))
        prev = start
    return '|'.join([','.join(palette), ','.join(out)])


DIG = '0123456789abcdefghijklmnopqrstuvwxyz'


def to36(n):
    assert n >= 0
    if n == 0:
        return '0'
    s = ''
    while n:
        s = DIG[n % 36] + s
        n //= 36
    return s


data = {z: build(z) for z in zones}
# 去重：完全相同的数据共用一份
uniq = []
ref = {}
for z in zones:
    s = data[z]
    if s not in uniq:
        uniq.append(s)
    ref[z] = uniq.index(s)

lines = [
    '/**',
    ' * 历史时区数据（自动生成，勿手改）。来源：IANA tz database 2026f（系统 tzdata），仅含 1900–2037 年。',
    ' * 生成脚本见 docs/DATA.md。编码说明见 timezone.ts。',
    ' */',
    '/* eslint-disable */',
    f'export const TZ_DATA: string[] = {json.dumps(uniq, ensure_ascii=False)};',
    f'export const TZ_INDEX: Record<string, number> = {json.dumps(ref, ensure_ascii=False)};',
    '',
]
open(out_path, 'w', encoding='utf-8').write('\n'.join(lines))
total = sum(len(s) for s in uniq)
print(f'{len(zones)} zones, {len(uniq)} unique, {total} chars')
