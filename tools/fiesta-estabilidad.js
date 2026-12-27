// node tools/fiesta-estabilidad.js. 25 ciclos sin renderer. Mide referencias y gestos, no FPS.
'use strict';
const fs = require('node:fs');
const leer = path => fs.readFileSync(require.resolve('../'+path), 'utf8');
const ok = (v, msg) => { if (!v) throw Error(msg); };
const win = {};
new Function('window', 'self', leer('vendor/three.js'))(win, win);
const TH = win.THREE, s = leer('fiesta.js');
const parte = (a,b) => {
  const x = s.indexOf(a), y = s.indexOf(b,x);
  ok(x>=0 && y>x, a);
  return s.slice(x,y);
};
const tareas = new Set(), reloj = { now: () => 0 };
const Stage = new Function('T','G','performance','RIT','ease','setTimeout','clearTimeout',
  parte('const texOf =','let loopErrN =') + parte('class Stage {','// ---------- tablero (grafo') +
  'return Stage;')(() => TH,{},reloj,()=>1,k=>k, f=>{ tareas.add(f); return f; },f=>tareas.delete(f));
const avanzar = new Function('now','loopErr',parte('  loop(now) {','    // Las chispas').split('\n').slice(1).join('\n'));
const tablero = new TH.Scene(), mapa = new TH.CanvasTexture({});
tablero.background = mapa;
const st = Object.assign(Object.create(Stage.prototype), {
  keep:new Set([tablero]), retiros:new Map(), tw:[], s:tablero
});
let llamadas = 0, bajas = 0, compartida = 0, sueltas = 0, exceso = 0, perdidos = 0;
const contar = () => bajas++;
const persistente = () => compartida++;
for (let ronda = 1; ronda <= 25; ronda++) {
  const sc = new TH.Scene();
  st.setScene(sc);
  // Three registra un oyente cuando sube cada recurso. Simularlo con las clases reales.
  mapa.addEventListener('dispose', persistente);
  const retirada = new TH.BufferGeometry();
  retirada.addEventListener('dispose',()=>sueltas++);
  const grupo = sc.userData.kUp;
  for (let i=0; i<100; i++) {
    const obj = i%2 ? new TH.BufferGeometry() : new TH.CanvasTexture({});
    obj.addEventListener('dispose', contar);
    obj.addEventListener('dispose', contar);
    obj.dispose();
  }
  exceso += grupo.size - 2;
  for (let i=0; i<4; i++) st.tween(10, (_,k)=>{
    if (k===1) st.tween(20,(_,fin)=>{ if (fin===1) llamadas++; });
  });
  st.tween(30,()=>{});
  const tick = t => avanzar.call(st,t,e=>{throw e;});
  tick(10);
  perdidos += 5 - st.tw.length;
  tick(20);
  tick(30);
  ok(!st.tw.length,'Cola pendiente');
  st.setScene(tablero);
  st.setScene(sc);
  ok(!tareas.size && grupo===sc.userData.kUp,'Reentrada durante fundido');
  st.setScene(tablero);
  tareas.forEach(f=>f());
  tareas.clear();
  ok(!st.retiros.size && !sc.userData.kUp && !compartida,'Cierre de escena');
  ok(!grupo.alLiberar || !mapa.hasEventListener('dispose',grupo.alLiberar),'El tablero retiene la escena');
}
console.log(JSON.stringify({ llamadas, perdidos, exceso, bajas, sueltas, compartida }));
ok(llamadas===100 && !perdidos,'Animaciones encadenadas');
ok(!exceso && bajas===2500 && sueltas===25,'Retirada de texturas y geometrías');
st.tween(0,(_,k)=>ok(k===1,'Duración cero'));
avanzar.call(st,0,e=>{throw e;});
ok(!st.tw.length,'Gesto instantáneo');
console.log('25 ciclos correctos');
