# Façades mitoyennes, quais et lieux à découvrir

Les façades de ville suivent maintenant un plan dans la profondeur de la rue. Deux bâtiments voisins partagent leur extrémité au sol : ils forment une rangée mitoyenne plutôt qu'une succession de silhouettes isolées. Les intersections restent ouvertes et les façades restent au bord extérieur du trottoir. L'option « Façades mitoyennes » restaure le rendu précédent si elle est désactivée.

Les mélanges de façades allemands réutilisent les modèles disponibles : brique et contemporain, ou enduit clair et contemporain au sud ; les maisons à colombages restent possibles dans les villages du sud. Ces mélanges différencient l'ambiance sans prétendre restituer les vrais quartiers.

## Monuments détaillés

Le catalogue passe de 2 à 18 illustrations : tour Eiffel, cathédrale de Strasbourg, Fourvière à Lyon, Notre-Dame de la Garde à Marseille, place de la Bourse à Bordeaux, Vieille Bourse à Lille, Capitole à Toulouse, château des ducs de Bretagne à Nantes, porte de Brandebourg à Berlin, cathédrale de Cologne, Frauenkirche à Munich, Elbphilharmonie à Hambourg, Römer à Francfort, château de Heidelberg, cathédrale de Fribourg, Kurhaus de Baden-Baden, château de Karlsruhe et Nouveau Château de Stuttgart.

Les coordonnées et liens de chaque repère sont dans `sources_assets/decor/atlas770.json`. Les fiches Wikidata liées ont été consultées pour les coordonnées. Le point du Capitole représente le complexe du Capitole, pas l'entrée d'une salle. `visualHeight` règle la taille illustrative à l'écran et n'est pas une mesure du bâtiment.

Le GPS doit être récent (moins de 15 secondes), suffisamment précis (60 m maximum) et fournir un cap exploitable, ou un cap de mouvement très récent conservé à l'arrêt. Les dessins apparaissent seulement à proximité et dans leur direction. La largeur des monuments horizontaux est bornée. Ils peuvent aussi apparaître depuis une autoroute proche. Le relief réel et l'occultation par les vrais immeubles ne sont pas reconstitués.

Trois nouveaux atlas transparents sont dessinés par le générateur d'images intégré puis transcodés sans perte en WebP. Leurs rectangles, dimensions, provenance et prompts sont dans `atlas770.json`. Ils ne sont ni des photos ni des relevés architecturaux exacts.

## Autres villes, France, Allemagne et Europe

Une recherche OpenStreetMap/Overpass commune récupère les musées, galeries, attractions, points de vue et monuments nommés proches, ainsi que les cours d'eau. Elle utilise la position, sans liste blanche de villes ou de pays. La disponibilité et le contenu dépendent des données présentes. Un repère sans illustration dédiée peut utiliser une silhouette de catégorie à l'horizon, dans sa direction ; ce n'est pas un dessin reconnaissable du monument. Le catalogue intégré reste disponible sans réponse du service.

Le bouton « À visiter » ouvre une liste avec nom, catégorie et distance à vol d'oiseau. « Infos et visites » ouvre la fiche Wikidata du repère intégré ou son objet OpenStreetMap pour les autres lieux. Aucun billet, horaire d'ouverture ni accès intérieur n'est garanti. Il ne s'agit pas de visites virtuelles 3D.

Les contenus externes sont échappés et les liens d'information sont limités aux fiches Wikidata et objets OSM. Les noms de lieux ne sont jamais interprétés comme du code.

## Cours d'eau et périphérique

Un cours d'eau n'est jamais ajouté à partir du seul nom Paris. Le moteur recherche le segment de rivière ou canal le plus proche, vérifie sa distance et son orientation par rapport au cap, puis place le quai à gauche ou à droite. Il faut une précision GPS de 40 m maximum. Une traversée montre de l'eau des deux côtés seulement si le segment routier récent porte le tag `bridge`. L'eau reste hors de la chaussée ; les bâtiments et accessoires qui occuperaient le cours d'eau sont masqués. Le bateau est un élément d'ambiance animé, sans lien avec le trafic fluvial réel.

La Seine, l'Ill, le Rhône, le Rhin ou la Spree peuvent donc être représentés si leur géométrie proche est disponible. Les lacs et la mer ne sont pas ajoutés par cette fonction. La géométrie du quai à l'écran reste illustrative : elle ne reproduit pas les courbes du cours d'eau, ses berges, ni tous les obstacles entre la route et l'eau. Il ne s'agit pas d'une reconstitution cadastrale.

Le périphérique de Paris franchit la Seine aux ponts Amont et Aval ; il ne la longe pas sur toute sa longueur. Source : Ville de Paris, https://www.paris.fr/pages/paris-et-ses-ponts-toute-une-histoire-7466. Une capture de test du pont utilise le point de départ du périphérique indiqué par Wikidata Q849777 ; la géométrie du cours d'eau et le tag du pont sont simulés pour exercer le rendu.

Correction de la rive opposée : l'eau, ses reflets et le bateau sont découpés dans un ruban borné par les deux berges. La rive opposée possède un mur maçonné, un niveau de sol surélevé et une promenade en pierre. L'emplacement de chaque bâtiment tient compte de sa largeur : son bord intérieur reste derrière la promenade et son pied se pose sur le sol, au-dessus de l'eau. Les tests vérifient ces contraintes à gauche et à droite, pour les modèles régionaux et pour les scènes de ville et d'autoroute.

## Réseau et disponibilité

La recherche de lieux et d'eau est mutualisée avec l'ancien module de monuments : pas de double requête. Cache de dix minutes, actualisation après déplacement significatif, au moins 90 secondes entre les tentatives et plafond local de 100 appels par jour. Les échecs provoquent un délai de 5 à 30 minutes, sans boucle de relance. Une réponse incomplète n'est pas marquée fraîche. Les données périmées ou éloignées ne servent pas à placer l'eau.

Ce développement réutilise le service public Overpass déjà présent, sans nouvelle clé. Ses ressources sont partagées et sa disponibilité n'est pas garantie. Une diffusion à grande échelle nécessite un cache serveur, des extraits géographiques ou une instance adaptée ; le serveur public n'est pas conçu comme backend de production pour une application à forte audience. Source : https://dev.overpass-api.de/overpass-doc/en/preface/commons.html.

Attribution dans la fiche : © contributeurs OpenStreetMap, ODbL ; catalogue de coordonnées Wikidata, CC0.

## Vérifications et aperçus

`tests/places770.cjs` vérifie la continuité des façades, les atlas, les 18 repères et leur direction, l'inversion du côté du cours d'eau, les ponts, les positions imprécises ou périmées, les lieux sans modèle, l'échappement des noms, les boutons d'information et de fermeture, le cache commun, le quota et le délai après erreur. Les captures Chromium utilisent le code réel avec GPS, météo, cours d'eau et tags routiers de test. Elles ne sont pas des captures d'une APK installée et ne prouvent pas la couverture réelle du service à une adresse donnée.
