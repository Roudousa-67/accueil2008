# Propositions pour la couverture européenne et les trajets

## Couverture proposée — non encore intégrée

Le moteur possède actuellement 18 dessins de monuments, pour des villes françaises et allemandes. La recherche de lieux OSM fonctionne au-delà de ce catalogue, selon les données disponibles, avec des repères génériques. Les 120 villes ci-dessous sont une sélection de travail proposée, pas un classement touristique ni une couverture déjà livrée. Le périmètre reste à préciser avec l'utilisateur (Europe hors UE et villes touristiques plus petites). Aucun de ces 120 noms ne prouve la présence d'un nouveau dessin dans l'application.

L'objectif proposé est un monument principal reconnaissable par ville, puis des modèles supplémentaires pour les villes les plus fréquentées. Chaque ajout demandera une illustration, une position sourcée, une vérification de direction et de proximité et un aperçu du vrai code. Les accès, horaires, disponibilités des visites et couvertures du trafic ne sont pas déduits de cette liste.

| Pays | Villes proposées |
| --- | --- |
| France | Paris, Strasbourg, Lyon, Marseille, Bordeaux, Lille, Toulouse, Nantes, Nice, Montpellier, Avignon, Annecy |
| Allemagne | Berlin, Munich, Hambourg, Cologne, Francfort, Dresde, Leipzig, Nuremberg, Heidelberg, Fribourg-en-Brisgau, Karlsruhe, Stuttgart, Baden-Baden |
| Royaume-Uni | Londres, Édimbourg, Manchester, Liverpool, Bath, York |
| Irlande | Dublin, Galway |
| Italie | Rome, Florence, Venise, Milan, Naples, Turin, Bologne, Vérone, Pise, Sienne |
| Espagne | Madrid, Barcelone, Séville, Valence, Grenade, Cordoue, Malaga, Bilbao, Saint-Sébastien |
| Portugal | Lisbonne, Porto, Sintra, Funchal |
| Belgique | Bruxelles, Bruges, Gand, Anvers |
| Pays-Bas | Amsterdam, Rotterdam, La Haye, Utrecht |
| Luxembourg | Luxembourg |
| Suisse | Zurich, Genève, Lucerne, Berne, Lausanne, Montreux |
| Autriche | Vienne, Salzbourg, Innsbruck |
| Tchéquie | Prague, Brno |
| Pologne | Varsovie, Cracovie, Gdańsk, Wrocław |
| Hongrie | Budapest |
| Slovaquie | Bratislava |
| Slovénie | Ljubljana, Bled |
| Croatie | Zagreb, Split, Dubrovnik |
| Grèce | Athènes, Thessalonique |
| Danemark | Copenhague |
| Suède | Stockholm, Göteborg |
| Norvège | Oslo, Bergen |
| Finlande | Helsinki |
| Estonie | Tallinn |
| Lettonie | Riga |
| Lituanie | Vilnius |
| Roumanie | Bucarest |
| Turquie | Istanbul |
| Bulgarie | Sofia |
| Serbie | Belgrade |
| Bosnie-Herzégovine | Sarajevo |
| Albanie | Tirana |
| Macédoine du Nord | Skopje |
| Monténégro | Podgorica |
| Kosovo | Pristina |
| Chypre | Nicosie |
| Malte | La Valette |
| Andorre | Andorre-la-Vieille |
| Monaco | Monaco |
| Saint-Marin | Saint-Marin |
| Liechtenstein | Vaduz |
| Islande | Reykjavik |
| Russie | Moscou, Saint-Pétersbourg |
| Ukraine | Kyiv, Lviv |
| Biélorussie | Minsk |
| Moldavie | Chișinău |

## Trafic — comportement vérifié

TomTom fournit des mesures de vitesse et temps de parcours en direct sur le tronçon le plus proche du point demandé. L'application demande actuellement une actualisation au plus toutes les deux minutes. En mouvement avec un cap exploitable, les points à 2 et 5 km sont projetés dans l'axe géographique ; ils ne constituent pas le trajet calculé par Waze et peuvent correspondre à une autre route. À faible vitesse ou à l'arrêt, la demande utilise désormais la position actuelle, sans inventer de direction. Une position périmée, une désactivation ou une erreur retire l'ancienne alerte et les mesures précédentes.

