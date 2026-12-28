// Desde la raíz, node tools/fiesta-consejo.js
const assert=require('node:assert/strict'), fs=require('node:fs');
const K={};
new Function('K',fs.readFileSync(require.resolve('../fiesta-mapa.js'),'utf8'))(K);
const {consejo}=K.games.FZ_MAPA;
function estado(vecinos,f) {
  const prv=vecinos.map(()=>[]);
  vecinos.forEach((v,i)=>v.forEach(k=>prv[k].push(i)));
  return {nodes:vecinos.map(nx=>({nx})),pl:[{f}],prv};
}
const s=estado([[1,2],[3],[4],[6],[5],[6],[0]],27);
s.nodes[1].cost=4; s.nodes[3].cost=5; s.nodes[2].cost=1;
const ver=()=>consejo(s,0,0,[6],20);
assert.deepEqual(ver(),{salida:2,pasos:4,coste:1});
s.pl[0].f=29;
assert.deepEqual(ver(),{salida:1,pasos:3,coste:9});
s.nodes[1].tide=true;
assert.equal(ver().salida,2);
s.tideLow=true;assert.equal(ver().salida,1);
s.pl[0].f=19;assert.equal(ver(),null);
assert.equal(consejo(s,0,0,[4,3],0).salida,2);
s.rev=true;
assert.deepEqual(consejo(s,0,6,[0],0),{salida:3,pasos:3,coste:0});
s.tideLow=false;
assert.deepEqual(consejo(s,0,6,[0],0),{salida:5,pasos:4,coste:0});
assert.equal(consejo(estado([[1,2],[3],[3],[0]],20),0,0,[3],20),null);
// Contraste con todos los caminos simples de 1 000 cruces con ciclos.
let seed=439;
function rnd(n){return (seed=(seed*16807)%2147483647)%n}
for(let j=0;j<1000;j++){
  const n=7, s=estado(Array.from({length:n},(_,i)=>i ? [(i+1)%n,rnd(n)] : [1,2,3]),rnd(9)+10);
  s.nodes.forEach(t=>{t.cost=rnd(4)});
  const opciones=[];
  function andar(k,ruta,total){
    if(k===6){opciones.push({salida:ruta[1],coste:total,pasos:ruta.length-1});return}
    for(const sig of s.nodes[k].nx){
      const suma=total+s.nodes[sig].cost;
      if(suma<=s.pl[0].f-10&&!ruta.includes(sig))andar(sig,[...ruta,sig],suma);
    }
  }
  andar(0,[0],0);
  opciones.sort((a,b)=>a.pasos-b.pasos||a.coste-b.coste);
  const x=opciones[0],empate=opciones.some(o=>o.salida!==x.salida&&o.pasos===x.pasos&&o.coste===x.coste);
  assert.deepEqual(consejo(s,0,0,[6],10),empate?null:x||null);
}
console.log('Reserva, marea, reversa, múltiples metas, empates y 1 000 cruces correctos.');
