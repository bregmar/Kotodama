// Kotodama: minijuegos de PREMIO de la Fiesta Kotodama (casilla 🏆, un jugador). Diseños propios con costumbres de templos japoneses.
// Cada juego devuelve 0..1: ≥0.7 premio mayor, ≥0.35 premio menor (ver prizeSpace en fiesta.js). Gana la destreza, pero son fáciles de 8 a 43 años.
(function () {
const G = K.games = K.games || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const bot = (S0) => S0.pl[0].kind !== 'human';
const ov = () => document.getElementById('fzov');

// estilos propios (botones grandes en pantalla, para dedos de 8 años)
if (!document.getElementById('fzpr-css')) { const s = document.createElement('style'); s.id = 'fzpr-css'; s.textContent = `
.fzp-box{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:0 10px;z-index:6;pointer-events:none}
.fzp-box button{pointer-events:auto;min-width:74px;height:74px;border-radius:20px;border:4px solid #fff;background:linear-gradient(#fff8ec,#ffe2b8);font:800 30px/1 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 6px 0 #c98a4a,0 10px 18px #0004;touch-action:manipulation}
.fzp-box button:active,.fzp-box button.hit{transform:translateY(4px);box-shadow:0 2px 0 #c98a4a}
.fzp-box button small{display:block;font-size:13px;font-weight:700;margin-top:2px}
.fzp-box.grid{display:grid;grid-template-columns:repeat(3,84px);justify-content:center}
.fzp-box button.ok{background:linear-gradient(#d9ffe0,#8ee39f)}.fzp-box button.bad{background:linear-gradient(#ffe0e0,#ff9a9a)}
.fzp-big{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:6;background:#fffdf7ee;border:4px solid #c8202a;border-radius:22px;padding:8px 22px;text-align:center;font:800 22px/1.15 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 8px 20px #0003;pointer-events:none}
.fzp-big b{display:block;font-size:54px;color:#c8202a}.fzp-big small{display:block;font-size:15px;color:#8a5a3a}
.fzp-fuse{height:8px;border-radius:4px;background:#f1e3cf;margin-top:6px;overflow:hidden;width:150px}.fzp-fuse i{display:block;height:100%;background:linear-gradient(90deg,#ff7a3a,#ffd45a)}
.fzp-box.grid button{min-width:0;width:64px;height:60px;font-size:26px}.fzp-box.grid{grid-template-columns:repeat(3,68px);gap:8px}
.fzp-big{top:10px}
.fzp-steps{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:6;display:flex;gap:6px;pointer-events:none}
.fzp-steps i{font-style:normal;background:#fff;border:3px solid #ccc;border-radius:14px;padding:3px 9px;font:800 15px 'Baloo 2',system-ui;color:#777}
.fzp-steps i.on{border-color:#3d8bff;color:#1d4fa8;transform:scale(1.12)}.fzp-steps i.done{border-color:#3cc47c;color:#1f7a45;background:#e6ffef}
.fzp-meter{position:absolute;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(78vw,420px);height:26px;border-radius:14px;background:#fff;border:4px solid #fff;box-shadow:0 4px 12px #0003;z-index:6;overflow:hidden;pointer-events:none}
.fzp-meter i{position:absolute;top:0;bottom:0;background:#8ee39f}.fzp-meter b{position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;border-radius:4px;background:#c8202a}
.fzp-meter.fzp-tea{height:30px;border:3px solid #d8a945;background:#1a0b08;box-shadow:0 0 0 2px #3a1a0e,0 6px 16px #0006}.fzp-meter.fzp-tea em{background:linear-gradient(90deg,#5a1410,#2a120c 30%,#2a120c 70%,#5a1410)}
.fzp-meter.fzp-tea i{background:linear-gradient(#b8c95a,#7f9a2a);box-shadow:inset 0 0 0 2px #e8d48a;border-radius:4px;transition:background .2s}.fzp-meter.fzp-tea.bad i{background:linear-gradient(#ff8a6a,#c8301e)}
.fzp-meter.fzp-tea u{position:absolute;left:50%;top:2px;bottom:2px;width:2px;margin-left:-1px;background:#e8d48a;opacity:.8}
.fzp-meter.fzp-tea b{width:24px;margin-left:-12px;top:1px;bottom:1px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#bfe6ff 45%,#4a9ad8);box-shadow:0 0 6px #bfe6ff}
.fzp-tag-cup{display:inline-block;width:16px;height:14px;vertical-align:-2px}
.fzp-meter em{position:absolute;inset:0;background:linear-gradient(90deg,#ffd0d0,#ffe9c9 30%,#ffe9c9 70%,#ffd0d0)}
`; document.head.appendChild(s); }

// fondo de santuario: torii, farolitos de piedra, cerezos y pinos
const shrineBack = (sc, z0 = -7, opt = {}) => { const TH = T(), PT = G.FZ_PARTS;
  for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 18 - rnd(0, 6)); sc.add(h); }
  if (opt.hall !== false) { const hl = PT.hall(6, 3.4); hl.position.set(0, 0, z0 - 4); sc.add(hl); }
  for (let k = 0; k < 6; k++) { const t = k % 3 === 2 ? PT.pine(1.4) : PT.tree(k % 2 === 0, rnd(1.2, 1.6)); t.position.set((k < 3 ? -1 : 1) * (5.5 + (k % 3) * 2.4), 0, z0 + rnd(-1.5, 1.5)); sc.add(t); }
  [-3.6, 3.6].forEach(x => { const l = PT.lanternStone(1.1); l.position.set(x, 0, z0 + 2.5); sc.add(l); });
  const path = mesh(new TH.PlaneGeometry(2.6, 30), Mt(0xcfc6b4, { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, z0 + 10); sc.add(path); };
// ---------- escenario de lujo (fiesta-lujo.js): cielo pintado, cordilleras, Fuji, luz del momento del día ----------
const LU = () => G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null;
const TREES = { haru: ['sakura', null], natsu: ['sakura', [0x5aa84a, 0x6ab84e, 0x4f9a3e, 0x7ac85a]], aki: ['maple', 'MOMIJI'], kiri: ['maple', 'MOMIJI'], yuki: ['sakura', [0xffffff, 0xf2f6ff, 0xe8eef8, 0xdfe8f4]], yuyake: ['sakura', null], matsuri: ['sakura', null] };
const treesFor = (L, lx) => { const [k, c] = TREES[lx.pre] || TREES.haru; return [k, c === 'MOMIJI' ? L.MOMIJI : c]; };
// santuario: salón detallado, gran torii, linternas de piedra, camino de losas, árboles de la estación y bosque de cedros
const shrineLux = (sc, lx, z0, opt) => { const TH = T(), L = LU(), TP = G.FZ_TEMPLO, [tk, tc] = treesFor(L, lx);
  if (opt.hall !== false) { const hl = TP && TP[opt.temple || 'yasaka'] ? TP[opt.temple || 'yasaka']() : null; if (hl) { hl.position.set(0, 0, z0 - 6.5); hl.scale.setScalar(1.15); sc.add(hl); } }
  if (opt.torii !== false) L.torii(lx, 0, z0 - 1, 2.1, 0);
  L.forest(lx, tk, [[-6, z0 + 1.5, 1.2], [6.2, z0 + .8, 1.25], [-8.5, z0 - 3, 1.35], [8.8, z0 - 3.6, 1.4], [-11, z0 + 3, 1.2], [11.2, z0 + 2.4, 1.25]], { cols: tc });
  L.forest(lx, 'pine', [[-12.5, z0 - 7, 1.5], [12.6, z0 - 8, 1.6]]); L.forest(lx, 'cedar', L.scatter(lx, 30, -1.25, 1.25, 20, 48, 1.5, 2.3));
  [-1, 1].forEach(sd => { L.toro(lx, sd * 3.3, z0 + 2.6, 1.15); L.toro(lx, sd * 3.3, z0 - 2.2, 1.15); });
  const path = mesh(new TH.PlaneGeometry(2.8, 34), L.groundMat('#c4bcaa', { kind: 4 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .012, z0 + 9); path.receiveShadow = true; sc.add(path); };
// cuarto japonés con ventana grande al jardín: tokonoma con pergamino, ikebana, andon, shoji corridos y engawa
const dojoLux = (sc, lx) => { const TH = T(), L = LU(), D = G.FZ_DRESS, wallM = Mt(0xf1e6cc, { roughness: .95 }), wood = Mt(0x5a3a1e, { roughness: .7 }), dark = Mt(0x3a2414, { roughness: .6 }), Z0 = -3.2;
  const tat = mesh(new TH.BoxGeometry(12, .06, 6.4), (D && D.tatami && D.tatami(12, 6.4)) || Mt(0xd9cb8e, { roughness: .95 })); tat.position.set(0, .03, -.1); tat.receiveShadow = true; sc.add(tat);
  // pared con ventana: izquierda, derecha, arriba, abajo
  [[-4.85, 2.5, 2.7, 5], [4.85, 2.5, 2.7, 5], [0, 4.3, 7, 1.4], [0, .22, 7, .44]].forEach(([x, y, w, h]) => sc.add(mesh(new TH.BoxGeometry(w, h, .22), wallM, x, y, Z0)));
  [-3.5, 3.5].forEach(x => sc.add(mesh(new TH.BoxGeometry(.2, 5, .3), wood, x, 2.5, Z0 + .02))); [[3.6, .18], [.44, .16]].forEach(([y, h]) => sc.add(mesh(new TH.BoxGeometry(7.2, h, .3), wood, 0, y, Z0 + .02)));
  [-6.1, 6.1].forEach(x => sc.add(mesh(new TH.BoxGeometry(.22, 5, .3), wood, x, 2.5, Z0 + .03))); sc.add(mesh(new TH.BoxGeometry(12.4, .2, .34), wood, 0, 5, Z0 + .03));
  // ranma (celosía tallada) sobre la ventana
  for (let k = 0; k < 23; k++) sc.add(mesh(new TH.BoxGeometry(.05, .8, .06), dark, -3.3 + k * .3, 4.35, Z0 + .13)); sc.add(mesh(new TH.BoxGeometry(6.8, .05, .06), dark, 0, 4.35, Z0 + .13));
  // shoji corridos a los lados
  const shM = (D && D.shoji && D.shoji(1.6, 3.1)) || Mt(0xfbf6e8, { emissive: 0x302818, emissiveIntensity: .2 }); [-4.3, 4.3].forEach(x => { const p = mesh(new TH.BoxGeometry(1.65, 3.12, .06), shM, x, 2.02, Z0 + .2); sc.add(p); sc.add(mesh(new TH.BoxGeometry(1.75, 3.2, .04), wood, x, 2.02, Z0 + .16)); });
  // tokonoma con pergamino (paisaje en tinta) e ikebana
  const scroll = X().canvasTex(256, 640, (g, W, H) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6efdc'; g.fillRect(18, 60, W - 36, H - 120); const y0 = 60;
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(30,30,40,${.18 + k * .14})`; g.beginPath(); g.moveTo(18, y0 + 300 + k * 60); for (let x = 18; x <= W - 18; x += 8) g.lineTo(x, y0 + 300 + k * 60 - Math.abs(Math.sin(x * .03 + k * 2)) * (90 - k * 14) - Math.sin(x * .11 + k) * 8); g.lineTo(W - 18, H - 60); g.lineTo(18, H - 60); g.fill(); }
    g.fillStyle = '#c8202a'; g.beginPath(); g.arc(W * .7, y0 + 110, 26, 0, 7); g.fill(); g.fillStyle = '#b01818'; g.fillRect(W - 54, H - 130, 22, 22); g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); });
  const sm = new TH.Mesh(new TH.PlaneGeometry(.9, 2.25), new TH.MeshStandardMaterial({ map: scroll, roughness: .9 })); sm.position.set(-4.85, 2.55, Z0 + .13); sc.add(sm);
  sc.add(mesh(new TH.BoxGeometry(2.3, .16, .9), Mt(0x3a2414, { roughness: .35 }), -4.85, .52, Z0 + .55)); const vase = mesh(new TH.CylinderGeometry(.13, .18, .42, 14), Mt(0x2a4a6a, { roughness: .25, metalness: .2 }), -4.3, .81, Z0 + .55); sc.add(vase);
  const X2 = G.FZ_FX2; if (X2) { const B = X2.B(); for (let k = 0; k < 5; k++) { const a = -1.2 + k * .6, e = [-4.3 + Math.sin(a) * .55, 1.1 + Math.cos(a) * .7, Z0 + .55 + rnd(-.15, .15)]; B.seg([-4.3, 1, Z0 + .55], e, .02, 0, 0x4a2f24); for (let j = 0; j < 4; j++) B.add('ico1', e[0] + rnd(-.12, .12), e[1] + rnd(-.1, .1), e[2] + rnd(-.1, .1), .13, .11, .13, pick2([0xffb3cc, 0xffffff, 0xff7aa8])); } sc.add(B.mesh({ cast: false })); }
  // andon (lámpara de papel) encendida
  const an = new TH.Group(); an.add(mesh(new TH.BoxGeometry(.42, .7, .42), Mt(0xfff1d0, { emissive: 0xffb050, emissiveIntensity: .8 }), 0, .55, 0)); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => an.add(mesh(new TH.BoxGeometry(.04, .95, .04), dark, a * .22, .48, b * .22))); an.position.set(4.9, 0, Z0 + .8); sc.add(an); L.glows(lx, [new TH.Vector3(4.9, .55, Z0 + .8)], '#ffb050', 1.4);
  const lamp = new TH.PointLight(0xffb060, 6, 9, 2); lamp.position.set(4.6, 1, Z0 + 1.2); sc.add(lamp);
  // engawa y jardín
  sc.add(mesh(new TH.BoxGeometry(14, .3, 1.6), Mt(0x8a6038, { roughness: .6 }), 0, .15, Z0 - 1)); for (let k = 0; k < 8; k++) sc.add(mesh(new TH.BoxGeometry(14, .01, .02), dark, 0, .305, Z0 - .3 - k * .2));
  const [tk, tc] = treesFor(L, lx); L.forest(lx, tk, [[-2.4, Z0 - 6, 1.25], [3, Z0 - 8.5, 1.3], [-5.5, Z0 - 10, 1.2], [6.2, Z0 - 5, 1.1]], { cols: tc }); L.forest(lx, 'pine', [[.8, Z0 - 4.6, .8], [-6.8, Z0 - 4.5, .9]]);
  L.lake(lx, .5, Z0 - 7, 6, 3.2, { deep: '#1f4a4a', y: .02, refl: .35 }); L.toro(lx, -1.8, Z0 - 4.4, 1); L.forest(lx, 'bush', [[2.4, Z0 - 4.2, 1], [-3.6, Z0 - 6.3, 1.1], [4.4, Z0 - 6.5, .9]], { cols: undefined });
  L.bamboo(lx, L.scatter(lx, 18, -.9, .9, 14, 20, .9, 1.2)); L.forest(lx, 'cedar', L.scatter(lx, 26, -1.2, 1.2, 24, 50, 1.4, 2.1)); };
const pick2 = (a) => a[Math.floor(Math.random() * a.length)];
const scene = async (S0, sky, ground, back, pre, lo = {}) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 90); const lux = pre && LU(); if (back !== false && !lux) shrineBack(sc, -7, back || {}); st.look(new (T().Vector3)(0, 1.5, 0), 7, 2.5); st.camP.copy(st.camT); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon);
  let lx = null; if (lux) { lx = lux.world(st, sc, pre, Object.assign({ c: new (T().Vector3)(0, 0, -4) }, lo)); if (lx) { lx.pre = pre; if (back !== false) shrineLux(sc, lx, -7, back || {}); } }
  return { sc, mon, C, F, TH: T(), st, lx }; };
// botones grandes en pantalla; devuelve {box, btns, off}
const buttons = (labels, onTap, cls = '') => { const box = document.createElement('div'); box.className = 'fzp-box ' + cls;
  const btns = labels.map((l, k) => { const b = document.createElement('button'); b.innerHTML = l; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onTap(k, b); }); box.appendChild(b); return b; });
  ov().appendChild(box); return { box, btns, off: () => box.remove() }; };
const div = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; ov().appendChild(d); return d; };
// texto en 3D (cartel)
const label = (txt, w = 2, h = .7, bg = '#fffdf7', fg = '#5a2a12') => { const C = X(), TH = T(); const tex = C.canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(6, 6, W - 12, H - 12, 40) : g.rect(6, 6, W - 12, H - 12); g.fill(); g.lineWidth = 10; g.strokeStyle = '#c8202a'; g.stroke(); g.fillStyle = fg; g.font = `800 ${Math.round(H * .5)}px 'Baloo 2', system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true })); s.scale.set(w, h, 1); return s; };
// resultado final con estrellas
const finish = async (C, mon, score, msg) => { const s = Math.max(0, Math.min(1, score)), n = s >= .7 ? 3 : s >= .35 ? 2 : s > .05 ? 1 : 0; act(mon, n >= 2 ? 'cheer' : 'wave', 2);
  if (n >= 2) C.sfx.fan(); else C.sfx.event(); await C.banner(`<b class="big">${'⭐'.repeat(n) || '💫'}</b><small>${msg}</small>`, 1900, 'gold'); return s; };

// ================= 1) ¡Suzu-Suzu! — el cascabel del santuario sintoísta =================
// La cuerda se balancea sola. Toca cuando la cuerda esté en lo más alto (zona verde) para darle impulso; con 3 impulsos buenos suena la campana.
SOLO.suzu = { n: '¡Suzu-Suzu!', e: '🔔', noDress: true, d: 'En los santuarios sintoístas, antes de rezar se sacude la cuerda del <b>suzu</b>, un cascabel dorado gigante. La cuerda se balancea sola: toca cuando la aguja esté en lo <b>verde</b> para darle impulso. Con 3 impulsos buenos, ¡el suzu suena! Tienes 20 segundos para sonarlo muchas veces.', how: () => '👆 Toca en lo verde',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffd9a8', '#ffeed6', '#fff8ec'], 0xcfc6b4, { hall: false, torii: false }, 'haru', { fujiTh: .3 });
    const PT = G.FZ_PARTS, hl = PT.hall(6, 3); hl.position.set(0, 0, -5.2); sc.add(hl);
    const beam = mesh(new TH.BoxGeometry(3.4, .3, .3), Mt(0x8a2b1f)); beam.position.set(0, 4, -.6); sc.add(beam); [-1.6, 1.6].forEach(x => { const po = mesh(new TH.CylinderGeometry(.13, .15, 4.1, 10), Mt(0xc8202a)); po.position.set(x, 2.05, -.6); sc.add(po); });
    const piv = new TH.Group(); piv.position.set(0, 3.8, -.6); sc.add(piv);
    const bellG = mesh(new TH.SphereGeometry(.42, 24, 18), Mt(0xe8b830, { metalness: .8, roughness: .25 })); bellG.position.y = -.35; piv.add(bellG); const slit = mesh(new TH.BoxGeometry(.5, .05, .1), Mt(0x3a2a10)); slit.position.set(0, -.5, .36); piv.add(slit);
    const rope = new TH.Group(); rope.position.y = -.7; piv.add(rope); const RL = 2.1;
    for (let k = 0; k < 12; k++) { const seg = mesh(new TH.CylinderGeometry(.07, .07, RL / 12 + .01, 8), Mt(k % 2 ? 0xffffff : 0xe0262e)); seg.position.y = -(k + .5) * RL / 12; seg.rotation.y = k * .5; rope.add(seg); }
    const tassel = mesh(new TH.ConeGeometry(.16, .4, 10), Mt(0xe0262e)); tassel.position.y = -RL - .15; tassel.rotation.x = Math.PI; rope.add(tassel);
    const box = mesh(new TH.BoxGeometry(2.2, .9, .9), Mt(0x6b4423)); box.position.set(0, .45, -1.2); sc.add(box); const gr = mesh(new TH.BoxGeometry(2.2, .05, .9), Mt(0x3a2410)); gr.position.set(0, .92, -1.2); sc.add(gr);
    mon.position.set(0, 0, 1.0); mon.rotation.y = Math.PI;
    st.look(new TH.Vector3(0, 2.5, -.5), 7.4, 1.0); st.camP.copy(st.camT);
    const mt = div('fzp-meter', '<em></em><i></i><b></b>'), zone = mt.querySelector('i'), nd = mt.querySelector('b');
    let ph = 0, amp = .12, good = 0, rings = 0, cool = 0, ring = 0; const tg = F.tags(st, [mon], 'sm'); const upd = () => { tg.set(0, `🔔 ${rings} · ${'🟢'.repeat(good)}${'⚪'.repeat(3 - good)}`); tg.place(); }; upd();
    const W = () => .2 - Math.min(.06, rings * .012); // zona verde (se achica un poquito)
    const pos = () => (Math.sin(ph) + 1) / 2; // 0..1 izquierda-derecha
    const inZone = () => { const p = pos(); return p > 1 - W() || p < W(); };
    const tap = () => { if (cool > 0) return; cool = .28; if (inZone()) { good++; amp = Math.min(.5, amp + .12); C.tone(440 + good * 110, 0, .1, 'sine', .07); st.burst(tassel.getWorldPosition(new TH.Vector3()), ['#fff', '#8ee39f'], 8, { spd: 2, size: .3 }); act(mon, 'jump', .6);
        if (good >= 3) { good = 0; rings++; ring = 1; C.sfx.fan(); [0, .05, .1].forEach((d, k) => C.tone([523, 784, 1047][k], d, 1.4, 'sine', .08)); st.burst(bellG.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 26, { spd: 4 }); act(mon, 'cheer', 1.2); } }
      else { good = Math.max(0, good - 1); amp = Math.max(.12, amp - .1); C.tone(180, 0, .12, 'sine', .07); } upd(); };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); cool -= dt; ph += dt * 2.6; piv.rotation.z = Math.sin(ph) * amp; ring = Math.max(0, ring - dt * 1.2); bellG.rotation.z = Math.sin(t * 40) * .15 * ring; bellG.scale.setScalar(1 + ring * .12); amp = Math.max(.12, amp - dt * .03);
      const w = W(); zone.style.left = '0'; zone.style.width = '100%'; zone.style.background = `linear-gradient(90deg,#8ee39f ${w * 100}%,transparent ${w * 100}%,transparent ${(1 - w) * 100}%,#8ee39f ${(1 - w) * 100}%)`; nd.style.left = (pos() * 100) + '%';
      mon.rotation.z = Math.sin(ph) * amp * .25; if (bot(S0) && inZone() && Math.random() < dt * 2.2) tap(); if (bot(S0) && !inZone() && Math.random() < dt * .4) tap(); return t > 20; });
    ck.rm(); off(); mt.remove(); tg.rm(); return finish(C, mon, rings / 5.5, `¡El suzu sonó ${rings} ${rings === 1 ? 'vez' : 'veces'}!`); } };

