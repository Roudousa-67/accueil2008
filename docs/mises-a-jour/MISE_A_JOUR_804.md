# Mise à jour 8.04

Demande : « ranger les paramètres correctement… je trouve rien du tout, et mettre une barre de recherche ».
- `settings796.js` : 16 rubriques (Écran d'accueil, Apparence, Luminosité et nuit, Widget route, Musique / GPS et Waze, Vitesse et zones de danger, Alertes de la route, Panneaux, Assistant vocal / Ma voiture, Entretien, Trajets, Carburant et tickets, Météo / Système, Aide et dépannage) + le profil.
- Une rubrique de plusieurs pages affiche d'abord la liste de ses pages, avec ses premiers réglages en dessous du nom ; « ‹ Rubrique » pour revenir. Avant, toutes les pages s'empilaient dans un seul long défilement.
- « Vue voiture et route » (36 réglages) coupée en 5 pages ; un réglage non classé reste dans « Vue et taille » (aucun ne peut disparaître).
- Recherche : chaque réglage (titre, explication, rubrique) est indexé ; résultats « Pages » puis « Réglages » ; un appui ouvre la page sur le réglage, qui clignote. Bouton ✕ pour effacer.
- Les liens d'autres écrans (`openSet`) ouvrent toujours directement la page.

Vérifié : `npm test --prefix tests` (dont `tests/v804.cjs`) et captures dans Chromium (liste, page, retour, recherche « vitesse », réglage trouvé qui clignote).
Non vérifié sur l'autoradio.
