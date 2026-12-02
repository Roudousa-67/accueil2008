# Mise à jour 7.96

Reprend la 7.95 (jamais publiée : panneau de limitation seulement au-dessus de la limite, limitations sans internet).

`view3d793.js` : le widget route en Mapbox 3D ou 3D OpenStreetMap ne clignote plus.
- Cause : pour savoir si l'autoradio gère WebGL, chaque appel créait un nouveau contexte WebGL jamais libéré, toutes les secondes et à chaque rendu (20 en 10 s mesurés). Android en garde environ 16 et supprime le plus ancien : celui de la carte. Résultat filmé : cadre bleu vide, puis blanc, puis carte, en boucle.
- Correction : test fait une seule fois, contexte de test libéré aussitôt (0 contexte créé en 10 s). Si la carte perd quand même son contexte (`webglcontextlost`), le décor dessiné revient et la carte est recréée, au lieu d'un cadre vide.

`settings796.js` : réglages rangés comme sur l'iPad.
- À gauche : ton profil en haut, puis 9 groupes de lignes avec une icône de couleur, sans sous-menus : connexion à la voiture, alertes et sons, affichage et accueil, widgets, navigation, voiture et trajets, météo, système, infos.
- À droite : la page choisie, titre centré. Les pages elles-mêmes ne changent pas.
- Les 47 pages ont chacune leur ligne ; une page ajoutée plus tard sans place prévue va dans un dernier groupe, elle ne peut pas disparaître.

Vérifié : `npm test --prefix tests` (dont `tests/v796.cjs`, qui échoue avec l'ancien `view3d793.js`) et captures de l'accueil et des réglages sans erreur JavaScript.
Non vérifié sur l'autoradio : le comportement de Mapbox sur le vrai WebView pendant un long trajet.
