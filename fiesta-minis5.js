// Kotodama: minijuegos de la Fiesta Kotodama, tanda 5 (para todos). Diseños propios con temas de templos japoneses.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const $ov = () => document.getElementById('fzov');

// botón de «mantener apretado» por jugador (onInput(i, true) al apretar, (i, false) al soltar)
const holdPads = (players, onInput, label = '¡MANTÉN!') => {
  const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']]; const down = {};
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad tap fz-hold ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<b>${label}</b><img src="${(C.img || C.AR().img)(players[i].c)}" alt="">`; box.appendChild(el);
    const on = (e) => { e.preventDefault(); if (down[i]) return; down[i] = true; el.classList.add('on'); onInput(i, true); };
    const offF = (e) => { if (!down[i]) return; down[i] = false; el.classList.remove('on'); onInput(i, false); };
    el.addEventListener('pointerdown', (e) => { try { el.setPointerCapture(e.pointerId); } catch (_) { } on(e); }); el.addEventListener('pointerup', offF); el.addEventListener('pointercancel', offF); el.addEventListener('lostpointercapture', offF); });
  const km = { ' ': 0, Enter: 1 }; const kd = (e) => { const k = km[e.key]; if (k == null || hs[k] == null || e.repeat) return; const i = hs[k]; if (e.type === 'keydown' && !down[i]) { down[i] = true; onInput(i, true); } else if (e.type === 'keyup' && down[i]) { down[i] = false; onInput(i, false); } };
  addEventListener('keydown', kd); addEventListener('keyup', kd); $ov().appendChild(box);
  return () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
};
// letrero grande flotante de puntos (+1, ¡Perfecto!…)
const pop = (st, at, txt, color = '#fff') => { const C = X(), s = C.emojiSprite(' ', 1); const t = C.canvasTex(512, 160, (g) => { g.font = '900 96px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#3b2a00'; g.strokeText(txt, 256, 84); g.fillStyle = color; g.fillText(txt, 256, 84); });
  s.material.map = t; s.scale.set(2.4, .75, 1); s.position.copy(at); st.s.add(s); const t0 = performance.now(); st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1100; s.position.y += dt * 1.2; s.material.opacity = k < .7 ? 1 : 1 - (k - .7) / .3; return k < 1; } }); };
// suelo de piedra de templo, fondo con salón y faroles de piedra
const templeBack = (sc, z0 = -7, o = {}) => { const TH = T(), PT = G.FZ_PARTS; const h = PT.hall(10, 4); h.position.set(0, 0, z0 - 4); sc.add(h); if (o.pais) { for (const x of [-7, 7]) { const l = PT.lanternStone(1.2); l.position.set(x, 0, z0 + 1); sc.add(l); } return; }
  for (const x of [-7, 7]) { const l = PT.lanternStone(1.2); l.position.set(x, 0, z0 + 1); sc.add(l); }
  for (let k = 0; k < 6; k++) { const t = PT.tree(k % 2 === 0, rnd(1.2, 1.6)); t.position.set((k < 3 ? -1 : 1) * (10 + (k % 3) * 2.5), 0, z0 - rnd(0, 3)); sc.add(t); }
  for (let k = 0; k < 6; k++) { const m = mesh(new TH.ConeGeometry(rnd(7, 11), rnd(6, 10), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); m.position.set(-26 + k * 10, 2, z0 - 22 - rnd(0, 6)); sc.add(m); } };
const stoneFloor = (sc) => { const C = X(), TH = T(); const tx = C.canvasTex(256, 256, (g) => { g.fillStyle = '#cfc8b8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a79f8f'; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); });
  tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(12, 12); const f = mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ map: tx, roughness: .95 })); f.rotation.x = -Math.PI / 2; sc.add(f); return f; };

// ---------- piezas premium de esta tanda: torno, prismas, texturas pintadas e íconos SVG (sin emojis) ----------
// perfil torneado: pts = [[radio, alto], ...] de abajo hacia arriba (por fuera)
const lathe = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// prisma de contorno convexo (tablilla ema): frente con UV de la caja, cantos y dorso
const prism = (pts, d) => { const TH = T(), pos = [], uv = [], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), U = (p) => [(p[0] - x0) / (x1 - x0), (p[1] - y0) / (y1 - y0)];
  const tri = (a, b, c, z, ua, ub, uc) => { pos.push(a[0], a[1], z, b[0], b[1], z, c[0], c[1], z); uv.push(...ua, ...ub, ...uc); };
  for (let k = 1; k < pts.length - 1; k++) { tri(pts[0], pts[k], pts[k + 1], d / 2, U(pts[0]), U(pts[k]), U(pts[k + 1])); tri(pts[0], pts[k + 1], pts[k], -d / 2, [.02, .02], [.02, .02], [.02, .02]); }
  for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; pos.push(a[0], a[1], d / 2, a[0], a[1], -d / 2, b[0], b[1], -d / 2, a[0], a[1], d / 2, b[0], b[1], -d / 2, b[0], b[1], d / 2); for (let q = 0; q < 6; q++) uv.push(.02, .02); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// texturas pintadas (una sola vez por sesión)
const TXC = {};
const ptex = (k, w, h, draw, rep) => { const t0 = TXC[k]; if (t0) return t0; const t = X().canvasTex(w, h, draw); if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return (TXC[k] = t); };
const speck = (g, w, h, n, cols, s0 = 1, s1 = 3) => { for (let k = 0; k < n; k++) { g.fillStyle = cols[k % cols.length]; const s = s0 + Math.random() * (s1 - s0); g.fillRect(Math.random() * w, Math.random() * h, s, s); } };
// granito gris con vetas y musgo abajo
const granTex = () => ptex('gran', 256, 256, (g, w, h) => { g.fillStyle = '#a8a49a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { const r = 10 + Math.random() * 40, x = Math.random() * w, y = Math.random() * h, gr = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < .5 ? '120,116,108' : '196,192,182'; gr.addColorStop(0, `rgba(${c},.45)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  speck(g, w, h, 1600, ['#6e6a62', '#c9c5bb', '#8a867c', '#e2ded4', '#55524c'], 1, 2.6); const m = g.createLinearGradient(0, h * .72, 0, h); m.addColorStop(0, 'rgba(70,110,40,0)'); m.addColorStop(1, 'rgba(70,110,40,.45)'); g.fillStyle = m; g.fillRect(0, h * .72, w, h * .28); speck(g, w, h * .2, 120, ['#4f7a2a', '#6f9a3a'], 2, 5); }, [2, 1]);
// madera con vetas
const woodTex = (k, base, dark, lite) => ptex('wood' + k, 256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .55; for (let y = 0; y < h; y += 2) { g.strokeStyle = Math.random() < .5 ? dark : lite; g.lineWidth = Math.random() * 1.6 + .4; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 37 + y * .7) * 2.2); g.stroke(); } g.globalAlpha = 1; }, [1, 1]);
// íconos SVG para los marcadores
const ICO = { star: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em"><path d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17l-6 3.3 1.3-6.6L2.4 9.1l6.7-.8z" fill="#ffc531" stroke="#9a6100" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.6 9.4l1.5-3" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em"><path d="M12 2.4C12 2.4 5.2 10.4 5.2 15a6.8 6.8 0 0 0 13.6 0C18.8 10.4 12 2.4 12 2.4z" fill="#38a8ff" stroke="#0b4f8a" stroke-width="1.6"/><path d="M9 14.5a3 3 0 0 0 2.2 3.2" stroke="#e6f6ff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  clover: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:-.18em"><g fill="#3bb54a" stroke="#1d6b28" stroke-width="1.3"><circle cx="8.3" cy="8.3" r="4"/><circle cx="15.7" cy="8.3" r="4"/><circle cx="8.3" cy="15.2" r="4"/><circle cx="15.7" cy="15.2" r="4"/></g><path d="M12 12.5q1 5 4 9" stroke="#1d6b28" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="11.8" r="1.6" fill="#ffe680"/></svg>',
  no: '<svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-.15em"><circle cx="12" cy="12" r="10" fill="#e53935" stroke="#7a0f0f" stroke-width="1.5"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>' };
