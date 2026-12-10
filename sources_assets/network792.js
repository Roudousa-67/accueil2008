/* Réseau routier en perspective : géométrie cartographiée, décor représentatif. */
(()=>{'use strict';
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mod=(n,d)=>(n%d+d)%d;
 const allowed=/^(motorway|trunk|primary|secondary|tertiary|unclassified|road|residential|living_street|service|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$/;
 let cached=null,lots=null;
 const layer=t=>window.Infrastructure778?Infrastructure778.layer(t):Number(t?.layer)||0;
 const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon);
 const key=p=>Math.round(p.x*10)+','+Math.round(p.y*10);
 const dist=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,u=d?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/d,0,1):0;return Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy);};
 function width(tags={}){
  const explicit=parseFloat(String(tags.width||'').replace(',','.'));if(Number.isFinite(explicit)&&explicit>0)return clamp(explicit,2.4,18);
  const lanes=Number(tags.lanes);if(lanes>0&&lanes<=6)return clamp(lanes*3,2.8,18);
  if(tags.junction==='roundabout'||tags.junction==='circular')return 4.2;
  if(tags.highway==='service')return tags.service==='driveway'?2.8:3.4;
  if(tags.highway==='living_street')return 3.8;
  if(/_link$/.test(tags.highway))return 3.8;
  return /^(motorway|trunk)$/.test(tags.highway)?7.2:/^(primary|secondary)$/.test(tags.highway)?6.4:5.2;
 }
 function prepare(path,s,scene){
  if(!path?.project||!window.Road723?.fresh()||Date.now()-Road723.at>30*60000||!Road723.match)return null;
  if(/^(motorway|trunk)$/.test(Road723.match.tags?.highway)&&scene==='autoroute')return null;
  const at=path.pose(s),bucket=[Math.floor(at.x/60),Math.floor(at.y/60)].join(','),signature=[path.id,Road723.at,Road723.match.id,bucket].join('|');
  if(cached?.signature===signature&&cached.ref===Road723.cache)return cached.model;
  const currentLayer=layer(Road723.match.tags),tunnel=Road723.match.tags?.tunnel==='yes',roads=[],rails=[],nodes=[],adj=new Map();
  for(const way of Road723.cache){
   const t=way.tags||{};if(valid(way)&&!way.geometry){nodes.push(way);continue;}
   if(!Array.isArray(way.geometry)||way.geometry.length<2||!way.geometry.every(valid))continue;
   if(layer(t)!==currentLayer||(t.tunnel==='yes')!==tunnel)continue;
   const points=way.geometry.map(path.project),distance=Math.min(...points.map(p=>Math.hypot(p.x-at.x,p.y-at.y)));
   const near=distance<360||points.some((p,i)=>i&&dist(at,points[i-1],p)<330);if(!near)continue;
   if(allowed.test(t.highway)){const wayPath=Driver728.makePath(points,'lot-'+way.id);if(wayPath)roads.push({id:way.id,tags:t,points,width:width(t),distance,wayPath});}
   else if(/^(rail|light_rail|tram)$/.test(t.railway))rails.push({id:way.id,tags:t,points});
  }
  roads.sort((a,b)=>a.id===Road723.match.id?-1:b.id===Road723.match.id?1:a.distance-b.distance);roads.splice(100);rails.splice(20);
  for(const road of roads)for(let i=0;i<road.points.length;i++){
   const p=road.points[i],k=key(p);let n=adj.get(k);if(!n){n={p,neighbors:new Set(),ids:new Set(),radius:0};adj.set(k,n);}n.ids.add(road.id);n.radius=Math.max(n.radius,road.width*.5+1.5);
   for(const j of [i-1,i+1])if(road.points[j])n.neighbors.add(key(road.points[j]));
  }
  const junctions=[...adj.values()].filter(n=>n.neighbors.size>=3),crossings=[],walks=[];
  for(const n of nodes){
   const p=path.project(n),t=n.tags||{},snap=roads.map(r=>({r,d:r.wayPath&&Driver728.nearest(r.wayPath,p)})).filter(x=>x.d&&x.d.distance<3).sort((a,b)=>a.d.distance-b.d.distance)[0];if(!snap)continue;
   const axis=snap.r.wayPath.pose(snap.d.s);
   if(t.railway==='level_crossing'||t.railway==='crossing'){
    const rail=rails.find(r=>r.points.some((q,i)=>i&&dist(p,r.points[i-1],q)<2));if(rail)crossings.push({id:n.id,p,axis,width:snap.r.width});
   }else if(t.highway==='crossing')walks.push({id:n.id,p,axis,width:snap.r.width});
  }
  // À défaut de nœud signalé, un sommet réellement partagé rail/route identifie un croisement à niveau.
  for(const rail of rails)for(let i=0;i<rail.points.length;i++){
   const p=rail.points[i],n=adj.get(key(p));if(!n||crossings.some(c=>Math.hypot(c.p.x-p.x,c.p.y-p.y)<4))continue;
   const u=rail.points[Math.max(0,i-1)],v=rail.points[Math.min(rail.points.length-1,i+1)],L=Math.hypot(v.x-u.x,v.y-u.y)||1;
   const candidates=roads.filter(r=>n.ids.has(r.id)).map(road=>{const near=Driver728.nearest(road.wayPath,p),axis=road.wayPath.pose(near.s);return {road,axis,angle:Math.abs((v.x-u.x)/L*axis.hy-(v.y-u.y)/L*axis.hx)};}).sort((a,b)=>b.angle-a.angle);
   const hit=candidates[0];if(hit&&hit.angle>.35)crossings.push({id:'shared-'+rail.id+'-'+key(p),p,axis:hit.axis,width:hit.road.width});
  }
  const rings=Driver728.mappedRings().filter(r=>layer(r.tags)===currentLayer).map(r=>({points:r.geometry.map(path.project),width:width(r.tags)}));

  const selected=roads.find(r=>r.id===Road723.match.id),w=selected?.width||width(Road723.match.tags),oneway=['yes','1','-1'].includes(Road723.match.tags?.oneway)||/^(roundabout|circular)$/.test(Road723.match.tags?.junction);
  const model={roads,rails,rings,junctions,crossings,walks,width:w,laneOffset:oneway||w<4.8?0:w/4,laneWidth:oneway||w<4.8?Math.min(3.6,w):Math.min(3.6,w/2),at,currentLayer};
  cached={signature,ref:Road723.cache,model};return model;
 }
 function side(a,b,k){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;return [{x:a.x+dy/L*k,y:a.y-dx/L*k},{x:b.x+dy/L*k,y:b.y-dx/L*k}];}
 function visible(a,p,q,padding=10){const view=p=>{const x=p.x-a.ego.x,y=p.y-a.ego.y;return {z:x*a.ego.hx+y*a.ego.hy+(a.cameraBack792||10),k:x*a.ego.hy-y*a.ego.hx};},u=view(p),v=view(q);return !(Math.max(u.z,v.z)<3||Math.min(u.z,v.z)>270||u.k>u.z*1.12+padding&&v.k>v.z*1.12+padding||u.k< -u.z*1.12-padding&&v.k< -v.z*1.12-padding);}
 function ribbon(a,points,w,col){
  for(let i=1;i<points.length;i++){const p=points[i-1],q=points[i];if(!visible(a,p,q,w))continue;const l=side(p,q,-w/2),r=side(p,q,w/2);a.ground([l[0],l[1],r[1],r[0]],col);
   if(i>1)for(const sign of [-1,1])a.ground([p,side(points[i-2],p,sign*w/2)[1],side(p,q,sign*w/2)[0]],col);
  }
 }
 function ground(a){
  const m=a.network792;if(!m)return;const env=a.environment792;
  const pavement=a.night?'#53646a':env?.snow>.1?'#e1e7e5':'#bfc4b9',asphalt=env?.road||(a.night?'#26313b':'#6d7b79');
  if(['ville','village'].includes(a.scene))for(const r of m.roads)ribbon(a,r.points,r.width+3.1,pavement);
  for(const r of m.roads)ribbon(a,r.points,r.width,asphalt);
  for(const ring of m.rings){const g=ring.points.slice(0,-1),center={x:g.reduce((t,p)=>t+p.x,0)/g.length,y:g.reduce((t,p)=>t+p.y,0)/g.length},inner=g.map(p=>{const r=Math.hypot(p.x-center.x,p.y-center.y),k=Math.max(0,r-ring.width/2-.15)/(r||1);return {x:center.x+(p.x-center.x)*k,y:center.y+(p.y-center.y)*k};});a.ground(inner,env?.ground||'#8a9e70');Detail791.tools(a).line(inner.concat(inner[0]),a.night?'#abbcb0':'#dedfd0',2);}
  const {line}=Detail791.tools(a),blocked=p=>m.junctions.some(n=>Math.hypot(n.p.x-p.x,n.p.y-p.y)<n.radius+1);
  for(const r of m.roads){
   for(let i=1;i<r.points.length;i++){
    const p=r.points[i-1],q=r.points[i],L=Math.hypot(q.x-p.x,q.y-p.y);if(!visible(a,p,q,r.width)||L<.1)continue;
    // Petits tronçons : les lignes de bord s'interrompent dans les carrefours.
    for(let d=0;d<L;d+=3){const v=Math.min(L,d+3),p0={x:p.x+(q.x-p.x)*d/L,y:p.y+(q.y-p.y)*d/L},p1={x:p.x+(q.x-p.x)*v/L,y:p.y+(q.y-p.y)*v/L},mid={x:(p0.x+p1.x)/2,y:(p0.y+p1.y)/2};if(blocked(mid))continue;
     for(const sg of [-1,1])line(side(p0,p1,sg*(r.width*.5-.12)),a.night?'#abb9af':'#e0e4d8',1);
     if(r.width>=5.6&&!['yes','1','-1'].includes(r.tags.oneway)&&Math.floor(d/3)%3===0)line([p0,p1],a.night?'#abb9af':'#e3e5d7',1);
    }
   }
  }
  for(const rail of m.rails)for(let i=1;i<rail.points.length;i++){
   const p=rail.points[i-1],q=rail.points[i];if(!visible(a,p,q,5))continue;const L=Math.hypot(q.x-p.x,q.y-p.y);if(L<.1)continue;
   ribbon(a,[p,q],2.2,a.night?'#454e50':'#a09b8b');
   for(let z=0;z<L;z+=2){const u=z/L,t={x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u};line(side(t,{x:t.x+(q.x-p.x)/L,y:t.y+(q.y-p.y)/L},1.05).slice(0,1).concat(side(t,{x:t.x+(q.x-p.x)/L,y:t.y+(q.y-p.y)/L},-1.05).slice(0,1)),a.night?'#393e3d':'#746d5c',2);}
   for(const sg of [-1,1])line(side(p,q,sg*.72),'#c3d0ce',1.8);
  }
  for(const cross of m.walks){const o={...cross,v:0,axis:cross.axis},P=Detail791.tools(a).local(o);for(let k=-cross.width/2+.2;k<cross.width/2-.2;k+=.85)a.ground([P(-1.4,k),P(1.4,k),P(1.4,k+.45),P(-1.4,k+.45)],'#ececdf');}
  Network792.last={roads:m.roads.length,junctions:m.junctions.length,crossings:m.crossings.length,width:m.width};
 }
 const hash=s=>{let h=17;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
 function scenery(a){
  const m=a.network792;if(!m||!['ville','village'].includes(a.scene))return null;
  const C=window.City768,p=window.Regions777?.current(),region=p?.id||'central',signature=[cached.signature,region,a.scene,C?.on(),store.get('urban780',true),Object.keys(C?.A||{}).filter(k=>C.A[k].loaded).join(',')].join('|');
  if(lots?.signature===signature)return lots.items;
  const items=[],segments=m.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,half:r.width/2}))).concat(m.rails.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,half:2}))));
  const inside=(p,g)=>{let hit=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const a=g[i],b=g[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;};
  function put(road,v,k,type,height,w,id,extra={}){
   const axis=road.wayPath.pose(v),pos={x:axis.x+axis.hy*k,y:axis.y-axis.hx*k},radius=type==='tree'?1.5:w*.5+.35;
   if(Math.hypot(pos.x-a.ego.x,pos.y-a.ego.y)>285)return;
   if(m.rings.some(r=>inside(pos,r.points)))return;
   if(segments.some(s=>dist(pos,s.a,s.b)<s.half+radius+.65))return;
   if(m.crossings.some(c=>Math.hypot(pos.x-c.p.x,pos.y-c.p.y)<12+radius))return;
   if(items.some(o=>o.type===type&&Math.hypot(o.p.x-pos.x,o.p.y-pos.y)<radius+o.radius+.4))return;
   const near=Driver728.nearest(a.path,pos);items.push({p:pos,axis,v:near?.s||0,k,type,height,width:w,radius,id,network:true,...extra});
  }
  for(const road of m.roads){if(!road.wayPath||/^(motorway|trunk)/.test(road.tags.highway))continue;const wp=road.wayPath;
   for(let n=0,v=12;v<wp.total;v+=26,n++)for(const sg of [-1,1]){
    const id=hash(road.id)*100+n*3+(sg>0?1:0),style=a.scene==='village'&&p&&window.Regions777?.on()?{...Regions777.ref(p)}:C.frontageStyle(C.profile(a.scene),id),service=C.on()&&store.get('urban780',true)!==false&&mod(id,13)===3,index=mod(n+(sg>0?1:0),4),h=service?[7,10,12,4][index]:a.scene==='village'?7+mod(id,4):mod(id,11)===1?25:10+mod(id,8)*1.4;
    const asset=service?'services780':h>23?'apartments':style.asset,ai=service?index:h>23?1:style.index,bw=service?11:Math.min(12,h*.58);
    put(road,v,sg*(road.width/2+5+bw/2),service?'service':'building',h,bw,id,{asset,index:ai});
    if(n%2===0)put(road,v+8,sg*(road.width/2+3.3),'tree',5.3,3,id+10);
    put(road,v+5,sg*(road.width/2+1.75),'lamp',5.4,.4,id+20);
    if(n%3===0){put(road,v+15,sg*(road.width/2+2.6),'bench',.9,1.8,id+30);put(road,v+19,sg*(road.width/2+2.2),'planter',.65,1.5,id+40);}
    if(n%3===1)put(road,v+15,sg*(road.width/2+1.8),'person',1.7,.5,id+50);
   }
   if(items.length>340)break;
  }
  lots={signature,items};return items;
 }
 function objects(a){return (a.network792?.crossings||[]).map(c=>({...c,id:c.id,type:'levelCrossing',network:true,v:Driver728.nearest(a.path,c.p)?.s||0,height:3,width:c.width+8}));}
 function drawObject(a,o){
  if(!o.network)return false;const {local,line,polygon,box}=Detail791.tools(a),P=local(o),q=a.focal/a.project(o.p).z;
  if(o.type==='levelCrossing'){
   for(const sg of [-1,1]){const k=sg*(o.width-8)/2+sg*1.8;line([P(0,k),P(0,k,3)],'#a4b0ae',Math.max(1,q*.13));line([P(0,k-.48,2.7),P(0,k+.48,2.05)],'#efe9dc',Math.max(2,q*.2));line([P(0,k+.48,2.7),P(0,k-.48,2.05)],'#b55d56',Math.max(1,q*.11));box(P,-.25,.25,k-.25,k+.25,0,.7,'#8e9b9b');}
   return true; // Pas de feu clignotant ni de position de barrière prétendument en direct.
  }
  if(['building','service','tree'].includes(o.type))return false;
  if(o.type==='lamp'){line([P(0,0),P(0,0,5.4),P(0,-Math.sign(o.k)*.7,5.4)],a.night?'#8b9b9f':'#708486',Math.max(.7,q*.1));const p=a.project(P(0,0,5.4),5.4);if(p&&a.night){const g=a.c.createRadialGradient(p.x,p.y,0,p.x,p.y,Math.max(1,q*2));g.addColorStop(0,'#ffe7a69a');g.addColorStop(1,'#ffe7a600');a.c.fillStyle=g;a.c.fillRect(p.x-q*2,p.y-q*2,q*4,q*4);}return true;}
  if(o.type==='bench'){box(P,-.4,.4,-.9,.9,.3,.5,a.night?'#5c5649':'#a88761');line([P(.3,-.9,.9),P(.3,.9,.9)],'#8d795c',Math.max(1,q*.16));return true;}
  if(o.type==='planter'){box(P,-.4,.4,-.75,.75,0,.35,'#9b9481');polygon([P(-.35,-.65,.45),P(.35,-.65,.45),P(.35,.65,.45),P(-.35,.65,.45)],a.environment792?.snow>.1?'#e5e9e3':'#6c935b');const p=a.project(P(0,0,.6),.6);if(p&&Detail791.season()!=='hiver'){a.c.fillStyle=Detail791.season()==='printemps'?'#dca4b1':'#d7bb66';a.c.beginPath();a.c.arc(p.x,p.y,Math.max(1,q*.15),0,7);a.c.fill();}return true;}
  if(o.type==='person'){const phase=Math.sin(a.T*3+o.id)*.15;line([P(-phase,-.15),P(0,0,.8),P(phase,.15)],'#405366',Math.max(1,q*.15));line([P(0,0,.8),P(0,0,1.45)],'#b67c65',Math.max(1,q*.3));const p=a.project(P(0,0,1.62),1.62);if(p){a.c.fillStyle='#be9c7d';a.c.beginPath();a.c.arc(p.x,p.y,Math.max(1,q*.14),0,7);a.c.fill();}return true;}
  return false;
 }
 window.Network792={prepare,width,side,ground,scenery,objects,drawObject,last:null};
})();
