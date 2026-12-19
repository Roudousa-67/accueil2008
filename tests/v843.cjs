/* 8.43 : les 100 visuels codés dans les paramètres (demande Roudousa :
   « coder tous les [visuels] que t'as proposés dans les paramètres et je
   peux choisir et modifier à ma guise avec les couleurs »). 10 mises en
   page x 10 palettes, mêmes numéros que le PDF, bleu n°12 par défaut,
   application immédiate à toute l'appli, couleurs modifiables (palette,
   accent, chiffres, fond début/fin, cartes, boutons/panneaux, texte,
   texte secondaire), pastilles + sélecteur « Ma couleur », aperçu
   immédiat, enregistré par profil, « Couleurs d'avant » et retour bleu
   n°12. Test statique : module, rangement Réglages (Apparence et
   lecture + bandeau Thèmes et couleurs), recherche, polices double
   chemin (APK fonts/ + aperçu assets/fonts/), version/journal/release
   8.43 alignés (sha vide avant publication ou 64 hex après). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/visuels843.js');

/* 10 mises en page x 10 palettes = 100, numérotation du PDF. */
const FAMS = ['Cockpit verre', 'Liste éditoriale', 'Diagonales racing',
  'Magazine une', 'Compteurs ronds', 'Tuiles douces', 'Bandeaux larges',
  'Mosaïque asymétrique', 'Minimal lignes', 'Panneau latéral'];
const PALS = ['Rouge GT', 'Bleu nuit', 'Noir et or', 'Émeraude',
  'Violet électrique', 'Orange cuivre', 'Turquoise lagon', 'Magenta pop',
  'Clair magazine', 'Jaune sport'];
check('10 mises en page', FAMS.every(n => js.includes("name: '" + n + "'")));
check('10 palettes', PALS.every(n => js.includes("name: '" + n + "'")));
check('numérotation PDF : famille = (n-1)%10, palette = (n-1)/10, count 100',
  js.includes('var famOf = function (n) { return (n - 1) % 10; }')
  && js.includes('var palOf = function (n) { return Math.floor((n - 1) / 10); }')
  && js.includes('count: function () { return FAMILIES.length * PALETTES.length; }'));
check('bleu n°12 par défaut (Liste éditoriale · Bleu nuit)',
  js.includes('s = { on: true, n: 12, ov: {} }')
  && js.includes('Revenir au bleu n°12'));

/* Application immédiate à toute l'appli + style des familles. */
check('palette de toute l’appli enveloppée (fond, cartes, accent, chiffres)',
  js.includes('window.__vis843Wrapped') && js.includes('p.acc = e.acc')
  && js.includes('p.wacc = e.wacc') && js.includes('p.bgCss = e.bgCss')
  && js.includes('p.visuel843 = s.n'));
check('style onglets/tuiles par famille (vis843-f0 à f9)',
  js.includes("document.body.classList.toggle('vis843-f' + i")
  && js.includes('body.vis843-f2 .hdr830-tab') && js.includes('body.vis843-f8 .nav830-tile'));
check('fond photo prioritaire, bouton pour mettre le fond du visuel',
  js.includes("pv('wall', '')") && js.includes('vis843:walloff'));

/* Couleurs à sa guise : 8 champs, pastilles + Ma couleur, aperçu. */
check('8 couleurs modifiables (accent, chiffres, fond x2, cartes, panneaux, texte x2)',
  ['Accent (onglet actif)', 'Chiffres et valeurs', 'Fond, début du dégradé',
   'Fond, fin du dégradé', 'Cartes', 'Boutons et panneaux', 'Texte',
   'Texte secondaire'].every(l => js.includes("colorRow(p, '" + l + "'")));
check('pastilles + sélecteur Ma couleur, aperçu immédiat',
  js.includes('data-v843-color') && js.includes('Ma couleur')
  && js.includes("document.addEventListener('input'")
  && js.includes('data-v843-preview'));
check('palette ou mise en page séparément',
  js.includes('vis843:pal:') && js.includes('vis843:fam:')
  && js.includes('garde la mise en page') && js.includes('garde la palette'));
check('les 100 tuiles groupées par palette, toucher = appliquer',
  js.includes("data-act=\"vis843:n:' + n + '\"") && js.includes('Les 100 visuels, un par un'));

/* Profil, retour arrière, rangement Réglages + recherche. */
check('enregistré par profil (visuel843_<profil>), bouton Enregistrer',
  js.includes("'visuel843_' + prof()") && js.includes('Enregistrer pour ')
  && js.includes("op === 'save'"));
check('Couleurs d’avant (couper) + effacer mes couleurs perso',
  js.includes('Couleurs d’avant') && js.includes("op === 'onoff'")
  && js.includes("op === 'resetov'"));
check('page 100 visuels rangée Apparence et lecture + bandeau Thèmes',
  js.includes("c[1].push(['100 visuels', page])")
  && js.includes("r.label === 'Apparence et lecture'")
  && js.includes('data-v843-banner') && js.includes('Ouvrir les 100 visuels'));
check('recherche reconstruite (index invalidé), lignes cherchables',
  js.includes('Settings720.index = null') && js.includes('Choisir un visuel (1 à 100)'));
check('actions vis843: enveloppées, les autres passent à act d’origine',
  js.includes("a.indexOf('vis843:') !== 0") && js.includes('act0.apply'));
check('polices double chemin APK fonts/ + aperçu assets/fonts/',
  (js.match(/url\(fonts\//g) || []).length === 6
  && (js.match(/url\(assets\/fonts\//g) || []).length === 6);

/* Version, journal, balises, release, package.json. */
const v4 = read('sources_assets/v4.js');
check('version 8.44', v4.includes("const APP_VERSION = '8.44';"));
check('journal 8.44 en premier, 8.43 ensuite',
  v4.indexOf("['8.44'") >= 0 && v4.indexOf("['8.44'") < v4.indexOf("['8.43'") && v4.indexOf("['8.43'") < v4.indexOf("['8.42'")
  && v4.indexOf("['8.42'") < v4.indexOf("['8.41'"));
check('journal 8.43 : 100 visuels, bleu n°12, couleurs, profil',
  v4.includes('Les 100 visuels codés dans les paramètres')
  && v4.includes('bleu n°12') && v4.includes('Couleurs modifiables à ta guise'));
const idx = read('sources_assets/index.html');
check('balise visuels843 après reglages842',
  idx.indexOf('src="reglages842.js"') >= 0
  && idx.indexOf('src="reglages842.js"') < idx.indexOf('src="visuels843.js"'));
const rel = JSON.parse(read('distribution/release843.json'));
check('release 8.43, sha vide avant publication ou 64 hex après (aligné v835-v842)',
  rel.version === '8.43' && rel.apk.includes('v8.43')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release 8.43 : 100 visuels + bleu n°12 + profil',
  rel.notes.includes('100 visuels') && rel.notes.includes('bleu n°12')
  && rel.notes.includes('par profil'));
const pkg = JSON.parse(read('tests/package.json'));
check('package.json : v843 après v842 dans npm test',
  pkg.scripts.test.indexOf('node v842.cjs') >= 0
  && pkg.scripts.test.indexOf('node v842.cjs') < pkg.scripts.test.indexOf('node v843.cjs'));

if (fails) { console.error(fails + ' échec(s) v843'); process.exit(1); }
console.log('v843 OK');
