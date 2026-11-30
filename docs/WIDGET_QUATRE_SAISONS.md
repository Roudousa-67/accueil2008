# Widget voiture : les quatre saisons

Le choix se trouve dans **Réglages → Widgets → Vue voiture et route → Saison du décor**.
Le mode « Selon la date » utilise les mois du calendrier local : mars à mai pour le printemps,
juin à août pour l’été, septembre à novembre pour l’automne, décembre à février pour l’hiver.
Chaque saison reste aussi sélectionnable manuellement et le choix est enregistré.

| Saison | Ambiance |
| --- | --- |
| Printemps | Ciel doux, verts frais, arbres en fleurs, pétales, fleurs au bord de la route et jeunes arbres qui grandissent. |
| Été | Champs de tournesols et de colza qui poussent, fleurissent puis sont récoltés progressivement. Sur autoroute seulement, quelques passages côtiers avec plage, mer, vaguelettes, voiliers et bateaux à moteur au loin. |
| Automne | Feuillages orange, ocre et rouille, feuilles qui tourbillonnent, descendent puis se posent, tapis de feuilles sur les bas-côtés. |
| Hiver | Lumière froide, sol enneigé, feuillus dénudés, conifères conservés, neige sur les branches et quelques flocons décoratifs. |

La vitesse, les panneaux et la voiture restent lisibles. Les détails suivent la perspective et
la distance continue du décor. La côte est une ambiance décorative, pas une indication de la
présence réelle d’une plage. Le vrai cycle jour/nuit et la météo restent prioritaires : le thème
été ne crée pas de soleil sous un orage. La neige décorative ne modifie pas la météo affichée.

Les parcelles ont des cycles de croissance décalés de 80 secondes. Sur autoroute, le passage
côtier occupe environ 800 m tous les 6 km, avec entrée et sortie progressives ; il reste à
l’horizon et ne remplace pas les champs proches. Aucune plage n’apparaît en campagne.

![Été : champs et passage côtier au loin](images/widget-ete-champs-cote.webp)

![Comparaison des quatre saisons dans le moteur du widget](images/widget-quatre-saisons.webp)

Validation : `node tests/seasonal.cjs` contrôle les douze mois, le choix manuel, le vrai sélecteur
avec conservation du choix, les quatre thèmes dans les cinq paysages, les animations, le jour,
la nuit, la pluie, la neige et le passage entre deux boucles du décor.
`node tests/summer.cjs` vérifie aussi la croissance et la récolte sans saut, les deux cultures,
l’absence de mer en campagne et hors des passages côtiers, les fondus et les bateaux.

Pour régénérer cet aperçu depuis le moteur réel et le sprite de la voiture :

```sh
SEASON_QA=docs/images/widget-quatre-saisons.webp node tests/seasonal.cjs
SUMMER_QA=docs/images/widget-ete-champs-cote.webp node tests/summer.cjs
```

Les sources sont préparées pour intégration. Ce changement ne constitue pas une nouvelle version
APK publiée ; il conserve les métadonnées de la version actuellement distribuée.
