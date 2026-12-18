/* Audit complet des réglages (demandé par Roudousa le 18 décembre 2026 au soir,
   regroupements P1 à P18 validés par lui et appliqués en 8.42 par
   reglages842.js). Cette page garde l'inventaire d'avant, les doublons
   trouvés et le détail de chaque regroupement appliqué. Aucune fonction,
   aucun réglage et aucune donnée supprimés : affichage seulement. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (typeof SETCATS === 'undefined' || typeof setRow !== 'function') return;
 const NOM = '🧹 Audit des réglages — appliqué (8.42)';
 const sec = (p, t) => (typeof secT === 'function' ? secT(p, t) : `<div style="font-weight:700;margin:16px 0 4px">${t}</div>`);
 const row = (p, t, d) => setRow(p, t, d, '');
 const list = a => a.map(x => '• ' + x).join('<br>');

 const AVANT = ['Profil (Abdou)', "Écran d’accueil (5 pages)", 'Apparence (7)', 'Luminosité et nuit (1)', 'Widget route (7)', 'Musique (4)', 'Télé, radios et Dashcam (1)', 'GPS et Waze (7)', 'Vitesse et zones de danger (2)', 'Alertes de la route (2)', 'Panneaux (1)', 'Ma voiture (5)', 'Entretien (1)', 'Trajets (3)', 'Carburant et tickets (3)', 'Météo (3)', 'Notifications et démarrage (3)', 'Système (7)', 'Aide et dépannage (7)'];
 const APRES = ['Profil (Abdou)', "1 · Écran d’accueil", '2 · Apparence et lecture', '3 · Luminosité et nuit', '4 · Widget route (3 pages au lieu de 7)', '5 · Musique, télé et radios', '6 · GPS et Waze (barre forcée une seule fois)', '7 · Route et alertes (vitesse + zones + panneaux)', '8 · Ma voiture et entretien', '9 · Trajets, carburant et budget', '10 · Météo et lieux', '11 · Notifications et démarrage', '12 · Système et aide'];
 const col = (p, titre, a, fort) => `<div style="flex:1;min-width:240px;background:${p.card2};border-radius:14px;padding:14px 16px;${fort ? 'outline:2px solid ' + p.acc : ''}"><div style="font-size:17px;font-weight:700;margin-bottom:8px">${titre}</div><div style="font-size:14px;line-height:1.65;color:${p.mut}">${list(a)}</div></div>`;

 function page(p) {
  const R = window.Reglages842;
  return row(p, '✅ Regroupements appliqués (8.42, paquet prêt, pas poussé)',
    'Tu as validé les regroupements <b>P1 à P18</b> : ils sont appliqués dans cette version. <b>18 rubriques → 12</b>, doublons d’affichage retirés, <b>aucune fonction, aucun réglage et aucune donnée supprimés</b> — les lignes des pages fusionnées ont été déplacées dans leur page famille et la recherche les retrouve à leur nouvel endroit. Le paquet 8.42 est complet et testé, mais <b>pas poussé</b> : rien n’est en ligne tant que tu ne dis pas de publier.'
    + (R ? '<br><b>Compte réel après regroupement :</b> ' + R.apres.rubriques.length + ' rubriques, ' + R.apres.pagesAffichees + ' pages affichées (' + R.apres.pagesParRubrique.join(' · ') + '). Avant : ' + R.avant.rubriques.length + ' rubriques, ' + R.avant.pagesAffichees + ' pages affichées. Pages fusionnées retirées de la liste, lignes déplacées : ' + R.apres.retirees.join(' · ') + '.' + (R.apres.safety.length ? '<br>Pages rangées par sécurité dans Système et aide : ' + R.apres.safety.join(' · ') + '.' : '<br>Aucune page orpheline : tout est rangé dans les 12 rubriques.') : ''))
   + row(p, '🧪 Paquet 8.42 : tests effectués et empreintes (SHA-256)',
     'Tests en vrai dans l’application : <b>12 rubriques</b> affichées à gauche (capture après dans le panneau ℹ️, avec la capture avant 18 rubriques) · recherche vérifiée pour « radar de pluie » (→ Météo et lieux), « barre du haut », « guide du coin » et « cartes hors ligne » (→ Widget route), « pause fatigue » (→ Route et alertes), « taille du texte » (les deux réglages sur la même page), « compagnon », « audit » · Widget route = <b>3 pages</b> · Système et aide sans Inventaire ni « Autres réglages » · <b>aucune page orpheline</b> · 0 erreur console à l’audit. Empreintes du paquet : reglages842.js <b>eee0a09d6e4c74b316138d192131a56a68a6e4d21bec84f79234eeed0dcc2f86</b> · capture avant <b>f58040e5ef1c43ec915e70c171d55be1d9cc6a5aab7fe99808368280f621b0ab</b> · capture après <b>c403d6dee71f79a58799ac67ac93cbf46a92ed593705b57ab1f94afad2f425f8</b>. Paquet complet, <b>non poussé</b>.')
   + sec(p, 'Le compte réel, avant le regroupement')
   + row(p, '18 rubriques + ton profil, 70 pages affichées',
     '69 pages dans les rubriques + la page Profil. La page « 🧱 Barre du haut forcée » est affichée <b>deux fois</b> (Apparence et GPS et Waze) : en vrai, 68 pages différentes + Profil. Environ <b>250 lignes de réglage titrées</b>, plus les blocs sur mesure (thèmes, fonds d’écran, couleurs de la musique, disposition…) : plus de 300 choix en tout. C’est pour ça que tu ne trouves pas toujours un réglage.')
   + row(p, '13 pages ne contiennent qu’un seul réglage',
     'Barre du haut (icônes 4G/Bluetooth/Wi-Fi) · Toutes les applications · Onglets du haut · Confort de lecture · Pochette en fond · Parkings · Alertes portes/coffre/ceinture · Tension batterie · Péages (estimation) · Météo devant toi · Alertes et pense-bêtes · Voiture prêtée · Code des réglages. Chacune coûte un toucher et un retour pour un seul interrupteur : voir P7.')
   + sec(p, 'Avant / après appliqué (P18)')
   + `<div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 4px">${col(p, 'Avant : 18 rubriques', AVANT, false)}${col(p, 'Après, appliqué : 12 rubriques', APRES, true)}</div>`
   + row(p, 'Ce que ça change pour toi',
     'La liste de gauche tient presque sans défiler sur ton écran, chaque rubrique dit ce qu’elle contient, et les pages à un seul réglage ont rejoint leur famille. Aucune fonction enlevée : les propositions « à enlever pour de vrai » (S1 à S7) n’ont pas été appliquées, seul l’ancien Inventaire 8.35 a quitté la liste principale (remplacé par cette page, P16) et ses informations restent ici.')

   + sec(p, 'Doublons et même fonction, trouvés en fouillant tout')
   + row(p, 'D1 · Barre Waze / plein écran : éclaté en 4 endroits',
     '« 🧱 Barre du haut forcée » dans <b>Apparence</b> ET dans <b>GPS et Waze</b> (même page, deux fois) · « Cacher les barres Android », « Ouvrir les réglages plein écran » et « Diagnostic autoradio » en haut de <b>Apparence › Thèmes et couleurs</b> · « Cadran Waze et barre du haut » (masquage policy_control, réserve 72 px, Waze en grand, carte interne, fermer le cadran) tout en bas de cette même page Thèmes, après les thèmes et les fonds · « Cacher Waze hors de l’accueil » dans GPS et Waze. Plus « Écran d’accueil › Barre du haut » qui ne parle que des icônes 4G/Bluetooth/Wi-Fi : même nom, autre chose. C’est exactement pour ça que tu ne trouvais pas le diagnostic.')
   + row(p, 'D2 · Appli compagnon « Accueil 2008 Masque » : 3 fois',
     'Le même bouton « Télécharger et installer » est dans GPS › Cacher Waze, et encore dans la page Barre du haut forcée affichée aux deux endroits (D1). Une seule installation suffit.')
   + row(p, 'D3 · Taille du texte : deux systèmes qui se cumulent',
     '« Apparence › Confort de lecture » (Normal / Grand / Très grand, sauf Accueil) ET « Apparence › Texte, néon, voile de nuit › Taille du texte de toute l’appli » (90 à 130 %, Accueil compris). Deux réglages pour la même chose, qui peuvent s’additionner et donner un texte énorme ou bizarre.')
   + row(p, 'D4 · Images et vidéos en roulant : 2 entrées',
     'Page entière dans <b>Apparence</b>, et encore une ligne d’aiguillage dans <b>Télé, radios et Dashcam</b>. Le tri 8.35 voulait la déplacer, mais le module se charge après et la remet dans Apparence.')
   + row(p, 'D5 · Trois diagnostics différents',
     '« Diagnostic autoradio » (dans Thèmes) · « Diagnostic barre Waze » (dans Barre forcée et en bas de Thèmes) · « Rapport de diagnostic » (Aide et dépannage, avec performances et lanceur cachés dedans). Plus « Données CAN » et « Apprendre ma voiture » dans Ma voiture. Quand quelque chose ne marche pas, on ne sait pas lequel ouvrir.')
   + row(p, 'D6 · Nuit et lumière : 4 endroits',
     '« Luminosité et nuit » (mode nuit, luminosité, plus sombre la nuit, pause fatigue) · « Voile de nuit » dans Texte/néon · « Plein soleil » dans Plein soleil/animations/unités · thème sombre dans Thèmes. La pause fatigue, elle, n’a rien à faire dans la luminosité.')
   + row(p, 'D7 · Sons et alertes : 5 rubriques',
     'Son/marge/rappel dans Vitesse · volume et sons dans Zones de danger · ZFE, tunnel, aires dans Alertes de la route · bip de vigilance et bruit du tonnerre dans Météo · autonomie à signaler dans Notifications · catégories de la cloche dans Notifications aussi. Aucun endroit unique pour « qu’est-ce qui peut sonner ou s’afficher ».')
   + row(p, 'D8 · Météo éparpillée',
     'Actualisation, vigilance et « Météo devant toi » dans Météo · <b>radar de pluie</b> caché dans « Notifications › Messages, QR, logos, radar » · heure colorée par la température dans Apparence.')
   + row(p, 'D9 · Téléphone, QR et passagers : 6 endroits',
     'Durée du QR dans Notifications · « Envoyer depuis le téléphone » dans Carburant et tickets (tickets, thème, contacts, fichiers) · télécommande des passagers + son QR dans Musique · guide du coin sur les téléphones des passagers dans Widget route · import GPX dans GPS › Vue conducteur · sauvegarde depuis le téléphone dans Système › Sauvegarde.')
   + row(p, 'D10 · Argent : 4 endroits',
     'Péages (estimation) dans Trajets · budget (assurance, péages par an) dans Carburant · unité de consommation (L/100 ou km/L) dans Apparence · consommation de secours dans Carburant · prix des stations aussi dans Panneaux.')
   + row(p, 'D11 · Lieux : 3 rubriques',
     'Adresses et Parkings et « Autour de moi et Google » dans GPS et Waze · Lieux à visiter et Guide du coin dans Widget route.')
   + row(p, 'D12 · Sauvegarde et stockage : redites',
     'Sauvegarde : 7 lignes (tout récupérer, copie chaque semaine, dernière copie, sauvegarde automatique, dernière sauvegarde, exporter, importer) · Stockage et nettoyage à côté · « Ta 4G ce mois-ci » dans Widget route › Cartes hors ligne alors que « Données 4G » est dans Système · stockage réservé dans Envoyer depuis le téléphone.')
   + row(p, 'D13 · « Notifications et démarrage » ne contient pas le démarrage',
     'Dedans : pense-bêtes, cloche, messages/QR/logos/radar. Les vrais réglages de démarrage sont ailleurs : ouvrir le GPS au démarrage (GPS), reprendre la musique (Musique), relire la voiture (Ma voiture), écran de bienvenue (Profil), lanceur d’accueil (caché dans Rapport de diagnostic). Le nom promet ce qu’il ne contient pas.')
   + row(p, 'D14 · Déjà nettoyé avant, vérifié',
     'Assistant vocal : déjà enlevé pour de vrai. Alerte vitesse en double dans Ma voiture et « Changer de profil » dans Barre du haut : déjà masqués. Panneaux dans l’image : déjà fusionné dans Panneaux. Fonctions à tester et Rechercher l’affichage : déjà retirés de la liste (le secours « tout couper » reste au bas de Aide et visites guidées). Je ne te les repropose pas.')

   + sec(p, 'Inutile, superficiel ou provisoire — rien n’a été enlevé (S1 à S7 non appliqués)')
   + row(p, 'S1 · « Inventaire des réglages » (Aide) : périmé',
     'Il décrit le tri 8.35 et dit « à valider » pour des choses déjà tranchées. Cette page d’audit le remplace : candidat à enlever une fois que tu as choisi.')
   + row(p, 'S2 · Pages d’information sans aucun réglage',
     'À propos (3 lignes d’info) · Nouveautés de chaque version · lignes « État actuel », « État du décor », « Données du décor ». Utiles à lire une fois, pas des réglages : à ranger dans Aide seulement, hors du chemin quotidien.')
   + row(p, 'S3 · Restes d’anciens designs et de mesures',
     '« Style de l’appli : revenir à mon ancien style » (Thèmes) · « Lancement rapide (mesuré) » en bas de Thèmes · « Journal des réglages » et « Remise à zéro par partie » (Aide). À garder en dépannage, ou à enlever si tu ne t’en sers jamais.')
   + row(p, 'S4 · Technique visible tous les jours',
     'Dépôt GitHub (Mises à jour) · clé Google Places et « limite pour ne jamais payer » (GPS) · clé TomTom (Alertes de la route) · prix en Allemagne (Carburant). Nécessaires une fois, puis plus jamais : à plier dans un « Avancé » fermé.')
   + row(p, 'S5 · Décor du widget route : le plus gros bloc superficiel',
     '7 pages, une quarantaine de lignes : façades mitoyennes, monuments à l’horizon ET monuments au loin (deux interrupteurs proches), architecture selon le lieu, quartiers, transports urbains, trains sur les ponts, ponts et tunnels, centre de village illustré… C’est joli, mais c’est là que la liste explose. Proposition P8 : regrouper, pas forcément enlever.')
   + row(p, 'S6 · Boutons « Essayer » et aperçus',
     'Essayer l’écran noir · essayer les images en roulant · tester le son · aperçu avant/après d’un thème · heure colorée · contour néon. Petits plaisirs ou tests : à toi de dire lesquels te servent vraiment.')
   + row(p, 'S7 · Ce que je te conseille de garder tel quel',
     'Profils et bienvenue · thèmes et fonds · GPS/Waze et cadre · vitesse et zones de danger · entretien vidange/contrôle technique · trajets et pleins · sauvegarde automatique · mises à jour. Le ménage vise le rangement, pas ces fonctions.')

   + sec(p, 'Regroupements P1 à P18 — appliqués en 8.42')
   + row(p, 'P1 · Barre et plein écran Waze : une seule page, dans GPS et Waze',
     '« GPS et Waze › Barre du haut et plein écran » rassemble : cache forcé 8.41, cacher les barres Android, cadran Waze (policy, réserve 72 px), cacher Waze hors de l’accueil, diagnostic barre. On retire la copie dans Apparence et les blocs en haut/en bas de Thèmes. « Écran d’accueil › Barre du haut » devient « Icônes 4G, Bluetooth, Wi-Fi ».')
   + row(p, 'P2 · Un seul réglage de taille du texte',
     'Fusionner Confort de lecture et Taille du texte de toute l’appli en un seul choix (90 à 130 %). Le néon et l’heure colorée restent des lignes à part dans Apparence.')
   + row(p, 'P3 · Luminosité et nuit complète',
     'Y rapatrier Voile de nuit et Plein soleil. La pause fatigue part dans Route et alertes (P9).')
   + row(p, 'P4 · Images et vidéos en roulant : un seul endroit',
     'Dans « Musique, télé et radios », retirée de la liste Apparence (fonction gardée, recherche la trouve toujours).')
   + row(p, 'P5 · Compagnon Masque : une seule ligne',
     'Installation uniquement dans Cacher Waze ; la page Barre forcée y renvoie par un bouton au lieu de répéter l’installation.')
   + row(p, 'P6 · Un seul Diagnostic, dans Aide et dépannage',
     'Diagnostic autoradio + barre Waze + rapport + état CAN sur une page, avec les boutons photo/envoi. Retiré de Thèmes.')
   + row(p, 'P7 · Fusionner les 13 pages à un seul réglage',
     'Chacune rejoint sa famille (ex. Tension batterie et Alertes portes dans Ma voiture, Parkings dans Lieux, Code dans Système, Pochette dans Musique). Environ 13 pages et 13 retours en moins.')
   + row(p, 'P8 · Widget route : 7 pages → 3',
     '« Vue, taille et paysage » · « Décor détaillé » (villes, bâtiments, routes, panneaux du décor, monuments en un seul interrupteur) · « Lieux, guide et cartes hors ligne ». Aucun réglage perdu, juste moins de pages.')
   + row(p, 'P9 · Route et alertes : une rubrique, les sons ensemble',
     'Vitesse + zones de danger + alertes de la route + bouchons + panneaux + pause fatigue. Une sous-page « Sons des alertes » pour tout ce qui sonne (vitesse, zones, vigilance météo).')
   + row(p, 'P10 · Météo complète',
     'Radar de pluie rapatrié de Notifications vers Météo. « Météo devant toi » fusionnée dans Affichage et vigilance.')
   + row(p, 'P11 · Téléphone et passagers : une page',
     'Durée du QR, envoyer depuis le téléphone, télécommande des passagers, guide sur leurs téléphones, import GPX, sauvegarde depuis le téléphone. Sortie de Carburant, où elle n’a rien à faire.')
   + row(p, 'P12 · Argent au même endroit',
     'Péages, budget, unité de consommation et consommation de secours dans « Trajets, carburant et budget ».')
   + row(p, 'P13 · Lieux au même endroit',
     'Adresses, parkings, autour de moi, lieux à visiter et guide du coin dans « Météo et lieux » (ou dans GPS, à ton choix).')
   + row(p, 'P14 · Sauvegarde et stockage simplifiés',
     'Sauvegarde en 3 blocs (automatique, copie de sécurité, tout récupérer/exporter/importer) ; stockage, cache, cartes hors ligne et données 4G ensemble dans Système.')
   + row(p, 'P15 · Technique plié en « Avancé »',
     'Dépôt GitHub, clés Google/TomTom et limites dans des sections fermées au bas de leur page. Rien d’enlevé, juste hors de vue au quotidien.')
   + row(p, 'P16 · Info hors liste principale',
     'À propos, Nouveautés et l’ancien Inventaire 8.35 uniquement dans Aide ; suppression de l’Inventaire une fois cet audit validé.')
   + row(p, 'P17 · Dépannage assumé',
     'Journal des réglages, remise à zéro, ancien style et mesure de lancement regroupés en bas de Aide et dépannage — ou enlevés pour de vrai si tu me dis que tu ne t’en sers pas.')
   + row(p, 'P18 · La grande liste : 18 rubriques → 12',
     'Le avant/après en haut de cette page. C’est le regroupement qui rend tout le reste lisible ; P1 à P17 peuvent aussi se faire sans lui, un par un.')

   + sec(p, 'Inventaire complet, rubrique par rubrique')
   + row(p, 'Profil — 1 page', 'Profils 1/2/3 et noms, photos des conducteurs, écran de bienvenue au démarrage, profil selon le téléphone Bluetooth.')
   + row(p, "Écran d’accueil — 5 pages", 'Disposition de l’accueil · Barre de raccourcis · Barre du haut (icônes) · Toutes les applications · Onglets du haut.')
   + row(p, 'Apparence — 7 pages', '🧱 Barre du haut forcée (doublon D1) · Thèmes et couleurs (avec plein écran et cadran Waze dedans) · Heure et date · Confort de lecture · Plein soleil, animations, unités · Texte, néon, voile de nuit · Images et vidéos en roulant (doublon D4).')
   + row(p, 'Luminosité et nuit — 1 page', 'Mode nuit · Luminosité · Plus sombre la nuit · Pause fatigue.')
   + row(p, 'Widget route — 7 pages', 'Vue et taille · Paysage et heure du jour · Villes et bâtiments · Routes, trafic et panneaux · Lieux à visiter · Guide du coin · Cartes hors ligne.')
   + row(p, 'Musique — 4 pages', 'Appli de musique (présentation, disposition, écriture, couleurs) · Pochette en fond · Télécommande des passagers · Musique de chaque profil.')
   + row(p, 'Télé, radios et Dashcam — 1 page d’aiguillage', 'Ouvre les réglages dans Dashcam, Télé (IPTV) et Radios, plus Images et vidéos en roulant. Aucun réglage propre : que des portes.')
   + row(p, 'GPS et Waze — 7 pages', '🧱 Barre du haut forcée · Cadre GPS et alignement · Cacher Waze hors de l’accueil · Vue conducteur · Adresses · Parkings · Autour de moi et Google.')
   + row(p, 'Vitesse et zones de danger — 2 pages', 'Alerte de vitesse (panneau, limitations hors ligne, son, marge) · Zones de danger (volume, sons).')
   + row(p, 'Alertes de la route — 2 pages', 'Alertes de la route (ZFE, tunnel, aires, Crit’Air) · Bouchons en direct (clé TomTom, couleurs).')
   + row(p, 'Panneaux — 1 page', 'Panneaux de sortie, fréquence, stations avec prix, panneau SORTIE, grandes villes et distances.')
   + row(p, 'Ma voiture — 5 pages', 'Apprendre ma voiture · Données CAN · Alertes portes/coffre/ceinture · Tension batterie · Applis de l’autoradio (paramètres voiture, DSP, ventilateur, TPMS, caméra, dashcam).')
   + row(p, 'Entretien — 1 page', 'Prochaine vidange (km et date), intervalle, prochain contrôle technique. Le dossier factures et la fiche technique vivent dans l’onglet Entretien, pas ici.')
   + row(p, 'Trajets — 3 pages', 'Enregistrement des trajets · Organisation et données · Péages (estimation).')
   + row(p, 'Carburant et tickets — 3 pages', 'Carburant et stations · Envoyer depuis le téléphone · Budget de la voiture.')
   + row(p, 'Météo — 3 pages', 'Actualisation · Affichage et vigilance · Météo devant toi.')
   + row(p, 'Notifications et démarrage — 3 pages', 'Alertes et pense-bêtes (autonomie) · Cloche : contenu et historique · Messages, QR, logos, radar.')
   + row(p, 'Système — 7 pages', 'Mises à jour · Sauvegarde · Stockage et nettoyage · Voiture prêtée · Autorisations · Données 4G et rapport du mois · Code des réglages.')
   + row(p, 'Aide et dépannage — 7 pages (+ cette page)', 'Aide et visites guidées · Nouveautés de chaque version · Rapport de diagnostic · À propos · Journal des réglages · Remise à zéro par partie · Inventaire des réglages (8.35, périmé S1).')
   + row(p, '✅ Fait — à toi de vérifier',
     'Ouvre les Réglages : 12 rubriques à gauche. Essaie la recherche avec « barre », « radar », « pause fatigue », « guide du coin », « cartes hors ligne », « taille du texte » : chaque réglage se retrouve à son nouvel endroit. Le paquet 8.42 est prêt et testé mais <b>pas poussé</b> : dis-moi « publie » quand tu veux le mettre en ligne, ou dis-moi ce que tu veux changer dans le rangement.');
 }

 safe(() => {
  const c = SETCATS.find(x => x[0] === 'Système');
  if (c && !c[1].some(s => s[0] === NOM)) c[1].push([NOM, page]);
  const O = window.Settings796 && Settings796.ORDER;
  if (O) for (const g of O) for (const r of g) {
   if (r.label === 'Aide et dépannage' && !r.pages.some(x => x[1] === NOM)) r.pages.unshift(['Système', NOM]);
  }
  if (window.Settings720) Settings720.index = null;
 });
 window.Audit842 = { page, NOM };
})();
