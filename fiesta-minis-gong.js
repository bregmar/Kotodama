// Kotodama: «Columpio del Gong» rehecho (pedido de Mario, 2026-12-17). Reemplaza a MINI.campana de fiesta-minis5.js.
// Cada quien tiene su campanario: jala la cuerda del tronco (shumoku) a tiempo. Un círculo de tu color se cierra sobre el
// tronco cuando llega atrás del todo: toca justo ahí. 4 farolitos encendidos = ¡GONG!. Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const TAU = Math.PI * 2;

// cilindro delgado que une dos puntos (cuerdas)
const linkTo = (m, a, b) => { const TH = T(), d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, Math.max(.001, l), 1); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); };
const rope = (r = .028, a, b) => { const TH = T(); return mesh(new TH.CylinderGeometry(r, r, 1, 8), cordMat(a || '#efe2b8', b || '#b9a576', 14)); };

// ---------- acabado premium (pedido de Mario, 2026-12-19: nivel consola) ----------
const ctex = (w, h, f, rep) => { const TH = T(), c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new TH.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = TH.RepeatWrapping ?? 1000; return t; };
// torneado propio (el three recortado no trae Lathe): pts = [[radio, y, v?], ...]; sin v usa el largo del perfil
const lathe = (pts, seg = 32) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length, Ls = [0];
  for (let j = 1; j < np; j++) Ls.push(Ls[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
  for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, pts[j][2] ?? Ls[j] / Ls[np - 1]); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// junta varias geometrías (con su matriz) en una sola: menos llamadas de dibujo
const merge = (parts) => { const TH = T(), pos = [], nor = []; parts.forEach(([g, m]) => { const q = (g.index ? g.toNonIndexed() : g.clone()); q.applyMatrix4(m); pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); return g; };
const mtx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { const TH = T(), o = new TH.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix; };
// madera del shumoku (zelkova): veta a lo largo, nudos y grietas finas
let _logT = null; const logTex = () => _logT || (_logT = ctex(512, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#a87442'); gr.addColorStop(.25, '#c8945a'); gr.addColorStop(.5, '#b8824c'); gr.addColorStop(.75, '#cf9c62'); gr.addColorStop(1, '#a87442'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 110; k++) { const x0 = rnd(0, W), ph = rnd(0, 6), am = rnd(2, 10); g.strokeStyle = `rgba(${rnd(70, 110) | 0},${rnd(40, 60) | 0},${rnd(18, 30) | 0},${rnd(.15, .45)})`; g.lineWidth = rnd(.6, 2.8); g.beginPath(); for (let y = 0; y <= H; y += 8) g.lineTo(x0 + Math.sin(y / H * TAU * 2 + ph) * am, y); g.stroke(); }
  for (let k = 0; k < 4; k++) { const x = rnd(40, W - 40), y = rnd(60, H - 60); for (let r = 16; r > 2; r -= 3) { g.strokeStyle = `rgba(70,38,16,${.5 - r / 50})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r * .7, r * 1.6, 0, 0, 7); g.stroke(); } }
  for (let k = 0; k < 10; k++) { g.strokeStyle = 'rgba(50,28,12,.5)'; g.lineWidth = 1; const x = rnd(0, W), y = rnd(0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y + rnd(30, 90)); g.stroke(); } }, 1));
// cara del tronco: anillos de crecimiento, grietas y la marca oscura de tanto golpear
const endTex = (hit) => ctex(256, 256, (g, W, H) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, W, H); for (let r = 126; r > 2; r -= rnd(4, 9)) { g.strokeStyle = `rgba(110,64,28,${rnd(.25, .55)})`; g.lineWidth = rnd(1, 3); g.beginPath(); g.ellipse(128 + rnd(-3, 3), 128 + rnd(-3, 3), r, r * rnd(.95, 1.02), 0, 0, 7); g.stroke(); }
  for (let k = 0; k < 5; k++) { const a = rnd(0, 6.28), r0 = rnd(10, 40); g.strokeStyle = 'rgba(60,30,10,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a + rnd(-.1, .1)) * 118, 128 + Math.sin(a) * 118); g.stroke(); }
  g.strokeStyle = '#6a3c18'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 123, 0, 7); g.stroke();
  if (hit) { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 90); gr.addColorStop(0, 'rgba(40,22,10,.75)'); gr.addColorStop(1, 'rgba(40,22,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
// cuerda trenzada (dos colores en espiral)
const cordTex = (a = '#efe2b8', b = '#b9a576') => ctex(32, 128, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 6; for (let y = -W; y < H + W; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + W * .8); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (let y = -W; y < H + W; y += 12) { g.beginPath(); g.moveTo(0, y + 6); g.lineTo(W, y + 6 + W * .8); g.stroke(); } }, 1);
const ropeT = {}; const cordMat = (a, b, rep = 14) => { const k = a + b + rep; if (!ropeT[k]) { const t = cordTex(a, b); t.repeat.set(1, rep); ropeT[k] = Mt(0xffffff, { map: t, roughness: .95 }); } return ropeT[k]; };
let _frT = null; const fringeTex = () => _frT || (_frT = ctex(128, 32, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 3) { g.fillStyle = `rgba(0,0,0,${rnd(.08, .3)})`; g.fillRect(x, 0, 1.2, H); } }));
// borla (fusa) que cuelga: nudo, cuello y flecos
const tassel = (c, s = 1) => { const TH = T(), g = new TH.Group(), m = Mt(c, { roughness: .85 }); g.add(mesh(new TH.SphereGeometry(.05 * s, 10, 8), m, 0, 0, 0)); g.add(mesh(new TH.CylinderGeometry(.03 * s, .03 * s, .05 * s, 10), Mt(0xe8bc50, { metalness: .35, roughness: .3 }), 0, -.06 * s, 0));
  const fr = mesh(new TH.CylinderGeometry(.035 * s, .07 * s, .26 * s, 14, 1, true), Mt(c, { map: fringeTex(), roughness: .9, side: 2 }), 0, -.21 * s, 0); g.add(fr); return g; };
// bonshō: perfil de la campana (radio, y, v); v = altura normalizada para pintar bandas, paneles y loto
const BY0 = -1.87, BY1 = -.1, bv = (y) => (y - BY0) / (BY1 - BY0);
const BELL = [[0, -.1], [.16, -.12], [.3, -.18], [.4, -.28], [.45, -.42], [.465, -.6], [.47, -.9], [.48, -1.2], [.5, -1.5], [.53, -1.7], [.56, -1.8], [.565, -1.86], [.53, -1.875], [.47, -1.75, 0], [.44, -1.4, 0], [.42, -.8, 0], [.36, -.45, 0], [0, -.36, 0]].map(p => p.length > 2 ? p : [p[0], p[1], bv(p[1])]);
const bellR = (y) => { for (let k = 1; k < 12; k++) { const a = BELL[k - 1], b = BELL[k]; if (y <= a[1] && y >= b[1]) return a[0] + (b[0] - a[0]) * (a[1] - y) / (a[1] - b[1]); } return .47; };
// textura de bronce con pátina: obi (bandas) arriba, en medio y abajo, kesadasuki (bandas verticales dobles), paneles y loto del tsukiza
let _bellT = null; const bellTex = () => _bellT || (_bellT = ctex(1024, 512, (g, W, H) => { const yc = (y) => (1 - bv(y)) * H;
  g.fillStyle = '#4c6244'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${rnd(80, 130) | 0},${rnd(150, 190) | 0},${rnd(130, 160) | 0},${rnd(.06, .22)})`; g.beginPath(); g.arc(rnd(0, W), rnd(0, H), rnd(2, 12), 0, 7); g.fill(); } // verdín
  for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(30,24,14,${rnd(.05, .2)})`; const x = rnd(0, W); g.fillRect(x, rnd(0, H), rnd(1, 3), rnd(20, 120)); } // escurridos
  const band = (y0, y1, c = '#7a6a3c') => { const a = yc(y0), b = yc(y1); g.fillStyle = c; g.globalAlpha = .85; g.fillRect(0, a, W, b - a); g.globalAlpha = 1; g.fillStyle = 'rgba(255,230,160,.35)'; g.fillRect(0, a, W, 2); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, b - 2, W, 2); };
  band(-.5, -.56); band(-.98, -1.06); band(-1.5, -1.58); band(-1.66, -1.86, '#6a5a32');
  // karakusa (enredadera) en la banda de abajo
  g.strokeStyle = 'rgba(200,170,100,.55)'; g.lineWidth = 3; for (let x = 0; x < W; x += 48) { g.beginPath(); g.arc(x + 24, (yc(-1.7) + yc(-1.82)) / 2, 14, Math.PI * .2, Math.PI * 1.6); g.stroke(); }
  for (const u of [.125, .375, .625, .875]) for (const dx of [-10, 10]) { g.fillStyle = '#7a6a3c'; g.globalAlpha = .85; g.fillRect(u * W + dx - 4, yc(-.5), 8, yc(-1.5) - yc(-.5)); g.globalAlpha = 1; g.fillStyle = 'rgba(255,230,160,.3)'; g.fillRect(u * W + dx - 4, yc(-.5), 2, yc(-1.5) - yc(-.5)); }
  // tsukiza (loto) a los dos lados (u = .25 y .75)
  for (const u of [.25, .75]) { const cx = u * W, cy = yc(-1.2); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.fillStyle = '#8a7a44'; g.beginPath(); g.ellipse(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 18, 9, a, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,30,10,.6)'; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#a8955a'; g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill(); }
  // texto grabado (lámina de inscripción) en el panel de abajo al frente
  g.fillStyle = 'rgba(20,24,14,.45)'; for (let c = 0; c < 4; c++) for (let r = 0; r < 6; r++) g.fillRect(W * .5 - 34 + c * 18, yc(-1.12) + r * 14, 10, 8);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 6; r++) g.fillRect(-34 + c * 18 + (c < 2 ? W : 0), yc(-1.12) + r * 14, 10, 8); }));
// loto del tsukiza (pétalos en relieve)
let _lotT = null; const lotusTex = () => _lotT || (_lotT = ctex(256, 256, (g, W, H) => { g.translate(128, 128); for (const [n, r, c] of [[12, 112, '#7a6a36'], [8, 80, '#a8945a']]) for (let k = 0; k < n; k++) { g.save(); g.rotate(k / n * TAU); const gr = g.createLinearGradient(0, 0, 0, -r); gr.addColorStop(0, '#5a4a20'); gr.addColorStop(1, c); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -r * .55, r * .2, r * .48, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,20,6,.7)'; g.lineWidth = 3; g.stroke(); g.restore(); }
  g.fillStyle = '#c8b070'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.fillStyle = '#6a5a28'; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; g.beginPath(); g.arc(Math.cos(a) * 18, Math.sin(a) * 18, 5, 0, 7); g.fill(); } }));
// botones nyū (4 paneles × 3 × 3) en una sola malla
let _nyu = null; const nyuGeo = () => { if (_nyu) return _nyu; const TH = T(), b = new TH.SphereGeometry(.03, 8, 6), parts = [];
  for (let p = 0; p < 4; p++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const a = (p * .25 + (c - 1) * .068) * TAU, y = -.65 - r * .13, rr = bellR(y) + .006; parts.push([b, mtx(Math.sin(a) * rr, y, Math.cos(a) * rr, 0, a, 0, 1, 1, .75)]); }
  return (_nyu = merge(parts)); };
// madera de la tarima (hinoki): tablones con juntas y clavos
const plankTex = () => ctex(512, 512, (g, W, H) => { g.fillStyle = '#d9b07a'; g.fillRect(0, 0, W, H); const n = 6, h = H / n;
  for (let r = 0; r < n; r++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,235,200' : '90,50,20'},${rnd(.04, .12)})`; g.fillRect(0, r * h, W, h);
    for (let k = 0; k < 16; k++) { const y0 = r * h + rnd(4, h - 4), ph = rnd(0, 6), f = rnd(1, 2); g.strokeStyle = `rgba(100,60,25,${rnd(.12, .35)})`; g.lineWidth = rnd(.6, 2); g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x / W * TAU * f + ph) * 2.5); g.stroke(); }
    g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, r * h, W, 2.5); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(0, r * h + 2.5, W, 1.5);
    const cut = rnd(80, 430); g.fillStyle = 'rgba(40,22,10,.45)'; g.fillRect(cut, r * h, 2, h); for (const x of [cut - 14, cut + 14]) { g.fillStyle = 'rgba(30,20,12,.7)'; g.beginPath(); g.arc(x, r * h + h / 2, 2.6, 0, 7); g.fill(); } } }, 1);
