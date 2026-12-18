// Kotodama: minijuegos de la Fiesta, tanda 4 (ideas de Mario: campana del templo, temizu y humo de incienso). Diseños propios.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
// cilindro de alto 1 estirado entre dos puntos (cuerdas)
const linkTo = (m, a, b) => { const TH = T(), d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, Math.max(.001, l), 1); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); };

// campana de bronce (bonshō) con su marco y el tronco que la golpea
// campanario (shōrō) de templo: podio de piedra, pilares bermellón, techo curvo de tejas, campana de bronce con nudos y tronco (shumoku)
const bellTower = () => { const TH = T(), g = new TH.Group(), FX2 = G.FZ_FX2, bronze = Mt(0xa87c46, { metalness: .45, roughness: .32, emissive: 0x1e1405 });
  if (FX2 && FX2.B) { const B = FX2.B(), stone = 0xb9b2a3, stone2 = 0x9d968a, red = 0xc8442f, red2 = 0xa8341f, wood = 0x5a3a22, gold = 0xd9a93a;
    B.add('box', 0, .22, 0, 4.6, .44, 3.4, stone2).add('box', 0, .55, 0, 4.2, .26, 3.0, stone); for (let k = 0; k < 3; k++) B.add('box', -2.55 - k * .32, .12 + (2 - k) * .14, 0, .34, .26 + (2 - k) * .28, 1.4, k % 2 ? stone : stone2);
    [[-1.55, -1.05], [1.55, -1.05], [-1.55, 1.05], [1.55, 1.05]].forEach(([x, z]) => { B.add('box', x, .74, z, .42, .12, .42, stone2).add('tcyl', x, 2.25, z, .26, 2.9, .26, red).add('box', x, 3.75, z, .36, .14, .36, gold); });
    [-1.05, 1.05].forEach(z => B.add('box', 0, 3.55, z, 3.5, .2, .2, red2).add('box', 0, 3.25, z, 3.2, .1, .12, red2)); [-1.55, 1.55].forEach(x => B.add('box', x, 3.55, 0, .2, .2, 2.4, red2));
    for (let k = -3; k <= 3; k++) B.add('box', k * .52, 3.76, 1.12, .16, .14, .3, wood).add('box', k * .52, 3.76, -1.12, .16, .14, .3, wood);
    B.add('box', 0, 3.6, 0, .28, .22, 2.4, wood); FX2.roof(B, 0, 3.84, 0, 5.2, 3.9, 1.35, { col: 0x3b4450, lift: .35 });
    const tw = B.mesh({ ao: true }); g.add(tw);
  } else { const wood = Mt(0x7a4a2a); [-1.3, 1.3].forEach(x => g.add(mesh(new TH.BoxGeometry(.22, 3.6, .22), wood, x, 1.8, 0))); g.add(mesh(new TH.BoxGeometry(3.1, .22, .3), wood, 0, 3.55, 0)); }
  // campana (bonshō): cuerpo, hombro, cúpula, gancho de dragón, franjas, nudos (chi) y asiento de golpe con flor de loto
  const bp = new TH.Group(); bp.position.y = 3.4; g.add(bp); const bell = new TH.Group(); bell.position.y = 1.35 - 3.4; bp.add(bell); // se mece desde el gancho
  const body = mesh(new TH.CylinderGeometry(.62, .7, 1.45, 36, 1, true), Mt(0xa87c46, { metalness: .45, roughness: .32, emissive: 0x1e1405, side: 2 }), 0, .9, 0); bell.add(body);
  bell.add(mesh(new TH.CylinderGeometry(.7, .76, .16, 36), bronze, 0, .1, 0)); const dome = mesh(new TH.SphereGeometry(.62, 28, 10, 0, 6.29, 0, 1.25), bronze, 0, 1.55, 0); dome.scale.y = .45; bell.add(dome); // (antes .scale caía sobre toda la campana y la aplastaba)
  const hook = mesh(new TH.TorusGeometry(.17, .07, 8, 18), bronze, 0, 1.98, 0); bell.add(hook); bell.add(mesh(new TH.CylinderGeometry(.06, .06, .7, 6), Mt(0x5a3a22), 0, 2.45, 0));
  [.32, .95, 1.5].forEach(y => { const t2 = mesh(new TH.TorusGeometry(.66 + (1.5 - y) * .05, .035, 6, 40), bronze, 0, y, 0); t2.rotation.x = Math.PI / 2; bell.add(t2); });
  for (let q = 0; q < 4; q++) { const a = q / 4 * Math.PI * 2 + Math.PI / 4; const bar = mesh(new TH.BoxGeometry(.06, 1.2, .06), bronze, Math.cos(a) * .67, .92, Math.sin(a) * .67); bar.rotation.y = -a; bell.add(bar);
    for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) { const b2 = a + Math.PI / 4 + c * .2; bell.add(mesh(new TH.SphereGeometry(.05, 8, 6), bronze, Math.cos(b2) * .69, 1.38 - r * .13, Math.sin(b2) * .69)); } }
  const seat = mesh(new TH.CylinderGeometry(.15, .15, .04, 16), Mt(0xd9b45a, { metalness: .6, roughness: .3, emissive: 0x3a2a00 }), -.69, .55, 0); seat.rotation.z = Math.PI / 2; bell.add(seat);
  // tronco (shumoku): cuelga de dos cuerdas de una viga corta y se mece paralelo, como columpio. Su punta se detiene justo en el asiento de golpe (nunca atraviesa la campana)
  const HY = 3.44, SY = 1.9, RL = HY - SY, XC = -2.02, HL = .95, wood2 = Mt(0x5a3a22);
  g.add(mesh(new TH.BoxGeometry(2.1, .16, .22), wood2, -1.98, HY + .08, 0)); g.add(mesh(new TH.BoxGeometry(.16, .42, .16), wood2, -2.85, HY + .37, 0));
  const sw = new TH.Group(); g.add(sw); const logMat = Mt(0xc9a06a, { roughness: .62, emissive: 0x000000 });
  const log = mesh(new TH.CylinderGeometry(.2, .2, HL * 2, 20), logMat); log.rotation.z = Math.PI / 2; sw.add(log);
  [-.62, .08, .58].forEach(x => { const w = mesh(new TH.TorusGeometry(.205, .03, 6, 20), Mt(0xe8dcc0)); w.rotation.y = Math.PI / 2; w.position.x = x; sw.add(w); });
  [[HL, 0x7a4c22], [-HL, 0x8a5a2a]].forEach(([x, c]) => { const cap = mesh(new TH.CylinderGeometry(.2, .2, .04, 20), Mt(c, { roughness: .8 })); cap.rotation.z = Math.PI / 2; cap.position.x = x + Math.sign(x) * .02; sw.add(cap); });
  const rope = () => { const r = mesh(new TH.CylinderGeometry(.026, .026, 1, 6), Mt(0xe8dcc0, { roughness: 1 })); g.add(r); return r; };
  const r1 = rope(), r2 = rope(), pull = mesh(new TH.CylinderGeometry(.032, .032, 1, 6), Mt(0xd8304a, { roughness: .9 })); g.add(pull);
  const tas = mesh(new TH.ConeGeometry(.1, .28, 10), Mt(0xd8304a)); g.add(tas);
  const V = (x, y, z = 0) => new TH.Vector3(x, y, z), A1 = V(XC - .6, HY), A2 = V(XC + .6, HY);
  const thC = Math.asin((-.71 - (HL + .04) - XC) / RL); // ángulo exacto del contacto con el asiento (seat en x = -.69)
  const hand = V(-3.3, 1.05, .9); // mano del personaje (local); el juego la ajusta
  const setSw = (th) => { th = Math.min(th, thC); const x = XC + RL * Math.sin(th), y = HY - RL * Math.cos(th); sw.position.set(x, y, 0); sw.rotation.z = 0;
    linkTo(r1, A1, V(x - .6, y + .19)); linkTo(r2, A2, V(x + .6, y + .19)); const back = V(x - HL - .02, y); linkTo(pull, back, hand); tas.position.copy(hand).add(V(0, -.12, 0)); return th; };
  // farolitos: uno por golpe, se encienden con el color de la calificación
  const lamps = []; for (let k = 0; k < 6; k++) { const m = new TH.MeshStandardMaterial({ color: 0xd0392c, roughness: .75, emissive: 0x2a0804 }); const b = mesh(new TH.SphereGeometry(.13, 14, 10), m, -1.25 + k * .5, 3.0, 1.18); b.scale.y = 1.25; g.add(b);
    g.add(mesh(new TH.CylinderGeometry(.006, .006, .2, 4), Mt(0x222222), -1.25 + k * .5, 3.2, 1.18)); lamps.push(m); }
  setSw(0); g.userData = { bell, bp, body, bronze, sw, logMat, setSw, thC, hand, lamps, seat: V(-.72, SY, 0) }; return g; };

