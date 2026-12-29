// Verificar que el trazo queda en el retrato y desaparece antes de la sonrisa.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('fiesta-resultados.js','utf8');
const manpu=new Function('Math',src.slice(src.indexOf('const manpu ='),src.indexOf('const retratos ='))+'return manpu;')({sin:Math.sin,max:Math.max,min:Math.min,PI:Math.PI});
let pinceladas=0,cuadros=0;
for (const lado of [192,300,352]) for(const signo of [-1,1]) for(let estilo=0;estilo<4;estilo++){
  let pila=0,pos=0;
  const ctx=new Proxy({
    globalAlpha:1,
    save(){pila++;},
    restore(){assert(pila-->0);},
    translate(x,y){assert(x>.125*lado&&x<lado*.875&&y>.2*lado&&y<.6*lado);pos= Math.sign(x-lado*.5);},
    fill(){pinceladas++;},
    createLinearGradient(){return {addColorStop(){}};}
  },{get:(o,k)=>o[k]??((...a)=>a.forEach(v=>assert(Number.isFinite(v))))});
  const antes=pinceladas;
  for(let j=-5;j<103;j++){
    const t=j/60,a=pinceladas;
    ctx.globalAlpha=1;
    manpu(ctx,lado,{estilo,signo,demora:.078},t);
    assert.equal(pila,0);
    if(t<.235||t>1.075)assert.equal(a,pinceladas);
    if(a!==pinceladas)assert.equal(pos,-signo);
    cuadros++;
  }
  assert(pinceladas>antes);
}
console.log(cuadros+' cuadros de cuatro signos, tres tamaños, dos lados, sin estado residual.');
