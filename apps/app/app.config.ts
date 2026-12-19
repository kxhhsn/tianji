/**
 * 在 app.json 基础上补充原生构建配置。
 * app.json 里的名称、图标、启动图等由 UI 侧维护；这里只放包名、版本号和构建插件。
 */
import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  android: {
    ...config.android,
    // 应用唯一标识，上架后不可更改
    package: 'com.mim.bazi',
    versionCode: 10,
    // 依赖库默认带入但本应用用不到的权限：悬浮窗（RN 调试用）、指纹/生物识别（secure-store 可选功能）
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.USE_BIOMETRIC',
      'android.permission.USE_FINGERPRINT',
      // expo-notifications 默认带的推送（FCM）与各品牌桌面角标权限：本应用只用本地提醒、不显示角标，全部去掉
      'com.google.android.c2dm.permission.RECEIVE',
      'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE',
      'android.permission.READ_APP_BADGE',
      'com.sec.android.provider.badge.permission.READ',
      'com.sec.android.provider.badge.permission.WRITE',
      'com.htc.launcher.permission.READ_SETTINGS',
      'com.htc.launcher.permission.UPDATE_SHORTCUT',
      'com.sonyericsson.home.permission.BROADCAST_BADGE',
      'com.sonymobile.home.permission.PROVIDER_INSERT_BADGE',
      'com.anddoes.launcher.permission.UPDATE_COUNT',
      'com.majeur.launcher.permission.UPDATE_BADGE',
      'com.huawei.android.launcher.permission.CHANGE_BADGE',
      'com.huawei.android.launcher.permission.READ_SETTINGS',
      'com.huawei.android.launcher.permission.WRITE_SETTINGS',
      'com.oppo.launcher.permission.READ_SETTINGS',
      'com.oppo.launcher.permission.WRITE_SETTINGS',
      'me.everything.badger.permission.BADGE_COUNT_READ',
      'me.everything.badger.permission.BADGE_COUNT_WRITE',
    ],
  },
  plugins: [
    ...(config.plugins ?? []),
    [
      'expo-media-library',
      {
        photosPermission: '允许访问相册，用于保存命格海报',
        savePhotosPermission: '允许保存图片到相册，用于保存命格海报',
        isAccessMediaLocationEnabled: false,
        granularPermissions: ['photo'],
      },
    ],
    [
      'expo-notifications',
      {
        // 每日运势提醒（本地通知）。图标是白色新月托星，从 android-icon-monochrome 裁出
        icon: './assets/images/notification-icon.png',
        color: '#C8372D',
        defaultChannel: 'daily-fortune',
        enableBackgroundRemoteNotifications: false,
      },
    ],
    // 多语言：允许阿拉伯语从右往左排版（切换语言时由 lib/i18n 调 I18nManager.forceRTL 并重载）
    ['expo-localization', { supportsRTL: true }],
    // 注意：不加 expo-sharing 插件——它用于「接收」其他应用的分享，向外分享不需要
    './plugins/withReleaseSigning',
    // 允许连接局域网 http 地址（电脑上的 Ollama）
    './plugins/withCleartextTraffic',
  ],
});
