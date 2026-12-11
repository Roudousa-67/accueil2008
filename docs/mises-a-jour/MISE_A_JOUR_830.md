# Mise à jour 8.30

Demandes : regrouper les onglets en mini-applis (rangement validé sur la maquette), carte des stations toujours visible, TV en appli dans l'appli et personnalisable au maximum, toucher l'image pour le plein écran, petit écran déplaçable sur l'accueil, appuis qui répondent à chaque fois et vite, puis vérification complète du code.

## Rangement : 5 onglets + mini-applis

- Onglets en haut : **Accueil, Route, Voiture, Loisirs, Outils** (+ la loupe à la fin). Chaque onglet = grille de grandes tuiles.
- Route : Stations, Autour de moi, Tram et bus, Voyages. Voiture : Entretien, Trajets, Pleins, Papiers, Notice, Schéma. Loisirs : Télé, Radio, Livres, Jeux, Webcams, Sorties. Outils : Notes, Courses, Wi-Fi, Débit, Trains, Vols (+ applis ajoutées).
- Chaque mini-appli a la même barre : **‹ retour au groupe**, son nom, ses sous-onglets. La touche retour du poste ramène aux tuiles du groupe.
- Module : `sources_assets/nav830.js`.

## Appuis fiables (cause trouvée)

- **Sûr (prouvé en test)** : l'ancien code comparait l'élément sous le doigt au lâcher avec celui de l'appui. Si l'écran se redessinait entre les deux (heure, musique, GPS), l'élément n'était plus le même → appui perdu. Maintenant l'action retenue à l'appui part au lâcher même si l'écran a été redessiné.
- Le bouton s'enfonce et s'éclaire dès l'appui ; tolérance de glissement un peu plus large.
- Sur l'accueil, l'appui long qui passe en mode édition démarre après 0,95 s sur un bouton (au lieu de 0,52 s) : un appui un peu long n'ouvre plus le mode édition par erreur.

## Stations

- En roulant : carte à gauche, 3 stations conseillées à droite. À l'arrêt : carte et liste visibles sans faire défiler, filtres au-dessus.

## Télé

- **⚙ Personnaliser** : catégories Visible/Masquée, ordre des catégories ▲▼, ordre des chaînes (⤒ ▲ ▼), retirer une chaîne (et la remettre), retour à l'ordre d'origine.
- Toucher l'image → plein écran (barre de gauche et heure gardées) ; commandes 4 s : Quitter, Petit écran, chaîne ‹ ›, Arrêter. Touche retour = quitter le plein écran.
- **🗗 Petit écran** : sur l'accueil, se glisse sans changer de page ni passer en mode édition ; le toucher le remet en grand. Image toujours coupée en roulant (son seul).

## Corrections

- Cartes Tram et Autour de moi : erreurs `_leaflet_pos` (animation de zoom en cours quand la carte était refaite) supprimées.

## Vérification

- Audit Playwright : 34 écrans, 341 boutons touchés, 0 erreur. `tests/v830.cjs` + suite complète.
