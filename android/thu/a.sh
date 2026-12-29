#!/bin/bash
# Chuông: im lặng, không làm phiền, khoá màn hình, app bị đóng, tem đã huỷ, không có ca, khởi động lại
source "$(dirname "$0")/chung.sh"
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
exit $HONG