// ===================== Campana del templo (ritmo y puntería) =====================
// paisaje del Gong: templo de montaña al atardecer, arces rojos, cordilleras doradas entre nubes y grullas
const paisKane = (st, sc, mx) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null;
  const V = PA.dress(st, sc, 'atardecer', { at: [mx, -20], fuji: [12, 60, 20], parts: [['momiji', { n: 220, box: [mx * 2 + 40, 12, 30], at: [mx, 0, -2] }]], clouds: 10, cloudO: { y: 24 } }); PA.hideFloors(sc); V.ground('musgo', 0x6f8a46, 400, 90);
  V.flock({ n: 9, r: 150, h: 32, a: -.3 }); V.flock({ n: 5, r: 180, h: 44, a: .4, v: .012 }); return V; };
const paisKaneYard = (V, cx) => { const FX2 = G.FZ_FX2;
  V.belt({ kinds: ['momiji', 'momiji', 'pino', 'ginkgo'], n: 10, x0: cx - 18, x1: cx + 16, z0: -16, z1: -8, s0: 4.5, s1: 6.5, skip: (x) => x > cx - 9 && x < cx + 7 });
  V.belt({ kinds: ['cedro', 'momiji', 'cedro'], n: 12, x0: cx - 30, x1: cx + 28, z0: -44, z1: -28, s0: 6, s1: 9, skip: (x) => x > cx - 8 && x < cx + 6 });
  V.belt({ kinds: ['momiji', 'pino'], n: 3, x0: cx - 13, x1: cx - 9, z0: -2, z1: 3, s0: 4, s1: 5.5 }); V.belt({ kinds: ['momiji', 'ginkgo'], n: 3, x0: cx + 8, x1: cx + 12, z0: -3, z1: 2, s0: 4, s1: 5.5 });
  if (FX2) { V.add(FX2.pagoda(5), cx + 12, 0, -30, 1.3, .5); V.add(FX2.hall({ w: 7, d: 4 }), cx - 12, 0, -20, 1, .3); } };

// «¡Gooong!» rehecho (pedido de Mario, 2026-12-18): el tronco cuelga de cuerdas y se detiene en la campana. Tu personaje lo jala hacia atrás y lo suelta;
// un círculo de tu color se cierra sobre el asiento de golpe: toca justo cuando el tronco llega. Ventana corta = ¡PERFECTO!; un pelín antes o después da menos,
// y más lejos, menos todavía. 6 golpes, cada vez más rápidos; los perfectos seguidos suman combo.
const KJ = [[.06, 100, '¡PERFECTO!', '#ffd23a'], [.13, 70, '¡Genial!', '#ffffff'], [.22, 40, 'Bien', '#bfe8ff'], [.34, 15, 'Casi', '#ffc6a0']]; // ventana (s), puntos, texto, color
const kTex = {};
const kRing = (w) => kTex[w] || (kTex[w] = X().canvasTex(256, 256, (g) => { g.lineWidth = w; g.strokeStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; g.beginPath(); g.arc(128, 128, 118 - w / 2, 0, 7); g.stroke(); }));
const kSpr = (map, c, add) => { const TH = T(), s = new TH.Sprite(new TH.SpriteMaterial({ map, color: c, transparent: true, depthWrite: false, depthTest: false, blending: add ? TH.AdditiveBlending : TH.NormalBlending })); s.renderOrder = 20; return s; };
const kPop = (st, at, txt, sub, c, big) => { const TH = T(), w = 900, h = 260, t = X().canvasTex(w, h, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = `900 ${big ? 128 : 104}px system-ui`; g.lineWidth = 22; g.strokeStyle = '#2a1200'; g.strokeText(txt, w / 2, 100); const gr = g.createLinearGradient(0, 40, 0, 160); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillText(txt, w / 2, 100);
    if (sub) { g.font = '800 54px system-ui'; g.lineWidth = 12; g.strokeText(sub, w / 2, 210); g.fillStyle = '#fff'; g.fillText(sub, w / 2, 210); } });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 30; s.position.copy(at); st.s.add(s); const t0 = performance.now(), W0 = big ? 2.9 : 2.3;
  st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1000, pop = k < .14 ? k / .14 * 1.18 : k < .26 ? 1.18 - (k - .14) / .12 * .18 : 1; s.scale.set(W0 * pop, W0 * h / w * pop, 1); s.position.y += dt * .35; s.material.opacity = k < 1.05 ? 1 : 1 - (k - 1.05) / .35; if (k >= 1.4) { t.dispose(); return false; } return true; } }); };
const kGong = (C, f, pw, perfect) => { // bonshō sintetizado: golpe, cuerpo con batido (unari), parciales y cola larga
  const v = .1 + pw * .16, d = 1.6 + pw * 3; K.noise && K.noise(0, .07, .1 + pw * .14, 1700); C.tone(f * .5, 0, .9 + pw, 'sine', v * 1.3, f * .45);
  C.tone(f, 0, d, 'sine', v); C.tone(f * 1.006, 0, d, 'sine', v * .8); C.tone(f * 2, 0, d * .7, 'sine', v * .45); C.tone(f * 2.76, 0, d * .55, 'sine', v * .3); C.tone(f * 3.94, 0, d * .35, 'sine', v * .16); C.tone(f * 5.4, 0, d * .25, 'sine', v * .1);
  if (perfect) { C.tone(f * 8.93, 0, 1.2, 'sine', .05); [0, 7, 12, 16, 19].forEach((s2, k) => C.tone(1319 * Math.pow(2, s2 / 12), .08 + k * .05, .5, 'sine', .035)); } };
const kTok = (C) => { K.noise && K.noise(0, .05, .13, 900); C.tone(190, 0, .14, 'sine', .14, 120); C.tone(380, 0, .06, 'triangle', .04, 300); };

