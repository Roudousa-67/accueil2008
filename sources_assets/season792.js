/* Habillage du réseau GPS selon les saisons et la météo disponible. */
(()=>{'use strict';
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),random=n=>{const x=Math.sin(n*12.9898+7.13)*43758.5453;return x-Math.floor(x);};
 function state(kind){
  const season=window.Detail791?Detail791.season():'ete',code=typeof weather!=='undefined'&&weather?Number(weather.c):-1,wind=typeof weather!=='undefined'&&weather?Math.min(70,Number(weather.wind)||0):0;
  let rain=0,snow=0,fog=0;
  if(kind.wx==='pluie')rain=code>=51&&code<=57?.3:code===61||code===80?.45:code===65||code===67||code===82?1:.7;
  if(kind.wx==='orage')rain=.95;if(kind.wx==='neige')snow=code===71||code===77||code===85?.4:code===75||code===86?1:.7;
  if(kind.wx==='brouillard')fog=.85;
  const cloudy=['nuages','pluie','orage','neige','brouillard'].includes(kind.wx),night=kind.night;
  const sky=night?['#0b172b','#344553']:kind.wx==='orage'?['#404d5c','#8b979f']:snow?['#9baebc','#dce3e3']:rain?['#677e8f','#bac9ca']:fog?['#a8b7bd','#d0d9d7']:cloudy?['#91a7b3','#d3ded8']:{printemps:['#80bddb','#dceadd'],ete:['#6fb9dc','#d6e8df'],automne:['#94b1c9','#e9d8bd'],hiver:['#9cb9ce','#e0e7e8']}[season];
  return {season,code,rain,snow,fog,wind,sky,ground:night?'#263c33':snow?'#dce4df':{printemps:'#8ba983',ete:'#85a373',automne:'#a19b70',hiver:'#9fae9c'}[season],road:night?rain?'#20343e':'#2e3c43':rain?'#4c6874':snow?'#8f9e9c':'#6d7b79'};
 }
 function background(a){
  const {c,W,H,hz,environment792:e}=a,g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,e.sky[0]);g.addColorStop(1,e.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle=e.ground;c.fillRect(0,hz,W,H-hz);
  if(e.rain||e.snow||e.fog||a.wx==='nuages')for(let i=0;i<6;i++){
   const x=(i*210+a.T*(e.wind*.2+1))%(W+250)-120;c.fillStyle=a.night?'#9ca8b219':e.rain?'#4e66772a':'#eaf0ee64';c.beginPath();c.ellipse(x,hz*.36+random(i)*hz*.3,130,22+random(i+1)*20,0,0,7);c.fill();
  }
 }
 function surface(a){
  const e=a.environment792,m=a.network792;if(!e||!m)return;const {polygon,line}=Detail791.tools(a);
  for(const r of m.roads)for(let v=8;v<r.wayPath.total;v+=18){
   const axis=r.wayPath.pose(v),dx=axis.x-a.ego.x,dy=axis.y-a.ego.y,z=dx*a.ego.hx+dy*a.ego.hy+(a.cameraBack792||10);if(z<7||z>210||Math.abs(dx*a.ego.hy-dy*a.ego.hx)>z*1.1)continue;
   const o={p:axis,axis,v:0},P=Detail791.tools(a).local(o);
   if(e.snow)for(const sg of [-1,1]){
    const k=sg*(r.width*.5+.35);polygon([P(-6,k-.22,0),P(6,k-.22,0),P(6,k+.25,.13+e.snow*.13),P(-6,k+.25,.13+e.snow*.13)],a.night?'#b3c4c6':'#e9eee9');
   }
   if(e.rain>.2){const k=(r.width*.5-.4)*(v%36?1:-1),p=a.project(P(0,k));if(p){a.c.fillStyle=a.night?'#b8d5d52b':'#c3d7dd55';a.c.beginPath();a.c.ellipse(p.x,p.y,Math.max(1,a.focal/z*.45),Math.max(.5,a.focal/z*.09),0,0,7);a.c.fill();}}
   if(e.rain&&a.night)for(const k of [-r.width*.38,r.width*.38])line([P(-2,k),P(2,k)],'#e4cd8a25',Math.max(1,a.focal/z*.12));
  }
 }
 function roof(a,points){const e=a.environment792;if(e?.snow>0){a.c.save();a.c.globalAlpha=.35+e.snow*.6;Detail791.tools(a).polygon(points,a.night?'#bfcccf':'#e7ece8');a.c.restore();}}
 function tree(a,o,foot,height){
  const e=a.environment792;if(!e)return;const snow=e.snow>0,blossom=e.season==='printemps'&&o.id%3===0;if(!snow&&!blossom)return;
  const c=a.c;c.fillStyle=snow?(a.night?'#c5d3d4':'#edf1e9'):'#e3b2c4';
  for(let i=0;i<5;i++){const x=foot.x+(random(o.id+i)-.5)*height*.42,y=foot.y-height*(.5+random(o.id+i+20)*.4);c.beginPath();c.ellipse(x,y,Math.max(1,height*(snow?.07:.025)),Math.max(.7,height*.015),0,0,7);c.fill();}
 }
 function foreground(a){
  const {c,W,H,hz,T,environment792:e}=a;if(!e)return;
  if(e.season==='printemps'||e.season==='automne')for(let i=0;i<16;i++){
   const x=(random(i+22)*W+T*(e.wind*.3+4))%W,y=hz+((random(i+42)*(H-hz)+T*(8+random(i)*10))%(H-hz));
   if(x>W*.4&&x<W*.6)continue;c.fillStyle=e.season==='printemps'?'#e4b7c58c':'#bd854e9c';c.beginPath();c.ellipse(x,y,1.8,3.8,Math.sin(T+i),0,7);c.fill();
  }
  const count=e.rain?Math.round(30+e.rain*115):e.snow?Math.round(30+e.snow*80):0;
  for(let i=0;i<count;i++){
   const x=(random(i+900)*W+T*e.wind*(e.snow?.18:.45))%W,y=(random(i+950)*H+T*(e.snow?12+random(i)*11:160+e.rain*80))%H;
   if(e.snow){c.fillStyle='#f3f5efc0';c.beginPath();c.arc(x+Math.sin(T+i)*7,y,1+random(i)*1.8,0,7);c.fill();}
   else{c.strokeStyle=a.night?'#b8d4e44b':'#d6e5ec75';c.lineWidth=.65+e.rain*.65;c.beginPath();c.moveTo(x,y);c.lineTo(x-3-e.wind*.04,y+6+e.rain*15);c.stroke();}
  }
  if(e.fog||e.rain>.8||e.snow>.7){const alpha=e.fog?.65:e.snow*.24+e.rain*.13,g=c.createLinearGradient(0,hz-25,0,H*.78);g.addColorStop(0,a.night?'#b7c9d1'+Math.round(alpha*200).toString(16).padStart(2,'0'):'#d5e0df'+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,'#c0d0d000');c.fillStyle=g;c.fillRect(0,hz-25,W,H*.78-hz+25);}
  Season792.last={...e,particles:count};
 }
 window.Season792={state,background,surface,roof,tree,foreground,last:null};
})();
