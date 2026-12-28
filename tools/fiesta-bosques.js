// Desde la raíz, node tools/fiesta-bosques.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const ids=['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka'];
function nuevo(off=false,reducido=false){
 let seed=295,muestras=0;
 const G={FZ_BOARDS:ids.map(id=>({id})),FZ_LAYOUT:[],FZ_MECA:{defs:{}}};
 const arit=Object.create(Math);
 arit.random=()=>{muestras++;return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)};
 const pincel=new Proxy({createLinearGradient:()=>({addColorStop(){}})}, {get:(obj,key)=>obj[key]||(()=>{})});
 const ctx=vm.createContext({K:{games:G},Math:arit,localStorage:off?{kFzBosque:'0'}:{},document:{createElement:()=>({getContext:()=>pincel})},matchMedia:()=>({matches:reducido})});
 ctx.window=ctx;
 for (const n of ['vendor/three','fiesta-fx','fiesta-fx2','fiesta-scene2']) vm.runInContext(fs.readFileSync(n+'.js','utf8'),ctx);
 G.FZ_S2.seed(297);
 return {X:G.FZ_S2,Y:G.FZ_FX2,THREE:ctx.THREE,nd:()=>muestras}
}
const normal=nuevo(), base=nuevo(true), quieto=nuevo(false,true);
const tipos=[
 ['Y','sakura',3644],['Y','maple',3076],['Y','cedar',700],['Y','pine',1008],
 ['X','maple',2002],['X','pine2',640],['X','niwaki',1480],['X','bamboo',1344]
];
const material=m=>{
 const s={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <worldpos_vertex>',fragmentShader:'#include <color_fragment>'};
 m.onBeforeCompile(s);
 return s;
};
for (const [grupo,especie,limite] of tipos) {
 const perfil=grupo+'.'+especie;
 const arbol=normal[grupo][especie]();
 const respaldo=base[grupo][especie]();
 const enReposo=quieto[grupo][especie]();
 assert.equal(arbol.children.length,1,perfil+' llamadas de dibujo');
 const estado=normal.X.sr(); assert.equal(estado,quieto.X.sr());
 assert.equal(estado,base.X.sr(),perfil+' altera las siguientes posiciones');
 if(grupo==='Y') {
  assert.equal(normal.nd(),base.nd(),perfil+' muestreo de instancias');
  assert.deepEqual(JSON.parse(JSON.stringify(arbol.userData.top)),JSON.parse(JSON.stringify(respaldo.userData.top)),perfil+' apoyo de adornos');
 }
 const {geometry:g,material:m}=arbol.children[0];
 const {position:p,normal:n,brote:b,color:c}=g.attributes;
 assert.ok(p.count/3<=limite,perfil+' triángulos');
 for(const a of [p,n,b,c]){
  assert.equal(a.count,p.count);
  assert.ok(a.array.every(Number.isFinite));
 }
 assert.ok(b.array.includes(2) && b.array.includes(0),perfil+' no diferencia raíces y puntas');
 for(let i=0;i<p.count;i++){
  const h=p.getY(i),f=b.getX(i);
  if(h<=.1) assert.equal(f,0,perfil+' pie móvil');
  assert.ok(f>=0&&f<=2);
  assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.995,perfil+' normal degenerada');
 }
 const viento=material(m), calma=material(enReposo.children[0].material), previo=material(respaldo.children[0].material);
 assert.ok(viento.vertexShader.includes('float flexible'));
 assert.equal(viento.uniforms.uHojas.value,m.kHojas);
 assert.ok(!calma.vertexShader.includes('float flexible') && calma.vertexShader.includes('vec2 viento = vec2(0.)'));
 assert.ok(!previo.vertexShader.includes('float flexible') && !respaldo.children[0].geometry.attributes.brote);
 assert.ok(p.array.every((v,i)=>v===enReposo.children[0].geometry.attributes.position.array[i]),perfil+' al reducir movimiento');
 console.log(perfil+' · '+(p.count/3)+' triángulos, una malla');
}
// Cada abanico de arce y cerezo debe compartir un punto de apoyo con
// la envolvente de la copa, incluso en los lóbulos hundidos.
for(const [clave,forma] of [['tree','ico1'],['sakura','ico1'],['tree','momiji']]){
 for(let variante=0;variante<5;variante++){
  const lote=normal.Y.follaje(clave);
  lote.add(forma,(variante+.1)/17,0,0,1,1,1,0x55aa44);
  const {position:p,brote:b}=lote.geometry().attributes;
  const punto=i=>[p.getX(i),p.getY(i),p.getZ(i)].join(',');
  const superficie=new Set(), hojas=[];
  for(let i=0;i<p.count;i+=3) {
   const cara=[i,i+1,i+2];
   if(cara.every(j=>b.getX(j)===1)) cara.forEach(j=>superficie.add(punto(j)));
   else hojas.push(cara);
  }
  assert.ok(hojas.length>0);
  for(const cara of hojas) assert.ok(cara.some(j=>b.getX(j)===1 && superficie.has(punto(j))),forma+' hoja suelta');
 }
}
console.log('Anclaje de hojas verificado en 15 variantes de copa.');
