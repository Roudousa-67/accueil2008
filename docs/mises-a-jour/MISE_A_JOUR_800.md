# Mise à jour 8.00

Choix faits par oui / non (propositions 1, 6, 7, 8).

`phares800.js` : sur la carte 3D (Mapbox et OpenStreetMap), la nuit (soleil sous l'horizon) ou quand le boîtier CAN dit que les feux sont allumés : deux faisceaux partent de l'avant de la voiture et éclairent la route devant (plus longs en pleins phares), nappe de lumière au sol, halos de lampadaires ; feux arrière rouges sur la voiture ; feux stop plus forts quand la vitesse baisse vite (de jour aussi). Désactivable dans Mon accueil › Widget route.

`jeux800-data.js` (copie exacte dans `docs/`) : 34 panneaux dessinés en SVG avec 4 réponses et une explication ; 82 mots du pendu en 4 thèmes (Alsace et alentours, La voiture, Pays d'Europe, Animaux) + « Près d'ici ».

`jeux800.js` : onglet Jeux › Quiz des panneaux (10 questions, record) et Pendu du voyage (la voiture tombe en panne pièce par pièce, 7 erreurs) ; en pause pour le conducteur au-dessus de 10 km/h. Jeux › Sur les téléphones : musique proposée par les passagers, « Jouer » ouvre la recherche dans Spotify ou YouTube Music.

`docs/jeux.html` (page des passagers) : onglets Panneaux, Pendu et Musique ; la proposition de musique passe par la même boîte aux lettres que les scores (`games761.js` la transmet à `jeux800.js`).

Corrigé pendant les tests : la pause en roulant appelait `driving()`, privée à `games761.js` ; elle utilise maintenant `moving()`.

Vérifié : `npm test --prefix tests` (dont `tests/v800.cjs`), page des passagers en taille téléphone avec envoi intercepté, GIF de nuit sur la carte simulée.
Non vérifié sur l'autoradio : ouverture de la recherche Spotify / YouTube Music (`A.openUrl`), feux selon ton boîtier.