MINI.kane = { noDress: true, n: '¡Gooong!', e: '🔔',
  d: 'Tu personaje jala el tronco y lo suelta contra la gran campana. Un círculo de tu color se va cerrando sobre la campana: toca justo cuando se cierre y el tronco la golpee. Justo a tiempo es ¡PERFECTO! (100 y combo si sigues perfecto); un pelín antes o después da menos, y más lejos, menos todavía. Si tocas muy pronto, ese golpe se pierde. Son 6 golpes y cada uno llega más rápido.',
  how: () => 'Toca cuando el círculo se cierre',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), J = G.FZ_JUICE, st = S0.st, sc = st.newScene('#ff9a6b', '#ffd2a0', '#fff1dc'); st.setScene(sc); const n = S0.pl.length, GAP = 40, NS = 6;
    F.floor(sc, 0x8fae5a, 400); const P = [], size = new TH.Vector2(); const PAIS = paisKane(st, sc, (n - 1) * GAP / 2);
    for (let i = 0; i < n; i++) { const cx = i * GAP, z = 0;
      const yard = mesh(new TH.CircleGeometry(9, 40), Mt(0xd8cdb4, { roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(cx, .02, 0); sc.add(yard);
      for (let k = 0; k < 6; k++) sc.add(mesh(new TH.BoxGeometry(1.1, .06, .8), Mt(0xa9a294), cx - 3.6 - k * 1.05, .05, 1.6 + k * .55));
      if (G.FZ_PARTS.lanternStone) [-1, 1].forEach(sd => { const L = G.FZ_PARTS.lanternStone(1.1); L.position.set(cx + sd * 4.4, 0, 2.4); sc.add(L); });
      if (!PAIS) { for (let k = 0; k < 9; k++) { const a = rnd(Math.PI * .95, Math.PI * 2.05), r = rnd(7, 13), t2 = k % 3 === 2 && G.FZ_PARTS.tree ? G.FZ_PARTS.tree(true, rnd(1.2, 1.7)) : G.FZ_PARTS.pine(rnd(1.4, 2.4)); t2.position.set(cx + Math.cos(a) * r, 0, Math.sin(a) * r - 2); sc.add(t2); }
        const mtn = mesh(new TH.ConeGeometry(16, 11, 7), Mt(0x7c6f9a, { flatShading: true }), cx + rnd(-6, 6), 5.2, -32); sc.add(mtn); } else paisKaneYard(PAIS, cx);
      const tw = bellTower(); tw.position.set(cx + .5, 0, z - 1); sc.add(tw); const U = tw.userData;
      const mon = await C.makeMon(S0.pl[i].c, 1.2); const home = new TH.Vector3(cx - 2.85, 0, z + .75); mon.position.copy(home); mon.rotation.y = 1.05; sc.add(mon);
      const seatW = U.seat.clone().add(tw.position);
      const ring = kSpr(kRing(16), col(i), false), tgt = kSpr(kRing(9), 0xffd23a, false), glow = kSpr(st.glow, 0xffc94a, true); [ring, tgt, glow].forEach(s => { s.position.copy(seatW); s.visible = false; sc.add(s); }); glow.material.opacity = 0;
      const cam = new TH.PerspectiveCamera(50, 1, .1, 400);
      P.push({ tw, U, mon, home, cam, cx, seatW, ring, tgt, glow, th: 0, s: 'wait', t0: rnd(.3, 1.1), k: 0, pts: 0, combo: 0, best: 0, perf: 0, tap: null, res: null, ring2: 0, shake: 0, punch: 0, flash: 0, f: 73 * (1 + i * .045), cpu: G.FZ_CPU(S0.pl[i]), cpuAt: null }); }
    // pantalla dividida: cada humano ve su campana en su lado del iPad; arriba se ve girada hacia él
    const cols = n <= 2 ? 1 : 2, rows = n <= 1 ? 1 : 2, CELLS = n <= 1 ? [[0, 0]] : n <= 2 ? [[1, 0], [0, 0]] : [[1, 0], [0, 1], [1, 1], [0, 0]], cell = [], used = [];
    S0.pl.forEach((q, i) => { if (q.kind === 'human') { const k = used.length; cell[i] = CELLS[k]; used.push(k); } });
    S0.pl.forEach((q, i) => { if (cell[i]) return; const k = n <= 1 ? 0 : CELLS.findIndex((c, j) => !used.includes(j)); used.push(k); cell[i] = n <= 1 ? [0, 0] : CELLS[k]; });
    P.forEach((p, i) => { p.flip = rows > 1 && cell[i][0] === 0 && S0.pl[i].kind === 'human'; });
    const VP = P.map((p, i) => { const [r0, c] = cell[i]; return [c / cols, 1 - (r0 + 1) / rows, 1 / cols, 1 / rows]; });
    st.vpFor = (c) => { const i = S0.pl.findIndex(q => q.c === c); if (i < 0 || !P[i]) return null; const [vx, vy, vw, vh] = VP[i]; return { x: vx, y: 1 - vy - vh, w: vw, h: vh, cam: P[i].cam }; }; const lines = document.createElement('div'); lines.className = 'fz-split'; lines.style.setProperty('--cols', cols); lines.style.setProperty('--rows', rows); lines.innerHTML = P.map((p, i) => `<div style="--c:${C.COLS[i]};grid-row:${cell[i][0] + 1};grid-column:${cell[i][1] + 1}"></div>`).join(''); document.getElementById('fzov').appendChild(lines);
    st.render2 = (r) => { r.getSize(size); r.setScissorTest(true); P.forEach((p, i) => { const [vx, vy, vw, vh] = VP[i], x = vx * size.x, y = vy * size.y, w = vw * size.x, h = vh * size.y; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); p.cam.aspect = w / h; p.cam.fov = (w / h < .8 ? 66 : 47) - p.punch * 7; p.cam.updateProjectionMatrix(); r.render(sc, p.cam); }); r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); };
    const camOf = (p, dt) => { const sh = p.shake > 0 ? p.shake * .12 : 0; p.shake = Math.max(0, p.shake - dt * 3); p.punch = Math.max(0, p.punch - dt * 2.2);
      const pc = p.cam.aspect < .8; const jx = (Math.random() - .5) * sh, jy = (Math.random() - .5) * sh; if (pc) { p.cam.position.set(p.cx - .85 + jx, 2.6 + jy, 7.6); p.cam.lookAt(p.cx - 1.1, 2.05, -1); } else { p.cam.position.set(p.cx + .15 + jx, 2.5 + jy, 6.3); p.cam.lookAt(p.cx - 1.15, 1.8, -1); } if (p.flip) p.cam.rotateZ(Math.PI); };
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const tagOf = (p) => `Golpe ${Math.min(p.k + 1, NS)}/${NS} · ${p.pts}${p.combo > 1 ? ' · combo x' + p.combo : ''}`;
    // reloj propio (para medir el toque con precisión entre cuadros)
    let gt = 0, wall = performance.now(); const now = () => gt + (performance.now() - wall) / 1000;
    const pullT = .75, swingT = (k) => Math.max(.5, 1.12 - k * .1 + rnd(-.06, .06)), holdT = (k) => k < 2 ? rnd(.35, .8) : rnd(.15, 1.15);
    const ease = (u) => 1 - Math.cos(u * Math.PI / 2); // acelera hasta el golpe, como un péndulo soltado
    const voice = (i, m) => { try { J && J.voice && J.voice(i, m); } catch (_) { } };
    const judge = (e) => { const a = Math.abs(e); for (let g = 0; g < KJ.length; g++) if (a <= KJ[g][0]) return g; return -1; };
    // resolver el golpe: calificación, sonido, efectos
    const resolve = (p, i, g, e) => { p.s = 'rebound'; p.t0 = gt; const pw = g < 0 ? 0 : [1, .72, .45, .22][g]; p.pw = pw;
      let pts = g < 0 ? 0 : KJ[g][1]; if (g === 0) { p.combo++; p.perf++; if (p.combo > 1) pts += 25 * (p.combo - 1); } else p.combo = 0; p.best = Math.max(p.best, p.combo); p.pts += pts;
      const lamp = p.U.lamps[p.k]; if (lamp) lamp.emissive.setHex(g === 0 ? 0xffb020 : g === 1 ? 0xfff2d0 : g === 2 ? 0x7fc8ff : g === 3 ? 0xff8a50 : 0x201010), lamp.color.setHex(g < 0 ? 0x3a2a28 : 0xffffff);
      const at = p.seatW.clone().add(new TH.Vector3(.2, 1.25, .6)); const sub = g === 0 ? (p.combo > 1 ? `combo x${p.combo} · +${pts}` : `+${pts}`) : g < 0 ? (e < 0 ? 'muy pronto' : 'muy tarde') : `${e < 0 ? 'un pelín antes' : 'un pelín tarde'} · +${pts}`;
      kPop(st, at, g < 0 ? (e < 0 ? '¡Uy, pronto!' : '¡Tarde!') : KJ[g][2], sub, g < 0 ? '#ff9a8a' : KJ[g][3], g === 0);
      if (g < 0) { kTok(C); voice(i, 'aw'); act(p.mon, 'hurt', .9); p.ring2 = .15; }
      else { kGong(C, p.f, pw, g === 0); p.ring2 = pw; p.shake = 1.6 * pw; p.punch = g === 0 ? 1 : pw * .5; p.flash = pw; const bc = p.U.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, .9, .2));
        if (J) { J.shock(bc, g === 0 ? '#ffe08a' : '#ffffff', 2.4 + pw * 4, 500 + pw * 300); if (g <= 1) setTimeout(() => J.shock(bc, '#fff3c4', 2 + pw * 5, 650), 120); if (g === 0) { setTimeout(() => J.shock(bc, '#ffd23a', 9, 900), 240); J.ground && J.ground(p.tw.position.clone().setY(.08), '#ffe7a0', 5, 700); } }
        st.burst(p.seatW.clone(), g === 0 ? ['#ffd45a', '#ffffff', '#ffb02e', C.COLS[i]] : ['#ffffff', '#ffe7a0'], 10 + Math.round(pw * 30), { spd: 2 + pw * 5, size: .3 + pw * .25, life: 500 + pw * 500 });
        if (g === 0) st.burst(p.U.bp.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, .4, 0)), ['#e5391f', '#f26b1d', '#f7b32b'], 22, { spd: 3.5, size: .35, life: 1400, g: 1.2 });
        act(p.mon, g === 0 ? 'cheer' : 'jump', g === 0 ? 1.6 : .8); if (g === 0) voice(i, 'yay'); }
      p.k++; tg.set(i, tagOf(p)); };
    const hit = (i) => { const p = P[i]; if (!p || p.tap != null) return; if (p.s !== 'hold' && p.s !== 'swing' && p.s !== 'touch') return; const tt = now(), e = tt - p.tI;
      if (e < -KJ[3][0]) { p.tap = tt; p.early = true; p.ring.material.color.setHex(0xff6a5a); C.tone(300, 0, .12, 'triangle', .06, 200); return; } // muy pronto: este golpe se pierde
      p.tap = tt; p.g = judge(e); p.e = e; if (p.s === 'touch') { p.th = p.U.thC; resolve(p, i, p.g, e); } };
    P.forEach((p, i) => { camOf(p, 0); tg.set(i, tagOf(p)); });
    const off = C.pads(S0.pl, 'tap', hit); await C.countdown(); gt = 0; wall = performance.now(); const D = 40, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { dt = Math.min(dt, .05); gt += dt; wall = performance.now(); ck.set(gt);
      P.forEach((p, i) => { const U = p.U, el = gt - p.t0;
        if (p.s === 'wait') { if (el > 0) { p.s = 'pull'; p.t0 = gt; p.thA = p.th; p.thB = -rnd(.62, .78); act(p.mon, 'push', 1); C.tone(70, 0, .5, 'sawtooth', .01, 55); } }
        else if (p.s === 'pull') { const u = Math.min(1, el / pullT), e2 = u * u * (3 - 2 * u); p.th = p.thA + (p.thB - p.thA) * e2; p.mon.position.x = p.home.x - .38 * e2;
          if (u >= 1) { p.s = 'hold'; p.t0 = gt; p.hold = holdT(p.k); p.sw = swingT(p.k); p.tI = gt + p.hold + p.sw; p.tap = null; p.early = false; p.ring.visible = p.tgt.visible = true; p.ring.material.color.setHex(col(i));
            if (p.cpu) { const sd = [.15, .085, .045][Math.max(0, Math.min(2, p.cpu - 1))]; p.cpuAt = p.tI + gauss() * sd * 1.6 + rnd(-.01, .01); } } }
        else if (p.s === 'hold') { p.th = p.thB + Math.sin(gt * 40) * .006; if (el >= p.hold) { p.s = 'swing'; p.t0 = gt; K.noise && K.noise(0, p.sw * .9, .025, 500); } }
        else if (p.s === 'swing') { const u = Math.min(1, el / p.sw); p.th = p.thB + (U.thC - p.thB) * ease(u); p.mon.position.x = p.home.x - .38 + .62 * Math.min(1, u * 1.6);
          if (u >= 1) { p.th = U.thC; if (p.tap != null && !p.early) resolve(p, i, p.g, p.e); else if (p.early) resolve(p, i, -1, -1); else { p.s = 'touch'; p.t0 = gt; kTok(C); p.shake = .2; } } }
        else if (p.s === 'touch') { p.th = U.thC; if (gt - p.tI > KJ[3][0]) resolve(p, i, -1, 1); }
        else if (p.s === 'rebound') { const tau = el, B = .12 + p.pw * .42; p.th = Math.exp(-2 * tau) * (U.thC * Math.cos(3.2 * tau) - B * Math.sin(3.2 * tau)); // rebota y se calma sin volver a pasar la campana p.mon.position.x += (p.home.x - p.mon.position.x) * Math.min(1, dt * 3);
          if (tau > .25) p.ring.visible = p.tgt.visible = false;
          if (tau > 1.25) { if (p.k >= NS) { p.s = 'done'; p.th *= .9; } else { p.s = 'pull'; p.t0 = gt; p.thA = p.th; p.thB = -rnd(.6, .8) - p.k * .02; act(p.mon, 'push', 1); } } }
        else if (p.s === 'done') { p.th *= Math.pow(.2, dt); p.mon.position.x += (p.home.x - p.mon.position.x) * Math.min(1, dt * 3); }
        // tronco, cuerda y mano del personaje
        const hw = p.mon.position.clone().add(new TH.Vector3(Math.sin(p.mon.rotation.y) * .45, .78, Math.cos(p.mon.rotation.y) * .45)).sub(p.tw.position); U.hand.copy(hw); U.setSw(p.th);
        // anillo que se cierra: grande y tenue al jalar, se cierra exacto en el instante del golpe
        if (p.ring.visible) { const left = p.tI - gt, span = p.hold + p.sw, u = Math.max(0, Math.min(1, 1 - left / span)), r = .5 + 3.1 * (1 - u); p.ring.scale.set(r, r, 1); p.ring.material.opacity = p.early ? .35 : .35 + .65 * u;
          const near = Math.abs(left) < KJ[0][0]; p.tgt.scale.setScalar(near ? .62 : .5); p.tgt.material.color.setHex(near ? 0xffffff : 0xffd23a); }
        // campana: se mece desde el gancho, vibra y brilla con la fuerza del golpe
        if (p.s === 'rebound' || p.s === 'done') { const tau = gt - p.tI; const a = p.ring2 * Math.exp(-1.4 * Math.max(0, tau)); U.bp.rotation.z = .06 * a * Math.sin(Math.max(0, tau) * 7.5); U.bell.scale.set(1 + .012 * a * Math.sin(tau * 60), 1, 1 + .012 * a * Math.cos(tau * 60)); }
        p.flash = Math.max(0, p.flash - dt * 1.6); const fl = p.flash * p.flash; U.bronze.emissive.setRGB(.12 + fl * .3, .08 + fl * .2, .02 + fl * .04); U.body.material.emissive.copy(U.bronze.emissive);
        p.glow.visible = p.flash > .01; p.glow.material.opacity = p.flash * .9; p.glow.scale.setScalar(2 + (1 - p.flash) * 3);
        U.logMat.emissive.setHex(p.s === 'swing' && p.tI - gt < KJ[0][0] * 2 ? 0x3a2600 : 0x000000);
        if (p.cpu && p.cpuAt != null && gt >= p.cpuAt) { p.cpuAt = null; hit(i); }
        camOf(p, dt); });
      tg.place(P.map(p => p.cam), VP); return gt >= D || P.every(p => p.s === 'done'); });
    off(); ck.rm(); P.forEach(p => { p.ring.visible = p.tgt.visible = false; });
    const order = F.rankBy(n, i => P[i].pts); const w = P[order[0]]; act(w.mon, 'dance', 3); w.punch = .6; st.confetti && st.confetti(w.mon.position.clone().setY(3.5), 60);
    P.forEach((p, i) => tg.set(i, `${p.pts} pts${p.perf ? ' · ' + p.perf + ' perfectos' : ''}`)); tg.place(P.map(p => p.cam), VP);
    const t1 = performance.now(); await F.runLoop(st, () => { P.forEach(p => camOf(p, .016)); tg.place(P.map(p => p.cam), VP); return performance.now() - t1 > 1800; });
    tg.rm(); lines.remove(); st.render2 = null; st.vpFor = null; return F.rankBy(n, i => P[i].pts);
  } };

