// node tools/fiesta-equilibrio-tv.cjs directorioExportado 500 2 estatuas esquinas temari guino kanabo mamoru ninja
// Escenas con Three sin GPU. Cada muestra usa la misma semilla en todas las dificultades.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const raiz=process.argv[2];
const leer = nombre => fs.readFileSync(path.join(raiz,nombre+'.js'),'utf8');
global.window = global;
require(process.cwd()+'/vendor/three.js');
const T = THREE, G = {}, K = {games:G}, nada = ()=>{};
const ctx = new Proxy({},{get:()=>()=>({addColorStop:nada})});
const nodo = ()=>({getContext:()=>ctx,style:{},remove:nada,querySelectorAll:()=>[nodo(),nodo()]});
const doc = {createElement:nodo,getElementById:nodo}, win = {THREE:T,matchMedia:()=>({matches:false})};
const azar = Object.create(Math);
let seed;
azar.random = ()=>((seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
for (const n of ['equipos','eq-ninja','eq-kanabo','eq-taue','eq-daruma']) {
  new Function('window','K','document','localStorage','Math',leer('fiesta-'+n))(win,K,doc,{},azar);
}
const src=leer('fiesta');
new Function('G',src.slice(src.indexOf('const LVL = [['),src.indexOf('G.FZK = { localRect')))(G);
const E = G.FZ_EQ;
E.pop = nada;
E.cierre = (st,grupo,ms,terminar)=>{
  const mazo = st.s.getObjectByName('kanabo');
  if (!mazo) return;
  for (let i=0;i<=30;i++) terminar(i*ms/30000);
  const caja = new T.Box3().setFromObject(mazo);
  assert(Math.abs(caja.min.y)<1e-5 && caja.min.x>1.8);
};
E.env = ()=>null;
E.score = ()=>({set:nada,finish:nada,rm:nada});
E.stickPads = ()=>({el:{},btns:{},off:nada,cd:nada,aviso:nada});
G.FZ_DARUMA = ()=>new T.Group();
G.FZK = {img:nada,countdown:nada,turnTo:nada,tone:nada,COLS:['#fa1','#f88','#3fa','#aef'],
  sfx:{fan:nada,coin:nada,jump:nada,bump:nada},makeMon:()=>new T.Group()};
async function partida(nombre,modo,aspecto,nivel,bucle) {
  const st = {
    cam:new T.PerspectiveCamera(45,aspecto,.1,500), camAt:new T.Vector3(), camT:new T.Vector3(), camP:new T.Vector3(),
    glow:null, upd:[], burst:nada, confetti:nada, newScene:()=>new T.Scene(), setScene(s){this.s=s;}
  };
  G.FZM = {clock:()=>({set:nada,rm:nada}),runLoop:bucle};
  const teams = modo==='2v2' ? [[0,1],[2,3]] : modo==='3v1' ? [[0,1,2],[3]] : [[0,1],[2]];
  const pl = teams.flat().map(c=>({name:'J'+c,c,kind:'cpu',lvl:nivel-1}));
  const r = await G.FZ_TEAM[nombre].run({pl,teams,st});
  assert([-1,0,1].includes(r.win) && !st._fzGo);
  assert(!win._njD && !win._kbD && !win._tuD && !win._drD);
  return r;
}

new Function('K',leer('fiesta-eq-oni'))(K);
(async()=>{
let n=Number(process.argv[3]||100);const nivel=Number(process.argv[4]||2);
for(const j of process.argv.slice(5)){
 let a=0,otro=0;
 for(let k=0;k<n;k++){
   seed=71491+Math.imul(k,33181);
   let r;
   if(G.FZ_MASCARAS.modos.includes(j)){
     const M=G.FZ_MASCARAS;
     const s=M.iniciar(j,Array.from({length:4},()=>({kind:'cpu',lvl:nivel-1})),[[0,1,2],[3]],azar.random);
     for(let l=0;l<4800&&!s.fin;l++)M.avanzar(s);
     assert(s.fin);r=M.resultado(s);
   }else r=await partida(j,'3v1',1.7777,nivel,(_,paso)=>{
      for(let f=1;f<3000;f++)if(paso(f/60,1/60))return;
      throw Error('reloj');
   });
   a+=r.win===1;otro+=r.win===-1;
 }
 console.log(j,nivel,a,n,otro);
}
})().catch(e=>{console.error(e);process.exitCode=1});