// ================= 2) Cucharón Travieso (temizu) — purificarse en la fuente =================
// El cucharón se mueve solo. Primero se llena (tocar cuando baja al agua), luego se vierte en orden: mano izquierda, mano derecha, boca.
const TZ = [['🫲', 'Mano izquierda'], ['🫱', 'Mano derecha'], ['👄', 'Boca']];
SOLO.temizu = { n: 'Cucharón Travieso', e: '🥄', noDress: true, d: 'Antes de rezar, en Japón se lavan en la fuente <b>temizu</b>, siempre en orden: <b>1) mano izquierda, 2) mano derecha, 3) boca</b>. El cucharón se mueve solo: toca cuando esté sobre el agua para llenarlo y luego cuando pase sobre lo que sigue. ¡Haz el ritual 3 veces!', how: () => '👆 Toca en el lugar correcto',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#bfe3ff', '#e2f3ff', '#fff8ec'], 0xcfc6b4, { temple: 'katsuoji', torii: false }, 'kiri', { fujiTh: -.32 });
    const roofG = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(4.2, 2.4, 1, 0x2e3a3a) : null; if (roofG) { roofG.position.set(0, 3.2, -.4); sc.add(roofG); } [-1.8, 1.8].forEach(x => [-1.4, .6].forEach(z => { const p = mesh(new TH.CylinderGeometry(.09, .1, 3.2, 8), Mt(0xc8202a)); p.position.set(x, 1.6, z - .4); sc.add(p); }));
    const basin = mesh(new TH.BoxGeometry(3, .8, 1.3), Mt(0x9c978c, { roughness: .95 })); basin.position.set(0, .4, -.4); sc.add(basin);
    const water = mesh(new TH.PlaneGeometry(2.7, 1.05), Mt(0x6fc3ff, { roughness: .05, transparent: true, opacity: .85 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .82, -.4); sc.add(water);
    const spout = mesh(new TH.CylinderGeometry(.07, .07, 1.6, 8), Mt(0x9bbf55)); spout.rotation.z = Math.PI / 2.4; spout.position.set(-1.6, 1.3, -.6); sc.add(spout);
    // estaciones: agua (centro abajo) + izquierda, derecha, boca (arriba, a la altura del pecho)
    const ST = [{ x: 0, y: .95, e: '💧' }, { x: -1.6, y: 1.7, e: TZ[0][0] }, { x: 1.6, y: 1.7, e: TZ[1][0] }, { x: 0, y: 2.25, e: TZ[2][0] }];
    const sp = ST.map((s, k) => { const o = C.emojiSprite(s.e, k ? .75 : .55); o.position.set(s.x, s.y + (k ? .55 : .3), .3); sc.add(o); return o; });
    const ladle = new TH.Group(); const cup = mesh(new TH.CylinderGeometry(.2, .17, .22, 14, 1, true), Mt(0xd9b77a, { side: 2 })); const bot0 = mesh(new TH.CircleGeometry(.17, 14), Mt(0xd9b77a)); bot0.rotation.x = -Math.PI / 2; bot0.position.y = -.1; cup.add(bot0);
    const handle = mesh(new TH.CylinderGeometry(.03, .03, 1.3, 6), Mt(0xc9a26b)); handle.rotation.z = Math.PI / 2; handle.position.x = .75; ladle.add(cup, handle); const wfill = mesh(new TH.CircleGeometry(.18, 14), Mt(0x6fc3ff)); wfill.rotation.x = -Math.PI / 2; wfill.position.y = .07; wfill.visible = false; cup.add(wfill); sc.add(ladle);
    mon.position.set(-2.4, 0, 1.0); mon.rotation.y = Math.PI * .85; { const a = (st.cam && st.cam.aspect) || 1.4, k = Math.max(1, Math.min(2, .8 / a)); st.look(new TH.Vector3(a < 1 ? -.8 : 0, 1.3, -.2), 6.4 * k, 2.6 * k); } // en celular vertical se aleja y se centra para que el personaje (a la izquierda) se vea completo st.camP.copy(st.camT);
    const steps = div('fzp-steps', ['💧 Llenar', ...TZ.map(t => t[0] + ' ' + t[1])].map(s => `<i>${s}</i>`).join('')), sI = [...steps.querySelectorAll('i')];
    let want = 0, path = 0, ok = 0, miss = 0, laps = 0, busy = false, done = false; const tg = F.tags(st, [mon], 'sm'); st.upd.push(() => tg.place()); // la etiqueta sigue al personaje aunque la cámara se ajuste
    const show = () => { sI.forEach((e, k) => { e.className = k === want ? 'on' : k < want ? 'done' : ''; }); sp.forEach((o, k) => o.scale.setScalar((k ? .75 : .55) * (k === want ? 1.35 : 1))); tg.set(0, `✨ ${ok} · 🔁 ${laps}/3`); tg.place(); }; show();
    // camino del cucharón: recorre las 4 estaciones en un ciclo suave
    const SEQ = [0, 1, 0, 2, 0, 3], ORD = [0, 1, 0, 3, 0, 2]; /* el cucharón pasa por la boca ANTES que la mano derecha: hay que esperar */ const at = (u) => { const n = ORD.length, f = ((u % n) + n) % n, a = ST[ORD[Math.floor(f)]], b = ST[ORD[(Math.floor(f) + 1) % n]], k = f - Math.floor(f), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return [a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + Math.sin(k * Math.PI) * .25, Math.abs(k - .5) > .32 ? ORD[k < .5 ? Math.floor(f) : (Math.floor(f) + 1) % n] : -1]; };
    const near = () => at(path)[2];
    const tap = async () => { if (busy || done) return; const s = near(); busy = true;
      if (s === want) { ok++; C.sfx.hit(); if (want === 0) { wfill.visible = true; C.tone(300, 0, .3, 'sine', .06, 600); } else { wfill.visible = false; const p = sp[want].position.clone(); st.burst(p, ['#9fd8ff', '#fff'], 14, { spd: 2.5, size: .3 }); C.tone(700, 0, .4, 'sine', .05, 300); await st.tween(250, k => { ladle.rotation.z = -k * 1.2; }); await st.tween(200, k => { ladle.rotation.z = -1.2 + k * 1.2; }); act(mon, 'wave', .8); }
        const seqPos = ok % 6; want = SEQ[seqPos]; if (seqPos === 0) { laps++; C.sfx.coin(3); act(mon, 'cheer', 1.2); await C.banner(`✨ ¡Ritual ${laps} completo!`, 800); } }
      else { miss++; C.tone(170, 0, .15, 'sine', .08); st.burst(ladle.position.clone(), ['#9fd8ff'], 8, { spd: 1.5, size: .25 }); tg.set(0, '💦 ¡Ese no!'); tg.place(); await sleep(350); }
      show(); busy = false; if (laps >= 3) done = true; };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(45); await C.countdown(); let spd = .75;
    await F.runLoop(st, (t, dt) => { ck.set(t); if (!busy) path += dt * spd * (1 + laps * .15); const [x, y] = at(path); ladle.position.set(x + .1, y + .2, .3); water.material.opacity = .8 + Math.sin(t * 3) * .05; sp.forEach((o, k) => o.position.y = ST[k].y + (k ? .55 : .3) + Math.sin(t * 3 + k) * .05);
      if (bot(S0) && !busy && near() === want && Math.random() < dt * 4) tap(); if (bot(S0) && !busy && near() >= 0 && near() !== want && Math.random() < dt * .3) tap(); return done || t > 45; });
    ck.rm(); off(); steps.remove(); tg.rm(); const sc0 = Math.max(0, (ok - miss * .5) / 18); return finish(C, mon, sc0, laps >= 3 ? '¡Quedaste purificado, listo para rezar!' : `Hiciste ${laps} ritual${laps === 1 ? '' : 'es'} completo${laps === 1 ? '' : 's'}`); } };

// ================= 3) ¡Lluvia de Mochis! — mochimaki =================
// Costumbre real: en fiestas de templos e inauguraciones, desde una torre lanzan mochis a la gente. Caen donde marca el círculo: muévete para atraparlos.
SOLO.mochimaki = { n: '¡Lluvia de Mochis!', e: '🍡', noDress: true, d: 'En las fiestas de los templos japoneses lanzan <b>mochis</b> desde una torre de madera (se llama <b>mochimaki</b>). Caen donde aparece el círculo: muévete con ◀ ▶ para atraparlos. Las monedas doradas valen doble. ¡Esquiva las castañas con espinas! 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffcf9a', '#ffe7c8', '#fff6ea'], 0xcfc6b4, { hall: false, torii: false }, 'natsu', { fujiTh: .34 });
    const pot = new TH.Group(); pot.position.set(0, 0, -2.4); sc.add(pot); /* torre (yagura) */
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = mesh(new TH.CylinderGeometry(.1, .12, 2.4, 8), Mt(0x8a5a2b)); c.position.set(sx * .9, 1.2, sz * .7); pot.add(c); }));
    const plat = mesh(new TH.BoxGeometry(2.3, .16, 1.9), Mt(0x9c6b3a)); plat.position.y = 2.4; pot.add(plat);
    for (let k = 0; k < 10; k++) { const st2 = mesh(new TH.BoxGeometry(.23, .55, .04), Mt(k % 2 ? 0xffffff : 0xe0262e)); st2.position.set(-1.035 + k * .23, 2.1, .97); pot.add(st2); }
    const rail = mesh(new TH.BoxGeometry(2.3, .08, .08), Mt(0x6b4423)); rail.position.set(0, 2.95, .9); pot.add(rail); const roofT = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(2.6, 2.2, .9, 0xc8202a) : null; if (roofT) { roofT.position.y = 3.9; pot.add(roofT); [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const c = mesh(new TH.CylinderGeometry(.06, .06, 1.4, 6), Mt(0x6b4423)); c.position.set(sx * .9, 3.15, sz * .7); pot.add(c); })); }
    const basket = mesh(new TH.CylinderGeometry(.35, .25, .35, 14), Mt(0xd9b77a)); basket.position.set(.5, 2.65, 0); pot.add(basket); for (let k = 0; k < 5; k++) { const m0 = mesh(new TH.SphereGeometry(.13, 10, 8), Mt(0xfaf6ee)); m0.scale.y = .6; m0.position.set(.5 + rnd(-.15, .15), 2.85, rnd(-.15, .15)); pot.add(m0); }
    [-1.4, 1.4].forEach(x => { const l = X().emojiSprite('🏮', .7); l.position.set(x, 3.3, .2); pot.add(l); });
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, pts = 0, stun = 0; mon.position.set(0, 0, 1.2); mon.rotation.y = Math.PI;
    st.look(new TH.Vector3(0, 1.5, -.5), 7.5, 2.6); st.camP.copy(st.camT);
    const puffs = [], amb = [];
    const mkPuff = (kind) => { const g = new TH.Group(); if (kind === 'gold') { const c = mesh(new TH.CylinderGeometry(.3, .3, .07, 20), Mt(0xffc21a, { metalness: .8, roughness: .25, emissive: 0x664400 })); c.rotation.x = Math.PI / 2; g.add(c); const h = mesh(new TH.BoxGeometry(.12, .12, .09), Mt(0x8a5a00)); g.add(h); }
      else if (kind === 'spark') { const b = mesh(new TH.IcosahedronGeometry(.26, 0), Mt(0x7a4a1a, { flatShading: true })); g.add(b); for (let k = 0; k < 10; k++) { const sp2 = mesh(new TH.ConeGeometry(.04, .22, 4), Mt(0x5a3a10)); const v = new TH.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); sp2.position.copy(v.clone().multiplyScalar(.28)); sp2.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), v); g.add(sp2); } }
      else { const pink = Math.random() < .4, b = mesh(new TH.SphereGeometry(.3, 16, 12), Mt(pink ? 0xffc0d0 : 0xfaf6ee, { roughness: .9 })); b.scale.y = .62; g.add(b); } return g; };
    const shadow = () => { const r = new TH.Mesh(new TH.RingGeometry(.32, .45, 28), new TH.MeshBasicMaterial({ color: 0x3d8bff, transparent: true, opacity: .8 })); r.rotation.x = -Math.PI / 2; r.position.y = .03; sc.add(r); return r; };
    const spawn = (t) => { const kind = Math.random() < .18 ? 'gold' : t > 4 && Math.random() < .22 ? 'spark' : 'smoke', tl = ri(5), o = mkPuff(kind); o.position.set(.5, 2.9, -2.4); sc.add(o); const sh = shadow(); sh.position.set(LX[tl], .03, 1.2); if (kind === 'spark') sh.material.color.setHex(0xff4d4d); else if (kind === 'gold') sh.material.color.setHex(0xffc21a);
      puffs.push({ o, sh, kind, tl, t: 0, dur: rnd(1.9, 2.3) - Math.min(.5, t * .015) }); };
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🍡 0'); tg.place();
    const move = (s) => { if (stun > 0) return; lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(600 + s * 120, 0, .04, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); const ck = F.clock(25); await C.countdown(); let nx = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); stun -= dt; nx -= dt; if (nx <= 0) { spawn(t); nx = rnd(.85, 1.25) - Math.min(.35, t * .012); }
      x += (LX[lane] - x) * Math.min(1, dt * 12); mon.position.x = x; mon.rotation.z = stun > 0 ? Math.sin(t * 30) * .15 : (LX[lane] - x) * -.12;
      for (const p of puffs) { if (p.done) continue; p.t += dt; const k = Math.min(1, p.t / p.dur); p.o.position.set(.5 + (LX[p.tl] - .5) * k, 2.9 + Math.sin(k * Math.PI) * 2.2 - k * 1.6, -2.4 + 3.6 * k); p.o.rotation.y += dt * 3; p.o.rotation.x += dt * 2; p.sh.scale.setScalar(1.4 - k * .6); p.sh.material.opacity = .4 + k * .5;
        if (k >= 1) { p.done = true; sc.remove(p.sh); const hit = Math.abs(x - LX[p.tl]) < .6;
          if (hit && p.kind === 'spark') { stun = .9; pts = Math.max(0, pts - 1); C.tone(140, 0, .25, 'sine', .1); act(mon, 'fall', 1); st.burst(p.o.position.clone(), ['#a0703a', '#fff'], 14, { spd: 3 }); }
          else if (hit) { const g = p.kind === 'gold' ? 2 : 1; pts += g; C.sfx.coin(g); st.burst(p.o.position.clone(), p.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#fff', '#ffc0d0'], 16, { spd: 2.5 }); if (p.kind === 'gold') act(mon, 'cheer', .8); }
          sc.remove(p.o); tg.set(0, '🍡 ' + pts); tg.place(); } }
      for (let k = puffs.length - 1; k >= 0; k--) if (puffs[k].done) puffs.splice(k, 1);
      tg.place(); if (bot(S0) && Math.random() < dt * 1.4) { const nxt = puffs.filter(p => !p.done && p.kind !== 'spark').sort((a, b) => (b.t / b.dur) - (a.t / a.dur))[0]; const bad = puffs.find(p => !p.done && p.kind === 'spark' && p.tl === lane && p.t / p.dur > .5); const want = bad ? (lane + (lane < 2 ? 1 : -1)) : nxt ? (Math.random() < .55 ? nxt.tl : lane + ri(3) - 1) : lane; if (want !== lane) move(want > lane ? 1 : 0); }
      return t > 25; });
    ck.rm(); off(); puffs.forEach(p => { sc.remove(p.o); sc.remove(p.sh); }); tg.rm(); return finish(C, mon, pts / 17, `¡Atrapaste ${pts} mochis de la suerte!`); } };

