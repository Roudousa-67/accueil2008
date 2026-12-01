/* Rendus du vrai moteur et des atlas embarqués, avec GPS de test. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{make}=require('./regression.cjs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=process.env.DETAILS791_OUT||path.join(process.env.WIDGET_QA||'/tmp/widget-qa','details791');fs.mkdirSync(out,{recursive:true});
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
(async()=>{
 const extra=[...fs.readFileSync(root+'/sources_assets/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));
 const t=make({canvas:true,extraScripts:extra}),{run,w}=t;w.HTMLCanvasElement.prototype.toDataURL=function(){this.getContext('2d');return t.canvasMap.get(this).canvas.toDataURL();};
 for(const a of Object.values(w.City768.A))if(a.image?.src){a.image=await loadImage(path.join(root,'sources_assets',new URL(a.image.src,'https://test.local/').pathname.slice(1)));a.ready=true;a.night=null;}
 const sprite=await loadImage(root+'/sources_assets/car/route-360.webp'),cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});
 run("store.set('driver728On',true);store.set('driver728Source','gps');store.set('season730','ete');store.set('perf725Guard',false);roadKind=()=>({night:false,wx:'soleil'});weather={c:0,day:1,t:18,hours:[],days:[],wind:0};");
 const p=(x,y)=>({lat:48.58+y/111320,lon:7.74+x/(111320*Math.cos(48.58*Math.PI/180))}),straight={id:1,tags:{highway:'secondary'},geometry:[p(0,-100),p(0,700)]};
 let T=1;
 function set(roads,scene,x=0,y=0,heading=0,matched=1){t.advance(1000);w.__roads=roads;w.__scene=scene;w.__at=p(x,y);run('window.roadScene=()=>__scene;Road723.cache=__roads;Road723.at=Date.now();loc={...__at,acc:3,brg:'+heading+',spd:8,ts:Date.now()};Road723.pos={...loc};Road723.match=__roads.find(w=>w.id==='+matched+');');}
 function draw(){for(let n=0;n<12;n++)w.Driver728.draw(cv,T+=.08,0,29);assert.equal(cv.dataset.driverFallback,'0');assert(w.Detail791.lastBuildings.every(b=>b.vertical));}
 function save(file,label){draw();const canvas=createCanvas(960,542),c=canvas.getContext('2d');c.fillStyle='#10212b';c.fillRect(0,0,960,542);c.drawImage(t.canvasMap.get(cv).canvas,0,0,960,480);
  const car=cv.parentNode.querySelector('[data-car360]');if(car){const cw=parseFloat(car.style.width),ch=cw*300/503,cx=parseFloat(car.style.left)*9.6,bottom=parseFloat(car.style.bottom)*(car.style.bottom.endsWith('%')?4.8:1),index=Math.round(parseFloat(car.style.backgroundPosition)/100*23);c.drawImage(sprite,503*index,0,503,300,cx-cw/2,480-bottom-ch,cw,ch);}
  c.fillStyle='#e7efef';c.font='600 19px sans-serif';c.fillText(label,18,506);c.fillStyle='#a6bbc1';c.font='14px sans-serif';c.fillText('Moteur 7.91 — GPS et géométrie simulés ; décors illustratifs, pas une capture de ton autoradio.',18,529);const bytes=canvas.toBuffer('image/png');assert(bytes.length>20000);fs.writeFileSync(path.join(out,file),bytes);
  if(process.env.R791_PRINT_IMAGES==='1'){const small=createCanvas(480,271);small.getContext('2d').drawImage(canvas,0,0,480,271);console.log('R791_IMAGE '+file+' '+small.toBuffer('image/jpeg',72).toString('base64'));}
 }
 set([straight],'campagne');save('Campagne_791.png','Cultures d’été, bordures arborées, tracteur et épouvantail');
 run("store.set('season730','automne')");save('Recolte_791.png','Après la récolte : chaumes et corbeaux animés');
 run("store.set('season730','ete')");set([straight],'foret',0,140);save('Foret_791.png','Lisière dense, rochers, rondins et chemin forestier');
 const main={id:1,tags:{highway:'motorway'},geometry:[p(0,-100),p(0,65)]},next={id:2,tags:{highway:'motorway'},geometry:[p(0,65),p(0,700)]},ramp={id:3,tags:{highway:'motorway_link',oneway:'yes'},geometry:[p(0,65),p(8,82),p(25,106),p(60,130),p(95,136)]},bridge={id:4,tags:{railway:'rail',bridge:'yes',layer:'1'},geometry:[p(-110,160),p(110,160)]};
 set([main,next,ramp,bridge],'autoroute');save('Sortie_pont_791.png','Bretelle cartographiée, glissières reprises après la sortie, pont au-dessus');
 assert.equal(w.Works791.network({path:w.Driver728.sample(T).path,kind:'gps',scene:'autoroute'}).ramps.length,1);
 const onBridge={id:1,tags:{highway:'secondary',bridge:'yes',layer:'1'},geometry:[p(0,-30),p(0,140)]};set([onBridge],'campagne');save('Sur_le_pont_791.png','La route passe sur le pont : tablier et garde-corps latéraux');
 set([straight,{id:5,tags:{highway:'secondary',bridge:'yes',layer:'1'},geometry:[p(-100,55),p(100,55)]}],'campagne');save('Sous_le_pont_791.png','La route passe sous le pont : ouverture libre entre les appuis');
 const curve=[p(0,-100),...Array.from({length:50},(_,i)=>{const a=i/49*Math.PI/2;return p(-45*(1-Math.cos(a)),45*Math.sin(a));}),p(-200,45)];set([{id:1,tags:{highway:'residential'},geometry:curve}],'ville',-13.18,31.82,315);save('Ville_virage_791.png','Maisons en volumes, murs verticaux et orientation dans le virage');
 run("roadKind=()=>({night:true,wx:'soleil'})");save('Ville_nuit_791.png','Façades en volumes et éclairage de nuit');
 assert(Math.abs(cv.driverYaw789)>1,'virage réellement utilisé par le moteur');assert(w.Detail791.lastBuildings.length>0);assert(w.Detail791.lastBuildings.every(b=>b.vertical));assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK 8 rendus 7.91 avec les vrais atlas ; routes actives et murs verticaux contrôlés');
})().catch(e=>{console.error(e);process.exitCode=1;});
