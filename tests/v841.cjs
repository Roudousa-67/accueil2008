/* 8.41 : barre du haut forcée (photo 8.40 : barre visible malgré
   policy_control). Test statique + manifeste : service d'accessibilité
   natif TYPE_ACCESSIBILITY_OVERLAY 72 px avec en-tête, ré-application,
   premier plan, options ADB policy immersive.full/status/navigation,
   overscan réversible, diagnostic, manifeste binaire patché par
   axml.py (second service + WRITE_SECURE_SETTINGS, CanReader intact,
   idempotent), géométrie gauche renforcée.
   Garde-fou workflow (seul GpsDockInit diffère de la 7.66) contourné
   sans toucher au workflow : le service est une classe imbriquée
   publique statique GpsDockInit$Barre841Service dans GpsDockInit.java,
   aucun Barre841Service.java séparé dans le paquet, manifeste et
   commande ADB sur le nom imbriqué ($ protégé par les guillemets). */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };

const js = read('sources_assets/accueil841.js');
check('page dédiée en premier GPS et Waze ET Apparence',
  js.includes("ajouter('GPS et navigation')") && js.includes("ajouter('Accueil et affichage')")
  && js.includes("rub.label === 'GPS et Waze'") && js.includes("rub.label === 'Apparence'")
  && js.includes('rub.pages.unshift'));
check('gros boutons Activer barre + Diagnostic en évidence',
  js.includes('🧱 Activer barre') && js.includes('🩺 Diagnostic barre Waze')
  && js.includes('data-act="diag840:open"') && js.includes('min-height:68px'));
check('searchable : index recherche invalidé', js.includes('Settings720.index = null'));
check('activation Accessibilité guidée', js.includes('Activer dans Accessibilité') && js.includes('barre841OuvrirAccessibilite'));
check('poser/retirer cache forcé', js.includes('barre841:on') && js.includes('barre841:off'));
check('premier plan forcé', js.includes('barre841PremierPlan') && js.includes('premier plan'));
check('ADB immersive.status', js.includes('policy_control immersive.status=com.waze,fr.gtline.accueil2008'));
check('ADB immersive.navigation', js.includes('policy_control immersive.navigation=com.waze,fr.gtline.accueil2008'));
check('ADB immersive.full', js.includes('policy_control immersive.full=com.waze,fr.gtline.accueil2008'));
check('ADB retour null', js.includes('policy_control null'));
check('ADB pm grant WRITE_SECURE_SETTINGS', js.includes('pm grant fr.gtline.accueil2008 android.permission.WRITE_SECURE_SETTINGS'));
check('ADB activation accessibilité garde CanReader, service imbriqué $ protégé',
  js.includes('CanReader:fr.gtline.accueil2008/fr.gtline.accueil2008.GpsDockInit')
  && js.includes('$Barre841Service')
  && js.includes('adb shell "settings put secure enabled_accessibility_services')
  && !js.includes('/fr.gtline.accueil2008.Barre841Service'));
check('overscan réversible + avertissement', js.includes('wm overscan 0,-72,0,0') && js.includes('wm overscan reset') && js.includes('dernier recours'));
check('état réel relu, rien activé tout seul', js.includes('État relu sur ton poste'));

const svc = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('garde-fou : aucun Barre841Service.java séparé dans le paquet',
  !fs.existsSync(path.join(root, 'module_GPS_java/java/fr/gtline/accueil2008/Barre841Service.java')));
check('service accessibilité natif imbriqué public statique dans GpsDockInit',
  svc.includes('public static final class Barre841Service extends AccessibilityService'));
check('nom court imbriqué relu dans la liste accessibilité',
  svc.includes('"/.GpsDockInit$Barre841Service"'));
check('overlay TYPE_ACCESSIBILITY_OVERLAY', svc.includes('TYPE_ACCESSIBILITY_OVERLAY'));
check('hauteur barre réelle, repli 72', svc.includes('status_bar_height') && svc.includes('return 72'));
check('en-tête app : salutation onglets horloge engrenage',
  svc.includes('salutation') && svc.includes('"Accueil"') && svc.includes('"Route"')
  && svc.includes('horloge') && svc.includes('⚙'));