// ================= 4) Omikuji Relámpago — el número de la suerte =================
// Se agita la caja y sale un palito con un número en kanji. Busca el cajón con ese número antes de que se acabe el tiempo. ¡Y aprendes los números en japonés!
const KN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], KR = ['ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'];
const FORT = [['大吉', 'Daikichi: ¡gran suerte!'], ['中吉', 'Chūkichi: buena suerte'], ['小吉', 'Shōkichi: un poquito de suerte'], ['末吉', 'Suekichi: la suerte llegará después']];
SOLO.omikuji = { n: 'Omikuji Relámpago', e: '🎋', noDress: true, d: 'En los templos se agita una caja hasta que sale un palito con un número. Ese número dice qué <b>cajón</b> abrir para leer tu fortuna. Mira el número en <b>kanji</b> y toca el cajón correcto antes de que se acabe la mecha. Son 8 palitos; abajo aparece una pista.', how: () => '👆 Toca el cajón correcto',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffe0e6', '#fff0f2', '#fffaf4'], 0xcfc6b4, { temple: 'sensoji' }, 'yuki', { floorCol: '#eef1f6', groundCol: '#f2f4f8', fujiTh: -.3 });
    const cab = new TH.Group(); cab.position.set(0, 0, -1.6); sc.add(cab); const body = mesh(new TH.BoxGeometry(3.2, 3, .8), Mt(0x8a5a2b)); body.position.y = 1.5; cab.add(body);
    const drawers = []; for (let k = 0; k < 9; k++) { const r = Math.floor(k / 3), c = k % 3; const d = mesh(new TH.BoxGeometry(.9, .8, .2), Mt(0xc98a4a)); d.position.set((c - 1) * 1, 2.5 - r * .95, .45); cab.add(d); const lb = label(KN[k], .5, .5, '#fff8ec', '#c8202a'); lb.position.set((c - 1) * 1, 2.5 - r * .95, .58); cab.add(lb); drawers.push(d); }
    const boxG = new TH.Group(); boxG.position.set(2.5, 0, -.6); boxG.scale.setScalar(.75); sc.add(boxG); const hex = mesh(new TH.CylinderGeometry(.32, .32, 1.1, 6), Mt(0xc8202a)); hex.position.y = 1.3; boxG.add(hex); const stick = mesh(new TH.BoxGeometry(.06, .7, .06), Mt(0xf2e3b0)); stick.position.y = 1.3; boxG.add(stick);
    mon.position.set(-2.4, 0, -.2); mon.rotation.y = Math.PI * .8; st.look(new TH.Vector3(0, 1.2, -.6), 7.6, 1.6); st.camP.copy(st.camT);
    const big = div('fzp-big', ''); big.style.display = 'none'; let cur = -1, open = false, got = 0, wrong = 0, picked = null, rounds = 8, tLeft = 0;
    const order = []; for (let k = 0; k < 9; k++) order.push(k);
    const nums = buttons(KN.map((k, i) => `${k}<small>${i + 1}</small>`), (k, b) => { if (!open) return; picked = k; }, 'grid');
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, `🎋 0/${rounds}`); tg.place(); await C.countdown();
    for (let r = 0; r < rounds; r++) { // agitar la caja
      nums.btns.forEach(b => b.className = ''); for (let k = 0; k < 6; k++) { await st.tween(70, e => boxG.rotation.z = (k % 2 ? -1 : 1) * .4 * e); C.tone(300 + ri(200), 0, .04, 'square', .02); } boxG.rotation.z = 0;
      cur = ri(9); await st.tween(250, e => stick.position.y = 1.3 + e * .75); C.sfx.hit();
      const hint = r < 3; // primeras 3 rondas muestran el número normal
      big.style.display = ''; big.innerHTML = `<b>${KN[cur]}</b>${KR[cur]}${hint ? `<small>(es el ${cur + 1})</small>` : ''}<div class="fzp-fuse"><i></i></div>`; const fuse = big.querySelector('.fzp-fuse i'); if (K.speak) try { K.speak(KR[cur], 'ja'); } catch (e) { }
      // los números pequeños de los botones se ocultan después de las primeras rondas
      nums.btns.forEach((b, i) => b.querySelector('small').style.visibility = r < 5 ? 'visible' : 'hidden');
      picked = null; open = true; const lim = r < 3 ? 6 : 5;
      if (bot(S0)) setTimeout(() => { if (open) picked = Math.random() < .62 ? cur : ri(9); }, rnd(1500, 5600));
      await F.runLoop(st, (t) => { tLeft = lim - t; fuse.style.width = Math.max(0, tLeft / lim * 100) + '%'; big.style.borderColor = tLeft < 1.5 ? '#ff3b3b' : '#c8202a'; return picked != null || t > lim; }); open = false;
      if (picked === cur) { got++; nums.btns[cur].className = 'ok'; C.sfx.coin(2); act(mon, 'jump', .7); const d = drawers[cur], z0 = d.position.z; st.burst(d.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 12, { spd: 2.5 }); await st.tween(200, e => d.position.z = z0 + e * .4); await st.tween(200, e => d.position.z = z0 + .4 - e * .4); }
      else { wrong++; if (picked != null) nums.btns[picked].className = 'bad'; nums.btns[cur].className = 'ok'; C.sfx.lose(); await sleep(600); }
      tg.set(0, `🎋 ${got}/${rounds}`); tg.place(); stick.position.y = 1.3; big.style.display = 'none'; await sleep(300); }
    nums.off(); big.remove(); tg.rm(); const s = got / rounds, f = FORT[s >= .85 ? 0 : s >= .6 ? 1 : s >= .35 ? 2 : 3];
    const paper = div('fzp-big', `<b>${f[0]}</b>${f[1]}`); await sleep(1600); paper.remove();
    return finish(C, mon, (got - .25 * Math.max(0, wrong - 2)) / 7, `¡Encontraste ${got} de ${rounds} cajones!`); } };

