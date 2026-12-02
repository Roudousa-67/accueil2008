# Mise à jour 7.95

`speed795.js` : panneau de limitation seulement quand on dépasse (`limitShow795` = `over` par défaut, ou `always`).
- Vitesse respectée ou limite inconnue : panneau caché, compteur blanc.
- Au-dessus de la limite + marge d'Alerte de vitesse (`tol`, 3 km/h par défaut) : compteur rouge qui clignote, panneau de la limitation affiché (il clignote aussi) avec la vitesse à reprendre. Sortie de l'alerte 1 km/h sous le seuil (pas de clignotement autour de la limite).
- Réglage : GPS et navigation › Alerte de vitesse › « Panneau de limitation » (Seulement si je dépasse / Toujours).
- La limite reste celle de la 7.67 (OpenStreetMap + TomTom, avec internet) : sans limite connue, rien ne s'affiche.

`publier779.yml` : après la construction, `sources_assets/mbxkey794.js` est remis à son état du dépôt, pour que l'étape « Annoncer » ne bloque plus (échec de la 7.94).
