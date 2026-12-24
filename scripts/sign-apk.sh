#!/usr/bin/env bash
# 给 GitHub Actions 构建的 APK 换上正式签名（签名文件和密码只在本机，不上传 GitHub）
#   用法：bash scripts/sign-apk.sh <从 Actions 下载的 apk>
#   产物：dist/tianji-<版本号>.apk
# 签名配置：~/.mim/keystore.properties（可用 MIM_KEYSTORE_PROPS 指定），格式见 scripts/build-apk.sh
# 为什么在 CI 构建：本机构建会把电脑用户名、目录写进原生库（C++ 断言里的源码路径），CI 的路径与个人无关。
set -euo pipefail
IN="${1:?用法：bash scripts/sign-apk.sh <apk>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROPS="${MIM_KEYSTORE_PROPS:-$HOME/.mim/keystore.properties}"
ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
BT="$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)"
[ -f "$PROPS" ] || { echo "找不到签名配置：$PROPS" >&2; exit 1; }

prop() { grep "^$1=" "$PROPS" | head -1 | cut -d= -f2- | tr -d '\r'; }
STORE_FILE="$(prop MIM_UPLOAD_STORE_FILE)"
KEY_ALIAS="$(prop MIM_UPLOAD_KEY_ALIAS)"
# 密码通过环境变量传给 apksigner，不出现在命令行（ps 看不到）
export SIGN_KS_PASS="$(prop MIM_UPLOAD_STORE_PASSWORD)"
export SIGN_KEY_PASS="$(prop MIM_UPLOAD_KEY_PASSWORD)"

VERSION="$("$BT/aapt2" dump badging "$IN" | sed -n "s/.*versionName='\([^']*\)'.*/\1/p" | head -1)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
"$BT/zipalign" -f -p 4 "$IN" "$TMP/aligned.apk"
mkdir -p "$ROOT/dist"
OUT="$ROOT/dist/tianji-$VERSION.apk"
"$BT/apksigner" sign --ks "$STORE_FILE" --ks-key-alias "$KEY_ALIAS" \
  --ks-pass env:SIGN_KS_PASS --key-pass env:SIGN_KEY_PASS --out "$OUT" "$TMP/aligned.apk"
rm -f "$OUT.idsig"
"$BT/apksigner" verify --print-certs "$OUT" | grep -E 'SHA-256' | head -1
echo ">> 完成：$OUT（$(du -h "$OUT" | cut -f1)）"
