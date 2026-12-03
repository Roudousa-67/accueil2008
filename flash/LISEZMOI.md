# فلاش سرعة (Flash Sor3a)

Version 3.0 : interrupteur général, étapes guidées, essai réel en arrière-plan, service au premier plan de type caméra (flash autorisé en arrière-plan), écoute directe de l’état d’appel, service d’accessibilité facultatif comme deuxième voie.

Version 2.0 : tout se règle séparément.

- **Appels** (téléphone, WhatsApp…) : motif propre (nombre de flashs par salve, durée allumé, durée éteint, pause entre salves), répété jusqu'au décroché ou raccroché, 60 s max.
- **Messages** : motif général (mêmes réglages + nombre de salves par message).
- **Par appli** (Snapchat, SMS, WhatsApp, Instagram…) : flash oui/non, et motif propre ou motif général. Boutons « tout activer / tout désactiver ».
- Préréglages de vitesse, boutons 1 à 5 flashs, bouton d'essai pour chaque motif, option « écran éteint seulement », puissance du flash quand le téléphone le permet (Android 13+).

Android 6.0 minimum. Fonctionne via l'accès aux notifications + l'autorisation « état du téléphone ». Aucune connexion Internet.

Construction : `ANDROID_HOME=… FLASH_KEYSTORE=… FLASH_PASS=… bash flash/construire.sh <sortie>` (plateforme 34, build-tools 36 : le d8 des build-tools 34 plante sur les classes compilées par Java 21). La clé de signature n'est pas dans le dépôt.
