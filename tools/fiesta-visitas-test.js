// Desde la raíz del repositorio, node tools/fiesta-visitas-test.js
// Escena mínima sin WebGL. Comprueba los vértices producidos por el módulo de la app.
const src = require('fs').readFileSync('fiesta-paisaje.js', 'utf8');
const boards = 'sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
function check(ok, msg) { if (!ok) throw new Error(msg); }
class Attribute {
  constructor(v, size) { this.array = new Float32Array(v); this.count = v.length / size; }
  setUsage() {}
  getX(i) { return this.array[3*i]; }
  getY(i) { return this.array[3*i+1]; }
  getZ(i) { return this.array[3*i+2]; }
  setXYZ(i,x,y,z) { this.array[3*i]=x; this.array[3*i+1]=y; this.array[3*i+2]=z; }
}
class Mesh {
  constructor(geometry) {
    this.geometry = geometry;
    this.position = { set(x,y,z) { Object.assign(this,{x,y,z}); } };
    this.instanceMatrix = {};
  }
  setMatrixAt() {}
}
const THREE = {
  Float32BufferAttribute: Attribute, Mesh, InstancedMesh: Mesh,
  BufferGeometry: class {
    constructor() { this.attributes = {}; }
    setAttribute(k,v) { this.attributes[k]=v; }
    computeVertexNormals() { this.attributes.normal = new Attribute(this.attributes.position.array, 3); }
  },
  Color: class { set(n) { this.r=(n>>16)/255; this.g=(n>>8&255)/255; this.b=(n&255)/255; } },
  Matrix4: class { makeTranslation() {} }, MeshBasicMaterial: class {}, MeshStandardMaterial: class {}
};
function scene(id, {reduce=false, off=false, small=false}={}) {
  const G = { FZ_TK:{rng: seed=>()=> (seed=seed*16807%2147483647)/2147483647} };
  const win = { THREE, matchMedia: ()=>({matches:reduce}) };
  new Function('K','window','screen','navigator','localStorage',src)(
    {games:G},win,{width:small?390:1024,height:768},{userAgent:''},off?{kFzVisitas:'0'}:{});
  const objects = [], m = new Float32Array(16);
  m[5]=1; m[12]=2;
  const s = {
    add(o) { objects.push(o); },
    traverse(fn) { fn({isInstancedMesh:true,count:1,material:{customProgramCacheKey:()=> 'windlindo'},instanceMatrix:{array:m}}); }
  };
  const obj = {parent:s, position:{x:50,y:0,z:50}};
  const S = {bi:boards.indexOf(id),nodes:[{x:0,z:0,nx:[]}],pl:[{obj}],cur:0,round:1};
  const st = {s,upd:[]};
  G.FZ_PAIS.borders(st,S,id);
  const focus = () => Object.assign(obj.position,id==='shibuya'?{x:-13,z:6}:{x:0,z:0});
  return {S,st,objects,focus,visit:objects.find(m=>m.name==='fz-visitas'),tick:t=>st.upd.forEach(f=>f(t,.016))};
}
for (const id of boards) {
  const {S,objects,visit,focus,tick} = scene(id);
  check(objects.length===2 && visit, id+' debe añadir una sola malla');
  tick(0); check(!visit.visible,id+' lejos');
  focus(); tick(.5); tick(1);
  check(visit.visible,id+' cerca');
  const pos = visit.geometry.attributes.position;
  check(pos.count===126,id+' límite de triángulos');
  for (let i=61;i<270;i++) {
    tick(i/60);
    for(let j=0;j<pos.count;j++) check(Math.hypot(pos.getX(j),pos.getZ(j))<1.05 &&
      pos.getY(j)>0 && pos.getY(j)<2.2,id+' volumen local');
  }
  tick(5); tick(8); check(!visit.visible,id+' una sola aparición');
  S.round++; tick(9); tick(10); check(visit.visible,id+' siguiente turno');
  S.consultaMapa={}; tick(11); check(!visit.visible,id+' al consultar');
  check(!scene(id,{off:true}).visit && !scene(id,{reduce:true}).visit,id+' accesibilidad');
  check(scene(id,{small:true}).visit.geometry.attributes.position.count===84,id+' móvil');
}
console.log('Visitas en los diez tableros, verificadas');
