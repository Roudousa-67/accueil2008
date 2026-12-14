/* Tram et bus propre —
   proposition 1 validée par Roudousa : UNE seule ligne en haut (‹ Retour +
   🚊 Tram et bus + bouton « Filtres ⌄ » en haut à gauche, même taille/place
   partout, puis recherche d'arrêt ou de ligne avec micro), carte géante à gauche fluide
   et tactile sans boutons +/−, arrêts à droite, écran adapté aux bords,
   centrage automatique. Les boutons Tram / Bus ne sont plus en haut : ils
   sont dans le tiroir Filtres à gauche, section Transport :
   Tout / 🚊 Tram seulement / 🚌 Bus seulement, Tout par défaut, rien de
   filtré. Horaires « dans X min » + heure, arrêts près de toi, badges
   colorés (trams A–F d'abord, puis bus), toucher une ligne = seulement
   cette ligne sur la carte + ses arrêts, toucher un arrêt = fiche des
   prochains passages toutes directions. Petit rond discret sur la carte
   comme Autour de moi (Nord / Recentrer / Satellite / Nuit / Trafic).
   Europe entière : ville et réseau détectés automatiquement selon la
   position GPS (catalogue des réseaux tram/bus/métro + toute autre ville
   via OpenStreetMap), réseau chargé et mis à jour tout seul (ouverture,
   changement de ville, données de plus d’un jour), date affichée.
   Filtres Transport : Tout / Tram / Bus / Métro. Recherche arrêt, ligne,
   destination, trajet direct (« de X à Y ») et adresse.
   Données : lignes821.js + tram829.js (CTS hors ligne à Strasbourg,
   horaires prévus honnêtement écrits, pas de temps réel sans jeton) ;
   ailleurs, horaires chargés automatiquement depuis les GTFS officiels
   ouverts des réseaux via Transitous (temps réel quand le réseau le
   publie), carte et arrêts OpenStreetMap en repli honnête. */
