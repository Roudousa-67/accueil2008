/* 8.47 : Autre solution barre (demande Roudousa « Autre solution »),
   sur base 8.46. Choix clair en trois voies, dans l'ordre :
   1 compagnon Force Barre recommandé (APK publiable, bande 72 px,
   rien décalé), 2 overscan réversible -72 (tout décalé, retour
   0,0,0,0), 3 SystemUI désactivé par ADB (dernier recours,
   réversible pm enable, double confirmation). Règle absolue :
   barre du haut seulement, Waze reste dans son cadre, jamais
   plein écran grand, jamais d'écriture immersive.full.
   Paquet complet, NON poussé. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/barre847.js');
check('page Autre solution dans GPS et Waze, choix 1/2/3 dans l’ordre',
  js.includes('Autre solution barre — choix clair (8.47)')
  && js.includes('barre847:choix:compagnon')
  && js.includes('barre847:choix:overscan')
  && js.includes('barre847:choix:systemui')
  && js.indexOf("setRow(p, '1 · RECOMMANDÉ") < js.indexOf("setRow(p, '2 · Overscan")
  && js.indexOf("setRow(p, '2 · Overscan") < js.indexOf("setRow(p, '3 · DERNIER RECOURS"));
check('voie 1 compagnon : install, bande 72 px, grant, désinstallation',
  js.includes('fr.gtline.forcebarre2008') && js.includes('72 px')
  && js.includes('barre847:compagnon:install')
  && js.includes('pm grant') && js.includes('pm uninstall'));
check('voie 2 overscan : -48/-72/-96 + retour 0,0,0,0 + reset',
  js.includes('wm overscan 0,-72,0,0') && js.includes('wm overscan 0,-48,0,0')
  && js.includes('wm overscan 0,-96,0,0') && js.includes('wm overscan 0,0,0,0')
  && js.includes('wm overscan reset') && js.includes('barre847:overscan:retour'));
check('voie 3 SystemUI : vérifier qui dessine, désactiver, retour pm enable',
  js.includes('pm list packages') && js.includes('statusbar|topbar|navbar')
  && js.includes('pm disable-user --user 0') && js.includes('pm enable --user 0')
  && js.includes('com.android.systemui'));
check('SystemUI double confirmation (armé 20 s), réactivation un toucher',
  js.includes('armeJusqua') && js.includes('20000')
  && js.includes('barre847:systemui:desactiver')
  && js.includes('barre847:systemui:reactiver'));
check('avertissements honnêtes : tout décalé, notifications, PC branché',
  js.includes('tout est décalé') && js.includes('notifications')
  && js.includes('PC') && js.includes('ne pas redémarrer'));
check('pont natif appelé si présent (état/overscan/reset/SystemUI)',
  js.includes('barre847Etat') && js.includes('barre847Overscan')
  && js.includes('barre847OverscanReset')
  && js.includes('barre847SystemUiDesactiver')
  && js.includes('barre847SystemUiReactiver'));
check('aucune commande immersive.full écrite (anti-plein-écran)',
  !js.includes('policy_control immersive.full')
  && !js.includes('immersive.full='));
check('recadrage Waze dans le cadre après action + diagnostic copiable',
  js.includes('Waze844.forcer') && js.includes('barre847:diag')
  && js.includes('diagnosticTexte'));
check('paquet téléchargeable + sha256 64 hex + pas poussé',
  js.includes('accueil2008-8.47-autre-solution.zip')
  && /const SHA = '[0-9a-f]{64}'/.test(js)
  && js.includes('pas poussé'));

const java = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('pont natif 8.47 codé (état/overscan/reset/SystemUI x2)',
  java.includes('barre847Etat()') && java.includes('barre847Overscan(int px)')
  && java.includes('barre847OverscanReset()')
  && java.includes('barre847SystemUiDesactiver()')
  && java.includes('barre847SystemUiReactiver()'));
check('natif : commandes exactes overscan borné 0-120 + SystemUI réversible',
  java.includes('"wm overscan 0,-" + borne + ",0,0"')
  && java.includes('Math.max(0, Math.min(120, px))')
  && java.includes('"wm overscan 0,0,0,0"')
  && java.includes('"pm disable-user --user 0 com.android.systemui"')
  && java.includes('"pm enable --user 0 com.android.systemui"'));
check('natif : shell via Shizuku seulement, erreur honnête sans Shizuku',
  java.includes('barre847Shell') && java.includes('rikka.shizuku.Shizuku')
  && java.includes('Shizuku doit être démarré et autorisé'));
check('natif : aucune écriture immersive.full, recadrage si écart > 16 px',
  !java.includes('"immersive.full=')
  && java.includes('barre847Resultat')
  && java.includes('recadrer844(activity, "com.waze", cadre)'));
check('natif 8.46 gardé (Shizuku status seulement)',
  java.includes('shizuku846ForcerBarre()')
  && java.includes('"immersive.status=com.waze,"'));

check('docs 8.47 complètes (choix, commandes, intégration codée, publication)',
  read('paquet-847-autre-solution/README.md').includes('RECOMMANDÉ')
  && read('paquet-847-autre-solution/COMMANDES.md').includes('wm overscan 0,-72,0,0')
  && read('paquet-847-autre-solution/COMMANDES.md').includes('pm enable --user 0 com.android.systemui')
  && read('paquet-847-autre-solution/INTEGRATION-NATIVE-8.47.md').includes('codé')
  && read('paquet-847-autre-solution/PUBLICATION-COMPAGNON.md').includes('fr.gtline.forcebarre2008'));
check('compagnon source complète gardée (service, boot, manifeste, workflow)',
  fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/ForceBarreService.java'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/BootReceiver.java'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/app/src/main/AndroidManifest.xml'))
  && fs.existsSync(path.join(root, 'compagnon-force-barre/.github/workflows/build-apk.yml')));
const etat = read('compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/Etat.java');
check('compagnon natif : immersive.status seulement',
  etat.includes('"immersive.status="') && !etat.includes('"immersive.full="'));

const idx = read('sources_assets/index.html');
check('balise barre847 après shizuku846 (8.46 gardée)',
  idx.indexOf('src="shizuku846.js"') >= 0
  && idx.indexOf('src="shizuku846.js"') < idx.indexOf('src="barre847.js"'));
check('aucune balise visuels843 / onglets100 (les 100 toujours enlevés)',
  idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);

const v4 = read('sources_assets/v4.js');
check('version 8.49', v4.includes("const APP_VERSION = '8.49';"));
check('journal 8.49 en premier, 8.48 puis 8.47 ensuite',
  v4.indexOf("['8.49'") >= 0 && v4.indexOf("['8.49'") < v4.indexOf("['8.48'")
  && v4.indexOf("['8.48'") < v4.indexOf("['8.47'"));
check('journal 8.47 : choix clair, cadre, jamais plein écran grand',
  v4.includes('Autre solution pour la barre du haut')
  && v4.includes('jamais en plein écran grand')
  && v4.includes('overscan réversible'));
const rel = JSON.parse(read('distribution/release849.json'));
check('release 8.49, sha vide avant publication ou 64 hex après',
  rel.version === '8.49' && rel.apk.includes('v8.49')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.49 : grande carte, profil qui a roulé, rien effacé',
  rel.notes.includes('grande carte plein écran')
  && rel.notes.includes('profil qui a roulé')
  && rel.notes.includes('Rien n’est effacé'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v848 après v847 dans npm test',
  pkg.scripts.test.indexOf('node v847.cjs') >= 0
  && pkg.scripts.test.indexOf('node v847.cjs') < pkg.scripts.test.indexOf('node v848.cjs'));

if (fails) { console.error(fails + ' échec(s) v847'); process.exit(1); }
console.log('v847 OK');
