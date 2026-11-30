# Révision de travail 7.77 — régions, forêts et monuments

La révision prolonge la 7.76 validée visuellement. Elle reste préparée localement : aucun push, aucune publication et aucun changement de signature ou de version.json.

## Couverture effective

| Élément | Contenu livré |
| --- | --- |
| Styles | 26 profils visuels, dont plusieurs partagent une même famille de matériaux |
| Pays / territoires | 58 configurations en Europe et dans les territoires ou pays limitrophes retenus dans le catalogue |
| Maisons nouvelles | 12 modèles illustrés supplémentaires, utilisés comme façades et matériaux de volumes projetés |
| Monuments intégrés | 36 repères géolocalisés, dont 31 possèdent une illustration intégrée |
| Nouveaux monuments illustrés | 9 : Elizabeth Tower, Colisée, Sagrada Família, Parthénon, pont Charles, tour de Belém, Saint-Étienne de Vienne, Parlement hongrois, Rijksmuseum |
| Classement local | 58 manifestes de pays et 32 dossiers de ville pour les repères intégrés |
| Découverte en ligne | Requêtes OSM municipales ou de proximité, sans filtre limitant la recherche à la France ou à l’Europe |
| Hors catalogue de styles | Style neutre partagé ; aucune illustration prétendument exacte de chaque ville du monde |

Ce n’est pas un inventaire de tous les monuments européens, ni un modèle 3D de toutes les maisons. La recherche couvre les lieux référencés dans les données publiques et peut être incomplète. Pour un monument sans illustration intégrée, l’application tente une photo Wikimedia dont la licence est vérifiée. Si aucune image utilisable n’est disponible, elle conserve la fiche et son nom, sans fabriquer un faux monument dans le décor.

## Architecture et transitions

Le pays, la région, le département, le nom de localité et le code postal viennent du géocodage existant TomTom/Nominatim. Les règles régionales priment sur le style partagé du pays. Elles différencient notamment Alsace, Bretagne, Normandie, Pays basque, Provence, Île-de-France, Alpes, régions allemandes, Espagne atlantique / Andalousie, Toscane, sud de la Norvège, Cyclades, Transylvanie et Carpates.

Les images, les couleurs de toiture, la hauteur des murs et la pente des toits peuvent changer ensemble. Les pignons néerlandais reçoivent une silhouette à gradins. Les maisons, petits jardins, bâtiments publics et façades urbaines utilisent le profil régional ; les villes conservent un mélange avec des immeubles. Les lieux ressemblants réutilisent les ressources communes.

Une parcelle déjà visible garde son style lors d’un changement de région ; les nouveaux lots prennent le style suivant. Les caches de lots sont bornés. Un saut GPS de plus de 5 km invalide les anciens lots et retire les anciens panneaux de localité et les événements de décor en attente, pour ne pas annoncer une ville d’une position précédente.

Les familles sont une interprétation illustrée de traditions architecturales. Les exceptions par code postal, nom ou zone sont des heuristiques ; elles ne constituent pas une délimitation exhaustive des styles vernaculaires. Aucune API géologique ou reconstruction cadastrale n’est annoncée : les matériaux sont choisis d’après les références architecturales, pas mesurés sous chaque maison.

## Forêt

La forêt détaillée et les autres paysages réutilisent les quatre arbres de `trees768.webp`. Feuillus verts au printemps/été, orangés avec quelques feuilles animées en automne, branches dégarnies en hiver. Les profils nordiques et alpins augmentent la part de conifères ; le profil méditerranéen conserve des feuillus persistants illustratifs. Il ne s’agit pas d’un inventaire botanique local.

Les dépôts de neige suivent la météo ; le vent module le balancement. Le mode de mouvement réduit stabilise les arbres et les feuilles. Le sol et les précipitations continuent d’utiliser le moteur existant. Le démarrage sans objet météo chargé ne provoque plus d’exception dans les volumes des jardins.

## Monuments et photos

Les identifiants, coordonnées et sources des neuf nouveaux repères ont été vérifiés avec les objets OpenStreetMap retournés par Nominatim. Les sources primaires des lieux figurent dans chaque fiche. Les pages officielles servent à consulter les conditions de visite ; aucun tarif ni horaire variable n’est figé.

