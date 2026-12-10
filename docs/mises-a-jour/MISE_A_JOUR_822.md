# Mise à jour 8.22

Demande : « une vraie application d’IPTV dans un onglet : ajouter identifiant, mot de passe et URL, plusieurs listes à modifier ou supprimer, enlever des chaînes, films et séries par catégories, ranger comme on veut, favoris ».

## Onglet TV (`sources_assets/tv822.js`)

1. Nouvel onglet **TV** dans la barre du haut, juste après Applis. Applis › Télévision y mène aussi.
2. **Mes listes** : autant de listes que tu veux, de deux types :
   - **Xtream Codes** : serveur (ex. `http://monserveur.com:8080`), identifiant, mot de passe, lien du guide EPG en option ;
   - **M3U** : lien de la liste `.m3u` / `.m3u8`.
   Chaque liste peut être testée (statut du compte, date de fin, nombre d’écrans), modifiée, utilisée ou supprimée (double appui). La liste de la 8.20 est reprise automatiquement.
3. **Direct / Films / Séries** : colonne des catégories à gauche, grille des chaînes (logos) ou des affiches à droite. Séries : saisons, épisodes, « Épisode suivant ». Films et épisodes reprennent là où tu t’étais arrêté.
4. **Favoris** (☆) par type, rangés avec ↑ ↓. **Recherche** dans les trois types.
5. **Mode Ranger** : monter/descendre une catégorie, la cacher (🚫), cacher une chaîne ou un film (✕). « Éléments cachés » pour tout remettre. Tout est enregistré par liste.
6. Lecteur compact (la liste reste visible) avec **⛶ Agrandir**, ±10 s / ±30 s, pause, petite fenêtre, arrêt.

## Ce qui ne change pas

- En roulant, **son seul** : l’image vidéo revient à l’arrêt (règle de la 8.21, aucune exception).
- Les identifiants restent sur l’autoradio (stockage de l’appli), ils ne partent que vers ton serveur IPTV.
- Module natif, Waze, barre de gauche : non touchés.

## Limites

- Testé avec un faux serveur Xtream local (direct HLS, films, séries) ; pas avec un vrai fournisseur.
- Les formats lisibles sont ceux du lecteur de l’autoradio : `.m3u8`/`.ts`/`.mp4` sûrs, `.mkv` selon les codecs.

## Tests

`tests/v822.cjs` : onglet, ajout de liste, chargement Xtream simulé, URL de lecture, rangement et catégories cachées, chaîne cachée, favoris, films, séries triées, recherche, mauvais mot de passe, M3U classée, suppression, Applis › Télévision.
