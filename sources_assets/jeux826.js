/* 8.26 : Jeux : qui est connecté, et le téléphone du passager qui pilote l'écran des jeux.
   – Dès qu'un passager scanne le QR et touche « Jouer », son prénom s'affiche (« 📱 Léa a rejoint les jeux ») et il
     apparaît dans le bandeau « Connectés » de l'onglet Jeux.
   – Onglet « 🖥 Écran » sur le téléphone : la voiture lui envoie les boutons de l'écran des jeux ; le passager touche
     un bouton sur son téléphone, la voiture fait comme si on avait touché l'écran. Le conducteur n'a rien à toucher.
   – En roulant, les jeux qui se jouent au doigt restent « À l'arrêt seulement » (comme avant) : le téléphone peut alors
     changer de jeu, mais pas jouer en douce à un jeu en pause. Les jeux autorisés en roulant marchent normalement. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('joueurs826', 'Passagers aux commandes des jeux', 'Le prénom des passagers qui se connectent s’affiche, et le passager peut piloter l’écran des jeux depuis son téléphone.', '8.26');
 const on = () => !window.Try750 || Try750.on('joueurs826');
 const e = s => esc(s);
 const clean = n => String(n || '').replace(/[<>]/g, '').trim().slice(0, 20) || 'Passager';
 const rolling = () => safe(() => moving(), false);
 const R = { at: 0, by: '', tids: new Set(), last: '', lastAt: 0, timer: 0 };
 // Les actions que le téléphone a le droit de « toucher » : seulement les jeux, jamais l'effacement des scores.
 const OK = /^((gsub|j820|q800|p800|gp|gc|gx785|gm785|m800):|gb:(show|d|p|start|stop|next)$)/;   // gb: = blind test ici, mais aussi le cadre Waze : seulement les boutons du blind test
 const NO = /clear|reset|suppr|del|raz|wipe/i;
 const allowed = a => typeof a === 'string' && a.length < 80 && OK.test(a) && !NO.test(a);
 const nav = a => /^(gsub:|j820:go:)/.test(a);

 // ---------- Joueurs connectés ----------
 const players = () => store.get('joueurs826', {}) || {};
 function seen(name) {
  const P = players(), o = P[name] || {}, now = Date.now(), fresh = !o.last || now - o.last > 6 * 3600000;
  o.last = now; if (!o.first || fresh) o.first = now; P[name] = o;
  const keep = Object.entries(P).sort((a, b) => b[1].last - a[1].last).slice(0, 30); store.set('joueurs826', Object.fromEntries(keep));
  if (fresh && on()) { toast('📱 ' + name + ' a rejoint les jeux'); if (typeof tab !== 'undefined' && tab === 'games') safe(() => render()); }
 }
 const online = () => Object.entries(players()).filter(([, o]) => Date.now() - o.last < 30 * 60000).sort((a, b) => a[1].first - b[1].first).map(([n]) => n);

 // ---------- Ce que le téléphone voit : l'écran des jeux en boutons ----------
 const remoteOn = () => on() && Date.now() - R.at < 20 * 60000;
 function snapshot() {
  const scr = document.getElementById('screen');
  if (typeof tab === 'undefined' || tab !== 'games' || !scr) return { type: 'screen826', off: 1, title: 'L’autoradio n’est pas sur les jeux', btns: [] };
  const J = safe(() => Jeux820.J, {}) || {}, G = safe(() => Jeux820.GAMES.find(x => x.id === J.g), null);
  const btns = [], seenA = new Set();
  scr.querySelectorAll('[data-act]').forEach(b => {
   const a = b.getAttribute('data-act'); if (!allowed(a) || seenA.has(a) || btns.length >= 48) return; seenA.add(a);
   const t = String(b.textContent || b.getAttribute('title') || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40) || '•';
   const st = b.getAttribute('style') || '', bg = (st.match(/background:\s*(#[0-9a-f]{3,8})/i) || [])[1] || '';
   btns.push([a, t, bg]);
  });
  const box = scr.querySelector('.scroll') || scr; let txt = '';
  safe(() => { const c = box.cloneNode(true); c.querySelectorAll('button,svg,script,style').forEach(x => x.remove()); c.querySelectorAll('div,b,span,p').forEach(x => x.append(' \n')); txt = String(c.textContent || '').split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x && (!G || x !== G.ic + ' ' + G.n)).join('\n').replace(/\n{2,}/g, '\n').slice(0, 500); });
  const paused = !!(G && !G.moveOk && rolling());
  return { type: 'screen826', title: G ? G.ic + ' ' + G.n : '🎮 Jeux', txt, btns, paused: paused ? 1 : 0, rolling: rolling() ? 1 : 0, by: R.by };
 }
 function publish(force) {
  if (!remoteOn() || typeof window.CarPost805 !== 'function') return;
  const s = snapshot(), k = JSON.stringify([s.title, s.txt, s.btns, s.paused, s.off]);
  if (!force && k === R.last) return;
  const wait = 1500 - (Date.now() - R.lastAt);
  if (wait > 0 && !force) { clearTimeout(R.timer); R.timer = setTimeout(() => publish(), wait + 20); return; }
  R.last = k; R.lastAt = Date.now(); window.CarPost805(s);
 }
 function tap(a, name) {
  if (!allowed(a)) return;
  if (typeof tab === 'undefined' || tab !== 'games') { tab = 'games'; safe(() => render()); }
  const J = safe(() => Jeux820.J, {}) || {}, G = safe(() => Jeux820.GAMES.find(x => x.id === J.g), null);
  if (rolling() && G && !G.moveOk && !nav(a)) { toast('⏸ ' + G.n + ' : à l’arrêt seulement'); publish(true); return; }
  safe(() => act(a));
  if (on()) safe(() => { const el = document.getElementById('by826'); if (el) el.textContent = '📱 ' + name; });
  setTimeout(() => publish(), 120);
 }

 // L'accueil revient seul après 60 s sans toucher l'écran : un appui du téléphone compte comme un appui à l'écran.
 const awake = () => safe(() => { lastTouch = Date.now(); });
 // ---------- Messages des téléphones ----------
 function hook() {
  if (!window.Jeux800Phone) return;
  const m0 = Jeux800Phone.onMessage;
  Jeux800Phone.onMessage = function (d, name) {
   const n = clean(name);
   safe(() => {
    if (!d || d.from === 'car') return;
    seen(n);
    if (!on()) return;
    if (d.open826 || d.tap826 || d.show826) { R.at = Date.now(); R.by = n; if (d.tap826 || d.show826) { R.act = Date.now(); awake(); } }
    if (d.show826 && typeof tab !== 'undefined' && tab !== 'games') { tab = 'games'; render(); }
    if (d.open826 || d.show826) publish(true);
    if (d.tap826) { const id = String(d.tid || ''); if (id && R.tids.has(id)) return; if (id) { R.tids.add(id); if (R.tids.size > 200) R.tids = new Set([...R.tids].slice(-100)); } tap(String(d.tap826), n); }
   });
   if (d && (d.open826 || d.tap826 || d.show826) && !d.cmd && !d.found) return;   // rien d'autre à faire pour ces messages
   return m0.apply(this, arguments);
  };
 }
 hook();

 // ---------- Bandeau « Connectés » dans l'onglet Jeux ----------
 const pg0 = window.pageGames;
 window.pageGames = function (p) {
  let h = pg0.apply(this, arguments);
  if (!on() || typeof h !== 'string') return h;
  const L = online(); if (!L.length) return h;
  const band = `<div id="band826" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:14px;background:${p.acc}1f;font-size:16px"><b>📱 Connectés :</b>${L.map(n => `<span style="padding:4px 10px;border-radius:12px;background:${p.card2};font-weight:700">${e(n)}</span>`).join('')}${remoteOn() ? `<span style="margin-left:auto;color:${p.mut};font-size:14px">🖥 Écran piloté depuis le téléphone · <span id="by826">📱 ${e(R.by)}</span></span>` : ''}</div>`;
  const i = h.indexOf('<div class="scroll"');
  return i >= 0 ? h.slice(0, i) + band + h.slice(i) : band + h;
 };
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); if (remoteOn()) setTimeout(() => publish(), 60); return o; };
 // Quand on quitte les jeux, le téléphone le sait.
 setInterval(() => { if (!remoteOn()) return; if (typeof tab !== 'undefined' && tab === 'games' && Date.now() - (R.act || 0) < 5 * 60000) awake(); publish(); }, 5000);
 window.Joueurs826 = { R, seen, online, players, snapshot, publish, tap, allowed };
})();
