'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');extra.push('tomtom767.js','city768.js','landmarks770.js','places770.js','road772.js','visits772.js','heat772.js');
(async()=>{
 const {loadImage}=require('@napi-rs/canvas');const t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.City768;
 const m=JSON.parse(fs.readFileSync(__dirname+'/../sources_assets/decor/atlas773.json')).rural773,im=await loadImage(__dirname+'/../sources_assets/decor/'+m.file);assert.equal(im.width,m.width);assert.equal(im.height,m.height);assert.deepEqual(JSON.parse(JSON.stringify(C.RECT.rural)),m.rects);C.A.rural.image=im;C.A.rural.ready=true;C.A.architecture.ready=true;
 for(const [lat,lon,g,cc,index]of [[48.46,7.48,{city:'Obernai',cp:'67210'},'fr',0],[47.2,4.2,{city:'Village',cp:'21000'},'fr',1],[43.7,5.4,{city:'Village',cp:'13100'},'fr',2],[45.92,6.87,{city:'Village',cp:'74400',reg:'Haute-Savoie'},'fr',3]]){
  w.__g=g;run(`loc={lat:${lat},lon:${lon},spd:25,acc:5,brg:0,ts:Date.now()};geoA=__g;geo47={cc:'${cc}',at:Date.now(),pos:{lat:loc.lat,lon:loc.lon}};`);
  for(const side of [-1,1]){let origin,draw;const point=(q,k)=>({x:480+260*q*k,y:180+266*q});const ctx={globalAlpha:1,save(){},restore(){},translate(x,y){origin={x,y}},scale(){},drawImage(...a){draw=a}};
   assert(C.building({c:ctx,scene:'village',type:'farm',s:120,id:2,x:480+side*100,y:340,W:960,HZ:180,BOT:446,P:point,night:false}));assert.deepEqual(draw.slice(1,5),m.rects[index]);assert.equal(origin.y,340);const width=draw[7];assert(side*(origin.x-side*width/2-point((340-180)/266,side*1.55).x)>=0,'ferme hors chaussée');assert(width<=120*1.46);
  }
 }
 C.A.rural.ready=false;C.A.architecture.ready=false;assert.equal(C.building({scene:'village',type:'farm'}),false,'repli du dessin si ressources absentes');assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK quatre fermes régionales, atlas, échelle, ancrage au sol et chaussée libre');
})().catch(e=>{console.error(e);process.exitCode=1;});
