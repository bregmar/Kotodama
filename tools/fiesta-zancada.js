// node tools/fiesta-zancada.js. El ciclo se mide en ejes de la ficha.
// La prueba no cambia la ubicación lógica ni la longitud de los huesos.
const assert = require('node:assert/strict');
global.window=global;
global.localStorage={};
let reducir=false;
global.matchMedia=()=>({matches:reducir});
global.K={games:{}};
require('../vendor/three.js');
require('../fiesta-zancada.js');
const T=THREE, zancada=K.games.FZ_ZANCADA;
function montar(id,giro=0) {
  const g=new T.Group(), pv=new T.Group(), m=new T.Group();
  g.add(pv);pv.add(m);pv.rotation.y=giro;
  const cadera=new T.Group();
  m.add(cadera);cadera.rotation.y=-giro;
  const huesos=[];
  const poner=(padre,nombre,x,y,z)=>{
    const b=new T.Group();b.isBone=true;b.name=nombre;b.position.set(x,y,z);
    padre.add(b);huesos.push([b,b.position.clone(),b.quaternion.clone()]);return b;
  };
  const pies=[], tronco=poner(cadera,'Spine',0,.39,0);
  for(const [lado,s] of [['Left',1],['Right',-1]]){
    const muslo=poner(cadera,lado+'UpLeg',s*.105,.34,.01);
    const pierna=poner(muslo,lado+'Leg',0,-.15,.016);
    const pie=poner(pierna,lado+'Foot',0,-.118,-.018);
    poner(pie,lado+'ToeBase',0,-.023,.048);
    const brazo=poner(tronco,lado+'Arm',s*.16,.24,0);
    const codo=poner(brazo,lado+'ForeArm',s*.11,-.087,0);
    poner(codo,lado+'Hand',s*.085,-.075,.022);
    pies.push(pie);
  }
  const clip=dur=>({time:0,w:0,getEffectiveWeight(){return this.w;},getClip:()=>({duration:dur})});
  const actos={idle:clip(2),walk:clip(1.33),run:clip(.93)};
  const paso=zancada(g,pv,actos,1.4,id);
  if (!paso) return;
  for(const a of [actos.walk,actos.run]) {
    const d=a===actos.run?.09:.055;
    for(let i=0;i<16;i++){
      const fase=i/16;
      g.updateMatrixWorld(true);
      for(const [j,pie] of pies.entries())pie.matrixWorld.elements[14]=
        (j?-1:1)*d*Math.cos(fase*Math.PI*2)+.13;
      paso.muestra(a,fase);
    }
    const original=4*d/a.getClip().duration;
    const ritmo=paso.ritmo(a,original);
    assert(ritmo>original && ritmo<2*original);
  }
  return {g,pv,actos,paso,huesos,pies};
}
const ids='neko kitsune inoshishi komaa komaun kappa ryu grulla fenix tengu kodama raijin zumian geisha samurai monje buda mono abuelo shafu yukata'.split(' ');
for(const id of ['tanuki','hakuryu'])assert.equal(montar(id),undefined);
reducir=true;assert.equal(montar('neko'),undefined);reducir=false;
localStorage.kFzPaso='0';assert.equal(montar('neko'),undefined);delete localStorage.kFzPaso;
const cerca=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' frente a '+b);
function prueba(id,hz,giro){
  const {g,pv,actos,paso,huesos,pies}=montar(id,giro);
  const origen=g.position.clone(), unidad=new T.Vector3(1,1,1);
  const {walk,run}=actos, activos=[walk,run];
  const dt=1/hz;
  let pico=0, impulso=0, freno=0, giroMax=0;
  let prev=new T.Quaternion(), llega=0;
  for(let n=0;n<3*hz;n++){
    const t=n/hz;
    paso.undo();
    cerca(pv.position.x,0);
    for(const [b,,q] of huesos) assert(b.quaternion.equals(q),'Acumulación en '+b.name);
    const mix=Math.max(0,Math.min(1,(t-.67)*4,(2.3-t)*3));
    const peso=Math.max(0,Math.min(1,t*5,(2.7-t)*4));
    walk.w=(1-mix)*peso;run.w=mix*peso;
    walk.time=(t%1)*walk.getClip().duration;
    run.time=(t%1)*run.getClip().duration;
    const mover=paso.tick(dt,activos,t<.5?11:t>1.95?-14:0,t>.8&&t<1.6?6:0);
    paso.cruzar();
    g.updateMatrixWorld(true);
    if(mover) {
      impulso=Math.max(impulso,mover.avance);
      freno=Math.min(freno,mover.avance);
      giroMax=Math.max(giroMax,Math.abs(mover.retardo));
      if(n===hz) llega=pies[0].matrixWorld.elements[14];
    }
    for(const [b,p,q] of huesos){
      assert(b.scale.equals(unidad)&&b.position.equals(p));
      assert(b.matrixWorld.elements.every(Number.isFinite));
      cerca(b.quaternion.length(),1);
      if(/Hand|Toe/.test(b.name))assert(b.quaternion.equals(q));
    }
    assert(g.position.equals(origen));
    pico=Math.max(pico,prev.angleTo(pies[0].parent.quaternion));
    prev.copy(pies[0].parent.quaternion);
  }
  assert(pico*hz<5.7,id+' cambio de rodilla '+pico*hz);
  assert(impulso>.06 && freno<-.048 && giroMax>.08);
  run.w=1;g.userData.ride={};assert.equal(paso.tick(dt,activos,2,1),null);
  delete g.userData.ride;
  g.userData.post=()=>{};assert.equal(paso.tick(dt,activos,2,1),null);
  return llega;
}
for(const id of ids) {
  const z=prueba(id,30,0);
  cerca(z,prueba(id,60,-Math.PI/2));
  cerca(z,prueba(id,120,0));
}
console.log('21 perfiles a 30, 60 y 120 Hz, dos ejes de modelo, mezcla de ritmos, frenada, giro y liberación correctos.');