// ===================== Temizu: purificación con el cucharón (dos toques) =====================
const basin = () => { const TH = T(), g = new TH.Group(), stone = Mt(0x8e8a80, { roughness: .9 });
  g.add(mesh(new TH.BoxGeometry(1.8, .9, 1), stone, 0, .45, 0)); const wat = mesh(new TH.BoxGeometry(1.55, .05, .75), Mt(0x5ab8e8, { roughness: .05, metalness: .2, transparent: true, opacity: .85 }), 0, .88, 0); g.add(wat);
  const sp = mesh(new TH.CylinderGeometry(.07, .07, 1.2, 8), Mt(0x7fae4a)); sp.rotation.z = Math.PI / 2.6; sp.position.set(.6, 1.35, -.2); g.add(sp);
  const lad = new TH.Group(); const cup = mesh(new TH.CylinderGeometry(.18, .15, .22, 12, 1, true), Mt(0xd8b884, { side: 2 })); lad.add(cup); const water = mesh(new TH.CircleGeometry(.17, 12), Mt(0x5ab8e8)); water.rotation.x = -Math.PI / 2; water.position.y = .06; lad.add(water);
  const hd = mesh(new TH.CylinderGeometry(.025, .025, 1.1, 6), Mt(0xd8b884)); hd.rotation.z = Math.PI / 2; hd.position.x = .6; lad.add(hd); lad.position.set(-.4, 1.5, .8); g.add(lad);
  const meter = new TH.Group(); const tube = mesh(new TH.CylinderGeometry(.16, .16, 2, 12, 1, true), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, side: 2 })); tube.position.y = 1; meter.add(tube);
  const zone = mesh(new TH.CylinderGeometry(.18, .18, 1, 12, 1, true), new TH.MeshBasicMaterial({ color: 0x3cc47c, transparent: true, opacity: .55, side: 2 })); meter.add(zone);
  const fill = mesh(new TH.CylinderGeometry(.13, .13, 1, 12), new TH.MeshBasicMaterial({ color: 0x3d8bff })); fill.scale.y = .001; meter.add(fill); meter.position.set(1.35, .2, .5); g.add(meter);
  g.userData = { lad, water, zone, fill }; return g; };
