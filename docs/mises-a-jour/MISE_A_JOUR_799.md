# Mise à jour 7.99

Choix faits par oui / non (questions 1, 2, 4, 9, 10, 11, 12).

`view3d793.js` : sur Mapbox et la 3D OpenStreetMap, la voiture restait sur la voie du décor dessiné (à droite, en bas) avec une taille fixe. Elle est maintenant au centre, vue de derrière, taille Petite / Moyenne (défaut) / Grande ; la carte se décale pour que la position GPS soit sous ses roues. Caméra un peu plus horizontale (69-70°) pour voir le ciel.

`ciel799.js` : derrière la carte OpenStreetMap, ciel selon la hauteur réelle du soleil (jour, aube, soir, nuit étoilée), soleil et lune (avec sa phase) à leur vraie place selon la direction de la voiture. Devant la carte (OSM et Mapbox) : pluie, bruine, neige, brouillard, orage avec éclairs et vent, d'après le code météo et le vent d'open-meteo. Une image par seconde quand il ne tombe rien.

`resume799.js` : résumé après 45 s d'arrêt (au moins 1 km), ou dès la coupure du contact si le boîtier envoie `ign`. Distance, durée, conso, coût, éco-conduite avec ses raisons ; se ferme si on repart. Réglable dans Trajets et carburant. (Pas de signal de contact garanti, et le Stop & Start coupe le moteur aux feux : d'où les 45 s.)

`musique799.js` : la dernière musique écoutée est retenue ; au démarrage, touche lecture, sinon ouverture de l'appli de musique, lecture, retour à l'accueil. Réglable dans Mon accueil › Widget musique.

`signaux799.js` : Ma voiture › Données CAN › « État de mes signaux » : 16 signaux, vert avec la valeur s'ils arrivent, gris sinon, mis à jour chaque seconde.

Démarrage (question 10) : mesuré à environ 0,5-0,6 s pour le premier rendu et 2 s pour le chargement complet, processeur ralenti 4 fois. Pas de changement : la valeur réelle est dans Système › Rapport de diagnostic.

Vérifié : `npm test --prefix tests` (dont `tests/v799.cjs`), GIF de la carte simulée (le moteur MapLibre et le code réels, sans tuiles OpenStreetMap ni clé Mapbox dans l'environnement de test).
Non vérifié sur l'autoradio : Mapbox réel, reprise de la musique selon l'appli, signal de contact.
