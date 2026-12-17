// Kotodama: animaciones CC0 (Quaternius «Universal Animation Library», CC0 1.0, pedido de Mario 2026-12-17).
// img/fiesta/anim/ual.glb = solo esqueleto + animaciones (sin malla), sacado del paquete con tools/pack.py.
// G.FZ_ANIM.apply(gl, k) pasa esas animaciones al esqueleto de nuestros personajes (Meshy) al cargarlos:
// copia la rotación de cada hueso en el mundo respecto a la pose en T de los dos esqueletos (retarget).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const A = G.FZ_ANIM = { ARM: 38, DAMP: { Hips: .7, Spine02: .45, Spine01: .45, Spine: .45, neck: .4, Head: .4 }, on: localStorage.kFzAnim !== '0', chars: ['zumian', 'samurai', 'inoshishi'] };
// nuestro nombre → animación del paquete (las propias de cada personaje, como shiko o push, se quedan)
A.MAP = { idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', dance: 'Dance_Loop' }; // el salto se queda con el de cada personaje (el del paquete no despega del piso)
const BONE = { 'DEF-hips': 'Hips', 'DEF-spine.001': 'Spine02', 'DEF-spine.002': 'Spine01', 'DEF-spine.003': 'Spine', 'DEF-neck': 'neck', 'DEF-head': 'Head' };
[['shoulder', 'Shoulder'], ['upper_arm', 'Arm'], ['forearm', 'ForeArm'], ['hand', 'Hand'], ['thigh', 'UpLeg'], ['shin', 'Leg'], ['foot', 'Foot'], ['toe', 'ToeBase']].forEach(([a, b]) => { BONE[`DEF-${a}.L`] = 'Left' + b; BONE[`DEF-${a}.R`] = 'Right' + b; });
// GLTFLoader quita los puntos de los nombres (DEF-spine.001 → DEF-spine001)
const SN = (n) => n.replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, ''); Object.keys(BONE).forEach(k => { const v = BONE[k]; delete BONE[k]; BONE[SN(k)] = v; });
let pack = null;
A.load = () => pack || (pack = (async () => { const TH = T(); if (!TH.GLTFLoader) return null; const r = await fetch('img/fiesta/anim/ual.glb'); if (!r.ok) return null; const b = await r.arrayBuffer();
  return new Promise(res => new TH.GLTFLoader().parse(b, '', res, () => res(null))); })().catch(() => null));

