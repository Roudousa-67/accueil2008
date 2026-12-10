/* 8.20 : nouvelles applis de l'onglet « Applis ».
   52 dossier de revente · 197 notice de la 2008 (PDF + recherche) · 198 liste de courses + rappel au supermarché ·
   248 garanties · 286 sorties du week-end · 405 webcams · 406 prochains trains · 408 test de débit 4G ·
   414 lecteur de documents · 424 suivi d'un vol · 425 notes synchronisées · 464 schéma de la voiture.
   « Autour de moi » (96, 97, 183, 278-293, 473-482) est dans applis818.js ; ses interrupteurs sont déclarés ici. */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.addApp) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const LIST = [
  ['revente820', 'Dossier de revente', 'Carnet, factures, kilométrage et fiche technique en un PDF, et un dossier complet avec les photos sur le téléphone.'],
  ['notice820', 'Notice de la 2008', 'Le PDF du manuel envoyé par QR, rangé et cherchable (« essuie-glace », « Stop & Start »).'],
  ['courses820', 'Liste de courses', 'Ta liste, écrite ici ou sur le téléphone, et un rappel quand tu passes près de ton supermarché.'],
  ['garanties820', 'Garanties', 'Fin de garantie de la voiture et des pièces, rappel dans la cloche 30 jours avant.'],
  ['sorties820', 'Sorties du week-end', 'Concerts, marchés, brocantes à 30 km (agenda public OpenAgenda).'],
  ['webcams820', 'Webcams en direct', 'Tes webcams de cols et de villes (lien d’image) et celles autour de toi (Windy, clé gratuite).'],
  ['trains820', 'Prochains trains', 'Les prochains départs de ta gare (API SNCF, clé gratuite).'],
  ['debit820', 'Test de débit 4G', 'La vitesse de la 4G de l’autoradio en 10 secondes (environ 10 Mo).'],
  ['docs820', 'Lecteur de documents', 'Les PDF envoyés du téléphone : notice, contrat, plan, liste.'],
  ['vol820', 'Suivi d’un vol', 'Où est l’avion que tu vas chercher, son altitude, sa vitesse et l’arrivée estimée.'],
  ['notes820', 'Notes synchronisées', 'Des notes écrites sur le téléphone qui arrivent sur l’autoradio, et l’inverse.'],
  ['schema820', 'Schéma de la voiture', 'Touche l’avant, une roue, le moteur : tout son historique d’entretien.'],
  ['aires820', 'Aires d’autoroute', 'Autour de moi : aires de services et de repos, avec WC, douches, jeux, restaurant.'],
  ['manger820', 'Manger à la prochaine sortie', 'Autour de moi : restaurants ouverts à moins de 3 km de la prochaine sortie.'],
  ['lieux820', 'Mes lieux : ouvert maintenant ?', 'Autour de moi : tes lieux favoris avec « ouvert » ou « fermé » et l’heure de fermeture.'],
  ['commerces820', 'Commerces ouverts', 'Autour de moi : boulangeries, pharmacies, supermarchés ouverts maintenant.'],
  ['piquenique820', 'Pique-nique', 'Autour de moi : aires et tables de pique-nique.'],
  ['jeuxenfants820', 'Aires de jeux', 'Autour de moi : aires de jeux pour enfants.'],
  ['eau820', 'Eau potable', 'Autour de moi : fontaines et points d’eau potable.'],
  ['dechets820', 'Déchetteries', 'Autour de moi : la déchetterie la plus proche, ouverte ou non.'],
  ['poste820', 'Poste et points relais', 'Autour de moi : bureaux de poste, relais et consignes.'],
  ['baignade820', 'Baignade', 'Autour de moi : lieux de baignade, et la qualité de l’eau sur le site du ministère.'],
  ['marches820', 'Marchés', 'Autour de moi : les marchés et leurs jours.'],
  ['piscines820', 'Piscines', 'Autour de moi : piscines et centres aquatiques avec horaires.'],
  ['ferme820', 'Vente à la ferme', 'Autour de moi : producteurs qui vendent à la ferme.'],
  ['pharma820', 'Pharmacies', 'Autour de moi : pharmacies avec leurs horaires.'],
  ['relais820', 'Parkings relais', 'Autour de moi : P+R pour finir en tram ou en bus.'],
  ['velos820', 'Vélos et trottinettes', 'Autour de moi : vélos et trottinettes en libre-service.'],
  ['tard820', 'Manger tard le soir', 'Autour de moi : restaurants ouverts à 22 h 30.']
 ];
 if (window.Try750) LIST.forEach(([id, l, d]) => Try750.register(id, l, d, '8.20'));
 const on = id => !window.Try750 || Try750.on(id);
 const e = s => esc(s);
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const card = (p, x) => `background:${p.card};border-radius:16px;padding:14px 16px;min-width:0;${x || ''}`;
 const inp = p => `height:48px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px;min-width:0`;
 const bigBtn = (p, a, t, main, x) => `<button data-act="${a}" style="min-height:52px;padding:0 18px;border-radius:14px;font-size:17px;font-weight:700;${main ? `background:${p.acc};color:${p.onAcc}` : `background:${p.card2};color:${p.txt}`};${x || ''}">${t}</button>`;
 const val = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
 const here = () => (typeof loc !== 'undefined' && loc && loc.lat) ? loc : null;
 const h2 = t => `<div style="font-size:19px;font-weight:800;margin:4px 0 10px">${t}</div>`;
 const fr = d => d ? new Date(String(d).length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('fr-FR') : '';
 const days = d => d ? Math.ceil((new Date(d + 'T12:00:00') - Date.now()) / 864e5) : null;
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'outils') safe(() => render()); };
 const openUrl = u => !!(typeof A !== 'undefined' && A && A.openUrl && safe(() => A.openUrl(u), false));
 const files = re => safe(() => Transfer738.list(), []).filter(f => re.test(f.name)).sort((a, b) => b.time - a.time);
 const empty = (p, t) => `<div style="${card(p, 'text-align:center;padding:26px;font-size:17px;color:' + p.mut)}">${t}</div>`;
 const svcLog = () => (store.get('serviceLog', []) || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
 const eur = v => Math.round(+v || 0).toLocaleString('fr-FR') + ' €';
 // Lecture « en direct » d'une API qui demande un en-tête (clé) : fetch du WebView ; sinon le module natif (GET simple).
 async function getH(url, headers, timeout) {
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), timeout || 15000); const r = await fetch(url, { headers: headers || {}, signal: c.signal }); clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  catch (err) { if (headers && Object.keys(headers).length) throw err; return getJSON(url, timeout || 15000); }
 }

 // ======================= 52. Dossier de revente =======================
 const kmNow0 = () => safe(() => (typeof kmNow === 'function' ? kmNow() : 0), 0) || 0;
 function resaleLines() {
  const L = svcLog(), F = store.get('fiche818', {}) || {}, B = store.get('factures818', {}) || {}, km = kmNow0();
  const fiche = safe(() => Divers818.FICHE, []).filter(([k]) => F[k] && F[k].v).map(([k, l]) => `${l} : ${F[k].v}${F[k].ok ? ' (vérifié)' : ''}`);
  const tot = L.reduce((s, x) => s + (+x.cost || 0), 0), nb = Object.values(B).reduce((s, x) => s + (x || []).length, 0);
  return ['Dossier de revente — Peugeot 2008 GT Line', '', km ? `Kilométrage actuel : ${Math.round(km).toLocaleString('fr-FR')} km` : '', `Interventions enregistrées : ${L.length}${tot ? ' · total ' + eur(tot) : ''}`, nb ? `Factures photographiées : ${nb} (dans le dossier complet)` : '', '',
   fiche.length ? '== Fiche technique ==' : '', ...fiche, fiche.length ? '' : '', '== Carnet d’entretien ==',
   ...(L.length ? L.map(x => `${fr(x.date) || '?'}  ${x.km ? Math.round(x.km).toLocaleString('fr-FR') + ' km  ' : ''}${x.type || 'Intervention'}${x.cost ? '  ' + eur(x.cost) : ''}${x.where ? '  · ' + x.where : ''}${x.note ? '  · ' + x.note : ''}${(B[x.id] || []).length ? '  [' + B[x.id].length + ' facture(s)]' : ''}`) : ['Aucune intervention enregistrée.']),
   '', 'Préparé avec Accueil 2008 GT le ' + new Date().toLocaleDateString('fr-FR') + '. Les valeurs viennent du carnet saisi par le propriétaire.'].filter((x, i, A0) => x !== '' || (i && A0[i - 1] !== ''));
 }
 function resaleHtml() {
  const L = svcLog(), B = store.get('factures818', {}) || {};
  const img = n => { if (/\.pdf$/i.test(n)) return `<p>📎 ${esc(n)} (PDF, à joindre à part)</p>`; const u = safe(() => Transfer738.dataUrl(n), ''); return u ? `<img src="${u}" alt="" style="max-width:100%;margin:6px 0;border:1px solid #ccc">` : ''; };
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dossier de revente 2008</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:820px;margin:20px auto;padding:0 14px;color:#111}h1{font-size:22px}h2{font-size:18px;margin-top:26px;border-bottom:2px solid #e0312b}pre{white-space:pre-wrap;font:inherit}.it{page-break-inside:avoid;margin:14px 0}</style></head><body>
   <h1>Dossier de revente — Peugeot 2008 GT Line</h1><pre>${esc(resaleLines().join('\n'))}</pre>
   <h2>Factures</h2>${L.filter(x => (B[x.id] || []).length).map(x => `<div class="it"><b>${esc(fr(x.date))} · ${esc(x.type || '')}</b>${B[x.id].map(img).join('')}</div>`).join('') || '<p>Aucune facture photographiée.</p>'}
   <p style="color:#666;font-size:13px">Pour un PDF : menu du navigateur › Imprimer › Enregistrer en PDF.</p></body></html>`;
 }
 const RV = { msg: '' };
 function resalePage(p) {
  const lines = resaleLines();
  return `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">${bigBtn(p, 'ot820:rv:pdf', '📄 PDF par e-mail', true)}${bigBtn(p, 'ot820:rv:html', '📱 Dossier complet avec photos sur le téléphone')}</div>
   ${RV.msg ? `<div style="${card(p, 'margin-bottom:10px;font-size:15px')}">${e(RV.msg)}</div>` : ''}
   <pre style="${card(p, 'white-space:pre-wrap;font:15px/1.5 Inter,sans-serif;margin:0')}">${e(lines.join('\n'))}</pre>
   <div style="font-size:13px;color:${p.mut};margin-top:10px">Le PDF contient le texte. Les photos des factures sont dans le dossier complet, à ouvrir sur le téléphone (puis Imprimer › PDF). Factures et fiche : Entretien › Dossier.</div>`;
 }
 function resalePdf() {
  const n = window.Display743Native; if (!n || typeof n.sharePdf !== 'function') { RV.msg = 'PDF : il faut l’appli installée sur l’autoradio.'; redraw(); return; }
  const r = safe(() => JSON.parse(n.sharePdf('dossier-revente-2008', 'Dossier de revente - Peugeot 2008', resaleLines().join('\n'), store.get('display743Mail', ''))), { ok: false, erreur: 'réponse illisible' });
  RV.msg = r && r.ok ? 'PDF prêt : choisis l’appli e-mail ou de partage.' : 'PDF impossible : ' + (r && r.erreur || 'erreur'); redraw();
 }
 function resaleSend() {
  const r = safe(() => Transfer738.saveText('dossier-revente-2008.html', 'text/html', resaleHtml()), { ok: false });
  if (r && r.ok !== false) { safe(() => Transfer738.showQR(r.path || 'dossier-revente-2008.html')); RV.msg = 'Scanne le QR avec le téléphone (même Wi-Fi ou point d’accès).'; }
  else RV.msg = 'Envoi impossible : il faut l’appli installée sur l’autoradio.';
  redraw();
 }

 // ======================= 414 / 197. Lecteur de documents et notice (pdf.js en local) =======================
 let pdfLib = null;
 function loadScript(src) { return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('script ' + src)); document.head.appendChild(s); }); }
 async function pdfjs() {
  if (pdfLib) return pdfLib;
  if (!window.pdfjsLib) await loadScript('lib/pdf.min.js');
  pdfLib = window.pdfjsLib; pdfLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return pdfLib;
 }
 function bytesOf(name) {
  const u = safe(() => Transfer738.dataUrl(name), ''); if (!u) return null;
  const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a;
 }
 const DV = { name: '', doc: null, page: 1, pages: 0, busy: false, err: '', zoom: 1, q: '', hits: null, idx: null };
 async function openDoc(name, page) {
  DV.busy = true; DV.err = ''; DV.name = name; DV.page = page || 1; DV.hits = null; redraw();
  try { const L = await pdfjs(), data = bytesOf(name); if (!data) throw new Error('fichier introuvable'); DV.doc = await L.getDocument({ data, isEvalSupported: false }).promise; DV.pages = DV.doc.numPages; }
  catch (err) { DV.doc = null; DV.err = 'Ouverture impossible : ' + (err && err.message || err); }
  DV.busy = false; redraw(); setTimeout(drawPage, 30);
 }
 let drawing = 0;
 async function drawPage() {
  const cv = document.getElementById('pdf820'); if (!cv || !DV.doc) return; const my = ++drawing;
  try { const pg = await DV.doc.getPage(DV.page), w = Math.max(300, (cv.parentElement.clientWidth || 900) - 4), v0 = pg.getViewport({ scale: 1 }), sc = w / v0.width * DV.zoom, vp = pg.getViewport({ scale: sc });
   if (my !== drawing) return; cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; }
  catch (err) { DV.err = 'Page illisible.'; }
 }
 // 197 : recherche dans la notice. Le texte de chaque page est extrait une fois et gardé (sans les images).
 async function searchDoc(q) {
  if (!DV.doc || !q) return; DV.q = q; DV.busy = true; redraw();
  const key = 'pdftxt820:' + DV.name; let idx = DV.idx && DV.idx.name === DV.name ? DV.idx.pages : safe(() => JSON.parse(localStorage.getItem(key) || 'null'), null);
  if (!idx) { idx = []; for (let i = 1; i <= DV.pages; i++) { const tc = await DV.doc.getPage(i).then(pg => pg.getTextContent()); idx.push(tc.items.map(x => x.str).join(' ').replace(/\s+/g, ' ')); } safe(() => localStorage.setItem(key, JSON.stringify(idx))); }
  DV.idx = { name: DV.name, pages: idx };
  const low = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), w = low(q).split(/\s+/).filter(Boolean);
  DV.hits = idx.map((t, i) => { const l = low(t); if (!w.every(x => l.includes(x))) return null; const at = l.indexOf(w[0]); return { page: i + 1, ex: t.slice(Math.max(0, at - 60), at + 120) }; }).filter(Boolean).slice(0, 40);
  DV.busy = false; redraw();
 }
 function docList(p, filter, act) {
  const L = files(/\.pdf$/i).filter(filter || (() => true));
  return L.length ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${L.slice(0, 30).map(f => `<button data-act="${act}:${encodeURIComponent(f.name)}" style="${card(p, 'display:flex;gap:12px;align-items:center;text-align:left;color:' + p.txt)}"><span style="font-size:34px">📄</span><span style="flex:1;min-width:0"><b style="display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(f.name)}</b><span style="font-size:14px;color:${p.mut}">${new Date(f.time).toLocaleDateString('fr-FR')}${f.size ? ' · ' + n1(f.size / 1e6) + ' Mo' : ''}</span></span></button>`).join('')}</div>` : '';
 }
 function viewer(p, withSearch) {
  if (DV.busy && !DV.doc) return empty(p, 'Ouverture du document…');
  if (DV.err && !DV.doc) return empty(p, e(DV.err));
  return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">${bigBtn(p, 'ot820:dv:close', '‹ Documents')}<b style="flex:1;min-width:160px;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(DV.name)}</b>${bigBtn(p, 'ot820:dv:prev', '◀')}<span style="font-size:17px;font-weight:700">${DV.page} / ${DV.pages}</span>${bigBtn(p, 'ot820:dv:next', '▶')}${bigBtn(p, 'ot820:dv:zoom', DV.zoom > 1 ? '🔍 −' : '🔍 +')}</div>
   ${withSearch ? `<div style="display:flex;gap:10px;margin-bottom:10px"><input id="nq820" value="${e(DV.q)}" placeholder="Chercher dans la notice : essuie-glace, Stop & Start, pression…" style="${inp(p)};flex:1">${bigBtn(p, 'ot820:dv:find', '🔎 Chercher', true)}</div>
    ${DV.hits ? `<div style="${card(p, 'margin-bottom:10px;max-height:220px;overflow:auto')}">${DV.hits.length ? DV.hits.map(h => `<button data-act="ot820:dv:go:${h.page}" style="display:block;width:100%;text-align:left;padding:8px 6px;border-radius:10px;color:${p.txt};background:${h.page === DV.page ? p.card2 : 'transparent'}"><b>Page ${h.page}</b> <span style="color:${p.mut};font-size:14px">… ${e(h.ex)} …</span></button>`).join('') : `<span style="color:${p.mut}">Rien trouvé pour « ${e(DV.q)} ». Essaie un autre mot.</span>`}</div>` : ''}` : ''}
   ${DV.busy ? `<div style="color:${p.mut};margin-bottom:8px">Lecture du document…</div>` : ''}
   <div style="overflow:auto;background:#fff;border-radius:12px"><canvas id="pdf820" style="display:block;margin:auto"></canvas></div>`;
 }
 function docsPage(p) {
  if (DV.doc || DV.busy || DV.err) return viewer(p, false);
  const L = docList(p, f => f.name !== store.get('notice820', ''), 'ot820:dv:open');
  return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap"><span style="flex:1;min-width:220px;font-size:15px;color:${p.mut}">Les PDF envoyés du téléphone (QR). Lecture sans Internet.</span>${bigBtn(p, 'ot820:recv', '📱 Envoyer un PDF du téléphone', true)}</div>${L || empty(p, 'Aucun PDF reçu pour l’instant.')}`;
 }
 function noticePage(p) {
  const n = store.get('notice820', '');
  if (n && files(/\.pdf$/i).some(f => f.name === n)) { if (!DV.doc && !DV.busy && !DV.err) setTimeout(() => openDoc(n), 0); if (DV.name !== n && !DV.busy) setTimeout(() => openDoc(n), 0); return viewer(p, true).replace('‹ Documents', '⟲ Changer de notice').replace('ot820:dv:close', 'ot820:nt:reset'); }
  return `<div style="${card(p, 'margin-bottom:12px;font-size:16px;line-height:1.5')}">1. Sur le téléphone, télécharge la notice de ta 2008 (site Peugeot, rubrique « Notices d’utilisation » : <b>public.servicebox.peugeot.com</b>, avec ton immatriculation ou ton numéro de série).<br>2. Envoie le PDF ici par QR.<br>3. Touche-le ci-dessous : il devient « la notice », et la recherche marche ensuite sans Internet.</div>
   <div style="margin-bottom:12px">${bigBtn(p, 'ot820:recv', '📱 Envoyer le PDF du téléphone', true)}</div>${docList(p, null, 'ot820:nt:set') || empty(p, 'Aucun PDF reçu.')}`;
 }

 // ======================= 198. Liste de courses + 425. Notes synchronisées =======================
 // Les deux listes passent par la même boîte aux lettres (ntfy.sh) que les jeux des passagers, avec un sujet à part.
 const NOTES_PAGE = 'https://roudousa-67.github.io/accueil2008/notes.html';
 function notesTopic() { let t = store.get('notesTopic820', ''); if (!t) { const a = new Uint8Array(10); safe(() => crypto.getRandomValues(a)); t = 'a08n-' + Array.from(a, b => (b || Math.floor(Math.random() * 256)).toString(16).padStart(2, '0')).join(''); store.set('notesTopic820', t); } return t; }
 const NS = { since: Math.floor(Date.now() / 1000) - 86400, seen: new Set(), busy: false, qr: false, edit: null };
 const notes = () => store.get('notes820', []) || [], shop = () => store.get('courses820', []) || [];
 function push() {
  const body = JSON.stringify({ from: 'car', notes: notes(), courses: shop(), at: Date.now() });
  safe(() => fetch('https://ntfy.sh/' + notesTopic(), { method: 'POST', body }).catch(() => {}));
 }
 let pushT = 0; const pushSoon = () => { clearTimeout(pushT); pushT = setTimeout(push, 1500); };
 async function notesPoll() {
  if (NS.busy || !(on('notes820') || on('courses820')) || !store.get('notesTopic820', '')) return; NS.busy = true;
  try {
   const r = await http(`https://ntfy.sh/${notesTopic()}/json?poll=1&since=${NS.since}`);
   if (r && r.ok) for (const line of String(r.b).split('\n')) {
    let m = null; try { m = JSON.parse(line); } catch (err) { continue; }
    if (!m || m.event !== 'message' || NS.seen.has(m.id)) continue; NS.seen.add(m.id); NS.since = Math.max(NS.since, m.time || 0);
    let d = null; try { d = JSON.parse(m.message); } catch (err) { continue; }
    if (!d || d.from !== 'phone' || !(+d.at > +store.get('notesAt820', 0))) continue;
    const clean = L => (Array.isArray(L) ? L : []).slice(0, 80).map(x => ({ id: String(x.id || Math.random().toString(36).slice(2)).slice(0, 20), t: String(x.t || '').replace(/[<>]/g, '').slice(0, 400), done: !!x.done, at: +x.at || Date.now() })).filter(x => x.t);
    if (Array.isArray(d.notes)) store.set('notes820', clean(d.notes)); if (Array.isArray(d.courses)) store.set('courses820', clean(d.courses));
    store.set('notesAt820', +d.at); safe(() => toast('📝 Notes mises à jour depuis le téléphone')); redraw();
   }
  } catch (err) { /* hors ligne */ } finally { NS.busy = false; }
 }
 setInterval(notesPoll, 6000);
 function saveList(key, L) { store.set(key, L); store.set('notesAt820', Date.now()); pushSoon(); }
 function listPage(p, key, title, ph) {
  const L = store.get(key, []) || [];
  const qr = NS.qr ? `<div style="${card(p, 'display:flex;gap:16px;align-items:center;margin-bottom:12px')}"><div style="background:#fff;padding:10px;border-radius:12px;flex:none">${safe(() => { const q = qrcode(0, 'M'); q.addData(NOTES_PAGE + '#t=' + notesTopic()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0 }); }, '')}</div><div style="font-size:16px;line-height:1.5">Scanne avec le téléphone : la page garde les notes et les courses en double. Ce que tu écris d’un côté arrive de l’autre en quelques secondes (4G des deux côtés).<div style="margin-top:8px">${bigBtn(p, 'ot820:ns:qr', 'Fermer')}</div></div></div>` : '';
  return `${qr}<div style="display:flex;gap:10px;margin-bottom:12px"><input id="ni820" placeholder="${ph}" style="${inp(p)};flex:1">${bigBtn(p, 'ot820:ns:add:' + key, '＋ Ajouter', true)}${NS.qr ? '' : bigBtn(p, 'ot820:ns:qr', '📱 Sur le téléphone')}</div>
   ${L.length ? L.map((x, i) => `<div style="${card(p, 'display:flex;align-items:center;gap:10px;padding:8px 10px;margin-bottom:8px')}"><button data-act="ot820:ns:done:${key}:${i}" style="width:48px;height:48px;flex:none;border-radius:12px;background:${x.done ? p.acc : p.card2};color:${x.done ? p.onAcc : p.txt};font-size:20px">${x.done ? '✓' : ''}</button><span style="flex:1;min-width:0;font-size:18px;${x.done ? 'text-decoration:line-through;opacity:.6' : ''};white-space:pre-wrap">${e(x.t)}</span><button data-act="ot820:ns:del:${key}:${i}" aria-label="Supprimer" style="width:46px;height:48px;flex:none;border-radius:12px;background:${p.card2};color:${p.mut};font-size:18px">✕</button></div>`).join('') + (L.some(x => x.done) ? bigBtn(p, 'ot820:ns:clear:' + key, 'Retirer ce qui est coché') : '') : empty(p, title)}`;
 }
 // Rappel au supermarché : une fois par passage, à moins de 400 m, s'il reste des courses.
 function shopsPage(p) {
  const S0 = store.get('superm820', null);
  return listPage(p, 'courses820', 'Liste vide. Écris ici, ou dicte sur le téléphone (micro du clavier).', 'Lait, pain, piles…') + `<div style="${card(p, 'margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap')}"><span style="flex:1;min-width:220px;font-size:15.5px">🛒 Rappel au supermarché : ${S0 ? `<b>${e(S0.name)}</b> (rappel à moins de 400 m)` : 'aucun supermarché retenu'}</span>${bigBtn(p, 'ot820:sm:here', '📍 Je suis à mon supermarché')}${S0 ? bigBtn(p, 'ot820:sm:del', 'Retirer') : ''}</div>`;
 }
 let smNear = false;
 setInterval(() => safe(() => {
  if (!on('courses820')) return; const S0 = store.get('superm820', null), me = here(); if (!S0 || !me) return;
  const near = hav(me.lat, me.lon, S0.lat, S0.lon) < 0.4, left = shop().filter(x => !x.done);
  if (near && !smNear && left.length) { toast(`🛒 ${S0.name} : ${left.length} article${left.length > 1 ? 's' : ''} sur ta liste`); store.set('smAt820', Date.now()); }
  smNear = near;
 }), 15000);

 // ======================= 248. Garanties =======================
 const W = { edit: null };
 const warr = () => store.get('garanties820', []) || [];
 function warrPage(p) {
  if (W.edit) return `<div style="${card(p, 'display:flex;flex-direction:column;gap:10px;max-width:640px')}">${h2(W.edit.id ? 'Modifier la garantie' : 'Nouvelle garantie')}
   <div style="display:flex;gap:8px;flex-wrap:wrap">${['Voiture', 'Pneus', 'Batterie', 'Réparation', 'Pare-brise', 'Autoradio'].map(t => `<button data-act="ot820:wa:t:${t}" style="height:44px;padding:0 14px;border-radius:22px;font-weight:700;background:${W.edit.what === t ? p.acc : p.card2};color:${W.edit.what === t ? p.onAcc : p.txt}">${t}</button>`).join('')}</div>
   <input id="wa820w" value="${e(W.edit.what || '')}" placeholder="Quoi (ex. Batterie Varta)" style="${inp(p)}"><label style="font-size:15px">Fin de garantie <input id="wa820d" type="date" value="${e(W.edit.end || '')}" style="${inp(p)};margin-left:8px"></label>
   <input id="wa820n" value="${e(W.edit.note || '')}" placeholder="Où, conditions, n° de facture…" style="${inp(p)}">
   <div style="display:flex;gap:10px;flex-wrap:wrap">${bigBtn(p, 'ot820:wa:save', 'Enregistrer', true)}${bigBtn(p, 'ot820:wa:cancel', 'Annuler')}${W.edit.id ? bigBtn(p, 'ot820:wa:del', '🗑 Supprimer') : ''}</div></div>`;
  const L = warr().slice().sort((a, b) => (a.end || '9').localeCompare(b.end || '9'));
  return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><span style="flex:1;font-size:15px;color:${p.mut}">La cloche te prévient 30 jours avant la fin.</span>${bigBtn(p, 'ot820:wa:new', '＋ Ajouter', true)}</div>
   ${L.length ? L.map(x => { const d = days(x.end), col = d == null ? p.mut : d < 0 ? '#E0605A' : d <= 30 ? '#F0A030' : '#5BC07A'; return `<button data-act="ot820:wa:edit:${e(x.id)}" style="${card(p, 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-bottom:8px;color:' + p.txt)}"><span style="font-size:28px">🛡️</span><span style="flex:1;min-width:0"><b style="font-size:18px">${e(x.what)}</b><div style="font-size:14px;color:${p.mut}">${x.end ? 'Jusqu’au ' + fr(x.end) : 'Sans date'}${x.note ? ' · ' + e(x.note) : ''}</div></span><b style="color:${col}">${d == null ? '' : d < 0 ? 'Terminée' : 'J−' + d}</b></button>`; }).join('') : empty(p, 'Aucune garantie. Commence par celle de la voiture et de la batterie.')}`;
 }

 // ======================= 286. Sorties du week-end (OpenAgenda, jeu de données public) =======================
 const SO = { res: null, busy: false, err: '' };
 function weekend() { const d = new Date(), w = d.getDay(), a = new Date(d); if (w !== 6 && w !== 0) { a.setDate(d.getDate() + (6 - w)); a.setHours(0, 0, 0, 0); } const b = new Date(a); b.setDate(a.getDate() + (a.getDay() === 6 ? 1 : 0)); b.setHours(23, 59, 0, 0); return [a, b]; }
 async function outings() {
  const me = here(); if (!me) { SO.res = []; SO.err = 'Position GPS inconnue.'; redraw(); return; }
  SO.busy = true; SO.err = ''; redraw();
  const [a, b] = weekend(), iso = d => d.toISOString().slice(0, 19);
  const where = `within_distance(location_coordinates, geom'POINT(${me.lon.toFixed(4)} ${me.lat.toFixed(4)})', 30km) and lastdate_end >= '${iso(a)}' and firstdate_begin <= '${iso(b)}'`;
  const u = 'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/evenements-publics-openagenda/records?limit=60&order_by=firstdate_begin&where=' + encodeURIComponent(where);
  try { const j = await getJSON(u, 20000); SO.res = (j.results || []).map(x => { const c = x.location_coordinates || {}; return { t: x.title_fr || x.title || '', when: x.daterange_fr || '', where: [x.location_name, x.location_city].filter(Boolean).join(', '), lat: c.lat, lon: c.lon, d: c.lat != null ? hav(me.lat, me.lon, c.lat, c.lon) : null, kw: String(x.keywords_fr || '').split(/[;,]/).slice(0, 3).join(', ') }; }).filter(x => x.t); }
  catch (err) { SO.res = []; SO.err = 'Agenda injoignable (4G ?).'; }
  SO.busy = false; redraw();
 }
 function outPage(p) {
  if (!SO.res && !SO.busy) setTimeout(outings, 0);
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span style="font-size:15px;color:${p.mut}">À 30 km, ce week-end (agendas publics OpenAgenda).</span>${bigBtn(p, 'ot820:so:go', '↻ Actualiser')}</div>
   ${SO.busy ? empty(p, 'Recherche des sorties…') : SO.err ? empty(p, e(SO.err)) : (SO.res || []).length ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${SO.res.map((x, i) => `<div style="${card(p, 'display:flex;gap:10px;align-items:center')}"><span style="flex:1;min-width:0"><b style="font-size:17px">${e(x.t)}</b><div style="font-size:14px;color:${p.mut}">${e(x.when)}${x.where ? ' · ' + e(x.where) : ''}${x.d != null ? ' · ' + n1(x.d) + ' km' : ''}${x.kw ? ' · ' + e(x.kw) : ''}</div></span>${x.lat != null ? bigBtn(p, 'ot820:so:waze:' + i, 'Waze', true) : ''}</div>`).join('')}</div>` : empty(p, 'Aucune sortie publiée à proximité ce week-end.')}`;
 }

 // ======================= 405. Webcams =======================
 const WC = { res: null, busy: false, err: '', t: Date.now() };
 const myCams = () => store.get('webcams820', []) || [];
 async function camsNear() {
  const key = store.get('windyKey820', ''), me = here(); if (!key || !me) { WC.res = []; WC.err = !key ? '' : 'Position GPS inconnue.'; redraw(); return; }
  WC.busy = true; redraw();
  try { const j = await getH(`https://api.windy.com/webcams/api/v3/webcams?nearby=${me.lat.toFixed(3)},${me.lon.toFixed(3)},50&limit=20&include=images,location`, { 'x-windy-api-key': key }, 20000);
   WC.res = (j.webcams || []).map(w => ({ name: w.title, img: w.images && w.images.current && (w.images.current.preview || w.images.current.thumbnail) || '', d: w.location ? hav(me.lat, me.lon, w.location.latitude, w.location.longitude) : null })).filter(x => x.img); WC.err = '';
  } catch (err) { WC.res = []; WC.err = 'Windy ne répond pas (clé ou 4G ?).'; }
  WC.busy = false; redraw();
 }
 function camsPage(p) {
  const bust = u => u + (u.includes('?') ? '&' : '?') + '_=' + Math.floor(WC.t / 60000);
  const tile = (x, act) => `<div style="${card(p, 'padding:8px')}"><img src="${e(bust(x.img))}" alt="" referrerpolicy="no-referrer" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:#000" onerror="this.style.opacity=.2"><div style="display:flex;align-items:center;gap:8px;margin-top:6px"><b style="flex:1;min-width:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.name)}${x.d != null ? ` <span style="color:${p.mut};font-weight:400">· ${n1(x.d)} km</span>` : ''}</b>${act || ''}</div></div>`;
  const key = store.get('windyKey820', '');
  if (key && !WC.res && !WC.busy) setTimeout(camsNear, 0);
  return `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><input id="wcn820" placeholder="Nom (ex. Col de la Schlucht)" style="${inp(p)};flex:1;min-width:200px"><input id="wcu820" placeholder="Lien de l’image de la webcam (https://….jpg)" inputmode="url" style="${inp(p)};flex:2;min-width:260px">${bigBtn(p, 'ot820:wc:add', '＋ Ajouter', true)}${bigBtn(p, 'ot820:wc:ref', '↻')}</div>
   ${myCams().length ? h2('Mes webcams') + `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${myCams().map((x, i) => tile(x, `<button data-act="ot820:wc:del:${i}" style="width:40px;height:40px;border-radius:10px;background:${p.card2};color:${p.mut}">✕</button>`)).join('')}</div>` : ''}
   ${h2('Autour de toi (50 km)')}${key ? (WC.busy ? empty(p, 'Recherche des webcams…') : (WC.res || []).length ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${WC.res.map((x, i) => tile(x, `<button data-act="ot820:wc:keep:${i}" style="height:40px;padding:0 10px;border-radius:10px;background:${p.card2};color:${p.txt}">★</button>`)).join('')}</div>` : empty(p, e(WC.err || 'Aucune webcam publique à 50 km.'))) : `<div style="${card(p, 'display:flex;gap:10px;align-items:center;flex-wrap:wrap')}"><span style="flex:1;min-width:240px;font-size:15px">Clé gratuite Windy (api.windy.com › Webcams API) pour voir les webcams autour.</span><input id="wck820" placeholder="Clé Windy" style="${inp(p)};width:260px">${bigBtn(p, 'ot820:wc:key', 'Enregistrer', true)}</div>`}
   <div style="font-size:13px;color:${p.mut};margin-top:10px">Les images se rafraîchissent chaque minute quand tu reviens sur la page. Environ 50 Ko par image.</div>`;
 }

 // ======================= 406 / 396. Prochains trains (API SNCF, clé gratuite) =======================
 const TR = { st: null, deps: null, busy: false, err: '', at: 0, cands: null };
 const sncf = path => { const key = store.get('sncfKey820', ''); return getH('https://api.sncf.com/v1/coverage/sncf/' + path, { Authorization: key }, 20000); };
 const hhmm = s => s ? s.slice(9, 11) + ':' + s.slice(11, 13) : '';
 async function trainsLoad(force) {
  const st = store.get('gare820', null); if (!st || !store.get('sncfKey820', '')) return;
  if (!force && TR.deps && Date.now() - TR.at < 60000) return; TR.busy = true; redraw();
  try { const j = await sncf(`stop_areas/${encodeURIComponent(st.id)}/departures?count=8&data_freshness=realtime`);
   TR.deps = (j.departures || []).map(d => { const i = d.display_informations || {}, sd = d.stop_date_time || {}; return { to: i.direction || '', line: [i.commercial_mode, i.headsign || i.code].filter(Boolean).join(' '), at: hhmm(sd.departure_date_time), base: hhmm(sd.base_departure_date_time), late: sd.departure_date_time && sd.base_departure_date_time && sd.departure_date_time !== sd.base_departure_date_time }; });
   TR.err = ''; TR.at = Date.now();
  } catch (err) { TR.err = 'SNCF injoignable (clé ou 4G ?).'; }
  TR.busy = false; redraw(); safe(() => { if (tab === 'home') render(); });
 }
 async function trainsFind(q) {
  TR.busy = true; redraw();
  try { const j = await sncf('places?type[]=stop_area&q=' + encodeURIComponent(q)); TR.cands = (j.places || []).slice(0, 8).map(x => ({ id: x.id, name: x.name })); }
  catch (err) { TR.cands = []; TR.err = 'Recherche impossible (clé ou 4G ?).'; }
  TR.busy = false; redraw();
 }
 function trainsPage(p) {
  const key = store.get('sncfKey820', ''), st = store.get('gare820', null);
  if (!key) return `<div style="${card(p, 'display:flex;flex-direction:column;gap:10px;max-width:700px')}"><b style="font-size:18px">Clé gratuite de l’API SNCF</b><span style="font-size:15px;color:${p.mut}">Inscription sur numerique.sncf.com (rubrique « API SNCF »), la clé arrive par e-mail. Elle reste sur l’autoradio.</span><input id="snk820" placeholder="Clé SNCF" style="${inp(p)}"><div>${bigBtn(p, 'ot820:tr:key', 'Enregistrer', true)}</div></div>`;
  if (st && !TR.deps && !TR.busy && !TR.err) setTimeout(() => trainsLoad(true), 0);
  return `<div style="display:flex;gap:10px;margin-bottom:12px"><input id="trq820" placeholder="Ta gare : Strasbourg, Mulhouse…" style="${inp(p)};flex:1">${bigBtn(p, 'ot820:tr:find', '🔎 Chercher', true)}${st ? bigBtn(p, 'ot820:tr:ref', '↻') : ''}</div>
   ${TR.cands ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${TR.cands.map((c, i) => bigBtn(p, 'ot820:tr:pick:' + i, '🚉 ' + e(c.name))).join('') || `<span style="color:${p.mut}">Aucune gare trouvée.</span>`}</div>` : ''}
   ${st ? h2('🚉 ' + e(st.name)) : ''}${TR.err ? `<div style="color:#F0B070;margin-bottom:8px">${e(TR.err)}</div>` : ''}
   ${(TR.deps || []).map(d => `<div style="${card(p, 'display:flex;gap:14px;align-items:center;margin-bottom:8px')}"><b style="font-size:24px;width:80px;color:${d.late ? '#F0A030' : p.txt}">${e(d.at)}</b><span style="flex:1;min-width:0"><b style="font-size:18px">${e(d.to)}</b><div style="font-size:14px;color:${p.mut}">${e(d.line)}${d.late ? ' · prévu ' + e(d.base) : ''}</div></span></div>`).join('') || (st ? empty(p, TR.busy ? 'Chargement…' : 'Aucun départ annoncé.') : empty(p, 'Cherche ta gare puis touche-la : elle devient ta gare favorite (aussi en widget sur l’accueil).'))}`;
 }

 // ======================= 408. Test de débit =======================
 const SP = { busy: false, res: store.get('debit820', null) };
 async function speedTest() {
  SP.busy = true; SP.err = ''; redraw();
  try {
   const t0 = performance.now(); await fetch('https://speed.cloudflare.com/__down?bytes=0', { cache: 'no-store' }); const ping = performance.now() - t0;
   const t1 = performance.now(), r = await fetch('https://speed.cloudflare.com/__down?bytes=8000000', { cache: 'no-store' }), b = await r.arrayBuffer(), s = (performance.now() - t1) / 1000;
   const blob = new Uint8Array(2000000), t2 = performance.now(); await fetch('https://speed.cloudflare.com/__up', { method: 'POST', body: blob }); const s2 = (performance.now() - t2) / 1000;
   SP.res = { down: b.byteLength * 8 / s / 1e6, up: blob.length * 8 / s2 / 1e6, ping, at: Date.now() }; store.set('debit820', SP.res);
   safe(() => Divers818.addData(b.byteLength + blob.length, 'Test de débit'));
   const h = store.get('debitH820', []); h.unshift({ d: Math.round(SP.res.down * 10) / 10, u: Math.round(SP.res.up * 10) / 10, p: Math.round(ping), at: Date.now(), lat: here() && here().lat, lon: here() && here().lon }); store.set('debitH820', h.slice(0, 20));
  } catch (err) { SP.err = 'Test impossible (pas de 4G ?).'; }
  SP.busy = false; redraw();
 }
 function speedPage(p) {
  const r = SP.res, big = (l, v, u) => `<div style="${card(p, 'text-align:center')}"><div style="font-size:15px;color:${p.mut}">${l}</div><div style="font-size:46px;font-weight:800">${v}</div><div style="font-size:15px;color:${p.mut}">${u}</div></div>`;
  const H = store.get('debitH820', []);
  return `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px">${big('⬇ Réception', SP.busy ? '…' : r ? n1(r.down) : '—', 'Mbit/s')}${big('⬆ Envoi', SP.busy ? '…' : r ? n1(r.up) : '—', 'Mbit/s')}${big('⏱ Ping', SP.busy ? '…' : r ? Math.round(r.ping) : '—', 'ms')}</div>
   <div style="text-align:center">${bigBtn(p, 'ot820:sp:go', SP.busy ? 'Mesure en cours…' : '▶ Lancer le test (≈ 10 Mo)', true)}</div>
   ${SP.err ? `<div style="color:#F0B070;text-align:center;margin-top:8px">${e(SP.err)}</div>` : ''}
   ${H.length ? h2('Derniers tests') + H.slice(0, 8).map(x => `<div style="display:flex;justify-content:space-between;padding:6px 4px;font-size:15px;border-bottom:1px solid ${p.line || '#ffffff14'}"><span>${new Date(x.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span><span>⬇ ${n1(x.d)} · ⬆ ${n1(x.u)} Mbit/s · ${x.p} ms</span></div>`).join('') : ''}
   <div style="font-size:13px;color:${p.mut};margin-top:10px">Serveur de test : speed.cloudflare.com. Compté dans le compteur 4G de l’appli.</div>`;
 }

 // ======================= 424. Suivi d'un vol (api.adsb.lol, sans clé) =======================
 const FL = { busy: false, res: null, err: '' };
 const AIRPORTS = [['SXB', 'Strasbourg', 48.538, 7.628], ['MLH', 'Bâle-Mulhouse', 47.590, 7.529], ['FRA', 'Francfort', 50.033, 8.570], ['CDG', 'Paris-CDG', 49.010, 2.548], ['ORY', 'Paris-Orly', 48.723, 2.379], ['LYS', 'Lyon', 45.726, 5.091], ['MRS', 'Marseille', 43.436, 5.215], ['NCE', 'Nice', 43.658, 7.216], ['BOD', 'Bordeaux', 44.828, -0.716], ['TLS', 'Toulouse', 43.629, 1.364], ['NTE', 'Nantes', 47.153, -1.611], ['LIL', 'Lille', 50.562, 3.089], ['KRK', 'Karlsruhe', 48.779, 8.081], ['STR', 'Stuttgart', 48.690, 9.222], ['ZRH', 'Zurich', 47.458, 8.555], ['GVA', 'Genève', 46.238, 6.109], ['LUX', 'Luxembourg', 49.627, 6.211], ['BRU', 'Bruxelles', 50.901, 4.484], ['CMN', 'Casablanca', 33.367, -7.590], ['ALG', 'Alger', 36.691, 3.215], ['TUN', 'Tunis', 36.851, 10.227]];
 async function flight() {
  const cs = store.get('vol820', '').toUpperCase().replace(/\s+/g, ''); if (!cs) return;
  FL.busy = true; FL.err = ''; redraw();
  try { const j = await getJSON('https://api.adsb.lol/v2/callsign/' + encodeURIComponent(cs), 15000), a = (j.ac || [])[0];
   if (!a) { FL.res = null; FL.err = 'Vol « ' + cs + ' » pas en l’air pour l’instant (indicatif radio : ex. AFR1234, EZY1234, pas toujours le n° du billet).'; }
   else { const ap = AIRPORTS.find(x => x[0] === store.get('volAp820', 'SXB')) || AIRPORTS[0], d = hav(a.lat, a.lon, ap[2], ap[3]), gs = (+a.gs || 0) * 1.852;
    FL.res = { cs, alt: a.alt_baro === 'ground' ? 0 : Math.round((+a.alt_baro || 0) * 0.3048), gs: Math.round(gs), d, eta: gs > 150 ? new Date(Date.now() + (d / (gs * 0.85)) * 3600000 + 10 * 60000) : null, type: a.t || '', ground: a.alt_baro === 'ground', ap: ap[1], at: Date.now() }; }
  } catch (err) { FL.err = 'Suivi indisponible (4G ?).'; }
  FL.busy = false; redraw();
 }
 setInterval(() => { if (on('vol820') && typeof tab !== 'undefined' && tab === 'outils' && AP.S.sub === 'vol' && !FL.busy && store.get('vol820', '')) flight(); }, 60000);
 function flightPage(p) {
  const ap = store.get('volAp820', 'SXB'), r = FL.res;
  return `<div style="display:flex;gap:10px;margin-bottom:10px"><input id="vo820" value="${e(store.get('vol820', ''))}" placeholder="Indicatif du vol : AFR1234, EZY4567…" style="${inp(p)};flex:1;text-transform:uppercase">${bigBtn(p, 'ot820:vo:go', '✈️ Suivre', true)}</div>
   <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px">${AIRPORTS.map(a => `<button data-act="ot820:vo:ap:${a[0]}" style="flex:none;height:44px;padding:0 14px;border-radius:22px;font-weight:700;background:${ap === a[0] ? p.acc : p.card2};color:${ap === a[0] ? p.onAcc : p.txt}">${a[1]}</button>`).join('')}</div>
   ${FL.busy ? empty(p, 'Recherche de l’avion…') : FL.err ? empty(p, e(FL.err)) : r ? `<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px">${[['Arrivée estimée', r.ground ? 'au sol' : r.eta ? r.eta.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—'], ['Distance de ' + r.ap, Math.round(r.d) + ' km'], ['Altitude', r.alt.toLocaleString('fr-FR') + ' m'], ['Vitesse', r.gs + ' km/h']].map(([l, v]) => `<div style="${card(p, 'text-align:center')}"><div style="font-size:14px;color:${p.mut}">${l}</div><div style="font-size:30px;font-weight:800">${v}</div></div>`).join('')}</div><div style="font-size:14px;color:${p.mut};margin-top:8px">${e(r.cs)}${r.type ? ' · ' + e(r.type) : ''} · mis à jour ${new Date(r.at).toLocaleTimeString('fr-FR')} (toutes les minutes sur cette page). L’arrivée est estimée d’après la distance et la vitesse : l’atterrissage, pas la sortie des passagers.</div>` : empty(p, 'Indique l’indicatif radio du vol (écrit sur le site de l’aéroport ou de la compagnie).')}`;
 }

 // ======================= 464. Schéma de la voiture =======================
 const ZONES = [['avant', 'Avant (phares, pare-chocs)', /phare|pare-choc|ampoule|calandre|avant/i], ['moteur', 'Moteur', /vidange|huile|filtre|bougie|courroie|distribution|moteur|liquide de refroid|injecteur|turbo/i], ['batterie', 'Batterie', /batterie/i], ['vitres', 'Vitres et essuie-glaces', /essuie|balai|pare-brise|vitre|lave-glace/i], ['habitacle', 'Habitacle', /clim|habitacle|pollen|siège|autoradio|intérieur/i], ['freins', 'Freins', /frein|plaquette|disque|liquide de frein/i], ['roues', 'Roues et pneus', /pneu|roue|géométrie|parallélisme|jante|équilibrage|permutation/i], ['arriere', 'Arrière (coffre, échappement)', /coffre|échappement|arrière|hayon|feu/i], ['ct', 'Contrôle technique', /contrôle technique|\bct\b/i]];
 const SC = { z: '' };
 function schemaPage(p) {
  const L = svcLog(), cnt = z => L.filter(x => z[2].test([x.type, x.note].join(' '))).length;
  const hot = (id, x, y, w, h) => { const z = ZONES.find(q => q[0] === id), n = cnt(z), sel = SC.z === id; return `<g data-act="ot820:sc:${id}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${sel ? p.acc : '#ffffff'}" fill-opacity="${sel ? .45 : .08}" stroke="${sel ? p.acc : '#ffffff55'}" stroke-width="3" stroke-dasharray="${sel ? '' : '8 6'}"/>${n ? `<circle cx="${x + w - 14}" cy="${y + 14}" r="14" fill="${p.acc}"/><text x="${x + w - 14}" y="${y + 19}" text-anchor="middle" font-size="15" font-weight="800" fill="${p.onAcc}">${n}</text>` : ''}</g>`; };
  const car = `<svg viewBox="0 0 900 360" style="width:100%;max-height:330px"><path d="M60 250 Q70 190 150 175 L290 120 Q330 100 420 98 L600 100 Q690 105 760 170 L830 190 Q860 200 860 250 L860 268 L60 268 Z" fill="#c9ced6" stroke="#7d8592" stroke-width="4"/><path d="M305 128 L420 110 L440 178 L250 180 Z M455 110 L590 112 Q650 118 700 175 L470 178 Z" fill="#2a3240"/><circle cx="215" cy="268" r="56" fill="#22262d"/><circle cx="215" cy="268" r="28" fill="#9aa3ad"/><circle cx="700" cy="268" r="56" fill="#22262d"/><circle cx="700" cy="268" r="28" fill="#9aa3ad"/><path d="M66 215 L120 205" stroke="#f3d27a" stroke-width="10" stroke-linecap="round"/><path d="M845 205 L858 225" stroke="#e0312b" stroke-width="10" stroke-linecap="round"/>
   ${hot('avant', 40, 180, 110, 70)}${hot('moteur', 150, 150, 140, 60)}${hot('batterie', 150, 214, 90, 40)}${hot('vitres', 290, 96, 160, 90)}${hot('habitacle', 455, 96, 220, 90)}${hot('freins', 255, 250, 70, 60)}${hot('roues', 150, 300, 600, 56)}${hot('arriere', 760, 168, 110, 90)}${hot('ct', 340, 190, 380, 56)}</svg>`;
  const z = ZONES.find(q => q[0] === SC.z), hist = z ? L.filter(x => z[2].test([x.type, x.note].join(' '))) : [];
  return `<div style="${card(p, 'padding:10px')}">${car}</div><div style="font-size:14px;color:${p.mut};margin:6px 0 10px">Touche une partie de la voiture. Le chiffre = nombre d’interventions trouvées dans ton carnet.</div>
   ${z ? h2(z[1]) + (hist.length ? hist.map(x => `<div style="${card(p, 'display:flex;gap:12px;margin-bottom:8px')}"><b style="width:110px">${fr(x.date)}</b><span style="flex:1">${e(x.type || '')}${x.km ? ' · ' + Math.round(x.km).toLocaleString('fr-FR') + ' km' : ''}${x.note ? ' · ' + e(x.note) : ''}</span>${x.cost ? `<b>${eur(x.cost)}</b>` : ''}</div>`).join('') : empty(p, 'Rien dans le carnet pour cette partie.')) : ''}`;
 }

 // ======================= Applis déclarées =======================
 AP.addApp('revente', '💼', 'Dossier de revente', 'revente820', () => svcLog().length + ' intervention' + (svcLog().length > 1 ? 's' : '') + ' dans le carnet', resalePage);
 AP.addApp('notice', '📘', 'Notice de la 2008', 'notice820', () => store.get('notice820', '') ? 'Recherche dans le manuel' : 'Envoie le PDF du manuel', noticePage);
 AP.addApp('docs', '📄', 'Documents', 'docs820', () => files(/\.pdf$/i).length + ' PDF reçu(s)', docsPage);
 AP.addApp('courses', '🛒', 'Liste de courses', 'courses820', () => { const n = shop().filter(x => !x.done).length; return n ? n + ' article' + (n > 1 ? 's' : '') : 'Liste vide'; }, shopsPage);
 AP.addApp('notes', '📝', 'Notes', 'notes820', () => notes().length ? notes().length + ' note' + (notes().length > 1 ? 's' : '') : 'Écrites ici ou sur le téléphone', p => listPage(p, 'notes820', 'Aucune note. Écris-en une ici ou sur le téléphone.', 'Une note…'));
 AP.addApp('garanties', '🛡️', 'Garanties', 'garanties820', () => { const s = warr().filter(x => { const d = days(x.end); return d != null && d >= 0 && d <= 30; }).length; return warr().length ? warr().length + ' garantie' + (warr().length > 1 ? 's' : '') + (s ? ' · ' + s + ' bientôt finie' + (s > 1 ? 's' : '') : '') : 'Voiture, pneus, batterie…'; }, warrPage);
 AP.addApp('trains', '🚆', 'Prochains trains', 'trains820', () => { const g = store.get('gare820', null); return g ? g.name : 'Ta gare favorite'; }, trainsPage);
 AP.addApp('vol', '✈️', 'Suivi d’un vol', 'vol820', () => store.get('vol820', '') || 'Aller chercher quelqu’un', flightPage);
 AP.addApp('webcams', '📷', 'Webcams', 'webcams820', () => myCams().length ? myCams().length + ' webcam(s)' : 'Cols, stations, villes', camsPage);
 AP.addApp('sorties', '🎪', 'Sorties du week-end', 'sorties820', () => 'Concerts, marchés, brocantes', outPage);
 AP.addApp('debit', '📶', 'Test de débit 4G', 'debit820', () => SP.res ? '⬇ ' + n1(SP.res.down) + ' Mbit/s' : 'En 10 secondes', speedPage);
 AP.addApp('schema', '🚗', 'Schéma de la voiture', 'schema820', () => 'Historique par partie', schemaPage);

 // ======================= Cloche : garanties =======================
 if (typeof window.brfRows === 'function') {
  const b0 = window.brfRows;
  window.brfRows = function () {
   const out = b0.apply(this, arguments);
   safe(() => { if (!on('garanties820')) return; warr().forEach(x => { const d = days(x.end); if (d == null || d < -7 || d > 30) return; out.push({ k: 'gar' + x.id + x.end, tone: d < 0 ? 'warn' : 'info', ic: '🛡️', t: `Garantie ${x.what} : ${d < 0 ? 'terminée' : d === 0 ? 'finit aujourd’hui' : 'finit dans ' + d + ' j'}`, s: 'Jusqu’au ' + fr(x.end) + (x.note ? ' · ' + x.note : ''), b: [['asub818:garanties', 'Voir']] }); }); });
   return out;
  };
 }

 // ======================= Actions =======================
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a !== 'string' || !a.startsWith('ot820:')) return act0.apply(this, arguments);
  const [, k, op, x, y] = a.split(':');
  if (k === 'recv') { safe(() => Transfer738.open('fichier')); return; }
  if (k === 'rv') { if (op === 'pdf') resalePdf(); else resaleSend(); return; }
  if (k === 'dv') {
   if (op === 'open') { openDoc(decodeURIComponent(x)); return; }
   if (op === 'close') { DV.doc = null; DV.err = ''; DV.name = ''; DV.hits = null; render(); return; }
   if (op === 'prev' && DV.page > 1) DV.page--; else if (op === 'next' && DV.page < DV.pages) DV.page++; else if (op === 'go') DV.page = Math.max(1, Math.min(DV.pages, +x || 1)); else if (op === 'zoom') DV.zoom = DV.zoom > 1 ? 1 : 1.8;
   else if (op === 'find') { searchDoc(val('nq820')); return; }
   render(); setTimeout(drawPage, 30); return;
  }
  if (k === 'nt') { if (op === 'set') { store.set('notice820', decodeURIComponent(x)); safe(() => Transfer738.keep(decodeURIComponent(x), true)); DV.doc = null; DV.err = ''; } else if (op === 'reset') { store.set('notice820', ''); DV.doc = null; DV.name = ''; DV.err = ''; } render(); return; }
  if (k === 'ns') {
   if (op === 'qr') { NS.qr = !NS.qr; if (NS.qr) push(); render(); return; }
   const L = (store.get(x, []) || []).slice();
   if (op === 'add') { const t = val('ni820'); if (!t) return; L.unshift({ id: Date.now().toString(36), t: t.slice(0, 400), done: false, at: Date.now() }); }
   else if (op === 'done' && L[+y]) L[+y] = Object.assign({}, L[+y], { done: !L[+y].done });
   else if (op === 'del') L.splice(+y, 1);
   else if (op === 'clear') { saveList(x, L.filter(z => !z.done)); render(); return; }
   saveList(x, L.slice(0, 80)); render(); return;
  }
  if (k === 'sm') { if (op === 'here') { const me = here(); if (!me) { toast('Position GPS inconnue.'); return; } const nm = safe(() => document.querySelector('[data-k="place"]').textContent.split(',')[0], '') || 'Mon supermarché'; store.set('superm820', { name: nm.trim().slice(0, 40), lat: me.lat, lon: me.lon }); toast('🛒 Supermarché retenu'); } else store.set('superm820', null); render(); return; }
  if (k === 'wa') {
   const keep = () => { if (!W.edit || !document.getElementById('wa820w')) return; W.edit.what = val('wa820w'); W.edit.end = val('wa820d'); W.edit.note = val('wa820n'); };
   if (op === 'new') W.edit = { what: '' }; else if (op === 'cancel') W.edit = null; else if (op === 't') { keep(); W.edit.what = x; }
   else if (op === 'edit') W.edit = Object.assign({}, warr().find(z => z.id === x));
   else if (op === 'save') { keep(); if (!W.edit.what) { toast('Indique ce qui est garanti.'); return; } const it = Object.assign({ id: W.edit.id || 'g' + Date.now().toString(36) }, W.edit); store.set('garanties820', warr().filter(z => z.id !== it.id).concat([it])); W.edit = null; toast('Garantie enregistrée.'); }
   else if (op === 'del') { store.set('garanties820', warr().filter(z => z.id !== W.edit.id)); W.edit = null; }
   render(); return;
  }
  if (k === 'so') { if (op === 'go') { outings(); return; } const r = SO.res && SO.res[+x]; if (r) AP.openWaze(r.lat, r.lon); return; }
  if (k === 'wc') {
   if (op === 'add') { const n = val('wcn820'), u = val('wcu820'); if (!/^https:\/\//.test(u)) { toast('Colle un lien https:// vers l’image.'); return; } store.set('webcams820', myCams().concat([{ name: n || 'Webcam', img: u }]).slice(0, 24)); }
   else if (op === 'del') store.set('webcams820', myCams().filter((z, i) => i !== +x));
   else if (op === 'keep') { const r = WC.res && WC.res[+x]; if (r) store.set('webcams820', myCams().concat([{ name: r.name, img: r.img }]).slice(0, 24)); }
   else if (op === 'key') { store.set('windyKey820', val('wck820')); WC.res = null; }
   else if (op === 'ref') { WC.t = Date.now(); WC.res = null; }
   render(); return;
  }
  if (k === 'tr') {
   if (op === 'key') { store.set('sncfKey820', val('snk820')); render(); return; }
   if (op === 'find') { const q = val('trq820'); if (q) trainsFind(q); return; }
   if (op === 'pick') { const c = TR.cands && TR.cands[+x]; if (c) { store.set('gare820', c); TR.cands = null; TR.deps = null; TR.err = ''; trainsLoad(true); } return; }
   if (op === 'ref') { trainsLoad(true); return; }
  }
  if (k === 'sp') { if (!SP.busy) speedTest(); return; }
  if (k === 'vo') { if (op === 'ap') { store.set('volAp820', x); if (FL.res) flight(); else render(); return; } store.set('vol820', val('vo820').toUpperCase()); flight(); return; }
  if (k === 'sc') { SC.z = SC.z === op ? '' : op; render(); return; }
  return act0.apply(this, arguments);
 };
 document.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !ev.target || !ev.target.id) return; const m = { nq820: 'ot820:dv:find', ni820: 'ot820:ns:add:' + (AP.S.sub === 'courses' ? 'courses820' : 'notes820'), trq820: 'ot820:tr:find', vo820: 'ot820:vo:go' }[ev.target.id]; if (m) { ev.preventDefault(); act(m); } });
 const r0 = window.render;
 window.render = function () { const o = r0.apply(this, arguments); if (typeof tab !== 'undefined' && tab === 'outils' && DV.doc && document.getElementById('pdf820')) setTimeout(drawPage, 0); return o; };
 window.Outils820 = { resaleLines, resaleHtml, warr, notes, shop, notesTopic, push, notesPoll, trainsLoad, TR, SP, FL, flight, ZONES, DV, openDoc, searchDoc, AIRPORTS, outings, SO };
})();
