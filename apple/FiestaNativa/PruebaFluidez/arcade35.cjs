// El telón y los sellos no deben cambiar los controles ni el resultado.
'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
global.K={games:{}};global.window=global;
let abiertos=0,lienzos=0,partidas=0,cuadros=0,ordenes=0;
const trazo=(...v)=>{ordenes++;for(const x of v)assert(Number.isFinite(x),'Coordenada no válida '+v);};
const ctx={save(){abiertos++},restore(){assert(abiertos>0);abiertos--},beginPath(){},clip(){},rect:trazo,
  rotate:trazo,scale:trazo,translate:trazo,fillRect:trazo,clearRect:trazo,drawImage(pic,...v){trazo(...v)},
  fillText(){},strokeText(){},createLinearGradient(){return {addColorStop(){}}}};
global.document={createElement(tipo){assert.equal(tipo,'canvas');lienzos++;return {getContext(){return ctx}}}};
for(const f of ['arcade','arcade-juegos','arcade-pista','arcade-mina','arcade-paisajes'])require(path.resolve(process.argv[2],'fiesta-'+f+'.js'));
const R=K.games.FZ_ARCADE;
assert.equal(new Set(R.lista.map(f=>f.id)).size,36);
const g=R.pincel(ctx,2),d=R.pincel(ctx);
for(const f of R.lista)for(let n=f.min;n<=f.max;n++){
  const jugadores=Array.from({length:n},()=>({kind:'cpu'}));
  const a=R.simular(f.id,jugadores,341+n),b=R.simular(f.id,jugadores,341+n);
  a.reducido=b.reducido=n===3;
  a.telon={};R.paisaje(d,a);let i=0;
  while(!a.fin&&i<=60*(f.segs+2)){
    a.avanzar(1/60,[]);b.avanzar(1/60,[]);
    if(i++%12===0){a.dibujar(g);cuadros++;assert.equal(abiertos,0,f.id);}
  }
  assert(a.fin&&b.fin,f.id);
  const datos=c=>c.p.map(q=>[q.x,q.y,q.puntos]);
  assert.deepEqual(datos(a),datos(b),f.id);
  partidas++;
}
assert(lienzos<220,'Se deben reutilizar los sellos del salón');
console.log({partidas,cuadros,lienzos,ordenes});
