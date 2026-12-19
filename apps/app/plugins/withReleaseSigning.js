/**
 * Expo 配置插件：给 android release 构建接上正式签名。
 *
 * 签名信息不写进代码，构建时通过 Gradle 项目属性传入（scripts/build-apk.sh 从
 * ~/.mim/keystore.properties 读取后以 ORG_GRADLE_PROJECT_* 环境变量注入）：
 *   MIM_UPLOAD_STORE_FILE / MIM_UPLOAD_STORE_PASSWORD / MIM_UPLOAD_KEY_ALIAS / MIM_UPLOAD_KEY_PASSWORD
 * 未提供时回退到调试签名，保证任何人都能构建。
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = '// mim-release-signing';

const RELEASE_SIGNING = `
        ${MARK}
        release {
            if (project.hasProperty('MIM_UPLOAD_STORE_FILE')) {
                storeFile file(MIM_UPLOAD_STORE_FILE)
                storePassword MIM_UPLOAD_STORE_PASSWORD
                keyAlias MIM_UPLOAD_KEY_ALIAS
                keyPassword MIM_UPLOAD_KEY_PASSWORD
            }
        }`;

function applySigning(src) {
  if (src.includes(MARK)) return src;
  const sc = src.indexOf('signingConfigs {');
  if (sc < 0) throw new Error('withReleaseSigning: 找不到 signingConfigs 块');
  const insertAt = sc + 'signingConfigs {'.length;
  let out = src.slice(0, insertAt) + RELEASE_SIGNING + src.slice(insertAt);

  const bt = out.indexOf('buildTypes {');
  const rel = out.indexOf('release {', bt);
  const target = 'signingConfig signingConfigs.debug';
  const at = out.indexOf(target, rel);
  if (bt < 0 || rel < 0 || at < 0) throw new Error('withReleaseSigning: 找不到 release 构建类型的签名配置');
  out =
    out.slice(0, at) +
    "signingConfig project.hasProperty('MIM_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug" +
    out.slice(at + target.length);
  return out;
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') throw new Error('withReleaseSigning: 仅支持 Groovy build.gradle');
    cfg.modResults.contents = applySigning(cfg.modResults.contents);
    return cfg;
  });
};
module.exports.applySigning = applySigning;
