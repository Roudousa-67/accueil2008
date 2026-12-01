/* Mode Plan : géométrie des rues du cache GPS, nord fixe, aucune intersection inventée. */
(()=>{'use strict';
 const previous=RoadDecor721.draw,S={heading:null,at:0,rendered:[],car:null,status:''};
 const on=()=>store.get('roadView789','decor')==='plan';
 const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
 function network(){
  if(!valid(loc)||!Road723.fresh()||loc.acc>60)return {ok:false,label:'Position GPS précise nécessaire'};
  if(!valid(Road723.pos)||Date.now()-Road723.at<0||Date.now()-Road723.at>600000||hav(loc.lat,loc.lon,Road723.pos.lat,Road723.pos.lon)>.6)return {ok:false,label:'Recherche des rues autour de toi…'};
  const ways=Road723.cache.filter(w=>w.tags&&/^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|service|road)$/.test(w.tags.highway)&&Array.isArray(w.geometry)&&w.geometry.length>=2&&w.geometry.every(valid)).slice(0,240);
  return ways.length?{ok:true,ways}:{ok:false,label:'Rues indisponibles pour cette position'};
 }
 function project(p,center,w,h){const scale=Math.min(w/420,h/220),kx=111320*Math.cos(center.lat*Math.PI/180);return [w*.5+(p.lon-center.lon)*kx*scale,h*.58-(p.lat-center.lat)*111320*scale];}
 function snap(way,p){
  if(!way?.geometry?.length)return null;const kx=111320*Math.cos(p.lat*Math.PI/180);let best=null;
  for(let i=1;i<way.geometry.length;i++){
   const a=way.geometry[i-1],b=way.geometry[i],ax=(a.lon-p.lon)*kx,ay=(a.lat-p.lat)*111320,dx=(b.lon-a.lon)*kx,dy=(b.lat-a.lat)*111320,den=dx*dx+dy*dy;if(!den)continue;
   const u=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/den)),distance=Math.hypot(ax+u*dx,ay+u*dy);
   if(!best||distance<best.distance)best={lat:a.lat+(b.lat-a.lat)*u,lon:a.lon+(b.lon-a.lon)*u,distance};
  }return best;
 }
 function car(c,x,y,heading){c.save();c.translate(x,y);c.rotate((heading||0)*Math.PI/180);c.shadowColor='#00d7e766';c.shadowBlur=15;c.fillStyle='#f0f3f5';c.strokeStyle='#00deed';c.lineWidth=2;c.beginPath();c.roundRect(-12,-24,24,46,7);c.fill();c.stroke();c.shadowBlur=0;c.fillStyle='#29465a';c.fillRect(-8,-13,16,9);c.fillRect(-8,9,16,6);c.fillStyle='#f9f4ce';c.fillRect(-10,-19,4,3);c.fillRect(6,-19,4,3);c.fillStyle='#d6324b';c.fillRect(-10,16,5,3);c.fillRect(5,16,5,3);c.restore();}
 function draw(cv,T,metres,speed){
  if(!on())return previous.apply(this,arguments);
  const w=960,h=480,dpr=window.devicePixelRatio||1;if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;const c=cv.getContext('2d');if(!c)return;
  const container=cv.parentElement;container?.querySelectorAll('[data-car360],[data-car3d]').forEach(x=>{if(!x.hasAttribute('data-plan789-hidden'))x.dataset.plan789Hidden=x.style.visibility||'';x.style.visibility='hidden';});
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#111f2a';c.fillRect(0,0,w,h);S.rendered=[];S.car=null;
  const n=network();S.status=n.ok?'Plan des rues':'Indisponible';
  c.font='600 17px Inter,Arial';c.fillStyle='#c8d8e3';c.fillText('PLAN DES RUES',24,35);c.fillStyle='#00d7e7';c.fillText('N ↑',w-65,35);
  if(!n.ok){c.font='500 23px Inter,Arial';c.fillStyle='#d7e3eb';c.fillText(n.label,120,h*.52);return;}
  const matched=Road723.match&&n.ways.find(w=>w.id===Road723.match.id),s=snap(matched,loc),precise=s&&s.distance<=Math.min(22,Math.max(8,loc.acc));
  const center=precise?s:loc;let heading=S.heading;
  if(Number.isFinite(loc.brg)&&loc.brg>=0&&loc.brg<360&&(heading===null||speed>=5))heading=loc.brg;
  S.heading=heading;S.at=Date.now();
  c.save();c.beginPath();c.rect(0,58,w,h-101);c.clip();c.lineJoin='round';c.lineCap='round';
  function path(way,width,color){c.beginPath();way.geometry.forEach((p,i)=>{const a=project(p,center,w,h);i?c.lineTo(...a):c.moveTo(...a);});c.lineWidth=width;c.strokeStyle=color;c.stroke();}
  const width=way=>/^(motorway|trunk)/.test(way.tags.highway)?28:/^(primary|secondary|tertiary)/.test(way.tags.highway)?22:16;
  for(const way of n.ways){path(way,width(way)+5,'#4c606d');S.rendered.push({id:way.id,points:way.geometry.map(p=>project(p,center,w,h))});}
  for(const way of n.ways)path(way,width(way),'#263e4d');
  if(matched){path(matched,width(matched)+1,'#30b9c9');path(matched,width(matched)-5,'#345e70');}
  // Nom de rue réel issu des données. Pas de choix d'itinéraire prédit à une bifurcation.
  const names=new Set();for(const way of n.ways){const name=way.tags.name;if(!name||names.has(name))continue;const p=way.geometry[Math.floor(way.geometry.length/2)],a=project(p,center,w,h);if(a[0]<50||a[0]>w-150||a[1]<85||a[1]>h-70||Math.hypot(a[0]-w*.5,a[1]-h*.58)<50)continue;names.add(name);c.font='500 13px Inter,Arial';c.fillStyle='#bed0db';c.fillText(name.slice(0,28),a[0]+15,a[1]-14);if(names.size>=7)break;}
  const [x,y]=project(center,center,w,h);if(!precise){c.beginPath();c.arc(x,y,Math.min(50,loc.acc*2),0,Math.PI*2);c.fillStyle='#00d7e717';c.fill();}
  if(heading===null){c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fillStyle='#00d7e7';c.fill();}else car(c,x,y,heading);
  S.car={x,y,heading,position:{lat:center.lat,lon:center.lon},snapped:!!precise};c.restore();
  c.fillStyle='#0a1520';c.fillRect(0,h-43,w,43);c.font='500 15px Inter,Arial';c.fillStyle='#cad9e2';c.fillText(matched?.tags?.name||'Rues autour de ta position',22,h-16);c.textAlign='right';c.fillStyle='#96adbd';c.fillText(heading===null?'Cap indisponible':'Nord fixe · cap '+Math.round(heading)+'°',w-22,h-16);c.textAlign='left';
 }
 RoadDecor721.draw=function(cv,...args){if(!on())cv.parentElement?.querySelectorAll('[data-plan789-hidden]').forEach(x=>{x.style.visibility=x.dataset.plan789Hidden;delete x.dataset.plan789Hidden;});return draw.call(this,cv,...args);};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const before=row[1];row[1]=p=>before(p)+setRow(p,'Dessin des vraies rues','Plan vu du dessus : virages et intersections suivent la géométrie autour de ta position. Le nord reste en haut.',chipBtn(p,'plan789:decor','Décor',!on())+chipBtn(p,'plan789:plan','Plan',on()));}
 const act0=window.act;window.act=function(a){if(a==='plan789:decor'||a==='plan789:plan'){store.set('roadView789',a.split(':')[1]);render();if(on())Road723.refresh(true);window.RoadLoop725?.invalidate();return;}return act0.apply(this,arguments);};
 window.Plan789={S,network,project,snap,draw};
})();
