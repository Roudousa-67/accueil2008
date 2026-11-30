# Villages, jardins et mémos locaux — révision de travail 7.76

Cette révision est préparée sur une branche locale pour validation visuelle. Elle ne modifie ni version.json ni la signature Android et ne publie pas d’APK.

## Résultat

- Un petit embranchement avec trois maisons individuelles et leurs parcelles apparaît occasionnellement dans les scènes village/campagne (motif de 1 400 m de distance parcourue dans le décor). Les rangées mitoyennes laissent la place nécessaire ; maisons, potagers et puits restent hors chaussée. Le tracé et les parcelles sont illustratifs, sans prétendre restituer le cadastre.
- Les mêmes murs, pignons, toits et ombres en perspective que les maisons de la révision 7.75 servent aux maisons individuelles ; les matériaux suivent les huit familles régionales déjà prises en charge.
- Printemps : jeunes pousses. Été : fleurs, plants de tomates et fruits verts/rouges, puits avec adulte tirant un seau (corde, bras et manivelle animés). Automne : tiges au repos et feuilles au sol. Hiver sec : terre nue sillonnée, sans enneigement automatique lié au seul calendrier.
- Pluie : terre sombre, flaques et rides. Forte pluie/orage : quelques dépressions détrempées dans les champs, hors chaussée. Neige : sol des jardins et plans de toiture blanchis, flocons du moteur existant. Les effets d’eau ne sont pas des observations d’inondation réelle et ne déclenchent aucune alerte.
- Dix fiches sourcées s’ajoutent au catalogue municipal dynamique, sans le limiter : Beffroi, Puits à Six Seaux, hôtel de ville d’Obernai ; cathédrale, Parlement et Petite France de Strasbourg ; Mont Sainte-Odile à Ottrott ; pain d’épices à Gertwiller ; musée du nougat à Montélimar ; caves Société à Roquefort-sur-Soulzon.
- Les fiches sont proposées à moins de 35 km à vol d’oiseau, avec priorité à la commune actuelle. La ville du lieu est indiquée pour les suggestions régionales. GPS périmé : aucun mémo prétendument local.
- Le carrousel conserve les lieux OSM de la ville et leur défilement de 12 secondes ; les repères illustrés alternent avec lui. Une fiche détaillée fournit le mémo, la distance à vol d’oiseau et un lien vers le site officiel pour les conditions de visite. Aucun horaire ni tarif variable n’est figé.
- Les fabriques répertoriées comme attractions touristiques peuvent être reconnues comme telles ; les usines ordinaires ne sont pas déclarées visitables.
- Correction des vignettes de monuments : utiliser l’atlas de la ressource enregistrée, plutôt que réutiliser les premières images de l’atlas historique.

## Sources des mémos, vérifiées le 30 novembre 2026

| Lieu | Source primaire |
| --- | --- |
| Obernai, Beffroi et hôtel de ville | https://www.obernai.fr/Fr/Divertir/Histoire-Patrimoine/Parcours-historique-Obernai.html |
| Puits à Six Seaux | https://www.tourisme-obernai.fr/Fr/Voir-faire/Obernai/Monuments-edifices.html?fiche=220000749 |
| Cathédrale de Strasbourg | https://www.visitstrasbourg.fr/decouvrir-strasbourg/les-incontournables/ |
| Parlement européen | https://visiting.europarl.europa.eu/fr/visitor-offer/strasbourg/hemicycle |
| Petite France | https://shop.visitstrasbourg.fr/visite/la-petite-france-un-quartier-plein-de-charme/ |
| Mont Sainte-Odile | https://www.tourisme-obernai.fr/Fr/Voir-faire/Autour-Obernai/Sites-visiter.html?fiche=258000592 |
| Gertwiller | https://www.lepalaisdupaindepices.com/ |
| Montélimar | https://www.nougatsoubeyran.com/fr/le-musee-du-nougat/ |
| Roquefort-sur-Soulzon | https://www.roquefort-societe.com/les-caves/ |

Les coordonnées et identifiants proviennent d’OpenStreetMap via Nominatim. Le point Gertwiller est le site Fortwenger, le Mont Sainte-Odile représente le site : aucun des deux n’est présenté comme une porte d’entrée précise. Aucune photo des offices de tourisme n’est intégrée dans l’APK ; les photos de référence servent uniquement à documenter les silhouettes. Les photos éventuelles du catalogue suivent le mécanisme Wikimedia avec auteur et licence préexistant.

## Ressource originale

`sources_assets/decor/local776.webp` : atlas transparent de quatre illustrations originales (Beffroi, Puits à Six Seaux, Parlement européen, Petite France). Généré avec l’outil intégré image_gen ; coordonnées de découpe dans `local776.json`. Ce sont des illustrations architecturales, pas des modèles 3D mesurés ni des reconstructions photographiques.

Prompt de production : atlas 2 × 2 de silhouettes architecturales isolées, fond transparent, matériaux réalistes et perspective 3/4 cohérente ; références officielles uniquement pour l’identité du Beffroi d’Obernai (tour carrée en grès rouge, galerie et flèche ardoise) et du Puits à Six Seaux (trois colonnes corinthiennes, dais octogonal) ; tour cylindrique vitrée et aile courbe du Parlement ; groupe de maisons à colombages et petit pont de la Petite France, sans eau ajoutée. Aucun texte ni logo.

## Validation

- 49 séries JavaScript, dont la nouvelle suite `villages776.cjs`, exécutées avec succès, puis suites ciblées réexécutées après corrections visuelles.
- Vérifications : fusion/dédoublonnage, conservation de 43 lieux supplémentaires, fiches géographiques et GPS périmé, source autorisée, vignettes de quatre atlas distinctes, rotation des repères, trois maisons hors chaussée, saisons, puits estival, pluie, neige et absence de jardins sur autoroute.
- Captures réelles du widget dans Chromium, avec GPS, météo et trafic simulés et ressources intégrées. Les captures des jardins représentent l’état après expiration de la bannière d’accueil temporaire ; le panneau dans le décor reste visible.
- Les tests natifs Java ne sont pas réexécutés : javac est absent de cet environnement. Aucun APK n’a été produit ou testé sur téléphone pour cette révision.

## Limites

Les huit familles d’architecture restent des styles représentatifs ; toutes les maisons d’Europe ne sont pas relevées individuellement. Le catalogue public découvre les lieux des autres communes selon sa couverture. Dix fiches éditoriales sont vérifiées ici : il n’existe pas encore un mémo artisanal rédigé pour chaque village de France ou d’Europe. La météo pilote un décor illustratif ; les parcelles détrempées ne remplacent pas une source d’alertes officielles.
