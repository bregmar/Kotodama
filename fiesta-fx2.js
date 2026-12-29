// Kotodama: más piezas de detalle para los tableros de la Fiesta (G.FZ_FX2), compartidas por todos los tableros.
// Constructor que junta piezas en UNA malla con colores por vértice (pocas llamadas de dibujo en iPad),
// techos japoneses curvos con tejas, salones, pagodas y puertas; árboles con viento (cerezo, arce, pino negro, cedro);
// agua con niebla lejana y la vida común del tablero (pasto, flores, mariposas, pájaros, libélulas, garzas y gente).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const FX2 = G.FZ_FX2 = {};

// ---------- constructor de mallas juntadas ----------
const GEO = {};
const geo = (k) => {
  if (GEO[k]) return GEO[k];
  const g = ({
  box: () => new (T().BoxGeometry)(1, 1, 1), cyl: () => new (T().CylinderGeometry)(.5, .5, 1, 8), cyl12: () => new (T().CylinderGeometry)(.5, .5, 1, 12), cyl6: () => new (T().CylinderGeometry)(.5, .5, 1, 6),
  tcyl: () => new (T().CylinderGeometry)(.36, .5, 1, 7), ico: () => new (T().IcosahedronGeometry)(.5, 0), ico1: () => new (T().IcosahedronGeometry)(.5, 2), cone: () => new (T().ConeGeometry)(.5, 1, 10), cone4: () => new (T().ConeGeometry)(.5, 1, 4),
  sph: () => new (T().SphereGeometry)(.5, 10, 8), hemi: () => new (T().SphereGeometry)(.5, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), tor: () => new (T().TorusGeometry)(.5, .12, 6, 14) })[k]();
  return GEO[k] = g.index ? g.toNonIndexed() : g;
};
FX2.B = () => { const parts = [], TH = T(), o = new TH.Object3D();
  const B = { add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); parts.push([typeof k === 'string' ? geo(k) : k, o.matrix.clone(), col]); return B; },
    // geometría propia (no indexada); col = null usa su atributo de color
    addG(g, x = 0, y = 0, z = 0, ry = 0, col = null, s = 1) { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); o.updateMatrix(); parts.push([g.index ? g.toNonIndexed() : g, o.matrix.clone(), col]); return B; },
    // segmento entre dos puntos (ramas, cuerdas, vigas)
    seg(a, b, r0, r1, col, k = 'tcyl') { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), new TH.Vector3(dx / L, dy / L, dz / L)); o.scale.set(r0 * 2, L, r0 * 2); o.updateMatrix(); parts.push([geo(k), o.matrix.clone(), col]); o.quaternion.identity(); return B; },
    geometry(opt = {}) { let n = 0; parts.forEach(p => n += p[0].attributes.position.count); const pos = new Float32Array(n * 3), cl = new Float32Array(n * 3), v = new TH.Vector3(), c = new TH.Color(); let j = 0;
      parts.forEach(([g, m, col]) => { const a = g.attributes.position, ca = g.attributes.color, fronda = g.attributes.fronda; if (col != null) c.set(col);
        for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; if (col == null && ca) c.setRGB(ca.getX(i), ca.getY(i), ca.getZ(i));
          // Mantener 20 muestras de ruido por faldón de cedro.
          if (opt.noise && i % 3 === 0 && (!g.userData.cedro || i < 60)) B._nk = 1 + (Math.random() - .5) * opt.noise;
          const k = (opt.noise ? B._nk : 1) * (fronda ? fronda.getX(i) : 1);
          cl[j * 3] = c.r * k; cl[j * 3 + 1] = c.g * k; cl[j * 3 + 2] = c.b * k; j++; } });
      if (opt.ao) { let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, pos[i * 3 + 1]); y1 = Math.max(y1, pos[i * 3 + 1]); } for (let i = 0; i < n; i++) { const k = (opt.ao0 || .55) + .6 * Math.pow((pos[i * 3 + 1] - y0) / ((y1 - y0) || 1), .8); cl[i * 3] *= k; cl[i * 3 + 1] *= k; cl[i * 3 + 2] *= k; } }
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); bg.computeVertexNormals();
      if (FX2.bosque && parts.some(([g])=>g.attributes.brote)) alisarFronda(bg,parts);
      bg.computeBoundingSphere(); return bg; },
    mesh(opt = {}) { const me = new TH.Mesh(B.geometry(opt), opt.mat || new TH.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .75, flatShading: true }, opt.m || {}))); me.castShadow = opt.cast !== false; me.receiveShadow = true; return me; },
    get n() { return parts.length; } }; return B; };
const shade = (hex, k) => { const c = new (T().Color)(hex); c.offsetHSL(0, 0, k); return c.getHex(); };
FX2.shade = shade;

