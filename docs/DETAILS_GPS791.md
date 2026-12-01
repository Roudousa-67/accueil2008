# Détails GPS 7.91

La route et les ouvrages utilisent la géométrie disponible, les bâtiments et les détails de nature restent des illustrations. Aucun itinéraire n'est extrait de Waze. GPS et données frais requis ; repli classique conservé.

## Autoroute et ponts
Les bretelles motorway_link/trunk_link raccordées au tracé sont dessinées avec leurs courbes. La glissière s'ouvre à l'amorce et reprend après ; la bretelle possède ses rails en retrait de l'entrée. Une continuation unique de même classe prolonge la route principale au-delà d'une sortie, tandis que le GPS sélectionne la bretelle quand on la prend. Aux bifurcations ambiguës entre deux axes principaux, aucun choix n'est inventé.

Ponts : seuls les tags bridge et les niveaux cartographiés autorisent un ouvrage. La route portée reçoit un tablier et des garde-corps. Un ouvrage supérieur croisant la route reçoit un tablier, une sous-face, des appuis hors voies et des raccords. Un passage au même niveau ne devient pas un pont. Hauteur de 7 m et style indicatifs, sans promesse de reconstruction de l'ouvrage réel. La rame ferroviaire reste une illustration entière, sans rotation ni raccord de photos.

## Campagne
Bande herbeuse de bordure puis cultures entre 16 et 60 m (22 m sur autoroute). Les arbres sont en bordure ou au-delà des champs, les fermes en arrière-plan. Cultures par saison : jeunes pousses au printemps, hauteur adulte en été, chaumes en automne, sol au repos en hiver. Tracteurs en activité illustrative hors hiver, épouvantails, corbeaux autour des parcelles en été/automne et de jour.

## Forêt
Arbres regroupés sur plusieurs rangées, première lisière rapprochée sans empiéter sur les voies. Rochers, falaises occasionnelles, petites clairières avec rondins et chemins latéraux. Les reliefs décoratifs respectent le réglage de rochers. Ces chemins ne sont pas un guidage vers une piste réelle.

## Maisons
Volumes rigides ancrés dans le monde, façades et retours projetés, arêtes verticales. La caméra suit le cap de la route ; les façades changent de perspective sans tourner ni se pencher comme une image plate. Atlas régionaux existants réutilisés pour les textures.

## Vérification et limites
Les tests details791 couvrent la continuation d'autoroute, ouverture/reprise de rails, pont dessus/dessous, niveaux, champs libres, saisons, densité forestière et murs verticaux. Le rendu render791 exécute le moteur avec les atlas embarqués et huit scènes GPS simulées ; les images sont jointes à la release. Tests complets et signature d'origine exigés avant publication. Le module Android et le masque Waze sont conservés. Fluidité et couverture à confirmer sur autoradio.
