#!/bin/bash
# Widget Chụp hủy: đặt ra màn hình chính, bấm là mở máy ảnh, ảnh vừa chụp về tới trang
source "$(dirname "$0")/chung.sh" 2> >(tee /tmp/may.log >&2)
touch "$R/thu-huy"; lich ""
truoc() { adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | tr -d '\r'; }
for _ in 1 2 3 4; do adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell dumpsys window | grep -q "mDreamingLockscreen=true\|isKeyguardShowing=true" || break; done
adb shell pm disable-user --user 0 com.google.android.gms; sleep 2
adb shell settings put secure location_mode 3; for q in FINE COARSE; do adb shell pm grant $P android.permission.ACCESS_${q}_LOCATION; done
(while sleep 2; do adb emu geo fix 105.8212364 21.0315238; done) >/dev/null 2>&1 & GEO=$!
nut() { adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml "$R/u.xml" >/dev/null
  python3 - "$R/u.xml" "$1" <<'PY' | xargs -r adb shell input tap
import re,sys
for m in re.finditer(r'<node[^>]*?>', open(sys.argv[1],encoding='utf8').read()):
    if re.search(r'(text|content-desc|resource-id)="[^"]*('+sys.argv[2]+')[^"]*"', m[0], re.I):
        x,y,a,b=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()); print((x+a)//2,(y+b)//2); break
PY
  sleep 4; }
adb logcat -c; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 10; chup e1
adb shell input tap 540 400; sleep 5; chup e2; nut 'Add to home|Add automatically|Thêm'
adb shell input tap 540 1050; sleep 5; chup e3; nut 'Add to home|Add automatically|Thêm'
xet "điện thoại nhận lời đặt widget" "$(grep -cE 'GET /bao-huy-(vuong|ngang)-true' /tmp/may.log)" 2
adb shell dumpsys appwidget | grep -E "$P" | head -12
xet "hai widget đã có trong máy" "$(adb shell dumpsys appwidget | sed -n '/^Widgets:/,/^Hosts:/p' | grep -cE "provider=.*$P/.*Widget")" 2
adb shell input keyevent HOME; sleep 4; chup e4-man-hinh
nut 'Chụp ảnh hàng'; sleep 4; T=$(truoc); echo "Sau khi bấm widget: $T"; chup e5-may-anh
xet "bấm widget mở máy ảnh" "$(echo "$T" | grep -qi camera && echo co)" co
nut 'NEXT|permission_allow|NO THANKS|While using|Got it'; nut 'NEXT|permission_allow|NO THANKS|While using|Got it'
nut 'shutter_button'; sleep 6; nut 'done_button'; sleep 3; chup e5b-hoi-muc; nut 'Xuất điều chuyển'; sleep 6; T=$(truoc); echo "Sau khi chụp: $T"; chup e6-ve-trang
xet "chụp xong mở app" "$(echo "$T" | grep -q "$P/.MainActivity" && echo co)" co
xet "ảnh vào đúng mục Xuất" "$(grep -c 'GET /bao-huy-muc-xuat-xuat' /tmp/may.log)" 1
xet "trang đọc được ảnh" "$(grep -c 'GET /bao-huy-anh-1-true' /tmp/may.log)" 1
for _ in $(seq 20); do grep -q 'GET /bao-huy-quan' /tmp/may.log && break; sleep 2; done; grep -o 'GET /bao-huy-quan[^ ]*' /tmp/may.log
xet "biết ảnh chụp ở quán" "$(grep -c 'GET /bao-huy-quan-1-true' /tmp/may.log)" 1
adb shell input keyevent HOME; sleep 4; chup e7-co-so
nut 'Chụp ảnh nhập điều chuyển'; sleep 4; nut 'shutter_button'; sleep 6; nut 'done_button'; sleep 8
xet "nút Nhập trên thanh ngang vào thẳng mục Nhập" "$(grep -c 'GET /bao-huy-muc-nhap-nhap' /tmp/may.log)" 1
adb shell input keyevent HOME; sleep 3; adb shell am start -n $P/.ChupActivity >/dev/null; sleep 5; adb shell input keyevent BACK; sleep 3; T=$(truoc); echo "Bấm lùi ở máy ảnh: $T"
xet "bấm lùi ở máy ảnh thì về màn hình chính" "$(echo "$T" | grep -qi launcher && echo co)" co
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 4; adb shell input tap 540 1750; sleep 3; adb shell input tap 540 1750; sleep 3
xet "nhập xong thì xoá ảnh chờ" "$(grep -c 'GET /bao-huy-con-0' /tmp/may.log)" 1
adb shell input keyevent HOME; sleep 4; chup e8-het-so
adb logcat -d | grep -E 'ChuongNVL|AndroidRuntime' | tail -20
kill $GEO; exit $HONG
