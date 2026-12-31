#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/workspace/qingdan-android"
ANDROID_DIR="$PROJECT_DIR/android"
ASSETS_DIR="$PROJECT_DIR/assets"
KEYSTORE_DIR="$PROJECT_DIR/keystore"
KEYSTORE_FILE="$KEYSTORE_DIR/qingdan-release.jks"
KEY_ALIAS="qingdan-release"
PASS_FILE="$KEYSTORE_DIR/.storepass"
RELEASE_DIR="/workspace/qingdan-android-release"
FINAL_APK="$RELEASE_DIR/qingdan-v2.0.apk"

SDK_ROOT="/tmp/android-sdk"
BUILD_TOOLS="$SDK_ROOT/build-tools/35.0.0"
ANDROID_JAR="$SDK_ROOT/platforms/android-34/android.jar"

WORK_DIR="/tmp/qingdan-android-work"
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR/res_flat" "$WORK_DIR/gen" "$WORK_DIR/classes" "$WORK_DIR/dex" "$RELEASE_DIR" "$KEYSTORE_DIR"

# 1. Generate icons
python3 "$PROJECT_DIR/scripts/generate_icons.py"

# 2. Generate release keystore if missing (random 24-char password stored locally with chmod 600)
if [ ! -f "$KEYSTORE_FILE" ]; then
  if [ ! -f "$PASS_FILE" ]; then
    python3 -c 'import secrets; print(secrets.token_urlsafe(18))' > "$PASS_FILE"
    chmod 600 "$PASS_FILE"
  fi
  STOREPASS="$(cat "$PASS_FILE")"
export QINGDAN_STOREPASS="$STOREPASS"
  keytool -genkeypair -v     -keystore "$KEYSTORE_FILE"     -storetype PKCS12     -alias "$KEY_ALIAS"     -keyalg RSA     -keysize 2048     -sigalg SHA256withRSA     -validity 10000     -storepass "$STOREPASS"     -keypass "$STOREPASS"     -dname "CN=Qingdan Offline, OU=Personal, O=Qingdan, L=Shenzhen, S=Guangdong, C=CN"
  chmod 600 "$KEYSTORE_FILE"
fi
STOREPASS="$(cat "$PASS_FILE")"
export QINGDAN_STOREPASS="$STOREPASS"

# 3. Compile Android resources with aapt2
"$BUILD_TOOLS/aapt2" compile --dir "$ANDROID_DIR/res" -o "$WORK_DIR/res_flat/resources.zip"

# 4. Link resources & package assets into unsigned base APK
"$BUILD_TOOLS/aapt2" link   -I "$ANDROID_JAR"   --manifest "$ANDROID_DIR/AndroidManifest.xml"   --min-sdk-version 24   --target-sdk-version 34   --version-code 2   --version-name "2.0.0"   -A "$ASSETS_DIR"   --java "$WORK_DIR/gen"   -o "$WORK_DIR/app-unaligned.apk"   "$WORK_DIR/res_flat/resources.zip"

# 5. Compile Java sources (target Java 8 bytecode for full API 24+ compatibility)
find "$ANDROID_DIR/java" "$WORK_DIR/gen" -name "*.java" > "$WORK_DIR/sources.txt"
javac -source 11 -target 11 -cp "$ANDROID_JAR" -d "$WORK_DIR/classes" @"$WORK_DIR/sources.txt"

# 6. Dex with d8
CLASS_FILES=$(find "$WORK_DIR/classes" -name "*.class")
"$BUILD_TOOLS/d8" --release --min-api 24 --lib "$ANDROID_JAR" --output "$WORK_DIR/dex" $CLASS_FILES

# 7. Add classes.dex into APK
cp "$WORK_DIR/dex/classes.dex" "$WORK_DIR/classes.dex"
(cd "$WORK_DIR" && zip -q -u "$WORK_DIR/app-unaligned.apk" classes.dex)

# 8. Zipalign
"$BUILD_TOOLS/zipalign" -p -f 4 "$WORK_DIR/app-unaligned.apk" "$WORK_DIR/app-aligned.apk"

# 9. Sign APK (v1 + v2 + v3)
"$BUILD_TOOLS/apksigner" sign   --ks "$KEYSTORE_FILE"   --ks-key-alias "$KEY_ALIAS"   --ks-pass "env:QINGDAN_STOREPASS"   --key-pass "env:QINGDAN_STOREPASS"   --v1-signing-enabled true   --v2-signing-enabled true   --v3-signing-enabled true   --out "$FINAL_APK"   "$WORK_DIR/app-aligned.apk"

echo "Built and signed: $FINAL_APK"
