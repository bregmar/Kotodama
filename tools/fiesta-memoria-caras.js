// Desde la raíz, node tools/fiesta-memoria-caras.js
// En el navegador el HTML del mismo nombre repite la medición con cuatro GLB.
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:false});
require('../vendor/three.js');
require('../caras.js');
const T=THREE;
function personaje(key){
  const ojos=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1]}));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-.1,.72,0,-.08,.7,0,-.12,.7,0],3));
  const m=new T.Mesh(g,new T.MeshStandardMaterial()), raiz=new T.Group();
  raiz.add(m);
  assert(K.CARA.morph(raiz,{eyes:ojos},{key,pupila:key.startsWith('fz:') ? {} : null}));
  return m;
}
const a=personaje('fz:kappa'), b=personaje('fz:kappa');
const atributos=m=>[...m.geometry.morphAttributes.position,m.geometry.attributes.fzIris];
for(const [i,x] of atributos(a).entries()){
  const y=atributos(b)[i];
  assert.notEqual(x,y);
  assert.equal(x.array,y.array);
  assert.equal(x.count,3);
  assert.equal(x.itemSize,3);
  assert(x.array.every(Number.isFinite));
  x.needsUpdate=true;
  assert.equal(y.version,0);
  assert.notEqual(x.clone().array,x.array);
}
a.morphTargetInfluences[0]=1;
a.geometry.dispose();
assert.equal(b.morphTargetInfluences[0],0);
assert.notEqual(atributos(personaje('fz:kodama'))[0].array,atributos(b)[0].array);
assert.notEqual(atributos(personaje('arena:a'))[0].array,atributos(personaje('arena:a'))[0].array);
console.log('Datos faciales de Fiesta reutilizados con influencias y atributos independientes.');
