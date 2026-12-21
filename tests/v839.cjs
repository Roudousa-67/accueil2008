'use strict';
// 8.39 : vraie solution barre Waze. policy_control immersive.status
// force l'immersif système pour Waze : la barre du haut ne s'affiche
// plus dès l'ouverture du cadran et la réserve de 72 px disparaît.
// Un overlay passerait SOUS la barre système (inutile). Repli : si le
// diagnostic montre quand même la barre visible, la réserve revient.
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
 assert.equal(run('APP_VERSION'), '8.55', 'version 8.43');

 // --- Lecture policy_control : cas réels
 const couvre = v => run('Ecran837.policyCouvreWaze839(' + JSON.stringify(v) + ')');
 assert.equal(couvre('immersive.status=com.waze,fr.gtline.accueil2008'), true, 'Waze listé');
 assert.equal(couvre('immersive.full=com.waze'), true, 'immersive.full Waze');
 assert.equal(couvre('immersive.status=*'), true, 'partout');
 assert.equal(couvre('immersive.status=apps'), true, 'toutes les applis');
 assert.equal(couvre('immersive.status=apps,-com.waze'), false, 'Waze exclu');
 assert.equal(couvre('immersive.navigation=com.waze'), false, 'navigation seule ne couvre pas le haut');
 assert.equal(couvre('immersive.status=com.autre'), false, 'autre appli');
 assert.equal(couvre(''), false, 'vide');
 assert.equal(couvre(null), false, 'absent');
 assert.ok(run('Ecran837.POLICY_CMD839').includes(
  'settings put global policy_control immersive.status=com.waze'), 'commande ADB exacte');
 assert.ok(run('Ecran837.POLICY_CMD_OFF839').includes('policy_control null'), 'commande de retour');

 // --- K706 1280×720, cadran Waze ouvert, policy actif, barre cachée :
 //     plus de réserve 72 px, scène entière comme sans cadran.
 Object.defineProperty(w, 'innerWidth', { value: 1280, configurable: true });
 Object.defineProperty(w, 'innerHeight', { value: 720, configurable: true });
 Object.defineProperty(w, 'devicePixelRatio', { value: 1, configurable: true });
 let diag = { brand: 'ROCO', model: 'K706', androidVersion: '14', sdkInt: 29,
  widthPx: 1280, heightPx: 720, density: 1, densityDpi: 160,
  windowWidthPx: 1280, windowHeightPx: 720, insetTopPx: 0, insetBottomPx: 0,
  insetLeftPx: 0, insetRightPx: 0, statusBarHeightPx: 72, navigationBarHeightPx: 154,
  statusBarVisible: false, navigationBarVisible: false, systemBarsVisible: false,
  immersiveRequested: true, immersiveApplied: true,
  policyControl839: 'immersive.status=com.waze,fr.gtline.accueil2008',
  policyCouvreWaze839: true };
 w.GpsDock.diagnostic835 = () => JSON.stringify(diag);
 run('store.set("cadran837","auto"); store.set("gbMode","cadre"); gbLive=true; Ecran837.diag(); Ecran837.appliquer();');
 let e = run('window.__ecran837');
 assert.equal(e.cadran, true, 'cadran Waze ouvert');
 assert.equal(e.policyWaze, true, 'policy actif relu');
 assert.equal(e.insets.top, 6, 'policy actif: plus de réserve 72 px, marge de sécurité seule');
 assert.ok(Math.abs(e.s - 706 / 720) < 0.001, 'policy actif: échelle pleine hauteur');
 assert.ok(e.insets.top + e.LH * e.s <= 720 - 8 + 1, 'policy actif: bas entier');
 ok('cadran Waze sans barre, sans réserve');

 // --- Repli honnête : policy actif mais barre quand même visible
 //     (poste qui l'ignore) : la réserve de 72 px revient.
 diag = { ...diag, statusBarVisible: true, systemBarsVisible: true, cadranProbable837: true };
 run('Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.insets.top, 72, 'barre visible malgré policy: réserve de secours 72 px');
 assert.ok(Math.abs(e.s - 640 / 720) < 0.001, 'repli: scène réduite sous la barre');
 assert.ok(72 + e.LH * e.s <= 720 - 8 + 1, 'repli: bas entier');
 ok('repli réserve si le poste ignore policy_control');

 // --- Sans policy : comportement 8.38 inchangé (réserve cadran ouvert)
 diag = { ...diag, policyControl839: '', policyCouvreWaze839: false };
 run('Ecran837.diag(); Ecran837.appliquer();');
 e = run('window.__ecran837');
 assert.equal(e.policyWaze, false, 'policy inactif relu');
 assert.equal(e.insets.top, 72, 'sans policy: réserve 72 px cadran ouvert');
 ok('sans policy, réserve 8.38 conservée');

 // --- Réglages guidés + honnêteté overlay, dans le code livré
 const ecran = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'ecran837.js'), 'utf8');
 for (const needle of ['Masquer la barre dès l’ouverture de Waze', 'cadran837:policy',
   'cadran837:policycopy', 'cadran837:policyoff', 'POLICY_CMD839',
   'SOUS la barre système', 'Réserve de secours'])
  assert.ok(ecran.includes(needle), 'ecran837 8.39: ' + needle);

 // --- Pont natif : écriture/lecture policy_control, diagnostic, retrait
 const java = fs.readFileSync(path.join(__dirname, '..',
  'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java'), 'utf8');
 for (const needle of ['policyWaze839', 'policyEtat839', 'policyControl839',
   'policyCouvreWaze839', '"policy_control"', 'immersive.status',
   'Settings.Global.putString', 'TYPE_APPLICATION_OVERLAY'])
  assert.ok(java.includes(needle), 'GpsDockInit 8.39: ' + needle);

 // --- Release 8.39 + journal en premier + empreintes précédentes
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release839.json'), 'utf8'));
 assert.equal(rel.version, '8.39');
 assert.ok(rel.apk.endsWith('/v8.39/Accueil2008GT_v8.39.apk'));
 assert.ok(rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256),
  'sha256 8.39 vide avant publication ou rempli après');
 for (const needle of ['policy_control', 'Waze', '72 px', 'ADB'])
  assert.ok(rel.notes.includes(needle), 'notes 8.39: ' + needle);
 for (const prev of ['release838.json', 'release837.json']) {
  const r = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution', prev), 'utf8'));
  assert.ok(r.sha256 === '' || /^[0-9a-f]{64}$/.test(r.sha256), prev + ': sha256 vide ou rempli');
 }
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"),
  'journal 8.43 en premier, 8.42 ensuite');
 ok('fin');
 console.log('v839 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
