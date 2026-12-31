// Desde la raíz, node tools/fiesta-lago463.js. Grafos de producción y reloj de rondas.
'use strict';
const assert=require('node:assert/strict');
const leer=f=>require('node:fs').readFileSync(f,'utf8');
const T=new Function('window',leer('vendor/three.js')+';return window.THREE;')({});
const G={},K={games:G},store={},win={THREE:T,K,localStorage:store,matchMedia:()=>({matches:true})};
const doc={addEventListener(){},getElementById(){return null;}};
for(const m of ['mapa','boards','scene','fx2','scene2','mecanica','pasajes']){
  new Function('window','K','localStorage','document',leer('fiesta-'+m+'.js'))(win,K,store,doc);
}
const P=G.FZ_PASAJES,M=G.FZ_MECA;
const bi=G.FZ_BOARDS.findIndex(b=>b.id==='kinkakuji');
const {N:nodes,start:startAt,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
const prv=nodes.map(()=>[]);
nodes.forEach((n,i)=>n.nx.forEach(k=>prv[k].push(i)));
const azules=nodes.map((_,at)=>at).filter(at=>nodes[at].k==='blue'&&!nodes[at].cost);
function partida(semilla,cuantos=4,rounds=25){
  const S={bi,nodes,prv,startAt,shrineAt,round:1,rounds,cur:0,st:{},mec:{lago:{semilla,peces:[],halladas:[]}},
    pl:Array.from({length:cuantos},()=>({pos:startAt,f:15,items:[],sx:{blue:0,bad:0}}))};
  const giros=[],saltos=[],album=[],avisos=[];
  G._fz=()=>S;
  G.FZ_LAGO={girar(a,v){giros.push([S.round,v]);},carpa(a,i,at,n){saltos.push([S.round,i,at,n]);}};
  G.FZ_ALBUM={descubrir(s,i,id){assert.equal(id,'espejo');album.push(i);}};
  return {S,giros,saltos,album,avisos,hud(){},banner(t){avisos.push(t);},sleep(){},ask(){assert.fail('El lago no pide elegir');}};
}
async function ciclo(){
  const A=partida(73),{S}=A;
  S.mec.gold=[azules[0]];S.marks={[azules[1]]:{i:0}};
  await P.rondaLago(A);
  const l=S.mec.lago,[a,b,c]=l.peces;
  assert.equal(new Set(l.peces).size,3);
  for(const at of l.peces)assert(azules.includes(at)&&!S.marks[at]&&!S.mec.gold.includes(at));
  for(const at of [a,b]){S.pl[0].pos=at;await M.carpa(0,A,at);}
  assert.equal(S.mec.azules,1);
  S.pl[1].pos=a;await M.carpa(1,A,a);assert.equal(S.mec.azules,1);
  S.pl[1].pos=b;await M.carpa(1,A,b);
  assert.equal(S.mec.azules,2);
  S.mec=M.snap(S);P.nadar(S);
  assert.deepEqual(S.mec.lago.peces,[c]);
  S.pl[2].pos=c;
  await Promise.all([M.carpa(2,A,c),M.carpa(2,A,c)]);
  assert.equal(A.saltos.length,3);
  assert.deepEqual(A.saltos.map(x=>x[3]),[1,2,3]);
  assert.equal(S.mec.azules,3);
  assert(!P.espejo(S)&&!A.giros.length);
  for(;S.round<=S.rounds;S.round++){
    S.mec=M.snap(S);
    await P.rondaLago(A);await P.rondaLago(A);
    assert.equal(P.espejo(S),S.round>=2&&S.round<=6?7-S.round:0);
    assert.equal(!!S.mec.lago.girado,!!P.espejo(S));
    assert.equal(S.mec.lago.peces.length,0);
    assert(!P.preparar(S,0));
  }
  assert.deepEqual(A.giros,[[2,true],[7,false]]);
  assert.deepEqual(A.album,[0,1,2,3]);
  assert.equal(A.avisos.length,2);
  assert.match(A.avisos[0],/5 rondas/);
  assert.match(A.avisos[1],/normal/);
}
async function limites(){
  for(const quedan of [1,2,3,4,5,6,8]){
    const A=partida(319,2,10),{S}=A;
    S.mec={azules:2};
    S.round=S.rounds-quedan;
    await P.rondaLago(A);
    const at=S.mec.lago.peces[0];
    S.pl[1].pos=at;await M.carpa(1,A,at);assert.equal(S.mec.azules,3);
    assert(!P.espejo(S));
    S.round++;await P.rondaLago(A);
    assert.equal(P.espejo(S),Math.min(quedan,5));
    S.round=S.rounds+1;await P.rondaLago(A);
    assert(!P.espejo(S)&&!S.mec.lago.girado);
    S.round=S.rounds;assert(!P.espejo(S),'El podio no reinicia la última ronda');
  }
  const A=partida(5),{S}=A;
  S.mec={pasajes:{id:'espejo',op:1,ronda:4},azules:3};
  S.round=5;await P.rondaLago(A);assert(!P.espejo(S)&&!S.mec.lago);
  for(const k of ['kFzPasajes','kFzViajes','kFzMec']){
    store[k]='0';S.mec={azules:3};await P.rondaLago(A);
    assert(!P.espejo(S)&&!S.mec.lago);delete store[k];
  }
  for(let i=0;i<G.FZ_BOARDS.length;i++)if(i!==bi){
    S.bi=i;S.mec={azules:3};await P.rondaLago(A);assert(!P.espejo(S)&&!S.mec.lago);
  }
  assert(!A.giros.length);
}
function reparto(){
  // No se eligen rutas por sus carpas. Incluye cambios de sentido y tres
  // casillas doradas. Las decisiones de los viajeros no consultan los peces.
  for(const cuantos of [2,3,4]){
    let completos=0,alguno=0;
    const variedad=new Set(),casos=900;
    for(let semilla=0;semilla<casos;semilla++){
      const {S}=partida(semilla,cuantos,10);
      let x=semilla^0xdf307;
      const azar=n=>{x=(Math.imul(22695477,x)+1)>>>0;return Math.floor(n*x/4294967296);};
      for(;S.round<=10;S.round++){
        S.rev=azar(10)===0;
        S.mec.gold=[azules[azar(6)],azules[6+azar(6)],azules[12+azar(azules.length-12)]];
        P.nadar(S);
        if(S.round===1)variedad.add(S.mec.lago.peces.slice().sort().join(','));
        for(let i=0;i<cuantos;i++){
          const p=S.pl[i];
          for(let d=1+azar(6);d;d--){
            const opciones=S.rev?S.prv[p.pos]:S.nodes[p.pos].nx;
            p.pos=opciones[azar(opciones.length)];
            P.encontrar(S,i,p.pos);
          }
        }
        if(S.mec.lago.desde){
          assert.equal(new Set(S.mec.lago.halladas).size,3);
          assert(S.round<10);alguno++;if(S.round<=5)completos++;
          break;
        }
      }
    }
    console.log(cuantos,'jugadores en',casos,'partidas de 10 rondas.',alguno,'con espejo,',completos,'con las cinco rondas completas.',variedad.size,'inicios.');
    assert(variedad.size>=15);
    assert(alguno/casos>.89&&completos/casos>.66);
  }
}
// Mismo cálculo de la partida, sustituyendo la animación de cámara, el
// desplazamiento y el sonido para comprobar cada premio sin esperar el giro.
async function turnos(){
  const codigo=leer('fiesta.js');
  const a=codigo.indexOf('const jugarTurno = async'),b=codigo.indexOf('\n};',a);
  assert(a>0&&b>a);
  const tranquilo=()=>{};
  for(const [k,base,ayuda,espera,sui,efecto,caja=15] of [
    ['blue',1,1,2],['blue',2,2,4,true],['blue',6,0,4,false,'luz'],
    ['red',3,0,-6],['red',4,0,-4,true],['red',5,0,-4,true,'fin'],
    ['red',6,0,0,true,'escudo'],['red',7,0,-4,true,null,4],
    ['start',12,0,1],['jct',18,0,1],['blue',2,0,1,false,'normal']
  ]){
    const A=partida(825),{S}=A;
    S.round=5;S.mec={lago:{desde:efecto==='normal'?6:2,hasta:6,girado:true}};
    const p=S.pl[0];p.pos=S.nodes.findIndex(n=>n.k===k);p.f=caja;p.obj={userData:{}};
    assert(p.pos>=0);
    if(efecto==='fin')S.fin5={red:true};
    let pasos,numero,consumos=0;
    const local={...G,FZ_MECA:{land:tranquilo},FZ_CUENTOS:{pintar:tranquilo,usar:tranquilo,
      bono(){if(sui&&!S.fin5){consumos++;return {extra:1};}}},
      FZ_FERIA:{premio:()=>efecto==='escudo'||efecto==='luz',usar:tranquilo}};
    const mundo={S,G:local,K,planoFicha:tranquilo,hud:tranquilo,placeAll:tranquilo,saludoVecino:tranquilo,esc:String,
      COLS:['red'],human:()=>true,banner:A.banner,mecA:()=>A,useItem:()=>1,sealToll:tranquilo,resolverSello:tranquilo,sleep:tranquilo,leer:tranquilo,
      rollDice:()=>({tirada:ayuda?base:undefined,n:base+ayuda,num:{userData:{set(v){numero=v;}}}}),
      walk(i,n){pasos=n;},addF(i,n){const antes=p.f;p.f=Math.max(0,p.f+n);return p.f-antes;},
      interpretaFicha:()=>true,act:tranquilo};
    const jugar=new Function(...Object.keys(mundo),codigo.slice(a,b+3)+'\nreturn jugarTurno;')(...Object.values(mundo));
    await jugar(0);
    const destino=base*(efecto==='normal'?1:2)+ayuda;
    assert.equal(pasos,destino);if(efecto!=='normal')assert.equal(numero,destino);
    assert.equal(p.f,caja+espera);
    assert.equal(consumos,sui&&!efecto&&caja>4?1:0);
    if(ayuda)assert(A.avisos.some(t=>t.includes(base+' × 2 + '+ayuda+' = '+destino+' pasos')));
  }
}
(async()=>{
  await turnos();await ciclo();await limites();reparto();
  console.log('Tres capturas distintas, migración, guardado, cierre, premios y fechas comprobados.');
})().catch(e=>{console.error(e);process.exitCode=1;});
