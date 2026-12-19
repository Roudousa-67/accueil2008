# Paquet 8.49 — Trajets : grande carte plein écran + profil qui a roulé

Préparé le 19/12/2026. **Pas poussé, pas publié, pas en ligne.**
Rien n'est envoyé sur GitHub tant que Roudousa ne dit pas de publier.

Demande Roudousa, sur la capture Trajets :
« 1. Il faut mettre la map et dès que je clique ça fait une grande image
avec la map, je peux voir où je suis allé — 2. Faut aussi mettre quel
profil a roulé ».

## Ce qui change

- `sources_assets/trajets817.js` : copie exacte de l'aperçu.
  1. **Map cliquable, grande carte plein écran** : la petite map de chaque
     trajet (bouton « 🗺️ Carte »), le grand tracé de la fiche et le bouton
     « 🗺️ Grande carte plein écran » ouvrent la carte en plein écran :
     tracé complet (couleur du conducteur, liseré blanc), **départ en
     vert ●, arrivée en rouge ●** avec étiquettes, adresses de départ et
     d'arrivée en bas, zoom/déplacement au doigt (Leaflet + fond de carte
     habituel Maps738), « ✕ Fermer la carte » en un toucher. Sans tracé GPS
     (ancien trajet), message honnête + adresses, rien d'inventé.
  2. **Profil qui a roulé** : pastille couleur + prénom sur **chaque
     trajet** de la liste, dans la fiche et sur la grande carte
     (« 👤 … a roulé ») ; filtre **« Qui a roulé »** en haut de la liste
     (Tous conducteurs · chaque profil · Non renseigné, avec compteurs
     sur la période), branché sur le filtre conducteur existant
     (`Journeys733.state.driver`, déjà respecté par `filtered()`).
- **Carte plus fluide** (demande suivante de Roudousa : « La carte peux
  était plus fluide »), toujours dans le paquet 8.49 pas poussé :
  1. **Tuiles en cache** : `keepBuffer: 4` (anneaux de tuiles gardés
     autour de l'écran, déplacement sans trous), chargement pendant le
     déplacement (`updateWhenIdle: false`), pas de rechargement pendant
     l'animation de zoom (`updateWhenZooming: false`), pas de tuiles
     retina ×4 — dans `sources_assets/v738.js` (`Maps738.tiles`, donc
     toutes les cartes en profitent) ; la grande carte Leaflet et ses
     tuiles sont **conservées en mémoire à la fermeture**, rouvrir ne
     recharge rien, seul le tracé est remplacé.
  2. **Zoom/pan GPU** : `will-change: transform` + `translateZ(0)` sur
     panneaux/tuiles, animation de zoom Leaflet (le GPU étire les tuiles
     déjà là), inertie au doigt, zoom continu (`zoomSnap: 0`), tracé
     dessiné sur **canvas** (`preferCanvas`, marge de 50 %).
  3. **Tracé simplifié** : Douglas-Peucker (~1 pixel de tolérance,
     700 points max sur la grande carte, 140 sur les mini-tracés),
     départ/arrivée toujours exacts ; **positions GPS d'origine
     inchangées**, seule la copie dessinée est simplifiée, et le pied
     de carte l'écrit (« tracé affiché simplifié à N points »).
  4. **Préchargement** : dès la liste Trajets affichée, en tâche de
     fond (`requestIdleCallback`, priorité basse, une fois par trajet,
     jamais en économie de données/2G) : bibliothèque Leaflet + tuiles
     du cadrage du trajet sélectionné (ou du premier avec tracé),
     anneau autour + centre au zoom suivant (38 tuiles max).
- `sources_assets/v738.js` : copie exacte de l'aperçu (tuiles fluides).
- `sources_assets/v47.js` : copie exacte de l'aperçu ; seuls les 3 trajets
  de **démonstration navigateur** (DEMO, jamais sur l'autoradio) portent
  un conducteur (un par profil) pour montrer le rendu.
- `sources_assets/v4.js` : `APP_VERSION = '8.49'`, journal 8.49 en
  premier (8.48, 8.47, 8.46 gardés ensuite).
- `distribution/release849.json` : 8.49, sha256 vide avant publication.
- `tests/v849.cjs` : nouveau test (simulation réelle de trajets817.js :
  badge profil sur chaque carte, filtre, map cliquable, grande carte
  départ/arrivée) ; tests alignés version/journal/release 8.49 ; fluidité vérifiée
  (simplification, réutilisation de la carte, options tuiles/GPU).

## Ce qui ne change pas (données gardées)

- Le conducteur vient des données existantes (`driver733`, posé au
  démarrage du trajet avec le profil actif, modifiable dans
  « Carte et détails › Conducteur ») : **rien n'est inventé**, les anciens
  trajets sans conducteur restent « Non renseigné ».
- Aucun trajet, tracé, plein ou réglage effacé ; recherche avancée,
  stats, altitude, couper/recoller : inchangés.
- Page Voiture allégée 8.48, Autre solution barre 8.47, Shizuku 8.46,
  bande et recadrage Waze, thème comme avant, les 100 enlevés :
  inchangés. `index.html` inchangé (trajets817.js déjà chargé).

## Publication

Seulement sur ordre explicite de Roudousa (« mets en ligne ») :
pousser le delta 8.49 (trajets817.js, v47.js, v4.js, release849.json,
tests) sur la base 8.48, le workflow générique lit `APP_VERSION` et
publie.

## Améliorations proposées (NON codées, en attente du choix de Roudousa)

1. Rejouer le trajet sur la grande carte (point qui avance ; rythme
   régulier sur la distance, l'heure de chaque point n'est pas gardée).
2. Tous les trajets du mois/année sur une seule carte, couleur par conducteur.
3. Photo du profil sur chaque trajet et sur la grande carte.
4. Corriger le conducteur en un toucher depuis la liste (+ en masse).
5. Trajets favoris nommés (temps moyen, record).
6. Partager la carte du trajet en image.
7. Comparaison des conducteurs en haut de Trajets (km, conso, coût du mois).
8. Trajet en cours en grande carte en direct.

Rien de tout ça n'est codé avant le choix des numéros par Roudousa.
