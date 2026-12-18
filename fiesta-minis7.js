// Kotodama: minijuegos de la Fiesta Kotodama, tanda 7 (para todos). Diseños propios con cultura japonesa.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const win = async (st, P, order, obj = (p) => p.mon) => { const C = X(), w = P[order[0]], o = obj(w); act(w.mon, 'dance', 3); st.confetti(o.getWorldPosition(V3()).add(V3(0, 2.5, 0)), 60); C.sfx.fan(); await sleep(1600); };

// ===================== 1) Tako: mantén tu cometa en el viento =====================
// Año Nuevo: campo verde, sol del primer amanecer, Fuji, santuario en la colina, ciruelos en flor, pinos y kadomatsu
// ---------- paisajes deslumbrantes (G.FZ_PAIS2, fiesta-paisaje.js) ----------
// Cometa: primer amanecer del año (hatsuhinode), rayos dorados, Fuji, mar de nubes rosado y grullas
const paisTako = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null;
  const V = PA.dress(st, sc, 'alba', { fuji: [14, 60, 24], tune: { sun: [-14, 9] }, parts: [['polvo', { n: 80, box: [50, 24, 30], at: [0, 2, -10] }]], clouds: 12, cloudO: { y: 34, s: 1.2 } });
  V.belt({ kinds: ['cedro', 'pino', 'sakura'], n: 24, x0: -80, x1: 80, z0: -70, z1: -46, s0: 8, s1: 13 });
  V.flock({ n: 9, r: 120, h: 40, a: -.2 }); V.flock({ n: 7, r: 150, h: 55, a: .5, v: .014 }); return V; };
// Onsen: noche de invierno en un onsen de montaña, luna, nieve que cae, cedros nevados y faroles cálidos
const paisOnsen = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'noche', { fuji: [-12, 32, 20], rh: .7, tune: { sun: [18, 22], snow: .4 }, parts: [['nieve', { n: 260, box: [30, 12, 22], at: [0, 0, -2] }]], clouds: 0, fogN: 40, fogF: 200 });
  PA.hideFloors(sc); V.ground('nieve', 0xc8d4e8, 300, 80); V.patch('losas', 0x9a958c, 14, 11, 0, 0, 3);
  V.belt({ kinds: ['nevado', 'nevado', 'pino'], n: 14, z0: -12, z1: -6, s0: 5, s1: 7.5 }); V.belt({ kinds: ['nevado', 'nevado'], n: 20, z0: -40, z1: -22, s0: 7, s1: 11, wide: 1.2 });
  if (FX2) { V.add(FX2.house({ w: 4, d: 3, h: 1.6, roof: 0xe8eef8, wood: 0x4a2e1e }), -9, 0, -10, 1.2, .3); V.add(FX2.house({ w: 3, d: 2.6, h: 1.4, roof: 0xe8eef8, wood: 0x4a2e1e }), 9.5, 0, -11, 1.2, -.4); }
  V.lamps([[-6, 2.2, -5], [6.5, 2.2, -5], [-10.5, 2, -7.5], [10, 2, -8]], { r: .3 }); return V; };
// Kusudama: tarde de festival (matsuri) con puestos, cuerdas de faroles y montañas al atardecer
const paisKusu = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'atardecer', { fuji: [8, 30, 20], rh: .6, parts: [['momiji', { n: 90, box: [30, 10, 24], at: [0, 0, -4] }]], clouds: 9 });
  PA.hideFloors(sc); V.ground('musgo', 0x6a7a40, 300, 80); V.patch('tierra', 0x9e8a6a, 20, 16, 0, 0, 4);
  if (FX2) { [-9.5, -6.5, 6.5, 9.5].forEach((x, k) => V.add(FX2.stall([0xd42a1e, 0x2a6cd4, 0xe0a020, 0x1f9a6a][k]), x, 0, -4.5, 1.2, 0)); V.add(FX2.pagoda(5), -16, 0, -26, 1.3, .4); }
  V.lampLine(-12, -3, 4, -6.5, 5); V.lampLine(3, 12, 4, -6.5, 5);
  V.belt({ kinds: ['momiji', 'ginkgo', 'momiji', 'pino'], n: 12, z0: -18, z1: -12, s0: 5, s1: 7, skip: (x) => Math.abs(x) < 6 });
  V.belt({ kinds: ['cedro', 'momiji', 'cedro'], n: 18, z0: -44, z1: -26, s0: 7, s1: 11, wide: 1.2 }); V.flock({ n: 7, r: 150, h: 30 }); return V; };
// Pachinko: salón abierto a una calle de neón de noche (edificios con ventanas, letreros verticales con kanji)
const paisPachi = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null;
  const V = PA.dress(st, sc, 'neon', { ridges: [{ r: 260, h: 40, amp: .8, f: 3, mix: .55, mist: .5 }], clouds: 0, noRays: 1, fogN: 70, fogF: 230 }); V.city({ n: 28, z: -34, span: 130 }); V.city({ n: 22, z: -70, span: 200 }); return V; };
