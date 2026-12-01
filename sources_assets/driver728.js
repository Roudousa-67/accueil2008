/* Vue conducteur 7.28 : géométrie GPS et GPX local ; aucun itinéraire extrait de Waze. */
(()=>{'use strict';
 const VERSION='7.28',previousDraw=RoadDecor721.draw;
 let lastT=0,smooth=null,roadCache=null,gpxCache=null,gpxRaw=null,lastHeading=null,ringCache789=null,camera792=null;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function makePath(points,id='local'){
  const pts=[];let total=0;
  for(const p of points){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;const last=pts[pts.length-1],d=last?Math.hypot(p.x-last.x,p.y-last.y):0;if(last&&d<.02)continue;total+=d;pts.push({x:p.x,y:p.y,s:total});}
  if(pts.length<2||total<1)return null;
  function at(s){s=clamp(s,0,total);let lo=1,hi=pts.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(pts[mid].s<s)lo=mid+1;else hi=mid;}const a=pts[lo-1],b=pts[lo],u=(s-a.s)/(b.s-a.s);return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};}
  function pose(s){const p=at(s),a=at(Math.max(0,s-2)),b=at(Math.min(total,s+3)),n=Math.hypot(b.x-a.x,b.y-a.y)||1;return{...p,hx:(b.x-a.x)/n,hy:(b.y-a.y)/n};}
  return{pts,total,id,at,pose};
 }
 function nearest(path,p){let best=null;for(let i=1;i<path.pts.length;i++){const a=path.pts[i-1],b=path.pts[i],dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy,u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,0,1),x=a.x+u*dx,y=a.y+u*dy,d=Math.hypot(x-p.x,y-p.y);if(!best||d<best.distance)best={s:a.s+u*Math.sqrt(len2),distance:d,hx:dx/Math.sqrt(len2),hy:dy/Math.sqrt(len2)};}return best;}
 function geoPath(points,id){if(!Array.isArray(points)||points.length<2)return null;const origin=points[0],kx=111320*Math.cos(origin.lat*Math.PI/180),ky=111320;if(!Number.isFinite(kx)||Math.abs(origin.lat)>85)return null;const path=makePath(points.map(p=>({x:(p.lon-origin.lon)*kx,y:(p.lat-origin.lat)*ky})),id);if(path){path.project=p=>({x:(p.lon-origin.lon)*kx,y:(p.lat-origin.lat)*ky});path.unproject=p=>({lat:origin.lat+p.y/ky,lon:origin.lon+p.x/kx});}return path;}
 function parseGPX(xml){if(typeof xml!=='string'||xml.length>2000000||/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Fichier GPX non accepté.');const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw Error('XML GPX invalide.');if(doc.getElementsByTagNameNS('*','trkseg').length>1||doc.getElementsByTagNameNS('*','rte').length>1)throw Error('Importer un tracé GPX continu (un seul segment).');let nodes=Array.from(doc.getElementsByTagNameNS('*','trkpt'));if(!nodes.length)nodes=Array.from(doc.getElementsByTagNameNS('*','rtept'));if(nodes.length>10000)throw Error('Maximum : 10 000 points GPX.');if(nodes.some(n=>!n.hasAttribute('lat')||!n.hasAttribute('lon')||!n.getAttribute('lat').trim()||!n.getAttribute('lon').trim()))throw Error('Coordonnées GPX manquantes.');const points=nodes.map(n=>({lat:Number(n.getAttribute('lat')),lon:Number(n.getAttribute('lon'))}));if(points.length<2||points.some(p=>!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||Math.abs(p.lat)>85||Math.abs(p.lon)>180))throw Error('Points GPX invalides.');if(!geoPath(points,'test'))throw Error('Tracé trop court.');return points;}
 const demo=(()=>{let a=[];const add=(x,y)=>a.push({x:x*.6,y:y*.6});const line=(p,q)=>{for(let i=0;i<30;i++){const t=i/30;add(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)}};const bez=(p,q,r,s)=>{for(let i=0;i<60;i++){const t=i/60,u=1-t;add(u*u*u*p[0]+3*u*u*t*q[0]+3*u*t*t*r[0]+t*t*t*s[0],u*u*u*p[1]+3*u*u*t*q[1]+3*u*t*t*r[1]+t*t*t*s[1])}};
  line([0,0],[0,150]);bez([0,150],[0,190],[80,190],[80,230]);line([80,230],[80,250]);bez([80,250],[80,278],[108,284],[112.3,301.6]);for(let i=0;i<95;i++){const t=-Math.PI/8+(Math.PI*.875)*i/94;add(80+35*Math.cos(t),315+35*Math.sin(t))}bez([55.25,339.75],[35,319],[10,339],[-40,339]);line([-40,339],[-160,339]);add(-160,339);return makePath(a,'demo');})();
 function enabled(){return store.get('driver728On',true)!==false;}
 function mode(){return !enabled()?'classic':store.get('driver728Source','gps')==='gpx'?'gpx':'gps';}
 function bearing(){
  if(Number.isFinite(loc.brg)&&loc.brg>=0&&loc.brg<360){lastHeading={rad:loc.brg*Math.PI/180,at:Date.now(),lat:loc.lat,lon:loc.lon};return lastHeading.rad;}
  if(lastHeading&&Date.now()-lastHeading.at<30000&&hav(loc.lat,loc.lon,lastHeading.lat,lastHeading.lon)<.1)return lastHeading.rad;
  return null;
 }
 let ringsNetwork789=null;
 function mappedRings(){
  if(ringsNetwork789?.ref===Road723.cache&&ringsNetwork789.at===Road723.at)return ringsNetwork789.rings;
  const ways=Road723.cache.filter(w=>w.tags&&/^(roundabout|circular)$/.test(w.tags.junction)&&Array.isArray(w.geometry)&&w.geometry.length>=2&&w.geometry.every(Place710.valid)),used=new Set(),rings=[];
  const close=(a,b)=>hav(a.lat,a.lon,b.lat,b.lon)*1000<1;
  for(const way of ways){if(used.has(way.id))continue;let g=way.geometry.slice(),ids=[way.id];used.add(way.id);
   for(let n=0;n<80&&!close(g[0],g[g.length-1]);n++){
    const end=g[g.length-1],next=ways.filter(w=>!used.has(w.id)&&(Number(w.tags.layer)||0)===(Number(way.tags.layer)||0)&&close(end,w.geometry[0]));
    if(next.length!==1)break;const w=next[0];used.add(w.id);ids.push(w.id);g.push(...w.geometry.slice(1));
   }
   if(g.length>=4&&close(g[0],g[g.length-1])){g[g.length-1]=g[0];rings.push({...way,ids,geometry:g});}
  }
  ringsNetwork789={ref:Road723.cache,at:Road723.at,rings};return rings;
 }
 function connectedGeometry(match,heading){
  let points=match.geometry.slice();if(points.length<2)return null;
  const path=geoPath(points,'direction');if(!path)return null;const snap=nearest(path,path.project(loc));
  const reversed=snap.hx*Math.sin(heading)+snap.hy*Math.cos(heading)<0;
  if(reversed)points.reverse();
  const seen=new Set([match.id]),cache=Array.isArray(Road723.cache)?Road723.cache:[];
  const near=(a,b)=>hav(a.lat,a.lon,b.lat,b.lon)<.002;
  // Closed ways (including roundabouts) keep one extra lap available.
  const full=mappedRings().find(w=>w.ids.includes(match.id));
  if(full){let g=full.geometry.slice(0,-1);if(reversed)g.reverse();const index=g.findIndex(p=>near(points[0],p));if(index>=0){g=g.slice(index).concat(g.slice(0,index));g.push(g[0]);return g.concat(g.slice(1));}}
  if(near(points[0],points[points.length-1]))return points.concat(points.slice(1));
  for(let step=0;step<8&&points.length<10000;step++){
   const end=points[points.length-1],candidates=[];
   for(const way of cache){
    if(seen.has(way.id)||!Array.isArray(way.geometry)||way.geometry.length<2||!way.tags||!way.tags.highway)continue;
    let g=way.geometry;
    if(near(end,g[0])&&way.tags.oneway!=='-1')candidates.push({id:way.id,g});
    else if(near(end,g[g.length-1])&&!['yes','1'].includes(way.tags.oneway))candidates.push({id:way.id,g:g.slice().reverse()});
   }
   // Un anneau fermé peut rejoindre l'entrée sur n'importe lequel de ses sommets.
   const rings=mappedRings().filter(w=>!w.ids.some(id=>seen.has(id)));
   const connected=rings.map(w=>({w,i:w.geometry.slice(0,-1).findIndex(p=>near(end,p))})).filter(x=>x.i>=0);
   if(connected.length===1){const {w,i}=connected[0],g=w.geometry.slice(0,-1),rotated=g.slice(i).concat(g.slice(0,i));rotated.push(rotated[0]);points.push(...rotated.slice(1));return points;}
   // At a fork we do not guess which exit Waze will take.
   // Une continuation principale unique et une bretelle ne coupent pas la vue avant la sortie.
   // Le GPS choisira ensuite la bretelle si la voiture l'emprunte.
   if(candidates.length>1&&/^(motorway|trunk)$/.test(match.tags?.highway)){
    const main=candidates.filter(x=>cache.find(w=>w.id===x.id)?.tags?.highway===match.tags.highway);
    const others=candidates.filter(x=>!main.includes(x));
    if(main.length===1&&others.every(x=>/^(motorway_link|trunk_link)$/.test(cache.find(w=>w.id===x.id)?.tags?.highway)))candidates.splice(0,candidates.length,main[0]);
   }
   if(candidates.length!==1)break;
   const candidate=candidates[0];seen.add(candidate.id);points.push(...candidate.g.slice(1));
   if(near(candidate.g[0],candidate.g[candidate.g.length-1]))break;
  }
  return points;
 }
 function selectGeometry(){
  if(!window.Road723||!Road723.fresh()||!Road723.match||Date.now()-Road723.at>30*60000)return null;
  const match=Road723.match;if(!Array.isArray(match.geometry))return null;
  const heading=bearing();if(heading===null)return null;
  const directionPath=geoPath(match.geometry,'orient');if(!directionPath)return null;
  const snap=nearest(directionPath,directionPath.project(loc));if(!snap)return null;
  const rev=snap.hx*Math.sin(heading)+snap.hy*Math.cos(heading)<0;
  const key=String(match.id)+'|'+Road723.at+'|'+rev;
  if(!roadCache||roadCache.key!==key){const points=connectedGeometry(match,heading),path=points&&geoPath(points,key);if(!path)return null;roadCache={key,path};}
  return roadCache.path;
 }
 function sample(T,preview=false){const m=preview?'demo':mode();if(m==='classic')return{fallback:true,label:''};
  if(m==='demo'){const s=8+((T*13.5)%Math.max(1,demo.total-32));return{path:demo,s,kind:'demo',band:true,label:'Aperçu fictif'};}
  if(!Place710.valid(loc)||!Number.isFinite(loc.ts)||Date.now()-loc.ts<0||Date.now()-loc.ts>5000||!Number.isFinite(loc.acc)||loc.acc<0||loc.acc>60)return{fallback:true,label:'GPS précis et récent nécessaire'};
  let path;if(m==='gps')path=selectGeometry();else{const raw=store.get('driver728GPX',null);if(raw!==gpxRaw){gpxRaw=raw;gpxCache=raw?geoPath(raw,'gpx'):null;}path=gpxCache;}
  if(!path)return{fallback:true,label:m==='gpx'?'importe un GPX dans les paramètres':'Route GPS indisponible ou cap inconnu'};
  const snap=nearest(path,path.project(loc));if(!snap||snap.distance>40)return{fallback:true,label:'hors du tracé, guidage Waze à consulter'};
  if(m==='gpx'&&Number.isFinite(loc.brg)&&loc.brg>=0&&((curSpeed()||{}).v||0)>5){const rad=loc.brg*Math.PI/180;if(snap.hx*Math.sin(rad)+snap.hy*Math.cos(rad)<-.35)return{fallback:true,label:'tracé GPX dans l’autre sens'};}
  if(path.total-snap.s<10)return{fallback:true,label:'fin du tracé disponible'};
  const prediction=clamp((Date.now()-loc.ts)/1000,0,1)*Math.max(0,((curSpeed()||{}).v||0))/3.6,target=clamp(snap.s+prediction,0,path.total-1),dt=clamp(T-lastT,0,.2);lastT=T;
  if(!smooth||smooth.id!==path.id||Math.abs(smooth.s-target)>30)smooth={id:path.id,s:target};else smooth.s+=(target-smooth.s)*Math.min(1,dt*7);
  return{path,s:smooth.s,band:m==='gpx',kind:m,label:m==='gpx'?'Tracé GPX local':'Route GPS'};
 }
 function polygon(c,pts,color){if(pts.some(p=>!p))return;c.fillStyle=color;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();}
 function stroke(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();let started=false;for(const p of pts){if(!p){started=false;continue;}if(started)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);started=true;}c.stroke();}
 const random=n=>{const v=Math.sin(n*127.13+7.7)*35873;return v-Math.floor(v);};
 function roundabout(path){
  if(!window.Road723||!Road723.fresh()||Date.now()-Road723.at>30*60000||!path.project)return null;
  const select=items=>{const here=path.project(loc);return items.map(r=>({...r,distance:Math.hypot(here.x-r.center.x,here.y-r.center.y)})).filter(r=>r.distance<=r.radius+110).sort((a,b)=>a.distance-b.distance)[0]||null;};
  const key=path.id+'|'+Road723.at;if(ringCache789?.key===key&&ringCache789.ref===Road723.cache)return select(ringCache789.items);
  const candidates=[];
  for(const way of mappedRings()){
   const g=way.geometry;if(!way.tags||!/^(roundabout|circular)$/.test(way.tags.junction)||!Array.isArray(g)||g.length<4||g.some(p=>!Place710.valid(p)))continue;
   if(hav(g[0].lat,g[0].lon,g[g.length-1].lat,g[g.length-1].lon)*1000>1)continue;
   const pts=g.slice(0,-1).map(path.project),center={x:pts.reduce((a,p)=>a+p.x,0)/pts.length,y:pts.reduce((a,p)=>a+p.y,0)/pts.length},radii=pts.map(p=>Math.hypot(p.x-center.x,p.y-center.y)),radius=radii.reduce((a,b)=>a+b)/radii.length;
   if(radius<6||radius>130||Math.min(...radii)<5)continue;
   const here=path.project(loc),distance=Math.hypot(here.x-center.x,here.y-center.y);
   const radial=offset=>pts.map(p=>{const r=Math.hypot(p.x-center.x,p.y-center.y),k=Math.max(1,r+offset)/r;return{x:center.x+(p.x-center.x)*k,y:center.y+(p.y-center.y)*k};});
   const level=Number(way.tags.layer)||0;
   const branches=Road723.cache.filter(w=>!way.ids.includes(w.id)&&w.tags?.highway&&(Number(w.tags.layer)||0)===level&&Array.isArray(w.geometry)&&w.geometry.every(Place710.valid)&&w.geometry.some(p=>g.some(v=>hav(p.lat,p.lon,v.lat,v.lon)*1000<1.5))).map(w=>({id:w.id,points:w.geometry.map(path.project)}));
   candidates.push({id:way.id,center,radius,distance,outer:radial(1.8),inner:radial(-5.4),branches});
  }ringCache789={key,ref:Road723.cache,items:candidates};return select(candidates);
 }
 function draw(cv,T,travel,speed){
  const preview=!!cv.closest('[data-driver728-preview]'),state=sample(T,preview),w=cv.clientWidth,h=cv.clientHeight;
  if(!w||!h)return;
  cv.dataset.driverFallback=state.fallback?'1':'0';
  if(state.fallback){cv.driver793=null;if(window.Vehicle793)Vehicle793.reset();cv.dataset.driverNetwork792='0';camera792=null;cv.driverYaw789=null;cv.dataset.driverRoundabout='';Driver728.lastRoundabout=null;previousDraw(cv,T,travel,speed);cv.dataset.driverStatus=state.label;return;}
  const ratio=Math.min(1.25,window.devicePixelRatio||1);if(cv.width!==Math.round(w*ratio)||cv.height!==Math.round(h*ratio)){cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);}
  const c=cv.getContext('2d');if(!c)return;
  cv.dataset.driverStatus=state.kind==='gpx'?'Tracé GPX local, indépendant de Waze':'Route cartographiée, sans itinéraire Waze';
  const W=960,H=480,path=state.path,s=state.s,kind=roadKind(),night=!!kind.night,scene=roadScene(),highway=scene==='autoroute';
  const network792=state.kind==='gps'&&window.Network792?Network792.prepare(path,s,scene):null,environment792=window.Season792?Season792.state(kind):null,pose792=path.pose(s),lane792=network792?.laneOffset||0;
  cv.dataset.driverNetwork792=network792?'1':'0';
  const hz=network792?100:165,focal=network792?440:470,eye=network792?18:5.5,cameraBack792=network792?30:10;
  const vehicle793=network792&&window.Vehicle793?Vehicle793.update({path,s,network:network792,T}):null;
  const ego={...pose792,x:pose792.x+pose792.hy*lane792,y:pose792.y-pose792.hx*lane792};
  if(vehicle793){ego.x=vehicle793.p.x;ego.y=vehicle793.p.y;ego.hx=Math.sin(vehicle793.camera);ego.hy=Math.cos(vehicle793.camera);}
  else if(network792){const angle=Math.atan2(ego.hx,ego.hy),dt=camera792?T-camera792.t:0;let heading=angle;if(camera792&&dt>0&&dt<1){const delta=Math.atan2(Math.sin(angle-camera792.angle),Math.cos(angle-camera792.angle));heading=camera792.angle+delta*(1-Math.exp(-dt*9));}camera792={angle:heading,t:T};ego.hx=Math.sin(heading);ego.hy=Math.cos(heading);}else camera792=null;
  c.setTransform(w*ratio/W,0,0,h*ratio/H,0,0);
  const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,night?'#0d1c30':'#79b5d2');sky.addColorStop(1,night?'#344458':'#d9e3dc');c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.fillStyle=night?'#253c30':scene==='ville'?'#a4b2a4':'#83a36e';c.fillRect(0,hz,W,H-hz);
  if(window.Season792)Season792.background({c,W,H,hz,T,scene,night,wx:kind.wx,environment792});
  const project=(p,height=0)=>{const dx=p.x-ego.x,dy=p.y-ego.y,z=dx*ego.hx+dy*ego.hy+cameraBack792;if(z<3)return null;return{x:W*.5+(dx*ego.hy-dy*ego.hx)*focal/z,y:hz+(eye-height)*focal/z,z};};
  const ring=state.kind==='gps'?roundabout(path):null;cv.dataset.driverRoundabout=ring?String(ring.id):'';
  const clipped=pts=>{
   const depth=p=>(p.x-ego.x)*ego.hx+(p.y-ego.y)*ego.hy+cameraBack792;const out=[];
   for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],za=depth(a),zb=depth(b);if(za>=3.01)out.push(a);if((za>=3.01)!==(zb>=3.01)){const u=(3.01-za)/(zb-za);out.push({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});}}
   return out.map(p=>project(p)).filter(Boolean);
  };
  const ground=(pts,col)=>{const pp=clipped(pts);if(pp.length>=3)polygon(c,pp,col);};
  const groundEdge=(pts,col,width)=>{const pp=clipped(pts);if(pp.length>=3)stroke(c,pp.concat(pp[0]),col,width);};
  const offset=(v,k)=>{const p=path.pose(v);return{x:p.x+p.hy*k,y:p.y-p.hx*k};};
  const point=(v,k,height=0)=>project(offset(clamp(v,0,path.total),k),height),far=Math.min(path.total-.1,s+220),near=Math.max(0,s-6);
  const patch=(a,b,k0,k1,col)=>polygon(c,[point(a,k0),point(a,k1),point(b,k1),point(b,k0)],col);
  // Fields, pavements and carriageways use the same curved ground projection.
  if(window.Detail791)Detail791.fields({c,point,far,s,night,focal,scene,W,environment792});
  else if(scene==='campagne'||highway){for(let v=Math.floor(far/60)*60;v>=near-60;v-=60)for(const side of [-1,1]){
   const a=Math.max(near,v),b=Math.min(far,v+55);if(a>=b)continue;const stage=((Math.floor(v/60)+(side===1?1:0))%4+4)%4,k0=side*(highway?15:7),k1=side*50;
   patch(a,b,k0,k1,night?['#3b332c','#37482f','#3d5131','#4c5032'][stage]:['#9c7f58','#8b985b','#73914a','#b0a25a'][stage]);
   for(let j=0;j<18;j++){const k=k0+(k1-k0)*j/18;stroke(c,[point(a,k),point(b,k)],night?'#192b2244':'#6a593f77',.8);}
   if(stage>0)for(let z=a+3;z<b;z+=8)for(let j=0;j<12;j++){const k=k0+(k1-k0)*(j+.5)/12,p=point(z,k);if(!p||p.x<0||p.x>W)continue;const ph=(stage===1?.15:stage===2?.6:1.15)*focal/p.z;stroke(c,[p,{x:p.x,y:p.y-ph}],night?'#4e6b38':'#597f34',Math.max(.5,18/p.z));if(stage===3){c.fillStyle=night?'#b1a458':'#dfbd42';c.beginPath();c.arc(p.x,p.y-ph,Math.max(1,35/p.z),0,7);c.fill();}}
  }}
  if(!network792&&(scene==='ville'||scene==='village'))for(let v=far;v>near;v-=3){const a=Math.max(near,v-3);patch(a,v,-8,-5.5,night?'#5a6968':'#c1c4b7');patch(a,v,1.9,4.5,night?'#5a6968':'#c1c4b7');}
  if(ring&&!network792){
   for(const branch of ring.branches)for(let i=1;i<branch.points.length;i++){
    const a=branch.points[i-1],b=branch.points[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<.1)continue;const nx=(b.y-a.y)/len*3.6,ny=-(b.x-a.x)/len*3.6;
    ground([{x:a.x+nx,y:a.y+ny},{x:b.x+nx,y:b.y+ny},{x:b.x-nx,y:b.y-ny},{x:a.x-nx,y:a.y-ny}],night?'#26313b':'#6d7b79');
   }
   ground(ring.outer,night?'#26313b':'#6d7b79');
  }
  const api791={c,point,project,ground,path,s,far,ring,scene,night,W,focal,T,ego,kind:state.kind,network792,environment792,map792:!!network792,cameraBack792};
  if(network792)Network792.ground(api791);
  else if(window.Works791)Works791.ground(api791);
  if(!network792)for(let v=far;v>near;v-=2){const a=Math.max(near,v-2.12);patch(a,v,-5.4,1.8,environment792?.road||(night?'#26313b':'#6d7b79'));if(highway){patch(a,v,-13.2,-6.2,night?'#26313b':'#6d7b79');patch(a,v,-6.2,-5.4,night?'#3b4b38':'#8a9e74');}if(state.band)patch(a,v,-.6,.6,night?'#7452c6':'#8257dc');}
  if(ring){
   if(!network792)ground(ring.inner,night?'#364936':'#7f9b61');
   if(!network792)groundEdge(ring.inner,night?'#b4beb1':'#dedfca',4);if(!network792)groundEdge(ring.outer,night?'#9caeaa':'#d7e1d7',1.8);
   // L'îlot central garde la géométrie de l'anneau cartographié ; il n'est pas posé sur la voie.
   Driver728.lastRoundabout={id:ring.id,radius:ring.radius,branches:ring.branches.length,egoRadius:Math.hypot(ego.x-ring.center.x,ego.y-ring.center.y)};
  }else Driver728.lastRoundabout=null;
  const edges=highway?[-13.2,-6.2,-5.4,1.8]:[-5.4,1.8];
  if(!network792)for(const k of edges){const pts=[];for(let v=near;v<=far;v+=2)pts.push(point(v,k));stroke(c,pts,night?'#c1cdb7':'#e5ead7',1.7);}
  if(!network792)for(let v=Math.floor(near/9)*9;v<far-4;v+=9)for(const k of highway?[-9.7,-1.8]:[-1.8])stroke(c,[point(v,k),point(v+3,k)],night?'#c4cdb5':'#e8ebd9',1.4);
  if(window.Works791)Works791.edges(api791);
  else if(highway)for(const k of [-13.6,-5.8,2.3]){const rail=[];for(let v=near;v<far;v+=3)rail.push(point(v,k,.7));stroke(c,rail,night?'#84959e':'#b9c7c5',2);for(let v=Math.floor(near/8)*8;v<far;v+=8)stroke(c,[point(v,k),point(v,k,.8)],'#82969a',1);}
  if(window.Season792)Season792.surface(api791);
  if(window.Roadside790)Roadside790.draw(api791);
  else {
  // Illustrative roadside scenery. Its locations are not actual buildings or hazards.
  for(let v=Math.floor(far/30)*30;v>near;v-=30)for(const side of [-1,1]){
   const id=Math.floor(v/30)*3+(side>0?1:0),k=side*(highway?18:scene==='ville'?11:9)+side*random(id)*3,foot=point(v,k);if(!foot||foot.z<7||foot.x< -120||foot.x>W+120)continue;
   const scale=focal/foot.z;
   if(ring){const spot=offset(v,k),rr=Math.hypot(spot.x-ring.center.x,spot.y-ring.center.y);if(rr<ring.radius+6)continue;}
   if(scene==='foret'||scene==='campagne'||highway&&id%4!==0){
    if(window.City768?.A.trees?.ready){const height=(scene==='foret'?8:6)+random(id)*2,index=((id%City768.RECT.trees.length)+City768.RECT.trees.length)%City768.RECT.trees.length;City768.stamp({c,night},'trees',index,foot.x,foot.y,height*scale);continue;}
    c.fillStyle=night?'#74664c':'#80684b';c.fillRect(foot.x-.15*scale,foot.y-4*scale,.3*scale,4*scale);
    const height=(scene==='foret'?7:4)+random(id)*3,top=point(v,k,height);if(!top)continue;
    c.fillStyle=night?'#254735':'#548349';c.beginPath();c.ellipse(foot.x,top.y+height*scale*.35,2.2*scale,height*scale*.45,0,0,7);c.fill();
    if(scene==='foret'&&id%5===0){c.fillStyle=night?'#1e3b31':'#447448';polygon(c,[{x:foot.x,y:top.y-1.5*scale},{x:foot.x-2.4*scale,y:foot.y-scale},{x:foot.x+2.4*scale,y:foot.y-scale}],c.fillStyle);}
   }else{
    const floors=scene==='ville'?4+Math.abs(id%7):2,height=floors*2.9,roof=point(v,k,height);if(!roof)continue;const bw=(scene==='ville'?6:5)*scale;
    c.fillStyle=night?'#354957':id%2?'#c6c8b8':'#a9babc';c.fillRect(foot.x-bw/2,roof.y,bw,foot.y-roof.y);
    c.fillStyle=night?'#293c48':'#8d9fa3';polygon(c,[{x:foot.x+bw/2,y:roof.y},{x:foot.x+bw*.66,y:roof.y+scale},{x:foot.x+bw*.66,y:foot.y},{x:foot.x+bw/2,y:foot.y}],c.fillStyle);
    if(scene!=='ville')polygon(c,[{x:foot.x-bw*.58,y:roof.y},{x:foot.x,y:roof.y-2*scale},{x:foot.x+bw*.58,y:roof.y}],night?'#5c4843':'#ac6e53');
    for(let row=0;row<floors;row++)for(let col=0;col<3;col++){c.fillStyle=night&&random(id*20+row*3+col)>.6?'#eed396':night?'#192e3e':'#6f919e';c.fillRect(foot.x-bw*.39+col*bw*.28,roof.y+scale*(.7+row*2.8),bw*.15,1.2*scale);}
   }
   if((scene==='ville'||scene==='village')&&id%2===0){const k=side*(side>0?3.2:6.8),base=point(v,k),top=point(v,k,7);if(base&&top){stroke(c,[base,top,{x:top.x-side*scale,y:top.y}],night?'#82969e':'#849a9e',1.8);if(night){c.fillStyle='#ffe7a68a';c.beginPath();c.arc(top.x-side*scale,top.y,1.7*scale,0,7);c.fill();}}}
  }
  }
  if(night){const g=c.createRadialGradient(W*.5,H*.68,5,W*.5,H*.68,165);g.addColorStop(0,'#fff0b92b');g.addColorStop(1,'#fff0b900');c.fillStyle=g;c.fillRect(W*.5-180,H*.33,360,H*.67);}
  if(window.Season792)Season792.foreground({...api791,H,hz});
  else if(/^(pluie|orage|neige)$/.test(kind.wx))for(let i=0;i<65;i++){const x=random(i+33)*W,y=((random(i+71)*H+T*(kind.wx==='neige'?13:180))%H);if(kind.wx==='neige'){c.fillStyle='#f2f3eaaa';c.beginPath();c.arc(x,y,1+random(i)*1.8,0,7);c.fill();}else stroke(c,[{x,y},{x:x-3,y:y+10+random(i)*7}],'#d4e6ef77',1);}
  if(network792){c.save();c.font='10px sans-serif';c.textAlign='left';c.fillStyle=night?'#dae5e2':'#365650';c.fillText('© OpenStreetMap',8,H-6);c.restore();}
  // The lane around the ego position is 3.6 m wide at its contact point.
  const left=point(s,network792?lane792-network792.laneWidth/2:-1.8),right=point(s,network792?lane792+network792.laneWidth/2:1.8);
  const ahead=path.pose(Math.min(path.total,s+9)),bend=Math.atan2(ahead.hx*ego.hy-ahead.hy*ego.hx,ahead.hx*ego.hx+ahead.hy*ego.hy);cv.driverYaw789=clamp(bend*180/Math.PI,network792?-55:-20,network792?55:20);
  cv.driver793=vehicle793?{...vehicle793,width:Math.min(w*.62,h*.60*503/300,4.2*focal/cameraBack792*w/W*(Math.max(28,Math.min(62,Number(store.get('carScale730',44))||44))/44))}:null;
  if(vehicle793){const contact=project(vehicle793.p);cv.driverYaw789=vehicle793.yaw;RoadCar731.place(cv,contact.x/W,contact.y/H,network792.laneWidth*focal/cameraBack792/W);}
  else RoadCar731.place(cv,(left.x+right.x)/(2*W),(left.y+right.y)/(2*H),(right.x-left.x)/W*(network792?1.18:1));
  c.setTransform(1,0,0,1,0,0);
 }
 function setEnabled(v){store.set('driver728On',!!v);smooth=null;RoadFX718.frames.clear();render();RoadLoop725.invalidate();}
 function setSource(v){if(!['gps','gpx'].includes(v))return;store.set('driver728Source',v);smooth=null;render();RoadLoop725.invalidate();}
 function loadGPX(xml){const points=parseGPX(xml);store.set('driver728GPX',points);gpxRaw=null;gpxCache=null;store.set('driver728On',true);setSource('gpx');toast(points.length+' points GPX chargés sur le poste.');return points.length;}
 function clearGPX(){store.set('driver728GPX',null);gpxRaw=null;gpxCache=null;setSource('gps');}
 window.Driver728={mappedRings,roundabout,lastRoundabout:null,VERSION,enabled,mode,setEnabled,setSource,parseGPX,loadGPX,clearGPX,makePath,nearest,geoPath,connectedGeometry,sample,draw,preview:false};
 const resize789=RoadCar731.resize;RoadCar731.resize=function(cv){resize789.call(this,cv);const car=cv.parentNode?.querySelector('[data-car360]');if(car&&window.Vehicle793&&(!cv.driver793||(typeof carDrag!=='undefined'&&carDrag)))Vehicle793.sprite(car,null);if(!car||!Number.isFinite(cv.driverYaw789)||(typeof carDrag!=='undefined'&&carDrag))return;const index=12+Math.round(cv.driverYaw789/15);car.style.backgroundPosition=(index/23*100).toFixed(3)+'% 0';if(window.Vehicle793)Vehicle793.sprite(car,cv.driver793);};
 RoadDecor721.draw=draw;
})();
