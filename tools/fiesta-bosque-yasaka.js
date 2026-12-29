// node tools/fiesta-bosque-yasaka.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-bosque-yasaka.js');
const G=K.games,T=window.THREE;
const perfiles='neko kitsune kappa ryu komaa komaun tengu inoshishi zumian raijin geisha buda fenix grulla monje tanuki samurai hakuryu kodama'.split(' ');
for(const ligero of [false,true]){
  const s=new T.Scene(),e=G.FZ_BOSQUES.yasaka({s,T,ligero});
  const num=()=>{let n=0;s.traverse(()=>n++);return n;};
  const inicial=num(),memoria=new Set();
  let triangulos=0,mallas=0;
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
  assert(mallas<45&&triangulos<45000);
  for(const pj of perfiles)for(const giro of [false,true])for(let j=0;j<=24;j++){
    e.animar(j/4,j/24,j%3-1,{p:{c:{pj}},d:{giro},prev:1+j%18});
    s.updateMatrixWorld(true);
    assert.equal(num(),inicial);
    s.traverse(o=>{
      assert(o.matrixWorld.elements.every(Number.isFinite));
      if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite));
    });
  }
  e.cerrar();
  // Stage recorre la escena saliente, también sus mallas ocultas.
  let cuantos=0;
  for(const a of memoria){
    a.addEventListener('dispose',()=>cuantos++);a.dispose();
  }
  assert.equal(cuantos,memoria.size);
  console.log('Yasaka 3D OK · '+(ligero?'ahorro':'normal')+' · '+mallas+' mallas · '+triangulos+' triángulos · 19 perfiles');
}
