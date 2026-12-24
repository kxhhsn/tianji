# 第三方数据与许可证

本项目自己的代码采用 [MIT](../LICENSE)。下面这些数据、字体来自第三方，按各自的许可证使用。
（npm 依赖的许可证见各自的包；主要的有 lunar-typescript、iztro、Expo、React Native，均为 MIT。）

| 内容 | 来源 | 许可证 | 在本项目中的位置 |
|---|---|---|---|
| 简繁转换词表 | [OpenCC](https://github.com/BYVoid/OpenCC) | Apache-2.0，全文见 [OpenCC-Apache-2.0.txt](OpenCC-Apache-2.0.txt) | `packages/bazi-core/src/hantData.ts`（有改动：只保留用得到的词组，调整了几处命理用字，见 [docs/DATA.md](../docs/DATA.md)） |
| 汉字笔画与繁简对应 | [Unicode Unihan Database](https://www.unicode.org/charts/unihan.html) | Unicode License v3，全文见 [Unicode-3.0.txt](Unicode-3.0.txt) | `packages/bazi-core/src/strokesData.ts`（整理后的康熙笔画表） |
| 海外城市坐标与时区 | [GeoNames](https://www.geonames.org) `cities15000` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `packages/bazi-core/src/worldData.ts`（有改动：挑选城市，加了中文名） |
| 历史时区与夏令时 | [IANA Time Zone Database](https://www.iana.org/time-zones) | 公有领域 | `packages/bazi-core/src/tzData.ts` |
| 标题字体 Noto Serif SC | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) | SIL Open Font License 1.1，全文见字体目录里的 [OFL.txt](../apps/app/public/fonts/noto-serif-sc-v36/OFL.txt) | `apps/app/public/fonts/noto-serif-sc-v36/`（只用于网页版） |
