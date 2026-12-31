const assert=require('node:assert/strict');
global.K={games:{}};global.window=global;
require('../App/motor/retos.js');
const R=K.games.FZ_RETOS;
for(const id of ['katsuoji','taller','nara','yasaka','zojoji','kasuga','sensoji','chureito','kinkakuji']){
  for(let r=0;r<3;r++)for(const hz of [24,30,60]){
    const t=Array.from({length:hz*2},(_,k)=>R.puntos(R.reto(id,k/(hz*2),r)));
    assert(t.some(v=>v===3));assert(t.some(v=>v===0));
  }
  for(let n=2;n<=4;n++)for(let total=1;total<=3;total++){
    let S={mec:{},round:0,pl:Array(n).fill({})},res;
    for(let r=1;r<=total;r++){
      S.round=r+40;
      for(let i=n-1;i>=0;i--){
        res=R.anotar(S,i,id,i===n-1?1:2,total);
        assert.equal(res.acaba,r===total&&!i);
        assert(!R.anotar(S,i,id,3,total));
        S=JSON.parse(JSON.stringify(S));
      }
    }
    assert.equal(res.max,total*2);
    assert.equal(res.mejores.length,n-1);
    S.round++;assert(!R.anotar(S,0,id,3,total));
  }
}
console.log('Retos · 81 torneos con reanudaciones, órdenes inversos, empates y dobles pulsaciones. Centro alcanzable a 24, 30 y 60 Hz.');