const takoBack = (st, sc) => { const C = X(), TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS, pick = (a) => a[ri(a.length)]; const PV = paisTako(st, sc);
  const gt = C.canvasTex(256, 256, (g) => { g.fillStyle = PV ? '#6a9a44' : '#5cc93a'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 1400; k++) { g.fillStyle = pick(PV ? ['#5a8a3a', '#7aa850', '#8ab85a', '#4a7a30'] : ['#4fb82f', '#6dd94a', '#7ee05a', '#44a82a']); g.fillRect(Math.random() * 256, Math.random() * 256, 2, 5); } });
  gt.wrapS = gt.wrapT = TH.RepeatWrapping; gt.repeat.set(30, 30); const f = mesh(new TH.PlaneGeometry(160, 160), new TH.MeshStandardMaterial({ map: gt, roughness: 1 })); f.rotation.x = -Math.PI / 2; sc.add(f);
  const path = mesh(new TH.PlaneGeometry(60, 2.6), Mt(0xe3c48e, { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .02, 3.6); sc.add(path);
  // sol del primer amanecer (hatsuhinode) con halo
  const sun = mesh(new TH.CircleGeometry(7, 40), new TH.MeshBasicMaterial({ color: 0xff5a1f, fog: false })); sun.position.set(-30, 30, -120); if (!PV) sc.add(sun);
  const halo = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffb03a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, fog: false })); halo.scale.setScalar(46); halo.position.set(-30, 30, -119); if (!PV) sc.add(halo);
  // nubes esponjosas que pasean
  const clouds = []; for (let k = 0; k < 9; k++) { const c = new TH.Group(); const m = new TH.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe9d6, emissiveIntensity: .35, roughness: 1 });
    for (let j = 0; j < 5; j++) { const r = rnd(1.1, 2.1); c.add(mesh(new TH.SphereGeometry(r, 14, 10), m, (j - 2) * 1.4 + rnd(-.3, .3), (j === 2 ? .7 : 0) + rnd(-.2, .3), rnd(-.4, .4))); }
    c.scale.set(1, .7, .8); c.position.set(rnd(-45, 45), rnd(15, 24), rnd(-45, -28)); if (!PV) sc.add(c); clouds.push(c); }
  if (FX2 && FX2.fuji) { const fj = FX2.fuji(55, 30); fj.position.set(18, -1, -125); if (!PV) sc.add(fj);
    if (!PV) for (let k = 0; k < 8; k++) { const m = FX2.mount ? FX2.mount(rnd(14, 20), rnd(6, 10), [0x2e9a4a, 0x3fb55a, 0x58c46a, 0x2a8a40]) : null; if (m) { m.position.set(-60 + k * 17, 0, -70 - rnd(0, 10)); sc.add(m); } }
    // colina con santuario: pagoda, salón y torii
    const hill = mesh(new TH.SphereGeometry(14, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), Mt(PV ? 0x5f8a3e : 0x4fbf3a, { roughness: 1 })); hill.scale.y = .35; hill.position.set(-24, 0, -40); sc.add(hill);
    const pg = FX2.pagoda(5, { body: 0xe0261e, roof: 0x2c3e66 }); pg.position.set(-27, 4.3, -42); sc.add(pg); const hl = FX2.hall({ w: 5, d: 3.4, post: 0xe0261e, roof: 0x2c3e66 }); hl.position.set(-19, 3.6, -40); sc.add(hl);
    const tr = PT.torii(2, 0xff3b2e); tr.position.set(-14, 0, -28); sc.add(tr);
    const UME = [0xff4f8b, 0xff7aa8, 0xff3d7a, 0xffa3c4];
    for (const [x, z] of [[-16, -14], [15, -15], [-25, -20], [26, -21], [-8, -24], [9, -26], [-34, -12], [34, -12]]) { const t = Math.abs(x) > 20 ? FX2.pine() : FX2.sakura(UME); t.position.set(x, 0, z); t.scale.setScalar(rnd(1.4, 1.9)); sc.add(t); }
    for (let k = 0; k < 16; k++) { const b = FX2.bush(pick([0x2f9a3a, 0x3aa84a]), pick([0xff4f8b, 0xffd23a, 0xffffff, 0xff7a3a])); b.position.set(rnd(-30, 30), 0, rnd(-13, -8)); b.scale.setScalar(rnd(1, 1.5)); sc.add(b); }
    for (const x of [-9, 9]) { const c = FX2.chochin(.5); c.position.set(x, 2.6, -9.5); sc.add(c); sc.add(mesh(new TH.CylinderGeometry(.08, .1, 2.2, 8), Mt(0x5a3a22), x, 1.1, -9.5)); }
  }
  // cometas lejanas de otros niños
  const far = []; for (let k = 0; k < 5; k++) { const t2 = C.canvasTex(64, 80, (g) => { g.fillStyle = pick(['#ff3b2e', '#1e88e5', '#ffd23a', '#8e24aa', '#00a676']); g.fillRect(0, 0, 64, 80); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 40, 18, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 76); });
    const kk = mesh(new TH.PlaneGeometry(1.2, 1.5), new TH.MeshBasicMaterial({ map: t2, side: 2 })); kk.position.set(rnd(-40, 40), rnd(14, 22), rnd(-50, -35)); sc.add(kk); far.push(kk); }
  return (t, dt) => { clouds.forEach((c, k) => { c.position.x += dt * (.4 + k * .05); if (c.position.x > 55) c.position.x = -55; }); far.forEach((k2, j) => { k2.rotation.z = Math.sin(t * 1.3 + j) * .25; k2.position.y += Math.sin(t * 1.1 + j * 2) * dt * .3; }); }; };
// kadomatsu: tres bambúes cortados en diagonal, pino, ciruelo y base de paja
const kadomatsu = () => { const TH = T(), g = new TH.Group(); [[0, 1.3], [-.16, 1.0], [.16, .85]].forEach(([x, h], k) => { const b = mesh(new TH.CylinderGeometry(.09, .09, h, 10), Mt(0x5cae3a), x, h / 2 + .2, k === 0 ? -.05 : .06); g.add(b);
    const cap = mesh(new TH.CircleGeometry(.09, 10), Mt(0xd9e8b0), x, h + .2, k === 0 ? -.05 : .06); cap.rotation.x = -1.1; g.add(cap); });
  g.add(mesh(new TH.CylinderGeometry(.34, .38, .5, 14), Mt(0xd8b56a, { roughness: 1 }), 0, .25, 0)); for (let k = 0; k < 3; k++) { const r = mesh(new TH.TorusGeometry(.37, .03, 4, 18), Mt(0x6b4a2a), 0, .1 + k * .16, 0); r.rotation.x = Math.PI / 2; g.add(r); }
  for (let k = 0; k < 6; k++) { const a = k * 1.05; g.add(mesh(new TH.ConeGeometry(.13, .45, 6), Mt(0x2f7a3a), Math.cos(a) * .25, .65, Math.sin(a) * .25)); }
  for (let k = 0; k < 4; k++) g.add(mesh(new TH.SphereGeometry(.06, 8, 6), Mt(0xff3d7a), rnd(-.25, .25), rnd(.6, .9), .28)); return g; };
// cara pintada de la cometa (edo-dako): franjas del color del jugador, sol, olas y kanji grande
const kiteTex = (i) => X().canvasTex(256, 320, (c) => { const cc = X().COLS[i]; c.fillStyle = '#fff6e0'; c.fillRect(0, 0, 256, 320);
  c.fillStyle = cc; c.fillRect(0, 0, 256, 46); c.fillRect(0, 274, 256, 46); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(128, 150, 92, 0, 7); c.fill(); c.fillStyle = '#ff5a1f'; c.beginPath(); c.arc(128, 150, 74, 0, 7); c.fill();
  c.strokeStyle = '#1e5fb0'; c.lineWidth = 6; for (let r = 0; r < 2; r++) for (let x = -20; x < 280; x += 40) { c.beginPath(); c.arc(x + r * 20, 274 - r * 14, 20, Math.PI, 0); c.stroke(); }
  c.font = '900 120px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#fff'; const kj = ['龍', '福', '夢', '風'][i]; c.strokeText(kj, 128, 150); c.fillStyle = '#1a1a1a'; c.fillText(kj, 128, 150);
  c.strokeStyle = '#4a2e14'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 310); c.lineWidth = 4; c.beginPath(); c.moveTo(5, 5); c.lineTo(251, 315); c.moveTo(251, 5); c.lineTo(5, 315); c.globalAlpha = .18; c.stroke(); });
// franja de viento: corrientes que suben, en una textura que se desplaza
const windTex = () => { const t = X().canvasTex(128, 512, (c) => { const gr = c.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,210,58,0)'); gr.addColorStop(.25, 'rgba(255,210,58,.35)'); gr.addColorStop(.5, 'rgba(255,240,170,.5)'); gr.addColorStop(.75, 'rgba(255,210,58,.35)'); gr.addColorStop(1, 'rgba(255,210,58,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 512);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; for (let k = 0; k < 14; k++) { const x = 18 + Math.random() * 92, y = Math.random() * 512, L = 40 + Math.random() * 70; c.lineWidth = 2 + Math.random() * 4; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 14, y - L * .33, x - 14, y - L * .66, x, y - L); c.stroke(); } });
  t.wrapS = t.wrapT = T().RepeatWrapping; return t; };
