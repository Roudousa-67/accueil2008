# Ronds-points et virages dans le décor en perspective

La demande porte sur la vue conducteur en perspective, et non le prototype de plan vu de dessus de la PR 43. Cette livraison ne reprend pas ce plan.

La vue GPS reprend les géométries routières déjà chargées. L'entrée peut rejoindre n'importe quel sommet d'un anneau cartographié fermé. Le rond-point est dessiné avec une couronne, un îlot central et les branches connectées du même niveau. La géométrie statique est mise en cache entre les images. Les voitures suivent la position projetée sur la voie ; l'angle du sprite accompagne la courbe. Aucun choix de sortie de Waze n'est prédit : la nouvelle route est déterminée par les observations GPS.

Les arbres illustrés de l'application sont réutilisés ; ils ne sont pas des arbres réellement localisés. Pas d'arbres décoratifs posés sur la couronne.

Contrôles : tests/widget728.cjs (49 contrôles), tests/ronds789.cjs (raccord sur sommet interne, quatre positions sur la couronne, branches, GPS périmé), tests/restauration783.cjs. Les captures exécutent le moteur avec les données et le sprite réels du projet, en utilisant des positions et une géométrie de test. Elles ne prouvent pas le comportement sur le matériel de l'utilisateur.

Le module Waze, les jeux, la clé TomTom et la signature d'origine sont conservés. Version 7.89, code 159.
