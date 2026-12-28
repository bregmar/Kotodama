// node tools/fiesta-matcha.js · cuatro fases del juego real, con reloj y controles simulados.
const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window=global;
require('../vendor/three.js');
const T=THREE, nada=()=>{};
const fuente=fs.readFileSync(require.resolve('../fiesta-minis-matcha.js'),'utf8');
const ctx=new Proxy({}, {get:()=>()=>({addColorStop:nada})});
const caja=()=>({
  getContext:()=>ctx, style:{setProperty:nada}, dataset:{}, classList:{toggle:nada},
  firstChild:{},lastElementChild:{},querySelector:caja,querySelectorAll:()=>[],appendChild:nada
});

async function prueba(humanos,corte=0) {
  let capas=0, teclas=0, fase=0, entrada, pulsos=0, inicio=0;
  const pl=Array.from({length:4},(_,i)=>({c:{pj:'pj'+i},kind:humanos.includes(i)?'human':'cpu'}));
  const doc={
    createElement:caja, querySelectorAll:()=>humanos.map(caja),
    getElementById:()=>({appendChild(el){capas++;el.remove=()=>capas--;}})
  };
  const pads=(jugadores,fn)=>{
    assert.equal(jugadores,pl);
    entrada=fn; teclas++;
    return ()=>{assert.equal(teclas,1);teclas--;};
  };
  const C={
    COLS:['#f00','#00f','#0f0','#ff0'], tone:nada, ac:nada, sfx:{coin:nada,hit:nada,fan:nada},
    makeMon:()=>new T.Group(), pads:(ps,tipo,fn)=>pads(ps,fn), countdown:nada, banner:nada
  };
  const G={
    FZK:C,FZ_P:()=>1,FZ_CPU:p=>p.kind==='cpu'?2:0,FZ_K:(nivel,k,x)=>x,FZ_MONK:()=>new T.Group(),FZ_FIT:nada,
    FZ_COMPAS(jugadores){
      assert.equal(jugadores,pl); inicio++;
      return i=>{assert(humanos.includes(i));pulsos++;};
    },
    FZM:{
      floor:nada,grid2:()=>false,slot:(st,i)=>[i,0],pads2:pads,drum:nada,
      rankBy:(n,pts)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>pts(b)-pts(a)),
      primeros:orden=>orden.slice(0,1),
      runLoop(st,paso){
        fase++;
        assert.equal(capas,1);assert.equal(teclas,1);
        if(fase===corte)throw Error('interrupción simulada');
        for(let i=1;i<=600;i++){
          for(const j of humanos){
            if(fase===1 || fase===2 && i===207 || fase===3 && i%18===0) entrada(j);
            if(fase===4) entrada(j,(i-1)%2);
          }
          if(paso(i/60,1/60))return;
        }
        assert.fail('Fase sin fin');
      }
    }
  };
  const st={glow:null,cam:new T.PerspectiveCamera(),camP:new T.Vector3(),camT:new T.Vector3(),
    newScene:()=>new T.Scene(),setScene(sc){this.s=sc;},look:nada,burst:nada,tween:(ms,fn)=>fn(1)};
  new Function('K','document','setTimeout','innerHeight',fuente)({games:G},doc,fn=>fn(),820);
  const partida=G.FZ_MINI.matcha.run({pl,st});
  if(corte) await assert.rejects(partida,/interrupción simulada/);
  else {
    assert.deepEqual((await partida).slice().sort(),[0,1,2,3]);
    assert.equal(pulsos>0,humanos.length>0);
  }
  assert.equal(inicio,1); assert.equal(fase,corte||4);
  assert.equal(capas,0); assert.equal(teclas,0);
}
(async()=>{
  for(const grupo of [[],[1,3],[0,1,2,3]])await prueba(grupo);
  for(let f=1;f<=4;f++)await prueba([0],f);
  console.log('Matcha · CPU, turnos mixtos, cuatro personas y cuatro interrupciones sin controles residuales.');
})().catch(err=>{console.error(err);process.exitCode=1;});
