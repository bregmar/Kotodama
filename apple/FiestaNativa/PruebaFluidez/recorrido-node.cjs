// Verifica la medición, no el rendimiento. Inyecta intervalos exactos y fallos.
'use strict';
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const codigo = fs.readFileSync(__dirname+'/recorrido.js','utf8');
async function prueba(bi, fallo='') {
  const log=[], llamadas=[], tabla=[], raf=new Map();
  let t=0, k=0, S, abierto=false;
  const pedir=f=>{raf.set(++k,f);return k};
  const original = () => 0;
  const G = {
    FZ_RITMO:{autoMs:original},
    FZ_BOARDS: Array.from({length:10}, (_,i)=>({id:'mapa'+i})),
    _fzOpen(pl,r,b) {
      assert.equal(r,25); assert.equal(b,bi); assert(G._fzRutaTV && !G._fzShot);
      S={bi:b,pl,st:{},nodes:[{}]}; abierto=true;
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
      assert.equal(aviso(),1900);
      assert.equal(S.fastCpu,false);
      S.pl[i].kind='human';
      assert.equal(aviso(),0);
      S.pl[i].kind='cpu';
      G.FZ_CURM={};
      assert.equal(aviso(),0);
      G.FZ_CURM=null;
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
  // Ejercitar el mismo aviso que el jizō, sin elegir las respuestas del jugador.
  let demora=0;
  const entorno={K:{games:G},localStorage:{getItem:()=>null},document:{createElement:()=>({})},
    setInterval:()=>1,clearInterval(){},setTimeout:(f,ms)=>{demora=ms;f()}};
  vm.runInNewContext(fs.readFileSync(__dirname+'/../../../fiesta-cuadros.js','utf8'),entorno);
  const aviso=()=>{
    demora=0;
    const b={classList:{add(){}},style:{setProperty(){}},appendChild(){}};
    G.FZ_CUADRO.ban(b,'<b>¡Samurái le regaló un gorrito!</b>');
    return demora;
  };
  assert.equal(aviso(),0);
  const ctx={K:{games:G},TABLERO:bi,document:{querySelector(){},querySelectorAll(){return []}},
    window:{CARGANDO:false},
    requestAnimationFrame:pedir,cancelAnimationFrame:i=>raf.delete(i),
    nPresentadas:()=>fallo==='imagen'?0:Math.min(t,fallo==='parada'?1900:Infinity)/16,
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
  assert(fin);await run;assert.equal(G.FZ_RITMO.autoMs,original);assert(abierto);assert.equal(raf.size,0);assert(!G._fzRutaTV && !G._fzShot);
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
  await prueba(8,'imagen');
  await prueba(3,'parada');
  console.log('Medidor con reloj simulado verificado en 60 fases, detectó 10 pausas y rechazó pasos incompletos, reloj detenido y congelación del dibujo.');
})().catch(e=>{console.error(e);process.exitCode=1});
