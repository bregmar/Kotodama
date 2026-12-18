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

// ===================== 1) Gomi: separa la basura como en Japón =====================
// En Japón la basura se separa con mucho cuidado. ◀ = bote rojo 🔥 (se quema) · ▶ = bote azul ♻️ (se recicla)
const BURN = ['banana', 'hoja', 'papel', 'onigiri', 'palillos', 'manzana', 'pescado', 'bola'], RECY = ['pet', 'lata', 'vaso', 'botella', 'caja', 'leche', 'periodico', 'jugo'];
const GNAME = { banana: 'Cáscara de plátano', hoja: 'Hoja seca', papel: 'Papel de baño', onigiri: 'Onigiri', palillos: 'Palillos', manzana: 'Corazón de manzana', pescado: 'Espinas de pescado', bola: 'Papel arrugado',
  pet: 'Botella PET', lata: 'Lata', vaso: 'Vaso con popote', botella: 'Botella de vidrio', caja: 'Caja de cartón', leche: 'Cartón de leche', periodico: 'Periódico', jugo: 'Cajita de jugo' };
// objetos 3D de la basura (piezas simples, geometrías y materiales compartidos)
const GG = {}, GM = {};
const gGeo = (k, f) => GG[k] || (GG[k] = f(T())); const gMat = (c, o = {}) => { const key = c + JSON.stringify(o); return GM[key] || (GM[key] = new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .55, metalness: 0 }, o))); };
const gomiItem = G.FZ_GOMIITEM = (k) => { const TH = T(), g = new TH.Group(); const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new TH.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); g.add(m); return m; };
  const cyl = (rt, rb, h, n = 18) => gGeo(`c${rt},${rb},${h},${n}`, TH => new TH.CylinderGeometry(rt, rb, h, n)), box = (w, h, d) => gGeo(`b${w},${h},${d}`, TH => new TH.BoxGeometry(w, h, d)), sph = (r, a = 1) => gGeo(`s${r},${a}`, TH => new TH.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * a)), cone = (r, h, n = 16) => gGeo(`k${r},${h},${n}`, TH => new TH.ConeGeometry(r, h, n)), tor = (r, t) => gGeo(`t${r},${t}`, TH => new TH.TorusGeometry(r, t, 8, 20));
  const W = gMat(0xffffff), D = gMat(0x2b2b2b);
  switch (k) {
    case 'banana': { const y = gMat(0xffd23a), yi = gMat(0xfff1b0); add(cyl(.06, .12, .2, 12), y, 0, .06, 0); add(cyl(.03, .04, .1, 8), gMat(0x6a4a2a), 0, .2, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, pv = new TH.Group(); pv.rotation.y = -a; const m = new TH.Mesh(sph(.1), i % 2 ? y : yi); m.scale.set(.9, 2.6, .35); m.position.set(.13, -.14, 0); m.rotation.z = .7; pv.add(m); const m2 = new TH.Mesh(sph(.1), y); m2.scale.set(.88, 2.55, .3); m2.position.set(.135, -.14, -.012); m2.rotation.z = .7; pv.add(m2); g.add(pv); } break; }
    case 'hoja': { const o = gMat(0xe0782a, { side: 2 }), o2 = gMat(0xc8501a, { side: 2 }); add(sph(.26), o, 0, 0, 0, .3, 0, .5, 1, .1, .55); add(sph(.2), o2, .02, .012, 0, .3, 0, .5, 1, .1, .4); add(cyl(.014, .014, .62, 5), gMat(0x7a3a10), .02, .02, 0, .3, 0, 2.07); break; }
    case 'papel': add(cyl(.2, .2, .3, 22), W); add(cyl(.07, .07, .305, 14), gMat(0xb08a5a)); add(box(.2, .012, .16), W, .1, -.12, .2, .3, 0, 0); break;
    case 'onigiri': add(cyl(.27, .27, .17, 3), W, 0, .04, 0, -Math.PI / 2, 0, 0); add(box(.18, .17, .19), gMat(0x1e3a22), 0, -.02, 0); add(sph(.03), gMat(0xe8505a), 0, .12, .09); break;
    case 'palillos': { const b = gMat(0xc89a5a); add(cyl(.018, .01, .62, 6), b, -.035, 0, 0, 0, 0, .12); add(cyl(.018, .01, .62, 6), b, .035, 0, 0, 0, 0, -.12); add(box(.12, .05, .05), gMat(0xd23a2a), 0, .15, 0); break; }
    case 'manzana': { const r = gMat(0xd8262e); add(sph(.17, .5), r, 0, .12, 0); add(sph(.17, .5), r, 0, -.12, 0, Math.PI, 0, 0); add(cyl(.07, .07, .26, 12), gMat(0xfff0c8)); add(cyl(.015, .015, .12, 5), gMat(0x6a3a10), 0, .32, 0); add(sph(.06), gMat(0x2a1a0a), .04, 0, .045, 0, 0, 0, .5, 1, .5); break; }
    case 'pescado': { const bo = gMat(0xf2ece0); add(cyl(.025, .025, .56, 6), bo, 0, 0, 0, 0, 0, Math.PI / 2); for (let i = -2; i <= 2; i++) add(box(.025, .26 - Math.abs(i) * .03, .025), bo, i * .08, 0, 0); add(cone(.14, .2, 10), gMat(0x9ab0c0), -.36, 0, 0, 0, 0, Math.PI / 2, 1, 1, .5); add(cone(.12, .14, 4), bo, .34, 0, 0, 0, 0, -Math.PI / 2, 1, 1, .3); add(sph(.025), D, -.39, .04, .04); break; }
    case 'bola': add(gGeo('ico', TH => new TH.IcosahedronGeometry(.22, 1)), gMat(0xf4f0e6, { flatShading: true, roughness: .9 })); break;
    case 'pet': { const cl = gMat(0x9ad8ff, { transparent: true, opacity: .55, roughness: .1 }); add(cyl(.13, .13, .4, 20), cl); add(cone(.13, .13, 20), cl, 0, .265, 0); add(cyl(.05, .05, .07, 12), cl, 0, .35, 0); add(cyl(.06, .06, .07, 12), gMat(0x1f6fe0), 0, .41, 0); add(cyl(.135, .135, .14, 20), gMat(0x42b04a), 0, .02, 0); add(cyl(.13, .1, .05, 20), cl, 0, -.22, 0); break; }
    case 'lata': add(cyl(.14, .14, .38, 22), gMat(0xd8dde4, { metalness: .8, roughness: .3 })); add(cyl(.145, .145, .22, 22), gMat(0xe0262e, { metalness: .3, roughness: .4 })); add(cyl(.12, .14, .03, 22), gMat(0xb8c0c8, { metalness: .8, roughness: .3 }), 0, .2, 0); add(box(.07, .015, .04), gMat(0x9aa4ae, { metalness: .8 }), .03, .22, 0); break;
    case 'vaso': add(cyl(.15, .11, .38, 20), W); add(cyl(.155, .135, .12, 20), gMat(0xe0262e), 0, .04, 0); add(cyl(.165, .165, .03, 20), gMat(0xeeeeee), 0, .2, 0); add(cyl(.018, .018, .42, 8), gMat(0x2b9af0), .04, .32, 0, 0, 0, -.25); break;
    case 'botella': { const gr = gMat(0x2f9a52, { transparent: true, opacity: .8, roughness: .15 }); add(cyl(.12, .12, .36, 18), gr); add(cone(.12, .14, 18), gr, 0, .25, 0); add(cyl(.04, .045, .18, 12), gr, 0, .38, 0); add(cyl(.05, .05, .04, 12), gMat(0xe8c040, { metalness: .6 }), 0, .48, 0); add(cyl(.125, .125, .14, 18), gMat(0xfff4dc), 0, -.02, 0); break; }
    case 'caja': add(box(.46, .32, .36), gMat(0xc8915a, { roughness: .9 })); add(box(.47, .06, .37), gMat(0xe8c88a), 0, .135, 0); add(box(.1, .325, .365), gMat(0xb07a42), .12, 0, 0); break;
    case 'leche': add(box(.24, .34, .24), W); add(box(.245, .14, .245), gMat(0x2b7be0), 0, -.05, 0); add(cone(.17, .14, 4), W, 0, .24, 0, 0, Math.PI / 4, 0); add(box(.03, .07, .2), W, 0, .32, 0); break;
    case 'periodico': { const pp = gMat(0xe4e0d4, { roughness: 1 }); add(box(.5, .05, .36), pp, 0, 0, 0, 0, 0, .08); add(box(.48, .052, .34), gMat(0xd0ccc0), .01, -.04, 0); for (let i = 0; i < 4; i++) add(box(.32, .054, .02), gMat(0x555555), -.02, .005, -.12 + i * .07, 0, 0, .08); add(box(.12, .054, .1), gMat(0x888888), .16, .015, .08, 0, 0, .08); break; }
    case 'jugo': add(box(.24, .32, .16), gMat(0xff9a1a)); add(box(.245, .1, .165), gMat(0x3cb44a), 0, -.07, 0); add(sph(.06), gMat(0xffd23a), 0, .06, .085, 0, 0, 0, 1, 1, .3); add(cyl(.014, .014, .2, 6), W, .07, .22, 0, 0, 0, -.3); break;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// letrero de la estación de basura (dibujado, sin emojis)
const gomiSign = () => { const TH = T(), C = X(), g = new TH.Group(); const tx = C.canvasTex(512, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f0e6d0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.lineWidth = 14; c.strokeStyle = '#2e7d32'; c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = '#2e7d32'; c.fillRect(7, 7, w - 14, 70); c.fillStyle = '#fff'; c.font = '900 52px "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ゴミ ステーション', w / 2, 44);
    const draw = (n, x, col, txt) => { const o = G.FZ_GLYPHTEX ? G.FZ_GLYPHTEX(n) : null; if (o && o.image) c.drawImage(o.image, x - 56, 92, 112, 112); c.fillStyle = col; c.font = '900 34px "Baloo 2", system-ui, sans-serif'; c.fillText(txt, x, 226); };
    draw('fire', 140, '#d0262e', 'もえる'); draw('recycle', 372, '#1f62d0', 'しげん'); });
  const b = new TH.Mesh(new TH.BoxGeometry(2.2, 1.1, .08), [Mt(0x8a6a4a), Mt(0x8a6a4a), Mt(0x8a6a4a), Mt(0x8a6a4a), new TH.MeshStandardMaterial({ map: tx, roughness: .8 }), Mt(0x8a6a4a)]); b.position.y = 2.2; g.add(b);
  [-.9, .9].forEach(x => g.add(mesh(new TH.CylinderGeometry(.05, .05, 2.2, 8), Mt(0x6a6f78, { metalness: .6, roughness: .4 }), x, 1.1, -.05))); return g; };
