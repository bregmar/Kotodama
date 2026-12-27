// node tools/fiesta-plano.js. Misma cámara y matrices que en el tablero.
const assert = require('node:assert/strict');
const vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const texto = require('node:fs').readFileSync(require.resolve('../fiesta.js'), 'utf8');
function tramo(ini,fin) {
  const a = texto.indexOf(ini), b = texto.indexOf(fin,a);
  assert(a >= 0 && b > a,ini);
  return texto.slice(a,b);
}
const metodos = tramo('  camStep(dt) {','  despejarRuta() {');
const ruta = tramo('const rutaAutomatica =','const cloudOn =');

function ensayo(ancho, alto, hz, n, modo) {
  const nube = modo === 'nube', flyer = modo === 'vuelo';
  const v = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const st = { camAt:v(), camT:v(), camP:v(), calm:()=>true, orbOn:true,
    portrait:ancho/alto < .8, despejarRuta(){}, tween(ms,fn){ this.gesto = fn; } };
  st.cam = new THREE.PerspectiveCamera(st.portrait ? 60 : 45,ancho/alto,.01,500);
  const S = {st}, cfg = {}, obj = {position:v(),userData:{h:1.47,ride:nube,flyer}};
  const crear = vm.runInNewContext(`
    class Camara { ${metodos} }
    Object.setPrototypeOf(S.st,Camara.prototype);
    ${ruta}
    planoRuta`,{S,T:()=>THREE,localStorage:cfg,calmMini:()=>cfg.reduce,LIFT:1.15});
  const q = v(4,.3), otros = Array.from({length:n-1},()=>({obj:{userData:{}}}));
  const plano = ()=>crear(obj,false,true,q,otros);
  for(const ajuste of [{yaw:.3,zoom:1,tilt:1},{yaw:0,zoom:.8,tilt:1},{yaw:0,tilt:.9,zoom:1}]) {
    st.orb = ajuste;
    assert.equal(plano(),null);
  }
  st.orb = null;
  st.free = true; assert.equal(plano(),null); st.free = false;
  cfg.reduce = true; assert.equal(plano(),null); cfg.reduce = false;
  cfg.kFzCam = '0'; assert.equal(plano(),null); cfg.kFzCam = '1';
  const toma = plano(), tan = v(1);
  let previo, distancia;
  const cuadro = () => {
    st.camStep(1/hz);
    st.cam.updateMatrixWorld();
    for(const punto of [obj.position.clone(),obj.position.clone().add(v(0,1.6))]) {
      punto.project(st.cam);
      assert(Math.abs(punto.x)<.88 && Math.abs(punto.y)<.84 && Math.abs(punto.z)<1);
    }
    if(previo)assert(st.cam.position.distanceTo(previo)*hz<14,'Salto de cámara');
    previo = st.cam.position.clone();
    distancia = st.cam.position.distanceTo(st._la);
  };
  const dx = n>1 ? .55*Math.cos(.6) : 0, dz = n>1 ? .55*Math.sin(.6) : 0;
  for(let j=0;j<=hz;j++){
    const t=j/hz;
    obj.position.set((4+dx)*(2*t-t*t),.3+(nube?1.15:0),dz*t);
    assert(toma.sigue(t,tan));
    if(!j)st.camP.copy(st.camT);
    cuadro();
  }
  if(nube)for(let j=1;j<=hz*.3;j++){
    const t = j/(hz*.3);
    obj.position.y=.3+1.15*(1-t*t);
    toma.baja(t,.3);
    cuadro();
  }
  toma.saludo();
  assert.equal(!!st.gesto,n>1);
  for(let j=0;j<=hz*1.5;j++){
    st.gesto?.(0,Math.min(1,j/(hz*1.38)));
    cuadro();
  }
  assert(st.camAt.distanceTo(v(4,.3+1.47*(flyer ? 1.01 : .62)))<1e-5);
  if(n===2){
    const izq = v(4-dx,1,-dz).project(st.cam);
    const der = v(4+dx,1,dz).project(st.cam);
    assert(der.x-izq.x>.22,'Rostros superpuestos');
  }
  // El gesto ya programado nunca debe reabsorber una orden de cámara externa.
  st.look(v(8,4,2));
  st.gesto?.(0,1);
  assert.equal(st.camAt.x,8);
  return distancia;
}
for(const [w,h] of [[1180,820],[820,1180],[390,844]]){
  for(const n of [1,2,3,4])for(const modo of ['suelo','nube','vuelo']){
    const d=[30,60,120].map(hz=>ensayo(w,h,hz,n,modo));
    assert(Math.max(...d)-Math.min(...d)<.04);
  }
}
console.log('108 encuadres a 30, 60 y 120 Hz. Viaje, llegada, saludo, órbita, mapa y movimiento reducido.');
