// Metro 配置
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// @anthropic-ai/sdk 的 ESM 构建（.mjs）内部有循环引用，经 Metro 转成 CommonJS 后会在模块初始化时
// 抛出 "Cannot access 'BETA_BROWSER_MEMBER_NAME_VALUES' before initialization"。
// 让 Metro 改用它的 CommonJS 构建（index.js，按 Node 的 require 条件解析），行为与 Node 一致。
const upstreamResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@anthropic-ai/sdk') {
    return { type: 'sourceFile', filePath: require.resolve('@anthropic-ai/sdk') };
  }
  return (upstreamResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
