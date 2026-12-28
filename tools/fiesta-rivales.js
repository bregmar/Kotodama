// node tools/fiesta-rivales.js
// Mismo marcador que el tablero, pagos en varias tandas y espera sin pulsaciones.
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
global.matchMedia=()=>({matches:false});
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games, T=THREE;
const ids='neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda hakuryu'.split(' ');
function mesa(id,hz) {
  const board=new T.Group(), sonidos=[], citas=[], n=ids.indexOf(id);
  const participantes=[];
  const pl=[12,14,8,6].map((f,i)=>{
    const g=new T.Group(), pj=ids[(n+i)%ids.length];
    g.position.set(i%2?.83:-.83,0,i>=2?-1.62:0);
    g.rotation.y=i%2?-.52:.52;
    g.userData.pj=pj;
    board.add(g);
    participantes.push(G.FZ_ENCUENTRO(g,pj));
    return {obj:g,f,lan:1};
  });
  const s={pl,board,st:{s:board},round:2,cur:0};
  G.FZ_OIDO={evento:t=>sonidos.push(t),gesto:()=>citas.push(ahora)};
  const roles=pl.map(()=>new Map());
  let ahora=1000;
  const pasar=(seg,libre=true)=>{
    let salida;
    for(let i=0;i<Math.round(hz*seg);i++){
      ahora+=1000/hz;
      salida=participantes.map((p,j)=>{
        const r=p.espera(s,libre,ahora);
        if (!r) return;
        if(!roles[j].has(r.rol))roles[j].set(r.rol,ahora);
        for(const k of ['giro','alto','lado','brazo','codo','alegria','parpado','decision','pausa','asombro','pecho','palmas']) {
          assert.ok(Number.isFinite(r[k]),id+' '+r.rol+' '+k);
        }
        if(r.lejos)assert.equal(r.giro,0);
        assert.ok(Math.abs(r.alto)<=.19 && Math.abs(r.lado)<=.16);
        return {...r};
      });
    }
    return salida;
  };
  pasar(.24);
  return {s,pl,pasar,sonidos,citas,roles};
}
for(const hz of [30,60,120]) {
  const firmas=new Set();
  for(const id of ids) {
    const {s,pl,pasar,sonidos,citas,roles}=mesa(id,hz);
    for(const f of [13,14,15,16]){pl[0].f=f;pasar(.08);}
    assert.deepEqual(sonidos,[]);
    const saludo=pasar(.91);
    assert.deepEqual(sonidos,['remontada']);
    assert.deepEqual(saludo.map(r=>r.rol),['remonta','cede','testigo','testigo']);
    assert.equal(saludo[1].vecino,pl[0].obj);
    assert.ok(roles[0].get('remonta')<roles[1].get('cede'));
    assert.ok(roles[1].get('cede')<roles[2].get('testigo'));
    assert.notEqual(roles[2].get('testigo'),roles[3].get('testigo'));
    firmas.add(['alto','lado','brazo','codo','alegria'].map(k=>saludo[0][k].toFixed(4)).join());
    pasar(4.15);
    // El gasto de las monedas precede al sello en la misma compra.
    pl[1].f=0; pasar(.09); pl[1].lan=2;
    const vuelta=pasar(.88);
    assert.equal(vuelta[1].rol,'remonta');
    assert.equal(vuelta[0].rol,'cede');
    assert.ok(vuelta[1].decision>.39);
    assert.deepEqual(sonidos,['remontada','remontada']);
    assert.deepEqual(pl.map(p=>p.f),[16,0,8,6]);
    assert.ok(citas.length<=1);
    s.st.free=true;
    assert.ok(pasar(.05).every(x=>!x));
  }
  assert.equal(firmas.size,18);
  // No anunciar victoria al empatar o por una compra del líder.
  const a=mesa('neko',hz);
  a.pl[0].f=14; a.pasar(.9); a.pl[1].f=8; a.pasar(1.6);
  assert.deepEqual(a.sonidos,[]);
  const b=mesa('neko',hz);
  b.pl[0].f=17; b.pasar(.6,false); b.pl[0].f=12; b.pasar(.9,false); b.pasar(1.5);
  assert.deepEqual(b.sonidos,[]);
  const c=mesa('kodama',hz);
  for(let i=1;i<c.pl.length;i++)c.pl[i].obj.position.z=-13*i;
  c.pasar(4.6);
  assert.equal(c.citas.length,0);
  assert.equal(new Set(c.roles.slice(1).map(r=>r.get('espera'))).size,3);
  const salida=mesa('monje',hz);
  salida.s.lobby={slots:salida.pl.map(p=>p.obj.position)};
  salida.pl.forEach(p=>p.out=true);
  salida.pasar(4.9);
  assert.ok(salida.roles.slice(1).every(r=>r.has('espera')));
  const d=mesa('kitsune',hz);
  d.pasar(1.7);
  assert.ok(d.roles[2].has('testigo') && d.roles[3].has('testigo'));
  d.s.fastCpu=true; d.pl[0].f=15;d.pasar(6);
  d.s.fastCpu=false;d.pasar(1);
  assert.deepEqual(d.sonidos,[]);
}
console.log('18 perfiles a 30/60/120 Hz, adelantamiento, revancha, testigos, espera, empates e interrupciones.');
