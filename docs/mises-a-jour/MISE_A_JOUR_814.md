# Mise à jour 8.14

Demandes : « Je t'ai pas dit de cacher la barre : juste la déplier et la replier. Waze un peu plus grand comme sur l'image, et le widget avec la voiture qui bouge selon la barre. Waze reste en fond, plus de fond noir qui le cache sur Paramètres et Trajets. La loupe après Jeux, enlève le retour et remets l'heure où elle était. »

- `barre813.js` : la barre ne passe plus par-dessus. Barre ouverte, les blocs collés au bord gauche (voiture, musique…) se décalent et rétrécissent ; le cadre GPS garde toujours la place et la taille de la barre repliée (la grande taille de la photo). Waze n'a jamais à bouger : Android 10 ne déplace pas sa fenêtre une fois ouverte.
- Écran noir : l'ancien masque (7.66) ne recachait plus Waze s'il le croyait déjà caché, par exemple quand Waze était revenu par le bouton GPS de l'autoradio ou au retour d'une autre appli. En quittant l'accueil après au moins 2 s, s'il était dans cet état, le masque est redemandé (une seule fois, pas en double). Ligne « 8.14 : masque redemandé » dans le journal « cadre ».
- `raccourcis811.js` : la loupe est juste après l'onglet « Jeux » ; le bouton « Revenir à » est retiré ; l'heure et la roue reprennent leur place.
- Tests : `tests/v813.cjs`.
