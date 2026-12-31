// node tools/fiesta-retos.js
// Ejecuta la aritmética de las reglas activas con posiciones y tiempos de frontera.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

function regla(archivo, desde, hasta, usa, variables = {}) {
  const texto = fs.readFileSync(require.resolve('../fiesta-' + archivo + '.js'), 'utf8');
  const a = texto.indexOf(desde), b = texto.indexOf(hasta, a);
  assert(a >= 0 && b > a, archivo + ' · ' + desde);
  if (typeof usa === 'function') return usa(texto.slice(a,b));
  variables.st ||= {};
  return vm.runInNewContext(texto.slice(a, b) + '\n' + usa, variables);
}

const nada = () => {};
const cerca = (actual, valor) => assert(Math.abs(actual - valor) < 1e-8, actual + ' ≠ ' + valor);

// El radio del estanque, las dos franjas de viento y el bloqueo exacto.
for (const lado of [-1, 1]) {
  for (const dx of [0, .5, .51]) {
    const p = { x: lado * (2 + dx), z: 2, cd: 1 };
    regla('eq-taue', 'p.poza = pozas.some', 'pads.cd(p.i', '', {
      p, dt:.1, CS:1, pozas:[{x:2,z:2}, {x:-2,z:2}]
    });
    cerca(p.cd, dx > .5 ? .9 : .8);
  }
  for (const iz of [-1, 0, 1]) {
    const velocidad = regla('eq-ninja', 'const impulso = p.iz', 'const seMueve = avanzar', 'impulso', {
      p:{x:lado * 3,z:1,iz}, carrilX:3, carrilZ:1
    });
    assert.equal(velocidad, iz < 0);
  }
  for (const a of [.14, .16]) {
    const Gd = { a:0, cd:.9 };
    const efectos=[];
    const G={FZ_TRAZO:(st,p,forma)=>efectos.push(forma)};
    regla('eq-daruma', 'if (Gd.cd && Math.abs(angD', "q.st = 'out'", '', {
      G,Gd, q:{a:lado * a,b:{position:{}}}, angD:(a,b)=>a-b, st:{}, E:{pop:nada}, V3:nada,
      fan:{position:{clone:()=>({add:nada})}}
    });
    cerca(Gd.cd, a < .15 ? .25 : .9);
    assert.deepEqual(efectos,['abanico']);
  }
}

for (const [x,y,fuera,impulso] of [[.61,1,true,false],[.62,.22,false,true],[1,.21,true,false],[1.5,.3,false,false]]) {
  const p = { x, y, z:0 };
  const efectos=[];
  const G={FZ_TRAZO:(st,p,forma)=>efectos.push(forma)};
  regla('eq-kanabo', 'alive.forEach(p => { const d = Math.hypot(p.x - O.ax', 'const quedan =', '', {
    G, alive:[p], O:{ax:0,az:0}, lanzar:nada, act:nada, V3:nada,
    st:{burst:nada}, E:{pop:nada}, kt:{col:nada}, C:{tone:nada}
  });
  assert.equal(!!p.out, fuera);
  assert.equal(!!p.fuga, impulso);
  assert.deepEqual(efectos,impulso?['viento']:[]);
}
for (const [streak,e,valor] of [[0,.01,2],[2,.01,2],[3,.01,3],[3,.1,1],[7,-.01,3]]) {
  const pts = regla('eq-kemari', 'const ae = Math.abs(e)', 'tm.pts += pts;', 'pts', {tm:{streak},e});
  assert.equal(pts, valor);
}

const ventana = regla('minis3', 'const ventana = h => h>=.45', 'let paso=', 'ventana');
assert.equal(ventana(.45), .56);
assert.equal(ventana(.79), .56);
assert.equal(ventana(.80), .32);
assert.equal(ventana(.2), .32);

for (const [perfecta,previas,lenta] of [[false,1,false],[true,0,false],[true,1,true]]) {
  const r = regla('minis3', 'hilo=perfect?hilo+1:0;', 'if (perfect) x = top.x', 'frio', {
    perfect:perfecta, hilo:previas, frio:false
  });
  assert.equal(r, lenta);
}

const cesta = regla('minis3', 'const centro = o => Math.hypot(o.position.x-aim', 'const entradas =', 'centro', {
  aim:{position:{x:0,y:0}}
});
assert(cesta({position:{x:0,y:.25}}));
assert(!cesta({position:{x:.27,y:0}}));

for (const [cercaPez,ocupado,ritmo] of [[false,false,1],[true,false,.64],[true,true,.26]]) {
  const curso = regla('minis3', 'curso += dt * (busy', 'poi.position.set(', 'curso', {
    curso:0, dt:1, busy:ocupado, pezCerca:()=>cercaPez
  });
  cerca(curso, ritmo);
}

