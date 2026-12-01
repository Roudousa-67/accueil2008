/* Rendus du vrai moteur et des atlas embarqués, avec GPS de test. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{make}=require('./regression.cjs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),out=process.env.DETAILS792_OUT||path.join(process.env.WIDGET_QA||'/tmp/widget-qa','details792');fs.mkdirSync(out,{recursive:true});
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
 function frame(label){const canvas=createCanvas(960,542),c=canvas.getContext('2d');c.fillStyle='#10212b';c.fillRect(0,0,960,542);c.drawImage(t.canvasMap.get(cv).canvas,0,0,960,480);
  const car=cv.parentNode.querySelector('[data-car360]');if(car){const cw=parseFloat(car.style.width),ch=cw*300/503,cx=parseFloat(car.style.left)*9.6,bottom=parseFloat(car.style.bottom)*(car.style.bottom.endsWith('%')?4.8:1),index=Math.round(parseFloat(car.style.backgroundPosition)/100*23);c.drawImage(sprite,503*index,0,503,300,cx-cw/2,480-bottom-ch,cw,ch);}
  c.fillStyle='#e7efef';c.font='600 19px sans-serif';c.fillText(label,18,506);c.fillStyle='#a6bbc1';c.font='14px sans-serif';c.fillText('Moteur 7.92 — GPS et géométrie simulés ; décors illustratifs, pas une capture de ton autoradio.',18,529);return canvas.toBuffer('image/png');
 }

 const {roads,p:coord}=require('./fixtures792.cjs');
 const images=[];
 function capture(name,label){draw();const bytes=frame(label);assert(bytes.length>20000);fs.writeFileSync(path.join(out,name+'.png'),bytes);images.push(name);}
 function environment(season,wx,code,night=false){run("store.set('season730','"+season+"');roadKind=()=>({night:"+night+",wx:'"+wx+"'});weather.c="+code+";weather.wind=18;");}
 for(const [name,label,season,wx,code] of [
 ['01_Printemps','Printemps : carrefour, ruelles et arbres fleuris','printemps','soleil',0],
 ['02_Ete','Été : le réseau de rues autour de la voiture','ete','soleil',0],
 ['03_Automne','Automne : feuillages et feuilles animées','automne','soleil',0],
 ['04_Hiver','Hiver sans chute de neige : arbres nus et couleurs froides','hiver','nuages',3],
 ['05_Pluie_legere','Pluie légère : route humide et petites gouttes','ete','pluie',61],
 ['06_Pluie_forte','Pluie forte : pluie dense, flaques et visibilité réduite','ete','pluie',65],
 ['07_Neige','Neige : toits, arbres et bordures enneigés','hiver','neige',75]]){
  environment(season,wx,code);set(roads,'ville',0,8,0,1);capture(name,label);
 }
 environment('ete','soleil',0);set(roads,'ville',0,86,0,1);capture('08_Passage_niveau','Passage à niveau cartographié : rails et panneaux fixes');
 set(roads,'ville',35,66,0,7);capture('09_Ruelle','La voiture entre dans une ruelle étroite de 2,8 m');
 environment('automne','pluie',63,true);set(roads,'ville',0,8,0,1);capture('10_Nuit_pluie','Quartier de nuit : éclairage et reflets sur chaussée humide');
 if(process.env.R792_PRINT_IMAGES==='1')for(const name of images){const im=await loadImage(path.join(out,name+'.png')),small=createCanvas(480,271);small.getContext('2d').drawImage(im,0,0,480,271);console.log('R792_IMAGE '+name+' '+small.toBuffer('image/jpeg',72).toString('base64'));}
 if(process.env.ANIMATE792==='1'){
  const frames=path.join(out,'frames');fs.mkdirSync(frames,{recursive:true});let index=0;
  async function sequence(count,label,get){for(let i=0;i<count;i++){
   const q=get(i/(count-1));if(q.season)environment(q.season,q.wx,q.code);t.advance(125);w.__at=coord(q.x,q.y);run('loc={...__at,acc:3,brg:'+q.h+',spd:5,ts:Date.now()};Road723.match=__roads.find(w=>w.id==='+q.id+');');
   w.Driver728.draw(cv,T+=.125,0,18);assert.equal(cv.dataset.driverFallback,'0');assert(w.Detail791.lastBuildings.every(b=>b.vertical));
   const name=String(index++).padStart(3,'0')+'.png';fs.writeFileSync(path.join(frames,name),frame(label));
  }}
  environment('ete','soleil',0);set(roads,'ville',0,28,0,1);
  await sequence(96,'Réseau GPS : carrefour, virage à droite puis petite ruelle',u=>{const d=u*72;if(d<22)return {x:0,y:28+d,h:0,id:1};if(d<57)return {x:d-22,y:50,h:90,id:2};return {x:35,y:50+d-57,h:0,id:7};});
  for(const season of ['printemps','ete','automne','hiver']){environment(season,'soleil',0);set(roads,'ville',0,8,0,1);await sequence(12,'Le même quartier pendant les quatre saisons',u=>({x:0,y:8+u*5,h:0,id:1}));}
  for(const [wx,code,season] of [['pluie',61,'ete'],['pluie',65,'ete'],['neige',75,'hiver']]){environment(season,wx,code);set(roads,'ville',0,8,0,1);await sequence(16,'Météo : pluie légère, pluie forte et neige',u=>({x:0,y:8+u*6,h:0,id:1}));}
  console.log('OK '+index+' images animées : positions GPS et sélection de la ruelle vérifiées');
 }
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK 10 rendus 7.92 : réseau, quatre saisons et météo');
})().catch(e=>{console.error(e);process.exitCode=1;});
