/* 8.46 : Plan C n°2 Shizuku (choix Roudousa) + compagnon Force Barre,
   sur base 8.45. Règle absolue (correction Roudousa) : cacher
   UNIQUEMENT la barre de tâche du haut (immersive.status), Waze
   reste dans son cadre, même taille, jamais plein écran grand,
   jamais d'écriture immersive.full. Surveillance continue des
   bounds : Waze s'adapte au cadre à chaque mouvement ou
   redimensionnement. Paquet complet, NON poussé. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const shiz = read('sources_assets/shizuku846.js');
check('Shizuku officiel seulement (package, site, GitHub RikkaApps)',
  shiz.includes("moe.shizuku.privileged.api")
  && shiz.includes('https://shizuku.rikka.app/')
  && shiz.includes('https://github.com/RikkaApps/Shizuku/releases'));
check('commande forcer : immersive.status Waze + accueil',
  shiz.includes('policy_control immersive.status=com.waze,fr.gtline.accueil2008'));
check('aucune commande immersive.full écrite (anti-plein-écran)',
  !shiz.includes('policy_control immersive.full')
  && !shiz.includes('immersive.full='));
check('page Plan C n°2 dans GPS et Waze, boutons installer/démarrer/forcer',
  shiz.includes('Plan C n°2 — Shizuku (barre du haut, Waze dans le cadre)')
  && shiz.includes('shizuku846:play') && shiz.includes('shizuku846:ouvrir')
  && shiz.includes('shizuku846:forcer') && shiz.includes('shizuku846:autoriser')
  && shiz.includes('shizuku846:retour') && shiz.includes('shizuku846:diag'));
check('pont natif appelé si présent (état/demander/forcer/retirer)',
  shiz.includes('shizuku846Etat') && shiz.includes('shizuku846Demander')
  && shiz.includes('shizuku846ForcerBarre') && shiz.includes('shizuku846Retirer'));
check('surveillance continue bounds 500 ms + resize/rotation, recadrage cadre',
  shiz.includes('setInterval(() => surveiller') && shiz.includes(', 500)')
  && shiz.includes("addEventListener('resize'")
  && shiz.includes("addEventListener('orientationchange'")
  && shiz.includes('Waze844') && shiz.includes('adaptations'));

const comp = read('sources_assets/compagnon846.js');
check('compagnon Force Barre : page install + bande 72 px + diagnostic',
  comp.includes('fr.gtline.forcebarre2008') && comp.includes('72 px')
  && comp.includes('force846:install') && comp.includes('force846:diag'));
check('compagnon corrigé barre du haut seulement (aucune écriture full)',
  comp.includes('policy_control immersive.status=com.waze')
  && !comp.includes('policy_control immersive.full')
  && !comp.includes('immersive.full='));

const etat = read('compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/Etat.java');
check('compagnon natif : immersive.status seulement',
  etat.includes('"immersive.status="') && !etat.includes('"immersive.full="'));
check('compagnon source complète (service, boot, manifeste, workflow)',
  fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/ForceBarreService.java'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/BootReceiver.java'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/AndroidManifest.xml'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/.github/workflows/build-apk.yml')));

const java = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('pont natif Shizuku 8.46 (état/demander/forcer/retirer)',
  java.includes('shizuku846Etat()') && java.includes('shizuku846Demander()')
  && java.includes('shizuku846ForcerBarre()') && java.includes('shizuku846Retirer()'));
check('natif : aucune écriture immersive.full, status seulement',
  !java.includes('"immersive.full=') && java.includes('"immersive.status=com.waze,"'));
check('natif : bounds relus + recadrage si écart > 16 px',
  java.includes('boundsAvant') && java.includes('boundsApres')
  && java.includes('ecart > 16') && java.includes('recadrer844(activity, "com.waze", cadre)'));
check('docs Shizuku complètes (guide, commandes, intégration native)',
  read('paquet-846-shizuku/README.md').includes('immersive.status')
  && read('paquet-846-shizuku/COMMANDES.md').includes('policy_control immersive.status=com.waze')
  && read('paquet-846-shizuku/INTEGRATION-NATIVE-8.46.md').includes('API_V23'));

const idx = read('sources_assets/index.html');
check('balises compagnon846 puis shizuku846 après retour845 (8.45 gardée)',
  idx.indexOf('src="retour845.js"') >= 0
  && idx.indexOf('src="retour845.js"') < idx.indexOf('src="compagnon846.js"')
  && idx.indexOf('src="compagnon846.js"') < idx.indexOf('src="shizuku846.js"'));
check('aucune balise visuels843 / onglets100 (les 100 toujours enlevés)',
  idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);

const v4 = read('sources_assets/v4.js');
check('version 8.46', v4.includes("const APP_VERSION = '8.46';"));
check('journal 8.46 en premier, 8.45 puis 8.44 ensuite',
  v4.indexOf("['8.46'") >= 0 && v4.indexOf("['8.46'") < v4.indexOf("['8.45'")
  && v4.indexOf("['8.45'") < v4.indexOf("['8.44'"));
check('journal 8.46 : Shizuku barre du haut seulement, Waze dans le cadre',
  v4.includes('Plan C n°2 Shizuku') && v4.includes('immersive.status seulement')
  && v4.includes('jamais en plein écran grand'));
const rel = JSON.parse(read('distribution/release846.json'));
check('release 8.46, sha vide avant publication ou 64 hex après',
  rel.version === '8.46' && rel.apk.includes('v8.46')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.46 : status seulement + cadre + surveillance',
  rel.notes.includes('immersive.status uniquement')
  && rel.notes.includes('jamais plein écran grand')
  && rel.notes.includes('Surveillance continue'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v846 après v845 dans npm test',
  pkg.scripts.test.indexOf('node v845.cjs') >= 0
  && pkg.scripts.test.indexOf('node v845.cjs') < pkg.scripts.test.indexOf('node v846.cjs'));

if (fails) { console.error(fails + ' échec(s) v846'); process.exit(1); }
console.log('v846 OK');
