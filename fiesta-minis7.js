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
const win = async (st, P, order, obj = (p) => p.mon) => { const C = X(); Z().celebrar(st, P, order, 'dance', 2.5, obj); C.sfx.fan(); await sleep(1600); };

// Durante la carga de cada ficha pueden dibujarse cuadros. Colocar la
// cámara al preparar el escenario, antes del primer await de makeMon.
const entrada7 = (st, centro, distancia, altura) => {
  st.look(centro, distancia, altura);
  st.camP.copy(st.camT);
  if (st._la) st._la.copy(st.camAt);
  st._lift = 0;
};
// Un solo remate antes del plano común de ganadores. Marcar todos los empates
// con la misma insignia y reservar el baile largo y la fanfarria para el podio.
const suave7 = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const total7 = (n, oro = false) => `<span style="color:#282349;font-variant-numeric:tabular-nums">${oro ? IC_STAR : ''} ${n}</span>`;
const cierre7 = async (st, P, order, tg, foco = p => p.mon) => {
  const oro = Z().primeros(order), quiet = suave7();
  if (order.sc) P.forEach((p, i) => tg.set(i, total7(p.pts + ' pts', oro.includes(i))));
  for (const i of oro) {
    const p = P[i], objetivo = foco(p);
    act(p.mon, 'cheer', .95);
    if (!quiet) {
      const pos = objetivo.getWorldPosition(V3());
      pos.y += objetivo === p.mon ? 1.4 : .45;
      st.burst(pos, ['#ffcc56', '#fffbe4'], Math.ceil(24 / oro.length), { spd: 1.6, up: 2, life: 580 });
    }
  }
  tg.place();
  Z().chime(.045);
  await sleep(quiet ? 780 : 1050);
  tg.rm();
  return order;
};
// Señal compartida en el centro superior, entre las zonas de mando.
const aviso7 = () => {
  const e = document.createElement('div');
  e.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top) + 5%);left:50%;transform:translateX(-50%);' +
    'pointer-events:none;z-index:6;display:flex;align-items:center;gap:9px;padding:6px 12px;border:2px solid #ffdf8c;' +
    'border-radius:24px;box-shadow:0 4px 9px #15093255;background:linear-gradient(#3c385a,#211932);color:#fff9e3;' +
    'font:900 clamp(14px,2.1vmin,20px)/1.2 system-ui;font-variant-numeric:tabular-nums;white-space:nowrap';
  document.getElementById('fzov').appendChild(e);
  return e;
};

// ===================== 1) Tako: mantén tu cometa en el viento =====================
// Año Nuevo: campo verde, sol del primer amanecer, Fuji, santuario en la colina, ciruelos en flor, pinos y kadomatsu
// ---------- paisajes deslumbrantes (G.FZ_PAIS2, fiesta-paisaje.js) ----------
// Cometa: primer amanecer del año (hatsuhinode), rayos dorados, Fuji, mar de nubes rosado y grullas
// El paisaje actualiza las aves al renderizar el cielo. Colocarlas antes
// del primer cuadro evita ver una silueta negra en el centro del suelo.
const bandada7 = (V, opciones) => V.flock(opciones)?.userData?.upd?.(0, 0);
const paisTako = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null;
  const V = PA.dress(st, sc, 'alba', { fuji: [14, 60, 24], tune: { sun: [-14, 9] }, parts: [['polvo', { n: 80, box: [50, 24, 30], at: [0, 2, -10] }]], clouds: 12, cloudO: { y: 34, s: 1.2 } });
  V.belt({ kinds: ['cedro', 'pino', 'sakura'], n: 24, x0: -80, x1: 80, z0: -70, z1: -46, s0: 8, s1: 13 });
  bandada7(V, { n: 9, r: 120, h: 40, a: -.2 }); bandada7(V, { n: 7, r: 150, h: 55, a: .5, v: .014 }); return V; };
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
  V.belt({ kinds: ['cedro', 'momiji', 'cedro'], n: 18, z0: -44, z1: -26, s0: 7, s1: 11, wide: 1.2 }); bandada7(V, { n: 7, r: 150, h: 30 }); return V; };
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
// Tapiz de Año Nuevo. La cenefa y la sombra están en el mismo disco que marca al jugador.
const tapizTako = i => X().canvasTex(256, 256, c => {
  c.translate(128, 128);
  c.fillStyle = X().COLS[i]; c.fillRect(-128, -128, 256, 256);
  const anillo = (r, w, color) => {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.lineWidth = w; c.strokeStyle = color; c.stroke();
  };
  anillo(116, 25, 'rgba(52,17,52,.32)');
  anillo(124, 5, '#ffcb62'); anillo(102, 2, '#ffedac');
  c.strokeStyle = '#ffdf93'; c.lineWidth = 1.7;
  for (let k = 0; k < 24; k++) {
    for (let r = 4; r <= 13; r += 4.5) {
      c.beginPath(); c.arc(0, -105, r, Math.PI, 2 * Math.PI); c.stroke();
    }
    c.rotate(Math.PI / 12);
  }
  anillo(96, 1.5, 'rgba(255,255,240,.62)');
  c.scale(1, .64);
  const sombra = c.createRadialGradient(0, 0, 8, 0, 0, 76);
  sombra.addColorStop(0, 'rgba(40,11,46,.54)'); sombra.addColorStop(1, 'rgba(40,11,46,0)');
  c.fillStyle = sombra; c.fillRect(-76, -76, 152, 152);
});
// Leer la posición de la muñeca en el carril, sin heredar su escala ni modificar el esqueleto.
// Los modelos sin esa articulación desenrollan el hilo desde una bobina en el tapiz.
const sujetarTako = p => {
  const a = p.spool.position;
  if (p.mano) {
    p.g.worldToLocal(p.mano.getWorldPosition(a));
    a.z += .05;
  } else a.set(.55, .117, 1.87);
  return a;
};
MINI.tako = { noDress: true, n: 'Cometa en el Viento', e: '🪁', d: 'Año Nuevo: todos vuelan su cometa japonesa. La franja de viento dorado se mueve de un lado a otro: mueve tu cometa con las flechas para que se quede dentro. Dentro del viento tu cometa sube y sube sin parar (más rápido si no te sales); fuera, baja. Puntos: segundos dentro × 5 + metros de altura al final. 25 segundos.', how: () => 'Sigue el viento con las flechas',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2f8cff', '#9fd8ff', '#ffe2b0'); st.setScene(sc); const n = S0.pl.length, D = 25;
    const bg = takoBack(st, sc);
    // en vertical los carriles se acercan y el movimiento se dibuja más angosto (la mecánica no cambia)
    const a0 = (st.cam && st.cam.aspect) || 1.4, VX = a0 < 1 ? .72 : 1, LW = a0 < 1 ? 3.1 : 4.2;
    // cámara que mete a todos (personajes de las orillas y cometas hasta arriba) según la forma de la pantalla
    const tv = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), hw = (n - 1) * LW / 2 + 1.9 * VX + 1.3, dd = Math.max(hw / (tv * a0), 4.9 / tv) + 1.6;
    entrada7(st, V3(0, 4.1 + (st.portrait ? Math.max(0, dd * tv - 5.7) * .45 : 0), 0), dd / (st.portrait ? 1.3 : 1), 1.4 / (st.portrait ? 1.25 : 1));
    const P = []; for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * LW, g = new TH.Group(); g.position.set(cx, 0, 0); sc.add(g);
      const wt = windTex(); const zone = mesh(new TH.PlaneGeometry(1.5 * VX, 9), new TH.MeshBasicMaterial({ map: wt, transparent: true, opacity: .8, depthWrite: false, side: 2 }), 0, 6.5, -2.2); g.add(zone);
      const sparks = []; for (let k = 0; k < 6; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffe27a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.35); s.userData.o = rnd(0, 9); zone.add(s); sparks.push(s); }
      const kite = new TH.Group(); g.add(kite); const kg = new TH.PlaneGeometry(1.3, 1.65, 8, 8), kp = kg.attributes.position; for (let k = 0; k < kp.count; k++) { const x = kp.getX(k) / .65; kp.setZ(k, -.2 * x * x); } kg.computeVertexNormals(); // arqueada por el viento
      kite.add(mesh(kg, new TH.MeshStandardMaterial({ map: kiteTex(i), side: 2, roughness: .75 })));
      const bam = Mt(0xc9a46a); [[0, 0, 1.85, 0], [0, 0, 1.6, Math.PI / 2]].forEach(([x, y, L, r]) => { const b = mesh(new TH.CylinderGeometry(.022, .022, L, 5), bam, x, y, .03); b.rotation.z = r; kite.add(b); });
      const tails = [-.55, .55].map(sx => { const segs = []; for (let k = 0; k < 9; k++) { const b = mesh(new TH.BoxGeometry(.14, .26, .02), Mt(k % 2 ? 0xffffff : col(i))); kite.add(b); segs.push(b); } return { sx, segs }; });
      const sline = new TH.Line(new TH.BufferGeometry().setFromPoints(Array.from({ length: 18 }, () => V3())), new TH.LineBasicMaterial({ color: 0xfafafa })); sline.frustumCulled = false; g.add(sline);
      const spool = mesh(new TH.CylinderGeometry(.087, .087, .17, 12), Mt(0xffe6ad, { roughness: .85 }));
      spool.rotation.z = Math.PI / 2; spool.visible = false; g.add(spool);
      sline.visible = false;
      const km = kadomatsu(); km.position.set(-1.45 * VX - .2, 0, 1.6); g.add(km);
      const mat = mesh(new TH.CircleGeometry(.85, 64), Mt(0xffffff, { map: tapizTako(i), roughness: 1 }), 0, .03, 1.6); mat.rotation.x = -Math.PI / 2; g.add(mat);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(0, .03, 1.6); g.add(mon);
      let mano = null;
      mon.traverse(o => { if (!mano && o.isBone && /LeftHand$/i.test(o.name)) mano = o; });
      P.push({ g, zone, wt, sparks, kite, tails, sline, spool, mano, mon, x: 0, v: 0, in: 0, h: 3, alt: 10, run: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.55, .9)), ix: 0, cool: 0, was: false }); }
    const tg = F.tags(st, P.map(p => p.kite), 'sm fz-fair'); P.forEach((p, i) => { p.kite.userData.tagY = 1.2; tg.set(i, '10 m · 0 s'); });
    const press = (i, s) => {
      if (!st._fzGo) return;
      const p = P[i];
      // El primer tirón al lado opuesto recoge hilo y corrige la deriva.
      // Evita que haga falta pulsar tres veces para cambiar de rumbo.
      const dir = s ? 1 : -1;
      if (p.v * dir < 0) p.v *= .4;
      p.v = Math.max(-3.2, Math.min(3.2, p.v + dir * 1.5));
      if (!p.cpu) C.tone(500 + s * 80, 0, .04, 'sine', .03);
    };
    st._fzGo = false;
    P.forEach(p => {
      p.kite.position.set(0, 3.45, -2);
      sujetarTako(p); p.spool.visible = true;
      p.tails.forEach(({ sx, segs }) => segs.forEach((b, k) => b.position.set(sx, -.85 - k * .27, -.02 * k)));
    });
    const off = F.pads2(S0.pl, press); await C.countdown(); st._fzGo = true;
    P.forEach(p => { p.sline.visible = true; });
    const ck = F.clock(D); const seed = rnd(0, 9);
    await F.runLoop(st, (t, dt) => { ck.set(t); bg(t, dt); const zx = Math.sin(t * .9 + seed) * 1.15 + Math.sin(t * 2.1 + seed * 2) * .35 * Math.min(1, t / 10);
      P.forEach((p, i) => { p.zone.position.x = zx * VX; p.wt.offset.y -= dt * .9; const gust = Math.sin(t * ((st.edicion==='g:tako') ? 1.15 : 1.7) + seed) * ((st.edicion==='g:tako') ? 1.05 : .6); // ráfaga que empuja
        if (p.cpu) { p.cool -= dt; if (p.cool <= 0) { const err = (1 - p.skill) * Math.sin(t * 1.3 + i) * .9; const d = (zx + err) - (p.x + p.v * .45); if (Math.abs(d) > .2) press(i, d > 0 ? 1 : 0); p.cool = rnd(.18, .35); } }
        p.v += gust * dt; p.v *= Math.pow(.25, dt); p.x += p.v * dt; if (Math.abs(p.x) > 1.9) { p.x = Math.sign(p.x) * 1.9; p.v = 0; }
        const inside = Math.abs(p.x - zx) < .75;
        const centro=Math.abs(p.x-zx)<.22;
        // En el núcleo de la corriente se estabiliza el carrete. El
        // brillo marca el momento de soltar, antes de pasarse al otro lado.
        if (centro) p.v *= Math.exp(-dt*1.3);
        p.zone.material.opacity+=( (centro ? .96 : inside ? .73 : .55) - p.zone.material.opacity)*(1-Math.exp(-dt*8));
        if (centro && !p.centro && p.run>1) p.mon.userData.mood?.('smile',.38);
        p.centro=centro;
        // dentro del viento la cometa SIEMPRE sube (más rápido mientras más tiempo seguido); fuera baja. La altura visual se comprime para que siga subiendo sin salirse.
        if (inside) { p.away = 0; p.in += dt; p.run += dt; p.alt += dt * (3 + Math.min(4, p.run * .5)); } else { p.away = (p.away || 0) + dt; if (p.away > .12) p.run = Math.max(0, p.run - dt * 5); p.alt = Math.max(5, p.alt - dt * 4); }
        // Cometas al completar tres segundos de vuelo en la corriente.
        if (inside && p.run>=3 && p.run-dt<3) G.FZ_HUELLA?.(st,i,p.kite,'M0-15L12-5L0 8L-12-5ZM0 8L6 12L2 15Z','#f26534',4,2.22,.02,.43);
        p.h = 3 + 3.9 * (1 - Math.exp(-(p.alt - 5) / 40)); p.kite.scale.setScalar(1 - .22 * (p.h - 3) / 3.9);
        if (inside && !p.was) { st.burst(p.kite.getWorldPosition(V3()), ['#ffe27a', '#ffffff'], 6, { spd: 1.2, size: .3 }); } p.was = inside;
        p.sparks.forEach((s, k) => { const u = ((t * .35 + s.userData.o) % 1); s.position.set(Math.sin(t * 2 + k) * .45 * VX, -4.5 + u * 9, .05); s.material.opacity = Math.sin(u * Math.PI) * (inside ? 1 : .5); });
        const kx = p.x * VX, ky = p.h + Math.sin(t * 3 + i) * .15; p.kite.position.set(kx, ky, -2); p.kite.rotation.z += (Math.max(-.52, Math.min(.52, -p.v * .15)) + Math.sin(t * 4 + i) * .08 - p.kite.rotation.z) * (1 - Math.exp(-dt * 12)); p.kite.rotation.x = -.15 + Math.sin(t * 2.3 + i) * .06;
        p.tails.forEach(({ sx, segs }, j) => segs.forEach((b, k) => { if (k % 2 === 1) b.material.color.setHex(p.run >= k + 1 ? 0xffd137 : 0xffffff);
          b.position.set(sx * (1 - k * .05) + Math.sin(t * 6 - k * .7 + j) * .045 * (k + 1) + p.v * .03 * k, -.85 - k * .27, -.02 * k); b.rotation.z = Math.sin(t * 6 - k * .7 + j) * .3; }));
        p.mon.rotation.y = Math.max(-.5, Math.min(.5, kx * .25)); // mira hacia su cometa
        // hilo con curva (cuelga un poco) desde las manos hasta la cometa
        const a = sujetarTako(p), arr = p.sline.geometry.attributes.position;
        for (let k = 0; k < arr.count; k++) {
          const u = k / (arr.count - 1);
          arr.setXYZ(k, a.x + (kx - a.x) * u, a.y + (ky - .55 - a.y) * u - Math.sin(u * Math.PI) * .45, a.z + (-2 - a.z) * u);
        }
        arr.needsUpdate = true;
        // En vertical, mostrar metros y segundos en dos filas.
        const metros = Math.round(p.alt), tiempo = p.in.toFixed(1).replace('.',',');
        // Mismo viento para los cuatro. Avisar antes de salir de la corriente por inercia.
        const adelante = t + .22;
        const destino = Math.sin(adelante * .9 + seed) * 1.15 +
          Math.sin(adelante * 2.1 + seed * 2) * .35 * Math.min(1, adelante / 10);
        const desvio = p.x + p.v * .22 - destino;
        const corregir = !p.cpu && (!inside || Math.abs(desvio) > .72);
        const rumbo = corregir ? (desvio < 0 ? '→' : '←') : '';
        const lectura=rumbo+metros+'/'+tiempo+'/'+inside+'/'+(p.run>=3);
        st.grada?.fase(i,inside?(p.run>=3?'triunfo':'alegria'):'susto');
        if (lectura!==p.lectura) {
          p.lectura=lectura;
          tg.set(i, `<span style="display:block;text-align:center;color:#282349">${rumbo} ${metros} m${a0 < 1 ? '<br>' : ' · '}<span style="color:${inside ? '#09704a' : '#7e3751'}">${p.run >= 3 ? 'Ráfaga ' : ''}${tiempo} s</span></span>`);
        }
        tg.guia?.(i,.5+desvio*.32,.5-.22*.32,.5+.22*.32,corregir);
      });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm();
    P.forEach(p => {
      p.pts = Math.round(p.in * 5 + p.alt);
      // Dejar las cometas con sus puntos, despejar las caras antes de que suban los brazos.
      p.sline.visible = p.spool.visible = p.zone.visible = false;
    });
    return cierre7(st, P, F.rankBy(n, i => P[i].pts), tg, p => p.kite); } };

