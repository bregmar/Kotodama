// Desde la raíz, node tools/fiesta-luz.js
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.K={games:{}};
global.matchMedia=()=>({matches:false});
require('../vendor/three.js');
require('../fiesta-look.js');
const L=K.games.FZ_LOOK, T=THREE;
const st={s:new T.Scene(),cam:new T.PerspectiveCamera(),camAt:new T.Vector3()};
const tablero=st.s, lk=L.attach(st);
const crear=()=>{
  const sh={uniforms:{},fragmentShader:'#include <opaque_fragment>'};
  L.luzPersonaje(sh);
  assert.equal(sh.fragmentShader.split('#include <opaque_fragment>').length,2);
  return sh.uniforms;
};
const a=crear(), b=crear();
assert.equal(a.uFzSol,b.uFzSol);
const sol=a.uFzSol.value;
tablero.userData.solTerreno=new T.Vector2(-.5,1.5);
tablero.fog=new T.Fog(0x101634,30,140);
const paso=()=>lk.frame(.05,1);
for(let i=0;i<32;i++)paso();
assert(sol[0]<0 && sol[2]>0 && sol[3]>.99);
assert(Math.abs(Math.hypot(...sol.slice(0,3))-1)<1e-6);
assert(a.uFzLuna.value>.9);
// Una única luz ambiental por escenario. La tinta sigue el pulso del
// festival y vuelve a su estado neutro al entrar en un minijuego.
assert.equal(a.uFzEco,b.uFzEco);
const eco=a.uFzEco.value;
assert.equal(eco[3],0);
const gala=tablero.userData.festival={luz:new T.Color(.25,.5,1),pulso:{value:0}};
paso();
assert.deepEqual([...eco.slice(0,3)],[.25,.5,1]);
assert(eco[3]>.3 && eco[3]<.4);
gala.pulso.value=1; paso();
assert.equal(eco[3],1);
const antes=sol.slice(), noche=a.uFzLuna.value;
assert.throws(()=>L.retrato(()=>{
  assert.equal(sol[3],0);
  assert.equal(a.uFzLuna.value,0);
  throw Error('retrato cancelado');
}),/retrato cancelado/);
assert.deepEqual(sol,antes);assert.equal(a.uFzLuna.value,noche);
// Un minijuego sin la paleta del tablero usa su propia luz direccional.
st.s=new T.Scene();
const foco=st.s.userData.sun=new T.DirectionalLight();
foco.position.set(6,5,0); foco.target.position.set(3,1,0);
paso();
assert.equal(a.uFzLuna.value,0);
assert.equal(eco[3],0);
assert(Math.abs(sol[0]-.6)<1e-6 && Math.abs(sol[1]-.8)<1e-6 && !sol[2]);
st.render2=()=>{};paso();assert.equal(sol[3],0);
st.render2=null;st.s=tablero;paso();assert.deepEqual(sol.slice(0,3),antes.slice(0,3));
assert.equal(eco[3],1);
assert(sol[3]>=antes[3] && sol[3]<=1);
L.set(false);paso();assert.equal(sol[3],0);
lk.dispose();
console.log('Luz compartida, retrato, cambio de escena, pantalla dividida y apagado correctos');
