// node tools/fiesta-premios-turno.js desde la raíz. Sin WebGL.
const fs = require('fs');
const src = fs.readFileSync('fiesta-minis-premio.js','utf8');
const flecha = fs.readFileSync('fiesta-solo-yabusame.js','utf8');
const gp = fs.readFileSync('gamepad.js','utf8');
const ids = 'shateki kingyo takoyaki kakigori yabusame suzu temizu mochimaki omikuji toro grulla bonsai shodo bandeja'.split(' ');
const basicos = ids.slice(0,9).concat('toro').filter(id=>id!=='omikuji');
function check(ok, msg) { if (!ok) throw new Error(msg); }
function section(code, from, to) {
  const a=code.indexOf(from), b=code.indexOf(to,a+1);
  check(a>=0 && b>a, from);
  return code.slice(a,b);
}

function direcciones() {
  const read=new Function('G', section(gp,'const ARW =','// ---------- el botón del control')+';return dirOf;')({});
  const nuevo=section(src,'if (PA) pad.btns.forEach','const LENS = [3, 4, 4, 5, 6]');
  const DIRS=[['◀'],['▲'],['▶'],['▼']];
  const pad={btns:DIRS.map(()=>({
    textContent:'',matches:()=>false,setAttribute(){},
    appendChild(el){ this.textContent+=el.textContent; }
  }))};
  check(pad.btns.every(b=>!read(b)),'el SVG sin texto no recibe la cruceta');
  new Function('PA','pad','document','DIRS',nuevo)(true,pad,{createElement:()=>({})},DIRS);
  check(pad.btns.map(read).join('')==='LURD','cuatro flechas de Grulla');
}

async function turnos() {
  const pl=Array.from({length:4},()=>({kind:'human',c:{pj:'neko'}}));
  const G={_fz:()=>({pl}),_fzCOLS:['rojo','azul','amarillo','verde'],GP:{playerOf:k=>k}};
  const previous=()=>false; G._gpOwn=previous;
  let observer, color, score, salir;
  const host={querySelector:()=>({style:{setProperty(k,v){check(k==='--c','propiedad');color=v;}}})};
  class Watch {
    constructor(callback){ this.callback=callback; }
    observe(el) { check(el===host,'contenedor'); observer=this; }
    disconnect(){ observer=null; }
  }
  const SOLO=Object.fromEntries(ids.map(id=>[id,{async run(S0,update,pad) {
    if (salir) throw Error('salir');
    const i=pl.indexOf(S0.pl[0]);
    observer?.callback();
    if(basicos.includes(id)) check(color===G._fzCOLS[i],id+' plaza '+i);
    else if(id==='bonsai' || id==='shodo') {
      check(G._gpOwn(i) && pad.read().x===i*.24,id+' mando propio');
    } else for(let j=0;j<4;j++) check(G._gpOwn(j)===(j!==i),id+' aislar controles');
    return score;
  }}]));
  const navigator={getGamepads:()=>pl.map((p,i)=>({buttons:[],axes:[i*.24,0],index:i}))};
  const body=section(src,'const mandoDe =','// ================= 7)')+
      section(src,'const plazaPremio =','// nombres cortos con chiste');
  new Function('G','SOLO','bot','navigator','window','MutationObserver','ov',body)(
    G,SOLO,()=>false,navigator,{MutationObserver:Watch},Watch,()=>host);
  for(const id of ids) for(const player of pl) {
    const game=SOLO[id];
    for(score of [.349,.35,.699,.7,1,0]) {
      color=G._fzCOLS[0];
      const r=await game.run({pl:[player]});
      check(r===score && !!(r && !game.ownEnd)===(score>=.35),id+' premio '+score);
      check(!observer && G._gpOwn===previous,id+' limpieza');
    }
    salir=true;
    let fallo;
    try { await game.run({pl:[player]}); } catch(e) { fallo=e.message; }
    check(fallo==='salir' && !observer && G._gpOwn===previous,id+' salida interrumpida');
    salir=false;
  }
}

async function yabusame() {
  const cierre=section(flecha,'const r = Math.min(1, (hits + perf * .25)','} };');
  const exec=new Function('hits','perf','N','C','act','sleep','hud','mon','return (async()=>{'+cierre+'})();');
  for(let hits=0;hits<=8;hits++) for(let perf=0;perf<=hits;perf++) {
    let action, banner;
    const score=await exec(hits,perf,8,{banner:b=>banner=b},(_,x)=>action=x,()=>{},{remove(){}},{});
    check((action==='cheer')===(score>=.35),'gesto del jinete');
    check(banner.includes(score>=.7?'Premio mayor':score>=.35?'Premio menor':'Sigue practicando'),'rótulo');
  }
}

async function esperaGrulla() {
  const espera=section(src,'const think = bot(S0) ? rnd(.45, .9)','// Una segunda lectura automática');
  for(const cpu of [true,false]) {
    const avisos=[],pistas=[];
    const script='let inp=null,open=true; const rival={acierto:p=>p},PF=null,st={},S0={},good=0,TOT=22,r=0,k=0,n=3,seq=[1];'+espera+'return {inp,open};';
    const exec=new Function('F','bot','premio','rnd','ri','memory','big','pad','return (async()=>{'+script+'})();');
    let fin;
    const F={runLoop(st,cb){for(let j=0;j<=500;j++) if(cb(j/60,1/60)){fin=j;break;}}};
    const big={firstChild:{}}, teclas=new Set(), pad={btns:[null,{classList:teclas}]};
    teclas.remove=teclas.delete;
    const q=await exec(F,()=>cpu,(_,txt)=>avisos.push(txt),()=>.5,()=>1,
      (k,ayuda)=>pistas.push([k,ayuda]),big,pad);
    check(pistas.length===(cpu?0:1) && !teclas.size,'pista única y recogida al cerrar');
    if (!cpu) check(pistas[0][0]===0 && pistas[0][1] && big.firstChild.textContent==='Pista del pliegue','pista correcta');
    check(!q.open && fin===(cpu?30:480),'límite de Grulla');
    check(avisos[0].endsWith('8 s') && (cpu?q.inp===1:avisos.at(-1).endsWith('0 s')),'cuenta atrás');
  }
}
function temizu() {
  const final=section(src,'if (rival && !busy && near() >= 0','});');
  const limite=section(src,'if (t >= 45) ready = false;', 'if (!busy) path');
  const prueba=new Function('t','busy','tap',
    'let ready=true; const rival={intenta:()=>true},near=()=>1,atGoal=true,dt=1,done=false;'+
    limite+'const guarded=()=>{if(ready)tap()};'+final.replaceAll('tap();','guarded();'));
  let n=0;
  check(!prueba(44.9,false,()=>n++) && n===1,'antes del cierre');
  check(prueba(45,false,()=>n++) && n===1,'cerrar antes de aceptar a la CPU');
  check(!prueba(45,true,()=>n++) && n===1,'dejar acabar la acción previa');
}
async function run() {
  temizu();
  direcciones();
  await turnos();
  await yabusame();
  await esperaGrulla();
  console.log('14 premios, 4 plazas, 6 puntuaciones. Grulla y 45 resultados de Flecha Veloz.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