// ---------- helpers premium (tanda 7) ----------
// perfil torneado (three recortado no trae Lathe): pts = [[radio, altura], ...]
const lathe7 = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// mapa de entorno (equirectangular en canvas) para metales y lacas: neón de noche o cálido de festival
const ENV7 = {}; const env7 = (kind = 'neon') => { if (ENV7[kind]) return ENV7[kind]; const TH = T(), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); if (kind === 'neon') { gr.addColorStop(0, '#20103a'); gr.addColorStop(.46, '#6a3a8a'); gr.addColorStop(.54, '#2a1238'); gr.addColorStop(1, '#0c0614'); } else { gr.addColorStop(0, '#fff6e0'); gr.addColorStop(.45, '#ffd9a0'); gr.addColorStop(.55, '#a8763a'); gr.addColorStop(1, '#4a2e14'); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  const cs = kind === 'neon' ? ['#ff4fa0', '#4fd8ff', '#ffe14a', '#ffffff', '#ff7a3a'] : ['#ffffff', '#fff0c0', '#ffcf6a'];
  for (let k = 0; k < 26; k++) { g.fillStyle = cs[k % cs.length]; g.fillRect((k * 97) % 512, 50 + (k * 37) % 60, 10 + (k * 13) % 40, 6 + (k * 7) % 22); }
  g.fillStyle = '#ffffff'; g.fillRect(170, 18, 170, 26); g.fillRect(20, 30, 60, 18);
  const t = new TH.CanvasTexture(c); t.mapping = TH.EquirectangularReflectionMapping || 303; t.colorSpace = 'srgb'; return (ENV7[kind] = t); };
let COL7 = null; const col7 = () => COL7 || (COL7 = new (T().Color)());
// InstancedMesh con colores por instancia (marquesinas, clavos): pocas llamadas de dibujo
const inst7 = (geo, mat, pts, rx = 0) => { const TH = T(), im = new TH.InstancedMesh(geo, mat, pts.length), d = new TH.Object3D(), c = col7().setRGB(1, 1, 1);
  pts.forEach(([x, y, z], k) => { d.position.set(x, y, z); d.rotation.set(rx, 0, 0); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.setColorAt(k, c); }); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; return im; };
// animación de ambiente que se quita sola cuando cambia la escena
const tick7 = (st, sc, fn) => { const go = (t, dt) => { if (st.s !== sc) { const i = st.upd.indexOf(go); if (i >= 0) st.upd.splice(i, 1); return; } fn(t, dt || .016); }; st.upd.push(go); };
const ihsl7 = (im, k, h, s, l) => im.setColorAt(k, col7().setHSL(h, s, l));

// ---------- Onsen: rotenburo de montaña ----------
// roca redondeada: esfera deformada, base plana y color por vértice (piedra, musgo en los costados, nieve arriba)
const rockGeo7 = (sd) => { const TH = T(), g = new TH.SphereGeometry(1, 22, 14), p = g.attributes.position, cols = [], c = col7();
  for (let k = 0; k < p.count; k++) { let x = p.getX(k), y = p.getY(k), z = p.getZ(k); const ux = x, uy = y, uz = z;
    const d = 1 + .15 * Math.sin(ux * 2.3 + sd) * Math.sin(uz * 2.1 + sd * 1.7) + .08 * Math.sin(uy * 4.1 + ux * 3.3 + sd * 2.3) + .035 * Math.sin(uz * 7.7 + uy * 6.1 + sd);
    x *= d; y *= d; z *= d; if (y < -.25) y = -.25 + (y + .25) * .25; p.setXYZ(k, x, y * .68, z);
    const m = .5 + .5 * Math.sin(ux * 5.3 + uz * 4.1 + sd * 3) * Math.sin(uy * 6.2 + sd), snow = uy > .5 + .14 * Math.sin(ux * 6 + uz * 5 + sd), gr = .5 + .5 * Math.sin(ux * 17 + uz * 13 + uy * 11 + sd);
    if (snow) c.setRGB(.9, .93, 1); else if (uy > -.1 && m > .6) c.setRGB(.16 + m * .06, .27 + m * .08 + gr * .04, .1); else { const v = .2 + .07 * m + .05 * gr + (uy < -.1 ? -.06 : 0); c.setRGB(v, v * .97, v * .93); }
    cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new TH.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return g; };
const grainTex7 = (C) => { const t = C.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 150 + Math.random() * 105 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); } });
  t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(2, 2); return t; };
// agua del onsen: lechosa turquesa, cáusticas que se mueven, ondas con brillo de luna, burbujas que crecen con el calor y espuma en la orilla
const ONSEN_VS = 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const ONSEN_FS = `uniform float uT, uHeat; uniform vec2 uDrip; varying vec2 vU; varying vec3 vW;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float caus(vec2 p, float t){ float c = 0.; vec2 q = p; for (int n = 0; n < 3; n++) { q += vec2(sin(q.y * 1.7 + t), cos(q.x * 1.3 - t * 1.1)) * .6; c += sin(q.x * 2.1) * sin(q.y * 2.1); } c = clamp(abs(c) / 3., 0., 1.); return pow(1. - c, 7.); }
void main(){ float r = length(vU - .5) * 2.; vec2 p = vW.xz;
  float fiebre = smoothstep(.48, 1., uHeat);
  vec3 cool = vec3(.10, .64, .72), hot = vec3(.98, .38, .20), sh = mix(cool, hot, fiebre), dp = mix(vec3(.03, .28, .38), vec3(.62, .15, .13), fiebre);
  vec3 col = mix(dp, sh, smoothstep(.05, .95, r) * .7 + .25);
  col += caus(p * .9 + 20., uT * .45) * mix(vec3(.45, .8, .8), vec3(1., .75, .45), uHeat) * .3;
  float w = sin(p.x * 2.6 + uT * 1.2 + sin(p.y * 1.7 + uT)) * sin(p.y * 3.1 - uT * .9 + p.x * .6);
  col += vec3(.7, .8, 1.) * smoothstep(.8, 1., w) * .2;
  float d = length(p - uDrip); col += vec3(.9) * smoothstep(.12, 0., abs(fract(d * 1.6 - uT * .9) - .5) - .38) * smoothstep(1.6, .2, d) * .35;
  vec2 g = p * 3.2; vec2 id = floor(g); float hh = h1(id); vec2 f = fract(g) - .5 + (vec2(h1(id + 3.1), h1(id + 7.7)) - .5) * .4; float ph = fract(uT * (.5 + hh) + hh * 7.);
  col += vec3(1.) * smoothstep(.05, 0., abs(length(f) - ph * .3)) * step(hh, uHeat * .95) * (1. - ph) * .8;
  col = mix(col, vec3(.85, .9, .95), smoothstep(.9, 1., r) * .45);
  gl_FragColor = vec4(col, .93); }`;
// bocanada de vapor (textura suave)
const puffTex7 = (C) => C.canvasTex(128, 128, (c, w, h) => { for (let k = 0; k < 7; k++) { const x = 40 + Math.random() * 48, y = 40 + Math.random() * 48, r = 22 + Math.random() * 20, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
// madera de hinoki para cubetas, banco y marco del noren
const woodTex7 = (C, a = '#d9b07a', b = '#c79a62', staves = 10) => C.canvasTex(256, 128, (c, w, h) => { const sw = w / staves; for (let k = 0; k < staves; k++) { c.fillStyle = k % 2 ? a : b; c.fillRect(k * sw, 0, sw, h);
    c.strokeStyle = 'rgba(90,55,25,.28)'; c.lineWidth = 1; for (let q = 0; q < 4; q++) { c.beginPath(); const x0 = k * sw + 3 + Math.random() * (sw - 6); c.moveTo(x0, 0); for (let y = 0; y <= h; y += 16) c.lineTo(x0 + Math.sin(y / 20 + q + k) * 1.6, y); c.stroke(); }
    c.fillStyle = 'rgba(60,35,15,.55)'; c.fillRect(k * sw, 0, 1.5, h); } });
// cubeta de madera (oke) con aros de cobre
const oke7 = (C, mats) => { const TH = T(), g = new TH.Group(); g.add(mesh(mats.okeG, mats.oke)); [.05, .2].forEach(y => { const r = mesh(new TH.TorusGeometry(.232 + y * .08, .012, 6, 28), mats.cu, 0, y, 0); r.rotation.x = Math.PI / 2; g.add(r); });
  const w = mesh(mats.okeIn, mats.okeW, 0, .2, 0); w.rotation.x = -Math.PI / 2; g.add(w); return g; };
// toalla doblada: algodón con franjas
const towelTex7 = (C, c1 = '#2a5ea8') => C.canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, h); for (let k = 0; k < 600; k++) { c.fillStyle = Math.random() < .5 ? 'rgba(210,205,195,.5)' : 'rgba(255,255,255,.7)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  c.fillStyle = c1; c.fillRect(12, 0, 7, h); c.fillRect(24, 0, 3, h); c.fillRect(w - 19, 0, 7, h); c.fillRect(w - 27, 0, 3, h); });
const towel7 = (mat, w = .42, d = .3) => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.BoxGeometry(w, .05, d), mat, 0, .025, 0)); const top = mesh(new TH.BoxGeometry(w * .96, .045, d * .55), mat, 0, .07, -d * .2); g.add(top);
  const roll = mesh(new TH.CylinderGeometry(.035, .035, w * .96, 10), mat, 0, .05, d * .12); roll.rotation.z = Math.PI / 2; g.add(roll); return g; };
