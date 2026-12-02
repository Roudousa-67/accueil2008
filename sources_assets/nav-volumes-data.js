/* Volumes de maisons projetés avec les coordonnées du sol : murs, pignons et pans de toiture séparés. */
(() => {
 'use strict';
 const MATERIAL={timber:{wall:'#d5bca3',end:'#b59b82',roof:'#a95f40',dark:'#754531',beam:'#654936'},stone:{wall:'#c8c3b5',end:'#a7a79f',roof:'#626e7b',dark:'#46515d'},med:{wall:'#ddbd8e',end:'#bc9b71',roof:'#b46e49',dark:'#895236'},alpine:{wall:'#aa8461',end:'#86674b',roof:'#8e6b52',dark:'#644f40'},brick:{wall:'#bf8e76',end:'#98735f',roof:'#717680',dark:'#4e5561'},nordic:{wall:'#ad5f4a',end:'#844737',roof:'#626773',dark:'#464e58'},white:{wall:'#eeece1',end:'#cbcfc9',roof:'#d9ded8',dark:'#a8b4b2'},central:{wall:'#dfc9a5',end:'#baa786',roof:'#aa6950',dark:'#7d4d3b'}};
 function geometry(api,f='central',joined=true){
  const sh=api.shape||{},hs=api.heightScale||1;
  const sg=api.sg,z0=api.z+(joined?0:3),z1=api.z+(joined?32:28),k0=sg*(joined?1.64:1.95),k1=k0+sg*(f==='alpine'?1.7:1.48),mid=(z0+z1)/2,eave=(sh.eave||(f==='white'?232:f==='alpine'||f==='nordic'?202:215))*hs,ridge=(sh.ridge||(f==='white'?244:f==='timber'?310:f==='alpine'||f==='nordic'?285:f==='med'?263:295))*hs;
  const p=(z,k,h=0)=>{const a=api.blockPoint(z,k,h);return {x:a[0],y:a[1],z,k,h};},A=p(z0,k0),B=p(z1,k0),D=p(z0,k1),E=p(z1,k1),Ae=p(z0,k0,eave),Be=p(z1,k0,eave),De=p(z0,k1,eave),Ee=p(z1,k1,eave),Ri=p(mid,k0,ridge),Ro=p(mid,k1,ridge);
  const front=sg<0?[Ae,Be,B,A]:[Be,Ae,A,B],side=sg<0?[De,Ae,A,D]:[Ae,De,D,A];
  const ki=k0-sg*.045,ko=k1+sg*.06,near=p(z0-.7,ki,eave+5),nearOut=p(z0-.7,ko,eave+5),far=p(z1+.7,ki,eave+5),farOut=p(z1+.7,ko,eave+5),ridgeIn=p(mid,ki,ridge+3),ridgeOut=p(mid,ko,ridge+3);
  const flat=f==='white'||!!sh.flat,roofs=flat?[[p(z0-.5,ki,eave+5),p(z1+.5,ki,eave+5),p(z1+.5,ko,eave+5),p(z0-.5,ko,eave+5)]]:[[ridgeIn,far,farOut,ridgeOut],[near,ridgeIn,ridgeOut,nearOut]];
  return {flat,sg,z0,z1,k0,k1,mid,eave,ridge,front,side,roofs,gable:[Ae,Be,Ri],p,footprint:[A,B,E,D],near,nearOut,far,farOut,ridgeIn,ridgeOut,depth:Math.abs(k1-k0),thickness:7};
 }
 const xy=pts=>pts.map(p=>[p.x,p.y]);
 function poly(c,pts,color){c.fillStyle=color;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();}
 function line(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}
 function crop(rect,f){
  const [x,y,w,h]=rect,white=f==='white',nord=f==='nordic',u=white?.08:.10,v=white?.28:nord?.30:.48;
  return [x+w*u,y+h*v,w*(white?.60:nord?.50:.51),h*(white?.62:nord?.59:.44)];
 }
 const roofCache=new Map();
 function roofTexture(f,night,material){
  const key=f+':'+night+':'+(material?.roof||'');if(roofCache.has(key))return roofCache.get(key);const cv=document.createElement('canvas');cv.width=256;cv.height=128;const c=cv.getContext('2d'),m=material||MATERIAL[f]||MATERIAL.central;if(!c)return null;
  const rgb=(night?'#394653':m.roof).match(/\w\w/g).map(v=>parseInt(v,16)),colour=n=>'rgb('+rgb.map(v=>Math.max(0,Math.min(255,v+n))).join(',')+')';
  c.fillStyle=colour(-18);c.fillRect(0,0,256,128);
  for(let row=0;row<9;row++)for(let col=-1;col<9;col++){
   const x=col*32+(row%2)*16,y=row*16,shade=((row*17+col*11+91)%19)-9;
   c.fillStyle=colour(shade);c.fillRect(x+1,y+1,30,15);c.fillStyle=colour(shade+13);c.fillRect(x+2,y+1,28,1);c.fillStyle=colour(shade-17);c.fillRect(x+30,y+2,1,14);
   if(['timber','med','central'].includes(f)){c.fillStyle=colour(shade+7);c.fillRect(x+7,y+3,3,10);c.fillStyle=colour(shade-7);c.fillRect(x+21,y+3,2,11);}
  }
  roofCache.set(key,cv);return cv;
 }
 function chimney(c,g,m,night,q){
  const z=g.z0+(g.mid-g.z0)*.62,k=g.k0+g.sg*.72,h=g.eave+(g.ridge-g.eave)*.62+4,top=h+38,p=(zz,kk,hh)=>g.p(zz,kk,hh),a=p(z,k,h),b=p(z+3.4,k,h),d=p(z,k+g.sg*.12,h),e=p(z+3.4,k+g.sg*.12,h),at=p(z,k,top),bt=p(z+3.4,k,top),dt=p(z,k+g.sg*.12,top),et=p(z+3.4,k+g.sg*.12,top);
  poly(c,[a,b,bt,at],night?'#51545b':'#b0927d');poly(c,[a,d,dt,at],night?'#383f48':'#8e7d70');poly(c,[at,bt,et,dt],night?'#87919b':'#ddd2bb');line(c,[at,bt,et,dt,at],night?'#2a343d':'#6b665f',Math.max(.5,q));
 }
 function draw(api,{family:f='central',ref,joined=true}){
  if(window.Regions777)api=Regions777.volume(api,f);
  const C=window.City768,a=C&&C.A[ref.asset],r=C&&C.RECT[ref.asset]?.[ref.index];if(!a?.ready||!r||typeof api.blockPoint!=='function')return false;
  if(api.night&&!a.night)C.stamp(api,ref.asset,ref.index,-10000,0,30);const im=api.night?a.night:a.image;if(!im)return false;
  const g=geometry(api,f,joined),{c}=api,m={...(MATERIAL[f]||MATERIAL.central),...(api.material||{})},q=api.worldQ(g.z0),night=!!api.night,bands=q<.18?1:2;
  if(q<.045||q>2.4)return true;
  c.save();
  // Ombres de contact et portée, projetées sur le terrain hors de la chaussée.
  const shadow=g.footprint.map(p=>g.p(p.z+8,p.k+g.sg*.25));poly(c,shadow,night?'#08131f38':'#26302e28');
  poly(c,g.footprint,night?'#07131d55':'#35403738');
  // Le pignon de rue et le mur perpendiculaire partagent leurs sommets.
  poly(c,g.front,night?'#34404b':m.wall);C.textureQuad(c,im,api.wallCrop?[r[0]+r[2]*api.wallCrop[0],r[1]+r[3]*api.wallCrop[1],r[2]*api.wallCrop[2],r[3]*api.wallCrop[3]]:crop(r,f),g.front,bands);
  poly(c,g.side,night?'#26323e':m.end);C.textureQuad(c,im,api.wallCrop?[r[0]+r[2]*api.wallCrop[0],r[1]+r[3]*api.wallCrop[1],r[2]*api.wallCrop[2],r[3]*api.wallCrop[3]]:crop(r,f),g.side,bands);poly(c,g.side,night?'#0a183252':'#26334435');
  // Soubassement maçonné et arêtes : aucun rectangle ne remplit le ciel autour du toit.
  for(const face of [g.front,g.side]){const base=[face[3],face[2]],top=base.map(p=>g.p(p.z,p.k,12));poly(c,[top[0],top[1],base[1],base[0]],night?'#3e474b':'#a7a297');}
  if(!g.flat){
   poly(c,g.gable,night?'#3c4249':m.wall);line(c,[g.gable[0],g.gable[2],g.gable[1]],night?'#182634':m.dark,Math.max(.6,2*q));
   if(f==='timber'){
    const z=g.mid,post=g.p(z,g.k0,g.eave),top=g.p(z,g.k0,g.ridge);line(c,[post,top],night?'#303039':m.beam,Math.max(.8,7*q));
    for(const u of [.24,.5,.76]){const zz=g.z0+(g.z1-g.z0)*u,roofH=g.eave+(g.ridge-g.eave)*(1-Math.abs(2*u-1));line(c,[g.p(zz,g.k0,g.eave),g.p(z,g.k0,g.eave+(roofH-g.eave)*.8)],night?'#303039':m.beam,Math.max(.7,4*q));}
   }
  }
  g.roofs.forEach((roof,i)=>{poly(c,roof,night?(i?'#333b46':'#26323d'):(i?m.roof:m.dark));if(!g.flat){const tex=roofTexture(f,night,m);if(tex)C.textureQuad(c,tex,[0,0,256,128],roof,bands);if(i===0)poly(c,roof,night?'#08152e48':'#1d2a3838');}});
  if(api.regionProfile?.id==='dutch'){const dh=g.ridge-g.eave,L=g.z1-g.z0,shape=[[0,0],[.10,0],[.10,.34],[.24,.34],[.24,.66],[.38,.66],[.38,1],[.62,1],[.62,.66],[.76,.66],[.76,.34],[.90,.34],[.90,0],[1,0]].map(([u,v])=>g.p(g.z0+u*L,g.k0-g.sg*.025,g.eave+v*dh));poly(c,shape,night?'#554a44':'#aa7c63');line(c,shape,night?'#a2a39a':'#ddd4bb',Math.max(.8,4*q));}
  const wet=window.Gardens776&&Gardens776.environment(api);if(wet?.snow)for(const roof of g.roofs){poly(c,roof,night?'#b4c4d5e8':'#e9eff1eb');line(c,[roof[0],roof[1]],night?'#d5e1e8':'#fcfdfb',Math.max(.7,3*q));}else if(wet?.rain)for(const roof of g.roofs)poly(c,roof,night?'#c0d7ee12':'#a7c4da25');
  // L'épaisseur des rives et de la corniche reste visible en se déplaçant.
  if(!g.flat){
   const below=p=>({...p,y:p.y+g.thickness*api.worldQ(p.z)});for(const edge of [[g.near,g.nearOut],[g.far,g.farOut],[g.near,g.ridgeIn,g.far]]){const upper=edge,lower=edge.map(below).reverse();poly(c,[...upper,...lower],night?'#202c37':m.dark);}
   line(c,[g.ridgeIn,g.ridgeOut],night?'#7e889155':'#e4c9ad',Math.max(.6,2*q));
  }else{
   const rim=g.roofs[0].map(p=>({...p,y:p.y-10*api.worldQ(p.z)}));line(c,[...rim,rim[0]],night?'#85929a':'#b4b9b1',Math.max(.8,2.5*q));
  }
  if(!g.flat)chimney(c,g,m,night,q);
  line(c,[g.front[3],g.front[2]],night?'#202d38':'#777d71',Math.max(.7,2*q));
  line(c,[g.side[3],g.side[2]],night?'#162633':'#6e746e',Math.max(.7,2*q));
  c.restore();
  if(window.Village774)Village774.S.drawn.push({role:'volume',family:f,front:g.front,side:g.side,roofs:g.roofs,depth:g.depth,thickness:g.thickness,joined});
  return true;
 }
 window.HouseVolume775={MATERIAL,geometry,crop,draw};
})();
