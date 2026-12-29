// node tools/fiesta-premios467.js
// Tres premios con la lógica de Fiesta y Three. Reloj simulado y entradas
// controladas para comparar el resultado con los efectos activados y apagados.
'use strict';
const assert=require('node:assert/strict');
const nada=()=>{};
let ahora=0;
const lienzo=new Proxy({}, {get:()=>()=>({addColorStop:nada})});
function elemento(){
  return {
    style:{setProperty:nada},classList:{add:nada,remove:nada,toggle:nada},
    firstElementChild:{},dataset:{},appendChild:el=>el,remove:nada,setAttribute:nada,
    matches:()=>false,append:nada,replaceChildren:nada,isConnected:true,
    getContext:()=>lienzo,toDataURL:()=>'',addEventListener:nada,
    querySelectorAll:()=>Array.from({length:4},elemento),
    querySelector(){return Object.assign(elemento(),{parentElement:this});}
  };
}
global.window=global;
global.document={head:elemento(),body:elemento(),querySelector:()=>null,
  createElement:elemento,getElementById:elemento,querySelectorAll:()=>[]};
global.K={games:{}};
global.localStorage={};
global.matchMedia=()=>({matches:false});
global.addEventListener=global.removeEventListener=nada;
global.setTimeout=global.requestAnimationFrame=f=>f();
Object.defineProperty(global,'performance',{value:{now:()=>ahora},configurable:true});
require('../vendor/three.js');
require('../fiesta-minis.js');
require('../fiesta-minis3.js');
require('../fiesta-minis-premio.js');
require('../fiesta-solo-yabusame.js');
const G=K.games,F=G.FZM;
const grupo=()=>new THREE.Group();
G.FZ_PARTS={torii:grupo,tree:grupo,pine:grupo,hall:grupo,lamp:grupo};
G.FZ_CPU=()=>2;
G.FZ_PULSO_PUESTO=()=>({intenta:()=>true,acierto:()=>1});
G.FZ_K=()=>0;
F.pads2=()=>nada;
F.instante=async(st,ms,o,fn)=>fn();
F.tags=()=>({set:nada,place:nada,rm:nada,fade:nada});
F.clock=()=>({set:nada,rm:nada});
const original=G.FZ_TRAZO;
async function premio(id,hz,activo){
  let tiempo=0,tramos=0,semilla=8472,trazos=0;
  Math.random=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
  global.innerWidth=hz===30?390:1180;
  global.innerHeight=hz===30?844:820;
  localStorage.kFzTrazos=activo?'1':'0';
  const pl=[{c:{},name:'Hana',kind:'cpu'}];
  const st={
    glow:new THREE.CanvasTexture({}),upd:[],fx:[],pace:1,
    cam:new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,400),
    camP:new THREE.Vector3(),camT:new THREE.Vector3(),camAt:new THREE.Vector3(),
    newScene:()=>new THREE.Scene(),setScene(s){this.s=s;},
    look(at,d,h){this.camAt.copy(at);this.camT.set(0,h,d);this.cam.position.copy(this.camT);},
    tween:async(ms,fn)=>{for(let k=0;k<=10;k++)fn(k/10,k/10);},
    portrait:hz===30,burst:nada,confetti:nada
  };
  G.FZK={
    COLS:['#ff0000','#0000ff'],tone:nada,sfx:new Proxy({},{get:()=>nada}),
    esc:x=>x,img:()=>'',act:nada,countdown:nada,ac:()=>null,
    canvasTex:(w,h,f)=>{f(lienzo,w,h);return new THREE.CanvasTexture({width:w,height:h});},
    pads:()=>nada,
    makeMon:()=>{const m=grupo();m.userData.h=1.3;return m;},
    banner:nada
  };
  F.runLoop=async(stage,fn)=>{
    assert(++tramos<150,id+' sin cierre');
    for(let k=1;k<=hz*70;k++){
      tiempo+=1/hz;ahora+=1000/hz;
      for(const actualizar of stage.upd)actualizar(tiempo,1/hz);
      if(fn(k/hz,1/hz,tiempo))return;
    }
    assert.fail(id+' sin cierre de tramo');
  };
  G.FZ_TRAZO=(...args)=>{
    assert(args[1].toArray().every(Number.isFinite),id);
    assert(args[4]>0,id);
    trazos++;
    original(...args);
  };
  const actualizar=()=>{};
  actualizar.cierre=(_,v)=>v;
  const puntos=await G.FZ_SOLO[id].run({pl,st},actualizar);
  assert(puntos>=0&&puntos<=1,id);
  for(let i=0;i<hz;i++)for(const update of st.upd)update(tiempo+i/hz,1/hz);
  assert(trazos>0,id);
  return {puntos,trazos,tramos,tiempo};
}
(async()=>{
  for(const id of ['toro','grulla','yabusame'])for(const hz of [30,60]){
    const con=await premio(id,hz,true);
    const sin=await premio(id,hz,false);
    assert.deepEqual(con,sin,id);
    console.log(id,hz+' Hz',con.puntos,con.trazos);
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
