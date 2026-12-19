'use strict';
// 8.38 : Accueil cadré sur le ROCO K706 1280×720 (vidéo 8.37 : bas coupé,
// onglets coupés à droite, widgets Mapbox/Waze énormes). Cause mesurée :
// grille 696 px pour 633 disponibles, lecteur + dock finissaient à 777 px.
// Correction : échelle limitée par la hauteur, marges de sécurité, widgets
// centraux bornés moins hauts, rangée du bas fixe (lecteur + dock entiers),
// en-tête resserré entier, plein835 ne force plus left/top à 0.
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { make } = require('./regression.cjs');
const extra = eval(fs.readFileSync(__dirname + '/v761.cjs', 'utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js') + 1, 0, 'settings764.js', 'settings765.js', 'decor766.js', 'view3d793.js');
extra.push('lim795.js', 'speed795.js', 'settings796.js', 'maj797.js', 'ciel799.js', 'resume799.js',
 'musique799.js', 'signaux799.js', 'jeux800-data.js', 'jeux800.js', 'phares800.js', 'nouveau805.js',
 'voyage805.js', 'distant805.js', 'design806.js', 'forme807.js', 'menage809.js', 'raccourcis811.js',
 'barre813.js', 'ameliorations816.js', 'trajets817.js', 'applis818.js', 'stats818.js', 'divers818.js',
 'outils820.js', 'jeux820-data.js', 'jeux820.js', 'radio820.js', 'iptv820.js', 'trajets820.js',
 'reglages820.js', 'accueil820.js', 'cts829.js', 'tram829.js', 'lignes821.js', 'tv822.js',
 'radio825.js', 'tvclavier825.js', 'activites826.js', 'jeux826.js', 'nav830.js', 'tvvolant830.js',
 'dashcam833.js', 'barre834.js', 'plein835.js', 'reglages835.js', 'recherche835.js',
 'accueil836.js', 'accueil837.js', 'accueil838.js', 'accueil839.js', 'ecran837.js', 'perf837.js');
