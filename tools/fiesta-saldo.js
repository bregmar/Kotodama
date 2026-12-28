// node tools/fiesta-saldo.js. Controles de salida y contador real del podio sin navegador.
'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict');
const leer = nombre => fs.readFileSync(require.resolve('../'+nombre+'.js'), 'utf8');
const recorte = (s,a,b) => {
  const x = s.indexOf(a), y = s.indexOf(b,x);
  assert(x>=0 && y>x, a);
  return s.slice(x,y);
};
const previa = leer('fiesta-previa'), base = leer('fiesta');
const estado = new Function(recorte(previa,'const estadoSalida =','const P = G.FZ_PREVIA')+
  'return estadoSalida;')();
const go = {style:{setProperty:(k,v)=>go.barra=v},setAttribute:(k,v)=>go.etiqueta=v};
for(let n=0; n<=4; n++) for(let mask=0; mask<1<<n; mask++) {
  const botones = Array.from({length:n}, (_,i)=>({
    dataset:{jugador:'J'+(i+1)}, getAttribute:()=>String(!!(mask & (1<<i)))
  }));
  const falta = botones.filter(b=>b.getAttribute()==='false');
  estado({querySelector:()=>go,querySelectorAll:s=>{ assert.equal(s,'[data-rd]'); return botones; }});
  assert.equal(go.barra,(n ? 100*(n-falta.length)/n : 100)+'%');
  if (!falta.length) assert.equal(go.textContent,'¡Empezar!');
  else if (n===1) assert.equal(go.textContent,'Pulsa ¿Listo?');
  else if (falta.length===1) assert.equal(go.textContent,'Falta '+falta[0].dataset.jugador);
  else assert.equal(go.textContent,'Listos '+(n-falta.length)+' de '+n);
  for (const b of falta) assert(go.etiqueta.includes(b.dataset.jugador));
}
const tabla = new Function('S','win','ws','ls','COLS',
  recorte(base,'const premiosGrupo =','const repartirEmpates =') +
  recorte(base,'  const mul = multiplicadorMini(), WIN',' let win = -1;') +
  recorte(base,'  const fila = (i, rank, pts)','  const head = win <') + 'return rows;');
const getRows = (dbl, empate) => tabla({fin5:{dbl},pl:[11,21,31,41].map(f=>({f}))},
  empate?-1:0, empate?[1,0,2,3]:[1,2,3], empate?[]:[0], []);
for (const dbl of [false,true]) for (const empate of [false,true]) {
  const rows = getRows(dbl,empate), premio = (empate?2:7)*(dbl?2:1);
  assert.deepEqual(rows.map(r=>r.total),empate?[21+premio,11+premio,31+premio,41+premio]:
    [21+premio,31+premio,41+premio,11]);
}
const rows = getRows(true,false);
const labels = rows.map(()=>({textContent:'+0'})), saldos = rows.map(r=>({textContent:r.total-r.pts}));
let cuadro;
const panel = {isConnected:true,style:{setProperty(){}}, classList:{add(){}},
  querySelector:()=>({}), querySelectorAll:s=>s==='.fzr-pt b'?labels:
    s==='.fzr-cuenta'?saldos.map(x=>({querySelector:()=>x})):[]};
const doc={createElement:()=>panel,body:{appendChild(){}}};
const veces = nombre => panel.innerHTML.split('class="'+nombre+'"').length-1;
const K = {}, win = {matchMedia:()=>({matches:false})};
new Function('K','window','document','performance','requestAnimationFrame',leer('fiesta-resultados'))(
  K,win,doc,{now:()=>0},f=>cuadro=f);
K.games.FZ_RES.show({rows,dbl:true});
assert.equal(panel.innerHTML.split('<small>Doble</small>').length-1,3);
assert.equal(veces('fzr-vuelo'),3);
assert.equal(veces('fzr-espigas'),3);
assert.equal(veces('fzr-espera'),1);
for (let t=0;t<=2100;t+=20) {
  cuadro(t);
  rows.forEach((r,i)=>{
    const suma = +labels[i].textContent;
    assert(suma>=0 && suma<=r.pts);
    assert.equal(+saldos[i].textContent,r.total-r.pts+suma);
  });
}
assert.deepEqual(saldos.map(x=>+x.textContent),[35,45,55,11]);
K.games.FZ_RES.show({rows:[{rank:0,total:180,pts:18},{rank:1,pts:0}],skip:true});
assert(panel.innerHTML.includes('Total <span>180</span>'));
assert.equal(panel.innerHTML.split('fzr-saldo').length-1,1);
assert.equal(veces('fzr-vuelo'),0);
assert.equal(veces('fzr-espera'),0);
K.games.FZ_RES.show({rows:[{rank:0,total:6,pts:0}]});
assert.equal(veces('fzr-vuelo'),0);
assert.equal(veces('fzr-espigas'),0);
win.matchMedia=()=>({matches:true});
K.games.FZ_RES.show({rows:getRows(true,true)});
assert.equal(veces('fzr-vuelo'),0);
assert.equal(veces('fzr-espera'),0);
assert.equal(veces('fzr-espigas'),4);
assert.equal(new Set([...panel.innerHTML.matchAll(/id="(fzEspiga[0-9]+)"/g)].map(m=>m[1])).size,4);
console.log('31 combinaciones de salida, 4 repartos por equipo, 106 tiempos de podio y salto correctos.');
