// Desde la raíz, node tools/fiesta-memoria-dados.js. No requiere GPU ni DOM.
// Cuenta creaciones y liberaciones con las clases reales de Three. No mide FPS.
'use strict';
const fs = require('node:fs');
const leer = path => fs.readFileSync(require.resolve('../'+path), 'utf8');
const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
const win = {};
new Function('window', 'self', leer('vendor/three.js'))(win,win);
const TH = win.THREE, script = leer('fiesta.js');
const extraer = (a,b) => {
  const x = script.indexOf(a), y = script.indexOf(b,x);
  ok(x>=0 && y>x, a);
  return script.slice(x,y);
};
const entorno = new Function('T','G','removeEventListener','clearTimeout',
  extraer('const PJ_TEX =', 'const mapasModelo =') +
  extraer('const texOf =','let upTrack =') + 'let upTrack;\n' +
  extraer('class Stage {','// ---------- tablero (grafo') +
  extraer('const roundBox =','let fsF =') + 'return { Stage, roundBox };')(() => TH,{},()=>{},()=>{});
let caras = 0, moldes = 0, materiales = 0, visitas = 0;
const vivos = new Set();
const contar = obj => {
  vivos.add(obj);
  obj.addEventListener('dispose',()=>ok(vivos.delete(obj),'Recurso retirado dos veces'));
  return obj;
};
const K = { games: { FZK: {
  roundBox(tam) { moldes++; return contar(entorno.roundBox(tam)); },
  canvasTex(w,h) { caras++; return contar(new TH.CanvasTexture({width:w,height:h})); }
} } };
new Function('K','window', leer('fiesta-dados.js'))(K,win);
const D = K.games.FZ_DADOS;
function partida(durante) {
  visitas = materiales = 0;
  const st = Object.create(entorno.Stage.prototype);
  const scene = new TH.Scene();
  Object.assign(st, { keep:new Set([scene]), s:scene, retiros:new Map(), upd:[],
    r:{ dispose(){}, domElement:{remove(){}} } });
  const antes = caras, g0 = moldes;
  for (let ronda=1; ronda<=25; ronda++) {
    for(let i=0;i<4;i++) {
      const n = [1,2,3,1][i], dados = [];
      for(let j=0;j<n;j++){
        const d = D.make(D.theme('sensoji'),st);
        for (const m of d.material) { contar(m); materiales++; ok(m.emissiveMap===m.map,'Mapa de emisión'); }
        scene.add(d); dados.push(d); visitas++;
      }
      dados[0].material[0].opacity = .3;
      if(n>1) ok(dados[1].material[0].opacity===1,'Transparencia contagiada');
      if(durante && ronda===25 && n===3) break;
      for(const d of dados){
        if(D.retirar) { D.retirar(d); D.retirar(d); }
        else { scene.remove(d); d.material.forEach(m=>{m.map.dispose();m.dispose();});d.geometry.dispose(); }
      }
      ok(!scene.children.length,'Restos en el tablero');
      ok(vivos.size===(D.retirar?7:0),'Crecimiento entre tiradas');
    }
  }
  st.dispose();st.dispose();
  ok(vivos.size===0,'Recursos pendientes al cerrar');
  if (D.retirar) ok(caras-antes===6 && moldes-g0===1,'Molde por partida');
  console.log({ durante,caras:caras-antes,moldes:moldes-g0,visitas,materiales,pendientes:vivos.size });
}
partida(false);
partida(true);
if(D.retirar){
  const sinPartida=D.make(D.theme('sensoji'));
  D.retirar(sinPartida);
  ok(vivos.size===0,'Dado de demostración');
}
