// Kotodama: el entorno de los tableros reacciona cuando pasan los personajes (G.FZ_REACT).
// - pasto, arbustos y flores se doblan al paso (sombreador de viento de fiesta-fx.js, uniforme FX.PL)
// - a cada paso salen polvito y hojitas/pétalos del color del tablero; sobre puentes, ondas en el agua
// - mariposas que se espantan, venados que saltan, garzas que alzan el vuelo y gente que saluda con un saltito
// Todo con dos mallas instanciadas y un Points: casi no suma draw calls.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzReact === '0'; } catch (e) { return false; } };
const rnd = (a, b) => a + Math.random() * (b - a);
// color de las hojitas que levantan los pasos, por tablero
const KICK = { sensoji: [0xffb3d1, 0xff8fbf, 0xffffff], chureito: [0xffb3d1, 0x8fd16a, 0xffc4dc], katsuoji: [0xff7a1a, 0xe8331c, 0xffc21a], kinkakuji: [0xff8a1f, 0x7cc243, 0xffd23a], ginkakuji: [0x7cc243, 0xb5d98a, 0xffffff], yasaka: [0xffb3d1, 0xff9a2a, 0x8fd16a] };

// criaturas creadas por fiesta-fx.js: se registran envolviendo sus constructores
const CRIT = new WeakMap();
let wrapped = false;
const wrap = () => {
  const FX = G.FZ_FX;
  if (!FX || wrapped) return;
  wrapped = true;
  ['deer', 'heron', 'npc'].forEach(k => {
    const f = FX[k];
    if (typeof f !== 'function') return;
    FX[k] = function (st, a, ...rest) {
      const g = f.call(this, st, a, ...rest);
      if (g && g.isObject3D) {
        if (!CRIT.has(st)) CRIT.set(st, []);
        CRIT.get(st).push({ g, kind: k === 'npc' ? a : k });
      }
      return g;
    };
    // Conservar los constructores de respaldo, entre ellos FX.npc.old.
    Object.assign(FX[k], f);
  });
};
wrap(); document.addEventListener('DOMContentLoaded', wrap);