const tagH = (ic, n, extra = '') => `${ICO[ic]} <b>${n}</b>${extra}`;
// humo suave (nubecitas lilas) para rellenar el farol y para las volutas
const smokeTex = () => ptex('smoke', 256, 256, (g, w, h) => { g.fillStyle = '#c9b8ef'; g.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { const r = 14 + Math.random() * 44, x = Math.random() * w, y = Math.random() * h; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); const c = Math.random() < .55 ? '255,255,255' : Math.random() < .5 ? '170,140,230' : '255,214,240'; gr.addColorStop(0, `rgba(${c},.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } }, [2, 1]);
const puffTex = () => ptex('puff', 128, 128, (g) => { for (let k = 0; k < 9; k++) { const x = 64 + (Math.random() - .5) * 40, y = 64 + (Math.random() - .5) * 40, r = 22 + Math.random() * 20, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });

// ---------- paisajes deslumbrantes (G.FZ_PAIS2, fiesta-paisaje.js) ----------
// Farol de Humo: anochecer de festival, cielo violeta y naranja, faroles encendidos, luciérnagas y brasas del incienso
const paisFarol = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'ocaso', { fuji: [-10, 34, 22], rh: .6, parts: [['luciernagas', { n: 70, box: [40, 6, 26], at: [0, .5, -8] }], ['brasas', { n: 40, box: [6, 6, 4], at: [0, 2, -4] }]], clouds: 8, fogN: 50, fogF: 200 });
  PA.hideFloors(sc); V.ground('musgo', 0x4a5a3a, 300, 80); V.patch('losas', 0xcfc8b8, w + 12, 18, 0, -1, 5); V.belt({ kinds: ['sakura', 'momiji', 'pino'], n: 12, z0: -14, z1: -9, s0: 5, s1: 7, skip: (x) => Math.abs(x) < 7 });
  V.belt({ kinds: ['cedro', 'cedro', 'sakura', 'pino'], n: 22, z0: -40, z1: -22, s0: 7, s1: 11, wide: 1.2, skip: (x) => Math.abs(x) < 8 });
  if (FX2) { V.add(FX2.pagoda(5), -15, 0, -26, 1.3, .4); V.add(FX2.gate({ w: 5 }), 14, 0, -22, 1.1, -.3); }
  V.lampLine(-w / 2 - 3, -1.5, 4.4, -8, 4); V.lampLine(1.5, w / 2 + 3, 4.4, -8, 4); V.lamps([[-7, 1.55, -6], [7, 1.55, -6]], { glowOnly: 1, r: .3, glow: 0xffc070 });
  V.flock({ n: 5, r: 160, h: 30 }); return V; };
// Agua, Mano, ¡Boca!: mañana luminosa, montañas nevadas y Fuji, bambú y sakura, pétalos
const paisCuch = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null;
  const V = PA.dress(st, sc, 'manana', { fuji: [14, 34, 22], rh: .65, parts: [['petalos', { n: 150, box: [40, 12, 30], at: [0, 0, -6] }]], clouds: 9 });
  V.belt({ kinds: ['bambu', 'bambu', 'cedro'], n: 16, z0: -44, z1: -30, s0: 8, s1: 11, wide: 1.2, skip: (x) => Math.abs(x) < 9 });
  V.belt({ kinds: ['sakura', 'sakura', 'pino'], n: 10, z0: -26, z1: -16, s0: 5, s1: 7, skip: (x) => Math.abs(x) < 6 });
  V.lake(30, 10, 0, .03, -36, { edge: .3 }); V.flock({ n: 7, r: 160, h: 38 }); return V; };
// ¡Gran Suerte!: mañana de Año Nuevo, cielo limpio, montañas con nieve, ciruelos (ume) y pinos, grullas
const paisOmikuji = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'dia', { fuji: [-8, 34, 22], rh: .65, tune: { snow: .45, sun: [-30, 28] }, parts: [['petalos', { n: 90, box: [34, 10, 24], at: [0, 0, -4] }]], clouds: 7 });
  PA.hideFloors(sc); V.ground('musgo', 0x6a8a4a, 300, 80); V.patch('losas', 0xd2cbbb, 26, 20, 0, -1, 5); V.belt({ kinds: ['sakura', 'pino', 'sakura'], n: 12, z0: -16, z1: -11, s0: 5, s1: 7, skip: (x) => Math.abs(x) < 8 });
  V.belt({ kinds: ['cedro', 'pino', 'cedro'], n: 20, z0: -44, z1: -26, s0: 7, s1: 11, wide: 1.2, skip: (x) => Math.abs(x) < 9 });
  if (FX2) { V.add(FX2.pagoda(5), 16, 0, -28, 1.3, -.4); }
  V.flock({ n: 9, r: 150, h: 36 }); V.flock({ n: 5, r: 170, h: 48, a: .5 }); return V; };

// ===================== 1) Incienso: llena tu humo justo hasta la línea =====================
MINI.farolhumo = { noDress: true, n: 'Farol de Humo', e: '🪔', d: 'Frente al templo, el humo del incienso trae buena suerte. Mantén apretado para llenar tu farol de humo y suelta para que quede justo en la línea dorada. El aro azul anticipa hasta dónde subirá el humo al soltar. Si te pasas… ¡cof, cof! Son 3 turnos.', how: () => 'Mantén y suelta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length, W = 3.6;
    stoneFloor(sc); const PV = paisFarol(st, sc, n * W); templeBack(sc, -7, { pais: !!PV });
    // gran incensario (jōkōro) de bronce: cuenco torneado, patas de león, columnas y techo hexagonal con hōju
    const jo = new TH.Group(); jo.position.set(0, 0, -4); sc.add(jo); const bronze = new TH.MeshStandardMaterial({ color: 0x5e4a2e, metalness: .75, roughness: .38 }), goldJ = new TH.MeshStandardMaterial({ color: 0xf0c050, metalness: .45, roughness: .3, emissive: 0x8a5a00, emissiveIntensity: .7 }), roofJ = new TH.MeshStandardMaterial({ color: 0x2c2a30, metalness: .55, roughness: .4 });
    jo.add(mesh(lathe([[.0, .7], [.7, .7], [1.05, .8], [1.35, 1.05], [1.45, 1.35], [1.42, 1.6], [1.5, 1.68], [1.52, 1.78], [1.3, 1.8], [0, 1.78]], 36), bronze));
    { const m = mesh(new TH.TorusGeometry(1.5, .06, 8, 40), goldJ, 0, 1.74, 0); m.rotation.x = Math.PI / 2; jo.add(m); } const band = mesh(new TH.TorusGeometry(1.42, .04, 6, 40), goldJ, 0, 1.25, 0); band.rotation.x = Math.PI / 2; jo.add(band);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5, x = Math.cos(a), z = Math.sin(a); jo.add(mesh(new TH.CylinderGeometry(.13, .18, .7, 10), bronze, x * 1, .4, z * 1)); const paw = mesh(new TH.SphereGeometry(.22, 14, 10), bronze, x * 1.08, .1, z * 1.08); paw.scale.set(1, .55, 1.2); jo.add(paw); }
    for (const sx of [-1, 1]) { const ear = mesh(new TH.TorusGeometry(.22, .06, 8, 18), goldJ, sx * 1.55, 1.55, 0); ear.rotation.y = Math.PI / 2; jo.add(ear); }
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; jo.add(mesh(new TH.CylinderGeometry(.06, .06, 1.25, 8), bronze, Math.cos(a) * 1.25, 2.4, Math.sin(a) * 1.25)); }
    jo.add(mesh(lathe([[0, 2.95], [1.6, 2.95], [2.0, 3.12], [1.9, 3.18], [1.4, 3.28], [.9, 3.5], [.45, 3.78], [.22, 3.98], [.16, 4.05], [0, 4.05]], 6), roofJ)); { const m = mesh(new TH.TorusGeometry(1.98, .045, 6, 6), goldJ, 0, 3.13, 0); m.rotation.x = Math.PI / 2; jo.add(m); }
    jo.add(mesh(lathe([[.0, 4.02], [.2, 4.02], [.24, 4.1], [.14, 4.16], [.2, 4.3], [.16, 4.44], [.06, 4.58], [0, 4.66]], 16), goldJ));
    const ash = mesh(new TH.CircleGeometry(1.32, 32), Mt(0xc9c2b4, { roughness: 1 }), 0, 1.79, 0); ash.rotation.x = -Math.PI / 2; jo.add(ash);
    { const FX2 = G.FZ_FX2; if (FX2) { const B = FX2.B(); for (let k = 0; k < 22; k++) { const a = Math.random() * 7, r = Math.random() * .95; B.seg([Math.cos(a) * r, 1.78, Math.sin(a) * r], [Math.cos(a) * r + rnd(-.12, .12), 2.4, Math.sin(a) * r + rnd(-.12, .12)], .02, .02, k % 3 ? 0x8a3a20 : 0x3f6a2a); } jo.add(B.mesh({ m: { roughness: .8 } })); } }
    // Las volutas usan el reloj de la escena. Al salir o pausar no
    // queda un temporizador que siga emitiendo sobre el tablero.
    let humo=0;
    // materiales compartidos de los faroles (se crean una vez por partida)
    const FM = { stone: new TH.MeshStandardMaterial({ map: granTex(), color: 0xd8d2c6, roughness: .92 }), bronze, gold: goldJ,
      lacq: new TH.MeshStandardMaterial({ color: 0xc0281c, roughness: .32, metalness: .1 }), roof: roofJ,
      glass: new TH.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: .2, roughness: .04, metalness: .2, side: 2, depthWrite: false }),
      shine: new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false, blending: TH.AdditiveBlending, side: 2 }),
      fill: new TH.MeshStandardMaterial({ map: smokeTex(), color: 0xffffff, transparent: true, opacity: .93, roughness: 1, emissive: 0x4a3488, emissiveIntensity: .55 }),
      ash: Mt(0xd6d0c4, { roughness: 1 }), stick: Mt(0x8a2e1a, { roughness: .7 }) };
    const G_ = { ped: lathe([[.001, 0], [.66, 0], [.66, .06], [.6, .1], [.5, .13], [.43, .2], [.45, .26], [.56, .3], [.6, .34], [.6, .4], [.001, .4]], 28),
      collar: lathe([[.43, .36], [.53, .38], [.54, .44], [.5, .5], [.44, .5]], 28), collar2: lathe([[.44, 2.6], [.5, 2.6], [.54, 2.66], [.53, 2.72], [.44, 2.72]], 28),
      roof: lathe([[.001, 2.72], [.62, 2.72], [.8, 2.84], [.77, 2.9], [.58, 2.96], [.38, 3.06], [.22, 3.2], [.14, 3.32], [.12, 3.38], [.001, 3.38]], 28),
      hoju: lathe([[.001, 3.36], [.1, 3.38], [.12, 3.44], [.06, 3.47], [.1, 3.53], [.11, 3.6], [.07, 3.68], [.02, 3.76], [.001, 3.8]], 16),
      pot: lathe([[.001, .07], [.18, .07], [.26, .12], [.3, .21], [.29, .3], [.25, .34], [.28, .36], [.28, .39], [.23, .39], [.22, .36], [.001, .36]], 24) };
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.4), g = new TH.Group(); g.position.set(x, 0, z + 1); sc.add(g);
      // farol de piedra y vidrio: pedestal torneado de granito, collar de bronce, postes de laca roja y techo con hōju dorado
      const lg = new TH.Group(); lg.position.x = .9; g.add(lg);
      lg.add(mesh(G_.ped, FM.stone)); lg.add(mesh(G_.collar, FM.bronze)); lg.add(mesh(G_.collar2, FM.bronze)); lg.add(mesh(G_.roof, FM.roof)); lg.add(mesh(G_.hoju, FM.gold));
      const eave = mesh(new TH.TorusGeometry(.79, .022, 6, 36), FM.gold, 0, 2.86, 0); eave.rotation.x = Math.PI / 2; lg.add(eave);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; lg.add(mesh(new TH.BoxGeometry(.06, 2.2, .06), FM.lacq, Math.cos(a) * .5, 1.6, Math.sin(a) * .5)); lg.add(mesh(new TH.SphereGeometry(.05, 10, 8), FM.gold, Math.cos(a) * .5, 2.72, Math.sin(a) * .5)); }
      const glass = mesh(new TH.CylinderGeometry(.42, .42, 2.3, 28, 1, true), FM.glass, 0, 1.53, 0); lg.add(glass);
      const shine = mesh(new TH.PlaneGeometry(.07, 2.05), FM.shine, -.2, 1.55, .37); shine.rotation.y = -.5; lg.add(shine); const sh2 = mesh(new TH.PlaneGeometry(.025, 1.8), FM.shine, -.08, 1.5, .41); sh2.rotation.y = -.2; lg.add(sh2);
      const fill = mesh(new TH.CylinderGeometry(.38, .38, 1, 24), FM.fill, 0, .38, 0); fill.scale.y = .001; lg.add(fill);
      const cap = mesh(new TH.CircleGeometry(.38, 24), FM.fill, 0, .38, 0); cap.rotation.x = -Math.PI / 2; lg.add(cap); // superficie del humo
      const line = new TH.Group(); line.position.set(0, 1.5, 0); lg.add(line); const lr = mesh(new TH.TorusGeometry(.47, .045, 8, 36), FM.gold); lr.rotation.x = Math.PI / 2; line.add(lr);
      for (const sx of [-1, 1]) { const ar = mesh(new TH.ConeGeometry(.08, .2, 4), FM.gold, sx * .66, 0, 0); ar.rotation.z = sx * Math.PI / 2; line.add(ar); }
      // El aro fino anticipa la altura de reposo, sin tapar el objetivo dorado.
      const guide = mesh(new TH.TorusGeometry(.545,.024,5,36), new TH.MeshBasicMaterial({color:0x67eaff}));
      guide.rotation.x = Math.PI/2; guide.visible = false; guide.castShadow = false; lg.add(guide);
      const lglow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd060, transparent: true, opacity: .55, depthWrite: false, blending: TH.AdditiveBlending })); lglow.scale.set(1.9, .5, 1); line.add(lglow);
      const candle = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa040, transparent: true, opacity: .7, depthWrite: false, blending: TH.AdditiveBlending })); candle.scale.setScalar(1.1); candle.position.y = .55; lg.add(candle);
      const rim = mesh(new TH.TorusGeometry(.455, .04, 8, 30), Mt(col(i), { roughness: .4 }), 0, .21, 0); rim.rotation.x = Math.PI / 2; lg.add(rim); // cordón del color del jugador
      // incensario (kōro) de bronce con patas, asas, ceniza y tres varitas de incienso
      const pot = new TH.Group(); pot.position.set(-.2, 0, .5); g.add(pot); pot.add(mesh(G_.pot, FM.bronze)); { const m = mesh(new TH.TorusGeometry(.27, .018, 6, 24), FM.gold, 0, .385, 0); m.rotation.x = Math.PI / 2; pot.add(m); }
      for (let k = 0; k < 3; k++) { const a = k * 2.094; const lgp = mesh(new TH.SphereGeometry(.06, 10, 8), FM.bronze, Math.cos(a) * .17, .04, Math.sin(a) * .17); lgp.scale.y = 1.3; pot.add(lgp); }
      for (const sx of [-1, 1]) { const e = mesh(new TH.TorusGeometry(.07, .02, 6, 12), FM.gold, sx * .3, .3, 0); e.rotation.y = Math.PI / 2; pot.add(e); }
      const ashD = mesh(new TH.CircleGeometry(.22, 20), FM.ash, 0, .37, 0); ashD.rotation.x = -Math.PI / 2; pot.add(ashD);
      [[-.05, .2], [.04, -.15], [0, 0]].forEach(([dx, rz]) => { const s = mesh(new TH.CylinderGeometry(.012, .012, .75, 5), FM.stick, dx + Math.sin(rz) * .37, .74, 0); s.rotation.z = -rz * .5; pot.add(s); });
      const ember = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff6a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); ember.scale.setScalar(.25); ember.position.set(-.2, 1.1, .5); g.add(ember);
      // volutas de humo que suben siempre del incienso
      const wisps = [0, 1, 2].map(k => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: puffTex(), color: 0xf2ecff, transparent: true, opacity: 0, depthWrite: false })); s.userData.o = k / 3; g.add(s); return s; });
      const mon = await C.makeMon(S0.pl[i].c,1.4);
      mon.position.set(-.65,0,1.1); mon.rotation.y=.46; g.add(mon);
      P.push({ g, fill, cap, line, guide, lglow, candle, ember, wisps, mon, lvl: 0, v: 0, hold: false, done: false, pts: 0, tgt: .6, cpu: cpu(S0, i), plan: 0, sm: 0 }); }
    let alive = true; const tw0 = performance.now(); st.fx.push({ obj: new TH.Object3D(), upd: (now,dt) => {
      if (!alive) return false;
      humo += dt;
      if (humo>=.16) {
        humo-=.16;
        st.burst(new TH.Vector3(rnd(-.6,.6),2.4,-4+rnd(-.5,.5)),['#ffffff','#e9e4dc'],2,{ spd:.5,up:1.5,g:-1.2,size:1.2,life:2200 });
      }
      const t = (now - tw0) / 1000; FM.fill.map.offset.set(t * .03, -t * .12);
      P.forEach((p, k) => { p.wisps.forEach(s => { const u = (t * .35 + s.userData.o + k * .17) % 1; s.position.set(-.2 + Math.sin(u * 6 + k) * .08 * (1 + u * 2), 1.15 + u * 1.5, .5); s.scale.setScalar(.25 + u * .7); s.material.opacity = (p.hold ? .75 : .4) * Math.sin(u * Math.PI); });
        p.lglow.material.opacity = .4 + Math.sin(t * 5 + k) * .15; p.candle.material.opacity = .55 + Math.sin(t * 13 + k * 3) * .08 + Math.sin(t * 7.3) * .05; }); return alive; } });
    const cerrarBancos = F.bancos(st,sc,P,W,5,(p,x,y,z)=>p.g.position.set(x,y,z+.4));
    const tg = F.tags(st, P.map(p => p.line), 'sm'); P.forEach(p => p.line.userData.tagY = 1.6);
    // El reto consiste en soltar a tiempo. La primera ronda admite más margen.
    const RATE = .42, H = 2.3, frenada = (st.edicion==='g:farolhumo') ? .71 : .45, BRAKE = RATE / frenada, DRIFT = RATE * frenada / 2; // nivel 1 = tope del farol
    const release = (i) => { const p = P[i]; if (!p.hold) return; p.hold = false; p.v = RATE; p.mon.userData.lean = 0; act(p.mon, 'idle'); K.noise && K.noise(0, .3, .05, 1600); /* «pff»: el humo sale */ };
    const off = holdPads(S0.pl, (i, d) => { const p = P[i]; if (p.done || !st._fzGo) return; if (d && !p.hold && p.lvl === 0) { p.hold = true; p.mon.userData.mood?.('focus',1.15); C.tone(300, 0, .2, 'sine', .04, 500); } else if (!d) release(i); });
    const pulso = G.FZ_COMPAS(S0.pl);
    for (let r = 0; r < 3; r++) {
      const margin = [.055, .045, .035][r], overflow = margin + .01;
      const finalTag = (p, txt = 'Tiempo', pts = 0) => tagH('star', p.pts,
        `<small style="display:block;font-size:.83em;color:${pts ? '#075842' : '#942843'}">${txt} +${pts}</small>`);
      const tgt = [.55, .7, .62][r] + rnd(-.06, .06); P.forEach((p, i) => { Object.assign(p, { lvl: 0, v: 0, hold: false, done: false, tgt, settle: 0 }); p.fill.scale.y = .001; p.fill.position.y = .38; p.cap.visible = p.guide.visible = false; p.mon.userData.lean = 0; p.line.position.y = .38 + tgt * H; p.cough = 0;
        p.candle.material.color.setHex(0xffa040); p.candle.scale.setScalar(.75);
        p.lglow.material.color.setHex(0xffd060); p.lglow.scale.x=1.9;
        tg.set(i, tagH('star', p.pts));
        pulso(i, 'Espera', 'espera', 0);
        p.cue = '';
        // Antes, en difícil, el desvío máximo era menor que el margen
        // del primer farol. Cada vuelta deja sitio a ganar con precisión.
        p.plan = tgt - DRIFT + rnd(-.105,.084)*(.32+G.FZ_K(p.cpu,'b',.68)); });
      tg.place(); st._fzGo = false; await C.banner(`Turno ${r + 1} de 3`, 900); await C.countdown(); st._fzGo = true;
      for (const p of P) if (p.cpu) p.inicio = rnd(.15,.7);
      await F.runLoop(st, (t, dt) => {
        P.forEach((p, i) => { if (p.done) return;
          if (p.cpu && p.lvl === 0 && t >= p.inicio) p.hold = true;
          // Si la CPU suelta entre dos cuadros, el resto del paso ya es frenado.
          let coast = dt;
          if (p.hold) {
            // Un frenado progresivo cerca del aro amplía el instante de
            // soltar. Se conserva la distancia de inercia al levantar el dedo.
            const rate = Math.abs(p.tgt - DRIFT - p.lvl) < .115 ? RATE * .72 : RATE;
            const held = p.cpu ? Math.min(dt, Math.max(0, (p.plan - p.lvl) / rate)) : dt;
            p.lvl += rate * held; coast -= held; p.sm += held; if (p.sm > .09) { p.sm = 0; if (!p.cpu || i === 0) { C.ac && C.ac() && K.noise(0, .12, .03, 900 + p.lvl * 2600); } st.burst(p.g.position.clone().add(new TH.Vector3(-.2, 1.15, .5)), ['#ffffff', '#ddd6cc'], 1, { spd: .3, up: 1, g: -1.5, size: .45, life: 900 }); } p.mon.userData.lean = .15;
            if (p.cpu && p.lvl >= p.plan - 1e-9) release(i);
          }
          if (p.v > 0) {
            const step = Math.min(coast,p.v/BRAKE);
            const end = Math.max(0,p.v-BRAKE*step);
            p.lvl += (p.v+end)*.5*step;
            p.v = end < 1e-9 ? 0 : end;
            if (!p.v) p.settle = 1;
          }
          if (p.lvl >= 1) { p.lvl = 1; p.hold = false; p.v = 0; p.settle = 1; p.mon.userData.lean = 0; }
          const forecast = p.lvl + (p.hold ? DRIFT : p.v*p.v/(2*BRAKE));
          p.guide.visible = p.hold || p.v > 0;
          p.guide.position.y = .38 + Math.min(1,forecast)*H;
          const diff = forecast-p.tgt;
          const perfect = Math.abs(diff) < margin;
          p.guide.material.color.setHex(diff > overflow ? 0xff6c61 : perfect ? 0x62ffad : 0x67eaff);
          p.guide.scale.setScalar(perfect ? 1.18 : 1);
          p.lglow.material.color.setHex(perfect?0x4affcc:diff>overflow?0xff7050:0xffd060);
          p.lglow.scale.x=perfect?2.75:1.9;
          p.candle.material.color.setHex(perfect?0x69ffcc:0xffa040);
          p.candle.scale.setScalar(.75+.78*Math.min(1,p.lvl/p.tgt));
          const cue = p.hold && !p.cpu ? (diff > overflow ? 'Te pasaste' : perfect ? '¡Suelta!' : diff > 0 ? '¡Ya!' : diff > -.1 ? 'Casi' : '') : '';
          pulso(i, p.v > 0 ? 'Frenando' : p.hold && (perfect || diff > 0) ? '¡Suelta!' : 'Mantén',
            diff > overflow ? 'aviso' : perfect ? 'acierto' : 'espera', forecast / p.tgt);
          if (cue === '¡Suelta!' && p.cue !== cue) C.tone(660, 0, .09, 'sine', .045);
          if (p.cue !== cue) { p.cue = cue; tg.set(i,tagH('star',p.pts,cue ? ' · '+cue : '')); }
          tg.guia?.(i,forecast,p.tgt-margin,p.tgt+margin,diff>margin);
          p.fill.scale.y = Math.max(.001, p.lvl * H); p.fill.position.y = .38 + p.lvl * H / 2; p.cap.position.y = .381 + p.lvl * H; p.cap.visible = p.lvl > .005; p.ember.scale.setScalar(p.hold ? .38 + Math.sin(t * 30) * .05 : .25);
          if (p.settle) { p.done = true; const d = p.lvl - p.tgt; let pts, txt;
            if (d > overflow) { pts = 0; txt = '¡Cof, cof!'; p.cough = 1; act(p.mon, 'fall', 1.5); [0, .22].forEach(t => { K.noise && K.noise(t, .14, .12, 700); C.tone(190, t, .12, 'sawtooth', .03, 120); }); /* tos */ st.burst(p.g.position.clone().add(new TH.Vector3(.9, 2.6, 0)), ['#fff', '#ccc'], 22, { spd: 2.5, g: -.5, size: .7, life: 1200 }); }
            else { const ad = Math.abs(d); pts = ad < margin ? 3 : ad < .1 ? 2 : ad < .2 ? 1 : 0; txt = [d < 0 ? 'Faltó' : 'De más', d < 0 ? 'Faltó' : 'De más', d < 0 ? 'Casi' : 'Sobró', 'Perfecto'][pts]; if (pts) { C.sfx.coin(pts); act(p.mon, pts === 3 ? 'cheer' : 'jump', 1.6); } if (pts === 3) st.burst(p.line.getWorldPosition(new TH.Vector3()), ['#ffd23a', '#fff'], 24, { spd: 3 }); }
            p.mon.userData.mood?.(pts===3?'smile':pts?'wow':'hurt',1);
            p.pts += pts;
            st.grada?.dar(i,pts===3?'triunfo':pts?'alegria':'pena');
            // Llamas donde se detuvo el humo tras el frenado perfecto.
            if (pts===3) G.FZ_HUELLA?.(st,i,p.cap,'M-10 8Q-15-5-4-8L-2 0Q4-4 1-14Q17-3 9 8Q0 14-10 8Z','#f68435',5,1.4,.02);
            pulso(i, '+' + pts, pts ? 'acierto' : 'aviso', pts / 3);
            tg.set(i, finalTag(p, txt, pts)); } });
        tg.place(); return P.every(p => p.done) || t >= 9; });
      P.forEach((p,i) => { if (!p.done) { p.done = true; p.guide.visible = false; p.mon.userData.lean = 0; pulso(i, 'Tiempo', 'aviso', 0); tg.set(i, finalTag(p)); } }); await sleep(1300); }
    off(); cerrarBancos(); alive = false; st._fzGo = false;
    // Un desborde en el último farol no puede decidir un empate.
    const order = F.rankBy(n, i => P[i].pts);
    P.forEach((p,i) => tg.set(i, tagH('star', p.pts, ' pts')));
    tg.place();
    const oro = F.primeros(order), festejo = order.sc[0] > 0;
    if (festejo) C.sfx.fan();
    // La llama del farol ganador crece al apagar la guía de llenado.
    P.forEach(p=>{p.luzFinal=p.candle.scale.x;});
    const recoger = k => P.forEach((p,i) => {
      p.line.scale.setScalar(1 - k);
      p.line.visible = k < 1;
      if (festejo && oro.includes(i)) p.candle.scale.setScalar(p.luzFinal + (1.95-p.luzFinal)*k);
    });
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', espacio: .42, recoger, festejo });
    tg.rm(); return order; } };

// fondo vivo y saturado para la fuente: salón rojo, pagoda, cerezos, arces, hortensias, torii y el Fuji
const temizuBack = (sc, pais) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS, pick = (a) => a[ri(a.length)];
  const C = X(), tx = C.canvasTex(256, 256, (g) => { g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.fillStyle = pick(['#d9c9a6', '#f4ead3', '#cdbb95', '#efe2c4']); g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
    g.strokeStyle = '#c9b58c'; g.lineWidth = 3; for (let y = 0; y < 256; y += 32) { g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + 16 + Math.sin(x / 20) * 5); g.stroke(); } }); // grava rastrillada
  tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(14, 14); const f = mesh(new TH.PlaneGeometry(90, 90), new TH.MeshStandardMaterial({ map: tx, roughness: .95 })); f.rotation.x = -Math.PI / 2; sc.add(f);
  const moss = mesh(new TH.PlaneGeometry(90, 30), Mt(pais ? 0x5f8a3e : 0x5cc23c, { roughness: 1 })); moss.rotation.x = -Math.PI / 2; moss.position.set(0, .01, -26); sc.add(moss);
  const path = mesh(new TH.PlaneGeometry(4, 20), Mt(0xbfb2a0, { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .02, -18); sc.add(path);
  if (FX2 && FX2.hall) { const h = FX2.hall({ w: 7, d: 4.4, h: 2, ph: .9, post: 0xe0261e, roof: 0x2c3e66, bracket: 0x1fa37a, shachi: true }); h.position.set(0, 0, -21); h.scale.setScalar(1.25); sc.add(h);
    const pg = FX2.pagoda(5, { body: 0xe0261e, roof: 0x2c3e66 }); pg.position.set(-15, 0, -24); sc.add(pg);
    if (!pais) { const fj = FX2.fuji(48, 26); fj.position.set(14, -1, -105); sc.add(fj); }
    for (const [x, z] of [[-9, -12], [10, -13], [-20, -16], [21, -17], [-5, -27], [6, -28]]) { const t = Math.abs(x) > 15 || z < -20 ? FX2.maple() : FX2.sakura(); t.position.set(x, 0, z); t.scale.setScalar(rnd(1.3, 1.7)); sc.add(t); }
    for (let k = 0; k < 14; k++) { const s = k % 2 ? -1 : 1, b = FX2.bush(pick([0x2f9a3a, 0x3aa84a]), pick([0x6a5cff, 0x4f8bff, 0xc45cff, 0xff6fb5])); b.position.set(s * rnd(7, 17), 0, rnd(-15, -9)); b.scale.setScalar(rnd(1, 1.5)); sc.add(b); }
    for (const x of [-4.5, 4.5]) { const c = FX2.chochin(.55); c.position.set(x, 3.4, -15); sc.add(c); }
  } else { const h = PT.hall(10, 4); h.position.set(0, 0, -20); sc.add(h); }
  const tor = PT.torii(2.2, 0xff3b2e); tor.position.set(0, 0, -15.5); sc.add(tor);
  for (const x of [-7.5, 7.5]) { const l = PT.lanternStone(1.4); l.position.set(x, 0, -10); sc.add(l); }
  if (!pais) for (let k = 0; k < 7; k++) { const m = mesh(new TH.ConeGeometry(rnd(9, 13), rnd(7, 11), 9), Mt([0x2fb35a, 0x46c46a, 0x1f9a4a][k % 3], { flatShading: true })); m.position.set(-36 + k * 12, 2.5, -45 - rnd(0, 8)); sc.add(m); }
  sc.add(new TH.HemisphereLight(0xbfe8ff, 0x9ad07a, .35)); };
// ===================== 2) Temizu: cucharón, mano izquierda, mano derecha, boca =====================
const STEPS5 = [['', 'Agua'], ['', 'Izquierda'], ['', 'Derecha'], ['', 'Boca']];
// tablillas ema de madera con dibujo pintado a mano (gota, mano izquierda, mano derecha, labios) y sello rojo
const STEPC = [0x1e88e5, 0xef6c00, 0x8e24aa, 0xe53935], STEPK = ['水', '左', '右', '口'];
const hex6 = (c) => '#' + c.toString(16).padStart(6, '0');
const emaDraw = { 0: (g, cx, cy, s) => { const dp = () => { g.beginPath(); g.moveTo(cx, cy - s); g.bezierCurveTo(cx + s * .12, cy - s * .6, cx + s * .64, cy - s * .1, cx + s * .64, cy + s * .3); g.arc(cx, cy + s * .3, s * .64, 0, Math.PI); g.bezierCurveTo(cx - s * .64, cy - s * .1, cx - s * .12, cy - s * .6, cx, cy - s); g.closePath(); };
    g.strokeStyle = 'rgba(30,110,190,.5)'; g.lineWidth = 6; [[1.35, .2], [1.0, .14]].forEach(([r, e], k) => { g.beginPath(); g.ellipse(cx, cy + s * 1.02, s * r, s * e * 1.4, 0, 0, 7); g.globalAlpha = k ? .9 : .5; g.stroke(); }); g.globalAlpha = 1;
    const gr = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s); gr.addColorStop(0, '#8fdcff'); gr.addColorStop(.5, '#2a9df0'); gr.addColorStop(1, '#0b5bb0'); dp(); g.fillStyle = gr; g.fill(); g.lineWidth = 9; g.strokeStyle = '#0a3f7a'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx - s * .3, cy + s * .2, s * .1, s * .26, -.3, 0, 7); g.fill(); g.beginPath(); g.arc(cx - s * .16, cy - s * .2, s * .06, 0, 7); g.fill(); },
  hand: (g, cx, cy, s, mir, cuff) => { g.save(); g.translate(cx, cy); if (mir) g.scale(-1, 1); const sk = g.createLinearGradient(0, -s, 0, s); sk.addColorStop(0, '#ffd9bd'); sk.addColorStop(1, '#f2a47a'); g.lineJoin = 'round';
    const part = (f) => { g.beginPath(); f(); g.fillStyle = sk; g.fill(); g.lineWidth = 8; g.strokeStyle = '#8a4a2a'; g.stroke(); }; const rr = (x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.save(); g.translate(-s * .42, s * .22); g.rotate(-.75); part(() => rr(-s * .12, -s * .62, s * .24, s * .7, s * .12)); g.fillStyle = '#ffe9dc'; g.beginPath(); g.ellipse(0, -s * .5, s * .07, s * .08, 0, 0, 7); g.fill(); g.restore(); // pulgar (dorso: uña visible)
    [[-.3, .56], [-.1, .7], [.1, .66], [.3, .52]].forEach(([x, L]) => { part(() => rr(s * (x - .095), -s * (.02 + L), s * .19, s * (L + .2), s * .095)); g.fillStyle = '#ffeee4'; g.beginPath(); g.ellipse(s * x, -s * (L - .06), s * .055, s * .07, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(160,80,50,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * (x - .05), -s * L * .45); g.lineTo(s * (x + .05), -s * L * .45); g.stroke(); });
    part(() => rr(-s * .42, -s * .1, s * .84, s * .78, s * .26)); g.fillStyle = cuff; g.beginPath(); rr(-s * .48, s * .56, s * .96, s * .34, s * .08); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-s * .44, s * .6, s * .88, s * .06); g.restore();
    // flecha hacia su lado
    g.save(); g.translate(cx + (mir ? -1 : 1) * s * 1.02, cy + s * .05); if (mir) g.scale(-1, 1); g.fillStyle = cuff; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(s * .3, 0); g.lineTo(-s * .05, -s * .28); g.lineTo(-s * .05, -s * .12); g.lineTo(-s * .3, -s * .12); g.lineTo(-s * .3, s * .12); g.lineTo(-s * .05, s * .12); g.lineTo(-s * .05, s * .28); g.closePath(); g.stroke(); g.fill(); g.restore(); },
  3: (g, cx, cy, s) => { const up = () => { g.beginPath(); g.moveTo(cx - s, cy); g.bezierCurveTo(cx - s * .62, cy - s * .62, cx - s * .2, cy - s * .62, cx, cy - s * .34); g.bezierCurveTo(cx + s * .2, cy - s * .62, cx + s * .62, cy - s * .62, cx + s, cy); g.quadraticCurveTo(cx, cy + s * .1, cx - s, cy); g.closePath(); };
    const lo = () => { g.beginPath(); g.moveTo(cx - s, cy); g.quadraticCurveTo(cx, cy + s * .14, cx + s, cy); g.bezierCurveTo(cx + s * .6, cy + s * .78, cx - s * .6, cy + s * .78, cx - s, cy); g.closePath(); };
    const gr = g.createLinearGradient(0, cy - s * .6, 0, cy + s * .7); gr.addColorStop(0, '#ff6f86'); gr.addColorStop(.5, '#e2243f'); gr.addColorStop(1, '#a3102a'); g.lineJoin = 'round';
    [lo, up].forEach(f => { f(); g.fillStyle = gr; g.fill(); g.lineWidth = 9; g.strokeStyle = '#6a0818'; g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(cx - s * .25, cy + s * .36, s * .2, s * .07, -.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + s * .38, cy - s * .3, s * .1, s * .04, .4, 0, 7); g.fill();
    g.fillStyle = '#3aa8ff'; g.strokeStyle = '#0a4f8a'; g.lineWidth = 4; [[1.05, -.55, .18], [1.25, -.2, .12]].forEach(([x, y, r]) => { g.beginPath(); g.moveTo(cx + s * x, cy + s * (y - r * 1.6)); g.quadraticCurveTo(cx + s * (x + r), cy + s * y, cx + s * x, cy + s * (y + r)); g.quadraticCurveTo(cx + s * (x - r), cy + s * y, cx + s * x, cy + s * (y - r * 1.6)); g.fill(); g.stroke(); }); } };
const emaTex = (k) => ptex('ema' + k, 512, 480, (g, w, h) => { const rc = hex6(STEPC[k]);
  const pent = (ins) => { g.beginPath(); g.moveTo(w / 2, ins * 1.25); g.lineTo(w - ins, 132 + ins * .45); g.lineTo(w - ins, h - ins); g.lineTo(ins, h - ins); g.lineTo(ins, 132 + ins * .45); g.closePath(); };
  const wg = g.createLinearGradient(0, 0, w, h); wg.addColorStop(0, '#d9a66a'); wg.addColorStop(1, '#b07a42'); g.fillStyle = wg; g.fillRect(0, 0, w, h); g.globalAlpha = .4; for (let y = 0; y < h; y += 3) { g.strokeStyle = Math.random() < .5 ? '#8a5a2a' : '#e8c08a'; g.lineWidth = Math.random() * 1.5 + .5; g.beginPath(); for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x / 60 + y * .3) * 3); g.stroke(); } g.globalAlpha = 1;
  pent(5); g.lineWidth = 10; g.strokeStyle = '#6a3e1a'; g.stroke(); pent(20); g.lineWidth = 3; g.strokeStyle = 'rgba(255,230,180,.6)'; g.stroke();
  pent(36); g.fillStyle = '#fcf5e4'; g.fill(); g.save(); g.clip(); speck(g, w, h, 500, ['rgba(200,180,140,.35)', 'rgba(255,255,255,.8)'], 1, 4); g.restore(); pent(36); g.lineWidth = 7; g.strokeStyle = rc; g.stroke();
  g.fillStyle = '#4a2a12'; g.beginPath(); g.arc(w / 2, 78, 11, 0, 7); g.fill(); g.strokeStyle = '#d42a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2 - 4, 70); g.quadraticCurveTo(w / 2 - 40, 30, w / 2 - 70, 64); g.stroke(); // cordón rojo
  if (k === 0) emaDraw[0](g, 256, 214, 108); else if (k === 3) emaDraw[3](g, 240, 226, 132); else emaDraw.hand(g, 246, 214, 128, k === 1, rc);
  g.save(); g.translate(426, 176); g.rotate(.06); g.fillStyle = '#c8261c'; g.beginPath(); g.moveTo(-30, -30); g.arcTo(30, -30, 30, 30, 8); g.arcTo(30, 30, -30, 30, 8); g.arcTo(-30, 30, -30, -30, 8); g.arcTo(-30, -30, 30, -30, 8); g.fill(); g.fillStyle = '#fff4e4'; g.font = '900 42px "WenQuanYi Zen Hei", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(STEPK[k], 0, 2); g.restore(); // sello (hanko)
  const lab = STEPS5[k][1]; g.font = `900 ${lab.length > 6 ? 74 : 88}px "Baloo 2", system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#fff'; g.strokeText(lab, w / 2, 400); g.fillStyle = rc; g.fillText(lab, w / 2, 400); });
const EMA_PTS = [[-.33, -.3], [.33, -.3], [.33, .14], [0, .32], [-.33, .14]];
const stepIcon = (st, k) => { const C = X(), TH = T(), g = new TH.Group(), rc = STEPC[k], R = stepIcon.R || (stepIcon.R = {});
  if (!R.geo) { R.geo = prism(EMA_PTS, .05); R.back = prism(EMA_PTS.map(([x, y]) => [x * 1.13, y * 1.11 + .005]), .03); R.roof = new TH.BoxGeometry(.5, .035, .12); R.cord = new TH.CylinderGeometry(.008, .008, .3, 5); R.tas = new TH.ConeGeometry(.03, .09, 8); }
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: rc, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); glow.scale.setScalar(1.3); glow.position.z = -.1; g.add(glow);
  const o = new TH.Group(); g.add(o);
  const face = new TH.Mesh(R.geo, new TH.MeshStandardMaterial({ map: emaTex(k), roughness: .62 })); o.add(face);
  const ring = new TH.Mesh(R.back, new TH.MeshStandardMaterial({ color: rc, emissive: rc, emissiveIntensity: .2, metalness: .35, roughness: .35 })); ring.position.z = -.035; o.add(ring);
  const wood = stepIcon.wood || (stepIcon.wood = Mt(0x5a3418, { roughness: .6 })), red = stepIcon.red || (stepIcon.red = Mt(0xd42a1e, { roughness: .5 }));
  for (const sx of [-1, 1]) { const rf = new TH.Mesh(R.roof, wood); rf.position.set(sx * .19, .25, .0); rf.rotation.z = sx * -.5; o.add(rf); }
  const knot = new TH.Mesh(R.tas, red); knot.position.set(0, .36, -.01); o.add(knot);
  g.userData = { glow, ring, o, face }; return g; };
// hishaku de bambú: vaso con nudo y canto claro, mango largo; o.handle = dirección del mango
const hishaku = (mats, o = {}) => { const TH = T(), g = new TH.Group(); g.add(mesh(mats.cupG, mats.bam));
  const bot = mesh(mats.botG, mats.bamD, 0, -.065, 0); bot.rotation.x = Math.PI / 2; g.add(bot); const lip = mesh(mats.lipG, mats.cut, 0, .065, 0); lip.rotation.x = Math.PI / 2; g.add(lip);
  const node = mesh(mats.nodeG, mats.bamD, 0, -.02, 0); node.rotation.x = Math.PI / 2; g.add(node); const w = mesh(mats.watG2, mats.wat, 0, .045, 0); w.rotation.x = -Math.PI / 2; g.add(w);
  const a = o.a == null ? Math.PI / 2 : o.a, hd = mesh(mats.hanG, mats.han, .085 + Math.sin(a) * .425, .02 + Math.cos(a) * .425, 0); hd.rotation.z = -a; g.add(hd); return g; };
// chōzubachi de granito tallado con musgo, cama de cantos rodados, shimenawa con shide, dragón de bronce y cucharones de bambú
const temizuFont = (g, OX, i, FM) => { const TH = T(), nz = (x, y, z) => Math.sin(x * 9.1 + z * 3.7) * Math.cos(z * 7.3 - x * 2.1) + Math.sin(y * 11 + x * 5) * .5;
  const fb = new TH.Group(); fb.position.set(OX, 0, -.3); fb.scale.set(1.85, 1, .72); g.add(fb);
  fb.add(mesh(FM.basinG, FM.stone, 0, .37, 0));
  const rim = mesh(FM.rimG, FM.stone, 0, .72, 0); rim.rotation.x = Math.PI / 2; fb.add(rim);
  const wat = mesh(FM.watG, FM.water, 0, .745, 0); wat.rotation.x = -Math.PI / 2; fb.add(wat);
  const band = mesh(new TH.TorusGeometry(1.08, .035, 6, 40), Mt(col(i), { roughness: .4 }), 0, .1, 0); band.rotation.x = Math.PI / 2; fb.add(band); // franja del color del jugador
  const rope = mesh(FM.ropeG, FM.rope, 0, .5, 0); rope.rotation.x = Math.PI / 2; fb.add(rope); // shimenawa
  for (const a of [-.55, 0, .55]) { const s = mesh(FM.shideG, FM.shide, OX + Math.sin(a) * 1.85 * 1.12, .37, -.3 + Math.cos(a) * .72 * 1.12 + .02); s.rotation.y = a * .5; g.add(s); }
  g.add(FM.pebbles(OX)); // cama de cantos rodados (una sola malla)
  // rocas atrás
  const rock = FM.rock; [[0, .85, -.78, .32], [-.3, .78, -.72, .24], [.3, .8, -.75, .26], [.05, 1.12, -.82, .2], [-.5, .72, -.6, .16], [.55, .72, -.62, .17]].forEach(([x, y, z, r]) => { const m = mesh(new TH.IcosahedronGeometry(r, 1), rock, OX + x, y, z); m.scale.set(1.2, .8, 1); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); g.add(m); });
  // dragón (ryū) de bronce enroscado en la roca
  const br = new TH.MeshStandardMaterial({ color: 0x7a9a5a, metalness: .55, roughness: .35, emissive: 0x1a2a10, emissiveIntensity: .8 }), gold = Mt(0xffd54a, { metalness: .6, roughness: .3, emissive: 0x6a4a00 });
  const dg = new TH.Group(); dg.position.set(OX, 0, -.82); g.add(dg); const N = 26; let last; dg.scale.setScalar(1.35);
  for (let k = 0; k < N; k++) { const u = k / (N - 1), x = Math.sin(u * Math.PI * 2.2) * .2, y = .62 + u * 1.12, z = Math.cos(u * Math.PI * 2.2) * .1 + u * .08, r = .09 * (1 - u * .3);
    dg.add(mesh(new TH.SphereGeometry(r, 12, 10), br, x, y, z)); if (k % 2 === 0 && k > 1 && k < N - 2) { const sp = mesh(new TH.ConeGeometry(.03, .1, 6), gold, x, y + r * .8, z - r * .5); sp.rotation.x = -.5; dg.add(sp); } last = [x, y, z]; }
  const hd = new TH.Group(); hd.position.set(last[0], last[1] + .05, last[2] + .05); hd.rotation.x = .55; dg.add(hd); // cabeza mirando a la pila
  const sk = mesh(new TH.SphereGeometry(.12, 16, 12), br, 0, 0, 0); sk.scale.set(1, .85, 1.2); hd.add(sk); hd.add(mesh(new TH.BoxGeometry(.13, .07, .17), br, 0, -.01, .15));
  const jaw = mesh(new TH.BoxGeometry(.12, .04, .15), br, 0, -.08, .13); jaw.rotation.x = .35; hd.add(jaw); hd.add(mesh(new TH.SphereGeometry(.03, 8, 6), Mt(0xc0392b), 0, -.05, .2));
  for (const sx of [-1, 1]) { const hn = mesh(new TH.ConeGeometry(.025, .2, 6), gold, sx * .06, .1, -.08); hn.rotation.set(-.9, 0, sx * -.3); hd.add(hn); hd.add(mesh(new TH.SphereGeometry(.025, 8, 6), new TH.MeshBasicMaterial({ color: 0xffd23a }), sx * .07, .04, .07));
    const wh = mesh(new TH.CylinderGeometry(.007, .004, .28, 4), gold, sx * .1, -.03, .22); wh.rotation.set(1.2, 0, sx * .9); hd.add(wh); const mn = mesh(new TH.ConeGeometry(.04, .14, 6), br, sx * .1, .02, -.1); mn.rotation.set(-1.2, 0, sx * .8); hd.add(mn); }
  // chorro de agua de la boca a la pila y ondas donde cae
  const y0 = (last[1] - .05) * 1.35, z0 = -.82 + (last[2] + .22) * 1.35, y1 = .76, z1 = -.45, L = Math.hypot(y0 - y1, z0 - z1); const jet = mesh(new TH.CylinderGeometry(.022, .03, L, 8), FM.jet, OX + last[0] * 1.35, (y0 + y1) / 2, (z0 + z1) / 2); jet.rotation.x = Math.atan2(z0 - z1, y0 - y1) * -1; g.add(jet);
  const rip = [0, 1, 2].map(k => { const r = mesh(new TH.RingGeometry(.06, .09, 24), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false }), OX + last[0] * 1.35, .755, z1); r.rotation.x = -Math.PI / 2; r.userData.o = k / 3; g.add(r); return r; });
  // repisa de bambú sobre el borde con dos hishaku boca abajo... y uno apoyado
  for (const dz of [-.05, .09]) { const b = mesh(FM.rackG, FM.bam, OX - 1.0, .86, .12 + dz); b.rotation.z = Math.PI / 2; b.rotation.y = .15; g.add(b); }
  [[-1.25, .18, .25], [-.78, .12, .4]].forEach(([x, z, ry]) => { const l = hishaku(FM, { a: Math.PI / 2 - .12 }); l.position.set(OX + x, .97, z); l.rotation.y = ry + Math.PI / 2; l.scale.setScalar(1.05); g.add(l); });
  return (t) => { rip.forEach(r => { const u = (t * .9 + r.userData.o) % 1; r.scale.setScalar(1 + u * 3.5); r.material.opacity = .6 * (1 - u); }); jet.scale.x = jet.scale.z = 1 + Math.sin(t * 20) * .12; }; };
