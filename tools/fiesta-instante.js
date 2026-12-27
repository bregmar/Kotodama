// node tools/fiesta-instante.js
// Prueba matemática de los 11 tipos de encuadre, con focos representativos.
// Three real y reloj simulado, sin renderizar imágenes ni medir GPU.
'use strict';
const assert = require('node:assert/strict');
let t = 0, reducir = false;
global.window = global;
global.K = {games:{}};
global.localStorage = {};
global.matchMedia = () => ({matches:reducir});
Object.defineProperty(global, 'performance', {value:{now:()=>t}, configurable:true});
require('../vendor/three.js');
require('../fiesta-minis.js');
const F = K.games.FZM, V = THREE.Vector3;
const tomas = [
  // nombre, ms, altura angular, radio horizontal, radio vertical, distancia, giro
  ['Kendo',1050,.12,1.65,1.48,.64,.19], ['Karuta',700,.68,1.35,1.22,.74,.12],
  ['Hane',1800,.19,1.32,1.4,.54,.1], ['Tronco',1500,.19,1.55,1.42,.55,.21],
  ['Trompos',600,.71,1.48,1.2,.75,.12], ['Zen',1200,.16,2.56,1.55,.82,0],
  ['Las Traes',1300,.81,1.78,1.68,.59,.27], ['Tanuki',1200,.21,1.44,1.52,.48,.12],
  ['Onsen',855,.39,1.72,1.96,.72,.13], ['Kusudama',1450,.32,1.85,2.01,.58,.18],
  ['Nieve',2280,.61,3,2,.66,.115]
];
function stage(aspect) {
  const cam = new THREE.PerspectiveCamera(45,aspect,.1,200);
  const camAt = new V(0,.9,0), camP = new V(0,4,Math.max(9,6/aspect));
  const reset = () => {cam.position.copy(camP); cam.lookAt(camAt); cam.updateMatrixWorld();};
  reset();
  return {cam,camAt,camP,reset,s:{},ticks:0,post(){this.ticks++;}};
}
(async()=>{
  let casos = 0;
  for(const [nombre,ms,elevacion,ancho,alto,distancia,giro] of tomas)
    for(const aspect of [1180/820,820/1180,390/844])
      for(const hz of [30,60,120]) for(const lado of [-1,1]) {
        const st=stage(aspect), {cam,post}=st, rot=cam.quaternion.clone(), origen=st.camP.clone();
        let fade=0, cima=0, frames=0;
        const tags={fade:x=>{fade=x;}};
        const foco=new V(lado*.85,1,0), hasta=new V(lado*1.48,1.15,.45);
        t=0;
        const res=await F.instante(st,ms,{foco,hasta,elevacion,ancho,alto,distancia,giro:giro*lado,tags},async cine=>{
          assert(cine);
          for(t=0;t<ms;t+=1000/hz) {
            st.reset(); st.post(1/hz); frames++;
            const q=foco.clone().project(cam);
            assert(Math.abs(q.x)<1 && Math.abs(q.y)<1 && Math.abs(q.z)<1,nombre);
            assert(fade>=0 && fade<=1);
            cima=Math.max(cima,cam.position.distanceTo(origen));
          }
          return nombre;
        });
        assert.equal(res,nombre);
        const margen=Math.max(alto,ancho/aspect)/(Math.tan(cam.fov*Math.PI/360)*.82);
        if(margen<=st.camP.distanceTo(st.camAt)) assert(cima>.1,nombre);
        if(margen>=1.22*st.camP.distanceTo(st.camAt)) assert.equal(cima,0,nombre);
        assert(st.camP.equals(origen) && cam.position.equals(origen) && cam.quaternion.equals(rot));
        assert.equal(st.post,post); assert.equal(st.ticks,frames); assert.equal(fade,0);
        casos++;
      }
  const st=stage(1), {post}=st, foco=new V(0,1,0);
  for(const modo of ['free','render2','dead','reducir','cam','cuando','cine']) {
    st.free=modo==='free'; st.render2=modo==='render2'; st.dead=modo==='dead';
    reducir=modo==='reducir'; localStorage.kFzCam=modo==='cam'?'0':'1';
    global.KCINE={off:()=>modo==='cine'};
    let veces=0;
    await F.instante(st,600,{foco,cuando:modo!=='cuando'},cine=>{
      veces++; assert(!cine); assert.equal(st.post,post);
    });
    assert.equal(veces,1);
  }
  delete global.KCINE;
  let fallo=false;
  try {
    await F.instante(st,600,{foco},()=>{t+=300;st.post(.016);throw Error('salida');});
  } catch(e) { fallo=e.message==='salida'; }
  assert(fallo && st.post===post && st.cam.position.equals(st.camP));
  const otro=()=>{};
  await F.instante(st,600,{foco},()=>{st.s={};st.post=otro;});
  assert.equal(st.post,otro);
  console.log(casos+' recorridos de cámara, 7 exclusiones, excepción y relevo de escena correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
