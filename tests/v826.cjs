'use strict';
// 8.26 : carte des activités, joueurs connectés, écran des jeux piloté depuis le téléphone.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 // ---- Activités sur la carte ----
 assert.equal(run("JSON.stringify(Activites826.guess('manger une pizza'))"),JSON.stringify(['eat']),'manger → restaurants');
 assert.equal(run("JSON.stringify(Activites826.guess('nager'))"),JSON.stringify(['swim']),'nager → piscines et plages');
 assert.ok(run("Activites826.guess('visiter un château').includes('visit')"),'visiter');
 assert.equal(run("JSON.stringify(Activites826.guess('Leclerc'))"),JSON.stringify([]),'un nom → recherche par nom');
 assert.ok(/name"~"Leclerc",i/.test(run("Activites826.query([],'Leclerc',{lat:48.58,lon:7.75})")),'requête par nom');
 assert.equal(run("Activites826.typeOf({tourism:'museum'})[2]"),'Visiter');
 assert.equal(run("Activites826.typeOf({amenity:'parking',access:'private'})"),null,'parking privé exclu');
 run(`loc={lat:48.58,lon:7.75,spd:0,acc:5,ts:Date.now()};window.__q=[];window.getJSON=async u=>{u=decodeURIComponent(u);if(!u.includes('out center tags'))return {elements:[]};__q.push(u);return {elements:[
  {type:'node',lat:48.581,lon:7.751,tags:{amenity:'restaurant',name:'Chez Léa',cuisine:'pizza',opening_hours:'24/7'}},
  {type:'way',center:{lat:48.59,lon:7.76},tags:{amenity:'fast_food',name:'Snack'}},
  {type:'node',lat:48.6,lon:7.8,tags:{amenity:'restaurant'}}]};};
  act('tab:outils');act('asub818:activites');`);
 ok('page activités');
 assert.ok(run("!!document.getElementById('amap826') && !!document.getElementById('act826q')"),'carte et recherche');
 run("document.getElementById('act826q').value='manger';act('ac826:find')"); await wait(30);
 assert.ok(run("__q[0].includes('amenity=restaurant') && __q[0].includes('around:4000,48.5800,7.7500')"),'requête autour de moi');
 assert.equal(run("Activites826.S.res.length"),3); assert.equal(run("Activites826.S.res[0].name"),'Chez Léa','le plus proche, ouvert, en premier');
 assert.equal(run("Activites826.S.res[0].open"),true,'horaires lus');
 assert.ok(run("document.getElementById('screen').innerHTML.includes('Chez Léa') && document.getElementById('screen').innerHTML.includes('ac826:go:0')"),'liste avec Waze');
 run("act('ac826:sel:1')"); assert.equal(run("Activites826.S.sel"),1,'lieu choisi sur la carte');
 run("act('ac826:k:swim')"); await wait(30); assert.ok(run("__q[1].includes('leisure=bathing_place')"),'bouton Nager');
 run("act('asub818:autour')"); assert.ok(run("!!document.getElementById('nbmap826')"),'bouton carte dans Autour de moi');
 run("act('nb826:map')"); assert.equal(run("Applis818.S.sub"),'activites');
 ok('activités');
 // ---- Joueurs connectés et écran piloté par le téléphone ----
 run("window.__posts=[];window.CarPost805=o=>{__posts.push(JSON.parse(JSON.stringify(o)));return true;};window.__toasts=[];const _t=toast;toast=m=>{__toasts.push(m);};curSpeed=()=>({v:0,src:'t'});");
 run("Jeux800Phone.onMessage({name:'Léa',found:[],city:0},'Léa')");
 assert.ok(run("__toasts.some(x=>x.includes('Léa a rejoint les jeux'))"),'prénom affiché à la connexion');
 run("Jeux800Phone.onMessage({name:'Léa',found:[],city:0},'Léa')"); assert.equal(run("__toasts.filter(x=>x.includes('Léa')).length"),1,'pas deux fois');
 run("act('tab:games')"); assert.ok(run("document.getElementById('band826').textContent.includes('Léa')"),'bandeau Connectés');
 run("Jeux800Phone.onMessage({name:'Léa',open826:1},'Léa')");
 const sc=run("__posts.filter(p=>p.type==='screen826').pop()"); assert.ok(sc && sc.btns.length>0,'écran envoyé au téléphone');
 assert.ok(sc.btns.every(b=>!/^gq:|^gb:(open|full|menu)/.test(b[0])),'jamais effacer les scores ni toucher au cadre Waze');
 assert.ok(sc.btns.some(b=>b[0]==='gsub:plus820'),'bouton Plus de jeux');
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'gsub:plus820',tid:'a1'},'Léa')"); assert.equal(run("Jeux820.J.sub"),'plus820','le téléphone touche l’écran');
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'j820:go:culture',tid:'b1'},'Léa')"); assert.equal(run("Jeux820.J.g"),'culture');
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'j820:go:',tid:'b1'},'Léa')"); assert.equal(run("Jeux820.J.g"),'culture','même tid ignoré');
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'gq:clear',tid:'c1'},'Léa')"); run("Jeux800Phone.onMessage({name:'Léa',tap826:'gb:full',tid:'c2'},'Léa')"); ok('actions refusées sans erreur');
 // en roulant : jeu autorisé → ça joue ; jeu au doigt → en pause
 run("curSpeed=()=>({v:60,src:'t'});render();");
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'j820:quiz:pick:culture:0',tid:'d1'},'Léa')"); assert.equal(run("Jeux820.S.culture.pick"),0,'en roulant, culture générale se joue');
 run("Jeux800Phone.onMessage({name:'Léa',tap826:'j820:go:flags',tid:'d2'},'Léa')"); assert.equal(run("Jeux820.J.g"),'flags','changer de jeu reste possible');
 run("Jeux820.S.flags=null;Jeux800Phone.onMessage({name:'Léa',tap826:'j820:quiz:pick:flags:1',tid:'d3'},'Léa')");
 assert.ok(!run("Jeux820.S.flags && Jeux820.S.flags.pick===1"),'drapeaux (au doigt) : en pause en roulant');
 assert.ok(run("__posts.filter(p=>p.type==='screen826').pop().paused===1"),'le téléphone sait que c’est en pause');
 run("tab='home';render();Jeux800Phone.onMessage({name:'Sam',show826:1},'Sam')"); assert.equal(run("tab"),'games','afficher les jeux depuis le téléphone');
 ok('v826');
 console.log('v826 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
