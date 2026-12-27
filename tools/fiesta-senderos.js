// node tools/fiesta-senderos.js. Cruce con desnivel, máscara incompleta y matas de varios tamaños.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const fuente = fs.readFileSync(require.resolve('../fiesta-cesped.js'), 'utf8');
const ini = fuente.indexOf('const cubrirSenderos ='), fin = fuente.indexOf('const flowers =', ini);
assert(ini >= 0 && fin > ini);
const N = 128;
const { cubrirSenderos, pasillo, despejar } = vm.runInNewContext(
  fuente.slice(ini,fin) + '\n({cubrirSenderos,pasillo,despejar})', {N,G:{},prado:true});
const B = {x:-6.45,y:-6.45,z:12.8,w:12.8};
const cov = new Float32Array(N*N), sombra = new Float32Array(N*N), suelo = new Float32Array(N*N);
const pos = (x,z) => Math.round(64+x*10) + N*Math.round(64+z*10);
const tablero = { nodes:[
  {x:-3,z:0,y:0,nx:[1]}, {x:3,z:0,y:.25,nx:[]},
  {x:0,z:-5,y:2.8,nx:[3]}, {x:0,z:5,y:2.8,nx:[]},
  {x:4,z:2,y:0,nx:[5]}, {x:9,z:7,y:.1,nx:[]}
]};
suelo[pos(0,4)] = 2.8;
cov[0] = 1;
cubrirSenderos(tablero,B,suelo,cov,sombra);
assert.equal(cov[0],1);
assert.equal(cov[pos(0,0)],1);
assert.equal(sombra[pos(1,.8)],1);
assert.equal(cov[pos(-3,1.1)],1);
assert.equal(cov[pos(-3,1.4)],0);
assert.equal(cov[pos(0,3)],0); // Suelo visible bajo el paso elevado.
assert.equal(cov[pos(0,4)],1);
assert.equal(cov[pos(5,3)],1);
assert.equal(cov[pos(1.3,1.3)],0);
const matriz = new Float32Array(16*3);
for (let i=0; i<3; i++) {
  const base = i*16;
  matriz[base]=matriz[base+10]=2.4;
  matriz[base+5]=matriz[base+15]=1;
  matriz[base+12]=-2;
  matriz[base+14]=[.3,1.35,4][i];
}
const color = new Float32Array([1,0,0,0,1,0,0,0,1]);
const im = {count:3,userData:{tuft:true},instanceMatrix:{array:matriz},instanceColor:{array:color},
  geometry:{attributes:{position:{count:1,getX:()=>.28,getZ:()=>0,getY:()=>.37}}}};
despejar(im,pasillo(tablero));
assert.equal(im.count,2);
assert.deepEqual(Array.from(color.slice(0,6)),[0,1,0,0,0,1]);
assert(Math.abs(matriz[14]-1.35)<1e-6);
assert(matriz[0] > 0 && matriz[0] < 2.4);
assert.equal(matriz[15],1);
assert.equal(matriz[16],Math.fround(2.4));
assert(im.instanceMatrix.needsUpdate && im.instanceColor.needsUpdate);
console.log('Senderos, cruce, desniveles, matas y colores verificados.');
// La decoración estática está unida a las piedras en otra malla.
global.window = global;
require('../vendor/three.js');
const escena = fs.readFileSync(require.resolve('../fiesta-scene2.js'), 'utf8');
function tramo(a,b) {
  const i = escena.indexOf(a), j = escena.indexOf(b,i);
  assert(i >= 0 && j > i);
  return escena.slice(i,j);
}
const api = vm.runInNewContext(tramo('let SEED =','const sstep') +
  tramo('const segD =','const lineD =') + tramo('const MS =','const pick =') +
  tramo('const tufts =','const estelaKoi =') + '\n({tufts,Merge,sr})',{T:()=>THREE});
let semilla = 7;
for (const lado of [-1,1]) {
  const m = api.Merge();
  for(let i=0;i<100;i++) api.tufts(m,0,0,lado*1.1,0x4cae32,tablero.nodes.slice(0,2));
  const geo = m.mesh().geometry;
  const coords = geo.attributes.position;
  assert.equal(coords.count,100*4*8*3);
  for(let i=0;i<coords.count;i++) assert(coords.getZ(i)*lado >= .99-1e-6);
  for(let i=0;i<100*4*6+1;i++) semilla = semilla*16807%2147483647;
  assert.equal(api.sr(),semilla/2147483647);
}
console.log('800 hojas decorativas dentro de su margen. Semilla conservada.');

// Seis flores con el mismo presupuesto de polígonos en cada paleta.
const a = fuente.indexOf('const part ='), b = fuente.indexOf('const cubrirSenderos =', a);
assert(a > 0 && b > a);
const flores = vm.runInNewContext(fuente.slice(a,b) + '\n({flowerGeo, KINDS, PETALOS})', {T:()=>THREE,prado:true});
for (const colores of Object.values(flores.PETALOS)) {
  for (const [k, especie] of flores.KINDS.entries()) {
    const geo = flores.flowerGeo([colores[k], ...especie.slice(1)], .238 + k%3*.026);
    assert.equal(geo.index.count/3, 8 + 24 + 7*4 + especie[2]*10);
    const {position,normal,color} = geo.attributes;
    assert.equal(position.count,color.count);
    assert.equal(position.count,normal.count);
    assert(geo.index.array.every(i=>i<position.count));
    for (const atributo of [position,normal,color]) assert(atributo.array.every(Number.isFinite));
    // Tras los ocho triángulos del tallo, el centro mira hacia arriba.
    const vert = i=>new THREE.Vector3().fromBufferAttribute(position,geo.index.getX(i));
    for (let j=8*3; j<(8+24)*3; j+=3) {
      const origen=vert(j), eje=vert(j+1).sub(origen), otro=vert(j+2).sub(origen);
      assert(eje.cross(otro).y>0, 'El disco central debe mirar hacia el sol');
    }
    geo.dispose();
  }
}
console.log('Flores de los ocho jardines verificadas sin añadir triángulos.');
