# Mise à jour 8.08

Demande : « la flèche, tu peux l'enlever au bout de 10 secondes ? Et si on appuie du côté, qu'elle réapparaît », parce qu'elle gêne.
- `forme807.js` : la languette s'efface en douceur 10 s après son dernier usage. À sa place reste une zone invisible un peu plus large (30 × 200) sur le bord.
- Toucher cette zone fait seulement revenir la flèche (pour 10 s), sans ouvrir ni fermer la barre. Un deuxième appui sur la flèche ouvre ou ferme la barre.
- Test : `tests/v808.cjs`.
