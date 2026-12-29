// node tools/fiesta-bosque-jizo.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.K={games:{}};
require('../vendor/three.js');require('../fiesta-fx2.js');require('../fiesta-bosque-jizo.js');
const T=THREE;
let capas=0;
global.document={createElement(){
  capas++;
  const g=new Proxy({createLinearGradient(){return {addColorStop(){}};}},{get:(o,k)=>o[k]||(()=>{})});
  return {getContext:()=>g};
}};
for(const ligero of [true,false]){
  const s=new T.Scene();
  capas=0;
  const cam=new T.PerspectiveCamera(44,390/844,.1,100);
  const a=K.games.FZ_BOSQUES.zojoji({s,T,pts:[],ligero,st:{cam}});
  const elementos=s.children.length;
  const carpa=s.getObjectByName('Koinobori');
  assert(carpa);
  const tex=carpa.material.map;
  const escamas=[];
  for(let j=0;j<361;j++){
    if(j&&j%30===0)escamas.push(j%4);
    a.animar(j/60,j/360,j%3-1,{r:j%3,total:3,i:0,ultimo:j>330,d:{escamas}});
    assert.equal(s.children.length,elementos);
    assert.equal(capas,3);
    const x=22*j/360-11,cx=x+1.58*Math.max(-1,Math.min(1,-x/5));
    cam.position.set(cx,6.6,11.5);cam.lookAt(cx,1.53,0);cam.updateMatrixWorld();
    carpa.updateWorldMatrix(true,false);
    for(const xx of [-2.46,3.86]){
      const p=new T.Vector3(xx,0,0).applyMatrix4(carpa.matrixWorld).project(cam);
      assert(Math.abs(p.x)<.97,'El koinobori debe caber en el móvil');
    }
  }
  assert.equal(tex.version,14);
  let triangulos=0,piezas=0;
  s.traverse(m=>{
    assert(!m.isLight);
    if(!m.geometry)return;
    piezas++;
    const p=m.geometry.attributes.position;
    assert(p.array.every(Number.isFinite));
    if(m.isMesh)triangulos+=(m.geometry.index?.count||p.count)/3;
  });
  assert(triangulos<61000);assert(piezas<76);
  a.cerrar();
  console.log('Zōjō-ji',ligero?'ahorro':'normal',triangulos,'triángulos,',piezas,'piezas, 361 cuadros y 12 entregas.');
}
