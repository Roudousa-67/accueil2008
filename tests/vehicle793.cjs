const assert=require('node:assert/strict'),{make}=require('./regression.cjs'),{p,way,extras,setup}=require('./fixtures792.cjs');
const t=make({canvas:true,extraScripts:extras()}),{run,w}=t,cv=setup(t),V=w.Vehicle793,D=w.Driver728;
const road=way(1,[[0,-100],[0,30],[25,30],[25,80]],{width:'6.4'}),g=D.geoPath(road.geometry,'curve');
let previous=null,maxDelta=0;for(let s=122;s<=138;s+=.1){const pose=V.lanePose(g,s,1.6,6.4);if(previous){const delta=Math.abs(Math.atan2(pose.hx*previous.hy-pose.hy*previous.hx,pose.hx*previous.hx+pose.hy*previous.hy));maxDelta=Math.max(delta,maxDelta);}previous=pose;}
assert(maxDelta<.15,'tangente continue dans le virage ; pas de saut à 90°');
// Changement de rue après une bifurcation réellement empruntée.
const network=[way(1,[[0,-80],[0,0],[0,80]],{width:'6.4'}),way(2,[[0,0],[80,0]],{width:'3.4'})];w.__turnRoads=network;run("Road723.cache=__turnRoads;Road723.at=Date.now();Road723.match=__turnRoads[0]");let T=1,last=null,transition=false,yaw=0,minWidth=Infinity,maxWidth=0;
for(let i=0;i<90;i++){
 const d=-12+i*.35,right=d>0;w.__at=p(right?d:0,right?0:d);t.advance(50);run('loc={...__at,acc:3,brg:'+(right?90:0)+',spd:5,ts:Date.now()};Road723.match=__turnRoads['+(right?1:0)+']');D.draw(cv,T+=.05,0,18);
 assert.equal(cv.dataset.driverFallback,'0');const v=V.last;assert(v.onRoad,'la trajectoire garde la carrosserie sur la chaussée');if(last)assert(Math.hypot(v.p.x-last.p.x,v.p.y-last.p.y)<1.6||right&&last.roadId!==2,'position continue dans le même repère');
 // Comparaison géographique : le repère du tracé change à la bifurcation.
 const path=D.sample(T).path,geo=path.unproject(v.p);if(last){const distance=Math.hypot((geo.lat-last.geo.lat)*111320,(geo.lon-last.geo.lon)*111320*Math.cos(48.58*Math.PI/180));assert(distance<1.6,'pas de téléportation au changement de rue');}
 transition=transition||v.transition;yaw=Math.max(yaw,Math.abs(v.yaw));minWidth=Math.min(minWidth,cv.driver793.width);maxWidth=Math.max(maxWidth,cv.driver793.width);last={...v,geo,roadId:right?2:1};
 const car=cv.parentNode.querySelector('[data-car360]'),base=car.querySelector('[data-turn793-base]'),mix=car.querySelector('[data-turn793-frame]');assert(base&&mix);assert(Math.abs(Number(base.style.opacity)+Number(mix.style.opacity)-1)<1e-5);
}
assert(transition,'un raccord courbe est réellement animé après la bifurcation');assert(yaw>12,'la voiture tourne visiblement avant que la caméra la rejoigne');assert(maxWidth-minWidth<.001,'le gabarit ne rétrécit pas dans le virage');
const car=cv.parentNode.querySelector('[data-car360]');run('carDrag={x:0,yaw:0}');w.RoadCar731.resize(cv);assert(!car.querySelector('[data-turn793-frame]'),'rotation manuelle préservée');run('carDrag=null;loc.ts=Date.now()-40000');D.draw(cv,T+=.1,0,18);assert.equal(V.last,null);assert(!car.querySelector('[data-turn793-base]'));assert.equal(cv.driver793,null);
assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK virages 7.93 : tangentes, raccord de rues, chaussée, taille stable, mélange des vues et mode manuel');
