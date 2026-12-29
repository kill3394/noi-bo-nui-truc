#!/bin/bash
# Dựng APK bằng công cụ Android SDK có sẵn, không cần thư viện ngoài. Dùng: dung.sh <file ra.apk> [máy chủ thử] [số phiên bản thử]
set -euo pipefail
RA=$(realpath -m "$1"); LINK=${2:-}; MA=${3:-}
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[4-6].* | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-3[4-6]/android.jar | sort -V | tail -1)
T=$(mktemp -d); cp -r src res AndroidManifest.xml "$T"; cd "$T"
if [ -n "$LINK" ]; then # bản chạy thử tự động: trỏ sang máy chủ giả
  sed -i "s#HSD = \".*\"#HSD = \"${LINK}hsd\"#; s#APP = \".*\"#APP = \"$LINK\"#; s#YKIEN = \".*\"#YKIEN = \"${LINK}ykien\"#" src/vn/nuitruc/chuong/CauHinh.java
  sed -i 's/usesCleartextTraffic="false"/usesCleartextTraffic="true"/' AndroidManifest.xml
fi
[ -z "$MA" ] || sed -i "s/versionCode=\"[0-9]*\"/versionCode=\"$MA\"/" AndroidManifest.xml
mkdir gen cls dex
"$BT/aapt2" compile --dir res -o res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java gen -o app.apk res.zip
javac -Xlint:-options -encoding UTF-8 -source 11 -target 11 -classpath "$JAR" -d cls $(find src gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output dex $(find cls -name '*.class')
(cd dex && zip -q ../app.apk classes.dex)
mkdir -p "$(dirname "$RA")"; "$BT/zipalign" -f 4 app.apk "$RA"
echo "Đã dựng $RA bằng $BT và $JAR"
