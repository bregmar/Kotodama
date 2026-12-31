// node tools/fiesta-arcade467.js
// Para medir contra otra revisión sin importar sus pruebas
// node tools/fiesta-arcade467.js --muestra [ruta de la revisión]
'use strict';
const assert=require('node:assert/strict');
const ruta=require('node:path');
const muestra=process.argv[2]==='--muestra';
const directorio=muestra&&process.argv[3]?ruta.resolve(process.argv[3]):ruta.resolve(__dirname,'..');
global.K={games:{}};
for(const suf of ['','-juegos','-mina','-pista'])require(directorio+'/fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE,dt=1/60;
const pendientes='palas parejas cometa astros foco futbol pozo veta ambar tejas tunel cometas perlas velas bici merienda torre arco'.split(' ');
const anteriores='cuatro murales coronas bomba paquetes estanques estacion cesta setas faros campanas pulso fuegos espejos bancos eco sendas'.split(' ');
assert.deepEqual([...pendientes,...anteriores].sort(),R.lista.map(f=>f.id).sort());
const jugar=(id,n=2,seed=331,cpu=false)=>R.simular(id,Array.from({length:n},()=>({kind:cpu?'cpu':'human',lvl:1})),seed);
const pasos=(a,n,tecla={})=>{for(let i=0;i<n;i++)a.avanzar(dt,[tecla]);};
if(muestra){
  let jugadas=0;
  for(const f of R.lista){
    let empates=0;
    const media=Array(f.max).fill(0);
    for(let i=0;i<16;i++){
      const a=jugar(f.id,f.max,331+i*197,true);
      while(!a.fin)a.avanzar(dt,[]);
      if(R.resultado(a,a.p.map(q=>q.i)).empate)empates++;
      for(const q of a.p)media[q.i]+=q.puntos/16;
      jugadas++;
    }
    console.log(f.id,empates,media.map(v=>v.toFixed(1)).join(' '));
  }
  console.log(jugadas,'partidas');return;
}
// Una entrega en la unión de dos palas no se resuelve por índice.
for(const x of [158,160,162]){
  const a=jugar('parejas',4),b=a.pelota;
  a.p[0].pos=131.5;a.p[1].pos=188.5;
  Object.assign(b,{x,y:175,v:210,vx:0,vy:1,espera:0});pasos(a,1);
  assert.equal(Math.sign(b.vx),Math.sign(160-x));assert(b.vy<0);
  if(x===160)assert(a.p[0].golpe>0&&a.p[1].golpe>0);
}
// No consumir la recarga sin rival, ni hacer daño al reaparecer una roca.
{
  const a=jugar('cometa');pasos(a,58,{a:true});assert.equal(a.tiros.length,0);
  pasos(a,3,{a:true});assert.equal(a.tiros.length,1);
  const b=jugar('astros'),q=b.p[0],roca=b.piedras[0];
  q.escudo=0;Object.assign(roca,{x:q.x,y:q.y,vx:0,vy:0,activa:.42});
  b.tiros.push({x:q.x,y:q.y,vx:0,vy:0,dueno:q});
  pasos(b,24);assert.equal(q.puntos,0);assert.equal(b.piedras.length,4);
  pasos(b,2);assert.equal(b.piedras.length,5);
}
// El relevo de posesión, la espera y los tiros simultáneos.
{
  const a=jugar('foco');for(const q of a.p){q.x=160;q.y=94;}
  for(let i=0;i<30;i++){
    for(const q of a.p){q.x=160+101*Math.sin(.78*a.t);q.y=94+51*Math.sin(1.43*a.t);}
    pasos(a,1);
  }
  // Los dos en el centro dorado, que suma al doble.
  assert.deepEqual(a.p.map(q=>q.puntos),[2,2]);
  const b=jugar('futbol');
  b.p[0].x=151;b.p[1].x=169;
  b.avanzar(dt,[{a:true},{a:true}]);assert.equal(b.balon.vx,0);
  assert(b.balon.vy>0);Object.assign(b.balon,{x:313,y:94,vy:0});
  pasos(b,1);assert.equal(b.p[0].puntos,1);assert(b.p.every(q=>!q.cd));
}
// Las minas conservan pulsos entre casillas y nunca desbordan la cola.
for(const id of ['pozo','veta','ambar']){
  const a=jugar(id,id==='pozo'?2:4,14),q=a.p[0];
  pasos(a,6,{x:1});pasos(a,1,{y:1});pasos(a,17);
  assert.equal(q.pos,20,id+' giro entre dos casillas');
  const b=jugar(id,id==='pozo'?2:4,14);
  const antes=new Set(b.veta.joyas);pasos(b,421);
  const nuevas=[...b.veta.joyas].filter(i=>!antes.has(i));
  assert.equal(nuevas.length,4);
  for(const i of nuevas)assert(nuevas.includes(id==='veta'?i+18-2*(i%19):208-i),id+' brote por parejas');
}
// Igual aceleración en proporción a la altura en las dos y cuatro calles.
for(const id of ['cometas','perlas']){
  const a=jugar(id),b=jugar(id,4);
  pasos(a,10,{a:true});pasos(b,10,{a:true});
  assert(Math.abs(a.p[0].vy/86-b.p[0].vy/39)<1e-6);
}
// Girar pronto después de pasar una barrera. Sin bonificación para
// quien aún no ha llegado al carril del centro.
{
  const a=jugar('bici',4),q=a.p[0];
  pasos(a,7,{y:-1});assert.equal(q.via,0);
  q.total=135;
  pasos(a,1,{y:1});assert.equal(q.via,1);assert(q.ultimoCambio!==2);
  pasos(a,6,{y:1});assert.equal(q.via,1);
  pasos(a,1,{y:-1});assert.equal(q.via,0);
}
// Con la misma pulsación, dos jugadores ven los mismos platos. La carta
// cambia de una semilla a otra. El jugador quieto recibe dos cruces por tanda.
{
  const patrones=new Set();
  for(const seed of [88,331,729,990]){
    const a=jugar('merienda',4,seed),serie=[];
    let ultimo=0;
    while(!a.fin){
      pasos(a,1);
      const q=a.p[0];
      if(q.ultimo===ultimo)continue;
      assert(a.p.every(p=>p.puntos===q.puntos));
      serie.push(q.ultimoCambio);ultimo=q.ultimo;
    }
    for(let i=0;i+6<=serie.length;i+=6)assert.equal(serie.slice(i,i+6).filter(v=>v<0).length,2);
    assert(serie.every((v,i)=>v>0||serie[i-1]!==v));patrones.add(serie.join());
  }
  assert(patrones.size>1);
}
// El segundo toque no atraviesa una recarga ni adelanta el marcador.
for(const id of ['arco','torre']){
  const a=jugar(id);pasos(a,1,{a:true});
  const q=a.p[0],n=q.puntos;
  pasos(a,4);pasos(a,1,{a:true});assert.equal(q.puntos,n);
  if(id==='torre')assert.equal(q.plantas,1);
  else assert(Math.abs(q.accion.objetivo)<=31);
}
// Comparar una partida de mandos programados contra los mismos controles
// con ahorro de movimiento. Cada jugador recibe tanto toques como esperas.
let total=0;
for(const f of R.lista){
  const a=jugar(f.id,f.max),b=jugar(f.id,f.max);
  b.reducido=true;
  for(let j=0;!a.fin;j++){
    assert(j<=f.segs*60+600);
    const entradas=a.p.map(q=>({
      x:Math.sign(Math.sin(j*.073+q.i)),y:Math.sign(Math.cos(j*.056-q.i)),a:(j+q.i*17)%51<24
    }));
    a.avanzar(dt,entradas);b.avanzar(dt,entradas);
  }
  const indices=a.p.map(q=>q.i);
  assert.deepEqual(R.resultado(a,indices),R.resultado(b,indices),f.id);
  assert.equal(a.azar(),b.azar(),f.id);
  total+=2;
}
console.log(total,'partidas con mandos simulados y movimiento reducido, 35 cartuchos, 18 pendientes y 17 ya revisados.');
