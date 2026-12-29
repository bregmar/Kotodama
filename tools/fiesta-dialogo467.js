// node tools/fiesta-dialogo467.js
// Comprueba los fotogramas del juego sin necesidad de red ni de GPU.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
global.localStorage={};
let quieto=false,voz;
global.matchMedia=()=>({matches:quieto});
global.K={games:{FZK:{COLS:['#ffc','#ccc','#eed','#abc']}},VOZ:{
  intervencion:()=>voz,inflexionFrase:()=>.62
}};
class Elemento {
  constructor(){
    this.style={setProperty(){}};
    this.children=[];this.dataset={};this.classList=new Set();
    this.classList.remove=n=>this.classList.delete(n);
  }
  append(...nodos){for(const e of nodos){e.padre=this;this.children.push(e);}}
  remove(){const i=this.padre.children.indexOf(this);if(i>=0)this.padre.children.splice(i,1);}
  insertBefore(n){this.append(n);}
  setAttribute(){}
  querySelector(){return null;}
}
global.Image=class {
  decode(){
    assert(fs.existsSync(this.src));
    this.naturalHeight=128;this.naturalWidth=768;
    return Promise.resolve();
  }
};
const barra=new Elemento();
global.document={createElement:()=>new Elemento(),getElementById:()=>({querySelector:()=>barra})};
require('../fiesta-minis.js');
const G=K.games,lista=fs.readdirSync('img/fiesta/gestos458').filter(x=>x.endsWith('.webp')).map(id=>id.slice(0,-5));
assert.equal(lista.length,18);
const cara=fs.readFileSync('caras.js','utf8');
const fn= new Function('return (()=>{'+cara.slice(cara.indexOf('  const miradaViva ='),cara.indexOf('  function matizar('))+'return hablarConOjos})()')();
async function probar(id,hz){
  const st={s:{},upd:[],cierresMini:new Set()},caja=new Elemento();
  const pl=[id,id==='neko'?'tengu':'neko','kitsune','fenix'].map(pj=>({c:{pj}}));
  const s={st,board:st.s,pl};
  const paso=t=>{for(let k=0;k<Math.round(t*hz);k++)for(const f of st.upd)f(k/hz,1/hz);};
  for(const p of pl)caja.append(new Elemento());
  G._fz=()=>s;
  for(quieto of [false,true]){
    G.FZ_ROSTROS_MESA(s,caja);await Promise.resolve();
    const [a,b]=caja.children.map(e=>e.children[0].dataset);
    const r=st.rostrosMesa;
    for(let j=0;j<25;j++){
      voz={evento:'gesto',k:id};
      r.conversar(0,1,j%2?'reunion':'revancha');paso(.2);
      assert.equal(a.corte,quieto?undefined:j%2?'asombro':'esfuerzo');
      assert.equal(b.corte,quieto?undefined:'izquierda');
      voz.k=pl[1].c.pj;
      paso(.35);
      assert.equal(!!b.habla,!quieto);
      assert(!a.habla);
      voz=null;
      if(j%2){
        r.marcar(0,'pierde');
        assert(!b.corte&&!b.habla);
        paso(1.08);
        assert.equal(a.corte,quieto?undefined:'cierra');
      }
      paso(2.4);
      assert(!a.corte&&!b.corte&&!a.habla&&!b.habla);
    }
    // Compartir casilla en los 900 ms reservados para el saludo.
    r.marcar(0,'avanza');
    r.conversar(0,1,'llegada');paso(.22);
    assert.equal(!!a.habla,!quieto);
    paso(.35);assert.equal(!!b.habla,!quieto);
    r.marcar(1,'sello');paso(.05);assert(!a.habla&&!b.habla);
    r.soltar();assert.equal(st.upd.length,0);
    G.FZ_GRADERIA(st,G.FZ_MINI.daruma,pl);await Promise.resolve();
    const fila=barra.children[0];
    st.primerPlano.acento(0,'pena',true);paso(.59);
    assert.equal(fila.children[0].dataset.corte,quieto?undefined:'cierra');
    assert.equal(fila.children[1].dataset.corte,quieto?undefined:'izquierda');
    st.primerPlano.acento(1,'alegria',true);
    assert(!fila.children[1].dataset.corte);
    paso(.88);
    assert.equal(fila.children[1].dataset.corte,quieto?undefined:'alivio');
    paso(1.9);
    for(const e of fila.children)assert(!e.dataset.corte);
    for(const f of st.cierresMini)f();
    st.upd.length=0;st.cierresMini.clear();assert.equal(barra.children.length,0);
  }
  const hablar=fn(id);
  if(id==='hakuryu')return; // Controlador de hocico independiente.
  for(let i=0;i<3*hz;i++){
    const x=i<hz/2?1:0;
    const q=hablar(1/hz,x,.15,x,.5,i>hz&&i<hz*1.5?.86:0);
    for(const k of Object.values(q))assert(Number.isFinite(k)&&Math.abs(k)<1);
    if(i===Math.floor(.33*hz))assert(q.luz>.44);
    if(i===Math.floor(1.4*hz))assert(q.asombro>.10);
    if(i===3*hz-1)assert(q.luz<.01);
  }
}
(async()=>{
  for(const id of lista)for(const hz of [30,60,120])await probar(id,hz);
  console.log('18 personajes, 3 frecuencias y 2.700 conversaciones y 108 llegadas. Respuesta a la voz, interrupción, reacciones de juego y movimiento reducido.');
})().catch(e=>{console.error(e);process.exitCode=1;});
