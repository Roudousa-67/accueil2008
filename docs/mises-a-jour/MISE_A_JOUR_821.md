# Mise à jour 8.21

Demandes : « mettre l’IPTV en petit écran dans un coin, et une deuxième chaîne qu’on voit de côté » et « une carte des lignes de tram et bus dans un onglet ».

## Télévision (`sources_assets/iptv820.js`)
- « 🗗 Petite fenêtre » : la chaîne reste dans un coin pendant que tu utilises le reste de l’appli. Boutons ‹ › (chaîne précédente/suivante parmi les favorites), ⇲ (coin), ⤢ (taille : petite, moyenne, grande), ⛶ (revenir en grand), ✕.
- En roulant, la fenêtre devient une barre audio (logo, chaîne, programme, ‹ › ✕) : le son continue, l’image revient à l’arrêt. L’image vidéo n’est jamais affichée en roulant, quel que soit le pays (sécurité du conducteur ; en France, article R412-6-2 du code de la route).
- « ➕ 2e chaîne » : une deuxième chaîne en vignette dans le lecteur, sans le son, en basse qualité ; toucher la vignette échange les deux.

## Applis › Tram et bus (`sources_assets/lignes821.js`)
- Lignes de tram, bus et trolleybus dans un rayon de 3, 8 ou 15 km (OpenStreetMap via Overpass, sans clé), couleurs officielles quand elles sont renseignées, sens de la ligne et liste des arrêts ; mise en cache 14 jours par zone.
- Pas d’horaires en direct. Les clés d’une autre application ne sont pas réutilisées.

## Correctif
- Les cartes ajoutées en 8.20 (radios du monde, départements visités, radar de pluie) attendaient Leaflet sans le charger : elles le chargent maintenant à la demande.

Vérifié : `npm test --prefix tests` (nouveau `tests/v821.cjs`) et vidéo dans Chromium avec deux chaînes de test locales et des lignes simulées.
Non vérifié : Overpass et les flux IPTV réels ne sont pas joignables depuis la machine de test.
