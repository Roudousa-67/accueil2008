'use strict';
// 8.35 : tout remonte tout en haut, toute la hauteur utilisée (photo
// autoradio 8.34 : grand vide noir en bas), Dashcam caméra grande
// alignée haut/bas avec Vidéos de la carte en haut et Télécharger en
// haut en petit, pop-up Wi-Fi à l'ouverture si non connectée.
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
 'dashcam833.js', 'barre834.js', 'plein835.js');
(async () => {
 const t = make({ canvas: true, extraScripts: extra }), { run } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 const scr = () => run("document.getElementById('screen').innerHTML");
 ok('chargement');
 assert.equal(run('APP_VERSION'), '8.55', 'version');

 // --- Plein écran 8.35 : marges minimales, contenu étiré, recadrage exact
 const plein = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'plein835.js'), 'utf8');
 for (const needle of ['#screen{padding:5px 10px 6px!important}', 'height:100dvh',
   '#stage .nav830-tiles{flex:1!important', 'grid-auto-rows:minmax(0,1fr)!important',
   '#screen .scroll:has(>[data-dc835])', '[data-dc835]{flex:1',
   'visualViewport', 'orientationchange', 'window.Plein835'])
  assert.ok(plein.includes(needle), 'plein835 : ' + needle);
 assert.ok(run("!!document.getElementById('plein835css')"), 'CSS plein835 injecté');
 const index = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'index.html'), 'utf8');
 assert.ok(index.includes('<script src="plein835.js"></script>'), 'index charge plein835');
 assert.ok(index.indexOf('barre834.js') < index.indexOf('plein835.js'), 'plein835 après barre834');

 // --- Dashcam : boutons en haut, caméra pleine hauteur, pop-up Wi-Fi
 run("act('nav830:open:dashcam')");
 let o = scr(); ok('dashcam ouverte');
 const iVideos = o.indexOf('Vidéos de la carte');
 const iDl = o.indexOf('⬇ Télécharger');
 const iCam = o.indexOf('data-dc833wrap');
 assert.ok(iVideos >= 0 && iDl > iVideos, 'Vidéos de la carte en haut, Télécharger juste après');
 assert.ok(iCam > iDl, 'boutons EN HAUT, avant la caméra (plus rien en dessous)');
 assert.ok(o.includes('height:40px;padding:0 11px;font-size:14.5px'), 'Télécharger en haut en petit');
 assert.ok(o.includes('flex:1;min-height:0') && o.includes('height:100%;min-height:0'),
  'caméra sur toute la hauteur restante, alignée haut et bas');
 assert.ok(!o.includes('height:212px'), 'ancienne caméra fixe 212px supprimée (le vide noir)');
 // Pop-up Wi-Fi visible à l'ouverture, dashcam non connectée
 assert.ok(o.includes('data-dc835pop'), 'pop-up Wi-Fi affiché à l’ouverture si non connectée');
 assert.ok(o.includes('Connecte-toi au Wi-Fi de ta dashcam'), 'pop-up : titre clair');
 assert.ok(o.includes('Se connecter au Wi-Fi de la dashcam'), 'pop-up : bouton connexion');
 assert.ok(o.includes('data-act="dc833:wifiopen"'), 'pop-up : ouvre les réglages Wi-Fi Android');
 assert.ok(o.includes('data-act="dc833:probe"'), 'pop-up : Tester la connexion');
 assert.ok(o.includes('Android demande toujours ta confirmation'), 'limite Android dite honnêtement');
 // Recherche des réseaux proches via le pont natif, dashcam en premier
 run(`window.__w835={open:0};
  window.GpsDock={immersive834:()=>true,setImmersive834:v=>!!v,gpsImmersive:()=>{},
   openWifiSettings835:()=>{window.__w835.open++;return true;},
   wifiDashcam835:()=>JSON.stringify({currentSsid:'Maison',error:'',networks:[
     {ssid:'Maison',level:-40,secured:true,likely:false,current:true},
     {ssid:'Dashcam-70mai-1234',level:-55,secured:true,likely:true,current:false}]})};`);
 run("act('dc833:wifiscan'); Dashcam833.scanWifi()"); // minuteurs simulés : scan direct
 o = scr(); ok('scan wifi');
 assert.ok(o.includes('Dashcam-70mai-1234'), 'réseau dashcam proche affiché');
 assert.ok(o.indexOf('Dashcam-70mai-1234') < o.indexOf('>Maison<') || o.includes('Ressemble à une dashcam'),
  'dashcam probable mise en avant');
 assert.ok(o.includes('data-act="dc833:wifinet:Dashcam-70mai-1234"'), 'réseau touchable');
 run("act('dc833:wifiopen')");
 assert.equal(run('window.__w835.open'), 1, 'réglages Wi-Fi Android ouverts par le pont natif');
 run("act('dc833:wificlose')");
 o = scr(); ok('pop-up fermé');
 assert.ok(!o.includes('data-dc835pop'), '« Plus tard » referme le pop-up');
 run("act('dc833:wifipop')");
 o = scr(); ok('pop-up rouvert');
 assert.ok(o.includes('data-dc835pop'), 'bouton Wi-Fi en haut rouvre le pop-up');

 // --- Natif : recherche Wi-Fi + réglages Wi-Fi, aucune permission nouvelle
 const java = fs.readFileSync(path.join(__dirname, '..',
  'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java'), 'utf8');
 for (const needle of ['openWifiSettings835', 'wifiDashcam835',
   'android.settings.WIFI_SETTINGS', 'WIFI_SERVICE', 'getScanResults', 'startScan',
   'currentSsid', 'likely'])
  assert.ok(java.includes(needle), 'natif wifi : ' + needle);
 assert.ok(!/requestPermissions|ACCESS_FINE_LOCATION|CHANGE_WIFI_STATE/.test(java),
  'aucune permission nouvelle demandée pour le Wi-Fi dashcam');

 // --- Publication automatique : release + journal 8.35, workflow inchangé
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release835.json'), 'utf8'));
 assert.equal(rel.version, '8.35');
 assert.ok(rel.apk.endsWith('/v8.35/Accueil2008GT_v8.35.apk'));
 // 8.35 publiée sur main = correctifs radio (sha rempli par le workflow,
 // notes radio) : les nouveautés Dashcam/plein écran de ce test partent
 // en 8.36, release836 vérifiée par v836. Ne pas exiger sha vide ni les
 // notes Dashcam sur release835, sinon la publication 8.36 échoue.
 assert.ok(rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256),
  'sha256 8.35 vide avant publication ou empreinte remplie après');
 assert.ok(rel.notes.trim().length > 0, 'notes 8.35 présentes');
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.includes("['8.35'"), 'journal 8.35');
 assert.ok(v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"), 'journal : 8.43 en premier, 8.42 ensuite');
 const dash = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'dashcam833.js'), 'utf8');
 assert.ok(!/demo830|dashcam-demo|EXEMPLE DÉMO|sim830|test830/i.test(dash), 'aucun exemple dans dashcam livrée');
 assert.ok(!/demo830|dashcam-demo|EXEMPLE DÉMO|sim830|test830/i.test(plein), 'aucun exemple dans plein835');
 ok('fin');
 console.log('v835 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
