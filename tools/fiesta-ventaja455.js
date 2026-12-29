const assert=require('node:assert/strict');
global.window=global;global.K={games:{}};
require('../fiesta-boards.js');
const E=K.games.FZ_ECONOMIA;
let casos=0;
for(let bi=0;bi<K.games.FZ_BOARDS.length;bi++)for(const rounds of [10,15,20,25]){
 for(const dif of [0,1,2,3])for(const mini1 of [0,1,3])for(let f=0;f<=100;f++){
   const p={lan:1,f,items:[],sx:{mini1}},q={lan:1+dif},s={round:rounds-1,rounds,pl:[p,q],bi,fin5:{cheap:true}};
   const pase=E.dados(s,p).find(o=>o.pase);
   assert.equal(!!pase,rounds>=15&&dif>=2&&mini1>0&&f>=E.precio(s)+4);
   if(pase){
     assert(pase.ultima&&pase.quedan>=pase.guardar);
     for(const dato of [{paseUsado:true},{enlaceUsado:true},{items:['sello']}]){
       assert(!E.dados(s,{...p,...dato}).some(o=>o.pase));
     }
   }
   casos++;
 }
}
console.log(casos,'saldos y diferencias de sellos, un único pase con reserva.');
