// Desde la raíz, node tools/fiesta-floracion.js. Usa el Three de Kotodama.
const fs = require('fs');
const src = fs.readFileSync('fiesta-paisaje.js','utf8');
const TH = new Function('window',fs.readFileSync('vendor/three.js','utf8')+';return window.THREE;')({});
const ids='sensoji chureito katsuoji kinkakuji ginkakuji yasaka nara shibuya kasuga zojoji'.split(' ');
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
function prueba(id,n=1,small=false,off=false,reduce=false,rocio=true) {
  const G={FZ_TK:{rng:seed=>()=> (seed=seed*16807%2147483647)/2147483647}};
  const win={THREE:TH,matchMedia:()=>({matches:reduce})};
  const local=off?{kFzFloracion:'0'}:{};
  if(!rocio)local.kFzRocio='0';
  new Function('K','window','navigator','screen','localStorage',src)({games:G},win,
    {userAgent:small?'iPhone':'iPad'},{width:1024,height:768},local);
  const s=new TH.Scene(), st={s,upd:[]};
  const mat=new TH.MeshBasicMaterial();
  mat.customProgramCacheKey=()=> 'windlindo';
  const lote=new TH.InstancedMesh(new TH.BufferGeometry(),mat,n);
  const nodes=[];
  for(let i=0;i<n;i++){
    lote.setMatrixAt(i,new TH.Matrix4().makeTranslation(i*6,0,0));
    nodes.push({x:i*6+2,z:0,nx:[]});
  }
  s.add(lote);
  const S={bi:ids.indexOf(id), nodes};
  G.FZ_PAIS.borders(st,S,id);
  const jardin=s.children.find(o=>o.name==='fz-borduras');
  const visita=s.children.find(o=>o.name==='fz-visitas');
  const {position:pos,color,normal,bend}=jardin.geometry.attributes;
  const sh={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <normal_fragment_begin>\n#include <color_fragment>',uniforms:{}};
  jardin.material.onBeforeCompile(sh);
  const furin=s.getObjectByName('fz-furin');
  const campana={uniforms:{}, vertexShader:'#include <begin_vertex>'};
  if(furin)furin.material.onBeforeCompile(campana);
  return {jardin,visita,pos,color,normal,bend,sh,furin,campana,sitios:s.userData.furin,st,S};
}
for (const id of ids) {
  const full=prueba(id), movil=prueba(id,1,true), base=prueba(id,1,false,true), quieto=prueba(id,1,false,false,true);
  const anterior=prueba(id,1,false,false,false,false);
  check(anterior.pos.count===full.pos.count,id+' presupuesto de rocío');
  check(full.color.array.some((x,i)=>x!==anterior.color.array[i]),id+' segunda variedad');
  check(full.sh.fragmentShader.includes('vec2 gota')&&!anterior.sh.fragmentShader.includes('vec2 gota'),id+' lente');
  check(!!full.st.s.userData.raices===(id!=='shibuya'),id+' sombra solo en tierra');
  for(const {pos,color,normal,bend} of [full,movil]){
    check(pos.count===color.count && normal.count===pos.count && bend.count===pos.count,id+' atributos');
    for(let j=0;j<pos.count;j++) {
      check(Math.hypot(pos.getX(j),pos.getZ(j))<.57,id+' fuera del jardín');
      check(pos.getY(j)>=0 && pos.getY(j)<.95 && Math.abs(pos.getY(j)-bend.getX(j))<1e-6,id+' altura');
      check(normal.getY(j)>.82 && Number.isFinite(color.getX(j)),id+' normal y color');
    }
  }
  check(full.visita.geometry.attributes.position.usage===35048,id+' uso válido de WebGL');
  check(!quieto.visita && !quieto.sh.uniforms.windTime,id+' movimiento reducido');
  check(full.sh.vertexShader.includes('float vaiven') && !base.sh.vertexShader.includes('float vaiven'),id+' apagado');
  for(const p of [full,movil,quieto]){
    const lamina=p.jardin.geometry.attributes.lamina;
    check(lamina.itemSize===4 && lamina.count===p.pos.count && lamina.array.every(Number.isFinite),id+' lámina');
    let hojas=false, flores=false;
    for(let i=0;i<lamina.count;i++){
      hojas ||= lamina.getW(i)<0;
      flores ||= lamina.getW(i)>0;
    }
    check(hojas && flores,id+' nervaduras');
  }
  check(!base.jardin.geometry.attributes.lamina && !quieto.sh.uniforms.visita,id+' modos clásicos');
  const foco=full.sh.uniforms.visita.value;
  const avanzar=t=>full.st.upd.forEach(f=>f(t));
  avanzar(0);
  full.S.aveTablero={visible:true,position:{x:1.75,z:2.5}};
  avanzar(.1);
  check(foco.x===1.75 && foco.z===2.5 && foco.y>0 && foco.y<1,id+' soplo de aterrizaje');
  full.S.consultaMapa={};
  const fuerza=foco.y;
  avanzar(.2);
  check(foco.y<fuerza && foco.y>0,id+' retirada suave');
  check(full.pos.count/3<=195 && movil.pos.count/3<=132 && movil.pos.count<full.pos.count,id+' presupuesto');
  check(full.furin && full.campana.uniforms.hora && full.sitios.length===full.furin.count,id+' fūrin');
  check(quieto.furin && !quieto.campana.uniforms.hora && !quieto.sitios,id+' campana en reposo');
  const attrs=full.furin.geometry.attributes;
  check(attrs.position.array.every(Number.isFinite) && attrs.position.count===attrs.colgante.count,id+' ejes de papel');
  check(attrs.colgante.array.includes(2) && attrs.colgante.array.includes(1),id+' articulación');
  const otra=prueba(id);
  check(full.pos.array.every((n,k)=>n===otra.pos.array[k]),id+' reproducción');
  const lleno=prueba(id,61);
  check(lleno.furin.count<=12 && lleno.furin.count===lleno.sitios.length,id+' lote de campanas');
  for(const [i,p] of lleno.sitios.entries()) {
    for(const q of lleno.sitios.slice(i+1)) check(Math.hypot(p[0]-q[0],p[2]-q[2])>=6,id+' distancia entre faroles');
  }
  if(id==='shibuya') check(lleno.jardin.count===3 && lleno.pos.count===full.pos.count,id+' instancias');
  else check(lleno.pos.count===full.pos.count*54,id+' límite de 54 ubicaciones');
  console.log(id+' · triángulos por planta en las dos calidades '+full.pos.count/3+' / '+movil.pos.count/3);
}

// El relieve se forma con las filas originales del techo y sin abrir juntas.
function techos(col,opciones={}) {
  const G={};
  new Function('K','window','localStorage',fs.readFileSync('fiesta-fx2.js','utf8'))(
    {games:G},{THREE:TH},opciones);
  return G.FZ_FX2.roofGeo(6.3,3.6,1.1,{col}).attributes;
}
for (const color of [0x315969,0xd48e14]) {
  const base=techos(color,{kFzCeramica:'0'}),nuevo=techos(color),juntas=new Map();
  check(base.position.count===nuevo.position.count,'presupuesto de tejas');
  check(nuevo.position.array.some((n,k)=>n!==base.position.array[k]),'relieve visible');
  for(let i=0;i<base.position.count;i++){
    const punto=p=>[p.getX(i),p.getY(i),p.getZ(i)];
    const a=punto(base.position),b=punto(nuevo.position);
    check(b.every(Number.isFinite)&&Math.abs(a[1]-b[1])<.05,'límites del relieve');
    const clave=a.join(',');
    if(juntas.has(clave)) check(juntas.get(clave)===b.join(','),'tejas sin grietas');
    juntas.set(clave,b.join(','));
  }
}