const wq = (o, q) => o.getWorldQuaternion(q);
// muestrea una animación del paquete y la convierte para el esqueleto destino
const convert = (src, clips, tgt, tracksOf, fps = 30) => { const TH = T(); const sRoot = src.scene, mx = new TH.AnimationMixer(sRoot);
  const sB = {}, tB = {}; sRoot.traverse(o => { if (BONE[o.name]) sB[o.name] = o; }); tgt.traverse(o => { if (o.isBone) tB[o.name] = o; });
  const pairs = Object.entries(BONE).filter(([s, t]) => sB[s] && tB[t]); if (pairs.length < 18) return null;
  const tpose = src.animations.find(c => c.name === 'A_TPose');
  // pose de referencia (T) del paquete y del personaje
  const pose = (clip, t) => { mx.stopAllAction(); const a = mx.clipAction(clip); a.reset(); a.play(); mx.setTime(t); sRoot.updateMatrixWorld(true); };
  if (tpose) pose(tpose, 0); const Rs = {}, Ps = new TH.Vector3(); pairs.forEach(([s]) => { Rs[s] = wq(sB[s], new TH.Quaternion()); }); sB[SN('DEF-hips')].getWorldPosition(Ps);
  // brazos: nuestros personajes son cabezones y panzones; con los brazos tan abajo se meten en la panza.
  // Se «baja» la pose de referencia del paquete A.ARM grados: así el brazo del personaje queda esa cantidad más arriba siempre.
  for (const sd of ['L', 'R']) { const ua = sB[SN('DEF-upper_arm.' + sd)], fa = sB[SN('DEF-forearm.' + sd)]; if (!ua || !fa) continue; const dir = fa.getWorldPosition(new TH.Vector3()).sub(ua.getWorldPosition(new TH.Vector3())).normalize();
    const ax = dir.clone().cross(new TH.Vector3(0, -1, 0)).normalize(), Q = new TH.Quaternion().setFromAxisAngle(ax, A.ARM * Math.PI / 180);
    ['upper_arm', 'forearm', 'hand'].forEach(n => { const k = SN(`DEF-${n}.${sd}`); if (Rs[k]) Rs[k].premultiply(Q); }); }
  tgt.updateMatrixWorld(true); const Rt = {}, Pt = new TH.Vector3(); Object.values(tB).forEach(b => { Rt[b.name] = wq(b, new TH.Quaternion()); }); tB.Hips.getWorldPosition(Pt);
  // hacia dónde mira cada esqueleto (de hombro derecho a izquierdo, cruzado con «arriba»)
  const face = (L, R) => { const v = L.clone().sub(R); v.y = 0; v.normalize(); return Math.atan2(v.x, v.z); };
  const wp = (o) => o.getWorldPosition(new TH.Vector3());
  const yaw = face(wp(tB.LeftUpLeg), wp(tB.RightUpLeg)) - face(wp(sB[SN('DEF-thigh.L')]), wp(sB[SN('DEF-thigh.R')])); A.yaw = (A.yaw || []).concat(yaw);
  const C = new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 1, 0), yaw), Ci = C.clone().invert();
  const hipS = Math.max(.01, Pt.y - tgt.getWorldPosition(new TH.Vector3()).y) / Math.max(.01, Ps.y);
  // orden de huesos destino de padre a hijo
  const order = []; tgt.traverse(o => { if (o.isBone) order.push(o); });
  const parentW = new Map(), tmp = new TH.Quaternion(), D = new TH.Quaternion();
  const hipPar = tB.Hips.parent, hipParInv = new TH.Matrix4().copy(hipPar.matrixWorld).invert();
  const rootW = hipPar ? wq(hipPar, new TH.Quaternion()) : new TH.Quaternion();
  const out = (clipList, name) => { const seq = (Array.isArray(clipList) ? clipList : [clipList]).map(n => src.animations.find(c => c.name === n)).filter(Boolean); if (!seq.length) return null;
    const times = [], Q = {}, H = []; order.forEach(b => Q[b.name] = []); let t0 = 0;
    for (const c of seq) { const n = Math.max(2, Math.round(c.duration * fps)); for (let i = 0; i <= n; i++) { if (t0 > 0 && i === 0) continue; const t = c.duration * i / n; pose(c, t); times.push(t0 + t);
        const W = new Map(); for (const b of order) { const s = pairs.find(p => p[1] === b.name); const pw = b.parent && W.get(b.parent) || (b.parent && b.parent.isBone ? null : rootW); let g;
          if (s) { D.copy(wq(sB[s[0]], tmp)).multiply(Rs[s[0]].clone().invert()); D.premultiply(C).multiply(Ci); g = D.clone().multiply(Rt[b.name]); const dk = A.DAMP[b.name]; if (dk != null) g = (pw || rootW).clone().multiply(b.quaternion).slerp(g, dk); } // cabeza grande y panza: solo parte del movimiento (si no, se doblan hasta el piso al correr)
          else g = (pw || rootW).clone().multiply(b.quaternion); // hueso sin pareja: se queda en su pose
          W.set(b, g); const l = (pw || rootW).clone().invert().multiply(g); Q[b.name].push(l.x, l.y, l.z, l.w); }
        const hp = wp(sB[SN('DEF-hips')]).sub(Ps).applyQuaternion(C).multiplyScalar(hipS).add(Pt).applyMatrix4(hipParInv); H.push(hp.x, hp.y, hp.z); }
      t0 += seq[0] === c && seq.length > 1 ? c.duration : c.duration; }
    const tr = []; const { QT, VT } = tracksOf; for (const b of order) if (pairs.find(p => p[1] === b.name)) tr.push(new QT(b.name + '.quaternion', times, Q[b.name]));
    tr.push(new VT(tB.Hips.name + '.position', times, H)); return new tracksOf.Clip(name, times[times.length - 1], tr); };
  const res = {}; for (const [k, v] of Object.entries(A.MAP)) { try { const c = out(v, k); if (c) res[k] = c; } catch (e) { console.warn('FZ_ANIM', k, e); } }
  mx.stopAllAction(); return res; };

// gl = resultado de GLTFLoader del personaje (antes de pjFix): cambia sus animaciones básicas por las CC0
A.apply = async (gl, k) => { if (!A.on || !A.chars.includes(k) || !gl || !gl.animations.length) return false; const src = await A.load(); if (!src) return false;
  const any = gl.animations[0], qt = any.tracks.find(t => /quaternion$/.test(t.name)), vt = any.tracks.find(t => /position$/.test(t.name)); if (!qt || !vt) return false;
  let model = gl.scene, R; try { R = convert(src, null, model, { QT: qt.constructor, VT: vt.constructor, Clip: any.constructor }); } catch (e) { console.warn('FZ_ANIM', e); return false; } if (!R) return false;
  gl.animations = gl.animations.filter(c => !R[c.name]).concat(Object.values(R)); gl.userData = gl.userData || {}; gl.cc0 = true; console.log('FZ_ANIM ok', k, Object.keys(R).join()); return true; };
})();
