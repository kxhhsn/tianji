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
    versionCode: 12,
    // 不进系统云备份：档案和 Key 本来就不在备份范围里，但已排的提醒（标题带档案名字）会被带上
    allowBackup: false,
    // 依赖库默认带入但本应用用不到的权限：悬浮窗（RN 调试用）、指纹/生物识别（secure-store 可选功能）
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.USE_BIOMETRIC',
      'android.permission.USE_FINGERPRINT',
      // expo-media-library 默认带的读取相册权限：本应用只保存海报，不读取用户照片
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VISUAL_USER_SELECTED',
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
        // 只用来保存海报（只写）：安卓 13+ 写入相册不需要读取权限，不申请「读取照片」
        granularPermissions: [],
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
    // 存储权限只在安卓 10 及以下声明：安卓 11 起保存海报不需要任何权限
    './plugins/withStoragePermissionLimit',
  ],
});
