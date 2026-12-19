# Paquet 8.46 — Plan C n°2 : Shizuku (barre du haut seulement)

Préparé le 19/12/2026. **Pas poussé, pas publié, pas en ligne.**
Rien n'est envoyé sur GitHub tant que Roudousa ne dit pas de publier.

## Objectif exact (correction de Roudousa)

- Shizuku sert **uniquement à cacher la barre de tâche du haut** du poste
  (Bluetooth, 4G, tension, heure…) quand Waze est affiché.
- **Waze reste dans son cadre**, à la même taille. **Pas de plein écran
  grand**, pas d'agrandissement de la fenêtre Waze.
- Donc : `immersive.status` seulement (barre du haut).
  **Jamais `immersive.full`** (haut + bas, risque d'étendre Waze).
- Le recadrage automatique 8.44/8.45 reste actif : si Waze dépasse le
  cadre de plus de 16 px après l'application, recadrage immédiat dans
  le cadre, et l'écart est écrit dans le diagnostic.

## Ce que contient ce paquet

1. `README.md` — ce fichier : installation officielle, démarrage,
   autorisation, limites honnêtes.
2. `COMMANDES.md` — commandes exactes copiables (forcer, vérifier,
   retour arrière, diagnostic).
3. `INTEGRATION-NATIVE-8.46.md` — ce que le pont natif 8.46 doit coder
   (API Shizuku, permission, provider, écriture `immersive.status`,
   vérification des bounds, diagnostic), pour la publication quand
   Roudousa dira de pousser.

La page utilisable tout de suite est dans l'aperçu :
**Réglages › GPS et Waze › « ⚡ Plan C n°2 — Shizuku (barre du haut) »**
(boutons d'installation officielle, démarrage, autorisation, commandes
copiables, diagnostic copiable, téléchargement de ce paquet).

## 1 · Installer Shizuku officiel

Shizuku est l'application officielle de RikkaApps, package
`moe.shizuku.privileged.api`. Ne l'installer que depuis :

- **Google Play** : chercher « Shizuku » (éditeur Xingchen & Rikka),
  ou le bouton Play de la page Réglages ci-dessus ;
- **Site officiel** : https://shizuku.rikka.app/
- **GitHub officiel (releases)** : https://github.com/RikkaApps/Shizuku/releases
  (APK `shizuku-v13.6.0…-release.apk` au moment de préparer ce paquet).

Aucun autre site, aucun « Shizuku APK » tiers.

## 2 · Démarrer Shizuku (sans root)

Shizuku donne à une application autorisée les droits du shell ADB
(uid 2000), sans root. Il faut démarrer son service une fois par
démarrage du poste (sauf démarrage auto Wi-Fi de confiance sur
Android 13+ avec Shizuku 13.6, si le poste le permet).

Prérequis : options pour les développeurs activées
(Paramètres › À propos › toucher 7 fois le numéro de build).

### Voie A — débogage sans fil (Android 11 et +), sans PC

1. Poste connecté au Wi-Fi (partage de connexion du téléphone OK).
2. Options développeur › **Débogage sans fil** : activer,
   cocher « Toujours autoriser sur ce réseau ».
3. Ouvrir Shizuku › « Start via Wireless debugging » › **Pairing**
   (autoriser ses notifications si demandé).
4. Retour Débogage sans fil › « Associer l'appareil avec un code
   d'association » : un code à 6 chiffres s'affiche.
5. Tirer les notifications, toucher la notification Shizuku
   « Enter pairing code », taper le code. Association réussie :
   à faire une seule fois.
6. Retour dans Shizuku › **Start**. En haut doit s'afficher
   « Shizuku is running » (version + adb).

Si ça bloque sur « Searching for wireless debugging service » :
éteindre puis rallumer le débogage sans fil, puis Start à nouveau.

### Voie B — PC + câble USB (tout Android)

Débogage USB activé, poste branché au PC, puis une seule commande
(Shizuku 13.6, trouve l'APK où qu'il soit installé) :

```
adb shell "pm_path=\$(pm path moe.shizuku.privileged.api) && apk_path=\${pm_path#package:} && \$(dirname \$apk_path)/lib/*/libshizuku.so"
```

Ancienne commande (Shizuku ≤ 13.5, peut échouer en 13.6 si le
fichier n'existe plus) :

```
adb shell sh /sdcard/Android/data/moe.shizuku.privileged.api/start.sh
```

Shizuku affiche aussi la commande exacte pour l'appareil dans
« Start by connecting to a computer › View command ».

## 3 · Autoriser Accueil 2008 GT

1. Shizuku démarré (« Shizuku is running »).
2. Dans la 8.46 native : Réglages › GPS et Waze › Plan C n°2 Shizuku
   › « Autoriser Accueil 2008 GT » → Shizuku affiche sa demande →
   **Autoriser toujours** (pas « une fois », sinon à refaire).
   Permission demandée : `moe.shizuku.manager.permission.API_V23`.
3. Vérifier dans Shizuku › applications autorisées :
   « Accueil 2008 GT » doit y figurer.
4. Puis « Forcer barre du haut cachée » dans la même page :
   écriture de `immersive.status` pour Waze + accueil, relecture,
   vérification que Waze est toujours dans le cadre.

Tant que la 8.46 native n'est pas publiée, les commandes de
`COMMANDES.md` font la même chose à la main via ADB / rish,
et la page de l'aperçu les copie en un toucher.

## Limites honnêtes

- Sans root, Shizuku = droits shell ADB : puissant, pas illimité.
  Si le firmware du ROCO K706 ignore `policy_control`, la barre
  restera — le diagnostic le dira (valeur relue + barre visible ou
  non), et la bande d'accessibilité 8.45 / le compagnon Force Barre
  restent en place en parallèle.
- Après un redémarrage complet du poste, Shizuku doit être
  redémarré (voie A ou B), sauf démarrage auto Android 13+ Wi-Fi
  de confiance si disponible. L'association, elle, ne se refait pas.
- Cacher la barre du haut ne doit **jamais** agrandir Waze :
  si le poste étend quand même la fenêtre, le recadrage 8.44 la
  remet dans le cadre et le diagnostic note l'écart avant/après.
- Retour arrière toujours possible en une commande
  (`policy_control null`, voir COMMANDES.md) ou en désinstallant
  Shizuku : rien d'autre n'est modifié.

## Surveillance continue du cadre

Waze s'adapte en continu : à chaque mouvement ou redimensionnement
de l'écran ou du cadre, et dès que sa fenêtre dépasse le cadre, il
est recadré dedans automatiquement (surveillance des bounds toutes
les 500 ms, relances après recadrage, écart journalisé). Il ne passe
jamais en plein écran grand. Réglable dans la page Plan C n°2,
« Surveillance continue du cadre ».
