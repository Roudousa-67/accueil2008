/* 8.06 : nouveau style « Pro Graphite » pour toute l'appli.
   Noir graphite, contours fins, ombres douces, rouge Peugeot gardé pour les actions et l'essentiel,
   onglet actif en pilule claire. Appliqué une fois à tous les profils ; l'ancien style reste récupérable
   dans Réglages › Apparence. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const ID = '20';
 const PRO = { id: ID, name: 'Pro Graphite', layout: 'classic', bg: '#0D0E11', card: '#16171B', card2: '#202127', txt: '#F4F4F6', mut: '#8D8E97', acc: '#E0312B',
  wbg: '#16171B', wacc: '#9DB8DE', mbg: '#16171B', mtxt: '#B9BAC2', art: '#5A1E18', map: '#15171B', ok: ['#163020', '#8FD9A8'], bad: ['#3A1614', '#F7B4AE'], warn: '#F0B060', r: 20, font: 'Inter', dock: 'color' };
 if (typeof THEMES !== 'undefined' && !THEMES.some(t => t.id === ID)) THEMES.push(PRO);
 const TOKENS = { pro: true, border: '#FFFFFF0F', line: '#FFFFFF12', shadow: '0 1px 0 #FFFFFF0A inset, 0 14px 34px #00000066', tabOn: '#F4F4F6', tabOnTxt: '#0D0E11' };
 const BG = 'radial-gradient(130% 100% at 15% -10%, #1D1F26 0%, #111216 45%, #0B0C0F 100%)';
 const isPro = p => p && p.tid === ID;
 const p0 = window.palette;
 window.palette = function () {
  const p = p0.apply(this, arguments);
  if (!isPro(p)) return p;
  Object.assign(p, TOKENS);
  const c = safe(() => custom(profIdx(), ID), {});
  if (!c.bgType) { p.bgCss = BG; p.ontxt = '#F4F4F6'; p.onmut = '#A2A3AC'; }
  return p;
 };
 // Une seule fois : tous les profils passent au nouveau style, l'ancien est gardé.
 if (!store.get('design806', false)) {
  const m = Object.assign({}, store.get('profileThemes', {})), before = {};
  for (let i = 0; i < 3; i++) { before[i] = m[i] || '01'; m[i] = ID; }
  store.set('themeBefore806', before); store.set('profileThemes', m); store.set('design806', true);
 }
 // Finitions globales (seulement en Pro Graphite).
 const css = document.createElement('style');
 css.textContent = `
 body.pro806 #screen{-webkit-font-smoothing:antialiased;font-feature-settings:'tnum' 1;letter-spacing:-.006em}
 body.pro806 [data-act]{transition:transform .09s ease,opacity .09s ease}
 body.pro806 [data-act]:active{opacity:.85;transform:scale(.97)}
 body.pro806 .scroll::-webkit-scrollbar-thumb{background:#FFFFFF1F}
 body.pro806 input:not([type=checkbox]):not([type=range]):not([type=color]){border-color:#FFFFFF1A!important;outline:none}
 body.pro806 input:focus{box-shadow:0 0 0 3px #E0312B40}
 body.pro806 .ov{background:#0B0C0Ff7}
 body.pro806 .dock730{background:#16171B!important;box-shadow:inset 0 0 0 1px #FFFFFF12,0 14px 34px #00000066}
 body.pro806 .gpsbox{border:1px solid #FFFFFF14!important}
 `;
 document.head.appendChild(css);
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); safe(() => document.body.classList.toggle('pro806', isPro(safe(() => curP, null) || palette()))); return o; };
 // Réglages › Apparence : retour à l'ancien style.
 const back = () => { const b = store.get('themeBefore806', null); if (!b) return; const m = Object.assign({}, store.get('profileThemes', {})); m[profIdx()] = b[profIdx()] || '01'; store.set('profileThemes', m); render(); toast('Ancien style remis pour ce profil.'); };
 const pro = () => { const m = Object.assign({}, store.get('profileThemes', {})); m[profIdx()] = ID; store.set('profileThemes', m); render(); toast('Style Pro Graphite.'); };
 const a0 = window.act;
 window.act = function (a) { if (a === 'design806:back') { back(); return; } if (a === 'design806:pro') { pro(); return; } return a0.apply(this, arguments); };
 safe(() => {
  const c = SETCATS.find(x => x[0] === 'Accueil et affichage'), i = c ? c[1].findIndex(s => s[0] === 'Apparence') : -1; if (i < 0) return;
  const f0 = c[1][i][1];
  c[1][i] = [c[1][i][0], p => setRow(p, 'Style de l’appli', isPro(p) ? 'Pro Graphite (nouveau design 8.06).' : 'Ton ancien style. Le nouveau design « Pro Graphite » est disponible.', isPro(p) ? (store.get('themeBefore806', null) ? chipBtn(p, 'design806:back', 'Revenir à mon ancien style') : '') : chipBtn(p, 'design806:pro', 'Passer en Pro Graphite', true)) + f0(p)];
 });
 window.Design806 = { ID, PRO, TOKENS, isPro };
 setTimeout(() => safe(render), 0);
})();