Le moteur autoroute est maintenant relié au niveau de ralentissement : circulation fluide normale, files plus nombreuses en ralentissement, files plus serrées et feux de freinage illustratifs en bouchon. Les véhicules ne sont pas les positions des voitures réelles. Une estimation par la faible vitesse de l'utilisateur reste possible quand les données TomTom manquent : ce n'est pas une mesure de trafic du fournisseur.

La démonstration injecte des réponses TomTom et un GPS simulés dans le vrai circuit de lecture et de rendu, sans clé personnelle et sans requête réelle au fournisseur. Elle montre fluide, ralenti, bouchon puis coupure réseau. Elle ne prouve pas l'état actuel du trafic dans une ville.

Source technique consultée : https://docs.tomtom.com/traffic-api/documentation/tomtom-maps/v1/traffic-flow/flow-segment-data.

Améliorations proposées : afficher l'heure de la dernière mesure et la source, distinguer explicitement l'absence de données, rendre le bandeau lisible sans masquer la vitesse, utiliser la géométrie réelle du tronçon et un itinéraire autorisé pour éviter les routes parallèles. Un rafraîchissement plus fréquent devra être choisi avec un budget de requêtes, sans promettre une gratuité illimitée.

## Sorties, villes et stations

Le module actuel recherche les échangeurs OSM autour du véhicule, filtre leur sens et la référence routière puis choisit la prochaine sortie. Les noms viennent des destinations signalées dans les bretelles et des noms de sortie. Les panneaux d'annonce prévus sont 5, 4, 3, 2 et 1 km (ou seulement 2 et 1 km), puis 500 m et le panneau de sortie. Une sortie découverte tard peut recevoir un panneau immédiatement. Les distances des sorties sont encore géographiques : leur exactitude le long de la route n'est pas garantie.

Les panneaux de ville reprennent le nom de la localité détectée ; le panneau de départ est barré. La détection ne garantit pas une coïncidence avec la position physique de chaque panneau municipal.

Les stations d'autoroute utilisent les sources déjà présentes pour la France et l'Allemagne. Leur nom ou enseigne, distance et prix du carburant choisi peuvent être affichés quand ils sont disponibles. Les prix ne sont pas couverts universellement dans toute l'Europe par une seule clé TomTom. Une extension doit distinguer les stations géolocalisées des stations dont le prix est effectivement connu.

Améliorations proposées : liste des trois prochaines sorties, destinations réellement indiquées sur les panneaux, données et distances clairement marquées quand elles sont inconnues ou estimées, précision du sens de circulation, enseigne et services de chaque aire (carburants, recharge, toilettes, restauration) selon les informations disponibles. La liste des trois prochaines sorties reste une préférence à préciser avant sa réalisation.

## Carte de fréquentation — comportement actuel

`Stats759.cells()` regroupe les traces archivées par cellules de 0,0015 degré (environ 160 m nord-sud et 110 m est-ouest près de Strasbourg). Une cellule n'est comptée qu'une fois par trajet : rester longtemps dans un bouchon pendant ce trajet n'ajoute pas de passages. Plusieurs trajets dans la même zone augmentent son compteur.

La couleur passe du jaune au rouge selon une échelle logarithmique relative à la cellule la plus fréquentée de l'historique. Le rouge indique donc une forte fréquentation personnelle relative, pas un bouchon routier ni nécessairement un grand nombre absolu de passages. L'affichage est limité aux 5 000 cellules les plus fréquentées. Le cache actuel repose sur les identifiants des traces archivées ; ce n'est pas une carte en direct des positions des autres automobilistes.

Améliorations proposées, par priorité :

1. Une légende avec les nombres exacts et un clic sur la zone : nombre de trajets, premier et dernier passage.
2. Filtres 7 jours, 30 jours, année ou tout l'historique ; comparaison de deux périodes.
3. Affichage des lignes de routes plutôt que seulement des points, avec une échelle de couleur stable.
4. Filtres par conducteur et par trajet ; séparation pro/perso si ces catégories sont ajoutées.
5. Mode « nouvelles routes » pour montrer les lieux découverts récemment.
6. Carte distincte des ralentissements personnels : durée cumulée et temps moyen, séparée de la fréquentation.
7. Export et suppression sélective des données, et option pour masquer certaines zones sur les captures partagées.

Ces améliorations sont proposées ; elles ne sont pas annoncées comme déjà réalisées.
