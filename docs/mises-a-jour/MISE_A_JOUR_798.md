# Mise à jour 7.98

`settings796.js` : réglages façon iPad (inspirés de la présentation de Cockpit, sans reprendre son code ni ses images).
- Plein écran : à gauche « ‹ Retour » (écran d'avant), « Accueil », l'heure, le titre « Réglages », la recherche, ta carte de profil, puis 9 rubriques avec icônes : Mon accueil, Style, Jour et nuit · Ma voiture, Conduite et sécurité, GPS et navigation, Trajets et carburant, Météo · Système.
- À droite : grand titre, parties en majuscules grises, réglages rangés dans des cartes arrondies séparées par un trait fin. Couleurs du thème gardées.
- Un lien ou un résultat de recherche ouvre la bonne rubrique et descend jusqu'à la partie demandée. Pendant une recherche, les résultats s'affichent à droite.
- Les 47 pages restent accessibles ; doublons de la 7.97 toujours retirés.

Vérifié : `npm test --prefix tests` (dont `tests/v797.cjs` étendu), captures de quatre rubriques et de la recherche sans erreur, « Retour » ramène à l'onglet d'origine.
