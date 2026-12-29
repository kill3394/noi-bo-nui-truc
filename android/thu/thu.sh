#!/bin/bash
# Chạy thử trên máy Android ảo: im lặng, khoá màn hình, app bị đóng, tem đã huỷ, không có ca.
set -uo pipefail
cd "$(dirname "$0")"; R=$PWD/kq; mkdir -p "$R"; P=vn.nuitruc.chuong; HONG=0
python3 may.py "$R/lich.json" & MAY=$!; trap 'kill $MAY' EXIT
adb wait-for-device; adb root; sleep 5; adb wait-for-device
adb install -r -g "$1" || exit 1
adb shell dumpsys deviceidle whitelist +$P
adb shell settings put secure location_mode 0
adb shell cmd audio set-ringer-mode SILENT 2>/dev/null || true
adb shell cmd notification set_dnd priority
adb shell locksettings set-pin 1111
now() { adb shell date +%s | tr -d '\r'; }
lich() { echo "{\"ok\":true,\"tem\":[$1]}" > "$R/lich.json"; }
tem() { local n; n=$(now); echo "{\"id\":\"$1\",\"ten\":\"$2\",\"khu\":\"Quầy pha chế\",\"luc\":$(((n+$3)*1000)),\"han\":$(((n+$3+1800)*1000))}"; }
keu() { adb shell dumpsys audio | grep -E "u/pid:.*usage=USAGE_ALARM.*" | grep -q "state:started"; }
xet() { if [ "$2" = "$3" ]; then echo "ĐẠT  $1"; else echo "HỎNG $1"; HONG=1; adb shell dumpsys audio | grep -A25 "players:" > "$R/hong-$RANDOM.txt"; fi; }
dang() { keu && echo co || echo khong; }
chup() { adb exec-out screencap -p > "$R/$1.png"; }
mo() { adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 6; }
dong() { adb shell input keyevent HOME; adb shell input keyevent SLEEP; sleep 2; adb shell am kill $P; sleep 1; }
tat() { adb shell am startservice -n $P/.ReoService -a $P.TAT >/dev/null; sleep 2; }
bam() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb pull -q /sdcard/u.xml "$R/u.xml" >/dev/null
  python3 - "$R/u.xml" "$1" <<'PY' | xargs -r adb shell input tap
import re,sys
for m in re.finditer(r'<node[^>]*?>', open(sys.argv[1],encoding='utf8').read()):
    if f'text="{sys.argv[2]}"' in m[0]:
        x,y,a,b=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()); print((x+a)//2,(y+b)//2); break
PY
  sleep 2; }

echo "Chế độ chuông: $(adb shell dumpsys audio | grep -A4 -i 'ringer mode' | tr '\n' ' ') | không làm phiền: $(adb shell settings get global zen_mode)"
lich "$(tem a 'Kem sữa' 40),$(tem b 'Trà ô long' 40)"
mo; chup 1-man-chinh
dong; xet "chưa tới giờ thì im" "$(dang)" khong
echo "Tiến trình app sau khi đóng: [$(adb shell pidof $P)]"
sleep 38; xet "app đóng, khoá máy, im lặng: chuông vẫn kêu" "$(dang)" co; chup 2-khoa-may
adb shell dumpsys vibrator_manager > "$R/rung.txt"
xet "rung mạnh khi máy im lặng" "$(grep -A40 -i 'current *vibration' "$R/rung.txt" | grep -qi 'usage.*ALARM' && echo co)" co
adb shell dumpsys audio | grep -A25 "players:" > "$R/am-thanh.txt"
bam "Tắt chuông"; xet "bấm Tắt chuông thì im" "$(dang)" khong

lich "$(tem c 'Tem bị huỷ' 35)"; mo; dong; lich ""
sleep 35; xet "tem huỷ trước giờ thì không kêu" "$(dang)" khong

lich "$(tem d 'Mất mạng' 35)"; mo; dong; echo hỏng > "$R/lich.json"
sleep 35; xet "mất kết nối vẫn kêu theo lịch đã lưu" "$(dang)" co; tat

lich "$(tem e 'Không ca' 45)"; mo; bam "Không có ca"; chup 3-khong-ca; dong
sleep 40; xet "Không có ca thì không kêu" "$(dang)" khong
mo; bam "Có ca"; sleep 8; xet "bật lại Có ca thì báo tem đang chờ" "$(dang)" co; tat

lich ""; mo; bam "Thử chuông sau 10 giây"; dong; sleep 12; xet "nút thử chuông" "$(dang)" co; chup 4-thu; tat

lich "$(tem f 'Sau khởi động lại' 150)"; mo; adb shell locksettings clear --old 1111; adb reboot; sleep 20; adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done
adb root; sleep 4; adb wait-for-device
for i in $(seq 60); do keu && break; sleep 3; done
xet "khởi động lại máy vẫn kêu" "$(dang)" co
adb logcat -d | grep -E "ChuongNVL|AndroidRuntime|ForegroundService" | tail -60 > "$R/log.txt"
# Bản thật lấy lịch từ link HSD đang chạy, chỉ đếm số tem, không ghi tên ra ngoài
adb uninstall $P >/dev/null; adb install -g "$2" >/dev/null; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 15
SO=$(adb shell cat /data/data/$P/shared_prefs/chuong.xml | grep -o '&quot;han&quot;' | wc -l); echo "Lịch thật: $SO tem"
xet "bản thật lấy được lịch HSD" "$([ "$SO" -gt 0 ] && echo co)" co
exit $HONG
