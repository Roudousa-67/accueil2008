/* 8.42 : regroupements des Réglages validés par Roudousa (18 rubriques
   -> 12, propositions P1 à P18 de l'audit). Affichage seulement : aucune
   fonction, aucun réglage et aucune donnée supprimés. Test statique :
   les 12 rubriques, pages fusionnées retirées de la liste après
   déplacement de leurs lignes, doublons d'affichage retirés (barre
   forcée une seule fois, compagnon Masque une seule fois), Widget
   route 7 -> 3 pages, renommages, pages d'aiguillage Sons/Téléphone,
   technique pliée en Avancé, filet de sécurité (aucune page perdue),
   recherche reconstruite, page d'audit appliquée, version/journal/
   release 8.42 alignés (sha vide avant publication ou 64 hex après). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/reglages842.js');
const audit = read('sources_assets/audit842.js');

/* Les 12 rubriques, dans l'ordre, et rien d'autre dans la grande liste. */
const DOUZE = ['Écran d’accueil', 'Apparence et lecture', 'Luminosité et nuit',
  'Widget route', 'Musique, télé et radios', 'GPS et Waze', 'Route et alertes',
  'Ma voiture et entretien', 'Trajets, carburant et budget', 'Météo et lieux',
  'Notifications et démarrage', 'Système et aide'];
check('12 rubriques définies', DOUZE.every(l => js.includes("rub('" + l + "'")));
check('grande liste remplacée 4+4+4',
  js.includes('ORDER.splice(0, ORDER.length, douze.slice(0, 4), douze.slice(4, 8), douze.slice(8, 12))'));
check('inventaire avant/après exposé (audit + compte réel)',
  js.includes('window.Reglages842') && js.includes('pagesParRubrique'));

/* Pages fusionnées retirées de la liste, lignes déplacées avant. */
check('pages fusionnées retirées (barre doublon, confort, météo devant, guide, cartes, inventaire)',
  js.includes("const REMOVED = [[A, '🧱 Barre du haut forcée'], CONFORT, DEVANT, GUIDE, CARTES, [T, 'Inventaire des réglages']]"));
check('lignes déplacées : barre/cadran vers GPS, diagnostic vers Rapport',
  js.includes('Cacher les barres Android') && js.includes('Diagnostic barre Waze')
  && js.includes("section: 'Plein écran et cadran Waze'"));
check('lignes déplacées : texte, voile, plein soleil, consommation, pause, radar',
  js.includes('Taille du texte') && js.includes('Voile de nuit') && js.includes('Plein soleil')
  && js.includes('Unité de consommation') && js.includes('Pause fatigue') && js.includes('Radar de pluie'));
check('guide du coin et cartes hors ligne déplacés avec préfixe (recherche)',
  js.includes("prefix: 'Guide du coin — '") && js.includes("prefix: 'Cartes hors ligne — '"));

/* Doublons d'affichage retirés, fonction conservée à l'autre endroit. */
check('compagnon Masque : installation une seule fois + renvoi bouton',
  js.includes('Appli compagnon') && js.includes('une seule fois')
  && js.includes('Ouvrir Cacher Waze'));
check('images en roulant une seule fois', js.includes("titles: /^Images et vidéos en roulant/"));

/* Widget route 7 -> 3, renommages, aiguillages, Avancé, filet. */
check('Widget route 3 pages', js.includes("'Vue, taille et paysage'")
  && js.includes("'Décor détaillé'") && js.includes("'Lieux, guide et cartes hors ligne'"));
check('renommages clarifiés + anciens liens traduits',
  js.includes("'Icônes 4G, Bluetooth, Wi-Fi'") && js.includes("'Barre du haut et plein écran'")
  && js.includes("'Texte, néon et lecture'") && js.includes("'Animations des pages'")
  && js.includes("'Messages, QR et logos'") && js.includes('window.openSet'));
check('pages d’aiguillage Sons des alertes + Téléphone et passagers',
  js.includes("addPage(N, 'Sons des alertes'") && js.includes("addPage(T, 'Téléphone et passagers'"));
check('technique pliée en Avancé, rouverte par la recherche',
  js.includes('data-rg842-fold') && js.includes('Avancé (technique, une seule fois)'));
check('filet de sécurité : aucune page perdue, tout non rangé va dans Système et aide',
  js.includes('const safety = []') && js.includes('douze[11].pages.push'));
check('recherche reconstruite (index invalidé)', js.includes('Settings720.index = null'));

/* Page d'audit appliquée, rangée dans Système et aide par reglages842. */
check('audit appliqué 8.42, P1 à P18, avant/après',
  audit.includes('🧹 Audit des réglages — appliqué (8.42)')
  && audit.includes('P1 à P18') && audit.includes('18 rubriques → 12'));
check('audit : aucune fonction supprimée, paquet pas poussé dit honnêtement',
  audit.includes('aucune fonction') && audit.includes('pas poussé'));

/* Version, journal, balises, release, package.json. */
const v4 = read('sources_assets/v4.js');
check('version 8.47', v4.includes("const APP_VERSION = '8.47';"));
check('journal 8.43 en premier, 8.42 ensuite',
  v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'")
  && v4.indexOf("['8.41'") < v4.indexOf("['8.40'"));
check('journal 8.42 : 18 -> 12, recherche, audit',
  v4.includes('18 rubriques deviennent 12') && v4.includes('Audit des réglages'));
const idx = read('sources_assets/index.html');
check('balises audit842 puis reglages842, après accueil841',
  idx.indexOf('src="accueil841.js"') >= 0
  && idx.indexOf('src="accueil841.js"') < idx.indexOf('src="audit842.js"')
  && idx.indexOf('src="audit842.js"') < idx.indexOf('src="reglages842.js"'));
const rel = JSON.parse(read('distribution/release842.json'));
check('release 8.42, sha vide avant publication ou 64 hex après (aligné v835-v841)',
  rel.version === '8.42' && rel.apk.includes('v8.42')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.42 : regroupements + aucune fonction perdue',
  rel.notes.includes('18 rubriques -> 12') && rel.notes.includes('aucune fonction'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v842 après v841 dans npm test',
  pkg.scripts.test.indexOf('node v841.cjs') >= 0
  && pkg.scripts.test.indexOf('node v841.cjs') < pkg.scripts.test.indexOf('node v842.cjs'));

if (fails) { console.error(fails + ' échec(s) v842'); process.exit(1); }
console.log('v842 OK');
