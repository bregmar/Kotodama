// Prueba de consumo exclusivo del repuesto, con un lector de modelos demorado.
const fs=require('node:fs'), assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]+'/fiesta.js','utf8');
(async()=>{
  const reservas=src.slice(src.indexOf('const PJ_LISTOS ='),src.indexOf('const pjMon = async'));
  let resolver,lecturas=0;
  const carga=()=>new Promise(r=>{lecturas++;resolver=r});
  const cache=new Function('pjCrudo','setTimeout','let S={};'+reservas+
    ';return {pjPrepara,pjRepuesto,cerrar(){pjTanda++;S={}},fin(){pjTanda++}}')(carga,f=>f());
  for(let i=0;i<150;i++){
    const p=cache.pjPrepara([{c:{pj:'neko'}}]);await Promise.resolve();
    assert.equal(lecturas,i+1);
    if(i%3===0)cache.cerrar();
    else cache.fin();
    const modelo=cache.pjRepuesto('neko');
    assert.equal(cache.pjRepuesto('neko'),null);
    resolver(i%5===0?null:i);await p;
    assert.equal(await modelo,i%3===0||i%5===0?null:i);
    assert.equal(cache.pjRepuesto('neko'),null);
  }
  let ms=0,cedidas=0;
  const tv={CARGANDO:true};
  const cede=new Function('window','nReloj','setTimeout','let CUA=1;'+
    src.slice(src.indexOf('let turnoCargaTV='),src.indexOf('\n};',src.indexOf('let turnoCargaTV='))+3)+
    ';return pjYield')(tv,()=>ms,f=>{cedidas++;f()});
  for(const n of [0,.4,1,3,4,7]){ms=n;await cede();}
  assert.equal(cedidas,2);
  tv.CARGANDO=false;await cede();assert.equal(cedidas,3);
  console.log('150 aperturas con carga en curso, cancelaciones, reintentos y cesiones correctas.');
})().catch(e=>{console.error(e);process.exitCode=1});
