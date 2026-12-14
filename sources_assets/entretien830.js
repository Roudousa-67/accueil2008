/* Voiture → Entretien, version simplifiée (2026-12-13, demande de Roudousa :
   « Enlève tout ce qui est pas utile et en double. Pour voir ce qui va rester. »)
   UNE seule page, plus d'onglets Plan constructeur / Mon carnet / Moteur /
   Dossier. Ce qui reste, bien visible : compteur, prochaine échéance,
   contrôle technique, « À faire bientôt » (en retard / à vérifier / bientôt
   seulement, avec Valider et « J'ai fait ma révision »), contrôles rapides
   (pression des pneus, niveau d'huile) et historique récent.
   Enlevé car en double ou pas utile au quotidien : modèle/compteur/date
   répétés dans le résumé et la colonne Ma 2008, compteurs « 5/9 » et « 0/2 »,
   colonne Ma 2008 permanente, les 16 échéances toutes visibles, l'onglet
   Moteur (huile/courroie/bougies déjà dans le plan ; seul le niveau d'huile,
   qui n'y était pas, passe en contrôle rapide) et l'onglet Dossier (la liste
   des interventions répétait le carnet ; factures et fiche technique restent
   accessibles par un bouton discret sous l'historique).
   Caché mais toujours accessible : le reste du plan (bouton « Voir tout le
   plan »), l'ajout manuel d'une intervention, et « Détails et réglages »
   (1re mise en circulation, kilométrage, e-mail, usage sévère, envoi du plan
   par e-mail/PDF). Aucune donnée ni action supprimée : planRows, Valider,
   Enregistrer, révision en un appui, carnet QR, pression, huile (mot805),
   factures/fiche (dossier818) inchangés, rien d'inventé sur la voiture.
   Une seule ligne sous les onglets : ‹ Retour + 🔧 Entretien + Filtres ⌄ à
   gauche (même taille/place que les autres pages, tiroir depuis la gauche :
   recherche par mot et état, Tout par défaut). Adaptée à l'écran, téléphone
   pivoté compris : barres séparées, aucune superposition, tout dans les
   bords, la page défile proprement sous les barres. */
