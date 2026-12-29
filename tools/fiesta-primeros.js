// Desde la raíz, node tools/fiesta-primeros.js
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
global.window = global;
require('../vendor/three.js');
const src = fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const tramo = (de,hasta) => {
  const a=src.indexOf(de), b=src.indexOf(hasta,a);
  assert(a>=0 && b>a,de);
  return src.slice(a,b);
};
const V = THREE.Vector3;
const S = {board:{},pl:[]}, cfg = {};
let comun = 0;
const {Stage,planoFicha} = vm.runInNewContext(`
  class Stage { ${tramo('  rumboLago() {','  dispose() {')} }
  ${tramo('const angTo =','const faceTo =')}
  ${src.match(/^const miniEase = .+$/m)[0]}
  ${tramo('const enlaceCamara =','const separacionDado =')}
  ({Stage,planoFicha})
`, {S,localStorage:cfg,calmMini:()=>cfg.reduce,focus:()=>comun++});
function montar(w,h,n,vuelo=false) {
  const st = S.st = Object.assign(new Stage(),{
    cam:new THREE.PerspectiveCamera(w/h < .8 ? 60 : 45,w/h,.1,400),
    s:S.board,camAt:new V(),camT:new V(),camP:new V(2,7,10),
    calm:()=>true,orbOn:true,portrait:w/h < .8,
    tween(ms,fn,e){this.paso = t=>fn(e(t));}
  });
  S.pl = Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n+.6, r=n===1?0:.55;
    const obj=new THREE.Group();
    obj.position.set(r*Math.cos(a),.3,r*Math.sin(a));
    obj.userData={h:1.47,w:1.18,flyer:vuelo && i===0};
    return {pos:3,obj};
  });
  return st;
}
let casos=0;
for(const [w,h] of [[1180,820],[820,1180],[390,844],[844,390],[320,720]]) {
  for(const n of [1,2,3,4]) for(const vuelo of [true,false]) for(const premio of [true,false]) {
    const st=montar(w,h,n,vuelo);
    planoFicha(0,null,premio);
    assert.equal(st._last[4].fichas.length,n);
    for(let i=0;i<=60;i++) {
      st.paso(i/60);
      assert(st.camP.distanceTo(st.camAt)>2.8);
    }
    const cam=st.cam;
    cam.position.copy(st.camP); cam.lookAt(st.camAt); cam.updateMatrixWorld();
    for(const {obj} of S.pl) {
      const radio=obj.userData.flyer?1.08:.65;
      for(const altura of [obj.userData.flyer?.61:0,obj.userData.flyer?2.16:1.53]) {
        for(const lado of [-radio,radio]){
          const punto=new V(lado,altura,0).applyAxisAngle(new V(0,1,0),cam.rotation.y).add(obj.position).project(cam);
          assert(Math.abs(punto.x)<.98 && Math.abs(punto.y)<.79,[w,h,n,vuelo,premio,punto.toArray()]);
        }
      }
    }
    if(premio)assert(S.pl[0].obj.position.clone().add(new V(0,2.6,0)).project(cam).y<.83);
    if(!premio && !vuelo && n===1)assert(st.camP.distanceTo(st.camAt)<4.4);
    casos++;
  }
}
// La cámara sigue teniendo que rebasar una ladera y soltar el control al girar.
const st=montar(1180,820,2);
S.pl[1].pos=6; S.pl[1].obj.position.set(2,.35,.32);
S.groundAt=(x,z)=>z>1.3?2.1:0;
planoFicha(0,S.pl[1].obj); st.paso(.6);
assert.equal(st._last[4].fichas.length,2);
st.paso(1); assert(st.camT.y>3);
st.orbit(.24,.83);
const fin=st.camT.clone();
st.paso(.9);assert(st.camT.equals(fin));
assert(st.camT.distanceTo(st.camAt)>=6.8-1e-6);
planoFicha(0);assert.equal(comun,1);
st.orb=null; cfg.reduce=true;planoFicha(0);assert.equal(comun,2);
cfg.reduce=false;cfg.kFzCam='0';planoFicha(0);assert.equal(comun,3);
st.free=true;planoFicha(0);assert.equal(comun,3);
console.log(casos+' planos, ladera, órbita manual, mapa y movimiento reducido correctos');

// Solo el tablero activo del lago da la vuelta, nunca las escenas prestadas.
const lago=montar(1180,820,2),centro=new V(3,2,7);
lago.espejoDe=lago.s;
lago.look(centro,12,10,4);
assert(lago.camT.distanceTo(new V(-1,12,-5))<1e-6);
lago.s={};
lago.look(centro,12,10,4);
assert(lago.camT.distanceTo(new V(7,12,19))<1e-6);
