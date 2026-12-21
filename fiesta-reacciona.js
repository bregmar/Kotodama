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
  const crit = (CRIT.get(st) || []).map(q => Object.assign(q, { base: q.g.position.clone(), ry: q.g.rotation.y, t: -9, cd: 0 }));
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
})();
