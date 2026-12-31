// node tools/fiesta-arcade-tv.js /ruta/a/la/copia/exportada
const assert=require('node:assert/strict'),path=require('node:path');
global.window=global;
global.K={games:{}};
const raiz=path.resolve(process.argv[2]||__dirname+'/..');
for(const suf of ['','-juegos','-mina','-pista'])require(raiz+'/fiesta-arcade'+suf+'.js');
const R=K.games.FZ_ARCADE;
const partida=(id,n=2)=>R.simular(id,Array.from({length:n},()=>({kind:'human'})));
for(const id of ['arco','torre']){
  const a=partida(id),q=a.p[0];q.cd=.079;
  for(let i=0;i<10;i++)a.avanzar(1/60,[{a:i===0}]);
  assert(q.accion&&q.accion.t>.05&&q.accion.t<.1);
}
const a=partida('cuatro',4),q=a.p[2],s=q.pos;
a.avanzar(1/60,[{},{},{x:-1,y:1}]);
assert(q.pos>s);
a.pausa(.045);
a.avanzar(1/60,[{},{},{y:1}]);
for(let j=0;j<3;j++)a.avanzar(1/60,[]);
assert.equal(q.dy,1);
a.avanzar(1/60,[]);assert.equal(q.dy,0);
for(const f of R.lista){
  const b=partida(f.id,f.max);
  for(const j of b.p){
    b.sumar(j,1);b.sumar(j,2);
    assert.equal(j.rotulo.v,3);
    b.sumar(j,-1);assert.equal(j.rotulo.v,-1);
    if(j.suelo!=null)assert(j.rotulo.y>j.suelo&&j.rotulo.y<j.suelo+R.H/b.n);
  }
}
console.log('35 marcadores, cambio de dirección tras impacto, diagonales y dos ventanas de anticipación.');
