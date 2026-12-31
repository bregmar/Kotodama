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
// Mira fija con cuatro muescas y aro móvil del jugador. Dos texturas compartidas por partida.
const kRing = (target) => kTex[target] || (kTex[target] = X().canvasTex(256, 256, g => {
  g.translate(128, 128);
  const circle = (r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  const ink = '#28152c';
  if (target) {
    circle(92, 26, ink); circle(92, 14, '#fff');
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-22, -120); g.lineTo(0, -62); g.lineTo(22, -120); g.closePath();
      g.lineWidth = 10; g.strokeStyle = ink; g.stroke(); g.fillStyle = '#fff'; g.fill();
    }
    circle(12, 20, ink); circle(12, 10, '#fff');
  } else {
    circle(92, 24, ink); circle(92, 15, '#fff');
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2); g.fillStyle = ink; g.fillRect(-11, -122, 22, 35);
      g.fillStyle = '#fff'; g.fillRect(-6, -117, 12, 30);
    }
  }
}));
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

MINI.kane = { noDress: true, n: '¡Gooong!', e: '鐘',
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
      const ring = kSpr(kRing(false), col(i), false), tgt = kSpr(kRing(true), 0xffd23a, false), glow = kSpr(st.glow, 0xffc94a, true); [ring, tgt, glow].forEach(s => { s.position.copy(seatW); s.visible = false; sc.add(s); }); glow.material.opacity = 0;
      const cam = new TH.PerspectiveCamera(50, 1, .1, 400);
      P.push({ tw, U, mon, home, cam, cx, seatW, ring, tgt, glow, th: 0, s: 'wait', t0: rnd(.3, 1.1), k: 0, pts: 0, combo: 0, best: 0, perf: 0, tap: null, res: null, ring2: 0, shake: 0, punch: 0, flash: 0, f: 73 * (1 + i * .045), cpu: G.FZ_CPU(S0.pl[i]), cpuAt: null }); }
    const cols = n <= 2 ? 1 : 2, rows = n <= 1 ? 1 : 2, CELLS = n <= 1 ? [[0, 0]] : n <= 2 ? [[1, 0], [0, 0]] : [[1, 0], [0, 1], [1, 1], [0, 0]], cell = [], used = [];
    S0.pl.forEach((q, i) => { if (q.kind === 'human') { const k = used.length; cell[i] = CELLS[k]; used.push(k); } });
    S0.pl.forEach((q, i) => { if (cell[i]) return; const k = n <= 1 ? 0 : CELLS.findIndex((c, j) => !used.includes(j)); used.push(k); cell[i] = n <= 1 ? [0, 0] : CELLS[k]; });
    const VP = P.map((p, i) => { const [r0, c] = cell[i]; return [c / cols, 1 - (r0 + 1) / rows, 1 / cols, 1 / rows]; });
    st.vpFor = (c) => { const i = S0.pl.findIndex(q => q.c === c); if (i < 0 || !P[i]) return null; const [vx, vy, vw, vh] = VP[i]; return { x: vx, y: 1 - vy - vh, w: vw, h: vh, cam: P[i].cam }; }; const lines = document.createElement('div'); lines.className = 'fz-split'; lines.style.setProperty('--cols', cols); lines.style.setProperty('--rows', rows); lines.innerHTML = P.map((p, i) => `<div style="--c:${C.COLS[i]};grid-row:${cell[i][0] + 1};grid-column:${cell[i][1] + 1}"></div>`).join(''); document.getElementById('fzov').appendChild(lines);
    st.render2 = (r) => { r.getSize(size); r.setScissorTest(true); const au = r.shadowMap.autoUpdate; P.forEach((p, i) => { r.shadowMap.autoUpdate = au && !i; /* la sombra se calcula una vez por cuadro, no en cada vista */ const [vx, vy, vw, vh] = VP[i], x = vx * size.x, y = vy * size.y, w = vw * size.x, h = vh * size.y; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); p.cam.aspect = w / h; p.cam.fov = (w / h < .8 ? 66 : 47) - p.punch * (w/h<.8 ? 2 : 5); p.cam.updateProjectionMatrix(); r.render(sc, p.cam); }); r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); };
    const camOf = (p, dt) => { const sh = p.shake > 0 ? p.shake * .12 : 0; p.shake = Math.max(0, p.shake - dt * 3); p.punch = Math.max(0, p.punch - dt * 2.2);
      const pc = p.cam.aspect < .8;
      // Entre el tejado y el badajo queda la valoración del golpe.
      // Subir el marcador incluso cuando el rival mira desde el otro borde.
      p.mon.userData.tagY = pc ? 4.7 : 2.4;
      const jx = (Math.random() - .5) * sh, jy = (Math.random() - .5) * sh; if (pc) { p.cam.position.set(p.cx - 1.22 + jx, 2.6 + jy, Math.max(7.6,2.78/Math.tan(p.cam.fov*Math.PI/360)/p.cam.aspect-.35)); p.cam.lookAt(p.cx - 1.1, 2.05, -1); } else { p.cam.position.set(p.cx + .15 + jx, 2.5 + jy, 6.3); p.cam.lookAt(p.cx - 1.15, 1.8, -1); } };
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    // Seis cuentas de bronce. Muestran qué golpe se acaba de valorar,
    // distinguen los perfectos y dejan el número de puntos siempre visible.
    const tagOf = p => {
      const luces = partitura.map((_,j) => {
        const g=p.notas?.[j], activo=j===p.k;
        const tono=activo?'#fff5ab':g==null?'#555879':g===0?'#ffbc32':g<0?'#fa8178':'#62dbd2';
        return '<i style="display:block;width:.68em;height:.68em;border-radius:50%;background:'+tono+';box-shadow:'+
          (activo?'0 0 0 1px #fff':'inset 0 1px 2px #15002f88')+'"></i>';
      }).join('');
      return '<b>'+p.pts+' pts'+(p.combo>1?' · ×'+p.combo:'')+'</b><span style="display:flex;gap:.24em;background:#302644;padding:.32em .42em;border-radius:1em;margin-top:2px">'+luces+'</span>';
    };
    // reloj propio (para medir el toque con precisión entre cuadros)
    let gt = 0, wall = performance.now(); const now = () => gt + Math.max(0,Math.min(50, performance.now() - wall)) * (st.pace || 1) / 1000;
    const pullT = .75, swingT = (k) => Math.max(.5, 1.12 - k * .1 + rnd(-.06, .06)), holdT = (k) => k < 2 ? rnd(.35, .8) : rnd(.15, 1.15);
    // Cada golpe conserva su sorpresa pero dura lo mismo en todas las calles.
    const partitura = Array.from({length: NS}, (_, k) => ({ espera: holdT(k), arco: swingT(k) }));
    const ease = (u) => 1 - Math.cos(u * Math.PI / 2); // acelera hasta el golpe, como un péndulo soltado
    const voice = (i, m) => { try { J && J.voice && J.voice(i, m); } catch (_) { } };
    // gauss está normalizada a ±1 y su desviación es 1/3. Seis aciertos
    // perfectos consecutivos deben ser extraordinarios incluso en difícil.
    const reaccionGong = nivel => gauss() * [.39,.28,.19][nivel-1] + rnd(-.014,.014);
    const judge = (e) => { const a = Math.abs(e); for (let g = 0; g < KJ.length; g++) if (a <= KJ[g][0]) return g; return -1; };
    // resolver el golpe: calificación, sonido, efectos
    const resolve = (p, i, g, e) => { st.grada?.dar(i,g<0?'pena':g===0?'triunfo':'alegria'); p.s = 'rebound'; p.t0 = gt; const pw = g < 0 ? 0 : [1, .72, .45, .22][g]; p.pw = pw;
      let pts = g < 0 ? 0 : KJ[g][1]; if (g === 0) { p.combo++; p.perf++; if (p.combo > 1) pts += ((st.edicion==='g:kane') ? 50 : 25) * (p.combo - 1); } else p.combo = 0; p.best = Math.max(p.best, p.combo); p.pts += pts;
      const lamp = p.U.lamps[p.k]; if (lamp) lamp.emissive.setHex(g === 0 ? 0xffb020 : g === 1 ? 0xfff2d0 : g === 2 ? 0x7fc8ff : g === 3 ? 0xff8a50 : 0x201010), lamp.color.setHex(g < 0 ? 0x3a2a28 : 0xffffff);
      const at = p.seatW.clone().add(new TH.Vector3(-.78, 1.55, .12)); const sub = g === 0 ? (p.combo > 1 ? `combo x${p.combo} · +${pts}` : `+${pts}`) : g < 0 ? (e < 0 ? 'muy pronto' : 'muy tarde') : `${e < 0 ? 'un pelín antes' : 'un pelín tarde'} · +${pts}`;
      kPop(st, at, g < 0 ? (e < 0 ? '¡Uy, pronto!' : '¡Tarde!') : KJ[g][2], sub, g < 0 ? '#ff9a8a' : KJ[g][3], g === 0);
      if (g < 0) { if (e < 0) kTok(C); voice(i, 'aw'); act(p.mon, 'hurt', .9); p.ring2 = .15; }
      else { kGong(C, p.f, pw, g === 0); p.ring2 = pw; p.shake = 1.6 * pw; p.punch = g === 0 ? 1 : pw * .5; p.flash = pw; const bc = p.U.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, .9, .2));
        if (J) { J.shock(bc, g === 0 ? '#ffe08a' : '#ffffff', 2.4 + pw * 4, 500 + pw * 300); if (g <= 1) setTimeout(() => J.shock(bc, '#fff3c4', 2 + pw * 5, 650), 120); if (g === 0) { setTimeout(() => J.shock(bc, '#ffd23a', 9, 900), 240); J.ground && J.ground(p.tw.position.clone().setY(.08), '#ffe7a0', 5, 700); } }
        // Campanillas en el centro de un impacto perfecto.
        if (g===0) G.FZ_HUELLA?.(st,i,p.seatW,'M-15 5Q-6 4-7-8L0-12L7-8Q6 4 15 5L4 6Q0 15-4 6Z','#f6692c',5,1.52+Math.min(3,p.combo)*.18,.1,0);
        st.burst(p.seatW.clone(), g === 0 ? ['#ffd45a', '#ffffff', '#ffb02e', C.COLS[i]] : ['#ffffff', '#ffe7a0'], 10 + Math.round(pw * 30), { spd: 2 + pw * 5, size: .3 + pw * .25, life: 500 + pw * 500 });
        if (g === 0) st.burst(p.U.bp.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, .4, 0)), ['#e5391f', '#f26b1d', '#f7b32b'], 22, { spd: 3.5, size: .35, life: 1400, g: 1.2 });
        act(p.mon, g === 0 ? 'cheer' : 'jump', g === 0 ? 1.6 : .8); if (g === 0) voice(i, 'yay'); }
      (p.notas ||= []).push(g); p.k++; tg.set(i, tagOf(p)); };
    const hit = (i, instante) => { const p = P[i]; if (!p || p.tap != null || window.kPause?.paused) return; if (p.s !== 'hold' && p.s !== 'swing' && p.s !== 'touch') return; const tt = p.cpu && Number.isFinite(instante) ? instante : now(), e = tt - p.tI;
      if (e < -KJ[3][0]) { p.tap = tt; p.early = true; p.ring.material.color.setHex(0xff6a5a); C.tone(300, 0, .12, 'triangle', .06, 200); return; } // muy pronto: este golpe se pierde
      p.tap = tt; p.g = judge(e); p.e = e; if (p.s === 'touch') { p.th = p.U.thC; resolve(p, i, p.g, e); } };
    P.forEach((p, i) => { camOf(p, 0); tg.set(i, tagOf(p)); });
    const off = C.pads(S0.pl, 'tap', hit), pulso = G.FZ_COMPAS(S0.pl); await C.countdown(); gt = 0; wall = performance.now(); const D = 40;
    await F.runLoop(st, (t, dt) => { dt = Math.min(dt, .05); gt += dt; wall = performance.now();

      P.forEach((p, i) => { const U = p.U, el = gt - p.t0;
        // Si el golpe se produjo entre fotogramas, valorarlo antes de cerrar el turno.
        if (p.cpu && p.cpuAt != null && gt >= p.cpuAt) {
          const antes = p.s;
          hit(i, p.cpuAt); p.cpuAt = null;
          if (p.s !== antes) { camOf(p, dt); return; }
        }
        if (p.s === 'wait') { if (el > 0) { p.s = 'pull'; p.t0 = gt; p.thA = p.th; p.thB = -rnd(.62, .78); act(p.mon, 'push', 1); C.tone(70, 0, .5, 'sawtooth', .01, 55); } }
        else if (p.s === 'pull') { const u = Math.min(1, el / pullT), e2 = u * u * (3 - 2 * u); p.th = p.thA + (p.thB - p.thA) * e2; p.mon.position.x = p.home.x - .38 * e2;
          if (u >= 1) { p.s = 'hold'; p.t0 = gt; p.hold = partitura[p.k].espera; p.sw = partitura[p.k].arco; p.tI = gt + p.hold + p.sw; p.tap = null; p.early = false; p.aviso = false; p.ring.visible = p.tgt.visible = true; p.ring.material.color.setHex(col(i));
            if (p.cpu) { p.cpuAt = p.tI + reaccionGong(p.cpu); } } }
        else if (p.s === 'hold') { p.th = p.thB + Math.sin(gt * 40) * .006; if (el >= p.hold) { p.s = 'swing'; p.t0 = p.tI - p.sw; K.noise && K.noise(0, p.sw * .9, .025, 500); } }
        else if (p.s === 'swing') { const u = Math.min(1, 1 + (gt - p.tI) / p.sw); p.th = p.thB + (U.thC - p.thB) * ease(u); p.mon.position.x = p.home.x - .38 + .62 * Math.min(1, u * 1.6);
          if (u >= 1) { p.th = U.thC; if (p.tap != null && !p.early) resolve(p, i, p.g, p.e); else if (p.early) resolve(p, i, -1, -1); else { p.s = 'touch'; p.t0 = gt; kTok(C); p.shake = .2; } } }
        else if (p.s === 'touch') { p.th = U.thC; if (gt - p.tI > KJ[3][0]) resolve(p, i, -1, 1); }
        else if (p.s === 'rebound') { const tau = el, B = .12 + p.pw * .42; p.th = Math.exp(-2 * tau) * (U.thC * Math.cos(3.2 * tau) - B * Math.sin(3.2 * tau)); // rebota y se calma sin volver a pasar la campana
          // La suelta acaba a +.24. Recuperar la postura sin deslizarse al iniciar el siguiente tirón.
          const back = Math.min(1, tau / .85);
          p.mon.position.x = p.home.x + .24 * (1 - back * back * (3 - 2 * back));
          if (tau > .25) p.ring.visible = p.tgt.visible = false;
          if (tau > 1.25) { if (p.k >= NS) { p.s = 'done'; p.th *= .9; } else { p.s = 'pull'; p.t0 = gt; p.thA = p.th; p.thB = -rnd(.6, .8) - p.k * .02; act(p.mon, 'push', 1); } } }
        else if (p.s === 'done') { p.th *= Math.pow(.2, dt); p.mon.position.x += (p.home.x - p.mon.position.x) * Math.min(1, dt * 3); }
        if (p.s === 'hold' || p.s === 'swing' || p.s === 'touch') {
          const distancia = Math.abs(p.tI - gt);
          tg.guia?.(i,p.tap==null ? .72+gt-p.tI : null,.72-KJ[2][0],.72+KJ[2][0],gt-p.tI>KJ[2][0]);
          // Las lámparas del siguiente golpe laten dos veces antes de la
          // coincidencia. Mantener la referencia blanca incluso sin sonido.
          const lamp = U.lamps[p.k];
          if (lamp && !p.early) {
            const restante = p.tI - gt;
            const beat = Math.max(0,1 - Math.min(Math.abs(restante),Math.abs(restante-.25),Math.abs(restante-.5))/.11);
            lamp.emissive.setRGB(.13 + .85*beat, .08 + .58*beat, .02 + .23*beat);
          }
          if (p.tap != null) pulso(i, p.early ? 'Antes' : 'Golpe', p.early ? 'aviso' : 'acierto', 1);
          else if (distancia <= KJ[0][0]) pulso(i, '¡Exacto!', 'acierto', 1);
          else if (distancia <= KJ[2][0]) pulso(i, '¡Golpea!', 'toca', 1 - distancia);
          else pulso(i, gt > p.tI ? 'Tarde' : 'Espera', 'espera', 1 - distancia);
        } else { tg.guia?.(i,null); pulso(i, p.s === 'done' ? 'Fin' : 'Espera', 'espera', 0); }
        // tronco, cuerda y mano del personaje
        const hw = p.mon.position.clone().add(new TH.Vector3(Math.sin(p.mon.rotation.y) * .45, .78, Math.cos(p.mon.rotation.y) * .45)).sub(p.tw.position); U.hand.copy(hw); U.setSw(p.th);
        // Mismo reloj para la punta del tronco, la mira y el juicio. Tras el contacto
        // el aro se abre de nuevo para distinguir una pulsación tardía de una anticipada.
        if (p.ring.visible) {
          const left = p.tI - gt, span = p.hold + p.sw, u = Math.min(1, Math.abs(left) / span);
          const near = !p.early && Math.abs(left) <= KJ[0][0];
          const fade = p.s === 'rebound' ? Math.max(0, 1 - (gt - p.t0) / .25) : 1;
          const r = .94 + 3.65 * u;
          p.ring.scale.set(r, r, 1); p.ring.material.opacity = fade * (p.early ? .35 : .98 - .44 * u);
          p.tgt.scale.setScalar(.94); p.tgt.material.opacity = fade;
          p.tgt.material.color.setHex(p.early ? 0xff8266 : near ? 0xffffff : 0xffdd61);
          if (p.tap == null && !p.cpu && !p.aviso && left > .08 && left <= .23) {
            p.aviso = true;
            C.tone(745,0,.075,'sine',.04);
          }
          if (p.tap == null) p.ring.material.color.setHex(near ? 0xffffff : left < 0 ? 0xff9360 : left < .22 ? 0x5affae : col(i));
        }
        // campana: se mece desde el gancho, vibra y brilla con la fuerza del golpe
        if (p.s === 'rebound' || p.s === 'done') { const tau = gt - p.tI; const a = p.ring2 * Math.exp(-1.4 * Math.max(0, tau)); U.bp.rotation.z = .06 * a * Math.sin(Math.max(0, tau) * 7.5); U.bell.scale.set(1 + .012 * a * Math.sin(tau * 60), 1, 1 + .012 * a * Math.cos(tau * 60)); }
        p.flash = Math.max(0, p.flash - dt * 1.6); const fl = p.flash * p.flash; U.bronze.emissive.setRGB(.12 + fl * .3, .08 + fl * .2, .02 + fl * .04); U.body.material.emissive.copy(U.bronze.emissive);
        p.glow.visible = p.flash > .01; p.glow.material.opacity = p.flash * .9; p.glow.scale.setScalar(2 + (1 - p.flash) * 3);
        U.logMat.emissive.setHex(p.s === 'swing' && p.tI - gt < KJ[0][0] * 2 ? 0x3a2600 : 0x000000);
        camOf(p, dt); });
      tg.place(P.map(p => p.cam), VP); return gt >= D || P.every(p => p.s === 'done'); });
    off(); P.forEach(p => { p.ring.visible = p.tgt.visible = false; });
    const order = F.rankBy(n, i => P[i].pts); F.celebrar(st, P, order, 'dance', 3.5).forEach(i => P[i].punch = .6);
    P.forEach((p, i) => tg.set(i, `${p.pts} pts${p.perf ? ' · ' + p.perf + ' perfectos' : ''}`)); tg.place(P.map(p => p.cam), VP);
    const t1 = performance.now(); await F.runLoop(st, () => { P.forEach(p => camOf(p, .016)); tg.place(P.map(p => p.cam), VP); return performance.now() - t1 > 1800; });
    tg.rm(); lines.remove(); st.render2 = null; st.vpFor = null; return F.rankBy(n, i => P[i].pts);
  } };

