# Commandes Shizuku 8.46 — barre du haut seulement, Waze dans le cadre

Toutes les commandes sont copiables en un toucher depuis
**Réglages › GPS et Waze › ⚡ Plan C n°2 — Shizuku (barre du haut)**.

Règle absolue : **`immersive.status` seulement** (barre du haut).
**Jamais `immersive.full`** : Waze ne doit pas passer en plein écran
grand, il reste dans son cadre, même taille.

Les commandes `adb shell …` se passent depuis un PC branché, ou sans
le préfixe `adb shell` dans un shell Shizuku (rish / terminal Shizuku).

## Forcer : cacher la barre du haut pour Waze (et l'accueil)

```
adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008
```

Variante Waze seul :

```
adb shell settings put global policy_control immersive.status=com.waze
```

Après l'application : ouvrir Waze dans le cadre et vérifier qu'il
est toujours **dans le cadre** (même taille, pas en grand) et que la
barre du haut a disparu. Si Waze a grandi, bouton
« Recadrer Waze maintenant » (page Waze plein cadre) : il rentre
dans le cadre, la barre reste cachée.

## Vérifier (diagnostic)

```
adb shell settings get global policy_control
```

Résultat attendu : `immersive.status=com.waze,fr.gtline.accueil2008`.
Si la valeur est bonne mais la barre toujours visible, le firmware
du poste ignore `policy_control` : le noter dans le diagnostic,
la bande d'accessibilité 8.45 reste le relais.

État Shizuku / fenêtres (diagnostic avancé) :

```
adb shell dumpsys window windows | grep -E "com.waze|StatusBar"
adb shell pm path moe.shizuku.privileged.api
```

## Renforts une fois (optionnels, via ADB/Shizuku)

Accorder à l'accueil le droit d'écrire lui-même le réglage ensuite
(et d'activer son service d'accessibilité tout seul) :

```
adb shell pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS
```

Activer le service barre du haut 8.45 en gardant la lecture
ordinateur de bord :

```
adb shell "settings put secure enabled_accessibility_services 'fr.gtline.accueil2008/fr.gtline.accueil2008.CanReader:fr.gtline.accueil2008/fr.gtline.accueil2008.GpsDockInit\$Barre841Service' && settings put secure accessibility_enabled 1"
```

## Retour arrière (tout remettre comme avant)

```
adb shell settings put global policy_control null
```

La barre du haut revient, Waze et le cadre ne sont pas touchés.
Désinstaller Shizuku ne modifie rien d'autre.

## Démarrage Shizuku par PC (rappel)

```
adb shell "pm_path=\$(pm path moe.shizuku.privileged.api) && apk_path=\${pm_path#package:} && \$(dirname \$apk_path)/lib/*/libshizuku.so"
```

Ancienne commande (≤ 13.5) :

```
adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh
```
