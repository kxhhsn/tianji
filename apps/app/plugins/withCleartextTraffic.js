/**
 * Expo 配置插件：允许 http（明文）请求。
 *
 * 为什么需要：用户可以在 AI 设置里连接自己电脑上的 Ollama（如 http://192.168.1.100:11434/v1）。
 * 安卓 9 起 release 包默认禁止明文 http，局域网 IP 又没法写进 network_security_config 的域名白名单，
 * 只能整体放开。内置的各 AI 平台地址都是 https，不受影响；只有用户自己填 http 地址时才会走明文。
 */
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    if (app) app.$['android:usesCleartextTraffic'] = 'true';
    return cfg;
  });
};