// ---------- techo japonés: faldones cóncavos, puntas levantadas, tejas en franjas y alero de madera por debajo ----------
// w×d = base con alero; h = alto; o.t1 < 1 corta el techo (faldón de pagoda o mokoshi); o.lift = cuánto suben las puntas
let ceramica = true;
try { ceramica = localStorage.kFzCeramica !== '0'; } catch (_) {}
FX2.roofGeo = (w, d, h, o = {}) => { const TH = T(), col = new TH.Color(o.col || 0x3b4450), col2 = new TH.Color(shade(o.col || 0x3b4450, -.07)), sof = new TH.Color(o.soffit || 0x6b4a2e), trim = new TH.Color(o.trim || shade(o.col || 0x3b4450, .1));
  const rw = Math.max(0, w - d) * (o.ridge == null ? 1 : o.ridge), t1 = o.t1 || 1, lift = o.lift == null ? .28 : o.lift, nT = 7, step = o.tile || .22, hw = w / 2, hd = d / 2;
  // contorno: 4 lados con puntos uniformes
  const per = []; const side = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / step)); for (let k = 0; k < n; k++) per.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); };
  side(-hw, hd, hw, hd); side(hw, hd, hw, -hd); side(hw, -hd, -hw, -hd); side(-hw, -hd, -hw, hd); per.push(per[0]);
  const cornerK = (x, z) => { const dx = hw - Math.abs(x), dz = hd - Math.abs(z), dd = Math.hypot(dx, dz) / (Math.min(w, d) * .45); return Math.pow(Math.max(0, 1 - dd), 2); };
  const ridgeOf = (x, z) => Math.abs(z) >= hd - 1e-4 && Math.abs(x) < hw - 1e-4 ? [x / hw * rw / 2, 0] : [Math.sign(x || 1) * rw / 2, 0];
  const P = (x, z, t) => { const [qx, qz] = ridgeOf(x, z); const tt = t * t1, k = cornerK(x, z); return [x + (qx - x) * tt, h * Math.pow(tt, o.pw || 1.55) + lift * k * Math.pow(1 - tt, 2.2), z + (qz - z) * tt]; };
  const pos = [], cl = [], push = (p, c) => { pos.push(p[0], p[1], p[2]); cl.push(c.r, c.g, c.b); };
  const tc = new TH.Color(), brillo = new TH.Color(), sombra = new TH.Color();
  // Alternar los canales y lomos de las tejas sin romper los vértices
  // comunes. Nunca desplazar las esquinas, las juntas ni la cumbrera.
  const curva = (p,i,t) => {
    if (!ceramica || i%2 || !t || t===1) return;
    const [x,z]=per[i];
    p[1] += Math.min(.049, step*.19, h*.075) * (1-t*t*t) * (1-cornerK(x,z));
  };
  for (let i = 0; i < per.length - 1; i++) { const a = per[i], b = per[i + 1]; for (let j = 0; j < nT; j++) { const t0 = j / nT, t1_ = (j + 1) / nT;
      const p00 = P(a[0], a[1], t0), p10 = P(b[0], b[1], t0), p01 = P(a[0], a[1], t1_), p11 = P(b[0], b[1], t1_);
      tc.copy(i % 2 ? col : col2); if (j === 0) tc.copy(trim); // franjas de tejas y borde
      curva(p00,i,t0); curva(p10,i+1,t0); curva(p01,i,t1_); curva(p11,i+1,t1_);
      // Luz atrapada en el labio y sombra de la hilera de arriba.
      // Trabajar en RGB lineal conserva el tinte de cada edificio.
      brillo.copy(tc); sombra.copy(tc);
      if(ceramica) {
        brillo.multiplyScalar(j ? 1.19 : 1.32);
        sombra.multiplyScalar(j ? .66 : .78);
      }
      push(p00, brillo); push(p10, brillo); push(p11, sombra);
      push(p00, brillo); push(p11, sombra); push(p01, sombra);
      // por debajo: alero de madera (solo la primera franja, un poco más abajo)
      if (j < 2) { const dn = (p) => [p[0], p[1] - .07, p[2]]; push(dn(p00), sof); push(dn(p11), sof); push(dn(p10), sof); push(dn(p00), sof); push(dn(p01), sof); push(dn(p11), sof); } } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); return g; };
// techo con cumbrera, onigawara y adornos dorados en las puntas
FX2.roof = (B, x, y, z, w, d, h, o = {}) => { B.addG(FX2.roofGeo(w, d, h, o), x, y, z, o.ry || 0); if ((o.t1 || 1) < 1) return;
  const rw = Math.max(0, w - d) * (o.ridge == null ? 1 : o.ridge), rc = shade(o.col || 0x3b4450, -.1);
  if (rw > .1) { B.add('box', x, y + h + .06, z, rw + .3, .22, .26, rc); if (o.oni !== false) [-1, 1].forEach(sd => { B.add('box', x + sd * (rw / 2 + .15), y + h + .14, z, .2, .42, .34, rc); if (o.shachi) B.add('cone', x + sd * (rw / 2 + .12), y + h + .5, z, .16, .4, .16, 0xe8b72e, 0, 0, sd * .4); }); }
  else { B.add('cyl', x, y + h + .05, z, .3, .2, .3, rc); } };

// ---------- edificios ----------
// columnas en el contorno, vigas rojas, paredes blancas y puertas de celosía al frente (+z)
FX2.body = (B, w, d, hgt, y, o = {}) => { const post = o.post || 0xc8202a, wall = o.wall || 0xf4ede0, beam = o.beam || post, dark = o.dark || 0x2a1d16;
  B.add('box', 0, y + hgt / 2, 0, w - .3, hgt, d - .3, wall);
  const nx = Math.max(2, Math.round(w / (o.bay || 1))), nz = Math.max(2, Math.round(d / (o.bay || 1)));
  for (let k = 0; k <= nx; k++) [-1, 1].forEach(sd => B.add('cyl', -w / 2 + k * w / nx, y + hgt / 2, sd * d / 2, .2, hgt, .2, post));
  for (let k = 1; k < nz; k++) [-1, 1].forEach(sd => B.add('cyl', sd * w / 2, y + hgt / 2, -d / 2 + k * d / nz, .2, hgt, .2, post));
  [y + hgt - .1, y + hgt * .38].forEach(yy => { B.add('box', 0, yy, d / 2, w + .12, .12, .12, beam); B.add('box', 0, yy, -d / 2, w + .12, .12, .12, beam); B.add('box', w / 2, yy, 0, .12, .12, d + .12, beam); B.add('box', -w / 2, yy, 0, .12, .12, d + .12, beam); });
  // ménsulas (tokyō) bajo el alero
  for (let k = 0; k <= nx * 2; k++) [-1, 1].forEach(sd => B.add('box', -w / 2 + k * w / (nx * 2), y + hgt + .1, sd * (d / 2 + .08), .14, .14, .3, o.bracket || 0x2f8a6a));
  for (let k = 0; k <= nz * 2; k++) [-1, 1].forEach(sd => B.add('box', sd * (w / 2 + .08), y + hgt + .1, -d / 2 + k * d / (nz * 2), .3, .14, .14, o.bracket || 0x2f8a6a));
  // frente: interior oscuro y puertas de celosía
  if (o.front !== false) { const fw = w / nx; for (let k = 0; k < nx; k++) { const cx = -w / 2 + (k + .5) * fw; if (o.open && Math.abs(cx) < fw) { B.add('box', cx, y + hgt * .45, d / 2 - .12, fw - .25, hgt * .9, .05, dark); continue; }
      B.add('box', cx, y + hgt * .42, d / 2 - .1, fw - .3, hgt * .62, .04, o.door || 0xe9dcc0); for (let q = 1; q < 4; q++) B.add('box', cx, y + hgt * (.12 + q * .155), d / 2 - .07, fw - .3, .03, .03, o.lattice || 0x6b3a1e); for (let q = 1; q < 3; q++) B.add('box', cx - (fw - .3) / 2 + q * (fw - .3) / 3, y + hgt * .42, d / 2 - .07, .03, hgt * .62, .03, o.lattice || 0x6b3a1e); } } };
