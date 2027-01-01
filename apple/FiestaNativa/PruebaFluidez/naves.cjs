// Con los mismos jugadores y semilla, dibujar no puede consumir azar ni tocar
// la simulación. También comprobamos que un giro no cree otro lienzo.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
global.K={games:{}};global.window=global;
let lienzos=0, profundidad=0, cuadros=0;
const finitos=(...args)=>{for(const x of args)assert(Number.isFinite(x));};
const ctx={
  save(){profundidad++},restore(){assert(profundidad-->0)},
  rotate:finitos,translate:finitos,scale:finitos,fillRect:finitos,
  drawImage(img,...v){assert(img.width<=52&&img.height<=52);finitos(...v)},
  strokeText(){},fillText(){},createLinearGradient(){return {addColorStop(){}}}
};
global.document={createElement(tipo){
  assert.equal(tipo,'canvas');lienzos++;return {getContext:()=>ctx};
}};
for(const f of ['fiesta-arcade','fiesta-arcade-juegos','fiesta-arcade-paisajes'])
  require(path.resolve(process.argv[2],f+'.js'));
const R=K.games.FZ_ARCADE;
const g=R.pincel(ctx,2);
const estado=a=>[a.p.map(q=>[q.x,q.y,q.ang,q.puntos,q.escudo,q.triple]),a.tiros.map(b=>[b.x,b.y,b.dueno.i]),a.piedras];
for(const id of ['cometa','astros'])for(const n of [2,3,4])for(const reducido of [false,true]){
  const crear=()=>R.simular(id,Array.from({length:n},()=>({kind:'cpu'})),id==='cometa'?51:29);
  const a=crear(),b=crear();
  a.reducido=b.reducido=reducido;
  R.paisaje(R.pincel(ctx),a);
  let f=0;
  while(!a.fin&&f<1700){
    a.avanzar(1/60,[]);b.avanzar(1/60,[]);
    a.dibujar(g);cuadros++;f++;
    assert.equal(profundidad,0);
    if(f%30===0)assert.deepEqual(estado(a),estado(b));
  }
  assert(a.fin&&b.fin);assert.deepEqual(estado(a),estado(b));
}
assert.equal(lienzos,8+3+1,'ocho cascos, tres tamaños de mineral y una estrella');
console.log('Naves tvOS · 12 partidas,',cuadros,'cuadros,',lienzos,'sellos reutilizados');
