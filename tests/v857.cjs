/* 8.57 : retrait complet de la fonction 1 (carte Trajet en cours
   sur l'Accueil), demande de Roudousa 2026-12-21 :
   « N'ajoute pas le un je le veux pas ».
   Gardées : 21 reprendre TV, 25 recherche réglages + récents,
   17 santé du poste. Fonction 5 (alerte prix) toujours absente. */
const fs = require('fs'), assert = require('assert'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const v4 = read('sources_assets/v4.js');
const idx = read('sources_assets/index.html');
const mod = read('sources_assets/ameliorations856.js');
const tv = read('sources_assets/tv822.js');

/* Version, journal, chargement, release, package. */
assert(v4.includes("APP_VERSION = '8.58'"), 'APP_VERSION 8.58');
assert(v4.indexOf("['8.57'") >= 0 && v4.indexOf("['8.57'") < v4.indexOf("['8.56'"),
  'journal 8.57 en premier');
const journal857 = v4.slice(v4.indexOf("['8.57'"), v4.indexOf("['8.56'"));
assert(/Retrait de la carte/.test(journal857) && /fonction 1/.test(journal857),
  'journal 8.57 : retrait fonction 1 écrit');
assert(idx.includes('<script src="ameliorations856.js"></script>'), 'module toujours chargé');
const rel = JSON.parse(read('distribution/release857.json'));
assert(rel.version === '8.57' && rel.apk.includes('v8.57')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)), 'release857, sha vide ou publié');
assert(/retrait complet de la carte Trajet en cours/i.test(rel.notes),
  'release857 : retrait écrit');
const pkg = JSON.parse(read('tests/package.json'));
assert(pkg.scripts.test.includes('node v856.cjs && node v857.cjs && node v858.cjs && node native738.cjs'),
  'package.json : v857 après v856');

/* Fonction 1 absente : ni carte, ni capture, ni estimation. */
for (const x of ['trajetActif', 'retenirDestination', 'trajetHtml', 'paintTrajet',
  'capturerPont', 'consoConnue', 'majRoute', 'data-amel856-trajet', 'amel856:trip',
  'tomtomKey740', 'ARRIVÉE ESTIMÉE', 'KM RESTANTS', 'CARBURANT ESTIMÉ',
  "store.get('trkCur'", "store.get('trip'", 'wazeTo'])
  assert(!mod.includes(x), 'fonction 1 absente : ' + x);
assert(mod.includes("store.set('dest856', null)"),
  'destination éventuelle de la 8.56 effacée au chargement');
assert(mod.includes('RETIRÉE complètement'), 'retrait écrit dans le module');

/* Fonction 5 toujours absente. */
assert(!/amel856:prix|prix856|alertePrix|priceAlert/.test(mod), 'aucun code alerte prix');
assert(!/alerte prix bas/i.test(rel.notes.replace(/n’est toujours pas ajoutée|non ajoutée/gi, '')),
  'release857 sans alerte prix ajoutée');

/* Gardées : 21 TV, 25 réglages, 17 santé. */
for (const x of ["'tvPrefs822_'", 'recent856', "store.get('tvSimple830'",
  'data-amel856-tv', 'REPRENDRE', 'Tv822.play']) assert(mod.includes(x), 'tv gardée : ' + x);
assert(tv.includes('liveCountriesHtml(p)') && tv.includes('liveChansHtml(p)')
  && tv.includes('‹ Pays'), 'chaînes remplacent pays gardé (tv822 inchangé)');
for (const x of ['setRecents856', 'mots.length >= 1', 'Derniers réglages utilisés',
  'data-amel856-recents']) assert(mod.includes(x), 'réglages gardés : ' + x);
for (const x of ['Santé du poste', 'systeme et aide', 'Stockage', 'Mémoire', 'Shizuku',
  'Barre du haut / overscan', 'rapportSante', 'Aucun secret', "'inconnu'"])
  assert(mod.includes(x), 'santé gardée : ' + x);

/* --- Simulation réelle du module --- */
const data = new Map();
const store = {
  get: (k, d) => data.has(k) ? data.get(k) : d,
  set: (k, v) => data.set(k, v)
};
const prefs = { hid: {}, ord: {}, hideCh: [], cord: {},
  fav: { live: [], vod: [], series: [] },
  res: { 'vod:9': { t: 2530, d: 5700, at: 2000, n: 'Film Test',
    it: { k: 'vod:9', t: 'vod', id: '9', name: 'Film Test', logo: '', cat: 'c1' },
    ep: null, s: null } } };
const sandbox = {
  console, setInterval: () => 0, setTimeout, Date, JSON, Math, Number, String, Array, Object,
  store, esc: s => String(s == null ? '' : s),
  palette: () => ({ card: '#111', card2: '#222', txt: '#fff', mut: '#999', acc: '#36f', onAcc: '#fff', r: 16 }),
  curP: null, tab: 'home', homePage: 0, editing: false,
  render: () => {}, act: () => {}, toast: () => {},
  APP_VERSION: '8.57', gbLive: false,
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
store.set('dest856', { label: 'Maison', lat: 48.5, lon: 7.7, at: Date.now() });
store.set('trkCur', { t0: Date.now() - 600000, t1: Date.now(), km: 9.4, from: 'A', to: 'B' });
sandbox.Tv822 = {
  V: { sec: 'live', edit: false, full: false, ser: null },
  D: { items: { live: [{ k: 'live:1', t: 'live', id: '1', name: 'Chaîne Test', logo: '', cat: 'FR' }] } },
  P: () => prefs, curList: () => ({ id: 'l1' }),
  play: () => {}
};
vm.createContext(sandbox);
vm.runInContext(mod, sandbox);
const A = sandbox.Ameliorations856;
assert(A && A.version === '8.57', 'module exposé 8.57');
assert(!A.trajetActif && !A.retenirDestination, 'aucune API trajet, même parcours actif');
assert(store.get('dest856') === null, 'destination 8.56 effacée, parcours ignoré');
const R = A.tvReprises();
assert(R.live.it.name === 'Chaîne Test' && R.vod.pos.t === 2530, '21 : reprises TV gardées');
sandbox.tab = 'settings'; sandbox.setCat = 0; sandbox.setSub = 0;
sandbox.act('set804:open:0:0');
assert(A.setRecents().length === 1 && A.setRecents()[0].sub === 'Adresses',
  '25 : récents réglages gardés');
const sante = A.sante();
assert(sante.stockage.val === 'inconnu' && sante.shizuku.val === 'inconnu',
  '17 : santé gardée, inconnu sans pont');
assert(sandbox.SETCATS.find(c => c[0] === 'Système')[1]
  .some(s => s[0] === 'Santé du poste'), '17 : page Santé du poste gardée');

console.log('v857 OK');