MINI.tako = { noDress: true, n: 'Cometa en el Viento', e: '🪁', d: 'Año Nuevo: todos vuelan su cometa japonesa. La franja de viento dorado se mueve de un lado a otro: mueve tu cometa con las flechas para que se quede dentro. Dentro del viento tu cometa sube y sube sin parar (más rápido si no te sales); fuera, baja. Puntos: segundos dentro × 5 + metros de altura al final. 25 segundos.', how: () => '◀ ▶ Sigue el viento',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2f8cff', '#9fd8ff', '#ffe2b0'); st.setScene(sc); const n = S0.pl.length, D = 25;
    const bg = takoBack(st, sc);
    // en vertical los carriles se acercan y el movimiento se dibuja más angosto (la mecánica no cambia)
    const a0 = (st.cam && st.cam.aspect) || 1.4, VX = a0 < 1 ? .72 : 1, LW = a0 < 1 ? 3.1 : 4.2;
    const P = []; for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * LW, g = new TH.Group(); g.position.set(cx, 0, 0); sc.add(g);
      const wt = windTex(); const zone = mesh(new TH.PlaneGeometry(1.5 * VX, 9), new TH.MeshBasicMaterial({ map: wt, transparent: true, opacity: .8, depthWrite: false, side: 2 }), 0, 6.5, -2.2); g.add(zone);
      const sparks = []; for (let k = 0; k < 6; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffe27a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.35); s.userData.o = rnd(0, 9); zone.add(s); sparks.push(s); }
      const kite = new TH.Group(); g.add(kite); const kg = new TH.PlaneGeometry(1.3, 1.65, 8, 8), kp = kg.attributes.position; for (let k = 0; k < kp.count; k++) { const x = kp.getX(k) / .65; kp.setZ(k, -.2 * x * x); } kg.computeVertexNormals(); // arqueada por el viento
      kite.add(mesh(kg, new TH.MeshStandardMaterial({ map: kiteTex(i), side: 2, roughness: .75 })));
      const bam = Mt(0xc9a46a); [[0, 0, 1.85, 0], [0, 0, 1.6, Math.PI / 2]].forEach(([x, y, L, r]) => { const b = mesh(new TH.CylinderGeometry(.022, .022, L, 5), bam, x, y, .03); b.rotation.z = r; kite.add(b); });
      const tails = [-.55, .55].map(sx => { const segs = []; for (let k = 0; k < 9; k++) { const b = mesh(new TH.BoxGeometry(.14, .26, .02), Mt(k % 2 ? 0xffffff : col(i))); kite.add(b); segs.push(b); } return { sx, segs }; });
      const sline = new TH.Line(new TH.BufferGeometry().setFromPoints(Array.from({ length: 18 }, () => V3())), new TH.LineBasicMaterial({ color: 0xfafafa })); sline.frustumCulled = false; g.add(sline);
      const spool = mesh(new TH.CylinderGeometry(.12, .12, .22, 12), Mt(0x9b5a2a), .35, 1.05, 1.75); spool.rotation.z = Math.PI / 2; g.add(spool);
      const km = kadomatsu(); km.position.set(-1.45 * VX - .2, 0, 1.6); g.add(km);
      const mat = mesh(new TH.CircleGeometry(.85, 24), Mt(col(i), { roughness: 1 }), 0, .03, 1.6); mat.rotation.x = -Math.PI / 2; g.add(mat);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(0, 0, 1.6); g.add(mon);
      P.push({ g, zone, wt, sparks, kite, tails, sline, mon, x: 0, v: 0, in: 0, h: 3, alt: 10, run: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.55, .9)), ix: 0, cool: 0, was: false }); }
    // cámara que mete a todos (personajes de las orillas y cometas hasta arriba) según la forma de la pantalla
    const tv = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), hw = (n - 1) * LW / 2 + 1.9 * VX + 1.3, dd = Math.max(hw / (tv * a0), 4.9 / tv) + 1.6;
    st.look(V3(0, 4.1 + (st.portrait ? Math.max(0, dd * tv - 5.7) * .45 : 0), 0), dd / (st.portrait ? 1.3 : 1), 1.4 / (st.portrait ? 1.25 : 1)); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.kite), 'sm'); P.forEach((p, i) => { p.kite.userData.tagY = 1.2; tg.set(i, '10 m · 0 s'); });
    const press = (i, s) => { const p = P[i]; p.v += (s ? 1 : -1) * 1.5; C.tone(500 + s * 80, 0, .04, 'sine', .03); };
    const off = F.pads2(S0.pl, press); await C.countdown(); st._fzGo = true; const ck = F.clock(D); const seed = rnd(0, 9);
    await F.runLoop(st, (t, dt) => { ck.set(t); bg(t, dt); const zx = Math.sin(t * .9 + seed) * 1.15 + Math.sin(t * 2.1 + seed * 2) * .35 * Math.min(1, t / 10);
      P.forEach((p, i) => { p.zone.position.x = zx * VX; p.wt.offset.y -= dt * .9; const gust = Math.sin(t * 1.7 + i * 1.3) * .6; // ráfaga que empuja
        if (p.cpu) { p.cool -= dt; if (p.cool <= 0) { const err = (1 - p.skill) * Math.sin(t * 1.3 + i) * .9; const d = (zx + err) - (p.x + p.v * .45); if (Math.abs(d) > .2) press(i, d > 0 ? 1 : 0); p.cool = rnd(.18, .35); } }
        p.v += gust * dt; p.v *= Math.pow(.25, dt); p.x += p.v * dt; p.x = Math.max(-1.9, Math.min(1.9, p.x));
        const inside = Math.abs(p.x - zx) < .75;
        // dentro del viento la cometa SIEMPRE sube (más rápido mientras más tiempo seguido); fuera baja. La altura visual se comprime para que siga subiendo sin salirse.
        if (inside) { p.in += dt; p.run += dt; p.alt += dt * (3 + Math.min(4, p.run * .5)); } else { p.run = 0; p.alt = Math.max(5, p.alt - dt * 4); }
        p.h = 3 + 3.9 * (1 - Math.exp(-(p.alt - 5) / 40)); p.kite.scale.setScalar(1 - .22 * (p.h - 3) / 3.9);
        if (inside && !p.was) { st.burst(p.kite.getWorldPosition(V3()), ['#ffe27a', '#ffffff'], 6, { spd: 1.2, size: .3 }); } p.was = inside;
        p.zone.material.opacity = inside ? .95 : .55; p.sparks.forEach((s, k) => { const u = ((t * .35 + s.userData.o) % 1); s.position.set(Math.sin(t * 2 + k) * .45 * VX, -4.5 + u * 9, .05); s.material.opacity = Math.sin(u * Math.PI) * (inside ? 1 : .5); });
        const kx = p.x * VX, ky = p.h + Math.sin(t * 3 + i) * .15; p.kite.position.set(kx, ky, -2); p.kite.rotation.z = -p.v * .15 + Math.sin(t * 4 + i) * .08; p.kite.rotation.x = -.15 + Math.sin(t * 2.3 + i) * .06;
        p.tails.forEach(({ sx, segs }, j) => segs.forEach((b, k) => { b.position.set(sx * (1 - k * .05) + Math.sin(t * 6 - k * .7 + j) * .045 * (k + 1) + p.v * .03 * k, -.85 - k * .27, -.02 * k); b.rotation.z = Math.sin(t * 6 - k * .7 + j) * .3; }));
        p.mon.rotation.y = Math.max(-.5, Math.min(.5, kx * .25)); // mira hacia su cometa
        // hilo con curva (cuelga un poco) desde las manos hasta la cometa
        const a = V3(.3, 1.15, 1.75), b = V3(kx, ky - .55, -2), arr = p.sline.geometry.attributes.position; for (let k = 0; k < 18; k++) { const u = k / 17; arr.setXYZ(k, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * .45, a.z + (b.z - a.z) * u); } arr.needsUpdate = true;
        tg.set(i, `${Math.round(p.alt)} m · ${(Math.round(p.in * 10) / 10).toFixed(1)} s`); });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('¡A recoger las cometas!', 1000);
    // puntaje mezclado: tiempo dentro del viento + altura final de la cometa
    P.forEach((p, i) => { p.pts = Math.round(p.in * 5 + p.alt); tg.set(i, `${(Math.round(p.in * 10) / 10).toFixed(1)} s × 5 + ${Math.round(p.alt)} m = ${p.pts}`); H5().pop(st, p.kite.getWorldPosition(V3()).add(V3(0, 1.3, 0)), `${p.pts} pts`, '#ffe27a'); }); tg.place(); C.sfx.coin && C.sfx.coin(2); await sleep(2200);
    const order = F.rankBy(n, i => P[i].pts); await win(st, P, order, p => p.kite); tg.rm(); return order; } };

