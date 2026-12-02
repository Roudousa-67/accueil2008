/* Résolution pays/région, styles partagés et persistance visuelle des lots déjà rencontrés. */
(() => {
 'use strict';
 const D=RegionData777,C=City768,fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').toLowerCase();
 C.registerAtlas('regionsWest777','regions/houses-west777.webp',[[33, 9, 479, 483], [512, 55, 505, 437], [1042, 32, 471, 462], [81, 512, 374, 491], [548, 537, 428, 466], [1051, 527, 451, 477]],[]);
 C.registerAtlas('regionsEast777','regions/houses-east777.webp',[[17, 4, 487, 494], [543, 31, 469, 473], [1072, 20, 447, 484], [8, 539, 500, 471], [520, 555, 498, 445], [1076, 519, 440, 490]],[]);
 const S={key:'',profile:null,pos:null,lots:new Map()},on=()=>store.get('regions777',true)!==false;
 const inside=(p,b)=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=b[0]&&p.lon>=b[1]&&p.lat<=b[2]&&p.lon<=b[3];
 const compiled=D.rules.map(r=>({...r,any:r.any.map(a=>({...a,re:a.text?new RegExp(a.text,'u'):null,pc:a.postal?new RegExp(a.postal,'i'):null}))}));
 function resolve(address={},point=null){
  const cc=String(address.cc||'').toLowerCase(),country=D.countries[cc],text=fold([address.reg,address.dep,address.city,address.quarter].join(' ')),cp=String(address.cp||'');
  const match=compiled.find(r=>r.countries.includes(cc)&&r.any.some(a=>(!a.re||a.re.test(text))&&(!a.pc||a.pc.test(cp))&&(!a.bounds||inside(point,a.bounds))));
  const id=match?.profile||country?.default||'neutral',p=D.profiles[id];
  const result={...p,id,cc,country:country?.name||cc.toUpperCase(),region:address.reg||address.dep||'',scope:match?'region':country?'country':'fallback',custom:!!p.house,representative:true};return window.Urban778?Urban778.resolve(address,result):result;
 }
 function current(){
  const valid=C.valid(),a=valid&&on()?C.context():{},p=valid?loc:null,key=[on(),valid,a.cc,a.reg,a.dep,a.cp,a.city,p&&p.lat.toFixed(3),p&&p.lon.toFixed(3)].join('|');
  if(S.key!==key){if(p&&S.pos&&hav(p.lat,p.lon,S.pos.lat,S.pos.lon)>5){S.lots.clear();if(window.TownExit740)Object.assign(TownExit740,{name:'',last:'',scene:''});if(window.Hud741)Object.assign(Hud741,{town:null,entered:''});if(window.Decors726?.signs739){Decors726.signs739.signs.length=0;Decors726.signs739.done.clear();}}if(p)S.pos={lat:p.lat,lon:p.lon};S.key=key;S.profile=resolve(a,p);}return S.profile;
 }
 function forLot(api){
  if(api.regionProfile)return api.regionProfile;const p=current();if(!on())return p;
  if(!Number.isFinite(api.z)||!Number.isFinite(api.d)||!Number.isFinite(api.roadTravel))return p;
  // Le numéro de parcelle est continu même au bouclage de la scène. Un changement
  // de pays n'habille pas à nouveau toutes les maisons déjà visibles.
  const world=api.z+api.roadTravel-api.d,key=[api.scene,api.sg,Math.floor(world/32)].join('|');
  let old=S.lots.get(key);if(!old||old.profile.id==='neutral'&&p.id!=='neutral'||Math.abs(api.roadTravel-old.travel)>900){old={profile:p,travel:api.roadTravel};S.lots.set(key,old);}
  while(S.lots.size>240)S.lots.delete(S.lots.keys().next().value);return old.profile;
 }
 function houseRef(f,api){const p=api?forLot(api):current();if(!on()||p.family!==f||!p.house||!C.A[p.house.asset]?.ready)return null;return p.house;}
 const legacy={timber:{asset:'architecture',index:1},stone:{asset:'houses774',index:0},med:{asset:'architecture',index:4},alpine:{asset:'architecture',index:3},brick:{asset:'architecture',index:5},nordic:{asset:'houses774',index:1},white:{asset:'houses774',index:2},central:{asset:'houses774',index:3}};
 function ref(p){return p.house&&C.A[p.house.asset]?.ready?p.house:legacy[p.family]||legacy.central;}
 function style(id,profile=current()){
  if(!on())return null;const urban=window.Urban778?.style(id,profile);if(urban)return urban;if(profile.id==='paris')return null;const n=((id%4)+4)%4;
  if(n===2&&C.A.apartments.ready)return {asset:'apartments',index:profile.family==='med'||profile.family==='white'?3:profile.family==='brick'?2:0,height:345};
  return {...ref(profile),height:profile.family==='alpine'?285:305,regional:true,family:profile.family,regionProfile:profile};
 }
 function volume(api,f){if(!on())return api;const p=forLot(api);if(p.family!==f)return api;return {...api,regionProfile:p,shape:p.shape||{},material:p.material||{},wallCrop:p.wallCrop};}
 function summary(){const p=current();return [p.region||p.country,p.label].filter(Boolean).join(' · ');}
 window.Regions777={D,S,on,fold,resolve,current,forLot,houseRef,ref,style,volume,summary};
 const row=SETCATS.find(c=>c[0]==='Widgets')?.[1].find(c=>c[0]==='Vue voiture et route');if(row){const old=row[1];row[1]=p=>old(p)+setRow(p,'Architecture selon le lieu',summary()+'. Styles régionaux représentatifs, partagés entre les lieux ressemblants.',chipBtn(p,'regions777:toggle',on()?'Activée':'Désactivée',on()));}
 const a0=window.act;window.act=function(a){if(a==='regions777:toggle'){store.set('regions777',!on());S.lots.clear();render();RoadLoop725.invalidate();return;}return a0.apply(this,arguments);};
})();
