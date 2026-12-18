'use strict';
// 8.34 : Dashcam alignée avec Télé/Radios/Jeux sur une seule ligne en haut
// de Loisirs, barre du haut du système cachée en plein écran immersif
// (activé par défaut, réappliqué au focus et au retour), et diagnostic
// autoradio intégré au paquet avant publication, avec le pont natif
// complet GpsDock.diagnostic835() / Android.diagnostic835().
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
 'dashcam833.js', 'barre834.js');
(async () => {
 const t = make({ canvas: true, extraScripts: extra }), { run } = t;
 const ok = m => assert.equal(t.errors.length, 0, (m || '') + '\n' + t.errors.join('\n'));
 const scr = () => run("document.getElementById('screen').innerHTML");
 ok('chargement');
 assert.equal(run('APP_VERSION'), '8.39', 'version');

 // --- Loisirs : 4 tuiles, une seule ligne en haut, Dashcam alignée
 run("act('tab:fun')");
 const o = scr(); ok('loisirs');
 assert.deepEqual(JSON.parse(run("JSON.stringify(Nav830.appsOf('fun').map(a=>a[0]))")),
  ['tv', 'radio', 'jeux', 'dashcam'], 'Loisirs exact');
 assert.ok(o.includes('nav830-tiles-fun'), 'classe une-ligne Loisirs');
 assert.ok(o.includes('data-nav830-group="fun"'), 'groupe Loisirs marqué');
 assert.ok(o.includes('grid-template-columns:repeat(4,minmax(0,1fr))'), '4 colonnes Loisirs');
 const tiles = JSON.parse(run(`JSON.stringify([...document.querySelectorAll('.nav830-tiles-fun .nav830-tile')]
   .map(b=>b.getAttribute('data-act')))`));
 assert.deepEqual(tiles, ['nav830:open:tv', 'nav830:open:radio', 'nav830:open:jeux', 'nav830:open:dashcam'],
  'Télé, Radios, Jeux, Dashcam dans cet ordre, même rangée');
 // Le CSS de l'index force les 4 colonnes même en étroit/grand (sinon Dashcam retombe seule en dessous)
 const index = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'index.html'), 'utf8');
 for (const rule of ['#stage .nav830-tiles-fun{grid-template-columns:repeat(4',
                     '#stage.r830-narrow .nav830-tiles-fun{grid-template-columns:repeat(4',
                     '#stage.r830-large .nav830-tiles-fun{grid-template-columns:repeat(4',
                     '<script src="barre834.js"></script>'])
  assert.ok(index.includes(rule), 'index : ' + rule);

 // --- Barre du haut : activée par défaut, réglage nommé comme demandé
 assert.equal(run('Barre834.on()'), true, 'cacher la barre du haut : activé par défaut');
 const barreSrc = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'barre834.js'), 'utf8');
 assert.ok(barreSrc.includes("Paramètres › Apparence ›"), 'emplacement exact Paramètres › Apparence');
 assert.ok(barreSrc.includes("'Cacher les barres Android'"), 'réglage « Cacher les barres Android »');
 assert.ok(barreSrc.includes('Ouvrir les réglages plein écran'), 'bouton réglages système plein écran');
 assert.ok(barreSrc.includes('dès le lancement'), 'forcé dès le lancement');
 // La page Apparence montre l'interrupteur, puis le bouton juste en dessous
 const apparence = run(`(()=>{const c=SETCATS.find(x=>x[1].some(su=>su[0]==='Apparence'));
   const fn=c[1].find(su=>su[0]==='Apparence')[1]; return fn(palette());})()`);
 const iTog = apparence.indexOf('Cacher les barres Android');
 const iBtn = apparence.indexOf('Ouvrir les réglages plein écran');
 const iDiag = apparence.indexOf('Diagnostic autoradio');
 assert.ok(iTog >= 0 && iBtn > iTog, 'Apparence : interrupteur puis bouton juste en dessous');
 assert.ok(iDiag > iBtn, 'Apparence : Diagnostic autoradio juste sous l\'option plein écran');
 assert.ok(apparence.includes('data-act="toggleImmersive"'), 'interrupteur activer/désactiver');
 assert.ok(apparence.includes('data-act="barre834:settings"'), 'bouton réglages système');
 assert.ok(apparence.includes('data-act="barre834:diag"'), 'bouton Diagnostic autoradio');
 assert.ok(barreSrc.includes("Android Auto projeté par le téléphone"), 'limite Android Auto dite honnêtement');
 // Diagnostic : collecte native, envoi GitHub confirmé par un toucher, aucun secret
 for (const needle of ['Diagnostic autoradio', 'Envoyer sur GitHub', 'GpsDock.diagnostic835',
   'Android.diagnostic835', 'https://github.com/Roudousa-67/accueil2008/issues/new',
   'Aucune donnée personnelle', 'non détectable ici', 'Copier le rapport', 'Partager',
   'immersiveApplied', 'immersiveRefused', 'statusBarHeightPx', 'navigationBarHeightPx',
   'fullscreenCapable', 'androidAuto'])
  assert.ok(barreSrc.includes(needle), 'diagnostic JS : ' + needle);
 assert.ok(!/ghp_[A-Za-z0-9]|github_pat_|Bearer\s+[A-Za-z0-9]|api[_-]?key\s*[:=]\s*['"][^'"]+|token\s*[:=]\s*['"][^'"]+/i.test(barreSrc),
  'aucun secret dans barre834');

 // --- Synchronisation des deux ponts natifs au basculement du réglage
 run(`window.__b834={gps:null,appels:0};
  window.GpsDock={immersive834:()=>window.__b834.gps!==false,
   setImmersive834:v=>{window.__b834.gps=!!v;return !!v;},
   gpsImmersive:()=>{window.__b834.appels++;}};`);
 assert.equal(run('Barre834.on()'), true, 'pont natif : activé par défaut');
 run("act('toggleImmersive')");
 assert.equal(run('window.__b834.gps'), false, 'désactivation recopiée dans le pont natif');
 assert.equal(run('Barre834.on()'), false, 'réglage désactivé lu');
 assert.equal(run('Barre834.apply()'), false, 'désactivé : on ne recache pas la barre');
 run("act('toggleImmersive')");
 assert.equal(run('window.__b834.gps'), true, 'réactivation recopiée dans le pont natif');
 assert.equal(run('Barre834.apply()'), true, 'activé : plein écran redemandé');
 assert.ok(run('window.__b834.appels') >= 1, 'gpsImmersive appelé');
 run("window.__b834.settings=0;window.GpsDock.openFullscreenSettings834=()=>{window.__b834.settings++;return true;};");
 run("act('barre834:settings')");
 assert.equal(run('window.__b834.settings'), 1, 'bouton réglages plein écran : pont natif appelé');

 // --- Diagnostic autoradio : rapport rempli par le pont natif, alias Android
 run(`window.Android={};
  window.GpsDock.diagnostic835=()=>JSON.stringify({brand:'MarqueTest834',manufacturer:'FabricantTest834',
   model:'ModeleTest834',device:'appareil834',product:'produit834',board:'carte834',hardware:'materiel834',
   rom:'ROM834',fingerprint:'empreinte834',androidVersion:'13',sdkInt:33,appVersion:'8.34 (code 204)',
   androidAuto:'inconnu (projeté par le téléphone ou natif : non tranché par le poste)',
   androidAutoDetail:'detail834',resolutionPx:'1920 × 720 px (réelle, fournie par le poste)',
   widthPx:1920,heightPx:720,density:1.5,densityDpi:240,orientation:'paysage',
   insets:{top:48,bottom:0,left:0,right:0},insetTopPx:48,insetBottomPx:0,insetLeftPx:0,insetRightPx:0,
   statusBarHeightPx:48,navigationBarHeightPx:0,systemBarsVisible:true,statusBarVisible:true,
   navigationBarVisible:false,immersiveRequested:true,immersiveApplied:false,immersiveRefused:true,
   immersiveError:'',immersiveDetail:'barres encore visibles',fullscreenCapable:true,
   fullscreenCapabilities:'capacites834'});`);
 const rapport = run('Barre834.rapport()');
 for (const needle of ['DIAGNOSTIC AUTORADIO', 'Marque : MarqueTest834', 'Fabricant : FabricantTest834',
   'Modèle : ModeleTest834', 'ROM / build : ROM834', 'Version Android : 13', 'Niveau API (SDK) : 33',
   'Résolution écran : 1920 × 720', 'Densité : 1.5 (240 dpi', 'haut 48 px',
   'Hauteur barre du haut : 48 px', 'Barres système visibles : oui',
   'Mode immersif appliqué : non', 'Mode immersif refusé par le poste : oui',
   'Android Auto : inconnu', 'Capacités plein écran du poste : capacites834',
   'Aucune donnée personnelle'])
  assert.ok(rapport.includes(needle), 'rapport diagnostic : ' + needle);
 assert.equal(run('typeof Android.diagnostic835'), 'function', 'Android.diagnostic835() exposé (alias)');
 assert.ok(run('Android.diagnostic835()').includes('MarqueTest834'), 'Android.diagnostic835() renvoie le diagnostic natif');
 run("act('barre834:diag')");
 assert.equal(run("document.getElementById('diag835').style.display"), 'block', 'diagnostic ouvert');
 assert.ok(run("document.getElementById('diag835pre').textContent").includes('ModeleTest834'), 'rapport affiché');
 for (const id of ['diag835gh', 'diag835share', 'diag835copy', 'diag835dl'])
  assert.ok(run(`!!document.getElementById('${id}')`), 'bouton diagnostic ' + id);
 assert.ok(run("document.getElementById('diag835gh').textContent").includes('Envoyer sur GitHub'), 'bouton GitHub');
 run("document.getElementById('diag835x').click()");
 assert.equal(run("document.getElementById('diag835').style.display"), 'none', 'diagnostic refermé');

 // --- Natif Android : immersif collant, sans limites, réappliqué, défaut activé
 const java = fs.readFileSync(path.join(__dirname, '..',
  'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java'), 'utf8');
 for (const needle of ['SYSTEM_UI_FLAG_IMMERSIVE_STICKY', 'SYSTEM_UI_FLAG_FULLSCREEN',
   'SYSTEM_UI_FLAG_HIDE_NAVIGATION', 'FLAG_LAYOUT_NO_LIMITS', 'FLAG_LAYOUT_IN_SCREEN',
   'OnWindowFocusChangeListener', 'OnSystemUiVisibilityChangeListener',
   'setDecorFitsSystemWindows', 'getWindowInsetsController', 'systemBars',
   'getBoolean("immersive", true)', 'setImmersive834', 'immersive834', 'openFullscreenSettings834',
   'android.settings.DISPLAY_SETTINGS',
   'onActivityStarted', 'onActivityResumed',
   // Pont natif complet du diagnostic autoradio, dans le paquet 8.34
   '@JavascriptInterface public String diagnostic835()', 'diagnosticAutoradio835',
   'Android.diagnostic835', 'installDiagnosticAlias835', 'JSONObject',
   'Build.BRAND', 'Build.MANUFACTURER', 'Build.MODEL', 'Build.DEVICE', 'Build.PRODUCT',
   'Build.BOARD', 'Build.HARDWARE', 'Build.DISPLAY', 'Build.FINGERPRINT',
   'Build.VERSION.RELEASE', 'Build.VERSION.SDK_INT', 'Build.VERSION.INCREMENTAL',
   'getRealMetrics', 'getRealSize', 'densityDpi', 'getRootWindowInsets',
   'status_bar_height', 'navigation_bar_height', 'statusBarHeightPx', 'navigationBarHeightPx',
   'insetTopPx', 'systemBarsVisible', 'statusBarVisible', 'navigationBarVisible',
   'immersiveRequested', 'immersiveApplied', 'immersiveRefused', 'immersiveError',
   'android.hardware.type.automotive', 'UI_MODE_TYPE_CAR', 'androidAuto', 'androidAutoDetail',
   'fullscreenCapable', 'fullscreenCapabilities'])
  assert.ok(java.includes(needle), 'natif : ' + needle);
 assert.ok(!/Build\.getSerial|Settings\.Secure\.ANDROID_ID|getLastKnownLocation|latitude|longitude|getMacAddress|getDeviceId/i.test(java),
  'diagnostic natif : aucune donnée personnelle collectée');

 // --- Publication automatique générique : aucun numéro de version en dur
 // dans le workflow (cause de l'échec quand il était poussé avant les
 // sources), version lue dans APP_VERSION, versionCode/tag/notes déduits,
 // pont recompilé livré (pas écrasé par la 7.66, seul GpsDockInit diffère).
 const wf = fs.readFileSync(path.join(__dirname, '..', '.github/workflows/publier779.yml'), 'utf8');
 for (const needle of ['APP_VERSION', 'release-notes.txt', 'version.json',
   'module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java',
   'major * 100 + minor - 630', "mode = 'skip'", "mode = 'recover'"])
  assert.ok(wf.includes(needle), 'workflow générique : ' + needle);
 assert.ok(!/8\.34|versionCode='204'|release834/.test(wf),
  'workflow : aucun numéro de la version courante en dur');
 assert.ok(!wf.includes('restaurer_pont766'), 'le pont actuel n\'est plus écrasé par celui de la 7.66');
 // Ancien distribution/release.json (archive au nom historique, hors schéma
 // releaseXYY) : ignoré proprement, il ne doit plus faire échouer la
 // première étape du run (échec du run automatique 8.34).
 // Workflow générique réellement sur main : un release futur poussé avant
 // les sources met le run en attente (skip), un release incohérent avec
 // sa version échoue proprement. (Ancienne attente « hors schéma /
 // ignoré » : ce texte n'existe pas dans le workflow de main.)
 assert.ok(wf.includes('sources pas encore poussées') && wf.includes("mode = 'skip'"),
  'workflow : release futur avant sources = attente, pas échec');
 assert.ok(wf.includes('incohérent'),
  'workflow : release incohérent avec sa version refusé');
 const prep = fs.readFileSync(path.join(__dirname, '..', 'outils/preparer_apk728.py'), 'utf8');
 assert.ok(prep.includes('major * 100 + minor - 630'), 'preparer : versionCode déduit, pas de liste à retoucher');
 assert.ok(!prep.includes("choices=("), 'preparer : plus de liste de versions fermée');
 const rel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'distribution/release834.json'), 'utf8'));
 assert.equal(rel.version, '8.34'); assert.ok(rel.apk.endsWith('/v8.34/Accueil2008GT_v8.34.apk'));
 assert.ok(rel.notes.includes('Diagnostic autoradio'), 'notes 8.34 : diagnostic autoradio annoncé');
 assert.ok(wf.includes('--notes-file'), 'workflow générique : notes déduites, pas recopiées en dur');
 const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
 assert.ok(v4.includes('Diagnostic autoradio'), 'journal 8.34 : diagnostic autoradio');

 // --- aucun exemple / simulation / secret dans le code livré
 const barre = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'barre834.js'), 'utf8');
 assert.ok(!/demo830|dashcam-demo|EXEMPLE DÉMO|sim830|test830/i.test(barre), 'aucun exemple dans barre834');
 ok('fin');
 console.log('v834 ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
