// node tools/fiesta-familias.js
// Pruebas sin dependencias externas, red ni perfil real.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const leer = nombre => fs.readFileSync(require.resolve('../' + nombre + '.js'), 'utf8');
const humano = pid => ({ kind:'human', pid });
const cpu = lvl => ({ kind:'cpu', lvl });
const mesa = { pl:[cpu(2), humano('A'), cpu(1), humano('B')] };

function mandos() {
  const pad = (index, familia) => ({
    index, familia, axes:[0,0], buttons:Array.from({length:17}, () => ({ pressed:false }))
  });
  const uno = pad(0,'ns'), dos = pad(1,'ps');
  let lista = [uno,null,dos], jug = [1,3];
  const previo = () => false;
  const G = { _fz:() => mesa, _gpOwn:previo,
    GP:{ playerOf:k => jug[k], famOf:p => p.familia } };
  const ctx = { K:{games:G}, navigator:{getGamepads:() => lista}, document:{getElementById:() => true} };
  const src = leer('fiesta-minis-vs2').replace('const mandosDuelo =', 'G.probar =');
  vm.runInNewContext(src, ctx);
  const caja = {isConnected:true}, acciones = [];
  const duelo = G.probar({pl:[mesa.pl[3],mesa.pl[1]]}, caja, (...v) => acciones.push(v));
  assert.equal(G._gpOwn(0),false);
  assert.equal(G._gpOwn(3),true);
  // Al conectar, el botón que abrió la pantalla no envía una respuesta.
  uno.buttons[0].pressed = true;
  duelo.leer();
  assert.deepEqual(acciones.splice(0), [[1,'ns',-1,false],[0,'ps',-1,false]]);
  uno.buttons[0].pressed = false;
  duelo.leer();
  acciones.length = 0;
  uno.buttons[12].pressed = true;
  dos.axes = [.01,.72];
  duelo.leer();
  assert.deepEqual(acciones.splice(0), [[1,'ns',0,false],[0,'ps',2,false]]);
  dos.axes = [.61,.64];
  duelo.leer();
  dos.axes = [0,.44];
  duelo.leer();
  assert.equal(acciones.length,0);
  dos.buttons[0].pressed = true;
  duelo.leer(); duelo.leer();
  assert.deepEqual(acciones.splice(0), [[0,'ps',-1,true]]);
  lista = [uno];
  duelo.leer();
  assert.deepEqual(acciones.splice(0), [[0,null,-1,false]]);
  lista = [uno,dos];
  duelo.leer();
  assert.deepEqual(acciones.splice(0), [[0,'ps',-1,false]]);
  caja.isConnected = false;
  assert.equal(G._gpOwn(3),false);
  duelo.cerrar();
  assert.equal(G._gpOwn,previo);
  assert.equal(G.probar({pl:[cpu(2),cpu(1)]},caja),undefined);
  assert.equal(G.probar({pl:[{...humano('r'),dev:'red'},cpu(1)]},caja),undefined);
}

function fichas() {
  const G = { FZ_MINI:{}, FZ_DUEL:{}, FZ_TEAM:{}, FZ_SOLO:{} };
  const ctx = { K:{games:G} };
  const equipos = leer('fiesta-equipos');
  vm.runInNewContext('const G = K.games;'+equipos.slice(equipos.indexOf('G.FZ_COMO = Object.assign'), equipos.lastIndexOf('})();')), ctx);
  vm.runInNewContext(leer('fiesta-como'), ctx);
  const registros = { g:G.FZ_MINI, d:G.FZ_DUEL, s:G.FZ_SOLO, e:G.FZ_TEAM };
  const consejos = new Set();
  for (const k of Object.keys(G.FZ_COMO)) {
    const [tipo,id] = k.split(':');
    const M = registros[tipo][id] = {};
    const pista = G.FZ_PISTA(M);
    assert.ok(pista?.habilidad && [1,2,3].includes(pista.nivel), k);
    assert.ok(pista.consejo.length <= 74, k);
    assert.ok(!consejos.has(pista.consejo), k);
    consejos.add(pista.consejo);
  }
  assert.equal(consejos.size,75);
  const formatos=Object.values(registros).flatMap(reg => Object.values(reg));
  for(const clave of ['g:patio','g:pulso','g:impulso','g:shuriken','e:estrellas','g:filo','d:filo','s:filo','e:ecos','e:estatuas','e:esquinas','e:temari','e:guino']){
    const [tipo,id]=clave.split(':');
    formatos.push(registros[tipo][id]={});
  }
  assert.equal(formatos.length,88);
  assert.equal(G.FZ_PISTA({}),undefined);
  G.FZ_GPMAP = {'d:kaze':{a:true}, 'd:maneki':{b:['A']}};
  for (const fam of ['ns','ps','xb','gen','']) {
    G.FZ_GPFAM = () => fam;
    for(const M of formatos){
      const gesto=G.FZ_PRIMER_GESTO(M);
      assert.match(gesto,/class="fz-gesto"/,G.FZ_COMO_KEY(M));
      assert.doesNotMatch(gesto,/undefined|\{[A-Z]+\}/);
      if(!G.FZ_COMO[G.FZ_COMO_KEY(M)])continue;
      assert.doesNotMatch(G.FZ_COMO_HTML(M), /undefined|\{[A-Z]+\}/);
    }
    for (const M of [G.FZ_DUEL.maneki,G.FZ_DUEL.kaze]) {
      assert.equal(G.FZ_COMO_HTML(M).includes('cruceta'),!!fam);
      assert.equal(G.FZ_COMO_CONTROLES(M).includes('Solo táctil'),!fam);
    }
  }
}