MINI.gomi = { n: '¡A Separar la Basura!', e: '♻️', get noDress() { return S3on(); }, d: 'En Japón la basura se separa con mucho cuidado. Te cae una cosa: si se quema (cáscaras, hojas, papel de baño, comida) va al bote ROJO con ◀. Si se recicla (botellas, latas, cajas, periódico) va al bote AZUL con ▶. Bien = +1, mal = −1. ¡Separa todo lo que puedas en 30 segundos!', how: () => '◀ 🔥 · ♻️ ▶',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e1f3ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 2.7;
    F.floor(sc, 0x9a9a9a, 80); const walk = mesh(new TH.BoxGeometry(30, .04, 3), Mt(0xd8d2c4)); walk.position.set(0, .02, .6); sc.add(walk); if (S3on()) gomiDeco(st, sc);
    if (!S3on()) for (let k = -3; k <= 3; k++) { const h = mesh(new TH.BoxGeometry(3.4, 3.6 + (k % 2) * .8, 2), Mt([0xf4e3c3, 0xe8d0b0, 0xdfe7ef][(k + 3) % 3]), k * 3.6, 1.8, -4.5); sc.add(h); const rf = mesh(new TH.BoxGeometry(3.7, .25, 2.4), Mt(0x37474f), k * 3.6, 3.7 + (k % 2) * .8, -4.5); sc.add(rf); }
    const net = mesh(new TH.BoxGeometry(n * W + 1, .05, 2.4), Mt(0x2e7d32, { roughness: 1 })); net.position.set(0, .05, -1.2); sc.add(net); const sign = gomiSign(); sign.position.set(0, 0, -3.2); sc.add(sign);
    const P = []; const bin = (c, x, z, e) => { const g = new TH.Group(); g.position.set(x, 0, z); const b = mesh(new TH.CylinderGeometry(.42, .36, .95, 16), Mt(c)); b.position.y = .48; g.add(b); const l = mesh(new TH.CylinderGeometry(.45, .45, .08, 16), Mt(c)); l.position.y = .98; g.add(l); const ic = new TH.Mesh(new TH.CircleGeometry(.27, 24), new TH.MeshBasicMaterial({ map: G.FZ_GLYPHTEX(e), transparent: true })); ic.position.set(0, .52, .41); g.add(ic); const rim = mesh(new TH.TorusGeometry(.43, .035, 8, 24), Mt(0xffffff), 0, .96, 0); rim.rotation.x = Math.PI / 2; g.add(rim); sc.add(g); g.userData.lid = l; return g; };
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const bl = bin(0xe0262e, x - .62, -.9, 'fire'), br = bin(0x2b6cd6, x + .62, -.9, 'recycle');
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(x, 0, 1.15); mon.rotation.y = Math.PI; mon.userData.tagY = 1.5; sc.add(mon);
      P.push({ x, bl, br, mon, pts: 0, k: 0, item: null, t0: 0, combo: 0, cpu: cpu(S0, i) }); }
    // la misma lista de cosas para todos (justo)
    const seq = [...Array(80)].map(() => { const r = Math.random() < .5; const L = r ? RECY : BURN; return { e: L[ri(L.length)], r }; });
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tags.set(i, '♻️ 0'));
    let run = false; const TOP = 3.1, BOT = 1.25;
    const spawn = (i, t) => { const p = P[i], it = seq[p.k % seq.length]; const s = gomiItem(it.e); s.scale.setScalar(1.8); s.rotation.set(rnd(-.4, .4), rnd(0, 6), rnd(-.3, .3)); s.position.set(p.x, TOP, -.9); sc.add(s); p.item = { s, it, t0: t, fall: Math.max(1.3, 2.4 - p.k * .05) }; p.cpuAt = t + rnd(.55, 1.1); };
    const sort = (i, side) => { const p = P[i]; if (!run || !p.item || p.item.go) return; const { s, it } = p.item; p.item.go = true; const ok = (side === 1) === it.r, B = side ? p.br : p.bl;
      const from = s.position.clone(), to = B.position.clone().setY(1.05); B.userData.lid.rotation.x = -.8; setTimeout(() => B.userData.lid.rotation.x = 0, 350);
      st.tween(260, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * .5; s.scale.setScalar(1.8 * (1 - k * .5)); s.rotation.y += .25; }).then(() => { sc.remove(s); });
      if (ok) { p.combo++; p.pts += 1; C.tone(880 + Math.min(6, p.combo) * 60, 0, .07, 'sine', .05); st.burst(to.clone().setY(1.3), ['#3cc47c', '#fff'], 8, { spd: 2, size: .3 }); tags.set(i, `♻️ ${p.pts}${p.combo >= 3 ? ` · ⚡x${p.combo}` : ''}`); }
      else { p.combo = 0; p.pts -= 1; C.sfx.lose(); act(p.mon, 'fall', .8); tags.set(i, `❌ ${GNAME[it.e]}: ${it.r ? 'se recicla' : 'se quema'} · ${p.pts}`); }
      tags.place(); p.mon.userData.lean = side ? -.2 : .2; p.k++; p.item = null; p.wait = .25; };
    const off = F.pads2(S0.pl, (i, s2) => sort(i, s2), ['🔥', '♻️']);
    vlook(st, new TH.Vector3(0, 1.5, -.4), 5.6 + n * 1.1, 1.6); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true; const D = 30, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt); if (!p.item) { p.wait = (p.wait || 0) - dt; if (p.wait <= 0) spawn(i, t); return; }
        const q = p.item; if (q.go) return; const k = Math.min(1, (t - q.t0) / q.fall); q.s.position.y = TOP - (TOP - BOT) * k; q.s.rotation.y += dt * 1.6; q.s.rotation.z = Math.sin(t * 3 + i) * .25;
        if (k >= 1) { q.go = true; sc.remove(q.s); p.item = null; p.combo = 0; p.k++; p.wait = .2; tags.set(i, `⌛ ${p.pts}`); tags.place(); C.tone(220, 0, .1, 'sine', .04); return; }
        if (p.cpu && t >= p.cpuAt) sort(i, Math.random() < G.FZ_P(p.cpu, .86) ? (q.it.r ? 1 : 0) : (q.it.r ? 0 : 1)); });
      return t >= D; });
    run = false; ck.rm(); off(); P.forEach(p => { if (p.item) sc.remove(p.item.s); }); const ord = rank(P); P.forEach((p, i) => tags.set(i, `♻️ ${p.pts}`)); tags.place();
    await C.banner(`♻️ ¡${C.esc(S0.pl[ord[0]].name)} separó mejor!`, 1300); st.confetti(P[ord[0]].mon.position.clone().setY(3), 60); C.sfx.fan(); act(P[ord[0]].mon, 'cheer', 2); await sleep(1400); tags.rm(); return ord; } };

