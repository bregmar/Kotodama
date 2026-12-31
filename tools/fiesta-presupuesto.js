// Desde la raíz, node tools/fiesta-presupuesto.js. El reloj está controlado.
// Se cuentan pases y superficies de Three, no FPS del dispositivo.
function pruebaGPU(THREE, K, reloj, error=false) {
  const tablero=new THREE.Scene(), mini=new THREE.Scene(), otro=new THREE.Scene();
  tablero.userData.look=true;
  const cam=new THREE.PerspectiveCamera(), st={s:tablero,cam,camAt:new THREE.Vector3()};
  cam.position.z=7;
  let pases=0, ancho=0, destinos=new Set(), max=0;
  const r={getDrawingBufferSize:s=>s.set(2145,1491),getPixelRatio:()=>1.818,
    setRenderTarget(o) {
      if(!o || destinos.has(o))return;
      destinos.add(o);
      const quitar=()=>{destinos.delete(o);o.removeEventListener('dispose',quitar)};
      o.addEventListener('dispose',quitar);
      max=Math.max(max,destinos.size);
      if(o.depthBuffer)ancho=o.width;
    },
    render(){if(error)throw Error('WebGL no disponible');pases++}};
  const lk=K.games.FZ_LOOK.attach(st);
  function paso(escena,cuadros,ms) {
    st.s=escena;
    let activo=false;
    for(let i=0;i<cuadros;i++){
      reloj.t+=ms;
      lk.frame(ms/1000,reloj.t/1000);
      pases=0;activo=lk.render(r,escena,cam);
    }
    return [activo?ancho:0,pases,destinos.size];
  }
  const medidas=[paso(tablero,300,16.67),paso(mini,50,16),paso(mini,260,24),
    paso(mini,260,37),paso(tablero,260,16),paso(otro,300,16)];
  // Cambio breve a un plano ya examinado. Debe recordar su coste.
  const vuelta=paso(mini,1,16), vuelta2=paso(tablero,20,16);
  lk.dispose();
  return {medidas,vuelta,vuelta2,max,resto:destinos.size,fallo:lk.failed};
}
if(typeof require==='function' && typeof window==='undefined') {
  const fs=require('node:fs'),assert=require('node:assert/strict');
  const win={matchMedia:()=>({matches:false})};
  new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(win,win);
  const K={games:{}},reloj={t:0,now(){return this.t}},localStorage={};
  new Function('window','K','localStorage','document','performance','console',fs.readFileSync('fiesta-look.js','utf8'))(win,K,localStorage,{},reloj,{warn(){}});
  for(let i=0;i<25;i++){
    // En la escena más lenta queda un solo pase final sobre el mismo destino.
    // Sin él (kFzLigero=0) se pinta directo y se sueltan las superficies.
    const directo=i%2; localStorage.kFzLigero=directo?'0':'1';
    const lento=directo?[0,0,0]:[1609,2,5];
    const p=pruebaGPU(win.THREE,K,reloj);
    assert.deepEqual(p.medidas,[[2145,7,5],[2145,9,5],[1823,7,5],lento,[2145,7,5],[2145,9,5]]);
    assert.equal(p.max,5);assert.equal(p.resto,0);assert(!p.fallo);
    assert.deepEqual(p.vuelta.slice(0,2),lento.slice(0,2));assert.deepEqual(p.vuelta2,[2145,7,5]);
  }
  const fallo=pruebaGPU(win.THREE,K,reloj,true);
  assert(fallo.fallo && fallo.resto===0);
  localStorage.kFzRitmoGPU='0';
  assert(pruebaGPU(win.THREE,K,reloj).fallo);
  console.log('25 ciclos de cambio de escena, recuperación del tablero, fallo real y opción clásica correctos.');
}
