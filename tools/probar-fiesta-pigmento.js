// node tools/probar-fiesta-pigmento.js
// Con las matrices de Three reales y sin necesidad de pantalla ni WebGL.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../vendor/three.js');
const llamadas={dibujos:0,tono:0,anterior:0};
let reducido=false;
global.matchMedia=()=>({matches:reducido});
global.K={games:{FZK:{tone(){llamadas.tono++;}}}};
function nodo(tag){
  const el={tag,style:{},hijos:[],append(...xs){xs.forEach(x=>this.appendChild(x));},
    appendChild(x){this.hijos.push(x);x.padre=this;},
    setAttribute(){},remove(){
      if(this.padre)this.padre.hijos=this.padre.hijos.filter(n=>n!==this);
    }};
  if(tag==='canvas')el.getContext=()=>new Proxy({
    canvas:el,createRadialGradient(){return {addColorStop(){}};},
    drawImage(canvas,x,y,w,h){
      assert([x,y,w,h].every(Number.isFinite));
      assert(w>0&&h>0);llamadas.dibujos++;
    }
  },{get:(t,k)=>t[k]||(()=>{})});
  return el;
}
global.document={createElement:nodo};
require('../fiesta-pigmento.js');
const G=K.games,P=G.FZ_PIGMENTO;
function escena(){
  const board=new THREE.Scene(),cam=new THREE.PerspectiveCamera(44,1.5,.1,400);
  const host=nodo('div'),r={domElement:{width:1400,height:900}};
  const previo=()=>{llamadas.anterior++;};
  board.onAfterRender=previo;
  cam.position.set(0,16,23);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  function paso(){st.upd.forEach(f=>f());board.onAfterRender(r,board,cam);}
  const st={cam,s:board,host,r,upd:[],async tween(ms,fn){
    assert(ms>0&&ms<=(reducido?230:1520));
    for(const k of [0,.05,.48,.9,1]){fn(k,k);paso();}
  }};
  const nodes=Array.from({length:5},(_,i)=>({x:2*i-4,z:i}));
  const S={board,st,nodes,mec:{},pl:['Hana','Sora','Ren','Aki'].map((name,i)=>({name,pos:i}))};
  return {S,paso,previo};
}
async function prueba(){
  const {S,paso,previo}=escena(), {st,board}=S;
  const A={S};
  for(let turno=0;turno<50;turno++) {
    reducido=turno%2===1;
    st.cam.position.x=0;st.cam.updateMatrixWorld();
    st.ahorro=turno%3===0;
    const c=S.mec.color={activo:true,meta:3,hechas:0,puntos:[0,0,0,0],indice:[0,1,2,3,4],
      zonas:S.nodes.map(p=>({...p,radio:6,pintada:false}))};
    await P.abrir(A,0);
    assert.equal(st.host.hijos.length,3);
    const [tinta,luz,barra]=st.host.hijos;
    assert(luz.width<=(st.ahorro?600:1100));
    assert(tinta.width<luz.width);
    assert.equal(barra.hijos[0].textContent,'Color 0/3');
    for(let i=0;i<3;i++) {
      c.zonas[i].pintada=true;c.puntos[i]++;c.hechas++;
      await P.pintar(A,i,[i]);
      P.restaurar(S);paso();
      const antes=llamadas.dibujos;paso();assert.equal(llamadas.dibujos,antes);
      st.cam.position.x+=.35;st.cam.updateMatrixWorld();paso();
      assert(llamadas.dibujos>antes);
      assert.equal(st.upd.length,1);
      G.FZ_CURM={};paso();assert.equal(tinta.style.visibility,'hidden');
      G.FZ_CURM=null;paso();assert.equal(tinta.style.visibility,'');
      st.s=new THREE.Scene();paso();assert.equal(luz.style.visibility,'hidden');st.s=board;
    }
    c.zonas[3].pintada=c.zonas[4].pintada=true;c.hechas+=2;
    await P.pintar(A,0,[3,4]);
    c.activo=false;
    if(turno%3===0)P.restaurar(S);else await P.cerrar(A,0);
    P.soltar(st);
    assert.equal(st.upd.length,0);assert.equal(st.host.hijos.length,0);
    assert.equal(tinta.width,1);assert.equal(luz.height,1);assert.equal(board.onAfterRender,previo);
  }
  assert(llamadas.tono>0&&llamadas.anterior>0);
  console.log('50 ciclos de color, ahorro, movimiento reducido, cambio de escena y liberación correctos.');
}
prueba().catch(e=>{console.error(e);process.exitCode=1;});