const STEPS = [['🤚', 'Mano izquierda', .55, .78], ['✋', 'Mano derecha', .5, .72], ['👄', 'Boca', .4, .56]];
// paisaje: mañana de primavera en un santuario de montaña (sakura, cedros, linternas de piedra, estanque y Fuji entre la bruma)
const paisTemizu = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return; const TH = T(), FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'manana', { fuji: [6, 32, 22], rh: .55, parts: [['petalos', { n: 140, box: [36, 12, 26], at: [0, 0, -4] }]], clouds: 8 }); PA.hideFloors(sc);
  V.ground('musgo', 0x7aa45a, 300, 70); V.patch('grava', 0xd6ccb6, w + 8, 12, 0, .5, 4); V.path(0, -5.6, -17);
  V.belt({ kinds: ['sakura', 'sakura', 'momiji', 'pino'], n: 12, z0: -16, z1: -11, s0: 4.5, s1: 6.5, skip: (x) => Math.abs(x) < 7 });
  V.belt({ kinds: ['cedro', 'sakura', 'cedro', 'pino'], n: 16, z0: -34, z1: -24, s0: 6, s1: 9, skip: (x) => Math.abs(x) < 9 });
  V.belt({ kinds: ['cedro', 'cedro', 'sakura'], n: 26, z0: -70, z1: -45, s0: 7, s1: 11, wide: 1.2 });
  if (FX2) { const pg = FX2.pagoda(5); V.add(pg, -17, 0, -32, 1.4, .4); const hall = FX2.hall({ w: 9, d: 5 }); V.add(hall, 0, 0, -21, 1.1); [-2.4, 2.4].forEach(x => V.add(G.FZ_PARTS.lanternStone(1.3), x, 0, -12)); }
  V.flock({ n: 7, r: 170, h: 40 }); };

MINI.temizu = { noDress: true, n: 'Agua Pura', e: '🫗', d: 'Purifícate como en el templo: mano izquierda, mano derecha y boca. Toca una vez para echar agua con el cucharón y otra vez para parar cuando el agua llegue a la zona verde. ¡Si te pasas, se derrama!', how: () => '👆 Toca para echar · 👆 toca para parar',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e6f6ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 4;
    F.floor(sc, 0xd9cdb0, 120); const tor = G.FZ_PARTS.torii(1.6, 0xe03a2a); tor.position.set(0, 0, -9); sc.add(tor);
    paisTemizu(st, sc, n * W);
    const roofG = false && G.FZ_PARTS.roof ? G.FZ_PARTS.roof(Math.max(6, n * W + 1), 3, 1.2, 0x3a3a3a) : null; if (roofG) { roofG.position.set(0, 3.6, -.3); sc.add(roofG); [-1, 1].forEach(s => sc.add(mesh(new TH.BoxGeometry(.25, 3.6, .25), Mt(0x8a5a2a), s * (Math.max(6, n * W + 1) / 2 - .3), 1.8, -.3))); }
    const g2 = F.grid2(st, n); const P = []; for (let i = 0; i < n; i++) { const [x, z0] = F.slot(st, i, n, W, 4.6); const z = g2 ? z0 : 0; const b = basin(); b.position.set(x, 0, z - .6); sc.add(b);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x - .6, 0, z + 1.2); sc.add(mon);
      P.push({ b, mon, step: 0, lvl: 0, pour: false, spd: 0, pts: 0, done: false, cpu: G.FZ_CPU(S0.pl[i]), aim: 0 }); }
    const cam = F.camFor(st, n, W, 5.5); st.look(new TH.Vector3(0, 1, g2 ? .4 : 0), g2 ? 8.5 : cam.d, g2 ? 5.5 : 3.4); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const setStep = (i) => { const p = P[i], s = STEPS[p.step]; p.lvl = 0; p.pour = false; p.spd = .34 + p.step * .1 + rnd(0, .06); const z = p.b.userData.zone; z.scale.y = (s[3] - s[2]) * 2; z.position.y = .2 + (s[2] + s[3]); p.b.userData.fill.scale.y = .001; tg.set(i, `${s[0]} ${s[1]}`); p.aim = (s[2] + s[3]) / 2 + gauss() * .09; };
    const score = (i) => { const p = P[i], s = STEPS[p.step]; let g = 0, msg; if (p.lvl > 1) { msg = '💦 ¡Se derramó!'; C.sfx.lose(); } else if (p.lvl >= s[2] && p.lvl <= s[3]) { g = 3; msg = '🌟 ¡Perfecto!'; C.sfx.coin(2); X().act && X().act(p.mon, 'cheer', 1.2); } else { const d = p.lvl < s[2] ? s[2] - p.lvl : p.lvl - s[3]; g = d < .1 ? 2 : d < .22 ? 1 : 0; msg = g ? (p.lvl < s[2] ? '💧 Poquita' : '💧 Mucha') : '😅 Casi'; if (g) C.sfx.coin(1); }
      p.pts += g; tg.set(i, `${msg} · ${p.pts}`); st.burst(p.mon.position.clone().setY(1.3), ['#7ad0ff', '#ffffff'], 12 + g * 6, { spd: 2 }); p.step++; if (p.step >= STEPS.length) { p.done = true; setTimeout(() => tg.set(i, `✨ ${p.pts} pts`), 900); } else setTimeout(() => setStep(i), 900); };
    const tap = (i) => { const p = P[i]; if (p.done || p.lvl === -1) return; if (!p.pour && p.lvl === 0) { p.pour = true; C.tone(500, 0, .08, 'sine', .05); } else if (p.pour) { p.pour = false; const l = p.lvl; p.lvl = -1; p.lvl = l; p.stopT = 1; score(i); } };
    P.forEach((p, i) => setStep(i)); const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); const D = 34, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { const u = p.b.userData; if (p.pour) { p.lvl += p.spd * dt; u.fill.scale.y = Math.min(2, p.lvl * 2); u.fill.position.y = .2 + Math.min(2, p.lvl * 2) / 2; u.lad.rotation.z = Math.min(1.1, u.lad.rotation.z + dt * 4);
          if (Math.random() < .5) st.burst(u.lad.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, -.1, 0)), '#7ad0ff', 2, { spd: .6, g: 8, size: .25 });
          if (p.lvl > 1.02) { p.pour = false; score(i); } else if (p.cpu && p.lvl >= p.aim) tap(i); }
        else { u.lad.rotation.z *= .9; if (p.cpu && !p.done && p.lvl === 0 && !p.pour) { p.wt = (p.wt || 0) + dt; if (p.wt > .8) { p.wt = 0; tap(i); } } } });
      tg.place(); return t >= D || P.every(p => p.done); });
    off(); ck.rm(); await sleep(1300); P.forEach((p, i) => tg.set(i, `✨ ${p.pts} pts`)); tg.place(); await sleep(900); tg.rm(); return F.rankBy(n, i => P[i].pts * 10 + (P[i].step));
  } };

