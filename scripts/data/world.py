"""把 world_seed.txt 与 GeoNames cities15000 对上，得到坐标与 IANA 时区。

用法：python3 -I world.py <seed> <cities15000.txt> <out.json>
"""
import json
import math
import re
import sys
import unicodedata

seed_path, geo_path, out_path = sys.argv[1:4]


def norm(s: str) -> str:
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(ch for ch in s if not unicodedata.combining(ch))
    s = s.casefold().replace('’', "'")
    s = re.sub(r"[.'`]", '', s)
    s = re.sub(r'[-_/,]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


# ── 读种子 ──
countries = []  # [{code, zh, continent, en, cities:[...]}]
for raw in open(seed_path, encoding='utf-8'):
    line = raw.rstrip('\n')
    if not line.strip() or line.lstrip().startswith('#'):
        continue
    if not line.startswith(' '):
        code, zh, cont, en = line.split('|')
        countries.append({'code': code, 'zh': zh, 'continent': cont, 'en': en, 'cities': []})
        continue
    left, zh = line.strip().split('=', 1)
    hint = None
    manual = None
    if '~' in left:
        left, m = left.split('~', 1)
        lat, lon, tz = m.split(',')
        manual = (float(lat), float(lon), tz)
    elif '@' in left:
        left, h = left.split('@', 1)
        lat, lon = h.split(',')
        hint = (float(lat), float(lon))
    countries[-1]['cities'].append({'en': left.strip(), 'zh': zh.strip(), 'hint': hint, 'manual': manual})

# ── 读 GeoNames ──
by_cc: dict[str, list] = {}
for raw in open(geo_path, encoding='utf-8'):
    f = raw.rstrip('\n').split('\t')
    gid, name, ascii_, alts, lat, lon, fclass, fcode, cc = f[0], f[1], f[2], f[3], float(f[4]), float(f[5]), f[6], f[7], f[8]
    pop = int(f[14] or 0)
    tz = f[17]
    rec = {
        'id': gid, 'name': name, 'lat': lat, 'lon': lon, 'cc': cc, 'pop': pop, 'tz': tz, 'fcode': fcode,
        'primary': {norm(name), norm(ascii_)},
        'alts': {norm(a) for a in alts.split(',') if a and len(a) < 60},
    }
    by_cc.setdefault(cc, []).append(rec)


def dist(a, b):
    return math.hypot(a[0] - b[0], (a[1] - b[1]) * math.cos(math.radians(a[0])))


out = []
problems = []
for c in countries:
    pool = by_cc.get(c['code'], [])
    for city in c['cities']:
        if city['manual']:
            lat, lon, tz = city['manual']
            out.append({'cc': c['code'], 'zh': city['zh'], 'en': city['en'], 'lat': lat, 'lon': lon, 'tz': tz, 'src': 'manual'})
            continue
        key = norm(city['en'])
        exact = [r for r in pool if key in r['primary']]
        alt = [r for r in pool if key in r['alts'] and r not in exact]
        cands = exact or alt
        if city['hint']:
            cands = [r for r in (exact + alt) if dist((r['lat'], r['lon']), city['hint']) < 1.5]
            cands.sort(key=lambda r: dist((r['lat'], r['lon']), city['hint']))
            # 同一地点附近若有多个同名记录（如城市与其行政区），取人口最多的
            if cands:
                d0 = dist((cands[0]['lat'], cands[0]['lon']), city['hint'])
                near = [r for r in cands if dist((r['lat'], r['lon']), city['hint']) < d0 + 0.3]
                cands = sorted(near, key=lambda r: -r['pop'])
        else:
            cands.sort(key=lambda r: -r['pop'])
        if not cands:
            problems.append(f"MISS {c['code']} {city['en']} ({city['zh']})")
            continue
        r = cands[0]
        if not city['hint'] and len(cands) > 1 and cands[1]['pop'] > r['pop'] * 0.3 and dist((cands[1]['lat'], cands[1]['lon']), (r['lat'], r['lon'])) > 1:
            problems.append(f"AMBIG {c['code']} {city['en']}: picked {r['name']} pop {r['pop']} ({r['lat']},{r['lon']}) vs {cands[1]['name']} pop {cands[1]['pop']} ({cands[1]['lat']},{cands[1]['lon']})")
        out.append({'cc': c['code'], 'zh': city['zh'], 'en': city['en'], 'lat': round(r['lat'], 3), 'lon': round(r['lon'], 3), 'tz': r['tz'], 'src': r['name'], 'pop': r['pop']})

json.dump({'countries': [{k: c[k] for k in ('code', 'zh', 'continent', 'en')} for c in countries], 'cities': out}, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(countries)} countries, {len(out)} cities resolved, {len(problems)} problems')
for p in problems:
    print(p)
