'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');extra.push('tomtom767.js','city768.js','landmarks770.js','places770.js','road772.js','visits772.js','heat772.js');
extra.push('village774.js');
extra.splice(extra.indexOf('village774.js'),0,'volumes775.js');
(async()=>{
 const {loadImage}=require('@napi-rs/canvas'),t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.City768,H=w.HouseVolume775;
 for(const [a,f]of [['architecture','architecture768.webp'],['houses774','houses774.webp']]){C.A[a].image=await loadImage(__dirname+'/../sources_assets/decor/'+f);C.A[a].ready=true;}
 const cv=w.document.createElement('canvas');cv.width=960;cv.height=480;const c=cv.getContext('2d'),point=(z,k,h=0)=>{const q=50/(z+50);return[480+240*q*k,180+266*q-h*q]},api={c,W:960,TOP:54,HZ:180,BOT:446,scene:'village',night:false,t:1,d:0,z:60,id:1,sg:1,worldQ:z=>50/(z+50),blockPoint:point};
 const area=pts=>Math.abs(pts.reduce((n,p,i)=>{const b=pts[(i+1)%pts.length];return n+p.x*b.y-b.x*p.y},0)/2);
 for(const family of Object.keys(H.MATERIAL))for(const sg of [-1,1])for(const joined of [true,false]){
  const a={...api,sg},g=H.geometry(a,family,joined),r=C.RECT[w.Village774.houseRef(family).asset][w.Village774.houseRef(family).index];
  assert(g.depth>1&&area(g.front)>10&&area(g.side)>10,'deux murs distincts avec profondeur');assert(g.roofs.every(p=>area(p)>10),'plans de toiture non aplatis');assert(g.thickness>=5,'épaisseur des rives');assert(g.footprint.every(p=>sg*p.k>=1.64),'toute la construction reste hors chaussée');assert(g.footprint.every(p=>p.h===0),'pieds sur le même sol projeté');
  const crop=H.crop(r,family);assert(crop[2]<r[2]*.7&&crop[3]<r[3]*.7,'seul le matériau de la façade est utilisé, pas une maison complète');
  c.clearRect(0,0,960,480);assert(H.draw(a,{family,ref:w.Village774.houseRef(family),joined}));assert(c.getImageData(0,0,960,120).data.every(v=>v===0),'pas de rectangle plein dans le ciel');assert(c.getImageData(0,120,960,360).data.some(v=>v!==0),'volume effectivement dessiné');
  if(joined){const next=H.geometry({...a,z:92},family,true),end=g.front.find(p=>p.z===92&&p.h===0),start=next.front.find(p=>p.z===92&&p.h===0);assert.deepEqual([end.x,end.y],[start.x,start.y],'voisins mitoyens joints au sol');}
 }
 c.clearRect(0,0,960,480);H.draw(api,{family:'timber',ref:w.Village774.houseRef('timber'),joined:true});const day=Buffer.from(c.getImageData(0,0,960,480).data);c.clearRect(0,0,960,480);H.draw({...api,night:true},{family:'timber',ref:w.Village774.houseRef('timber'),joined:true});const night=Buffer.from(c.getImageData(0,0,960,480).data);assert(!day.equals(night),'matériaux et faces assombris la nuit');
 assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK volumes de maisons : 8 matériaux, 2 côtés, murs/toits distincts, profondeur, joints, sol, ciel libre et nuit');
})().catch(e=>{console.error(e);process.exitCode=1;});
