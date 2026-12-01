# Mise à jour 7.67

`view3d767.js` : « Vue 3D réelle » du widget route, en option (coupée par défaut, `view3d767` = `decor` / `3d`).
- MapLibre (déjà dans l'appli, chargé à la demande) + style OpenFreeMap « Liberty » (gratuit, sans compte) avec les immeubles en 3D d'OpenStreetMap.
- Calque posé dans le widget route, sous la voiture et les infos (vitesse, météo, limitation) ; le décor dessiné est caché une fois la carte chargée.
- Caméra : centrée sur la position GPS, inclinée à 62°, zoom 17,2, dans le sens de marche (direction GPS au-dessus de 8 km/h), mouvement continu d'une seconde ; assombrie la nuit.
- Panne (pas de réseau, carte refusée, plus de 15 s sans chargement, pas de WebGL) : retour au décor dessiné, message une fois, nouvel essai après 5 min. Coupée quand l'écran est caché.
- Réglage : Réglages › Widgets › Vue voiture et route › « Vue du widget » (Décor dessiné / Vue 3D réelle), avec l'état de la carte.
Non vérifié sur l'autoradio (cartes bloquées dans l'environnement de test) : rendu réel des rues de Strasbourg, fluidité sur le K706, consommation 4G.
