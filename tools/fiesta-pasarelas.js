// node tools/fiesta-pasarelas.js · Medir el apoyo contra la malla que recibe WebGL.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
global.window = global;
global.document = {createElement:()=>({getContext:()=>null})};
global.localStorage = {kFzCam:'0'};
require('../vendor/three.js');
const T = THREE;
const ids = ['sensoji','chureito','katsuoji','kinkakuji','ginkakuji','yasaka'];
const G = {FZ_BOARDS:ids.map(id=>({id})),FZ_LAYOUT:[],FZ_MECA:{defs:{}}};
global.K = {games:G};
// Detener el suelo de los tres primeros mapas después de clasificar el agua.
function cargar(archivo,marca,insercion) {
  const src = fs.readFileSync(require.resolve('../'+archivo+'.js'),'utf8');
  assert(src.includes(marca));
  vm.runInNewContext(src.replace(marca,marca+insercion),{K,window,document,localStorage});
}
cargar('fiesta-scene','S.scn.E = E;','return E;');
cargar('fiesta-scene2','G.FZ_W = W;','G.cruce = sealBridge;');
for (const nombre of ['nara','shibuya','noche','jizo']) require('../fiesta-'+nombre+'.js');

// En el corte longitudinal, buscar las caras de .82 a cada lado de la
// línea central. Esto descarta los pasamanos y no requiere Raycaster.
function perfil(mesh,a,b,L) {
  const pos = mesh.geometry.attributes.position, caras = [];
  const ux = (b.x-a.x)/L, uz = (b.z-a.z)/L;
  for (let i=0; i<pos.count; i+=3) {
    if (mesh.geometry.attributes.normal.getY(i)<.2) continue;
    const cara = [];
    for (let j=i; j<i+3; j++) {
      const dx = pos.getX(j)-a.x, dz = pos.getZ(j)-a.z;
      if (Math.abs(Math.abs(dx*uz-dz*ux)-.82)>.0001) break;
      cara.push({d:dx*ux+dz*uz,y:pos.getY(j)});
    }
    if (cara.length===3) caras.push(cara.sort((p,q)=>p.d-q.d));
  }
  return (d,altura) => caras.some(([p,,q])=>p.d<=d && q.d>=d &&
    Math.abs(p.y+(q.y-p.y)*(d-p.d)/(q.d-p.d)-altura)<.002);
}
const punto = n => new T.Vector3(n.x,n.y+.3,n.z);
let muestras = 0, cantidad = 0;
for (const [bi,{id}] of G.FZ_BOARDS.entries()) {
  const nodes = G.FZ_LAYOUT[bi]().N;
  const st = {s:new T.Scene(),upd:[]}, S = {nodes,st,pl:[]}, lista = [];
  let w = G.FZ_W[id];
  if (bi<3) {
    const def = G.FZ_SCENE[id].def;
    const aristas = G.FZ_TK.ground(st,S,{},def);
    w = {ponds:[{lvl:def.wl}],bridgeCol:def.bridgeCol};
    for (const {a,b,wet,len} of aristas) if (wet && len>2) lista.push([a,b,'arch']);
  } else {
    for (const a of nodes) for (const i of a.nx) {
      const b = nodes[i], tipo = a.br || b.br;
      if (tipo && Math.hypot(a.x-b.x,a.z-b.z)>2) lista.push([a,b,tipo]);
    }
  }
  if (!lista.length) continue;
  const fijos = lista.filter(t=>t[2]!=='stones').length;
  console.log(id+' · '+fijos+' puentes fijos');
  const antes = JSON.stringify(nodes);
  const cruce = id==='kinkakuji' && G.cruce(st,S);
  const pasos = G.FZ_S2.pasarelas(st,S,w);
  for (const tramo of lista) pasos.poner(...tramo);
  pasos.montar();
  const mesh = st.s.children.at(-1);
  assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
  for (const [a,b,tipo] of lista) {
    if (tipo==='stones') continue;
    cantidad++;
    const L = Math.hypot(a.x-b.x,a.z-b.z);
    const v = punto(a), u = punto(b), apoyo = perfil(mesh,a,b,L);
    for (const [inicio,fin,idx] of [[v,u,nodes.indexOf(b)],[u,v,nodes.indexOf(a)]]) {
      // Una ficha en compañía sale descentrada y debe caber entre las barandas.
      const origen = inicio.clone(); origen.x += .55;
      const pos = new T.Vector3(), meta = new T.Vector3();
      for (let i=0; i<=80; i++) {
        const k = i/80;
        pos.lerpVectors(origen,fin,k); meta.lerpVectors(inicio,fin,k);
        S.bridge.place(origen,idx,k,pos,0);
        if (!i) assert(pos.equals(origen));
        if (i===80) assert(pos.distanceTo(fin)<1e-6);
        if (Math.min(k,1-k)*L < 1.12) continue;
        assert(Math.hypot(pos.x-meta.x,pos.z-meta.z)<.00001);
        assert(apoyo((inicio===v?k:1-k)*L,pos.y),id+' · tablón '+i);
        const nube = origen.clone().lerp(fin,k); nube.y += .72;
        S.bridge.place(origen,idx,k,nube,.72);
        assert(Math.abs(nube.y-pos.y-.72)<.00001);
        muestras++;
      }
    }
  }
  if (cruce) {
    // Comprobar la composición entre el control de pasos fijos y el móvil.
    const [pivot,calleA,calleB] = st.s.children;
    for (const rev of [false,true,false]) {
      S.rev = rev;
      st.upd.forEach(actualizar=>actualizar());
      for (const [k,via] of [calleA,calleB].entries()) {
        const r = cruce[k], dir = r.a.nx.includes(r.j)!==rev ? 1 : -1;
        via.updateMatrixWorld(true);
        const destino = via.localToWorld(new T.Vector3(0,0,1)).sub(via.position);
        const esperado = punto(r.b).sub(punto(r.a)).normalize().multiplyScalar(dir);
        assert(destino.distanceTo(esperado)<1e-5,'Sentido y pendiente de la incrustación');
      }
    }
    for (const arriba of [0,1,0]) {
      assert.equal(calleA.visible,arriba===1);
      assert.equal(calleB.visible,arriba===0);
      assert(Math.abs(pivot.rotation.y-cruce[arriba].yaw)<1e-8);
      const r = cruce[arriba], origen = punto(r.a), pos = origen.clone().lerp(punto(r.b),.5);
      S.bridge.place(origen,r.j,.5,pos,0);
      assert(pos.y>2);
      S.bridge.turn(); // modo de cámara reducida, sin espera
    }
  }
  assert.equal(JSON.stringify(nodes),antes);
}
assert(cantidad>=31 && muestras>=3058);
console.log(cantidad+' tramos fijos y '+muestras+' apoyos en ambos sentidos, con y sin nube. Cruce y grafo verificados.');

