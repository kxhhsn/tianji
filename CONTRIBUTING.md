# 参与贡献

欢迎提 Issue 和 Pull Request！开始之前请先读 [AGENTS.md](AGENTS.md)：里面是代码分层和踩过的坑（React Compiler、键盘避让、单页应用、多语言等），用 AI 编程助手时它也会读这个文件。

## 开发环境

- Node 22（见 `.nvmrc`），npm workspaces
- 安卓构建另需 JDK 17 与 Android SDK（见 `scripts/build-apk.sh` 开头的说明）
- 代码里到处能看到的 `mim`（`@mim/bazi-core`、`com.mim.bazi`、`mimbazi://`、`~/.mim/`）是项目早期的代号，产品名是「天机 / tianji」。
  安卓包名不能改：改了就变成另一个 App，老用户没法覆盖升级

```bash
npm ci
npm run web        # 浏览器里开发
npm test           # 核心库 + App 逻辑单测
npm run typecheck
npm run lint
```

## 提交前

- `npm test`、`npm run typecheck`、`npm run lint` 全部通过（CI 会再跑一遍，并构建网页版）。
- 命理算法改动：在 `packages/bazi-core/test/` 里加测试；有意修改中文解读时用 `npx vitest run -u` 更新快照，并在 PR 里说明原因。
- 界面文字一律走词典（`t('键')`），新键要在 7 种语言里都补上（缺键会类型报错）。
- AI 请求、本地存储、语言切换的改动：在 `apps/app/test/` 里加测试。
- 改了界面：在浏览器里实际打开相关页面，确认控制台无报错。
- 改了安卓相关部分（键盘、通知、按钮布局）：在模拟器或真机上测试，见 [docs/ANDROID_TESTING.md](docs/ANDROID_TESTING.md)。
- 不要提交任何 API Key、签名文件（`*.jks`、`keystore.properties`）或 `.env`。

## 命理内容

解读文字基于传统子平八字、紫微斗数等通行说法，流派之间本来就有分歧。
如果你认为某个结果不对，请在 Issue 里用虚构的出生信息复现（Issue 是公开的，不要填真实生辰），写清楚你认为正确的结果，以及依据的流派或典籍。
