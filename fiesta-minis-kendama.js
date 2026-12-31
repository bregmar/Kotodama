// Kotodama: «Kendama Hop» rehecho (sobrescribe MINI.kendama de fiesta-minis6.js).
// Pedido de Mario (2026-12-17): la física se veía rara (la bola colgaba de un punto en el aire, ENCIMA del kendama) y no se
// entendía dónde caía la bola; además los marcadores se encimaban.
// Ahora: la cuerda va atada al centro del kendama y la bola se mece ABAJO como péndulo de verdad. Al tocar, el kendama da un
// jalón y la bola sale volando con física (gravedad + el impulso del vaivén). Una línea punteada muestra en todo momento
// dónde caería la bola si tocas ya; el blanco (copa grande → copa chica → punta) brilla en verde cuando el punto cae dentro.
// Si cae cerca pero no adentro, pega en la orilla y rebota; si cae lejos, pasa de largo y la cuerda la vuelve a atrapar.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);

// física (unidades del mundo; los personajes miden ~1.1)
const GR = 9, L = .8, R = .2, KY = 1.12, PIV = .25, ZF = .22; // gravedad, cuerda, radio bola, altura del kendama, nudo (sobre KY), bola al frente
const VY0 = 5.3, KX = .32; // jalón hacia arriba y cuánto del vaivén se lleva la bola de lado
// blancos: [nombre, puntos, x, altura donde se apoya la bola, tolerancia, rapidez del vaivén, amplitud]
const CUPS = [['Copa grande', 1, -.45, .39 + R * .55, .17, 1, .72], ['Copa chica', 2, .45, .38 + R * .62, .13, 1.08, .68], ['¡Punta!', 3, 0, .5 + R * .15, .085, 1.12, .6]];
const W0 = Math.sqrt(GR / L);

