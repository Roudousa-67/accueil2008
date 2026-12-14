# Mise à jour depuis la 8.30

Paquet de code à intégrer sur une branche dédiée, en demande de fusion
(pull request), sans écraser la branche principale ni l'APK 8.30.
Base de départ : la 8.30 (commit `82ef673`).
Tous les chemins sont relatifs à la racine du dépôt, comme dans le dépôt
(`sources_assets/…`). Code texte UTF-8 uniquement : aucune image, aucune
capture, aucun binaire.

## Ce qui change, page par page

### Télé / IPTV — mode simple, points 1 à 9 (`tv822.js`, `iptv820.js`, `tvvolant830.js`, `pip830.js`)

- 4 très grands boutons **Direct / Favoris / Films / Séries**, plus
  **Rechercher** et **⚙** (Organiser, Personnaliser, Mes listes,
  Actualiser, Accueil TV dans le ⚙ ; rien n'est supprimé).
- Ouverture directe sur le dernier onglet, la dernière catégorie et la
  dernière chaîne.
- Catégories en grands boutons à gauche, **★ Favoris en premier**, ordre
  personnel conservé ; grandes lignes de chaînes (logo entier, nom très
  grand, programme en cours lisible, grande étoile).
- Lecteur beaucoup plus grand (~65 %), nom très grand, **Maintenant /
  Ensuite**, toucher l'image = plein écran.
- Très grands boutons de lecture sous le lecteur : ‹ Chaîne · Pause ·
  Chaîne › · Son · Plein écran, et en secondaires plus petits : Petit
  écran, Arrêter, Image entière / Image remplie.
- **Commandes au volant** : touches média (suivant / précédent /
  lecture-pause), MediaSession et actions `mPrev` / `mNext` / `mPlay`
  zappent dans les favoris, sinon dans la catégorie affichée ; le volume
  reste au volant / à l'autoradio.
- Films / Séries : **Reprendre en très grand d'abord**, 4 grandes
  affiches maximum.
- **Petit écran version 4** : vraiment petit au départ (260 px au lieu de
  400), boutons transparents par-dessus l'image qui s'enlèvent
  complètement après **2,5 secondes**, toucher la fenêtre pour les
  revoir, glisser pour déplacer, poignée ⤢ au coin bas-droit ou
  pincement à deux doigts pour agrandir/réduire de 180 à 640 px en
  gardant le 16/9 ; taille et place mémorisées.
- **Chaîne en panne** : « Cette chaîne ne répond pas » en très gros,
  deux très gros boutons **Réessayer** / **Chaîne suivante**, aussi en
  plein écran et en petit écran.
- Rechercher : gros champ, micro neutre dans le champ, gros résultats.
- Listes Xtream / M3U, favoris, ordre, catégories et chaînes cachées,
  reprise des films et épisodes, programme TV : préservés. Le mode
  complet à l'arrêt reste accessible via ⚙ → Accueil TV.
- En roulant : l'image se coupe et le son continue, comme en 8.30
  (article R412-6-2 du code de la route).

### Stations (`stations830.js`, `stations738.js`, `stations761.js`, `ameliorations816.js`)

- Carte géante à gauche (~70 %), stations détaillées à droite.
- Une seule ligne en haut : ‹ Retour + titre + **Filtres ⌄ à gauche**
  (tiroir depuis la gauche : Carburant, Rayon, Trier seulement) +
  Actualiser.
- Distance **par la route** et temps de trajet pour chaque station
  (OSRM), « ≈ » et estimation honnête si le calcul est indisponible.
- Logo de chaque enseigne (jamais de faux logo ; initiales aux couleurs
  de la marque en repli), bulles carte logo + prix en dégradé
  vert → rouge selon le prix, ouvert/fermé quand c'est connu,
  « Y aller » vers le GPS par défaut.

### Autour de moi (`autour830.js`, `autour-types830.js`, `osm761.js`)

- Au démarrage, rien sur la carte sauf la position : aucune recherche
  automatique ; les résultats n'apparaissent qu'après une recherche
  (écrite, vocale, filtre, bouton, ou point choisi sur la carte).
  Effacer = retour à la carte vide.
- Une seule ligne en haut, **Filtres ⌄ à gauche** (tiroir depuis la
  gauche, tout sur « Tout » par défaut, rien de coché, recherche de
  filtre), carte géante à gauche, lieux à droite.
- Filtres très détaillés, dont garages ; horaires seulement si
  renseignés, prix réel ou « estimé » écrit comme tel, halal seulement
  si renseigné. Numéros de téléphone connus affichés et touchables.
- Fiche lieu : « Voir sur Google Maps » et « Guide-moi là-bas » vers le
  GPS par défaut ; comparaison de 2 lieux, étape d'itinéraire, QR
  passager, suggestions selon l'heure et la météo, cercle de rayon,
  satellite / nuit, « Ferme bientôt ».
- Données OpenStreetMap ; enrichissement Google Places optionnel avec
  clé saisie dans les réglages (aucune clé dans le code) et limite
  anti-facture.

### Tram et bus (`tram830.js`, `lignes821.js`)

- Une seule ligne en haut, **Filtres ⌄ à gauche** (Transport :
  Tout / Tram / Bus / Métro), recherche d'arrêt, de ligne, de
  destination, de trajet direct (« de X à Y ») et d'adresse, avec micro.
- Carte géante à gauche, fluide et tactile sans boutons +/− (pincement),
  arrêts à droite, centrage automatique, petit rond discret
  (Nord / Recentrer / Satellite / Nuit / Trafic).
- Ville et réseau détectés automatiquement selon la position GPS ;
  horaires « dans X min » + heure, badges colorés, toucher une ligne =
  cette ligne et ses arrêts, toucher un arrêt = prochains passages.
- Strasbourg CTS hors ligne (horaires prévus, écrits comme tels, pas de
  temps réel sans jeton) ; ailleurs, GTFS ouverts des réseaux via
  Transitous quand ils existent, repli OpenStreetMap honnête, sans
  horaire inventé.

### Voyages (`voyages830.js`, `voyage805.js`)

- Deux onglets seulement : **Prix de péage** et **Mon compte télépéage
  Fulli** (espace client officiel ouvert dans le navigateur, aucun mot
  de passe demandé ni gardé dans l'appli).
- Carte ~65 % à gauche, informations ~35 % à droite ; km et montant
  très grands ; seuls les péages et la route comptent.
- 3 itinéraires comparés (avec péages, compromis, sans péage), tracés
  colorés, détail à droite, péages estimés par tronçon (estimation
  honnête, jamais un tarif exact inventé), carburant d'après le dernier
  plein, route la plus rentable signalée en vert avec l'économie.
- Départ = position GPS réelle ; « Guide-moi là-bas » vers le GPS par
  défaut.

### Entretien (`entretien830.js`)

- Page unique simplifiée, sans onglets : compteur, prochaine échéance
  et contrôle technique en haut, « À faire bientôt » avec **Valider**,
  contrôles rapides (pression des pneus, niveau d'huile) et historique
  récent visibles.
- Doublons et compteurs peu clairs retirés de la vue principale ; plan
  complet, ajout d'interventions, factures, fiche technique et détails
  restent accessibles plus bas. **Filtres à gauche**, comme les autres
  pages.

### Navigation, écran, réglages

- **Retour unique** : un seul petit bouton discret « ‹ Retour » en haut
  à gauche, sous le profil/bonjour, sur les autres onglets, les
  mini-applis, les sous-pages et les réglages ; aucun sur l'Accueil ;
  les boutons retour d'origine en double sont masqués ; l'historique
  interne restaure l'écran précédent.
- **Recherche / Filtres à gauche** sur les pages concernées, même
  taille et même place partout ; **micro neutre** dans les champs de
  recherche.
- Adaptation à l'écran : tout tient dans les bords, toutes les applis
  visibles, tuiles à leur taille normale (pas de carrés géants), zones
  défilantes quand la hauteur manque (`index.html`, `app.js`, `v711.js`,
  `nav830.js`, `forme807.js`).
- Réglages rangés, recherche de réglage à gauche avec micro neutre
  (`settings796.js`, `v720.js`, `v750.js`).
- Fichiers de fond modifiés depuis la 8.30 inclus tels quels :
  `v4.js`, `v47.js`, `home5.js`, `applis818.js`, `visits772.js`,
  `tour760.js`, `music758.js`, `v721.js`, `files721.js`,
  `games761.js`, `jeux800.js`, `jeux820.js`, `jeux826.js`.
  Les verrous en roulant y sont ceux de l'autoradio (jeux et réglages
  sensibles à l'arrêt, image TV coupée en roulant).

## Validé

- Les 9 points du mode simple IPTV, un par un, y compris le petit écran
  version 4 (2,5 secondes) et les commandes au volant.
- Stations, Autour de moi (filtres, carte, fiche lieu), Tram et bus,
  Voyages (2 onglets, 65/35, comparaison), Entretien simplifié,
  Retour unique, Recherche/Filtres à gauche, micro neutre.
- Rien n'est supprimé : listes, favoris, ordre, reprise, historique et
  réglages existants sont préservés.

## Reste à tester sur autoradio / téléphone

- Commandes au volant réelles (CAN bus) : zap, pause, volume.
- Petit écran au doigt sur l'écran de l'autoradio : taille, déplacement,
  pincement, boutons transparents, lisibilité sur image claire.
- IPTV avec une vraie liste personnelle : Direct, Favoris, Films,
  Séries, Rechercher, ⚙, chaîne en panne, plein écran, petit écran,
  coupure d'image en roulant et retour à l'arrêt.
- Stations : distances par la route, logos, prix, « Y aller ».
- Autour de moi : fluidité de la carte au doigt, filtres, fiches,
  numéros touchables.
- Tram et bus hors Strasbourg : détection de ville/réseau, horaires,
  métro ; couverture européenne à confirmer ville par ville.
- Voyages : péages estimés sur de vrais trajets, comparaison des
  3 itinéraires, compte Fulli.
- Entretien : échéances, Valider, contrôles rapides, historique.
- Retour unique partout, adaptation à la taille réelle de l'écran.

## Défauts connus

- Sur les captures de présentation : titres sous les affiches
  Films/Séries coupés en bas de l'image, et bas du lecteur Direct
  (nom, Maintenant/Ensuite) qui dépasse. À corriger ou à confirmer sur
  l'écran réel.
- Flux vidéo noir dans les captures de présentation (limite de la
  capture, pas du lecteur) ; à confirmer avec une vraie liste.
- Tram et bus : couverture au-delà de Strasbourg non confirmée partout ;
  sans données ouvertes, l'écran doit le dire sans horaire inventé.
- Voyages : péages en estimation (pas de tarif exact par barrière en
  données ouvertes) ; compte Fulli sans synchronisation automatique
  (connexion sur le site officiel uniquement).

## Exclu volontairement de ce paquet

- La **simulation de conduite** (petit rond, position/vitesse simulées,
  Wi-Fi simulée) : elle n'a pas sa place dans le code autoradio.
- Les **chaînes IPTV de test** et le **programme TV simulé**.
- L'option de test « Images et vidéos en roulant » et tout déblocage en
  roulant : le comportement autoradio de la 8.30 est restauré partout.
- Les lieux de test d'Autour de moi et les trajets de test à départ
  forcé de Voyages : seules les vraies données et la position GPS
  réelle sont utilisées.
- Musique/radio de test, présentations avant/après, captures et images
  de présentation.
- Le point 1 des Jeux (proposition en images, pas encore codé) : aucun
  changement d'accueil des Jeux dans ce paquet.
- Aucun secret, aucune clé API, aucune donnée personnelle dans le code :
  les clés éventuelles (Tankerkönig, Google Places, TomTom…) sont lues
  depuis les réglages locaux de l'autoradio, jamais écrites dans le
  code ; les noms de profils par défaut sont neutralisés
  (« Profil 1 », « Profil 2 », « Profil 3 »).

## Comment intégrer

1. Créer une branche dédiée depuis la 8.30 (`82ef673`), sans toucher à
   la branche principale ni à l'APK 8.30.
2. Copier le contenu de `sources_assets/` de ce paquet par-dessus
   `sources_assets/` du dépôt, aux mêmes chemins. Les fichiers
   nouveaux (`stations830.js`, `autour830.js`, `autour-types830.js`,
   `tram830.js`, `voyages830.js`, `entretien830.js`, `pip830.js`,
   `tvvolant830.js`) sont déjà chargés par `index.html` dans le bon
   ordre, après `nav830.js`.
3. Vérifier la syntaxe (déjà contrôlée fichier par fichier), lancer
   l'appli, tester page par page selon la liste ci-dessus.
4. Ouvrir la demande de fusion avec ce fichier en description ; ne
   fusionner qu'après test sur autoradio.

## Fichiers du paquet

Code : 37 fichiers, 1 908 737 octets. Plus ce fichier,
`MISE-A-JOUR.md`, à la racine du paquet.

| Fichier | Octets |
|---|---:|
| `sources_assets/ameliorations816.js` | 35 401 |
| `sources_assets/app.js` | 179 862 |
| `sources_assets/applis818.js` | 64 097 |
| `sources_assets/autour-types830.js` | 25 836 |
| `sources_assets/autour830.js` | 173 135 |
| `sources_assets/entretien830.js` | 35 034 |
| `sources_assets/files721.js` | 5 982 |
| `sources_assets/forme807.js` | 5 472 |
| `sources_assets/games761.js` | 27 354 |
| `sources_assets/home5.js` | 52 639 |
| `sources_assets/index.html` | 40 039 |
| `sources_assets/iptv820.js` | 38 779 |
| `sources_assets/jeux800.js` | 12 596 |
| `sources_assets/jeux820.js` | 73 985 |
| `sources_assets/jeux826.js` | 7 853 |
| `sources_assets/lignes821.js` | 17 427 |
| `sources_assets/music758.js` | 6 456 |
| `sources_assets/nav830.js` | 10 212 |
| `sources_assets/osm761.js` | 1 513 |
| `sources_assets/pip830.js` | 24 620 |
| `sources_assets/settings796.js` | 31 952 |
| `sources_assets/stations738.js` | 27 237 |
| `sources_assets/stations761.js` | 22 004 |
| `sources_assets/stations830.js` | 40 559 |
| `sources_assets/tour760.js` | 21 596 |
| `sources_assets/tram830.js` | 76 301 |
| `sources_assets/tv822.js` | 78 042 |
| `sources_assets/tvvolant830.js` | 17 807 |
| `sources_assets/v4.js` | 215 147 |
| `sources_assets/v47.js` | 323 848 |
| `sources_assets/v711.js` | 2 906 |
| `sources_assets/v720.js` | 10 915 |
| `sources_assets/v721.js` | 11 283 |
| `sources_assets/v750.js` | 7 541 |
| `sources_assets/visits772.js` | 17 465 |
| `sources_assets/voyage805.js` | 36 247 |
| `sources_assets/voyages830.js` | 129 595 |
