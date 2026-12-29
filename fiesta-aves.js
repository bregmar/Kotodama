// Kotodama: aves 3D de los tableros, modeladas desde cero en código (modelo y animación propios, libres como CC0).
//  - Cuervo (karasu) estilo anime: cabeza grande, ojos brillantes, plumas sueltas con brillo azul, vuelo con aleteo,
//    planeo, giros inclinados y cabeza que mira. Todos los cuervos de un tablero van instanciados (6 dibujos en total).
//  - Grulla de corona roja (tanchō): cuello que se dobla de verdad, cabeza con corona roja, alas que se abren,
//    patas largas. Pesca, se acicala, canta al cielo, baila con saltos y descansa en una pata. Si pasa un jugador
//    cerca (fiesta-reacciona.js la levanta) abre las alas y vuela.
// Reemplaza G.FZ_FX.birds (cuervos) y G.FZ_FX.heron (ahora grulla). G.FZ_FX.cranesSky = grullas volando en el cielo.
// localStorage.kFzAves='0' deja las aves anteriores.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
const ss = (a, b, v) => { const x = cl((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const off = () => { try { return localStorage.kFzAves === '0'; } catch (e) { return false; } };

// ---------- material: mate suave con borde de luz (anime) y brillo propio en los puntos de luz de los ojos ----------
const MAT = (rim, o = {}) => { const TH = T(), m = new TH.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .62, metalness: 0, side: 2 }, o));
  const c = new TH.Color(rim[0]), pw = rim[2] || 2.6, k = rim[1];
  m.onBeforeCompile = (s) => { s.uniforms.uRim = { value: c }; s.uniforms.uRimK = { value: k };
    s.fragmentShader = 'uniform vec3 uRim; uniform float uRimK;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rimF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), ${pw.toFixed(2)});
      totalEmissiveRadiance += uRim * rimF * uRimK;
      #ifdef USE_COLOR
      totalEmissiveRadiance += vColor.rgb * step(0.985, min(min(vColor.r, vColor.g), vColor.b)) * 0.9;
      #endif`); };
  m.customProgramCacheKey = () => 'kAve' + pw; return m; };

// ---------- constructor de mallas: junta piezas con color por vértice ----------
const GB = () => { const TH = T(), parts = [], o = new TH.Object3D(), Z = new TH.Vector3(0, 0, 1), v = new TH.Vector3();
  const mat4 = (x, y, z, rx, ry, rz, sx, sy, sz) => { o.quaternion.identity(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix.clone(); };
  const B = {
    geo(g, m, col) { if (m) g.applyMatrix4(m); parts.push([g, col]); return B; },
    sph(x, y, z, sx, sy, sz, col, rx = 0, ry = 0, rz = 0, seg = 16) { return B.geo(new TH.SphereGeometry(.5, seg, Math.round(seg * .75)), mat4(x, y, z, rx, ry, rz, sx, sy, sz), col); },
    // pieza cuyo eje z mira hacia n
    dirSph(x, y, z, n, sx, sy, sz, col, seg = 12) { v.set(n[0], n[1], n[2]).normalize(); o.position.set(x, y, z); o.quaternion.setFromUnitVectors(Z, v); o.scale.set(sx, sy, sz); o.updateMatrix(); return B.geo(new TH.SphereGeometry(.5, seg, Math.round(seg * .75)), o.matrix.clone(), col); },
    cone(x, y, z, r, h, col, rx = 0, ry = 0, rz = 0, sx = 1, sz = 1, seg = 12) { const g = new TH.ConeGeometry(r, h, seg, 3); g.translate(0, h / 2, 0); return B.geo(g, mat4(x, y, z, rx, ry, rz, sx, 1, sz), col); },
    // tubo de a hasta b (radios r0, r1) con bolita en b
    seg(a, b, r0, r1, col, cap = true) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L0 = Math.hypot(dx, dy, dz); const g = new TH.CylinderGeometry(r1, r0, L0, 10, 1);
      o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), v.set(dx / L0, dy / L0, dz / L0)); o.scale.set(1, 1, 1); o.updateMatrix(); B.geo(g, o.matrix.clone(), col); o.quaternion.identity();
      return cap ? B.sph(b[0], b[1], b[2], r1 * 2, r1 * 2, r1 * 2, col, 0, 0, 0, 10) : B; },
    // pluma: sale del origen hacia -z; se coloca con posición y giros (rx levanta la punta, ry la abre hacia +x si es negativo)
    feather(x, y, z, rx, ry, rz, len, w, c0, c1, op = {}) { const g = featherGeo(len, w, c0, c1, op); g.applyMatrix4(mat4(x, y, z, rx, ry, rz, 1, 1, 1)); parts.push([g, null]); return B; },
    loft(pts, N, col) { parts.push([loftGeo(pts, N, col), null]); return B; },
    build() { let nv = 0, ni = 0; const gs = parts.map(([g, col]) => { if (!g.index) { const a = []; for (let i = 0; i < g.attributes.position.count; i++) a.push(i); g.setIndex(a); } if (!g.attributes.normal) g.computeVertexNormals(); nv += g.attributes.position.count; ni += g.index.count; return [g, col]; });
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), cc = new Float32Array(nv * 3), idx = []; const c = new TH.Color(); let j = 0;
      gs.forEach(([g, col]) => { const a = g.attributes.position, n = g.attributes.normal, gc = g.attributes.color;
        for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); pos.set([x, y, z], (j + i) * 3); nor.set([n.getX(i), n.getY(i), n.getZ(i)], (j + i) * 3);
          if (gc && col == null) cc.set([gc.getX(i), gc.getY(i), gc.getZ(i)], (j + i) * 3); else { c.set(typeof col === 'function' ? col(x, y, z) : col); cc.set([c.r, c.g, c.b], (j + i) * 3); } }
        for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + j); j += a.count; g.dispose(); });
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cc, 3)); bg.setIndex(idx); bg.computeBoundingSphere(); return bg; } };
  return B; };