// noren índigo con 湯 (baño) pintado en blanco, sobre marco de madera con tejadito
const noren7 = (C, mats) => { const TH = T(), g = new TH.Group();
  const tx = C.canvasTex(384, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2a5c'); gr.addColorStop(1, '#14204a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 2200; k++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
    c.fillStyle = '#0e173a'; c.fillRect(0, 0, w, 22); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h * .56, 92, 0, 7); c.stroke();
    c.font = '900 150px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f6f1e6'; c.fillText('湯', w / 2, h * .57); });
  const PW = .66, PH = 1.12, pans = []; for (let k = 0; k < 3; k++) { const pg = new TH.PlaneGeometry(PW, PH, 1, 3), uv = pg.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, (k + uv.getX(q)) / 3); uv.needsUpdate = true;
    const pv = new TH.Group(); pv.position.set((k - 1) * (PW + .02), 2.9, 0); const pm = mesh(pg, new TH.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: .45, roughness: .95, side: TH.DoubleSide }), 0, -PH / 2, 0); pv.add(pm); g.add(pv); pans.push(pv); }
  const wd = mats.dark; for (const s of [-1, 1]) g.add(mesh(new TH.CylinderGeometry(.07, .08, 3.3, 10), wd, s * 1.15, 1.65, -.05));
  const beam = mesh(new TH.CylinderGeometry(.045, .045, 2.6, 8), mats.bamboo, 0, 2.93, .0); beam.rotation.z = Math.PI / 2; g.add(beam);
  g.add(mesh(new TH.BoxGeometry(2.7, .12, .2), wd, 0, 3.12, -.05)); const roof = mesh(new TH.BoxGeometry(3.1, .07, .7), mats.roof, 0, 3.3, 0); roof.rotation.x = .12; g.add(roof); g.add(mesh(new TH.BoxGeometry(3.12, .05, .72), mats.snow, 0, 3.37, -.01));
  g.userData.pans = pans; return g; };
// kakei: caño de bambú que vierte agua caliente
const bambooTex7 = (C) => C.canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#4f6a22'); gr.addColorStop(.45, '#a6c058'); gr.addColorStop(1, '#4a641e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,60,10,.25)'; for (let k = 0; k < 10; k++) { c.beginPath(); c.moveTo(k * 7, 0); c.lineTo(k * 7, h); c.stroke(); } });
const streamTex7 = (C) => { const t = C.canvasTex(32, 128, (c, w, h) => { c.clearRect(0, 0, w, h); for (let k = 0; k < 16; k++) { c.fillStyle = `rgba(255,255,255,${.35 + Math.random() * .5})`; c.fillRect(4 + Math.random() * 22, Math.random() * h, 2 + Math.random() * 3, 8 + Math.random() * 26); } });
  t.wrapS = t.wrapT = T().RepeatWrapping; return t; };

// ===================== 2) Onsen: aguanta en el agua caliente =====================
// El paño cae a ambos lados de la coronilla. Se curva una vez, sin animar
// vértices ni cambiar la forma de las toallas apiladas junto al baño.
const toallaDobla7 = (mat, w, d, caida) => {
  const TH = T(), g = new TH.Group();
  const curva = (geo, rollo) => {
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = rollo ? a.getY(i) : a.getX(i);
      const baja = caida * (2 * x / w) ** 2;
      if (rollo) a.setX(i, a.getX(i) - baja);
      else a.setY(i, a.getY(i) - baja);
    }
    geo.computeVertexNormals();
    return geo;
  };
  g.add(mesh(curva(new TH.BoxGeometry(w, .043, d, 8)), mat, 0, .0215, 0));
  g.add(mesh(curva(new TH.BoxGeometry(w * .96, .04, d * .55, 8)), mat, 0, .061, -d * .2));
  const rollo = mesh(curva(new TH.CylinderGeometry(.03, .03, w * .96, 10, 8), true), mat, 0, .044, d * .12);
  rollo.rotation.z = Math.PI / 2;
  g.add(rollo);
  return g;
};

// Zona de apoyo entre orejas, detrás del adorno de la frente o sobre el moño.
// Avance desde el eje del modelo, ancho, fondo y desplazamiento lateral opcional.
const pliegues7 = {
  ryu: [.18, .25, .16], kitsune: [.15, .23, .17], neko: [.04, .25, .19],
  kappa: [.09, .20, .15, .078], geisha: [.055, .29, .18], grulla: [.20, .21, .15],
  fenix: [.15, .23, .16], kodama: [.022, .19, .14, -.087], samurai: [-.04, .31, .19],
  raijin: [.14, .27, .17], monje: [.10, .33, .23], zumian: [-.06, .29, .19]
};
const toallaOnsen = (mon, mat) => {
  const u = mon.userData, sesgo = rnd(-.10, .10);
  if (u.flyer && u.pj === 'hakuryu') {
    // Hakuryū no tiene huesos. La cabeza y la toalla usan el mismo eje que
    // deforma el cuello, incluso en el primer cuadro y en mitad de un salto.
    // Apoyo bajo y movimiento en local para que ni siquiera al salir
    // de un salto se reinicie la trayectoria de vuelo del tablero.
    u.hold = u.cap = u.pedestal = true;
    const toalla = toallaDobla7(mat, .215, .16, .017), base = new (T().Matrix4)();
    toalla.rotation.set(.29, sesgo, 0);
    const giro = toalla.quaternion.clone();
    mon.add(toalla);
    u.enCabeza = (origen, lado, alto, frente, escala) => {
      toalla.position.copy(origen).addScaledVector(alto, .421 * escala).addScaledVector(frente, .454 * escala);
      toalla.quaternion.setFromRotationMatrix(base.makeBasis(lado, alto, frente)).multiply(giro);
    };
    u.snap(1 / 60);
    return { y: -.36, z: -.86, orilla: .26 };
  }
  const [avance, ancho, fondo, x = 0] = pliegues7[u.pj] || [0, .30, .21];
  const toalla = toallaDobla7(mat, ancho, fondo, ['ryu', 'zumian', 'komaun', 'inoshishi', 'buda'].includes(u.pj) ? .045 : .018);
  // Una sola lectura al crear la ficha. La pose inicial puede ser distinta
  // en cada partida. En Zumian la coronilla la mueve Spine en vez de Head.
  let piel;
  mon.traverse(o => {
    if (o.isSkinnedMesh && (!piel || o.geometry.attributes.position.count > piel.geometry.attributes.position.count)) piel = o;
  });
  let apoyo, y = 0;
  if (piel) {
    mon.updateMatrixWorld(true);
    const a = piel.geometry.attributes, punto = V3();
    for (let i = 0; i < a.position.count; i++) {
      piel.getVertexPosition(i, punto).applyMatrix4(piel.matrixWorld);
      if (punto.y <= y || Math.abs(punto.x - x) > ancho * .3 || Math.abs(punto.z - avance) > fondo * .4) continue;
      y = punto.y;
      apoyo = piel.skeleton.bones[a.skinIndex.getX(i)];
    }
  }
  y = y || u.h || 1.1;
  toalla.position.set(x, y - .014, avance);
  toalla.rotation.y = sesgo;
  mon.add(toalla);
  if (apoyo) apoyo.attach(toalla);
  return { y: Math.min(.043, Math.max(-.06, 1.12 - y)), z: 0, orilla: .42 };
};

