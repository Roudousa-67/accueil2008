#!/usr/bin/env bash
# Construit l'APK « فلاش سرعة » sans Gradle (aapt + d8).
# Usage : ANDROID_HOME=/chemin/sdk FLASH_KEYSTORE=cle.p12 FLASH_PASS=motdepasse bash flash/construire.sh <dossier de sortie>
# Sans FLASH_KEYSTORE : APK non signé (vérification seulement).
set -euo pipefail
cd "$(dirname "$0")"
out="$(realpath -m "${1:-sortie}")"; mkdir -p "$out"
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
platform="$(find "$ANDROID_HOME/platforms" -name android.jar | sort -V | tail -n 1)"
bt="$(dirname "$(find "$ANDROID_HOME/build-tools" -name aapt -type f | sort -V | tail -n 1)")"
mkdir -p "$work/classes" "$work/dex"
javac --release 8 -encoding UTF-8 -Xlint:-options -cp "$platform" -d "$work/classes" java/dz/flash/sor3a/*.java
jar --create --file "$work/app.jar" -C "$work/classes" .
"$bt/d8" --release --min-api 23 --lib "$platform" --output "$work/dex" "$work/app.jar"
"$bt/aapt" package -f -M AndroidManifest.xml -S res -I "$platform" -F "$work/unsigned.apk"
(cd "$work/dex" && "$bt/aapt" add "$work/unsigned.apk" classes.dex >/dev/null)
"$bt/zipalign" -f -p 4 "$work/unsigned.apk" "$work/aligned.apk"
"$bt/aapt" dump badging "$work/aligned.apk" | head -3
if [ -n "${FLASH_KEYSTORE:-}" ]; then
  "$bt/apksigner" sign --ks "$FLASH_KEYSTORE" --ks-pass env:FLASH_PASS --out "$out/FlashSor3a.apk" "$work/aligned.apk"
  "$bt/apksigner" verify --print-certs "$out/FlashSor3a.apk" | head -3
  sha256sum "$out/FlashSor3a.apk"
else
  cp "$work/aligned.apk" "$out/FlashSor3a-non-signe.apk"
fi