// ===================== Humo de la suerte (incienso del jōkōro) =====================
const burner = () => { const TH = T(), g = new TH.Group(), br = Mt(0xa8843e, { metalness: .55, roughness: .35, emissive: 0x2a1a00 });
  const bowl = mesh(new TH.SphereGeometry(1.3, 24, 12, 0, 6.3, Math.PI / 2, Math.PI / 2), br); bowl.position.y = 1.7; g.add(bowl); { const tr = mesh(new TH.TorusGeometry(1.3, .08, 8, 32), br, 0, 1.7, 0); tr.rotation.x = Math.PI / 2; g.add(tr); }
  [0, 2.1, 4.2].forEach(a => g.add(mesh(new TH.CylinderGeometry(.1, .14, 1.2, 8), br, Math.cos(a) * .8, .6, Math.sin(a) * .8)));
  const ash = mesh(new TH.CircleGeometry(1.2, 24), Mt(0xd9d0c0)); ash.rotation.x = -Math.PI / 2; ash.position.y = 1.62; g.add(ash);
  for (let k = 0; k < 14; k++) { const a = rnd(0, 6.28), r = rnd(.1, 1); const s = mesh(new TH.CylinderGeometry(.015, .015, .7, 4), Mt(0x8a5a2a), Math.cos(a) * r, 1.95, Math.sin(a) * r); s.rotation.z = rnd(-.2, .2); g.add(s); s.add(mesh(new TH.SphereGeometry(.03, 6, 4), Mt(0xff5a1a, { emissive: 0xff3a00, emissiveIntensity: 1 }), 0, .36, 0)); }
  [-1, 1].forEach(s => g.add(mesh(new TH.BoxGeometry(.12, 2.4, .12), br, s * 1.25, 2.6, 0))); const rf = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(2.6, 2.6, .9, 0x3a3228) : null; if (rf) { rf.position.y = 3.8; g.add(rf); }
  return g; };
