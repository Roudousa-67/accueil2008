# Révision de travail 7.78 — villes, ponts, trains, tunnels et roches

Travail préparé sur `feat/ponts-tunnels-villes-778`, à partir de la révision locale 7.77. Aucune publication, aucun APK construit, aucune modification de version.json ou de clé de signature. Les captures sont celles du code HTML/Canvas réellement exécuté avec ses nouvelles ressources intégrées, sous Chromium. Leurs positions, géométries d’ouvrages et conditions sont des jeux de test simulés, pas l’enregistrement d’un trajet réel.

## Villes et régions

La base conserve les 26 profils régionaux, 58 pays/territoires configurés et la découverte des monuments de 7.77. Six nouvelles façades urbaines représentatives sont projetées sur des murs en volume : Rome, Barcelone, Berlin, Vienne, Stockholm et Athènes. Le pays et le nom de ville doivent tous deux correspondre ; les maisons de village et leurs jardins continuent à employer les modèles régionaux. Les autres villes utilisent le profil régional partagé, sans prétendre reproduire chaque bâtiment réel. Les toits athéniens peuvent être plats ; les façades ont plusieurs étages, balcons et corniches selon le modèle. Les lots déjà visibles conservent leur aspect pendant une transition géographique.

Ces modèles ne constituent pas une reconstitution de toutes les villes européennes ou mondiales. La base de monuments n’est pas exhaustive : 36 repères intégrés, dont 31 illustrés, complétés par la recherche publique existante. Les images nouvelles sont des illustrations originales utilisées comme textures, pas des photographies documentaires des rues.

## Position des ponts et tunnels

La requête routière Overpass existante inclut désormais les voies routières avec `bridge`, les voies ferrées élevées, les tunnels routiers et quelques repères rocheux proches. Elle réutilise la cadence existante, sans ajouter un appel à chaque image. Les données sont bornées à 2 500 objets et 45 000 sommets. Les caches d’animation et de rendu sont bornés également.

Le calcul projette la voiture sur la route reconnue, oriente ses segments selon le cap et le sens unique, puis mesure la distance jusqu’au croisement géométrique. Il compare les niveaux (`layer`, avec valeurs implicites pont/tunnel). Un rail à niveau ne déclenche pas de pont. Un ouvrage parallèle ou sous la chaussée n’est pas dessiné comme un pont au-dessus. Le raccordement de segments s’arrête à une bifurcation non résolue : sans itinéraire choisi, aucune branche n’est inventée. Les anciens ponts et passages inférieurs périodiques d’autoroute sont retirés lorsque ce module est chargé.

Le dessin conserve la projection et la taille actuelles de la voiture. Les piles restent à l’extérieur des voies. Les ponts métalliques ont un tablier, des appuis et une structure de poutres ; les autres ouvrages partagent un modèle représentatif. Le code suit la position et l’angle de l’ouvrage cartographié, pas les dimensions détaillées ou l’architecture exacte de chaque pont.

L’affichage exige un GPS récent (moins de 15 secondes), une précision annoncée de 35 m ou mieux, une position proche des données (moins de 2 km) et un cache routier de moins de 10 minutes. Les niveaux superposés indéterminés sont refusés en l’absence de corroboration TomTom. Le champ TomTom `partOfTunnel`, lorsqu’il est déjà disponible et valide dans le module existant, peut confirmer l’intérieur ; son historique Snap to Roads ne sert jamais à inventer une longueur à venir. La qualité et la complétude des données OSM/GPS limitent la synchronisation : un essai de terrain demeure nécessaire.

## Trains

Un passage animé est possible uniquement sur un pont ferroviaire détecté au-dessus de la route. Les voies à grande vitesse renseignées emploient une rame type TGV en France, type ICE en Allemagne, ou un modèle rapide neutre ailleurs ; les autres utilisent une rame régionale. Un passage est joué par rencontre, sans répétition permanente à l’arrêt. Le bandeau indique « Train animé » et l’option peut être désactivée.

Il n’y a **aucune connexion à la position réelle des trains**. Les horaires et retards SNCF ne suffisent pas à savoir quand une rame traverse ce pont précis. Aucun horaire ni logo officiel n’est présenté comme une donnée de circulation intégrée.

