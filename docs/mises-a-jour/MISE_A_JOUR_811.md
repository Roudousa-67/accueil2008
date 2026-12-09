# Mise à jour 8.11

Demande : « Ajoute-moi tout ça. Dès que je mets les raccourcis du côté caché, est-ce que l'écran peut s'adapter automatiquement ? Waze ne s'adapte pas et reste à l'écran de base. »

Nouveau fichier `sources_assets/raccourcis811.js` (chargé après `menage809.js`) :
- **Waze suit la barre** : quand la barre de gauche se plie ou s'ouvre (flèche ou glissé), le nouveau cadre est renvoyé au GPS à 0,35 s, 1,1 s et 2,4 s ; en plus, toutes les 1,2 s, si le cadre a changé de place et reste stable, il est recalé. Redimensionnement natif s'il existe, sinon réouverture dans le cadre. Trace dans le journal « cadre ». Ne fait rien si le GPS n'a pas été ouvert dans le cadre.
- **Raccourcis action** : `c:<tél>` appeler un contact favori, `p:<action>` ouvrir une page (Stations, Pleins, Stats, Mois, Budget, Moteur, Jeux…), `x:nuit` mode nuit/jour, `x:cherche` recherche. Jusqu'à 12 raccourcis, 6 par page, points et flèche pour changer de page.
- **Appui long** sur un raccourci : ouvrir dans le cadre GPS, plein écran, déplacer à gauche/droite, remplacer par…, modifier tous, retirer.
- **Recherche unique** (loupe à côté de la roue) : applis, pages de l'appli, réglages, contacts favoris.
- **Bord gauche** : glisser le doigt depuis le bord gauche ouvre la barre. **Revenir à …** : bouton en haut vers la dernière appli ouverte depuis l'accueil (12 h max).
- Test : `tests/v811.cjs`.
