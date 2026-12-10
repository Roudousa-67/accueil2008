# Mise à jour 8.24

Demandes : « quand il est dans le coin, pouvoir déplacer la fenêtre n’importe où » et « n’oublie pas le programme TV, pour les chaînes à chaque fois ».

## Programme TV (`sources_assets/tv822.js`)

- Sous chaque chaîne de l’onglet TV › Direct : l’heure et le titre de l’émission en cours, une barre d’avancement, puis « Ensuite HH:MM · titre ».
- Dans le lecteur (direct) : « MAINTENANT · début – fin », titre, barre, « encore N min », résumé, puis les émissions suivantes de la soirée.
- La petite fenêtre affiche aussi l’émission en cours sous le nom de la chaîne.
- Source : compte Xtream → guide court du serveur (`get_short_epg`), demandé seulement pour les chaînes affichées (3 à la fois, gardé 20 min, titres en base64 décodés). Liste M3U → guide XMLTV donné dans la liste, ou celui du même serveur si le lien contient `get.php?username=…&password=…` (lu une fois, gardé 3 h). Sans guide : un message dit où ajouter le lien EPG.
- Mis à jour toutes les minutes tant que l’onglet TV est ouvert.

## Petite fenêtre déplaçable (`sources_assets/iptv820.js`)

- On la prend au doigt (n’importe où sauf sur un bouton) et on la pose où on veut ; une poignée blanche en haut le montre. Position gardée (fraction de l’écran, bornée), la barre de gauche reste toujours visible.
- ⇲ la renvoie dans un coin (comme avant). En roulant : barre audio, image à l’arrêt (inchangé).

## Tests

`tests/v824.cjs` : guide court décodé (accents), programme sous la chaîne, texte non base64 laissé tel quel, mode XMLTV pour un lien get.php, position libre gardée et bornée, ⇲ remet dans un coin.
