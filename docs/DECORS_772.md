# Décor, circulation, visites et fréquentation — évolution 7.72

Le widget conserve la rue et l’adresse en bas, la voiture à l’échelle de sa voie, les saisons et les façades mitoyennes. Cette évolution est préparée dans les sources de la PR #34 ; elle ne change pas la version de l’APK distribué.

## Circulation et eau

Les mesures TomTom récentes commandent des tirets orange (vitesse inférieure à 75 % de la vitesse libre) ou rouges (moins de 50 %, ou fermeture), uniquement sur notre chaussée. Un indicateur compact remplace le grand bandeau de bouchon qui masquait la vitesse. Les voitures supplémentaires deviennent une option. Une mesure absente, erronée, éloignée de la dernière position ou vieille de trois minutes affiche « Trafic indisponible ». Les appels restent espacés de deux minutes.

Les tirets sont une indication dans le décor, pas le contour géographique exact de l’embouteillage. Les mesures à 2 et 5 km restent des sondes dans l’axe du véhicule : elles peuvent tomber sur une route voisine. La couche TomTom de la carte est distincte. Les démonstrations utilisent des réponses de trafic et des positions simulées.

La séquence de plage autrefois déclenchée à intervalles fixes en été est maintenant conditionnée à une côte OSM proche. Le sable et les parasols exigent aussi une plage renseignée. L’eau n’est jamais choisie à partir du seul nom de ville. Il faut un GPS précis, une route récemment reconnue et une géométrie de rivière ou de canal proche et suffisamment parallèle au cap, ou un pont confirmé. Les seuils de distance et d’alignement sont resserrés. Les bâtiments de l’autre rive restent derrière le quai et la promenade. La forme des quais est illustrative : les lignes centrales OSM ne sont pas un relevé cadastral des berges.

## Visites dans la ville

Le catalogue municipal est résolu avec Nominatim puis chargé depuis OpenStreetMap : monuments, musées, galeries, châteaux, sites historiques, points de vue, églises et parcs identifiés. Ce mécanisme n’a pas de liste fermée de villes ou de pays. Les lieux récupérés sont dédoublonnés puis passent tous dans l’encart, toutes les 12 secondes ; la liste complète se parcourt par pages de 30. Il n’y a pas de plafond à trois, trente ou quarante visites. Une limite technique de 12 000 objets et un budget mémoire serveur bornent les réponses ; une réponse incomplète est refusée et signalée.

Les photos sont chargées à la demande via Wikidata (P18) et Wikimedia Commons (miniature, auteur, licence et page source). Seules les licences CC BY, CC BY-SA, CC0 et domaine public reconnues sont acceptées. Le détail donne le crédit et le lien « Photo et licence ». Sans photo, un dessin intégré existe pour certains monuments, sinon une icône et le nom du lieu. Les échecs de photos sont retentés après cinq minutes.

Le catalogue est conservé 24 heures, avec cache de trois villes sur l’appareil, six en mémoire, limite de requêtes et délai de reprise après erreur. Une réponse tardive ne peut pas remplacer la ville courante. Le dernier catalogue chargé et les repères intégrés restent disponibles sans connexion. Il ne s’agit pas d’une garantie d’exhaustivité ou d’ouverture à la visite.

L’encart « À découvrir » propose les lieux de la ville, même derrière le véhicule. Les 18 monuments dessinés dans le paysage gardent leurs coordonnées et leur projection selon le cap. Cette évolution ne transforme pas chaque monument européen en nouveau modèle dessiné en perspective.

## Sorties

Le réglage par défaut passe à une annonce à 1 km, puis une distance décroissante pour la seule prochaine sortie. Les anciens modes restent disponibles dans les réglages. Les bretelles motorway, trunk, primary et secondary portant des destinations sont lues, y compris lorsque le nœud n’a pas de numéro de sortie.

La distance est calculée sur les chaussées connectées et orientées du réseau OSM lorsqu’un raccordement fiable est trouvé. Une bretelle sur une autre chaussée déconnectée n’est alors pas retenue. Sans réseau exploitable, l’estimation géographique est marquée « ≈ ». Les destinations sont celles renseignées sur les bretelles, pas des villes inventées à proximité. La couverture dépend des données OSM et de la connexion ; une sortie non renseignée ne peut pas être garantie.

## Fréquentation personnelle

La carte de fréquentation est séparée de la circulation en direct. Un trajet enregistré compte une seule fois dans chaque zone d’environ 160 m, quelle que soit la quantité de points GPS ou le temps passé dans un bouchon.

| Passages | Couleur |
| --- | --- |
| 1 | Jaune clair |
| 2–4 | Jaune orangé |
| 5–9 | Orange |
| 10 et plus | Rouge |

L’échelle est fixe, indépendante de la période sélectionnée. Filtres : 7 jours, 30 jours, un an ou tout l’historique ; tous les conducteurs, un conducteur, ou les trajets sans conducteur renseigné. Un appui donne le nombre de passages et les premières/dernières dates dans la sélection. Les filtres conservent le cadrage, et « Tout voir » recadre l’ensemble.

Le calcul est découpé en lots et réutilise un cache par trajet. Un seul calque Canvas remplace les milliers de cercles SVG ; aucune couche de bouchons n’est ajoutée sur cette carte. La précision et la couverture restent celles des tracés conservés sur l’appareil, pas une reconstruction de trajets effacés.

## Vérification

- Tests des états de circulation, de l’absence de données et du sens de chaussée.
- Catalogue de 43 lieux : aucun perdu au défilement ou dans la pagination ; cache, dédoublonnage, réponse d’une ville précédente et contrôle des licences.
- Nationale avec bretelle nommée : distance routière courbe, annonce à 1 km, lecture des destinations et bretelle sans numéro de jonction.
- Fréquentation : répétitions GPS, période, conducteur, cache invalidé après modification et couleurs fixes.
- Captures du widget et de Leaflet exécutés dans Chromium, avec positions, météo, trajets et circulation simulés. Catalogue parisien et photos de démonstration provenant des API publiques.
- Les tests Java et la compilation native sont réalisés dans GitHub Actions ; le compilateur Java n’est pas installé dans l’environnement local de cette session.
