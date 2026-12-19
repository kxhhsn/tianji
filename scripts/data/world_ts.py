"""world.json → packages/bazi-core/src/worldData.ts
用法：python3 -I world_ts.py <world.json> <out.ts>"""
import json, sys
src, out = sys.argv[1:3]
d = json.load(open(src, encoding='utf-8'))
zones = []
for c in d['cities']:
    if c['tz'] not in zones:
        zones.append(c['tz'])
countries = [[c['code'], c['zh'], c['continent'], c['en']] for c in d['countries'] if any(x['cc'] == c['code'] for x in d['cities'])]
cities = [[c['cc'], c['zh'], c['en'], round(c['lon'], 2), round(c['lat'], 2), zones.index(c['tz'])] for c in d['cities']]
lines = [
    '/**',
    ' * 海外国家与城市（自动生成，勿手改）。',
    ' * 坐标与所属时区来自 GeoNames（CC BY 4.0，https://www.geonames.org），中文名为人工整理。',
    ' * 生成脚本与种子表见 docs/DATA.md。',
    ' */',
    '/* eslint-disable */',
    '/** [国家代码, 中文名, 洲, 英文名]，洲内按常用程度排序 */',
    'export const WORLD_COUNTRIES: [string, string, string, string][] = ' + json.dumps(countries, ensure_ascii=False, separators=(',', ':')) + ';',
    'export const WORLD_ZONES: string[] = ' + json.dumps(zones, separators=(',', ':')) + ';',
    '/** [国家代码, 中文名, 英文名, 经度, 纬度, WORLD_ZONES 下标]，每个国家第一个城市是首都或首选城市 */',
    'export const WORLD_CITIES: [string, string, string, number, number, number][] = ' + json.dumps(cities, ensure_ascii=False, separators=(',', ':')) + ';',
    '',
]
open(out, 'w', encoding='utf-8').write('\n'.join(lines))
print(len(countries), 'countries', len(cities), 'cities', len(zones), 'zones')
