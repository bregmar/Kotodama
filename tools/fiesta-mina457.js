// node tools/fiesta-mina457.js
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
require('../fiesta-arcade.js');require('../fiesta-arcade-mina.js');
const R=K.games.FZ_ARCADE;
function prueba(id){
  const n=id==='pozo'?2:4;
  const a=R.simular(id,Array.from({length:n},()=>({kind:'human'})),14);
  const {sacos,celdas,guardias}=a.veta;
  for(const g of guardias)g.cd=99;
  const tick=(n,tecla={})=>{for(let j=0;j<n;j++)a.avanzar(1/60,[tecla]);};
  const ficha=sacos[0],inicio=ficha.i;
  assert(celdas[inicio+19]);
  tick(12,{x:1});tick(24,{y:1});tick(12,{x:1});
  assert.equal(celdas[inicio+19],0);
  tick(21);assert(ficha.alerta>0&&!ficha.caida);
  tick(12,{x:-1});tick(54);assert(ficha.abierto&&ficha.i===inicio+19);
  tick(12,{x:1});assert.equal(a.p[0].puntos,4);assert(!sacos.includes(ficha));
  assert.equal(a.p[1].puntos,id==='veta'?4:0);
  tick(30);assert.equal(a.p[0].puntos,4);
  tick(12,{x:1});tick(12,{y:1});assert.equal(a.p[0].puntos,5);
  Object.assign(guardias[0],{cd:0,pos:a.p[0].pos,meta:a.p[0].pos,x:a.p[0].x,y:a.p[0].y});
  tick(2);assert(a.p[0].cd>0);
  const pos=a.p[0].pos;tick(20,{y:1});assert.equal(a.p[0].pos,pos);
  tick(42);assert(!a.p[0].cd);
}
for(const id of ['pozo','veta','ambar'])prueba(id);
console.log('Tres minas · aviso, caída, moneda, cristal, aturdimiento y premio único por equipo.');