G.FZ_REACT = (st, S, B) => { if (off()) return; const TH = T(), FX = G.FZ_FX; wrap(); const s = st.s;
  festival(st,S,B);
  const PL = FX && FX.PL; const cols = KICK[B && B.id] || [0x8fd16a, 0xffffff];
  // ---- piezas: hojitas (instanciadas), polvo (Points) y ondas (anillos) ----
  const NL = 90, leafG = new TH.PlaneGeometry(.16, .1); const leafM = new TH.MeshStandardMaterial({ side: TH.DoubleSide, roughness: .7, color: 0xffffff });
  const leaves = new TH.InstancedMesh(leafG, leafM, NL); leaves.frustumCulled = false; leaves.castShadow = false; s.add(leaves); const LP = []; const o = new TH.Object3D(), c = new TH.Color();
  for (let i = 0; i < NL; i++) { LP.push({ life: 0, p: new TH.Vector3(), v: new TH.Vector3(), r: new TH.Vector3(), w: new TH.Vector3() }); o.position.set(0, -99, 0); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); leaves.setColorAt(i, c.set(cols[i % cols.length])); }
  leaves.instanceColor.needsUpdate = true; let li = 0;
  const ND = 60, dpos = new Float32Array(ND * 3).fill(-99), dsz = []; const dG = new TH.BufferGeometry(); dG.setAttribute('position', new TH.Float32BufferAttribute(dpos, 3));
  const dM = new TH.PointsMaterial({ size: .55, map: st.glow || null, color: 0xf3e6cf, transparent: true, opacity: .55, depthWrite: false, sizeAttenuation: true }); const dust = new TH.Points(dG, dM); dust.frustumCulled = false; s.add(dust);
  const DP = []; for (let i = 0; i < ND; i++) DP.push({ life: 0, p: new TH.Vector3(), v: new TH.Vector3() }); let di = 0;
  const rings = []; const rM = new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }); for (let k = 0; k < 6; k++) { const r = new TH.Mesh(new TH.RingGeometry(.3, .38, 28), rM.clone()); r.rotation.x = -Math.PI / 2; r.visible = false; s.add(r); rings.push({ r, life: 0 }); } let ri = 0;
  const kick = (p, dir, n, wet) => { for (let k = 0; k < n; k++) { const q = LP[li = (li + 1) % NL]; q.life = 1; q.p.copy(p).add(new TH.Vector3(rnd(-.2, .2), .05, rnd(-.2, .2))); q.v.set(-dir.x * rnd(.3, 1) + rnd(-.6, .6), rnd(1.2, 2.2), -dir.z * rnd(.3, 1) + rnd(-.6, .6)); q.r.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); q.w.set(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)); }
    if (!wet) for (let k = 0; k < 3; k++) { const d = DP[di = (di + 1) % ND]; d.life = 1; d.p.copy(p).add(new TH.Vector3(rnd(-.25, .25), .1, rnd(-.25, .25))); d.v.set(rnd(-.3, .3) - dir.x * .3, rnd(.2, .5), rnd(-.3, .3) - dir.z * .3); } };
  const ripple = (x, y, z) => { const q = rings[ri = (ri + 1) % rings.length]; q.life = 1; q.r.position.set(x, y + .02, z); q.r.visible = true; };
  // altura del agua bajo un punto (null si no hay agua)
  const waterAt = (x, z) => { if (S.scn && S.scn.def && S.scn.ground) { const wl = S.scn.def.wl; return S.scn.ground(x, z) < wl - .05 ? wl : null; }
    if (S.waters && S.waters.length) { let best = null, bd = 1e9; S.nodes.forEach(n => { if (!n.br) return; const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = n; } }); if (best && bd < 2.2) return S.waters.reduce((m, w) => Math.max(m, w.position.y), -.9); }
    return null; };
  // ---- estado por personaje ----
  const PS = S.pl.map(() => ({ last: null, acc: 0, w: 0, mv: 0 }));
  // La escena es la dueña de sus mariposas. Una lista global retenía los
  // tableros antiguos enteros a través de la referencia a su objeto padre.
  const bf = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? [] : s.children.filter(b => b.userData.mariposa);
  const crit = (CRIT.get(st) || []).filter(q=>!q.g.userData.vecino).map(q => Object.assign(q, { base: q.g.position.clone(), ry: q.g.rotation.y, t: -9, cd: 0 }));
  const base = new TH.Vector3(), tgt = new TH.Vector3();
  let last = performance.now();
  st.upd.push((t) => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const inMini = !!G.FZ_CURM;
    // personajes: movimiento, pasos y uniformes del pasto
    S.pl.forEach((p, i) => { const ps = PS[i], ob = p.obj; if (!ob) return; const pos = ob.position; if (!ps.last) ps.last = pos.clone(); const dx = pos.x - ps.last.x, dz = pos.z - ps.last.z, d = Math.hypot(dx, dz); ps.last.copy(pos);
      const moving = d > .004 && d < 1.5 && !inMini && ob.visible; ps.mv = moving ? 1 : Math.max(0, ps.mv - dt * 1.5);
      const tw = inMini || !ob.visible ? 0 : .35 + .65 * ps.mv; ps.w += (tw - ps.w) * Math.min(1, dt * 6);
      if (PL && i < 4) PL.value.set([pos.x, pos.y, pos.z, ps.w], i * 4);
      if (moving) { ps.acc += d; if (ps.acc > .55) { ps.acc = 0; const dir = new TH.Vector3(dx, 0, dz).normalize(); const wy = waterAt(pos.x, pos.z); if (wy != null && pos.y - wy < 1.6) { ripple(pos.x, wy, pos.z); kick(pos, dir, 1, true); } else kick(pos, dir, 2, false); } } });
    for (let i = S.pl.length; PL && i < 4; i++) PL.value[i * 4 + 3] = 0;
    // hojitas
    for (let i = 0; i < NL; i++) { const q = LP[i]; if (q.life <= 0) continue; q.life -= dt * .9; q.v.y -= 4.5 * dt; q.v.multiplyScalar(1 - dt * 1.8); q.p.addScaledVector(q.v, dt); q.r.addScaledVector(q.w, dt);
      if (q.life <= 0) o.position.set(0, -99, 0); else { o.position.copy(q.p); o.rotation.set(q.r.x, q.r.y, q.r.z); o.scale.setScalar(Math.min(1, q.life * 3)); } o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); }
    leaves.instanceMatrix.needsUpdate = true;
    // polvito
    const A = dG.attributes.position; for (let i = 0; i < ND; i++) { const d = DP[i]; if (d.life <= 0) { A.setXYZ(i, 0, -99, 0); continue; } d.life -= dt * 1.6; d.p.addScaledVector(d.v, dt); A.setXYZ(i, d.p.x, d.p.y, d.p.z); } A.needsUpdate = true;
    // ondas
    rings.forEach(q => { if (q.life <= 0) { q.r.visible = false; return; } q.life -= dt * .9; const k = 1 - q.life; q.r.scale.setScalar(1 + k * 3.2); q.r.material.opacity = q.life * .7; });
    // mariposas: se espantan, suben y vuelven despacio
    const near = (x, y, z, R) => { let best = 1e9, who = null; S.pl.forEach(p => { if (!p.obj || inMini) return; const d = Math.hypot(p.obj.position.x - x, p.obj.position.z - z); if (d < best) { best = d; who = p.obj.position; } }); return best < R ? who : null; };
    bf.forEach(b => { const u = b.userData; u.off = u.off || new TH.Vector3(); base.copy(b.position).sub(u.off); const w = near(base.x, base.y, base.z, 2.4);
      if (w) tgt.set(base.x - w.x, 0, base.z - w.z).normalize().multiplyScalar(2.2).setY(1.8);
      else tgt.set(0,0,0);
      u.off.lerp(tgt, 1 - Math.exp(-dt * (w ? 3 : .5))); u.scare = !!w; });
    // venados, garzas y gente
    crit.forEach(q => { const g = q.g, b = q.base; q.cd -= dt; const w = near(b.x, b.y, b.z, q.kind === 'deer' ? 3.2 : q.kind === 'heron' ? 2.8 : 2.6);
      if (w && q.cd <= 0) { q.t = t; q.cd = 4; q.away = Math.atan2(b.x - w.x, b.z - w.z); q.face = Math.atan2(w.x - b.x, w.z - b.z); }
      const e = t - q.t; if (e < 0 || e > 2.6) { if (q.kind === 'deer' || q.kind === 'heron') { g.position.lerp(b, Math.min(1, dt * .8)); } return; }
      if (q.kind === 'deer') { const k = Math.min(1, e / .7); const hop = Math.sin(Math.min(1, e / .7) * Math.PI) * .7; g.position.set(b.x + Math.sin(q.away) * k * 1.6, b.y + hop, b.z + Math.cos(q.away) * k * 1.6); g.rotation.y = q.away; if (e > .7) g.position.y = b.y; }
      else if (q.kind === 'heron') { const up = Math.sin(Math.min(1, e / 2.6) * Math.PI); g.position.set(b.x + Math.sin(q.away) * up * 1.2, b.y + up * 1.8, b.z + Math.cos(q.away) * up * 1.2); }
      else { g.position.y = b.y + Math.abs(Math.sin(e * 7)) * .25 * Math.max(0, 1 - e / 1.6); if (q.kind !== 'monk') g.rotation.y = q.face; } }); });
};
// Un coro en cada tablero. Comparten el reloj de la escena, la geometría de
// una sola tanda y la posición del protagonista. No se sortean acciones.
const motivos = {
  sensoji:  ['farol',0xd9302c,0xffce68,0xffede0],
  chureito: ['sakura',0xff8eae,0xffdee0,0xffac5d],
  katsuoji: ['arce',0xea4523,0xffb33b,0xffdf67],
  kinkakuji:['carpa',0xff9b1f,0xffdb4d,0xfff3aa],
  ginkakuji:['luna',0xa7cdfc,0xf6fbff,0x88acec],
  yasaka:   ['abanico',0xe03431,0xffc441,0xffffdb],
  nara:     ['bellota',0xb4642f,0xffd28c,0x8fc843],
  shibuya:  ['tren',0x1bd4ad,0xff6a88,0xfff7e8],
  kasuga:   ['hotaru',0xa9e835,0xf9ff9d,0xffcd44],
  zojoji:   ['nieve',0x9ccaff,0xe4fbff,0xfff8cd]
};
const gradas=new WeakMap();
G.FZ_REACT.aplauso=(S,motivo,i)=>{
  const sala=gradas.get(S?.st);
  if(!sala || !S.pl[i]?.obj || S.st.dead || S.test)return;
  sala.anunciar(motivo,i);
};
function festival(st,S,B){
  const perfil=motivos[B?.id];
  if(!perfil)return;
  try{if(localStorage.kFzFestivalBarrio==='0')return;}catch(e){}
  const th=T(),[tipo,...paleta]=perfil, tablero=st.s;
  const quieto=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const puntos=[],color=[],c=new th.Color(), PI=Math.PI;
  // Motivos plegados, frente y reverso. Unidades locales y colores lineales.
  const tri=(n,x,y,u,v,h,k,z=0)=>{
    c.set(paleta[n]);puntos.push(x,y,0,u,v,0,h,k,z);
    for(let i=0;i<3;i++)color.push(c.r,c.g,c.b);
  };
  const rect=(n,x,y,w,h)=>{
    tri(n,x,y,x+w,y,x+w,y+h);tri(n,x,y,x,y+h,x+w,y+h);
  };
  const ala=(n,a,r,w,centro=0)=>{
    const x=Math.cos(a),y=Math.sin(a);
    tri(n,x*centro,y*centro,x*r*.52+y*w,y*r*.52-x*w,x*r,y*r,.08);
    tri((n+1)%3,x*centro,y*centro,x*r*.52-y*w,y*r*.52+x*w,x*r,y*r,.08);
  };
  if(tipo==='carpa'){
    tri(0,-.53,0,.21,.42,1,0,.17);tri(1,-.53,0,.21,-.32,1,0,.17);
    tri(1,-.5,0,-1,.52,-.87,0);tri(0,-.5,0,-1,-.48,-.87,0);
    tri(2,.42,0,-.2,.11,-.4,.48);tri(2,.32,0,-.17,-.1,-.35,-.4);
    rect(2,.48,.04,.13,.13);
  }else if(tipo==='tren'){
    rect(2,-1,-.46,2,.92);rect(0,-1,-.32,2,.19);
    for(const x of [-.83,-.21,.42])rect(0,x,0,.42,.33);
    rect(1,.83,-.27,.17,.17);
    for(const x of [-.74,.43])rect(1,x,-.6,.29,.14);
  }else if(tipo==='arce'||tipo==='sakura'||tipo==='nieve'||tipo==='hotaru'){
    const n=tipo==='arce'?7:tipo==='sakura'?5:tipo==='nieve'?6:4;
    for(let i=0;i<n;i++){
      const a=PI*.5+2*PI*i/n;
      ala(i%2,a,tipo==='arce'?.76+.23*Math.sin(a):1,tipo==='sakura'?.31:tipo==='arce'?.15:.12);
      if(tipo==='nieve')ala(0,a+PI/6,.53,.11);
    }
    if(tipo==='arce')rect(0,-.04,-.9,.08,.92);
    rect(2,-.14,-.14,.28,.28);
  }else if(tipo==='luna'){
    for(let i=0;i<14;i++){
      const a=i*2*PI/14,b=(i+1)*2*PI/14;
      tri(i%3?1:0,.2,-.2,Math.cos(a)*.74,Math.sin(a)*.74,Math.cos(b)*.74,Math.sin(b)*.74,.1);
    }
    ala(2,.3,1,.15);
  }else if(tipo==='abanico'){
    for(let i=0;i<9;i++){
      const a=.31+.28*i;
      tri(i%2,0,-.65,Math.cos(a),Math.sin(a)-.08,Math.cos(a+.28),Math.sin(a+.28)-.08,.09);
    }
    rect(2,-.08,-.88,.16,.34);
  }else{
    for(let i=0;i<10;i++){
      const a=i*PI/5,b=(i+1)*PI/5;
      tri(i%3?0:1,0,0,.64*Math.cos(a),.73*Math.sin(a),.64*Math.cos(b),.73*Math.sin(b),.12);
    }
    rect(1,-.46,.49,.92,.22);
    if(tipo==='farol'){rect(1,-.44,-.72,.88,.22);rect(1,-.06,-1,.12,.3);ala(1,1.57,.48,.18,-.36);}
    else ala(2,1,1.1,.16,.42);
  }
  const geo=new th.BufferGeometry();
  geo.setAttribute('position',new th.Float32BufferAttribute(puntos,3));
  geo.setAttribute('color',new th.Float32BufferAttribute(color,3));
  const lote=new th.InstancedMesh(geo,new th.MeshBasicMaterial({vertexColors:true,side:th.DoubleSide,toneMapped:false}),12);
  lote.name='fz-coro-'+tipo;lote.visible=false;lote.frustumCulled=false;
  tablero.add(lote);
  const pose=new th.Object3D(),centro=new th.Vector3(),lado=new th.Vector3(),frente=new th.Vector3();
  let actual=null,espera=null,t=0;
  const niveles={especial:1,record:2,remontada:3};
  function anunciar(motivo,i){
    if(!niveles[motivo]||!S.pl[i]?.obj)return;
    // Esperar el regreso del minijuego. Solo queda un aviso por ronda.
    if(espera?.r===S.round && niveles[espera.motivo]>=niveles[motivo])return;
    espera={i,motivo,r:S.round};
  }
  function iniciar(){
    actual=espera;espera=null;
    t=0;
    const p=S.pl[actual.i].obj;
    centro.copy(p.position);
    frente.subVectors(st.cam.position,centro);frente.y=0;
    if(frente.lengthSq()<.01)frente.set(0,0,1);
    frente.normalize();lado.set(frente.z,0,-frente.x);
    G.FZ_OIDO?.ovacion?.(actual.motivo,actual.motivo==='especial'?.8:1);
    if(quieto?.matches||st.ahorro||st.rescate){actual=null;return;}
    // Avisar al visitante más próximo primero. Los paraguas siguen la mano.
    for(const g of tablero.children){
      if(!g.userData.vecino)continue;
      const d=g.position.distanceTo(centro);
      if(d<=17)g.userData.ovacion={x:centro.x,z:centro.z,dt:-.036*d,m:actual.motivo};
    }
  }
  function cuadro(_,dt){
    if(!dt||st.dead||S.consultaMapa||st.panelPodio?.isConnected)return;
    if(espera && (S.round>espera.r+1||!S.pl[espera.i]?.obj))espera=null;
    if(st.s!==tablero||G.FZ_CURM||st.render2||st.free||st.neo){
      lote.visible=false;actual=null;return;
    }
    if(espera && !actual)iniciar();
    if(!actual)return;
    t+=Math.min(dt,.05);
    if(t>=2.35||quieto?.matches||st.ahorro){actual=null;lote.visible=false;return;}
    const largo=tipo==='tren'||tipo==='carpa';
    lote.visible=true;
    lote.count=largo?7:12;
    for(let j=0;j<lote.count;j++){
      const d=j%2?1:-1, a=j*2.4;
      const u=Math.min(1,Math.max(0,(t-j*(largo?.089:.045))/1.8));
      const onda=4*u*(1-u),v=2*PI*u+a;
      let x=d*(.78+1.55*u+.28*Math.sin(v)),y=.25+.19*(j%5)+onda*1.38,z=-.83+.34*Math.cos(v),giro=a+u*3;
      switch(tipo){
        case 'carpa':x=4.6*u-2.3;y=.15+onda*(1.8+.47*(j%3));z=-.84-.28*(j%3);giro=Math.atan2(1-2*u,.59);break;
        case 'tren':x=u*6-3;y=1.72+.92*onda;z=-1.08;giro=.47*(1-2*u);break;
        case 'arce':y=3.2-2.8*u+.38*Math.cos(v);x+=.6*Math.sin(v);break;
        case 'sakura':x=d*(.9+.9*u)+.33*Math.sin(v);y=.16+2.8*u;break;
        case 'farol':y=.4+2.52*u;giro=.19*Math.sin(v);break;
        case 'luna':x=1.92*Math.cos(v*.6+a);y=1.4+1.25*Math.sin(v*.6+a);giro=u;break;
        case 'abanico':giro=d*(.65-u);x=d*(1.9-.84*u);break;
        case 'bellota':y=.19+Math.abs(Math.sin(PI*2*u))*(1.85-u);break;
        case 'hotaru':y+=.34*Math.sin(v*2);z-=.56*Math.sin(v);break;
        case 'nieve':y=3.24-3*u;giro=.83*Math.sin(v);break;
      }
      const tam=(largo?.19:.105+.02*(j%3))*Math.min(1,7*u,5*(1-u));
      pose.position.copy(centro).addScaledVector(lado,x).addScaledVector(frente,z);
      pose.position.y+=y;
      pose.quaternion.copy(st.cam.quaternion);
      pose.rotateZ(giro);pose.scale.setScalar(tam);pose.updateMatrix();
      lote.setMatrixAt(j,pose.matrix);
    }
    lote.instanceMatrix.needsUpdate=true;
  }
  gradas.set(st,{anunciar});st.upd.push(cuadro);
}

})();
