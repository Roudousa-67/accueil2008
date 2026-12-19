# Paquet 8.48 — Page Voiture : deux tuiles enlevées

Préparé le 19/12/2026. **Pas poussé, pas publié, pas en ligne.**
Rien n'est envoyé sur GitHub tant que Roudousa ne dit pas de publier.

Demande Roudousa, sur la capture de l'onglet Voiture :
« 1. Enlève ça — 2. Ça aussi enlève ».

- Point 1 : tuile **📘 Notice de la 2008** (Le manuel en PDF) — enlevée.
- Point 2 : tuile **🚗 Schéma de la voiture** (Historique par partie) — enlevée.

## Ce qui change

- `sources_assets/nav830.js` : copie exacte de l'aperçu. Les deux tuiles
  sont filtrées de la page Voiture seulement (`sansTuileVoiture` dans
  `appsOf('car')`). Il reste 🔧 Entretien, 📒 Trajets, ⛽ Pleins et
  🪪 Papiers.
- `sources_assets/v4.js` : `APP_VERSION = '8.48'`, journal 8.48 en
  premier (8.47, 8.46, 8.45 gardés ensuite).
- `distribution/release848.json` : 8.48, sha256 vide avant publication.
- `tests/v848.cjs` : nouveau test ; tests alignés version/journal 8.48.

## Ce qui ne change pas (données gardées)

- Les définitions `notice` et `schema` restent dans la liste des
  mini-applis : fonctions, données (PDF du manuel, historique par
  partie) et accès par la recherche inchangés.
- Aucun doublon créé dans Outils : les deux fonctions restent
  « connues », `extra()` ne les recrée pas.
- Autre solution barre 8.47, Shizuku 8.46, bande et recadrage
  8.44/8.45, thème comme avant, les 100 enlevés : inchangés.
  `index.html` inchangé (nav830.js déjà chargé).

## Publication

Seulement sur ordre explicite de Roudousa (« mets en ligne ») :
pousser le delta 8.48 (nav830.js, v4.js, release848.json, tests)
sur la base 8.47, le workflow générique lit `APP_VERSION` et publie.
