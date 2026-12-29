#!/bin/bash
# App tổng trong app Android, một nút chọn ca, tự chuyển ca khi app đóng, tự cập nhật, bản thật
source "$(dirname "$0")/chung.sh"
# Lần đầu đọc màn hình, trang web cần vài giây mới lộ chữ ra nên thử lại vài lần
co() { for _ in 1 2 3 4 5 6; do timeout 25 adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml "$R/u.xml" >/dev/null; grep -q "$1" "$R/u.xml" && { echo co; return; }; sleep 2; done; echo khong; }
nho() { adb shell cat /data/data/$P/shared_prefs/chuong.xml; }
ban() { adb shell dumpsys package $P | grep -m1 -o 'versionCode=[0-9]*' | tr -d '\r'; }
adb shell settings put secure location_mode 3
adb shell settings put global location_background_throttle_interval_ms 1000
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow
lich "$(tem a 'Kem sữa' 3600)"
adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 12; chup b1-trang-chinh
xet "mở ra là app tổng" "$(co 'Kiểm soát HSD')$(co 'Checklist vệ sinh')" coco
xet "trang hiện ca và giờ chuông" "$(co 'Có ca. Chuông NVL kế tiếp lúc')" co
xet "không còn nút chọn ca trên trang" "$(co 'text="Không có ca"')" khong

adb emu geo fix 105.8212364 21.0315238 >/dev/null
adb shell am start -W -n $P/.CaiDatActivity >/dev/null; sleep 4
bam 'Tự chuyển ca khi tới hoặc rời 2 Núi Trúc (500 m)'; for i in 1 2 3 4 5 6; do adb emu geo fix 105.8212364 21.0315238 >/dev/null; sleep 3; done; chup b2-cai-dat
xet "ở cửa hàng: Có ca" "$(nho | grep -q 'Máy đang ở cửa hàng' && nho | grep -q 'name="ca" value="false"' && echo khong || echo co)" co
echo "Vị trí: $(nho | grep vitri)"; adb emu geo fix 105.8542 21.0285 >/dev/null; dong; sleep 60
adb shell am broadcast -n $P/.Hen -a $P.LAY >/dev/null; for i in 1 2 3 4 5 6 7; do adb emu geo fix 105.8542 21.0285 >/dev/null; sleep 3; done
echo "Vị trí: $(nho | grep vitri)"; xet "rời cửa hàng khi app đóng: Không có ca" "$(nho | grep -c 'name="ca" value="false"' | tr -d '\r')" 1

# Bản mới sai chữ ký, sai mã băm, rồi bản đúng
CU=$(ban); mkdir -p "$O/app"
phat() { cp "$O/$1" "$O/app/NuiTruc.apk"; echo "{\"ma\":$2,\"sha256\":\"${3:-$(sha256sum "$O/$1" | cut -d' ' -f1)}\"}" > "$O/app/ban.json"; adb shell am kill $P; adb shell am broadcast -n $P/.Hen -a $P.CAPNHAT >/dev/null; sleep "${4:-15}"; }
phat moi-la.apk 99; xet "bản khác chữ ký bị từ chối" "$(ban)" "$CU"
phat moi.apk 99 0000; xet "bản sai mã băm bị từ chối" "$(ban)" "$CU"
phat moi.apk 99 "" 25; xet "tự cập nhật khi app đóng, không cần bấm" "$(ban)" versionCode=99
adb logcat -d | grep ChuongNVL | tail -20 > "$R/log-cap-nhat.txt"
adb shell am broadcast -n $P/.Hen -a $P.THU >/dev/null; sleep 5
xet "sau cập nhật chuông vẫn kêu" "$(dang)" co; tat

# Bản thật: trang và lịch HSD đang chạy. Chỉ đếm số tem, không chụp màn hình
adb uninstall $P >/dev/null; adb install -g "$O/that-thu.apk" >/dev/null
adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 15
SO=$(nho | grep -o '&quot;han&quot;' | wc -l); echo "Lịch thật: $SO tem"; xet "bản thật lấy được lịch HSD" "$([ "$SO" -gt 0 ] && echo co)" co
xet "bản thật mở app tổng" "$(co 'Có ca. Chuông NVL')" co
tat; adb shell am start -W -n $P/.MainActivity -a $P.TEM >/dev/null; sleep 15
for _ in 1 2 3 4 5 6 7 8; do co . >/dev/null; CHU=$(grep -o 'text="[^"]\{2,\}"' "$R/u.xml" | wc -l); [ "$CHU" -gt 12 ] && break; sleep 4; done
adb shell dumpsys package com.google.android.webview | grep -m1 versionName; echo "Kiểm soát HSD hiện $CHU dòng chữ"; xet "Kiểm soát HSD mở được trong app" "$([ "$CHU" -gt 12 ] && echo co)" co
if [ "$CHU" -le 12 ]; then grep -o 'text="[^"]\{2,\}"' "$R/u.xml"; adb logcat -d | grep -iE "chromium|cr_|Console" | tail -25 | cut -c1-300; fi
adb exec-out screencap -p > /tmp/s.png; python3 -c "
import subprocess,sys;subprocess.run([sys.executable,'-m','pip','-q','install','pillow','--break-system-packages'])
from PIL import Image;i=Image.open('/tmp/s.png').convert('L').crop((0,300,1080,2300)).resize((54,100));d=list(i.getdata());print('Màn hình HSD: số mức sáng',len(set(d)),'tối',sum(x<120 for x in d),'trắng',sum(x>250 for x in d))"
rm -f "$R/u.xml"
exit $HONG
