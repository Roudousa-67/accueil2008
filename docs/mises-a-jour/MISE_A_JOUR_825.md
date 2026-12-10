# Mise à jour 8.25

Demandes : « la radio de l’appli dans le lecteur de base, et la contrôler avec les commandes au volant » ; « pour l’IPTV, un autre clavier (je ne trouve pas les / et les .) ou un QR pour le faire depuis mon téléphone — prends les deux ».

## Radio dans le lecteur de l’accueil (`sources_assets/radio825.js`)

- Quand une radio de l’appli joue, la carte Musique de l’accueil l’affiche (📻 Radio, nom, titre en cours si connu, logo).
- ⏮ ⏭ : radio favorite précédente / suivante (sinon dernières écoutées, sinon Radio France). ⏯ : pause / reprise.
- Si Android dit « plus de musique », la radio garde la carte ; si une autre appli (Spotify…) se met à jouer, la radio s’arrête et la carte passe à l’autre appli.
- Touches multimédia (suivant, précédent, lecture/pause, stop) : gérées quand elles arrivent à l’appli. **Commandes au volant** : marchent seulement si le poste envoie ces touches à l’appli affichée (à essayer). Sinon il faudrait une « session média » Android dans le module natif : pas fait, le module natif n’est pas touché sans accord.
- Réglage d’essai : « Radio dans le lecteur de l’accueil ».

## IPTV : clavier de l’appli (`sources_assets/tvclavier825.js`)

- Sur les champs du formulaire (serveur, identifiant, mot de passe, lien, EPG, nom) et la recherche : clavier de l’appli en bas de l’écran, avec une rangée `http://  https://  .  /  :  .com  .net  :8080  :80  @  -  _`, chiffres, AZERTY, ⇧, symboles (#+=), ◀ ▶, Tout effacer, OK. Le texte tapé s’affiche en grand au-dessus (mot de passe masqué).
- « Clavier Android » pour revenir au clavier du poste (bouton ⌨ dans le formulaire pour rechoisir).

## IPTV : remplir depuis le téléphone (`docs/iptv.html`)

- Bouton « 📱 Remplir avec mon téléphone » : QR valable 15 min. Le téléphone ouvre une page, on tape ou colle (le lien complet `get.php?username=…&password=…` est reconnu), « Envoyer à l’autoradio » : le formulaire se remplit, il reste « Enregistrer ».
- Chiffrement AES-GCM sur le téléphone avec une clé contenue seulement dans le QR (partie après #, jamais envoyée) ; la boîte aux lettres ntfy.sh ne voit que du texte illisible.

## Tests

`tests/v825.cjs` : radio dans la carte Musique, ⏮ ⏭ ⏯, touche MediaTrackNext, Android sans musique, autre appli qui joue, clavier (http:// . : / ⌫), plus de clavier Android sur ces champs, lien du QR, déchiffrement d’un message chiffré comme le téléphone, formulaire rempli.