// Al abrir las palmas y recoger el premio, la planta queda horizontal
// y no patina. El apoyo vertical lo resuelve FZ_ANIM.apoyo en la malla.
require('../fiesta-anim.js');
let deriva=0, pruebas=0;
for(const id of ids.slice(0,17)) for(const hz of [30,60,120]) {
  const {g,actos,paso,pies,huesos}=montar(id,hz===60?0:-Math.PI/2);
  const recibir=K.games.FZ_ANIM.recibir(id), activos=[actos.idle];
  actos.idle.w=1;
  const inicial=pies.map(p=>p.getWorldPosition(new T.Vector3()));
  const pos=new T.Vector3(), q=new T.Quaternion(), reposo=new T.Quaternion();
  for(const tipo of ['sello','objeto','pierde','gana','testigo']) {
    let pecho=0, rodilla=0, palma=0;
    for(let i=1;i<=3*hz;i++) {
      paso.undo();
      for (const [b,p,r] of huesos) assert(b.position.equals(p)&&b.quaternion.equals(r),id+' deja giro en '+b.name);
      const gesto=recibir(tipo,i/hz,tipo!=='testigo',1);
      if (gesto) {
        gesto.sello=tipo==='sello';
        gesto.objeto=tipo==='objeto';
        gesto.pierde=tipo==='pierde';
      }
      const reaccion=paso.tick(1/hz,activos,0,0,gesto);
      paso.cruzar();
      if (i===3*hz || tipo==='testigo') assert.equal(reaccion,null);
      for(const [b,p,r] of huesos) {
        assert(b.position.equals(p) && b.scale.x===1 && b.scale.y===1 && b.scale.z===1);
        if (b.name==='Spine') pecho=Math.max(pecho,b.quaternion.angleTo(r));
        if (b.name==='LeftLeg') rodilla=Math.max(rodilla,b.quaternion.angleTo(r));
        if (b.name==='LeftArm') palma=Math.max(palma,b.quaternion.angleTo(r));
        if(/Hand|Toe/.test(b.name))assert(b.quaternion.equals(r));
      }
      for (const [j,pie] of pies.entries()) {
        pie.getWorldPosition(pos);
        deriva=Math.max(deriva,Math.hypot(pos.x-inicial[j].x,pos.z-inicial[j].z));
        assert(pie.getWorldQuaternion(q).angleTo(reposo)<1e-6,id+' suela inclinada');
      }
    }
    if (tipo!=='testigo') assert(pecho>.001 && pecho<.145 && palma>.001 && palma<.27 &&
      rodilla>.005 && rodilla<.61,id+' '+tipo+' '+[pecho,rodilla,palma]);
    pruebas++;
  }
}
assert(deriva<.002);
console.log(pruebas+' secuencias de premio, desplazamiento horizontal máximo del tobillo '+deriva.toFixed(5)+' para altura 1,4.');

