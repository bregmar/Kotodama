// Comprueba todas las formas sin descargar retratos en un clon parcial.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const git = (...args) => require('node:child_process').execFileSync('git', args, {cwd: __dirname+'/..', encoding:'utf8'});
const window = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../arena-data.js'),'utf8'), {window, document:{body:{}}, K:{}});
const A = window.ARENA;
const archivos = new Set(git('ls-tree','-r','--name-only','HEAD','img/arena/expr').trim().split('\n'));
const formas = git('ls-tree','-r','--name-only','HEAD','img/arena3d').trim().split('\n').filter(s=>s.endsWith('.glb'));
assert(formas.length);
let dibujadas = 0;
for (const ruta of formas) {
  const [,sp,forma] = ruta.match(/^img\/arena3d\/(.+)(\d)\.glb$/);
  const c = {sp, f:Number(forma)};
  const caras = new Set();
  for (const gesto of ['atk','hurt','joy','tired']) {
    const url = A.face(c,gesto);
    if (url.startsWith('data:image/svg+xml')) {
      assert.match(decodeURIComponent(url.slice(url.indexOf(',')+1)),/^<svg .*<\/svg>$/s);
      dibujadas++;
    } else {
      assert.equal(url,'img/arena/expr/'+sp+forma+'_'+gesto+'.webp');
      assert(archivos.has(url), url);
    }
    caras.add(url);
  }
  assert.equal(caras.size,4,ruta);
}
for (const m of A.MINIONS) assert.equal(A.face({sp:m.id,f:2},'joy'),A.face({sp:m.id,f:0},'joy'));
console.log(formas.length+' formas, '+formas.length*4+' expresiones, '+dibujadas+' dibujadas en código.');
