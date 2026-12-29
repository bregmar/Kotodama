// node tools/fiesta-paradas466.js
'use strict';
const assert=require('node:assert/strict');
global.window=global;global.K={games:{}};global.document={addEventListener(){}};
global.localStorage={};
require('../vendor/three.js');
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','zonas'])require('../fiesta-'+f+'.js');
const G=K.games,E=G.FZ_ECONOMIA;
for(const id of ['nara','shibuya']){
  const bi=G.FZ_BOARDS.findIndex(b=>b.id===id);
  for(const round of [11,19]){
    const p={f:50,lan:1,items:[],sx:{mini1:1}},q={lan:2};
    const s={bi,pl:[p,q],round,rounds:25};
    const previo=JSON.stringify(s);
    assert.deepEqual(E.dados(s,p).map(o=>o.nd),[2,3]);
    assert.equal(previo,JSON.stringify(s));
    for(const o of E.dados(s,p))assert(o.quedan>=E.precio(s)&&o.quedan+o.coste===p.f);
    for(const dato of [{items:['dado3']},{items:['sello']},{sx:{}},{f:39},{lan:3}])
      assert.deepEqual(E.dados(s,{...p,...dato}),[]);
    p.lan=2;
    assert.deepEqual(E.dados(s,p).map(o=>o.nd),[2]);
  }
}
async function ruta({dif=0,bolsa=false,fin=false,op=1,gotas=4,saldo=0,previo=0}){
  const p={lan:1,sx:{},obj:{},items:bolsa?['a','b','c']:[],f:saldo};
  const zona={id:'nara',pos:[8,8],cobrado:[previo,0]};
  const S={bi:G.FZ_BOARDS.findIndex(b=>b.id==='nara'),pl:[p,{lan:1+dif}],round:6,rounds:fin?6:10,st:{},
    mec:{secretos:{zona,desde:4,total:3,hecho:[],prev:[1],d:{viajeros:[{gotas}]}}}};
  const A={S,human:()=>true,hud(){},banner(){},ask:()=>op,addF(i,n){p.f+=n;},rollDice:async()=>({n:1})};
  await G.FZ_ZONAS.turno(A,0);
  assert.equal(zona.cobrado[0],previo+p.f-saldo);
  const guardado=JSON.stringify(S);
  await G.FZ_ZONAS.turno(A,0);
  assert.equal(guardado,JSON.stringify(S));
  return p;
}
(async()=>{
  assert.equal((await ruta({})).abrigoRuta,true);
  assert.equal((await ruta({previo:5})).f,3);
  assert.equal((await ruta({fin:true})).abrigoRuta,undefined);
  assert.equal((await ruta({gotas:0,dif:1})).f,5);
  assert.equal((await ruta({gotas:0,dif:0})).f,3);
  assert.equal((await ruta({gotas:0,dif:1,saldo:2})).f,6);
  assert.equal((await ruta({gotas:0,dif:1,saldo:8})).f,11);
  assert.equal((await ruta({op:0,bolsa:true})).impulsoRuta,true);
  assert.deepEqual((await ruta({op:0})).items,['dado2']);
  console.log('Reserva, ofertas, topes, mochila llena, remontada y reanudación correctas');
})().catch(e=>{console.error(e);process.exitCode=1;});
