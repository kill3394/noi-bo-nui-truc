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
echo "Vị trí: $(nho | grep vitri)"
adb shell "cmd location providers add-test-provider gps; cmd location providers set-test-provider-enabled gps true"
xa() { adb shell cmd location providers set-test-provider-location gps --location 21.0285,105.8542 --accuracy 10; }
xa; dong; sleep 60; xa
adb shell am broadcast -n $P/.Hen -a $P.LAY >/dev/null; for i in 1 2 3 4 5 6 7; do xa; sleep 3; done
echo "Vị trí: $(nho | grep vitri)"; xet "rời cửa hàng khi app đóng: Không có ca" "$(nho | grep -c 'name="ca" value="false"' | tr -d '\r')" 1

# Ý kiến mới: báo khi app đóng và không có ca, không báo lại chuyện cũ, bấm vào thì mở app con
yk() { echo "$1" > "$R/ykien.json"; adb shell am broadcast -n $P/.Hen -a $P.YKIEN >/dev/null; sleep 6; }
bao() { adb shell dumpsys notification --noredact | grep -c "$1" | tr -d '\r' | sed 's/^[1-9].*/co/; s/^0$/khong/'; }
adb shell am kill $P
yk '{"ok":true,"luc":1000,"yKien":0,"binhLuan":0}'; yk '{"ok":true,"luc":2000,"yKien":1,"binhLuan":0,"tieuDe":"Co y kien moi","noiDung":"Gop y thu"}'
xet "app đóng, không có ca: báo ý kiến mới" "$(bao 'Gop y thu')" co
KENH=$(adb shell dumpsys notification --noredact | grep "mId='ykien2'" | head -1); echo "$KENH"
xet "báo ý kiến: có rung, không chuông" "$(echo "$KENH" | grep -c 'mSound=null.*mVibrationEnabled=true')" 1
adb shell input keyevent WAKEUP; adb shell wm dismiss-keyguard; sleep 1; adb shell input text 1111; adb shell input keyevent ENTER; sleep 2
adb shell cmd statusbar expand-notifications; sleep 2; chup b3-y-kien; adb shell cmd statusbar collapse
yk '{"ok":true,"luc":2000,"yKien":1,"binhLuan":0,"tieuDe":"Co y kien moi","noiDung":"Khong duoc bao lai"}'
xet "tin cũ không báo lại" "$(bao 'Khong duoc bao lai')" khong
adb shell am start -W -n $P/.MainActivity -a $P.MO_YKIEN >/dev/null; sleep 12; chup b4-mo-y-kien
xet "bấm thông báo mở Chưng cầu dân ý" "$(co 'Thêm bình chọn')" co; adb shell input keyevent HOME

