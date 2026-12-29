// node tools/fiesta-vibrisas456.js
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=f=>fs.readFileSync(require.resolve('../'+f+'.js'),'utf8');
const w={matchMedia:()=>({matches:false})};
new Function('window','self',leer('vendor/three'))(w,w);
new Function('window','localStorage',leer('caras')
 .replace('const animarPuntas =','const animarPuntas = window.animar =')
 .replace('const vibrisasNeko =','const vibrisasNeko = window.bigotes ='))(w,{});
const perfiles='neko kitsune inoshishi komaa komaun ryu grulla kodama kappa tengu geisha zumian'.split(' ');
function muestra(id,hz,modo,semilla=311){
  const tick=w.animar('fz:'+id,semilla);
  const campos=['izq','der','impulso','quietud'];
  const r=[];
  for(let n=0;n<2*hz;n++){
    const t=n/hz;
    const premio=modo==='pierde'||modo==='gana'||modo==='testigo';
    const pago=premio&&{propio:modo!=='testigo',pierde:modo!=='gana',
      sorpresa:t<.1?1:0,pena:modo!=='gana'&&t>.1&&t<.8?1:0};
    const gesto=tick(1/hz,premio?'idle':modo,pago,null,0,null,0,-Infinity,null,[0,0,0,0,0]);
    assert(campos.every(c=>Number.isFinite(gesto[c])&&Math.abs(gesto[c])<=1.01));
    r.push({...gesto});
  }
  return r;
}
const firmas=new Set();
for(const id of perfiles){
 for(const h of [30,60,120]){
  const gana=muestra(id,h,'gana'),pierde=muestra(id,h,'pierde');
  const testigo=muestra(id,h,'testigo'),victoria=muestra(id,h,'win');
  const pico=arr=>Math.max(...arr.map(p=>p.izq+p.der));
  const eleva=arr=>Math.min(...arr.map(p=>p.izq+p.der));
  assert(pico(pierde)>1.54);
  assert(eleva(gana)<-1.24&&eleva(victoria)<-1.24);
  assert(pico(testigo)<.51*pico(pierde));
  assert(pierde[Math.round(.6*h)].quietud>.78);
  assert(Math.abs(pierde.at(-1).impulso)<.03);
  assert.notDeepEqual(muestra(id,h,'win',953),victoria);
  if(h===60)firmas.add(victoria.slice(0,72).map(k=>(k.izq-k.der+k.impulso).toFixed(2)).join());
 }
}
assert.equal(firmas.size,perfiles.length);
// Si la cámara encuentra al personaje a media recogida, la primera pose
// debe corresponder a esa fase y no al inicio de la sorpresa.
new Function('K','window','localStorage',leer('fiesta-anim'))(w.K,w,{});
const recibir=w.K.games.FZ_ANIM.recibir('neko');
for(const tipo of ['pierde','sello','objeto']){
  const giro=w.animar('fz:neko',45);
  const r=recibir(tipo,.44,true,1);
  assert.equal(r.fase,.44);r.pierde=tipo==='pierde';r.objeto=tipo==='objeto';
  const gesto=giro(1/60,'idle',r,null,0,null,0,-Infinity,null,[0,0,0,0,0]);
  if(r.pierde)assert(gesto.izq>.65&&gesto.der>.65);
  else assert(gesto.izq<=0&&gesto.der<=0);
}
const T=w.THREE,par=new T.Group(),bigotes=w.bigotes({par,inv:new T.Matrix4()});
assert.equal(par.children.length,1);
const geo=par.children[0].geometry,a=geo.attributes.position;
assert.equal(a.count,72);
const inicio=Array.from(a.array);
for(let i=0;i<72;i++){
 const k=i<32?1:-1;
 bigotes.mover(1/60,k,-k,k<0?1:0,k>0?1:0,.8);
 for(let j=0;j<4;j++){
   const ix=j*18;
   assert.equal(a.getY(ix),inicio[ix*3+1]);
   assert(Math.abs(a.getY(ix+16)-inicio[(ix+16)*3+1])<.056);
 }
}
assert.notDeepEqual(Array.from(a.array),inicio);
assert(a.array.every(Number.isFinite));bigotes.fin();assert(!par.children.length);
console.log('Doce perfiles, tres frecuencias, emociones opuestas con y sin testigos, variaciones y 4 vibrisas ancladas con liberación correcta.');
