// node tools/fiesta-actuacion.js
// Comprueba la continuidad de las expresiones sin necesitar un render WebGL.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const caras=require('../img/fiesta/caras.json').pj;
const ids=Object.keys(caras);
const win={};
const fuente=fs.readFileSync(require.resolve('../caras.js'),'utf8');
new Function('window','localStorage',fuente.replace(
  'const actuar =','const actuar = window.actuar ='))(win,{});
assert.equal(ids.length,16);
assert.equal(win.actuar('otro'),undefined);
const claves=['win','focus','sad','wow','smile','cry','effort','happy','hurt','shock','ilusion','angry'];
const limites={alto:.38,giro:.2,lado:.31,pata:1.38,codo:1.24,oreja:1.4,mira:.15,brillo:1.3,risa:1.11,pena:1,ceja:1};
const firmas=new Set();
let muestras=0,salto=0,diferencia=0;
for(const id of ids) {
  let referencia;
  for(const hz of [120,60,30]){
    const actuar=win.actuar(id);
    const estado=actuar(0,'idle',0,0,false);
    assert.notEqual(estado,win.actuar(id)(0,'idle',0,0,false));
    const puntos=[];
    for(const clave of [...claves,'idle']){
      const cuadros=hz*(clave==='idle'?1.3:.4);
      for(let i=1;i<=cuadros;i++){
        // El siguiente estado interrumpe el gesto en curso.
        const anterior={...estado};
        const r=actuar(1/hz,clave,i/hz,.15,true);
        assert.equal(r,estado);
        for(const k in limites){
          const v=r[k], delta=Math.abs(v-anterior[k]);
          assert(Number.isFinite(v) && Math.abs(v)<=limites[k],id+' · '+clave+' · '+k+' '+v);
          if(k==='lado'||k==='alto'||k==='giro'){
            salto=Math.max(salto,delta);
            assert(delta<.201,id+' · transición de cabeza');
          }
        }
        if(i%(hz/10)===0)puntos.push(r.alto,r.lado,r.giro);
        muestras++;
      }
    }
    for(const n of Object.values(estado))assert(Math.abs(n)<.00001,id+' · gesto persistente');
    if(!referencia){
      referencia=puntos;
      firmas.add(puntos.slice(0,12).map(v=>v.toFixed(3)).join('/'));
    }
    assert.equal(referencia.length,puntos.length);
    for(let i=0;i<puntos.length;i++)diferencia=Math.max(diferencia,Math.abs(referencia[i]-puntos[i]));
    const izquierda=win.actuar(id),derecha=win.actuar(id);
    for(let i=1;i<=hz/5;i++){
      const a=izquierda(1/hz,'wow',0,-.45,false);
      const b=derecha(1/hz,'wow',0,.45,false);
      assert(a.giro<0 && b.giro>0 && a.mira<0 && b.mira>0,id+' · orientación');
    }
  }
}
assert(diferencia<.065,'Diferencia entre tasas de refresco '+diferencia);
assert.equal(firmas.size,ids.length);
console.log({perfiles:firmas.size,gestos:claves.length,muestras,salto,diferencia});