// El cambio de posición lógica del tablero y el apoyo gráfico son independientes.
// Las sandalias pueden estar ligadas a una espinilla, sin peso alguno en el pie.
for (const id of ids) for (const hz of [30,60,120]) {
  const {g,pv,actos,paso,pies,huesos}=montar(id,-Math.PI/2);
  const A=K.games.FZ_ANIM, apoyo=A.apoyo(g,pv,actos,1.4,id,paso.plantar);
  const porte=A.porte(pv.children[0],id,actos);
  const manos=huesos.filter(([b])=>/Hand$/.test(b.name));
  const activos=[actos.walk], dt=1/hz;
  actos.walk.w=1;
  g.scale.setScalar(.68);
  g.rotation.y=1.2;
  const andar=()=>{
    paso.undo(); porte.undo();
    cerca(pv.position.x,0); cerca(pv.position.z,0);
    paso.tick(dt,activos,0,0);
    porte.tick(dt,activos,false);
    paso.cruzar();
    apoyo(dt,activos);
    for(const [b,pos,q] of manos) {
      assert(b.position.equals(pos) && b.quaternion.equals(q));
      assert(b.parent.quaternion.angleTo(q)>0);
      cerca(b.getWorldPosition(new T.Vector3()).distanceTo(b.parent.getWorldPosition(new T.Vector3())),pos.length()*.68);
    }
    return pies[0].getWorldPosition(new T.Vector3());
  };
  const inicio=andar();
  g.position.set(.007,0,.013);
  const objetivo=g.position.clone();
  const fin=andar();
  assert(fin.distanceTo(inicio) < .24*objetivo.length(),id+' pie sin apoyo');
  assert(g.position.equals(objetivo));
  for (let i=0;i<30;i++) {
    g.position.add(objetivo);
    andar();
    assert(Math.abs(pv.position.z)<=1.4*.034+1e-6);
  }
  g.position.z+=6;
  andar();
  cerca(pv.position.z,0);
  paso.undo(); porte.undo();
  paso.tick(0,activos,0,0);
  cerca(pv.position.x,0); cerca(pv.position.z,0);
  for(const [b,p,q] of huesos) assert(b.position.equals(p) && b.quaternion.equals(q));
}
console.log('63 apoyos con cambio de escala y orientación, palmas, teletransporte y liberación correctos.');

// La pendiente se toma tras la interpolación del recorrido, incluidos los
// puentes. No acceder a la geometría del tablero por cada pie o cada vértice.
function cuesta(id,hz,yaw,signo) {
  const {g,pv,actos,paso,pies,huesos}=montar(id,yaw);
  const board=new T.Group(), s={board,st:{s:board},pl:[{obj:g,pos:0}],tiles:[]};
  board.add(g);g.rotation.y=yaw;
  K.games._fz=()=>s;
  const dt=1/hz, inv=new T.Matrix4(), frente=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const tiro=new T.Vector3(), suelo=new T.Quaternion();
  actos.idle.w=1;
  const medir=()=>{
    paso.undo();
    const gesto=paso.tick(dt,[actos.idle],0,0);
    paso.cruzar();
    g.updateMatrixWorld(true);
    const plano=paso.plantar(dt,inv.copy(g.matrixWorld).invert());
    return {plano,gesto};
  };
  let carga=-1;
  for(let i=0;i<hz;i++){
    g.position.addScaledVector(frente,.64*dt);
    g.position.y+=signo*.16*.64*dt;
    const {plano,gesto}=medir();
    assert.ok(Math.abs(plano.x)<1e-6 && Math.abs(plano.z)<=.16001);
    if (gesto) carga=Math.max(carga,Math.abs(gesto.carga));
  }
  assert.ok(carga>.16);
  const {plano}=medir();
  cerca(plano.z,.16*signo);
  for(const pie of pies){
    tiro.set(0,0,1).applyQuaternion(pie.getWorldQuaternion(suelo));
    assert.ok(tiro.y*signo>.065,id+' sentido de la suela');
  }
  // Compartir una casilla convexa desplaza el apoyo hacia su centro.
  g.position.set(.5,0,0);g.rotation.y=0;
  g.userData.alzaCasilla=.028;
  s.tiles.push({g:{position:new T.Vector3()},alza:.035});
  for(let i=0;i<hz;i++)medir();
  cerca(plano.z,0);
  cerca(plano.x,-.5*1.64*.035);
  delete g.userData.alzaCasilla;
  g.userData.ride=true;
  assert.equal(medir().gesto,null);
  cerca(plano.x,0);
  delete g.userData.ride;
  g.position.set(0,0,9);
  medir();cerca(plano.z,0);
  paso.undo();
  for(const [b,p,q] of huesos)assert(b.position.equals(p)&&b.quaternion.equals(q));
  delete K.games._fz;
}
for(const id of ids)for(const hz of [30,60,120])for(const signo of [-1,1])cuesta(id,hz,signo*Math.PI/2,signo);
console.log('126 recorridos con pendiente, cambio de pierna, baldosa convexa, nube y traslado sin deriva.');