// ===================== 2) Onsen: aguanta en el agua caliente =====================
MINI.onsen = { noDress: true, n: 'Aguanta en el Onsen', e: '♨️', d: 'Todos en el baño termal. El agua se calienta cada vez más. Cada segundo dentro da puntos, pero en algún momento… ¡hierve! Toca para salir a tiempo. Si sigues dentro cuando hierve, no ganas nada esa ronda. Mira las burbujas y el vapor. 3 rondas.', how: () => '👆 Toca para salir',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#a8c7e8', '#e3eef8', '#f7f4ee'); st.setScene(sc); const n = S0.pl.length;
    F.floor(sc, 0xb9b0a0); const PV = paisOnsen(st, sc); if (!PV) for (let k = 0; k < 7; k++) { const t = G.FZ_PARTS.pine(rnd(1.4, 2)); t.position.set(-9 + k * 3, 0, -6 - rnd(0, 2)); sc.add(t); } const lan = G.FZ_PARTS.lanternStone(1.2); lan.position.set(5.5, 0, -2.5); sc.add(lan);
    const R = 2.2 + n * .35; const rim = new TH.Group(); sc.add(rim); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, r = mesh(new TH.IcosahedronGeometry(rnd(.5, .7), 0), Mt(0x8a8478, { flatShading: true })); r.position.set(Math.cos(a) * R, .2, Math.sin(a) * R * .75); rim.add(r); }
    const water = mesh(new TH.CircleGeometry(R, 32), new TH.MeshStandardMaterial({ color: 0x7fc6d6, transparent: true, opacity: .88, roughness: .1 }), 0, .32, 0); water.rotation.x = -Math.PI / 2; water.scale.y = .75; sc.add(water);
    const sign = X().emojiSprite('♨️', 1.5); sign.position.set(0, 3.4, -R * .75 - .6); sc.add(sign);
    const P = []; for (let i = 0; i < n; i++) { const a = Math.PI * (1.15 + i / Math.max(1, n - 1) * .7) * (n > 1 ? 1 : 0) + (n > 1 ? 0 : Math.PI * 1.5); const hx = Math.cos(a) * R * .55, hz = -Math.sin(a) * R * .4;
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(hx, -.25, hz); sc.add(mon); const towel = mesh(new TH.BoxGeometry(.4, .06, .3), Mt(0xffffff), 0, 1.15, 0); mon.add(towel);
      const out = V3(hx * 1.45, 0, hz + 1.5 + (Math.abs(hx) < .5 ? .9 : 0)); /* salen cerca para que se vean completos */ P.push({ mon, home: V3(hx, -.25, hz), out, pts: 0, inW: true, cpu: cpu(S0, i), gut: G.FZ_K(cpu(S0, i), 'g', rnd(.6, 1)) }); }
    st.look(V3(0, .5, .3), 6 + n * .7, 3.8); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '♨️ 0'));
    let state = 'wait', t0 = 0, boil = 0, rt = 0;
    const leave = (i) => { const p = P[i]; if (state !== 'go' || !p.inW) return; p.inW = false; const g = Math.round(rt * 10) / 10; p.got = g; C.sfx.hop(); act(p.mon, 'jump', 1);
      const a = p.mon.position.clone(); st.tween(450, k => { p.mon.position.lerpVectors(a, p.out, k); p.mon.position.y += Math.sin(k * Math.PI) * 1.2; }); H5().pop(st, p.out.clone().setY(2.6), `+${g}`, '#fff'); };
    const off = X().pads(S0.pl, 'tap', leave);
    for (let r = 0; r < 3; r++) { P.forEach(p => { p.inW = true; p.got = 0; p.mon.position.copy(p.home); }); boil = rnd(5, 10.5); state = 'wait'; /* ritmo: antes 5.5-12 */ await C.banner(`Ronda ${r + 1} de 3 · ¡al agua!`, 1000); await (r ? (G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown()) : C.countdown()); state = 'go'; // ritmo: 3-2-1 completo solo la 1.ª vez
      P.forEach(p => { if (p.cpu) p.plan = Math.min(boil - rnd(-.8, 1.8) * (1.2 - p.gut), rnd(4, 11.5)); });
      await F.runLoop(st, (t, dt) => { rt = t; const heat = Math.min(1, t / boil); water.material.color.setRGB(.5 + heat * .45, .78 - heat * .3, .84 - heat * .45);
        if (Math.random() < dt * (3 + heat * 30)) st.burst(V3(rnd(-R, R) * .7, .35, rnd(-R, R) * .5), ['#ffffff'], 1, { spd: .3, up: 1, g: -1.2, size: .3 + heat * .5, life: 900 + heat * 600 });
        if (heat > .6 && Math.random() < dt * heat * 10) { K.noise && K.noise(0, .05, .02 * heat, 400); }
        P.forEach((p, i) => { if (p.inW) { p.mon.position.y = -.25 + Math.sin(t * 3 + i) * .03; p.mon.rotation.z = Math.sin(t * 20) * .03 * heat; tg.set(i, `♨️ ${p.pts} · ${Math.round(t * 10) / 10}s`); if (p.cpu && t >= p.plan) leave(i); } }); tg.place();
        return t >= boil || P.every(p => !p.inW); });
      state = 'boil'; if (P.some(p => p.inW)) { C.banner('<b class="big">¡HIERVE!</b>', 900, 'cd'); C.tone(80, 0, .8, 'sawtooth', .08, 40); st.burst(V3(0, .5, 0), ['#fff'], 60, { spd: 4, g: -1, size: 1.2, life: 1500 }); P.forEach(p => { if (p.inW) { act(p.mon, 'fall', 1.5); p.mon.position.y = .4; } }); }
      await sleep(1000); P.forEach((p, i) => { if (!p.inW) p.pts = Math.round((p.pts + p.got) * 10) / 10; tg.set(i, `♨️ ${p.pts}`); }); tg.place(); await sleep(950); water.material.color.setRGB(.5, .78, .84); }
    off(); const order = F.rankBy(n, i => P[i].pts); await win(st, P, order); tg.rm(); return order; } };

