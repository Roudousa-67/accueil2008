# Adresses et limitations : intégration préparée

La même clé sert à la circulation, aux adresses et au complément de reconnaissance de la route. Depuis la 7.81, le propriétaire demande explicitement de publier la clé qu’il a fournie dans `sources_assets/tomtom-config781.js` et dans l’APK. Elle est donc récupérable par les lecteurs du dépôt et les utilisateurs de l’application. Aucun identifiant de connexion au compte n’est intégré. Le champ de saisie reste masqué à l’écran.

La clé fournie est installée et persistée avant le chargement des services TomTom lorsqu’aucune clé n’est déjà enregistrée. Une autre clé personnelle est conservée. Effacer volontairement la clé désactive la réinstallation automatique ; le bouton **Rétablir la clé préconfigurée** l’active de nouveau. Les mises à jour signées conservent normalement les données de l’application. Une installation neuve utilise automatiquement la clé fournie.

## Données effectivement utilisées

- Reverse Geocoding fournit une adresse proche de la position GPS. Elle peut alimenter le circuit existant des rues, villes, régions et pays. Une adresse est retirée du complément TomTom si elle est ancienne, trop éloignée ou associée à une autre route reconnue. Le numéro n'est pas conservé après un déplacement de 15 m.
- Snap to Roads reçoit uniquement des points GPS réellement reçus, regroupés en un tracé de 90 secondes au maximum. Un saut GPS ou une interruption ouvre un nouveau segment. Ce service décrit la route **déjà parcourue** et ne fournit pas le prochain choix de Waze.
- Une limite issue de Snap exige une projection réussie, une confiance d'au moins 0,8, une géométrie cohérente et le même sens de circulation. Le résultat reste exploitable pendant 20 secondes au maximum et est réévalué selon la position courante.
- Le complément Snap est demandé au plus toutes les deux minutes lorsque la limitation OSM n'est pas exploitable. Une vitesse habituelle de circulation n'est jamais utilisée comme limitation.
- Le panneau rond affiche `—` lorsque la limite n'est pas confirmée. Les limites en mph gardent leur valeur officielle et leur unité dans le panneau ; les calculs d'alerte restent en km/h.
- Les attributs de voie et de tunnel retournés par TomTom sont exposés au moteur ; ils ne créent pas à eux seuls des ouvrages ou bâtiments dans le décor actuel.

## Appels et confidentialité

Les requêtes identiques en cours sont regroupées. Les échecs déclenchent une pause, notamment après un refus d'accès ou une limitation de débit. La clé et les URL contenant des identifiants sont expurgées des erreurs avant leur entrée dans le diagnostic.

Des compteurs locaux persistants plafonnent les appels JSON de cet appareil par mois UTC : 18 000 adresses, 2 200 reconnaissances et 18 000 consultations de circulation. Ce ne sont pas des compteurs du compte TomTom : les appels d'autres appareils et les tuiles cartographiques ne sont pas comptabilisés ici. L'offre Freemium du compte reste nécessaire pour bloquer les dépassements côté fournisseur.

La clé choisie est un réglage local, initialisé depuis le fichier public si nécessaire : les mécanismes de sauvegarde personnelle déjà présents peuvent l'inclure. Le champ masqué n'est pas une garantie de chiffrement du stockage.

## Limites de cette étape

Cette intégration ne publie pas de nouvel APK et ne transforme pas les maquettes artistiques en scènes animées. Les monuments détaillés, les styles régionaux et les ouvrages rendus selon la route constituent la suite graphique. Les quatre saisons et les champs animés restent dans cette branche de travail.

## Vérification

`node tests/tomtom767.cjs` vérifie avec des identifiants fictifs : quotas, regroupement, cache, données manquantes, confiance insuffisante, sens de circulation, limites conditionnelles non évaluées, routes parallèles, mph, vieux résultats après changement de clé, masquage du champ et nettoyage des erreurs. Ces tests n'appellent pas les API réelles.

Documentation officielle consultée le 29 novembre 2026 :

- https://docs.tomtom.com/snap-to-roads-api/documentation/snap-to-roads-api/synchronous-snap-to-roads
- https://docs.tomtom.com/reverse-geocoding-api/documentation/tomtom-maps/v1/reverse-geocode
- https://docs.tomtom.com/pricing
- https://docs.tomtom.com/platform/documentation/my-tomtom/plans-balance-and-top-ups

L'API historique Reverse Geocoding est utilisée ici pour rester compatible avec le pont HTTP Android existant. L'API Orbis v2 exige des en-têtes supplémentaires et ne documente pas la même propriété de limitation.
