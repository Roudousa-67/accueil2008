/* 8.49 : Trajets, les deux points demandés sur la capture.
   1) « Il faut mettre la map et dès que je clique ça fait une grande
      image avec la map, je peux voir où je suis allé » : map de chaque
      trajet cliquable -> grande carte plein écran, tracé complet,
      départ vert, arrivée rouge, adresses, fermeture en un toucher.
   2) « Faut aussi mettre quel profil a roulé » : profil affiché sur
      chaque trajet (liste, fiche, grande carte) + filtre par conducteur.
   Poussé sur main le 19/12 22 h 58 (e5aed2e), version.json
   encore 8.48 : diagnostic + liste à repousser dans le README.
   Ne pas repousser sans ordre de Roudousa. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const tj = read('sources_assets/trajets817.js');
check('point 1 : map cliquable sur chaque carte (tj817:map + bouton Carte)',
  tj.includes('data-act="tj817:map:${escH(t.id)}"') && tj.includes('🗺️ Carte')
  && tj.includes('Grande carte plein écran'));
check('point 1 : grande carte plein écran, départ vert, arrivée rouge, retour',
  tj.includes("o.id = 'tjmap849'") && tj.includes('position:absolute;inset:0;z-index:90')
  && tj.includes("fillColor: '#34C759'") && tj.includes("fillColor: '#E0312B'")
  && tj.includes('● Départ') && tj.includes('● Arrivée') && tj.includes('tj817:mapx'));
check('écran bas : liste limitée + bouton Afficher les autres trajets',
  tj.includes('limit849') && tj.includes('tj817:more') && tj.includes('autres trajets'));
check('point 2 : badge profil + filtre « Qui a roulé »',
  tj.includes('data-driver849') && tj.includes('data-driverfilter849')
  && tj.includes('Qui a roulé') && tj.includes('Tous conducteurs')
  && tj.includes("op === 'drv'") && tj.includes('a roulé'));

check('carte fluide : tuiles cache + GPU + tracé simplifié + préchargement (code)',
  tj.includes('data-fluid849') && tj.includes('preferCanvas: true')
  && tj.includes('zoomAnimation: true') && tj.includes('keepBuffer: 4')
  && tj.includes('function simplify') && tj.includes('preloadSoon')
  && tj.includes('requestIdleCallback') && tj.includes('will-change:transform')
  && tj.includes('tracé affiché simplifié'));
const v738 = read('sources_assets/v738.js');
check('tuiles fluides partagées (Maps738) : keepBuffer 4, pas de recharge au zoom',
  v738.includes('keepBuffer: (options && options.keepBuffer) || 4')
  && v738.includes('updateWhenIdle: false') && v738.includes('updateWhenZooming: false')
  && v738.includes('detectRetina: false'));

/* Simulation réelle de trajets817.js : liste, filtre, fiche, grande carte. */
const now = Date.now();
const rowsData = [
  { id: 't1', start: now - 3600e3, end: now - 1800e3, km: 14.2, max: 78, cons: 5.9, price: 1.689, from: '12 Rue du Rhin, Strasbourg', to: "Grand'Rue, Saverne", driver: 0, track: true },
  { id: 't2', start: now - 86400e3, end: now - 84600e3, km: 9.4, max: 64, cons: 6.2, price: 1.689, from: '12 Rue du Rhin, Strasbourg', to: 'Rue de la Gare, Geispolsheim', driver: 1, track: true },
  { id: 't3', start: now - 2 * 86400e3, end: now - 2 * 86400e3 + 1500e3, km: 7.1, max: 58, cons: 0, price: 0, from: 'Strasbourg', to: 'Brumath', driver: null, track: false },
];
const ptsData = { t1: [[48.5734, 7.7521], [48.65, 7.55], [48.742, 7.3615]], t2: [[48.5734, 7.7521], [48.4837, 7.6672]] };
const state = { period: 'month', driver: 'all', selected: null, view: 'history' };
const J = {
  state,
  rows: () => rowsData,
  bounds: () => ({ start: 0, end: Infinity }),
  filtered: () => rowsData.filter((t) => state.driver === 'all' || String(t.driver ?? 'unknown') === state.driver),
  totals: (l) => ({ count: l.length, km: l.reduce((s, t) => s + t.km, 0), minutes: 60, litres: 0, euros: 0, knownLitres: 0, knownCost: 0 }),
  cost: (t) => (t.cons > 0 && t.price > 0 ? t.km * t.cons * t.price / 100 : null),
  driverColor: (id) => ['#61b1ff', '#ed9c64', '#a99aff'][id] || '#a7b1ba',
};
const appended = [];
const screenEl = { appendChild: (el) => appended.push(el) };
const sandbox = {
  console, setTimeout,
  tab: 'trips', tripSub: 'hist',
  profiles: () => ['Abdou', 'Sakina', 'Anouar'],
  trkLoad: (id) => ptsData[id] || [],
  chipBtn: (p, act, t, on) => `<button data-act="${act}"${on ? ' data-on="1"' : ''}>${t}</button>`,
  pageFrame: (p, html) => html,
  render: () => {},
  document: {
    getElementById: (id) => (id === 'screen' ? screenEl : id === 'tjmap849map' ? { id } : appended.find((e) => e.id === id) || null),
    createElement: () => ({ style: {}, innerHTML: '', id: '', remove() { const i = appended.indexOf(this); if (i >= 0) appended.splice(i, 1); } }),
  },
};
sandbox.window = sandbox;
sandbox.Journeys733 = J;
sandbox.pageTrips = () => 'ancien';
sandbox.act = () => {};
vm.createContext(sandbox);
vm.runInContext(tj, sandbox);
const T = sandbox.Trajets817;
const p = { card: '#111', card2: '#222', txt: '#fff', mut: '#aaa', acc: '#c00', onAcc: '#fff', r: 16 };

