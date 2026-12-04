# Mise à jour 8.06

Demande : revoir le design de toute l'appli, plus moderne, plus esthétique, plus professionnel. Style choisi : « Pro sombre ».
- `design806.js` : thème « Pro Graphite » (id 20) appliqué une fois à tous les profils ; l'ancien thème de chaque profil est gardé (`themeBefore806`) et se remet dans Réglages › Apparence.
- Jetons de design : contour fin, ombre douce, onglet actif en pilule claire, fond graphite en dégradé radial. `card()`, `box()`, `chipBtn()`, `togBtn()` et les onglets du haut les utilisent quand le thème les fournit (les autres thèmes ne changent pas).
- Finitions : chiffres à largeur fixe, appui qui enfonce légèrement le bouton, barre de raccourcis et cadre Waze au même style, liste des Réglages avec une barre rouge au lieu d'un fond rouge plein.
- Lignes clé USB, profil Bluetooth et 4G cachées tant que le module Android ne les fournit pas.

Vérifié : `npm test --prefix tests` (dont `tests/v806.cjs`) et captures dans Chromium (accueil, trajets, bilan, stations, entretien, jeux, réglages, apparence).
Non vérifié sur l'autoradio (lisibilité au soleil, de nuit).
