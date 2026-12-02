#!/usr/bin/env bash
# Construit l'appli « درع / Bouclier » (bouclier/). Lance d'abord les tests Java purs.
# Sans clé : APK non signé (vérification). Avec ACCUEIL_KEYSTORE (+ ACCUEIL_SIGNING_PASSWORD, ACCUEIL_KEY_PASSWORD
# facultatif) : APK signé. Usage : outils/construire_bouclier.sh <dossier de sortie>
set -euo pipefail
out="$1"; mkdir -p "$out"
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
src=bouclier/java/fr/gtline/bouclier

mkdir -p "$work/tests"
javac --release 8 -Xlint:-options -encoding UTF-8 -d "$work/tests" "$src/Paquet.java" "$src/Dns.java" "$src/Filtre.java" "$src/Config.java" bouclier/tests/TestsBouclier.java
java -cp "$work/tests" fr.gtline.bouclier.TestsBouclier

platform="$(find "$ANDROID_HOME/platforms" -name android.jar | sort -V | tail -n 1)"
bt="$(dirname "$(find "$ANDROID_HOME/build-tools" -name aapt -type f | sort -V | tail -n 1)")"
test -n "$platform" && test -x "$bt/aapt" && test -x "$bt/d8" && test -x "$bt/zipalign"
mkdir -p "$work/classes" "$work/dex"
javac --release 8 -Xlint:-options -encoding UTF-8 -cp "$platform" -d "$work/classes" "$src"/*.java
jar --create --file "$work/bouclier.jar" -C "$work/classes" .
"$bt/d8" --release --min-api 24 --lib "$platform" --output "$work/dex" "$work/bouclier.jar"
"$bt/aapt" package -f -M bouclier/AndroidManifest.xml -S bouclier/res -I "$platform" -F "$work/unsigned.apk"
(cd "$work/dex" && "$bt/aapt" add "$work/unsigned.apk" classes.dex)
"$bt/zipalign" -f -p 4 "$work/unsigned.apk" "$work/aligned.apk"
"$bt/aapt" dump badging "$work/aligned.apk" | grep -F "package: name='fr.gtline.bouclier' versionCode='$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' bouclier/AndroidManifest.xml)' versionName='$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' bouclier/AndroidManifest.xml)'"
if [ -n "${ACCUEIL_KEYSTORE:-}" ]; then
  args=(sign --ks "$ACCUEIL_KEYSTORE" --ks-type PKCS12 --ks-pass env:ACCUEIL_SIGNING_PASSWORD --out "$out/Bouclier.apk")
  if [ -n "${ACCUEIL_KEY_PASSWORD:-}" ]; then args+=(--key-pass env:ACCUEIL_KEY_PASSWORD); fi
  "$bt/apksigner" "${args[@]}" "$work/aligned.apk"
  "$bt/apksigner" verify "$out/Bouclier.apk"
else
  cp "$work/aligned.apk" "$out/Bouclier-non-signe.apk"
fi
ls -la "$out"
