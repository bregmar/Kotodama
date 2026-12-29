// node tools/fiesta-reves456.js · Abanicos en el recorrido real de cada templo.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},createElement:()=>({getContext:()=>null})};
global.localStorage={};
global.K={games:{}};
require('../vendor/three.js');
const G=K.games;
for(const f of ['boards','reves','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa'])require('../fiesta-'+f+'.js');
const R=G.FZ_REVES;
const jugador=()=>({pos:0,hist:[],items:[],lan:1,f:40});
const partida=(rev=false)=>({pl:[0,1,2,3].map(jugador),ord:[1,3,0,2],rounds:10,round:4,rev});
assert.equal(G.FZ_ITEMS.giroUno.cost,16);
assert.equal(G.FZ_ITEMS.giroTodos.cost,32);
assert.match(G.FZ_ICO('giroUno'),/<svg/);
assert.match(G.FZ_ICO('dado2'),/dado2/);
let casos=0;
for(const rev of [false,true]){
  for(const id of ['giroUno','giroTodos']){
    for(const destino of [0,1,2,3]){
      let s=partida(rev);
      const toca=j=>id==='giroTodos'||j===destino;
      assert(R.aplicar(s,0,id,destino));
      assert.equal(s.rev,toca(0)?!rev:rev);
      assert.equal(R.aplicar(s,0,id,destino),false);
      R.terminar(s,0);
      assert.equal(s.rev,rev);
      // Al reanudar entre dos turnos sólo afecta a los jugadores pendientes.
      s=JSON.parse(JSON.stringify(s));
      for(const j of [2,1,3]){
        assert.equal(R.proxima(s,j),toca(j)?!rev:rev);
        assert.equal(R.empezar(s,j),toca(j));
        assert.equal(s.rev,toca(j)?!rev:rev);
        assert.equal(R.proxima(s,j),rev);
        R.terminar(s,j);
        assert.equal(s.rev,rev);
        assert(!R.empezar(s,j));
      }
      casos++;
    }
  }
  for(const [bi] of G.FZ_BOARDS.entries()){
    const {N:nodes,shrine:k}=G.FZ_LAYOUT[bi]();
    const salidas=nodes[k].nx,entradas=nodes.flatMap((m,j)=>m.nx.includes(k)?[j]:[]);
    const ida=rev?entradas:salidas,otra=rev?salidas:entradas;
    for(const desde of ida)for(const hasta of ida){
      const s={...partida(rev),nodes,shrineAt:k},p=s.pl[0];p.pos=k;
      assert(!R.repetido(s,0)); // rechazo o sin fondos
      R.marcar(s,0);
      p.hist.push(k,desde,hasta);
      assert(R.aplicar(s,0,'giroUno',0));
      assert(R.repetido(s,0)); // también si vuelve por otra rama del mismo lado
      R.terminar(s,0);
      p.hist.push(k,otra[0],otra[0]);
      assert(R.repetido(s,0)); // deshacer el abanico tampoco da premio
      p.hist.push(k,desde,otra[0]);
      assert(!R.repetido(s,0)); // vuelta completa
      R.marcar(s,0);p.hist=[];
      assert(!R.repetido(s,0)); // viaje nuevo tras el portal
      casos++;
    }
  }
}
const s=partida();
s.round=9;
assert(R.enVenta(s,1,'giroTodos'));
assert(!R.enVenta(s,3,'giroTodos'));
assert(R.enVenta(s,3,'giroUno'));
s.round=10;
assert(!R.enVenta(s,1,'giroUno'));
assert(R.enVenta(s,1,'dado2'));
assert.deepEqual(R.opciones(s,0),[0,2]);
assert(!R.aplicar(s,0,'giroUno',3));
assert(!R.aplicar(s,0,'giroTodos',0));
assert.deepEqual(s.pl,partida().pl);
console.log(casos+' escenarios de giro, reanudación y sello en '+G.FZ_BOARDS.length+' tableros. Precios y última ronda correctos.');
