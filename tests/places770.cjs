'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadImage}=require('@napi-rs/canvas'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');extra.push('tomtom767.js','city768.js','landmarks770.js','places770.js');
async function main(){
 const t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.City768,P=w.Places770;
 const move=(lat=48.85,lon=2.29,brg=90)=>run(`loc={lat:${lat},lon:${lon},brg:${brg},acc:5,spd:8,ts:Date.now()};curSpeed=()=>({v:28});`);
 const now=()=>run('Date.now()');
 move(52.51,13.37);w.__g={city:'Berlin',reg:'Berlin'};run("geoA=__g;geo47={cc:'de',at:Date.now(),pos:{lat:loc.lat,lon:loc.lon}};");assert.equal(C.profile('ville'),'german');
 move(48.13,11.57);w.__g={city:'Munich',reg:'Bayern'};run("geoA=__g;geo47={cc:'de',at:Date.now(),pos:{lat:loc.lat,lon:loc.lon}};");assert.equal(C.profile('ville'),'germanSouth');
 move();
 const md=JSON.parse(fs.readFileSync(path.join(__dirname,'../sources_assets/decor/atlas770.json')));
 assert.equal(C.LANDMARKS.length,18,'18 modèles, France et Allemagne');
 for(const [name,meta] of Object.entries(md.atlases)){
  const im=await loadImage(path.join(__dirname,'../sources_assets/decor',meta.file));assert.equal(im.width,meta.width);assert.equal(im.height,meta.height);
  assert.deepEqual(JSON.parse(JSON.stringify(C.RECT[name])),meta.rects);
  for(const [x,y,width,height] of meta.rects)assert(x>=0&&y>=0&&x+width<=im.width&&y+height<=im.height,'rectangle de monument dans l’atlas');
  C.A[name].image=im;C.A[name].ready=true;
 }
 for(const name of ['architecture','monuments','trees','apartments']){
  const im=await loadImage(path.join(__dirname,'../sources_assets/decor/'+name+(name==='apartments'?'769':'768')+'.webp'));C.A[name].image=im;C.A[name].ready=true;
 }
 const api={W:960,H:480,TOP:54,HZ:180,BOT:446,scene:'ville',night:false,t:35};
 for(const city of ['Lyon','Marseille','Bordeaux','Lille','Toulouse','Nantes','Berlin','Cologne','Munich','Hambourg','Francfort','Heidelberg','Fribourg-en-Brisgau','Baden-Baden','Karlsruhe','Stuttgart']){
  const m=C.LANDMARKS.find(x=>x.city===city);assert(m,city);move(m.lat-.005,m.lon,0);
  assert(C.project(m,api),city+' visible devant');move(m.lat-.005,m.lon,180);assert.equal(C.project(m,api),null,city+' absent derrière');
 }
 const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:480,configurable:true});Object.defineProperty(cv,'clientHeight',{value:235,configurable:true});
 const proj={...api,P:(q,k)=>({x:960*.46+260*q*k,y:180+266*q}),worldQ:z=>50/(z+50)};
 for(const sg of [-1,1]){
  const a=C.frontageQuad({...proj,z:150,sg},C.frontageStyle('alsace',1)),b=C.frontageQuad({...proj,z:178,sg},C.frontageStyle('alsace',2));
  assert.deepEqual(JSON.parse(JSON.stringify(sg>0?a[3]:a[2])),JSON.parse(JSON.stringify(sg>0?b[2]:b[3])),'extrémités jointes des bâtiments voisins');
  for(const p of a)assert(sg>0?p.x>=960*.46:p.x<=960*.46,'façades hors chaussée');
 }
 // Quelle que soit la silhouette utilisée, toute la largeur du bâtiment
 // reste derrière la promenade, avec son pied au-dessus du niveau d'eau.
 const profile=C.profile;
 for(const scene of ['ville','autoroute'])for(const style of ['paris','alsace','alpin','med','nord','german','germanSouth'])for(const sg of [-1,1])for(let id=0;id<6;id++){
  C.profile=()=>style;const q=.32,p={...proj,scene,mq:proj.P},b=P.farBuilding(p,sg,id,q),edge=proj.P(q,sg*4);
  const inner=b.x-sg*b.width/2;
  assert(sg*(inner-edge.x)>60*q,'toute la façade repose sur la rive, derrière le quai');
  assert(b.base<edge.y-5*q,'socle de la façade surélevé au-dessus de l’eau');
 }
 C.profile=profile;
 move();const parsed=P.parse({elements:[{type:'node',id:12,lat:48.8502,lon:2.29,tags:{tourism:'museum',name:'Musée <img src=x onerror=evil()>'}},{type:'node',id:13,lat:48.85,lon:2.29,tags:{tourism:'museum',name:'Privé',access:'private'}},{type:'way',id:40,tags:{waterway:'river',name:'Seine',width:'70'},geometry:[{lat:48.8495,lon:2.28},{lat:48.8495,lon:2.30}]}]});
 assert.equal(parsed.pois.length,1);assert.equal(parsed.waters.length,1);assert.throws(()=>P.parse({elements:[],remark:'runtime error'}));
 assert.equal(P.parse({elements:[{type:'node',id:99,lat:48.85,lon:2.29,tags:{tourism:'viewpoint',name:'Point de vue'}}]}).pois[0].kind,'viewpoint','point de vue non transformé en bâtiment');
 w.Road723.fresh=()=>true;w.Road723.at=now();w.Road723.match={tags:{highway:'residential'}};
 Object.assign(P.S,parsed,{at:now(),pos:{lat:48.85,lon:2.29},revision:1});
 assert.equal(P.riverState('ville').sides[0],1,'rivière au sud = droite en roulant vers l’est');
 move(48.85,2.29,270);assert.equal(P.riverState('ville').sides[0],-1,'côté inversé avec le cap');
 move(48.85,2.29,0);assert.equal(P.riverState('ville'),null,'pas de quai artificiel sur une traversée sans pont confirmé');
 w.Road723.fresh=()=>true;w.Road723.at=now();w.Road723.match={tags:{bridge:'yes'}};
 assert.deepEqual(Array.from(P.riverState('autoroute').sides),[-1,1],'eau sous le pont confirmé');
 run('loc.acc=55');assert.equal(P.riverState('ville'),null,'GPS trop imprécis pour placer le cours d’eau');
 move();P.S.at=now()-600001;assert.equal(P.riverState('ville'),null,'géométrie périmée non utilisée');P.S.at=now();
 move(48.90,2.29);assert.equal(P.riverState('ville'),null,'ne pas afficher la Seine partout à Paris');
 move(45.46,9.19);Object.assign(P.S,{at:now(),pos:{lat:45.46,lon:9.19},pois:[{id:'node/123',name:'Museo locale',kind:'museum',lat:45.461,lon:9.19,source:'https://www.openstreetmap.org/node/123'}],waters:[],revision:2});
 assert(P.nearby().some(m=>m.name==='Museo locale'),'ville sans dessin spécifique : lieux locaux disponibles');
 P.open();assert(w.document.querySelector('.places770-dialog').textContent.includes('Museo locale'));
 let link='';w.open=u=>{link=u;return null;};w.document.querySelector('.places770-dialog article button').click();assert.equal(link,'https://www.openstreetmap.org/node/123');w.document.querySelector('.places770-dialog header button').click();assert.equal(w.document.querySelector('.places770-dialog'),null);
 move();Object.assign(P.S,parsed,{at:now(),pos:{lat:48.85,lon:2.29},revision:3});P.open();assert.equal(w.document.querySelector('.places770-dialog img'),null,'nom externe échappé');P.close();
 const land=w.document.createElement('canvas');land.width=960;land.height=480;const lc=land.getContext('2d');
 const painter={...proj,c:lc,roadTravel:800,depthQ:z=>50/(z+50),season:'ete',poly(points,col){lc.fillStyle=col;lc.beginPath();points.forEach((v,i)=>i?lc.lineTo(...v):lc.moveTo(...v));lc.closePath();lc.fill();},rect(x,y,ww,hh,col){lc.fillStyle=col;lc.fillRect(x,y,ww,hh);},line(points,col,width){lc.strokeStyle=col;lc.lineWidth=width;lc.beginPath();points.forEach((v,i)=>i?lc.lineTo(...v):lc.moveTo(...v));lc.stroke();}};
 P.waterDraw(painter);const paving=lc.getImageData(899,278,1,1).data;
 assert(paving[0]>paving[2]+10&&paving[1]>paving[2]+5,'promenade visible en pierre, sans eau ni reflets bleus');
 run("store.set('roadScene','ville');store.set('driver728On',false);store.set('season730','ete');store.set('lumAuto',false);weather={c:0,day:1,t:22,hours:[]};RoadSky719.now=()=>new Date('2026-06-21T12:00:00+02:00');Road723.match={tags:{highway:'residential'}};");
 const pic=()=>{w.RoadDecor721.draw(cv,35,800,28);return Buffer.from(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data);};
 run("store.set('water770',false)");const dry=pic();run("store.set('water770',true)");const wet=pic();assert(!dry.equals(wet),'quai dessiné par le vrai moteur');
 run("store.set('joined770',false)");const isolated=pic();run("store.set('joined770',true)");assert(!isolated.equals(pic()),'façades jointes effectivement dessinées');
 run("store.set('roadScene','autoroute');curSpeed=()=>({v:70});V740.T.at=Date.now();V740.T.last=[{cur:90,free:90}];");pic();
 const free=w.MotorwayStudy.traffic.map(v=>({...v}));assert.equal(free.filter(v=>!v.front).length,4,'trafic fluide du moteur autoroute');
 run("V740.T.last=[{cur:45,free:90}]");pic();const moderate=w.MotorwayStudy.traffic.filter(v=>!v.front).length;
 run("V740.T.last=[{cur:8,free:90}]");pic();const jam=w.MotorwayStudy.traffic;
 assert(moderate>4&&jam.filter(v=>!v.front).length>moderate,'le vrai moteur ajoute des véhicules selon le ralentissement');
 assert.equal(jam.filter(v=>v.front).length,free.filter(v=>v.front).length,'ne pas inventer un bouchon dans le sens opposé');
 assert(jam.filter(v=>!v.front).every(v=>v.braking&&v.ahead>=55),'files devant la voiture, feux de freinage illustratifs');
 run("V740.T.last=[];curSpeed=()=>({v:70});");pic();assert.equal(w.MotorwayStudy.traffic.filter(v=>!v.front).length,4,'sans données : décor ordinaire à vitesse normale');
 run("store.set('roadScene','ville');V740.T.last=[{cur:90,free:90}];");pic();assert.equal(w.CityTraffic771.length,0,'ville fluide');
 run("V740.T.last=[{cur:20,free:50}]");pic();assert(w.CityTraffic771.length>=6&&w.CityTraffic771.every(v=>v.ahead>=55&&v.braking),'file de voitures en ville selon le ralentissement');
 // Une seule requête partagée avec l’ancien module ; quota et échec bornés.
 Object.assign(P.S,{at:0,pos:null,attempt:0,retry:0,busy:false});run("store.set('places770Quota',{});window.__requests=[];window.__reply={elements:[]};getJSON=async u=>{__requests.push(u);if(window.__fail)throw Error('service indisponible');return __reply;};");
 await P.refresh();await w.Decor766Live.monuFetch();assert.equal(w.__requests.length,1,'cache et requête mutualisés');
 assert(decodeURIComponent(w.__requests[0]).includes('waterway'));assert(decodeURIComponent(w.__requests[0]).includes('museum|attraction|viewpoint|gallery'));
 t.advance(90001);move(48.855,2.29);w.__fail=true;await P.refresh();assert.equal(w.__requests.length,2);assert(P.S.retry>now());await P.refresh();assert.equal(w.__requests.length,2,'backoff après indisponibilité');
 P.S.retry=0;P.S.attempt=0;run("store.set('places770Quota',{day:new Date(Date.now()).toISOString().slice(0,10),count:100});");await P.refresh();assert.equal(w.__requests.length,2,'quota quotidien');
 P.sync();assert(w.document.querySelector('.places770-button'));run("act('places770:visits770:off')");assert.equal(w.document.querySelector('.places770-button'),null);
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK façades jointes, 18 monuments, lieux à visiter, eau par position/cap/pont, cache, quota, repli et UI');
}
const watchdog=setTimeout(()=>{console.error('Contrôle lieux bloqué');process.exit(1);},40000);
main().then(()=>clearTimeout(watchdog),e=>{clearTimeout(watchdog);console.error(e);process.exitCode=1;});
