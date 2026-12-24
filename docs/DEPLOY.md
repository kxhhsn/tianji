# 网页版部署（天机）

网页版和 App 是同一套代码。所有计算在浏览器里完成，没有后端，也不收集数据：
档案、设置、AI Key 都保存在用户自己的浏览器（localStorage）里，AI 请求从用户浏览器直接发往他选的平台。
所以部署就是把一个静态文件夹放到任意静态托管上。

## 1. 构建与本地预览

```bash
npm ci                 # 仓库根目录（npm workspaces），Node 22（见 .nvmrc）
npm run build:web      # 产物在 apps/app/dist（约 8 MB；首次打开下载约 1.5 MB（gzip 后），之后走缓存）
npm run preview:web    # 本地预览正式构建：http://localhost:8080（行为和线上一致，含安全响应头）
```

上线前在预览里随便点几个页面，再用手机浏览器打开电脑的局域网地址看一眼。

### 为什么是单页应用（`web.output: "single"`）

`apps/app/app.json` 里 `web.output` 是 `single`：整站只有一个 `index.html`，所有地址都返回它，由前端路由显示对应页面。
不用 `static`（构建时预渲染每个页面）是因为本应用的内容全部取决于浏览器里的档案、语言和当天日期：
预渲染会把构建当天的日期、黄历和中文写死进 HTML，换一天或用外文浏览器打开时内容对不上，React 会报水合错误（#418）并整页重绘。

页面模板是 `apps/app/public/index.html`（标题、描述、分享卡片、图标、启动画面都在这里）。
`apps/app/public/` 里的其他文件会原样复制到网站根目录：

| 文件 | 作用 |
|---|---|
| `_headers` | Cloudflare Pages / Netlify 的响应头（安全头 + 缓存） |
| `manifest.webmanifest`、`icons/` | 手机浏览器「添加到主屏幕」后像 App 一样打开（iPhone 用户只能用网页版，这个很有用） |
| `fonts.js`、`fonts/` | 异步加载标题字体 Noto Serif SC（随网站部署，约 6 MB 分片，浏览器只下载用到的字；不访问 Google 等第三方） |
| `robots.txt` | 允许搜索引擎收录 |
| `_expo/404.html`、`assets/404.html`、`fonts/404.html` | 这三个目录里的文件找不到时返回 404，而不是 `index.html` |

## 2. 选托管平台

| 平台 | 国内访问 | 要备案吗 | 配置 |
|---|---|---|---|
| Cloudflare Pages | 绑定自己的域名后一般可用，`*.pages.dev` 时好时坏 | 不用 | 见下方，无需额外文件 |
| Vercel | `*.vercel.app` 在国内打不开，必须绑定自己的域名 | 不用 | 仓库根目录 `vercel.json` |
| Netlify | 能打开，偏慢 | 不用 | 仓库根目录 `netlify.toml` |
| 阿里云 OSS / 腾讯云 COS + CDN | 快 | **要**（域名 + ICP 备案） | 见下方 |
| 自己的服务器（Nginx、宝塔面板） | 国内服务器快 | 国内服务器**要** | `deploy/nginx.conf` |

面向国内用户、又不想备案：Cloudflare Pages 或 Vercel + 自己的域名（域名不必备案，服务器在海外）。
面向国内用户、追求速度和稳定：国内云 + 备案。

### Cloudflare Pages

1. 把仓库推到 GitHub / GitLab，在 Cloudflare 控制台 Workers & Pages → Create → Pages → 连接仓库。
2. Framework preset 选 None；Build command 填 `npm run build:web`；Build output directory 填 `apps/app/dist`。
3. 环境变量加 `NODE_VERSION` = `22`（仓库里的 `.nvmrc` 也会被识别）。
4. 部署后在 Custom domains 绑定自己的域名。

