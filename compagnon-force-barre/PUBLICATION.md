# Publication du compagnon Force Barre (pas encore poussé)

État : **source complète + paquet prêts, rien n'est poussé ni publié.**
Le bouton « Installer le compagnon » de Réglages › GPS et Waze télécharge
pour l'instant ce paquet (`accueil2008-force-barre-compagnon.zip`).
Quand Roudousa dit de publier :

1. Copier ce dossier dans le dépôt `Roudousa-67/accueil2008`, par exemple
   sous `compagnon-force-barre/` (le workflow fourni est à la racine du
   paquet : `.github/workflows/build-apk.yml` — le placer à la racine du
   dépôt ou adapter les chemins `working-directory`).
2. Pousser, puis créer le tag `compagnon-force-barre-1` : le workflow
   compile l'APK (Gradle, Java 17, aucune dépendance), le nomme
   `Accueil2008ForceBarre.apk` et le publie en release GitHub.
3. Dans `assets/compagnon846.js` de l'accueil, remplacer la constante
   `PAQUET` par l'URL de l'asset de la release (copiée depuis GitHub,
   jamais devinée), puis republier l'application principale : le bouton
   « Installer le compagnon » téléchargera alors directement l'APK sur
   l'autoradio, comme le compagnon Masque.
4. Sur l'autoradio, à l'arrêt : installer (Play Protect demandera
   confirmation, application hors Store — c'est normal), ouvrir
   « Accueil 2008 Force Barre », activer le service dans Accessibilité
   une fois, ouvrir Waze et vérifier : bande noire de 72 px sur la barre
   du poste, Waze recadré. Photographier l'écran de diagnostic si ça
   coince.

## Signature

Le workflow produit un APK **debug** (signé avec la clé debug de la
machine de compilation) : installable directement, mais une mise à jour
ultérieure signée avec une autre clé exigera une désinstallation d'abord.
Pour des mises à jour propres, signer avec la même clé que l'application
principale (secrets GitHub `KEYSTORE_*`, à ajouter au workflow) avant la
première publication définitive.

## Commandes ADB utiles (une fois, à l'arrêt)

```
adb shell pm grant fr.gtline.forcebarre2008 android.permission.WRITE_SECURE_SETTINGS
adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008
adb shell settings put global policy_control null
```

Activation du service par ADB : elle remplace la liste des services
d'accessibilité — relire d'abord `settings get secure
enabled_accessibility_services`, puis réécrire la liste complète en
ajoutant `fr.gtline.forcebarre2008/fr.gtline.forcebarre2008.ForceBarreService`
séparé par `:`, et `settings put secure accessibility_enabled 1`.
