// node tools/fiesta-secretos.js
// Usa el fragmento real de jugarTurno entre el objeto y la caminata, y
// las funciones de persistencia del tablero. Sin reloj, sonido ni WebGL.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.K={games:{}};global.window=global;global.localStorage={};
global.document={addEventListener(){}};
require('../vendor/three.js');
for(const k of ['boards','scene','scene2','nara','shibuya','mecanica','noche','jizo','mapa','secretos'])
  require('../fiesta-'+k+'.js');
const G=K.games,F=G.FZ_SECRETOS;
const indice=fs.readFileSync(__dirname+'/../index.html','utf8');
for(const [,path] of indice.matchAll(/<script src="(fiesta-secreto-[a-z]+\.js)"/g))require('../'+path);
const fuente=fs.readFileSync(__dirname+'/../fiesta.js','utf8');
function extraer(a,b){
  const inicio=fuente.indexOf(a),fin=fuente.indexOf(b,inicio+1);
  assert(inicio>=0&&fin>inicio);
  return fuente.slice(inicio,fin);
}
const motor=new Function('G',`
let S,result;
const hud=()=>{},placeAll=hud;
const mecA=()=>({S,hud,addF(i,n){S.pl[i].f+=n;},human:()=>false});
const useItem=()=>{result.inventario++;return 1};
const rollDice=()=>({n:result.tirada,num:{userData:{
 set(n){result.total=n},off(){result.quita++},dice:{}}}});
const diceAway=()=>{result.dados++};
${extraer('const fzPlain =','G.FZ_RESUME =')}
const dados=async(i,n0)=>{
 const p=S.pl[i];
 result={tirada:n0,total:n0,inventario:0,quita:0,dados:0};
 ${extraer('  const viaje=G.FZ_SECRETOS;','  if (S?.pl[i]===p && num && G.FZ_PASAJES')}
 result.caminar=n;
};
return {asignar:s=>S=s,guardar:k=>fzSnap(S,{ph:'t',i:k}),restaurar:fzRestore,
 lanzar:async(i,n)=>{await dados(i,n);return result;}};
`)({...G,FZ_MECA:{snap:G.FZ_MECA.snap,refresh(){}}});
function preparar(S,id){
  if(id==='nara')S.pl[0].sx.shrine=3;
  if(id==='kasuga')S.mec.lit={3:1,7:0,9:1};
  if(id==='zojoji')S.mec.hat={4:1,9:0,10:1};
  if(id==='yasaka'||id==='katsuoji'){
    F.evento(S,id,2);F.evento(S,id,2);F.evento(S,id,4);
    assert.deepEqual(S.mec.secretos.eventos,[2,4]);
  }
}
let turnos=0,reinicios=0,entradas=0,bytes=0;
async function partida(bi,semilla,recuperar){
  const id=G.FZ_BOARDS[bi].id,plazas=2+semilla%3,mod=G.FZ_SECRETOS_MAPAS[id];
  const {N,start,shrine}=G.FZ_LAYOUT[bi](),prv=N.map(()=>[]);
  N.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  const nueva=pl=>({bi,rounds:25,st:{},pl,nodes:N,startAt:start,shrineAt:shrine,prv,mec:{},
    ord:pl.map((_,i)=>(i+semilla)%pl.length),marks:{},round:1});
  let s=nueva(Array.from({length:plazas},(_,i)=>({pos:start,f:i+6,items:i===0?['dado2','dado2','dado2']:[],
    name:'J'+i,sx:{shrine:0,steps:0},hist:[]})));
  const abrir=5+semilla%21;
  for(let r=1;r<=25;r++){
    s.round=r;
    if(r===abrir&&mod)preparar(s,id);
    await F.ronda({S:s});
    if(r===abrir&&mod){
      assert.equal(s.mec.secretos.desde,r);
      assert.equal(s.mec.secretos.total,Math.min(3,26-r));entradas++;
    }
    for(let k=0;k<plazas;k++){
      motor.asignar(s);
      const i=s.ord[k];
      if(recuperar&&r>=abrir&&r<=abrir+3){
        const copia=JSON.parse(JSON.stringify(motor.guardar(k)));
        s=nueva(copia.pl);motor.asignar(s);motor.restaurar(copia);
        assert.equal(s.ord[k],i);assert.equal(s.round,r);reinicios++;
      }
      const pos=s.pl[i].pos,die=1+(semilla+r+i*3)%6;
      const dato=await motor.lanzar(i,die);
      const raices=id==='nara'&&r>=abrir&&r<abrir+3;
      assert.equal(dato.inventario,+!raices);
      assert.equal(dato.dados,+raices);assert.equal(dato.quita,+raices);
      assert.equal(s.pl[i].pos,pos);
      if(!raices)assert(dato.caminar>=die&&dato.caminar<=die+3);
      assert(s.pl[i].items.length<=3);
      if(!mod)assert.equal(s.mec.secretos,undefined);
      if(s.mec.secretos){
        bytes=Math.max(bytes,JSON.stringify(s.mec.secretos).length);
        if(s.mec.secretos.hecho[i]===r){
          const antes=JSON.stringify([s.mec,s.pl]);
          assert.equal(await F.turno({S:s},i,die,!!mod.antes),undefined);
          assert.equal(JSON.stringify([s.mec,s.pl]),antes);
        }
      }
      turnos++;
    }
  }
  return JSON.stringify([s.mec,s.pl]);
}
(async()=>{
 const n=Number(process.argv[2]||21);
 for(let bi=0;bi<G.FZ_BOARDS.length;bi++)for(let k=0;k<n;k++){
   assert.equal(await partida(bi,k,true),await partida(bi,k,false),G.FZ_BOARDS[bi].id);
 }
 assert(entradas&&bytes<2048);
 const s={pl:[{sx:{shrine:4}}],mec:{},bi:G.FZ_BOARDS.findIndex(b=>b.id==='nara'),round:4,rounds:25};
 localStorage.kFzSecretos='0';await F.ronda({S:s});assert.equal(s.mec.secretos,undefined);
 delete localStorage.kFzSecretos;s.test=1;await F.ronda({S:s});assert.equal(s.mec.secretos,undefined);
 console.log({partidas:2*n*G.FZ_BOARDS.length,turnos,reinicios,entradas,bytes});
})().catch(e=>{console.error(e);process.exitCode=1});