(() => {
 'use strict';
 if (typeof pageService !== 'function' || typeof pageFrame !== 'function') return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const e = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s));
 const vis = 3; // visuel 3 choisi par Roudousa, sélecteur retiré
 let drawer = false, fStatus = 'tout', fQ = '', showAll = false, showDetails = false, showAdd = false;
 const plain = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
 const activeFilters = () => (fStatus !== 'tout' ? 1 : 0) + (fQ.trim() ? 1 : 0);
 const filtered = rows => rows.filter(r =>
  (fStatus === 'tout' || r.st === fStatus) &&
  (!fQ.trim() || plain(r.it.n + ' ' + (r.it.d || '')).includes(plain(fQ))));

 const COL = { late: '#E24B4A', soon: '#EF9F27', ok: '#5DCAA5', unk: '#9A9BA3', chk: '#6FA8FF' };
 const STLAB = { late: 'En retard', soon: 'Bientôt', ok: 'À jour', unk: 'À renseigner', chk: 'À vérifier' };
 const RANK = { late: 0, chk: 1, soon: 2, ok: 3, unk: 4 };
 const urgency = r => (RANK[r.st] != null ? RANK[r.st] : 4) * 1e7 +
   Math.min(r.days != null ? r.days : 1e6, r.left != null ? r.left / 40 : 1e6);
 const sorted = rows => rows.slice().sort((a, b) => urgency(a) - urgency(b));
 const kmFmt = n => n == null ? '—' : Number(n).toLocaleString('fr-FR') + ' km';

 // Boutons existants (8.16) : révision en un appui + carnet sur téléphone.
 // data-svc816 empêche ameliorations816 de les ajouter une deuxième fois.
 const actionsBar = p => `<div data-svc816="1" class="ent830-actions">
   <button type="button" data-act="u816:rev" style="background:${p.acc};color:${p.onAcc}">✓ J’ai fait ma révision</button>
   <button type="button" data-act="u816:qr" style="background:${p.card2};color:${p.txt}">📱 Carnet sur un téléphone</button></div>`;

 // Plus d'onglets : une seule page Entretien. La page Factures et fiche
 // (dossier818) reste accessible depuis l'historique ; son en-tête ramène
 // ici par « ‹ Entretien ». Les anciens raccourcis Mon carnet / Moteur
 // arrivent sur cette page unique (voir pageService ci-dessous).
 const curSub = () => safe(() => svcSub, 'plan');

 function headHtml(p) {
  const n = activeFilters();
  if (curSub() === 'dossier818') {
   return `<div class="ent830-head ent830mark"><button type="button" class="ent830-back" data-act="ssub:plan" aria-label="Retour vers Entretien">‹ Entretien</button><b class="ent830-title">📁 <span>Factures et fiche technique</span></b></div>`;
  }
  const back = `<button type="button" class="ent830-back retour830btn" data-act="retour830" aria-label="Retour vers Voiture">‹ Retour</button>`;
  const filters = `<button type="button" class="ent830-filters" data-act="ent830:filters" aria-expanded="${drawer ? 'true' : 'false'}">Filtres ⌄${n ? ' <i>' + n + '</i>' : ''}</button>`;
  const title = `<b class="ent830-title">🔧 <span>Entretien</span></b>`;
  return `<div class="ent830-head ent830mark">${back}${title}${filters}</div>`;
 }

 // Tiroir Filtres à gauche, comme partout : recherche par mot + état.
 // Par défaut « Tout », rien de filtré ; il ne filtre que l'affichage.
 function drawerHtml() {
  if (!drawer) return '';
  const rows = safe(() => planRows(), []);
  const chip = (v, lab) => {
   const c = v === 'tout' ? rows.length : rows.filter(r => r.st === v).length;
   return `<button type="button" class="ent830-fchip${fStatus === v ? ' on' : ''}" data-act="ent830:fstatus:${v}" aria-pressed="${fStatus === v}">${lab} <small>${c}</small></button>`;
  };
  return `<div class="ent830-drawer" role="dialog" aria-label="Filtres Entretien">
   <div class="ent830-drawer-h"><b>Filtres</b><button type="button" class="ent830-x" data-act="ent830:filters" aria-label="Fermer les filtres">✕</button></div>
   <p class="ent830-fnote"><b>Par défaut, « Tout » : rien n’est filtré.</b> Cherche une échéance par mot, ou ne montre qu’un état.</p>
   <div class="ent830-fsearchwrap"><span aria-hidden="true">🔎</span>
    <input id="ent830fq" type="search" autocomplete="off" maxlength="60" value="${e(fQ)}"
     placeholder="Rechercher une échéance… (vidange, courroie, pneus)" aria-label="Rechercher une échéance">
    ${fQ ? '<button type="button" class="ent830-clear" data-act="ent830:fqclear" aria-label="Effacer la recherche">✕</button>' : ''}
   </div>
   <div class="ent830-fsec">État</div>
   <div class="ent830-fcol">${chip('tout', '🌍 Tout')}${chip('late', '🔴 En retard')}${chip('chk', '🔵 À vérifier')}${chip('soon', '🟠 Bientôt')}${chip('ok', '🟢 À jour')}${chip('unk', '⚪ À renseigner')}</div>
   <button type="button" class="ent830-reset" data-act="ent830:freset">🧹 Enlever les filtres (tout sur Tout)</button>
   <button type="button" class="ent830-see" data-act="ent830:filters">Voir les échéances</button>
  </div>`;
 }

 // Remplace la barre de mini-appli (‹ Voiture + titre + sous-onglets) par la
 // ligne unique, dans le cadre d'origine : en-tête et barre du bas inchangés.
 // Le tiroir Filtres est accroché au cadre pour glisser depuis la gauche,
 // sur toute la hauteur, comme dans les autres pages.
 function withHead(p, html) {
  try {
   const t = document.createElement('template');
   t.innerHTML = html;
   const bar = t.content.querySelector('.nav830-bar');
   if (bar) {
    const frame = bar.parentElement;
    const body = frame && frame.children[1];
    if (body) body.classList.add('ent830-other');
    if (frame) {
     frame.classList.add('ent830-frame');
     // Position de la barre d'applis : le cadre Entretien prend la hauteur
     // restante sous les barres, moins la barre du bas/haut si elle y est.
     const dp = safe(() => dockPos(), 'auto');
     frame.dataset.dock = dp === 'auto' ? 'bas' : dp;
    }
    bar.outerHTML = headHtml(p);
    if (frame) {
     frame.style.gridTemplateRows = 'auto minmax(0,1fr)';
     frame.insertAdjacentHTML('beforeend', drawerHtml());
    }
    return t.innerHTML;
   }
  } catch (err) { /* repli ci-dessous */ }
  return html;
 }
 const wrap = (p, bodyHtml) => withHead(p, pageFrame(p, bodyHtml));

 function editForm(p, r) {
  const hist = r.n ? `<div class="ent830-hist" style="color:${p.mut}">Historique : ${safe(() => store.get('serviceLog', []), []).filter(x => x.plan === r.it.id || (!x.plan && r.it.m.includes(x.type))).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5).map(x => `${x.date ? fmtDate(x.date) : '?'}${x.km ? ' · ' + Number(x.km).toLocaleString('fr-FR') + ' km' : ''}${x.cost ? ' · ' + x.cost + ' €' : ''}`).join(' — ')}</div>` : '';
  return `<div class="ent830-edit" style="background:${p.card2}">
   <label style="color:${p.mut}">Fait le<input id="pfDate" type="date" value="${dayKey(Date.now())}" style="${fld(p, 'margin-top:4px;background:' + p.card)}"></label>
   <label style="color:${p.mut}">À (km)<input id="pfKm" type="number" value="${safe(() => kmNow(), '') || ''}" placeholder="km compteur" style="${fld(p, 'margin-top:4px;background:' + p.card)}"></label>
   <label style="color:${p.mut}">Prix (€)<input id="pfCost" type="number" step="0.01" style="${fld(p, 'margin-top:4px;background:' + p.card)}"></label>
   <label style="color:${p.mut}">Garage, note<input id="pfNote" placeholder="Garage, pièces…" style="${fld(p, 'margin-top:4px;background:' + p.card)}"></label>
   <span class="ent830-editbtns">${smallBtn(p, 'planOk:' + r.it.id, 'Enregistrer', true)}${smallBtn(p, 'planDo:', 'Annuler')}</span>
   ${hist}</div>`;
 }

 const validBtn = (p, r) => `<button type="button" class="ent830-valid" data-act="planDo:${e(r.it.id)}" style="background:${safe(() => planEdit, '') === r.it.id ? p.card2 : p.acc};color:${safe(() => planEdit, '') === r.it.id ? p.txt : p.onAcc}">${ic('check', 14, 'currentColor', 3)} Valider</button>`;

 function rowHtml(p, r, detailed, expand) {
  const editing = safe(() => planEdit, '') === r.it.id;
  return `<div class="ent830-row${detailed ? ' det' : ''}" style="border-bottom:1px solid ${p.card2}">
    <span class="ent830-dot" style="background:${COL[r.st]}" title="${STLAB[r.st]}"></span>
    <div class="ent830-rowmain"><div class="ent830-rowname">${e(r.it.n)}</div>
    ${detailed && r.it.d ? `<div class="ent830-rowdesc" style="color:${p.mut}">${e(r.it.d)}</div>` : ''}</div>
    <div class="ent830-rowint">${e(planInt(r))}</div>
    <div class="ent830-rowdue"><b>${e(planDue(r))}</b>${r.last ? `<small style="color:${p.mut}">fait le ${r.last.date ? fmtDate(r.last.date) : '?'}</small>` : ''}</div>
    <div class="ent830-rowleft"><b style="color:${COL[r.st]}">${e(planLeft(r))}</b>${validBtn(p, r)}</div></div>
   ${expand && editing ? editForm(p, r) : ''}`;
 }

 function pressureHtml(p) {
  if (typeof pressF !== 'function' || typeof pressR !== 'function') return '';
  return `<div style="${box(p, 'padding:10px 12px;display:flex;flex-direction:column;gap:6px')}">
   <div style="font-size:14px;font-weight:700">🛞 Pression des pneus</div>
   ${[['F', 'Avant', pressF()], ['R', 'Arrière', pressR()]].map(([k, l, v]) => `<div style="display:flex;align-items:center;gap:8px"><span style="width:60px;font-size:13px">${l}</span>${chipBtn(p, 'prs:' + k + ':-0.1', '−')}<b style="width:64px;text-align:center">${fr1b(v)} bar</b>${chipBtn(p, 'prs:' + k + ':0.1', '+')}</div>`).join('')}
   <div style="font-size:11.5px;color:${p.mut}">À vérifier chaque mois, à froid. Valeurs de l’étiquette sur le montant de ta porte conducteur.</div></div>`;
 }

 // Niveau d'huile : la seule chose utile de l'ancien onglet Moteur qui
 // n'était pas déjà dans le plan (courroie et bougies y sont). Les boutons
 // sont ceux d'origine (mot805), les données aussi (moteur805).
 function oilHtml(p) {
  const m = safe(() => window.Nouveau805 && Nouveau805.M(), null) || safe(() => store.get('moteur805', {}), {});
  const last = (m.huile || []).slice().sort((a, b) => b.t - a.t)[0];
  const now = safe(() => kmNow(), null);
  const when = last ? (last.km && now ? 'vérifié il y a ' + kmFmt(Math.max(0, now - last.km)) : 'vérifié le ' + fmtDate(last.t)) + (last.l ? ' · appoint +' + String(last.l).replace('.', ',') + ' L' : ' · niveau OK') : 'pas encore noté';
  const btn = (a, l) => `<button type="button" class="ent830-chip" data-act="${a}" style="background:${p.card2};color:${p.txt}">${l}</button>`;
  return `<div style="${box(p, 'padding:10px 12px;display:flex;flex-direction:column;gap:8px')}">
   <div style="font-size:14px;font-weight:700">🛢️ Niveau d’huile</div>
   <div style="font-size:13px;color:${p.mut}">${e(when)}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${btn('mot805:oil:0', '✓ Niveau OK')}${btn('mot805:oil:0.5', '+0,5 L')}${btn('mot805:oil:1', '+1 L')}</div></div>`;
 }

 function quickHtml(p) {
  return `<div class="ent830-section" style="${card(p, 'padding:12px 16px')}">
   <b class="ent830-sectitle">Contrôles rapides</b>
   <div class="ent830-quick">${pressureHtml(p)}${oilHtml(p)}</div></div>`;
 }

 // Historique récent (ancien Mon carnet, sans les rappels en double avec
 // le haut de page) + ajout manuel replié + accès factures/fiche.
 function historyHtml(p) {
  const log = safe(() => store.get('serviceLog', []), []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const bills = safe(() => store.get('factures818', {}), {}) || {};
  const year = String(new Date().getFullYear());
  const spent = log.filter(x => String(x.date || '').startsWith(year)).reduce((a, x) => a + (parseFloat(x.cost) || 0), 0);
  const rows = log.slice(0, 5).map(x => {
   const n = (bills[x.id] || []).length;
   return `<div class="ent830-histrow" style="border-bottom:1px solid ${p.card2}">
    <b>${x.date ? fmtDate(x.date) : '—'}</b><span class="ent830-histtype">${e(x.type || '')}${n ? ' <span title="Facture jointe">📎' + n + '</span>' : ''}</span>
    <span>${x.km ? kmFmt(+x.km) : ''}</span><span>${x.cost ? e(x.cost) + ' €' : ''}</span>
    <button type="button" class="ent830-del" data-act="delLog:${e(x.id)}" style="color:${p.mut}">Suppr.</button></div>`;
  }).join('');
  const types = safe(() => SERVICE_TYPES, ['Vidange', 'Révision', 'Pneus', 'Freins', 'Contrôle technique', 'Autre']);
  const odo = safe(() => kmNow(), null);
  const form = showAdd ? `<div class="ent830-addform">
    <input id="fDate" type="date" value="${dayKey(Date.now())}" style="${fld(p)}" aria-label="Date">
    <select id="fType" style="${fld(p)}" aria-label="Type d’intervention">${types.map(t => `<option>${e(t)}</option>`).join('')}</select>
    <input id="fKm" type="number" placeholder="Km compteur" value="${odo || ''}" style="${fld(p)}" aria-label="Kilométrage">
    <input id="fCost" type="number" step="0.01" placeholder="Prix (€)" style="${fld(p)}" aria-label="Prix">
    <input id="fNote" placeholder="Note (garage, pièces…)" style="${fld(p)}" aria-label="Note">
    ${smallBtn(p, 'addLog', 'Ajouter au carnet', true)}</div>` : '';
  return `<div class="ent830-section" style="${card(p, 'padding:12px 16px')}">
   <div class="ent830-sechead"><b class="ent830-sectitle">Historique récent</b>${spent ? `<small style="color:${p.mut}">${e(spent.toLocaleString('fr-FR', { maximumFractionDigits: 0 }))} € en ${year}</small>` : ''}</div>
   ${rows || `<div style="font-size:14px;color:${p.mut};padding:6px 0">Rien dans le carnet pour l’instant. Valide une échéance ci-dessus, ou ajoute ta dernière intervention.</div>`}
   ${form}
   <div class="ent830-histbtns">
    <button type="button" class="ent830-chip" data-act="ent830:toggle:add" aria-expanded="${showAdd}" style="background:${p.card2};color:${p.txt}">${showAdd ? 'Masquer le formulaire' : '＋ Ajouter une intervention'}</button>
    <button type="button" class="ent830-chip" data-act="ssub:dossier818" style="background:${p.card2};color:${p.txt}">📁 Factures et fiche technique</button>
   </div></div>`;
 }

 // Détails et réglages : utile rarement, donc replié. Mêmes champs et
 // mêmes actions qu'avant (planSave, usage sévère, e-mail, PDF).
 function detailsHtml(p) {
  const now = safe(() => kmNow(), null), sev = safe(() => store.get('planSevere', false), false);
  const head = `<button type="button" class="ent830-detailstoggle" data-act="ent830:toggle:details" aria-expanded="${showDetails}" style="color:${p.txt}"><b>Détails et réglages</b><span style="color:${p.mut}">mise en circulation, kilométrage, e-mail, usage sévère, envoi du plan</span><span aria-hidden="true">${showDetails ? '⌃' : '⌄'}</span></button>`;
  if (!showDetails) return `<div class="ent830-section" style="${card(p, 'padding:6px 16px')}">${head}</div>`;
  return `<div class="ent830-section" style="${card(p, 'padding:6px 16px 14px')}">${head}
   <div class="ent830-details">
    <label style="font-size:12px;color:${p.mut}">1re mise en circulation<input id="pReg" type="date" value="${e(safe(() => store.get('regDate', ''), ''))}" style="${fld(p, 'margin-top:4px')}"></label>
    <label style="font-size:12px;color:${p.mut}">Kilométrage actuel${safe(() => car && val(car.odo), null) ? ' (lu par la voiture)' : ''}<input id="pOdo" type="number" value="${now || ''}" placeholder="ex. 84500" style="${fld(p, 'margin-top:4px')}"></label>
    <label style="font-size:12px;color:${p.mut}">Mon adresse e-mail<input id="pMail" type="email" value="${e(safe(() => store.get('mailTo', ''), ''))}" placeholder="moi@exemple.fr" style="${fld(p, 'margin-top:4px')}"></label>
    <div class="ent830-detailsbtns">${smallBtn(p, 'planSave', 'Enregistrer', true)}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;font-weight:600">Usage sévère ${togBtn(p, 'tg:planSevere:0', sev)}</div>
    <div style="font-size:12px;color:${p.mut};line-height:1.35">Sévère : surtout en ville, trajets courts, remorque, routes poussiéreuses. Les intervalles du plan raccourcissent.</div>
    <div class="ent830-detailsbtns">${smallBtn(p, 'planMail', 'Envoyer le plan par e-mail', true)}${smallBtn(p, 'planPdf', 'Enregistrer en PDF')}</div>
   </div></div>`;
 }

 function listHtml(p, rows, title, sub, actions, emptyHtml) {
  return `<div class="ent830-section ent830-listwrap" style="${card(p, 'padding:12px 4px 8px')}">
   <div class="ent830-listhead"><div><b>${e(title)}</b>${sub ? `<small style="color:${p.mut}">${e(sub)}</small>` : ''}</div>${actions ? actionsBar(p) : ''}</div>
   ${rows.length ? `<div class="ent830-cols" style="color:${p.mut}"><span></span><span>Opération</span><span>Intervalle</span><span>Prochaine fois</span><span>Reste</span></div>
   <div>${rows.map(r => rowHtml(p, r, false, true)).join('')}</div>`
    : (emptyHtml || `<div class="ent830-empty"><b>Aucune échéance avec ces filtres.</b><button type="button" class="ent830-reset" data-act="ent830:freset">🧹 Enlever les filtres</button></div>`)}
  </div>`;
 }

 // Haut de page : compteur, prochaine échéance, contrôle technique.
 // Rien d'autre, et jamais deux fois la même chose : si le contrôle
 // technique est l'échéance la plus proche, la case du milieu montre la
 // suivante.
 function topHtml(p, rows) {
  const byUrg = sorted(rows);
  const now = safe(() => kmNow(), null);
  const ct = rows.find(r => r.it.id === 'ct');
  const next = byUrg.find(r => r.it.id !== 'ct') || byUrg[0];
  const stat = (lab, val, sub, col) => `<div class="ent830-stat" style="${box(p, 'padding:10px 14px')}"><small style="color:${p.mut}">${lab}</small><b${col ? ` style="color:${col}"` : ''}>${val}</b>${sub ? `<span style="color:${p.mut}">${sub}</span>` : ''}</div>`;
  const due = r => r ? `<span style="color:${COL[r.st]};font-weight:700">${e(planLeft(r))}</span> · ${e(planDue(r))}` : '';
  return `<div class="ent830-top">
    ${stat('Compteur', now ? kmFmt(now) : 'à renseigner', now ? '' : 'dans Détails et réglages, en bas')}
    ${next ? stat('Prochaine échéance', e(next.it.n), due(next)) : ''}
    ${ct ? stat('Contrôle technique', e(planLeft(ct)), e(planDue(ct)), COL[ct.st]) : ''}
   </div>`;
 }

 function planBody(p) {
  const rows = planRows(), byUrg = sorted(rows);
  const filtering = activeFilters() > 0;
  const urgent = byUrg.filter(r => r.st === 'late' || r.st === 'chk' || r.st === 'soon');
  const rest = byUrg.filter(r => r.st === 'ok' || r.st === 'unk');
  let main;
  if (filtering) {
   const shown = filtered(byUrg);
   main = listHtml(p, shown, 'Échéances trouvées',
    shown.length + ' sur ' + rows.length + ' avec les filtres', true);
  } else if (urgent.length) {
   main = listHtml(p, urgent, 'À faire bientôt',
    'En retard, à vérifier ou bientôt dû — le reste du plan est replié en dessous', true);
  } else {
   const next = byUrg[0];
   main = listHtml(p, [], 'À faire bientôt', '', true,
    `<div class="ent830-empty"><b style="color:${COL.ok}">✓ Rien à faire bientôt.</b>${next ? `<span>Prochaine échéance : ${e(next.it.n)} — ${e(planLeft(next))} · ${e(planDue(next))}</span>` : ''}</div>`);
  }
  const allBtn = filtering ? '' : `<button type="button" class="ent830-allbtn" data-act="ent830:toggle:all" aria-expanded="${showAll}" style="background:${p.card2};color:${p.txt}">${showAll ? 'Masquer le reste du plan' : 'Voir tout le plan (' + rows.length + ' échéances)'} ${showAll ? '⌃' : '⌄'}</button>`;
  const restHtml = !filtering && showAll && rest.length
   ? listHtml(p, rest, 'Le reste du plan', 'À jour ou à renseigner — rien d’urgent', false) : '';
  return `<div class="ent830-body ent830-simple">
   ${topHtml(p, rows)}
   ${main}
   ${allBtn}${restHtml}
   <div class="ent830-cols2">${quickHtml(p)}${historyHtml(p)}</div>
   ${detailsHtml(p)}
  </div>`;
 }

 const ps0 = window.pageService;
 window.pageService = function (p) {
  const sub = safe(() => svcSub, 'plan');
  if (sub === 'dossier818') return withHead(p, String(ps0.apply(this, arguments)));
  // Plan, Mon carnet et Moteur sont regroupés dans la page unique.
  if (sub !== 'plan') safe(() => { svcSub = 'plan'; });
  if (typeof planRows === 'function') {
   safe(() => { if (typeof pressSync === 'function') pressSync(); });
   return wrap(p, planBody(p));
  }
  return withHead(p, String(ps0.apply(this, arguments)));
 };

 const act0 = window.act;
 window.act = function (a) {
  if (typeof a === 'string' && a.startsWith('ent830:')) {
   const parts = a.split(':'), op = parts[1], x = parts[2];
   const toPlan = () => { if (safe(() => svcSub, '') !== 'plan') safe(() => { svcSub = 'plan'; }); };
   if (op === 'filters') { drawer = !drawer; safe(() => render()); return; }
   if (op === 'toggle') {
    if (x === 'all') showAll = !showAll;
    else if (x === 'details') showDetails = !showDetails;
    else if (x === 'add') showAdd = !showAdd;
    safe(() => render()); return;
   }
   if (op === 'fstatus') { fStatus = ['tout', 'late', 'chk', 'soon', 'ok', 'unk'].includes(x) ? x : 'tout'; toPlan(); safe(() => render()); return; }
   if (op === 'freset') { fStatus = 'tout'; fQ = ''; toPlan(); safe(() => render()); return; }
   if (op === 'fqclear') {
    fQ = ''; safe(() => render());
    setTimeout(() => { const el = document.getElementById('ent830fq'); if (el) el.focus(); }, 0);
    return;
   }
   return;
  }
  return act0.apply(this, arguments);
 };
 document.addEventListener('input', ev => {
  if (!ev.target || ev.target.id !== 'ent830fq') return;
  fQ = ev.target.value;
  if (safe(() => svcSub, '') !== 'plan') safe(() => { svcSub = 'plan'; });
  const d = document.querySelector('.ent830-drawer'), top = d ? d.scrollTop : 0;
  safe(() => render());
  setTimeout(() => {
   const el = document.getElementById('ent830fq');
   const d2 = document.querySelector('.ent830-drawer');
   if (d2 && top) d2.scrollTop = top;
   if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) {} }
  }, 0);
 });

 const css = document.createElement('style');
 css.textContent = `
 /* Adapté à l'écran, téléphone pivoté compris (correction 2026-12-13) :
    les barres du haut sont séparées et lisibles, aucune superposition.
    La rangée Retour séparée disparaît (le ‹ Retour est dans la ligne
    Entretien). La ligne Entretien a une hauteur fixe protégée : la règle
    globale « #screen div{min-height:0} » des écrans compacts l'écrasait,
    ses boutons débordaient sur les onglets Accueil/Route/Voiture… et sur
    le résumé. Le contenu prend exactement la hauteur restante (flex),
    le contenu descend sous les barres et défile proprement en une seule page. */
 #screen:has(.ent830mark) #retour830bar{display:none!important}
 #screen>div:has(>#retour830bar):has(.ent830mark){grid-template-rows:auto 0px minmax(0,1fr)!important}
 #screen>div:has(.ent830mark){row-gap:8px!important;min-height:0}
 #stage.r830-compact #screen>div:has(.ent830mark){row-gap:6px!important}
 #stage:has(.ent830mark) #retour830float{display:none!important}
 #stage.r830-short:has(.ent830mark) .dock830{display:none!important}
 #stage.r830-short #screen>div>div:has(.dock830):has(.ent830mark){grid-template-rows:minmax(0,1fr) 0px!important}
 .ent830-head{display:flex;align-items:center;gap:10px;flex:none;height:52px;min-height:52px!important;min-width:0}
 .ent830-back{flex:none;height:46px;min-width:118px;padding:0 16px;border-radius:12px;font:600 16px Inter,system-ui,sans-serif;border:1px solid #ffffff2a;display:flex;align-items:center;justify-content:center}
 .ent830-title{flex:none;font-size:20px;white-space:nowrap}
 /* Hauteur du cadre = écran moins les barres du haut (en-tête + ligne
    Entretien comprise dans le cadre) : un height:100% se résout à 0 dans
    cette grille, d'où le calcul explicite, adapté à chaque format. */
 .ent830-frame{position:relative;min-height:0;height:calc(var(--lh830,720px) - var(--headerDrop711,64px) - 88px)}
 .ent830-frame[data-dock="bas"],.ent830-frame[data-dock="haut"]{height:calc(var(--lh830,720px) - var(--headerDrop711,64px) - 186px)}
 #stage.r830-compact .ent830-frame{height:calc(var(--lh830,600px) - var(--headerDrop711,32px) - 78px)}
 #stage.r830-compact .ent830-frame[data-dock="bas"],#stage.r830-compact .ent830-frame[data-dock="haut"]{height:calc(var(--lh830,600px) - var(--headerDrop711,32px) - 164px)}
 #stage.r830-short .ent830-frame,#stage.r830-short .ent830-frame[data-dock="bas"],#stage.r830-short .ent830-frame[data-dock="haut"]{height:calc(var(--lh830,540px) - var(--headerDrop711,8px) - 74px)}
 .ent830-filters{flex:none;width:148px;height:46px;padding:0 14px;border-radius:12px;background:#232a36;color:#fff;font-size:15px;font-weight:700;border:1px solid #ffffff33;display:flex;align-items:center;justify-content:center;gap:7px}
 .ent830-filters i{font-style:normal;background:#1e9e4a;color:#fff;border-radius:999px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;padding:0 6px}
 .ent830-drawer{position:absolute;top:0;left:0;z-index:1400;height:100%;max-height:100%;width:min(430px,94%);background:#11151d;color:#f2f2f4;border-right:1px solid #ffffff2a;box-shadow:12px 0 32px #000a;padding:18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;animation:ent830in .18s ease-out}
 @keyframes ent830in{from{transform:translateX(-40px);opacity:.4}to{transform:none;opacity:1}}
 @media (prefers-reduced-motion:reduce){.ent830-drawer{animation:none}}
 .ent830-drawer>*{flex:none}
 .ent830-drawer-h{display:flex;align-items:center;justify-content:space-between}
 .ent830-drawer-h b{font-size:21px}
 .ent830-x{width:44px;height:44px;border-radius:12px;background:#1c212b;color:#fff;font-size:18px}
 .ent830-fnote{font-size:12.5px;line-height:1.4;color:#9aa4b2;margin:0}
 .ent830-fsearchwrap{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 8px 0 14px;border-radius:14px;background:#1c212b;border:1px solid #ffffff33}
 .ent830-fsearchwrap input{flex:1;min-width:0;height:50px;border:0;background:transparent;color:#f2f2f4;font:500 16px Inter,system-ui,sans-serif;outline:none}
 .ent830-fsearchwrap input::placeholder{color:#9aa4b2}
 .ent830-clear{flex:none;width:40px;height:40px;border-radius:50%;background:#ffffff1a;color:#f2f2f4;font-size:16px}
 .ent830-fsec{font-size:15px;font-weight:800;color:#dbe2ec;margin-top:4px}
 .ent830-fcol{display:flex;flex-direction:column;gap:8px}
 .ent830-fchip{min-height:52px;padding:10px 14px;border-radius:12px;background:#1c212b;color:#f2f2f4;font-size:16px;font-weight:700;border:1px solid #ffffff22;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:8px}
 .ent830-fchip small{color:#9aa4b2;font-size:14px}
 .ent830-fchip.on{background:#1f6fd1;border-color:#fff;color:#fff}
 .ent830-fchip.on small{color:#dbeafe}
 .ent830-reset{min-height:50px;border-radius:12px;background:#1c212b;color:#f2f2f4;font-size:15px;font-weight:700;border:1px solid #ffffff22;padding:0 14px}
 .ent830-see{position:sticky;bottom:0;margin-top:auto;min-height:60px;border-radius:14px;background:#1e9e4a;color:#fff;font-size:19px;font-weight:800;box-shadow:0 -8px 18px #11151d}
 .ent830-empty{display:flex;flex-direction:column;gap:12px;padding:18px 14px;font-size:15.5px}
 #stage.r830-compact .ent830-head{height:46px;min-height:46px!important;gap:8px}
 #stage.r830-compact .ent830-back{min-width:104px;height:42px;font-size:15px}
 #stage.r830-compact .ent830-title{font-size:17px}
 #stage.r830-compact .ent830-filters{width:132px;height:42px;padding:0 10px;font-size:14.5px}
 #stage.r830-narrow .ent830-title span{display:none}
 /* Téléphone pivoté (écran bas) : la ligne entière tient, Filtres compris. */
 #stage.r830-short .ent830-head{gap:6px}
 #stage.r830-short .ent830-back{min-width:92px;padding:0 10px}
 /* « Entretien » reste écrit en toutes lettres, téléphone pivoté compris :
    les boutons compacts laissent la place, vérifié en capture. */
 #stage.r830-short .ent830-filters{width:132px;height:42px;padding:0 10px;font-size:14.5px}
 /* Hauteur = exactement la place restante sous les deux barres (flex),
    jamais une hauteur calculée qui dépasse l'écran du téléphone pivoté
    (597 px logiques sur iPhone Pro Max : l'ancien calcul débordait).
    Compteur/prochaine échéance/contrôle technique en haut, puis les
    sections en dessous ; tout tient dans les bords. */
 #screen div:has(>.ent830-head){min-height:0}
 #screen div:has(>.ent830-body),#screen div:has(>.ent830-other){min-height:0;flex:1 1 auto}
 .ent830-body,.ent830-other{display:flex;flex-direction:column;gap:12px;flex:1 1 auto;min-height:0;height:auto;max-height:100%}
 .ent830-body{overflow-y:auto;padding-bottom:14px}
 .ent830-body>*{flex:none}
 .ent830-other{overflow-y:auto}
 #stage.r830-compact .ent830-body,#stage.r830-compact .ent830-other{gap:10px}
 /* Écran compact (téléphone pivoté) : haut de page et sections resserrés
    pour que tout reste visible et lisible sans superposition. */
 #stage.r830-compact .ent830-stat b{font-size:16px}
 #stage.r830-compact .ent830-top,#stage.r830-compact .ent830-cols2{gap:8px}
 #stage.r830-narrow .ent830-cols2,#stage.r830-narrow .ent830-quick{grid-template-columns:minmax(0,1fr)}
 #stage.r830-narrow .ent830-details{grid-template-columns:minmax(0,1fr)}
 #stage.r830-compact .ent830-actions button{height:40px}
 #stage.r830-compact .ent830-row{padding-top:7px;padding-bottom:7px}
 .ent830-top{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr) minmax(0,1fr);gap:12px}
 .ent830-cols2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:12px;align-items:start}
 .ent830-section{min-width:0}
 .ent830-sectitle{font-size:16px}
 .ent830-sechead{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px}
 .ent830-quick{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:10px}
 .ent830-chip{min-height:44px;padding:0 14px;border-radius:11px;font-size:14px;font-weight:700}
 .ent830-histrow{display:grid;grid-template-columns:92px minmax(0,1fr) auto auto auto;gap:10px;align-items:center;padding:8px 0;font-size:14px}
 .ent830-histtype{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .ent830-del{min-height:40px;padding:0 8px;font-size:13px}
 .ent830-histbtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
 .ent830-addform{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
 .ent830-addform #fNote{grid-column:1/-1}
 .ent830-allbtn{min-height:48px;border-radius:12px;font-size:15px;font-weight:700;padding:0 16px;align-self:flex-start}
 .ent830-detailstoggle{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;text-align:left;font-size:15px}
 .ent830-detailstoggle span:nth-child(2){flex:1;min-width:0;font-size:13px}
 .ent830-details{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end;margin-top:8px}
 .ent830-detailsbtns{display:flex;gap:8px;flex-wrap:wrap}
 .ent830-dot{width:12px;height:12px;border-radius:50%;flex:none}
 .ent830-valid{height:38px;padding:0 14px;border-radius:10px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
 .ent830-stat span{font-size:13px;line-height:1.3}
 .ent830-stat{display:flex;flex-direction:column;justify-content:center;gap:2px;min-width:0}
 .ent830-stat small{font-size:12px}
 .ent830-stat b{font-size:17px;line-height:1.25}
 .ent830-listhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:0 12px 8px}
 .ent830-listhead>div:first-child{display:flex;flex-direction:column;gap:1px;min-width:0}
 .ent830-listhead b{font-size:16px}
 .ent830-listhead small{font-size:12px}
 .ent830-actions{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
 .ent830-actions button{height:44px;padding:0 14px;border-radius:11px;font-size:14.5px;font-weight:700;white-space:nowrap}
 .ent830-cols,.ent830-row{display:grid;grid-template-columns:14px minmax(0,2.3fr) minmax(0,1.05fr) minmax(0,1.45fr) minmax(0,1.05fr);gap:10px;align-items:center;padding:8px 12px}
 .ent830-cols{padding-top:0;padding-bottom:5px;font-size:12px}
 .ent830-row{padding-top:9px;padding-bottom:9px}
 .ent830-rowname{font-size:15px;font-weight:600;line-height:1.25}
 .ent830-rowdesc{font-size:12px;line-height:1.3;margin-top:2px}
 .ent830-rowint{font-size:13.5px}
 .ent830-rowdue{font-size:13.5px;display:flex;flex-direction:column;gap:1px;min-width:0}
 .ent830-rowdue small{font-size:12px}
 .ent830-rowleft{display:flex;flex-direction:column;gap:6px;align-items:flex-start;min-width:0}
 .ent830-rowleft b{font-size:13.5px;line-height:1.25}
 .ent830-edit{display:grid;grid-template-columns:1fr 1fr 1fr 2fr auto;gap:8px;align-items:end;padding:10px 12px 12px 36px}
 .ent830-edit label{font-size:12px;min-width:0}
 .ent830-editbtns{display:flex;gap:8px}
 .ent830-hist{grid-column:1/-1;font-size:12.5px}
 .ent830-editwrap{flex:none}
 .ent830-editname{font-size:14px;font-weight:700;padding:8px 12px 0}
 @media (prefers-reduced-motion:reduce){.ent830-head *{transition:none!important}}`;
 document.head.appendChild(css);
 window.Entretien830 = { vis: () => vis, isDrawerOpen: () => drawer, activeFilters, filtered };
})();
