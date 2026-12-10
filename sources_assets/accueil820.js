/* 8.20 : nouveaux widgets de l'accueil (à ajouter en mode édition de l'accueil).
   181 jours fériés et ponts (calcul local, Alsace-Moselle compris) · 185 neige en station (Open-Meteo) ·
   186 image du jour (Wikipédia / Wikimedia Commons) · 188 score de ton équipe (TheSportsDB) · 396 prochain train (API SNCF, clé gratuite).
   Les widgets se remplissent en place (pas de re-rendu de l'accueil, donc Waze ne bouge pas). */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => esc(s);
 const pad2 = n => String(n).padStart(2, '0');
 const box = (p, act, inner) => `<button ${act ? `data-act="${act}"` : ''} style="background:${p.card};border-radius:${p.r || 16}px;${p.shadow ? 'box-shadow:' + p.shadow + ';' : ''}min-width:0;min-height:0;padding:10px 14px;display:flex;flex-direction:column;gap:4px;text-align:left;width:100%;height:100%;color:${p.txt};overflow:hidden">${inner}</button>`;
 const fill = (k, html) => document.querySelectorAll(`#screen [data-w820="${k}"]`).forEach(el => { el.innerHTML = html; });
 const day = () => new Date().toISOString().slice(0, 10);

 // ======================= 181. Jours fériés et ponts =======================
 function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e0 = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e0 + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
 const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
 const alsace = () => { const m = store.get('alsace820', 'auto'); if (m !== 'auto') return !!m; const dp = String(safe(() => geo47.dept, '') || ''); return !dp || /^(57|67|68)$/.test(dp) || /Moselle|Rhin|Alsace/i.test(dp); };
 function holidays(y, als) {
  const E = easter(y), L = [[new Date(y, 0, 1), 'Jour de l’an'], [add(E, 1), 'Lundi de Pâques'], [new Date(y, 4, 1), 'Fête du Travail'], [new Date(y, 4, 8), 'Victoire 1945'], [add(E, 39), 'Ascension'], [add(E, 50), 'Lundi de Pentecôte'], [new Date(y, 6, 14), 'Fête nationale'], [new Date(y, 7, 15), 'Assomption'], [new Date(y, 10, 1), 'Toussaint'], [new Date(y, 10, 11), 'Armistice 1918'], [new Date(y, 11, 25), 'Noël']];
  if (als) L.push([add(E, -2), 'Vendredi saint (Alsace-Moselle)'], [new Date(y, 11, 26), 'Saint-Étienne (Alsace-Moselle)']);
  return L.sort((a, b) => a[0] - b[0]).map(([d, n]) => { const w = d.getDay(); return { d, n, pont: w === 2 ? 'pont le lundi' : w === 4 ? 'pont le vendredi' : '', we: w === 0 || w === 6 }; });
 }
 function nextHolidays(n) { const t0 = new Date(), t = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), als = alsace(); return holidays(t.getFullYear(), als).concat(holidays(t.getFullYear() + 1, als)).filter(h => h.d >= t).slice(0, n); }
 const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
 const inDays = d => { const t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((d - t) / 86400000); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' j'; };
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.feries820 = { n: 'Jours fériés et ponts', r: (p, w, h) => {
  const L = nextHolidays(h >= 2 ? 4 : h >= 1.5 ? 2 : 1);
  return box(p, '', `<b style="font-size:15px;color:${p.mut}">🎉 Prochain jour férié</b>${L.map((x, i) => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span style="font-size:${i ? 15 : 19}px;font-weight:${i ? 600 : 800};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.n)}</span><span style="font-size:13.5px;color:${p.mut};white-space:nowrap">${JOURS[x.d.getDay()]} ${x.d.getDate()}/${pad2(x.d.getMonth() + 1)} · ${inDays(x.d)}</span></div>${x.pont ? `<div style="font-size:13px;color:#5BC07A">🌉 ${x.pont}</div>` : x.we ? `<div style="font-size:13px;color:${p.mut}">tombe un week-end</div>` : ''}`).join('')}`);
 } };

 // ======================= 185. Neige en station =======================
 const RESORTS = [['markstein', 'Le Markstein', 47.926, 7.032], ['bresse', 'La Bresse-Hohneck', 48.03, 6.97], ['gerardmer', 'Gérardmer', 48.06, 6.87], ['champdufeu', 'Champ du Feu', 48.40, 7.27], ['schlucht', 'Col de la Schlucht', 48.06, 7.02], ['ballon', 'Ballon d’Alsace', 47.82, 6.84], ['feldberg', 'Feldberg (Forêt-Noire)', 47.86, 8.00], ['chamonix', 'Chamonix', 45.92, 6.87], ['valthorens', 'Val Thorens', 45.30, 6.58], ['lesgets', 'Les Gets', 46.16, 6.67], ['alpedhuez', 'Alpe d’Huez', 45.09, 6.07], ['metabief', 'Métabief', 46.77, 6.35]];
 const NS = { at: 0, busy: false, data: null, err: '' };
 const myResorts = () => (store.get('neige820', ['markstein', 'bresse', 'champdufeu']) || []).map(k => RESORTS.find(r => r[0] === k)).filter(Boolean);
 async function snowLoad(force) {
  const R = myResorts(); if (!R.length || NS.busy || (!force && NS.data && Date.now() - NS.at < 3 * 3600000)) return; NS.busy = true;
  try {
   const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${R.map(r => r[2]).join(',')}&longitude=${R.map(r => r[3]).join(',')}&current=snow_depth,temperature_2m&daily=snowfall_sum&forecast_days=3&timezone=Europe%2FParis`, 20000);
   const A = Array.isArray(j) ? j : [j];
   NS.data = R.map((r, i) => { const o = A[i] || {}; return { k: r[0], n: r[1], depth: o.current && o.current.snow_depth != null ? Math.round(o.current.snow_depth * 100) : null, t: o.current ? o.current.temperature_2m : null, fall: o.daily && o.daily.snowfall_sum ? o.daily.snowfall_sum.reduce((s, v) => s + (+v || 0), 0) : 0 }; });
   NS.at = Date.now(); NS.err = ''; store.set('neigeData820', { at: NS.at, d: NS.data });
  } catch (err) { NS.err = 'Neige indisponible (4G ?)'; }
  NS.busy = false; paintSnow();
 }
 const snowHtml = p => { const D = NS.data || (store.get('neigeData820', {}) || {}).d; if (!D) return `<span style="color:${p.mut}">${NS.err || 'Chargement…'}</span>`; return D.map(x => `<div style="display:flex;justify-content:space-between;gap:8px"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.n)}</span><span style="white-space:nowrap"><b>${x.depth == null ? '—' : x.depth + ' cm'}</b>${x.fall >= 0.5 ? ` · <span style="color:#7cc4ff">+${Math.round(x.fall)} cm en 3 j</span>` : ''}</span></div>`).join(''); };
 const paintSnow = () => { const p = curP || palette(); fill('neige', snowHtml(p)); };
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.neige820 = { n: 'Neige en station', r: p => { setTimeout(() => snowLoad(false), 50); return box(p, 'ac820:neige', `<b style="font-size:15px;color:${p.mut}">❄️ Neige en station</b><div data-w820="neige" style="font-size:15.5px;display:flex;flex-direction:column;gap:3px">${snowHtml(p)}</div><div style="font-size:11.5px;color:${p.mut};margin-top:auto">Modèle Open-Meteo, pas le bulletin des pistes.</div>`); } };

 // ======================= 186. Image du jour =======================
 const IM = { busy: false };
 async function imgLoad() {
  const c = store.get('potd820', null); if ((c && c.day === day()) || IM.busy) return; IM.busy = true;
  try {
   const d = new Date(), j = await getJSON(`https://fr.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`, 20000), im = j && j.image;
   if (im && im.thumbnail) store.set('potd820', { day: day(), src: im.thumbnail.source, title: String(im.title || '').replace(/^Fichier:|^File:/, '').replace(/\.[a-z]+$/i, ''), txt: String((im.description && im.description.text) || '').replace(/<[^>]+>/g, '').slice(0, 300), by: String((im.artist && im.artist.text) || '').replace(/<[^>]+>/g, '').slice(0, 80) });
  } catch (err) { /* hors ligne */ }
  IM.busy = false; const p = curP || palette(); fill('potd', imgHtml(p, true));
 }
 function imgHtml(p, big) {
  const c = store.get('potd820', null); if (!c) return `<div style="padding:12px;color:${p.mut}">Image du jour : chargement…</div>`;
  return `<div style="position:absolute;inset:0;background:#000 url('${e(c.src)}') center/cover no-repeat"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:8px 12px;background:linear-gradient(transparent,#000c);color:#fff"><b style="font-size:14px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📷 ${e(c.txt || c.title)}</b>${big ? `<span style="font-size:11.5px;opacity:.8">${e(c.by)} · Wikimedia Commons</span>` : ''}</div>`;
 }
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.image820 = { n: 'Image du jour', r: (p, w, h) => { setTimeout(imgLoad, 50); return `<button data-act="ac820:potd" style="position:relative;background:${p.card};border-radius:${p.r || 16}px;min-width:0;min-height:0;width:100%;height:100%;overflow:hidden;padding:0"><div data-w820="potd" style="position:absolute;inset:0">${imgHtml(p, h >= 1.5)}</div></button>`; } };
 function potdFull() {
  const c = store.get('potd820', null); if (!c) return; const o0 = document.getElementById('potd820'); if (o0) { o0.remove(); return; }
  const o = document.createElement('div'); o.id = 'potd820'; o.setAttribute('data-act', 'ac820:potd'); o.style.cssText = 'position:absolute;inset:0;z-index:80;background:#000;display:flex;flex-direction:column';
  o.innerHTML = `<div style="flex:1;background:url('${e(c.src.replace(/\/\d+px-/, '/1280px-'))}') center/contain no-repeat"></div><div style="color:#fff;padding:12px 18px;font-size:16px">${e(c.txt)}<div style="font-size:13px;opacity:.7">${e(c.by)} · Wikimedia Commons · touche pour fermer</div></div>`;
  (document.getElementById('screen') || document.body).appendChild(o);
 }

 // ======================= 188. Score de ton équipe (TheSportsDB) =======================
 const SP = { busy: false, err: '' };
 const tsdb = path => getJSON('https://www.thesportsdb.com/api/v1/json/' + (store.get('tsdbKey820', '3') || '3') + '/' + path, 15000);
 async function teamLoad(force) {
  const T = store.get('team820', null); if (!T || SP.busy) return; const c = store.get('teamData820', null); if (!force && c && Date.now() - c.at < 2 * 3600000) return; SP.busy = true;
  try {
   const [a, b] = await Promise.all([tsdb('eventslast.php?id=' + T.id).catch(() => null), tsdb('eventsnext.php?id=' + T.id).catch(() => null)]);
   const last = ((a && (a.results || a.events)) || [])[0] || null, next = ((b && b.events) || [])[0] || null;
   store.set('teamData820', { at: Date.now(), last: last && { h: last.strHomeTeam, a: last.strAwayTeam, hs: last.intHomeScore, as: last.intAwayScore, d: last.dateEvent, l: last.strLeague }, next: next && { h: next.strHomeTeam, a: next.strAwayTeam, d: next.dateEvent, t: next.strTime, l: next.strLeague } }); SP.err = '';
  } catch (err) { SP.err = 'Résultats indisponibles (4G ?)'; }
  SP.busy = false; fill('team', teamHtml(curP || palette()));
 }
 function teamHtml(p) {
  const T = store.get('team820', null); if (!T) return `<span style="color:${p.mut}">Choisis ton équipe : touche ici.</span>`;
  const c = store.get('teamData820', null); if (!c) return `<span style="color:${p.mut}">${SP.err || 'Chargement…'}</span>`;
  const L = c.last, N = c.next, dd = s => s ? s.split('-').reverse().slice(0, 2).join('/') : '';
  const hm = t => { if (!t) return ''; const d = new Date(N.d + 'T' + t.slice(0, 8) + 'Z'); return isNaN(d) ? '' : ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
  return (L ? `<div style="font-size:17px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(L.h)} <span style="color:${p.acc}">${e(L.hs ?? '?')} – ${e(L.as ?? '?')}</span> ${e(L.a)}</div><div style="font-size:12.5px;color:${p.mut}">${dd(L.d)} · ${e(L.l || '')}</div>` : '')
   + (N ? `<div style="font-size:14.5px;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Prochain : <b>${e(N.h)} – ${e(N.a)}</b></div><div style="font-size:12.5px;color:${p.mut}">${dd(N.d)}${hm(N.t)}</div>` : '');
 }
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.equipe820 = { n: 'Score de ton équipe', r: p => { setTimeout(() => teamLoad(false), 50); const T = store.get('team820', null); return box(p, 'ac820:team', `<b style="font-size:15px;color:${p.mut}">⚽ ${T ? e(T.n) : 'Ton équipe'}</b><div data-w820="team" style="display:flex;flex-direction:column;gap:2px">${teamHtml(p)}</div>`); } };
 const TS = { q: '', res: null, busy: false };
 async function teamSearch(q) { TS.q = q; TS.busy = true; drawTeamPick(); try { const j = await tsdb('searchteams.php?t=' + encodeURIComponent(q)); TS.res = (j && j.teams || []).slice(0, 12).map(t => ({ id: t.idTeam, n: t.strTeam, l: t.strLeague, c: t.strCountry, b: t.strBadge || t.strTeamBadge })); } catch (err) { TS.res = []; toast('Recherche impossible (4G ?).'); } TS.busy = false; drawTeamPick(); }
 const QUICK = ['Strasbourg', 'Paris SG', 'Marseille', 'Lyon', 'Metz', 'Lens', 'Lille', 'Nancy', 'France'];
 function drawTeamPick() {
  let o = document.getElementById('team820'); if (!o) { o = document.createElement('div'); o.id = 'team820'; o.style.cssText = 'position:absolute;inset:0;z-index:80;background:#05080bf5;color:#fff;display:flex;flex-direction:column;gap:12px;padding:22px'; (document.getElementById('screen') || document.body).appendChild(o); }
  o.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:24px">⚽ Choisir ton équipe</b><button data-act="ac820:teamx" style="height:52px;padding:0 20px;border-radius:14px;background:#ffffff1a;color:#fff;font-size:17px;font-weight:700">✕ Fermer</button></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${QUICK.map(q => `<button data-act="ac820:ts:${e(q)}" style="height:50px;padding:0 16px;border-radius:12px;background:${TS.q === q ? '#e0312b' : '#ffffff1a'};color:#fff;font-size:16px;font-weight:700">${e(q)}</button>`).join('')}</div>
   <div style="flex:1;overflow:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-content:start">${TS.busy ? 'Recherche…' : (TS.res || []).map((t, i) => `<button data-act="ac820:tpick:${i}" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:#ffffff12;color:#fff;text-align:left">${t.b ? `<img src="${e(t.b)}/tiny" onerror="this.src='${e(t.b)}'" style="width:44px;height:44px;object-fit:contain" alt="">` : '⚽'}<span style="min-width:0"><b style="display:block">${e(t.n)}</b><span style="font-size:13px;opacity:.7">${e(t.l || '')} · ${e(t.c || '')}</span></span></button>`).join('') || (TS.res ? 'Aucune équipe trouvée.' : '')}</div>
   <div style="font-size:12.5px;opacity:.65">Résultats : TheSportsDB (clé gratuite publique). Les petits championnats peuvent avoir du retard.</div>`;
 }

 // ======================= 396. Prochain train =======================
 if (typeof GBLOCKS !== 'undefined') GBLOCKS.train820 = { n: 'Prochain train', r: p => {
  const O = window.Outils820, TR = O && O.TR, st = store.get('gare820', null);
  if (O && st && store.get('sncfKey820', '')) setTimeout(() => safe(() => O.trainsLoad(false)), 50);
  const L = TR && TR.deps ? TR.deps.slice(0, 3) : [];
  return box(p, 'asub818:trains', `<b style="font-size:15px;color:${p.mut}">🚆 ${st ? e(st.name || st.n || 'Ma gare') : 'Prochain train'}</b>${!st || !store.get('sncfKey820', '') ? `<span style="color:${p.mut};font-size:14.5px">Choisis ta gare et ta clé SNCF dans Outils › Trains.</span>` : L.length ? L.map((d, i) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:${i ? 14.5 : 17}px"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(d.to)}</span><b style="${d.late ? 'color:#F0A030' : ''}">${e(d.at)}${d.late ? ` <s style="opacity:.6;font-weight:400">${e(d.base)}</s>` : ''}</b></div>`).join('') : `<span style="color:${p.mut}">${TR && TR.err ? e(TR.err) : 'Chargement…'}</span>`}`);
 } };
 setInterval(() => safe(() => { if (typeof tab !== 'undefined' && tab === 'home' && document.querySelector('#screen [data-act="asub818:trains"]') && window.Outils820) Outils820.trainsLoad(false).then(() => { if (!safe(() => moving(), false)) safe(() => render()); }); }), 90000);

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('ac820:')) return act0.apply(this, arguments);
  const [, op, ...r] = a.split(':'), x = r.join(':');
  if (op === 'neige') { snowLoad(true); toast('Neige : mise à jour…'); return; }
  if (op === 'potd') { potdFull(); return; }
  if (op === 'team') { TS.res = null; drawTeamPick(); return; }
  if (op === 'teamx') { const o = document.getElementById('team820'); if (o) o.remove(); return; }
  if (op === 'ts') { teamSearch(x); return; }
  if (op === 'tpick') { const t = (TS.res || [])[+x]; if (!t) return; store.set('team820', { id: t.id, n: t.n }); store.set('teamData820', null); const o = document.getElementById('team820'); if (o) o.remove(); teamLoad(true); safe(() => render()); return; }
  return act0.apply(this, arguments);
 };
 window.Accueil820 = { easter, holidays, nextHolidays, RESORTS, snowLoad, NS, imgLoad, teamLoad, teamHtml, alsace };
})();