注意：Cloudflare Pages 在网站根目录**没有** `404.html` 时会自动把未知地址交给 `index.html`，这正是单页应用需要的。
**不要**在根目录加 `404.html`（`_expo/`、`assets/`、`fonts/` 里的那三个要保留，作用见下面「发新版时」），也**不要**在 `_redirects` 里写 `/* /index.html 200`——Cloudflare 的重定向规则优先于真实文件，
会把脚本文件也改写成 `index.html`，整站白屏。

不想连仓库也可以直接上传：本地 `npm run build:web` 后，`npx wrangler pages deploy apps/app/dist`。

### Vercel

导入仓库即可，`vercel.json` 已写好构建命令、输出目录、单页应用改写和响应头（Vercel 先找真实文件，找不到才改写到 `index.html`）。
绑定自己的域名（`vercel.app` 在国内被墙）。

### Netlify

导入仓库即可，`netlify.toml` 已写好构建命令、输出目录、Node 版本和单页应用规则；响应头读 `dist/_headers`。

### 阿里云 OSS / 腾讯云 COS（+ CDN）

1. 域名完成 ICP 备案。
2. 新建存储桶（公共读），把 `apps/app/dist` 里的**全部内容**（含 `_expo`、`assets` 文件夹）上传到桶根目录。
3. 开启静态网站托管：默认首页 `index.html`；默认 404 页（错误文档）也填 `index.html`，错误文档的 HTTP 状态码选 **200**（单页应用靠它打开 `/chart/xxx` 这类地址）。
   这种托管没法把脚本目录排除在外，所以发新版时先传 `_expo`、`assets`，最后传 `index.html`，旧脚本保留几天再删。
4. 绑定 CDN 加速域名，开启 HTTPS 和 gzip / Brotli 压缩。
5. 缓存规则：`/_expo/static/`、`/assets/`、`/fonts/` 目录缓存 1 年；`index.html` 不缓存（或 1 分钟），否则发新版后用户要等缓存过期。
6. 响应头（CDN 控制台「HTTP 头」）照 `apps/app/public/_headers` 填，至少加 `X-Content-Type-Options`、`X-Frame-Options`、`Content-Security-Policy`。

### 自己的服务器（Nginx / 宝塔）

把 `dist` 里的全部内容上传到网站目录，Nginx 配置参照 `deploy/nginx.conf`（HTTPS、gzip、缓存、单页应用回退、安全头）。
宝塔面板：网站 → 设置 → 伪静态填 `location / { try_files $uri /index.html; }`，其余照 `nginx.conf` 加到配置文件里。

### 局域网测试服务器（没有 root 也能跑）

`deploy/serve-lan.py` 是一个只依赖 Python 3 的静态服务器，行为与线上一致（深层地址刷新、`_headers` 安全头、gzip 压缩），
适合放在局域网里的一台机器上给手机测试。下面的 `user@server` 换成你自己的机器：

```bash
npm run build:web
ssh user@server 'mkdir -p ~/tianji/web'
scp deploy/serve-lan.py user@server:tianji/
rsync -az --delete apps/app/dist/ user@server:tianji/web/
ssh user@server 'cd ~/tianji && setsid nohup python3 serve-lan.py web 8080 > serve.log 2>&1 < /dev/null &'
```

- 打开 `http://服务器IP:8080` 即可。发新版只需再执行一次 `rsync`，刷新页面就生效；只有改了 `_headers` 才需要重启服务（先 `pkill -f serve-lan.py`）。
- 开机自启：在服务器的 `crontab -e` 里加一行 `@reboot cd ~/tianji && python3 serve-lan.py web 8080 > serve.log 2>&1`。
- 这是 http 不是 https：手机浏览器不会弹「安装应用」提示（「添加到主屏幕」仍可用）；复制等其他功能正常。

## 3. 上线前检查

