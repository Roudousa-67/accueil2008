/* Quartiers illustrés : volumes variés, équipements et transports animés au loin. */
(() => {
 'use strict';
 const C=City768,R=Regions777,S={lots:[],transport:null,frame:null},on=()=>C.on()&&store.get('urban780',true)!==false;
 C.registerAtlas('services780','urban/services780.webp',[[47, 39, 751, 421], [862, 12, 630, 465], [43, 460, 727, 550], [861, 508, 595, 499]],[]);
 const mod=(n,d)=>((n%d)+d)%d;
 function variant(id){const n=mod(id,12);return {scale:[.72,1.08,.88,1.32,.96,.82,1.18,.76,1.02,1.42,.90,1.14][n],tower:n===9};}
 function decorate(style,id){
  if(!on())return style;const v=variant(id),p=style.regionProfile;
  if(v.tower&&C.A.apartments.ready)return {asset:'apartments',index:1,height:565};
  if(p){const sh=p.shape||{},e=(sh.eave||215)*v.scale*(v.tower?1.55:1),ridge=v.tower?e+10:e+((sh.ridge||295)-(sh.eave||215))*v.scale;return {...style,regionProfile:{...p,shape:{...sh,eave:e,ridge,flat:v.tower||sh.flat}},height:style.height*v.scale};}
  return {...style,height:style.height*v.scale*(v.tower?1.35:1)};
 }
 const p=(a,z,k,h=0)=>a.blockPoint(z,k,h);
 function poly(a,pts,col){const c=a.c;c.fillStyle=col;c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fill();}
 function line(a,pts,col,w=1){const c=a.c;c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke();}
 function face(a,z0,z1,k,h0,h1,col){poly(a,[p(a,z0,k,h1),p(a,z1,k,h1),p(a,z1,k,h0),p(a,z0,k,h0)],col);}
 function ground(a,z0,z1,k0,k1,col){poly(a,[p(a,z0,k0),p(a,z1,k0),p(a,z1,k1),p(a,z0,k1)],col);}
 function box(a,z0,z1,k0,k1,h,col){face(a,z0,z1,k0,0,h,col);poly(a,[p(a,z0,k0),p(a,z0,k1),p(a,z0,k1,h),p(a,z0,k0,h)],a.night?'#263642':'#9caba8');poly(a,[p(a,z0,k0,h),p(a,z1,k0,h),p(a,z1,k1,h),p(a,z0,k1,h)],a.night?'#46545d':'#bac4bf');}
 function words(){const cc=C.context().cc;return ({de:['MARKT','KINO','RATHAUS'],at:['MARKT','KINO','RATHAUS'],it:['NEGOZI','CINEMA','MUNICIPIO'],es:['TIENDAS','CINE','AYUNTAMIENTO'],gb:['SHOPS','CINEMA','TOWN HALL'],nl:['WINKELS','BIOSCOOP','GEMEENTEHUIS']})[cc]||['COMMERCES','CINÉMA','MAIRIE'];}
 function sign(a,z0,z1,k,h,label,col='#254d5c'){
  face(a,z0,z1,k,h-29,h+8,col);const x=p(a,(z0+z1)/2,k,h-15),q=a.worldQ((z0+z1)/2),w=Math.abs(p(a,z1,k,h)[0]-p(a,z0,k,h)[0]);if(w<8)return;const c=a.c;c.save();c.fillStyle='#f6ecd4';c.font='bold '+Math.max(5,17*q)+'px Inter,Arial,sans-serif';c.textAlign='center';c.fillText(label,x[0],x[1],w*.92);c.restore();
 }
 function parking(a,z,sg){
  ground(a,z,z+64,sg*1.66,sg*2.85,a.night?'#34404a':'#929a97');
  for(let j=0;j<9;j++){const zz=z+2+j*6;line(a,[p(a,zz,sg*1.92),p(a,zz,sg*2.88)],'#dbe0d2',Math.max(.6,a.worldQ(zz)*2));if(j%3!==1){box(a,zz+.8,zz+4.5,sg*2.13,sg*2.78,25,['#728a98','#a55649','#e3ded0','#45566c'][j%4]);face(a,zz+1.5,zz+3.5,sg*2.12,13,24,a.night?'#274451':'#597888');}}
  const b=p(a,z+3,sg*1.77,48),q=a.worldQ(z+3);line(a,[p(a,z+3,sg*1.77),b],'#899b9c',Math.max(.7,q*2));a.c.fillStyle='#2d6986';a.c.fillRect(b[0]-10*q,b[1]-18*q,20*q,23*q);a.c.fillStyle='#fff5db';a.c.font='bold '+Math.max(5,18*q)+'px Arial';a.c.textAlign='center';a.c.fillText('P',b[0],b[1]);
 }
 function role(id,sg){const n=mod(id+(sg>0?7:0),24);return n===0?'shops':n===6?'cinema':n===13?'town':n===19?'metro':[23,1,5,7,12,14,18,20].includes(n)?'open':null;}
 function sprite(a,kind){
  if(!C.A.services780?.ready||kind==='town'&&!['fr',''].includes(String(C.context().cc||'')))return false;
  const index={shops:0,cinema:1,town:2,metro:3}[kind],q=a.worldQ(a.z+7),height=(kind==='town'?325:kind==='cinema'?245:kind==='metro'?150:195)*q,r=C.RECT.services780[index],width=height*r[2]/r[3],foot=p(a,a.z+7,a.sg*(kind==='metro'?1.92:2.95));
  return C.stamp(a,'services780',index,foot[0]+a.sg*width*.5,foot[1],height,a.sg<0);
 }
 function station(a){
  const {z,sg}=a,k=sg*2.05;if(store.get('transit780',true)!==false){const zz=z+40,phase=mod(a.t,18)/18,kk=sg*(2.1+phase*2.8),q=a.worldQ(zz);line(a,[p(a,zz,sg*1.9,95),p(a,zz,sg*5.9,95)],'#68818a',Math.max(1,5*q));const l=p(a,zz,kk,100),r=p(a,zz,kk+sg*1.35,100),h=35*q,x=Math.min(l[0],r[0]),width=Math.abs(l[0]-r[0]);a.c.fillStyle=a.night?'#5a8285':'#a9c9c4';a.c.fillRect(x,l[1]-h,width,h);for(let j=0;j<6;j++){a.c.fillStyle=a.night?'#f0d496':'#385e6d';a.c.fillRect(x+width*(.05+j*.15),l[1]-h*.82,width*.1,h*.46);}line(a,[[x+width*.45,l[1]-h],[x+width*.5,l[1]-h-10*q],[x+width*.55,l[1]-h]],'#70818c',Math.max(.7,q));}ground(a,z,z+28,sg*1.65,sg*3.5,a.night?'#48505a':'#bcbcaf');ground(a,z+6,z+23,sg*2.1,sg*3.2,'#243b49');
  for(let j=0;j<7;j++){const zz=z+6+j*2.3;line(a,[p(a,zz,sg*2.1),p(a,zz,sg*3.2)],'#a4ada9',Math.max(.6,2*a.worldQ(zz)));}
  for(const kk of [sg*2.04,sg*3.27]){line(a,[p(a,z+5,kk,38),p(a,z+24,kk,38)],'#66868a',Math.max(.8,3*a.worldQ(z)));for(let j=0;j<5;j++)line(a,[p(a,z+5+j*4.6,kk),p(a,z+5+j*4.6,kk,38)],'#6e8385',Math.max(.6,a.worldQ(z)*2));}
  if(sprite(a,'metro'))return;box(a,z+1,z+4,k,k+sg*.13,120,a.night?'#2a545b':'#448789');sign(a,z+.4,z+5,k-sg*.01,115,'M','#286b8a');sign(a,z+6,z+25,sg*3.3,55,'MÉTRO');
 }
 function publicLot(a,kind){
  const {z,sg}=a,k=sg*2.95,h=kind==='cinema'?190:kind==='town'?235:145,w=words();
  if(kind==='open')return;if(kind==='metro'){station(a);return;}
  if(kind==='town')ground(a,z,z+64,sg*1.66,sg*2.94,a.night?'#48545a':'#c3bdab');else parking(a,z,sg);
  if(sprite(a,kind))return;
  box(a,z+4,z+61,k,k+sg*1.8,h,a.night?'#384852':kind==='cinema'?'#9c7162':kind==='town'?'#ded0af':'#bdc6bd');
  const ref=R.ref(R.forLot(a)),atlas=C.A[ref.asset],r=C.RECT[ref.asset]?.[ref.index];if(atlas?.ready&&r){if(a.night&&!atlas.night)C.stamp(a,ref.asset,ref.index,-10000,0,30);const im=a.night?atlas.night:atlas.image;C.textureQuad(a.c,im,[r[0]+r[2]*.1,r[1]+r[3]*.48,r[2]*.51,r[3]*.44],[p(a,z+4,k,h),p(a,z+61,k,h),p(a,z+61,k),p(a,z+4,k)],2);C.textureQuad(a.c,im,[r[0]+r[2]*.1,r[1]+r[3]*.48,r[2]*.51,r[3]*.44],[p(a,z+4,k,h),p(a,z+4,k+sg*1.8,h),p(a,z+4,k+sg*1.8),p(a,z+4,k)],2);}
  for(let j=0;j<9;j++){const zz=z+6+j*6;face(a,zz,zz+3.7,k-sg*.012,12,kind==='town'?72:82,a.night?'#628686':'#517c87');if(kind==='town')face(a,zz,zz+3.7,k-sg*.012,115,175,a.night&&j%2?'#efd58d':'#577d88');}
  sign(a,z+5,z+60,k-sg*.025,kind==='town'?107:h-10,w[kind==='shops'?0:kind==='cinema'?1:2],kind==='cinema'?'#722f43':'#31545b');
  if(kind==='cinema'){poly(a,[p(a,z+3.9,k,120),p(a,z+3.9,k+sg*1.8,120),p(a,z+3.9,k+sg*1.8,175),p(a,z+3.9,k,175)],'#78364a');const b=p(a,z+3.8,k+sg*.9,137),q=a.worldQ(z+4);a.c.fillStyle='#f5e3c0';a.c.font='bold '+Math.max(6,23*q)+'px Arial';a.c.textAlign='center';a.c.fillText(w[1],b[0],b[1],Math.abs(p(a,z+4,k)[0]-p(a,z+4,k+sg*1.8)[0])*.88);for(let j=0;j<3;j++){face(a,z+12+j*13,z+22+j*13,k-sg*.03,95,145,['#cfb06f','#688f94','#966a82'][j]);}for(let j=0;j<11;j++){const b=p(a,z+4+j*5.3,k-sg*.03,h+5),q=a.worldQ(z);a.c.fillStyle=a.night?'#ffe29b':'#e8d4a0';a.c.fillRect(b[0],b[1],Math.max(1,q*3),Math.max(1,q*3));}}
  if(kind==='town'){const mid=z+32;box(a,mid-3,mid+3,k,k+sg*.75,300,a.night?'#526065':'#c7b58d');const clock=p(a,mid,k-sg*.02,271),q=a.worldQ(mid);a.c.fillStyle='#eee4c6';a.c.beginPath();a.c.arc(clock[0],clock[1],Math.max(1,12*q),0,Math.PI*2);a.c.fill();line(a,[[clock[0],clock[1]-8*q],clock,[clock[0]+6*q,clock[1]]],'#384b52',Math.max(.7,q));const b=p(a,z+7,sg*2.18);a.bench?.(b[0],b[1],42*a.worldQ(z+7));}
 }
 function frontage(a){
  if(!on()||a.scene!=='ville')return C.frontage(a);
  if(S.frame!==a.t){S.frame=a.t;S.lots=[];}if(Places770.bankSide(a.sg))return true;
  const kind=role(a.id,a.sg);if(kind){if(a.z-a.d>=-28&&a.z-a.d<=520&&a.worldQ(a.z)<2.1){publicLot(a,kind);S.lots.push({id:a.id,sg:a.sg,kind,illustrative:true});}return true;}
  return C.frontage(a);
 }
 function horizon(a){
  S.transport=null;if(!on()||a.scene!=='ville'||store.get('transit780',true)===false||Infrastructure778.current().tunnel?.inside)return;
  const c=a.c,left=a.W*.02,right=a.W*.32,y=a.HZ+5,w=right-left;
  // Ligne latérale au loin : ne traverse jamais la chaussée au point de fuite.
  c.save();c.beginPath();c.rect(left,a.TOP,w,a.HZ-a.TOP+20);c.clip();
  for(const dy of [3,6])line(a,[[left,y+dy],[right,y+dy]],a.night?'#849aa2':'#6f8585',1);
  for(let j=0;j<5;j++){const x=left+j*w/4;line(a,[[x,y+6],[x,y-28]],'#82918d',1);}line(a,[[left,y-25],[right,y-25]],'#788b89',.7);
  const metro=['paris','berlin','roma','rome','wien','vienne','madrid','athens','athenes'].includes(R.fold(C.context().city)),phase=mod(a.t,22)/22,x=left-125+phase*(w+250),col=metro?'#7eabad':'#b8d4cd';
  for(let j=0;j<3;j++){const xx=x+j*37;c.fillStyle=a.night?'#49696e':col;c.beginPath();c.roundRect(xx,y-13,35,17,4);c.fill();for(let k=0;k<4;k++){c.fillStyle=a.night?'#f3dc9b':'#365768';c.fillRect(xx+4+k*7,y-10,5,7);}c.fillStyle='#647878';c.fillRect(xx+2,y+2,31,3);}
  line(a,[[x+45,y-14],[x+53,y-24],[x+61,y-14]],'#667e85',1);const stop=left+w*.72;c.fillStyle=a.night?'#596e76':'#b1c4bf';c.fillRect(stop,y-16,44,3);for(const dx of [2,39])c.fillRect(stop+dx,y-13,2,18);c.fillStyle='#297b80';c.fillRect(stop+5,y-10,6,8);c.restore();S.transport={kind:metro?'metro':'tram',phase,illustrative:true};
 }
 Decor766.frontage(frontage,C.spacing);Decor766.horizon(horizon);
 window.Urban780={S,on,variant,decorate,role,publicLot,frontage,horizon};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Quartiers de ville','Hauteurs variées, tours, commerces avec parkings, cinéma, mairie et accès de métro illustrés.',chipBtn(p,'urban780:urban780',on()?'Activés':'Désactivés',on()))+setRow(p,'Transports urbains au loin','Tramway ou métro animé dans le décor. Animation illustrative.',chipBtn(p,'urban780:transit780',store.get('transit780',true)!==false?'Activés':'Désactivés',store.get('transit780',true)!==false));}
 const a0=window.act;window.act=function(a){if(a==='urban780:urban780'||a==='urban780:transit780'){const key=a.split(':')[1];store.set(key,store.get(key,true)===false);render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
})();
