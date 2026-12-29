// node tools/fiesta-zonas465.js · recorre todas las rutas, serializa y vuelve a entrar.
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
function preparar(S,id){
  if(id==='nara')S.pl[0].sx.shrine=3;
  if(id==='kasuga')S.mec.lit={3:1,7:0,9:1};
  if(id==='zojoji')S.mec.hat={4:1,9:0,10:1};
  if(id==='yasaka'||id==='katsuoji'){
    F.evento(S,id,2);F.evento(S,id,2);F.evento(S,id,4);
    assert.deepEqual(S.mec.secretos.eventos,[2,4]);
  }
}
require('../fiesta-zonas.js');
const Z=G.FZ_ZONAS;
G.FZ_ITEMS={dado2:{n:'Dado doble'}};
const ids=['nara','yasaka','katsuoji','kasuga','zojoji'];
G.FZ_BOSQUES=Object.fromEntries(ids.map(k=>[k,()=>{}]));
let partidas=0,turnos=0;
async function partida(id,m,n,semilla){
  const bi=G.FZ_BOARDS.findIndex(t=>t.id===id);
  assert.ok(bi>=0);
  const S={bi,rounds:25,round:m,mec:{},st:{newScene(){}},pl:Array.from({length:n},(_,i)=>({
    sx:{shrine:0},pos:i,f:0,items:i===0?['a','b','c']:[],obj:{}
  }))};
  preparar(S,id);
  await F.ronda({S});
  const total=Math.min(3,26-m);
  assert.equal(Z.activo(S),total>=2);
  if(total<2)return;
  for(let r=0;r<total;r++){
    S.round=m+r;
    for(let i=n-1;i>=0;i--){
      S.mec=G.FZ_MECA.snap(S);
      const A={S,human:()=>true,addF:(j,k)=>{S.pl[j].f+=k;},hud(){},banner(){},
        rollDice:()=>({n:1+((semilla+r*i)%6)}),ask:(msg,btns)=>{
          assert.equal(btns.length,2);assert.ok(btns.every(b=>!b.includes('undefined')));
          return ((semilla>>r)+i)%2;
        }};
      const anterior=S.mec.secretos.zona.pos[i];
      await Z.turno(A,i);
      const pos=S.mec.secretos.zona.pos[i];
      assert.ok(pos>anterior&&pos<=12);
      assert.equal(pos===12,r===total-1);
      assert.equal(S.pl[i].pos,i);
      assert.ok(S.pl[i].items.length<=3&&S.pl[i].f>=0&&S.pl[i].f<=14);
      const antes=JSON.stringify(S);await Z.turno(A,i);assert.equal(JSON.stringify(S),antes);
      turnos++;
    }
  }
  S.round++;assert.equal(Z.activo(S),false);
  partidas++;
}
(async()=>{
  for(const id of ids)for(const m of [5,23,24,25])for(const n of [2,3,4])for(let x=0;x<24;x++)await partida(id,m,n,x);
  console.log({partidas,turnos});
})().catch(e=>{console.error(e);process.exitCode=1;});
