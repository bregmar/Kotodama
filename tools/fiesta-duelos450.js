// node tools/fiesta-duelos450.js · Reglas de los cinco duelos sin GPU.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function cargar(fichero,inicio,fin,nombres,api={}) {
  const src = fs.readFileSync(require.resolve('../fiesta-minis'+fichero+'.js'),'utf8');
  const a = src.indexOf(inicio), b = src.indexOf(fin,a);
  assert(a>=0 && b>a, inicio);
  return vm.runInNewContext(src.slice(a,b)+'\n({'+nombres+'})',api);
}
const {pasoZen} = cargar('-vs2','const pasoZen =','DUEL.zen =','pasoZen');
const {rumboOni} = cargar('-vs2','const rumboOni =','DUEL.oni =','rumboOni');
const {intentoDaruma} = cargar('3','const intentoDaruma =','DUEL.otoshi =','intentoDaruma');
const {ritmoSoga} = cargar('3','const ritmoSoga =','DUEL.cuerda =','ritmoSoga');
const {corregirTronco,balanceTronco} = cargar('-vs','const corregirTronco =','DUEL.tronco =','corregirTronco,balanceTronco');
function aleatorio(seed) {
  return () => ((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}
assert.equal(pasoZen(5000,20000),0);
assert.equal(pasoZen(555,506),0);
assert.equal(pasoZen(555,655),.1);
for (const hz of [20,30,60,120]) {
  // Doce segundos reales incluso cuando la simulación avanza a 0,8.
  let zen=0, tirones=0;
  for(let k=0;k<12*hz;k++) {
    zen+=pasoZen(1000*k/hz,1000*(k+1)/hz);
    tirones+=ritmoSoga((k+.5)/hz)*6/hz;
  }
  assert(Math.abs(zen-12)<1e-8);
  assert(Math.abs(tirones-71.94)<1e-8);
  assert(ritmoSoga(11)>ritmoSoga(4) && ritmoSoga(4)>ritmoSoga(1));
  // Un solo golpe permitido por pasada, con la misma probabilidad a 20 y 120 Hz.
  const exitos=[];
  for(let cpu=1;cpu<=3;cpu++) {
    const p={cpu}, azar=aleatorio(960), golpes=new Set();
    let verdes=0;
    for(let k=0;k<hz*600;k++) {
      p.ph=Math.PI/2+3*k/hz;
      if (!intentoDaruma(p,azar)) continue;
      assert(!golpes.has(p.pasada));
      golpes.add(p.pasada);
      const v=Math.sin(p.ph);
      if(Math.abs(v*(.42+.58*v*v)*.5)<.085) verdes++;
    }
    exitos.push(verdes);
  }
  assert(exitos[0]<exitos[1] && exitos[1]<exitos[2],exitos);
  const empezar = () => ({a:0,v:0,wob:0,ultimo:-1});
  const p=empezar(), q=empezar(), r=empezar();
  assert(corregirTronco(p,-1,0));
  assert(!corregirTronco(p,-1,.05));
  for(let k=1;k<=20;k++) corregirTronco(p,-1,k*.1);
  assert.equal(p.v,-1.72);
  for(let k=1;k<=hz*3;k++) {
    balanceTronco(q,k/hz,1/hz,k/hz>=1?1.5:0,false);
    balanceTronco(r,k/hz,1/hz,k/hz>=1?1.5:0,true);
    if(Number.isFinite(r.cross)) break;
  }
  assert(r.cross>=0 && r.cross<=1);
  assert.equal(q.cross,Infinity);
  assert.equal(q.correction,-1);
}
const jugador={cpu:0,ix:-.25,iz:.44};
assert(!rumboOni(jugador,{},true,1,[],4.4));
assert.equal(jugador.ix,-.25);
for(let cpu=1;cpu<=3;cpu++) {
  const azar=aleatorio(120);
  const perseguidor={cpu,x:0,z:0,vx:0,vz:0,ix:0,iz:0,piensa:0};
  const corredor={...perseguidor,x:4.1,vz:1.7};
  assert(rumboOni(corredor,perseguidor,true,0,[],4.4,azar));
  assert(corredor.ix<0 && Math.abs(corredor.iz)>.5,'sale del borde');
  assert(rumboOni(perseguidor,corredor,false,0,[],4.4,azar));
  assert(perseguidor.iz>0 && perseguidor.ix>0);
  assert(!rumboOni(perseguidor,corredor,false,.05,[],4.4,azar));
  Object.assign(corredor,{x:1,z:0,ix:1,iz:0});
  rumboOni(corredor,perseguidor,true,2,[{x:2.05,z:0,r:.55}],4.4,azar);
  assert(Math.abs(corredor.iz)>.5,'evita el farol');
  assert(Math.hypot(corredor.ix,corredor.iz)<=1);
}
// Mismo cierre al terminar, abortar y volver a cerrar sin duplicar oyentes.
const sin=()=>{}, escuchas=new Set(), cierresMini=new Set();
const box={remove:sin}, host={appendChild:sin};
const {vsPads}=cargar('-vs','const KEYS =','// pads = true','vsPads',{
  X:()=>({}),cpu:()=>1,ov:()=>host,document:{createElement:()=>box},
  addEventListener:(t,f)=>escuchas.add(f),removeEventListener:(t,f)=>escuchas.delete(f)
});
const off=vsPads({st:{cierresMini}},[],sin);
assert.equal(escuchas.size,2);
for (const cerrar of cierresMini) cerrar();
off();
assert.equal(cierresMini.size,0);
assert.equal(escuchas.size,0);
console.log('Cinco duelos a 20, 30, 60 y 120 Hz, tres niveles de CPU y cierre de mandos correctos.');