check('onglets touchables vers la page', svc.includes('ACTION_TAB') && svc.includes('sendBroadcast'));
check('ré-application automatique', (svc.includes('postDelayed(this, 2000L)') || svc.includes('postDelayed(this, 700L)')) && (svc.includes('if (actif() && !pose) poser()') || svc.includes('isAttachedToWindow')));
check('ne lit pas le contenu écran (fenêtres seulement)',
  svc.includes('TYPE_WINDOW_STATE_CHANGED') && !svc.includes('getRootInActiveWindow'));

const pont = read('module_GPS_java/java/fr/gtline/accueil2008/GpsDockInit.java');
check('pont état/activer/accessibilité/header/premier plan',
  ['barre841Etat', 'barre841Activer', 'barre841OuvrirAccessibilite', 'barre841Header', 'barre841PremierPlan']
    .every(m => pont.includes(m)));
check('premier plan moveTaskToFront + immersif ré-appliqué',
  pont.includes('moveTaskToFront(activity.getTaskId(), 0)') && pont.includes('350L') && pont.includes('1000L'));
check('diagnostic natif barre841', pont.includes('barre841Overlay') && pont.includes('barre841ServiceActive')
  && pont.includes('barre841ForegroundPackage'));

const ecran = read('sources_assets/ecran837.js');
check('géométrie overlay : réserve + en-tête scène masqué',
  ecran.includes('barre841Overlay') && ecran.includes('r830-barre841')
  && ecran.includes('#stage.r830-barre841 .hdr830{display:none!important}'));
check('gauche coupée photo : marges latérales 12 px',
  ecran.includes('ins.left = Math.max(ins.left, 12)') && ecran.includes('ins.right = Math.max(ins.right, 12)'));

check('compagnon état + installer + essai premier plan',
  js.includes('hasCompanion') && js.includes('hideViaCompanion')
  && js.includes('Télécharger et installer') && js.includes('Essayer via le compagnon')
  && js.includes("chipBtn(p, 'v749:install'"));
const comp = read('compagnon/java/fr/gtline/accueil2008/masque/BarreMasqueService.java');
const compMan = read('compagnon/AndroidManifest.xml');
check('compagnon 2.0 service barre déclaré',
  comp.includes('TYPE_ACCESSIBILITY_OVERLAY') && compMan.includes('BarreMasqueService')
  && compMan.includes('versionCode="2"') && compMan.includes('@xml/barre_masque'));
const diag = read('sources_assets/accueil840.js');
check('diagnostic état compagnon', diag.includes('Appli compagnon Masque') && diag.includes('PAS INSTALLÉE'));
check('diagnostic verdict cache forcé', diag.includes('Cache forcé 8.41 posé') && diag.includes('Cache forcé 8.41 (accessibilité)'));

const v4 = read('sources_assets/v4.js');
check('version 8.50', v4.includes("const APP_VERSION = '8.50';"));
check('journal 8.43 en premier, 8.42 ensuite', v4.indexOf("['8.45'") >= 0 && v4.indexOf("['8.45'") < v4.indexOf("['8.42'") && v4.indexOf("['8.42'") < v4.indexOf("['8.41'") && v4.indexOf("['8.41'") < v4.indexOf("['8.40'"));
const idx = read('sources_assets/index.html');
check('balise accueil841 après accueil840',
  idx.indexOf('src="accueil840.js"') >= 0 && idx.indexOf('src="accueil840.js"') < idx.indexOf('src="accueil841.js"'));
const rel = JSON.parse(read('distribution/release841.json'));
check('release 8.41, sha vide avant publication ou 64 hex après (aligné v835-v840)',
  rel.version === '8.41' && rel.apk.includes('v8.41')
  && (rel.sha256 === '' || /^[0-9a-f]{64}$/.test(rel.sha256)));

/* Manifeste binaire : axml.py ajoute le second service d'accessibilité
   et WRITE_SECURE_SETTINGS, CanReader intact, et un second passage ne
   duplique rien. Nécessite python3 et le manifeste de base du dépôt. */
