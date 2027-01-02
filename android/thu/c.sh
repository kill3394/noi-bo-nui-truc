#!/bin/bash
# Trang web trong app mở được máy ảnh và trình chọn ảnh, ảnh chụp về tới trang
source "$(dirname "$0")/chung.sh" 2> >(tee /tmp/may.log >&2)
touch "$R/thu-anh"; lich ""
truoc() { adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | tr -d '\r'; }
cham() { adb shell input tap "$1" "$2"; sleep 6; }
for _ in 1 2 3 4; do adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell dumpsys window | grep -q "mDreamingLockscreen=true\|isKeyguardShowing=true" || break; done
adb shell pm disable-user --user 0 com.google.android.gms; sleep 2 # màn hình đăng nhập Google che mất app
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
adb shell input keyevent BACK; sleep 3
# Chọn hai ảnh một lúc: một ảnh hôm nay, một ảnh cũ, để xem trang nhận đủ và đọc được ngày ảnh
adb shell "mkdir -p /sdcard/Pictures; screencap -p /sdcard/Pictures/moi.png; screencap -p /sdcard/Pictures/cu.png; touch -d '2026-12-01 10:00:00' /sdcard/Pictures/cu.png; ls -l /sdcard/Pictures"
adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null; sleep 5
adb shell content query --uri content://media/external/images/media --projection _display_name:date_modified:datetaken
cham 540 600; sleep 5; chup c6-nhieu
adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml "$R/u.xml" >/dev/null; cp "$R/u.xml" "$R/u-nhieu.xml"; ke
python3 - "$R/u.xml" <<'PY' > /tmp/o
import re,sys
n=0
for m in re.finditer(r'<node[^>]*?>', open(sys.argv[1],encoding='utf8').read()):
    if re.search(r'content-desc="[^"]*(taken on|Photo |Image )[^"]*"', m[0]) and n<2:
        x,y,a,b=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()); print((x+a)//2,(y+b)//2); n+=1
PY
while read -r x y; do echo "bấm $x $y"; adb shell input tap "$x" "$y" </dev/null; sleep 2; done < /tmp/o
chup c7-da-chon; nut 'Add|Done'; ke; sleep 5; chup c8-nhan
grep -o "bao-nhieu-[^ ]*" /tmp/may.log; adb shell date +%s
xet "chọn hai ảnh một lúc về tới trang" "$(grep -c 'GET /bao-nhieu-2_[0-9.]*_[0-9.]* ' /tmp/may.log)" 1
adb shell "ls -l /data/data/$P/cache/chon"
# Chọn một ảnh từ thư viện
cham 540 1900; nut 'Photo taken on'; sleep 3; # bảng chọn một ảnh mở nửa màn hình nên phải dò lại chỗ ảnh
 chup c9-mot; xet "chọn một ảnh từ thư viện về tới trang" "$(grep -c 'GET /bao-anh-1080x' /tmp/may.log)" 1
for i in 1 2 3; do cham 540 600; while read -r x y; do adb shell input tap "$x" "$y" </dev/null; sleep 2; done < /tmp/o; nut 'Add|Done'; sleep 3; done
grep -o "bao-nhieu-[^ ]*" /tmp/may.log; xet "chọn nhiều ảnh thêm ba lượt đều nhận đủ" "$(grep -c 'GET /bao-nhieu-2_[0-9.]*_[0-9.]* ' /tmp/may.log)" 4
# Chọn file .xlsx (nhập báo cáo bán hàng) chứ không phải ảnh
head -c 12345 /dev/urandom > /tmp/baocao.xlsx; adb push -q /tmp/baocao.xlsx /sdcard/Download/baocao.xlsx; adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null; sleep 4
cham 540 250; echo "Sau khi bấm chọn file: $(truoc)"; chup c10-file; nut 'baocao'; ke; sleep 3; chup c11-da-chon
grep -o "bao-tep-[^ ]*" /tmp/may.log; xet "chọn file .xlsx về tới trang" "$(grep -c 'GET /bao-tep-12345 ' /tmp/may.log)" 1
exit $HONG
