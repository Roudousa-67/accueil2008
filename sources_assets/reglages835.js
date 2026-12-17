/* 8.35 : tri des Paramètres de l'application (pas seulement Dashcam).
   Inventaire réel au chargement (SETCATS + rubriques Settings796),
   doublons d'affichage retirés de la liste principale SANS perdre
   aucune fonction (les pages restent dans SETCATS, la recherche les
   trouve toutes), rangement par thèmes clairs :
   Écran / Route / Voiture / Système et aide, avec une rubrique
   « Notifications et démarrage » et une rubrique « Télé, radios et
   Dashcam » qui mène aux réglages dans les applis.
   Liste avant / après utile / à valider : page « Inventaire des
   réglages » dans Aide et dépannage, pour validation par Roudousa.
   Rien n'est publié avant sa validation. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (typeof SETCATS === 'undefined' || !window.Settings796) return;
 const ORDER = Settings796.ORDER;
 const norm = s => String(s || '').replace(/[’‘]/g, "'").trim().toLowerCase();

 // ---------- inventaire réel, avant tri ----------
 const avant = {
  categories: SETCATS.map(([c, subs]) => [c, subs.map(s => s[0])]),
  pages: SETCATS.reduce((n, [, subs]) => n + subs.length, 0),
  rubriques: ORDER.flat().map(r => r.label),
  autres: safe(() => { const g = Settings796.groups(); const r = g.groups.flat().find(x => x.label === 'Autres réglages');
   return r ? r.keys.map(k => SETCATS[k.ci][0] + ' › ' + SETCATS[k.ci][1][k.si][0]) : []; }, [])
 };
 // Doublons de noms de pages dans l'inventaire réel (même nom, catégories différentes).
 const byName = {};
 avant.categories.forEach(([c, subs]) => subs.forEach(s => { (byName[norm(s)] = byName[norm(s)] || []).push(c + ' › ' + s); }));
 const doublonsNoms = Object.values(byName).filter(v => v.length > 1);

 // ---------- pages d'aiguillage (Télé / Dashcam / inventaire) ----------
 const row = (p, t, s, btn) => (typeof setRow === 'function' ? setRow(p, t, s, btn || '') : `<div><b>${t}</b><div>${s}</div>${btn || ''}</div>`);
 const chip = (p, a, t) => (typeof chipBtn === 'function' ? chipBtn(p, a, t, true) : `<button data-act="${a}">${t}</button>`);
 function loisirsPage(p) {
  return row(p, '🎥 Dashcam — ⚙ Paramètres', 'Wi-Fi, synchronisation, déconnexion, et la fiche « Informations dashcam » avec « Envoyer direct sur GitHub ».', chip(p, 'rg835:dashcam', 'Ouvrir les réglages Dashcam'))
   + row(p, '📺 Télé (IPTV) — ⚙', 'Direct, Favoris, Films, Séries, listes et chaînes : la roue dentée ⚙ en haut de la Télé.', chip(p, 'rg835:tv', 'Ouvrir la Télé'))
   + row(p, '📻 Radios', 'France et Turquie seulement, favoris et annuaire, dans Loisirs.', chip(p, 'rg835:radio', 'Ouvrir les Radios'));
 }
 function inventairePage(p) {
  const apres = ORDER.flat().map(r => r.label);
  const li = a => a.length ? a.map(x => '• ' + x).join('<br>') : '• aucun';
  const bloc = (t, s) => row(p, t, s, '');
  return bloc('Inventaire réel (avant le tri)',
    avant.pages + ' pages de réglages dans ' + avant.categories.length + ' catégories (' +
    avant.categories.map(([c, s]) => c + ' : ' + s.length).join(' · ') + ').<br>Rubriques affichées avant : ' +
    avant.rubriques.join(' · ') + '.<br>Pages tombées dans « Autres réglages » avant :<br>' + li(avant.autres))
   + bloc('Après le tri (affichage principal)',
    apres.length + ' rubriques par thèmes :<br>' + li(apres) +
    '<br>Recherche en haut à gauche : elle cherche chaque réglage par son nom (ex. dashcam, cloche, vitesse, Waze, batterie), touche un résultat, la page s’ouvre sur le réglage.')
   + bloc('Doublons retirés de l’affichage principal (fonctions gardées)',
    '• Alerte vitesse dans Véhicule › Alertes (déjà dans Vitesse et zones de danger)<br>' +
    '• Changer de profil dans Barre du haut (déjà en haut des Réglages, ton profil)<br>' +
    (doublonsNoms.length ? '• Noms de pages en double dans l’inventaire :<br>' + doublonsNoms.map(v => '— ' + v.join('  /  ')).join('<br>') + '<br>' : '') +
    'Aucune page supprimée : tout reste trouvable par la recherche.')
   + bloc('Utile au quotidien (mis en avant)',
    'Écran d’accueil · Apparence · Luminosité et nuit · Télé, radios et Dashcam · GPS et Waze · Vitesse et zones de danger · Ma voiture · Entretien · Notifications et démarrage · Trajets · Carburant et tickets · Météo · Système (mises à jour, sauvegarde).')
   + bloc('À valider par Roudousa (gardés, rangés dans Aide / Système)',
    'Fonctions à tester · Rechercher l’affichage · Journal des réglages · Remise à zéro par partie · Importer thème et contacts · Widget route (décor, villes, panneaux) · Voiture prêtée. Dis lesquels tu veux enlever pour de vrai : pour l’instant, rien n’est supprimé, seulement rangé hors de l’affichage principal. (Assistant vocal : enlevé pour de vrai à ta demande, bouton micro de l’Accueil et page des Paramètres.)')
   + bloc('Rangé autrement',
    'Alertes et pense-bêtes + Cloche + Messages/QR/logos/radar → Notifications et démarrage. Code des réglages → Système. Journal + Remise à zéro → Aide et dépannage.');
 }
 const addPage = (cat, name, fn) => { const c = SETCATS.find(x => x[0] === cat);
  if (c && !c[1].some(s => s[0] === name)) c[1].push([name, fn]); };
 addPage('Système', 'Dashcam, Télé et radios', loisirsPage);
 addPage('Système', 'Inventaire des réglages', inventairePage);

 // ---------- rangement par thèmes (ORDER seulement, SETCATS intact) ----------
 const findRub = label => { for (const g of ORDER) { const r = g.find(x => x.label === label); if (r) return r; } return null; };
 const movePage = (cat, sub, toLabel) => {
  let found = null;
  ORDER.flat().forEach(r => { const i = r.pages.findIndex(([c, s]) => norm(c) === norm(cat) && norm(s) === norm(sub));
   if (i >= 0) found = r.pages.splice(i, 1)[0]; });
  const to = findRub(toLabel);
  if (to && !to.pages.some(([c, s]) => norm(c) === norm(cat) && norm(s) === norm(sub)))
   to.pages.push(found || [cat, sub]);
 };
 const newRub = (block, label, ic, col) => { let r = findRub(label);
  if (!r) { r = { label, ic, col, pages: [] }; ORDER[block].push(r); } return r; };
 // Bloc 1 (Écran) : Télé / radios / Dashcam faciles à trouver.
 newRub(0, 'Télé, radios et Dashcam', 'play', '#FF2D55');
 movePage('Système', 'Dashcam, Télé et radios', 'Télé, radios et Dashcam');
 // Bloc 3 (Voiture) : notifications regroupées.
 newRub(2, 'Notifications et démarrage', 'bell', '#FF9500');
 movePage('Entretien', 'Alertes et pense-bêtes', 'Notifications et démarrage');
 movePage('Système', 'Cloche : contenu et historique', 'Notifications et démarrage');
 movePage('Système', 'Messages, QR, logos, radar', 'Notifications et démarrage');
 // Bloc 4 (Système et aide) : code dans Système, journal/remise à zéro/inventaire dans Aide.
 movePage('Système', 'Code des réglages', 'Système');
 movePage('Système', 'Journal des réglages', 'Aide et dépannage');
 movePage('Système', 'Remise à zéro par partie', 'Aide et dépannage');
 movePage('Système', 'Inventaire des réglages', 'Aide et dépannage');
 // Doublons d'affichage : une même page une seule fois dans la liste principale.
 const seen = new Set(), removed = [];
 ORDER.flat().forEach(r => { r.pages = r.pages.filter(([c, s, part]) => {
  const k = norm(c) + '|' + norm(s) + '|' + norm(part || '');
  if (seen.has(k)) { removed.push(c + ' › ' + s); return false; } seen.add(k); return true; }); });
 // Rubriques vides retirées de l'affichage.
 for (let i = 0; i < ORDER.length; i++) ORDER[i] = ORDER[i].filter(r => r.pages.length);
 if (window.Settings720) Settings720.index = null;

 // Recherche : exemples utiles dans le champ, dès l'ouverture des Réglages.
 const r0 = window.render;
 window.render = function () {
  const o = r0.apply(this, arguments);
  safe(() => { const i = document.getElementById('settingsSearch720');
   if (i) i.placeholder = 'Rechercher un réglage (dashcam, cloche, vitesse…)';
   const side = document.querySelector('#screen [data-settings-scroll="side"]');
   if (side) side.style.paddingTop = '0px';
   const body = document.querySelector('#screen [data-settings-scroll="body"]');
   const title = body && body.parentElement && body.parentElement.querySelector('div[style*="font-size:34px"]');
   if (title) title.style.paddingTop = '2px'; });
  return o;
 };
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'rg835:dashcam') { act0.call(this, 'nav830:open:dashcam'); setTimeout(() => safe(() => window.act('dc833:view:wifi')), 350); return; }
  if (a === 'rg835:tv') { act0.call(this, 'nav830:open:tv'); return; }
  if (a === 'rg835:radio') { act0.call(this, 'nav830:open:radio'); return; }
  if (a === 'rg835:img') { safe(() => window.ImagesRoulant830 && ImagesRoulant830.openSettings()); return; }
  return act0.apply(this, arguments);
 };
 window.Reglages835 = { avant, doublonsNoms, removed, inventairePage, loisirsPage };
})();
