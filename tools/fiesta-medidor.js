// Emula un reloj de navegador y el almacenamiento local sin leer perfiles.
const assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
const src = fs.readFileSync(require.resolve('../rendimiento.js'), 'utf8');
function abrir(raw = null, bloqueado = false, rondas = null, juegos = null, saldo = null) {
  const events = {}, nodes = {};
  const at = name => nodes[name] ||= { hidden:true, dataset:{}, setAttribute() {} };
  let raf, retirado = false;
  const host = {style:{}, attachShadow:()=>({querySelector:at}), remove(){retirado=true;}};
  const memory = {geometries:24,textures:9};
  const st = {r:{info:{memory},domElement:{}}};
  const s = {st, round:16, pl:[{name:'NOMBRE_PRIVADO'}]};
  const ctx = {
    URLSearchParams, location:{search:'?rendimiento=1'},
    document:{createElement:()=>host,body:{append(){}}},
    localStorage:{
      getItem(k){if(bloqueado) throw Error(); return k==='kMedidorSaldo1' ? saldo : k==='kMedidor1' ? raw : k==='kMedidorJuegos1' ? juegos : rondas;},
      setItem(k,v){if(bloqueado) throw Error(); if(k==='kMedidorSaldo1') saldo=v; else if(k==='kMedidorJuegos1') juegos=v; else if(k==='kMedidor1') raw=v; else rondas=v;},
      removeItem(k){if(k==='kMedidorSaldo1') saldo=null; else if(k==='kMedidorJuegos1') juegos=null; else if(k==='kMedidor1') raw=null; else rondas=null;}
    },
    K:{VER:424,games:{_fz:()=>s}},
    requestAnimationFrame(fn){raf=fn; return 1;},cancelAnimationFrame(){raf=null;},
    addEventListener(name,fn){events[name]=fn;},
    removeEventListener(name,fn){assert.equal(events[name],fn);delete events[name];}
  };
  ctx.window = ctx;
  vm.runInNewContext(src,ctx);
  return {events,at,s,ctx,memory,step:n=>raf(n),rows:()=>JSON.parse(raw),saldo:()=>JSON.parse(saldo),sesion:()=>JSON.parse(rondas),juegos:()=>JSON.parse(juegos),
    cerrar(){
      at('#cerrar').onclick();
      assert(retirado);
      assert.equal(saldo,null);assert.equal(raw,null);assert.equal(rondas,null);
      assert.equal(raf,null);
      assert.equal(Object.keys(events).length,0);
    }};
}
// Sin activación explícita no se consulta el almacenamiento ni se crea interfaz.
vm.runInNewContext(src,{URLSearchParams,location:{search:''}});
const a = abrir();
a.events.webglcontextlost({target:{}});
assert.equal(a.rows(),null);
a.events.webglcontextlost({target:a.s.st.r.domElement});
assert.equal(a.rows()[0][7],1);
a.step(0);
a.step(1000);
a.memory.geometries = 100;
a.memory.textures = 10;
a.step(2000);
a.memory.geometries = 20;
a.memory.textures = 8;
a.ctx.K.games.FZ_CURM = 'nombre_interno';
a.events.error({message:'texto personal'});
a.step(5000);
const datos = a.rows();
assert.deepEqual(datos[0].slice(6),[1,1,'Minijuego',20,8,16,100,10,424]);
assert(!JSON.stringify(datos).includes('NOMBRE_PRIVADO'));
const b = abrir(JSON.stringify(datos));
assert.equal(b.at('aside').hidden,false);
b.cerrar();
datos[0][8] = '=1+1';
assert(abrir(JSON.stringify(datos)).at('aside').hidden);
assert(abrir('{').at('aside').hidden);
a.ctx.document.hidden=true;
a.events.visibilitychange();
a.ctx.document.hidden=false;
a.events.visibilitychange();
a.step(105000);
a.step(106000);
a.events.pagehide();
assert.equal(a.rows()[0][1],6);
a.s.round='=1+1';
for(let i=0;i<=62*60;i++) a.step(107000+i*1000);
a.events.pagehide();
assert.equal(a.rows().length,60);
assert.equal(a.rows().at(-1)[11],'');
assert.equal(a.rows().at(-1)[0],63);
a.cerrar();
const c = abrir(null,true);
c.step(0);
c.step(5000);
assert.match(c.at('#estado').textContent,/Guarda el CSV/);
assert.equal(c.at('#hz').textContent,'0.2 Hz');
c.cerrar();
console.log('Activación, pérdida de WebGL, pausa, datos mínimos, 62 minutos, retirada y modo sin almacenamiento correctos.');

