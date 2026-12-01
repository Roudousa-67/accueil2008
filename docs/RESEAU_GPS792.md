# Carte du réseau en perspective — 7.92

## Réseau et position
La vue GPS reprend toutes les voies carrossables chargées au même niveau, sans noms de rues. La largeur utilise width, puis lanes, puis un modèle de classe (ruelles de service 2,8–3,4 m). Les sommets partagés forment les carrefours ; trottoirs, chaussées et marquages sont dessinés en couches, les lignes s’interrompent aux jonctions. Les rues privées sont représentées sans recommandation de les emprunter. Les routes piétonnes ne deviennent pas des voies automobiles.

La voiture suit la rue reconnue par le GPS, avec un décalage sur la voie de droite sur les chaussées à double sens assez larges. La caméra est relevée dans ce mode pour lire les branches et accompagne progressivement les changements de direction. Les règles de correspondance GPS restent celles de Road723 ; aucun itinéraire ni choix futur n’est extrait de Waze. Les ronds-points conservent leur couronne et leur îlot.

L’affichage est limité à 100 rues proches et 20 voies ferrées, avec culling à environ 270 m. Les ruelles de service sont demandées dans un rayon de 350 m, les allées de parking dans 100 m, les rails dans 450 m et les passages dans 350 m. Les réponses déjà chargées restent mises en cache ; le repli classique reste actif si le GPS ou la géométrie manque. Les grands axes autoroutiers gardent leur vue précédente avec les bretelles et ouvrages 7.91.

## Décors
Les lots des quartiers sont ancrés sur les identifiants des voies et la distance le long de celles-ci. Maisons, tours, commerces, lampadaires, bancs, massifs et silhouettes animées se placent hors des emprises de toutes les rues et des rails connus. Les îlots de ronds-points restent libres. Les façades restent des volumes rigides avec des murs verticaux. Le décor est représentatif et n’est pas une copie des bâtiments réels.

## Passages à niveau
Les rails et les panneaux fixes apparaissent sur un nœud de passage à niveau proche d’une rue et de rails du même niveau, ou un sommet partagé traversant réellement la rue. Un tram longitudinal n’engendre pas des passages à niveau à chaque sommet. Les barrières et feux ne sont pas annoncés comme ouverts, fermés ou actifs : aucune donnée en direct n’est disponible. Les croisements à un autre niveau relèvent des ouvrages 7.91.

## Saisons et météo
Le réglage saison existant (ou le mois en automatique) choisit les feuillages, fleurs, pétales et feuilles. Hiver ne signifie pas automatiquement neige. Les codes météo déjà fournis par Open-Meteo pilotent la pluie légère/forte, les nuages, le brouillard, la chaussée humide, les reflets nocturnes et la neige des toits/bordures/arbres. Les effets ne mesurent pas l’adhérence ni l’accumulation réelle sur une rue. Aucun éclair clignotant n’est ajouté. Les données météo sont celles de l’application, avec leurs délais d’actualisation.

## Contrôles
network792.cjs : quatre branches avant la bifurcation, entrée dans une ruelle, emprises des bâtiments, passages à niveau, tram parallèle, données périmées, saisons et intensité de pluie. render792.cjs : dix images exécutant le moteur et les atlas embarqués avec GPS de test ; option ANIMATE792 pour générer une suite animée d’entrée dans une ruelle et de changements saisonniers/météo. Les images sont des rendus de test, pas une capture de l’autoradio. Fluidité et couverture restent à confirmer sur l’appareil.

Le module Android et le masque Waze sont conservés. Le processus de publication réutilise la clé de signature d’origine.
