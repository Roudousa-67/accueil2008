# Mise à jour 8.35

Demande (vidéo IMG_2776) : bug du lecteur de l'accueil, titre de la musique absent ; télé en roulant.

## Lecteur de l'accueil (radio)

- **Cause (sûr)** : deux morceaux de code écrivaient chacun leur texte dans la carte Musique : `radio825.js` mettait le style de la radio (« 🇫🇷 hip-hop and rap oldies ») et `radio820.js` le remplaçait toutes les 2 s par « 📻 Radio de l’appli » (et « Radio » / « 📻 Radio » en haut). Résultat : texte qui clignote et se superpose.
- **Correctif** : un seul texte, calculé à un seul endroit (`Radio820.radioSub`) : le titre en cours s'il est connu, sinon le style de la radio.

## Titre du morceau pour toutes les radios

- Avant : seulement Radio France, avec une clé.
- Maintenant, dans l'ordre : API Radio France (si clé) → titre envoyé dans le flux radio (métadonnées ICY, comme un autoradio : l'appli lit seulement le début du flux, puis coupe) → page d'état du serveur Icecast (`status-json.xsl`) ou Shoutcast (`currentsong`).
- Vérifié avec un faux serveur radio local. **Pas vérifié sur les vraies radios** depuis ici (réseau bloqué) : une radio qui n'envoie pas le titre (ou dont le serveur bloque la lecture depuis une appli) garde son style affiché.
- Rafraîchi toutes les 25 s quand un titre est trouvé ; une radio sans titre est réessayée moins souvent (40 s puis 3 min) pour ne pas consommer la 4G.

## Télé en roulant

- Inchangé : image coupée en roulant, son qui continue. Article R412-6-2 du code de la route.

## Tests

`tests/v835.cjs` : lecture ICY, texte unique dans la carte après redessin, plus de « Radio de l’appli ».
