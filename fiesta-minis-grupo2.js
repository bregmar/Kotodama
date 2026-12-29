// Kotodama: minijuegos para todos (2 a 4 jugadores) de la Fiesta Kotodama, hechos por el hilo de duelos. Diseños propios.
// Mecánicas nuevas: clasificar cosas en su bote (Gomi) y sillas musicales con palanca (Zabuton).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, V = () => G.FZV, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const col = (i) => X().COLS[i];
// cámara que se aleja un poco en pantallas verticales para que quepan los 4
const vlook = (st, at, d, h) => { const a = st.cam.aspect || 1.5, k = a < 1.25 ? Math.max(1, Math.min(1.8, 1.1 / a) / (st.portrait ? 1.3 : 1)) : 1; st.look(at, d * k, h * (1 + (k - 1) * .6)); };
// orden final: más puntos primero; empate al azar
// orden.sc = puntos (sin el azar) para que la Fiesta reparta el premio a todos los empatados
const rank = (P) => { const o = P.map((p, i) => [i, p.pts + Math.random() * .01]).sort((a, b) => b[1] - a[1]).map(x => x[0]); o.sc = o.map(i => P[i].pts); return o; };

// ===================== Escenarios premium (2026-12-17, «escenarios deslumbrantes») =====================
// Gomi: calle de barrio japonés en la mañana (casas con tejas, postes de luz con cables, máquina expendedora, cerezos y Fuji).
const S3on = () => !!(G.FZ_SCN3 && G.FZ_SCN3.on());
const vending = (c1) => { const TH = T(), g = new TH.Group(), S3 = G.FZ_SCN3, t = S3.tex(S3.cv(128, 256, (c, w, h) => { c.fillStyle = '#eef6ff'; c.fillRect(0, 0, w, h); c.fillStyle = c1; c.fillRect(0, 0, w, 30); c.fillStyle = '#fff'; c.font = '900 20px system-ui'; c.textAlign = 'center'; c.fillText('つめた〜い', w / 2, 22);
    const cs = ['#e8262e', '#2a7be0', '#f2b21b', '#1e9a52', '#8a3ab0', '#ff7a1a', '#4ad0e0', '#ffffff']; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const x = 10 + k * 18.5, y = 40 + r * 38; c.fillStyle = cs[(r * 3 + k) % cs.length]; c.fillRect(x, y, 13, 24); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + 2, y + 2, 3, 20); c.fillStyle = '#d02a2a'; c.fillRect(x + 1, y + 28, 11, 4); }
    c.fillStyle = '#222'; c.fillRect(8, 200, w - 16, 40); c.fillStyle = '#444'; c.fillRect(90, 160, 24, 30); }));
  const body = new TH.Mesh(new TH.BoxGeometry(1, 1.9, .75), new TH.MeshStandardMaterial({ color: col2(c1), roughness: .4 })); body.position.y = .95; body.castShadow = true; g.add(body);
  const fr = new TH.Mesh(new TH.PlaneGeometry(.86, 1.72), new TH.MeshBasicMaterial({ map: t, color: new TH.Color(1.25, 1.25, 1.25) })); fr.position.set(0, .98, .38); g.add(fr); return g; };
const col2 = (c) => new (T().Color)(c);
const gomiDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low();
  S3.light(sc, { sky: '#e2f1ff', ground: '#7a6a58', hemi: 1.15, sunC: '#fff0d8', sun: 2.5, fog: ['#d4e6f6', 50, 240] });
  S3.sky(st, sc, { top: '#2f78d6', mid: '#8cc6f2', hor: '#eef7ff', low: '#d4e6f6', sun: [.7, .42, -1], sunC: '#fff3d8', clouds: .75, cloudK: 1.2 });
  S3.ranges(sc, { haze: '#d8e8f6', sunA: -.9, layers: [{ r: 260, h: 40, col: '#8fa6c8', rim: '#b9cbe6', fuji: [-1.95, 92, .38], snow: .62, mist: .6 }, { r: 190, h: 24, col: '#7f9a8a', rim: '#a8c0a8', seed: 3.1, mist: .55 }] });
  S3.mist(sc, { r: 150, h: 14, col: '#f2f8ff', a: .6 }); S3.puffs(st, sc, { pal: S3.PAL.day, n: 9, r: [190, 260], y: [45, 85], a0: -Math.PI * .95, a1: -Math.PI * .05 });
  S3.hideFloors(sc); S3.ground(sc, { kind: 'gravel', col: '#7d7f86', haze: '#c8d8e6', fade0: 20, fade1: 120 });
  const B = FX2.B(); for (let x = -16; x <= 16; x += 2) B.add('box', x, .012, 2.6, 1.1, .01, .12, 0xf2f2ea); // raya blanca de la calle
  // muro de bloques y casas con tejas
  for (let x = -18; x < 18; x += .8) B.add('box', x + .4, .55, -3.25, .78, 1.1, .25, FX2.shade(0xb9b2a4, ((x * 5) % 3) * .015)); B.add('box', 0, 1.13, -3.25, 36, .08, .3, 0x9a9488);
  sc.add(B.mesh({ noise: .04 }));
  const HC = [[0x3c4652, 0xf1e6d2], [0x7a3a2a, 0xe8dcc6], [0x2f5a4a, 0xf4ecdc], [0x3a3f58, 0xe6e0d4], [0x5a4a3a, 0xefe2c8]]; let k = 0;
  for (let x = -16; x <= 16; x += 4.6) { const [rf, wl] = HC[k++ % HC.length], h = FX2.house({ w: 3.6, d: 2.6, h: 1.5 + (k % 2) * .6, roof: rf, wall: wl }); h.position.set(x + (k % 2) * .4, 0, -5.6 - (k % 3) * .4); h.scale.setScalar(1.2); sc.add(h); }
  for (let x = -22; x <= 22; x += 5.4) { const [rf, wl] = HC[(k += 2) % HC.length], h = FX2.house({ w: 3.4, d: 2.6, h: 1.6 + (k % 3) * .5, roof: rf, wall: wl }); h.position.set(x, 0, -11.5 - (k % 2)); h.scale.setScalar(1.35); sc.add(h); }
  // postes de luz de concreto con cables que cuelgan (muy de Japón)
  const W = FX2.B(), poles = [[-9.5, -2.7], [-4.3, -2.9], [7.4, -2.7], [16, -2.9], [-18, -2.9]]; poles.forEach(([x, z]) => { W.add('cyl', x, 4, z, .26, 8, .26, 0x9a9690).add('box', x, 7.4, z, 1.6, .1, .12, 0x6a6660).add('box', x, 6.7, z, 1.2, .1, .12, 0x6a6660).add('cyl', x + .45, 6.2, z + .15, .34, .5, .34, 0x7a7a78); });
  const sag = (a, b, s) => { for (let j = 0; j < 12; j++) { const u0 = j / 12, u1 = (j + 1) / 12, P = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * s, a[2] + (b[2] - a[2]) * u]; W.seg(P(u0), P(u1), .018, 0, 0x2a2a2e, 'cyl6'); } };
  const ps = poles.slice().sort((a, b) => a[0] - b[0]); for (let i = 0; i < ps.length - 1; i++) [[-.7, 7.4, .5], [.7, 7.4, .55], [-.5, 6.7, .7], [.5, 6.7, .6], [0, 7.42, .4]].forEach(([dx, y, s]) => sag([ps[i][0] + dx, y, ps[i][1]], [ps[i + 1][0] + dx, y, ps[i + 1][1]], s));
  sc.add(W.mesh({ noise: .03 }));
  const vm = vending('#d8262e'); vm.position.set(-7.6, 0, -2.75); sc.add(vm); const vm2 = vending('#2a6ad0'); vm2.position.set(-6.5, 0, -2.75); sc.add(vm2);
  // cerezos en flor entre las casas, pétalos y luz de la mañana
  S3.grove(sc, () => FX2.sakura(), [[-12.2, -4.2, 1.3], [4.6, -4.4, 1.2], [12.6, -4.1, 1.35], [-3.6, -8.6, 1.5], [9.4, -9.2, 1.5], [-15.6, -9, 1.6], [18, -8.4, 1.6]], { variants: 3, cast: true });
  S3.motes(st, sc, { kind: 'petal', n: low ? 90 : 150, box: [0, 4, -1, 30, 8, 14], cols: ['#ffc2d8', '#ffaccb', '#fff0f5'], size: .26, fall: .55, wind: .7, sway: .5 }); };
// Zabuton: el cuarto del templo con pintura de pan de oro (pino, Fuji y olas), calado tallado con luz, rayos y polvo dorado
const goldPainting = () => { const S3 = G.FZ_SCN3; return S3.tex(S3.cv(1024, 400, (c, w, h) => {
  const gd = c.createLinearGradient(0, 0, w, h); gd.addColorStop(0, '#e8c46a'); gd.addColorStop(.5, '#f4d88a'); gd.addColorStop(1, '#d9ae52'); c.fillStyle = gd; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 40) for (let x = 0; x < w; x += 40) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,240,190' : '170,120,40'},${Math.random() * .16})`; c.fillRect(x, y, 40, 40); c.strokeStyle = 'rgba(150,105,35,.18)'; c.strokeRect(x + .5, y + .5, 40, 40); }
  // olas azules (seigaiha) abajo
  for (let r = 0; r < 4; r++) for (let x = -40; x < w + 40; x += 56) { const cx = x + (r % 2) * 28, cy = h - 6 - r * 14; for (let k = 3; k > 0; k--) { c.beginPath(); c.arc(cx, cy, k * 9, Math.PI, 0); c.fillStyle = k % 2 ? '#1f4f8a' : '#3e78b8'; c.fill(); c.strokeStyle = '#e8d48a'; c.lineWidth = 1.5; c.stroke(); } }
  // Fuji con nieve
  c.fillStyle = '#5a6f9a'; c.beginPath(); c.moveTo(470, h - 54); c.lineTo(640, 120); c.lineTo(700, 120); c.lineTo(900, h - 54); c.closePath(); c.fill(); c.fillStyle = '#fbf7ee'; c.beginPath(); c.moveTo(600, 175); c.lineTo(640, 120); c.lineTo(700, 120); c.lineTo(745, 178); c.lineTo(712, 166); c.lineTo(690, 182); c.lineTo(668, 164); c.lineTo(640, 184); c.lineTo(624, 168); c.closePath(); c.fill();
  // nubes doradas genji-gumo
  const cloud = (x, y, L) => { c.fillStyle = '#f7e2a0'; c.strokeStyle = 'rgba(160,110,30,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y); c.arc(x + L, y + 14, 14, -Math.PI / 2, Math.PI / 2); c.lineTo(x, y + 28); c.arc(x, y + 14, 14, Math.PI / 2, Math.PI * 1.5); c.fill(); c.stroke(); };
  cloud(420, 210, 260); cloud(760, 60, 200); cloud(120, 40, 180); cloud(560, 270, 300);
  // pino viejo a la izquierda
  c.strokeStyle = '#4a2e1a'; c.lineCap = 'round'; c.lineWidth = 26; c.beginPath(); c.moveTo(150, h); c.bezierCurveTo(130, 280, 240, 230, 210, 150); c.stroke(); c.lineWidth = 12; c.beginPath(); c.moveTo(200, 200); c.bezierCurveTo(260, 180, 320, 200, 380, 170); c.stroke(); c.beginPath(); c.moveTo(185, 260); c.bezierCurveTo(120, 240, 80, 250, 40, 230); c.stroke();
  [[210, 140, 70], [300, 165, 60], [380, 160, 52], [60, 220, 56], [140, 240, 46], [250, 110, 50]].forEach(([x, y, r]) => { c.fillStyle = '#1f4a2e'; c.beginPath(); c.ellipse(x, y, r, r * .42, 0, 0, 7); c.fill(); c.fillStyle = '#2f6a3e'; c.beginPath(); c.ellipse(x, y - 6, r * .82, r * .28, 0, 0, 7); c.fill(); });
  // grullas
  [[860, 160], [905, 130]].forEach(([x, y]) => { c.fillStyle = '#fbf7ee'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 30, y - 30, x - 50, y - 6); c.quadraticCurveTo(x - 20, y - 6, x, y); c.quadraticCurveTo(x + 26, y - 34, x + 48, y - 10); c.quadraticCurveTo(x + 20, y - 2, x, y); c.fill(); c.fillStyle = '#d02a2a'; c.fillRect(x + 2, y - 4, 4, 4); });
  })); };
const roomDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3;
  const pm = new TH.MeshStandardMaterial({ map: goldPainting(), roughness: .55 }), wall = (x0, x1) => { const m = new TH.Mesh(new TH.PlaneGeometry(x1 - x0, 4.3), pm.clone()); m.material.map = pm.map.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set((x1 - x0) / 11, 1); m.material.map.offset.set((x0 + 5.5) / 11, 0); m.position.set((x0 + x1) / 2, 2.15, -4.24); m.receiveShadow = true; sc.add(m); };
  wall(-5.5, -1.9); wall(1.9, 5.5);
  // calado (ranma) con nubes talladas y luz cálida detrás
  const rt = S3.tex(S3.cv(512, 128, (c, w, h) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffcf7a'; for (let k = 0; k < 9; k++) { const x = k * 60 + 10, y = 30 + (k % 3) * 18; c.beginPath(); c.ellipse(x + 20, y + 20, 26, 10, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 40, y + 10, 18, 8, 0, 0, 7); c.fill(); }
    c.fillStyle = '#2a1a10'; for (let k = 0; k < 9; k++) { const x = k * 60 + 10, y = 30 + (k % 3) * 18; c.beginPath(); c.ellipse(x + 22, y + 21, 18, 5, 0, 0, 7); c.fill(); } }));
  const rn = new TH.Mesh(new TH.PlaneGeometry(11, 1.9), new TH.MeshBasicMaterial({ map: rt, color: new TH.Color(1.3, 1.2, 1.1) })); rn.position.set(0, 5.4, -4.23); sc.add(rn);
  // haces de sol que entran por los shōji de la izquierda y polvo dorado flotando
  S3.rays(st, sc, { n: 5, dir: [.85, -.5, -.12], pts: [[-6.5, 4.2, -2.6], [-6.5, 4.1, -.4], [-6.5, 4.2, 1.8], [-6.5, 4, 3.9], [-6.5, 4.3, -3.8]], len: [9, 12], w: [.9, 1.5], col: '#ffe3a8', a: .14 });
  S3.motes(st, sc, { kind: 'glow', n: 90, box: [0, 2.6, 0, 10, 4.4, 8], cols: ['#ffe0a0', '#fff4d8'], size: .07, fall: .02, sway: .35, a: .9 });
  // luz del sol que entra por el shōji y se dibuja en el tatami (cuadrícula)
  const lt = S3.tex(S3.cv(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,230,170,.0)'); gr.addColorStop(.15, 'rgba(255,230,170,1)'); gr.addColorStop(.85, 'rgba(255,230,170,1)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,1)'; for (let k = 0; k <= 4; k++) c.fillRect(0, k * 63, w, 5); for (let k = 0; k <= 2; k++) c.fillRect(k * 126, 0, 6, h); }));
  [[-3.3, -1.6], [-3.3, 2.6]].forEach(([x, z]) => { const m = new TH.Mesh(new TH.PlaneGeometry(3.6, 3.6), new TH.MeshBasicMaterial({ map: lt, transparent: true, opacity: .32, blending: TH.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.rotation.z = .25; m.position.set(x, .03, z); sc.add(m); });
  S3.pools(sc, [[-4.4, 4, -3.5, '#ffa850', .38], [4.4, 4, -3.5, '#ffa850', .38], [-4.9, 4, 4.4, '#ffa850', .35], [4.9, 4, 4.4, '#ffa850', .35], [0, 7, -.2, '#ffd8a0', .14]]); };

// ===================== Utilería premium (2026-12-19, «nivel consola»): geometría torneada propia y texturas pintadas en canvas =====================
const cvTex = (w, h, draw) => { const TH = T(), c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new TH.CanvasTexture(c); t.colorSpace = TH.SRGBColorSpace || 'srgb'; t.anisotropy = 4; return t; };
const GT = {}; const gTex = (k, w, h, draw) => GT[k] || (GT[k] = cvTex(w, h, draw));
// torno propio (el three recortado no trae LatheGeometry): pts = [[radio, y], ...] de abajo hacia arriba
const lathe = (pts, seg = 32, a0 = 0, al = Math.PI * 2) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = a0 + al * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); seamN(g, seg + 1, np); return g; };
// une las normales de la costura del torno (columna 0 y la última) para que no se vea una raya
const seamN = (g, cols, np) => { const n = g.attributes.normal; if (!n) return; for (let j = 0; j < np; j++) { const a = j, b = (cols - 1) * np + j; const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2, l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } n.needsUpdate = true; };
const JPF = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",system-ui,sans-serif';
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const speck = (c, w, h, n, a, cols, s = 2) => { for (let i = 0; i < n; i++) { c.globalAlpha = Math.random() * a; c.fillStyle = cols[i % cols.length]; c.fillRect(Math.random() * w, Math.random() * h, .6 + Math.random() * s, .6 + Math.random() * s); } c.globalAlpha = 1; };
// íconos dibujados a mano (sin emoji): llama y flechas de reciclaje
const drawFlame = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
  const f = (col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 48 * k); c.bezierCurveTo(-40 * k, 46 * k, -44 * k, 6 * k, -24 * k, -14 * k); c.bezierCurveTo(-18 * k, 4 * k, -10 * k, 8 * k, -8 * k, 2 * k); c.bezierCurveTo(-16 * k, -22 * k, -4 * k, -40 * k, 6 * k, -52 * k); c.bezierCurveTo(6 * k, -30 * k, 40 * k, -16 * k, 38 * k, 14 * k); c.bezierCurveTo(37 * k, 36 * k, 22 * k, 48 * k, 0, 48 * k); c.fill(); };
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; f('#d8261e', 1); c.shadowBlur = 0; c.translate(0, 10); f('#ff7a1a', .72); c.translate(0, 10); f('#ffd23a', .42); c.restore(); };
const drawRecycle = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 15; c.lineCap = 'butt';
  for (let k = 0; k < 3; k++) { const a0 = -Math.PI / 2 + k * Math.PI * 2 / 3 + .32, a1 = a0 + 1.45, r = 34; c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke();
    const ex = Math.cos(a1) * r, ey = Math.sin(a1) * r, tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1); c.beginPath(); c.moveTo(ex + tx * 18, ey + ty * 18); c.lineTo(ex + nx * 17 - tx * 2, ey + ny * 17 - ty * 2); c.lineTo(ex - nx * 17 - tx * 2, ey - ny * 17 - ty * 2); c.closePath(); c.fill(); }
  c.restore(); };
// ===================== 1) Gomi: separa la basura como en Japón =====================
// En Japón la basura se separa con mucho cuidado. ◀ = bote rojo 🔥 (se quema) · ▶ = bote azul ♻️ (se recicla)
const BURN = ['banana', 'hoja', 'papel', 'onigiri', 'palillos', 'manzana', 'pescado', 'bola'], RECY = ['pet', 'lata', 'vaso', 'botella', 'caja', 'leche', 'periodico', 'jugo'];
const GNAME = { banana: 'Cáscara de plátano', hoja: 'Hoja seca', papel: 'Papel de baño', onigiri: 'Onigiri', palillos: 'Palillos', manzana: 'Corazón de manzana', pescado: 'Espinas de pescado', bola: 'Papel arrugado',
  pet: 'Botella PET', lata: 'Lata', vaso: 'Vaso con popote', botella: 'Botella de vidrio', caja: 'Caja de cartón', leche: 'Cartón de leche', periodico: 'Periódico', jugo: 'Cajita de jugo' };
