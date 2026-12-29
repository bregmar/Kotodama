// node tools/fiesta-cielo465.js · correo de grullas, viaje, variantes de dibujo y coste fijo.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
global.K={games:{}};global.window=global;global.localStorage={};
require('../vendor/three.js');require('../fiesta-fx2.js');require('../fiesta-sora.js');
const T=THREE,G=K.games;
const cielo=fs.readFileSync(require.resolve('../fiesta-cielo.js'),'utf8');
const {camino,marNubes,viento}=new Function('K','THREE',cielo.replace('G.FZ_CIELO={abrir,portal};','G.FZ_CIELO={camino,marNubes,viento};')+';return K.games.FZ_CIELO;')(K,T);
G.FZ_BOARDS=[{id:'chureito'}];G.FZ_PRECIO_SELLO=()=>20;
G.FZ_ITEMS={dado2:{n:'Dado doble'},lento:{n:'Dado lento'}};
const C=G.FZ_SORA,noop=()=>{};
let casillas;
async function viaje(respuestas,bolsa=false,cpu=false,cerrar=false){
  const p={pos:1,items:bolsa?['x','x','x']:[],name:'Hana',obj:{},sx:{steps:0,lost:0,shrine:0},f:cpu?14:1,lan:0};
  const S={st:{},mec:{},round:3,rounds:16,nodes:[{}, {k:'blue'}],pts:[{},{x:0,z:0}],bi:0,pl:[p]};
  let envios=0,preguntas=0;
  G._fz=()=>S;
  G.FZ_CIELO.abrir=(a,i,info)=>{casillas=info.casillas;return {enviar:()=>envios++,premio:noop};};
  const A={S,human:()=>!cpu,esc:t=>t,act:noop,hud:noop,placeAll:noop,sfx:{},banner:noop,
    ask(t,ops){if(cerrar)S.st.dead=true;assert.match(t,/grullas/);assert.match(ops[1],/fichas/);return respuestas[preguntas++];},
    addF(i,n){p.f+=n;}};
  assert(C.abrir(S,0,true));
  for(const j of [3,6,9,12]){
    await C.turno(A,0,3);await C.turno(A,0,3);
    if(cerrar){
      assert.equal(C.posicion(S,0),0);assert.equal(p.f,1);assert.equal(p.items.length,0);
      assert.equal(envios,0);assert.equal(p.sx.steps,0);return;
    }
    assert.equal(C.posicion(S,0),j);
    S.mec=JSON.parse(JSON.stringify(S.mec));S.round++;
  }
  assert.equal(p.sx.steps,12);
  const v=S.mec.sora.viajes[0];
  assert.equal(envios,v.envios||0);
  assert((v.envios||0)+(v.objetos||0)<=2);
  return [p.f,p.items,preguntas,envios];
}
async function probar(){
  assert.deepEqual(await viaje([1,1]),[10,[],2,2]);
  assert.deepEqual(await viaje([1,0]),[7,['lento'],2,1]);
  assert.deepEqual(await viaje([0,0]),[5,['dado2','lento'],2,0]);
  assert.deepEqual(await viaje([],true),[9,['x','x','x'],0,0]);
  assert.deepEqual(await viaje([],false,true),[20,['lento'],0,1]);
  await viaje([1],false,false,true);
  for(const ahorro of [true,false]){
    const s=new T.Scene(),puntos=camino(s,casillas,T,ahorro);
    const mar=marNubes(s,ahorro),correos=viento(s,ahorro);
    assert.equal(puntos.length,15);assert.equal(mar.children.length,1);
    const n=s.children.length;
    let caras=0,llamadas=0;
    s.traverse(o=>{
      if(!o.isMesh)return;
      llamadas++;
      const g=o.geometry;
      assert(g.attributes.position.count);
      for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
      caras+=(g.index||g.attributes.position).count/3;
    });
    const pajaro=s.getObjectByName('Correo de Sora');
    for(let j=0;j<=240;j++){
      if(j===30)correos.enviar(j/60);
      correos.animar(j/60,puntos[Math.floor(j*14/240)],j/240,false);
      if(j===70)assert(pajaro.visible);
      s.updateMatrixWorld();
      assert.equal(s.children.length,n);
    }
    assert(!pajaro.visible);assert(caras<72000);assert(llamadas<14);
    console.log(ahorro?'ahorro':'normal',caras,'triángulos y',llamadas,'mallas de paisaje, losas, correo y viento.');
  }
  console.log('Seis viajes con correo de grullas, doble entrada, bolsa llena, CPU, reanudación y abandono.');
}
probar().catch(e=>{console.error(e);process.exitCode=1;});
