// node tools/fiesta-bosque-katsuoji.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-bosque-yasaka.js');
require('../fiesta-bosque-katsuoji.js');
const G=K.games,T=window.THREE;
for(const ligero of [false,true]){
  const s=new T.Scene(),e=G.FZ_BOSQUES.katsuoji({s,T,ligero});
  let triangulos=0,mallas=0;
  const memoria=new Set();
  s.traverse(o=>{
    assert(!o.isLight);
    if(!o.geometry)return;
    mallas++;
    const g=o.geometry;
    assert(g.index&&g.attributes.position);
    triangulos+=g.index.count/3*(o.isInstancedMesh?o.count:1);
    for(const v of Object.values(g.attributes))assert(v.array.every(Number.isFinite));
    for(const v of g.index.array)assert(v<g.attributes.position.count);
    memoria.add(o.geometry);memoria.add(o.material);
    if(o.isInstancedMesh)memoria.add(o);
  });
  assert(mallas<50&&triangulos<80000);
  for(let caras=0;caras<=7;caras++)for(let j=0;j<=28;j++){
    e.animar(j/4,j/28,j%3-1,{p:{c:{pj:'neko'}},d:{caras}});
    s.updateMatrixWorld(true);
    let visibles=0;
    s.traverse(o=>{
      if(o.isMesh&&o.visible)visibles++;
      assert(o.matrixWorld.elements.every(Number.isFinite));
      if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite));
    });
    assert.equal(visibles,mallas-7+caras);
  }
  e.cerrar();
  let cuantos=0;
  for(const a of memoria){
    a.addEventListener('dispose',()=>cuantos++);a.dispose();
  }
  assert.equal(cuantos,memoria.size);
  console.log('Katsuō-ji 3D OK · '+(ligero?'ahorro':'normal')+' · '+mallas+' mallas · '+triangulos+' triángulos · siete caras');
}