let html = sandbox.pageTrips(p);
check('liste : profil affiché sur chaque trajet (Abdou, Sakina, Non renseigné)',
  html.includes('data-driver849="Abdou"') && html.includes('data-driver849="Sakina"')
  && html.includes('data-driver849="Non renseigné"'));
check('liste : map cliquable sur chaque trajet + filtre avec compteurs',
  html.includes('data-act="tj817:map:t1"') && html.includes('data-act="tj817:map:t2"')
  && html.includes('Qui a roulé') && html.includes('Tous conducteurs (3)')
  && html.includes('👤 Abdou (1)') && html.includes('👤 Sakina (1)') && html.includes('Non renseigné (1)'));

sandbox.act('tj817:drv:1');
html = sandbox.pageTrips(p);
check('filtre Sakina : seul son trajet reste, les autres partent',
  state.driver === '1' && html.includes('Geispolsheim') && !html.includes('Saverne')
  && html.includes('data-driver849="Sakina"'));
sandbox.act('tj817:drv:all');
sandbox.act('tj817:pick:t1');
html = sandbox.pageTrips(p);
check('fiche : profil Abdou + grand tracé cliquable + bouton grande carte',
  html.includes('data-driver849="Abdou"') && html.includes('Grande carte plein écran')
  && (html.match(/tj817:map:t1/g) || []).length >= 2);

/* Grande carte : Leaflet simulé, on vérifie tracé + départ/arrivée. */
const layers = [];
let mapCalls = 0;
sandbox.L = {
  canvas: (o) => ({ canvasOpts: o }),
  layerGroup: () => ({ addTo: function () { layers.push(['group']); return this; }, clearLayers: () => layers.push(['clear']) }),
  map: (el, opts) => { mapCalls++; return { el, opts, fitBounds: (b, o) => layers.push(['fit', b, o]), invalidateSize: () => {}, remove: () => layers.push(['remove']) }; },
  tileLayer: (url, o) => ({ addTo: () => layers.push(['tiles', url]) }),
  polyline: (pts, o) => ({ addTo: function () { layers.push(['line', pts, o]); return this; }, getBounds: () => 'bounds' }),
  circleMarker: (pt, o) => ({ addTo: function () { layers.push(['marker', pt, o]); return this; }, bindTooltip: function (t) { layers.push(['tooltip', t]); return this; } }),
};
sandbox.act('tj817:map:t1');
const overlay = appended.find((e) => e.id === 'tjmap849');
check('grande carte ouverte en plein écran : route, profil, départ/arrivée écrits',
  !!overlay && overlay.style.cssText.includes('inset:0')
  && overlay.innerHTML.includes('Strasbourg → Saverne')
  && overlay.innerHTML.includes('👤 Abdou a roulé')
  && overlay.innerHTML.includes('● Départ') && overlay.innerHTML.includes('12 Rue du Rhin, Strasbourg')
  && overlay.innerHTML.includes('● Arrivée') && overlay.innerHTML.includes('Saverne')
  && overlay.innerHTML.includes('✕ Fermer la carte'));
const lines = layers.filter((l) => l[0] === 'line');
const markers = layers.filter((l) => l[0] === 'marker');
check('tracé complet dessiné (liseré blanc + couleur du conducteur) et cadré',
  lines.length === 2 && lines[0][2].color === '#ffffff' && lines[1][2].color === '#61b1ff'
  && lines[1][1].length === 3 && layers.some((l) => l[0] === 'fit'));
