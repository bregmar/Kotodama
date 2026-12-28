// Desde la raíz, node tools/fiesta-barniz.js
// Los materiales usan el Three del juego. La compilación se prueba en WebGL.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('../vendor/three.js');
const T = window.THREE;
const leer = nombre => fs.readFileSync(require.resolve('../fiesta-'+nombre+'.js'),'utf8');
const modo = activo => {
  const K = {games:{}}, ajustes = {kFzBarniz:activo?'1':'0'};
  const document = {createElement:()=>({getContext:()=>null})};
  new Function('window','K','localStorage','document',leer('look'))(window,K,ajustes,document);
  return K.games.FZ_LOOK;
};
const L = modo(true);
assert.equal(modo(false).barniz('sensoji'),null);
assert.equal(L.barniz('fuera'),null);
const paletas = new Set(), programas = new Set();
const escena = new T.Scene(), st={s:escena,cam:new T.PerspectiveCamera(),camAt:new T.Vector3()};
escena.userData.solTerreno = new T.Vector2(.57,.36);
const lk=L.attach(st);
let uniforme;
for (const id of ['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka','nara','shibuya','kasuga','zojoji']) {
  const aplicar = L.barniz(id);
  let paleta, claro;
  for (const canto of [true,true,false,false]) {
    const m = new T.MeshStandardMaterial();
    aplicar(m,canto);
    programas.add(m.customProgramCacheKey());
    const sh={uniforms:{},fragmentShader:'#include <opaque_fragment>'};
    m.onBeforeCompile(sh);
    const u=sh.uniforms;
    assert.equal(sh.fragmentShader.includes('float metal ='),canto);
    assert.equal(sh.fragmentShader.includes('float curva ='),!canto);
    assert.equal(sh.fragmentShader.split('#include <opaque_fragment>').length,2);
    assert(!/texture|NaN|undefined/.test(sh.fragmentShader));
    assert.equal(u.uLacaSol,uniforme||u.uLacaSol);
    assert.equal(u.uLacaCielo,paleta||u.uLacaCielo);
    assert.equal(u.uLacaLuz,claro||u.uLacaLuz);
    uniforme=u.uLacaSol;
    paleta=u.uLacaCielo;
    claro=u.uLacaLuz;
    assert.equal(paleta.value.length,3);
    assert([...paleta.value,...claro.value].every(v=>Number.isFinite(v)&&v>=0&&v<=1));
    m.dispose();
  }
  paletas.add(paleta.value.join());
}
assert.equal(paletas.size,10);
assert.equal(programas.size,2);
for(let i=0;i<45;i++)lk.frame(1/60,1);
const sol=uniforme.value;
assert(Math.abs(Math.hypot(...sol.slice(0,3))-1)<1.e-5 && sol[3]>.95);
L.set(false);lk.frame(1/60,1);
assert.equal(sol[3],0);
lk.dispose();
console.log('Diez cielos, dos variantes, un sol compartido y respaldo sin barniz.');
