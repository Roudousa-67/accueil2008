# Graphismes intégrés au widget

Cette étape rapproche le moteur animé du style des maquettes, avec des ressources effectivement dessinées dans le canevas du widget. Elle ne remplace pas la scène par une image fixe.

- La carrosserie de la 2008 occupe 56 % de la largeur de sa voie au réglage par défaut. Le contact des pneus garde son point sur la chaussée. Le curseur de taille reste disponible.
- Les véhicules illustratifs de ville ont une largeur cohérente avec cette même échelle de voie.
- Le panneau de ville descend sous la météo avec une marge de huit pixels, dans la limite de la place disponible sur le widget. L'adresse reste en bas.
- Six modèles illustrés de bâtiments remplacent les façades simplifiées dans les principales couches de ville et les maisons des autres décors. Les styles représentés sont parisien, alsacien, contemporain, alpin, méditerranéen et brique du nord de l'Europe. Il s'agit de styles régionaux : les maisons ne sont pas une restitution des façades réelles de chaque rue.
- Quatre modèles d'arbres couvrent été/printemps, automne, hiver et conifères. Le balancement dépend du vent fourni au moteur ; il ne constitue pas une simulation physique complète des rafales.
- La tour Eiffel et la cathédrale de Strasbourg possèdent des images détaillées et leurs coordonnées réelles. Leur projection dépend du GPS, du cap et de la distance. Elles ne sont pas placées devant la voiture uniquement parce que le nom de la ville est affiché. Deux monuments sont modélisés à cette étape.
- Les dessins s'assombrissent la nuit. Les couches existantes de pluie, neige, saisons et chaussée restent animées. Aucun nouveau moteur de blizzard ni de file de bouchons n'est ajouté dans cette étape.

## Ressources

Les atlas `architecture768.webp`, `monuments768.webp` et `trees768.webp` sont des illustrations générées pour ce projet, puis transcodées sans perte en WebP. Ils possèdent un canal alpha. `atlas768.json` documente les dimensions et les rectangles utilisés, vérifiés par les tests.

Une ressource absente ou non chargée laisse le moteur précédent fonctionner. Le style peut être désactivé dans Widgets → Vue voiture et route → Bâtiments détaillés.

Les monuments sont des illustrations reconnaissables et non des relevés photogrammétriques. Le relief et les bâtiments intermédiaires ne font pas l'objet d'une analyse de visibilité géographique : l'occultation suit les couches du décor illustré. Les arrière-plans ne sont pas une reconstitution exacte des rues utilisées pour les captures.

Coordonnées documentées :

- Tour Eiffel : Wikidata Q243, latitude 48,858296 ; longitude 2,294479. https://www.wikidata.org/wiki/Q243
- Cathédrale de Strasbourg : Wikidata Q745460, latitude 48,581889 ; longitude 7,751111. https://www.wikidata.org/wiki/Q745460

## Vérifications

`node tests/city768.cjs` vérifie les ressources, les régions, le cap et l'éloignement des monuments, le gabarit et le contact de la voiture, la position du panneau, les ressources de nuit et les arbres saisonniers. Les captures Chromium montrent le code exécuté avec des positions et une météo de test. Elles ne sont pas des captures d'une nouvelle APK installée sur autoradio.