// Más de una hora. La muestra de la primera ronda y la de la dieciséis
// sobreviven a la rotación del historial por minutos.
const sim = abrir();
const partida = sim.s;
partida.rounds = 25;
partida.bi = 3;
partida.pl=Array.from({length:4},(_,i)=>({name:'PRIVADO',f:i,lan:1,sx:{miniF:i+5,mini1:0,spent:2,lost:3,shrine:1}}));
partida.board = partida.st.s = {};
let reloj = 0;
sim.step(reloj);
sim.at('#abrir').onclick();
for (let n = 1; n <= 25; n++) {
  partida.round = n;
  partida.pl[1].f=n;
  for (let s = 0; s < 180; s++) {
    const mini = s >= 110 && s < 150;
    sim.memory.geometries = mini ? 840 : 526;
    sim.memory.textures = mini ? 135 : 82;
    sim.ctx.K.games.FZ_CURM = mini ? {datos:'PRIVADO'} : null;
    sim.step(reloj+=1000);
  }
  if (n === 16) {
    sim.events.error({message:'PRIVADO'});
    sim.events.webglcontextlost({target:partida.st.r.domElement});
    assert.equal(sim.sesion()[15][11],1);
    sim.ctx.kPause = {paused:true};
    sim.step(reloj+=2000);
    sim.ctx.kPause.paused = false;
  }
}
partida.round++;
sim.step(reloj+=100);
sim.events.pagehide();
const sesiones = sim.sesion();
assert.equal(sim.rows().length,60);
assert.equal(sesiones.length,25);
const filas=sim.saldo();
assert.equal(filas.length,100);
assert.deepEqual(filas[97],[25,3,424,2,25,1,6,0,2,3,1]);
assert(!JSON.stringify(filas).includes('PRIVADO'));
assert.equal(abrir(null,false,null,null,JSON.stringify(filas)).at('#saldoPrevio').hidden,false);
filas[2][4]='=1+1';
assert.equal(abrir(null,false,null,null,JSON.stringify(filas)).at('#saldoPrevio').hidden,true);
assert.deepEqual(sesiones[15],[16,25,3,424,140,1,40,1,1000,180,1,1,526,82,840,135]);
assert.match(sim.at('#ensayo').textContent,/Rondas observadas · 25 de 25/);
assert.match(sim.at('#ensayo').textContent,/1 · 6 · 10 · 13 · 16 · 25/);
assert.equal(sesiones[0][0],1);
assert.equal(sesiones[24][0],25);
assert(!JSON.stringify(sesiones).includes('PRIVADO'));
assert.equal(sim.at('#ruta').innerHTML.match(/<i /g).length,25);
assert.match(sim.at('#ruta').innerHTML,/fallo/);
assert.match(sim.at('#lectura').textContent,/Mayor intervalo/);
assert.equal(sim.at('#serie').innerHTML.match(/<div>/g).length,25);
const recarga = abrir(null,false,JSON.stringify(sesiones));
assert.equal(recarga.at('#rescate').hidden,false);
assert.match(recarga.at('#rescate').textContent,/ronda 25/);
sesiones[2][5] = '=2+2';
assert.equal(abrir(null,false,JSON.stringify(sesiones)).at('#rescate').hidden,true);
partida.st = {...partida.st};
partida.round=1;
sim.step(reloj);
sim.step(reloj+=100);
sim.events.pagehide();
assert.equal(sim.sesion().length,1);
assert.equal(sim.saldo().length,4);
sim.cerrar();
console.log('25 rondas, pausa, podio, 75 minutos, segunda partida y copia local sin datos de perfiles correctos.');

