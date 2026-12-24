# 生成数据说明

核心库里有几份数据是脚本生成的，**不要手改生成文件**，改种子表后重新生成。脚本都在 `scripts/data/`，用系统自带的 Python 3（不需要第三方包）。

第三方数据的来源要在三处写明：App「我的 → 数据来源」（`me.dataSourceText`，7 种语言）、README「致谢」、[licenses/README.md](../licenses/README.md)。换数据源时一起改。

## 1. 海外国家与城市 `packages/bazi-core/src/worldData.ts`

- 种子表：`scripts/data/world_seed.txt`（国家代码、中文国名、洲，城市「英文名=中文名」，同名城市用 `@纬度,经度` 消歧，GeoNames 里没有的小地方用 `~纬度,经度,时区` 直接给出）。
- 坐标与时区：GeoNames `cities15000`（CC BY 4.0，https://www.geonames.org）。

```bash
mkdir -p /tmp/geo && cd /tmp/geo
curl -O https://download.geonames.org/export/dump/cities15000.zip && unzip cities15000.zip
cd <仓库>/scripts/data
python3 -I world.py world_seed.txt /tmp/geo/cities15000.txt /tmp/geo/world.json   # 会列出匹配不到/有歧义的城市
python3 -I world_ts.py /tmp/geo/world.json ../../packages/bazi-core/src/worldData.ts
```

## 2. 历史时区 `packages/bazi-core/src/tzData.ts`

- 来源：系统 IANA tzdata（`/usr/share/zoneinfo`，需为 fat 格式，Ubuntu/Debian 默认即是），保留 1900–2037 年。
- 只生成城市表里用到的时区 + 港澳台。国内大陆不用这份数据（固定北京时间，只处理 1986–1991 年夏令时，见 solarTime.ts）。

```bash
python3 -I tz.py /tmp/geo/world.json ../../packages/bazi-core/src/tzData.ts
```

更新 tzdata（各国改夏令时规则后）重新跑这一步即可；单测会和 Node 自带的 ICU 时区数据交叉核对。

## 3. 康熙笔画 `packages/bazi-core/src/strokesData.ts`

- 来源：Unicode Unihan 数据库（`Unihan.zip`，取 kRSUnicode、kTotalStrokes、kTraditionalVariant 等字段）。

```bash
python3 -I strokes.py <解压后的 Unihan 目录> ../../packages/bazi-core/src/strokesData.ts
```

## 4. 简繁转换 `packages/bazi-core/src/hantData.ts`

- 来源：OpenCC（Apache-2.0，https://github.com/BYVoid/OpenCC）`data/dictionary/` 下的 STCharacters.txt、STPhrases.txt、TWVariants.txt。
- 只收录「逐字转换会出错」的词组；三字以上的词组只保留在本应用文字里出现过的（界面词典 + 核心库文案），表约 34K 字。
- 命理用语改了几处单字默认值（冲→沖、干→干、斗→斗、克→剋、着→著），并补了一批保护词（天干、干支、发旋、黄历等），见脚本里的 DOMAIN_DEFAULT / EXTRA_PHRASES。
- **界面文字或命理文案有较大改动后要重新生成**，否则新出现的长词组可能转错：

```bash
mkdir -p /tmp/opencc && cd /tmp/opencc
for f in STCharacters STPhrases TWVariants; do curl -sSfLO "https://raw.githubusercontent.com/BYVoid/OpenCC/master/data/dictionary/$f.txt"; done
cd <仓库>
python3 -I scripts/data/hant.py /tmp/opencc packages/bazi-core/src/hantData.ts packages/bazi-core/src apps/app/src
npm test   # round6.test.ts 里有简繁转换的检查
```

## 国内地名英文（`packages/bazi-core/src/chinaNames.ts`）

国内省份、城市的英文名（拼音），由 Unihan 的 kMandarin 读音生成后人工校对多音字（重庆 Chongqing、长沙 Changsha、厦门 Xiamen 等），
港澳台和少数民族地区用通行英文名（Hong Kong、Taipei、Kaohsiung、Lhasa、Urumqi、Hohhot……）。这是手工维护的小表：
在 `cities.ts` 新增城市时，在这里补上英文名（`test/en.test.ts` 的英文语料检查会发现漏掉的）。

## 黄历词汇全集（`packages/bazi-core/test/almanac-vocab.json`）

lunar-typescript 在 1950–2060 年逐日输出的宜忌、吉神、凶煞、彭祖百忌、方位、节日的全集，用来检查 `src/en/almanac.ts` 是否完整。
lunar-typescript 升级后重新生成（仓库根目录）：`NODE_PATH=node_modules node scripts/data/almanac_vocab.cjs > packages/bazi-core/test/almanac-vocab.json`，
再跑 `npm test` 看 `src/en/almanac.ts` 缺哪些词。
