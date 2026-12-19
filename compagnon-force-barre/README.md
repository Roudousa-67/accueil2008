# Accueil 2008 Force Barre — application compagnon séparée (plan B)

Application Android **séparée** de l'Accueil 2008 GT, créée pour le cas où la
8.45 ne suffit pas à cacher la barre du haut du poste quand Waze s'ouvre.
**Elle n'est pas poussée / pas publiée** : ce dossier est le paquet complet
(source + publication), prêt à publier quand Roudousa le décide.

- Nom affiché : **Accueil 2008 Force Barre**
- Paquet : `fr.gtline.forcebarre2008`
- Version : 1.0 (versionCode 1)
- Android 8.0+ (minSdk 26), aucune bibliothèque externe, aucun root.

## Ce qu'elle fait

1. **Bande opaque de 72 px** posée tout en haut, au-dessus de la barre du
   poste, via un service d'accessibilité (`TYPE_ACCESSIBILITY_OVERLAY` :
   le seul type de fenêtre Android au-dessus de la barre système sans root).
   La bande est noire opaque, bloque les touchers de la barre du poste, et
   se repose toute seule si le poste la retire (surveillance toutes les
   1,5 s).
2. **Détection Waze** : le service voit chaque changement de fenêtre et la
   liste des fenêtres visibles ; dès que `com.waze` est devant ou visible
   dans le cadre de l'accueil, la bande est posée. Quand Waze disparaît,
   la bande se retire.
3. **Recadrage / resize de Waze** : à la détection, puis à 400 ms et
   1 200 ms, puis en surveillance, la fenêtre Waze est forcée dans le cadre
   cible (mode libre + `resizeTask` via `ActivityTaskManager`, bounds relus
   pour vérifier). Cadre cible par défaut : tout l'écran sous les 72 px ;
   l'application principale peut envoyer son cadre exact à l'activité de
   diagnostic (extras `cadreLeft/Top/Right/Bottom`), il est mémorisé.
   Si le poste refuse le resize (permission système), l'erreur exacte est
   écrite dans le diagnostic — rien n'est promis à la place.
4. **Plein écran forcé en renfort** : si la permission
   `WRITE_SECURE_SETTINGS` a été accordée une fois (`pm grant`, commande
   dans le diagnostic), elle écrit elle-même
   `policy_control immersive.status=com.waze,fr.gtline.accueil2008`.
5. **Démarrage automatique** : service d'accessibilité relancé par Android
   après redémarrage une fois activé ; récepteur `BOOT_COMPLETED` en plus
   (journal + notification de diagnostic, tentative policy_control).
6. **Diagnostic en gros caractères** : écran d'accueil de l'application —
   service activé/connecté, bande posée, application devant, bounds réels
   de Waze, cadre cible, écart, dernier recadrage et son erreur, état
   policy_control, dernier démarrage. Boutons : activer l'accessibilité,
   tester la bande 10 s, recadrer Waze maintenant, copier/partager le
   diagnostic, ouvrir Waze, retirer la bande.

## Activation (une seule fois, à l'arrêt)

Android interdit à une application de s'activer seule dans Accessibilité.
Après installation : ouvrir **Accueil 2008 Force Barre** ›
**« 1 · Activer dans Accessibilité »** › activer
**« Accueil 2008 Force Barre — barre du haut »**. Ensuite tout est
automatique, même après redémarrage. Alternative ADB (une fois) : voir les
commandes copiables dans Réglages › GPS et Waze de l'accueil, ou
`PUBLICATION.md`.

## Retrait

Désactiver le service dans Accessibilité, ou désinstaller l'application :
la bande disparaît, rien d'autre n'est modifié. Retour policy_control :
`adb shell settings put global policy_control null`.
