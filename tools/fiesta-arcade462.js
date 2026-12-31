// node tools/fiesta-arcade462.js
// Dos instancias con idéntica entrada. La cámara no altera ninguna orden,
// lanzamiento, posición, punto ni el siguiente valor de la semilla.
'use strict';
const assert=require('node:assert/strict');
global.K={games:{}};
global.window=global;
global.localStorage={};
let t=0,fallar=false;
global.performance={now:()=>t};
for(const suf of ['','-juegos','-mina','-pista','-paisajes','-sala','-red'])require('../fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE,dt=1/60;
let pruebas=0,sinPunto=0,cuadros=0,atlas,fuente={},coste=0;
const copia=new Map(),salida=[];
global.document={hidden:false,createElement(tipo){
  assert.equal(tipo,'canvas');assert(!atlas||atlas.width===0);
  copia.clear();
  return atlas={getContext(){return {drawImage(de,x,y){
    if(fallar)throw Error('copia no disponible');
    assert.equal(de,fuente);assert(x+2*R.W<=atlas.width&&y+2*R.H<=atlas.height);
    assert(atlas.width*atlas.height<=64*R.W*R.H);
    t+=coste;copia.set(x+':'+y,cuadros++);
  }}}};
}};
const g=R.pincel({
  drawImage(origen,x,y,w,h,dx,dy,ancho,alto){
    assert.equal(origen,atlas);
    const ax=Math.floor(x/R.W/2)*R.W*2,ay=Math.floor(y/R.H/2)*R.H*2;
    assert(x>=0&&y>=0&&x+w<=ax+2*R.W&&y+h<=ay+2*R.H);
    assert.equal(ancho,R.W);assert.equal(alto,R.H);
    const actual=copia.get(ax+':'+ay);
    assert(actual>=0);
    if(salida.length)assert(salida.at(-1)<=actual);
    salida.push(actual);
  },
  fillRect(x,y,w,h){assert(Number.isFinite(x+y+w+h));}
});
assert.equal(R.lista.length,35);
const distintos=new Set();
for(const f of R.lista)for(let n=f.min;n<=f.max;n++){
  const jugadores=Array.from({length:n},(_,i)=>({kind:'cpu',lvl:i%3}));
  const a=R.simular(f.id,jugadores,463),b=R.simular(f.id,jugadores,463);
  const r=R.repeticion(a,fuente),indices=a.p.map(q=>n-q.i-1);
  const sim=q=>[q.puntos,q.x,q.y,q.cd,q.ultimoCambio,q.escudo,q.vel];
  for(let k=0;k<=f.segs*60+600&&!a.fin;k++){
    a.avanzar(dt,[]);b.avanzar(dt,[]);
    if(k%2===0||a.fin)r.cuadro();
    if(k%120===0)assert.deepEqual(a.p.map(sim),b.p.map(sim),f.id);
  }
  assert(a.fin&&b.fin);assert.equal(a.t,b.t);
  const lance=r.cerrar();assert(lance,f.id);distintos.add(lance.nombre);
  if(lance.i==null)sinPunto++;
  assert(lance.n>=5&&lance.n<=10);
  assert(lance.contacto<lance.n&&lance.contacto>=4,f.id);
  assert(lance.ms>=1400&&lance.ms<=2000);
  salida.length=0;
  let anterior=0;
  for(let j=0;j<=120;j++){
    const celda=r.pintar(g,j/120);
    assert(celda.t>=anterior&&celda.t<=a.t);anterior=celda.t;
    assert([...celda.puntos].every(Number.isFinite));
  }
  assert.equal(new Set(salida).size,lance.n);
  assert.deepEqual(R.resultado(a,indices),R.resultado(b,indices),f.id);
  assert.deepEqual(a.p.map(sim),b.p.map(sim));
  assert.equal(a.azar(),b.azar());
  r.soltar();r.soltar();assert(!r.activa);assert.equal(atlas.width+atlas.height,0);assert(!a.jugada);
  pruebas++;
}
assert.equal(pruebas,87);
assert(distintos.size>=33);assert(sinPunto<9);
console.log('35 juegos, '+pruebas+' distribuciones y '+cuadros+' copias. '+distintos.size+
  ' títulos, '+sinPunto+' cierres sin puntos. Resultado y semilla inalterados.');
// Sin actividad y con fotogramas lentos o una copia fallida.
for(const caso of ['quieto','caro','fallo','breve']){
  const a=R.simular('arco',[{kind:'human'},{kind:'human'}],41);
  const r=R.repeticion(a,fuente);coste=caso==='caro'?4:0;
  for(let j=0;j<(caso==='breve'?5:140);j++){
    a.avanzar(dt,[]);r.cuadro();
    fallar=caso==='fallo'&&j>=4;
  }
  if(caso==='quieto'){const lance=r.cerrar();assert(lance&&lance.i==null);}
  else assert(!r.cerrar());
  r.soltar();assert.equal(atlas.width+atlas.height,0);
}
// Un invitado puede omitir el lance y nunca saltar también el resultado.
let modo='repeticion',saltos=0;
const red=K.games.FZ_ARCADE_RED.central({grupo:[{dev:'invitado',kind:'human'}],id:'veta',
  modo:()=>modo,accion:()=>{saltos++;modo='resultado';red.limpiar();}});
const solicitud={seguir:true,sesion:red.vista('invitado').sesion};
red.recibir('otro',solicitud);assert.equal(saltos,0);
red.recibir('invitado',solicitud);red.recibir('invitado',solicitud);assert.equal(saltos,1);
console.log('Descarte, liberación, ausencia de entradas, omisión y caducidad de la solicitud remota correctos.');
