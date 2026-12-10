# Mise à jour 8.20

Demande : coder les 103 idées choisies dans le catalogue (52 … 551).

## Applis (`outils820.js`, `applis818.js`)
- **Autour de moi** (Overpass / OpenStreetMap, horaires lus par `OH820`) : 96 aires et leurs services, 97 manger à la prochaine sortie, 482 manger tard le soir, 278 commerces ouverts, 473 pharmacies, 279 pique-nique, 280 aires de jeux, 281 eau potable, 282 déchetteries, 283 poste et points relais, 285 baignade (+ lien qualité de l’eau du ministère), 288 marchés, 291 piscines, 293 vente à la ferme, 475 parkings relais, 481 vélos et trottinettes, 183 « Mes lieux » avec « ouvert maintenant ? ».
- 52 dossier de revente (PDF texte + page avec photos), 197 notice de la 2008 (PDF, recherche), 414 lecteur de documents, 198 liste de courses (rappel à 400 m du supermarché), 425 notes synchronisées avec le téléphone (`docs/notes.html`), 248 garanties (cloche 30 jours avant), 406 prochains trains (clé API SNCF gratuite), 424 suivi d’un vol (adsb.lol), 405 webcams (+ Windy avec clé), 286 sorties du week-end (OpenAgenda), 408 test de débit 4G, 464 schéma de la voiture.

## Télévision (`iptv820.js`) — lecteur IPTV (402) ajouté car 397, 403, 505, 523 et 551 en ont besoin
- Liste M3U ou compte Xtream, favoris, lecteur HLS (hls.js 1.5.20).
- **Image coupée dès que la voiture roule** (voile noir, le son reste) : article R412-6-2 du Code de la route.
- 403 programme TV (XMLTV, favoris seulement), 397 widget « Ce soir à la télé », 505 espace dessins animés, 523 qualité automatique, 551 format de l’image.

## Radio (`radio820.js`)
- 294 titre en cours (Radio France, clé API gratuite), 295 radio de la région, 416 radios du monde sur une carte, 488 glisser pour changer de radio, 490 radio trafic sur autoroute, 491 partager une radio par QR, 493 volume mémorisé par radio (réglé à la main, pas de mesure automatique du niveau), 494 radios qui ressemblent, 512 le passager choisit la radio sur son téléphone, 538 taille des logos, 550 logo dans la barre du bas.

## Jeux (`jeux820.js`, `jeux820-data.js`, `docs/jeux.html`)
- Sous-page « 🧩 Plus de jeux » : 105 ardoise à dessin, 308 petit bac, 309 qui suis-je, 310 ni oui ni non, 311 devinettes et blagues, 315 histoires du soir (via Livres audio), 316 sudoku et mots mêlés, 318 questions pour discuter, 319 défi silence, 320 quiz des drapeaux, 321 tirage au sort, 322 chasse au trésor, 415 jeux de cartes (bataille, solitaire, belote), 498 tables de multiplication, 499 quiz de géographie, 500 2048, 501 serpent, 502 mots croisés, 504 quiz musique, 506 le prix juste, 508 7 différences, 510 échecs, 513 mimes, 515 culture générale.
- Sur les téléphones (onglet « À deux ») : 317 puissance 4 et dames, 324 pierre-feuille-ciseaux, 503 bataille navale ; tableau des victoires sur l’autoradio.

## Trajets (`trajets820.js`)
- 58 objectifs du mois (cloche à 80 %), 59 records, 63 couper / recoller, 217 communes traversées, 218 pays visités, 435 départements visités (carte), 219 profil d’altitude (Open-Meteo, pas IGN), 222 quel chemin est le plus rapide, 226 calendrier, 434 villes les plus visitées, 441 comparer deux mois.

## Réglages (`reglages820.js`, `transfer738.js`)
- 108 journal des réglages, 123 durée des messages, 136 appui long sur la météo = radar de pluie (RainViewer), 141 contenu de la cloche, 332 historique de la cloche, 159 contour néon, 175 heure colorée, 327 verrou des réglages, 349 durée du QR (15/30/60 min), 359 taille du texte 90-130 %, 369 aperçu avant/après d’un thème, 371 voile de nuit, 518 remise à zéro par partie (sauvegarde avant), 542 cacher un onglet.
- 537 photo du profil : existait déjà depuis la 7.60 (Réglages › Système › Profils), rien de nouveau.

## Accueil (`accueil820.js`)
- 181 jours fériés et ponts (Alsace-Moselle), 185 neige en station, 186 image du jour, 188 score de ton équipe (TheSportsDB), 396 prochain train.

Vérifié : `npm test --prefix tests` (nouveau `tests/v820.cjs` : chargement, chaque jeu, chaque appli, couper/recoller, jours fériés, M3U, réglages, widgets).
Non vérifié en vrai : les services Internet (Overpass, Radio France, SNCF, adsb.lol, Windy, OpenAgenda, Cloudflare, RainViewer, Open-Meteo, Wikipédia, TheSportsDB, geo.api.gouv.fr) ne sont pas joignables depuis la machine de test : à confirmer sur l’autoradio. Le module Android (dex) n’est pas touché.