Les requêtes incluent désormais les objets historiques nommés, les bâtiments patrimoniaux, palais, châteaux, églises, musées, attractions et tours référencés. Les lieux privés ou interdits restent exclus. Les communes homonymes sont distinguées par pays, région et code postal ; sans localité détectée, la recherche travaille dans le secteur GPS.

Photos : fichier Commons déclaré dans OSM, propriété P18 de Wikidata, puis image d’article Wikipédia si nécessaire. L’image reste soumise à la vérification de licence Commons préexistante, avec crédit et lien de licence accessibles dans la fiche. Aucun lien photo arbitraire n’est chargé comme source autorisée. Les liens de visite officiels intégrés utilisent une liste fermée issue du catalogue.

Les catalogues publics sont organisés dans le cache par chemin pays/région/localité. Le cache conserve au maximum 24 catalogues, dans un budget de 800 000 caractères et pendant 7 jours ; la recherche tente une actualisation après 24 h. Les plafonds de requêtes existants restent appliqués. Les caches anciens ne sont pas dupliqués à chaque chargement. Cela ne garantit pas une carte européenne complète hors ligne.

## Dossiers et compilation

- `sources_assets/decor/regions/catalogue.json` : source lisible des profils, pays et règles.
- `sources_assets/decor/regions/profils/` et `pays/` : fiches classées exportées.
- `sources_assets/decor/regions/houses-west777.webp`, `houses-east777.webp`, `atlas777.json` : ressources des douze maisons et découpes.
- `sources_assets/decor/monuments/pays/` : manifestes de pays, avec couverture déclarée.
- `sources_assets/decor/monuments/{pays}/{ville}/catalogue.json` : repères réellement intégrés.
- `sources_assets/decor/monuments/europe777.json`, `europe777.webp`, `atlas-europe777.json` : neuf nouveaux repères illustrés.
- `python outils/compiler_regions777.py` régénère les exports régionaux et `regions777-data.js`.
- `node outils/indexer_monuments777.cjs` régénère les dossiers des repères, `landmarks777.js` et `monuments777-data.js`.

Les versions JavaScript compilées permettent l’utilisation des ressources intégrées sans réseau dans WebView. La compilation des deux catalogues est reproductible.

## Références et ressources originales

Les sources primaires sont enregistrées dans le catalogue. Exemples : Observatoire de l’environnement en Bretagne (matériaux locaux), Institut culturel basque (variantes des maisons), Visit Portugal (azulejos), Holland.com (brique et pignons), Visit Norway (maisons de bois blanches), Latvia Travel (patrimoine de bois), România Atractivă (villages traditionnels), VisitCzechia (pignons), Visit Tuscany (habitat de pierre), municipalité de Sifnos (architecture cycladique).

Les trois nouveaux atlas ont été créés comme illustrations originales avec l’outil intégré image_gen. Les prompts demandent des silhouettes entièrement visibles, fond transparent, vue 3/4 et matériaux détaillés, sans texte, eau ni arrière-plan. Les deux premiers atlas regroupent les douze maisons régionales décrites dans les profils ; le troisième représente les neuf monuments nommés plus haut. Les planches d’illustrations ne sont pas présentées comme des captures de l’application : les aperçus livrés séparément sont des captures du moteur exécuté.

## Vérifications

- 50 séries JavaScript passées, puis vérifications ciblées après les derniers ajustements.
- Suite 7.77 : 58 pays/territoires, résolutions régionales, 26 volumes hors chaussée, 12 nouveaux modèles visuellement distincts, 9 vignettes de monuments distinctes, continuité des lots, saut GPS, séparation des localités homonymes, patrimoine privé, sources officielles conservées avec les données en ligne, adresses photo autorisées, repli Wikipédia, forêt selon les saisons et mouvement réduit.
- Captures réelles Chromium : 14 exemples régionaux, quatre saisons de forêt, neuf nouveaux monuments et GIF de forêt.
- Mesure indicative sur cet ordinateur, canevas 466 × 229, 25 images par scène : médianes de rendu d’environ 4,7 ms (village), 2,7 ms (ville) et 3,7 ms (forêt). Ces chiffres ne prédisent pas les performances d’un autoradio.
- Les tests natifs Java ne sont pas réexécutés, javac étant absent. Aucun APK n’a été construit ni essayé sur téléphone pour cette révision.
