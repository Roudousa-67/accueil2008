'use strict';
// 8.25 : radio dans le lecteur de l’accueil (touches multimédia), clavier de l’appli et QR pour la liste IPTV.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js');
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
 // ---- radio dans le lecteur de l'accueil ----
 run("HTMLMediaElement.prototype.play=function(){this.__p=true;Object.defineProperty(this,'paused',{configurable:true,get(){return !this.__p}});return Promise.resolve();};HTMLMediaElement.prototype.pause=function(){this.__p=false;};HTMLMediaElement.prototype.load=function(){};");
 run("store.set('radioFav818',[{name:'FIP',url:'https://a/fip.mp3'},{name:'Mouv',url:'https://a/mouv.mp3'},{name:'Inter',url:'https://a/inter.mp3'}]);tab='home';render();Applis818.play('radio',Applis818.favs()[0],'https://a/fip.mp3');Radio825.show();");
 assert.equal(run("media.title"),'FIP','radio dans la carte Musique'); assert.equal(run("media.pkg"),'fr.gtline.accueil2008');
 assert.ok(run("document.getElementById('screen').innerHTML.includes('FIP')"),'nom affiché');
 run("act('mNext')"); assert.equal(run("Applis818.AU.item.name"),'Mouv','⏭ radio suivante');
 run("act('mPrev')"); assert.equal(run("Applis818.AU.item.name"),'FIP','⏮ radio précédente');
 run("document.dispatchEvent(new KeyboardEvent('keydown',{key:'MediaTrackNext',bubbles:true}))"); assert.equal(run("Applis818.AU.item.name"),'Mouv','touche multimédia suivante');
 run("act('mPlay');Radio825.show();"); assert.equal(run("media.playing"),false,'⏯ pause');
 run("act('mPlay');Radio825.show();"); assert.equal(run("media.playing"),true,'⏯ lecture');
 run("onMedia(null,true)"); assert.equal(run("media && media.title"),'Mouv','Android sans musique : la radio reste');
 t.advance(6000); run("onMedia({title:'Chanson',artist:'X',app:'Spotify',pkg:'com.spotify',playing:true,pos:0,dur:1000},true)");
 assert.equal(run("Applis818.AU.item"),null,'une autre appli joue : la radio s’arrête'); assert.equal(run("media.title"),'Chanson');
 // ---- clavier de l'appli ----
 run("store.set('tvLists822',[]);act('tab:tv');");
 const f=run("document.getElementById('tvs822').getAttribute('inputmode')"); assert.equal(f,'none','pas de clavier Android');
 assert.ok(run("!!document.getElementById('kbtools825')"),'boutons téléphone et clavier');
 run("TvKb825.open('tvs822');const el=document.getElementById('tvs822');el.focus();el.setSelectionRange(0,0);TvKb825.insert('http://');TvKb825.insert('ex');TvKb825.insert('.');TvKb825.insert('com');TvKb825.insert(':8080');TvKb825.insert('/');TvKb825.insert('\\b');");
 assert.equal(run("document.getElementById('tvs822').value"),'http://ex.com:8080','touches / . : http://');
 assert.ok(run("document.getElementById('kb825').style.display!=='none' && document.getElementById('kb825').innerHTML.includes('https://')"),'clavier affiché');
 // ---- QR : déchiffrement de ce qu'envoie le téléphone ----
 Object.defineProperty(t.w,'crypto',{value:require('crypto').webcrypto,configurable:true}); t.w.TextDecoder=TextDecoder; t.w.TextEncoder=TextEncoder;
 await run("TvKb825.qrStart()");
 const url=run("TvKb825.qrUrl()"); assert.ok(/iptv\.html#t=a08tv-[0-9a-f]{24}&k=/.test(url),'lien du QR');
 const k=new URL(url).hash.match(/k=([^&]+)/)[1], wc=require('crypto').webcrypto;
 const key=await wc.subtle.importKey('raw',Buffer.from(k.replace(/-/g,'+').replace(/_/g,'/'),'base64'),'AES-GCM',false,['encrypt']), iv=wc.getRandomValues(new Uint8Array(12));
 const ct=await wc.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({type:'xtream',srv:'monserveur.com:8080',user:'abdou',pass:'2008gt',name:'Tel'})));
 const msg=JSON.stringify({v:1,iv:Buffer.from(iv).toString('base64'),ct:Buffer.from(ct).toString('base64')});
 const d=await run(`TvKb825.decrypt(${JSON.stringify(msg)})`); assert.equal(d.user,'abdou','déchiffré');
 run(`TvKb825.fill(${JSON.stringify(JSON.stringify({type:'xtream',srv:'monserveur.com:8080',user:'abdou',pass:'2008gt',name:'Tel'}))}.length?{type:'xtream',srv:'monserveur.com:8080',user:'abdou',pass:'2008gt',name:'Tel'}:null)`);
 assert.equal(run("document.getElementById('tvs822').value"),'http://monserveur.com:8080','formulaire rempli');
 assert.equal(run("document.getElementById('tvu822').value"),'abdou');
 run("TvKb825.qrStop()");
 ok('v825');
 console.log('v825 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