// ================= 5) Farolito Río Abajo — tōrō nagashi =================
// Guía tu farolito de papel por el río: pasa por los toriis flotantes y esquiva las rocas.
SOLO.toro = { n: 'Farolito Río Abajo', e: '🏮', noDress: true, d: 'En el festival de verano, la gente suelta <b>farolitos de papel</b> en el río. Guía el tuyo con ◀ ▶: pasa por debajo de los <b>toriis</b> flotantes y esquiva las rocas. ¡Cada torii vale un punto!', how: () => '◀ ▶ para guiar',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#2a2a5a', '#5a4a8a', '#ffb38a'], 0x3f6b3a, false, 'matsuri', { c: new (T().Vector3)(0, 0, -60), follow: true, fogN: 30, fogF: 160, area: [14, 7, 30] }); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null;
    sc.fog && (sc.fog.near = 25, sc.fog.far = 70); const river = mesh(new TH.PlaneGeometry(8, 300), Mt(0x3a7ad0, { roughness: .15, metalness: .1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, .02, -140); sc.add(river);
    if (lx) { const L = LU(), sak = [], pin = [], lan = []; river.material = L.waterMat(lx, { deep: '#0a1430' }); river.position.y = .03;
      for (let z = 4; z > -290; z -= 4.2) [-1, 1].forEach(s2 => { (Math.random() < .45 ? pin : sak).push([s2 * rnd(5.2, 7.5), z + rnd(-1.5, 1.5), rnd(.9, 1.25)]); if (Math.random() < .4) lan.push(new TH.Vector3(s2 * 4.5, 0, z)); });
      L.forest(lx, 'sakura', sak); L.forest(lx, 'pine', pin); lan.forEach(v => L.toro(lx, v.x, v.z, .9)); L.glows(lx, lan.map(v => v.clone().setY(.95)), '#ffc070', 1);
      for (let z = -6; z > -290; z -= 34) L.string(lx, new TH.Vector3(-5.6, 3.4, z), new TH.Vector3(5.6, 3.4, z - 3), 9, { sag: .7 });
      const fl = []; for (let k = 0; k < 40; k++) fl.push([rnd(-3.6, 3.6), -rnd(8, 285)]); L.floaters(lx, fl); L.hanabi(lx, { n: 3, R: 95, y0: 16, y1: 32, r: 13 }); L.village(lx, 14, -1.3, 1.3, 30, 60); }
    else for (let z = 4; z > -290; z -= 5) [-1, 1].forEach(s => { const b = Math.random() < .5 ? G.FZ_PARTS.pine(rnd(.9, 1.3)) : G.FZ_PARTS.tree(true, rnd(1, 1.3)); b.position.set(s * rnd(5, 7), 0, z + rnd(-2, 2)); sc.add(b); });
    const land = mesh(new TH.PlaneGeometry(40, 320), Mt(0x3f6b3a, { roughness: 1 })); land.rotation.x = -Math.PI / 2; land.position.set(0, 0, -140); sc.add(land);
    if (PA) PA.banks(PB, sc);
    let lamp, lt, lampTick = null; if (PA) { const L0 = PA.lantern(PB); lamp = L0.g; lt = L0.lt; lampTick = L0.tick; sc.add(lamp); } else { lamp = new TH.Group(); const base = mesh(new TH.BoxGeometry(.7, .12, .7), Mt(0x8a5a2b)); base.position.y = .06; lamp.add(base); const pap = mesh(new TH.BoxGeometry(.55, .6, .55), Mt(0xfff1c9, { emissive: 0xffb347, emissiveIntensity: .9, transparent: true, opacity: .95 })); pap.position.y = .45; lamp.add(pap);
    lt = new TH.PointLight(0xffb347, 2.2, 6); lt.position.y = .6; lamp.add(lt); const top = mesh(new TH.BoxGeometry(.6, .06, .6), Mt(0x8a5a2b)); top.position.y = .78; lamp.add(top); sc.add(lamp); }
    mon.scale.multiplyScalar(.45); mon.position.set(0, .82, 0); mon.rotation.y = Math.PI; lamp.add(mon); // pasajero pequeñito encima
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, z = 0, pts = 0, bump = 0; const objs = [];
    for (let k = 0; k < 14; k++) { const zz = -14 - k * 17; const tl = ri(5); const g = PA ? PA.torii(PB, .55) : G.FZ_PARTS.torii(.55); g.position.set(LX[tl], 0, zz); sc.add(g); objs.push({ o: g, tl, z: zz, kind: 'torii' });
      const rocks = [0, 1, 2, 3, 4].filter(l => l !== tl).sort(() => Math.random() - .5).slice(0, k < 2 ? 1 : k < 7 ? 2 : 3); rocks.forEach(l => { let r; if (PA) { r = PA.rock(PB); r.position.set(LX[l], 0, zz - 8.5); } else { r = mesh(new TH.SphereGeometry(.5, 7, 5), Mt(0x6b6b70, { flatShading: true })); r.position.set(LX[l], .2, zz - 8.5); r.scale.y = .7; } sc.add(r); objs.push({ o: r, tl: l, z: zz - 8.5, kind: 'rock' }); }); }
    const tg = F.tags(st, [lamp], 'sm'); const TI = PA ? PA.ICO.torii : '⛩️', SP = PA ? PA.ICO.splash : '💦'; tg.set(0, TI + ' 0'); tg.place();
    const move = (s) => { lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(500 + s * 120, 0, .05, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); await C.countdown(); const END = -14 - 13 * 17 - 6;
    await F.runLoop(st, (t, dt) => { const v = 9.5 + Math.min(5, t * .28); z -= dt * v * (bump > 0 ? .5 : 1); bump -= dt; x += (LX[lane] - x) * Math.min(1, dt * 7);
      lamp.position.set(x, Math.sin(t * 2.4) * .05, z); lamp.rotation.z = (LX[lane] - x) * -.12 + Math.sin(t * 1.7) * .04; lamp.rotation.x = bump > 0 ? Math.sin(t * 25) * .12 : 0; lt.intensity = 2 + Math.sin(t * 9) * .3; lampTick && lampTick(t); objs.forEach(o => { if (o.o.userData.foam && Math.abs(o.z - z) < 30) { const f = o.o.userData.foam, e = (t * .8 + o.z * .1) % 1; f.scale.setScalar(.9 + e * .5); f.material.opacity = .55; } }); for (const o of objs) if (o.kind === 'torii' && Math.abs(o.z - z) < 40) { o.o.rotation.z = Math.sin(t * 1.3 + o.z) * .03; o.o.position.y = Math.sin(t * 1.8 + o.z) * .04; } if ((lamp.userData.wv = (lamp.userData.wv || 0) - dt) <= 0) { lamp.userData.wv = 2.3; act(mon, Math.random() < .7 ? 'wave' : 'cheer', 2.6); }
      st.look(new TH.Vector3(x * .5, .4, z - 3.2), 8.5, 4.6); st.camP.lerp(st.camT, .2);
      for (const o of objs) { if (o.done || Math.abs(o.z - z) > .5) continue; o.done = true; const hit = Math.abs(LX[o.tl] - x) < .65;
        if (o.kind === 'torii' && hit) { pts++; C.sfx.coin(1); st.burst(new TH.Vector3(LX[o.tl], 1.4, o.z), ['#ffd45a', '#ff8a5a', '#fff'], 16, { spd: 3 }); tg.set(0, TI + ' ' + pts); }
        else if (o.kind === 'rock' && hit) { bump = .9; C.tone(150, 0, .2, 'sine', .1, 90); st.burst(new TH.Vector3(LX[o.tl], .5, o.z), ['#9fd8ff', '#fff'], 14, { spd: 3 }); tg.set(0, SP + ' ' + TI + ' ' + pts); } }
      if (bot(S0) && Math.random() < dt * 4) { const nx = objs.filter(o => !o.done && o.z < z && o.z > z - 9).sort((a, b) => b.z - a.z); const r0 = nx.find(o => o.kind === 'rock' && o.tl === lane), tr = nx.find(o => o.kind === 'torii'); const want = r0 ? (lane < 4 ? lane + 1 : lane - 1) : tr && Math.random() < .5 ? tr.tl : lane; if (want !== lane) move(want > lane ? 1 : 0); }
      tg.place(); return z < END; });
    off(); tg.rm(); return finish(C, mon, pts / 12, `¡Tu farolito pasó ${pts} toriis!`); } };


// ======================= TANDA 2 de premios: mecánicas nuevas (memoria de secuencia, tocar objetos, trazar, equilibrio) =======================
const flatTri = (pts, col) => { const TH = T(), g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return mesh(g, Mt(col, { side: 2, flatShading: true })); };
const crane = (col = 0xff6b8a, s = 1) => { const TH = T(), g = new TH.Group();
  const body = mesh(new TH.ConeGeometry(.16 * s, .5 * s, 4), Mt(col, { flatShading: true })); body.rotation.z = Math.PI / 2; body.scale.y = 1; g.add(body);
  const wl = flatTri([0, 0, 0, .25 * s, .05 * s, -.55 * s, -.2 * s, 0, 0], col), wr = flatTri([0, 0, 0, .25 * s, .05 * s, .55 * s, -.2 * s, 0, 0], col); wl.rotation.x = .35; wr.rotation.x = -.35; g.add(wl, wr);
  const neck = mesh(new TH.ConeGeometry(.04 * s, .5 * s, 4), Mt(col, { flatShading: true })); neck.position.set(-.3 * s, .2 * s, 0); neck.rotation.z = .6; g.add(neck);
  const head = mesh(new TH.ConeGeometry(.04 * s, .14 * s, 4), Mt(col, { flatShading: true })); head.position.set(-.47 * s, .42 * s, 0); head.rotation.z = 2.3; g.add(head);
  const tail = mesh(new TH.ConeGeometry(.04 * s, .45 * s, 4), Mt(col, { flatShading: true })); tail.position.set(.32 * s, .17 * s, 0); tail.rotation.z = -.7; g.add(tail);
  g.userData.wings = [wl, wr]; return g; };
const dojo = (sc, lx) => { if (lx) return dojoLux(sc, lx); const TH = T(); const tat = mesh(new TH.BoxGeometry(7, .06, 4.5), Mt(0xd9cb8e, { roughness: .95 })); tat.position.set(0, .03, 0); sc.add(tat); for (let k = -1; k <= 1; k++) { const ln = mesh(new TH.BoxGeometry(.05, .07, 4.5), Mt(0x3a5a2a)); ln.position.set(k * 2.33, .04, 0); sc.add(ln); }
  const wall = mesh(new TH.BoxGeometry(12, 5, .2), Mt(0xf4ead2)); wall.position.set(0, 2.5, -3.2); sc.add(wall); for (let k = -3; k <= 3; k++) { const b = mesh(new TH.BoxGeometry(.12, 5, .25), Mt(0x6b4423)); b.position.set(k * 1.7, 2.5, -3.1); sc.add(b); } const bm = mesh(new TH.BoxGeometry(12, .15, .3), Mt(0x6b4423)); bm.position.set(0, 3.4, -3.05); sc.add(bm); };
const table = (sc, w = 2.4, d = 1.3, x = 0, z = 0) => { const TH = T(), g = new TH.Group(); const top = mesh(new TH.BoxGeometry(w, .12, d), Mt(0x5a2e1a, { roughness: .4 })); top.position.y = .62; g.add(top); [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const l = mesh(new TH.BoxGeometry(.1, .6, .1), Mt(0x3a1e10)); l.position.set(sx * (w / 2 - .12), .3, sz * (d / 2 - .1)); g.add(l); })); g.position.set(x, 0, z); sc.add(g); return g; };

