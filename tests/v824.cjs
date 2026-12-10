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
 // programme TV (compte Xtream : guide court, titres en base64)
 run(`window.getJSON=async function(u){const q=new URL(u).searchParams,a=q.get('action');const n=Math.floor(Date.now()/1000);
  if(a==='get_short_epg')return {epg_listings:[{title:btoa(unescape(encodeURIComponent('Journal de 20 h'))),description:btoa('Info'),start_timestamp:String(n-600),stop_timestamp:String(n+1800)},{title:btoa(unescape(encodeURIComponent('Météo'))),description:'',start_timestamp:String(n+1800),stop_timestamp:String(n+2400)}]};
  return {get_live_categories:[{category_id:1,category_name:'France'}],get_live_streams:[{stream_id:1,name:'TF1',category_id:1},{stream_id:2,name:'M6',category_id:1}]}[a]||[];};`);
 run("store.set('tvLists822',[{id:'l1',name:'X',type:'xtream',srv:'http://exemple.com:8080',user:'moi',pass:'pw'}]);store.set('tvActive822','l1');act('tab:tv');");
 await run("Tv822.load('live')"); run("act('tv822:sec:live')");
 assert.equal(run("Tv822.epgMode()"),'short');
 await run("Tv822.epgFetch(Tv822.D.items.live[0])");
 assert.equal(run("Tv822.EP['live:1'].L[1].t"),'Météo','titre base64 décodé (accents)');
 run("render()"); const h=run("document.getElementById('screen').innerHTML");
 assert.ok(h.includes('Journal de 20 h') && h.includes('Ensuite'),'programme sous la chaîne');
 assert.equal(run("Tv822.b64('Pas en base64 !')"),'Pas en base64 !');
 // M3U avec lien get.php : guide XMLTV du même serveur
 run("store.set('tvLists822',[{id:'l2',name:'Y',type:'m3u',m3u:'http://s.com:80/get.php?username=a&password=b&type=m3u_plus'}]);store.set('tvActive822','l2');render();");
 assert.equal(run("Tv822.epgMode()"),'xml');
 // petite fenêtre : position libre gardée
 run("Iptv820.pipSet(0.5,0.25)"); assert.equal(run("JSON.stringify([Iptv820.pipConf().x,Iptv820.pipConf().y])"),'[0.5,0.25]');
 run("Iptv820.pipSet(3,-1)"); assert.equal(run("JSON.stringify([Iptv820.pipConf().x,Iptv820.pipConf().y])"),'[1,0]','bornée à l’écran');
 run("act('tv820:corner')"); assert.equal(run("Iptv820.pipConf().x"),undefined,'⇲ renvoie dans un coin');
 ok('tv824');
 console.log('v824 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
