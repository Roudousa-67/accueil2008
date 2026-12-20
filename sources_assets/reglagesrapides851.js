/* 8.51 : réglages rapides personnalisables façon iPhone, glisser depuis tout en haut
   vers le bas (sans la barre système cachée par overscan).
   Ronds activer/désactiver rapides : Bluetooth, Wi-Fi, mode avion,
   données 4G, localisation, Ne pas déranger, rotation auto, veille
   écran (+ lampe seulement si le poste a un flash, dit par le natif),
   luminosité + volume en grands curseurs verticaux, redémarrage avec
   confirmation. Tout passe par le pont natif GpsDock.quick850*
   (APIs publiques, shell Shizuku/root en secours) ; si le poste
   refuse, le message le dit honnêtement, rien n'est simulé.
   Fermeture : glisser vers le haut, toucher dehors, ou Fermer.
   Zone de prise 16 px tout en haut : onglets et cadre Waze non
   gênés ; quand Waze natif recouvre la droite, glisser depuis la
   gauche de l'écran. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const natif = () => safe(() => window.GpsDock || null, null);
 const parse = (s, d) => safe(() => (typeof s === 'string' ? JSON.parse(s) : s), d);
 let etat = { luminosite: 70, volume: 50, bluetooth: null, wifi: null, avion: null,
  donnees: null, localisation: null, dnd: null, rotation: null,
  lampe: null, lampeDispo: false, natif: false, erreur: '' };
 let ouvert = false, confirmReboot = false, edition = false;
 const DEFAUT = ['bluetooth','wifi','avion','donnees','localisation','dnd','rotation','veille'];
 const profil = () => safe(() => localStorage.getItem('a08_profile') || '0', '0');
 const cle = () => 'a08_qr851_' + profil();
 let config = (() => { try { const c = JSON.parse(localStorage.getItem(cle()) || 'null');
   if (c && Array.isArray(c.ronds)) return { ronds: c.ronds.filter(k => DEFAUT.concat(['lampe','reglages','reboot']).includes(k)), taille: ['petit','normal','grand'].includes(c.taille) ? c.taille : 'normal', curseurs: c.curseurs !== false };
  } catch(e) {} return { ronds: DEFAUT.slice(), taille: 'normal', curseurs: true }; })();
 const sauver = () => safe(() => localStorage.setItem(cle(), JSON.stringify(config)));
 const recharger = () => { try { const c = JSON.parse(localStorage.getItem(cle()) || 'null');
   config = c && Array.isArray(c.ronds) ? { ronds: c.ronds, taille: c.taille || 'normal', curseurs: c.curseurs !== false }
     : { ronds: DEFAUT.slice(), taille: 'normal', curseurs: true }; } catch(e) {} };

 const css = document.createElement('style');
 css.id = 'qr850css';
 css.textContent = [
  '#qr850edge{position:fixed;left:0;right:0;top:0;height:16px;z-index:9400;touch-action:none;cursor:grab}',
  '#qr850edge:after{content:"";position:absolute;left:50%;top:4px;width:64px;height:5px;margin-left:-32px;border-radius:3px;background:rgba(255,255,255,.38);box-shadow:0 1px 4px rgba(0,0,0,.45)}',
  '#qr850{position:fixed;inset:0;z-index:9500;display:none;font-family:Inter,system-ui,sans-serif}',
  '#qr850.on{display:block}',
  '#qr850fond{position:absolute;inset:0;background:rgba(4,8,16,.18);opacity:0;transition:opacity .22s}',
  '#qr850.on #qr850fond{opacity:1}',
  '#qr850sheet{position:absolute;left:50%;top:0;width:min(1020px,97vw);transform:translate(-50%,-106%);transition:transform .26s cubic-bezier(.2,.9,.25,1);background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.07) 42%,rgba(120,170,255,.10));color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.45);border-top:0;border-radius:0 0 34px 34px;box-shadow:0 24px 60px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.65),inset 0 -1px 0 rgba(255,255,255,.28),inset 1px 0 0 rgba(255,255,255,.22),inset -1px 0 0 rgba(255,255,255,.22);padding:16px 28px 12px;backdrop-filter:blur(28px) saturate(185%) brightness(1.08);-webkit-backdrop-filter:blur(28px) saturate(185%) brightness(1.08)}',
  '#qr850.on #qr850sheet{transform:translate(-50%,0)}',
  '.qr850titre{display:flex;align-items:center;justify-content:space-between;gap:16px}',
  '.qr850titre b{font-size:24px;letter-spacing:.2px}',
  '.qr850fermer{min-width:112px;height:46px;border-radius:23px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:700 17px Inter,system-ui,sans-serif}',
  '.qr850corps{display:flex;gap:26px;margin-top:14px}',
  '.qr850ronds{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:16px 8px;align-content:start}',
  '.qr850rond{background:none;border:0;color:#fff;font-family:Inter,system-ui,sans-serif;padding:0;display:flex;flex-direction:column;align-items:center;gap:7px;cursor:pointer}',
  '.qr850rond .cercle{width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,rgba(255,255,255,.30),rgba(255,255,255,.10));border:1px solid rgba(255,255,255,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 22px rgba(0,0,0,.22);backdrop-filter:blur(10px) saturate(160%);-webkit-backdrop-filter:blur(10px) saturate(160%);color:rgba(255,255,255,.85);transition:background .18s,color .18s,transform .12s}',
  '.qr850rond:active .cercle{transform:scale(.93)}',
  '.qr850rond .cercle svg{width:40px;height:40px}',
  '.qr850rond .nom{font-size:16px;font-weight:750;line-height:1.1;text-align:center}',
  '.qr850rond .st{font-size:13px;color:rgba(255,255,255,.62);line-height:1}',
  '.qr850rond.actif .cercle{color:#fff}',
  '.qr850rond.actif .st{color:rgba(255,255,255,.9)}',
  '.qr850rond[data-qr="bluetooth"].actif .cercle{background:#0a84ff}',
  '.qr850rond[data-qr="wifi"].actif .cercle{background:#0a84ff}',
  '.qr850rond[data-qr="avion"].actif .cercle{background:#ff9f0a}',
  '.qr850rond[data-qr="donnees"].actif .cercle{background:#30d158}',
  '.qr850rond[data-qr="localisation"].actif .cercle{background:#bf5af2}',
  '.qr850rond[data-qr="dnd"].actif .cercle{background:#5e5ce6}',
  '.qr850rond[data-qr="rotation"].actif .cercle{background:#ff375f}',
  '.qr850rond[data-qr="lampe"].actif .cercle{background:#ffd60a;color:#3a3000}',
  '.qr850rond[data-qr="veille"] .cercle{background:rgba(94,92,230,.45);color:#fff}',
  '.qr850curseurs{display:flex;gap:18px}',
  '.qr850curseur{display:flex;flex-direction:column;align-items:center;gap:8px}',
  '.qr850curseur .pilule{position:relative;width:104px;height:252px;border-radius:52px;background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(255,255,255,.10));border:1px solid rgba(255,255,255,.36);box-shadow:inset 0 1px 0 rgba(255,255,255,.5);overflow:hidden;touch-action:none;cursor:pointer}',
  '.qr850curseur .remplissage{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:0 0 52px 52px}',
  '.qr850curseur .ic{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);line-height:0;color:#2b2f38;mix-blend-mode:normal}',
  '.qr850curseur .ic svg{width:34px;height:34px}',
  '.qr850curseur .nom{font-size:16px;font-weight:750}',
  '.qr850curseur .val{font-size:14px;color:rgba(255,255,255,.7)}',
  '.qr850bas{display:flex;gap:12px;margin-top:14px}',
  '.qr850btn{flex:1;height:54px;border-radius:27px;border:1px solid rgba(255,255,255,.38);background:linear-gradient(160deg,rgba(255,255,255,.24),rgba(255,255,255,.09));box-shadow:inset 0 1px 0 rgba(255,255,255,.5);backdrop-filter:blur(12px) saturate(160%);-webkit-backdrop-filter:blur(12px) saturate(160%);color:#fff;font:750 18px Inter,system-ui,sans-serif}',
  '.qr850btn .ic{display:inline-flex;vertical-align:-5px;margin-right:9px;line-height:0}',
  '.qr850btn .ic svg{width:24px;height:24px}',
  '.qr850btn.danger{background:linear-gradient(160deg,rgba(255,90,75,.82),rgba(180,35,24,.72));border-color:#ff6b5e}',
  '.qr850msg{min-height:21px;margin-top:8px;font-size:15px;color:#ffd60a;text-align:center}',
  '.qr850poignee{width:72px;height:6px;border-radius:3px;background:rgba(255,255,255,.4);margin:6px auto 0}',
  '.qr850rond{position:relative}',
  '.qr850editbar{display:none;gap:8px;flex-wrap:wrap;margin-top:12px}',
  '#qr850.edition .qr850editbar{display:flex}',
  '.qr850chip{border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.16);color:#fff;border-radius:999px;padding:9px 14px;font:700 15px Inter,system-ui,sans-serif}',
  '.qr850chip.sel{background:#0a84ff}',
  '.qr850moins{position:absolute;top:-7px;right:calc(50% - 52px);width:30px;height:30px;border-radius:50%;background:#ff453a;color:#fff;display:none;align-items:center;justify-content:center;font:800 20px Inter}',
  '#qr850.edition .qr850moins{display:flex}',
  '.qr850fleches{display:none;gap:6px}',
  '#qr850.edition .qr850fleches{display:flex}',
  '.qr850fleches span{width:38px;height:32px;border-radius:16px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:19px}',
  '#qr850.edition .qr850rond{animation:qrwig .28s ease-in-out infinite alternate}',
  '@keyframes qrwig{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}',
  '#qr850[data-taille=petit] .qr850rond .cercle{width:68px;height:68px}',
  '#qr850[data-taille=grand] .qr850rond .cercle{width:104px;height:104px}',
  '#qr850.sanscurseurs .qr850curseurs{display:none}'
 ].join('\n');
 (document.head || document.documentElement).appendChild(css);

 // Icônes SVG inline : aucun glyphe/emoji absent des polices du
 // poste ne doit s'afficher en carré vide.
 const svg = (corps) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + corps + '</svg>';
 const IC = {
  bluetooth: svg('<path d="M6.5 6.5 17.5 17.5 12 23V1l5.5 5.5L6.5 17.5"/>'),
  wifi: svg('<path d="M2.5 9a15 15 0 0 1 19 0"/><path d="M5.5 12.5a10.5 10.5 0 0 1 13 0"/><path d="M8.6 16a6 6 0 0 1 6.8 0"/><circle cx="12" cy="19.4" r="1.15" fill="currentColor" stroke="none"/>'),
  avion: svg('<path d="M22 16.5v-2l-8.5-5V3.2a1.7 1.7 0 0 0-3.4 0v6.3L1.6 14.5v2l8.5-2.6v5l-2.3 1.6v1.5l4-1 4 1v-1.5L13.5 19v-5z" fill="currentColor" stroke="none"/>'),
  donnees: svg('<path d="M4 20v-6M9.3 20V10M14.6 20V6M20 20V3" stroke-width="2.6"/>'),
  localisation: svg('<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.8"/>'),
  dnd: svg('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" fill="currentColor" stroke="none"/>'),
  rotation: svg('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4.5 8A8 8 0 0 1 12 4.2M19.5 16A8 8 0 0 1 12 19.8"/><path d="M12 1.8v4.4M12 17.8v4.4"/>'),
  lampe: svg('<path d="M9 2h6l1 5H8z"/><path d="M10 7v13a2 2 0 0 0 4 0V7"/><circle cx="12" cy="13" r="1.4" fill="currentColor" stroke="none"/>'),
  veille: svg('<path d="M12 3v8"/><path d="M6.3 6.5a8 8 0 1 0 11.4 0"/>'),
  soleil: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  volume: svg('<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15 9.5a4 4 0 0 1 0 5"/><path d="M17.5 7a7.5 7.5 0 0 1 0 10"/>'),
  reglages: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>'),
  reboot: svg('<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M21 3v5h-5"/>')
 };
 const RONDS = [
  ['bluetooth', 'Bluetooth'], ['wifi', 'Wi-Fi'], ['avion', 'Mode avion'],
  ['donnees', 'Données 4G'], ['localisation', 'Localisation'],
  ['dnd', 'Ne pas déranger'], ['rotation', 'Rotation auto'],
  ['lampe', 'Lampe'], ['veille', 'Veille écran'], ['reglages','Tous réglages'], ['reboot','Redémarrer']
 ];

 const edge = document.createElement('div');
 edge.id = 'qr850edge';
 edge.setAttribute('aria-label', 'Glisser vers le bas : réglages rapides');
 const root = document.createElement('div');
 root.id = 'qr850';
 root.innerHTML =
  '<div id="qr850fond"></div><div id="qr850sheet" role="dialog" aria-label="Réglages rapides">'
  +  '<div class="qr850titre"><b>Réglages rapides</b><span style="display:flex;gap:8px"><button class="qr850fermer" data-qr="modifier">Modifier</button><button class="qr850fermer" data-qr="fermer">Fermer</button></span></div><div class="qr850editbar" data-qr-editbar></div>'
  + '<div class="qr850corps"><div class="qr850ronds">'
  + ''
  + '</div><div class="qr850curseurs">'
  + [['luminosite', 'Luminosité', IC.soleil], ['volume', 'Volume', IC.volume]].map(([k, nom, ic]) =>
    '<div class="qr850curseur"><div class="pilule" data-qr-pilule="' + k + '" role="slider" aria-label="' + nom + '">'
    + '<div class="remplissage" data-qr-remp="' + k + '"></div><span class="ic">' + ic + '</span></div>'
    + '<span class="nom">' + nom + '</span><span class="val" data-qr-val="' + k + '"></span></div>').join('')
  + '</div></div>'
  + '<div class="qr850bas"><button class="qr850btn" data-qr="reglages"><span class="ic">' + IC.reglages + '</span>Tous les réglages</button>'
  + '<button class="qr850btn danger" data-qr="reboot"><span class="ic">' + IC.reboot + '</span>Redémarrer le poste</button></div>'
  + '<div class="qr850msg" data-qr-msg></div><div class="qr850poignee"></div></div>';

 function monter() {
  if (!document.body || document.getElementById('qr850')) return;
  document.body.appendChild(edge);
  document.body.appendChild(root);
  brancher();
 }
 const q = (s) => root.querySelector(s);

 function rendre() {
  root.classList.toggle('edition', edition);
  root.classList.toggle('sanscurseurs', !config.curseurs);
  root.dataset.taille = config.taille;
  const zone = q('.qr850ronds');
  if (zone) zone.innerHTML = config.ronds.map(k => { const nom = (RONDS.find(r => r[0] === k) || [k,k])[1];
   return '<button class="qr850rond" data-qr="' + k + '"><span class="qr850moins" data-qr-retirer="' + k + '">−</span><span class="cercle">' + IC[k] + '</span>'
    + '<span class="nom">' + nom + '</span><span class="st" data-qr-st="' + k + '">…</span>'
    + '<span class="qr850fleches"><span data-qr-gauche="' + k + '">‹</span><span data-qr-droite="' + k + '">›</span></span></button>'; }).join('')
    || '<div style="grid-column:1/-1;text-align:center;padding:30px">Aucun rond : Modifier pour en ajouter.</div>';
  const bar = q('[data-qr-editbar]');
  if (bar) bar.innerHTML = edition ? RONDS.filter(([k]) => !config.ronds.includes(k) && (k !== 'lampe' || etat.lampeDispo))
    .map(([k,nom]) => '<button class="qr850chip" data-qr-ajouter="' + k + '">+ ' + nom + '</button>').join('')
    + ['petit','normal','grand'].map(t => '<button class="qr850chip' + (config.taille===t?' sel':'') + '" data-qr-taille="' + t + '">Taille ' + t + '</button>').join('')
    + '<button class="qr850chip' + (config.curseurs?' sel':'') + '" data-qr-curseurs>Luminosité/Volume</button>'
    + '<button class="qr850chip" data-qr-reset>Réinitialiser</button><button class="qr850chip sel" data-qr-termine>Terminé</button>' : '';
  const mod = q('[data-qr="modifier"]'); if (mod) mod.textContent = edition ? 'Terminé' : 'Modifier';
  RONDS.forEach(([k]) => {
   const b = q('[data-qr="' + k + '"]'), st = q('[data-qr-st="' + k + '"]');
   if (!b || !st) return;
   if (k === 'lampe') b.style.display = etat.lampeDispo ? '' : 'none';
   if (k === 'veille') { st.textContent = 'Éteindre l’écran'; return; }
   const v = etat[k];
   b.classList.toggle('actif', v === true);
   st.textContent = v === true ? 'Activé' : v === false ? 'Coupé' : 'Inconnu';
  });
  ['luminosite', 'volume'].forEach((k) => {
   const r = q('[data-qr-remp="' + k + '"]'), v = q('[data-qr-val="' + k + '"]');
   if (r) r.style.height = Math.max(0, Math.min(100, etat[k])) + '%';
   if (v) v.textContent = Math.round(etat[k]) + ' %';
  });
  const msg = q('[data-qr-msg]');
  if (msg) msg.textContent = etat.erreur || (etat.natif ? '' : 'Aperçu : les réglages du poste répondent sur l’autoradio.');
  const rb = q('[data-qr="reboot"]');
  if (rb) rb.innerHTML = '<span class="ic">' + IC.reboot + '</span>' + (confirmReboot ? 'Confirmer le redémarrage ?' : 'Redémarrer le poste');
 }

 function rafraichir() {
  const g = natif();
  const e = g && g.quick850Etat ? parse(safe(() => g.quick850Etat(), null), null) : null;
  if (e) etat = Object.assign({}, etat, e, { natif: true, erreur: e.erreur || '' });
  rendre();
 }

 function ouvrir() { recharger(); ouvert = true; confirmReboot = false; root.classList.add('on'); rafraichir(); }
 function fermer() { edition = false; ouvert = false; confirmReboot = false; root.classList.remove('on'); }

 function appel(methode, arg, arg2) {
  const g = natif();
  if (!g || !g[methode]) { etat.erreur = 'Pont du poste absent : rien n’a été changé.'; rendre(); return null; }
  const r = parse(safe(() => (arg === undefined ? g[methode]()
   : arg2 === undefined ? g[methode](arg) : g[methode](arg, arg2)), null), null);
  if (r && r.erreur) etat.erreur = r.erreur; else if (r) etat.erreur = '';
  if (r) etat = Object.assign({}, etat, r);
  rendre();
  setTimeout(rafraichir, 900);
  return r;
 }

 function brancher() {
  // Glisser depuis tout en haut (16 px) vers le bas : ouvre.
  let y0 = null;
  edge.addEventListener('pointerdown', (e) => { y0 = e.clientY; safe(() => edge.setPointerCapture(e.pointerId)); });
  edge.addEventListener('pointermove', (e) => { if (y0 !== null && e.clientY - y0 > 42) { y0 = null; ouvrir(); } });
  edge.addEventListener('pointerup', () => { y0 = null; });
  edge.addEventListener('pointercancel', () => { y0 = null; });
  // Fermer : toucher dehors, ou glisser le panneau vers le haut.
  q('#qr850fond').addEventListener('click', fermer);
  const sheet = q('#qr850sheet');
  let sy = null;
  let appuiLong = null;
  sheet.addEventListener('pointerdown', (e) => { sy = e.clientY;
   if (e.target.closest('.qr850rond')) appuiLong = setTimeout(() => { edition = true; rendre(); }, 650); });
  ['pointerup','pointercancel','pointermove'].forEach(ev => sheet.addEventListener(ev, () => { if (appuiLong) clearTimeout(appuiLong); }));
  sheet.addEventListener('pointermove', (e) => {
   if (sy !== null && sy - e.clientY > 70 && !e.target.closest('[data-qr],[data-qr-pilule]')) { sy = null; fermer(); }
  });
  sheet.addEventListener('pointerup', () => { sy = null; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert) fermer(); });

  root.addEventListener('click', (e) => {
   const b = e.target.closest ? e.target.closest('[data-qr]') : null;
   if (!b) return;
   const aj = e.target.closest('[data-qr-ajouter]'), ret = e.target.closest('[data-qr-retirer]'),
    ga = e.target.closest('[data-qr-gauche]'), dr = e.target.closest('[data-qr-droite]'),
    ta = e.target.closest('[data-qr-taille]');
   if (aj) { config.ronds.push(aj.getAttribute('data-qr-ajouter')); sauver(); rendre(); return; }
   if (ret) { config.ronds = config.ronds.filter(x => x !== ret.getAttribute('data-qr-retirer')); sauver(); rendre(); return; }
   if (ga || dr) { const kk = (ga||dr).getAttribute(ga?'data-qr-gauche':'data-qr-droite'), i = config.ronds.indexOf(kk), j = i + (ga?-1:1);
    if (j >= 0 && j < config.ronds.length) { [config.ronds[i],config.ronds[j]] = [config.ronds[j],config.ronds[i]]; sauver(); } rendre(); return; }
   if (ta) { config.taille = ta.getAttribute('data-qr-taille'); sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-curseurs]')) { config.curseurs = !config.curseurs; sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-reset]')) { config = { ronds: DEFAUT.slice(), taille:'normal', curseurs:true }; sauver(); rendre(); return; }
   if (e.target.closest('[data-qr-termine]')) { edition = false; sauver(); rendre(); return; }
   const k = b.getAttribute('data-qr');
   if (edition && k !== 'modifier' && k !== 'fermer') return;
   if (k === 'modifier') { edition = !edition; sauver(); rendre(); }
   else if (k === 'fermer') fermer();
   else if (k === 'veille') {
    etat.erreur = 'Veille demandée… touche l’écran ou le bouton marche pour rallumer.';
    rendre(); appel('quick850Veille');
   } else if (k === 'reglages') {
    fermer();
    if (!safe(() => { if (typeof openSettings === 'function') { openSettings(); return true; } return false; }, false)) {
     appel('quick850Ouvrir', 'reglages');
    }
   } else if (k === 'reboot') {
    if (!confirmReboot) { confirmReboot = true; etat.erreur = 'Le poste va redémarrer : touche encore pour confirmer, ou Fermer pour annuler.'; rendre(); }
    else { confirmReboot = false; etat.erreur = 'Redémarrage demandé…'; rendre(); appel('quick850Redemarrer'); }
   } else {
    // Ronds bascule : état inconnu = ouvrir le réglage Android.
    if (etat[k] === null || etat[k] === undefined) appel('quick850Ouvrir', k);
    else appel('quick850Bascule', k, !etat[k]);
   }
  });

  // Curseurs verticaux façon iPhone : glisser dans la pilule.
  root.querySelectorAll('[data-qr-pilule]').forEach((p) => {
   const k = p.getAttribute('data-qr-pilule');
   let actif = false, dernier = -1;
   const regler = (e) => {
    const r = p.getBoundingClientRect();
    let v = Math.round((1 - (e.clientY - r.top) / r.height) * 100);
    v = Math.max(k === 'luminosite' ? 5 : 0, Math.min(100, v));
    if (v === dernier) return;
    dernier = v; etat[k] = v; rendre();
    appel(k === 'luminosite' ? 'quick850Luminosite' : 'quick850Volume', v);
   };
   p.addEventListener('pointerdown', (e) => { actif = true; safe(() => p.setPointerCapture(e.pointerId)); regler(e); });
   p.addEventListener('pointermove', (e) => { if (actif) regler(e); });
   p.addEventListener('pointerup', () => { actif = false; dernier = -1; });
   p.addEventListener('pointercancel', () => { actif = false; dernier = -1; });
  });
 }

 if (document.body) monter();
 else document.addEventListener('DOMContentLoaded', monter);
 window.ReglagesRapides851 = { open: ouvrir, close: fermer, toggle: () => (ouvert ? fermer() : ouvrir()), isOpen: () => ouvert, refresh: rafraichir };
})();
