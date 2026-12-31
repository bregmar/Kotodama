// node tools/fiesta-arcade458.js
// Ejecuta la misma partida dibujando en intervalos irregulares, repitiendo
// fotogramas y sin dibujar. El lienzo jamás decide la física ni el ganador.
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
for(const suf of ['','-juegos','-mina','-pista','-paisajes','-sala'])require('../fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE,dt=1/60;
function trazar(){
  let niveles=0,trazos=0;
  const medir=(x,y,w,h)=>{
    assert(Number.isFinite(x+y+w+h),'Trazo no finito');
    trazos++;
  };
  const texto=(s,x,y,max)=>{
    assert(Number.isFinite(x+y+max),'Texto sin posición');
    assert(!String(s).includes('undefined'));
  };
  const g=R.pincel({fillRect:medir,save(){niveles++;},restore(){assert(--niveles>=0);},
    beginPath(){},translate(){},rect:medir,clip(){},strokeText:texto,fillText:texto,
    createLinearGradient(){return {addColorStop(){}};}});
  return {g,revision(){assert.equal(niveles,0);assert(trazos>0);trazos=0;}};
}
const jugadores=(n,kind='human')=>Array.from({length:n},(_,i)=>({kind,lvl:i%3}));
const {g,revision}=trazar();
let pruebas=0;
for(const f of R.lista)for(let n=f.min;n<=f.max;n++){
  const sim=()=>R.simular(f.id,jugadores(n,'cpu'),458+n);
  const a=sim(),b=sim(),c=sim();c.reducido=true;
  R.fondo(g,f.clima);R.paisaje(g,a);revision();
  const vistas=[a,c];
  const resumen=x=>x.p.map(q=>[q.x,q.y,q.puntos,q.cd,q.s,q.ultimo,q.pos,q.escudo]);
  for(let i=0;i<=60*f.segs+600;i++){
    if(i%43===0){
      for(const x of vistas){x.dibujar(g);revision();}
      if(i%129===0){a.dibujar(g);revision();}
    }
    for(const x of [a,b,c])x.avanzar(dt,[]);
    if(i%92===0){
      assert.deepEqual(resumen(a),resumen(b),f.id+' con dibujo');
      assert.deepEqual(resumen(c),resumen(b),f.id+' reducido');
    }
  }
  assert(a.fin&&b.fin&&c.fin,f.id);
  const plazas=a.p.map(q=>q.i);
  for(const x of vistas){
    assert.deepEqual(R.resultado(x,plazas),R.resultado(b,plazas),f.id+' resultado');
    x.dibujar(g);revision();
  }
  const siguiente=b.azar();assert.equal(a.azar(),siguiente,f.id+' semilla');assert.equal(c.azar(),siguiente);
  pruebas++;
}
assert.equal(new Set(R.lista.map(f=>f.id)).size,35);
// Los momentos se dan en tandas: cada una dura un poco menos que la anterior.
function juego(id){
  const a=R.simular(id,jugadores(2),239);
  const avanzar=(t,entrada)=>{const k=Math.floor(t),i=a.tandas;a.t=i[k]+(t-k)*(i[k+1]-i[k])-dt;a.avanzar(dt,[entrada]);};
  return {a,avanzar,q:a.p[0]};
}
// La señal de dirección requiere volver al centro. Entrada por palanca y cruceta.
for(const id of ['fuegos','espejos','sendas']){
  const {q,avanzar}=juego(id);
  avanzar(.1,{x:1});avanzar(.6,{x:1});assert.equal(q.puntos,0,id+' no anticipar');
  avanzar(.63,{});avanzar(.66,{x:-1});assert(q.puntos!==0,id+' cambio');
  const puntos=q.puntos;
  avanzar(.88,{x:1});assert.equal(q.puntos,puntos,id+' sólo una respuesta');
  avanzar(1.01,{x:1});avanzar(1.72,{x:1});assert.equal(q.puntos,puntos,id+' no repetir');
}
// Si pulsaste tarde en una tanda, el siguiente intento empieza limpio.
for(const id of ['faros','pulso','eco','setas']){
  const {q,avanzar}=juego(id);
  avanzar(.97,{a:true});assert(q.ya);avanzar(1.005,{});
  assert.equal(q.s,1);assert(!q.ya);assert.equal(q.cd,0);
}
for(const [vel,puntos] of [[84,1],[86,2],[105,2],[108,3],[129,3],[135,-1]]){
  const {a,q}=juego('velas');q.total=135.9;q.vel=vel+91*dt;
  a.avanzar(dt,[]);assert.equal(q.puntos,puntos,'Velas '+vel);
}
console.log(R.lista.length+' juegos, '+pruebas+' combinaciones de plazas, tres pasadas por combinación. Trayectorias, semilla, marcadores, dirección y cambio de tanda correctos.');
