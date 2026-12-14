'use strict';
// 8.22 : onglet TV (listes Xtream/M3U, direct, films, séries, favoris, rangement).
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','lignes821.js','tv822.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 run(`window.__api=[];window.getJSON=async function(u){__api.push(u);const q=new URL(u).searchParams,a=q.get('action');
  if(q.get('password')!=='pw')return {user_info:{auth:0}};
  if(!a)return {user_info:{auth:1,status:'Active',exp_date:'1900000000',max_connections:'1',active_cons:'0'}};
  return {get_live_categories:[{category_id:1,category_name:'France'},{category_id:2,category_name:'Sport'}],get_live_streams:[{stream_id:1,name:'TF1',category_id:1},{stream_id:2,name:'beIN 1',category_id:2},{stream_id:3,name:'M6',category_id:1}],
   get_vod_categories:[{category_id:10,category_name:'Action'}],get_vod_streams:[{stream_id:100,name:'Film A',category_id:10,container_extension:'mkv'}],
   get_series_categories:[{category_id:20,category_name:'Séries'}],get_series:[{series_id:300,name:'Route 67',category_id:20}],
   get_series_info:{episodes:{'1':[{id:'3001',episode_num:2,title:'E2',container_extension:'mp4'},{id:'3000',episode_num:1,title:'E1',container_extension:'mp4'}]}}}[a]||[];};
  window.fetch=async()=>{throw new Error('pas de fetch');};`);
 run("act('tab:tv');");
 assert.ok(run("document.getElementById('screen').innerHTML.includes('Ajoute ta liste IPTV')"),'accueil guidé au premier lancement');
 // lien complet collé dans l'adresse du serveur
 assert.equal(run("JSON.stringify(Tv822.parseLink('http://exemple.com:8080/get.php?username=moi&password=pw&type=m3u_plus'))"),'{"srv":"http://exemple.com:8080","user":"moi","pass":"pw"}');
 run("document.getElementById('tvs822').value='http://exemple.com:8080/get.php?username=moi&password=pw&type=m3u_plus';act('tv822:fsave');");
 assert.equal(run("Tv822.curList().user"),'moi','identifiant tiré du lien'); assert.equal(run("Tv822.curList().srv"),'http://exemple.com:8080');
 // accueil TV : grandes tuiles
 assert.equal(run("Tv822.V.sec"),'live','ouverture directe sur le Direct'); await run("Tv822.load('live')"); run("render()");
 const h=run("document.getElementById('screen').innerHTML");
 assert.ok(h.includes('Direct') && h.includes('Favoris') && h.includes('Films') && h.includes('Séries') && h.includes('Rechercher'),'grands boutons du Direct');
 // mode Organiser : bandeau et boutons écrits
 run("act('tv822:sec:live');act('tv822:edit0');"); const o=run("document.getElementById('screen').innerHTML");
 assert.ok(o.includes('Mode Organiser') && o.includes('✕ Masquer') && o.includes('>Masquer<'),'mode Organiser lisible');
 run("act('tv822:sec:home');"); assert.equal(run("Tv822.V.edit"),false,'Organiser se ferme en quittant');
 // Reprendre
 run("const p=Tv822.P();p.res['vod:100']={t:600,d:5400,at:1,n:'Film A',it:{k:'vod:100',t:'vod',id:'100',name:'Film A',ext:'mkv'}};store.set('tvPrefs822_'+Tv822.curList().id,p);render();");
 assert.ok(run("document.getElementById('screen').innerHTML.includes('Reprendre')"),'ligne Reprendre');
 ok('tv823');
 console.log('v823 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
