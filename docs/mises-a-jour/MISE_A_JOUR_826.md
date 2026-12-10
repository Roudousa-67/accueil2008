# Mise à jour 8.26

Demandes : « les activités dans une carte, avec ma position, et une recherche selon ce que je vais faire » ; « aux jeux, quand quelqu’un se connecte par le QR, je vois son prénom » ; « même si je roule, le passager à côté peut régler l’écran et faire jouer tout le monde » ; « prendre exactement la base de données de Tracé (Tram Bus) ».

## Activités sur la carte (`sources_assets/activites826.js`)

- Nouvelle appli dans Applis : **Activités sur la carte**. Carte avec ta position (point bleu) et les lieux en icônes ; liste à droite avec distance, ouvert / fermé (horaires OpenStreetMap) et bouton **Waze**.
- Case « Que veux-tu faire ? » : manger, boire un verre, visiter, se balader, points de vue, enfants, nager, sport, sortir (cinéma, bowling…), dormir (hôtel, camping), courses, toilettes, distributeur, carburant, recharge, parking, pharmacie, pique-nique, marché, vente à la ferme. Plusieurs mots possibles ; un mot inconnu = recherche par nom dans 15 km.
- Boutons rapides pour les plus courants. Toucher un lieu le met en avant sur la carte.
- « Autour de moi » gagne un bouton « 🗺 Voir sur la carte, avec ma position ».
- Données OpenStreetMap (Overpass), sans clé, sans compte.

## Jeux : qui est connecté (`sources_assets/jeux826.js`)

- Quand un passager scanne le QR et touche « Jouer », l’autoradio affiche « 📱 Léa a rejoint les jeux » (une fois par 6 h et par prénom).
- Bandeau « 📱 Connectés » en haut de l’onglet Jeux (actifs dans les 30 dernières minutes).

## Jeux : l’écran piloté depuis le téléphone (`sources_assets/jeux826.js`, `docs/jeux.html`)

- Nouvel onglet **🖥 Écran** sur la page téléphone. La voiture lui envoie le jeu affiché, son texte (question…) et ses boutons ; le passager touche un bouton sur son téléphone, l’autoradio fait comme si on avait touché l’écran.
- « Afficher les jeux sur l’autoradio » : ouvre l’onglet Jeux depuis le téléphone.
- Liste blanche : seulement les boutons des jeux. Jamais l’effacement des scores, jamais le cadre Waze ni le reste de l’appli. Chaque appui n’est fait qu’une fois.
- **En roulant** : les jeux autorisés en roulant (quiz musique, culture générale, petit bac, jeux à deux…) se jouent normalement depuis le téléphone. Les jeux qui se jouent au doigt restent « À l’arrêt seulement » à l’écran : le téléphone peut changer de jeu mais pas jouer en douce à un jeu en pause.
- Délai : 2 à 6 s entre l’appui et l’écran (boîte aux lettres ntfy.sh, comme les autres fonctions téléphone).

## Tram et bus / Tracé : pas fait

- Copier la base de données d’une autre appli : refusé (données d’un tiers, conditions d’utilisation). La solution propre : les horaires officiels ouverts (GTFS) du réseau, publiés en open data sur transport.data.gouv.fr. À faire dans une prochaine version, une fois le réseau précisé.

## Tests

`tests/v826.cjs` : mots → catégories, requête Overpass autour de la position, tri (ouvert et proche d’abord), page carte + liste + Waze, bouton depuis Autour de moi ; prénom à la connexion (une seule fois), bandeau, écran envoyé au téléphone, liste blanche (pas d’effacement, pas de Waze), appui du téléphone exécuté, doublon ignoré, en roulant : culture générale jouable, drapeaux en pause, changement de jeu possible, « afficher les jeux » depuis le téléphone.
