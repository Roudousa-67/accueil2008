'use strict';
// 8.37 : écran exact 1280×720 (K706, densité 1), réserve 72 px seulement
// cadran Waze ouvert, démarrage différé des gros modules, diagnostic
// Android corrigé (API 29 = Android 10, ROM « 14 » incohérente).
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
 const t0 = Date.now();
 const t = make({ canvas: true, extraScripts: extra }), { run, w } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 ok('chargement');
 assert.equal(run('APP_VERSION'), '8.43', 'version 8.43');
 console.log('chargement complet jsdom (tous modules): ' + (Date.now() - t0) + ' ms');

 // --- index : différés perf837, ecran/perf chargés, aucun démo/comparateur
 const index = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'index.html'), 'utf8');
 const defer = [...index.matchAll(/data-perf837="([^"]+)"/g)].map(m => m[1]);
 // 8.40 : tvvolant830 + pip830 différés aussi (lancement rapide) = 13.
 assert.equal(defer.length, 13, '13 modules différés: ' + defer.join(','));
 let deferBytes = 0;
 for (const f of defer) {
  assert.ok(!index.includes('<script src="' + f + '"></script>'), 'différé, pas bloquant: ' + f);
  deferBytes += fs.statSync(path.join(__dirname, '..', 'sources_assets', f.split('?')[0])).size;
 }
 console.log('octets différés après premier affichage: ' + deferBytes);
 assert.ok(deferBytes > 600000, 'plus de 600 Ko hors chemin critique');
 for (const f of ['ecran837.js', 'perf837.js'])
  assert.ok(index.includes('<script src="' + f + '"></script>'), 'index charge ' + f);
 assert.ok(index.indexOf('accueil839.js') < index.indexOf('ecran837.js'), 'ordre ecran837');
 for (const banned of ['route-propositions', 'dashcam-demo', 'imagesroulant', 'testtv'])
  assert.ok(!index.includes(banned), 'non publié : ' + banned);
 const perf = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'perf837.js'), 'utf8');
 for (const needle of ['requestIdleCallback', 'data-perf837', 'Chargement de la page'])
  assert.ok(perf.includes(needle), 'perf837: ' + needle);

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
 assert.equal(e.LH, 720, 'sans cadran: hauteur logique 720 entière (8.38)');
 assert.ok(Math.abs(e.s - 706 / 720) < 0.001, 'sans cadran: échelle limitée par la hauteur, marges de sécurité');
 assert.equal(e.insets.top, 6, 'sans cadran: marge de sécurité haut 6 px (8.38)');
 assert.equal(e.insets.bottom, 8, 'sans cadran: marge de sécurité bas 8 px (8.38)');
 assert.ok(e.insets.top + e.LH * e.s <= 720 - 8 + 1, 'sans cadran: bas entier dans 720');
 assert.equal(e.cadran, false, 'sans cadran détecté');
 ok('1280x720 sans cadran');

 // --- Cadran Waze ouvert : barre forcée 72 px, scène réduite, bas entier
 diag = { ...diag, statusBarVisible: true, systemBarsVisible: true, cadranProbable837: true };
 run('gbLive=true; Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.cadran, true, 'cadran Waze détecté');
 assert.equal(e.insets.top, 72, 'réserve exacte 72 px cadran ouvert');
 assert.equal(e.LH, 720, 'cadran: hauteur logique 720 entière, réduite à l’échelle (8.38)');
 assert.ok(Math.abs(e.s - 640 / 720) < 0.001, 'cadran: échelle 640/720 sous la barre');
 assert.equal(run("document.getElementById('stage').style.top"), '72px', 'scène sous la barre du poste');
 assert.ok(72 + e.LH * e.s <= 720 - 8 + 1, 'cadran: bas entier, rien coupé');
 ok('1280x720 avec cadran Waze');

 // --- Cadran fermé : retour plein écran exact
 diag = { ...diag, statusBarVisible: false, systemBarsVisible: false, cadranProbable837: false };
 run('gbLive=false; Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.LH, 720, 'cadran fermé: retour 720');
 assert.equal(e.insets.top, 6, 'cadran fermé: réserve 72 retirée, marge de sécurité seule');
 ok('retour sans cadran');

 // --- Diagnostic Android corrigé : API 29 = 10, ROM 14 incohérente
 const rapport = run('Barre834.rapport()');
 assert.ok(rapport.includes('Version Android : 10 (déduite du niveau API 29'), 'Android 10 déduit de API 29');
 assert.ok(rapport.includes('incohérent'), 'incohérence ROM signalée');

 // --- Options cadran présentes dans le code publié
 const ecran = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'ecran837.js'), 'utf8');
 for (const needle of ['cadran837:mode', 'cadran837:plein', 'cadran837:carte', 'cadran837:fermer',
   'Carte interne sans cadran', 'Waze en plein écran séparé', 'permission système'])
  assert.ok(ecran.includes(needle), 'option cadran: ' + needle);

 // --- Pont natif 8.37
 const java = fs.readFileSync(path.join(__dirname, '..',
  'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java'), 'utf8');
 for (const needle of ['@JavascriptInterface public boolean fermerCadran837()',
   'cadranProbable837', 'hasWindowFocus837', 'multiWindow837',
   '@JavascriptInterface public String diagnostic835()'])
  assert.ok(java.includes(needle), 'pont natif 8.37: ' + needle);

 // --- Release + journal 8.37
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release837.json'), 'utf8'));
 assert.equal(rel.version, '8.37');
 assert.ok(rel.apk.endsWith('/v8.37/Accueil2008GT_v8.37.apk'));
 assert.ok(rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256), 'sha256 8.37 vide avant publication ou empreinte remplie après');
 for (const needle of ['1280×720', '72 px', 'cadran', 'Play Protect'])
  assert.ok(rel.notes.includes(needle), 'notes 8.37: ' + needle);
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.indexOf("['8.43'") >= 0 && v4.indexOf("['8.43'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"), 'journal 8.43 en premier, 8.42 ensuite');

 // --- Aucun démo/secret dans les fichiers publiés
 for (const f of ['ecran837.js', 'perf837.js', 'barre834.js']) {
  const s = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', f), 'utf8');
  assert.ok(!/demo830|dashcam-demo|route-propositions|ghp_[A-Za-z0-9]|github_pat_/.test(s), 'propre: ' + f);
 }
 ok('fin');
 console.log('v837 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
