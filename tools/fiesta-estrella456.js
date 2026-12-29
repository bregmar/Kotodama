// node tools/fiesta-estrella456.js · Dejar a cada viajero a la distancia anunciada.
'use strict';
const leer = f => require('node:fs').readFileSync(f, 'utf8');
const assert = require('node:assert/strict');
const T = new Function('window', leer('vendor/three.js') + ';return window.THREE;')({});
const G = { FZ_PRECIO_SELLO: () => 35 }, K = { games: G }, store = {};
const win = { THREE: T, K, localStorage: store, matchMedia: () => ({ matches: true }) };
const panel = { classList: { add(){}, remove(){} }, style: { setProperty(){} }, remove(){}, appendChild(){} };
const doc = { addEventListener(){}, getElementById: () => null, createElement: () => ({ ...panel }) };
const modulos = ['mapa','boards','scene','fx2','scene2','nara','shibuya','viajes'];
if (require('node:fs').existsSync('fiesta-reves.js')) modulos.splice(2,0,'reves');
for (const nombre of modulos) {
  new Function('window','K','localStorage','document',leer('fiesta-'+nombre+'.js'))(win,K,store,doc);
}
const abanicos = G.FZ_REVES;
// La pregunta y el retorno de las excursiones son reales, sin producir su decorado.
G.FZ_ALTURAS = () => ({ frame(){} });
G.FZ_MIYAJIMA = { barca: () => new T.Group(), cruzar: () => false };
const viajes = [
  // Tablero, estrella, pasos, llegada normal, llegada inversa, fichas, opción de excursión.
  ['sensoji', 'boat', 2, 10, 14, 3],
  ['chureito', 'ropeway', 1, 12, 14, 0],
  ['chureito', 'ropeway', 1, 12, 14, 0, 1],
  ['kinkakuji', 'koi', 1, 22, 24, 2],
  ['yasaka', 'wind', 1, 18, 20, 0],
  ['shibuya', 'tren', 2, 45, 1, 2],
  ['shibuya', 'tren', 2, 45, 1, 0, 0]
];

async function comprobar([id, ev, pasos, ida, vuelta, premio, opcion], rev, proxima, articulo) {
  const bi = G.FZ_BOARDS.findIndex(b => b.id === id);
  const { N: nodes, shrine: shrineAt, start: startAt } = G.FZ_LAYOUT[bi]();
  const prv = nodes.map(() => []);
  nodes.forEach((n,j) => n.nx.forEach(k => prv[k].push(j)));
  const pts = nodes.map(n => new T.Vector3(n.x,0,n.z));
  const board = new T.Scene(), obj = new T.Group();
  const st = { s: board, cam: {aspect:1}, host:{closest:() => panel}, look(){}, burst(){}, upd:[],
    camP: new T.Vector3(), camT: new T.Vector3(),
    async tween(ms, fn) { for (let j=0; j<=4; j++) fn(j/4,j/4); } };
  board.add(obj);
  const p = {pos:nodes.findIndex(n => n.ev === ev), obj, f:39, lan:0, hist:[5], sx:{shrine:0}};
  assert.ok(p.pos >= 0, id);
  obj.position.copy(pts[p.pos]);
  const i = 1, S = {bi,board,st,nodes,pts,pl:[{},p],startAt,shrineAt,prv,round:5,rounds:10,rev,
    scn:{def:{wl:0},rope:{to:12,pts:[pts[p.pos],pts[12]]}}};
  G._fz = () => S;
  if (articulo) {
    G.FZ_REVES = abanicos;
    assert.ok(abanicos.aplicar(S,i,articulo,i));
    assert.equal(S.rev,!rev);
    assert.equal(abanicos.proxima(S,i),rev);
  } else if (proxima == null) delete G.FZ_REVES;
  else G.FZ_REVES = { proxima(s, quien) {
    assert.equal(s,S);assert.equal(quien,i);
    return proxima;
  }};
  let pregunta = 0;
  const A = {S, sfx:{}, tileY:()=>0, human:()=>true, act(){}, hud(){}, placeAll(){}, focus(){}, banner(){},
    addF(j,f){S.pl[j].f+=f;}, ask(){return pregunta++ ? opcion : 1;},
    hopTo(j,k){assert.equal(j,i);obj.position.copy(pts[k]);}};
  if (opcion == null) await G.FZ_SCENE[id].event(i,A,nodes[p.pos]);
  else assert.ok(await G.FZ_VIAJES.visitar(i,A));
  if (articulo) assert.ok(abanicos.terminar(S,i));
  const sentido = proxima ?? rev;
  assert.equal(p.pos, sentido ? vuelta : ida, id+' '+ev);
  assert.deepEqual([S.rev,p.f,p.lan,p.hist,obj.parent===board],[rev,39+premio,0,[],true]);
  const ruta = G.FZ_MAPA.rutas({...S,rev:sentido},i,p.pos)[shrineAt];
  assert.deepEqual([ruta.pasos,ruta.coste],[pasos,0],id+' '+ev);
}
(async()=>{
  let n=0;
  for (const viaje of viajes) for (const rev of [false,true]) for (const proxima of [undefined,false,true]) {
    await comprobar(viaje,rev,proxima);
    n++;
  }
  if (abanicos) for (const viaje of viajes) for (const rev of [false,true]) for (const articulo of ['giroUno','giroTodos']) {
    await comprobar(viaje,rev,undefined,articulo);
    n++;
  }
  console.log(n+' llegadas correctas, siete viajes, cinco tableros, ambos sentidos y cambio temporal.');
})().catch(e => { console.error(e);process.exitCode=1; });
