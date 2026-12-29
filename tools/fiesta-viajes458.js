// node tools/fiesta-viajes458.js
// Construye las escenas reales en CPU con el three.js recortado del juego.
'use strict';
const {readFileSync}=require('node:fs'),assert=require('node:assert/strict');
global.window=global;global.localStorage={};
const H=global.THREE=new Function('window',readFileSync('vendor/three.js','utf8')+';return window.THREE;')({});
const G={FZK:{canvasTex(){return new H.CanvasTexture({});}}};global.K={games:G};
require('../fiesta-mareas.js');
const clases=new Set(),tablero=new H.Scene(),actor=new H.Group(),ori=new H.Group();
actor.position.set(12,.9,2);actor.rotation.y=1.231;
actor.userData.aparta={flexion:.39};actor.visible=false;
const propia=new H.SphereGeometry(.3),m=new H.MeshBasicMaterial();
actor.add(new H.Mesh(propia,m));
tablero.add(ori);ori.add(actor);
const st={s:tablero,host:{closest:()=>({classList:{add:c=>clases.add(c),remove:c=>clases.delete(c)}})},r:{},cam:new H.PerspectiveCamera(45,1,.1,90),orbOn:true,upd:[]};
const s={st,board:tablero,pl:[{obj:actor}]};
const ruta=G.FZ_MAREAS;
for(const flag of ['ahorro','rescate','dead','finTravesia','render2']){
  st[flag]=true;assert.equal(ruta.abrir(s,0),null);delete st[flag];
}
localStorage.kFzMareas='0';assert.equal(ruta.abrir(s,0),null);delete localStorage.kFzMareas;
const libres=new Set();
const recursos=new Set();
let pico=0;
for(const modo of [false,true]){
  global.matchMedia=()=>({matches:modo});
  for(const tipo of [-1,0,1,2]){
    const vista=ruta.abrir(s,0,tipo<0?null:{tipo});
    assert(vista&&st.render2&&st.finTravesia);assert.equal(st.upd.length,1);
    assert(!st.orbOn&&clases.has('fz-en-isla')&&actor.visible);
    for(const aspect of [.46,1.44,2.17]){
      st.cam.aspect=aspect;
      for(const [i,n] of ['mira','bien','error','premio'].entries()){
        vista.apuntar?.(i%3);vista.pulso(tipo<0?i%3:i,n);
        for(let j=0;j<14;j++)st.upd[0](j/20,.05);
        st.render2({render(mundo,cam){
          assert.notEqual(tablero,mundo);assert.equal(cam.aspect,aspect);
          mundo.updateMatrixWorld(true);cam.updateMatrixWorld(true);
          for(const h of [0,1.55]){
            const eje=new H.Vector3(0,h,0).applyMatrix4(actor.matrixWorld).project(cam);
            assert(Math.abs(eje.x)<.82&&Math.abs(eje.y)<.62,'Jinete fuera del área reservada a los personajes');
          }
          let tris=0;
          const contar=r=>{
            if(!r||recursos.has(r))return;
            recursos.add(r);r.addEventListener('dispose',()=>libres.add(r));
            if(r.attributes)for(const a of Object.values(r.attributes))assert(a.array.every(Number.isFinite));
          };
          contar(mundo.background);
          mundo.traverse(o=>{
            assert(o.matrixWorld.elements.every(Number.isFinite));
            if(o.geometry?.index)tris+=o.geometry.index.count/3;
            contar(o.geometry);contar(o.material);
          });
          pico=Math.max(pico,tris);
        }});
      }
    }
    if(tipo%2===0)st.finTravesia();
    vista.cerrar();vista.cerrar();
    assert.equal(ori.children[0],actor);assert(!actor.visible);
    assert.deepEqual(actor.position.toArray(),[12,.9,2]);
    assert.equal(actor.userData.aparta.flexion,.39);
    assert(Math.abs(actor.rotation.y-1.231)<1e-5);
    assert.equal(st.upd.length,0);assert.equal(clases.size,0);
    assert(!st.render2&&!st.finTravesia&&st.orbOn);
    assert(!libres.has(propia)&&!libres.has(m));
    assert.equal(recursos.size-libres.size,2);
  }
}
assert(pico<110000);
console.log('Correcto · 8 escenas, 3 formatos, 4 respuestas, movimiento reducido y retirada completa. Pico de triángulos sin jinete:',pico);