for (const [fallos,lento] of [[0,.38],[1,.38],[2,.28]]) {
  const dt = regla('solo-yabusame', 'const dt = dtR * (slow', ';', '\ndt', {dtR:1,slow:0,foco:1,fallos});
  cerca(dt,lento);
}

for (const [cadena,flower,extra] of [[2,false,false],[3,true,false],[3,false,true]]) {
  const items = [];
  regla('minis-premio', 'const fresco=!flower', 'return', '', {
    o:{}, pd:{}, items, t:0, cadena, flower
  });
  assert.equal(items[0].fresco,extra);
  cerca(items[0].life,flower ? 2.6 : extra ? 3.3 : 2.5);
}

// El vertido permanece continuo y no llega al final antes de tiempo.
let anterior=0;
for (let i=0;i<=100;i++) {
  const p={};
  regla('minis-matcha', 'const u = Math.max(0, Math.min(1, (t - .42)', 'if (p.cpu', '', {
    p,t:.42+4.3*i/100,minAgua:.6,maxAgua:.8
  });
  assert(p.water >= anterior);
  if(i===53) cerca(p.water,.6);
  if(i===83) cerca(p.water,.8);
  anterior=p.water;
}
cerca(anterior,1);

// Si dos contrincantes preparan el golpe, esquivar al primero que va a cruzar
// nuestra posición. El tercero, más próximo pero apuntando fuera, no cuenta.
{
  const jugador = (x,z,aim,ruta=0) => ({alive:true,mon:{position:{x,z}},aim,ruta});
  const P = [jugador(0,0), jugador(0,-2,.45), jugador(.1,-1,.05,Math.PI), jugador(2,0,.2,-Math.PI/2)];
  const amenaza = regla('minis-sumo','const amenaza = p =>','const label = i =>','amenaza',{P,carga:.5});
  assert.equal(amenaza(P[0]),3);
  P[3].alive=false; assert.equal(amenaza(P[0]),1);
  P[1].mon.position.x=1.8; assert.equal(amenaza(P[0]),-1);
  Object.assign(P[2],{aim:null,chg:{t:.2},punta:{visible:true},base:{rotation:{y:0}}});
  assert.equal(amenaza(P[0]),2);
  P[0].cpu=1; assert.equal(amenaza(P[0]),-1);
}

// La primera pulsación prematura en Matcha pausa el chorro. Otra durante
// esa pausa no consume la corrección. Tras reanudar solo queda un intento.
{
  const p={water:.49,stream:{visible:true},cpu:1};
  const input = regla('minis-matcha','const input = (i, lado)','let off;', 'input',{P:[p],phase:2,minAgua:.6});
  input(0); input(0); assert(!p.stop && !p.stream.visible && p.segunda);
  p.reanuda=0; input(0); assert(p.stop);
}

// En la cornisa, dirección neutra recupera el centro. La orden expresa manda.
for(const [x,esperado] of [[0,-.6],[1,1]]) {
  const sentido=regla('minis-bola','let [dx, dz] = dirOf(p.in);','const m = p.pw','dx',{
    p:{riesgo:true,g:{position:{x:3,z:4}},in:[x,0]},dirOf:v=>v
  });
  cerca(sentido,esperado);
}

// La valla se alcanza al entrar en la franja. No saltar dos veces ni intentar
// que el caballo quede suspendido si dos controles envían el mismo toque.
{
  const p={v:7,z:0,y:0,vy:0,stun:0};
  const range=regla('minis2','const drag = -Math.log(.6);','const jumpHeight =','range');
  const valla=range(7,.73)+.6;
  let saltos=0;
  const jump=regla('minis2','const jump = i =>','const input = (i, s)','jump',{
    P:[p],range,noche:false,despegue:regla('minis2','const despegue =','const impulsoLuna =','despegue'),nextF:()=>valla,C:{sfx:{jump:()=>saltos++}}
  });
  jump(0); assert.equal(p.salto,valla); assert.equal(saltos,0);
  p.z=valla-.6-range(7,.6); jump(0); jump(0);
  assert.equal(p.salto,null); assert.equal(saltos,1);
}

// Protección medida desde que termina el aturdimiento.
for(const stun of [.6,1.3]) {
  const q={kb:{set:nada},stun:0,vy:0};
  const knock=regla('minis4','const knock = (q, fx, fz, pow, stun)','const jump = (i)','knock',{G:{},act:nada});
  knock(q,1,0,9,stun); cerca(q.proteccion-q.stun,.5);
}

