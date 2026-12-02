# Mise à jour 7.97

`settings796.js` : réglages regroupés, 25 lignes au lieu de 47.
- Une ligne peut réunir plusieurs pages, affichées l'une sous l'autre avec un petit titre : Ma voiture (apprentissage, CAN, alertes du véhicule, tension batterie), Zones de danger et alertes, Écran, heure et luminosité, Écran d'accueil, Musique, GPS et Waze, Panneaux (par-dessus l'écran / dans le décor), Trajets et péages, Entretien, Météo, Sauvegarde et stockage, Diagnostic, À propos et aide.
- Doublons retirés : « Alerte vitesse au-delà de la limite » dans Véhicule › Alertes (même réglage que la Marge de l'Alerte de vitesse) ; « Changer de profil » dans Barre du haut (texte sans réglage).
- Les 47 pages restent accessibles (recherche, liens internes `openSet`). Une rubrique introuvable (`setCat = -1`) ne fige plus la page : retour à la première.

`maj797.js` : fenêtre « Mise à jour disponible ».
- Cause du blocage : après « Télécharger », `files721.js` cherchait une rubrique « Mises à jour » qui n'existe plus à cet endroit, d'où `setCat = -1` et une erreur à chaque rendu ; même « Plus tard » plantait.
- Maintenant : la page des mises à jour est retrouvée où qu'elle soit, bouton ✕, fermeture en touchant le fond, fenêtre toujours fermée après « Télécharger », et pas de nouvelle fenêtre pendant un téléchargement en cours ou prêt à installer.

Vérifié : `npm test --prefix tests` (dont `tests/v797.cjs`), scénario du blocage rejoué dans le navigateur avant / après.
Limite : la correction n'agit qu'à partir de la 7.97. La mise à jour depuis la 7.94 ou la 7.96 passe encore par l'ancien code de la fenêtre.
