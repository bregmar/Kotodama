// node tools/fiesta-duelos.js · Reglas de los duelos sin reloj real ni GPU.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
global.window = global;
require('../vendor/three.js');
const TH = global.THREE;
const noop = () => {};
function fixture(file, start, end, result, env) {
  const src = fs.readFileSync(require.resolve('../fiesta-minis' + file + '.js'), 'utf8');
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, start);
  return vm.runInNewContext(src.slice(a,b) + '\n' + result, env);
}

// Dos jugadores con el mismo personaje, en distinto orden al tablero.
// El atributo src sigue identificando a la persona en el mando remoto.
const controls = [0,1].map(i => {
  const face = {src:'jugador-'+i}, label = {};
  return {face, label, dataset:{}, querySelector:sel => sel.startsWith('img') ? face : label,
    style:{setProperty(key, value) { this[key] = value; }}};
});
const make = fixture('3','G.FZ_AVISO_DUELO =','// Un único intento','G.FZ_AVISO_DUELO', {
  G:{}, document:{getElementById:()=>true,querySelectorAll:()=>controls},
  X:()=>({pjCut:k=>k+'.webp', COLS:['rojo','azul','verde']})
});
const player = () => ({kind:'human',c:{pj:'neko'}});
const table = {pl:[player(),{kind:'cpu'},player()]};
const duel = Object.create(table); duel.pl = [table.pl[2],table.pl[0]];
const notify = make(duel);
notify(0,'¡MEN!','ya'); notify(1,'Falta','alto');
assert.equal(controls[0].style['--c'],'verde');
assert.equal(controls[1].style['--c'],'rojo');
assert.equal(controls[0].face.src,'jugador-0');
assert.equal(controls[0].face.srcset,'neko.webp');
assert.equal(controls[1].label.textContent,'Falta');
duel.pl = [table.pl[1],table.pl[0]];
make(duel)(1,'¡Golpea!','ya');
assert.equal(controls[0].label.textContent,'¡Golpea!');

// Daruma, incluso en la última pieza, debe dar margen al menos a cuatro
// cuadros a 30 Hz sin conceder aciertos fuera del verde.
const {ok,val} = fixture('3','const val = p =>','let done = true;', '({ok,val})',{});
for (const hz of [30,60,120]) for (let level=0;level<5;level++) {
  let consecutive=0;
  for (let j=0;j<hz;j++) {
    const p = {ph:(j/hz-.5)*(3+.5*level)};
    assert(val(p) >= 0 && val(p) <= 1);
    assert.equal(ok(p),val(p) > .415 && val(p) < .585);
    if (ok(p)) consecutive++;
  }
  assert(consecutive/hz >= .13);
}

// Rodear una linterna de frente o por sus dos flancos sin atravesarla.
const {move,around} = fixture('-vs2','const move = (p, dt, spd)','const chase = async','({move,around})',
  {OBS:[{x:0,z:0,r:.55}],R:5,C:{turnTo:noop}});
for (const hz of [30,60,120]) for (const z of [-.4,0,.4]) {
  const p = {x:-2.8,z,mon:new TH.Group(),cpu:2};
  for (let frame=0;frame<hz*4;frame++) {
    const length = Math.hypot(2.8-p.x,z-p.z);
    if (length < .3) break;
    p.ix = (2.8-p.x)/length; p.iz = (z-p.z)/length;
    around(p); move(p,1/hz,2.65);
    assert(Math.hypot(p.x,p.z) >= .899999);
  }
  assert(Math.hypot(2.8-p.x,z-p.z) < .3);
}

// Un frijol no puede golpear al próximo ocupante ni sumar dos veces.
async function masks() {
  const visibleOni = fixture('-vs','const visibleOni =','const abrirShoji =','visibleOni',{});
  const window = {kind:'oni',open:1,sesgo:0,g:new TH.Group(),face:new TH.Group()};
  const p = {wins:[window],mon:new TH.Group(),h:new TH.Group(),pts:0,stun:0,cool:0};
  const {hit,flights} = fixture('-vs','const flights = new Set();','const windows =','({hit,flights})',{
    visibleOni, run:true,P:[p], G:{}, TH, mesh:(g,m)=>new TH.Mesh(g,m), Mt:()=>new TH.MeshBasicMaterial(),
    sc:new TH.Scene(), st:{tween:async (ms,f)=>f(1),burst:noop}, rnd:()=>0, act:noop,
    tags:{set:noop,place:noop}, C:{tone:noop,sfx:{lose:noop}}
  });
  for (const sesgo of [0,.58,-.86]) {
    window.sesgo=sesgo;
    window.open=sesgo?.64:0;
    hit(0,0); window.open=1;
    await Promise.all(flights);
    assert.equal(p.pts,0);assert.equal(p.stun,0);assert.equal(window.kind,'oni');
    p.cool=0;
  }
  hit(0,0); p.cool=0; hit(0,0);
  await Promise.all(flights);
  assert.equal(p.pts,1); assert.equal(window.pending,false); assert.equal(flights.size,0);
  p.cool=0; window.kind=null; window.open=0;
  hit(0,0); window.kind='good'; window.open=1;
  await Promise.all(flights);
  assert.equal(p.pts,1); assert.equal(p.stun,0);
  p.cool=0; window.spin=.5; hit(0,0);
  await Promise.all(flights);
  assert.equal(p.pts,1); assert.equal(p.stun,0);
  p.cool=0; window.spin=0; hit(0,0);
  await Promise.all(flights);
  assert.equal(p.pts,0); assert(p.stun > 0);
}

// La respuesta pendiente a un amago no pertenece a la señal siguiente.
let frame, hits=0;
const flags = fixture('-hata','let cueId = 0;', 'const press = (i, s)', '({cpuPress,advance:()=>cueId++})',
  {F:{runLoop:(st,fn)=>{frame=fn;}}, st:{}, P:[{}], playing:true, fake:true, press:()=>hits++});
flags.cpuPress(0,()=>1,300);
assert.equal(frame(.12),false);
flags.advance();
assert.equal(frame(.38),true); assert.equal(hits,0);
flags.cpuPress(0,()=>1,300);
assert.equal(frame(.32),true); assert.equal(hits,1);
masks().then(()=>console.log('Duelos OK · mandos, ventanas de golpe, linternas, máscaras y amagos'));
