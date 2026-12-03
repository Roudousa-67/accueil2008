'use strict';
// 8.04 : réglages rangés en rubriques claires, liste des pages, grosse page du widget route coupée, recherche par réglage.
const assert=require('node:assert/strict');
const {make}=require('./regression.cjs');
const extra=eval(require('fs').readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);tab='settings';render();");
 const labels=run("JSON.stringify(Settings796.groups().groups.flat().map(r=>r.label))");
 for(const l of ['Écran d’accueil','Widget route','GPS et Waze','Vitesse et zones de danger','Ma voiture','Aide et dépannage'])assert(labels.includes(l),'rubrique '+l);
 // Les morceaux de « Vue voiture et route » reprennent chaque réglage une seule fois.
 const split=run(`(()=>{const f=SETCATS.findIndex(c=>c[0]==='Widgets'),si=SETCATS[f][1].findIndex(s=>s[0]==='Vue voiture et route'),P=palette();
  const n=k=>{const t=document.createElement('template');t.innerHTML=Settings796.partBody(P,k);return t.content.querySelectorAll('[data-setting-row]').length;};
  const t0=document.createElement('template');t0.innerHTML=SETCATS[f][1][si][1](P);const all=t0.content.querySelectorAll('[data-setting-row]').length;const parts=Settings796.SPLIT['Widgets|Vue voiture et route'].map(([x])=>n({ci:f,si,part:x}));return JSON.stringify({all,parts});})()`);
 const sp=JSON.parse(split);assert.equal(sp.parts.reduce((a,b)=>a+b,0),sp.all,'aucun réglage perdu ni en double : '+split);
 assert(sp.parts.filter(x=>x>0).length>=3,'page coupée en plusieurs morceaux : '+split);
 // Rubrique → liste → page → retour
 const id=run("Settings796.groups().groups.flat().find(r=>r.label==='Écran d’accueil').id");
 run(`act('set804:cat:${id}')`);
 assert(run("document.querySelectorAll('#screen [data-list804] button').length")>=3,'liste des pages');
 run("act(document.querySelectorAll('#screen [data-list804] button')[1].dataset.act)");
 assert(!run("!!document.querySelector('#screen [data-list804]')"),'page ouverte');
 assert(run("document.querySelector('#screen [data-act=\"set804:back\"]').textContent").includes('Écran d’accueil'),'bouton ‹ Écran d’accueil');
 run("act('set804:back')");assert(run("!!document.querySelector('#screen [data-list804]')"),'retour à la liste');
 // Lien d'ailleurs : la page elle-même
 run("openSet('GPS et navigation','Zones de danger');render();");
 assert(!run("!!document.querySelector('#screen [data-list804]')"),'openSet ouvre la page');
 assert(run("document.querySelector('[data-settings-scroll=\"body\"]').textContent").includes('Son en sortie de zone'),'bonne page');
 // Recherche : réglages un par un, puis ouverture sur le réglage
 run("Settings720.query='sortie de zone';render();");
 const hit=run("[...document.querySelectorAll('#screen [data-act^=\"set804:hit\"]')].map(b=>b.textContent).join('|')");
 assert(hit.includes('Son en sortie de zone'),'réglage trouvé : '+hit);
 run("act([...document.querySelectorAll('#screen [data-act^=\"set804:hit\"]')].find(b=>b.textContent.includes('Son en sortie de zone')).dataset.act)");
 assert.equal(run("Settings720.query"),'','recherche vidée');
 t.timers.filter(x=>x.ms===60).forEach(x=>x.fn());
 assert(run("(document.querySelector('#screen [data-flash804]')||{}).textContent||''").includes('Son en sortie de zone'),'le réglage trouvé clignote');
 run("Settings720.query='zzzzqq';render();");
 assert(run("document.querySelector('[data-settings-scroll=\"body\"]').textContent").includes('Rien trouvé'),'aucun résultat expliqué');
 run("act('search720:clear')");
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('Tests 8.04 réussis.');
})().catch(e=>{console.error(e);process.exit(1);});
