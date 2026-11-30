# 7.83 — retour au masque d’origine et raccord du paysage

La 7.82 n’a pas rétabli le masquage Waze sur l’autoradio. Cette livraison revient au mécanisme de la version 7.66 demandée comme référence antérieure.

## Comparaison avec les fichiers effectivement publiés

Les fichiers assets/v740.js et assets/v47.js de l’APK 7.66 sont identiques aux sources de son tag. Le seul fichier Java modifié entre la 7.66 et la 7.82 était Display743.java, pour l’appel de l’application compagnon. Il est remis à l’identique.

La livraison utilise exactement classes3.dex extrait de l’APK 7.66, et non une recompilation supposée équivalente. Le workflow compile d’abord les sources puis vérifie que tout module_GPS_java est identique au tag 7.66. Il télécharge l’APK de référence et vérifie son SHA-256 avant d’en extraire le pont ; l’empreinte du pont est vérifiée séparément. Toute différence arrête la publication.

APK 7.66 SHA-256 : b22e7bddf446a7bf28261b63eb4b2041287e079af2e00b184fad202d6505ed4c
Pont Android SHA-256 : 0a6b295ad1fcee05767a8d39eadc09056bea3b113bbb4cc9627ac2ac676e9d80

## Déclenchement

L’appel retrouve l’intention et la séquence de l’application compagnon noire de la 7.66. Le blocage par document.hidden introduit dans la 7.82 est retiré : sur un autoradio, la fenêtre Waze peut avoir le focus alors que l’utilisateur touche un bouton de l’accueil. Les changements de page et les anciens menus déclenchent le même masque. Les réglages de désactivation et les fenêtres déjà ouvertes restent reconnus. Le retour attend la fin de la séquence et s’annule si l’utilisateur a changé à nouveau de page.

Les tests JavaScript contrôlent notamment un clic sur Réglages avec document.hidden à true. Le masquage effectif d’une fenêtre du fabricant ne peut être confirmé que sur l’autoradio. Une application compagnon absente est toujours signalée par le chemin d’origine.

## Couleurs derrière le monument

Les collines utilisaient des verts fixes, tandis que le sol de campagne avait déjà sa palette saisonnière. Les reliefs utilisent maintenant la couleur du sol de la scène, éclaircie progressivement vers le lointain. Leur partie sous l’horizon n’est plus peinte en bande indépendante. La neige et la nuit entrent dans la palette. Aucun fond rectangulaire n’est ajouté aux images des monuments.

La 7.83 garde les autres fonctionnalités, la clé TomTom et les préférences. Code Android 153, signature d’origine et annonce après publication et comparaison du fichier téléchargé.
