// node tools/fiesta-claros.js. Verifica las diez paletas y los límites del pase final.
// Se usan las cámaras y texturas de Three con un renderizador sin GPU.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
global.window = global;
global.localStorage = {};
global.K = {games:{FZ_FX:{T:{value:5}}}};
global.matchMedia = () => ({matches:true});
require('../vendor/three.js');
const T=window.THREE;
let admitir = true;
const brocha = {
  createRadialGradient() { return {addColorStop(){}}; },
  fillRect(){}, drawImage(){}
};
global.document = {createElement:()=>({getContext:()=>admitir ? brocha : null})};
const src = fs.readFileSync(require.resolve('../fiesta-look.js'),'utf8');
vm.runInThisContext(src.replace('const post = (r, movil = false) =>', 'window.pruebaPost = (r, movil = false) =>').replace('P = post(r)', 'P = window.pruebaPost(r)'));
const L = K.games.FZ_LOOK;
const r = {getDrawingBufferSize:s=>s.set(1180,820),setRenderTarget(){},render(){this.pases++;}};
const s = new T.Scene(), cam = new T.PerspectiveCamera(45,1180/820,.1,400);
s.userData.look=1;
s.userData.solTerreno = new T.Vector2(.6,-.32);
L.dofK=()=>1;
const p=pruebaPost(r), u=p.comp.uniforms;
const paletas=new Set();
for (const id of ['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka','nara','shibuya','kasuga','zojoji']) {
  s.userData.paisaje=id;
  L.focus=9;
  r.pases=0;
  p.render(s,cam);
  assert.equal(r.pases,7);
  assert(u.uClaro.value[3]>0);
  assert(u.uRasante.value>=.66);
  p.escala=.85;p.render(s,cam);assert.equal(u.uRasante.value,0);p.escala=1;
  assert.equal(u.uFase.value,0);
  paletas.add(u.uClaro.value.join());
}
assert.equal(paletas.size,10);
let retiradas=0;
const tex=u.tDosel.value;
assert.equal(tex.image.width,128);
tex.addEventListener('dispose',()=>retiradas++);
L.focus=27;
p.render(s,cam);
assert.equal(u.uClaro.value[3],0);
L.focus=10;
s.userData.solTerreno=null;
p.render(s,cam);
assert.equal(u.uClaro.value[3],0);
assert.equal(u.tDosel.value,tex);
p.dispose();
assert.equal(retiradas,1);
admitir=false;
const q=pruebaPost(r);
s.userData.solTerreno = new T.Vector2(.1, .3);
q.render(s,cam);
assert.equal(q.comp.uniforms.uClaro.value[3],0);
q.dispose();
console.log('Diez paletas, movimiento reducido, retirada al alejar, sin lienzo y liberación correctos.');
