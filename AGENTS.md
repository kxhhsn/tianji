# 开发约定（贡献者与 AI 编程助手必读）

这是一个八字命理应用：Expo 一套代码出 Android / iOS / Web。

- 数据契约：`packages/bazi-core/src/types.ts`
- 多语言：`docs/I18N.md`；英文解读写法：`docs/EN_CONTENT_GUIDE.md`
- 城市与时区数据：`docs/DATA.md`；网页部署：`docs/DEPLOY.md`；安卓实测：`docs/ANDROID_TESTING.md`
- Expo 使用规范：`apps/app/AGENTS.md`（Expo SDK 58，API 以官方文档为准）
- 第三方数据的许可证：`licenses/README.md`
- 代码里的 `mim`（`@mim/*`、`com.mim.bazi`、`mimbazi://`、`~/.mim/`）是早期代号，产品名是「天机 / tianji」。安卓包名不能改，否则老用户无法覆盖升级。

## 代码分层
- 命理引擎 `packages/bazi-core/**`：纯 TypeScript，不依赖 React / Expo，所有计算与解读文字都在这里，必须有单测。
- 应用逻辑 `apps/app/src/lib/**`、`apps/app/src/store/**`：AI 接入、提醒、多语言、存储等；页面不要绕过它直接调平台接口。单测在 `apps/app/test/`（原生模块用替身）。
- 界面 `apps/app/src/app/**`（页面路由）、`components/**`、`constants/**`（主题）、`hooks/**`、`locales/**`（界面词典）、`apps/app/assets/**`。
- 网页模板与响应头 `apps/app/public/**`；构建与部署：`app.config.ts`、`metro.config.js`、`plugins/**`、`scripts/**`、`vercel.json`、`netlify.toml`、`deploy/**`。
- 界面需要新数据时在核心库加字段或函数（带测试），不要在页面里自己推算命理。

## 常用命令（仓库根目录）
- `npm test` — 核心库 + App 逻辑单测
- `npm run typecheck` — 核心库 + App 类型检查
- `npm run web` — 本地启动 Web 版
- `npm run build:web` — 导出网页版到 `apps/app/dist`（部署见 `docs/DEPLOY.md`）
- `npm run preview:web` — 本地预览网页版正式构建（与线上行为一致，含安全响应头）
- `npm run build:apk` — 构建 Android APK（产物在 `dist/`）