// --- piezas premium compartidas (Agua Pura y Humo de la Suerte): texturas dibujadas una sola vez, torno y farol de piedra ---
const PX = {};
const wrapT = (t, rx = 1, ry = 1) => { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rx, ry); return t; };
const V2 = (x, y) => new (T().Vector2)(x, y);
// torno (el three.js recortado no trae LatheGeometry): gira un perfil [Vector2(r, y)] alrededor del eje Y
const lathe = (pts, seg = 48) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j].x * s, pts[j].y, pts[j].x * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// granito con motas (y musgo abajo si moss)
const stoneTex = (moss, rx = 1, ry = 1) => { const k = 'st' + moss + '_' + rx + '_' + ry; return PX[k] || (PX[k] = wrapT(X().canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8f8b82'; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 22; q++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(20, 80), l = q % 2 ? '255,250,240' : '40,38,34', gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${l},.14)`); gr.addColorStop(1, `rgba(${l},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let q = 0; q < 2600; q++) { const d = Math.random() < .38, s = rnd(.8, 2.6); g.fillStyle = d ? `rgba(30,28,26,${rnd(.15, .45).toFixed(2)})` : `rgba(248,245,238,${rnd(.1, .4).toFixed(2)})`; g.fillRect(rnd(0, w), rnd(0, h), s, s); }
  if (moss) { const m = g.createLinearGradient(0, h * .5, 0, h); m.addColorStop(0, 'rgba(78,112,48,0)'); m.addColorStop(1, 'rgba(66,100,38,.85)'); g.fillStyle = m; g.fillRect(0, h * .5, w, h * .5);
    for (let q = 0; q < 320; q++) { const y = h - Math.pow(Math.random(), 2.2) * h * .45; g.fillStyle = `rgba(${70 + ri(40)},${105 + ri(50)},${35 + ri(25)},${rnd(.3, .75).toFixed(2)})`; g.beginPath(); g.arc(rnd(0, w), y, rnd(1, 4.5), 0, 7); g.fill(); } }
}), rx, ry)); };
// agua con reflejos que se mueven (se anima moviendo el offset)
const waterTex = () => PX.w || (PX.w = wrapT(X().canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1c86bd'); gr.addColorStop(.5, '#2fa9d6'); gr.addColorStop(1, '#1f8fc4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let q = 0; q < 44; q++) { g.strokeStyle = `rgba(225,250,255,${rnd(.12, .5).toFixed(2)})`; g.lineWidth = rnd(1, 3.4); const y0 = rnd(0, h), a = rnd(3, 9), f = 1 + ri(3), ph = rnd(0, 6.28);
    for (const oy of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = y0 + oy + Math.sin(x / w * Math.PI * 2 * f + ph) * a; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } }), 2, 2));