// controles del humo: palanca + ⤴️ saltar (en el aire = ⬇️ aplastar) + 👊 pegar. En el control físico: ✕/A salta, ○/B pega
const smokePads = (players, onStick, onJump, onHit) => {
  const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']], jb = {}, hb = {};
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-spad ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<div class="fz-pad stick"><div class="knob"><img src="${C.img(players[i].c)}" alt=""></div></div><div class="fz-sbtns"><button class="fz-spush fz-jump"><b>⤴️</b><small>Salta · en el aire ⬇️</small></button><button class="fz-sdodge fz-hit"><b>👊</b><small>Pega</small></button></div>`; box.appendChild(el);
    const sk = el.querySelector('.stick'), knob = el.querySelector('.knob'); let id = null, c0 = null; const RR = 46;
    const mv = (e) => { if (e.pointerId !== id || !c0) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > RR) { dx *= RR / l; dy *= RR / l; } knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; const m = Math.min(1, l / RR), kk = m < .1 ? 0 : (m - .1) / .9 / (m || 1); onStick(i, dx / RR * kk, dy / RR * kk); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; c0 = null; knob.classList.remove('on'); sk.classList.remove('on'); knob.style.transform = ''; onStick(i, 0, 0); };
    sk.addEventListener('pointerdown', (e) => { if (id != null && id !== e.pointerId) return; e.preventDefault(); id = e.pointerId; try { sk.setPointerCapture(id); } catch (_) { } const r = sk.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; knob.classList.add('on'); sk.classList.add('on'); mv(e); });
    sk.addEventListener('pointermove', mv); sk.addEventListener('pointerup', up); sk.addEventListener('pointercancel', up); sk.addEventListener('lostpointercapture', up); addEventListener('pointermove', mv); addEventListener('pointerup', up); box._wl = (box._wl || []).concat([mv, up]);
    const tapB = (b, f) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); f(i); });
    jb[i] = el.querySelector('.fz-jump'); hb[i] = el.querySelector('.fz-hit'); tapB(jb[i], onJump); tapB(hb[i], onHit); });
  // teclado: flechas + espacio (salta) + Shift (pega) para el 1.º; WASD + Enter + Q para el 2.º
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (e.type === 'keydown' && !e.repeat) { if (e.key === ' ' && hs[0] != null) onJump(hs[0]); if (e.key === 'Shift' && hs[0] != null) onHit(hs[0]); if (e.key === 'Enter' && hs[1] != null) onJump(hs[1]); if (e.key === 'q' && hs[1] != null) onHit(hs[1]); }
    const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); if (/Arrow/.test(e.key) && hs[0] != null) onStick(hs[0], ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); if (/^[wasd]$/.test(e.key) && hs[1] != null) onStick(hs[1], ax('a', 'd'), ax('w', 's')); };
  addEventListener('keydown', kd); addEventListener('keyup', kd); document.getElementById('fzov').appendChild(box);
  return { air: (i, on) => { const b = jb[i]; if (b) { b.classList.toggle('air', on); b.querySelector('b').textContent = on ? '⬇️' : '⤴️'; } }, cd: (i, k) => { const b = hb[i]; if (b) { b.style.setProperty('--cd', Math.round(k * 360) + 'deg'); b.classList.toggle('wait', k < 1); } },
    off: () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); const w = box._wl || []; for (let k = 0; k < w.length; k += 2) { removeEventListener('pointermove', w[k]); removeEventListener('pointerup', w[k + 1]); } } };
};
const starTex = () => X().canvasTex(64, 64, (c) => { c.translate(32, 32); c.fillStyle = '#ffe14a'; c.strokeStyle = '#b8860b'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 12 : 28, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); });
// paisaje del Humo de la Suerte: gran templo de tarde dorada, ginkgos y arces, grava rastrillada, estanque y montañas
const paisIncienso = (st, sc, R) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'dia', { fuji: [-14, 30, 20], rh: .7, tune: { sun: [35, 32], hor: 0xfbe9cf, haze: 0xe6e2d6 }, parts: [['ginkgo', { n: 160, box: [36, 12, 30], at: [0, 0, 0] }]], clouds: 8 }); PA.hideFloors(sc);
  V.ground('musgo', 0x6f9448, 300, 80); V.patch('grava', 0xd9d0bd, R * 2 + 9, R * 2 + 9, 0, 0, 5);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2 + rnd(-.06, .06), r = R + rnd(3, 6.5), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > R - 1 || (Math.abs(x) < 6 && z < 0)) continue; V.tree(['ginkgo', 'momiji', 'pino', 'ginkgo', 'sakura'][k % 5], x, z, rnd(5, 7)); }
  V.belt({ kinds: ['cedro', 'ginkgo', 'cedro', 'momiji'], n: 22, z0: -40, z1: -24, s0: 7, s1: 11, wide: 1.2, skip: (x) => Math.abs(x) < 7 });
  if (FX2) { V.add(FX2.pagoda(5), 15, 0, -20, 1.3, -.4); V.add(FX2.gate({ w: 5 }), 0, 0, R + 6, 1, Math.PI); }
  V.flock({ n: 7, r: 140, h: 34 }); };

MINI.incienso = { noDress: true, noFace: true, n: 'Humo de la Suerte', e: '🪔', d: 'En el templo, el humo del incienso trae buena suerte. La nube de humo se pasea por la plaza: muévete con tu palanca y quédate dentro del humo el mayor tiempo posible. 👊 Pega para sacar a los demás del humo, ⤴️ salta para esquivar, y si vuelves a tocar en el aire ⬇️ ¡caes aplastando a los que estén cerca! La nube se hace más pequeña.', how: () => '🕹️ Sigue el humo · 👊 Pega · ⤴️ Salta (en el aire ⬇️ aplasta)',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#3aa8ff', '#bfe6ff', '#fff1d0'); st.setScene(sc); const n = S0.pl.length, R = 7, Y0 = .3, GR = 22;
    F.floor(sc, 0x5cc23a, 120); const ptx = C.canvasTex(256, 256, (g) => { g.fillStyle = '#ead9b0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#cdb98a'; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); }); ptx.wrapS = ptx.wrapT = TH.RepeatWrapping; ptx.repeat.set(4, 4);
    const plaza = mesh(new TH.CylinderGeometry(R + .4, R + .6, .3, 48), new TH.MeshStandardMaterial({ map: ptx, roughness: .95 }), 0, .15, 0); sc.add(plaza); const edge = mesh(new TH.TorusGeometry(R + .45, .12, 6, 64), Mt(0xd42a1e), 0, .3, 0); edge.rotation.x = Math.PI / 2; sc.add(edge);
    const FX2 = G.FZ_FX2; const hall = FX2 && FX2.hall ? FX2.hall({ w: 7, d: 4, post: 0xe0261e, roof: 0x2c3e66, shachi: true }) : G.FZ_PARTS.hall ? G.FZ_PARTS.hall(8, 4) : null; if (hall) { hall.position.set(0, 0, -R - 5); sc.add(hall); }
    if (FX2 && FX2.sakura) for (const [x, z] of [[-11, -6], [11, -7], [-13, 3], [13, 2]]) { const tr = FX2.sakura(); tr.position.set(x, 0, z); tr.scale.setScalar(1.5); sc.add(tr); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, l = G.FZ_PARTS.lanternStone(1.1); l.position.set(Math.cos(a) * (R + 1.4), 0, Math.sin(a) * (R + 1.4)); sc.add(l); }
    const bu = burner(); bu.scale.setScalar(.8); sc.add(bu); paisIncienso(st, sc, R);
    const cloud = new TH.Group(); sc.add(cloud); const puffs = []; for (let k = 0; k < 16; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .55, depthWrite: false })); s.userData = { a: rnd(0, 6.28), r: rnd(0, 1), y: rnd(.4, 2.6), sp: rnd(.4, 1) }; cloud.add(s); puffs.push(s); }
    const ring = mesh(new TH.RingGeometry(.95, 1, 40), new TH.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .8 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .33; cloud.add(ring);
    const stx = starTex(), P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(Math.cos(a) * 5, Y0, Math.sin(a) * 5); sc.add(mon);
      const rg = mesh(new TH.RingGeometry(.5, .66, 24), new TH.MeshBasicMaterial({ color: col(i), transparent: true })); rg.rotation.x = -Math.PI / 2; rg.position.set(mon.position.x, Y0 + .02, mon.position.z); sc.add(rg); // sombra de color en el piso (se queda abajo al saltar)
      const stars = new TH.Group(); for (let k = 0; k < 3; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: stx, transparent: true, depthWrite: false })); s.scale.setScalar(.32); stars.add(s); } stars.visible = false; sc.add(stars);
      P.push({ mon, rg, stars, s0: mon.scale.x, in: [0, 0], v: new TH.Vector3(), kb: new TH.Vector3(), y: 0, vy: 0, slam: false, stun: 0, cd: 0, sq: 0, luck: 0, cpu: G.FZ_CPU(S0.pl[i]), lag: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'b', rnd(.25, .5)), seen: new TH.Vector3(), aggr: rnd(.35, .8), think: 0 }); }
    // cámara que mete toda la plaza según la forma de la pantalla
    const a0 = (st.cam && st.cam.aspect) || 1.4, tv = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), need = Math.max((R + 1) / (tv * a0), (R + 1.5) / tv * .8);
    st.look(new TH.Vector3(0, 0, .6), need * .7 / (st.portrait ? 1.3 : 1), need * .82 / (st.portrait ? 1.25 : 1)); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let go = false; const V3 = () => new TH.Vector3();
    const flat = (p, q) => Math.hypot(p.mon.position.x - q.mon.position.x, p.mon.position.z - q.mon.position.z);
    const knock = (q, fx, fz, pow, stun) => { const d = Math.hypot(fx, fz) || 1; q.kb.set(fx / d * pow, 0, fz / d * pow); q.stun = Math.max(q.stun, stun); q.vy = Math.max(q.vy, 3); const AN = G.FZ_ANIM; if (AN && AN.dizzy && q.mon.userData.has && q.mon.userData.has('hurt')) { act(q.mon, stun > 1 ? 'fall' : 'hurt', .5); clearTimeout(q.dzT); q.dzT = setTimeout(() => go && AN.dizzy(q.mon, Math.max(.6, q.stun)), stun > 1 ? 900 : 380); } else act(q.mon, 'fall', stun + .4); };
    const jump = (i) => { const p = P[i]; if (!go || p.stun > 0) return; if (p.y <= .001) { p.vy = 7.5; act(p.mon, 'jump', .9); C.tone(420, 0, .12, 'sine', .05, 700); pads.air(i, true); }
      else if (!p.slam && p.y > .25) { p.slam = true; p.vy = -16; C.tone(700, 0, .15, 'sawtooth', .04, 200); } };
    const hit = (i) => { const p = P[i]; if (!go || p.stun > 0 || p.cd > 0) return; p.cd = .9; let best = null, bd = 1.5; P.forEach((q, j) => { if (j === i || q.y > 1) return; const d = flat(p, q); if (d < bd) { bd = d; best = q; } });
      const fx = best ? best.mon.position.x - p.mon.position.x : Math.sin(p.mon.rotation.y), fz = best ? best.mon.position.z - p.mon.position.z : Math.cos(p.mon.rotation.y); p.mon.rotation.y = Math.atan2(fx, fz); p.v.x += fx * 3; p.v.z += fz * 3;
      act(p.mon, p.mon.userData.has && p.mon.userData.has('punch') ? 'punch' : 'cheer', .6); C.tone(260, 0, .1, 'square', .05, 120);
      if (best) { knock(best, fx, fz, 9, .6); const at = best.mon.position.clone().setY(best.mon.position.y + 1); st.burst(at, ['#ffd23a', '#ffffff', '#ff7a3a'], 16, { spd: 4, size: .35 }); FM5 && FM5.pop ? FM5.pop(st, at.clone().setY(at.y + .6), '¡PAF!', '#ffd23a') : 0; C.sfx.bump && C.sfx.bump(); } };
    const FM5 = G.FZM5; const pads = smokePads(S0.pl, (i, x, y) => { P[i].in = [x, y]; }, jump, hit);
    let ca = rnd(0, 6.28), cr = 3.5, cv = 1, turn = 0; const cpos = new TH.Vector3(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos);
    await C.countdown(); go = true; const D = 30, ck = F.clock(D); let chimeT = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); const rad = 2.1 - t / D * .9; turn -= dt; if (turn <= 0) { turn = rnd(1.5, 3.2); cv = (Math.random() < .5 ? -1 : 1) * rnd(.35, .6) * (1 + t / D * .5); }
      ca += cv * dt / Math.max(1.5, cr) * 2.2; cr += (Math.sin(t * .7) * 1.6 + 3.8 - cr) * dt * .5; cpos.set(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos); ring.scale.setScalar(rad);
      puffs.forEach(s => { const u = s.userData; u.a += dt * u.sp; u.y += dt * .5; if (u.y > 2.8) u.y = .4; s.position.set(Math.cos(u.a) * u.r * rad * .8, u.y, Math.sin(u.a) * u.r * rad * .8); s.scale.setScalar(rad * (1 + u.y * .25)); s.material.opacity = .55 * (1 - (u.y - .4) / 2.6) + .1; });
      const inC = (p) => Math.hypot(p.mon.position.x - cpos.x, p.mon.position.z - cpos.z) < rad;
      P.forEach((p, i) => { p.cd = Math.max(0, p.cd - dt); pads.cd(i, 1 - p.cd / .9); if (p.stun > 0) p.stun -= dt;
        if (p.cpu && p.stun <= 0) { p.seen.lerp(cpos, Math.min(1, dt / p.lag)); const d = p.seen.clone().sub(p.mon.position); d.y = 0; const l = d.length(); p.in = l > .4 ? [d.x / l * .85, d.z / l * .85] : [0, 0];
          p.think -= dt; if (p.think <= 0) { p.think = rnd(.35, .8); const near = P.filter((q, j) => j !== i && q.stun <= 0 && flat(p, q) < 1.3); const inside = inC(p);
            if (near.length && p.cd <= 0 && Math.random() < p.aggr * (inside ? .9 : .5)) hit(i);
            else if (p.y <= 0 && P.some((q, j) => j !== i && flat(p, q) < 2.2) && Math.random() < p.aggr * .3) { jump(i); p.slamAt = t + rnd(.35, .55); } } // salta para aplastar
          if (p.slamAt && t >= p.slamAt) { p.slamAt = 0; jump(i); } }
        const ctl = p.stun > 0 ? 0 : 1; p.v.x += (p.in[0] * 5.5 * ctl - p.v.x) * Math.min(1, dt * 7); p.v.z += (p.in[1] * 5.5 * ctl - p.v.z) * Math.min(1, dt * 7);
        p.mon.position.x += (p.v.x + p.kb.x) * dt; p.mon.position.z += (p.v.z + p.kb.z) * dt; p.kb.multiplyScalar(Math.pow(.02, dt));
        // salto y caída
        if (p.y > 0 || p.vy > 0) { p.vy -= GR * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; pads.air(i, false); const was = p.slam; p.slam = false; p.vy = 0;
            if (was) { C.tone(90, 0, .35, 'triangle', .14, 50); st.burst(p.mon.position.clone().setY(Y0 + .2), ['#e6cd98', '#fff3d6', '#c9a46a'], 26, { spd: 5, size: .5, g: 4 }); const sw = mesh(new TH.RingGeometry(.3, .5, 32), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: 2 })); sw.rotation.x = -Math.PI / 2; sw.position.copy(p.mon.position).setY(Y0 + .05); sc.add(sw); const t0 = performance.now(); st.fx.push({ obj: sw, upd: (now) => { const k = (now - t0) / 450; sw.scale.setScalar(1 + k * 4); sw.material.opacity = 1 - k; return k < 1; } });
              P.forEach((q, j) => { if (j === i || q.y > .6) return; const d = flat(p, q); if (d < 1.8) { knock(q, q.mon.position.x - p.mon.position.x, q.mon.position.z - p.mon.position.z, 7, 1.3); q.sq = 1; G.FZ_ANIM && G.FZ_ANIM.squash && G.FZ_ANIM.squash(q.mon, .55); if (FM5 && FM5.pop) FM5.pop(st, q.mon.position.clone().setY(2.2), '¡PLAF!', '#ff9a3a'); } }); }
            else C.tone(200, 0, .06, 'sine', .03); } }
        p.mon.position.y = Y0 + p.y;
        P.forEach((q, j) => { if (j === i || Math.abs(p.y - q.y) > .8) return; const dx = p.mon.position.x - q.mon.position.x, dz = p.mon.position.z - q.mon.position.z, d = Math.hypot(dx, dz); if (d < .9 && d > 0) { p.mon.position.x += dx / d * (.9 - d) * .5; p.mon.position.z += dz / d * (.9 - d) * .5; } });
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (r < 1.3) { p.mon.position.x *= 1.3 / r; p.mon.position.z *= 1.3 / r; }
        if (p.stun <= 0 && Math.hypot(p.v.x, p.v.z) > .5) C.turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt);
        // aplastado: se queda chato un momento; mareado: estrellitas que giran
        p.sq = Math.max(0, p.sq - dt * 1.2); const NEW = !!(G.FZ_ANIM && G.FZ_ANIM.squash), sy = NEW ? 1 : 1 - p.sq * .55; if (!NEW) p.mon.scale.set(p.s0 * (1 + p.sq * .35), p.s0 * sy, p.s0 * (1 + p.sq * .35)); // con FZ_ANIM: aplastado con rebote y mareo propios
        p.rg.position.set(p.mon.position.x, Y0 + .02, p.mon.position.z); p.rg.scale.setScalar(1 - Math.min(.5, p.y * .15)); p.rg.material.opacity = 1 - Math.min(.6, p.y * .2);
        p.stars.visible = p.stun > 0 && !NEW; if (p.stars.visible) { p.stars.position.copy(p.mon.position).setY(p.mon.position.y + 1.6 * sy); p.stars.children.forEach((s, k) => { const a = t * 6 + k * 2.09; s.position.set(Math.cos(a) * .4, Math.sin(t * 9 + k) * .05, Math.sin(a) * .4); }); }
        const inside = inC(p); if (inside) { p.luck += dt; p.mon.userData.hitK = .08; } tg.set(i, `${p.stun > 0 ? '💫' : inside ? '✨' : '🌫️'} ${Math.floor(p.luck * 10)}`); });
      chimeT -= dt; if (chimeT <= 0) { chimeT = .5; if (P.some(p => inC(p))) C.tone(1200 + ri(4) * 200, 0, .25, 'sine', .025); }
      tg.place(); return t >= D; });
    go = false; pads.off(); ck.rm(); P.forEach((p, i) => { p.stars.visible = false; p.mon.scale.setScalar(p.s0); p.mon.position.y = Y0; tg.set(i, `✨ ${Math.floor(p.luck * 10)}`); }); tg.place(); await sleep(1300); tg.rm(); return F.rankBy(n, i => P[i].luck);
  } };

const NM = { kane: '¡Gooong!', temizu: 'Agua Pura', incienso: 'Humo de la Suerte' }; Object.keys(NM).forEach(k => { if (MINI[k]) MINI[k].n = NM[k]; });
})();
