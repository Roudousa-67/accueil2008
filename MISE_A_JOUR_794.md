# Mise à jour 7.94

`view3d793.js` : troisième choix « Mapbox 3D » pour la vue du widget route (`view3d793` = `decor` / `3d` / `mapbox`).
- Mapbox GL JS 3.35.3 embarqué (`lib/mapbox-gl.js`, `lib/mapbox-gl.css`, licence Mapbox dans `lib/mapbox-gl-LICENSE.txt`), chargé seulement quand Mapbox 3D est choisi.
- Style « Mapbox Standard » : objets 3D (bâtiments, monuments modélisés, arbres), noms des lieux ; éclairage `lightPreset` selon l'heure réelle (aube 5 h–8 h 30, jour, soir 17 h–21 h, nuit selon le soleil), mis à jour en roulant.
- Bouchons en direct : source `mapbox://mapbox.mapbox-traffic-v1`, couche `traffic` colorée selon `congestion` (fluide vert, modéré orange, chargé rouge, bloqué rouge foncé), décalée par sens de circulation.
- Clé publique Mapbox (pk.) du propriétaire : jamais dans le dépôt (protection GitHub). Elle est dans le secret du dépôt `MAPBOX_TOKEN` et écrite dans `sources_assets/mbxkey794.js` (vide dans le dépôt) au moment de construire l'APK : rien à saisir sur l'autoradio. Elle reste lisible dans l'APK public : surveiller l'usage sur le compte Mapbox et la remplacer en cas d'abus (`mapboxKey794` dans le stockage permet aussi de la changer).
- Secours : clé refusée, réseau, plus de 20 s sans chargement ou pas de WebGL 2 → 3D OpenStreetMap (nouvel essai Mapbox après 10 min) ; si elle échoue aussi → vue habituelle.
- Qui avait choisi « 3D » en 7.93 passe une fois en « Mapbox 3D ».
Non vérifié sur l'autoradio (Mapbox bloqué dans l'environnement de test) : rendu réel, WebGL 2 sur le K706, fluidité, consommation 4G et nombre de chargements Mapbox.

Publication : l'APK 7.94 a été construit, signé et publié, mais l'étape « Annoncer » a échoué (`git pull --rebase` refusé : `mbxkey794.js` modifié par la construction). `version.json` a été mis à jour à la main avec l'empreinte de l'APK publié (vérifiée : téléchargé depuis la release, clé Mapbox bien présente dans `assets/mbxkey794.js`). À la prochaine version : remettre `sources_assets/mbxkey794.js` (`git checkout -- sources_assets/mbxkey794.js`) juste après la construction dans `publier779.yml`.