// objetos 3D de la basura (geometrías, texturas y materiales compartidos; formas torneadas y etiquetas impresas en canvas)
const GG = {}, GM = {};
const gGeo = (k, f) => GG[k] || (GG[k] = f(T())); const gMat = (c, o = {}) => { const key = c + JSON.stringify(o, (k, v) => v && v.isTexture ? v.uuid : v); return GM[key] || (GM[key] = new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .55, metalness: 0 }, o))); };
// etiquetas e impresos de la basura
const GTX = {
  banana: () => gTex('banana', 128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f2c21a'); g.addColorStop(.5, '#ffe050'); g.addColorStop(1, '#e8b012'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${90 + ri(40)},${55 + ri(20)},10,${.35 + Math.random() * .4})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2, 0, 0, 7); c.fill(); } c.strokeStyle = 'rgba(160,120,20,.35)'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }),
  hoja: () => gTex('hoja', 256, 256, (c, w, h) => { c.translate(w / 2, h / 2); c.beginPath(); c.moveTo(0, -120); c.bezierCurveTo(70, -90, 96, -10, 60, 50); c.bezierCurveTo(40, 85, 12, 100, 0, 118); c.bezierCurveTo(-12, 100, -40, 85, -60, 50); c.bezierCurveTo(-96, -10, -70, -90, 0, -120); c.closePath();
    const g = c.createRadialGradient(-20, -30, 10, 0, 0, 130); g.addColorStop(0, '#f2a23a'); g.addColorStop(.55, '#d8641c'); g.addColorStop(1, '#8a3a12'); c.fillStyle = g; c.fill(); c.save(); c.clip(); speck(c, 256, 256, 0, 0, ['#000']); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,40,10,${Math.random() * .25})`; c.beginPath(); c.arc(-100 + Math.random() * 200, -110 + Math.random() * 220, 2 + Math.random() * 7, 0, 7); c.fill(); } c.restore();
    c.strokeStyle = '#7a3410'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 118); c.lineTo(0, -110); c.stroke(); c.lineWidth = 2; for (let k = -3; k <= 3; k++) { if (!k) continue; const y = k * 26; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, y + 10); c.quadraticCurveTo(s * 30, y - 4, s * (64 - Math.abs(k) * 8), y - 22); c.stroke(); } } }),
  rollo: () => gTex('rollo', 256, 128, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = (y / 12 % 2) * 6; x < w; x += 12) { c.fillStyle = 'rgba(180,175,165,.45)'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - .8, y - .8, 1.2, 0, 7); c.fill(); } c.strokeStyle = 'rgba(160,150,140,.35)'; for (let x = 0; x < w; x += 64) { c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.setLineDash([]); }),
  arroz: () => gTex('arroz', 256, 256, (c, w, h) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 3; c.fillStyle = Math.random() < .5 ? '#ffffff' : '#e4ddcc'; c.beginPath(); c.ellipse(x, y, 5, 2.4, a, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,180,160,.5)'; c.lineWidth = .7; c.stroke(); } }),
  nori: () => gTex('nori', 128, 128, (c, w, h) => { c.fillStyle = '#16261a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = `rgba(60,90,60,${.15 + Math.random() * .25})`; c.fillRect(x, 0, 2, h); } speck(c, w, h, 300, .5, ['#2e4a34', '#0a140c']); }),
  fuda: () => gTex('fuda', 128, 64, (c, w, h) => { c.fillStyle = '#f7f1e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0282a'; c.fillRect(0, 0, 18, h); c.fillRect(w - 18, 0, 18, h); c.fillStyle = '#2a1a10'; c.font = `900 26px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('おてもと', w / 2, h / 2 + 2); }),
  manzana: () => gTex('manzana', 128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9a1218'); g.addColorStop(.12, '#d8262e'); g.addColorStop(.2, '#f6e8c0'); g.addColorStop(.5, '#fff4d4'); g.addColorStop(.8, '#f6e8c0'); g.addColorStop(.88, '#d8262e'); g.addColorStop(1, '#9a1218'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(200,150,60,.35)'; for (let i = 0; i < 60; i++) c.fillRect(Math.random() * w, 60 + Math.random() * 136, 1.5, 4); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,230,120,.5)'; c.fillRect(Math.random() * w, Math.random() * 28, 1, 6); c.fillRect(Math.random() * w, h - Math.random() * 28, 1, 6); } }),
  te: () => gTex('te', 256, 128, (c, w, h) => { c.fillStyle = '#f4f8ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a7a3a'; c.fillRect(0, 0, w, 24); c.fillRect(0, h - 20, w, 20); c.fillStyle = '#6ab04a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(36 + k * 90, 66, 24, 12, -.5, 0, 7); c.fill(); } c.fillStyle = '#1a4a26'; c.font = `900 44px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('お茶', 128, 68); c.fillText('お茶', 0, 68); c.fillText('お茶', 256, 68); c.fillStyle = '#fff'; c.font = `700 13px ${JPF}`; c.fillText('緑茶 500ml', 128, 12); c.fillText('リサイクル PET', 128, h - 10); }),
  lata: () => gTex('lata', 256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c81820'); g.addColorStop(.5, '#ff3a3a'); g.addColorStop(1, '#a8101a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 82); for (let x = 0; x <= w; x += 8) c.lineTo(x, 82 + Math.sin(x / 20) * 8); c.lineTo(w, 96); for (let x = w; x >= 0; x -= 8) c.lineTo(x, 94 + Math.sin(x / 20 + .6) * 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(Math.random() * w, 20 + Math.random() * 50, 1.5 + Math.random() * 3, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.font = `900 38px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('サイダー', 128, 48); c.font = `900 14px ${JPF}`; c.fillStyle = '#ffe0a0'; c.fillText('350ml・炭酸', 128, 116); }),
  vaso: () => gTex('vaso', 256, 128, (c, w, h) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0262e'; for (let x = -20; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 14, h); c.lineTo(x + 34, 40); c.lineTo(x + 20, 40); c.fill(); } c.fillStyle = '#fffdf8'; rrect(c, 70, 34, 116, 44, 20); c.fill(); c.fillStyle = '#c81820'; c.font = `900 26px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ジュース', 128, 57); c.fillStyle = '#ffb020'; c.fillRect(0, 0, w, 10); }),
  bin: () => gTex('binlbl', 256, 128, (c, w, h) => { c.fillStyle = '#f8f2dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a5a2a'; c.lineWidth = 4; c.strokeRect(70, 16, 116, 96); c.fillStyle = '#2a5a2a'; c.font = `900 40px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ラムネ', 128, 54); c.font = `700 15px ${JPF}`; c.fillText('びん・200ml', 128, 92); }),
  caja: () => gTex('caja', 256, 256, (c, w, h) => { c.fillStyle = '#c8935a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 5) { c.fillStyle = `rgba(120,80,40,${.06 + Math.random() * .08})`; c.fillRect(x, 0, 2, h); } speck(c, w, h, 500, .3, ['#8a5a2a', '#e8c08a']);
    c.strokeStyle = '#2a1a10'; c.fillStyle = '#2a1a10'; c.lineWidth = 6; for (const x of [52, 84]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 30); c.stroke(); c.beginPath(); c.moveTo(x - 12, 36); c.lineTo(x, 18); c.lineTo(x + 12, 36); c.fill(); } c.lineWidth = 4; c.strokeRect(38, 12, 62, 66);
    c.strokeStyle = '#c0282a'; c.lineWidth = 5; c.strokeRect(120, 150, 116, 70); c.fillStyle = '#c0282a'; c.font = `900 24px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('こわれもの', 178, 172); c.font = `700 18px ${JPF}`; c.fillText('取扱注意', 178, 202); c.fillStyle = '#3a2a1a'; c.font = `900 30px ${JPF}`; c.fillText('みかん', 70, 200); }),
  tape: () => gTex('tape', 128, 32, (c, w, h) => { c.fillStyle = '#c8a46a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { c.fillStyle = `rgba(255,240,200,${Math.random() * .25})`; c.fillRect(x, 0, 1, h); } c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, 4, w, 3); }),
  leche: () => gTex('leche', 256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 150, 0, h); g.addColorStop(0, '#3a8ae8'); g.addColorStop(1, '#1a4aa8'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 170); for (let x = 0; x <= w; x += 8) c.lineTo(x, 168 + Math.sin(x / 26) * 10); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#1a1a1a'; for (const [x, y, r] of [[40, 40, 16], [200, 60, 20], [150, 22, 10], [222, 130, 12]]) { c.beginPath(); c.ellipse(x, y, r * 1.3, r, .4, 0, 7); c.fill(); }
    c.fillStyle = '#1a4aa8'; c.font = `900 66px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('牛乳', 128, 110); c.fillStyle = '#fff'; c.font = `900 26px system-ui,sans-serif`; c.fillText('MILK', 128, 214); c.font = `700 16px ${JPF}`; c.fillText('成分無調整 1000ml', 128, 242); c.fillStyle = '#2a9a4a'; c.fillRect(0, 0, w, 8); }),
  jugo: () => gTex('jugo', 256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffb43a'); g.addColorStop(1, '#ff7a10'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const [x, y, r] of [[80, 100, 46], [170, 120, 40]]) { c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#ffa018'; c.beginPath(); c.arc(x, y, r - 6, 0, 7); c.fill(); c.strokeStyle = '#fff4d0'; c.lineWidth = 3; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(k * Math.PI / 4) * (r - 6), y + Math.sin(k * Math.PI / 4) * (r - 6)); c.stroke(); } }
    c.fillStyle = '#3cb44a'; c.beginPath(); c.ellipse(120, 60, 26, 10, -.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 40px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#d0500a'; c.strokeText('オレンジ', 128, 200); c.fillText('オレンジ', 128, 200); c.font = `700 16px ${JPF}`; c.fillText('果汁100%', 128, 234); c.fillStyle = '#2a8a3a'; c.fillRect(0, 0, w, 14); }),
  diario: () => gTex('diario', 256, 192, (c, w, h) => { c.fillStyle = '#ebe6d8'; c.fillRect(0, 0, w, h); speck(c, w, h, 300, .15, ['#8a8470']); c.fillStyle = '#1a1a1a'; c.font = `900 34px ${JPF}`; c.textBaseline = 'middle'; c.fillText('日本新聞', 12, 26); c.fillRect(8, 46, w - 16, 3); c.fillStyle = '#b8241e'; c.font = `900 22px ${JPF}`; c.fillText('桜 満開', 150, 26);
    c.fillStyle = '#3a3a3a'; for (let col = 0; col < 6; col++) for (let y = 58; y < h - 8; y += 7) { if (col >= 3 && col <= 4 && y < 120) continue; c.globalAlpha = .45 + Math.random() * .3; c.fillRect(10 + col * 40, y, 30 + Math.random() * 6, 3); } c.globalAlpha = 1; const g = c.createLinearGradient(130, 58, 205, 118); g.addColorStop(0, '#6a6a6a'); g.addColorStop(1, '#b0b0b0'); c.fillStyle = g; c.fillRect(130, 58, 74, 58); }),
  tapa: () => gTex('tapa', 64, 32, (c, w, h) => { c.fillStyle = '#1f6fe0'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, 0, 1.5, h); } }),
};
const gomiItem = G.FZ_GOMIITEM = (k) => { const TH = T(), g = new TH.Group(); const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new TH.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); g.add(m); return m; };
  const cyl = (rt, rb, h, n = 18, open = false) => gGeo(`c${rt},${rb},${h},${n},${open}`, TH => new TH.CylinderGeometry(rt, rb, h, n, 1, open)), box = (w, h, d) => gGeo(`b${w},${h},${d}`, TH => new TH.BoxGeometry(w, h, d)), sph = (r, a = 1) => gGeo(`s${r},${a}`, TH => new TH.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * a)), cone = (r, h, n = 16) => gGeo(`k${r},${h},${n}`, TH => new TH.ConeGeometry(r, h, n)), tor = (r, t, arc = Math.PI * 2) => gGeo(`t${r},${t},${arc}`, TH => new TH.TorusGeometry(r, t, 6, 16, arc));
  const W = gMat(0xffffff), D = gMat(0x2b2b2b), tm = (key, o = {}) => gMat(0xffffff, Object.assign({ map: GTX[key]() }, o));
  switch (k) {
    case 'banana': { const y = tm('banana', { roughness: .5 }), yi = gMat(0xfff4c8, { roughness: .7 }); add(cyl(.06, .11, .2, 12), y, 0, .06, 0); add(cyl(.028, .04, .1, 8), gMat(0x5a3a1a, { roughness: .8 }), 0, .2, 0); add(sph(.03), gMat(0x3a2410), 0, .25, 0);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, pv = new TH.Group(); pv.rotation.y = -a; const m = new TH.Mesh(sph(.1), y); m.scale.set(.9, 2.6, .35); m.position.set(.13, -.14, 0); m.rotation.z = .7 + (i % 2) * .15; pv.add(m); const m2 = new TH.Mesh(sph(.1), yi); m2.scale.set(.8, 2.45, .28); m2.position.set(.13, -.14, -.018); m2.rotation.z = .7 + (i % 2) * .15; pv.add(m2); const tip = new TH.Mesh(sph(.025), gMat(0x3a2410)); tip.position.set(.3, -.33, 0); pv.add(tip); g.add(pv); } break; }
    case 'hoja': { const geo = gGeo('hojaG', TH => { const p = new TH.PlaneGeometry(.6, .6, 8, 8), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, -x * x * .9 + Math.sin(y * 5) * .03); } p.computeVertexNormals(); return p; });
      add(geo, tm('hoja', { transparent: true, alphaTest: .4, side: 2, roughness: .8 }), 0, 0, 0, -1.1, 0, .4); add(cyl(.012, .008, .16, 5), gMat(0x6a3010), .02, -.2, .2, -.5, 0, .4); break; }
    case 'papel': { const rm = tm('rollo', { roughness: .95, side: 2 }); add(gGeo('rolloG', () => lathe([[.075, -.15], [.19, -.15], [.2, -.14], [.205, 0], [.2, .14], [.19, .15], [.075, .15]], 28)), rm); add(cyl(.074, .074, .302, 16, true), gMat(0xa8805a, { side: 2, roughness: .9 })); add(gGeo('hojaR', TH => { const p = new TH.PlaneGeometry(.2, .32, 1, 6), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setZ(i, Math.sin((y + .16) * 4) * .04); } p.computeVertexNormals(); return p; }), rm, 0, -.2, .21, .1, 0, 0); break; }
    case 'onigiri': { const geo = gGeo('oniG', TH => { const s = new TH.SphereGeometry(.25, 28, 18), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(y, x) - Math.PI / 2, sec = ((an % (Math.PI * 2 / 3)) + Math.PI * 2 / 3) % (Math.PI * 2 / 3) - Math.PI / 3, r = .5 / Math.cos(sec), k = .55 + .45 * r; a.setXYZ(i, x * k * 1.15, y * k * 1.15 + .02, z * .62); } s.computeVertexNormals(); return s; });
      add(geo, tm('arroz', { roughness: .85 })); add(box(.2, .17, .32), tm('nori', { roughness: .45, metalness: .05 }), 0, -.14, 0); add(sph(.045), gMat(0xc81e3a, { roughness: .5 }), 0, .2, .1, 0, 0, 0, 1, .8, .5); for (const [x, y] of [[.07, .05], [-.06, .1], [.02, -.01]]) add(sph(.012), gMat(0x2a2a2a), x, y, .158, 0, 0, 0, 1.6, .8, .5); break; }
    case 'palillos': { const b = gMat(0xd8aa6a, { roughness: .6 }); add(cyl(.016, .009, .62, 8), b, -.03, 0, 0, 0, 0, .1); add(cyl(.016, .009, .62, 8), b, .03, 0, 0, 0, 0, -.1); add(box(.15, .2, .03), tm('fuda', { roughness: .8 }), 0, .14, 0, 0, 0, Math.PI / 2); break; }
    case 'manzana': { add(gGeo('manzG', () => lathe([[0, -.21], [.07, -.215], [.14, -.19], [.165, -.15], [.1, -.08], [.07, 0], [.1, .08], [.165, .15], [.14, .19], [.07, .21], [0, .2]], 24)), tm('manzana', { roughness: .5 })); add(cyl(.012, .016, .12, 6), gMat(0x5a3010), .01, .26, 0, 0, 0, .2); add(sph(.05, .5), gMat(0x3a8a2a, { side: 2 }), .06, .27, 0, 0, 0, -1, 1.4, .3, .7); for (const s of [-1, 1]) add(sph(.022), gMat(0x3a1a08, { roughness: .3 }), s * .05, 0, .045, 0, 0, 0, .6, 1, .6); break; }
    case 'pescado': { const bo = gMat(0xf4eee2, { roughness: .4 }), sk = gMat(0x8aa0b4, { roughness: .3, metalness: .3 }); add(cyl(.02, .016, .56, 8), bo, 0, 0, 0, 0, 0, Math.PI / 2);
      for (let i = -3; i <= 3; i++) { const L = .3 - Math.abs(i) * .035; add(cyl(.009, .005, L, 6), bo, i * .065 + .02, 0, 0, 0, 0, .35); add(sph(.014), bo, i * .065 + .02 + Math.sin(.35) * L / 2 * -1, Math.cos(.35) * L / 2, 0); }
      add(sph(.12), sk, -.33, 0, 0, 0, 0, 0, 1.2, .9, .6); add(sph(.03), gMat(0xffffff, { roughness: .2 }), -.4, .04, .06); add(sph(.018), D, -.405, .04, .077); add(cone(.09, .12, 4), gMat(0xc0ccd8, { roughness: .3, metalness: .2 }), -.24, 0, 0, 0, 0, -Math.PI / 2, 1, 1, .3);
      for (const s of [-1, 1]) add(cone(.1, .18, 4), sk, .36, s * .06, 0, 0, 0, -Math.PI / 2 + s * .5, 1, 1, .2); break; }
    case 'bola': add(gGeo('icoP', TH => { const p = new TH.IcosahedronGeometry(.22, 2), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + Math.sin(x * 37 + y * 21) * .09 + Math.sin(y * 29 - z * 43) * .08 + Math.sin(z * 31 + x * 17) * .07; a.setXYZ(i, x * n, y * n, z * n); } p.computeVertexNormals(); return p; }), gMat(0xf6f2e8, { flatShading: true, roughness: .95, map: GTX.diario() })); break;
    case 'pet': { const cl = gMat(0xcfeeff, { transparent: true, opacity: .42, roughness: .05, metalness: .1 }); add(gGeo('petG', () => lathe([[0, -.21], [.06, -.215], [.11, -.2], [.13, -.17], [.13, -.12], [.122, -.1], [.13, -.08], [.13, .08], [.122, .1], [.13, .12], [.13, .15], [.11, .2], [.075, .25], [.05, .285], [.05, .33]], 28)), cl);
      add(gGeo('petL', () => lathe([[0, -.2], [.11, -.195], [.122, -.17], [.122, .05], [0, .05]], 20)), gMat(0xa8b832, { transparent: true, opacity: .75, roughness: .2 })); add(cyl(.133, .133, .15, 28, true), tm('te', { roughness: .35 }), 0, -.01, 0);
      add(cyl(.058, .058, .015, 16), cl, 0, .3, 0); add(cyl(.056, .056, .065, 20), tm('tapa', { roughness: .4 }), 0, .365, 0); add(cyl(.05, .05, .005, 16), gMat(0x1f6fe0, { roughness: .4 }), 0, .4, 0); break; }
    case 'lata': { const al = gMat(0xd8dde4, { metalness: .9, roughness: .25 }); add(gGeo('lataG', () => lathe([[0, -.17], [.09, -.2], [.125, -.19], [.14, -.165], [.14, .15], [.116, .19], [.12, .2], [.11, .205], [.104, .195], [0, .19]], 28)), al); add(cyl(.1415, .1415, .3, 28, true), tm('lata', { metalness: .45, roughness: .3 }), 0, -.01, 0, 0, Math.PI, 0);
      add(tor(.03, .008), al, .03, .2, 0, Math.PI / 2, 0, 0); add(box(.05, .008, .035), al, .0, .2, 0); add(box(.035, .004, .03), D, -.05, .196, 0); break; }
    case 'vaso': { add(gGeo('vasoG', () => lathe([[.105, -.19], [.112, -.18], [.15, .17], [.155, .18]], 24)), tm('vaso', { roughness: .7 }), 0, 0, 0, 0, Math.PI, 0); add(cyl(.108, .108, .008, 24), gMat(0xf4f0e8, { roughness: .7 }), 0, -.188, 0); add(gGeo('vasoT', () => lathe([[.15, .17], [.166, .185], [.16, .2], [.12, .215], [.08, .225], [0, .228]], 24)), gMat(0xf8f8f8, { transparent: true, opacity: .85, roughness: .15 }));
      add(cyl(.014, .014, .34, 8), gMat(0xffffff, { map: GTX.tapa(), roughness: .3 }), .04, .34, 0, 0, 0, -.2); add(cyl(.014, .014, .1, 8), gMat(0x2b9af0, { roughness: .3 }), .1, .52, 0, 0, 0, -.9); break; }
    case 'botella': { const gr = gMat(0x3aa86a, { transparent: true, opacity: .68, roughness: .06, metalness: .1 }); add(gGeo('botG', () => lathe([[0, -.19], [.06, -.2], [.11, -.195], [.12, -.17], [.12, .1], [.105, .16], [.06, .23], [.045, .3], [.045, .34], [.052, .35], [.045, .365], [0, .365]], 28)), gr);
      add(cyl(.121, .121, .13, 28, true), tm('bin', { roughness: .8 }), 0, -.02, 0, 0, Math.PI, 0); add(cyl(.05, .05, .03, 12), gMat(0xd8b040, { metalness: .8, roughness: .3 }), 0, .375, 0); add(sph(.035), gMat(0xbfe8ff, { transparent: true, opacity: .7, roughness: .05 }), 0, .25, 0); break; }
    case 'caja': { const cm = tm('caja', { roughness: .9 }), cs = gMat(0xb8824a, { roughness: .95 }); add(box(.46, .32, .36), [cs, cs, cs, cs, cm, cm]); add(box(.465, .005, .09), tm('tape', { roughness: .3 }), 0, .163, 0);
      for (const s of [-1, 1]) { const f = new TH.Group(); f.position.set(0, .16, s * .18); f.rotation.x = s * .5; const fm = new TH.Mesh(box(.44, .008, .17), cs); fm.position.z = -s * .085; f.add(fm); g.add(f); } break; }
    case 'leche': { const lm = tm('leche', { roughness: .55 }); add(box(.24, .34, .24), [lm, lm, W, W, lm, lm]); const gb = new TH.Mesh(gGeo('gable', TH => new TH.CylinderGeometry(.1386, .1386, .24, 3, 1, false, Math.PI / 2)), gMat(0xf6f8fc, { roughness: .5 })); gb.rotation.z = Math.PI / 2; gb.scale.x = .6; gb.position.y = .17 + .0416; g.add(gb);
      add(box(.24, .055, .018), gMat(0xf0f2f6, { roughness: .5 }), 0, .32, 0); add(box(.12, .02, .02), gMat(0x2b7be0), -.06, .3, 0); break; }
    case 'periodico': { const pm = tm('diario', { roughness: 1 }), pe = gMat(0xd6d0c0, { roughness: 1 }); add(box(.5, .05, .36), [pe, pe, pm, pe, pe, pe], 0, 0, 0, 0, 0, .06); add(box(.49, .05, .35), pe, .015, -.035, .006, 0, 0, .1); add(gGeo('diarioC', TH => new TH.CylinderGeometry(.03, .03, .36, 10, 1, true, Math.PI, Math.PI)), pe, -.25, -.018, 0, Math.PI / 2, 0, 0); break; }
    case 'jugo': { const jm = tm('jugo', { roughness: .5 }), js = gMat(0xff8a1a, { roughness: .5 }); add(box(.24, .32, .16), [js, js, js, js, jm, jm]); for (const s of [-1, 1]) add(box(.05, .05, .16), js, s * .13, .14, 0, 0, 0, s * .6);
      add(sph(.02), gMat(0xd8dde4, { metalness: .8, roughness: .3 }), .07, .16, 0, 0, 0, 0, 1, .2, 1); add(cyl(.012, .012, .16, 8), W, .07, .24, 0); add(cyl(.012, .012, .08, 8), W, .1, .34, 0, 0, 0, -.9); break; }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// botes de reciclaje japoneses: cuerpo torneado con costillas en relieve, borde enrollado, tapa con bisagra atrás (roja con asa; azul con boca redonda),
// etiqueta curva impresa (もえるゴミ / しげんゴミ) con el ícono dibujado, base oscura con ruedas
const BIN_R = (y) => .35 + (y - .1) * .0824; // radio del cuerpo a la altura y
const binLabel = (burn) => gTex('lbl' + (burn ? 'r' : 'b'), 512, 384, (c, w, h) => { const col = burn ? '#c81e26' : '#1d5fc8', dk = burn ? '#8a1016' : '#123c86';
  c.fillStyle = '#fbf8f0'; rrect(c, 4, 4, w - 8, h - 8, 26); c.fill();
  c.fillStyle = col; rrect(c, 4, 4, w - 8, 108, 26); c.fill(); c.fillRect(4, 60, w - 8, 52); c.fillStyle = '#fff'; c.font = `900 70px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = dk; c.shadowOffsetY = 4; c.fillText(burn ? 'もえるゴミ' : 'しげんゴミ', w / 2, 62); c.shadowColor = 'transparent'; c.lineWidth = 10; c.strokeStyle = '#ffffff'; rrect(c, 6, 6, w - 12, h - 12, 24); c.stroke(); c.lineWidth = 3; c.strokeStyle = dk; rrect(c, 14, 14, w - 28, h - 28, 18); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(132, 222, 84, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
  if (burn) drawFlame(c, 132, 220, 140); else drawRecycle(c, 132, 222, 150, col);
  c.fillStyle = dk; c.textAlign = 'left'; c.font = `900 44px ${JPF}`; c.fillText(burn ? '燃やすごみ' : '資源ごみ', 236, 172); c.font = `700 28px ${JPF}`; c.fillStyle = '#3a3a3a';
  (burn ? ['生ごみ・紙くず', '木くず・布'] : ['びん・かん', 'ペットボトル']).forEach((t, k) => c.fillText(t, 236, 222 + k * 38));
  c.fillStyle = col; rrect(c, 236, 296, 240, 56, 14); c.fill(); c.fillStyle = '#fff'; c.font = `900 32px ${JPF}`; c.textAlign = 'center'; c.fillText(burn ? '月・木 回収' : '水 回収', 356, 325); });
const gomiBin = G.FZ_GOMIBIN = (burn) => { const TH = T(), g = new TH.Group(), base = burn ? 0xd8262e : 0x2466d0;
  const pl = gMat(base, { roughness: .28, metalness: .05 }), plL = gMat(base, { roughness: .3, metalness: .05, side: 2 }), plD = gMat(burn ? 0xa8161e : 0x174a9e, { roughness: .35 }), blk = gMat(0x26282c, { roughness: .7 }), inner = gMat(0x141416, { roughness: .9 });
  // perfil del cuerpo: falda abajo, costillas, borde enrollado y pared interior
  const body = gGeo('binBody', () => { const p = [[0, .05], [.3, .05], [.33, .07], [.35, .1]]; for (let y = .14; y <= .9; y += .04) { const rib = [.22, .86].some(r => Math.abs(y - r) < .03) ? .016 : 0; p.push([BIN_R(y) + rib, y]); }
    p.push([.42, .92], [.445, .935], [.452, .955], [.44, .972], [.418, .968], [.408, .95], [.395, .9], [.33, .2], [0, .2]); return lathe(p, 40); });
  const b = new TH.Mesh(body, pl); b.castShadow = b.receiveShadow = true; g.add(b);
  const ring = new TH.Mesh(gGeo('binRing', () => lathe([[.3, .0], [.365, .0], [.375, .02], [.37, .07], [.33, .085], [.3, .08]], 32)), blk); ring.castShadow = true; g.add(ring);
  for (const s of [-1, 1]) { const wh = new TH.Mesh(gGeo('binWh', TH => new TH.CylinderGeometry(.06, .06, .05, 14)), blk); wh.rotation.z = Math.PI / 2; wh.position.set(s * .25, .06, -.3); g.add(wh); }
  // asideras laterales moldeadas
  for (const s of [-1, 1]) { const h = new TH.Mesh(gGeo('binHd', TH => new TH.BoxGeometry(.05, .05, .2)), plD); h.position.set(s * .43, .86, 0); g.add(h); }
  // etiqueta curva al frente
  const lb = new TH.Mesh(gGeo('binLbl', TH => new TH.CylinderGeometry(BIN_R(.74) + .006, BIN_R(.32) + .006, .42, 24, 1, true, -.72, 1.44)), gMat(0xffffff, { map: binLabel(burn), roughness: .45 })); lb.position.y = .53; g.add(lb);
  // tapa con bisagra atrás
  const lidP = new TH.Group(); lidP.position.set(0, .965, -.44); g.add(lidP); const lid = new TH.Group(); lid.position.z = .44; lidP.add(lid);
  if (burn) { lid.add(new TH.Mesh(gGeo('lidA', () => lathe([[0, .14], [.12, .135], [.3, .1], [.42, .045], [.462, .02], [.465, -.01], [.45, -.02]], 40)), plL)); const hdl = new TH.Mesh(gGeo('lidH', TH => new TH.TorusGeometry(.11, .022, 8, 18, Math.PI)), plD); hdl.position.y = .13; lid.add(hdl);
    for (const s of [-1, 1]) { const ft = new TH.Mesh(gGeo('lidHf', TH => new TH.CylinderGeometry(.035, .04, .03, 12)), plD); ft.position.set(s * .11, .135, 0); lid.add(ft); } }
  else { lid.add(new TH.Mesh(gGeo('lidB', () => lathe([[.13, .04], [.15, .11], [.18, .125], [.3, .1], [.42, .045], [.462, .02], [.465, -.01], [.45, -.02]], 40)), plL)); const rim = new TH.Mesh(gGeo('lidBr', TH => new TH.TorusGeometry(.14, .018, 8, 28)), plD); rim.rotation.x = Math.PI / 2; rim.position.y = .11; lid.add(rim);
    const hole = new TH.Mesh(gGeo('lidBh', TH => new TH.CircleGeometry(.135, 24)), inner); hole.rotation.x = -Math.PI / 2; hole.position.y = .045; lid.add(hole); }
  const hinge = new TH.Mesh(gGeo('binHg', TH => new TH.CylinderGeometry(.025, .025, .3, 10)), blk); hinge.rotation.z = Math.PI / 2; lidP.add(hinge);
  lid.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.lid = lidP; return g; };
// piso de la estación: losa de concreto con raya amarilla y red verde contra cuervos enrollada atrás
const gomiPad = (wd) => { const TH = T(), g = new TH.Group();
  const tx = cvTex(1024, 128, (c, w, h) => { c.fillStyle = '#b8b4ac'; c.fillRect(0, 0, w, h); speck(c, w, h, 4000, .35, ['#8a867e', '#d8d4cc', '#6a665e'], 2.5); c.strokeStyle = 'rgba(70,66,60,.5)'; c.lineWidth = 2; for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.fillStyle = '#e8b818'; c.fillRect(0, h - 12, w, 8); c.fillRect(0, 4, w, 8); });
  const pm = gMat(0xffffff, { map: tx, roughness: .95 }), pad = new TH.Mesh(new TH.BoxGeometry(wd, .06, 2.4), [gMat(0x9a968e, { roughness: 1 }), gMat(0x9a968e, { roughness: 1 }), pm, pm, gMat(0x9a968e, { roughness: 1 }), gMat(0x9a968e, { roughness: 1 })]); pad.position.set(0, .03, -1.2); pad.receiveShadow = true; g.add(pad);
  const nt = cvTex(256, 64, (c, w, h) => { c.fillStyle = '#1e7a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4ac46a'; c.lineWidth = 2; for (let x = -h; x < w + h; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, h - 10, w, 10); });
  nt.wrapS = 1000; nt.repeat.set(wd * 1.5, 1); const net = new TH.Mesh(new TH.CylinderGeometry(.14, .14, wd - .4, 14), new TH.MeshStandardMaterial({ map: nt, roughness: .8 })); net.rotation.z = Math.PI / 2; net.scale.set(1, 1, .7); net.position.set(0, .14, -2.25); net.castShadow = true; g.add(net);
  for (const s of [-1, 1]) { const w2 = new TH.Mesh(new TH.BoxGeometry(.12, .02, .5), gMat(0x1e7a3a, { roughness: .8 })); w2.position.set(s * (wd / 2 - .3), .07, -2.05); g.add(w2); }
  return g; };
// letrero de la estación de basura: lámina esmaltada con marco, techito de tejas y postes de acero (todo dibujado, sin emojis)
const gomiSign = G.FZ_GOMISIGN = () => { const TH = T(), g = new TH.Group(); const tx = cvTex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, '#efe6d0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1f6a34'; c.fillRect(0, 0, w, 128); c.fillStyle = '#2e8a46'; c.fillRect(0, 0, w, 10); c.fillStyle = '#fff'; c.font = `900 88px ${JPF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ゴミステーション', w / 2, 62); c.font = `700 22px ${JPF}`; c.fillStyle = '#cfe8d4'; c.fillText('ごみ集積所・第三町内会', w / 2, 112);
    const colm = (x, burn) => { const col = burn ? '#c81e26' : '#1d5fc8'; c.fillStyle = '#fff'; rrect(c, x, 150, 450, 270, 22); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x + 110, 285, 82, 0, 7); c.fill();
      if (burn) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 110, 285, 70, 0, 7); c.fill(); drawFlame(c, x + 110, 283, 112); } else { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 110, 285, 70, 0, 7); c.fill(); drawRecycle(c, x + 110, 285, 120, col); }
      c.fillStyle = col; c.textAlign = 'left'; c.font = `900 56px ${JPF}`; c.fillText(burn ? 'もえる' : 'しげん', x + 210, 220); c.fillStyle = '#333'; c.font = `700 26px ${JPF}`; c.fillText(burn ? '生ごみ・紙' : 'びん・かん', x + 212, 272); c.fillText(burn ? '木くず' : 'ペット', x + 212, 306);
      c.fillStyle = col; rrect(c, x + 206, 338, 220, 54, 12); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 30px ${JPF}`; c.fillText(burn ? '月・木' : '水', x + 316, 366); };
    colm(40, true); colm(534, false); c.fillStyle = '#5a3a1a'; c.font = `900 30px ${JPF}`; c.textAlign = 'center'; c.fillText('朝8時までに出してください', w / 2, 466); speck(c, w, h, 600, .08, ['#8a7a5a']); });
  const fr = gMat(0xe8e4dc, { roughness: .3, metalness: .6 }), stl = gMat(0x7a8088, { metalness: .7, roughness: .35 });
  const bd = new TH.Mesh(new TH.BoxGeometry(2.2, 1.1, .05), [fr, fr, fr, fr, gMat(0xffffff, { map: tx, roughness: .35 }), fr]); bd.position.y = 2.2; bd.castShadow = true; g.add(bd);
  [[0, .57, 2.28, .06], [0, -.57, 2.28, .06], [-1.12, 0, .06, 1.2], [1.12, 0, .06, 1.2]].forEach(([x, y, w, h]) => { const m = new TH.Mesh(new TH.BoxGeometry(w, h, .08), fr); m.position.set(x, 2.2 + y, .005); g.add(m); });
  for (const [x, y] of [[-1.02, .47], [1.02, .47], [-1.02, -.47], [1.02, -.47]]) { const bt = new TH.Mesh(new TH.SphereGeometry(.022, 8, 6), stl); bt.position.set(x, 2.2 + y, .03); g.add(bt); }
  // techito de tejas verdes
  const rf = new TH.Mesh(new TH.BoxGeometry(2.5, .05, .42), gMat(0x2f5a3a, { roughness: .45, metalness: .2 })); rf.position.set(0, 2.86, .05); rf.rotation.x = .35; rf.castShadow = true; g.add(rf);
  for (let k = 0; k < 11; k++) { const t2 = new TH.Mesh(new TH.CylinderGeometry(.045, .045, .44, 8, 1, false, 0, Math.PI), gMat(0x3a6a46, { roughness: .4, metalness: .2 })); t2.rotation.set(Math.PI / 2 + .35, 0, 0); t2.position.set(-1.15 + k * .23, 2.89, .06); g.add(t2); }
  [-.9, .9].forEach(x => { const p = new TH.Mesh(new TH.CylinderGeometry(.045, .05, 2.85, 12), stl); p.position.set(x, 1.42, -.06); p.castShadow = true; g.add(p); const cp = new TH.Mesh(new TH.SphereGeometry(.055, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), stl); cp.position.set(x, 2.85, -.06); g.add(cp); const ft = new TH.Mesh(new TH.CylinderGeometry(.1, .12, .08, 12), gMat(0x8a8a86, { roughness: .9 })); ft.position.set(x, .04, -.06); g.add(ft); });
  return g; };
MINI.gomi = { n: '¡A Separar la Basura!', e: '♻️', get noDress() { return S3on(); }, d: 'En Japón la basura se separa con mucho cuidado. Te cae una cosa: si se quema (cáscaras, hojas, papel de baño, comida) va al bote ROJO con ◀. Si se recicla (botellas, latas, cajas, periódico) va al bote AZUL con ▶. Bien = +1, mal = −1. ¡Separa todo lo que puedas en 30 segundos!', how: () => 'Rojo quema · Azul recicla',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e1f3ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 2.7;
    F.floor(sc, 0x9a9a9a, 80); const walk = mesh(new TH.BoxGeometry(30, .04, 3), Mt(0xd8d2c4)); walk.position.set(0, .02, .6); sc.add(walk); if (S3on()) gomiDeco(st, sc);
    if (!S3on()) for (let k = -3; k <= 3; k++) { const h = mesh(new TH.BoxGeometry(3.4, 3.6 + (k % 2) * .8, 2), Mt([0xf4e3c3, 0xe8d0b0, 0xdfe7ef][(k + 3) % 3]), k * 3.6, 1.8, -4.5); sc.add(h); const rf = mesh(new TH.BoxGeometry(3.7, .25, 2.4), Mt(0x37474f), k * 3.6, 3.7 + (k % 2) * .8, -4.5); sc.add(rf); }
    sc.add(gomiPad(n * W + 1)); const sign = gomiSign(); sign.position.set(0, 0, -3.2); sc.add(sign);
    const P = []; const bin = (burn, x, z) => { const g = gomiBin(burn); g.position.set(x, 0, z); sc.add(g); return g; };
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const bl = bin(true, x - .62, -.9), br = bin(false, x + .62, -.9);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(x, walk.position.y + .02, 1.15); mon.rotation.y = Math.PI; mon.userData.tagY = 1.5; sc.add(mon);
      P.push({ x, bl, br, mon, pts: 0, k: 0, cursor: 0, review: [], item: null, t0: 0, combo: 0, cpu: cpu(S0, i) }); }
    // la misma lista de cosas para todos (justo)
    // Una tanda recorre las 16 piezas antes de repetir. Nadie recibe
    // una sucesión larga del mismo color ni una lista distinta a la CPU.
    const seq = [];
    for (let ronda=0; ronda<5; ronda++) {
      const lotes = [BURN.slice(),RECY.slice()];
      while (lotes[0].length + lotes[1].length) {
        const lado = lotes[0].length === lotes[1].length ? ri(2)
          : +(lotes[1].length > lotes[0].length);
        const l = lotes[lado];
        seq.push({ e:l.splice(ri(l.length),1)[0], r:!!lado });
      }
    }
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tags.set(i, '0 pts'));
    let run = false; const TOP = 3.1, BOT = 1.25;
    // Al esconder un objeto se conserva bajo la escena para que el
    // desmontaje libere sus recursos. Solo se construye si todo el lote
    // de ese tipo sigue en el aire.
    const bandeja = new Map();
    const recoger = s => { s.visible=false; bandeja.get(s.userData.tipoGomi).push(s); };
    const sacar = tipo => {
      if (!bandeja.has(tipo)) bandeja.set(tipo,[]);
      const objeto=bandeja.get(tipo).pop() || gomiItem(tipo);
      objeto.userData.tipoGomi=tipo;
      objeto.visible=true;
      if (!objeto.parent) sc.add(objeto);
      return objeto;
    };
    let medir = true;
    const spawn = (i, t) => { const p = P[i];
      // El repaso ocupa un turno propio y nunca borra el siguiente objeto de la lista.
      const retry = p.review.length && p.review[0].due <= p.k;
      const it = retry ? p.review.shift().it : seq[p.cursor++ % seq.length]; const s = sacar(it.e); s.scale.setScalar(1.8); s.rotation.set(rnd(-.4, .4), rnd(0, 6), rnd(-.3, .3)); s.position.set(p.x, TOP, -.9); p.item = { s, it, retry, t0: t, fall: (retry ? .45 : 0) + Math.max(1.3, 2.4 - p.k * .05) }; p.cpuAt = t + rnd(.55, 1.1); };
    const sort = (i, side) => { const p = P[i]; if (!run || !p.item || p.item.go) return; const { s, it } = p.item; p.item.go = true; const ok = (side === 1) === it.r, B = side ? p.br : p.bl;
      const from = s.position.clone(), to = B.position.clone().setY(1.05), giro = s.rotation.y;
      const pista = p.item.retry && (it.r ? p.br : p.bl);
      if (pista?.userData?.lid) pista.userData.lid.rotation.x = 0;
      st.tween(335, k => B.userData.lid.rotation.x = -Math.sin(k * Math.PI) * .92);
      if (!ok && !p.item.retry) p.review.push({it, due:p.k + 2});
      st.tween(260, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * .5; s.scale.setScalar(1.8 * (1 - k * .5)); s.rotation.y = giro + 1.85 * k; }).then(() => { recoger(s); });
      st.grada?.dar(i,ok?(p.combo%3===2?'triunfo':'alegria'):'pena');
      // Tres cubos para una racha o un objeto corregido en el repaso.
      if (ok && (p.item.retry || p.combo%3===2)) G.FZ_HUELLA?.(st,i,B,'M-9-13H9L12-6H-12ZM-9-3H9L6 12H-6Z','#3bd7ab',3,1.56,.43,side ? .55 : -.55);
      if (ok) { p.combo++; const premio = (st.edicion==='g:gomi') && p.combo%3===0 ? 2 : 1; p.pts += premio; C.tone(880 + Math.min(6, p.combo) * 60, 0, .07, 'sine', .05); st.burst(to.clone().setY(1.3), ['#3cc47c', '#fff'], 8, { spd: 2, size: .3 }); tags.set(i, `<b>+${premio}</b> · ${p.pts} pts${p.combo >= 3 ? ` · Racha ${p.combo}` : ''}`); }
      else { p.combo = 0; p.pts -= 1; C.sfx.lose(); act(p.mon, 'fall', .8); tags.set(i, `<b>−1 · ${it.r ? 'Azul' : 'Rojo'}</b><br>${p.pts} pts`); }
      tags.place(); p.mon.userData.lean = side ? -.2 : .2; p.k++; p.item = null; p.wait = ok ? .28 : .56; };
    const bote = (nombre, color, figura) => `<svg width="1.28em" height="1.28em" viewBox="0 0 36 36" aria-label="${nombre}" role="img"><path d="M5 10h26l-3 22H8ZM3 6h9V3h12v3h9v5H3Z" fill="${color}" stroke="#211a37" stroke-width="2" stroke-linejoin="round"/><path fill="#fff" d="${figura}"/></svg>`;
    const off = F.pads2(S0.pl, (i, s2) => sort(i, s2), [
      bote('Rojo, se quema', '#c82935', 'M18 14c1 4 8 9 3 13-5 4-12-1-8-7l2 2z'),
      bote('Azul, se recicla', '#1a61c9', 'M18 14 26 27H10ZM18 20 16 24H20Z')
    ]);
    vlook(st, new TH.Vector3(0, 1.5, -.4), 5.6 + n * 1.1, 1.6); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true; const D = 30, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt); if (!p.item) { p.wait = (p.wait || 0) - dt; if (p.wait <= 0) {
          spawn(i, t); medir = true;
          const q = p.item;
          if (q.retry) {
            // Enseñar el destino levantando la tapa correcta un instante.
            const tapa = (q.it.r ? p.br : p.bl).userData.lid;
            st.tween(530, k => {
              if (p.item === q && !q.go) tapa.rotation.x = -.84 * Math.sin(k * Math.PI);
            });
          }
          tags.set(i, '<b>' + (q.retry ? (q.it.r ? 'Azul → · ' : '← Rojo · ') : '') + p.pts + ' pts</b><br>' + GNAME[q.it.e]);
        }
        return; }
        const q = p.item; if (q.go) return; const k = Math.min(1, (t - q.t0) / q.fall); q.s.position.y = TOP - (TOP - BOT) * k; q.s.rotation.y += dt * 1.6; q.s.rotation.z = Math.sin(t * 3 + i) * .25;
        tags.guia?.(i,1-k,0,1,k>.75);
        if (k >= 1) {
          const bin = q.it.r ? p.br : p.bl, start = q.s.position.clone(), end = bin.position.clone().setY(.88);
          const yaw = q.s.rotation.y;
          bin.userData.lid.rotation.x = -.85;
          st.tween(420, u => {
            q.s.position.lerpVectors(start, end, u);
            q.s.position.y += Math.sin(u * Math.PI) * .64;
            q.s.rotation.y = yaw + u * 1.2;
            q.s.scale.setScalar(1.8 - u);
          }).then(() => { recoger(q.s); bin.userData.lid.rotation.x = 0; });
          if (!q.retry) p.review.push({it:q.it, due:p.k + 2});
          p.item = null; p.combo = 0; p.k++; p.wait = .45;
          tags.set(i, '<b>' + GNAME[q.it.e] + '</b><br>' + (q.it.r ? 'Se recicla' : 'Se quema') + ' · ' + p.pts);
          tags.place(); C.tone(220, 0, .1, 'sine', .04); return;
        }
        if (p.cpu && t >= p.cpuAt) sort(i, Math.random() < G.FZ_P(p.cpu, .86) ? (q.it.r ? 1 : 0) : (q.it.r ? 0 : 1)); });
      // Un nombre largo cambia el tamaño de la etiqueta al aparecer, antes de clasificar.
      if (medir) { tags.place(); medir = false; }
      return t >= D; });
    run = false; ck.rm(); off(); P.forEach(p => { if (p.item) recoger(p.item.s); }); const ord = F.rankBy(n, i => P[i].pts); const oro = F.primeros(ord);
    P.forEach((p, i) => tags.set(i, `${oro.includes(i) ? '<b>1.º</b> · ' : ''}${p.pts} pts`)); tags.place();
    await C.banner(oro.length > 1 ? '¡Empate en primer lugar!' : `¡${C.esc(S0.pl[ord[0]].name)} separó mejor!`, 1300);
    C.sfx.fan();
    await F.remate(st, P, ord, 1400, { tags, altura: 1.8 });
    tags.rm(); return ord; } };

