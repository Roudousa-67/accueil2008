# Mise à jour 8.29

Demandes : « Tram et bus ça ne fonctionne toujours pas » (photo : « Unexpected token '<', "<?xml vers"… is not valid JSON ») ; enlever la rangée de boutons dans Applis ; TV : masqués qui disparaissent tout de suite, grand écran avec le programme dessous, chaînes en liste à la place des catégories avec un switch.

## Tram et bus à Strasbourg

- **Ce qui clochait (sûr)** : le serveur de secours ajouté en 8.28 (overpass.kumi.systems) répond « 200 OK » avec une page d’erreur XML (`runtime error: open64 … osm3s_osm_base`) au lieu de JSON → l’erreur de la photo. Le serveur principal (overpass-api.de) limite aussi les appels (probable sur le poste : d’autres écrans de l’appli l’utilisent).
- **Correctif** : à Strasbourg et autour (zone 48,40–48,75 N, 7,50–7,92 E), l’appli n’appelle plus aucun serveur. Les données **officielles CTS** (GTFS, fichier `google_transit.zip`, via transport.data.gouv.fr, **Licence Ouverte v2.0**) sont converties en `sources_assets/cts829.js` (822 Ko, 119 Ko compressé) par `outils/cts_gtfs829.py` : 47 lignes, 1 354 arrêts, 53 768 courses, horaires prévus du 10/12/2026 au 08/06/2027.
- `tram829.js` : lignes, arrêts les plus proches, prochains passages (services du jour + courses de la veille après minuit). `lignes821.js` : arrêts cliquables sur la carte, tableau des prochains passages, « Arrêts près de toi » quand aucune ligne n’est choisie. Ailleurs qu’à Strasbourg : OpenStreetMap comme avant (kumi retiré).
- **Pas le temps réel** : le temps réel CTS (SIRI-lite) demande un jeton à demander à open-data@cts-strasbourg.fr. Pour mettre les horaires à jour : relancer `outils/cts_gtfs829.py` sur le nouveau zip.

## Applis

- La rangée de boutons (« Toutes », « Papiers de la voiture »…) est enlevée : il ne reste que les icônes. Retoucher « Applis » ou la touche retour ramène aux icônes.

## TV

- En Direct : bouton **🗂 Catégories / 📺 Chaînes** en haut de la colonne de gauche (Chaînes par défaut) ; en mode Chaînes, liste avec logo, nom et émission en cours, choix de catégorie en menu ; la chaîne touchée passe en **grand écran à droite, programme TV dessous**.
- Masquer : ce qui est masqué disparaît tout de suite (plus de « Afficher masqués » dans la liste). Nouvelle page **🚫 Masqués** (barre du haut et mode Organiser) : chaque catégorie en Visible/Masquée d’une touche, chaînes masquées à remettre.

## Tests

`tests/v829.cjs` : zone CTS, 47 lignes, arrêts proches d’Homme de Fer, prochains passages un lundi à 8 h, aucun appel Overpass à Strasbourg ; Applis sans rangée et retour aux icônes ; TV : liste de chaînes, switch, page Masqués, grand écran unique avec programme.