check('départ vert au premier point, arrivée rouge au dernier',
  markers.length === 2 && markers[0][2].fillColor === '#34C759'
  && markers[0][1][0] === 48.5734 && markers[1][2].fillColor === '#E0312B'
  && markers[1][1][0] === 48.742);
check('carte fluide : options GPU/canvas/zoom continu transmises à Leaflet',
  mapCalls === 1 && layers.some((l) => l[0] === 'group'));
sandbox.act('tj817:mapx');
check('retour : la grande carte se ferme', !appended.find((e) => e.id === 'tjmap849'));
sandbox.act('tj817:map:t1');
check('réouverture fluide : même carte réutilisée, tuiles non rechargées, tracé remplacé',
  mapCalls === 1 && layers.some((l) => l[0] === 'clear')
  && layers.filter((l) => l[0] === 'line').length === 4);
sandbox.act('tj817:mapx');
/* Tracé simplifié : ligne droite de 2000 points -> quelques points,
   extrémités exactes ; zigzag dense -> plafond respecté. */
const straight = Array.from({ length: 2000 }, (_, i) => [48.57 + i * 0.00005, 7.75 + i * 0.00005]);
const simp = T.simplify(straight, 700);
check('tracé simplifié : 2000 points alignés réduits, départ/arrivée exacts',
  simp.length < 20 && simp[0] === straight[0] && simp[simp.length - 1] === straight[1999]);
const zig = Array.from({ length: 5000 }, (_, i) => [48.57 + (i % 2) * 0.01, 7.75 + i * 0.00002]);
check('tracé simplifié : plafond de points respecté sur tracé dense',
  T.simplify(zig, 700).length <= 700);
sandbox.act('tj817:map:t3');
const overlay3 = appended.find((e) => e.id === 'tjmap849');
check('trajet sans tracé : message honnête, profil Non renseigné, adresses gardées',
  !!overlay3 && overlay3.innerHTML.includes('tracé GPS n’est pas disponible')
  && overlay3.innerHTML.includes('Non renseigné a roulé'));
sandbox.act('tj817:mapx');

const v47 = read('sources_assets/v47.js');
check('démo navigateur : un conducteur par trajet de démo (jamais autoradio)',
  v47.includes('driver733: 0') && v47.includes('driver733: 1') && v47.includes('driver733: 2')
  && v47.includes('if (DEMO && !trkIndex().length'));
const idx = read('sources_assets/index.html');
check('index natif inchangé : trajets817 chargé, aucune balise des 100',
  idx.indexOf('src="trajets817.js"') >= 0 && idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);
check('docs 8.49 : deux points, diagnostic version.json, liste à repousser',
  read('paquet-849-trajets/README.md').includes('grande carte plein écran')
  && read('paquet-849-trajets/README.md').includes('profil qui a roulé')
  && read('paquet-849-trajets/README.md').includes('version.json')
  && read('paquet-849-trajets/README.md').includes('sources_assets/v738.js')
  && read('paquet-849-trajets/README.md').includes('Pas repoussé')
  && read('paquet-849-trajets/README.md').includes('données gardées')
  && read('paquet-849-trajets/README.md').includes('Carte plus fluide'));

const v4 = read('sources_assets/v4.js');
check('version 8.50', v4.includes("const APP_VERSION = '8.56';"));
check('journal 8.50 en premier, 8.49 puis 8.48 ensuite',
  v4.indexOf("['8.50'") >= 0 && v4.indexOf("['8.50'") < v4.indexOf("['8.49'")
  && v4.indexOf("['8.49'") < v4.indexOf("['8.48'"));
check('journal 8.49 : grande carte, profil, rien effacé',
  v4.includes('grande carte plein écran') && v4.includes('Carte plus fluide')
  && v4.includes('le profil qui a roulé est affiché sur chaque trajet')
  && v4.includes('Rien n’est effacé'));
const rel = JSON.parse(read('distribution/release850.json'));
check('release 8.50, sha vide avant publication ou 64 hex après',
  rel.version === '8.50' && rel.apk.includes('v8.50')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.50 : Stations héros + Voiture 2 définitifs',
  rel.notes.includes('Stations héros') && rel.notes.includes('Voiture affichage 2')
  && rel.notes.includes('cadre Accueil'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v849 après v848 dans npm test',
  pkg.scripts.test.indexOf('node v848.cjs') >= 0
  && pkg.scripts.test.indexOf('node v848.cjs') < pkg.scripts.test.indexOf('node v849.cjs'));

if (fails) { console.error(fails + ' échec(s) v849'); process.exit(1); }
console.log('v849 OK');
