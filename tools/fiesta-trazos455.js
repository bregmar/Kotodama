// Recorrer los dos sentidos, las dos mareas y cada casilla del plano real.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games;
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa'])require('../fiesta-'+f+'.js');
require('../fiesta-cuentos.js');
let rutas=0,libres=0;
for(const [bi,b] of G.FZ_BOARDS.entries()){
  const {N:nodes,shrine}=G.FZ_LAYOUT[bi](),prv=nodes.map(()=>[]);
  nodes.forEach((v,k)=>v.nx.forEach(j=>prv[j].push(k)));
  let caminos=0;
  for(const rev of [false,true])for(const tideLow of [false,true])for(const pos of nodes.keys()){
    const p={pos},s={nodes,shrineAt:shrine,prv,bi,rev,tideLow,round:5,pl:[p]};
    const pasos=G.FZ_CUENTOS.atajo(s,p);
    rutas++;if(pasos.length<2)continue;
    let anterior=pos;
    for(const destino of pasos){
      const v=nodes[destino];
      assert.deepEqual(rev?prv[anterior]:nodes[anterior].nx,[destino]);
      assert(!v.cost&&!v.hub&&v.k==='blue'&&!G.FZ_MAPA.cerrado(s,destino));
      assert.notEqual(destino,shrine);
      anterior=destino;
    }
    s.pl.push({pos:pasos[1]});
    assert.equal(G.FZ_CUENTOS.atajo(s,p).length,1);
    caminos++;libres++;
  }
  console.log(b.id,caminos);
}
assert(libres>0);
console.log(rutas,'orígenes. Pasos de tinta posibles antes de los obstáculos de cada partida',libres);
