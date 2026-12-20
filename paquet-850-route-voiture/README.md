# Paquet 8.50 — Route 4 + Voiture 2 définitifs, barre du haut cadre Accueil, barre maison/retour

Préparé les 19-20/12/2026, sur la base du paquet 8.49 complet.
**Pas poussé** : rien n'est publié ni envoyé sur GitHub sans ordre
de Roudousa.

Demandes Roudousa : Route affichage 4 (« Go pour sa »), puis
Voiture affichage **2** (« 2 et la part du haut, s'affiche toujours
dès que Waze est sur la page d'accueil »), et barre Android
maison/retour en haut : méthode root K706 UIS7862 Android 10
fiable, risques, sauvegarde, alternative sans root.

## 1. Voiture affichage 2 « Voiture héros » définitif

- `sources_assets/nav830.js` : Route rend
  `Affichages850.routePage`, **Voiture rend
  `Affichages850.voiturePage`** (affichage 2 définitif).
- `sources_assets/affichages850.js` : ta 2008 en très grand à
  gauche, entretien à venir en lignes (vidange + filtres, pneus,
  freins), bouton « Ouvrir l'entretien », Trajets / Pleins /
  Papiers en lignes photo à droite avec grand chiffre. Tuiles =
  vraies pages (`nav830:open:entretien|trajets|pleins|papiers`).
  Chiffres exemples annoncés par la pastille sur l'écran.
  Comparateur 1 à 5 toujours testable dans l'aperçu (le 2 est
  appliqué), ouverture de l'aperçu directement sur Voiture 2.
  Styles de base `.rv-*` désormais embarqués dans le fichier :
  le paquet autoradio ne dépend plus du CSS de l'aperçu (trou
  corrigé, Route définitive comprise).
- Route 4 inchangée : 3 stations moins chères, nom, vrai logo
  sans fond, prix, distance ; exemples annoncés sans prix chargés.

## 2. Barre du haut dès que Waze est sur la page d'accueil

Cause probable : Waze dans le cadre Accueil n'est pas
l'application devant (c'est l'Accueil, ou SystemUI). La détection
« Waze devant » ne déclenchait donc ni bande ni recadrage, et la
barre du haut restait affichée.

- `sources_assets/waze844.js` : détection du **cadre Accueil**
  (onglet Accueil + `.gpsbox` visible + cadre mesuré, même si
  `gbLive` est faux ou devant = Accueil/SystemUI), **bande overlay
  posée en premier et immédiatement** (avant le recadrage, rafale
  0/120/400/1 200/2 800 ms, retour Accueil/ouverture/focus/
  visibilité/redimensionnement), **surveillance 500 ms** tant que
  le cadre Accueil est là (bande absente = repose, Waze hors cadre
  = recadrage), diagnostic enrichi (cadre détecté, devant,
  dernière demande de bande, événement natif, poses).
- `module_GPS_java/.../GpsDockInit.java` : pont
  `waze850Bande(raison)` (re-pose immédiate), service
  d'accessibilité qui repose la bande dès que Waze, l'Accueil ou
  SystemUI passe devant (throttle 800 ms), recadrage déclenché
  par le cadre mémorisé même si devant ≠ Waze, surveillance
  700 ms, état diagnostic (`wazeDansCadre`, `ecartCadre`,
  `dernierEvenement850`, `bandeReposeeAt`, `poseCount`).
- `compagnon-force-barre/` : même renfort (détection cadre
  Accueil, titre de fenêtre Waze en secours, re-pose immédiate,
  surveillance 700 ms, diagnostic détection/poses).
- Règle inchangée : barre du haut seulement, Waze reste dans son
  cadre, jamais forcé en grand. Si le service d'accessibilité
  n'est pas activé, Android exige toujours le toucher unique
  (ou le `pm grant` unique) : le diagnostic le dit.

## 3. Barre Android maison/retour (en haut) — sans root d'abord

Guide dans Réglages › GPS et Waze › « Autre solution barre »
(`sources_assets/barre847.js`, commandes copiables) :

1. Lire d'abord : `adb shell settings get global policy_control`
   (photographier la valeur).