// ===================== 3) Pachinko Neko =====================
// maneki-neko 3D: cuerpo blanco, collar rojo con cascabel, koban dorado y patita que saluda (userData.paw)
const manekiNeko = () => { const TH = T(), g = new TH.Group(), wh = Mt(0xfdfaf3, { roughness: .45 }), pk = Mt(0xff9ab5), bk = Mt(0x222222), gd = Mt(0xffc928, { metalness: .7, roughness: .25 }), rd = Mt(0xe0262e);
  const body = mesh(new TH.SphereGeometry(.34, 20, 16), wh); body.scale.set(1, 1.1, .85); body.position.y = .34; g.add(body);
  const head = new TH.Group(); head.position.y = .86; g.add(head); const hd = mesh(new TH.SphereGeometry(.3, 20, 16), wh); hd.scale.set(1.12, .95, .9); head.add(hd);
  [-1, 1].forEach(s => { const e = mesh(new TH.ConeGeometry(.11, .2, 4), wh); e.position.set(s * .2, .27, 0); e.rotation.z = -s * .35; head.add(e); const ei = mesh(new TH.ConeGeometry(.06, .12, 4), pk); ei.position.set(s * .2, .26, .045); ei.rotation.z = -s * .35; head.add(ei);
    const eye = mesh(new TH.SphereGeometry(.045, 10, 8), bk); eye.scale.set(1, .45, .5); eye.position.set(s * .12, .04, .26); head.add(eye);
    for (let k = -1; k <= 1; k++) { const w = mesh(new TH.BoxGeometry(.18, .008, .008), bk); w.position.set(s * .25, -.06 + k * .03, .22); w.rotation.z = s * k * .15; head.add(w); }
    const ck = mesh(new TH.SphereGeometry(.05, 8, 6), pk); ck.scale.set(1, .6, .4); ck.position.set(s * .19, -.06, .23); head.add(ck); });
  const nose = mesh(new TH.SphereGeometry(.03, 8, 6), pk); nose.position.set(0, -.03, .28); head.add(nose);
  const coll = mesh(new TH.TorusGeometry(.24, .04, 8, 24), rd); coll.rotation.x = Math.PI / 2; coll.position.y = .66; g.add(coll); const bell = mesh(new TH.SphereGeometry(.07, 12, 10), gd); bell.position.set(0, .6, .25); g.add(bell);
  const coin = mesh(new TH.CylinderGeometry(.2, .2, .04, 20), gd); coin.scale.set(1, 1, 1.45); coin.rotation.x = Math.PI / 2; coin.position.set(-.18, .34, .3); g.add(coin);
  const armL = mesh(new TH.SphereGeometry(.09, 10, 8), wh); armL.scale.set(1, 1.6, 1); armL.position.set(-.28, .38, .22); g.add(armL);
  const paw = new TH.Group(); paw.position.set(.3, .62, .1); g.add(paw); const arm = mesh(new TH.SphereGeometry(.09, 10, 8), wh); arm.scale.set(1, 2.1, 1); arm.position.y = .16; paw.add(arm); const pd = mesh(new TH.SphereGeometry(.05, 8, 6), pk); pd.position.set(0, .3, .07); paw.add(pd);
  const tail = mesh(new TH.SphereGeometry(.07, 8, 6), wh); tail.scale.set(1, 2.2, 1); tail.position.set(.24, .2, -.25); tail.rotation.z = -.8; g.add(tail);
  g.userData = { paw, head }; return g; };
G.FZ_NEKO3D = () => manekiNeko(); // también lo usa «¡El Gato Distinto!»
// letrero de la casilla con su valor (sin emojis)
const slotTex = (C, v) => C.canvasTex(128, 96, (c, w, h) => { c.fillStyle = v === 10 ? '#e0262e' : v === 3 ? '#2f7dff' : '#6b4aa8'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, w - 8, h - 8, 18) : c.rect(4, 4, w - 8, h - 8); c.fill(); c.lineWidth = 6; c.strokeStyle = '#ffd45a'; c.stroke();
  c.fillStyle = '#fff'; c.font = '900 58px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), w / 2, h / 2 + 3); });
// panel de fondo de la máquina: degradado con sakura y olas
const boardTex = (C, hue) => C.canvasTex(256, 384, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `hsl(${hue},80%,93%)`); gr.addColorStop(.6, `hsl(${hue + 30},85%,88%)`); gr.addColorStop(1, `hsl(${hue + 50},80%,80%)`); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 7; k++) { c.strokeStyle = '#3a6ad022'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h - 40 - k * 16 + Math.sin(x / 18 + k) * 6); c.stroke(); }
  for (let k = 0; k < 26; k++) { const x = Math.random() * w, y = Math.random() * h * .8, r = 5 + Math.random() * 7; c.fillStyle = `rgba(255,${140 + Math.random() * 50 | 0},${170 + Math.random() * 40 | 0},.55)`; for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .5, 0, 7); c.fill(); } c.fillStyle = '#ffd45a'; c.beginPath(); c.arc(x, y, r * .25, 0, 7); c.fill(); }
  const rg = c.createRadialGradient(w / 2, h * .42, 10, w / 2, h * .42, w * .6); rg.addColorStop(0, '#ffffff80'); rg.addColorStop(1, '#0000'); c.fillStyle = rg; c.fillRect(0, 0, w, h); });
