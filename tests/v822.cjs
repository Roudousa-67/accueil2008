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
 assert.ok(run("TABS.some(t=>t[0]==='tv')"),'onglet TV');
 run("act('tab:tv');"); ok('onglet');
 assert.ok(run("!!document.getElementById('tvs822')"),'formulaire au premier lancement');
 run("document.getElementById('tvn822').value='Test';document.getElementById('tvs822').value='exemple.com:8080';document.getElementById('tvu822').value='moi';document.getElementById('tvp822').value='pw';act('tv822:fsave');");
 assert.equal(run("Tv822.lists().length"),1); assert.equal(run("Tv822.curList().srv"),'http://exemple.com:8080','http ajouté');
 await run("Tv822.load('live')"); run("act('tv822:sec:live')");
 assert.equal(run("Tv822.D.items.live.length"),3);
 assert.ok(run("document.getElementById('screen').innerHTML.includes('beIN 1')"),'chaînes affichées');
 assert.equal(run("Tv822.urlOf(Tv822.D.items.live[0])"),'http://exemple.com:8080/live/moi/pw/1.m3u8');
 // rangement
 run("act('tv822:edit0');act('tv822:cdn:0');"); assert.equal(run("Tv822.catsOf('live')[0].id"),'2','catégorie descendue');
 run("act('tv822:chid:2');"); assert.equal(run("Tv822.itemsOf('live').length"),2,'catégorie cachée');
 run("act('tv822:chid:2');render();"); assert.equal(run("Tv822.itemsOf('live').length"),3,'catégorie remise');
 run("act('tv822:hide:live:0');"); assert.equal(run("Tv822.itemsOf('live').length"),2,'chaîne cachée');
 // favoris
 run("act('tv822:edit0');render();act('tv822:fav:live:0');act('tv822:fav:live:1');act('tv822:sec:fav');"); assert.equal(run("Tv822.P().fav.live.length"),2);
 const f0=run("Tv822.P().fav.live[0].name"); run("act('tv822:fdn:live:0');"); assert.equal(run("Tv822.P().fav.live[1].name"),f0,'favori rangé');
 // films et séries
 await run("Tv822.load('vod')"); assert.equal(run("Tv822.urlOf(Tv822.D.items.vod[0])"),'http://exemple.com:8080/movie/moi/pw/100.mkv');
 await run("Tv822.load('series')"); await run("Tv822.episodes(Tv822.D.items.series[0])");
 assert.equal(run("Tv822.D.ep['series:300'].seasons[1][0].n"),1,'épisodes triés');
 assert.equal(run("Tv822.urlOf(Tv822.D.items.series[0],Tv822.D.ep['series:300'].seasons[1][0])"),'http://exemple.com:8080/series/moi/pw/3000.mp4');
 // recherche, compte
 run("act('tv822:sec:search');document.getElementById('tvq822').value='route';act('tv822:find');"); assert.ok(run("document.getElementById('screen').innerHTML.includes('Route 67')"),'recherche');
 await run("Tv822.account({srv:'http://exemple.com:8080',user:'moi',pass:'faux'})"); assert.ok(/refusé/.test(run("Tv822.D.acctErr")),'mauvais mot de passe');
 // M3U
 const m3u='#EXTM3U\n#EXTINF:-1 group-title="FR",TF1\nhttp://s/live/1.ts\n#EXTINF:-1 group-title="Films",Film X\nhttp://s/movie/u/p/9.mp4\n#EXTINF:-1 group-title="Séries",Route 67 S01 E02\nhttp://s/series/u/p/5.mp4\n#EXTINF:-1 group-title="Séries",Route 67 S01 E01\nhttp://s/series/u/p/4.mp4\n';
 const r=run(`JSON.stringify((()=>{const x=Tv822.fromM3U(${JSON.stringify(m3u)});return [x.out.live.length,x.out.vod.length,x.out.series.length,x.ep['series:Route 67'].seasons[1].map(e=>e.n)];})())`);
 assert.equal(r,'[1,1,1,[1,2]]','M3U classé');
 // suppression
 const id=run("Tv822.curList().id"); run(`act('tv822:sec:lists');act('tv822:del:${id}');act('tv822:del:${id}');`); assert.equal(run("Tv822.lists().length"),0,'liste supprimée');
 // Applis › Télévision ouvre l'onglet
 run("act('tab:outils');act('asub818:tv');"); assert.equal(run("tab"),'tv');
 ok('tv822');
 console.log('v822 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
