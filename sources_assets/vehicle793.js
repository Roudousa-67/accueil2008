/* Trajectoire de la voiture indépendante de la caméra, sans choix de branche anticipé. */
(()=>{'use strict';
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const CONTACT=[256,260,263,260,253,243,231,243,254,260,263,260,253,260,263,260,254,243,231,243,253,260,263,260];
 let previous=null;
 const point=(p,h,k)=>({x:p.x+h.y*k,y:p.y-h.x*k});
 const unit=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,L=Math.hypot(x,y)||1;return {x:x/L,y:y/L};};
 function bezier(points,u){
  let ps=points.map(p=>({...p}));for(let n=ps.length-1;n>0;n--)for(let i=0;i<n;i++)ps[i]={x:ps[i].x*(1-u)+ps[i+1].x*u,y:ps[i].y*(1-u)+ps[i+1].y*u};
  const d=points.slice(1).map((p,i)=>({x:p.x-points[i].x,y:p.y-points[i].y}));let tangent=d;if(d.length>1)for(let n=d.length-1;n>0;n--)for(let i=0;i<n;i++)tangent[i]={x:tangent[i].x*(1-u)+tangent[i+1].x*u,y:tangent[i].y*(1-u)+tangent[i+1].y*u};
  const L=Math.hypot(tangent[0].x,tangent[0].y)||1;return {...ps[0],hx:tangent[0].x/L,hy:tangent[0].y/L};
 }
 function lanePose(path,s,lane,width,ring=false){
  if(ring){const p=path.pose(s);return {...p,x:p.x+p.hy*lane,y:p.y-p.hx*lane};}
  const pts=path.pts;let lo=1,hi=pts.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(pts[mid].s<s)lo=mid+1;else hi=mid;}
  for(const i of [lo-1,lo]){
   if(i<=0||i>=pts.length-1)continue;const p=pts[i],a=pts[i-1],b=pts[i+1],h0=unit(a,p),h1=unit(p,b),dot=h0.x*h1.x+h0.y*h1.y;
   if(dot>.997||dot<-.8)continue;
   const trim=Math.min((p.s-a.s)*.35,(b.s-p.s)*.35,Math.max(1.4,width*.625));if(trim<.15||s<p.s-trim||s>p.s+trim)continue;
   const n0={x:h0.y,y:-h0.x},n1={x:h1.y,y:-h1.x},L=Math.hypot(n0.x+n1.x,n0.y+n1.y)||1,n={x:(n0.x+n1.x)/L,y:(n0.y+n1.y)/L},d=n.x*n0.x+n.y*n0.y;
   const m=clamp(lane/Math.max(.25,d),-width,width),control={x:p.x+n.x*m,y:p.y+n.y*m};
   const start=point({x:p.x-h0.x*trim,y:p.y-h0.y*trim},h0,lane),end=point({x:p.x+h1.x*trim,y:p.y+h1.y*trim},h1,lane);
   return bezier([start,control,end],(s-p.s+trim)/(trim*2));
  }
  const h=unit(pts[lo-1],pts[lo]),p=point(path.at(s),h,lane);return {...p,hx:h.x,hy:h.y};
 }
 function nearestSafe(model,p){
  let best=null;for(const road of model.roads)for(let i=1;i<road.points.length;i++){
   const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;if(!L2)continue;
   const u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/L2,0,1),x=a.x+u*dx,y=a.y+u*dy,d=Math.hypot(p.x-x,p.y-y),radius=Math.max(.15,road.width/2-.95),outside=d-radius;
   if(!best||outside<best.outside)best={x,y,d,radius,outside};
  }return best;
 }
 const inside=(model,p)=>{const n=nearestSafe(model,p);return !!n&&n.outside<=.035;};
 function connected(model,oldId,newId,p,q){
  const a=model.roads.find(r=>r.id===oldId),b=model.roads.find(r=>r.id===newId);return !!a&&!!b&&a.points.some(x=>Math.hypot(x.x-p.x,x.y-p.y)<11&&Math.hypot(x.x-q.x,x.y-q.y)<11&&b.points.some(y=>Math.hypot(x.x-y.x,x.y-y.y)<.8));
 }
 function update({path,s,network,T}){
  const roadId=Road723.match.id,round=/^(roundabout|circular)$/.test(Road723.match.tags?.junction||''),target=lanePose(path,s,network.laneOffset,network.width,round),dt=previous?T-previous.t:0;
  let pose=target,transition=previous?.transition||null,old=previous&&path.project(previous.geo),oldHeading=previous?.heading;
  const continuous=previous&&dt>0&&dt<1&&Math.hypot(target.x-old.x,target.y-old.y)<18;
  if(!continuous)transition=null;
  else if(previous.roadId!==roadId){
   transition=null;const turn=Math.abs(angle(Math.atan2(target.hx,target.hy),oldHeading));
   if(turn>.2&&turn<2.7&&connected(network,previous.roadId,roadId,old,target)&&inside(network,old)){
    const speed=Math.max(0,Number(curSpeed()?.v)||0)/3.6,span=clamp(speed*.8,3,7),endS=Math.min(path.total-.1,s+span),end=lanePose(path,endS,network.laneOffset,network.width,round);
    for(const factor of [1,.6,.25,0]){
     const h=Math.min(2.8,Math.hypot(end.x-old.x,end.y-old.y)*.4)*factor;
     const controls=[old,{x:old.x+Math.sin(oldHeading)*h,y:old.y+Math.cos(oldHeading)*h},{x:end.x-end.hx*h,y:end.y-end.hy*h},end];
     if(Array.from({length:25},(_,i)=>bezier(controls,i/24)).every(p=>inside(network,p))){transition={roadId,controls:controls.map(path.unproject),start:path.unproject(path.at(s)),end:path.unproject(path.at(endS))};break;}
    }
   }
  }
  if(transition&&transition.roadId===roadId){
   const start=Driver728.nearest(path,path.project(transition.start)).s,end=Driver728.nearest(path,path.project(transition.end)).s,u=clamp((s-start)/Math.max(.2,end-start),0,1);
   pose=bezier(transition.controls.map(path.project),u);if(u>=1)transition=null;
  }
  if(!inside(network,pose)){
   const safe=nearestSafe(network,pose);if(safe&&safe.d>.0001){const k=Math.max(0,safe.radius-.02)/safe.d;pose={...pose,x:safe.x+(pose.x-safe.x)*k,y:safe.y+(pose.y-safe.y)*k};}
  }
  let heading=Math.atan2(pose.hx,pose.hy),camera=heading;
  if(continuous){const delta=angle(heading,previous.camera),step=clamp(delta*(1-Math.exp(-dt*3.5)),-1.8*dt,1.8*dt);camera=previous.camera+step;}
  previous={geo:path.unproject(pose),heading,camera,roadId,t:T,transition};
  const yaw=angle(heading,camera)*180/Math.PI,u=((12+yaw/15)%24+24)%24,frame=Math.floor(u);
  const result={p:pose,heading,camera,yaw,frame0:frame,frame1:(frame+1)%24,blend:u-frame,groundPixel:CONTACT[frame]*(1-(u-frame))+CONTACT[(frame+1)%24]*(u-frame),transition:!!transition,onRoad:inside(network,pose)};
  Vehicle793.last=result;return result;
 }
 function reset(){previous=null;Vehicle793.last=null;}
 function sprite(car,state){
  let base=car.querySelector('[data-turn793-base]'),layer=car.querySelector('[data-turn793-frame]');
  if(!state||(typeof carDrag!=='undefined'&&carDrag)){
   if(base)base.remove();if(layer)layer.remove();if(car.turn793Image!==undefined){car.style.backgroundImage=car.turn793Image;car.style.isolation=car.turn793Isolation;delete car.turn793Image;delete car.turn793Isolation;}return;
  }
  if(!base){
   car.turn793Image=car.style.backgroundImage||getComputedStyle(car).backgroundImage;car.turn793Isolation=car.style.isolation;car.style.isolation='isolate';
   const css='position:absolute;inset:0;pointer-events:none;background-size:2400% 100%;background-repeat:no-repeat;mix-blend-mode:plus-lighter;';
   base=document.createElement('div');base.setAttribute('data-turn793-base','');base.style.cssText=css;base.style.backgroundImage=car.turn793Image;car.appendChild(base);
   layer=document.createElement('div');layer.setAttribute('data-turn793-frame','');layer.style.cssText=css;layer.style.backgroundImage=car.turn793Image;car.appendChild(layer);car.style.backgroundImage='none';
  }
  const supported=!window.CSS||!CSS.supports||CSS.supports('mix-blend-mode','plus-lighter'),alpha=supported?state.blend:state.blend<.5?0:1;
  car.style.backgroundPosition=(state.frame0/23*100)+'% 0';base.style.backgroundPosition=car.style.backgroundPosition;layer.style.backgroundPosition=(state.frame1/23*100)+'% 0';base.style.opacity=String(1-alpha);layer.style.opacity=String(alpha);
 }

 window.Vehicle793={lanePose,bezier,inside,update,reset,sprite,last:null};
})();
