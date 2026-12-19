/* 8.48 : page Voiture allégée (demande Roudousa sur la capture :
   « 1. Enlève ça — 2. Ça aussi enlève »). Point 1 = tuile
   « Notice de la 2008 », point 2 = tuile « Schéma de la voiture ».
   Enlevées de la page Voiture seulement : définitions, fonctions,
   données et accès par la recherche gardés, aucun doublon dans
   Outils. Paquet complet, NON poussé. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const nav = read('sources_assets/nav830.js');
check('filtre Voiture seulement : sansTuileVoiture = notice + schema',
  nav.includes("const sansTuileVoiture = new Set(['notice', 'schema']);")
  && nav.includes("!(g === 'car' && sansTuileVoiture.has(a[0]))"));
check('définitions gardées (données/fonctions intactes, actions notice/schema)',
  nav.includes("['notice', 'car', '📘', 'Notice de la 2008', 'Le manuel en PDF'")
  && nav.includes("['schema', 'car', '🚗', 'Schéma de la voiture', 'Historique par partie'")
  && nav.includes("'asub818:notice'") && nav.includes("'asub818:schema'"));

/* Simulation réelle de nav830.js : page Voiture, Outils, ouverture. */
const actions = [];
const sandbox = {
  console,
  TABS: [['home', 'Accueil']],
  tab: 'car',
  tripSub: '',
  svcSubs: [],
  esc: (s) => String(s == null ? '' : s),
  render: () => {},
  pageFrame: (p, html) => html,
  act: (a) => actions.push(a),
  onBackKey: () => {},
};
sandbox.window = sandbox;
sandbox.Applis818 = {
  S: { sub: 'home' },
  subs: () => [['notice', 'Notice de la 2008'], ['schema', 'Schéma de la voiture'], ['notes', 'Notes']],
  playerBar: () => '',
};
vm.createContext(sandbox);
vm.runInContext(nav, sandbox);
const N = sandbox.Nav830;
const carKeys = N.appsOf('car').map((a) => a[0]);
check('page Voiture : Entretien, Trajets, Pleins, Papiers seulement',
  JSON.stringify(carKeys) === JSON.stringify(['entretien', 'trajets', 'pleins', 'papiers']));
const toolKeys = N.appsOf('tools').map((a) => a[0]);
check('aucun doublon recréé dans Outils (pas de x_notice / x_schema)',
  !toolKeys.includes('x_notice') && !toolKeys.includes('x_schema')
  && !toolKeys.includes('notice') && !toolKeys.includes('schema'));
check('fonctions toujours connues du système (all contient notice/schema)',
  N.all().some((a) => a[0] === 'notice') && N.all().some((a) => a[0] === 'schema'));
const html = N.page({ card: '#111', card2: '#222', txt: '#fff', mut: '#aaa', acc: '#c00', onAcc: '#fff', r: 16 });
check('HTML Voiture : 4 tuiles, ni Notice ni Schéma affichés',
  html.includes('Entretien') && html.includes('Trajets')
  && html.includes('Pleins') && html.includes('Papiers')
  && !html.includes('Notice de la 2008') && !html.includes('Schéma de la voiture'));
N.open('notice'); N.open('schema');
check('ouverture toujours possible (recherche/raccourci) : actions intactes',
  actions.includes('asub818:notice') && actions.includes('asub818:schema'));

const idx = read('sources_assets/index.html');
check('nav830 chargé, barre847 gardée, aucune balise des 100',
  idx.indexOf('src="nav830.js"') >= 0
  && idx.indexOf('src="nav830.js"') < idx.indexOf('src="barre847.js"')
  && idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);
check('docs 8.48 : points 1/2, pas poussé, données gardées',
  read('paquet-848-voiture/README.md').includes('Notice de la 2008')
  && read('paquet-848-voiture/README.md').includes('Schéma de la voiture')
  && read('paquet-848-voiture/README.md').includes('Pas poussé')
  && read('paquet-848-voiture/README.md').includes('données gardées'));

const v4 = read('sources_assets/v4.js');
check('version 8.49', v4.includes("const APP_VERSION = '8.49';"));
check('journal 8.49 en premier, 8.48 puis 8.47 ensuite',
  v4.indexOf("['8.49'") >= 0 && v4.indexOf("['8.49'") < v4.indexOf("['8.48'")
  && v4.indexOf("['8.48'") < v4.indexOf("['8.47'"));
check('journal 8.48 : tuiles enlevées, rien supprimé, sans doublon',
  v4.includes('Page Voiture allégée')
  && v4.includes('Rien n’est supprimé')
  && v4.includes('sans doublon dans Outils'));
const rel = JSON.parse(read('distribution/release849.json'));
check('release 8.49, sha vide avant publication ou 64 hex après',
  rel.version === '8.49' && rel.apk.includes('v8.49')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.49 : grande carte, profil qui a roulé, rien effacé',
  rel.notes.includes('grande carte plein écran')
  && rel.notes.includes('profil qui a roulé')
  && rel.notes.includes('Rien n’est effacé'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v848 après v847 dans npm test',
  pkg.scripts.test.indexOf('node v847.cjs') >= 0
  && pkg.scripts.test.indexOf('node v847.cjs') < pkg.scripts.test.indexOf('node v848.cjs'));

if (fails) { console.error(fails + ' échec(s) v848'); process.exit(1); }
console.log('v848 OK');