// ===================== 2) Zabuton: sillas musicales con cojines =====================
// Primera entrada del segmento de carrera en el radio del cojín.
const seatTime = (x, z, dx, dz) => {
  const c = x*x + z*z - .45**2;
  if (c <= 0) return 0;
  const a = dx*dx + dz*dz, b = x*dx + z*dz, d = b*b - a*c;
  if (!a || b >= 0 || d < 0) return Infinity;
  return (-b - Math.sqrt(d)) / a;
};
const PENTA = [0, 2, 4, 7, 9, 12, 14];
// salón de templo por dentro (Mario: «como los templos dentro, con armaduras samurái y decoraciones japonesas»)
const ctex = (w, h, draw) => { const t = X().canvasTex(w, h, draw); return t; };
const yoroi = (lace) => { const TH = T(), g = new TH.Group(), blk = Mt(0x1b1714, { roughness: .35, metalness: .3 }), gold = Mt(0xd9a630, { roughness: .3, metalness: .8, emissive: 0x5a3a00, emissiveIntensity: .35 });
  // tela de lamas con cordones (odoshi)
  const lam = ctex(128, 128, (g2, w, h) => { g2.fillStyle = '#16120f'; g2.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g2.fillStyle = lace; for (let x = 4; x < w; x += 10) g2.fillRect(x, y + 3, 5, 11); g2.fillStyle = '#3a2e26'; g2.fillRect(0, y + 14, w, 2); } });
  const L = new TH.MeshStandardMaterial({ map: lam, roughness: .6, metalness: .15 });
  const box = mesh(new TH.BoxGeometry(1.1, .7, .8), blk, 0, .35, 0); g.add(box); g.add(mesh(new TH.BoxGeometry(1.14, .06, .84), gold, 0, .72, 0)); // caja yoroi-bitsu
  const dou = mesh(new TH.CylinderGeometry(.42, .36, .9, 18), L, 0, 1.55, 0); g.add(dou); g.add(mesh(new TH.CylinderGeometry(.43, .43, .08, 18), gold, 0, 1.98, 0));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, kz = mesh(new TH.BoxGeometry(.34, .5, .05), L, Math.sin(a) * .4, .97, Math.cos(a) * .4); kz.rotation.y = a; kz.rotation.x = Math.cos(a) * .18; kz.rotation.z = -Math.sin(a) * .18; g.add(kz); } // faldón kusazuri
  for (const s of [-1, 1]) { const so = mesh(new TH.BoxGeometry(.38, .55, .07), L, s * .56, 1.72, 0); so.rotation.z = s * .35; g.add(so); g.add(mesh(new TH.SphereGeometry(.08, 8, 6), gold, s * .48, 2.0, .05)); } // hombreras sode
  const kb = mesh(new TH.SphereGeometry(.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), blk, 0, 2.28, 0); g.add(kb); // casco kabuto
  const shk = mesh(new TH.CylinderGeometry(.33, .48, .28, 18, 1, true), L, 0, 2.18, -.02); g.add(shk); // cubrenuca
  const mp = mesh(new TH.SphereGeometry(.2, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Mt(0x8a1c14, { roughness: .4, metalness: .2 }), 0, 2.2, .12); mp.scale.set(1, .9, .7); g.add(mp); // máscara menpō
  for (const s of [-1, 1]) { const h = mesh(new TH.BoxGeometry(.07, .6, .02), gold, s * .13, 2.72, .24); h.rotation.z = -s * .38; g.add(h); } // cuernos dorados kuwagata
  g.add(mesh(new TH.CircleGeometry(.07, 12), gold, 0, 2.46, .3)); return g; };
