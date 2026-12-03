# Mise à jour 8.02

`v740.js` : le masque Waze (écran noir de l'appli compagnon « Accueil 2008 Masque ») ne servait qu'aux pages de l'appli (Réglages, Trajets, Entretien, Jeux, menus). En ouvrant une autre appli, la fenêtre de Waze restait par-dessus.
- `launch745` (toutes les ouvertures d'applis : barre, tiroir, accueil, applis de la voiture) demande d'abord l'écran noir, puis ouvre l'appli 0,9 s après (la compagnon remet l'accueil devant au bout de 0,75 s).
- Pas de masque pour Waze et les autres GPS, ni si Waze n'est pas dans son cadre, ni si le réglage « Cacher Waze hors de l'accueil » est coupé ; appli introuvable : message habituel.
- Waze revient dans son cadre au retour sur l'accueil, jamais tant que l'accueil n'est pas à l'écran ni dans les 2,5 s qui suivent l'ouverture d'une autre appli.
- Code du masque regroupé dans `doHide783` (même séquence qu'avant pour les pages).

Vérifié : `npm test --prefix tests` (dont `tests/v802.cjs`) et simulation dans le navigateur (Radio : noir puis ouverture 0,9 s après ; Waze : pas de masque ; retour : Waze remis ; page Réglages : noir).
Non vérifié sur l'autoradio : le rendu réel avec l'appli compagnon. Elle doit être installée (Réglages › GPS et navigation › Cacher Waze hors de l'accueil).
