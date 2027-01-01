'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
global.K={games:{}};global.window=global;
for(const f of ['arcade','arcade-pista'])require(path.resolve(process.argv[2],'fiesta-'+f+'.js'));
const R=K.games.FZ_ARCADE;
function probar(id,boton,fin,n=2){
  const a=R.simular(id,Array.from({length:n},()=>({kind:'humano'})),31);
  for(let k=1;k<=Math.round(fin*60);k++){
    const entrada=a.p.map(q=>({a:!!boton(k,q)}));
    a.avanzar(1/60,entrada);
    for(const q of a.p)assert.equal(q.puntos,a.p[0].puntos,'mismas oportunidades');
  }
  return a.p[0];
}
for(const n of [2,3,4]){
  const tiro=k=>k<=50;
  assert.equal(probar('campanas',tiro,2.99,n).puntos,3);
  assert.equal(probar('campanas',k=>tiro(k)||k===86,2.99,n).puntos,5);
  assert.equal(probar('campanas',k=>tiro(k)||k===59,2.99,n).puntos,2);
  assert.equal(probar('campanas',k=>k<=36,2.99,n).puntos,1);
  assert.equal(probar('campanas',()=>true,24,n).puntos,0);
  assert.equal(probar('campanas',()=>false,24,n).puntos,0);
}
assert.equal(probar('eco',k=>k===71,2.3).puntos,3);
assert.equal(probar('eco',k=>k===25||k===72,2.3).puntos,0);
assert.equal(probar('eco',()=>true,21).puntos,0);
const doble=probar('eco',(k,q)=>q.s===2&&q.atento&&!q.pulsado&&q.sig===0&&k>=350,6.98);
assert(doble.puntos<=3);
function imitar(mantener){
  const a=R.simular('eco',[{},{}],31);
  const g=R.pincel({save(){},restore(){},translate(){},fillRect(){},strokeText(){},fillText(s){
    if(s==='¡Tú!'||s==='¡Otra vez!')encendido=true;
  }});
  let encendido=false,previo=false;
  while(!a.fin&&a.t<6.95){
    const pulsa=encendido||mantener&&previo;
    a.avanzar(1/60,[{a:pulsa},{a:pulsa}]);
    previo=pulsa;encendido=false;
    if(a.p[0].s===2)a.dibujar(g);
  }
  return a.p[0].puntos;
}
assert.equal(imitar(false),7);
assert.equal(imitar(true),3);
console.log('Bronce y ecos · guardar, arriesgar, fallo, eco doble, pulsación mantenida y paridad correctos');
