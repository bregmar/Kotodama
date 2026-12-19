// Kotodama: piezas 3D premium para los premios ¡Suzu-Suzu!, Cucharón Travieso, ¡Lluvia de Mochis! y Omikuji Relámpago (fiesta-minis-premio.js).
// Todo hecho en código (sin emojis): suzu dorado con relieve y cuerda trenzada, shimenawa con shide, saisen-bako, hishaku de bambú,
// chōzubachi de granito con dragón de bronce, medallones de laca, yagura de madera, mochis, koban, castañas con espinas y el mueble de omikuji.
// G.FZ_PPROPS = { suzu, temizu, medal, ladle, yagura, mochi, koban, iga, chochin, omikuji, kujiBox, css }. Cargar ANTES de fiesta-minis-premio.js.
(function () {
const G = K.games = K.games || {};
const T = () => window.THREE, C = () => G.FZK;
const rnd = (a, b) => a + Math.random() * (b - a);
const M = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const tex = (w, h, draw, rep) => { const t = C().canvasTex(w, h, draw); if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
// ---- geometrías propias (el three.js recortado no trae Lathe/Tube) ----
const lathe = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// tubo a lo largo de una lista de puntos [x,y,z]; r puede ser función de u (0..1)
const tube = (P, r, rad = 10, closed = false) => { const TH = T(), V = (a) => new TH.Vector3(a[0], a[1], a[2]), pts = P.map(V), n = pts.length, pos = [], uv = [], idx = [];
  let nrm = new TH.Vector3(0, 0, 1); const tan = new TH.Vector3(), bin = new TH.Vector3();
  for (let i = 0; i < n; i++) { tan.copy(pts[Math.min(n - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); bin.crossVectors(tan, nrm); if (bin.lengthSq() < 1e-6) { nrm = Math.abs(tan.y) < .9 ? new TH.Vector3(0, 1, 0) : new TH.Vector3(1, 0, 0); bin.crossVectors(tan, nrm); } bin.normalize(); nrm.crossVectors(bin, tan).normalize();
    const rr = typeof r === 'function' ? r(i / (n - 1)) : r; for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, c = Math.cos(a) * rr, s = Math.sin(a) * rr; pos.push(pts[i].x + nrm.x * c + bin.x * s, pts[i].y + nrm.y * c + bin.y * s, pts[i].z + nrm.z * c + bin.z * s); uv.push(i / (n - 1), j / rad); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// une varias geometrías (con su transformación) en una sola malla: menos llamadas de dibujo
const merge = (list) => { const TH = T(), pos = [], nor = [], uv = [], idx = []; let off = 0;
  list.forEach(([geo, o]) => { const g = geo.index ? geo : geo; const m = new TH.Object3D(); if (o) { if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) (Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s)); } m.updateMatrix();
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, v = new TH.Vector3(); for (let k = 0; k < P.count; k++) { v.set(P.getX(k), P.getY(k), P.getZ(k)).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); if (N) { v.set(N.getX(k), N.getY(k), N.getZ(k)).transformDirection(m.matrix); nor.push(v.x, v.y, v.z); } else nor.push(0, 1, 0); uv.push(U ? U.getX(k) : 0, U ? U.getY(k) : 0); }
    if (g.index) for (let k = 0; k < g.index.count; k++) idx.push(g.index.getX(k) + off); else for (let k = 0; k < P.count; k++) idx.push(k + off); off += P.count; geo.dispose(); });
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return g; };
// ---- texturas compartidas (se crean una vez) ----
const TX = {}; const tx = (k, f) => TX[k] || (TX[k] = f());
const woodTex = (base = '#7a4a26', dark = '#4a2a12') => tx('wood' + base, () => tex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let k = 0; k < 70; k++) { g.strokeStyle = `rgba(${k % 3 ? '40,20,8' : '255,220,170'},${k % 3 ? .18 : .06})`; g.lineWidth = rnd(1, 3); g.beginPath(); const x0 = rnd(0, W); for (let y = 0; y <= H; y += 8) g.lineTo(x0 + Math.sin(y * .05 + k) * 6 + Math.sin(y * .013 + k * 2) * 10, y); g.stroke(); }
  g.fillStyle = dark; for (let k = 0; k < 3; k++) { g.globalAlpha = .35; g.beginPath(); g.ellipse(rnd(20, W - 20), rnd(20, H - 20), 4, 12, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }));
const stoneTex = () => tx('stone', () => tex(256, 256, (g, W, H) => { g.fillStyle = '#8d8a84'; g.fillRect(0, 0, W, H); for (let k = 0; k < 2600; k++) { const c = 90 + Math.random() * 90 | 0; g.fillStyle = `rgba(${c},${c},${c - 6},${rnd(.15, .5)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 3)); }
  for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(70,96,58,${rnd(.15, .35)})`; g.beginPath(); g.arc(rnd(0, W), rnd(H * .6, H), rnd(6, 22), 0, 7); g.fill(); } }, [1, 1]));
const goldTex = () => tx('gold', () => tex(256, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fff1a8'); gr.addColorStop(.45, '#e8b430'); gr.addColorStop(1, '#a86c10'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8a5408'; g.lineWidth = 3; for (let k = 0; k < 8; k++) { g.beginPath(); const x = k * W / 8 + 16; g.arc(x, H * .5, 10, 0, 7); g.stroke(); g.beginPath(); g.arc(x, H * .5, 4, 0, 7); g.stroke(); } }));
const lacq = (c, o) => M(c, Object.assign({ roughness: .22, metalness: .05 }, o));
const goldM = () => tx('goldM', () => M(0xf0c040, { metalness: .5, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .5 }));
const brassM = () => tx('brassM', () => M(0xd4a640, { metalness: .5, roughness: .35, emissive: 0x3a2600, emissiveIntensity: .4 }));

// ================= SUZU: cascabel dorado, cuerda trenzada, shimenawa, saisen-bako =================
// devuelve { g (estático), piv (gira en z), bellG (cascabel grande), tassel }
const suzu = () => { const TH = T(), g = new TH.Group(), lac = lacq(0x9a1c14), blk = lacq(0x1c120c), wood = M(0xffffff, { map: woodTex('#6a3e1e'), roughness: .7 });
  // portal: dos pilares bermellón con base de piedra y capitel negro, viga gruesa con remates dorados
  [-1.75, 1.75].forEach(x => { g.add(mesh(new TH.CylinderGeometry(.16, .18, 4.3, 18), lac, x, 2.15, -.6)); g.add(mesh(new TH.CylinderGeometry(.27, .3, .28, 18), M(0x9a968c, { map: stoneTex(), roughness: .95 }), x, .14, -.6)); g.add(mesh(new TH.CylinderGeometry(.2, .2, .12, 18), blk, x, 4.1, -.6)); g.add(mesh(new TH.CylinderGeometry(.205, .205, .05, 18), goldM(), x, 3.98, -.6)); });
  const beam = mesh(new TH.BoxGeometry(4.3, .34, .38), lac, 0, 4.22, -.6); g.add(beam); g.add(mesh(new TH.BoxGeometry(4.6, .14, .46), blk, 0, 4.46, -.6));
  [-2.15, 2.15].forEach(x => { const cap = mesh(new TH.BoxGeometry(.06, .36, .4), goldM(), x, 4.22, -.6); g.add(cap); });
  [-1.2, 0, 1.2].forEach(x => { const r = mesh(new TH.CylinderGeometry(.07, .07, .04, 16), goldM(), x, 4.22, -.4); r.rotation.x = Math.PI / 2; g.add(r); });
  // shimenawa: dos cuerdas de paja retorcidas que cuelgan en curva, con borlas y shide de papel en zigzag
  const straw = M(0xffffff, { map: tx('straw', () => tex(256, 64, (c, W, H) => { c.fillStyle = '#d8c07a'; c.fillRect(0, 0, W, H); for (let k = 0; k < 140; k++) { c.strokeStyle = `rgba(${rnd(90, 160) | 0},${rnd(70, 120) | 0},30,.5)`; c.lineWidth = rnd(.5, 2); c.beginPath(); const y = rnd(0, H); c.moveTo(0, y); c.lineTo(W, y + rnd(-6, 6)); c.stroke(); } }, [6, 1])), roughness: .9 });
  const rope = []; for (let s = 0; s < 2; s++) { const P = []; for (let k = 0; k <= 80; k++) { const u = k / 80, x = -1.75 + u * 3.5, sag = Math.sin(u * Math.PI) * .14, a = u * 34 + s * Math.PI, th = .13 * Math.sin(u * Math.PI) + .05; P.push([x, 3.98 - sag + Math.cos(a) * th * .55, -.95 + Math.sin(a) * th * .55]); } rope.push(tube(P, (u) => .07 + Math.sin(u * Math.PI) * .075, 9)); }
  g.add(mesh(merge(rope.map(r => [r])), straw));
  const shideM = new TH.MeshStandardMaterial({ map: tx('shide', () => tex(64, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#fffdf5'; c.beginPath(); c.moveTo(8, 0); c.lineTo(36, 0); c.lineTo(36, 60); c.lineTo(60, 60); c.lineTo(60, 128); c.lineTo(30, 128); c.lineTo(30, 190); c.lineTo(56, 190); c.lineTo(56, 252); c.lineTo(28, 252); c.lineTo(28, 200); c.lineTo(4, 200); c.lineTo(4, 136); c.lineTo(34, 136); c.lineTo(34, 70); c.lineTo(8, 70); c.closePath(); c.fill(); })), transparent: true, alphaTest: .5, side: 2, roughness: .8 });
  const shideG = new TH.PlaneGeometry(.24, .8); [-1.1, -.35, .35, 1.1].forEach((x, k) => { const sh = mesh(shideG, shideM, x, 3.6 - Math.sin((x + 1.75) / 3.5 * Math.PI) * .1, -.88); sh.rotation.y = rnd(-.2, .2); sh.userData.sw = k; g.add(sh); });
  [-1.3, 0, 1.3].forEach(x => { const fr = mesh(new TH.ConeGeometry(.08, .32, 10, 1, true), straw, x, 3.62 - Math.sin((x + 1.75) / 3.5 * Math.PI) * .1, -.95); g.add(fr); });
  // saisen-bako: caja de ofrendas de madera con tablillas en V, herrajes dorados y 奉納 pintado
  const box = new TH.Group(); box.position.set(0, 0, -1.25); g.add(box); const BW = 2.3, BH = .95, BD = 1;
  box.add(mesh(new TH.BoxGeometry(BW, BH, BD), wood, 0, BH / 2, 0)); box.add(mesh(new TH.BoxGeometry(BW + .1, .1, BD + .1), blk, 0, BH, 0)); box.add(mesh(new TH.BoxGeometry(BW + .08, .1, BD + .08), blk, 0, .05, 0));
  for (let k = 0; k < 9; k++) { const sl = mesh(new TH.BoxGeometry(BW - .1, .09, .09), wood, 0, BH + .06, -BD / 2 + .1 + k * (BD - .2) / 8); sl.rotation.x = Math.PI / 4; box.add(sl); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { box.add(mesh(new TH.BoxGeometry(.16, .16, .03), goldM(), sx * (BW / 2 - .06), BH - .07, sz * (BD / 2 + .01))); box.add(mesh(new TH.BoxGeometry(.03, .16, .16), goldM(), sx * (BW / 2 + .01), BH - .07, sz * (BD / 2 - .06))); box.add(mesh(new TH.BoxGeometry(.16, .16, .03), goldM(), sx * (BW / 2 - .06), .09, sz * (BD / 2 + .01))); });
  const front = new TH.Mesh(new TH.PlaneGeometry(1.4, .5), new TH.MeshStandardMaterial({ map: tx('hono', () => tex(512, 180, (c, W, H) => { c.clearRect(0, 0, W, H); c.font = '900 130px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f5d36a'; c.shadowColor = '#5a3000'; c.shadowBlur = 6; c.fillText('奉 納', W / 2, H / 2 + 6); })), transparent: true, roughness: .4, metalness: .4 })); front.position.set(0, BH * .5, BD / 2 + .012); box.add(front);
  // pivote del cascabel: soporte dorado, racimo de suzu y cuerda trenzada roja/blanca/morada con borla
  const piv = new TH.Group(); piv.position.set(0, 3.95, -.6);
  piv.add(mesh(new TH.TorusGeometry(.1, .025, 8, 20), goldM(), 0, -.02, 0));
  const bellProf = [[0, .5], [.12, .49], [.25, .44], [.36, .34], [.43, .2], [.46, .05], [.45, -.1], [.4, -.24], [.3, -.34], [.16, -.39], [0, -.4]];
  const bellGeo = lathe(bellProf, 40), bellMat = M(0xffffff, { map: goldTex(), metalness: .45, roughness: .28, emissive: 0x6a4200, emissiveIntensity: .45 });
  const bellG = new TH.Group(); bellG.position.y = -.68; bellG.userData.k = 1.3; piv.add(bellG); const big = mesh(bellGeo, bellMat); big.scale.setScalar(1.3); bellG.add(big); const bS = new TH.Group(); bS.scale.setScalar(1.3); bellG.add(bS);
  // relieve: aros de cinturón, ojal de arriba y boca (ranura con dos «ojos»)
  [[.0, .462], [.18, .445]].forEach(([y, r]) => { const t = mesh(new TH.TorusGeometry(r, .022, 8, 40), goldM(), 0, y, 0); t.rotation.x = Math.PI / 2; bS.add(t); });
  bS.add(mesh(new TH.TorusGeometry(.07, .03, 8, 16), goldM(), 0, .54, 0));
  const mouthM = M(0x1a0e04, { roughness: .9 }); const slit = mesh(new TH.BoxGeometry(.5, .05, .2), mouthM, 0, -.2, .3); slit.rotation.x = -.6; bS.add(slit); [-1, 1].forEach(sx => { const h = mesh(new TH.CylinderGeometry(.06, .06, .12, 14), mouthM, sx * .25, -.2, .3); h.rotation.x = Math.PI / 2 - .6; bS.add(h); });
  // suzu pequeños alrededor (racimo)
  const small = new TH.Group(); small.position.y = -.12; piv.add(small); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, s = mesh(bellGeo, bellMat, Math.cos(a) * .58, -.05 + (k % 2) * .08, Math.sin(a) * .58 * .5 - .12); s.scale.setScalar(.34); small.add(s); }
  // cuerda: tres hebras trenzadas (rojo, blanco, morado) que bajan del cascabel; tela nuno a los lados
  const rope2 = new TH.Group(); rope2.position.y = -1.18; piv.add(rope2); const RL = 2.05, cols = [0xd8202a, 0xf6f2ea, 0x5a2a8a];
  cols.forEach((c, s) => { const P = []; for (let k = 0; k <= 70; k++) { const u = k / 70, a = u * 26 + s * Math.PI * 2 / 3; P.push([Math.cos(a) * .055, -u * RL, Math.sin(a) * .055]); } rope2.add(mesh(tube(P, .05, 8), M(c, { roughness: .7 }))); });
  rope2.add(mesh(new TH.CylinderGeometry(.1, .1, .14, 16), goldM(), 0, -.02, 0));
  const knot = mesh(new TH.TorusGeometry(.1, .05, 10, 20), M(0xd8202a, { roughness: .7 }), 0, -RL - .05, 0); knot.rotation.x = Math.PI / 2; rope2.add(knot);
  const tassel = new TH.Group(); tassel.position.y = -RL - .1; rope2.add(tassel); tassel.add(mesh(new TH.SphereGeometry(.11, 16, 12), M(0xd8202a, { roughness: .7 }), 0, -.04, 0));
  const frM = M(0xffffff, { map: tx('fringe', () => tex(128, 64, (c, W, H) => { c.fillStyle = '#c81a24'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 3) { c.fillStyle = x % 6 ? '#e8303a' : '#9a1018'; c.fillRect(x, 0, 2, H); } }, [3, 1])), roughness: .8, side: 2 });
  tassel.add(mesh(lathe([[.0, -.02], [.09, -.03], [.14, -.2], [.17, -.42], [.18, -.5], [0, -.5]], 28), frM)); { const tr = mesh(new TH.TorusGeometry(.1, .025, 8, 20), goldM(), 0, -.1, 0); tr.rotation.x = Math.PI / 2; tassel.add(tr); }
  // nuno: tiras de tela a los lados de la cuerda
  const nunoM = new TH.MeshStandardMaterial({ map: tx('nuno', () => tex(64, 256, (c, W, H) => { const cs = ['#c81a24', '#f6f2ea', '#5a2a8a', '#2a6a3a', '#e8b430']; cs.forEach((cc, k) => { c.fillStyle = cc; c.fillRect(0, k * H / 5, W, H / 5); }); })), side: 2, roughness: .85 });
  const nuno = new TH.Group(); rope2.add(nuno); [-1, 1].forEach(sx => { const p = mesh(new TH.PlaneGeometry(.1, 1.3, 1, 8), nunoM, sx * .13, -.7, .02); p.rotation.y = sx * .5; nuno.add(p); });
  return { g, piv, bellG, small, tassel, shide: g.children.filter(o => o.userData.sw != null), tick(t) { small.children.forEach((s, k) => { s.rotation.z = Math.sin(t * 9 + k) * .2 * (1 + bellG.scale.x - 1) * 4; }); this.shide.forEach((s, k) => { s.rotation.z = Math.sin(t * 1.7 + k) * .06; }); } }; };

// ================= TEMIZU =================
// medallón de laca con borde dorado y dibujo dorado; k: 0 agua, 1 mano izquierda, 2 mano derecha, 3 boca
const MED = ['水', '左', '右', '口'];
const medalTex = (k) => tx('med' + k, () => tex(256, 256, (c, W, H) => { const cx = W / 2, cy = H / 2; c.clearRect(0, 0, W, H);
  const bg = c.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, 120); bg.addColorStop(0, k === 0 ? '#2a6aa8' : '#b0242a'); bg.addColorStop(1, k === 0 ? '#0e2a4a' : '#4a0a0e'); c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, 118, 0, 7); c.fill();
  c.strokeStyle = '#f2c84a'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 100, 0, 7); c.stroke();
  c.fillStyle = '#f7d870'; c.strokeStyle = '#f7d870'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 7;
  if (k === 0) { c.beginPath(); c.moveTo(cx, cy - 66); c.bezierCurveTo(cx + 18, cy - 30, cx + 52, cy, cx + 50, cy + 26); c.arc(cx, cy + 24, 50, 0, Math.PI); c.bezierCurveTo(cx - 52, cy, cx - 18, cy - 30, cx, cy - 66); c.fill(); c.fillStyle = '#ffffffaa'; c.beginPath(); c.ellipse(cx - 20, cy + 14, 9, 18, -.4, 0, 7); c.fill(); }
  else if (k < 3) { c.save(); c.translate(cx, cy + 8); if (k === 2) c.scale(-1, 1); // mano abierta estilizada
    c.beginPath(); c.moveTo(-34, 62); c.lineTo(-38, 6); c.quadraticCurveTo(-60, -10, -62, -26); c.quadraticCurveTo(-58, -38, -44, -28); c.lineTo(-30, -12);
    [[-30, -70], [-10, -82], [10, -78], [30, -62]].forEach(([x, y], j) => { const x0 = -30 + j * 20; c.lineTo(x0, -18); c.lineTo(x0 + (x - x0) * .1, y + 10); c.arc(x0 + 8, y + 10, 8, Math.PI, 0); c.lineTo(x0 + 16, -18); });
    c.lineTo(38, 2); c.lineTo(34, 62); c.closePath(); c.fill(); c.strokeStyle = '#8a1a10'; c.lineWidth = 3; [[-20, -14, -20, 20], [0, -16, 0, 22], [18, -12, 18, 20]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }); c.restore(); }
  else { c.beginPath(); c.moveTo(cx - 64, cy); c.bezierCurveTo(cx - 40, cy - 40, cx - 12, cy - 34, cx, cy - 18); c.bezierCurveTo(cx + 12, cy - 34, cx + 40, cy - 40, cx + 64, cy); c.bezierCurveTo(cx + 40, cy + 44, cx - 40, cy + 44, cx - 64, cy); c.fill(); c.strokeStyle = k === 0 ? '#0e2a4a' : '#4a0a0e'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - 60, cy + 1); c.quadraticCurveTo(cx, cy + 14, cx + 60, cy + 1); c.stroke(); }
  c.fillStyle = '#ffe9a8'; c.font = '900 40px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(MED[k], cx + 74, cy + 74); }));
const medal = (k, size = .7) => { const TH = T(), g = new TH.Group(); const rimG = tx('medRim', () => new TH.CylinderGeometry(.5, .5, .08, 40)), faceG = tx('medFace', () => new TH.CircleGeometry(.47, 40));
  const rim = mesh(rimG, goldM()); rim.rotation.x = Math.PI / 2; g.add(rim); const f = new TH.Mesh(faceG, new TH.MeshStandardMaterial({ map: medalTex(k), roughness: .25, metalness: .2, emissive: 0x221008, emissiveIntensity: .25 })); f.position.z = .045; g.add(f);
  const b = new TH.Mesh(faceG, M(0x2a0a08, { roughness: .3 })); b.position.z = -.045; b.rotation.y = Math.PI; g.add(b);
  const tas = mesh(tx('medTas', () => new TH.ConeGeometry(.06, .3, 10)), M(k ? 0xc81a24 : 0x2a6aa8, { roughness: .8 }), 0, -.66, 0); tas.rotation.x = Math.PI; g.add(tas); g.add(mesh(tx('medCord', () => new TH.CylinderGeometry(.012, .012, .2, 6)), goldM(), 0, -.5, 0));
  g.scale.setScalar(size); g.userData.s0 = size; return g; };
// hishaku: cuchara de bambú (vaso con nudos y mango largo); cup es el grupo que contiene el agua
const ladle = () => { const TH = T(), g = new TH.Group(), bam = M(0xffffff, { map: tx('bamboo', () => tex(128, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#b89a52'); gr.addColorStop(.5, '#e6cf8a'); gr.addColorStop(1, '#a88a44'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (let k = 0; k < 30; k++) { c.strokeStyle = 'rgba(110,80,30,.25)'; c.beginPath(); const x = rnd(0, W); c.moveTo(x, 0); c.lineTo(x + rnd(-2, 2), H); c.stroke(); } })), roughness: .45 });
  const cup = new TH.Group(); g.add(cup); cup.add(mesh(lathe([[0, -.11], [.16, -.11], [.17, -.1], [.17, .11], [.15, .11], [.15, -.08], [0, -.08]], 24), bam));
  const node = mesh(new TH.TorusGeometry(.172, .012, 6, 24), M(0x8a6a2a, { roughness: .5 }), 0, -.05, 0); node.rotation.x = Math.PI / 2; cup.add(node);
  const wfill = mesh(new TH.CircleGeometry(.15, 20), M(0x7fd0ff, { roughness: .05, metalness: .2, emissive: 0x0a3a66, emissiveIntensity: .4, transparent: true, opacity: .9 }), 0, .07, 0); wfill.rotation.x = -Math.PI / 2; wfill.visible = false; cup.add(wfill);
  const h = mesh(tube([[.15, -.02, 0], [.5, .06, 0], [.95, .16, 0], [1.4, .24, 0]], (u) => .028 - u * .006, 8), bam); g.add(h); const pin = mesh(new TH.CylinderGeometry(.03, .03, .05, 8), M(0x8a6a2a), .15, -.02, 0); pin.rotation.z = Math.PI / 2; g.add(pin);
  return { g, cup, wfill }; };
// chōzubachi: bloque de granito labrado con agua, dragón de bronce que echa agua, rocas y musgo
const temizu = () => { const TH = T(), g = new TH.Group(), sm = M(0xffffff, { map: stoneTex(), roughness: .92, color: 0xffffff, emissive: 0x2a2826, emissiveIntensity: .35 });
  const nz = (x, y, z) => Math.sin(x * 7.1 + z * 3.7) * Math.cos(z * 6.3 - x * 2.1) * .5 + Math.sin(y * 9 + x * 5) * .3;
  const blk = new TH.BoxGeometry(3.1, .85, 1.4, 16, 4, 8), pp = blk.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k), e = Math.max(Math.abs(x) / 1.55, Math.abs(z) / .7); if (e > .96) { pp.setX(k, x * (1 + nz(x, y, z) * .012)); pp.setZ(k, z * (1 + nz(z, x, y) * .025)); } if (y > .4) pp.setY(k, y + nz(x, z, y) * .015); } blk.computeVertexNormals();
  g.add(mesh(blk, sm, 0, .425, 0)); [[0, .63, 3.1, .18], [0, -.63, 3.1, .18], [1.46, 0, .18, 1.1], [-1.46, 0, .18, 1.1]].forEach(([x, z, w, d]) => g.add(mesh(new TH.BoxGeometry(w, .1, d), sm, x, .9, z)));
  const water = mesh(new TH.PlaneGeometry(2.66, 1), new TH.MeshStandardMaterial({ color: 0x6ccaf2, emissive: 0x2a8ac8, emissiveIntensity: .8, roughness: .08, metalness: 0 }), 0, .87, 0); water.rotation.x = -Math.PI / 2; water.receiveShadow = false; g.add(water); water.material.map = tx('wav', () => tex(256, 128, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,120,180,.35)'; c.lineWidth = 2; for (let k = 0; k < 40; k++) { c.beginPath(); const y = rnd(0, H), x = rnd(0, W); c.ellipse(x, y, rnd(10, 30), rnd(3, 6), 0, 0, 7); c.stroke(); } }));
  const plate = new TH.Mesh(new TH.PlaneGeometry(1.2, .34), new TH.MeshStandardMaterial({ map: tx('sensui', () => tex(512, 140, (c, W, H) => { c.clearRect(0, 0, W, H); c.font = '900 110px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a3a36'; c.fillText('洗 心', W / 2, H / 2 + 6); c.fillStyle = '#ffffff22'; c.fillText('洗 心', W / 2 - 2, H / 2 + 3); })), transparent: true, roughness: .9 })); plate.position.set(0, .45, .712); g.add(plate);
  // rocas con musgo detrás y dragón de bronce enroscado
  const rock = M(0x55524c, { roughness: 1, flatShading: true }); [[-.6, .9, -.85, .42], [.5, .85, -.9, .36], [-.05, 1.25, -.95, .3], [1.2, .7, -.7, .26]].forEach(([x, y, z, r]) => { const m = mesh(new TH.IcosahedronGeometry(r, 1), rock, x, y, z); m.scale.set(1.3, .75, 1); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); g.add(m); const mo = mesh(new TH.IcosahedronGeometry(r * .7, 1), M(0x4a7a2e, { roughness: 1, flatShading: true }), x, y + r * .4, z); mo.scale.set(1.3, .35, 1); g.add(mo); });
  const br = M(0x5f8a5a, { metalness: .6, roughness: .38, emissive: 0x0e1a0c, emissiveIntensity: .6 });
  const P = []; for (let k = 0; k <= 60; k++) { const u = k / 60; P.push([-.25 + Math.sin(u * Math.PI * 2.4) * .3, .75 + u * 1.25, -.85 + Math.cos(u * Math.PI * 2.4) * .14 + u * .2]); }
  const dg = new TH.Group(); g.add(dg); dg.add(mesh(tube(P, (u) => .12 * (1 - u * .45), 12), br));
  for (let k = 6; k < 56; k += 4) { const u = k / 60, p = P[k]; const sp = mesh(new TH.ConeGeometry(.04, .14, 6), goldM(), p[0], p[1] + .1 * (1 - u * .45), p[2] - .04); sp.rotation.x = -.6; dg.add(sp); }
  const L = P[60], hd = new TH.Group(); hd.position.set(L[0], L[1] + .06, L[2] + .08); hd.rotation.x = .55; dg.add(hd);
  const sk = mesh(new TH.SphereGeometry(.15, 18, 14), br); sk.scale.set(1, .8, 1.15); hd.add(sk); hd.add(mesh(new TH.BoxGeometry(.16, .08, .22), br, 0, -.01, .18)); const jaw = mesh(new TH.BoxGeometry(.15, .05, .2), br, 0, -.1, .15); jaw.rotation.x = .4; hd.add(jaw);
  [-1, 1].forEach(sx => { const hn = mesh(new TH.ConeGeometry(.03, .26, 6), goldM(), sx * .07, .14, -.08); hn.rotation.set(-.9, 0, sx * -.3); hd.add(hn); hd.add(mesh(new TH.SphereGeometry(.03, 10, 8), new TH.MeshBasicMaterial({ color: 0xffd23a }), sx * .085, .05, .09));
    const wh = mesh(tube([[sx * .08, -.02, .27], [sx * .2, .0, .35], [sx * .34, -.08, .3], [sx * .42, -.2, .2]], .008, 4), goldM()); hd.add(wh); const mn = mesh(new TH.ConeGeometry(.05, .2, 6), br, sx * .12, .02, -.1); mn.rotation.set(-1.2, 0, sx * .8); hd.add(mn); });
  // chorro y ondas
  const wm = new TH.MeshStandardMaterial({ color: 0xcff0ff, transparent: true, opacity: .75, roughness: .05, emissive: 0x2a6a9a, emissiveIntensity: .3 });
  const mo = new TH.Vector3(L[0], L[1] - .06, L[2] + .36), end = new TH.Vector3(L[0], .87, .05); const JP = []; for (let k = 0; k <= 12; k++) { const u = k / 12; JP.push([mo.x, mo.y + (end.y - mo.y) * u * u, mo.z + (end.z - mo.z) * Math.sqrt(u)]); } const jet = mesh(tube(JP, .028, 8), wm); jet.castShadow = false; g.add(jet);
  const rip = [0, 1, 2].map(k => { const r = mesh(new TH.RingGeometry(.06, .09, 24), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false }), end.x, .875, end.z); r.rotation.x = -Math.PI / 2; r.userData.o = k / 3; g.add(r); return r; });
  return { g, water, tick(t) { water.material.emissiveIntensity = .8 + Math.sin(t * 2) * .08; if (water.material.map) water.material.map.offset.x = t * .02; rip.forEach(r => { const u = (t * .9 + r.userData.o) % 1; r.scale.setScalar(1 + u * 3.5); r.material.opacity = .6 * (1 - u); }); jet.scale.x = 1 + Math.sin(t * 20) * .1; } }; };

// ================= MOCHIMAKI =================
// chōchin: farol de papel rojo con tapas negras y kanji, con luz propia
const chochin = (s = 1, kan = '祭') => { const TH = T(), g = new TH.Group();
  const pm = new TH.MeshStandardMaterial({ map: tx('cho' + kan, () => tex(256, 128, (c, W, H) => { c.fillStyle = '#d8242a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a0e10'; c.lineWidth = 2; for (let y = 6; y < H; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.font = '900 70px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a0a08'; c.fillText(kan, W * .25, H / 2 + 4); c.fillText(kan, W * .75, H / 2 + 4); })), emissive: 0xffffff, emissiveIntensity: .45, roughness: .8 }); pm.emissiveMap = pm.map;
  g.add(mesh(lathe([[0, .34], [.2, .33], [.3, .22], [.33, 0], [.3, -.22], [.2, -.33], [0, -.34]].map(([r, y]) => [r, y]), 24), pm)); const cap = lacq(0x161010);
  g.add(mesh(new TH.CylinderGeometry(.2, .22, .08, 20), cap, 0, .36, 0)); g.add(mesh(new TH.CylinderGeometry(.22, .2, .08, 20), cap, 0, -.36, 0)); g.add(mesh(new TH.CylinderGeometry(.015, .015, .2, 6), cap, 0, .5, 0)); g.scale.setScalar(s); return g; };
// mochi: domo suave con base plana y polvito; c = 0xfaf6ee blanco o rosa
const mochiGeo = () => tx('mochiG', () => lathe([[0, .2], [.12, .19], [.22, .15], [.29, .08], [.31, .0], [.3, -.04], [.26, -.07], [0, -.075]], 24));
const mochi = (pink) => { const TH = T(), m = mesh(mochiGeo(), tx('mochiM' + pink, () => M(pink ? 0xffc6d4 : 0xfbf7ee, { roughness: .85, map: tx('flour', () => tex(128, 64, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(200,190,170,${rnd(.1, .35)})`; c.fillRect(rnd(0, W), rnd(0, H), 1.5, 1.5); } })), emissive: pink ? 0x3a1018 : 0x1a1814, emissiveIntensity: .25 })));
  const g = new TH.Group(); g.add(m); if (pink) { const dot = mesh(tx('mdot', () => new TH.CircleGeometry(.05, 12)), M(0xd8203a), 0, .2, 0); dot.rotation.x = -Math.PI / 2; g.add(dot); } return g; };
// koban: moneda ovalada de oro con marcas
const koban = () => { const TH = T(), g = new TH.Group(); const geo = tx('kobG', () => lathe([[0, .035], [.24, .035], [.28, .02], [.29, 0], [.28, -.02], [.24, -.035], [0, -.035]], 32));
  const body = tx('kobB', () => M(0xf6c84a, { metalness: .45, roughness: .25, emissive: 0x6a4400, emissiveIntensity: .55 }));
  const face = tx('kobF', () => new TH.MeshStandardMaterial({ map: tex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); const gr = c.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(.6, '#f6cc48'); gr.addColorStop(1, '#c89018'); c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#a8740c'; c.lineWidth = 3; for (let y = 22; y < H; y += 13) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); } c.fillStyle = '#7a4a04'; c.font = '900 58px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('壱', W / 2, 92); c.fillText('両', W / 2, 160); }), transparent: true, metalness: .35, roughness: .3, emissive: 0x5a3a00, emissiveIntensity: .45 }));
  const c = mesh(geo, body); c.scale.set(1, 1, 1.55); c.rotation.x = Math.PI / 2; g.add(c); const fg = tx('kobFG', () => new TH.CircleGeometry(.26, 32));
  [1, -1].forEach(sd => { const f = new TH.Mesh(fg, face); f.scale.set(1, 1.55, 1); f.position.z = sd * .037; if (sd < 0) f.rotation.y = Math.PI; g.add(f); }); return g; };
// iga: erizo de castaña verde-café con espinas (una sola malla) y castañas asomando
const igaGeo = () => tx('igaG', () => { const TH = T(), L = [[new TH.IcosahedronGeometry(.2, 2)]]; const n = 70; for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + .5) / n, r = Math.sqrt(1 - y * y), a = k * 2.39996, v = new TH.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); if (v.y > .55) continue; const q = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), v), o = new TH.Object3D(); o.quaternion.copy(q); const e = { p: [v.x * .26, v.y * .26, v.z * .26], r: [o.rotation.x, o.rotation.y, o.rotation.z] }; L.push([new TH.ConeGeometry(.022, .2, 5), e]); } return merge(L); });
const iga = () => { const TH = T(), g = new TH.Group(); g.add(mesh(igaGeo(), tx('igaM', () => M(0x7a8a2a, { roughness: .8, emissive: 0x1a1a04, emissiveIntensity: .3 }))));
  [[-.06, .14, .04], [.08, .15, -.02]].forEach(([x, y, z]) => { const n = mesh(tx('kuriG', () => lathe([[0, .1], [.04, .09], [.09, .03], [.1, -.03], [.07, -.08], [0, -.09]], 16)), tx('kuriM', () => M(0x6a3a18, { roughness: .35 })), x, y, z); n.scale.set(1, 1, .7); g.add(n); }); return g; };
// yagura: torre de madera con riostras, barandal, cortina kōhaku, techo, chōchin y Tanuki que lanza
const yagura = () => { const TH = T(), g = new TH.Group(), wood = M(0xffffff, { map: woodTex('#8a5a2e'), roughness: .75 }), dk = M(0xffffff, { map: woodTex('#5a3818'), roughness: .7 }), H0 = 2.4;
  const parts = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => parts.push([new TH.BoxGeometry(.2, H0 + 1.5, .2), { p: [sx * .95, (H0 + 1.5) / 2, sz * .75] }])));
  // riostras en X en los cuatro lados y travesaños
  [[0, .75, 0], [0, -.75, 0]].forEach(([, z]) => { [[.4, 1.6], [1.6, .4]].forEach(([y0, y1]) => { const L = Math.hypot(1.9, y1 - y0); parts.push([new TH.BoxGeometry(L, .08, .08), { p: [0, (y0 + y1) / 2, z], r: [0, 0, Math.atan2(y1 - y0, 1.9)] }]); }); parts.push([new TH.BoxGeometry(2.1, .12, .12), { p: [0, .3, z] }]); parts.push([new TH.BoxGeometry(2.1, .12, .12), { p: [0, 1.7, z] }]); });
  [-.95, .95].forEach(x => { [[.4, 1.6], [1.6, .4]].forEach(([y0, y1]) => { const L = Math.hypot(1.5, y1 - y0); parts.push([new TH.BoxGeometry(.08, .08, L), { p: [x, (y0 + y1) / 2, 0], r: [-Math.atan2(y1 - y0, 1.5), 0, 0] }]); }); });
  g.add(mesh(merge(parts), wood)); g.add(mesh(new TH.BoxGeometry(2.45, .18, 1.95), dk, 0, H0, 0));
  // barandal con balaustres y pasamanos (una malla)
  const rl = []; for (let k = 0; k <= 12; k++) { const x = -1.15 + k * 2.3 / 12; rl.push([new TH.BoxGeometry(.05, .5, .05), { p: [x, H0 + .34, .92] }], [new TH.BoxGeometry(.05, .5, .05), { p: [x, H0 + .34, -.92] }]); } for (let k = 0; k <= 8; k++) { const z = -.92 + k * 1.84 / 8; rl.push([new TH.BoxGeometry(.05, .5, .05), { p: [-1.15, H0 + .34, z] }], [new TH.BoxGeometry(.05, .5, .05), { p: [1.15, H0 + .34, z] }]); }
  rl.push([new TH.BoxGeometry(2.42, .07, .1), { p: [0, H0 + .62, .92] }], [new TH.BoxGeometry(2.42, .07, .1), { p: [0, H0 + .62, -.92] }], [new TH.BoxGeometry(.1, .07, 1.94), { p: [-1.15, H0 + .62, 0] }], [new TH.BoxGeometry(.1, .07, 1.94), { p: [1.15, H0 + .62, 0] }]); g.add(mesh(merge(rl), dk));
  // cortina kōhaku ondulada alrededor de la plataforma
  const mk = new TH.MeshStandardMaterial({ map: tx('kohaku', () => tex(512, 64, (c, W, H) => { for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? '#fbf6ec' : '#d8202a'; c.fillRect(k * W / 16, 0, W / 16, H); } c.fillStyle = '#00000022'; c.fillRect(0, H - 6, W, 6); })), side: 2, roughness: .85 });
  const curt = (w, n) => { const geo = new TH.PlaneGeometry(w, .55, n * 4, 1), p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) / w * n * Math.PI * 2) * .04); geo.computeVertexNormals(); return geo; };
  [[0, .99, 0, 2.5], [0, -.99, Math.PI, 2.5], [1.24, 0, Math.PI / 2, 2], [-1.24, 0, -Math.PI / 2, 2]].forEach(([x, z, ry, w]) => { const c = mesh(curt(w, w * 4 | 0), mk, x, H0 - .3, z); c.rotation.y = ry; g.add(c); });
  // techo de dos aguas con tejas (tiras) y caballete
  const roofM = lacq(0x2a2a30, { roughness: .5 }); [-1, 1].forEach(s => { const r = mesh(new TH.BoxGeometry(3, .08, 1.35), roofM, 0, H0 + 1.75, s * .55); r.rotation.x = s * .55; g.add(r); for (let k = 0; k < 11; k++) { const t = mesh(new TH.CylinderGeometry(.045, .045, 1.35, 6), roofM, -1.4 + k * .28, H0 + 1.8, s * .55); t.rotation.x = Math.PI / 2 + s * .55; g.add(t); } });
  { const rg = mesh(new TH.CylinderGeometry(.09, .09, 3.1, 10), roofM, 0, H0 + 2.07, 0); rg.rotation.z = Math.PI / 2; g.add(rg); } [-1.55, 1.55].forEach(x => g.add(mesh(new TH.BoxGeometry(.08, .3, .3), goldM(), x, H0 + 2.07, 0)));
  // chōchin colgando de las esquinas del techo
  const lamps = []; [[-1.25, .95], [1.25, .95], [-1.25, -.95], [1.25, -.95]].forEach(([x, z]) => { const l = chochin(.55); l.position.set(x, H0 + 1.15, z); g.add(l); lamps.push(l); });
  // cesta de mochis y Tanuki con happi que lanza
  const bas = mesh(lathe([[0, -.18], [.3, -.18], [.36, .0], [.4, .18], [.37, .18], [.33, .0], [.27, -.15], [0, -.15]], 24), M(0xffffff, { map: tx('weave', () => tex(128, 64, (c, W, H) => { c.fillStyle = '#c8a060'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a30'; c.lineWidth = 2; for (let x = 0; x < W; x += 8) for (let y = 0; y < H; y += 8) { c.beginPath(); if ((x + y) / 8 % 2) { c.moveTo(x, y); c.lineTo(x + 8, y); } else { c.moveTo(x, y); c.lineTo(x, y + 8); } c.stroke(); } }, [6, 2])), roughness: .8 }), .55, H0 + .27, .1); g.add(bas);
  for (let k = 0; k < 6; k++) { const m = mochi(k % 3 === 0); m.position.set(.55 + rnd(-.14, .14), H0 + .42, .1 + rnd(-.14, .14)); m.scale.setScalar(.55); g.add(m); }
  let tan = null; if (G.FZ_TANUKI) try { tan = G.FZ_TANUKI(); tan.scale.setScalar(.36); tan.position.set(-.25, H0 + .1, .2); g.add(tan); } catch (e) { tan = null; }
  return { g, lamps, tan, throwAt: new TH.Vector3(.5, H0 + .6, 0), tick(t) { lamps.forEach((l, k) => { l.rotation.z = Math.sin(t * 1.6 + k) * .06; }); } }; };

// ================= OMIKUJI =================
// mueble de cajones de madera con marco oscuro, cajones de verdad (con fondo), papel con kanji y tirador de latón; drawers[k] = grupo que se jala
const omikuji = (KN) => { const TH = T(), g = new TH.Group(), frame = M(0xffffff, { map: woodTex('#4a2a14', '#2a1408'), roughness: .5 }), face = M(0xffffff, { map: woodTex('#a8703a', '#5a3818'), roughness: .55 }), inner = M(0x1a0e06, { roughness: 1 });
  const W = 3.3, H = 3.1, D = .9, CW = 1, CH = .92; const sh = [];
  sh.push([new TH.BoxGeometry(W, .16, D), { p: [0, H, 0] }], [new TH.BoxGeometry(W, .16, D), { p: [0, .3, 0] }], [new TH.BoxGeometry(.14, H - .3, D), { p: [-W / 2 + .07, (H + .3) / 2, 0] }], [new TH.BoxGeometry(.14, H - .3, D), { p: [W / 2 - .07, (H + .3) / 2, 0] }], [new TH.BoxGeometry(W, H - .3, .06), { p: [0, (H + .3) / 2, -D / 2 + .03] }]);
  [-.5, .5].forEach(x => sh.push([new TH.BoxGeometry(.06, H - .3, D), { p: [x * CW, (H + .3) / 2, 0] }])); [1, 2].forEach(r => sh.push([new TH.BoxGeometry(W, .06, D), { p: [0, H - .06 - r * CH, 0] }]));
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => sh.push([new TH.BoxGeometry(.18, .3, .18), { p: [sx * (W / 2 - .12), .15, sz * (D / 2 - .1)] }])));
  g.add(mesh(merge(sh), frame)); g.add(mesh(new TH.BoxGeometry(W - .2, H - .5, .02), inner, 0, (H + .3) / 2, -D / 2 + .07));
  // tejadito arriba con caballete dorado
  const rf = lacq(0x1a1a20, { roughness: .45 }); [-1, 1].forEach(s => { const r = mesh(new TH.BoxGeometry(W + .4, .07, .72), rf, 0, H + .52, s * .3); r.rotation.x = s * .42; g.add(r); }); g.add(mesh(new TH.BoxGeometry(W + .45, .1, .1), goldM(), 0, H + .68, 0)); [-1, 1].forEach(sx => g.add(mesh(new TH.BoxGeometry(.1, .4, .1), frame, sx * (W / 2 - .07), H + .28, D / 2 - .12)));
  const sign = new TH.Mesh(new TH.PlaneGeometry(1.6, .38), new TH.MeshStandardMaterial({ map: tx('mikuji', () => tex(512, 120, (c, w, h) => { c.fillStyle = '#1a0e06'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8a945'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.font = '900 84px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f2c84a'; c.fillText('御 神 籤', w / 2, h / 2 + 4); })), roughness: .4, metalness: .3 })); sign.position.set(0, H + .16, D / 2 - .06); g.add(sign);
  const drawers = [], fG = new TH.BoxGeometry(CW - .1, CH - .1, .06), sG = new TH.BoxGeometry(.04, CH - .18, D - .2), bG = new TH.BoxGeometry(CW - .18, .04, D - .2), backG = new TH.BoxGeometry(CW - .18, CH - .18, .04), ringG = new TH.TorusGeometry(.07, .014, 8, 20), plG = new TH.CircleGeometry(.07, 20), labG = new TH.PlaneGeometry(.46, .46);
  for (let k = 0; k < 9; k++) { const r = Math.floor(k / 3), c = k % 3, d = new TH.Group(); d.position.set((c - 1) * CW, H - .06 - (r + .5) * CH, D / 2 - .03); g.add(d);
    d.add(mesh(fG, face)); [-1, 1].forEach(sx => d.add(mesh(sG, face, sx * (CW / 2 - .1), 0, -(D - .2) / 2))); d.add(mesh(bG, face, 0, -(CH - .18) / 2, -(D - .2) / 2)); d.add(mesh(backG, face, 0, 0, -(D - .2)));
    const paper = mesh(tx('rollG', () => new TH.CylinderGeometry(.04, .04, .5, 10)), tx('rollM', () => M(0xfbf6e8, { roughness: .9 })), 0, -(CH - .18) / 2 + .06, -.25); paper.rotation.z = Math.PI / 2; d.add(paper);
    const lab = new TH.Mesh(labG, new TH.MeshStandardMaterial({ map: tex(128, 128, (cx, w, h) => { cx.fillStyle = '#fbf3dc'; cx.fillRect(0, 0, w, h); for (let j = 0; j < 160; j++) { cx.fillStyle = `rgba(160,120,60,${rnd(.04, .12)})`; cx.fillRect(rnd(0, w), rnd(0, h), 2, 2); } cx.strokeStyle = '#c8202a'; cx.lineWidth = 4; cx.strokeRect(8, 8, w - 16, h - 16); cx.font = '900 84px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#1a0a08'; cx.fillText(KN[k], w / 2, h / 2 + 6); }), roughness: .85 })); lab.position.set(0, .1, .032); d.add(lab);
    const pl = mesh(plG, brassM(), 0, -.27, .032); d.add(pl); const ring = mesh(ringG, brassM(), 0, -.31, .05); d.add(ring); drawers.push(d); }
  return { g, drawers, dispose() { drawers.forEach(d => d.children.forEach(m => { if (m.material && m.material.map && m.geometry === labG) m.material.map.dispose(); })); } }; };
// caja hexagonal de madera (mikuji-bako) con letras, aros de latón y palito de bambú con punta roja
const kujiBox = () => { const TH = T(), g = new TH.Group(), wood = M(0xffffff, { map: tx('kujiW', () => tex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#5a3418'); gr.addColorStop(.5, '#8a5a2e'); gr.addColorStop(1, '#5a3418'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (let k = 0; k < 40; k++) { c.strokeStyle = 'rgba(30,14,4,.2)'; c.beginPath(); const x = rnd(0, W); c.moveTo(x, 0); c.lineTo(x + rnd(-6, 6), H); c.stroke(); } c.font = '900 60px serif'; c.textAlign = 'center'; c.fillStyle = '#f2e6c8'; ['御', '神', '籤'].forEach((ch, k) => c.fillText(ch, W * 3.5 / 6, 70 + k * 64)); })), roughness: .55 });
  const hex = mesh(new TH.CylinderGeometry(.34, .34, 1.15, 6), wood, 0, 1.3, 0); hex.rotation.y = Math.PI * 5 / 6; g.add(hex);
  [.78, 1.82].forEach(y => { const b = mesh(new TH.CylinderGeometry(.355, .355, .06, 6), brassM(), 0, y, 0); b.rotation.y = Math.PI * 5 / 6; g.add(b); }); g.add(mesh(new TH.CylinderGeometry(.06, .06, .02, 12), M(0x0a0604), 0, 1.875, 0));
  const stick = new TH.Group(); stick.position.y = 1.3; g.add(stick); stick.add(mesh(new TH.BoxGeometry(.05, .74, .02), M(0xe8d49a, { roughness: .6 }))); stick.add(mesh(new TH.BoxGeometry(.052, .12, .022), M(0xc8202a, { roughness: .5 }), 0, .31, 0));
  return { g, hex, stick }; };

// CSS: botones de kanji de laca y oro, pasos del temizu y letrero de omikuji
if (!document.getElementById('fzpp-css')) { const s = document.createElement('style'); s.id = 'fzpp-css'; s.textContent = `
.fzp-box.kuji button{background:radial-gradient(120% 90% at 30% 20%,#3a1a12,#160806 70%);border:3px solid #d8a945;color:#f6d77a;font-family:'Noto Serif JP','Hiragino Mincho ProN',serif;font-weight:900;text-shadow:0 2px 0 #000;box-shadow:inset 0 0 0 2px #5a2a10,0 5px 0 #6a4a1a,0 10px 16px #0007}
.fzp-box.kuji button small{color:#e8c98a;font-family:'Baloo 2',system-ui;text-shadow:none}
.fzp-box.kuji button:active,.fzp-box.kuji button.hit{box-shadow:inset 0 0 0 2px #5a2a10,0 1px 0 #6a4a1a}
.fzp-box.kuji button.ok{background:radial-gradient(120% 90% at 30% 20%,#2a6a3a,#0e2a14 70%);border-color:#9ee8a0}.fzp-box.kuji button.bad{background:radial-gradient(120% 90% at 30% 20%,#8a1a1a,#2a0606 70%);border-color:#ff8a7a}
.fzp-big.kuji{background:linear-gradient(#fbf3dc,#efe0bb);border:3px solid #1a0e06;outline:2px solid #d8a945;outline-offset:-8px;border-radius:10px;font-family:'Baloo 2',system-ui}
.fzp-big.kuji b{font-family:'Noto Serif JP','Hiragino Mincho ProN',serif;color:#1a0a08;text-shadow:0 2px 0 #d8a94566}
.fzp-big.kuji .fzp-fuse{background:#3a1a0e}.fzp-big.kuji .fzp-fuse i{background:linear-gradient(90deg,#ff5a1a,#ffd45a);box-shadow:0 0 8px #ffb040}
.fzp-steps.tz i{display:flex;align-items:center;gap:5px;background:linear-gradient(#2a0e0a,#160604);border:2px solid #7a5a2a;color:#e8c98a;border-radius:12px;padding:3px 10px 3px 4px}
.fzp-steps.tz i u{text-decoration:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8343a,#5a0a0e);border:2px solid #f2c84a;color:#ffe9a8;font:900 12px/1 'Noto Serif JP',serif}
@media (max-width:520px){.fzp-steps.tz{gap:3px}.fzp-steps.tz i{font-size:11px;padding:2px 6px 2px 3px;gap:3px;white-space:nowrap}.fzp-steps.tz i u{width:17px;height:17px;font-size:10px}}
.fzp-steps.tz i.w0 u{background:radial-gradient(circle at 35% 30%,#3a8ad8,#0e2a4a)}
.fzp-steps.tz i.on{border-color:#f2c84a;color:#fff3c8;box-shadow:0 0 12px #f2c84a88}.fzp-steps.tz i.done{border-color:#6ac48a;color:#b8f0c8;background:linear-gradient(#0e3a1e,#06200e)}
`; document.head.appendChild(s); }

G.FZ_PPROPS = { suzu, temizu, medal, MED, ladle, yagura, mochi, koban, iga, chochin, omikuji, kujiBox, lathe, tube, merge };
})();
