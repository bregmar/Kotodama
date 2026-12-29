// node tools/fiesta-equipos-cierre.js
// Ejecuta los seis bucles con el Three.js de la aplicación. Sustituye DOM,
// sonido, modelos y reloj. No intenta probar la GPU ni la calidad del arte.
const fs = require('node:fs'), assert = require('node:assert/strict');
global.window = global;
require('../vendor/three.js');
const T = THREE, G = {}, K = {games:G}, nada=()=>{};
const vector=()=>new T.Vector3();
const ctx = new Proxy({},{get:()=>()=>({addColorStop:nada})});
const nodo=()=>({getContext:()=>ctx,style:{},appendChild:nada,remove:nada,replaceChildren:nada,querySelectorAll:()=>[nodo(),nodo()]});
const doc={createElement:nodo,getElementById:nodo};
const win={THREE:T, matchMedia:()=>({matches:false})};
const azar=Object.create(Math);
let semilla = 17;
azar.random=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
for(const nombre of ['minis3','equipos','eq-ninja','eq-kanabo','eq-daruma','eq-taue','eq-mikoshi','eq-kemari']) {
  const archivo=require.resolve('../fiesta-'+nombre+'.js');
  new Function('window','K','document','localStorage','Math',fs.readFileSync(archivo,'utf8'))(win,K,doc,{},azar);
}
const E=G.FZ_EQ;
const emitir=G.FZ_TRAZO;
const impactos=new Set();
let enCurso;
G.FZ_TRAZO=(st,pos,forma,color,radio,...resto)=>{
  assert(pos.toArray().every(Number.isFinite),enCurso);
  assert(Number.isFinite(radio)&&radio>0,enCurso);
  impactos.add(enCurso);
  emitir(st,pos,forma,color,radio,...resto);
};
E.pop=nada;
E.env=()=>null;
E.score=()=>({set:nada,finish:nada,rm:nada});
let boton;
E.tapPads=E.stickPads=(_,__,pulsar)=>{
  boton=pulsar;
  return {el:{},btns:{},off:nada,cd:nada,aviso:nada};
};
G.FZ_DARUMA=()=>new T.Group();
G.FZ_CPU=()=>2;
G.FZ_T=(n,v)=>v;
G.FZ_K=(n,k,v)=>v;
const tablero = () => ({
  cam:new T.PerspectiveCamera(45,1.45,.1,500), camAt:vector(), camT:vector(),camP:vector(),
  glow:null,upd:[],burst:nada,confetti:nada,
  newScene:()=>new T.Scene(),setScene(s){this.s=s;},
  tween(ms,fn) {
    const d=this.camAt.distanceTo(this.camP);
    for(let f=0;f<=40;f++) {
      fn(f/40);
      const actual=this.camAt.distanceTo(this.camP);
      assert(actual>=d*.89 && actual<=d*1.001);
    }
  }
});
const figuras=[];
G.FZK={img:nada,countdown:nada,turnTo:nada,tone:nada,COLS:['#fa1','#f88','#3fa','#aef'],
  sfx:{fan:nada,coin:nada,jump:nada,bump:nada},
  makeMon(i){
    const o=figuras[i]=new T.Group();
    o.userData.act=n=>{o.ultima=n;};
    return o;
  }
};
let fps;
G.FZM={clock:()=>({set:nada,rm:nada}),runLoop(st,paso){
  for(let i=1;i<=60*fps;i++){
    for(const actualizar of st.upd)actualizar(i/fps,1/fps);
    if(paso(i/fps,1/fps))return;
  }
  throw Error('Partida sin cierre');
}};
(async()=>{
  let n=0;
  for(const [nombre,juego] of Object.entries(G.FZ_TEAM)) for(const modo of juego.sz) {
    for(fps of [30,60]) {
      enCurso=nombre;
      figuras.length=0;
      const st=tablero();
      st.cam.aspect=fps===30?.72:1.45;
      const teams=modo==='2v2'?[[0,1],[2,3]]:modo==='3v1'?[[0,1,2],[3]]:[[0,1],[2]];
      const pl=teams.flat().map(c=>({name:'J'+c,c,kind:'cpu'}));
      const res=await juego.run({pl,teams,st});
      assert([-1,0,1].includes(res.win),nombre);
      assert(!st._fzGo && figuras.length===pl.length);
      for(const [i,o] of figuras.entries()){
        assert(o.position.toArray().every(Number.isFinite));
        if(o.ultima==='cheer')assert(res.win>=0 && teams[res.win].includes(i),nombre);
        if(nombre==='kanabo')assert.equal(o.position.y,0);
      }
      if(res.win>=0)assert(teams[res.win].some(i=>figuras[i].ultima==='cheer'),nombre);
      n++;
    }
  }
  assert.equal(n,18);
  assert.deepEqual([...impactos].sort(),Object.keys(G.FZ_TEAM).sort());
  // Construir situaciones límite al margen del azar de las partidas.
  G.FZ_CPU=()=>0;
  const ensayo=async(nombre,teams,guion)=>{
    const pl=teams.flat().map(c=>({name:'J'+c,c,kind:'human'}));
    G.FZM.runLoop=guion;
    return G.FZ_TEAM[nombre].run({pl,teams,st:tablero()});
  };
  const pares=[[0,1],[2,3]], contra=[[0,1,2],[3]];
  await ensayo('taue',pares,(_,paso)=>{
    const {P,own}=win._tuD;
    const mitad=(own.length-1)/2;
    for(const i of [0,2]) P[i].x=P[i].z=0;
    paso(.01,.01);
    assert.equal(own[mitad],-1,'Parcela disputada');
    P.reverse();
    paso(.02,.01);
    assert.equal(own[mitad],-1,'Cambiar el orden no decide la parcela');
    P[1].x=2;
    paso(.03,.01);
    assert.equal(own[mitad],0);
  });
  await ensayo('mamoru',contra,()=>{
    const {bags,Gd}=win._drD;
    bags.push({st:'in',r:1.2,a:0},{st:'in',r:2.6,a:0});
    boton(Gd.i,true);
    assert.equal(Gd.blocks,1);
    assert.equal(bags[0].st,'in');
    assert.equal(bags[1].st,'out');
  });
  await ensayo('kanabo',contra,(_,paso)=>{
    const p=win._kbD.P[0];
    p.y=.69; p.vy=2;
    paso(30,.01);
    assert(p.mon.position.y>.6);
  });
  assert.equal(figuras[0].position.y,0,'El salto debe terminar en el suelo');
  await ensayo('mikoshi',pares,(st,paso)=>{
    const {TM,tap}=win._mkD;
    TM[0].x=139.99; TM[0].v=5;
    paso(20,.1);
    assert(!st._fzGo);
    tap(2);
    assert.equal(TM[1].steps,0);
  });
  win.matchMedia=()=>({matches:true});
  const sinGiro=tablero();
  sinGiro.camP.set(0,4,7);
  const inicio=sinGiro.camP.clone();
  await E.cierre(sinGiro,[figuras[0]],500);
  assert(inicio.equals(sinGiro.camP));
  console.log('18 partidas simuladas. Seis juegos, nueve combinaciones de equipo, dos formatos y frecuencias.');
})().catch(e=>{console.error(e);process.exitCode=1;});
