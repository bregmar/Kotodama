'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
global.window=global;
global.K={games:{FZ_TEAM:{}}};
require(path.resolve(process.argv[2]||'apple/FiestaNativa/App/motor','cometa.js'));
const {iniciar}=K.games.FZ_COMETA;
let semilla=31;
const rng=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/2**32);
for(let i=0;i<4;i++){
  const t=[[0,1,2,3].filter(x=>x!==i),[i]];
  const j=iniciar(t,()=>false,rng);
  assert.equal(j.elegir(i,3),false);
  for(const m of j.orden){assert(j.elegir(m,1));assert(!j.elegir(m,0))}
  assert(!j.fuera.size);
  for(let n=0;n<360;n++)j.tick(1/60);
  assert.equal(j.win,1);assert.equal(j.tiro,1);
  const k=iniciar(t,()=>false,rng);
  for(let n=0;n<2600;n++)k.tick(1/60);
  assert.notEqual(k.win,null);
}
for(const modo of ['independientes','separados','juntos']){
  let victorias=0;
  for(let n=0;n<100000;n++){
    const j=iniciar([[0,2,3],[1]],i=>i===1||modo==='independientes',rng);
    let vueltas=0;
    while(j.win===null){
      assert(++vueltas<=20);
      if(j.fase==='elegir'&&modo!=='independientes'){
        const k=Math.floor(rng()*3);let p=0;
        for(const i of j.tres)if(!j.fuera.has(i))j.elegir(i,(k+(modo==='juntos'?0:p++))%3);
      }
      j.tick(1.3);
    }
    victorias+=j.win;
  }
  console.log(modo,victorias+'/100000 para el delantero');
  if(modo==='independientes')assert(Math.abs(victorias/1e5-(1-(2/3)**4)**3)<.006);
}
