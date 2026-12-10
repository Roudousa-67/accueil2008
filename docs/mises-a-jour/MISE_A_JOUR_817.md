# Mise à jour 8.17

Demande : « Code tous » — chantiers 4 (Trajets refait) et 2 (démarrage et fluidité).

## Chantier 4 · Trajets refait (`sources_assets/trajets817.js`)
- Trajets › Historique : période Semaine / Mois / Année / Tout, et 4 chiffres en haut (km, temps au volant, carburant en €, consommation moyenne).
- Chaque trajet est une carte avec son tracé, « Hier · 22:02 » et « Strasbourg → Saverne » (la ville, l'adresse complète reste dans la fiche).
- À droite : km par jour sur 7 jours et trajets fréquents (au moins 2 fois).
- Un appui ouvre la fiche : grand tracé, adresses, distance, durée, vitesse moyenne et max, consommation et coût, puis « Carte et détails » (l'ancienne fiche).
- « Recherche avancée » ramène l'ancienne liste avec tous ses filtres. Se coupe dans Réglages › Aide et dépannage › Nouveautés à tester.
- Limite : les tracés enregistrés ne gardent que les positions (pas l'heure ni la vitesse de chaque point), donc pas de graphique de vitesse le long du trajet ni de liste des arrêts.

## Chantier 2 · Démarrage et fluidité — mesuré, processeur ralenti ×6, sur PC
- Les 19 planches d'images du décor (6 Mo chacune une fois décodées) étaient toutes lues au démarrage. Maintenant, seules celles que la route demande sont lues (6 sur 19 en campagne). Elles sont décodées hors de l'écran, et les autres arrivent en fond à partir de 30 s.
- Premier affichage : environ 4,9 à 5,3 s avant, 3,1 à 4,4 s après (3 essais chacun, résultats variables).
- Changement d'onglet : les boutons agrandis de la 8.16 mesuraient et modifiaient chaque bouton tour à tour, ce qui coûtait environ 300 ms par changement. Ils sont maintenant réglés après l'affichage, en une seule passe. Les dates de Trajets utilisent des formats créés une seule fois.
- Ce qui n'est pas fait, et pourquoi :
  - « Un seul fichier au lieu de 114 » : essayé et mesuré, c'est plus lent sur PC (+0,3 s), car il faut analyser d'un bloc un HTML de 2,3 Mo. Ce n'est donc pas livré sans mesure sur l'autoradio.
  - « Ne redessiner que ce qui change » : c'est déjà le cas. En roulant, l'écran n'est redessiné en entier aucune fois en 30 s ; seul le décor de la route s'anime, et il s'allège déjà tout seul quand le poste rame.

Vérifié : `npm test --prefix tests` (nouveau `tests/v817.cjs`), mesures et captures dans Chromium.
Non vérifié sur l'autoradio : le gain réel au démarrage sur le K706, et l'apparition des bâtiments en arrivant dans une ville (moins de 1 s de dessin simplifié possible la première fois).
