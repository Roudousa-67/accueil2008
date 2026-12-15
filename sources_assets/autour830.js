/* Autour de moi — plan validé :
   AU DÉMARRAGE, RIEN sur la carte (juste la carte et ma position), aucune recherche automatique :
   les résultats ne s'affichent que dès qu'il fait une recherche (écrite, vocale, filtre choisi,
   bouton, ou « Chercher ici » après un toucher sur la carte). Effacer = retour à la carte vide.
   haut regroupé en UNE seule ligne comme Stations (‹ Retour + 📍 Autour de moi + bouton
   « Filtres ⌄ » en haut à gauche, même taille/place partout, puis barre de recherche avec
   micro ; tiroir Filtres qui glisse depuis la gauche), carte géante à gauche toujours
   affichée, lieux à droite. Plus de titre en double, plus de sous-onglets Autour/Activités, plus
   de boutons rapides, plus de « Voir sur la carte ».
   Données OpenStreetMap (Overpass, comme l'existant) : horaires seulement si renseignés, sinon
   « horaires inconnus » ; prix réel si renseigné, sinon estimé écrit « estimé » ; halal seulement
   si renseigné dans OpenStreetMap ou dans le nom. Distance par la route + temps (OSRM, comme
   Stations), « ≈ » honnête si le calcul est indisponible. Fermés en bas, en gris.
   Google (optionnel) : clé Places créée par Roudousa dans les réglages, compteur mensuel avec
   arrêt de sécurité avant le quota gratuit pour ne jamais payer. Sans clé, OpenStreetMap seul,
   et c'est écrit. Avec clé : horaires/note/prix/photo Google, comparaison « ✓ pareil » ou les
   deux horaires affichés avec confiance à Google, Appeler / Site dans la fiche. */