// Entradas durante un juego. El mando emite eventos sintéticos de tacto.
// Contabilizarlos de nuevo haría parecer que se probaron dos dispositivos.
const m=abrir(), g=m.ctx.K.games;
m.s.rounds=25;m.s.bi=3;m.s.round=1;
m.ctx.K.sfx={on:true};
g.FZ_TEAM={ninja:{n:'Título'}};
g.FZ_SOLO={taiko:{n:'Segundo título'}};
m.ctx.navigator={getGamepads:()=>[{axes:[0,.9],buttons:[]}]};
m.step(0);m.step(12);
g.FZ_CURM=g.FZ_TEAM.ninja;
m.step(30);
m.events.pointerdown({pointerType:'touch',isTrusted:false});
m.events.pagehide();
assert.deepEqual(m.juegos(),[[1,3,424,'e:ninja',.02,18,0,0,0,0,1,1,'','','']]);
m.events.pointerdown({pointerType:'touch',isTrusted:true});
g.FZ_CURM=null;m.step(50);
m.ctx.navigator.getGamepads=()=>[];
g.FZ_CURM=g.FZ_SOLO.taiko;
m.step(110);m.events.pagehide();
const prueba=m.juegos();
assert.equal(prueba[0][9],1);
assert.deepEqual(prueba[1],[1,3,424,'s:taiko',.06,60,1,0,0,0,0,1,'','','']);
assert.equal(abrir(null,false,null,JSON.stringify(prueba)).at('#jPrevio').hidden,false);
prueba[0][3]='=1+1';
assert.equal(abrir(null,false,null,JSON.stringify(prueba)).at('#jPrevio').hidden,true);
m.at('section').hidden=false;
m.ctx.K.estadoAudio=()=>'suspended';
m.step(111);m.step(1200);
assert.match(m.at('#ensayo').textContent,/Tacto 1 · Mando 1 · Audio activo 0/);
m.ctx.K.estadoAudio=()=>'running';
m.step(2400);
assert.match(m.at('#ensayo').textContent,/Audio activo 1/);
m.cerrar();
console.log('Ficha por minijuego, controles independientes y recuperación del informe correctos.');

// Respuestas de ejemplo. La ficha de un juego no constituye una valoración
// de la familia hasta completar las tres preguntas.
const encuesta=abrir();
const h=encuesta.ctx.K.games, hogar=encuesta.s;
hogar.round=1;hogar.rounds=10;hogar.bi=0;
hogar.pl=[{name:'PRIVADO',f:20,lan:0,sx:{mini1:0,miniF:0,spent:0,lost:0,shrine:0}}];
h.FZ_MINI={ejemplo:{n:'Prueba local'}};
const elemento=()=>({children:[],append(x){this.children.push(x);},setAttribute(){}});
encuesta.ctx.document.createElement=elemento;
const panel=encuesta.at('#ficha');
panel.append=x=>panel.children.push(x);
Object.defineProperty(panel,'innerHTML',{set(){this.children=[];}});
encuesta.step(0);encuesta.step(20);
h.FZ_CURM=h.FZ_MINI.ejemplo;encuesta.step(40);
h.FZ_CURM=null;encuesta.step(80);
encuesta.at('#abrir').onclick();
const votar=(i,v)=>panel.children[i].children[v].onclick();
const resumen=()=>encuesta.at('#familia').textContent;
votar(0,3);votar(1,3);
assert.match(resumen(),/Valoraciones · 0/);
votar(2,2);
assert.match(resumen(),/Valoraciones · 1/);
assert.doesNotMatch(resumen(),/Revisar/);
for(const [i,v] of [[0,1],[1,2],[2,3],[2,1]]){
  votar(i,v);
  assert.match(resumen(),/Revisar · Prueba local/);
  votar(i,i===2?2:3);
  assert.doesNotMatch(resumen(),/Revisar/);
}
assert(!JSON.stringify(encuesta.saldo()).includes('PRIVADO'));
encuesta.cerrar();
console.log('Valoraciones incompletas, comprensión, ganas de repetir y ambos extremos de dificultad correctos.');
