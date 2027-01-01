// Ejecutar con los guiones de Apple TV exportados. Geometrías reales y
// reloj controlado para recorrer tanto las cesiones como la vía rápida.
'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict');
const win={};
new Function('window','self',fs.readFileSync(__dirname+'/../../../vendor/three.js','utf8'))(win,win);
const T=win.THREE;
async function prueba(coste,cancelar){
  let estilos=0, ahora=0, cuadros=0, visto=0;
  const doc={
    head:{appendChild(){estilos++}},
    body:{appendChild(){assert.equal(st.s.children.length,1);visto++}},
    getElementById:id=>id==='fzd-css'&&estilos>0,
    createElement:()=>({remove(){},addEventListener(k,f){if(k==='pointerdown')f()}})
  };
  const st={s:new T.Scene(),camP:new T.Vector3(1,3,4),camAt:new T.Vector3(),cam:{aspect:1.78},glow:new T.CanvasTexture({}),upd:[]};
  const pl={obj:new T.Group()},s={pl:[pl],st},G={_fz:()=>s,FZK:{}};
  const pulso=f=>{
    assert.equal(st.s.children.length,0);
    if(++cuadros===cancelar)st.dead=true;
    f();
  };
  new Function('window','K','document','nReloj','requestAnimationFrame',
    fs.readFileSync('fiesta-dados.js','utf8'))(win,{games:G},doc,()=>ahora+=coste,pulso);
  const r=await G.FZ_DADOS.dragon({i:0,vals:[2,2,2],th:{dragon:'jade'}});
  assert.equal(estilos,1);assert.equal(st.upd.length,0);assert.equal(st.s.children.length,0);
  assert.equal(cuadros,cancelar||(coste?5:0));assert.equal(visto,cancelar?0:3);assert.equal(!!r,!cancelar);
}
(async()=>{await prueba(0);await prueba(6);for(let i=1;i<=5;i++)await prueba(6,i);
 console.log('Dragón · montaje continuo y por tramos, salidas en los cinco cortes sin escena parcial.');})();
