// Desde la raíz, node tools/fiesta-relevo-sombra.js
// En el navegador, tools/fiesta-relevo-sombra.html ejecuta la misma secuencia en WebGL.
function cambios(T,src,renderer,lado=2048,storage={}) {
  const tramo=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
  const timers=new Set();
  const Stage=new Function('T','G','localStorage','setTimeout','clearTimeout','skyTex',
    tramo('const texOf =','let loopErrN =')+tramo('class Stage {','// ---------- tablero (grafo')+
    'return Stage;')(()=>T,{},storage,fn=>{timers.add(fn);return fn;},f=>timers.delete(f),()=>null);
  const st=Object.assign(Object.create(Stage.prototype),{
    keep:new Set(),retiros:new Map(),r:renderer||{shadowMap:{enabled:true}}
  });
  const scene=()=>{
    const s=st.newScene(), sol=s.userData.sun;
    sol.shadow.mapSize.set(lado,lado);
    const cubo=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
    cubo.castShadow=cubo.receiveShadow=true;
    s.add(cubo);
    return s;
  };
  const tab=scene(), base=tab.userData.sun;
  st.keep.add(tab);st.setScene(tab);
  tab.userData.sun=null; // FX toma el control en los tableros.
  const cam=new T.PerspectiveCamera(54,1,.05,30);
  cam.position.z=3;
  const vistos=new WeakSet();let altas=0,bajas=0,pico=0;
  const dibujar=(sc,sol)=>{
    if(renderer)renderer.render(sc,cam);
    else if(!sol.shadow.map)sol.shadow.map=new T.WebGLRenderTarget(lado,lado);
    const mapa=sol.shadow.map;
    if(!mapa || mapa.width!==lado)throw Error('Mapa de sombra ausente');
    if(!vistos.has(mapa)){
      altas++; vistos.add(mapa);
      mapa.addEventListener('dispose',()=>bajas++);
    }
    pico=Math.max(pico,altas-bajas);
  };
  const drenar=()=>{for(const t of timers)t();timers.clear();};
  dibujar(tab,base);
  const puntos=[];
  for(let n=1;n<=25;n++){
    const s=scene(), sol=s.userData.sun;
    st.setScene(s);dibujar(s,sol);
    st.setScene(tab);
    if(n%5===0){st.setScene(s);st.setScene(tab);}
    drenar();dibujar(tab,base);
    if([1,10,16,25].includes(n))puntos.push([n,altas,bajas,altas-bajas]);
  }
  st.keep.clear();
  st.setScene(tab);st.setScene(new T.Scene());drenar();
  return {altas,bajas,pico,puntos,resto:altas-bajas,pendientes:st.retiros.size};
}
if(typeof require==='function' && typeof window==='undefined') {
  const fs=require('node:fs'),assert=require('node:assert/strict');
  global.window=global;require('../vendor/three.js');
  const src=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
  const normal=cambios(THREE,src);
  assert.deepEqual([normal.altas,normal.bajas,normal.pico,normal.pendientes],[1,1,1,0]);
  const clasico=cambios(THREE,src,null,2048,{kFzRelevoSombra:'0'});
  assert.equal(clasico.altas,26);
  assert.equal(clasico.resto,0);
  const metodo=src.slice(src.indexOf('  relevarSombra('),src.indexOf('  escenaFinal(s)'));
  const check=new Function('localStorage','return ({'+metodo+'}).relevarSombra;')({});
  const old={},s={};
  for(const motivo of ['resolución','propio','congelada','doble','desactivada']){
    const a=new THREE.DirectionalLight(),b=new THREE.DirectionalLight();
    a.parent=old;b.parent=s;b.castShadow=true;
    const mapa=a.shadow.map=new THREE.WebGLRenderTarget(512,512);
    if(motivo==='resolución')b.shadow.mapSize.x=128;
    if(motivo==='propio')b.shadow.map={};
    if(motivo==='congelada')b.shadow.autoUpdate=false;
    if(motivo==='doble')a.shadow.mapPass={};
    check.call({soles:new WeakMap([[old,a],[s,b]]),r:{shadowMap:{enabled:motivo!=='desactivada'}}},old,s);
    assert.equal(a.shadow.map,mapa,motivo);
  }
  console.log(normal);
}
