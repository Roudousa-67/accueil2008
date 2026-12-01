/* Comparaison réelle des moteurs 7.92/7.93 : mêmes positions GPS, vue agrandie. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{make}=require('./regression.cjs'),{createCanvas,loadImage}=require('@napi-rs/canvas'),{p,way}=require('./fixtures792.cjs');
const root=path.resolve(__dirname,'..'),out=process.env.TURNS793_OUT||path.join(process.env.WIDGET_QA||'/tmp/widget-qa','turns793');fs.mkdirSync(out,{recursive:true});
const common=['perf725-core.js','car3d.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
async function engine(assetRoot){
 const extra=[...fs.readFileSync(assetRoot+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(x=>!common.includes(x));const t=make({canvas:true,assetRoot,extraScripts:extra}),{run,w}=t;
 w.HTMLCanvasElement.prototype.toDataURL=function(){this.getContext('2d');return t.canvasMap.get(this).canvas.toDataURL();};
 for(const a of Object.values(w.City768.A))if(a.image?.src){a.image=await loadImage(path.join(assetRoot,new URL(a.image.src,'https://test.local/').pathname.slice(1)));a.ready=true;a.night=null;}
 const cv=w.document.querySelector('canvas[data-road]');Object.defineProperty(cv,'clientWidth',{value:960});Object.defineProperty(cv,'clientHeight',{value:480});
 run("store.set('driver728On',true);store.set('driver728Source','gps');store.set('season730','ete');window.roadScene=()=> 'ville';roadKind=()=>({night:false,wx:'soleil'});weather={c:0,day:1,t:18,hours:[],days:[],wind:0};curSpeed=()=>({v:13,src:'test'});");
 const sprite=await loadImage(assetRoot+'/car/route-360.webp');let T=1;
 function capture(){const c=createCanvas(960,480),x=c.getContext('2d');x.drawImage(t.canvasMap.get(cv).canvas,0,0,960,480);const car=cv.parentNode.querySelector('[data-car360]');
  const cw=parseFloat(car.style.width),ch=cw*300/503,cx=parseFloat(car.style.left)*9.6,bottom=parseFloat(car.style.bottom)*(car.style.bottom.endsWith('%')?4.8:1),cy=480-bottom-ch;
  const layers=[...car.querySelectorAll('[data-turn793-base],[data-turn793-frame]')];
  if(layers.length){const isolated=createCanvas(Math.ceil(cw),Math.ceil(ch)),g=isolated.getContext('2d');g.globalCompositeOperation='lighter';for(const layer of layers){const index=Math.round(parseFloat(layer.style.backgroundPosition)/100*23);g.globalAlpha=Number(layer.style.opacity);g.drawImage(sprite,503*index,0,503,300,0,0,cw,ch);}x.drawImage(isolated,cx-cw/2,cy);}
  else{const index=Math.round(parseFloat(car.style.backgroundPosition)/100*23);x.drawImage(sprite,503*index,0,503,300,cx-cw/2,cy,cw,ch);}return c;
 }
 function set(roads){t.advance(1000);w.__roads=roads;run("Road723.cache=__roads;Road723.at=Date.now();Road723.match=__roads[0];loc={lat:48.58,lon:7.74,acc:3,brg:0,spd:3.6,ts:Date.now()};Road723.pos={...loc}");w.Vehicle793?.reset();}
 function draw(x,y,h,id){t.advance(1000/12);w.__p=p(x,y);run('loc={...__p,acc:3,brg:'+h+',spd:3.6,ts:Date.now()};Road723.match=__roads.find(r=>r.id==='+id+');');w.Driver728.draw(cv,T+=1/12,0,13);assert.equal(cv.dataset.driverFallback,'0');if(w.Vehicle793)assert(w.Vehicle793.last.onRoad);return capture();}
 return {set,draw,close:()=>{assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();}};
}
(async()=>{
 const current=await engine(root+'/sources_assets'),baseline=process.env.BASELINE793?await engine(path.resolve(process.env.BASELINE793,'sources_assets')):null;
 const frames=path.join(out,'frames'),after=path.join(out,'after');if(process.env.ANIMATE793==='1'){fs.mkdirSync(frames,{recursive:true});fs.mkdirSync(after,{recursive:true});}let number=0;
 for(const sign of [1,-1]){
  const roads=[way(1,[[0,-100],[0,0],[0,100]],{width:'6.4'}),way(2,[[0,0],[sign*80,0]],{width:'3.4'})];current.set(roads);baseline?.set(roads);
  for(let i=0;i<72;i++){
   const d=-8+i/71*24,right=d>0,x=right?sign*d:0,y=right?0:d,heading=right?(sign>0?90:270):0,id=right?2:1,now=current.draw(x,y,heading,id),before=baseline?.draw(x,y,heading,id);
   const label=sign>0?'Virage à droite':'Virage à gauche';
   if(process.env.ANIMATE793==='1'||i===35){
    const c=createCanvas(960,380),ctx=c.getContext('2d');ctx.fillStyle='#10212b';ctx.fillRect(0,0,960,380);
    for(const [j,im] of [before||now,now].entries())ctx.drawImage(im,240,180,480,300,j*480,38,480,300);
    ctx.fillStyle='#e7efef';ctx.font='bold 20px sans-serif';ctx.fillText('Avant — 7.92',18,27);ctx.fillText('Après — 7.93',498,27);ctx.font='16px sans-serif';ctx.fillText(label+' · mêmes positions GPS simulées · vue agrandie',18,365);
    if(i===35)fs.writeFileSync(path.join(out,sign>0?'Droite_793.png':'Gauche_793.png'),c.toBuffer('image/png'));
    if(process.env.ANIMATE793==='1'){
     fs.writeFileSync(path.join(frames,String(number).padStart(3,'0')+'.png'),c.toBuffer('image/png'));
     const single=createCanvas(640,450),s=single.getContext('2d');s.fillStyle='#10212b';s.fillRect(0,0,640,450);s.drawImage(now,240,180,480,300,0,0,640,400);s.fillStyle='#e7efef';s.font='18px sans-serif';s.fillText(label+' — moteur 7.93, GPS simulé',14,430);fs.writeFileSync(path.join(after,String(number).padStart(3,'0')+'.png'),single.toBuffer('image/png'));
    }
   }
   number++;
  }
 }
 current.close();baseline?.close();console.log('OK virages 7.93 : droite et gauche rendus avec mêmes GPS, carrosserie dans la chaussée');
})().catch(e=>{console.error(e);process.exitCode=1;});
