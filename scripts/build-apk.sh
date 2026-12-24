#!/usr/bin/env bash
# 一键构建 Android APK
#   用法：npm run build:apk
#   产物：dist/tianji-<版本号>.apk
# 依赖：JDK 17（默认 ~/.local/jdk-17）、Android SDK（默认 ~/Android/Sdk）
# 签名：读取 ~/.mim/keystore.properties（可用 MIM_KEYSTORE_PROPS 指定），没有则用调试签名
# 发布用的包请在 GitHub Actions 构建（Android APK 工作流）再用 scripts/sign-apk.sh 签名：
# 本机构建的原生库里会带上本机的用户名和目录
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export JAVA_HOME="${JAVA_HOME:-$HOME/.local/jdk-17}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$JAVA_HOME/bin:$PATH"
PROPS="${MIM_KEYSTORE_PROPS:-$HOME/.mim/keystore.properties}"

cd "$ROOT/apps/app"
echo ">> 生成 Android 原生工程"
CI=1 npx expo prebuild --platform android --no-install --clean

# 只打 arm64-v8a / armeabi-v7a，覆盖几乎所有真机，体积约减半
if grep -q '^reactNativeArchitectures=' android/gradle.properties; then
  sed -i 's/^reactNativeArchitectures=.*/reactNativeArchitectures=arm64-v8a,armeabi-v7a/' android/gradle.properties
else
  # 生成的 gradle.properties 末尾可能没有换行，先补一个，避免拼到上一行
  printf '\nreactNativeArchitectures=arm64-v8a,armeabi-v7a\n' >> android/gradle.properties
fi

# 开发服务器地址写死成 localhost：默认会把构建电脑的局域网 IP 写进 APK（正式包用不到）
if grep -q '^reactNativeDevServerIp=' android/gradle.properties; then
  sed -i 's/^reactNativeDevServerIp=.*/reactNativeDevServerIp=localhost/' android/gradle.properties
else
  # 生成的 gradle.properties 末尾可能没有换行，先补一个
  printf '\nreactNativeDevServerIp=localhost\n' >> android/gradle.properties
fi

if [ -f "$PROPS" ]; then
  echo ">> 使用正式签名：$PROPS"
  # 只认「名称=值」的行：注释、空行、Windows 换行符都不会出错
  while IFS= read -r line || [ -n "$line" ]; do
    if [[ "${line%$'\r'}" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      export "ORG_GRADLE_PROJECT_${BASH_REMATCH[1]}=${BASH_REMATCH[2]}"
    fi
  done < "$PROPS"
else
  echo ">> 未找到签名配置，使用调试签名（仅供测试，正式发布前请配置）"
fi

echo ">> Gradle 构建 release APK"
(cd android && ./gradlew assembleRelease --no-daemon --console=plain)

VERSION="$(node -p "require('./app.json').expo.version")"
mkdir -p "$ROOT/dist"
OUT="$ROOT/dist/tianji-$VERSION.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
echo ">> 完成：$OUT（$(du -h "$OUT" | cut -f1)）"
