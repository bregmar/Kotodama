// Comprobar la lista de destinos con las diez topologías del paquete.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const raiz=path.resolve(process.argv[2]);
global.window=global;global.K={games:{}};global.localStorage={};
global.document={getElementById(){},addEventListener(){},head:{appendChild(){}},createElement(){return {}}};
require('../../../vendor/three.js');
for(const f of fs.readFileSync(path.join(raiz,'guiones.txt'),'utf8').split('\n')){
  if(/^(fiesta-(boards|jizo|scene|scene2|noche|shibuya|nara|mecanica)|postal|balizas)$/.test(f))
    require(path.join(raiz,f+'.js'));
}
const G=K.games;
assert.equal(G.FZ_BOARDS.length,10);
for(const [bi,b] of G.FZ_BOARDS.entries()){
  const {N,shrine}=G.FZ_LAYOUT[bi]();
  const s={bi,shrineAt:shrine,nodes:N,pl:[{}],round:1,mec:{}};
  let metas=G.FZ_BALIZAS.sitios(s);
  assert(metas.some(m=>m.k===shrine&&m.n===-1),b.id);
  if(b.id==='katsuoji'){
    G.FZ_POSTAL.iniciar(s);
    metas=G.FZ_BALIZAS.sitios(s);
    assert.deepEqual(metas.map(m=>m.n),[0,1,2,3,4,5]);
    assert(!metas.some(m=>m.k===shrine));
  }else assert.equal(metas.length,1);
}
console.log('Destinos de diez planos, postal antigua y carrera correctos.');
