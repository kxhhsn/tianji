# 安全说明 / Security

## 数据与 API Key

天机没有服务器，也不收集任何数据：

- 档案、设置保存在设备本地（App 内存储 / 浏览器 localStorage），不会进入系统云备份。换设备时用「我的 → 复制备份码」手动搬。
- 网页版不加载任何第三方资源（字体随网站部署），CSP 只允许本站脚本。
- AI 平台的 API Key 由用户自己填写：
  - 手机 App：保存在系统安全存储（Android Keystore）。
  - 网页版：浏览器没有安全的加密存储，默认保存在本浏览器的 localStorage（未加密）；可以在 AI 设置里关掉「在此浏览器记住 Key」，改为只在当前标签页有效。
  - 改了接口地址的服务器时，已保存的 Key 会被清空，需要重新填写，防止 Key 被发到新地址。
  - 带 Key 的请求不允许用 http 发往公网，只有本机、局域网地址（如自己电脑上的 Ollama）可以用 http。
- 使用 AI 时，发给所选平台的只有命盘（出生时间、性别和排盘结果）和你的问题，不含名字和出生地名。
- 「我的 → 清除 AI 设置与 Key」可以一次删掉本机保存的全部 Key。
- 仓库里没有、也不应该出现任何 API Key、签名文件或密码。发布用的 APK 在 GitHub Actions 构建，不含开发者电脑的路径和网络信息。

## 报告漏洞

如果你发现安全问题（例如 API Key 可能泄露、页面可被注入脚本），请不要公开提 Issue，
而是通过 GitHub 的 **Security → Report a vulnerability**（私密报告）告诉我们，并附上复现步骤。

If you find a security issue, please report it privately via GitHub's **Security → Report a vulnerability** instead of opening a public issue.
