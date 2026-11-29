'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {make}=require('./regression.cjs');
const {loadImage}=require('@napi-rs/canvas');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');extra.push('tomtom767.js','city768.js');
async function main(){
 const t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.City768;
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 const cv=w.document.querySelector('canvas[data-road]');
 Object.defineProperty(cv,'clientWidth',{value:480,configurable:true});Object.defineProperty(cv,'clientHeight',{value:235,configurable:true});
 const move=(lat,lon,brg=0)=>run(`loc={lat:${lat},lon:${lon},brg:${brg},acc:5,spd:8,alt:0,ts:Date.now()};curSpeed=()=>({v:28,src:'test'});`);
 const api={W:960,H:480,TOP:54,HZ:180,BOT:446,scene:'ville',night:false,t:1};
 move(48.854296,2.294479);const tower=C.project(C.LANDMARKS[0],api);
 assert(tower&&Math.abs(tower.x-960*.46)<.01,'monument devant sur le point de fuite de la route');
 move(48.854296,2.294479,180);assert.equal(C.project(C.LANDMARKS[0],api),null,'ne pas mettre la tour Eiffel devant quand elle est derrière');
 move(48.578,7.751111);assert(C.project(C.LANDMARKS[1],api));assert.equal(C.project(C.LANDMARKS[0],api),null,'pas de tour Eiffel à Strasbourg');
 run('loc.ts-=15001;');assert.equal(C.project(C.LANDMARKS[1],api),null,'GPS périmé');
 move(48.578,7.751111);run('loc.acc=90;');assert.equal(C.project(C.LANDMARKS[1],api),null,'GPS imprécis');
 move(48.578,7.751111);C.project(C.LANDMARKS[1],api);run('loc.spd=0;loc.brg=-1;');assert(C.project(C.LANDMARKS[1],api),'cap conservé un instant à l’arrêt');
 t.advance(120001);assert.equal(C.project(C.LANDMARKS[1],api),null,'ancien cap arrêté non conservé indéfiniment');
 const region=(lat,lon,g,cc,scene)=>{move(lat,lon);w.__g=g;w.__cc=cc;run('geoA=__g;geo47={cc:__cc,at:Date.now(),pos:{lat:loc.lat,lon:loc.lon}};');return C.profile(scene);};
 assert.equal(region(48.854296,2.294479,{city:'Paris',cp:'75007'},'fr','ville'),'paris');
 assert.equal(region(48.578,7.751111,{city:'Strasbourg',cp:'67000'},'fr','ville'),'alsace');
 assert.equal(region(45.9237,6.8694,{city:'Chamonix',cp:'74400',reg:'Haute-Savoie'},'fr','village'),'alpin');
 assert.equal(region(45.764,4.8357,{city:'Lyon',cp:'69000',reg:'Auvergne-Rhône-Alpes'},'fr','ville'),'central','pas de chalets imposés à toute la région lyonnaise');
 assert.equal(region(43.7,7.26,{city:'Nice',cp:'06000'},'fr','ville'),'med');
 assert.equal(region(50.85,4.35,{city:'Bruxelles'},'be','ville'),'nord');
 assert.equal(region(50.629,3.057,{city:'Lille',cp:'59000'},'fr','ville'),'nord','brique du nord aussi dans les départements français couverts');
 assert.equal(region(49.494,0.107,{city:'Le Havre',cp:'76600'},'fr','ville'),'central','pas de style brique imposé à toute la Normandie');
 run('geo47.at-=300001;');assert.equal(C.profile('ville'),'central','contexte régional périmé');
 const metadata=JSON.parse(fs.readFileSync(path.join(__dirname,'../sources_assets/decor/atlas768.json')));
 const apartments=JSON.parse(fs.readFileSync(path.join(__dirname,'../sources_assets/decor/atlas769.json')));
 for(const name of ['architecture','monuments','trees','apartments']){
  const version=name==='apartments'?'769':'768',meta=name==='apartments'?apartments.apartments769:metadata[name+'768'];
  const im=await loadImage(path.join(__dirname,'../sources_assets/decor/'+name+version+'.webp'));
  assert.equal(im.width,meta.width);assert.equal(im.height,meta.height);
  assert.deepEqual(JSON.parse(JSON.stringify(C.RECT[name])),meta.rects,'rectangles de l’atlas '+name);
  for(const [x,y,width,height] of meta.rects)assert(x>=0&&y>=0&&width>0&&height>0&&x+width<=im.width&&y+height<=im.height,'rectangle dans l’image');
  C.A[name].image=im;C.A[name].ready=true;
 }
 assert.equal(C.spacing(),28,'rangée de bâtiments plus rapprochés');
 const mixes=p=>Array.from({length:12},(_,i)=>C.frontageStyle(p,i));
 for(const p of ['paris','alsace','med','nord']){
  assert(mixes(p).some(x=>x.asset==='architecture'),'maisons ou façades locales conservées : '+p);
  assert(mixes(p).some(x=>x.asset==='apartments'),'immeubles intercalés : '+p);
 }
 assert(new Set(mixes('central').map(x=>x.index)).size>=2,'immeubles contemporains et traditionnels ailleurs');
 assert(new Set(mixes('alsace').map(x=>Math.round(x.height))).size>3,'plusieurs hauteurs');
 assert.equal(C.frontageStyle('med',2).index,3,'immeuble méditerranéen');
 assert.equal(C.frontageStyle('nord',2).index,2,'immeuble de brique');
 C.A.apartments.ready=false;
 assert(mixes('paris').every(x=>x.asset==='architecture'),'repli si les immeubles ne sont pas encore chargés');
 C.A.apartments.ready=true;
 // Les deux rangées s'appuient sur le bord extérieur du trottoir et laissent
 // la chaussée libre, y compris les modèles de façades les plus larges.
 region(48.578,7.751111,{city:'Strasbourg',cp:'67000'},'fr','ville');C.state.drawn=[];
 for(const sg of [-1,1])for(let id=0;id<12;id++){
  let origin,draw;
  const ctx={globalAlpha:1,save(){},restore(){},translate(x,y){origin={x,y};},scale(){},drawImage(...a){draw=a;}};
  const P=(q,k)=>({x:960*.46+260*q*k,y:180+266*q});
  assert.equal(C.frontage({...api,c:ctx,z:0,id,sg,P,worldQ:()=>.6}),true);
  const inner=origin.x+(sg>0?draw[5]:-draw[5]);
  assert(Math.abs(inner-P(.6,sg*1.53).x)<.001,'façade alignée sur le trottoir');
  assert.equal(origin.y,P(.6,sg*1.53).y,'bâtiment posé au sol');
 }
 // Comparer le vrai moteur avec ressources chargées et son repli sans ressources.
 move(48.854296,2.294479);run("store.set('driver728On',false);store.set('roadScene','ville');store.set('season730','ete');weather={c:0,day:1,t:22,hours:[]};RoadSky719.now=()=>new Date('2026-06-21T12:00:00+02:00');Road723.cache=[];Road723.match=null;");
 const picture=()=>{w.RoadDecor721.draw(cv,35,800,28);return Buffer.from(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data);};
 run("store.set('detail768',false)");const before=picture();run("store.set('detail768',true)");const after=picture();assert(!before.equals(after),'images intégrées effectivement utilisées');
 assert(C.state.drawn.some(x=>x.id==='Q243'),'tour Eiffel dessinée dans le moteur');
 const car=cv.parentNode.querySelector('[data-car360]'),lane=cv.roadCar731;
 const cw=parseFloat(car.style.width),ch=parseFloat(car.style.height),bottom=parseFloat(car.style.bottom);
 assert(Math.abs(cw*.51/(480*lane.laneWidth)-.56)<.001,'largeur carrosserie = 56 % de la voie');
 assert(Math.abs(235-bottom-ch*(1-259/300)-lane.y*235)<.01,'pneus sur le point de contact de la route');
 // Le panneau doit commencer après la météo, quelle que soit sa hauteur courante.
 const wx=cv.parentNode.querySelector('.roadWeather728');
 wx.getBoundingClientRect=()=>({height:110,bottom:120});cv.getBoundingClientRect=()=>({top:0});
 const layout=w.RoadLayout768.town(cv);assert(layout.y>.25&&layout.y*235>=128,'marge sous la météo');
 // Assombrissement réel des ressources, avec conservation des zones transparentes.
 const canvas=w.document.createElement('canvas');canvas.width=320;canvas.height=320;const c=canvas.getContext('2d');
 const mean=()=>{const d=c.getImageData(0,0,320,320).data;let n=0,sum=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>100){n++;sum+=d[i]+d[i+1]+d[i+2];}return sum/n;};
 C.stamp({...api,c},'architecture',0,160,310,300);const day=mean();c.clearRect(0,0,320,320);C.stamp({...api,c,night:true},'architecture',0,160,310,300);assert(mean()<day*.6,'façades assombries la nuit');
 c.clearRect(0,0,320,320);C.tree({...api,c,x:160,y:310,s:200,id:2,season:'automne'});const autumn=c.getImageData(0,0,320,320).data;
 c.clearRect(0,0,320,320);C.tree({...api,c,x:160,y:310,s:200,id:2,season:'hiver'});assert(!Buffer.from(autumn).equals(Buffer.from(c.getImageData(0,0,320,320).data)),'arbres d’automne et d’hiver distincts');
 C.A.architecture.ready=false;assert.equal(C.building({...api,x:160,y:310,s:100,id:0,type:'house'}),false,'repli pendant le chargement ou après erreur de ressource');C.A.architecture.ready=true;
 run("openSet('Widgets','Vue voiture et route');render();");assert(w.document.getElementById('screen').textContent.includes('Bâtiments détaillés'));
 run("act('city768:off')");assert.equal(C.on(),false);assert.equal(C.spacing(),43,'espacement du moteur de repli');assert.equal(C.represents(C.LANDMARKS[0]),false,'silhouette de repli disponible quand le nouveau style est coupé');
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();
 console.log('OK graphismes intégrés : atlas, monuments, régions, immeubles et maisons rapprochés hors chaussée, voiture, panneau, nuit, arbres et repli');
}
const watchdog=setTimeout(()=>{console.error('Contrôle des graphismes bloqué');process.exit(1);},20000);
main().then(()=>clearTimeout(watchdog),e=>{clearTimeout(watchdog);console.error(e);process.exitCode=1;});