// Medir la respuesta al mismo impulso a tres frecuencias de refresco.
const detalle=(id,nombre,hz)=>{
  const {pv,actos}=montar(id),m=pv.children[0];
  m.morphTargetDictionary={['cara_'+nombre]:0};m.morphTargetInfluences=[.09];
  const porte=K.games.FZ_ANIM.porte(m,id,actos);
  actos.idle.w=1;
  let max=0, inicial=0;
  for(let i=0;i<2*hz;i++) {
    porte.undo();
    cerca(m.morphTargetInfluences[0],.09);
    porte.tick(1/hz,[actos.idle],false);
    porte.seguir(1/hz,{freno:i<hz/2?.7:0});
    const n=m.morphTargetInfluences[0];
    assert.ok(n>=-1 && n<=1);
    max=Math.max(max,Math.abs(n-.09));
    if (i===hz/2-1) inicial=n;
  }
  assert.ok(max>.05);
  assert.ok(Math.abs(m.morphTargetInfluences[0]-.09)<.001);
  return inicial;
};
for(const [id,canal] of Object.entries({kodama:'hoja',kappa:'brote',tengu:'penacho',zumian:'moño',grulla:'plumas',
    geisha:'mangas',ryu:'cola',neko:'earL',kitsune:'earR',komaa:'cola',komaun:'cola',inoshishi:'earL'})){
  const a=[30,60,120].map(h=>detalle(id,canal,h));
  assert.ok(Math.max(...a)-Math.min(...a)<.00001,id+' cambia con los Hz');
}
console.log('Los 12 perfiles secundarios vuelven a su base y conservan la respuesta a 30/60/120 Hz.');

// Dos puntos de suela a distinta profundidad, con el peón rotado y
// escalado en el mundo. Debe mandar el más alto de los dos apoyos.
for(const [x,z] of [[.12,.07],[-.09,-.14],[0,0]]) {
  const g=new T.Group(), pv=new T.Group(), m=new T.Group();
  g.add(pv);pv.add(m);m.isSkinnedMesh=true;
  const vec=a=>new T.Float32BufferAttribute(a,4);
  m.geometry={attributes:{position:new T.Float32BufferAttribute([.24,0,.16,-.24,0,-.16],3),
    skinIndex:vec([0,0,0,0,0,0,0,0]),skinWeight:vec([1,0,0,0,1,0,0,0])}};
  m.skeleton={bones:[m],boneInverses:[new T.Matrix4()]};
  m.bindMatrix=new T.Matrix4();m.applyBoneTransform=(i,p)=>p;
  const idle={getEffectiveWeight:()=>1};
  const ajustar=K.games.FZ_ANIM.apoyo(g,pv,{idle},1.4,'prueba',()=>({x,z,ajuste:.012}));
  g.scale.setScalar(.62);
  g.rotation.y=1.78;
  g.position.set(2.3,1.4,6.8);
  g.userData.alzaCasilla=.026;
  for(let i=0;i<20;i++)ajustar(1/60,[idle]);
  cerca(pv.position.y,.026+.012+Math.abs(.24*x+.16*z));
}