// base de piedra con escalinata al frente
FX2.podium = (B, w, d, h, o = {}) => { const c = o.col || 0xb7b0a2; B.add('box', 0, h / 2 - 1.2, 0, w, h + 2.4, d, c); B.add('box', 0, h + .04, 0, w - .2, .08, d - .2, o.deck || 0x7a5434);
  const n = Math.max(2, Math.round(h / .18)); for (let k = 0; k < n; k++) B.add('box', 0, (k + .5) * h / n, d / 2 + (n - k) * .22 - .1, o.sw || w * .4, h / n, .24, shade(c, k % 2 ? .03 : 0));
  for (let k = 0; k < Math.round(w / .8); k++) B.add('box', -w / 2 + .4 + k * .8, h * .5, d / 2 + .005, .76, h - .06, .01, shade(c, (k % 3) * .02 - .02)); };
// gran salón (Hondō): base, cuerpo, mokoshi y techo principal
FX2.hall = (o = {}) => { const B = FX2.B(), w = o.w || 5.2, d = o.d || 3.8, hgt = o.h || 1.7, ph = o.ph || .6, rc = o.roof || 0x3b4450;
  FX2.podium(B, w + 1.4, d + 1.4, ph, { col: o.stone }); FX2.body(B, w, d, hgt, ph + .08, o);
  let y = ph + .08 + hgt + .12;
  if (o.mokoshi) { FX2.roof(B, 0, y - .05, 0, w + 1.6, d + 1.6, .9, { col: rc, t1: .45, lift: .22 }); FX2.body(B, w * .8, d * .78, .55, y + .25, Object.assign({}, o, { front: false })); y += .85; }
  FX2.roof(B, 0, y, 0, w + 1.9, d + 1.9, o.rh || 2.3, { col: rc, lift: .35, shachi: o.shachi, pw: 1.7 });
  // placa dorada al frente
  B.add('box', 0, y - .35, d / 2 + .3, .9, .4, .06, 0x1d1a16).add('box', 0, y - .35, d / 2 + .34, .75, .28, .02, 0xe8b72e);
  const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); return g; };
// pagoda de n pisos con aleros curvos y sōrin dorado
FX2.pagoda = (n = 5, o = {}) => { const B = FX2.B(), s0 = o.s || 2.4, body = o.body || 0xd7261e, rc = o.roof || 0x34343c, fh = o.fh || .95;
  FX2.podium(B, s0 + 1.1, s0 + 1.1, .4, { col: o.stone, sw: s0 * .5 }); let y = .48;
  for (let i = 0; i < n; i++) { const s = s0 * (1 - i * (o.taper || .075)), h = i ? fh * .82 : fh;
    B.add('box', 0, y + h / 2, 0, s, h, s, o.wall || 0xf2e8d6); for (let k = 0; k <= 3; k++) [-1, 1].forEach(sd => { B.add('box', -s / 2 + k * s / 3, y + h / 2, sd * s / 2, .14, h, .14, body); B.add('box', sd * s / 2, y + h / 2, -s / 2 + k * s / 3, .14, h, .14, body); });
    B.add('box', 0, y + h * .45, s / 2 + .01, s / 3 - .15, h * .7, .03, body); B.add('box', 0, y + h * .45, -s / 2 - .01, s / 3 - .15, h * .7, .03, body); B.add('box', s / 2 + .01, y + h * .45, 0, .03, h * .7, s / 3 - .15, body); B.add('box', -s / 2 - .01, y + h * .45, 0, .03, h * .7, s / 3 - .15, body);
    B.add('box', 0, y + h - .06, 0, s + .1, .12, s + .1, body);
    if (i) { B.add('box', 0, y + .04, 0, s + .5, .08, s + .5, 0x5a3a22); [-1, 1].forEach(sd => { B.add('box', 0, y + .28, sd * (s / 2 + .24), s + .5, .05, .05, body); B.add('box', sd * (s / 2 + .24), y + .28, 0, .05, .05, s + .5, body); }); }
    for (let k = 0; k <= 6; k++) [-1, 1].forEach(sd => { B.add('box', -s / 2 + k * s / 6, y + h + .06, sd * (s / 2 + .1), .12, .12, .32, o.bracket || 0x2f8a6a); B.add('box', sd * (s / 2 + .1), y + h + .06, -s / 2 + k * s / 6, .32, .12, .12, o.bracket || 0x2f8a6a); });
    const R = s + 1.5 - i * .05, last = i === n - 1; FX2.roof(B, 0, y + h + .1, 0, R, R, last ? 1.1 : .95, { col: rc, t1: last ? 1 : .62, lift: .3, tile: .2 }); y += h + (last ? 1.2 : .62); }
  // sōrin: aguja con 9 anillos, flama y campanitas
  B.add('cyl', 0, y + 1.1, 0, .1, 2.6, .1, 0xc9a032); for (let k = 0; k < 9; k++) B.add('cyl12', 0, y + .35 + k * .19, 0, .34 - k * .012, .05, .34 - k * .012, 0xe8b72e); B.add('sph', 0, y + 2.45, 0, .2, .3, .2, 0xf2c94a); B.add('cone', 0, y + 2.75, 0, .14, .35, .14, 0xf2c94a);
  const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); g.userData.h = y + 2.9; return g; };
