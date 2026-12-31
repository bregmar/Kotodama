// Ejecutar desde la raíz. El argumento opcional es la carpeta exportada para tvOS.
// Se comprueba la tabla a partir del catálogo, sin duplicar su lista de pruebas.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=path.resolve(process.argv[2]||'.');
const leer=f=>fs.readFileSync(f,'utf8');
global.K={games:{FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}}};
global.window=global;
global.localStorage={};
global.document={hidden:false,getElementById(){return null},head:{appendChild(){},append(){}},createElement(){return {}}};
require('../vendor/three.js');
const G=K.games,T=THREE,registros=['FZ_MINI','FZ_TEAM','FZ_DUEL','FZ_SOLO'];
for(const id of registros)G[id]={};
const principal=leer(path.join(base,'fiesta.js'));
new Function('MINI',principal.slice(principal.indexOf('MINI.carritos ='),principal.indexOf('const testReg =')))(G.FZ_MINI);
for(const [,file] of leer('index.html').matchAll(/<script src="(fiesta-(?:minis[^"]*|eq-[^"]*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso))\.js"/g))
  require(path.join(base,file+'.js'));
for(const k of ['','-juegos','-pista','-mina'])require(path.join(base,'fiesta-arcade'+k+'.js'));
require(path.join(base,process.argv[2]?'vestuario.js':'apple/FiestaNativa/App/motor/vestuario.js'));
require(path.join(base,process.argv[2]?'cometa.js':'apple/FiestaNativa/App/motor/cometa.js'));
require(path.join(base,process.argv[2]?'diamante.js':'apple/FiestaNativa/App/motor/diamante.js'));
require(path.join(base,process.argv[2]?'farol.js':'apple/FiestaNativa/App/motor/farol.js'));
const V=G.FZ_VESTUARIO,A=G.FZ_ARCADE;
const lista=registros.flatMap(id=>Object.entries(G[id]).filter(([,m])=>m.run));
for(const [id,m] of lista)assert.equal(V.tema(m)?.id,id,id);
assert.equal(lista.length,92);
assert.equal(V.tema({}),undefined);
const pl=Array.from({length:4},()=>({c:{pj:'neko'},kind:'human'}));
for(const f of A.lista){
  const t=V.arcade(f.id);assert(t,f.id);
  const partida=A.simular(f.id,pl.slice(0,f.max));
  if(process.argv[2])assert.equal(partida.p[0].ropa,t);
  for(const w of [8,10,13])V.pixel((x,y,W,H,c)=>{
    assert(x>=24-w&&x+W<=25+w&&y>=29&&y+H<=40&&W>0&&H>0);
    assert(/^#[0-9a-f]{6}$/.test(c));
  },t,24,34,w);
}
const cuerpos='neko kitsune kappa kodama komaa komaun inoshishi zumian samurai geisha buda monje ryu raijin grulla fenix tengu hakuryu'.split(' ');
let pico=0,n=0;
for(const pj of cuerpos){
  const dragon=pj==='hakuryu';
  const sk=new T.Group(),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,-1,1,1,1],3));
  // Los morphs de ojos y pelo agrandan la caja de dibujo, nunca el cinturón.
  geo.boundingBox=new T.Box3(new T.Vector3(-3,-3,-3),new T.Vector3(3,3,3));
  for(const [,m] of lista){
    const g=new T.Group(),c=new T.Group();
    sk.name=pj==='kitsune'||pj==='fenix'?'Hips':'Spine02';c.add(sk);g.add(c);
    if(dragon)g.userData.flyer=1;
    else Object.assign(c,{isSkinnedMesh:true,geometry:geo,bindMatrix:new T.Matrix4(),
       skeleton:{bones:[sk],boneInverses:[new T.Matrix4()]}});
    assert(V.vestir(g,pj,m,n%4),pj);
    const a=dragon?g:sk;
    if(pj==='zumian'&&m===G.FZ_MINI.sumo){assert(!sk.children.length);continue;}
    assert.equal(a.children.length,dragon?2:1);
    const pin=a.children.at(-1);
    if(dragon){
      let toalla=0;
      g.userData.enCabeza=()=>toalla++;
      g.userData.tocado(new T.Vector3(),new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1),1);
      assert(toalla&&pin.visible);
    }else assert.equal(pin.matrix.elements[0],2);
    assert(!V.vestir(g,pj,m,0));
    for(const angulo of [-.6,.4,0]){
      sk.rotation.x=angulo;g.updateMatrixWorld(true);
      assert(pin.matrixWorld.elements.every(Number.isFinite));
    }
    assert(!pin.castShadow&&!pin.material.map);
    for(const a of Object.values(pin.geometry.attributes))assert(a.array.every(Number.isFinite));
    const tri=pin.geometry.index.count/3;
    assert(tri<650);pico=Math.max(pico,tri);
    a.remove(pin);pin.geometry.dispose();pin.material.dispose();n++;
  }
}
assert.equal(n,18*92-1);
localStorage.kFzUniformes='0';
assert(!V.vestir(new T.Group(),'neko',G.FZ_MINI.sumo,0));assert(!V.arcade('palas'));
console.log(lista.length,'pruebas y',A.lista.length,'arcades.',n,'montajes sintéticos y una excepción para Zumian. Máximo',pico,'triángulos por prenda.');
