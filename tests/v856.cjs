/* 8.56 : quatre fonctions validées (1 trajet, 21 reprendre TV,
   25 recherche réglages + récents, 17 santé du poste).
   La fonction 5 (alerte prix) n'est PAS incluse : gardée absente. */
const fs = require('fs'), assert = require('assert'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const v4 = read('sources_assets/v4.js');
const idx = read('sources_assets/index.html');
const mod = read('sources_assets/ameliorations856.js');
const tv = read('sources_assets/tv822.js');

/* Version, journal, chargement, release, package. */
assert(v4.includes("APP_VERSION = '8.56'"), 'APP_VERSION 8.56');
assert(v4.indexOf("['8.56'") >= 0 && v4.indexOf("['8.56'") < v4.indexOf("['8.55'"), 'journal 8.56 en premier');
assert(idx.includes('<script src="ameliorations856.js"></script>'), 'module chargé dans index.html');
assert(idx.indexOf('iptvrapide850.js') < idx.indexOf('ameliorations856.js'), 'module chargé après iptvrapide850');
const rel = JSON.parse(read('distribution/release856.json'));
assert(rel.version === '8.56' && rel.apk.includes('v8.56') && rel.sha256 === '', 'release856, sha vide');
const pkg = JSON.parse(read('tests/package.json'));
assert(pkg.scripts.test.includes('node v855.cjs && node v856.cjs && node native738.cjs'),
  'package.json : v856 après v855');

/* Fonction 5 absente : ni code, ni journal, ni notes de release. */
assert(!/amel856:prix|prix856|alertePrix|priceAlert/.test(mod), 'aucun code alerte prix');
assert(mod.includes("la 5, alerte prix,\n   n'est PAS incluse"), 'absence fonction 5 écrite dans le module');
assert(!/alerte prix/i.test(rel.notes), 'release856 sans alerte prix');

/* 1 · Trajet : clés existantes réutilisées, inconnu honnête. */
for (const x of ["store.get('trkCur'", "store.get('trip'", "store.get('trkStop'",
  'destination inconnue', 'ARRIVÉE ESTIMÉE', 'KM RESTANTS', 'CARBURANT ESTIMÉ',
  "store.get('tomtomKey740'", 'à vol d’oiseau', 'consommation inconnue',
  'data-amel856-trajet']) assert(mod.includes(x), 'trajet : ' + x);
/* 21 · Reprendre TV : stockage tv822 existant, design gardé. */
for (const x of ["'tvPrefs822_'", 'recent856', "store.get('tvSimple830'",
  'data-amel856-tv', 'REPRENDRE', 'Tv822.play']) assert(mod.includes(x), 'tv : ' + x);
assert(tv.includes('liveCountriesHtml(p)') && tv.includes('liveChansHtml(p)')
  && tv.includes('‹ Pays'), 'chaînes remplacent pays gardé (tv822 inchangé)');
/* 25 · Recherche + récents : 1 lettre, localStorage. */
for (const x of ['setRecents856', 'mots.length >= 1', 'Derniers réglages utilisés',
  'data-amel856-recents']) assert(mod.includes(x), 'réglages : ' + x);
/* 17 · Santé du poste : Système et aide, inconnu, rapport sans secret. */
for (const x of ['Santé du poste', 'systeme et aide', 'Stockage', 'Mémoire', 'Shizuku',
  'Barre du haut / overscan', 'rapportSante', 'Aucun secret', "'inconnu'",
  'shizuku846Etat', 'barre847Etat', 'diagnostic835']) assert(mod.includes(x), 'santé : ' + x);
assert(!/fingerprint|password|mot de passe.*rapport/i.test(
  mod.slice(mod.indexOf('function rapportSante'), mod.indexOf('let rapportAffiche'))),
  'rapport : aucun champ secret');

/* --- Simulation réelle du module (globales de l'application) --- */
const data = new Map();
const store = {
  get: (k, d) => data.has(k) ? data.get(k) : d,
  set: (k, v) => data.set(k, v)
};
const prefs = { hid: {}, ord: {}, hideCh: [], cord: {},
  fav: { live: [], vod: [], series: [] },
  res: {
    'vod:9': { t: 2530, d: 5700, at: 2000, n: 'Film Test',
      it: { k: 'vod:9', t: 'vod', id: '9', name: 'Film Test', logo: '', cat: 'c1' }, ep: null, s: null },
    'series:7:e3': { t: 640, d: 2700, at: 3000, n: 'Série Test',
      it: { k: 'series:7', t: 'series', id: '7', name: 'Série Test', logo: '', cat: 'c2' },
      ep: { id: 'e3', n: 3, ext: 'mp4', title: 'Épisode 3' }, s: 2 }
  } };
const joue = [];
const sandbox = {
  console, setInterval: () => 0, setTimeout, Date, JSON, Math, Number, String, Array, Object,
  store, esc: s => String(s == null ? '' : s),
  palette: () => ({ card: '#111', card2: '#222', txt: '#fff', mut: '#999', acc: '#36f', onAcc: '#fff', r: 16 }),
  curP: null, tab: 'home', homePage: 0, editing: false,
  render: () => {}, act: () => {}, toast: () => {},
  APP_VERSION: '8.56', hav: () => 12.3, consumption: () => null,
  moving: () => false, gbLive: false, loc: null, trk: null, trip: null,
  getJSON: () => Promise.reject(new Error('hors ligne')),
  navigator: {}, performance: {},
  localStorage: { length: 0, key: () => null, getItem: () => null },
  document: { addEventListener: () => {}, getElementById: () => null,
    querySelector: () => null, createElement: () => ({ style: {} }) },
  SETCATS: [
    ['GPS et navigation', [['Adresses', () => '']]],
    ['Système', [['Mises à jour', () => ''], ['Rapport de diagnostic', () => '']]]
  ],
  setCat: 0, setSub: 0
};
sandbox.window = sandbox;
sandbox.Settings796 = { S: { part: null, list: false },
  ORDER: [[{ label: 'Système et aide', pages: [['Système', 'Mises à jour'], ['Système', 'Rapport de diagnostic']] }]] };
sandbox.Settings720 = { query: '', filter: '', index: [1] };
store.set('tvSimple830', { sec: 'live', lastK: 'live:1' });
store.set('addrHome', '12 rue des Lilas, Strasbourg');
sandbox.Tv822 = {
  V: { sec: 'live', edit: false, full: false, ser: null },
  D: { items: { live: [{ k: 'live:1', t: 'live', id: '1', name: 'Chaîne Test', logo: '', cat: 'FR' }] } },
  P: () => prefs, curList: () => ({ id: 'l1' }),
  play: (it, ep, s) => joue.push([it && it.k, ep && ep.id, s])
};
vm.createContext(sandbox);
vm.runInContext(mod, sandbox);
const A = sandbox.Ameliorations856;
assert(A && A.version === '8.56', 'module exposé');

/* 1 · Pas de trajet actif : rien. Parcours frais : carte possible. */
assert(A.trajetActif() === null, 'aucun trajet : pas de carte');
store.set('trkCur', { t0: Date.now() - 20 * 60000, t1: Date.now() - 60000, km: 14.2, from: 'Strasbourg', to: 'Saverne' });
const t = A.trajetActif();
assert(t && Math.abs(t.km - 14.2) < 0.01 && t.from === 'Strasbourg', 'parcours trkCur réutilisé');
A.retenirDestination('12 rue des Lilas, Strasbourg');
assert(store.get('dest856').label === 'Maison', 'destination maison sans adresse stockée');

/* 21 · Reprendre tout : Direct (lastK), Film et Série (res), positions. */
let R = A.tvReprises();
assert(R.live.it.name === 'Chaîne Test', 'direct : dernière chaîne tvSimple830');
assert(R.vod.it.name === 'Film Test' && R.vod.pos.t === 2530, 'film : position res réutilisée');
assert(R.series.ep.n === 3 && R.series.s === 2 && R.series.pos.t === 640, 'série : épisode + position');
sandbox.Tv822.play({ k: 'live:2', t: 'live', id: '2', name: 'Autre Chaîne', logo: '', cat: 'FR' });
assert(prefs.recent856.live.it.name === 'Autre Chaîne', 'direct retenu dans tvPrefs822 (recent856)');
assert(data.get('tvPrefs822_l1') === prefs, 'même objet de préférences tv822 sauvegardé');
R = A.tvReprises();
assert(R.live.it.name === 'Autre Chaîne', 'direct : dernier commencé en premier');

/* 25 · Récents réglages : ouverture retenue, 1 lettre gardée. */
sandbox.tab = 'settings'; sandbox.setCat = 0; sandbox.setSub = 0;
sandbox.act('set804:open:0:0');
assert(A.setRecents().length === 1 && A.setRecents()[0].sub === 'Adresses',
  'dernier réglage utilisé retenu (setRecents856)');

/* 17 · Santé : page rangée dans Système et aide, inconnu sans pont. */
const catSys = sandbox.SETCATS.find(c => c[0] === 'Système');
assert(catSys[1].some(s => s[0] === 'Santé du poste'), 'page Santé du poste ajoutée');
assert(sandbox.Settings796.ORDER[0][0].pages.some(([c, s]) => c === 'Système' && s === 'Santé du poste'),
  'rangée dans Système et aide, pas Autres réglages');
const sante = A.sante();
assert(sante.stockage.val === 'inconnu' && sante.memoire.val === 'inconnu'
  && sante.shizuku.val === 'inconnu' && sante.barre.val === 'inconnu',
  'sans pont natif : inconnu écrit partout');
const rapport = A.rapportSante();
assert(rapport.includes('Santé du poste') && rapport.includes('inconnu')
  && rapport.includes('Aucun secret') && !/12 rue des Lilas/.test(rapport),
  'rapport exportable sans secret ni adresse');

console.log('v856 OK');
