# Mise à jour 8.16

Demande : « Code tous » (améliorations retenues le 10/12 : 1, 2, 3, 4, 5, 6, 7, 10, et la partie manquante des 8, 9, 18).

Tout est dans `sources_assets/ameliorations816.js`, chargé en dernier. Chaque point se coupe dans Réglages › Aide et dépannage › Nouveautés à tester.
- 1 · Zones d'appui : un bouton de moins de 40 px réagit sur environ 48 px (zone invisible), sans changer son dessin.
- 2 · Taille du texte : Réglages › Apparence › Confort de lecture (Normal / Grand ×1,15 / Très grand ×1,3). Ça agrandit Trajets, Entretien, Jeux et Réglages ; l'accueil et le cadre Waze ne bougent pas.
- 3 · Stations : 3 grosses cartes (la moins chère, la plus proche, CB 24h/24) avec « Y aller ». Au-dessus de 10 km/h, il ne reste que ces 3 cartes.
- 4 · Dates : « 2026-12-03 » devient « mer. 3 », « hier », « auj. » ou « 3 déc. ».
- 5 · « Trafic indisponible » et « Adresse indisponible » ne s'affichent plus.
- 6 · Pleins, Mon carnet et Voyages vides : explication et gros bouton (« Ajouter un plein », « J'ai fait ma révision »).
- 7 · Entretien › Plan constructeur : « J'ai fait ma révision ». La date et le km sont remplis, ce qui est en retard ou bientôt dû est coché, un seul bouton valide tout, et c'est annulable.
- 8 · Plein (complète la 7.1) : on peut taper seulement le montant, les litres = montant ÷ prix de la station. Arrêté plus d'une minute à moins de 350 m d'une station connue alors que la jauge n'est pas lue : « Plein ici ? » (une fois toutes les 6 h par station).
- 9 · Cloche (complète « Le point au démarrage ») : elle apparaît en haut seulement s'il y a quelque chose. Les alertes sont triées rouge, puis orange, puis bleu, avec « Plus tard » (6 h).
- 10 · Annuler : effacer une intervention, un trajet, un plein, un endroit, une photo ou un raccourci se fait en un appui, et la barre « ANNULER » reste 5 s. Correction au passage : les interventions validées depuis le plan n'avaient pas d'identifiant, et « Suppr. » ne pouvait pas les effacer.
- 18 · Entretien : « Carnet sur un téléphone ». Un QR code ouvre le carnet et le plan sur le téléphone du garagiste, par le même serveur que le carnet de voyage.

Le 17 (mode garage) n'est pas refait : il existe déjà (Réglages › Système › Voiture prêtée, 8.05).

Vérifié : `npm test --prefix tests` (nouveau `tests/v816.cjs`) et captures dans Chromium.
Non vérifié sur l'autoradio : la taille du texte (`zoom` CSS) sur le WebView du K706, le QR du carnet (serveur du poste) et « Plein ici ? » (il faut une vraie station).
