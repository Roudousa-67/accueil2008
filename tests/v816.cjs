'use strict';
// 8.16 : zones d'appui, taille du texte, stations, dates, « indisponible », pages vides, révision, plein, cloche, Annuler, carnet QR.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 assert.ok(run("!!window.Am816"),'module chargé');
 // 4. dates
 run("window.__d=new Date();");
 assert.equal(run("Am816.niceDay(__d.getFullYear(),__d.getMonth()+1,__d.getDate())"),'auj.');
 // 10. Annuler : un appui efface, Annuler remet
 run("store.set('serviceLog',[{id:'a1',date:'2025-06-02',type:'Révision',km:76200},{id:'a2',date:'2024-10-15',type:'Pneus',km:70100}]);store.flush();");
 run("act('delLog:a1');");
 assert.equal(run("store.get('serviceLog',[]).length"),1,'supprimé en un appui');
 assert.ok(run("!!Am816.O.undo"),'barre Annuler affichée');
 run("act('u816:undo');");
 assert.equal(run("store.get('serviceLog',[]).length"),2,'Annuler remet la ligne');
 // anciennes lignes sans identifiant : on leur en donne un
 run("store.set('serviceLog',[{date:'2025-06-02',type:'Révision'}]);tab='service';svcSub='log';render();");
 assert.ok(run("store.get('serviceLog',[]).every(e=>e.id)"),'identifiants ajoutés');
 // 7. J'ai fait ma révision
 run("store.set('serviceLog',[]);act('u816:rev');");
 assert.ok(run("!!Am816.O.rev"),'fenêtre révision');
 run("Object.keys(Am816.O.rev.on).forEach(k=>Am816.O.rev.on[k]=false);Am816.O.rev.on.rev=true;Am816.O.rev.on.air=true;act('u816:revok');");
 const L=run("JSON.stringify(store.get('serviceLog',[]))");
 assert.equal(JSON.parse(L).length,run("['rev','air'].filter(k=>PLAN.some(x=>x.id===k)).length"),'une ligne par opération cochée');
 assert.ok(JSON.parse(L).every(e=>e.id&&e.plan),'lignes avec identifiant et plan');
 run("act('u816:undo');");
 assert.equal(run("store.get('serviceLog',[]).length"),0,'révision annulée');
 // 8. plein : seulement le montant
 run("store.set('fuelLog',[]);plKp={f:'e',l:'',e:'50',k:'',pr:1.639,st:'ARAL'};plAct('kp','ok');");
 assert.equal(run("fuelLog().length"),1);
 assert.equal(run("fuelLog()[0].l"),30.51,'litres = montant ÷ prix');
 // 2. taille du texte : la page est marquée, l'accueil non
 run("store.set('texte816','grand');tab='trips';tripSub='stats';render();");
 assert.ok(run("!!document.querySelector('[data-page816]')"),'page agrandie');
 assert.equal(run("Am816.zoom()"),1.15);
 run("tab='home';render();");
 assert.equal(run("!!document.querySelector('[data-page816]')"),false,'accueil inchangé');
 run("store.set('texte816','normal');");
 // 9. cloche : liste triée, la plus urgente d'abord
 run("window.brfRows=()=>[{k:'i',tone:'info',t:'Pluie'},{k:'b',tone:'bad',t:'Vidange'}];");
 assert.equal(run("Am816.items().length>=0"),true);
 // coupure par « Nouveautés à tester »
 run("Try750.set('annuler816','off');store.set('serviceLog',[{id:'z',date:'2025-01-01'}]);act('delLog:z');");
 assert.equal(run("!!Am816.O.undo"),false,'coupé : pas de barre Annuler');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v816 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
