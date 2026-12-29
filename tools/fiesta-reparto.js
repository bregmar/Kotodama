// node tools/fiesta-reparto.js · prueba las decisiones del inventario real.
'use strict';
const assert=require('node:assert/strict');
global.window=global; global.K={games:{}};
require('../fiesta-boards.js');
const G=K.games, E=G.FZ_ECONOMIA;
const src=require('fs').readFileSync('fiesta.js','utf8');
const flujo=src.slice(src.indexOf('const useItem ='),src.indexOf('// minijuego aparte'));
const S={st:{},bi:3,rounds:25,round:5,pl:[]};
const jugador=()=>({f:45,items:['hanko'],sx:{items:0,spent:0},name:'Neko'});
const decidir=(r,humano=true)=>new Function('S','G','ask','human','hud','sfx','esc','banner','cpuLv','feedB','distTo',flujo+'return useItem(0)')(
  S,G,r,()=>humano,()=>{},{coin(){}},n=>n,()=>{},()=>1,()=>false,()=>9);
(async()=>{
  for(let f=0;f<=120;f++)for(let round=1;round<=25;round++){
    const s={...S,round}, p={...jugador(),f};
    assert.equal(!!E.reparto(s,p),f>=45 && [5,9,13,17,21,25].includes(round));
  }
  for (const dato of [{out:1},{items:['dado2']},{items:['dado3']},{items:['sello']}]){
    assert(!E.reparto(S,{...jugador(),...dato}));
  }
  for(const dato of [{rounds:10},{test:true}])assert(!E.reparto({...S,...dato},jugador()));
  for(const cpu of [true,false]){
    const p=S.pl[0]=jugador();
    assert.equal(await decidir((titulo,ops)=>{assert.equal(ops.length,3);return 2},!cpu),2);
    assert.match(S.st.origenDado,/Tanuki · −10 fichas/);
    assert.deepEqual(p,{...jugador(),f:35,sx:{spent:10,items:0}});
  }
  const p=S.pl[0]=jugador();
  assert.equal(await decidir(()=>0),1);
  assert.deepEqual(p,jugador());
  assert.equal(S.st.origenDado,undefined);
  assert.equal(await decidir(()=>{p.f=44;return 2}),1);
  assert.equal(p.f,44);
  assert.equal(p.sx.spent,0);
  S.round=13;
  S.pl.push({...jugador(),lan:2});
  for(const humano of [true,false]){
    const rezagado=S.pl[0]={...jugador(),lan:1,f:39};
    rezagado.sx.mini1=1;
    assert.equal(E.dados(S,rezagado)[0].coste,4);
    for(const datos of [{lan:2},{f:38},{sx:{mini1:0}},{items:['dado3']},{out:true}]){
      assert.deepEqual(E.dados(S,{...rezagado,...datos}),[]);
    }
    if(humano){
      assert.equal(await decidir(()=>0),1);
      assert(!rezagado.paseUsado);
    }
    assert.equal(await decidir(()=>2,humano),2);
    assert.equal(rezagado.f,35);
    assert(rezagado.paseUsado);
    assert.deepEqual(E.dados({...S,round:23},rezagado),[]);
    const rico=S.pl[0]={...jugador(),lan:3,f:60};
    assert.deepEqual(E.dados(S,rico).map(o=>o.coste),[10,17]);
    assert.equal(await decidir(()=>3,humano),3);
    assert.equal(rico.f,43);
    assert.equal(rico.sx.spent,17);
    assert.deepEqual(rico.items,['hanko']);
  }
  const final=src.slice(src.indexOf('const lastIdx ='),src.indexOf('const AWARDS ='));
  const amuleto=new Function('S','G','ri','sfx','ask','human','hud','banner','esc',final+'return surprise()');
  for(const eleccion of [0,1]){
    const jugador=S.pl[1]={name:'Ren',lan:0,f:14,items:[]};
    S.who=0;
    const elegir=(html,ops)=>{assert.equal(S.who,1);assert.equal(ops.length,2);return eleccion;};
    await amuleto(S,G,n=>n-1,{event(){}},elegir,()=>true,()=>{},()=>{},s=>s);
    assert.equal(S.who,0);
    assert.equal(jugador.f,14);
    assert.equal(S.pl[0].f,43);
    const tipo=eleccion?'red':'dado';
    const uso=G.FZ_SENDAS.usar(jugador,tipo);
    assert(uso);
    if(!eleccion)assert.equal(uso.extra,2);
    assert.equal(G.FZ_SENDAS.usar(jugador,tipo),undefined);
  }
  console.log('Reparto, reserva, inventario, CPU, cancelación y saldo al confirmar correctos');
})().catch(e=>{console.error(e);process.exitCode=1});
