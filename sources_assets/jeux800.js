/* 8.00 : onglet Jeux : « Quiz des panneaux » et « Pendu du voyage » ; musique proposée par les passagers.
   Données dans jeux800-data.js (partagées avec docs/jeux.html, la page des passagers). Comme les autres jeux à
   toucher, ils sont en pause pour le conducteur en roulant. La musique proposée arrive par la même boîte aux
   lettres que les scores des passagers (games761.js appelle Jeux800Phone.onMessage) ; toi seul la lances. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const J = window.Jeux800; if (!J || !window.Games751) return;
 const S = { sub: 'home', quiz: null, pendu: null };
 const card2 = p => p.card2 || '#ffffff18';
 const tile = (p, k, icon, t, sub) => `<button data-act="gsub:${k}" style="background:${card2(p)};border-radius:16px;padding:20px;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:150px;color:${p.txt}"><span style="font-size:38px">${icon}</span><b style="font-size:20px">${t}</b><span style="font-size:14px;color:${p.mut}">${sub}</span></button>`;
 const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
 const rolling = () => safe(() => moving(), false);   // moving() : constante globale de app.js (driving() est privée à games761)
 // ---------- Quiz des panneaux ----------
 function newQuiz() { S.quiz = { ids: shuffle(J.SIGNS.map(s => s[0])).slice(0, 10), i: 0, score: 0, pick: null, opts: null }; }
 function quiz(p) {
  if (!S.quiz) newQuiz(); const q = S.quiz, best = store.get('quiz800best', 0);
  if (q.i >= q.ids.length) { if (q.score > best) store.set('quiz800best', q.score); return `<div style="text-align:center;padding:30px"><div style="font-size:54px">${q.score >= 8 ? '🏆' : q.score >= 5 ? '👍' : '📘'}</div><div style="font-size:28px;font-weight:800;margin:8px 0">${q.score} / ${q.ids.length}</div><div style="color:${p.mut};margin-bottom:16px">${q.score > best ? 'Nouveau record !' : 'Record : ' + Math.max(best, q.score) + ' / 10'}</div>${chipBtn(p, 'q800:new', 'Rejouer', true)}</div>`; }
  const s = J.SIGNS.find(x => x[0] === q.ids[q.i]); if (!q.opts) q.opts = shuffle([s[2], ...s[3]]);
  const done = q.pick != null;
  const opt = (t, k) => { const good = t === s[2], bg = !done ? card2(p) : good ? '#2f9e44' : k === q.pick ? '#c62828' : card2(p); return `<button data-act="q800:pick:${k}" style="text-align:left;background:${bg};color:${done && (good || k === q.pick) ? '#fff' : p.txt};border-radius:14px;padding:14px 16px;font-size:16px;font-weight:600">${'ABCD'[k]} · ${esc(t)}${done && good ? ' ✓' : ''}</button>`; };
  return `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><b style="font-size:24px">Quiz des panneaux</b><span style="color:${p.mut}">Question ${q.i + 1} / ${q.ids.length} · Score ${q.score}${best ? ' · Record ' + best : ''}</span></div>
   <div style="display:grid;grid-template-columns:220px 1fr;gap:20px;align-items:start"><div style="display:flex;justify-content:center;padding:8px">${J.sign(s[0], 190)}</div>
   <div style="display:flex;flex-direction:column;gap:9px"><div style="font-size:20px;font-weight:800">Que signifie ce panneau ?</div>${q.opts.map(opt).join('')}
   ${done ? `<div style="background:${card2(p)};border-radius:12px;padding:10px 12px;font-size:14px">💡 ${esc(s[4])}</div><div>${chipBtn(p, 'q800:next', q.i + 1 < q.ids.length ? 'Question suivante' : 'Voir le score', true)}</div>` : ''}</div></div>`;
 }
 // ---------- Pendu du voyage ----------
 function here() { const c = safe(() => trkPlace(), '') || safe(() => city, ''); const w = J.plain(String(c).split(/[·,(]/)[0].trim()); return /^[A-Z' -]{3,24}$/.test(w) ? w : ''; }
 function newPendu(theme) {
  const themes = Object.keys(J.WORDS), th = theme && (J.WORDS[theme] || theme === 'Près d’ici') ? theme : themes[0];
  let list = th === 'Près d’ici' ? [here(), ...J.WORDS['Alsace et alentours']].filter(Boolean) : J.WORDS[th];
  const last = S.pendu && S.pendu.word; let w = list[Math.floor(Math.random() * list.length)]; if (w === last && list.length > 1) w = list.find(x => x !== last);
  S.pendu = { theme: th, word: w, tried: [], errors: 0 };
 }
 function pendu(p) {
  if (!S.pendu) newPendu(); const P = S.pendu, w = J.plain(P.word), letters = [...new Set(w.replace(/[^A-Z]/g, ''))];
  const won = letters.every(l => P.tried.includes(l)), lost = P.errors >= J.MAX, wins = store.get('pendu800wins', 0);
  const slot = c => /[A-Z]/.test(c) ? `<div style="width:38px;height:52px;border-bottom:4px solid ${p.txt};display:flex;align-items:flex-end;justify-content:center;font-size:32px;font-weight:800;color:${lost && !P.tried.includes(c) ? '#ff6b6b' : p.txt}">${P.tried.includes(c) || lost ? c : ''}</div>` : `<div style="width:${c === ' ' ? 22 : 16}px;font-size:30px;font-weight:800;text-align:center">${c === ' ' ? '' : esc(c)}</div>`;
  const key = l => { const t = P.tried.includes(l), ok = t && w.includes(l); return `<button data-act="p800:l:${l}" style="width:44px;height:46px;border-radius:10px;font-size:18px;font-weight:700;background:${ok ? '#2f9e44' : t ? '#c6282888' : card2(p)};color:${t ? '#fff' : p.txt};opacity:${t ? '.7' : '1'}">${l}</button>`; };
  const themes = ['Près d’ici', ...Object.keys(J.WORDS)];
  return `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:6px"><b style="font-size:24px">Pendu du voyage</b><span style="color:${p.mut}">${wins} mot${wins > 1 ? 's' : ''} trouvé${wins > 1 ? 's' : ''}</span></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">${themes.map(t => chipBtn(p, 'p800:theme:' + t, t, P.theme === t)).join('')}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0 14px">${J.BREAK.map((b, k) => `<span style="font-size:13px;padding:5px 9px;border-radius:9px;background:${k < P.errors ? '#c62828' : card2(p)};color:${k < P.errors ? '#fff' : p.mut}">${b}</span>`).join('')}<span style="font-size:14px;color:${p.mut}">${P.errors} / ${J.MAX} : la voiture tombe en panne pièce par pièce</span></div>
   <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin:10px 0 18px">${[...w].map(slot).join('')}</div>
   ${won || lost ? `<div style="text-align:center;font-size:22px;font-weight:800;margin-bottom:10px">${won ? '🎉 Bravo, trouvé !' : '🚨 En panne ! C’était ' + esc(P.word)}</div><div style="text-align:center">${chipBtn(p, 'p800:new', 'Nouveau mot', true)}</div>` : `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:720px;margin:auto">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(key).join('')}</div>`}`;
 }
 // ---------- Musique proposée par les passagers ----------
 const queue = () => store.get('musq800', []);
 window.Jeux800Phone = {
  onMessage(d, name) {
   if (!d || typeof d.song !== 'string') return;
   const song = d.song.replace(/[<>]/g, '').trim().slice(0, 80); if (!song) return;
   const q = queue().filter(x => !(x.song.toLowerCase() === song.toLowerCase() && x.name === name));
   q.unshift({ name, song, at: Date.now() }); store.set('musq800', q.slice(0, 15));
   safe(() => toast('🎵 ' + name + ' propose : ' + song)); if (typeof tab !== 'undefined' && tab === 'games') safe(() => render());
  }
 };
 function playUrl(song) {
  const last = safe(() => store.get('lastMusic799', {}).pkg, '') || '', apps = safe(() => allApps().map(a => a.p), []);
  const yt = /youtube/.test(last) || (!apps.includes('com.spotify.music') && apps.includes('com.google.android.apps.youtube.music'));
  return yt ? 'https://music.youtube.com/search?q=' + encodeURIComponent(song) : 'spotify:search:' + encodeURIComponent(song);
 }
 function musicSection(p) {
  const q = queue();
  return `<div data-musq800 style="background:${card2(p)};border-radius:16px;padding:14px 16px;margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-size:18px">🎵 Musique des passagers</b><span style="font-size:13px;color:${p.mut}">Sur leur téléphone : onglet « Musique ». Toi seul lances.</span></div>
   ${q.length ? q.map((x, i) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid ${p.light ? '#0000001a' : '#ffffff1a'}"><div style="width:34px;height:34px;border-radius:50%;background:${p.acc};color:${p.onAcc};display:flex;align-items:center;justify-content:center;font-weight:800">${esc(x.name.charAt(0).toUpperCase())}</div><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.song)}</div><div style="font-size:12px;color:${p.mut}">proposé par ${esc(x.name)}</div></div>${chipBtn(p, 'm800:play:' + i, '▶ Jouer', true)}${chipBtn(p, 'm800:del:' + i, '✕')}</div>`).join('') : `<div style="color:${p.mut};font-size:14px;padding-top:8px">Aucune proposition pour l’instant.</div>`}</div>`;
 }
 // ---------- Branchements dans l'onglet Jeux ----------
 const subs0 = Games751.subs;
 Games751.subs = function () { const l = subs0.apply(this, arguments).map(x => S.sub === 'quiz800' || S.sub === 'pendu800' ? [x[0], x[1], false] : x); const i = l.findIndex(x => x[0] === 'gsub:phone'); const add = [['gsub:quiz800', 'Panneaux', S.sub === 'quiz800'], ['gsub:pendu800', 'Pendu', S.sub === 'pendu800']]; l.splice(i < 0 ? l.length : i, 0, ...add); return l; };
 const page0 = window.pageGames;
 window.pageGames = function (p) {
  if (S.sub !== 'quiz800' && S.sub !== 'pendu800') {
   let h = page0(p);
   if (S.sub === 'home') h = h.replace('<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">', m => m + tile(p, 'quiz800', '🚸', 'Quiz des panneaux', '34 panneaux du code de la route') + tile(p, 'pendu800', '🔤', 'Pendu du voyage', 'Mots des lieux traversés et thèmes'));
   return h;
  }
  const body = rolling() ? `<div style="text-align:center;padding:30px 20px"><div style="font-size:54px">⏸</div><div style="font-size:24px;font-weight:800;margin:8px 0">À l’arrêt seulement</div><div style="color:${p.mut}">Les passagers peuvent jouer sur leur téléphone (onglet « Sur les téléphones »).</div></div>` : S.sub === 'quiz800' ? quiz(p) : pendu(p);
  const subs = Games751.subs().map(([a, l, on]) => chipBtn(p, a, l, on)).join('');
  return pageFrame(p, `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px">${subs}</div><div class="scroll" style="overflow:auto;padding:4px 2px;min-height:0">${body}</div>`);
 };
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); if (typeof tab !== 'undefined' && tab === 'games' && S.sub === 'phone') safe(() => { const sc = document.querySelector('#screen .scroll'); if (sc && !sc.querySelector('[data-musq800]')) sc.insertAdjacentHTML('beforeend', musicSection(curP || palette())); }); return o; };
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string') return act0.apply(this, arguments);
  if (a.startsWith('gsub:')) S.sub = a.slice(5);
  if (a === 'gsub:quiz800' || a === 'gsub:pendu800') { tab = 'games'; render(); return; }
  if (a.startsWith('q800:') || a.startsWith('p800:')) {
   if (rolling()) { toast('À l’arrêt, ou sur le téléphone des passagers.'); return; }
   const [k, op, v] = a.split(':');
   if (k === 'q800') { const q = S.quiz; if (op === 'new') newQuiz(); else if (op === 'pick' && q && q.pick == null) { q.pick = Number(v); const s = J.SIGNS.find(x => x[0] === q.ids[q.i]); if (q.opts[q.pick] === s[2]) q.score++; } else if (op === 'next' && q) { q.i++; q.pick = null; q.opts = null; } }
   else { const P = S.pendu; if (op === 'new') newPendu(P && P.theme); else if (op === 'theme') newPendu(a.slice(11)); else if (op === 'l' && P && !P.tried.includes(v) && P.errors < J.MAX) { const w = J.plain(P.word); P.tried.push(v); if (!w.includes(v)) P.errors++; else if ([...new Set(w.replace(/[^A-Z]/g, ''))].every(l => P.tried.includes(l))) store.set('pendu800wins', store.get('pendu800wins', 0) + 1); } }
   render(); return;
  }
  if (a.startsWith('m800:')) {
   const [, op, i] = a.split(':'), q = queue(), x = q[Number(i)]; if (!x) return;
   if (op === 'play') { const u = playUrl(x.song); if (typeof A !== 'undefined' && A && A.openUrl) safe(() => A.openUrl(u)); else toast('Aperçu : ' + u); }
   if (op === 'del' || op === 'play') { q.splice(Number(i), 1); store.set('musq800', q); }
   render(); return;
  }
  return act0.apply(this, arguments);
 };
 window.Jeux800Game = { S, newQuiz, newPendu, here, playUrl };
})();
