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
