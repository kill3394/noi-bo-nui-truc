#!/bin/bash
# Trang web trong app mở được máy ảnh và trình chọn ảnh, ảnh chụp về tới trang
source "$(dirname "$0")/chung.sh" 2> >(tee /tmp/may.log >&2)
touch "$R/thu-anh"; lich ""
truoc() { adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | tr -d '\r'; }
cham() { adb shell input tap "$1" "$2"; sleep 6; }
for _ in 1 2 3 4; do adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell dumpsys window | grep -q "mDreamingLockscreen=true\|isKeyguardShowing=true" || break; done
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 10; chup c1
cham 540 1200; T=$(truoc); echo "Sau khi bấm Chụp: $T"; chup c2-chup
xet "nút chụp mở máy ảnh" "$(echo "$T" | grep -qi camera && echo co)" co
# Bỏ qua màn hình giới thiệu của máy ảnh ảo rồi chụp và xác nhận
nut() { adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml "$R/u.xml" >/dev/null
  python3 - "$R/u.xml" "$1" <<'PY' | xargs -r adb shell input tap
import re,sys
for m in re.finditer(r'<node[^>]*?>', open(sys.argv[1],encoding='utf8').read()):
    if re.search(r'(text|content-desc|resource-id)="[^"]*('+sys.argv[2]+')[^"]*"', m[0], re.I):
        x,y,a,b=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()); print((x+a)//2,(y+b)//2); break
PY
  sleep 4; }
ke() { grep -oE '(text|content-desc|resource-id)="[^"]+"' "$R/u.xml" | sort -u | tr '\n' ' ' | cut -c1-900; echo; }
nut 'NEXT|permission_allow|NO THANKS|While using|Got it'; ke; nut 'NEXT|permission_allow|NO THANKS|While using|Got it'; ke
nut 'shutter_button'; sleep 6; chup c3-da-chup; nut 'done_button'; ke; sleep 6; chup c4-ve-trang; echo "Sau khi xác nhận: $(truoc)"; adb shell "ls -l /data/data/$P/cache/chup.jpg"
xet "ảnh chụp về tới trang" "$(grep -c 'GET /bao-anh-[0-9]' /tmp/may.log)" 1; grep -o "bao-anh-[0-9x]*" /tmp/may.log | head -1
cham 540 1900; T=$(truoc); echo "Sau khi bấm Chọn: $T"; chup c5-chon
xet "nút chọn ảnh mở trình chọn" "$(echo "$T" | grep -qiE 'documentsui|picker|photo|media' && echo co)" co
adb shell input keyevent BACK; sleep 3; cham 540 1900; xet "bấm lùi rồi vẫn chọn lại được" "$(truoc | grep -qiE 'documentsui|picker|photo|media' && echo co)" co
exit $HONG
