'use strict';
// 8.18 : onglet Applis, Mes stats, factures et fiche, plein soleil, compteur 4G, rapport, animations, unités.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 assert.ok(run("!!window.Applis818&&!!window.Stats818&&!!window.Divers818"),'modules chargés');
 assert.ok(run("TABS.some(x=>x[0]==='outils')"),'onglet Applis');
 run("act('tab:outils');");
 assert.ok(run("document.body.innerHTML.includes('Papiers de la voiture')"),'page Applis');
 for(const s of ['papiers','radio','livres','depart','wifi','autour']){run(`act('asub818:${s}');`);assert.equal(t.errors.length,0,s+' : '+t.errors.join('\n'));}
 // Papiers : ajout, échéance proche → cloche
 run("act('asub818:papiers');act('ap818:new');");
 run("document.getElementById('pl818').value='Assurance MAAF';document.getElementById('pd818').value=new Date(Date.now()+5*864e5).toISOString().slice(0,10);act('ap818:save');");
 assert.equal(run("Applis818.papers().length"),1);
 assert.ok(run("brfRows().some(x=>/Assurance MAAF/.test(x.t))"),'rappel dans la cloche');
 // Wi-Fi : QR
 run("act('asub818:wifi');document.getElementById('ws818').value='GT2008';document.getElementById('wp818').value='motdepasse';act('wf818:save');");
 assert.ok(run("!!document.querySelector('#screen svg rect, #screen svg path')"),'QR Wi-Fi');
 // Mes stats
 run("act('tab:trips');act('tsub:stats818');");
 assert.ok(run("document.body.innerHTML.includes('Meilleurs temps')&&document.body.innerHTML.includes('Quand tu roules')"),'Mes stats');
 assert.ok(run("Stats818.exportCsv('trajets').split('\\r\\n')[0].startsWith('\\ufeffDate;')"),'CSV');
 assert.equal(run("Stats818.grid(Journeys733.rows()).length"),7);
 // Fiche d'un trajet : boutons Revoir / Souvenir
 run("tripSub='hist';Journeys733.state.view='history';render();");
 const first=run("(document.querySelector('[data-act^=\"tj817:pick:\"]')||{}).dataset?.act||''");
 if(first){run(`act('${first}');`);assert.ok(run("!!document.querySelector('[data-act^=\"st818:replay:\"]')"),'bouton Revoir');}
 // Entretien : factures et fiche
 run("tab='service';svcSub='dossier818';render();");
 assert.ok(run("document.body.innerHTML.includes('Fiche technique')"),'fiche');
 run("document.querySelector('[data-fiche818=\"huile\"]').value='0W-20';act('ds818:ok:huile');");
 assert.equal(run("store.get('fiche818',{}).huile.v"),'0W-20');
 assert.equal(run("store.get('fiche818',{}).huile.ok"),true);
 // Plein soleil
 run("Divers818.sun();");
 assert.ok(run("document.documentElement.classList.contains('sun818')&&palette().card==='#141414'||palette().card==='#ffffff'"),'plein soleil');
 run("Divers818.sun();");
 assert.equal(run("document.documentElement.classList.contains('sun818')"),false);
 // Unité de consommation
 run("store.set('unite818','kml');act('tsub:stats818');const d=document.createElement('div');d.textContent='Conso 6,5 L/100 km';document.querySelector('#screen [data-page818]')?.appendChild(d);Divers818.unitNow();");
 assert.ok(run("document.getElementById('screen').textContent.includes('15,4 km/L')"),'km/L');
 run("store.set('unite818','l100');");
 // Rapport et compteur
 assert.ok(run("Divers818.monthReport(2026,10).startsWith('Bilan de novembre 2026')"),'rapport');
 run("Divers818.addData(5e6,'Radio');");
 assert.ok(run("Divers818.dataStats().today>=5e6"),'compteur');
 // Raccourci Plein soleil et page Applis dans la recherche
 assert.ok(run("Raccourcis811.results('plein soleil').length>0"),'recherche');
 // Coupures
 run("Try750.set('stats818','off');act('tsub:stats818');");
 assert.equal(run("document.body.innerHTML.includes('Meilleurs temps')"),false,'coupé');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v818 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