MINI.onsen = { noDress: true, n: 'Aguanta en el Onsen', e: '♨️', d: 'Todos en el baño termal. El agua se calienta cada vez más. Cada segundo dentro da puntos, pero en algún momento… ¡hierve! Toca para salir a tiempo. Si sigues dentro cuando hierve, no ganas nada esa ronda. Mira las burbujas y el vapor. 3 rondas.', how: () => 'Toca para salir',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#a8c7e8', '#e3eef8', '#f7f4ee'); st.setScene(sc); const n = S0.pl.length;
    F.floor(sc, 0xb9b0a0); const PV = paisOnsen(st, sc); if (!PV) for (let k = 0; k < 7; k++) { const t = G.FZ_PARTS.pine(rnd(1.4, 2)); t.position.set(-9 + k * 3, 0, -6 - rnd(0, 2)); sc.add(t); } const lan = G.FZ_PARTS.lanternStone(1.2); lan.position.set(5.5, 0, -2.5); sc.add(lan);
    const R = 2.2 + n * .35, EZ = .75;
    const wtx = woodTex7(C), mats = { oke: new TH.MeshStandardMaterial({ map: wtx, roughness: .62, side: TH.DoubleSide }), okeG: lathe7([[0, .01], [.2, .01], [.215, .0], [.228, .03], [.25, .26], [.262, .27], [.252, .285], [.238, .27], [.222, .05], [0, .05]], 32), okeIn: new TH.CircleGeometry(.23, 24),
      okeW: new TH.MeshStandardMaterial({ color: 0x7cc4c8, roughness: .08, metalness: .1 }), cu: Mt(0xc27a3e, { metalness: .85, roughness: .3, envMap: env7('warm'), envMapIntensity: .8 }), dark: new TH.MeshStandardMaterial({ map: woodTex7(C, '#5a3a22', '#4a2e1a', 3), roughness: .7 }),
      bamboo: new TH.MeshStandardMaterial({ map: bambooTex7(C), roughness: .45 }), roof: Mt(0x3a3f4a, { roughness: .6 }), snow: Mt(0xf2f6ff, { roughness: .9 }), towel: new TH.MeshStandardMaterial({ map: towelTex7(C), roughness: 1 }), towel2: new TH.MeshStandardMaterial({ map: towelTex7(C, '#c43a3a'), roughness: 1 }) };
    // lecho de piedra oscura bajo el agua (da profundidad) y agua con shader
    const bed = mesh(new TH.CircleGeometry(R * 1.02, 40), Mt(0x1e2e34, { roughness: 1 }), 0, .04, 0); bed.rotation.x = -Math.PI / 2; bed.scale.y = EZ; sc.add(bed);
    const WU = { uT: { value: 0 }, uHeat: { value: 0 }, uDrip: { value: new TH.Vector2(-R * .62, -R * EZ * .62) } };
    const water = new TH.Mesh(new TH.CircleGeometry(R, 48), new TH.ShaderMaterial({ uniforms: WU, vertexShader: ONSEN_VS, fragmentShader: ONSEN_FS, transparent: true, depthWrite: false })); water.position.y = .32; water.rotation.x = -Math.PI / 2; water.scale.y = EZ; water.renderOrder = 2; sc.add(water);
    // anillo de rocas redondeadas con musgo y nieve (pocas geometrías compartidas)
    const gt = grainTex7(C), rm = new TH.MeshStandardMaterial({ vertexColors: true, map: gt, roughness: .93 }), RG = [1.3, 2.9, 4.4, 5.7].map(rockGeo7); const rim = new TH.Group(); sc.add(rim);
    const NR = 20 + n * 2; for (let k = 0; k < NR; k++) { const a = (k + rnd(-.15, .15)) / NR * Math.PI * 2, back = Math.sin(a) < -.2, s = back ? rnd(.55, .78) : rnd(.42, .58), r = mesh(RG[k % RG.length], rm);
      r.scale.set(s * rnd(1.05, 1.4), s * rnd(.75, 1.05), s); r.rotation.y = rnd(0, 6.3); r.position.set(Math.cos(a) * R * 1.03, .12, Math.sin(a) * R * EZ * 1.05); rim.add(r); }
    [[-1, -.55, 1.25], [1, -.5, 1.1], [-.4, -1.05, 1.0], [.55, -1.08, .9]].forEach(([fx, fz, s], k) => { const r = mesh(RG[(k + 2) % RG.length], rm); r.scale.set(s * 1.3, s * 1.05, s); r.rotation.y = k * 1.7; r.position.set(fx * (R + .9), .25, fz * (R * EZ + .6)); rim.add(r); });
    // noren 湯 detrás del baño
    const nor = noren7(C, mats); nor.position.set(0, 0, -R * EZ - 1.35); sc.add(nor);
    // kakei de bambú que cae en la orilla de atrás, con chorro animado
    const kk = new TH.Group(); kk.position.set(-R * .78, 0, -R * EZ * .78); sc.add(kk); const post = mesh(new TH.CylinderGeometry(.06, .07, 1.5, 8), mats.dark, -.35, .75, -.35); kk.add(post);
    const arm = new TH.Group(); arm.position.set(-.35, 1.38, -.35); arm.rotation.y = Math.PI / 4; kk.add(arm); const pipe = mesh(new TH.CylinderGeometry(.06, .06, 1.1, 12), mats.bamboo, 0, -.07, .55); pipe.rotation.x = Math.PI / 2 + .12; arm.add(pipe);
    [.25, .75].forEach(z => { const nd = mesh(new TH.TorusGeometry(.062, .012, 6, 14), mats.bamboo, 0, -.03 - z * .12, z); arm.add(nd); });
    const spout = V3(-.35 + 1.09 * Math.SQRT1_2, 1.24, -.35 + 1.09 * Math.SQRT1_2); const stx = streamTex7(C), stream = mesh(new TH.PlaneGeometry(.09, 1), new TH.MeshBasicMaterial({ map: stx, transparent: true, opacity: .85, depthWrite: false, side: TH.DoubleSide }), spout.x, (spout.y + .32) / 2, spout.z); stream.scale.y = spout.y - .32; kk.add(stream);
    WU.uDrip.value.set(kk.position.x + spout.x, kk.position.z + spout.z);
    // cubetas de hinoki, banquito y toallas en las orillas
    const set1 = new TH.Group(); set1.position.set(-R - 1.0, 0, .95); set1.rotation.y = .5; sc.add(set1);
    const seat = mesh(new TH.BoxGeometry(.62, .06, .34), mats.oke, 0, .3, 0); set1.add(seat); for (const s of [-1, 1]) set1.add(mesh(new TH.BoxGeometry(.05, .28, .3), mats.oke, s * .25, .14, 0));
    const o1 = oke7(C, mats); o1.position.set(-.1, .33, 0); set1.add(o1); const tw1 = towel7(mats.towel, .34, .24); tw1.position.set(.18, .33, .02); tw1.rotation.y = .3; set1.add(tw1);
    const set2 = new TH.Group(); set2.position.set(R + 1.0, 0, .85); set2.rotation.y = -.4; sc.add(set2);
    const o2 = oke7(C, mats); o2.rotation.x = Math.PI; o2.position.y = .3; set2.add(o2); const o3 = oke7(C, mats); o3.rotation.x = Math.PI; o3.position.y = .58; o3.scale.setScalar(.9); set2.add(o3);
    [0, 1, 2].forEach(k => { const tw = towel7(k % 2 ? mats.towel2 : mats.towel, .36, .26); tw.position.set(.5, k * .1, -.05); tw.rotation.y = k * .12; set2.add(tw); });
    // vapor: bocanadas que suben del agua (más con el calor)
    const ptx = puffTex7(C), puffs = []; for (let k = 0; k < 16; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: ptx, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { o: k / 16, x: rnd(-.8, .8), z: rnd(-.8, .7), sp: rnd(.16, .26) }; s.renderOrder = 3; sc.add(s); puffs.push(s); }
    // Luz de nieve en los rostros. Se reutiliza el hemisferio de la escena.
    const cielo = sc.children.find(o => o.isHemisphereLight);
    if (cielo) { cielo.intensity *= 1.35; cielo.groundColor.setHex(0xaba5ad); }
    entrada7(st, V3(0, .6, .55), 5.5 + n * .58, 3.55);
    const P = []; for (let i = 0; i < n; i++) { const a = Math.PI * (1.15 + i / Math.max(1, n - 1) * .7) * (n > 1 ? 1 : 0) + (n > 1 ? 0 : Math.PI * 1.5); const hx = Math.cos(a) * R * .55, hz = -Math.sin(a) * R * .4;
      const mon = await C.makeMon(S0.pl[i].c, 1.1);
      sc.add(mon);
      const asiento = toallaOnsen(mon, i % 2 ? mats.towel2 : mats.towel);
      const home = V3(hx, asiento.y, hz + asiento.z);
      mon.position.copy(home);
      mon.userData.tagY = 1.76;
      const out = V3(hx * 1.38, asiento.orilla, Math.sqrt(1 - (hx * 1.38 / R) ** 2) * R * EZ + asiento.z);
      P.push({ mon, home, out, pts: 0, inW: true, cpu: cpu(S0, i), gut: G.FZ_K(cpu(S0, i), 'g', rnd(.6, 1)) }); }
    const tg = F.tags(st, P.map(p => p.mon), 'sm fz-fair');
    let heatV = 0; const amb = (t, dt) => { WU.uT.value = t; WU.uHeat.value = heatV; stx.offset.y += dt * 2.2; nor.userData.pans.forEach((pv, k) => { pv.rotation.x = Math.sin(t * 1.1 + k * 1.3) * .05 - .02; pv.rotation.z = Math.sin(t * .7 + k) * .015; });
      puffs.forEach((s, k) => { const u = (t * s.userData.sp + s.userData.o) % 1; if (u < .02) { s.userData.x = rnd(-.85, .85); s.userData.z = rnd(-.8, .75); } s.position.set(s.userData.x * R + Math.sin(t + k) * .2 * u, .45 + u * (1.6 + heatV * 1.4), s.userData.z * R * EZ); s.scale.setScalar(.8 + u * (1.6 + heatV)); s.material.opacity = Math.sin(u * Math.PI) * (.22 + heatV * .5); }); };
    tick7(st, sc, amb);
    let state = 'wait', boil = 0, rt = 0;
    const quiet = suave7();
    const salto = (p, destino) => {
      const a = p.mon.position.clone();
      p.mon.rotation.z = 0;
      if (quiet) { p.mon.position.copy(destino); return; }
      act(p.mon, 'jump', .5);
      st.tween(460, k => {
        p.mon.position.lerpVectors(a, destino, k);
        p.mon.position.y += Math.sin(k * Math.PI) * .78;
        if (k === 1) tg.place();
      });
    };
    const leave = i => {
      const p = P[i];
      if (state !== 'go' || !p.inW) return;
      p.inW = false;
      p.got = Math.round(rt * 10) / 10;
      const cerca=boil-rt<=.45;
      p.mon.userData.mood?.(cerca?'wow':'smile',.86);
      // Anillo de olas en el agua que se abre más en salidas al límite.
      G.FZ_HUELLA?.(st,i,p.home.clone().setY(.45),'M-14 8Q-8 7-6-2Q-6-15 9-10L4-5Q14 4 9 9Z','#48e6fb',6,cerca ? 2.35 : 1.68,0,.14);
      if (cerca) st.burst(p.home.clone().setY(.45),['#ffdf86','#fffae8'],10,{spd:1.1,size:.25,g:1.8});
      C.sfx.hop();
      salto(p, p.out);
      tg.set(i, total7('+' + p.got));
      st.grada?.dar(i,p.got>=7?'triunfo':p.got?'alegria':'pena');
      compas(i, cerca?'¡Por poco!':'A salvo','acierto',1);
    };
    const off = C.pads(S0.pl, 'tap', leave), compas = G.FZ_COMPAS(S0.pl);
    for (let r = 0; r < 3; r++) {
      rt = 0; state = 'wait'; boil = (st.edicion==='g:onsen') ? [9,6.6,4.9][r]+rnd(-.4,.4) : rnd(5, 10.5);
      P.forEach((p, i) => {
        p.inW = true; p.got = 0; p.decima=-1; compas(i,'Al agua','espera',0);
        if (r) salto(p, p.home);
        tg.set(i, total7(p.pts + ' pts'));
      });
      tg.place();
      await C.banner(`Ronda ${r + 1} de 3 · ¡Al agua!<small>Tras tres avisos de vapor, el agua hierve</small>`, 1000);
      await (r && G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown());
      state = 'go';
      const aviso = aviso7();
      const vapor = k => {
        aviso.innerHTML = `<span>${k === 3 ? '¡Sal ya!' : k ? '¡Atento!' : 'Vapor'}</span>` +
          [1, 2, 3].map(j => `<span style="width:1.1em;text-align:center;border-radius:50%;background:${j <= k ? '#ffce62;color:#352031' : '#615d79'}">${j}</span>`).join('');
      };
      vapor(0);
      let pulse = 0;
      const intervalo = ((st.edicion==='g:onsen') ? [.88,.68,.48] : [.72,.63,.56])[r];
      P.forEach(p => { if (p.cpu) { p.plan = Infinity; p.warnAt = p.gut < .7 ? 1 : p.gut < .9 ? 2 : 3; } });
      await F.runLoop(st, (t, dt) => { rt = t; const heat = Math.min(1, t / boil); heatV = heat;
        if (t >= boil) return true;
        if (pulse < 3 && boil - t <= (3 - pulse) * intervalo) {
          vapor(++pulse);
          P.forEach(p=>{ if (p.inW) p.mon.userData.mood?.(pulse===3?'wow':'focus',.45); });
          if (r===2) st.toma?.preparar?.(1200);
          C.tone(380 + 130 * pulse, 0, .11, 'sine', .055);
          for (const x of [-.45, 0, .45]) st.burst(V3(R * x, .45, 0), ['#fff8da', '#fff'], 5, { spd: .55, up: 1.5, g: -1, size: .45, life: 440 });
          P.forEach(p => { if (p.cpu && p.warnAt === pulse) p.plan = t + G.FZ_T(p.cpu, rnd(.28, .55)); });
        }
        if (Math.random() < dt * (3 + heat * 30)) st.burst(V3(rnd(-R, R) * .7, .35, rnd(-R, R) * .5), ['#ffffff'], 1, { spd: .3, up: 1, g: -1.2, size: .3 + heat * .5, life: 900 + heat * 600 });
        if (heat > .6 && Math.random() < dt * heat * 10) { K.noise && K.noise(0, .05, .02 * heat, 400); }
        P.forEach((p, i) => {
          if (!p.inW) return;
          p.mon.position.y = p.home.y + (quiet ? 0 : Math.sin(t * 3 + i) * .03);
          p.mon.rotation.z = quiet ? 0 : Math.sin(t * (4 + heat * 5) + i*1.7) * .022 * heat;
          compas(i, pulse === 3 ? '¡Sal!' : pulse ? 'Vapor '+pulse : 'Espera',
            pulse === 3 ? 'aviso' : pulse ? 'toca' : 'espera',
            pulse === 3 ? (boil-t)/intervalo : pulse/3);
          // El número es exactamente lo que se suma al salir en este instante.
          const riesgo = pulse === 3 ? '#b62139' : pulse ? '#955007' : '#11644d';
          if (p.vapor!==pulse || p.decima!==Math.round(t*10)) {
            p.vapor=pulse; p.decima=Math.round(t*10);
            tg.set(i, total7(p.pts + ' pts' + (st.portrait ? '<br>' : ' · ') +
            '<b style="color:' + riesgo + '">' + (pulse === 3 ? '¡Sal! +' : '+') + (Math.round(t * 10) / 10).toFixed(1) + '</b>'));
          }
          tg.guia?.(i,pulse ? pulse===3 ? (boil-t)/intervalo : pulse/3 : null,0,1,pulse===3);
          if (p.cpu && t >= p.plan) leave(i);
        });
        tg.place();
        return P.every(p => !p.inW);
      });
      state = 'boil';
      aviso.remove();
      const hierve = P.some(p => p.inW);
      if (hierve) {
        heatV = 1;
        C.banner('<b class="big">¡Hierve!</b>', 750, 'cd');
        C.tone(360, 0, .35, 'sine', .07, 140);
        if (!quiet) st.burst(V3(0, .5, 0), ['#fff'], 28, { spd: 3, g: -1, size: .8, life: 950 });
        P.forEach((p, i) => {
          if (!p.inW) return;
          tg.set(i, total7('+0')); st.grada?.dar(i,'pena'); compas(i, 'Hirvió','aviso',0);
          salto(p, p.out);
        });
        tg.place();
      }
      // El salto se decide antes de la cámara. En la última ronda
      // seguir al bañista rezagado del vapor a la orilla sin perder la toalla.
      const ultimos = P.filter(p => p.inW);
      if (r===2) {
        const salvados=P.length-ultimos.length;
        st.toma?.destacar?.(hierve?'¡Hierve!':'¡A salvo!', salvados+' de '+n+' en la orilla',
          ultimos.length===1 ? ultimos[0].home.clone().setY(.7) : null,8);
      }
      if (r === 2 && !quiet && ultimos.length === 1) {
        const p = ultimos[0];
        await F.instante(st, 855, {
          foco:p.home.clone().lerp(p.out,.44).setY(1.27), hasta:p.out.clone().setY(.91),
          elevacion:.39, giro:p.out.x < 0 ? .13 : -.13, distancia:.72,
          ancho:1.72, alto:1.96, tags:tg
        }, () => sleep(855));
      } else await sleep(hierve ? 855 : 590);
      P.forEach((p, i) => {
        p.pts = Math.round((p.pts + p.got) * 10) / 10;
        tg.set(i, total7(p.pts + ' pts'));
      });
      heatV = 0;
      tg.place();
      if (r < 2) await sleep(820);
    }
    off();
    return cierre7(st, P, F.rankBy(n, i => P[i].pts), tg); } };

