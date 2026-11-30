# 7.81 — TomTom sans ressaisie

À la demande explicite du propriétaire du dépôt, la clé TomTom fournie précédemment est livrée dans les sources publiques et dans l’APK. Cette décision facilite le démarrage mais expose cette clé aux utilisateurs et aux lecteurs du dépôt. Les plafonds locaux ne protègent pas le quota du compte contre d’autres applications.

La configuration se charge après le stockage et avant les services TomTom. Elle initialise seulement un appareil sans clé déjà enregistrée. Les changements de version conservent la préférence existante. L’effacement explicite bloque l’initialisation jusqu’à une restauration volontaire. Les champs restent masqués et les erreurs sont expurgées.

Tests : démarrage sans saisie, stockage immédiat, redémarrage, priorité à une autre clé, effacement persistant, restauration et ordre de chargement. Aucun appel réel de TomTom n’est effectué dans les tests automatisés.

Version Android 7.81, code 151 ; signature d’origine et annonce après vérification du fichier téléchargé. Les décors de la 7.80 sont conservés.
