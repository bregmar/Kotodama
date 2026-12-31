// Verifica la medición, no el rendimiento. Inyecta intervalos exactos y fallos.
'use strict';
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const codigo = fs.readFileSync(__dirname+'/recorrido.js','utf8');
async function prueba(bi, fallo='') {
  const log=[], llamadas=[], tabla=[], raf=new Map();
  let t=0, k=0, S, abierto=false;
  const pedir=f=>{raf.set(++k,f);return k};
  const G = {
    FZ_BOARDS: Array.from({length:10}, (_,i)=>({id:'mapa'+i})),
    _fzOpen(pl,r,b) {
      assert.equal(r,25); assert.equal(b,bi); assert(G._fzShot);
      S={bi:b,pl,st:{},nodes:[{}]};
      pl.forEach(p=>{p.sx={steps:0};p.out=1;p.pos=0});
    },
    _fz:()=>S, _fzA:()=>({placeAll(){},hud(){},focus(){}}),
    _fzRoll(i,nd) {
      assert.equal(i,S.cur);assert.equal(nd,i+1);assert.equal(S.fastCpu,false);
      llamadas.push(nd);
      return new Promise(res=>pedir(function dado(){
        if(t-inicio<600){pedir(dado);return}
        res({num:{},n:nd*3});
      }));
    },
    _fzWalk(i,n,num) {
      assert(num);llamadas.push(n);
      return new Promise(res=>pedir(function paso(){
        if(t-inicio<600){pedir(paso);return}
        S.pl[i].sx.steps+=n-(fallo==='pasos'?1:0);
        S.pl[i].out=0;
        res();
      }));
    }
  };
  let inicio=0;
  for(const nombre of ['_fzRoll','_fzWalk']){
    const f=G[nombre];
    G[nombre]=(...a)=>{inicio=t;return f(...a)};
  }
  const ctx={K:{games:G},TABLERO:bi,document:{querySelector(){},querySelectorAll(){return []}},
    window:{CARGANDO:true,cargaFin(){abierto=true}},
    requestAnimationFrame:pedir,cancelAnimationFrame:i=>raf.delete(i),
    nDi:m=>log.push(m),nTabla:s=>tabla.push(s),nReloj:()=>fallo==='reloj'?0:t,
    setTimeout:f=>f(),console:{error(){}}};
  let fin=false;
  const run=vm.runInNewContext(codigo,ctx).finally(()=>{fin=true});
  for(let f=0;!fin&&f<600;f++){
    await new Promise(setImmediate);
    if(!raf.size)continue;
    t+=f===8?260:16;
    const turno=[...raf];for(const [id,cb] of turno)if(raf.delete(id))cb(t);
  }
  assert(fin);await run;assert(abierto);assert.equal(raf.size,0);assert(!G._fzShot);
  if(fallo){assert(log.at(-1).includes('RUTA ROTA'));return}
  assert.equal(log.at(-1),'RUTA FIN '+bi+' mapa'+bi);
  assert.deepEqual(llamadas,[1,3,2,6,3,9]);
  assert.equal(tabla.length,6);
  assert.equal(log.filter(x=>x.includes('mas250=1')).length,1);
  for(const fase of ['dados','avance'])for(const n of [1,2,3])
    assert(log.some(x=>x.startsWith('RUTA FASE '+bi+' mapa'+bi+' '+fase+' '+n+' cuadros=')));
}
(async()=>{
  for(let i=0;i<10;i++)await prueba(i);
  await prueba(5,'pasos');
  await prueba(7,'reloj');
  console.log('Medidor con reloj simulado verificado en 60 fases, detectó 10 pausas y rechazó pasos incompletos y reloj detenido.');
})().catch(e=>{console.error(e);process.exitCode=1});
