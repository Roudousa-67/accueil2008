# Mise à jour 8.07

Demande : « je parlais pas des couleurs, je parlais de la forme » ; barre de gauche rangée sur le côté avec une petite flèche, qui décale tout vers la droite quand on l'ouvre, pour donner la place au GPS ; formes plus belles, pas « faites par une IA ».
- `forme807.js` : barre repliée par défaut (colonne à 0, languette avec flèche sur le bord gauche) ; ouverte, la colonne revient et le contenu se décale. Mémorisé (`dockFold807`).
- Formes en style Pro : cartes 16, blocs et boutons 10, barre de raccourcis 16 avec boutons 10. Icônes des raccourcis : carrés identiques, trait fin monochrome (fini les icônes brillantes multicolores). Boutons précédent/suivant assortis. Listes déroulantes au même style.
- Étoile « endroit » dessinée au lieu de l'emoji ; titres des pages 8.05 sans emoji.

Vérifié : `npm test --prefix tests` (dont `tests/v807.cjs`), captures Chromium (barre repliée, ouverte, Trajets).
Non vérifié sur l'autoradio.