const hexRGB = (h) => { const c = new (T().Color)(h); return [c.r, c.g, c.b]; };
const lerpC = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
// pluma con raquis (lomo), borde redondeado, vexilo exterior más angosto, curva y arco
const featherGeo = (len, w, c0, c1, op) => { const TH = T(), NL = 9, NU = 5, pos = [], col = [], idx = []; const A = hexRGB(c0), Bc = hexRGB(c1), sh = op.shaft != null ? hexRGB(op.shaft) : null, bend = op.bend || .12, arch = op.arch || .18, slot = op.slot || 0;
  for (let i = 0; i <= NL; i++) { const t = i / NL; let hw = w / 2 * (t < .14 ? .35 + .65 * t / .14 : 1); if (t > .62) hw *= Math.sqrt(Math.max(0, 1 - Math.pow((t - .62) / .38, 2))) * (1 - slot * ss(.4, 1, t) * .45) + .004;
    for (let u = 0; u < NU; u++) { const s = u / (NU - 1) * 2 - 1, hwv = s < 0 ? hw * .62 : hw; const x = s * hwv, z = -t * len, y = -bend * t * t * len + arch * (1 - s * s) * hw * .5 + (u === 2 ? hw * .06 : 0);
      pos.push(x, y, z); let c = lerpC(A, Bc, Math.pow(t, 1.3)); if (sh && u === 2) c = lerpC(c, sh, .55 * (1 - t)); const e = 1 - .12 * Math.abs(s); col.push(c[0] * e, c[1] * e, c[2] * e); } }
  for (let i = 0; i < NL; i++) for (let u = 0; u < NU - 1; u++) { const a = i * NU + u, b = a + 1, c = a + NU, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// cuerpo suave: anillos elípticos a lo largo de un camino. pts = [[x,y,z, ancho, alto], …]; col(t, s, up) → hex
const loftGeo = (pts, N, colf) => { const TH = T(), pos = [], col = [], idx = [], P = pts.map(p => new TH.Vector3(p[0], p[1], p[2])), L = P.length; let side = null; const c = new TH.Color();
  for (let i = 0; i < L; i++) { const t = new TH.Vector3().subVectors(P[Math.min(L - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    if (!side) { const up = Math.abs(t.y) > .9 ? new TH.Vector3(0, 0, -1) : new TH.Vector3(0, 1, 0); side = new TH.Vector3().crossVectors(up, t).normalize(); } else side.sub(t.clone().multiplyScalar(side.dot(t))).normalize();
    const nr = new TH.Vector3().crossVectors(t, side).normalize();
    for (let k = 0; k < N; k++) { const a = k / N * PI * 2, ca = Math.cos(a), sa = Math.sin(a); const q = P[i].clone().addScaledVector(side, ca * pts[i][3]).addScaledVector(nr, sa * pts[i][4]); pos.push(q.x, q.y, q.z); c.set(colf(i / (L - 1), ca, sa)); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < L - 1; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, c2 = a + N, d = b + N; idx.push(a, c2, b, b, c2, d); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// copia espejo (ala derecha)
const mirrorX = (g0) => { const g = g0.clone(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); }
  const ix = g.index.array.slice(); for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.setIndex(Array.from(ix)); return g; };

// ---------- ala (izquierda, a lo largo de +x desde el hombro). Devuelve [brazo, mano] ----------
// s = { arm, hand, chord, thick, cov:[c0,c1], sec:{n,len,w,c0,c1}, pri:{n,len,w,c0,c1,slot}, cov2 }
const wingGeos = (s) => { const A = GB(), H = GB(), arm = s.arm, hand = s.hand, ch = s.chord, th = s.thick;
  const cv = (t, ca, sa) => sa > 0 ? s.cov[1] : s.cov[0];
  A.loft([[0, 0, -ch * .25, ch * .1, th * .4], [arm * .05, 0, -ch * .28, ch * .55, th], [arm * .45, 0, -ch * .3, ch * .5, th * .8], [arm * .85, 0, -ch * .25, ch * .38, th * .6], [arm * 1.02, 0, -ch * .2, ch * .25, th * .5], [arm * 1.06, 0, -ch * .2, ch * .02, th * .05]], 10, cv);
  // secundarias (borde de salida del brazo) y una fila de cobertoras encima
  const S = s.sec; for (let i = 0; i < S.n; i++) { const k = i / (S.n - 1), x = arm * (.04 + k * .96); A.feather(x, -.004 - i * .0015, -ch * .1, -.03, -.06 - k * .2, 0, S.len * (1 - .1 * k), S.w, S.c0, S.c1, { bend: .08, arch: .2, shaft: S.shaft }); }
  const C2 = s.cov2 || S; for (let i = 0; i < S.n - 1; i++) { const k = i / (S.n - 2), x = arm * (.08 + k * .88); A.feather(x, th * .45, -ch * .02, .02, -.1 - k * .15, 0, S.len * .48, S.w * 1.05, C2.c0, C2.c1, { bend: .1, arch: .3 }); }
  // mano: cobertoras y primarias en abanico (los «dedos»)
  H.loft([[0, 0, -ch * .2, ch * .25, th * .5], [hand * .5, 0, -ch * .12, ch * .2, th * .4], [hand, 0, -ch * .04, ch * .08, th * .2], [hand * 1.04, 0, -ch * .03, ch * .01, th * .05]], 8, cv);
  const P = s.pri; for (let i = 0; i < P.n; i++) { const k = i / (P.n - 1), x = hand * (.05 + k * .9); H.feather(x, -.003 - i * .002, -ch * .05, .02 * k, -.25 - k * (P.fan || 1.25), 0, P.len * (.82 + .18 * Math.sin(k * PI * .9)), P.w * (1 - .15 * k), P.c0, P.c1, { bend: .1, arch: .16, slot: P.slot, shaft: P.shaft }); }
  for (let i = 0; i < P.n - 2; i++) { const k = i / (P.n - 3), x = hand * (.04 + k * .7); H.feather(x, th * .3, -ch * .02, .03, -.3 - k * 1.0, 0, P.len * .42, P.w * 1.1, (s.cov2 || P).c0, (s.cov2 || P).c1, { bend: .12, arch: .3 }); }
  const a = A.build(), h = H.build(); return { aL: a, hL: h, aR: mirrorX(a), hR: mirrorX(h) }; };

// pose de un ala: y = barrido (+ hacia atrás), x = giro de la cuerda, z = aleteo (+ arriba). sd = 1 izq, -1 der
const setWing = (sh, hd, sd, p) => { sh.rotation.set(p.rx, sd * p.ry, sd * p.rz, 'YXZ'); hd.rotation.set(p.hx || 0, sd * p.hy, sd * p.hz, 'YXZ'); if (p.sc != null) sh.scale.set(p.sc, 1, p.scz || 1); };
// ciclo de aleteo: f = fase, a = amplitud (0..1), g = planeo (0..1)
const flapPose = (f, a, g, out) => { const s = Math.sin(f), c = Math.cos(f), up = Math.max(0, c);
  out.rz = mix(.08, .2 + .85 * s, a) * (1 - g) + g * (.1 + .04 * Math.sin(f * .25)); out.ry = mix(0, .06 + .18 * up, a) * (1 - g) + g * .05; out.rx = mix(0, .22 * c, a) * (1 - g) - g * .04;
  out.hz = mix(-.05, .5 * Math.sin(f - 1.1) - .1, a) * (1 - g) + g * -.06; out.hy = mix(.05, .1 + .55 * up, a) * (1 - g) + g * .12; out.hx = mix(0, .12 * c, a) * (1 - g); return out; };

// ================= CUERVO (karasu) =================
let CROW = null;
const crowGeo = () => { if (CROW) return CROW; const K0 = 0x15171f, K1 = 0x252c42, K2 = 0x0b0c10, KB = 0x2a2a30, KH = 0x34405e;
  const body = GB(), head = GB();
  const bodyCol = (t, ca, sa) => sa > .2 ? (sa > .75 ? K1 : 0x1f2740) : sa < -.3 ? K2 : K0;
  body.loft([[0, .02, -.36, .02, .02], [0, .02, -.3, .07, .06], [0, .01, -.18, .14, .12], [0, 0, -.03, .18, .16], [0, .02, .11, .175, .165], [0, .05, .21, .14, .14], [0, .08, .27, .1, .1], [0, .09, .3, .02, .02]], 14, bodyCol);
  // pecho esponjado
  body.sph(0, -.04, .12, .3, .26, .28, 0x1a1e2c);
  // cola en abanico redondeado
  for (let i = 0; i < 7; i++) { const k = i / 6 - .5; body.feather(k * .05, .03 + Math.abs(k) * -.01, -.28, .06, k * .9, k * .1, .42 - Math.abs(k) * .08, .11, K0, K1, { bend: -.05, arch: .25, shaft: KH }); }
  // cobertoras de la cola y patitas recogidas
  for (let i = 0; i < 4; i++) { const k = i / 3 - .5; body.feather(k * .08, .07, -.2, .1, k * .5, 0, .2, .11, K1, K0, { bend: .1, arch: .3 }); }
  [-1, 1].forEach(sd => { body.seg([sd * .06, -.12, -.06], [sd * .06, -.13, -.22], .022, .016, KB).seg([sd * .06, -.13, -.22], [sd * .07, -.12, -.27], .012, .008, KB); });
  // cabeza grande de anime: cráneo, mejillas esponjadas, copete, pico fuerte y ojos brillantes
  const hc = (x, y, z) => y > .1 ? K1 : y < -.05 ? K2 : K0;
  head.sph(0, .04, .03, .34, .32, .35, hc, 0, 0, 0, 20);
  [-1, 1].forEach(sd => head.sph(sd * .085, -.03, .01, .12, .12, .16, 0x1b2030));
  head.sph(0, -.08, .02, .2, .14, .2, K2);
  for (let i = 0; i < 3; i++) head.feather((i - 1) * .035, .17, .02, .65 + i * .15, (i - 1) * .25, 0, .14 - Math.abs(i - 1) * .03, .06, K0, K1, { bend: .3, arch: .4 }); // copete (ahoge)
  head.cone(0, .05, .14, .055, .21, KB, PI / 2 + .1, 0, 0, .85, .8, 14); head.cone(0, -.005, .14, .04, .16, 0x1d1d24, PI / 2 - .06, 0, 0, .8, .6, 12);
  head.sph(0, .06, .14, .1, .07, .1, 0x161820); // base del pico con plumitas
  [-1, 1].forEach(sd => { const n = [sd * .82, .12, .56], ex = sd * .118, ey = .07, ez = .1;
    head.dirSph(ex - sd * .003, ey, ez - .003, n, .1, .115, .03, 0xc9cfdc, 14).dirSph(ex, ey, ez, n, .085, .1, .035, 0x0a0a10, 14).dirSph(ex + sd * .004, ey + .002, ez + .006, n, .06, .072, .03, 0x2a3c78, 12).dirSph(ex + sd * .008, ey, ez + .01, n, .036, .044, .024, 0x050508, 10)
      .dirSph(ex + sd * .014, ey + .024, ez + .022, n, .026, .026, .014, 0xffffff, 8).dirSph(ex + sd * .015, ey - .016, ez + .02, n, .011, .011, .008, 0xffffff, 6); });
  const w = wingGeos({ arm: .5, hand: .26, chord: .3, thick: .05, cov: [K0, K1], sec: { n: 8, len: .3, w: .095, c0: K0, c1: K1, shaft: KH }, pri: { n: 7, len: .46, w: .1, c0: K0, c1: 0x1f2638, slot: 1, fan: 1.2, shaft: KH }, cov2: { c0: K1, c1: K0 } });
  CROW = { body: body.build(), head: head.build(), wing: w }; return CROW; };

// pájaros que vuelan: ahora cuervos 3D instanciados
const crows = (st, n, cx, cz, R, y) => { const TH = T(), g = crowGeo(), m = MAT([0x7f95d0, .22, 2.4], { roughness: .45 }); n = n || 6;
  const mk = (geo) => { const im = new TH.InstancedMesh(geo, m, n); im.frustumCulled = false; st.s.add(im); return im; };
  const IM = { body: mk(g.body), head: mk(g.head), aL: mk(g.wing.aL), hL: mk(g.wing.hL), aR: mk(g.wing.aR), hR: mk(g.wing.hR) };
  const S = 1.05, B = []; const dir = Math.random() < .5 ? 1 : -1;
  for (let k = 0; k < n; k++) { const root = new TH.Object3D(), body = new TH.Object3D(), head = new TH.Object3D(); root.add(body); body.add(head); head.position.set(0, .1, .3);
    const sL = new TH.Object3D(), hL = new TH.Object3D(), sR = new TH.Object3D(), hR = new TH.Object3D(); sL.position.set(.1, .07, .1); sR.position.set(-.1, .07, .1); hL.position.set(.53, 0, -.06); hR.position.set(-.53, 0, -.06); sL.add(hL); sR.add(hR); body.add(sL, sR);
    root.scale.setScalar(S * rnd(.9, 1.1));
    const grp = k % 3 === 2 ? 1 : 0; // un tercio hace ochos, el resto círculos en bandada
    B.push({ root, body, head, sL, hL, sR, hR, ph: grp ? rnd(0, 6.28) : k * .55 + rnd(-.1, .1), r: R * (grp ? rnd(.5, .8) : rnd(.75, 1.05)), sp: rnd(.1, .15) * dir, hy: y + rnd(-2, 2.5), grp, f: rnd(0, 6.28), look: 0, lookT: rnd(1, 4), lookTo: 0, prev: null, yaw: 0, bank: 0, pitch: 0, flap: 1 }); }
  const P = new TH.Vector3(), Q = new TH.Vector3(), wp = {};
  const paisaje=st.s;
  const rasante=localStorage.kFzRasante!=='0'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let lt = null;
  const at = (b, t, out) => { const a = b.ph + t * b.sp; const r = b.r * (.85 + .15 * Math.sin(t * .13 + b.ph));
    if (b.grp) out.set(cx + Math.sin(a) * b.r, b.hy + Math.sin(t * .19 + b.ph) * 1.8, cz + Math.sin(a * 2) * b.r * .45);
    else out.set(cx + Math.cos(a) * r + Math.sin(t * .31 + b.ph) * 1.2, b.hy + Math.sin(t * .21 + b.ph) * 1.6 + Math.sin(t * .08) * .8, cz + Math.sin(a) * r * .75 + Math.cos(t * .27 + b.ph) * 1.2);
    // Dos aves cercanas comparten una térmica. La curva se deriva también
    // en el punto de anticipación, de modo que inclinan el ala antes de subir.
    if(rasante && !b.grp){
      const h=t*.21+b.ph*.71, c=Math.cos(h), s=Math.sin(h);
      out.y+=1.24*c-.47*s;
      out.x+=1.85*s;out.z-=1.85*c;
    }
    return out; };
  st.upd.push((t, dt0) => { if(st.s!==paisaje||st.render2||st.free||G.FZ_CURM){lt=null;return;} const dt = Math.min(.1, dt0 != null ? dt0 : (lt == null ? .016 : t - lt)); lt = t; if (!(dt >= 0)) return;
    B.forEach((b, k) => { at(b, t, P); at(b, t + .08, Q); if (G.FZ_AVES.fix) { const F = G.FZ_AVES.fix; P.set(cx + k * 2.4, y, cz); Q.set(P.x + Math.sin(F.yaw) * .4, y + (F.vy || 0) * .08, cz + Math.cos(F.yaw) * .4); } const vx = (Q.x - P.x) / .08, vy = (Q.y - P.y) / .08, vz = (Q.z - P.z) / .08, hv = Math.hypot(vx, vz) || 1e-3;
      const yaw = Math.atan2(vx, vz); let dy = yaw - b.yaw; while (dy > PI) dy -= 2 * PI; while (dy < -PI) dy += 2 * PI; const turn = dy / Math.max(dt, 1e-3);
      b.yaw = yaw; b.bank += (cl(-turn * .55, -.9, .9) - b.bank) * Math.min(1, dt * 3); b.pitch += (cl(-Math.atan2(vy, hv) * .8, -.5, .5) - b.pitch) * Math.min(1, dt * 3);
      // aletea al subir, planea al bajar; ráfagas de aleteo de vez en cuando
      const burst = Math.sin(t * .45 + b.ph * 3) > .55 ? 1 : 0, want = cl(vy * .9 + .25 + burst * .8, 0, 1); b.flap += (want - b.flap) * Math.min(1, dt * 2.2);
      b.f += dt * (2 * PI) * (3.4 + b.flap * 1.4); const gl = 1 - ss(.05, .5, b.flap);
      flapPose(b.f, ss(0, 1, b.flap), gl, wp); setWing(b.sL, b.hL, 1, wp); setWing(b.sR, b.hR, -1, wp);
      b.body.position.y = -Math.sin(b.f) * .05 * (1 - gl); b.body.rotation.x = Math.cos(b.f) * .05 * (1 - gl);
      // la cabeza se queda nivelada y mira a los lados
      if (t > b.lookT) { b.lookT = t + rnd(1.2, 3.5); b.lookTo = Math.random() < .5 ? 0 : rnd(-.8, .8); }
      b.look += (b.lookTo - b.look) * Math.min(1, dt * 4); b.head.rotation.set(-b.pitch - b.body.rotation.x + .1, b.look, -b.bank * .6, 'YXZ');
      b.root.position.copy(P); b.root.rotation.set(b.pitch, yaw, b.bank, 'YXZ'); b.root.updateMatrixWorld(true);
      IM.body.setMatrixAt(k, b.body.matrixWorld); IM.head.setMatrixAt(k, b.head.matrixWorld); IM.aL.setMatrixAt(k, b.sL.matrixWorld); IM.hL.setMatrixAt(k, b.hL.matrixWorld); IM.aR.setMatrixAt(k, b.sR.matrixWorld); IM.hR.setMatrixAt(k, b.hR.matrixWorld); });
    Object.values(IM).forEach(im => { im.instanceMatrix.needsUpdate = true; }); });
  return IM; };

// ================= GRULLA DE CORONA ROJA (tanchō) =================
let CRANE = null; const W0 = 0xf8f7f2, W1 = 0xe6e3da, BK = 0x15161c, BK2 = 0x2a2c34, RED = 0xe0202e, LEG = 0x30323a, BEAK = 0xb4b089, BEAK2 = 0xe1d7a0;
const NJ = 10, NN = 12, NLEN = .95; // articulaciones y largo del cuello
const craneGeo = () => { if (CRANE) return CRANE; const body = GB(), head = GB(), jaw = GB();
  const bc = (t, ca, sa) => sa < -.55 ? W1 : W0;
  body.loft([[0, 1.2, -.64, .02, .02], [0, 1.19, -.54, .1, .09], [0, 1.16, -.34, .22, .21], [0, 1.13, -.08, .27, .26], [0, 1.16, .15, .25, .25], [0, 1.22, .28, .16, .17], [0, 1.27, .34, .08, .09], [0, 1.29, .36, .02, .02]], 16, bc);
  body.sph(0, 1.1, .12, .42, .4, .4, W0);
  // plumas del ala plegada sobre los costados (blancas, en capas)
  [-1, 1].forEach(sd => { for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const k = i / 5, zz = .12 - k * .52 - r * .06, yy = 1.3 - r * .07 - k * .02, xx = sd * (.2 + r * .03 - k * .03 + (k > .6 ? -.03 : 0));
      body.feather(xx, yy, zz, -.06 - r * .05 - k * .08, sd * (.1 + r * .04), sd * (-.18 - r * .1), .32 + r * .03 - k * .04, .15, r === 2 ? W1 : W0, W1, { bend: .1, arch: .35 }); } });
  // terciarias negras que caen sobre la cola como un manto esponjado
  for (let i = 0; i < 13; i++) { const k = i / 12 - .5; body.feather(k * .36, 1.36 - Math.abs(k) * .1, -.3, .05 - Math.abs(k) * .35, k * .7, k * .5, .62 - Math.abs(k) * .16, .17, BK, BK2, { bend: .75, arch: .32, shaft: 0x3a3d48 }); }
  for (let i = 0; i < 8; i++) { const k = i / 7 - .5; body.feather(k * .26, 1.38, -.08, .2, k * .5, k * .3, .5, .15, BK2, BK, { bend: .6, arch: .3 }); }
  // plumas blancas de la cola bajo lo negro
  for (let i = 0; i < 5; i++) { const k = i / 4 - .5; body.feather(k * .12, 1.2, -.55, .05, k * .6, 0, .22, .12, W0, W1, { bend: .1, arch: .3 }); }
  // cabeza (sale del cuello hacia +y, pico a +z): corona roja, cara negra, mancha blanca tras el ojo
  const hc = (x, y, z) => (y > .085 && z > -.04 && z < .1) ? RED : (z < -.005 && y > -.02) || (y > .06 && z < .0) ? W0 : BK;
  head.sph(0, .05, .02, .15, .14, .18, hc, 0, 0, 0, 20); head.sph(0, -.01, .0, .1, .1, .12, BK);
  head.sph(0, .113, .03, .1, .03, .11, RED); // gorrito rojo con relieve
  head.cone(0, .045, .1, .022, .2, (x, y, z) => z > .22 ? BEAK2 : BEAK, PI / 2 + .04, 0, 0, 1, .85, 12);
  jaw.cone(0, 0, 0, .017, .18, (x, y, z) => z > .14 ? BEAK2 : BEAK, PI / 2 - .02, 0, 0, 1, .7, 10);
  [-1, 1].forEach(sd => { const n = [sd * .9, .15, .4], ex = sd * .066, ey = .06, ez = .06;
    head.dirSph(ex, ey, ez, n, .04, .044, .02, 0x111116, 12).dirSph(ex + sd * .004, ey, ez + .003, n, .028, .032, .016, 0x5a3420, 10).dirSph(ex + sd * .006, ey, ez + .004, n, .016, .018, .012, 0x050505, 8)
      .dirSph(ex + sd * .009, ey + .012, ez + .01, n, .012, .012, .008, 0xffffff, 6); });
  // patas: muslo (con plumas) y tarso con dedos
  const thigh = GB(); thigh.sph(0, -.06, 0, .14, .24, .16, W0).seg([0, -.12, 0], [0, -.48, -.04], .035, .024, LEG);
  const shin = GB(); shin.seg([0, 0, 0], [0, -.46, 0], .024, .02, LEG); [[0, .17], [-.35, .14], [.35, .14], [PI, .07]].forEach(([a, l]) => { shin.seg([0, -.46, 0], [Math.sin(a) * l, -.48, Math.cos(a) * l], .014, .008, LEG); });
  const w = wingGeos({ arm: .74, hand: .42, chord: .48, thick: .07, cov: [W1, W0], sec: { n: 10, len: .52, w: .14, c0: BK2, c1: BK, shaft: 0x464a56 }, pri: { n: 8, len: .62, w: .12, c0: W0, c1: 0xeeeae2, slot: .7, fan: 1.15, shaft: 0xd8d4c8 }, cov2: { c0: W0, c1: W1 } });
  CRANE = { body: body.build(), head: head.build(), jaw: jaw.build(), thigh: thigh.build(), shin: shin.build(), wing: w }; return CRANE; };
// cuello dinámico (malla que se dobla): pitches por articulación (+ = hacia adelante)
const neckMesh = (m) => { const TH = T(), g = new TH.BufferGeometry(), V = (NJ + 1) * NN, pos = new Float32Array(V * 3), col = new Float32Array(V * 3), idx = [], c = new TH.Color();
  for (let i = 0; i <= NJ; i++) { const t = i / NJ; for (let k = 0; k < NN; k++) { const a = k / NN * PI * 2, sa = Math.sin(a); const back = ss(.25, .6, sa), base = 1 - ss(.08, .2, t), top = ss(.9, 1, t) * ss(.2, .7, sa); const wk = Math.max(back * ss(.15, .3, t), base, top); c.set(BK).lerp(new TH.Color(W0), wk); col.set([c.r, c.g, c.b], (i * NN + k) * 3); } }
  for (let i = 0; i < NJ; i++) for (let k = 0; k < NN; k++) { const a = i * NN + k, b = i * NN + (k + 1) % NN, c2 = a + NN, d = b + NN; idx.push(a, c2, b, b, c2, d); }
  g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const mesh = new TH.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = true;
  const P = [], TT = []; for (let i = 0; i <= NJ; i++) { P.push([0, 0, 0]); TT.push(0); }
  mesh.userData.set = (pit) => { let th = 0, y = 0, z = 0; const L = NLEN / NJ; P[0] = [0, 0]; TT[0] = pit[0];
    for (let i = 0; i < NJ; i++) { th += pit[i]; TT[i] = i ? (TT[i] + th) / 2 : th; y += Math.cos(th) * L; z += Math.sin(th) * L; P[i + 1] = [y, z]; TT[i + 1] = th; }
    const a = g.attributes.position; for (let i = 0; i <= NJ; i++) { const t = i / NJ, r = mix(.095, .052, Math.pow(t, .7)) * (1 + .12 * Math.sin(t * PI)), cth = Math.cos(TT[i]), sth = Math.sin(TT[i]);
      for (let k = 0; k < NN; k++) { const an = k / NN * PI * 2, ca = Math.cos(an), sa = Math.sin(an); a.setXYZ(i * NN + k, ca * r, P[i][0] + sa * r * sth, P[i][1] - sa * r * cth); } }
    a.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return { y: P[NJ][0], z: P[NJ][1], th }; };
  return mesh; };
// reparte 4 valores de control en las articulaciones
const spread = (c, out) => { for (let i = 0; i < NJ; i++) { const u = i / (NJ - 1) * 3, j = Math.min(2, Math.floor(u)), f = u - j; out[i] = mix(c[j], c[j + 1], f) / (NJ / 4); } return out; };

// poses: n = curvas del cuello (4), ny = giro del cuello, hn = cabeceo, ht = giro de cabeza, bk = pico, bp = cuerpo, wo = alas abiertas, wf = aleteo, lift = pata levantada, hop = salto
const POSE = {
  idle: { n: [.75, -.1, -.65, -.2], ny: 0, hn: .05, ht: 0, bk: 0, bp: 0, wo: 0, wf: 0, lift: 0 },
  alert: { n: [.25, -.05, -.2, -.05], ny: 0, hn: 0, ht: 0, bk: 0, bp: -.05, wo: 0, wf: 0, lift: 0 },
  fish: { n: [1.05, .55, .35, .3], ny: 0, hn: -1.3, ht: 0, bk: 0, bp: .62, wo: 0, wf: 0, lift: 0 },
  preen: { n: [.25, .45, .45, .25], ny: 2.0, hn: -1.4, ht: .6, bk: .05, bp: .05, wo: .08, wf: 0, lift: 0 },
  call: { n: [-.05, -.05, -.05, -.1], ny: 0, hn: -.75, ht: 0, bk: .45, bp: -.12, wo: .28, wf: 0, lift: 0 },
  dance: { n: [.4, -.1, -.2, .2], ny: 0, hn: .1, ht: 0, bk: .1, bp: .25, wo: 1, wf: 1, lift: 0 },
  rest: { n: [.35, -.75, -.5, .55], ny: 0, hn: .35, ht: 0, bk: 0, bp: .1, wo: 0, wf: 0, lift: 1 },
  fly: { n: [1.25, .1, .05, .1], ny: 0, hn: -1.35, ht: 0, bk: 0, bp: -.08, wo: 1, wf: 1, lift: 0 } };
const KEYS = ['ny', 'hn', 'ht', 'bk', 'bp', 'wo', 'wf', 'lift'];
const SEQ = [['idle', 3, 6, 3], ['alert', 1.5, 3, 1.4], ['fish', 2.6, 4, 2.4], ['preen', 2.6, 4, 1.6], ['call', 2.4, 3, 1.1], ['dance', 3.2, 4.2, 1.1], ['rest', 4, 7, 1.4]];
const pickState = (prev) => { let tot = 0; SEQ.forEach(s => { if (s[0] !== prev) tot += s[3]; }); let r = Math.random() * tot; for (const s of SEQ) { if (s[0] === prev) continue; r -= s[3]; if (r <= 0) return s; } return SEQ[0]; };

const FOLD = { rz: -.08, ry: 1.5, rx: .15, hz: .05, hy: .35, hx: 0, sc: .3, scz: .35 };
const OPEN = { rz: .5, ry: .05, rx: 0, hz: .1, hy: .1, hx: 0, sc: 1, scz: 1 };
// una grulla completa. mode: 'stand' (en el agua o en el suelo) o 'sky' (vuela en el cielo)
const crane = (st, x, y, z, ry = 0, opt = {}) => { const TH = T(), g = craneGeo(), m = opt.mat || (crane._m = crane._m || MAT([0xfff2dc, .28, 2.6], { roughness: .7 }));
  const root = new TH.Group(), rig = new TH.Group(), bpiv = new TH.Group(), body = new TH.Group(); root.add(rig); rig.add(bpiv); bpiv.add(body); bpiv.position.y = 1.0; body.position.y = -1.0;
  const bm = new TH.Mesh(g.body, m); body.add(bm);
  const neckG = new TH.Group(); neckG.position.set(0, 1.27, .3); body.add(neckG); const neck = neckMesh(m); neckG.add(neck); if (opt.mode === 'sky') neck.castShadow = false;
  const head = new TH.Group(); head.scale.setScalar(1.25); neckG.add(head); const hm = new TH.Mesh(g.head, m); head.add(hm); const jaw = new TH.Mesh(g.jaw, m); jaw.position.set(0, .03, .1); head.add(jaw);
  const legs = [-1, 1].map(sd => { const hip = new TH.Group(); hip.position.set(sd * .1, 1.0, -.02); rig.add(hip); hip.add(new TH.Mesh(g.thigh, m)); const ank = new TH.Group(); ank.position.set(0, -.48, -.04); hip.add(ank); ank.add(new TH.Mesh(g.shin, m)); return { hip, ank }; });
  const sL = new TH.Group(), hL = new TH.Group(), sR = new TH.Group(), hR = new TH.Group(); sL.position.set(.15, 1.28, .14); sR.position.set(-.15, 1.28, .14); hL.position.set(.78, 0, -.1); hR.position.set(-.78, 0, -.1);
  sL.add(new TH.Mesh(g.wing.aL, m)); hL.add(new TH.Mesh(g.wing.hL, m)); sR.add(new TH.Mesh(g.wing.aR, m)); hR.add(new TH.Mesh(g.wing.hR, m)); sL.add(hL); sR.add(hR); body.add(sL, sR);
  root.traverse(o => { if (o.isMesh) { o.castShadow = opt.mode !== 'sky'; o.frustumCulled = false; } }); root.scale.setScalar(opt.s || 1);
  root.position.set(x, y, z); root.rotation.y = ry; st.s.add(root);
  const cur = Object.assign({}, POSE.idle, { n: POSE.idle.n.slice() }), pit = new Array(NJ).fill(0), wp = {}, wf = {};
  let state = opt.mode === 'sky' ? ['fly', 1e9] : pickState(''), until = 0, f = rnd(0, 6.28), lt = null, base = y, fly = opt.mode === 'sky' ? 1 : 0, faceY = ry, prev = new TH.Vector3().copy(root.position); const ph = rnd(0, 6.28);
  const api = { root, set: (s) => { state = SEQ.find(q => q[0] === s) || [s, 3, 3, 1]; until = 1e9; } };
  st.upd.push((t, dt0) => { const dt = Math.min(.1, dt0 != null ? dt0 : (lt == null ? .016 : t - lt)); lt = t; if (!(dt >= 0)) return;
    // ¿la levantaron (un jugador pasó cerca)? → vuela
    if (opt.mode !== 'sky') { const lift = root.position.y - base; fly += ((lift > .06 ? 1 : 0) - fly) * Math.min(1, dt * 5);
      const mv = new TH.Vector3().subVectors(root.position, prev); if (lift > .06 && Math.hypot(mv.x, mv.z) > 1e-4) faceY = Math.atan2(mv.x, mv.z); else if (fly < .05) { let d = ry - faceY; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; faceY += d * Math.min(1, dt * .6); }
      let d = faceY - root.rotation.y; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; root.rotation.y += d * Math.min(1, dt * 4); prev.copy(root.position);
      if (t > until && fly < .1) { if (!until) until = t + rnd(.5, 3); else { state = pickState(state[0]); until = t + rnd(state[1], state[2]); } } }
    const P = fly > .5 ? POSE.fly : (POSE[state[0]] || POSE.idle), k = Math.min(1, dt * (state[0] === 'fish' ? 3.2 : 2.4));
    KEYS.forEach(q => { cur[q] += (P[q] - cur[q]) * k; }); for (let i = 0; i < 4; i++) cur.n[i] += (P.n[i] - cur.n[i]) * k;
    const e = until - t, s = state[0];
    // detalles de cada acción
    let n = cur.n.slice(), hn = cur.hn, ht = cur.ht, bk = cur.bk, hop = 0, bp = cur.bp, ny = cur.ny;
    if (fly < .5) {
      if (s === 'idle' || s === 'alert') { ht += Math.sin(t * .7 + ph) * .5 * (Math.sin(t * .23 + ph) > 0 ? 1 : .2); n[3] += Math.sin(t * 1.3 + ph) * .04; ny += Math.sin(t * .31 + ph) * .25; }
      if (s === 'fish') { const j = (t * .9 + ph) % 1; const jab = j > .78 ? Math.sin((j - .78) / .22 * PI) : 0; n[2] += jab * .35; n[3] += jab * .3; bk = jab > .5 ? .15 : 0; ht += Math.sin(t * 2 + ph) * .1 * (1 - jab); }
      if (s === 'preen') { hn += Math.sin(t * 9) * .08; ht += Math.sin(t * 4.3) * .15; }
      if (s === 'call') { bk = cur.bk * (.6 + .4 * Math.abs(Math.sin(t * 7))); n[0] += Math.sin(t * 7) * .03; }
      if (s === 'dance') { const c = (t * 1.1 + ph) % 1; hop = Math.max(0, Math.sin(c * PI * 2)) * .32; bp += Math.sin(c * PI * 2 + 1) * .3; hn += Math.sin(c * PI * 2) * .25; }
      if (s === 'rest') { n[3] += Math.sin(t * .8) * .03; }
    }
    spread(n, pit); const tip = neck.userData.set(pit); neckG.rotation.y = ny; head.position.set(0, tip.y, tip.z); head.rotation.set(tip.th + hn, ht, 0, 'XYZ'); jaw.rotation.x = bk * .6;
    // cuerpo: respira, se inclina y salta
    const br = Math.sin(t * 1.6 + ph) * .008; bpiv.position.y = 1.0 + br; bpiv.rotation.x = bp; rig.position.y = hop;
    // alas: plegadas ↔ abiertas, más aleteo
    const wo = Math.max(cur.wo, fly), wfa = Math.max(cur.wf, fly); f += dt * 2 * PI * (fly > .5 ? 1.5 : 1.8);
    flapPose(f, wfa * (fly > .5 ? 1 : .55), 0, wf); const blend = (a, b) => mix(a, b, wo);
    wp.rz = blend(FOLD.rz, OPEN.rz) + (wf.rz - .08) * wfa * (fly > .5 ? 1 : .6); wp.ry = blend(FOLD.ry, OPEN.ry) + wf.ry * wfa; wp.rx = blend(FOLD.rx, OPEN.rx) + wf.rx * wfa; wp.hz = blend(FOLD.hz, OPEN.hz) + (wf.hz + .05) * wfa; wp.hy = blend(FOLD.hy, OPEN.hy) + wf.hy * wfa * .6; wp.hx = wf.hx * wfa; wp.sc = blend(FOLD.sc, OPEN.sc); wp.scz = blend(FOLD.scz, OPEN.scz);
    setWing(sL, hL, 1, wp); setWing(sR, hR, -1, wp);
    // patas: de pie, una recogida al descansar, estiradas hacia atrás al volar
    const lf = cur.lift; legs.forEach((L, i) => { const up = i === 1 ? lf : 0; L.hip.rotation.x = mix(mix(0, -.55, up), 1.35, fly) + (s === 'dance' && fly < .5 ? -hop * .6 : 0); L.ank.rotation.x = mix(mix(0, 2.3, up), .15, fly) + (s === 'dance' && fly < .5 ? hop * 1.2 : 0); });
    if (fly > .5 && opt.mode !== 'sky') rig.position.y += Math.sin(f) * -.06;
    if (opt.mode === 'sky') { const a = opt.ph + t * opt.sp, r = opt.R * (.9 + .1 * Math.sin(t * .1 + ph)); const px = opt.cx + Math.cos(a) * r, pz = opt.cz + Math.sin(a) * r * .8, py = opt.y + Math.sin(t * .17 + ph) * 1.2;
      const nx = opt.cx + Math.cos(a + .02 * Math.sign(opt.sp)) * r, nz = opt.cz + Math.sin(a + .02 * Math.sign(opt.sp)) * r * .8; root.position.set(px, py, pz); root.rotation.set(0, Math.atan2(nx - px, nz - pz), -Math.sign(opt.sp) * .25, 'YXZ'); }
  });
  return api; };

// ---------- una visita al borde de la casilla por ronda ----------
// Plumaje inspirado en aves de Japón. Cabeza, ala, vientre, mejilla,
// pico, longitud de cola, longitud de pico, frecuencia de aleteo y escala.
const vecinos = {
  sensoji:   ['Gorrión molinero', 0xb95b28,0x6d392c,0xffeac9,0xfff4db,0x453244,.34,.105,6,.89],
  chureito:  ['Ojiblanco japonés', 0xabcd39,0x76932e,0xfff8cf,0xfcd745,0x463241,.35,.105,6.5,.82],
  katsuoji:  ['Petirrojo japonés', 0xf07021,0x874139,0xffba58,0xffac45,0x57303a,.29,.104,6,.90],
  kinkakuji: ['Martín pescador', 0x1694b7,0x184a85,0xff9535,0xfff4d4,0x42344b,.21,.25,5,.95],
  ginkakuji: ['Lavandera japonesa', 0x363555,0x575f8b,0xf4f6ff,0xffffec,0x362641,.55,.123,5.4,.88],
  yasaka:    ['Papamoscas narciso', 0x3c3050,0x372641,0xffc738,0xff8f30,0x48344b,.38,.11,6.3,.87],
  nara:      ['Carbonero variado', 0x524356,0x597091,0xe67535,0xfff4cf,0x4a3843,.41,.09,5.6,.94],
  shibuya:   ['Paloma urbana', 0x65649f,0x665fa7,0xd8c5f1,0x47c5c6,0xffaa72,.38,.122,4,1.08],
  kasuga:    ['Autillo japonés', 0x996153,0x5c3c51,0xffd399,0xffedc3,0xffb842,.26,.085,3.7,1.04],
  zojoji:    ['Mito de Hokkaidō', 0xfff9ef,0x403b50,0xfff7e7,0xffd5bf,0x29283f,.54,.066,6.7,.85]
};
// El encuentro solo ocupa el lado libre de la casilla. Cada ave provoca
// una pequeña escena en ese mismo lado, sin alterar el turno ni el azar.
const hallazgos = {
  sensoji:   ['arroz',   0xffc460,0xfffae7],
  chureito:  ['sakura',  0xff78a0,0xfff6ee],
  katsuoji:  ['arce',    0xd63023,0xffbe47],
  kinkakuji: ['gota',    0x51cfe8,0xf5ffff],
  ginkakuji: ['plata',   0x8fb8ee,0xfffffd],
  yasaka:    ['ascua',   0xff7431,0xffeb83],
  nara:      ['hoja',    0x52a337,0xf8ee63],
  shibuya:   ['papel',   0xec47ad,0x83fffb],
  kasuga:    ['luciérnaga',0x9ff143,0xffffa3],
  zojoji:    ['nieve',   0xaccdff,0xffffff]
};
const remolino = (st,id) => {
  const TH=T(), [tipo,base,borde]=hallazgos[id];
  const semilla=tipo==='arroz', agua=tipo==='gota', luz=tipo==='luciérnaga';
  const hoja=tipo==='hoja'||tipo==='arce', cae=hoja||tipo==='sakura'||tipo==='nieve';
  // Siluetas plegadas y bicolores. Un único dibujo instanciado por visita.
  const dibujo={
    arroz:[[-.38,0],[-.25,.78],[0,1],[.38,.22],[.2,-.7],[0,-1]],
    sakura:[[-.52,-.22],[-.72,.59],[-.3,1],[0,.66],[.3,1],[.72,.59],[.52,-.22],[0,-1]],
    arce:[[-.35,-.65],[-.94,-.32],[-.48,-.17],[-.86,.63],[-.28,.35],[0,1.14],[.28,.35],[.86,.63],[.48,-.17],[.94,-.32],[.35,-.65],[0,-.52]],
    gota:[[-.5,-.35],[-.37,.19],[0,1],[.4,.15],[.55,-.4],[.32,-.86],[0,-1],[-.31,-.85]],
    plata:[[-.67,0],[-.12,.15],[0,1],[.12,.15],[.67,0],[.12,-.15],[0,-1],[-.12,-.15]],
    ascua:[[-.46,-.28],[-.31,.2],[.24,1],[.48,-.5],[.12,-1]],
    hoja:[[-.48,-.34],[-.49,.18],[0,1],[.46,.21],[.42,-.33],[0,-1]],
    papel:[[-.43,-1],[-.43,1],[.43,1],[.43,-1]],
    luciérnaga:[[-1,0],[-.63,.65],[0,1],[.62,.65],[1,0],[.61,-.65],[0,-1],[-.62,-.65]],
    nieve:Array.from({length:12},(_,i)=>{const a=i*PI/6,r=i%2 ? .34 : 1;return [r*Math.cos(a),r*Math.sin(a)];})
  }[tipo];
  const P=[0,0,.26], C=hexRGB(borde), I=[];
  dibujo.forEach(([x,y],i)=>{
    P.push(x,y,0);
    C.push(...hexRGB(x>0||y>.6?borde:base));
    I.push(0,i+1,1+(i+1)%dibujo.length);
  });
  const g=new TH.BufferGeometry(), p=new TH.Object3D();
  g.setAttribute('position',new TH.Float32BufferAttribute(P,3));
  g.setAttribute('color',new TH.Float32BufferAttribute(C,3)); g.setIndex(I);
  const m=new TH.InstancedMesh(g,new TH.MeshBasicMaterial({side:TH.DoubleSide,vertexColors:true}),7);
  m.name='fz-visita-'+tipo; m.visible=false; m.frustumCulled=false; st.s.add(m);
  const fin=()=>{m.visible=false;};
  const mover=(t,centro,lado,radial)=>{
    if(t<.68||t>2.76){fin();return;}
    m.visible=true;
    for(let i=0;i<m.count;i++){
      const a=i*2.4, u=cl((t-.68-.081*i)/(agua ? .91 : 1.55),0,1), arco=4*u*(1-u);
      const rot=a+u*(hoja?3.5:1.7), giro=Math.sin(rot);
      const r=semilla ? .27 : .34+.13*Math.cos(a);
      const x=agua?(.26+.42*u)*(i%2?1:-1):r*giro;
      const y=cae ? .96*(1-u) : semilla ? .17*arco : agua ? (.48+i*.043)*arco :
        luz ? .42+.28*Math.sin(rot*2) : .89*u;
      p.position.copy(centro).addScaledVector(lado,.91+x)
        .addScaledVector(radial,Math.cos(rot)*.18-.09);
      p.position.y+=y+.05;
      p.rotation.set(agua||luz?0:u*4+a,Math.atan2(radial.x,radial.z),agua?x*(1-2*u):rot,'YXZ');
      p.scale.setScalar((semilla||luz ? .027 : .048+.008*Math.cos(a))*ss(0,.14,u)*(1-ss(.67,1,u)));
      p.updateMatrix(); m.setMatrixAt(i,p.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  };
  return {mover,fin};
};
const vecino = (id, perfil) => {
  const TH = T(), [nombre, corona, ala, pecho, cara, pico, cola, largo, hz, tam] = perfil;
  const buho = id === 'kasuga', nieve = id === 'zojoji';
  const pluma = MAT([0xffe5b1, .15], { roughness: .82 });
  const root = new TH.Group();
  root.name = nombre; root.scale.setScalar(tam);
  const pieza = (b,x,y,z) => {
    const m = new TH.Mesh(b.build(), pluma);
    m.position.set(x,y,z); root.add(m); return m;
  };
  const cuerpo = GB(), timon = GB();
  cuerpo.sph(0,.212,0,.417,.407,.476,ala);
  cuerpo.sph(0,.19,.065,.391,.357,.405,pecho);
  for (const d of [-1,1]) {
    cuerpo.sph(.07*d,.022,.082,.098,.042,.143,0xdd823d,0,0,0,8);
    cuerpo.seg([.07*d,.016,.051],[.07*d,.092,.044],.014,.021,0x773e36,false);
    timon.feather(0,0,0,.28,.16*d,0,cola,.108,ala,corona,{shaft:cara});
  }
  pieza(cuerpo,0,0,0);
  const colaAve=pieza(timon,0,.188,-.115);
  const rostro = GB(), ojos = GB();
  rostro.sph(0,0,0,.455,.41,.426,corona);
  rostro.cone(0,-.017,.182,.05,largo,pico,PI*.5,0,0,1,.65);
  const mandibula=GB();
  // Ambas puntas coinciden en silencio, también en el pico largo del martín.
  mandibula.cone(0,0,0,.045,Math.hypot(largo,.03),pico,Math.atan2(largo,.03),0,0,1,.45);
  // Las plumas se orientan hacia atrás para no tapar el ojo al girar.
  if(!buho) for(const d of [-1,0,1]){
    rostro.feather(.049*d,.195,.022,.61,-.31*d,.2*d,.17-.038*Math.abs(d),.075,
      corona, id==='kinkakuji'?0x43f5fc:corona,{shaft:cara,bend:.28});
  }
  for (const d of [-1,1]) {
    const ox = .108*d, oy = .01, oz = .185;
    rostro.sph(.138*d,-.063,.129,.142,.102,.088,cara,0,.37*d);
    if (buho || id === 'chureito') rostro.sph(ox,oy,oz,.123,.133,.038,buho ? 0xffcd5c : 0xffffff,0,.44*d);
    if (buho) rostro.cone(.145*d,.112,-.023,.066,.14,ala,-.3,0,-.38*d);
    if (id === 'yasaka' || id === 'ginkakuji' || id === 'kinkakuji')
      rostro.sph(.128*d,.082,.139,.146,.037,.05,id === 'yasaka' ? pecho : cara,0,.63*d,.12*d);
    if (id === 'sensoji') rostro.sph(.176*d,-.066,.145,.059,.048,.045,0x3a2937);
    ojos.sph(ox,oy,.199,.085,.098,.058,0x231933,0,.47*d,0,12);
    ojos.sph(ox+.011*d,-.006,.218,.048,.045,.02,buho?0x9c5312:0x59446f,0,.47*d,0,8);
    ojos.sph(ox+.012*d,.016,.222,.047,.051,.021,0x1b112c,0,.47*d,0,8);
    ojos.sph(ox+.012*d-.006,.034,.232,.027,.028,.022,0xffffff,0,0,0,8);
  }
  const cabeza = pieza(rostro,0,.412,.102);
  const boca=pieza(mandibula,0,-.047,.182); cabeza.add(boca);
  boca.name='fz-pico-inferior';
  const mirada = pieza(ojos,0,0,0); cabeza.add(mirada);
  const alas = [-1,1].map(d => {
    const b = GB();
    b.sph(.093*d,0,0,.271,.097,.26,ala,0,0,0,10);
    for (let j=0;j<5;j++) {
      b.feather(.08*d,0,.067-j*.038,-.08,-d*(1.47-j*.197),0,
        .39-j*.026,.119,ala,j===2 ? (nieve ? 0xeaaa91 : cara) : corona,{ bend:.08 });
    }
    return pieza(b,.14*d,.254,.006);
  });
  return {root, posar(t,vuelo,giro,saludo) {
    const paso = Math.sin(2*PI*hz*t);
    // Los gestos se funden con el vuelo por ambos extremos. La cola
    // gira desde la rabadilla, las alas desde el hombro y el pico se abre.
    const gesto = ss(.83,1.15,t)*(1-ss(1.86,2.18,t));
    const pulso = gesto*(.5+.5*Math.sin(15*t)), trino=gesto*(.5+.5*Math.sin(31*t));
    let inclina=0, ladea=0, mira=0, abanico=0, canto=0, salto=0, vaiven=0;
    switch(id){
      case 'sensoji': inclina=1.05*pulso; canto=.26*pulso; break;
      case 'chureito': mira=.51*gesto*Math.cos(5*t); salto=.13*pulso; break;
      case 'katsuoji': inclina=-.23*pulso; canto=.59*trino; abanico=.3*pulso; break;
      case 'kinkakuji': ladea=.29*gesto*Math.sin(22*t); abanico=.66*pulso; vaiven=.25*trino;break;
      case 'ginkakuji': vaiven=.73*pulso-.27*gesto; inclina=.36*(gesto-pulso); break;
      case 'yasaka': abanico=.76*gesto; inclina=-.16*trino; canto=.46*trino;break;
      case 'nara': ladea=.56*gesto; inclina=.36*pulso; mira=.31*gesto;break;
      case 'shibuya': inclina=.46*pulso; vaiven=-.24*pulso; salto=.056*pulso;break;
      case 'kasuga': mira=gesto*(.8+.65*Math.sin(5*t)); ladea=-.37*gesto; canto=.35*pulso;break;
      case 'zojoji': salto=.21*gesto*(1-pulso); vaiven=.57*pulso; abanico=.53*trino;break;
    }
    root.position.y+=salto;
    cabeza.rotation.set(.09*Math.sin(t*7)+saludo+inclina,giro+mira,.145*Math.sin(4*t)+ladea);
    colaAve.rotation.x=.14*Math.sin(t*5)+vaiven;
    boca.rotation.x=canto;
    const cerrar = Math.abs((t*1.05)%1-.11);
    mirada.scale.y = .085+.915*ss(.004,buho ? .108 : .062,cerrar);
    for(let j=0;j<2;j++){
      const lado = j ? 1 : -1;
      alas[j].rotation.set(.18, lado*(1-vuelo)*(1.01-.7*abanico), lado*mix(-.41+abanico,.94*paso,vuelo),'YXZ');
    }
  }};
};

// Sin temporizadores ni referencias globales. En una casilla compartida se
// aplaza la visita para no atravesar a otro jugador. Las demás piezas de
// tablero y los controles siguen funcionando durante todo el recorrido.
const visita = (st, S, id) => {
  const perfil = vecinos[id], s = st.s;
  if (!perfil || off() || localStorage.kFzVisita === '0' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
  const rasante=localStorage.kFzRasante!=='0';
  const ave = vecino(id, perfil), TH = T(), o = ave.root, evento=remolino(st,id);
  s.add(o); o.visible = false;
  const centro = new TH.Vector3(), radial = new TH.Vector3(), lado = new TH.Vector3();
  let ronda, t = 0, indice, casilla;
  const retirar = () => {
    o.visible = false; evento.fin();
    if (S.aveTablero === o) S.aveTablero = null;
  };
  st.upd.push((_,dt) => {
    if (!dt) return;
    if (s !== st.s || G.FZ_CURM || st.free || st.render2 || S.consultaMapa) { retirar(); return; }
    const p = S.pl[S.cur], suelo = p && S.tiles?.[p.pos]?.g;
    if (!o.visible) {
      if (S.who !== S.cur || S.round === ronda || S.test || !p?.obj || p.out || !suelo ||
          !suelo.visible || suelo.scale.x < .99 || st.camAt.distanceToSquared(p.obj.position)>1.1) return;
      // Dejar libres los peajes y las flechas donde se bifurcan los caminos.
      const nodo = S.nodes?.[p.pos];
      if (nodo?.cost || nodo?.k === 'jct' || nodo?.nx?.length > 1 ||
          S.pl.some(q => q !== p && !q.out && q.pos === p.pos)) return;
      centro.copy(p.obj.position);
      if (Math.hypot(centro.x-suelo.position.x,centro.z-suelo.position.z) > .25) return;
      radial.subVectors(st.cam.position,centro); radial.y = 0;
      if (radial.lengthSq() < .1) return;
      radial.normalize();
      lado.set(radial.z,0,-radial.x).multiplyScalar(S.round%2 ? 1 : -1);
      if(rasante)o.userData.posadero=centro.y;
      ronda = S.round; indice = S.cur; casilla = p.pos; t = 0; o.visible = true; S.aveTablero = o;
    }
    // Si el jugador sale antes, acortar solo la pausa. Conservar la
    // trayectoria y el batido de las alas aunque el dado sea inmediato.
    const salio = !p?.obj || S.cur !== indice || p.pos !== casilla ||
      p.obj.position.distanceToSquared(centro) > .04;
    const antes=t;
    t += Math.min(.05,dt) * (salio && t > .92 && t < 2.05 ? 1.8 : 1);
    if (t > 3.35) { retirar(); return; }
    const entra = 1-ss(0,.82,t), sale = ss(2.2,3.35,t), viaje = entra + sale;
    const vuelo = 1-ss(.64,.92,t) + ss(2.11,2.47,t);
    const mirar = ss(.88,1.22,t) - ss(1.85,2.17,t);
    o.position.copy(centro).addScaledVector(lado,.82 + 4.35*viaje)
      .addScaledVector(radial,.03 - 1.7*viaje);
    o.position.y += viaje*(2.45 + 1.6*viaje) + .052*Math.sin(t*perfil[7]*PI*2)*viaje;
    o.rotation.y = Math.atan2(radial.x,radial.z) + (ronda%2 ? 1 : -1) *
      (-.6-.65*entra + 2.33*ss(1.91,2.54,t));
    o.rotation.x = .23*entra - .23*sale;
    if (salio && S.aveTablero === o) S.aveTablero = null;
    const saludo = -.32*mirar + .24*(ss(1.68,1.86,t)-ss(1.86,2.12,t));
    // Frenar antes del contacto. La cabeza sigue la altura del compañero,
    // incluida la diferencia entre un personaje terrestre y uno volador.
    let asentir=saludo, giro=mirar*(ronda%2 ? -.60 : .60);
    if(rasante){
      const freno=ss(.42,.78,t)-ss(.78,1.02,t);
      const apoyo=ss(.73,.88,t)-ss(.88,1.16,t);
      const arranque=ss(1.93,2.13,t)-ss(2.13,2.37,t);
      const mira=ss(1.02,1.37,t)-ss(1.76,2.12,t);
      const alto=p?.obj?.userData?.h||1.3;
      o.rotation.x+=-.27*freno+.13*apoyo+.135*arranque;
      o.rotation.z=.21*(entra-sale)*(ronda%2?1:-1);
      o.position.y+=.051*freno;
      asentir+=.19*apoyo-.14*arranque-mira*cl(.2*(alto-1),0,.2);
      giro+=mira*(ronda%2?-.23:.23);
    }
    ave.posar(t,vuelo,giro,asentir);
    evento.mover(t,centro,lado,radial);
    if(antes<.82 && t>=.82 && !salio) G.FZ_OIDO?.fauna?.(st,o.position);
  });
};

// ---------- reemplazos en G.FZ_FX ----------
const install = () => { const FX = G.FZ_FX; if (!FX || FX._aves || off()) return; FX._aves = 1; const oldBirds = FX.birds, oldHeron = FX.heron;
  FX.birds = (st, n, cx, cz, R, y, col) => { try { return crows(st, n, cx, cz, R, y); } catch (e) { console.warn('aves', e); return oldBirds && oldBirds(st, n, cx, cz, R, y, col); } };
  // garza → grulla de corona roja (de pie en el agua)
  FX.heron = (st, x, y, z, ry = 0) => { try { return crane(st, x, y, z, ry).root; } catch (e) { console.warn('aves', e); return oldHeron && oldHeron(st, x, y, z, ry); } };
  // grullas que vuelan alto en círculos lentos
  FX.cranesSky = (st, n, cx, cz, R, y) => { const sp = rnd(.05, .07) * (Math.random() < .5 ? 1 : -1), ph = rnd(0, 6.28); for (let k = 0; k < n; k++) crane(st, 0, 0, 0, 0, { mode: 'sky', cx, cz, R: R + k * 1.2, y: y + k * .7, sp, ph: ph - k * .09 * Math.sign(sp) * 3, s: .85 }); };
  FX.crane = crane; FX.crows = crows; };
install(); G.FZ_AVES = { crane, crows, POSE, install, visita };
})();
