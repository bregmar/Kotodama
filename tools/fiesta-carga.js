// node tools/fiesta-carga.js · solicitudes compartidas, caducidad, fallos y presión.
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const fuente=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const G={}, llamadas=[];
let error=false, tam=1024*1024;
const cargar=vm.runInNewContext(fuente.slice(fuente.indexOf('const pjBuf ='),fuente.indexOf('const pjParse0'))+'pjLoad',{
  G,fetch:async url=>{llamadas.push(url);if(error)throw Error('sin red');return {ok:true,arrayBuffer:()=>new ArrayBuffer(tam)}}
});
(async()=>{
  const a=cargar('neko');
  assert.equal(a,cargar('neko'));
  assert.equal(G.FZ_carga().pendientes,1);
  const original=await a;
  await Promise.all(['ryu','kitsune','fenix','samurai','kodama','kappa'].map(cargar));
  assert.equal(await cargar('neko'),original);
  await cargar('raijin');
  assert.equal(await cargar('neko'),original);
  assert.equal(llamadas.length,8);
  await cargar('ryu');
  assert.equal(llamadas.length,9);
  error=true;
  assert.equal(await cargar('geisha'),null);
  error=false;
  assert.ok(await cargar('geisha'));
  tam=9*1024*1024;
  assert.equal((await cargar('mayor')).byteLength,tam);
  assert.equal(G.FZ_carga().bytes,7*1024*1024);
  assert.equal(G.FZ_carga().pendientes,0);
  const modelos=!fs.existsSync('img/fiesta/pj3d')?[]:fs.readdirSync('img/fiesta/pj3d').filter(f=>f.endsWith('.glb'));
  let antes=0;
  for(const f of modelos){
    tam=fs.statSync('img/fiesta/pj3d/'+f).size;
    antes+=tam;
    await cargar('volumen-'+f);
    assert.ok(G.FZ_carga().bytes<=G.FZ_carga().limite);
  }
  console.log('Caché comprimida en bytes para el catálogo completo',modelos.length,antes,G.FZ_carga());
})().catch(e=>{console.error(e);process.exitCode=1});
