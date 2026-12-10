/* Décor illustratif de la vue GPS. Les bâtiments ne sont pas un relevé des lieux. */
(()=>{'use strict';
 const mod=(n,d)=>(n%d+d)%d,rand=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
 let cache=null;
 const distance=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,u=d?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/d)):0;return Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy);};
 function layout(a){
  const {path,scene,s,ring}=a,C=window.City768,detail=C?.on()!==false,urban=scene==='ville'||scene==='village',highway=scene==='autoroute';
  const profile=window.Regions777?.current(),region=profile?.id||'central',bucket=Math.floor(s/80),ref=window.Road723?.cache,at=window.Road723?.at;
  const ready=C?Object.keys(C.A).filter(k=>C.A[k].loaded).join(','):'';
  const key=[path.id,scene,bucket,ring?.id,region,detail,ready,store.get('urban780',true),store.get('regions777',true)].join('|');
  if(cache?.key===key&&cache.ref===ref&&cache.at===at)return cache.items;
  const segments=[],add=pts=>{for(let i=1;i<pts.length;i++)segments.push([pts[i-1],pts[i]]);};
  add(path.pts);if(ring)for(const b of ring.branches)add(b.points);
  // Les rues latérales connues restent libres, même si elles ne sont pas la route suivie.
  if(path.project&&Array.isArray(ref))for(const way of ref){
   if(!way.tags?.highway||!Array.isArray(way.geometry)||Number(way.tags.layer||0)!==Number(Road723.match?.tags?.layer||0))continue;
   add(way.geometry.filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon)).map(path.project));
  }
  const items=[],start=Math.max(0,bucket*80-40),end=Math.min(path.total,bucket*80+340);
  function put(v,k,type,height,width,id,extra={}){
   const pose=path.pose(v),p={x:pose.x+pose.hy*k,y:pose.y-pose.hx*k},radius=width*.5+1;
   if(ring&&Math.hypot(p.x-ring.center.x,p.y-ring.center.y)<ring.radius+radius+4)return;
   const clearance=(type==='lamp'||type==='bollard'?2.4:5.7)+radius;
   if(segments.some(([a,b])=>distance(p,a,b)<clearance))return;
   items.push({v,k,type,height,width,id,p,radius,...extra});
  }
  for(let n=Math.floor(start/20);n*20<end;n++)for(const side of [-1,1]){
   const v=n*20+5,id=n*7+(side>0?3:0),r=rand(id);
   // Le tracé d'un anneau contient parfois un tour supplémentaire : un seul décor par lieu.
   const first=Driver728.nearest(path,path.at(v));if(first&&first.s<v-1)continue;
   if(urban){
    let style=C?.frontageStyle(C.profile(scene),id)||{asset:'architecture',index:1,height:305};
    if(scene==='village'&&profile&&window.Regions777?.on())style={...Regions777.ref(profile),height:285};
    const service=detail&&store.get('urban780',true)!==false&&mod(n+(side>0?4:0),9)===2;
    const index=mod(Math.floor(n/9)+(side>0?1:0),4);
    const height=service?[7,10,12,4][index]:scene==='ville'?(mod(id,9)===1?29:11+r*10):6+r*4;
    if(height>25)style={asset:'apartments',index:1};
    const asset=service?'services780':style.asset,ai=service?index:style.index,rect=C?.RECT[asset]?.[ai],width=height*(rect?rect[2]/rect[3]:.75);
    put(v,side*(10+width/2),service?'service':'building',height,width,id,{asset,index:ai});
    if(mod(n,3)===0)put(v+8,side*10,'tree',5.5,3.8,id+51);
    if(mod(n,2)===0){put(v+6,side*7.5,'lamp',6.5,1,id+90);put(v+11,side*8.6,'planter',.65,1.8,id+92);}
    if(mod(n,4)===1)put(v-5,side*9,'bench',.9,2,id+80);
    if(mod(n,3)===1)put(v+9,side*8.5,'person',1.7,.6,id+84);
    if(service&&index<2)put(v-10,side*20,'parking',0,10,id+150);
   }else if(scene==='foret'){
    const rocky=mod(n,15)>=6&&mod(n,15)<=8&&side===(mod(Math.floor(n/15),2)?-1:1);
    const clearing=mod(n,9)===4&&side===(mod(Math.floor(n/9),2)?-1:1);
    if(!clearing&&!rocky){
     for(let j=0;j<3;j++)put(v+j*6,side*(9.6+rand(id+j)*1.5),'tree',8+rand(id+j+5)*4,3.8,id+j);
     for(let j=0;j<2;j++)put(v+j*9,side*(18+rand(id+j+11)*5),'tree',10+rand(id+j+15)*5,5,id+10+j);
    }else if(clearing)put(v+8,side*18,'logs',2,5,id+180);
    if(!rocky&&!clearing)put(v+13,side*(31+r*9),'tree',11+r*5,6,id+25);
    put(v+10,side*9.5,'shrub',1+r*.7,2.4,id+40);
    if(store.get('rocks778',true)!==false){
     if(!clearing&&mod(n,4)===1)put(v+5,side*15,'rock',2.4+r,5,id+110);
     if(mod(n,15)===7)put(v,side*37,'cliff',12+r*5,25,id+120);
    }
   }else{
    // Bordure herbeuse jusqu'à 16 m, cultures de 16 à 60 m : aucun arbre dans les champs.
    if(mod(n,2)===0)put(v,side*(highway?18.5:10.1),'tree',5+r*4,4,id);
    if(mod(n,4)===1)put(v+6,side*68,'tree',7+r*4,6,id+1);
    put(v+8,side*(highway?19:9),'shrub',.9+r*.6,2.4,id+40);
    if(scene==='campagne'){
     if(mod(n,8)===3)put(v,side*78,'building',7,13,id,{asset:'rural',index:mod(n,4)});
     if(mod(n,2)===0)put(v+5,side*9.2,'fence',1,2.8,id+60);
     if(mod(n,6)===2)put(v+4,side*(28+r*7),'tractor',2.6,4,id+130);
     if(mod(n,6)===0)put(v+9,side*24,'scarecrow',2.6,2,id+140);
     if(mod(n,7)===1)put(v+11,side*36,'flock',6,11,id+160);
    }
    if(highway&&mod(n,2)===0)put(v+10,side*(side>0?4.7:16),'bollard',.9,.3,id+70);

   }
  }
  cache={key,ref,at,items};return items;
 }
 function draw(a){
  const networkLots=window.Network792?Network792.scenery(a):null;
  const {c,point,project,night,scene,s,far,W,focal,ground}=a,C=window.City768,urban=scene==='ville'||scene==='village',items=networkLots||layout(a),season=store.get('season730','auto'),month=new Date().getMonth();
  const winter=season==='hiver'||season==='auto'&&(month===11||month<2),autumn=season==='automne'||season==='auto'&&month>=8&&month<=10;
  if(window.Detail791){Detail791.lastBuildings=[];Detail791.forestPaths(a,items);}
  const extraObjects=(window.Works791?Works791.objects(a):[]).concat(window.Network792?Network792.objects(a):[]);
  const visible=items.concat(extraObjects).map(o=>({...o,foot:project(o.p)})).filter(o=>o.foot&&o.foot.z>7&&(o.network?o.foot.z<270:o.v>s-8&&o.v<far)).sort((a,b)=>b.foot.z-a.foot.z);
  const poly=(ps,col)=>{if(ps.some(p=>!p))return;c.fillStyle=col;c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();};
  const line=(ps,col,w)=>{if(ps.some(p=>!p))return;c.strokeStyle=col;c.lineWidth=w;c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();};
  function box(o,l,w,h,col){const P=(v,k,y=0)=>point(o.v+v,o.k+k,y),half=l/2;
   poly([P(-half,-w/2),P(half,-w/2),P(half,-w/2,h),P(-half,-w/2,h)],col);
   poly([P(-half,-w/2),P(-half,w/2),P(-half,w/2,h),P(-half,-w/2,h)],night?'#263843':'#859b99');
   poly([P(-half,-w/2,h),P(half,-w/2,h),P(half,w/2,h),P(-half,w/2,h)],night?'#455b60':'#bec9be');
  }
  for(const o of visible){const {foot,height,type,id}=o,q=focal/foot.z;if(foot.x< -o.width*q||foot.x>W+o.width*q)continue;
   if(window.Network792&&Network792.drawObject(a,o))continue;
   if(window.Works791&&type==='overpass'){Works791.overpass(a,o);continue;}
   if(window.Detail791&&(Detail791.building(a,o)||Detail791.extra(a,o)))continue;
   // Ombre douce au pied des objets, sans rectangle d'arrière-plan dans les atlas.
   if(type!=='parking'){c.fillStyle=night?'#091b2340':'#294b3835';c.beginPath();c.ellipse(foot.x,foot.y,Math.max(1,o.width*q*.48),Math.max(.7,q*.22),0,0,Math.PI*2);c.fill();}
   if(type==='building'||type==='service'||type==='tree'){
    const asset=type==='tree'?'trees':o.asset,index=type==='tree'?(scene==='foret'&&mod(id,3)===1?3:winter?2:autumn?1:0):o.index;
    if(C?.on()&&C.A[asset]?.ready&&C.stamp({c,night,W},asset,index,foot.x,foot.y,height*q,false)){if(type==='tree'&&window.Season792)Season792.tree(a,o,foot,height*q);continue;}
    if(type==='tree'){line([foot,{x:foot.x,y:foot.y-height*q}],night?'#605545':'#796349',Math.max(1,q*.3));c.fillStyle=night?'#284633':autumn?'#ba8645':'#59824b';c.beginPath();c.ellipse(foot.x,foot.y-height*q*.66,o.width*q*.45,height*q*.42,0,0,7);c.fill();}
    else {box(o,Math.min(7,o.width),o.width,height,night?'#394f5a':'#d0c4ae');for(let y=2;y<height-1;y+=3)for(let x=-1;x<=1;x++){c.fillStyle=night&&mod(id+x+Math.floor(y),3)?'#eed49d':'#597f8d';c.fillRect(foot.x+x*q*1.7-q*.45,foot.y-y*q,q*.9,q*1.4);}}
   }else if(type==='lamp'){
    const top=point(o.v,o.k,height),head=point(o.v,o.k-Math.sign(o.k)*.7,height);line([foot,top,head],night?'#738b98':'#647b80',Math.max(.7,q*.12));if(head){c.fillStyle=night?'#ffe9a7':'#d4dfd6';c.fillRect(head.x-q*.3,head.y,q*.6,q*.18);if(night){const g=c.createRadialGradient(head.x,head.y,0,head.x,head.y,Math.max(1,2*q));g.addColorStop(0,'#ffe7a669');g.addColorStop(1,'#ffe7a600');c.fillStyle=g;c.fillRect(head.x-2*q,head.y-2*q,4*q,4*q);}}
   }else if(type==='parking'){
    const pose=a.path.pose(o.v),spot=(v,k)=>({x:o.p.x+pose.hx*v+pose.hy*k,y:o.p.y+pose.hy*v-pose.hx*k});ground([spot(-4,-5),spot(4,-5),spot(4,5),spot(-4,5)],night?'#34434a':'#8c9895');
    for(let i=-1;i<=1;i++){line([point(o.v-3,o.k+i*3),point(o.v+3,o.k+i*3)],'#dce0cf',Math.max(.6,q*.08));if(i!==0){box({...o,k:o.k+i*3-1.25},3.7,1.6,1.25,i<0?'#687e97':'#b95848');}}
   }else if(type==='person'){
    const phase=Math.sin(a.T*3+id)*.12,hip=point(o.v,o.k,.8),head=point(o.v,o.k,1.52);line([point(o.v+phase,o.k-.15),hip,point(o.v-phase,o.k+.15)],night?'#293b49':'#3c5066',Math.max(1,q*.14));line([hip,head],mod(id,2)?'#b86e56':'#557c8b',Math.max(1,q*.32));c.fillStyle='#bc967c';c.beginPath();c.arc(head.x,head.y-q*.13,Math.max(.8,q*.14),0,7);c.fill();
   }else if(type==='bench'){box(o,.7,2,.48,night?'#5e5546':'#a8875c');line([point(o.v+.3,o.k-1,.5),point(o.v+.3,o.k-1,.95),point(o.v+.3,o.k+1,.95)],'#8b785e',Math.max(1,q*.12));}
   else if(type==='planter'||type==='shrub'){
    if(type==='planter')box(o,1,1.8,.4,night?'#45504b':'#9a8b75');c.fillStyle=night?'#304d3c':winter?'#748575':'#648b4e';c.beginPath();c.ellipse(foot.x,foot.y-height*q*.6,o.width*q*.48,height*q*.5,0,0,7);c.fill();
    if(urban&&!winter)for(let i=0;i<5;i++){c.fillStyle=i%2?'#e1ba64':'#bc7582';c.beginPath();c.arc(foot.x+(rand(id+i)-.5)*o.width*q,foot.y-height*q,Math.max(.7,q*.09),0,7);c.fill();}
   }else if(type==='fence'){for(const k of [-1.4,1.4])line([point(o.v,o.k+k),point(o.v,o.k+k,1)],'#9b947a',Math.max(.7,q*.13));for(const h of [.4,.8])line([point(o.v,o.k-1.4,h),point(o.v,o.k+1.4,h)],night?'#676d60':'#b2a485',Math.max(.7,q*.09));}
   else if(type==='bollard'){line([foot,point(o.v,o.k,.9)],'#d7dbcf',Math.max(1,q*.15));line([point(o.v,o.k,.55),point(o.v,o.k,.8)],'#d1a96c',Math.max(1,q*.17));}
  }
  Roadside790.last={scene,count:visible.length,types:[...new Set(visible.map(o=>o.type))],items:visible};
 }
 window.Roadside790={layout,draw,last:null};
})();