MINI.pachinko = { noDress: true, n: 'Pachinko Neko', e: '🐱', d: 'El gato de la suerte mueve su patita de un lado a otro con una canica. Toca para soltarla: rebota entre los clavos y cae en una casilla. ¡La del centro vale 10! Tienes 5 canicas.', how: () => '👆 Toca para soltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a1450', '#7a2a7a', '#ff7aa8'); st.setScene(sc); const n = S0.pl.length, BW = 3, BH = 4.6, NB = 5, G2 = F.grid2(st, n), GAP = 3.95, ROWY = 7.2;
    sc.fog && (sc.fog.near = 30, sc.fog.far = 120);
    // salón de pachinko: alfombra con dibujo, pared con luces y letrero
    const ct = C.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5a1a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd45a55'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(w / 2, h / 2, 12 + k * 16, 0, 7); c.stroke(); } c.fillStyle = '#ff7aa855'; [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); }); });
    ct.wrapS = ct.wrapT = TH.RepeatWrapping; ct.repeat.set(20, 20); const fl = mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ map: ct, roughness: .9 })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
    const wall = mesh(new TH.BoxGeometry(60, 30, .4), Mt(0x24123c)); wall.position.set(0, 15, -6); sc.add(wall);
    const PV = paisPachi(st, sc); if (PV) { const top = G2 ? 2 * ROWY + 1.6 : BH + 1.9; wall.scale.y = top / 30; wall.position.y = top / 2; const eave = mesh(new TH.BoxGeometry(60, .5, 2.2), Mt(0x3a2050, { emissive: 0x2a0a3a })); eave.position.set(0, top + .2, -5.2); sc.add(eave);
      for (let k = -14; k <= 14; k++) { const b = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: [0xff4fa0, 0xffe14a, 0x4fd8ff][(k + 15) % 3], transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); b.scale.setScalar(.5); b.position.set(k * 2, top - .05, -4.05); sc.add(b); } }
    const sign = mesh(new TH.PlaneGeometry(9, 2.2), new TH.MeshBasicMaterial({ map: C.canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1a0a2a'; c.fillRect(0, 0, w, h); c.font = '900 70px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fa0'; c.shadowBlur = 24; c.fillStyle = '#ffe14a'; c.fillText('パチンコ  NEKO', w / 2, h / 2 + 4); }) }));
    sign.position.set(0, G2 ? 2 * ROWY + 1.4 : BH + 3.4, -5.7); sc.add(sign);
    const bulbs = []; for (let k = -14; k <= 14; k++) for (const y of [G2 ? 2 * ROWY + 3 : BH + 5.2, .9]) { const b = mesh(new TH.SphereGeometry(.12, 8, 6), new TH.MeshBasicMaterial({ color: 0xffd45a })); b.position.set(k * 1.1, y, -5.7); sc.add(b); bulbs.push(b); }
    if (G2) { const shelf = mesh(new TH.BoxGeometry(2 * GAP + 2, .4, 2.4), Mt(0x6b3a1e, { roughness: .6 })); shelf.position.set(0, ROWY - .55, .3); sc.add(shelf); const lip = mesh(new TH.BoxGeometry(2 * GAP + 2.1, .12, .1), Mt(0xffc928, { metalness: .6 })); lip.position.set(0, ROWY - .35, 1.5); sc.add(lip);
      for (const s of [-1, 1]) { const leg = mesh(new TH.BoxGeometry(.3, ROWY - .6, .3), Mt(0x6b3a1e)); leg.position.set(s * (GAP + .9), (ROWY - .6) / 2, -.6); sc.add(leg); } }
    const SL = [1, 3, 10, 3, 1], sw = BW / SL.length;
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); if (G2) g.position.set(((i % 2) - .5) * GAP, .3 + (i < 2 ? 0 : ROWY), 0); else g.position.set((i - (n - 1) / 2) * GAP, .3, 0); sc.add(g);
      const frame = mesh(new TH.BoxGeometry(BW + .5, BH + .7, .3), Mt(col(i), { roughness: .35, metalness: .2 }), 0, BH / 2, -.2); g.add(frame);
      const back = mesh(new TH.PlaneGeometry(BW + .1, BH + .3), new TH.MeshStandardMaterial({ map: boardTex(C, [330, 210, 40, 140][i % 4]), roughness: .6 })); back.position.set(0, BH / 2, -.04); g.add(back);
      const glass = mesh(new TH.PlaneGeometry(BW + .1, BH + .3), new TH.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .08, roughness: .05, metalness: .6, depthWrite: false })); glass.position.set(0, BH / 2, .2); g.add(glass);
      g.add(mesh(new TH.BoxGeometry(BW + .7, .22, .5), Mt(0xffc928, { metalness: .6, roughness: .3 }), 0, BH + .42, 0));
      for (const s of [-1, 1]) g.add(mesh(new TH.BoxGeometry(.12, BH + .6, .42), Mt(0xffc928, { metalness: .6, roughness: .3 }), s * (BW / 2 + .06), BH / 2, 0));
      // bandeja de canicas abajo
      const tray = mesh(new TH.BoxGeometry(BW + .5, .3, .7), Mt(0xc0c4cc, { metalness: .7, roughness: .3 }), 0, -.05, .35); g.add(tray);
      // foquitos alrededor que corren
      const lights = []; const per = 2 * (BW + .4) + 2 * (BH + .6); for (let k = 0; k < 26; k++) { let u = k / 26 * per, x, y; const w = BW + .4, hh = BH + .6; if (u < w) { x = -w / 2 + u; y = BH + .55; } else if ((u -= w) < hh) { x = w / 2; y = BH + .55 - u; } else if ((u -= hh) < w) { x = w / 2 - u; y = -.05; } else { u -= w; x = -w / 2; y = -.05 + u; }
        const b = mesh(new TH.SphereGeometry(.065, 8, 6), new TH.MeshBasicMaterial({ color: 0xfff2a0 })); b.position.set(x, y, .12); g.add(b); lights.push(b); }
      const pegs = [], pegM = []; for (let r = 0; r < 6; r++) { const cnt = r % 2 ? 5 : 6; for (let k = 0; k < cnt; k++) { const x = (-BW / 2 + (k + (r % 2 ? 1 : .5)) * BW / 6) * .8, y = BH - 1.1 - r * .5; const m = Mt(0xffd23a, { metalness: .7, roughness: .2, emissive: 0x000000 }); const pg = mesh(new TH.CylinderGeometry(.045, .045, .3, 8), m, x, y, 0); pg.rotation.x = Math.PI / 2; g.add(pg); const hd = mesh(new TH.SphereGeometry(.06, 8, 6), m, x, y, .15); g.add(hd); pegs.push([x, y]); pegM.push(m); } }
      // casillas: separadores, letreros y la del centro con flor tulipán que brilla
      SL.forEach((v, k) => { const x = -BW / 2 + (k + .5) * sw; if (k) g.add(mesh(new TH.BoxGeometry(.06, .6, .3), Mt(0xffc928, { metalness: .6 }), -BW / 2 + k * sw, .3, 0)); const lb = mesh(new TH.PlaneGeometry(sw * .92, sw * .7), new TH.MeshBasicMaterial({ map: slotTex(C, v), transparent: true })); lb.position.set(x, .28, .16); g.add(lb); });
      const jack = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd23a, transparent: true, opacity: .5, depthWrite: false, blending: TH.AdditiveBlending })); jack.scale.setScalar(1.3); jack.position.set(0, .4, .2); g.add(jack);
      const tul = new TH.Group(); tul.position.set(0, .78, .05); g.add(tul); [-1, 1].forEach(s => { const pt = mesh(new TH.SphereGeometry(.14, 10, 8), Mt(0xff4f8a, { emissive: 0x551030 })); pt.scale.set(.6, 1.2, .5); pt.position.set(s * .2, 0, 0); pt.rotation.z = s * .5; tul.add(pt); tul.userData[s] = pt; });
      const neko = manekiNeko(); neko.scale.setScalar(.85); neko.position.set(0, BH + .52, .2); g.add(neko); const ball = mesh(new TH.SphereGeometry(.13, 14, 10), Mt(0x3a4256, { metalness: .5, roughness: .18 })); g.add(ball);
      const trail = [0, 1, 2, 3].map(k => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.32 - k * .05); g.add(s); return s; }); const hist = [];
      const mon = await C.makeMon(S0.pl[i].c, 1); mon.position.set(BW / 2 + .2, -.3, 1.1); mon.rotation.y = -.5; g.add(mon);
      P.push({ g, pegs, pegM, lights, jack, tul, neko, ball, trail, hist, mon, left: NB, pts: 0, fall: false, bx: 0, by: 0, vx: 0, vy: 0, ph: rnd(0, 6), cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.4, .85)), cool: 0, party: 0, hits: [] }); }
    if (G2) st.look(V3(.3, ROWY * .5 + 3.2, 0), 14.2, 1); else st.look(V3(0, 2.6, 0), 4.8 + n * 2.8, 2.6); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.neko), 'sm'); P.forEach((p, i) => { p.neko.userData.tagY = 1.35; tg.set(i, `⚪×${p.left} · ⭐0`); });
    const drop = (i) => { const p = P[i]; if (p.fall || p.left <= 0 || !st._fzGo) return; p.fall = true; p.left--; p.vx = 0; p.vy = 0; p.swat = 1; C.tone(800, 0, .05, 'sine', .05); tg.set(i, `⚪×${p.left} · ⭐${p.pts}`); };
    const off = C.pads(S0.pl, 'tap', drop); await C.countdown(); st._fzGo = true;
    await F.runLoop(st, (t, dt) => { const sub = 4, h = Math.min(dt, .05) / sub;
      bulbs.forEach((b, k) => b.material.color.setHSL(((k * .07 + t * .4) % 1), .9, Math.sin(t * 6 + k) > .3 ? .65 : .35));
      P.forEach((p, i) => { p.ph += dt * 1.6; const nx = Math.sin(p.ph) * (BW / 2 - .25); p.neko.position.x = nx; p.party = Math.max(0, p.party - dt);
        // la patita saluda siempre; al soltar da un manotazo
        p.swat = Math.max(0, (p.swat || 0) - dt * 3); const pw = p.neko.userData.paw; pw.rotation.z = Math.sin(t * (p.party > 0 ? 22 : 6)) * .35 - p.swat * 1.2; p.neko.userData.head.rotation.z = Math.sin(t * 2 + i) * .08; p.neko.position.y = BH + .52 + Math.abs(Math.sin(t * 3)) * .04 + (p.party > 0 ? Math.abs(Math.sin(t * 14)) * .2 : 0);
        p.lights.forEach((b, k) => b.material.color.setHSL(p.party > 0 ? ((k / 26 + t * 2) % 1) : .13, p.party > 0 ? 1 : .9, ((k + Math.floor(t * 10)) % 6 < 2) || p.party > 0 && Math.sin(t * 25 + k) > 0 ? .75 : .3));
        p.jack.material.opacity = .35 + Math.sin(t * 5 + i) * .2 + (p.party > 0 ? .5 : 0); const op = p.party > 0 ? .55 : .25 + Math.sin(t * 4) * .1; p.tul.userData[-1].rotation.z = -op; p.tul.userData[1].rotation.z = op;
        p.hits = p.hits.filter(hh => { hh.t -= dt; p.pegM[hh.k].emissive.setRGB(hh.t * 2, hh.t * 1.6, hh.t * .5); return hh.t > 0; });
        if (!p.fall) { p.bx = nx; p.by = BH + .45; if (p.cpu && p.left > 0) { p.cool -= dt; if (p.cool <= 0 && Math.abs(nx) < (1.2 - p.skill) * .8 + .05) { drop(i); p.cool = 1; } else if (p.cool <= -5) drop(i); } }
        else for (let s = 0; s < sub; s++) { p.vy -= 9 * h; p.bx += p.vx * h; p.by += p.vy * h; if (Math.abs(p.bx) > BW / 2 - .12) { p.bx = Math.sign(p.bx) * (BW / 2 - .12); p.vx *= -.5; }
          for (let q = 0; q < p.pegs.length; q++) { const [x, y] = p.pegs[q]; const dx = p.bx - x, dy = p.by - y, d = Math.hypot(dx, dy); if (d < .16 && d > 0) { const nxv = dx / d, nyv = dy / d, dot = p.vx * nxv + p.vy * nyv; if (dot < 0) { p.vx -= 1.5 * dot * nxv; p.vy -= 1.5 * dot * nyv; p.vx += rnd(-.25, .25); p.hits.push({ k: q, t: .45 }); if (Math.random() < .3) C.tone(1400 + ri(400), 0, .03, 'sine', .015); } p.bx = x + nxv * .16; p.by = y + nyv * .16; } }
          if (p.by < .35) { const k = Math.max(0, Math.min(SL.length - 1, Math.floor((p.bx + BW / 2) / sw))), v = SL[k]; p.pts += v; p.fall = false; C.sfx.coin(v === 10 ? 4 : v > 1 ? 2 : 1); const at = p.g.position.clone().add(V3(-BW / 2 + (k + .5) * sw, 1.2, .3)); H5().pop(st, at, '+' + v, v === 10 ? '#ffd23a' : '#fff');
            if (v === 10) { p.party = 2.2; st.burst(p.g.position.clone().add(V3(0, 1, .4)), ['#ffd23a', '#ff4f8a', '#fff'], 34, { spd: 3.5 }); st.confetti && st.confetti(p.g.position.clone().add(V3(0, BH + 1, .5)), 30); act(p.mon, 'cheer', 1.4); C.tone(880, 0, .12, 'square', .04); C.tone(1320, .1, .2, 'square', .04); C.banner && null; }
            else if (v === 3) { st.burst(at, ['#6ab8ff', '#fff'], 14, { spd: 2.5 }); act(p.mon, 'jump', .6); }
            tg.set(i, `⚪×${p.left} · ⭐${p.pts}`); break; } }
        if (p.fall) { if (Math.hypot(p.vx, p.vy) < .3) { p.slow = (p.slow || 0) + dt; if (p.slow > .6) { p.vx = rnd(-1.5, 1.5); p.vy = 1; p.slow = 0; } } else p.slow = 0; }
        p.ball.position.set(p.bx, p.by, .1); p.ball.visible = p.fall || p.left > 0; p.hist.unshift([p.bx, p.by]); p.hist.length = 8; p.trail.forEach((s, k) => { const q = p.hist[k * 2 + 1]; if (q && p.fall) { s.position.set(q[0], q[1], .08); s.material.opacity = .5 - k * .1; } else s.material.opacity = 0; }); });
      tg.place(); return P.every(p => p.left <= 0 && !p.fall) || t > 60; });
    st._fzGo = false; off(); await sleep(500); const order = F.rankBy(n, i => P[i].pts); await win(st, P, order); tg.rm(); return order; } };

