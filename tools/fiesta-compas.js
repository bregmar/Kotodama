// node tools/fiesta-compas.js · sin red ni altavoces
const assert=require('node:assert/strict'),fs=require('node:fs');
const leer=k=>fs.readFileSync(require.resolve('../'+k+'.js'),'utf8');
const K={}, preferencias={}, win={matchMedia:()=>({matches:false})};
new Function('K','localStorage','window',leer('fiesta-anim'))(K,preferencias,win);
const A=K.games.FZ_ANIM;
const id=['neko','kitsune','komaa','komaun','kappa','inoshishi','ryu','grulla','fenix',
  'tengu','raijin','geisha','zumian','samurai','monje','buda','kodama','hakuryu'];
const firmas=new Set(),matices=new Set();
for (const k of id) {
  let base;
  for(const hz of [30,60,120]) {
    const preparar=A.prepararDado(k,false,1);
    let estado, avisos=0;
    for (let j=0;j<12*hz;j++) {
      const r=preparar(1/hz,j<8*hz?0:1,1,j===8*hz-1?1:0);
      if(estado) assert.equal(estado,r);
      estado=r;
      for(const v of Object.values(r)) if(typeof v==='number') assert(Number.isFinite(v)&&Math.abs(v)<1.5,k);
      if (r.llama) {assert(j/hz<1.45);avisos++;}
      if (j===hz*1.4-1) {
        const muestra=[r.giro,r.alto,r.lado,r.palmas,r.pecho];
        if(base) muestra.forEach((v,i)=>assert(Math.abs(v-base[i])<.0001,k));
        else {base=muestra;firmas.add(muestra.join());matices.add(r.voz);}
      }
    }
    assert.equal(avisos,1);
  }
  const lento=A.prepararDado(k,true,2);
  for(let j=0;j<180;j++) { const p=lento(1/30,0,0,0);assert(!p.llama && p.alto>-.11); }
}
assert.equal(firmas.size,18);assert.equal(matices.size,5);
preferencias.kFzVida='0';assert(!A.prepararDado('ryu'));delete preferencias.kFzVida;
win.matchMedia=()=>({matches:true});assert(!A.prepararDado('neko'));
const texto=leer('fiesta-oido'), rutas=new Set();
const pasaje=new Function(texto.slice(texto.indexOf('function pasaje('),texto.indexOf('let sesion;'))+'; return pasaje;')();
for(const ruta of ['kyoto','fuji','shibuya','nara','daruma','shishi','hotaru','yuki','miyajima']){
  function eventos(voz,u) {
    const a=[],m={roce:(...args)=>a.push(args),silbo:(...args)=>a.push(args)};
    pasaje(m,ruta,.54,voz,()=>.5,u);
    assert(a.length>0&&a.length<=4);
    assert(a.flat().every(Number.isFinite));
    return a;
  }
  const vivo=eventos(false,.42);rutas.add(JSON.stringify(vivo));
  assert(eventos(true,.42).length<vivo.length);
  assert.deepEqual(eventos(false,.6),eventos(true,.42));
}
assert.equal(rutas.size,9);
console.log('18 gestos a 30, 60 y 120 Hz, una invitación por tirada, cinco articulaciones, nueve ambientes y pausa de decisión comprobados.');
// Montar las articulaciones tal como están en cada GLB. No se necesitan
// texturas ni un contexto WebGL para probar las longitudes y la restitución.
new Function('window','self',leer('vendor/three'))(win,win);
win.matchMedia=()=>({matches:false});
const T=win.THREE;
let total=0;
for(const k of id) {
  if(k==='hakuryu')continue; // cadena de vuelo sin huesos
  const glb=fs.readFileSync(require.resolve('../img/fiesta/pj3d/'+k+'.glb'));
  const datos=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const objeto=new T.Group(),pivote=new T.Group(),m=new T.Group();
  objeto.add(pivote);pivote.add(m);
  const huesos=datos.nodes.map((n,i)=>{
    const b=new T.Group();b.isBone=datos.skins[0].joints.includes(i);b.name=n.name;
    if(n.rotation)b.quaternion.fromArray(n.rotation);
    if(n.translation)b.position.fromArray(n.translation);
    if(n.scale)b.scale.fromArray(n.scale);
    return b;
  });
  datos.nodes.forEach((n,i)=>(n.children||[]).forEach(h=>huesos[i].add(huesos[h])));
  datos.scenes[datos.scene||0].nodes.forEach(i=>m.add(huesos[i]));
  const brazos=huesos.filter(b=>b.isBone&&/^(Left|Right)(ForeArm|Arm|Hand)$/.test(b.name))
    .map(b=>({b,q:b.quaternion.clone(),x:b.position.clone(),s:b.scale.clone()}));
  assert.equal(brazos.length,6,k);
  const idle={getEffectiveWeight:()=>1};
  const porte=A.porte(m,k,{idle}), preparar=A.prepararDado(k,false,0),f=objeto.userData;
  f.lean=.1;f.gaze=1;
  let maximo=0;
  for(let j=0;j<150;j++) {
    porte.undo();
    if(j<100)f.compasDado=preparar(1/60,0,0,j===99?1:0);
    else {delete f.compasDado;f.lean=f.gaze=0;}
    porte.tick(1/60,[idle],false,null);
    for(const {b,q,x,s} of brazos) {
      assert(b.position.equals(x)&&b.scale.equals(s));
      assert(Math.abs(b.quaternion.lengthSq()-1)<.00001);
      if(/Hand$/.test(b.name))assert(b.quaternion.equals(q),k);
      maximo=Math.max(maximo,2*Math.acos(Math.min(1,Math.abs(b.quaternion.dot(q)))));
    }
  }
  assert(maximo>.05 && maximo<1.4,k);
  // El vecino, la pausa y la salida pueden interrumpir una reacción.
  const gesto={alto:.155,giro:.10,lado:-.19,pata:.86,codo:.71};
  if(k!=='buda')m.userData.expresionFiesta=gesto;
  const recibir=A.recibir(k);
  let pico=0;
  for(let j=0;j<180;j++) {
    porte.undo();
    if(j===32)f.post=()=>{};
    if(j===41){delete f.post;delete m.userData.expresionFiesta;}
    const gestoBuda=k==='buda' && j<32 ? recibir('sello',j/60,true,1) : null;
    const r=porte.tick(1/60,[idle],false,gestoBuda);
    if(j>=32 && j<41 || j===179)assert(!r,k);
    if(r)pico=Math.max(pico,Math.abs(r.alto));
    for(const {b,q,x,s} of brazos) {
      assert(b.position.equals(x)&&b.scale.equals(s));
      if(/Hand$/.test(b.name))assert(b.quaternion.equals(q),k);
    }
  }
  assert(pico>.041 && pico<.3,k+' · gesto ausente o extremo');
  porte.undo();
  for(const {b,q} of brazos)assert(b.quaternion.equals(q));
  total+=brazos.length;
}
console.log(total,'articulaciones de los GLB conservan longitud, escala, agarre y pose original al interrumpir el gesto.');
// Hakuryu es una malla única. Conservar el binario, incluidas sus 81 000
// referencias de triángulo, y omitir únicamente las texturas al decodificar.
async function dragon(){
  const b=fs.readFileSync(require.resolve('../img/fiesta/pj3d/hakuryu.glb'));
  const fin=20+b.readUInt32LE(12),datos=JSON.parse(b.toString('utf8',20,fin));
  for(const k of ['images','textures','samplers','materials'])delete datos[k];
  delete datos.meshes[0].primitives[0].material;
  b.fill(32,20,fin);b.write(JSON.stringify(datos),20);
  const fetch=async()=>({ok:true,arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)});
  const documento={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
  win.K=K;win.URL=URL;
  const fuente=leer('fiesta-hakuryu').replace('Object.assign(g.userData, {','Object.assign(g.userData, {probar:tick,cadena:W,respira:()=>saludo,');
  new Function('window','localStorage','document','fetch',fuente)(win,preferencias,documento,fetch);
  const g=await K.games.FZ_HAKU.mon(1.4);
  assert(g);
  const mundo=new T.Group();mundo.add(g);
  const f=g.userData, preparar=A.prepararDado('hakuryu',false,4);
  const long=1.4*2.7*(1-.38)/40;
  const tablero={who:0,cur:0,round:1,pl:[{obj:new T.Group()},{obj:g}],st:{s:mundo}};
  const testigo=A.testigo('hakuryu');
  f.observar=(dt,libre)=>({enTablero:true,alto:0,giro:0,espera:testigo(dt,tablero,g,libre,0)});
  let desvio=0,alza=0;
  for(let j=0;j<110;j++){
    f.probar(1/60);
    alza=Math.max(alza,f.respira());
    for(let i=1;i<41;i++)desvio=Math.max(desvio,Math.abs(f.cadena[i].distanceTo(f.cadena[i-1])-long));
  }
  assert(alza>.13 && alza<.23,String(alza));
  tablero.cur=tablero.who=1;
  f.lean=.1;f.gaze=1;
  for(let j=0;j<180;j++) {
    if(j<100)f.compasDado=preparar(1/60,0,0,j===99?1:0);
    if(j===100){delete f.compasDado;f.act('push',.9);}
    if(j===119){f.gaze=0;f.mood('wow',.68);}
    if(j===153)f.mood('sad',.54);
    f.probar(1/60);
    for(let i=1;i<41;i++)desvio=Math.max(desvio,Math.abs(f.cadena[i].distanceTo(f.cadena[i-1])-long));
    if(j%15===0)assert(g.children[0].geometry.attributes.position.array.every(Number.isFinite));
  }
  f.dispose();
  assert(desvio<.001,String(desvio));
  console.log('Hakuryu conserva los 40 eslabones en espera, en vuelo y al golpear el dado. Desvío máximo',desvio);
}
dragon().catch(e=>{console.error(e);process.exitCode=1});