async function ayuda() {
  const pl = [humano('A'),cpu(2),humano('B'),cpu(1)];
  const pulsar = (_,__,f) => f(0);
  const juego = () => ({run(s) {
    if (s.fallo) throw Error('salida anticipada');
    return [s.pl.map(G.FZ_CPU),G.FZ_K(2,'f',10),G.FZ_K(2,'b',10),G.FZ_K(0,'f',10)];
  }});
  const G = { FZK:{pads:pulsar}, FZ_CPU:p => p.kind === 'human' ? 0 : p.lvl + 1,
    FZ_K:(c,t,v) => v, FZ_MINI:{daruma:juego(),matcha:juego(),carritos:juego()},
    FZ_DUEL:{cuerda:juego()}, FZ_TEAM:{mikoshi:juego()} };
  const K = { games:G, age:p => p.edad, state:{profiles:{A:{edad:8},B:{edad:7}}} };
  const ctx = { K, localStorage:{}, performance:{now:() => 0}, addEventListener:() => {} };
  vm.runInNewContext(leer('fiesta-ritmo'), ctx);
  const R = G.FZ_RITMO;
  const jugar = (M,opts) => { G.FZ_CURM = M; return M.run({pl,...opts}); };
  assert.deepEqual(await jugar(G.FZ_MINI.daruma), [[0,3,0,2],10,10,10]);
  R.toggle('A');
  for (const M of [G.FZ_MINI.daruma,G.FZ_MINI.carritos,G.FZ_DUEL.cuerda]) {
    assert.deepEqual(await jugar(M), [[0,2,0,1],8.2,10,10]);
  }
  assert.deepEqual(await jugar(G.FZ_MINI.matcha), [[0,2,0,1],10,10,10]);
  const teams = [[0,1],[2,3]];
  assert.deepEqual(await jugar(G.FZ_TEAM.mikoshi, {teams}), [[0,3,0,1],10,10,10]);
  R.toggle('B');
  assert.deepEqual(await jugar(G.FZ_TEAM.mikoshi, {teams}), [[0,3,0,2],10,10,10]);
  assert.deepEqual(await jugar(G.FZ_MINI.daruma), [[0,2,0,1],7,10,10]);
  assert.equal(G.FZK.pads,pulsar);
  await assert.rejects(jugar(G.FZ_MINI.daruma,{fallo:true}),/salida anticipada/);
  assert.equal(R.pl,null);
  assert.equal(G.FZ_CPU(pl[1]),3);
  assert.equal(G.FZ_K(2,'f',10),10);
}

async function sinMalla() {
  global.window = global;
  require('../vendor/three.js');
  const src = leer('fiesta-minis-hane');
  const paint = vm.runInNewContext(src.slice(src.indexOf('const paint ='),src.indexOf('// Las tres flores'))+'paint', {
    T:() => THREE, X:() => ({}), bone:() => null
  });
  const mon = new THREE.Group();
  await paint({tween:async (ms,f) => f(1)}, mon, 1, -1);
  assert.equal(mon.rotation.y,-1);
  assert.equal(mon.children.length,0);
}

mandos(); fichas();
Promise.all([ayuda(),sinMalla()]).then(() => console.log('OK · Plazas de ambos mandos, 75 pistas, 5 modalidades de entrada y ayuda opcional'));
