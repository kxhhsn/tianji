# UI 规格：多语言（第六轮下半）

> 用户要求：设置里加语言，至少联合国六种官方语言，再加繁體中文，共 7 种：
> 简体中文、繁體中文、English、Français、Español、Русский、العربية（阿拉伯语从右往左）。
> 范围（用户选定）：**界面全部翻译 + AI 用所选语言回答**；本地算法写的命理解读正文暂时保持中文。
> 繁體中文由简体自动转换，命理内容也一起显示成繁体。

## 1. Claude 已提供的基础设施（`@/lib/i18n`，不要改）

| 用途 | API |
|---|---|
| 翻译界面文字 | `const t = useT(); t('chart.title')`；带参数 `t('fuzzy.count', { n: 3 })`（词典里写 `{n}`） |
| 当前语言 | `const { locale, isRTL, isHant, isChinese, setting, setLocale } = useLocale()` |
| 切换语言 | `await setLocale('en')` / `setLocale('system')`；进出阿拉伯语时原生端会自动重载应用 |
| 语言列表 | `LOCALES`（`id`、`native` 本语言写法、`rtl`）；「跟随系统」文字 `t('locale.system')`，系统语言 `systemLocale()` |
| 日期时间 | `const f = useFormat(); f.date(y,m,d)`、`f.monthDay(m,d)`、`f.yearMonth(y,m)`、`f.time(h,mi)`、`f.weekday(0-6)` |
| 术语译名 | `f.term('七杀')` → 'Seven Killings'（中文界面返回 undefined）；`f.termWith('七杀')` → '七杀 · Seven Killings'（中文界面只返回原词） |
| 繁體转换 | `import { Text } from '@/lib/i18n/Text'` 代替 react-native 的 Text：繁體界面自动把子节点里的简体转成繁体；非组件场景用 `const tc = useTc(); tc(text)` |
| AI 平台 | 平台列表用 `useAiProviders()`（名称、介绍、使用说明已翻译），分组用 `useProviderGroups()`；`useAiStatus().provider` 已翻译 |
| 错误提示 | hooks 返回的 `message`（排盘、姓名、模糊生辰、AI、提醒）已经是当前语言，直接显示 |

词典文件：
- `src/locales/zh-Hans.ts`：**源语言**，所有界面文字的键都在这里定义（`as const`），类型 `UiKey` 由它导出。
- `src/locales/en.ts`、`fr.ts`、`es.ts`、`ru.ts`、`ar.ts`：类型都是 `Record<UiKey, string>`，**缺键会类型报错**。
- lib 自己的文字（AI 错误、提醒、平台介绍、推荐问题）在 `src/lib/i18n/strings.ts`、`src/lib/ai/providerI18n.ts`，由 Claude 维护，界面不用管。
- 已有两个键：`language.title`、`language.footer`（语言设置区用）。

## 2. 本次任务（分两步）

### 第一步（这次）：抽取文字 + 英文 + 语言设置 + 从右往左

1. **把界面里所有给用户看的中文**（`src/app/**`、`src/components/**`、`src/constants/**`、`src/hooks/**`）移到 `zh-Hans.ts`，代码里换成 `t('…')`：
   - 包括：页面标题、导航标题（`Stack.Screen` 的 `title`）、按钮、标签、占位符、空状态、弹窗、提示、`accessibilityLabel`、标签栏名称。
   - 不包括：注释；核心库返回的数据（命盘里的干支、解读、提醒等，原样显示）；用作逻辑判断的中文常量（如五行 `'木'` 当键用）。
   - 键名按页面分组：`common.*`（确定/取消/保存/删除…）、`tabs.*`、`today.*`、`charts.*`、`chart.*`、`fuzzy.*`、`aiSettings.*`、`form.*`、`picker.*` …
   - **不要拼接句子**：`'共' + n + '种'` 改成一个键 `'fuzzy.count': '共 {n} 种'`，各语言语序不同。
   - 手写的日期（`${y}年${m}月${d}日`）换成 `useFormat()`。
   - `constants/theme.ts` 里如果有给用户看的文字（五行名、等级名等），显示时用 `f.termWith()` 或 `t()`；作为逻辑键的中文保留。