let _granT = null; const granTex = () => _granT || (_granT = ctex(256, 256, (g, W, H) => { g.fillStyle = '#8f8a80'; g.fillRect(0, 0, W, H); for (let k = 0; k < 3000; k++) { const v = rnd(70, 200) | 0; g.fillStyle = `rgba(${v},${v},${v - 6},${rnd(.2, .5)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 2.5), rnd(1, 2.5)); } }, 1));
// papel encerado del chōchin: costillas de bambú y luz que se cuela
let _ribT = null; const ribTex = () => _ribT || (_ribT = ctex(128, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#d8d8d8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(1, '#d8d8d8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let y = 8; y < H; y += 16) { g.fillStyle = 'rgba(60,40,20,.35)'; g.fillRect(0, y, W, 2.5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y + 2.5, W, 1); } }, 1));

// arce japonés (momiji) de colores de otoño
const momiji = (s = 1) => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(.12 * s, .2 * s, 1.6 * s, 7), Mt(0x6b3a1f), 0, .8 * s, 0));
  const cs = [0xe5391f, 0xf26b1d, 0xf7b32b, 0xd62a4e]; for (let k = 0; k < 5; k++) { const b = mesh(new TH.IcosahedronGeometry(rnd(.65, .95) * s, 0), Mt(cs[k % 4], { flatShading: true, roughness: .8 })); b.position.set(rnd(-.7, .7) * s, rnd(1.8, 2.6) * s, rnd(-.5, .5) * s); g.add(b); } return g; };
// farolito de papel (chōchin)
const chochin = (c = 0xd8342a) => { const TH = T(), g = new TH.Group(); const b = mesh(new TH.SphereGeometry(.17, 20, 14), new TH.MeshStandardMaterial({ color: c, map: ribTex(), roughness: .7, emissive: 0x000000 })); b.scale.y = 1.25; g.add(b);
  g.add(mesh(new TH.CylinderGeometry(.09, .09, .05, 10), Mt(0x222222), 0, .22, 0)); g.add(mesh(new TH.CylinderGeometry(.09, .09, .05, 10), Mt(0x222222), 0, -.22, 0)); g.userData.b = b; return g; };

// fondo: atardecer saturado, montañas lejanas con un volcán nevado, pagoda, salón, torii, arces rojos y faroles
const scenery = (st, sc, zb) => { const TH = T(), PT = G.FZ_PARTS;
  const sun = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd27a, transparent: true, depthWrite: false, fog: false })); sun.scale.set(34, 34, 1); sun.position.set(14, 12, -95); sc.add(sun);
  const disc = mesh(new TH.CircleGeometry(4.2, 32), new TH.MeshBasicMaterial({ color: 0xfff0c2, fog: false })); disc.position.set(14, 12, -96); sc.add(disc);
  const mc = [0x7a5aa8, 0x9068b8, 0x6c4f9c, 0x8a5fa8]; for (let k = 0; k < 7; k++) { const h = rnd(9, 16); const m = mesh(new TH.ConeGeometry(rnd(12, 18), h, 7), new TH.MeshStandardMaterial({ color: mc[k % 4], flatShading: true, roughness: 1, fog: false })); m.position.set(-60 + k * 20, h / 2 - 1, -80 - rnd(0, 10)); sc.add(m); }
  const fj = new TH.Group(); fj.position.set(-14, 0, -70); sc.add(fj); fj.add(mesh(new TH.ConeGeometry(22, 18, 24, 1, true), new TH.MeshStandardMaterial({ color: 0x5b6fb8, roughness: 1, fog: false }), 0, 9, 0)); fj.add(mesh(new TH.ConeGeometry(7.4, 6, 24), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .9, fog: false }), 0, 15.1, 0));
  // colinas verdes y arces
  for (let k = 0; k < 6; k++) { const m = mesh(new TH.SphereGeometry(rnd(8, 12), 12, 8), Mt([0x3f9b4a, 0x58b25a, 0x2f8a46][k % 3], { flatShading: true })); m.scale.y = .45; m.position.set(-30 + k * 12, 0, zb - 20 - rnd(0, 6)); sc.add(m); }
  const pg = PT.pagoda(5, 0xd02a2a, 0x33333d, 1.25); pg.position.set(-11, 0, zb - 7); sc.add(pg);
  const h = PT.hall(9, 4, 0xd02a2a); h.position.set(2, 0, zb - 5); sc.add(h);
  const to = PT.torii(1.6, 0xf04a2a); to.position.set(11, 0, zb - 4); sc.add(to);
  for (let k = 0; k < 10; k++) { const t = momiji(rnd(1.1, 1.6)); const s = k < 5 ? -1 : 1; t.position.set(s * (9 + (k % 5) * 2.6), 0, zb - 1 - rnd(0, 5) - (k % 2) * 2); sc.add(t); }
  for (let k = 0; k < 4; k++) { const p = PT.pine(rnd(1.4, 1.9)); p.position.set(-16 + k * 10.5, 0, zb - 12 - rnd(0, 3)); sc.add(p); }
  for (const x of [-7.5, 7.5]) { const l = PT.lanternStone(1.4); l.position.set(x, 0, zb + 2); sc.add(l); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa040, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.set(2.4, 2.4, 1); gl.position.set(x, 1.65, zb + 2); sc.add(gl); }
  // cuerda con farolitos colgando sobre el patio
  const garland = []; for (let k = 0; k < 13; k++) { const x = -15 + k * 2.5, y = 7.2 - Math.sin(k / 12 * Math.PI) * 1.2; const c = chochin([0xd8342a, 0xf2a02a, 0xffffff][k % 3]); c.position.set(x, y, zb + 1); c.userData.b.material.emissive.set(0x6a1a00); sc.add(c); garland.push(c); }
  // hojas de arce que caen
  const leaves = []; for (let k = 0; k < 26; k++) { const s = new TH.Mesh(new TH.CircleGeometry(rnd(.14, .22), 5), new TH.MeshStandardMaterial({ color: [0xe5391f, 0xf26b1d, 0xf7b32b, 0xc81e3a][k % 4], side: 2, roughness: .8 })); s.rotation.set(rnd(0, 6), rnd(0, 6), 0); s.position.set(rnd(-16, 16), rnd(0, 10), rnd(zb, 6)); s.userData.v = [rnd(-.4, .4), rnd(.5, 1.1), rnd(0, TAU)]; sc.add(s); leaves.push(s); }
  return (t, dt) => { leaves.forEach(s => { const v = s.userData.v; s.position.x += (v[0] + Math.sin(t * 1.3 + v[2]) * .6) * dt; s.position.y -= v[1] * dt; s.rotation.x += dt * 2.2; s.rotation.y += dt * 1.4; if (s.position.y < 0) { s.position.y = rnd(8, 11); s.position.x = rnd(-16, 16); } });
    garland.forEach((c, k) => { c.rotation.z = Math.sin(t * 1.7 + k) * .08; }); };
};

// anillo de «toca ahora» (se encoge hasta cerrarse sobre el tronco)
const ringTex = (c, fixed = false) => X().canvasTex(256, 256, g => {
  g.translate(128, 128);
  const arc = (r, width, color, a = 0, b = TAU) => {
    g.beginPath(); g.arc(0, 0, r, a, b);
    g.lineWidth = width; g.strokeStyle = color; g.stroke();
  };
  arc(95, 20, '#2c193d');
  arc(95, 14, fixed ? '#ffeaba' : c);
  arc(101, 3, '#fffdf4');
  for (let j = 0; j < 4; j++) {
    if (fixed) {
      g.beginPath(); g.moveTo(0, -72); g.lineTo(-13, -96); g.lineTo(0, -122); g.lineTo(13, -96); g.closePath();
      g.fillStyle = '#ffbf3c'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#382048'; g.stroke();
      g.fillStyle = '#fffbd5'; g.fillRect(-4, -104, 8, 13);
    } else arc(95, 6, '#ffffff', .12, .46);
    g.rotate(Math.PI / 2);
  }
});
const labelSprite = (txt, c = '#ffd23a', w = 512, sz = 96) => { const TH = T(), t = X().canvasTex(w, 160, (g) => { g.font = `900 ${sz}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#3b1a00'; g.strokeText(txt, w / 2, 84); g.fillStyle = c; g.fillText(txt, w / 2, 84); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 10; s.scale.set(w / 160 * .5, .5, 1); return s; };
const pop = (st, at, txt, color) => { const s = labelSprite(txt, color, 768, 88); s.scale.multiplyScalar(1.3); s.position.copy(at); st.s.add(s); const t0 = performance.now(); st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1000; s.position.y += dt * 1.1; s.material.opacity = k < .65 ? 1 : 1 - (k - .65) / .35; return k < 1; } }); };

// Desfase en radianes. Las tres bandas escalan junto con el péndulo.
const desfaseGong = (p,suerte,punto) => {
  const borde = .38*p.win, u = Math.abs(punto*2-1);
  const d = suerte < p.skill*.52 ? borde*u : suerte < p.skill ?
    borde + (p.win-borde)*u : p.win + .5*u;
  return punto < .5 ? -d : d;
};
const cerrarGong = (t,D,P) => t >= D && (!P.some(p => p.armed) || t >= D + 2.4);

MINI.campana = { n: 'Columpio del Gong', e: '',
  d: 'Cuando el aro de tu color alcance la marca dorada, pulsa una vez. Enciende un farol con un acierto y dos si es perfecto. Un fallo por poco conserva la carga. Un fallo claro apaga un farol. Con cuatro suena la campana. Gana quien consiga más golpes en 30 segundos. En empate cuentan los faroles encendidos.',
  how: () => 'Pulsa cuando coincidan los aros',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ff6a4d', '#ffae6b', '#ffe6bf'); st.setScene(sc); const n = S0.pl.length, D = 30;
    sc.fog = new TH.Fog(0xffb27a, 45, 160);
    const two = st.portrait && n > 2; // en vertical con 3-4: dos filas y la de atrás sobre una terraza alta (así nadie tapa a nadie)
    const W = 3.9, ZB = two ? -4.8 : 0, YB = two ? 3.1 : 0;
    // suelo de piedra con borde de musgo
    const floor = G.FZM5.stoneFloor(sc);
    // El paquete reducido de Three no exporta RepeatWrapping.
    const paving = floor && floor.material.map;
    if (paving) paving.wrapS = paving.wrapT = TH.RepeatWrapping ?? 1000;
    const moss = mesh(new TH.PlaneGeometry(80, 18), Mt(0x5aa64a, { roughness: 1 })); moss.rotation.x = -Math.PI / 2; moss.position.set(0, .01, ZB - 14); sc.add(moss);
    const tick = scenery(st, sc, ZB - 3);
    if (two) { const tr = mesh(new TH.BoxGeometry(9.4, YB, 3), Mt(0xa89f8c, { roughness: 1 }), 0, YB / 2, ZB - .2); sc.add(tr); const lip = mesh(new TH.BoxGeometry(9.6, .18, 3.2), Mt(0x8c8372), 0, YB, ZB - .2); sc.add(lip);
      for (let k = 0; k < 4; k++) { const s = mesh(new TH.BoxGeometry(2.2, YB * (k + 1) / 5, .5), Mt(0xbdb4a2), 0, YB * (k + 1) / 10, ZB + 1.55 + (3 - k) * .5); sc.add(s); } // escalones al centro
      for (const x of [-4.9, 4.9]) { const l = G.FZ_PARTS.lanternStone(1); l.position.set(x, YB, ZB - .2); sc.add(l); } }
    const wood = Mt(0xa8322a, { roughness: .55 }), dark = Mt(0x2b2b33), gold = Mt(0xd4af37, { metalness: .7, roughness: .3 }), bronze = Mt(0x4f6a4a, { metalness: .6, roughness: .38 });
    const PX = -1.05, PY = 3.35, L = 1.25, HL = .5, AC = .42; // pivote del tronco, largo de cuerdas, medio tronco, ángulo donde toca la campana
    const pos = (i) => { if (!two) return [F.laneX(i, n, W), 0, 0]; const back = i >= 2; const m = back ? n - 2 : 2, k = back ? i - 2 : i; return [F.laneX(k, m, W), back ? YB : 0, back ? ZB : 1.3]; };
    const P = [];
    for (let i = 0; i < n; i++) { const [x, y, z] = pos(i), g = new TH.Group(); g.position.set(x, y, z); sc.add(g); const pc = col(i);
      // plataforma de piedra con borde del color del jugador
      // (premium) zócalo de granito, tarima de hinoki y marco laqueado del color del jugador con herrajes dorados
      const gr0 = granTex(); g.add(mesh(new TH.BoxGeometry(3.56, .14, 2.46), Mt(0xffffff, { map: gr0, roughness: .95 }), -.1, .07, .2));
      const pt = plankTex(); pt.repeat.set(1.6, 1.1); g.add(mesh(new TH.BoxGeometry(3.3, .08, 2.2), Mt(0xffffff, { map: pt, roughness: .6 }), -.1, .17, .2));
      const em = Mt(pc, { roughness: .28, metalness: .1, emissive: pc, emissiveIntensity: .25 }), gld = Mt(0xe8bc50, { metalness: .35, roughness: .3, emissive: 0x3a2800, emissiveIntensity: .4 }); let edge = null;
      for (const s of [-1, 1]) { const e1 = mesh(new TH.BoxGeometry(3.46, .1, .12), em, -.1, .19, .2 + s * 1.17); g.add(e1); edge = edge || e1; g.add(mesh(new TH.BoxGeometry(.12, .1, 2.22), em, -.1 + s * 1.67, .19, .2)); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new TH.BoxGeometry(.2, .12, .2), gld, -.1 + sx * 1.67, .2, .2 + sz * 1.17));
      for (const sx of [-1, 1]) g.add(mesh(new TH.BoxGeometry(.5, .014, .05), gld, -.1 + sx * .9, .245, 1.37)); // tiras doradas sobre el marco
      // campanario: postes rojos atrás, vigas y techo
      for (const px of [-1.55, 1.25]) { g.add(mesh(new TH.CylinderGeometry(.11, .13, 3.6, 10), wood, px, 1.9, -.65)); g.add(mesh(new TH.BoxGeometry(.34, .22, .34), dark, px, .33, -.65)); g.add(mesh(new TH.BoxGeometry(.18, .18, .95), wood, px, PY + .05, -.2)); }
      g.add(mesh(new TH.BoxGeometry(3.3, .22, .24), wood, -.15, PY + .05, .22)); g.add(mesh(new TH.BoxGeometry(3.3, .22, .24), wood, -.15, PY + .05, -.65));
      if (!two) { const rf = G.FZ_PARTS.roof(3.9, 2.1, 1.0, 0x3d8a78); rf.position.set(-.15, PY + .2, -.2); g.add(rf); g.add(mesh(new TH.SphereGeometry(.13, 10, 8), gold, -.15, PY + 1.25, -.2)); }
      else { // vista de arriba: sin techo (taparía el tronco); viga curva tipo torii con cuerda sagrada
        const kb = mesh(new TH.BoxGeometry(3.7, .2, .5), Mt(0x30303a), -.15, PY + .32, -.2); g.add(kb); for (const s2 of [-1, 1]) { const tip = mesh(new TH.BoxGeometry(.5, .2, .5), Mt(0x30303a), -.15 + s2 * 1.95, PY + .42, -.2); tip.rotation.z = s2 * .3; g.add(tip); }
        const sh = mesh(new TH.CylinderGeometry(.07, .07, 3.2, 8), Mt(0xf3e1b0, { roughness: 1 }), -.15, PY + .12, .36); sh.rotation.z = Math.PI / 2; g.add(sh); }
      // 4 farolitos en la viga de enfrente = fuerza del columpio
      const lamps = []; for (let k = 0; k < 4; k++) { const c = chochin(pc); c.userData.pc = pc; c.position.set(-1.45 + k * .48, PY - .36, .32); g.add(c); g.add(mesh(new TH.CylinderGeometry(.012, .012, .2, 4), Mt(0x222222), -1.45 + k * .48, PY - .1, .32)); lamps.push(c); }
      // campana de bronce
      const bell = new TH.Group(); bell.position.set(.62, PY - .05, 0); g.add(bell);
      // (premium) bonshō torneado: ryūzu (asa de dragones) con hōju, cuerpo con pátina, bandas, kesadasuki, botones nyū y tsukiza de loto
      const bz = Mt(0xffffff, { map: bellTex(), metalness: .3, roughness: .45, side: 2 }), bzD = Mt(0x6d7a50, { metalness: .35, roughness: .38 }), iron = Mt(0x26262c, { metalness: .6, roughness: .45 });
      bell.add(mesh(new TH.CylinderGeometry(.03, .03, .16, 8), iron, 0, .03, 0)); bell.add(mesh(new TH.TorusGeometry(.05, .014, 6, 14), iron, 0, -.03, 0));
      const ry = mesh(new TH.TorusGeometry(.12, .04, 10, 20, Math.PI), bzD, 0, -.09, 0); bell.add(ry); for (const s of [-1, 1]) { bell.add(mesh(new TH.SphereGeometry(.055, 10, 8), bzD, s * .12, -.1, 0)); bell.add(mesh(new TH.ConeGeometry(.03, .09, 8), bzD, s * .17, -.1, 0).rotateZ(s * Math.PI / 2)); }
      bell.add(mesh(new TH.SphereGeometry(.045, 10, 8), bzD, 0, .08, 0)); bell.add(mesh(new TH.ConeGeometry(.03, .07, 8), bzD, 0, .14, 0));
      bell.add(mesh(lathe(BELL, 40), bz)); bell.add(mesh(nyuGeo(), Mt(0x8a9258, { metalness: .35, roughness: .32 })));
      for (const [y, r] of [[-.53, .012], [-1.02, .014], [-1.54, .012], [-1.86, .02]]) { const rr = mesh(new TH.TorusGeometry(bellR(y) + .004, r, 5, 48), bzD, 0, y, 0); rr.rotation.x = Math.PI / 2; bell.add(rr); }
      const boss = mesh(new TH.CylinderGeometry(.13, .15, .05, 24), [Mt(0x9a8a50, { metalness: .35, roughness: .3 }), bzD, bzD], -bellR(-1.2) - .01, -1.2, 0); boss.rotation.z = Math.PI / 2; bell.add(boss); // tsukiza, donde pega el tronco
      const lot = mesh(new TH.CircleGeometry(.13, 24), Mt(0xffffff, { map: lotusTex(), metalness: .3, roughness: .35, transparent: true }), -bellR(-1.2) - .037, -1.2, 0); lot.rotation.y = -Math.PI / 2; bell.add(lot);
      const bglow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); bglow.scale.set(3, 3, 1); bglow.position.set(0, -1.1, .2); bell.add(bglow);
      // tronco (shumoku) colgado de 2 cuerdas paralelas: se columpia sin girar
      // (premium) shumoku de zelkova: veta, caras con anillos (la que golpea, gastada), aros de hierro, cuerdas trenzadas amarradas y borlas del color del jugador
      const log = new TH.Group(); g.add(log); const lm = mesh(new TH.CylinderGeometry(.17, .17, HL * 2, 20, 1), [Mt(0xffffff, { map: logTex(), roughness: .7 }), Mt(0xffffff, { map: endTex(true), roughness: .8 }), Mt(0xffffff, { map: endTex(false), roughness: .8 })]); lm.rotation.z = -Math.PI / 2; log.add(lm);
      for (const s of [-1, 1]) { const ib = mesh(new TH.TorusGeometry(.176, .016, 6, 28), iron, s * (HL - .09), 0, 0); ib.rotation.y = Math.PI / 2; log.add(ib);
        const rw = mesh(new TH.TorusGeometry(.18, .026, 6, 24), cordMat('#efe2b8', '#b9a576', 6), s * .38, 0, 0); rw.rotation.y = Math.PI / 2; log.add(rw); const rw2 = rw.clone(); rw2.position.x = s * .33; log.add(rw2); }
      const cc = mesh(new TH.TorusGeometry(.18, .03, 6, 24), cordMat(C.COLS[i], '#ffffff', 6), 0, 0, 0); cc.rotation.y = Math.PI / 2; log.add(cc);
      for (const dx of [-.06, .06]) { const tl = tassel(pc, 1.1); tl.position.set(dx, -.2, .02); log.add(tl); log.add(mesh(new TH.CylinderGeometry(.008, .008, .06, 4), cordMat(C.COLS[i], '#ffffff', 2), dx, -.17, .02)); }
      const ra = rope(), rb = rope(), pull = rope(.034, C.COLS[i], '#ffffff'); g.add(ra, rb, pull); for (const s of [-1, 1]) { g.add(mesh(new TH.TorusGeometry(.06, .02, 6, 12), iron, PX + s * .38, PY - .06, 0)); g.add(mesh(new TH.BoxGeometry(.16, .04, .16), iron, PX + s * .38, PY + .0, 0)); }
      const pt2 = tassel(pc, 1.4); g.add(pt2);
      // anillo que se cierra (en la posición de atrás del todo) y letrero ¡AHORA!
      const ring = new TH.Sprite(new TH.SpriteMaterial({ map: ringTex(C.COLS[i]), transparent: true, depthWrite: false, depthTest: false })); ring.renderOrder = 9; g.add(ring);
      const tgt = new TH.Sprite(new TH.SpriteMaterial({ map: ringTex('#ffffff', true), transparent: true, opacity: .45, depthWrite: false, depthTest: false })); tgt.renderOrder = 8; g.add(tgt);
      const now = labelSprite('¡AHORA!', '#ffe14a', 512, 92); now.visible = false; g.add(now);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(-1.25, .24, 1.05); g.add(mon);
      g.userData.tagY = PY + 1.7;
      P.push({ g, bell, bglow, log, ptas: pt2, ra, rb, pull, ring, tgt, now, lamps, mon, edge, pw: 0, A: .1, th: 1.1, om: 3.5, win: .6, pushed: false, idle: 0, armed: false, ring2: 0, cool: 0, gongs: 0, flash: 0, cpu: G.FZ_CPU(S0.pl[i]), skill: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'g', rnd(.62, .82)), err: 0 }); }
    // cámara: todos completos y de frente
    let aspecto;
    const encuadre = () => {
      aspecto = st.cam.aspect;
      if (two) st.look(new TH.Vector3(0, 3.6, ZB * .38), Math.max(11.4,5.7/aspecto), 7.6); else { const cv = F.camFor(st, n, W, 6); st.look(new TH.Vector3(-.2, 2.1, 0), cv.d * .92, cv.h * .62); }
    };
    encuadre(); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.g), 'sm'); P.forEach((p, i) => tg.set(i, 'Gong · 0'));
    const AMP = (pw) => .1 + pw * .075; // amplitud por farolitos (4 = llega a la campana)
    const lit = (p) => p.lamps.forEach((c, k) => { const on = k < p.pw, mt = c.userData.b.material; mt.color.set(on ? c.userData.pc : 0x6a625a); mt.emissive.set(on ? c.userData.pc : 0x000000); mt.emissiveIntensity = on ? .75 : 0; c.scale.setScalar(on ? 1.15 : .85); });
    const logAt = (p, a) => new TH.Vector3(PX + L * Math.sin(a), PY - L * Math.cos(a), 0);
    const phaseTo = (p, elapsed = 0) => { const m = (((p.th + elapsed * p.om) % TAU) + TAU) % TAU; return Math.min(m, TAU - m); }; // distancia (fase) al punto de atrás
    // Touch y mando comparten este reloj. Interpolar solo el tiempo desde
    // el último cuadro de Stage, respetando su límite al volver de una pausa.
    const tap = i => {
      const elapsed = Math.max(0, Math.min(.05, (performance.now() - st.last) / 1000 || 0)) * (st.pace || 1);
      pullAt(i, phaseTo(P[i], elapsed));
    };
    const pullAt = (i, d) => {
      const p = P[i];
      if (p.cool > 0 || !st._fzGo || p.armed || p.pushed) return;
      p.cool = .18;
      // Rozar el aro no cuesta un farol. Distinguir el roce de un
      // lanzamiento en otra mitad del ciclo para poder corregir el ritmo.
      if (d >= p.win && d < p.win + p.om * .05) {
        p.cool = .25;
        const tarde = Math.sin(p.th) >= 0;
        pop(st, p.g.position.clone().add(new TH.Vector3(-.5,2.2,.6)), tarde ? 'Tarde' : 'Antes', '#ffe9ad');
        return;
      }
      st.grada?.dar(i,d<p.win?(d<p.win*.38?'triunfo':'alegria'):'pena');
      if (d < p.win) { p.pushed = true; p.idle = 0; const perf = d < p.win * .38; p.pw = Math.min(4, p.pw + (perf ? 2 : 1)); lit(p);
        C.tone(perf ? 660 : 440, 0, .14, 'triangle', .06, perf ? 880 : 560); act(p.mon, 'jump', .7); p.pullTime = .28;
        const at = logAt(p, -p.A).add(p.g.position); st.burst(at, perf ? ['#ffd23a', '#fff'] : [C.COLS[i], '#fff'], perf ? 16 : 8, { spd: perf ? 2.4 : 1.5, size: .3 });
        pop(st, at.clone().add(new TH.Vector3(0, .7, .3)), perf ? '¡Doble!' : '¡Bien!', perf ? '#ffd23a' : '#bff'); if (p.pw >= 4) p.armed = true; }
      else { p.pw = Math.max(0, p.pw - 1); lit(p); p.cool = .4; C.tone(150, 0, .18, 'sine', .07, 100); act(p.mon, 'fall', .8); pop(st, p.g.position.clone().add(new TH.Vector3(-1.2, 2.2, .6)), '¡Uy!', '#ff9a9a'); } };
    const gong = (p, i) => { p.gongs++; p.ring2 = 1; p.pushed = false; p.nextPull = null; p.armed = false; const f = 82 * (1 + i * .07); C.tone(f, 0, 3.4, 'sine', .22); C.tone(f * 2.76, 0, 2.2, 'sine', .07); C.tone(f * 5.4, 0, 1.1, 'sine', .03); C.tone(f * 1.5, .02, 2.6, 'triangle', .05);
      const at = p.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(-.5, -1.2, .3)); st.burst(at, ['#ffd23a', '#fff', C.COLS[i]], 34, { spd: 4.5, size: .5 });
      // Cuatro batientes en el punto de contacto del gong.
      G.FZ_HUELLA?.(st,i,at,'M-14-6Q0-15 14-6L8 7L0 11L-8 7Z','#fe6729',4,2.35,0,-.37);
      // onda de sonido que se expande
      const wv = mesh(new TH.RingGeometry(.5, .62, 40), new TH.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, depthWrite: false, side: 2 })); wv.position.copy(at); st.s.add(wv); const t0 = performance.now();
      st.fx.push({ obj: wv, upd: (now2) => { const k = (now2 - t0) / 900; wv.scale.setScalar(1 + k * 5); wv.material.opacity = 1 - k; wv.quaternion.copy(st.cam.quaternion); return k < 1; } });
      pop(st, p.g.position.clone().add(new TH.Vector3(.4, PY + 1.2, .4)), '¡GONG!', '#ffd23a'); tg.set(i, 'Gong · ' + p.gongs); act(p.mon, 'cheer', 1.3);
      // cada gong: más rápido y distinto (no lineal), ventana más justa
      p.pw = 1; lit(p); // Mismo péndulo para jugadores con el mismo número de campanadas.
      p.om = (st.edicion==='g:campana') ? (p.gongs%2 ? 4.85 : 3.15) : Math.min(6, 3.78 + p.gongs * .31); p.win = Math.max(p.om * .098, .6 - p.gongs * .05); p.A = AMP(4); };
    P.forEach(lit);
    // (premium) el tronco y sus cuerdas ya cuelgan en su lugar durante la cuenta regresiva (antes salían hasta empezar)
    P.forEach(p => { const c = logAt(p, -p.A * Math.cos(p.th)); p.log.position.copy(c); linkTo(p.ra, new TH.Vector3(PX - .38, PY - .06, 0), c.clone().add(new TH.Vector3(-.38, .12, 0))); linkTo(p.rb, new TH.Vector3(PX + .38, PY - .06, 0), c.clone().add(new TH.Vector3(.38, .12, 0)));
      const hand = p.mon.position.clone().add(new TH.Vector3(.22, .78, .05)); linkTo(p.pull, hand, c.clone().add(new TH.Vector3(-HL, 0, 0))); p.ptas.position.copy(hand).add(new TH.Vector3(-.04, -.04, 0)); p.ring.visible = false; });
    st._fzGo = false;
    let ultimoAviso = -1;
    const off = C.pads(S0.pl, 'tap', tap), pulso = G.FZ_COMPAS(S0.pl); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(Math.min(D,t)); tick(t, dt);
      if (st.cam.aspect !== aspecto) encuadre();
      if (t >= D) st._fzGo = false;
      // Dejar llegar al bronce cada golpe encargado antes de la sirena.
      // Los demás marcadores quedan congelados, también para el desempate.
      P.forEach((p, i) => {
        if (t >= D && !p.armed) {
          p.ring.visible = p.now.visible = p.tgt.visible = false;
          p.bell.rotation.z = 0; p.bglow.material.opacity = 0; p.mon.userData.lean = 0;
          pulso(i, p.pw + '/4', 'espera', p.pw/4); return;
        }
        p.cool -= dt; const m0 = ((p.th % TAU) + TAU) % TAU; p.th += dt * p.om; const m1 = ((p.th % TAU) + TAU) % TAU;
        if (m0 < Math.PI && m1 >= Math.PI) { if (!p.pushed && p.pw < 4) { p.idle++; if (p.idle >= 2) { p.idle = 0; p.pw = Math.max(0, p.pw - 1); lit(p); } } p.pushed = false; } // pasó adelante: nuevo ciclo
        const tA = p.armed ? AC + .08 : AMP(p.pw); p.A += (tA - p.A) * (1 - Math.exp(-dt * 2.2));
        let a = -p.A * Math.cos(p.th);
        if (p.armed && a >= AC) { a = AC; gong(p, i); p.th = Math.PI + .35; } // rebote
        const c = logAt(p, a); p.log.position.copy(c); p.log.rotation.z = Math.sin(t * 3 + i) * .02;
        linkTo(p.ra, new TH.Vector3(PX - .38, PY - .06, 0), c.clone().add(new TH.Vector3(-.38, .12, 0))); linkTo(p.rb, new TH.Vector3(PX + .38, PY - .06, 0), c.clone().add(new TH.Vector3(.38, .12, 0)));
        const hand = p.mon.position.clone().add(new TH.Vector3(.22, .78, .05)); linkTo(p.pull, hand, c.clone().add(new TH.Vector3(-HL, 0, 0))); p.ptas.position.copy(hand).add(new TH.Vector3(-.04, -.04, 0));
        // Una postura por fase, sin acumular inclinación por cada cuadro.
        p.pullTime = Math.max(0, (p.pullTime || 0) - dt);
        p.mon.userData.lean = Math.max(0, -a) * .25 + .18 * (p.pullTime / .28) ** 2;
        // anillo: se cierra en la mitad de ciclo antes del punto de atrás
        const m = ((p.th % TAU) + TAU) % TAU, rem = TAU - m, back = logAt(p, -AMP(Math.min(4, p.pw))); p.tgt.position.copy(back); p.ring.position.copy(back); p.now.position.copy(back).add(new TH.Vector3(0, .85, .2));
        const showR = !p.armed && !p.pushed && rem < Math.PI; const u = showR ? rem / Math.PI : 0; p.ring.visible = showR; p.ring.scale.setScalar(1.27 + Math.max(0, rem - p.win) / (Math.PI - p.win) * 2); p.ring.material.opacity = showR ? Math.min(1, (1 - u) * 2.2) : 0;
        p.tgt.visible = !p.armed; p.tgt.scale.setScalar(.95); const inW = !p.armed && !p.pushed && p.cool <= 0 && phaseTo(p) < p.win; p.tgt.material.opacity = inW ? 1 : .6;
        const anticipo = showR && p.cool <= 0 && rem >= p.win && rem < p.win + .23*p.om;
        if (anticipo && !p.aviso && !p.cpu && t - ultimoAviso > .18) {
          ultimoAviso = t; C.tone(780,0,.072,'sine',.026,970);
        }
        p.aviso = anticipo;
        if (!p.armed) for (let j = p.pw; j < 4; j++) {
          const luz = j === p.pw && (anticipo || inW);
          p.lamps[j].scale.setScalar(luz ? 1.02 : .85);
          p.lamps[j].userData.b.material.emissive.set(luz ? 0x76562c : 0x000000);
          p.lamps[j].userData.b.material.emissiveIntensity = luz ? .7 : 0;
        }
        tg.guia?.(i,p.armed || p.pushed ? null : 1-phaseTo(p)/Math.PI,1-p.win/Math.PI,1,p.cool>0);
        if (p.armed || p.pushed) pulso(i, p.pw + '/4', 'acierto', p.pw / 4);
        else if (p.cool > 0) pulso(i, 'Pausa', 'aviso', 1 - p.cool / .4);
        else pulso(i, inW ? (phaseTo(p) < p.win * .38 ? '¡Doble!' : '¡Tira!') : 'Espera',
          inW ? 'toca' : 'espera', 1 - phaseTo(p) / Math.PI);
        if (inW) {
          const perfect = phaseTo(p) < p.win * .38;
          p.ring.visible = true; p.ring.material.opacity = 1;
          p.ring.scale.setScalar(1.03 + .24 * phaseTo(p) / p.win);
          p.now.material.color.set(perfect ? 0xffffff : 0xffd5a4);
        } p.now.visible = inW; if (inW) { const s = 1 + Math.sin(t * 22) * .08; p.now.scale.set(1.6 * s, .5 * s, 1); }
        p.edge.material.emissiveIntensity = inW ? .9 : .25;
        p.ring2 = Math.max(0, p.ring2 - dt * .6); p.bell.rotation.z = Math.sin(t * 24) * .07 * p.ring2; p.bglow.material.opacity = p.ring2 * .9;
        if (p.armed) p.lamps.forEach((c, k) => c.scale.setScalar(1.12 + Math.sin(t * 18 + k) * .1));
        // compu: toca cerca del cierre con algo de error
        // Una decisión por ciclo. Evaluar el desfase elegido, no el
        // primer cuadro que lo supera ni el semiciclo anterior.
        if (t < D && p.cpu && !p.armed && !p.pushed) {
          if (m0 < Math.PI && m1 >= Math.PI || p.nextPull == null && m >= Math.PI) {
            p.err = desfaseGong(p,Math.random(),Math.random());
            p.nextPull = p.th + rem + p.err;
          }
          if (p.nextPull != null && p.th >= p.nextPull) {
            pullAt(i, Math.abs(p.err));
            p.nextPull = Infinity;
          }
        }
      });
      tg.place(); return cerrarGong(t,D,P); });
    st._fzGo = false; off(); ck.rm(); P.forEach(p => { p.ring.visible = p.now.visible = false; }); await C.banner('¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].gongs * 10 + P[i].pw);
    const winners = order.filter(i => P[i].gongs === P[order[0]].gongs && P[i].pw === P[order[0]].pw);
    // Mantener order.sc para que Fiesta reparta los premios entre empates.
    tg.rm();
    const results = document.createElement('div');
    results.style.cssText = 'position:absolute;bottom:calc(3% + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(92vw,460px);box-sizing:border-box;border:2px solid #ffcf77;border-radius:18px;background:linear-gradient(#322454f7,#161433fb);color:white;padding:8px 14px;font:800 clamp(14px,2vw,19px)/1.4 system-ui;box-shadow:0 5px 14px #16083966;pointer-events:none';
    const layout = 'display:grid;grid-template-columns:minmax(0,1fr) clamp(56px,14vw,76px) clamp(72px,18vw,98px);align-items:center;text-align:center;gap:4px';
    const title = winners.length > 1 ? 'Primer puesto compartido' : 'Resultado';
    results.innerHTML = '<div style="'+layout+';color:#ffe29b;font-size:.86em"><span style="text-align:left">'+title+'</span><span>Golpes</span><span>Carga</span></div>';
    let rank = 1;
    order.forEach((i,j) => {
      const p = P[i], prev = P[order[j-1]];
      if (prev && (prev.gongs !== p.gongs || prev.pw !== p.pw)) rank = j+1;
      const row = document.createElement('div');
      row.style.cssText = layout + ';border-top:1px solid #ffffff30;padding:4px 0';
      const name = C.esc(S0.pl[i].name || 'Jugador ' + (i+1));
      row.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;border-left:5px solid ${C.COLS[i]};padding-left:7px"><b style="color:${rank===1?'#ffdc72':'#c7bffc'}">${rank}.º</b> ${name}</span>
        <b>${p.gongs}</b><span style="position:relative;padding-bottom:4px;font-size:.88em">${p.pw} / 4
        <i style="position:absolute;bottom:0;left:0;width:100%;height:4px;border-radius:4px;background:linear-gradient(90deg,#ffd45a ${25*p.pw}%,#756790 ${25*p.pw}%)"></i></span>`;
      results.appendChild(row);
    });
    document.getElementById('fzov').appendChild(results);
    try {
      for (const i of winners) {
        const w = P[i];
        act(w.mon, 'dance', 3);
        st.confetti(w.g.position.clone().setY(w.g.position.y + 4), Math.ceil(70 / winners.length));
      }
      C.sfx.fan();
      await sleep(2400);
    } finally { results.remove(); }
    return order;
  }
};
})();
