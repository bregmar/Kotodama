const assert=require('node:assert/strict');
const G={FZK:{ovl:()=>({remove(){}})}};
new Function('K','localStorage',require('node:fs').readFileSync('fiesta-feria.js','utf8'))({games:G},{});
const {agenda,asalto,ronda,usar}=G.FZ_FERIA;
(async()=>{
for(let n=2;n<=4;n++){
  for(let v=0;v<6;v++)for(let total=3;total<=25;total++) {
    const dias=agenda(total,v);
    assert.ok(Object.keys(dias).every(j=>+j>1&&+j<total));
    assert.equal(Object.keys(dias).length,new Set(Object.values(dias)).size);
    if(total>=8)assert.deepEqual(Object.values(dias).sort(),['deseo','guardian','puesto']);
  }
  const S={st:{},pl:Array.from({length:n},()=>({f:9,name:'CPU'})),mec:{feria:{agenda:agenda(12,1)}},rounds:12};
  G._fz=()=>S;
  const A={S,addF:(i,v)=>S.pl[i].f+=v,esc:x=>x,human:()=>false,act(){},hud(){},sleep(){},sfx:{}};
  for(S.round=1;S.round<=12;S.round++){
    await ronda(A);
    const antes=JSON.stringify(S);await ronda(A);
    assert.equal(JSON.stringify(S),antes);
    S.mec=JSON.parse(JSON.stringify(S.mec));
  }
  assert.ok(S.mec.feria.victoria);
  assert.equal(S.mec.feria.cintas.length,n);
  assert.equal(asalto(5,[0,0,0,0],true),3);
  assert.equal(asalto(5,[0,1,0,0],true),2);
}
const s={round:4},p={feria:{r:4,k:2},deseoFeria:true};
assert.ok(usar(s,p,'red'));assert.ok(usar(s,p,'red'));assert.ok(!usar(s,p,'red'));
p.feria={r:3,k:1};assert.ok(!usar(s,p,'dado',2));
p.feria.r=4;assert.ok(!usar(s,p,'dado',4));assert.equal(usar(s,p,'dado',3).extra,2);
console.log('414 agendas, dos a cuatro plazas, escudo, caducidad, guardado y premios sin duplicar.');
})().catch(e=>{console.error(e);process.exitCode=1});