// materiales y geometrías compartidas de las fuentes (una vez por partida)
const temizuKit = () => { const TH = T(), FX2 = G.FZ_FX2, nz = (x, y, z) => Math.sin(x * 9.1 + z * 3.7) * Math.cos(z * 7.3 - x * 2.1) + Math.sin(y * 11 + x * 5) * .5;
  const basinG = new TH.CylinderGeometry(1, 1.08, .74, 40, 4), pp = basinG.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k), r = Math.hypot(x, z); if (r > .5) { const f = 1 + nz(x, y, z) * .03; pp.setX(k, x * f); pp.setZ(k, z * f); } pp.setY(k, y + nz(z, x, y) * .015); } basinG.computeVertexNormals();
  const bamT = ptex('bam', 128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9aa846'); gr.addColorStop(.5, '#d7d27a'); gr.addColorStop(1, '#8a9a3e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = .35; for (let x = 0; x < w; x += 3) { g.fillStyle = Math.random() < .5 ? '#6a7a2a' : '#f0e8a0'; g.fillRect(x, 0, 1, h); } g.globalAlpha = 1; g.fillStyle = '#6f6a2a'; g.fillRect(0, h * .62, w, 6); g.fillStyle = '#efe7a8'; g.fillRect(0, h * .62 + 6, w, 3); }, [3, 1]);
  const ropeT = ptex('rope', 256, 32, (g, w, h) => { g.fillStyle = '#d8c078'; g.fillRect(0, 0, w, h); for (let x = -h; x < w + h; x += 12) { g.strokeStyle = '#a88a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.strokeStyle = '#f2e2a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, 0); g.lineTo(x + 5 + h, h); g.stroke(); } }, [10, 1]);
  const shideT = ptex('shide', 64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(8, 0); g.lineTo(40, 0); g.lineTo(40, 30); g.lineTo(56, 30); g.lineTo(56, 64); g.lineTo(40, 64); g.lineTo(40, 98); g.lineTo(56, 98); g.lineTo(56, 128); g.lineTo(24, 128); g.lineTo(24, 98); g.lineTo(8, 98); g.lineTo(8, 64); g.lineTo(24, 64); g.lineTo(24, 30); g.lineTo(8, 30); g.closePath(); g.fill(); g.strokeStyle = '#ccc6b8'; g.lineWidth = 2; g.stroke(); });
  const watT = ptex('ripw', 256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 180); gr.addColorStop(0, '#5cc8ff'); gr.addColorStop(1, '#1a78c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 26; k++) { g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 40; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g.moveTo(x + dx + r, y + dy); g.ellipse(x + dx, y + dy, r, r * .55, 0, 0, Math.PI * 2); } g.stroke(); } }, [2, 2]);
  const FM = { basinG, rimG: new TH.TorusGeometry(.95, .1, 10, 44), watG: new TH.CircleGeometry(.9, 40), ropeG: new TH.TorusGeometry(1.1, .05, 8, 48), shideG: new TH.PlaneGeometry(.12, .26), rackG: new TH.CylinderGeometry(.022, .022, 1.15, 8),
    cupG: new TH.CylinderGeometry(.09, .085, .13, 20, 1, true), botG: new TH.CircleGeometry(.085, 20), lipG: new TH.TorusGeometry(.09, .008, 6, 20), nodeG: new TH.TorusGeometry(.089, .006, 6, 20), watG2: null, hanG: new TH.CylinderGeometry(.014, .016, .85, 6),
    stone: new TH.MeshStandardMaterial({ map: granTex(), color: 0xe4e0d8, roughness: .88 }), rock: new TH.MeshStandardMaterial({ map: granTex(), color: 0x8a8880, roughness: 1, flatShading: true }),
    water: new TH.MeshStandardMaterial({ map: watT, color: 0xffffff, emissive: 0x0a3a66, emissiveIntensity: .35, roughness: .05, metalness: .3, transparent: true, opacity: .94 }),
    jet: new TH.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .75, roughness: .05, emissive: 0x2a6a9a, emissiveIntensity: .3 }),
    rope: new TH.MeshStandardMaterial({ map: ropeT, roughness: .9 }), shide: new TH.MeshStandardMaterial({ map: shideT, alphaTest: .5, side: 2, roughness: .8 }),
    bam: new TH.MeshStandardMaterial({ map: bamT, roughness: .45, side: 2 }), bamD: Mt(0x8a8a3a, { roughness: .6, side: 2 }), cut: Mt(0xf2e6b0, { roughness: .6 }), han: new TH.MeshStandardMaterial({ map: bamT, color: 0xf0e2a0, roughness: .5 }),
    wat: new TH.MeshStandardMaterial({ color: 0x6ac8ff, emissive: 0x0a4a7a, emissiveIntensity: .4, roughness: .05 }) };
  FM.watG2 = new TH.CircleGeometry(.082, 18);
  FM.pebbles = (OX) => { if (!FX2) return new TH.Group(); const B = FX2.B(); for (let k = 0; k < 46; k++) { const a = k / 46 * Math.PI * 2 + rnd(-.05, .05), r = rnd(1.08, 1.32); B.add('ico1', OX + Math.sin(a) * 1.85 * r, .03, -.3 + Math.cos(a) * .72 * r * 1.15, rnd(.14, .26), rnd(.07, .12), rnd(.12, .2), [0xd8d4ca, 0x9a968c, 0xb8b2a6, 0x6e6a62, 0xe8e2d4][k % 5], rnd(0, 3)); }
    for (let k = 0; k < 18; k++) { const a = rnd(0, 7), r = rnd(.2, 1); B.add('ico1', OX + Math.sin(a) * 1.85 * 1.2 * r, .01, -.3 + Math.cos(a) * .72 * 1.4 * r, .09, .04, .08, 0xcfc9bb); }
    return B.mesh({ noise: .08, m: { roughness: .7, flatShading: false } }); };
  return FM; };
MINI.cucharon = { noDress: true, n: 'Agua, Mano, ¡Boca!', e: '🎐', d: 'En la fuente del templo te purificas en orden: agua, mano izquierda, mano derecha y boca. El cucharón pasea sobre los letreros: toca cuando esté sobre el que brilla. ¡Ojo! Los letreros cambian de lugar y el cucharón cambia de velocidad y de dirección. Si te equivocas, ¡splash! Gana quien complete más purificaciones en 30 segundos.', how: () => 'Toca cuando el cucharón esté sobre lo que brilla',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2aa8ff', '#9be4ff', '#fff3c4'); st.setScene(sc); const n = S0.pl.length, D = 30;
    const PV = paisCuch(st, sc); temizuBack(sc, !!PV);
    const two = F.grid2(st, n), W = 4.8, SP = [-.95, -.05, .85, 1.75], R0 = 2.1, PY = 1.5, XL = -1.2, XR = 2.1, OX = .4; // 4 lugares de letrero
    // en vertical: dos filas y la de atrás va sobre una terraza de piedra para que nadie tape a nadie
    const at = (i) => two ? [((i % 2) - .5) * W, i < 2 ? 2.4 : 0, i < 2 ? -2.6 : 1.6] : [(i - (n - 1) / 2) * W, 0, 0];
    if (two) { const ter = mesh(new TH.BoxGeometry(W * 2 + 3, 2.4, 3.6), Mt(0x9a9488, { roughness: 1 }), 0, 1.2, -2.9); sc.add(ter); const top = mesh(new TH.BoxGeometry(W * 2 + 3.1, .1, 3.7), Mt(0x6fbf4a), 0, 2.42, -2.9); sc.add(top);
      for (let k = 0; k < 6; k++) sc.add(mesh(new TH.BoxGeometry(W * 2 + 3.05, .05, .03), Mt(0x837d72), 0, .2 + k * .4, -1.09)); }
    const P = [], FM = temizuKit();
    for (let i = 0; i < n; i++) { const [x, y, z] = at(i), g = new TH.Group(); g.position.set(x, y, z); sc.add(g);
      const fx = temizuFont(g, OX, i, FM);
      const st4 = STEPS5.map((s, k) => { const sp = stepIcon(st, k); sp.position.set(SP[k], PY, -.1); g.add(sp); return sp; });
      // el cucharón que pasea: hishaku de bambú con listón y gema del color del jugador apuntando al letrero
      const lad = new TH.Group(); lad.position.set(SP[0], R0, -.25); lad.scale.setScalar(1.4); g.add(lad); const hk = hishaku(FM, { a: 1.2 }); hk.scale.setScalar(1.7); lad.add(hk);
      const pc = col(i), gemM = new TH.MeshStandardMaterial({ color: pc, emissive: pc, emissiveIntensity: .45, metalness: .3, roughness: .2 });
      const rib = mesh(new TH.TorusGeometry(.03, .012, 6, 12), gemM, .42, .2, 0); rib.rotation.y = Math.PI / 2; lad.add(rib); const tail = mesh(new TH.PlaneGeometry(.05, .16), gemM, .44, .12, 0); tail.rotation.z = .3; lad.add(tail);
      const gem = new TH.Group(); gem.position.y = -.3; lad.add(gem); const arrow = mesh(new TH.ConeGeometry(.085, .2, 6), gemM, 0, -.04, 0); arrow.rotation.x = Math.PI; gem.add(arrow); gem.add(mesh(new TH.ConeGeometry(.085, .06, 6), gemM, 0, .09, 0));
      const gr = mesh(new TH.TorusGeometry(.088, .014, 6, 18), FM.gold || (FM.gold = Mt(0xf2c23a, { metalness: .8, roughness: .25, emissive: 0x4a3000 })), 0, .06, 0); gr.rotation.x = Math.PI / 2; gem.add(gr);
      const drip = mesh(new TH.SphereGeometry(.025, 8, 6), FM.wat, 0, -.12, 0); lad.add(drip); lad.userData.drip = drip;
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(-1.85, 0, .3); mon.rotation.y = .35; g.add(mon); // al lado de la pila, de frente: no tapa nada
      P.push({ g, st4, lad, gem, mon, fx, step: 0, slot: [0, 1, 2, 3], x: SP[0], dir: 1, spd: 1.5, wob: 0, ev: 0, stun: 0, dip: 0, pts: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.78, .92)), cool: 0 }); }
    const cv = F.camFor(st, two ? 2 : n, W, 2.6); const CAM = G._cuchCam || (two ? [.15, 1.8, -1.0, 9.3, 7.6] : [.15, 2.3, -.6, 1.08, .55]); if (two) { const k = Math.max(1, Math.min(1.8, .68 / ((st.cam && st.cam.aspect) || .75))); st.look(new TH.Vector3(CAM[0], CAM[1], CAM[2]), CAM[3] * k, CAM[4] * k); } /* en celular vertical (más angosto) se aleja lo necesario para ver completos a los de las orillas */ else st.look(new TH.Vector3(CAM[0], CAM[1], CAM[2]), cv.d * CAM[3], cv.h * CAM[4]); st.camP.copy(st.camT);
    // El aviso queda sobre el centro de cada fuente, fuera del recorrido de las tablillas.
    const anchors = P.map(p => {
      const anchor = new TH.Object3D();
      anchor.position.set(OX,3.15,0); anchor.userData.tagY = .01; p.g.add(anchor);
      return anchor;
    });
    const tg = F.tags(st, anchors, 'sm'); P.forEach((p, i) => tg.set(i, tagH('drop', 0)));
    // revuelve los letreros (cuidando que el que sigue no quede justo bajo el cucharón)
    // el azar es EL MISMO para todos (una semilla por partida): el cucharón sigue el mismo camino en todas las fuentes
    // y la n-ésima revuelta de letreros es igual para cada jugador, aunque a cada quien le toque a su ritmo
    const seed = (Math.random() * 1e9) >>> 0, rngAt = (k) => { let x = (seed ^ Math.imul(k + 1, 2654435761)) >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; };
    const PATH = [], PDT = 1 / 60; { const r = rngAt(9999); let x = SP[0], dir = 1, flip = 1.2; for (let k = 0; k * PDT <= D + 6; k++) { const t = k * PDT, sp = 1.5 + 1.3 * Math.min(1, t / D), v = sp * (1 + .45 * Math.sin(t * 1.9) + .2 * Math.sin(t * 4.3));
      x += dir * Math.max(.35, v) * PDT; if (x > XR) { x = XR; dir = -1; } else if (x < XL) { x = XL; dir = 1; } flip -= PDT; if (flip <= 0) { flip = (.7 + r() * 1.5) / (1 + t / D * 1.2); if (r() < .55) dir *= -1; } PATH.push(x); } }
    const ladX = (t) => { const f = Math.max(0, t) / PDT, k = Math.min(PATH.length - 2, Math.floor(f)), u = Math.min(1, f - k); return PATH[k] + (PATH[k + 1] - PATH[k]) * u; };
    const shuffle = (p, only) => { const s = p.slot, r = rngAt(p.ev++), ri2 = (n) => Math.floor(r() * n); if (only) { const a = p.step, b = [0, 1, 2, 3].filter(k => k !== a)[ri2(3)]; [s[a], s[b]] = [s[b], s[a]]; }
      else for (let k = 3; k > 0; k--) { const j = ri2(k + 1); [s[k], s[j]] = [s[j], s[k]]; }
      C.tone(520, 0, .08, 'triangle', .04, 760); };
    P.forEach(p => shuffle(p));
    // Conserva 120 ms desde la entrada en la zona aunque la tablilla se cruce
    // de lado a lado entre cuadros. La ayuda solo vale para el paso actual.
    const check = (p, prev, dt) => {
      const dist = p.x - p.st4[p.step].position.x;
      p.grace = Math.max(0, (p.grace || 0) - dt);
      if (p.stun > 0 || p.cool > 0) { p.grace = 0; return false; }
      if (Math.abs(prev) >= .3 && (Math.abs(dist) < .3 || prev*dist < 0)) {
        const entry = (Math.abs(prev)-.3)/Math.abs(prev-dist);
        p.grace = Math.max(0,.12 - dt*(1-entry));
      }
      return Math.abs(dist) < .3 || p.grace > 0;
    };
    const tap = (i) => { const p = P[i]; if (p.stun > 0 || p.cool > 0 || !st._fzGo ||
          Math.abs(p.st4[p.step].position.x-SP[p.slot[p.step]])>=.12) return;
      p.cool = .12; p.dip = 1; p.grace = 0;
      st.grada?.dar(i,p.ready?(p.step===3?'triunfo':'alegria'):'pena');
      if (p.ready) { const s = p.step; p.step = (p.step + 1) % 4; C.tone(880 + s * 120, 0, .12, 'sine', .07); st.burst(p.st4[s].getWorldPosition(new TH.Vector3()), ['#7fd4ff', '#ffffff'], 10, { spd: 1.8, size: .32 });
        if (s === 3) {
          // Cuatro cuencos al cerrar la última estación, incluso si cambió de sitio.
          G.FZ_HUELLA?.(st,i,p.st4[s],'M-14-8Q0 9 14-8L10 5L5 5L5 9L-5 9L-5 5L-10 5Z','#32b2fe',4,1.8,.06);
           p.pts++; C.sfx.coin(2); act(p.mon, 'cheer', 1.2); pop(st, p.g.position.clone().add(new TH.Vector3(0, 3, 0)), '¡Puro!', '#bfe8ff'); tg.set(i, tagH('drop', p.pts)); shuffle(p); }
        else if ((st.edicion==='g:cucharon') || p.pts >= 1) shuffle(p, true); } // desde la 2.ª purificación, el siguiente letrero se cambia de lugar en cada paso
      else {
        // Un toque al borde solo interrumpe el gesto. Cuando se está
        // apuntando al letrero incorrecto, sí hay un baño completo.
        const cerca = Math.abs(p.x - p.st4[p.step].position.x) < .49;
        p.stun = cerca ? .32 : .68; p.castigo = p.stun; C.sfx.bump(); st.burst(p.lad.getWorldPosition(new TH.Vector3()), ['#2fb7ff', '#bfe8ff'], 18, { spd: 3, size: .32 }); act(p.mon, 'fall', 1); pop(st, p.g.position.clone().add(new TH.Vector3(0, 3, 0)), cerca ? '¡Casi!' : '¡Agua!', '#9cf'); }
      p.ready = false; p.cue = null;
    };
    const off = C.pads(S0.pl, 'tap', tap), pulso = G.FZ_COMPAS(S0.pl);
    await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => {
        const previoX=p.x, prev = p.x - p.st4[p.step].position.x;
        p.cool -= dt;
        if (p.stun > 0) { p.stun = Math.max(0,p.stun - dt); p.lad.rotation.z = Math.sin(p.stun * 31) * .38 * p.stun; }
        else p.lad.rotation.z = 0;
        p.x = ladX(t); // mismo camino para todos (aunque estés mareado, el cucharón sigue)
        p.dip = Math.max(0, p.dip - dt * 5); p.lad.position.x = p.x; p.lad.position.y = R0 + Math.sin(t * 6 + p.wob) * .04 - p.dip * .25;
        p.st4.forEach((s, k) => { const on = k === p.step, tx = SP[p.slot[k]]; s.position.x += (tx - s.position.x) * (1-Math.exp(-9.75*dt)); s.position.y = PY + (Math.abs(tx - s.position.x) > .05 ? Math.sin(Math.min(1, Math.abs(tx - s.position.x) / 1.8) * Math.PI) * .45 : 0);
          const sz = on ? 1.3 + Math.sin(t * 9) * .06 : 1, u = s.userData; s.scale.setScalar(sz); u.glow.visible = on; u.glow.material.opacity = .55 + Math.sin(t * 9) * .2; u.ring.material.emissiveIntensity = on ? .9 : .1; u.o.rotation.y = on ? Math.sin(t * 3) * .35 : 0; u.o.rotation.z = on ? Math.sin(t * 2.3) * .06 : 0; u.face.material.color.setScalar(on ? 1 : .72); });
        // Mientras se cruzan dos letreros no dar por bueno el paso
        // del destino por debajo de una cuchara inmóvil.
        const fijado = Math.abs(p.st4[p.step].position.x - SP[p.slot[p.step]]) < .12;
        if (!fijado) p.grace=0;
        p.ready = fijado && check(p,prev,dt);
        if (p.stun > 0) pulso(i, 'Pausa', 'aviso', 1 - p.stun / p.castigo);
        else pulso(i, p.ready ? '¡Vierte!' : STEPS5[p.step][1], p.ready ? 'toca' : 'espera',
          p.ready ? 1 : 1 - Math.abs(p.x - p.st4[p.step].position.x) / 1.9);
        const active = p.st4[p.step].userData;
        active.ring.material.emissiveIntensity = p.ready ? 1.75 : p.stun > 0 ? .15 : .9;
        if (p.ready) active.glow.material.opacity = .95;
        const proximo = p.st4[p.step].position.x - p.x;
        const cue = p.stun > 0 ? 'Espera' : !fijado ? 'Cambio' : p.ready ? '¡Ahora!' :
          Math.abs(proximo) < .9 && (p.x-previoX)*proximo > 0 ? 'Casi' : proximo < 0 ? '←' : '→';
        if (cue !== p.cue) {
          p.cue = cue;
          tg.set(i,tagH('drop',p.pts,` · ${p.step+1}/4${cue ? ' · '+cue : ''}`));
        }
        tg.guia?.(i,p.stun>0 ? 1-p.stun/p.castigo : p.ready ? 1 : 1-Math.abs(proximo)/1.9,
          p.stun>0 ? 0 : 1-.3/1.9,1,p.stun>0 || !fijado || p.cool>0);
        { const d = p.lad.userData.drip, q = (t * 1.3 + i * .37) % 1; d.position.y = -.12 - q * q * 1.4; d.scale.setScalar(q < .9 ? 1 : 0); }
        p.fx(t);
        if (p.cpu) {
          // Una decisión por pasada. Fallar una oportunidad obliga a esperar
          // la siguiente, sin volver a tirar los dados en cada fotograma.
          if (!p.ready) p.intento = null;
          else {
            if (p.intento == null) p.intento = Math.random() < p.skill ?
              t + rnd(.045,.1) + (1-p.skill)*.16 : Infinity;
            if (t >= p.intento) { p.intento = null; tap(i); }
          }
        }
      });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].step);
    // Cerrar la indicación de tiempo y dejar el cucharón sobre la pila.
    const inicio = P.map((p,i) => {
      tg.set(i, tagH('drop', p.pts, ' · ' + p.step + '/4'));
      p.gem.visible = p.lad.userData.drip.visible = false;
      return { pos: p.lad.position.clone(), giro: p.lad.rotation.z, escalas: p.st4.map(s => s.scale.x) };
    });
    tg.place();
    const recoger = k => P.forEach((p,i) => {
      const a = inicio[i];
      p.st4.forEach((s,j) => { s.scale.setScalar(a.escalas[j] * (1-k)); s.visible = k < 1; });
      // El vaso vuelve al hueco entre los dos hishaku de la repisa.
      p.lad.position.set(a.pos.x + (OX - 1 - a.pos.x) * k, a.pos.y + (.951 - a.pos.y) * k, a.pos.z + (.14 - a.pos.z) * k);
      p.lad.rotation.y = (Math.PI/2 + .32) * k;
      p.lad.rotation.z = a.giro * (1-k);
      p.lad.scale.setScalar(1.4 - (1.4 - 1.05/1.7) * k);
    });
    if (order.sc[0] > 0) C.sfx.fan();
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', espacio: .55, elevacion: .38, recoger, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };

// ===================== 3) La campana del templo: impulsa el tronco en el momento justo =====================
MINI.campana = { n: 'Columpio del Gong', e: '🔔', d: 'El tronco que cuelga de cuerdas se mece solo. Toca cuando llegue atrás del todo (cuando brille ✨) para darle impulso. Cada buen empujón lo mece más fuerte… ¡hasta que golpea la gran campana! Gana quien haga sonar más gongs en 25 segundos.', how: () => '👆 Toca cuando brille atrás',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffb27a', '#ffd9b8', '#fff2df'); st.setScene(sc); const n = S0.pl.length, W = 4.4, D = 25;
    stoneFloor(sc); templeBack(sc, -9);
    const wood = Mt(0x7a3e22), dark = Mt(0x2e3a3a), bronze = Mt(0x5b6b4a, { metalness: .55, roughness: .4 });
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 4), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      // torre de campana (shōrō) pequeña
      for (const px of [-1.5, 1.5]) g.add(mesh(new TH.CylinderGeometry(.1, .12, 3.6, 8), wood, px, 1.8, -1));
      g.add(mesh(new TH.BoxGeometry(3.6, .2, .3), wood, 0, 3.6, -1)); for (const pz of [-1, 0]) g.add(mesh(new TH.BoxGeometry(.2, .2, 1.2), wood, pz < 0 ? .55 : -1, 3.6, -.45)); const rf = mesh(new TH.BoxGeometry(4.2, .16, 1.4), dark, 0, 3.95, -1.1); rf.rotation.x = -.25; g.add(rf);
      const bell = new TH.Group(); bell.position.set(.55, 3.5, 0); g.add(bell); const bb = mesh(new TH.CylinderGeometry(.62, .78, 1.7, 24, 1, true), Mt(0x5b6b4a, { metalness: .55, roughness: .4, side: 2 }), 0, -.95, 0); bell.add(bb); bell.add(mesh(new TH.SphereGeometry(.62, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), bronze, 0, -.1, 0)); bell.add(mesh(new TH.TorusGeometry(.15, .05, 6, 12), bronze, 0, .55, 0));
      for (let k = 0; k < 3; k++) { const rr = mesh(new TH.TorusGeometry(.66 + k * .05, .025, 4, 24), bronze, 0, -.4 - k * .55, 0); rr.rotation.x = Math.PI / 2; bell.add(rr); }
      const boss = mesh(new TH.CylinderGeometry(.16, .16, .08, 16), Mt(0xc9a46a, { metalness: .5 }), -.75, -1.1, 0); boss.rotation.z = Math.PI / 2; bell.add(boss);
      // tronco (shumoku) colgado de dos cuerdas: pivote arriba, se mece en X
      const piv = new TH.Group(); piv.position.set(-1.0, 3.5, 0); g.add(piv); const L = 1.75;
      for (const rz of [-.35, .35]) piv.add(mesh(new TH.CylinderGeometry(.02, .02, L, 5), Mt(0xe8d9a8), 0, -L / 2, rz));
      const log = mesh(new TH.CylinderGeometry(.18, .18, 1.3, 12), Mt(0xb9874e), 0, -L, 0); log.rotation.z = Math.PI / 2; piv.add(log); const cap = mesh(new TH.CylinderGeometry(.185, .185, .05, 12), Mt(col(i)), 0, -.66, 0); log.add(cap);
      const spark = C.emojiSprite('✨', 1); spark.position.set(-2.1, 2.1, .4); spark.visible = false; g.add(spark);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(-1.9, 0, .9); mon.rotation.y = Math.PI / 2; g.add(mon);
      const meter = mesh(new TH.BoxGeometry(.18, 1, .05), new TH.MeshBasicMaterial({ color: 0xffd23a }), 1.75, 0, 1.05); meter.geometry.translate(0, .5, 0); meter.scale.y = .01; g.add(meter); g.add(mesh(new TH.BoxGeometry(.26, 1.6, .03), Mt(0x3b2a00), 1.75, .8, 1.03));
      P.push({ g, bell, piv, log, spark, mon, meter, A: .25, th: Math.PI, gong: 0, pushed: false, ring: 0, cool: 0, pts: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.75, .92)) }); }
    const cv = F.camFor(st, n, W, 5.6); st.look(new TH.Vector3(0, 2.1, F.grid2(st, n) ? 1 : 0), cv.d, cv.h - .4); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.bell), 'sm'); P.forEach((p, i) => { p.bell.userData.tagY = .9; tg.set(i, '🔔 0'); });
    const MAXA = .62, OM = 4.2; // amplitud de golpe (rad) y velocidad angular
    const ang = (p) => -p.A * Math.cos(p.th); // atrás (−A) cuando cos θ = 1 … adelante (+A) en θ = π
    const inWin = (p) => Math.cos(p.th) > .8; // cerca del punto de atrás
    const tap = (i) => { const p = P[i]; if (p.cool > 0 || !st._fzGo) return; p.cool = .2;
      if (inWin(p) && !p.pushed) { p.pushed = true; p.A = Math.min(MAXA, p.A + .14); if (p.A >= MAXA - .001) p.armed = true; C.tone(330, 0, .12, 'triangle', .05, 440); act(p.mon, 'jump', .8); st.burst(p.spark.getWorldPosition(new TH.Vector3()), ['#ffd23a', '#fff'], 6, { spd: 1.5, size: .25 }); }
      else { p.armed = false; p.A = Math.max(.12, p.A * .7); C.tone(160, 0, .15, 'sine', .06, 110); act(p.mon, 'fall', .9); } };
    const gong = (p, i) => { p.pts++; p.ring = 1; const f = 98 * (1 + i * .06); C.tone(f, 0, 3.2, 'sine', .2); C.tone(f * 2.76, 0, 2, 'sine', .07); C.tone(f * 5.4, 0, 1, 'sine', .03); C.tone(f * 1.5, .02, 2.4, 'triangle', .05);
      st.burst(p.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(-.7, -1.1, 0)), ['#ffd23a', '#fff', X().COLS[i]], 26, { spd: 4, size: .45 }); pop(st, p.g.position.clone().add(new TH.Vector3(.5, 4.9, 0)), '¡GONG!', '#ffd23a'); tg.set(i, '🔔 ' + p.pts); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { p.cool -= dt; const th0 = p.th; p.th += dt * OM; if (Math.floor(th0 / (2 * Math.PI)) !== Math.floor(p.th / (2 * Math.PI))) p.pushed = false; // nuevo ciclo
        if (!p.armed) p.A = Math.max(.12, p.A - dt * .02); let a = ang(p);
        if (p.armed && Math.cos(p.th) < -.96) { p.armed = false; gong(p, i); p.A = .36; p.th = Math.PI + .25; p.pushed = false; a = ang(p); } // rebote tras el golpe
        p.piv.rotation.z = -a; p.log.rotation.z = Math.PI / 2 + a; p.spark.visible = inWin(p) && !p.pushed; if (p.spark.visible) { const s = .9 + Math.sin(t * 20) * .15; p.spark.scale.set(s, s, 1); }
        p.meter.scale.y = Math.max(.01, (p.A - .12) / (MAXA - .12)) * 1.5;
        p.ring = Math.max(0, p.ring - dt * .7); p.bell.rotation.z = Math.sin(t * 25) * .05 * p.ring; p.bell.position.x = .55 + Math.sin(t * 31) * .02 * p.ring;
        if (p.cpu && inWin(p) && !p.pushed && Math.cos(p.th) > .93 && Math.random() < dt * 30) { if (Math.random() < p.skill) tap(i); else { p.cool = 0; p.th += .5; tap(i); p.th -= .5; } } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); P.forEach(p => p.spark.visible = false); await C.banner('⏱ ¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].A); const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.g.position.clone().setY(4), 60); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };

// ===================== 4) Pinta el ojo del daruma con el dedo =====================
MINI.ojos = { n: 'Ojito de Daruma', e: '👁️', d: 'Pide un deseo y pinta con el dedo el ojo de tu daruma. Rellena todo el círculo blanco con tinta… ¡sin salirte de la línea! Gana quien lo pinte más completo y más limpio. 10 segundos.', how: () => '☝️ Pinta con el dedo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length, D = 10;
    stoneFloor(sc); templeBack(sc); const shelf = []; for (let k = 0; k < 9; k++) { const d = G.FZ_DARUMA(.9 + (k % 3) * .2, [0xd7261e, 0xd7261e, 0xe0a800, 0x2b6cd6][k % 4]); d.position.set(-6 + k * 1.5, 0, -3.5 + (k % 2) * .4); sc.add(d); shelf.push(d); }
    st.look(new TH.Vector3(0, 1, -2), 9, 3); st.camP.copy(st.camT);
    // paneles 2D por jugador
    const box = document.createElement('div'); box.className = 'fz-ojos'; const cols = n <= 2 ? 1 : 2, rows = n <= 1 ? 1 : 2;
    const CELLS = n <= 2 ? [[2, 1], [1, 1]] : [[2, 1], [1, 2], [2, 2], [1, 1]], used = [], cellOf = []; const hs = S0.pl.map((q, i) => i).filter(i => S0.pl[i].kind === 'human');
    hs.forEach((i, k) => { cellOf[i] = CELLS[k]; used.push(k); }); S0.pl.forEach((q, i) => { if (cellOf[i] || n === 1) return; const k = CELLS.findIndex((c, j) => !used.includes(j)); used.push(k); cellOf[i] = CELLS[k]; }); if (n === 1) cellOf[0] = [1, 1];
    box.style.cssText = `position:absolute;inset:calc(env(safe-area-inset-top) + 120px) 8px calc(env(safe-area-inset-bottom) + 8px) 8px;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);gap:8px;z-index:6;pointer-events:none`;
    $ov().appendChild(box); const DPR = Math.min(2, devicePixelRatio || 1);
    const P = S0.pl.map((pl, i) => { const el = document.createElement('div'); el.style.cssText = `position:relative;border-radius:22px;border:4px solid ${C.COLS[i]};background:#fff8ef;box-shadow:0 6px 16px #0004;overflow:hidden;pointer-events:auto;touch-action:none`;
      el.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:8px;top:6px;display:flex;gap:6px;align-items:center;font:900 16px system-ui;color:#333"><img src="${C.img(pl.c)}" style="width:30px;height:30px;object-fit:contain">${C.esc(pl.name)}${pl.kind !== 'human' ? ' 🤖' : ''}</div><b class="sc" style="position:absolute;right:10px;top:6px;font:900 22px system-ui;color:#333"></b>`;
      const [gr, gc] = cellOf[i]; el.style.gridRow = gr; el.style.gridColumn = gc;
      box.appendChild(el); return { el, cv: el.querySelector('canvas'), sc: el.querySelector('.sc'), cpu: G.FZ_CPU(pl), pts: 0 }; });
    st.toma?.lienzos?.(P.map(p=>p.cv));
    const loc = (p, e) => { const r = p.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return [x, y]; };
    await sleep(50);
    P.forEach((p) => { const r = p.el.getBoundingClientRect(); p.w = Math.max(10, r.width); p.h = Math.max(10, r.height); p.cv.width = p.w * DPR; p.cv.height = p.h * DPR; p.g = p.cv.getContext('2d'); p.g.scale(DPR, DPR);
      p.R = Math.min(p.w / 7.6, p.h / 5.2); p.cx = p.w / 2 - p.R * 1.15; p.cy = p.h * .5; p.brush = p.R * .3; // radio del ojo y del pincel
      p.ink = document.createElement('canvas'); p.ink.width = p.ink.height = 320; p.ig = p.ink.getContext('2d'); p.ig.fillStyle = '#000'; // máscara para medir (160 px = 2.5 R)
      p.draw = () => { const g = p.g, R = p.R, cx = p.cx, cy = p.cy; g.clearRect(0, 0, p.w, p.h);
        const mx = p.w / 2; // centro del daruma
        g.fillStyle = '#d7261e'; g.beginPath(); g.ellipse(mx, cy + R * .7, R * 3.5, R * 2.75, 0, 0, 7); g.fill(); g.fillStyle = '#b81d17'; g.beginPath(); g.ellipse(mx, cy + R * 2.6, R * 2.9, R * .7, 0, 0, 7); g.fill();
        g.fillStyle = '#ffeedd'; g.beginPath(); g.ellipse(mx, cy + R * .15, R * 2.65, R * 1.55, 0, 0, 7); g.fill();
        g.strokeStyle = '#222'; g.lineWidth = R * .12; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(mx + s * R * 1.15, cy - R * .55, R * .7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        g.beginPath(); g.arc(mx, cy + R * 1.0, R * .35, .2, Math.PI - .2); g.stroke(); g.fillStyle = '#d4af37'; g.font = `900 ${R * .9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', mx, cy + R * 2.45);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(mx + R * 1.15, cy, R * .75, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#bbb'; g.stroke(); // el otro ojo: se pinta cuando se cumple el deseo
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#333'; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
        g.save(); g.globalAlpha = .95; g.drawImage(p.ink, cx - R * 1.25, cy - R * 1.25, R * 2.5, R * 2.5); g.restore(); };
      p.draw(); });
    const score = (p) => { const d = p.ig.getImageData(0, 0, 320, 320).data, c = 160, R = 128; let inI = 0, inT = 0, out = 0; for (let y = 0; y < 320; y += 2) for (let x = 0; x < 320; x += 2) { const a = d[(y * 320 + x) * 4 + 3] > 60, r = Math.hypot(x + .5 - c, y + .5 - c); if (r <= R) { inT++; if (a) inI++; } else if (r > R + 6 && a) out++; } const fill = inI / inT, spill = out / inT; return { fill, spill, s: Math.max(0, Math.round(100 * fill - 160 * spill)) }; };
    const stroke = (p, x0, y0, x1, y1) => { const k = 128 / p.R, g = p.ig; g.lineCap = 'round'; g.lineWidth = p.brush * k * 2; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(160 + (x0 - p.cx) * k, 160 + (y0 - p.cy) * k); g.lineTo(160 + (x1 - p.cx) * k, 160 + (y1 - p.cy) * k); g.stroke(); p.dirty = true; };
    let live = false;
    P.forEach((p) => { if (p.cpu) return; let last = null; p.el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!live) return; try { p.el.setPointerCapture(e.pointerId); } catch (_) { }; last = loc(p, e); stroke(p, ...last, ...last); });
      p.el.addEventListener('pointermove', (e) => { if (!last || !live) return; const q = loc(p, e); stroke(p, ...last, ...q); last = q; if (Math.random() < .15) C.tone(rnd(1800, 2400), 0, .03, 'sine', .01); });
      const up = () => { last = null; }; p.el.addEventListener('pointerup', up); p.el.addEventListener('pointercancel', up); });
    // la compu pinta en espiral con algo de temblor
    P.forEach(p => { if (!p.cpu) return; p.skill = G.FZ_K(p.cpu, 'g', rnd(.55, .9)); p.ang = 0; p.rad = p.R * rnd(.75, .9); p.prev = null; });
    await C.countdown(); live = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach(p => { if (p.cpu && t > .4) { p.ang += dt * 9; p.rad = Math.max(p.R * .1, p.rad - dt * p.R * .13 * (1.4 - p.skill)); const wob = (1 - p.skill) * p.R * .45 * Math.sin(t * 7 + p.R); const r = p.rad + wob, q = [p.cx + Math.cos(p.ang) * r, p.cy + Math.sin(p.ang) * r]; if (p.prev) stroke(p, ...p.prev, ...q); p.prev = q; }
        if (p.dirty) { p.dirty = false; p.draw(); } });
      shelf.forEach((d, k) => d.rotation.z = Math.sin(t * 3 + k) * .05); return t >= D; });
    live = false; ck.rm(); await C.banner('¡Pinceles abajo! 🖌️', 1000);
    for (const p of P) { const r = score(p); p.pts = r.s; p.sc.textContent = `${r.s} pts`; p.el.title = ''; const tip = document.createElement('div'); tip.style.cssText = 'position:absolute;left:0;right:0;bottom:8px;text-align:center;font:900 15px system-ui;color:#333'; tip.textContent = `Relleno ${Math.round(r.fill * 100)}%${r.spill > .01 ? ` · se salió ${Math.round(r.spill * 100)}%` : ' · ¡limpio!'}`; p.el.appendChild(tip); C.sfx.coin(1); await sleep(450); }
    const order = F.rankBy(n, i => P[i].pts); P[order[0]].el.style.boxShadow = '0 0 0 6px #ffd23a, 0 6px 16px #0004'; P[order[0]].sc.textContent = '🏆 ' + P[order[0]].pts + ' pts'; C.sfx.fan(); await sleep(2200);
    box.remove(); return order; } };

// ---------- kit del puesto de omikuji (texturas y piezas compartidas) ----------
const shideTex = () => ptex('shide', 64, 128, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(8, 0); g.lineTo(40, 0); g.lineTo(40, 30); g.lineTo(56, 30); g.lineTo(56, 64); g.lineTo(40, 64); g.lineTo(40, 98); g.lineTo(56, 98); g.lineTo(56, 128); g.lineTo(24, 128); g.lineTo(24, 98); g.lineTo(8, 98); g.lineTo(8, 64); g.lineTo(24, 64); g.lineTo(24, 30); g.lineTo(8, 30); g.closePath(); g.fill(); g.strokeStyle = '#ccc6b8'; g.lineWidth = 2; g.stroke(); });
const KJ = '"Noto Serif CJK JP", "Noto Sans CJK JP", "WenQuanYi Zen Hei", serif';
// Dos guardianes del puesto, pintados una vez. El gato llama, la nube avisa.
const fortuneArt = good => ptex('omiguard'+good,512,384,c=>{
  const ink='#381831';
  c.lineJoin=c.lineCap='round';
  const oval=(x,y,a,b,col,r=0)=>{
    c.beginPath(); c.ellipse(x,y,a,b,r,0,Math.PI*2); c.fillStyle=col; c.fill();
  };
  const shape=(path,col,stroke=ink,w=12)=>{
    const line=new Path2D(path);
    if(col){ c.fillStyle=col; c.fill(line); }
    if(stroke){ c.lineWidth=w; c.strokeStyle=stroke; c.stroke(line); }
  };
  const shade=c.createLinearGradient(0,70,0,340);
  shade.addColorStop(0,good?'#fffef4':'#ccb8ff');
  shade.addColorStop(.57,good?'#fff0cb':'#966aff');
  shade.addColorStop(1,good?'#ffae55':'#55319d');
  if (good) {
    shape('M86 203 Q48 -15 94 30 L197 106 Z','#ff912e');
    shape('M426 203 Q464 -15 418 30 L315 106 Z','#594051');
    shape('M93 145 L97 66 L155 115 M419 145 L415 66 L357 115','#ff7263',null);
    shape('M75 235 C69 41 440 38 437 235 C434 391 78 391 75 235Z',shade);
    shape('M118 143 Q166 92 245 92 Q201 175 118 143Z','#ff9826',null);
    shape('M263 92 Q340 90 387 136 Q305 174 263 92Z','#4b3044',null);
    oval(255,266,97,60,'#fffbed');
    for(const x of [164,348]){
      oval(x,212,26,37,ink); oval(x-7,198,10,12,'white'); oval(x+9,226,5,6,'#ffcd6d');
    }
    oval(256,230,15,10,'#c63838');
    shape('M229 263 Q256 273 283 263 Q256 334 229 263Z','#fd5e6b',ink,7);
    shape('M210 248 Q232 271 256 239 Q280 271 302 248',null,ink,9);
    // Patita con almohadillas levantada junto a la oreja.
    oval(430,263,64,85,ink,.25); oval(430,263,54,75,'#fff4d7',.25);
    oval(432,262,25,20,'#ff8079');
    for(const [x,y] of [[405,227],[431,213],[458,223]]) oval(x,y,10,12,'#ff8079');
  } else {
    shape('M133 327 C-12 359 -13 131 100 166 C79 59 178 38 227 88 C287 -6 423 65 398 157 C532 120 512 354 386 320 Q335 372 259 333 Q171 376 133 327Z',shade);
    shape('M115 151 Q116 89 171 96 M258 96 Q300 44 354 104',null,'#eee4ff',14);
    shape('M139 165 L213 192 M373 165 L299 192',null,ink,19);
    for(const x of [178,334]){
      oval(x,218,22,29,ink); oval(x-6,210,8,9,'#fff');
    }
    shape('M216 289 Q256 242 296 289',null,ink,14);
    shape('M401 185 Q449 235 416 251 Q378 252 401 185Z','#84edff',ink,7);
  }
  for (const x of [147,355]) oval(x,267,25,12,good?'#ff8a78':'#f784c4');
});
const paperTex = good => ptex('omipaper'+good,512,256,(c,w,h)=>{
  const edge=good?'#ac2420':'#402362', paper=c.createLinearGradient(0,0,0,h);
  paper.addColorStop(0,'#ffeeb1'); paper.addColorStop(.5,'#fffdf2'); paper.addColorStop(1,'#ffe8b4');
  c.fillStyle=edge; c.fillRect(0,0,w,h);
  c.fillStyle=paper; c.fillRect(10,10,w-20,h-20);
  c.strokeStyle='#d38837'; c.lineWidth=5; c.strokeRect(20,20,w-40,h-40);
  c.fillStyle=edge; c.textAlign='center'; c.textBaseline='middle'; c.font='900 174px '+KJ;
  c.fillText(good?'大吉':'凶',w/2,h/2+8);
  for(const x of [50,w-50]){
    c.save(); c.translate(x,h/2); c.rotate(Math.PI/4);
    c.fillStyle='#da9037'; c.fillRect(-14,-14,28,28); c.restore();
  }
});
const omiKit = () => { const TH = T();
  const shojiT = ptex('shoji', 128, 256, (g, w, h) => { g.fillStyle = '#f7f0dc'; g.fillRect(0, 0, w, h); speck(g, w, h, 300, ['rgba(220,200,160,.4)', '#fffdf4'], 1, 3); const wd = '#7a4a26'; g.fillStyle = wd; g.fillRect(0, 0, w, 10); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); g.fillRect(0, h - 10, w, 10);
    for (let k = 1; k < 4; k++) g.fillRect(k * w / 4 - 2, 0, 4, h * .74); for (let k = 1; k < 6; k++) g.fillRect(0, k * h * .74 / 6 - 2, w, 4); const kg = g.createLinearGradient(0, h * .74, 0, h); kg.addColorStop(0, '#8a5a32'); kg.addColorStop(1, '#5a3418'); g.fillStyle = kg; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = wd; g.fillRect(0, h * .74 - 3, w, 8);
    g.strokeStyle = 'rgba(40,20,5,.35)'; for (let y = h * .76; y < h; y += 5) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y + Math.sin(y) * 2); g.stroke(); } g.fillStyle = '#2a1a0c'; g.beginPath(); g.ellipse(w - 22, h * .48, 6, 12, 0, 0, 7); g.fill();
    // Emblema de ciruelo en cada panel de madera.
    g.translate(w/2,h*.86); g.fillStyle='#421624';g.beginPath();g.arc(0,0,24,0,7);g.fill();
    g.strokeStyle='#ffd472';g.lineWidth=3;g.stroke();
    for(let i=0;i<5;i++){g.rotate(2*Math.PI/5);g.fillStyle='#ffc362';g.beginPath();g.ellipse(0,-10,6,8,0,0,7);g.fill();}
    g.fillStyle='#fff4c2';g.beginPath();g.arc(0,0,4,0,7);g.fill();
  });
  const inT = ptex('omin', 256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .45, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(.45, '#a8522a'); gr.addColorStop(1, '#2a120a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,18,8,.8)'; for (const y of [h * .3, h * .62, h * .9]) g.fillRect(0, y, w, 8); g.fillStyle = 'rgba(200,40,30,.75)'; for (let k = 0; k < 6; k++) { g.fillRect(14 + k * 40, h * .62 - 34, 22, 34); g.fillRect(24 + k * 40, h * .3 - 26, 18, 26); } });
  const signT = ptex('omis', 512, 96, (g, w, h) => { g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b84a'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#f2c65a'; g.font = `900 64px ${KJ}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('おみくじ', w / 2, h / 2 + 2); });
  const hexT = ptex('omih', 384, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8342a'); gr.addColorStop(1, '#8e160f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < 6; k++) g.fillRect(k * w / 6 + 6, 0, 6, h);
    for (let k = 0; k < 6; k++) { const cx = k * w / 6 + w / 12; g.fillStyle = '#fbf3e0'; g.fillRect(cx - 18, 26, 36, 140); g.strokeStyle = '#1a1210'; g.lineWidth = 2; g.strokeRect(cx - 18, 26, 36, 140); g.fillStyle = '#1a1210'; g.font = `900 30px ${KJ}`; g.textAlign = 'center'; g.textBaseline = 'middle'; ['御', '神', '籤'].forEach((ch, j) => g.fillText(ch, cx, 52 + j * 44)); } });
  const paperG = new TH.PlaneGeometry(2.08, 1.04, 12, 1), pp = paperG.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k) / 1.04; pp.setZ(k, -.16 * x * x); } paperG.computeVertexNormals();
  const K = { shoji: new TH.MeshStandardMaterial({ map: shojiT, roughness: .8 }), inside: new TH.MeshStandardMaterial({ map: inT, emissive: 0xffffff, emissiveMap: inT, emissiveIntensity: .35, roughness: 1 }),
    panG: new TH.BoxGeometry(1.25, 2.84, .1), inG: new TH.PlaneGeometry(2.6, 3), paperG,
    goodM: new TH.MeshBasicMaterial({map:paperTex(true)}), badM: new TH.MeshBasicMaterial({map:paperTex(false)}),
    shide: new TH.MeshStandardMaterial({ map: shideTex(), alphaTest: .5, side: 2, roughness: .8, emissive: 0x555555 }), shideG: new TH.PlaneGeometry(.26, .56),
    lacq: Mt(0x1a1210, { roughness: .3 }), signM: new TH.MeshStandardMaterial({ map: signT, roughness: .35, emissive: 0x2a1a00, emissiveIntensity: .4 }),
    wood: new TH.MeshStandardMaterial({ map: woodTex('o', '#7a4a26', '#4a2a12', '#a06a3a'), roughness: .6 }), standG: new TH.BoxGeometry(.6, .06, .6), legG: new TH.BoxGeometry(.06, .6, .06),
    hexG: new TH.CylinderGeometry(.3, .3, .6, 6, 1), hexM: new TH.MeshStandardMaterial({ map: hexT, roughness: .28, metalness: .05 }), hexTop: Mt(0x7a120c, { roughness: .3 }), hexBandG: new TH.CylinderGeometry(.312, .312, .05, 6),
    gold: Mt(0xe8b84a, { metalness: .8, roughness: .28, emissive: 0x3a2600 }), stickG: new TH.CylinderGeometry(.018, .018, .45, 6), stick: Mt(0xe8d6a8, { roughness: .6 }) };
  K.rack = (x, z) => { const FX2 = G.FZ_FX2, B = FX2.B(), g = new TH.Group(); g.position.set(x, 0, z); const wd = 0x6a3e1e;
    for (const sx of [-1.1, 1.1]) B.add('box', sx, 1.15, 0, .14, 2.3, .14, wd); B.add('box', 0, 2.3, 0, 2.6, .12, .2, wd); B.add('box', 0, 2.45, 0, 2.8, .06, .5, 0x3a4658, 0, 0, 0);
    [.95, 1.45, 1.95].forEach((y, r) => { B.add('cyl', 0, y, .02, .035, 2.2, .035, 0xd8c078, 0, 0, Math.PI / 2); for (let k = 0; k < 15; k++) { const xx = -1 + k * (2 / 14) + rnd(-.03, .03); if (Math.random() < .15) continue; B.add('box', xx, y - .02, .04, .07, .05, .05, 0xffffff, 0, 0, rnd(-.3, .3)); B.add('box', xx + rnd(-.02, .02), y - .14, .045, .06, .2, .012, k % 7 === 3 ? 0xffe8e0 : 0xfbf8f0, 0, 0, rnd(-.15, .15)); B.add('box', xx, y + .1, .045, .05, .14, .012, 0xfbf8f0, 0, 0, rnd(-.2, .2)); } });
    g.add(B.mesh({ noise: .05, m: { roughness: .7 } })); return g; };
  return K; };