const katanas = () => { const TH = T(), g = new TH.Group(), lac = Mt(0x1b1714, { roughness: .3, metalness: .2 }), red = Mt(0x8a1c14, { roughness: .4 });
  for (const s of [-1, 1]) { g.add(mesh(new TH.BoxGeometry(.08, .55, .3), lac, s * .55, .27, 0)); }
  [[.38, 1.45], [.2, 1.1]].forEach(([y, L]) => { const sw = new TH.Group(); sw.add(mesh(new TH.CylinderGeometry(.035, .03, L, 8), lac, 0, 0, 0)); sw.add(mesh(new TH.CylinderGeometry(.04, .04, .32, 8), red, 0, L / 2 + .16, 0)); sw.add(mesh(new TH.CylinderGeometry(.08, .08, .02, 12), Mt(0xd9a630, { metalness: .8, roughness: .3 }), 0, L / 2, 0)); sw.rotation.z = Math.PI / 2 - .05; sw.position.set(0, y, 0); g.add(sw); }); return g; };
const byobu = (seed) => { const TH = T(), g = new TH.Group(); const tx = ctex(768, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f1cf6a'); gr.addColorStop(1, '#d9a83a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.globalAlpha = .25; c.fillStyle = '#fff3c0'; for (let k = 0; k < 40; k++) c.fillRect(Math.random() * w, Math.random() * h, 30, 30); c.globalAlpha = 1;
    c.fillStyle = '#2f6db0'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h - 50 - Math.sin(x / 40 + seed) * 18); c.lineTo(w, h); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let x = 20; x < w; x += 60) { c.beginPath(); c.arc(x, h - 40 - Math.sin(x / 40 + seed) * 18, 14, Math.PI, 0); c.stroke(); }
    c.strokeStyle = '#3a2414'; c.lineWidth = 10; c.beginPath(); c.moveTo(w * .25, h - 40); c.bezierCurveTo(w * .2, h * .5, w * .35, h * .35, w * .5, h * .3); c.stroke(); c.fillStyle = '#2f6a3a'; for (const [x, y] of [[.33, .32], [.45, .26], [.52, .34], [.27, .45]]) { c.beginPath(); c.ellipse(w * x, h * y, 38, 14, 0, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; for (const [x, y] of [[.72, .25], [.8, .35]]) { c.beginPath(); c.ellipse(w * x, h * y, 22, 7, -.3, 0, 7); c.fill(); c.fillStyle = '#d23a2a'; c.beginPath(); c.arc(w * x + 18, h * y - 6, 3, 0, 7); c.fill(); c.fillStyle = '#fff'; }
    c.fillStyle = '#d23a2a'; c.beginPath(); c.arc(w * .85, h * .15, 22, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,50,10,.5)'; c.lineWidth = 3; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(w * k / 6, 0); c.lineTo(w * k / 6, h); c.stroke(); } });
  for (let k = 0; k < 6; k++) { const t = tx.clone(); t.needsUpdate = true; t.repeat.set(1 / 6, 1); t.offset.set(k / 6, 0); const p = mesh(new TH.PlaneGeometry(.62, 1.7), new TH.MeshStandardMaterial({ map: t, roughness: .55, metalness: .25, side: 2 }), 0, 0, 0); const holder = new TH.Group(); holder.add(p); holder.position.set(k * .6 - 1.5, 1.0, k % 2 ? .12 : 0); holder.rotation.y = k % 2 ? .4 : -.4; g.add(holder); g.add(mesh(new TH.BoxGeometry(.62, .06, .05), Mt(0x1b1714), k * .6 - 1.5, 1.86, k % 2 ? .12 : 0)); } return g; };
const andon = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.BoxGeometry(.42, .9, .42), Mt(0xfff1c8, { emissive: 0xffb84a, emissiveIntensity: .9, roughness: .9 }), 0, .7, 0)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(mesh(new TH.BoxGeometry(.05, 1.25, .05), Mt(0x2a1a10), x * .22, .62, z * .22)); g.add(mesh(new TH.BoxGeometry(.5, .05, .5), Mt(0x2a1a10), 0, 1.22, 0)); return g; };
const templeRoom = (sc, st) => { const TH = T(), D = G.FZ_DRESS, wood = Mt(0x4a2c18, { roughness: .6 }), dark = Mt(0x2a1a10, { roughness: .5 }), plaster = Mt(0xf2e6cc, { roughness: .95 });
  const fl = mesh(new TH.PlaneGeometry(11, 15), D && D.tatami ? D.tatami(11, 15) : Mt(0xd2c283), 0, 0, 3.1); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  sc.add(mesh(new TH.BoxGeometry(40, .1, 40), Mt(0x3a2414, { roughness: .4 }), 0, -.06, 10)); // piso de madera alrededor
  // pared del fondo con tokonoma (nicho) al centro
  sc.add(mesh(new TH.BoxGeometry(17, 7.5, .3), plaster, 0, 3.75, -4.4)); for (const x of [-5.5, -4.25, -1.9, 1.9, 4.25, 5.5]) sc.add(mesh(new TH.BoxGeometry(.28, 7.5, .36), wood, x, 3.75, -4.2));
  sc.add(mesh(new TH.BoxGeometry(17, .3, .4), wood, 0, 4.3, -4.18)); sc.add(mesh(new TH.BoxGeometry(17, .4, .5), dark, 0, 7.2, -4.15));
  sc.add(mesh(new TH.BoxGeometry(3.6, .22, 1.1), Mt(0x2a1a10, { roughness: .25, metalness: .1 }), 0, .11, -3.7)); // tarima del tokonoma
  const kt = katanas(); kt.position.set(0, .22, -3.6); sc.add(kt); const vase = mesh(new TH.CylinderGeometry(.14, .2, .5, 12), Mt(0x2f4d6a, { roughness: .2 }), 1.25, .47, -3.7); sc.add(vase);
  for (let k = 0; k < 5; k++) { const b = mesh(new TH.SphereGeometry(.12, 8, 6), Mt(k % 2 ? 0xf3a9c4 : 0xffffff), 1.25 + Math.sin(k * 1.7) * .3, 1.0 + k * .12, -3.7 + Math.cos(k) * .1); sc.add(b); sc.add(mesh(new TH.CylinderGeometry(.012, .012, .6, 4), Mt(0x3a5a2a), 1.25 + Math.sin(k * 1.7) * .15, .8 + k * .06, -3.7)); }
  // armaduras samurái a los lados del nicho
  [[-3.05, '#c8202a'], [3.05, '#2f5fb0']].forEach(([x, lc]) => { const y = yoroi(lc); y.position.set(x, 0, -3.55); sc.add(y); });
  // paredes laterales: shōji, biombos dorados, faroles
  for (const s of [-1, 1]) { const sh = mesh(new TH.PlaneGeometry(14, 4.3), D && D.shoji ? D.shoji(14, 4.3) : plaster, s * 5.6, 2.15, 2.8); sh.rotation.y = -s * Math.PI / 2; sc.add(sh); sc.add(mesh(new TH.BoxGeometry(.4, 3.2, 14), plaster, s * 5.65, 5.9, 2.8)); sc.add(mesh(new TH.BoxGeometry(.4, .3, 14), wood, s * 5.55, 4.3, 2.8));
    for (const z of [-4.2, -1.2, 2.2, 5.6]) sc.add(mesh(new TH.BoxGeometry(.32, 7.5, .32), wood, s * 5.5, 3.75, z));
    const bb = byobu(s); bb.position.set(s * 4.75, 0, .6); bb.rotation.y = -s * Math.PI / 2; sc.add(bb);
    const an = andon(); an.position.set(s * 4.4, 0, -3.5); sc.add(an); const an2 = andon(); an2.position.set(s * 4.9, 0, 4.4); sc.add(an2);
    if (D && D.lantern) { const l = D.lantern(1.5); l.position.set(s * 3.05, 3.9, -3.2); sc.add(l); } }
  // vigas del techo (sin techo, para que la cámara vea todo)
  for (const z of [-4.2, -1.2, 2.2]) sc.add(mesh(new TH.BoxGeometry(11.5, .35, .35), dark, 0, 6.6, z));
  if (st && st.glow) for (const [x, z] of [[-4.4, -3.5], [4.4, -3.5], [-4.9, 4.4], [4.9, 4.4]]) { const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffb84a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .55 })); gl.position.set(x, .8, z); gl.scale.setScalar(2.2); sc.add(gl); } };