## 验收要点（踩过的坑）
- 「路由返回 200 / 静态导出成功」不代表页面能用：必须在浏览器里实际打开页面，确认控制台没有报错（例如 SDK 在 Metro 下的初始化错误只在客户端运行时出现）。
- Expo 开发服务器的服务端渲染会缓存旧模块；改了布局类文件看不到变化时，用 `--clear` 重启。
- 不要在 useEffect 里同步 setState（React Compiler lint 会报错）。
- 组件和 hook 里取「今天」「今年」用 `useToday()`（`lib/today.ts`），不要写 `new Date()`：React Compiler 会把它缓存成固定值，App 挂在后台过了夜，界面就停在昨天。事件回调里可以直接用。
- React Compiler 已开启：hook 返回的数据必须是不可变快照，不能原地修改对象后返回同一引用，否则界面不刷新（AI 生成「点了没反应」就是这个原因）。
- 可点击组件的布局样式（flex、宽度、外边距、alignSelf）要加在最外层 Pressable 上；加在内层会导致 Android 上按钮被压扁、文字消失（网页上看不出来）。
- 键盘避让：安卓是全面屏（edge-to-edge），窗口不会随键盘缩小，React Native 自带的 KeyboardAvoidingView 不可靠。统一用 react-native-keyboard-controller：页面滚动用 PageScrollView（内部已是 KeyboardAwareScrollView），弹层用 InkModal（已内置避让）；底部固定输入栏参照 `src/app/ask/[id].tsx`，用 useReanimatedKeyboardAnimation 的键盘高度在输入栏下方放等高占位块。不要用 KeyboardAvoidingView 的 automaticOffset（安卓 15 模拟器实测不生效，输入栏仍被挡）。键盘相关改动必须在安卓模拟器里实测（见 `docs/ANDROID_TESTING.md`）。
- 网页版是单页应用（`app.json` 的 `web.output: "single"`），不要改回 `static`：内容全取决于浏览器里的档案、语言和当天日期，预渲染会写死构建当天的内容并引发水合错误。页面模板是 `apps/app/public/index.html`；里面不要加内联 `<script>`（CSP 只允许本站脚本文件，保护浏览器里的 API Key），三份部署配置的 CSP 保持一致。
- react-native-web 会忽略值为 `undefined` 的样式：想在后一个样式里取消前一个的固定宽度，写 `width: 'auto'`；想换字体写具体的 `Fonts.sans`，不要写 `fontFamily: undefined`（安卓上生效、网页上不生效）。
- 弹层（`Sheet`、`InkModal`、`ConfirmDialog`）打开时会自动收起键盘（`useDismissKeyboardOnOpen`）；自己写 `Modal` 也要调用它，否则安卓上输入框在弹层打开时仍有焦点，弹层一关键盘又弹出来盖住表单。
- 平台专用实现用 `xxx.web.ts` 同名文件（Metro 按平台自动选择），例如 `src/lib/reminder.web.ts`：网页端不加载 expo-notifications。新增 `.web.ts` 文件后开发服务器要 `--clear` 重启才会生效。
- 品牌：App 名「天机」（副标题「观星知命」），图标源文件在 `apps/app/assets/brand/*.svg`（新月托星）。改图标时改 SVG 再导出 PNG，安卓自适应前景要留在中间约 61% 的安全区内。
- 命盘可能只有三柱（`chart.timeUnknown`，`pillars.length === 3`），任何地方都不要假设 `pillars[3]` 存在；称骨、紫微在时辰不详时返回 null。
- 子时规则（`ziHourMode`）决定 23 点多出生算哪一天：八字日柱、农历生日、称骨、紫微、虚岁必须一致。农历生日一律用 `lunarBirthday(chart)` / `lunarOfBirth()`（`lunarCalendar.ts`），不要自己拿公历日期去转。
- 时辰不详时公历、农历、日柱都按填写的日历日，起运按当天中午；`input.hour` 只在交节当天用来区分前后，不能当成出生时刻显示。
- 汉字表里有生僻字（占两个 UTF-16 单元），要用 `Array.from()` 按字拆开，不要直接用下标取。
- 出生地一律用 `placeToLocation(place)` / `customLocation(...)` 生成 BirthLocation（带时区），不要手拼；时间换算全在 `solarTime.ts`，不要在别处自己加减时区。
- 城市与时区数据是生成的（`worldData.ts`、`tzData.ts`），改数据请改 `scripts/data/` 里的种子表再重新生成（见 docs/DATA.md），不要手改生成文件。
- 多语言（7 种：简、繁、英、法、西、俄、阿）：界面文字一律 `t('键')`（`useT()`），键定义在 `src/locales/zh-Hans.ts`，其他语言文件类型为 `Record<UiKey, string>`，缺键会报错；不要拼接句子，用 `{参数}`。繁體由简体自动转换（`@/lib/i18n/Text` 的 Text 组件会把核心库中文也转繁）。日期用 `useFormat()`，档案的出生日期用 `f.birthDate()`（农历不能套公历格式），术语译名用 `f.termWith()`。阿拉伯语从右往左：间距用 start/end，方向图标在 `isRTL` 时翻转。
- 命理内容语言（第七轮）：核心库生成的解读文字有中、英两种（`setContentLang` / `withContentLang`，`src/lang.ts`）。中文界面用中文内容，其他界面语言一律用英文内容，App 自动同步。规则：
  - 数据里的「术语标识」（天干地支、五行、十神、强弱、吉凶等级、神煞、纳音、格局名、星曜……）永远是中文，逻辑靠它们判断；界面显示一律过 `f.termWith()`（英文名在 `packages/bazi-core/src/en/terms.ts`，统一命名标准）。
  - 给人看的文字字段（summary、段落、标签、宜忌、提醒……）由核心库按语言生成：模板句子用 `L('中文', 'English')`，大段静态文本放 `src/en/*.ts`（键与中文表一致，`test/en.test.ts` 检查完整、无汉字）。
  - 改中文文案后跑 `npm test`：`test/zhSnapshot.test.ts` 保证中文输出不被英文改造带歪；有意修改中文时用 `npx vitest run -u` 更新快照。
  - 新增内容函数时：中英文都要写，并加进 `test/corpus.ts`；英文模式下除术语标识字段（`test/enLeaks.ts` 的 ID_PATHS）外不得出现汉字。
  - 给 AI 的命盘描述始终是中文（`lib/ai/prompts.ts` 里按中文重排），AI 再按界面语言回答。
  - 页面上的地点名用 `usePlaceName()`，择吉事项用 `useLuckyEvents()`，术语解释用 `useExplainTerm()`，不要直接显示 `loc.name`、`LUCKY_EVENTS`。
- 网页版每个页面是单独的脚本，加载失败（发了新版、网络断了）由 `AppErrorBoundary` 兜底。托管配置里 `/_expo/`、`/assets/`、`/fonts/` 找不到文件必须返回 404，不能退回 `index.html`。
- 隐私与权限（1.5.1 起）：
  - 给 AI 的命盘描述（`packages/bazi-core/src/aiContext.ts`）不能出现名字和出生地名，只给时区；`test/regression.test.ts` 有检查。
  - 网页版不加载第三方资源：字体在 `apps/app/public/fonts/`，CSP 不放行外部样式和字体；新增外部资源前先想清楚会不会把访客 IP 发给第三方。
  - AI 请求带 Key 时不能用 http 发往公网（`lib/ai/client.ts` 的 `isLocalNetworkURL`，改它要同时改 `test/ai-client.test.ts` 里的伪装地址）；AI 设置里换了接口服务器会清空已保存的 Key。
  - AI 设置里只有「保存配置」「设为当前使用」会写入存储，「获取模型列表」「测试连接」只用表单里的内容。
  - AI 没有返回正文要当成失败，不能写进缓存。
  - 新增按档案存的本地数据时，删除档案和「清空全部档案」都要一起删（见 `store/profiles.ts`）。
  - 存储权限只给安卓 10 及以下（`plugins/withStoragePermissionLimit.js` 和海报页的判断要一起改）；安卓 11+ 保存海报不申请任何权限。
  - 网页版的 Key 没有加密：说到 Key 存放位置的文字，网页和手机 App 要分开写（如 `aiSettings.privacyFooterWeb`）。
  - AI 生成结束写缓存前要确认档案还在、出生信息没变（`isProfileCurrent`），否则清空档案后旧结果会冒出来。
- 发布 APK：在 GitHub Actions 的「Android APK」工作流构建，下载后用 `scripts/sign-apk.sh` 本机签名；不要用本机构建的包发布（原生库里会带上本机用户名和目录）。