// Al soltar nada más cubrirse, conservar un solo tiro hasta levantarse.
for(const hz of [30,60,120]) {
  const p={dcd:0,duck:0,rel:.7,stun:0};
  let tiros=0;
  const fire=()=>{tiros++;p.queue=0;};
  const input=regla('minis-somen','const release = (i)','const accion =','input',{P:[p],C:{tone:nada},fire,enJuego:true});
  input(0,0); input(0,1); input(0,1,true); input(0,1);
  assert(!p.hold && p.queue>.95);
  const avanzar = regla('minis-somen','if (p.queue > 0) { p.queue -= dt;','// Repliegue',
    codigo => vm.runInNewContext('() => {' + codigo + '}',{p,dt:1/hz,i:0,fire}));
  for(let i=0;i<hz;i++) {
    p.rel-=1/hz; p.duck-=1/hz;
    avanzar();
  }
  assert.equal(tiros,1);
}

// Contravirar una vez consume energía. Insistir sin volver al centro no la agota.
{
  const p={x:2.2,z:0,vx:2,vz:0,spin:.8,inp:-1};
  const frenar=()=>regla('minis-vs','const r = Math.hypot(p.x,p.z), salida','if (Math.abs(p.x) > 1.9','',{
    p,R:3,t:1,C:{tone:nada}
  });
  frenar(); cerca(p.spin,.765); assert(p.vx<1);
  p.vx=2; p.antes=1; frenar(); cerca(p.spin,.765);
}

// Dos entradas defensivas del 3 contra 1. Ráfaga sin bolsa no gasta
// recarga, humo con la luz encima acelera y el humo preventivo no.
{
  const Gd={cd:0,a:0,blocks:0}, bags=[{st:'in',a:0,r:1}];
  const gust=regla('eq-daruma','const alcanzable = q =>','// El guardián se compromete','gust',{
    recarga:4.5,ola:{rotation:{}},Gd,bags,cerca:1.9,angD:(a,b)=>a-b,st:{_fzGo:true},C:{tone:nada},K:{},E:{pop:nada},
    V3:nada,RS:2,kt:{col:nada},scb:{set:nada}
  });
  gust(); assert.equal(Gd.cd,0);
  bags[0].r=3; gust(); assert.equal(Gd.cd,4.5); assert.equal(Gd.blocks,1);
  const humo=regla('eq-ninja','const humo = p =>','const flash = ()','humo',{
    guard:{},st:{_fzGo:true,burst:nada},distancia:()=>1,R0:1.65,HUMO:1.18,humoListo:2,
    C:{tone:nada}, V3:nada
  });
  for(const seen of [0,.2]) {
    const p={seen}; humo(p); assert.equal(p.fuga,seen>0);
  }
}

// Un marcador sobre la esquina de los controles debe apartarse. Se vuelve
// a medir al rotar el iPad, pero no una vez por participante y por cuadro.
{
  let lecturas=0;
  const superficie={left:0,top:0,width:390,height:844};
  const control={matches:()=>true};
  const botones={children:[control]};
  const ov={appendChild(n){n.parentElement=this;},querySelector:s=>s==='.fz-pads'?botones:null};
  const textos=[];
  const crear=()=>({
    style:{setProperty:nada},appendChild(el){textos.push(el);},
    set innerHTML(v){this.firstChild=!!v;},offsetWidth:92,offsetHeight:22
  });
  const obj={userData:{tagY:.2},getWorldPosition(v){v.x=.6;v.y=-.95;}};
  const C={COLS:['blue'],localRect(el){
    if(el!==control)return el;
    lecturas++;
    return {left:240,right:390,top:670,bottom:844,width:150,height:174};
  }};
  class Punto { copy(o){this.y=o.y;return this;} project(){return this;} }
  const tags=regla('minis','const tags = (st, objs','// controles de dos botones','tags',{
    document:{createElement:crear,getElementById:()=>ov},X:()=>C,T:()=>({Vector3:Punto}),
    K:{tv:{frame:()=>superficie}},G:{},Date,
    get innerWidth(){return superficie.width;},get innerHeight(){return superficie.height;}
  });
  const panel=tags({r:{domElement:superficie}},[obj]);
  panel.set(0,'¡Salta!'); panel.place(); panel.place();
  assert(parseFloat(textos[0].style.top)<670);
  assert.equal(lecturas,1);
  superficie.width=844; superficie.height=390; panel.place();
  assert.equal(lecturas,2);
}
console.log('Reglas de los diez retos avanzados, arrozal, pases y premios correctas.');