// ===================== 3) Pachinko Neko =====================
// maneki-neko 3D: cuerpo blanco, collar rojo con cascabel, koban dorado y patita que saluda (userData.paw)
let KOBAN7 = null; const kobanTex7 = () => KOBAN7 || (KOBAN7 = X().canvasTex(128, 176, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(.5, '#f0b828'); gr.addColorStop(1, '#b87a10'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(140,90,10,.45)'; c.lineWidth = 2; for (let y = 10; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#fff6d0'; c.fillRect(34, 22, 60, 132); c.strokeStyle = '#a06a10'; c.lineWidth = 3; c.strokeRect(34, 22, 60, 132);
  c.fillStyle = '#c0141c'; c.font = '900 40px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['千', '万', '両'].forEach((k, q) => c.fillText(k, w / 2, 46 + q * 42)); }));
const manekiNeko = () => { const TH = T(), g = new TH.Group(), wh = Mt(0xfdfaf3, { roughness: .4, emissive: 0x2c2a28, userData: { wh: 1 } }), pk = Mt(0xff9ab5), bk = Mt(0x222222), gd = Mt(0xffc928, { metalness: .7, roughness: .25 }), rd = Mt(0xe0262e);
  const body = mesh(new TH.SphereGeometry(.34, 20, 16), wh); body.scale.set(1, 1.1, .85); body.position.y = .34; g.add(body);
  const head = new TH.Group(); head.position.y = .86; g.add(head); const hd = mesh(new TH.SphereGeometry(.3, 20, 16), wh); hd.scale.set(1.12, .95, .9); head.add(hd);
  [-1, 1].forEach(s => { const e = mesh(new TH.ConeGeometry(.11, .2, 4), wh); e.position.set(s * .2, .27, 0); e.rotation.z = -s * .35; head.add(e); const ei = mesh(new TH.ConeGeometry(.06, .12, 4), pk); ei.position.set(s * .2, .26, .045); ei.rotation.z = -s * .35; head.add(ei);
    const eye = mesh(new TH.SphereGeometry(.045, 10, 8), bk); eye.scale.set(1, .45, .5); eye.position.set(s * .12, .04, .26); head.add(eye);
    for (let k = -1; k <= 1; k++) { const w = mesh(new TH.BoxGeometry(.18, .008, .008), bk); w.position.set(s * .25, -.06 + k * .03, .22); w.rotation.z = s * k * .15; head.add(w); }
    const ck = mesh(new TH.SphereGeometry(.05, 8, 6), pk); ck.scale.set(1, .6, .4); ck.position.set(s * .19, -.06, .23); head.add(ck); });
  const nose = mesh(new TH.SphereGeometry(.03, 8, 6), pk); nose.position.set(0, -.03, .28); head.add(nose);
  const coll = mesh(new TH.TorusGeometry(.24, .04, 8, 24), rd); coll.rotation.x = Math.PI / 2; coll.position.y = .66; g.add(coll); const bell = mesh(new TH.SphereGeometry(.07, 12, 10), gd); bell.position.set(0, .6, .25); g.add(bell);
  const coin = mesh(new TH.CylinderGeometry(.2, .2, .04, 24), [gd, new TH.MeshStandardMaterial({ map: kobanTex7(), metalness: .55, roughness: .3, emissive: 0x3a2a00 }), gd]); coin.scale.set(1, 1, 1.45); coin.rotation.x = Math.PI / 2; coin.position.set(-.18, .34, .3); g.add(coin);
  const armL = mesh(new TH.SphereGeometry(.09, 10, 8), wh); armL.scale.set(1, 1.6, 1); armL.position.set(-.28, .38, .22); g.add(armL);
  const paw = new TH.Group(); paw.position.set(.3, .62, .1); g.add(paw); const arm = mesh(new TH.SphereGeometry(.09, 10, 8), wh); arm.scale.set(1, 2.1, 1); arm.position.y = .16; paw.add(arm); const pd = mesh(new TH.SphereGeometry(.05, 8, 6), pk); pd.position.set(0, .3, .07); paw.add(pd);
  const tail = mesh(new TH.SphereGeometry(.07, 8, 6), wh); tail.scale.set(1, 2.2, 1); tail.position.set(.24, .2, -.25); tail.rotation.z = -.8; g.add(tail);
  g.userData = { paw, head }; return g; };
G.FZ_NEKO3D = () => manekiNeko(); // también lo usa «¡El Gato Distinto!»
// letrero de la casilla con su valor (sin emojis)
const slotTex = (C, v) => C.canvasTex(160, 112, (c, w, h) => { const base = v === 10 ? ['#ff6a3a', '#c0101e', '#5a0610'] : v === 3 ? ['#6ad0ff', '#1f6ae0', '#0a1f5a'] : ['#c49aff', '#6b3ac0', '#24104a'];
  const rr = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };
  const gm = c.createLinearGradient(0, 0, 0, h); gm.addColorStop(0, '#fff6c0'); gm.addColorStop(.5, '#e0a018'); gm.addColorStop(1, '#8a5a08'); rr(2, 2, w - 4, h - 4, 22); c.fillStyle = gm; c.fill();
  const gr = c.createRadialGradient(w / 2, h * .4, 4, w / 2, h / 2, w * .6); gr.addColorStop(0, base[0]); gr.addColorStop(.55, base[1]); gr.addColorStop(1, base[2]); rr(10, 10, w - 20, h - 20, 16); c.fillStyle = gr; c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; rr(16, 14, w - 32, h * .3, 12); c.fill();
  c.font = '900 64px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = base[0]; c.shadowBlur = 16; c.lineWidth = 8; c.strokeStyle = base[2]; c.strokeText(String(v), w / 2, h / 2 + 4); c.fillStyle = '#fff'; c.fillText(String(v), w / 2, h / 2 + 4); });
// tablero: laca profunda del color de la máquina con mandala de pan de oro, 福 al centro, olas seigaiha y sakura
const boardTex = (C, hue) => C.canvasTex(512, 768, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `hsl(${hue},70%,22%)`); gr.addColorStop(.5, `hsl(${hue + 15},75%,38%)`); gr.addColorStop(1, `hsl(${hue + 30},80%,20%)`); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * .46, rg = c.createRadialGradient(cx, cy, 10, cx, cy, w * .7); rg.addColorStop(0, 'rgba(255,240,200,.45)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,214,110,.55)'; c.lineWidth = 3; for (const r of [70, 120, 176]) { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); }
  c.lineWidth = 2; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124); c.lineTo(cx + Math.cos(a) * 172, cy + Math.sin(a) * 172); c.stroke(); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.ellipse(cx + Math.cos(a) * 95, cy + Math.sin(a) * 95, 22, 9, a, 0, 7); c.stroke(); }
  c.font = '900 110px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,220,120,.35)'; c.fillText('福', cx, cy + 4);
  c.strokeStyle = 'rgba(255,214,110,.4)'; c.lineWidth = 3; for (let row = 0; row < 5; row++) for (let x = -40 + (row % 2) * 32; x < w + 40; x += 64) for (const r of [30, 20, 10]) { c.beginPath(); c.arc(x, h - 20 - row * 26 + 30, r, Math.PI, 0); c.stroke(); }
  for (let k = 0; k < 30; k++) { const x = Math.random() * w, y = Math.random() * h * .75, r = 7 + Math.random() * 9; c.fillStyle = `rgba(255,${170 + Math.random() * 50 | 0},${200 + Math.random() * 40 | 0},.7)`; for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .34, a, 0, 7); c.fill(); } c.fillStyle = '#ffd45a'; c.beginPath(); c.arc(x, y, r * .22, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(255,214,110,.8)'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); });
// resplandor de tubo de neón (franja con caída suave)
let NEONT = null; const neonTex7 = (C) => NEONT || (NEONT = C.canvasTex(64, 8, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
// íconos SVG para las etiquetas (sin emojis): canica cromada y estrella dorada
const IC_BALL = '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.14em"><defs><radialGradient id="pk7b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#c4ccd8"/><stop offset="1" stop-color="#3c4452"/></radialGradient></defs><circle cx="8" cy="8" r="7" fill="url(#pk7b)" stroke="#2a3040" stroke-width=".8"/></svg>';
const IC_STAR = '<svg viewBox="0 0 16 16" width="1em" height="1em" style="vertical-align:-.14em"><path d="M8 .8l2.1 4.6 5 .6-3.7 3.4 1 5-4.4-2.5-4.4 2.5 1-5L.9 6l5-.6z" fill="#ffc928" stroke="#a86a00" stroke-width=".9" stroke-linejoin="round"/></svg>';
const GOLD7 = [1, .78, .36];
const pkTag = p => `${IC_BALL} ×${p.left} · ${total7(p.pts, true)}`;
MINI.pachinko = { noDress: true, n: 'Pachinko Neko', e: '🐱', d: 'El gato de la suerte mueve su patita de un lado a otro con una canica. Toca para soltarla: rebota entre los clavos y cae en una casilla. ¡La del centro vale 10! Tienes 5 canicas.', how: () => 'Toca para soltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a1450', '#7a2a7a', '#ff7aa8'); st.setScene(sc); const n = S0.pl.length, BW = 3, BH = 4.6, NB = 5, G2 = F.grid2(st, n), GAP = 3.95, ROWY = 7.2;
    sc.fog && (sc.fog.near = 30, sc.fog.far = 120);
    // salón de pachinko: alfombra con dibujo, pared con luces y letrero
    const ct = C.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5a1a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd45a55'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(w / 2, h / 2, 12 + k * 16, 0, 7); c.stroke(); } c.fillStyle = '#ff7aa855'; [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); }); });
    ct.wrapS = ct.wrapT = TH.RepeatWrapping; ct.repeat.set(20, 20); const fl = mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ map: ct, roughness: .9 })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
    const wall = mesh(new TH.BoxGeometry(60, 30, .4), Mt(0x24123c)); wall.position.set(0, 15, -6); sc.add(wall);
    const PV = paisPachi(st, sc); if (PV) { const top = G2 ? 2 * ROWY + 4.75 : BH + 1.9; wall.scale.y = top / 30; wall.position.y = top / 2; const eave = mesh(new TH.BoxGeometry(60, .5, 2.2), Mt(0x3a2050, { emissive: 0x2a0a3a })); eave.position.set(0, top + .2, -5.2); sc.add(eave);
      for (let k = -14; k <= 14; k++) { const b = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: [0xff4fa0, 0xffe14a, 0x4fd8ff][(k + 15) % 3], transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); b.scale.setScalar(.5); b.position.set(k * 2, top - .05, -4.05); sc.add(b); } }
    const sign = mesh(new TH.PlaneGeometry(9, 2.2), new TH.MeshBasicMaterial({ map: C.canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1a0a2a'; c.fillRect(0, 0, w, h); c.font = '900 70px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fa0'; c.shadowBlur = 24; c.fillStyle = '#ffe14a'; c.fillText('パチンコ  NEKO', w / 2, h / 2 + 4); }) }));
    // En vertical, reservar al letrero su propio tramo bajo la cornisa
    // y por encima de los marcadores.
    if (G2) sign.scale.setScalar(.82);
    sign.position.set(0, G2 ? 2 * ROWY + 3.46 : BH + 3.4, -5.7); sc.add(sign);
    const bpts = []; for (let k = -14; k <= 14; k++) for (const y of [G2 ? 2 * ROWY + 4.55 : BH + 5.2, .9]) bpts.push([k * 1.1, y, -5.7]); const bulbs = inst7(new TH.SphereGeometry(.12, 10, 8), new TH.MeshBasicMaterial({ color: 0xffffff }), bpts); sc.add(bulbs);
    if (G2) {
      // Tablero estrecho por detrás del gato, por encima de su salto.
      // La balda profunda tapaba las orejas de la fila inferior.
      const shelf = mesh(new TH.BoxGeometry(2 * GAP + 2, .18, 1.46), Mt(0x6b3a1e, { roughness: .6 }));
      shelf.position.set(0, ROWY - .17, -.74); sc.add(shelf);
      const lip = mesh(new TH.BoxGeometry(2 * GAP + 2.1, .065, .06), Mt(0xffc928, { metalness: .6 }));
      lip.position.set(0, ROWY - .10, 0); sc.add(lip);
      const altura = ROWY - .26;
      for (const s of [-1, 1]) {
        const leg = mesh(new TH.BoxGeometry(.3, altura, .3), Mt(0x6b3a1e));
        leg.position.set(s * (GAP + .9), altura / 2, -.6); sc.add(leg);
      }
    }
    const espejos = st.edicion==='g:pachinko';
    const SL = espejos ? [3,10,1,10,3] : [1, 3, 10, 3, 1], sw = BW / SL.length;
    const distancia = x => Math.abs(Math.abs(x) - (espejos ? sw : 0));
    // El canal de salida va desde la pata hasta la primera fila de
    // clavos. Abajo se ilumina la vertical. Los rebotes siguen siendo libres.
    const agujaG = new TH.PlaneGeometry(.068,1.29);
    if (G2) entrada7(st, V3(.3, ROWY * .5 + 3.2, 0), 14.2, 1); else entrada7(st, V3(0, 2.6, 0), 4.8 + n * 2.8, 2.6);
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); if (G2) g.position.set(((i % 2) - .5) * GAP, .3 + (i < 2 ? 0 : ROWY), 0); else g.position.set((i - (n - 1) / 2) * GAP, .3, 0); sc.add(g);
      const env = env7('neon'), chrome = new TH.MeshStandardMaterial({ color: 0xf4f6fa, metalness: 1, roughness: .13, envMap: env, envMapIntensity: 1.3 });
      const cab = mesh(new TH.BoxGeometry(BW + .66, BH + .95, .44), new TH.MeshStandardMaterial({ color: col(i), roughness: .22, metalness: .4, envMap: env, envMapIntensity: .9 }), 0, BH / 2 + .1, -.3); g.add(cab);
      const back = mesh(new TH.PlaneGeometry(BW + .1, BH + .3), new TH.MeshStandardMaterial({ map: boardTex(C, [330, 210, 40, 140][i % 4]), roughness: .35, metalness: .1, envMap: env, envMapIntensity: .35 })); back.position.set(0, BH / 2, -.06); g.add(back);
      const glass = mesh(new TH.PlaneGeometry(BW + .1, BH + .3), new TH.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .02, metalness: .9, envMap: env, envMapIntensity: 1, depthWrite: false })); glass.position.set(0, BH / 2, .2); g.add(glass);
      // marco cromado: barras torneadas con esquinas de bola y riel guía
      const fy0 = -.08, fy1 = BH + .42, fx = BW / 2 + .08; [[0, fy1, BW + .16, 1], [0, fy0, BW + .16, 1], [-fx, (fy0 + fy1) / 2, fy1 - fy0, 0], [fx, (fy0 + fy1) / 2, fy1 - fy0, 0]].forEach(([x, y, L, hz]) => { const b = mesh(new TH.CylinderGeometry(.075, .075, L, 14), chrome, x, y, .16); if (hz) b.rotation.z = Math.PI / 2; g.add(b); });
      [[-fx, fy0], [fx, fy0], [-fx, fy1], [fx, fy1]].forEach(([x, y]) => g.add(mesh(new TH.SphereGeometry(.12, 16, 12), chrome, x, y, .16)));
      for (const s2 of [-1, 1]) { const rail = mesh(new TH.TorusGeometry(.75, .03, 8, 24, Math.PI / 2), chrome, s2 * (BW / 2 - .75), BH - .5, .05); rail.rotation.z = s2 > 0 ? 0 : Math.PI / 2; g.add(rail); }
      // tubos de neón en el borde del gabinete, con resplandor
      const nc = [0xff4fa0, 0x4fd8ff, 0xffe14a, 0x6aff9a][i % 4], ntM = new TH.MeshBasicMaterial({ color: new TH.Color(nc).lerp(new TH.Color(0xffffff), .45) }), ngM = new TH.MeshBasicMaterial({ map: neonTex7(C), color: nc, transparent: true, opacity: .85, depthWrite: false, blending: TH.AdditiveBlending });
      const nx0 = BW / 2 + .3; [[-nx0, BH / 2 + .1, BH + .8, 0], [nx0, BH / 2 + .1, BH + .8, 0], [0, BH + .62, BW + .5, 1]].forEach(([x, y, L, hz]) => { const tb = mesh(new TH.CylinderGeometry(.03, .03, L, 8), ntM, x, y, -.05); const gl = new TH.Mesh(new TH.PlaneGeometry(.5, L), ngM); gl.position.set(x, y, -.07); if (hz) { tb.rotation.z = Math.PI / 2; gl.rotation.z = Math.PI / 2; } g.add(tb); g.add(gl); });
      // bandeja cromada con las canicas que quedan
      const tray = mesh(new TH.CylinderGeometry(.26, .26, BW + .2, 20, 1, true, Math.PI, Math.PI), new TH.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 1, roughness: .18, envMap: env, side: TH.DoubleSide }), 0, -.06, .5); tray.rotation.z = Math.PI / 2; g.add(tray);
      for (const s2 of [-1, 1]) g.add(mesh(new TH.SphereGeometry(.09, 12, 10), chrome, s2 * (BW / 2 + .1), -.06, .5));
      const ballG = new TH.SphereGeometry(.13, 20, 14), ballM = new TH.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .08, envMap: env, envMapIntensity: 1.5 });
      const trayB = []; for (let k = 0; k < NB; k++) { const b = mesh(ballG, ballM, -BW / 2 + .35 + k * .3, -.19, .5); g.add(b); trayB.push(b); }
      // foquitos alrededor que corren (instanciados)
      const lpts = []; const per = 2 * (BW + .4) + 2 * (BH + .6); for (let k = 0; k < 26; k++) { let u = k / 26 * per, x, y; const w = BW + .4, hh = BH + .6; if (u < w) { x = -w / 2 + u; y = BH + .55; } else if ((u -= w) < hh) { x = w / 2; y = BH + .55 - u; } else if ((u -= hh) < w) { x = w / 2 - u; y = -.05; } else { u -= w; x = -w / 2; y = -.05 + u; } lpts.push([x, y, .26]); }
      const lights = inst7(new TH.SphereGeometry(.065, 10, 8), new TH.MeshBasicMaterial({ color: 0xffffff }), lpts); g.add(lights);
      // clavos de latón brillante (instanciados): espiga + cabeza; destellan al rebotar
      const pegs = []; for (let r = 0; r < 6; r++) { const cnt = r % 2 ? 5 : 6; for (let k = 0; k < cnt; k++) pegs.push([(-BW / 2 + (k + (r % 2 ? 1 : .5)) * BW / 6) * .8, BH - 1.1 - r * .5]); }
      const brass = new TH.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .16, envMap: env, envMapIntensity: 1.4 });
      const pins = inst7(new TH.CylinderGeometry(.028, .028, .28, 8), brass, pegs.map(([x, y]) => [x, y, .02]), Math.PI / 2), heads = inst7(new TH.SphereGeometry(.055, 12, 8), brass, pegs.map(([x, y]) => [x, y, .16]));
      pegs.forEach((q, k) => { pins.setColorAt(k, col7().setRGB(...GOLD7)); heads.setColorAt(k, col7().setRGB(...GOLD7)); }); g.add(pins); g.add(heads);
      const pflash = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); pflash.scale.setScalar(.5); g.add(pflash);
      // casillas de premio iluminadas: separadores cromados, letreros y resplandor que se enciende al caer la canica
      const slots = []; SL.forEach((v, k) => { const x = -BW / 2 + (k + .5) * sw; if (k) { const xs = -BW / 2 + k * sw; g.add(mesh(new TH.CylinderGeometry(.025, .025, .62, 8), chrome, xs, .3, .12)); g.add(mesh(new TH.SphereGeometry(.045, 10, 8), chrome, xs, .62, .12)); }
        const lb = mesh(new TH.PlaneGeometry(sw * .94, sw * .66), new TH.MeshBasicMaterial({ map: slotTex(C, v), transparent: true, color: 0xb8b8b8 })); lb.position.set(x, .26, .17); g.add(lb);
        const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: v === 10 ? 0xffb030 : v === 3 ? 0x4fb0ff : 0xb07aff, transparent: true, opacity: .15, depthWrite: false, blending: TH.AdditiveBlending })); gl.position.set(x, .3, .2); gl.scale.setScalar(sw * 1.6); g.add(gl); slots.push({ lb, gl, f: 0 }); });
      const jack = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd23a, transparent: true, opacity: .5, depthWrite: false, blending: TH.AdditiveBlending })); jack.scale.setScalar(1.3); jack.position.set(0, .4, .2); g.add(jack);
      const tul = new TH.Group(); tul.position.set(0, .78, .05); g.add(tul); [-1, 1].forEach(s => { const pt = mesh(new TH.SphereGeometry(.14, 14, 10), new TH.MeshStandardMaterial({ color: 0xff4f8a, emissive: 0x661036, roughness: .25, metalness: .2, envMap: env, envMapIntensity: .6 })); pt.scale.set(.6, 1.2, .5); pt.position.set(s * .2, 0, 0); pt.rotation.z = s * .5; tul.add(pt); tul.userData[s] = pt; });
      tul.add(mesh(new TH.SphereGeometry(.06, 10, 8), chrome, 0, -.12, 0));
      const neko = manekiNeko(); neko.traverse(o => { if (o.material && o.material.userData && o.material.userData.wh) o.material.emissive.setHex(0x7a7672); }); neko.scale.setScalar(.85); neko.position.set(0, BH + .52, .2); g.add(neko);
      const zab = mesh(new TH.BoxGeometry(.7, .08, .42), new TH.MeshStandardMaterial({ color: 0xc8141e, roughness: .5, emissive: 0x2a0004 }), 0, -.02, 0); neko.add(zab); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => neko.add(mesh(new TH.SphereGeometry(.035, 8, 6), Mt(0xffc928, { metalness: .7, roughness: .3 }), a * .35, -.02, b * .21)));
      const ball = mesh(ballG, ballM); g.add(ball); G.FZ_JUGO?.bola(ball, { estela: 0, polvo: false });
      const aguja = new TH.Mesh(agujaG,new TH.MeshBasicMaterial({color:0x69ffec, transparent:true, opacity:.84,depthWrite:false}));
      aguja.position.set(0,BH-.31,.26);
      g.add(aguja);
      const punta = mesh(new TH.ConeGeometry(.135,.21,8),aguja.material,0,-.63,0);
      punta.rotation.z = Math.PI; aguja.add(punta);
      // El halo indica qué canica está en juego y contrasta con los clavos.
      const halo = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xbcecff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
      halo.scale.setScalar(.86); halo.position.z = -.03; ball.add(halo);
      const trail = [0, 1, 2, 3].map(k => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.32 - k * .05); g.add(s); return s; }); const hist = [];
      const mon = await C.makeMon(S0.pl[i].c, 1); mon.position.set(BW / 2 + .2, -.3, 1.1); mon.rotation.y = -.5; g.add(mon);
      P.push({ g, pegs, pins, heads, aguja, pflash, slots, trayB, lights, jack, tul, neko, ball, halo, trail, hist, mon, left: NB, pts: 0, fall: false, bx: 0, by: 0, vx: 0, vy: 0, ph: rnd(0, 6), cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.4, .85)), cool: 0, party: 0, hits: [] }); }
    // Anclar al gabinete, no al gato móvil. El primer toque ya parte de su pata.
    const tg = F.tags(st, P.map(p => {
      const borde = new TH.Group();
      borde.position.y = BH + 1.75;
      borde.userData.tagY = .1;
      p.g.add(borde);
      return borde;
    }), 'sm fz-fair');
    st._fzGo = false;
    const quiet = suave7();
    P.forEach((p, i) => {
      p.bx = Math.sin(p.ph) * (BW / 2 - .25);
      p.by = BH + .45;
      p.ball.position.set(p.bx, p.by, .22);
      p.halo.material.opacity = .32;
      p.neko.position.x = p.bx;
      p.aguja.position.x = p.bx;
      p.cool = G.FZ_T(p.cpu, .35);
      p.trayB[NB - 1].visible = false;
      tg.set(i, pkTag(p));
    });
    const drop = (i) => { const p = P[i]; if (p.fall || p.left <= 0 || !st._fzGo) return; p.fall = true; p.aguja.visible = false; p.premio = 0; p.left--; p.hist.length = 0; p.slow = 0; p.vx = 0; p.vy = 0; p.swat = 1; C.tone(800, 0, .05, 'sine', .05); tg.set(i, pkTag(p)); };
    const off = C.pads(S0.pl, 'tap', drop), compas = G.FZ_COMPAS(S0.pl); await C.countdown(); st._fzGo = true;
    // El cielo del gato muestra dónde saldrá la canica. La
    // iluminación inferior sigue el hueco real al dejar atrás los clavos.
    let lastSecond = 6;
    await F.runLoop(st, (t, dt) => { const sub = Math.max(1,Math.ceil(dt*90)), h = dt/sub;
      if (t >= 60) st._fzGo = false;
      const sec = Math.max(0, Math.ceil(60 - t));
      if (sec < lastSecond) {
        lastSecond = sec;
        P.forEach((p, i) => !(p.premio > 0) && tg.set(i, !sec && p.fall ? 'En juego' : pkTag(p) + (sec && p.left ? ' · ' + sec + ' s' : '')));
        C.tone(700, 0, .06, 'sine', .05);
      }
      for (let k = 0; k < bpts.length; k++) ihsl7(bulbs, k, (k * .07 + t * .4) % 1, .9, Math.sin(t * 6 + k) > .3 ? .65 : .35); bulbs.instanceColor.needsUpdate = true;
      P.forEach((p, i) => {
        if (p.premio > 0 && (p.premio -= dt) <= 0) tg.set(i, pkTag(p) + (sec <= 5 && sec && p.left ? ' · ' + sec + ' s' : ''));
        // La misma distancia a la franja de diez gobierna aguja, ayuda y CPU.
        const centro = !p.fall && distancia(Math.sin(p.ph)*(BW/2-.25)) < .23*(BW/2-.25);
        p.ph += dt * (centro ? (p.left === 1 ? .98 : 1.32) : 1.6); const nx = Math.sin(p.ph) * (BW / 2 - .25); p.neko.position.x = nx; p.party = Math.max(0, p.party - dt);
        // la patita saluda siempre; al soltar da un manotazo
        p.swat = Math.max(0, (p.swat || 0) - dt * 3); const pw = p.neko.userData.paw; pw.rotation.z = Math.sin(t * (p.party > 0 ? 22 : 6)) * .35 - p.swat * 1.2; p.neko.userData.head.rotation.z = Math.sin(t * 2 + i) * .08; p.neko.position.y = BH + .52 + Math.abs(Math.sin(t * 3)) * .04 + (p.party > 0 ? Math.abs(Math.sin(t * 14)) * .2 : 0);
        for (let k = 0; k < 26; k++) ihsl7(p.lights, k, p.party > 0 ? ((k / 26 + t * 2) % 1) : .13, p.party > 0 ? 1 : .9, ((k + Math.floor(t * 10)) % 6 < 2) || p.party > 0 && Math.sin(t * 25 + k) > 0 ? .75 : .3); p.lights.instanceColor.needsUpdate = true;
        const mira = p.left > 0 && !p.fall && t < 60 ? Math.floor((nx+BW/2)/sw) : -1;
        const salida = p.fall && p.by < 1.65 ?
          Math.max(0,Math.min(SL.length-1,Math.floor((p.bx+BW/2)/sw))) : -1;
        p.aguja.visible = mira >= 0; p.aguja.position.x = nx;
        const oro = SL[mira]===10;
        tg.guia?.(i,mira>=0 ? .5+nx/BW : null,mira>=0 ? mira/SL.length : 0,(mira+1)/SL.length);
        p.aguja.material.color.setHex(oro ? 0xffe569 : 0x69ffec);
        compas(i, mira < 0 ? (p.fall ? 'Rebote' : 'Fin') : oro ? (espejos ? '¡Oro!' : '¡Centro!') : 'Suelta',
          oro ? 'acierto' : mira >= 0 ? 'toca' : 'espera', 1-distancia(nx)/(BW/2));
        p.slots.forEach((sl, k) => { sl.f = Math.max(0, sl.f - dt * 1.4); const on = sl.f > 0 ? (Math.sin(t * 30) > -.3 ? 1 : .7) : k===salida ? .88 : 0;
          sl.lb.scale.setScalar(k === salida ? 1.14 : 1); sl.lb.material.color.setScalar(.72 + .28 * Math.max(on, SL[k] === 10 ? .3 + .3 * Math.sin(t * 5) : 0)); sl.gl.material.opacity = .12 + (SL[k] === 10 ? .12 : 0) + on * .8; sl.gl.scale.setScalar(sw * (1.6 + on * .9)); });
        p.trayB.forEach((b, k) => { b.visible = k < p.left - (p.fall ? 0 : 1); });
        p.jack.material.opacity = .35 + Math.sin(t * 5 + i) * .2 + (p.party > 0 ? .5 : 0); const op = p.party > 0 ? .55 : .25 + Math.sin(t * 4) * .1; p.tul.userData[-1].rotation.z = -op; p.tul.userData[1].rotation.z = op;
        let fl = 0; p.hits = p.hits.filter(hh => { hh.t -= dt; const q = Math.max(0, hh.t) / .45, c = col7().setRGB(GOLD7[0] + (1 - GOLD7[0]) * q, GOLD7[1] + (1 - GOLD7[1]) * q, GOLD7[2] + (1 - GOLD7[2]) * q); p.heads.setColorAt(hh.k, c); p.pins.setColorAt(hh.k, c); if (q > fl) { fl = q; p.pflash.position.set(p.pegs[hh.k][0], p.pegs[hh.k][1], .2); } return hh.t > 0; }); p.pflash.material.opacity = fl * .9; p.heads.instanceColor.needsUpdate = p.pins.instanceColor.needsUpdate = true;
        if (!p.fall) { p.bx = nx; p.by = BH + .45; if (p.cpu && p.left > 0) { p.cool -= dt; if (p.cool <= 0 && distancia(nx) < (1.2 - p.skill) * .8 + .05) { drop(i); p.cool = 1; } else if (p.cool <= -5) drop(i); } }
        else for (let s = 0; s < sub; s++) { p.vy -= 9 * h; p.bx += p.vx * h; p.by += p.vy * h; if (Math.abs(p.bx) > BW / 2 - .12) { p.bx = Math.sign(p.bx) * (BW / 2 - .12); p.vx *= -.5; }
          for (let q = 0; q < p.pegs.length; q++) { const [x, y] = p.pegs[q]; const dx = p.bx - x, dy = p.by - y, d = Math.hypot(dx, dy); if (d < .16 && d > 0) { const nxv = dx / d, nyv = dy / d, dot = p.vx * nxv + p.vy * nyv; if (dot < 0) { p.vx -= 1.5 * dot * nxv; p.vy -= 1.5 * dot * nyv; // El desvío depende del punto de choque, no de quién lanzó primero.
                p.vx += .22*Math.sin(47*dx+q*2.4); p.hits.push({ k: q, t: .45 }); if (Math.random() < .3) C.tone(1400 + ri(400), 0, .03, 'sine', .015); } p.bx = x + nxv * .16; p.by = y + nyv * .16; } }
          if (p.by < .35 || t >= 66) { const k = Math.max(0, Math.min(SL.length - 1, Math.floor((p.bx + BW / 2) / sw))), v = SL[k]; p.pts += v; p.fall = false; p.premio = .82; p.slots[k].f = v === 10 ? 2.2 : 1.1; C.sfx.coin(v === 10 ? 4 : v > 1 ? 2 : 1); const at = p.g.position.clone().add(V3(-BW / 2 + (k + .5) * sw, 1.2, .3)); H5().pop(st, at, '+' + v, v === 10 ? '#ffd23a' : '#fff');
            if (v === 10) { p.party = 2.2; st.burst(p.g.position.clone().add(V3(0, 1, .4)), ['#ffd23a', '#ff4f8a', '#fff'], 34, { spd: 3.5 }); st.confetti && st.confetti(p.g.position.clone().add(V3(0, BH + 1, .5)), 30); act(p.mon, 'cheer', 1.4); C.tone(880, 0, .14, 'sine', .055); C.tone(1320, .1, .24, 'sine', .05); }
            else if (v === 3) { st.burst(at, ['#6ab8ff', '#fff'], 14, { spd: 2.5 }); act(p.mon, 'jump', .6); }
            // Monedas perforadas en el cajetín ganador.
            if (v>=3) G.FZ_HUELLA?.(st,i,at,'M-12 6L-12-6L-6-12L6-12L12-6L12 6L6 12H-6ZM-4-4V4H4V-4Z','#ffa428',5,v===10 ? 1.8 : 1.18,.02,.63);
            st.grada?.dar(i,v===10?'triunfo':v?'alegria':'pena');
            tg.set(i, total7('<b>+' + v + '</b> · ' + p.pts + ' pts', v === 10)); break; } }
        if (p.fall) { if (Math.hypot(p.vx, p.vy) < .3) { p.slow = (p.slow || 0) + dt; if (p.slow > .6) { p.vx = rnd(-1.5, 1.5); p.vy = 1; p.slow = 0; } } else p.slow = 0; }
        p.halo.material.opacity = p.fall ? .85 : .32;
        p.ball.position.set(p.bx, p.by, .22);
        p.ball.visible = p.fall || (p.left > 0 && t < 60);
         p.hist.unshift([p.bx, p.by]); p.hist.length = 8; p.trail.forEach((s, k) => { const q = p.hist[k * 2 + 1]; if (q && p.fall) { s.position.set(q[0], q[1], .08); s.material.opacity = .5 - k * .1; } else s.material.opacity = 0; }); });
      tg.place(); return P.every(p => !p.fall && (p.left <= 0 || t >= 60)); });
    st._fzGo = false; off();
    // Dejar caer la última canica y recoger las estelas antes del podio.
    P.forEach(p => { p.ball.visible = false; p.trail.forEach(s => { s.visible = false; }); });
    const reposo = P.map(p => [p.neko.userData.paw.rotation.z, p.pflash.material.opacity]);
    const recoger = k => P.forEach((p, i) => {
      p.neko.userData.paw.rotation.z = reposo[i][0] * (1 - k);
      p.pflash.material.opacity = reposo[i][1] * (1 - k);
      p.jack.material.opacity = .45 + p.party * .16 * (1 - k);
    });
    if (quiet) recoger(1);
    else await st.tween(510, recoger);
    return cierre7(st, P, F.rankBy(n, i => P[i].pts), tg, p => p.neko); } };