// puerta de templo (sanmon) con dos pisos de techo
FX2.gate = (o = {}) => { const B = FX2.B(), w = o.w || 4.4, d = o.d || 1.8, h = o.h || 2.4, red = o.post || 0xd42a1e, rc = o.roof || 0x2e3a3a;
  const mid = o.mid || .33; [-1, -mid, mid, 1].forEach(x => [-1, 1].forEach(sd => { B.add('cyl', x * w / 2, h / 2, sd * d / 2, .26, h, .26, red); B.add('box', x * w / 2, .08, sd * d / 2, .42, .16, .42, 0x9a968a); }));
  [h - .15, h * (o.beam || .62)].forEach(yy => [-1, 1].forEach(sd => B.add('box', 0, yy, sd * d / 2, w + .4, .16, .16, red)));
  const sh = o.sideH || h * .85; [-1, 1].forEach(sd => { B.add('box', sd * w * .67, sh * .53, 0, w * .3, sh, d * .8, o.side || 0xe9dfca); B.add('box', sd * w * .67, sh * .53, d * .4 + .01, w * .26, sh * .82, .02, 0x7a2018); if (o.sideH) B.add('box', sd * w * .67, sh + .1, 0, w * .34, .14, d * .9, o.roof || 0x2e3a3a); });
  for (let k = 0; k <= 10; k++) [-1, 1].forEach(sd => B.add('box', -w / 2 + k * w / 10, h + .08, sd * (d / 2 + .1), .14, .14, .3, 0x2f8a6a));
  FX2.roof(B, 0, h + .14, 0, w + 1.6, d + 1.6, 1.25, { col: rc, lift: .3, ridge: .9, shachi: o.shachi });
  const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); return g; };
// casa de pueblo (machiya) con techo de tejas y noren
FX2.house = (o = {}) => { const B = FX2.B(), w = o.w || 2.6, d = o.d || 2, h = o.h || 1.3, rc = o.roof || 0x3b4450, wood = o.wood || 0x6b4a2e;
  B.add('box', 0, .1, 0, w + .1, .2, d + .1, 0x8f897e); B.add('box', 0, .2 + h / 2, 0, w, h, d, o.wall || 0xf3e9d2);
  [-1, 0, 1].forEach(k => [-1, 1].forEach(sd => B.add('box', k * w / 2, .2 + h / 2, sd * d / 2, .12, h, .12, wood)));
  for (let k = 0; k < 7; k++) B.add('box', -w * .3 + k * w * .1, .2 + h * .45, d / 2 + .02, .03, h * .7, .03, wood); B.add('box', -w * .1, .2 + h * .45, d / 2 + .01, w * .7, h * .7, .01, 0x3a2a1e);
  if (o.noren) B.add('box', w * .28, .2 + h * .7, d / 2 + .05, w * .3, h * .35, .02, o.noren);
  FX2.roof(B, 0, .2 + h, 0, w + .7, d + .7, .95, { col: rc, lift: .08, ridge: 1, pw: 1.1, oni: false });
  const g = new (T().Group)(); g.add(B.mesh({ noise: .05 })); return g; };
// puesto de la calle Nakamise: mostrador con dulces y juguetes, noren y techo de tejas
FX2.stall = (col = 0xe0392b) => { const B = FX2.B(), w = 2.1, d = 1.5, wood = 0x6b4a2e; B.add('box', 0, .45, -.1, w, .9, d - .2, 0xf3e9d2).add('box', 0, 1.1, -d / 2 + .1, w, 1.2, .1, 0xe9dcc0);
  [-1, 1].forEach(sd => { B.add('box', sd * (w / 2 - .05), .85, d / 2 - .1, .1, 1.7, .1, wood); B.add('box', sd * (w / 2 - .05), .85, -d / 2 + .1, .1, 1.7, .1, wood); });
  B.add('box', 0, .92, .3, w - .1, .06, .7, wood); for (let k = 0; k < 8; k++) { const x = -w / 2 + .25 + k * (w - .5) / 7; B.add(k % 2 ? 'sph' : 'box', x, 1.02, .3 + (k % 3 - 1) * .15, .18, .14, .18, [0xffd23a, 0xff5c8a, 0xffffff, 0x58b8ff, 0xf39c12][k % 5]); }
  for (let k = 0; k < 5; k++) B.add('box', -w / 2 + .22 + k * (w - .44) / 4, 1.5, d / 2 - .05, (w - .5) / 5, .38, .02, col); B.add('box', 0, 1.72, d / 2 - .05, w, .08, .04, shade(col, -.15));
  B.add('sph', w / 2 - .25, 1.38, d / 2 + .05, .26, .34, .26, 0xd42a1e).add('cyl', w / 2 - .25, 1.58, d / 2 + .05, .14, .05, .14, 0x222222);
  FX2.roof(B, 0, 1.78, 0, w + .6, d + .6, .65, { col: shade(col, -.12), trim: shade(col, .08), lift: .12, ridge: 1, pw: 1.2, oni: false });
  const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); return g; };
// gran farol de papel (Kaminarimon); malla aparte para que brille
FX2.chochin = (r = .6, col = 0xd42a1e) => { const TH = T(), B = FX2.B(); B.add('sph', 0, 0, 0, r * 2, r * 2.5, r * 2, col); for (let k = -3; k <= 3; k++) B.add('cyl12', 0, k * r * .33, 0, r * 2.03 * Math.cos(k / 3.6), .025, r * 2.03 * Math.cos(k / 3.6), shade(col, -.12));
  B.add('cyl12', 0, r * 1.3, 0, r * 1.2, .16, r * 1.2, 0x1d1a16).add('cyl12', 0, -r * 1.3, 0, r * 1.2, .16, r * 1.2, 0x1d1a16);
  const m = B.mesh({ m: { emissive: col, emissiveIntensity: .35, roughness: .6, flatShading: false } }); const g = new TH.Group(); g.add(m); return g; };