## Tunnel

La scène passe du portail au tunnel lorsque la projection GPS est à l’intérieur de la voie marquée `tunnel=yes`, puis revient au décor extérieur après la sortie. Les passages de bâtiment et buses ne sont pas assimilés à des tunnels routiers. Le décor intérieur remplace les maisons, arbres et précipitations ; il possède une chaussée, des parois, des arcs, des luminaires et des marquages. L’autoroute garde son positionnement dans le tube de droite. Une ouverture extérieure n’est dessinée à l’approche de la sortie que si une distance et un sens de parcours fiables sont connus.

Les portes vertes et le véhicule de service dans une niche sont des **détails illustrés**, non des positions réelles d’issues ni des interventions en cours. Le bandeau « Tunnel · intérieur illustré » le précise. Aucun événement de secours réel n’est émis. Le véhicule est réservé aux tunnels cartographiés de plus de 500 m et peut être désactivé dans les réglages du widget.

Lors d’une perte du GPS après une entrée confirmée, le code peut maintenir brièvement l’intérieur par extrapolation de la dernière vitesse, au maximum 30 secondes, avec le bandeau « position estimée ». Il ne franchit pas une sortie par extrapolation et cesse l’estimation si les conditions ne permettent plus de la borner. Aucun nouveau SDK de navigation souterraine n’est installé.

## Roches et forêt

Quatre affleurements illustrés : grès rose, blocs granitiques, strates calcaires, roche alpine. Ils utilisent la profondeur de la scène, restent en dehors de la route et peuvent recevoir des touches de neige. Les repères `natural=cliff`/`bare_rock` proches peuvent servir d’ancrage approximatif. En leur absence, un motif rocheux apparaît occasionnellement, pas sur chaque tronçon. Le choix régional est indicatif, sans API géologique. Les arbres saisonniers de 7.77 restent utilisés.

## Ressources et sources primaires

Les atlases sont classés dans `sources_assets/decor/urban/` et `sources_assets/decor/infrastructure/`. Les scripts dédiés séparent les règles de ville, le calcul géographique et le rendu des ouvrages.

- OSM bridge : https://wiki.openstreetmap.org/wiki/Key:bridge
- OSM layer : https://wiki.openstreetmap.org/wiki/Key:layer
- OSM tunnel : https://wiki.openstreetmap.org/wiki/Key:tunnel
- OSM cliffs : https://wiki.openstreetmap.org/wiki/Tag:natural%3Dcliff
- TomTom Snap to Roads : https://docs.tomtom.com/snap-to-roads-api/documentation/snap-to-roads-api/synchronous-snap-to-roads
- SNCF horaires : https://transport.data.gouv.fr/datasets/horaires-sncf
- Barcelone, Eixample : https://bid.barcelonaturisme.com/wv3/en/page/19/eixample.html
- Athènes, polykatoikia : https://www.thisisathens.org/events/athens-polykatoikias-1930-1975-formation-of-typology
- Stockholm, architecture : https://www.visitstockholm.com/see-do/attractions/architecture-in-stockholm/
- Berlin, quartiers : https://www.visitberlin.de/en/events-neighbourhoods-Berlin
- Vienne, patrimoine urbain : https://www.wien.gv.at/pdf/ma18/managementplan-unesco-world-heritage-english.pdf
- Rome, Palazzo Ferrajoli : https://turismoroma.it/it/luoghi/palazzo-ferrajoli

## Validation

Les 52 suites JavaScript sont passées (anciennes suites et deux nouvelles suites dédiées). Les contrôles nouveaux couvrent les croisements, niveaux, sens inverse, raccordements, bifurcations, routes parallèles, bornes GPS, perte de signal, distinction passage à niveau/pont, six rendus urbains distincts, préservation des villages, placement des volumes hors route, types de trains et intérieur illustré. Les captures réelles du widget montrent également les phases du tunnel, les forêts et les immeubles. Les contrôles Java natifs/compilation APK ne sont pas exécutés : `javac` n’est pas installé dans cet environnement. Aucun essai sur l’autoradio ou trajet réel n’est annoncé.
