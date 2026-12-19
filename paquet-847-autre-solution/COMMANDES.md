# Commandes exactes 8.47 — autre solution barre du haut

Toutes à l'arrêt. Waze reste dans son cadre dans les trois voies :
aucune commande ci-dessous n'agrandit Waze ni ne passe en plein écran.

## Voie 2 · Overscan réversible (test rapide)

```bash
# Pousser tout l'affichage de 72 px vers le haut (barre hors écran)
adb shell wm overscan 0,-72,0,0
# Si un bout de barre reste visible : -96 ; si le haut des applis est coupé : -48
adb shell wm overscan 0,-96,0,0
adb shell wm overscan 0,-48,0,0
# RETOUR ARRIÈRE complet (affichage normal)
adb shell wm overscan 0,0,0,0
# Variante acceptée par certains firmwares
adb shell wm overscan reset
# Vérifier la taille/overscan vus par le système
adb shell wm size
adb shell wm density
```

Notes : tout est décalé, pas seulement la barre ; plus de glissement pour
les notifications ; peut sauter au redémarrage du poste. Si Waze dépasse
alors le cadre, le recadrage automatique le remet dedans.

## Voie 1 · Compagnon Force Barre (recommandé, APK publiable)

Après installation de l'APK et activation unique dans Accessibilité,
renfort optionnel (une fois) pour qu'il écrive lui-même le réglage
barre du haut seulement :

```bash
adb shell pm grant fr.gtline.forcebarre2008 android.permission.WRITE_SECURE_SETTINGS
adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008
# Retour normal
adb shell settings put global policy_control null
# Retirer le compagnon
adb shell pm uninstall fr.gtline.forcebarre2008
```

Activation du service par ADB (remplace la liste : relire d'abord) :

```bash
adb shell settings get secure enabled_accessibility_services
# Réécrire la liste complète en ajoutant, séparé par « : » :
# fr.gtline.forcebarre2008/fr.gtline.forcebarre2008.ForceBarreService
adb shell settings put secure accessibility_enabled 1
```

## Voie 3 · SystemUI désactivé par ADB (dernier recours, réversible)

```bash
# 1) D'ABORD vérifier qui dessine la barre (SystemUI ou appli fabricant ?)
adb shell pm list packages | grep -Ei "systemui|statusbar|topbar|navbar"
adb shell pm path com.android.systemui
adb shell dumpsys package com.android.systemui | grep -E "enabled=|User 0:"
# 2) Copier la commande de retour AVANT de désactiver, garder le PC branché
adb shell pm enable --user 0 com.android.systemui
# 3) Désactiver SystemUI pour l'utilisateur principal (réversible)
adb shell pm disable-user --user 0 com.android.systemui
# 4) RETOUR ARRIÈRE : réactiver, puis redémarrer seulement si la barre
#    ne revient pas tout de suite
adb shell pm enable --user 0 com.android.systemui
adb reboot
```

Avertissements : SystemUI dessine aussi notifications, réglages rapides,
navigation, verrouillage et volume selon le poste — tout peut disparaître
avec la barre. Ne pas redémarrer le poste pendant que SystemUI est
désactivé tant que le retour n'est pas vérifié. Si la barre reste après
désactivation, elle vient d'une autre application du fabricant :
réactiver SystemUI immédiatement et photographier la liste de l'étape 1.
Le firmware peut refuser (package protégé) : message ADB explicite,
rien de cassé.

## Diagnostic commun

```bash
adb shell settings get global policy_control
adb shell dumpsys window windows | grep -E "com.waze|StatusBar|SystemUI"
adb shell wm size
```
