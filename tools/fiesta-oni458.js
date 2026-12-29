// node tools/fiesta-oni458.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vs=fs.readFileSync(require.resolve('../fiesta-minis-vs.js'),'utf8');
const desde=vs.indexOf('const sesgoOni ='),hasta=vs.indexOf('DUEL.mame =',desde);
const {sesgoOni,abrirShoji,visibleOni}=new Function(vs.slice(desde,hasta)+'return {sesgoOni,abrirShoji,visibleOni};')();
const hoja=()=>({scale:{},position:{}});
const hueco=(sesgo,open)=>{
  const W={sh:hoja(),sh2:hoja(),sesgo,open};
  abrirShoji(W);
  const {sh,sh2}=W;
  assert(Math.abs(sh.position.x-.28*sh.scale.x+.56)<1e-8);
  assert(Math.abs(sh2.position.x+.28*sh2.scale.x-.56)<1e-8);
  const izq=sh.position.x+.28*sh.scale.x,der=sh2.position.x-.28*sh2.scale.x;
  assert(izq<=0&&der>=0&&der<=.56&&izq>=-.56);
  return {izq,der,ancho:der-izq};
};
for(let i=0;i<=100;i++){
  const open=i*.01;
  for(const sesgo of [0,.58,.86]){
    const a=hueco(sesgo,open),b=hueco(-sesgo,open);
    assert.equal(a.ancho,b.ancho);assert.equal(a.izq+ b.der,0);
    if(open>.68)assert(a.der>.34&&a.izq<=0,'Al menos un ojo entero y el centro');
    if(!open)assert.equal(a.ancho,0);
  }
}
for(const t of [1,5.9,6,10,12,14,19]){
  let parciales=0;
  for(let i=0;i<20;i++){
    const s=sesgoOni(t,i%3,i);
    assert.equal(s,sesgoOni(t,i%3,i));
    if(s)parciales++;
  }
  assert.equal(parciales,t<6?0:t<12?10:15);
}
for(const kind of ['oni','good']){
  for(const sesgo of [0,.58,-.58,.86,-.86]){
    const w={kind,sesgo,open:.42,spin:0};
    assert(!visibleOni(w),'Amago');
    w.open=.61;assert.equal(visibleOni(w),!sesgo);
    w.open=1;assert(visibleOni(w));
    w.spin=.5;assert(!visibleOni(w),'De perfil');
    w.spin=.92;assert(visibleOni(w));
    w.pending=true;assert(!visibleOni(w),'Ocupante ya reservado');
  }
}
assert(!visibleOni({kind:'hit',open:1}));
assert(!visibleOni({kind:null,open:1}));
console.log('Oni · apertura en tres etapas, dos sentidos, ojos visibles, amagos, giros y reserva.');
// Los tres modelos de producción se pueden girar por completo detrás del
// papel. El radio máximo de sus vértices acota cualquier rotación posible.
global.window=global;global.K={games:{}};
const nada=()=>{};
const lienzo=new Proxy({createRadialGradient(){return {addColorStop:nada};}},{get:(o,p)=>o[p]||nada});
global.document={createElement:()=>({getContext:()=>lienzo})};
require('../vendor/three.js');require('../fiesta-mascaras.js');
const [,centro,escala]=vs.match(/soporte.position.z = ([.\d]+); soporte.scale.z = ([.\d]+)/);
const [,grosor,papel]=vs.match(/new TH.BoxGeometry\(\.56, 1.09, ([.\d]+)\), paper, -\.28, 0, ([.\d]+)/);
const v=new THREE.Vector3();
for(const tipo of ['aka','ao','okame']){
  const m=K.games.FZ_MASK(tipo);
  m.updateMatrixWorld(true);
  let radio=0;
  m.traverse(obj=>{
    const a=obj.geometry?.attributes.position;if(!a)return;
    for(let i=0;i<a.count;i++){
      v.set(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(obj.matrixWorld);
      radio=Math.max(radio,v.length());
    }
  });
  assert(radio>0&&+centro+radio*escala<papel-grosor/2,tipo+' frente');
  assert(+centro-(radio+.06)*escala>.025,tipo+' fondo');
}
console.log('Los tres modelos permanecen entre el fondo y el papel durante el giro.');
