'use strict';
// Vérifie le calendrier, le choix dans les réglages et le rendu réel des cinq paysages.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {make}=require('./regression.cjs');
const extra=['traffic730.js','decors726.js','driver728.js','near728.js','v728.js','v730.js','v731.js','v732.js','journeys733.js','v734.js'];
const seasons=['printemps','ete','automne','hiver'];
const scenes=['ville','village','campagne','foret','autoroute'];
function setup(){
 const t=make({canvas:true,extraScripts:extra}),{w,run}=t;
 run("store.set('driver728On',false);store.set('perf725Guard',false);RoadSky719.now=()=>new Date('2026-06-21T12:00:00+02:00');weather={c:0,day:1,t:22,hours:[]};Road723.match=null;");
 const cv=w.document.querySelector('canvas[data-road]');
 Object.defineProperty(cv,'clientWidth',{value:480,configurable:true});Object.defineProperty(cv,'clientHeight',{value:400,configurable:true});
 const snap=(scene,season,T=12,m=200,night=false,wx='soleil')=>{
  run(`store.set('season730',${JSON.stringify(season)});window.roadScene=()=>${JSON.stringify(scene)};roadKind=()=>({night:${night},wx:${JSON.stringify(wx)}});RoadSky719.now=()=>new Date(${JSON.stringify(night?'2026-06-21T01:00:00+02:00':'2026-06-21T12:00:00+02:00')});`);
  w.RoadDecor721.draw(cv,T,m,50);
  return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
 };
 return {t,cv,snap};
}
const diff=(a,b)=>{let s=0;for(let i=0;i<a.length;i+=4)s+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);return s/(a.length/4);};
async function main(){
 const {t,cv,snap}=setup(),{run,w}=t;
 const expected=['hiver','hiver','printemps','printemps','printemps','ete','ete','ete','automne','automne','automne','hiver'];
 run("store.set('season730','auto');window.SeasonBaseDate=Date;");
 for(let m=0;m<12;m++){
  run(`window.Date=class extends SeasonBaseDate{constructor(...a){super(...(a.length?a:[2026,${m},15]));}};`);
  assert.equal(w.Decors726.season(),expected[m],'mois '+(m+1));
 }
 run('window.Date=SeasonBaseDate;');
 for(const season of seasons){run(`store.set('season730','${season}')`);assert.equal(w.Decors726.season(),season,'choix manuel');}
 console.log('OK saisons : douze mois et choix manuel');
 // Un changement dans le vrai contrôle modifie le thème et conserve le choix après rendu.
 run("openSet('Widgets','Vue voiture et route');render();");
 const select=w.document.querySelector('select[data-pref730="season730"]');
 assert(select,'sélecteur de saison');select.value='printemps';select.dispatchEvent(new w.Event('change',{bubbles:true}));
 assert.equal(run("store.get('season730')"),'printemps');
 assert.equal(w.document.querySelector('select[data-pref730="season730"]').value,'printemps');
 assert(w.document.querySelector('#screen').textContent.includes('feuilles qui tombent'),'description des thèmes');
 run("tab='home';render();");
 for(const scene of scenes){
  const images=seasons.map(s=>snap(scene,s));
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert(diff(images[i],images[j])>1,scene+' : '+seasons[i]+' distinct de '+seasons[j]);
  for(const season of seasons)for(const [night,wx]of [[true,'soleil'],[false,'pluie'],[true,'neige']])assert.doesNotThrow(()=>snap(scene,season,12,200,night,wx));
 }
 // Au repos, les feuilles/pétales/flocons continuent à vivre sur les côtés.
 for(const season of ['automne','printemps','hiver'])assert(diff(snap('village',season,10,200),snap('village',season,12,200))>.02,'animation '+season);
 const avg=(d)=>{let n=0,s=0;for(let y=10;y<65;y++)for(let x=0;x<cv.width;x+=3){const i=(y*cv.width+x)*4;s+=d[i]+d[i+1]+d[i+2];n++;}return s/n;};
 assert(avg(snap('campagne','ete',12,200,true))<avg(snap('campagne','ete',12,200,false))*.6,'été sombre la nuit');
 const ground=d=>{let sum=0,n=0;for(let y=Math.round(cv.height*.45);y<cv.height;y++)for(let x=0;x<cv.width*.28;x+=3){const i=(y*cv.width+x)*4;sum+=d[i]+d[i+1]+d[i+2];n++;}return sum/n;};
 for(const season of seasons){const day=ground(snap('campagne',season)),night=ground(snap('campagne',season,12,200,true));assert(night<day*.85,season+' : végétation et neige assombries la nuit');}
 snap('campagne','hiver',12,200,false,'soleil');
 assert.equal(run('Weather738.info().snow'),0,'neige décorative sans fausse météo');
 // Les détails de saison ne doivent pas provoquer de saut au bouclage du décor.
 for(const scene of scenes)for(const season of seasons){
  const span=w.Decors726.LOOP[scene]+w.Decors726.LEAD[scene],step=.6;
  const normal=Math.max(...[.3,.55,.8].map(u=>diff(snap(scene,season,12,span*u),snap(scene,season,12,span*u+step))));
  const wrap=diff(snap(scene,season,12,2*span-step/2),snap(scene,season,12,2*span+step/2));
  assert(wrap<=normal*1.7+.75,`boucle fluide ${scene} ${season} : ${wrap} / ${normal}`);
 }
 assert.equal(t.errors.length,0,t.errors.join('\n'));
 console.log('OK rendu des quatre saisons : cinq paysages, jour/nuit, pluie/neige, animations et choix conservé');
 t.dom.window.close();
 if(process.env.SEASON_QA)await preview(process.env.SEASON_QA);
}
async function preview(output){
 const {createCanvas,loadImage}=require('@napi-rs/canvas');
 const {t,cv,snap}=setup(),{w,run}=t;
 const sprite=await loadImage(path.join(__dirname,'../sources_assets/car/route-360.webp'));
 const sheet=createCanvas(1024,980),c=sheet.getContext('2d');c.fillStyle='#112233';c.fillRect(0,0,sheet.width,sheet.height);
 const labels=['PRINTEMPS · fleurs et jeunes pousses','ÉTÉ · tournesols et colza','AUTOMNE · feuillages et feuilles au sol','HIVER · arbres dénudés et neige'];
 for(let i=0;i<4;i++){
  // La campagne permet de comparer les quatre thèmes à endroit et heure identiques.
  snap('campagne',seasons[i],12,110);
  const x=16+(i%2)*504,y=48+Math.floor(i/2)*480;
  c.drawImage(t.canvasMap.get(cv).canvas,x,y,488,400);
  const car=cv.parentNode.querySelector('[data-car360]');
  if(car){const cw=parseFloat(car.style.width),ch=cw*300/503,cx=parseFloat(car.style.left)/100*480,cy=400*(1-parseFloat(car.style.bottom)/100)-ch;
   c.drawImage(sprite,503*12,0,503,300,x+(cx-cw/2)*488/480,y+cy,cw*488/480,ch);}
  c.fillStyle='#f4f6fa';c.font='bold 18px sans-serif';c.fillText(labels[i],x,y-14);
  c.font='14px sans-serif';c.fillStyle='#c9d6e4';c.fillText('Rendu du widget · même route, même heure',x,y+425);
 }
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,sheet.toBuffer(output.endsWith('.webp')?'image/webp':'image/png'));t.dom.window.close();
 console.log('Aperçu des quatre saisons : '+output);
}
module.exports={setup,diff};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
