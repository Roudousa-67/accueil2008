'use strict';
// 8.30 : 5 onglets et mini-applis, stations avec carte en roulant, télé personnalisable, plein écran et petit écran.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','cts829.js','tram829.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js','nav830.js','dashcam833.js'); // 8.33 : Dashcam déclarée dans dashcam833.js, Loisirs = Télé/Radios/Jeux/Dashcam
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 const scr=()=>run("document.getElementById('screen').innerHTML");
 ok('chargement');
 // --- 5 onglets
 assert.equal(run("TABS.map(t=>t[0]).join(',')"),'home,route,car,fun,tools','onglets');
 run("act('tab:route')"); ok('Route'); let o=scr();
 assert.ok(o.includes('nav830:open:stations') && o.includes('nav830:open:tram'),'tuiles Route');
 // --- chaque mini-appli s'ouvre avec sa barre, onglet du haut juste
 for(const g of ['route','car','fun','tools']){
  const L=JSON.parse(run(`JSON.stringify(Nav830.appsOf('${g}').map(a=>a[0]))`)); assert.ok(L.length>=4,g+' : '+L);
  for(const k of L){ run(`act('tab:${g}');act('nav830:open:${k}')`); ok(k);
   assert.equal(run("(Nav830.current()||[])[0]"),k,'mini-appli '+k); assert.equal(run("Nav830.groupOf()"),g,'onglet de '+k);
   assert.ok(scr().includes('data-nav830="'+k+'"'),'barre '+k); }
 }
 assert.ok(!run("Nav830.appsOf('tools').some(a=>a[0]==='x_tv')"),'pas de télé en double');
 // retour : touche retour = tuiles de l'onglet, retoucher l'onglet = tuiles
 run("act('tab:car');act('nav830:open:trajets');onBackKey()"); assert.equal(run("tab"),'car','retour aux tuiles');
 run("act('nav830:open:entretien');act('nav830:grp:car')"); assert.equal(run("tab"),'car');
 run("act('tab:outils')"); assert.equal(run("tab"),'tools','ancien raccourci Applis');
 // sous-onglets de Trajets sans Pleins/Stations/Voyages
 const ts=JSON.parse(run("JSON.stringify(Nav830.subsOf(Nav830.all().find(a=>a[0]==='trajets')).map(s=>s[1]))"));
 assert.ok(ts.length>=3 && !ts.some(a=>/pleins|stations|voyages/.test(a)),'sous-onglets Trajets '+ts);
 // --- stations : carte même en roulant
 run("onLoc(48.5839,7.7455,60,8,40);act('tab:route');act('nav830:open:stations')"); ok('stations');
 o=scr(); if(o.includes('data-top816')) assert.ok(o.includes('stationMap733'),'carte affichée en roulant');
 assert.ok(!/Filtres, carte et liste complète/.test(o),'plus de carte cachée');
 // --- télé
 run(`window.getJSON=async function(u){const q=new URL(u).searchParams,a=q.get('action');if(!a)return {user_info:{auth:1}};
  return {get_live_categories:[{category_id:1,category_name:'France'},{category_id:2,category_name:'Sport'}],get_live_streams:[{stream_id:1,name:'TF1',category_id:1},{stream_id:2,name:'beIN 1',category_id:2},{stream_id:3,name:'M6',category_id:1},{stream_id:4,name:'France 2',category_id:1}]}[a]||[];};
  window.fetch=async()=>{throw new Error('x');};store.set('tvLists822',[{id:'l1',name:'T',type:'xtream',srv:'http://x.test',user:'u',pass:'pw'}]);act('tab:fun');act('nav830:open:tv');`);
 await run("Tv822.load('live')"); run("act('tv822:sec:gear')"); ok('personnaliser');
 o=scr(); assert.ok(o.includes('Paramètres de la Télé') && o.includes('Masquer / ranger') && o.includes('data-tv853-settings'),'page Paramètres de la Télé ludique (8.53)'); run("act('tv822:sec:hidden');"); o=scr(); assert.ok(o.includes('tv822:pi:top:') && o.includes('tv822:prm:'),'ordre et retrait dans Pays : masquer / ranger');
 run("act('tv822:pcat:1');act('tv822:pi:top:2')"); assert.equal(run("Tv822.P().cord.live['1'][0]"),'live:4','France 2 en haut');
 run("Tv822.V.cat='1';"); assert.equal(run("Tv822.itemsOf('live')[0].name"),'France 2','ordre appliqué à la liste');
 run("Tv822.V.cat='';"); assert.equal(run("Tv822.itemsOf('live').map(x=>x.name).join(',')"),'France 2,TF1,M6,beIN 1','tout : catégories puis ordre perso');
 run("act('tv822:pc:live:0:d')"); assert.equal(run("Tv822.catsOf('live')[0].id"),'2','catégorie descendue');
 run("act('tv822:prm:0')"); assert.ok(run("Tv822.P().hideCh.includes('live:4')"),'chaîne retirée'); assert.equal(run("Tv822.itemsOf('live').length"),3);
 run("act('tv822:unhide:live%3A4');act('tv822:preset')"); assert.equal(run("Tv822.itemsOf('live').length"),4,'remise');
 // plein écran et petit écran
 run("act('tv822:sec:live');act('tv822:open:live:0')"); await new Promise(r=>setTimeout(r,30)); run("render()");
 assert.ok(scr().includes('data-act="tv822:full"'),'toucher l’image = plein écran');
 run("act('tv822:full')"); o=scr(); assert.ok(o.includes('tv822:fullx') && o.includes('tv822:ctl'),'plein écran'); assert.equal((o.match(/id="tvslot820"/g)||[]).length,1);
 run("onBackKey()"); assert.equal(run("Tv822.V.full"),false,'retour quitte le plein écran');
 run("act('tv822:full');act('tv820:pip')"); assert.equal(run("tab"),'home','petit écran sur l’accueil'); assert.equal(run("Tv822.V.full"),false);
 assert.equal(run("document.getElementById('pip821')&&document.getElementById('pip821').getAttribute('data-noswipe')"),'1','petit écran ne fait pas changer de page');
 run("act('tv822:pipfull')"); assert.equal(run("tab"),'tv'); assert.equal(run("Tv822.V.full"),true,'toucher le petit écran = plein écran');
 ok('fin');
 console.log('v830 ok'); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