// ===================== 4) Kusudama: pásala antes de que se abra =====================
// kusudama dorada de flores de papel: dos mitades con bisagra arriba, cordón trenzado rojo y blanco, borla grande y cintas; al abrirse cae el cartel
const kusuTex7 = (C) => C.canvasTex(512, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.5, '#e8b030'); gr.addColorStop(1, '#a8700c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,70,0,.25)'; c.lineWidth = 1; for (let k = 0; k < 160; k++) { c.beginPath(); const x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); c.lineTo(x + rnd(-14, 14), y + rnd(-8, 8)); c.stroke(); }
  const fl = ['#ffffff', '#ff8ab0', '#e8283a', '#ffd23a', '#ff5a8a', '#ffe8f0']; for (let k = 0; k < 150; k++) { const x = Math.random() * w, y = 8 + Math.random() * (h - 16), r = 7 + Math.random() * 8, cc = fl[k % fl.length];
    c.fillStyle = 'rgba(80,40,0,.25)'; c.beginPath(); c.arc(x + 1.5, y + 2, r, 0, 7); c.fill(); c.fillStyle = cc; for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2 + k; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .55, r * .36, a, 0, 7); c.fill(); }
    c.fillStyle = cc === '#ffd23a' ? '#e8283a' : '#ffd23a'; c.beginPath(); c.arc(x, y, r * .22, 0, 7); c.fill(); } });