// ---------- Zabuton premium: cojín acolchado de geometría propia (superelipsoide inflado, hundido de la costura al centro),
// tela con patrón japonés (asanoha / seigaiha / kikkō) en el color de cada cojín, ribete, borlas fusa en las 4 esquinas y punto de costura tome ----------
const ZB = {}, sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), ZA = .42, ZH = .08;
const zabGeo = () => ZB.geo || (ZB.geo = (() => { const TH = T(), NU = 64, NV = 30, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) { const t = j / NV, ph = Math.PI * (t < .5 ? .5 * (2 * t) ** 2 : 1 - .5 * (2 - 2 * t) ** 2), sf = Math.sin(ph), cf = Math.cos(ph);
    for (let i = 0; i <= NU; i++) { const th = i / NU * Math.PI * 2, x = ZA * sgp(Math.cos(th), .2) * sgp(sf, .42), z = ZA * sgp(Math.sin(th), .2) * sgp(sf, .42), xn = x / ZA, zn = z / ZA;
      let y = ZH * sgp(cf, .62) * (.5 + .72 * (1 - xn * xn) * (1 - zn * zn)); if (cf > 0) y -= .04 * Math.exp(-(xn * xn + zn * zn) * 22); // inflado al centro, esquinas planas, hundido de la costura
      pos.push(x, y, z); uv.push(xn * .5 + .5, (cf >= 0 ? zn : -zn) * .5 + .5); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), b = a + NU; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } return g; })());
