'use strict';
// 8.36 : corrections validées en aperçu publiées pour test autoradio.
// Diagnostic barre du haut (GitHub + mail), Accueil corrigé, Dashcam,
// Paramètres triés, recherche intelligente. Route normale (4 tuiles),
// comparateur 40 propositions NON publié, aucun démo, radio inchangée.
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
 const t = make({ canvas: true, extraScripts: extra }), { run } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 const scr = () => run("document.getElementById('screen').innerHTML");
 ok('chargement');
 assert.equal(run('APP_VERSION'), '8.52', 'version 8.43');

 // --- index : scripts 8.36 chargés, aucun comparateur/démo publié
 const index = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'index.html'), 'utf8');
 for (const f of ['reglages835.js', 'recherche835.js', 'accueil836.js', 'accueil837.js', 'accueil838.js', 'accueil839.js'])
  assert.ok(index.includes('<script src="' + f + '"></script>'), 'index charge ' + f);
 assert.ok(index.indexOf('plein835.js') < index.indexOf('accueil839.js'), 'ordre des scripts');
 for (const banned of ['route-propositions', 'dashcam-demo', 'imagesroulant', 'testtv'])
  assert.ok(!index.includes(banned), 'non publié : ' + banned);

 // --- Route normale : 4 tuiles, pas de propositions imposées
 run("act('nav830:grp:route')");
 let o = scr(); ok('route');
 for (const tile of ['Stations', 'Autour de moi', 'Tram et bus', 'Voyages'])
  assert.ok(o.includes(tile), 'tuile Route : ' + tile);
 assert.ok(!/proposition/i.test(o), 'aucun design Route imposé');

 // --- Diagnostic barre du haut : verdict + GitHub + mail pré-remplis
 const barre = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'barre834.js'), 'utf8');
 for (const needle of ['VERDICT AUTOMATIQUE', 'Mesures avant / après', 'diag835mail',
   'Envoyer par mail', 'mailto:?subject=', 'Roudousa-67/accueil2008',
   'barre du haut reste visible malgré le mode immersif'])
  assert.ok(barre.includes(needle), 'diagnostic : ' + needle);
 assert.ok(!/ghp_[A-Za-z0-9]|github_pat_|token\s*=\s*['"][A-Za-z0-9]/.test(barre), 'aucun jeton caché');
 run('window.Barre834 && Barre834.diagnostic && Barre834.diagnostic()');
 o = run("document.body.innerHTML"); ok('diagnostic ouvert');
 assert.ok(o.includes('Envoyer sur GitHub'), 'bouton GitHub');
 assert.ok(o.includes('Envoyer par mail'), 'bouton mail');
 assert.ok(o.includes('VERDICT AUTOMATIQUE'), 'verdict automatique dans le rapport');

 // --- Pont natif 8.35 repris dans le paquet 8.36 (manquait : main 8.35
 // radio n'a ni wifiDashcam835 ni openWifiSettings835, le diagnostic
 // barre du haut et le pop-up Wi-Fi Dashcam en dépendent)
 const java836 = fs.readFileSync(path.join(__dirname, '..',
  'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java'), 'utf8');
 for (const needle of ['@JavascriptInterface public String diagnostic835()',
   '@JavascriptInterface public boolean openWifiSettings835()',
   '@JavascriptInterface public String wifiDashcam835()',
   'installDiagnosticAlias835', 'android.settings.WIFI_SETTINGS'])
  assert.ok(java836.includes(needle), 'pont natif 8.36 : ' + needle);

 // --- Release + journal 8.36
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release836.json'), 'utf8'));
 assert.equal(rel.version, '8.36');
 assert.ok(rel.apk.endsWith('/v8.36/Accueil2008GT_v8.36.apk'));
 // 8.36 publiée sur main : le workflow a rempli l'empreinte dans
 // release836.json (comme release835). Exiger un sha vide ici faisait
 // échouer la publication 8.37 sur le main complet, alors que la copie
 // d'aperçu avait encore le sha vide d'avant publication.
 assert.ok(rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256),
  'sha256 8.36 vide avant publication ou empreinte remplie après');
 for (const needle of ['Diagnostic autoradio', 'Envoyer par mail', 'Route inchangée'])
  assert.ok(rel.notes.includes(needle), 'notes 8.36 : ' + needle);
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"), 'journal 8.43 en premier, 8.42 ensuite');

 // --- Aucun démo dans les fichiers publiés
 for (const f of ['dashcam833.js', 'plein835.js', 'accueil836.js', 'accueil837.js', 'accueil838.js', 'accueil839.js', 'reglages835.js', 'recherche835.js']) {
  const s = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', f), 'utf8');
  assert.ok(!/demo830|dashcam-demo|EXEMPLE DÉMO|route-propositions/i.test(s), 'aucun démo : ' + f);
 }
 ok('fin');
 console.log('v836 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