const streamTex = () => PX.s || (PX.s = wrapT(X().canvasTex(64, 128, (g, w, h) => { g.fillStyle = 'rgba(190,235,255,.6)'; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 34; q++) { g.fillStyle = `rgba(255,255,255,${rnd(.3, .95).toFixed(2)})`; const x = rnd(0, w), y = rnd(0, h), l = rnd(12, 46), s = rnd(1, 4); g.fillRect(x, y, s, l); g.fillRect(x, y - h, s, l); } })));
const woodTex = () => PX.wd || (PX.wd = wrapT(X().canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e2c992'; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 46; q++) { g.strokeStyle = `rgba(${140 + ri(40)},${95 + ri(30)},${50 + ri(20)},${rnd(.15, .5).toFixed(2)})`; g.lineWidth = rnd(.6, 2.4); g.beginPath(); const x0 = rnd(0, w); for (let y = 0; y <= h; y += 8) g.lineTo(x0 + Math.sin(y * .035 + q) * 3, y); g.stroke(); } })));
const bambooTex = () => PX.bb || (PX.bb = wrapT(X().canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#567f2c'); gr.addColorStop(.3, '#92c250'); gr.addColorStop(.55, '#7aa840'); gr.addColorStop(1, '#4f7628'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 60; q++) { g.fillStyle = q % 2 ? `rgba(230,248,190,${rnd(.06, .22).toFixed(2)})` : `rgba(40,70,20,${rnd(.06, .22).toFixed(2)})`; g.fillRect(rnd(0, w), 0, rnd(.6, 1.8), h); }
  for (let q = 0; q < 26; q++) { g.fillStyle = `rgba(150,130,70,${rnd(.1, .28).toFixed(2)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(5, 16), 0, 0, 7); g.fill(); } })));
// letras talladas en piedra (sombra adentro, luz en el borde de abajo)
const carveTex = (txt) => PX['cv' + txt] || (PX['cv' + txt] = X().canvasTex(256, 128, (g, w, h) => { g.drawImage(stoneTex(0).image, 0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 3; g.strokeRect(14, 12, w - 28, h - 24); g.strokeStyle = 'rgba(255,255,255,.3)'; g.strokeRect(16, 14, w - 28, h - 24);
  g.font = '700 84px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.38)'; g.fillText(txt, w / 2 + 2, h / 2 + 4); g.fillStyle = 'rgba(32,29,25,.88)'; g.fillText(txt, w / 2, h / 2 + 1); }));
const zoneTex = () => PX.z || (PX.z = X().canvasTex(16, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.1, 'rgba(255,255,255,.35)'); gr.addColorStop(.5, 'rgba(255,255,255,.89)'); gr.addColorStop(.9, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
const smokeTex = () => PX.sm || (PX.sm = X().canvasTex(128, 128, (g, w, h) => { for (let q = 0; q < 9; q++) { const x = 64 + rnd(-22, 22), y = 64 + rnd(-22, 22), r = rnd(22, 40), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(.6, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }));
// farol de piedra (ishidōrō, estilo kasuga) metido en dos constructores: B = piedra, L = papel encendido (dos mallas para todos los faroles)
const hexCone = () => PX.hc || (PX.hc = new (T().ConeGeometry)(.5, 1, 6).toNonIndexed());
const ishidoro = (B, L, x, z, s = 1, ry = 0) => { const st = 0xaaa497, st2 = 0x958f82, moss = 0x7d8c5a, ad = (k, y, sx, sy, sz, c, rx = 0) => B.add(k, x, y * s, z, sx * s, sy * s, sz * s, c, ry, rx);
  const rad = (a, r, y, k, sx, sy, sz, c) => B.add(k, x + Math.sin(a + ry) * r * s, y * s, z + Math.cos(a + ry) * r * s, sx * s, sy * s, sz * s, c, a + ry);
  ad('cyl6', .06, .82, .12, .82, moss); ad('cyl6', .17, .64, .1, .64, st2); ad('hemi', .22, .48, .18, .48, st); // kiso, kidan y loto
  ad('cyl12', .62, .2, .78, .2, st); ad('tor', .62, .27, .27, .5, st2, Math.PI / 2); ad('tor', .42, .25, .25, .4, st2, Math.PI / 2); // sao con nudo
  ad('hemi', 1.02, .54, .14, .54, st2, Math.PI); ad('cyl6', 1.04, .6, .07, .6, st); // chūdai
  for (let q = 0; q < 6; q++) rad(q * Math.PI / 3, .2, 1.22, 'box', .075, .3, .075, st); // marco del hibukuro
  L.add('cyl6', x, 1.22 * s, z, .34 * s, .28 * s, .34 * s, 0xfff2cc, ry); // papel encendido
  ad('cyl6', 1.39, .52, .05, .52, st2); ad('cyl6', 1.42, .94, .045, .94, st2); B.add(hexCone(), x, 1.56 * s, z, .98 * s, .27 * s, .98 * s, st, ry); // kasa
  for (let q = 0; q < 6; q++) rad(q * Math.PI / 3, .47, 1.47, 'sph', .09, .09, .09, st); // warabite (puntas enroscadas)
  ad('cyl12', 1.71, .16, .05, .16, st2); ad('sph', 1.8, .16, .18, .16, st); ad('cone', 1.91, .07, .1, .07, st); }; // ukebana y hōju
const ishiMesh = (B, L) => { const TH = T(), g = new TH.Group(); g.add(B.mesh({ ao: true, noise: .14, m: { roughness: .92 } })); g.add(L.mesh({ cast: false, m: { emissive: 0xffb458, emissiveIntensity: .9, roughness: 1 } })); return g; };

// ===================== Temizu: purificación con el cucharón (dos toques) =====================
// chōzubachi de granito tallado (洗心) con agua viva, kakei de bambú con chorro, hishaku de hinoki y medidor de cristal en un torii lacado
const tzKit = () => { const TH = T(), S = (o) => new TH.MeshStandardMaterial(o);
  const k = { stone: S({ map: stoneTex(1), color: 0xe2ddd2, roughness: .9 }), rim: S({ map: stoneTex(0), color: 0xeae5da, roughness: .78 }), dark: S({ map: stoneTex(0), color: 0x7a766e, roughness: .96 }),
    plate: S({ map: carveTex('洗心'), roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 }),
    water: S({ map: waterTex(), roughness: .05, metalness: .15, emissive: 0x0c4a70, emissiveIntensity: .35, transparent: true, opacity: .94 }),
    stream: S({ map: streamTex(), color: 0xe8f8ff, roughness: .05, emissive: 0x5aa0d0, emissiveIntensity: .6, transparent: true, opacity: .85, depthWrite: false }),
    bamboo: S({ map: bambooTex(), roughness: .42 }), node: S({ color: 0x6a8c36, roughness: .5 }), cut: S({ color: 0xeadfb4, roughness: .7, side: 2 }), hole: S({ color: 0x2a2a18, roughness: 1, side: 2 }),
    rope: S({ color: 0x5a4630, roughness: 1 }), wood: S({ map: woodTex(), roughness: .5, side: 2 }), band: S({ color: 0x7a4a26, roughness: .45, metalness: .25 }),
    lac: S({ color: 0xc8361f, roughness: .26 }), black: S({ color: 0x1c1816, roughness: .3 }), brass: S({ color: 0xdcaa42, metalness: .75, roughness: .28, emissive: 0x2a1a00 }),
    glass: S({ color: 0xe8f8ff, roughness: .04, metalness: .1, transparent: true, opacity: .2, side: 2, depthWrite: false }), shine: new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false }),
    fill: S({ color: 0x3aa0ff, emissive: 0x1450a8, emissiveIntensity: .55, roughness: .1, transparent: true, opacity: .93 }), foam: S({ color: 0xeef9ff, emissive: 0x6ab4e0, emissiveIntensity: .5, roughness: .2 }) };
  const cup = lathe([V2(0, -.11), V2(.13, -.11), V2(.15, -.1), V2(.158, -.06), V2(.165, .08), V2(.177, .1), V2(.175, .116), V2(.16, .113), V2(.152, .09), V2(.145, -.08), V2(.13, -.09), V2(0, -.09)], 28);
  k.G = { cup, plinth: new TH.BoxGeometry(2.1, .14, 1.3), body: new TH.BoxGeometry(1.8, .72, 1), lip: new TH.BoxGeometry(1.88, .05, 1.08), rimL: new TH.BoxGeometry(1.8, .14, .17), rimS: new TH.BoxGeometry(.17, .14, .66),
    wat: new TH.PlaneGeometry(1.5, .7), plate: new TH.PlaneGeometry(.82, .4), post: new TH.CylinderGeometry(.1, .105, 1.85, 16), pipe: new TH.CylinderGeometry(.058, .058, 1, 14), ring: new TH.RingGeometry(.05, .075, 24),
    tor: new TH.TorusGeometry(1, .14, 6, 20), unit: new TH.CylinderGeometry(1, 1, 1, 14, 1, true), sph: new TH.SphereGeometry(1, 8, 6) };
  return k; };
const basin = (i, k) => { const TH = T(), g = new TH.Group(), Gk = k.G, U = {}, FX2 = G.FZ_FX2;
  const add = (geo, mat, x, y, z, p = g) => { const m = mesh(geo, mat, x, y, z); p.add(m); return m; };
  // la pila: zócalo, cuerpo con musgo, labio biselado, borde de piedra y agua viva
  add(Gk.plinth, k.dark, 0, .07, 0); add(Gk.body, k.stone, 0, .5, 0); add(Gk.lip, k.rim, 0, .875, 0);
  [-1, 1].forEach(sd => { add(Gk.rimL, k.rim, 0, .95, sd * .415); add(Gk.rimS, k.rim, sd * .815, .95, 0); });
  const wat = add(Gk.wat, k.water, 0, .965, 0); wat.rotation.x = -Math.PI / 2; wat.castShadow = false;
  add(Gk.plate, k.plate, 0, .5, .502).castShadow = false; // 洗心 «lava el corazón» tallado al frente
  if (FX2) { const B = FX2.B(); for (let q = 0; q < 22; q++) { const sd = q % 4, u = rnd(-1, 1), x = sd < 2 ? u * 1.1 : (sd === 2 ? -1 : 1) * rnd(1.08, 1.2), z = sd < 2 ? (sd ? -1 : 1) * rnd(.68, .78) : u * .7; B.add('ico1', x, .03, z, rnd(.1, .2), rnd(.07, .11), rnd(.1, .18), [0xd9d4c8, 0xa49f94, 0x7f7a72, 0xece6d8][ri(4)], rnd(0, 3)); }
    g.add(B.mesh({ noise: .1, m: { roughness: .9 } })); }
  // kakei: poste grueso de bambú y caño que vierte en la pila
  const PX0 = -1.12, PZ = -.62; add(Gk.post, k.bamboo, PX0, 1.02, PZ); { const c = add(Gk.ring, k.cut, PX0, 1.946, PZ); c.scale.setScalar(1.42); c.rotation.x = -Math.PI / 2; const h = mesh(new TH.CircleGeometry(.072, 16), k.hole, PX0, 1.945, PZ); h.rotation.x = -Math.PI / 2; g.add(h); }
  [.5, 1.2].forEach(y => { const n = add(Gk.tor, k.node, PX0, y, PZ); n.scale.set(.104, .104, .1); n.rotation.x = Math.PI / 2; });
  const A = new TH.Vector3(PX0 + .04, 1.66, PZ + .02), Bv = new TH.Vector3(-.12, 1.3, -.28), dir = Bv.clone().sub(A).normalize(), qz = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 0, 1), dir);
  linkTo(add(Gk.pipe, k.bamboo, 0, 0, 0), A, Bv); [.38, .74].forEach(f => { const n = add(Gk.tor, k.node, 0, 0, 0); n.position.lerpVectors(A, Bv, f); n.quaternion.copy(qz); n.scale.set(.06, .06, .08); });
  { const c = add(Gk.ring, k.cut, 0, 0, 0); c.position.copy(Bv).addScaledVector(dir, .002); c.quaternion.copy(qz); c.scale.setScalar(.78); const h = mesh(new TH.CircleGeometry(.04, 14), k.hole); h.position.copy(Bv).addScaledVector(dir, .001); h.quaternion.copy(qz); g.add(h); }
  [1.6, 1.71].forEach(y => { const r = add(Gk.tor, k.rope, PX0, y, PZ); r.scale.set(.115, .115, .2); r.rotation.x = Math.PI / 2; }); // atadura de cáñamo
  const sx = Bv.x + dir.x * .02, sz = Bv.z + dir.z * .02, top = Bv.y - .035, L0 = top - .965; const jet = mesh(new TH.CylinderGeometry(.026, .036, L0, 10, 1, true), k.stream, sx, .965 + L0 / 2, sz); jet.castShadow = false; g.add(jet);
  const rip = [0, 1, 2].map(q => { const r = mesh(Gk.ring, new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false }), sx, .968, sz); r.rotation.x = -Math.PI / 2; r.userData.o = q / 3; r.castShadow = false; g.add(r); return r; });
  // hishaku: copa torneada de hinoki con aros, agua dentro y mango de bambú con nudos
  const lad = new TH.Group(); add(Gk.cup, k.wood, 0, 0, 0, lad); [-.03, .065].forEach(y => { const b = add(Gk.tor, k.band, 0, y, 0, lad); b.scale.set(.166, .166, .09); b.rotation.x = Math.PI / 2; });
  const water = mesh(new TH.CircleGeometry(.148, 20), k.water, 0, .075, 0); water.rotation.x = -Math.PI / 2; lad.add(water);
  { const hd = mesh(new TH.CylinderGeometry(.019, .023, 1, 8), k.wood, .66, .03, 0); hd.rotation.z = Math.PI / 2 + .1; lad.add(hd); [.48, .98].forEach(x => { const n = add(Gk.tor, k.band, x, .03 + (x - .66) * .1, 0, lad); n.scale.set(.024, .024, .06); n.rotation.y = Math.PI / 2; });
    lad.add(mesh(new TH.BoxGeometry(.06, .05, .05), k.band, .17, .03, 0)); }
  lad.position.set(-.4, 1.5, .8); g.add(lad);
  // chorrito que cae del cucharón al inclinarlo
  const pour = mesh(Gk.unit, k.stream); pour.visible = false; pour.castShadow = false; g.add(pour);
  // medidor: tubo de cristal con tapas de latón dentro de un torii lacado (franja del color del jugador en el zócalo)
  const meter = new TH.Group(); meter.position.set(1.35, .2, .5); g.add(meter);
  meter.add(mesh(new TH.BoxGeometry(.6, .14, .5), k.black, 0, -.13, 0)); meter.add(mesh(new TH.BoxGeometry(.62, .035, .52), Mt(col(i), { roughness: .35 }), 0, -.075, 0));
  meter.add(mesh(new TH.CylinderGeometry(.2, .25, .18, 24), k.brass, 0, .11, 0)); meter.add(mesh(new TH.CylinderGeometry(.24, .2, .14, 24), k.brass, 0, 2.27, 0)); meter.add(mesh(new TH.SphereGeometry(.07, 12, 8), k.brass, 0, 2.37, 0));
  const glass = mesh(new TH.CylinderGeometry(.17, .17, 2, 24, 1, true), k.glass, 0, 1.2, 0); glass.renderOrder = 3; glass.castShadow = false; meter.add(glass);
  { const sh = mesh(new TH.PlaneGeometry(.022, 1.9), k.shine, -.11, 1.2, .125); sh.rotation.y = -.75; sh.renderOrder = 4; meter.add(sh); }
  [-1, 1].forEach(sd => { meter.add(mesh(new TH.CylinderGeometry(.035, .042, 2.74, 12), k.lac, sd * .32, 1.31, 0)); meter.add(mesh(new TH.CylinderGeometry(.06, .06, .08, 12), k.black, sd * .32, -.02, 0)); const tip = mesh(new TH.BoxGeometry(.16, .075, .13), k.black, sd * .5, 2.71, 0); tip.rotation.z = sd * .28; meter.add(tip); });
  meter.add(mesh(new TH.BoxGeometry(.9, .075, .13), k.black, 0, 2.68, 0)); meter.add(mesh(new TH.BoxGeometry(.8, .06, .1), k.lac, 0, 2.6, 0)); meter.add(mesh(new TH.BoxGeometry(.72, .05, .07), k.lac, 0, 2.48, 0)); meter.add(mesh(new TH.BoxGeometry(.06, .12, .04), k.brass, 0, 2.55, .04));
  if (FX2) { const B = FX2.B(); for (let q = 0; q <= 10; q++) B.add('box', -.27, .2 + q * .2, .045, q % 5 ? .05 : .09, .016, .02, 0xffe08a); meter.add(B.mesh({ cast: false, m: { roughness: .3, metalness: .5, emissive: 0x3a2a00 } })); } // rayitas de medida
  const zone = mesh(Gk.unit, new TH.MeshBasicMaterial({ map: zoneTex(), color: 0x2fe07a, transparent: true, opacity: .95, side: 2, depthWrite: false })); zone.scale.set(.188, 1, .188); zone.renderOrder = 2; zone.castShadow = false; meter.add(zone);
  const zt = [0, 1].map(() => { const r = mesh(Gk.tor, k.brass); r.scale.set(.192, .192, .1); r.rotation.x = Math.PI / 2; meter.add(r); return r; });
  const fill = mesh(new TH.CylinderGeometry(.14, .14, 1, 20), k.fill); fill.scale.y = .001; fill.position.y = .2; fill.castShadow = false; meter.add(fill);
  const men = mesh(new TH.CylinderGeometry(.142, .142, .03, 20), k.foam); men.castShadow = false; meter.add(men);
  const bub = [0, 1, 2, 3].map(q => { const b = mesh(Gk.sph, k.foam); b.scale.setScalar(.022 + q * .005); b.userData.o = q / 4; b.castShadow = false; meter.add(b); return b; });
  const zc = new TH.Color(0x2fe07a), fc = new TH.Color(), v3 = new TH.Vector3(); let fl = 0;
  const tick = (t, dt, pouring) => { k.water.map.offset.set(t * .025, t * .04); k.stream.map.offset.y = t * 1.6;
    rip.forEach(r => { const u = (t * .9 + r.userData.o) % 1; r.scale.setScalar(1 + u * 3.2); r.material.opacity = .6 * (1 - u); }); jet.scale.x = jet.scale.z = 1 + Math.sin(t * 22) * .1;
    const h = fill.scale.y; men.visible = h > .01; men.position.y = .2 + h; men.scale.y = 1 + Math.sin(t * 14) * .3 * (pouring ? 1 : .2);
    bub.forEach(b => { b.visible = pouring && h > .08; if (!b.visible) return; const u = (t * 1.4 + b.userData.o) % 1; b.position.set(Math.sin(t * 3 + b.userData.o * 9) * .07, .22 + u * (h - .04), Math.cos(t * 2.4 + b.userData.o * 7) * .06); });
    zt[0].position.y = zone.position.y - zone.scale.y / 2; zt[1].position.y = zone.position.y + zone.scale.y / 2;
    water.visible = lad.rotation.z < .55; pour.visible = pouring && lad.rotation.z > .45;
    if (pour.visible) { lad.localToWorld(v3.set(-.17, .1, 0)); g.worldToLocal(v3); const L = Math.max(.05, v3.y - .12); pour.position.set(v3.x, v3.y - L / 2, v3.z); pour.scale.set(.02, L, .02); }
    if (fl > 0) { fl = Math.max(0, fl - dt * 1.4); zone.material.color.copy(zc).lerp(fc, fl); zone.material.opacity = .85 + fl * .15; zone.scale.x = zone.scale.z = .188 * (1 + fl * .15); } };
  const flash = (pts, spill) => { fl = 1; fc.setHex(spill ? 0xff5a4a : pts >= 3 ? 0xffe066 : pts ? 0xffffff : 0xffb08a); };
  // Las dos puntas marcan el intervalo incluso sin distinguir los colores.
  const puntas = new TH.Group(), punta = new TH.ConeGeometry(.105,.2,4);
  const jade = new TH.MeshBasicMaterial({ color:0x006348 });
  for (const lado of [-1,1]) {
    const flecha = mesh(punta,jade,lado*.39,0,.235);
    flecha.castShadow=false; flecha.rotation.z=lado*Math.PI/2;
    puntas.add(flecha);
  }
  meter.add(puntas);
  meter.scale.x=1.15;
  lad.scale.setScalar(1.25);
  g.userData = { lad, water, zone, fill, tick, flash, puntas, jade }; return g; };
const STEPS = [['🤚', 'Mano izquierda', .55, .78], ['✋', 'Mano derecha', .5, .72], ['👄', 'Boca', .4, .56]];
// paisaje: mañana de primavera en un santuario de montaña (sakura, cedros, linternas de piedra, estanque y Fuji entre la bruma)
const paisTemizu = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return; const TH = T(), FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'manana', { fuji: [6, 32, 22], rh: .55, parts: [['petalos', { n: 140, box: [36, 12, 26], at: [0, 0, -4] }]], clouds: 8 }); PA.hideFloors(sc);
  V.ground('musgo', 0x7aa45a, 300, 70); V.patch('grava', 0xd6ccb6, w + 8, 12, 0, .5, 4); V.path(0, -5.6, -17);
  V.belt({ kinds: ['sakura', 'sakura', 'momiji', 'pino'], n: 12, z0: -16, z1: -11, s0: 4.5, s1: 6.5, skip: (x) => Math.abs(x) < 7 });
  V.belt({ kinds: ['cedro', 'sakura', 'cedro', 'pino'], n: 16, z0: -34, z1: -24, s0: 6, s1: 9, skip: (x) => Math.abs(x) < 9 });
  V.belt({ kinds: ['cedro', 'cedro', 'sakura'], n: 26, z0: -70, z1: -45, s0: 7, s1: 11, wide: 1.2 });
  if (FX2) { const pg = FX2.pagoda(5); V.add(pg, -17, 0, -32, 1.4, .4); const hall = FX2.hall({ w: 9, d: 5 }); V.add(hall, 0, 0, -21, 1.1); { const B = FX2.B(), L = FX2.B(); [-2.4, 2.4].forEach(x => ishidoro(B, L, x, -12, 1.15, .4)); sc.add(ishiMesh(B, L)); } }
  V.flock({ n: 7, r: 170, h: 40 }); };

MINI.temizu = { noDress: true, n: 'Agua Pura', e: '🫗', d: 'Purifícate como en el templo: mano izquierda, mano derecha y boca. Toca una vez para echar agua con el cucharón y otra vez para parar cuando el agua llegue a la zona verde. ¡Si te pasas, se derrama!', how: () => '👆 Toca para echar · 👆 toca para parar',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e6f6ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 4;
    F.floor(sc, 0xd9cdb0, 120); const tor = G.FZ_PARTS.torii(1.6, 0xe03a2a); tor.position.set(0, 0, -9); sc.add(tor);
    paisTemizu(st, sc, n * W);
    const roofG = false && G.FZ_PARTS.roof ? G.FZ_PARTS.roof(Math.max(6, n * W + 1), 3, 1.2, 0x3a3a3a) : null; if (roofG) { roofG.position.set(0, 3.6, -.3); sc.add(roofG); [-1, 1].forEach(s => sc.add(mesh(new TH.BoxGeometry(.25, 3.6, .25), Mt(0x8a5a2a), s * (Math.max(6, n * W + 1) / 2 - .3), 1.8, -.3))); }
    const P = [], kit = tzKit();
    for (let i=0;i<n;i++) {
      const b = basin(i,kit), mon = await C.makeMon(S0.pl[i].c,1.37);
      sc.add(b,mon);
      P.push({ b,mon,step:0,pts:0,done:false,cpu:G.FZ_CPU(S0.pl[i]) });
    }
    const cerrarBancos=F.bancos(st,sc,P,W,4.8,(p,x,y,z)=>{
      p.b.position.set(x,y,z-.6);
      p.mon.position.set(x-.62,y,z+1.2);
      p.mon.rotation.y=.42;
    });
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    // El ritmo de cada paso es idéntico para todas las plazas.
    let active = false;
    const setStep = i => {
      const p = P[i], s = STEPS[p.step], u = p.b.userData;
      p.lvl = 0; p.pour = false; p.wait = 0; p.inZone = false; p.aviso = false;
      p.spd = (st.edicion==='g:temizu') ? [.34,.53,.31][p.step] : .34 + p.step * .065;
      u.zone.scale.y = (s[3] - s[2]) * 2;
      u.zone.position.y = .2 + s[2] + s[3];
      u.puntas.position.y = u.zone.position.y;
      u.jade.color.setHex(0x006348);
      u.fill.scale.y = .001;
      tg.set(i, (p.step + 1) + '/3 · ' + s[1]);
      // Con ±.09 el centro nunca salía del verde en las dos primeras
      // manos. El error se sortea al empezar el paso y aumenta con el caudal.
      const mitad=(s[3]-s[2])*.5;
      // Un error proporcional al intervalo evita que el nivel alto
      // clave siempre las dos primeras manos por construcción.
      p.aim = (s[2]+s[3])*.5+gauss()*mitad*(.98+G.FZ_K(p.cpu,'b',1.41+p.step*.16));
    };
    const score = (i) => { const p = P[i], s = STEPS[p.step]; let g = 0, msg; if (p.lvl > 1) { msg = '¡Derrame! +0'; C.sfx.lose(); } else if (p.lvl >= s[2] && p.lvl <= s[3]) { g = 3; msg = '¡Perfecto! +3'; C.sfx.coin(2); X().act && X().act(p.mon, 'cheer', 1.2); } else { const d = p.lvl < s[2] ? s[2] - p.lvl : p.lvl - s[3]; g = d < .1 ? 2 : d < .22 ? 1 : 0; msg = (p.lvl < s[2] ? 'Faltó +' : 'Sobró +') + g; if (g) C.sfx.coin(1); }
      pulso(i, '+' + g, g ? 'acierto' : 'aviso', g / 3);
      st.grada?.dar(i,g===3?'triunfo':g?'alegria':'pena');
      // Una gota por punto en un vertido perfecto.
      if (g===3) G.FZ_HUELLA?.(st,i,p.b,'M0-16C-1-11-9-3-9 3A9 9 0 0 0 9 3C9-3 1-11 0-16Z','#2eb6f7',3,1.51,.28);
      p.mon.userData.mood?.(g===3?'smile':g?'wow':'hurt',.66);
      p.pts += g; p.b.userData.flash(g, p.lvl > 1); tg.set(i, msg+' · '+p.pts); st.burst(p.mon.position.clone().setY(p.mon.position.y+1.45), ['#7ad0ff', '#ffffff'], 12 + g * 6, { spd: 2 }); p.step++;
      p.done = p.step === STEPS.length;
      p.wait = .8;
    };
    const tap = i => {
      const p = P[i];
      if (!active || p.done || p.wait > 0) return;
      if (!p.pour) {
        p.pour = true;
        p.mon.userData.mood?.('focus',1.1);
        tg.set(i, p.pts+' pts · Al verde');
        C.tone(500, 0, .08, 'sine', .05);
      } else {
        p.pour = false;
        score(i);
      }
    };
    P.forEach((p, i) => setStep(i));
    const off = C.pads(S0.pl, 'tap', tap), pulso = G.FZ_COMPAS(S0.pl);
    await C.countdown(); active = true;
    const D = 34, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { const u = p.b.userData; u.tick(t, dt, p.pour);
        if (p.wait > 0) {
          p.wait = Math.max(0, p.wait - dt);
          if (!p.wait) {
            if (p.done) tg.set(i, p.pts + ' pts');
            else setStep(i);
          }
          u.lad.rotation.z *= Math.pow(.9, dt * 60);
          return;
        }
        if (!p.done && !p.pour) pulso(i, 'Vierte', 'toca', 0);
        if (p.pour) {
          // Un aviso de aproximación y un pequeño remanso al
          // entrar en el tramo más estrecho. Mismo caudal para la CPU.
          const inicio = STEPS[p.step][2];
          if (!p.aviso && p.lvl >= inicio - .12) {
            p.aviso = true; tg.set(i, p.pts+' pts · Prepara');
          }
          const remanso = p.step === 2 && p.inZone;
          p.lvl += p.spd * dt * (remanso ? .78 : 1);
          u.fill.scale.y = Math.min(2, p.lvl * 2);
          u.fill.position.y = .2 + u.fill.scale.y / 2;
          u.lad.rotation.z = Math.min(1.1, u.lad.rotation.z + dt * 4);
          const target = STEPS[p.step], inside = p.lvl >= target[2] && p.lvl <= target[3];
          tg.guia?.(i,p.lvl,target[2],target[3],p.lvl>target[3]);
          pulso(i, inside ? '¡Para!' : p.lvl > target[3] ? '¡Corta!' : 'Espera',
            inside ? 'acierto' : p.lvl > target[3] ? 'aviso' : p.aviso ? 'toca' : 'espera', p.lvl / target[2]);
          if (inside !== p.inZone) {
            p.inZone = inside;
            u.jade.color.setHex(inside ? 0xffeb64 : 0xd6321f);
            tg.set(i, inside ? '<b style="background:#11604e;color:white;padding:2px 8px;border-radius:12px">¡Para!</b>' : 'Te pasaste');
            if (inside && !p.cpu) C.tone(880, 0, .09, 'sine', .05);
          }
          if (Math.random() < dt * 12) st.burst(u.lad.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, -.1, 0)), '#7ad0ff', 2, { spd: .6, g: 8, size: .25 });
          if (p.lvl > 1) { p.pour = false; score(i); } else if (p.cpu && p.lvl >= p.aim) tap(i); }
        else { u.lad.rotation.z *= Math.pow(.9, dt * 60); if (p.cpu && !p.done && p.lvl === 0 && !p.pour) { p.wt = (p.wt || 0) + dt; if (p.wt > .8) { p.wt = 0; tap(i); } } } });
      tg.place(); return t >= D || P.every(p => p.done); });
    active = false; off(); ck.rm(); await sleep(800); cerrarBancos();
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].step);
    P.forEach((p, i) => tg.set(i, p.pts + ' pts'));
    tg.place();
    await F.remate(st, P, order, 1400, { tags: tg, festejo: P[order[0]].pts > 0, altura: 1.7, elevacion: .52 });
    tg.rm(); return order;
  } };

// ===================== Humo de la suerte (incienso del jōkōro) =====================
// jōkōro de bronce con pátina: plataforma octogonal de granito, patas de león, cuerpo torneado con asas y medallón 香, ceniza con varitas encendidas,
// techo de templo verde-bronce sobre cuatro columnas con hōju dorado y campanitas; el humo sube y se escapa por los aleros
const bronzeTex = () => PX.bz || (PX.bz = wrapT(X().canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a7442'); gr.addColorStop(.5, '#6f4e2a'); gr.addColorStop(1, '#4a3219'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 30; q++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(10, 46), c = q % 3 ? '96,150,122' : '210,170,90', gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, `rgba(${c},${q % 3 ? .4 : .25})`); gg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let q = 0; q < 900; q++) { g.fillStyle = `rgba(${ri(2) ? '30,20,10' : '230,200,140'},${rnd(.05, .25).toFixed(2)})`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
  g.fillStyle = 'rgba(240,200,110,.35)'; [.18, .22, .62, .66].forEach(v => g.fillRect(0, v * h, w, 3)); }), 3, 1));
const ashTex = () => PX.as || (PX.as = X().canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#e2dccf'); gr.addColorStop(1, '#a9a294'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let q = 0; q < 1800; q++) { g.fillStyle = `rgba(${ri(2) ? '70,64,58' : '255,252,245'},${rnd(.1, .4).toFixed(2)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 2.5), rnd(1, 2.5)); }
  g.strokeStyle = 'rgba(60,45,30,.45)'; g.lineWidth = 2; for (let q = 0; q < 30; q++) { const x = rnd(30, 226), y = rnd(30, 226), a = rnd(0, 6.28); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); } }));
