// Desde la raíz del repositorio, node tools/fiesta-dado-mapa-test.js
const fs = require('fs');
const mapa = fs.readFileSync('fiesta-mapa.js','utf8');
const fiesta = fs.readFileSync('fiesta.js','utf8');
function check(ok, msg) { if (!ok) throw Error(msg); }

// Un cruce con dos peajes en distintos turnos. La vía gratis vuelve a bifurcarse.
function partida() {
  const nodes = [
    {nx:[1,6],k:'jct'}, {nx:[2],k:'blue',cost:3}, {nx:[3],k:'blue'},
    {nx:[4,7],k:'red'}, {nx:[5],k:'blue',cost:4}, {nx:[0],k:'shrine'},
    {nx:[7,0],k:'jct'}, {nx:[8],k:'blue'}, {nx:[9],k:'red'},
    {nx:[10],k:'blue'}, {nx:[5],k:'blue'}
  ];
  const prv = nodes.map(()=>[]);
  nodes.forEach((n,i)=>n.nx.forEach(j=>prv[j].push(i)));
  return {nodes,prv,rev:false,tideLow:false,bi:0,shrineAt:5,pl:[{pos:0,f:14,sx:{short:0}}]};
}
class Element {
  constructor(tag) {
    this.tag=tag; this.attrs={}; this.children=[]; this.lookup={};
    const classes=new Set();
    const toggle=(k,yes)=>{ if(yes) classes.add(k); else classes.delete(k); this.attrs.class=[...classes].join(' '); };
    this.classList={add:k=>toggle(k,true),remove:k=>toggle(k,false),toggle}; this.style={setProperty(){}};
    this.clientWidth=700; this.clientHeight=350; this.offsetHeight=25;
  }
  setAttribute(k,v) { this.attrs[k]=v; }
  appendChild(el) { this.children.push(el); }
  querySelector(s) { return this.lookup[s] ||= new Element(s); }
  addEventListener() {}
  replaceChildren() { this.children=[]; }
}
const coords = [[55,175],[160,100],[265,100],[370,100],[475,100],[635,175],
  [160,250],[265,250],[370,250],[475,250],[555,250]].map(([x,y])=>({x,y}));
function abrir(rem) {
  const document = {createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t)};
  const G = {FZ_BOARDS:[{n:'Prueba'}],FZ_PRECIO_SELLO:()=>12};
  // Fijamos únicamente la proyección de las casillas para comparar los trazos SVG.
  const script = mapa.replace(/function encuadre\([^]*?\n  }/, 'function encuadre(){return {coords,camara:{}}}');
  new Function('K','document','addEventListener','removeEventListener','coords',script)(
    {games:G},document,()=>{},()=>{},coords);
  const box=new Element(), s=partida();
  const view=G.FZ_MAPA.crear(s,box,{i:0,at:0,rem},()=>{},()=>{},()=>''), ov=box.children[0];
  view.actualizar();
  const buttons=ov.querySelector('.fm-rutas').children;
  const go=i=>buttons[i].onclick();
  const svg=ov.querySelector('.fm-grafo');
  const read=k=>ov.querySelector('.fm-lectura '+k).textContent;
  return {view,s,go,svg,read};
}
async function elegir(rem, config=()=>{}, choices=[1]) {
  const S=partida(), G={}, calls=[];
  new Function('K','window',fs.readFileSync('fiesta-boards.js','utf8'))({games:G},{});
  let rutas;
  config(S);
  const inject={S,G,KNM:{shrine:"Templo"},human:()=>true, nexts:k=>S.rev?S.prv[k]:S.nodes[k].nx, distTo:()=>0, feedB:()=>false,
    sello:()=>12, hudIcon:()=>'', $:()=>{}, focus:()=>{},
    ask:(...args)=>{calls.push(args);return choices.shift();},
    routeLayer:(k,opts)=>{rutas=opts;return ()=>{};},
    payToll:(i,k,n)=>{S.pl[i].f-=n;}};
  const frag=fiesta.slice(fiesta.indexOf('const puenteCerrado ='),fiesta.indexOf('// ---------- casillas que brillan'));
  const choose=new Function(...Object.keys(inject),frag+'\nreturn choose;')(...Object.values(inject));
  const k=await choose(0,0,rem);
  return {k,rutas,calls,S};
}
async function run() {
  const m=abrir(3);
  m.go(0);
  check(m.read('small')==='Dado · Casilla roja · Pagas 3','precio de hoy');
  check(m.read('strong')==='Total 7','coste total');
  const lineas=m.svg.children[3].children, marca=m.svg.children.at(-1);
  check(lineas[0].attrs.points.endsWith('370,100') && lineas[3].attrs.points.startsWith('370,100'),'unión de tramos');
  check(marca.attrs.transform==='translate(370 100)','anillo');
  m.go(1);
  check(m.read('small').includes('Gratis') && marca.attrs.transform==='translate(370 250)','ruta de ahorro');
  m.go(1);
  check(marca.attrs.display==='none' && lineas[3].attrs.points==='', 'sin rastros al volver');
  check(m.s.pl[0].pos===0 && m.s.pl[0].f===14,'no gastar al consultar');
  for (const [n,msg] of [[0,'Sello'],[5,'Caes aquí'],[6,'Pasas y sigues 1 paso']]) {
    const t=abrir(n); t.go(0); check(t.read('small').includes(msg),'tirada de '+n);
  }
  const a=await elegir(3);
  check(a.rutas[1].note.includes('quedan 2 pasos') && a.k===6,'segunda bifurcación');
  check(a.rutas[0].title.includes('pierdes 3'),'efecto');
  const b=await elegir(3,s=>s.pl[0].f=2);
  check(b.rutas[0].title==='Falta 1 ficha' && b.rutas[0].blocked,'saldo insuficiente');
  const c=await elegir(3,s=>s.nodes[1].tide=true);
  check(c.rutas[0].title==='Marea alta' && c.rutas[0].blocked,'marea');
  const d=await elegir(3,s=>{s.rev=true;s.nodes[5].cost=4;});
  check(d.rutas[0].cost===0,'reversa sin peaje');
  const e=await elegir(3,undefined,[0,1,1]);
  check(e.calls[1][0].includes('pierdes 3') && e.S.pl[0].f===14,'cancelar pago');
  const f=await elegir(3,undefined,[0,0]);
  check(f.S.pl[0].f===11 && f.k===1,'confirmar pago');
  console.log('Dado, anillo, costes, guía de ahorro y cruces verificados');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
