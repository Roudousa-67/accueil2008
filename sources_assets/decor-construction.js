/* Bretelles et ponts de la vue GPS : uniquement sur géométrie observée, avec niveaux. */
(()=>{'use strict';
 let cached=null;
 const valid=g=>Array.isArray(g)&&g.length>=2&&g.every(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
 function network(a){
  const roads=window.Road723,infra=window.Infrastructure778,empty={ramps:[],crossings:[],decks:[]};
  if(a.kind!=='gps'||!a.path.project||!roads?.fresh()||Date.now()-roads.at>600000||!infra?.on())return empty;
  const key=[a.path.id,roads.at,roads.match?.id,infra.S.revision].join('|');
  if(cached?.key===key&&cached.ref===roads.cache)return cached.data;
  const layer=infra.layer,baseLayer=layer(roads.match?.tags),all=[...new Map([...roads.cache,...infra.S.roads,...infra.S.rails].map(w=>[String(w.id),w])).values()],data={ramps:[],crossings:[],decks:[]};
  for(const way of all){
   if(!valid(way.geometry))continue;const tags=way.tags||{},points=way.geometry.map(a.path.project);
   if(/^(motorway_link|trunk_link)$/.test(tags.highway)&&layer(tags)===baseLayer){
    const joins=[];for(const p of [points[0],points[points.length-1]]){const snap=Driver728.nearest(a.path,p);if(snap&&snap.distance<2.5){const pose=a.path.pose(snap.s),other=p===points[0]?points[1]:points[points.length-2],side=Math.sign((other.x-p.x)*pose.hy-(other.y-p.y)*pose.hx);if(side)joins.push({s:snap.s,side});}}
    if(joins.length)data.ramps.push({id:way.id,points,joins});
   }
   if(!infra.bridge(tags))continue;
   const snaps=points.map(p=>Driver728.nearest(a.path,p));
   // Le pont qui porte notre route : pas de tablier suspendu au-dessus de la voiture.
   if(tags.highway&&snaps.every(p=>p&&p.distance<2.5)){
    const lo=Math.min(...snaps.map(p=>p.s)),hi=Math.max(...snaps.map(p=>p.s));
    if(hi-lo>4)data.decks.push({id:way.id,start:lo,end:hi,tags});continue;
   }
   if(layer(tags)<=baseLayer)continue;
   let done=false;
   for(let i=1;i<a.path.pts.length&&!done;i++){
    const p=a.path.pts[i-1],q=a.path.pts[i],dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);if(len<.1)continue;
    for(let j=1;j<points.length;j++){
     const r=points[j-1],t=points[j],ux=t.x-r.x,uy=t.y-r.y,den=dx*uy-dy*ux,L=Math.hypot(ux,uy);
     if(L<.1||Math.abs(den)/(len*L)<.25)continue;
     const vx=r.x-p.x,vy=r.y-p.y,u=(vx*uy-vy*ux)/den,v=(vx*dy-vy*dx)/den;
     if(u<0||u>1||v<0||v>1)continue;
     const s=p.s+u*len,center={x:p.x+u*dx,y:p.y+u*dy};
     data.crossings.push({id:way.id,v:s,p:center,axis:{x:ux/L,y:uy/L},kind:tags.railway?'rail':'road',tags,type:'overpass',height:7,width:a.scene==='autoroute'?65:45});done=true;break;
    }
   }
  }
  cached={key,ref:roads.cache,data};return data;
 }
 function rail(a,points,skipFirst=0){
  const {line}=Detail791.tools(a),d=(p,h)=>({...p,h});
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i],L=Math.hypot(q.x-p.x,q.y-p.y);if(L<.01)continue;
   for(const h of [.48,.85])line([d(p,h),d(q,h)],a.night?'#81939a':h>.6?'#d1d6ce':'#7b9397',h>.6?2.3:1.2);
   for(let x=0;x<L;x+=6){if(i===1&&x<skipFirst)continue;const u=x/L,foot={x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u};line([d(foot,0),d(foot,.95)],a.night?'#748a91':'#92a7a5',1);}
  }
 }
 function offset(p,q,k){
  const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1;return [{x:p.x+dy/L*k,y:p.y-dx/L*k},{x:q.x+dy/L*k,y:q.y-dx/L*k}];
 }
 function ground(a,data=network(a)){
  if(a.scene!=='autoroute')return;const {polygon,line}=Detail791.tools(a),fill=a.night?'#293840':'#6d7b79';
  for(const ramp of data.ramps)for(let i=1;i<ramp.points.length;i++){
   const p=ramp.points[i-1],q=ramp.points[i],left=offset(p,q,-1.9),right=offset(p,q,1.9);
   polygon([left[0],left[1],right[1],right[0]],fill);
   for(const side of [-1,1])line(offset(p,q,side*1.72),'#d8dfce',1.3);
  }
 }
 function guardOpen(data,v,k){
  return data.ramps.some(r=>r.joins.some(j=>Math.abs(v-j.s)<12&&(j.side>0?k>0:k<0&&k>-10)));
 }
 function edges(a,data=network(a)){
  if(a.scene==='autoroute'){
   if(!a.map792)for(const k of [-13.6,-5.8,2.4]){
    let strip=[];for(let v=Math.max(0,a.s-6);v<=a.far;v+=3){
     if(guardOpen(data,v,k)){if(strip.length>1)rail(a,strip);strip=[];continue;}
     const p=a.path.pose(v);strip.push({x:p.x+p.hy*k,y:p.y-p.hx*k});
    }if(strip.length>1)rail(a,strip);
   }
   for(const ramp of data.ramps){
    for(const side of [-1,1])for(let i=1;i<ramp.points.length;i++){
     const p=ramp.points[i-1],q=ramp.points[i],L=Math.hypot(q.x-p.x,q.y-p.y);if(L<.1)continue;
     // Dégager l'amorce : le rail ne barre pas l'accès à la bretelle.
     let u=0,v=1;
     if(i===1&&ramp.joins.some(j=>Math.hypot(a.path.at(j.s).x-p.x,a.path.at(j.s).y-p.y)<3))u=Math.min(1,10/L);
     if(i===ramp.points.length-1&&ramp.joins.some(j=>Math.hypot(a.path.at(j.s).x-q.x,a.path.at(j.s).y-q.y)<3))v=Math.max(0,1-10/L);
     if(u>=v)continue;rail(a,offset({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u},{x:p.x+(q.x-p.x)*v,y:p.y+(q.y-p.y)*v},side*2.35));
    }
   }
  }
  const {polygon,line}=Detail791.tools(a);
  for(const deck of data.decks){
   const start=Math.max(deck.start,a.s-6),end=Math.min(deck.end,a.far);if(end<=start)continue;
   const sides=a.map792?[-a.network792.width/2-.4,a.network792.width/2+.4]:a.scene==='autoroute'?[-13.8,2.6]:[-5.9,2.3];
   for(const k of sides){let ps=[];for(let v=start;v<=end;v+=2){const p=a.path.pose(v);ps.push({x:p.x+p.hy*k,y:p.y-p.hx*k});}const p=a.path.pose(end);ps.push({x:p.x+p.hy*k,y:p.y-p.hx*k});rail(a,ps);
    for(let i=1;i<ps.length;i++)polygon([{...ps[i-1],h:-.65},{...ps[i],h:-.65},{...ps[i],h:.18},{...ps[i-1],h:.18}],a.night?'#52616a':'#b8bdb2');
   }
   for(const v of [deck.start,deck.end])for(const k of sides){const p=a.path.pose(v),base={x:p.x+p.hy*k,y:p.y-p.hx*k};line([{...base,h:-3},{...base,h:.2}],a.night?'#677878':'#abb3a4',5);}
  }
 }
 function objects(a){return network(a).crossings;}
 function overpass(a,o){
  const {polygon,line}=Detail791.tools(a),forward=a.path.pose(o.v),cross=Math.max(.25,Math.abs(o.axis.x*forward.hy-o.axis.y*forward.hx)),clear=(a.scene==='autoroute'?16:9)/cross,span=Math.max(a.scene==='autoroute'?32:24,clear+4),axis=o.axis,N={x:axis.y,y:-axis.x},P=(k,z,h)=>({x:o.p.x+axis.x*k+N.x*z,y:o.p.y+axis.y*k+N.y*z,h}),top=7,bottom=6.1;
  polygon([P(-span,-3,top),P(span,-3,top),P(span,3,top),P(-span,3,top)],a.night?'#708080':'#b9c3b9');
  polygon([P(-span,-3,bottom),P(span,-3,bottom),P(span,3,bottom),P(-span,3,bottom)],a.night?'#1e343e':'#586d70');
  for(const z of [-3,3])polygon([P(-span,z,bottom),P(span,z,bottom),P(span,z,top),P(-span,z,top)],a.night?'#506772':'#9daea7');
  // Appuis à l'écart de toutes les chaussées. Le biais du pont allonge la portée.
  for(const k of [-clear,clear]){
   polygon([P(k-.5,-2,0),P(k+.5,-2,0),P(k+.5,-2,bottom),P(k-.5,-2,bottom)],a.night?'#6a7b80':'#c0c6b7');
   polygon([P(k+.5,-2,0),P(k+.5,2,0),P(k+.5,2,bottom),P(k+.5,-2,bottom)],a.night?'#405862':'#849995');
  }
  for(const z of [-3,3]){line([P(-span,z,top+.95),P(span,z,top+.95)],a.night?'#a1b0ae':'#dde0d2',2);for(let k=-span;k<=span;k+=3)line([P(k,z,top),P(k,z,top+1)],'#8d9f9e',1);}
  if(o.kind==='rail'){
   for(const z of [-1,1])line([P(-span,z,top+.1),P(span,z,top+.1)],'#c4cec5',1.5);
   const C=window.City768;if(store.get('trains778',true)!==false&&C?.A.trains787?.ready){
    const phase=((a.T%20)+20)%20/20,p0=a.project(P(span,0,top),top),p1=a.project(P(-span,0,top),top),mid=a.project(o.p,top);
    if(p0&&p1&&mid){const h=2.8*a.focal/mid.z,width=h*1360/140,x=Math.max(p0.x,p1.x)+width-(Math.abs(p0.x-p1.x)+2*width)*phase;C.stamp({c:a.c,night:a.night,W:a.W},'trains787',0,x,mid.y,h,false,1,0);}
   }
  }else for(let k=-span;k<span;k+=6)line([P(k,0,top+.05),P(k+2.5,0,top+.05)],'#e8e4cb',1);
  // Raccords terrestres aux deux extrémités, sans route interrompue en l'air.
  for(const side of [-1,1]){const k=side*span,end=side*(span+20);polygon([P(k,-3,top),P(end,-3,0),P(end,3,0),P(k,3,top)],a.night?'#435749':'#8a9b71');line([P(k,-2.5,top),P(end,-2.5,0)],'#aab6ab',1.5);line([P(k,2.5,top),P(end,2.5,0)],'#aab6ab',1.5);}
 }
 window.Works791={network,ground,edges,guardOpen,objects,overpass};
})();
