// Coste con tiempos de cuadro controlados, sin cronometrar la GPU del anfitrión.
function medirMargen(THREE,K,reloj) {
  const tablero=new THREE.Scene(), juego={}, otro={};
  tablero.userData.look=true;
  const st={s:tablero,cam:new THREE.PerspectiveCamera(),camAt:new THREE.Vector3()};
  st.cam.position.z=8;
  const destinos=new Set(), lk=K.games.FZ_LOOK.attach(st);
  let ancho, max=0;
  const r={getDrawingBufferSize:s=>s.set(2145,1491),getPixelRatio:()=>1.818,
    render(){},setRenderTarget(o) {
      if(!o || destinos.has(o))return;
      destinos.add(o);
      const fin=()=>{destinos.delete(o);o.removeEventListener('dispose',fin)};
      o.addEventListener('dispose',fin);
      max=Math.max(max,destinos.size);
      if(o.depthBuffer)ancho=o.width;
    }};
  function paso(ms,n=1) {
    for(let i=0;i<n;i++) {
      reloj.t+=ms;lk.frame(ms/1000,reloj.t/1000);
      if(!lk.render(r,st.s,st.cam))ancho=0;
    }
    return ancho;
  }
  const cambiar=m=>{K.games.FZ_CURM=m;st.s=m?new THREE.Scene():tablero;return paso(16)};
  const base=paso(16,300);
  cambiar(juego);paso(16,74);
  let demora=0;
  while (demora<300 && ancho===base){paso(25);demora++}
  const suave=ancho, intenso=paso(25,230);
  const vuelta=cambiar(null), repetido=cambiar(juego);
  // Probar que los tirones sueltos no reducen el detalle de otra escena.
  cambiar(otro);
  for(let i=0;i<25;i++){paso(16,47);paso(60)}
  const siguiente=ancho;
  cambiar(juego);
  const estable=paso(16,800);
  cambiar(null);
  const recuperado=cambiar(juego);
  lk.dispose();K.games.FZ_CURM=null;
  return {base,demora,suave,intenso,vuelta,repetido,siguiente,estable,recuperado,max,resto:destinos.size};
}
if(typeof require==='function' && typeof window==='undefined'){
  const fs=require('node:fs'),assert=require('node:assert/strict');
  const w={matchMedia:()=>({matches:false})},K={games:{}},reloj={t:0,now(){return this.t}};
  new Function('window','self',fs.readFileSync('vendor/three.js','utf8'))(w,w);
  new Function('window','K','localStorage','document','performance',fs.readFileSync('fiesta-look.js','utf8'))(w,K,{},{},reloj);
  for(let i=0;i<25;i++)assert.deepEqual(medirMargen(w.THREE,K,reloj),
    {base:2145,demora:96,suave:1823,intenso:1609,vuelta:2145,repetido:1823,siguiente:2145,estable:2145,recuperado:2145,max:5,resto:0});
  console.log('25 series con recuperación de detalle y liberación de búferes.');
}
