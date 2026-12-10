/* 8.25 : onglet TV › ajout d'une liste IPTV, deux aides pour taper l'adresse du serveur.
   1) Un clavier de l'appli avec les touches qui manquent sur le clavier du poste : / . : http:// .com :8080 …
      (le clavier Android reste disponible : bouton « Clavier Android »).
   2) Un QR : le téléphone ouvre une page, on y tape (ou colle) serveur, identifiant et mot de passe, et tout arrive
      dans le formulaire de l'autoradio. Les infos sont chiffrées sur le téléphone avec une clé qui n'existe que dans
      le QR (jamais envoyée sur Internet) ; la boîte aux lettres (ntfy.sh) ne voit que du texte illisible. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => esc(s);
 const FIELDS = { tvn822: 'Nom de la liste', tvs822: 'Adresse du serveur', tvu822: 'Identifiant', tvp822: 'Mot de passe', tvm822: 'Lien de la liste', tve822: 'Guide des programmes', tvq822: 'Recherche' };
 const appKb = () => store.get('kb825', 'app') !== 'android';
 const K = { id: '', caps: false, sym: false, el: null };
 // ======================= Clavier =======================
 const SHORT = ['http://', 'https://', '.', '/', ':', '.com', '.net', ':8080', ':80', '@', '-', '_'];
 const ROWS = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'], ['w', 'x', 'c', 'v', 'b', 'n', '?', '&', '=', '%']];
 const SYM = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], ['!', '#', '$', '+', '*', '(', ')', '[', ']', '~'], [';', ',', '\'', '"', '<', '>', '{', '}', '|', '\\'], ['é', 'è', 'à', 'ç', 'ù', 'â', 'ê', 'ô', '€', '^']];
 const kb = () => { let o = document.getElementById('kb825'); if (o) return o; o = document.createElement('div'); o.id = 'kb825'; (document.getElementById('stage') || document.body).appendChild(o); return o; };
 const field = () => document.getElementById(K.id);
 function key(t, k, w, x) { return `<button data-kb825="${e(k)}" style="flex:${w || 1};min-width:0;height:52px;border-radius:10px;background:#2a3038;color:#fff;font:600 21px Inter,system-ui,sans-serif;box-shadow:0 2px 0 #0008;${x || ''}">${t}</button>`; }
 function paintKb() {
  const o = kb(), el = field(); if (!K.id || !el) { o.style.display = 'none'; return; }
  const pw = el.type === 'password', v = String(el.value || ''), shown = pw ? '•'.repeat(v.length) : v;
  const R = K.sym ? SYM : ROWS, up = t => K.caps && !K.sym ? t.toUpperCase() : t;
  o.style.cssText = 'position:absolute;left:0;right:0;bottom:0;z-index:2500;background:#14181df5;border-top:2px solid #ffffff22;padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;box-shadow:0 -10px 30px #000a';
  o.innerHTML = `<div style="display:flex;align-items:center;gap:10px;color:#fff;font:15px Inter,system-ui,sans-serif"><b style="flex:none;color:#9fb0c0">${e(FIELDS[K.id] || '')} :</b><span style="flex:1;min-width:0;background:#000;border-radius:8px;padding:8px 12px;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl;text-align:left"><bdi>${e(shown) || '<span style="opacity:.4">vide</span>'}</bdi></span>${key('✓ OK', 'ok', 'none', 'width:110px;background:#2E9E5B')}</div>
   <div style="display:flex;gap:5px">${SHORT.map(s => key(e(s), 'txt:' + s, s.length > 3 ? 1.5 : 1, 'font-size:17px;background:#34506a')).join('')}</div>
   ${R.map((r, i) => `<div style="display:flex;gap:5px">${i === 3 ? key(K.sym ? '' : '⇧', 'caps', 1.4, K.caps ? 'background:#e0312b' : '') : ''}${r.map(t => key(e(up(t)), 'txt:' + up(t))).join('')}${i === 3 ? key('⌫', 'bs', 1.4) : ''}</div>`).join('')}
   <div style="display:flex;gap:5px">${key(K.sym ? 'abc' : '#+=', 'sym', 1.3, 'font-size:17px')}${key('◀', 'left', 1)}${key('espace', 'txt: ', 4, 'font-size:16px')}${key('▶', 'right', 1)}${key('Tout effacer', 'clear', 1.8, 'font-size:15px')}${key('Clavier Android', 'android', 2, 'font-size:15px;background:#3a3f47')}</div>`;
 }
 function insert(t) {
  const el = field(); if (!el) return;
  const s = el.selectionStart != null ? el.selectionStart : el.value.length, en = el.selectionEnd != null ? el.selectionEnd : s;
  if (t === '\b') { if (s === en && s > 0) el.setRangeText('', s - 1, s, 'end'); else el.setRangeText('', s, en, 'end'); }
  else el.setRangeText(t, s, en, 'end');
  el.dispatchEvent(new Event('input', { bubbles: true })); paintKb();
 }
 function open(id) { if (!FIELDS[id] || !appKb()) return; K.id = id; const el = field(); if (el) safe(() => el.scrollIntoView({ block: 'center' })); paintKb(); }
 function close() { K.id = ''; paintKb(); const el = document.activeElement; if (el && FIELDS[el.id]) safe(() => el.blur()); }
 document.addEventListener('pointerdown', ev => {
  const b = ev.target.closest && ev.target.closest('[data-kb825]'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
  const k = b.dataset.kb825, el = field(); if (el && document.activeElement !== el) safe(() => el.focus({ preventScroll: true }));
  if (k.startsWith('txt:')) insert(k.slice(4));
  else if (k === 'bs') insert('\b');
  else if (k === 'caps') { K.caps = !K.caps; paintKb(); }
  else if (k === 'sym') { K.sym = !K.sym; paintKb(); }
  else if (k === 'clear') { if (el) { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); } paintKb(); }
  else if (k === 'left' || k === 'right') { if (el && el.selectionStart != null) { const p = Math.max(0, Math.min(el.value.length, el.selectionStart + (k === 'left' ? -1 : 1))); safe(() => el.setSelectionRange(p, p)); } }
  else if (k === 'android') { store.set('kb825', 'android'); const id = K.id; close(); safe(() => render()); setTimeout(() => { const f = document.getElementById(id); if (f) { f.removeAttribute('inputmode'); f.focus(); } }, 60); toast('Clavier Android. Pour revenir au clavier de l’appli : bouton ⌨ dans le formulaire.'); }
  else if (k === 'ok') { const id = K.id; close(); if (id === 'tvq822') act('tv822:find'); }
 }, true);
 document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('[data-kb825]')) { ev.preventDefault(); ev.stopPropagation(); } }, true);
 document.addEventListener('focusin', ev => { const id = ev.target && ev.target.id; if (FIELDS[id] && appKb()) open(id); });
 document.addEventListener('input', ev => { if (ev.target && ev.target.id === K.id) paintKb(); });
 // Après chaque affichage : pas de clavier Android sur ces champs (sauf choix contraire), le clavier suit son champ.
 const r0 = window.render;
 window.render = function () {
  const r = r0.apply(this, arguments);
  safe(() => {
   Object.keys(FIELDS).forEach(id => { const el = document.getElementById(id); if (el) { if (appKb()) el.setAttribute('inputmode', 'none'); el.setAttribute('autocapitalize', 'off'); el.setAttribute('spellcheck', 'false'); } });
   if (K.id && !field()) K.id = '';
   paintKb();
   addTools();
  });
  return r;
 };
 // ======================= Boutons dans le formulaire =======================
 function addTools() {
  const host = document.getElementById('tvform822'); if (!host || document.getElementById('kbtools825')) return;
  const p = curP || palette();
  const d = document.createElement('div'); d.id = 'kbtools825';
  d.style.cssText = `display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px;border-radius:12px;background:${p.acc}1f;box-shadow:inset 0 0 0 1px ${p.acc}66`;
  d.innerHTML = `<span style="font-size:26px">📱</span><span style="flex:1;min-width:220px;font-size:14.5px;line-height:1.35"><b style="font-size:16px">Plus simple : remplis depuis ton téléphone.</b><br>Scanne le QR, tape ou colle tes infos sur le téléphone : elles arrivent ici.</span>${chipBtn(p, 'kb825:qr', '📱 Remplir avec mon téléphone', true, 'height:48px;font-size:15px')}${chipBtn(p, 'kb825:mode', appKb() ? '⌨ Clavier : appli' : '⌨ Clavier : Android', false, 'height:48px')}`;
  const first = host.children[1]; host.insertBefore(d, first || null);
 }
 // ======================= QR : remplir depuis le téléphone =======================
 const PAGE = () => String(store.get('iptvPage825', 'https://roudousa-67.github.io/accueil2008/iptv.html'));
 const Q = { topic: '', key: null, raw: '', since: 0, until: 0, timer: null, busy: false, got: false, err: '' };
 const b64u = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
 const unb64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
 const rnd = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
 async function qrStart() {
  qrStop(); Q.err = ''; Q.got = false;
  if (!window.crypto || !crypto.subtle || !crypto.getRandomValues) { Q.err = 'Le navigateur du poste ne sait pas chiffrer : utilise le clavier de l’appli.'; qrPaint(); return; }
  const raw = rnd(32); Q.raw = b64u(raw); Q.topic = 'a08tv-' + Array.from(rnd(12), b => b.toString(16).padStart(2, '0')).join('');
  Q.key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  Q.since = Math.floor(Date.now() / 1000) - 5; Q.until = Date.now() + 15 * 60000;
  Q.timer = setInterval(qrPoll, 3000); qrPaint();
 }
 function qrStop() { if (Q.timer) clearInterval(Q.timer); Q.timer = null; Q.key = null; const o = document.getElementById('kbqr825'); if (o) o.remove(); }
 const qrUrl = () => PAGE() + '#t=' + Q.topic + '&k=' + Q.raw;
 function qrPaint() {
  let o = document.getElementById('kbqr825'); if (!o) { o = document.createElement('div'); o.id = 'kbqr825'; (document.getElementById('stage') || document.body).appendChild(o); }
  o.style.cssText = 'position:absolute;inset:0;z-index:2600;background:#05080bf2;display:flex;align-items:center;justify-content:center;gap:34px;color:#fff;padding:24px;font-family:Inter,system-ui,sans-serif';
  const svg = Q.err ? '' : safe(() => { const q = qrcode(0, 'L'); q.addData(qrUrl()); q.make(); return q.createSvgTag({ cellSize: 5, margin: 0 }); }, '');
  o.innerHTML = Q.err ? `<div style="max-width:620px;text-align:center;font-size:19px">${e(Q.err)}<div style="margin-top:16px"><button data-act="kb825:qrx" style="height:52px;padding:0 22px;border-radius:12px;background:#e0312b;color:#fff;font-size:17px;font-weight:700">Fermer</button></div></div>`
   : `<div style="background:#fff;padding:16px;border-radius:16px">${svg}</div><div style="max-width:520px;display:flex;flex-direction:column;gap:12px;font-size:17px;line-height:1.45"><b style="font-size:26px">📱 Remplir avec ton téléphone</b><span>1. Ouvre l’<b>appareil photo</b> du téléphone et vise le QR.</span><span>2. Touche le lien : une page s’ouvre. Tape ou <b>colle</b> l’adresse du serveur, l’identifiant et le mot de passe (ou le lien M3U).</span><span>3. Touche <b>« Envoyer à l’autoradio »</b> : les infos arrivent ici en quelques secondes.</span><span id="kbqrst825" style="color:#9fe0b0;font-weight:700">⏳ En attente du téléphone… (QR valable 15 min, 4G des deux côtés)</span><span style="font-size:13px;color:#9aa8b4">Les infos sont chiffrées sur le téléphone avec une clé contenue seulement dans ce QR. Elles passent par une boîte aux lettres sur Internet (ntfy.sh) qui ne peut pas les lire.</span><div><button data-act="kb825:qrx" style="height:52px;padding:0 22px;border-radius:12px;background:#3a3f47;color:#fff;font-size:17px;font-weight:700">Fermer</button></div></div>`;
 }
 async function decrypt(s) {
  const j = JSON.parse(s); if (!j || j.v !== 1) throw new Error('format');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, Q.key, unb64(j.ct));
  return JSON.parse(new TextDecoder().decode(pt));
 }
 function fill(d) {
  const T = window.Tv822; if (!T) return;
  const type = d.type === 'm3u' ? 'm3u' : 'xtream', f = Object.assign({}, T.V.form || {}, { type });
  ['name', 'srv', 'user', 'pass', 'm3u', 'epg'].forEach(k => { if (typeof d[k] === 'string' && d[k].trim()) f[k] = d[k].trim().slice(0, 600); });
  if (type === 'xtream' && f.srv && !/^https?:\/\//i.test(f.srv)) f.srv = 'http://' + f.srv;
  T.V.form = f; T.V.sec = 'lists'; if (typeof tab !== 'undefined') tab = 'tv'; safe(() => render());
 }
 async function qrPoll() {
  if (!Q.key || Q.busy) return; if (Date.now() > Q.until) { const el = document.getElementById('kbqrst825'); if (el) el.textContent = 'QR expiré : ferme et recommence.'; clearInterval(Q.timer); Q.timer = null; return; }
  Q.busy = true;
  try {
   const r = await http('https://ntfy.sh/' + Q.topic + '/json?poll=1&since=' + Q.since);
   if (r && r.ok) for (const line of String(r.b).split('\n')) {
    let m = null; try { m = JSON.parse(line); } catch (err) { continue; }
    if (!m || m.event !== 'message' || !m.message) continue;
    try { const d = await decrypt(m.message); qrStop(); fill(d); Q.got = true; toast('📱 Reçu du téléphone : vérifie puis touche « Enregistrer ».'); return; } catch (err) { /* message illisible : ignoré */ }
   }
  } catch (err) { /* 4G coupée : on réessaie */ }
  finally { Q.busy = false; }
 }
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'kb825:qr') { safe(() => { const T = window.Tv822, keepIds = { tvn822: 'name', tvs822: 'srv', tvu822: 'user', tvp822: 'pass', tvm822: 'm3u', tve822: 'epg' }; if (T && T.V.form) Object.entries(keepIds).forEach(([id, k]) => { const el = document.getElementById(id); if (el) T.V.form[k] = String(el.value || '').trim(); }); }); close(); qrStart(); return; }
  if (a === 'kb825:qrx') { qrStop(); return; }
  if (a === 'kb825:mode') { store.set('kb825', appKb() ? 'android' : 'app'); close(); safe(() => { const T = window.Tv822, keepIds = { tvn822: 'name', tvs822: 'srv', tvu822: 'user', tvp822: 'pass', tvm822: 'm3u', tve822: 'epg' }; if (T && T.V.form) Object.entries(keepIds).forEach(([id, k]) => { const el = document.getElementById(id); if (el) T.V.form[k] = String(el.value || '').trim(); }); }); render(); toast(appKb() ? '⌨ Clavier de l’appli (avec / . : http://)' : '⌨ Clavier Android'); return; }
  if (typeof a === 'string' && (a.startsWith('tab:') || a === 'tv822:fsave' || a === 'tv822:fx' || a.startsWith('tv822:sec:'))) close();
  return act0.apply(this, arguments);
 };
 window.TvKb825 = { K, Q, open, close, insert, qrStart, qrStop, qrUrl, decrypt, fill, paintKb };
})();
