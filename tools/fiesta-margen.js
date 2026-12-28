// node tools/fiesta-margen.js · Peticiones del cargador y presión de memoria.
'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict');
const src = fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const G={}, opciones={}, nav={maxTouchPoints:5};
const documento={createElement:tipo=>{
  assert.equal(tipo,'canvas');
  return { getContext:()=>({drawImage(){}}) };
}};
const {registrar,borrar}=new Function('G','navigator','document','localStorage',
  src.slice(src.indexOf('const pjParse0 ='),src.indexOf('// el sol (y su sombra)'))+
  'return {registrar:mapasModelo,borrar:limpiarMapas}')(G,nav,documento,opciones);
let veces=0;
const imagen=()=>({image:{width:2048,height:2048}});
function pedir(pj,cargar=async()=>{veces++;return imagen();}){
  const parser={loadTextureImage:cargar,associations:new Map(),
    json:{materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0}}}]}};
  registrar(parser,pj);
  return (i=0)=>parser.loadTextureImage(i,i);
}
async function probar(){
  const [a,b]=await Promise.all([pedir('kodama')(),pedir('kodama')()]);
  assert.equal(a,b);
  assert.equal(a.image.width,1024);
  assert.equal((await pedir('kodama')(1)).image.width,512);
  assert.equal(await pedir('kodama')(),a);
  assert.equal(veces,2);
  assert.deepEqual(G.FZ_memoria(),{mapas:2,bytes:5*1048576,reutilizados:1});
  const tarde=pedir('neko')();
  borrar();
  const fresca=await pedir('neko')();
  assert.notEqual(await tarde,fresca);
  assert.equal(await pedir('neko')(),fresca);
  await assert.rejects(pedir('mono',async()=>{throw Error('fallo de red')})());
  assert(await pedir('mono')());
  for(let j=0;j<60;j++)await pedir('p'+j)();
  assert.equal(G.FZ_memoria().bytes,64*1048576);
  borrar();
  nav.maxTouchPoints=0;
  assert.equal((await pedir('ryu')()).image.width,2048);
  nav.maxTouchPoints=5;
  opciones.kFzMargen='0';
  assert.equal((await pedir('kitsune')()).image.width,2048);
  borrar();
  assert.equal(G.FZ_memoria().bytes,0);
  console.log('Texturas compartidas, límite de memoria, reintento y salida correctos.');
}
probar().catch(e=>{console.error(e);process.exitCode=1});
