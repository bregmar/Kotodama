// node tools/fiesta-arcade-invitados.js
const assert=require('node:assert/strict');
global.K={games:{}};global.window={};global.document={hidden:false};
let ahora=0;
global.performance={now:()=>ahora};
for(const n of ['arcade','arcade-juegos','arcade-mina','arcade-pista','arcade-sala','arcade-red'])require('../fiesta-'+n+'.js');
const {FZ_ARCADE_RED,FZ_ARCADE}=K.games;
assert.ok(FZ_ARCADE.lista.length>=32);
for(const f of FZ_ARCADE.lista){
  const n=f.max,grupo=Array.from({length:n},(_,i)=>({dev:i?'d'+i:null,kind:'human',name:'J'+i,c:{pj:'neko'}}));
  const indices=grupo.map((_,i)=>n-1-i);
  const ses=FZ_ARCADE_RED.central({grupo,indices,id:f.id,modo:()=>'juego'});
  const {sesion,jugador}=ses.vista('d1');
  assert.equal(jugador,2);
  const leer=i=>{const d={x:0,y:0,a:false};ses.leer(i,d);return d;};
  const nada=leer(0);
  ses.recibir('extra',{sesion,x:1,i:1});assert.deepEqual(leer(1),nada);
  ses.recibir('d1',{sesion,x:.7,y:-8,a:true,i:0});
  assert.deepEqual(leer(0),nada);assert.deepEqual(leer(1),{x:.7,y:-1,a:true});
  ses.recibir('d1',{sesion,x:NaN,toque:true});ses.recibir('d1',{sesion});
  assert.equal(leer(1).a,true);assert.deepEqual(leer(1),nada);
  ses.recibir('d1',{sesion,x:1});ahora+=580;assert.deepEqual(leer(1),nada);
  ses.recibir('d1',{sesion,x:1});ses.soltar('d1');assert.deepEqual(leer(1),nada);
  ses.limpiar();ses.recibir('d1',{sesion,x:1});assert.deepEqual(leer(1),nada);
}
console.log(FZ_ARCADE.lista.length,'juegos · plazas reordenadas, pulsos cortos, desconexión, caducidad y paquetes antiguos');