// ===================== 4) Kusudama: pásala antes de que se abra =====================
MINI.kusudama = { noDress: true, n: 'Kusudama Pasa-Pasa', e: '🎊', d: 'La kusudama (bola de festival) tiene una mecha. Cuando te llegue, ¡toca rápido para pasarla al siguiente! Cuando se abre, a quien la tenga le cae el confeti y sale del juego. El último que queda gana.', how: () => '👆 Toca para pasarla',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length;
    F.floor(sc, 0xcfa46a); const PV = paisKusu(st, sc); H5().templeBack(sc, -8, { pais: !!PV }); const R = 2.6;
    const P = []; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R * .8; const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, z); mon.lookAt(0, 0, 0); sc.add(mon);
      const mat = mesh(new TH.CylinderGeometry(.7, .7, .05, 20), Mt(col(i)), x, .03, z); sc.add(mat); P.push({ mon, mat, x, z, out: false, cpu: cpu(S0, i), rt: G.FZ_K(cpu(S0, i), 'b', rnd(.35, .8)) }); }
    const ball = new TH.Group(); sc.add(ball); const bm = mesh(new TH.SphereGeometry(.42, 20, 16), Mt(0xffd23a, { roughness: .4 })); ball.add(bm); for (let k = 0; k < 6; k++) { const s = mesh(new TH.TorusGeometry(.43, .03, 6, 24), Mt([0xd7261e, 0xffffff, 0x2f9e57][k % 3]), 0, 0, 0); s.rotation.y = k * Math.PI / 6; ball.add(s); }
    for (let k = 0; k < 5; k++) { const tl = mesh(new TH.BoxGeometry(.06, .7, .02), Mt([0xd7261e, 0x2b6cd6, 0xe0a800, 0x2f9e57, 0xff8ad8][k]), (k - 2) * .1, -.75, 0); ball.add(tl); }
    const spark = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa21a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); spark.position.y = .7; spark.scale.setScalar(.5); ball.add(spark); const fuse = mesh(new TH.CylinderGeometry(.02, .02, .3, 5), Mt(0x333333), 0, .55, 0); ball.add(fuse);
    st.look(V3(0, .6, .2), 10 + n * .5, 7.5); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    let hold = 0, moving = false, outOrder = [];
    const alive = () => P.map((p, i) => i).filter(i => !P[i].out); const nextOf = (i) => { const a = alive(); return a[(a.indexOf(i) + 1) % a.length]; };
    const pos = (i) => V3(P[i].x * .72, 1.3, P[i].z * .72);
    const pass = (i) => { if (i !== hold || moving || !st._fzGo) return; const j = nextOf(i); moving = true; const a = pos(i), b = pos(j); C.sfx.jump(); act(P[i].mon, 'jump', .6);
      st.tween(300, k => { ball.position.lerpVectors(a, b, k); ball.position.y += Math.sin(k * Math.PI) * 1.1; ball.rotation.y += .3; }).then(() => { hold = j; moving = false; P[j].got = performance.now(); C.tone(500, 0, .06, 'sine', .04); }); };
    const off = C.pads(S0.pl, 'tap', (i) => pass(i));
    while (alive().length > 1) { const a = alive(); hold = a[ri(a.length)]; ball.position.copy(pos(hold)); ball.visible = true; P[hold].got = performance.now(); const life = rnd(5, 10); await C.banner(`¡Quedan ${a.length}!`, 900); await C.countdown(); st._fzGo = true; moving = false;
      await F.runLoop(st, (t, dt) => { const k = t / life; spark.scale.setScalar(.45 + Math.sin(t * 30) * .12 + k * .3); fuse.scale.y = Math.max(.05, 1 - k); spark.position.y = .4 + .3 * Math.max(.05, 1 - k); if (!moving) { ball.position.copy(pos(hold)); ball.position.y += Math.sin(t * 20) * .04 * (1 + k * 3); }
        if (Math.random() < dt * (2 + k * 10)) C.tone(2000 + ri(800), 0, .02, 'square', .01);
        const p = P[hold]; if (p.cpu && !moving && performance.now() - p.got > p.rt * 1000) pass(hold);
        alive().forEach(i => tg.set(i, i === hold ? '🎊 ¡pásala!' : '')); tg.place(); return t >= life && !moving; });
      st._fzGo = false; const lo = hold; P[lo].out = true; outOrder.push(lo); ball.visible = false; C.tone(150, 0, .3, 'square', .06, 60); st.confetti(pos(lo).add(V3(0, 1, 0)), 90); st.burst(pos(lo), ['#ffd23a', '#d7261e', '#fff'], 30, { spd: 5 }); act(P[lo].mon, 'fall', 2); tg.set(lo, '🎊 ¡Fuera!'); tg.place();
      const tx = X().emojiSprite('🎊', 1.6); tx.position.copy(pos(lo)).setY(2.4); sc.add(tx); await sleep(1700); sc.remove(tx); P[lo].mat.material.color.set(0x888888); tg.set(lo, ''); }
    off(); const w = alive()[0]; const order = [w].concat(outOrder.slice().reverse()); await win(st, P, order); tg.rm(); return order; } };

