# Mise à jour 8.19

Demande : « ajouter des radios à la main, avec un annuaire facile à chercher » (et les logos des radios).

## Applis › Radios (`sources_assets/applis818.js`)
- Trois onglets : « Mes radios », « Annuaire », « Ajouter une radio ».
- Annuaire (radio-browser.info) : 18 pays d’un appui (France, Maroc, Algérie, Tunisie, Belgique, Suisse, Allemagne, Espagne, Italie, Portugal, Royaume-Uni, États-Unis, Turquie, Sénégal, Côte d’Ivoire, Canada, Pays-Bas, Monde) et 20 genres (Pop, Rap, RnB, Rock, Infos, Arabe, Raï, Chaâbi…), recherche par nom facultative, les plus écoutées d’abord, 60 par 60 avec « Plus de radios ». Trois serveurs de l’annuaire essayés l’un après l’autre.
- Formats gardés : MP3, AAC, AAC+, OGG, Opus en HTTPS. Les flux en http, HLS ou WMA sont écartés (le nombre est affiché) : on peut les ajouter à la main.
- Logo de chaque radio (celui de l’annuaire, en HTTPS) ; à défaut, initiales sur une couleur fixe. Le logo est aussi dans le lecteur.
- Ajouter une radio : nom, lien du flux (http(s), .m3u et .pls lus pour trouver le vrai flux), logo facultatif, boutons « Essayer » et « Ajouter à mes radios ». Un lien en http est accepté mais Android peut refuser de le lire (message affiché).
- Mes radios : favoris (48 au plus) à monter en tête ou retirer, radios écoutées récemment, Radio France.

Vérifié : `npm test --prefix tests` (nouveau `tests/v819.cjs`, annuaire simulé) et captures dans Chromium.
Non vérifié : l’annuaire et les flux ne sont pas joignables depuis la machine de test ; la lecture réelle et les logos sont à confirmer sur l’autoradio.
