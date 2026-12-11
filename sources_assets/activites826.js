/* 8.26 : Applis › « Activités sur la carte » : ce qu'il y a à faire autour de toi, sur une carte avec ta position.
   8.27 : restos filtrés par type (fast-food, pizzeria, kebab, asiatique…), halal et budget (estimé si le prix n'est pas connu).
   Une case « Que veux-tu faire ? » (manger, nager, visiter, dormir, toilettes, faire le plein…) ou un des boutons
   rapides : les lieux s'affichent sur la carte (icône par type) et dans la liste, avec la distance, « ouvert /
   fermé » quand les horaires sont connus et un bouton Waze. Données OpenStreetMap (Overpass), sans clé.
   « Autour de moi » garde sa liste et gagne un bouton « 🗺 Sur la carte ». */
(() => {
 'use strict';
 const AP = window.Applis818; if (!AP || !AP.addApp) return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('activites826', 'Activités sur la carte', 'Que faire autour de toi : une carte avec ta position, une recherche (manger, nager, visiter, dormir…) et Waze en un appui.', '8.26');
 const on = () => !window.Try750 || Try750.on('activites826');
 const e = s => esc(s);
 const n1 = v => (Math.round(v * 10) / 10).toLocaleString('fr-FR');
 const bigBtn = (p, a, t, main) => `<button data-act="${a}" style="flex:none;min-height:50px;padding:0 16px;border-radius:14px;font-size:16px;font-weight:700;${main ? `background:${p.acc};color:${p.onAcc || '#fff'}` : `background:${p.card2};color:${p.txt}`}">${t}</button>`;
 // [clé, icône, nom, requêtes Overpass, rayon (m), mots qui la déclenchent]
 const TYPES = [
  ['eat', '🍽️', 'Manger', 'nwr[amenity=restaurant];nwr[amenity=fast_food]', 4000, 'manger restaurant resto faim dejeuner diner pizza pizzeria kebab burger tacos sushi brasserie snack friterie creperie halal fast fastfood asiatique chinois japonais indien libanais couscous poulet italien winstub flammekueche vegetarien vegan'],
  ['cafe', '☕', 'Boire un verre', 'nwr[amenity=cafe];nwr[amenity=bar];nwr[amenity=pub];nwr[amenity=ice_cream]', 3000, 'cafe boire verre bar pub glace the biere'],
  ['visit', '🏰', 'Visiter', 'nwr[tourism=museum];nwr[tourism=attraction];nwr[historic=castle];nwr[historic=monument];nwr[tourism=gallery];nwr[tourism=zoo]', 25000, 'visiter visite musee chateau monument tourisme expo exposition zoo patrimoine culture'],
  ['walk', '🌳', 'Se balader', 'nwr[leisure=park];nwr[leisure=nature_reserve];nwr[leisure=garden][access!=private]', 8000, 'balade balader promenade promener parc jardin foret nature marcher randonnee rando'],
  ['view', '🏞️', 'Points de vue', 'nwr[tourism=viewpoint]', 25000, 'vue panorama photo belvedere point'],
  ['kids', '🛝', 'Enfants', 'nwr[leisure=playground];nwr[tourism=theme_park];nwr[leisure=water_park]', 8000, 'enfant enfants jouer jeux toboggan parc d attraction manege'],
  ['swim', '🏊', 'Nager', 'nwr[leisure=sports_centre][sport=swimming];nwr[leisure=water_park];nwr[leisure=swimming_pool][access=yes];nwr[leisure=bathing_place];nwr[natural=beach]', 25000, 'nager piscine baignade plage se baigner baigner lac'],
  ['sport', '⚽', 'Sport', 'nwr[leisure=fitness_centre];nwr[leisure=sports_centre];nwr[leisure=pitch][access!=private];nwr[leisure=bowling_alley]', 8000, 'sport foot football basket fitness salle muscu tennis bowling padel'],
  ['out', '🎬', 'Sortir', 'nwr[amenity=cinema];nwr[amenity=theatre];nwr[leisure=bowling_alley];nwr[amenity=nightclub];nwr[leisure=escape_game]', 15000, 'sortir sortie cinema cine film theatre spectacle boite discotheque escape bowling'],
  ['sleep', '🛏️', 'Dormir', 'nwr[tourism=hotel];nwr[tourism=motel];nwr[tourism=guest_house];nwr[tourism=camp_site];nwr[tourism=caravan_site]', 15000, 'dormir hotel motel chambre camping nuit gite aire camping-car'],
  ['shop', '🥖', 'Courses', 'nwr[shop=bakery];nwr[shop=supermarket];nwr[shop=convenience]', 4000, 'courses pain boulangerie supermarche epicerie magasin acheter'],
  ['wc', '🚻', 'Toilettes', 'nwr[amenity=toilets]', 5000, 'toilettes wc pipi'],
  ['atm', '🏧', 'Distributeur', 'nwr[amenity=atm];nwr[amenity=bank][atm=yes]', 4000, 'argent distributeur retirer banque billet'],
  ['fuel', '⛽', 'Carburant', 'nwr[amenity=fuel]', 10000, 'essence carburant plein gasoil diesel station'],
  ['ev', '🔌', 'Recharge', 'nwr[amenity=charging_station]', 10000, 'recharge recharger borne electrique'],
  ['park', '🅿️', 'Parking', 'nwr[amenity=parking][access!=private]', 2000, 'parking garer stationner'],
  ['pharma', '💊', 'Pharmacie', 'nwr[amenity=pharmacy]', 8000, 'pharmacie medicament'],
  ['picnic', '🧺', 'Pique-nique', 'nwr[leisure=picnic_table];nwr[tourism=picnic_site]', 8000, 'pique-nique piquenique picnic'],
  ['market', '🧺', 'Marché', 'nwr[amenity=marketplace]', 20000, 'marche marches'],
  ['farm', '🧀', 'Vente à la ferme', 'nwr[shop=farm];nwr[shop=wine]', 20000, 'ferme fromage producteur vin cave local']
 ];
 const S = { q: '', kind: '', res: null, busy: false, err: '', map: null, layer: null, sel: -1, at: null, label: '' };
 const here = () => typeof loc !== 'undefined' && loc && loc.lat ? { lat: loc.lat, lon: loc.lon } : null;
 const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
 // « Que veux-tu faire ? » → types (un ou plusieurs), sinon recherche par nom.
 function guess(q) {
  const w = plain(q); if (!w) return [];
  const words = w.split(' ').filter(x => x.length > 1);
  return TYPES.filter(T => { const K = T[5].split(' '); return words.some(x => K.some(k => k === x || (x.length > 3 && k.length > 3 && (k.startsWith(x) || x.startsWith(k))))); }).map(T => T[0]);
 }
 function query(kinds, q, me) {
  const parts = [];
  if (kinds.length) kinds.forEach(k => { const T = TYPES.find(t => t[0] === k); T[3].split(';').forEach(s => parts.push(`${s}(around:${T[4]},${me.lat.toFixed(4)},${me.lon.toFixed(4)});`)); });
  else { const rx = String(q).replace(/["\\]/g, '').slice(0, 40); parts.push(`nwr["name"~"${rx}",i](around:15000,${me.lat.toFixed(4)},${me.lon.toFixed(4)});`); }
  return '[out:json][timeout:25];(' + parts.join('') + ');out center tags 120;';
 }
 function typeOf(t) {
  for (const T of TYPES) for (const s of T[3].split(';')) { const conds = [...s.matchAll(/\[([a-z_:]+)(!?=)?([^\]]*)\]/g)]; if (conds.every(([, k, op, v]) => op === '!=' ? t[k] !== v : op ? t[k] === v : t[k] != null)) return T; }
  return null;
 }
 async function search(kinds, q) {
  const me = here(); S.sel = -1;
  if (!me) { S.res = []; S.err = 'Position GPS inconnue pour l’instant.'; redraw(); return; }
  S.busy = true; S.err = ''; S.res = null; S.at = me; redraw();
  try {
   const j = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query(kinds, q, me)), 30000);
   const seen = new Set();
   S.res = (j.elements || []).map(x => { const t = x.tags || {}, la = x.lat != null ? x.lat : x.center && x.center.lat, lo = x.lon != null ? x.lon : x.center && x.center.lon; if (la == null) return null;
    const T = typeOf(t) || TYPES.find(y => y[0] === kinds[0]) || ['', '📍', 'Lieu'], name = t.name || t.brand || t.operator || T[2];
    const k = name + '|' + la.toFixed(4) + lo.toFixed(4); if (seen.has(k)) return null; seen.add(k);
    const st = safe(() => OH820.state(t.opening_hours), { open: null });
    return { name, lat: la, lon: lo, d: hav(me.lat, me.lon, la, lo), ic: T[1], type: T[2], open: st.open, until: st.until || '', next: st.next || '', t: { amenity: t.amenity || '', cuisine: String(t.cuisine || '').toLowerCase(), halal: t['diet:halal'] || '', veg: t['diet:vegetarian'] || t['diet:vegan'] || '', price: t.price_range || t['price:range'] || t.price || '' }, info: [t.cuisine ? t.cuisine.replace(/[;_]/g, ' ') : '', t.stars ? '★'.repeat(Math.min(5, +t.stars || 0)) : '', t.fee === 'no' ? 'gratuit' : '', t.wheelchair === 'yes' ? '♿' : ''].filter(Boolean).join(' · ') };
   }).filter(Boolean).sort((a, b) => (a.open === false) - (b.open === false) || a.d - b.d).slice(0, 150);
   if (!S.res.length) S.err = kinds.length ? 'Rien trouvé dans le coin.' : 'Rien trouvé à ce nom dans un rayon de 15 km.';
  } catch (err) { S.res = []; S.err = 'Recherche impossible (4G ?). Réessaie dans un moment.'; }
  S.busy = false; redraw();
 }
 // ---------- 8.27 : filtres des restos ----------
 const F = Object.assign({ type: '', halal: false, budget: 0 }, safe(() => store.get('restoF827', {}), {}) || {});
 const saveF = () => safe(() => store.set('restoF827', { type: F.type, halal: F.halal, budget: F.budget }));
 const isFood = x => !!(x && x.t && /^(restaurant|fast_food)$/.test(x.t.amenity));
 const cz = x => plain((x.t.cuisine || '').replace(/[;_]/g, ' ') + ' ' + x.name);
 // [clé, nom, test, mots tapés qui le choisissent]
 const RT = [
  ['fast', '🍟 Fast-food', x => x.t.amenity === 'fast_food', 'fast fastfood fast-food'],
  ['resto', '🍽️ Restaurant assis', x => x.t.amenity === 'restaurant', ''],
  ['pizza', '🍕 Pizzeria', x => /pizz/.test(cz(x)), 'pizza pizzeria pizzas'],
  ['burger', '🍔 Burger', x => /burger/.test(cz(x)), 'burger burgers hamburger'],
  ['kebab', '🥙 Kebab', x => /kebab|doner|turkish|turc/.test(cz(x)), 'kebab doner grec'],
  ['tacos', '🌮 Tacos', x => /tacos|mexican/.test(cz(x)), 'tacos mexicain'],
  ['chicken', '🍗 Poulet', x => /chicken|poulet/.test(cz(x)), 'poulet chicken'],
  ['asian', '🍜 Asiatique / sushi', x => /asian|chinese|japanese|sushi|thai|vietnam|korean|ramen|wok|chinois|japonais/.test(cz(x)), 'sushi asiatique chinois japonais thai wok vietnamien'],
  ['oriental', '🫓 Oriental / libanais', x => /lebanese|moroccan|tunisian|algerian|arab|middle eastern|couscous|oriental|libanais|maghreb|marocain/.test(cz(x)), 'libanais couscous oriental marocain tunisien algerien'],
  ['indian', '🍛 Indien', x => /indian|pakistan|indien/.test(cz(x)), 'indien pakistanais'],
  ['italian', '🍝 Italien', x => /italian|pasta|italien/.test(cz(x)), 'italien pates pasta'],
  ['french', '🥨 Français / alsacien', x => /french|regional|alsatian|brasserie|winstub|flammekueche|tarte flambee|bistro/.test(cz(x)), 'francais alsacien brasserie winstub flammekueche bistrot'],
  ['sandwich', '🥪 Sandwich / snack', x => /sandwich|bagel|snack|crepe/.test(cz(x)), 'sandwich snack crepe crepes'],
  ['veg', '🥗 Végétarien', x => /^(yes|only)$/.test(x.t.veg) || /vegetarian|vegan|vegetarien/.test(cz(x)), 'vegetarien vegan vege']];
 // true = halal (renseigné dans OSM ou dans le nom) ; false = « non » renseigné ; null = on ne sait pas.
 const halalOf = x => /^(yes|only)$/.test(x.t.halal) || /halal/i.test(x.name) ? true : x.t.halal === 'no' ? false : null;
 // Budget : 1 € petit, 2 €€ moyen, 3 €€€ élevé. Prix réel si renseigné, sinon estimé d'après le type.
 function budgetOf(x) {
  const m = String(x.t.price).match(/[€$]{1,4}/); if (m) return { b: Math.min(3, m[0].length), est: false };
  const c = cz(x);
  if (x.t.amenity === 'fast_food' || /kebab|doner|pizz|tacos|burger|sandwich|chicken|friterie|snack|bagel|crepe/.test(c)) return { b: 1, est: true };
  if (/fine dining|gastronom|etoile/.test(c)) return { b: 3, est: true };
  return { b: 2, est: true };
 }
 const icOf = x => { if (!isFood(x)) return x.ic; const r = RT.slice(2).find(q => q[2](x)); return r ? r[1].split(' ')[0] : x.t.amenity === 'fast_food' ? '🍟' : x.ic; };
 const foodMode = () => (S.res || []).some(isFood);
 const keep = x => !isFood(x) || ((!F.type || RT.find(r => r[0] === F.type)[2](x)) && (!F.halal || halalOf(x) === true) && (!F.budget || budgetOf(x).b <= F.budget));
 const view = () => foodMode() ? (S.res || []).filter(keep) : (S.res || []);
 function wordsFilters(q) {
  const w = plain(q), words = w.split(' '), o = { type: '', halal: /\bhalal\b/.test(w), budget: /pas cher|petit budget|economique|bon marche/.test(w) ? 1 : 0 };
  for (const r of RT) if (r[3] && r[3].split(' ').some(k => words.includes(k))) { o.type = r[0]; break; }
  return o;
 }
 function go(q) {
  S.q = String(q || '').trim(); const K = guess(S.q), wf = wordsFilters(S.q);
  if ((wf.type || wf.halal || wf.budget) && !K.includes('eat')) K.unshift('eat');
  if (K.includes('eat')) { F.type = wf.type; F.halal = wf.halal; F.budget = wf.budget; saveF(); }
  S.kind = K.length === 1 ? K[0] : ''; S.label = K.length ? K.map(k => TYPES.find(t => t[0] === k)[2]).join(', ') : S.q ? '« ' + S.q + ' »' : '';
  if (!S.q) return; search(K, S.q);
 }
 const redraw = () => { if (typeof tab !== 'undefined' && tab === 'outils' && AP.S.sub === 'activites') safe(() => render()); };
 // ---------- Carte ----------
 function mapMount() {
  const el = document.getElementById('amap826'); if (!el) return;
  if (typeof L === 'undefined') { (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject()).then(mapMount, () => { el.innerHTML = '<div style="padding:20px">Carte indisponible.</div>'; }); return; }
  if (S.map && S.map.getContainer() !== el) { safe(() => S.map.stop()); safe(() => S.map.remove()); S.map = null; }   // 8.30 : plus d’animation coupée par un redessin
  const me = here(), c = me ? [me.lat, me.lon] : [48.58, 7.75];
  if (!S.map) { S.map = L.map(el, { zoomControl: false, attributionControl: true, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView(c, 14); safe(() => Maps738.tiles(S.map, { traffic: false }), null) || L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(S.map); S.map.attributionControl.setPrefix(''); }
  if (S.layer) S.layer.remove(); S.layer = L.layerGroup().addTo(S.map);
  const pts = [];
  view().forEach((x, i) => {
   const sel = i === S.sel, col = x.open === false ? '#8a8f98' : '#ffffff';
   const ic = L.divIcon({ className: '', iconSize: [sel ? 50 : 40, sel ? 50 : 40], iconAnchor: [sel ? 25 : 20, sel ? 25 : 20], html: `<div style="width:100%;height:100%;border-radius:50%;background:${col};box-shadow:0 0 0 ${sel ? 4 : 2}px ${sel ? '#e0312b' : '#0006'},0 3px 8px #0008;display:flex;align-items:center;justify-content:center;font-size:${sel ? 28 : 22}px">${icOf(x)}</div>` });
   L.marker([x.lat, x.lon], { icon: ic, zIndexOffset: sel ? 1000 : 0 }).on('click', () => act('ac826:sel:' + i)).addTo(S.layer); pts.push([x.lat, x.lon]);
  });
  if (me) { L.circleMarker([me.lat, me.lon], { radius: 11, color: '#fff', weight: 3, fillColor: '#1F6FD1', fillOpacity: 1 }).bindTooltip('Tu es ici', { permanent: false }).addTo(S.layer); L.circle([me.lat, me.lon], { radius: 60, color: '#1F6FD1', weight: 1, fillOpacity: .12 }).addTo(S.layer); pts.push([me.lat, me.lon]); }
  const sx = view()[S.sel];
  if (sx) S.map.setView([sx.lat, sx.lon], Math.max(S.map.getZoom(), 15));
  else if (pts.length > 1) { const b = L.latLngBounds(pts); if (b.isValid()) S.map.fitBounds(b, { padding: [40, 40], maxZoom: 16 }); }
  else if (me) S.map.setView([me.lat, me.lon], 14);
  setTimeout(() => safe(() => S.map.invalidateSize()), 50);
 }
 function ohTxt(p, x) { return x.open == null ? '' : x.open ? `<b style="color:#5BC07A">ouvert</b>${x.until && x.until !== '24 h/24' ? ' jusqu’à ' + x.until : ''}` : `<b style="color:#E0605A">fermé</b>${x.next ? ' · ouvre à ' + x.next : ''}`; }
 function page(p) {
  setTimeout(mapMount, 0);
  const me = here(), chip = (a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:46px;padding:0 14px;border-radius:23px;font-size:15px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
  const quick = ['eat', 'cafe', 'visit', 'walk', 'kids', 'swim', 'out', 'sleep', 'wc', 'fuel', 'ev', 'park', 'shop', 'pharma'];
  const R = view(), all = S.res || [], food = foodMode();
  const badges = x => { if (!isFood(x)) return ''; const h = halalOf(x), B = budgetOf(x); return (h ? ' · <b style="color:#5BC07A">halal</b>' : '') + ` · <b>${'€'.repeat(B.b)}</b>${B.est ? '<span style="opacity:.7"> estimé</span>' : ''}`; };
  const fchip = (a, t, sel) => `<button data-act="${a}" style="flex:none;min-height:40px;padding:0 12px;border-radius:20px;font-size:14px;font-weight:700;white-space:nowrap;background:${sel ? p.acc : p.card2};color:${sel ? p.onAcc || '#fff' : p.txt}">${t}</button>`;
  const fAll = all.filter(isFood), types = RT.map(r => [r, fAll.filter(r[2]).length]).filter(([, n]) => n);
  const nHal = fAll.filter(x => halalOf(x) === true).length;
  const filters = food ? `<div id="rf827" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;margin-bottom:4px;align-items:center"><b style="flex:none;font-size:14px;color:${p.mut}">Type</b>${fchip('rf827:type:', 'Tous', !F.type)}${types.map(([r, n]) => fchip('rf827:type:' + r[0], r[1] + ' ' + n, F.type === r[0])).join('')}</div>
   <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;margin-bottom:6px;align-items:center">${fchip('rf827:halal', (F.halal ? '✓ ' : '') + '☪️ Halal ' + nHal, F.halal)}<b style="flex:none;font-size:14px;color:${p.mut};margin-left:8px">Budget</b>${fchip('rf827:bud:0', 'Tous', !F.budget)}${fchip('rf827:bud:1', '€ petit', F.budget === 1)}${fchip('rf827:bud:2', 'jusqu’à €€', F.budget === 2)}<span style="flex:none;font-size:12.5px;color:${p.mut};margin-left:6px">Halal : seulement les restos qui l’indiquent sur OpenStreetMap ou dans leur nom. Budget estimé d’après le type quand le prix n’est pas connu.</span></div>` : '';
  const row = (x, i) => `<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;${i === S.sel ? 'background:' + p.acc + '26;box-shadow:inset 0 0 0 2px ' + p.acc : ''}"><button data-act="ac826:sel:${i}" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;color:${p.txt}"><span style="font-size:26px;flex:none">${icOf(x)}</span><span style="min-width:0"><b style="display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(x.name)}</b><span style="font-size:13px;color:${p.mut}">${n1(x.d)} km · ${e(x.type)}${x.open != null ? ' · ' + ohTxt(p, x) : ''}${x.info ? ' · ' + e(x.info) : ''}${badges(x)}</span></span></button>${bigBtn(p, 'ac826:go:' + i, 'Waze', true)}</div>`;
  const side = S.busy ? `<div style="padding:14px;color:${p.mut};font-size:16px">Recherche ${e(S.label)} autour de toi…</div>`
   : S.err && !R.length ? `<div style="padding:14px;color:#F0B070">${e(S.err)}</div>`
   : food && !R.length && all.length ? `<div style="padding:14px;color:#F0B070">Aucun resto avec ces filtres (${all.length} sans filtre).</div>${bigBtn(p, 'rf827:reset', 'Enlever les filtres', true)}`
   : R.length ? `<b style="font-size:16px;padding:2px 4px 6px;display:block">${R.length} résultat${R.length > 1 ? 's' : ''}${R.length < all.length ? ' sur ' + all.length : ''} · ${e(S.label)}</b><div class="scroll" style="flex:1;min-height:0;overflow:auto">${R.map(row).join('')}</div>`
   : `<div style="padding:14px;font-size:15.5px;line-height:1.5;color:${p.mut}">Écris ce que tu veux faire (« manger une pizza », « nager », « visiter un château », « dormir »…) ou touche un bouton. Les lieux apparaissent sur la carte, avec ta position (point bleu).</div>`;
  return `<div style="display:flex;gap:10px;margin-bottom:8px"><input id="act826q" value="${e(S.q)}" placeholder="Que veux-tu faire ? (manger, nager, visiter, dormir, un nom…)" style="flex:1;min-width:0;height:50px;padding:0 14px;border-radius:12px;border:1px solid ${p.line || '#ffffff22'};background:${p.card2};color:${p.txt};font-size:17px">${bigBtn(p, 'ac826:find', '🔎 Chercher', true)}${bigBtn(p, 'ac826:me', '◎ Ma position')}</div>
   <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none;margin-bottom:6px">${quick.map(k => { const T = TYPES.find(t => t[0] === k); return chip('ac826:k:' + k, T[1] + ' ' + T[2], S.kind === k); }).join('')}</div>
   ${filters}   <div style="display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:12px;height:${food ? 'min(430px,48vh)' : 'min(520px,58vh)'}"><div id="amap826" style="border-radius:16px;overflow:hidden;background:#1b2430;min-height:0"></div><div style="background:${p.card};border-radius:16px;padding:8px;display:flex;flex-direction:column;min-height:0">${side}</div></div>
   <div style="font-size:12.5px;color:${p.mut};margin-top:8px">${me ? '' : '⚠ Position GPS pas encore connue. '}Lieux d’OpenStreetMap (bénévoles) : peuvent être incomplets ; horaires à vérifier avant un long détour.</div>`;
 }
 AP.addApp('activites', '🗺️', 'Activités sur la carte', 'activites826', () => S.res && S.res.length ? view().length + ' lieux · ' + S.label : 'Que faire autour de toi ?', page);
 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('ac826:')) {
   const [, op, x] = a.split(':');
   if (op === 'find') { const el = document.getElementById('act826q'); go(el ? el.value : S.q); return; }
   if (op === 'k') { const T = TYPES.find(t => t[0] === x); if (!T) return; S.q = T[2]; S.kind = x; S.label = T[2]; search([x], T[2]); return; }
   if (op === 'sel') { S.sel = S.sel === +x ? -1 : +x; redraw(); return; }
   if (op === 'go') { const r = view()[+x]; if (r) AP.openWaze(r.lat, r.lon); return; }
   if (op === 'me') { S.sel = -1; const me = here(); if (S.map && me) S.map.setView([me.lat, me.lon], 15); else toast('Position GPS inconnue pour l’instant.'); return; }
   return;
  }
  if (typeof a === 'string' && a.startsWith('rf827:')) {
   const [, op, x] = a.split(':'); S.sel = -1;
   if (op === 'type') F.type = x || ''; else if (op === 'halal') F.halal = !F.halal; else if (op === 'bud') F.budget = +x || 0; else if (op === 'reset') { F.type = ''; F.halal = false; F.budget = 0; }
   saveF(); redraw(); return;
  }
  if (a === 'nb826:map') { AP.S.sub = 'activites'; if (typeof tab !== 'undefined') tab = 'outils'; render(); return; }
  return act0.apply(this, arguments);
 };
 document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'act826q') { ev.preventDefault(); act('ac826:find'); } });
 // « Autour de moi » : bouton vers la carte.
 const r0 = window.render;
 window.render = function () {
  const o = r0.apply(this, arguments);
  safe(() => { if (!on() || tab !== 'outils' || AP.S.sub !== 'autour' || document.getElementById('nbmap826')) return; const ch = document.querySelector('#screen [data-act^="nb818:"]'); const row = ch && ch.parentElement; if (!row) return; const p = curP || palette(); const b = document.createElement('div'); b.id = 'nbmap826'; b.style.cssText = 'margin:0 0 8px'; b.innerHTML = bigBtn(p, 'nb826:map', '🗺 Voir sur la carte, avec ma position', true); row.parentElement.insertBefore(b, row); });
  return o;
 };
 window.Activites826 = { S, TYPES, guess, query, typeOf, search, go, F, RT, halalOf, budgetOf, view, wordsFilters };
})();
