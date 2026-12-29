// node tools/fiesta-bosque-kasuga.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.K={games:{}};
require('../vendor/three.js');require('../fiesta-fx2.js');require('../fiesta-bosque-kasuga.js');
const T=THREE;
for(const ligero of [true,false]){
  const s=new T.Scene(),pts=Array.from({length:13},(_,j)=>{
    const x=-11+j*22/12;return new T.Vector3(x,.15,1.6*Math.cos(x*.58));
  });
  const a=K.games.FZ_BOSQUES.kasuga({s,T,pts,ligero});
  const elementos=s.children.length;
  const puente=s.getObjectByName('Kasuga · Tablones ajustados');
  const v=puente.geometry.attributes.position;
  assert(v.count>=72*12);
  // Cada par de tablones deja la junta cerrada incluso en las curvas.
  for(let j=0;j<v.count-12;j+=12){
    assert(Math.abs(v.getX(j+8)-v.getX(j+12))<.00001);
    assert(Math.abs(v.getZ(j+8)-v.getZ(j+12))<.00001);
  }
  for(let j=0;j<361;j++){
    a.animar(j/60,j/360,j%3-1,{r:j%3,total:3,i:0,d:{faroles:[1,0]}});
    assert.equal(s.children.length,elementos);
  }
  let triangulos=0;
  s.traverse(m=>{
    assert(!m.isLight);
    if(!m.geometry)return;
    const p=m.geometry.attributes.position;
    assert(p.array.every(Number.isFinite));
    if(m.isMesh)triangulos+=(m.geometry.index?.count||p.count)/3;
  });
  assert(triangulos<49000);assert(elementos<14);
  a.cerrar();
  console.log('Kasuga',ligero?'ahorro':'normal',triangulos,'triángulos,',elementos,'piezas, 361 cuadros estables.');
}
