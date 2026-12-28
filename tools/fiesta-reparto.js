// node tools/fiesta-reparto.js · prueba las decisiones del inventario real.
'use strict';
const assert=require('node:assert/strict');
global.window=global; global.K={games:{}};
require('../fiesta-boards.js');
const G=K.games, E=G.FZ_ECONOMIA;
const src=require('fs').readFileSync('fiesta.js','utf8');
const flujo=src.slice(src.indexOf('const useItem ='),src.indexOf('// minijuego aparte'));
const S={bi:3,rounds:25,round:5,pl:[]};
const jugador=()=>({f:45,items:['hanko'],sx:{items:0,spent:0},name:'Neko'});
const decidir=(r,humano=true)=>new Function('S','G','ask','human','hud','sfx','esc','banner','cpuLv','feedB',flujo+'return useItem(0)')(
  S,G,r,()=>humano,()=>{},{coin(){}},n=>n,()=>{},()=>1,()=>false);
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
    assert.deepEqual(p,{...jugador(),f:35,sx:{spent:10,items:0}});
  }
  const p=S.pl[0]=jugador();
  assert.equal(await decidir(()=>0),1);
  assert.deepEqual(p,jugador());
  assert.equal(await decidir(()=>{p.f=44;return 2}),1);
  assert.equal(p.f,44);
  assert.equal(p.sx.spent,0);
  console.log('Reparto, reserva, inventario, CPU, cancelación y saldo al confirmar correctos');
})().catch(e=>{console.error(e);process.exitCode=1});
