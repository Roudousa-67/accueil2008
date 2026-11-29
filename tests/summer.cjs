'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {setup}=require('./seasonal.cjs');
async function main(){
 const {t,cv,snap}=setup(),summer=t.w.Decors726.summer;
 snap('autoroute','ete',35,200);const ctx=cv.getContext('2d'),fill=ctx.fill.bind(ctx),styles=[];ctx.fill=function(...a){styles.push(ctx.fillStyle);return fill(...a);};
 const draw=(...a)=>{styles.length=0;return snap(...a);};
 for(const id of [1,3,7,-1]){
  const values=Array.from({length:81},(_,i)=>summer.growth(id,i));
  assert(Math.min(...values)<.2&&Math.max(...values)>.99,'cycle complet : '+id);
  assert(values.every(v=>v>=.18&&v<=1),'croissance bornée');
  assert(values.slice(1).every((v,i)=>Math.abs(v-values[i])<.09),'croissance et récolte sans saut');
 }
 assert.notEqual(summer.growth(1,10),summer.growth(3,10),'parcelles décalées');
 for(const m of [0,200,649,1451,3000,5999,6200])assert.equal(summer.coast(m).alpha,0,'pas de côte : '+m);
 for(const m of [900,1100,6900])assert.equal(summer.coast(m).alpha,1,'séquence côtière : '+m);
 assert(summer.coast(651).alpha<.001&&summer.coast(1449).alpha<.001,'fondus à l’entrée et à la sortie');
 for(const scene of ['campagne','ville','village','foret']){draw(scene,'ete',35,1000);assert(!styles.includes('#43aabd'),'pas de mer en '+scene);}
 draw('autoroute','ete',35,200);assert(!styles.includes('#43aabd'),'autoroute ordinaire sans mer');
 draw('autoroute','ete',35,1000);assert(!styles.includes('#43aabd'),'aucune mer inventée sans côte détectée');t.w.Places770={coastState:()=>({side:1,beach:true})};
 const coast=draw('autoroute','ete',35,1000);let water=0;for(let i=0;i<coast.length;i+=4){const [r,g,b]=coast.slice(i,i+3);if(r<120&&g>140&&g<205&&b>150&&b<215&&g-r>35)water++;}
 assert(water>50,'mer au loin sur autoroute : '+water);
 assert(styles.includes('#fff6df'),'voile claire dessinée au loin');
 for(const scene of ['campagne','autoroute']){
  let sunflower=false,rapeseed=false;
  for(const T of [0,20,40,60]){draw(scene,'ete',T,35);sunflower ||= styles.includes('#ffd632');rapeseed ||= styles.includes('#f5da41');}
  assert(sunflower,scene+' : pétales de tournesols');
  assert(rapeseed,scene+' : grappes de colza');
 }
 for(const season of ['printemps','automne','hiver']){draw('autoroute',season,35,1000);assert(!styles.includes('#43aabd'),'mer uniquement en été');}
 for(const wx of ['pluie','neige','orage'])for(const night of [false,true])assert.doesNotThrow(()=>snap('autoroute','ete',35,1000,night,wx));
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();
 console.log('OK été : croissance, tournesols, colza, côte occasionnelle uniquement sur autoroute, fondus et bateaux lointains');
 if(process.env.SUMMER_QA)await preview(process.env.SUMMER_QA);
}
async function preview(output){
 const {createCanvas,loadImage}=require('@napi-rs/canvas'),{t,cv,snap}=setup();
 const sprite=await loadImage(path.join(__dirname,'../sources_assets/car/route-360.webp'));
 const times=Array.from({length:80},(_,i)=>i).sort((a,b)=>t.w.Decors726.summer.growth(1,a)-t.w.Decors726.summer.growth(1,b));
 const frames=[['Campagne · jeunes pousses','campagne',times[0],0],['Campagne · tournesols et colza','campagne',times.at(-1),0],['Autoroute · champs en été','autoroute',30,200],['Autoroute · côte et bateaux au loin','autoroute',30,1000]];
 const sheet=createCanvas(1024,980),c=sheet.getContext('2d');c.fillStyle='#112233';c.fillRect(0,0,1024,980);
 for(let i=0;i<frames.length;i++){
  const [label,scene,T,m]=frames[i];snap(scene,'ete',T,m);
  const x=16+(i%2)*504,y=48+Math.floor(i/2)*480;
  c.drawImage(t.canvasMap.get(cv).canvas,x,y,488,400);
  const car=cv.parentNode.querySelector('[data-car360]');
  if(car){const cw=parseFloat(car.style.width),ch=cw*300/503,cx=parseFloat(car.style.left)/100*480,cy=400*(1-parseFloat(car.style.bottom)/100)-ch;c.drawImage(sprite,503*12,0,503,300,x+(cx-cw/2)*488/480,y+cy,cw*488/480,ch);}
  c.fillStyle='#f4f6fa';c.font='bold 18px sans-serif';c.fillText(label,x,y-14);
  c.fillStyle='#c9d6e4';c.font='14px sans-serif';c.fillText(i<2?'Croissance et floraison décalées selon les parcelles':i===2?'La route traverse les cultures':'Un passage côtier occasionnel, à l’horizon',x,y+425);
 }
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,sheet.toBuffer('image/webp'));t.dom.window.close();console.log('Aperçu été : '+output);
}
module.exports={preview};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
