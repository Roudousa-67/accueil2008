# Publier l'APK compagnon Force Barre (voie recommandée 8.47)

État : **source complète + workflow prêts, rien n'est poussé ni publié.**
Le dossier `compagnon-force-barre/` de ce paquet est autonome :
Gradle (plugin Android 8.5.2), Java 17, aucune dépendance,
`applicationId fr.gtline.forcebarre2008`, version 1.0 (versionCode 1),
minSdk 26 / targetSdk 34, workflow `.github/workflows/build-apk.yml`.

Quand Roudousa dit de publier :

1. Copier `compagnon-force-barre/` dans le dépôt `Roudousa-67/accueil2008`
   sous `compagnon-force-barre/` et placer le workflow à la racine du
   dépôt (`.github/workflows/build-apk.yml`, chemins `working-directory`
   déjà réglés sur `compagnon-force-barre`).
2. Pousser, puis créer le tag `compagnon-force-barre-1` : le workflow
   compile `gradle :app:assembleDebug`, nomme l'APK
   `Accueil2008ForceBarre.apk`, l'attache en artefact et le publie en
   release GitHub (déclenchement manuel `workflow_dispatch` possible pour
   un essai sans release).
3. Copier l'URL de l'asset APK **depuis la release GitHub** (jamais
   devinée) dans `assets/compagnon846.js` (constante `PAQUET`) et dans
   `assets/barre847.js` si besoin, puis republier l'application
   principale : les boutons « Installer le compagnon Force Barre »
   téléchargeront alors directement l'APK sur l'autoradio.
4. Sur l'autoradio, à l'arrêt : installer (Play Protect demandera
   confirmation, application hors Store — normal), ouvrir
   « Accueil 2008 Force Barre », activer le service dans Accessibilité une
   fois, ouvrir Waze : bande noire 72 px sur la barre du poste, Waze
   recadré dans le cadre. Photographier le diagnostic si ça coince.

## Signature

Le workflow produit un APK **debug** (clé debug de la machine de
compilation) : installable directement, mais une mise à jour ultérieure
signée avec une autre clé exigera une désinstallation d'abord. Pour des
mises à jour propres, signer avec la même clé que l'application principale
(secrets GitHub `KEYSTORE_*` à ajouter au workflow) avant la première
publication définitive, et passer alors en `assembleRelease` signé.
