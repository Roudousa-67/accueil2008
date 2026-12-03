/* 7.99 : « État de mes signaux » dans Réglages › Ma voiture (partie Données CAN).
   Pour chaque signal du boîtier : pastille verte et valeur s'il arrive (moins de 5 s), grise sinon. Mis à jour
   chaque seconde sans redessiner la page. Sert à savoir tout de suite ce que ta voiture transmet vraiment. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const fresh = o => !!(o && Date.now() - (o.ts || 0) < 5000);
 const num = v => typeof v === 'number' && Number.isFinite(v);
 const fr = (v, d = 0) => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: d });
 const oo = (v, a = 'allumé', b = 'éteint') => v === 1 ? a : v === 0 ? b : null;
 const c = () => fresh(safe(() => car, null)) ? car : null, d = () => fresh(safe(() => doors, null)) ? doors : null;
 const bt = () => safe(() => beltTrunk(), {});
 const SIG = [
  ['Contact', () => { const x = c(); return x ? oo(x.ign, 'mis', 'coupé') : null; }],
  ['Vitesse', () => { const x = c(); return x && num(x.speed) ? fr(x.speed) + ' km/h' : null; }],
  ['Régime moteur', () => { const x = c(); return x && num(x.rpm) ? fr(x.rpm) + ' tr/min' : null; }],
  ['Carburant', () => { const x = c(); return x && num(x.fuel) ? fr(x.fuel, 1) + ' L' : null; }],
  ['Autonomie', () => { const x = c(); return x && num(x.range) ? fr(x.range) + ' km' : null; }],
  ['Kilométrage', () => { const x = c(); return x && num(x.odo) && x.odo > 0 ? fr(x.odo) + ' km' : null; }],
  ['Tension batterie', () => { const x = c(); return x && num(x.batt) ? fr(x.batt, 1) + ' V' : null; }],
  ['Frein à main', () => { const x = c(); return x ? oo(x.handbrake, 'serré', 'desserré') : null; }],
  ['Feux de croisement', () => { const x = c(); return x ? oo(x.lo) : null; }],
  ['Pleins phares', () => { const x = c(); return x ? oo(x.hi) : null; }],
  ['Clignotants et warning', () => { const x = c(); if (!x || ![x.turnL, x.turnR, x.hazard].some(num)) return null; return x.hazard === 1 ? 'warning' : x.turnL === 1 ? 'gauche' : x.turnR === 1 ? 'droite' : 'éteints'; }],
  ['Ceinture', () => { const b = bt(); return num(b.belt) ? (b.belt ? 'non bouclée' : 'bouclée') : null; }],
  ['Portes', () => { const x = d(); if (!x || ![x.lf, x.rf, x.lb, x.rb].some(num)) return null; const o = [['lf', 'av. G'], ['rf', 'av. D'], ['lb', 'arr. G'], ['rb', 'arr. D']].filter(([k]) => x[k] === 1).map(([, n]) => n); return o.length ? 'ouverte : ' + o.join(', ') : 'fermées'; }],
  ['Coffre', () => { const b = bt(); return num(b.trunk) ? (b.trunk ? 'ouvert' : 'fermé') : null; }],
  ['Capot', () => { const x = d(); return x && num(x.bonnet) ? (x.bonnet ? 'ouvert' : 'fermé') : null; }],
  ['Vitres', () => { const x = c(); if (!x || ![x.wFL, x.wFR, x.wBL, x.wBR].some(num)) return null; return [x.wFL, x.wFR, x.wBL, x.wBR].some(v => v === 1) ? 'une vitre ouverte' : 'fermées'; }]
 ];
 const state = (i) => { const v = safe(() => SIG[i][1](), null); return v == null ? { ok: false, t: 'pas reçu' } : { ok: true, t: v }; };
 function block(p) {
  const rows = SIG.map(([n], i) => { const s = state(i); return `<div data-sig799="${i}" style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:11px 0;${i < SIG.length - 1 ? `border-bottom:1px solid ${p.light ? '#0000001a' : '#ffffff1a'}` : ''}"><div style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600"><i data-sig799-dot style="display:block;width:11px;height:11px;border-radius:50%;background:${s.ok ? '#34C759' : '#8E8E93'}"></i>${esc(n)}</div><div data-sig799-val style="font-size:14px;color:${s.ok ? p.txt : p.mut}">${esc(s.t)}</div></div>`; }).join('');
  const n = SIG.filter((x, i) => state(i).ok).length;
  return `<div data-sig799-block style="margin-bottom:18px"><div style="font-size:16px;font-weight:700;margin:4px 2px 2px">État de mes signaux</div><div data-sig799-sum style="font-size:13px;color:${p.mut};margin:0 2px 8px">${n} ${n > 1 ? 'signaux' : 'signal'} sur ${SIG.length} reçu${n > 1 ? 's' : ''} en ce moment. Vert : ta voiture l'envoie ; gris : rien n'arrive (voiture arrêtée, boîtier ou réglage du protocole).</div><div style="background:${p.card2};border-radius:14px;padding:0 16px">${rows}</div></div>`;
 }
 // Mise à jour en place, chaque seconde, quand la page est ouverte.
 setInterval(() => {
  const b = document.querySelector('#screen [data-sig799-block]'); if (!b) return;
  const p = safe(() => curP || palette(), { txt: '#fff', mut: '#999' }); let n = 0;
  b.querySelectorAll('[data-sig799]').forEach(r => { const s = state(Number(r.dataset.sig799)); if (s.ok) n++; const dot = r.querySelector('[data-sig799-dot]'), val = r.querySelector('[data-sig799-val]'); if (dot) dot.style.background = s.ok ? '#34C759' : '#8E8E93'; if (val && val.textContent !== s.t) { val.textContent = s.t; val.style.color = s.ok ? p.txt : p.mut; } });
  const sum = b.querySelector('[data-sig799-sum]'); if (sum) sum.textContent = `${n} ${n > 1 ? 'signaux' : 'signal'} sur ${SIG.length} reçu${n > 1 ? 's' : ''} en ce moment. Vert : ta voiture l'envoie ; gris : rien n'arrive (voiture arrêtée, boîtier ou réglage du protocole).`;
 }, 1000);
 const cat = SETCATS.find(x => x[0] === 'Véhicule'), i = cat ? cat[1].findIndex(s => s[0] === 'Données CAN') : -1;
 if (i >= 0) { const f0 = cat[1][i][1]; cat[1][i] = [cat[1][i][0], p => block(p) + safe(() => f0(p), '')]; }
 window.Signaux799 = { SIG, state, block };
})();