// ===================== 2) Zabuton: sillas musicales con cojines =====================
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
MINI.zabuton = { n: '¡Al Cojín!', e: '🎶', noDress: true, d: 'Sillas musicales al estilo japonés, con cojines zabuton. Mientras suena el shamisen todos caminan en círculo. Cuando la música PARA, corre con tu palanca y siéntate en un cojín. ¡Hay uno menos que jugadores! Quien se queda sin cojín sale. Gana el último sentado.', how: () => '🕹️ Corre al cojín',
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
    // emociones de videojuego (fiesta-emociones.js): marca manga sobre la cabeza + retrato que salta en la orilla; sin emojis
    const E = G.FZ_EMO && !G.FZ_EMO.off() ? G.FZ_EMO : null, pinfo = (i) => ({ c: S0.pl[i].c, name: S0.pl[i].name, color: col(i), side: i % 2 ? 'r' : 'l' });
    const emoSit = (i, k, m) => { if (!E) { tags.set(i, '😌'); return; } const first = k === 1 && m > 1, last = k === m && m > 1; tags.set(i, E.icon('alivio'));
      E.mark(st, P[i].mon, first ? 'alegria' : 'alivio', 1400); E.pop({ ...pinfo(i), label: first ? '¡PRIMERO!' : last ? '¡JUSTO A TIEMPO!' : m === 1 ? '¡EL ÚLTIMO COJÍN!' : '¡A SALVO!', tipo: first || m === 1 ? 'alegria' : last ? 'shock' : 'alivio', snd: first || m === 1 ? 'joy' : 'pop', ms: 1500 }); };
    while (P.filter(p => p.alive).length > 1) { round++; const alive = P.map((p, i) => i).filter(i => P[i].alive), m = alive.length - 1;
      // cojines nuevos, en lugares al azar dentro del círculo
      const cu = []; for (let k = 0; k < m; k++) { let x, z, ok = false, tries = 0; while (!ok && tries++ < 40) { const a = rnd(0, Math.PI * 2), r = rnd(0, 1.7); x = Math.cos(a) * r; z = Math.sin(a) * r; ok = cu.every(c => Math.hypot(c.x - x, c.z - z) > 1.1); }
        const g = mesh(new TH.BoxGeometry(.8, .14, .8), Mt([0x8e44ad, 0xc0392b, 0x2e86c1][k % 3], { roughness: .9 })); g.position.set(x, .08, z); g.scale.setScalar(.01); sc.add(g); st.tween(300, q => g.scale.setScalar(Math.max(.01, q))); cu.push({ g, x, z, by: -1 }); }
      alive.forEach((i, k) => { const p = P[i]; p.seat = -1; p.ang = k / alive.length * Math.PI * 2; tags.set(i, ''); }); tags.place(); let seated = 0;
      await C.banner(`Ronda ${round}<small>${m} ${m === 1 ? 'cojín' : 'cojines'} para ${alive.length}</small>`, 1300);
      // música: shamisen sintetizado; para en un momento al azar
      const dur = rnd(3, 6.5); let stopped = false, ct = 0, note = 0;
      await F.runLoop(st, (t, dt) => { if (t < dur) { ct -= dt; if (ct <= 0) { ct = .22; const f = 330 * Math.pow(2, PENTA[(note += 1 + ri(3)) % PENTA.length] / 12); C.tone(f, 0, .2, 'triangle', .06, f * .98); }
          alive.forEach(i => { const p = P[i]; p.ang += dt * .9; p.x = Math.cos(p.ang) * R; p.z = Math.sin(p.ang) * R * .8; p.mon.position.set(p.x, 0, p.z); p.mon.rotation.y = -p.ang; p.mon.userData.lean = .12; }); return false; }
        if (!stopped) { stopped = true; C.banner('<b class="big">¡SIÉNTATE!</b>', 700, 'cd'); C.tone(180, 0, .25, 'square', .06); alive.forEach(i => { if (P[i].cpu) P[i].react = t + rnd(.25, .6); }); }
        // carrera al cojín
        alive.forEach(i => { const p = P[i]; if (p.seat >= 0) return;
          if (p.cpu) { if (t < p.react) { p.ix = p.iz = 0; } else { const free = cu.filter(c => c.by < 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (free) { const dx = free.x - p.x, dz = free.z - p.z, l = Math.hypot(dx, dz) || 1; p.ix = dx / l; p.iz = dz / l; } } }
          const l = Math.hypot(p.ix, p.iz); if (l > .15) { const s = Math.min(1, l); p.x += p.ix / l * s * 3 * dt; p.z += p.iz / l * s * 3 * dt; X().turnTo(p.mon, Math.atan2(p.ix, p.iz), dt); p.mon.userData.lean = .15; } else p.mon.userData.lean = 0;
          const rr = Math.hypot(p.x, p.z); if (rr > R + .4) { p.x *= (R + .4) / rr; p.z *= (R + .4) / rr; }
          const c = cu.find(c => c.by < 0 && Math.hypot(c.x - p.x, c.z - p.z) < .45); if (c) { c.by = i; p.seat = cu.indexOf(c); p.x = c.x; p.z = c.z; C.sfx.coin(1); act(p.mon, 'jump', .6); seated++; emoSit(i, seated, m); tags.place(); }
          p.mon.position.set(p.x, p.seat >= 0 ? .14 : 0, p.z); });
        // empujoncitos entre los que corren
        // no se atraviesan: los sentados no se mueven y quien corre se desliza a su lado (radio chico junto a los cojines para que quepa en el de al lado)
        C.sep(alive.map(k => ({ o: P[k].mon, fixed: P[k].seat >= 0, r: P[k].seat >= 0 ? .22 : .4 })), { R: R + .4 }); alive.forEach(k => { if (P[k].seat < 0) { P[k].x = P[k].mon.position.x; P[k].z = P[k].mon.position.z; } });
        return cu.every(c => c.by >= 0) || t > dur + 12; });
      const loser = alive.filter(i => P[i].seat < 0); const lo = loser.length ? loser[0] : alive[ri(alive.length)]; P[lo].alive = false; P[lo].out = ++outN;
      if (E) { tags.set(lo, ''); E.mark(st, P[lo].mon, 'shock', 900); C.sfx.lose(); if (G.FZ_ANIM && G.FZ_ANIM.dizzy) G.FZ_ANIM.dizzy(P[lo].mon, 3.6); else act(P[lo].mon, 'fall', 3); await sleep(550);
        await E.cine(st, P[lo].mon, { ...pinfo(lo), mood: 'lose', kanji: '落', title: '¡SIN COJÍN!', sub: `${S0.pl[lo].name} queda fuera`, ms: 2100 }); vlook(st, new TH.Vector3(0, .5, -.2), 7.6, 6.2); }
      else { act(P[lo].mon, 'fall', 1.4); C.sfx.lose(); tags.set(lo, '💨 ¡Sin cojín!'); tags.place(); await C.banner(`💨 ¡${C.esc(S0.pl[lo].name)} se quedó sin cojín!`, 1300, 'bad'); } const pm = P[lo].mon, p0 = pm.position.clone(); await st.tween(500, k => { pm.position.set(p0.x * (1 + k * .9), 0, p0.z + k * 1.5); }); pm.visible = false; tags.set(lo, '');
      cu.forEach(c => sc.remove(c.g)); }
    off(); const w = P.findIndex(p => p.alive); P.forEach(p => p.pts = p.alive ? 99 : p.out); P[w].mon.position.set(0, 0, 0); if (E) { tags.set(w, ''); act(P[w].mon, 'cheer', 3.4); st.confetti(new TH.Vector3(0, 3, 0), 60); C.sfx.fan(); await E.cine(st, P[w].mon, { ...pinfo(w), mood: 'win', kanji: '王', title: '¡REY DEL COJÍN!', sub: `${S0.pl[w].name} ganó el último cojín`, ms: 2600 }); tags.set(w, E.icon('corona')); tags.place(); await sleep(500); tags.rm(); return rank(P); }
    tags.set(w, '👑'); tags.place();
    await C.banner(`🎶 ¡${C.esc(S0.pl[w].name)} ganó el último cojín!`, 1300); st.confetti(new TH.Vector3(0, 3, 0), 60); C.sfx.fan(); act(P[w].mon, 'cheer', 2); await sleep(1400); tags.rm(); return rank(P); } };

})();
