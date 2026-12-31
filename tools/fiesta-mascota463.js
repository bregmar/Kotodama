// Desde la raíz, node tools/fiesta-mascota463.js. Sin red, audio ni perfiles.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:false});
require('../vendor/three.js');
Math.random=()=>0; // el huevo se reparte al azar: aquí siempre toca el mismo
let s,activa=0,texturas=0;
const H=THREE,G={_fz:()=>s,FZK:{
  ovl(html,clase){
    if(clase==='fc-revelacion')assert.match(html,/fc-premios/);
    activa++;
    return {classList:{toggle(){}},remove(){activa--;}};
  },
  canvasTex(){
    texturas++;
    return {dispose(){texturas--;}};
  }
}};
global.K={games:G};
require('../fiesta-cuentos.js');
const c=G.FZ_CUENTOS;
function prueba(n,k){
  const board=new H.Scene(),cam=new H.PerspectiveCamera(45,.462,.1,220);
  cam.position.set(0,2,5);cam.lookAt(0,.72,0);
  const st={s:board,cam,r:{},host:{closest:()=>({classList:{add(){},remove(){}}})},upd:[],orbOn:true};
  const pl=Array.from({length:n},(_,i)=>{
    const obj=new H.Group();obj.userData.h=1.43;
    obj.position.set(i?-1.06*i:0,0,0);
    return {obj,sx:{},name:'P'+i,f:10,lan:0};
  });
  s={rounds:25,round:1,st,board,pl,who:0,mec:{},bi:3+k};
  return {S:s,focus(){},act(){},hud(){},banner(){},sleep(){},human:()=>true,esc:v=>v,ask(){assert.fail('El nido ya no pregunta');}};
}
function muestra(st,dt){
  for(const f of [...st.upd])f(0,dt);
}
function mallas(g){
  let n=0,tri=0;
  const objetos=new Set();
  g.traverse(m=>{
    assert(!m.isLight);
    if(!m.geometry)return;
    n++;tri+=m.geometry.index.count/3;
    assert(m.material.vertexColors);
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
    assert(m.geometry.attributes.color.array.every(Number.isFinite));
    objetos.add(m.geometry);objetos.add(m.material);
  });
  for(const o of objetos)o.addEventListener('dispose',()=>objetos.delete(o));
  return {n,tri,objetos};
}
async function ciclo(j){
  const n=j%3+2,k=Math.floor(j/3)%3;
  const A=prueba(n,k),{st,pl,board}=s;
  await c.ronda(A);
  s.mec.cuentos.dias={};
  const huevo=board.children[0];
  assert.equal(mallas(huevo).n,2);
  s.round=3;await c.ronda(A);assert(!huevo.parent);
  const cascaron=board.children[0];
  let comprobado=false;
  A.sleep=async()=>{
    assert(st.finCuento&&!st.orbOn);
    assert.equal(texturas,1);
    const ver=(escena,cam)=>{assert.equal(cam.aspect,st.cam.aspect);return escena;};
    let temporal;
    const r={render:(escena,cam)=>{temporal=ver(escena,cam);}};
    for(const ar of [.462,1.44,2.16]){
      st.cam.aspect=ar;
      for(let i=0;i<11;i++)muestra(st,.05);
      st.render2(r);
    }
    const materiales=mallas(temporal);
    assert(materiales.n<=54);
    comprobado=true;
    const cerrar=st.finCuento;
    if(j%2===1){cerrar();cerrar();assert(!materiales.objetos.size);}
  };
  s.round=6;await c.ronda(A);assert(comprobado);
  assert(st.orbOn&&!st.finCuento&&!st.render2);
  assert(!texturas&&!activa&&!cascaron.parent);
  for(let i=0;i<n;i++)c.montar(s,i);
  assert.equal(board.children.length,n);assert.equal(st.upd.length,n);
  const recursos=mallas(board);
  assert(recursos.n<=n*10&&recursos.tri<n*11200);
  c.montar(s,0);
  const g=board.children[0];
  for(const fps of [30,60,120]){
    for(let t=0;t<fps;t++){
      muestra(st,1/fps);
      assert.equal(board.children.filter(m=>m.visible).length,1);
      assert(g.position.toArray().every(Number.isFinite));
    }
    assert(g.position.x>.48,'La mascota deja sitio al vecino de la izquierda');
  }
  pl[0].obj.position.set(20,0,0);st.cam.position.x=20;
  muestra(st,.02);
  assert(g.position.distanceTo(pl[0].obj.position)<2);
  st.render2=()=>{};muestra(st,.02);assert(!g.visible);
  st.render2=null;muestra(st,.02);assert(g.visible);
  const accion=['dado','blue','tienda'][k];
  assert(c.bono(s,0,accion,2,true));
  assert.match(c.pista(s,0),/Descansa hasta la ronda 12/);
  st.ahorro=true;assert.match(c.pista(s,0),/fc-retrato/);
  st.ahorro=false;assert.doesNotMatch(c.pista(s,0),/fc-retrato/);
  assert(!c.bono(s,0,accion,2,true));
  s.round=12;assert(c.bono(s,0,accion,2,true));assert.equal(c.pista(s,0),'');
  st.ahorro=true;muestra(st,.02);
  assert(!recursos.objetos.size&&!st.upd.length&&!board.children.length);
}
(async()=>{
  for(let j=0;j<25;j++)await ciclo(j);
  const A=prueba(4,0);
  localStorage.kFzMascotas='0';await c.ronda(A);s.round=6;await c.ronda(A);
  assert(!activa&&!texturas&&!s.st.upd.length&&!s.st.render2);
  assert.equal(c.bono(s,0,'dado',1).extra,1);
  console.log('25 nidos de 2, 3 o 4 personas, giros, contactos, cambio de turno, cámara y liberación correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
