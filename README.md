# Accueil 2008 GT

**Lanceur Android personnel · Version 8.18 · Peugeot 2008 GT Line**

[Télécharger l’APK 8.18](https://github.com/Roudousa-67/accueil2008/releases/download/v8.18/Accueil2008GT_v8.18.apk) · [Notes de version](https://github.com/Roudousa-67/accueil2008/releases/tag/v8.18)

Empreinte SHA-256 de l’APK 8.18 : `e443524a0ef4ba3d67eb0d9ddb8e3c7b06dfd22b0a3fa1ec0dd6785c833aedf0`

Accueil 2008 GT est un lanceur Android personnalisé développé pour le projet Peugeot 2008 GT Line. Il réunit l’accès au GPS, la musique, un décor de route animé, les informations disponibles du véhicule et les réglages sur un même écran.

L’application est un projet personnel. Ce n’est pas une application officielle Peugeot, Waze ou Google.

**Version présentée : 8.18.** La version annoncée aux appareils est toujours celle de `version.json`. La 8.18 est publiée avec la signature d’origine. La clé privée ne figure ni dans ce dépôt ni dans la release.

## Nouveautés 8.18 — onglet Applis et Mes stats

Détails et limites : [MISE_A_JOUR_818.md](docs/mises-a-jour/MISE_A_JOUR_818.md).

- **Nouvel onglet Applis** : papiers de la voiture, radios Internet, livres audio, grand départ, Wi-Fi des passagers, autour de moi.
- **Trajets › Mes stats** : meilleurs temps, grille jour × heure, types de route, comparaison avec l’an dernier, temps moteur au ralenti, courbe du kilométrage, export CSV.
- **Revoir et Souvenir d’un trajet** : le tracé se redessine, et une carte souvenir (image 1200 × 675) à récupérer sur le téléphone par QR.
- **Entretien › Dossier** : photos ou PDF joints à chaque intervention, fiche technique à remplir et à cocher (rien n’est prérempli).
- **Plein soleil** : contraste et luminosité de l’application en un appui (pas de Waze).
- **Compteur 4G** de l’application, **bilan du mois** proposé par la cloche du 1er au 7, musique retenue par profil, animation des pages au choix, consommation en L/100 km ou en km/L partout.

Chaque fonction de la 8.18 se coupe dans Réglages › Aide et dépannage › Nouveautés à tester.

## Nouveautés 8.17 — Trajets refait, démarrage plus rapide

Détails et limites : [MISE_A_JOUR_817.md](docs/mises-a-jour/MISE_A_JOUR_817.md).

- Trajets refait : période Semaine / Mois / Année / Tout, 4 chiffres en haut (km, temps au volant, carburant en €, consommation moyenne), chaque trajet avec son tracé, fiche complète en un appui.
- Démarrage plus rapide : les planches d’images du décor ne sont lues qu’à la demande et décodées en fond ; changement d’onglet plus léger.

## Nouveautés 8.16 — confort d’utilisation

Détails et limites : [MISE_A_JOUR_816.md](docs/mises-a-jour/MISE_A_JOUR_816.md).

- Boutons plus faciles à toucher (zone d’appui d’environ 48 px), taille du texte Normal / Grand / Très grand, dates lisibles (« mer. 3 », « hier », « auj. »).
- Stations : les 3 meilleures en grosses cartes (moins chère, plus proche, CB 24h/24) avec « Y aller ».
- « J’ai fait ma révision » en un bouton, plein en tapant seulement le montant, cloche des alertes, « Annuler » pendant 5 s après un effacement, carnet d’entretien sur le téléphone du garagiste par QR.

## Captures — vraies images de l’application

Les images ci-dessous viennent du dépôt. Leur nature est indiquée dans chaque légende : photo réelle, capture réelle de l’écran, ou rendu calculé par le moteur de décor. Aucune image générée par IA n’est utilisée ici.

### L’écran d’accueil, capture réelle

![Capture réelle de l’écran d’accueil : Waze, musique, 0 km/h, limitation 50, 12° et orage, 17 Rue Les Trois Roses, carburant 34,0 L pour 586 km](sources_assets/previews/theme_160.jpg)

*Capture réelle de l’écran d’accueil (14 novembre 2026, 22:17). À gauche le cadre Waze, au centre la musique (« Aucune musique — Lance Spotify ou YouTube… »), à droite la vitesse, la météo et l’adresse, en bas les raccourcis GPS, Musique, Téléphone, Radio, CarPlay / AA, Ma voiture, Réglages et Applis. Ce n’est pas une maquette : c’est l’application telle qu’elle s’affiche.*

![Même écran d’accueil, en petit format : 48 km/h à Strasbourg](sources_assets/previews/theme_150.jpg)

*Même écran d’accueil, en petit format. La voiture est à 48 km/h à Strasbourg, 14°.*

### Dans la voiture, photos réelles

![Photo réelle de l’installation, fournie par l’utilisateur avant la 7.21](docs/images/01-installation-reelle.jpg)

*Photo réelle de l’installation, de nuit. Le lanceur affiche le décor et les raccourcis, tandis que Waze occupe une zone à côté, avec 36 km/h, la limitation 50 et « Avenue Pierre Corneille ». Cette photo montre une version antérieure à la 7.21 ; elle ne prouve pas le fonctionnement des nouvelles options sur le poste.*

![Image extraite de la vidéo réelle fournie, antérieure à la 7.21](docs/images/02-extrait-video-reelle.png)

*Extrait de la vidéo d’utilisation réelle : 44 km/h, 11° à Kehl, panneau « KEHL », Waze à droite et le décor de route à gauche. Les panneaux visibles correspondent à l’ancienne version filmée ; ils ne sont pas une illustration des corrections 7.21.*

### Le décor animé, rendus du moteur Canvas — pas des captures

![Rendu du décor ville 7.21 avec le sprite d’origine](docs/images/03-rendu-ville-721.png)

*Exemple du décor « Ville », calculé par le moteur Canvas 7.21 et affiché avec le sprite de voiture d’origine. Les options sont activées pour la démonstration. « VILLE — APERÇU » n’est pas une localisation réelle. Ce rendu isolé ne montre pas l’interface complète ni Waze.*

![Rendu du décor village 7.21 avec le sprite d’origine](docs/images/04-rendu-village-721.png)

*Exemple du décor « Village » à une heure de démonstration, avec maisons, végétation et panneau sur le côté. Les bâtiments et le paysage sont décoratifs ; ils ne reproduisent pas les lieux traversés.*

![Rendu autoroute de nuit 7.21 avec le sprite d’origine](docs/images/05-rendu-autoroute-721.png)

*Exemple du décor « Autoroute », de nuit et sous une pluie de démonstration. Les véhicules opposés sont représentés sur la chaussée séparée. Le trafic dessiné n’est pas une détection des véhicules réels.*

![Décors jour et nuit : autoroute, ville, village et forêt, à 14 h et à 23 h](docs/images/widget-jour-nuit.png)

*Rendus du moteur de décor, jour et nuit, pour l’autoroute, la ville, le village et la forêt. Ce sont des illustrations calculées par le code, pas des captures de l’autoradio.*

**À compléter :** il n’y a pas encore de capture réelle de l’onglet Applis 8.18 ni de la 8.18 dans le dépôt. Les captures des pages Applis, Mes stats, Recherche, Décor, Téléchargement et Stockage seront ajoutées après un essai sur l’autoradio. Aucun faux écran de ces pages n’est utilisé ici.

## Applications et fonctionnalités

Toutes les applications et fonctionnalités ci-dessous existent dans le code de la version 8.18 (`sources_assets/`) ou dans les notes de version. Quand une fonction dépend du matériel, du réseau ou d’un service, c’est indiqué. Les nouveautés se coupent dans Réglages › Aide et dépannage › Nouveautés à tester.

### 1. Accueil

L’écran d’accueil donne accès aux fonctions du poste et aux applications choisies. La disposition est personnalisable : les éléments se placent et se redimensionnent, se regroupent et s’organisent sur plusieurs pages. La barre d’applications peut être compacte pour laisser davantage de place au GPS.

**Où régler :** Paramètres → Écran d’accueil → Barre d’applications. La hauteur de la barre Accueil possède aussi son réglage dédié.

### 2. GPS et navigation — cadre Waze

Le cadre GPS permet de choisir une application Android installée, par exemple Waze ou Google Maps. Le réglage du cadre et son positionnement appartiennent au lanceur ; la carte, les recherches et le guidage appartiennent à l’application GPS choisie. Le GPS est masqué hors Accueil puis restauré au retour, et la tâche existante est reprise quand Android l’autorise.

La détection routière se fait par géométrie, cap et précision, sans déduire une autoroute de la vitesse seule. Les panneaux de ville, village et autoroute affichent le nom de la localité à partir de la position GPS et des données cartographiques disponibles ; sur autoroute, il peut s’agir d’une localité proche, pas nécessairement de la prochaine sortie ni d’une ville située devant le véhicule. L’adresse (adresse, code postal et ville) est maintenue sur une ligne discrète au bas de la route, selon le délai choisi.

**Où régler :** Paramètres → Navigation → Cadre GPS, puis Panneaux et localités (actualisation, taille, distance au bord de la route, fréquence de passage).

**Limites :** l’ouverture intégrée dépend du firmware, de la version Android et des permissions du poste. La présence du cadre ne garantit pas que toutes les applications GPS pourront y être intégrées sur tous les autoradios. Le plein écran reste une possibilité quand le cadre n’est pas pris en charge. Une position GPS récente et une connexion Internet sont nécessaires aux recherches de localités.

### 3. Décor animé et voiture 3D

Un décor de route animé dessine la voiture, la route, les panneaux, les paysages, le ciel et la météo. 39 options (D04 et D13 à D50) sont rangées en cinq rubriques — Voiture, Route, Paysages, Ciel et météo, Animation et panneaux — chacune avec son interrupteur. Elles sont désactivées au départ pour conserver le décor précédent jusqu’au choix de l’utilisateur. Un aperçu local permet de comparer ville, village, campagne, forêt et autoroute, à plusieurs heures et météos, avec des données de démonstration.

Le soleil, la lune et le ciel progressif utilisent l’heure et, si disponible, un GPS récent ; sinon, un rythme indicatif est utilisé. Leur projection ne suit pas le cap réel du véhicule. Le modèle 3D de la voiture a été compressé à 1,496 Mo en 7.25. Les planches d’images du décor (6 Mo chacune une fois décodées) ne sont lues qu’à la demande depuis la 8.17.

**Où régler :** Paramètres → Navigation → Décor, Décor de la route, Panneaux et localités. Le détail des 39 options est dans la section 5 de l’ancien README ci-dessous.

**Limites :** le décor est décoratif. Il ne reproduit pas les virages du GPS, ne mesure pas la pente réelle et ne détecte ni les ponts ni les véhicules réels.

### 4. Musique et radios

- **Musique :** pochette floutée en fond de l’accueil pendant la lecture, égaliseur animé sur le widget musique, logos des radios quand la radio n’envoie pas d’image, mode concert à l’arrêt (pochette, titre et égaliseur en grand après 30 s à l’arrêt ; il disparaît en roulant). La dernière musique est retenue par profil et relancée quand on change de profil (8.18).
- **Radios (onglet Applis, 8.18) :** 10 flux Radio France en direct, plus une recherche dans l’annuaire radio-browser.info, avec favoris. La musique d’une autre application est mise en pause pendant l’écoute.
- **Livres audio (onglet Applis, 8.18) :** livres LibriVox en français (archive.org), avec chapitres et reprise à la seconde près. Lecture en ligne : les fichiers audio ne passent pas par le transfert, qui n’accepte que photo, PDF et GPX.

**Limites :** les flux radio, archive.org et radio-browser n’étaient pas joignables depuis la machine de test ; la lecture audio reste à confirmer sur l’autoradio.

### 5. Téléphone, Radio, CarPlay / Android Auto

Les raccourcis du bas de l’accueil ouvrent les applications du poste : GPS, Musique, Téléphone, Radio, CarPlay / AA, Ma voiture, Réglages et Applis. Les applications ouvertes appartiennent au poste et à Android, pas au lanceur : le lanceur ne fournit ni la téléphonie, ni CarPlay, ni Android Auto.

### 6. Ma voiture — informations du véhicule

Les informations du véhicule sont affichées lorsqu’elles sont reçues et exploitables. Selon le poste et le boîtier, cela peut concerner la vitesse, le carburant, l’autonomie ou certains états. Un diagnostic (Système → Diagnostic · Performances) montre le délai du premier rendu, les FPS de la route, la moyenne CPU de dessin, la mémoire JavaScript si la WebView la fournit, et les tâches d’affichage. L’apprentissage et le diagnostic aident à identifier ce qui arrive réellement ; ils ne créent pas les capteurs manquants.

**Limites :** la référence, le protocole et les signaux réellement transmis par le boîtier CAN restent à confirmer. La présence d’un lecteur dans le code ne prouve pas que toutes les données arrivent sur ce véhicule. Une valeur manquante ne doit pas être décrite comme une mesure réellement obtenue.

### 7. Trajets et Mes stats

**Trajets (refait en 8.17) :** période Semaine / Mois / Année / Tout, et 4 chiffres en haut (km, temps au volant, carburant en €, consommation moyenne). Chaque trajet est une carte avec son tracé, « Hier · 22:02 » et « Strasbourg → Saverne » (la ville ; l’adresse complète reste dans la fiche). À droite : km par jour sur 7 jours et trajets fréquents (au moins 2 fois). Un appui ouvre la fiche : grand tracé, adresses, distance, durée, vitesse moyenne et max, consommation et coût. « Recherche avancée » ramène l’ancienne liste avec tous ses filtres.

**Mes stats (8.18) :** dans Trajets › Stats. Meilleurs temps sur un trajet fait au moins 3 fois (toast « Record » à la fin d’un trajet), grille jour × heure, types de route (mesurés à partir de maintenant, décor automatique seulement), ce mois contre le même mois l’an dernier, temps moteur au ralenti (régime > 400 tr/min, sinon tension > 13,2 V, à l’arrêt ; 0,6 L/h réglable), courbe du kilométrage (relevé du compteur chaque jour + trajets + carnet), export CSV envoyé au téléphone par QR.

**Dans la fiche d’un trajet (8.18) :** « Revoir » (le tracé se redessine) et « Souvenir » (image 1200 × 675 dans une page à récupérer par QR).

**Limites :** les tracés enregistrés ne gardent que les positions (pas l’heure ni la vitesse de chaque point), donc pas de graphique de vitesse le long du trajet ni de liste des arrêts. Les traces GPS ne sont pas incluses dans la sauvegarde des réglages.

### 8. Stations et carburant

La page Trajets › Stations montre les 3 meilleures stations en grosses cartes (la moins chère, la plus proche, CB 24h/24) avec « Y aller » ; en roulant, au-dessus de 10 km/h, il ne reste que ces 3 cartes. Pour chaque station : « Rentable ? » calcule ce que coûte la station trajet aller-retour compris (distance par la route, OSRM ; sinon vol d’oiseau + 30 %, « ≈ »), logos des enseignes, services lisibles (WC, boutique, lavage, gonflage, café/resto, DAB, recharge…), filtre par enseigne, stations préférées et stations où un plein a déjà été fait.

**Pleins :** on peut taper seulement le montant, les litres sont calculés (montant ÷ prix de la station). Arrêté plus d’une minute à moins de 350 m d’une station connue alors que la jauge n’est pas lue, l’application propose « Plein ici ? » (une fois toutes les 6 h par station).

### 9. Entretien

- **Plan constructeur :** échéances et opérations dues. « J’ai fait ma révision » remplit la date et le km, pré-coche ce qui est en retard ou bientôt dû, et valide tout en un seul bouton ; c’est annulable.
- **Dossier (8.18) :** photos ou PDF joints à chaque intervention, fiche technique à remplir et à cocher (rien n’est prérempli).
- **Carnet sur un téléphone :** un QR code ouvre le carnet et le plan sur le téléphone du garagiste, par le même serveur que le carnet de voyage.
- **Mode voiture prêtée :** Réglages › Système › Voiture prêtée (8.05).

Les échéances génériques ne remplacent pas le carnet adapté au véhicule réel. Les données d’entretien, les échéances, les pleins et les historiques doivent être interprétés selon leur source : saisie de l’utilisateur, calcul de l’application ou information reçue.

### 10. Voyages

Trajets › Voyages regroupe Mes voyages, Mes endroits et Péage ou pas : carnet de voyage, guide du coin (Wikipédia), comparaison péage ou nationale, parkings proches. Les pages vides (Pleins, Mon carnet, Voyages) expliquent à quoi sert la page et proposent un gros bouton.

### 11. Onglet Applis (8.18) — en détail

Nouvel onglet à côté de Jeux (`sources_assets/applis818.js`). Tout passe par la 4G de l’autoradio ; rien n’est envoyé ailleurs que vers les services cités.

| Application | Ce qu’elle fait |
| --- | --- |
| Papiers de la voiture | Type, numéro, échéance, note, photo reçue du téléphone (QR), code facultatif. 30 jours avant l’échéance, le papier arrive dans la cloche. |
| Radios | 10 flux Radio France en direct + recherche dans l’annuaire radio-browser.info, favoris. La musique d’une autre application est mise en pause pendant l’écoute. |
| Livres audio | Livres LibriVox en français (archive.org), chapitres, reprise à la seconde près. Lecture en ligne. |
| Grand départ | Adresse (Nominatim), itinéraire (OSRM), pauses toutes les 1 h 30 / 2 h / 2 h 30, stations et toilettes à moins de 5 km de chaque pause (Overpass), carburant estimé, péages estimés (km d’autoroute × 0,095 €/km), comparaison sans péage, lancement dans Waze. |
| Wi-Fi des passagers | QR standard « WIFI: » à scanner avec l’appareil photo, pour se connecter sans taper le mot de passe. |
| Autour de moi | Toilettes, distributeurs, points de vue (OpenStreetMap), distance, direction, « Y aller » dans Waze. |

### 12. Jeux

Onglet Jeux : jeu des plaques, devine la ville, blind test, quiz des panneaux, pendu du voyage, et jeux sur le téléphone des passagers (QR). La musique proposée par les passagers arrive sur l’autoradio, et c’est le conducteur qui la lance. Les jeux à toucher se mettent en pause quand la voiture roule ; les passagers jouent sur leur téléphone.

### 13. Météo et ciel

La météo est affichée en haut à droite quand elle est reçue (température, orage, pluie, neige). Elle pilote aussi certains effets du décor : route humide sous la pluie, reflets, flocons de neige, brume. Sans météo reçue, le décor utilise l’heure du poste.

### 14. Paramètres et personnalisation

- **Recherche** en haut des paramètres : elle cherche dans les noms des rubriques et dans leur contenu, avec un filtre par catégorie. La dictée est proposée lorsque le poste dispose d’un service vocal utilisable ; le clavier reste disponible sinon.
- **Apparence :** thèmes, couleurs, confort de lecture (Normal / Grand / Très grand, pour Trajets, Entretien, Jeux et Réglages ; l’accueil et le cadre Waze ne bougent pas), plein soleil (8.18 : contraste et luminosité de l’application, pas de Waze), animation des pages (aucune, fondu doux ou glissé ; jamais sur l’accueil).
- **Profils :** chaque profil retrouve sa dernière musique, et le profil peut suivre le téléphone Bluetooth.
- **Confort d’utilisation (8.16) :** zones d’appui d’environ 48 px sur les petits boutons, dates lisibles, plus de messages « Trafic indisponible » ni « Adresse indisponible » à l’écran, effacement en un appui avec « Annuler » pendant 5 s, cloche des alertes triées (rouge, puis orange, puis bleu) avec « Plus tard ».
- **Consommation :** en L/100 km ou en km/L partout (8.18).
- **Nouveautés à tester :** Réglages › Aide et dépannage › Nouveautés à tester. Chaque nouveauté peut s’y couper séparément.
- **Sauvegarde :** sauvegarde des réglages, et sauvegarde en dehors du poste (clé USB, téléphone). Les traces GPS de parcours ne sont pas incluses dans la sauvegarde des réglages.

Le défilement est conservé quand un changement de réglage recrée l’interface, afin d’éviter de revenir au début de la page après chaque appui.

### 15. Transfert téléphone ↔ autoradio

Envoi d’une photo, d’un PDF ou d’un trajet GPX depuis le téléphone, par QR : en réseau local depuis le serveur de l’autoradio, ou par Internet (4G) via une boîte aux lettres dont l’adresse est un code secret propre au QR. Les fichiers audio ne passent pas par le transfert. Le transfert sert aussi à récupérer une carte souvenir, un export CSV ou le carnet d’entretien sur un téléphone.

### 16. Diagnostic, performances et données

- **Diagnostic :** Système → Diagnostic · Performances. Rapport complet par catégorie (GPS, Waze et cadre GPS, autoradio, Internet et services, serveur cartographique, décor, trajets, stations, transfert, stockage, réglages, erreurs récentes).
- **Compteur 4G (8.18) :** requêtes de l’application, images de carte, radio et livres (estimés d’après le débit). Waze et les autres applications ne sont pas comptés.
- **Bilan du mois (8.18) :** du 1er au 7, la cloche propose « Envoyer » ; l’application e-mail s’ouvre avec le texte prêt. Pas d’envoi automatique.
- **Cartographie (optionnelle) :** socle TomTom — adresses, route observée et limitations — avec une clé locale à saisir par l’utilisateur. Aucune clé, position ou réponse personnelle n’est intégrée aux sources de l’APK. Sans clé, cette partie ne s’active pas.

### 17. Mises à jour et stockage

**Où régler :** Paramètres → Mises à jour → Téléchargement et vérification.

1. L’application vérifie si une nouvelle version est annoncée sur GitHub.
2. Une proposition permet de reporter ou de demander le téléchargement.
3. Après validation, les réglages sont sauvegardés et le téléchargement est lancé.
4. Android fournit la progression réelle. Le téléchargement peut être annulé.
5. Le fichier est contrôlé : empreinte SHA-256, nom du paquet, version et certificat de signature.
6. Une fois le fichier prêt, l’utilisateur ouvre l’installation et la valide dans Android.

Une autorisation Android d’installation depuis cette application peut être demandée. L’application n’installe pas silencieusement une nouvelle version. Quand la vérification automatique est activée, elle s’effectue après le démarrage puis toutes les six heures pendant que l’application fonctionne. Une connexion Internet est nécessaire.

**Stockage et nettoyage :** Paramètres → Mises à jour → Stockage et nettoyage. L’utilisateur actualise les tailles, choisit une catégorie, consulte l’aperçu puis confirme le nettoyage. Les catégories concernent le cache de cette application, son emplacement de miniatures en cache et les anciens APK qu’elle a téléchargés. Le nettoyage conserve les réglages, les trajets, les photos personnelles, les fichiers des autres applications et le téléchargement actuel protégé. Il ne sert pas à nettoyer Waze, Google Maps ou tout le stockage Android.

## Détail par fonction

## 1. Installation et équipement

*Images : voir la section Captures ci-dessus.*

*photo de l’installation réelle. Le lanceur affiche le décor et les raccourcis, tandis que Waze occupe une zone à côté. Cette photo montre une version antérieure à la 7.21 ; elle ne prouve pas le fonctionnement des nouvelles options sur le poste.*

### Équipement et informations disponibles

| Élément | Information à publier |
| --- | --- |
| Véhicule du projet | Peugeot 2008 GT Line — désignation utilisée pour ce projet. |
| Année et motorisation | À confirmer. Le modèle 3D intitulé « 2018 Peugeot 2008 » ne permet pas de déduire l’année du véhicule réel. |
| Autoradio | Poste Android avec écran tactile, visible sur les photos. Marque et référence à confirmer. |
| Version Android installée | À confirmer. Le minimum Android 7.0 indiqué pour l’APK est une exigence logicielle, pas une identification du système du poste. |
| Écran | Dimensions, diagonale et résolution matérielle à confirmer. |
| Processeur, RAM, stockage | À confirmer ; aucune caractéristique déduite d’une photo. |
| GPS utilisé sur les images | Waze est visible. Les autres applications effectivement installées restent à préciser. |
| Connexion Internet | Une icône 4G apparaît sur la photo. SIM intégrée ou connexion via téléphone : à confirmer. |
| Boîtier CAN | Référence, protocole et signaux réellement transmis à confirmer. La présence d’un lecteur dans le code ne prouve pas que toutes les données arrivent sur ce véhicule. |
| Micro et commandes au volant | Matériel et fonctionnement à confirmer sur le poste. |

Le lanceur peut utiliser les informations GPS et les signaux du véhicule lorsqu’ils sont disponibles. Une valeur manquante ne doit pas être décrite comme une mesure réellement obtenue. Les fonctions liées au boîtier dépendent de l’installation et de la configuration du poste.

## 2. Accueil et raccourcis

*Images : voir la section Captures ci-dessus.*

*extrait de la vidéo d’utilisation. Il montre le décor automobile, les indications affichées, la zone GPS et les raccourcis. Les panneaux visibles correspondent à l’ancienne version filmée ; ils ne sont pas une illustration des corrections 7.21.*

L’accueil donne accès aux fonctions du poste et aux applications choisies. La disposition personnalisable permet de placer et redimensionner les widgets. Des éléments peuvent être regroupés et organisés sur plusieurs pages.

La barre d’applications peut être compacte pour laisser davantage de place au GPS. Dans la disposition Autoradio standard, la modification redistribue une rangée entre le GPS et la barre. Une disposition personnelle reste réglable manuellement : toutes les grilles ne permettent pas le même agrandissement automatique.

**Où régler :** Paramètres → Écran d’accueil → Barre d’applications. La hauteur de la barre Accueil possède aussi son réglage dédié.

## 3. GPS et géolocalisation

Le cadre GPS permet de choisir une application Android installée, par exemple Waze ou Google Maps. Le réglage du cadre et son positionnement appartiennent au lanceur ; la carte, les recherches et le guidage appartiennent à l’application GPS choisie.

**Où régler :** Paramètres → Navigation → Cadre GPS.

L’ouverture intégrée dépend du firmware, de la version Android et des permissions du poste. La présence du cadre dans le lanceur ne garantit pas que toutes les applications GPS pourront y être intégrées sur tous les autoradios. Le plein écran reste une possibilité lorsque le cadre n’est pas pris en charge.

Les photos montrent Waze sur une installation particulière. Elles ne constituent pas un test de compatibilité universel. Le masquage des barres Android dépend lui aussi du système du poste.

## 4. Panneaux de ville, village et autoroute

Le nom du panneau est obtenu à partir de la position GPS et des données cartographiques disponibles. En ville ou dans un village, l’application recherche la localité correspondante. Sur autoroute, elle peut afficher une localité proche ; il ne s’agit pas nécessairement de la prochaine sortie ni d’une ville située devant le véhicule.

Le panneau fait partie du décor animé. Il grandit avec la perspective et passe sur le côté. Les protections évitent de le faire traverser la voiture. Aucun second panneau permanent n’est ajouté sous la voiture ou en bas à gauche.

**Où régler :** Paramètres → Navigation → Panneaux et localités : actualisation, taille, distance au bord de la route et fréquence de passage.

L’actualisation des noms est distincte de l’animation : le décor peut défiler à chaque image, tandis que le nom est recherché selon le délai réglé. Une position GPS récente et une connexion Internet sont nécessaires aux recherches de localités. Sans données récentes, un ancien nom ne doit pas être présenté comme une localisation fiable.

## 5. Décor 7.21 : exemples issus du code

*Images : voir la section Captures ci-dessus.*

*exemple du décor « Ville », calculé par le moteur Canvas 7.21 et affiché avec le sprite de voiture d’origine. Les options sont activées pour la démonstration. « VILLE — APERÇU » n’est pas une localisation réelle. Ce rendu isolé ne montre pas l’interface complète ni Waze.*


*exemple du décor « Village » à une heure de démonstration, avec maisons, végétation et panneau sur le côté. Les bâtiments et le paysage sont décoratifs ; ils ne reproduisent pas les lieux traversés.*


*exemple du décor « Autoroute », de nuit et sous une pluie de démonstration. Les véhicules opposés sont représentés sur la chaussée séparée. Le trafic dessiné n’est pas une détection des véhicules réels.*

Les 39 options choisies, D04 et D13 à D50, sont rangées dans cinq rubriques. Chaque option possède son interrupteur. Elles sont désactivées au départ pour conserver le décor précédent jusqu’au choix de l’utilisateur. Les protections des panneaux restent conservées.

### Navigation → Décor · Voiture

| Option | Effet et réglage |
| --- | --- |
| D04 — Roues en rotation | Active la rotation liée à la vitesse disponible. Sur le sprite arrière, seuls de petits détails de bande de roulement sont visibles ; les jantes ne sont pas inventées derrière la carrosserie. |

### Navigation → Décor · Route

| Option | Effet et réglage |
| --- | --- |
| D13 — Accotements naturels | Ajoute une bordure végétale entre la chaussée et les éléments du décor. |
| D14 — Virages doux | Courbe légèrement la route dessinée. C’est un effet décoratif, pas une reproduction des virages du GPS. |
| D15 — Relief à l’horizon | Ajoute de légères ondulations visuelles. Ne mesure pas la pente réelle. |
| D16 — Glissières détaillées | Détaille les rails et les poteaux sur les côtés de l’autoroute. |
| D17 — Balises réfléchissantes | Ajoute de petits réflecteurs au bord de la chaussée dessinée. |
| D18 — Marquages de nuit | Renforce doucement l’éclairage des marquages quand le décor est nocturne. |
| D19 — Route humide | Affiche des reflets atténués lorsque la météo reçue indique pluie ou orage. |
| D20 — Passages sous les ponts | Ajoute des ponts décoratifs et un passage progressif dans l’ombre. Ne détecte pas les ponts réels. |

### Navigation → Décor · Paysages

| Option | Effet et réglage |
| --- | --- |
| D21 — Arbres plus variés | Alterne les formes de feuillus et de conifères. |
| D22 — Végétation en profondeur | Superpose plusieurs plans de végétation et de petits détails proches. |
| D23 — Densité du décor | Permet de choisir peu, moyen ou beaucoup de végétation lorsque l’option est activée. |
| D24 — Maisons de village | Varie les façades, les toits et les détails des maisons dessinées. |
| D25 — Ville plus vivante | Varie les hauteurs et couleurs des immeubles. |
| D26 — Fenêtres allumées | Éclaire quelques fenêtres pendant la nuit. |
| D27 — Places et jardins | Insère de petits espaces aménagés entre les éléments du décor. |
| D28 — Campagne | Ajoute des champs et des haies en arrière-plan. |
| D29 — Montagnes | Ajoute des silhouettes lointaines sur plusieurs plans. |
| D30 — Saisons | Choisit une saison manuelle ou suit le calendrier du poste. La saison reste un effet visuel. |

### Navigation → Décor · Ciel et météo

| Option | Effet et réglage |
| --- | --- |
| D31 — Nuages en plusieurs plans | Superpose des nuages dont les mouvements sont lents et différents. |
| D32 — Aube rosée | Ajoute des teintes rosées aux heures du matin. |
| D33 — Coucher de soleil | Donne des couleurs chaudes au décor en fin de journée. |
| D34 — Nuit étoilée | Ajoute des étoiles discrètes, sans clignotement. |
| D35 — Halo de lune | Dessine une lueur fine autour de la lune visible. |
| D36 — Rayons de soleil | Ajoute des rayons discrets lorsque le soleil est présent. |
| D37 — Brume lointaine | Applique un voile près de l’horizon en conservant la lisibilité des panneaux. |
| D38 — Pluie latérale | Ajoute des particules latérales lorsque la météo indique pluie ou orage. |
| D39 — Neige légère | Affiche des flocons latéraux lorsque la météo indique neige. |
| D40 — Vent dans la végétation | Applique un faible balancement aux feuillages. |

Le soleil, la lune et le ciel progressif disposent aussi des réglages existants dans Navigation → Décor de la route. Les astres utilisent l’heure et, si disponible, un GPS récent ; sinon, un rythme indicatif est utilisé. Leur projection ne suit pas le cap réel du véhicule.

### Navigation → Décor · Animation et panneaux

| Option | Effet et réglage |
| --- | --- |
| D41 — Défilement en profondeur | Différencie les déplacements des plans proches et lointains. |
| D42 — Apparition progressive | Fait apparaître progressivement les objets éloignés. |
| D43 — Sortie fluide | Prolonge le défilement pour que les objets sortent par les côtés. |
| D44 — Panneaux près de la route | Rapproche le panneau de l’accotement en gardant une marge autour de la voiture. |
| D45 — Petit espace pour le panneau | Réduit l’espace réservé entre le panneau et les bâtiments. |
| D46 — Panneaux dégagés | Renforce le rendu du panneau et conserve le texte et les poteaux devant le décor. |
| D47 — Passage naturel du panneau | Rend son déplacement dans la perspective plus continu. |
| D48 — Circulation inverse détaillée | Détaille les véhicules dessinés sur la chaussée opposée de l’autoroute. |
| D49 — Transitions progressives | Active une transition renforcée entre les paysages, en s’appuyant sur le réglage de fondu existant. |
| D50 — Niveaux d’animation | Permet de comparer calme, normal et riche en aperçu, puis d’appliquer le niveau choisi. Ne modifie pas automatiquement les autres interrupteurs. |

L’aperçu local permet de comparer ville, village, campagne, forêt et autoroute, ainsi que plusieurs heures et météos. Il utilise des données de démonstration et ne change ni le GPS réel ni les données du véhicule.

## 6. Informations du véhicule, trajets et entretien

Les informations du véhicule sont affichées lorsqu’elles sont reçues et exploitables. Selon le poste et le boîtier, cela peut concerner la vitesse, le carburant, l’autonomie ou certains états. L’apprentissage et le diagnostic aident à identifier ce qui arrive réellement ; ils ne créent pas les capteurs manquants.

Les fonctions de trajets existantes permettent de consulter des informations et un historique, ainsi que des parcours GPS lorsque leur enregistrement est activé. Les distances et statistiques dépendent des données disponibles.

Les données d’entretien, les échéances, les pleins et les historiques doivent être interprétés selon leur source : saisie de l’utilisateur, calcul de l’application ou information reçue. Les échéances génériques ne remplacent pas le carnet adapté au véhicule réel.

Les traces GPS de parcours ne sont pas incluses dans la sauvegarde des réglages. Il ne faut pas annoncer une sauvegarde complète des trajets en parlant de la seule sauvegarde de configuration.

## 7. Installer la version 8.18

- Télécharger **Accueil2008GT_v8.18.apk** depuis la release officielle du dépôt.
- Sauvegarder les réglages depuis l’application.
- Ouvrir l’APK sur l’autoradio et suivre les demandes Android.
- Installer par-dessus la version précédente, sans désinstaller, pour conserver les données de l’application.
- Activer ensuite les effets souhaités dans Paramètres → Navigation. Chaque nouveauté peut se couper dans Réglages › Aide et dépannage › Nouveautés à tester.

APK : [release 8.18](https://github.com/Roudousa-67/accueil2008/releases/tag/v8.18) — empreinte SHA-256 : `e443524a0ef4ba3d67eb0d9ddb8e3c7b06dfd22b0a3fa1ec0dd6785c833aedf0`.
Dépôt à utiliser pour la vérification des mises à jour : `Roudousa-67/accueil2008`.

## 8. Vérifications et limites

La 8.18 a passé les contrôles automatisés (`npm test --prefix tests`, nouveau `tests/v818.cjs`) et des captures dans Chromium. La signature est identique à celle des versions précédentes et les fichiers embarqués ont été comparés aux sources.

Ces contrôles ne constituent pas un essai physique sur l’autoradio. Non vérifié sur l’autoradio : les flux radio, archive.org et radio-browser n’étaient pas joignables depuis la machine de test ; la lecture audio et le régime moteur restent à confirmer, comme le gain réel au démarrage sur le K706, la taille du texte sur le WebView du K706, le QR du carnet et « Plein ici ? ». Les performances, l’intégration GPS, le micro, les signaux CAN, le téléchargement Android et l’installation restent à confirmer sur le poste réel.

## 9. Crédits

Modèle « 2018 Peugeot 2008 » : tonielpro520 sur Sketchfab, licence CC BY 4.0, conformément aux crédits embarqués. SunCalc 1.9.0 : Vladimir Agafonkin, licence BSD. Les bibliothèques, les polices et les données utilisées conservent leurs licences respectives.

Les photos et la vidéo sont fournies par l’utilisateur. Les images d’utilisation montrent une version antérieure à la 7.21 ; les rendus de démonstration 7.21 sont identifiés dans leurs légendes.

## Sources et développement

- `sources_assets/` : interface, décor et bibliothèques embarquées.
- `module_GPS_java/` : intégration GPS, dictée et gestion des fichiers Android.
- `outils/` : reconstruction à partir d’un APK de base et module DEX fourni. Ce dépôt n’est pas un projet Gradle complet de l’application Android d’origine.
- `tests/` : contrôles automatisés, résultats et bilan de vérification.
- `distribution/` : APK signé, empreinte SHA-256 et notes de version.
- `docs/images/` : photographies et rendus présentés dans ce document.

Avec Node.js 24 et un JDK :

```sh
npm install --prefix tests
npm test --prefix tests
```

[Résultats des contrôles](tests/RESULTATS.txt) · [Bilan de vérification](tests/VERIFICATION.json) · [Publication des versions](GITHUB.md).

La clé privée et son mot de passe ne sont pas publiés dans ce dépôt. Les bibliothèques et ressources conservent leurs licences respectives ; aucune nouvelle licence globale n’est attribuée aux sources du lanceur.



## Proposition de décors illustratifs du widget

La branche de travail ajoute 27 options de décor, avec paramètres et aide, sans publication automatique. [Fonctions, rendus jour/nuit et bilan de vérification](docs/WIDGET-DECORS.md). Aucun nouvel APK signé n’est fourni tant que la clé d’origine n’est pas disponible.
