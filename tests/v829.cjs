'use strict';
// 8.29 : tram et bus de Strasbourg avec les horaires officiels CTS (hors ligne), Applis sans la rangée de boutons, TV en liste de chaînes + grand écran.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','cts829.js','tram829.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 // --- Tram / bus CTS ---
 assert.ok(run("Tram829.inZone(48.5835,7.7480)"),'Strasbourg dans la zone'); assert.ok(!run("Tram829.inZone(45.76,4.84)"),'Lyon hors zone');
 await run("Tram829.ensure()");
 const nl=run("Tram829.lines().length"); assert.ok(nl>=40,'lignes CTS ('+nl+')');
 assert.ok(run("Tram829.lines().some(l=>l.ref==='A')"),'tram A');
 const hf=run("Tram829.nearest(48.5842,7.7448,3).map(x=>x.n).join('|')"); assert.ok(/Homme de Fer/i.test(hf),'arrêts proches : '+hf);
 const b=JSON.parse(run("(()=>{const D=Tram829.data(),s=D.stops.findIndex(x=>D.names[x[2]]==='Homme de Fer');return JSON.stringify(Tram829.board(s,new Date(2026,11,14,8,0)));})()"));
 assert.ok(b.length>=4,'départs à Homme de Fer un lundi à 8 h ('+b.length+')'); assert.ok(b.every(r=>r.next.length>=1));
 // l'écran tram n'appelle plus Overpass à Strasbourg
 run(`loc={lat:48.5835,lon:7.7355,spd:0,ts:Date.now()};window.__ov=0;const g0=window.getJSON;window.getJSON=async(u,to)=>{if(/overpass/.test(u)){__ov++;throw new Error('non');}return g0(u,to);};act('tab:outils');act('asub818:lignes');`);
 await run("Lignes821.load()"); run("render()"); ok("écran tram");
 const scr=run("document.getElementById('screen').innerHTML");if(process.env.DBG)console.log(scr.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,1500),run('JSON.stringify([Applis818.S.sub,tab,!!window.Tram829,Lignes821.S.cts,Lignes821.S.err,Lignes821.S.lines&&Lignes821.S.lines.length,Lignes821.S.busy,loc])'));
 assert.equal(run("__ov"),0,'pas d’Overpass à Strasbourg'); assert.ok(/CTS/.test(scr),'source CTS affichée'); assert.ok(!/injoignable/.test(scr),'pas d’erreur');
 // --- Applis : plus de rangée de boutons, retour aux icônes ---
 assert.ok(!scr.includes('data-act="asub818:home"'),'plus de bouton « Toutes »');
 run("act('tab:outils')"); await wait(50); assert.equal(run("Applis818.S.sub"),'home','Applis retouché → icônes');
 // --- TV ---
 run(`window.getJSON=async function(u){const q=new URL(u).searchParams,a=q.get('action');
  if(!a)return {user_info:{auth:1,status:'Active'}};
  return {get_live_categories:[{category_id:1,category_name:'France'},{category_id:2,category_name:'Sport'}],get_live_streams:[{stream_id:1,name:'TF1',category_id:1},{stream_id:2,name:'beIN 1',category_id:2},{stream_id:3,name:'M6',category_id:1}]}[a]||[];};
  window.fetch=async()=>{throw new Error('pas de fetch');};
  store.set('tvLists822',[{id:'l1',name:'Test',type:'xtream',srv:'http://x.test',user:'u',pass:'pw'}]);act('tab:tv');`);
 await run("Tv822.load('live')"); run("act('tv822:sec:live')"); ok('TV direct');
 let o=run("document.getElementById('screen').innerHTML");
 assert.equal(run("Tv822.colMode('live')"),'chans','chaînes en liste par défaut');
 assert.ok(o.includes('tv822:col:cats') && o.includes('TF1') && o.includes('Touche une chaîne à gauche'),'liste de chaînes + grand écran vide');
 run("act('tv822:col:cats')"); o=run("document.getElementById('screen').innerHTML"); assert.ok(o.includes('tv822:cat:2'),'switch vers catégories');
 run("act('tv822:col:chans')");
 // masquer : disparaît tout de suite, se remet depuis la page Masqués
 run("act('tv822:sec:hidden')"); o=run("document.getElementById('screen').innerHTML"); assert.ok(o.includes('tv822:hcat:live:2'),'page Masqués');
 run("act('tv822:hcat:live:2')"); assert.equal(run("Tv822.itemsOf('live').length"),2,'Sport masqué');
 run("act('tv822:sec:live');act('tv822:edit0')"); o=run("document.getElementById('screen').innerHTML");
 assert.ok(!o.includes('tv822:cat:2') && !o.includes('Masqués (à remettre)'),'catégorie masquée invisible même en Organiser');
 run("act('tv822:hide:live:0')"); assert.equal(run("Tv822.itemsOf('live').length"),1,'chaîne masquée');
 const k=run("Tv822.P().hideCh[0]"); run(`act('tv822:sec:hidden')`); o=run("document.getElementById('screen').innerHTML"); assert.ok(o.includes('tv822:unhide:'),'chaîne à remettre');
 run(`act('tv822:unhide:${encodeURIComponent(k)}');act('tv822:hcat:live:2')`); assert.equal(run("Tv822.itemsOf('live').length"),3,'tout remis');
 // grand écran + programme dessous
 run("act('tv822:sec:live');Tv822.V.edit=false;render();act('tv822:open:live:0');"); await wait(50); run("render()");
 o=run("document.getElementById('screen').innerHTML");
 assert.ok(o.includes('id="tvslot820"') && o.includes('EN DIRECT'),'grand écran avec programme');
 assert.equal((o.match(/id="tvslot820"/g)||[]).length,1,'un seul écran');
 ok('fin');
 console.log('v829 ok'); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
