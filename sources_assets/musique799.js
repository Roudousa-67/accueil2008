/* 7.99 : au démarrage, la dernière musique reprend toute seule.
   Pendant l'écoute, on retient l'appli (Spotify, YouTube Music…) et le titre. Au démarrage de l'appli (contact mis),
   si rien ne joue : touche « lecture » envoyée à Android ; si toujours rien au bout de 5 s, l'appli de musique est
   ouverte, la lecture relancée, puis retour sur l'accueil. Une seule tentative par démarrage, réglable. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const SELF = 'fr.gtline.accueil2008';
 const on = () => store.get('musique799', true) !== false;
 const playing = () => safe(() => !!(media && media.playing), false);
 const M = { tried: false, step: '' };
 const bridge = () => (typeof A !== 'undefined' && A) ? A : null;   // A : constante de app.js (pas sur window)
 // Retenir la dernière musique écoutée
 const om0 = window.onMedia;
 window.onMedia = function (m, access) {
  const r = om0 ? om0.apply(this, arguments) : undefined;
  safe(() => { if (m && m.playing && m.pkg && m.pkg !== SELF) store.set('lastMusic799', { pkg: String(m.pkg), title: String(m.title || ''), artist: String(m.artist || ''), at: Date.now() }); });
  return r;
 };
 function resume() {
  if (M.tried || !on() || (!bridge() && !window.Display743Native)) return; M.tried = true;
  const last = store.get('lastMusic799', null);
  if (!last || !last.pkg || Date.now() - (last.at || 0) > 14 * 864e5) { M.step = 'aucune musique récente'; return; }
  if (playing()) { M.step = 'déjà en lecture'; return; }
  M.step = 'touche lecture'; safe(() => bridge().media('play'));
  setTimeout(() => {
   if (playing()) { M.step = 'reprise par la touche lecture'; return; }
   M.step = 'ouverture de ' + last.pkg;
   if (!safe(() => launch745(last.pkg), false)) { M.step = 'appli introuvable'; return; }
   setTimeout(() => { safe(() => bridge().media('play')); setTimeout(() => { safe(() => launch745(SELF)); M.step = playing() ? 'reprise après ouverture' : 'ouverte, lecture non confirmée'; }, 1500); }, 3500);
  }, 5000);
 }
 setTimeout(resume, 6000);   // l'appli et Android ont le temps de démarrer
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'mus799:toggle') { store.set('musique799', !on()); render(); return; }
  if (a === 'mus799:test') { M.tried = false; resume(); toast('Essai : reprise de la dernière musique…'); return; }
  return act0.apply(this, arguments);
 };
 // Réglage dans Widgets › Multimédia (Mon accueil)
 const c = SETCATS.find(x => x[0] === 'Widgets'), i = c ? c[1].findIndex(s => s[0] === 'Multimédia') : -1;
 if (i >= 0) { const f0 = c[1][i][1]; c[1][i] = [c[1][i][0], p => { const l = store.get('lastMusic799', null); return safe(() => f0(p), '') + setRow(p, 'Reprendre la musique au démarrage', l && l.pkg ? `Dernière écoute : ${esc(l.title || 'titre inconnu')} · ${esc(safe(() => (allApps().find(x => x.p === l.pkg) || {}).l, '') || l.pkg)}` : 'Aucune musique retenue pour l’instant : elle sera retenue à la prochaine écoute.', togBtn(p, 'mus799:toggle', on()) + chipBtn(p, 'mus799:test', 'Essayer')); }]; }
 window.Musique799 = { M, resume };
})();