const ropeTex7 = (C) => { const t = C.canvasTex(128, 32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8141e'; for (let x = -32; x < w + 32; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, h - 6, w, 6); });
  t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(8, 1); return t; };
const tasselTex7 = (C) => C.canvasTex(64, 128, (c, w, h) => { c.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { c.fillStyle = (x / 2) % 3 ? '#d8141e' : '#ff4a50'; c.fillRect(x, 0, 2, h - 6 - Math.random() * 18); } });
const bannerTex7 = (C) => C.canvasTex(128, 320, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8141e'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.lineWidth = 2; c.strokeRect(16, 16, w - 32, h - 32);
  c.fillStyle = '#1a1a1a'; c.font = '900 58px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['ド', 'ー', 'ン'].forEach((k, q) => c.fillText(k, w / 2, 56 + q * 62));
  c.fillStyle = '#d8141e'; c.font = '900 26px system-ui,sans-serif'; c.fillText('¡FUERA!', w / 2, h - 46); });
const kusudama7 = (C) => { const TH = T(), g = new TH.Group(), r = .42, env = env7('warm');
  const shell = new TH.MeshStandardMaterial({ map: kusuTex7(C), roughness: .5, metalness: .25, envMap: env, envMapIntensity: .6, side: TH.DoubleSide }), rope = new TH.MeshStandardMaterial({ map: ropeTex7(C), roughness: .6 }), gold = Mt(0xffc928, { metalness: .9, roughness: .25, envMap: env, envMapIntensity: 1 });
  const halves = [-1, 1].map(s => { const pv = new TH.Group(); pv.position.y = r * .98; g.add(pv); const h = mesh(new TH.SphereGeometry(r, 28, 18, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), shell, 0, -r * .98, 0); pv.add(h);
    const bw = new TH.Group(); bw.position.y = -r * .98; bw.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; pv.add(bw); const band = mesh(new TH.TorusGeometry(r * 1.02, .03, 8, 28, Math.PI), rope); band.rotation.x = Math.PI / 2; bw.add(band); pv.userData.s = s; return pv; });
  const cap = mesh(new TH.SphereGeometry(.07, 14, 10), gold, 0, r + .02, 0); g.add(cap); const loop = mesh(new TH.TorusGeometry(.08, .016, 6, 18), Mt(0xd8141e, { roughness: .5 }), 0, r + .11, 0); g.add(loop);
  // borla grande (fusa) y cintas de colores
  const tas = new TH.Group(); tas.position.y = -r - .01; g.add(tas); tas.add(mesh(new TH.SphereGeometry(.065, 12, 10), gold, 0, -.02, 0)); tas.add(mesh(new TH.CylinderGeometry(.055, .065, .08, 14), gold, 0, -.1, 0));
  const tm = new TH.MeshStandardMaterial({ map: tasselTex7(C), transparent: true, alphaTest: .4, side: TH.DoubleSide, roughness: .8 }); tas.add(mesh(new TH.CylinderGeometry(.06, .12, .5, 20, 1, true), tm, 0, -.38, 0));
  const ribbons = [0xd8141e, 0xffffff, 0xffc928, 0x2f9e57, 0xff8ad8, 0x2b6cd6].map((c, k) => { const a = k / 6 * Math.PI * 2 + .3, rb = new TH.Group(); rb.position.set(Math.cos(a) * r * .55, -r * .82, Math.sin(a) * r * .55); g.add(rb);
    rb.add(mesh(new TH.PlaneGeometry(.06, .8), new TH.MeshStandardMaterial({ color: c, roughness: .6, side: TH.DoubleSide }), 0, -.4, 0)); rb.rotation.y = -a; rb.userData.a = a; return rb; });
  // cartel que se desenrolla al abrir (tarezumaku)
  const ban = new TH.Group(); ban.position.y = r * .1; g.add(ban); ban.add(mesh(new TH.PlaneGeometry(.42, 1.05), new TH.MeshStandardMaterial({ map: bannerTex7(C), roughness: .9, side: TH.DoubleSide }), 0, -.525, 0)); const rod = mesh(new TH.CylinderGeometry(.018, .018, .5, 8), gold, 0, -1.05, 0); rod.rotation.z = Math.PI / 2; ban.add(rod); ban.scale.y = .001; ban.visible = false;
  const open = (q) => { const e = 1 - Math.pow(1 - q, 3); halves.forEach(pv => { pv.rotation.z = pv.userData.s * e * 1.9; }); tas.visible = q < .05; ribbons.forEach(rb => { rb.visible = q < .05; }); ban.visible = q > .05; ban.scale.y = Math.max(.001, Math.min(1, (q - .1) / .7)); };
  const anim = (t, k) => { ribbons.forEach((rb, j) => { rb.rotation.x = Math.sin(t * 3 + j) * .12; rb.rotation.z = Math.sin(t * 2.4 + j * 1.7) * .1; }); tas.rotation.z = Math.sin(t * 2.2) * .08 * (1 + k * 2); };
  open(0); return { g, open, anim }; };
