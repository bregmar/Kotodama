// node tools/fiesta-teatro454.js
// Dibujo, cadencia, ventanas de reacción y lectura de salvas sin navegador.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const leer = nombre => fs.readFileSync(require.resolve('../' + nombre + '.js'),'utf8');
function tramo(nombre, desde, hasta) {
  const codigo = leer(nombre), i = codigo.indexOf(desde), j = codigo.indexOf(hasta, i);
  assert(i >= 0 && j > i, nombre + ' ' + desde);
  return codigo.slice(i,j);
}

function dibujos() {
  const G = {};
  vm.runInNewContext(leer('fiesta-ediciones'), {K:{games:G}});
  const {teatro, fichas} = G.FZ_EDICIONES;
  const ids = Object.keys(fichas).concat('d:avion','g:shinkansen','g:sumo','g:caballitos');
  assert.equal(ids.length,74);
  assert(!teatro('g:otro',{}));
  assert(!teatro(ids[0],{getContext:()=>null}));
  const guiones=new Set();
  for (const id of ids) {
    const textos = [], firmas = new Set();
    let pila=0, marca=0;
    const ctx = new Proxy({
      save(){ pila++; },
      restore(){ assert(pila > 0,id); pila--; },
      fillText(s,x,y){ if(y===316) textos.push(s); },
      createLinearGradient(){ return {addColorStop(){}}; }
    }, {
      get(o,k){
        if(k in o) return o[k];
        return (...a) => {
          for(const n of a) if(typeof n==='number'){
            assert(Number.isFinite(n),id+' '+k);
            marca = (Math.imul(31,marca) + Math.round(n*32)) | 0;
          }
          if(k==='arc'||k==='ellipse') assert(a[2]>=0,id);
        };
      }
    });
    const dibujar = teatro(id,{getContext:()=>ctx});
    assert.equal(typeof dibujar,'function',id);
    for(let f=0;f<180;f++) {
      marca=0;
      dibujar(f/30);
      firmas.add(marca);
      assert.equal(pila,0,id);
    }
    assert(firmas.size>20,id);
    assert.equal(new Set(textos).size,3,id);
    guiones.add(textos.join('/'));
  }
  assert.equal(guiones.size,74);
  console.log('74 ediciones · 13 320 cuadros sin coordenadas inválidas · 74 guiones distintos');
}

async function cadencia() {
  const G={FZK:{},FZ_MINI:{},FZ_DUEL:{}}, K={games:G};
  const medir=()=>({run(){return [0,1,2,3].map(c=>G.FZ_K(c,'f',1));}});
  G.FZ_MINI.daruma=medir(); G.FZ_MINI.carritos=medir(); G.FZ_DUEL.cuerda=medir();
  const ctx = vm.createContext({G,K,localStorage:{},performance:{now:()=>0},addEventListener(){}});
  const base=tramo('fiesta','const LVL = [[','G.FZK = { localRect');
  vm.runInContext(base,ctx);
  vm.runInContext(leer('fiesta-ritmo'),ctx);
  const ritmo = Number(/const PACE = ([.\d]+)/.exec(leer('fiesta'))[1]);
  for(const [id,M,archivo,valor] of [
    ['g:daruma',G.FZ_MINI.daruma,'fiesta-minis','rnd(6.3, 8.6)'],
    ['d:cuerda',G.FZ_DUEL.cuerda,'fiesta-minis3','rnd(5.4,6.8)'],
    ['g:carritos',G.FZ_MINI.carritos,'fiesta','rnd(6.2, 8.4)']
  ]) {
    assert(leer(archivo).includes(valor));
    const media=vm.runInNewContext(valor,{rnd:(a,b)=>(a+b)/2})*ritmo;
    G.FZ_CURM=M;
    const run=edicion=>M.run({pl:[],st:{edicion}});
    const antes=await run(null), ahora=await run(id);
    assert.deepEqual(antes,[1,.78,1,1.15]);
    assert.equal(ahora[0],1);
    assert(ahora[1]<ahora[2] && ahora[2]<ahora[3]);
    assert(ahora.slice(1).every((x,i)=>x<antes[i+1]));
    assert.deepEqual(await run(null),antes);
    const mostrar=lista=>lista.slice(1).map(k=>(k*media).toFixed(2)).join(' / ');
    console.log(id, 'pulsos por segundo',mostrar(antes),'→',mostrar(ahora));
  }
}