const kamonTex = () => PX.km || (PX.km = X().canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(.6, '#d9a23e'); gr.addColorStop(1, '#8a5a1c'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#6a4212'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke();
  g.font = '700 120px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,240,190,.7)'; g.fillText('香', 131, 137); g.fillStyle = '#5a3610'; g.fillText('香', 128, 133); }));
const burner = (st) => { const TH = T(), g = new TH.Group(), FX2 = G.FZ_FX2, S = (o) => new TH.MeshStandardMaterial(o), PI = Math.PI;
  const bronze = S({ map: bronzeTex(), metalness: .6, roughness: .4, emissive: 0x1a1006 }), gold = S({ color: 0xe0b04a, metalness: .8, roughness: .25, emissive: 0x3a2400 }), granite = S({ map: stoneTex(0, 3, 1), color: 0xd2ccc0, roughness: .9 });
  // plataforma octogonal de granito en dos escalones
  [[1.62, 1.74, .22, .11], [1.34, 1.44, .18, .31]].forEach(([a, b, h, y]) => { const m = mesh(new TH.CylinderGeometry(a, b, h, 8), granite, 0, y, 0); m.rotation.y = PI / 8; g.add(m); });
  // patas de león (shishi-ashi)
  for (let q = 0; q < 3; q++) { const a = q / 3 * PI * 2 + PI / 6, c = Math.cos(a), s = Math.sin(a), at = (r, y) => [c * r, y, s * r];
    const th = mesh(new TH.SphereGeometry(.22, 14, 10), bronze, ...at(.8, 1.05)); th.scale.set(1, 1.25, 1); g.add(th);
    const sh = mesh(new TH.CylinderGeometry(.1, .13, .62, 12), bronze, ...at(.9, .72)); sh.rotation.set(s * .18, 0, -c * .18); g.add(sh);
    const ft = mesh(new TH.SphereGeometry(.19, 14, 10), bronze, ...at(.98, .47)); ft.scale.set(1.1, .55, 1.1); g.add(ft);
    for (let k = -1; k <= 1; k++) { const b = a + k * .2; g.add(mesh(new TH.SphereGeometry(.06, 8, 6), gold, Math.cos(b) * 1.15, .45, Math.sin(b) * 1.15)); } }
  // cuerpo torneado, aros y labio
  g.add(mesh(lathe([V2(0, .95), V2(.55, .96), V2(.95, 1.05), V2(1.2, 1.25), V2(1.32, 1.5), V2(1.36, 1.72), V2(1.34, 1.84), V2(1.5, 1.9), V2(1.53, 1.98), V2(1.44, 2.03), V2(1.3, 1.97), V2(1.26, 1.88), V2(0, 1.88)], 48), bronze));
  [[1.5, 1.335, .035], [1.2, 1.15, .03], [1.99, 1.5, .03]].forEach(([y, r, tb]) => { const t2 = mesh(new TH.TorusGeometry(r, tb, 6, 48), gold, 0, y, 0); t2.rotation.x = PI / 2; g.add(t2); });
  [-1, 1].forEach(sd => { g.add(mesh(new TH.TorusGeometry(.2, .055, 8, 20), gold, sd * 1.56, 1.74, 0)); g.add(mesh(new TH.BoxGeometry(.16, .12, .12), bronze, sd * 1.4, 1.74, 0)); });
  [1, -1].forEach(sd => { const md = mesh(new TH.CircleGeometry(.3, 28), S({ map: kamonTex(), metalness: .5, roughness: .35, emissive: 0x2a1a00 }), 0, 1.47, sd * 1.335); md.rotation.set(sd * -.22, sd < 0 ? PI : 0, 0); g.add(md);
    const rr = mesh(new TH.TorusGeometry(.3, .025, 6, 32), gold, 0, 1.47, sd * 1.33); rr.rotation.set(sd * -.22, 0, 0); g.add(rr); });
  const ash = mesh(new TH.CircleGeometry(1.28, 40), S({ map: ashTex(), roughness: 1 }), 0, 1.89, 0); ash.rotation.x = -PI / 2; g.add(ash);
  // manojos de senkō (verdes y cafés) con brasas en la punta
  const tips = []; if (FX2) { const B = FX2.B(), Bt = FX2.B(); for (let b = 0; b < 9; b++) { const a = rnd(0, 6.28), r = b ? rnd(.35, .95) : 0, cx = Math.cos(a) * r, cz = Math.sin(a) * r, col2 = [0x5f7a3a, 0x8a5a2a, 0x6b4a2a][b % 3];
      for (let k = 0; k < 9; k++) { const a2 = k / 9 * 6.28, ox = cx + Math.cos(a2) * .05, oz = cz + Math.sin(a2) * .05, L = rnd(.5, .75), tx = ox + Math.cos(a2) * rnd(.06, .16), tz = oz + Math.sin(a2) * rnd(.06, .16); B.seg([ox, 1.86, oz], [tx, 1.88 + L, tz], .014, .014, FX2.shade(col2, rnd(-.05, .05)), 'cyl6'); Bt.add('sph', tx, 1.88 + L, tz, .05, .07, .05, 0xffa040); tips.push([tx, 1.88 + L, tz]); }
      B.add('cyl12', cx, 2.0, cz, .2, .05, .2, 0xb8221a); } // fajilla de papel rojo que ata el manojo
    g.add(B.mesh({ cast: false, m: { roughness: .8 } })); g.add(Bt.mesh({ cast: false, m: { emissive: 0xff4a00, emissiveIntensity: 1.3 } })); }
  const ember = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff8a3a, transparent: true, opacity: .5, depthWrite: false, blending: TH.AdditiveBlending })); ember.position.y = 2.4; ember.scale.setScalar(2.2); g.add(ember);
  // techo de templo sobre cuatro columnas
  for (let q = 0; q < 4; q++) { const a = q * PI / 2 + PI / 4, x = Math.cos(a) * 1.12, z = Math.sin(a) * 1.12; g.add(mesh(new TH.CylinderGeometry(.06, .07, 1.5, 10), bronze, x, 2.72, z)); g.add(mesh(new TH.CylinderGeometry(.1, .1, .08, 10), gold, x, 2.02, z)); g.add(mesh(new TH.CylinderGeometry(.1, .08, .1, 10), gold, x, 3.42, z)); }
  if (FX2) { const RB = FX2.B(); RB.add('box', 0, 3.44, 0, 2.5, .1, 2.5, 0x5a3c20).add('box', 0, 3.52, 0, 2.7, .08, 2.7, 0xc89a3a); FX2.roof(RB, 0, 3.55, 0, 3.2, 3.2, 1.05, { col: 0x557f68, trim: 0xd8a940, soffit: 0x6b4a2e, lift: .42 });
    RB.add('cyl12', 0, 4.7, 0, .34, .1, .34, 0xe0b04a).add('sph', 0, 4.86, 0, .3, .34, .3, 0xe8b84a).add('cone', 0, 5.08, 0, .12, .2, .12, 0xe8b84a);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => RB.add('cyl6', x * 1.5, 3.62, z * 1.5, .03, .22, .03, 0x3a2a18).add('cone', x * 1.5, 3.44, z * 1.5, .14, .2, .14, 0xe0b04a)); // fūtaku
    g.add(RB.mesh({ ao: true, m: { metalness: .45, roughness: .42 } })); }
  // humo que sube de las varitas y sale por los aleros
  const sm = []; for (let q = 0; q < 12; q++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smokeTex(), color: 0xf2eee6, transparent: true, opacity: 0, depthWrite: false })); s.userData = { o: q / 12, a: rnd(0, 6.28) }; g.add(s); sm.push(s); }
  const tick = (t) => { sm.forEach(s => { const u = (t * .16 + s.userData.o) % 1, a = s.userData.a + u * 1.6, r = .25 + 1.5 * Math.min(1, u * 2.4); s.position.set(Math.cos(a) * r, 2.1 + u * 4.2, Math.sin(a) * r); s.scale.setScalar(.7 + u * 2.4); s.material.opacity = Math.sin(u * PI) * .55; });
    ember.material.opacity = .4 + Math.sin(t * 5) * .08 + Math.sin(t * 13) * .05; };
  g.userData.tick = tick; return g; };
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
    F.floor(sc, 0x5cc23a, 120); const ptx = C.canvasTex(256, 256, (g) => { g.fillStyle = '#9c8c6c'; g.fillRect(0, 0, 256, 256); // losas de piedra arenisca, cada una con su tono, bisel claro y junta oscura
      for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) { const x0 = x * 64 + (y % 2) * 32 + 2, y0 = y * 64 + 2, l = 222 + ri(22), gr = g.createLinearGradient(x0, y0, x0 + 60, y0 + 60); gr.addColorStop(0, `rgb(${l},${l - 16},${l - 50})`); gr.addColorStop(1, `rgb(${l - 18},${l - 34},${l - 70})`); g.fillStyle = gr; g.fillRect(x0, y0, 60, 60);
        g.fillStyle = 'rgba(255,250,235,.55)'; g.fillRect(x0, y0, 60, 2); g.fillRect(x0, y0, 2, 60); g.fillStyle = 'rgba(90,70,40,.35)'; g.fillRect(x0, y0 + 58, 60, 2); g.fillRect(x0 + 58, y0, 2, 60);
        for (let q = 0; q < 40; q++) { g.fillStyle = `rgba(${ri(2) ? '120,100,70' : '255,250,235'},${rnd(.1, .35).toFixed(2)})`; g.fillRect(x0 + rnd(3, 57), y0 + rnd(3, 57), rnd(1, 2.5), rnd(1, 2.5)); } } }); ptx.wrapS = ptx.wrapT = TH.RepeatWrapping; ptx.repeat.set(4, 4);
    const plaza = mesh(new TH.CylinderGeometry(R + .4, R + .6, .3, 48), new TH.MeshStandardMaterial({ map: ptx, roughness: .95 }), 0, .15, 0); sc.add(plaza); // bordillo de granito torneado con musgo, franja de laca bermellón y tachones de latón
    sc.add(mesh(lathe([V2(R + .84, 0), V2(R + .82, .34), V2(R + .76, .42), V2(R + .38, .42), V2(R + .31, .36), V2(R + .28, .2)], 128), new TH.MeshStandardMaterial({ map: stoneTex(1, 40, 1), color: 0xd4cec2, roughness: .9, side: 2 })));
    sc.add(mesh(lathe([V2(R + .66, .418), V2(R + .66, .45), V2(R + .48, .45), V2(R + .48, .418)], 128), new TH.MeshStandardMaterial({ color: 0xc8261c, roughness: .22, metalness: .05, emissive: 0x2a0402 })));
    if (G.FZ_FX2) { const B = G.FZ_FX2.B(); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; B.add('hemi', Math.cos(a) * (R + .57), .448, Math.sin(a) * (R + .57), .085, .06, .085, 0xe4b44a); } sc.add(B.mesh({ cast: false, m: { metalness: .75, roughness: .28, flatShading: false, emissive: 0x2a1a00 } })); }
    const FX2 = G.FZ_FX2; const hall = FX2 && FX2.hall ? FX2.hall({ w: 7, d: 4, post: 0xe0261e, roof: 0x2c3e66, shachi: true }) : G.FZ_PARTS.hall ? G.FZ_PARTS.hall(8, 4) : null; if (hall) { hall.position.set(0, 0, -R - 5); sc.add(hall); }
    if (FX2 && FX2.sakura) for (const [x, z] of [[-11, -6], [11, -7], [-13, 3], [13, 2]]) { const tr = FX2.sakura(); tr.position.set(x, 0, z); tr.scale.setScalar(1.5); sc.add(tr); }
    if (FX2) { const B = FX2.B(), L = FX2.B(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ishidoro(B, L, Math.cos(a) * (R + 1.4), Math.sin(a) * (R + 1.4), 1.05, Math.atan2(Math.cos(a), Math.sin(a))); } sc.add(ishiMesh(B, L)); }
    const bu = burner(st); bu.scale.setScalar(.8); sc.add(bu); paisIncienso(st, sc, R);
    const cloud = new TH.Group(); sc.add(cloud); const puffs = []; for (let k = 0; k < 16; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smokeTex(), color: 0xf6f3ec, transparent: true, opacity: .55, depthWrite: false })); s.userData = { a: rnd(0, 6.28), r: rnd(0, 1), y: rnd(.4, 2.6), sp: rnd(.4, 1) }; cloud.add(s); puffs.push(s); }
    // El trazo dorado coincide con el radio que puntúa. Todo el sello
    // se pinta una vez en una textura, sin añadir geometrías ni luces por cuadro.
    const seal = C.canvasTex(256, 256, g => {
      g.translate(128, 128);
      const grad = g.createRadialGradient(0, 0, 5, 0, 0, 117);
      grad.addColorStop(0, 'rgba(56,201,158,.05)');
      grad.addColorStop(.83, 'rgba(0,146,128,.24)');
      grad.addColorStop(1, 'rgba(0,98,95,.65)');
      g.beginPath(); g.arc(0, 0, 117, 0, Math.PI * 2); g.fillStyle = grad; g.fill();
      g.lineWidth = 13; g.strokeStyle = '#084846'; g.stroke();
      g.lineWidth = 7; g.strokeStyle = '#ffd359'; g.stroke();
      for (let j = 0; j < 12; j++) {
        g.rotate(Math.PI / 6);
        g.beginPath(); g.moveTo(0, -90); g.lineTo(6, -103); g.lineTo(0, -112); g.lineTo(-6, -103);
        g.closePath(); g.fillStyle = '#fff7cf'; g.fill();
      }
    });
    const ring = mesh(new TH.PlaneGeometry(256 / 117, 256 / 117),
      new TH.MeshBasicMaterial({ map: seal, transparent: true, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = Y0 + .012; ring.renderOrder = -1; cloud.add(ring);
    // Flecha en el borde del humo. La tangente depende del giro y del
    // desplazamiento radial reales. Señala hacia dónde correr para seguirlo.
    const punta = new TH.BufferGeometry().setFromPoints([
      new TH.Vector3(.36,0,0), new TH.Vector3(-.26,.27,0), new TH.Vector3(-.12,0,0),
      new TH.Vector3(.36,0,0), new TH.Vector3(-.12,0,0), new TH.Vector3(-.26,-.27,0)
    ]);
    const rumbo = mesh(punta, new TH.MeshBasicMaterial({ color:0xfff4b4, side:2 }));
    rumbo.rotation.x = -Math.PI / 2; cloud.add(rumbo);
    const stx = starTex(), P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(Math.cos(a) * 5, Y0, Math.sin(a) * 5); sc.add(mon);
      const rg = mesh(new TH.RingGeometry(.5, .66, 24), new TH.MeshBasicMaterial({ color: col(i), transparent: true })); rg.rotation.x = -Math.PI / 2; rg.position.set(mon.position.x, Y0 + .02, mon.position.z); sc.add(rg); // sombra de color en el piso (se queda abajo al saltar)
      const stars = new TH.Group(); for (let k = 0; k < 3; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: stx, transparent: true, depthWrite: false })); s.scale.setScalar(.32); stars.add(s); } stars.visible = false; sc.add(stars);
      P.push({ mon, rg, stars, s0: mon.scale.x, in: [0, 0], v: new TH.Vector3(), kb: new TH.Vector3(), y: 0, vy: 0, slam: false, stun: 0, cd: 0, luck: 0, cpu: G.FZ_CPU(S0.pl[i]), lag: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'b', rnd(.25, .5)), seen: new TH.Vector3(), aggr: rnd(.35, .8), think: 0 }); }
    // cámara que mete toda la plaza según la forma de la pantalla
    const a0 = (st.cam && st.cam.aspect) || 1.4, tv = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), need = Math.max((R + 1) / (tv * a0), (R + 1.5) / tv * .8);
    st.look(new TH.Vector3(0, 0, .6), need * .7 / (st.portrait ? 1.3 : 1), need * .82 / (st.portrait ? 1.25 : 1)); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let go = false; const V3 = () => new TH.Vector3();
    const flat = (p, q) => Math.hypot(p.mon.position.x - q.mon.position.x, p.mon.position.z - q.mon.position.z);
    const knock = (q, fx, fz, pow, stun) => {
      // Los cuatro recuperan el control antes de que otro jugador pueda encadenar un golpe.
      q.proteccion = stun + .5;
      const d = Math.hypot(fx, fz) || 1; q.kb.set(fx / d * pow, 0, fz / d * pow); q.stun = Math.max(q.stun, stun); q.vy = Math.max(q.vy, 3); const AN = G.FZ_ANIM; if (AN && AN.dizzy && q.mon.userData.has && q.mon.userData.has('hurt')) { act(q.mon, stun > 1 ? 'fall' : 'hurt', .5); clearTimeout(q.dzT); q.dzT = setTimeout(() => go && AN.dizzy(q.mon, Math.max(.6, q.stun)), stun > 1 ? 900 : 380); } else act(q.mon, 'fall', stun + .4); };
    const jump = (i) => { const p = P[i]; if (!go || p.stun > 0) return;
      // Un toque justo antes de pisar se guarda y sale al tocar el suelo.
      if (p.y > .001 && p.vy < 0 && !p.slam && p.y < .25) { p.reserva = true; return; }
      if (p.y <= .001) { p.reserva = false; p.vy = 7.5; act(p.mon, 'jump', .9); C.tone(420, 0, .12, 'sine', .05, 700); pads.air(i, true); }
      else if (!p.slam && p.y > .25) { p.slam = true; p.vy = 0; p.carga = .11; C.tone(700, 0, .15, 'sawtooth', .04, 200); } };
    const hit = (i) => { const p = P[i]; if (!go || p.stun > 0 || p.cd > 0) return; p.cd = .9; let best = null, bd = 1.5; P.forEach((q, j) => { if (j === i || q.y > 1 || q.proteccion > 0) return; const d = flat(p, q); if (d < bd) { bd = d; best = q; } });
      const fx = best ? best.mon.position.x - p.mon.position.x : Math.sin(p.mon.rotation.y), fz = best ? best.mon.position.z - p.mon.position.z : Math.cos(p.mon.rotation.y); p.mon.rotation.y = Math.atan2(fx, fz); p.v.x += fx * 3; p.v.z += fz * 3;
      act(p.mon, p.mon.userData.has && p.mon.userData.has('punch') ? 'punch' : 'cheer', .6); C.tone(260, 0, .1, 'square', .05, 120);
      if (best) { knock(best, fx, fz, 9, .6); const at = best.mon.position.clone().setY(best.mon.position.y + 1); st.burst(at, ['#ffd23a', '#ffffff', '#ff7a3a'], 16, { spd: 4, size: .35 }); FM5 && FM5.pop ? FM5.pop(st, at.clone().setY(at.y + .6), '¡PAF!', '#ffd23a') : 0; C.sfx.bump && C.sfx.bump(); } };
    const FM5 = G.FZM5; const pads = smokePads(S0.pl, (i, x, y) => { P[i].in = [x, y]; }, jump, hit);
    const points = p => Math.floor(p.luck * 10 + 1e-7);
    let ca = rnd(0, 6.28), cr = 3.5, cv = 1, corriente = 1, turn = 0; const cpos = new TH.Vector3(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos);
    await C.countdown(); go = true; const D = 30, ck = F.clock(D); let chimeT = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); bu.userData.tick(t); const rad = 2.1 - t / D * .9;
      turn -= dt;
      if (turn <= 0) {
        turn = (st.edicion==='g:incienso') ? rnd(.95,1.85) : rnd(1.5, 3.2);
        corriente = (Math.random() < .5 ? -1 : 1) * rnd(.35,.6)*(1+t/D*((st.edicion==='g:incienso') ? 1.15 : .5));
      }
      // Al cambiar de dirección el humo se recoge antes de desviarse.
      cv += (corriente - cv) * (1-Math.exp(-dt*5));
      const x0 = cpos.x, z0 = cpos.z;
      ca += cv * dt / Math.max(1.5, cr) * 2.2; cr += (Math.sin(t * .7) * 1.6 + 3.8 - cr) * dt * .5; cpos.set(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos); ring.scale.setScalar(rad); ring.rotation.z = t * .32;
      const ang = Math.atan2(cpos.z - z0, cpos.x - x0);
      const giro = -ang - rumbo.rotation.z;
      rumbo.rotation.z += Math.atan2(Math.sin(giro), Math.cos(giro)) * (1 - Math.exp(-dt * 17));
      rumbo.position.set(Math.cos(rumbo.rotation.z) * (rad + .32), Y0 + .04, -Math.sin(rumbo.rotation.z) * (rad + .32));
      puffs.forEach(s => { const u = s.userData; u.a += dt * u.sp; u.y += dt * .5; if (u.y > 2.8) u.y = .4; s.position.set(Math.cos(u.a) * u.r * rad * .8, u.y, Math.sin(u.a) * u.r * rad * .8); s.scale.setScalar(rad * (1 + u.y * .25)); s.material.opacity = .25 * Math.sin((u.y - .4) / 2.4 * Math.PI); });
      const inC = (p) => Math.hypot(p.mon.position.x - cpos.x, p.mon.position.z - cpos.z) < rad;
      P.forEach((p, i) => { p.cd = Math.max(0, p.cd - dt * (inC(p) ? 1 : 1.3)); pads.cd(i, 1 - p.cd / .9); if (p.stun > 0) p.stun -= dt;
        p.proteccion = Math.max(0, (p.proteccion || 0) - dt);
        if (p.cpu && p.stun <= 0) { p.seen.lerp(cpos, Math.min(1, dt / p.lag)); const d = p.seen.clone().sub(p.mon.position); d.y = 0; const l = d.length(); p.in = l > .4 ? [d.x / l * .85, d.z / l * .85] : [0, 0];
          p.think -= dt; if (p.think <= 0) { p.think = rnd(.35, .8); const near = P.filter((q, j) => j !== i && !(q.proteccion > 0) && flat(p, q) < 1.3); const inside = inC(p);
            if (near.length && p.cd <= 0 && Math.random() < p.aggr * (inside ? .9 : .5)) hit(i);
            else if (p.y <= 0 && P.some((q, j) => j !== i && flat(p, q) < 2.2) && Math.random() < p.aggr * .3) { jump(i); p.slamAt = t + rnd(.35, .55); } } // salta para aplastar
          if (p.slamAt && t >= p.slamAt) { p.slamAt = 0; jump(i); } }
        const ctl = p.stun > 0 ? 0 : 1; p.v.x += (p.in[0] * 5.5 * ctl - p.v.x) * Math.min(1, dt * 7); p.v.z += (p.in[1] * 5.5 * ctl - p.v.z) * Math.min(1, dt * 7);
        p.mon.position.x += (p.v.x + p.kb.x) * dt; p.mon.position.z += (p.v.z + p.kb.z) * dt; p.kb.multiplyScalar(Math.pow(.02, dt));
        // salto y caída
        // Antes de aplastar se queda un instante en el aire y gira: se ve venir y se siente el peso.
        if (p.carga > 0) { p.carga -= dt; p.mon.userData.lean = -.2; if (p.carga <= 0) { p.vy = -17; p.mon.userData.lean = 0; } }
        else if (p.y > 0 || p.vy > 0) { p.vy -= GR * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; pads.air(i, false); const was = p.slam; let encima = false; p.slam = false; p.vy = 0;
            if (was) { C.tone(90, 0, .35, 'triangle', .14, 50); st.burst(p.mon.position.clone().setY(Y0 + .2), ['#e6cd98', '#fff3d6', '#c9a46a'], 26, { spd: 5, size: .5, g: 4 }); { const J = G.FZ_JUGO; J?.piso(p.mon.position, 1.3, 0xf3dfb4, .7); G.FZ_CAMFX?.kick?.(1); }
              P.forEach((q, j) => { if (j === i || q.y > .6 || q.proteccion > 0) return; const d = flat(p, q); if (d < 1.8) { if (d < 1) encima = true; knock(q, q.mon.position.x - p.mon.position.x, q.mon.position.z - p.mon.position.z, 7, 1.3); if (FM5 && FM5.pop) FM5.pop(st, q.mon.position.clone().setY(2.2), '¡PLAF!', '#ff9a3a'); } });
              // Caer justo encima de alguien rebota: otro toque en el aire aplasta de nuevo.
              if (encima) { p.vy = 6.4; pads.air(i, true); G.FZ_JUGO?.freno(75); act(p.mon, 'jump', .7); C.tone(420, .03, .16, 'sine', .06, 860); } }
            else C.tone(200, 0, .06, 'sine', .03);
            if (p.reserva) { p.reserva = false; if (!encima) jump(i); } } }
        p.mon.position.y = Y0 + p.y;
        P.forEach((q, j) => { if (j === i || Math.abs(p.y - q.y) > .8) return; const dx = p.mon.position.x - q.mon.position.x, dz = p.mon.position.z - q.mon.position.z, d = Math.hypot(dx, dz); if (d < .9 && d > 0) { p.mon.position.x += dx / d * (.9 - d) * .5; p.mon.position.z += dz / d * (.9 - d) * .5; } });
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (r < 1.3) {
          // Al caer exactamente sobre el incensario, salir hacia el carril propio.
          const a = r > .0001 ? Math.atan2(p.mon.position.z, p.mon.position.x) : i / n * Math.PI * 2 + .4;
          p.mon.position.x = 1.3 * Math.cos(a); p.mon.position.z = 1.3 * Math.sin(a);
        }
        if (p.stun <= 0 && Math.hypot(p.v.x, p.v.z) > .5) C.turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt);
        // El retroceso y las estrellas comunican el golpe sin aplastar la malla.
        p.rg.position.set(p.mon.position.x, Y0 + .02, p.mon.position.z); p.rg.scale.setScalar(1 - Math.min(.5, p.y * .15)); p.rg.material.opacity = 1 - Math.min(.6, p.y * .2);
        p.stars.visible = p.stun > 0 && !(G.FZ_ANIM && G.FZ_ANIM.dizzy && p.mon.userData.has && p.mon.userData.has("hurt")); if (p.stars.visible) { p.stars.position.copy(p.mon.position).setY(p.mon.position.y + 1.6); p.stars.children.forEach((s, k) => { const a = t * 6 + k * 2.09; s.position.set(Math.cos(a) * .4, Math.sin(t * 9 + k) * .05, Math.sin(a) * .4); }); }
        const inside = inC(p);
        if (inside) {
          p.luck += dt;
          if (!p.dentro) {
            p.mon.userData.mood?.('smile',.45);
            // Humo al entrar en el brasero. El borde no parpadea al disputarlo.
            if (!p.ultimoHumo || t-p.ultimoHumo>1.2) G.FZ_HUELLA?.(st,i,p.mon,'M-10 9Q-5 3-8-3Q-12-11 0-14Q-5-8 6-3Q17 8-10 9Z','#bc78fe',5,1.52,.16);
            p.entrada=.42; p.ultimoHumo=t;
            if (!p.cpu) C.tone(670,0,.08,'sine',.028);
          }
        }
        p.dentro=inside;
        p.entrada=Math.max(0,(p.entrada||0)-dt);
        if (p.slam) {
          p.rg.scale.setScalar(1.8 / .66);
          p.rg.material.opacity = .65;
        } else if (p.proteccion > 0 && p.stun <= 0) {
          p.rg.scale.setScalar(1.12 + .62 * p.proteccion);
          p.rg.material.opacity = .5 + p.proteccion;
        } else if (inside) p.rg.scale.setScalar(1.12 + .08 * Math.sin(t * 6) + p.entrada*.7);
        const pts = points(p);
        st.grada?.fase(i,p.stun>0?'pena':p.proteccion>0?'triunfo':inside?'alegria':'atento');
        const aviso = (inside ? '<b style="color:#006058">' + pts + ' · Sube</b>' : String(pts) + (!p.cpu && p.stun<=0 ?
          ' · '+(Math.abs(cpos.x-p.mon.position.x)>Math.abs(cpos.z-p.mon.position.z) ?
            (cpos.x>p.mon.position.x?'→':'←') : (cpos.z>p.mon.position.z?'↓':'↑')) : '')) + (p.stun > 0 ? ' · Golpe' : p.proteccion > 0 ? ' · Escudo' : '');
        if (aviso !== p.aviso) { p.aviso = aviso; tg.set(i, aviso); }
        tg.guia?.(i,p.cd>0 && p.stun<=0 ? 1-p.cd/.9 : null,.88,1);
      });
      chimeT -= dt; if (chimeT <= 0) { chimeT = .5; if (P.some(p => inC(p))) C.tone(1200 + ri(4) * 200, 0, .25, 'sine', .025); }
      tg.place(); return t >= D; });
    go = false; pads.off(); ck.rm();
    // La clasificación usa las mismas décimas que se enseñan, incluidos los empates.
    const order = F.rankBy(n, i => points(P[i]));
    P.forEach((p, i) => {
      p.stars.visible = false; p.mon.scale.setScalar(p.s0); p.mon.position.y = Y0;
      p.rg.scale.setScalar(1); p.rg.material.opacity = 1;
      tg.set(i, points(p) + ' pts');
    });
    tg.place();
    // Varios saltos pueden acabar sobre el mismo punto del humo. Con el
    // marcador ya cerrado, dar un paso para abrir el grupo antes del saludo.
    const desde = P.map(p => p.mon.position.clone()), destinos = desde.map(v => v.clone());
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < n; i++) {
        const a = destinos[i];
        for (let j = 0; j < i; j++) {
          const b = destinos[j], dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz);
          if (d >= 1.35) continue;
          const paso = (1.35 - d) / 2;
          const x = d < .01 ? paso : paso * dx / d, z = d < .01 ? 0 : paso * dz / d;
          a.x += x; a.z += z; b.x -= x; b.z -= z;
        }
      }
      for (const a of destinos) {
        const r = Math.hypot(a.x, a.z), limite = Math.max(1.3, Math.min(R - .4, r));
        if (r < .001) { a.x = 1.3; a.z = 0; }
        else if (r !== limite) { a.x *= limite / r; a.z *= limite / r; }
      }
    }
    const recoger = k => P.forEach((p, i) => {
      p.mon.position.lerpVectors(desde[i], destinos[i], k);
      p.rg.position.set(p.mon.position.x, Y0 + .02, p.mon.position.z);
    });
    await F.remate(st, P, order, 1300, { tags: tg, recoger, destinos, festejo: order.sc[0] > 0, altura: 1.8, elevacion: .61 });
    tg.rm(); return order;
  } };

const NM = { kane: '¡Gooong!', temizu: 'Agua Pura', incienso: 'Humo de la Suerte' }; Object.keys(NM).forEach(k => { if (MINI[k]) MINI[k].n = NM[k]; });
})();
