# Mise à jour 8.10

Demande : « Raccourcis du bas : Radio, Réglages et Musique… il fallait pas toucher, ils étaient bien. Remets-les comme c'était. »
- `menage809.js` : la 8.09 ne retire plus ces raccourcis (point 1 annulé).
- Migration unique `restore810` : pour chaque profil, Radio, Réglages et Musique sont remis devant les autres raccourcis s'ils manquent (6 au maximum). Après, si tu en retires un toi-même, il ne revient pas.
- Test : `tests/v810.cjs`.
