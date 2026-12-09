# Mise à jour 8.15

Demande : « Waze n'est toujours pas caché » (photo de Trajets, 8.14 installée).

Cause trouvée : l'écran noir ne partait que si l'appli croyait Waze « dans le cadre ». La mémoire `gbMode` pouvait rester bloquée sur « plein » après un seul refus d'ouverture, refus que les recalages de la 8.11 rendaient plus fréquents. À partir de là, plus aucun écran noir, sur aucune page. La 8.14 avait la même condition et ne corrigeait donc rien dans ce cas.
- `v740.js` : le masque ne dépend plus du mode du cadre. Il part à chaque sortie de l'accueil, même si un ancien état « déjà caché » est resté coincé, et chaque refus est noté dans le journal « cadre ». En mode « plein », il n'y a pas de relance au retour.
- `v740.js` : déblocage unique. Si le cadre a déjà marché et que le mode est resté sur « plein », il repasse en automatique.
- `v47.js` : un refus pendant un recalage n'est plus pris pour « petite fenêtre impossible ».
- `barre813.js` : le second masque de la 8.14 est retiré (un seul endroit, `v740.js`).
- Réglages › GPS et Waze › Cacher Waze hors de l'accueil : bouton « Essayer » et état du cadre.

Vérifié : `npm test --prefix tests` (dont `tests/v813.cjs`) et simulation dans Chromium (modes cadre, plein, auto : un écran noir par sortie). Dans la même simulation, la 8.14 en mode « plein » ne lance aucun écran noir.
Non vérifié sur l'autoradio : le passage réel de l'écran noir (appli compagnon).
