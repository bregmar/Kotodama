// node tools/fiesta-rotacion.js [muestras por formato]
// Solo el sorteo de cierre de ronda. No ejecuta el tablero, los encuentros ni el arcade.
'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict');
const leer = nombre => fs.readFileSync(require.resolve('../fiesta'+nombre+'.js'),'utf8');
const juego = leer(''), G = {FZ_MINI:{}, FZ_COMO:{}, FZ_GPMAP:{}}, almacenamiento = {};
const azar = Object.create(Math);
let semilla = 487;
azar.random = () => ((semilla = Math.imul(semilla,1664525)+1013904223>>>0)/4294967296);
for (const nombre of ['equipos','eq-ninja','eq-kanabo','eq-daruma','eq-taue','eq-mikoshi','eq-kemari','eq-ecos','shuriken','eq-oni','eq-mascaras','eq-festival']) {
  new Function('window','K','document','localStorage','Math',leer('-'+nombre))({}, {games:G}, {}, almacenamiento, azar);
}
const EQ = G.FZ_EQ;
assert.deepEqual(['2v2','3v1','2v1'].map(m => EQ.keysFor(m).length), [5,7,7]);
const extraer = (a,b) => juego.slice(juego.indexOf(a),juego.indexOf(b,juego.indexOf(a)));
const barajar = new Function(extraer('const bolsaGrupo =','const minijuegoPixel =')+'return bolsaGrupo;')();
const persistir = new Function('G','s','S',extraer('const fzPlain =','G.FZ_RESUME =')+
  'fzRestore(JSON.parse(JSON.stringify(fzSnap(s,{ph:"r",siguiente:s.round+1})))); return S;');
const mesa = n => ({round:0,rounds:25,nodes:[{k:'start'}],pl:Array.from({length:n},()=>({pos:0}))});
const ids = Array.from({length:43},(_,i)=>'grupo-'+i);
function jugar(n,rondas,reanuda=false) {
  let S = mesa(n);
  const lista = [], visto = new Map();
  for(let ronda=1;ronda<=rondas;ronda++){
    S.round = ronda;
    const equipo = EQ.plan(S);
    if(equipo){
      const {mode,k,teams} = equipo;
      assert(EQ.keysFor(mode).includes(k));
      assert.equal(teams.map(t=>t.length).join('v'),mode);
      assert.deepEqual(teams.flat().sort(), S.pl.map((_,i)=>i));
      if (visto.has(k)) assert(ronda-visto.get(k)>=10,k+' repetido en '+ronda);
      visto.set(k,ronda);
      S.lastTeam=k;
      lista.push(k);
    }else{
      if(!S.bag?.length) S.bag=barajar(ids,S.lastMini,azar.random);
      lista.push(S.lastMini=S.bag.pop());
    }
    if(reanuda) S=persistir(G,S,mesa(n));
  }
  return lista;
}
for (const n of [2,3,4]) for (let i=1;i<=100;i++){
  semilla=i;
  const normal=jugar(n,25);
  semilla=i;
  assert.deepEqual(jugar(n,25,true),normal);
}
almacenamiento.kFzEq='0';
assert(jugar(4,25,true).every(k=>k.startsWith('grupo-')));
delete almacenamiento.kFzEq;
const antigua = persistir(G,mesa(4),mesa(4));
assert.equal(antigua.tbag,undefined);
const modo='3v1', ids3=EQ.keysFor(modo);
const parcial=mesa(4);
parcial.round=6;
parcial.tbag={[modo]:[ids3[0],'obsoleto',ids3[0],ids3[2]]};
parcial.tcuando={[ids3[1]]:3, obsoleto:1, [ids3[2]]:999};
const limpia=persistir(G,parcial,mesa(4));
assert.deepEqual(limpia.tbag[modo],[ids3[0],ids3[2]]);
assert.deepEqual(limpia.tcuando,{[ids3[1]]:3});
console.log('300 partidas de 25 rondas iguales tras 7.500 recargas. Partida antigua, registro parcial y equipos desactivados correctos.');
semilla=487;
const veces=Number(process.argv[2]||1000);
for (const rondas of [10,25]) for (const n of [2,3,4]){
  let distintos=0, equipos=0;
  for (let i=0;i<veces;i++){
    const lista=jugar(n,rondas);
    distintos+=new Set(lista).size;
    equipos+=lista.filter(k=>!k.startsWith('grupo-')).length;
  }
  if(rondas===10||n===2) assert.equal(distintos,rondas*veces);
  if(n>2)assert(equipos>0);
  console.log(n+' plazas, '+rondas+' rondas. Media de '+distintos/veces+' juegos distintos y '+equipos/veces+' de equipo.');
}
