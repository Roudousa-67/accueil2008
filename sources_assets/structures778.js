/* Représentation des ouvrages observés ; intérieurs et circulations ferroviaires illustratifs. */
(() => {
 'use strict';
 const I=Infrastructure778,C=City768,S={trains:new Map(),train:null,rocks:[],tunnel:null,frame:null},on=()=>I.on();
 C.registerAtlas('rolling778','infrastructure/rolling778.webp',[[23, 183, 839, 136], [907, 216, 843, 100], [30, 618, 840, 142], [1087, 530, 502, 303]],[]);
 C.registerAtlas('rocks778','infrastructure/rocks778.webp',[[12, 104, 756, 344], [768, 73, 759, 439], [10, 542, 739, 437], [770, 512, 758, 478]],[]);
 C.registerAtlas('trains779','infrastructure/trains779.webp',[[34, 27, 1027, 213], [1116, 30, 1019, 205], [42, 301, 1013, 175], [1119, 305, 1009, 172], [42, 532, 1013, 178], [1116, 532, 1013, 180]],[]);
 const point=(a,z,k,h=0)=>{const p=a.scene==='autoroute'?a.mp(z,k,h):a.blockPoint(z,k,h);return Array.isArray(p)?p:[p.x,p.y];};
 function poly(a,pts,col){const c=a.c;c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();}
 function line(a,pts,col,w=1){const c=a.c;c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}
 function quad(a,z0,z1,k0,k1,col,h0=0,h1=h0){poly(a,[point(a,z0,k0,h0),point(a,z1,k0,h1),point(a,z1,k1,h1),point(a,z0,k1,h0)],col);}
 function ellipse(a,x,y,rx,ry,col){const c=a.c;c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);c.fill();}
 function text(a,s,x,y,size=18,col='#e6eeef',align='center'){const c=a.c;c.fillStyle=col;c.font='600 '+size+'px Inter,Arial,sans-serif';c.textAlign=align;c.fillText(s,x,y);}
 function caption(a,s,colour='#dce8e6'){const x=a.W*.48,y=a.TOP+8,w=Math.min(410,s.length*11+20);a.c.fillStyle='#152832dd';a.c.fillRect(x-w/2,y,w,29);text(a,s,x,y+21,20,colour);}
 function trainType(e){const cc=C.context().cc,fast=e.tags.highspeed==='yes'||Number(e.tags.maxspeed)>=200;if(!fast)return {index:2,name:'train régional'};return cc==='fr'?{index:0,name:'rame type TGV'}:cc==='de'?{index:1,name:'rame type ICE'}:{index:1,name:'rame rapide'};}
 function train(a,e,z,h,left,right){
  if(store.get('trains778',true)===false)return;const key=String(e.id);let run=S.trains.get(key);if(!run||Date.now()-run.last>90000||a.t<run.at){run={at:a.t,last:Date.now()};S.trains.set(key,run);}run.last=Date.now();while(S.trains.size>30)S.trains.delete(S.trains.keys().next().value);
  const phase=(a.t-run.at-.35)/7;if(phase<0||phase>1)return;
  const type=trainType(e),q=a.worldQ(z),frontIndex=type.index*2,rearIndex=frontIndex+1;
  const atlas=C.A.trains779,front=C.RECT.trains779?.[frontIndex],rear=C.RECT.trains779?.[rearIndex];if(!atlas?.ready||!front||!rear)return;
  // Deux demi-rames solidaires : cabine avant à gauche, cabine arrière à droite.
  const p0=deckPoint(a,e,z,left,h+7),p1=deckPoint(a,e,z,right,h+7),height=64*q;
  const fw=height*front[2]/front[3],rw=height*rear[2]/rear[3],gap=2*q,width=fw+rw+gap;
  const min=Math.max(Math.min(p0[0],p1[0]),-width/2-12*q),max=Math.min(Math.max(p0[0],p1[0]),a.W+width/2+12*q);
  const x=max+(min-max)*phase,u=(x-p0[0])/(p1[0]-p0[0]),y=p0[1]+(p1[1]-p0[1])*u,angle=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
  const c=a.c;c.save();c.beginPath();c.rect(Math.min(p0[0],p1[0]),a.TOP,Math.abs(p1[0]-p0[0]),Math.max(0,Math.max(p0[1],p1[1])-a.TOP));c.clip();
  const axis=(dx,dy=0)=>[x+dx*Math.cos(angle)-dy*Math.sin(angle),y+dx*Math.sin(angle)+dy*Math.cos(angle)];
  // Attelage central derrière les voitures ; aucun retournement miroir des feux.
  line(a,[axis(-width/2+fw-2*q,-height*.2),axis(-width/2+fw+gap+2*q,-height*.2)],a.night?'#39454d':'#566264',Math.max(1,4*q));
  const head=axis(-width/2+fw/2),tail=axis(width/2-rw/2);
  C.stamp(a,'trains779',frontIndex,head[0],head[1],height,false,1,angle);
  C.stamp(a,'trains779',rearIndex,tail[0],tail[1],height,false,1,angle);
  c.restore();S.train={id:e.id,name:type.name,phase,view:'complete',direction:'right-to-left',x,y,width,frontIndex,rearIndex,frontLights:true,tailLights:true,illustrative:true};
 }
 function deckPoint(a,e,z,k,h=0,back=0){const offset=Math.max(-35,Math.min(35,(Number(e.slope)||0)*k*4));return point(a,Math.max(a.d-27,z+offset+back),k,h);}
 // Volumes projetés dans le même espace que la route : aucune pile sur les voies.
 function bridgeGeometry784(scene,tags={}){
  const motorway=scene==='autoroute',stone=tags['bridge:structure']==='arch',steel=/steel|metal|girder|truss/.test([tags.material,tags['bridge:structure']].join(' '));
  return {left:motorway?-1.95:-3.6,right:motorway?2.75:3.6,supports:motorway?[-1.35,1.95]:[-1.95,1.95],halfPier:stone?.25:.17,height:310,thickness:34,depth:25,approach:14,style:stone?'stone':steel?'steel':'concrete'};
 }
 function overpass(a,e){
  const z=a.d+e.distance;if(e.distance< -18)return;const q=a.worldQ(z);if(q<.055||q>1.9)return;
  const g=bridgeGeometry784(a.scene,e.tags),{left,right,height:h,depth}=g;
  const night=a.night,palette=night?{top:'#77838a',front:'#53636e',side:'#344650',under:'#253841',pier:'#687780',edge:'#93a0a5'}:g.style==='stone'?{top:'#cfc5ac',front:'#ab9a7e',side:'#8b806d',under:'#6b6b60',pier:'#bbae92',edge:'#e0d4b8'}:{top:'#d0d1c5',front:'#a9b0a7',side:'#7c8b87',under:'#546865',pier:'#bcc1b3',edge:'#e1e3d4'};
  const p=(k,y,b=0)=>deckPoint(a,e,z,k,y,b);
  function face(coords,col){poly(a,coords.map(v=>p(...v)),col);}
  function box(k0,k1,y0,y1,b0,b1,col=palette.front){
   face([[k0,y0,b1],[k1,y0,b1],[k1,y1,b1],[k0,y1,b1]],palette.side);
   face([[k0,y0,b0],[k0,y0,b1],[k0,y1,b1],[k0,y1,b0]],palette.side);
   face([[k1,y0,b0],[k1,y0,b1],[k1,y1,b1],[k1,y1,b0]],palette.side);
   face([[k0,y1,b0],[k1,y1,b0],[k1,y1,b1],[k0,y1,b1]],palette.top);
   face([[k0,y0,b0],[k1,y0,b0],[k1,y0,b1],[k0,y0,b1]],palette.under);
   face([[k0,y0,b0],[k1,y0,b0],[k1,y1,b0],[k0,y1,b0]],col);
  }
  // Raccords portés par un remblai : la voie continue aux deux extrémités.
  const trackLeft=left-g.approach,trackRight=right+g.approach;
  for(const [end,sg] of [[left,-1],[right,1]]){
   const far=end+sg*g.approach,foot=end+sg*.85,earth=night?'#354b3c':'#849466';
   face([[end,h,-depth*.55],[far,h,-depth*.55],[far,0,-depth*.8],[foot,0,-depth*.8]],earth);
   face([[end,h,depth*.7],[far,h,depth*.7],[far,h,-depth*.55],[end,h,-depth*.55]],night?'#455b44':'#9da574');
   // Culée et mur en aile, bien hors de la route qui passe dessous.
   const k0=Math.min(end,end+sg*.23),k1=Math.max(end,end+sg*.23);
   box(k0,k1,0,h,-depth*.55,depth*.55,palette.side);
   face([[end,h,-depth*.55],[foot,0,-depth*.8],[foot+sg*.28,0,-depth*.8],[end+sg*.28,h,-depth*.55]],palette.front);
   for(let j=1;j<=6;j++){const y=h*j/7;line(a,[p(end,y,-depth*.56),p(end+sg*.23,y,-depth*.56)],palette.side,Math.max(.5,q));}
   face([[end,h+.5,-8],[far,h+.5,-8],[far,h+.5,8],[end,h+.5,8]],night?'#46545d':'#89958c');
   for(const b of [-10,10])line(a,[p(end,h+7,b),p(far,h+7,b)],palette.edge,Math.max(1,3*q));
  }
  // Ombre limitée à la chaussée, à l'aplomb du tablier.
  quad(a,z-depth*.55,z+depth*.55,a.scene==='autoroute'?-.05:-1.15,a.scene==='autoroute'?1.32:1.15,night?'#12232a50':'#233c3c38');
  for(const k of g.supports){
   const w=g.halfPier;
   box(k-w*1.65,k+w*1.65,0,14,-depth*.38,depth*.38,palette.side);
   // Pile trapézoïdale, face et retour latéral, puis chevêtre portant le tablier.
   face([[k-w,14,-8],[k+w,14,-8],[k+w*1.25,h-g.thickness-15,-8],[k-w*1.25,h-g.thickness-15,-8]],palette.pier);
   face([[k+w,14,-8],[k+w,14,9],[k+w*1.25,h-g.thickness-15,9],[k+w*1.25,h-g.thickness-15,-8]],palette.side);
   box(k-w*1.9,k+w*1.9,h-g.thickness-24,h-g.thickness,-depth*.5,depth*.5);
   if(g.style==='stone')for(let y=30;y<h-g.thickness-20;y+=32)line(a,[p(k-w,y,-8.1),p(k+w,y,-8.1)],palette.side,Math.max(.5,q));
  }
  box(left,right,h-g.thickness,h,-depth*.5,depth*.5);
  // Nervures visibles de la sous-face et corniche continue.
  for(const b of [-8,0,8])line(a,[p(left,h-g.thickness,b),p(right,h-g.thickness,b)],palette.side,Math.max(.6,3*q));
  box(left-.025,right+.025,h-4,h+5,-depth*.54,-depth*.43,palette.edge);
  // Voie portée au-dessus, avec deux rails distincts pour le ferroviaire.
  face([[left,h+.5,-8],[right,h+.5,-8],[right,h+.5,8],[left,h+.5,8]],night?'#46545d':'#89958c');
  if(e.kind==='rail'){
   face([[trackLeft,h+1,-7],[trackRight,h+1,-7],[trackRight,h+1,7],[trackLeft,h+1,7]],night?'#555c60':'#a8a195');
   for(let k=trackLeft;k<trackRight;k+=.2)line(a,[p(k,h+2,-6.5),p(k,h+2,6.5)],night?'#3e4649':'#746f63',Math.max(.6,2.8*q));
   for(const b of [-4.5,4.5])line(a,[p(trackLeft,h+4,b),p(trackRight,h+4,b)],palette.edge,Math.max(1,2.5*q));
  }else{
   for(let k=trackLeft;k<trackRight;k+=.5)line(a,[p(k,h+2,0),p(k+.22,h+2,0)],night?'#b4bdb3':'#ece9cd',Math.max(.7,1.8*q));
  }
  function railing(b){
   if(g.style==='steel'){
    const col=night?'#78969e':'#647f7a';
    for(let j=0;j<12;j++){const k=left+(right-left)*j/12,k1=left+(right-left)*(j+1)/12;line(a,[p(k,h+7,b),p(k,h+70,b),p(k1,h+7,b),p(k1,h+70,b)],col,Math.max(1,5*q));}
    for(const y of [h+7,h+70])line(a,[p(left,y,b),p(right,y,b)],col,Math.max(1,7*q));
   }else{
    for(let j=0;j<=22;j++){const k=left+(right-left)*j/22;line(a,[p(k,h+6,b),p(k,h+32,b)],palette.side,Math.max(.7,2.3*q));}
    for(const y of [h+15,h+32])line(a,[p(left,y,b),p(right,y,b)],palette.edge,Math.max(.8,2.5*q));
   }
  }
  railing(depth*.5);
  if(e.kind==='rail'&&e.distance<300)train(a,e,z,h,trackLeft,trackRight);
  railing(-depth*.5);
 }
 function arch(a,z,k0=0,width=1.65){const shape=[[-width,0],[-width,205],[-width*.82,310],[-width*.42,380],[0,400],[width*.42,380],[width*.82,310],[width,205],[width,0]];return shape.map(([k,h])=>point(a,z,k+k0,h));}
 function portal(a,tun){
  const z=a.d+tun.start,q=a.worldQ(z),mid=a.scene==='autoroute'?.665:0,width=a.scene==='autoroute'?.85:1.65;if(q<.06||q>1.9)return;
  const outer=arch(a,z,mid,width*1.16),inner=arch(a,z,mid,width);poly(a,outer,a.night?'#5c6870':'#b3b6aa');poly(a,inner,'#18252d');line(a,inner,a.night?'#394953':'#697981',Math.max(1,10*q));
  for(const sg of [-1,1]){const p=point(a,z,mid+sg*width*.7,260);ellipse(a,p[0],p[1],7*q,2.3*q,'#f2e4a7');}
 }
 function rockProfile(){const p=window.Regions777?.current(),id=p?.id;return id==='alsace'||id==='german-timber'?0:['bretagne','nordic','baltic','norway-coast'].includes(id)?1:['provence','med','andalucia','tuscany'].includes(id)?2:3;}
 function rock(a,z,sg,index,mapped=false){
  const q=a.worldQ(z);if(q<.07||q>1.8||!C.A.rocks778?.ready||window.Places770?.bankSide(sg))return;const p=point(a,z,sg*2.5),height=(index===1?210:330)*q,ref=C.RECT.rocks778[index],width=height*ref[2]/ref[3],edge=point(a,z,sg*1.65);const x=edge[0]+sg*width*.59;
  C.stamp(a,'rocks778',index,x,p[1],height,sg<0);if(a.weather?.snow>0){a.c.save();a.c.strokeStyle=a.night?'#c6d5dddd':'#edf3ecdf';a.c.lineWidth=Math.max(1,5*q);a.c.beginPath();a.c.moveTo(x-width*.3,p[1]-height*.84);a.c.lineTo(x+width*.24,p[1]-height*.82);a.c.stroke();a.c.restore();}S.rocks.push({z,sg,index,mapped});
 }
 function objects(a){
  if(S.frame!==a.t){S.frame=a.t;S.train=null;S.rocks=[];}if(!on())return [];const state=I.current(),out=[];if(!state.tunnel?.inside)S.tunnel=null;
  for(const e of state.crossings)if(e.distance>=-18&&e.distance<=650)out.push({z:a.d+e.distance,draw:()=>overpass(a,e)});
  if(state.tunnel&&!state.tunnel.inside&&state.tunnel.start>0&&state.tunnel.start<450)out.push({z:a.d+state.tunnel.start,draw:()=>portal(a,state.tunnel)});
  if(a.scene==='foret'&&store.get('rocks778',true)!==false){
   const h=Number.isFinite(loc?.brg)?loc.brg:null,mapped=I.S.pos&&I.coord(loc)&&Date.now()-I.S.at<600000&&I.metres(loc,I.S.pos)<1400&&h!==null?I.S.rocks.map(r=>{const p=r.geometry[Math.floor(r.geometry.length/2)],v={x:(p.lon-loc.lon)*111320*Math.cos(loc.lat*Math.PI/180),y:(p.lat-loc.lat)*111320},rad=h*Math.PI/180;return {id:r.id,ahead:v.x*Math.sin(rad)+v.y*Math.cos(rad),side:v.x*Math.cos(rad)-v.y*Math.sin(rad)};}).filter(r=>r.ahead>15&&r.ahead<400&&Math.abs(r.side)>8&&Math.abs(r.side)<160).slice(0,2):[];
   for(const r of mapped)out.push({z:a.d+r.ahead,draw:()=>rock(a,a.d+r.ahead,r.side<0?-1:1,rockProfile(),true)});
   if(!mapped.length){const anchor=Math.floor((a.roadTravel+80)/1050)*1050+410,dist=anchor-a.roadTravel;if(dist>10&&dist<330){const sg=Math.floor(anchor/1050)%2?-1:1;out.push({z:a.d+dist,draw:()=>rock(a,a.d+dist,sg,rockProfile())});}}
  }return out;
 }
 function roadwayBridge(a,state){if(!state.roadBridge)return;const k=a.scene==='autoroute'?[.02,1.27]:[-1.15,1.15];for(const side of k)for(const h of [20,38])line(a,[point(a,a.d-12,side,h),point(a,a.d+Math.min(300,state.roadBridge.remaining),side,h)],a.night?'#8a9d9e':'#a2afa8',2);}
 function tunnelBase(a){
  const tun=I.current().tunnel;if(!on()||!tun?.inside)return false;S.tunnel={...tun,illustrativeInterior:true};const c=a.c,mid=a.scene==='autoroute'?.665:0,half=a.scene==='autoroute'?.85:1.65;
  const g=c.createLinearGradient(0,a.TOP,0,a.BOT);g.addColorStop(0,'#14222c');g.addColorStop(.5,'#263740');g.addColorStop(1,'#44545a');c.fillStyle=g;c.fillRect(0,a.TOP,a.W,a.BOT-a.TOP);
  const floor=[point(a,a.d-14,mid-half*1.3),point(a,a.d+1100,mid-half*1.3),point(a,a.d+1100,mid+half*1.3),point(a,a.d-14,mid+half*1.3)];poly(a,floor,'#4e5a5e');
  const edges=a.scene==='autoroute'?[.11,1.2]:[-1.08,1.08];quad(a,a.d-14,a.d+1100,edges[0],edges[1],'#3b494e');
  for(const sg of [-1,1]){const wall=[point(a,a.d-14,mid+sg*half),point(a,a.d+1100,mid+sg*half),point(a,a.d+1100,mid+sg*half,220),point(a,a.d-14,mid+sg*half,220)];poly(a,wall,sg<0?'#64716e':'#566765');for(const hh of [20,100,180])line(a,[point(a,a.d-14,mid+sg*half,hh),point(a,a.d+1100,mid+sg*half,hh)],'#a1b0a67d',1);}
  const phase=a.roadTravel%38;for(let n=18;n>=0;n--){const rel=15+n*38-phase;if(rel< -14)continue;const z=a.d+rel,q=a.worldQ(z);line(a,arch(a,z,mid,half),'#87948b70',Math.max(.6,3*q));
   for(const sg of [-1,1]){const p=point(a,z,mid+sg*half*.63,324),far=point(a,z+9,mid+sg*half*.63,324);line(a,[p,far],'#fff1c2',Math.max(1,8*q));ellipse(a,(p[0]+far[0])/2,(p[1]+far[1])/2,13*q,5*q,'#fff0b224');}
   for(const side of edges)line(a,[point(a,z,side),point(a,z+20,side)],'#d3d9c3',Math.max(.7,3*q));const lane=a.scene==='autoroute'?.555:0;line(a,[point(a,z,lane),point(a,z+16,lane)],'#e1debf',Math.max(.7,3*q));
  }
  if(tun.remaining!==null&&tun.remaining<550){const opening=arch(a,a.d+Math.max(8,tun.remaining),mid,half*.91);poly(a,opening,a.night?'#647d8a':'#c5dbe0');const q=a.worldQ(a.d+Math.max(8,tun.remaining));ellipse(a,point(a,a.d+Math.max(8,tun.remaining),mid,80)[0],point(a,a.d+Math.max(8,tun.remaining),mid,80)[1],75*q,65*q,'#e5e8ca60');}
  return true;
 }
 function tunnelFixtures(a){
  const tun=I.current().tunnel;if(!tun?.inside)return;const mid=a.scene==='autoroute'?.665:0,half=a.scene==='autoroute'?.85:1.65,progress=tun.progress||0,spacing=110,phase=progress%spacing;
  if(tun.length===null||tun.length>180)for(let n=2;n>=0;n--){const rel=40+n*spacing-phase;if(rel<8||rel>330)continue;const z=a.d+rel,q=a.worldQ(z),side=mid+half*.99,p=point(a,z,side),top=point(a,z,side,100),back=point(a,z+8,side,100),floor=point(a,z+8,side);poly(a,[p,floor,back,top],'#23745b');line(a,[p,top,back,floor],'#a3c7ad',Math.max(.5,q));const sign=point(a,z+2,side,135);a.c.fillStyle='#287d59';a.c.fillRect(sign[0]-22*q,sign[1]-12*q,44*q,21*q);text(a,'SORTIE',sign[0],sign[1]+3*q,Math.max(5,9*q),'#e9f3df');}
  if(store.get('service778',true)!==false&&tun.length>500){const bay=tun.length*.52-progress;if(bay>8&&bay<260){const z=a.d+bay,k=mid+half*1.04,p=point(a,z,k),q=a.worldQ(z);quad(a,z-4,z+20,mid+half*.76,mid+half*1.7,'#6b7571');C.stamp(a,'rolling778',3,p[0],p[1],100*q,false);S.tunnel.serviceVehicle={illustrative:true,along:bay};}}
  // Les plots bleus servent de repère visuel d'interdistance ; les issues restent vertes.
  // Aucun espacement réglementaire ni distance réelle d'évacuation n'est déduit du décor.
  S.tunnel.blueMarkers=[];
  const markerStep=75,markerPhase=progress%markerStep;
  if(store.get('blueTunnel779',true)!==false)for(let n=5;n>=0;n--){const rel=22+n*markerStep-markerPhase;if(rel<6||rel>360)continue;const z=a.d+rel,q=a.worldQ(z);for(const sg of [-1,1]){const p=point(a,z,mid+sg*half*.97,32);ellipse(a,p[0],p[1],Math.max(2,9*q),Math.max(1,4*q),'#43b8ff55');ellipse(a,p[0],p[1],Math.max(.8,3*q),Math.max(.8,2*q),'#91e3ff');}S.tunnel.blueMarkers.push({distance:rel,illustrative:true});}
  if(tun.length===null||tun.length>180){const ahead=((40-phase)%spacing+spacing)%spacing,behind=(spacing-ahead)%spacing;S.tunnel.exitDistances={ahead,behind,illustrative:true};
   for(const sg of [-1,1]){const q=a.worldQ(a.d+22),p=point(a,a.d+22,mid+sg*half*.96,115),w=142*q,h=44*q;a.c.fillStyle='#145943';a.c.fillRect(p[0]-w/2,p[1]-h/2,w,h);text(a,'ISSUES · DÉCOR',p[0],p[1]-4*q,Math.max(6,10*q),'#d7e9db');text(a,'↓ '+Math.round(behind)+' m   ↑ '+Math.round(ahead)+' m',p[0],p[1]+13*q,Math.max(6,12*q),'#f2fbef');}}
  caption(a,tun.estimated?'Tunnel · position estimée':'Tunnel · intérieur illustré',tun.estimated?'#f0d198':'#dce8e6');
 }
 function overlay(a){if(!on())return;roadwayBridge(a,I.current());if(S.train&&S.frame===a.t)caption(a,'Train animé · '+S.train.name);}
 Decor766.worldObjects(objects);Decor766.overlay(overlay);
 window.Structures778={S,bridgeGeometry:bridgeGeometry784,objects,tunnelBase,tunnelFixtures,overpass,portal,rock,trainType};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Ponts et tunnels cartographiés','Ouvrages de la route reconnue. L’intérieur, les issues dessinées et les véhicules de service sont illustratifs ; aucun secours réel n’est annoncé.',chipBtn(p,'structures778:infrastructure778',on()?'Activés':'Désactivés',on()))+setRow(p,'Trains sur les ponts ferroviaires','Animations sur les ouvrages détectés. Aucun suivi de position réelle des trains.',chipBtn(p,'structures778:trains778',store.get('trains778',true)!==false?'Activés':'Désactivés',store.get('trains778',true)!==false))+setRow(p,'Balises bleues du tunnel','Repères lumineux illustrés. Les issues vertes et leurs distances dessinées ne sont pas des indications de secours réelles.',chipBtn(p,'structures778:blueTunnel779',store.get('blueTunnel779',true)!==false?'Activées':'Désactivées',store.get('blueTunnel779',true)!==false))+setRow(p,'Véhicule de service illustré','Décor occasionnel dans une niche de tunnel ; aucune intervention réelle signalée.',chipBtn(p,'structures778:service778',store.get('service778',true)!==false?'Activé':'Désactivé',store.get('service778',true)!==false))+setRow(p,'Roches et falaises en forêt','Affleurements illustrés occasionnels ; repères OSM lorsqu’ils sont disponibles.',chipBtn(p,'structures778:rocks778',store.get('rocks778',true)!==false?'Activés':'Désactivés',store.get('rocks778',true)!==false));}
 const a0=window.act;window.act=function(a){if(a.startsWith('structures778:')){const k=a.split(':')[1];if(!['infrastructure778','trains778','rocks778','service778','blueTunnel779'].includes(k))return;store.set(k,store.get(k,true)===false);I.invalidate();render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
})();
