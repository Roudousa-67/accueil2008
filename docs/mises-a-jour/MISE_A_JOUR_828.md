# Mise à jour 8.28

Demande : « Tram et bus ne marche pas à Strasbourg : tout est absent, aucun horaire. Regarde ce qui cloche. »

## Ce qui clochait (sûr, vu dans le code)

- `getJSON(url, 90000)` demandait 90 s pour les lignes, mais les surcouches réseau (`v4.js`, `v47.js`) appelaient `http(url)` **sans le délai** : chaque appel retombait à 17 s (et à 30 s maximum dans `v47.js`).
- La demande des lignes récupérait chaque ligne avec tout son tracé, aller **et** retour : à Strasbourg (tram + bus dans 8 km), une réponse de plusieurs Mo, trop lente pour 17 s → « Lignes injoignables », liste vide.

## Correctifs

- `v4.js`, `v47.js` : le délai demandé est transmis jusqu’au bout (plafond du poste : 45 s, dans `app.js`).
- `lignes821.js` : requête allégée (`out body` pour les lignes, `out skel geom` pour les voies, chaque voie et chaque arrêt une seule fois), tronçons en double supprimés, 2e serveur Overpass (overpass.kumi.systems) si le premier échoue, message clair (« serveur trop lent », « serveur saturé »), plus de cache vide gardé 14 jours (ancien cache ignoré).

## Horaires : pas encore

OpenStreetMap n’a pas d’horaires. Les horaires officiels de la CTS (GTFS) et le temps réel (SIRI-lite, prochains passages) sont publiés en open data ; le temps réel demande un jeton gratuit à demander à la CTS (open-data@cts-strasbourg.fr). À faire avec ce jeton.

## Tests

`tests/v828.cjs` : délai de 60 s bien transmis, nouvelle réponse (aller/retour regroupés, voies communes une fois, noms des arrêts), 2e serveur quand le 1er tombe, requête allégée, message clair.
