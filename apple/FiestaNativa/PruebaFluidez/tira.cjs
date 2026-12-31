// Compara la secuencia de producción y la exportación de televisión, fotograma
// por fotograma. Se cuentan escrituras de estilos, no cuadros por segundo.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.resolve(__dirname,'../../../fiesta.js'),'utf8');
const tv=fs.readFileSync(path.resolve(process.argv[2],'fiesta.js'),'utf8');
const total=[0,0];
async function tirar(fuente, indice, hz, calma, cantidad, cambio){
  const recorte=fuente.slice(fuente.indexOf('const miniTime = async'),fuente.indexOf('const premiosGrupo ='));
  let t=0, resize, ganador, semilla=39, ancho=620, texto='', escrituras=0;
  const cuadros=[], sonidos=[], pausas=[], cartas=[], strip={style:{}}, titulo={};
  const o={classList:{add(){}},remove(){assert.equal(resize,null)},animate:()=>({finished:Promise.resolve()})};
  function ovl(html){
    texto=html;
    for(const m of html.matchAll(/class="fz-rcd"/g)){
      const i=cartas.length;
      cartas.push({offsetLeft:i*150+7,offsetWidth:136,classList:{add(){ganador=i}},
        style:new Proxy({},{set(a,k,v){escrituras++;a[k]=v;return true}})});
    }
    return o;
  }
  const math=Object.create(Math);
  math.random=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
  const juegos=Object.fromEntries(Array.from({length:cantidad},(_,j)=>['j'+j,{n:'Juego '+j,e:'i'+j}]));
  const elegido='j'+(cantidad-1);
  const contexto={Math:math,MINI:juegos,calmMini:()=>calma,ovl,G:{},S:{st:{}},esc:v=>v,
    sfx:{fan(){},go(){}},tone:v=>sonidos.push(v),sleep:async ms=>pausas.push(ms),
    $:s=>s==='.fz-strip'?strip:s==='.fz-reel'?{get clientWidth(){return ancho}}:titulo,$$:()=>cartas,
    performance:{now:()=>t},window:{
      addEventListener(k,f){resize=f},removeEventListener(k,f){assert.equal(f,resize);resize=null}},
    requestAnimationFrame(f){
      cuadros.push([strip.style.transform,...cartas.map(c=>c.style.transform+' '+c.style.opacity)]);
      if(cambio&&cuadros.length===11){ancho=464;resize()}
      t+=1000/hz;
      f();
    }};
  const mini=Function(...Object.keys(contexto),recorte+'\nreturn miniTime;')(...Object.values(contexto));
  await mini(elegido,juegos[elegido],juegos);
  assert.equal(ganador,calma?3:14);
  assert.equal(cartas.length,calma?7:18);
  assert(titulo.innerHTML.endsWith(juegos[elegido].n));
  total[indice]+=escrituras;
  return {texto,ganador,sonidos,pausas,cuadros,fin:cartas.map(c=>[c.style.transform,c.style.opacity]),x:strip.style.transform};
}
(async()=>{
  let n=0, cuadros=0;
  for(const hz of [24,30,50,60,120]) for(const calma of [false,true])
    for(const cantidad of [1,4,16,43]) for(const cambio of [false,true]){
      const a=await tirar(base,0,hz,calma,cantidad,cambio),b=await tirar(tv,1,hz,calma,cantidad,cambio);
      assert.deepEqual(b,a);
      cuadros+=a.cuadros.length+1;
      n++;
    }
  console.log('Tira de minijuegos ·',n,'ensayos,',cuadros,'cuadros idénticos. Estilos antes y después',...total);
  assert(total[1]<total[0]*.3);
})().catch(e=>{console.error(e);process.exitCode=1});
