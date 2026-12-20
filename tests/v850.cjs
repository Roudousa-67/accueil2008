/* 8.50 : Route 4 + Voiture 2 DÉFINITIFS (choix Roudousa), barre du
   haut dès que Waze est dans le cadre Accueil (détection par le
   cadre, bande immédiate, diagnostic), barre maison/retour sans
   root d'abord + root K706 dernier recours. Pas poussé. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const nav = read('sources_assets/nav830.js');
check('Route définitif : nav830 rend Affichages850.routePage pour Route',
  nav.includes("g === 'route' && window.Affichages850")
  && nav.includes('Affichages850.routePage(p)'));
check('Voiture 2 définitif : nav830 rend Affichages850.voiturePage pour Voiture',
  nav.includes("g === 'car' && window.Affichages850")
  && nav.includes('Affichages850.voiturePage(p)'));
const aff = read('sources_assets/affichages850.js');
check('Stations héros : 3 moins chères, nom, logo sans fond, prix, distance',
  aff.includes('Les 3 moins chères') && aff.includes('logos/') && !aff.includes('assets/logos/') && !aff.includes('assets/route-photos/')
  && aff.includes('rv-st3-logo') && aff.includes('Ouvrir les stations')
  && aff.includes('Stations738.rows()') && aff.includes('exemples, vrais prix dans Stations'));
check('Voiture héros définitif : voiturePage, entretien à venir, vraies pages, exemples annoncés',
  aff.includes('function voiturePage()') && aff.includes('body(2, true)')
  && aff.includes('Vidange + filtres') && aff.includes('Ouvrir l’entretien')
  && aff.includes("nav830:open:' + t.k") && aff.includes('chiffres exemples')
  && aff.includes('LE 2 EST APPLIQUÉ'));
check('affichages850 autonome : styles .rv-* embarqués (paquet autoradio)',
  aff.includes('.rv-tile{') && aff.includes('.rv-st3-logo') && aff.includes('cssBase'));
check('comparateur 1 à 5 toujours testable, ouverture sur Voiture 2',
  aff.includes('Photo plein cadre') && aff.includes('Compteurs GT')
  && aff.includes("nav830:grp:car") && !aff.includes('open(1);\n    } else if'));
const idx = read('sources_assets/index.html');
check('index : balise affichages850 après barre847',
  idx.indexOf('barre847.js') >= 0 && idx.indexOf('barre847.js') < idx.indexOf('affichages850.js'));
for (const f of ['sources_assets/route-photos/station.jpg','sources_assets/route-photos/ville.jpg',
  'sources_assets/route-photos/tram.jpg','sources_assets/route-photos/autoroute.jpg',
  'sources_assets/logos/aral.svg','sources_assets/logos/leclerc.svg','sources_assets/logos/esso.svg',
  'sources_assets/car/avant.webp']) {
  check('asset présent : ' + f, fs.existsSync(path.join(root, f)));
}
const waze = read('sources_assets/waze844.js');
check('barre cadre Accueil JS : détection cadre, bande immédiate, surveillance 500 ms, diagnostic',
  waze.includes('cadreAccueil') && waze.includes('poseBande')
  && waze.includes('waze850Bande') && waze.includes('}, 500);')
  && waze.includes('Waze sur la page d’accueil') && waze.includes('gpsbox'));
const java = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('barre cadre Accueil natif : waze850Bande, repose Accueil/SystemUI, diagnostic 850',
  java.includes('waze850Bande') && java.includes('dernierEvenement850')
  && java.includes('wazeDansCadre') && java.includes('bandeReposeeAt')
  && java.includes('com.android.systemui'));
const comp = read('compagnon-force-barre/app/src/main/java/fr/gtline/forcebarre2008/ForceBarreService.java');
check('compagnon : détection cadre Accueil, surveillance 700 ms',
  comp.includes('cadreAccueil') && comp.includes('postDelayed(this, 700)')
  && comp.includes('dernierWazeVu'));
const barre = read('sources_assets/barre847.js');
check('barre maison/retour sans root : policy combiné + retour, root K706 dernier recours',
  barre.includes('immersive.navigation=com.waze,fr.gtline.accueil2008')
  && barre.includes('immersive.status=com.waze')
  && barre.includes('policy_control null')
  && barre.includes('Root K706') && barre.includes('Magisk 27')
  && barre.includes('STOP') || barre.includes('inconnu = STOP'));
check('docs 8.50 : Voiture 2, cadre Accueil, root, pas poussé',
  read('paquet-850-route-voiture/README.md').includes('Voiture affichage 2')
  && read('paquet-850-route-voiture/README.md').includes('cadre Accueil')
  && read('paquet-850-route-voiture/README.md').includes('Pas poussé'));
const v4 = read('sources_assets/v4.js');
check('version 8.50', v4.includes("const APP_VERSION = '8.50';"));
check('journal 8.50 en premier, Voiture 2 + barre cadre, 8.49 ensuite',
  v4.indexOf("['8.50'") >= 0 && v4.indexOf("['8.50'") < v4.indexOf("['8.49'")
  && v4.includes('affichage 2 « Voiture héros » définitif')
  && v4.includes('Barre du haut dès que Waze est sur la page d’accueil'));
const rel = JSON.parse(read('distribution/release850.json'));
check('release 8.50, sha vide avant publication ou 64 hex après',
  rel.version === '8.50' && rel.apk.includes('v8.50')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.50 : Route 4, Voiture 2, barre cadre Accueil',
  rel.notes.includes('Stations héros') && rel.notes.includes('Voiture affichage 2')
  && rel.notes.includes('cadre Accueil'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v850 après v849 dans npm test',
  pkg.scripts.test.indexOf('node v849.cjs') >= 0
  && pkg.scripts.test.indexOf('node v849.cjs') < pkg.scripts.test.indexOf('node v850.cjs'));

if (fails) { console.error(fails + ' échec(s) v850'); process.exit(1); }
console.log('v850 OK');
