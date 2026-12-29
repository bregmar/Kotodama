// node tools/fiesta-grupo467.js. Ejercita los materiales reales de Three.
// El lienzo de prueba guarda las rutas y detecta errores de ciclo de vida.
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
const G=K.games;
for(const f of ['FZ_MINI','FZ_TEAM','FZ_DUEL','FZ_SOLO'])G[f]={};
const principal=leer('fiesta.js');
const coche=principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg ='));
new Function('MINI',coche)(G.FZ_MINI);
global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
require('../vendor/three.js');require('../fiesta-como.js');require('../fiesta-previa.js');
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g)){
  require('../'+file+'.js');
}
let texturas=0;
global.Path2D=class{constructor(trazo){this.trazo=trazo;}};
const lienzo={
  translate(){},save(){},rotate(){},restore(){},beginPath(){},arc(){},stroke(){},
  fill(p){assert.match(p.trazo,/^M[-0-9].*Z$/);},
  createLinearGradient(){return {addColorStop(){}}}
};
const nodo=()=>({
  style:{setProperty(){}},hijos:[],
  appendChild(o){this.hijos.push(o);o.parentNode=this;},
  get firstChild(){return this.hijos[0];},
  setAttribute(){},remove(){const a=this.parentNode.hijos;a.splice(a.indexOf(this),1);this.parentNode=null;}
});
document.getElementById=()=>nodo();
document.createElement=tipo=>tipo==='canvas'?(texturas++,{getContext:()=>lienzo}):nodo();
const lista='carritos daruma arbol matcha buda pesca taiko caballitos linternas memoria sumo nubes kane temizu incienso farolhumo cucharon campana ojos omikuji toriicielo sensu kendama hanabi shinkansen yukidaruma tako onsen pachinko kusudama taru somen yukigassen bola zen kasa gomi zabuton'.split(' ');
const rutas=new Set();
let guias=0;
for(const id of lista){
  const ejecutar=String(G.FZ_MINI[id].run);
  const matriz=ejecutar.match(/G\.FZ_HUELLA\?\.\(st,.*?'(M[^']+)','(#[A-Fa-f0-9]{6})',(\d+),/);
  assert(matriz,id);
  const [,trazo,tinta,cantidad]=matriz;
  assert(!rutas.has(trazo),id);rutas.add(trazo);
  if(ejecutar.includes('.guia?.('))guias++;
  for(const quieto of [true,false]){
    global.matchMedia=()=>({matches:quieto});
    const st={s:new THREE.Scene(),upd:[]};
    const ancla=new THREE.Group();
    ancla.position.set(-1,3,.25);
    const antes=texturas;
    for(let j=0;j<20;j++)for(let i=0;i<4;i++){
      G.FZ_HUELLA(st,i,i%2 ? ancla.position : ancla,trazo,tinta,+cantidad,2,.4);
      for(const paso of st.upd)paso(0,.012);
    }
    assert.equal(texturas-antes,1,id);
    assert.equal(st.upd.length,1,id);
    assert.equal(st.s.children.length,4,id);
    for(const o of st.s.children){
      assert.equal(o.position.y,3.4,id);
      assert.equal(o.material.map,st.s.children[0].material.map,id);
      assert(o.material.opacity>0 && o.material.opacity<=1,id);
      assert.equal(o.material.rotation===0,quieto,id);
    }
    for(let i=0;i<24;i++)st.upd[0](0,.04);
    assert(st.s.children.every(o=>!o.visible),id);
  }
}
assert.equal(rutas.size,38);
assert.equal(guias,32);
// Escenarios que la CPU no necesariamente alcanza. El pase en vuelo se
// reserva con la entrada del receptor. La ficha de Ojito premia la limpieza.
const recorte=(juego,desde,hasta)=>{
  const src=String(G.FZ_MINI[juego].run);
  const a=src.indexOf(desde),b=src.indexOf(hasta,a);
  assert(a>=0 && b>a,juego);
  return src.slice(a,b);
};
{
  const st={s:new THREE.Scene(),upd:[],burst(){},tween(){return {then(f){st.llegar=f;}}}};
  const pase=recorte('kusudama','let preparado = false','const off = C.pads');
  const pulso=new Function('G','st','THREE',`
    const pos=i=>new THREE.Vector3(i,0,0), nextOf=i=>(i+1)%4, quiet=false;
    const C={sfx:{jump(){}},tone(){}}, P=[{},{},{},{}], act=()=>{};
    let hold=0,target=-1,moving=false;
    ${pase}
    st._fzGo=true;
    return pass;
  `)(G,st,THREE);
  pulso(0);pulso(2);st.llegar();
  assert.equal(st.s.children.length,0);
  pulso(1);pulso(2);st.llegar();
  assert.equal(st.s.children.length,1);
  assert.equal(st.s.children[0].position.x,2);
  pulso(2);pulso(3);st.s=new THREE.Scene();st.llegar();
  assert.equal(st.s.children.length,0);
}
{
  const st={s:new THREE.Scene(),upd:[]};
  const p={d:new THREE.Group()};
  p.d.userData.eyeAt=i=>new THREE.Vector3(i,0,0);
  const limpio=recorte('ojos','if (r.spill<=','st.tween(420');
  const trazo=new Function('G','st','p','r','i','ER',limpio);
  trazo(G,st,p,{s:95,spill:.03},0,.3);
  trazo(G,st,p,{s:49,spill:0},0,.3);
  assert.equal(st.s.children.length,0);
  trazo(G,st,p,{s:50,spill:.01},0,.3);
  assert.equal(st.s.children[0].position.x,1);
}
const tg=G.FZM.tags({},[{}]);
tg.guia(0,.4);
const a=nodo();
document.getElementById=()=>a;
const t=G.FZM.tags({},[{}]);
assert.equal(a.firstChild.style.display,'none');
const el=a.firstChild.firstChild;
el.appendChild(nodo());
for(let i=-15;i<=80;i++){
  t.guia(0,i/40,.29,.71,i>35);
  assert.equal(el.hijos.length,2);
  assert.equal(parseFloat(el.hijos[1].firstChild.style.left),Math.max(0,Math.min(100,i*2.5)));
}
t.guia(0,null);assert.equal(el.hijos.length,1);
// Las escenas de tablero o retiradas y el agotamiento de lienzos en Safari
// deben ser inocuos, aun con varios gestos tardíos seguidos.
const reserva={s:new THREE.Scene(),upd:[]};
const gesto=()=>G.FZ_HUELLA(reserva,0,new THREE.Vector3(),'M0 0L1 1L2 0Z','#dd6633',3,2);
let reservas=0;
document.createElement=()=>({getContext(){reservas++;return null}});
reserva.dead=true;gesto();
reserva.dead=false;reserva.keep=new Set([reserva.s]);gesto();
assert.equal(reservas,0);
reserva.keep.clear();gesto();gesto();
assert.equal(reservas,1);
assert.equal(reserva.s.children.length,0);
assert.equal(reserva.upd.length,0);
console.log(rutas.size+' juegos, '+guias+' guías de marcador, cuatro plazas y reducción de movimiento.');