// ---------- árboles con viento (una malla por árbol; se instancian con TK.inst) ----------
// Cinco coronas irregulares por perfil. Cada una conserva su silueta al
// girar la cámara. Las variaciones dependen de la rama y no consumen el
// azar del tablero. Sólo las copias fusionadas se envían a la GPU.
// Cada gajo lleva una rama de hojas en su borde. La normal de la copa es
// continua entre gajos, la del abanico se inclina hacia la luz del cielo.
// 10×18 triángulos para cerezo y arce, 7×20 para pino, 9×18 para momiji.
// La base irregular del cedro usa 8×14. No se crean mallas por hoja.
const abanico = (tipo, variante) => {
  const TH = T(), P=[], C=[], Q=[], H=[];
  const cedro=tipo==='cone', pino=tipo==='sph', flor=tipo==='sakura';
  const n=cedro ? 8 : pino ? 7 : tipo==='momiji' ? 9 : 10;
  const fase=1.396*variante, paso=2*Math.PI/n;
  const bandas=cedro
    ? [[.22,-.37,.46],[.433,-.29,.87],[.245,.04,1.14]]
    : [[.265,-.35,.49],[.443,-.145,.72],[.436,.125,1.03],[.277,.373,1.19]];
  const punto=(a,r,y,t,luz,brote=1)=>{
    const x=Math.cos(a), z=Math.sin(a);
    return [x*r-z*t,y,z*r+x*t,luz,brote,x,Math.max(-.25,2.1*y+.48)+(brote>1 ? .28 : 0),z];
  };
  const tri=(a,b,c)=>{
    for (const v of [a,b,c]) {
      P.push(v[0],v[1],v[2]); C.push(v[3]); H.push(v[4]); Q.push(v[5],v[6],v[7]);
    }
  };
  const lados=bandas.map(([r,y,luz],k)=>Array.from({length : n},(_,i)=>{
    const a=paso*i+fase+.092*Math.sin(k*2+i);
    const ola=.57*Math.cos(a*3+fase)+.43*Math.sin(a*5+.42*k);
    return punto(a,r*(1+.173*ola),y+ola*(cedro ? .11 : .087),0,luz+.151*ola);
  }));
  const base=[0,-.441,0,.37,1,0,-1,0], cima=punto(fase,.035,.507,0,1.27);
  const techo=lados[lados.length-1];
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(base,lados[0][i],lados[0][j]); tri(cima,techo[j],techo[i]);
    for(let k=1;k<lados.length;k++) {
      const a=lados[k-1], b=lados[k];
      tri(a[i],b[i],b[j]); tri(a[i],b[j],a[j]);
    }
    const a=i*paso+fase, ola=Math.sin(i*2.39+fase);
    const alza=cedro ? -.173+.085*ola : (i%2 ? .212 : .031)+.098*ola;
    if(cedro || pino) {
      // Abanicos escalonados de agujas, sin un borde recto de cono.
      const ramas=cedro ? 2 : 3;
      for(let k=0;k<ramas;k++) {
        const d=(k-(ramas-1)/2)*.213, t=a+d;
        const y=alza-.044*k, h=cedro ? -.131 : .021;
        const pie=punto(t,.205,Math.min(.24,y+.068),0,.47);
        const l=punto(t,.409,y,.115,.85,1.3), r=punto(t,.433,y,-.119,.61,1.3);
        const m=punto(t,.447,y+.084,.005,1.22,1.43);
        const fin=punto(t,.542+.042*Math.cos(k+i),y+h+.057*ola,.035,1.46,2);
        tri(pie,l,m); tri(pie,m,r); tri(l,fin,m); tri(m,fin,r);
      }
    } else {
      // Hojas de cinco puntas o racimos de flor de cerezo. El nervio
      // en relieve une la parte ancha de la hoja con su tallo.
      // El centro comparte vértice y peso de viento con la copa. Una
      // hoja en la hendidura de dos lóbulos nunca queda en el aire.
      const centro=lados[i%2 ? 2 : 1][i];
      const radio=Math.hypot(centro[0],centro[2])+.039;
      const angulo=Math.atan2(centro[2],centro[0]);
      const punta=k=>{
        const t=k*Math.PI/5+1.12*ola;
        const l=k%2 ? (flor ? .155 : .178) : (flor ? .123 : .095);
        const v=l*Math.cos(t);
        return punto(angulo,radio+v*.37,centro[1]-v*.92,l*Math.sin(t),
          (k%2 ? 1.38 : .79)+.23*ola, k%2 ? 2 : 1.48);
      };
      for(let k=0;k<10;k++) tri(centro,punta(k+1),punta(k));
    }
  }
  // El cerezo y el arce comparten el alta de geometría de su variante.
  // Los identificadores internos de Three también usan Math.random.
  const g=tipo==='momiji' || tipo==='sakura'
    ? {attributes:{},userData:{}} : new TH.BufferGeometry();
  g.attributes.position=new TH.Float32BufferAttribute(P,3);
  g.attributes.fronda=new TH.Float32BufferAttribute(C,1);
  g.attributes.brote=new TH.Float32BufferAttribute(H,1);
  g.attributes.normal=new TH.Float32BufferAttribute(Q,3);
  g.userData.cedro=cedro;
  return g;
};
// Las piezas de copa ya incluyen sus normales. Se transforman una sola
// vez al agrupar el árbol y se mantienen las de corteza para las ramas.
const alisarFronda = (bg,parts) => {
  const TH=T(), pos=bg.attributes.position, nor=bg.attributes.normal;
  const v=new TH.Vector3(), inclinacion=new TH.Matrix4(), brote=new Float32Array(pos.count);
  let inicio=0;
  for (const [g,m] of parts) {
    const a=g.attributes, n=a.position.count;
    if(a.brote) {
      brote.set(a.brote.array,inicio);
      inclinacion.copy(m).invert().transpose();
      for(let i=0;i<n;i++) {
        v.fromBufferAttribute(a.normal,i).transformDirection(inclinacion);
        nor.setXYZ(inicio+i,v.x,v.y,v.z);
      }
    }
    inicio+=n;
  }
  bg.setAttribute('brote',new TH.Float32BufferAttribute(brote,1));
};
const copas = {};
const copa = (tipo, variante) => {
  const id = tipo + variante;
  if (copas[id]) return copas[id];
  if (FX2.bosque) {
    if(tipo==='sakura') copa('ico1',variante);
    return copas[id] = abanico(tipo,variante);
  }
  const TH = T(), g = new TH.BufferGeometry(), P = [], C = [];
  const cedro = tipo === 'cone', pino = tipo === 'sph';
  // Conservar el presupuesto de 180 triángulos del arce/cerezo y 140 del pino.
  const n = cedro ? 12 : pino ? 14 : 18;
  // El reborde de los cedros se curva sobre sí mismo. Las copas redondas
  // se ensanchan bajo el ecuador y se vuelven a cerrar en la base.
  const perfil = cedro
    ? [[.22,-.36,.59], [.478,-.30,.9], [.295,-.052,1.11]]
    : [[.22,-.397,.61], [.433,-.26,.8], [.48,.017,.96], [.395,.27,1.09], [.207,.424,1.16]];
  const fase = variante * 1.36;
  const vert = (a, r, y, luz) => [Math.cos(a)*r, y, Math.sin(a)*r, luz];
  const tri = (...pts) => {
    for (const v of pts) { P.push(v[0], v[1], v[2]); C.push(v[3]); }
  };
  const franjas = perfil.map(([r, y, luz], k) => {
    const fila = [];
    for (let j = 0; j < n; j++) {
      const a = j * Math.PI * 2 / n;
      const ola = Math.cos((cedro ? 4 : pino ? 3 : 4)*a + fase + .17*k);
      const irregular = Math.sin(3*a + fase) + .5*Math.cos(2*a + fase);
      const radio = r * (1 + (cedro ? .102 : .083)*ola + .07*irregular);
      const alto = y + .039*irregular + (cedro ? -.065 : .026)*ola;
      fila.push(vert(a, radio, alto, luz + .119*ola + .04*irregular));
    }
    return fila;
  });
  const pie = [0,-.46,0,.62], cima = vert(fase, .037, .493, 1.19);
  const baja = franjas[0], alta = franjas[franjas.length-1];
  for (let i = 0; i < n; i++) {
    const j = (i+1)%n;
    tri(pie, baja[i], baja[j]);
    for (let k = 1; k < franjas.length; k++) {
      const a = franjas[k-1], b = franjas[k];
      tri(a[i], b[i], b[j]); tri(a[i], b[j], a[j]);
    }
    tri(cima, alta[j], alta[i]);
  }
  g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  g.setAttribute('fronda', new TH.Float32BufferAttribute(C, 1));
  g.userData.cedro = cedro;
  return copas[id] = g;
};
let conFronda = true;
try { conFronda = localStorage.kFzFronda !== '0'; } catch (_) {}
FX2.bosque = conFronda;
try { if(localStorage.kFzBosque==='0') FX2.bosque=false; } catch (_) {}
FX2.follaje = (clave) => {
  if (!conFronda) return null;
  const b = FX2.B(), add = b.add;
  b.add = (k, x, y, z, ...args) => {
    if (k === 'sph' || k === 'ico1' || k === 'cone' || k==='momiji') {
      const v = Math.floor(Math.abs(17*x + 31*y + 13*z)) % 5;
      k = copa(FX2.bosque && clave==='sakura' ? 'sakura' : k, v);
    }
    return add(k, x, y, z, ...args);
  };
  return b;
};
const tree = (fn, wind = .045, key = 'tree2', mo = {}) => { const B = (key !== 'rock2' && FX2.follaje(key)) || FX2.B(), top = []; fn(B, top); const FX = G.FZ_FX; const m = B.mesh({ ao: true, ao0: .68, noise: .08, mat: FX ? FX.vmat(key, Object.assign({ flatShading: !FX2.bosque, roughness: .85 }, mo), wind) : null }); const g = new (T().Group)(); g.add(m); g.userData.top = top; return g; };
const trunk = (B, h, r, col, lean = .15) => { const pts = [[0, 0, 0]]; let x = 0, z = 0; const n = 3; for (let k = 1; k <= n; k++) { x += rnd(-lean, lean); z += rnd(-lean, lean); pts.push([x, h * k / n, z]); } for (let k = 0; k < n; k++) B.seg(pts[k], pts[k + 1], r * (1 - k * .22), 0, col); return pts[n]; };
// cerezo: tronco oscuro con ramas abiertas y copa ancha de nubes rosas; alfombra de pétalos
FX2.sakura = (cols = [0xff8fbf, 0xffa6cc, 0xff7ab0, 0xffbcd8]) => tree((B, top) => { const bark = 0x4a2f24, h = 1.5, tp = trunk(B, h, .2, bark);
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + rnd(-.3, .3), L = rnd(.9, 1.4), e = [tp[0] + Math.cos(a) * L, h + rnd(.4, .9), tp[2] + Math.sin(a) * L]; B.seg(tp, e, .1, 0, bark); }
  for (let k = 0; k < 15; k++) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * 1.45, x = Math.cos(a) * r, z = Math.sin(a) * r, y = h + .75 + (1.45 - r) * .45 + rnd(-.15, .25), s = rnd(.75, 1.15);
    B.add('ico1', x, y, z, s * 1.25, s * .9, s * 1.25, pick(cols), rnd(0, 6)); top.push([x, y, z, s * .6]); }
  for (let k = 0; k < 4; k++) { const a = rnd(0, 6.28), r = rnd(0, .9); B.add('ico1', Math.cos(a) * r, h + 1.6 + rnd(0, .3), Math.sin(a) * r, .8, .55, .8, 0xffc4dc, rnd(0, 6)); } }, .045, 'sakura', { emissive: 0x4a1830, emissiveIntensity: .45 });
