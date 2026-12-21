// Kotodama: minijuegos de la Fiesta, tanda 6 (para todos): Nagashi Sōmen y Yukigassen. Diseños propios.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const M = (c, o) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o || {}));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
// letrero flotante (+2, ¡Perfecto!, ¡Pica!)
const popCache = {};
const pop = (st, sc, at, txt, color = '#fff') => { const C = X(), TH = T(), key = txt + color; let t = popCache[key]; if (!t) { t = popCache[key] = C.canvasTex(768, 160, (g) => { g.font = '900 92px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#0008'; g.strokeText(txt, 384, 80); g.fillStyle = color; g.fillText(txt, 384, 80); }); }
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(3.6, .75, 1); s.position.copy(at); sc.add(s); const y0 = at.y;
  st.tween(900, (k) => { s.position.y = y0 + k * 1.2; s.material.opacity = 1 - Math.max(0, k - .5) * 2; }).then(() => { sc.remove(s); s.material.dispose(); }); };

// ===================== Utilería premium (2026-12-19, Mario: «todo nivel Switch 2») =====================
// ruido suave por posición: los vértices repetidos se mueven igual (sin grietas)
const nz3 = (x, y, z, s) => Math.sin(x * 3.1 + s) * Math.sin(y * 2.7 + s * 1.7) * .5 + Math.sin(z * 4.3 - s * 2.1 + x * 1.9) * .3 + Math.sin((x + y + z) * 7.3 + s * 3.3) * .2;
// bulto irregular (piedra de río, montón de nieve, wasabi): icosaedro deformado con la base aplanada
const blobGeo = (seed, det = 1, amp = .22, flat = -.3) => { const TH = T(), g = new TH.IcosahedronGeometry(.5, det), a = g.attributes.position, v = new TH.Vector3();
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); v.multiplyScalar(1 + amp * nz3(v.x * 2, v.y * 2, v.z * 2, seed)); if (v.y < flat) v.y = flat + (v.y - flat) * .2; a.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };
const ROCK = []; const rock = (k) => ROCK[k % 5] || (ROCK[k % 5] = blobGeo(k % 5 * 2.3 + 1, 1, .3, -.22));
// ladrillo de nieve compactada: caja con aristas redondeadas y un poco abultada
const BRICK = []; const brick = (k) => BRICK[k % 3] || (BRICK[k % 3] = (() => { const TH = T(), g = new TH.BoxGeometry(1, 1, 1, 4, 3, 3).toNonIndexed(), a = g.attributes.position, v = new TH.Vector3(), c = new TH.Vector3(), rr = .17, s = k % 3 * 1.9 + .7, cl = (x) => Math.max(-.5 + rr, Math.min(.5 - rr, x));
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); c.set(cl(v.x), cl(v.y), cl(v.z)); const d = v.clone().sub(c); if (d.lengthSq() > 1e-8) d.setLength(rr); v.copy(c).add(d); v.multiplyScalar(1 + .07 * nz3(v.x * 3, v.y * 3, v.z * 3, s)); a.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; })());
// torno (el three.js recortado no trae LatheGeometry): gira un perfil [[r, y]] alrededor del eje Y
const lathe = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, 1 - j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// tubo a lo largo de puntos (fideos, chiles); r puede ser función de u (0→1)
const tubeGeo = (pts, r, rs = 6) => { const TH = T(), pos = [], nor = [], idx = [], n = pts.length, up = new TH.Vector3(0, 1, 0), ax = new TH.Vector3(1, 0, 0), t = new TH.Vector3(), a = new TH.Vector3(), b = new TH.Vector3();
  for (let i = 0; i < n; i++) { const p = pts[i]; t.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize(); a.crossVectors(t, Math.abs(t.y) > .9 ? ax : up).normalize(); b.crossVectors(t, a); const rr = typeof r === 'function' ? r(i / (n - 1)) : r;
    for (let j = 0; j <= rs; j++) { const th = j / rs * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nzz = a.z * c + b.z * s; pos.push(p.x + nx * rr, p.y + ny * rr, p.z + nzz * rr); nor.push(nx, ny, nzz); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rs; j++) { const A = i * (rs + 1) + j, B2 = A + rs + 1; idx.push(A, A + 1, B2, B2, A + 1, B2 + 1); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; };
// junta geometrías indexadas (posición + normal) en una sola
const mergeG = (list) => { const TH = T(), pos = [], nor = [], idx = []; let o = 0; list.forEach(g => { const p = g.attributes.position.array, nn = g.attributes.normal.array; for (let k = 0; k < p.length; k++) { pos.push(p[k]); nor.push(nn[k]); } g.index.array.forEach(q => idx.push(q + o)); o += p.length / 3; g.dispose(); });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
// caña de bambú partida a la mitad, abierta arriba, eje en z: cara de fuera (grupo 0), de dentro (1) y cortes (2)
const pipeGeo = (Ls, ro, ri, nA = 18, nL = 30) => { const TH = T(), Gp = [0, 1, 2].map(() => ({ p: [], n: [], u: [] })), zA = -Ls / 2;
  const tri = (gi, A, B, C) => { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2], fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    if (fx * (A[3] + B[3] + C[3]) + fy * (A[4] + B[4] + C[4]) + fz * (A[5] + B[5] + C[5]) < 0) { const q = B; B = C; C = q; } [A, B, C].forEach(V => { Gp[gi].p.push(V[0], V[1], V[2]); Gp[gi].n.push(V[3], V[4], V[5]); Gp[gi].u.push(V[6], V[7]); }); };
  const quad = (gi, a, b, c, d) => { tri(gi, a, b, c); tri(gi, b, d, c); };
  const vx = (r, th, z, sg) => [r * Math.cos(th), -r * Math.sin(th), z, sg * Math.cos(th), -sg * Math.sin(th), 0, th / Math.PI, (z - zA) / 3];
  for (let j = 0; j < nL; j++) { const z0 = zA + Ls * j / nL, z1 = zA + Ls * (j + 1) / nL; for (let i = 0; i < nA; i++) { const t0 = Math.PI * i / nA, t1 = Math.PI * (i + 1) / nA;
    quad(0, vx(ro, t0, z0, 1), vx(ro, t1, z0, 1), vx(ro, t0, z1, 1), vx(ro, t1, z1, 1)); quad(1, vx(ri, t0, z0, -1), vx(ri, t1, z0, -1), vx(ri, t0, z1, -1), vx(ri, t1, z1, -1)); } }
  [0, Math.PI].forEach(th => { const c = Math.cos(th), f = (r, z) => [r * c, 0, z, 0, 1, 0, r, z / 3]; quad(2, f(ri, zA), f(ro, zA), f(ri, -zA), f(ro, -zA)); });
  [-1, 1].forEach(sz => { const z = sz * Ls / 2; for (let i = 0; i < nA; i++) { const t0 = Math.PI * i / nA, t1 = Math.PI * (i + 1) / nA, f = (r, th) => [r * Math.cos(th), -r * Math.sin(th), z, 0, 0, sz, th, r]; quad(2, f(ro, t0), f(ro, t1), f(ri, t0), f(ri, t1)); } });
  const P = [], N = [], U = [], g = new TH.BufferGeometry(); let o = 0; Gp.forEach((q, gi) => { P.push(...q.p); N.push(...q.n); U.push(...q.u); g.addGroup(o, q.p.length / 3, gi); o += q.p.length / 3; });
  g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); return g; };
// texturas pintadas: piel de bambú (fibras a lo largo, manchas, polvo blanco) y su interior claro
const TEXC = {};
const bambooTex = (inner) => TEXC['bam' + inner] || (TEXC['bam' + inner] = (() => { const TH = T(), t = X().canvasTex(128, 512, (g, w, h) => { const b = inner ? ['#efe6bc', '#d9d49c'] : ['#74ad3e', '#4f892c'], gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, b[1]); gr.addColorStop(.5, b[0]); gr.addColorStop(1, b[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 46; k++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(10, 46), q = g.createRadialGradient(x, y, 0, x, y, r); const c = inner ? (k % 2 ? '200,190,130' : '250,246,220') : (k % 3 ? '60,110,30' : '170,190,70'); q.addColorStop(0, `rgba(${c},.22)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.save(); g.scale(1, 2.4); g.beginPath(); g.arc(x, y / 2.4, r, 0, 7); g.fill(); g.restore(); }
  for (let k = 0; k < 220; k++) { const x = rnd(0, w), y = rnd(-40, h), L = rnd(60, 320); g.strokeStyle = k % 2 ? `rgba(255,255,230,${rnd(.05, .16)})` : `rgba(20,50,10,${rnd(.04, inner ? .07 : .14)})`; g.lineWidth = rnd(.5, 1.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-1.5, 1.5), y + L); g.stroke(); }
  if (!inner) for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(235,245,215,${rnd(.08, .25)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(2, 8)); } }); t.wrapS = t.wrapT = TH.RepeatWrapping; t.anisotropy = 4; return t; })());
// porcelana sometsuke (blanca con azul índigo) para la tacita de tsuyu
const chokoTex = () => TEXC.choko || (TEXC.choko = X().canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f7f6f0'; g.fillRect(0, 0, w, h); const ind = '#22408a'; g.fillStyle = ind;
  g.fillRect(0, h * .08, w, 3); g.fillRect(0, h * .47, w, 5); g.fillRect(0, h * .54, w, 2); g.fillRect(0, h * .64, w, 2);
  g.strokeStyle = ind; g.lineWidth = 2.2; for (let x = 0; x < w + 30; x += 28) for (let r = 12; r > 2; r -= 4) { g.beginPath(); g.arc(x, h * .3, r, 0, Math.PI); g.stroke(); }
  for (let x = 14; x < w + 30; x += 28) for (let r = 12; r > 2; r -= 4) { g.beginPath(); g.arc(x, h * .38, r, 0, Math.PI); g.stroke(); }
  g.globalAlpha = .5; for (let k = 0; k < 400; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#dcdad0'; g.fillRect(rnd(0, w), rnd(0, h), 1, 1); } g.globalAlpha = 1; }));
// madera clara con vetas (bandeja, palillos)
const woodTex = () => TEXC.wood || (TEXC.wood = (() => { const t = X().canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c99a5e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { const y = rnd(0, h); g.strokeStyle = k % 3 ? `rgba(110,62,26,${rnd(.12, .3)})` : `rgba(255,226,170,${rnd(.15, .3)})`; g.lineWidth = rnd(.8, 3); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .03 + k) * 4 + Math.sin(x * .11 + k * 2) * 1.5); g.stroke(); } }); t.wrapS = t.wrapT = T().RepeatWrapping; return t; })());
// nieve con cristalitos (bolas de nieve)
const snowTex = () => TEXC.snow || (TEXC.snow = X().canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2f6ff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 140; k++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(4, 18), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(160,185,235,.28)'); q.addColorStop(1, 'rgba(160,185,235,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let k = 0; k < 500; k++) { g.fillStyle = k % 4 ? 'rgba(255,255,255,.9)' : 'rgba(190,210,255,.8)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 2.5), rnd(1, 2.5)); } }));
// huellas de botas en la nieve (calcomanía con transparencia)
const footTex = () => TEXC.foot || (TEXC.foot = X().canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); let x = w * .5, a = 0;
  for (let k = 0; k < 9; k++) { const y = 40 + k * 52; a += rnd(-.18, .18); x += Math.sin(a) * 14; const sd = k % 2 ? 1 : -1; g.save(); g.translate(x + sd * 16, y); g.rotate(a + sd * .12);
    const gr = g.createRadialGradient(0, 0, 2, 0, 0, 20); gr.addColorStop(0, 'rgba(100,120,180,.8)'); gr.addColorStop(1, 'rgba(100,120,180,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -6, 10, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 14, 8, 8, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(-1, -7, 11, 16, 0, Math.PI * .9, Math.PI * 1.6); g.stroke(); g.restore(); } }));

// ===================== Escenarios premium (2026-12-17, «escenarios deslumbrantes») =====================
const S3on = () => !!(G.FZ_SCN3 && G.FZ_SCN3.on());
// bambú alto con nudos y ramilletes de hojas (una malla por variante, con viento)
const bamboo = () => { const TH = T(), FX2 = G.FZ_FX2, FX = G.FZ_FX, B = FX2.B(), h = rnd(9, 13), n = 8, lean = [rnd(-.35, .35), rnd(-.35, .35)], c0 = [0x6fae3a, 0x5f9e34, 0x82bb48][ri(3)]; let p = [0, 0, 0];
  for (let k = 1; k <= n; k++) { const u = k / n, q = [lean[0] * u * u * h * .12, u * h, lean[1] * u * u * h * .12]; B.seg(p, q, .15 - u * .05, 0, FX2.shade(c0, (k % 2) * .02), 'cyl6'); B.add('cyl6', q[0], q[1], q[2], .3 - u * .1, .07, .3 - u * .1, FX2.shade(c0, -.12)); p = q;
    if (u > .45) for (let j = 0; j < 2; j++) { const a = rnd(0, 6.28), L = rnd(.8, 1.6), e = [q[0] + Math.cos(a) * L, q[1] + rnd(-.2, .5), q[2] + Math.sin(a) * L]; B.seg(q, e, .025, 0, 0x5a8a30, 'cyl6');
      for (let f = 0; f < 4; f++) B.add('ico', e[0] + rnd(-.45, .45), e[1] + rnd(-.3, .2), e[2] + rnd(-.45, .45), rnd(1.1, 1.6), .16, rnd(.35, .5), [0x3f8a2a, 0x4f9a32, 0x6ab03a, 0x35782a][f], rnd(0, 6), rnd(-.4, .4)); } }
  const g = new TH.Group(); g.add(B.mesh({ ao: true, ao0: .6, noise: .06, mat: FX ? FX.vmat('bamboo3', { flatShading: true, roughness: .7 }, .05) : null })); return g; };
const ajisai = () => { const TH = T(), FX2 = G.FZ_FX2, FX = G.FZ_FX, B = FX2.B(), fc = [[0x5a78e0, 0x7a92f0], [0x9a64d8, 0xb88ae8], [0x4aa0e8, 0x8ac8f8], [0xd878c0, 0xf0a8d8]][ri(4)];
  for (let k = 0; k < 6; k++) { const a = k * 1.1, r = k ? .5 : 0; B.add('ico1', Math.cos(a) * r, .4, Math.sin(a) * r, rnd(.9, 1.1), rnd(.6, .8), rnd(.9, 1.1), FX2.shade(0x2f6a2a, rnd(-.04, .04)), rnd(0, 6)); }
  for (let k = 0; k < 7; k++) { const a = k * .9 + .3, r = k ? rnd(.35, .6) : 0; B.add('ico1', Math.cos(a) * r, .8 + rnd(0, .2), Math.sin(a) * r, .48, .42, .48, fc[k % 2], rnd(0, 6)); for (let j = 0; j < 3; j++) B.add('ico', Math.cos(a) * r + rnd(-.2, .2), .98 + rnd(0, .12), Math.sin(a) * r + rnd(-.2, .2), .12, .08, .12, 0xffffff); }
  const g = new TH.Group(); g.add(B.mesh({ ao: true, ao0: .7, mat: FX ? FX.vmat('ajisai3', { flatShading: true, roughness: .8 }, .02) : null })); return g; };
// valle de verano con cascada que alimenta las cañas, bosque de bambú, sombrillas rojas y montañas verdes
const somenDeco = (st, sc, n, W, top) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low(), half = n * W / 2 + 1.2;
  S3.light(sc, { sky: '#e6f6ff', ground: '#5a7a3a', hemi: 1.15, sunC: '#fff2d6', sun: 2.5, fog: ['#cfeaf2', 70, 260] });
  S3.sky(st, sc, { top: '#1f6fd0', mid: '#7cc4f2', hor: '#e8f8ff', low: '#cfeaf2', sun: [.5, .55, -1], sunC: '#fff6dc', clouds: .55, cloudK: .9 });
  S3.ranges(sc, { haze: '#cfe6ee', sunA: -1, layers: [{ r: 250, h: 70, col: '#6f9ab8', rim: '#9fc0d8', seed: 2.4, mist: .6 }, { r: 180, h: 46, col: '#3f7a5a', rim: '#6aa070', seed: 5.5, mist: .55 }, { r: 120, h: 30, col: '#2f6a3a', rim: '#5a9a48', seed: 7.7, mist: .45 }] });
  S3.mist(sc, { r: 110, h: 16, col: '#f2fbff', a: .55 }); S3.puffs(st, sc, { pal: S3.PAL.day, n: 8, r: [170, 240], y: [55, 110], s: [80, 140], a0: -Math.PI * .9, a1: -Math.PI * .1 });
  S3.hideFloors(sc, 100); S3.ground(sc, { kind: 'grass', col: '#3a6a2c', haze: '#9cc0a8', fade0: 30, fade1: 150 });
  // arroyo que baja de la cascada por la izquierda, con piedras en la orilla
  const path = []; for (let k = 0; k <= 30; k++) { const u = k / 30; path.push([-half * .5 - 1 - u * (half * .5 + 1.5) - Math.sin(u * 3.2) * 2.2, top.z - 1.6 + u * (8 - top.z + 1.6)]); }
  const SP = [], SU = []; let acc = 0; path.forEach(([x, z], k) => { const nx = path[Math.min(k + 1, path.length - 1)], pv = path[Math.max(k - 1, 0)], dx = nx[0] - pv[0], dz = nx[1] - pv[1], L = Math.hypot(dx, dz) || 1, w = 1.1 + Math.sin(k * .7) * .25; if (k) acc += Math.hypot(x - path[k - 1][0], z - path[k - 1][1]);
    SP.push(x - dz / L * w, .035, z + dx / L * w, x + dz / L * w, .035, z - dx / L * w); SU.push(0, acc / 3, 1, acc / 3); });
  const SI = []; for (let k = 0; k < path.length - 1; k++) { const a = k * 2; SI.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const sg = new TH.BufferGeometry(); sg.setAttribute('position', new TH.Float32BufferAttribute(SP, 3)); sg.setAttribute('uv', new TH.Float32BufferAttribute(SU, 2)); sg.setIndex(SI);
  const SU2 = { uT: { value: 0 } }, stream = new TH.Mesh(sg, new TH.ShaderMaterial({ uniforms: SU2, transparent: true, depthWrite: false, side: TH.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float e = abs(vU.x - .5) * 2.; float s = n(vec2(vU.x * 7., vU.y * 4. - uT * 1.4)) * .55 + n(vec2(vU.x * 16., vU.y * 9. - uT * 2.2)) * .45; vec3 deep = vec3(.12, .42, .5), sh = vec3(.45, .8, .85); vec3 c = mix(deep, sh, e * .8 + s * .3); c += vec3(1.) * smoothstep(.72, .9, s) * .7 + vec3(1.) * smoothstep(.75, 1., e) * .35; gl_FragColor = vec4(c, .9 * smoothstep(1., .85, e) + .1);` + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  sc.add(stream); S3.tick(st, sc, (t) => { SU2.uT.value = t; });
  const PB = FX2.B(); path.forEach(([x, z], k) => { if (k % 1) return; [-1, 1].forEach(sd => { const nx = path[Math.min(k + 1, path.length - 1)], dz = nx[1] - z, dx = nx[0] - x, L = Math.hypot(dx, dz) || 1; for (let j = 0; j < 2; j++) PB.add(rock(k * 2 + j + (sd > 0 ? 1 : 0)), x - sd * dz / L * (1.3 + j * .35) + rnd(-.2, .2), .05, z + sd * dx / L * (1.3 + j * .35) + rnd(-.3, .3), rnd(.3, .6), rnd(.2, .35), rnd(.3, .55), [0x8a8a80, 0x7a7c74, 0x9a9688][ri(3)], rnd(0, 6)); }); });
  sc.add(PB.mesh({ noise: .08 }));
  // acantilado con musgo y cascada al final de las cañas
  const B = FX2.B(), zt = top.z - 2.5, CH = top.y + 5, CW = half * 2 + 26;
  B.add('box', 0, CH / 2 - .5, zt - 3.2, CW, CH + 1, 6, 0x5e6258); B.add('sph', 0, CH, zt - 3.4, CW + 4, 3.2, 8.5, 0x3f7a2a);
  for (let k = 0; k < 46; k++) { const x = rnd(-CW / 2, CW / 2), y = rnd(-.5, CH - .5), s = rnd(1.6, 3.4); if (Math.abs(x) < half * .55 + 1 && y > 1) continue; B.add(rock(k), x, y, zt - .7 + rnd(-.4, .3), s * 1.3, s, s * .8, [0x6f7066, 0x5e6258, 0x7a7a6e, 0x666a5e][k % 4], rnd(0, 6), rnd(-.3, .3), rnd(-.3, .3)); if (k % 3 === 0) B.add(rock(k + 2), x, y + s * .42, zt - .7, s * 1.15, s * .28, s * .75, [0x4f8a30, 0x3f7a2a][k % 2], rnd(0, 6)); }
  for (let k = 0; k < 10; k++) B.add(rock(k + 1), rnd(-half * .7, half * .7), .15, zt + rnd(0, 1.6), rnd(1, 2), rnd(.5, .9), rnd(.8, 1.4), [0x6a6c62, 0x7c7a6e, 0x5e6056][k % 3], rnd(0, 6));
  sc.add(B.mesh({ noise: .08 }));
  const U = { uT: { value: 0 } }, fall = new TH.Mesh(new TH.PlaneGeometry(Math.max(4, half * 1.1), CH, 1, 1), new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float s = n(vec2(vU.x * 26., vU.y * 3. + uT * 2.6)) * .6 + n(vec2(vU.x * 60., vU.y * 7. + uT * 4.)) * .4; vec3 c = mix(vec3(.45, .75, .9), vec3(1.), smoothstep(.35, .8, s)); float a = smoothstep(0., .12, vU.x) * smoothstep(1., .88, vU.x) * (.75 + .25 * s); c *= 1.15; gl_FragColor = vec4(c, a);` + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  fall.position.set(0, CH / 2, zt - .15); sc.add(fall); S3.tick(st, sc, (t) => { U.uT.value = t; });
  S3.motes(st, sc, { kind: 'glow', n: 60, box: [0, 1.4, zt + 1, half * 2.2, 3, 3], cols: ['#ffffff', '#d8f4ff'], size: .3, fall: -.4, sway: .5, a: .55 });
  // bambú a los lados (muchos, una llamada por variante) e hortensias
  const skip = (x, z) => (Math.abs(x) < half + 1.5 && z > zt - 3) || path.some(([px, pz]) => Math.hypot(px - x, pz - z) < 2.2) || (z > 5 && Math.abs(x) < half + 4);
  S3.grove(sc, bamboo, S3.ring(low ? 50 : 90, 4, 40, { skip, gap: 1.2, s: [.9, 1.2], cz: -8 }), { variants: 4, cast: true });
  const hy = []; for (let k = 0; k < (low ? 8 : 14); k++) { const sd = k % 2 ? 1 : -1; hy.push([sd * rnd(half + .4, half + 3), rnd(top.z * .8, 4), rnd(.8, 1.2)]); } S3.grove(sc, ajisai, hy, { variants: 2 });
  // sombrillas rojas (nodate-gasa) y bancas con tela roja para comer los fideos
  const NB = FX2.B(); [-1, 1].forEach(sd => { const x = sd * (half + 2.6), z = 1.5; NB.add('box', x, .45, z, 1.1, .1, 2.6, 0xc8202a).add('box', x, .22, z - 1.1, .9, .45, .1, 0x4a2e1a).add('box', x, .22, z + 1.1, .9, .45, .1, 0x4a2e1a).add('box', x, .5, z, 1.15, .03, 2.65, 0xe03a3a);
    NB.seg([x - sd * .4, 0, z], [x - sd * .4, 3.2, z], .05, 0, 0x6a4a2a, 'cyl6'); NB.add('cone', x - sd * .4, 3.2, z, 3.4, .7, 3.4, 0xd8261c); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; NB.seg([x - sd * .4, 3.5, z], [x - sd * .4 + Math.cos(a) * 1.65, 2.88, z + Math.sin(a) * 1.65], .012, 0, 0xf0d8c0, 'cyl6'); } });
  sc.add(NB.mesh({ noise: .04 }));
  // rayos de sol entre el bambú, chispas de agua y libélulas de luz
  S3.rays(st, sc, { n: 6, dir: [-.25, -1, .35], pts: [[-half - 3, 15, -8], [half + 3, 15, -12], [-half - 5, 15, -18], [half + 5, 16, -4], [-half - 2, 14, 0], [half + 2, 15, -20]], len: [18, 26], w: [1.2, 2.6], col: '#fff4c8', a: .14 });
  S3.motes(st, sc, { kind: 'glow', n: 50, box: [0, 2.5, -6, half * 2 + 8, 4, 20], cols: ['#fff6c8', '#d8ffd0'], size: .09, fall: 0, sway: .6, a: .8 }); };

// ===================== Nagashi Sōmen: atrapa los fideos que bajan por el bambú =====================
MINI.somen = { n: 'Nagashi Sōmen', e: '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none"><path d="M3 12h18a9 9 0 0 1-18 0Z" fill="#e84b36"/><path d="m8 12 9-10m-5 10 10-8" stroke="#d89d44" stroke-width="2"/></svg>', get noDress() { return S3on(); },
  d: 'Toca cuando los fideos pasen por el aro. Los blancos valen 1 punto o 2 si aciertas en el centro. El rosa con oro siempre vale 3. El chile y el wasabi restan 2. El rombo marca una captura perfecta. Si hay empate, gana quien tenga más perfectas.',
  how: () => 'Toca al pasar por el aro · El rombo indica precisión',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#7fd3ff', '#d4f1ff', '#f2ffe8'); st.setScene(sc); const n = S0.pl.length, W = 2.4;
    F.floor(sc, 0x8fd16a, 200);
    // bosque de bambú y una casa de té atrás
    if (!S3on()) for (let k = 0; k < 70; k++) { const side = k % 2 ? 1 : -1, x = side * rnd(n * W / 2 + 2.5, 26), z = rnd(-60, 8), h = rnd(6, 11); const b = mesh(new TH.CylinderGeometry(.12, .14, h, 7), M(k % 3 ? 0x6fbf3a : 0x86cf4a), x, h / 2, z); sc.add(b); for (let j = 0; j < 3; j++) { const lf = mesh(new TH.IcosahedronGeometry(rnd(.6, 1), 0), M(0x4fa63a, { flatShading: true }), x + rnd(-.6, .6), h - j * 1.3, z + rnd(-.6, .6)); lf.scale.y = .45; sc.add(lf); } }
    if (!S3on()) { const house = G.FZ_PARTS.hall(9, 4, 0x8a5a32, 0x3a3a44); house.position.set(0, 0, -44); sc.add(house); }
    // carriles: caña de bambú partida a la mitad, en pendiente, con agua que corre
    const L = 30, Y0 = 7.5, Y1 = 1.25, ZC = -1.2, ang = Math.atan2(Y0 - Y1, L);
    if (S3on()) somenDeco(st, sc, n, W, { y: Y0, z: ZC - L });
    const lane = (i) => F.laneX(i, n, W), Ls = Math.hypot(L, Y0 - Y1); const posAt = (i, u) => { const y = Y1 + (1 - u) * (Y0 - Y1); return new TH.Vector3(lane(i), y + .18, ZC - (1 - u) * L); };
    // ===== utilería premium (2026-12-19): caña partida de verdad, agua que corre, tijeras atadas, tacita de tsuyu =====
    const RO = .42, RI = .36, WY = -.19, bOut = bambooTex(false), bIn = bambooTex(true).clone(); bIn.needsUpdate = true; bIn.repeat.set(1, 1);
    const pipeMats = [new TH.MeshStandardMaterial({ map: bOut, roughness: .46, metalness: 0 }), new TH.MeshStandardMaterial({ map: bIn, roughness: .42, color: 0x9cba58 }), new TH.MeshStandardMaterial({ color: 0xd6cf92, roughness: .7 })];
    const pipeG = pipeGeo(Ls + 2, RO, RI);
    const halfTor = (r, tb) => new TH.TorusGeometry(r, tb, 6, 22, Math.PI + .36).toNonIndexed();
    const nodeG = halfTor(RO + .004, .034), bandG = halfTor(RO + .002, .014), inG = halfTor(RI, .03);
    // agua: corre hacia abajo con vetas, brillos y espuma en las orillas
    const WU = { uT: { value: 0 } }, waterM = new TH.ShaderMaterial({ uniforms: WU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uT; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float e = abs(vU.x - .5) * 2.; float y = vU.y * 34.; float s = n(vec2(vU.x * 9., y * 1.2 + uT * 10.)) * .55 + n(vec2(vU.x * 22., y * 2.6 + uT * 16.)) * .45; float g = n(vec2(vU.x * 30., y * 6. + uT * 22.));
          vec3 c = mix(vec3(.16, .5, .62), vec3(.5, .85, .95), e * .5 + s * .35); float hl = smoothstep(.76, .94, s) * .5 + smoothstep(.9, .98, g) * .8 + smoothstep(.8, 1., e) * .3; c += vec3(1.) * hl;
          gl_FragColor = vec4(c, .26 + .22 * s + .15 * e + hl * .45);` + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const waterG = new TH.PlaneGeometry(2 * Math.sqrt(RI * RI - WY * WY) - .02, Ls + 2);
    // Una misma ventana para el aro, la puntuación y el desempate.
    const CATCH = .2, PERFECT = .08;
    const value = (type, precise) => type === 'oro' ? 3 : type === 'men' ? (precise ? 2 : 1) : -2;
    // Un distintivo por carril, con cinco texturas compartidas. El rombo
    // señala un acierto preciso incluso si el dorado sigue valiendo tres.
    const labels = {};
    const badge = (points, exact) => {
      const key = points + (exact ? '!' : '');
      if (labels[key]) return labels[key];
      const ink = points < 0 ? '#ff998d' : points === 3 ? '#ffdc73' : exact ? '#85ffcd' : '#fffef1';
      labels[key] = C.canvasTex(256, 128, g => {
        g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = ink;
        g.fillStyle = '#182343'; g.beginPath();
        g.moveTo(40, 16); g.lineTo(216, 16); g.lineTo(245, 64);
        g.lineTo(216, 112); g.lineTo(40, 112); g.lineTo(11, 64);
        g.closePath(); g.fill(); g.stroke();
        g.fillStyle = ink; g.font = '900 78px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(points < 0 ? '−2' : '+' + points, exact ? 155 : 128, 62);
        if (exact) {
          g.beginPath(); g.moveTo(68, 34); g.lineTo(90, 64); g.lineTo(68, 94);
          g.lineTo(46, 64); g.closePath(); g.fill();
        }
      });
      return labels[key];
    };
    const P = [];
    for (let i = 0; i < n; i++) { const g = new TH.Group(); g.position.set(lane(i), (Y0 + Y1) / 2, ZC - L / 2); g.rotation.x = ang; sc.add(g);
      const half = new TH.Mesh(pipeG, pipeMats); half.castShadow = half.receiveShadow = true; g.add(half);
      // nudos por fuera (con su anillo de polvo blanco) y el borde del nudo cortado por dentro
      const NB = G.FZ_FX2.B(); for (let k = 0; k < 7; k++) { const z = -Ls / 2 + .4 + k * (Ls - .8) / 6 + rnd(-.3, .3); NB.add(nodeG, 0, 0, z, 1, 1, 1, 0x4c7f2a, 0, 0, Math.PI - .18).add(bandG, 0, 0, z + .09, 1, 1, 1, 0xd6e2b4, 0, 0, Math.PI - .18).add(inG, 0, 0, z, 1, 1, 1, 0x8a9a48, 0, 0, Math.PI - .18); }
      const nm = NB.mesh({ noise: .04, m: { flatShading: false, roughness: .5 } }); g.add(nm);
      const water = new TH.Mesh(waterG, waterM); water.rotation.x = -Math.PI / 2; water.position.y = WY; water.renderOrder = 2; g.add(water);
      // aro donde se atrapa
      const ring = new TH.Mesh(new TH.TorusGeometry(.62, .07, 8, 28), new TH.MeshStandardMaterial({ color: col(i), emissive: col(i), emissiveIntensity: .6 })); const rp = posAt(i, 1); ring.position.copy(rp).setY(rp.y - .15); ring.rotation.x = ang; sc.add(ring);
      // tacita de porcelana con tsuyu, cebollín y jengibre, sobre bandeja de madera y un tocón de bambú
      const bowl = new TH.Group(); bowl.position.set(lane(i) + .8, .74, ZC + 2.3); sc.add(bowl);
      const stump = mesh(new TH.CylinderGeometry(.17, .2, .74, 16), pipeMats[0], lane(i) + .8, .37, ZC + 2.3); sc.add(stump); const sk = mesh(new TH.TorusGeometry(.18, .028, 6, 18), M(0x4c7f2a, { roughness: .5 }), lane(i) + .8, .4, ZC + 2.3); sk.rotation.x = Math.PI / 2; sc.add(sk);
      const tray = mesh(new TH.CylinderGeometry(.4, .38, .05, 28), new TH.MeshStandardMaterial({ map: woodTex(), roughness: .55 }), 0, .025, 0); bowl.add(tray); const lip = mesh(new TH.TorusGeometry(.39, .018, 6, 28), M(0x8a5a2e, { roughness: .5 }), 0, .05, 0); lip.rotation.x = Math.PI / 2; bowl.add(lip);
      const choko = mesh(lathe([[0, 0], [.12, 0], [.13, .025], [.15, .045], [.2, .14], [.225, .24], [.235, .28], [.226, .292], [.212, .278], [.19, .16], [.13, .07], [0, .06]]), new TH.MeshStandardMaterial({ map: chokoTex(), roughness: .18 }), -.06, .05, 0); bowl.add(choko);
      const tsuyu = new TH.Mesh(new TH.CircleGeometry(.2, 24), new TH.MeshStandardMaterial({ color: 0x3a1c0a, roughness: .06, metalness: .1 })); tsuyu.rotation.x = -Math.PI / 2; tsuyu.position.set(-.06, .28, 0); bowl.add(tsuyu);
      for (let k = 0; k < 6; k++) { const ng = new TH.Mesh(new TH.TorusGeometry(.022, .009, 4, 10), M(k % 2 ? 0x8ac84a : 0xd8f0a8, { roughness: .5 })); ng.rotation.x = -Math.PI / 2; ng.position.set(-.06 + rnd(-.12, .12), .285, rnd(-.12, .12)); bowl.add(ng); }
      const gin = mesh(blobGeo(i + 3, 1, .25, -.2), M(0xf2d27a, { roughness: .8, flatShading: true }), .22, .08, -.12); gin.scale.set(.09, .07, .09); bowl.add(gin);
      // palillos de descanso sobre su hashioki
      const rest = mesh(new TH.CylinderGeometry(.025, .025, .14, 8), M(0x3a6aa8, { roughness: .2 }), .22, .075, .12); rest.rotation.x = Math.PI / 2; bowl.add(rest);
      [-.025, .025].forEach(dx => { const c = mesh(new TH.CylinderGeometry(.007, .013, .56, 8), new TH.MeshStandardMaterial({ map: woodTex(), color: 0xe8c890, roughness: .5 }), .22 + dx, .1, .05); c.rotation.set(Math.PI / 2, 0, -.15); c.rotation.order = 'YXZ'; c.rotation.y = Math.PI / 2 - .2; bowl.add(c); });
      // palillos de atrapar: bambú lijado, punta fina y banda laqueada
      const chop = new TH.Group(); [-.05, .05].forEach(x => { const c = mesh(new TH.CylinderGeometry(.012, .026, 1.1, 8), new TH.MeshStandardMaterial({ map: woodTex(), color: 0xf0d8a8, roughness: .45 }), x, 0, 0); c.rotation.x = Math.PI / 2; chop.add(c); const bd = mesh(new TH.CylinderGeometry(.027, .027, .2, 8), M(0xb01818, { roughness: .25 }), x, 0, .38); bd.rotation.x = Math.PI / 2; chop.add(bd); }); chop.position.copy(rp).add(new TH.Vector3(.55, .5, .6)); sc.add(chop);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(lane(i), 0, ZC + 2.1); mon.rotation.y = Math.PI; sc.add(mon);
      const sign = new TH.Sprite(new TH.SpriteMaterial({ map: badge(1, false), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      sign.position.copy(ring.position); sign.position.y += 1.23;
      sign.renderOrder = 8; sign.visible = false; sc.add(sign);
      P.push({ mon, ring, sign, perfect: 0, chop, bowl, sc: 0, lock: 0, cpu: G.FZ_CPU(S0.pl[i]), plan: [] }); }
    // soportes en tijera: travesaño de bambú a lo ancho por fila, tijeras en los extremos y entre carriles, atadas con cuerda de paja
    { const SB = G.FZ_FX2.B(), hw = n * W / 2, bc = [0x8fa848, 0x9aa850, 0x7e9a3e], rope = [0xc8a462, 0xa88648];
      const pole = (a, b, r, c) => { SB.seg(a, b, r, r, c, 'cyl6'); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], Lp = Math.hypot(...d); for (let s = .9; s < Lp - .2; s += 1.15) { const u = s / Lp, q = [a[0] + d[0] * u, a[1] + d[1] * u, a[2] + d[2] * u], e = .03 / Lp; SB.seg([q[0] - d[0] * e, q[1] - d[1] * e, q[2] - d[2] * e], [q[0] + d[0] * e, q[1] + d[1] * e, q[2] + d[2] * e], r * 1.3, 0, G.FZ_FX2.shade(c, -.1), 'cyl6'); } };
      for (let k = 0; k < 4; k++) { const z = ZC - L * (k + .5) / 4, ya = Y1 + (k + .5) / 4 * (Y0 - Y1), yb = ya - RO - .07, yc = yb - .24, w = Math.max(.55, yc * .3);
        pole([-hw - .5, yb, z], [hw + .5, yb, z], .07, bc[k % 3]);
        for (let m = 0; m <= n; m++) { const x = -hw + m * W, e = (yc + .45) / yc; [-1, 1].forEach(sd => pole([x, 0, z - sd * w], [x, yc * e, z - sd * w + sd * w * e], .06, bc[(m + k + (sd > 0 ? 1 : 0)) % 3]));
          const be = Math.PI / 2 - Math.atan2(w, yc); [-1, 1].forEach((sd, q) => SB.add('tor', x, yc, z, .2, .2, .35, rope[q], 0, -sd * be)); SB.add('tor', x, yb, z, .2, .2, .2, rope[1], Math.PI / 2); }
        for (let i = 0; i < n; i++) [-1, 1].forEach(sd => { SB.add('tor', lane(i) + sd * .34, yb + .02, z, .18, .18, .18, rope[0], Math.PI / 2, .3 * sd); }); }
      sc.add(SB.mesh({ noise: .06, m: { roughness: .55 } })); }
    // fideos sōmen: manojo de hilos finos y ondulados (geometría compartida)
    const NG = [0, 1, 2].map(sd => mergeG([...Array(13)].map((_, s) => { const ox = rnd(-.1, .1), oy = rnd(-.035, .05), ph = rnd(0, 6.28), am = rnd(.012, .035), Ln = rnd(.7, .98), pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push(new TH.Vector3(ox * (1 - Math.abs(u - .5) * .6) + Math.sin(u * 7 + ph) * am, oy + Math.cos(u * 5 + ph) * am * .6, (u - .5) * Ln)); } return tubeGeo(pts, .019, 5); })));
    // chile curvo que se adelgaza hasta la punta, con su cáliz verde
    const chiPts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; chiPts.push(new TH.Vector3(u * u * .09, Math.sin(u * Math.PI) * .035, (u - .5) * .62)); }
    const GC = { chi: tubeGeo(chiPts, (u) => .085 * Math.pow(1 - u, .55) * Math.min(1, .45 + u * 5), 10), cal: new TH.ConeGeometry(.09, .07, 8), stem: new TH.CylinderGeometry(.014, .02, .14, 6), was: blobGeo(4.2, 2, .2, -.12), leaf: new TH.IcosahedronGeometry(.05, 0) };
    const MC = { men: new TH.MeshStandardMaterial({ color: 0xfffbf0, roughness: .28, emissive: 0x282820 }), oro: new TH.MeshStandardMaterial({ color: 0xffb0d0, roughness: .28, emissive: 0xff6aa8, emissiveIntensity: .35 }), dot: new TH.MeshStandardMaterial({ color: 0xffd45a, metalness: .9, roughness: .2, emissive: 0xffaa00, emissiveIntensity: .7, flatShading: true }), chi: new TH.MeshStandardMaterial({ color: 0xe0200f, roughness: .22 }), stem: M(0x3a7a22, { roughness: .6 }), was: new TH.MeshStandardMaterial({ color: 0x8cc448, roughness: .85, flatShading: true }) };
    const sm = (g, m, x = 0, y = 0, z = 0) => { const o = new TH.Mesh(g, m); o.position.set(x, y, z); return o; };
    const makeItem = (type) => { const g = new TH.Group(); if (type === 'men' || type === 'oro') { g.add(sm(NG[ri(3)], MC[type])); if (type === 'oro') for (let k = 0; k < 3; k++) { const f = sm(GC.leaf, MC.dot, rnd(-.08, .08), .07, (k - 1) * .22); f.scale.set(1, .35, 1); f.rotation.set(rnd(0, 3), rnd(0, 3), 0); g.add(f); } }
      else if (type === 'chile') { g.add(sm(GC.chi, MC.chi)); const c = sm(GC.cal, MC.stem, 0, 0, -.32); c.rotation.x = -Math.PI / 2; g.add(c); const s2 = sm(GC.stem, MC.stem, 0, .02, -.39); s2.rotation.x = -Math.PI / 2 + .5; g.add(s2); }
      else { const w = sm(GC.was, MC.was); w.scale.set(.42, .3, .42); g.add(w); } return g; };
    const tg = F.tags(st, P.map(p => p.mon)); const view = () => { const cf = F.camFor(st, n, W, 5); if (S3on()) st.look(new TH.Vector3(0, 2.4, -4.6), cf.d + 3, cf.h + 3.2); else st.look(new TH.Vector3(0, 1.2, -3.2), cf.d + 1.5, cf.h + 6); }; view();
    // la misma secuencia para todos (justo)
    const D = 30 /* ritmo: antes 40 */, items = []; let t = 1.2; while (t < D - 3) { const r = Math.random(), type = r < .14 ? 'chile' : r < .24 ? 'wasabi' : r < .3 ? 'oro' : 'men'; const travel = 2.7 - (t / D) * 1.1; items.push({ t0: t, arr: t + travel, type }); t += rnd(.75, 1.35) - (t / D) * .3; }
    const LANES = P.map(() => items.map(it => ({ ...it, obj: null, done: false })));
    const tap = (i, tt) => { const p = P[i]; if (p.lock > tt) return; p.chop.rotation.z = .5; setTimeout(() => { p.chop.rotation.z = 0; }, 120);
      const L2 = LANES[i]; let best = null, bd = 9; L2.forEach(it => { if (it.done || !it.obj) return; const d = Math.abs(tt - it.arr); if (d < bd) { bd = d; best = it; } });
      if (!best || bd > CATCH) { p.lock = tt + .35; C.sfx.bump && C.sfx.bump(); pop(st, sc, p.ring.position.clone().add(new TH.Vector3(0, 1, 0)), '¡Uy!', '#ddd'); return; }
      best.done = true; p.sign.visible = false; const at = best.obj.position.clone(); const o = best.obj;
      if (best.type === 'chile' || best.type === 'wasabi') { p.sc -= 2; p.lock = tt + .9; sc.remove(o); st.burst(p.mon.position.clone().setY(1.8), best.type === 'chile' ? ['#ff3a1a', '#ffb31a'] : ['#8fd14a', '#e8ffb0'], 30, { spd: 4 }); pop(st, sc, at.setY(at.y + 1), best.type === 'chile' ? '¡PICA! -2' : '¡WASABI! -2', '#ff6a5a'); act(p.mon, 'fall', 1.2); p.mon.userData.hitK = 1; C.tone(220, 0, .3, 'sawtooth', .06, 120); return; }
      const precise = bd < PERFECT, gold = best.type === 'oro', gain = value(best.type, precise);
      p.sc += gain;
      if (precise) p.perfect++;
      const label = gold ? (precise ? '¡Oro perfecto!' : 'Oro') : precise ? '¡Perfecto!' : '';
      pop(st, sc, at.clone().setY(at.y + 1), (label ? label + ' ' : '') + '+' + gain, gold ? '#ffd45a' : precise ? '#7fffb0' : '#fff');
      C.tone(gold ? 1320 : 880 + gain * 200, 0, .12, 'sine', .08);
      if (precise) C.tone(1760, .065, .1, 'sine', .045);
      if (gold && C.sfx.coin) C.sfx.coin(2);
      const to = p.bowl.position.clone().setY(1.2); st.tween(380, (k) => { o.position.lerpVectors(at, to, k); o.position.y += Math.sin(k * Math.PI) * 1; o.scale.setScalar(1 - k * .4); }).then(() => sc.remove(o)); act(p.mon, 'cheer', .8); };
    const off = C.pads(S0.pl, 'tap', (i) => tap(i, tNow)); let tNow = 0;
    P.forEach((p, i) => { if (p.cpu) p.plan = items.map(it => ({ at: it.arr + (it.type === 'men' || it.type === 'oro' ? (Math.random() < G.FZ_P(p.cpu, .84) ? rnd(-.09, .09) : 99) : (Math.random() < G.FZ_P(p.cpu, .1) ? rnd(-.05, .05) : 99)) })).filter(q => q.at < 90).sort((a, b) => a.at - b.at); });
    await C.countdown(); const ck = F.clock(D);
    await F.runLoop(st, (tt, dt) => { tNow = tt; ck.set(tt); WU.uT.value = tt;
      LANES.forEach((L2, i) => {
        const p = P[i]; p.sign.visible = false;
        L2.forEach(it => { if (it.done) return; const u = (tt - it.t0) / (it.arr - it.t0); if (u < 0) return; if (!it.obj) { it.obj = makeItem(it.type); sc.add(it.obj); }
          const delta = Math.abs(tt - it.arr);
          if (delta <= CATCH && p.lock <= tt) {
            const precise = delta < PERFECT && (it.type === 'men' || it.type === 'oro');
            p.sign.material.map = badge(value(it.type, precise), precise);
            p.sign.scale.set(precise ? 1.38 : 1.16, precise ? .69 : .58, 1);
            p.sign.visible = true;
          }
          if (u <= 1.35) { const pp = posAt(i, Math.min(u, 1)); if (u > 1) { pp.z += (u - 1) * 3.2; pp.y -= (u - 1) * 2; } it.obj.position.copy(pp); it.obj.position.y -= .2; it.obj.rotation.x = ang; it.obj.rotation.z += dt * (it.type === 'men' || it.type === 'oro' ? .8 : 2); } else { it.done = true; sc.remove(it.obj); } });
        p.ring.scale.setScalar(1 + .08 * Math.sin(tt * 8)); if (p.cpu) while (p.plan.length && p.plan[0].at <= tt) { p.plan.shift(); tap(i, tt); }
        const score = p.sc + '/' + p.perfect;
        if (p.last !== score) {
          p.last = score;
          tg.set(i, `<b>${p.sc}</b> · <svg width=".65em" height=".8em" viewBox="0 0 12 16"><path fill="#ffdc73" stroke="#493216" d="M6 1 11 8 6 15 1 8Z"/></svg> ${p.perfect}`);
        } }); tg.place(); return tt >= D; });
    off(); ck.rm(); tg.rm();
    P.forEach(p => { sc.remove(p.sign); p.sign.material.dispose(); });
    Object.values(labels).forEach(map => map.dispose());
    await sleep(500); S0.lastScores = P.map(p => p.sc);
    // La clasificación conserva los empates completos. Ninguna cantidad de
    // capturas perfectas puede superar un punto de diferencia.
    const order = F.rankBy(n, i => P[i].sc * (items.length + 1) + P[i].perfect); const w = P[order[0]]; act(w.mon, 'jump', 2); st.confetti(w.mon.position.clone().setY(2.5), 60); C.sfx.fan(); await sleep(1400); return order; } };

// ===================== Yukigassen: guerra de bolas de nieve =====================
// Yukigassen: aldea de Shirakawa-gō en la hora azul, con ventanas encendidas, cedros nevados y montañas blancas
const gassho2 = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), Wn = FX2.B(), wins = [], th = 0x8a6a40, wood = 0x4a3020, pl = 0xf2ece0, A = 1.05, E = 2.3, Y0 = 2.3, RH = E * Math.tan(A);
  B.add('box', 0, .15, 0, 4.6, .3, 3.6, 0x8a8a90).add('box', 0, 1.25, 0, 4.2, 2, 3.2, wood);
  for (let k = 0; k < 3; k++) { B.add('box', -1.3 + k * 1.3, 1.25, 1.62, 1.05, 1.6, .05, pl); Wn.add('box', -1.3 + k * 1.3, 1.35, 1.66, .7, .55, .04, 0xffc870); wins.push([-1.3 + k * 1.3, 1.35, 1.8]); }
  [-1, 1].forEach(sd => { const L = E / Math.cos(A); B.add('box', 0, Y0 + RH / 2, sd * E / 2, 5.4, .6, L + .5, th, 0, sd * A); const nx = Math.cos(A), ny = Math.sin(A); B.add('box', 0, Y0 + RH / 2 + ny * .0 + .36 * Math.cos(A), sd * (E / 2 + .36 * Math.sin(A)), 5.55, .26, L + .55, 0xf8faff, 0, sd * A); });
  B.add('box', 0, Y0 + RH + .15, 0, 5.6, .3, .5, 0xf8faff);
  [-1, 1].forEach(sx => { for (let r = 0; r < 4; r++) { const y = Y0 + .4 + r * RH / 4.2, w = (E * 2 - .2) * (1 - (r + .5) / 4.4); B.add('box', sx * 2.12, y, 0, .08, RH / 4.4, w, r % 2 ? pl : wood); if (r < 3) { Wn.add('box', sx * 2.17, y, 0, .04, .32, Math.min(.9, w * .4), 0xffc870); wins.push([sx * 2.3, y, 0]); } } });
  const g = new TH.Group(); g.add(B.mesh({ noise: .06 })); g.add(Wn.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true, color: new TH.Color(1.5, 1.35, 1.1) }) })); g.userData.wins = wins; return g; };
const snowyCedar = () => { const TH = T(), FX2 = G.FZ_FX2, FX = G.FZ_FX, B = FX2.B(); B.seg([0, 0, 0], [0, 1.1, 0], .16, 0, 0x4a3020);
  for (let k = 0; k < 5; k++) { const r = 1.45 - k * .25, y = .9 + k * .62; B.add('cone', rnd(-.04, .04), y, rnd(-.04, .04), r * 2, 1.05, r * 2, FX2.shade(0x24503e, k * .02), rnd(0, 6)).add('cone', rnd(-.06, .06), y + .2, rnd(-.06, .06), r * 1.75, .62, r * 1.75, 0xf4f7ff, rnd(0, 6)); }
  const g = new TH.Group(); g.add(B.mesh({ ao: true, ao0: .7, mat: FX ? FX.vmat('snowcedar3', { flatShading: true, roughness: .85 }, .015) : null })); return g; };
const yukiDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low();
  S3.light(sc, { sky: '#a8b8ff', ground: '#6a70a8', hemi: .95, sunC: '#ffc49a', sun: 1.55, fog: ['#8a9ad0', 34, 150] });
  S3.sky(st, sc, { top: '#16245e', mid: '#4d63ae', hor: '#f2b0b0', low: '#9fb0dc', sun: [.2, .04, -1], sunC: '#ffb890', halo: 1.3, disc: 0, stars: .6, clouds: .4, cloud: '#c8b8d8', cloudS: '#4a4a7a' });
  S3.ranges(sc, { haze: '#a8b4e0', sunA: -1.4, layers: [{ r: 230, h: 64, col: '#7a86c0', rim: '#f4dcea', snow: .35, snowC: '#f4f0ff', seed: 1.9, mist: .55 }, { r: 160, h: 36, col: '#5a68a8', rim: '#d8c8e8', snow: .5, seed: 4.6, mist: .5 }] });
  S3.mist(sc, { r: 120, h: 14, col: '#c8d0f0', a: .5 });
  const L = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + .2, r = rnd(20, 25), h = gassho2(); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); h.rotation.y = -a - Math.PI / 2; h.scale.setScalar(1.05); sc.add(h); h.updateMatrixWorld(true);
    h.userData.wins.forEach(w => { const v = new TH.Vector3(...w).applyMatrix4(h.matrixWorld); L.push([v.x, v.y, v.z, '#ffb860']); }); }
  S3.glows(st, sc, L, { size: 2.2, a: .5 });
  const sk = (x, z) => Math.hypot(x, z) < 11.5 || Math.hypot(x + 13.2, z + 3.5) < 3 || Math.hypot(x - 13, z + 5.5) < 3 || Math.hypot(x + 9, z + 15) < 3 || L.some(p => Math.hypot(p[0] - x, p[2] - z) < 3.2);
  S3.grove(sc, snowyCedar, S3.ring(low ? 26 : 44, 12, 36, { skip: sk, gap: 2.2, s: [1, 1.7] }), { variants: 3, cast: true });
  const lp = []; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; lp.push([Math.cos(a) * 10.5, 1.25, Math.sin(a) * 10.5, '#ffc070']); }
  const LB = FX2.B(); lp.forEach(p => LB.add('box', p[0], p[1], p[2], .5, .36, .5, 0xffc070)); sc.add(LB.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true, color: new TH.Color(1.6, 1.3, .9) }) }));
  // kamakura: iglús de nieve con una vela adentro
  const KB = FX2.B(), KL = FX2.B(); [[-13.2, -3.5], [13, -5.5], [-9, -15]].forEach(([x, z]) => { const ry = Math.atan2(-x, -z); KB.add('hemi', x, 0, z, 3.4, 3, 3.4, 0xf2f5ff, ry); KB.add('cyl12', x + Math.sin(ry) * 1.55, .55, z + Math.cos(ry) * 1.55, 1.3, 1.1, .5, 0xe8ecfa, ry, Math.PI / 2);
    KL.add('cyl12', x + Math.sin(ry) * 1.62, .52, z + Math.cos(ry) * 1.62, 1.0, .9, .05, 0xffa850, ry, Math.PI / 2); lp.push([x + Math.sin(ry) * 1.9, .7, z + Math.cos(ry) * 1.9, '#ff9a40']); });
  sc.add(KB.mesh({ noise: .02 })); sc.add(KL.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true, color: new TH.Color(1.4, 1.1, .8) }) }));
  S3.glows(st, sc, lp, { size: 4.5, a: .75 }); S3.pools(sc, lp.map(p => [p[0], 4.6, p[2], '#ff8a30', .4]));
  S3.motes(st, sc, { kind: 'snow', n: low ? 220 : 380, box: [0, 7, 0, 44, 14, 44], cols: ['#ffffff', '#eef4ff'], size: .13, fall: 1.1, wind: .25, sway: .5 })
  // copos grandes y lentos cerca de la arena
  S3.motes(st, sc, { kind: 'snow', n: low ? 70 : 130, box: [0, 5, 1, 24, 10, 22], cols: ['#ffffff', '#f4f8ff'], size: .24, fall: .7, wind: .3, sway: .8 }); };