// ================= 6) Grulla Express — origami de memoria =================
const DIRS = [['◀', 0], ['▲', 1], ['▶', 2], ['▼', 3]], DNOTE = [523, 659, 784, 1047];
SOLO.grulla = { n: 'Grulla Express', e: '🕊️', noDress: true, d: 'En Japón dicen que quien dobla <b>mil grullas de papel</b> recibe un deseo. Mira las flechas que te enseña la hoja y luego <b>repítelas en el mismo orden</b> con los botones. Cada vez son más largas. ¡Cada serie completa es una grulla!', how: () => '👆 Repite las flechas',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffe6f0', '#fff2f6', '#fffaf6'], 0xd9cb8e, false, 'aki', { fujiTh: .25, parts: false }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.lacTable(PB, sc, 2.4, 1.3, 0, .2); else table(sc, 2.4, 1.3, 0, .2);
    const PCOL = [0xff6b8a, 0x5ed3ff, 0xffd45a, 0x7ee08a, 0xc39bff]; const paper = new TH.Group(); paper.position.set(0, .7, .2); sc.add(paper);
    const PF = PA ? PA.paperFold(PB) : null, CT = PA ? [0, 1, 2, 3, 4].map(k => PA.chiyoTex(k)) : null; if (PF) { PF.g.scale.setScalar(.95); paper.add(PF.g); paper.position.y = .69; PF.setTex(CT[0]); }
    const sheet = mesh(new TH.PlaneGeometry(1, 1), Mt(PCOL[0], { side: 2, roughness: .8 })); sheet.rotation.x = -Math.PI / 2; if (PF) sheet.visible = false; paper.add(sheet);
    if (PA) { const stk = new TH.Group(); for (let k = 0; k < 5; k++) { const sh = mesh(new TH.BoxGeometry(.5, .012, .5), new TH.MeshStandardMaterial({ map: CT[(k + 2) % 5], roughness: .8 })); sh.position.set(0, k * .014, 0); sh.rotation.y = rnd(-.15, .15); stk.add(sh); } stk.position.set(.92, .69, -.3); sc.add(stk); }
    mon.position.set(-1.9, 0, .6); mon.rotation.y = Math.PI * .75; const shelf = new TH.Vector3(0, 1.9, -2.9);
    const rope = mesh(new TH.CylinderGeometry(.015, .015, 3.2, 6), Mt(0xc8202a)); rope.rotation.z = Math.PI / 2; rope.scale.y = 1.45; rope.position.set(0, 2.2, -2.9); sc.add(rope);
    st.look(new TH.Vector3(0, 1.1, 0), 5.6, 2.6); st.camP.copy(st.camT);
    const big = div('fzp-big', ''); big.style.display = 'none'; let inp = null, open = false;
    const pad = buttons(DIRS.map((d, k) => PA ? PA.ICO.arrow(k) : d[0]), (k) => { if (open) inp = k; }, PA ? 'fzpa-lac' : ''); pad.box.style.gap = '14px'; if (PA) big.className = 'fzpa-show';
    const LENS = [3, 4, 4, 5, 6], TOT = LENS.reduce((a, b) => a + b, 0); let good = 0, cranes = 0; const tg = F.tags(st, [mon], 'sm'); const upd = () => { tg.set(0, `${PA ? PA.ICO.crane : '🕊️'} ${cranes}/5`); tg.place(); }; upd();
    const fold = (k, n) => { if (PF) return PF.set((k + 1) / n); const f = (k + 1) / n; sheet.scale.set(1 - f * .55, 1 - f * .3, 1); paper.rotation.y = f * Math.PI / 2; paper.position.y = .7 + f * .08; sheet.rotation.z = Math.sin(k * 1.7) * .25; };
    await C.countdown();
    for (let r = 0; r < LENS.length; r++) { const n = LENS[r], seq = Array.from({ length: n }, () => ri(4)); sheet.material.color.setHex(PCOL[r]); sheet.scale.set(1, 1, 1); paper.rotation.y = 0; sheet.rotation.z = 0; paper.scale.setScalar(1); if (PF) { PF.reset(); PF.setTex(CT[r]); }
      await C.banner(`Grulla ${r + 1}: <b>${n} flechas</b><small>Mira bien…</small>`, 1000); const ms = r < 2 ? 700 : 600;
      for (const d of seq) { big.style.display = ''; big.className = PA ? 'fzpa-show' : 'fzp-big'; big.innerHTML = PA ? PA.ICO.arrow(d) : `<b>${DIRS[d][0]}</b>`; pad.btns[d].classList.add('ok'); C.tone(DNOTE[d], 0, .3, 'sine', .08); await sleep(ms); pad.btns[d].classList.remove('ok'); big.style.display = 'none'; await sleep(150); }
      big.style.display = ''; if (PA) { big.className = 'fzpa-show turn'; big.innerHTML = '¡Tu turno!'; } else big.innerHTML = `<b>✋</b>¡Tu turno!`; let ok = true;
      for (let k = 0; k < n; k++) { inp = null; open = true; if (bot(S0)) setTimeout(() => { if (open) inp = Math.random() < .9 - r * .05 ? seq[k] : ri(4); }, rnd(450, 900));
        await F.runLoop(st, (t, dt) => { PF && PF.tick(dt); return inp != null || t > 8; }); open = false; if (inp === seq[k]) { good++; C.tone(DNOTE[inp], 0, .25, 'sine', .08); fold(k, n); } else { ok = false; break; } }
      big.style.display = 'none';
      if (ok) { cranes++; C.sfx.coin(3); act(mon, 'cheer', 1.4); if (PF) { await F.runLoop(st, (t, dt) => { PF.tick(dt); return t > .35; }); await st.tween(380, e => { paper.scale.setScalar(1 - e * .85); paper.rotation.y = e * 4; paper.position.y = .69 + e * .25; }); } const cr = PA ? PA.crane(PB, CT[r], 1.25) : crane(PCOL[r], 1.15); cr.position.copy(paper.position).setY(.85); sc.add(cr); paper.visible = false; st.burst(cr.position.clone(), ['#fff', '#ffd45a'], 22, { spd: 3 });
        const p0 = cr.position.clone(), p1 = shelf.clone().add(new TH.Vector3((r - 2) * .9, 0, 0)); await st.tween(1100, e => { cr.position.lerpVectors(p0, p1, e); cr.position.y += Math.sin(e * Math.PI) * .9; cr.userData.wings.forEach((w, j) => w.rotation.x = (j ? -1 : 1) * (.35 + Math.sin(e * 30) * .5)); cr.rotation.y = e * Math.PI * 2; }); paper.visible = true; if (PF) { paper.scale.setScalar(1); paper.rotation.y = 0; paper.position.y = .69; } }
      else { C.sfx.lose(); act(mon, 'fall', 1.2); await st.tween(400, e => { if (PF) { paper.scale.set(1 - e * .5, 1 - e * .2, 1 - e * .6); paper.rotation.y = e * 2; } else { sheet.scale.set(1 - e * .5, 1 - e * .5, 1); sheet.rotation.z = e * 3; } }); await C.banner('¡Ups! Esa grulla se arrugó…', 900); }
      upd(); await sleep(300); }
    pad.off(); big.remove(); tg.rm(); if (CT) setTimeout(() => CT.forEach(t => t.dispose()), 3000); return finish(C, mon, good / (TOT - 2), `¡Doblaste ${cranes} grulla${cranes === 1 ? '' : 's'} de papel!`); } };

