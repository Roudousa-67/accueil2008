# Mise à jour 8.23

Demande : « l’interface IPTV, la faire mieux, qu’elle soit plus compréhensible ».

## Onglet TV (`sources_assets/tv822.js`)

1. **Accueil TV** : trois grandes tuiles Direct / Films / Séries (avec le nombre de chaînes, films, séries), puis Mes favoris, Rechercher, Mes listes IPTV, et une ligne **Reprendre** (films et épisodes commencés).
2. **Barre du haut** : 🏠 Accueil TV, Direct, Films, Séries, Favoris, 🔎, la liste utilisée, ✏️ Organiser, ↻ Actualiser, ⚙.
3. **Ajout d’une liste guidé** en 3 étapes : 1. ce que le fournisseur t’a donné (identifiant + mot de passe, ou un seul lien), 2. les champs avec un titre au-dessus, 3. Tester puis « Enregistrer et voir mes chaînes ». Encadré « Où trouver ces infos ? » (Host/URL → serveur, Username → identifiant, Password → mot de passe).
4. **Lien complet reconnu** : coller `http://serveur:port/get.php?username=…&password=…` dans l’adresse du serveur remplit le serveur, l’identifiant et le mot de passe.
5. **Mode Organiser** : bandeau d’explication + « ✓ Terminé » ; ▲ ▼ et « Masquer / Afficher » écrits pour les catégories ; « ✕ Masquer » / « ↩ Remettre » pour les chaînes ; section « Masqués (à remettre) ».
6. **Lecteur** : « ● EN DIRECT » ou « ▶ EN LECTURE », Épisode suivant / Agrandir / Dans un coin / Arrêter sur une ligne, puis ±10 s, ±30 s, Pause et le temps ; « Image : Entière / Plein écran / Étirée ».
7. Favoris : « Retirer » au lieu de ✕ ; épisodes avec « Épisode N » et « reprendre à … ».

## Inchangé

Image coupée en roulant (son seul). Données des listes, favoris et rangements de la 8.22 gardées.

## Tests

`tests/v823.cjs` : accueil guidé, lien complet reconnu, tuiles de l’accueil TV, mode Organiser, Organiser fermé en quittant, ligne Reprendre. `tests/v822.cjs` adapté (on arrive sur l’accueil TV après l’enregistrement).
