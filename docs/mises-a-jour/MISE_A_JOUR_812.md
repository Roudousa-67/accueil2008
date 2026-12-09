# Mise à jour 8.12

Demande : « Les raccourcis en bas, remets les mêmes et fais-les comme avant, la barre un peu plus petite pour que ça s'affiche en grand. »

Cause : en 8.11, `raccourcis811.js` redessinait toute la rangée de raccourcis et sautait la « barre compacte » (7.20, icônes 42 px) et le bouton ✎ (7.54). La rangée devenait plus haute, la grille de l'accueil dépassait l'écran (630 px pour 572) et Waze était plus petit.
- Avec 6 raccourcis ou moins : c'est de nouveau exactement l'affichage d'avant (même code).
- Au-delà de 6 (2e page) : même réduction compacte et même bouton ✎, points de page plus fins.
- Les raccourcis eux-mêmes n'ont jamais été modifiés (Radio, Réglages, Musique, CarPlay / AA, Ma voiture).
- Test : `tests/v811.cjs` (rendu d'avant, compacte au-delà de 6).