// ---------- acabado premium (pedido de Mario, 2026-12-19: nivel consola) ----------
// torneado propio (el three recortado no trae Lathe): pts = [[radio, y], ...]; v = largo recorrido del perfil (para la veta)
const lathe = (pts, seg = 32) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length, Ls = [0];
  for (let j = 1; j < np; j++) Ls.push(Ls[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, Ls[j] / Ls[np - 1]); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const ctex = (w, h, f, rep) => { const TH = T(), c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new TH.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = TH.RepeatWrapping; return t; };
// madera de haya torneada: veta a lo largo de la pieza (columnas del lienzo), con anillos suaves y poros
let _wood = null; const woodTex = () => _wood || (_wood = ctex(512, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#e6c38c'); gr.addColorStop(.5, '#f0d3a2'); gr.addColorStop(1, '#e2bd84'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 90; k++) { const x0 = rnd(0, W), w = rnd(.6, 2.6), ph = rnd(0, 6), am = rnd(2, 9); g.strokeStyle = `rgba(${rnd(120, 160) | 0},${rnd(78, 100) | 0},${rnd(40, 55) | 0},${rnd(.12, .38)})`; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= H; y += 8) g.lineTo(x0 + Math.sin(y / H * 6.28 * 2 + ph) * am + Math.sin(y * .05 + ph) * 1.2, y); g.stroke(); }
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(110,70,35,${rnd(.08, .22)})`; g.fillRect(rnd(0, W), rnd(0, H), 1, rnd(2, 6)); } }, 1));
// madera oscura (nogal) para la tarima y la tama sin pintar
const plankTex = (base = '#b98a55') => ctex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const n = 6, h = H / n;
  for (let r = 0; r < n; r++) { g.fillStyle = `rgba(${rnd(0, 1) < .5 ? '255,235,200' : '80,45,20'},${rnd(.04, .12)})`; g.fillRect(0, r * h, W, h);
    for (let k = 0; k < 16; k++) { const y0 = r * h + rnd(4, h - 4), ph = rnd(0, 6); g.strokeStyle = `rgba(90,55,25,${rnd(.12, .35)})`; g.lineWidth = rnd(.6, 2); g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x / W * 6.28 * rnd(1, 2) + ph) * 2.5); g.stroke(); }
    g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, r * h, W, 2.5); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(0, r * h + 2.5, W, 1.5);
    const cut = rnd(80, 430); g.fillStyle = 'rgba(40,22,10,.45)'; g.fillRect(cut, r * h, 2, h); for (const x of [cut - 14, cut + 14]) { g.fillStyle = 'rgba(30,20,12,.7)'; g.beginPath(); g.arc(x, r * h + h / 2, 2.6, 0, 7); g.fill(); } } }, 1);
// cuerda trenzada (rayas diagonales)
const cordTex = (a = '#fbf6ea', b = '#cfc4a8') => ctex(32, 128, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 5; for (let y = -W; y < H + W; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + W * .7); g.stroke(); } }, 1);
// la tama: laca de color brillante con dos filetes dorados y un toque de luz
const tamaTex = (hex) => ctex(512, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, hex); gr.addColorStop(.5, hex); gr.addColorStop(1, '#000'); g.fillStyle = hex; g.fillRect(0, 0, W, H); g.globalAlpha = .25; g.fillStyle = gr; g.fillRect(0, H * .55, W, H * .45); g.globalAlpha = 1;
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${rnd(.02, .06)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(10, 60), 1); } // brillo del barniz
  g.fillStyle = '#f2cf6a'; g.fillRect(0, H * .5 - 7, W, 3); g.fillRect(0, H * .5 + 4, W, 3); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, H * .5 - 1.5, W, 3); });
// el kendama completo (madera de haya): ken con kensaki y chuzara, sarado con copa grande y copa chica, bolita del cordón
let _kenG = null; const kenGeos = () => _kenG || (_kenG = {
  ken: lathe([[0, -.835], [.07, -.845], [.11, -.87], [.135, -.885], [.145, -.875], [.14, -.85], [.118, -.81], [.085, -.775], [.066, -.745], [.062, -.7], [.066, -.6], [.07, -.45], [.068, -.3], [.064, -.17], [.07, -.1], [.078, -.06], [.078, .31], [.072, .37], [.058, .42], [.038, .465], [.016, .495], [0, .505]], 28),
  sarado: lathe([[0, -.47], [.045, -.468], [.07, -.455], [.08, -.43], [.08, -.36], [.072, -.3], [.078, -.22], [.098, -.14], [.112, -.06], [.115, 0], [.112, .06], [.098, .14], [.078, .22], [.072, .3], [.08, .36], [.08, .43], [.07, .455], [.045, .468], [0, .47]], 24),
  big: lathe([[0, .235], [.06, .238], [.082, .255], [.09, .28], [.13, .31], [.18, .345], [.212, .375], [.222, .39], [.214, .398], [.196, .392], [.15, .366], [.095, .342], [.04, .33], [0, .327]], 32),
  small: lathe([[0, .235], [.058, .238], [.078, .255], [.085, .28], [.11, .31], [.14, .345], [.158, .37], [.165, .383], [.157, .39], [.142, .385], [.108, .362], [.07, .342], [.03, .332], [0, .33]], 28) });
const kenMat = () => Mt(0xffffff, { map: woodTex(), roughness: .34, metalness: 0, side: 2 });
const buildKen = (ken) => { const G2 = kenGeos(), m = kenMat(), TH = T();
  ken.add(mesh(G2.ken, m)); const sr = mesh(G2.sarado, m, 0, PIV, 0); sr.rotation.z = Math.PI / 2; ken.add(sr);
  ken.add(mesh(G2.big, m, -.45, 0, 0)); ken.add(mesh(G2.small, m, .45, 0, 0));
  // anillos oscuros del torneado (filetes quemados) en el ken y en el sarado
  const burn = Mt(0x4a2a14, { roughness: .5 }); for (const y of [-.6, -.13]) ken.add(mesh(new TH.TorusGeometry(y < -.3 ? .067 : .066, .006, 4, 24), burn, 0, y, 0).rotateX(Math.PI / 2));
  for (const x of [-.25, .25]) { const r = mesh(new TH.TorusGeometry(.076, .006, 4, 24), burn, x, PIV, 0); r.rotation.y = Math.PI / 2; ken.add(r); }
  // bolita (cuenta) del cordón y el cordón amarrado al sarado
  ken.add(mesh(new TH.SphereGeometry(.035, 12, 10), Mt(0xd9b07a, { map: woodTex(), roughness: .3 }), 0, PIV - .02, ZF - .1));
  const tie = mesh(new TH.TorusGeometry(.115, .012, 5, 20), Mt(0xffffff, { map: cordTex(), roughness: .9 }), 0, PIV, 0); tie.rotation.y = Math.PI / 2; tie.scale.set(1, 1, .3); ken.add(tie); };
// tarima de cada jugador: base de piedra, tablones de hinoki y marco laqueado del color del jugador con herrajes dorados
const tarima = (g, c) => { const TH = T(), w = 2.5, d = 1.5, x0 = -.38, z0 = .12; const tx = plankTex('#d2a873'); tx.repeat.set(1.4, .9);
  g.add(mesh(new TH.BoxGeometry(w + .14, .05, d + .14), Mt(0x77736a, { roughness: .95 }), x0, .025, z0));
  g.add(mesh(new TH.BoxGeometry(w - .12, .05, d - .12), Mt(0xffffff, { map: tx, roughness: .55 }), x0, .07, z0));
  const lac = Mt(c, { roughness: .25, metalness: .1, emissive: c, emissiveIntensity: .12 }), gold = Mt(0xe8bc50, { roughness: .3, metalness: .35, emissive: 0x3a2800, emissiveIntensity: .4 });
  for (const s of [-1, 1]) { g.add(mesh(new TH.BoxGeometry(w, .085, .09), lac, x0, .075, z0 + s * (d / 2 - .045))); g.add(mesh(new TH.BoxGeometry(.09, .085, d - .18), lac, x0 + s * (w / 2 - .045), .075, z0)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.add(mesh(new TH.BoxGeometry(.17, .095, .17), gold, x0 + sx * (w / 2 - .07), .078, z0 + sz * (d / 2 - .07))); }
  // medallón bajo el kendama: aro dorado sobre laca
  g.add(mesh(new TH.CylinderGeometry(.34, .34, .012, 40), lac, 0, .1, 0)); const rg = mesh(new TH.TorusGeometry(.33, .014, 6, 40), gold, 0, .106, 0); rg.rotation.x = Math.PI / 2; g.add(rg); };
// farol de piedra (ishidōrō) torneado, con la luz encendida
let _stoneT = null; const stoneTex = () => _stoneT || (_stoneT = ctex(256, 256, (g, W, H) => { g.fillStyle = '#9d988c'; g.fillRect(0, 0, W, H); for (let k = 0; k < 2600; k++) { const v = rnd(90, 190) | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 12},${rnd(.15, .45)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 3)); }
  for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(70,110,50,${rnd(.1, .3)})`; g.beginPath(); g.arc(rnd(0, W), rnd(H * .5, H), rnd(4, 16), 0, 7); g.fill(); } }, 1));
