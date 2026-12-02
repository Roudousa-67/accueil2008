# Mise à jour 7.95

`speed795.js` : panneau de limitation seulement quand on dépasse (`limitShow795` = `over` par défaut, ou `always`).
- Vitesse respectée ou limite inconnue : panneau caché, compteur blanc.
- Au-dessus de la limite + marge d'Alerte de vitesse (`tol`, 3 km/h par défaut) : compteur rouge qui clignote, panneau de la limitation affiché (il clignote aussi) avec la vitesse à reprendre. Sortie de l'alerte 1 km/h sous le seuil (pas de clignotement autour de la limite).
- Plus de choix « Toujours » ; l'ancien interrupteur « Panneau de limitation » (doublon) est retiré de la page Alerte de vitesse (restent : Son, Choix du son, Rappel, Marge).

`lim795.js` : limitations sans internet. Ordre : limite en direct (OpenStreetMap / TomTom de la 7.67), puis mémoire, puis Alsace préchargée ; route inconnue = pas d'alerte (rien d'inventé).
- **Mémoire** : chaque limite connue est gardée par case d'environ 28 m × 28 m et par sens (8 directions), 40 000 cases au plus (`limMem795`).
- **Alsace préchargée** : zone 47,40–49,10 N × 6,80–8,25 E en 120 zones de 0,15° ; une zone toutes les 8 s quand il y a du réseau (la plus proche d'abord ; 2 min de pause après une erreur) ; routes avec `maxspeed` (aller / retour) d'OpenStreetMap, compressées et gardées dans IndexedDB (`accueil2008-lim795`). Lecture : segment le plus proche à moins de 18 m, dans le bon sens.
- État dans GPS et navigation › Alerte de vitesse › « Limitations sans internet » (zones, Mo, endroits en mémoire).
Non vérifié sur l'autoradio (OpenStreetMap bloqué dans l'environnement de test) : durée réelle du préchargement, taille finale, données 4G.

`publier779.yml` : après la construction, `sources_assets/mbxkey794.js` est remis à son état du dépôt, pour que l'étape « Annoncer » ne bloque plus (échec de la 7.94).
