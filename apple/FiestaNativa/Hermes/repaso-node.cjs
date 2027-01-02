// node apple/FiestaNativa/Hermes/repaso-node.cjs [ruta a Datos/juego]
// Corre la lógica de arcade y comprueba el arnés de tvOS con dobles de los
// juegos 3D. Sólo el simulador ejecuta sus .run originales y el pintor Metal.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const raiz=path.resolve(process.argv[2]||path.resolve(__dirname,'../../..'));
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const G={FZK:{COLS:['#e88','#6ac','#feb','#6ec'],pjCut:id=>id+'.webp'}};
global.K={games:G};global.window=global;global.localStorage={};
global.addEventListener=()=>{};global.matchMedia=()=>({matches:false});
let trazos=0,pintados=0;
function trazar(...v){
  assert(v.every(Number.isFinite),'coordenadas inválidas');
  trazos++;
}
global.document={hidden:false,getElementById(){return null;},querySelector(){return null;},
  head:{appendChild(){},append(){}},createElement(t){
    if(t!=='canvas')return {};
    const c={fillRect:trazar,save(){},restore(){},beginPath(){},translate:trazar,scale:trazar,rotate:trazar,rect:trazar,clip(){},
      strokeText(){},fillText(){},drawImage(img,...v){trazar(...v);},clearRect(){},
      createLinearGradient(){return {addColorStop(){}};}};
    return {getContext:()=>c,_pinta(){assert(trazos>0);trazos=0;pintados++;}};
  }};
const grupos=['FZ_MINI','FZ_DUEL','FZ_SOLO','FZ_TEAM'];
for(const k of grupos)G[k]={};
const texto=leer('fiesta.js');
new Function('MINI',texto.slice(texto.indexOf('MINI.carritos ='),texto.indexOf('const testReg =')))(G.FZ_MINI);
G._fzMini=G.FZ_MINI;
const orden=process.argv[2]?leer('guiones.txt').trim().split(/\s+/):
  Array.from(leer('index.html').matchAll(/<script src="(fiesta-[^"]+)\.js"/g),m=>m[1]);
