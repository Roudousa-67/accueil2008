'use strict';
// 8.09 : ménage des doublons (planche de tri) sans perdre de fonction.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 run("store.set('onboard760',1);tab='home';render();");
 // 8.10 : raccourcis du bas d'origine gardés (Radio, Réglages, Musique remis)
 const ar=JSON.parse(run("JSON.stringify(store.get('arApps_0',null)||['d:radio','d:settings','d:music','d:carplay','d:car'])"));
 assert(['d:radio','d:settings','d:music'].every(k=>ar.includes(k)),ar.join());
 // 2. plus de page des applis sur l'accueil
 run("store.set('onePage_'+profIdx(),false)");assert.equal(run("(()=>{window.noAppsPage809=false;const a=homePageCount();window.noAppsPage809=true;return a-homePageCount();})()"),1,'une page de moins');
 // 3 et 4. accueil d'origine rangé
 const types=JSON.parse(run("JSON.stringify(fCfg().pages.map(pg=>pg.map(i=>i.b[0])))"));
 assert(!types[0].includes('speedonly')&&!types[0].includes('weather'),'page 1 : '+types[0]);
 assert(!types.flat().includes('clock'),'horloge partie');
 const W=(b,x,y,w,h)=>({id:b,t:'w',b:[b],x,y,w,h});
 const d1=JSON.parse(run("JSON.stringify(Menage809.tidyPage("+JSON.stringify([W('gpsbox',0,0,6,6),W('music',6,0,2,6),W('roadcar',8,0,4,2),W('speedonly',8,2,2,2),W('weather',10,2,2,2),W('address',8,4,4,1),W('fuel',8,5,4,1)])+"))"));
 assert.deepEqual(d1.map(i=>i.b[0]+'@'+i.x+','+i.y+','+i.w+','+i.h),['gpsbox@0,0,6,6','music@6,2,6,2','roadcar@6,0,6,2','address@6,4,6,1','fuel@6,5,6,1']);
 const d2=JSON.parse(run("JSON.stringify(Menage809.tidyPage("+JSON.stringify([W('carfull',0,0,6,4),W('track',0,4,3,2),W('clock',3,4,3,2),W('computer',6,0,6,2)])+"))"));
 assert.deepEqual(d2.map(i=>i.b[0]+'@'+i.w),['carfull@6','track@6','computer@6']);
 const tp=JSON.parse(run("JSON.stringify(Menage809.tidyPage([{t:'w',b:['roadcar'],x:0,y:0,w:4,h:2},{t:'w',b:['speedonly'],x:4,y:0,w:2,h:2},{t:'w',b:['map'],x:0,y:2,w:6,h:4}]))"));
 assert.deepEqual(tp.map(i=>i.b[0]),['roadcar','map'],'accueil modifié : seule la tuile en double part');
 // 5 à 8. Trajets
 const subs=JSON.parse(run("JSON.stringify(tripSubs.map(x=>x[0]+'='+x[1]))"));
 assert(!subs.some(s=>s.startsWith('tickets=')),'Tickets plus en onglet');
 assert(subs.includes('bilan=Budget')&&subs.includes('mois=Mois'),subs.join());
 assert(!run("JSON.stringify(svcSubs)").includes('bilan'),'plus de Bilan dans Entretien');
 run("tab='trips';tripSub='hist';render();");
 assert(!run("document.querySelector('#screen').innerHTML").includes('j733-kpis'),'chiffres seulement dans Stats');
 assert(!run("document.querySelector('#screen').innerHTML").includes('transfer738:gpx'),'GPX par la page d’envoi');
 run("tripSub='stats';render();");assert(run("document.querySelector('#screen').innerHTML").includes('j733-kpis'),'Stats garde les chiffres');
 run("act('tsub:pleins')");const pl=run("document.querySelector('#screen').innerHTML");
 assert(pl.includes('data-act="tsub:tickets"'),'bouton Tickets dans Pleins');
 assert.equal((pl.match(/>Réglages</g)||[]).length,1,'un seul Réglages');
 run("act('tsub:tickets')");assert(run("document.querySelector('#screen').innerHTML").includes('transfer738:ticket'),'Tickets marche toujours');
 run("tab='service';svcSub='bilan';render();");assert.equal(run("tab+':'+tripSub"),'trips:mois','bilan du mois → Trajets › Mois');
 // 9 et 10. Jeux
 run("tab='games';act('gsub:home');");const g=run("document.querySelector('#screen').innerHTML");
 assert(!g.includes('gsub:eco'),'éco-conduite hors des jeux');assert(!g.includes('>Memory</button>'),'pas de rangée en double');
 run("act('gsub:memory')");assert(run("document.querySelector('#screen').innerHTML").includes('Tous les jeux'),'retour aux jeux');
 // 11 à 16. Réglages
 const pages=run("SETCATS.map(c=>c[1].map(s=>s[0]).join('|')).join('|')");
 for(const n of ['Panneaux dans','Importer thème','Rechercher l','Nouveautés à tester'])assert(!pages.includes(n),n);
 assert(pages.includes('Moteur')||run("JSON.stringify(svcSubs)").includes('moteur'),'Moteur reste');
 assert(!run("JSON.stringify(CARAPPS)").includes('usine'),'test usine retiré');
 assert.equal(run("SETCATS.find(c=>c[0]==='Système')[1].find(s=>s[0]==='Aide et visites guidées')[1](palette()).includes('sec753:on')"),true,'Tout remettre dans l’aide');
 const pan=run("SETCATS.find(c=>c[0]==='GPS et navigation')[1].find(s=>/Panneaux d/.test(s[0]))[1](palette())");
 assert(pan.includes('v741:station:')&&pan.includes('v741:dist:')&&pan.includes('Panneaux de sortie'),'tous les panneaux sur une page');
 const tr=run("SETCATS.find(c=>c[0]==='Carburant et tickets')[1].find(s=>/Transfert/.test(s[0]))[1](palette())");
 assert(tr.includes('Thème et contacts'),'thème et contacts dans la page d’envoi');
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('v809 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
