// node apple/FiestaNativa/PruebaGuardado/daruma.cjs <juego exportado>
const assert=require('node:assert/strict'),path=require('node:path');
const raiz=path.resolve(process.argv[2]);
global.window=global;
const G={};global.K={games:G};
global.localStorage={};
global.document={getElementById(){},addEventListener(){},head:{appendChild(){}},createElement(){return {}}};
require('../../../vendor/three.js');
for(const nombre of ['fiesta-boards','fiesta-scene','fiesta-scene2','fiesta-mapa','postal'])require(path.join(raiz,nombre+'.js'));
const D=G.FZ_POSTAL;
(async()=>{
  const {N}=G.FZ_LAYOUT[2](),prv=N.map(()=>[]);
  N.forEach((n,k)=>n.nx.forEach(b=>prv[b].push(k)));
  const nueva=()=>({pl:Array.from({length:4},()=>({lan:0,f:0,pos:0})),mec:{},bi:2,round:1,rounds:5,st:{}});
  const S=nueva();
  D.iniciar(S);
  const metas=D.metas(S,0);
  assert.deepEqual(metas,[2,7,11,16,21,25]);
  assert.equal(N.filter((n,j)=>D.estacion(j,S)>=0).length,6);
  for(let j=0;j<6;j++){
    const a=N[metas[j]],b=N[metas[(j+1)%6]];
    assert(Math.hypot(a.x-b.x,a.z-b.z)>14);
  }
  for(let r=1;r<=101;r++){S.round=r;D.ronda(S);assert(S.rounds>=r+8)}
  let fin=0;
  K.partidas={auto(t,s,x){assert.equal(x.ph,'podio');assert.equal(D.fin(s),true);fin++}};
  const A={S,hud(){}};
  for(const n of [25,21,16,16,7,11]){
    S.pl[0].pos=n;
    await D.pasar(A,0);
  }
  assert.equal(S.pl[0].lan,5);
  assert.equal(S.pl[1].lan,0);
  S.mec=JSON.parse(JSON.stringify(S.mec));
  assert.deepEqual(D.metas(S,0),[2]);
  for(const j of [0,0,1]){
    S.pl[j].pos=2;await D.pasar(A,j);
  }
  assert.equal(S.mec.ganadorDaruma,0);
  assert.equal(S.pl[0].lan,6);
  assert.equal(S.pl[1].lan,0);assert.equal(fin,1);
  // Cada casilla y sentido, sin dinero. El consejo debe permitir llegar a los seis.
  let max=0;
  for(let origen=0;origen<N.length;origen++)for(const rev of [true,false]){
    const s=Object.assign(nueva(),{nodes:N,prv,rev});
    D.iniciar(s);let pos=origen,pasos=0;
    while(!D.fin(s)&&pasos++<120){
      const ramas=rev?prv[pos]:N[pos].nx;
      const guia=G.FZ_MAPA.consejo(s,0,pos,D.metas(s,0),0);
      pos=guia?.salida??ramas.find(k=>rev||!N[k].cost);
      assert(Number.isInteger(pos));s.pl[0].pos=pos;await D.pasar({...A,S:s},0);
    }
    assert(D.fin(s),'Bloqueo en '+origen+' rev='+rev);
    max=Math.max(max,pasos);
  }
  const vieja=nueva();
  assert.equal(D.estacion(30,vieja),1);
  vieja.pl[0].pos=2;
  await D.pasar({...A,S:vieja},0);
  assert.equal(vieja.pl[0].lan,0);
  assert.equal(D.carrera(vieja),false);
  console.log('Carrera · 84 recorridos sin saldo, máximo',max,'pasos. Guardado, duplicados, victoria y postal antigua correctos.');
})().catch(e=>{console.error(e);process.exitCode=1});
