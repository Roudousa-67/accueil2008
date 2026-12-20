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
  aff.includes('Les 3 moins chères') && aff.includes("IMG850['logo-' + f]")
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
const img850 = read('sources_assets/images850.js');
check('images 8.50 embarquées texte/base64, aucun binaire à pousser',
  img850.includes('window.IMG850') && (img850.match(/data:image\//g) || []).length === 16
  && !aff.includes('assets/route-photos/') && !aff.includes('assets/logos/')
  && idx.indexOf('images850.js') < idx.indexOf('affichages850.js'));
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
check('version 8.50 ou plus', /APP_VERSION = '8\.(5[0-9])'/.test(v4));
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

const qr = read('sources_assets/reglagesrapides852.js');
check('réglages rapides : glisser du haut 16px, panneau, fermer dehors/haut',
  qr.includes('qr850edge') && qr.includes('height:16px')
  && qr.includes('e.clientY - y0 > 42') && qr.includes('qr850fond')
  && qr.includes('sy - e.clientY > 70') && qr.includes('ReglagesRapides852'));
check('réglages rapides iPhone : ronds BT/Wi-Fi/avion/4G/localisation/DND/rotation/veille, curseurs verticaux, reboot confirmé',
  qr.includes('qr850rond') && qr.includes("['avion', 'Mode avion']")
  && qr.includes("['donnees', 'Données 4G']") && qr.includes("['localisation', 'Localisation']")
  && qr.includes("['dnd', 'Ne pas déranger']") && qr.includes("['rotation', 'Rotation auto']")
  && qr.includes("['veille', 'Veille écran']") && qr.includes('quick850Veille')
  && qr.includes('data-qr-pilule') && qr.includes('quick850Bascule')
  && qr.includes('confirmReboot') && qr.includes('quick850Redemarrer'));
check('réglages rapides : lampe seulement si flash réel (lampeDispo)',
  qr.includes("['lampe', 'Lampe']") && qr.includes('etat.lampeDispo'));
check('réglages rapides : icônes SVG inline, aucun glyphe/emoji en carré',
  qr.includes("bluetooth: svg('<path d=\"M7.2 6.2")
  && qr.includes("volume: svg('<path d=\"M11.2 4.1")
  && qr.includes('IC[k]') && qr.includes('IC.soleil') && qr.includes('IC.volume')
  && !/[ᛒ📶☀️🔊⚙️↻]/.test(qr.replace(/\/\/[^\n]*/g, '')));
check('réglages rapides verre liquide : milieu transparent, backdrop blur, bord lumineux, voir dessous',
  qr.includes('backdrop-filter:blur(28px) saturate(185%)')
  && qr.includes('rgba(255,255,255,.22)') && qr.includes('border:1px solid rgba(255,255,255,.45)')
  && qr.includes('inset 0 1px 0 rgba(255,255,255,.65)')
  && qr.includes('background:rgba(4,8,16,.18)') && !qr.includes('rgba(22,26,36,.92)'));
check('index : reglagesrapides850 après affichages850',
  idx.indexOf('affichages850.js') >= 0
  && idx.indexOf('affichages850.js') < Math.max(idx.indexOf('reglagesrapides852.js'),idx.indexOf('reglagesrapides852.js')));
check('natif réglages rapides : état, curseurs, ronds, veille, reboot Shizuku/root',
  java.includes('quick850Etat') && java.includes('quick850Luminosite')
  && java.includes('quick850Volume') && java.includes('quick850Bluetooth')
  && java.includes('quick850Wifi') && java.includes('quick850Redemarrer')
  && java.includes('barre847Shell("reboot")') && java.includes('quick850SuReboot'));
check('natif ronds réels : avion/4G/localisation/DND/rotation/lampe/veille, commandes exactes',
  java.includes('quick850Bascule') && java.includes('airplane_mode_on')
  && java.includes('"svc data "') && java.includes('location_mode')
  && java.includes('zen_mode') && java.includes('accelerometer_rotation')
  && java.includes('FLASH_INFO_AVAILABLE') && java.includes('setTorchMode')
  && java.includes('quick850Veille') && java.includes('input keyevent 223'));
check('journal/release : réglages rapides annoncés',
  v4.includes('Réglages rapides façon iPhone en verre liquide transparent (on voit dessous, flou) : glisse depuis tout en haut')
  && rel.notes.includes('Réglages rapides façon iPhone en verre liquide transparent par glisser du haut'));

const iptv = read('sources_assets/iptvrapide850.js');
check('IPTV instantanée : cache dernière liste, plafonds, sans compte',
  iptv.includes('tvCache850_') && iptv.includes('CAP = { live: 2500')
  && iptv.includes('function inject') && !iptv.includes('.pass'));
check('IPTV progressive : Direct puis Films/Séries idle, indicateur discret, non bloquant',
  iptv.includes("refresh(TV, 'live', true)") && iptv.includes('requestIdleCallback')
  && iptv.includes('iptv850ind') && iptv.includes('TV.D.busy[t] = false'));
check('index/journal/release : iptvrapide850 annoncé',
  Math.max(idx.indexOf('reglagesrapides852.js'),idx.indexOf('reglagesrapides852.js')) < idx.indexOf('iptvrapide850.js')
  && v4.includes('Télé plus rapide : ouverture instantanée')
  && rel.notes.includes('IPTV instantanée'));

const voyage = read('sources_assets/voyage805.js');
check('Accueil : Parkings proches retirée derrière Waze, sans surveillance ni réglage',
  voyage.includes('const pkOn = () => false') && !voyage.includes('setInterval(() => safe(parkTick)')
  && !voyage.includes("addPage('GPS et navigation', 'Parkings'") && v4.includes('carte « Parkings proches » derrière Waze retirée'));

if (fails) { console.error(fails + ' échec(s) v850'); process.exit(1); }
console.log('v850 OK');
