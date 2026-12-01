# Virages 7.93

La voiture utilise désormais sa propre trajectoire, distincte du suivi de caméra. Sur une même voie, les angles de la ligne cartographique sont raccordés par des courbes quadratiques et le décalage de voie utilise la bissectrice du virage. Les anneaux de ronds-points conservent leur géométrie.

Lorsqu’un changement de rue est réellement reconnu par le GPS, un raccord cubique part de la dernière position affichée pour rejoindre la rue empruntée. Il est autorisé seulement entre voies partageant une jonction proche, du même réseau chargé. Les points du raccord doivent rester dans l’emprise des chaussées avec une marge latérale de 0,95 m. Le raccord suit la progression GPS, pas un minuteur indépendant ; il ne devine aucune sortie future. Un saut important de position ou un GPS périmé réinitialise l’état.

L’orientation de la carrosserie utilise la tangente de sa trajectoire, au lieu du point situé 9 m devant la voiture. La caméra suit séparément avec un retard amorti et une vitesse angulaire bornée. Le cadre du véhicule garde un gabarit métrique stable : la projection des bords de voie ne le fait plus rétrécir quand la caméra est de biais. Le curseur de taille existant est conservé.

Deux vues voisines de l’atlas 360° sont mélangées pour éviter les paliers de 15°. La hauteur de contact des roues est ajustée selon les vues ; le mode manuel enlève le mélange automatique et restaure le sprite original. Le rendu repose toujours sur les données routières disponibles, sans promesse de trajectoire mesurée au centimètre ni d’animation mécanique des roues directrices.

vehicle793.cjs contrôle la continuité de tangente, le changement de rue, l’emprise, la position géographique, le gabarit stable, les poids du mélange et le retour au mode manuel/repli. render793.cjs compare droite et gauche avec exactement les mêmes positions GPS sur la 7.92 et la version modifiée. Les aperçus sont agrandis, avec positions et géométrie de test ; fluidité réelle sur l’autoradio à confirmer.

Le pont Android et le masque Waze sont conservés. Signature d’origine réutilisée par le processus de publication.
