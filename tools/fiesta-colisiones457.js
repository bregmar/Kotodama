// node tools/fiesta-colisiones457.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const K={games:{}};
for(const suf of ['','-juegos','-pista','-sala']){
  const ruta=require.resolve('../fiesta-arcade'+suf+'.js');
  new Function('K',fs.readFileSync(ruta,'utf8'))(K);
}
const R=K.games.FZ_ARCADE,dt=1/60;
const jugar=(id,n=2)=>R.simular(id,Array.from({length:n},()=>({kind:'human'})),274);
assert(R.lista.length>=32);
for(const f of R.lista)assert(f.claves?.length===2&&f.claves.every(Boolean),f.id);
for(const id of ['cometa','astros']){
  for(const invertido of [false,true]){
    const a=jugar(id,3),roca=id==='astros',o=roca?a.piedras[0]:a.p[2];
    o.escudo=0;
    for(const i of invertido?[1,0,0]:[0,0,1])
      a.tiros.push({dueno:a.p[i],x:o.x,y:o.y,vx:0,vy:0});
    a.avanzar(dt,[]);
    assert.deepEqual(a.p.map(p=>p.puntos),roca?[1,1,0]:[2,2,0]);
    if(roca)assert.equal(a.piedras.filter(b=>b.t===8).length,2);
    else assert(o.escudo>0);
  }
}
for(const [x,y,signo] of [[150,170,0],[150,174,1],[146,170,-1]]){
  const a=jugar('futbol');
  a.p[0].x=x;a.p[1].x=y;
  a.avanzar(dt,[{a:true},{a:true}]);
  assert.equal(Math.sign(a.balon.vx),signo);
  assert(a.p.every(p=>p.cd>0));
}
const b=jugar('eco');
b.t=.39*1.65;b.avanzar(dt,[{a:true},{}]);
b.t=.49*1.65;b.avanzar(dt,[{},{a:true}]);
assert.deepEqual(b.p.map(q=>q.puntos),[-1,3]);
const c=jugar('campanas');
for(let i=0;i<123;i++)c.avanzar(dt,[{a:true},{}]);
assert.equal(c.p[0].contador,0);
c.avanzar(dt,[]);
assert.equal(c.p[0].puntos,0);
for(let i=0;i<56;i++)c.avanzar(dt,[{a:true},{}]);
c.avanzar(dt,[]);assert.equal(c.p[0].puntos,3);
for(const id of ['tejas','tunel','merienda']){
  const a=jugar(id);
  for(let i=0;i<73;i++)a.avanzar(dt,[{a:true},{}]);
  assert.equal(a.p[0].alt,a.p[1].alt);
}
const d=jugar('sendas');
for(let i=0;i<65;i++)d.avanzar(dt,[{x:1},{}]);
assert.equal(d.p[0].puntos,0);
d.avanzar(dt,[]);d.avanzar(dt,[{x:1},{}]);
assert.notEqual(d.p[0].puntos,0);
console.log('Consignas, contactos simultáneos, dirección liberada, saltos y señales verificados.');
