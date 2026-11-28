# Widget voiture : les quatre saisons

Le choix se trouve dans **Réglages → Widgets → Vue voiture et route → Saison du décor**.
Le mode « Selon la date » utilise les mois du calendrier local : mars à mai pour le printemps,
juin à août pour l’été, septembre à novembre pour l’automne, décembre à février pour l’hiver.
Chaque saison reste aussi sélectionnable manuellement et le choix est enregistré.

| Saison | Ambiance |
| --- | --- |
| Printemps | Ciel doux, verts frais, arbres en fleurs, pétales, fleurs au bord de la route et jeunes arbres qui grandissent. |
| Été | Ciel plus bleu, soleil plus lumineux, mer turquoise, plage de sable, vaguelettes et parasols dans les paysages ouverts (campagne et autoroute). |
| Automne | Feuillages orange, ocre et rouille, feuilles qui tourbillonnent, descendent puis se posent, tapis de feuilles sur les bas-côtés. |
| Hiver | Lumière froide, sol enneigé, feuillus dénudés, conifères conservés, neige sur les branches et quelques flocons décoratifs. |

La vitesse, les panneaux et la voiture restent lisibles. Les détails suivent la perspective et
la distance continue du décor. La côte est une ambiance décorative, pas une indication de la
présence réelle d’une plage. Le vrai cycle jour/nuit et la météo restent prioritaires : le thème
été ne crée pas de soleil sous un orage. La neige décorative ne modifie pas la météo affichée.

![Comparaison des quatre saisons dans le moteur du widget](images/widget-quatre-saisons.webp)

Validation : `node tests/seasonal.cjs` contrôle les douze mois, le choix manuel, le vrai sélecteur
avec conservation du choix, les quatre thèmes dans les cinq paysages, les animations, le jour,
la nuit, la pluie, la neige et le passage entre deux boucles du décor.

Pour régénérer cet aperçu depuis le moteur réel et le sprite de la voiture :

```sh
SEASON_QA=docs/images/widget-quatre-saisons.webp node tests/seasonal.cjs
```

Les sources sont préparées pour intégration. Ce changement ne constitue pas une nouvelle version
APK publiée ; il conserve les métadonnées de la version actuellement distribuée.
