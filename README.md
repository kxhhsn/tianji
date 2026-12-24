# 天机 · 观星知命

[![下载安卓版](https://img.shields.io/github/v/release/kxhhsn/tianji?label=%E4%B8%8B%E8%BD%BD%E5%AE%89%E5%8D%93%E7%89%88&color=c8372d)](https://github.com/kxhhsn/tianji/releases/latest)
[![CI](https://github.com/kxhhsn/tianji/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kxhhsn/tianji/actions/workflows/ci.yml)
[![许可证 MIT](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-MIT-blue)](LICENSE)

八字排盘与命理解读应用。Expo 一套代码同时出 **Android App** 和 **网页版**，所有计算在本地完成，没有服务器，不收集数据。

<p>
  <img src="docs/screenshots/home.png" width="200" alt="今日运势">
  <img src="docs/screenshots/home-dark.png" width="200" alt="深色模式">
  <img src="docs/screenshots/chart-en.png" width="200" alt="四柱命盘（英文界面）">
  <img src="docs/screenshots/ziwei-en.png" width="200" alt="紫微斗数（英文界面）">
</p>

## 下载与使用

**安卓手机**（Android 7.0 及以上）

1. 打开[最新版本](https://github.com/kxhhsn/tianji/releases/latest)，在页面下方「Assets」里点 `tianji-版本号.apk` 下载。
2. 打开下载的文件安装。应用没有上架商店，手机会提示「未知来源」，按提示允许这一次安装即可。
3. 以后升级直接覆盖安装，档案会保留。

请只从本页面下载。每个版本的说明里都有安装包的 SHA-256，想核对的话可以对一下。

**iPhone、电脑**：用网页版，在 Safari 里还能「添加到主屏幕」像 App 一样打开。目前没有官方网址，需要自己部署：它是一个静态网站，
不需要服务器程序，放到 Cloudflare Pages 之类的免费托管上就行，步骤见 [docs/DEPLOY.md](docs/DEPLOY.md)。

## 功能

- **排盘**：四柱八字、藏干十神、纳音、十二长生、神煞、五行旺衰、喜用神、格局；支持真太阳时和全球出生地（含各地历史时区与夏令时）。
- **时辰不详 / 生日记不清**：不知道出生时辰，可以只用年月日排三柱；只记得一个范围，可以把范围内所有可能的命盘列出来对比。
- **解读**：日柱论命，性格、事业、财运、感情、健康；大运流年与人生 K 线。
- **每日**：每日运势与提醒、灵签、黄历与择吉。
- **双人与其他**：合婚、双人合盘、太岁、称骨、紫微斗数、姓名测试；可生成分享海报。
- **AI 详批与问答**：可接入 DeepSeek、通义千问、豆包、Kimi、小米、Claude、OpenAI、Gemini、OpenRouter、Ollama 等平台，也可以自定义接口（网页版不显示浏览器无法直连的平台）。用户填自己的 Key，Key 只保存在本机，请求从设备直连平台。
- **档案备份**：「我的 → 复制备份码」把全部档案变成一段文字，换手机、换浏览器时粘贴恢复。
- **7 种界面语言**：简体中文、繁體中文、English、Français、Español、Русский、العربية（从右往左）。中文界面的命理解读是中文，其他语言界面是英文。

## 从源码运行

需要 Node 22（见 `.nvmrc`）。

```bash
npm ci               # 安装依赖（npm workspaces）
npm run web          # 在浏览器里开发网页版
npm run app          # 启动 Expo 开发服务器
npm test             # 核心算法、解读内容和 AI 请求的测试
npm run typecheck    # 类型检查
npm run lint         # 代码检查
npm run build:web    # 导出网页版到 apps/app/dist
npm run preview:web  # 本地预览网页版正式构建（http://localhost:8080）
npm run build:apk    # 构建 Android APK（产物在 dist/）
```

**构建 APK** 需要 JDK 17 和 Android SDK，路径见 `scripts/build-apk.sh` 开头。
没有签名配置时用调试签名。要用正式签名，把 `keystore.properties` 放在 `~/.mim/`（或用 `MIM_KEYSTORE_PROPS` 指定路径）；签名文件不要放进仓库。

**发布 APK**：在 GitHub Actions 里运行「Android APK」工作流（推送 `v*` 标签也会自动运行），下载产物后在本机执行
`bash scripts/sign-apk.sh <下载的 apk>` 换上正式签名。不在自己电脑上打发布包，是因为本机构建会把电脑用户名和目录写进原生库。

**部署网页版**：用静态托管即可（Cloudflare Pages、Vercel、Netlify、国内云存储、Nginx），见 [docs/DEPLOY.md](docs/DEPLOY.md)。

## 目录

| 路径 | 内容 |
|---|---|
| `packages/bazi-core` | 命理引擎：纯 TypeScript，中英双语解读，带单测 |
| `apps/app` | Expo 应用（Android + 网页），页面在 `src/app`，逻辑在 `src/lib` |
| `scripts/` | APK 构建、网页预览、城市与时区数据生成 |
| `deploy/` | Nginx 配置、局域网测试服务器 |
| `docs/` | 部署、数据、多语言、安卓实测说明 |
| `licenses/` | 第三方数据与字体的许可证 |

代码里的 `mim`（安卓包名 `com.mim.bazi`、`@mim/*` 等）是项目早期的代号，和「天机 / tianji」是同一个东西。

开发约定和踩过的坑见 [AGENTS.md](AGENTS.md)，参与贡献见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 隐私

档案、设置、AI Key 都只保存在你自己的设备或浏览器里，应用本身没有后端，网页版也不加载任何第三方资源（字体随网站部署）。
只有使用 AI 功能时，命盘（出生时间、性别和排盘结果，不含名字和出生地）和你的问题才会直接发给你选择的 AI 平台。详见 [SECURITY.md](SECURITY.md)。

## 致谢

- [lunar-typescript](https://github.com/6tail/lunar-typescript)：农历、干支与节气
- [iztro](https://github.com/SylarLong/iztro)：紫微斗数排盘
- [Expo](https://expo.dev) / React Native
- [GeoNames](https://www.geonames.org)（CC BY 4.0）：海外城市坐标；IANA 时区数据库：历史时区与夏令时
- [OpenCC](https://github.com/BYVoid/OpenCC)（Apache-2.0）：简繁转换词表
- [Unicode Unihan](https://www.unicode.org/charts/unihan.html)：汉字笔画
- [Noto Serif SC](https://github.com/notofonts/noto-cjk)（SIL Open Font License 1.1）：网页版标题字体

许可证全文和改动说明见 [licenses/](licenses/README.md)。

## 免责声明

结果仅供传统文化与娱乐参考，不构成医疗、投资、法律、婚恋等任何决策建议。

## 许可证

[MIT](LICENSE)

---

## English

**Tianji** is a Chinese BaZi (Four Pillars of Destiny) app for Android and the web, built from one Expo codebase.
All calculations run on the device: true solar time, worldwide birthplaces with historical time zones and DST.
It covers BaZi readings, luck cycles, daily fortune, the almanac, compatibility, Zi Wei Dou Shu and more,
and can optionally use an AI provider with your own API key.
The UI is available in 7 languages; readings are in Chinese or English.

**Android**: download the APK from the [latest release](https://github.com/kxhhsn/tianji/releases/latest).
**iPhone and desktop**: use the web version, a static site you can host anywhere (see [docs/DEPLOY.md](docs/DEPLOY.md)).

See the commands above to build from source. Licensed under MIT. For entertainment and cultural reference only.
