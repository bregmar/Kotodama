// Desde la raíz, node tools/fiesta-retirada.js
const assert=require('node:assert/strict'), fs=require('node:fs');
global.window=global;
require('../vendor/three.js');
const s=fs.readFileSync(require.resolve('../fiesta.js'),'utf8'), T=THREE;
const bloque=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const U={};
for(const u of ['uC','uSide','uBend','uFwd','uBase','uAmp','uT','uH','uHit']) U[u]={value:new T.Vector3()};
const ctrl=new Function('T','K','G',
  bloque('const vestirFlexible =','const makeMon =')+
  bloque('const texOf =','let loopErrN =')+
  'return {vestirFlexible, freeScene, iniciar:sc=>upTrack=sc.userData.kUp=new Set(),fin:()=>upTrack=null};'
)(()=>T,{softBody:()=>U},{});
const tablero=new T.Scene(), st={s:tablero,keep:new Set([tablero])};
const persistente=new T.MeshBasicMaterial();
const visible=new T.Mesh(new T.BoxGeometry(),persistente);
tablero.add(visible);
const detener=()=>{throw Error('Se destruyó el material del tablero');};
persistente.addEventListener('dispose',detener);
let retirados=0;
for(let n=0;n<25;n++){
  const sc=new T.Scene();
  const grupo=ctrl.iniciar(sc);
  const a=new T.MeshBasicMaterial(),b=new T.MeshStandardMaterial();
  const lote=new T.InstancedMesh(new T.PlaneGeometry(),a,24);
  sc.add(lote); sc.remove(lote);
  for (const o of [a,b,lote,lote.geometry]) o.addEventListener('dispose',()=>retirados++);
  persistente.addEventListener('dispose',detener);
  assert.equal(grupo.size,5);
  a.dispose();
  assert.equal(grupo.size,4);
  ctrl.fin();
  ctrl.freeScene(st,sc);
  assert.equal(grupo.size,0);
  assert.equal(retirados,4*(n+1));
}
const g=new T.Group(), pv=new T.Group(), sc=new T.Scene();
sc.add(g);g.add(pv);pv.add(visible);pv.add(new T.Mesh(new T.BoxGeometry(),persistente));
g.position.set(1,2,3);g.rotation.y=Math.PI/2;g.userData.hitK=1;g.userData.lean=.12;
let anteriores=0;visible.onBeforeRender=function(){assert.equal(this,visible);anteriores++;};
ctrl.vestirFlexible(g,pv);
sc.userData.horaFiesta=1;
sc.updateMatrixWorld(true);
for(const o of pv.children)o.onBeforeRender(null,sc);
assert.equal(anteriores,1);
assert.deepEqual(U.uC.value.toArray(),[1,2,3]);
assert.equal(U.uBend.value.x,-.12);
assert.equal(U.uHit.value,.92);
sc.userData.horaFiesta+=1/30;
visible.onBeforeRender(null,sc);
assert(Math.abs(U.uHit.value-.92**3)<1e-6);
assert.equal(anteriores,2);
console.log('25 ciclos, 100 recursos retirados, material del tablero y actualización única por figura correctos.');
