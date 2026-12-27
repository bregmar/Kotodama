// node tools/fiesta-duelos-limites.js
// Lógica completa de los seis duelos con Three.js. DOM, audio, modelos,
// pulsaciones y reloj simulados. No mide GPU ni rendimiento físico.
'use strict';
const assert = require('node:assert/strict');
const noop = () => {};
let ahora = 0, listener, calma;
const canvas = new Proxy({}, {get:()=>()=>({addColorStop:noop})});
function elemento() {
  return {
    style:{setProperty:noop}, classList:{add:noop,remove:noop,toggle:noop},
    firstElementChild:{}, dataset:{}, appendChild:noop,remove:noop,setAttribute:noop,
    getContext:()=>canvas, toDataURL:()=>'', addEventListener:noop,
    querySelectorAll:s => s==='b' ? [elemento(),elemento()] : [],
    querySelector() { return Object.assign(elemento(), {parentElement:this}); }
  };
}
global.window=global;
global.document={createElement:elemento,getElementById:elemento,querySelectorAll:()=>[]};
global.K={games:{}};
global.localStorage={};
global.matchMedia=()=>({matches:calma});
global.dispatchEvent=noop;
global.Event=class {};
global.addEventListener=(e,f)=>{ if (e==='pointerdown') listener=f; };
global.removeEventListener=(e,f)=>{ if (f===listener) listener=null; };
global.setTimeout=global.requestAnimationFrame=f=>f();
Object.defineProperty(global,'performance',{value:{now:()=>ahora},configurable:true});
require('../vendor/three.js');
require('../fiesta-minis.js');
require('../fiesta-minis3.js');
require('../fiesta-minis-hane.js');
require('../fiesta-minis-mochi.js');
const G=K.games, F=G.FZM;
const group=()=>new THREE.Group();
G.FZ_PARTS={torii:group,tree:group,pine:group};
G.FZ_FX2={B:()=>({add:noop,seg:noop,mesh:group}),house:group,hall:group,chochin:group,sakura:group};
G.FZ_CPU=p=>p.cpu;
G.FZ_K=(_,k)=>k==='f' ? 6 : 1;
F.tags=()=>({set:noop,place:noop,rm:noop,fade:noop});
F.clock=()=>({set:noop,rm:noop});
async function prueba(id,hz,modo='',rapido=-1) {
  let tiempo=0, turnos=0, festejos=0, mandos=0, cortes=0, ultimo='';
  const humanos = ['inactivo','mochi','saltar','quieto'].includes(modo);
  calma=modo==='quieto';
  const pl = [0,1].map(i=>({c:{},name:'J'+i,cpu:humanos?0:i+1,kind:humanos?'human':'cpu'}));
  const st={
    s:null, glow:new THREE.CanvasTexture({}), upd:[], fx:[], post:null, pace:1, cam:new THREE.PerspectiveCamera(45,1.44,.1,400),
    camP:new THREE.Vector3(),camT:new THREE.Vector3(),camAt:new THREE.Vector3(),
    newScene:()=>new THREE.Scene(),setScene(s){this.s=s;},
    look(at,d,h){this.camAt.copy(at);this.camT.set(0,h,d);this.cam.position.copy(this.camT);},
    tween:async(ms,fn)=>{for(let k=0;k<=10;k++)fn(k/10,k/10);},
    burst:noop,confetti:()=>festejos++
  };
  G.FZ_P=(_,p)=>p>.5 && modo!=='fallos' ? 1 : 0;
  G.FZ_T=cpu=>id==='cuerda' ? .054 : .401 - (cpu===rapido+1 ? .001 : 0);
  G.FZK={
    COLS:['#ff0000','#0000ff'],tone:noop,sfx:{fan:noop,hit:noop,coin:noop,lose:noop},
    esc:x=>x,img:()=>'',act:noop,countdown:noop,ac:()=>null,
    emojiSprite:group,canvasTex:()=>new THREE.CanvasTexture({}),
    pads(){mandos++;return ()=>mandos--;},
    makeMon:()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1.3,1),new THREE.MeshBasicMaterial());
      m.userData={h:1.3};return m;},
    banner:t=>{ultimo=t;}
  };
  F.runLoop=async(stage,fn)=>{
    assert(++turnos<150,id+' no termina');
    for(let k=1;k<=hz*45;k++) {
      tiempo+=1/hz; ahora+=1000/hz;
      for(const update of stage.upd) update(tiempo,1/hz);
      if(listener && modo==='saltar') { listener(); cortes++; }
      const p=G._mcz?.P[0];
      if(p && modo!=='inactivo' && p.ph==='ring' && p.rt>=p.rd && p.cool<=0) G._mcz.tap(0);
      if(fn(k/hz,1/hz,tiempo)) return;
      // Permite resolver los golpes del mazo entre dos cuadros.
      if(id==='otoshi') await Promise.resolve();
    }
    throw Error(id+' superó 45 s en un solo tramo');
  };
  const order=await G.FZ_DUEL[id].run({pl,st});
  assert.equal(mandos,0);
  assert(!listener);
  assert(!G._mcz);
  if (rapido>=0) {
    assert.equal(order[0],rapido); assert(order.sc[0]>order.sc[1]);
    if(id!=='mochi') assert.equal(festejos,1);
  } else {
    assert.equal(order.sc[0],order.sc[1],id+' deshizo un empate');
    assert.equal(festejos,0); assert(ultimo.includes('Empate'),id);
  }
  if(id==='cuerda') assert.equal(turnos,3);
  if(id==='kendo') assert(turnos<=9);
  if(id==='karuta') assert.equal(turnos,rapido<0?12:4);
  if(id==='otoshi') assert(tiempo<=43);
  if(id==='hane') assert(tiempo<65 && (humanos || tiempo>=60));
  if(id==='mochi') {
    assert(tiempo>=19.999 && tiempo<26);
    if(modo==='saltar') assert.equal(cortes,1);
    if(modo!=='mochi') assert(tiempo<20.1);
  }
}
(async()=>{
  for(const hz of [30,60,120]) {
    await prueba('cuerda',hz);
    await prueba('otoshi',hz,'inactivo');
    await prueba('karuta',hz,'fallos');
    for(const id of ['kendo','karuta']) for(const lado of [-1,0,1]) await prueba(id,hz,'',lado);
    await prueba('hane',hz);
    await prueba('hane',hz,'inactivo');
    await prueba('mochi',hz,'inactivo');
    for(const modo of ['mochi','saltar','quieto']) await prueba('mochi',hz,modo,0);
  }
  console.log('45 partidas correctas · límites, empates, orden de llegada, salto de escena y mandos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