// ================= 7) Tijeras de Bonsái — tocar los brotes =================
SOLO.bonsai = { n: 'Tijeras de Bonsái', e: '🌳', noDress: true, d: 'El maestro de bonsái necesita ayuda. Le salen <b>brotes locos</b> verdes al arbolito: <b>tócalos</b> para cortarlos antes de que crezcan. ¡Pero no cortes las <b>flores</b> 🌸! 22 segundos.', how: () => '👆 Toca los brotes',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#dff3e0', '#eef9ee', '#fffaf0'], 0xcfc6b4, false, 'haru', { fujiTh: -.25, parts: false }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.lacTable(PB, sc, 3, 1.6, 0, -.3); else table(sc, 3, 1.6, 0, -.3);
    const PADS = [[-.7, 2.05, -.3], [.75, 1.9, -.3], [0, 2.45, -.3], [-.35, 1.65, -.1], [.4, 2.25, -.15], [.95, 2.3, -.3], [-.9, 2.5, -.3]];
    if (PA) PA.bonsai(PB, sc, PADS); else { const pot = mesh(new TH.BoxGeometry(1.8, .35, .9), Mt(0x2b4a7a, { roughness: .3 })); pot.position.set(0, .86, -.3); sc.add(pot); const soil = mesh(new TH.BoxGeometry(1.7, .04, .8), Mt(0x5a3a20)); soil.position.set(0, 1.04, -.3); sc.add(soil);
    const trunk = [[0, 1.05, -.3, .12, .9, .3], [.18, 1.75, -.3, .09, .7, -.9], [-.1, 1.85, -.3, .08, .6, 1.1]]; trunk.forEach(([x, y, z, r, h, rz]) => { const c = mesh(new TH.CylinderGeometry(r * .7, r, h, 8), Mt(0x6b4423)); c.position.set(x, y + h / 2 - .1, z); c.rotation.z = rz * .5; sc.add(c); });
    PADS.forEach(([x, y, z]) => { const f = mesh(new TH.SphereGeometry(.38, 14, 10), Mt(0x2e7d32, { roughness: .9 })); f.scale.set(1.25, .55, .9); f.position.set(x, y, z); sc.add(f); }); }
    const SC = PA ? PA.scissors(PB) : null; if (SC) { SC.g.visible = false; sc.add(SC.g); } let scT = 0;
    mon.position.set(-2.1, 0, .8); mon.rotation.y = Math.PI * .8; st.look(new TH.Vector3(0, 1.75, -.2), 4.9, 1.5); st.camP.copy(st.camT);
    const items = [], v = new TH.Vector3(); let cut = 0, oops = 0, missed = 0, done = false; const tg = F.tags(st, [mon], 'sm'); const upd = () => { tg.set(0, PA ? `${PA.ICO.scissors} ${cut}${oops ? ' · ' + PA.ICO.blossom + '−' + oops : ''}` : `✂️ ${cut}${oops ? ' · 🌸−' + oops : ''}`); tg.place(); }; upd();
    const spawn = (t) => { const flower = Math.random() < .22, pd = PADS[ri(PADS.length)], o = flower ? (PA ? PA.blossom(PB) : C.emojiSprite('🌸', .45)) : PA ? PA.sprout(PB) : new TH.Group();
      if (!flower && !PA) { const st2 = mesh(new TH.ConeGeometry(.06, .55, 6), Mt(0x9be37a, { emissive: 0x2a5a00 })); st2.position.y = .27; o.add(st2); [-1, 1].forEach(sx => { const lf = mesh(new TH.SphereGeometry(.1, 8, 6), Mt(0xb6f08a)); lf.scale.set(1.4, .4, .8); lf.position.set(sx * .1, .35 + sx * .05, 0); o.add(lf); }); }
      o.position.set(pd[0] + rnd(-.25, .25), pd[1] + .15, pd[2] + .25); if (PA && flower) o.userData.s0 = o.scale.x / .45, o.rotation.set(-.35, rnd(-.3, .3), rnd(0, 6)); o.scale.setScalar(.01); sc.add(o); items.push({ o, flower, t: 0, life: (flower ? 2.6 : 2.5) - Math.min(.7, t * .03) }); };
    const snip = (it) => { it.dead = true; if (it.flower) { oops++; C.sfx.lose(); act(mon, 'fall', 1); st.burst(it.o.position.clone(), ['#ffb3c8', '#fff'], 14, { spd: 2 }); sc.remove(it.o); }
      else { cut++; C.tone(1400, 0, .05, 'square', .04); C.tone(900, .05, .06, 'square', .04); st.burst(it.o.position.clone(), ['#9be37a', '#fff'], 10, { spd: 2.5, size: .3 }); if (cut % 4 === 0) act(mon, 'cheer', .8); const o = it.o, p0 = o.position.clone(), sx = rnd(-1, 1);
        st.tween(600, e => { o.position.set(p0.x + sx * e, p0.y + Math.sin(e * Math.PI) * .4 - e * 1.2, p0.z + e * .5); o.rotation.z = e * 6; }).then(() => sc.remove(o)); if (SC) { SC.g.visible = true; SC.g.position.copy(p0).add(new TH.Vector3(.12, -.05, .45)); SC.g.rotation.set(-.2, 0, .5); scT = .3; } else { const sc2 = C.emojiSprite('✂️', .5); sc2.position.copy(p0); sc.add(sc2); setTimeout(() => sc.remove(sc2), 250); } } upd(); };
    const onTap = (e) => { if (done || e.target.closest && e.target.closest('button')) return; const r = st.r.domElement.getBoundingClientRect(); let best = null, bd = 64;
      items.forEach(it => { if (it.dead || it.t < .15) return; it.o.getWorldPosition(v); v.project(st.cam); const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height, d = Math.hypot(sx - e.clientX, sy - e.clientY); if (d < bd) { bd = d; best = it; } });
      if (best) snip(best); else C.tone(300, 0, .05, 'sine', .03); };
    addEventListener('pointerdown', onTap, true); const ck = F.clock(22); await C.countdown(); let nx = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); nx -= dt; if (nx <= 0) { spawn(t); nx = rnd(.6, .95) - Math.min(.25, t * .012); }
      items.forEach(it => { if (it.dead) return; it.t += dt; const g = Math.min(1, it.t / .35); it.o.scale.setScalar((it.flower ? (it.o.userData.s0 ? it.o.userData.s0 * .45 : .45) : 1) * (g < 1 ? g : 1 + (it.t / it.life) * .6)); if (it.flower && it.o.userData.s0) it.o.rotation.z += dt * .4; if (!it.flower) it.o.rotation.z = Math.sin(it.t * 8) * .15;
        if (it.t > it.life) { it.dead = true; sc.remove(it.o); if (!it.flower) { missed++; C.tone(200, 0, .1, 'sine', .04); } } });
      for (let k = items.length - 1; k >= 0; k--) if (items[k].dead) items.splice(k, 1);
      if (SC && scT > 0) { scT -= dt; SC.open(Math.max(0, Math.min(1, (scT - .1) / .2))); if (scT <= 0) SC.g.visible = false; }
      if (bot(S0) && Math.random() < dt * 1.1) { const it = items.find(i => !i.dead && i.t > .3 && (!i.flower || Math.random() < .05)); if (it) snip(it); } return t > 22; });
    done = true; removeEventListener('pointerdown', onTap, true); ck.rm(); items.forEach(it => sc.remove(it.o)); tg.rm(); return finish(C, mon, (cut - oops * 1.5) / 18, `¡Cortaste ${cut} brotes${oops ? ` (y ${oops} flor${oops === 1 ? '' : 'es'})` : ''}!`); } };

