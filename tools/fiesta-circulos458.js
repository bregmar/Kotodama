// node tools/fiesta-circulos458.js
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const K={games:{}};
for(const id of ['','-pista','-juegos','-mina','-sala']){
  new Function('K',fs.readFileSync('fiesta-arcade'+id+'.js','utf8'))(K);
}
const R=K.games.FZ_ARCADE;
const src=fs.readFileSync('fiesta-arcade-sala.js','utf8');
const gesto=new Function('W','H',src.slice(src.indexOf('function enGuardia'),src.indexOf('function retratos'))+'return gesto')(R.W,R.H);
let n=0,total=0;
const estados=new Set();
for(const f of R.lista)for(let k=f.min;k<=f.max;k++){
  const pl=Array.from({length:k},()=>({kind:'cpu'})),c=pl.map(()=>({}));
  const a=R.simular(f.id,pl,456),b=R.simular(f.id,pl,456);
  for(const q of a.p)assert.equal(gesto(c[q.i],a,q,'cuenta'),'idle');
  while(!a.fin&&a.t<f.segs+2){
    a.avanzar(1/60,[]);b.avanzar(1/60,[]);
    for(const q of a.p){
      const ctx=c[q.i],v=gesto(ctx,a,q,'juego');
      estados.add(v);total++;
      assert.equal(gesto(ctx,a,q,'juego'),v,'el reloj parado conserva la expresión');
    }
  }
  assert(a.fin);assert.deepEqual(a.p,b.p,f.id);
  for(const q of a.p)assert.equal(gesto(c[q.i],a,q,'resultado','alivio'),'alivio');
  n++;
}
assert.equal(estados.size,5);
const p=R.simular('parejas',[{},{},{},{}]),t=p.p.map(()=>({}));
function ver(){return p.p.map(q=>gesto(t[q.i],p,q,'juego'));}
Object.assign(p.pelota,{x:190,y:159,v:108,vx:0,vy:1,espera:0});
assert.deepEqual(ver(),['idle','atento','idle','idle']);
p.p[1].golpe=.14;p.pelota.vy=-1;
assert.deepEqual(ver(),['idle','alivio','idle','idle']);
p.t+=.35;p.p[1].golpe=0;
assert.equal(ver()[1],'alivio');
p.pelota.vy=1;assert.equal(ver()[1],'atento');
p.pelota.vy=-1;p.t+=.2;
assert.deepEqual(ver(),['idle','idle','idle','idle']);
p.p[1].puntos--;
assert.equal(ver()[1],'perder');
console.log(R.lista.length+' juegos, '+n+' combinaciones, '+total+' lecturas. Cinco expresiones, sin alterar la simulación.');

// En una parada rápida la pelota puede volver antes de que se disipe el
// alivio. En las palas prima el borde de llegada, incluso con reloj parado.
for(const [id,plazas,i,x,y,vx,vy] of [
  ['palas',2,0,15,160,-.6,.8],   // Banda izquierda antes de la defensa.
  ['parejas',4,1,305,160,.6,.8], // Banda derecha. Solo J2 debe reaccionar.
  ['cuatro',4,2,29,94,-1,0]      // Defensa vertical de J3.
]){
  const a=R.simular(id,Array.from({length:plazas},()=>({}))),q=a.p[i],c={};
  const v=()=>gesto(c,a,q,'juego');
  gesto(c,a,q,'cuenta');
  Object.assign(a.pelota,{x,y,vx,vy,v:116,espera:0});
  assert.equal(v(),'atento',id);
  q.golpe=.14;a.pelota.vx=-vx;a.pelota.vy=-vy;
  assert.equal(v(),'alivio',id);
  a.t+=.24;q.golpe=0;
  a.pelota.vx=vx;a.pelota.vy=vy;
  assert.equal(v(),'atento',id);
  a.t+=.3;a.pelota.vx=-vx;a.pelota.vy=-vy;
  assert.equal(v(),'idle',id);
}
// Fuera de las palas las llamadas breves sí se mantienen el tiempo
// suficiente para poder leerlas en el círculo del marcador.
for(const id of ['foco','bici','campanas']){
  const a=R.simular(id,[{},{}]),c={},q=a.p[0];
  gesto(c,a,q,'cuenta');q.atento=true;
  assert.equal(gesto(c,a,q,'juego'),'atento',id);
  q.atento=false;a.t+=.10;
  assert.equal(gesto(c,a,q,'juego'),'atento',id);
  a.t+=.20;assert.equal(gesto(c,a,q,'juego'),'idle',id);
}
console.log('Retorno rápido de pelota en las tres defensas y lectura sostenida en patio, pista y feria.');