MINI.yukigassen = { n: 'Yukigassen: Guerra de Nieve', e: '☃️', get noDress() { return S3on(); }, d: 'Guerra de bolas de nieve en la aldea nevada. Tu mira está en la nieve, de tu color, y la línea punteada es el camino exacto de la bola. Mantén ❄️ y la mira recorre a los rivales (se frena sobre cada uno); suéltalo cuando esté sobre quien quieras. Toque corto = lanzas a donde ya apuntabas. Si te lanzan verás ⚠️: ¡agáchate 🛡️ detrás de tu muro! Cada golpe vale un punto.', how: () => '🛡️ agáchate · mantén ❄️ apunta, suelta lanza',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fb8ff', '#dfeaff', '#ffffff'); st.setScene(sc); sc.fog.near = 30; sc.fog.far = 90; const n = S0.pl.length;
    const snow = M(0xf4f8ff, { roughness: .9 }); const snowT = C.canvasTex(256, 256, (g) => { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 90; k++) { const r = rnd(8, 40); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(170,195,240,.35)'); gr.addColorStop(1, 'rgba(170,195,240,0)'); g.save(); g.translate(rnd(0, 256), rnd(0, 256)); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } }); snowT.wrapS = snowT.wrapT = TH.RepeatWrapping; snowT.repeat.set(14, 14); const fl = new TH.Mesh(new TH.CircleGeometry(80, 48), M(0xffffff, { map: snowT, roughness: .95 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
    // aldea con casas de techo de paja muy inclinado cubiertas de nieve, pinos y faroles nevados
    const gassho = () => { const g = new TH.Group(); g.add(mesh(new TH.BoxGeometry(4, 2, 3), M(0x6b4a2a), 0, 1, 0)); const rf = mesh(new TH.ConeGeometry(3.4, 5, 4), M(0x9a7a4a, { flatShading: true }), 0, 4.4, 0); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .65); g.add(rf); const sn = mesh(new TH.ConeGeometry(3.5, 4.2, 4), snow, 0, 4.9, 0); sn.rotation.y = Math.PI / 4; sn.scale.set(1.02, 1, .68); g.add(sn); for (let k = 0; k < 3; k++) g.add(mesh(new TH.BoxGeometry(.6, .5, .05), M(0xffd98a, { emissive: 0xffa040, emissiveIntensity: .7 }), -1.2 + k * 1.2, 1.1, 1.53)); return g; };
    const fancy = S3on(); if (fancy) yukiDeco(st, sc);
    if (!fancy) for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + .2, r = rnd(20, 26), h = gassho(); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); h.rotation.y = -a - Math.PI / 2; sc.add(h); }
    if (!fancy) for (let k = 0; k < 30; k++) { const a = rnd(0, 6.28), r = rnd(12, 30), g = G.FZ_PARTS.pine(rnd(1, 1.6)); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); sc.add(g); const cap = mesh(new TH.ConeGeometry(.9 * g.scale.x, .6, 8), snow, g.position.x, 3.3 * g.scale.x, g.position.z); sc.add(cap); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, L2 = G.FZ_PARTS.lanternStone(1.1); L2.position.set(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5); sc.add(L2); sc.add(mesh(new TH.SphereGeometry(.45, 10, 6, 0, 6.3, 0, 1.4), snow, L2.position.x, 1.75, L2.position.z)); }
    // copos de nieve
    const flakes = []; if (!fancy) for (let k = 0; k < 140; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .85, depthWrite: false })); s.scale.setScalar(rnd(.12, .25)); s.position.set(rnd(-18, 18), rnd(0, 14), rnd(-18, 18)); sc.add(s); flakes.push(s); }
    // jugadores en círculo, cada uno detrás de su muro de nieve
    // El escudo coincide con el plano del muro, incluso en disparos diagonales.
    // Un solo dibujo compartido, translúcido para no ocultar la cara ni la mira.
    const frost = C.canvasTex(256, 192, g => {
      const light = g.createLinearGradient(0, 0, 0, 192);
      light.addColorStop(0, '#baffff99'); light.addColorStop(.45, '#5bbaff33'); light.addColorStop(1, '#caefffcc');
      g.beginPath(); g.moveTo(128, 5); g.lineTo(220, 19); g.lineTo(250, 46);
      g.lineTo(250, 154); g.lineTo(210, 190); g.lineTo(46, 190); g.lineTo(6, 154);
      g.lineTo(6, 46); g.lineTo(36, 19); g.closePath();
      g.fillStyle = light; g.fill(); g.lineJoin = 'round';
      g.lineWidth = 9; g.strokeStyle = '#419cdf'; g.stroke();
      g.lineWidth = 4; g.strokeStyle = '#e1ffff'; g.stroke();
      g.translate(128, 65); g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 34);
        g.moveTo(-9, 23); g.lineTo(0, 15); g.lineTo(9, 23); g.stroke();
      }
    });
    const pane = new TH.PlaneGeometry(3.4, 2.55);
    pane.translate(0, 1.275, 0);
    const R = n === 2 ? 5.5 : 6.2, P = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R, z = Math.sin(a) * R; const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(x, 0, z); mon.rotation.y = Math.atan2(-x, -z); sc.add(mon);
      // muro premium (2026-12-19): bloques de nieve compactada, capa suave encima, montón de bolas, banderita y huellas
      const wall = new TH.Group(), WB = G.FZ_FX2.B(), sn = [0xeef3ff, 0xe2e9fa, 0xf6f8ff, 0xe8eefc];
      [[-.86, .56], [-.29, .58], [.29, .56], [.86, .58]].forEach(([x, w], k) => WB.add(brick(k + i), x + rnd(-.03, .03), .2, rnd(-.04, .04), w, rnd(.38, .43), rnd(.7, .8), sn[k % 4], rnd(-.07, .07), 0, rnd(-.03, .03)));
      [[-1.0, .32], [-.58, .54], [0, .56], [.58, .54], [1.0, .32]].forEach(([x, w], k) => WB.add(brick(k + i + 1), x + rnd(-.03, .03), .57, rnd(-.03, .03), w, rnd(.33, .38), rnd(.64, .72), sn[(k + 2) % 4], rnd(-.08, .08), 0, rnd(-.04, .04)));
      WB.add(blobGeo(i * 1.7 + .5, 2, .16, -.2), 0, .78, 0, 2.5, .3, .9, 0xfbfcff);
      for (let k = 0; k < 5; k++) WB.add(blobGeo(k + i, 1, .25, -.2), -1 + k * .5 + rnd(-.1, .1), .86, rnd(-.15, .15), rnd(.3, .5), rnd(.12, .2), rnd(.3, .45), 0xffffff, rnd(0, 6));
      [-1, 1].forEach(sd => WB.add(blobGeo(i + sd + 3, 2, .2, -.1), 0, .02, sd * .45, 2.9, .32, .6, 0xf2f6ff));
      // montón de bolas de nieve listas, al lado de quien lanza
      [[.95, .14, -.62], [1.27, .14, -.62], [1.11, .14, -.9], [1.11, .38, -.71], [.78, .13, -.95]].forEach(([x, y, z], k) => WB.add(blobGeo(k * 1.3 + i, 2, .09, -.42), x, y, z, .3, .3, .3, k % 2 ? 0xf8faff : 0xeef3ff, rnd(0, 6)));
      WB.add('cyl6', 1.18, .95, .12, .05, 1.9, .05, 0x8a6a40); WB.add('sph', 1.18, 1.92, .12, .08, .08, .08, 0xe8c050);
      const wm = WB.mesh({ noise: .05, m: { roughness: .62 } }); wall.add(wm);
      // banderita del color del jugador (ondea con el viento)
      const fc = X().COLS[i], ftex = X().canvasTex(128, 96, (g, w, h) => { g.fillStyle = fc; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.25, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.globalAlpha = .12; for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? '#fff' : '#000'; g.fillRect(0, y, w, 1); } g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 7, w, 7); g.fillRect(0, 0, w, 4);
        g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.translate(w * .55, h / 2); for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28); g.moveTo(0, -16); g.lineTo(-8, -24); g.moveTo(0, -16); g.lineTo(8, -24); g.stroke(); } });
      const flagG = new TH.PlaneGeometry(.62, .4, 8, 3); flagG.translate(.31, 0, 0); const flag = new TH.Mesh(flagG, new TH.MeshStandardMaterial({ map: ftex, side: 2, roughness: .8 })); flag.position.set(1.2, 1.68, .12); flag.castShadow = true; flag.userData.x0 = Float32Array.from(flagG.attributes.position.array); wall.add(flag); wall.userData.flag = flag;
      // huellas en la nieve detrás del muro
      const prints = new TH.Mesh(new TH.PlaneGeometry(1.8, 3.4), new TH.MeshBasicMaterial({ map: footTex(), transparent: true, depthWrite: false, opacity: .9 })); prints.rotation.x = -Math.PI / 2; prints.position.set(.25, .02, -2.6); wall.add(prints);
      wall.position.set(Math.cos(a) * (R - 1.25), 0, Math.sin(a) * (R - 1.25)); wall.rotation.y = mon.rotation.y; sc.add(wall);
      const ring = new TH.Mesh(new TH.RingGeometry(.55, .75, 28), new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .85 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .03, z); sc.add(ring);
      const shield = new TH.Mesh(pane, new TH.MeshBasicMaterial({
        map: frost, side: TH.DoubleSide, transparent: true, depthWrite: false, toneMapped: false
      }));
      shield.position.y = .74; shield.visible = false; wall.add(shield);
      mon.rotation.reorder('YXZ'); // la inclinación sigue el frente de cada jugador
      P.push({ mon, wall, shield, cover: 0, flash: 0, a, sc: 0, got: 0, duck: 0, dcd: 0, stun: 0, rel: 0, aim: 0, aimT: rnd(0, .9), warn: 0, cpu: G.FZ_CPU(S0.pl[i]), next: rnd(.8, 1.6), react: 0 }); }
    // ===== Puntería visible (2026-12-18, Mario: «no se entiende para dónde va la bola») =====
    // Cada quien tiene su mira en el suelo (de su color) y una línea punteada que es EXACTAMENTE el camino de la bola.
    // MANTÉN ❄️: la mira recorre a los rivales (se frena sobre cada uno); SUELTA: la bola sale justo por esa línea.
    // Toque corto = lanza a donde ya apuntabas. Si la mira no está sobre nadie, la bola cae en la nieve (fallaste).
    const TAU = Math.PI * 2, wrap = (x) => ((x % TAU) + TAU) % TAU, HIT = 1.2, ND = 18;
    const others = (i) => P.map((q, j) => j).filter(j => j !== i);
    const ptAt = (p, ang, v) => (v || new TH.Vector3()).set(Math.cos(p.a + ang) * R, .06, Math.sin(p.a + ang) * R);
    const lockOf = (i) => { const p = P[i]; let best = -1, bd = HIT; p.rr.forEach(r => { const d = 2 * R * Math.sin(Math.abs(p.ang - r.d) / 2); if (d < bd) { bd = d; best = r.j; } }); return best; };
    const dotG = new TH.SphereGeometry(.075, 8, 6), ringG = new TH.RingGeometry(.62, .8, 32), ring2G = new TH.RingGeometry(.2, .3, 20), tickG = new TH.BoxGeometry(.1, .02, .34);
    P.forEach((p, i) => { p.rr = others(i).map(j => ({ j, d: wrap(P[j].a - p.a) })).sort((x, y) => x.d - y.d); p.lo = p.rr[0].d - .42; p.hi = p.rr[p.rr.length - 1].d + .42;
      p.ang = p.rr[Math.floor((p.rr.length - 1) / 2)].d; p.dir = 1; p.hold = false; p.holdT = 0; p.queue = 0; p.lock = -1; p.hum = !p.cpu;
      const mat = new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .9, depthWrite: false }), white = new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false });
      const ret = new TH.Group(); const r1 = new TH.Mesh(ringG, mat); r1.rotation.x = -Math.PI / 2; ret.add(r1); const r2 = new TH.Mesh(ring2G, white); r2.rotation.x = -Math.PI / 2; r2.position.y = .01; ret.add(r2);
      for (let k = 0; k < 4; k++) { const t = new TH.Mesh(tickG, white), aa = k * Math.PI / 2; t.position.set(Math.cos(aa) * .98, .01, Math.sin(aa) * .98); t.rotation.y = -aa + Math.PI / 2; ret.add(t); }
      ret.renderOrder = 3; sc.add(ret); p.ret = ret; p.mat = mat;
      p.dots = []; for (let k = 1; k < ND; k++) { const d = new TH.Mesh(dotG, mat); d.renderOrder = 3; d.scale.setScalar(p.hum ? 1.45 : .8); sc.add(d); p.dots.push(d); }
      // flecha encima del rival cuando la mira está fija en él
      p.arrow = new TH.Mesh(new TH.ConeGeometry(.24, .55, 4), new TH.MeshBasicMaterial({ color: col(i) })); p.arrow.rotation.x = Math.PI; p.arrow.visible = false; sc.add(p.arrow); });
    // camino de la bola: el mismo para la línea punteada y para el vuelo
    const path = (from, to, u, out) => { const h = .9 + from.distanceTo(to) * .17; return out.lerpVectors(from, to, u).setY(from.y + (to.y - from.y) * u + Math.sin(u * Math.PI) * h); };
    const shot = (i) => { const p = P[i], from = p.mon.position.clone().setY(1.5), j = lockOf(i); let to;
      if (j >= 0) to = P[j].mon.position.clone().setY(1.3); else to = ptAt(p, p.ang).setY(.15); return { from, to, j }; };
    { const kk = Math.max(1, .62 / (st.cam.aspect || 1)); st.look(new TH.Vector3(0, .5, -.8), (st.portrait ? 14 : 15.5) * kk, 10 * kk); }
    const tg = F.tags(st, P.map(p => p.mon)); const balls = [], tmp = new TH.Vector3();
    // bola de nieve premium: forma un poco irregular, cristalitos que brillan y estela de polvo de nieve
    const ballG = blobGeo(2.7, 2, .1, -1), ballM = new TH.MeshStandardMaterial({ map: snowTex(), color: 0xffffff, roughness: .5, emissive: 0x1c2438, flatShading: true }), trailM = new TH.SpriteMaterial({ map: st.glow, color: 0xe6f0ff, transparent: true, opacity: .55, depthWrite: false });
    const makeBall = () => { const g = new TH.Group(), b = new TH.Mesh(ballG, ballM); b.scale.setScalar(.42); b.castShadow = true; g.add(b); g.userData.core = b; g.userData.trail = []; for (let k = 1; k <= 7; k++) { const sp = new TH.Sprite(trailM); sp.scale.setScalar(.36 * (1 - k / 9)); g.add(sp); g.userData.trail.push(sp); } return g; };
    const fire = (i) => { const p = P[i]; p.queue = 0; p.rel = .7; const s = shot(i), ball = makeBall(); ball.position.copy(s.from); sc.add(ball); act(p.mon, 'wave', .6); C.tone(520, 0, .1, 'sine', .06);
      // Proyección horizontal sobre la normal del muro. La altura se obtiene de
      // la misma curva que dibuja la guía, sin adelantar el impacto en diagonal.
      let crossing = 1;
      if (s.j >= 0) {
        const wall = P[s.j].wall.position;
        const dx = s.to.x - wall.x, dz = s.to.z - wall.z;
        crossing -= (dx * dx + dz * dz) / ((s.to.x - s.from.x) * dx + (s.to.z - s.from.z) * dz);
      }
      balls.push({ ball, from: s.from, to: s.to, by: i, tgt: s.j, t: 0, dur: .78, crossing });
      if (s.j >= 0) { const q = P[s.j]; q.warn = Math.max(q.warn, .75); if (q.cpu && Math.random() < G.FZ_P(q.cpu, .55)) q.react = rnd(.18, .42); } };
    const release = (i) => { const p = P[i]; if (!p.hold) return; p.hold = false; if (p.stun > 0) return; if (p.rel > 0 || p.duck > 0) p.queue = .6; else fire(i); };
    const input = (i, b, up) => { const p = P[i]; if (b === 0) { if (!up && p.dcd <= 0 && p.stun <= 0) { p.duck = .95; p.dcd = 1.45; C.tone(330, 0, .08, 'triangle', .05); } return; }
      if (up) return release(i); if (p.hold) return; p.hold = true; p.holdT = 0; C.tone(700, 0, .05, 'sine', .03); };
    const off0 = F.pads2(S0.pl, (i, b) => input(i, b, false), ['🛡️', '❄️']);
    // soltar ❄️ = lanzar (pads2 solo avisa al apretar; el control de consola también manda pointerup)
    const hs = S0.pl.map((q, i) => i).filter(i => S0.pl[i].kind === 'human'), box = [...document.querySelectorAll('#fzov .fz-pads')].pop(), pid = {};
    if (box) [...box.querySelectorAll('.fz-pad2')].forEach((el, k) => { const b1 = el.querySelector('button[data-s="1"]'); if (b1 && hs[k] != null) b1.addEventListener('pointerdown', (e) => { pid[e.pointerId] = hs[k]; }); });
    const pu = (e) => { const i = pid[e.pointerId]; if (i == null) return; delete pid[e.pointerId]; input(i, 1, true); };
    const ku = (e) => { const m = { ArrowRight: 0, d: 1 }[e.key]; if (m != null && hs[m] != null) input(hs[m], 1, true); };
    addEventListener('pointerup', pu); addEventListener('pointercancel', pu); addEventListener('keyup', ku);
    const off = () => { off0(); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); removeEventListener('keyup', ku); };
    await C.banner('Mantén ❄️: tu mira recorre a los rivales y la línea muestra por dónde irá la bola<small>Suelta cuando la mira esté sobre alguien · 🛡️ agáchate detrás de tu muro</small>', 2600); await C.countdown(); const D = 28 /* ritmo: antes 35 */, ck = F.clock(D);
    await F.runLoop(st, (tt, dt) => { ck.set(tt);
      P.forEach((p, i) => { const fl3 = p.wall.userData.flag, ga = fl3.geometry.attributes.position, x0 = fl3.userData.x0; for (let k = 0; k < ga.count; k++) { const x = x0[k * 3], y = x0[k * 3 + 1]; ga.setXYZ(k, x, y - x * x * .12, Math.sin(x * 9 - tt * 7 + i) * .05 * (x / .62) + Math.sin(y * 6 + tt * 3) * .01 * x); } ga.needsUpdate = true; fl3.geometry.computeVertexNormals();
        fl3.rotation.y = Math.atan2(st.cam.position.x - p.wall.position.x, st.cam.position.z - p.wall.position.z) - p.wall.rotation.y; });
      flakes.forEach(f => { f.position.y -= dt * 1.4; f.position.x += Math.sin(tt + f.position.z) * dt * .3; if (f.position.y < 0) f.position.y = 14; });
      P.forEach((p, i) => { p.duck -= dt; p.dcd -= dt; p.stun -= dt; p.rel -= dt; p.warn -= dt;
        // compu: escoge rival, mantiene y suelta cerca de él (a veces se pasa y falla)
        if (p.cpu) { if (p.react > 0) { p.react -= dt; if (p.react <= 0) input(i, 0); } p.next -= dt;
          if (!p.hold && p.next <= 0 && p.duck <= 0 && p.stun <= 0) { const r = p.rr[ri(p.rr.length)], good = Math.random() < G.FZ_P(p.cpu, .72), offU = good ? rnd(-.45, .45) : (Math.random() < .5 ? -1 : 1) * rnd(1.5, 2.3);
            p.want = Math.max(p.lo, Math.min(p.hi, r.d + offU / R)); p.dir = p.want >= p.ang ? 1 : -1; input(i, 1); }
          if (p.hold && ((p.want - p.ang) * p.dir <= 0 || p.holdT > 2.6)) { input(i, 1, true); p.next = rnd(.9, 1.7); } }
        if (p.hold) { p.holdT += dt; const sp = (p.hi - p.lo) / 1.7 * (lockOf(i) >= 0 ? .5 : 1); p.ang += p.dir * Math.max(.9, sp) * dt;
          if (p.ang > p.hi) { p.ang = p.hi; p.dir = -1; } if (p.ang < p.lo) { p.ang = p.lo; p.dir = 1; } if (p.holdT > 4) release(i); }
        if (p.queue > 0) { p.queue -= dt; if (p.stun > 0) p.queue = 0; else if (p.rel <= 0 && p.duck <= 0) fire(i); }
        // Repliegue rígido y breve. Conserva la escala de cada modelo y su orientación.
        p.cover = Math.max(0, Math.min(1, p.cover + dt * (p.duck > 0 ? 9 : -6)));
        const lean = p.cover * p.cover * (3 - 2 * p.cover);
        p.mon.position.y = -.19 * lean;
        p.mon.rotation.x = .24 * lean;
        p.flash = Math.max(0, p.flash - dt * 6);
        p.shield.visible = p.cover > 0 || p.flash > 0;
        p.shield.scale.y = .2 + .8 * Math.max(lean, p.flash);
        p.shield.material.opacity = .7 * lean + .3 * p.flash;
        // mira y línea punteada
        const lk = lockOf(i); if (lk !== p.lock) { if (lk >= 0 && p.hum) C.tone(880, 0, .05, 'sine', .035); p.lock = lk; }
        const show = p.hum || p.hold, s = shot(i), on = p.hold ? 1 : .55; p.ret.visible = show; p.ret.position.copy(lk >= 0 ? P[lk].mon.position.clone().setY(.07 + i * .004) : ptAt(p, p.ang)); p.ret.rotation.y = tt * 1.6 * (i % 2 ? -1 : 1);
        p.ret.scale.setScalar(lk >= 0 ? 1.15 + Math.sin(tt * 10) * .08 : .9); p.mat.opacity = ((lk >= 0 ? .95 : .7) * on + (1 - on) * .25) * (p.hum ? 1 : .6);
        p.dots.forEach((dd, k) => { dd.visible = show; if (show) { const u = ((k + 1) / ND + (p.hold ? tt * .6 : 0)) % 1; path(s.from, s.to, u, dd.position); } });
        p.arrow.visible = show && lk >= 0; if (p.arrow.visible) { const q = P[lk].mon.position; const ord = P.filter((pp, ii) => ii < i && pp.lock === lk).length; p.arrow.position.set(q.x + ord * .4, 3.1 + Math.sin(tt * 6 + i) * .12, q.z); }
        tg.set(i, `❄️ ${p.sc}${p.warn > 0 ? ' ⚠️' : ''}${p.stun > 0 ? ' 💫' : ''}`); });
      for (let k = balls.length - 1; k >= 0; k--) { const b = balls[k]; b.t += dt; const u = Math.min(1, b.t / b.dur); path(b.from, b.to, u, b.ball.position); b.ball.userData.core.rotation.x += dt * 9; b.ball.userData.trail.forEach((sp, k) => { path(b.from, b.to, Math.max(0, u - (k + 1) * .028), sp.position).sub(b.ball.position); }); const q = b.tgt >= 0 ? P[b.tgt] : null;
        if (q && !b.chk && u >= b.crossing) {
          b.chk = true;
          // Si la defensa caducó en este cuadro, comprobarla en el instante de cruce.
          if (q.duck + b.t - b.crossing * b.dur > 0) {
            const hit = path(b.from, b.to, b.crossing, b.ball.position);
            st.burst(hit, ['#ffffff', '#a9e9ff'], 18, { spd: 3, size: .35 });
            q.flash = 1; q.shield.visible = true; q.shield.scale.y = 1; q.shield.material.opacity = 1;
            C.tone(200, 0, .1, 'triangle', .06);
            sc.remove(b.ball); balls.splice(k, 1); continue;
          }
        }
        if (u >= 1 && !q) { sc.remove(b.ball); balls.splice(k, 1); st.burst(b.to.clone().setY(.2), ['#ffffff', '#e4ecff'], 16, { spd: 2.2, size: .3 }); C.tone(160, 0, .08, 'triangle', .04); pop(st, sc, b.to.clone().setY(1.4), 'Fallaste', '#cfd8ee'); continue; }
        if (u >= 1) { const to = b.to; sc.remove(b.ball); balls.splice(k, 1); st.burst(to, ['#ffffff', '#cfe0ff'], 26, { spd: 4, size: .4 }); P[b.by].sc++; q.got++; q.stun = .9; act(q.mon, 'fall', .9); q.mon.userData.hitK = 1; C.sfx.bump && C.sfx.bump(); pop(st, sc, to.clone().setY(2.6), '+1', X().COLS[b.by]); } }
      tg.place(); return tt >= D; });
    off(); ck.rm(); tg.rm(); balls.forEach(b => sc.remove(b.ball)); P.forEach(p => { p.mon.position.y = 0; p.mon.rotation.x = 0; p.shield.visible = false; sc.remove(p.ret); p.dots.forEach(d => sc.remove(d)); sc.remove(p.arrow); }); await sleep(400);
    S0.lastScores = P.map(p => p.sc + '/' + p.got); const order = [...Array(n).keys()].sort((a, b) => (P[b].sc - P[a].sc) || (P[a].got - P[b].got)); const w = P[order[0]]; act(w.mon, 'cheer', 2); st.confetti(w.mon.position.clone().setY(2.5), 70); C.sfx.fan(); st.look(w.mon.position.clone(), 6, 4); await sleep(1600); return order; } };
})();