// ===================== 5) Omikuji: atrapa la gran suerte =====================
MINI.omikuji = { noDress: true, n: '¡Gran Suerte!', e: '🎋', d: 'Por las puertas del templo salen papelitos de la fortuna (omikuji). Si ves al gato con 大吉, ¡pulsa rápido! El más rápido gana 2 puntos y los demás que atinen, 1. Si ves la nube con 凶, espera. Pierdes 2 puntos por tocar 凶 y 1 por adelantarte.', how: () => 'Pulsa solo con el gato y 大吉',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9ad0ff', '#d6eeff', '#fff4e0'); st.setScene(sc); const n = S0.pl.length;
    stoneFloor(sc); const PV = paisOmikuji(st, sc); templeBack(sc, -10, { pais: !!PV });
    // puesto de omikuji del santuario (juyosho): zócalo de piedra, columnas de laca roja, puertas shōji, techo de tejas con shachi dorados
    const front = new TH.Group(); front.position.set(0, 0, -4.5); sc.add(front); const FX2 = G.FZ_FX2, OK = omiKit();
    if (FX2) { const B = FX2.B(), red = 0xc8281e, dk = 0x3a2416, wh = 0xf4ede0, gold = 0xe8b84a;
      B.add('box', 0, .1, .15, 11.6, .2, 1.5, 0xb9b2a4).add('box', 0, .215, .15, 11.4, .03, 1.4, 0xa39c8e).add('box', 0, 2.2, -.5, 10.8, 4.3, .2, 0x3a2014);
      for (const x of [-5.05, -1.7, 1.7, 5.05]) { B.add('cyl12', x, 1.95, .28, .3, 3.6, .3, red).add('cyl12', x, .3, .28, .42, .12, .42, 0x4a4440).add('cyl12', x, 3.25, .28, .34, .07, .34, gold).add('cyl12', x, .62, .28, .33, .06, .33, gold); }
      B.add('box', 0, 3.2, .05, 10.6, .22, .24, dk).add('box', 0, .27, .05, 10.6, .1, .3, dk).add('box', 0, 3.62, .26, 11.2, .26, .2, red).add('box', 0, 4.02, .02, 10.7, .54, .3, wh);
      for (const x of [-5.05, -1.7, 1.7, 5.05]) B.add('box', x, 3.62, .37, .34, .32, .04, gold).add('cyl12', x, 3.62, .4, .1, .03, .1, 0x8a6a20, 0, Math.PI / 2);
      for (let k = 0; k <= 12; k++) B.add('box', -5.4 + k * .9, 4.36, .2, .16, .16, .55, 0x2f8a6a);
      FX2.roof(B, 0, 4.36, 0, 12.6, 3.3, 1.3, { col: 0x3a4658, lift: .38, ridge: 1, shachi: true });
      // shimenawa grueso que cuelga entre columnas
      const xs = [-5.05, -1.7, 1.7, 5.05]; for (let s = 0; s < 3; s++) { const a = xs[s], b = xs[s + 1], N = 12; for (let k = 0; k < N; k++) { const u0 = k / N, u1 = (k + 1) / N, y = (u) => 3.38 - Math.sin(u * Math.PI) * .32; B.seg([a + (b - a) * u0, y(u0), .5], [a + (b - a) * u1, y(u1), .5], .085, .085, k % 2 ? 0xd8c078 : 0xc4a85e, 'cyl'); } }
      front.add(B.mesh({ noise: .04 }));
      for (const [x, y] of [[-4.2, 3.12], [-3.38, 3.06], [-2.55, 3.12], [-.85, 3.12], [0, 3.06], [.85, 3.12], [2.55, 3.12], [3.38, 3.06], [4.2, 3.12]]) front.add(mesh(OK.shideG, OK.shide, x, y - .22, .52));
      const sign = mesh(new TH.BoxGeometry(2.4, .46, .06), [OK.lacq, OK.lacq, OK.lacq, OK.lacq, OK.signM, OK.lacq], 0, 4.02, .2); front.add(sign);
      // cajones hexagonales (rokkaku-bako) sobre atriles, con la varita asomando
      for (const x of [-1.7, 1.7]) { const S = new TH.Group(); S.position.set(x, 0, .95); front.add(S); S.add(mesh(OK.standG, OK.wood, 0, .6, 0)); for (const [dx, dz] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) S.add(mesh(OK.legG, OK.wood, dx, .3, dz));
        const hb = mesh(OK.hexG, [OK.hexM, OK.hexTop, OK.hexTop], 0, .97, 0); hb.rotation.y = -Math.PI / 6; S.add(hb); S.add(mesh(OK.hexBandG, OK.gold, 0, .69, 0)); S.add(mesh(OK.hexBandG, OK.gold, 0, 1.25, 0)); const stk = mesh(OK.stickG, OK.stick, .05, 1.38, 0); stk.rotation.z = -.15; S.add(stk); }
      // musubidokoro: bastidores con cuerdas donde se atan los papelitos
      for (const sx of [-1, 1]) front.add(OK.rack(sx * 7.3, .8)); }
    const doors = [-3.4, 0, 3.4].map(x => { const fr = mesh(OK.inG, OK.inside, x, 1.7, -.05); front.add(fr); const L = mesh(OK.panG, OK.shoji, x - .63, 1.72, .07), R = mesh(OK.panG, OK.shoji, x + .63, 1.72, .07); front.add(L); front.add(R);
      const face = new TH.Group(); face.position.set(x, 1.7, -.02); front.add(face); return { x, L, R, face, open: 0 }; });
    // El puesto conserva dos carteles durante toda la partida. Cada uno tiene
    // profundidad entre el halo, el guardián y el papel curvado del omikuji.
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const makeSign = good => {
      const root = new TH.Group(), tint = good ? 0xffcc46 : 0xa28aff;
      const halo = new TH.Sprite(new TH.SpriteMaterial({map:st.glow,color:tint,transparent:true,depthWrite:false,opacity:.88}));
      halo.scale.setScalar(4.2); root.add(halo);
      const guardian = new TH.Mesh(new TH.PlaneGeometry(2.55,1.92),new TH.MeshBasicMaterial({map:fortuneArt(good),transparent:true,alphaTest:.04}));
      guardian.position.set(0,.53,.19); root.add(guardian);
      const paper = new TH.Mesh(OK.paperG,good ? OK.goodM : OK.badM);
      paper.position.set(0,-.65,.42); root.add(paper);
      const motes = new TH.InstancedMesh(new TH.ConeGeometry(.09,.34,4),new TH.MeshBasicMaterial({color:good ? 0xffee84 : 0x92eeff}),10);
      motes.frustumCulled=false; root.add(motes);
      const spark = new TH.Object3D();
      root.userData.pose = (k,t) => {
        const pulse = reduced ? 0 : Math.sin(t*7);
        root.scale.setScalar((.54+.46*k)*(1+(reduced ? 0 : .065*Math.sin(Math.min(1,t/.27)*Math.PI))));
        root.position.set(0,(k-1)*.38,.06+k*.63);
        guardian.rotation.z = pulse*(good ? .07 : -.035);
        guardian.position.y = .53+.055*pulse;
        paper.rotation.z = -.028*pulse;
        halo.material.opacity = .62 + .14*pulse;
        motes.visible = !reduced && k>.5;
        if (!motes.visible) return;
        for(let j=0;j<10;j++){
          const a = (j%5-2)*.61+(j<5?0:Math.PI), r=1.19+.38*((t*1.6+j*.41)%1);
          spark.position.set(Math.cos(a)*r, Math.sin(a)*r, .12);
          spark.rotation.z = a-Math.PI/2;
          spark.scale.setScalar(.55+.38*Math.sin(t*7+j*1.6));
          spark.updateMatrix(); motes.setMatrixAt(j,spark.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;
      };
      root.visible=false; front.add(root);
      return root;
    };
    const seam = new TH.Sprite(new TH.SpriteMaterial({map:st.glow,color:0xffdf81,transparent:true,depthWrite:false,blending:TH.AdditiveBlending}));
    seam.visible = false; front.add(seam);
    const lucky = makeSign(true), rainy = makeSign(false);
    const P = []; for (let i = 0; i < n; i++) { const x = F.laneX(i, n, 2.4); const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, 2.6); mon.rotation.y = Math.PI; mon.userData.tagY = 1.55; sc.add(mon); P.push({ mon, pts: 0, cpu: cpu(S0, i), rt: G.FZ_K(cpu(S0, i), 'b', rnd(.42, .7)), readyAt: 0 }); }
    // Encuadrar también las ventanas extremas. El puesto queda detrás de los jugadores.
    const spread = Math.tan(st.cam.fov*Math.PI/360)*st.cam.aspect;
    const halfWidth = Math.max((n-1)*1.2+1, 5.45-5.5*spread);
    G.FZ_FIT(st, new TH.Vector3(0, 1.6, -.5), 9.5, 2.6, halfWidth, 2.6); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, tagH('clover', 0))); tg.place();
    let cur = null; const throwBean = (i, d) => { const p = P[i], TH2 = T(), b = new TH2.Sprite(new TH2.SpriteMaterial({ map: st.glow, color: X().COLS[i], transparent: true, depthWrite: false, blending: TH2.AdditiveBlending })); b.scale.setScalar(.6); const a = p.mon.position.clone().setY(1.3), to = new TH2.Vector3(d.x, 1.7, -4.2); st.s.add(b); const t0 = performance.now();
      st.fx.push({ obj: b, upd: (now) => { const k = Math.min(1, (now - t0) / 280); b.position.lerpVectors(a, to, k); b.position.y += Math.sin(k * Math.PI) * 1.2; return k < 1; } }); act(p.mon, 'jump', .8); };
    // El bloqueo sigue corriendo durante las transiciones, incluso con las puertas cerradas.
    const cooldown = 350;
    // Un instante de lectura para el gato y la nube. Tras el giro de
    // cierre, pulsar ya no se considera una salida falsa ni otorga puntos.
    const mark = (i, text = '', good = false) => {
      const badge = text ? ` <span style="display:inline-block;padding:0 .38em;border-radius:8px;background:${good ? '#136348' : '#a62638'};color:white">${text}</span>` : '';
      tg.set(i, tagH('clover', P[i].pts, badge)); tg.place();
    };
    const tap = (i) => {
      const p = P[i], now = performance.now(), round = cur;
      if (!st._fzGo || round?.cerrado || window.kPause?.paused || now < p.readyAt || round?.hit.includes(i)) return;
      p.readyAt = now + cooldown;
      if (!round || round.open < .6) {
        const loss = Math.min(1, p.pts);
        st.grada?.dar(i,'susto'); p.pts -= loss; C.sfx.lose(); mark(i, loss ? 'Antes −1' : 'Antes');
        const until = p.readyAt;
        setTimeout(() => { if (st._fzGo && p.readyAt === until) mark(i); }, cooldown);
        return;
      }
      round.hit.push(i); throwBean(i, round.d);
      if (round.oni) {
        // Una sola ventana para todos evita que el orden de lectura del mando decida el +2.
        if (round.hit.length === 1) round.primero = now;
        const g = now - round.primero <= ((st.edicion==='g:omikuji') ? 250 : 70) ? 2 : 1;
        p.pts += g; C.sfx.hit(); st.grada?.dar(i,g===2?'triunfo':'alegria'); mark(i, '+' + g, true);
        // Tiras de fortuna sobre quien acertó antes.
        if (g===2) G.FZ_HUELLA?.(st,i,p.mon,'M-7-15L7-15L7 12L0 7L-7 12ZM-4-9H4M-4-2H2Z','#fb3e52',3,1.7,.48);
        p.mon.userData.mood?.(g===2?'wow':'smile',.58);
        setTimeout(() => { if (st._fzGo) st.burst(new TH.Vector3(round.d.x, 1.7, -4), ['#ffd23a', '#fff'], 12, { spd: 3, size: .3 }); }, 280);
      } else {
        const loss = Math.min(2, p.pts);
        st.grada?.dar(i,'pena'); p.pts -= loss; C.sfx.lose(); act(p.mon, 'fall', 1.2); mark(i, loss ? '−' + loss : 'Fallo');
      }
    };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const N = 12;
    const hud = document.createElement('div');
    hud.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%);pointer-events:none;z-index:6;white-space:nowrap;color:white;background:#211933ed;border:2px solid #ffda82;box-shadow:0 3px 8px #220f2c55;border-radius:24px;padding:5px 14px;font:900 clamp(14px,2vw,19px) system-ui';
    $ov().appendChild(hud);
    const pulso = G.FZ_COMPAS(S0.pl);
    const bolsa=[true,true,true,true,true,true,false,false,false];
    for (let r = 0; r < N; r++) {
      const prompt = (text,color='#211933ed',action='ESPERA') => {
        P.forEach((p,i) => pulso(i, action, action === 'ALTO' ? 'aviso' : action === 'ESPERA' ? 'espera' : 'toca', action === 'ESPERA' ? 0 : 1));
        hud.style.background = color;
        hud.innerHTML = `<span style="color:#ffdc87">Ronda ${r+1}/${N}</span> · ${text}`;
      };
      prompt('Espera');
      const wait = rnd(600,1500);
      await sleep(wait-220);
      // Reparto sin rachas de doce gatos. Las primeras rondas enseñan
      // las dos señales. Las siguientes se extraen sin reposición.
      const d = doors[ri(3)], oni = r<2 || r>2 && bolsa.splice(ri(bolsa.length),1)[0], face = oni ? lucky : rainy;
      const eye = st.camT.clone(), aim = st.camAt.clone();
      const frame = k => {
        if (reduced) return;
        st.camAt.copy(aim); st.camAt.x += d.x*.095*k;
        st.camT.copy(eye); st.camT.z -= .38*k;
        tg.place();
      };
      // Enfocar la ventana dentro de la espera habitual, sin anunciar el resultado.
      seam.position.set(d.x,1.72,.22); seam.visible = !reduced;
      await st.tween(220,k=>{
        seam.scale.set(.3+k,2.9,1); seam.material.opacity = .82*k;
        frame(k);
        d.L.position.x = d.x-.63-.07*k;
        d.R.position.x = d.x+.63+.07*k;
      });
      face.visible = false; face.rotation.z = 0; face.userData.pose(0,0);
      d.face.add(face); cur = { d, oni, hit: [], open: 0 };
      const show = Math.max(1, rnd(1.16, 1.64) - r * .03);
      const slide = (k,closing=false) => {
        // Abrir el turno, descubrir el guardián y sonar en el mismo cuadro.
        if (k >= .6 && cur.open < .6) {
          prompt(oni ? 'Gato · ¡Pulsa!' : 'Nube · No pulses', oni ? '#105c43' : '#70264d', oni ? '¡PULSA!' : 'ALTO');
          C.tone(oni ? 880 : 200, 0, .15, oni ? 'sine' : 'triangle', .05);
        }
        seam.material.opacity = closing ? 0 : .82*(1-k);
        face.visible = k>=.6;
        if (k < .6 && cur.open >= .6) prompt('Espera');
        cur.open = k;
        const gap = .95*k + (closing ? 0 : .07*(1-k));
        d.L.position.x = d.x-.63-gap; d.R.position.x = d.x+.63+gap;
        face.userData.pose(k,closing ? show+.2 : k*.2);
        if (closing) frame(k);
      };
      const round = cur;
      P.forEach((p, i) => {
        if (!p.cpu) return;
        const ok = oni ? Math.random() < G.FZ_P(p.cpu, .9) : Math.random() < .12;
        p.decideEn = ok ? p.rt + rnd(0,.35) : Infinity;
      });
      await st.tween(200, k=>slide(k)); seam.visible = false;
      await F.runLoop(st, t => {
        face.userData.pose(1,t+.2);
        P.forEach((p,i) => {
          if (p.cpu && t <= show && t >= p.decideEn) { p.decideEn = Infinity; tap(i); }
          if (round.hit.includes(i)) pulso(i, oni ? '¡Bien!' : 'Fallo', oni ? 'acierto' : 'aviso', 1);
          else if (performance.now() < p.readyAt) pulso(i, 'Antes', 'aviso', 0);
          else pulso(i, oni ? '¡Pulsa!' : 'Alto', oni ? 'toca' : 'aviso', 1 - t / show);
          tg.guia?.(i,round.hit.includes(i) ? null : 1-t/show,0,1,!oni || performance.now()<p.readyAt);
        });
        tg.place(); return t > show;
      });
      cur.cerrado = true;
      prompt(oni ? 'Era un gato' : 'Era una nube');
      if (!oni) P.forEach((p,i)=>{
        if (!round.hit.includes(i) && performance.now()>=p.readyAt) {
          p.mon.userData.mood?.('smile',.57); mark(i,'¡Bien!',true);
        }
      });
      if (oni && cur.hit.length) await st.tween(220,k=>{
        if (!reduced) face.rotation.z = Math.sin(k*Math.PI*2)*.09;
      });
      await st.tween(180,k=>slide(1-k,true));
      face.visible = false; front.add(face); cur = null;
      P.forEach((_,i) => mark(i));
    }
    st._fzGo = false; off(); hud.remove(); await C.banner('¡Qué suerte!', 1100);
    const order = F.rankBy(n, i => P[i].pts), oro = F.primeros(order);
    // El guardián vuelve por la puerta más cercana al ganador. En caso
    // de empate saluda desde el centro, sin señalar al primero de la lista.
    const puerta = doors[oro.length > 1 ? 1 : Math.round(2 * oro[0] / Math.max(1, n - 1))];
    if (order.sc[0] > 0) { puerta.face.add(lucky); C.sfx.fan(); }
    const recoger = k => {
      if (order.sc[0] <= 0) return;
      puerta.L.position.x = puerta.x - .63 - .95 * k;
      puerta.R.position.x = puerta.x + .63 + .95 * k;
      lucky.visible = k > .55;
      lucky.userData.pose(k, k * .42);
    };
    await F.remate(st, P, order, 1500, { tags: tg, gesto: 'propio', elevacion: .15, recoger, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };

// ===================== 6) Torii en el cielo: vuela en tu nube y cruza las puertas =====================
MINI.toriicielo = { n: 'Nube Saltarina', e: '⛩️', d: 'Cada quien va en su nube mágica por el cielo. Mantén apretado para subir y suelta para bajar suavecito. Cruza por dentro de los torii flotantes: cada torii da 1 punto, ¡y los dorados dan 3! 25 segundos.', how: () => '✋ Mantén para subir',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#4fa8ff', '#bfe3ff', '#ffeede'); st.setScene(sc); sc.fog = new TH.Fog(0xbfe3ff, 30, 90); const n = S0.pl.length, D = 25, SP = 7;
    for (let k = 0; k < 40; k++) { const c = new TH.Group(); for (let j = 0; j < 4; j++) c.add(mesh(new TH.SphereGeometry(rnd(1, 2), 12, 10), Mt(0xffffff, { roughness: 1 }), j * 1.4 - 2, rnd(-.3, .3), rnd(-.5, .5))); c.position.set(rnd(-30, 30), rnd(-8, -3), rnd(-200, 10)); sc.add(c); }
    const fuji = new TH.Group(); sc.add(fuji); fuji.add(mesh(new TH.ConeGeometry(34, 22, 24), Mt(0x6d7fa8, { flatShading: true }), 0, -8, 0)); fuji.add(mesh(new TH.ConeGeometry(10.3, 6.7, 24), Mt(0xffffff), 0, .4, .3)); sc.fog = new TH.Fog(0xbfe3ff, 30, 200);
    const LW = 3.2, P = []; const gates = [];
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, LW), g = new TH.Group(); g.position.set(x, 2, 0); sc.add(g);
      const cl = new TH.Group(); for (let k = 0; k < 6; k++) cl.add(mesh(new TH.SphereGeometry(.4 + (k % 2) * .15, 12, 10), Mt(0xffffff, { roughness: .9 }), (k - 2.5) * .3, (k % 2) * .1, ((k * 7) % 3 - 1) * .2)); const tail = mesh(new TH.ConeGeometry(.3, 1.2, 10), Mt(0xffffff), 0, 0, .9); tail.rotation.x = Math.PI / 2; cl.add(tail); g.add(cl);
      const ring = mesh(new TH.TorusGeometry(.55, .05, 6, 20), Mt(col(i)), 0, -.15, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, .95); mon.position.y = .25; mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, cl, mon, x, y: 2, vy: 0, hold: false, pts: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.35, .85)) }); }
    // misma secuencia de puertas para todos (justo)
    const seq = []; for (let k = 0; k < 40; k++) seq.push({ z: -14 - k * 6.5, y: 1.4 + rnd(0, 3.2) * Math.min(1, .5 + k * .05), gold: k > 2 && Math.random() < .18 });
    P.forEach((p, i) => seq.forEach((s) => { const t = G.FZ_PARTS.torii(.55, s.gold ? 0xffc62a : 0xe8453c); t.position.set(p.x, s.y - .9, s.z); sc.add(t); if (s.gold) t.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new TH.Color(0x7a5a00); o.material.metalness = .6; } }); gates.push({ t, i, s, done: false }); }));
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '⛩️ 0'));
    const off = holdPads(S0.pl, (i, d) => { P[i].hold = d; }, '¡SUBE!');
    let z = 0; const cam = () => { st.camAt.set(0, 2.6, z - 8); st.camT.set(0, 4.6 + (st.portrait ? 1.5 : 0), z + 6 + n * 1.3 + (st.portrait ? 4 : 0)); };
    cam(); st.camP.copy(st.camT); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); z -= dt * (SP + t * .08);
      P.forEach((p, i) => { if (p.cpu) { const nx = seq.find(s => s.z < z - .5); const want = nx ? nx.y + (1 - p.skill) * Math.sin(t * 1.7 + i * 2) * 2.4 : 2; p.hold = p.y + p.vy * .35 < want; }
        p.vy += (p.hold ? 9 : -6) * dt; p.vy = Math.max(-3.2, Math.min(3.2, p.vy)); p.y += p.vy * dt; if (p.y < .6) { p.y = .6; p.vy = 0; } if (p.y > 5.4) { p.y = 5.4; p.vy = 0; }
        p.g.position.set(p.x, p.y, z); p.cl.rotation.x = -p.vy * .08; p.mon.rotation.x = -p.vy * .05; p.cl.children.forEach((b, k) => b.scale.setScalar(1 + Math.sin(t * 4 + k) * .05)); });
      gates.forEach(gt => { if (gt.done || gt.s.z < z - .3) return; gt.done = true; const p = P[gt.i]; const dy = p.y - gt.s.y; if (Math.abs(dy) < .8) { const g = gt.s.gold ? 3 : 1; p.pts += g; gt.t.scale.setScalar(.6); if (gt.s.gold) C.sfx.coin(3); else C.tone(1047, 0, .15, 'sine', .05); st.burst(new TH.Vector3(p.x, gt.s.y, gt.s.z), gt.s.gold ? ['#ffd23a', '#fff'] : ['#ff8a8a', '#fff'], gt.s.gold ? 18 : 8, { spd: 2.5, size: .3 }); tg.set(gt.i, '⛩️ ' + p.pts); } });
      fuji.position.set(0, 4, z - 150); gates.forEach(gt => { gt.t.visible = gt.s.z > z - 48 && gt.s.z < z + 3; }); cam(); tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Aterrizamos!', 1000);
    const order = F.rankBy(n, i => P[i].pts); const w = P[order[0]]; act(w.mon, 'cheer', 3); st.confetti(w.g.position.clone().setY(w.y + 2), 60); C.sfx.fan(); await sleep(1500); tg.rm(); return order; } };
G.FZM5 = { holdPads, pop, templeBack, stoneFloor };
})();
