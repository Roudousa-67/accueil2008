#!/usr/bin/env bash
# Construit l'appli « درع / Bouclier » (bouclier/). Lance d'abord les tests Java purs.
# Sans clé : APK non signé (vérification). Avec ACCUEIL_KEYSTORE (+ ACCUEIL_SIGNING_PASSWORD, ACCUEIL_KEY_PASSWORD
# facultatif) : APK signé. Usage : outils/construire_bouclier.sh <dossier de sortie>
set -euo pipefail
out="$1"; mkdir -p "$out"
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
src=bouclier/java/fr/gtline/bouclier

mkdir -p "$work/tests"
javac --release 8 -Xlint:-options -encoding UTF-8 -d "$work/tests" "$src/Paquet.java" "$src/Dns.java" "$src/Filtre.java" "$src/Config.java" "$src/Regles.java" bouclier/tests/TestsBouclier.java
java -cp "$work/tests" fr.gtline.bouclier.TestsBouclier

platform="$(find "$ANDROID_HOME/platforms" -name android.jar | sort -V | tail -n 1)"
bt="$(dirname "$(find "$ANDROID_HOME/build-tools" -name aapt -type f | sort -V | tail -n 1)")"
test -n "$platform" && test -x "$bt/aapt" && test -x "$bt/d8" && test -x "$bt/zipalign"
# Dépendances téléchargées et vérifiées par empreinte SHA-256 (cache : BOUCLIER_CACHE, sinon dossier temporaire)
cache="${BOUCLIER_CACHE:-$work/cache}"; mkdir -p "$cache"
telecharger() { # url fichier sha256
  if [ ! -f "$cache/$2" ] || ! echo "$3  $cache/$2" | sha256sum -c --quiet; then
    curl -fsSL --retry 4 -o "$cache/$2" "$1"
  fi
  echo "$3  $cache/$2" | sha256sum -c --quiet
}
maven=https://repo1.maven.org/maven2/org/tensorflow
telecharger "$maven/tensorflow-lite/2.16.1/tensorflow-lite-2.16.1.aar" tflite.aar 34b065817e294e7dd3569504e8b9454938ceae453b6a459da54d5f6e45d3c94e
telecharger "$maven/tensorflow-lite-api/2.16.1/tensorflow-lite-api-2.16.1.aar" tflite-api.aar 885b95bc9e47a4aa5cf8e71523aed9b05e397cfef1ea09773f13fea8b649fcee
# Modèle GantMan/nsfw_model 1.2.0 (MobileNet V2 224, licence MIT)
telecharger https://github.com/GantMan/nsfw_model/releases/download/1.2.0/mobilenet_v2_140_224.1.zip nsfw_model.zip 22c0892695929639c16ea302996b8f64df9c52e7a6c1d874c1de1047bfe109f7
mkdir -p "$work/deps/tfl" "$work/deps/api" "$work/assets" "$work/natif/lib"
unzip -q -o "$cache/tflite.aar" classes.jar 'jni/arm64-v8a/*' 'jni/armeabi-v7a/*' -d "$work/deps/tfl"
unzip -q -o "$cache/tflite-api.aar" classes.jar -d "$work/deps/api"
unzip -q -o -j "$cache/nsfw_model.zip" mobilenet_v2_140_224/saved_model.tflite -d "$work/deps"
echo "380f98f7685f9d8a386f8cc595b6dfcb972989aae3d1b8b270d3a4a5b96fab40  $work/deps/saved_model.tflite" | sha256sum -c --quiet
cp "$work/deps/saved_model.tflite" "$work/assets/nsfw.tflite"
cp -r "$work/deps/tfl/jni/." "$work/natif/lib/"
libs="$work/deps/tfl/classes.jar:$work/deps/api/classes.jar"

mkdir -p "$work/classes" "$work/dex"
javac --release 8 -Xlint:-options -encoding UTF-8 -cp "$platform:$libs" -d "$work/classes" "$src"/*.java
jar --create --file "$work/bouclier.jar" -C "$work/classes" .
"$bt/d8" --release --min-api 24 --lib "$platform" --output "$work/dex" "$work/bouclier.jar" "$work/deps/tfl/classes.jar" "$work/deps/api/classes.jar"
# -0 tflite : modèle non compressé, pour être lu directement depuis l'APK
"$bt/aapt" package -f -0 tflite -M bouclier/AndroidManifest.xml -S bouclier/res -A "$work/assets" -I "$platform" -F "$work/unsigned.apk"
(cd "$work/dex" && "$bt/aapt" add "$work/unsigned.apk" classes.dex)
(cd "$work/natif" && "$bt/aapt" add "$work/unsigned.apk" lib/arm64-v8a/libtensorflowlite_jni.so lib/armeabi-v7a/libtensorflowlite_jni.so)
"$bt/aapt" list "$work/unsigned.apk" | grep -E '^(classes.dex|assets/nsfw.tflite|lib/arm64-v8a/libtensorflowlite_jni.so|res/xml/accessibilite.xml)$' | wc -l | grep -qx 4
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
