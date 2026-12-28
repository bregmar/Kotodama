// Desde la raíz, node tools/fiesta-estanque.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window = global;
global.localStorage = {};
global.matchMedia = () => ({matches:false});
global.document = {createElement:()=>({getContext:()=>null})};
require('../vendor/three.js');
const ids = ['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka'];
const G = {FZ_BOARDS:ids.map(id=>({id})),FZ_LAYOUT:[],FZ_MECA:{defs:{}}};
global.K = {games:G};
require('../fiesta-scene2.js');
const X = G.FZ_S2;
function validar(g, limite) {
  const {color,normal,position} = g.attributes;
  for (const a of [position,color,normal]) {
    assert.equal(a.count,position.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  const n = (g.index || position).count/3;
  assert.ok(n>0 && n<=limite,n+' triángulos');
  for(let i=0;i<normal.count;i++) {
    assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.995,'normal degenerada');
  }
  return n;
}
function semilla(n,fn) {
  X.seed(47);
  for(let k=0;k<n;k++) X.sr();
  const valor=X.sr();
  X.seed(47);
  fn();
  assert.equal(X.sr(),valor,'cambió la disposición de objetos del tablero');
}
for (const color of [null,0xff6fa8,0xffffff,0xff4d6d,0xff7a3a]) {
  const grupo=X.Merge(), n=color?24:21;
  semilla(n,()=>X.bush(grupo,0,0,0,1,0x459443,color));
  const arbusto=grupo.mesh().geometry;
  validar(arbusto,565);
  arbusto.computeBoundingBox();
  assert.ok(arbusto.boundingBox.max.y<.85);
}
// Shibuya agrupa sus macetas en la malla de edificios.
const urbano=fs.readFileSync(require.resolve('../fiesta-shibuya.js'),'utf8');
const constructor=urbano.slice(urbano.indexOf('let SBMAT'),urbano.indexOf('const buildingPlan'));
const ciudad=vm.runInNewContext(constructor+';SBld()', {T:()=>THREE});
semilla(24,()=>X.bush(ciudad,0,.6,0,.7,0x3f9a3a,0xff7aa8));
assert.equal(ciudad.n,6);
validar(ciudad.mesh().geometry,450);

const hojas=X.Merge();
semilla(6*18,()=>X.lilies(hojas,0,0,8,0,18));
const geo=hojas.mesh().geometry;
validar(geo,18*284);
geo.computeBoundingBox();
assert.ok(geo.boundingBox.min.y>=0 && geo.boundingBox.max.y<=.33);

// Hasta en un estanque pequeño, nunca intercalar caras de láminas vecinas.
const laminas=[];
X.lilies({add:(g,x,y,z,w,h,d)=>{
  if(g!==X.geo('nenufar')) return;
  const r=Math.max(w,d)/2;
  for(const a of laminas) if(Math.hypot(x-a.x,z-a.z)<r+a.r) {
    assert.ok(Math.abs(y-a.y)>.006,'se solapan dos hojas');
  }
  laminas.push({x,z,r,y});
}},0,0,2.4,-.3,18);
assert.equal(laminas.length,18);
for (const mover of [false,true]) {
  global.matchMedia=()=>({matches:!mover});
  const st={s:new THREE.Scene(),upd:[]}, agua={position:{y:-.1}};
  semilla(4*7,()=>X.koi(st,0,0,7,agua,7));
  const peces=st.s.children.filter(o=>o.isGroup);
  assert.equal(peces.length,7);
  const geometrias=new Set(), materiales=new Set();
  for(const pez of peces) {
    assert.equal(pez.children.length,2);
    for(const pieza of pez.children) {
      validar(pieza.geometry,245);
      geometrias.add(pieza.geometry); materiales.add(pieza.material);
    }
  }
  assert.ok(geometrias.size<=5);
  assert.equal(materiales.size,1);
  let alto=0;
  for(let i=0;i<2400;i++) {
    const t=i/60;
    agua.position.y=-.44+.34*Math.cos(t);
    st.upd.forEach(fn=>fn(t,1/60));
    for(const pez of peces) {
      const cola=pez.children[1];
      assert.equal(cola.position.z,-.27);
      assert.ok(Math.abs(cola.rotation.y)<=.4);
      alto=Math.max(alto,pez.position.y-agua.position.y);
    }
  }
  assert.ok(mover ? alto>.35 && alto<=.371 : alto===0);
}
G.FZ_FX={grass(){},flowers(){},wind(){}};
require('../fiesta-lindo.js');
const s=new THREE.Scene();
G.FZ_FX.flowers({s},10,()=>[1,0,1],[0xff6699]);
assert.equal(s.children.length,3);
const [copas,margaritas,centros]=s.children;
const tri=s.children.map(o=>validar(o.geometry,112));
for(const {geometry:g} of [copas,margaritas]){
  const v=i=>new THREE.Vector3().fromBufferAttribute(g.attributes.position,g.index.getX(i));
  for(let i=0;i<g.index.count;i+=3) {
    const a=v(i),b=v(i+1),c=v(i+2);
    assert.ok(b.sub(a).cross(c.sub(a)).normalize().y>.5,'pétalo invertido');
  }
}
assert.equal(copas.count+margaritas.count,centros.count);
for(let i=0;i<centros.count;i++){
  const a=new THREE.Matrix4(),b=new THREE.Matrix4();
  centros.getMatrixAt(i,a);s.children[i%2].getMatrixAt(i>>1,b);
  assert.deepEqual(a.elements,b.elements);
}
console.log('Azaleas, macetas de Shibuya, nenúfares, 33 600 poses de koi y corolas verificadas.',tri);
