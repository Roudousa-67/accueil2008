/* Hameaux et jardins illustratifs : coordonnées du terrain, saisons et météo séparées. */
(() => {
 'use strict';
 const S={houses:[],beds:[],well:null,puddles:0,waterlogged:0,environment:null},enabled=()=>store.get('gardens776',true)!==false;
 function environment(api){
  const w=api.weather||{},snow=Number(w.snow)>0||api.wx?.wx==='neige',rain=!snow&&(Number(w.rain)>0||Number(w.storm)>0||['pluie','orage'].includes(api.wx?.wx)),storm=rain&&(Number(w.storm)>0||api.wx?.wx==='orage');
  // Une texture de sol détrempé n'est jamais publiée comme alerte de crue réelle.
  const code=typeof weather==='object'&&weather?Number(weather.c):NaN,heavy=rain&&(storm||[65,67,82,99].includes(code));
  return {snow,rain,storm,heavy,season:api.season||'ete',stage:snow?'neige':api.season==='printemps'?'jeunes pousses':api.season==='automne'?'repos et feuilles':api.season==='hiver'?'terre au repos':'fleurs et tomates'};
 }
 function entry(api){if(!enabled()||!['village','campagne'].includes(api.scene))return null;const anchor=Math.floor((api.roadTravel+180)/1400)*1400+320,ahead=anchor-api.roadTravel;if(ahead< -150||ahead>470)return null;return {z:api.d+ahead,sg:Math.floor(anchor/1400)%2?-1:1,anchor};}
 function reserved(api){const e=entry(api);return !!(e&&api.scene==='village'&&api.sg===e.sg&&api.z<e.z+100&&api.z+32>e.z-45);}
 const pts=(api,a,b,k,l,h=0)=>[[a,k],[b,k],[b,l],[a,l]].map(([z,s])=>api.blockPoint(z,s,h));
 function patch(api,a,b,k,l,col){api.poly(pts(api,a,b,k,l),col);}
 function stroke(api,points,col,width=1){api.line(points,col,width);}
 function fence(api,a,b,k,l){
  const col=api.night?'#6e7777':'#98856b';for(const [z0,z1,s]of [[a,b,k],[a,b,l]]){for(const h of [11,24])stroke(api,[api.blockPoint(z0,s,h),api.blockPoint(z1,s,h)],col,Math.max(.7,api.worldQ(z0)*1.6));for(let z=z0;z<=z1;z+=7)stroke(api,[api.blockPoint(z,s),api.blockPoint(z,s,32)],col,Math.max(.8,api.worldQ(z)*2.8));}
  for(const h of [11,24])stroke(api,[api.blockPoint(b,k,h),api.blockPoint(b,l,h)],col,Math.max(.7,api.worldQ(b)*1.6));
 }
 function plant(api,z,k,id,env,flower=false){
  const q=api.worldQ(z),p=api.blockPoint(z,k),summer=api.season==='ete',spring=api.season==='printemps',alive=summer||spring,h=spring?7:summer?25:12,col=api.night?'#435e50':alive?'#487e38':'#806b48';
  const sway=alive?Math.sin(api.t*1.7+id)*2*q:0;
  stroke(api,[p,[p[0]+sway,p[1]-h*q]],col,Math.max(.6,1.8*q));
  if(!alive)return;
  for(let j=0;j<(spring?2:4);j++){const x=p[0]+sway*(j+1)/4,y=p[1]-(5+j*4)*q;api.ellipse(x+(j%2?4:-4)*q,y,5*q,2.2*q,api.night?'#415d4b':'#508d42');}
  if(summer){
   if(flower){const x=p[0]+sway,y=p[1]-h*q;for(let j=0;j<5;j++)api.ellipse(x+Math.cos(j*1.256)*3*q,y+Math.sin(j*1.256)*3*q,2.8*q,2.8*q,['#edb84b','#df96b7','#e9e1c1'][id%3]);api.ellipse(x,y,1.4*q,1.4*q,'#9a713e');}
   else{stroke(api,[[p[0]+3*q,p[1]],[p[0]+3*q,p[1]-32*q]],'#9c8c6a',Math.max(.6,q));for(let j=0;j<3;j++)api.ellipse(p[0]+(j%2?4:-3)*q+sway,p[1]-(8+j*6)*q,2.9*q,3*q,(id+j)%3?'#cd5139':'#73994b');}
  }
 }
 function wetPatch(api,z,k,env,large=false){const q=api.worldQ(z),p=api.blockPoint(z,k),w=(large?170:23)*q,h=(large?24:4)*q;api.ellipse(p[0],p[1],w,h,api.night?'#526a7770':'#9bb9c9c4');api.c.save();api.c.strokeStyle=api.night?'#a6bfc35c':'#e1e6e0b5';api.c.lineWidth=Math.max(.6,q);for(let i=0;i<2;i++){api.c.beginPath();api.c.ellipse(p[0]+(i?12:-11)*q,p[1],(2+(api.t*4+i*3)%8)*q,(1+(api.t+i)%2)*q,0,0,Math.PI*2);api.c.stroke();}api.c.restore();S.puddles++;if(large)S.waterlogged++;}
 function bed(api,a,b,k,l,id,env){
  const soil=env.snow?'#dce5e8':api.night?'#443f38':env.rain?'#64594a':api.season==='hiver'?'#8a7763':'#8b7358';patch(api,a,b,k,l,soil);
  for(let j=0;j<4;j++){const kk=k+(l-k)*(j+.5)/4;stroke(api,[api.blockPoint(a,kk),api.blockPoint(b,kk)],env.snow?'#c5d4db':api.night?'#655749':'#a08b70',Math.max(.6,api.worldQ(a)));if(!env.snow)for(let i=0;i<4;i++)if(api.season!=='hiver')plant(api,a+3+i*(b-a-5)/4,kk,id+i+j,env,j<2);}
  if(api.season==='automne'&&!env.snow)for(let i=0;i<18;i++){const z=a+((i*19)%37)/37*(b-a),kk=k+((i*11)%29)/29*(l-k),p=api.blockPoint(z,kk),q=api.worldQ(z);api.ellipse(p[0],p[1],3*q,1.4*q,i%2?'#b78446':'#9d6740');}
  if(env.rain)wetPatch(api,a+5,(k+l)/2,env);S.beds.push({a,b,k,l,stage:env.stage});
 }
 function well(api,z,k,env){
  const p=api.blockPoint(z,k),q=api.worldQ(z),x=p[0],y=p[1],summer=api.season==='ete'&&!env.rain&&!env.snow;
  api.rect(x-13*q,y-15*q,26*q,15*q,api.night?'#626c6d':'#aaa797');api.ellipse(x,y-15*q,13*q,5*q,env.snow?'#e7eef0':'#c4bfaa');api.ellipse(x,y-15*q,8*q,2.8*q,'#394952');
  for(const sg of [-1,1])api.rect(x+sg*15*q-1.5*q,y-57*q,3*q,45*q,'#806d50');
  api.poly([[x-24*q,y-55*q],[x,y-71*q],[x+24*q,y-55*q]],env.snow?'#e1e9ed':'#8b6953');
  const lift=summer?(1+Math.sin(api.t*1.6))*.5:0,bucketY=y-(19+lift*22)*q;stroke(api,[[x,y-52*q],[x,bucketY]],'#c0aa7c',Math.max(.6,q));api.rect(x-4*q,bucketY,8*q,7*q,'#78868a');
  if(summer){
   const px=x+34*q,py=y+2*q;api.ellipse(px,py-43*q,5*q,5.8*q,'#cba080');stroke(api,[[px,py-36*q],[px,py-17*q]],'#749ca4',8*q);for(const sg of [-1,1])stroke(api,[[px,py-17*q],[px+sg*5*q,py]],'#3c5465',3*q);
   const handY=py-(33+lift*8)*q;stroke(api,[[px,py-34*q],[px-9*q,handY],[x+16*q,y-45*q]],'#c79a78',3*q);
   const crank=api.t*1.6;stroke(api,[[x+15*q,y-45*q],[x+(15+5*Math.cos(crank))*q,y+(-45+5*Math.sin(crank))*q]],'#bcab83',2*q);
  }
  S.well={z,k,person:summer,bucket:lift};
 }
 function render(api){
  S.houses=[];S.beds=[];S.well=null;S.puddles=0;S.waterlogged=0;const env=environment(api);S.environment=env;if(!enabled()||!City768.on())return;
  // Seulement quelques dépressions hors chaussée, par forte pluie ; pas de rivière ajoutée.
  if(env.heavy&&['campagne','autoroute'].includes(api.scene))for(const sg of [-1,1])for(let j=0;j<2;j++)wetPatch(api,api.d+80+j*85,sg*(2.8+j*.5),env,true);
  const e=entry(api);if(!e||window.Places770&&Places770.bankSide(e.sg))return;const {z,sg}=e;
  // Petite rue latérale : raccord au bord de la chaussée, aucune parcelle sur la voie.
  patch(api,z-10,z+5,sg*1.02,sg*7.7,api.night?'#61666a':'#999b91');
  stroke(api,[api.blockPoint(z-10,sg*1.1),api.blockPoint(z-10,sg*7.7)],'#c3beab',Math.max(.7,api.worldQ(z)*2));
  for(let i=2;i>=0;i--){
   const k=sg*(2.05+i*1.75),zz=z+16+i*13,inner=k,outer=k+sg*1.5;
   patch(api,zz-7,zz+50,inner,outer,env.snow?'#dfe8e9':api.night?'#45584a':api.season==='automne'?'#89846a':api.season==='hiver'?'#8c8776':'#8fa46c');
   bed(api,zz-3,zz+18,inner+sg*.12,inner+sg*.7,i,env);patch(api,zz-5,zz+23,inner+sg*.85,inner+sg*1.02,api.night?'#737365':'#c9bea4');
   const regionProfile=window.Regions777?Regions777.forLot({...api,z:zz,sg}):null;
   const map=(az,ak,h=0)=>api.blockPoint(zz+23+(az-100)*.7,k+(ak-sg*1.95)*.65,h*.67),a={...api,regionProfile,z:100,sg,id:100+i,blockPoint:map,worldQ:az=>api.worldQ(zz+23+(az-100)*.7)*.67};
   HouseVolume775.draw(a,{family:Village774.family(),ref:Village774.houseRef(Village774.family()),joined:false});
   fence(api,zz-7,zz+46,inner,outer);S.houses.push({z:zz+23,k,footprint:HouseVolume775.geometry(a,Village774.family(),false).footprint.map(p=>({z:zz+23+(p.z-100)*.7,k:k+(p.k-sg*1.95)*.65}))});
  }
  well(api,z-15,sg*1.83,env);
 }
 Decor766.neighborhood(render);
 window.Gardens776={S,enabled,environment,entry,reserved,render};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Maisons et jardins de saison','Petits hameaux illustrés, potagers et puits. Flaques et champs détrempés sont des effets météo du décor, sans information de crue réelle.',chipBtn(p,'gardens776:toggle',enabled()?'Activé':'Désactivé',enabled()));}
 const a0=window.act;window.act=function(a){if(a==='gardens776:toggle'){store.set('gardens776',!enabled());render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
})();
