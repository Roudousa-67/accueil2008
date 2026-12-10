# Mise à jour 8.18

Demande : les idées 16, 35, 37, 38, 39, 49, 56, 57, 60, 61, 62, 65, 66, 68, 79, 80, 89, 98, 100, 101, 102, 112, 114, 125, 143 du catalogue.

## Onglet « Applis » (`sources_assets/applis818.js`)
- 35 Papiers de la voiture : type, numéro, échéance, note, photo reçue du téléphone (QR), code facultatif. 30 jours avant l'échéance, le papier arrive dans la cloche.
- 37 Radios : 10 flux Radio France en direct + recherche dans l'annuaire radio-browser.info, favoris. La musique d'une autre appli est mise en pause pendant l'écoute.
- 38 Livres audio : livres LibriVox en français (archive.org), chapitres, reprise à la seconde près. Les fichiers audio ne passent pas par le transfert (il n'accepte que photo, PDF et GPX), donc lecture en ligne.
- 39 Grand départ : adresse (Nominatim), itinéraire (OSRM), pauses toutes les 1 h 30 / 2 h / 2 h 30, stations et toilettes à moins de 5 km de chaque pause (Overpass), carburant estimé, péages estimés (km d'autoroute × 0,095 €/km), comparaison sans péage, lancement dans Waze.
- 49 Wi-Fi des passagers : QR standard « WIFI: » à scanner avec l'appareil photo.
- 98 / 100 / 101 Autour de moi : toilettes, distributeurs, points de vue (OpenStreetMap), distance, direction, « Y aller » dans Waze.

## Trajets (`sources_assets/stats818.js`)
- « Mes stats » est dans Trajets › Stats (bouton en haut), pas dans une sous-page de plus : sinon l'heure sortait de l'écran.
- 56 meilleurs temps (trajet fait au moins 3 fois), toast « Record » à la fin d'un trajet ; 57 grille jour × heure ; 61 types de route (mesurés à partir de maintenant, décor automatique seulement) ; 65 ce mois contre le même mois l'an dernier ; 68 moteur au ralenti (régime > 400 tr/min, sinon tension > 13,2 V, à l'arrêt ; 0,6 L/h réglable) ; 89 courbe du kilométrage (relevé du compteur chaque jour + trajets + carnet) ; 66 export CSV (trajets ou carnet) envoyé au téléphone par QR.
- Fiche d'un trajet : 62 « Revoir » (le tracé se redessine), 60 « Souvenir » (image 1200 × 675 dans une page à récupérer par QR).

## Divers (`sources_assets/divers818.js`)
- 16 Plein soleil : raccourci « Plein soleil » (Actions) ou Réglages › Apparence ; contraste et luminosité de l'appli (pas de Waze).
- 79 / 80 Entretien › Dossier : photos ou PDF joints à chaque intervention, fiche technique à remplir et cocher (rien n'est prérempli).
- 102 Musique de chaque profil : la dernière musique est retenue par profil et relancée quand on change de profil.
- 112 Compteur 4G : requêtes de l'appli, images de carte, radio et livres (estimés d'après le débit). Waze et les autres applis ne sont pas comptés.
- 114 Bilan du mois : du 1er au 7, la cloche propose « Envoyer » ; l'appli e-mail s'ouvre avec le texte prêt. Pas d'envoi automatique (il faudrait un serveur de mail).
- 125 Animation des pages : aucune, fondu doux ou glissé (jamais sur l'accueil).
- 143 Consommation en L/100 km ou km/L partout.
- Barre du haut : dans Trajets et Entretien, les onglets se resserrent un peu pour que l'heure ne bouge pas avec l'onglet Applis.

Chaque fonction se coupe dans Réglages › Aide et dépannage › Nouveautés à tester.

Vérifié : `npm test --prefix tests` (nouveau `tests/v818.cjs`) et captures dans Chromium.
Non vérifié : les flux radio, archive.org et radio-browser n'étaient pas joignables depuis la machine de test ; la lecture audio et le régime moteur sont à confirmer sur l'autoradio.
