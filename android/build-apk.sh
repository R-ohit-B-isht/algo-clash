#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
PROJ="$ROOT/android/app/src/main"
BUILD="/tmp/algoclash-apk-build"

rm -rf "$BUILD" "$PROJ/assets"
mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex" "$PROJ/assets"

cp "$ROOT/index.html" "$ROOT/manifest.webmanifest" "$ROOT/icon-192.png" "$ROOT/icon-512.png" "$PROJ/assets/"
cp -r "$ROOT/game" "$ROOT/data" "$ROOT/js" "$ROOT/py" "$ROOT/vendor" "$PROJ/assets/"

"$BT/aapt2" compile --dir "$PROJ/res" -o "$BUILD/res.zip"
"$BT/aapt2" link -I "$PLATFORM" --manifest "$PROJ/AndroidManifest.xml" --java "$BUILD/gen" -A "$PROJ/assets" -o "$BUILD/base.apk" "$BUILD/res.zip"
javac --release 11 -cp "$PLATFORM" -d "$BUILD/classes" "$PROJ/java/com/algoclash/citadel/MainActivity.java" "$BUILD/gen/com/algoclash/citadel/R.java"
"$BT/d8" --min-api 24 --lib "$PLATFORM" --output "$BUILD/dex" $(find "$BUILD/classes" -name "*.class")
(cd "$BUILD/dex" && zip -q -u "$BUILD/base.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/base.apk" "$BUILD/aligned.apk"

KEYSTORE="${KEYSTORE:-/tmp/algoclash-debug.jks}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -storepass algoclash123 -keypass algoclash123 \
    -alias algoclash -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Algo Clash, OU=Citadel, O=AlgoClash, L=Earth, S=Web, C=US"
fi

"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:algoclash123 --key-pass pass:algoclash123 \
  --ks-key-alias algoclash --out "$ROOT/algo-clash.apk" "$BUILD/aligned.apk"
"$BT/apksigner" verify "$ROOT/algo-clash.apk"
echo "Built $ROOT/algo-clash.apk"
