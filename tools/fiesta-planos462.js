// node tools/fiesta-planos462.js. Registros reales y reloj controlado.
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
const G=K.games,registros={g:'FZ_MINI',e:'FZ_TEAM',d:'FZ_DUEL',s:'FZ_SOLO'};
for(const f of Object.values(registros))G[f]={};
const principal=leer('fiesta.js');
const coche=principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg ='));
new Function('MINI',coche)(G.FZ_MINI);
global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
require('../vendor/three.js');require('../fiesta-como.js');require('../fiesta-previa.js');
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g)){
  require('../'+file+'.js');
}
const pl=[{kind:'human',c:{}},{kind:'cpu',c:{}}];
const st={movil:true,s:new THREE.Scene(),r:{domElement:{width:1080,height:1920}},cam:new THREE.PerspectiveCamera()};
let t=0, visibles=0, uso=0, copias=0, dibujadas=0, panel;
const capturas=new Set(),estilo={setProperty(){}};
global.performance={now:()=>t};
document.getElementById=()=>({appendChild:n=>{panel=n;visibles++}});
document.createElement=tag=>{
  if(tag==='div'){
    const hijos={};
    return {style:estilo,remove(){visibles--},querySelector(k){
      if(k==='canvas')return document.createElement('canvas');
      return hijos[k]??={style:{}};
    }};
  }
  const cv={style:estilo,getContext:()=>({fillRect(){},drawImage(origen,...args){
    if(origen===st.r.domElement || origen.externo)copias++;
    else {dibujadas++;assert.equal(args.length,8);}
    assert(args.every(Number.isFinite));uso=Math.max(uso,cv.width*cv.height);
  }})};
  capturas.add(cv);return cv;
};
function avanzar(r,n){
  for(let i=0;i<n;i++)r.cuadro(t+=80);
}
function termina(r){
  r.soltar();r.soltar();
  assert(!r.activa && !visibles);
  for(const c of capturas)assert.equal(c.width+c.height,0);
  capturas.clear();
}
async function test(){
  const titulos=new Set();
  localStorage.kFzCarteles='0';
  for(const reg of Object.values(registros)){
    for(const [id,m] of Object.entries(G[reg])){
      if(!m.run)continue;
      const r=G.FZ_TOMA(st,m,pl);
      assert(r,id);
      st.render2=id==='arbol'||id==='ojos';
      r.reloj(25);const antes=copias;
      avanzar(r,30);if(m===G.FZ_DUEL.mochi)assert.equal(copias,antes);
      if(m===G.FZ_DUEL.oni||m===G.FZ_DUEL.tronco)assert(copias-antes>10);
      r.reloj(2);avanzar(r,52);r.acento('triunfo');avanzar(r,5);
      r.cerrar();avanzar(r,28);
      assert(r.mostrar([],[]),id);
      assert(!r.mostrar([],[]));
      titulos.add(panel.querySelector('b').textContent);
      const fin=r.esperar();
      avanzar(r,9);
      panel.onpointerdown({stopPropagation(){}});
      await fin;
      termina(r);st.render2=null;
    }
  }
  assert.equal(titulos.size,83);
  const m=G.FZ_MINI.patio, inicio=copias;
  const cuatro=Array.from({length:4},(_,i)=>({isConnected:true,externo:true,
    getBoundingClientRect(){const left=(i%2)*320,top=(i>>1)*160;return {left,top,right:left+320,bottom:top+160,width:320,height:160}}}));
  st.retoFiesta={isConnected:true,querySelectorAll:()=>cuatro};
  const r=G.FZ_TOMA(st,m,pl);avanzar(r,24);
  for(const c of cuatro)c.isConnected=false;
  avanzar(r,5);assert.equal(copias-inicio,4*24);
  assert(r.mostrar([0],[]));const fin=r.esperar();
  st.rescate=true;avanzar(r,1);await fin;termina(r);st.rescate=false;
  assert(uso<=16*65536 && dibujadas>=830);
  delete st.retoFiesta;
  // Varios contactos en una captura comparten pista. Un acierto individual
  // debe sobrevivir al cierre, pero no colarse en la ronda siguiente.
  for(const doble of [false,true]){
    const c=G.FZ_TOMA(st,m,pl);
    avanzar(c,24);c.punto(0,'Marca caducada',9);avanzar(c,18);
    c.punto(1,'En el blanco',5);
    if(doble)c.punto(0,'Otro blanco',5);
    avanzar(c,3);c.cerrar();avanzar(c,18);
    assert(c.mostrar([1],[]));
    assert.equal(panel.querySelector('strong').textContent,doble?m.n:'J2 · En el blanco');
    termina(c);
  }
  localStorage.kFzCam='0';assert(!G.FZ_TOMA(st,m,pl));delete localStorage.kFzCam;
  global.KCINE={off:()=>true};assert(!G.FZ_TOMA(st,m,pl));delete global.KCINE;
  const q=G.FZ_TOMA(st,m,pl);avanzar(q,20);st.lk={bajoPresion:()=>true};
  avanzar(q,1);assert(!q.activa);termina(q);
  console.log(titulos.size+' montajes distintos. Pantalla dividida, cuatro lienzos, giro, omisión, presión, liberación y límites correctos.');
}
test().catch(e=>{console.error(e);process.exitCode=1});