// ================= 8) Pincel Maestro — caligrafía shodō =================
const KJ = [['一', 'ichi', 'uno', [[[.14, .5], [.86, .5]]]], ['十', 'jū', 'diez', [[[.14, .45], [.86, .45]], [[.5, .12], [.5, .9]]]], ['人', 'hito', 'persona', [[[.52, .12], [.46, .48], [.14, .88]], [[.48, .46], [.86, .88]]]],
  ['川', 'kawa', 'río', [[[.27, .18], [.25, .55], [.13, .86]], [[.5, .26], [.5, .74]], [[.78, .14], [.8, .9]]]], ['山', 'yama', 'montaña', [[[.5, .1], [.5, .82]], [[.18, .36], [.18, .82], [.82, .82]], [[.82, .36], [.82, .82]]]]];
const samp = (pl, st = .02) => { const o = []; for (let i = 0; i < pl.length - 1; i++) { const [a, b] = [pl[i], pl[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / st)); for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
SOLO.shodo = { n: 'Pincel Maestro', e: '🖌️', noDress: true, d: 'Esto es <b>shodō</b>, la caligrafía japonesa. Con el dedo, <b>pinta encima de la guía gris</b> cada trazo, empezando en el punto rojo. Mientras más parejo, más tinta dorada. ¡Son 5 kanji fáciles y aprendes qué significan!', how: () => '✍️ Pinta sobre la guía',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#f4ead2', '#faf3e4', '#fffaf2'], 0xd9cb8e, false, 'yuki', { fujiTh: .2, parts: 'snow', area: [10, 7, 10], c: new (T().Vector3)(0, 0, -12), floorCol: '#eef1f6', groundCol: '#f2f4f8' }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.shodoDesk(PB, sc, 0, .3); else table(sc, 2.4, 1.2, 0, .3);
    mon.position.set(-1.9, 0, 1); mon.rotation.y = Math.PI * .8; st.look(new TH.Vector3(0, 1.2, 0), 5, 2); st.camP.copy(st.camT);
    const wrap = div(PA ? 'fzpa-sheet' : 'fzp-paper', ''); if (!PA) wrap.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-40%);z-index:6;background:#fffdf5;border-radius:10px;box-shadow:0 10px 30px #0004;border:8px solid #6b4423;touch-action:none';
    const S = Math.round(Math.min(innerWidth * .82, innerHeight * .58, 460)), cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = S * dpr; cv.style.cssText = `width:${S}px;height:${S}px;display:block;touch-action:none`; let felt = wrap; if (PA) { felt = document.createElement('div'); felt.className = 'felt'; wrap.appendChild(felt); } felt.appendChild(cv); const g = cv.getContext('2d'); g.scale(dpr, dpr);
    let bgC = null; if (PA) { bgC = document.createElement('canvas'); bgC.width = bgC.height = S; PA.washiCanvasBg(bgC.getContext('2d'), S); const bn = document.createElement('div'); bn.className = 'bunchin'; bn.innerHTML = '<i></i>'; wrap.appendChild(bn); }
    const brush = PA ? document.createElement('div') : null; if (brush) { brush.className = 'fzpa-brush'; brush.innerHTML = PA.brushSVG; wrap.appendChild(brush); }
    const tip = (p) => { if (!brush) return; if (!p) { brush.style.opacity = 0; return; } const off = felt.offsetLeft + cv.offsetLeft, offT = felt.offsetTop + cv.offsetTop; brush.style.opacity = 1; brush.style.left = (off + p[0] * S - 8) + 'px'; brush.style.top = (offT + p[1] * S - 104) + 'px'; };
    const cap = document.createElement('div'); if (PA) cap.className = 'fzpa-cap'; else cap.style.cssText = 'position:absolute;left:0;right:0;bottom:-46px;text-align:center;font:800 28px "Baloo 2",system-ui;color:#5a2a12;text-shadow:0 2px 0 #fff'; wrap.appendChild(cap);
    let pts = null, drawing = false, res = null; const down = (e) => { if (res) return; drawing = true; pts = []; mv(e); }, mv = (e) => { if (!drawing) return; const r = cv.getBoundingClientRect(); pts.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); ink(); }, up = () => { if (!drawing) return; drawing = false; tip(null); if (pts.length > 2) res = pts; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); down(e); }); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    let done = [], guide = null, startPt = null, num = 0;
    const paint = () => { g.clearRect(0, 0, S, S); if (bgC) g.drawImage(bgC, 0, 0, S, S); g.strokeStyle = PA ? '#e0b8a8' : '#e8d9b8'; g.lineWidth = 1; g.strokeRect(S * .05, S * .05, S * .9, S * .9); g.beginPath(); g.moveTo(S / 2, S * .05); g.lineTo(S / 2, S * .95); g.moveTo(S * .05, S / 2); g.lineTo(S * .95, S / 2); g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
      g.lineCap = g.lineJoin = 'round'; if (PA) done.forEach(([pl, q]) => PA.brushStroke(g, pl, S, S * .075, q > .7 ? '#b8860b' : '#141414', q > .7)); else done.forEach(([pl, q]) => { g.strokeStyle = q > .7 ? '#b8860b' : '#1a1a1a'; g.lineWidth = S * .075; g.beginPath(); pl.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); });
      if (guide) { g.strokeStyle = PA ? 'rgba(200,60,40,.22)' : '#cfcfcf'; g.lineWidth = S * .09; g.beginPath(); guide.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); g.fillStyle = '#e0262e'; g.beginPath(); g.arc(guide[0][0] * S, guide[0][1] * S, S * .04, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${Math.round(S * .045)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), guide[0][0] * S, guide[0][1] * S + 1); } };
    const ink = () => { paint(); if (!pts || !pts.length) return; if (PA) { PA.brushStroke(g, pts, S, S * .07, '#141414'); tip(pts[pts.length - 1]); return; } g.strokeStyle = '#1a1a1a'; g.lineWidth = S * .07; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); };
    const grade = (pl, user) => { const gs = samp(pl), us = samp(user, .015); const cov = gs.filter(a => us.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < .06)).length / gs.length; const off = us.filter(b => !gs.some(a => Math.hypot(a[0] - b[0], a[1] - b[1]) < .075)).length / us.length; return Math.max(0, cov * (1 - off)); };
    const qs = []; const tg = PA && innerWidth < innerHeight * .8 ? { set() { }, place() { }, rm() { } } : F.tags(st, [mon], 'sm'); const BI = PA ? PA.ICO.brush : '🖌️'; tg.set(0, BI + ' 0/5'); tg.place(); const ck = F.clock(60); await C.countdown(); const T0 = performance.now(); let timeUp = false; const tick = setInterval(() => { const tt = (performance.now() - T0) / 1000; ck.set(tt); if (tt > 60) timeUp = true; }, 200);
    for (let k = 0; k < KJ.length && !timeUp; k++) { const [ch, rd, mean, strokes] = KJ[k]; done = []; cap.innerHTML = `${ch} · <span style="color:#c8202a">${rd}</span>`; let sum = 0;
      for (let j = 0; j < strokes.length && !timeUp; j++) { guide = strokes[j]; num = j + 1; pts = null; res = null; paint();
        if (bot(S0)) { await sleep(rnd(400, 900)); const sp = samp(guide, .03), nz = rnd(.01, .03), ox = rnd(-.06, .06), oy = rnd(-.06, .06); pts = []; for (const [x, y] of sp) { pts.push([x + ox + rnd(-nz, nz), y + oy + rnd(-nz, nz)]); ink(); await sleep(25); } res = pts; tip(null); }
        await F.runLoop(st, () => res || timeUp); if (!res) break; const q = grade(guide, res); sum += q; done.push([res, q]); guide = null; paint(); C.tone(q > .7 ? 880 : 520, 0, .15, 'sine', .07); if (q > .7) st.burst(mon.position.clone().setY(1.8), ['#ffd45a', '#fff'], 8, { spd: 2 }); }
      const q = sum / strokes.length; qs.push(q); tg.set(0, `${BI} ${qs.length}/5`); tg.place(); const nS = q > .75 ? 3 : q > .5 ? 2 : 1; cap.innerHTML = `${ch} = <b>${mean}</b> ${PA ? [0, 1, 2].map(k => PA.ICO.star(k < nS)).join('') : '⭐'.repeat(nS)}`; if (K.speak) try { K.speak(rd, 'ja'); } catch (e) { } act(mon, q > .5 ? 'cheer' : 'wave', 1.2); if (q > .5) C.sfx.coin(2); await sleep(1300); }
    clearInterval(tick); ck.rm(); wrap.remove(); tg.rm(); const avg = qs.reduce((a, b) => a + b, 0) / KJ.length; return finish(C, mon, (avg - .35) / .5, `¡Pintaste ${qs.length} kanji!`); } };

