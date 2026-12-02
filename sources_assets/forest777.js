/* Les quatre arbres illustrés existants sont réutilisés par la forêt complète. */
(() => {
 'use strict';
 const C=City768,S={drawn:[],frame:null},on=()=>store.get('forest777',true)!==false;
 function type(api){
  const profile=Regions777.current(),mode=profile.forest||'mixed',n=((api.id%10)+10)%10;
  const evergreen=mode==='med',conifer=!evergreen&&n<(mode==='conifer'?8:3);
  return {profile:profile.id,mode,conifer,evergreen,index:conifer?3:evergreen?0:api.season==='hiver'?2:api.season==='automne'?1:0};
 }
 function draw(api){
  if(!on()||!C.on()||!C.A.trees.ready||api.bush||api.s<10)return false;
  const {c,x,y,s,id}=api,a=type(api),snow=(api.weather||window.Weather738?.info()||{}).snow>0,wind=typeof weather==='object'&&weather?Math.max(0,Math.min(90,Number(weather.wind)||0)):0;
  const move=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,rotation=move?Math.sin(api.t*.75+id)*(.003+wind*.00023):0,h=s*1.16;
  if(S.frame!==api.t){S.frame=api.t;S.drawn=[];}if(S.drawn.length<180)S.drawn.push({id,index:a.index,mode:a.mode,snow});
  if(s>45){c.save();c.fillStyle=api.night?'#132b2d40':'#3c49362e';c.beginPath();c.ellipse(x+s*.13,y+s*.015,s*.34,s*.035,0,0,Math.PI*2);c.fill();c.restore();}
  C.stamp(api,'trees',a.index,x,y,h,id%3===0,api.season==='printemps'&&!a.conifer&&!a.evergreen?.92:1,rotation);
  // La neige s'ajoute aux rameaux ; les conifères restent verts entre les dépôts.
  if(snow&&a.index!==2&&s>20){c.save();c.translate(x,y);c.rotate(rotation);c.strokeStyle=api.night?'#c7d9e1cc':'#eef4f1de';c.lineWidth=Math.max(.6,s*.014);for(let j=0;j<5;j++){const yy=-h*(.23+j*.12),w=s*(a.conifer?.22-j*.032:.18+Math.sin(j*1.8)*.07);c.beginPath();c.moveTo(-w,yy);c.quadraticCurveTo(0,yy+s*.018,w,yy-s*.006);c.stroke();}c.restore();}
  if(api.season==='automne'&&!a.conifer&&!a.evergreen&&s>55){
   for(let j=0;j<2;j++){const phase=move?(api.t*.18+id*.17+j*.47)%1:.5,xx=x+Math.sin(id+j+phase*4)*s*.32+phase*wind*.12,yy=y-h*.8+phase*h*.86;c.save();c.translate(xx,yy);c.rotate(phase*5+j);c.fillStyle=j?'#c2813a':'#b16332';c.beginPath();c.ellipse(0,0,Math.max(.8,s*.018),Math.max(.5,s*.008),0,0,Math.PI*2);c.fill();c.restore();}
  }
  return true;
 }
 Decor766.tree(draw);window.Forest777={S,on,type,draw};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Arbres illustrés et saisons','Feuillus, conifères ou persistants selon le profil régional ; feuilles d’automne, branches d’hiver et neige selon la météo. Végétation représentative.',chipBtn(p,'forest777:toggle',on()?'Activés':'Désactivés',on()));}
 const a0=window.act;window.act=function(a){if(a==='forest777:toggle'){store.set('forest777',!on());render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
})();
