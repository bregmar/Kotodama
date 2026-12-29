const fs=require('node:fs'),assert=require('node:assert/strict');
const s=fs.readFileSync('fiesta.js','utf8');
const Clase=new Function('loopErr','return class {\n'+s.slice(s.indexOf('  segundoPlano() {'),s.indexOf('  cerrarRetratos()'))+'}')(e=>{throw e;});
const base={}, mini={}, vieja={},soles=new Map();
let cortes=0,listas=0,post=0,sombras=0,perdido=false,destino=null;
for(const sc of [base,mini,vieja])soles.set(sc,{shadow:{autoUpdate:sc!==vieja,dispose(){sombras++;}}});
const st=Object.assign(new Clase(),{movil:true,r:{getRenderTarget:()=>destino,getContext:()=>({isContextLost:()=>perdido}),renderLists:{dispose(){listas++;}}},
  lk:{reposo(){post++;}},keep:new Set([base]),s:mini,retiros:new Map([[vieja,1]]),soles,rendimiento:{pendiente:true,lentas:3}});
for(let n=0;n<25;n++){
  for(const {shadow} of soles.values()){shadow.map={};shadow.mapPass={};}
  st.toma={soltar(){cortes++;}};
  st.enReposo=false;
  destino={};st.segundoPlano();destino=null;
  perdido=true;st.segundoPlano();perdido=false;
  st.movil=false;st.segundoPlano();st.movil=true;
  assert.equal(post,n);
  st.segundoPlano();st.segundoPlano();assert(st.enReposo);
  assert.equal(sombras,2*(n+1));assert.equal(cortes,n+1);
  assert.equal(listas,n+1);assert.equal(post,n+1);assert.equal(st.toma,null);
  assert.equal(st.rendimiento.lentas,0);assert(st.rendimiento.pendiente);
  for(const sc of [base,mini]){
    const sol=soles.get(sc).shadow;
    assert(!sol.map&&!sol.mapPass&&sol.needsUpdate);
  }
  assert(soles.get(vieja).shadow.map);
}
console.log('25 interrupciones dobles. Recursos temporales liberados una sola vez, escenas y sombras estáticas intactas.');
