'use strict';
// 8.20 : 103 idées (outils, autour de moi, radio, télé, jeux, trajets, réglages, widgets).
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 ok('chargement');
 run(`window.getJSON=async function(u){throw new Error('hors ligne test');};`);
 // ---- jours fériés (181)
 assert.equal(run("Accueil820.easter(2026).toDateString()"),new Date(2026,3,5).toDateString(),'Pâques 2026 = 5 avril');
 assert.equal(run("Accueil820.easter(2027).toDateString()"),new Date(2027,2,28).toDateString(),'Pâques 2027 = 28 mars');
 assert.equal(run("Accueil820.holidays(2026,true).length"),13);
 assert.equal(run("Accueil820.holidays(2026,false).length"),11);
 assert.ok(run("Accueil820.holidays(2026,true).some(h=>/Vendredi saint/.test(h.n)&&h.d.getDate()===3&&h.d.getMonth()===3)"),'Vendredi saint 3 avril 2026');
 assert.ok(run("Accueil820.holidays(2026,false).find(h=>/Ascension/.test(h.n)).pont==='pont le vendredi'"),'Ascension = jeudi → pont');
 // ---- horaires d'ouverture (Autour de moi)
 if(run("typeof OH820")!=='undefined'){
  const st=run("JSON.stringify(OH820.state('Mo-Fr 08:00-19:00; Sa 09:00-12:00',new Date(2026,11,9,10,0)))");
  assert.ok(/"open":true/.test(st),'ouvert mercredi 10 h : '+st);
  const st2=run("JSON.stringify(OH820.state('Mo-Fr 08:00-19:00; Sa 09:00-12:00',new Date(2026,11,13,10,0)))");
  assert.ok(/"open":false/.test(st2),'fermé dimanche : '+st2);
 }
 // ---- IPTV : M3U et guide
 const m3u='#EXTM3U\n#EXTINF:-1 tvg-id="tf1.fr" tvg-logo="https://l/tf1.png" group-title="France",TF1\nhttps://s/tf1.m3u8\n#EXTINF:-1 group-title="Kids",Gulli\nhttps://s/gulli.m3u8\n';
 assert.equal(run(`Iptv820.parseM3U(${JSON.stringify(m3u)}).length`),2,'M3U lu');
 assert.equal(run(`Iptv820.parseM3U(${JSON.stringify(m3u)})[0].name`),'TF1');
 // ---- chaque jeu de « Plus de jeux » s'affiche
 run("act('tab:games');");
 const ids=run("Jeux820.GAMES.map(g=>g.id)");
 assert.ok(ids.length>=25,'jeux : '+ids.length);
 for(const id of ids){ run(`act('j820:open:${id}')`); await wait(5); ok('jeu '+id); assert.ok(run("document.getElementById('screen').innerHTML.length>200"),'page du jeu '+id); }
 // ---- outils
 run("act('tab:outils');");
 for(const k of ['revente','notice','docs','courses','notes','garanties','trains','vol','webcams','sorties','debit','schema','tv']){ run(`act('asub818:${k}')`); await wait(5); ok('appli '+k); }
 // ---- radio : carte, réglages
 run("act('asub818:radio');"); await wait(10); ok('radio');
 // ---- trajets 8.20
 run("tab='trips';tripSub='stats';act('tr820:v:1');"); ok('stats 8.20');
 for(const k of ['obj','rec','lieux','chem','cal','villes','two']){ run(`act('tr820:part:${k}')`); await wait(5); ok('partie '+k); }
 run("act('tr820:gkm:1000');"); assert.equal(run("Trajets820.goals().km"),1000);
 run("act('st818:mine:0');"); assert.equal(run("Trajets820.V.on"),false);
 // ---- couper / recoller (63)
 run(`(()=>{const now=Date.now()-86400000;const P1=[],P2=[];for(let i=0;i<20;i++){P1.push([48.5+i*0.002,7.7]);P2.push([48.54+i*0.002,7.7]);}
  localStorage.setItem(trkKey('a1'),plEnc(P1));localStorage.setItem(trkKey('a2'),plEnc(P2));
  store.set('trkIndex',[{id:'a1',t0:now,t1:now+600000,km:4.4,mx:50,from:'A',to:'B',n:20},{id:'a2',t0:now+900000,t1:now+1500000,km:4.4,mx:60,from:'B',to:'C',n:20}]);})()`);
 assert.equal(run("Trajets820.joinNext('a1')"),true,'recollé');
 assert.equal(run("trkIndex().length"),1); assert.equal(run("trkLoad('a1').length"),40); assert.equal(run("trkIndex()[0].to"),'C');
 assert.equal(run("Trajets820.splitAt('a1',0.5)"),true,'coupé');
 assert.equal(run("trkIndex().length"),2); assert.ok(run("trkIndex()[0].t1===trkIndex()[1].t0"),'heures continues');
 ok('couper recoller');
 // ---- réglages 8.20
 run("act('rg820:tx:120');"); assert.equal(run("store.get('texte820')"),120);
 run("act('rg820:tx:100');act('rg820:toast:8');"); assert.equal(run("store.get('toastS820')"),8);
 run("act('rg820:qr:30');"); assert.equal(run("store.get('qrMin820')"),30);
 run("act('rg820:bc:fuel');"); assert.equal(run("JSON.stringify(store.get('clocheOff820'))"),'["fuel"]');
 assert.equal(run("Reglages820.catOf({ic:'⛽'})"),'fuel');
 run("act('rg820:tab:trips');"); run("act('tab:home');"); assert.ok(!run("document.getElementById('screen').innerHTML.includes('data-act=\"tab:trips\"')"),'onglet Trajets caché');
 run("act('rg820:tab:trips');"); run("render();"); assert.ok(run("document.getElementById('screen').innerHTML.includes('data-act=\"tab:trips\"')"),'onglet remis');
 // code des réglages
 run("act('rg820:lockset');['1','2','3','4'].forEach(k=>act('rg820:pin:'+k));");
 assert.equal(run("store.get('lockSet820')"),'1234');
 run("Reglages820.S.lockOk=0;act('gear');"); assert.ok(run("!!document.getElementById('pin820')"),'code demandé');
 run("['1','2','3','4'].forEach(k=>act('rg820:pin:'+k));"); assert.equal(run("tab"),'settings','réglages ouverts avec le bon code');
 run("act('rg820:lockoff');");
 // journal des réglages
 run("tab='settings';store.set('tol','5');"); assert.ok(run("(store.get('journal820',[])||[]).some(j=>j.k==='tol')"),'journal');
 // aperçu avant/après
 run("act('theme:03');"); assert.ok(run("!!document.getElementById('prev820')"),'aperçu ouvert');
 run("act('rg820:prevok:03');"); assert.equal(run("store.get('profileThemes',{})[profIdx()]"),'03','thème appliqué');
 // pages de réglages ajoutées
 for(const n of ['Texte, néon, voile de nuit','Onglets du haut','Messages, QR, logos, radar','Cloche : contenu et historique','Journal des réglages','Code des réglages','Remise à zéro par partie']){
  assert.ok(run(`SETCATS.some(c=>c[1].some(s=>s[0]===${JSON.stringify(n)}))`),'page '+n);
  run(`(()=>{const ci=SETCATS.findIndex(c=>c[1].some(s=>s[0]===${JSON.stringify(n)}));setCat=ci;setSub=SETCATS[ci][1].findIndex(s=>s[0]===${JSON.stringify(n)});tab='settings';render();})()`); ok('page '+n);
 }
 // ---- widgets d'accueil
 for(const k of ['feries820','neige820','image820','equipe820','train820','tvsoir820']){ assert.ok(run(`typeof GBLOCKS.${k}.r(palette(),3,2)==='string'`),'widget '+k); }
 ok('widgets');
 console.log('v820 ok');process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
