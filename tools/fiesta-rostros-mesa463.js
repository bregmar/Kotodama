// node tools/fiesta-rostros-mesa463.js
// Señales del tablero: el dado, varios premios, dos respuestas de la mesa
// y la transición de regreso comparten el mismo reloj de la partida.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;
global.localStorage={};
let quieto=false;
global.matchMedia=()=>({matches:quieto});
global.K={games:{}};
class Nodo{
  constructor(){
    this.children=[];this.dataset={};this.classList=new Set();
    this.style={setProperty(){}};
    this.classList.remove=k=>this.classList.delete(k);
  }
  append(n){n.parent=this;this.children.push(n);}
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
  setAttribute(){}
}
global.document={createElement:()=>new Nodo()};
require('../fiesta-minis.js');
require('../fiesta-zancada.js');
const G=K.games;
const elenco=fs.readdirSync('img/fiesta/gestos458').filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5));
assert.equal(elenco.length,18);
const fuente=fs.readFileSync('fiesta.js','utf8');
const reglas=fs.readFileSync('games.css','utf8');
assert(reglas.includes('#fzov #fzhud .fz-stat.seal{opacity:1}'));
assert(reglas.includes('#fzov:not(.fp-viaje) #fzhud .fz-con-rostro>img'));
assert(fuente.includes("st.rostrosMesa?.marcar(i,celebra?'pleno':bajo?'corto':'avanza')"));
let ensayos=0;
for(const id of elenco)for(const hz of [30,60,120])for(quieto of [false,true]){
  const board={},st={s:board,upd:[],ahorro:true},caja=new Nodo();
  const pl=[id,'neko','tengu','hakuryu'].map(pj=>({c:{pj}}));
  const s={board,st,pl,ord:[0,2,1,3],mec:{caracter:[{saldo:-2}]}};
  G._fz=()=>s;
  const originales=pl.map(()=>{
    const card=new Nodo();caja.append(card);
    const base=new Nodo();card.append(base);return base;
  });
  function arrancar(){
    G.FZ_ROSTROS_MESA(s,caja);
    assert.equal(st.upd.length,1);
    for(const [i,card] of caja.children.entries()){
      assert.equal(card.children.length,2);
      assert.equal(card.children[0],originales[i]);
      assert(!card.classList.has('fz-con-rostro'));
      const imagen=card.children[1].children[0];
      imagen.naturalHeight=128;imagen.naturalWidth=768;imagen.onload();
      assert(card.classList.has('fz-con-rostro'));
    }
  }
  arrancar();arrancar();
  const marca=(i,n,otro)=>st.rostrosMesa.marcar(i,n,otro);
  const pose=i=>caja.children[i].dataset.actitud;
  function paso(seg){
    for(let i=0;i<Math.round(hz*seg);i++)st.upd[0](i/hz,1/hz);
  }
  marca(0,'turno');assert.equal(pose(0),'atento');
  marca(0,'prepara');marca(0,'corto');paso(.44);
  assert.equal(pose(0),'pena');
  assert.equal(pose(1),'reposo');
  assert.equal(pose(2),quieto?'reposo':'susto');
  paso(1.25);assert.equal(pose(0),'pena');
  marca(0,'gana',1);marca(1,'pierde',0);paso(.5);
  assert.equal(pose(0),'triunfo');assert.equal(pose(1),'pena');
  G.FZ_CURM={};paso(3);G.FZ_CURM=null;
  st.s={};paso(3);st.s=board;
  st.neo={};paso(3);st.neo=null;
  assert.equal(pose(0),'triunfo');assert.equal(pose(1),'pena');
  marca(0,'sello');assert.equal(pose(0),'triunfo');
  marca(0,'objeto');assert.equal(pose(0),'alegria');
  marca(0,'victoria');marca(0,'turno');assert.equal(pose(0),'triunfo');
  paso(2.35);assert.equal(pose(0),quieto?'triunfo':'alegria');
  paso(.5);assert.equal(pose(0),'reposo');
  // El sistema no se reinstala por cada moneda, tirada, ronda o premio.
  for(let n=0;n<25;n++){
    marca(n%4,'prepara');marca(n%4,n%2?'pleno':'avanza');paso(2.9);
  }
  assert.equal(st.upd.length,1);
  st.rostrosMesa.soltar();
  assert.equal(st.upd.length,0);assert(!st.rostrosMesa);
  caja.children.forEach((card,i)=>assert.deepEqual(card.children,[originales[i]]));
  ensayos++;
}
console.log(ensayos+' pruebas de tablero. 18 personajes, 30/60/120 Hz, 25 rondas de señales, pausas, compatibilidad Arcade y limpieza.');
