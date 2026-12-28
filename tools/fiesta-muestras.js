// Desde la raíz, node tools/fiesta-muestras.js. Cuenta muestras solicitadas,
// no la memoria física que cada navegador reserve para comprimirlas.
const assert = require('node:assert/strict'), fs = require('node:fs');
const win = {matchMedia:()=>({matches:false})};
new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
const src = fs.readFileSync('fiesta-look.js','utf8'), T=win.THREE;
const K={games:{}}, storage={};
new Function('window','K','localStorage',src.replace('const post = (r, movil = false) =>','const post = window.crear = (r, movil = false) =>'))(win,K,storage);
let w=1180,h=820,ratio=1,pases=0;
const r = {getDrawingBufferSize:s=>s.set(w,h),getPixelRatio:()=>ratio,
  setRenderTarget(){},render(){pases++;}};
const cam = new T.PerspectiveCamera(), escena = new T.Scene();
escena.userData.look=true;
const L = K.games.FZ_LOOK;
L.focus=7;
L.dofK=()=>1;
for(const off of [false,true]) {
  storage.kFzAhorro=off?'0':'1';
  const p=win.crear(r);
  let bajas=0;
  p.main.addEventListener('dispose',()=>bajas++);
  for (const [x,y,d,escala] of [[1180,820,1,1],[780,1688,2,1],[2145,1491,1.818,1],
      [2145,1491,1.818,.85],[1491,2145,1.818,.85],[1491,2145,1.818,1],
      [1491,2145,1,1],[2145,1491,1.818,1],[980,700,1,1]]) {
    w=x; h=y; ratio=d; p.escala=escala;
    pases=0;
    p.render(escena,cam);
    const ms=!off && d>1 ? 0 : 4;
    assert.equal(p.main.samples,ms);
    assert(p.main.depthBuffer && p.main.depthTexture);
    assert.equal(p.main.width,Math.round(w*escala));
    assert.equal(p.main.height,Math.round(h*escala));
    assert.equal(p.comp.uniforms.uPixel.value.x,ms ? 0 : 1/p.w);
    assert.equal(p.comp.uniforms.tD.value,p.main.depthTexture);
    assert.equal(pases,7);
    const base=bajas;
    for(let i=0;i<60;i++)p.render(escena,cam);
    assert.equal(bajas,base,'No se deben recrear destinos con un tamaño fijo');
  }
  const n=bajas;
  p.dispose();
  assert.equal(bajas,n+1);
}
console.log('18 configuraciones y 1080 cuadros estables con Three, modo clásico, giro y escala adaptativa.');
// Al plegar, rotar o escalar no se debe reactivar el destino HDR 4x.
storage.kFzAhorro='1';
const tactil=win.crear(r,true);
for(const [x,y,d] of [[844,390,1],[780,1688,2],[1180,820,1],[390,844,1]]){
  w=x;h=y;ratio=d;tactil.render(escena,cam);
  assert.equal(tactil.main.samples,0);
  assert.equal(tactil.comp.uniforms.uPixel.value.x,1/tactil.w);
}
tactil.dispose();