2. Cacher maison/retour **sans root**, valeur combinée pour ne
   pas écraser le haut :
   `adb shell settings put global policy_control immersive.status=com.waze,fr.gtline.accueil2008:immersive.navigation=com.waze,fr.gtline.accueil2008`
   Glisser depuis le bord remontre la barre quelques secondes.
3. Retour complet :
   `adb shell settings put global policy_control null`

Honnête : si le firmware K706 ignore `policy_control` (déjà vu
pour le haut), cette voie ne suffira pas ; la bande overlay reste
la solution, le diagnostic le montre.

## 4. Root K706 / UIS7862 / Android 10 — dernier recours, exact

Rien n'est rooté par l'application. Méthode documentée pour
QF001 / ROCO K706 (XDA, **pas FYT**) :

- Sources : fil firmware QF001
  https://xdaforums.com/t/firmware-qf001-roco-k706-head-units-with-uis-7862a-7862s-not-fyt-based.4541261/post-89880006
  et récupération
  https://xdaforums.com/t/recovery-access-jitu-qf001-roco-k706-hizpo-ossuret-s4-s8-uis-7862-headunits-no-fyt.4538107/
  et barre sans root
  https://xdaforums.com/t/guide-no-root-required-hide-the-status-bar-or-nav-bar-with-adb.3654807/
- **STOP si le firmware QF001 exact est inconnu** (photo
  Informations système + `getprop`) : un `boot.img` d'un autre
  firmware peut boucler au logo ; certains firmwares récents
  bloquent Magisk selon XDA. Ne pas mélanger FYT/TS10/Joying.
- Sauvegarde avant : `update.zip` du **même** firmware sur USB +
  PC, photos réglages usine/CAN/MCU, données et applications
  copiées. Retour possible par réinstallation du `update.zip`
  (KEY2 à la masse + reset selon XDA) ou outil Unisoc `.pac` :
  jamais garanti, réglages CAN perdus possibles si reset.
- Extraire `boot.img` du `update.zip` du même firmware, le
  patcher avec **Magisk 27 officiel sur le poste**, signer le
  boot patché (clé Unisoc, outil XDA) ou prendre le boot signé
  correspondant exactement au firmware.
- Installer Magisk 27 **avant** le flash, sans le lancer selon
  le guide XDA, puis :
  `adb connect IP_DU_POSTE:9876`
  `adb shell dd bs=1024 count=35840 if=/storage/emulated/0/boot_new.img of=/dev/block/by-name/boot`
  `adb reboot`
  Laisser Magisk finir sa configuration, ne **jamais** mettre à
  jour le boot dans Magisk.
- Risques : bootloop, brick, perte de garantie, root perdu à
  chaque mise à jour firmware, poste immobilisé le temps de la
  récupération. À l'arrêt seulement, alimentation stable.

## Version / tests

- `sources_assets/v4.js` : `APP_VERSION = '8.50'`, journal 8.50
  en premier (Route 4, Voiture 2, barre cadre Accueil, barre
  maison/retour sans root + root dernier recours).
- `distribution/release850.json` : 8.50, sha256 vide avant
  publication.
- `tests/v850.cjs` : Route 4 + Voiture 2 définitifs, barre cadre
  Accueil, guide maison/retour/root, version/journal/release.
- Base 8.49 gardée : Trajets carte fluide + profil, Voiture
  allégée 8.48, autre solution 8.47, Shizuku 8.46, compagnon.

## À pousser, sur ordre seulement

`sources_assets/reglagesrapides850.js`,
`sources_assets/iptvrapide850.js`, `sources_assets/nav830.js`, `sources_assets/affichages850.js`,
`sources_assets/waze844.js`, `sources_assets/barre847.js`,
`sources_assets/route-photos/`, `sources_assets/logos/`,
`sources_assets/car/avant.webp`, `sources_assets/index.html`,
`sources_assets/v4.js`,
`module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java`,
`compagnon-force-barre/` (ForceBarreService, Etat),
`distribution/release850.json`, `tests/package.json`, tests
alignés (accueil730, regression, widget728, v832 à v850),
`paquet-850-route-voiture/README.md`.
**Pas poussé.**
