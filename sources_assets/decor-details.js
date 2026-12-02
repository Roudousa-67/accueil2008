/* Détails illustratifs projetés dans le même espace que la route GPS. */
(()=>{'use strict';
 const mod=(n,d)=>(n%d+d)%d;
 function season(){
  const m=new Date().getMonth(),forced=store.get('season730','auto');
  return ['printemps','ete','automne','hiver'].includes(forced)?forced:m>=2&&m<=4?'printemps':m>=5&&m<=7?'ete':m>=8&&m<=10?'automne':'hiver';
 }
 function crop(id){
  const name=season(),species=mod(id,3),height={printemps:.28,ete:species===1?1.6:1,automne:.14,hiver:0}[name];
  return {season:name,species,height,harvested:name==='automne',birds:name==='ete'||name==='automne',
   soil:name==='hiver'?'#9b9686':name==='automne'?'#aa9468':name==='printemps'?'#8a9a62':'#bcaa63',
   stem:name==='ete'?species===2?'#7b963e':'#c6af59':name==='printemps'?'#638449':'#9d8557'};
 }
 function tools(a){
  const {c}=a,world=(p,h=0)=>({...p,h});
  function polygon(ps,col){
   let out=[],depth=p=>(p.x-a.ego.x)*a.ego.hx+(p.y-a.ego.y)*a.ego.hy+(a.cameraBack792||10);
   for(let i=0;i<ps.length;i++){const p=ps[i],q=ps[(i+1)%ps.length],z=depth(p),w=depth(q);if(z>=3.01)out.push(p);if((z>=3.01)!==(w>=3.01)){const u=(3.01-z)/(w-z);out.push({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,h:(p.h||0)+((q.h||0)-(p.h||0))*u});}}
   out=out.map(p=>a.project(p,p.h||0));if(out.length<3)return;c.fillStyle=col;c.beginPath();out.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();
  }
  function line(ps,col,width=1){const points=ps.map(p=>a.project(p,p.h||0));c.strokeStyle=col;c.lineWidth=width;let drawing=false;c.beginPath();for(const p of points){if(!p){drawing=false;continue;}if(drawing)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);drawing=true;}c.stroke();}
  function local(o){
   const axis=(o.axis||a.path.pose(o.v));return (z,k,h=0)=>({x:o.p.x+axis.hx*z+axis.hy*k,y:o.p.y+axis.hy*z-axis.hx*k,h});
  }
  function box(P,z0,z1,k0,k1,h0,h1,col){
   const faces=[
    {p:[P(z0,k0,h0),P(z1,k0,h0),P(z1,k0,h1),P(z0,k0,h1)],color:col},
    {p:[P(z0,k1,h0),P(z1,k1,h0),P(z1,k1,h1),P(z0,k1,h1)],color:col},
    {p:[P(z0,k0,h0),P(z0,k1,h0),P(z0,k1,h1),P(z0,k0,h1)],color:a.night?'#293e47':'#a2aaa0'},
    {p:[P(z1,k0,h0),P(z1,k1,h0),P(z1,k1,h1),P(z1,k0,h1)],color:a.night?'#354650':'#b8b8a7'},
    {p:[P(z0,k0,h1),P(z1,k0,h1),P(z1,k1,h1),P(z0,k1,h1)],color:a.night?'#53616a':'#d0cfc0'}
   ];
   faces.sort((u,v)=>{const d=f=>f.p.reduce((s,p)=>s+Math.hypot(p.x-a.ego.x,p.y-a.ego.y),0);return d(v)-d(u);});
   for(const f of faces)polygon(f.p,f.color);
  }
  return {polygon,line,local,box,world};
 }
 function fields(a){
  if(!['campagne','autoroute'].includes(a.scene))return;
  const {c,point,far,s,night,focal}=a,start=a.scene==='autoroute'?22:16;
  const poly=(ps,col)=>{if(ps.some(p=>!p))return;c.fillStyle=col;c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();};
  for(let n=Math.floor(far/60);n*60>s-65;n--)for(const side of [-1,1]){
   const z0=Math.max(0,s-6,n*60+2),z1=Math.min(far,n*60+57);if(z0>=z1)continue;const state=crop(n+(side>0?1:0));
   poly([point(z0,side*start),point(z0,side*60),point(z1,side*60),point(z1,side*start)],night?'#354332':a.environment792?.snow?'#dce4df':state.soil);
   for(let j=0;j<12;j++){const k=side*(start+(60-start)*(j+.5)/12),p=point(z0,k),q=point(z1,k);if(!p||!q)continue;c.strokeStyle=night?'#28372a':'#75694f66';c.lineWidth=.7;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();}
   if(state.height)for(let z=z0+2;z<z1;z+=7)for(let j=0;j<12;j++){
    const k=side*(start+(60-start)*(j+.5)/12),p=point(z,k),top=point(z,k,state.height);if(!p||!top||p.x<0||p.x>a.W)continue;
    c.strokeStyle=night?'#596541':state.stem;c.lineWidth=Math.max(.6,focal/p.z*.045);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(top.x,top.y);c.stroke();
    if(state.season==='ete'){c.fillStyle=state.species===1?'#e4be42':'#dbc477';c.beginPath();c.ellipse(top.x,top.y,Math.max(.7,focal/p.z*.09),Math.max(.8,focal/p.z*.15),0,0,7);c.fill();if(state.species===1){c.fillStyle='#594a35';c.beginPath();c.arc(top.x,top.y,Math.max(.4,focal/p.z*.045),0,7);c.fill();}}
   }
  }
 }
 const serviceTextures=new Map();
 function serviceTexture(index,night,front){
  const key=[index,night,front].join('|');if(serviceTextures.has(key))return serviceTextures.get(key);
  const cv=document.createElement('canvas');cv.width=320;cv.height=256;const c=cv.getContext('2d');if(!c)return null;
  c.fillStyle=night?'#354951':index===1?'#baad8d':'#d2c9b2';c.fillRect(0,0,320,256);
  c.fillStyle=night?'#687477':'#e0d8c2';c.fillRect(0,0,320,13);c.fillRect(0,21,320,5);
  for(let col=0;col<5;col++)for(let row=0;row<3;row++){
   const x=14+col*61,y=40+row*68;c.fillStyle=night?(col+row)%3?'#d1b879':'#273b48':'#7698a2';c.fillRect(x,y,47,51);
   c.fillStyle=night?'#677878':'#e4dbc6';c.fillRect(x+22,y,3,51);c.fillRect(x,y+24,47,3);
  }
  if(front){
   c.fillStyle=night?'#243b4c':index===1?'#8a6e4b':'#426777';c.fillRect(2,70,316,52);
   c.fillStyle='#efe1b7';c.font='bold 29px sans-serif';c.textAlign='center';c.fillText(['COMMERCES','CINÉMA','MAIRIE','MÉTRO'][index],160,105,300);
   if(index===1)for(let x=8;x<320;x+=14)for(const y of [74,117]){c.fillStyle=night?'#ffe9a8':'#e3c88c';c.beginPath();c.arc(x,y,2,0,7);c.fill();}
   c.fillStyle=night?'#243e4d':'#426c7c';c.fillRect(107,145,106,108);
   c.fillStyle='#c2b9a2';c.fillRect(158,145,4,108);c.fillRect(110,197,100,3);
   for(const x of [25,237]){c.fillStyle=night?'#b18c64':'#c3a482';c.fillRect(x,142,58,87);c.fillStyle=night?'#496674':'#5f8593';c.fillRect(x+5,147,48,59);c.fillStyle='#e2d4b0';c.beginPath();c.arc(x+29,169,10,0,7);c.fill();c.fillRect(x+13,211,32,5);}
  }
  serviceTextures.set(key,cv);return cv;
 }
 function building(a,o){
  const C=window.City768;if(!C||!['building','service'].includes(o.type)||o.asset==='rural')return false;
  const {polygon,line,local}=tools(a),P=local(o),L=Math.min(12,o.width)*.5,B=Math.min(8,o.width*.7)*.5,H=o.height,base=H*.82;
  const atlas=C.A[o.asset],r=C.RECT[o.asset]?.[o.index],side=Math.sign(o.k),front=-side*B;
  const axis=(o.axis||a.path.pose(o.v)),toward={x:a.ego.x-a.ego.hx*(a.cameraBack792||10)-o.p.x,y:a.ego.y-a.ego.hy*(a.cameraBack792||10)-o.p.y},along=toward.x*axis.hx+toward.y*axis.hy,across=toward.x*axis.hy-toward.y*axis.hx;
  const faces=[];
  for(const sign of [-1,1]){
   if(sign*across>0)faces.push([P(-L,sign*B,base),P(L,sign*B,base),P(L,sign*B),P(-L,sign*B)]);
   if(sign*along>0)faces.push([P(sign*L,-B,base),P(sign*L,B,base),P(sign*L,B),P(sign*L,-B)]);
  }
  const depth=ps=>ps.reduce((sum,p)=>sum+Math.hypot(p.x-a.ego.x,p.y-a.ego.y),0)/ps.length;
  faces.sort((p,q)=>depth(q)-depth(p));let vertical=true;
  if(atlas?.ready&&a.night&&!atlas.night)C.stamp({c:a.c,night:true,W:a.W},o.asset,o.index,-10000,0,10);
  const image=atlas?.ready&&(a.night?atlas.night:atlas.image);
  for(const [i,face] of faces.entries()){
   polygon(face,a.night?'#394d59':i%2?'#b4b2a1':'#d1c7b2');
   const pp=face.map(p=>a.project(p,p.h));if(pp.some(p=>!p))continue;
   vertical=vertical&&Math.abs(pp[0].x-pp[3].x)<1e-6&&Math.abs(pp[1].x-pp[2].x)<1e-6;
   // Une fenêtre de façade, sans toit ni perspective extérieure déjà cuite dans le sprite.
   const quad=pp[0].x>pp[1].x?[pp[1],pp[0],pp[3],pp[2]]:pp;
   if(o.type==='service'&&C.on()){
    const frontFace=face.every(p=>Math.abs((p.x-o.p.x)*axis.hy-(p.y-o.p.y)*axis.hx-front)<.01),im=serviceTexture(o.index,a.night,frontFace);
    if(im)C.textureQuad(a.c,im,[0,0,320,256],quad,2);
   }else if(image&&r&&C.on())C.textureQuad(a.c,image,[r[0]+r[2]*.13,r[1]+r[3]*.34,r[2]*.53,r[3]*.57],quad,2);
   line([face[0],face[1]],a.night?'#72828c':'#eee5d1',1);
  }
  if(a.scene==='village'||o.height<14){
   polygon([P(-L,-B,base),P(L,-B,base),P(L,0,H),P(-L,0,H)],a.night?'#5c4944':'#ac745b');
   polygon([P(-L,B,base),P(L,B,base),P(L,0,H),P(-L,0,H)],a.night?'#443e3d':'#876554');
   if(window.Season792){Season792.roof(a,[P(-L,-B,base),P(L,-B,base),P(L,0,H),P(-L,0,H)]);Season792.roof(a,[P(-L,B,base),P(L,B,base),P(L,0,H),P(-L,0,H)]);}
   polygon([P(-L,-B,base),P(-L,B,base),P(-L,0,H)],a.night?'#495250':'#d0c1a6');
  }else {const roof=[P(-L,-B,base),P(L,-B,base),P(L,B,base),P(-L,B,base)];polygon(roof,a.night?'#5a6670':'#aeb4ac');if(window.Season792)Season792.roof(a,roof);}
  if(o.type==='service'&&-side*across>0&&!C.on()){
   const label=['COMMERCES','CINÉMA','MAIRIE','MÉTRO'][o.index],ps=[P(-L,front-.02,base*.28),P(L,front-.02,base*.28),P(L,front-.02,base*.1),P(-L,front-.02,base*.1)];
   polygon(ps,a.night?'#254654':'#42697b');const p=a.project(P(0,front-.04,base*.16),base*.16),ends=[a.project(ps[0],ps[0].h),a.project(ps[1],ps[1].h)];
   if(p&&ends.every(Boolean)){const width=Math.hypot(ends[1].x-ends[0].x,ends[1].y-ends[0].y);if(width>22){a.c.save();a.c.font='600 '+Math.max(5,Math.min(16,width/label.length*1.4))+'px sans-serif';a.c.fillStyle='#f6e8c5';a.c.textAlign='center';a.c.fillText(label,p.x,p.y,width*.9);a.c.restore();}}
  }
  Detail791.lastBuildings.push({id:o.id,vertical,axis:(o.axis||a.path.pose(o.v)),p:o.p});return true;
 }
 function extra(a,o){
  const {type}=o;if(!['tractor','scarecrow','flock','logs','rock','cliff'].includes(type))return false;
  const {c,night,focal}=a,{local,polygon,line,box}=tools(a),P=local(o),foot=a.project(o.p),q=foot?focal/foot.z:0;
  if(type==='rock'||type==='cliff'){
   const C=window.City768,index=type==='cliff'?3:1;
   if(C?.on()&&C.A.rocks778?.ready){C.stamp({c,night,W:a.W},'rocks778',index,foot.x,foot.y,o.height*q,false);return true;}
   polygon([P(-o.width/2,-1),P(-o.width*.4,0,o.height*.7),P(0,1,o.height),P(o.width*.5,0,o.height*.4),P(o.width/2,1)],night?'#53656b':'#9a9d8c');
   polygon([P(0,1,o.height),P(o.width*.5,0,o.height*.4),P(o.width/2,1),P(-1,1)],night?'#3e5059':'#7d8b86');return true;
  }
  if(type==='tractor'){
   const state=crop(o.id);if(state.season==='hiver')return true;
   // Petit déplacement de travail dans la même parcelle ; pas de traversée de la chaussée.
   const delta=Math.sin(a.T*.16+o.id)*3,base=(z,k,h=0)=>P(z+delta,k,h),color=mod(o.id,2)?'#b64f42':'#5d8845';
   box(base,-1.7,1.8,-.85,.85,.55,1.25,night?'#3a5a43':color);box(base,-1.4,.15,-.75,.75,1.2,2.4,night?'#345361':'#87b1b8');
   box(base,-1.6,.35,-.95,.95,2.4,2.55,night?'#627260':'#c5c6ae');box(base,.6,1.7,-.65,.65,1.2,1.65,color);
   for(const z of [-1,1.25])for(const k of [-1,1]){const r=z<0?.75:.5,p=a.project(base(z,k,r),r);if(!p)continue;c.fillStyle='#28302d';c.beginPath();c.ellipse(p.x,p.y,Math.max(.5,r*q*.58),Math.max(.5,r*q),0,0,7);c.fill();c.strokeStyle=night?'#8a8b73':'#c3bca2';c.lineWidth=Math.max(.6,q*.1);c.beginPath();c.ellipse(p.x,p.y,Math.max(.3,r*q*.22),Math.max(.3,r*q*.4),0,0,7);c.stroke();}
   line([base(1.1,-.4,1.5),base(1.1,-.4,2.2)],'#4a514c',Math.max(1,q*.13));box(base,-3.3,-1.9,-1.4,1.4,.15,.4,night?'#4c5750':'#8c6b4c');return true;
  }
  if(type==='scarecrow'){
   const p=(z,k,h)=>P(z,k,h);line([p(0,0,0),p(0,0,2.6)],'#86734e',Math.max(1,q*.1));line([p(0,-.8,1.9),p(0,.8,1.9)],night?'#8e7757':'#bd9c66',Math.max(1,q*.12));
   polygon([p(0,-.35,1.15),p(0,.35,1.15),p(0,.24,2.03),p(0,-.24,2.03)],night?'#765451':'#b66f51');
   const head=a.project(P(0,0,2.27),2.27);if(head){c.fillStyle='#c8ad73';c.beginPath();c.arc(head.x,head.y,Math.max(.7,q*.22),0,7);c.fill();c.fillStyle='#82704b';c.fillRect(head.x-q*.36,head.y-q*.2,q*.72,q*.12);c.fillRect(head.x-q*.18,head.y-q*.43,q*.36,q*.25);}
   for(const k of [-.8,.8])for(let i=0;i<3;i++)line([p(0,k,1.9),p(0,k+Math.sign(k)*.2,1.7+i*.16)],'#ccb77c',Math.max(.5,q*.03));return true;
  }
  if(type==='flock'){
   if(night||!crop(o.id).birds)return true;
   for(let i=0;i<4;i++){const angle=a.T*.36+i*1.7+o.id,head=P(Math.cos(angle)*5,Math.sin(angle)*3,4.5+Math.sin(angle*.7));const p=a.project(head,head.h);if(!p)continue;const span=Math.max(1,Math.min(10,focal/p.z*.65)),lift=Math.sin(a.T*7+i)*span*.55;c.strokeStyle='#303c3c';c.lineWidth=Math.max(.7,span*.16);c.beginPath();c.moveTo(p.x-span,p.y+lift);c.quadraticCurveTo(p.x-span*.45,p.y-span*.25,p.x,p.y);c.quadraticCurveTo(p.x+span*.45,p.y-span*.25,p.x+span,p.y+lift);c.stroke();}return true;
  }
  if(type==='logs'){
   for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
    const k=(j-(2-row)/2)*.75,h=.38+row*.65;
    const p0=P(-2,k,h),p1=P(2,k,h),a0=a.project(p0,h),a1=a.project(p1,h);if(!a0||!a1)continue;
    line([p0,p1],night?'#665b48':'#856949',Math.max(1,q*.64));const near=Math.hypot(p0.x-a.ego.x,p0.y-a.ego.y)<Math.hypot(p1.x-a.ego.x,p1.y-a.ego.y)?a0:a1;
    c.fillStyle=night?'#a4936e':'#cfb482';c.beginPath();c.ellipse(near.x,near.y,Math.max(.7,q*.32),Math.max(.8,q*.35),0,0,7);c.fill();c.strokeStyle='#8c7655';c.lineWidth=Math.max(.5,q*.04);c.beginPath();c.ellipse(near.x,near.y,Math.max(.4,q*.16),Math.max(.5,q*.18),0,0,7);c.stroke();
   }return true;
  }
 }
 function forestPaths(a,items){
  if(a.scene!=='foret')return;const {polygon,local}=tools(a);
  for(const o of items.filter(o=>o.type==='logs'&&o.v>a.s-10&&o.v<a.far)){
   const side=Math.sign(o.k),axis=(o.axis||a.path.pose(o.v)),start={...o,p:{x:axis.x+axis.hy*(side<0?-6:2.6),y:axis.y-axis.hx*(side<0?-6:2.6)}},P=local(start),end=o.k-(side<0?-6:2.6);
   polygon([P(-1.1,0),P(1.1,0),P(1.8,end),P(-1.8,end)],a.night?'#5f5b48':'#b7a982');
   for(const z of [-.55,.55]){const {line}=tools(a);line([P(z,0),P(z,end)],a.night?'#454e3d':'#8d8a65',1);}
  }
 }
 window.Detail791={season,crop,tools,fields,building,extra,forestPaths,lastBuildings:[]};
})();