// tela: color base con tejido, patrón tradicional en tono claro/oscuro, ribete en la orilla y brillo de seda
const ZCOL = [['#5e2f86', '#8a5ab8', '#3a1a58', 'asanoha'], ['#a8202e', '#d85a5e', '#6a0e18', 'seigaiha'], ['#203f7a', '#4f78b8', '#10224a', 'kikko']];
const zabTex = (k) => ZB['t' + k] || (ZB['t' + k] = cvTex(512, 512, (c, w, h) => { const [c0, c1, c2, pat] = ZCOL[k];
  const gr = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * .72); gr.addColorStop(0, c0); gr.addColorStop(1, c2); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(255,255,255,${y % 4 ? .03 : .06})`; c.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(x, 0, 1, h); }
  c.save(); c.beginPath(); c.rect(34, 34, w - 68, h - 68); c.clip(); c.strokeStyle = c1; c.fillStyle = c1; c.lineWidth = 2.6; c.globalAlpha = .85;
  if (pat === 'asanoha') { const s = 44, hh = s * Math.sqrt(3) / 2; for (let r = -1; r < h / hh + 1; r++) for (let q = -1; q < w / s + 2; q++) { const ox = q * s + (r % 2 ? s / 2 : 0), oy = r * hh;
      for (const tri of [[[ox, oy], [ox + s, oy], [ox + s / 2, oy + hh]], [[ox + s / 2, oy + hh], [ox + s * 1.5, oy + hh], [ox + s, oy]]]) { const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3; c.beginPath(); c.moveTo(tri[0][0], tri[0][1]); c.lineTo(tri[1][0], tri[1][1]); c.lineTo(tri[2][0], tri[2][1]); c.closePath(); c.stroke(); for (const p of tri) { c.beginPath(); c.moveTo(cx, cy); c.lineTo(p[0], p[1]); c.stroke(); } } } }
  else if (pat === 'seigaiha') { const R = 34; for (let r = 0; r < h / (R * .5) + 3; r++) for (let x = -R; x < w + R; x += R * 2) { const cx = x + (r % 2) * R, cy = r * R * .5 - R * .2; for (let q = 4; q > 0; q--) { c.beginPath(); c.arc(cx, cy, q * R / 4, Math.PI, 0); c.fillStyle = q % 2 ? c0 : c2; c.globalAlpha = 1; c.fill(); c.globalAlpha = .9; c.strokeStyle = c1; c.stroke(); } } }
  else { const s = 30, dx = s * 1.5, dy = s * Math.sqrt(3); const hex = (cx, cy, r) => { c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(cx + Math.cos(a * Math.PI / 3) * r, cy + Math.sin(a * Math.PI / 3) * r); c.closePath(); c.stroke(); };
    for (let q = -1; q < w / dx + 2; q++) for (let r = -1; r < h / dy + 2; r++) { const cx = q * dx, cy = r * dy + (q % 2 ? dy / 2 : 0); hex(cx, cy, s - 2); c.lineWidth = 1.6; hex(cx, cy, s * .62); c.beginPath(); c.arc(cx, cy, 3.4, 0, 7); c.fill(); c.lineWidth = 2.6; } }
  c.restore(); c.globalAlpha = 1;
  // ribete (piping) oscuro con puntadas doradas
  c.lineWidth = 26; c.strokeStyle = c2; c.strokeRect(13, 13, w - 26, h - 26); c.setLineDash([8, 6]); c.lineWidth = 2.4; c.strokeStyle = '#e2c070'; c.strokeRect(32, 32, w - 64, h - 64); c.setLineDash([]);
  speck(c, w, h, 1200, .12, ['#ffffff', '#000000'], 1.5); }));
const zabMat = (k) => ZB['m' + k] || (ZB['m' + k] = new (T().MeshStandardMaterial)({ map: zabTex(k), roughness: .62, metalness: .04, emissive: new (T().Color)(ZCOL[k][0]), emissiveIntensity: .06 }));
const fusaTex = () => ZB.fu || (ZB.fu = cvTex(64, 64, (c, w, h) => { c.fillStyle = '#e8c468'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,240,190' : '140,90,20'},${.2 + Math.random() * .4})`; c.fillRect(x, 0, 1, h); } }));
const zabuton = G.FZ_ZABUTON = (k) => { const TH = T(), g = new TH.Group(), gold = gMat(0xd8b048, { roughness: .45, metalness: .35 }), thr = gMat(0xffffff, { map: fusaTex(), roughness: .75 });
  const body = new TH.Mesh(zabGeo(), zabMat(k)); body.position.y = ZH * 1.22 + .005; body.castShadow = body.receiveShadow = true; g.add(body);
  // borlas fusa en las 4 esquinas: nudo y flequillo que cae hacia afuera
  const cx = ZA * Math.pow(Math.SQRT1_2, .2) * .97; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const t = new TH.Group(); t.position.set(sx * cx, body.position.y, sz * cx); t.rotation.y = Math.atan2(sx, sz); g.add(t);
    const kn = new TH.Mesh(gGeo('zbKn', TH => new TH.SphereGeometry(.03, 10, 8)), gold); t.add(kn); const fr = new TH.Mesh(gGeo('zbFr', TH => new TH.CylinderGeometry(.012, .036, .13, 14, 3)), thr); fr.rotation.x = -.7; fr.position.set(0, -.052, .042); fr.castShadow = true; t.add(fr);
    const bd = new TH.Mesh(gGeo('zbBd', TH => new TH.TorusGeometry(.018, .007, 6, 12)), gold); bd.rotation.x = Math.PI / 2 - .7; bd.position.set(0, -.012, .01); t.add(bd); }
  // punto de costura al centro (tome): hilos en cruz con pompones
  const top = body.position.y + ZH * 1.22 - .04; for (let q = 0; q < 3; q++) { const s = new TH.Mesh(gGeo('zbSt', TH => new TH.BoxGeometry(.075, .01, .012)), thr); s.position.set(0, top + .004, 0); s.rotation.y = q * Math.PI / 3; g.add(s); }
  const pp = new TH.Mesh(gGeo('zbPp', TH => new TH.SphereGeometry(.016, 8, 6)), gold); pp.position.set(0, top + .008, 0); g.add(pp);
  return g; };