const toro = (s = 1) => { const TH = T(), g = new TH.Group(), sm = Mt(0xffffff, { map: stoneTex(), roughness: .95 });
  g.add(mesh(new TH.CylinderGeometry(.42, .48, .18, 6), sm, 0, .09, 0)); g.add(mesh(new TH.CylinderGeometry(.3, .4, .14, 6), sm, 0, .25, 0));
  g.add(mesh(lathe([[.2, .3], [.16, .45], [.14, .8], [.16, 1.05], [.2, 1.12]], 16), sm)); g.add(mesh(new TH.CylinderGeometry(.42, .3, .2, 6), sm, 0, 1.2, 0));
  const lit = mesh(new TH.CylinderGeometry(.26, .26, .36, 6), new TH.MeshStandardMaterial({ color: 0x2a2018, emissive: 0xffb050, emissiveIntensity: 1.4, roughness: 1 }), 0, 1.48, 0); g.add(lit);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; g.add(mesh(new TH.BoxGeometry(.07, .38, .07), sm, Math.sin(a) * .27, 1.48, Math.cos(a) * .27)); }
  g.add(mesh(lathe([[0, 1.62], [.62, 1.66], [.66, 1.7], [.5, 1.78], [.18, 1.94], [.08, 2.02], [0, 2.03]], 6), sm));
  g.add(mesh(new TH.SphereGeometry(.11, 12, 10), sm, 0, 2.1, 0)); g.add(mesh(new TH.ConeGeometry(.07, .14, 10), sm, 0, 2.22, 0));
  g.scale.setScalar(s); return g; };
