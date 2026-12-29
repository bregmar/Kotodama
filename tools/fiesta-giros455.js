// Una sola escucha de orientación durante toda la sesión.
const fs=require('node:fs'),assert=require('node:assert/strict');
const K={games:{}},escuchas=[],document={body:{},querySelectorAll:()=>[],getElementById:()=>null};
let mutar;
class Observar{constructor(cb){mutar=cb;}observe(){}}
new Function('K','document','MutationObserver','addEventListener','requestAnimationFrame','setTimeout',fs.readFileSync('fiesta-edges.js','utf8'))(K,document,Observar,(tipo,f)=>escuchas.push(f),()=>{},()=>{});
const hijo={classList:{contains(){return false;},add(){}},querySelectorAll:()=>[]};
document.createElement=()=>({appendChild(){},dataset:{}});
for(let n=0;n<100;n++){
  const box={children:[hijo],dataset:{},classList:{contains:()=>true},isConnected:true,querySelectorAll:()=>[],insertBefore(){}};
  mutar([{addedNodes:[Object.assign(box,{nodeType:1})],removedNodes:[]}]);
  assert.equal(box.dataset.edges,'1');
  box.isConnected=false;
  mutar([{removedNodes:[box],addedNodes:[]}]);
}
assert.equal(escuchas.length,1);
escuchas[0]();
const src=fs.readFileSync('fiesta.js','utf8');
const Stage=new Function('localStorage','document','window','freeScene','return class {\n'+src.slice(src.indexOf('  descansoPodio('),src.indexOf('  cerrarRetratos()'))+'}')({},document,{},{});
const base={},st=Object.assign(new Stage(),{s:{},movil:true,keep:new Set([base])});
for(let i=1;i<=155;i++)st.cadencia(i*45);
assert(st.rendimiento.pendiente);assert(!st.ahorro);
st.s=base;st.cadencia(7200);
assert.equal(st.rendimiento.lentas,0);
let llamadas=0;st.aligerar=motivo=>{assert.equal(motivo,'ritmo');assert(!st.panelPodio);llamadas++;};
const panel={isConnected:true,classList:{contains:()=>true,add(){}}};
st.descansoPodio(panel,base);assert.equal(llamadas,1);assert.equal(st.panelPodio,panel);
console.log('100 juegos, una escucha de giro y solicitud conservada al volver al podio.');