function valvula() {
  const toque=tramo('fiesta-minis','p.pulsaciones = (p.pulsaciones','// Una bocanada');
  const cargar=tramo('fiesta-minis','if (p.pulsaciones % 10','p.mon.userData.mood');
  for(const edicion of ['g:daruma',null]) {
    const p={taps:0,pump:{}},avisos=[];
    const G={FZ_HUELLA(st,i,bomba,trazo,color,hojas,tam){
      assert.equal(i,2);assert.equal(bomba,p.pump);
      assert.equal(tam,edicion?1.6:1.18);avisos.push(p.pulsaciones);
    }};
    const tap=vm.runInNewContext('()=>{'+toque+cargar+'}}',{st:{edicion},p,G,i:2});
    for(let i=1;i<=90;i++){
      p.valvula=0;
      tap();
      assert.equal(p.taps,i+(edicion?Math.floor((i-1)/10)*2:0));
      assert.equal(!!p.cargada,!!edicion&&i%10===0);
      assert.equal(avisos.length,Math.floor(i/10));
      if(i%10===0)assert.equal(avisos.at(-1),i);
    }
  }
}
function reacciones() {
  const turno = tramo('fiesta-minis3','const invierno = st.edicion','await F.runLoop');
  const elige = vm.runInNewContext('(ronda,e)=>{const st={edicion:e};'+turno+'return times}',{
    P:[0,1,2,3].map(cpu=>({cpu})),G:{FZ_T:(c,x)=>x*[0,1.45,1,.72][c]},rnd:x=>x
  });
  const tiempos=elige(1,'d:karuta');
  assert.equal(tiempos[0],Infinity);
  assert(tiempos[1]>=2.32 && tiempos[2]>=2.32 && tiempos[3]<2);
  assert.equal(elige(2,'d:karuta')[2],1.3);
  assert(elige(1,null)[1]<2);
  const somen=tramo('fiesta-minis-somen','const leer = st.edicion','p.pick =');
  const leerPlato=vm.runInNewContext('(cpu,edicion,stun)=>{const st={edicion},p={cpu,stun};'+somen+'return p.react/ritmo()}',{
    rnd:x=>x,ritmo:()=>.8,windowS:.55
  });
  for(const cpu of [1,2,3]){
    const t=leerPlato(cpu,'g:somen',0);
    assert(t>leerPlato(cpu,null,0));
    assert(Math.abs(t+2-leerPlato(cpu,'g:somen',2))<1e-6);
  }
}
function salvas(){
  const atento=tramo('fiesta-minis-hanabi','const reconocer =','const sellos=');
  const contar=tramo('fiesta-minis-hanabi',"if (st.edicion==='g:hanabi') P.forEach",'const badge =');
  let n=7123;
  const MathLocal={random:()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)};
  const registrar=vm.runInNewContext('(()=>{'+atento+'return (P,id)=>{'+contar+'}})()',{
    st:{edicion:'g:hanabi'},Math:MathLocal
  });
  const errores=[], exactas=[];
  for(const cpu of [1,2,3]){
    let error=0, exacta=0;
    for(let i=0;i<5000;i++){
      const P=[{cpu},{cpu:0}];
      for(let j=0;j<56;j++) registrar(P,j<12?0:1);
      assert.equal(P[1].vistos,undefined);
      const dif=Math.abs((P[0].vistos||0)-12);
      if(!dif) exacta++;
      error+=dif;
    }
    errores.push(error/5000);
    exactas.push(exacta/50);
  }
  assert(errores[0]>errores[1] && errores[1]>errores[2]);
  assert(exactas[0]<exactas[1] && exactas[1]<exactas[2] && exactas[2]<60);
  console.log('Hanabi · error absoluto medio', errores, 'aciertos exactos en %',exactas);
}
dibujos();
valvula();
reacciones();
salvas();
cadencia().catch(e=>{ console.error(e);process.exitCode=1; });
const marca=vm.runInNewContext(tramo('fiesta-resultados','const marcaGrupo =','const show = ({ rows')+'marcaGrupo');
const orden=Object.assign([1,0],{sc:[37,23]});
assert.equal(marca('daruma',orden,0),'37 toques');
orden.valvula=true;
assert.equal(marca('daruma',orden,0),'37 puntos');
