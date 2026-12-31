const assert=require('node:assert/strict');
global.window=global;global.K={games:{FZ_TEAM:{}}};
require('../apple/FiestaNativa/App/motor/diamante.js');
const motor=K.games.FZ_DIAMANTE;
let estado=354;
const rng=()=>((estado=Math.imul(1664525,estado)+1013904223>>>0)/2**32);
for(let i=0;i<4;i++){
  const t=[[0,1,2,3].filter(x=>x!==i),[i]];
  for(const k of [0,1,2])for(const captura of [true,false]){
    const a=motor.iniciar(t,()=>false,rng);
    while(a.win===null){
      assert(!a.pulsa(t[0][0]));a.tick(a.llega+(k-1)*.22);
      assert(a.pulsa(i));assert(!a.pulsa(i));a.tick(.01);
      assert.equal(a.zona,k);assert.equal(a.fase,'volar');
      a.mueve(t[0][k],Math.sign(a.meta));a.tick(a.vuelo);assert(!a.pulsa(t[0][(k+1)%3]));
      if(captura){assert(a.pulsa(t[0][k]));assert(!a.pulsa(t[0][k]))}
      a.tick(.26);assert.equal(a.captura,captura);a.tick(1.16);
    }
    assert.equal(a.win,Number(!captura));assert.equal(a.ronda,4);
  }
  const ausencia=motor.iniciar(t,()=>false,rng);
  for(let k=0;k<1500;k++)if(ausencia.tick(1/60))break;
  assert.equal(ausencia.win,0);
}
let victorias=0;
for(let k=0;k<100000;k++){
  const a=motor.iniciar([[1,2,3],[0]],()=>true,rng);
  for(let n=0;n<500;n++)if(a.tick(.12))break;
  assert.notEqual(a.win,null);assert(a.ronda<=7);victorias+=a.win;
}
assert(Math.abs(victorias-50000)<1100);
console.log('Diamante,',victorias,'victorias del bateador de 100 000. Tres calles y cuatro bateadores.');


// Las tres calles admiten la misma recepción en ambos sentidos. La sombra
// y el vuelo de un personaje no deben ampliar ni reducir su zona de captura.
for(const hz of [30,60,120])for(const sentido of [-1,1])for(const zona of [0,1,2]){
  for(const corre of [false,true]){
    const a=motor.iniciar([[1,2,3],[0]],()=>false,()=>.5);
    a.tick(a.llega+(zona-1)*.21);a.pulsa(0);a.tick(1/hz);
    a.meta=sentido*1.46;
    while(a.fase==='volar'){
      if(corre&&a.t>=.7)a.mueve(zona+1,sentido);
      if(a.t>=a.vuelo-.05)a.pulsa(zona+1);
      a.tick(1/hz);
    }
    assert.equal(a.captura,corre);
  }
}
