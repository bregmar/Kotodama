// node tools/fiesta-premio-planos.js. Emplea el Three del juego y un reloj
// simulado. Verifica encuadres, limpieza y puntuación, sin medir la GPU.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
global.localStorage = {};
let quieto = false;
global.matchMedia = () => ({matches:quieto});
require('../vendor/three.js');
const src = fs.readFileSync('fiesta-minis-premio.js','utf8');
const cuerpo = src.slice(src.indexOf('const planosPremio ='),src.indexOf('const finish ='));
const mensajes = [], paneles = new Set(), gestos = [];
function div() {
  const panel = { querySelector:()=>({}), remove:()=>paneles.delete(panel) };
  paneles.add(panel);
  return panel;
}
const {planosPremio, cierrePremio, metaPremio} = new Function(
  'T','G','div','act','sleep', cuerpo + '; return {planosPremio, cierrePremio, metaPremio};'
)(()=>THREE,{FZ_NET:{msg:s=>mensajes.push(s)}},div,(m,g)=>gestos.push(g),async()=>{});
const origen = {
  shateki:[-1.04,0,2.92], kingyo:[-1.32,0,3.04], takoyaki:[-1.53,0,3.04], kakigori:[2.4,0,1.5],
  yabusame:[0,1.66,.05], suzu:[2.06,0,.52], temizu:[-2.4,0,1], mochimaki:[2.4,0,1.2],
  omikuji:[-2.44,0,-.2], toro:[0,.82,0], grulla:[-1.9,0,.6], bonsai:[-2.1,0,.8],
  shodo:[-1.9,0,1], bandeja:[.3,.16,-32]
};
async function comprobar(id,aspecto,puntos,modo) {
  quieto = modo === 'reducido';
  localStorage.kFzCam = modo === 'fijo' ? '0' : '1';
  const sc = new THREE.Scene(), mon = new THREE.Group(), post = () => {};
  if (id === 'toro' || id === 'yabusame') {
    const padre = new THREE.Group();
    padre.position.set(1,0,-180);
    padre.add(mon); sc.add(padre);
    if (id === 'toro') mon.scale.setScalar(.45);
  } else sc.add(mon);
  mon.position.set(...origen[id]); mon.rotation.y = Math.PI;
  const h = id === 'yabusame' ? 1.05 : 1.35;
  mon.userData = {h, w:1, noFace:false, festejo:()=> 'triunfoL', has:()=>true};
  const cam = new THREE.PerspectiveCamera(aspecto < .8 ? 60 : 45,aspecto,.05,400);
  const pie = mon.getWorldPosition(new THREE.Vector3());
  cam.position.copy(pie).add(new THREE.Vector3(0,6,8));
  let frames=0, recogido=0;
  const st = {
    s:sc, cam, camP:cam.position.clone(), camT:cam.position.clone(), camAt:pie.clone(), post,
    async tween(ms,fn) {
      assert.equal(ms,900);
      for (let i=0;i<=60;i++) {
        fn(i/60,i/60); frames++;
        assert(st.camP.equals(st.camT));
        assert(st.camP.toArray().every(Number.isFinite));
        if (modo==='abandono' && i===20) { st.s = new THREE.Scene(); st.post = null; }
      }
    }
  };
  const detalle = id === 'kakigori' ? [0,4.98,0] : planosPremio[id].detalle;
  mensajes.length = gestos.length = 0;
  const score = await cierrePremio(st,id,mon,puntos,'Resultado',900,{
    detalle, recoger:k=>{assert(k>=recogido && k<=1);recogido=k;}
  });
  assert.equal(score,Math.min(1,Math.max(0,puntos)));
  assert.equal(paneles.size,0);
  assert.equal(mon.userData.noFace,false);
  assert.equal(st.post,modo==='abandono'?null:post);
  assert(mensajes[0].startsWith(score>=.7?'Premio mayor':score>=.35?'Premio menor':'Sigue practicando'));
  if (modo==='abandono') return;
  assert.equal(recogido,1);
  assert.equal(gestos.length,quieto?0:1);
  if (id==='yabusame') assert.equal(mon.rotation.y,Math.PI);
  if (modo!=='normal') return assert.equal(frames,0);
  assert.equal(frames,61);
  cam.position.copy(st.camP); cam.lookAt(st.camAt); cam.updateMatrixWorld();
  const puntosClave = [pie,pie.clone().add(new THREE.Vector3(0,h*mon.scale.y,0))];
  if (detalle) puntosClave.push(new THREE.Vector3(...detalle));
  for (const p of puntosClave) {
    const v=p.clone().project(cam);
    assert(Math.abs(v.x)<.94 && v.y<.94 && v.y>-.84 && Math.abs(v.z)<1,id+' '+aspecto+' '+v.toArray());
  }
}
(async()=>{
  assert.deepEqual(Object.keys(planosPremio).sort(),Object.keys(origen).sort());
  assert.equal(metaPremio('kingyo',.25),'1/2 · Premio');
  assert.equal(metaPremio('kingyo',.5),'2/3 · Mayor');
  assert.equal(metaPremio('shateki',.375),'3/6 · Mayor');
  assert.equal(metaPremio('bandeja',.7),'Premio mayor');
  for(const id of Object.keys(origen)) {
    for(const a of [390/844,1180/820,820/1180,844/390]) {
      for(const s of [-1,.349,.35,.699,.7,1.2]) await comprobar(id,a,s,'normal');
    }
    for(const modo of ['fijo','reducido','abandono']) await comprobar(id,1,.75,modo);
  }
  console.log('14 cierres. 336 encuadres y 42 casos de cámara fija, movimiento reducido o abandono.');
})().catch(err=>{console.error(err);process.exitCode=1;});
