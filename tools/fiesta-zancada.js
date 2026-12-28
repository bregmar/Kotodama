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