- [ ] 用 HTTPS 访问（复制、添加到主屏幕都要求 HTTPS）。
- [ ] 直接打开一个深层地址（如 `https://你的域名/chart/abc`），应显示「档案不存在」；打开乱写的地址（如 `/abc`）应显示「页面不存在」，都不应是托管平台自己的 404 页面。
- [ ] 打开浏览器开发者工具的控制台，点几个页面，没有红色报错（尤其是 `Content-Security-Policy` 相关）。
- [ ] 新建一个档案，刷新页面后还在（保存在浏览器本地）。
- [ ] 在「我的 → AI 设置」配好一个平台，点「测试连接」能通。
- [ ] 手机上「添加到主屏幕」，图标和名称是「天机」。
- [ ] 服务器在国内：首页底部要显示 ICP 备案号并链接到 https://beian.miit.gov.cn/（目前页面上还没有这个位置，确定域名和备案号后再加）。

## 4. AI 平台与网页版

网页版的 AI 请求是浏览器直接发往平台的，平台必须允许跨域（CORS）。2026-12 在 Chrome 里实测：

| 平台 | 网页版 |
|---|---|
| DeepSeek、通义千问、Kimi、小米 MiMo（含 Token Plan）、百度千帆、MiniMax、硅基流动、OpenRouter、Claude、Gemini | 可以直连 |
| OpenAI、豆包 | Key 正确时可用；Key 错误时平台的报错不带跨域头，网页只能提示「连接失败」（已在提示里说明） |
| 智谱 GLM、腾讯混元、Ollama 云端 | 平台不允许网页调用，**网页版的平台列表里已隐藏**（`providers.ts` 的 `webUnsupported`），App 里正常 |
| 本机 Ollama | 电脑上要设置环境变量 `OLLAMA_ORIGINS=https://你的域名`，只放行你自己的网站（不要写 `*`，那样任何网页都能调用这台电脑上的 Ollama）；https 网页只能连 `http://localhost`，连不了局域网其他电脑（浏览器拦截混合内容） |

平台政策会变。用户反馈某个平台网页版用不了时，在浏览器里对它的接口发一次 OPTIONS 预检看有没有 `Access-Control-Allow-Origin`。

## 5. 安全与隐私

- 内容安全策略（CSP）只允许本站脚本，不允许内联脚本：即使将来某处出现注入，也偷不走存在浏览器里的 API Key。
  `public/index.html` 里不要再加内联 `<script>`（要加就放到单独的 .js 文件里）；三份配置（`_headers`、`vercel.json`、`deploy/nginx.conf`）的 CSP 保持一致。
- `connect-src` 放开了所有 https/http 地址，因为用户可以填自定义 AI 接口和本机 Ollama。
- 网页不向任何第三方发请求（字体随网站部署）；只有用户自己使用 AI 时，浏览器才会连接他选的 AI 平台。
- 命理类网站在国内备案和应用商店审核中可能被认定为「封建迷信」内容而受限；网站名称、简介建议用「传统文化」「黄历」「八字排盘」等表述，页面上已有「仅供娱乐参考」的免责声明。

## 6. 发布新版本

重新 `npm run build:web` 并上传（或推送仓库让平台自动构建）。脚本和图片文件名带内容哈希，可以长期缓存；
`index.html` 不缓存（Cloudflare Pages、Vercel、Netlify 默认就是每次重新确认，Nginx 配置里写了 `no-cache`），用户刷新页面就是新版。

**发新版时正开着页面的用户**：每个页面是单独的脚本，点进还没打开过的页面时，旧版的脚本可能已经不在了。应用会自动刷新一次换成新版；
仍然失败才提示「页面没有加载出来」（`apps/app/src/components/AppErrorBoundary.tsx`）。

找不到脚本时要返回 404：如果返回 `index.html`，浏览器会按脚本的缓存规则把这个网页存一年。各平台的配置都已处理好，换别的托管时要保证 `/_expo/`、`/assets/`、`/fonts/` 不参与单页应用回退。
