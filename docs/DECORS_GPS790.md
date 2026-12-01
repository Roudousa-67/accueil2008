# Décors de la vue GPS 7.90

Le moteur conserve la perspective de la 7.89 et la géométrie des routes disponibles. Le GPS et les données de route doivent être valides ; sinon, le décor classique prend le relais. Ce n’est pas un moteur de calcul d’itinéraire et aucune sortie Waze n’est anticipée.

## Ajouts

- Ville : façades issues des atlas régionaux existants, hauteurs variées, tours, commerces, cinéma, mairie et accès au métro illustratifs ; parkings et voitures stationnées, arbres, bancs, massifs, lampadaires et silhouettes de piétons avec mouvement de marche.
- Village : maisons régionales plus petites, végétation et mobilier.
- Campagne : rangées d’arbres, haies, clôtures et fermes en complément des champs existants.
- Forêt : plusieurs rangées d’arbres de hauteurs différentes et arbustes.
- Autoroute : arbres en retrait, lisières, arbustes et bornes en complément des glissières.

Les façades et équipements sont des décors représentatifs, pas une reconstruction des commerces ou bâtiments présents à l’adresse réelle. Les saisons et la nuit modifient les arbres, fleurs et éclairages. Les préférences existantes de détails, architecture et équipements sont réutilisées.

## Placement et coût

Les lots utilisent la distance le long du tracé, avec graine stable. Le calcul d’implantation est mis en cache par tronçon de 80 m, scène, profil régional, réglages et disponibilité des atlas. Le dessin trie les objets selon leur profondeur réelle dans la caméra, même dans un virage. Les sprites sont issus des atlas déjà embarqués : aucun nouveau téléchargement de décor.

Les emprises sont écartées du tracé, des autres rues connues au même niveau, des branches et de l’anneau du rond-point. Les trottoirs sont dessinés avant les branches pour ne pas effacer ces dernières. Les objets dont l’emprise ne tient pas sont omis.

## Validation

`tests/roadside790.cjs` couvre les cinq contextes jour/nuit, stabilité d’implantation, réglages, variété, dégagement d’un virage et des branches, GPS périmé. `tests/ronds789.cjs` conserve les contrôles de raccord et de trajectoire sur l’anneau. Les rendus de démonstration exécutent le moteur avec les vrais atlas embarqués et une position GPS simulée. La fluidité sur l’autoradio et la couverture de sa position doivent être confirmées sur l’appareil.