// rebote cuando alguien se sienta: se aplasta, se ensancha y regresa
const zabSquish = (st, g) => st.tween(520, q => { const s = Math.sin(q * Math.PI) * (1 - q) * 1.6, w = Math.sin(q * Math.PI * 2.2) * (1 - q) * .25; g.scale.set(1 + .12 * s, Math.max(.4, 1 - .38 * s + w * .3), 1 + .12 * s); }).then(() => g.scale.setScalar(1));
// El sector de la flecha usa ocho direcciones, como la cruceta. Si el niño
// corre en el cono correcto, una pequeña ayuda estabiliza el último tramo.
const asientoLibre = (p, cojines) => {
  let best=null;
  for (const c of cojines) if(c.by < 0) {
    const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);
    if (!best || d<best.d) best={dx,dz,d,c};
  }
  return best;
};
const orientarCojin = (p,destino) => {
  let x=p.ix,z=p.iz;
  const l=Math.hypot(x,z);
  if (l>.15 && destino && destino.d>.001 && destino.d<1.35) {
    const dx=destino.dx/destino.d, dz=destino.dz/destino.d;
    if ((x*dx+z*dz)/l>.87) {
      const k=.72*(1-destino.d/1.35);
      x+=(l*dx-x)*k;z+=(l*dz-z)*k;
    }
  }
  return {x,z};
};
const esperaAsiento = (cpu,azar) => [.57,.39,.23][cpu-1]+azar*.32;
MINI.zabuton = { n: '¡Al Cojín!', e: '座', noDress: true, d: 'Sillas musicales al estilo japonés, con cojines zabuton. Mientras suena el shamisen todos caminan en círculo. Cuando la música PARA, corre con tu palanca y siéntate en un cojín. ¡Hay uno menos que jugadores! Quien se queda sin cojín sale. Gana el último sentado.', how: () => 'Corre al cojín con aro',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#f6e0b8', '#fbeed6', '#fffaf0'); st.setScene(sc); const n = S0.pl.length, R = 2.9;
    templeRoom(sc, st); if (S3on()) roomDeco(st, sc);
    const scroll = new TH.Group(); { const tx = C.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8a86a'; g.fillRect(0, 0, w, 40); g.fillRect(0, h - 60, w, 60); g.fillStyle = '#e8dcc0'; g.fillRect(18, 50, w - 36, h - 120); g.fillStyle = 'rgba(40,40,40,.85)'; g.beginPath(); g.moveTo(30, 330); g.lineTo(100, 200); g.lineTo(140, 260); g.lineTo(180, 170); g.lineTo(230, 330); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(160, 205); g.lineTo(180, 170); g.lineTo(198, 205); g.closePath(); g.fill(); g.fillStyle = '#d23a2a'; g.beginPath(); g.arc(190, 110, 26, 0, 7); g.fill(); g.font = '900 64px serif'; g.fillStyle = '#222'; g.textAlign = 'center'; g.fillText('和', 70, 130); g.fillStyle = '#c0282a'; g.fillRect(186, 380, 30, 30); });
      const pap = mesh(new TH.PlaneGeometry(1.2, 2.4), new TH.MeshStandardMaterial({ map: tx, roughness: .9 }), 0, 0, 0); scroll.add(pap); [1.22, -1.22].forEach(y => { const rod = mesh(new TH.CylinderGeometry(.05, .05, 1.42, 10), Mt(0x3a2414), 0, y, .03); rod.rotation.z = Math.PI / 2; scroll.add(rod); }); scroll.add(mesh(new TH.CylinderGeometry(.008, .008, .5, 4), Mt(0x222222), 0, 1.45, .03)); }
    scroll.position.set(0, 2.6, -4.16); sc.add(scroll);
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.userData.tagY = 1.6; sc.add(mon); P.push({ mon, alive: true, x: 0, z: 0, ix: 0, iz: 0, seat: -1, pts: 0, out: 0, cpu: cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm');
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].ix = x; P[i].iz = y; });
    vlook(st, new TH.Vector3(0, .5, -.2), 7.6, 6.2); st.camP.copy(st.camT); await C.countdown(); // más lejos y bajo: se ven las armaduras y el nicho
    let outN = 0, round = 0;
    const compas = document.createElement('div');
    compas.style.cssText='position:absolute;top:calc(9% + env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:.38em 1em;white-space:nowrap;text-align:center;border:2px solid #ffd176;box-shadow:0 3px 0 #391c38aa;border-radius:2em;font:900 clamp(15px,2.7vmin,25px)/1.15 system-ui;pointer-events:none';
    const indicar = (texto,activo) => {
      compas.textContent=texto;
      compas.style.background=activo?'#146259':'#2e2346';
      compas.style.color=activo?'white':'#ffebaa';
      compas.hidden=false;
    };
    document.getElementById('fzov').appendChild(compas);
    // emociones de videojuego (fiesta-emociones.js): marca manga sobre la cabeza + retrato que salta en la orilla; sin emojis
    const E = G.FZ_EMO && !G.FZ_EMO.off() ? G.FZ_EMO : null, pinfo = (i) => ({ c: S0.pl[i].c, name: S0.pl[i].name, color: col(i), side: i % 2 ? 'r' : 'l' });
    const emoSit = (i, k, m) => { st.grada?.dar(i,k===1?'triunfo':'alegria'); if (!E) { tags.set(i, '¡A salvo!'); return; } const first = k === 1 && m > 1, last = k === m && m > 1; tags.set(i, E.icon('alivio'));
      E.mark(st, P[i].mon, first ? 'alegria' : 'alivio', 1400); E.pop({ ...pinfo(i), label: first ? '¡PRIMERO!' : last ? '¡JUSTO A TIEMPO!' : m === 1 ? '¡EL ÚLTIMO COJÍN!' : '¡A SALVO!', tipo: first || m === 1 ? 'alegria' : last ? 'shock' : 'alivio', snd: first || m === 1 ? 'joy' : 'pop', ms: 1500 }); };
    while (P.filter(p => p.alive).length > 1) { round++; const alive = P.map((p, i) => i).filter(i => P[i].alive), m = alive.length - 1;
      // cojines nuevos, en lugares al azar dentro del círculo
      const cu = []; for (let k = 0; k < m; k++) { let x, z, ok = false, tries = 0; while (!ok && tries++ < 40) { const a = rnd(0, Math.PI * 2), r = rnd(0, 1.7); x = Math.cos(a) * r; z = Math.sin(a) * r; ok = cu.every(c => Math.hypot(c.x - x, c.z - z) > 1.1); }
        // En el duelo final la carrera se decide por los reflejos,
        // sin regalar a un jugador un cojín a dos pasos de su salida.
        if (m === 1) x = z = 0;
        const g = zabuton(k % 3);
        const anillo = new TH.Mesh(new TH.RingGeometry(.50, .62, 32),
          new TH.MeshBasicMaterial({ color: 0x007364, transparent: true, depthWrite: false }));
        anillo.rotation.x = -Math.PI / 2;
        anillo.position.y = .035; anillo.visible = false;
        g.add(anillo);
        g.userData.libre = anillo; g.rotation.y = rnd(-.35, .35); g.position.set(x, 0, z); g.scale.setScalar(.01); sc.add(g); st.tween(300, q => g.scale.setScalar(Math.max(.01, q))); cu.push({ g, x, z, by: -1 }); }
      // En CPU el primer gesto puede durar solo medio segundo antes de la
      // cinemática. Preparar la imagen al aparecer los cojines, sin mostrarla.
      if (round===1) alive.forEach(i => st.grada?.colocar(i));
      alive.forEach((i, k) => { const p = P[i]; p.seat = -1; p.rumbo = null; p.ang = k / alive.length * Math.PI * 2; tags.set(i, ''); }); tags.place(); let seated = 0;
      await C.banner(`Ronda ${round}<small>${m} ${m === 1 ? 'cojín' : 'cojines'} para ${alive.length}</small>`, 1300);
      // música: shamisen sintetizado; para en un momento al azar
      indicar(m===1?'Último cojín · Espera':'Ronda '+round+' · Espera',false);
      const dur = (st.edicion==='g:zabuton') ? rnd(1.42,2.46)+m*.91 : rnd(2.85, 5.35); let stopped = false, ct = 0, note = 0;
      let aspecto;
      await F.runLoop(st, (t, dt) => {
        if (aspecto!==st.cam.aspect) {
          aspecto=st.cam.aspect;
          G.FZ_FIT(st,new TH.Vector3(0,.5,-.2),7.6,6.2,3.75,2.0);
          st.camP.copy(st.camT);
        }
        if (t < dur) { ct -= dt; if (ct <= 0) { ct = .22; const f = 330 * Math.pow(2, PENTA[(note += 1 + ri(3)) % PENTA.length] / 12); C.tone(f, 0, .2, 'triangle', .06, f * .98); }
          alive.forEach(i => { const p = P[i]; p.ang += dt * .9; p.x = Math.cos(p.ang) * R; p.z = Math.sin(p.ang) * R * .8; p.mon.position.set(p.x, 0, p.z); p.mon.rotation.y = -p.ang; p.mon.userData.lean = .12; }); return false; }
        if (!stopped) { stopped = true; indicar(m===1?'¡Al centro!':'¡Busca el aro verde!',true); C.tone(180, 0, .25, 'square', .06); alive.forEach(i => { if (P[i].cpu) P[i].react = t + esperaAsiento(P[i].cpu,Math.random()); }); }
        for (const c of cu) if (c.by < 0) {
          const luz = c.g.userData.libre;
          luz.visible = true;
          luz.material.opacity = .85 + .14 * Math.sin((t - dur) * 6);
        }
        // Resolver los cruces por tiempo de llegada, después de mover a todos.
        const entries = [];
        alive.forEach(i => { const p = P[i]; if (p.seat >= 0) return; const x0 = p.x, z0 = p.z;
          const destino=asientoLibre(p,cu);
          if (p.cpu) {
            if (t < p.react || !destino) p.ix=p.iz=0;
            else {p.ix=destino.dx/(destino.d||1);p.iz=destino.dz/(destino.d||1);}
          } else if (destino) {
            const rumbo=Math.round(Math.atan2(destino.dz,destino.dx)*4/Math.PI);
            if (rumbo!==p.rumbo) {
              p.rumbo=rumbo;
              tags.set(i,'<svg viewBox="0 0 30 30" width="26" height="26" aria-label="Cojín libre" style="display:block;transform:rotate('+(rumbo*45)+'deg)"><path d="M3 10H15V3L28 15L15 27V20H3Z" fill="#13836b" stroke="#082d3c" stroke-width="2" stroke-linejoin="round"/></svg>');
            }
            tags.guia?.(i,1-destino.d/4,1-.45/4,1);
          }
          const {x,z}=orientarCojin(p,destino),l=Math.hypot(x,z);
          if (l > .15) {
            const s=Math.min(1,l)*3*dt/l;
            p.x+=x*s;p.z+=z*s;
            C.turnTo(p.mon,Math.atan2(x,z),dt);p.mon.userData.lean=.15;
          } else p.mon.userData.lean=0;
          const rr = Math.hypot(p.x, p.z); if (rr > R + .4) { p.x *= (R + .4) / rr; p.z *= (R + .4) / rr; }
          cu.forEach(c => {
            if (c.by >= 0) return;
            const at = seatTime(x0-c.x, z0-c.z, p.x-x0, p.z-z0);
            if (at <= 1) entries.push({i, c, at, tie: Math.random()});
          });
          p.mon.position.set(p.x, 0, p.z);
        });
        entries.sort((a,b) => a.at-b.at || a.tie-b.tie);
        for (const {i,c} of entries) {
          const p = P[i];
          if (p.seat >= 0 || c.by >= 0) continue;
          c.by = i; c.g.userData.libre.visible = false; p.seat = cu.indexOf(c); p.x = c.x; p.z = c.z;
          p.mon.userData.lean=0;
          const inicio=p.mon.position.clone(), hasta=new TH.Vector3(c.x,.14,c.z);
          st.tween(185,k=>{
            p.mon.position.lerpVectors(inicio,hasta,k);
            p.mon.position.y+=Math.sin(Math.PI*k)*.16;
          });
          zabSquish(st, c.g); C.sfx.coin(1); act(p.mon, 'cheer', .6);
          // El cojín responde al asiento adjudicado. Se destaca el primero.
          G.FZ_HUELLA?.(st,i,hasta,'M-15 0L0-11L15 0L0 11ZM-6 0H6Z','#f75f89',4,seated===0 ? 2.35 : 1.8,.12,.26);
          emoSit(i, ++seated, m);
        }
        tags.place();
        // empujoncitos entre los que corren
        // no se atraviesan: los sentados no se mueven y quien corre se desliza a su lado (radio chico junto a los cojines para que quepa en el de al lado)
        C.sep(alive.map(k => ({ o: P[k].mon, fixed: P[k].seat >= 0, r: P[k].seat >= 0 ? .22 : .4 })), { R: R + .4 }); alive.forEach(k => { if (P[k].seat < 0) { P[k].x = P[k].mon.position.x; P[k].z = P[k].mon.position.z; } });
        return cu.every(c => c.by >= 0) || t > dur + 12; });
      compas.hidden=true;
      const loser = alive.filter(i => P[i].seat < 0); const lo = loser.length ? loser[ri(loser.length)] : alive[ri(alive.length)]; P[lo].alive = false; P[lo].out = ++outN; st.grada?.dar(lo,'pena');
      if (E) {
        // La frase es más ancha que la flecha. Reubicarla antes de la pausa
        // y retirar los marcadores al entrar en el primer plano.
        tags.set(lo, st.grada?'Sin cojín':''); tags.place();
        E.mark(st, P[lo].mon, 'shock', 900); C.sfx.lose(); if (G.FZ_ANIM && G.FZ_ANIM.dizzy) G.FZ_ANIM.dizzy(P[lo].mon, 3.6); else act(P[lo].mon, 'fall', 3); await sleep(550);
        alive.forEach(i => tags.set(i, ''));
        await E.cine(st, P[lo].mon, { ...pinfo(lo), mood: 'lose', kanji: '落', title: '¡SIN COJÍN!', sub: `${S0.pl[lo].name} queda fuera`, ms: 2100 }); vlook(st, new TH.Vector3(0, .5, -.2), 7.6, 6.2); }
      else { act(P[lo].mon, 'fall', 1.4); C.sfx.lose(); tags.set(lo, 'Sin cojín'); tags.place(); await C.banner(`¡${C.esc(S0.pl[lo].name)} se quedó sin cojín!`, 1300, 'bad'); } const pm = P[lo].mon, p0 = pm.position.clone(); await st.tween(500, k => { pm.position.set(p0.x * (1 + k * .9), 0, p0.z + k * 1.5); }); pm.visible = false; tags.set(lo, '');
      // Conservar los cojines ocultos en la escena para que Stage libere también los aros.
      for (const c of cu) c.g.visible = false; }
    compas.remove();off(); const w = P.findIndex(p => p.alive); P.forEach(p => p.pts = p.alive ? 99 : p.out); P[w].mon.position.set(0, 0, 0); if (E) { tags.set(w, ''); act(P[w].mon, 'cheer', 3.4); st.confetti(new TH.Vector3(0, 3, 0), 60); C.sfx.fan(); await E.cine(st, P[w].mon, { ...pinfo(w), mood: 'win', kanji: '王', title: '¡REY DEL COJÍN!', sub: `${S0.pl[w].name} ganó el último cojín`, ms: 2600 }); tags.set(w, E.icon('corona')); tags.place(); await sleep(500); tags.rm(); return rank(P); }
    tags.set(w, '¡Victoria!'); tags.place();
    await C.banner(`¡${C.esc(S0.pl[w].name)} ganó el último cojín!`, 1300); st.confetti(new TH.Vector3(0, 3, 0), 60); C.sfx.fan(); act(P[w].mon, 'cheer', 2); await sleep(1400); tags.rm(); return rank(P); } };

})();
