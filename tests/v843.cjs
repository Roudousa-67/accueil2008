/* 8.43 retirée en 8.45 : demande Roudousa « remets juste mon thème
   comme avant et enlève les 100 ». Les 100 visuels codés dans les
   paramètres sont enlevés : visuels843.js supprimé (voir
   SUPPRESSIONS-845.txt), balise retirée de index.html, bleu n°12 plus
   par défaut, anciens choix visuel843_<profil> effacés par
   retour845.js, chaque profil retrouve son thème d'avant. Le journal
   8.43 et release843.json restent dans l'historique. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

check('visuels843.js supprimé du dépôt',
  !fs.existsSync(path.join(root, 'sources_assets/visuels843.js')));
check('onglets100.js supprimé du dépôt',
  !fs.existsSync(path.join(root, 'sources_assets/onglets100.js')));
const idx = read('sources_assets/index.html');
check('aucune balise visuels843 / onglets100 dans index.html',
  idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);
check('suppressions listées dans SUPPRESSIONS-845.txt',
  read('SUPPRESSIONS-845.txt').includes('sources_assets/visuels843.js')
  && read('SUPPRESSIONS-845.txt').includes('sources_assets/onglets100.js'));

const js = read('sources_assets/retour845.js');
check('anciens choix des 100 effacés (a08_visuel843_0/1/2)',
  js.includes("'a08_visuel843_' + i") && js.includes('localStorage.removeItem'));
check('aucune trace visuelle 8.43 (classe + variables CSS retirées)',
  js.includes("classList.remove('vis843-on')") && js.includes('--v843-acc'));
check('thème d’avant réappliqué (palette d’origine, render)',
  js.includes('palette()') && js.includes('render()'));

const v4 = read('sources_assets/v4.js');
check('version 8.45', v4.includes("const APP_VERSION = '8.45';"));
check('journal 8.45 en premier, 8.44 puis 8.43 ensuite (historique gardé)',
  v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.44'")
  && v4.indexOf("['8.44'") < v4.indexOf("['8.43'")
  && v4.indexOf("['8.43'") < v4.indexOf("['8.42'"));
check('journal 8.43 historique : 100 visuels, bleu n°12',
  v4.includes('Les 100 visuels codés dans les paramètres')
  && v4.includes('bleu n°12'));
const rel = JSON.parse(read('distribution/release843.json'));
check('release 8.43 historique, sha vide ou 64 hex',
  rel.version === '8.43' && rel.apk.includes('v8.43')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v843 après v842 dans npm test',
  pkg.scripts.test.indexOf('node v842.cjs') >= 0
  && pkg.scripts.test.indexOf('node v842.cjs') < pkg.scripts.test.indexOf('node v843.cjs'));

if (fails) { console.error(fails + ' échec(s) v843'); process.exit(1); }
console.log('v843 OK');
