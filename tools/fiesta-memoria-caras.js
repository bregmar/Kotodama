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

// Verificar las zonas nuevas en coordenadas de reposo, con un punto de
// control alejado de la pieza. El traslado no debe alcanzar manos o cara.
for(const [id,nombre,p] of [
  ['kodama','hoja',[0,.97,-.12]],['zumian','moño',[0,.96,0]],
  ['kappa','brote',[.08,.97,.05]],['tengu','penacho',[-.07,.97,0]],
  ['grulla','plumas',[-.34,.22,0]],['ryu','cola',[-.34,.19,.07]],
  ['komaun','cola',[-.26,.25,-.21]],['komaa','cola',[-.25,.22,.09]],
  ['inoshishi','earR',[0,.95,.24]],['komaun','earL',[0,.93,-.23]],
  ['komaa','earR',[0,.95,.18]]
]){
  const raiz=new T.Group(), geo=new T.BufferGeometry();
  const datos=[-.1,.72,0,-.08,.7,0,-.12,.7,0,.1,.44,.01,...p];
  // Un número de vértices propio para no compartir la malla de otra prueba.
  if(nombre.startsWith('ear'))datos.push(.01,.13,.02);
  geo.setAttribute('position',new T.Float32BufferAttribute(datos,3));
  const m=new T.Mesh(geo,new T.MeshStandardMaterial());raiz.add(m);
  const eyes=[-.1,.1].map(x=>({c:[x,.7,0],r:[.03,.05],n:[0,0,1]}));
  assert.ok(K.CARA.morph(raiz,{eyes},{key:'fz:'+id}));
  const canal=m.geometry.morphAttributes.position[m.morphTargetDictionary['cara_'+nombre]].array;
  assert.ok(canal.slice(0,12).every(v=>v===0));
  const desplazamiento=Math.hypot(...canal.slice(12,15));
  assert.ok(desplazamiento>.001 && desplazamiento<.065,id+' '+nombre);
}
console.log('Las 11 muestras de canales nuevos mantienen su raíz fija y acotan el movimiento de las puntas.');