2. **英文 `en.ts` 完整翻译**（所有键）。法、西、俄、阿四个文件这一步先写成 `{ ...en, 'language.title': …, 'language.footer': … }`（保留已有两个键的译文），保证能编译；第二步再由专人逐语言翻译。
3. **核心库中文内容的显示**：
   - 所有 UI 文件的 `Text` 改从 `@/lib/i18n/Text` 导入（其他组件仍从 react-native 导入），这样繁體界面下命理解读等也会自动变繁体。
   - 非中文界面：命理解读正文保持中文；但短标签——五行、阴阳、十神、身强身弱、运势等级（大吉…凶）、生肖、四柱名、日主、大运、流年、用神/喜神/忌神——在表头、徽章、标签处用 `f.termWith(x)` 或在中文下方加一行小字 `f.term(x)`，让外国用户看得懂。四柱表的天干地支大字保持中文，可在下方小字加 `f.term(gan)`（拼音）。
   - 在命盘页、今日运势页顶部（非中文界面时）显示一条小提示：`t('language.footer')` 的意思（命理正文目前只有中文，AI 会用所选语言回答），引导去用 AI 详批。
4. **语言设置**：「我的」里加一行「语言 / Language」（图标随意），右侧显示当前语言（`LOCALES` 的 `native`；跟随系统时显示 `t('locale.system')` + 系统语言名）。点开 Sheet：
   - 第一项「跟随系统」，下面 7 种语言（用 `native` 显示，即「English」「العربية」，不翻译），当前项打勾；
   - 选中后 `setLocale(id)`；涉及阿拉伯语方向变化时先显示 `t('locale.reloadHint')` 的确认（原生端会重载）；
   - 底部 footer：`t('language.footer')`。
   - 新建排盘页（首次使用的人最先看到）右上角也可放一个小的语言入口（可选）。
5. **从右往左（阿拉伯语）**：
   - 原生端切到阿拉伯语后 React Native 会整体镜像（flexDirection row 反向、marginLeft/Right 互换）；网页端只设置了 `<html dir="rtl">`，`left/right` 不会自动互换。所以：
   - 表示「开头/结尾」的间距、定位一律改用 `marginStart/marginEnd`、`paddingStart/paddingEnd`、`start/end`（不用 left/right）；
   - 表示方向的图标（›、返回箭头、展开箭头）在 `isRTL` 时水平翻转 `transform: [{ scaleX: -1 }]`；
   - 文本对齐不要写死 `textAlign: 'left'`，用默认或 `'auto'`；
   - 横向滚动列表、对比表、四柱表在阿拉伯语下检查一遍顺序与对齐（四柱可以保持「年月日时」从右往左，这符合阿拉伯语阅读顺序）。
6. **文字变长**：法、西、俄语通常比中文长 2–3 倍：按钮、分段控件、标签栏、胶囊要能换行或缩小（`numberOfLines` + `adjustsFontSizeToFit`，或改成可换行布局），不要截断成「…」看不懂。标签栏名称请用短词（`tabs.*`）。

### 第二步（之后，另派任务）：fr / es / ru / ar 逐语言完整翻译

## 3. 验收（第一步）

- 仓库根目录 `npm run typecheck` 0 错误；`apps/app` 下 `npx expo lint` 0 问题。
- `grep` 检查：`src/app`、`src/components` 里除注释、核心库数据、逻辑常量外不再有中文字面量（请在报告里列出保留的中文及原因）。
- 浏览器（端口 8100，`--clear`）390px 宽实测，控制台无报错：
  - 简体：主要页面与改造前一致；
  - 繁體：界面与命盘解读都是繁体（抽查「命盘」「今日」「推算时辰」「AI 设置」）；
  - English：主要页面（今日、命盘列表、命盘详情、排盘表单、出生地选择器、推算时辰、AI 设置、我的、工具、发现）无中文界面文字、无截断；
  - العربية：同上几页检查从右往左布局，图标方向正确，无重叠。
  - 浅色 + 深色各看一遍关键页。
- 需要 lib 新增文字或函数时，在 `src/lib/**` 里加（见 `AGENTS.md`「代码分层」）。
