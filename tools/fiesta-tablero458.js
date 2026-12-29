// node tools/fiesta-tablero458.js
// La visita cambia de padre, vuelve al tablero o entrega su pieza al ganador.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'), win={};
new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
const T=win.THREE, fuente=fs.readFileSync('fiesta.js','utf8');
const bloque=(a,b)=>fuente.slice(fuente.indexOf(a),fuente.indexOf(b,fuente.indexOf(a)));
const {Stage,vigilarTablero,depurarTablero}=new Function('T','G','localStorage',
  bloque('const texOf =','let loopErrN =')+bloque('class Stage {','// ---------- tablero (grafo')+
  'return {Stage,vigilarTablero,depurarTablero};')(()=>T,{},{});
function escenario() {
  const s=new T.Scene(), geo=new T.BoxGeometry(), mapa=new T.CanvasTexture({});
  const st=Object.assign(Object.create(Stage.prototype),{movil:true,s,keep:new Set([s]),
    moldeDado:{geo,mapas:[mapa]},retiros:new Map(),cerrarRetratos(){}});
  vigilarTablero(st,s);
  return st;
}
let bajas=0, fallos=0;
const contar=()=>bajas++, rechazar=()=>fallos++;
for(const ceremonia of [true,false]){
  const st=escenario(), base=st.s;
  const dado=new T.Mesh(st.moldeDado.geo,new T.MeshBasicMaterial({map:st.moldeDado.mapas[0]}));
  dado.geometry.addEventListener('dispose',rechazar);
  dado.material.map.addEventListener('dispose',rechazar);
  const viajera=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  viajera.geometry.addEventListener('dispose',rechazar);
  viajera.material.addEventListener('dispose',rechazar);
  for(let i=1;i<=25;i++){
    const grupo=new T.Group(), hoja=new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial({map:new T.CanvasTexture({})}));
    for (const o of [hoja.geometry,hoja.material,hoja.material.map]) o.addEventListener('dispose',contar);
    base.add(grupo);grupo.add(hoja,viajera,dado);base.remove(grupo);base.add(viajera);
    if(i%2)hoja.material.map.dispose();
    const antes=bajas;
    depurarTablero(st,base);
    assert.equal(bajas-antes,3-i%2);
    assert.equal(fallos,0);
    assert.equal(st.descartes.size,0);
    assert.equal(!!viajera.geometry.hasEventListener('dispose',st.descartes.alLiberar),false);
  }
  base.remove(viajera);
  if(ceremonia) {
    const podio=new T.Scene();
    podio.add(viajera);
    st.escenaFinal(podio);
    assert.equal(fallos,0);
  }else{
    const recursos=new Set();
    depurarTablero(st,base,recursos);
    assert(recursos.has(viajera.geometry)&&recursos.has(viajera.material));
  }
  assert.equal(st.descartes,null);
  assert.equal(base._listeners.childremoved.length,0);
}
assert.equal(bajas,150);
console.log('50 vueltas, 150 recursos liberados una vez. Ficha, dado, traspaso al podio y salida verificados.');
