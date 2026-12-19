'use strict';
// 8.32 : Télé — Direct/Favoris/Films/Séries/Rechercher/⚙ en une seule ligne
// droite tout en haut à côté du titre Télé (plus de rangée en dessous),
// pays à gauche avec drapeau + code, panneau qui slide vers les chaînes
// avec logos, ⚙ Masquer/ranger, lecteur agrandi, boutons transparents,
// Films/Séries avec Derniers regardés + Favoris. Verrous autoradio intacts.
const assert=require('node:assert/strict');
const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js',
 'outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','cts829.js','tram829.js','lignes821.js','tv822.js','radio825.js','tvclavier825.js','activites826.js','jeux826.js','nav830.js','tvvolant830.js');
(async()=>{
 const t=make({canvas:true,extraScripts:extra}),{run}=t;
 const ok=m=>assert.equal(t.errors.length,0,(m||'')+'\n'+t.errors.join('\n'));
 const scr=()=>run("document.getElementById('screen').innerHTML");
 ok('chargement');
 assert.equal(run('APP_VERSION'),'8.46','version');
 // --- drapeaux reconnus par les deux premières lettres
 assert.equal(run("Tv822.countryOf('FR | France')"),'FR');
 assert.equal(run("Tv822.countryOf('[TR] Türkiye')"),'TR');
 assert.equal(run("Tv822.countryOf('DE - Deutschland')"),'DE');
 assert.equal(run("Tv822.cleanCat('FR | France')"),'France','code non répété');
 // --- liste IPTV simulée par le test (aucune vraie liste)
 run(`window.getJSON=async function(u){const q=new URL(u).searchParams,a=q.get('action');if(!a)return {user_info:{auth:1}};
  return {get_live_categories:[{category_id:'FR | France',category_name:'FR | France'},{category_id:'DE | Deutschland',category_name:'DE | Deutschland'},{category_id:'TR | Türkiye',category_name:'TR | Türkiye'}],
   get_live_streams:[{stream_id:1,name:'Euronews',category_id:'FR | France',stream_icon:'http://x.test/en.png'},{stream_id:2,name:'DW',category_id:'DE | Deutschland',stream_icon:'http://x.test/dw.png'},{stream_id:3,name:'TRT',category_id:'TR | Türkiye'}],
   get_vod_categories:[{category_id:'f1',category_name:'FR | Films'}],get_vod_streams:[{stream_id:11,name:'Un film',category_id:'f1',container_extension:'mp4'}],
   get_series_categories:[{category_id:'s1',category_name:'FR | Séries'}],get_series:[{series_id:21,name:'Une série',category_id:'s1'}]}[a]||[];};
  window.fetch=async()=>{throw new Error('x');};store.set('tvLists822',[{id:'l1',name:'T',type:'xtream',srv:'http://x.test',user:'u',pass:'pw'}]);act('tab:fun');act('nav830:open:tv');`);
 await run("Tv822.load('live')"); run("act('tv822:sec:live')"); ok('Direct');
 let o=scr();
 // --- une seule ligne droite en haut, à côté du titre Télé, aucun doublon
 assert.ok(o.includes('nav830-bar tvtop830'),'ligne droite en haut');
 const acts=['live','fav','vod','series','search','gear'].map(s=>'tv822:sec:'+s);
 for(const a of acts) assert.equal((o.match(new RegExp('data-act="'+a+'"','g'))||[]).length,1,'un seul bouton '+a);
 const bar=o.slice(o.indexOf('tvtop830'),o.indexOf('tvtop830')+2600);
 assert.ok(bar.includes('📺 Télé')||bar.includes('Télé'),'titre Télé dans la ligne');
 const order=acts.map(a=>bar.indexOf('data-act="'+a+'"'));
 assert.ok(order.every((v,i)=>v>=0&&(i===0||v>order[i-1])),'ordre Direct Favoris Films Séries Rechercher ⚙ : '+order);
 // --- pays à gauche, ★ Favoris en premier, drapeau + code
 assert.ok(o.includes('PAYS ET CATÉGORIES'),'pays à gauche');
 assert.ok(o.indexOf('★')<o.indexOf('France'),'Favoris en premier');
 assert.ok(o.includes('🇫🇷')&&o.includes('🇩🇪'),'drapeaux');
 assert.ok(o.includes('Masquer / ranger'),'masquer/ranger les pays');
 assert.ok(o.includes('data-tvslide830'),'panneau qui slide');
 // --- toucher le 2e pays : slide, chaînes avec logos, retour pays
 run("act('tv822:cat:DE%20%7C%20Deutschland')"); ok('pays DE');
 assert.equal(run('Tv822.V.catOpen'),true,'panneau ouvert');
 o=scr(); assert.ok(o.includes('Deutschland')&&o.includes('DW'),'chaînes du pays');
 assert.ok(o.includes('tv822:catback'),'‹ Pays');
 run("act('tv822:catback')"); assert.equal(run('Tv822.V.catOpen'),false,'retour aux pays');
 // --- lecteur agrandi + boutons transparents par-dessus l'image
 run("act('tv822:cat:DE%20%7C%20Deutschland');act('tv822:open:live:0')");
 await new Promise(r=>setTimeout(r,30)); run('render();TvVolant830.inject()'); ok('lecture');
 o=scr();
 assert.ok(o.includes('min(54vh,540px)'),'lecteur agrandi');
 assert.ok(o.includes('data-tvctl830'),'rangée de boutons');
 assert.ok(o.includes('rgba(8,12,18,.48)'),'boutons transparents');
 for(const l of ['‹ Chaîne','Chaîne ›','Son','Plein écran']) assert.ok(o.includes(l),'bouton '+l);
 assert.ok(o.includes('Pause')||o.includes('Reprendre'),'bouton Pause/Reprendre');
 // --- Films / Séries : Derniers regardés + Favoris en haut
 await run("Tv822.load('vod')"); run("act('tv822:sec:vod')"); ok('Films'); o=scr();
 assert.ok(o.includes('Derniers regardés')&&o.includes('★ Favoris'),'Films : derniers + favoris');
 await run("Tv822.load('series')"); run("act('tv822:sec:series')"); ok('Séries'); o=scr();
 assert.ok(o.includes('Derniers regardés')&&o.includes('★ Favoris'),'Séries : derniers + favoris');
 // --- verrou autoradio : en roulant, image coupée (son seul), aucun déblocage
 const src=fs.readFileSync(__dirname+'/../sources_assets/tv822.js','utf8');
 assert.ok(!/ImagesRoulant|test830|sim830/.test(src),'aucun déblocage/test dans tv822');
 assert.ok(src.includes("if (safe(() => moving(), false)) toast('🔇 En roulant"),'verrou en roulant');
 ok('fin');
 console.log('v832 ok'); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