(() => {
 'use strict';
 const AP = window.Applis818;
 if (!AP || !window.Lignes821 || typeof pageFrame !== 'function') return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s));
 const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
 const rad = x => x * Math.PI / 180;
 const havKm = (a, b, c, d) => { const x = rad(c - a), y = rad(d - b), h = Math.sin(x / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
 const kmTxt = d => d < 1 ? Math.round(d * 1000) + ' m' : (d < 10 ? d.toFixed(1).replace('.', ',') : String(Math.round(d))) + ' km';
 const here = () => (typeof loc !== 'undefined' && loc && loc.lat) ? { lat: loc.lat, lon: loc.lon, acc: loc.acc } : null;
 const L = window.Lignes821.S;   // données partagées : lignes, cts, busy, err, radius
 const T = {
  transport: 'tout', drawer: false, q: '', sel: null,
  stop: null, stopName: '', stopLL: null, stopLines: null,
  voice: false, mapCtl: false, style: 'plan', night: false, traffic: false,
  follow: true, fit: 'me', city: null, cityKey: '', cityBusy: false,
  addr: null, addrResults: null, addrBusy: false,
  hor: { key: '', status: '', near: [], at: 0 },
  horStop: { key: '', status: '', times: [], tz: '' },
  plan: { key: '', status: '', its: [] }
 };
 let lastP = null;
 const group = x => !x ? 'bus' : x.mode === 'subway' ? 'metro'
  : (x.mode === 'tram' || x.mode === 'light_rail') ? 'tram' : 'bus';   // trolleybus avec les bus, tram-train avec les trams
 const GORDER = { tram: 0, metro: 1, bus: 2 };
 const sortLines = arr => arr.slice().sort((a, b) =>
  (GORDER[group(a)] - GORDER[group(b)]) ||
  String(a.ref).localeCompare(String(b.ref), 'fr', { numeric: true }));
 const allLines = () => sortLines(L.lines || []);
 const visLines = () => allLines().filter(x => T.transport === 'tout' || group(x) === T.transport);
 const selLine = () => T.sel ? visLines().find(x => x.k === T.sel) || null : null;
 const redraw = () => { if (document.querySelector('#screen .tb830')) safe(() => render()); };
 const badge = (x, big) => `<span class="tb830-badge${big ? ' big' : ''}" style="background:${e(x.col || '#888')};color:${e(x.txt || '#fff')};border-radius:${group(x) === 'tram' ? '50%' : group(x) === 'metro' ? '4px' : '9px'}">${e(x.ref)}</span>`;
 const lineBtn = x => `<button type="button" class="tb830-linebtn${T.sel === x.k ? ' on' : ''}" data-act="tb830:line:${encodeURIComponent(x.k)}" title="${e(x.name || x.ref)}" aria-label="Ligne ${e(x.ref)} ${e(x.name || '')}">${badge(x)}</button>`;


 // ---------- Europe : ville et réseau détectés automatiquement ----------
 // Catalogue des réseaux tram / bus / métro des villes d'Europe (nom du réseau,
 // modes présents : t = tram, b = bus, m = métro). Toute autre ville est
 // détectée pareil par le GPS et son réseau est chargé depuis OpenStreetMap.
 // [ville, pays, réseau, modes, alias]
 const NETS = [
  ['Strasbourg','France','CTS','tb',''],['Kehl','Allemagne','CTS (tram D) + TGO/SWEG','tb',''],
  ['Paris','France','RATP / Île-de-France Mobilités','tbm',''],['Lyon','France','TCL','tbm',''],
  ['Marseille','France','RTM','tbm',''],['Lille','France','Ilévia','tbm',''],
  ['Toulouse','France','Tisséo','tbm',''],['Nantes','France','Naolib','tb',''],
  ['Bordeaux','France','TBM','tb',''],['Nice','France','Lignes d’Azur','tb',''],
  ['Montpellier','France','TaM','tb',''],['Rennes','France','STAR','tbm',''],
  ['Grenoble','France','TAG','tb',''],['Dijon','France','Divia','tb',''],
  ['Reims','France','Citura','tb',''],['Le Havre','France','LiA','tb',''],
  ['Toulon','France','Réseau Mistral','b',''],['Clermont-Ferrand','France','T2C','tb',''],
  ['Angers','France','Irigo','tb',''],['Brest','France','Bibus','tb',''],
  ['Limoges','France','STCL','tb',''],['Tours','France','Fil Bleu','tb',''],
  ['Orléans','France','TAO','tb',''],['Metz','France','Le Met’','tb',''],
  ['Nancy','France','Stan','tb',''],['Caen','France','Twisto','tb',''],
  ['Rouen','France','Astuce','tbm',''],['Besançon','France','Ginko','tb',''],
  ['Perpignan','France','Sankéo','b',''],['Avignon','France','Orizo','tb',''],
  ['Poitiers','France','Vitalis','b',''],['La Rochelle','France','Yélo','b',''],
  ['Mulhouse','France','Soléa','tb',''],['Colmar','France','Trace','b',''],
  ['Saint-Étienne','France','STAS','tb',''],['Valenciennes','France','Transvilles','tb',''],
  ['Douai','France','Évéole','tb',''],['Amiens','France','Ametis','tb',''],
  ['Béziers','France','beeMob','b',''],['Pau','France','Idelis','tb',''],
  ['Freiburg im Breisgau','Allemagne','VAG','tb','Fribourg Freiburg'],['Karlsruhe','Allemagne','KVV','tb',''],
  ['Stuttgart','Allemagne','VVS / SSB','tb',''],['München','Allemagne','MVG','tbm','Munich'],
  ['Berlin','Allemagne','BVG','tbm',''],['Hamburg','Allemagne','HVV / Hochbahn','tbm','Hambourg'],
  ['Köln','Allemagne','KVB','tb','Cologne Koln'],['Frankfurt am Main','Allemagne','RMV / VGF','tbm','Francfort Frankfurt'],
  ['Düsseldorf','Allemagne','Rheinbahn','tb','Dusseldorf'],['Dortmund','Allemagne','DSW21','tb',''],
  ['Essen','Allemagne','Ruhrbahn','tbm',''],['Leipzig','Allemagne','LVB','tb',''],
  ['Dresden','Allemagne','DVB','tb','Dresde'],['Hannover','Allemagne','Üstra','tb','Hanovre'],
  ['Bremen','Allemagne','BSAG','tb','Brême'],['Nürnberg','Allemagne','VAG','tbm','Nuremberg Nurnberg'],
  ['Bonn','Allemagne','SWB','tb',''],['Mannheim','Allemagne','rnv','tb',''],
  ['Heidelberg','Allemagne','rnv','tb',''],['Augsburg','Allemagne','swa','tb','Augsbourg'],
  ['Würzburg','Allemagne','WVV','tb','Wurzburg'],['Kassel','Allemagne','KVG','tb',''],
  ['Mainz','Allemagne','Mainzer Mobilität','tb','Mayence'],['Wiesbaden','Allemagne','ESWE','b',''],
  ['Basel','Suisse','BVB / BLT','tb','Bâle Bale'],['Zürich','Suisse','VBZ','tb','Zurich'],
  ['Genève','Suisse','TPG','tb','Geneve'],['Bern','Suisse','Bernmobil','tb','Berne'],
  ['Lausanne','Suisse','tl','tbm',''],['Luzern','Suisse','vbl','b','Lucerne'],
  ['Bruxelles','Belgique','STIB / MIVB','tbm','Brussels Brussel'],['Antwerpen','Belgique','De Lijn','tb','Anvers Antwerp'],
  ['Gent','Belgique','De Lijn','tb','Gand Ghent'],['Liège','Belgique','TEC','tb','Liege'],
  ['Charleroi','Belgique','TEC','tb',''],['Luxembourg','Luxembourg','Luxtram / AVL','tb',''],
  ['Amsterdam','Pays-Bas','GVB','tbm',''],['Rotterdam','Pays-Bas','RET','tbm',''],
  ['Den Haag','Pays-Bas','HTM','tb','La Haye The Hague'],['Utrecht','Pays-Bas','U-OV','tb',''],
  ['Eindhoven','Pays-Bas','Hermes','b',''],['Madrid','Espagne','Metro de Madrid / EMT','tbm',''],
  ['Barcelona','Espagne','TMB','tbm','Barcelone'],['València','Espagne','Metrovalencia / EMT','tbm','Valence Valencia'],
  ['Sevilla','Espagne','Metro de Sevilla / Tussam','tbm','Séville'],['Bilbao','Espagne','Metro Bilbao / Bilbobus','tbm',''],
  ['Málaga','Espagne','Metro de Málaga / EMT','tbm','Malaga'],['Zaragoza','Espagne','Tranvía de Zaragoza','tb','Saragosse'],
  ['Lisboa','Portugal','Metropolitano de Lisboa / Carris','tbm','Lisbonne Lisbon'],
  ['Porto','Portugal','Metro do Porto / STCP','tbm',''],
  ['Roma','Italie','ATAC','tbm','Rome'],['Milano','Italie','ATM','tbm','Milan'],
  ['Napoli','Italie','ANM','tbm','Naples'],['Torino','Italie','GTT','tbm','Turin'],
  ['Bologna','Italie','TPER','tb','Bologne'],['Firenze','Italie','Autolinee Toscane / GEST','tb','Florence'],
  ['Venezia','Italie','ACTV','tb','Venise Venice'],['Genova','Italie','AMT','tbm','Gênes Genoa'],
  ['Verona','Italie','ATV','b','Vérone'],['Palermo','Italie','AMAT','tb','Palerme'],
  ['Wien','Autriche','Wiener Linien','tbm','Vienne Vienna'],['Graz','Autriche','Holding Graz','tb',''],
  ['Linz','Autriche','Linz AG','tb',''],['Salzburg','Autriche','Salzburg AG','tb','Salzbourg'],
  ['Innsbruck','Autriche','IVB','tb',''],
  ['Praha','Tchéquie','DPP','tbm','Prague'],['Brno','Tchéquie','DPMB','tb',''],
  ['Ostrava','Tchéquie','DPO','tb',''],['Plzeň','Tchéquie','PMDP','tb','Plzen'],
  ['Warszawa','Pologne','ZTM / Metro Warszawskie','tbm','Varsovie Warsaw'],['Kraków','Pologne','MPK','tb','Cracovie Krakow'],
  ['Wrocław','Pologne','MPK','tb','Wroclaw'],['Poznań','Pologne','MPK','tb','Poznan'],
  ['Gdańsk','Pologne','GAiT','tb','Gdansk'],['Łódź','Pologne','MPK','tb','Lodz'],
  ['Budapest','Hongrie','BKK','tbm',''],['Bratislava','Slovaquie','DPB','tb',''],
  ['Ljubljana','Slovénie','LPP','b',''],['Zagreb','Croatie','ZET','tb',''],
  ['Beograd','Serbie','GSP','tb','Belgrade'],['Sofia','Bulgarie','Metropoliten / CSGM','tbm',''],
  ['București','Roumanie','STB / Metrorex','tbm','Bucarest Bucharest'],['Cluj-Napoca','Roumanie','CTP','tb','Cluj'],
  ['Timișoara','Roumanie','STPT','tb','Timisoara'],['Athina','Grèce','OASA / STASY','tbm','Athènes Athens'],
  ['Thessaloniki','Grèce','OASTH / Metro','tbm','Thessalonique'],['İstanbul','Turquie','İETT / Metro İstanbul','tbm','Istanbul'],
  ['London','Royaume-Uni','TfL (Tube, bus, tram)','tbm','Londres'],['Dublin','Irlande','Dublin Bus / Luas','tb',''],
  ['Edinburgh','Royaume-Uni','Lothian / Edinburgh Trams','tb','Édimbourg'],['Glasgow','Royaume-Uni','First / Subway','bm',''],
  ['Manchester','Royaume-Uni','TfGM Metrolink','tb',''],['Birmingham','Royaume-Uni','TfWM / West Midlands Metro','tb',''],
  ['Leeds','Royaume-Uni','First / Arriva','b',''],['Liverpool','Royaume-Uni','Merseytravel','b',''],
  ['Sheffield','Royaume-Uni','Supertram','tb',''],['Newcastle upon Tyne','Royaume-Uni','Nexus Metro','bm','Newcastle'],
  ['Cardiff','Royaume-Uni','Cardiff Bus','b',''],['Belfast','Royaume-Uni','Translink','b',''],
  ['Stockholm','Suède','SL','tbm',''],['Göteborg','Suède','Västtrafik','tb','Goteborg Gothenburg'],
  ['Malmö','Suède','Skånetrafiken','b','Malmo'],['Oslo','Norvège','Ruter','tbm',''],
  ['Bergen','Norvège','Skyss','tb',''],['København','Danemark','Movia / Metro','tbm','Copenhague Copenhagen Kobenhavn'],
  ['Helsinki','Finlande','HSL','tbm','Helsingfors'],['Tampere','Finlande','Nysse','tb',''],
  ['Turku','Finlande','Föli','b',''],['Tallinn','Estonie','TLT','tb',''],
  ['Rīga','Lettonie','Rīgas satiksme','tb','Riga'],['Vilnius','Lituanie','VVT','tb',''],
  ['Kaunas','Lituanie','Kauno autobusai','tb',''],['Kyiv','Ukraine','Kyivpastrans / Metro','tbm','Kiev'],
  ['Minsk','Biélorussie','Minsktrans / Metro','tbm',''],['Reykjavík','Islande','Strætó','b','Reykjavik']
 ];
 const netMatch = name => {
  const q = plain(name); if (!q) return null;
  return NETS.find(n => plain(n[0]) === q || plain(n[4]).split(' ').includes(q) || plain(n[4]) === q) || null;
 };
 const modesTxt = m => [m && m.includes('t') ? '🚊 tram' : '', m && m.includes('b') ? '🚌 bus' : '', m && m.includes('m') ? '🚇 métro' : ''].filter(Boolean).join(' · ');
 const fmtDate = ts => { const d = new Date(ts); return d.toLocaleDateString('fr-FR') + ' à ' + d.toTimeString().slice(0, 5); };
 function cityInfo() {
  if (T.city) return T.city;
  const me = here();
  if (me && window.Tram829 && Tram829.inZone(me.lat, me.lon))
   return me.lon > 7.802 ? { name: 'Kehl', country: 'Allemagne', net: 'CTS (tram D) + TGO/SWEG', modes: 'tb' }
    : { name: 'Strasbourg', country: 'France', net: 'CTS', modes: 'tb' };
  return null;
 }
 function updatedTxt() {
  if (L.cts) return 'Horaires CTS hors ligne, valables jusqu’au ' + Tram829.until();
  if (L.busy) return 'Chargement du réseau de la ville…';
  if (L.loadedAt) return 'Carte et arrêts mis à jour le ' + fmtDate(L.loadedAt) + ' (OpenStreetMap' + (L.fromCache ? ', gardés dans l’appli' : '') + ')';
  return 'Réseau chargé automatiquement selon ta position';
 }
 function cityHtml() {
  const c = cityInfo();
  if (!c) return '<div class="tb830-city">📍 <b>Ville détectée selon ta position…</b><small>Le réseau tram / bus / métro se charge tout seul.</small></div>';
  return `<div class="tb830-city">📍 <b>${e(c.name)}${c.country ? ' · ' + e(c.country) : ''}</b> — réseau <b>${e(c.net)}</b>${c.modes ? ' · ' + e(modesTxt(c.modes)) : ''}<small>${e(updatedTxt())}</small></div>`;
 }
 // Détection automatique de la ville (OpenStreetMap Nominatim), sans compte.
 // Sans Internet, repli honnête : Strasbourg/Kehl si on est dans la zone CTS.
 function detectCity() {
  const me = here(); if (!me) return;
  const key = me.lat.toFixed(2) + ',' + me.lon.toFixed(2);
  if (key === T.cityKey || T.cityBusy) return;
  T.cityKey = key; T.cityBusy = true;
  const done = c => {
   T.cityBusy = false;
   if (c) T.city = c;
   const el = document.querySelector('.tb830-city');
   if (el) el.outerHTML = cityHtml();
   else if (!T.q && !T.drawer) redraw();
  };
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 7000) : 0;
  fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=fr&lat=' + me.lat + '&lon=' + me.lon,
   ctrl ? { signal: ctrl.signal } : undefined)
   .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
   .then(j => {
    clearTimeout(timer);
    const a = (j && j.address) || {};
    const name = a.city || a.town || a.village || a.municipality || a.county || '';
    if (!name) { done(null); return; }
    const hit = netMatch(name);
    done(hit ? { name: hit[0], country: hit[1], net: hit[2], modes: hit[3] }
     : { name, country: a.country || '', net: 'réseau local', modes: '' });
   })
   .catch(() => { clearTimeout(timer); done(null); });
 }

 // ---------- Horaires : « dans X min » + heure (prévus CTS, pas temps réel) ----------
 const whenTxt = x => x.t <= 0 ? 'à l’arrêt · ' + x.at
  : x.t < 60 ? 'dans ' + x.t + ' min · ' + x.at
  : 'dans ' + Math.floor(x.t / 60) + ' h ' + String(x.t % 60).padStart(2, '0') + ' · ' + x.at;
 function boardHtml(s, max, refs, heads) {
  if (!window.Tram829) return '';
  const B = Tram829.board(s).filter(g => (T.transport === 'tout' || group(g) === T.transport)
   && (!refs || refs.includes(g.ref))
   && (!heads || !heads.length || heads.some(h => plain(g.head).includes(plain(h)) || plain(h).includes(plain(g.head))))).slice(0, max || 20);
  if (!B.length) return '<div class="tb830-mut tb830-pad">Plus de passage prévu dans les 2 heures.</div>';
  return B.map(g => `<div class="tb830-pass">${badge(g)}<span class="tb830-pass-dir">→ ${e(g.head)}</span><span class="tb830-pass-when">${g.next.map(x => '<b>' + e(whenTxt(x)) + '</b>').join('<br>')}</span></div>`).join('');
 }
 const srcNote = () => {
  if (L.cts) return `Horaires <b>prévus</b> CTS (données officielles intégrées à l’appli, sans internet), valables jusqu’au ${e(Tram829.until())}. <b>Pas de temps réel</b> : sans jeton CTS, aucun passage en direct n’est inventé.${Tram829.expired() ? ' ⚠ Horaires périmés : mets l’appli à jour.' : ''}`;
  const c = cityInfo();
  const hor = T.hor.status === 'ok' ? `Horaires chargés automatiquement depuis les <b>GTFS officiels ouverts</b> du réseau (Transitous, mis à jour en continu${T.hor.at ? ', chargés à ' + new Date(T.hor.at).toTimeString().slice(0, 5) : ''}) : temps réel quand le réseau le publie, sinon horaires prévus.`
   : T.hor.status === 'error' ? 'Horaires GTFS injoignables ici (pas d’Internet ou réseau non couvert) : carte et arrêts OpenStreetMap, <b>aucun horaire inventé</b>.'
   : 'Horaires des GTFS officiels ouverts du réseau en cours de chargement…';
  return `Carte, lignes et arrêts de <b>${e(c ? c.name : 'ta ville')}</b> chargés automatiquement, mis à jour à l’ouverture, quand tu changes de ville et quand les données ont plus d’un jour. ${hor} Strasbourg CTS reste le repli hors ligne avec horaires.`;
 };


 // ---------- Horaires des autres villes : GTFS ouverts des réseaux ----------
 // Transitous regroupe les flux GTFS officiels ouverts des réseaux d'Europe
 // (IDFM Paris, TCL Lyon, STIB Bruxelles, BVG Berlin…) et les sert sans clé,
 // mis à jour en continu ; temps réel quand le réseau le publie, sinon
 // horaires prévus. Strasbourg garde ses horaires CTS hors ligne en repli.
 const modeGroup = m => m === 'SUBWAY' ? 'metro' : (m === 'TRAM' || m === 'LIGHT_RAIL') ? 'tram'
  : (m === 'BUS' || m === 'COACH' || m === 'TROLLEYBUS') ? 'bus' : null;
 function fetchJson(url, ms) {
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), ms || 12000) : 0;
  return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
   .then(r => { clearTimeout(timer); return r.ok ? r.json() : Promise.reject(new Error(r.status)); })
   .catch(err => { clearTimeout(timer); throw err; });
 }
 const heureTz = (iso, tz) => {
  try { return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz || undefined }).format(new Date(iso)); }
  catch (err) { return String(iso).slice(11, 16); }
 };
 function horWhen(x, tz) {
  const dep = x.place && (x.place.departure || x.place.scheduledDeparture);
  if (!dep) return '';
  const t = Math.round((new Date(dep) - Date.now()) / 60000);
  const at = heureTz(dep, tz);
  return (t <= 0 ? 'à l’arrêt' : t < 60 ? 'dans ' + t + ' min' : 'dans ' + Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0')) + ' · ' + at;
 }
 function horBoardHtml(times, tz, max) {
  const G = new Map();
  (times || []).forEach(x => {
   const g = modeGroup(x.mode); if (!g) return;
   if (T.transport !== 'tout' && g !== T.transport) return;
   const k = (x.routeShortName || x.displayName || '?') + '|' + (x.headsign || '') + '|' + g;
   const cur = G.get(k) || { ref: x.routeShortName || x.displayName || '?', head: x.headsign || '', mode: g === 'metro' ? 'subway' : g,
    col: x.routeColor ? '#' + x.routeColor : '#888', txt: x.routeTextColor ? '#' + x.routeTextColor : '#fff', next: [], rt: false };
   if (cur.next.length < 3) cur.next.push(x);
   if (x.realTime) cur.rt = true;
   G.set(k, cur);
  });
  const B = [...G.values()].slice(0, max || 12);
  if (!B.length) return '<div class="tb830-mut tb830-pad">Plus de passage prévu pour ce filtre dans les prochaines heures.</div>';
  return B.map(g => `<div class="tb830-pass">${badge(g)}<span class="tb830-pass-dir">→ ${e(g.head)}${g.rt ? ' <small class="tb830-rt">temps réel</small>' : ''}</span><span class="tb830-pass-when">${g.next.map(x => '<b>' + e(horWhen(x, tz)) + '</b>').join('<br>')}</span></div>`).join('');
 }
 const refreshSide = () => {
  const side = document.getElementById('tb830side');
  if (!side || T.drawer) return;
  const sc = side.querySelector('.tb830-scroll'), top = sc ? sc.scrollTop : 0;
  side.innerHTML = sideHtml();
  const sc2 = side.querySelector('.tb830-scroll'); if (sc2) sc2.scrollTop = top;
 };
 function stopTimes(id, n) {
  return fetchJson('https://api.transitous.org/api/v1/stoptimes?stopId=' + encodeURIComponent(id) + '&n=' + (n || 16))
   .then(j => ({ times: (j && j.stopTimes) || [], tz: j && j.place && j.place.tz }));
 }
 function loadNearHoraires(force) {
  if (L.cts) return;
  const me = here(); if (!me) return;
  const key = me.lat.toFixed(3) + ',' + me.lon.toFixed(3);
  if (!force && T.hor.key === key && Date.now() - T.hor.at < 60000) return;
  if (T.hor.status === 'loading' && T.hor.key === key) return;
  T.hor = { key, status: 'loading', near: T.hor.near, at: Date.now() };
  const bbox = 'min=' + (me.lat - 0.012) + ',' + (me.lon - 0.018) + '&max=' + (me.lat + 0.012) + ',' + (me.lon + 0.018);
  fetchJson('https://api.transitous.org/api/v1/map/stops?' + bbox)
   .then(stops => {
    const byName = new Map();
    (stops || []).filter(x => (x.modes || []).some(m => modeGroup(m)))
     .map(x => Object.assign({}, x, { d: havKm(me.lat, me.lon, x.lat, x.lon) }))
     .sort((a, b) => a.d - b.d)
     .forEach(x => { const k = plain(x.name); if (!byName.has(k)) byName.set(k, []); byName.get(k).push(x); });
    const picks = [...byName.values()].slice(0, 3);
    return Promise.all(picks.map(ids => {
     const tryId = i => i >= ids.length ? Promise.resolve({ times: [], tz: ids[0].tz })
      : stopTimes(ids[i].parentId || ids[i].stopId, 16)
        .then(r => r.times.length ? r : tryId(i + 1)).catch(() => tryId(i + 1));
     return tryId(0).then(r => ({ name: ids[0].name, ll: [ids[0].lat, ids[0].lon], d: ids[0].d, times: r.times, tz: r.tz || ids[0].tz }));
    }));
   })
   .then(near => { T.hor = { key, status: 'ok', near: near.filter(n => n.times.length), at: Date.now() }; refreshSide(); })
   .catch(() => { T.hor = { key, status: 'error', near: [], at: Date.now() }; refreshSide(); });
 }
 function loadStopHoraires(name, ll) {
  if (L.cts || !name) return;
  const key = plain(name) + '|' + (ll ? ll[0].toFixed(3) + ',' + ll[1].toFixed(3) : '');
  if (T.horStop.key === key && (T.horStop.status === 'loading' || Date.now() - (T.horStop.at || 0) < 60000)) return;
  T.horStop = { key, status: 'loading', times: [], tz: '', at: Date.now() };
  const c = cityInfo();
  fetchJson('https://api.transitous.org/api/v1/geocode?text=' + encodeURIComponent(name + (c ? ' ' + c.name : '')))
   .then(j => {
    const stops = (j || []).filter(x => x.type === 'STOP');
    stops.sort((a, b) => (ll ? havKm(ll[0], ll[1], a.lat, a.lon) - havKm(ll[0], ll[1], b.lat, b.lon) : 0));
    const pick = stops.find(x => !ll || havKm(ll[0], ll[1], x.lat, x.lon) < 1.5) || stops[0];
    if (!pick) return Promise.reject(new Error('arrêt introuvable'));
    return stopTimes(pick.id, 24);
   })
   .then(r => { T.horStop = { key, status: 'ok', times: r.times, tz: r.tz, at: Date.now() }; refreshSide(); })
   .catch(() => { T.horStop = { key, status: 'error', times: [], tz: '', at: Date.now() }; refreshSide(); });
 }
 // Trajet complet avec correspondances (GTFS ouverts, Transitous).
 function loadPlan(A, B) {
  const key = plain(A.n) + '>' + plain(B.n);
  if (T.plan.key === key && (T.plan.status === 'loading' || Date.now() - (T.plan.at || 0) < 60000)) return;
  T.plan = { key, status: 'loading', its: [], at: Date.now() };
  const u = 'https://api.transitous.org/api/v1/plan?fromPlace=' + encodeURIComponent(A.ll[0] + ',' + A.ll[1])
   + '&toPlace=' + encodeURIComponent(B.ll[0] + ',' + B.ll[1]) + '&numItineraries=3&transitModes=TRAM,BUS,SUBWAY,LIGHT_RAIL,COACH';
  fetchJson(u, 20000)
   .then(j => { T.plan = { key, status: 'ok', its: (j && j.itineraries) || [], at: Date.now() }; refreshSide(); })
   .catch(() => { T.plan = { key, status: 'error', its: [], at: Date.now() }; refreshSide(); });
 }
 function planHtml(A, B) {
  loadPlan(A, B);
  if (T.plan.status === 'loading') return '<p class="tb830-mut">Recherche du meilleur trajet (GTFS ouverts du réseau)…</p>';
  if (T.plan.status === 'error' || !T.plan.its.length)
   return '<p class="tb830-mut">Trajet complet injoignable ici (pas d’Internet ou pas d’itinéraire trouvé) : rien n’est inventé.</p>';
  return T.plan.its.slice(0, 3).map(it => {
   const legs = (it.legs || []).filter(l => l.mode !== 'WALK' || (l.duration || 0) > 120);
   return `<div class="tb830-itin"><b>${e(heureTz(it.startTime))} → ${e(heureTz(it.endTime))}</b> · ${Math.round((it.duration || 0) / 60)} min · ${it.transfers ? it.transfers + ' correspondance' + (it.transfers > 1 ? 's' : '') : 'direct'}
    ${legs.map(l => l.mode === 'WALK'
     ? `<div class="tb830-leg">🚶 À pied ${Math.max(1, Math.round((l.duration || 0) / 60))} min</div>`
     : `<div class="tb830-leg">${badge({ ref: l.routeShortName || l.displayName || '?', mode: modeGroup(l.mode) === 'metro' ? 'subway' : modeGroup(l.mode), col: l.routeColor ? '#' + l.routeColor : '#888', txt: l.routeTextColor ? '#' + l.routeTextColor : '#fff' })}
        <span><b>${e(l.from && l.from.name || '')}</b> ${e(heureTz(l.from && l.from.departure))} → <b>${e(l.to && l.to.name || '')}</b> ${e(heureTz(l.to && l.to.arrival))}<small>direction ${e(l.headsign || '')}${l.realTime ? ' · temps réel' : ''}</small></span></div>`).join('')}
   </div>`;
  }).join('');
 }

 // ---------- Arrêts : proches, recherche, lignes qui desservent ----------
 function osmStops() {
  const me = here(), M = new Map();
  visLines().forEach(x => (x.stops || []).forEach(s => {
   if (!s.n || !s.ll) return;
   const k = plain(s.n) + '|' + s.ll[0].toFixed(3) + ',' + s.ll[1].toFixed(3);
   const cur = M.get(k) || { n: s.n, ll: s.ll, lines: [], d: me ? havKm(me.lat, me.lon, s.ll[0], s.ll[1]) : 999 };
   if (!cur.lines.some(y => y.k === x.k)) cur.lines.push(x);
   M.set(k, cur);
  }));
  return [...M.values()].sort((a, b) => a.d - b.d);
 }
 function ctsStops() {
  const D = window.Tram829 && Tram829.data(); if (!D) return [];
  const me = here(), M = new Map();
  D.stops.forEach((s, i) => {
   const n = D.names[s[2]], d = me ? havKm(me.lat, me.lon, s[0], s[1]) : 999;
   const cur = M.get(n);
   if (!cur || d < cur.d) M.set(n, { n, s: i, ll: [s[0], s[1]], d });
  });
  return [...M.values()].sort((a, b) => a.d - b.d);
 }
 const allStops = () => L.cts ? ctsStops() : osmStops();
 function searchResults() {
  const q = plain(T.q); if (!q) return { lines: [], stops: [], dests: [] };
  const lines = visLines().filter(x => plain(x.ref) === q || plain(x.ref).startsWith(q) || plain(x.name).includes(q)).slice(0, 12);
  const stops = allStops().filter(s => plain(s.n).includes(q))
   .sort((a, b) => (plain(a.n).startsWith(q) ? 0 : 1) - (plain(b.n).startsWith(q) ? 0 : 1) || a.d - b.d).slice(0, 14);
  const dests = [];
  visLines().forEach(x => (x.dirs || []).forEach(d => { if (plain(d).includes(q) && dests.length < 10) dests.push({ x, d }); }));
  return { lines, stops, dests };
 }
 // Trajet : « de Homme de Fer à Gare Centrale », « Homme de Fer → Kehl »…
 function parseTrip(q) {
  const m = String(q || '').match(/^\s*de\s+(.+?)\s+(?:à|a)\s+(.+)$/i)
   || String(q || '').match(/^\s*(.+?)\s*(?:→|->| vers )\s*(.+)$/i);
  return m ? { from: m[1].trim(), to: m[2].trim() } : null;
 }
 const findStop = name => {
  const q = plain(name), all = allStops();
  return all.find(s => plain(s.n) === q) || all.find(s => plain(s.n).includes(q)) || null;
 };
 const linesAt = stopName => visLines().filter(x => (x.stops || []).some(s => plain(s.n) === plain(stopName)));
 function tripHtml(trip) {
  const A = findStop(trip.from), B = findStop(trip.to);
  if (!A || !B) return `<div class="tb830-scroll">${cityHtml()}<b class="tb830-h">Trajet « ${e(trip.from)} → ${e(trip.to)} »</b>
   <p class="tb830-mut">${!A ? 'Arrêt de départ « ' + e(trip.from) + ' » introuvable dans ce réseau.' : 'Arrêt d’arrivée « ' + e(trip.to) + ' » introuvable dans ce réseau.'} Essaie le nom exact d’un arrêt, par exemple « de Homme de Fer à Gare Centrale ».</p></div>`;
  const direct = linesAt(A.n).filter(x => linesAt(B.n).some(y => y.k === x.k));
  return `<div class="tb830-scroll">${cityHtml()}
   <b class="tb830-h">🧭 ${e(A.n)} → ${e(B.n)}</b>
   ${direct.length ? `<p class="tb830-mut">Ligne${direct.length > 1 ? 's' : ''} directe${direct.length > 1 ? 's' : ''}, sans changement :</p>
    <div class="tb830-badges">${direct.map(lineBtn).join('')}</div>
    ${L.cts && A.s != null ? `<b class="tb830-h">Prochains départs de ${e(A.n)} vers ${e(B.n)}</b>${boardHtml(A.s, 10, direct.map(x => x.ref),
      direct.map(x => { const names = (x.stops || []).map(s2 => s2.n); const ia = names.findIndex(n => plain(n) === plain(A.n)), ib = names.findIndex(n => plain(n) === plain(B.n));
       return ia >= 0 && ib >= 0 ? (ia < ib ? names[names.length - 1] : names[0]) : ''; }).filter(Boolean))}` : planHtml(A, B)}
    <button type="button" class="tb830-stoprow" data-act="${L.cts && B.s != null ? 'tb830:stop:' + B.s : 'tb830:stoposm:' + encodeURIComponent(B.n) + '|' + B.ll[0] + ',' + B.ll[1]}"><span class="tb830-stopdot">🏁</span><span class="tb830-stoptxt"><b>Arrivée : ${e(B.n)}</b><small>${e(kmTxt(B.d))} de toi</small></span><span class="tb830-chev">›</span></button>`
   : `<p class="tb830-mut">Pas de ligne directe entre ces deux arrêts. Voici les trajets avec correspondances, calculés depuis les GTFS ouverts du réseau :</p>${planHtml(A, B)}
    <div class="tb830-lab">Au départ de ${e(A.n)}</div><div class="tb830-badges">${linesAt(A.n).map(lineBtn).join('') || '<span class="tb830-mut">Aucune ligne connue.</span>'}</div>
    <div class="tb830-lab">Pour arriver à ${e(B.n)}</div><div class="tb830-badges">${linesAt(B.n).map(lineBtn).join('') || '<span class="tb830-mut">Aucune ligne connue.</span>'}</div>`}
   <p class="tb830-src">${srcNote()}</p></div>`;
 }
 // Adresse : géocodage OpenStreetMap, puis arrêts les plus proches de l’adresse.
 function searchAddress() {
  const q = T.q.trim(); if (!q || T.addrBusy) return;
  T.addrBusy = true; T.addrResults = null; redraw();
  const me = here();
  const vb = me ? '&viewbox=' + (me.lon - 0.6) + ',' + (me.lat + 0.45) + ',' + (me.lon + 0.6) + ',' + (me.lat - 0.45) : '';
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : 0;
  fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=fr' + vb + '&q=' + encodeURIComponent(q),
   ctrl ? { signal: ctrl.signal } : undefined)
   .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
   .then(j => { clearTimeout(timer); T.addrBusy = false; T.addrResults = (j || []).map(x => ({ name: x.display_name, ll: [+x.lat, +x.lon] })); redraw(); })
   .catch(() => { clearTimeout(timer); T.addrBusy = false; T.addrResults = []; safe(() => toast('📍 Adresse injoignable ici (pas d’Internet ?) : la recherche d’arrêt et de ligne marche sans réseau à Strasbourg.')); redraw(); });
 }
 function addrHtml() {
  const a = T.addr, me = here();
  let near = '';
  if (L.cts && window.Tram829) {
   near = Tram829.nearest(a.ll[0], a.ll[1], 3).map(n =>
    `<div class="tb830-near"><button type="button" class="tb830-nearname" data-act="tb830:stop:${n.s}">${e(n.n)} <small>${e(kmTxt(n.d))} de l’adresse ›</small></button>${boardHtml(n.s, 3)}</div>`).join('');
  } else {
   near = osmStops().map(s => Object.assign({}, s, { d: havKm(a.ll[0], a.ll[1], s.ll[0], s.ll[1]) }))
    .sort((x, y) => x.d - y.d).slice(0, 6).map(stopBtn).join('');
  }
  return `<div class="tb830-fiche-h"><button type="button" class="tb830-chip" data-act="tb830:back">‹ Arrêts</button><b>📍 Adresse</b></div>
   <div class="tb830-mut tb830-pad">${e(a.name)}${me ? ' · ' + e(kmTxt(havKm(me.lat, me.lon, a.ll[0], a.ll[1]))) + ' de toi' : ''}</div>
   <div class="tb830-scroll"><b class="tb830-h">🚏 Arrêts les plus proches</b>${near || '<p class="tb830-mut">Aucun arrêt connu près de cette adresse.</p>'}
   <p class="tb830-src">${srcNote()}</p></div>`;
 }
 const stopBtn = s => L.cts
  ? `<button type="button" class="tb830-stoprow" data-act="tb830:stop:${s.s}"><span class="tb830-stopdot">🚏</span><span class="tb830-stoptxt"><b>${e(s.n)}</b><small>${e(kmTxt(s.d))} de toi</small></span><span class="tb830-chev">›</span></button>`
  : `<button type="button" class="tb830-stoprow" data-act="tb830:stoposm:${encodeURIComponent(s.n)}|${s.ll[0]},${s.ll[1]}"><span class="tb830-stopdot">🚏</span><span class="tb830-stoptxt"><b>${e(s.n)}</b><small>${e(kmTxt(s.d))} de toi · ${(s.lines || []).map(x => e(x.ref)).join(' · ')}</small></span><span class="tb830-chev">›</span></button>`;

 // ---------- Panneau de droite ----------
 function sideHtml() {
  const lines = visLines(), sel = selLine();
  if (T.q.trim()) {
   const trip = parseTrip(T.q);
   if (trip) return tripHtml(trip);
   const R = searchResults();
   const addrBlock = T.addrBusy ? '<p class="tb830-mut">Recherche de l’adresse…</p>'
    : T.addrResults ? (T.addrResults.length
      ? `<b class="tb830-h">Adresses</b>` + T.addrResults.map((a, i) => `<button type="button" class="tb830-stoprow" data-act="tb830:addrpick:${i}"><span class="tb830-stopdot">📍</span><span class="tb830-stoptxt"><b>${e(a.name.split(',')[0])}</b><small>${e(a.name)}</small></span><span class="tb830-chev">›</span></button>`).join('')
      : '<p class="tb830-mut">Aucune adresse trouvée avec ce texte.</p>')
    : `<button type="button" class="tb830-chip tb830-addrbtn" data-act="tb830:addr">📍 Chercher cette adresse</button>`;
   if (!R.lines.length && !R.stops.length && !R.dests.length)
    return `<div class="tb830-scroll">${cityHtml()}<b class="tb830-h">Aucun arrêt ni ligne pour « ${e(T.q.trim())} »</b>
     <p class="tb830-mut">Essaie un arrêt (Homme de Fer…), une ligne (A, 10…), une destination (Kehl…), un trajet (« de Homme de Fer à Gare Centrale ») ou une adresse.</p>${addrBlock}</div>`;
   return `<div class="tb830-scroll">${cityHtml()}
    ${R.lines.length ? `<b class="tb830-h">Lignes</b><div class="tb830-badges">${R.lines.map(lineBtn).join('')}</div>` : ''}
    ${R.dests.length ? `<b class="tb830-h">Destinations</b>${R.dests.map(({ x, d }) => `<button type="button" class="tb830-stoprow" data-act="tb830:line:${encodeURIComponent(x.k)}">${badge(x)}<span class="tb830-stoptxt"><b>${e(d)}</b><small>Ligne ${e(x.ref)} · ${e(x.name || '')}</small></span><span class="tb830-chev">›</span></button>`).join('')}` : ''}
    ${R.stops.length ? `<b class="tb830-h">Arrêts</b>${R.stops.map(stopBtn).join('')}` : ''}
    ${addrBlock}
   </div>`;
  }
  if (T.addr) return addrHtml();
  if (T.stop != null || T.stopName) {
   const name = L.cts && T.stop != null ? Tram829.name(T.stop) : T.stopName;
   const me = here(), d = me && T.stopLL ? havKm(me.lat, me.lon, T.stopLL[0], T.stopLL[1]) : null;
   return `<div class="tb830-fiche-h"><button type="button" class="tb830-chip" data-act="tb830:back">‹ Arrêts</button><b>🚏 ${e(name)}</b></div>
    <div class="tb830-mut tb830-pad">${d != null ? e(kmTxt(d)) + ' de toi · ' : ''}${'Prochains passages, toutes directions · ' + new Date().toTimeString().slice(0, 5)}</div>
    <div class="tb830-scroll">${L.cts && T.stop != null ? boardHtml(T.stop) :
     `${T.horStop.status === 'ok' && T.horStop.times.length ? horBoardHtml(T.horStop.times, T.horStop.tz, 16)
       : T.horStop.status === 'loading' ? '<p class="tb830-mut">Chargement des prochains passages (GTFS ouverts du réseau)…</p>'
       : '<p class="tb830-mut">Prochains passages injoignables ici (pas d’Internet ou arrêt non couvert par les GTFS ouverts) : aucun horaire inventé.</p>'}
      ${T.stopLines && T.stopLines.length ? `<div class="tb830-lab">Lignes à cet arrêt</div><div class="tb830-badges">${sortLines(T.stopLines).map(lineBtn).join('')}</div>` : ''}`}
    </div>
    <p class="tb830-src">${srcNote()}</p>`;
  }
  if (sel) {
   return `<div class="tb830-fiche-h">${badge(sel, true)}<b class="tb830-linename">${e(sel.name || ('Ligne ' + sel.ref))}</b><button type="button" class="tb830-chip" data-act="tb830:line:" aria-label="Voir toutes les lignes">✕</button></div>
    <div class="tb830-mut tb830-pad">${(sel.dirs || []).map(e).join(' / ')}${sel.dirs && sel.dirs.length ? ' · ' : ''}${(sel.stops || []).length} arrêts · touche un arrêt pour ses horaires</div>
    <div class="tb830-scroll">${(sel.stops || []).map((s, i) => L.cts && s.s != null
     ? `<button type="button" class="tb830-stoprow" data-act="tb830:stop:${s.s}"><span class="tb830-dot" style="background:${e(sel.col)}"></span><span class="tb830-stoptxt"><b>${e(s.n)}</b></span><span class="tb830-chev">›</span></button>`
     : `<button type="button" class="tb830-stoprow" data-act="tb830:stoposm:${encodeURIComponent(s.n || 'Arrêt')}|${s.ll[0]},${s.ll[1]}"><span class="tb830-dot" style="background:${e(sel.col)}"></span><span class="tb830-stoptxt"><b>${e(s.n || 'Arrêt sans nom')}</b></span><span class="tb830-chev">›</span></button>`).join('')}</div>
    <p class="tb830-src">${srcNote()}</p>`;
  }
  const me = here();
  let nearHtml = '';
  if (L.busy) nearHtml = '<b class="tb830-h">Chargement des lignes…</b>';
  else if (L.err) nearHtml = `<b class="tb830-h">Lignes injoignables</b><p class="tb830-warn">${e(L.err)}</p><button type="button" class="tb830-chip" data-act="tb830:reload">↻ Réessayer</button>`;
  else if (L.cts && me) {
   const near = Tram829.nearest(me.lat, me.lon, 3);
   nearHtml = `<b class="tb830-h">🚏 Arrêts près de toi</b>` + near.map(n =>
    `<div class="tb830-near"><button type="button" class="tb830-nearname" data-act="tb830:stop:${n.s}">${e(n.n)} <small>${e(kmTxt(n.d))} ›</small></button>${boardHtml(n.s, 3)}</div>`).join('');
  } else if (me && (lines.length || T.hor.near.length)) {
   loadNearHoraires();
   if (T.hor.status === 'ok' && T.hor.near.length) {
    nearHtml = `<b class="tb830-h">🚏 Arrêts près de toi</b>` + T.hor.near.map(n =>
     `<div class="tb830-near"><button type="button" class="tb830-nearname" data-act="tb830:stoposm:${encodeURIComponent(n.name)}|${n.ll[0]},${n.ll[1]}">${e(n.name)} <small>${e(kmTxt(n.d))} ›</small></button>${horBoardHtml(n.times, n.tz, 3)}</div>`).join('');
   } else {
    const near = osmStops().slice(0, 5);
    nearHtml = `<b class="tb830-h">🚏 Arrêts près de toi</b>`
     + (T.hor.status === 'loading' ? '<p class="tb830-mut">Chargement des horaires du réseau (GTFS ouverts)…</p>' : '')
     + near.map(stopBtn).join('');
   }
  }
  const trams = lines.filter(x => group(x) === 'tram'), metros = lines.filter(x => group(x) === 'metro'), bus = lines.filter(x => group(x) === 'bus');
  const c = cityInfo();
  const empty = !lines.length && !L.busy && !L.err && (L.lines || []).length
   ? `<b class="tb830-h">${T.transport === 'metro' ? '🚇 Pas de métro' : T.transport === 'tram' ? '🚊 Pas de tram' : '🚌 Pas de bus'} à ${e(c ? c.name : 'cet endroit')}</b>
      <p class="tb830-mut">Ce filtre ne donne aucune ligne ici. Reviens à « Tout » dans les Filtres pour tout voir.</p>
      <button type="button" class="tb830-chip" data-act="tb830:transport:tout">🌍 Tout afficher</button>` : '';
  return `<div class="tb830-scroll">${cityHtml()}${empty || nearHtml}
   ${lines.length ? `<b class="tb830-h">Lignes <small class="tb830-mut">${lines.length} affichée${lines.length > 1 ? 's' : ''}${T.transport === 'tram' ? ' · tram seulement' : T.transport === 'bus' ? ' · bus seulement' : T.transport === 'metro' ? ' · métro seulement' : ''}</small></b>
   ${trams.length ? `<div class="tb830-lab">🚊 Tram</div><div class="tb830-badges">${trams.map(lineBtn).join('')}</div>` : ''}
   ${metros.length ? `<div class="tb830-lab">🚇 Métro</div><div class="tb830-badges">${metros.map(lineBtn).join('')}</div>` : ''}
   ${bus.length ? `<div class="tb830-lab">🚌 Bus</div><div class="tb830-badges">${bus.map(lineBtn).join('')}</div>` : ''}` : ''}
   <p class="tb830-src">${srcNote()}</p></div>`;
 }

 // ---------- Tiroir Filtres : le tram et le bus sont ici, pas en haut ----------
 function drawerHtml() {
  if (!T.drawer) return '';
  const chip = (v, txt) => `<button type="button" class="tb830-fchip${T.transport === v ? ' on' : ''}" data-act="tb830:transport:${v}" aria-pressed="${T.transport === v}">${txt}</button>`;
  return `<div class="tb830-drawer" role="dialog" aria-label="Filtres Tram et bus">
   <div class="tb830-drawer-h"><b>Filtres</b><button type="button" class="tb830-x" data-act="tb830:filters" aria-label="Fermer les filtres">✕</button></div>
   <div class="tb830-fsec">Transport</div>
   <p class="tb830-fnote"><b>Par défaut, « Tout » : rien n’est filtré</b>, tram, bus et métro s’affichent ensemble.</p>
   <div class="tb830-fcol">${chip('tout', '🌍 Tout — tram, bus et métro')}${chip('tram', '🚊 Tram seulement')}${chip('bus', '🚌 Bus seulement')}${chip('metro', '🚇 Métro seulement')}</div>
   <div class="tb830-fsec">Ville et réseau (automatique)</div>
   ${cityHtml()}
   <p class="tb830-fnote">La ville et son réseau sont détectés selon ta position GPS, partout en Europe : Strasbourg CTS par défaut, Kehl, Paris, Lyon, Bruxelles… Le réseau se charge tout seul à l’ouverture, quand tu changes de ville et quand les données ont plus d’un jour.</p>
   ${L.cts ? '' : `<div class="tb830-fsec">Rayon autour de toi</div>
   <div class="tb830-frow">${[3, 8, 15].map(r => `<button type="button" class="tb830-fchip${L.radius === r ? ' on' : ''}" data-act="tb830:radius:${r}" aria-pressed="${L.radius === r}">${r} km</button>`).join('')}</div>`}
   <div class="tb830-frow"><button type="button" class="tb830-fchip" data-act="tb830:reload">↻ Mettre à jour le réseau maintenant</button></div>
   <p class="tb830-fnote">${srcNote()}</p>
   <button type="button" class="tb830-see" data-act="tb830:filters">Voir les lignes</button>
  </div>`;
 }

 function page(p) {
  lastP = p;
  detectCity();
  loadNearHoraires();
  const me0 = here();
  const moved = me0 && L.at && havKm(me0.lat, me0.lon, L.at[0], L.at[1]) > 3;
  const stale = L.lines && L.loadedAt && Date.now() - L.loadedAt > 86400000 && !L.cts;
  if ((!L.lines && !L.busy && !L.err) || ((moved || stale) && !L.busy)) {
   if (moved || stale) { L.lines = null; L.err = ''; T.sel = null; T.stop = null; T.stopName = ''; T.addr = null; drawnKey = ''; }
   setTimeout(() => safe(() => window.Lignes821.load(false)), 0);
  }
  setTimeout(mountMap, 0);
  const n = T.transport === 'tout' ? 0 : 1;
  return `<div class="tb830" style="--tb-txt:${p.txt};--tb-mut:${p.mut};--tb-card:${p.card};--tb-card2:${p.card2};--tb-acc:${p.acc}">
   <div class="tb830-head">
    <button type="button" class="tb830-back retour830btn" data-act="retour830" aria-label="Retour vers Route">‹ Retour</button>
    <b class="tb830-title">🚊 <span>Tram et bus</span></b>
    <button type="button" class="tb830-filters" data-act="tb830:filters" aria-expanded="${T.drawer}">Filtres ⌄${n ? ' <i>' + n + '</i>' : ''}</button>
    <div class="tb830-searchwrap">
     <span class="tb830-search-ic" aria-hidden="true">🔎</span>
     <input id="tb830q" type="search" autocomplete="off" maxlength="80" value="${e(T.q)}"
      placeholder="Arrêt, ligne, destination, trajet, adresse…" aria-label="Chercher un arrêt, une ligne, une destination, un trajet ou une adresse">
     ${T.q ? '<button type="button" class="tb830-clear" data-act="tb830:clear" aria-label="Effacer la recherche">✕</button>' : ''}
     <button type="button" class="tb830-mic${T.voice ? ' listening' : ''}" data-act="tb830:voice" aria-pressed="${T.voice}" aria-label="Dicter la recherche" title="Dicter"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>
    </div>
   </div>
   <div class="tb830-grid">
    <div class="tb830-mapwrap${T.night ? ' night' : ''}${T.style === 'sat' ? ' sat' : ''}"><div id="tb830map" class="tb830-map"></div>
     <div class="tb830-mapctl${T.mapCtl ? ' open' : ''}" role="group" aria-label="Contrôles de la carte">
      <button type="button" class="tb830-ctl tb830-ctl-toggle" data-act="tb830:map:ctl" aria-expanded="${T.mapCtl}" aria-label="${T.mapCtl ? 'Fermer les boutons de la carte' : 'Ouvrir les boutons de la carte : boussole, recentrer, satellite, nuit, trafic'}" title="${T.mapCtl ? 'Fermer' : 'Boutons de la carte'}">${T.mapCtl ? '✕' : '🗺️'}</button>
      <div class="tb830-ctl-list">
       <button type="button" class="tb830-ctl" data-act="tb830:map:north" aria-label="Boussole : nord en haut" title="Nord en haut"><span class="tb830-ctl-lab">Nord</span><span>🧭</span><small>N</small></button>
       <button type="button" class="tb830-ctl" data-act="tb830:map:me" aria-label="Recentrer sur ma position" title="Recentrer sur ma position"><span class="tb830-ctl-lab">Recentrer</span><span>🎯</span></button>
       <button type="button" class="tb830-ctl${T.style === 'sat' ? ' on' : ''}" data-act="tb830:map:sat" aria-pressed="${T.style === 'sat'}" aria-label="${T.style === 'sat' ? 'Revenir au plan' : 'Vue satellite'}" title="${T.style === 'sat' ? 'Plan' : 'Satellite'}"><span class="tb830-ctl-lab">${T.style === 'sat' ? 'Plan' : 'Satellite'}</span><span class="tb830-ctl-ic">${T.style === 'sat' ? '🗺️' : '🛰️'}</span></button>
       <button type="button" class="tb830-ctl${T.night ? ' on' : ''}" data-act="tb830:map:night" aria-pressed="${T.night}" aria-label="Mode nuit de la carte" title="Mode nuit"><span class="tb830-ctl-lab">Nuit</span><span>🌙</span></button>
       <button type="button" class="tb830-ctl${T.traffic ? ' on' : ''}" data-act="tb830:map:traffic" aria-pressed="${T.traffic}" aria-label="Trafic (si les données sont disponibles)" title="Trafic"><span class="tb830-ctl-lab">Trafic</span><span>🚦</span></button>
      </div>
     </div>
    </div>
    <div class="tb830-side" id="tb830side">${sideHtml()}</div>
   </div>
   ${drawerHtml()}
  </div>`;
 }

 // ---------- Carte Leaflet fluide et tactile, sans +/− ----------
 let map = null, layer = null, baseLayer = null, trafficLayer = null, drawnKey = '', mapView = null, meDot = null, meAcc = null, mapRO = null;
 const tomtomKey = () => safe(() => String(store.get('tomtomKey740', '') || '').trim(), '');
 function applyBase() {
  if (!map || typeof L === 'undefined' || !window.L) return;
  const Leaf = window.L;
  if (baseLayer) { safe(() => map.removeLayer(baseLayer)); baseLayer = null; }
  if (trafficLayer) { safe(() => map.removeLayer(trafficLayer)); trafficLayer = null; }
  if (T.style === 'sat') baseLayer = Leaf.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
   { maxZoom: 18, attribution: '© Esri, Maxar, Earthstar Geographics' }).addTo(map);
  else if (window.Maps738 && Maps738.tiles) baseLayer = Maps738.tiles(map, { traffic: false });
  else baseLayer = Leaf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  if (T.traffic) {
   const key = tomtomKey();
   if (!key) { T.traffic = false; return; }
   let errs = 0;
   trafficLayer = Leaf.tileLayer('https://api.tomtom.com/traffic/map/4/tile/flow/relative/{z}/{x}/{y}.png?key=' + encodeURIComponent(key),
    { maxZoom: 18, opacity: .85, attribution: '© TomTom' });
   trafficLayer.on('tileerror', () => {
    if (++errs < 4 || !T.traffic) return;
    T.traffic = false;
    if (trafficLayer && map) safe(() => map.removeLayer(trafficLayer));
    trafficLayer = null;
    const b = document.querySelector('[data-act="tb830:map:traffic"]');
    if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
    safe(() => toast('🚦 Trafic indisponible ici (données TomTom non reçues) : la carte reste sans trafic, rien n’est inventé.'));
   });
   trafficLayer.addTo(map);
  }
  if (layer) safe(() => layer.bringToFront && layer.bringToFront());
 }
 function drawMe() {
  const me = here();
  if (!map || !window.L || !me) return;
  const Leaf = window.L;
  if (!meAcc) meAcc = Leaf.circle([me.lat, me.lon], { radius: Math.max(15, Math.min(150, me.acc || 25)), color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: .14, interactive: false }).addTo(map);
  else { meAcc.setLatLng([me.lat, me.lon]); meAcc.setRadius(Math.max(15, Math.min(150, me.acc || 25))); }
  if (!meDot) meDot = Leaf.circleMarker([me.lat, me.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1, interactive: false }).addTo(map);
  else meDot.setLatLng([me.lat, me.lon]);
 }
 function mountMap() {
  const el = document.getElementById('tb830map');
  if (!el) return;
  if (!window.L) {
   const load = window.Maps738 && Maps738.ensure ? Maps738.ensure() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject());
   load.then(mountMap, () => { el.innerHTML = '<div class="tb830-maperr">Carte indisponible ici (bibliothèque de cartes non chargée). Les arrêts et les lignes à droite marchent quand même.</div>'; });
   return;
  }
  const Leaf = window.L;
  if (map && map.getContainer() !== el) { safe(() => map.stop()); safe(() => map.remove()); map = null; layer = null; baseLayer = null; trafficLayer = null; meDot = null; meAcc = null; drawnKey = ''; }
  const me = here(), c = me ? [me.lat, me.lon] : [48.5839, 7.7455];
  if (!map) {
   map = Leaf.map(el, {
    zoomControl: false, attributionControl: true,
    dragging: true, touchZoom: true, doubleClickZoom: true, scrollWheelZoom: true,
    zoomSnap: 0, zoomDelta: .5, wheelPxPerZoomLevel: 90,
    inertia: true, inertiaDeceleration: 2600, inertiaMaxSpeed: 1400, easeLinearity: .22,
    bounceAtZoomLimits: false, worldCopyJump: true, tapTolerance: 18,
    zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false
   }).setView(mapView ? mapView.center : c, mapView ? mapView.zoom : 14);
   applyBase();
   if (map.attributionControl) map.attributionControl.setPrefix('');
   layer = Leaf.layerGroup().addTo(map);
   const saveView = () => { const cc = map.getCenter(); mapView = { center: [cc.lat, cc.lng], zoom: map.getZoom() }; };
   map.on('moveend zoomend', saveView);
   map.on('dragstart', () => { T.follow = false; });
   if (window.ResizeObserver) {
    if (mapRO) safe(() => mapRO.disconnect());
    let roT = 0;
    mapRO = new ResizeObserver(() => {
     clearTimeout(roT);
     roT = setTimeout(() => { if (map) { map.invalidateSize({ animate: false }); if (T.follow && !T.sel && T.stop == null && !T.stopName) { const m2 = here(); if (m2) map.panTo([m2.lat, m2.lon], { animate: false }); } } }, 60);
    });
    mapRO.observe(el);
   }
   setTimeout(() => { if (map) map.invalidateSize({ animate: false }); }, 80);
   setTimeout(() => { if (map) map.invalidateSize({ animate: false }); }, 350);
  }
  const sel = selLine();
  const key = JSON.stringify([T.transport, T.sel, T.stop, T.stopName, T.addr && T.addr.ll, (L.lines || []).length, L.cts ? 1 : 0,
   me && [me.lat.toFixed(4), me.lon.toFixed(4)]]);
  if (key === drawnKey && !T.fit) { map.invalidateSize(); return; }
  drawnKey = key;
  layer.clearLayers();
  const draw = sel ? [sel] : visLines();
  draw.forEach(x => (x.segs || []).forEach(g =>
   Leaf.polyline(g, { color: x.col, weight: sel ? 7 : group(x) === 'tram' ? 6 : 4, opacity: sel ? .95 : .85 })
    .on('click', () => window.act('tb830:line:' + encodeURIComponent(x.k))).addTo(layer)));
  if (sel) (sel.stops || []).forEach(s => {
   const isStop = (L.cts && s.s != null && s.s === T.stop) || (!L.cts && T.stopName && s.n === T.stopName);
   const m = Leaf.circleMarker(s.ll, { radius: isStop ? 11 : 7, color: '#fff', weight: 2, fillColor: sel.col, fillOpacity: 1 })
    .bindTooltip(s.n || 'Arrêt');
   m.on('click', () => window.act(L.cts && s.s != null ? 'tb830:stop:' + s.s
    : 'tb830:stoposm:' + encodeURIComponent(s.n || 'Arrêt') + '|' + s.ll[0] + ',' + s.ll[1]));
   m.addTo(layer);
  });
  if ((T.stop != null || T.stopName) && T.stopLL)
   Leaf.circleMarker(T.stopLL, { radius: 12, color: '#fff', weight: 3, fillColor: '#e0312b', fillOpacity: 1 })
    .bindTooltip(L.cts && T.stop != null ? Tram829.name(T.stop) : T.stopName, { permanent: true, direction: 'top' }).addTo(layer);
  if (T.addr) Leaf.circleMarker(T.addr.ll, { radius: 12, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 })
   .bindTooltip('📍 ' + T.addr.name.split(',')[0], { permanent: true, direction: 'top' }).addTo(layer);
  drawMe();
  // Centrage automatique : position à l'ouverture, ligne entière, arrêt ou adresse choisi.
  if (T.fit === 'addr' && T.addr) map.setView(T.addr.ll, Math.max(map.getZoom(), 15), { animate: true });
  else if (T.fit === 'stop' && T.stopLL) map.setView(T.stopLL, Math.max(map.getZoom(), 15), { animate: true });
  else if (T.fit === 'line' && sel) {
   const b = Leaf.latLngBounds((sel.segs || []).flat());
   if (b.isValid()) map.fitBounds(b, { paddingTopLeft: [30, 30], paddingBottomRight: [76, 46], animate: true });
  } else if (T.fit === 'me') map.setView(c, 14, { animate: true });
  T.fit = null;
  map.invalidateSize();
 }
 // Suivi doux de la position, sans recentrer brutalement si la carte a été déplacée.
 setInterval(() => {
  if (!map || !document.querySelector('#screen .tb830')) return;
  const me = here(); if (!me) return;
  drawMe();
  if (T.follow && !T.sel && T.stop == null && !T.stopName && !T.addr && !T.drawer) {
   const cc = map.getCenter();
   if (havKm(cc.lat, cc.lng, me.lat, me.lon) > 0.08) map.panTo([me.lat, me.lon], { animate: true, duration: .8 });
  }
 }, 2000);
 // Horaires rafraîchis toutes les 30 s (sans gêner la recherche ni les filtres).
 setInterval(() => {
  const side = document.getElementById('tb830side');
  if (!side || T.drawer || T.q) return;
  loadNearHoraires();
  if (T.stopName) loadStopHoraires(T.stopName, T.stopLL);
  const sc = side.querySelector('.tb830-scroll'), top = sc ? sc.scrollTop : 0;
  side.innerHTML = sideHtml();
  const sc2 = side.querySelector('.tb830-scroll'); if (sc2) sc2.scrollTop = top;
 }, 30000);

 // ---------- Voix : pont autoradio, sinon Web Speech fr-FR, sinon micro du clavier ----------
 let voicePending = 0, voiceTimer = 0;
 function focusSearch() { const el = document.getElementById('tb830q'); if (el) el.focus(); }
 function voiceDone(text) {
  T.voice = false; voicePending = 0;
  if (voiceTimer) { clearInterval(voiceTimer); voiceTimer = 0; }
  if (text) { T.q = text; }
  redraw();
 }
 function startVoice() {
  try {
   const bridge = window.GpsDock;
   if (bridge && bridge.settingsVoiceStart) {
    voicePending = Date.now(); T.voice = true; redraw();
    bridge.settingsVoiceStart();
    safe(() => toast('Dis un arrêt ou une ligne…'));
    voiceTimer = setInterval(() => {
     try {
      if (bridge.settingsVoiceResult) {
       const payload = JSON.parse(String(bridge.settingsVoiceResult()));
       if (payload && payload.id >= voicePending) {
        if (payload.text) voiceDone(String(payload.text).slice(0, 80));
        else if (payload.error && payload.error !== 'cancelled') { safe(() => toast('Dictée indisponible : utilise le clavier ou son micro.')); voiceDone(''); }
        else voiceDone('');
       }
      }
     } catch (err) {}
     if (Date.now() - voicePending > 60000) voiceDone('');
    }, 500);
    return;
   }
   const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
   if (Recognition) {
    const r = new Recognition();
    r.lang = 'fr-FR'; r.interimResults = false; r.maxAlternatives = 1;
    T.voice = true; redraw();
    safe(() => toast('Dis un arrêt ou une ligne…'));
    r.onresult = ev => voiceDone(String(ev.results[0][0].transcript).slice(0, 80));
    r.onerror = () => { safe(() => toast('Dictée indisponible ici : touche la barre de recherche et utilise le micro de ton clavier.')); voiceDone(''); focusSearch(); };
    r.onend = () => { if (T.voice) voiceDone(''); };
    r.start();
    return;
   }
  } catch (err) { T.voice = false; }
  focusSearch();
  safe(() => toast('Touche la barre de recherche, puis le micro de ton clavier, et parle.'));
 }
 // Recherche au fil de la frappe : seul le panneau de droite change, le clavier reste.
 document.addEventListener('input', ev => {
  if (!ev.target || ev.target.id !== 'tb830q') return;
  T.q = ev.target.value; T.addrResults = null;
  const side = document.getElementById('tb830side');
  if (side) side.innerHTML = sideHtml();
  const wrap = ev.target.closest('.tb830-searchwrap');
  const clr = wrap && wrap.querySelector('.tb830-clear');
  if (T.q && !clr && wrap) {
   const b = document.createElement('button');
   b.type = 'button'; b.className = 'tb830-clear'; b.dataset.act = 'tb830:clear';
   b.setAttribute('aria-label', 'Effacer la recherche'); b.textContent = '✕';
   wrap.insertBefore(b, wrap.querySelector('.tb830-mic'));
  } else if (!T.q && clr) clr.remove();
 });
 document.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || !ev.target || ev.target.id !== 'tb830q') return;
  ev.preventDefault();
  const R = searchResults();
  if (R.stops.length) window.act(L.cts ? 'tb830:stop:' + R.stops[0].s
   : 'tb830:stoposm:' + encodeURIComponent(R.stops[0].n) + '|' + R.stops[0].ll[0] + ',' + R.stops[0].ll[1]);
  else if (R.lines.length) window.act('tb830:line:' + encodeURIComponent(R.lines[0].k));
  else if (R.dests.length) window.act('tb830:line:' + encodeURIComponent(R.dests[0].x.k));
  else searchAddress();
 });

 // ---------- Branchement sur l'écran existant ----------
 function resetOpen() {
  T.transport = 'tout'; T.drawer = false; T.q = ''; T.sel = null;
  T.stop = null; T.stopName = ''; T.stopLL = null; T.stopLines = null;
  T.addr = null; T.addrResults = null;
  T.follow = true; T.fit = 'me'; mapView = null; drawnKey = '';
  detectCity();
  // Tout par défaut : tram, bus, trolleybus, métro et tram-train tous affichés.
  const wasSubset = !(L.modes && L.modes.tram && L.modes.bus && L.modes.subway);
  L.modes = { tram: true, bus: true, trolleybus: true, subway: true, light_rail: true };
  safe(() => store.set('lignesModes821', L.modes));
  if (wasSubset && !L.cts && L.lines) { L.lines = null; L.err = ''; }
 }
 const page0 = window.pageOutils818;
 if (typeof page0 === 'function') {
  window.pageOutils818 = function (p) {
   if (AP.S.sub === 'lignes') return pageFrame(p, page(p));
   return page0.apply(this, arguments);
  };
 }
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'asub818:lignes' || a === 'nav830:open:tram') { resetOpen(); return act0.apply(this, arguments); }
  if (typeof a === 'string' && a.startsWith('lg829:st:')) a = 'tb830:stop:' + a.slice(9);
  if (typeof a === 'string' && a.startsWith('lg821:sel:')) a = 'tb830:line:' + a.slice(10);
  if (typeof a !== 'string' || !a.startsWith('tb830:')) return act0.apply(this, arguments);
  const parts = a.split(':'), op = parts[1], x = parts.slice(2).join(':');
  if (op === 'filters') { T.drawer = !T.drawer; redraw(); return; }
  if (op === 'transport') {
   T.transport = ['tout', 'tram', 'bus', 'metro'].includes(x) ? x : 'tout';
   if (T.sel && !selLine()) T.sel = null;
   drawnKey = ''; redraw(); return;
  }
  if (op === 'radius') { L.radius = +x || 8; safe(() => store.set('lignesR821', L.radius)); L.lines = null; L.err = ''; T.sel = null; safe(() => window.Lignes821.load(false)); redraw(); return; }
  if (op === 'reload') { L.err = ''; safe(() => window.Lignes821.load(true)); redraw(); return; }
  if (op === 'clear') { T.q = ''; T.addrResults = null; redraw(); focusSearch(); return; }
  if (op === 'addr') { searchAddress(); return; }
  if (op === 'addrpick') {
   const a = (T.addrResults || [])[+x]; if (!a) return;
   T.addr = a; T.q = ''; T.addrResults = null; T.stop = null; T.stopName = ''; T.stopLL = null;
   T.follow = false; T.fit = 'addr'; drawnKey = ''; redraw(); return;
  }
  if (op === 'voice') { startVoice(); return; }
  if (op === 'back') { T.addr = null; T.stop = null; T.stopName = ''; T.stopLL = null; T.stopLines = null; T.fit = T.sel ? 'line' : 'me'; T.follow = !T.sel; drawnKey = ''; redraw(); return; }
  if (op === 'line') {
   const k = x ? decodeURIComponent(x) : null;
   T.sel = (k && T.sel !== k) ? k : null;
   T.stop = null; T.stopName = ''; T.stopLL = null; T.stopLines = null; T.q = '';
   T.follow = !T.sel; T.fit = T.sel ? 'line' : 'me'; drawnKey = '';
   redraw(); return;
  }
  if (op === 'stop') {
   if (x === '') { T.stop = null; T.stopName = ''; T.stopLL = null; redraw(); return; }
   T.stop = +x; T.q = '';
   const D = window.Tram829 && Tram829.data(), st = D && D.stops[T.stop];
   T.stopLL = st ? [st[0], st[1]] : null; T.stopName = '';
   T.follow = false; T.fit = 'stop'; drawnKey = '';
   redraw(); return;
  }
  if (op === 'stoposm') {
   const [nm, ll] = x.split('|');
   T.stop = null; T.stopName = decodeURIComponent(nm || 'Arrêt'); T.q = '';
   const c = String(ll || '').split(',').map(Number);
   T.stopLL = c.length === 2 && isFinite(c[0]) ? c : null;
   const found = osmStops().find(s => s.n === T.stopName && T.stopLL && Math.abs(s.ll[0] - T.stopLL[0]) < 1e-4 && Math.abs(s.ll[1] - T.stopLL[1]) < 1e-4);
   T.stopLines = found ? found.lines : visLines().filter(y => (y.stops || []).some(s => s.n === T.stopName));
   loadStopHoraires(T.stopName, T.stopLL);
   T.follow = false; T.fit = 'stop'; drawnKey = '';
   redraw(); return;
  }
  if (op === 'map') {
   if (x === 'ctl') {
    T.mapCtl = !T.mapCtl;
    const box = document.querySelector('.tb830-mapctl');
    if (box) {
     box.classList.toggle('open', T.mapCtl);
     const t = box.querySelector('.tb830-ctl-toggle');
     if (t) { t.textContent = T.mapCtl ? '✕' : '🗺️'; t.setAttribute('aria-expanded', String(T.mapCtl)); t.title = T.mapCtl ? 'Fermer' : 'Boutons de la carte'; }
    }
    return;
   }
   if (x === 'north') { if (map) map.setView(map.getCenter(), map.getZoom()); safe(() => toast('🧭 Nord en haut de la carte.')); return; }
   if (x === 'me') {
    T.follow = true; T.fit = 'me'; drawnKey = '';
    const me = here();
    if (map && me) map.setView([me.lat, me.lon], Math.max(map.getZoom(), 14), { animate: true });
    return;
   }
   if (x === 'sat') {
    T.style = T.style === 'sat' ? 'plan' : 'sat'; applyBase();
    const wrap = document.querySelector('.tb830-mapwrap');
    if (wrap) wrap.classList.toggle('sat', T.style === 'sat');
    const b = document.querySelector('[data-act="tb830:map:sat"]');
    if (b) { const ic = b.querySelector('.tb830-ctl-ic'), lab = b.querySelector('.tb830-ctl-lab'); if (ic) ic.textContent = T.style === 'sat' ? '🗺️' : '🛰️'; if (lab) lab.textContent = T.style === 'sat' ? 'Plan' : 'Satellite'; b.classList.toggle('on', T.style === 'sat'); b.setAttribute('aria-pressed', String(T.style === 'sat')); }
    safe(() => toast(T.style === 'sat' ? '🛰️ Vue satellite.' : '🗺️ Vue plan.'));
    return;
   }
   if (x === 'night') {
    T.night = !T.night;
    const wrap = document.querySelector('.tb830-mapwrap');
    if (wrap) wrap.classList.toggle('night', T.night);
    const b = document.querySelector('[data-act="tb830:map:night"]');
    if (b) { b.classList.toggle('on', T.night); b.setAttribute('aria-pressed', String(T.night)); }
    safe(() => toast(T.night ? '🌙 Mode nuit de la carte.' : '☀️ Carte en mode jour.'));
    return;
   }
   if (x === 'traffic') {
    if (T.traffic) {
     T.traffic = false; applyBase();
     const b = document.querySelector('[data-act="tb830:map:traffic"]');
     if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
     return;
    }
    if (!tomtomKey()) { safe(() => toast('🚦 Trafic indisponible : pas de clé TomTom enregistrée (Réglages → Routes et limitations TomTom). Aucun trafic inventé.')); return; }
    T.traffic = true; applyBase();
    const b = document.querySelector('[data-act="tb830:map:traffic"]');
    if (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
    safe(() => toast('🚦 Trafic TomTom affiché si les données arrivent.'));
    return;
   }
   return;
  }
  return act0.apply(this, arguments);
 };

 const css = document.createElement('style');
 css.textContent = `
 /* Une seule ligne en haut : la rangée Retour et la barre de mini-appli
    (‹ Route, titre, sous-onglets) disparaissent sur cet écran, le
    ‹ Retour est dans la ligne de recherche, comme Autour de moi. */
 #screen:has(.tb830) #retour830bar{display:none!important}
 #screen>div:has(>#retour830bar):has(.tb830){grid-template-rows:auto 0px minmax(0,1fr)!important}
 #screen div:has(>.nav830-bar):has(.tb830){grid-template-rows:0px minmax(0,1fr)!important}
 #screen:has(.tb830) .nav830-bar{display:none!important}
 #stage:has(.tb830) #retour830float{display:none!important}
 #screen>div:has(.tb830){height:100%;min-height:0}
 #screen>div>div:has(.tb830){height:100%;min-height:0}
 #screen div:has(>.nav830-bar):has(.tb830){height:100%;min-height:0}
 #screen div:has(>.tb830){height:100%;min-height:0}
 #stage.r830-short:has(.tb830) .dock830{display:none!important}
 #stage.r830-short #screen>div>div:has(.dock830):has(.tb830){grid-template-rows:minmax(0,1fr) 0px!important}
 .tb830{position:relative;flex:none;height:auto;min-height:0;display:flex;flex-direction:column;gap:8px;color:var(--tb-txt);min-width:0;max-width:100%}
 .tb830-head{display:flex;align-items:center;gap:10px;flex:none;min-height:52px;min-width:0}
 .tb830-back{flex:none;height:46px;min-width:118px;padding:0 16px;border-radius:12px;background:var(--tb-card2);color:var(--tb-txt);font:600 16px Inter,system-ui,sans-serif;border:1px solid #ffffff2a;display:flex;align-items:center;justify-content:center}
 .tb830-title{flex:none;font-size:20px;white-space:nowrap}
 #stage.r830-compact .tb830-title{font-size:17px}
 #stage.r830-narrow .tb830-title span{display:none}
 #stage.r830-compact .tb830-back{min-width:104px;height:42px;font-size:15px}
 .tb830-searchwrap{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:52px;padding:0 8px 0 16px;border-radius:16px;background:var(--tb-card2);border:1px solid #ffffff2a}
 #stage.r830-compact .tb830-searchwrap{height:46px}
 .tb830-search-ic{flex:none;font-size:19px}
 #tb830q{flex:1;min-width:0;height:100%;border:0;background:transparent;color:var(--tb-txt);font:500 18px Inter,system-ui,sans-serif;outline:none}
 #tb830q::placeholder{color:var(--tb-mut)}
 #stage.r830-compact #tb830q{font-size:16px}
 .tb830-clear{flex:none;width:40px;height:40px;border-radius:50%;background:#ffffff1a;color:var(--tb-txt);font-size:16px}
 .tb830-mic{flex:none;width:44px;height:44px;border-radius:50%;background:transparent;color:var(--tb-mut);display:flex;align-items:center;justify-content:center}
 .tb830-mic.listening{background:#ffffff26;color:var(--tb-txt);animation:tb830pulse 1s infinite}
 @keyframes tb830pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
 @media (prefers-reduced-motion:reduce){.tb830-mic.listening{animation:none}}
 .tb830-filters{flex:none;width:148px;height:46px;padding:0 14px;border-radius:12px;background:#232a36;color:#fff;font-size:15px;font-weight:700;border:1px solid #ffffff33;display:flex;align-items:center;justify-content:center;gap:7px}
 #stage.r830-compact .tb830-filters{width:132px;height:42px;padding:0 10px;font-size:14.5px}
 .tb830-filters i{font-style:normal;background:#1e9e4a;color:#fff;border-radius:999px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;padding:0 6px}
 .tb830-grid{flex:none;min-height:300px;height:calc(var(--lh830,720px) - 248px);display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,7fr) minmax(300px,3fr);gap:10px;min-width:0}
 #stage.r830-large .tb830-grid{grid-template-columns:minmax(0,7fr) minmax(330px,3fr)}
 #stage.r830-compact .tb830-grid{grid-template-columns:minmax(0,1.9fr) minmax(250px,1fr);gap:8px;height:calc(var(--lh830,600px) - 218px)}
 #stage.r830-narrow .tb830-grid{grid-template-columns:minmax(0,1.55fr) minmax(225px,1fr)}
 #stage.r830-short .tb830-grid{height:calc(var(--lh830,540px) - 152px)}
 .tb830-mapwrap{position:relative;min-width:0;min-height:0;height:100%;width:100%;border-radius:16px;overflow:hidden;background:#1b2430}
 .tb830-map{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 .tb830-map .leaflet-container{width:100%;height:100%}
 .tb830-maperr{padding:22px;font-size:16px;line-height:1.5;color:#dbe2ec}
 .tb830-mapwrap.night .leaflet-tile-pane{filter:invert(92%) hue-rotate(185deg) brightness(.88) contrast(.92)}
 .tb830-mapwrap.night.sat .leaflet-tile-pane{filter:brightness(.55) saturate(.8)}
 .tb830-side{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;background:var(--tb-card);border-radius:16px;padding:12px;overflow:hidden}
 .tb830-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:2px}
 .tb830-city{background:#ffffff14;border:1px solid #ffffff22;border-radius:12px;padding:9px 11px;font-size:14px;line-height:1.4;margin-bottom:10px}
 .tb830-city small{display:block;color:var(--tb-mut,#9aa4b2);font-size:12.5px;margin-top:2px}
 .tb830-drawer .tb830-city{margin-bottom:0;color:#f2f2f4}
 .tb830-addrbtn{margin-top:10px;width:100%}
 .tb830-rt{color:#4ade80;font-weight:800;font-size:11.5px}
 .tb830-itin{background:#ffffff10;border:1px solid #ffffff1c;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14.5px}
 .tb830-leg{display:flex;gap:9px;align-items:center;padding:6px 0;border-top:1px solid #ffffff10;font-size:14px}
 .tb830-leg span{flex:1;min-width:0}
 .tb830-leg small{display:block;color:var(--tb-mut);font-size:12.5px}
 .tb830-h{display:block;font-size:16.5px;margin:8px 0 6px}
 .tb830-h:first-child{margin-top:0}
 .tb830-lab{font-size:13px;font-weight:800;color:var(--tb-mut);margin:8px 0 5px}
 .tb830-mut{color:var(--tb-mut);font-size:14px;line-height:1.45}
 .tb830-pad{padding:2px 0 6px;flex:none}
 .tb830-warn{color:#f0b070;font-size:14.5px;line-height:1.45}
 .tb830-src{flex:none;margin:8px 0 0;padding-top:7px;border-top:1px solid #ffffff14;font-size:12px;line-height:1.45;color:var(--tb-mut)}
 .tb830-scroll .tb830-src{border-top:0}
 #stage.r830-short .tb830-src{display:none}
 .tb830-badge{display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:34px;padding:0 8px;font-weight:800;font-size:15.5px;text-shadow:0 1px 2px #0008;flex:none}
 .tb830-badge.big{min-width:48px;height:42px;font-size:18px}
 .tb830-badges{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 8px}
 .tb830-linebtn{border-radius:10px;padding:2px}
 .tb830-linebtn.on{outline:3px solid #fff;outline-offset:1px}
 .tb830-near{margin:6px 0 12px}
 .tb830-nearname{color:var(--tb-txt);font-size:16px;font-weight:800;text-align:left;padding:4px 0;min-height:40px}
 .tb830-nearname small{font-weight:400;color:var(--tb-mut);font-size:13px}
 .tb830-pass{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #ffffff10}
 .tb830-pass-dir{flex:1;min-width:0;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .tb830-pass-when{flex:none;text-align:right;font-size:13.5px;line-height:1.35;color:var(--tb-mut)}
 .tb830-pass-when b{color:var(--tb-txt);font-weight:700}
 .tb830-fiche-h{display:flex;align-items:center;gap:9px;flex:none;min-width:0}
 .tb830-fiche-h b{font-size:19px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .tb830-linename{font-size:17px!important}
 .tb830-chip{flex:none;min-height:44px;padding:0 14px;border-radius:11px;background:var(--tb-card2);color:var(--tb-txt);font-size:15px;font-weight:700}
 .tb830-stoprow{display:flex;align-items:center;gap:9px;width:100%;min-height:48px;text-align:left;padding:7px 2px;border-bottom:1px solid #ffffff10;color:var(--tb-txt)}
 .tb830-stopdot{flex:none;font-size:19px}
 .tb830-dot{flex:none;width:11px;height:11px;border-radius:50%}
 .tb830-stoptxt{flex:1;min-width:0;display:flex;flex-direction:column}
 .tb830-stoptxt b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .tb830-stoptxt small{font-size:12.5px;color:var(--tb-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .tb830-chev{flex:none;color:var(--tb-mut);font-size:19px}
 .tb830-drawer{position:absolute;top:0;left:0;bottom:0;z-index:1400;width:min(430px,94%);background:#11151d;color:#f2f2f4;border-right:1px solid #ffffff2a;box-shadow:12px 0 32px #000a;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;animation:tb830in .18s ease-out}
 @keyframes tb830in{from{transform:translateX(-40px);opacity:.4}to{transform:none;opacity:1}}
 @media (prefers-reduced-motion:reduce){.tb830-drawer{animation:none}}
 .tb830-drawer>*{flex:none}
 .tb830-drawer-h{display:flex;align-items:center;justify-content:space-between}
 .tb830-drawer-h b{font-size:21px}
 .tb830-x{width:44px;height:44px;border-radius:12px;background:#1c212b;color:#fff;font-size:18px}
 .tb830-fsec{font-size:15px;font-weight:800;color:#dbe2ec;margin-top:8px}
 .tb830-fnote{font-size:12.5px;line-height:1.45;color:#9aa4b2;margin:0}
 .tb830-fcol{display:flex;flex-direction:column;gap:8px}
 .tb830-frow{display:flex;flex-wrap:wrap;gap:7px}
 .tb830-fchip{min-height:52px;padding:10px 14px;border-radius:12px;background:#1c212b;color:#f2f2f4;font-size:16px;font-weight:700;border:1px solid #ffffff22;text-align:left}
 .tb830-fchip.on{background:#1f6fd1;border-color:#fff;color:#fff}
 .tb830-see{position:sticky;bottom:0;margin-top:auto;min-height:60px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800;box-shadow:0 -8px 18px #11151d}
 /* Contrôles carte : un seul petit rond discret, comme Autour de moi.
    Pas de +/− : zoom au doigt (pincement, double-toucher). */
 .tb830-mapctl{position:absolute;right:10px;top:10px;z-index:650;display:flex;flex-direction:column;align-items:flex-end;gap:7px}
 .tb830-mapctl .tb830-ctl-toggle{width:44px;min-width:44px;height:44px;padding:0;border-radius:50%;background:#111827b8;color:#fff;font-size:20px;font-weight:800;box-shadow:0 2px 8px #0006;display:flex;align-items:center;justify-content:center;line-height:1;border:1.5px solid #ffffff66;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:.88}
 .tb830-mapctl.open .tb830-ctl-toggle{background:#111827e6;opacity:1;font-size:17px}
 .tb830-ctl-list{display:none;flex-direction:column;align-items:flex-end;gap:7px}
 .tb830-mapctl.open .tb830-ctl-list{display:flex;animation:tb830ctl .18s ease-out}
 @keyframes tb830ctl{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
 @media (prefers-reduced-motion:reduce){.tb830-mapctl.open .tb830-ctl-list{animation:none}}
 .tb830-ctl{min-width:46px;height:46px;padding:0 8px 0 14px;border-radius:999px;background:#fffffff2;color:#1d2733;font-size:20px;font-weight:800;box-shadow:0 3px 12px #0008;display:flex;align-items:center;justify-content:flex-end;gap:7px;line-height:1;border:2px solid transparent}
 .tb830-ctl-lab{font-size:13.5px;font-weight:800}
 .tb830-ctl small{font-size:10px;font-weight:800;margin-left:-5px}
 .tb830-ctl.on{background:#1f6fd1;color:#fff;border-color:#fff}
 .tb830-ctl:active,.tb830-ctl-toggle:active{transform:scale(.94)}
 #stage.r830-short .tb830-mapctl .tb830-ctl-toggle{width:42px;min-width:42px;height:42px;padding:0;font-size:18px}
 #stage.r830-short .tb830-ctl{height:42px;font-size:18px;padding-left:12px}
 #stage.r830-short .tb830-ctl-lab{font-size:12.5px}
 #stage.r830-short .tb830-mapctl{gap:5px;top:8px;right:8px}
 #stage.r830-short .tb830-ctl-list{gap:5px}
 `;
 document.head.appendChild(css);
 window.Tram830 = { T, page, sideHtml, visLines, resetOpen };
})();