// tarima de festival: base de laca negra torneada, disco con emblema que toma el color del jugador y aro dorado
const crestTex7 = (C, kj) => C.canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfcfcf'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for (let row = 0; row < 12; row++) for (let x = -30 + (row % 2) * 24; x < w + 30; x += 48) for (const rr of [22, 14, 6]) { c.beginPath(); c.arc(x, row * 22 + 10, rr, Math.PI, 0); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(w / 2, h / 2, 66, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 7); c.fill();
  c.fillStyle = 'rgba(0,0,0,.55)'; c.font = '900 80px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kj, w / 2, h / 2 + 4); });
MINI.kusudama = { noDress: true, n: 'Kusudama Pasa-Pasa', e: '🎊', d: 'La kusudama (bola de festival) tiene una mecha. Cuando te llegue, ¡toca rápido para pasarla al siguiente! Cuando se abre, a quien la tenga le cae el confeti y sale del juego. El último que queda gana.', how: () => 'Toca para pasarla',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length;
    F.floor(sc, 0xcfa46a); const PV = paisKusu(st, sc); H5().templeBack(sc, -8, { pais: !!PV }); const R = 2.6;
    // Las dos parejas quedan escalonadas. El pase del fondo se ve entre
    // los jugadores de delante y en el duelo ambos quedan de perfil.
    const angulos = n === 4 ? [.19, .81, 1.36, 1.64] : n === 3 ? [.5, 7 / 6, 11 / 6] : [0, 1];
    const suelo = C.canvasTex(512, 512, c => {
      c.translate(256, 256);
      const laca = c.createRadialGradient(0, 0, 14, 0, 0, 256);
      laca.addColorStop(0, '#faac5b'); laca.addColorStop(.62, '#e97942'); laca.addColorStop(1, '#ad3532');
      c.fillStyle = laca; c.fillRect(-256, -256, 512, 512);
      c.strokeStyle = '#ffdc8e';
      for (const r of [60, 66, 227, 244, 250]) {
        c.lineWidth = r === 244 ? 6 : 2;
        c.beginPath(); c.arc(0, 0, r, 0, 2 * Math.PI); c.stroke();
      }
      for (let j = 0; j < 40; j++) {
        c.rotate(Math.PI / 20); c.fillStyle = '#fff4c61d';
        c.beginPath(); c.moveTo(0, 68); c.lineTo(-16, 225); c.lineTo(0, 225); c.fill();
        c.fillStyle = '#ffe7a1'; c.fillRect(-3, 232, 6, 6);
        if (j % 8 === 0) {
          c.beginPath(); c.moveTo(0, 6);
          c.bezierCurveTo(10, 9, 29, 35, 8, 52);
          c.lineTo(0, 44); c.lineTo(-8, 52);
          c.bezierCurveTo(-29, 35, -10, 9, 0, 6); c.fill();
        }
      }
    });
    const alfombra = mesh(new TH.CircleGeometry(3.62, 56), new TH.MeshStandardMaterial({ map: suelo, roughness: .86 }), 0, .045, 0);
    alfombra.rotation.x = -Math.PI / 2; sc.add(alfombra);
    const env = env7('warm'), daisG = lathe7([[0, 0], [.8, 0], [.82, .015], [.82, .04], [.78, .06], [.72, .065], [0, .065]], 40), daisM = new TH.MeshStandardMaterial({ color: 0x1c1414, roughness: .25, metalness: .2, envMap: env, envMapIntensity: .7 }), topG = new TH.CircleGeometry(.7, 40), rimG = new TH.TorusGeometry(.71, .022, 8, 48);
    entrada7(st, V3(0, 1.24, .2), (st.portrait ? 9.8 : 7.6) + n * .38, 6.35);
    const P = []; for (let i = 0; i < n; i++) { const a = angulos[i] * Math.PI, x = Math.cos(a) * R, z = Math.sin(a) * R * .8; const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, z); mon.lookAt(0, 0, 0); sc.add(mon);
      sc.add(mesh(daisG, daisM, x, 0, z)); const mat = mesh(topG, new TH.MeshStandardMaterial({ map: crestTex7(C, ['祭', '福', '寿', '花'][i % 4]), color: col(i), roughness: .3, metalness: .1, envMap: env, envMapIntensity: .5 }), x, .067, z); mat.rotation.x = -Math.PI / 2; mat.rotation.z = -a - Math.PI / 2; sc.add(mat);
      const rimM = Mt(0xffc928, { metalness: .9, roughness: .25, envMap: env, envMapIntensity: 1, emissive: 0xff9a20, emissiveIntensity: 0 }), rim = mesh(rimG, rimM, x, .066, z); rim.rotation.x = Math.PI / 2; sc.add(rim);
      mon.userData.tagY = 2.9; P.push({ mon, mat, rimM, x, z, out: false, cpu: cpu(S0, i), rt: G.FZ_K(cpu(S0, i), 'b', rnd(.35, .8)) }); }
    const ball = new TH.Group(); sc.add(ball); G.FZ_JUGO?.bola(ball, { r: .36, estela: 0xffd76a, polvo: false, corre: 3 }); const kz = kusudama7(C); ball.add(kz.g);
    const spark = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa21a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); spark.position.y = .7; spark.scale.setScalar(.5); ball.add(spark); const fuse = mesh(new TH.CylinderGeometry(.02, .02, .3, 5), Mt(0x333333), 0, .55, 0); ball.add(fuse);
    const tg = F.tags(st, P.map(p => p.mon), 'sm fz-fair');
    let hold = 0, target = -1, moving = false, outOrder = [], kNow = 0; tick7(st, sc, (t) => { kz.anim(t, kNow); P.forEach((p, i) => { p.rimM.emissiveIntensity = !p.out && i === (moving ? target : hold) && ball.visible ? .5 + .4 * Math.sin(t * 8) : 0; }); });
    const alive = () => P.map((p, i) => i).filter(i => !P[i].out); const nextOf = (i) => { const a = alive(); return a[(a.indexOf(i) + 1) % a.length]; };
    const quiet = suave7();
    // El cordón anuncia la dirección real y se retira al salir el pase.
    const guia = new TH.Group();
    sc.add(guia);
    const luz = new TH.MeshBasicMaterial({color:0xffdf70});
    const punta = new TH.ConeGeometry(.13,.34,8);
    for (let j=0;j<3;j++) {
      const u = new TH.Mesh(punta,luz);
      u.rotation.x=Math.PI/2; u.position.z=.22*j;
      guia.add(u);
    }
    const pos = i => V3(P[i].x * .87, 1.98, P[i].z * .87);
    let preparado = false, espera = 0;
    st._fzGo = false;
    const pass = i => {
      if (!st._fzGo) return;
      // Solo el receptor anunciado puede anticiparse durante el vuelo.
      if (moving) { if (i === target) preparado = true; return; }
      if (i !== hold) return;
      lanzar(i);
    };
    const lanzar = i => {
      target = nextOf(i);
      moving = true;
      preparado = false;
      const escena = st.s, a = pos(i), b = pos(target);
      C.sfx.jump();
      act(P[i].mon, 'jump', .44);
      st.tween(320, k => {
        ball.position.lerpVectors(a, b, k);
        ball.position.y += Math.sin(k * Math.PI) * (quiet ? .15 : .95);
        ball.rotation.y = quiet ? 0 : k * Math.PI * 2;
      }).then(() => {
        if (st.s!==escena) return;
        hold = target; moving = false; espera = 0;
        // Cintas de papel donde llega un pase preparado.
        if (preparado && !quiet) G.FZ_HUELLA?.(st,hold,pos(hold),'M-13-11L-2-8L0 3L4 12L-5 9L-3-1L-13 0Z','#fb3f6b',5,1.94,0,-.53);
        if (preparado && !quiet) st.burst(pos(hold), ['#ffdf69','#88fff4'], 7, { spd: 1.5, size: .16 });
        C.tone(560, 0, .09, 'sine', .035);
      });
    };
    const off = C.pads(S0.pl, 'tap', pass), compas = G.FZ_COMPAS(S0.pl);
    while (alive().length > 1) {
      const a = alive();
      hold = a[ri(a.length)];
      guia.visible=false;
      ball.position.copy(pos(hold)); ball.visible = true;
      kz.open(0); spark.visible = fuse.visible = true; kNow = 0;
      const life = (st.edicion==='g:kusudama') ? rnd(4, 7) : rnd(5, 10);
      await C.banner(`¡Quedan ${a.length}!`, 900);
      if (!outOrder.length || !G.FZ_RITMO) await C.countdown();
      else await G.FZ_RITMO.go();
      // La cuenta previa no da tiempo de reacción gratis al primer rival.
      st._fzGo = true; moving = false; preparado = false; espera = 0;
      const aviso = aviso7();
      aviso.innerHTML = '<span>Mecha</span><span style="display:block;overflow:hidden;width:clamp(70px,17vw,180px);height:.65em;background:#62526a;border-radius:1em"><span style="display:block;transform-origin:left;height:100%;background:linear-gradient(#fff398,#ef9e31);border-radius:1em"></span></span>';
      const barra = aviso.lastChild.firstChild;
      const segundos = aviso.firstChild;
      let pulso = 0;
      await F.runLoop(st, (t, dt) => {
        if (t >= life) st._fzGo = false;
        const k = Math.min(1, t / life);
        kNow = k;
        const restante = Math.ceil(Math.max(0, life - t));
        if (restante <= 3 && restante !== segundos._valor) {
          segundos._valor = restante;
          segundos.textContent = restante ? restante + ' s' : 'Fin';
        }
        barra.style.transform = `scaleX(${1 - k})`;
        spark.scale.setScalar(.45 + Math.sin(t * 14) * .08 + k * .3);
        fuse.scale.y = Math.max(.05, 1 - k);
        spark.position.y = .4 + .3 * Math.max(.05, 1 - k);
        if (!moving) {
          ball.position.copy(pos(hold));
          if (!quiet) ball.position.y += Math.sin(t * 10) * .04 * (1 + k);
          espera += dt;
          // Respetar un único pase preparado antes de acabarse la mecha,
          // sin reabrir la entrada a otros jugadores durante el último vuelo.
          if (preparado) lanzar(hold);
          else if (P[hold].cpu && espera >= P[hold].rt) pass(hold);
        }
        // Tres golpes claros en vez de un chisporroteo aleatorio y agudo.
        if (pulso < 3 && life - t <= (3 - pulso) * .65) {
          barra.style.background = '#ff8262';
          C.tone(510 + 110 * pulso++, 0, .13, 'sine', .055);
        }
        const siguiente = moving ? target : nextOf(hold);
        guia.visible=!moving && st._fzGo;
        if (guia.visible) {
          const a=P[hold], b=P[siguiente], f=quiet ? .42 : .42+.055*Math.sin(t*8);
          guia.position.set(.87*(a.x+(b.x-a.x)*f),1.75,.87*(a.z+(b.z-a.z)*f));
          guia.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
          luz.color.setHex(restante<=2 ? 0xff865e : 0xffdf70);
        }
        for (let i = 0; i < n; i++) {
          const recibe = moving && i === target;
          const turno = !moving && i === hold;
          const proximo = !moving && !turno && i === siguiente;
          compas(i, !st._fzGo ? 'Fin' : turno ? '¡Pasa!' : recibe ? (preparado ? '¡Listo!' : '¡Recibe!') : proximo ? 'Después' : 'Espera',
            turno ? 'aviso' : recibe ? (preparado ? 'acierto' : 'toca') : 'espera', 1-k);
          st.grada?.fase(i,recibe?(preparado?'alegria':'susto'):turno?'atento':'reposo');
          tg.set(i, !st._fzGo ? '' : recibe ? (preparado ? '¡En cadena!' : '¡Recibe!') :
            turno ? '<b style="color:#af252f">¡Pásala!</b>' : proximo ? 'Después' : '');
          tg.guia?.(i,turno || recibe ? 1-k : null,0,1,restante<=2);
        }
        tg.place();
        return t >= life && !moving;
      });
      aviso.remove();
      st._fzGo = false;
      const lo = hold;
      P[lo].out = true; outOrder.push(lo);
      spark.visible = fuse.visible = false;
      ball.rotation.y = 0;
      // Subir y desplegar la bola por encima de la cabeza, sin saltos de posición.
      const y0 = ball.position.y;
      const foco = ball.position.clone().setY(1.46);
      await F.instante(st, 1450, {
        cuando:!quiet && a.length === 2, foco, hasta:foco.clone().setY(2.06),
        elevacion:.32, giro:foco.x < 0 ? .18 : -.18, distancia:.58,
        pico:.36, salida:.58, ancho:1.85, alto:2.01, tags:tg
      }, async cine => {
        await st.tween(quiet ? 100 : 240, q => { ball.position.y = y0 + (2.32 - y0) * q; });
        C.tone(270, 0, .32, 'sine', .075, 130);
        if (!quiet) {
          st.confetti(ball.position.clone(), 54);
          st.burst(ball.position.clone(), ['#ffd23a', '#d7261e', '#fff'], 18, { spd: 3 });
        }
        act(P[lo].mon, 'fall', 1.15);
        tg.set(lo, '¡Fuera!');
        P[lo].mon.userData.tagY = 3.55;
        tg.place();
        await st.tween(quiet ? 250 : 600, q => {
          kz.open(q);
          if (cine) ball.rotation.y = .2*Math.sin(q*Math.PI);
        });
        await sleep(610);
      });
      ball.visible = false;
      P[lo].mat.material.color.set(0x888888);
      tg.set(lo, '');
    }
    off();
    const w = alive()[0];
    tg.set(w, '¡A salvo!');
    return cierre7(st, P, [w].concat(outOrder.slice().reverse()), tg); } };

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
