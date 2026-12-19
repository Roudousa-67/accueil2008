# Paquet 8.47 — Autre solution pour la barre du haut

Préparé le 19/12/2026. **Pas poussé, pas publié, pas en ligne.**
Rien n'est envoyé sur GitHub tant que Roudousa ne dit pas de publier.

Objectif inchangé : **cacher uniquement la barre de tâche du haut du poste**
quand Waze est affiché, **Waze reste dans son cadre, même taille, jamais en
plein écran grand**. Si Waze dépasse le cadre, le recadrage automatique
8.44/8.45/8.46 le remet dedans.

## Le choix, clair, dans l'ordre à essayer

### 1 · RECOMMANDÉ — Compagnon « Accueil 2008 Force Barre » (APK publiable)

Application séparée `fr.gtline.forcebarre2008` (source complète dans ce
paquet, dossier `compagnon-force-barre/`, workflow de publication inclus).
Dès que Waze est détecté, son service d'accessibilité pose une **bande noire
opaque de 72 px au-dessus de la barre du poste** : la barre disparaît, rien
n'est décalé, Waze reste dans le cadre et est recadré automatiquement.
Démarrage automatique après redémarrage, diagnostic en gros caractères.
Activation une seule fois dans Accessibilité après installation (Android
l'exige pour toute application).

- Avantage : ne touche ni à SystemUI, ni à l'affichage global ; retrait =
  désactiver le service ou désinstaller.
- Limite honnête : l'APK n'est pas encore publié ; le bouton de la page
  télécharge ce paquet. Dès publication (voir `PUBLICATION-COMPAGNON.md`),
  le même bouton installera l'APK directement sur l'autoradio.

### 2 · TEST RAPIDE RÉVERSIBLE — Overscan ADB `-72`

`adb shell wm overscan 0,-72,0,0` pousse **tout l'affichage** de 72 px vers
le haut : la barre sort de l'écran. Retour arrière immédiat et complet :
`adb shell wm overscan 0,0,0,0` (ou `adb shell wm overscan reset` selon le
firmware).

- Avantage : test en 10 secondes, réversible, rien à installer.
- Inconvénients : tout est décalé (le haut des applications aussi, le bas
  laisse un vide ou s'étire selon le poste), la barre est toujours là hors
  écran (plus d'accès au panneau de notifications par glissement), et le
  réglage peut sauter au redémarrage. À tester **à l'arrêt**, valeurs
  `-48 / -72 / -96` selon ce qui reste visible. Si le haut de Waze est
  coupé, revenir en arrière : ce n'est pas la solution définitive.

### 3 · DERNIER RECOURS — Désactiver SystemUI par ADB (réversible)

`adb shell pm disable-user --user 0 com.android.systemui` éteint le
processus qui dessine la barre du haut (et aussi notifications, réglages
rapides, barre de navigation, écran de verrouillage, panneau volume selon
le poste). Retour arrière :
`adb shell pm enable --user 0 com.android.systemui`, puis redémarrage du
poste si la barre ne revient pas tout de suite.

- À ne faire qu'à l'arrêt, **PC/ADB gardé branché pendant tout le test**,
  commande de retour déjà copiée avant de désactiver, et **ne pas
  redémarrer le poste tant que le retour n'est pas vérifié**.
- Vérifier d'abord que la barre vient bien de SystemUI :
  `adb shell pm list packages | grep -Ei "systemui|statusbar|topbar|navbar"`.
  Sur un autoradio, la barre peut venir d'une application du fabricant
  (autre package) : désactiver SystemUI ne la fera alors pas partir, mais
  peut casser notifications/navigation. Dans ce cas, réactiver tout de
  suite et photographier la liste des packages trouvés.
- Le firmware peut refuser la désactivation (package protégé) : le message
  ADB le dira, rien n'est cassé.

## Ce que contient ce paquet

1. `README.md` — ce fichier : le choix clair et les limites honnêtes.
2. `COMMANDES.md` — commandes exactes copiables (overscan, compagnon,
   SystemUI, vérifications, retours arrière).
3. `INTEGRATION-NATIVE-8.47.md` — le pont natif 8.47 codé dans le
   paquet complet `accueil2008-847-update` (boutons overscan/SystemUI
   via Shizuku autorisé, garde-fous, diagnostic), publication quand
   Roudousa dira de pousser.
4. `PUBLICATION-COMPAGNON.md` — publier l'APK compagnon Force Barre
   (workflow, tag, signature, branchement du bouton d'installation).
5. `compagnon-force-barre/` — source Android complète du compagnon
   (Gradle, manifeste, service d'accessibilité, diagnostic, workflow).

La page utilisable tout de suite est dans l'aperçu :
**Réglages › GPS et Waze › « 🛟 Autre solution barre — choix clair (8.47) »**
(les 3 voies en gros boutons, commandes copiables, retours arrière,
diagnostic copiable, téléchargement de ce paquet).

## Règles qui ne changent pas

- Jamais `immersive.full`, jamais Waze en plein écran grand : barre du haut
  seulement, Waze dans le cadre, recadrage automatique si ça bouge.
- Chaque voie a son retour arrière en un bouton / une commande, testé
  avant de passer à la suivante.
- Rien n'est poussé ni publié sans le feu vert de Roudousa.
