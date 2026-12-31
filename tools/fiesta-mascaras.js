// Contratos del festival de las máscaras. Ejecutar con node tools/fiesta-mascaras.js.
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
require('../fiesta-eq-oni.js');
const A=K.games.FZ_MASCARAS;
let semilla=21;
const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
function montar(modo,n=4,lvl=-1){
  const pl=Array.from({length:n},()=>({kind:lvl<0?'human':'cpu',lvl}));
  return A.iniciar(modo,pl,[pl.slice(1).map((_,i)=>i+1),[0]],azar);
}
function cuadros(s,n){for(let j=0;j<n&&!s.fin;j++)A.avanzar(s);}
const g=montar('guino');
for(let i=0;i<4;i++){
  cuadros(g,25);
  A.accion(g,(i+1)%4,true);assert(!g.ver);
  A.accion(g,i,true);assert(g.ver);
  A.accion(g,i,false);assert(!g.ver);
  cuadros(g,35);
}
cuadros(g,129);assert.equal(g.fase,'jugar');
A.orientar(g,0,0,-1);A.accion(g,0,true);
assert.equal(g.victima,1);assert(!g.ps[1].fuera);
A.orientar(g,2,-1,0);A.accion(g,2,true);
cuadros(g,310);assert.equal(g.win,0);assert.equal(g.acusador,2);
const e=montar('esquinas');
cuadros(e,144);
for(const p of e.ps){
  A.orientar(e,p.i,1,0);A.accion(e,p.i,true);A.orientar(e,p.i,-1,0);
  assert.equal(p.eleccion,2);
}
cuadros(e,96);assert.equal(e.puntos,3);
const t=montar('temari');cuadros(t,144);
A.accion(t,0,true);A.accion(t,0,false);A.accion(t,0,true);
assert.equal(t.bolas.length,1);
cuadros(t,36);A.accion(t,2,true);cuadros(t,42);
assert.equal(t.puntos,0,'un salto evita el golpe');
const r=montar('estatuas');cuadros(r,150);
A.accion(r,1,true);cuadros(r,120);A.accion(r,0,true);
assert(r.senal>0&&!r.mirada);cuadros(r,30);
assert(r.ps[1].aturdido>0);
let total=0;
for(const modo of A.modos)for(const n of [3,4]){
  const pausa=montar(modo,n);cuadros(pausa,5200);assert(pausa.fin&&!pausa.ver);
  const tasas=[];
  for(const lvl of [0,1,2]){
    let gana=0;
    for(let i=0;i<300;i++){
      const s=montar(modo,n,lvl);cuadros(s,4000);
      assert(s.fin);assert.equal(A.resultado(s).sc[s.win],1);gana+=s.win;total++;
    }
    assert(gana>0&&gana<300);tasas.push(Math.round(gana/3));
  }
  console.log(modo,n,'jugadores, % de victorias del oni por nivel',tasas);
}
console.log(total,'partidas con CPU y pruebas de entradas, turnos, salto y secreto.');
