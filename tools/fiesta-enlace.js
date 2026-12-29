const assert=require('node:assert/strict');
global.window=global;global.K={games:{}};
require('../fiesta-boards.js');
const G=K.games,E=G.FZ_ECONOMIA;
const s={bi:0,rounds:25,round:22,pl:[]};
for(const id of ['nara','shibuya','kinkakuji']){
  G.FZ_BOARDS[0]={id};
  for(let f=0;f<101;f++){
    const p={lan:0,items:[],f,sx:{mini1:1}};
    const a=E.dados(s,p);
    const objetivo=E.precio(s);
    for(const o of a){
      assert(o.enlace&&o.quedan>=objetivo&&o.quedan+o.coste===f);
      assert.equal(o.coste,G.FZ_ITEMS['dado'+o.nd].cost);
    }
    assert.equal(a.length>0,id!=='kinkakuji'&&f>=Math.max(37,objetivo+8));
    for(const cambio of [{enlaceUsado:true},{sx:{}},{items:['dado2']},{out:true}]){
      assert.deepEqual(E.dados(s,{...p,...cambio}),[]);
    }
  }
}
console.log('303 saldos y 1212 exclusiones. Ningún gasto toca la reserva del objetivo.');
