const assert=require('node:assert/strict');
global.window=global;global.K={games:{FZ_TEAM:{}}};
require('../apple/FiestaNativa/App/motor/farol.js');
const crear=K.games.FZ_FAROL.iniciar;
let semilla=9421;
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
const reglas=new Set(),viajes=new Set();
for(let uno=0;uno<4;uno++)for(let bien=0;bien<=3;bien++){
  const trio=[0,1,2,3].filter(i=>i!==uno);
  const j=crear([trio,[uno]],()=>false,azar);
  for(let noche=0;noche<3;noche++){
    const k=(uno+noche)%4;
    const rasgo=j.color?'tonos':'signos',ancla=j.color?'signos':'tonos';
    const antes=j[rasgo].slice(),fijos=j[ancla].slice();
    reglas.add(rasgo+j.igual);
    assert.equal(j.fase,'elegir');
    assert(!j.elegir(trio[2],k));assert(j.elegir(uno,k));
    assert(!j.elegir(uno,(k+1)%4));
    j.tick(4.8);assert.equal(j.fase,'elegir');
    j.tick(.3);assert.equal(j.fase,'velo');assert(!j.elegir(trio[1],k));
    j.tick(.9);assert.equal(j.fase,'votar');
    assert.equal(new Set(j.signos).size,4);
    assert.equal(new Set(j.tonos).size,4);
    const orden=j[ancla].map(v=>fijos.indexOf(v));
    assert(orden.every((id,destino)=>id>=0&&id!==destino));
    viajes.add(orden.join());
    const solucion=j[rasgo].findIndex(v=>antes.includes(v)===j.igual);
    assert.notEqual(solucion,k);assert.equal(solucion,j.intruso);assert.equal(orden[solucion],k);
    for(let slot=0;slot<4;slot++){
      assert.equal(antes.includes(j[rasgo][slot])===j.igual,slot===solucion);
      if(antes.includes(j[rasgo][slot]))assert.equal(j[rasgo][slot],antes[orden[slot]]);
    }
    assert(!j.elegir(uno,k));
    for(const [idx,i] of trio.entries()){
      assert(j.elegir(i,idx<bien?solucion:k));
      assert(!j.elegir(i,k));
    }
    j.tick(1.5);assert.equal(j.correctos,bien);j.tick(1.7);
  }
  assert.equal(j.win,Number(bien<2));
}
assert.equal(reglas.size,4);assert.equal(viajes.size,9);
let victorias=0;
for(let i=0;i<100000;i++){
  const j=crear([[0,1,2],[3]],()=>true,azar);
  for(let f=0;f<23;f++)if(j.tick(5.1))break;
  assert.notEqual(j.win,null);assert(j.tiro<=5);victorias+=j.win;
}
assert(Math.abs(victorias-50000)<1100);
const espera=crear([[0,1,2],[3]],()=>false,azar);
for(let i=0;i<4000;i++)if(espera.tick(1/60))break;
assert.notEqual(espera.win,null);
console.log('BIEN · 4 posiciones de oni, 0 a 3 votos correctos, tiempo agotado y',victorias,'victorias del oni en 100 000.');
