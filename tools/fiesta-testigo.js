// node tools/fiesta-testigo.js
// Usar la lista real del tablero. Si entra otro peón debe tener su propio gesto.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fuente=fs.readFileSync(require.resolve('../fiesta.js'),'utf8');
const extraer=(a,b)=>fuente.slice(fuente.indexOf(a),fuente.indexOf(b));
let ahora=0,reducir=false;
global.window=global;
global.K={games:{}};
global.localStorage={};
global.matchMedia=()=>({matches:reducir});
require('../vendor/three.js');
require('../fiesta-anim.js');
require('../fiesta-zancada.js');
const G=K.games,T=THREE,A=G.FZ_ANIM;
const PJ=vm.runInNewContext(extraer('const PJ = {','const PJ_READY =')+';PJ',{G});
const reparto=Object.keys(PJ).sort();
const board=new T.Group(),a=new T.Group(),b=new T.Group();
a.position.set(-1,0,-8);
board.add(a,b);
const S={st:{s:board},cur:0,who:0,round:1,board,pl:[{obj:a,f:10,lan:0},{obj:b,f:10,lan:0}]};
const {observar,miradas}=vm.runInNewContext(extraer('const miradas =','const pjMon =')+
  ';({observar,miradas})',{G,K,S,localStorage,matchMedia,performance:{now:()=>ahora}});
assert.deepEqual(Object.keys(miradas).sort(),reparto);
assert.equal(reparto.length,18);
const referencia={};
for(const hz of [30,60,120]){
  const firmas=new Set();
  for(const id of reparto){
    a.userData.gaze=0;
    b.userData.pj=id;
    S.cur=S.who=0;
    const protagonista=observar(a,'neko'),testigo=observar(b,id);
    const avanzar=(seg,libre=true)=>{
      let p;
      for(let j=0;j<Math.round(hz*seg);j++){
        ahora+=1000/hz;
        if(!S.cur)assert(!protagonista(1/hz,true).espera);
        p=testigo(1/hz,libre).espera;
        if(!p)continue;
        assert(Object.values(p).every(Number.isFinite),id);
        assert(Math.abs(p.giro)<.34 && Math.abs(p.alto)<.24 && Math.abs(p.lado)<.22,id);
        assert(Math.abs(p.pecho)<.107,id);
      }
      return p;
    };
    assert(!avanzar(.2));
    const p=avanzar(.8);
    assert(p?.activo,id);
    const firma=[p.giro,p.alto,p.lado,p.pecho,p.izq,p.der,p.ceja,p.sonrisa];
    firmas.add(firma.join());
    if(!referencia[id])referencia[id]=firma;
    else firma.forEach((x,i)=>assert(Math.abs(x-referencia[id][i])<.021,id));
    // El dado gana inmediatamente. Se conserva la inercia, no la expresión.
    a.userData.gaze=1;
    assert(!avanzar(1/hz)?.activo,id);
    assert(!avanzar(.85));
    a.userData.gaze=0;
    assert(!avanzar(.55));
    assert(avanzar(1.65)?.activo,id);
    S.cur=S.who=1;
    assert(!avanzar(.85));
    S.cur=S.who=0;
    assert(!avanzar(1.5,false));
    assert(avanzar(1)?.activo);
    S.st.free=true;
    assert(!avanzar(.85));
    S.st.free=false;
  }
  assert.equal(firmas.size,reparto.length);
}
console.log('18 firmas distintas a 30, 60 y 120 Hz, interrupción por tirada, relevo, acción y mapa libre.');

// Leer la jerarquía de las fichas, incluidas las que tienen ropa o accesorios.
// Verificar el retorno al esqueleto original después de cada fotograma.
let total=0;
for(const id of reparto){
  if(id==='hakuryu')continue; // Cadena independiente, cubierta en fiesta-costuras.html.
  const raw=fs.readFileSync(require.resolve('../img/fiesta/pj3d/'+id+'.glb'));
  const gl=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
  const pivote=new T.Group(),m=new T.Group();
  b.add(pivote);pivote.add(m);
  const nodos=gl.nodes.map((n,i)=>{
    const o=new T.Group();o.isBone=gl.skins[0].joints.includes(i);
    o.name=n.name;
    if(n.rotation)o.quaternion.fromArray(n.rotation);
    if(n.translation)o.position.fromArray(n.translation);
    if(n.scale)o.scale.fromArray(n.scale);
    return o;
  });
  gl.nodes.forEach((n,i)=>n.children?.forEach(j=>nodos[i].add(nodos[j])));
  gl.scenes[gl.scene||0].nodes.forEach(i=>m.add(nodos[i]));
  const muestra=nodos.filter(o=>o.isBone&&/^(Spine01|(Left|Right)(ForeArm|Arm|Hand|Foot))$/.test(o.name))
    .map(o=>({o,q:o.quaternion.clone(),pos:o.position.clone(),escala:o.scale.clone()}));
  assert(muestra.length>=7,id);
  const idle={getEffectiveWeight:()=>1},porte=A.porte(m,id,{idle}),espera=A.testigo(id);
  let actua=false,pecho=false;
  for(let j=0;j<160;j++){
    const p=espera(1/60,S,b,j<90);
    porte.tick(1/60,[idle],true,null,null,p);
    if(m.userData.pausaFiesta && p?.activo)actua=true;
    for(const {o,q,pos,escala} of muestra){
      assert(o.position.equals(pos)&&o.scale.equals(escala),id);
      assert(Math.abs(o.quaternion.lengthSq()-1)<.00001,id);
      if(/Foot|Hand/.test(o.name))assert(o.quaternion.equals(q),id);
      if(o.name==='Spine01'&&q.angleTo(o.quaternion)>.005)pecho=true;
    }
    porte.undo();
    for(const {o,q} of muestra)assert(o.quaternion.equals(q),id);
  }
  assert(actua,id);
  if(muestra.some(({o})=>o.name==='Spine01'))assert(pecho,id);
  total+=muestra.length;
  b.remove(pivote);
}
for(const k of ['kFzVida','kFzFirmas']){
  localStorage[k]='0';assert(!A.testigo('kappa'));delete localStorage[k];
}
reducir=true;assert(!A.testigo('hakuryu'));
console.log(total,'articulaciones de 17 modelos, sin cambiar longitudes, escalas ni agarres. Movimiento reducido respetado.');