// jardín del templo con G.FZ_PAIS2: mañana clara, Fuji, sakura, salón con techo de tejas, pagoda, puerta, grava rastrillada, faroles
const paisKendama = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2, TH = T();
  const V = PA.dress(st, sc, 'manana', { fuji: [10, 34, 22], rh: .62, parts: [['petalos', { n: 120, box: [40, 12, 30], at: [0, 0, -6] }]], clouds: 8 });
  PA.hideFloors(sc); V.ground('musgo', 0x5f8a45, 300, 80); V.patch('grava', 0xdcd6c8, w + 10, 13, 0, -.5, 6);
  V.belt({ kinds: ['sakura', 'sakura', 'pino', 'momiji'], n: 12, z0: -17, z1: -11, s0: 5, s1: 7, skip: (x) => Math.abs(x) < 7.5 });
  V.belt({ kinds: ['cedro', 'pino', 'cedro', 'sakura'], n: 22, z0: -44, z1: -26, s0: 7, s1: 11, wide: 1.2, skip: (x) => Math.abs(x) < 9 });
  if (FX2) { V.add(FX2.hall({ w: 7, d: 4.2, h: 1.9, mokoshi: 1 }), 0, 0, -19, 1.15); V.add(FX2.pagoda(5), -16, 0, -27, 1.25, .4); V.add(FX2.gate({ w: 4.6 }), 15, 0, -22, 1.05, -.35); }
  const lamps = []; for (const x of [-(w / 2 + 2.4), w / 2 + 2.4]) { const l = toro(1); l.position.set(x, 0, -3.2); sc.add(l); lamps.push([x, 1.48, -3.2]); }
  V.lamps(lamps, { glowOnly: 1, r: .3, glow: 0xffc070 });
  // piedras de paso hacia el salón
  const sm = Mt(0xffffff, { map: stoneTex(), roughness: .95 }); for (let k = 0; k < 7; k++) { const s = mesh(new TH.CylinderGeometry(rnd(.45, .6), rnd(.5, .65), .1, 9), sm, rnd(-.3, .3), .04, -4.5 - k * 1.7); s.scale.z = .7; sc.add(s); }
  V.flock({ n: 6, r: 160, h: 36 }); return V; };

