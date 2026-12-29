// node tools/fiesta-retos455.js
// Ejecuta las reglas de la edición, sin WebGL, a distintas cadencias.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const leer = nombre => fs.readFileSync(require.resolve('../fiesta-'+nombre+'.js'),'utf8');
function tramo(nombre,desde,hasta) {
  const codigo=leer(nombre), a=codigo.indexOf(desde), b=codigo.indexOf(hasta,a);
  assert(a>=0 && b>a, nombre+' '+desde);
  return codigo.slice(a,b);
}
const G={};
vm.runInNewContext(leer('ediciones'),{K:{games:G}});
const {teatro,fichas}=G.FZ_EDICIONES;
const ids=[...Object.keys(fichas),'g:caballitos','d:avion','g:shinkansen','g:sumo'];
assert.equal(ids.length,74);
for(const id of ids) {
  const c={createLinearGradient:()=>({addColorStop(){}})};
  const {pasos}=teatro(id,{getContext:()=>c});
  assert.equal(pasos.length,3,id);
  assert.equal(new Set(pasos).size,3,id);
  assert(pasos.every(s=>s.trim()),id);
}

const {arceActivo,avisoArce,empujeArce}=vm.runInNewContext(
  tramo('minis-sumo','const arceActivo','const arceDohyo')+'({arceActivo,avisoArce,empujeArce})');
const {luzDeLuna,despegue,impulsoLuna,range,jumpHeight}=vm.runInNewContext(
  tramo('minis2','const luzDeLuna','const farolesDeLuna')+
  tramo('minis2','const drag = -Math.log(.6);','let follow = null, spread')+
  '({luzDeLuna,despegue,impulsoLuna,range,jumpHeight})');
const {rumboPapel,cargaPapel,valorPapel,corrientePapel}=vm.runInNewContext(
  tramo('minis-vs','const rumboPapel','const remolinoPapel')+
  '({rumboPapel,cargaPapel,valorPapel,corrientePapel})');
const {lucesFreno,brakeGuide,scores,roll,lockBrake,trenesDeNieve}=vm.runInNewContext(
  tramo('minis-shinkansen','const OPEN =','const cab =')+
  tramo('minis-shinkansen','const trenesDeNieve','MINI.shinkansen =')+
  '({lucesFreno,brakeGuide,scores,roll,lockBrake,trenesDeNieve})');

assert(impulsoLuna(2)>impulsoLuna(1));
assert.equal(impulsoLuna(3),impulsoLuna(2));
assert.equal(despegue(false),.62);
assert.equal(lucesFreno(-2,false),0);
assert.equal(lucesFreno(-1.4,false),1);
assert.equal(lucesFreno(-.4,false),2);
assert.equal(lucesFreno(.4,false),0);
let vuelos=0, trenes=0, saltos=0;
for(const hz of [20,30,60,120]) {
  const dt=1/hz;
  for(let i=0;i<26*hz;i++) {
    const t=i*dt;
    if(avisoArce(t)>0) {
      assert(!arceActivo(t));
      assert(Array.from({length:Math.ceil(1.2*hz)+1},(_,j)=>arceActivo(t+dt*j)).some(Boolean));
    }
  }
  for(const t of [2,8,14,20]) {
    assert(avisoArce(t-dt)>0 && !avisoArce(t));
    assert(empujeArce(t,{x:0,z:1.55}));
    assert(!empujeArce(t,{x:1.56,z:0}));
  }
  for(const v of [4.2,5,7,11,12.65]) {
    for(let f=22;f<=78;f++) {
      // El caso más temprano incluye una orden en espera y hasta un cuadro
      // de diferencia entre entrar en la ventana y ejecutar el salto.
      const tiempo=Math.min(despegue(true),f/100);
      const altura=jumpHeight(0,6.2,tiempo-(f>43?dt:0));
      assert(range(v,tiempo)>0 && luzDeLuna(altura));
      saltos++;
    }
  }
  for(const r of [0,1,2]) {
    for(const azar of [0,.25,.5,.75,1]) for(const demora of [0,.25,.5,1,1.75,2.25,2.75,3.25]) {
      const p={pow:0,ph:0}, meta=rumboPapel(r,azar);
      let perfecto=false;
      for(let i=0;i<hz*4;i++) {
        const f=corrientePapel(r,demora+i*dt);
        assert(f>1 && f<1.35);
        cargaPapel(p,dt,meta/f,true);
        if(valorPapel(16*Math.abs(p.pow*f-meta))===5) { perfecto=true;break; }
      }
      assert(perfecto,'Diana inalcanzable en vuelo '+r);
      vuelos++;
    }
    for(const oro of [.27,.32]) for(const dv of [-2,0,2]) {
      const R=trenesDeNieve[r], p={v:R.v+dv,x:-150};
      let indicaciones=0;
      for(let i=0;i<20*hz && !p.stop;i++) {
        roll(p,dt);
        if(p.target!=null)continue;
        const g=brakeGuide(p.x,p.v,R.A,oro);
        if(lucesFreno(g.t,Math.abs(g.t)<oro)===3){
          assert.equal(scores(g.x),5);
          assert(lockBrake(p,g));
          assert(!lockBrake(p,g));
          indicaciones++;
        }
      }
      assert.equal(indicaciones,1);
      assert(p.stop && scores(p.x)===5);
      trenes++;
    }
  }
}
console.log(ids.length+' guías, '+saltos+' saltos, '+vuelos+' vuelos, '+trenes+' trenes y cuatro ventanas de arce correctas.');
