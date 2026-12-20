/* 8.44 : Waze reste en grand + barre du haut toujours là.
   Injection native (GpsDockInit seul fichier natif, garde-fou 7.66) :
   détection Waze par le service d'accessibilité, bande
   TYPE_ACCESSIBILITY_OVERLAY reposée si détachée, recadrage forcé
   (mode libre + resizeTask + bounds relus, écart <= 16 px), cible
   mémorisée ré-appliquée à 0/400/1200 ms et en surveillance,
   activation auto si WRITE_SECURE_SETTINGS accordée (CanReader
   gardé), policy immersive.status (barre du haut seulement, correction 8.46). JS : gbLastRect périmé effacé (cause
   du bug), rafale ouverture/retour/focus, surveillance 1,5 s, page
   évidente en premier dans GPS et Waze, diagnostic service/bounds. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/waze844.js');
check('cause bug : gbLastRect périmé effacé avant recadrage',
  js.includes("store.set('gbLastRect', null)"));
check('recadrage forcé ouverture + retour + focus + visibilité',
  js.includes('ouverture Waze') && js.includes('retour Accueil')
  && js.includes("addEventListener('focus'") && js.includes('visibilitychange')
  && (js.includes('[400, 1200, 2800]') || js.includes('[120, 400, 1200, 2800]')));   // 8.50 : rafale avec un essai à 120 ms en plus
check('surveillance 1,5 s : Waze plus grand que le cadre = recadrage',
  (js.includes('}, 1500);') && js.includes('ecart(e.bounds, r) > 16') && js.includes('surveillance : Waze en grand'))
  || (js.includes('}, 500);') && js.includes('ecart(e.bounds, ca.cadre) > 16') && js.includes('surveillance cadre Accueil : Waze hors cadre')));   // 8.50 : toutes les 0,5 s
check('pont natif waze844 recadrer/état/activer',
  js.includes('waze844Recadrer') && js.includes('waze844Etat') && js.includes('waze844Activer'));
check('page évidente en premier dans GPS et Waze, gros boutons',
  /Waze plein cadre — barre cachée \(8\.(44|50)\)/.test(js)
  && js.includes("rub.label === 'GPS et Waze'") && js.includes('rub.pages.unshift')
  && js.includes('1 · Activer (une fois)') && js.includes('2 · Recadrer Waze maintenant')
  && js.includes('min-height:72px'));
check('diagnostic service/bounds copiable',
  /Diagnostic Waze 8\.(44|50)/.test(js) && js.includes('bounds réels')
  && js.includes('waze844:diag'));
check('ADB grant + accessibilité + status + retour (8.46 : haut seulement)',
  js.includes('pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS')
  && js.includes('CanReader:fr.gtline.accueil2008/fr.gtline.accueil2008.GpsDockInit')
  && js.includes('policy_control immersive.status=com.waze,fr.gtline.accueil2008')
  && js.includes('policy_control null'));
check('premier plan + immersif', js.includes('barre841PremierPlan') && js.includes('gpsImmersive'));
check('recherche réglages indexée', js.includes('Settings720.index = null'));
check('actions waze844 enveloppées', js.includes("a.indexOf('waze844:') === 0"));

const svc = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('garde-fou : service imbriqué, aucun fichier séparé',
  svc.includes('public static final class Barre841Service extends AccessibilityService')
  && !fs.existsSync(path.join(root,
    'module_GPS_java/java/fr/gtline/accueil2008/Barre841Service.java')));
check('pont natif waze844Etat/Recadrer/Activer',
  ['waze844Etat', 'waze844Recadrer', 'waze844Activer'].every(m => svc.includes(m)));
check('détection Waze : événement fenêtre + cible mémorisée',
  svc.includes('cible844') && svc.includes('TYPE_WINDOW_STATE_CHANGED')
  && svc.includes('handler.postDelayed') && svc.includes('1200L'));
check('resize forcé : mode libre 5 + resizeTask + bounds relus <= 16',
  svc.includes('setTaskWindowingMode') && svc.includes('"resizeTask"')
  && svc.includes('<= 16') && svc.includes('bounds relus hors cadre'));
check('overlay reposé si détaché par le poste',
  svc.includes('isAttachedToWindow') && svc.includes('TYPE_ACCESSIBILITY_OVERLAY'));
check('surveillance native Waze en grand',
  svc.includes('recadrerSiGrand844') && svc.includes('> 16'));
check('activation auto garde CanReader, policy status (8.46)',
  svc.includes('ENABLED_ACCESSIBILITY_SERVICES') && svc.includes('.CanReader')
  && svc.includes('immersive.status=com.waze,') && !svc.includes('"immersive.full='));
check('diagnostic natif bounds/mode/cible/dernier',
  svc.includes('waze844Bounds') && svc.includes('waze844Mode')
  && svc.includes('waze844Cible') && svc.includes('waze844Dernier'));
check('ne lit pas le contenu écran', !svc.includes('getRootInActiveWindow'));

const v4 = read('sources_assets/v4.js');
check('version 8.50', v4.includes("const APP_VERSION = '8.50';"));
check('journal 8.50 en premier, 8.49 puis 8.48 ensuite',
  v4.indexOf("['8.50'") >= 0 && v4.indexOf("['8.50'") < v4.indexOf("['8.49'") && v4.indexOf("['8.49'") < v4.indexOf("['8.48'")
  && v4.indexOf("['8.44'") < v4.indexOf("['8.43'"));
check('journal 8.44 : plein cadre, barre, diagnostic',
  v4.includes('Waze plein cadre') && v4.includes('reste en grand'));
const idx = read('sources_assets/index.html');
check('balise waze844 gardée, visuels843 retirée (8.45)',
  idx.indexOf('src="waze844.js"') >= 0
  && idx.indexOf('src="visuels843.js"') === -1);
const rel = JSON.parse(read('distribution/release844.json'));
check('release 8.44, sha vide avant publication ou 64 hex après',
  rel.version === '8.44' && rel.apk.includes('v8.44')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.44 : recadrage + barre + diagnostic',
  rel.notes.includes('plein cadre') && rel.notes.includes('bounds'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v844 après v843 dans npm test',
  pkg.scripts.test.indexOf('node v843.cjs') >= 0
  && pkg.scripts.test.indexOf('node v843.cjs') < pkg.scripts.test.indexOf('node v844.cjs'));

if (fails) { console.error(fails + ' échec(s) v844'); process.exit(1); }
console.log('v844 OK');
