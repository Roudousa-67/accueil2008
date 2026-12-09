# Mise à jour 8.13

Demande (photo du 9/12, 17:40) : Waze laisse une bande vide à gauche du cadre ; il doit s'adapter à chaque fois, écran grand ou petit.

Diagnostic : le bord droit de Waze est juste, le bord gauche correspond au cadre quand la barre de gauche était ouverte. Sur ce poste (ROCO K706, Android 10, firmware QF, sans root), une fenêtre Waze déjà ouverte ne peut pas être déplacée : `gpsResize` (resizeTask) demande un droit système que l'appli n'a pas, et une relance par `launchIn` garde l'ancienne place. Le recalage de la 8.11 ne pouvait donc pas marcher.

Correction (`sources_assets/barre813.js`) : sur l'accueil, la barre s'ouvre par-dessus au lieu de pousser l'écran. La grille de l'accueil est la même barre ouverte ou repliée : le cadre GPS ne change jamais de place ni de taille, Waze le remplit toujours. Les autres onglets gardent l'ancien comportement. Réglage interne `barreDessus813` (vrai par défaut).

Aussi : la loupe et « Revenir à » de la 8.11 faisaient déborder la barre du haut de 24 px sur Trajets et Réglages ; ils se retirent maintenant quand la place manque.

Test : `tests/v813.cjs`.
