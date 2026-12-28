// node tools/fiesta-circuito.js · Pruebas sin WebGL de Sōmen, Barriles y Gomi.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
function tramo(id, inicio, fin) {
  const src = fs.readFileSync(require.resolve('../fiesta-minis-' + id + '.js'), 'utf8');
  const a = src.indexOf(inicio), b = src.indexOf(fin, a);
  assert(a >= 0 && b > a);
  return src.slice(a, b);
}
const nada = () => {};
const P = [{sc:0,stun:0,total:{},result:{},food:{},stars:{},tag:{dataset:{},firstElementChild:{style:{}},toggleAttribute:nada,removeAttribute:nada},mon:{userData:{},position:{clone:nada}}}];
const avisos = [];
const G = {FZ_OIDO:{marcador:filas=>avisos.push(filas[0].sc)}};
let azar = 103;
const ri = max => ((azar = (Math.imul(azar,1664525) + 1013904223) >>> 0) / 4294967296 * max) | 0;
const {siguiente, elegir, evaluar, cerrar, pieza, recupera} = vm.runInNewContext(
  tramo('somen', 'const types =', 'for (let i = 0; i < n; i++)') +
  tramo('somen', 'const items =', 'const hud =') +
  tramo('somen', 'let cerrado = false, round = -1', 'const off = F.pads2') +
  '({siguiente:next,elegir:choose,evaluar:score,cerrar:()=>{cerrado=true},pieza:()=>({type,target,windowS}),recupera:stun})',
  {ri,P,G,humans:1,st:{burst:nada},window:{},C:{tone:nada},act:nada,counter:{},label:{},remaining:{style:{}},
    orderBox:{dataset:{},removeAttribute:nada,querySelectorAll:()=>[]}, sides:[0,1].map(()=>({classList:{add:nada,remove:nada}}))}
);
const p = P[0];
for (const k of ['oro','chile','men','wasabi']) p.food[k] = {};
let segundos = 2, suma = 0;
for (let j=0;j<30;j++) {
  siguiente(j);
  const {type,target,windowS} = pieza();
  assert(windowS < segundos); segundos = windowS;
  assert.equal(target, ['chile','wasabi'].includes(type) ? 1 : 0);
  const fallo = j===7 || j===8;
  const final = fallo ? 1-target : target;
  if(j%2===0) {
    elegir(0,1-final);
    elegir(0,final);
    assert.equal(p.corregido,true);
    elegir(0,1-final); // Una segunda corrección no mueve el cuenco.
  } else {
    elegir(0,final);
    cerrar();
    elegir(0,1-final); // Una vez pasada la marca tampoco se puede cambiar.
    assert.equal(p.corregido,false);
  }
  assert.equal(p.side,final); assert.equal(p.mon.userData.lean,.1);
  evaluar();
  if (j===3) {
    assert.equal(p.escudo,true);
    assert.match(p.result.textContent,/Escudo/);
    assert(p.tag.firstElementChild.style.boxShadow);
  }
  if (j===7) {
    assert.equal(p.stun,0);
    assert.equal(p.escudo,false);
    assert.equal(p.racha,0);
    assert.equal(p.tag.firstElementChild.style.boxShadow,'');
    assert.equal(p.result.textContent,'¡Salvo!');
  } else if (j===8) {
    assert.equal(p.stun,2);
    assert.equal(p.racha,0);
    assert.equal(p.tag.dataset.racha,undefined);
    recupera(p,0);
  } else suma += type === 'oro' ? 2 : 1;
  assert.equal(p.sc,suma);
  assert.equal(avisos.length,j+1);
  assert.equal(avisos[j],suma);
}
assert.equal(p.racha,21);
const atleta = {y:0,vy:0,stun:0};
const salto = vm.runInNewContext(tramo('taru','const jump =','const off = C.pads') + 'jump',
  {P:[atleta],st:{_fzGo:true},C:{sfx:{jump:nada}}});
salto(0); assert.equal(atleta.vy,6.6);
atleta.y=.25; atleta.vy=-.1; salto(0); assert(!atleta.reserva);
atleta.vy=-4; salto(0); assert(atleta.reserva);
atleta.y=0; salto(0); assert.equal(atleta.vy,6.6); assert(!atleta.reserva);
const recolector = {k:0,combo:0,pts:0,review:[],mon:{userData:{}},br:{},bl:{}};
const vector = {clone(){return this;},setY(){return this;}};
for (const b of [recolector.bl,recolector.br]) b.position=vector;
const separar = vm.runInNewContext(tramo('grupo2','const sort = (i, side)','const bote =') + 'sort',
  {run:true,P:[recolector],C:{sfx:{lose:nada},tone:nada},act:nada,st:{burst:nada,tween:()=>({then:nada})},tags:{place:nada,set:nada}});
for (const retry of [false,true]) {
  recolector.item={s:{position:vector,rotation:{}},it:{r:true},retry};
  separar(0,0);
  separar(0,0);
}
assert.equal(recolector.review.length,1);
assert.equal(recolector.review[0].due,2);
assert.equal(recolector.pts,-2);
console.log('30 alimentos, racha y recuperación, reserva del salto y repaso único correctos');
