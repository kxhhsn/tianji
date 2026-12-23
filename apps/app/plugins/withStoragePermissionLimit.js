/**
 * Expo 配置插件：存储权限只在安卓 10 及以下声明。
 *
 * 安卓 11 起，应用往相册里新增图片不需要任何权限（保存海报只用到这个）；安卓 10 及以下没有存储权限就存不了。
 * Expo 模板和 expo-media-library 默认声明到安卓 12（maxSdkVersion=32），这里收紧到 29。
 * 页面里对应的判断见 src/app/poster/[id].tsx 的 handleNativeSave，两处要一起改。
 */
const { withAndroidManifest } = require('expo/config-plugins');

const STORAGE_PERMISSIONS = [
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
];

module.exports = function withStoragePermissionLimit(config) {
  return withAndroidManifest(config, (cfg) => {
    const { manifest } = cfg.modResults;
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    const list = (manifest['uses-permission'] = manifest['uses-permission'] ?? []);
    for (const name of STORAGE_PERMISSIONS) {
      let item = list.find((p) => p.$['android:name'] === name);
      if (!item) {
        item = { $: { 'android:name': name } };
        list.push(item);
      }
      item.$['android:maxSdkVersion'] = '29';
      item.$['tools:replace'] = 'android:maxSdkVersion';
    }
    return cfg;
  });
};
