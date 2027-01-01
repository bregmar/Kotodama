// Comprobar la lista de destinos con las once topologías del paquete.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const raiz=path.resolve(process.argv[2]);
global.window=global;global.K={games:{}};global.localStorage={};
global.document={getElementById(){},addEventListener(){},head:{appendChild(){}},createElement(){return {}}};
require('../../../vendor/three.js');
for(const f of fs.readFileSync(path.join(raiz,'guiones.txt'),'utf8').split('\n')){
  if(/^(fiesta-(boards|jizo|scene|scene2|noche|shibuya|nara|mecanica)|postal|kabuki|balizas)$/.test(f))
    require(path.join(raiz,f+'.js'));
}
// Usar las mallas y los tamaños reales sin rasterizar en Node.
const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})});
document.createElement=()=>({getContext:()=>ctx});
require(path.join(raiz,'fiesta-daruma3d.js'));
const G=K.games;
assert.equal(G.FZ_BOARDS.length,11);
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
    const T=window.THREE,cam=new T.PerspectiveCamera(42,16/9,.1,300);
    s.board=new T.Scene();s.st={s:s.board,cam};s.cur=0;
    s.pts=N.map(n=>new T.Vector3(n.x,n.y||0,n.z));
    G.FZ_BALIZAS.montar(s);
    const piezas=s.board.children[0].children;
    assert.equal(piezas.length,6);
    const dar=piezas.map(p=>p.children[1].children[0]);
    const lacas=new Set(dar.map(m=>m.userData.body.material));
    assert.equal(lacas.size,1);
    const mat=dar[0].userData.body.material;
    assert.deepEqual([mat.map.image.width,mat.metalnessMap.image.width],[1024,512]);
    for(const m of dar){
      assert(Math.abs(m.children[0].scale.x*m.scale.x-.64)<1e-6);
      assert.equal(m.userData.eye[0].material.map.image.width,320);
    }
    for(let j=0;j<240;j++){
      cam.position.set(Math.cos(j*.04)*18,12,Math.sin(j*.04)*18);
      cam.lookAt(0,0,0);s.st.balizasTV(j/60);
      assert(piezas.every(p=>Number.isFinite(p.position.y)));
    }
    assert.equal(s.board.children.length,1);
  }else assert.equal(metas.length,1);
}
console.log('Destinos de once planos, postal antigua y carrera correctos.');
