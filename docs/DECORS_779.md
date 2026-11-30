# 7.79 — publication des décors et réglages de proximité

Cette livraison rassemble les travaux préparés après la 7.66 : saisons, météo, cultures d’été, eau selon le lieu, immeubles et maisons régionaux en volume, jardins saisonniers, monuments et mémos locaux, affichage du trafic, ponts et tunnels cartographiés et roches en forêt. Les notes 7.72 à 7.78 décrivent leurs limites : styles représentatifs partagés, catalogue patrimonial non exhaustif, pas une reconstruction cadastrale.

## Ajustements demandés avant publication

- Six variantes de trains : avant/arrière pour une rame type TGV, type ICE et régionale. Les phares avant sont blancs et les feux de fin de train rouges. L’angle illustré dépend de l’orientation du franchissement. La circulation ferroviaire reste animée, sans position réelle des rames.
- Balises bleues lumineuses à la base des parois du tunnel, désactivables. Les issues restent signalées en vert ; des panneaux montrent les distances aux portes dessinées. Ils portent la mention « ISSUES · DÉCOR ». Ces distances sont celles du motif illustratif, sans localisation réelle d’issues ni calcul d’évacuation. Les balises bleues ne sont pas présentées comme des issues vertes.
- Carte de visite du widget uniquement lorsqu’au moins un lieu est dans le rayon choisi : 1 ou 2 km, 2 km par défaut. Distance approximative à vol d’oiseau affichée, aucun itinéraire de visite supposé. Hors rayon ou sans GPS récent : pas de carte vide. Option « Carte des lieux à proximité » pour la masquer. Le catalogue complet reste consultable dans les réglages ; les monuments du décor ne sont pas supprimés avec cette carte.

## Trafic déjà raccordé

`V740.trafficCheck` appelle TomTom Flow Segment Data avec la clé personnelle enregistrée dans les réglages. Un GPS de moins de 15 secondes et de précision annoncée au plus 60 m est requis. Le minuteur vérifie toutes les 30 secondes, mais chaque mesure est espacée d’au moins 120 secondes. Sans cap fiable ou à faible vitesse, le point courant est interrogé ; en roulant avec un cap, les points à 2 et 5 km dans cet axe sont interrogés. Ces points peuvent toucher une route voisine, particulièrement en virage : aucun itinéraire Waze à venir n’est extrait.

`Road772.status` compare vitesse mesurée et vitesse libre : ralenti sous 75 %, bouchon sous 50 %, fermeture distincte. Les traits orange/rouges dans le décor sont une indication globale issue de ces mesures, pas la géométrie exacte du bouchon. Les réponses périmées (3 minutes), absentes ou en erreur donnent « Trafic indisponible ». La carte Leaflet utilise séparément les tuiles géographiques TomTom, si activées.

La clé n’est pas intégrée aux sources publiques ni à l’APK. Elle doit être enregistrée sur l’appareil, avec les services TomTom autorisés et une connexion Internet. Les budgets locaux et les droits/quota du fournisseur peuvent interrompre les appels. Les tests simulés ne prouvent pas que l’appareil de l’utilisateur reçoit actuellement des données réelles.

Sources primaires consultées le 30 novembre 2026 :
- https://docs.tomtom.com/traffic-api/documentation/tomtom-maps/v1/traffic-flow/flow-segment-data
- https://www.atmb.com/preparer-mon-trajet/conduire-tunnel-du-mont-blanc/
- https://www.cetu.developpement-durable.gouv.fr/driving-in-tunnels-a1597.html?lang=fr

## Publication

La version Android préparée est 7.79, code 149. L’ancien workflow de publication 7.66 est remplacé par `publier779.yml` afin de ne pas réémettre une ancienne version. Il teste les sources, recompile le pont Android, utilise exclusivement les secrets de signature déjà configurés, vérifie le certificat contre la base vérifiée, publie le fichier signé puis le télécharge et le compare. `version.json` reste sur la dernière APK disponible jusqu’à cette vérification ; seul le workflow met ensuite à jour l’annonce et l’empreinte SHA-256. Aucune clé nouvelle n’est générée.

Les tests de proximité vérifient le masquage hors rayon, les seuils, l’option persistante, le catalogue conservé et les positions périmées. Les tests de rendu vérifient les variantes avant/arrière, les balises bleues et la nature illustrative des distances. Le paquet local non signé sert uniquement à contrôler l’assemblage ; il n’est pas proposé à l’installation. La compilation et la signature installables relèvent du workflow GitHub.
