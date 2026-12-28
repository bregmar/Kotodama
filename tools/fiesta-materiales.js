// Desde la raíz, node tools/fiesta-materiales.js
const assert=require('node:assert/strict');
global.window=global;global.localStorage={};global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-look.js');
const T=THREE, L=K.games.FZ_LOOK;
let lienzos=0, muestra;
global.document={createElement(tag){
  assert.equal(tag,'canvas');lienzos++;
  return {getContext:()=>({fillRect(){},beginPath(){},moveTo(){},quadraticCurveTo(){},fill(){},
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(m){muestra=m.data;}})};
}};
function vestir(pj) {
  const g=new T.Group(),m=new T.MeshStandardMaterial();
  g.userData.pj=pj;
  const mesh=new T.Mesh(new T.BoxGeometry(),m);
  g.add(mesh);
  const tecla=()=>m.customProgramCacheKey();
  L.dress(g,false);
  const clave=tecla(),version=m.version;
  L.dress(g,false);
  assert.equal(tecla(),clave);assert.equal(m.version,version);
  const sh={uniforms:{},vertexShader:'#include <begin_vertex>',
    fragmentShader:['map','roughnessmap','metalnessmap','opaque'].map(x=>'#include <'+x+'_fragment>').join('\n')};
  m.onBeforeCompile(sh);
  assert.equal(sh.fragmentShader.split('#include <opaque_fragment>').length,2);
  assert.equal(g.children.length,1);
  mesh.geometry.dispose();m.dispose();
  return {m,u:sh.uniforms,clave};
}
const gato=vestir('neko'), zorro=vestir('kitsune'), samurai=vestir('samurai');
assert.equal(gato.clave,zorro.clave);
assert.equal(gato.u.uHerraje.value,2);
assert.equal(zorro.u.uHerraje.value,0);
assert.equal(samurai.u.uHerraje.value,1);
assert(gato.m.roughness>samurai.m.roughness);
for(const pj of ['fenix','kappa','geisha','kodama','zumian','inoshishi','ryu']) {
  const {m,u}=vestir(pj);
  assert.equal(u.uTejido.value,gato.u.uTejido.value);
  assert.equal(u.uHerraje.value,0);
  assert(u.uDensidad.value>0 && m.roughness>=.7);
}
assert.equal(lienzos,1);
// Las cuatro teselas del brocado seigaiha deben encajar y conservar
// la transparencia suficiente para que no se pierdan los otros canales.
const trama=(x,y)=>muestra[(y*256+x)*4+3];
let minimo=255,maximo=0;
for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const a=trama(x,y);
  assert.equal(a,trama(x+128,y));
  assert.equal(a,trama(x,y+128));
  assert.equal(a,trama(x+64,y+64));
  minimo=Math.min(minimo,a);
  maximo=Math.max(maximo,a);
}
assert(minimo>=128 && maximo>=236);
localStorage.kFzPlush='0';
assert(!vestir('samurai').u.uTejido);
console.log('Una muestra compartida, herrajes aislados, materiales y apagado correctos');
