# Mise à jour 8.09

Demande : « enlève tous les doubles qui ne servent à rien, sans toucher aux fonctionnalités qui sont déjà utiles » (planche de tri, tout sauf le n° 18).
Fichier : `sources_assets/menage809.js` (+ petites retouches dans `home5.js`, `app.js`, `secours753.js`, `tour760.js`, `nouveau805.js`).

- 1. Raccourcis du bas : Radio, Réglages et Musique retirés (déjà dans la barre de gauche ; la roue en haut à droite reste). Migration unique `menage809`.
- 2. Accueil : plus de page « toutes les applis » (bouton Applis de la barre, avec la recherche).
- 3. Accueil page 1 d'origine : tuiles vitesse et météo retirées (déjà dans la vue route), la musique prend la largeur. Accueil modifié à la main : seules ces tuiles partent, s'il y a une vue route sur la page.
- 4. Grande horloge retirée (heure en haut à droite) ; le dernier parcours prend sa place.
- 5. Trajets : les 5 chiffres restent dans Stats seulement.
- 6. Pleins, Tickets, Stations : la barre des trajets garde Période et Conducteur (ils filtrent aussi les pleins) ; un seul bouton Réglages.
- 7. Tickets : bouton dans Pleins au lieu d'un onglet.
- 8. Entretien › Bilan (km par mois) devient Trajets › Mois ; Trajets › Bilan devient « Budget ». Le bilan automatique du 1er du mois ouvre Trajets › Mois.
- 9 et 10. Jeux : carte Éco-conduite retirée (Trajets › Éco), rangée de boutons remplacée par « ‹ Tous les jeux » dans un jeu.
- 11. Mises à jour : un seul bouton « Vérifier maintenant ».
- 12. Une seule page Panneaux : les durées du petit panneau station et des grandes villes sont rangées sous leur panneau.
- 13. Une seule page « Envoyer depuis le téléphone » : ticket, trajet GPX, autre fichier, thème et contacts. Le bouton GPX des Trajets est retiré ; « Envoyer un ticket par QR » reste dans Tickets.
- 14. « Rechercher l'affichage » retiré (écran noir de Waze réglé en 7.66).
- 15. « Fonctions à tester » retiré ; « Tout couper / Tout remettre » passe dans Aide et visites guidées. Le secours automatique (3 relances) reste.
- 16. « Test usine » retiré des applis de l'autoradio.
- 17. Moteur gardé : après le choix du moteur, c'est une vraie page (huile, courroie, bougies, historique), pas une seule question.
- En plus : le micro de l'assistant n'apparaît plus sur la petite vue route (il tombait sous l'encadré « à découvrir »).
- Test : `tests/v809.cjs`.
