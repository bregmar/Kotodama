// node tools/fiesta-complices.js
// Reproducir el tablero, incluidas las interrupciones, sin esperar al reloj real.
const assert=require('node:assert/strict'), vm=require('node:vm');
const fuente=require('node:fs').readFileSync(require.resolve('../fiesta.js'),'utf8');
const observar=fuente.slice(fuente.indexOf('const miradas ='),fuente.indexOf('const pjMon ='));
let ahora=100, voz, reducir=false;
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:reducir});
global.K={games:{},VOZ:{intervencion:()=>voz}};
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games,T=THREE;
const ids='neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda hakuryu'.split(' ');
function mesa(id,hz=60) {
  const board=new T.Group(), sonidos=[];
  board.rotation.y=1.6;
  board.scale.setScalar(.78);
  const ficha=(pj,x,alto)=>{
    const g=new T.Group();
    g.position.set(x,0,0);
    g.rotation.y=-Math.sign(x)*.63;
    g.userData.pj=pj;
    g.userData.h=1.4;
    const ojos=p=>g.localToWorld(p.set(0,alto,.03));
    if (pj==='hakuryu') Object.assign(g.userData,{flyer:true,retrato:ojos});
    else g.userData.ojosMundo=ojos;
    board.add(g);
    return g;
  };
  const a=ficha(id,-.84,.77),b=ficha(id==='neko'?'kappa':'neko',.84,1.32);
  const S={cur:0,round:4,st:{s:board},board,pl:[{obj:a},{obj:b}]};
  const motor=vm.runInNewContext(observar+'\n({observar,relevos})',{
    G,K,S,localStorage,matchMedia,performance:{now:()=>ahora}
  });
  G.FZ_OIDO={gesto(s,i,j){assert.equal(s,S);sonidos.push([i,j]);}};
  const mira=motor.observar(a,id), eco=motor.observar(b,b.userData.pj);
  const avanzar=(seg,libre=true)=>{
    let x,y;
    for(let i=0;i<Math.round(hz*seg);i++) {
      ahora+=1000/hz;
      x=mira?.(1/hz,libre); y=eco?.(1/hz,true);
    }
    return [x,y];
  };
  return {a,b,S,avanzar,sonidos};
}
for(const hz of [30,60,120]) {
  const firmas=new Set();
  for(const id of ids) {
    const {avanzar,sonidos,a,b}=mesa(id,hz);
    avanzar(1.1);
    assert.deepEqual(sonidos,[]);
    const [x,y]=avanzar(.65);
    const r=x.recibe, t=y.recibe;
    assert.ok(r.complice && t.complice && r.vecino===b && t.vecino===a,id);
    assert.ok(x.vistaX>0 && y.vistaX<0 && x.vistaY>0 && y.vistaY<0,id);
    assert.ok(t.asombro>r.asombro && r.alegria>0,id);
    assert.equal(r.sorpresa,undefined); // reservado a premios
    for(const n of [r,t]) for(const k of ['giro','alto','lado','brazo','codo','alegria','asombro','duda']) assert.ok(Number.isFinite(n[k]),id+'/'+k);
    firmas.add([r.brazo,r.codo,r.alto,r.alegria].map(x=>x.toFixed(3)).join());
    assert.deepEqual(sonidos,[[0,1]]);
    assert.ok(avanzar(1.4).every(v=>!v.recibe));
    avanzar(4.2);
    assert.equal(sonidos.length,1);
    avanzar(2.6);
    assert.deepEqual(sonidos,[[0,1],[1,0]]);
  }
  assert.equal(firmas.size,ids.length);
}
for (const cortar of [
  ({a})=>a.userData.gaze=1, ({S})=>S.st.free=true, ({S})=>S.cur=1,
  ({b})=>b.visible=false, ({S})=>S.fastCpu=true,
  ()=>G.FZ_CURM='mini', ()=>global.kPause={paused:true}, ()=>voz={k:'neko',evento:'auch'}
]) {
  const m=mesa('neko');
  assert.ok(m.avanzar(1.8)[0].recibe.complice);
  cortar(m);
  assert.ok(m.avanzar(.08).every(v=>!v.recibe?.complice));
  voz=G.FZ_CURM=global.kPause=null;
}
for(const bloquear of [
  ({b})=>b.visible=false,({b})=>b.position.x=8,({a})=>a.rotation.y=-1,({S})=>S.pl[1].out=true,
  ({a})=>a.userData.aparta={},({a})=>a.userData.ride=true,({S})=>S.st.free=true
]) {
  const m=mesa('neko');
  bloquear(m);
  m.avanzar(2.6);
  assert.equal(m.sonidos.length,0);
}
reducir=true;
assert.equal(mesa('neko').avanzar(2)[0],undefined);
console.log('18 gestos distintos a 30, 60 y 120 Hz con contacto visual, turnos, prioridades y movimiento reducido.');
