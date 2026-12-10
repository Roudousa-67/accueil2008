# Chantiers retenus

Choix fait le 9 décembre 2026, à partir des 5 chantiers présentés en vidéo.

| N° | Chantier | Statut |
|---|---|---|
| 2 | Démarrage et fluidité : un seul fichier compact au lieu de 114, parties lourdes chargées à l'ouverture, l'écran ne redessine que ce qui change | retenu, à faire |
| 4 | Trajets refait : le mois en 4 chiffres, trajets avec tracé, coût et note, détail d'un trajet (carte, vitesse, coût, arrêts) | retenu, à faire |

Non retenus pour l'instant : 1 (Waze fiable), 3 (accueil repensé), 5 (entretien refait).

Mesures de départ pour le n° 2, prises sur ordinateur avec le processeur ralenti 6 fois, pas sur l'autoradio :
- 114 scripts (2,5 Mo) lus au démarrage ;
- accueil utilisable après environ 6,4 s ;
- appli figée environ 3 s ;
- 70 à 80 ms pour redessiner l'écran.

## Lot « 18 améliorations » : choix du 10 décembre 2026

Retenus (à faire) : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 17, 18.

| N° | Amélioration | Constat de départ |
|---|---|---|
| 1 | Zones d'appui agrandies à 56 px sans changer le dessin | précédent/suivant 38 px, crayon 30 px, poignée de barre 22 px |
| 2 | Taille du texte réglable pour toute l'appli (Normal / Grand / Très grand) | Trajets › Mois : 34 textes sur 57 sous 13 px |
| 3 | Stations : 3 grosses cartes (moins chère, plus proche, ouverte) + « Y aller » | 13 textes sous 11 px sur Stations |
| 4 | Dates lisibles dans les graphiques (« mer. 3 », « aujourd'hui ») | dates affichées « 2026-12-03 » |
| 5 | Ne plus afficher les messages « indisponible » | « Trafic indisponible », « Adresse indisponible » en permanence |
| 6 | Page vide : explication + un gros bouton | « 0,0 L », « — » sur Pleins, Budget, Éco… |
| 7 | « J'ai fait ma révision » : tout valider d'un coup | chaque opération à valider seule |
| 8 | Plein à la pompe : station, prix, km pré-remplis, on tape le montant | **existe en grande partie** (7.1 : « Plein pré-rempli » détecté par la jauge). Reste à faire seulement : le déclenchement à l'arrêt près d'une station si la jauge n'est pas lue, et le pavé de chiffres géant |
| 9 | Une cloche pour toutes les alertes, triées par urgence | alertes en messages de 3 s. **Existe en partie** : « Le point au démarrage » (7.1) montre ces alertes au contact pendant 15 s ; la cloche les garde ensuite |
| 10 | « Annuler » 5 s au lieu des fenêtres de confirmation | lien « Suppr. » et window.confirm |
| 17 | ~~Mode garage~~ | **existe déjà** : Réglages › Système › Voiture prêtée (8.05), retiré de la liste |
| 18 | Carnet d'entretien sur le téléphone du garagiste par QR | carnet lisible seulement dans la voiture |

Non retenus : 11, 12, 13, 14, 15, 16.

Vérification du 10 décembre 2026 (catalogue interne de 520 lignes, 30 pages, 231 boutons cliqués sans erreur) :
- l'idée A en attente (reprendre la musique au démarrage) existe déjà depuis la 7.99 ;
- l'idée E existe en partie (« Tout couper » dans Nouveautés à tester, mode secours).
