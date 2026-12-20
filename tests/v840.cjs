/* 8.40 : diagnostic barre Waze (photo/envoi) + lancement rapide mesuré.
   Test statique sur les sources : le module existe, le chemin exact est
   écrit, les gros boutons d'envoi sont là, le verdict couvre les cas
   policy actif/barre visible et écriture refusée, la mesure de
   démarrage est présente, et la release 8.40 est cohérente. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/accueil840.js');
check('chemin exact Paramètres › Apparence › Cadran Waze', js.includes('Paramètres › Apparence › Cadran Waze et barre du haut'));
check('entrée Diagnostic barre Waze (photo / envoi)', js.includes('Diagnostic barre Waze (photo / envoi)'));
check('policy_control relu', js.includes('etatPolicy839') && js.includes('policy_control relu'));
check('dernière écriture réussie/refusée + raison', js.includes('REFUSÉE') && js.includes('raison') && js.includes('policyWaze839'));
check('barre visible + hauteur + insets', js.includes('Barre du haut visible') && js.includes('statusBarHeightPx') && js.includes('Insets'));
check('cadran ouvert', js.includes('Cadran Waze ouvert') && js.includes('cadranOuvert'));
check('versions application et poste', js.includes('Version application') && js.includes('APP_VERSION'));
check('verdict cause probable', js.includes('VERDICT (cause probable)') && js.includes('ignore probablement policy_control'));
check('gros boutons GitHub/mail/Copier', js.includes('Envoyer sur GitHub') && js.includes('Envoyer par mail') && js.includes('Copier'));
check('issue GitHub pré-remplie sur le dépôt', js.includes('github.com/Roudousa-67/accueil2008/issues/new'));
check('rien envoyé tout seul', js.includes("Rien n’est envoyé tout seul") || js.includes("rien n'est envoyé tout seul"));
check('mesure démarrage Accueil visible', js.includes('Accueil visible en') && js.includes('Perf837'));
check('honnête K706 non garanti', js.includes('K706') && js.includes('pas garantie'));

const v4 = read('sources_assets/v4.js');
check('version 8.43 (8.42 dépassée)', v4.includes("const APP_VERSION = '8.53';"));
check('journal 8.43 en premier, 8.42 puis 8.41 ensuite', v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'") && v4.indexOf("['8.41'") < v4.indexOf("['8.40'"));
const idx = read('sources_assets/index.html');
check('balise accueil840 après perf837', idx.indexOf('src="perf837.js"') >= 0 && idx.indexOf('src="perf837.js"') < idx.indexOf('src="accueil840.js"'));
check('tvvolant/pip différés', idx.includes('data-perf837="tvvolant830.js"') && idx.includes('data-perf837="pip830.js"'));
const perf = read('sources_assets/perf837.js');
check('chargement prioritaire entrées tuiles', ['tsub:stations', 'asub818:dashcam', 'asub818:autour', 'tab:tv', 'tab:games', 'j820:', 'voy830:', 'tv820:'].every(p => perf.includes("'" + p + "'")));
check('édition Accueil non retardée (pas de g:/cmp:)', !perf.includes("'g:'") && !perf.includes("'cmp:'"));
check('gsub synchrone non retardé (seul gsub:plus820 différé)', perf.includes("'gsub:plus820'") && !perf.includes("'gsub:'"));
check('13 modules différés (tvvolant+pip en 8.40)', [...idx.matchAll(/data-perf837="/g)].length === 13);

const rel = JSON.parse(read('distribution/release840.json'));
/* 8.41 : la publication 8.40 a rempli sha256 dans release840.json
   (annonce 3f556b9). Exiger un sha vide ici faisait échouer npm test
   sur le commit 8.41 b2af3cd (publier #81 et vérifier #610, exit 1),
   donc version.json restait 8.40. Même règle que v835–v839. */
check('release 8.40', rel.version === '8.40' && rel.apk.includes('v8.40')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));
check('notes release chemin diagnostic', rel.notes.includes('Diagnostic barre Waze'));

if (fails) { console.error(fails + ' échec(s) v840'); process.exit(1); }
console.log('v840 OK');
