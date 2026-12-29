// node tools/fiesta-contraste456.js
'use strict';
const assert=require('node:assert/strict');
function leer(archivo,desde,hasta,lista){
  const codigo=require('node:fs').readFileSync(require.resolve('../fiesta-minis'+archivo+'.js'),'utf8');
  const trozo=codigo.slice(codigo.indexOf(desde),codigo.indexOf(hasta,codigo.indexOf(desde)));
  return new Function(trozo+';return {'+lista+'};')();
}
const {ecoPapel}=leer('-vs','const rumboPapel','const remolinoPapel','ecoPapel');
const {rescateLuna}=leer('2','const luzDeLuna','const farolesDeLuna','rescateLuna');
const {apoyoArce,florece}=leer('-sumo','const arceActivo','const arceDohyo','apoyoArce,florece');
const {ensayarHielo,brakeGuide,scores,lockBrake,roll}=leer('-shinkansen','const OPEN =','const cab =','ensayarHielo,brakeGuide,scores,lockBrake,roll');
for(const a of [undefined,0,1,2,3,5])for(const b of [0,1,2,3,5])
  assert.equal(ecoPapel(a,b),Number((a===3||a===5)&&(b===3||b===5)));
const jinete={ultimoFallo:4,stun:0,pasos:4};
assert(rescateLuna(jinete,6));assert(!rescateLuna(jinete,7.36));
assert(!rescateLuna({...jinete,pasos:3},6));
assert(!rescateLuna({...jinete,stun:.1},6));
assert(!rescateLuna({...jinete,ultimoFallo:null},6));
for(const hz of [20,30,60,120]){
  const p={in:[0,0],mon:{position:{x:.2,z:.5}},v:{x:0,y:0},aim:null};
  let apoyos=0;
  for(let i=0;i<26*hz;i++){
    const t=i/hz;
    if(apoyoArce(t,p)){
      assert(!apoyoArce(t,{...p,dodge:.12}));
      assert(!apoyoArce(t,{...p,in:[1,0]}));
      apoyos++;
      p.defensa=florece(t);
    }
  }
  assert.equal(apoyos,4);
  for(const oro of [.27,.32])for(const t of [-.56,-.45,-.35,-.21,.36]){
    const q={x:-12,v:19};
    assert.equal(ensayarHielo(q,t,oro),t>=-.55&&t<=-oro);
    if(!ensayarHielo(q,t,oro))continue;
    q.ensayo=brakeGuide(19*t-19*19/16,19,8,oro);
    assert(!ensayarHielo(q,t,oro));
    const otra={...q};
    assert(lockBrake(q,q.ensayo));
    assert(lockBrake(otra,{x:0,t:0}));
    assert(!lockBrake(otra,q.ensayo));
    for(let j=0;j<hz*5;j++){if(!q.stop)roll(q,1/hz);if(!otra.stop)roll(otra,1/hz);}
    assert(q.stop&&otra.stop);
    assert.equal(scores(q.x),3);assert.equal(scores(otra.x),5);
  }
}
console.log('Rachas, recuperación, defensa y segundo intento en hielo correctos en cuatro cadencias.');
