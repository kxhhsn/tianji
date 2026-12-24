# 安卓模拟器实测

浏览器测不出安卓特有的问题（键盘遮挡、按钮压扁、通知等），这类改动要在模拟器里实测。

## 准备

- Android SDK（默认 `~/Android/Sdk`）+ JDK 17（默认 `~/.local/jdk-17`，可用 `JAVA_HOME` 覆盖）。
- 建一个 Android 15 虚拟机（例如 Pixel 6、手势导航），下文以 `mim35` 为例。
- Linux 需要 `/dev/kvm` 权限：`sudo usermod -aG kvm $USER`，重新登录后长期有效。
  不要用 `setfacl` 临时授权：实测约 1 分钟后就被系统自动收回，新开的模拟器启动不了。
- 启动：`~/Android/Sdk/emulator/emulator -avd mim35 -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect`

## 测试包

`npm run build:apk` 打出的正式包只含 ARM（arm64-v8a、armeabi-v7a），覆盖几乎所有真机；
但在 x86_64 模拟器的 ARM 转译下一启动就崩（SoLoader 去找 x86_64 的 `libreactnative.so`），真机不受影响。
模拟器上一律装 x86_64 测试包（同一份代码、同一签名，可直接覆盖安装测升级）：

```bash
npm run build:apk                      # 先跑一次，生成 apps/app/android 原生工程
cd apps/app/android
./gradlew assembleRelease -PreactNativeArchitectures=x86_64
adb install -r app/build/outputs/apk/release/app-release.apk
```

## 操作技巧

- 找控件坐标：`adb shell uiautomator dump`；操作：`adb shell input tap/text/swipe`；截图：`adb exec-out screencap -p > shot.png`。
- 模拟器访问电脑上的服务（如本地模拟的 AI 接口）：`adb reverse tcp:8200 tcp:8200` 后用 `http://127.0.0.1:8200`（有的环境里 `10.0.2.2` 连不通）。
- 测每日提醒：`adb root` 后 `adb shell settings put global auto_time 0`，`adb shell date MMDDhhmmYYYY.ss` 把时间拨到提醒时间之后即触发。
  测「App 关闭时点通知」先 `adb shell am kill com.mim.bazi`（不要 force-stop，会清掉已排的提醒）。测完 `auto_time` 改回 1。
- 提醒是非精确闹钟（精确闹钟权限谷歌只给闹钟类应用），系统可能推迟最多约 1 小时送达，属正常现象。

## 每次发版建议过一遍

- 老版本数据直接覆盖升级，档案还在。
- 新建档案：键盘输入、出生地搜索（含海外城市夏令时）、日期/时辰选择后键盘不会再弹出。
- 命盘、紫微、海报保存到相册。改动相册或存储权限时，还要在 Android 12 和 Android 10 上各测一遍（拒绝、允许两种情况）：
  Android 11 起保存图片不需要权限，Android 10 及以下必须申请，走的是两套原生代码。
- AI 设置：获取模型、测试连接、详批与问命流式输出；问命输入栏不被键盘挡住。
- 切换阿拉伯语（从右往左重载）再切回：要在 15 秒内切回一次，确认界面方向跟着恢复。
- 把时间拨过零点再回到前台：「今日」「每日运势」「黄历」都换成新的一天。
- 每日提醒：权限弹窗、排程、App 关闭时点通知进入当天运势。
- 深色模式。
