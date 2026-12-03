# فلاش سرعة (Flash Sor3a)

Appli Android séparée du lanceur : le flash arrière clignote à l'arrivée d'un appel (jusqu'à ce qu'on décroche ou raccroche, 60 s max) ou d'une notification de message (SMS, WhatsApp…), à la vitesse choisie : durée allumé et durée éteint de 30 à 1500 ms, 4 préréglages, nombre de clignotements par message, option « écran éteint seulement », bouton d'essai.

Android 6.0 minimum. Fonctionne via l'accès aux notifications + l'autorisation « état du téléphone ». Aucune connexion Internet.

Construction : `ANDROID_HOME=… FLASH_KEYSTORE=… FLASH_PASS=… bash flash/construire.sh <sortie>` (build-tools et plateforme 34). La clé de signature n'est pas dans le dépôt.