for(const f of orden){
  if(/^fiesta-(minis.*|eq-.*|equipos|solo-yabusame|patio|shuriken|filo|pulso|impulso|arcade(?:-(?:juegos|mina|pista|paisajes|sala))?)$/.test(f))
    if(!process.argv[2]&&f==='fiesta-arcade-juegos')
      new Function(leer(f+'.js').replace(/^juego\('futbol',.*$/m,''))();
    else require(path.join(raiz,f+'.js'));
}
if(!process.argv[2])require(path.join(__dirname,'../Exportar/dupla.js'));
// El juego exclusivo de tvOS no figura en el índice de la web.
if(process.argv[2])assert(orden.includes('cometa'));
require(path.join(raiz,process.argv[2]?'cometa.js':'apple/FiestaNativa/App/motor/cometa.js'));
require(path.join(raiz,process.argv[2]?'diamante.js':'apple/FiestaNativa/App/motor/diamante.js'));
require(path.join(raiz,process.argv[2]?'farol.js':'apple/FiestaNativa/App/motor/farol.js'));
require(path.join(raiz,process.argv[2]?'kabuki-juegos.js':'apple/FiestaNativa/App/motor/kabuki-juegos.js'));
if(process.argv[2])require('../PruebaFluidez/album-completo.cjs')(G,texto);
const fuente=fs.readFileSync(path.join(__dirname,'repaso.js'),'utf8');
let S,falla,activos=0,probados=new Set(),lotes=[],modos={};
G._fzOpen=async pl=>{
  assert(G._fzShot);
  window.CARGANDO=true;
  const board={};
  S={pl,board,st:{s:board,retiros:new Map(),setScene(sc){this.s=sc;}}};
};
window.cargaFin=()=>{window.CARGANDO=false;};
G._fz=()=>S;
G._fzMinOn=(on,M)=>{
  activos+=on?1:-1;
  assert.equal(activos,on);
  G.FZ_CURM=M;
  if(on){
    assert.equal(S.st.s,S.board);
    S.st.setScene({});
  }else{
    G.FZ_CURPL=null;
    if(falla==='salida')throw Error('salida rota');
  }
};
for(const [i,nombre] of grupos.entries()){
  for(const [k,M] of Object.entries(G[nombre])){
    if(typeof M?.run!=='function')continue;
    M.run=partida=>{
      assert(!G._fzShot&&!window.CARGANDO);
      assert.equal(partida.pl,G.FZ_CURPL);
      assert.equal(M,G.FZ_CURM);
      const n=partida.pl.length;
      assert(partida.pl.every(p=>p.kind==='cpu'));
      if(falla==='vacío')return;
      if(falla==='duplicado')return [0,0,2,3];
      if(falla==='consola')console.error('fallo de cuadro');
      if(falla==='reloj')return new Promise(()=>{});
      if(falla==='premio')return NaN;
      if(falla==='equipo')return {win:2,sc:[0,1]};
      probados.add(nombre+' '+k);
      if(i===3){
        assert(M.sz.includes(partida.mode)&&partida.tcols.length===2);
        modos[partida.mode]=(modos[partida.mode]||0)+1;
        return k==='mikoshi'?{win:-1}:k==='estrellas'?{win:0,puntos:[2,1]}:{win:-1,sc:[2,2]};
      }
      assert.equal(n,[4,2,1][i]);
      return i===2?0:partida.pl.map((p,j)=>j);
    };
  }
}
const nativo=console.error;
async function lote(parte,lista='',error=''){
  falla=error;
  lotes=[];
  global.nDi=x=>lotes.push(x);
  let pendientes=0;
  const alarma=(f,ms)=>{
    if(ms===150000){pendientes++;if(error==='reloj')queueMicrotask(f);}
    else queueMicrotask(f);
    return ms;
  };
  const js=fuente.replace('DONDE','0').replace('PARTES','2').replace('LISTA',lista).replace('=PARTE )','='+parte+')');
  const ejecutar=new Function('setTimeout','clearTimeout','return '+js.slice(js.indexOf('(async')));
  const silencio=()=>{};
  console.error=silencio;
  try{
    await ejecutar(alarma,ms=>{if(ms===150000)pendientes--;});
    assert.equal(console.error,silencio);
    assert.equal(activos,0);assert.equal(pendientes,0);
  }finally{console.error=nativo;}
  return lotes.join('\n');
}
// El último paso del simulador debe reconocer los dos registros reales de
// este arnés y rechazar lotes cambiados o resultados incompletos.
function validarLote(r,i,n){
  const d=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'repaso-tv-'));
  const validar=(parte,texto)=>{
    fs.writeFileSync(path.join(d,'repaso.txt'),texto+'\n');
    const p=require('node:child_process').spawnSync('bash',
      [path.join(__dirname,'../PruebaFluidez/validar.sh'),d,String(parte)],{encoding:'utf8'});
    if(p.error)throw p.error;
    return p.status;
  };
  try{
    fs.writeFileSync(path.join(d,'ruletas.txt'),'RULETAS FIN\n');
    assert.equal(validar(i,r),0);
    // simctl con consola de Apple TV entrega CRLF, incluso en la última línea.
    const tv=r.split('\n').join('\r\n')+'\r';
    assert.equal(validar(i,tv),0);
    assert.equal(validar(i,tv.replace('REPASO FIN '+n,'REPASO FIN '+(n-1))),1);
    assert.equal(validar(i,tv+'\nKTV JS error\r'),1);
    assert.equal(validar(1-i,r),1);
    assert.equal(validar(i,r.replace('REPASO FIN '+n,'REPASO FIN '+(n-1))),1);
    assert.equal(validar(i,r.replace('36 de 36','35 de 36')),1);
    assert.equal(validar(i,r+'\nREPASO ROTO'),1);
  }finally{fs.rmSync(d,{recursive:true,force:true});}
}
(async()=>{
  for(let i=0;i<2;i++){
    pintados=0;
    const r=await lote(i);
    const n=i?47:48;
    assert.match(r,new RegExp('REPASO FIN '+n+' de '+n));
    assert.match(r,/REPASO ARCADE 36 de 36/);
    validarLote(r,i,n);
    assert.equal(pintados,72);
    console.log('Lote',i,lotes.find(x=>x.includes('ARCADE')));
  }
  assert.equal(probados.size,95);
  assert.deepEqual(modos,{'2v2':5,'3v1':11,'2v1':7});
  for(const fallo of ['vacío','duplicado','consola','reloj','premio','equipo','salida','desconocido']){
    const lista={equipo:'equipo ninja',premio:'premio filo',desconocido:'grupo inexistente'}[fallo]||'grupo carritos';
    const r=await lote(0,lista,fallo);
    assert.match(r,/REPASO ROTO/);
    assert.doesNotMatch(r,/REPASO FIN/);
  }
  console.log('BIEN: 95 fichas, 23 configuraciones de equipo y 8 fallos detectados. Partidas 3D pendientes del simulador.');
})().catch(e=>{console.error(e);process.exitCode=1;});
