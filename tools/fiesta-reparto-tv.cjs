const assert=require('node:assert/strict'),path=require('node:path');
global.window=global;global.localStorage={};global.K={games:{}};global.document={addEventListener(){}};
require(path.resolve(process.argv[2],'fiesta-equipos.js'));
const {FZ_EQ:E,FZ_TEAM:T}=K.games;
const azar=Math.random;
for(const [mode,n] of [['2v2',5],['3v1',11],['2v1',7]])
 for(let i=0;i<n;i++)T[mode+i]={sz:[mode],run(){}};
let semilla=301;
Math.random=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/2**32);
for(const num of [3,4])for(const largo of [5,10,15,20,25]){
  let libres=0,parejas=0;
  for(let intento=0;intento<1000;intento++){
    const pl=Array.from({length:num},()=>({pos:0}));
    let s={pl},anterior=false,total=0;
    for(let round=1;round<=largo;round++){
      s.round=round;
      const t=E.plan(s);
      assert(!(t&&anterior));anterior=!!t;
      if(!t)total++;else if(t.mode==='2v2')parejas++;
      if(round%3===0)assert.equal(total,round*2/3);
      if(round%4===1)s={pl,round,...E.rotacion({...JSON.parse(JSON.stringify(E.rotacion(s))),pl,round})};
    }
    assert(total>largo/2);libres+=total;
  }
  console.log(num,largo,libres/(10*largo),parejas/(10*largo));
}
Math.random=azar;
