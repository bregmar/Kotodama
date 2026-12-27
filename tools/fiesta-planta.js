// node tools/fiesta-planta.js — usa el Three.js del proyecto, sin abrir WebGL.
const assert = require('node:assert/strict');
global.window = global;
global.localStorage = {};
global.matchMedia = () => ({ matches: false });
global.K = { games: { _fzCOLS: [0x204ead,0xb3484a,0x44ad52,0xb99633] } };
require('../vendor/three.js');
const nada=()=>{};
global.document={createElement:()=>({getContext:()=>({
  fillRect:nada,beginPath:nada,moveTo:nada,quadraticCurveTo:nada,fill:nada,
  lineTo:nada,closePath:nada,putImageData:nada,
  getImageData:()=>({data:new Uint8ClampedArray(256*256*4)})
})})};
require('../fiesta-look.js');
const G = K.games, L = G.FZ_LOOK, T = THREE;
const escena = new T.Scene(), obj = new T.Group();
escena.add(obj);
Object.assign(obj.userData,{ pj:'neko', h:1.4, w:1.05, bodyMotion:true });
const hueso = (padre,nombre,x,y,z) => {
  const b = new T.Group();
  padre.add(b);
  b.name = nombre; b.isBone = true;
  b.position.set(x,y,z);
  return b;
};
const izq = hueso(obj,'LeftFoot',-.175,.114,0);
const der = hueso(obj,'RightFoot',.175,.114,0);
hueso(izq,'LeftToeBase',-.06,-.06,.225);
hueso(der,'RightToeBase',.06,-.06,.225);
const st = { s:escena, cam:{position:new T.Vector3(0,4,5)}, camAt:new T.Vector3() };
const S = {st,pl:[{obj,pos:0}],board:escena};
G._fz = () => S;
const lk = L.attach(st);
function cuadro() {
  lk.frame(1/60,1);
  const lote = escena.getObjectByName('fz-contacto');
  const a = [];
  for(let i=0;i<lote.count;i++) {
    const m = new T.Matrix4(), c = new T.Color();
    lote.getMatrixAt(i,m);
    lote.getColorAt(i,c);
    const e = m.elements;
    assert(e.every(Number.isFinite));
    a.push({x:e[12],z:e[14],rx:Math.hypot(e[0],e[2]),rz:Math.hypot(e[8],e[10]),
      giro:Math.atan2(e[8],e[10]),alpha:c.r,marca:c.b});
  }
  return a;
}
const cerca = (x,y) => assert(Math.abs(x-y)<1e-5);
const inicial = cuadro();
assert.equal(inicial.length,3);
const pie = inicial[1];
assert(pie.rz > pie.rx && pie.z>.06 && pie.x<-.175);
obj.rotation.y = Math.PI/2;
const lateral = cuadro()[1];
cerca(lateral.x,pie.z); cerca(lateral.z,-pie.x); cerca(lateral.giro,pie.giro + Math.PI/2);
obj.rotation.y = 0;
let a = pie.alpha, r = pie.rx;
for (let i=0; i<=24; i++) {
  izq.position.y = .114 + i*.012;
  const lista = cuadro();
  if (lista.length===2) { assert(i>16); break; }
  assert(lista[1].alpha<=a && lista[1].rx>=r-1e-6);
  a=lista[1].alpha; r=lista[1].rx;
}
assert.equal(cuadro().length,2);
obj.userData.flyer=true;
assert.equal(cuadro().length,1);
obj.userData.flyer=false;
izq.position.y=.114;
S.tiles=[{g:{position:new T.Vector3(0,-.3,0)}}];
S.cur=S.who=0;
const marca=cuadro();
assert.equal(marca.length,4);
assert.equal(marca[3].marca,1);
cerca(marca[3].giro,0);
// La sombra ancha se proyecta en sentido opuesto al sol, incluso cuando
// está muy bajo. Punteras y distintivo permanecen donde estaban.
for (const distancia of [0,.45,1.25,22]) for(let i=0;i<16;i++){
  const sol = escena.userData.solTerreno =
    new T.Vector2(Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)).multiplyScalar(distancia);
  const [sombra,...suelo] = cuadro();
  assert.deepEqual(suelo.slice(0,2),marca.slice(1,3));
  cerca(suelo[2].x,marca[3].x); cerca(suelo[2].z,marca[3].z);
  assert(Math.hypot(sombra.x,sombra.z) < .33);
  if(distancia) {
    assert(sombra.x*sol.x+sombra.z*sol.y < 0);
    cerca(sombra.x*sol.y,sombra.z*sol.x);
    assert(sombra.rz>sombra.rx);
  }
}
delete escena.userData.solTerreno;
const simple = new T.Group();
Object.assign(simple.userData,{pj:'sinPuntera',h:1.4,w:1.05});
escena.add(simple);
hueso(simple,'LeftFoot',-.175,.114,0);
S.pl[0].obj = simple;
delete S.tiles;
const sinPunta = cuadro();
assert.equal(sinPunta.length,2);
cerca(sinPunta[1].z,0);
cerca(sinPunta[1].giro,0);
lk.dispose();
assert(!escena.getObjectByName('fz-contacto'));

// Comprobar la generación de cada variante. La compilación GPU se valida en navegador.
for(const pj of ['neko','samurai','grulla','ryu','geisha','buda']) {
  const m = new T.MeshStandardMaterial();
  const o = new T.Mesh(new T.BoxGeometry(),m);
  o.userData.pj = pj;
  L.dress(o,false);
  const sh={uniforms:{},vertexShader:'#include <begin_vertex>',
    fragmentShader:'#include <map_fragment>\n#include <opaque_fragment>'};
  m.onBeforeCompile(sh);
  const f = sh.fragmentShader;
  assert.equal(f.includes('luzFibra'),pj!=='buda');
  assert(!/undefined|NaN/.test(f));
  assert.equal(f.split('{').length,f.split('}').length);
  if(pj!=='buda') {
    const umbral=Number(f.match(/pico - (\.\d+)/)[1]);
    const margen=Number(f.match(/exceso \+ (\.\d+)/)[1]);
    let anterior=-1;
    for(let i=0;i<=600;i++){
      const pico=i/100, exceso=Math.max(0,pico-umbral);
      const filtrado=pico*(1-exceso*exceso/(Math.max(.01,pico)*(exceso+margen)));
      assert(filtrado>anterior && filtrado<=pico && filtrado<1.1);
      anterior=filtrado;
    }
  }
  o.geometry.dispose(); m.dispose();
}
console.log('Apoyos, rotación, despegue, aro, vuelo, figura sin puntera, limpieza y seis variantes de material verificados.');
