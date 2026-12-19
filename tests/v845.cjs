/* 8.45 : « remets juste mon thème comme avant et enlève les 100 »
   (Roudousa). Retour au thème d'avant : visuels843.js (100 visuels
   dans Réglages › Apparence, bleu n°12 par défaut) et onglets100.js
   (comparateur des 100) supprimés — voir SUPPRESSIONS-845.txt —,
   anciens choix a08_visuel843_<profil> effacés une fois par
   retour845.js, palette d'origine sans surcouche, thèmes et couleurs
   personnalisables d'avant inchangés. La solution barre du haut /
   recadrage Waze 8.44 (waze844.js + natif) est gardée telle quelle. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/retour845.js');
check('anciens choix des 100 effacés pour les 3 profils',
  js.includes("'a08_visuel843_' + i") && js.includes('localStorage.removeItem')
  && js.includes('store.invalidate'));
check('classe et variables 8.43 retirées du document',
  js.includes("classList.remove('vis843-on')")
  && js.includes("'--v843-acc'") && js.includes('removeProperty'));
check('thème d’avant réappliqué sans surcouche (palette + render)',
  js.includes('palette()') && js.includes('render()')
  && js.includes('window.Retour845'));
check('diagnostic propre() : plus rien des 100 actif ni enregistré',
  js.includes('visuels843Charge') && js.includes('onglets100Charge')
  && js.includes('choixRestants'));

const idx = read('sources_assets/index.html');
check('balise retour845 après waze844 (8.44 gardée, appliquée en dernier)',
  idx.indexOf('src="waze844.js"') >= 0
  && idx.indexOf('src="waze844.js"') < idx.indexOf('src="retour845.js"'));
check('aucune balise visuels843 / onglets100',
  idx.indexOf('visuels843') === -1 && idx.indexOf('onglets100') === -1);
check('fichiers des 100 absents du dépôt',
  !fs.existsSync(path.join(root, 'sources_assets/visuels843.js'))
  && !fs.existsSync(path.join(root, 'sources_assets/onglets100.js')));
check('suppressions listées (visuels843 + onglets100)',
  read('SUPPRESSIONS-845.txt').includes('sources_assets/visuels843.js')
  && read('SUPPRESSIONS-845.txt').includes('sources_assets/onglets100.js'));

const v4 = read('sources_assets/v4.js');
check('version 8.45', v4.includes("const APP_VERSION = '8.45';"));
check('journal 8.45 en premier, 8.44 puis 8.43 ensuite',
  v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.44'")
  && v4.indexOf("['8.44'") < v4.indexOf("['8.43'"));
check('journal 8.45 : thème comme avant, 100 enlevés, barre Waze gardée',
  v4.includes('Ton thème comme avant, les 100 enlevés')
  && v4.includes('barre du haut'));
const rel = JSON.parse(read('distribution/release845.json'));
check('release 8.45, sha vide avant publication ou 64 hex après',
  rel.version === '8.45' && rel.apk.includes('v8.45')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.45 : thème d’avant + 100 enlevés + Waze gardé',
  rel.notes.includes('les 100 enlevés') && rel.notes.includes('8.44 gardée'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v845 après v844 dans npm test',
  pkg.scripts.test.indexOf('node v844.cjs') >= 0
  && pkg.scripts.test.indexOf('node v844.cjs') < pkg.scripts.test.indexOf('node v845.cjs'));

if (fails) { console.error(fails + ' échec(s) v845'); process.exit(1); }
console.log('v845 OK');