// Verificar la transición real y también la restauración de cámara ante una interrupción.
async function giro(interrumpir) {
  const N = G.FZ_LAYOUT[ids.indexOf('kinkakuji')]().N;
  const camara = new T.Vector3(2,7,9), mirada = new T.Vector3(1,1,1);
  const st = {
    s:new T.Scene(),camP:camara.clone(),camT:camara.clone(),camAt:mirada.clone(),
    burst() {},
    async tween(ms,animar) {
      for (let k=0; k<=60; k++) {
        animar(k/60);
        const [,a,b] = this.s.children;
        assert.notEqual(a.visible,b.visible);
        assert(a.scale.x>0 && a.scale.x<=1);
        assert.equal(a.scale.x,b.scale.x);
        if (ms===1300 && k===30) {
          assert(a.scale.x<.01);
          if (interrumpir) throw new Error('interrupción de prueba');
        }
      }
    }
  };
  const S = {nodes:N,pl:[],st};
  localStorage.kFzCam = '1';
  G.FZK = {tone(){},sfx:{coin(){}}};
  G.cruce(st,S);
  if (interrumpir) await assert.rejects(S.bridge.turn(),/interrupción de prueba/);
  else await S.bridge.turn();
  const [pivot,a,b] = st.s.children;
  assert(a.visible && !b.visible && a.scale.x===1);
  assert.equal(pivot.position.y,.24);
  assert(st.camAt.equals(mirada) && st.camP.equals(camara) && st.camT.equals(camara));
}
giro(false).then(()=>giro(true)).then(()=>console.log('Giro completo, interrupción y cámara verificados.'))
  .catch(e=>{ console.error(e); process.exitCode=1; });