(() => {
 'use strict';
 const AP = window.Applis818;
 if (!AP || typeof pageFrame !== 'function') return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s));
 const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
 const rad = x => x * Math.PI / 180;
 const havKm = (a, b, c, d) => { const x = rad(c - a), y = rad(d - b), h = Math.sin(x / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
 const kmTxt = d => d < 1 ? Math.round(d * 1000) + ' m' : (d < 10 ? d.toFixed(1).replace('.', ',') : String(Math.round(d))) + ' km';
 const here = () => (typeof loc !== 'undefined' && loc && loc.lat) ? { lat: loc.lat, lon: loc.lon, acc: loc.acc } : null;

 // [clé, emoji, nom, couleur, requêtes Overpass, rayon m, mots qui la déclenchent]
 const CATS = [
  ['eat', '🍽️', 'Manger', '#e8590c', 'nwr[amenity=restaurant];nwr[amenity=fast_food];nwr[amenity=food_court]', 4000, 'manger restaurant resto faim dejeuner diner pizza pizzeria kebab burger tacos sushi brasserie snack friterie creperie halal fastfood asiatique chinois japonais indien libanais couscous poulet italien winstub flammekueche vegetarien vegan'],
  ['cafe', '☕', 'Boire un verre', '#a16207', 'nwr[amenity=cafe];nwr[amenity=bar];nwr[amenity=pub];nwr[amenity=ice_cream];nwr[shop=ice_cream];nwr[cuisine~ice_cream];nwr[amenity=biergarten]', 3000, 'cafe boire verre bar pub glace the biere salon'],
  ['visit', '🏰', 'Visiter', '#7c3aed', 'nwr[tourism=museum];nwr[tourism=attraction];nwr[historic=castle];nwr[historic=monument];nwr[tourism=gallery];nwr[tourism=zoo];nwr[tourism=aquarium]', 25000, 'visiter visite musee chateau monument tourisme expo exposition zoo aquarium patrimoine culture'],
  ['parc', '🌳', 'Parc gratuit', '#16a34a', 'nwr[leisure=park];nwr[leisure=garden][access!=private];nwr[leisure=nature_reserve];nwr[leisure=dog_park]', 8000, 'parc jardin balade balader promenade promener nature foret'],
  ['jeux', '🛝', 'Aire de jeux', '#2563eb', 'nwr[leisure=playground];nwr[playground];nwr[leisure=splash_pad];nwr[leisure=indoor_play]', 8000, 'enfant enfants jouer aire jeux toboggan balancoire tourniquet tyrolienne'],
  ['attractions', '🎡', 'Parc d’attractions', '#9333ea', 'nwr[tourism=theme_park];nwr[leisure=water_park];nwr[attraction=roller_coaster]', 40000, 'attraction attractions manege maneges fete foraine theme'],
  ['view', '🏞️', 'Points de vue', '#0891b2', 'nwr[tourism=viewpoint]', 25000, 'vue panorama belvedere point'],
  ['swim', '🏊', 'Nager', '#0284c7', 'nwr[leisure=sports_centre][sport=swimming];nwr[leisure=water_park];nwr[leisure=swimming_pool][access=yes];nwr[leisure=bathing_place];nwr[natural=beach];nwr[leisure=sauna]', 25000, 'nager piscine baignade plage baigner lac'],
  ['sport', '⚽', 'Sport', '#65a30d', 'nwr[leisure=fitness_centre];nwr[leisure=sports_centre];nwr[leisure=pitch][access!=private];nwr[leisure=bowling_alley];nwr[sport=climbing];nwr[leisure=climbing];nwr[sport=karting];nwr[leisure=karting];nwr[leisure=horse_riding];nwr[sport=equestrian];nwr[sport=canoe];nwr[sport=kayak];nwr[amenity=boat_rental]', 8000, 'sport foot football basket fitness salle muscu tennis bowling padel'],
  ['out', '🎬', 'Sortir', '#db2777', 'nwr[amenity=cinema];nwr[amenity=nightclub];nwr[leisure=escape_game];nwr[leisure=bowling_alley];nwr[amenity=casino];nwr[leisure=laser_tag]', 15000, 'sortir sortie cinema cine film boite discotheque escape bowling'],
  ['sleep', '🛏️', 'Dormir', '#475569', 'nwr[tourism=hotel];nwr[tourism=motel];nwr[tourism=guest_house];nwr[tourism=camp_site];nwr[tourism=caravan_site];nwr[tourism=hostel]', 15000, 'dormir hotel motel chambre camping nuit gite camping-car'],
  ['shop', '🥖', 'Courses', '#ca8a04', 'nwr[shop=bakery];nwr[shop=supermarket];nwr[shop=convenience];nwr[shop=grocery];nwr[shop=butcher]', 4000, 'courses pain boulangerie supermarche epicerie acheter'],
  ['wc', '🚻', 'Toilettes', '#0f766e', 'nwr[amenity=toilets]', 5000, 'toilettes wc pipi'],
  ['atm', '🏧', 'Distributeur', '#0369a1', 'nwr[amenity=atm];nwr[amenity=bank][atm=yes]', 4000, 'argent distributeur retirer billet dab'],
  ['bank', '🏦', 'Banques', '#1d4ed8', 'nwr[amenity=bank]', 6000, 'banque banques agence'],
  ['fuel', '⛽', 'Carburant', '#dc2626', 'nwr[amenity=fuel]', 10000, 'essence carburant plein gasoil diesel station-service'],
  ['ev', '🔌', 'Recharge', '#059669', 'nwr[amenity=charging_station]', 10000, 'recharge recharger borne electrique'],
  ['parking', '🅿️', 'Parking', '#334155', 'nwr[amenity=parking][access!=private]', 3000, 'parking garer stationner'],
  ['relais', '🚊', 'Parkings relais', '#0e7490', 'nwr[amenity=parking][park_ride][park_ride!=no]', 20000, 'relais tram bus p+r'],
  ['pharma', '💊', 'Pharmacie', '#16a34a', 'nwr[amenity=pharmacy];nwr[shop=chemist]', 8000, 'pharmacie medicament'],
  ['picnic', '🧺', 'Pique-nique / marché', '#84cc16', 'nwr[leisure=picnic_table];nwr[tourism=picnic_site];nwr[amenity=marketplace]', 12000, 'pique-nique piquenique picnic marche marches'],
  ['farm', '🧀', 'Vente à la ferme', '#b45309', 'nwr[shop=farm];nwr[shop=wine][produce]', 20000, 'ferme fromage producteur vin cave local'],
  ['spectacle', '🎭', 'Salles de spectacle', '#be185d', 'nwr[amenity=theatre];nwr[amenity=arts_centre];nwr[amenity=concert_hall];nwr[amenity=events_venue]', 15000, 'theatre spectacle concert salle opera'],
  ['mall', '🛍️', 'Centres commerciaux', '#c026d3', 'nwr[shop=mall];nwr[shop=department_store]', 20000, 'centre commercial galerie'],
  ['magasins', '🏬', 'Magasins', '#9333ea', 'nwr[shop][name]', 3000, 'magasin magasins boutique acheter shopping vetements chaussures'],
  ['urgences', '🏥', 'Urgences / hôpital', '#dc2626', 'nwr[amenity=hospital];nwr[healthcare=hospital];nwr[amenity=clinic]', 20000, 'hopital urgences urgence clinique sante'],
  ['garage', '🔧', 'Garage / dépanneur', '#57534e', 'nwr[shop=car_repair];nwr[amenity=car_repair];nwr[amenity=vehicle_inspection]', 10000, 'garage depanneur depannage reparer voiture mecanicien vidange carrosserie pare-brise diagnostic batterie freins echappement'],
  ['lavage', '🧼', 'Lavage auto', '#0891b2', 'nwr[amenity=car_wash]', 10000, 'lavage laver voiture rouleaux karcher'],
  ['pneus', '🛞', 'Pneus', '#44403c', 'nwr[shop=tyres]', 12000, 'pneu pneus crevaison'],
  ['laverie', '🚿', 'Laverie', '#0891b2', 'nwr[shop=laundry];nwr[amenity=laundry];nwr[shop=dry_cleaning]', 8000, 'laverie laver linge'],
  ['poste', '📮', 'Poste', '#eab308', 'nwr[amenity=post_office];nwr[amenity=parcel_locker];nwr[post_office=post_partner]', 8000, 'poste colis relais consignes courrier'],
  ['eau', '💧', 'Eau potable', '#0284c7', 'nwr[amenity=drinking_water];nwr[man_made=water_tap];nwr[amenity=fountain]', 6000, 'eau potable fontaine boire'],
  ['aires', '🛣️', 'Aires d’autoroute', '#0369a1', 'nwr[highway=services];nwr[highway=rest_area]', 40000, 'aire autoroute repos services'],
  ['velos', '🚲', 'Vélos / trottinettes', '#65a30d', 'nwr[amenity=bicycle_rental];nwr[amenity=kick-scooter_rental];nwr[highway=cycleway][name];nwr[shop=bicycle];nwr[shop=bicycle_repair]', 4000, 'velo velos trottinette trottinettes location piste cyclable'],
  ['peche', '🎣', 'Pêche', '#0369a1', 'nwr[leisure=fishing];nwr[sport=fishing]', 20000, 'peche pecher poisson'],
  ['veto', '🐾', 'Vétérinaire', '#db2777', 'nwr[amenity=veterinary]', 15000, 'veterinaire veto animal animaux'],
  ['mine', '⭐', 'Mes lieux', '#d97706', '', 0, 'mes lieux favoris favori etoile']
 ];
 const LIEU = ['lieu', '📍', 'Lieu', '#64748b', '', 0, ''];
 const catBy = k => CATS.find(c => c[0] === k) || LIEU;
 const OLD_KIND = { wc: 'wc', atm: 'atm', view: 'view', aire: 'aires', eat: 'eat', late: 'eat', shops: 'shop', pharma: 'pharma', picnic: 'picnic', play: 'jeux', water: 'eau', dump: 'lieu', post: 'poste', swim: 'swim', market: 'picnic', pool: 'swim', farm: 'farm', pr: 'relais', bike: 'velos' };

 // Filtres « Plus », groupés pour rester lisibles au volant. Par défaut rien n'est coché.
 // Une info n'est utilisée que si elle est connue (OpenStreetMap ou Google) : jamais inventée.
 const PLUS_GROUPS = [
  ['👶 Enfants', [
   ['age26', '👶 Âge 2-6 ans'],
   ['age612', '🧒 Âge 6-12 ans'],
   ['toboggan', '🛝 Toboggan'],
   ['jeuxdeau', '💦 Jeux d’eau'],
   ['langer', '👶 Table à langer'],
   ['chaisebebe', '🪑 Chaise bébé'],
   ['anniversaire', '🎂 Anniversaire enfants'],
   ['jeuxinterieurs', '🛝 Jeux intérieurs']
  ]],
  ['🧰 Pratique', [
   ['parking', '🅿️ Avec parking à côté'],
   ['accessible', '♿ Accessible fauteuil'],
   ['toilettes', '🚻 Toilettes sur place'],
   ['cb', '💳 CB acceptée'],
   ['wifi', '📶 Wi-Fi'],
   ['animaux', '🐶 Animaux acceptés'],
   ['tram', '🚊 Près d’un tram/bus'],
   ['evnear', '🔌 Recharge électrique près du lieu'],
   ['gratuit', '🆓 Gratuit'],
   ['telephone', '📞 Avec téléphone']
  ]],
  ['🚗 Voiture / garage', [
   ['gmeca', '🔧 Mécanique générale'],
   ['gpneus', '🛞 Pneus'],
   ['gvidange', '🛢️ Vidange'],
   ['gclim', '❄️ Climatisation voiture'],
   ['gbatterie', '🔋 Batterie'],
   ['gdiag', '🧰 Diagnostic'],
   ['gcarrosserie', '🚗 Carrosserie'],
   ['gparebrise', '🪟 Pare-brise'],
   ['gelec', '⚡ Électrique / hybride'],
   ['gdepannage', '🚨 Dépannage 24h/24'],
   ['gpret', '🚙 Véhicule de prêt'],
   ['glavage', '🧼 Lavage'],
   ['gcontrole', '🔍 Contrôle technique'],
   ['gechappement', '💨 Échappement'],
   ['gfreins', '🛑 Freins']
  ]],
  ['🌲 Nature', [
   ['eau', '💧 Eau potable'],
   ['piquenique', '🧺 Pique-nique'],
   ['ombre', '🌳 Ombre'],
   ['baignade', '🏖️ Baignade'],
   ['peche', '🎣 Pêche'],
   ['pistecyclable', '🚲 Piste cyclable']
  ]],
  ['🧰 Pratique', [
   ['parkinggratuit', '🅿️ Parking gratuit'],
   ['carburantacote', '⛽ Carburant à côté'],
   ['rechargerapide', '🔌 Recharge rapide'],
   ['drivecourses', '🛒 Drive / courses'],
   ['distributeuracote', '🏧 Distributeur à côté'],
   ['pharmaciedegarde', '💊 Pharmacie de garde'],
   ['urgences', '🏥 Urgences'],
   ['wifigratuit', '📶 Wi-Fi gratuit'],
   ['prises', '🔌 Prises'],
   ['placesassises', '🪑 Places assises']
  ]],
  ['🍽️ Manger', [
   ['musiquelive', '🎵 Musique live'],
   ['ecransport', '⚽ Écran sport'],
   ['happyhour', '🍺 Happy hour'],
   ['petitdej', '🥐 Petit-déjeuner'],
   ['apresminuit', '🌙 Ouvert après minuit'],
   ['reservation', '📅 Réservation possible'],
   ['groupes', '👥 Groupes']
  ]],
  ['🛏️ Dormir et voyage', [
   ['piscinechauffee', '🏊 Piscine chauffée'],
   ['sauna', '🧖 Sauna / hammam'],
   ['sport24', '💪 Salle de sport 24h/24'],
   ['vfvo', '🎬 Séance en VF/VO'],
   ['hauteurparking', '🅿️ Hauteur parking indiquée'],
   ['campingcar', '🚐 Camping-car'],
   ['camping', '⛺ Camping'],
   ['douche', '🚿 Douche'],
   ['laverie24', '🧺 Laverie 24h/24']
  ]],
  ['🌦️ Météo et beaux endroits', [
   ['meteo', '🌦️ Adapté à la météo du moment'],
   ['fontaine', '⛲ Fontaine'],
   ['bancs', '🪑 Bancs'],
   ['eclaire', '💡 Éclairé la nuit'],
   ['couchersoleil', '🌅 Beau coucher de soleil / belle vue'],
   ['spotphoto', '📸 Spot photo'],
   ['billetsenligne', '🎟️ Billets en ligne'],
   ['reductions', '💸 Réductions / offres connues']
  ]],
  ['👶 Enfants', [
   ['menuenfant', '👨‍👩‍👧 Menu enfant'],
   ['poussette', '🍼 Poussette facile'],
   ['parcchiens', '🐕 Parc à chiens']
  ]],
  ['🧰 Services', [
   ['locationvelo', '🚲 Location vélos / trottinettes'],
   ['reparationvelo', '🔧 Réparation vélo'],
   ['serrurier', '🔑 Serrurier'],
   ['cordonnerie', '👞 Cordonnerie'],
   ['pressing', '👔 Pressing'],
   ['coiffeur', '💇 Coiffeur sans rendez-vous'],
   ['parapharmacie', '🧴 Parapharmacie'],
   ['veterinaire', '🐾 Vétérinaire']
  ]],
  ['🛏️ Dormir et voyage', [
   ['reception24', '🏨 Réception 24h/24'],
   ['litbebe', '🛏️ Lit bébé'],
   ['petitdejinclus', '🍳 Petit-déjeuner inclus'],
   ['parkingprive', '🅿️ Parking privé hôtel'],
   ['piscinehotel', '🏊 Piscine hôtel'],
   ['spa', '🧖 Spa']
  ]],
  ['🎭 Sortir', [
   ['casino', '🎰 Casino'],
   ['bowling', '🎳 Bowling'],
   ['escalade', '🧗 Escalade'],
   ['karting', '🏎️ Karting'],
   ['lasergame', '🎯 Laser game'],
   ['escapegame', '🧩 Escape game'],
   ['equitation', '🐴 Équitation'],
   ['canoe', '🚣 Canoë / kayak'],
   ['locationski', '🎿 Location ski'],
   ['snowboard', '🏂 Snowboard']
  ]],
  ['🍽️ Manger', [
   ['halal', '☪️ Halal'],
   ['vegetarien', '🥗 Végétarien / vegan'],
   ['sansgluten', '🌾 Sans gluten'],
   ['drive', '🚗 Drive'],
   ['livraison', '🛵 Livraison'],
   ['clim', '❄️ Climatisation'],
   ['terrasse', '🌳 Terrasse / extérieur'],
   ['interieur', '🏠 Intérieur (quand il pleut)'],
   ['attractions', '🎡 Parc d’attractions']
  ]]
 ];
 // Types de lieux (autour-types830.js) fusionnés dans les mêmes thèmes.
 const TYPES = (window.AutourTypes830 || []).map(([k, label, group, q, match, words, radius]) =>
  ({ k, label, group, q, match, words: words ? new RegExp(words) : null, radius: radius || 8000 }));
 const typeBy = k => TYPES.find(t => t.k === k);
 for (const t of TYPES) {
  let g = PLUS_GROUPS.find(x => x[0] === t.group);
  if (!g) { g = [t.group, []]; PLUS_GROUPS.push(g); }
  if (!g[1].some(([k]) => k === t.k)) g[1].push([t.k, t.label]);
 }
 // Fusionner les groupes de même thème et les ranger dans un ordre lisible au volant.
 const THEME_ORDER = ['🍽️ Manger', '👶 Enfants', '🚗 Voiture / garage', '🧰 Pratique', '🎭 Sortir', '🌲 Nature', '🛏️ Dormir et voyage', '🏥 Santé', '🧰 Services', '🛍️ Magasins', '🚆 Transports', '🏛️ Vie locale', '⚽ Sport', '🌦️ Météo et beaux endroits'];
 const mergedGroups = [];
 for (const [name, items] of PLUS_GROUPS) {
  let g = mergedGroups.find(x => x[0] === name);
  if (!g) { g = [name, []]; mergedGroups.push(g); }
  for (const it of items) if (!g[1].some(([k]) => k === it[0])) g[1].push(it);
 }
 mergedGroups.sort((a, b) => {
  const ia = THEME_ORDER.indexOf(a[0]), ib = THEME_ORDER.indexOf(b[0]);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
 });
 PLUS_GROUPS.length = 0; PLUS_GROUPS.push(...mergedGroups);
 const PLUS = PLUS_GROUPS.flatMap(g => g[1]);

 const S = {
  q: '', cats: [], label: '', res: null, busy: false, err: '', sel: null, drawer: false,
  // catFilter : catégorie choisie PAR Roudousa dans le tiroir Filtres, pour cette recherche
  // précise seulement. null = « Toutes » (défaut, à l'ouverture et à chaque nouvelle
  // recherche écrite/vocale) : l'ancienne catégorie ne bloque jamais une recherche.
  // S.cats reste interne : les types de lieux que les mots de la recherche demandent à
  // OpenStreetMap (kebab → Manger, parc → Parc/Jeux), ce n'est pas un filtre affiché.
  catFilter: null, dirtyToutes: false, tout: false, openSections: {}, fsearch: '', drawerScroll: 0, dirtyTypes: false, guideMode: 'driving',
  dirtyCat: false, token: 0, fitKey: '', googleNote: '', osmNote: '', voice: false,
  center: null, pendingCenter: null, radiusM: 0, follow: true,
  mapStyle: 'plan', night: false, traffic: false, mapCtlOpen: false,
  compare: [], compareOpen: false, waypoint: null, qrFor: null,
  road: {}, roadTime: {}, roadBusy: false, roadAt: 0, roadKey: '', roadPos: null, roadErr: '',
  parking: {}, parkingBusy: {}, nearbyBusy: {}, nearbyDone: {},
  // Par défaut, TOUT est sur « Tout » et rien n'est filtré (demande de Roudousa) :
  // Catégorie Toutes, Ouvert Tout, Distance Tout, Temps Tout, Note Tout, Prix Tout,
  // Plus rien coché.
  F: { open: 'all', dist: 0, time: 0, rating: 0, sort: 'best', price: 0, plus: {} }
 };

 // Point de recherche : ma position, ou le point touché sur la carte (« Chercher ici »).
 const origin = () => S.center || here();

 // ---------- Mes lieux (favoris existants, inchangés) ----------
 const myPlaces = () => safe(() => AP.myPlaces(), []) || [];
 const isMine = x => myPlaces().some(m => Math.abs(m.lat - x.lat) < 1e-5 && Math.abs(m.lon - x.lon) < 1e-5);
 function toggleMine(x) {
  const M = myPlaces().slice(), i = M.findIndex(m => Math.abs(m.lat - x.lat) < 1e-5 && Math.abs(m.lon - x.lon) < 1e-5);
  if (i >= 0) { M.splice(i, 1); safe(() => toast('Retiré de Mes lieux : ' + x.name)); }
  else { M.unshift({ name: x.name, lat: x.lat, lon: x.lon, oh: x.oh || '', kind: x.cat, info: x.info || '' }); safe(() => toast('⭐ Ajouté à Mes lieux : ' + x.name)); }
  safe(() => store.set('lieux820', M.slice(0, 40)));
 }
 const recents = () => safe(() => store.get('am830recent', []), []) || [];
 function saveRecent(q) {
  q = String(q || '').trim(); if (!q) return;
  const R = [q].concat(recents().filter(x => plain(x) !== plain(q))).slice(0, 6);
  safe(() => store.set('am830recent', R));
 }

 // ---------- Horaires, prix, halal : jamais d'invention ----------
 const ohState = (oh, when) => safe(() => window.OH820 ? OH820.state(oh, when) : { open: null }, { open: null });
 function openOf(x) {
  if (x.g && x.g.openNow != null) return x.g.openNow; // Google fait foi quand il répond
  return x.open;
 }
 function lateOf(x) {
  if (!x.oh) return null;
  const d = new Date(); d.setHours(22, 30, 0, 0);
  return ohState(x.oh, d).open;
 }
 const is24 = x => /^24\/7$/.test(String(x.oh || '').trim());
 const halalOf = x => /^(yes|only)$/.test(x.t['diet:halal'] || '') || /halal/i.test(x.name) ? true : x.t['diet:halal'] === 'no' ? false : null;
 function budgetOf(x) {
  if (x.g && x.g.price) return { b: x.g.price, est: false, src: 'Google' };
  const m = String(x.t.price_range || x.t['price:range'] || x.t.price || '').match(/[€$]{1,4}/);
  if (m) return { b: Math.min(3, m[0].length), est: false, src: 'OpenStreetMap' };
  const charge = parseFloat(String(x.t.charge || '').replace(',', '.'));
  if (charge > 0) return { b: charge <= 12 ? 1 : charge <= 30 ? 2 : 3, est: false, src: 'OpenStreetMap' };
  const c = plain((x.t.cuisine || '') + ' ' + x.name);
  if (x.cat === 'eat') {
   if (x.t.amenity === 'fast_food' || /kebab|doner|pizz|tacos|burger|sandwich|chicken|friterie|snack|bagel|crepe/.test(c)) return { b: 1, est: true };
   if (/fine dining|gastronom|etoile/.test(c)) return { b: 3, est: true };
   return { b: 2, est: true };
  }
  if (x.cat === 'cafe') return { b: 1, est: true };
  if (x.cat === 'sleep') { const st = +x.t.stars || 0; return { b: st >= 4 ? 3 : st === 3 ? 2 : 1, est: true }; }
  if (x.cat === 'attractions' || x.cat === 'visit' || x.cat === 'out' || x.cat === 'spectacle' || x.cat === 'swim') return { b: 2, est: true };
  return { b: 0, est: true };
 }
 const freeOf = x => x.t.fee === 'no' ? true
  : x.t.fee === 'yes' ? false
  : /^(parc|jeux|picnic|view|wc|eau)$/.test(x.cat) ? true : null;
 const slideOf = x => x.t.playground === 'slide' || x.t['playground:slide'] === 'yes' || (x.equip || []).includes('toboggan');
 const waterGamesOf = x => x.t.leisure === 'splash_pad' || x.t.leisure === 'water_park' || x.t['playground:water'] === 'yes' || (x.equip || []).includes('jeux d’eau');
 // État d'un filtre pour un lieu : true = connu oui, false = connu non,
 // null = inconnu (ni OpenStreetMap ni Google ne le disent). On n'invente rien :
 // un lieu inconnu écarté par un filtre est compté et annoncé dans la liste.
 const yesNo = v => /^(yes|only|limited|leashed|customers|nearby|wlan)$/.test(v || '') ? true : /^(no|none)$/.test(v || '') ? false : null;
 function sundayOf(x) {
  if (is24(x)) return true;
  if (x.g && x.g.weekday && x.g.weekday.length === 7) {
   const s = x.g.weekday[6] || '';
   if (/ferm/i.test(s)) return false;
   if (/\d/.test(s)) return true;
  }
  if (!x.oh) return null;
  const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7)); d.setHours(11, 0, 0, 0);
  return ohState(x.oh, d).open;
 }
 function ageOk(x, lo, hi) {
  const mn = parseFloat(x.t.min_age), mx = parseFloat(x.t.max_age);
  if (isNaN(mn) && isNaN(mx)) return null;
  return (isNaN(mn) || mn <= hi) && (isNaN(mx) || mx >= lo);
 }
 function plusState(x, k) {
  const t = x.t, g = x.g || {};
  switch (k) {
   case 'halal': return halalOf(x);
   case 'vegetarien': return yesNo(t['diet:vegetarian']) ?? yesNo(t['diet:vegan']) ?? (/vegetarian|vegan/.test(plain(t.cuisine || '')) ? true : null);
   case 'sansgluten': return yesNo(t['diet:gluten_free']);
   case 'drive': return yesNo(t.drive_through) ?? yesNo(t['service:drive_through']) ?? (/\bdrive\b/.test(plain(x.name)) ? true : null);
   case 'livraison': return yesNo(t.delivery) ?? yesNo(t['service:delivery']);
   case 'clim': return yesNo(t.air_conditioning);
   case 'terrasse': return yesNo(t.outdoor_seating) ?? (g.outdoorSeating != null ? g.outdoorSeating : null) ?? (x.cat === 'parc' || x.cat === 'jeux' || x.cat === 'picnic' ? true : null);
   case 'interieur': return yesNo(t.indoor) ?? yesNo(t.covered) ?? (/^(mall|magasins|spectacle|out|bank|pharma|laverie|poste)$/.test(x.cat) || /^(museum|gallery|aquarium)$/.test(t.tourism || '') ? true : null);
   case 'parking': return x.cat === 'parking' || x.cat === 'relais' ? true : (x.parkingNear && x.parkingNear.name) ? true : yesNo(t.parking) ?? (x.parkingNear === false ? false : null);
   case 'accessible': return yesNo(t.wheelchair) ?? (g.wheelchairEntrance != null ? g.wheelchairEntrance : null);
   case 'toilettes': return x.cat === 'wc' ? true : yesNo(t.toilets) ?? yesNo(t['toilets:wheelchair']) ?? (g.restroom != null ? g.restroom : null);
   case 'cb': return yesNo(t['payment:credit_cards']) ?? yesNo(t['payment:cards']) ?? yesNo(t['payment:visa']) ?? yesNo(t['payment:mastercard']) ?? (g.acceptsCards != null ? g.acceptsCards : null);
   case 'wifi': return yesNo(t.wifi) ?? (t.internet_access === 'wlan' || t.internet_access === 'yes' ? true : t.internet_access === 'no' ? false : null);
   case 'animaux': return yesNo(t.dogs) ?? yesNo(t.pets) ?? (g.allowsDogs != null ? g.allowsDogs : null);
   case 'tram': return x.cat === 'relais' ? true : (x.transitNear && x.transitNear.name) ? true : (x.transitNear === false ? false : null);
   case 'evnear': return x.cat === 'ev' ? true : (x.evNear && x.evNear.name) ? true : (x.evNear === false ? false : null);
   case 'gratuit': return freeOf(x);
   case 'telephone': return x.phone ? true : null;
   case 'langer': return yesNo(t.changing_table) ?? yesNo(t['toilets:changing_table']);
   case 'chaisebebe': return yesNo(t.highchair) ?? yesNo(t.baby_chair);
   case 'age26': return ageOk(x, 2, 6) ?? (g.goodForChildren === true && x.cat === 'jeux' ? true : null);
   case 'age612': return ageOk(x, 6, 12);
   case 'toboggan': return slideOf(x) ? true : null;
   case 'jeuxdeau': return waterGamesOf(x) ? true : null;
   case 'attractions': return x.cat === 'attractions' ? true : false;

   // --- Série nature / services à côté / ambiance / loisirs ---
   case 'eau': return x.cat === 'eau' ? true : yesNo(t.drinking_water) ?? (t.amenity === 'drinking_water' ? true : null);
   case 'piquenique': return x.cat === 'picnic' ? true : yesNo(t.picnic) ?? (t.leisure === 'picnic_table' || t.tourism === 'picnic_site' ? true : null);
   case 'ombre': return yesNo(t.shade) ?? yesNo(t.shaded) ?? (/ombrag/.test(plain(x.name)) ? true : null);
   case 'baignade': return x.cat === 'swim' ? true : (t.leisure === 'bathing_place' || t.natural === 'beach' ? true : null);
   case 'peche': return x.cat === 'peche' ? true : yesNo(t.fishing) ?? (t.leisure === 'fishing' || t.sport === 'fishing' ? true : null);
   case 'pistecyclable': return t.highway === 'cycleway' ? true : yesNo(t.cycleway) ?? (t.bicycle === 'designated' ? true : null);
   case 'parkinggratuit': return (x.cat === 'parking' || x.cat === 'relais') ? freeOf(x)
    : (x.parkingNear && x.parkingNear.name) ? x.parkingNear.free
    : (plusState(x, 'parking') === true && freeOf(x) === true) ? true : null;
   case 'carburantacote': return x.cat === 'fuel' ? true : (x.fuelNear && x.fuelNear.name) ? true : (x.fuelNear === false ? false : null);
   case 'rechargerapide': return x.cat === 'ev' ? fastCharge(t)
    : (x.evNear && x.evNear.name) ? (x.evNear.fast === true ? true : null)
    : (x.evNear === false ? false : null);
   case 'drivecourses': return yesNo(t['service:pickup']) ?? yesNo(t.pickup) ?? yesNo(t.click_and_collect) ?? ((x.cat === 'shop' || x.cat === 'magasins' || x.cat === 'mall') && (t.drive_through === 'yes' || /\bdrive\b/.test(plain(x.name))) ? true : null);
   case 'distributeuracote': return x.cat === 'atm' ? true : (x.atmNear && x.atmNear.name) ? true : (x.atmNear === false ? false : null);
   case 'pharmaciedegarde': return x.cat !== 'pharma' ? null : (is24(x) || /garde/.test(plain(x.name + ' ' + (t.description || ''))) ? true : null);
   case 'urgences': return x.cat === 'urgences' ? true : yesNo(t.emergency) ?? (t.healthcare === 'emergency' ? true : null);
   case 'wifigratuit': return plusState(x, 'wifi') !== true ? plusState(x, 'wifi')
    : (t['internet_access:fee'] === 'no' || t.fee === 'no' ? true : t['internet_access:fee'] === 'yes' ? false : null);
   case 'prises': return yesNo(t.power_supply) ?? yesNo(t.sockets) ?? yesNo(t['power_supply:usb']) ?? (/prises/.test(plain(t.description || '')) ? true : null);
   case 'placesassises': return yesNo(t.seating) ?? yesNo(t.bench) ?? (t.amenity === 'bench' || +t.seats > 0 || t.outdoor_seating === 'yes' ? true : null);
   case 'musiquelive': return yesNo(t.live_music) ?? (t.amenity === 'music_venue' || /concert|live/.test(plain(x.name)) ? true : null);
   case 'ecransport': return yesNo(t.television) ?? yesNo(t.tv) ?? yesNo(t.screens) ?? (/sport bar|ecran/.test(plain(x.name + ' ' + (t.description || ''))) ? true : null);
   case 'happyhour': return t.happy_hour ? true : (/happy hour/.test(plain(x.name + ' ' + (t.description || ''))) ? true : null);
   case 'petitdej': return yesNo(t.breakfast) ?? (g.servesBreakfast != null ? g.servesBreakfast : null) ?? (/petit-dejeuner|petit dejeuner|breakfast|brunch/.test(plain(t.cuisine || '') + ' ' + plain(x.name)) ? true : null);
   case 'apresminuit': return apresMinuitOf(x);
   case 'reservation': return /^(yes|recommended|required)$/.test(t.reservation || '') ? true : t.reservation === 'no' ? false : (g.reservable != null ? g.reservable : null);
   case 'groupes': return yesNo(t.groups) ?? yesNo(t.group_friendly) ?? (g.goodForGroups != null ? g.goodForGroups : null) ?? (+t.capacity >= 30 ? true : null);
   case 'anniversaire': return yesNo(t.birthday) ?? yesNo(t.children_parties) ?? (/anniversaire/.test(plain(x.name + ' ' + (t.description || ''))) ? true : null);
   case 'jeuxinterieurs': return t.leisure === 'indoor_play' ? true : (x.cat === 'jeux' && t.indoor === 'yes' ? true : null);
   case 'piscinechauffee': return yesNo(t.heated) ?? (t.leisure === 'swimming_pool' && t.heated === 'yes' ? true : null);
   case 'sauna': return t.leisure === 'sauna' || t.amenity === 'sauna' ? true : yesNo(t.sauna) ?? yesNo(t.hammam) ?? (/sauna|hammam/.test(plain(x.name)) ? true : null);
   case 'sport24': return (x.cat === 'sport' && is24(x)) ? true : null;
   case 'vfvo': return (t['language:fr'] || t['film:language'] || /\b(vf|vo|vost)\b/.test(plain(x.name + ' ' + (t.description || '')))) ? true : null;
   case 'hauteurparking': return (x.cat === 'parking' || x.cat === 'relais') && t.maxheight ? true : null;
   case 'campingcar': return t.tourism === 'caravan_site' || t.amenity === 'sanitary_dump_station' ? true : yesNo(t.motorhome) ?? yesNo(t.caravan) ?? (/camping-car|aire.*camping/.test(plain(x.name)) ? true : null);
   case 'camping': return t.tourism === 'camp_site' ? true : (/camping/.test(plain(x.name)) && x.cat === 'sleep' ? true : null);
   case 'douche': return t.amenity === 'shower' ? true : yesNo(t.shower);
   case 'laverie24': return (x.cat === 'laverie' && is24(x)) ? true : null;
   // --- Météo, famille, services, hôtel, sensations ---
   case 'meteo': return meteoState(x);
   case 'fontaine': return t.amenity === 'fountain' || t.man_made === 'fountain' ? true : (/fontaine/.test(plain(x.name)) ? true : null);
   case 'bancs': return t.amenity === 'bench' ? true : yesNo(t.bench) ?? yesNo(t.benches);
   case 'eclaire': return yesNo(t.lit);
   case 'couchersoleil': return x.cat === 'view' || t.tourism === 'viewpoint' ? true : yesNo(t.sunset) ?? (/belvedere|panorama|coucher de soleil/.test(plain(x.name)) ? true : null);
   case 'spotphoto': return t.tourism === 'viewpoint' || t.tourism === 'attraction' ? true : yesNo(t.photography) ?? (/spot photo|instagram/.test(plain(t.description || '')) ? true : null);
   case 'billetsenligne': return yesNo(t['tickets:online']) ?? (t.tickets && /^https?:/.test(t.tickets) ? true : null) ?? yesNo(t.online_booking);
   case 'reductions': return yesNo(t.discount) ?? (t['discount:information'] || /reduction|promo|offre/.test(plain(t.description || '')) ? true : null);
   case 'menuenfant': return yesNo(t['menu:children']) ?? yesNo(t.children_menu) ?? yesNo(t.kids_menu) ?? (g.menuForChildren != null ? g.menuForChildren : null);
   case 'poussette': return yesNo(t.stroller) ?? yesNo(t.buggy) ?? (t.wheelchair === 'yes' ? true : null);
   case 'parcchiens': return t.leisure === 'dog_park' ? true : yesNo(t.dog_park) ?? (/parc a chiens|caniparc/.test(plain(x.name)) ? true : null);
   case 'locationvelo': return /^(bicycle_rental|kick-scooter_rental)$/.test(t.amenity || '') ? true : null;
   case 'reparationvelo': return t.shop === 'bicycle_repair' ? true : yesNo(t['service:bicycle:repair']) ?? (t.shop === 'bicycle' && t.repair === 'yes' ? true : null);
   case 'serrurier': return t.shop === 'locksmith' ? true : (/serrur/.test(plain(x.name)) ? true : null);
   case 'cordonnerie': return t.shop === 'shoe_repair' ? true : (/cordonnerie/.test(plain(x.name)) ? true : null);
   case 'pressing': return t.shop === 'dry_cleaning' ? true : yesNo(t.dry_cleaning) ?? (/pressing/.test(plain(x.name)) ? true : null);
   case 'coiffeur': return t.shop !== 'hairdresser' ? null : (yesNo(t.walk_in) ?? (t.appointment === 'no' ? true : t.appointment === 'required' ? false : null) ?? (/sans rendez-vous/.test(plain(x.name + ' ' + (t.description || ''))) ? true : null));
   case 'parapharmacie': return t.shop === 'chemist' ? true : (/parapharmacie/.test(plain(x.name)) ? true : null);
   case 'veterinaire': return x.cat === 'veto' || t.amenity === 'veterinary' ? true : null;
   case 'reception24': return x.cat !== 'sleep' ? null : (is24(x) || t.reception_hours === '24/7' || t['reception:opening_hours'] === '24/7' ? true : null);
   case 'litbebe': return yesNo(t.cot) ?? yesNo(t.baby_cot) ?? yesNo(t.crib);
   case 'petitdejinclus': return x.cat !== 'sleep' ? null : (/included|inclus/.test(String(t.breakfast || '')) ? true : yesNo(t.breakfast));
   case 'parkingprive': return x.cat !== 'sleep' ? null : (/^(yes|private|customers)$/.test(t.parking || '') ? true : null);
   case 'piscinehotel': return x.cat !== 'sleep' ? null : yesNo(t.swimming_pool) ?? yesNo(t.pool);
   case 'spa': return t.leisure === 'spa' || t.amenity === 'spa' ? true : yesNo(t.spa) ?? (/\bspa\b/.test(plain(x.name)) ? true : null);
   case 'casino': return t.amenity === 'casino' ? true : (/casino/.test(plain(x.name)) ? true : null);
   case 'bowling': return t.leisure === 'bowling_alley' ? true : (/bowling/.test(plain(x.name)) ? true : null);
   case 'escalade': return t.sport === 'climbing' || t.leisure === 'climbing' ? true : (/escalade|bloc/.test(plain(x.name)) ? true : null);
   case 'karting': return t.sport === 'karting' || t.leisure === 'karting' ? true : (/karting|kart\b/.test(plain(x.name)) ? true : null);
   case 'lasergame': return t.leisure === 'laser_tag' || t.sport === 'laser_tag' ? true : (/laser/.test(plain(x.name)) ? true : null);
   case 'escapegame': return t.leisure === 'escape_game' || t.amenity === 'escape_game' ? true : (/escape/.test(plain(x.name)) ? true : null);
   case 'equitation': return t.leisure === 'horse_riding' || t.sport === 'equestrian' ? true : null;
   case 'canoe': return /^(canoe|kayak)$/.test(t.sport || '') || t.amenity === 'boat_rental' ? true : (/canoe|kayak/.test(plain(x.name)) ? true : null);
   case 'locationski': return t.shop === 'ski' || t.rental === 'ski' ? true : (/location ski|ski rental/.test(plain(x.name)) ? true : null);
   case 'snowboard': return t.sport === 'snowboard' || t.shop === 'snowboard' ? true : (/snowboard/.test(plain(x.name)) ? true : null);
   // --- Pratique / paiement / infos si connues ---
   case 'tattente': return (g && g.wait != null) ? true : null;
   case 'taffluence': return (g && g.popularity != null) ? true : null;
   case 'tlangues': return languesOf(x).length ? true : null;
   case 'tplaceslibres': return x.freePlaces == null ? null : x.freePlaces > 0;
   case 'tprixrecharge': return x.cat === 'ev' && (t.charge || t.fee) ? true : null;
   default: return typeBy(k) ? typeState(x, k) : garageState(x, k);
  }
 }
 function apresMinuitOf(x) {
  if (is24(x)) return true;
  if (!x.oh) return null;
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(0, 30, 0, 0);
  return ohState(x.oh, d).open;
 }
 function languesOf(x) {
  const out = [];
  for (const k of Object.keys(x.t)) {
   const m = k.match(/^language:([a-z]{2})$/);
   if (m && x.t[k] === 'yes') out.push(m[1].toUpperCase());
  }
  if (x.t.default_language) out.push(String(x.t.default_language).toUpperCase());
  return [...new Set(out)];
 }
 // Météo du moment : celle déjà dans l'app (Open-Meteo, codes WMO). Sans météo connue,
 // le filtre ne devine pas : info inconnue, annoncée dans la liste.
 function meteoNow() {
  const w = (typeof weather !== 'undefined' && weather) ? weather : null;
  if (!w || w.c == null) return null;
  const c = Number(w.c), t = Number(w.t);
  const rainy = c >= 51; // bruine, pluie, neige, averses, orage
  const sunny = c <= 1;
  return { c, t, rainy, sunny, cold: t < 5, hot: t >= 28 };
 }
 function meteoTxt() {
  const m = meteoNow();
  if (!m) return 'météo du moment inconnue pour l’instant';
  return (m.rainy ? '🌧️ il pleut / temps couvert humide' : m.sunny ? '☀️ beau temps' : '⛅ temps moyen') +
   (isFinite(m.t) ? ', ' + Math.round(m.t) + '°' : '') + ' (météo de l’app)';
 }
 function meteoState(x) {
  const m = meteoNow();
  if (!m) return null;
  const indoor = plusState(x, 'interieur') === true;
  const outdoor = /^(parc|jeux|picnic|view|peche)$/.test(x.cat) || plusState(x, 'terrasse') === true;
  if (m.rainy || m.cold) return indoor ? true : outdoor ? false : null;
  if (m.sunny && !m.hot) return outdoor ? true : indoor ? null : null;
  if (m.hot) return (indoor && plusState(x, 'clim') === true) || plusState(x, 'ombre') === true || x.cat === 'swim' ? true : outdoor ? false : null;
  return indoor || outdoor ? true : null;
 }
 // Type de lieu : reconnu par ses tags OpenStreetMap ou son nom, sinon ce n'est pas ce type
 // (connu négatif, pas une invention).
 function typeState(x, k) {
  const ty = typeBy(k);
  if (!ty) return null;
  // Cas composés honnêtes
  if (k === 'tboulangerie') return x.t.shop === 'bakery' ? sundayOf(x) : false;
  if (k === 'tboucheriehalal') return x.t.shop === 'butcher' ? halalOf(x) : false;
  if (k === 'tmarchebio') return x.t.amenity === 'marketplace' ? (x.t.organic === 'yes' || x.t.organic === 'only' ? true : null) : false;
  if (k === 'tepicerienuit') return x.t.shop === 'convenience' ? (is24(x) || lateOf(x) === true ? true : x.oh ? false : null) : false;
  if (k === 'tbanqueconseiller') return x.t.amenity === 'bank' ? true : false;
  if (!ty.match) return null;
  const hayName = plain(x.name);
  for (const cond of ty.match.split('|')) {
   const eq = cond.indexOf('='), tilde = cond.indexOf('~');
   if (tilde > 0 && (eq < 0 || tilde < eq)) {
    const key = cond.slice(0, tilde), re = new RegExp(cond.slice(tilde + 1));
    const val = key === 'name' ? hayName : plain(x.t[key] || '');
    if (val && re.test(val)) return true;
   } else if (eq > 0) {
    if (String(x.t[cond.slice(0, eq)] || '') === cond.slice(eq + 1)) return true;
   }
  }
  return false;
 }
 const GARAGE = {
  gmeca: [['service:vehicle:repair', 'service:vehicle:maintenance'], /mecanique|garage|auto service|reparation/],
  gpneus: [['service:vehicle:tyres', 'service:vehicle:tires'], /pneu/],
  gvidange: [['service:vehicle:oil_change'], /vidange/],
  gclim: [['service:vehicle:air_conditioning'], /climatisation auto|clim auto/],
  gbatterie: [['service:vehicle:battery'], /batterie/],
  gdiag: [['service:vehicle:diagnostics', 'service:vehicle:diagnostic'], /diagnostic/],
  gcarrosserie: [['service:vehicle:body_repair', 'service:vehicle:painting'], /carrosserie|peinture auto/],
  gparebrise: [['service:vehicle:windscreen', 'service:vehicle:glass'], /pare-brise|pare brise|vitrage/],
  gelec: [['service:vehicle:electrical', 'service:vehicle:electric'], /electrique|hybride/],
  gdepannage: [['service:vehicle:towing', 'emergency'], /depannage|depanneur|remorquage/],
  gpret: [['courtesy_car', 'loaner_car', 'service:vehicle:loaner'], /vehicule de pret|voiture de pret|courtoisie/],
  glavage: [[], /lavage|car wash/],
  gcontrole: [[], /controle technique|dekra|autosur|securitest/],
  gechappement: [['service:vehicle:exhaust'], /echappement/],
  gfreins: [['service:vehicle:brakes'], /frein/]
 };
 function garageState(x, k) {
  const cfg = GARAGE[k];
  if (!cfg) return true;
  if (k === 'gpneus' && x.cat === 'pneus') return true;
  if (k === 'glavage' && x.cat === 'lavage') return true;
  if (k === 'gcontrole' && x.t.amenity === 'vehicle_inspection') return true;
  if (k === 'gdepannage' && (x.cat === 'garage') && is24(x)) return true;
  for (const key of cfg[0]) { const v = yesNo(x.t[key]); if (v != null) return v; }
  const hay = plain(x.name + ' ' + (x.t.description || '') + ' ' + (x.t.brand || '') + ' ' + Object.keys(x.t).filter(key => x.t[key] === 'yes').join(' '));
  if (cfg[1].test(hay)) return true;
  // Un garage généraliste fait en principe la mécanique : connu par son type.
  if (k === 'gmeca' && x.cat === 'garage') return true;
  return null;
 }
 const plusOk = (x, k) => plusState(x, k) === true;
 // Temps de route : OSRM si calculé, sinon estimation étiquetée « ≈ » (jamais présentée comme exacte).
 function timeOf(x) {
  if (S.roadTime[x.id] > 0) return { min: S.roadTime[x.id], exact: true };
  return { min: Math.max(1, roadKm(x) / 30 * 60 + 2), exact: false };
 }
 const ratingOf = x => (x.g && x.g.rating) ? x.g.rating : null;
 const plusCount = () => Object.keys(S.F.plus).filter(k => S.F.plus[k]).length;
 // Badge Filtres : absent quand tout est sur « Tout » / rien coché (le défaut).
 // Il ne compte que ce que Roudousa a lui-même réduit (ou les mots de sa recherche).
 const activeFilters = () => plusCount() + (S.F.price ? 1 : 0) + (S.F.dist ? 1 : 0) + (S.F.time ? 1 : 0) + (S.F.rating ? 1 : 0) + (S.F.open !== 'all' ? 1 : 0) + (S.F.sort !== 'best' ? 1 : 0) + (S.catFilter ? 1 : 0);

 // ---------- Distance par la route (OSRM, comme Stations) ----------
 const roadKm = x => S.road[x.id] > 0 ? S.road[x.id] : x.d * 1.3;
 const roadExact = x => S.road[x.id] > 0;
 function distTxt(x) {
  if (roadExact(x)) return kmTxt(S.road[x.id]) + (S.roadTime[x.id] ? ' · ' + Math.max(1, Math.round(S.roadTime[x.id])) + ' min' : '') + ' par la route';
  return '≈ ' + kmTxt(roadKm(x)) + (S.roadBusy ? ' (calcul par la route…)' : ' (estimation)');
 }
 function fetchRoad(list, force) {
  const me = origin();
  if (!me || S.roadBusy || !list.length) return;
  const sel = list.slice().sort((a, b) => a.d - b.d).slice(0, 40);
  const key = sel.map(x => x.id).join(',');
  const moved = S.roadPos ? havKm(S.roadPos[0], S.roadPos[1], me.lat, me.lon) : 99;
  if (!force && key === S.roadKey && moved < 1 && Date.now() - S.roadAt < 120000) return;
  if (!force && S.roadErr && Date.now() - S.roadAt < 120000 && moved < 1) return;
  S.roadBusy = true; S.roadAt = Date.now(); S.roadPos = [me.lat, me.lon];
  const pts = [[me.lon, me.lat]].concat(sel.map(x => [x.lon, x.lat])).map(([a, b]) => a.toFixed(5) + ',' + b.toFixed(5)).join(';');
  getJSON('https://router.project-osrm.org/table/v1/driving/' + pts + '?sources=0&annotations=distance,duration')
   .then(j => {
    const d = j && j.distances && j.distances[0], t = j && j.durations && j.durations[0];
    if (!d) throw Error((j && j.code) || 'réponse vide');
    sel.forEach((x, i) => { if (d[i + 1] > 0) S.road[x.id] = d[i + 1] / 1000; if (t && t[i + 1] > 0) S.roadTime[x.id] = t[i + 1] / 60; });
    S.roadKey = key; S.roadErr = '';
   })
   .catch(err => { S.roadErr = String(err && err.message || err).slice(0, 80); })
   .finally(() => { S.roadBusy = false; if (document.querySelector('#screen .am830') && !S.drawer) redraw(); });
 }

 // ---------- À côté du lieu : parking / tram-bus / recharge (OpenStreetMap) ----------
 // Cherché seulement quand le filtre correspondant est coché (ou dit dans la recherche).
 // Résultat connu : le plus proche dans le rayon, ou « aucun indiqué dans OpenStreetMap ».
 const NEARBY = {
  parking: { q: 'nwr[amenity=parking][access!=private]', max: 0.6, field: 'parkingNear', cats: ['parking'] },
  tram: { q: 'nwr[highway=bus_stop];nwr[railway=tram_stop];nwr[public_transport=station];nwr[railway=station]', max: 0.6, field: 'transitNear', cats: ['relais'] },
  evnear: { q: 'nwr[amenity=charging_station]', max: 1, field: 'evNear', cats: ['ev'] },
  carburantacote: { q: 'nwr[amenity=fuel]', max: 1, field: 'fuelNear', cats: ['fuel'] },
  distributeuracote: { q: 'nwr[amenity=atm];nwr[amenity=bank][atm=yes]', max: 0.6, field: 'atmNear', cats: ['atm'] }
 };
 const NEARBY_ALIAS = { parkinggratuit: 'parking', rechargerapide: 'evnear' };
 const fastCharge = t => {
  if (t.fast_charging === 'yes') return true;
  const vals = Object.keys(t).filter(k => /output/.test(k)).map(k => parseFloat(String(t[k]).replace(',', '.'))).filter(v => v > 0);
  if (vals.length) return Math.max(...vals) >= 50;
  return Object.keys(t).some(k => /supercharger|ccs|chademo/.test(k) && t[k] !== 'no') ? true : null;
 };
 function ensureNearby(kind0) {
  const kind = NEARBY_ALIAS[kind0] || kind0;
  const cfg = NEARBY[kind], me = origin();
  if (!cfg || !me || S.nearbyBusy[kind] || S.nearbyDone[kind] || !S.res || !S.res.length) return;
  S.nearbyBusy[kind] = true;
  const token = S.token;
  const radius = Math.round(Math.min(20000, Math.max(3000, Math.max(...S.res.map(x => x.d)) * 1000 + 1000)));
  const parts = cfg.q.split(';').map(s => s + '(around:' + radius + ',' + me.lat.toFixed(4) + ',' + me.lon.toFixed(4) + ');').join('');
  getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent('[out:json][timeout:20];(' + parts + ');out center tags 300;'), 40000)
   .then(j => {
    if (token !== S.token) return;
    const pts = (j.elements || []).map(el => {
     const la = el.lat != null ? el.lat : el.center && el.center.lat;
     const lo = el.lon != null ? el.lon : el.center && el.center.lon;
     if (la == null || lo == null) return null;
     const t = el.tags || {};
     return { lat: la, lon: lo, name: t.name || t.operator || t.brand || (kind === 'tram' ? 'Arrêt tram/bus' : kind === 'evnear' ? 'Borne de recharge' : kind === 'carburantacote' ? 'Station-service' : kind === 'distributeuracote' ? 'Distributeur' : 'Parking'), free: t.fee === 'no' ? true : t.fee === 'yes' ? false : null, fast: fastCharge(t) };
    }).filter(Boolean);
    for (const x of S.res) {
     let best = null;
     for (const p of pts) {
      const d = havKm(x.lat, x.lon, p.lat, p.lon);
      if (d <= cfg.max && (!best || d < best.d)) best = { name: p.name, d, free: p.free, fast: p.fast, lat: p.lat, lon: p.lon };
     }
     x[cfg.field] = best || false; // false = cherché, aucun indiqué dans OpenStreetMap dans le rayon
    }
    S.nearbyDone[kind] = true;
   })
   .catch(() => { /* réseau muet : l'info reste inconnue, on le dit, on n'invente pas */ })
   .finally(() => { S.nearbyBusy[kind] = false; if (document.querySelector('#screen .am830') && !S.drawer) redraw(); });
 }
 const ensureNearbyForFilters = () => Object.keys(S.F.plus).forEach(k => { if (S.F.plus[k]) ensureNearby(k); });
 let occBusy = false, occAt = 0;
 function ensurePlacesLibres() {
  if (occBusy || !S.res || !S.res.length || Date.now() - occAt < 180000) return;
  occBusy = true; occAt = Date.now();
  const token = S.token;
  getJSON('https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100', 15000)
   .then(j => {
    if (token !== S.token) return;
    const rows = (j.results || j.records || []).map(r => r.fields || r);
    for (const x of S.res) {
     if (x.cat !== 'parking' && x.cat !== 'relais') continue;
     const hit = rows.find(r => {
      const name = String(r.nom_parking || r.nom || r.name || '');
      const geo = r.geo_point_2d || r.geo || r.position;
      const la = geo && (geo.lat != null ? geo.lat : Array.isArray(geo) ? geo[0] : null);
      const lo = geo && (geo.lon != null ? geo.lon : Array.isArray(geo) ? geo[1] : null);
      return (name && plain(name) && plain(x.name).includes(plain(name).replace(/^parking /, ''))) ||
       (la != null && havKm(x.lat, x.lon, +la, +lo) < 0.12);
     });
     if (hit) {
      const free = hit.places_libres ?? hit.libre ?? hit.free ?? hit.disponible;
      if (free != null) x.freePlaces = +free;
     }
    }
   })
   .catch(() => { /* places libres inconnues ici : on ne les invente pas */ })
   .finally(() => { occBusy = false; if (document.querySelector('#screen .am830') && !S.drawer) redraw(); });
 }

 // ---------- Google Places (optionnel, clé de Roudousa, limite anti-facture) ----------
 const G_CAP = 900; // arrêt de sécurité avant le quota gratuit annoncé (1 000 / mois)
 const gKey = () => safe(() => String(store.get('googlePlacesKey830', '') || '').trim(), '');
 function gUsage() {
  const month = new Date().toISOString().slice(0, 7);
  const u = safe(() => store.get('googlePlacesUsage830', null), null);
  return u && u.month === month ? u : { month, n: 0 };
 }
 function gCount() { const u = gUsage(); u.n += 1; safe(() => store.set('googlePlacesUsage830', u)); return u.n; }
 const PRICE_G = { PRICE_LEVEL_FREE: 0, PRICE_LEVEL_INEXPENSIVE: 1, PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3, PRICE_LEVEL_VERY_EXPENSIVE: 3 };
 function gInfo(best) {
  const coh = best.currentOpeningHours || {}, roh = best.regularOpeningHours || {};
  return {
   name: best.displayName && best.displayName.text || '',
   addr: best.formattedAddress || '',
   rating: best.rating || 0, count: best.userRatingCount || 0,
   price: PRICE_G[best.priceLevel] || 0,
   openNow: coh.openNow != null ? coh.openNow : roh.openNow != null ? roh.openNow : null,
   weekday: (roh.weekdayDescriptions || coh.weekdayDescriptions || []),
   phone: best.nationalPhoneNumber || '',
   website: best.websiteUri || '',
   wheelchairEntrance: best.accessibilityOptions ? (best.accessibilityOptions.wheelchairAccessibleEntrance ?? null) : null,
   acceptsCards: best.paymentOptions ? (best.paymentOptions.acceptsCreditCards ?? null) : null,
   allowsDogs: best.allowsDogs ?? null,
   restroom: best.restroom ?? null,
   outdoorSeating: best.outdoorSeating ?? null,
   goodForChildren: best.goodForChildren ?? null,
   mapsUri: best.googleMapsUri || '',
   servesBreakfast: best.servesBreakfast ?? null,
   reservable: best.reservable ?? null,
   goodForGroups: best.goodForGroups ?? null,
   menuForChildren: best.menuForChildren ?? null,
   photo: best.photos && best.photos[0] && best.photos[0].name || ''
  };
 }
 async function googlePlaces(queryText, me) {
  const key = gKey();
  if (!key || gUsage().n >= G_CAP) return null;
  gCount();
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
   method: 'POST',
   headers: {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': key,
    'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.priceLevel,places.regularOpeningHours,places.currentOpeningHours,places.nationalPhoneNumber,places.websiteUri,places.photos,places.accessibilityOptions,places.paymentOptions,places.allowsDogs,places.restroom,places.outdoorSeating,places.goodForChildren,places.googleMapsUri,places.servesBreakfast,places.reservable,places.goodForGroups,places.menuForChildren'
   },
   body: JSON.stringify({
    textQuery: queryText || 'lieux',
    languageCode: 'fr', regionCode: 'FR', maxResultCount: 20,
    locationBias: { circle: { center: { latitude: me.lat, longitude: me.lon }, radius: 12000 } }
   })
  });
  if (!r.ok) throw Error('HTTP ' + r.status);
  const j = await r.json();
  return (j && j.places) || [];
 }
 // OpenStreetMap injoignable mais clé Google présente : Google seul, jamais bloqué.
 async function googleOnlyPlaces(cats, q, me) {
  const places = await googlePlaces(q && plain(q).length > 2 ? q : catBy(cats.find(c => c !== 'mine') || 'lieu')[2], me);
  if (!places) return null;
  const cat = cats.find(c => c !== 'mine') || 'lieu';
  return places.filter(g => g.location && g.location.latitude != null).map((g, i) => {
   const info = gInfo(g), la = g.location.latitude, lo = g.location.longitude;
   return {
    id: 'google' + i + '|' + la.toFixed(5) + '|' + lo.toFixed(5),
    name: info.name || catBy(cat)[2], lat: la, lon: lo, cat, t: {}, equip: [],
    d: havKm(me.lat, me.lon, la, lo), oh: '', open: info.openNow, until: '', next: '',
    addr: info.addr, phone: info.phone, website: info.website,
    info: 'Lieu Google (OpenStreetMap injoignable pour cette recherche)',
    g: info, parkingNear: null, transitNear: null, evNear: null
   };
  });
 }
 async function enrichGoogle(list, queryText, token) {
  const key = gKey();
  if (!key) {
   S.googleNote = 'OpenStreetMap seul. Ajoute ta clé Google (Réglages → GPS et navigation → Autour de moi et Google) pour les notes, photos et horaires Google.';
   return;
  }
  if (gUsage().n >= G_CAP) {
   S.googleNote = 'Limite Google du mois atteinte dans l’appli (' + G_CAP + ' appels) : OpenStreetMap seul, pour ne jamais payer.';
   return;
  }
  const me = origin(); if (!me || !list.length) return;
  try {
   const places = await googlePlaces(queryText || S.label || 'lieux', me);
   if (places == null) return;
   if (token !== S.token) return;
   let matched = 0;
   for (const x of list) {
    let best = null, bestScore = 0;
    for (const g of places) {
     const gl = g.location || {};
     if (gl.latitude == null) continue;
     const d = havKm(x.lat, x.lon, gl.latitude, gl.longitude) * 1000;
     if (d > 300) continue;
     const a = new Set(plain(x.name).split(' ').filter(w => w.length > 2));
     const b = plain(g.displayName && g.displayName.text).split(' ').filter(w => w.length > 2);
     const common = b.filter(w => a.has(w)).length;
     const score = common * 2 - d / 150 + (d < 80 ? 1 : 0);
     if ((common > 0 || d < 80) && score > bestScore) { bestScore = score; best = g; }
    }
    if (best) {
     matched++;
     x.g = gInfo(best);
     if (!x.addr && x.g.addr) x.addr = x.g.addr;
     if (!x.phone && x.g.phone) x.phone = x.g.phone;
     if (!x.website && x.g.website) x.website = x.g.website;
    }
   }
   S.googleNote = matched
    ? 'OpenStreetMap + Google (' + matched + ' lieu' + (matched > 1 ? 'x' : '') + ' complété' + (matched > 1 ? 's' : '') + ' par Google : note, horaires, prix). Appels Google ce mois : ' + gUsage().n + ' / ' + G_CAP + '.'
    : 'OpenStreetMap + Google consulté, aucun lieu correspondant trouvé côté Google pour cette recherche. Appels Google ce mois : ' + gUsage().n + ' / ' + G_CAP + '.';
  } catch (err) {
   if (token !== S.token) return;
   S.googleNote = 'Google n’a pas répondu (clé, quota ou réseau) : OpenStreetMap seul pour cette recherche.';
  }
  if (document.querySelector('#screen .am830') && !S.drawer) redraw();
 }
 const photoCounted = new Set();
 function googlePhotoUrl(x) {
  const key = gKey();
  if (!key || !x.g || !x.g.photo) return '';
  if (!photoCounted.has(x.g.photo)) {
   if (gUsage().n >= G_CAP) return '';
   photoCounted.add(x.g.photo); gCount();
  }
  return 'https://places.googleapis.com/v1/' + x.g.photo + '/media?maxWidthPx=900&key=' + encodeURIComponent(key);
 }

 // ---------- Classification et détails ----------
 function catOf(t, preferred) {
  const pref = preferred || [];
  if (t.amenity === 'parking' && t.park_ride && t.park_ride !== 'no') return 'relais';
  if (t.amenity === 'parking') return 'parking';
  if (t.tourism === 'theme_park' || t.attraction === 'roller_coaster') return 'attractions';
  if (t.leisure === 'water_park') return pref.includes('swim') ? 'swim' : 'attractions';
  if (t.leisure === 'playground' || t.playground || t.leisure === 'splash_pad' || t.leisure === 'indoor_play') return 'jeux';
  if (t.leisure === 'fishing' || t.sport === 'fishing') return 'peche';
  if (t.amenity === 'veterinary') return 'veto';
  if (t.leisure === 'dog_park') return 'parc';
  if (t.amenity === 'fountain') return 'eau';
  if (t.shop === 'chemist') return 'pharma';
  if (t.shop === 'dry_cleaning') return 'laverie';
  if (t.shop === 'bicycle' || t.shop === 'bicycle_repair') return 'velos';
  if (t.amenity === 'casino' || t.leisure === 'laser_tag' || t.leisure === 'escape_game') return 'out';
  if (t.leisure === 'spa' || t.amenity === 'spa') return 'swim';
  if (/^(climbing|karting|equestrian|canoe|kayak)$/.test(t.sport || '') || /^(climbing|karting|horse_riding)$/.test(t.leisure || '') || t.amenity === 'boat_rental') return 'sport';
  if (t.leisure === 'sauna') return 'swim';
  if (t.highway === 'cycleway') return 'velos';
  if (t.amenity === 'shower') return 'aires';
  if (t.amenity === 'sanitary_dump_station') return 'sleep';
  if (/^(park|garden|nature_reserve)$/.test(t.leisure || '')) return 'parc';
  if (/^(theatre|arts_centre|concert_hall|events_venue)$/.test(t.amenity || '')) return 'spectacle';
  if (/^(cinema|nightclub|escape_game)$/.test(t.amenity || '') || t.leisure === 'bowling_alley') return pref.includes('sport') && t.leisure === 'bowling_alley' ? 'sport' : 'out';
  if (/^(mall|department_store)$/.test(t.shop || '')) return 'mall';
  if (t.shop === 'farm' || (t.shop === 'wine' && t.produce)) return 'farm';
  if (/^(bakery|supermarket|convenience|grocery|butcher)$/.test(t.shop || '')) return 'shop';
  if (t.shop === 'car_repair' || t.amenity === 'car_repair' || t.amenity === 'vehicle_inspection') return 'garage';
  if (t.amenity === 'car_wash') return 'lavage';
  if (t.shop === 'tyres') return 'pneus';
  if (t.shop === 'laundry' || t.amenity === 'laundry') return 'laverie';
  if (t.shop) return 'magasins';
  if (/^(restaurant|fast_food|food_court)$/.test(t.amenity || '')) return 'eat';
  if (/^(cafe|bar|pub|ice_cream|biergarten)$/.test(t.amenity || '')) return 'cafe';
  if (t.amenity === 'atm') return 'atm';
  if (t.amenity === 'bank') return pref.includes('atm') && t.atm === 'yes' ? 'atm' : 'bank';
  if (t.amenity === 'toilets') return 'wc';
  if (t.amenity === 'fuel') return 'fuel';
  if (t.amenity === 'charging_station') return 'ev';
  if (t.amenity === 'pharmacy') return 'pharma';
  if (t.amenity === 'marketplace' || t.leisure === 'picnic_table' || t.tourism === 'picnic_site') return 'picnic';
  if (t.tourism === 'viewpoint') return 'view';
  if (/^(hotel|motel|guest_house|camp_site|caravan_site|hostel)$/.test(t.tourism || '')) return 'sleep';
  if (t.amenity === 'hospital' || t.healthcare === 'hospital' || t.amenity === 'clinic') return 'urgences';
  if (/^(post_office|parcel_locker)$/.test(t.amenity || '') || t.post_office === 'post_partner') return 'poste';
  if (t.amenity === 'drinking_water' || t.man_made === 'water_tap') return 'eau';
  if (/^(services|rest_area)$/.test(t.highway || '')) return 'aires';
  if (/^(bicycle_rental|kick-scooter_rental)$/.test(t.amenity || '')) return 'velos';
  if (t.leisure === 'bathing_place' || t.natural === 'beach' || t.leisure === 'swimming_pool' || (t.leisure === 'sports_centre' && t.sport === 'swimming')) return 'swim';
  if (/^(fitness_centre|sports_centre|pitch)$/.test(t.leisure || '')) return 'sport';
  if (t.tourism || t.historic) return 'visit';
  return pref[0] || 'lieu';
 }
 const EQUIP = { slide: 'toboggan', swing: 'balançoires', roundabout: 'tourniquet', zipwire: 'tyrolienne', climbingframe: 'structure à grimper', seesaw: 'bascule', springy: 'jeu à ressort', sandpit: 'bac à sable', water: 'jeux d’eau', trampoline: 'trampoline', carousel: 'manège', structure: 'structure de jeux' };
 function equipOf(t) {
  const out = [];
  if (t.playground && EQUIP[t.playground]) out.push(EQUIP[t.playground]);
  for (const k of Object.keys(EQUIP)) if (t['playground:' + k] === 'yes') out.push(EQUIP[k]);
  return [...new Set(out)];
 }
 function addrOf(t) {
  const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
  const city = [t['addr:postcode'], t['addr:city']].filter(Boolean).join(' ');
  return [street, city].filter(Boolean).join(', ') || t['addr:full'] || '';
 }
 function makePlace(el, preferred, me) {
  const t = el.tags || {};
  const la = el.lat != null ? el.lat : el.center && el.center.lat;
  const lo = el.lon != null ? el.lon : el.center && el.center.lon;
  if (la == null || lo == null) return null;
  const cat = catOf(t, preferred);
  const equip = equipOf(t);
  const name = t.name || t.brand || t.operator ||
   (cat === 'jeux' && equip.length ? 'Aire de jeux (' + equip.join(', ') + ')' : catBy(cat)[2].replace(/s$/, ''));
  const st = ohState(t.opening_hours);
  return {
   id: (el.type || 'n') + el.id, name, lat: la, lon: lo, cat, t, equip,
   d: me ? havKm(me.lat, me.lon, la, lo) : 0,
   oh: t.opening_hours || '', open: st.open, until: st.until || '', next: st.next || '',
   addr: addrOf(t),
   phone: t.phone || t['contact:phone'] || '',
   website: t.website || t['contact:website'] || t.url || '',
   info: [t.cuisine ? t.cuisine.replace(/[;_]/g, ' ') : '', t.stars ? '★'.repeat(Math.min(5, +t.stars || 0)) : '',
    t.capacity ? t.capacity + ' places' : '', t.network || '', t.description || ''].filter(Boolean).join(' · ').slice(0, 110),
   g: null, parkingNear: null, transitNear: null, evNear: null
  };
 }
 function minePlaces(me) {
  return myPlaces().map((m, i) => {
   const st = ohState(m.oh || '');
   return {
    id: 'mine' + i + '|' + m.lat + '|' + m.lon, name: m.name, lat: m.lat, lon: m.lon,
    cat: OLD_KIND[m.kind] || (catBy(m.kind) !== LIEU ? m.kind : 'mine'), t: {}, equip: [],
    d: me ? havKm(me.lat, me.lon, m.lat, m.lon) : 0,
    oh: m.oh || '', open: st.open, until: st.until || '', next: st.next || '',
    addr: '', phone: '', website: '', info: m.info || '', g: null, parkingNear: null, transitNear: null, evNear: null
   };
  });
 }

 // ---------- Recherche : les mots règlent les filtres tout seuls ----------
 function parseQuery(q) {
  const w = plain(q), words = w.split(' ').filter(x => x.length > 1);
  const F = S.F;
  // Nouvelle recherche = on repart de « Toutes » et des filtres par défaut, puis les mots
  // de CETTE recherche règlent les filtres. Les filtres de l'ancienne recherche qui ne
  // vont pas avec la nouvelle (halal/prix après un kebab, toboggan après un parc…)
  // ne restent jamais collés : sinon « parc » après « kebab pas cher » ne trouvait rien.
  S.catFilter = null; S.dirtyCat = false; S.dirtyToutes = false;
  // « Tout » partout par défaut : seuls les mots de CETTE recherche réduisent.
  F.plus = {}; F.price = 0; F.open = 'all'; F.dist = 0; F.time = 0; F.rating = 0;
  if (/\bhalal\b/.test(w)) F.plus.halal = true;
  if (/vegetarien|vegan|veggie/.test(w)) F.plus.vegetarien = true;
  if (/sans gluten/.test(w)) F.plus.sansgluten = true;
  if (/\bdrive\b/.test(w)) F.plus.drive = true;
  if (/livraison|livre a domicile|se faire livrer/.test(w)) F.plus.livraison = true;
  if (/climatisation|climatise|clim\b/.test(w) && !/voiture|auto|garage/.test(w)) F.plus.clim = true;
  if (/terrasse|dehors|exterieur/.test(w)) F.plus.terrasse = true;
  if (/interieur|quand il pleut|a l abri|en salle/.test(w)) F.plus.interieur = true;
  if (/avec parking|parking a cote|parking proche|se garer/.test(w)) F.plus.parking = true;
  if (/accessible|fauteuil/.test(w)) F.plus.accessible = true;
  if (/avec toilettes|toilettes sur place/.test(w)) F.plus.toilettes = true;
  if (/\bcb\b|carte bancaire|payer par carte/.test(w)) F.plus.cb = true;
  if (/wi-?fi/.test(w)) F.plus.wifi = true;
  if (/animaux acceptes|chien accepte|avec mon chien|avec un chien/.test(w)) F.plus.animaux = true;
  if (/pres (d un|du|de la|d une) (tram|bus|arret)|proche (du|d un) (tram|bus)|tram a cote|bus a cote/.test(w)) F.plus.tram = true;
  if (/avec recharge|recharge a cote|recharger (pendant|a cote)|borne a cote/.test(w)) F.plus.evnear = true;
  if (/avec telephone|numero de telephone|pouvoir appeler/.test(w)) F.plus.telephone = true;
  if (/table a langer|langer/.test(w)) F.plus.langer = true;
  if (/chaise bebe|chaise haute/.test(w)) F.plus.chaisebebe = true;
  if (/petits enfants|pour les petits|bebe|2 ans|3 ans|4 ans|5 ans/.test(w) && /enfant|parc|jeux|bebe|petit/.test(w)) F.plus.age26 = true;
  if (/grands enfants|6 ans|7 ans|8 ans|9 ans|10 ans|11 ans|12 ans/.test(w) && /enfant|parc|jeux/.test(w)) F.plus.age612 = true;
  if (/\bgratuit/.test(w)) F.plus.gratuit = true;
  if (/toboggan/.test(w)) F.plus.toboggan = true;
  if (/jeux d eau|jeux d-eau|splash/.test(w)) F.plus.jeuxdeau = true;
  if (/parc d attraction|parc d-attraction|attractions|manege/.test(w)) F.plus.attractions = true;
  if (/mecanique generale|mecanique\b/.test(w)) F.plus.gmeca = true;
  if (/pneu/.test(w)) F.plus.gpneus = true;
  if (/vidange/.test(w)) F.plus.gvidange = true;
  if (/climatisation (voiture|auto)|clim (voiture|auto)|recharge clim/.test(w)) F.plus.gclim = true;
  if (/batterie/.test(w)) F.plus.gbatterie = true;
  if (/diagnostic|valise/.test(w)) F.plus.gdiag = true;
  if (/carrosserie/.test(w)) F.plus.gcarrosserie = true;
  if (/pare-brise|pare brise/.test(w)) F.plus.gparebrise = true;
  if (/electrique|hybride/.test(w) && /garage|voiture|auto|reparer/.test(w)) F.plus.gelec = true;
  if (/depannage|depanneur 24|remorquage/.test(w)) F.plus.gdepannage = true;
  if (/vehicule de pret|voiture de pret/.test(w)) F.plus.gpret = true;
  if (/lavage auto|laver (la|ma) voiture/.test(w)) F.plus.glavage = true;
  if (/controle technique/.test(w)) F.plus.gcontrole = true;
  if (/echappement/.test(w)) F.plus.gechappement = true;
  if (/frein/.test(w)) F.plus.gfreins = true;
  if (/pas cher|petit budget|economique|bon marche/.test(w)) F.price = 1;
  else if (/gastronomique|haut de gamme/.test(w)) F.price = 3;

  // --- Mots des séries nature / services / ambiance / loisirs / météo / hôtel ---
  const wordFilters = [
   ['eau', /eau potable|fontaine a eau/], ['piquenique', /pique-nique|piquenique|picnic/],
   ['ombre', /\bombre\b|ombrage/], ['baignade', /baignade|se baigner|baigner/],
   ['peche', /\bpeche\b|pecher/], ['pistecyclable', /piste cyclable/],
   ['parkinggratuit', /parking gratuit/], ['carburantacote', /carburant a cote|essence a cote|station-service a cote/],
   ['rechargerapide', /recharge rapide|charge rapide|superchargeur/],
   ['drivecourses', /drive courses|courses en drive|click and collect/],
   ['distributeuracote', /distributeur a cote|dab a cote/],
   ['pharmaciedegarde', /pharmacie de garde|de garde/], ['urgences', /urgences|hopital|clinique/],
   ['wifigratuit', /wi-?fi gratuit/], ['prises', /\bprises\b|recharger mon telephone/],
   ['placesassises', /places assises|s asseoir/], ['musiquelive', /musique live|concert/],
   ['ecransport', /ecran sport|match a la tele|regarder le match/], ['happyhour', /happy hour/],
   ['petitdej', /petit-dejeuner|petit dejeuner|brunch/], ['apresminuit', /apres minuit|ouvert tard la nuit/],
   ['reservation', /reservation|reserver/], ['groupes', /pour un groupe|en groupe|groupes/],
   ['anniversaire', /anniversaire/], ['jeuxinterieurs', /jeux interieurs|aire de jeux interieure/],
   ['piscinechauffee', /piscine chauffee/], ['sauna', /sauna|hammam/],
   ['sport24', /salle de sport 24|sport 24h/], ['vfvo', /\bvf\b|\bvo\b|version originale|version francaise/],
   ['hauteurparking', /hauteur parking|hauteur limitee/], ['campingcar', /camping-car|aire de camping/],
   ['camping', /\bcamping\b|tente/], ['douche', /\bdouche\b/], ['laverie24', /laverie 24/],
   ['meteo', /meteo|selon le temps|adapte au temps|s il pleut|si il pleut|au soleil/],
   ['fontaine', /fontaine/], ['bancs', /\bbancs?\b/], ['eclaire', /eclaire|eclairage/],
   ['couchersoleil', /coucher de soleil|belle vue/], ['spotphoto', /spot photo|belle photo|instagram/],
   ['billetsenligne', /billets en ligne|reserver en ligne|billetterie/],
   ['reductions', /reduction|promo|offres|pas cher/],
   ['menuenfant', /menu enfant/], ['poussette', /poussette/], ['parcchiens', /parc a chiens|caniparc/],
   ['locationvelo', /location velo|louer un velo|location trottinette/],
   ['reparationvelo', /reparation velo|reparer.*velo/], ['serrurier', /serrurier|porte claquee|cle perdue/],
   ['cordonnerie', /cordonnerie|chaussures a reparer/], ['pressing', /pressing/],
   ['coiffeur', /coiffeur sans rendez-vous|coiffeur/], ['parapharmacie', /parapharmacie/],
   ['veterinaire', /veterinaire|\bveto\b/], ['reception24', /reception 24/],
   ['litbebe', /lit bebe/], ['petitdejinclus', /petit-dejeuner inclus|petit dejeuner inclus/],
   ['parkingprive', /parking prive|parking hotel/], ['piscinehotel', /piscine hotel|hotel avec piscine/],
   ['spa', /\bspa\b/], ['casino', /casino/], ['bowling', /bowling/], ['escalade', /escalade|bloc/],
   ['karting', /karting/], ['lasergame', /laser game|laser tag/], ['escapegame', /escape game/],
   ['equitation', /equitation|cheval/], ['canoe', /canoe|kayak/],
   ['locationski', /location ski|louer des skis/], ['snowboard', /snowboard/]
  ];
  for (const [k, re] of wordFilters) if (re.test(w)) F.plus[k] = true;
  if (F.plus.reductions && !/reduction|promo|offres/.test(w)) delete F.plus.reductions; // « pas cher » = prix, pas une promo connue
  // Types de lieux : les mots règlent le filtre (pizza, dentiste, gare, musée…)
  for (const ty of TYPES) if (ty.words && ty.words.test(w)) F.plus[ty.k] = true;
  // Note minimum : « bien noté », « 4 étoiles », « note 4,5 »…
  const noteM = w.match(/(?:note|etoiles?|au moins)\s*(4[,.]5|3|4|5)\b/) || w.match(/\b(4[,.]5|3|4|5)\s*etoiles?\b/);
  if (noteM) F.rating = parseFloat(noteM[1].replace(',', '.'));
  else if (/bien note|bonne note|mieux note|meilleures notes/.test(w)) F.rating = 4;
  // Temps max : « à 10 minutes », « moins de 5 min »…
  const timeM = w.match(/(\d{1,3})\s*(?:min|minutes)\b/);
  if (timeM && +timeM[1] >= 1 && +timeM[1] <= 120) F.time = +timeM[1];
  if (/24 ?h|24h24|toute la nuit/.test(w)) F.open = 'h24';
  else if (/dimanche/.test(w)) F.open = 'dimanche';
  else if (/\btard\b|ce soir tard/.test(w)) F.open = 'late';
  else if (/\bouvert/.test(w)) F.open = 'now';
  let cats = CATS.filter(c => c[6] && words.some(x => c[6].split(' ').some(k => k === x || (x.length > 3 && k.length > 3 && (k.startsWith(x) || x.startsWith(k)))))).map(c => c[0]);
  // « parc toboggan gratuit » : aires de jeux + parcs, le toboggan fait le tri.
  if (F.plus.toboggan && !cats.includes('jeux')) cats.unshift('jeux');
  if (F.plus.attractions) cats = ['attractions'];
  if (F.plus.halal && !cats.includes('eat')) cats.unshift('eat');
  if (/parking relais|relais tram|relais bus/.test(w)) cats = ['relais'];
  else if (cats.includes('relais') && cats.includes('parking')) cats = cats.filter(c => c !== 'parking');
  if (cats.includes('bank') && cats.includes('atm') && !/distributeur|retirer|argent/.test(w)) cats = cats.filter(c => c !== 'atm');
  if (cats.includes('magasins') && cats.length > 1 && !/magasin|boutique|shopping/.test(w)) cats = cats.filter(c => c !== 'magasins');
  if (cats.includes('shop') && cats.includes('magasins')) cats = cats.filter(c => c !== 'magasins');
  if (cats.includes('parc') && cats.includes('jeux') && !/parc|jardin|balade/.test(w)) cats = cats.filter(c => c !== 'parc');
  // « avec parking / près du tram / avec toilettes » sont des filtres, pas la catégorie :
  // « kebab avec parking » cherche des kebabs, pas des parkings.
  if (F.plus.parking && cats.length > 1) cats = cats.filter(c => c !== 'parking');
  if (F.plus.tram && cats.length > 1) cats = cats.filter(c => c !== 'relais');
  if (F.plus.toilettes && cats.length > 1) cats = cats.filter(c => c !== 'wc');
  if (F.plus.evnear && cats.length > 1) cats = cats.filter(c => c !== 'ev');
  if ((F.plus.vegetarien || F.plus.sansgluten || F.plus.drive || F.plus.livraison) && !cats.includes('eat')) cats.unshift('eat');
  if (Object.keys(F.plus).some(k => k.startsWith('g') && F.plus[k]) && !cats.includes('garage') && !cats.includes('pneus') && !cats.includes('lavage')) cats.unshift('garage');
  if (F.plus.glavage && !cats.includes('lavage')) cats.unshift('lavage');
  if (F.plus.gpneus && cats.includes('garage') && !cats.includes('pneus')) cats.push('pneus');
  if (F.plus.carburantacote && cats.length > 1) cats = cats.filter(c => c !== 'fuel');
  if (F.plus.distributeuracote && cats.length > 1) cats = cats.filter(c => c !== 'atm');
  if (F.plus.parkinggratuit && cats.length > 1) cats = cats.filter(c => c !== 'parking');
  if (F.plus.pharmaciedegarde && !cats.includes('pharma')) cats.unshift('pharma');
  if (F.plus.urgences && !cats.includes('urgences')) cats.unshift('urgences');
  if (F.plus.peche && !cats.includes('peche')) cats.unshift('peche');
  if (F.plus.veterinaire && !cats.includes('veto')) cats.unshift('veto');
  // Un type de lieu précis (dentiste, pizza…) suffit : pas besoin d'une catégorie large en plus,
  // sauf si d'autres mots demandent autre chose.
  const activeTypes = TYPES.filter(t => F.plus[t.k] && t.q);
  if (activeTypes.length && cats.length > 2) cats = cats.slice(0, 2);
  return cats.slice(0, 4);
 }
 function overpassQuery(cats, q, me) {
  const parts = [];
  const real = cats.filter(c => c !== 'mine');
  if (real.length) {
   for (const k of real) {
    const c = catBy(k);
    let radius = c[5] || 8000;
    if (S.tout) radius = Math.min(radius, 3000); // « Tout autour » : toutes catégories, près de toi
    if (S.F.dist) radius = Math.min(radius, Math.round(S.F.dist * 1200));
    c[4].split(';').filter(Boolean).forEach(s => parts.push(s + '(around:' + radius + ',' + me.lat.toFixed(4) + ',' + me.lon.toFixed(4) + ');'));
   }
  } else if (!cats.includes('mine')) {
   const rx = String(q).replace(/["\\]/g, '').slice(0, 40);
   parts.push('nwr["name"~"' + rx + '",i](around:15000,' + me.lat.toFixed(4) + ',' + me.lon.toFixed(4) + ');');
   parts.push('nwr["brand"~"' + rx + '",i](around:15000,' + me.lat.toFixed(4) + ',' + me.lon.toFixed(4) + ');');
  }
  for (const ty of TYPES) {
   if (!S.F.plus[ty.k] || !ty.q) continue;
   let radius = ty.radius;
   if (S.F.dist) radius = Math.min(radius, Math.round(S.F.dist * 1200));
   ty.q.split(';').filter(Boolean).forEach(part => parts.push(part + '(around:' + radius + ',' + me.lat.toFixed(4) + ',' + me.lon.toFixed(4) + ');'));
  }
  return '[out:json][timeout:25];(' + parts.join('') + ');out center tags 220;';
 }
 const withCap = (promise, ms) => Promise.race([promise,
  new Promise((_, rej) => setTimeout(() => rej(Error('délai réseau dépassé')), ms))]);

 // ---------- Repli Nominatim (même OpenStreetMap, autre porte d'entrée) ----------
 // Quand les serveurs Overpass sont en panne/saturés, Nominatim répond
 // encore (vérifié le 15/12/2026 : « ice cream » autour de Strasbourg).
 // Il cherche par mot-clé : on traduit les mots français courants vers le
 // type OpenStreetMap, sinon on envoie la recherche telle quelle.
 const NOMI_WORDS = [
  [/glace|glacier/, 'ice cream'], [/kebab|doner/, 'kebab'], [/pizza/, 'pizza'],
  [/pharmacie/, 'pharmacy'], [/boulangerie|pain/, 'bakery'], [/supermarche|courses/, 'supermarket'],
  [/toilettes|\bwc\b/, 'toilets'], [/parking|garer/, 'parking'], [/hotel|dormir/, 'hotel'],
  [/musee/, 'museum'], [/piscine|nager/, 'swimming pool'], [/cinema/, 'cinema'],
  [/garage|depanneur/, 'car repair'], [/essence|carburant|station/, 'fuel'],
  [/recharge|borne/, 'charging station'], [/distributeur|argent/, 'atm'], [/banque/, 'bank'],
  [/poste|colis/, 'post office'], [/veterinaire|veto/, 'veterinary'], [/laverie/, 'laundry'],
  [/lavage/, 'car wash'], [/pneu/, 'tyres'], [/cafe/, 'cafe'], [/\bbar\b|biere/, 'bar'],
  [/restaurant|manger|resto/, 'restaurant'], [/parc|jardin/, 'park'], [/hopital|urgences/, 'hospital'],
  [/theatre|spectacle/, 'theatre'], [/camping/, 'camp site'], [/velo/, 'bicycle rental']
 ];
 const NOMI_CATS = { eat: 'restaurant', cafe: 'cafe', visit: 'museum', parc: 'park', jeux: 'playground', swim: 'swimming pool', sport: 'sports centre', out: 'cinema', sleep: 'hotel', shop: 'supermarket', wc: 'toilets', atm: 'atm', bank: 'bank', fuel: 'fuel', ev: 'charging station', parking: 'parking', relais: 'parking', pharma: 'pharmacy', spectacle: 'theatre', mall: 'shopping mall', magasins: 'shop', urgences: 'hospital', garage: 'car repair', lavage: 'car wash', pneus: 'tyres', laverie: 'laundry', poste: 'post office', eau: 'drinking water', velos: 'bicycle rental', veto: 'veterinary', view: 'viewpoint' };
 async function nominatimPlaces(cats, q, me) {
  const w = plain(q);
  const hit = NOMI_WORDS.find(([re]) => re.test(w));
  const term = hit ? hit[1] : (q && plain(q).length > 2 ? q : NOMI_CATS[cats.find(c => c !== 'mine')] || '');
  if (!term) return null;
  const radiusKm = Math.max(2, Math.min(25, (S.radiusM || 5000) / 1000));
  const dLat = radiusKm / 111, dLon = radiusKm / (111 * Math.max(.3, Math.cos(rad(me.lat))));
  const viewbox = [me.lon - dLon, me.lat + dLat, me.lon + dLon, me.lat - dLat].map(v => v.toFixed(5)).join(',');
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&addressdetails=1&extratags=1&namedetails=1&bounded=1&accept-language=fr&viewbox=' + viewbox + '&q=' + encodeURIComponent(term);
  const j = await getJSON(url, 15000);
  if (!Array.isArray(j)) throw Error('réponse Nominatim illisible');
  return j.map(r => {
   const a = r.address || {}, x = r.extratags || {}, nd = r.namedetails || {};
   const name = nd.name || String(r.display_name || '').split(',')[0].trim();
   const tags = {
    name, amenity: r.type || '', opening_hours: x.opening_hours || '',
    phone: x.phone || x['contact:phone'] || '', website: x.website || x['contact:website'] || '',
    'addr:housenumber': a.house_number || '', 'addr:street': a.road || '',
    'addr:postcode': a.postcode || '', 'addr:city': a.city || a.town || a.village || ''
   };
   return makePlace({ type: (r.osm_type || 'n')[0], id: r.osm_id, lat: +r.lat, lon: +r.lon, tags }, cats, me);
  }).filter(Boolean);
 }
 // ---------- Cache des derniers résultats (même recherche, même coin) ----------
 function cacheSave(cats, q, me, list) {
  safe(() => store.set('am830cache', {
   at: Date.now(), q: plain(q), cats: cats.join(','), lat: me.lat, lon: me.lon,
   res: list.slice(0, 60).map(x => ({ ...x, g: x.g || null, parkingNear: null, transitNear: null, evNear: null }))
  }));
 }
 function cacheLoad(cats, q, me) {
  const c = safe(() => store.get('am830cache', null), null);
  if (!c || !Array.isArray(c.res) || !c.res.length) return null;
  if (c.q !== plain(q) || c.cats !== cats.join(',')) return null;
  if (Date.now() - c.at > 7 * 24 * 3600e3) return null;
  if (havKm(me.lat, me.lon, c.lat, c.lon) > 3) return null;
  return { at: c.at, res: c.res.map(x => ({ ...x, d: havKm(me.lat, me.lon, x.lat, x.lon) })) };
 }

 async function search(cats, q, forceRoad) {
  const me = origin();
  const token = ++S.token;
  S.cats = cats.slice(); S.sel = null; S.dirtyCat = false; S.dirtyToutes = false; 
  S.compare = []; S.compareOpen = false; S.qrFor = null; S.pendingCenter = null;
  S.nearbyBusy = {}; S.nearbyDone = {};
  S.tout = !q && !S.catFilter;
  S.radiusM = S.F.dist ? S.F.dist * 1000 : S.tout ? 3000
   : Math.max(1000, ...cats.map(k => catBy(k)[5] || 0), ...TYPES.filter(t => S.F.plus[t.k]).map(t => t.radius || 0));
  // Étiquette honnête : catégorie seulement si Roudousa l'a choisie dans Filtres,
  // sinon c'est sa recherche, sur « Toutes ».
  S.label = (S.catFilter ? catBy(S.catFilter)[1] + ' ' + catBy(S.catFilter)[2] : q ? '« ' + q + ' »' : S.center ? '📍 Autour du point choisi' : '🌍 Tout autour de toi') + (S.center && (q || S.catFilter) ? ' · point choisi' : '');
  if (!me) { S.res = []; S.err = 'Position GPS inconnue pour l’instant. Attends le GPS, puis touche ↻ Actualiser.'; redraw(); return; }
  S.busy = true; S.err = ''; S.googleNote = ''; S.osmNote = '';
  redraw();
  try {
   let list = [];
   if (cats.includes('mine')) list = list.concat(minePlaces(me));
   if (!cats.length || cats.some(c => c !== 'mine')) {
    const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(overpassQuery(cats, q, me));
    const j = await withCap(getJSON(url, 45000), 46000);
    if (token !== S.token) return;
    const seen = new Set();
    const raw = (j.elements || []).map(el => makePlace(el, cats, me)).filter(Boolean).filter(x => {
     const k = x.id + '|' + plain(x.name) + '|' + x.lat.toFixed(4) + '|' + x.lon.toFixed(4);
     if (seen.has(k)) return false; seen.add(k); return true;
    });
    // Les équipements de jeux (toboggan…) rejoignent l'aire de jeux voisine au lieu de la doubler.
    const grounds = raw.filter(x => x.cat === 'jeux' && x.t.leisure === 'playground');
    list = list.concat(raw.filter(x => {
     if (x.cat === 'jeux' && x.t.playground && x.equip.length) {
      const near = grounds.find(g => havKm(x.lat, x.lon, g.lat, g.lon) < 0.09);
      if (near) { near.equip = [...new Set(near.equip.concat(x.equip))]; return false; }
     }
     return true;
    }));
   }
   if (!list.length && cats.some(c => c !== 'mine')) {
    const extra = await nominatimPlaces(cats, q, me).catch(() => null);
    if (token !== S.token) return;
    if (extra && extra.length) {
     list = extra;
     S.osmNote = 'Lieux trouvés via Nominatim (OpenStreetMap), en complément des serveurs Overpass.';
    }
   }
   S.res = list.sort((a, b) => a.d - b.d).slice(0, 160);
   if (S.res.length) cacheSave(cats, q, me, S.res);
   if (!S.radiusM && S.res.length) S.radiusM = Math.round(Math.max(...S.res.map(x => x.d)) * 1000);
   S.fitKey = 's' + token;
   if (!S.res.length) S.err = cats.includes('mine') && cats.length === 1
    ? 'Aucun lieu favori pour l’instant : touche ☆ à côté d’un lieu pour l’ajouter à Mes lieux.'
    : S.tout ? 'Rien trouvé autour de toi pour l’instant. Touche ↻ Actualiser pour réessayer.' : 'Rien trouvé dans le coin pour cette recherche. Essaie un autre mot.';
  } catch (err) {
   if (token !== S.token) return;
   // Les serveurs Overpass sont en panne/saturés (vu en 4G le 15/12/2026) :
   // on ne s'arrête pas là. 1) Nominatim (OpenStreetMap), 2) Google seul si
   // une clé est enregistrée, 3) derniers résultats gardés pour cette même
   // recherche dans le même coin. Erreur seulement si tout échoue vraiment.
   let fallback = await nominatimPlaces(cats, q, me).catch(() => null);
   if (token !== S.token) return;
   if (fallback && fallback.length) {
    S.osmNote = 'Serveurs OpenStreetMap (Overpass) injoignables pour le moment : lieux via Nominatim (OpenStreetMap).';
   } else if (gKey()) {
    fallback = await googleOnlyPlaces(cats, q, me).catch(() => null);
    if (token !== S.token) return;
    if (fallback && fallback.length) S.osmNote = 'OpenStreetMap injoignable pour le moment : lieux Google seuls (ta clé).';
   }
   if (fallback && fallback.length) {
    S.res = fallback.sort((a, b) => a.d - b.d).slice(0, 160);
    cacheSave(cats, q, me, S.res);
   } else {
    const cached = cacheLoad(cats, q, me);
    if (cached) {
     S.res = cached.res.sort((a, b) => a.d - b.d);
     S.osmNote = 'Réseau OpenStreetMap injoignable : derniers résultats gardés du ' +
      new Date(cached.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' à ' +
      new Date(cached.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) +
      ' pour cette recherche dans ce coin. Touche ↻ Actualiser pour réessayer.';
    } else {
     S.res = [];
     S.err = 'Recherche impossible pour le moment : les serveurs OpenStreetMap (Overpass et Nominatim) ne répondent pas' +
      (gKey() ? ', et Google non plus' : '') + ', malgré la connexion. Réessaie dans quelques minutes avec ↻ Actualiser.';
    }
   }
  }
  S.busy = false;
  redraw();
  if (S.res && S.res.length) {
   fetchRoad(S.res, !!forceRoad);
   ensureNearbyForFilters();
   if (S.F.plus.tplaceslibres) ensurePlacesLibres();
   if (!S.tout && !/lieux Google seuls/.test(S.osmNote)) enrichGoogle(S.res, q && plain(q).length > 2 ? q : S.label.replace(/[^\p{L}\p{N} ,/-]/gu, '').trim(), token);
  }
 }
 function go(q) {
  S.q = String(q || '').trim();
  if (!S.q) { resetIdle(); redraw(); return; }
  S.center = null; // une nouvelle recherche écrite/vocale repart de ma position
  saveRecent(S.q);
  // parseQuery remet la catégorie sur « Toutes » et réinitialise les filtres
  // incompatibles : une recherche écrite/vocale n'est jamais bloquée par l'ancienne.
  const cats = parseQuery(S.q);
  search(cats, S.q, true);
 }
 const TOUT_CATS = CATS.map(c => c[0]).filter(k => k !== 'mine' && k !== 'magasins');
 // État de démarrage / après effacement : carte vide (juste ma position, et ma voiture
 // garée si je l'ai marquée), aucun lieu, aucun filtre, aucune recherche lancée.
 function resetIdle(keepDrawer) {
  S.token++; // annule toute recherche en cours : ses résultats ne s'afficheront pas
  S.q = ''; S.cats = []; S.label = ''; S.res = null; S.busy = false; S.err = '';
  S.sel = null; S.catFilter = null; S.dirtyCat = false; S.dirtyToutes = false; S.dirtyTypes = false;
  S.tout = false; S.googleNote = ''; S.osmNote = ''; S.fitKey = ''; S.radiusM = 0;
  S.center = null; S.pendingCenter = null; S.compare = []; S.compareOpen = false; S.follow = true;
  S.waypoint = null; S.qrFor = null; S.nearbyBusy = {}; S.nearbyDone = {};
  if (!keepDrawer) S.drawer = false;
  S.F = { open: 'all', dist: 0, time: 0, rating: 0, sort: 'best', price: 0, plus: {} };
 }
 // « Tout autour » explicite seulement (bouton / filtre choisi / Chercher ici) :
 // jamais automatique à l'ouverture.
 function searchAll() {
  S.q = ''; S.catFilter = null; S.dirtyCat = false; S.dirtyToutes = false;
  S.F = { open: 'all', dist: 0, time: 0, rating: 0, sort: S.F.sort, price: 0, plus: {} };
  search(TOUT_CATS, '', true);
 }
 const searchToutKeepFilters = () => search(TOUT_CATS, '', true);
 function searchCat(k, keepFilters) {
  // Catégorie choisie par Roudousa lui-même (tiroir Filtres ou ⭐ Mes lieux) :
  // elle vaut pour cette recherche précise seulement.
  S.q = ''; S.catFilter = k;
  if (!keepFilters) {
   S.F.plus = {}; S.F.price = 0; S.F.open = 'all'; S.F.dist = 0; S.F.time = 0; S.F.rating = 0;
  }
  search([k], catBy(k)[2], true);
 }

 // ---------- Tri, meilleur résultat, vue filtrée ----------
 function score(x) {
  let s = 100 - Math.min(60, roadKm(x) * 6);
  const o = openOf(x);
  s += o === true ? 25 : o === false ? -40 : 5;
  if (S.F.open === 'late' && lateOf(x) === true) s += 20;
  if (S.F.open === 'h24' && is24(x)) s += 20;
  if (S.F.open === 'dimanche' && sundayOf(x) === true) s += 20;
  if (x.g && x.g.rating) s += x.g.rating * 6 + Math.min(8, Math.log10((x.g.count || 0) + 1) * 3);
  const b = budgetOf(x);
  if (S.F.price && b.b && b.b <= S.F.price) s += 8;
  if (!S.F.price && b.b === 1) s += 3;
  for (const k of Object.keys(S.F.plus)) if (S.F.plus[k] && plusOk(x, k)) s += 4;
  if (S.q && plain(x.name).includes(plain(S.q))) s += 15;
  if (isMine(x)) s += 6;
  return s;
 }
 function view() {
  let list = (S.res || []).slice();
  list = list.filter(x => {
   if (S.F.dist && roadKm(x) > S.F.dist) return false;
   if (S.F.time && timeOf(x).min > S.F.time) return false;
   if (S.F.rating) { const r = ratingOf(x); if (r == null || r < S.F.rating) return false; }
   if (S.F.price) { const b = budgetOf(x); if (!b.b || b.b > S.F.price) return false; }
   for (const k of Object.keys(S.F.plus)) if (S.F.plus[k] && !plusOk(x, k)) return false;
   return true;
  });
  const closed = x => openOf(x) === false;
  const rank = x => S.F.open === 'late' ? (lateOf(x) === true ? 0 : lateOf(x) === false ? 2 : 1)
   : S.F.open === 'h24' ? (is24(x) ? 0 : x.oh ? 2 : 1)
   : S.F.open === 'dimanche' ? (sundayOf(x) === true ? 0 : sundayOf(x) === false ? 2 : 1) : 0;
  list.sort((a, b) => {
   const ca = closed(a) ? 1 : 0, cb = closed(b) ? 1 : 0;
   if (ca !== cb) return ca - cb;
   const ra = rank(a), rb = rank(b);
   if (ra !== rb) return ra - rb;
   if (S.F.sort === 'near') return roadKm(a) - roadKm(b);
   if (S.F.sort === 'rated') return ((b.g && b.g.rating) || 0) - ((a.g && a.g.rating) || 0) || roadKm(a) - roadKm(b);
   return score(b) - score(a) || roadKm(a) - roadKm(b);
  });
  return list;
 }
 function bestOf(list) {
  const open = list.filter(x => openOf(x) !== false);
  const pool = open.length ? open : list;
  if (!pool.length) return null;
  return pool.reduce((a, b) => score(a) >= score(b) ? a : b);
 }

 // ---------- Affichage ----------
 const redraw = () => { if (document.querySelector('#screen .am830') || (typeof tab !== 'undefined' && tab === 'outils' && (AP.S.sub === 'autour' || AP.S.sub === 'activites'))) safe(() => render()); };
 function openTxt(x) {
  const o = openOf(x);
  if (o == null) return '<span class="am830-mut">horaires inconnus</span>';
  if (o) return '<b class="am830-open">ouvert</b>' + (is24(x) ? ' 24h/24' : x.until && x.until !== '24 h/24' ? ' jusqu’à ' + e(x.until) : '');
  return '<b class="am830-closed">fermé</b>' + (x.next ? ' · ouvre à ' + e(x.next) : '');
 }
 // ⏰ Ferme bientôt : seulement si l'heure de fermeture est connue et proche (≤ 60 min).
 function closesSoonMin(x) {
  if (openOf(x) !== true || !x.until || x.until === '24 h/24') return null;
  const m = String(x.until).match(/^(\d{1,2})[:h](\d{2})/);
  if (!m) return null;
  const now = new Date();
  let diff = (+m[1] * 60 + +m[2]) - (now.getHours() * 60 + now.getMinutes());
  if (diff < 0) diff += 1440; // fermeture après minuit
  return diff > 0 && diff <= 60 ? diff : null;
 }
 function tagsHtml(x) {
  const out = [];
  const free = freeOf(x), b = budgetOf(x);
  if (free === true) out.push('<i class="am830-tag" style="background:#16a34a">GRATUIT</i>');
  else if (free === false) out.push('<i class="am830-tag" style="background:#9333ea">PAYANT' + (x.t.charge ? ' ' + e(x.t.charge) : b.b ? ' ' + '€'.repeat(b.b) : '') + '</i>');
  else if (b.b) out.push('<i class="am830-tag am830-tag-soft">' + '€'.repeat(b.b) + (b.est ? ' estimé' : '') + '</i>');
  const cs = closesSoonMin(x);
  if (cs != null) out.push('<i class="am830-tag" style="background:#d97706">⏰ Ferme bientôt · ' + cs + ' min</i>');
  if (halalOf(x) === true) out.push('<i class="am830-tag" style="background:#15803d">halal</i>');
  if (slideOf(x)) out.push('<i class="am830-tag" style="background:#2563eb">🛝 toboggan</i>');
  if (waterGamesOf(x)) out.push('<i class="am830-tag" style="background:#0284c7">💦 jeux d’eau</i>');
  if (x.t.wheelchair === 'yes') out.push('<i class="am830-tag am830-tag-soft">♿</i>');
  if (plusState(x, 'parking') === true && x.cat !== 'parking' && x.cat !== 'relais') out.push('<i class="am830-tag am830-tag-soft">🅿️</i>');
  if (plusState(x, 'wifi') === true) out.push('<i class="am830-tag am830-tag-soft">📶</i>');
  if (plusState(x, 'animaux') === true) out.push('<i class="am830-tag am830-tag-soft">🐶</i>');
  if (x.transitNear && x.transitNear.name) out.push('<i class="am830-tag am830-tag-soft">🚊 ' + e(kmTxt(x.transitNear.d)) + '</i>');
  if (x.evNear && x.evNear.name) out.push('<i class="am830-tag am830-tag-soft">🔌 ' + e(kmTxt(x.evNear.d)) + '</i>');
  if (S.F.open === 'dimanche' && sundayOf(x) === true) out.push('<i class="am830-tag" style="background:#15803d">📅 ouvert dimanche</i>');
  if (x.g && x.g.rating) out.push('<i class="am830-tag am830-tag-soft">⭐ ' + String(x.g.rating).replace('.', ',') + (x.g.count ? ' (' + x.g.count + ')' : '') + ' Google</i>');
  return out.length ? '<span class="am830-tags">' + out.join('') + '</span>' : '';
 }
 const FOOD_IC = [[/kebab|doner|turkish/, '🥙'], [/pizz/, '🍕'], [/burger/, '🍔'], [/tacos|mexican/, '🌮'], [/sushi|japanese|asian|chinese|thai|wok/, '🍜'], [/chicken|poulet/, '🍗'], [/sandwich|bagel|snack|crepe/, '🥪'], [/lebanese|couscous|oriental/, '🫓'], [/indian/, '🍛']];
 function icOf(x) {
  if (x.cat === 'eat') {
   const c = plain((x.t.cuisine || '') + ' ' + x.name);
   const f = FOOD_IC.find(([re]) => re.test(c));
   if (f) return f[1];
   return x.t.amenity === 'fast_food' ? '🍟' : '🍽️';
  }
  return catBy(x.cat)[1];
 }
 // Téléphone connu (OpenStreetMap ou Google) : affiché directement, touchable pour appeler.
 // Inconnu = rien d'inventé, pas de numéro affiché.
 const telHref = x => 'tel:' + String(x.phone || '').replace(/[^+0-9]/g, '');
 function googleUrl(x) {
  if (x.g && x.g.mapsUri) return x.g.mapsUri; // page Google du lieu, si Google Places la donne
  const q = [x.name, x.addr || ''].filter(Boolean).join(' ');
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
 }
 function contactHtml(x) {
  return `<span class="am830-contact">
   ${x.phone ? `<a class="am830-tel" href="${e(telHref(x))}" aria-label="Appeler ${e(x.name)}">📞 ${e(x.phone)}</a>` : ''}
   <a class="am830-glink" href="${e(googleUrl(x))}" target="_blank" rel="noopener" aria-label="Voir ${e(x.name)} sur Google Maps">🔎 Voir sur Google Maps</a>
   <button type="button" class="am830-guide" data-act="am830:go:${e(x.id)}">🧭 Guide-moi là-bas</button>
  </span>`;
 }
 function rowHtml(x, best) {
  const c = catBy(x.cat), closed = openOf(x) === false;
  const isBest = best && x.id === best.id;
  return `<div class="am830-row${isBest ? ' best' : ''}${closed ? ' closed' : ''}${S.sel === x.id ? ' on' : ''}" style="--cat:${c[3]}">
   <button type="button" class="am830-main" data-act="am830:sel:${e(x.id)}" aria-label="Fiche de ${e(x.name)}">
    <span class="am830-ic" style="background:${c[3]}">${icOf(x)}</span>
    <span class="am830-txt">
     ${isBest ? '<small class="am830-bestlab">⭐ Meilleur résultat</small>' : ''}
     <b>${e(x.name)}</b>
     <small class="am830-dist">${e(distTxt(x))}</small>
     <small class="am830-sub">${c[1]} ${e(c[2])} · ${openTxt(x)}${x.info ? ' · ' + e(x.info) : ''}</small>
     ${tagsHtml(x)}
    </span>
   </button>
   <span class="am830-rowside">
    <button type="button" class="am830-star" data-act="am830:star:${e(x.id)}" aria-label="${isMine(x) ? 'Retirer de' : 'Ajouter à'} Mes lieux : ${e(x.name)}">${isMine(x) ? '★' : '☆'}</button>
    <button type="button" class="am830-cmp${S.compare.includes(x.id) ? ' on' : ''}" data-act="am830:compare:${e(x.id)}" aria-pressed="${S.compare.includes(x.id)}" aria-label="Comparer ${e(x.name)} avec un autre lieu">⚖️</button>
   </span>
   ${contactHtml(x)}
  </div>`;
 }
 function suggestHtml() {
  const R = recents(), mine = myPlaces();
  const ex = ['parc toboggan gratuit', 'kebab halal pas cher ouvert', 'parking relais tram'];
  return `<div class="am830-suggest" id="am830suggest" hidden>
   ${R.length ? '<div class="am830-sug-h">Recherches récentes</div>' + R.map(q => `<button type="button" data-act="am830:q:${encodeURIComponent(q)}">🕘 ${e(q)}</button>`).join('') : ''}
   <div class="am830-sug-h">Essaie par exemple</div>
   ${ex.map(q => `<button type="button" data-act="am830:q:${encodeURIComponent(q)}">🔎 ${e(q)}</button>`).join('')}
   <button type="button" data-act="am830:cat:mine">⭐ Mes lieux (${mine.length})</button>
  </div>`;
 }
 // Suggestions discrètes selon l'heure et la météo (connue de l'app) : ce sont des
 // boutons de recherche, aucun lieu n'est affiché sur la carte tant qu'on ne touche pas.
 function idleSuggestions() {
  const h = new Date().getHours(), m = meteoNow(), out = [];
  if (m && m.rainy) out.push(['🌧️', 'Musée intérieur', 'musée intérieur'], ['🛍️', 'Centre commercial', 'centre commercial']);
  else if (m && m.hot) out.push(['🏊', 'Piscine', 'piscine'], ['🍦', 'Glace', 'glace']);
  else if (m && m.sunny) out.push(['🌳', 'Parc gratuit', 'parc gratuit'], ['☀️', 'Terrasse', 'terrasse']);
  if (h >= 5 && h < 11) out.push(['🥖', 'Boulangerie ouverte', 'boulangerie ouverte'], ['☕', 'Café petit-déjeuner', 'café petit-déjeuner']);
  else if (h >= 11 && h < 15) out.push(['🍽️', 'Manger ouvert pas cher', 'manger ouvert pas cher'], ['🥙', 'Kebab halal ouvert', 'kebab halal ouvert']);
  else if (h >= 15 && h < 19) out.push(['🛝', 'Parc toboggan gratuit', 'parc toboggan gratuit'], ['🍦', 'Glace', 'glace']);
  else if (h >= 19 && h < 23) out.push(['🍽️', 'Restaurant ouvert', 'restaurant ouvert'], ['☕', 'Boire un verre', 'boire un verre']);
  else out.push(['🌙', 'Ouvert tard', 'manger ouvert tard'], ['💊', 'Pharmacie de garde', 'pharmacie de garde']);
  const seen = new Set();
  return out.filter(([, , q]) => !seen.has(q) && seen.add(q)).slice(0, 4);
 }
 function initialHtml() {
  const R = recents(), mine = myPlaces(), sug = idleSuggestions();
  return `<div class="am830-empty">
   <b>Écris ou dis ce que tu cherches</b>
   <p>La carte reste vide tant que tu n'as pas cherché : écris en haut, touche le micro dans la barre de recherche, choisis un filtre, ou touche la carte puis « 📍 Chercher ici ».</p>
   <p class="am830-suglab">🕘 Selon l'heure${meteoNow() ? ' et la météo (' + e(meteoTxt()) + ')' : ''}</p>
   ${sug.map(([ic, lab, q]) => `<button type="button" class="am830-ex" data-act="am830:q:${encodeURIComponent(q)}"><span>${ic}</span>${e(lab)}</button>`).join('')}
   ${R.length ? '<p class="am830-suglab">Recherches récentes</p>' + R.map(q => `<button type="button" class="am830-ex" data-act="am830:q:${encodeURIComponent(q)}"><span>🕘</span>${e(q)}</button>`).join('') : ''}
   ${mine.length ? `<button type="button" class="am830-ex" data-act="am830:cat:mine"><span>⭐</span>Mes lieux (${mine.length})</button>` : ''}
   <p class="am830-src2">Filtres sur <b>« Tout »</b> par défaut, rien de coché. Lieux OpenStreetMap${gKey() ? ' + Google (ta clé est enregistrée)' : ' seul — Google en option dans les réglages'}.</p>
  </div>`;
 }
 // Honnêteté des filtres : combien de lieux écartés, et combien parce que l'info
 // n'est pas renseignée (OpenStreetMap/Google) plutôt que connue négative.
 function filterBannerHtml(list) {
  const res = S.res || [];
  if (!activeFilters() || !res.length || list.length >= res.length) return '';
  let unknown = 0;
  for (const x of res) {
   if (list.includes(x)) continue;
   let unk = false;
   if (S.F.rating && ratingOf(x) == null) unk = true;
   for (const k of Object.keys(S.F.plus)) if (S.F.plus[k] && plusState(x, k) === null) unk = true;
   if (unk) unknown++;
  }
  const busy = Object.keys(NEARBY).filter(k => S.F.plus[k] && S.nearbyBusy[k]);
  return `<div class="am830-fbanner">⚠️ Filtres actifs : <b>${res.length - list.length} lieu(x) écarté(s)</b>${unknown ? `, dont <b>${unknown} parce que l’info n’est pas renseignée</b> dans OpenStreetMap${gKey() ? '/Google' : ''} (rien n’est inventé)` : ''}.${S.F.rating && !gKey() ? ' ⭐ Sans clé Google, les lieux sont sans note : le filtre Note écarte tout.' : ''}${busy.length ? ' Recherche « à côté du lieu » en cours dans OpenStreetMap…' : ''} <button type="button" class="am830-refresh" data-act="am830:reset">🧹 Enlever les filtres</button></div>`;
 }
 function bannersHtml() {
  let out = '';
  if (S.waypoint) out += `<div class="am830-wpbanner">🛣️ Étape : <b>${e(S.waypoint.name)}</b> — touche un lieu puis « 🧭 Guide-moi là-bas », le trajet passera par cette étape. <button type="button" class="am830-refresh" data-act="am830:etape:off">Retirer l’étape</button></div>`;
  if (S.compare.length) {
   const names = S.compare.map(id => { const x = findPlaceSafe(id); return x ? x.name : ''; }).filter(Boolean);
   out += `<div class="am830-cmpbanner">⚖️ Comparer : <b>${e(names.join('  ·  '))}</b>${S.compare.length < 2 ? ' — touche ⚖️ sur un 2e lieu' : ` <button type="button" class="am830-refresh" data-act="am830:compare:open">Voir côte à côte</button>`} <button type="button" class="am830-refresh" data-act="am830:compare:clear">✕</button></div>`;
  }
  return out;
 }
 const findPlaceSafe = id => (S.res || []).find(x => x.id === id);
 function priceTxt(x) {
  const free = freeOf(x), b = budgetOf(x);
  if (free === true) return 'GRATUIT';
  if (free === false) return 'PAYANT' + (x.t.charge ? ' · ' + x.t.charge : b.b ? ' · ' + '€'.repeat(b.b) : '');
  return b.b ? '€'.repeat(b.b) + (b.est ? ' estimé' : '') : 'non renseigné';
 }
 function hoursTxt(x) {
  const o = openOf(x), cs = closesSoonMin(x);
  if (o == null) return 'horaires inconnus';
  if (o) return 'ouvert' + (is24(x) ? ' 24h/24' : x.until ? ' jusqu’à ' + x.until : '') + (cs != null ? ' · ⏰ ferme bientôt (' + cs + ' min)' : '');
  return 'fermé' + (x.next ? ' · ouvre à ' + x.next : '');
 }
 function compareHtml() {
  const [a, b] = S.compare.map(findPlaceSafe);
  if (!a || !b) { S.compareOpen = false; return listHtml(); }
  const col = x => `<div class="am830-cmpcol"><span class="am830-ic" style="background:${catBy(x.cat)[3]}">${icOf(x)}</span><b>${e(x.name)}</b><small>${catBy(x.cat)[1]} ${e(catBy(x.cat)[2])}</small>
    <button type="button" class="am830-guide big" data-act="am830:go:${e(x.id)}">🧭 Guide-moi là-bas</button></div>`;
  const row = (lab, va, vb) => `<div class="am830-cmprow"><span>${lab}</span><b>${va}</b><b>${vb}</b></div>`;
  const t = x => { const v = timeOf(x); return (v.exact ? '' : '≈ ') + Math.max(1, Math.round(v.min)) + ' min'; };
  const note = x => x.g && x.g.rating ? '⭐ ' + String(x.g.rating).replace('.', ',') + '/5' + (x.g.count ? ' (' + x.g.count + ' avis)' : '') : 'non renseignée';
  const tel = x => x.phone ? `<a class="am830-tel2" href="${e(telHref(x))}">📞 ${e(x.phone)}</a>` : 'non renseigné';
  return `<div class="am830-compare">
   <div class="am830-fiche-h"><button type="button" class="am830-chipbtn" data-act="am830:compare:back">‹ Liste</button><b>⚖️ Comparer 2 lieux</b></div>
   <div class="am830-cmphead">${col(a)}${col(b)}</div>
   ${row('Distance', e(distTxt(a)), e(distTxt(b)))}
   ${row('Temps', t(a), t(b))}
   ${row('Note', note(a), note(b))}
   ${row('Prix', e(priceTxt(a)), e(priceTxt(b)))}
   ${row('Horaires', e(hoursTxt(a)), e(hoursTxt(b)))}
   ${row('Téléphone', tel(a), tel(b))}
  </div>`;
 }
 function listHtml() {
  if (S.busy) return `<div class="am830-empty"><b>Recherche ${e(S.label)} autour de toi…</b><p>${activeFilters() ? 'Catégorie : ' + (S.catFilter ? e(catBy(S.catFilter)[2]) : 'Toutes') + '.' : 'Tout est sur « Tout » : rien n’est filtré.'} OpenStreetMap${gKey() ? ' + Google' : ''}, distances par la route ensuite.</p></div>`;
  if (S.res == null) return initialHtml();
  const list = view(), best = bestOf(list);
  const head = `<div class="am830-listh"><b>${list.length} lieu${list.length > 1 ? 'x' : ''}${list.length < (S.res || []).length ? ' sur ' + S.res.length : ''}</b><span>${e(S.label)}</span><span style="flex:1"></span><button type="button" class="am830-refresh" data-act="am830:refresh">↻ Actualiser</button></div>`;
  if (!list.length) {
   return head + bannersHtml() + filterBannerHtml(list) + `<div class="am830-empty"><b>${e(S.err || 'Aucun lieu avec ces filtres.')}</b>
    ${(S.res || []).length ? `<p>${S.res.length} lieu(x) sans les filtres actuels.</p><button type="button" class="am830-ex" data-act="am830:reset"><span>🧹</span>Enlever les filtres</button>` : `<button type="button" class="am830-ex" data-act="am830:refresh"><span>↻</span>Réessayer</button>`}
   </div>`;
  }
  return head + bannersHtml() + filterBannerHtml(list) +
   `<div class="am830-list">${list.slice(0, 80).map(x => rowHtml(x, best)).join('')}</div>` +
   `<p class="am830-src">${e([S.osmNote, S.googleNote].filter(Boolean).join(' ') || 'Lieux OpenStreetMap.')} Distances et temps par la route (OSRM) ; « ≈ » = estimation quand le calcul par la route est indisponible.</p>`;
 }
 // ---------- Fiche lieu ----------
 function hoursCompare(x) {
  const osm = x.oh ? 'OpenStreetMap : ' + e(x.oh) + ' (' + (x.open == null ? 'état inconnu' : x.open ? 'ouvert' : 'fermé') + ')' : 'OpenStreetMap : horaires inconnus';
  if (!x.g) return `<p>🕘 ${osm}.</p>`;
  const today = (x.g.weekday || [])[(new Date().getDay() + 6) % 7] || '';
  const gTxt = 'Google : ' + (today ? e(today) : 'horaires non précisés') + (x.g.openNow == null ? '' : x.g.openNow ? ' (ouvert)' : ' (fermé)');
  if (x.open != null && x.g.openNow != null && x.open === x.g.openNow) return `<p>🕘 Horaires : <b class="am830-open">✓ pareil</b> des deux côtés.<br>${osm}<br>${gTxt}</p>`;
  if (x.open != null && x.g.openNow != null) return `<p>🕘 Horaires différents — on fait confiance à Google en premier.<br>${gTxt}<br>${osm}</p>`;
  return `<p>🕘 ${gTxt}<br>${osm}</p>`;
 }
 function detailsHtml(x) {
  const rows = [];
  const free = freeOf(x), b = budgetOf(x);
  if (x.cat === 'parc' || x.cat === 'jeux' || x.cat === 'attractions') {
   rows.push(free === true ? '<b class="am830-free">GRATUIT</b>'
    : free === false ? '<b class="am830-paid">PAYANT' + (x.t.charge ? ' · ' + e(x.t.charge) : b.b ? ' · ' + '€'.repeat(b.b) : '') + '</b>'
    : 'Gratuit ou payant : non renseigné' + (b.b ? ' · prix ' + '€'.repeat(b.b) + (b.est ? ' estimé' : '') : ''));
   if (x.equip.length) rows.push('🛝 Jeux : ' + e(x.equip.join(', ')));
   else if (x.cat === 'jeux') rows.push('🛝 Jeux : détail non renseigné dans OpenStreetMap (toboggan, balançoires… inconnus)');
   const age = [x.t.min_age ? 'dès ' + x.t.min_age + ' ans' : '', x.t.max_age ? 'jusqu’à ' + x.t.max_age + ' ans' : ''].filter(Boolean).join(' ');
   if (age) rows.push('👶 Âge : ' + e(age));
   if (x.t.surface) rows.push('Sol : ' + e(x.t.surface));
   if (x.cat === 'attractions' && x.t.attraction) rows.push('🎢 ' + e(x.t.attraction.replace(/_/g, ' ')));
  }
  if (x.cat === 'relais') {
   if (x.t.capacity) rows.push('🚊 ' + e(x.t.capacity) + ' places');
   if (x.t.network) rows.push('Réseau : ' + e(x.t.network));
   if (x.t.route_ref || x.t.ref) rows.push('Lignes : ' + e(x.t.route_ref || x.t.ref));
   rows.push(free === true ? '<b class="am830-free">GRATUIT</b>' : free === false ? '<b class="am830-paid">PAYANT</b>' : 'Prix du parking relais : non renseigné');
  }
  if (x.cat === 'parking' && x.t.capacity) rows.push('🅿️ ' + e(x.t.capacity) + ' places');
  if (halalOf(x) === true) rows.push('☪️ Halal (renseigné dans OpenStreetMap ou dans le nom)');
  if (x.t.outdoor_seating === 'yes') rows.push('☀️ Terrasse');
  if (x.t.wheelchair) rows.push('♿ Accessible fauteuil : ' + (x.t.wheelchair === 'yes' ? 'oui' : x.t.wheelchair === 'limited' ? 'partiellement' : 'non'));
  if (x.t.changing_table === 'yes' || x.t['toilets:changing_table'] === 'yes') rows.push('👶 Table à langer');
  if (x.t.cuisine) rows.push('Cuisine : ' + e(x.t.cuisine.replace(/[;_]/g, ' ')));
  if (b.b && x.cat !== 'parc' && x.cat !== 'jeux') rows.push('Prix : ' + '€'.repeat(b.b) + (b.est ? ' estimé (d’après le type)' : ' (' + e(b.src || 'renseigné') + ')'));
  const known = [['parking', '🅿️ Parking à côté'], ['tram', '🚊 Tram/bus à côté'], ['evnear', '🔌 Recharge électrique à côté'], ['toilettes', '🚻 Toilettes sur place'], ['cb', '💳 CB acceptée'], ['wifi', '📶 Wi-Fi'], ['animaux', '🐶 Animaux acceptés'], ['vegetarien', '🥗 Végétarien / vegan'], ['sansgluten', '🌾 Sans gluten'], ['drive', '🚗 Drive'], ['livraison', '🛵 Livraison'], ['clim', '❄️ Climatisation'], ['chaisebebe', '🪑 Chaise bébé']];
  for (const [k, l] of known) if (plusState(x, k) === true) rows.push(l + (k === 'tram' && x.transitNear && x.transitNear.name ? ' : ' + e(x.transitNear.name) + ' · ' + e(kmTxt(x.transitNear.d)) : k === 'evnear' && x.evNear && x.evNear.name ? ' : ' + e(x.evNear.name) + ' · ' + e(kmTxt(x.evNear.d)) : ''));
  if (x.cat === 'garage' || x.cat === 'pneus' || x.cat === 'lavage') {
   const garageGroup = PLUS_GROUPS.find(g => g[0].includes('Voiture')) || [null, []];
   const svc = garageGroup[1].filter(([k]) => plusState(x, k) === true).map(([, l]) => l);
   if (svc.length) rows.push('🔧 Services connus : ' + e(svc.join(' · ')));
   else rows.push('🔧 Services : détail non renseigné dans OpenStreetMap (vidange, pneus, diagnostic… inconnus)');
  }
  if (x.freePlaces != null) rows.push('🅿️ Places libres : <b>' + x.freePlaces + '</b> (Eurométropole de Strasbourg, temps réel)');
  if (x.cat === 'ev' && (x.t.charge || x.t.fee)) rows.push('🔌 Recharge : ' + e(x.t.charge || (x.t.fee === 'no' ? 'gratuite' : 'payante, prix non précisé')));
  if (x.cat === 'ev' && fastCharge(x.t) === true) rows.push('🔌 Recharge rapide (≥ 50 kW connue)');
  if ((x.cat === 'parking' || x.cat === 'relais') && x.t.maxheight) rows.push('🅿️ Hauteur max : ' + e(x.t.maxheight) + ' m');
  const langues = languesOf(x);
  if (langues.length) rows.push('🗣️ Langues parlées (connues) : ' + e(langues.join(', ')));
  if (plusState(x, 'tsanscontact') === true) rows.push('💳 Sans contact accepté');
  if (plusState(x, 'tpaiementmobile') === true) rows.push('📱 Paiement mobile accepté');
  if (plusState(x, 'tticketresto') === true) rows.push('🧾 Ticket resto accepté');
  if (sundayOf(x) === true) rows.push('📅 Ouvert le dimanche');
  else if (sundayOf(x) === false) rows.push('📅 Fermé le dimanche');
  if (x.g && x.g.rating) rows.push('⭐ Note Google : ' + String(x.g.rating).replace('.', ',') + '/5' + (x.g.count ? ' · ' + x.g.count + ' avis' : ''));
  return rows.length ? rows.map(r => `<p>${r}</p>`).join('') : '';
 }
 function qrHtml(x) {
  if (S.qrFor !== x.id) return '';
  let svg = '';
  try {
   if (typeof qrcode === 'function') {
    const q = qrcode(0, 'M'); q.addData(googleUrl(x)); q.make();
    svg = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
   }
  } catch (err) { svg = ''; }
  return `<div class="am830-qr">${svg ? `<div class="am830-qrbox">${svg}</div>` : ''}
   <p>📲 <b>Pour le passager :</b> scanne ce QR avec ton téléphone, il ouvre <b>${e(x.name)}</b> sur Google Maps${x.phone ? ' · 📞 ' + e(x.phone) : ''}.</p>
   ${svg ? '' : `<p><a class="am830-glink" href="${e(googleUrl(x))}" target="_blank" rel="noopener">🔎 Voir sur Google Maps</a></p>`}
  </div>`;
 }
 function ficheHtml(x) {
  const c = catBy(x.cat);
  const gps = safe(() => window.Stations830 ? Stations830.defaultGps() : { name: 'ton GPS' }, { name: 'ton GPS' });
  const photo = googlePhotoUrl(x);
  const park = x.parkingNear;
  const isStep = S.waypoint && S.waypoint.id === x.id;
  const cs = closesSoonMin(x);
  return `<div class="am830-fiche">
   <div class="am830-fiche-h">
    <button type="button" class="am830-chipbtn" data-act="am830:back">‹ Liste</button>
    <span style="flex:1"></span>
    <button type="button" class="am830-chipbtn" data-act="am830:star:${e(x.id)}">${isMine(x) ? '★ Mes lieux' : '☆ Mes lieux'}</button>
   </div>
   <div class="am830-fiche-title"><span class="am830-ic big" style="background:${c[3]}">${icOf(x)}</span>
    <span><b>${e(x.name)}</b><small>${c[1]} ${e(c[2])} · ${openTxt(x)}${cs != null ? ' · <b class="am830-soon">⏰ Ferme bientôt · ' + cs + ' min</b>' : ''}</small></span></div>
   <p class="am830-dist big">${e(distTxt(x))}</p>
   <button type="button" class="am830-yaller" data-act="am830:go:${e(x.id)}">🧭 Guide-moi là-bas</button>
   <small class="am830-gpsnote">${S.waypoint && !isStep ? 'Trajet via Google Maps en passant par ton étape 🛣️ ' + e(S.waypoint.name) + ', puis ce lieu en destination.' : S.guideMode === 'walking' ? 'Itinéraire à pied via Google Maps, avec ce lieu en destination.' : S.guideMode === 'cycling' ? 'Itinéraire vélo via Google Maps, avec ce lieu en destination.' : S.guideMode === 'notoll' ? 'Itinéraire voiture sans péages via Google Maps, avec ce lieu en destination.' : 'Ouvre ' + e(gps.name) + ', ton GPS par défaut (Réglages → Navigation → Appli GPS), avec ce lieu en destination.'}</small>
   <div class="am830-fiche-contact">
    ${x.phone ? `<a class="am830-tel" href="${e(telHref(x))}" aria-label="Appeler ${e(x.name)}">📞 ${e(x.phone)}</a>` : '<span class="am830-mut">📞 Téléphone non renseigné</span>'}
    <a class="am830-glink" href="${e(googleUrl(x))}" target="_blank" rel="noopener">🔎 Voir sur Google Maps</a>
   </div>
   <div class="am830-fiche-btns" role="group" aria-label="Mode de guidage">
    ${[['driving', '🚗 Voiture'], ['walking', '🚶 À pied'], ['cycling', '🚲 Vélo'], ['notoll', '🛣️ Éviter péages']].map(([m, l]) =>
     `<button type="button" class="am830-chipbtn${S.guideMode === m ? ' on' : ''}" data-act="am830:guidemode:${m}" aria-pressed="${S.guideMode === m}">${S.guideMode === m ? '✓ ' : ''}${l}</button>`).join('')}
   </div>
   ${photo ? `<img class="am830-photo" src="${e(photo)}" alt="Photo Google de ${e(x.name)}" onerror="this.remove()">` : ''}
   ${x.addr ? `<p>📍 ${e(x.addr)}</p>` : ''}
   ${hoursCompare(x)}
   ${detailsHtml(x)}
   ${x.info ? `<p>${e(x.info)}</p>` : ''}
   <p>🅿️ Parking le plus proche : ${park ? '<b>' + e(park.name) + '</b> · ' + e(kmTxt(park.d)) + (park.free === true ? ' · gratuit' : park.free === false ? ' · payant' : '') : S.parkingBusy[x.id] ? 'recherche…' : 'non renseigné à moins de 1 km dans OpenStreetMap'}</p>
   <div class="am830-fiche-btns">
    <button type="button" class="am830-chipbtn${isStep ? ' on' : ''}" data-act="am830:etape:${isStep ? 'off' : e(x.id)}">${isStep ? '🛣️ Étape ajoutée ✓ (retirer)' : '🛣️ Ajouter comme étape'}</button>
    <button type="button" class="am830-chipbtn${S.compare.includes(x.id) ? ' on' : ''}" data-act="am830:compare:${e(x.id)}">⚖️ ${S.compare.includes(x.id) ? 'Dans la comparaison ✓' : 'Comparer'}</button>
    <button type="button" class="am830-chipbtn${S.qrFor === x.id ? ' on' : ''}" data-act="am830:qr:${e(x.id)}">📲 QR passager</button>
    <button type="button" class="am830-chipbtn" data-act="am830:share:${e(x.id)}">📤 Partager le lieu</button>
    ${x.website ? `<button type="button" class="am830-chipbtn" data-act="am830:site:${e(x.id)}">🌐 Site</button>` : ''}
   </div>
   ${qrHtml(x)}
   ${recents().length ? `<div class="am830-fiche-recents"><div class="am830-fsub">🕘 Recherches récentes</div>${recents().map(q => `<button type="button" class="am830-ex" data-act="am830:q:${encodeURIComponent(q)}"><span>🕘</span>${e(q)}</button>`).join('')}</div>` : ''}
  </div>`;
 }
 async function fetchParking(x) {
  if (x.parkingNear || S.parkingBusy[x.id] || x.cat === 'parking' || x.cat === 'relais') return;
  S.parkingBusy[x.id] = true;
  try {
   const q = '[out:json][timeout:15];nwr[amenity=parking][access!=private](around:1000,' + x.lat.toFixed(4) + ',' + x.lon.toFixed(4) + ');out center tags 20;';
   const j = await getJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 40000);
   const list = (j.elements || []).map(el => makePlace(el, ['parking'], { lat: x.lat, lon: x.lon })).filter(Boolean).sort((a, b) => a.d - b.d);
   if (list.length) x.parkingNear = { name: list[0].name, d: list[0].d, free: freeOf(list[0]), lat: list[0].lat, lon: list[0].lon };
  } catch (err) { /* parking inconnu : on le dit dans la fiche, sans inventer */ }
  S.parkingBusy[x.id] = false;
  if (S.sel === x.id && document.querySelector('#screen .am830')) redraw();
 }

 // ---------- Tiroir Filtres (à gauche, comme partout) ----------
 function drawerHtml() {
  if (!S.drawer) return '';
  const F = S.F;
  const chip = (act, txt, on, col) => `<button type="button" class="am830-fchip${on ? ' on' : ''}" data-act="${act}" data-fname="${e(plain(txt))}" aria-pressed="${on ? 'true' : 'false'}"${on && col ? ` style="background:${col};border-color:${col}"` : ''}>${txt}</button>`;
  const plusChip = ([k, l]) => chip('am830:fplus:' + k, (F.plus[k] ? '✓ ' : '') + l, !!F.plus[k]);
  // Sections dépliantes par thème : toucher le titre déplie/replie, badge = nombre choisi.
  const section = (id, title, badge, summary, body) => {
   const open = !!S.openSections[id];
   return `<div class="am830-fgroup">
    <button type="button" class="am830-fhead" data-act="am830:fsec:${id}" aria-expanded="${open ? 'true' : 'false'}">
     <span class="am830-fhead-t">${title}</span>
     <span class="am830-fhead-s">${e(summary)}</span>
     ${badge ? `<i class="am830-fbadge">${badge}</i>` : ''}
     <span class="am830-fchev">${open ? '⌃' : '⌄'}</span>
    </button>
    ${open ? `<div class="am830-fbody">${body}</div>` : ''}
   </div>`;
  };
  const q = plain(S.fsearch);
  // Recherche de filtre : trouve le bon filtre même dans une section repliée.
  let searchHtml = '';
  if (q) {
   const specials = [
    ['📅 Ouvert le dimanche', 'am830:fopen:dimanche', F.open === 'dimanche'],
    ['🟢 Ouvert maintenant', 'am830:fopen:now', F.open === 'now'],
    ['🌙 Ouvert tard (22 h 30)', 'am830:fopen:late', F.open === 'late'],
    ['🕛 Ouvert 24h/24', 'am830:fopen:h24', F.open === 'h24'],
    ['⏱️ Temps max 5 min', 'am830:ftime:5', F.time === 5],
    ['⏱️ Temps max 10 min', 'am830:ftime:10', F.time === 10],
    ['⏱️ Temps max 20 min', 'am830:ftime:20', F.time === 20],
    ['⭐ Note minimum 3★', 'am830:frating:3', F.rating === 3],
    ['⭐ Note minimum 4★', 'am830:frating:4', F.rating === 4],
    ['⭐ Note minimum 4,5★', 'am830:frating:4.5', F.rating === 4.5],
    ['💶 Prix €', 'am830:fprice:1', F.price === 1],
    ['💶 Prix jusqu’à €€', 'am830:fprice:2', F.price === 2],
    ['📍 Distance max 2 km', 'am830:fdist:2', F.dist === 2],
    ['📍 Distance max 5 km', 'am830:fdist:5', F.dist === 5],
    ['📍 Distance max 10 km', 'am830:fdist:10', F.dist === 10]
   ];
   const found = PLUS.filter(([, l]) => plain(l).includes(q)).map(plusChip)
    .concat(specials.filter(([l]) => plain(l).includes(q)).map(([l, act, on]) => chip(act, (on ? '✓ ' : '') + l, on)));
   searchHtml = `<div class="am830-fgroup"><div class="am830-fhead static"><span class="am830-fhead-t">🔎 Filtres trouvés (${found.length})</span></div>
    <div class="am830-fbody"><div class="am830-frow">${found.length ? found.join('') : '<p class="am830-fnote">Aucun filtre avec ce mot. Essaie « toboggan », « pneus », « dimanche », « halal »…</p>'}</div></div></div>`;
  }
  const catSummary = S.catFilter ? catBy(S.catFilter)[1] + ' ' + catBy(S.catFilter)[2] : 'Toutes';
  const openSummary = F.open === 'all' ? 'Tout' : F.open === 'now' ? 'Ouvert maintenant' : F.open === 'late' ? 'Tard' : F.open === 'dimanche' ? 'Dimanche' : '24h/24';
  const sections = [
   section('categorie', '🌍 Catégorie', S.catFilter ? 1 : 0, catSummary,
    `<p class="am830-fnote">Toujours sur <b>Toutes</b> par défaut : chercher « parc » marche même après un « kebab » dans Manger. Une catégorie choisie ici ne vaut que pour cette recherche ; la prochaine recherche écrite ou à la voix repart sur Toutes.</p>
     <div class="am830-cats">${chip('am830:fcat:toutes', '🌍 Toutes', !S.catFilter, '#16a34a')}${CATS.map(c => chip('am830:fcat:' + c[0], c[1] + ' ' + e(c[2]), S.catFilter === c[0], c[3])).join('')}</div>`),
   section('ouvert', '🕘 Ouvert', F.open !== 'all' ? 1 : 0, openSummary,
    `<div class="am830-frow">
      ${chip('am830:fopen:all', '🌍 Tout', F.open === 'all')}
      ${chip('am830:fopen:now', '🟢 Ouvert maintenant', F.open === 'now')}
      ${chip('am830:fopen:dimanche', '📅 Ouvert le dimanche', F.open === 'dimanche')}
      ${chip('am830:fopen:late', '🌙 Tard (22 h 30)', F.open === 'late')}
      ${chip('am830:fopen:h24', '🕛 24h/24', F.open === 'h24')}
     </div>
     <p class="am830-fnote">Par défaut <b>Tout</b> : ouverts et fermés s’affichent (fermés en bas, en gris). Horaires inconnus = jamais inventés.</p>`),
   section('distance', '📍 Distance / Temps', (F.dist ? 1 : 0) + (F.time ? 1 : 0), (F.dist ? F.dist + ' km' : 'Tout') + ' · ' + (F.time ? F.time + ' min' : 'Tout'),
    `<div class="am830-fsub">Distance max (par la route)</div>
     <div class="am830-frow">${[0, 1, 2, 5, 10, 20, 50].map(d => chip('am830:fdist:' + d, d ? d + ' km' : '🌍 Tout', F.dist === d)).join('')}</div>
     <div class="am830-fsub">⏱️ Temps max</div>
     <div class="am830-frow">${[0, 5, 10, 20].map(d => chip('am830:ftime:' + d, d ? d + ' min' : '🌍 Tout', F.time === d)).join('')}${F.time && ![5, 10, 20].includes(F.time) ? chip('am830:ftime:' + F.time, F.time + ' min (ta recherche)', true) : ''}</div>
     <p class="am830-fnote">Temps par la route (OSRM) quand calculé, sinon estimation écrite « ≈ ».</p>`),
   section('prixnote', '💶 Prix / Note', (F.price ? 1 : 0) + (F.rating ? 1 : 0), (F.price ? '€'.repeat(F.price) : 'Tout') + ' · ' + (F.rating ? String(F.rating).replace('.', ',') + '★' : 'Tout'),
    `<div class="am830-fsub">Prix</div>
     <div class="am830-frow">${chip('am830:fprice:0', '🌍 Tout', !F.price)}${chip('am830:fprice:1', '€', F.price === 1)}${chip('am830:fprice:2', 'Jusqu’à €€', F.price === 2)}${chip('am830:fprice:3', 'Jusqu’à €€€', F.price === 3)}</div>
     <p class="am830-fnote">Prix réel si renseigné (Google/OpenStreetMap), sinon estimé d’après le type et écrit « estimé ».</p>
     <div class="am830-fsub">⭐ Note minimum</div>
     <div class="am830-frow">${[0, 3, 4, 4.5].map(d => chip('am830:frating:' + d, d ? String(d).replace('.', ',') + '★ et plus' : '🌍 Tout', F.rating === d)).join('')}</div>
     <p class="am830-fnote">${gKey() ? 'Notes Google (ta clé est enregistrée).' : 'Notes Google seulement : sans clé, les lieux sont <b>sans note</b> et ce filtre écartera tout, en le disant. Clé : Réglages → GPS et navigation → Autour de moi et Google.'}</p>`),
   section('trier', '↕️ Trier (n’enlève rien)', F.sort !== 'best' ? 1 : 0, F.sort === 'near' ? 'Plus proche' : F.sort === 'rated' ? 'Mieux noté' : 'Meilleur résultat',
    `<div class="am830-frow">
      ${chip('am830:fsort:best', '⭐ Meilleur résultat', F.sort === 'best')}
      ${chip('am830:fsort:near', '📍 Plus proche', F.sort === 'near')}
      ${chip('am830:fsort:rated', '⭐ Mieux noté', F.sort === 'rated')}
     </div>
     ${F.sort === 'rated' && !gKey() ? '<p class="am830-fnote">Notes Google : sans clé, tri par distance.</p>' : ''}`)
  ];
  PLUS_GROUPS.forEach(([gname, items], gi) => {
   const n = items.filter(([k]) => F.plus[k]).length;
   sections.push(section('g' + gi, e(gname), n, n ? n + ' coché' + (n > 1 ? 's' : '') : 'rien coché',
    `<div class="am830-frow">${items.map(plusChip).join('')}</div>` +
    (gname.includes('Météo') ? `<p class="am830-fnote">🌦️ En ce moment : ${e(meteoTxt())}. Pluie/froid → intérieur ; soleil → terrasse, parc, belle vue.</p>` : '')));
  });
  return `<div class="am830-drawer" role="dialog" aria-label="Filtres Autour de moi">
   <div class="am830-drawer-h"><b>Filtres</b><button type="button" class="am830-x" data-act="am830:filters" aria-label="Fermer les filtres">✕</button></div>
   <p class="am830-fnote"><b>Par défaut, tout est sur « Tout » et rien n’est coché.</b> La carte reste vide tant que tu n'as pas cherché : choisis un filtre puis « Voir les lieux » pour lancer la recherche. Touche un thème pour le déplier, retouche pour le replier.</p>
   <div class="am830-fsearchwrap"><span aria-hidden="true">🔎</span>
    <input id="am830fsearch" type="search" autocomplete="off" maxlength="60" value="${e(S.fsearch)}"
     placeholder="Rechercher un filtre… (toboggan, pneus, dimanche, halal)" aria-label="Rechercher un filtre">
    ${S.fsearch ? '<button type="button" class="am830-clear" data-act="am830:fsearchclear" aria-label="Effacer la recherche de filtre">✕</button>' : ''}
   </div>
   ${searchHtml}
   ${sections.join('')}
   <p class="am830-fnote">Chaque filtre n’utilise que ce qui est <b>connu</b> dans OpenStreetMap${gKey() ? ' ou Google' : ''} (parking/tram/recharge/carburant/distributeur « à côté » sont cherchés dans OpenStreetMap quand tu coches ; places libres parking : Eurométropole de Strasbourg si connues). Info non renseignée = lieu écarté par ce filtre, et le nombre écarté est <b>écrit dans la liste</b> — rien d’inventé, rien de caché.</p>
   <button type="button" class="am830-reset" data-act="am830:reset">🧹 Enlever tous les filtres (tout sur Tout)</button>
   <button type="button" class="am830-see" data-act="am830:see">Voir les lieux</button>
  </div>`;
 }

 function page(p) {
  setTimeout(() => {
   mountMap();
   const d = document.querySelector('.am830-drawer');
   if (d && S.drawerScroll) d.scrollTop = S.drawerScroll;
  }, 0);
  const sel = S.sel && (S.res || []).find(x => x.id === S.sel);
  const n = activeFilters();
  return `<div class="am830" style="--am-txt:${p.txt};--am-mut:${p.mut};--am-card:${p.card};--am-card2:${p.card2};--am-acc:${p.acc}">
   <div class="am830-head">
    <button type="button" class="am830-back retour830btn" data-act="retour830" aria-label="Retour vers Route">‹ Retour</button>
    <b class="am830-title">📍 <span>Autour de moi</span></b>
    <button type="button" class="am830-filters" data-act="am830:filters" aria-expanded="${S.drawer ? 'true' : 'false'}">Filtres ⌄${n ? ' <i>' + n + '</i>' : ''}</button>
    <div class="am830-searchwrap">
     <span class="am830-search-ic" aria-hidden="true">🔎</span>
     <input id="am830q" type="search" autocomplete="off" maxlength="120" value="${e(S.q)}"
      placeholder="Que cherches-tu ? (parc toboggan gratuit, kebab halal…)" aria-label="Que cherches-tu autour de toi ?">
     ${(S.q || S.res != null || S.center) ? '<button type="button" class="am830-clear" data-act="am830:clear" aria-label="Effacer la recherche et vider la carte" title="Effacer : retour à la carte vide">✕</button>' : ''}
     <button type="button" class="am830-mic${S.voice ? ' listening' : ''}" data-act="am830:voice" aria-pressed="${S.voice}" aria-label="Dicter la recherche" title="Dicter"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button>
     ${suggestHtml()}
    </div>
   </div>
   <div class="am830-grid">
    <div class="am830-mapwrap${S.night ? ' night' : ''}${S.mapStyle === 'sat' ? ' sat' : ''}"><div id="amap830" class="am830-map"></div>
     <div class="am830-mapctl${S.mapCtlOpen ? ' open' : ''}" role="group" aria-label="Contrôles de la carte">
      <button type="button" class="am830-ctl am830-ctl-toggle" data-act="am830:map:ctl" aria-expanded="${S.mapCtlOpen}" aria-label="${S.mapCtlOpen ? 'Fermer les boutons de la carte' : 'Ouvrir les boutons de la carte : boussole, recentrer, satellite, nuit, trafic'}" title="${S.mapCtlOpen ? 'Fermer' : 'Boutons de la carte'}">${S.mapCtlOpen ? '✕' : '🗺️'}</button>
      <div class="am830-ctl-list">
       <button type="button" class="am830-ctl" data-act="am830:map:north" aria-label="Boussole : nord en haut" title="Nord en haut"><span class="am830-ctl-lab">Nord</span><span class="am830-needle">🧭</span><small>N</small></button>
       <button type="button" class="am830-ctl" data-act="am830:me" aria-label="Recentrer sur ma position" title="Recentrer sur ma position"><span class="am830-ctl-lab">Recentrer</span><span>🎯</span></button>
       <button type="button" class="am830-ctl${S.mapStyle === 'sat' ? ' on' : ''}" data-act="am830:map:sat" aria-pressed="${S.mapStyle === 'sat'}" aria-label="${S.mapStyle === 'sat' ? 'Revenir au plan' : 'Vue satellite'}" title="${S.mapStyle === 'sat' ? 'Plan' : 'Satellite'}"><span class="am830-ctl-lab">${S.mapStyle === 'sat' ? 'Plan' : 'Satellite'}</span><span class="am830-ctl-ic">${S.mapStyle === 'sat' ? '🗺️' : '🛰️'}</span></button>
       <button type="button" class="am830-ctl${S.night ? ' on' : ''}" data-act="am830:map:night" aria-pressed="${S.night}" aria-label="Mode nuit de la carte" title="Mode nuit"><span class="am830-ctl-lab">Nuit</span><span>🌙</span></button>
       <button type="button" class="am830-ctl${S.traffic ? ' on' : ''}" data-act="am830:map:traffic" aria-pressed="${S.traffic}" aria-label="Trafic (si les données sont disponibles)" title="Trafic"><span class="am830-ctl-lab">Trafic</span><span>🚦</span></button>
      </div>
     </div>
     ${S.res != null && S.radiusM ? `<div class="am830-radius">⭕ Rayon de recherche ≈ ${e(kmTxt(S.radiusM / 1000))}${S.center ? ' autour du point choisi' : ''}</div>` : ''}
     <div class="am830-here" id="am830here" ${S.pendingCenter ? '' : 'hidden'}>
      <button type="button" class="am830-here-go" data-act="am830:here:search">📍 Chercher ici</button>
      <button type="button" class="am830-here-x" data-act="am830:here:cancel" aria-label="Annuler le point choisi">✕</button>
     </div>
    </div>
    <div class="am830-side">${sel ? ficheHtml(sel) : S.compareOpen ? compareHtml() : listHtml()}</div>
   </div>
   ${drawerHtml()}
  </div>`;
 }

 // ---------- Carte Leaflet : bulles emoji + distance, couleur de catégorie ----------
 // Au démarrage : juste la carte et ma position, aucun lieu (S.res == null).
 let map = null, layer = null, baseLayer = null, trafficLayer = null, drawnKey = '', mapView = null, pendingPin = null, meDot = null, meAcc = null, mapRO = null;
 const tomtomKey = () => safe(() => String(store.get('tomtomKey740', '') || '').trim(), '');
 function bubbleTxt(x, best) {
  const bits = [icOf(x), kmTxt(roadKm(x))];
  const free = freeOf(x);
  if (best && x.id === best.id) bits.unshift('⭐');
  else if (closesSoonMin(x) != null) bits.push('⏰ ferme bientôt');
  else if (slideOf(x)) bits.push('toboggan');
  else if (free === true && /^(parc|jeux)$/.test(x.cat)) bits.push('GRATUIT');
  else if (free === false && x.cat === 'attractions') bits.push('PAYANT' + (budgetOf(x).b ? ' ' + '€'.repeat(budgetOf(x).b) : ''));
  return bits.join(' ');
 }
 function applyBase() {
  if (!map || typeof L === 'undefined') return;
  if (baseLayer) { safe(() => map.removeLayer(baseLayer)); baseLayer = null; }
  if (trafficLayer) { safe(() => map.removeLayer(trafficLayer)); trafficLayer = null; }
  if (S.mapStyle === 'sat') {
   baseLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 18, attribution: '© Esri, Maxar, Earthstar Geographics' }).addTo(map);
  } else if (window.Maps738 && Maps738.tiles) baseLayer = Maps738.tiles(map, { traffic: false });
  else baseLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  if (S.traffic) {
   const key = tomtomKey();
   if (!key) { S.traffic = false; return; }
   let errs = 0;
   trafficLayer = L.tileLayer('https://api.tomtom.com/traffic/map/4/tile/flow/relative/{z}/{x}/{y}.png?key=' + encodeURIComponent(key),
    { maxZoom: 18, opacity: .85, attribution: '© TomTom' });
   trafficLayer.on('tileerror', () => {
    if (++errs < 4 || !S.traffic) return;
    S.traffic = false;
    if (trafficLayer && map) safe(() => map.removeLayer(trafficLayer));
    trafficLayer = null;
    const b = document.querySelector('[data-act="am830:map:traffic"]');
    if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
    safe(() => toast('🚦 Trafic indisponible ici (données TomTom non reçues) : la carte reste sans trafic, rien n’est inventé.'));
   });
   trafficLayer.addTo(map);
  }
  if (layer) safe(() => layer.bringToFront && layer.bringToFront());
 }
 function showPending() {
  const box = document.getElementById('am830here');
  if (box) box.hidden = !S.pendingCenter;
  if (pendingPin && map) { safe(() => map.removeLayer(pendingPin)); pendingPin = null; }
  if (S.pendingCenter && map && typeof L !== 'undefined') {
   pendingPin = L.marker([S.pendingCenter.lat, S.pendingCenter.lon], {
    icon: L.divIcon({ className: 'am830-pin', iconSize: null, iconAnchor: [0, 0], html: '<div class="am830-bub here">📍 Ici ?</div>' }),
    zIndexOffset: 3000, interactive: false
   }).addTo(map);
  }
 }
 function drawMe() {
  const me = here();
  if (!map || typeof L === 'undefined') return;
  if (!me) return;
  if (!meAcc) meAcc = L.circle([me.lat, me.lon], { radius: Math.max(15, Math.min(150, me.acc || 25)), color: '#1a73e8', weight: 1, fillColor: '#1a73e8', fillOpacity: .14, interactive: false }).addTo(map);
  else { meAcc.setLatLng([me.lat, me.lon]); meAcc.setRadius(Math.max(15, Math.min(150, me.acc || 25))); }
  if (!meDot) meDot = L.circleMarker([me.lat, me.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1, interactive: false }).addTo(map);
  else meDot.setLatLng([me.lat, me.lon]);
 }
 function mountMap() {
  const el = document.getElementById('amap830');
  if (!el) return;
  if (typeof L === 'undefined') {
   const load = window.Maps738 && Maps738.ensure ? Maps738.ensure() : (window.Perf725 ? Perf725.script('lib/leaflet.js') : Promise.reject());
   load.then(mountMap, () => { el.innerHTML = '<div class="am830-maperr">Carte indisponible ici (bibliothèque de cartes non chargée). La liste à droite marche quand même.</div>'; });
   return;
  }
  if (map && map.getContainer() !== el) { safe(() => map.remove()); map = null; layer = null; baseLayer = null; trafficLayer = null; pendingPin = null; meDot = null; meAcc = null; drawnKey = ''; }
  const me = here(), c = me ? [me.lat, me.lon] : [48.5839, 7.7455];
  if (!map) {
   // Carte fluide et tactile : glisser au doigt avec inertie douce, pincement,
   // double-toucher pour zoomer, zoom sans paliers secs.
   map = L.map(el, {
    zoomControl: false, attributionControl: true,
    dragging: true, touchZoom: true, doubleClickZoom: true, scrollWheelZoom: true,
    zoomSnap: 0, zoomDelta: .5, wheelPxPerZoomLevel: 90,
    inertia: true, inertiaDeceleration: 2600, inertiaMaxSpeed: 1400, easeLinearity: .22,
    bounceAtZoomLimits: false, worldCopyJump: true, tapTolerance: 18,
    zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false
   }).setView(mapView ? mapView.center : c, mapView ? mapView.zoom : 14);
   applyBase();
   if (map.attributionControl) map.attributionControl.setPrefix('');
   layer = L.layerGroup().addTo(map);
   // Toucher la carte : proposer « Chercher ici » autour de ce point.
   map.on('click', ev => {
    S.pendingCenter = { lat: ev.latlng.lat, lon: ev.latlng.lng };
    showPending();
   });
   const saveView = () => { const cc = map.getCenter(); mapView = { center: [cc.lat, cc.lng], zoom: map.getZoom() }; };
   map.on('moveend zoomend', saveView);
   // Si Roudousa déplace la carte à la main, on ne la recentre plus toute seule :
   // le bouton 🎯 sert à revenir et réactive le suivi doux.
   map.on('dragstart', () => { S.follow = false; });
   // La carte remplit exactement son espace à tous les formats : dès que sa boîte
   // change de taille (rotation, fenêtre, autoradio/tablette/ordinateur), elle se recale.
   if (window.ResizeObserver) {
    if (mapRO) safe(() => mapRO.disconnect());
    let roT = 0;
    mapRO = new ResizeObserver(() => {
     clearTimeout(roT);
     roT = setTimeout(() => { if (map) { map.invalidateSize({ animate: false }); if (S.follow && S.res == null) { const m2 = here(); if (m2) map.panTo([m2.lat, m2.lon], { animate: false }); } } }, 60);
    });
    mapRO.observe(el);
   }
   setTimeout(() => { if (map) map.invalidateSize({ animate: false }); }, 80);
   setTimeout(() => { if (map) map.invalidateSize({ animate: false }); }, 350);
  }
  const list = S.res == null ? [] : view().slice(0, 60), best = S.res == null ? null : bestOf(view());
  const org = origin();
  const key = JSON.stringify([list.map(x => x.id + ':' + Math.round(roadKm(x) * 10) + ':' + (openOf(x) === false ? 1 : 0)),
   S.sel, best && best.id, me && [me.lat.toFixed(4), me.lon.toFixed(4)], S.fitKey,
   S.center && [S.center.lat.toFixed(4), S.center.lon.toFixed(4)], S.radiusM, S.res == null ? 'idle' : 'res',
   S.waypoint && S.waypoint.id, S.compare.join(',')]);
  if (key === drawnKey) { map.invalidateSize(); showPending(); return; }
  drawnKey = key;
  layer.clearLayers();
  // ⭕ Cercle du rayon de recherche (seulement après une recherche).
  if (S.res != null && S.radiusM && org) {
   L.circle([org.lat, org.lon], { radius: S.radiusM, color: '#1a73e8', weight: 2, dashArray: '6 6', fillColor: '#1a73e8', fillOpacity: .05, interactive: false }).addTo(layer);
  }
  if (S.center) {
   L.marker([S.center.lat, S.center.lon], {
    icon: L.divIcon({ className: 'am830-pin', iconSize: null, iconAnchor: [0, 0], html: '<div class="am830-bub here">📍 Point choisi</div>' }),
    zIndexOffset: 2500, interactive: false
   }).addTo(layer);
  }
  drawMe();
  for (const x of list) {
   const cat = catBy(x.cat), isBest = best && x.id === best.id, closed = openOf(x) === false;
   const icon = L.divIcon({
    className: 'am830-pin', iconSize: null, iconAnchor: [0, 0],
    html: `<div class="am830-bub${isBest ? ' best' : ''}${closed ? ' closed' : ''}${S.sel === x.id ? ' on' : ''}${S.compare.includes(x.id) ? ' cmp' : ''}" style="--cat:${cat[3]}" title="${e(x.name)}">${e(bubbleTxt(x, best))}</div>`
   });
   L.marker([x.lat, x.lon], { icon, zIndexOffset: isBest ? 2000 : S.sel === x.id ? 1000 : Math.round(-x.d * 10) })
    .addTo(layer).on('click', () => window.act('am830:sel:' + x.id));
  }
  const sel = list.find(x => x.id === S.sel);
  if (sel) map.setView([sel.lat, sel.lon], Math.max(map.getZoom(), 15), { animate: true });
  else if (S.fitKey && S.fitKey !== mountMap._fit) {
   // Cadrage automatique après recherche : ma position (ou le point choisi) +
   // les résultats proches, meilleur résultat toujours dans le cadre.
   mountMap._fit = S.fitKey;
   S.follow = false; // le cadrage des résultats prime ; 🎯 réactive le suivi
   const near = list.slice().sort((a, b) => a.d - b.d).slice(0, 20);
   const pts = near.map(x => [x.lat, x.lon]).concat(best ? [[best.lat, best.lon]] : [], org ? [[org.lat, org.lon]] : []);
   if (pts.length > 1) map.fitBounds(pts, { paddingTopLeft: [36, 36], paddingBottomRight: [76, 56], maxZoom: 15, animate: true });
   else if (pts.length) map.setView(pts[0], 14, { animate: true });
   else map.setView(c, 14);
  } else if (S.res == null && !mapView) map.setView(c, 14);
  map.invalidateSize();
  showPending();
 }

 // ---------- Voix : pont autoradio, sinon Web Speech fr-FR, sinon micro du clavier ----------
 let voicePending = 0, voiceTimer = 0;
 function voiceDone(text) {
  S.voice = false; voicePending = 0;
  if (voiceTimer) { clearInterval(voiceTimer); voiceTimer = 0; }
  if (text) { go(text); }
  else redraw();
 }
 function startVoice() {
  try {
   const bridge = window.GpsDock;
   if (bridge && bridge.settingsVoiceStart) {
    voicePending = Date.now(); S.voice = true; redraw();
    bridge.settingsVoiceStart();
    safe(() => toast('Dis ce que tu cherches…'));
    voiceTimer = setInterval(() => {
     try {
      if (bridge.settingsVoiceResult) {
       const payload = JSON.parse(String(bridge.settingsVoiceResult()));
       if (payload && payload.id >= voicePending) {
        if (payload.text) voiceDone(String(payload.text).slice(0, 120));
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
    S.voice = true; redraw();
    safe(() => toast('Dis ce que tu cherches…'));
    r.onresult = ev => voiceDone(String(ev.results[0][0].transcript).slice(0, 120));
    r.onerror = () => { safe(() => toast('Dictée indisponible ici : touche la barre de recherche et utilise le micro de ton clavier.')); voiceDone(''); focusSearch(); };
    r.onend = () => { if (S.voice) voiceDone(''); };
    r.start();
    return;
   }
  } catch (err) { S.voice = false; }
  focusSearch();
  safe(() => toast('Touche la barre de recherche, puis le micro de ton clavier, et parle.'));
 }
 function focusSearch() { const el = document.getElementById('am830q'); if (el) el.focus(); }

 // ---------- « Y aller » : GPS par défaut des réglages (jamais Waze en dur) ----------
 function goPlace(x) {
  const gps = safe(() => window.Stations830 ? Stations830.defaultGps() : { name: 'ton GPS' }, { name: 'ton GPS' });
  let url, via = gps.name + ' (ton GPS par défaut)';
  if (S.waypoint && S.waypoint.id !== x.id) {
   // 🛣️ Étape : Google Maps sait passer par un point intermédiaire.
   const me = here();
   const mode = S.guideMode === 'walking' ? 'walking' : S.guideMode === 'cycling' ? 'bicycling' : 'driving';
   url = 'https://www.google.com/maps/dir/?api=1'
    + (me ? '&origin=' + me.lat + ',' + me.lon : '')
    + '&waypoints=' + S.waypoint.lat + ',' + S.waypoint.lon
    + '&destination=' + x.lat + ',' + x.lon + '&travelmode=' + mode
    + (S.guideMode === 'notoll' ? '&avoid=tolls' : '');
   via = 'Google Maps en passant par ton étape ' + S.waypoint.name;
  } else if (S.guideMode === 'walking' || S.guideMode === 'cycling' || S.guideMode === 'notoll') {
   const mode = S.guideMode === 'walking' ? 'walking' : S.guideMode === 'cycling' ? 'bicycling' : 'driving';
   url = 'https://www.google.com/maps/dir/?api=1&destination=' + x.lat + ',' + x.lon + '&travelmode=' + mode + (S.guideMode === 'notoll' ? '&avoid=tolls' : '');
   via = 'Google Maps (' + (S.guideMode === 'walking' ? 'à pied' : S.guideMode === 'cycling' ? 'vélo' : 'sans péages') + ')';
  } else {
   url = safe(() => window.Stations830 ? Stations830.gpsUrl(x) : 'geo:' + x.lat + ',' + x.lon, 'geo:' + x.lat + ',' + x.lon);
  }
  safe(() => toast('🧭 Guide-moi là-bas : ouverture de ' + via + ' avec ' + x.name + ' en destination.'));
  const A = window.Android;
  try { if (A && A.openUrl) { if (A.openUrl(url) === false) safe(() => toast('Aucune application compatible sur le poste.')); return; } } catch (err) {}
  const w = window.open(url, '_blank');
  if (!w && /^https?:/.test(url)) safe(() => toast('Ici, le navigateur a bloqué l’ouverture de ' + gps.name + '. Sur l’autoradio, ton GPS par défaut s’ouvrira avec ce lieu en destination.'));
 }
 function openExternal(url) {
  const A = window.Android;
  try { if (A && A.openUrl && A.openUrl(url) !== false) return; } catch (err) {}
  window.open(url, '_blank');
 }

 // ---------- Réglages : clé Google Places ----------
 function settingsPage(p) {
  const has = !!gKey(), u = gUsage();
  const row = (t, d, ctl) => safe(() => setRow(p, t, d, ctl), '<div style="padding:12px 2px"><b>' + t + '</b><div>' + d + '</div>' + (ctl || '') + '</div>');
  const chip = (a, t, on) => safe(() => chipBtn(p, a, t, on), '<button data-act="' + a + '">' + t + '</button>');
  return row('Autour de moi : OpenStreetMap + Google',
    'Sans clé, Autour de moi marche en OpenStreetMap seul (lieux, horaires si renseignés, distances par la route). Avec ta clé Google Places, il ajoute les notes, photos, prix et horaires Google, comparés à OpenStreetMap (« ✓ pareil » ou les deux affichés, confiance à Google).',
    '<b>' + (has ? 'Clé Google enregistrée ✓' : 'Pas de clé Google pour l’instant') + '</b>')
   + row('Clé Google Places',
    'Clé à créer par toi avec ton compte Google (Google Cloud → Places API). Elle reste dans l’application, elle n’est envoyée qu’à Google. Colle-la ici puis Enregistrer. Ici, dans le navigateur, les réglages ne sont pas conservés.',
    '<input id="gkey830" type="password" autocomplete="off" placeholder="' + (has ? 'Clé enregistrée — colle une nouvelle clé pour la remplacer' : 'Colle ta clé Google Places') + '" style="height:48px;padding:0 14px;border-radius:12px;border:1px solid #ffffff33;background:' + p.card2 + ';color:' + p.txt + ';font-size:16px;min-width:280px;flex:1">' +
    chip('am830:gkey:save', 'Enregistrer', true) + (has ? chip('am830:gkey:del', 'Retirer la clé', false) : ''))
   + row('Limite pour ne jamais payer',
    'L’application compte les appels Google et s’arrête toute seule à ' + G_CAP + ' appels par mois, avant le quota gratuit annoncé de 1 000 recherches par mois. Au-delà, elle repasse en OpenStreetMap seul et le dit. Une recherche = 1 appel, une photo affichée = 1 appel.',
    '<b>' + u.n + ' / ' + G_CAP + ' appels ce mois</b>');
 }
 safe(() => {
  if (typeof SETCATS === 'undefined') return;
  const cat = SETCATS.find(x => x[0] === 'GPS et navigation') || SETCATS.find(x => x[0] === 'Navigation') || SETCATS[0];
  if (cat && !cat[1].some(s => s[0] === 'Autour de moi et Google')) cat[1].push(['Autour de moi et Google', settingsPage]);
  const O = window.Settings796 && Settings796.ORDER;
  if (O) O.forEach(g => g.forEach(r => {
   if (r.label === 'GPS et Waze' && !r.pages.some(x => x[1] === 'Autour de moi et Google')) r.pages.push([cat[0], 'Autour de moi et Google']);
  }));
  if (window.Settings720) window.Settings720.index = null;
 });

 // ---------- Branchement sur l'écran existant ----------
 const page0 = window.pageOutils818;
 if (typeof page0 === 'function') {
  window.pageOutils818 = function (p) {
   if (AP.S.sub === 'autour' || AP.S.sub === 'activites') return pageFrame(p, page(p));
   return page0.apply(this, arguments);
  };
 }
 const findPlace = id => (S.res || []).find(x => x.id === id);
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'asub818:activites' || a === 'nb826:map') a = 'asub818:autour'; // un seul écran Autour de moi
  // À l'ouverture d'Autour de moi : RIEN sur la carte, aucune recherche automatique.
  // Juste la carte et ma position ; les lieux ne viennent qu'après une recherche.
  if (a === 'asub818:autour' || a === 'nav830:open:autour') {
   resetIdle();
   mapView = null; mountMap._fit = '';
   return act0.apply(this, arguments);
  }
  if (typeof a === 'string' && a.startsWith('am830:')) {
   const parts = a.split(':'), op = parts[1], x = parts.slice(2).join(':');
   if (op === 'q') { go(decodeURIComponent(x)); return; }
   if (op === 'cat') { S.drawer = false; S.center = null; searchCat(x); return; }
   if (op === 'find') { const el = document.getElementById('am830q'); go(el ? el.value : S.q); return; }
   if (op === 'clear') { resetIdle(); mapView = null; mountMap._fit = ''; redraw(); return; }
   if (op === 'voice') { startVoice(); return; }
   if (op === 'filters') { S.drawer = !S.drawer; redraw(); return; }
   if (op === 'see') {
    // « Voir les lieux » = le bouton qui lance la recherche quand un filtre a été choisi.
    // Sans rien de choisi et sans recherche en cours, la carte reste vide.
    S.drawer = false;
    if (S.dirtyTypes) {
     S.dirtyTypes = false;
     if (S.dirtyCat && S.catFilter) { searchCat(S.catFilter, true); return; }
     if (S.q) { search(S.cats.length ? S.cats : TOUT_CATS, S.q, true); return; }
     if (S.catFilter) { searchCat(S.catFilter, true); return; }
     searchToutKeepFilters(); return;
    }
    if (S.dirtyCat && S.catFilter) { searchCat(S.catFilter, true); return; }
    if (S.dirtyToutes) {
     S.dirtyToutes = false;
     if (S.q) { go(S.q); return; }
     searchToutKeepFilters(); return;
    }
    if (S.res == null && activeFilters() > 0) {
     if (S.q) { search(S.cats.length ? S.cats : TOUT_CATS, S.q, true); return; }
     if (S.catFilter) { searchCat(S.catFilter, true); return; }
     searchToutKeepFilters(); return;
    }
    if (S.res == null && S.q) { go(S.q); return; }
    redraw(); return;
   }
   if (op === 'fcat') {
    if (x === 'toutes') {
     // Retour à « Toutes » : plus aucune catégorie ne limite la recherche.
     if (S.catFilter) S.dirtyToutes = true;
     S.catFilter = null; S.dirtyCat = false;
    } else if (S.catFilter !== x) {
     // Catégorie choisie par Roudousa, pour cette recherche précise. Les filtres
     // incompatibles de l'ancienne recherche (halal/prix, toboggan…) sont enlevés
     // tout de suite, visiblement dans le tiroir ; il peut ensuite en recocher.
     S.catFilter = x; S.dirtyCat = true; S.dirtyToutes = false;
     S.F.plus = x === 'attractions' ? { attractions: true } : {};
     S.F.price = 0;
    }
    redraw(); return;
   }
   if (op === 'fopen') { S.F.open = x; redraw(); return; }
   if (op === 'fdist') { S.F.dist = +x || 0; redraw(); return; }
   if (op === 'ftime') { S.F.time = +x || 0; redraw(); return; }
   if (op === 'frating') { S.F.rating = parseFloat(x) || 0; redraw(); return; }
   if (op === 'fsort') { S.F.sort = x; redraw(); return; }
   if (op === 'fprice') { S.F.price = +x || 0; redraw(); return; }
   if (op === 'fsec') {
    const d = document.querySelector('.am830-drawer'); if (d) S.drawerScroll = d.scrollTop;
    S.openSections[x] = !S.openSections[x]; redraw(); return;
   }
   if (op === 'fsearchclear') { S.fsearch = ''; redraw(); setTimeout(() => { const el = document.getElementById('am830fsearch'); if (el) el.focus(); }, 30); return; }
   if (op === 'fplus') {
    const d = document.querySelector('.am830-drawer'); if (d) S.drawerScroll = d.scrollTop;
    if (x === 'tout') { if (Object.keys(S.F.plus).some(k => typeBy(k))) S.dirtyTypes = true; S.F.plus = {}; }
    else {
     S.F.plus[x] = !S.F.plus[x];
     if (typeBy(x) && typeBy(x).q) S.dirtyTypes = true; // nouveau type : relancer la recherche à « Voir les lieux »
     if (S.F.plus[x]) { ensureNearby(x); if (x === 'tplaceslibres') ensurePlacesLibres(); }
    }
    redraw(); return;
   }
   if (op === 'reset') {
    // Tout remettre sur « Tout » / rien coché. Avec une recherche écrite, on la relance
    // sans les filtres ; sans recherche, retour à la carte vide (rien d'automatique).
    const q = S.q, keepDrawer = S.drawer;
    if (q) {
     S.F = { open: 'all', dist: 0, time: 0, rating: 0, sort: 'best', price: 0, plus: {} };
     S.catFilter = null; S.dirtyCat = false; S.dirtyToutes = false; S.drawer = keepDrawer;
     go(q);
    } else { resetIdle(keepDrawer); redraw(); }
    return;
   }
   if (op === 'sel') {
    S.compareOpen = false;
    S.sel = S.sel === x ? null : x;
    const pl = findPlace(x);
    redraw();
    if (pl && S.sel) { fetchParking(pl); if (pl.cat === 'parking' || pl.cat === 'relais') ensurePlacesLibres(); }
    return;
   }
   if (op === 'back') { S.sel = null; S.fitKey = 'f' + Date.now(); redraw(); return; }
   if (op === 'star') { const pl = findPlace(x); if (pl) { toggleMine(pl); redraw(); } return; }
   if (op === 'go') { const pl = findPlace(x); if (pl) goPlace(pl); return; }
   if (op === 'guidemode') { S.guideMode = x; redraw(); return; }
   if (op === 'share') {
    const pl = findPlace(x); if (!pl) return;
    const text = pl.name + (pl.addr ? ' — ' + pl.addr : '') + (pl.phone ? ' — ' + pl.phone : '');
    const url = googleUrl(pl);
    if (navigator.share) { navigator.share({ title: pl.name, text, url }).catch(() => {}); }
    else if (navigator.clipboard && navigator.clipboard.writeText) {
     navigator.clipboard.writeText(text + ' ' + url).then(
      () => safe(() => toast('📤 Lieu copié : colle-le où tu veux le partager.')),
      () => safe(() => toast('Partage impossible ici : ' + text)));
    } else safe(() => toast('📤 ' + text + ' ' + url));
    return;
   }
   if (op === 'call') { const pl = findPlace(x); if (pl && pl.phone) openExternal('tel:' + pl.phone.replace(/[^+0-9]/g, '')); return; }
   if (op === 'site') { const pl = findPlace(x); if (pl && pl.website) openExternal(/^https?:/.test(pl.website) ? pl.website : 'https://' + pl.website); return; }
   if (op === 'me') { const me = here(); S.follow = true; if (map && me) map.setView([me.lat, me.lon], Math.max(map.getZoom(), 15), { animate: true }); else safe(() => toast('Position GPS inconnue pour l’instant.')); return; }
   if (op === 'refresh') {
    if (S.res == null) { redraw(); return; } // rien à actualiser : carte vide
    if (S.catFilter) searchCat(S.catFilter, true);
    else if (S.q) search(S.cats.length ? S.cats : TOUT_CATS, S.q, true);
    else searchToutKeepFilters();
    return;
   }
   if (op === 'map') {
    // Pas de boutons +/− : on zoome au doigt (pincement / double-toucher).
    // Les autres boutons sont cachés derrière un seul petit rond discret.
    if (x === 'ctl') {
     S.mapCtlOpen = !S.mapCtlOpen;
     const box = document.querySelector('.am830-mapctl');
     if (box) {
      box.classList.toggle('open', S.mapCtlOpen);
      const t = box.querySelector('.am830-ctl-toggle');
      if (t) {
       t.textContent = S.mapCtlOpen ? '✕' : '🗺️';
       t.setAttribute('aria-expanded', String(S.mapCtlOpen));
       t.setAttribute('aria-label', S.mapCtlOpen ? 'Fermer les boutons de la carte' : 'Ouvrir les boutons de la carte : boussole, recentrer, satellite, nuit, trafic');
       t.title = S.mapCtlOpen ? 'Fermer' : 'Boutons de la carte';
      }
     }
     return;
    }
    if (x === 'north') {
     if (map) map.setView(map.getCenter(), map.getZoom());
     safe(() => toast('🧭 Nord en haut de la carte.'));
     return;
    }
    if (x === 'sat') {
     S.mapStyle = S.mapStyle === 'sat' ? 'plan' : 'sat';
     applyBase();
     const wrap = document.querySelector('.am830-mapwrap');
     if (wrap) wrap.classList.toggle('sat', S.mapStyle === 'sat');
     const b = document.querySelector('[data-act="am830:map:sat"]');
     if (b) { const ic = b.querySelector('.am830-ctl-ic'), lab = b.querySelector('.am830-ctl-lab'); if (ic) ic.textContent = S.mapStyle === 'sat' ? '🗺️' : '🛰️'; if (lab) lab.textContent = S.mapStyle === 'sat' ? 'Plan' : 'Satellite'; b.classList.toggle('on', S.mapStyle === 'sat'); b.setAttribute('aria-pressed', String(S.mapStyle === 'sat')); b.title = S.mapStyle === 'sat' ? 'Plan' : 'Satellite'; b.setAttribute('aria-label', S.mapStyle === 'sat' ? 'Revenir au plan' : 'Vue satellite'); }
     safe(() => toast(S.mapStyle === 'sat' ? '🛰️ Vue satellite.' : '🗺️ Vue plan.'));
     return;
    }
    if (x === 'night') {
     S.night = !S.night;
     const wrap = document.querySelector('.am830-mapwrap');
     if (wrap) wrap.classList.toggle('night', S.night);
     const b = document.querySelector('[data-act="am830:map:night"]');
     if (b) { b.classList.toggle('on', S.night); b.setAttribute('aria-pressed', String(S.night)); }
     safe(() => toast(S.night ? '🌙 Mode nuit de la carte.' : '☀️ Carte en mode jour.'));
     return;
    }
    if (x === 'traffic') {
     if (S.traffic) {
      S.traffic = false; applyBase();
      const b = document.querySelector('[data-act="am830:map:traffic"]');
      if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
      return;
     }
     if (!tomtomKey()) {
      safe(() => toast('🚦 Trafic indisponible : pas de clé TomTom enregistrée (Réglages → Routes et limitations TomTom). Aucun trafic inventé.'));
      return;
     }
     S.traffic = true; applyBase();
     const b = document.querySelector('[data-act="am830:map:traffic"]');
     if (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
     safe(() => toast('🚦 Trafic TomTom affiché si les données arrivent.'));
     return;
    }
    return;
   }
   if (op === 'here') {
    if (x === 'cancel') { S.pendingCenter = null; showPending(); return; }
    if (x === 'search' && S.pendingCenter) {
     S.center = S.pendingCenter; S.pendingCenter = null;
     if (S.catFilter) searchCat(S.catFilter, true);
     else if (S.q) search(S.cats.length ? S.cats : TOUT_CATS, S.q, true);
     else searchToutKeepFilters();
     return;
    }
    return;
   }
   if (op === 'compare') {
    if (x === 'open') { if (S.compare.length === 2) { S.sel = null; S.compareOpen = true; redraw(); } return; }
    if (x === 'back') { S.compareOpen = false; S.fitKey = 'f' + Date.now(); redraw(); return; }
    if (x === 'clear') { S.compare = []; S.compareOpen = false; redraw(); return; }
    const pl = findPlace(x); if (!pl) return;
    const i = S.compare.indexOf(x);
    if (i >= 0) S.compare.splice(i, 1);
    else {
     if (S.compare.length >= 2) S.compare.shift();
     S.compare.push(x);
     safe(() => toast(S.compare.length === 2 ? '⚖️ 2 lieux choisis : comparaison côte à côte.' : '⚖️ ' + pl.name + ' choisi : touche ⚖️ sur un 2e lieu pour comparer.'));
    }
    if (S.compare.length === 2) { S.sel = null; S.compareOpen = true; S.fitKey = 'f' + Date.now(); } else S.compareOpen = false;
    redraw(); return;
   }
   if (op === 'etape') {
    if (x === 'off') { S.waypoint = null; redraw(); return; }
    const pl = findPlace(x); if (!pl) return;
    S.waypoint = { id: pl.id, name: pl.name, lat: pl.lat, lon: pl.lon };
    S.sel = null; S.fitKey = 'f' + Date.now(); // retour à la liste pour choisir la destination
    safe(() => toast('🛣️ Étape ajoutée : ' + pl.name + '. Choisis maintenant ta destination, puis « Guide-moi là-bas ».'));
    redraw(); return;
   }
   if (op === 'qr') { S.qrFor = S.qrFor === x ? null : x; redraw(); if (S.qrFor) setTimeout(() => { const q = document.querySelector('.am830-qr'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); return; }
   if (op === 'gkey') {
    if (x === 'save') {
     const el = document.getElementById('gkey830'), v = el ? String(el.value || '').trim() : '';
     if (!v) { safe(() => toast('Colle d’abord ta clé Google Places.')); return; }
     safe(() => store.set('googlePlacesKey830', v));
     safe(() => toast('Clé Google enregistrée. Autour de moi va compléter avec Google (limite ' + G_CAP + ' appels/mois).'));
     safe(() => render());
    } else if (x === 'del') {
     safe(() => store.set('googlePlacesKey830', ''));
     safe(() => toast('Clé Google retirée : Autour de moi repasse en OpenStreetMap seul.'));
     safe(() => render());
    }
    return;
   }
   return;
  }
  return act0.apply(this, arguments);
 };
 document.addEventListener('keydown', ev => {
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'am830q') { ev.preventDefault(); act('am830:find'); }
 });
 document.addEventListener('input', ev => {
  if (ev.target && ev.target.id === 'am830q') S.q = ev.target.value;
  if (ev.target && ev.target.id === 'am830fsearch') {
   S.fsearch = ev.target.value;
   const d = document.querySelector('.am830-drawer'); if (d) S.drawerScroll = d.scrollTop;
   redraw();
   setTimeout(() => {
    const el = document.getElementById('am830fsearch');
    if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) {} }
   }, 0);
  }
 });
 document.addEventListener('focusin', ev => {
  const sug = document.getElementById('am830suggest');
  if (sug) sug.hidden = !(ev.target && ev.target.id === 'am830q');
 });
 document.addEventListener('click', ev => {
  const sug = document.getElementById('am830suggest');
  if (sug && !ev.target.closest('.am830-searchwrap')) sug.hidden = true;
 });
 // Position qui avance pendant qu'on reste sur Autour de moi : distances par la route
 // recalculées après 1 km ou 2 min (même règle que Stations), sans déranger la saisie.
 setInterval(() => {
  if (!document.querySelector('#screen .am830') || S.drawer || S.busy || S.center) return;
  const me = here();
  if (!me || !S.res || !S.res.length || S.roadBusy) return;
  if (document.activeElement && document.activeElement.id === 'am830q') return;
  S.res.forEach(x => { x.d = havKm(me.lat, me.lon, x.lat, x.lon); });
  const moved = S.roadPos ? havKm(S.roadPos[0], S.roadPos[1], me.lat, me.lon) : 0;
  if (moved >= 1 || (moved > 0.05 && Date.now() - S.roadAt >= 120000)) fetchRoad(S.res, false);
 }, 15000);

 // Boussole : l'aiguille suit le cap GPS quand il est connu, sinon nord en haut.
 setInterval(() => {
  const n = document.querySelector('.am830-needle');
  if (n) {
   const brg = safe(() => (typeof loc !== 'undefined' && loc && Number.isFinite(loc.brg)) ? loc.brg : null, null);
   n.style.transform = brg == null ? '' : 'rotate(' + (-brg) + 'deg)';
  }
  // Suivi de position en douceur : le point bleu avance toujours ; la carte ne
  // suit que si Roudousa ne l'a pas déplacée à la main (S.follow) et sans fiche ouverte.
  if (!map || !document.querySelector('#screen .am830')) return;
  const me = here();
  if (!me) return;
  drawMe();
  if (S.follow && !S.sel && !S.drawer) {
   const cc = map.getCenter();
   if (havKm(cc.lat, cc.lng, me.lat, me.lon) > 0.08) map.panTo([me.lat, me.lon], { animate: true, duration: .8 });
  }
 }, 2000);

 const css = document.createElement('style');
 css.textContent = `
 /* Une seule ligne en haut : la rangée Retour et la barre de mini-appli (‹ Route, titre,
    sous-onglets) disparaissent sur cet écran, le ‹ Retour est dans la ligne de recherche. */
 #screen:has(.am830) #retour830bar{display:none!important}
 #screen>div:has(>#retour830bar):has(.am830){grid-template-rows:auto 0px minmax(0,1fr)!important}
 #screen div:has(>.nav830-bar):has(.am830){grid-template-rows:0px minmax(0,1fr)!important}
 #screen:has(.am830) .nav830-bar{display:none!important}
 #stage:has(.am830) #retour830float{display:none!important}
 /* Hauteur pleine, comme Stations : la carte et la liste prennent tout l'écran. */
 #screen>div:has(.am830){height:100%;min-height:0}
 #screen>div>div:has(.am830){height:100%;min-height:0}
 #screen div:has(>.nav830-bar):has(.am830){height:100%;min-height:0}
 #screen div:has(>.am830){height:100%;min-height:0}
 #stage.r830-short:has(.am830) .dock830{display:none!important}
 #stage.r830-short #screen>div>div:has(.dock830):has(.am830){grid-template-rows:minmax(0,1fr) 0px!important}
 .am830{position:relative;flex:none;height:auto;min-height:0;display:flex;flex-direction:column;gap:8px;color:var(--am-txt);min-width:0;max-width:100%}
 .am830-head{display:flex;align-items:center;gap:10px;flex:none;min-height:52px;min-width:0}
 .am830-back{flex:none;height:46px;min-width:118px;padding:0 16px;border-radius:12px;background:var(--am-card2);color:var(--am-txt);font:600 16px Inter,system-ui,sans-serif;border:1px solid #ffffff2a;display:flex;align-items:center;justify-content:center}
 .am830-title{flex:none;font-size:20px;white-space:nowrap}
 #stage.r830-compact .am830-title{font-size:17px}
 #stage.r830-narrow .am830-title span{display:none}
 #stage.r830-compact .am830-back{min-width:104px;height:42px;font-size:15px}
 .am830-searchwrap{position:relative;flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:52px;padding:0 8px 0 16px;border-radius:16px;background:var(--am-card2);border:1px solid #ffffff2a}
 #stage.r830-compact .am830-searchwrap{height:46px}
 .am830-search-ic{flex:none;font-size:19px}
 #am830q{flex:1;min-width:0;height:100%;border:0;background:transparent;color:var(--am-txt);font:500 18px Inter,system-ui,sans-serif;outline:none}
 #am830q::placeholder{color:var(--am-mut)}
 #stage.r830-compact #am830q{font-size:16px}
 .am830-clear{flex:none;width:40px;height:40px;border-radius:50%;background:#ffffff1a;color:var(--am-txt);font-size:16px}
 .am830-mic{flex:none;width:44px;height:44px;border-radius:50%;background:transparent;color:var(--am-mut);display:flex;align-items:center;justify-content:center}
 .am830-mic.listening{background:#ffffff26;color:var(--am-txt);animation:am830pulse 1s infinite}
 @keyframes am830pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
 @media (prefers-reduced-motion:reduce){.am830-mic.listening{animation:none}}
 .am830-filters{flex:none;width:148px;height:46px;padding:0 14px;border-radius:12px;background:#232a36;color:#fff;font-size:15px;font-weight:700;border:1px solid #ffffff33;display:flex;align-items:center;justify-content:center;gap:7px}
 #stage.r830-compact .am830-filters{width:132px;height:42px;padding:0 10px;font-size:14.5px}
 .am830-filters i{font-style:normal;background:#1e9e4a;color:#fff;border-radius:999px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;padding:0 6px}
 .am830-suggest{position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:1300;background:#141922;color:#f2f2f4;border:1px solid #ffffff2a;border-radius:16px;box-shadow:0 14px 36px #000c;padding:10px;display:flex;flex-direction:column;gap:4px}
 .am830-suggest[hidden]{display:none}
 .am830-suggest button{text-align:left;min-height:46px;padding:8px 12px;border-radius:10px;color:#f2f2f4;font-size:16px;font-weight:600}
 .am830-suggest button:active{background:#232a36}
 .am830-sug-h{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#9aa4b2;padding:6px 12px 2px}
 .am830-grid{flex:none;min-height:300px;height:calc(var(--lh830,720px) - 248px);display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,7fr) minmax(300px,3fr);gap:10px;min-width:0}
 #stage.r830-large .am830-grid{grid-template-columns:minmax(0,7fr) minmax(330px,3fr)}
 #stage.r830-compact .am830-grid{grid-template-columns:minmax(0,1.9fr) minmax(250px,1fr);gap:8px;height:calc(var(--lh830,600px) - 218px)}
 #stage.r830-narrow .am830-grid{grid-template-columns:minmax(0,1.55fr) minmax(225px,1fr)}
 #stage.r830-short .am830-grid{height:calc(var(--lh830,540px) - 152px)}
 .am830-mapwrap{position:relative;min-width:0;min-height:0;height:100%;width:100%;border-radius:16px;overflow:hidden;background:#1b2430}
 .am830-map{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 .am830-map .leaflet-container{width:100%;height:100%}
 .am830-maperr{padding:22px;font-size:16px;line-height:1.5;color:#dbe2ec}
 .am830-me{display:none}
 .am830-side{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;background:var(--am-card);border-radius:16px;padding:10px;overflow:hidden}
 .am830-listh{display:flex;align-items:center;gap:8px;flex:none;min-width:0;padding:2px 2px 8px}
 .am830-listh b{font-size:17px;white-space:nowrap}
 .am830-listh span{font-size:13.5px;color:var(--am-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
 .am830-refresh{flex:none;height:40px;padding:0 12px;border-radius:10px;background:var(--am-card2);color:var(--am-txt);font-size:14px;font-weight:700}
 .am830-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:6px;padding-right:2px}
 .am830-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:stretch;flex:none;background:var(--am-card2);border-radius:12px;padding:10px;border-left:6px solid var(--cat)}
 .am830-row.best{background:#14532d;color:#f0fdf4;outline:2px solid #22c55e}
 .am830-row.best .am830-sub,.am830-row.best .am830-dist{color:#d1fae5}
 .am830-row.on{outline:2px solid #1a73e8}
 .am830-row.closed{opacity:.55;filter:grayscale(.7)}
 .am830-main{display:flex;gap:10px;align-items:flex-start;min-width:0;text-align:left;color:inherit;font:inherit;padding:0}
 .am830-ic{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:23px;box-shadow:0 2px 8px #0005}
 .am830-ic.big{width:54px;height:54px;font-size:28px}
 .am830-txt{display:flex;flex-direction:column;gap:2px;min-width:0}
 .am830-txt b{font-size:16.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .am830-bestlab{font-size:12.5px;font-weight:800;color:#86efac;letter-spacing:.03em}
 .am830-dist{font-size:14.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .am830-dist.big{font-size:19px}
 .am830-sub{font-size:13px;color:var(--am-mut);line-height:1.35}
 .am830-mut{color:var(--am-mut)}
 .am830-open{color:#4ade80}.am830-row:not(.best) .am830-open{color:#22c55e}
 .am830-closed{color:#f87171}
 .am830-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
 .am830-tag{font-style:normal;color:#fff;font-size:11.5px;font-weight:700;border-radius:6px;padding:2px 7px}
 .am830-tag-soft{background:#ffffff22;color:inherit}
 .am830-rowside{display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between;gap:6px}
 .am830-star{width:44px;height:40px;border-radius:10px;background:#ffffff1a;color:#fbbf24;font-size:22px}
 .am830-go{flex:none;min-height:40px;padding:0 14px;border-radius:10px;background:#1f6fd1;color:#fff;font-size:14.5px;font-weight:800;white-space:nowrap}
 .am830-empty{flex:1;min-height:0;overflow-y:auto;padding:14px 8px;font-size:15.5px;line-height:1.5;color:var(--am-mut)}
 .am830-empty b{color:var(--am-txt);font-size:18px}
 .am830-ex{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin-top:8px;padding:10px 14px;border-radius:12px;background:var(--am-card2);color:var(--am-txt);font-size:16px;font-weight:700;text-align:left}
 .am830-fbanner{flex:none;margin:0 0 8px;padding:10px 12px;border-radius:12px;background:#451a03;color:#ffedd5;font-size:13.5px;line-height:1.45;border:1px solid #b45309}
 .am830-fbanner .am830-refresh{margin-top:6px;background:#ffedd5;color:#451a03}
 .am830-src{flex:none;margin:0;padding:7px 4px 2px;font-size:12px;line-height:1.4;color:var(--am-mut)}
 .am830-src2{font-size:13px;margin-top:16px}
 #stage.r830-short .am830-src{display:none}
 .am830-fiche{flex:1;min-height:0;overflow-y:auto;padding:2px 4px 10px;font-size:15.5px;line-height:1.5}
 .am830-fiche p{margin:8px 0}
 .am830-fiche-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}
 .am830-chipbtn{min-height:44px;padding:0 14px;border-radius:11px;background:var(--am-card2);color:var(--am-txt);font-size:15px;font-weight:700}
 .am830-photo{width:100%;height:190px;object-fit:cover;border-radius:14px;margin-bottom:10px;background:#1b2430}
 .am830-fiche-title{display:flex;gap:12px;align-items:center;min-width:0}
 .am830-fiche-title b{display:block;font-size:21px;line-height:1.2}
 .am830-fiche-title small{color:var(--am-mut);font-size:14px}
 .am830-free{color:#22c55e;font-size:19px;letter-spacing:.03em}
 .am830-paid{color:#c084fc;font-size:19px;letter-spacing:.03em}
 .am830-fiche-btns{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
 .am830-yaller{width:100%;min-height:60px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800;margin-top:6px}
 .am830-gpsnote{display:block;font-size:12.5px;color:var(--am-mut);margin-top:7px;line-height:1.4}
 .am830-drawer{position:absolute;top:0;left:0;bottom:0;z-index:1400;width:min(430px,94%);background:#11151d;color:#f2f2f4;border-right:1px solid #ffffff2a;box-shadow:12px 0 32px #000a;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;animation:am830in .18s ease-out}
 @keyframes am830in{from{transform:translateX(-40px);opacity:.4}to{transform:none;opacity:1}}
 @media (prefers-reduced-motion:reduce){.am830-drawer{animation:none}}
 .am830-drawer>*{flex:none}
 .am830-drawer-h{display:flex;align-items:center;justify-content:space-between;flex:none}
 .am830-drawer-h b{font-size:21px}
 .am830-x{width:44px;height:44px;border-radius:12px;background:#1c212b;color:#fff;font-size:18px}
 .am830-fsec{font-size:15px;font-weight:800;color:#dbe2ec;margin-top:8px;flex:none}
 .am830-fnote{font-size:12.5px;line-height:1.4;color:#9aa4b2;margin:0}
 .am830-cats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 .am830-frow{display:flex;flex-wrap:wrap;gap:7px}
 .am830-fchip{min-height:46px;padding:8px 12px;border-radius:12px;background:#1c212b;color:#f2f2f4;font-size:14.5px;font-weight:700;border:1px solid #ffffff22;text-align:left}
 .am830-cats .am830-fchip{width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .am830-fchip.on{background:#1f6fd1;border-color:#fff;color:#fff}
 .am830-reset{min-height:50px;border-radius:12px;background:#1c212b;color:#f2f2f4;font-size:15px;font-weight:700;margin-top:8px;flex:none}
 .am830-see{position:sticky;bottom:0;margin-top:auto;min-height:60px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800;flex:none;box-shadow:0 -8px 18px #11151d}
 .am830-contact{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
 .am830-contact a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;font-size:14.5px;font-weight:800;text-decoration:none}
 .am830-tel{background:#14532d;color:#dcfce7}
 .am830-glink{background:#ffffff1f;color:inherit;border:1px solid #ffffff2a}
 .am830-guide{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:10px;background:#1e9e4a;color:#fff;font-size:14.5px;font-weight:800}
 .am830-row.best .am830-glink{background:#ffffff2e;color:#f0fdf4}
 .am830-fiche-tel a{font-size:20px;font-weight:800;color:#4ade80;text-decoration:none}
 .am830-chipbtn-a{display:inline-flex;align-items:center;text-decoration:none}
 .am830-chipbtn.on{background:#1f6fd1;color:#fff;outline:2px solid #fff}
 .am830-fiche-recents{margin-top:16px}
 .am830-fsub{font-size:13px;font-weight:800;color:#9aa4b2;margin-top:6px;flex:none}
 .am830-fsearchwrap{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 8px 0 14px;border-radius:14px;background:#1c212b;border:1px solid #ffffff33;flex:none}
 .am830-fsearchwrap input{flex:1;min-width:0;height:50px;border:0;background:transparent;color:#f2f2f4;font:500 16px Inter,system-ui,sans-serif;outline:none}
 .am830-fsearchwrap input::placeholder{color:#9aa4b2}
 .am830-fgroup{flex:none;border:1px solid #ffffff22;border-radius:14px;background:#141922;overflow:hidden}
 .am830-fhead{width:100%;min-height:56px;display:flex;align-items:center;gap:8px;padding:10px 12px;color:#f2f2f4;text-align:left;background:transparent}
 .am830-fhead.static{cursor:default}
 .am830-fhead-t{font-size:16px;font-weight:800;white-space:nowrap}
 .am830-fhead-s{flex:1;min-width:0;font-size:13px;color:#9aa4b2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}
 .am830-fbadge{font-style:normal;background:#1e9e4a;color:#fff;border-radius:999px;min-width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;padding:0 7px;flex:none}
 .am830-fchev{flex:none;font-size:18px;color:#9aa4b2;width:22px;text-align:center}
 .am830-fbody{padding:2px 12px 12px;display:flex;flex-direction:column;gap:8px}
 .am830-pin{background:none;border:0}
 .am830-bub{transform:translate(-50%,-100%);white-space:nowrap;background:#fff;color:#1d2733;border:2.5px solid var(--cat);border-radius:999px;padding:4px 10px;font:700 14px Inter,system-ui,sans-serif;box-shadow:0 3px 10px #0007;position:relative}
 .am830-bub:after{content:"";position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);border:5px solid transparent;border-top-color:var(--cat);border-bottom:0}
 .am830-bub.best{background:#16a34a;color:#fff;border-color:#14532d;font-size:16.5px;padding:7px 14px;z-index:5}
 .am830-bub.best:after{border-top-color:#14532d}
 .am830-bub.on{outline:3px solid #1a73e8;outline-offset:1px}
 .am830-bub.closed{opacity:.55;filter:grayscale(.8)}
 /* --- Contrôles carte : un seul petit rond discret, la carte reste propre.
    Toucher le rond ouvre boussole / recentrer / satellite / nuit / trafic,
    retoucher referme. Pas de +/− : zoom au doigt (pincement, double-toucher). --- */
 .am830-mapctl{position:absolute;right:10px;top:10px;z-index:650;display:flex;flex-direction:column;align-items:flex-end;gap:7px}
 .am830-mapctl .am830-ctl-toggle{width:44px;min-width:44px;height:44px;padding:0;border-radius:50%;background:#111827b8;color:#fff;font-size:20px;font-weight:800;box-shadow:0 2px 8px #0006;display:flex;align-items:center;justify-content:center;line-height:1;border:1.5px solid #ffffff66;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:.88}
 .am830-mapctl.open .am830-ctl-toggle{background:#111827e6;opacity:1;font-size:17px}
 .am830-ctl-list{display:none;flex-direction:column;align-items:flex-end;gap:7px}
 .am830-mapctl.open .am830-ctl-list{display:flex;animation:am830ctl .18s ease-out}
 @keyframes am830ctl{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
 @media (prefers-reduced-motion:reduce){.am830-mapctl.open .am830-ctl-list{animation:none}}
 .am830-ctl{min-width:46px;height:46px;padding:0 8px 0 14px;border-radius:999px;background:#fffffff2;color:#1d2733;font-size:20px;font-weight:800;box-shadow:0 3px 12px #0008;display:flex;align-items:center;justify-content:flex-end;gap:7px;line-height:1;border:2px solid transparent}
 .am830-ctl-lab{font-size:13.5px;font-weight:800;letter-spacing:.01em}
 .am830-ctl small{font-size:10px;font-weight:800;margin-left:-5px}
 .am830-ctl.on{background:#1f6fd1;color:#fff;border-color:#fff}
 .am830-ctl:active,.am830-ctl-toggle:active{transform:scale(.94)}
 .am830-needle{display:inline-block;font-size:19px;line-height:1;transition:transform .4s ease}
 @media (prefers-reduced-motion:reduce){.am830-needle{transition:none}}
 #stage.r830-short .am830-mapctl .am830-ctl-toggle{width:42px;min-width:42px;height:42px;padding:0;font-size:18px}
 #stage.r830-short .am830-ctl{height:42px;font-size:18px;padding-left:12px}
 #stage.r830-short .am830-ctl-lab{font-size:12.5px}
 #stage.r830-short .am830-mapctl{gap:5px;top:8px;right:8px}
 #stage.r830-short .am830-ctl-list{gap:5px}
 .am830-radius{position:absolute;left:10px;bottom:26px;z-index:640;background:#111827d9;color:#fff;border-radius:999px;padding:7px 13px;font-size:13px;font-weight:700;box-shadow:0 3px 10px #0007;pointer-events:none;max-width:calc(100% - 86px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .am830-here{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);z-index:660;display:flex;gap:8px;align-items:center}
 .am830-here[hidden]{display:none}
 .am830-here-go{min-height:56px;padding:0 22px;border-radius:999px;background:#1e9e4a;color:#fff;font-size:18px;font-weight:800;box-shadow:0 6px 20px #000a;border:2px solid #fff}
 .am830-here-x{width:50px;height:50px;border-radius:50%;background:#111827e6;color:#fff;font-size:18px;box-shadow:0 4px 14px #000a}
 .am830-bub.here{background:#1a73e8;color:#fff;border-color:#fff}
 .am830-bub.cmp{outline:3px solid #d97706;outline-offset:1px}
 /* 🌙 Mode nuit : plan inversé en douceur, satellite assombri */
 .am830-mapwrap.night .leaflet-tile-pane{filter:invert(92%) hue-rotate(185deg) brightness(.88) contrast(.92)}
 .am830-mapwrap.night.sat .leaflet-tile-pane{filter:brightness(.55) saturate(.8)}
 /* --- Démarrage vide / suggestions --- */
 .am830-suglab{margin:16px 0 2px;font-size:13px;font-weight:800;color:var(--am-mut);letter-spacing:.02em}
 /* --- Ferme bientôt / fiche --- */
 .am830-soon{color:#fbbf24}
 .am830-fiche-contact{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px}
 .am830-fiche-contact a{display:inline-flex;align-items:center;min-height:48px;padding:8px 14px;border-radius:12px;font-size:16px;font-weight:800;text-decoration:none}
 .am830-fiche .am830-yaller{margin-top:8px}
 .am830-qr{margin:12px 0;padding:14px;border-radius:16px;background:var(--am-card2);text-align:center}
 .am830-qrbox{background:#fff;border-radius:14px;padding:12px;width:min(260px,80%);margin:0 auto}
 .am830-qrbox svg{display:block;width:100%;height:auto}
 /* --- Comparer / étape --- */
 .am830-cmp{width:44px;height:40px;border-radius:10px;background:#ffffff1a;font-size:19px}
 .am830-cmp.on{background:#d97706;outline:2px solid #fff}
 .am830-wpbanner,.am830-cmpbanner{flex:none;margin:0 0 8px;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.45}
 .am830-wpbanner{background:#172554;color:#dbeafe;border:1px solid #2563eb}
 .am830-cmpbanner{background:#451a03;color:#ffedd5;border:1px solid #d97706}
 .am830-wpbanner .am830-refresh,.am830-cmpbanner .am830-refresh{margin-top:6px}
 .am830-compare{flex:1;min-height:0;overflow-y:auto;padding:2px 4px 10px}
 .am830-cmphead{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}
 .am830-cmpcol{display:flex;flex-direction:column;gap:5px;align-items:flex-start;background:var(--am-card2);border-radius:14px;padding:12px;min-width:0}
 .am830-cmpcol b{font-size:16.5px;line-height:1.25}
 .am830-cmpcol small{color:var(--am-mut)}
 .am830-guide.big{margin-top:6px;min-height:48px;width:100%;justify-content:center}
 .am830-cmprow{display:grid;grid-template-columns:78px 1fr 1fr;gap:10px;padding:10px 4px;border-top:1px solid #ffffff1f;font-size:14.5px;align-items:start}
 .am830-cmprow span{color:var(--am-mut);font-weight:700}
 .am830-cmprow b{font-weight:600;min-width:0;overflow-wrap:anywhere}
 .am830-tel2{color:#4ade80;text-decoration:none;font-weight:800}
 /* Écran bas (téléphone pivoté) : fiche et démarrage compacts, l'essentiel sans défiler */
 #stage.r830-short .am830-empty{padding:8px 6px;font-size:14px;line-height:1.35}
 #stage.r830-short .am830-empty b{font-size:16.5px}
 #stage.r830-short .am830-empty p{margin:6px 0}
 #stage.r830-short .am830-suglab{margin:10px 0 0}
 #stage.r830-short .am830-ex{min-height:44px;margin-top:6px;padding:8px 12px;font-size:15px}
 #stage.r830-short .am830-src2{display:none}
 #stage.r830-short .am830-fiche{font-size:14px;line-height:1.4}
 #stage.r830-short .am830-fiche-h{margin-bottom:5px}
 #stage.r830-short .am830-chipbtn{min-height:40px}
 #stage.r830-short .am830-ic.big{width:42px;height:42px;font-size:22px}
 #stage.r830-short .am830-fiche-title b{font-size:18px}
 #stage.r830-short .am830-dist.big{font-size:16px;margin:5px 0}
 #stage.r830-short .am830-fiche .am830-yaller{min-height:52px;font-size:17px;margin-top:4px}
 #stage.r830-short .am830-gpsnote{display:none}
 #stage.r830-short .am830-fiche-contact{margin:7px 0 2px}
 #stage.r830-short .am830-fiche-contact a{min-height:44px;font-size:15px;padding:6px 12px}
 #stage.r830-compact .am830-ex{min-height:48px}

`;
 document.head.appendChild(css);
 window.Autour830 = { S, CATS, PLUS, PLUS_GROUPS, plusState, sundayOf, timeOf, googleUrl, go, searchCat, searchAll, resetIdle, closesSoonMin, idleSuggestions, activeFilters, view, bestOf, score, parseQuery, budgetOf, halalOf, freeOf, gUsage, G_CAP, nominatimPlaces, overpassQuery };
})();