(async () => {
 const t = make({ canvas: true, extraScripts: extra }), { run, w } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 ok('chargement');
 assert.equal(run('APP_VERSION'), '8.45', 'version 8.43');

 // --- Écran réel K706 : 1280×720, densité 1, diagnostic réel
 Object.defineProperty(w, 'innerWidth', { value: 1280, configurable: true });
 Object.defineProperty(w, 'innerHeight', { value: 720, configurable: true });
 Object.defineProperty(w, 'devicePixelRatio', { value: 1, configurable: true });
 let diag = { brand: 'ROCO', model: 'K706', androidVersion: '14', sdkInt: 29,
  widthPx: 1280, heightPx: 720, density: 1, densityDpi: 160,
  windowWidthPx: 1280, windowHeightPx: 720, insetTopPx: 0, insetBottomPx: 0,
  insetLeftPx: 0, insetRightPx: 0, statusBarHeightPx: 72, navigationBarHeightPx: 154,
  statusBarVisible: false, navigationBarVisible: false, systemBarsVisible: false,
  immersiveRequested: true, immersiveApplied: true };
 w.GpsDock.diagnostic835 = () => JSON.stringify(diag);
 run('store.set("cadran837","auto"); store.set("gbMode","cadre"); gbLive=false; Ecran837.diag(); Ecran837.appliquer();');
 let e = run('window.__ecran837');
 assert.equal(e.cadran, false, 'sans cadran détecté');
 assert.equal(e.fit838, true, 'mode cadré 8.38 actif sur autoradio');
 assert.equal(e.LH, 720, 'sans cadran: scène logique 720 de haut, entière');
 assert.ok(Math.abs(e.s - 706 / 720) < 0.001, 'sans cadran: échelle ≈0,981 (marges 6 haut / 8 bas)');
 assert.ok(e.insets.left + e.LW * e.s <= 1280 - 6 + 1, 'sans cadran: rien ne déborde à droite');
 assert.ok(e.insets.top + e.LH * e.s <= 720 - 8 + 1, 'sans cadran: lecteur + dock entiers, bas à ≤712');
 ok('1280x720 sans cadran cadré');

 // --- Cadran Waze ouvert : barre 72 px réservée, scène entière réduite
 diag = { ...diag, statusBarVisible: true, systemBarsVisible: true, cadranProbable837: true };
 run('gbLive=true; Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.cadran, true, 'cadran Waze détecté');
 assert.equal(e.insets.top, 72, 'réserve exacte 72 px cadran ouvert');
 assert.equal(e.LH, 720, 'cadran: scène logique 720 entière');
 assert.ok(Math.abs(e.s - 640 / 720) < 0.001, 'cadran: échelle ≈0,889, tout rétrécit ensemble');
 assert.equal(run("document.getElementById('stage').style.top"), '72px', 'scène sous la barre du poste');
 assert.ok(72 + e.LH * e.s <= 720 - 8 + 1, 'cadran: bas entier sous la barre');
 ok('1280x720 avec cadran Waze cadré');

 // --- Cadran fermé : retour sans réserve
 diag = { ...diag, statusBarVisible: false, systemBarsVisible: false, cadranProbable837: false };
 run('gbLive=false; Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.insets.top, 6, 'cadran fermé: réserve retirée');
 assert.ok(Math.abs(e.s - 706 / 720) < 0.001, 'cadran fermé: échelle sans cadran');
 ok('retour sans cadran');

 // --- Accueil borné : règles qui empêchent le bas coupé
 const acc = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'accueil838.js'), 'utf8');
 for (const needle of ['fit838-ancestor', 'fit838-layout-chrome', '--homeBottom838',
   'grid-template-rows:repeat(5,minmax(0,1fr)) var(--homeBottom838,96px)',
   'r830-fit838', 'tagHome838', 'Accueil838'])
  assert.ok(acc.includes(needle), 'accueil838: ' + needle);
 // Dock 6 raccourcis + widget musique -> source : inchangés
 for (const needle of ["'d:home', 'd:phone', 'd:settings'", 'openSource', 'YouTube Music'])
  assert.ok(acc.includes(needle), 'accueil838 conservé: ' + needle);

 // --- plein835 ne force plus la scène à 0,0 (cause du bas coupé)
 const plein = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'plein835.js'), 'utf8');
 assert.ok(!plein.includes('#stage{left:0!important;top:0!important'),
  'plein835: left/top forcés à 0 supprimés');
 assert.ok(plein.includes('window.__ecran837'), 'plein835 respecte la pose ecran837');
 assert.ok(!plein.includes("scale(' + (W / LW) + ',' + (H / LH)"),
  'plein835: plus d’étirement X/Y séparés');

 // --- ecran837 : marges de sécurité + échelle hauteur + plafond natif
 const ecran = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'ecran837.js'), 'utf8');
 for (const needle of ['r830-fit838', '--homeBottom838', 'windowWidthPx', 'targetH'])
  assert.ok(ecran.includes(needle), 'ecran837 8.38: ' + needle);

 // --- Release 8.38 + empreintes des releases précédentes vide/remplies
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release838.json'), 'utf8'));
 assert.equal(rel.version, '8.38');
 assert.ok(rel.apk.endsWith('/v8.38/Accueil2008GT_v8.38.apk'));
 assert.ok(rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256), 'sha256 8.38 vide avant publication ou rempli après');
 for (const needle of ['1280×720', '72 px', 'Mapbox', 'dock'])
  assert.ok(rel.notes.includes(needle), 'notes 8.38: ' + needle);
 for (const prev of ['release837.json', 'release836.json', 'release835.json']) {
  const p = path.join(__dirname, '..', 'distribution', prev);
  if (!fs.existsSync(p)) continue;
  const r = JSON.parse(fs.readFileSync(p, 'utf8'));
  assert.ok(r.sha256 === '' || /^[0-9a-f]{64}$/.test(r.sha256),
   prev + ': sha256 vide avant publication ou empreinte remplie après');
 }
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"),
  'journal 8.43 en premier, 8.42 ensuite');

 // --- Aucun démo/secret/workflow dans les fichiers publiés
 for (const f of ['ecran837.js', 'accueil838.js', 'plein835.js']) {
  const s = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', f), 'utf8');
  assert.ok(!/demo830|dashcam-demo|route-propositions/.test(s), 'propre: ' + f);
 }
 ok('fin');
 console.log('v838 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