// arce japonés: copa en capas horizontales
FX2.maple = (cols = [0xe8331c, 0xff5a1f, 0xd81e1e]) => tree((B, top) => { const bark = 0x4a3020, h = 1.4, tp = trunk(B, h, .17, bark, .2);
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + rnd(-.4, .4), e = [tp[0] + Math.cos(a) * 1.1, h + rnd(.3, .8), tp[2] + Math.sin(a) * 1.1]; B.seg(tp, e, .08, 0, bark); }
  [[0, 1.45, 1.55], [1, 1.05, 2.15], [2, .65, 2.75]].forEach(([i, rad, yy]) => { const n = 7 - i * 2; for (let k = 0; k < n; k++) { const a = k / n * 6.28 + rnd(-.3, .3), r = rad * rnd(.4, .9), x = Math.cos(a) * r, z = Math.sin(a) * r, s = rnd(.75, 1.05) * (1 - i * .12);
      B.add('ico1', x, yy + rnd(-.1, .1), z, s * 1.3, s * .62, s * 1.3, pick(cols), rnd(0, 6)); top.push([x, yy, z, s * .5]); } if (!i) B.add('ico1', 0, yy, 0, 1.6, .7, 1.6, cols[0], rnd(0, 6)); });
   });
// pino negro japonés (kuromatsu): tronco torcido y nubes de agujas planas
FX2.pine = (col = 0x2f6b3a) => tree((B, top) => { const bark = 0x5a3d2a; let p = [0, 0, 0]; const pts = [p]; for (let k = 1; k <= 4; k++) { p = [p[0] + rnd(-.35, .35) + .12, k * .75, p[2] + rnd(-.25, .25)]; pts.push(p); } for (let k = 0; k < 4; k++) B.seg(pts[k], pts[k + 1], .2 - k * .03, 0, bark);
  const pads = [[pts[4], 1.1], [pts[3], .9], [pts[2], .8]]; pads.forEach(([q, s], i) => { const a = i * 2.2 + rnd(-.4, .4), L = i ? rnd(.9, 1.3) : .1, e = [q[0] + Math.cos(a) * L, q[1] + rnd(-.1, .2), q[2] + Math.sin(a) * L]; if (i) B.seg(q, e, .08, 0, bark);
    B.add('sph', e[0], e[1] + .12, e[2], s * 2.1, s * .55, s * 1.9, col, rnd(0, 6)); B.add('sph', e[0] + .1, e[1] + .3, e[2] - .05, s * 1.6, s * .4, s * 1.4, shade(col, .07), rnd(0, 6)); top.push([e[0], e[1] + .2, e[2], s * .8]); }); }, .03);