// Tanuki conserva rígidas las matrices del accesorio y de la cabeza.
// Las pausas con la botella en la mano limitan el recorrido del codo.
const reloj={t:1000,now(){return this.t;}};
new Function('K','window','localStorage','performance',leer('tanuki-host'))(K,win,{kFzPlush:'0'},reloj);
function anfitrion(botella) {
  const g=new T.Group(), cuerpo=new T.Group(), m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());
  const farol=new T.Group(), jarra=new T.Group();jarra.visible=botella;
  g.add(cuerpo);cuerpo.add(m,farol,jarra);
  const ctl=K.games.FZ_TKRIG.rig(g,m,cuerpo,1.4,[farol,jarra]);
  let pico=0;
  for(const signo of ['?','!','.']) {
    ctl.talk(true);ctl.syl('a');ctl.accent(signo);
    for(let j=0;j<65;j++) {
      reloj.t+=1000/60;
      if(j===7)ctl.talk(false);
      ctl.tick();
      const iris=ctl.C.U.uKSigue.value;
      assert(Math.abs(iris.x)<=.163 && Math.abs(iris.y)<=.136 && iris.z<=1);
      assert(iris.z>0);
      if(signo==='?')pico=Math.max(pico,ctl.ch.rz.t);
      for(const matriz of [farol.matrix,jarra.matrix,...ctl.C.U.uKB.value]){
        assert(matriz.elements.every(Number.isFinite));
        assert(Math.abs(matriz.determinant()-1)<1e-6);
      }
      assert(ctl.ch.rz.x<=.901 && ctl.ch.lz.x<=.901);
    }
  }
  return pico;
}
assert(anfitrion(false)>anfitrion(true));
console.log('Tanuki termina la frase con el farol y la botella sujetos, sin escalar sus matrices.');
