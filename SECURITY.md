# 安全说明 / Security

## 数据与 API Key

天机没有服务器，也不收集任何数据：

- 档案、设置保存在设备本地（App 内存储 / 浏览器 localStorage）。
- AI 平台的 API Key 由用户自己填写：App 里保存在系统安全存储（Android Keystore），网页版保存在浏览器本地。
  请求从用户设备直接发往所选平台，不经过任何中转服务器。
- 仓库里没有、也不应该出现任何 API Key、签名文件或密码。

## 报告漏洞

如果你发现安全问题（例如 API Key 可能泄露、页面可被注入脚本），请不要公开提 Issue，
而是通过 GitHub 的 **Security → Report a vulnerability**（私密报告）告诉我们，并附上复现步骤。

If you find a security issue, please report it privately via GitHub's **Security → Report a vulnerability** instead of opening a public issue.
