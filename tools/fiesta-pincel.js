// node tools/fiesta-pincel.js
'use strict';
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync('fiesta-minis-premio.js','utf8');
const { KJ, notaShodo, pincelShodo, samp } = new Function(
  src.slice(src.indexOf('const KJ ='),src.indexOf('SOLO.shodo =')) +
  'return {KJ,notaShodo,pincelShodo,samp};'
)();
let series=0;
for (const [ch,,,trazos] of KJ) {
  for (const guia of trazos) {
    const inverso=guia.slice().reverse();
    assert.equal(notaShodo(guia,guia),1,ch);
    assert.equal(notaShodo(guia,inverso),0,ch);
    assert.equal(notaShodo(guia,[guia[0],guia[0]]),0,ch);
    assert(notaShodo(guia,[...guia,...inverso,...guia])<.7,ch);
    for (const hz of [30,60,120]) {
      const puntos=samp(guia,1/hz).map(([x,y],k)=>[x+.009*Math.sin(k),y+.013*Math.cos(k)]);
      const tinta=pincelShodo(puntos);
      assert.deepEqual(tinta[0],puntos[0]);
      assert.deepEqual(tinta.at(-1),puntos.at(-1));
      assert(notaShodo(guia,puntos)>.94,ch);
      series++;
    }
  }
}
console.log(series,'trazos con temblor y pruebas de dirección, longitud, extremos y repaso correctos.');
