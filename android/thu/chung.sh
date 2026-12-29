#!/bin/bash
# Phần chung cho các bài chạy thử trên máy Android ảo
set -uo pipefail
O=$1; cd "$(dirname "${BASH_SOURCE[0]}")"; R=$PWD/kq; mkdir -p "$R"; P=vn.nuitruc.chuong; HONG=0
python3 may.py "$R/lich.json" "$PWD/../.." "$O" & MAY=$!; trap 'kill $MAY' EXIT
adb wait-for-device; adb root; sleep 5; adb wait-for-device
adb install -r -g "$O/thu.apk" || exit 1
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
mo() { adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2; adb shell am start -W -n $P/.CaiDatActivity >/dev/null; sleep 6; }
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

