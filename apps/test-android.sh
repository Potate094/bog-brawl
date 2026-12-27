#!/bin/bash
# Installs the APK on a running emulator, walks through the first screens and saves pictures in shots/.
mkdir -p shots; A=com.bogbrawl.game
adb install -r android/app/build/outputs/apk/release/app-release.apk || exit 1
adb logcat -c; adb shell am start -W -n $A/.MainActivity
sleep 25; adb exec-out screencap -p > shots/1-start.png
adb shell input tap 1200 540; sleep 6; adb exec-out screencap -p > shots/2-intro.png
adb shell input keyevent 4; sleep 6; adb exec-out screencap -p > shots/3-back.png
adb shell dumpsys window | grep -E "mCurrentFocus|mCurrentRotation" | tee shots/focus.txt
adb logcat -d | grep -E "Capacitor|chromium|AndroidRuntime" > shots/log.txt
PID=$(adb shell pidof $A); echo "pid=$PID"; [ -n "$PID" ] && ! grep -q "FATAL EXCEPTION" shots/log.txt
