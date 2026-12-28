// node tools/fiesta-retos452.js · física de las cuatro ediciones y rotación.
'use strict';
const assert = require('node:assert/strict');
const leer = f => require('node:fs').readFileSync(f+'.js','utf8');
global.window=global;
global.localStorage={};
global.K={games:{}};
global.document={createElement:()=>({}),head:{appendChild(){}}};
require('../fiesta-boards.js');
require('../fiesta-como.js');
const G=K.games;
G.FZ_MINI={sumo:{},caballitos:{},shinkansen:{},prueba:{}};
G.FZ_DUEL={avion:{}};
const ss={st:{}}, E=G.FZ_ESTACION;
G._fz=()=>ss;
for(const m of [G.FZ_DUEL.avion,G.FZ_MINI.sumo,G.FZ_MINI.caballitos,G.FZ_MINI.shinkansen]){
  E.elegir(ss,m);
  const primera=E.actual(m);
  ss.mec=JSON.parse(JSON.stringify(ss.mec));
  E.elegir(ss,m);
  assert.notEqual(!!E.actual(m),!!primera);
  E.elegir(ss,m);
  assert.equal(E.actual(m),primera);
  localStorage.kFzVariantes='1';
  E.elegir(ss,m);
  const especial=E.actual(m);
  for(const pad of [null,'xbox']){
    G.FZ_GPFAM=()=>pad;
    assert(G.FZ_COMO_HTML(m).includes(especial.meta));
    assert.equal(G.FZ_PISTA(m).consejo,especial.pista);
    assert.equal(E.actual(m),especial);
  }
  localStorage.kFzVariantes='0';
  E.elegir(ss,m);
  assert(!E.actual(m));
  assert(!G.FZ_COMO_HTML(m).includes(especial.meta));
  delete localStorage.kFzVariantes;
}
E.elegir(ss,G.FZ_MINI.prueba);
assert.equal(ss.st.edicion,null);

// Reutilizar las fórmulas de partida sin importar los motores 3D.
function tramo(f,a,b){
  const src=leer('fiesta-minis'+f), i=src.indexOf(a), j=src.indexOf(b,i);
  assert(i>=0 && j>i);
  return src.slice(i,j);
}
const papel=tramo('-vs','const rumboPapel =','const remolinoPapel');
const {rumboPapel,valorPapel,cargaPapel,corrientePapel}=new Function(papel+'return {rumboPapel,valorPapel,cargaPapel,corrientePapel}')();
const tren=tramo('-shinkansen','const OPEN =','const cab =')+tramo('-shinkansen','const trenesDeNieve','MINI.shinkansen =');
const {roll,brakeGuide,cruzarMarca,trenesDeNieve,scores}=new Function(tren+'return {roll,brakeGuide,cruzarMarca,trenesDeNieve,scores}')();
for(const hz of [20,30,60,120]){
  const dt=1/hz;
  for(const turno of [0,1,2]){
    for(const azar of [0,.5,1])for(const espera of [0,.65,1.75,2.7]){
      const p={ph:0,pow:0}, meta=rumboPapel(turno,azar);
      let cerca=false;
      for(let i=0;i<hz*3;i++){
        const factor=corrientePapel(turno,i*dt+espera);
        assert(factor>1 && factor<1.35);
        cargaPapel(p,dt,meta/factor);
        if(valorPapel(16*Math.abs(p.pow*factor-meta))===5)cerca=true;
      }
      assert(cerca,'La franja perfecta debe ser alcanzable en cada vuelo');
    }
    const {v,A}=trenesDeNieve[turno], p={x:-150,v};
    for(let i=0;i<hz*20&&!p.stop;i++){
      roll(p,dt);
      const guia=brakeGuide(p.x,p.v,A,.2);
      if(cruzarMarca(p,guia,0,A,.2)){
        assert(!cruzarMarca(p,guia,0,A,.2));
        assert.equal(scores(p.target),5);
      }
    }
    assert(p.stop && Math.abs(p.x)<.01);
  }
}
const {arceActivo,empujeArce}=new Function(tramo('-sumo','const arceActivo','const arceDohyo')+'return {arceActivo,empujeArce}')();
for(const t of [2,8,14,20]){
  assert(!arceActivo(t-.01));
  assert(empujeArce(t,{x:.6,z:1.4}));
  assert(!empujeArce(t,{x:1.3,z:1.2}));
  assert(!arceActivo(t+2.7));
}
assert(!arceActivo(21));
const luzDeLuna=new Function(tramo('2','const luzDeLuna','const farolesDeLuna')+'return luzDeLuna')();
assert(luzDeLuna(1) && !luzDeLuna(.85));
console.log('Ediciones, alternancia, táctil, mando, remolinos, nieve, arces y faroles correctos');
