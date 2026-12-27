// node tools/fiesta-puente.js. El paso móvil del estanque en las dos orientaciones.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window=global;
global.document={createElement:()=>({getContext:()=>null})};
global.localStorage={kFzCam:'0'};
require('../vendor/three.js');
const T=window.THREE;
const G={FZ_BOARDS:[{id:'kinkakuji'}], FZ_LAYOUT:[]};
const src=fs.readFileSync(require.resolve('../fiesta-scene2.js'),'utf8');
vm.runInNewContext(src.replace('G.FZ_W = W;', 'G.montar = sealBridge; G.FZ_W = W;'),{K:{games:G},window,document,localStorage});
const st={s:new T.Scene()}, S={nodes:G.FZ_LAYOUT[0]().N, pl:[],st};
G.montar(st,S);
const base=st.s.children[0];
const rutas=[[-7.2,8.8,-12.35,12.89],[-10.5,9,-9.21,14.15]].map(([x,z,x1,z1])=>[G.FZ_S2.nodeNear(S,x,z),G.FZ_S2.nodeNear(S,x1,z1)]);
const vecino = i => {
  const n = S.nodes[i];
  return new T.Vector3(n.x,n.y+.3,n.z);
};
const grafo = JSON.stringify(S.nodes);
let muestras = 0;
assert.equal(base.children.length,2);
assert.equal(base.children[0].material,base.children[1].material);
// Extraer de la geometría las caras superiores de los 24 tablones,
// con la longitud y escala de cada mitad. La prueba no reutiliza la
// función de altura del juego.
const caras = base.children.map(o => {
  const pos = o.geometry.attributes.position, a = [];
  for (let i=0; i<pos.count; i+=3) {
    const v = [i,i+1,i+2].map(j=>new T.Vector3().fromBufferAttribute(pos,j));
    if (v.every(p=>Math.abs(Math.abs(p.x)-.79)<.00001) &&
        new T.Vector3().crossVectors(v[1].clone().sub(v[0]),v[2].clone().sub(v[0])).y>.20) {
      a.push(v.sort((p,q)=>Math.abs(p.z)-Math.abs(q.z)));
    }
  }
  assert.equal(a.length,24); // dos triángulos por tabla
  return a;
});
const altura = (i,z) => {
  const seg = caras[i].find(([a,,b])=>Math.abs(a.z)<=z+.00001 && Math.abs(b.z)>=z-.00001);
  assert(seg);
  const [a,,b] = seg;
  return a.y + (b.y-a.y)*(z-Math.abs(a.z))/(Math.abs(b.z)-Math.abs(a.z));
};
function cruzar(superior,via,desde,hasta) {
  base.updateMatrixWorld(true);
  const inicio=vecino(desde), fin=vecino(hasta), largo=inicio.clone().setY(0).distanceTo(fin.clone().setY(0));
  let anterior = inicio;
  for (let f=0; f<=240; f++) {
    const k=f/240, pos=inicio.clone().lerp(fin,k);
    S.bridge.place(inicio,hasta,k,pos,0);
    const local = base.worldToLocal(pos.clone());
    if (via===superior && Math.min(k,1-k)*largo>1.16) {
      const lado = local.z<0?0:1;
      const z = Math.abs(local.z)/base.children[lado].scale.z;
      assert(Math.abs(local.x)<.00001);
      assert(Math.abs(local.y-altura(lado,z))<.008, 'Apoyo sobre el tablón');
      muestras++;
    }
    if (via!==superior && Math.min(k,1-k)*largo>1.68) {
      assert(Math.abs(pos.y-(inicio.y+(fin.y-inicio.y)*k-.245))<1e-6);
      muestras++;
    }
    if (!f) assert(pos.equals(inicio));
    if (f===240) assert(pos.distanceTo(fin)<1e-6);
    assert(pos.distanceTo(anterior)<.11, 'Continuidad del paso');
    anterior=pos;
  }
}
(async()=>{
  for (const superior of [0,1,0]) {
    for (const [via,[a,b]] of rutas.entries()) {
      cruzar(superior,via,a,b);
      cruzar(superior,via,b,a);
    }
    await S.bridge.turn();
    assert.equal(JSON.stringify(S.nodes),grafo);
  }
  console.log(muestras+' apoyos verificados en ambas direcciones, sin alterar caminos ni peajes.');
})().catch(e=>{ console.error(e);process.exitCode=1; });