// cedro / ciprés (bosque de montaña): conos en capas
FX2.cedar = (col = 0x2a6e43) => tree((B, top) => { B.seg([0, 0, 0], [0, 1.2, 0], .17, 0, 0x5b3a1e); for (let k = 0; k < 5; k++) { const r = 1.5 - k * .26, y = 1 + k * .62; B.add('cone', rnd(-.05, .05), y, rnd(-.05, .05), r * 2, 1.05, r * 2, shade(col, k * .025 + rnd(-.02, .02)), rnd(0, 6)); top.push([0, y, 0, r * .6]); } B.add('cone', 0, 4.15, 0, .5, .8, .5, shade(col, .12)); }, .035);
// arbusto redondeado (con flores de azalea opcional)
FX2.bush = (col = 0x3f9a3a, flw) => tree((B) => { for (let k = 0; k < 5; k++) { const a = k * 1.3, r = k ? .45 : 0; B.add('ico1', Math.cos(a) * r, .38 + (k ? 0 : .12), Math.sin(a) * r, rnd(.8, 1.05), rnd(.6, .8), rnd(.8, 1.05), shade(col, rnd(-.04, .05)), rnd(0, 6)); if (flw) for (let j = 0; j < 4; j++) B.add('ico', Math.cos(a) * r + rnd(-.3, .3), .62 + rnd(0, .15), Math.sin(a) * r + rnd(-.3, .3), .16, .12, .16, flw); } }, .02, 'bush2');
// piedras de río agrupadas
FX2.rocks = (col = 0x8f8a80) => tree((B) => { for (let k = 0; k < 3; k++) B.add('ico1', rnd(-.4, .4), .15, rnd(-.4, .4), rnd(.5, .95), rnd(.35, .6), rnd(.5, .9), shade(col, rnd(-.06, .06)), rnd(0, 6)); B.add('sph', .2, .02, .3, .7, .1, .5, 0x4f8a3a); }, 0, 'rock2');

// ---------- monte Fuji: laderas cóncavas, nieve con bordes irregulares y barrancos (una malla) ----------
FX2.fuji = (R = 40, H = 24, o = {}) => { const TH = T(), g = new TH.CylinderGeometry(R * .09, R, H, 96, 14, true), p = g.attributes.position, cl = [], c = new TH.Color(), rock = new TH.Color(o.rock || 0x4a5f9a), dark = new TH.Color(o.dark || 0x34457a), snow = new TH.Color(0xffffff), shadeS = new TH.Color(0xc9d8f2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = (y + H / 2) / H, r0 = Math.hypot(x, z) || 1;
    const prof = R * (.09 + .91 * Math.pow(1 - t, 1.7)), ridge = 1 + Math.sin(a * 23) * .012 * (1 - t); p.setXYZ(i, x / r0 * prof * ridge, y, z / r0 * prof * ridge);
    const line = .6 + Math.sin(a * 7) * .05 + Math.sin(a * 17 + 1) * .035 + Math.sin(a * 37) * .02, gully = Math.pow(Math.abs(Math.sin(a * 23)), 6);
    c.copy(rock).lerp(dark, gully * .6 + (1 - t) * .25); if (t > line) c.copy(Math.cos(a - .6) > 0 ? snow : shadeS).lerp(dark, gully * (t < line + .12 ? .5 : .15)); cl.push(c.r, c.g, c.b); }
  g.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.position.y = H / 2;
  const cap = new TH.Mesh(new TH.CircleGeometry(R * .09, 32), new TH.MeshStandardMaterial({ color: 0xffffff })); cap.rotation.x = -Math.PI / 2; cap.position.y = H; const gr = new TH.Group(); gr.add(m); gr.add(cap); return gr; };

