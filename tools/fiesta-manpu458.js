// Verificar que el trazo queda en el retrato y desaparece antes de la sonrisa.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('fiesta-resultados.js','utf8');
const {compasRetrato,emocionPodio,anclarSigno,manpu,caraPodio}=new Function(src.slice(src.indexOf('// Cada participante alterna'),src.indexOf('const retratos ='))+'return {compasRetrato,emocionPodio,anclarSigno,manpu,caraPodio};')();
// El gesto gana 1,5 s de lectura sin saltos ni fotogramas congelados.
for(let i=1;i<=3400;i++){
  const t=i/1000, gesto=compasRetrato(t);
  const delta=gesto-compasRetrato(t-.001);
  assert(delta>0 && delta<=.001001);
  if(t<=.30)assert.equal(gesto,t);
  if(t>=2.06)assert(Math.abs(gesto-t+1.5)<1e-9);
}
for(const pj of ['kappa','neko','tengu','samurai','hakuryu','fenix']){
  const p={c:{pj}},tipos=new Set();
  for(let i=0;i<8;i++)tipos.add(emocionPodio(p,false,false,{estilo:0}));
  assert.deepEqual(tipos,new Set([0,2,3,4,5,6]));
  assert.equal(emocionPodio(p,false,false,null),0);
}
assert.notEqual(caraPodio(5,'pierde'),'shock','no duplicar la gota');
const cara={sienes(a,b){Object.assign(a,{x:.28,y:0});Object.assign(b,{x:-.22,y:.12});}};
const ojo=()=>({project(){return this;}});
const marca={};
anclarSigno(marca,cara,null,ojo(),ojo());
assert.equal(marca.x,164.8);assert.equal(marca.y,150.4);
assert(marca.escala>1 && marca.angulo>0);
anclarSigno(marca,{},null,{},{});assert.equal(marca.escala,0);
manpu({},320,marca,.35,2);
// La gota ocupa la región superior o la inferior, incluso durante el
// rebote. Una zona libre de 14 unidades a cada lado del eje de ojos.
for(const tipo of [0,2])for(let i=0;i<60;i++){
  let paso=0,y=0;
  const g=new Proxy({globalAlpha:1,translate(x,b){if(++paso===2)y=b;},
    createLinearGradient(){return {addColorStop(){}};},
    scale(k){if(paso===2)assert((tipo===2?-y:y)-26*k>14);}
  },{get:(o,k)=>o[k]??(()=>{})});
  manpu(g,320,{estilo:0,signo:-1,demora:0,x:160,y:160,escala:1},i/60,tipo);
}
let pinceladas=0,cuadros=0;
for (const lado of [192,300,352]) for(const signo of [-1,1]) for(let tipo of [0,2,3,4,5,6])for(let estilo=0;estilo<4;estilo++){
  let pila=0,pos=0;
  const ctx=new Proxy({
    globalAlpha:1,
    save(){pila++;},
    restore(){assert(pila-->0);},
    translate(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));},scale(x,y){if(x!==y)pos=Math.sign(x);else if(!pos)pos=1;},
    stroke(){pinceladas++;},fill(){pinceladas++;},
    createLinearGradient(){return {addColorStop(){}};}
  },{get:(o,k)=>o[k]??((...a)=>a.forEach(v=>assert(Number.isFinite(v))))});
  const antes=pinceladas;
  for(let j=-5;j<103;j++){
    const t=j/60,a=pinceladas;
    ctx.globalAlpha=1;
    manpu(ctx,lado,{estilo,signo,demora:.078,x:164,y:153,escala:1.05,angulo:.1},t,tipo);
    assert.equal(pila,0);
    if(t<.218||t>1.075)assert.equal(a,pinceladas);
    if(a!==pinceladas)assert.equal(pos,-signo);
    cuadros++;
  }
  assert(pinceladas>antes);
}
console.log(cuadros+' cuadros de seis variantes, tres tamaños, dos lados, sin estado residual.');

// Reproducir la recuperación con los mismos controladores de la partida.
const control=fs.readFileSync('tools/fiesta-expresiones458.js','utf8');
const extraer=new Function('require',control.slice(0,control.indexOf('const escena=taller()'))+'return taller;');
const taller=extraer(require);
const consuelo=new Function(src.slice(src.indexOf('const consuelo ='),src.indexOf('// Cada participante alterna'))+'return consuelo;')();
const curva=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
let secuencias=0;
for(const id of Object.keys(taller().estado.miradaViva)){
  if(id==='buda'||id==='monje')continue; // Ojos cerrados en el modelo.
  for(let estilo=0;estilo<4;estilo++)for(const hz of [30,60,120]){
    const s=taller(),{cara,pupila,pesos}=s.crear(id), r={estilo,signo:1,demora:.06};
    let cerrado=0;
    for(let i=0;i<hz*3.5;i++){
      const t=compasRetrato(i/hz);
      consuelo(r,t,curva);
      s.avanzar(1/hz);
      cara.tick(1/hz,t<.88?['ilusion','sad','sad','angry'][estilo]:'smile',null,r);
      assert.equal(Math.abs(pupila.guino.value.x),0,'guiño en la derrota de '+id);
      if(pesos[0]>.98 && r.cerrar>.99)cerrado++;
    }
    assert(cerrado>=2 && r.cerrar===0,id+' cierra los dos ojos y los vuelve a abrir');
    if(id==='inoshishi'){
      for(const [tipo,adaptado] of [[2,8],[6,7],[0,0]]){
        cara.vigneta(tipo,.94,1);
        assert.equal(pupila.vigneta.value.x,adaptado);
      }
    }
    cara.dispose();secuencias++;
  }
}
assert.equal(secuencias,180);
console.log(secuencias+' secuencias de derrota sin guiños, incluida la recuperación. Dos variantes propias del jabalí.');
