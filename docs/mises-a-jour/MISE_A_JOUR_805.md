# Mise à jour 8.05

Demande : les 13 fonctions acceptées, « tout d'un coup ».
- `nouveau805.js` : endroits mémorisés (⭐ sur le widget route), budget réel sur 12 mois (Trajets › Bilan), suivi moteur 1.2 PureTech (Entretien › Moteur), mode voiture prêtée avec code (Système › Voiture prêtée), copie hebdomadaire sur clé USB et « Tout récupérer », profil selon le téléphone Bluetooth (page Profils), compteur 4G (Système › Stockage).
- `voyage805.js` : Trajets › Voyages (Mes voyages · Mes endroits · Péage ou pas), guide du coin (Wikipédia), parkings proches (OpenStreetMap + places libres de l'Eurométropole de Strasbourg).
- `distant805.js` : télécommande musique des passagers (volume plafonné, verrou 🔒), cartes 3D hors ligne (OpenFreeMap, mode OpenStreetMap seulement), import par QR (couleur, fond, contacts favoris sur l'icône Téléphone).
- `Extra805.java` : volume, Bluetooth, 4G, réseau Wi-Fi, clé USB. `LocalTransfer738.java` accepte les fichiers JSON de l'appli.
- `docs/jeux.html` : onglets « Télécommande » et « Le coin » ; `docs/envoi.html` : page thème et contacts.

Sources : courroie 1.2 PureTech, 6 ans ou 100 000 km (note Stellantis reprise par L'argus) ; occupation des parkings : data.strasbourg.eu.
Vérifié : `npm test --prefix tests` (dont `tests/v805.cjs`), compilation Java avec classes factices, captures dans Chromium.
Non vérifié sur l'autoradio : Bluetooth visible par Android, volume, clé USB, champs exacts des données de Strasbourg, téléchargement massif des tuiles.