// montañas de fondo con bosque de colores (otoño o verde) y laderas con relieve
FX2.mount = (R = 30, H = 10, pal = [0xc4542a, 0xd9752e, 0xe0a030, 0x6a7a3a]) => { const TH = T(), g = new TH.CylinderGeometry(R * .2, R, H, 48, 8, true), p = g.attributes.position, cl = [], c = new TH.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = (y + H / 2) / H, r0 = Math.hypot(x, z) || 1, prof = R * Math.sqrt(Math.max(0, 1 - t * t)) * (1 + Math.sin(a * 5) * .08 + Math.sin(a * 11 + 2) * .05 + Math.sin(a * 61) * Math.sin(t * 23) * .025) + .01;
    p.setXYZ(i, x / r0 * prof, y + Math.sin(a * 7) * H * .06 * t, z / r0 * prof); const n = (Math.sin(a * 6 + t * 4) * .6 + Math.sin(a * 17 - t * 7) * .4 + 1) / 2; c.set(pal[Math.min(pal.length - 1, Math.floor(n * pal.length))]); c.offsetHSL(0, 0, (t - .5) * .08); cl.push(c.r, c.g, c.b); }
  g.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.position.y = H / 2; const gr = new TH.Group(); gr.add(m); return gr; };

// ---------- agua: el sombreador de FX.water con niebla y orilla calculada desde el terreno ----------
FX2.waterMat = (st, o) => { const FX = G.FZ_FX, m = FX.water(o), f = st.s.fog; m.uniforms.uFogC = { value: f ? f.color : new (T().Color)(0xffffff) };
  // Leer el mismo plano que usa la orilla, también al consultar el mapa.
  // Guardar los dos números al crear el material congelaba sólo el agua.
  m.uniforms.uFogN = { get value() { return f ? f.near : 1e4; } };
  m.uniforms.uFogF = { get value() { return f ? f.far : 2e4; } };
  m.fragmentShader = m.fragmentShader.replace('uniform vec3 uDeep', 'uniform vec3 uFogC; uniform float uFogN, uFogF; uniform vec3 uDeep').replace('gl_FragColor', 'col = mix(col, uFogC, smoothstep(uFogN, uFogF, length(vP - cameraPosition)) * .9);\n        gl_FragColor'); return m; };
// malla de agua: rejilla fina sobre el tablero y gruesa afuera; edge = 1 en la orilla, 0 en lo hondo
FX2.waterGrid = (x0, x1, z0, z1, step, depthAt, far = 0) => { const TH = T(), xs = [], zs = []; const lin = (a, b, n, out) => { for (let k = 0; k <= n; k++) out.push(a + (b - a) * k / n); };
  if (far) { lin(x0 - far, x0, 3, xs); xs.pop(); } lin(x0, x1, Math.ceil((x1 - x0) / step), xs); if (far) { xs.pop(); lin(x1, x1 + far, 3, xs); }
  if (far) { lin(z0 - far, z0, 3, zs); zs.pop(); } lin(z0, z1, Math.ceil((z1 - z0) / step), zs); if (far) { zs.pop(); lin(z1, z1 + far, 3, zs); }
  const pos = [], e = [], idx = [], nx = xs.length; zs.forEach(z => xs.forEach(x => { pos.push(x, 0, z); e.push(1 - ss(0, 1.5, depthAt(x, z))); }));
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (e[a] > .999 && e[b] > .999 && e[c] > .999 && e[d] > .999) continue; idx.push(a, c, b, b, c, d); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new TH.Float32BufferAttribute(e, 1)); g.setIndex(idx); return g; };

// ---------- vida del tablero ----------
// o = { area:[x0,x1,z0,z1], ok(x,z,h) => bool, grass, gcols, flowers, fcols, bf, birds, birdCol, ponds:[[x,z,r,y]], heron:[[x,y,z,ry]], npc:[[kind,x,z,ry,col]] }
FX2.life = (st, S, o) => { const FX = G.FZ_FX; if (!FX) return; const A = o.area, g = S.scn.ground;
  const spot = () => { const x = rnd(A[0], A[1]), z = rnd(A[2], A[3]), h = g(x, z); return o.ok(x, z, h) ? [x, h, z] : null; };
  FX.grass(st, o.grass || 5000, spot, o.gcols || [0x4fb02e, 0x5cc23a, 0x3f9a28, 0x6fcf44, 0x86d64e], o.gscale || 1);
  FX.flowers(st, o.flowers || 320, spot, o.fcols || [0xffffff, 0xffd23a, 0xff8ab0, 0xb98aff, 0xff5a5a]);
  FX.butterflies(st, o.bf || 6, () => { for (let k = 0; k < 30; k++) { const p = spot(); if (p) return p; } return null; });
  FX.birds(st, o.birds || 6, 0, -4, 24, 14, o.birdCol);
  (o.ponds || []).forEach(p => FX.dragonflies(st, 3, p[0], p[1], p[2], p[3]));
  (o.heron || []).forEach(h => FX.heron(st, h[0], h[1], h[2], h[3]));
  (o.npc || []).forEach(n => FX.npc(st, n[0], n[1], g(n[1], n[2]), n[2], n[3], n[4]));
  (o.mist || []).forEach(m => FX.mist(st, m[0], m[1], m[2], m[3]));
};
})();
