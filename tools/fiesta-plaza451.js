// Ejecutar desde la raíz con node tools/fiesta-plaza451.js.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
function tramo(nombre, desde, hasta, juego = '') {
  const js=fs.readFileSync('fiesta'+(nombre==='base'?'':'-minis'+nombre)+'.js','utf8');
  const inicio=juego ? js.indexOf('MINI.'+juego+' =') : 0;
  const i=js.indexOf(desde,inicio), j=js.indexOf(hasta,i+desde.length);
  assert(inicio>=0 && i>=inicio && j>i, nombre+' '+desde);
  return js.slice(i,j);
}
const nada=()=>{};

// Un solo toque al descender elige el impulso. Apretar en subida no da velocidad.
{
  const p={v:10,y:1.42,vy:2,flame:{scale:{setScalar:nada}}};
  const tap=vm.runInNewContext(tramo('base','const tap = (i)','seguir(0, 0, 0);','carritos')+'tap',
    {P:[p],activo:true,end:false,sfx:{boost:nada},tone:nada});
  tap(0); assert.equal(p.v,10);assert(!p.turbo);
  p.vy=-3;tap(0);assert(p.turbo && !p.perfecto);
  p.y=.45;tap(0);assert(!p.perfecto);p.turbo=false;tap(0);assert(p.perfecto);
  p.y=0;tap(0);assert.equal(p.v,11.35);
}

// Al caer se vuelve a una rama que sí aguanta. El ancla protege una sola vez.
{
  const safe=[0,1,0,1,1], hojas=[];
  const p={lv:0,best:0,br:safe.map(()=>[0,1].map(()=>({userData:{}}))),
    mon:{userData:{},getWorldPosition:nada},g:{position:{clone:()=>({add:nada})}}};
  const hop=vm.runInNewContext(tramo('','const hop = (i, s)','let activo =','arbol')+'hop',
    {G:{FZ_HUELLA:(_,i,rama)=>hojas.push([i,rama])},
     P:[p],LV:4,safe,H:1,st:{burst:nada},TH:{Vector3:class{}},C:{sfx:{hop:nada,bump:nada},tone:nada}});
  for(const s of [1,0,1,0]){p.busy=0;hop(0,s);}
  assert.equal(p.lv,3);assert(p.salvo&&!p.ancla);
  assert.equal(hojas.length,1);assert.equal(hojas[0][0],0);
  assert.equal(hojas[0][1],p.br[2][1]);
  p.busy=p.stun=0;hop(0,0);
  assert.equal(p.lv,2);assert.equal(p.side,safe[2]);
}

// Cada salva conserva todos los fuegos y deja tiempo para aprender los símbolos.
{
  const planificar=tramo('-hanabi','const groups = [];','if (G._hnFast)');
  for (const portrait of [true,false]) for (let n=1;n<=4;n++) {
    const plan=Array.from({length:57},(_,i)=>({c:i%(n+1),i}));
    const grupos=vm.runInNewContext(planificar+'groups',{plan,st:{portrait},ri:max=>max-1});
    assert(grupos.slice(0,3).every(g=>g.s.length===1));
    for (const g of grupos) {
      assert.equal(new Set(g.s.map(f=>f.c)).size,g.s.length);
      assert(g.s.length<=(portrait?2:3));
    }
    assert.equal(new Set(grupos.flatMap(g=>g.s)).size,plan.length);
  }
}

// Pintar otra vez la misma línea no duplica el indicador, ni el exterior suma.
{
  const {celdas,cobertura}=vm.runInNewContext(tramo('-ojos','const lado=22','const borde =')+'({celdas,cobertura})',{C0:100,IR:80,st:{}});
  const p={cubierto:new Uint8Array(celdas.length),tinta:0};
  cobertura(p,0,0,0,0);assert.equal(p.tinta,0);
  cobertura(p,25,100,175,100);
  const t=p.tinta;assert(t>0 && t<celdas.length);
  cobertura(p,175,100,25,100);assert.equal(p.tinta,t);
  for (let y=20;y<=180;y+=8) cobertura(p,20,y,180,y);
  assert.equal(p.tinta,celdas.length);
}

// No convertir los tiros pendientes de recarga en lanzamientos tras el cierre.
{
  const p={hold:true,queue:.32,dcd:0,duck:0,stun:0};
  const env={P:[p],enJuego:true,D:20,tt:20,dt:.05,st:{},C:{tone:nada}};
  vm.runInNewContext(tramo('-somen','if (tt>=D && enJuego)','P.forEach((p, i) => { const fl3'),env);
  const input=vm.runInNewContext(tramo('-somen','const release = (i)','const accion =','yukigassen')+'input',env);
  input(0,0);input(0,1);
  assert(!p.hold && !p.queue && !p.duck && !env.enJuego);
}

// El barril debe rozar tanto al entrar como al salir, a distintas frecuencias.
{
  const medir=vm.runInNewContext('(o,p,dt,PX)=>{'+tramo('-taru','const entra=','if (cruza &&')+
    'return cruza && Math.min(alto(desde),alto(hasta))<o.rr*1.55}',{});
  for(const hz of [15,30,60,120]) for (const centro of [.18,.41,.65]) {
    const dt=1/hz, o={rr:.42,s:7};
    let golpe=false;
    for(let k=0;k<hz;k++){
      const t=k/hz;o.x=(t+dt-centro)*o.s;
      if(medir(o,{y:6.6*t-8*t*t,vy:6.6-16*t},dt,0)) golpe=true;
    }
    assert.equal(golpe,centro!==.41);
    if(!golpe) assert(Math.abs(o.pk-1.36125)<1e-7);
  }
}
console.log('Carritos, ramas, fuegos, tinta, fin de nieve y colisión de barriles correctos');
