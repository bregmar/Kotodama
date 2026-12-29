// node tools/fiesta-color463.js · Sin red ni GPU. Grafos, venta y guardado reales.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const texto=fs.readFileSync('fiesta.js','utf8');
const bloque=(inicio,fin)=>{
  const a=texto.indexOf(inicio),b=texto.indexOf(fin,a);
  assert(a>=0&&b>a,inicio);
  return texto.slice(a,b);
};
global.window=global;global.localStorage={};global.document={addEventListener(){}};
global.K={games:{}};
require('../vendor/three.js');
for(const f of ['boards','scene','scene2','mecanica','color'])require('../fiesta-'+f+'.js');
const G=K.games,C=G.FZ_COLOR,bi=G.FZ_BOARDS.findIndex(b=>b.id==='ginkakuji');
const {N:nodes,start:startAt,shrine:shrineAt}=G.FZ_LAYOUT[bi]();
const nada=()=>{};
function caso(n=4){
  const S={bi,nodes,startAt,shrineAt,round:3,rounds:10,st:{},mec:{},
    pl:Array.from({length:n},(_,i)=>({name:'J'+i,lan:0,sx:{shrine:0,lost:0},pos:startAt,f:120,items:[]}))};
  G._fz=()=>S;
  const avisos=[],cartas=[],fotos=[];
  const A={S,esc:String,act:nada,hud:nada,banner:t=>avisos.push(t)};
  G.FZ_PIGMENTO={
    abrir(a,i){cartas.push(['abre',i]);},
    pintar(a,i,indices){
      assert(indices.every(j=>S.mec.color.zonas[j].pintada));
      fotos.push(indices);
    },
    cerrar(a,i){cartas.push(['cierra',i]);},
    restaurar(s){cartas.push(['carga',C.activo(s)]);}
  };
  const v={K,G,S,human:()=>true,feedB:()=>false,banner:A.banner,esc:String,
    mecA:()=>A,sealCine:nada,focus:nada,sello:()=>25,hud:nada,sleep:nada,tone:nada,
    ask:()=>A.si?1:0,addF(i,k){S.pl[i].f+=k;S.pl[i].sx.lost-=k;}};
  const api=new Function(...Object.keys(v),
    bloque('const shrineStop =','// Mario (2026-12-18): la casilla')+
    bloque('const fzPlain =','G.FZ_RESUME =')+
    bloque('const llegadaColor =','const hopTo =')+
    'return {shrineStop,fzSnap,fzRestore,llegadaColor};')(...Object.values(v));
  return Object.assign(A,api,{fotos,cartas,avisos});
}
function reanudar(A,ph='t'){
  const datos=JSON.parse(JSON.stringify(A.fzSnap(A.S,{ph,i:1})));
  const B=caso(A.S.pl.length);
  B.S.pl=datos.pl;
  B.fzRestore(datos);
  if(datos.ph==='podio')B.S.premiosFin=datos.premiosFin;
  else C.restaurar(B.S);
  return B;
}
function destinos(c){
  return c.zonas.map((_,j)=>c.indice.indexOf(j));
}
async function venta(){
  const A=caso(),{S}=A,p=S.pl[0];
  p.lan=1; // Un sello inicial no abre el jardín.
  await A.shrineStop(0);
  assert.equal(p.lan,1);assert(!C.activo(S));
  A.si=true;
  const f=p.f;p.f=4;await A.shrineStop(0);assert(!C.activo(S));p.f=f;
  await A.shrineStop(0);
  const c=C.estado(S);
  assert(C.activo(S));assert.equal(c.vez,1);assert.equal(p.lan,2);
  assert.equal(p.f,f-25);assert.equal(c.hechas,0);
  assert.equal(c.zonas.length,23);assert.equal(c.meta,15);
  assert(c.indice.length===nodes.length&&c.indice.every((k,i)=>Math.hypot(nodes[i].x-c.zonas[k].x,nodes[i].z-c.zonas[k].z)<=6));
  assert(!c.zonas.some(z=>z.pintada));
  const destino=destinos(c);
  assert.equal(C.ruta(S,[destino[0],destino[0],destino[1]]),2);
  const salto=async(i,to)=>{S.pl[i].pos=to;};
  await A.llegadaColor(salto,0,destino[3]);
  await A.llegadaColor(salto,1,destino[3]);
  assert.equal(c.hechas,1);assert.equal(C.ruta(S,[destino[3]]),0);
  await A.shrineStop(1);
  assert.equal(S.pl[1].lan,1);assert.equal(S.pl[1].f,f-25);assert.equal(c.hechas,1);
  const B=reanudar(A),d=C.estado(B.S);
  assert.deepEqual(d,c);assert.notEqual(d,c);assert.deepEqual(B.cartas,[['carga',true]]);
  for(const j of [0,1,2,4,5,6,7,8,9,10,11,12,13])await C.paso(B,0,destino[j]);
  assert.equal(C.ruta(B.S,[destino[14],destino[15]]),1);
  await Promise.all([C.paso(B,2,destino[14]),C.paso(B,3,destino[15])]);
  assert(!C.activo(B.S));
  assert.equal(d.hechas,d.total);assert.deepEqual(d.puntos,[14,0,1,0]);
  assert.equal(d.zonas.filter(z=>z.dueno===-1).length,8);
  assert.deepEqual(B.fotos.slice(-2).map(a=>a.length),[4,4]);
  assert.deepEqual(B.S.pl.map(q=>q.lan),[3,1,0,0]);
  assert.equal(B.S.pl[0].sx.shrine,1);assert.equal(B.S.pl[0].f,f-25);
  B.S.round=B.S.rounds;await C.final(B);
  assert.deepEqual(B.S.pl.map(q=>q.lan),[3,1,0,0]);
  const D=reanudar(B);D.si=true;await D.shrineStop(1);
  assert.equal(D.S.mec.color.vez,2);assert(C.activo(D.S));
  assert.deepEqual(D.S.mec.color.puntos,[0,0,0,0]);
  await C.final(D);assert.deepEqual(D.S.pl.map(q=>q.lan),[3,2,0,0]);
}
async function podio(){
  const A=caso(3);await C.comprar(A,0);
  const {S}=A;
  const d=destinos(C.estado(S));
  for(let j=0;j<5;j++)await C.paso(A,j%3,d[j]);
  await C.final(A);assert(C.activo(S));
  S.round=S.rounds;S.premiosFin=[[2,'Gran viajero','recorrió más casillas','旅']];
  for(const B of [reanudar(A,"podio"),A]){
    G._fz=()=>B.S;
    await C.final(B);await C.final(B);
    assert.deepEqual(B.S.pl.map(q=>q.lan),[1,1,0]);
    assert.equal(B.S.mec.color.incompleto,true);
    assert.deepEqual(B.S.premiosFin,S.premiosFin);
    assert.equal(B.S.mec.color.ganadores.length,2);
    const D=reanudar(B,'podio');await C.final(D);
    assert.deepEqual(D.S.pl.map(q=>q.lan),[1,1,0]);
  }
}
async function maraton(){
  let veces=0;
  for(let jugadores=2;jugadores<=4;jugadores++)for(let semilla=0;semilla<40;semilla++){
    let A=caso(jugadores),pid=semilla+2;
    const azar=n=>{pid=(Math.imul(1664525,pid)+1013904223)>>>0;return Math.floor(pid*n/4294967296);};
    let sellos=0;
    A.S.rounds=25;
    for(let r=1;r<=25;r++){
      A.S.round=r;
      if(r%3===1)A=reanudar(A);
      for(let i=0;i<jugadores;i++){
        if((r===1&&!i)||azar(12)===0)await C.comprar(A,i);
        for(let pasos=1+azar(6);pasos;pasos--){
          const S=A.S,p=S.pl[i],nx=S.nodes[p.pos].nx;
          p.pos=nx[azar(nx.length)];
          const antes=C.activo(S);
          await C.paso(A,i,p.pos);
          if(antes&&!C.activo(S)){
            veces++;sellos+=S.mec.color.ganadores.length;
            assert.equal(S.mec.color.puntos.reduce((a,b)=>a+b),15);
          }
        }
      }
    }
    if(C.activo(A.S)){
      const max=Math.max(...A.S.mec.color.puntos);
      if(max)sellos+=A.S.mec.color.puntos.filter(v=>v===max).length;
    }
    await C.final(A);assert.equal(A.S.pl.reduce((a,p)=>a+p.lan,0),sellos);
  }
  console.log('120 partidas de lógica de 25 rondas,',veces,'jardines completos y 1080 reanudaciones.');
}
(async()=>{
  await venta();await podio();
  const A=caso();
  for(let i=0;i<G.FZ_BOARDS.length;i++)if(i!==bi){
    A.S.bi=i;await C.comprar(A,0);assert.equal(A.S.mec.color,undefined);
  }
  A.S.bi=bi;A.S.test=true;await C.comprar(A,1);assert(!C.activo(A.S));
  await maraton();
  console.log('Venta, portales, premios, repetición, empates, guardado y podio correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