try {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'axml841-'));
  const out1 = path.join(tmp, 'm1.xml');
  const out2 = path.join(tmp, 'm2.xml');
  execFileSync('python3', [path.join(root, 'outils/axml.py'),
    path.join(root, 'outils/AndroidManifest.xml'), out1, '8.41', '211'], { stdio: 'pipe' });
  execFileSync('python3', [path.join(root, 'outils/axml.py'), out1, out2, '8.41', '211'],
    { stdio: 'pipe' });
  const texte = (f) => fs.readFileSync(f).toString('utf16le');
  const t1 = texte(out1);
  check('manifeste : service imbriqué GpsDockInit$Barre841Service déclaré',
    t1.includes('fr.gtline.accueil2008.GpsDockInit$Barre841Service')
    && !t1.includes('fr.gtline.accueil2008.Barre841Service'));
  check('manifeste : label barre du haut', t1.includes('barre du haut'));
  check('manifeste : CanReader intact', t1.includes('fr.gtline.accueil2008.CanReader'));
  check('manifeste : WRITE_SECURE_SETTINGS déclarée', t1.includes('android.permission.WRITE_SECURE_SETTINGS'));
  check('manifeste : BIND_ACCESSIBILITY_SERVICE présent', t1.includes('android.permission.BIND_ACCESSIBILITY_SERVICE'));
  check('manifeste : idempotent (même taille au 2e passage)',
    fs.statSync(out1).size === fs.statSync(out2).size);
  /* Structure (run #84 : aapt rejetait le manifeste parce que le clone
     du service était inséré après </application></manifest>) : le
     service barre doit être DANS <application>, la permission
     WRITE_SECURE_SETTINGS dans <manifest> avant <application>, et
     aucun élément après la fermeture de la racine. */
  const structure = (f) => {
    const b = fs.readFileSync(f);
    const u16 = (o) => b.readUInt16LE(o); const u32 = (o) => b.readUInt32LE(o);
    const hs = u16(10), sz = u32(12), cnt = u32(16), sstart = u32(28);
    const offs = []; for (let i = 0; i < cnt; i++) offs.push(u32(8 + hs + i * 4));
    const str = (i) => { const p = 8 + sstart + offs[i]; const n = u16(p);
      return b.toString('utf16le', p + 2, p + 2 + n * 2); };
    const pile = []; let svcDansApp = false, permAvantApp = false,
      apresRacine = false, racineFermee = false, appVue = false;
    for (let p = 8 + sz; p + 8 <= b.length;) {
      const ct = u16(p), csz = u32(p + 4); if (csz <= 0) break;
      if (ct === 0x0102) {
        const name = str(u32(p + 20));
        const astart = u16(p + 24), asize = u16(p + 26), acount = u16(p + 28);
        let attrName = '';
        for (let k = 0; k < acount; k++) {
          const a = p + 16 + astart + k * asize;
          if (str(u32(a + 4)) === 'name' && u32(a + 8) !== 0xffffffff) attrName = str(u32(a + 8));
        }
        if (racineFermee) apresRacine = true;
        if (name === 'application') appVue = true;
        if (name === 'service' && attrName.endsWith('GpsDockInit$Barre841Service')
            && pile.includes('application')) svcDansApp = true;
        if (name === 'uses-permission'
            && attrName === 'android.permission.WRITE_SECURE_SETTINGS'
            && pile[pile.length - 1] === 'manifest' && !appVue) permAvantApp = true;
        pile.push(name);
      } else if (ct === 0x0103) {
        const name = str(u32(p + 20));
        if (pile.pop() !== name) return { ok: false };
        if (name === 'manifest') racineFermee = true;
      }
      p += csz;
    }
    return { ok: pile.length === 0 && racineFermee && !apresRacine, svcDansApp, permAvantApp };
  };
  const st = structure(out1);
  check('manifeste : service barre DANS <application> (pas après la racine)',
    st.ok && st.svcDansApp);
  check('manifeste : WRITE_SECURE_SETTINGS avant <application>',
    st.ok && st.permAvantApp);
} catch (e) {
  check('manifeste axml.py exécutable (' + e.message + ')', false);
}

if (fails) { console.error(fails + ' échec(s) v841'); process.exit(1); }
console.log('v841 OK');
