const path=require('node:path'),assert=require('node:assert/strict');
global.window=global;global.K={games:{FZ_MINI:{}}};
require(path.resolve(process.argv[2],'kabuki-juegos.js'));
const crear=K.games.FZ_TEATRO_JUGAR;
const f=(a,n)=>{for(let i=0;i<n&&!a.fin;i++)a.tick(1/60)};
for(let modo=0;modo<3;modo++)for(let n=2;n<=4;n++)for(let run=0;run<45;run++){
  let seed=run+1;
  const a=crear(modo,n,i=>run%2?2:0,()=>((seed=16807*seed%2147483647)/2147483647));
  f(a,2000);assert(a.fin);
  for(const p of a.actores){
    assert(Number.isFinite(p.pts)&&p.pts>=0);
    if(!modo){assert.equal(p.trazo.length,3);assert(p.pts<=300);if(run%2===0)assert.equal(p.pts,0)}
    if(modo===1)assert(p.pts<=8);
  }
}
const b=crear(0,2,()=>0,()=>0);
b.pulsar(0);b.pulsar(0);assert.equal(b.actores[0].pts,100);
const c=crear(1,2,()=>0,()=>0);
c.mover(0,-1,0);f(c,190);assert.equal(c.actores[0].pts,1);assert(c.actores[1].fuera);
const d=crear(2,2,()=>0);
d.actores[0].x=1;d.actores[1].x=-1;
d.pulsar(0);d.pulsar(1);f(d,25);assert.equal(d.actores[0].vx,0);assert.equal(d.actores[1].vx,0);
console.log('Teatro · 405 partidas, de dos a cuatro mandos, abandono, señal, pintura y bloqueo mutuo.');