MINI.kendama = { get noDress() { return !!(G.FZ_PAIS2 && G.FZ_PAIS2.on()); }, n: 'Kendama Hop', e: '🪀', d: 'La bola cuelga de la cuerda de tu kendama y se mece. La línea punteada te enseña dónde caería si tocas AHORA: toca cuando su punta llegue a la copa que brilla (se pone verde). Copa grande = 1, copa chica = 2 y la punta = 3. Si fallas, vuelves a la copa grande. Si empatan en puntos, ganan más series completas y después más copas de la serie en curso. 25 segundos.', how: () => '👆 Toca cuando la línea caiga en la copa verde',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fe0c9', '#dcf7ee', '#fffbea'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0x8fbf6a); if (!paisKendama(st, sc, n * W)) H5().templeBack(sc, -7, { pais: true }); // sin conos verdes
    const dotG = new TH.SphereGeometry(.045, 8, 6), endG = new TH.TorusGeometry(.14, .035, 6, 20), wood = Mt(0xd9b77a, { roughness: .55 }), woodD = Mt(0xb98d55, { roughness: .6 });
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      // kendama: mango, travesaño con copa grande / copa chica y punta arriba
      const ken = new TH.Group(); ken.position.set(0, KY, 0); g.add(ken);
      buildKen(ken); tarima(g, col(i));
      // anillo del blanco (dorado; verde cuando la punta de la línea cae adentro) y su número de puntos
      const ring = mesh(new TH.TorusGeometry(.26, .035, 8, 28), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .9, depthTest: false })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 5; g.add(ring);
      // tama: laca brillante con filetes dorados; el agujero muestra la madera torneada (chaflán) y su fondo oscuro
      const ball = mesh(new TH.SphereGeometry(R, 32, 24), Mt(0xffffff, { map: tamaTex(C.COLS[i]), roughness: .14, metalness: .08 })); g.add(ball); G.FZ_JUGO?.bola(ball, { r: R, estela: C.COLS[i], polvo: false, corre: 4.5 });
      ball.add(mesh(new TH.CylinderGeometry(.05, .05, .012, 20), Mt(0x1a120a, { roughness: 1 }), 0, R * .975, 0));
      ball.add(mesh(new TH.TorusGeometry(.056, .013, 8, 24), Mt(0xe6c38c, { map: woodTex(), roughness: .45 }), 0, R * .968, 0).rotateX(Math.PI / 2));
      ball.add(mesh(new TH.CylinderGeometry(.018, .018, .01, 10), Mt(0x1a120a, { roughness: 1 }), 0, -R * .99, 0)); // agujerito del cordón
      const sTx = cordTex(); sTx.repeat.set(1, 26); const str = mesh(new TH.CylinderGeometry(.009, .009, 1, 6), Mt(0xffffff, { map: sTx, roughness: .9 })); g.add(str);
      const dm = new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .9, depthTest: false }), dots = []; for (let k = 0; k < 12; k++) { const d = new TH.Mesh(dotG, dm); d.renderOrder = 6; g.add(d); dots.push(d); }
      const end = new TH.Mesh(endG, new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .95, depthTest: false })); end.rotation.x = Math.PI / 2; end.renderOrder = 6; g.add(end);
      const mon = await C.makeMon(S0.pl[i].c, 1.05); mon.position.set(-.95, .095, .25); mon.rotation.y = .5; g.add(mon);
      const c0 = cpu(S0, i) || (G._fzAutoK ? 3 : 0); // _fzAutoK: solo para pruebas
      P.push({ g, ken, ring, ball, str, dots, end, mon, lv: 0, pts: 0, s: 'swing', th: rnd(-.5, .5), A: CUPS[0][6], ph: rnd(0, 6), pos: V3(), vel: V3(), tm: 0, jerk: 0, ok: false, noCatch: false, cpu: c0, skill: G.FZ_K(c0, 'g', rnd(.6, .9)), wait: 0 }); }
    const two = F.grid2(st, n); if (two) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2.2 });
    // cámara que encuadra justo a todos (kendama, bola en lo alto, personaje y marcador) sin quedar bajo los botones ni el reloj
    const fit = () => { const cam = st.cam, r = st.r.domElement.getBoundingClientRect(), Wd = r.width || innerWidth, Hh = r.height || innerHeight, pads = [];
      document.querySelectorAll('#fzov .fz-pads > *').forEach(e => { const q = e.getBoundingClientRect(); if (q.height) pads.push([q.left - r.left - 8, q.top - r.top - 8, q.right - r.left + 8, q.bottom - r.top + 8]); });
      // puntos: [mundo, es pie (lleva marcador debajo)]
      const pts = []; P.forEach(p => { [[-1.5, 2.15, 0], [.8, 2.3, 0], [-1.5, 1.3, .3], [.8, 1.3, 0], [-.45, 2.35, 0]].forEach(q => pts.push([p.g.localToWorld(V3(...q)), 0])); [[-1.4, 0, .3], [.7, 0, .2], [-.3, 0, .3]].forEach(q => pts.push([p.g.localToWorld(V3(...q)), 1])); });
      const bb = new (T().Box3)().setFromPoints(pts.map(q => q[0])), c0 = bb.getCenter(V3()), v = V3(), ratio = two ? .55 : .3, at = V3();
      const ok = (dd, sy) => { at.copy(c0); at.y += sy; st.look(at, dd, dd * ratio); cam.position.copy(st.camT); cam.lookAt(st.camAt); cam.updateMatrixWorld();
        return pts.every(([q, foot]) => { v.copy(q).project(cam); const x = (v.x + 1) / 2 * Wd, y = (1 - v.y) / 2 * Hh, yb = y + (foot ? 34 : 0); if (x < 8 || x > Wd - 8 || y < 52 || (x < 120 && y < 112) || yb > Hh - 6) return false; return !pads.some(([l, t, rr, bt]) => x > l - 40 && x < rr + 40 && yb > t && y < bt); }); };
      let best = [99, 0]; for (let k = 0; k <= 16; k++) { const sy = -2 + k * .25; let a = 1, b = 80; if (!ok(b, sy)) continue; for (let j = 0; j < 22; j++) { const m = (a + b) / 2; if (ok(m, sy)) b = m; else a = m; } if (b < best[0] - .02) best = [b, sy]; }
      if (best[0] > 79) best = [F.camFor(st, n, W, 2.2).d, 0]; ok(best[0], best[1]); st.camP.copy(st.camT); };
    fit();
    // marcador chico, a los pies (no tapa la bola ni la línea ni al vecino)
    const tg = F.tags(st, P.map(p => p.g), 'sm fz-tfoot fz-kdt'); P.forEach((p, i) => { p.g.userData.tagY = -.02; });
    const pips = (p) => CUPS.map((c, k) => `<i class="${p.complete || k < p.lv ? 'ok' : k === p.lv ? 'on' : ''}"></i>`).join('');
    const show = (i) => { const p = P[i]; tg.set(i, `<b>${p.pts}</b><span>${pips(p)}</span><small>Series ${p.series || 0}</small>`); }; P.forEach((p, i) => show(i));
    const piv = V3(0, KY + PIV, ZF);
    // posición/velocidad de la bola colgando (péndulo: θ = A·sin(φ))
    const swingPV = (p, w) => { const th = p.A * Math.sin(p.ph), dth = p.A * Math.cos(p.ph) * w; p.th = th; return [piv.x + Math.sin(th) * L, piv.y - Math.cos(th) * L, Math.cos(th) * L * dth, Math.sin(th) * L * dth]; };
    // El péndulo y la predicción comparten velocidad. Tras dos
    // fallos se alarga la ventana hasta acertar, para todos por igual.
    const wOf = p => W0*CUPS[p.lv][5]*((st.edicion==='g:kendama') ? [1.16,1,.87][p.lv] : 1);
    // tiempo de vuelo hasta bajar a la altura y (raíz grande de y0 + v·t − g·t²/2 = y)
    const tHit = (y0, vy, y) => { const d = vy * vy - 2 * GR * (y - y0); return d < 0 ? null : (vy + Math.sqrt(d)) / GR; };
    const yLand = (p) => KY + CUPS[p.lv][3];
    const predict = (p) => { const [bx, by, vx] = swingPV(p, wOf(p)), vx0 = vx * KX, t = tHit(by, VY0, yLand(p)); return { bx, by, vx0, t, x: bx + vx0 * t }; };
    const tap = (i) => { const p = P[i]; if (!st._fzGo || p.s !== 'swing') return; const w = wOf(p), [bx, by, vx] = swingPV(p, w);
      p.px = predict(p).x; p.s = 'fly'; p.noCatch = false; p.rim = false; p.pos.set(bx, by, ZF); p.vel.set(vx * KX, VY0, 0); p.jerk = .22; C.sfx.whoosh(); C.tone(520, 0, .12, 'triangle', .05, 900); };
    const catchIt = (i) => { const p = P[i], c = CUPS[p.lv]; p.s = 'sit'; p.tm = .55; p.pos.set(c[2], yLand(p), 0); p.vel.set(0, 0, 0); p.sq = .18;
      C.tone(260, 0, .07, 'square', .09, 180); C.tone(1500, 0, .05, 'sine', .05); K.noise && K.noise(0, .04, .12, 2600); C.sfx.coin(c[1]); // ¡kon! madera
      H5().pop(st, p.g.position.clone().add(V3(c[2], KY + 1.25, 0)), '+' + c[1] + (p.lv === 2 ? ' ¡Punta!' : ''), p.lv === 2 ? '#ffd23a' : '#fff');
      // La copa recoge la bola. Cada dificultad abre más el círculo.
      G.FZ_HUELLA?.(st,i,p.g.position.clone().add(V3(c[2],yLand(p),0)),'M-11-8Q0 6 11-8L9 4L3 7L2 13H-2L-3 7L-9 4Z','#ed5341',4,1.45+p.lv*.27,.02);
      st.burst && st.burst(p.g.position.clone().add(V3(c[2], yLand(p), 0)), [X().COLS[i], '#fff', '#ffd23a'], p.lv === 2 ? 26 : 14, { spd: 2 });
      p.complete = p.lv === 2;
      if (p.complete) p.series = (p.series || 0) + 1;
      p.fallos=0; p.pts += c[1]; act(p.mon, 'cheer', .9); p.lv = (p.lv + 1) % 3; show(i); };
    const miss = (i, rim) => { const p = P[i]; if (rim) { C.tone(330, 0, .06, 'square', .06, 200); K.noise && K.noise(0, .03, .08, 1800); } C.sfx.bump(); act(p.mon, 'fall', .7); // Rozar el borde solo hace retroceder una copa. Un tiro al aire vuelve al inicio.
      p.fallos=(p.fallos||0)+1;
      if (p.lv) { p.lv = rim ? p.lv - 1 : 0; show(i); }
      if (!p.cpu && p.fallos>=2) {
        H5().pop(st,p.g.position.clone().add(V3(0,KY+1,0)),'Más despacio','#fff5bc');
      } };
    // cuando la cuerda se tensa en vuelo, la bola vuelve a ser péndulo conservando su movimiento
    const toSwing = (p) => { const dx = p.pos.x - piv.x, dy = p.pos.y - piv.y, th = Math.atan2(dx, -dy), w = wOf(p), dth = (p.vel.x * Math.cos(th) + p.vel.y * Math.sin(th)) / L;
      p.A = Math.min(1.4, Math.hypot(th, dth / w)); p.ph = Math.atan2(th, dth / w); p.s = 'swing'; if (Math.abs(dth) > 2) C.tone(140, 0, .06, 'sine', .06, 90); };
    let compas;
    const step = (t, dt) => { P.forEach((p, i) => { const c = CUPS[p.lv], b = p.ball;
        p.jerk = Math.max(0, p.jerk - dt); const jk = p.jerk > 0 ? Math.sin((1 - p.jerk / .22) * Math.PI) : 0; p.ken.position.y = KY - jk * .12; p.ken.rotation.z = 0;
        let pr = null;
        if (p.s === 'swing') { const w = wOf(p); p.A += (c[6] - p.A) * Math.min(1, dt * 1.2); p.ph += w*dt*((p.fallos||0)>=2 ? .78 : 1); const [bx, by] = swingPV(p, w); p.pos.set(bx, by, ZF); pr = predict(p);
          if (p.cpu && st._fzGo) { if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) tap(i); }
            else if (Math.abs(pr.x - c[2]) < c[4] * .4 && Math.random() < dt * 10) { if (Math.random() < p.skill - p.lv * .1) tap(i); else p.wait = rnd(.07, .16); } } }
        else if (p.s === 'fly') { const yl = yLand(p), y0 = p.pos.y;
          // La misma parábola que se dibuja al apuntar.
          p.pos.addScaledVector(p.vel, dt);
          p.pos.y -= .5 * GR * dt * dt; p.vel.y -= GR * dt; if (p.vel.y < 1) p.pos.z += (0 - p.pos.z) * Math.min(1, dt * 9);
          if (!p.noCatch && p.vel.y < 0 && y0 >= yl && p.pos.y <= yl) { const dx = p.px - c[2]; p.pos.x = p.px; // la misma cuenta que la línea punteada: lo que ves es lo que pasa
            if (Math.abs(dx) <= c[4]) catchIt(i);
            else { p.noCatch = true; const near = [-.45, .45, 0].some(x => Math.abs(p.pos.x - x) < .28); miss(i, near); if (near) { p.vel.y = 2.4; p.vel.x = Math.sign(dx || 1) * 1.6; } } }
          if (p.s === 'fly') { const d = p.pos.distanceTo(piv); if (p.noCatch && d >= L && p.pos.clone().sub(piv).dot(p.vel) > 0) { p.pos.sub(piv).setLength(L).add(piv); toSwing(p); } if (p.pos.y < R) { p.pos.y = R; p.vel.y = Math.abs(p.vel.y) * .3; } } }
        else if (p.s === 'sit') { p.tm -= dt; if (p.tm <= 0) { if (p.complete) { p.complete = false; show(i); } p.s = 'fly'; p.noCatch = true; p.vel.set(rnd(-.5, .5), 2.2, 0); C.sfx.hop(); } }
        b.position.copy(p.pos); const sq = p.sq > 0 ? (p.sq -= dt, Math.sin(p.sq / .18 * Math.PI) * .22) : 0; b.scale.set(1 + sq, 1 - sq, 1 + sq); b.rotation.z = -p.pos.x * 1.5;
        // cuerda: del nudo a la bola (floja = un poco más gruesa y caída si la bola está más cerca que L)
        const top = V3(0, p.ken.position.y + PIV, ZF), bp = p.pos, len = top.distanceTo(bp); p.str.position.copy(top).add(bp).multiplyScalar(.5); p.str.scale.y = Math.max(.01, len);
        p.str.quaternion.setFromUnitVectors(V3(0, 1, 0), bp.clone().sub(top).normalize()); if (len < L * .97) p.str.position.y -= (L - len) * .25;
        // blanco y línea de dónde caería
        const hot = !!pr && Math.abs(pr.x - c[2]) <= c[4]; p.ring.position.set(c[2], yLand(p) - R * .35, 0); p.ring.scale.setScalar(c[4] / .17 * (hot ? 1.18 : 1 + Math.sin(t * 7) * .06)); p.ring.material.color.setHex(hot ? 0x3dff6a : 0xffd23a); p.ring.material.opacity = p.s === 'swing' ? .95 : .45;
        // La trayectoria y la copa se encienden juntas. No depender solo del color.
        const vis = !!pr && pr.t;
        if (compas && !p.cpu && st._fzGo) {
          // El aro del mando sigue el error de la parábola. Durante el
          // vuelo no se pide otro toque y se muestra el resultado al encajar.
          const cerca = pr && Math.abs(pr.x-c[2]) < 2*c[4];
          const pista = p.s==='sit' ? (p.complete?'¡Serie!':'¡Encajó!') :
            p.s==='fly' ? (p.noCatch?'Vuelve':'En vuelo') :
            hot ? '¡Ya! +'+c[1] : cerca ? 'Casi' : p.fallos>=2 ? 'Más lento' : 'Espera';
          const pulso = pr ? 1-Math.max(0,Math.abs(pr.x-c[2])-c[4])/1.1 : +(p.s==='sit');
          compas(i,pista,p.s==='sit'?'acierto':hot?'toca':'espera',Math.max(0,pulso));
        }
        if (!p.cpu && p.caliente !== hot) {
          p.caliente = hot;
          if (hot && st._fzGo) tg.set(i, '<b>' + p.pts + '</b> <small>¡Ya! +' + c[1] + '</small>');
          else show(i);
        }
        tg.cara?.(i,S0.pl[i],p.s==='sit'?p.complete?'triunfo':'alegria':
          p.s==='fly'&&p.noCatch&&p.fallos?'pena':hot||p.s==='fly'?'atento':'reposo');
        p.dots.forEach((d, k) => { d.visible = vis; if (!vis) return; const tt = pr.t * (k + 1) / (p.dots.length + 1); d.position.set(pr.bx + pr.vx0 * tt, pr.by + VY0 * tt - GR * tt * tt / 2, ZF * (1 - tt / pr.t)); d.scale.setScalar(.6 + k / p.dots.length * .8 + (hot ? .48 : 0)); });
        tg.guia?.(i,pr ? .5+(pr.x-c[2])/3 : null,.5-c[4]/3,.5+c[4]/3);
        p.end.visible = vis; if (vis) { p.end.position.set(pr.x, yLand(p) - R * .3, 0); p.end.material.color.setHex(hot ? 0x3dff6a : col(i)); } }); tg.place(); };
    step(0, 0); const pre = setInterval(() => !window.kPause?.paused && step(0, .016), 16); // ya se mece durante la cuenta regresiva
    const off = C.pads(S0.pl, 'tap', tap);
    compas = G.FZ_COMPAS?.(S0.pl);
    await sleep(60); fit(); await C.countdown(); clearInterval(pre); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(Math.min(D,t));
      if (t>=D && st._fzGo) {
        st._fzGo=false;
        P.forEach((p,i)=>compas?.(i,p.s==='fly' && !p.noCatch?'En vuelo':'Fin','espera',0));
      }
      // Un lanzamiento válido antes del cero puede completar la parábola.
      // Sin nuevas entradas, tampoco se sortean tiros tardíos de la CPU.
      step(t, Math.min(dt, .05));
      return t >= D && !P.some(p => p.s === 'fly' && !p.noCatch); });
    st._fzGo = false; off(); ck.rm();
    P.forEach((p,i) => { p.dots.forEach(d => d.visible = false); p.end.visible = p.ring.visible = false; show(i); });
    tg.place();
    await C.banner('¡Tiempo!', 900);
    const order = F.rankBy(n, i => P[i].pts * 1000 + (P[i].series || 0) * 3 + P[i].lv);
    // El último acierto se queda en su copa. Si llegó el final en pleno
    // vuelo, la bola vuelve al reposo pasando por delante del kendama.
    const desde = P.map(p => ({
      angulo: Math.atan2(p.pos.x, piv.y - p.pos.y),
      radio: Math.hypot(p.pos.x, piv.y - p.pos.y),
      y: p.ken.position.y, z: p.pos.z
    }));
    const eje = V3(0,1,0), v = V3(), ancla = V3();
    const recoger = k => P.forEach((p,i) => {
      const a = desde[i];
      p.ken.position.y = a.y + (KY - a.y) * k;
      p.ball.scale.setScalar(1);
      if (p.s !== 'sit') {
        const th = a.angulo * (1-k) * Math.cos(Math.PI*k);
        const r = a.radio + (L - a.radio) * k;
        p.ball.position.set(Math.sin(th) * r, piv.y - Math.cos(th) * r, a.z + (ZF-a.z)*k + .14*Math.sin(Math.PI*k));
        p.ball.rotation.z = -p.ball.position.x * 1.5;
      }
      ancla.set(0, p.ken.position.y + PIV, ZF);
      v.subVectors(p.ball.position, ancla);
      p.str.position.copy(ancla).addScaledVector(v, .5);
      p.str.scale.y = Math.max(.01, v.length());
      p.str.quaternion.setFromUnitVectors(eje, v.normalize());
    });
    if (order.sc[0] > 0) C.sfx.fan();
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', espacio: .37, elevacion: .22, recoger, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };

// estilo del marcador: puntos + 3 lucecitas (copa grande, chica, punta)
const css = document.createElement('style'); css.textContent = `.fz-tag.fz-kdt{background:#182443;color:#fff5cd;display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:15px}.fz-tag.fz-kdt span{display:flex;gap:3px}.fz-tag.fz-kdt i{width:8px;height:8px;border-radius:50%;background:#ffffff44;display:block}.fz-tag.fz-kdt i.ok{background:#ffda60;box-shadow:0 0 5px #ffd36e}.fz-tag.fz-kdt i.on{background:#3dff6a;box-shadow:0 0 0 2px #1a9a3a}`;
document.head.appendChild(css);
})();
