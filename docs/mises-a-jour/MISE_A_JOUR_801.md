# Mise à jour 8.01

`resume799.js` : le résumé du trajet s'ouvrait après 45 s d'arrêt, donc aux feux rouges et dans les bouchons (photo envoyée). Il ne vient plus qu'à la fin :
- dès que le contact est coupé, si le boîtier CAN l'envoie (`car.ign` passe de 1 à 0) ;
- sinon au démarrage suivant, sous le titre « Ton dernier trajet » : le résumé est gardé en mémoire toutes les 15 s pendant le trajet, et montré une seule fois si ce trajet est bien terminé (pas pour un simple redémarrage de l'appli en route).

Vérifié : `npm test --prefix tests` (tests 7.99 mis à jour : rien à un arrêt simple, résumé au contact coupé, « Ton dernier trajet » au démarrage, pas de doublon).
