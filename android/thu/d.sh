#!/bin/bash
# Ảnh trang vẽ ra: lưu vào Thư viện, sao chép, chia sẻ, gọi từ khung lồng hai lớp
source "$(dirname "$0")/chung.sh" 2> >(tee /tmp/may.log >&2)
touch "$R/thu-luu"; lich ""
for _ in 1 2 3 4; do adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell dumpsys window | grep -q "mDreamingLockscreen=true\|isKeyguardShowing=true" || break; done
adb shell pm disable-user --user 0 com.google.android.gms; sleep 2
adb logcat -c; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 10; chup d1
adb shell input tap 540 500; sleep 5
xet "trang báo lưu được" "$(grep -c 'GET /bao-ra-luu-ok' /tmp/may.log)" 1
adb shell content query --uri content://media/external/images/media --projection _display_name:relative_path:mime_type:_size:is_pending | tee /tmp/q
xet "ảnh có trong Thư viện" "$(grep -c 'bao-cao-test-tra-2027-01-01.png, relative_path=Pictures/Nui Truc/, mime_type=image/png.*is_pending=0' /tmp/q)" 1
adb pull "/sdcard/Pictures/Nui Truc/bao-cao-test-tra-2027-01-01.png" /tmp/l.png; file /tmp/l.png
xet "ảnh lưu đúng cỡ" "$(file /tmp/l.png | grep -c '1280 x 900')" 1
adb shell input tap 540 1150; sleep 4; chup d2
xet "trang báo sao chép được" "$(grep -c 'GET /bao-ra-chep-ok' /tmp/may.log)" 1
xet "dán lại đúng ảnh vừa chép, nền trong thành trắng" "$(grep -c 'GET /bao-ra-dan-1-1280x900-den-trang' /tmp/may.log)" 1; grep -o 'GET /bao-ra-dan[^ ]*' /tmp/may.log
adb shell "ls -l /data/data/$P/cache/ra"
adb shell input tap 540 1750; sleep 6; chup d3; T=$(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | tr -d '\r'); echo "$T"
xet "trang báo chia sẻ được" "$(grep -c 'GET /bao-ra-chiase-ok' /tmp/may.log)" 1
xet "bảng chia sẻ hiện ra" "$(echo "$T" | grep -qiE 'chooser|resolver' && echo co)" co
adb logcat -d | grep -E 'ChuongNVL|AndroidRuntime' | tail -20
exit $HONG