// ===================== 5) Taru: salta los barriles de la colina =====================
MINI.taru = { n: 'Salta los Barriles', e: '🛢️', d: 'En la colina del festival ruedan barriles de madera hacia ti. Toca para saltar justo a tiempo. Tienes 3 corazones: si te golpean pierdes uno. Gana quien termine con más corazones (si hay empate, quien aguantó más). 25 segundos.', how: () => '👆 Toca para saltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fd0ff', '#d8f0ff', '#fff6e2'); st.setScene(sc); const n = S0.pl.length, D = 25, LW = 2.2, SLOPE = .22;
    F.floor(sc, 0x7cc25a, 160); const hill = mesh(new TH.BoxGeometry(n * LW + 3, .3, 60), Mt(0x9a7a4a), 0, 0, -28); hill.rotation.x = SLOPE; hill.position.y = Math.sin(SLOPE) * 28 - .1; sc.add(hill);
    const tower = G.FZ_PARTS.pagoda ? G.FZ_PARTS.pagoda(3) : null; if (tower) { tower.position.set(0, Math.sin(SLOPE) * 56, -58); sc.add(tower); }
    // colina: camino de tierra con bordes de piedra y farolitos de papel en postes (3D, sin emojis)
    const DR = G.FZ_DRESS, HW = n * LW + 3, slope = (o, x, w, y0) => { o.rotation.x = SLOPE; o.position.set(x, Math.sin(SLOPE) * 28 + y0, -28); sc.add(o); return o; };
    if (DR) { const m1 = DR.floorMat(0x9a7a4a, 7); if (m1) { m1.map.repeat.set(HW / 5, 60 / 5); hill.material = m1; }
      [-1, 1].forEach(sd => { const rim = slope(mesh(new TH.BoxGeometry(.45, .42, 60), Mt(0x9c978c, { roughness: .9 })), sd * (HW / 2 + .1), .45, .02); rim.castShadow = true; }); }
    const FX2 = G.FZ_FX2; for (let k = 0; k < 10; k++) { const x = (k % 2 ? 1 : -1) * (n * LW / 2 + 1.2), y = Math.sin(SLOPE) * (k * 5), z = -k * 5;
      if (FX2) { const pole = mesh(new TH.CylinderGeometry(.06, .07, 2.2, 6), Mt(0x5a3d2a), x, y + 1.1, z); sc.add(pole); const arm = mesh(new TH.BoxGeometry(.6, .06, .06), Mt(0x5a3d2a), x - Math.sign(x) * .25, y + 2.1, z); sc.add(arm); const l = FX2.chochin(.28); l.position.set(x - Math.sign(x) * .5, y + 1.75, z); sc.add(l); const sw = rnd(0, 6); st.upd.push((t) => { l.rotation.z = Math.sin(t * 2 + sw) * .12; }); }
      else { const l = X().emojiSprite('🏮', .8); l.position.set(x, y + 1.6, z); sc.add(l); } }
    const yOn = (z) => z < 0 ? Math.sin(SLOPE) * -z : 0; // altura de la colina
    const P = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * LW; const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(x, 0, 1.2); sc.add(mon); 
      P.push({ mon, x, y: 0, vy: 0, hp: 3, hit: 0, lastHit: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.7, .93)) }); }
    const bars = []; const spawnRow = (t, spd) => { const big = Math.random() < .25; P.forEach((p, i) => { const b = new TH.Group(); const body = mesh(new TH.CylinderGeometry(.42, .42, .8, 14), Mt(0x9c6b3a)); body.rotation.z = Math.PI / 2; b.add(body); for (const s of [-.28, .28]) { const r = mesh(new TH.TorusGeometry(.43, .03, 6, 16), Mt(0x333333)); r.rotation.y = Math.PI / 2; r.position.x = s; b.add(r); }
        if (big) b.scale.setScalar(1.35); b.position.set(p.x, 0, -40); sc.add(b); bars.push({ b, i, z: -40, spd, big, done: false }); }); };
    st.look(V3(0, 1.6, -3), 9 + n * 1.3, 4); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '❤️❤️❤️'));
    const jump = (i) => { const p = P[i]; if (p.y > .01 || !st._fzGo || p.hp <= 0) return; p.vy = 6.2; C.sfx.jump(); };
    const off = C.pads(S0.pl, 'tap', jump); await C.countdown(); st._fzGo = true; const ck = F.clock(D); let next = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); if (t >= next) { const spd = 9 + t * .35; spawnRow(t, spd); next = t + rnd(1.1, 2.1) * (1 - t / 60); if (t > 10 && Math.random() < .3) setTimeout(() => st._fzGo && spawnRow(t, spd), 420); }
      bars.forEach(o => { if (o.done) return; o.z += o.spd * dt; const r = .42 * (o.big ? 1.35 : 1); o.b.position.set(P[o.i].x, yOn(o.z) + r, o.z); o.b.rotation.x -= o.spd * dt / r; const p = P[o.i];
        if (p.cpu && p.y <= .01 && o.z > 1.2 - 2.4 && o.z < 1.2 - 1.6 && Math.random() < dt * 20) { if (Math.random() < p.skill) jump(o.i); }
        if (!o.hitChk && Math.abs(o.z - 1.2) < r + .15) { if (p.y < r * 1.5 && p.hp > 0 && p.hit <= 0) { o.hitChk = true; p.hp--; p.hit = 1; p.lastHit = t; C.sfx.bump(); act(p.mon, 'fall', 1); st.burst(p.mon.position.clone().setY(1), ['#9c6b3a', '#fff'], 14, { spd: 3 }); tg.set(o.i, p.hp > 0 ? '❤️'.repeat(p.hp) : '💫'); } }
        if (o.z > 8) { o.done = true; sc.remove(o.b); } });
      P.forEach((p, i) => { p.hit -= dt; p.vy -= 16 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y <= 0) p.vy = 0; p.mon.position.y = p.y; p.mon.visible = p.hit > 0 ? Math.floor(t * 12) % 2 === 0 : true; if (p.hp <= 0) { p.mon.visible = true; p.mon.rotation.z = .4; } });
      tg.place(); return t >= D || P.every(p => p.hp <= 0); });
    st._fzGo = false; off(); ck.rm(); bars.forEach(o => sc.remove(o.b)); await C.banner('⏱ ¡Se acabaron los barriles!', 1000);
    const order = F.rankBy(n, i => P[i].hp * 100 + (P[i].hp > 0 ? 50 : P[i].lastHit)); await win(st, P, order); tg.rm(); return order; } };
})();
