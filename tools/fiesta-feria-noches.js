const assert=require('node:assert/strict');
const G={FZK:{ovl:()=>({remove(){}})},FZ_NOCHE:{ver(){},ficha:()=>[0,0,0,'Hoja'],abrir(){},cortejo(){}}};
new Function('K','localStorage',require('node:fs').readFileSync('fiesta-feria.js','utf8'))({games:G},{});
const {agenda,noches,ronda,premio,usar}=G.FZ_FERIA;
(async()=>{
let fiestas=0;
for(let n=2;n<=4;n++)for(let semilla=0;semilla<6;semilla++)for(let total=8;total<=25;total++){
  const dias=agenda(total,semilla);
  noches(total,dias);
  assert.deepEqual([...new Set(Object.values(dias))].sort(),['desfile','faroles','guardian']); // sin deseo ni bazar
  const S={bi:0,st:{},rounds:total,mec:{feria:{agenda:dias}},
    nodes:[{k:'jct'},{k:'red'},{k:'blue'}],pl:Array.from({length:n},(_,i)=>({f:10,lan:+!i,pos:1}))};
  G._fz=()=>S;
  const A={S,esc:x=>x,sfx:{},addF:(i,x)=>S.pl[i].f+=x,act(){},hud(){},banner(){},sleep(){},human:()=>false};
  for(S.round=1;S.round<=total;S.round++){
    const a=S.pl.map(p=>p.f),k=dias[S.round];
    await ronda(A);
    const despues=JSON.stringify(S);await ronda(A);assert.equal(JSON.stringify(S),despues);
    if(k==='guardian'){
      assert(S.mec.feria.victoria);
      assert.equal(S.pl[0].f-a[0],1);assert.equal(S.pl[1].f-a[1],2);
    }
    if(k==='desfile'){
      assert(premio(S,S.pl[0],'red'));assert(!premio(S,S.pl[0],'blue'));
      assert(!premio({...S,round:S.round+2},S.pl[0],'red'));
    }
    S.mec=JSON.parse(JSON.stringify(S.mec));
  }
  assert.equal(S.mec.feria.firmas,undefined);
  assert.equal(S.mec.feria.faroles.length,n);
  assert(S.pl.every(p=>p.f>=8&&p.f<=17));
  fiestas++;
}
// Dos opciones visibles, con un rojo tras un peaje, una marea y un
// semáforo que deberían quedar fuera del desfile.
new Function('K',require('node:fs').readFileSync('fiesta-mapa.js','utf8'))({games:G});
G.FZ_SEMAFORO={rojo:(s,i)=>i===4};
const S={round:4,rounds:10,st:{},bi:7,mec:{feria:{agenda:{4:'desfile'}}},
  pl:[{f:10,pos:0,lan:0},{f:8,pos:0,lan:1}],nodes:[
    {nx:[1,2,3,4,5,6],k:'start'},{nx:[0],k:'blue'},{nx:[0],k:'red',cost:2},
    {nx:[0],k:'red',tide:true},{nx:[0],k:'blue'},{nx:[0],k:'blue',cost:12},{nx:[3],k:'red',cost:3}]};
G._fz=()=>S;
await ronda({S,esc:x=>x,sfx:{},human:()=>true,banner(){},hud(){},ask(){assert.fail('El desfile elige solo');}});
assert.deepEqual(S.mec.feria.luces.slice().sort(),[1,2,6]);
assert.equal(S.pl[0].f,10);
const p={feria:{r:4,k:3}};
assert.equal(usar({round:4},p,'dado',6).extra,1);
assert(!usar({round:4},p,'dado',6));
console.log(fiestas,'agendas con tres eventos. Reanudación, poder regional, premios y límites correctos.');
})().catch(e=>{console.error(e);process.exitCode=1;});