// ================= 9) Té sin Derramar — equilibrio =================
const CUP = '<svg class="fzp-tag-cup" viewBox="0 0 16 14"><path d="M2 3h12l-1.4 8.2a2 2 0 0 1-2 1.8H5.4a2 2 0 0 1-2-1.8z" fill="#7f9a6a" stroke="#3a281a" stroke-width="1.2"/><ellipse cx="8" cy="3" rx="6" ry="1.4" fill="#c9c84a" stroke="#3a281a" stroke-width="1"/></svg>';
SOLO.bandeja = { n: 'Té sin Derramar', e: '🍵', noDress: true, d: 'Lleva el té al jardín con la bandeja <b>en la cabeza</b>, ¡como un maestro! La bandeja se ladea sola y el viento (las hojas de arce te avisan) la empuja. <b>Mantén apretado ◀ o ▶</b> para enderezarla y que la burbuja quede en lo verde. Si se ladea mucho, se derrama el té.', how: () => '✋ Mantén ◀ ▶ para equilibrar',
  run: async (S0) => { const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#cfeaff', '#e9f6ff', '#fffaf0'], 0x7fb069, false, 'aki', { c: new (T().Vector3)(0, 0, -16), follow: true, area: [12, 7, 20] }); const PT = G.FZ_PARTS;
    const LEN = 34; for (let k = 0; k < 30; k++) { const s2 = mesh(new TH.CylinderGeometry(rnd(.35, .45), .45, .12, 9), Mt(0xb8b0a0, { flatShading: true })); s2.position.set(Math.sin(k * .5) * .3, .06, -k * 1.2); sc.add(s2); }
    if (lx) { const L = LU(), mp = [], pn = [], bs = []; for (let z = 2; z > -LEN - 6; z -= 2.6) [-1, 1].forEach(sx => { const r0 = Math.random(); if (r0 < .25) L.toro(lx, sx * rnd(2.2, 2.8), z, 1); else (r0 < .45 ? pn : r0 < .65 ? bs : mp).push([sx * rnd(3.6, 5.2), z + rnd(-1, 1), rnd(.8, 1.05)]); });
      L.forest(lx, 'maple', mp, { cols: L.MOMIJI }); L.forest(lx, 'pine', pn); L.forest(lx, 'bush', bs); L.forest(lx, 'maple', L.scatter(lx, 14, -1.4, 1.4, 9, 18, 1.2, 1.6), { cols: [0xe8a03a, 0xd9842a, 0xc86a2a, 0x9aa04a] });
      L.lake(lx, -5.2, -12, 4.6, 6, { deep: '#1f4a4a', y: .03, refl: .3 }); const TP = G.FZ_TEMPLO, hs = TP && TP.ginkakuji ? TP.ginkakuji() : PT.hall(4, 3); hs.position.set(0, 0, -LEN - 6); sc.add(hs); L.bamboo(lx, L.scatter(lx, 26, -1.5, 1.5, 7, 12, .8, 1.1).filter(([x]) => Math.abs(x) > 4.5)); }
    else { for (let z = 2; z > -LEN - 6; z -= 3.2) [-1, 1].forEach(sx => { const o = Math.random() < .35 ? PT.lanternStone(1) : Math.random() < .5 ? PT.pine(rnd(1, 1.4)) : PT.tree(true, rnd(1, 1.3)); o.position.set(sx * rnd(2.4, 3.6), 0, z + rnd(-1, 1)); sc.add(o); });
    const pond = mesh(new TH.CircleGeometry(2.2, 24), Mt(0x6fc3ff, { roughness: .1 })); pond.rotation.x = -Math.PI / 2; pond.position.set(-4.5, .03, -12); sc.add(pond); const house = PT.hall(4, 3); house.position.set(0, 0, -LEN - 4); sc.add(house); }
    const B = G.FZ_BANDEJA(TH), tray = B.g; sc.add(tray); // bandeja premium (fiesta-bandeja.js): obon de laca, kyūsu, yunomi, té que se mueve, vapor
    const lvl = div('fzp-meter fzp-tea', '<em></em><i></i><u></u><b></b>'), zone = lvl.querySelector('i'), bub = lvl.querySelector('b'); zone.style.cssText = 'left:30%;width:40%';
    const hold = [0, 0]; const pad = buttons(['◀', '▶'], () => {}); pad.box.style.justifyContent = 'space-between'; pad.btns.forEach((b, k) => { b.style.minWidth = '110px'; const on = (v) => (e) => { e.preventDefault(); hold[k] = v; }; b.addEventListener('pointerdown', on(1)); b.addEventListener('pointerup', on(0)); b.addEventListener('pointerleave', on(0)); b.addEventListener('pointercancel', on(0)); });
    const kd = (e) => { if (e.key === 'ArrowLeft') hold[0] = e.type === 'keydown' ? 1 : 0; if (e.key === 'ArrowRight') hold[1] = e.type === 'keydown' ? 1 : 0; }; addEventListener('keydown', kd); addEventListener('keyup', kd);
    let a = 0, z = 1, teaL = 100, gust = 0, gT = 3, gDir = 1, warn = null, bt = 0; mon.position.set(0, 0, z); mon.rotation.y = Math.PI; const tg = F.tags(st, [mon], 'sm');
    const OK = .3, LIM = .55; await C.countdown(); const ck = F.clock(25);
    await F.runLoop(st, (t, dt) => { ck.set(t); z -= dt * 1.35; mon.position.set(Math.sin(-z / 1.2 * .5) * .3, 0, z);
      gT -= dt; if (gT < 1.1 && !warn) { gDir = Math.random() < .5 ? -1 : 1; warn = 1; B.gust(sc, gDir, new TH.Vector3(mon.position.x, 1.4, z - .6)); C.tone(520, 0, .25, 'sine', .025); } if (gT < 0) { gust = gDir * (1 + Math.min(.6, t * .02)); gT = rnd(3.2, 4.6); warn = null; } gust *= Math.pow(.25, dt);
      const drift = .32 * Math.sin(t * .9) + .22 * Math.sin(t * 2.3 + 1) + gust, inp = hold[1] - hold[0];
      if (bot(S0)) { bt -= dt; if (bt <= 0) { bt = rnd(.25, .5); const e2 = a + drift * .15; hold[0] = e2 > .2 ? 1 : 0; hold[1] = e2 < -.2 ? 1 : 0; if (Math.random() < .3) { hold[0] = hold[1] = 0; } } }
      a += (drift + inp * .95) * dt; a = Math.max(-.75, Math.min(.75, a));
      if (Math.abs(a) > LIM) { teaL = Math.max(0, teaL - dt * 22); if (Math.random() < dt * 24) B.spill(sc, a, 2); if (Math.random() < dt * 4) C.tone(260, 0, .06, 'sine', .04); }
      tray.position.set(mon.position.x, 1.55, z); tray.rotation.z = -a; B.set(teaL / 100); B.tick(t, dt, a); bub.style.left = (50 + a / .75 * 50) + '%'; lvl.classList.toggle('bad', Math.abs(a) > LIM);
      mon.rotation.z = -a * .15; tg.set(0, `${CUP} ${Math.round(teaL)}%`); tg.place(); st.look(new TH.Vector3(mon.position.x * .5, 1.1, z - 2.2), 6.2, 4.3); st.camP.lerp(st.camT, .2); return t > 25; });
    ck.rm(); pad.off(); lvl.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); B.clear(); tg.rm(); act(mon, 'cheer', 1.5);
    return finish(C, mon, (teaL - 25) / 65, `¡Llegaste con ${Math.round(teaL)}% del té!`); } };

// nombres cortos con chiste (el registro de fiesta-minis3 pone los suyos con setTimeout; estos ya vienen con nombre final)
})();
