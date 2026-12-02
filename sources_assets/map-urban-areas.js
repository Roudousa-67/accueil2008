/* Immeubles représentatifs des villes : textures originales sur volumes projetés. */
(() => {
 'use strict';
 const C=City768,R=Regions777,fold=R.fold;
 // Les rectangles de façade excluent le fond de l'atlas ; aucun sprite opaque n'est superposé au ciel.
 C.registerAtlas('urban778','urban/buildings778.webp',[[48,7,429,505],[558,20,415,490],[1060,8,440,503],[47,526,431,489],[551,525,433,490],[1060,529,429,487]],[]);
 const cities=[
  {cc:'it',names:['roma','rome'],index:0,label:'Palazzi romains',crop:[.08,.18,.72,.78],roof:'#ad7654'},
  {cc:'es',names:['barcelona','barcelone'],index:1,label:'Immeubles de l’Eixample',crop:[.08,.14,.72,.82],roof:'#9c8874'},
  {cc:'de',names:['berlin'],index:2,label:'Immeubles berlinois',crop:[.08,.22,.72,.74],roof:'#667080'},
  {cc:'at',names:['wien','vienna','vienne'],index:3,label:'Immeubles viennois',crop:[.08,.19,.72,.77],roof:'#6b7880'},
  {cc:'se',names:['stockholm'],index:4,label:'Façades de Stockholm',crop:[.07,.23,.73,.73],roof:'#6d7a80'},
  {cc:'gr',names:['athens','athenes','athina','αθηνα','αθήνα'],index:5,label:'Polykatoikias athéniennes',crop:[.08,.15,.74,.81],roof:'#c7c6b9',flat:true}
 ];
 function resolve(address,p){const city=fold(address.city),v=cities.find(v=>v.cc===p.cc&&v.names.some(n=>fold(n)===city));return v?{...p,city778:v}:p;}
 function style(id,p){const v=p.city778;if(!v||!C.A.urban778?.ready)return null;const height=285+(Math.abs(id)%3)*9,profile={...p,shape:{eave:height,ridge:height+(v.flat?7:30),flat:!!v.flat},material:{...p.material,roof:v.roof,dark:v.roof},wallCrop:v.crop};return {asset:'urban778',index:v.index,height:height*1.3,regional:true,family:p.family,regionProfile:profile};}
 window.Urban778={cities,resolve,style};R.S.key='';R.S.lots.clear();
})();
