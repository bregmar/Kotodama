const assert=require('node:assert/strict'),path=require('node:path');
global.window=global;global.document={addEventListener(){},getElementById:()=>null,createElement:()=>({getContext:()=>null})};
global.localStorage={};global.K={games:{}};
require('../vendor/three.js');
for(const f of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa'])require('../fiesta-'+f+'.js');
require(process.argv[2]?path.resolve(process.argv[2],'postal.js'):'../apple/FiestaNativa/App/motor/postal.js');
const G=K.games,P=G.FZ_POSTAL;
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='katsuoji'),nodes=G.FZ_LAYOUT[bi]().N;
const caminos=[];
function rutas(i=2,camino=[]){
  if(i===2&&camino.length){caminos.push(camino);return}
  assert(!camino.includes(i));
  for(const j of nodes[i].nx)rutas(j,[...camino,i]);
}
rutas();
const jugador=()=>({f:20,lan:0,sx:{lost:0,spent:0},pos:2});
let actual;
G._fz=()=>actual;
function juego(){
  const S=actual={pl:[jugador(),jugador()],st:{},bi,mec:{},round:1};
  return {S,human:()=>true,ask:async()=>1,hud(){},addF(i,n){S.pl[i].f+=n;S.pl[i].sx.lost-=n}};
}
(async()=>{
  for(const ruta of caminos)for(const orden of [ruta,[2,...ruta.slice(1).reverse()]]){
    const A=juego(),p=A.S.pl[0];
    for(let lap=1;lap<3;lap++){
      A.S.round++;
      for(const k of orden){
        p.pos=k;await P.pasar(A,0);await P.pasar(A,0);
        A.S.mec=G.FZ_MECA.snap(A.S);
      }
      assert.equal(p.lan,lap);assert.equal(p.sx.spent,lap*6);
      assert.equal(p.f,20-lap*6);assert.equal(p.sx.lost,0);
      assert.equal(P.progreso(A.S,1),'');assert.equal(A.S.pl[1].lan,0);
    }
  }
  for(const cancel of ['saldo','salida','no','otro','cierres']){
    const A=juego(),p=A.S.pl[0];let cobros=0;
    A.ask=async()=>{if(cancel==='salida')actual=null;if(cancel==='cierres')A.S.st.dead=true;return +(cancel!=='no')};
    if(cancel==='saldo')p.f=4;
    if(cancel==='otro')A.S.bi=bi+1;
    A.addF=()=>cobros++;
    await P.pasar(A,0);assert.equal(cobros,0);
  }
  console.log('BIEN ·',caminos.length,'rutas en ambos sentidos, dos vueltas, guardado en cada paso, sin cobros duplicados.');
})().catch(e=>{console.error(e);process.exitCode=1});