# Tag: báo khi app đóng, mỗi tag một lần, bấm vào thì về trang chủ; máy chưa chọn tên thì không hỏi
tg() { echo "$1" > "$R/tag.json"; adb shell am broadcast --include-stopped-packages -n $P/.Hen -a $P.YKIEN >/dev/null; sleep 6; }
T1='{"ma":"tag-thu-1","luc":1798620000000,"tu":"Nguoi Gui","tat":false,"app":"Checklist","chu":"Loi nhan mot"}'
adb shell am kill $P; sleep 1; adb shell am force-stop $P
tg "{\"ok\":true,\"tag\":[$T1]}"; xet "chưa chọn tên thì không báo tag" "$(bao 'Loi nhan mot')" khong
adb shell am force-stop $P; sleep 1
adb shell "F=/data/data/$P/shared_prefs/chuong.xml; sed 's#</map>#<string name=\"tagAi\">{\&quot;ten\&quot;:\&quot;Thu Nhan\&quot;}</string></map>#' \$F > /data/local/tmp/x; cat /data/local/tmp/x > \$F"
tg "{\"ok\":true,\"tag\":[$T1]}"; xet "app đóng, không có ca: báo tag" "$(bao 'Loi nhan mot')$(bao 'Nguoi Gui đã tag bạn')" coco
adb shell cmd statusbar expand-notifications; sleep 2; chup b6-tag; adb shell cmd statusbar collapse
adb shell am force-stop $P; sleep 1
tg "{\"ok\":true,\"tag\":[{\"ma\":\"tag-thu-2\",\"luc\":1798620000000,\"tu\":\"Ai do\",\"tat\":true,\"app\":\"HSD\",\"chu\":\"Loi nhan hai\"},$T1]}"
xet "tag mới thì báo" "$(bao 'Loi nhan hai')" co; xet "tag đã báo thì không báo lại" "$(bao 'Loi nhan mot')" khong
nho | grep -o 'name="tag[^<]*'
adb shell am start -W -n $P/.MainActivity -a $P.MO_TAG >/dev/null; sleep 10; xet "bấm thông báo tag thì về trang chủ" "$(co 'Checklist vệ sinh')" co; adb shell input keyevent HOME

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
# Màn hình Bạn là ai: chọn tên đầu tiên trong danh sách, chỉ lưu trên máy ảo
for _ in 1 2 3 4 5 6 7 8; do co 'Bạn là ai' >/dev/null; NUT=$(grep -o '<node[^>]*class="android.widget.Button"' "$R/u.xml" | wc -l); [ "$NUT" -gt 5 ] && break; sleep 3; done
# Ảnh thu nhỏ 24 lần: thấy có hàng nút tên hay không mà không đọc được tên
adb exec-out screencap > "$R/man.raw"; python3 - "$R" <<'PY'
import struct,sys
d=open(sys.argv[1]+'/man.raw','rb').read(); w,h=struct.unpack('<2I',d[:8]); d=d[len(d)-w*h*4:]; k=24
o=bytearray()
for y in range(h//k):
    for x in range(w//k):
        for c in range(3): o.append(sum(d[((y*k+j)*w+x*k+i)*4+c] for j in range(0,k,3) for i in range(0,k,3))//64)
open(sys.argv[1]+'/b5-ban-la-ai.ppm','wb').write(b'P6 %d %d 255\n'%(w//k,h//k)+o)
PY
rm -f "$R/man.raw" "$R/u.xml"; timeout 25 adb shell uiautomator dump /sdcard/u2.xml 2>&1 | tr -d '\r' | tail -1 | cut -c1-120
adb pull -q /sdcard/u2.xml "$R/u.xml" >/dev/null 2>&1 && NUT=$(grep -o '<node[^>]*class="android.widget.Button"' "$R/u.xml" | wc -l)
grep -oE 'Đang tải danh sách|Chưa tải được danh sách|Bạn là ai|Bù nhìn' "$R/u.xml" 2>/dev/null | sort | uniq -c
echo "Màn hình Bạn là ai: $NUT nút"; xet "bản thật hiện danh sách tên" "$([ "$NUT" -gt 5 ] && echo co)" co
python3 - "$R/u.xml" <<'PY' | xargs -r adb shell input tap
import re,sys
for m in re.finditer(r'<node[^>]*?>', open(sys.argv[1],encoding='utf8').read()):
    if 'class="android.widget.Button"' in m[0]:
        x,y,a,b=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()); print((x+a)//2,(y+b)//2); break
PY
sleep 3
SO=$(nho | grep -o '&quot;han&quot;' | wc -l); echo "Lịch thật: $SO tem"; xet "bản thật lấy được lịch HSD" "$([ "$SO" -gt 0 ] && echo co)" co
xet "bản thật mở app tổng" "$(co 'Có ca. Chuông NVL')" co
tat; adb shell am start -W -n $P/.MainActivity -a $P.TEM >/dev/null; sleep 15
for _ in 1 2 3 4 5 6 7 8; do co . >/dev/null; CHU=$(grep -o 'text="[^"]\{2,\}"' "$R/u.xml" | wc -l); [ "$CHU" -gt 12 ] && break; sleep 4; done
adb shell dumpsys package com.google.android.webview | grep -m1 versionName; echo "Kiểm soát HSD hiện $CHU dòng chữ"; GOI=$(adb logcat -d | grep -c "Net state changed from BUSY to IDLE"); xet "Kiểm soát HSD mở được trong app" "$([ "$CHU" -gt 12 -o "$GOI" -gt 3 ] && echo co)" co
if [ "$CHU" -le 12 ]; then grep -o 'text="[^"]\{2,\}"' "$R/u.xml"; adb logcat -d | grep -iE "chromium|cr_|Console" | tail -25 | cut -c1-300; fi
rm -f "$R/u.xml"
exit $HONG
