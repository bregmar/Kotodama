// Kotodama: tablero de noche «Kasuga Taisha · Noche de las linternas» (pedido de Mario 2026-12-18).
// El santuario de Kasuga en Nara tiene unas 3000 linternas: piedra a lo largo del camino entre los cedros y bronce colgadas
// en los corredores bermellón. Dos veces al año se encienden todas (Mantōrō). Aquí es siempre esa noche.
// Mecánica única: el CHŌCHIN-OBAKE, la linterna fantasma de un ojo y lengua larga, persigue cada ronda a quien va ganando
// y le come fichas. Las 3 GRANDES LINTERNAS del camino lo espantan: quien cae ahí la enciende con su color, gana fichas,
// y el fantasma no puede pasar por linternas encendidas. Si caes justo donde está el fantasma, ¡le das un susto tú!
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t;
const OB_STEPS = 4, OB_EAT = 4, LIT_F = 3, BOO_F = 5;

const BOARD = { id: 'kasuga', n: 'Kasuga Taisha de noche', city: 'Nara · las 3000 linternas', kanji: '春日大社', emb: '灯', diff: 3, nophoto: true, night: true, map: 'img/fiesta/maps/kasuga.webp',
  sky: ['#070b24', '#17214e', '#2a2c5a'], ground: 0x2f4a3a, accent: 0xff9a3a,
  d: 'La noche del Mantōrō: miles de linternas encendidas entre cedros gigantes. Un chōchin-obake, la linterna fantasma, despierta al terminar la primera ronda, persigue a quien va ganando (4 casillas por ronda) y le come fichas.',
  rules: ['Mecánica: desde el final de la ronda 1, la linterna fantasma avanza 4 casillas por ronda hacia el que va ganando y le come fichas', 'Si van empatados, el fantasma espera', 'Las 3 grandes linternas la espantan y no la dejan pasar', 'Si caes donde está el fantasma, le das un susto y te regala fichas'],
  dato: 'El santuario Kasuga Taisha tiene unas 3000 linternas de piedra y bronce, regaladas por fieles durante más de mil años. En febrero y agosto las encienden todas la misma noche.' };
G.FZ_BOARDS.push(BOARD);
// se abre al ganar Chureito (mismo rango que Katsuō-ji): no cambia el orden de los tableros que ya están
{ const r0 = G.FZ_RANK; G.FZ_RANK = (bi) => { const B = G.FZ_BOARDS[bi]; if (B && B.id === 'kasuga') return 2; return r0 ? r0(bi) : bi; }; }

// ---------- trazado ----------
const layout = () => { const X = G.FZ_S2, g = X.graph(); X.seed(97); const blob = X.blob, pat = X.pat;
  const w = { path: 'kasuga', gw: 86, gd: 68,
    mood: { sky: ['#050822', '#121a46', '#2c2a5c'], sun: 0xa8bcff, sunI: 1.1, hemi: ['#8c98d8', '#3a2a2a'], hemiI: .95, fill: 0xffb070, fillI: .55, fog: ['#101634', 34, 140], exp: 1.18, glow: [.72, .34], sunPos: [-14, 22, -8], sunGlow: 'rgba(210,225,255,.9)', cloud: 'rgba(120,130,190,.18)', grade: 'radial-gradient(ellipse at 50% 60%, rgba(255,150,60,.10), rgba(0,0,0,0) 60%)' },
    wcol: { deep: 0x040a1e, shallow: 0x1a2e4a, sky: 0x2a3060 }, sea: 0x0a1a3a, seaTex: '#0c1f44', seaFx: { deep: 0x020818, shallow: 0x123a5a, sky: 0x1a2a5a, op: .95 },
    grass: 0x3a6a44, rock: 0x6a6a72, bed: 0x1a2a3a, water: '#1a3a6a', wall: 0x5a564e, deck: .4,
    island: blob(0, -1, 33, 26, .06, 2.3),
    terr: [{ b: blob(0, -19.5, 13, 5.2, .08, 1.2), h: 1.4 }],
    ponds: [{ b: blob(15.5, 6.5, 4.6, 3, .12, .9), bed: -1.1, lvl: -.3 }],
    rivers: [] };
  // circuito: salida al sur (Ichi-no-torii), sube por el este (Tobihino), corredores al norte, baja por el bosque de linternas al oeste
  const L = g.loop([[0, 15.6], [9, 15.2], [17, 12.8], [23.4, 6.5], [25.2, -1.5], [22.8, -9.5], [16.5, -14.8], [8.5, -16.2], [0, -15.4], [-8.5, -16.2], [-16.5, -14.8], [-22.8, -9.5], [-25.2, -1.5], [-23.4, 6.5], [-17, 12.8], [-9, 15.2]], 40, pat('bbebrbbibsbbebrbbbibrbebbrbsbbebrbibbebb'));
  const nr = (x, z) => g.near(L, x, z); g.N[L[0]].k = 'start'; const sh = nr(0, -15.4); g.N[sh].k = 'shrine';
  // A: sandō central de linternas de piedra (directo al santuario, peaje 5)
  const jA = nr(9, 15.2); const a = g.branch(jA, nr(-8.5, -16.2), [[6.2, 10.6], [3.6, 6], [1.8, 1.2], [.6, -3.6], [-1.4, -8.2], [-4.6, -12]], pat('bebrbi')); g.N[a[0]].cost = 5;
  // B: corredor por el prado de Tobihino (venados dormidos) y el estanque
  const jB = nr(23.4, 6.5); g.branch(jB, nr(16.5, -14.8), [[18.6, 3.4], [12.6, 1.6], [9.6, -3.6], [11.4, -9.2]], pat('rbeb'));
  // C: senda del bosque de cedros por el oeste
  const jC = nr(-23.4, 6.5); g.branch(jC, nr(-9, 15.2), [[-19, 9.6], [-14.6, 6.6], [-12.4, 10.8]], pat('bib'));
  return X.finalize('kasuga', g, w, { start: L[0], shrine: sh }); };

// ---------- piezas ----------
const PATH = { step: .5, piece: (M, x, y, z, ry) => { const X = G.FZ_S2; M.add('box', x, y - .03, z, 1.7, .08, .52, X.pick([0x8f8778, 0x9a9282, 0x857e70]), ry); M.add('box', x, y + .012, z, .6, .06, .42, X.pick([0xb8ad98, 0xc2b8a2, 0xaea490]), ry + X.sR(-.06, .06)); },
  side: (M, x, y, z) => { const X = G.FZ_S2; M.add('ico', x, y - .02, z, X.sR(.2, .3), X.sR(.1, .18), X.sR(.2, .3), X.pick([0x5a7a3a, 0x4a6a32, 0x6a6a62]), X.sR(0, 6)); }, sideP: .6, stair: 0x6a6458, stairTop: 0x8a8272 };
const canvasTex = (w, h, draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; return t; };
// textura de resplandor suave (sprites sin textura se ven como cuadros)
let GLT = null; const GL = () => GLT || (GLT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
// linterna de piedra de Kasuga (kasuga-dōrō): base hexagonal, poste, caja de fuego con ventanitas, techo con musgo
const stoneLantern = (B, x, y, z, s = 1, ry = 0) => { const X = G.FZ_S2, st = X.pick([0x8a857a, 0x958f82, 0x7e796e]), moss = X.pick([0x3f5d2a, 0x4a6a30, 0x38502a]);
  B.add('cyl6', x, y + .12 * s, z, .7 * s, .24 * s, .7 * s, st, ry); B.add('cyl', x, y + .75 * s, z, .2 * s, 1.1 * s, .2 * s, st, ry); B.add('cyl6', x, y + 1.38 * s, z, .56 * s, .14 * s, .56 * s, st, ry);
  (B.fire || B).add('cyl6', x, y + 1.66 * s, z, .46 * s, .4 * s, .46 * s, 0xffb860, ry); B.add('cone', x, y + 2.05 * s, z, .9 * s, .42 * s, .9 * s, st, ry + .26); B.add('cone', x, y + 2.03 * s, z, .92 * s, .12 * s, .92 * s, moss, ry + .26); B.add('sph', x, y + 2.35 * s, z, .2 * s, .26 * s, .2 * s, st); };
// linterna de bronce colgante (tsuri-dōrō) de los corredores
const bronze = (B, x, y, z, s = 1) => { B.add('cyl', x, y + .55 * s, z, .03 * s, .5 * s, .03 * s, 0x3a3020); B.add('cone', x, y + .26 * s, z, .55 * s, .22 * s, .55 * s, 0x6a5a2a); (B.fire || B).add('cyl6', x, y, z, .38 * s, .34 * s, .38 * s, 0xffb860); B.add('cyl6', x, y - .2 * s, z, .42 * s, .06 * s, .42 * s, 0x6a5a2a); B.add('sph', x, y + .42 * s, z, .08 * s, .1 * s, .08 * s, 0xc9a032); };
// santuario principal: honden bermellón con paredes blancas, ventanas verdes y techo de corteza de ciprés
const honden = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(); B.fire = FX2.B(); const red = 0xe0381e, white = 0xf6efe0, green = 0x2f8a5a, roof = 0x5a3a26;
  FX2.podium(B, 13, 6.4, .5, { col: 0x8a8478 });
  // corredor (kairō) a lo ancho con columnas rojas y linternas de bronce colgando entre ellas
  for (let k = 0; k <= 12; k++) { const x = -6 + k; [-1.3, 1.3].forEach(z => B.add('cyl', x, 1.55, z, .22, 2.1, .22, red)); if (k < 12) bronze(B, x + .5, 1.9, 1.3, .9); }
  B.add('box', 0, 2.65, 1.3, 12.6, .16, .2, red).add('box', 0, 2.65, -1.3, 12.6, .16, .2, red); B.add('box', 0, 1.5, -1.3, 12.2, 1.9, .12, white);
  for (let k = 0; k < 12; k++) B.add('box', -5.5 + k, 1.55, -1.24, .5, .9, .04, green);
  FX2.roof(B, 0, 2.72, 0, 13.6, 3.6, 1.05, { col: roof, lift: .2, ridge: 1.2 });
  // chūmon (puerta central) más alta en medio del corredor
  [-1.3, 1.3].forEach(x => [-1.5, 1.5].forEach(z => B.add('cyl', x, 2.1, z, .3, 3.2, .3, red))); B.add('box', 0, 3.6, 1.5, 3.2, .2, .26, red).add('box', 0, 2.9, 1.5, 3, .14, .2, red);
  FX2.roof(B, 0, 3.7, 0, 4.8, 4.4, 1.7, { col: roof, lift: .3, ridge: 1 });
  const g = new TH.Group(); g.add(B.mesh({ noise: .04 })); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(new TH.Mesh(B.fire.geometry(), new TH.MeshBasicMaterial({ vertexColors: true }))); return g; };
// torii de piedra / bermellón
const torii = (B, x, y, z, ry, s = 1, col = 0xe0381e) => { [-1, 1].forEach(sd => B.add('cyl', x + Math.cos(ry) * sd * 1.2 * s, y + 1.5 * s, z - Math.sin(ry) * sd * 1.2 * s, .22 * s, 3 * s, .22 * s, col));
  B.add('box', x, y + 3.05 * s, z, 3.4 * s, .22 * s, .3 * s, 0x1e1a18, ry); B.add('box', x, y + 2.55 * s, z, 2.9 * s, .16 * s, .2 * s, col, ry); };

// ---------- el chōchin-obake (linterna fantasma) ----------
const OB_C = { paper: ['#ffcf7a', '#ffe7a8', '#ffb850'], kanji: '祭', ink: 'rgba(200,30,20,.85)', em: 0xffa040, fire: [0x7ad8ff, 0x4a8cff] };
// el cobrador del peaje: farol fantasma morado con el kanji 関 (seki, puesto de control)
const OB_TOLL = { paper: ['#c9a6ff', '#efe0ff', '#a77aff'], kanji: '関', ink: 'rgba(60,10,110,.9)', em: 0xb070ff, fire: [0xd08aff, 0x8a5aff] };
const obakeTex = (c = OB_C) => canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c.paper[0]); gr.addColorStop(.5, c.paper[1]); gr.addColorStop(1, c.paper[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,60,20,.55)'; g.lineWidth = 5; for (let y = 14; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .05 + y) * 1.5); g.stroke(); }
  // papel rasgado y remendado
  g.fillStyle = 'rgba(90,40,10,.35)'; g.beginPath(); g.moveTo(380, 40); g.lineTo(420, 70); g.lineTo(400, 110); g.lineTo(436, 150); g.lineTo(410, 156); g.lineTo(378, 112); g.lineTo(396, 74); g.closePath(); g.fill();
  g.fillStyle = c.ink; g.font = '900 110px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.kanji, 120, 130); });
// lengua de una pieza (tubo aplanado sobre una curva que se rehace cada cuadro): raíz oscura, punta rosada, surco central y brillo
let SHT = null; const shineTex = (TH) => SHT || (SHT = canvasTex(32, 128, (g, w, h) => { const gr = g.createRadialGradient(16, 64, 0, 16, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(.25, 1); g.translate(48, 0); g.fillStyle = gr; g.fillRect(-64, 0, 128, 128); }));
const mkTongue = (TH) => { const NS = 26, NR = 20, L = .6, n = (NS + 1) * NR, idx = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR, c = a + NR, d = b + NR; idx.push(a, c, b, b, c, d); }
  // tapa de la punta (abanico al último anillo)
  const tip = n; const pos2 = new Float32Array((n + 1) * 3), col2 = new Float32Array((n + 1) * 3);
  for (let j = 0; j < NR; j++) idx.push(NS * NR + j, NS * NR + (j + 1) % NR, tip);
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos2, 3)); geo.setIndex(idx); const P2 = geo.attributes.position.array;
  const cR = new TH.Color(0xa8102c), cT = new TH.Color(0xff6a86), cG = new TH.Color(0x9a0a26), cU = new TH.Color(0x8a1024), tmp = new TH.Color();
  // ancho y grosor a lo largo (s de 0 a 1): sale angosta de la boca, se ensancha y termina en punta redonda
  const W = (s) => .075 + .06 * Math.sin(Math.min(1, s / .72) * Math.PI * .5), H = (s) => .03 + .006 * s, cap = (s) => s > .78 ? Math.sqrt(Math.max(0, 1 - ((s - .78) / .22) ** 2)) : 1;
  for (let i = 0; i <= NS; i++) { const s = i / NS; for (let j = 0; j < NR; j++) { const a = j / NR * Math.PI * 2, up = Math.sin(a), k = (i * NR + j) * 3;
    tmp.copy(cR).lerp(cT, Math.min(1, s * 1.25)); if (up < 0) tmp.lerp(cU, -up * .45); else tmp.lerp(cG, Math.exp(-((Math.cos(a) / .3) ** 2)) * up * .9);
    col2[k] = tmp.r; col2[k + 1] = tmp.g; col2[k + 2] = tmp.b; } }
  tmp.copy(cT).offsetHSL(0, 0, .04); col2[tip * 3] = tmp.r; col2[tip * 3 + 1] = tmp.g; col2[tip * 3 + 2] = tmp.b; geo.setAttribute('color', new TH.Float32BufferAttribute(col2, 3));
  const mat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .2, metalness: 0, emissive: 0x6a0c1e, emissiveIntensity: 1 });
  const m = new TH.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; const g = new TH.Group(); g.add(m);
  // brillo húmedo anime: una franja blanca suave sobre el lomo
  const shine = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: shineTex(TH), color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); g.add(shine);
  const P = [], T3 = [], tv = new TH.Vector3(), side = new TH.Vector3(), nrm = new TH.Vector3(), X = new TH.Vector3(1, 0, 0), e = new TH.Vector3(), sn = new TH.Vector3(), ss = new TH.Vector3(), mx = new TH.Matrix4();
  for (let i = 0; i <= NS; i++) { P.push(new TH.Vector3()); T3.push(new TH.Vector3()); }
  g.userData.tick = (t, mood) => { const sc = mood === 'scared' ? .6 : 1, wag = Math.sin(t * 3.1) * .32, lol = Math.sin(t * 5.2);
    // espina: sale hacia delante, cae colgando y la punta se enrosca hacia fuera; se mece a los lados y ondula
    let p = P[0].set(0, 0, 0); for (let i = 0; i <= NS; i++) { const s = i / NS;
      let al = .45 + 1.25 * Math.min(1, s / .55) - (s > .62 ? ((s - .62) / .38) ** 1.5 * 1.6 : 0) + Math.sin(t * 5 - s * 5) * .14 * s; al += lol * .06;
      const be = wag * s + Math.sin(t * 4.3 - s * 4) * .12 * s;
      T3[i].set(Math.sin(be), -Math.sin(al) * Math.cos(be), Math.cos(al) * Math.cos(be)).normalize();
      if (i) P[i].copy(P[i - 1]).addScaledVector(T3[i - 1], L * sc / NS); }
    for (let i = 0; i <= NS; i++) { const s = i / NS, w = W(s) * cap(s), h = H(s) * Math.max(.25, cap(s)); tv.copy(T3[i]);
      nrm.crossVectors(tv, X).normalize(); side.crossVectors(nrm, tv).normalize();
      for (let j = 0; j < NR; j++) { const a = j / NR * Math.PI * 2, cx = Math.cos(a), up = Math.sin(a), k = (i * NR + j) * 3;
        const hy = up * h * (up > 0 ? 1 - .9 * Math.exp(-((cx / .3) ** 2)) : 1); // surco del centro, arriba
        P2[k] = P[i].x + side.x * cx * w + nrm.x * hy; P2[k + 1] = P[i].y + side.y * cx * w + nrm.y * hy; P2[k + 2] = P[i].z + side.z * cx * w + nrm.z * hy; } }
    e.copy(P[NS]).addScaledVector(T3[NS], .012); P2[tip * 3] = e.x; P2[tip * 3 + 1] = e.y; P2[tip * 3 + 2] = e.z;
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    // brillo: sobre el lomo, a media lengua, mirando hacia fuera
    const si = Math.round(NS * .5); sn.crossVectors(T3[si], X).normalize(); ss.crossVectors(sn, T3[si]).normalize();
    shine.position.copy(P[si]).addScaledVector(sn, H(.5) * .8 + .004).addScaledVector(ss, W(.5) * .42);
    tv.copy(T3[si]).negate(); shine.quaternion.setFromRotationMatrix(mx.makeBasis(ss, tv, sn)); shine.scale.set(.05, .2 * sc, 1); };
  g.userData.tick(0, ''); return g; };
const obake = (c = OB_C) => { const TH = T(), g = new TH.Group(), body = new TH.Group(); g.add(body); const tex = obakeTex(c);
  // cuerpo: linterna de papel (perfil torneado), con luz que late por dentro
  const prof = []; for (let k = 0; k <= 16; k++) { const t = k / 16, y = -.75 + t * 1.5; prof.push(new TH.Vector2(.25 + Math.sin(t * Math.PI) * .52, y)); }
  const lan = new TH.Mesh(G.FZ_MECA.util.lathe(prof, 32), new TH.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: c.em, emissiveIntensity: 1.1, roughness: .8, side: 2 })); lan.rotation.y = Math.PI; body.add(lan); g.userData.mat = lan.material;
  [-.78, .78].forEach(y => { const c = new TH.Mesh(new TH.CylinderGeometry(.3, .3, .1, 20), new TH.MeshStandardMaterial({ color: 0x1a1412, roughness: .5 })); c.position.y = y; body.add(c); });
  const hook = new TH.Mesh(new TH.TorusGeometry(.1, .025, 6, 14), new TH.MeshStandardMaterial({ color: 0x1a1412 })); hook.position.y = .95; body.add(hook);
  // un ojo enorme, cejas, boca rasgada y lengua larga roja
  const eyeW = new TH.Mesh(new TH.SphereGeometry(.24, 22, 16), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .3 })); eyeW.scale.set(1, 1, .5); eyeW.position.set(0, .28, .7); body.add(eyeW);
  const pup = new TH.Mesh(new TH.SphereGeometry(.11, 16, 12), new TH.MeshStandardMaterial({ color: 0x120a08, roughness: .2 })); pup.position.set(0, .26, .8); body.add(pup); g.userData.pup = pup;
  const hl = new TH.Mesh(new TH.SphereGeometry(.035, 8, 6), new TH.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(.04, .3, .9); body.add(hl);
  const mouth = new TH.Mesh(new TH.SphereGeometry(.34, 20, 12, 0, Math.PI * 2, 0, Math.PI * .5), new TH.MeshStandardMaterial({ color: 0x3a0a08, roughness: .8, side: 2 })); mouth.rotation.x = Math.PI; mouth.scale.set(1, .55, .4); mouth.position.set(0, -.22, .62); body.add(mouth);
  [-1, 1].forEach(x => { const t = new TH.Mesh(new TH.ConeGeometry(.05, .12, 6), new TH.MeshStandardMaterial({ color: 0xffffff })); t.rotation.x = Math.PI; t.position.set(x * .14, -.24, .74); body.add(t); });
  // lengua anime: una sola pieza lisa, ancha y plana, con surco al centro, punta redonda que se enrosca y brillo húmedo
  const tongue = mkTongue(TH); tongue.position.set(0, -.3, .66); body.add(tongue);
  // brazos de humo y fuego fatuo alrededor
  const fs = []; for (let k = 0; k < 4; k++) { const f = new TH.Sprite(new TH.SpriteMaterial({ map: GL(), color: k % 2 ? c.fire[0] : c.fire[1], transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); f.scale.set(.5, .7, 1); g.add(f); fs.push(f); }
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: GL(), color: c.em, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .55 })); glow.scale.set(4.5, 4.5, 1); g.add(glow); g.userData.glow = glow; g.userData.fs = fs;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData.tick = (t, mood) => { body.position.y = 1.6 + Math.sin(t * 2.1) * .18; body.rotation.z = Math.sin(t * 1.3) * .08; body.rotation.y = Math.sin(t * .7) * .25;
    tongue.userData.tick(t, mood);
    pup.position.x = Math.sin(t * .9) * .07; lan.material.emissiveIntensity = (mood === 'scared' ? .5 : 1) + Math.sin(t * 9) * .12 + Math.sin(t * 23) * .06;
    fs.forEach((f, k) => { const a = t * 1.7 + k / 4 * 6.28; f.position.set(Math.cos(a) * 1.1, 1.6 + Math.sin(t * 3 + k) * .3, Math.sin(a) * 1.1); f.material.opacity = .5 + Math.sin(t * 6 + k) * .3; }); glow.position.y = 1.6; glow.material.opacity = .45 + Math.sin(t * 9) * .08; };
  return g; };

// ---------- gran linterna de la casilla (se enciende con el color del jugador) ----------
const bigLantern = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), st = 0x8f897c;
  B.add('cyl6', 0, .2, 0, 1.3, .4, 1.3, st).add('cyl6', 0, .5, 0, 1, .2, 1, st).add('cyl', 0, 1.4, 0, .36, 1.8, .36, st).add('cyl6', 0, 2.4, 0, 1.1, .22, 1.1, st);
  B.add('cone', 0, 3.55, 0, 1.9, .8, 1.9, st, .26).add('cone', 0, 3.52, 0, 1.95, .22, 1.95, 0x3f5d2a, .26).add('sph', 0, 4.05, 0, .38, .5, .38, st);
  const g = new TH.Group(); g.add(B.mesh({ noise: .05 }));
  const fire = new TH.Mesh(new TH.CylinderGeometry(.62, .62, .78, 6), new TH.MeshStandardMaterial({ color: 0x3a3430, emissive: 0x000000, roughness: .7 })); fire.position.y = 2.9; g.add(fire);
  const fl = new TH.Sprite(new TH.SpriteMaterial({ map: GL(), color: 0xffffff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); fl.scale.set(5, 5, 1); fl.position.y = 2.9; g.add(fl);
  g.userData = { fire, fl }; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const COLS = ['#ff5a5a', '#3d8bff', '#3cc47c', '#ffb21a'];

// ---------- decoración ----------
const decor = (st, S, B) => { const TH = T(), X = G.FZ_S2, FX2 = G.FZ_FX2, s = st.s, w = X.W.kasuga, H = (x, z) => X.H(w, x, z), N = S.nodes; X.seed(977);
  X.swapTemple(S, honden()); X.placeTemple(S, w, 0, -21.2, 0);
  X.life(st, S, w, { area: [-30, 30, -23, 23], grass: 4200, flowers: 60, gcols: [0x2f5a3a, 0x3a6a44, 0x2a5034, 0x46704a], fcols: [0xbfc8ff, 0xffffff], bf: 0, birds: 0 });
  const R = X.Merge(), LB = FX2.B(), lit = []; LB.fire = FX2.B();
  // cientos de linternas de piedra a ambos lados de todos los caminos
  N.forEach((n, ni) => n.nx.forEach(bi => { const m = N[bi], dx = m.x - n.x, dz = m.z - n.z, L = Math.hypot(dx, dz) || 1; if (n.br || m.br) return;
    for (let d = .7; d < L - .5; d += 1.35) [-1, 1].forEach(sd => { const x = n.x + dx * d / L - dz / L * 1.9 * sd, z = n.z + dz * d / L + dx / L * 1.9 * sd; if (N.some(q => Math.hypot(q.x - x, q.z - z) < 1.7)) return; if (!X.clear(w, N, x, z, 1.6, 1.3)) return; const y = H(x, z), sc = X.sR(.8, 1); stoneLantern(LB, x, y, z, sc, X.sR(0, 1)); lit.push([x, y + 1.66 * sc, z]); }); }));
  // bosque de linternas fuera del camino (filas como en el sandō de verdad)
  X.scatter(st, S, w, (x, z) => { const y = H(x, z), sc = X.sR(.75, 1.05); stoneLantern(LB, x, y, z, sc, X.sR(0, 1)); lit.push([x, y + 1.66 * sc, z]); return 1; }, 70, [-31, 31, -23, 23], { rn: 1.8, re: 1.5, tr: 3 });
  s.add(LB.mesh({ noise: .05 })); s.add(new TH.Mesh(LB.fire.geometry(), new TH.MeshBasicMaterial({ vertexColors: true })));
  // corredor colgante al norte del santuario: las linternas de bronce brillan
  const tp = S.templeObj.position; for (let k = 0; k < 12; k++) lit.push([tp.x - 5.5 + k, tp.y + 2.4, tp.z + 1.3]);
  // fuegos: un Points con brillo cálido + charcos de luz en el suelo (InstancedMesh de discos aditivos)
  { const pos = new Float32Array(lit.length * 3); lit.forEach((p, k) => pos.set(p, k * 3)); const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pm = new TH.PointsMaterial({ map: st.glow, color: 0xffa648, size: 1.9, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .9, sizeAttenuation: true }); const pts = new TH.Points(gg, pm); pts.frustumCulled = false; s.add(pts);
    const pool = new TH.InstancedMesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: st.glow, color: 0xff8a2a, transparent: true, opacity: .2, depthWrite: false, blending: TH.AdditiveBlending, fog: false }), lit.length); const o = new TH.Object3D();
    lit.forEach(([x, y, z], k) => { o.position.set(x, H(x, z) + .06, z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.setScalar(3); o.updateMatrix(); pool.setMatrixAt(k, o.matrix); }); pool.instanceMatrix.needsUpdate = true; pool.renderOrder = 3; s.add(pool);
    st.upd.push((t) => { pm.opacity = .85 + Math.sin(t * 7) * .05 + Math.sin(t * 13.3) * .04; pool.material.opacity = .18 + Math.sin(t * 5) * .02; }); }
  // torii de entrada y torii del sandō
  { const n0 = N[S.startAt]; torii(R, n0.x, H(n0.x, n0.z + 3.4), n0.z + 3.4, 0, 1.25); torii(R, 3.8, H(3.8, 8.4), 8.4, .5, 1.1); }
  // cedros gigantes (bosque primigenio del monte Kasuga) y arces
  X.scatter(st, S, w, () => { const c = FX2.cedar ? FX2.cedar(0x1e4a32) : X.pine2(1.6); c.scale.setScalar(X.sR(1.1, 1.5)); return c; }, 18, [-33, 33, -25, 25], { tr: 6, test: (x, z) => X.bD(w.island, x, z) < 6 || z < -14 });
  X.scatter(st, S, w, () => X.maple(X.sR(1, 1.4), [0xb8301c, 0xd0461c, 0x9a2416]), 12, [-30, 30, -22, 22], { tr: 7 });
  X.scatter(st, S, w, (x, z) => { X.rocks(R, x, H(x, z), z, X.sR(.5, 1), 0x5a5a5e); return 1; }, 20, [-31, 31, -24, 24], { tr: 5 });
  X.scatter(st, S, w, (x, z) => { X.bush(R, x, H(x, z), z, X.sR(.8, 1.2), 0x2a5a34); return 1; }, 26, [-31, 31, -24, 24], { tr: 5 });
  s.add(R.mesh());
  X.lilies && X.lilies(R, 15.5, 6.5, 3.4, -.3, 8);
  // venados dormidos en el prado (si el modelo está)
  if (G.FZ_CIERVO) G.FZ_CIERVO.load().then(cv => { if (!cv || !S.st) return; [[13.6, -1.4], [7.2, -6.2], [-14, 2]].forEach(([x, z], k) => { if (!X.clear(w, N, x, z, 1.6, 1.2)) return; const D = G.FZ_CIERVO.make({ s: k ? 1.1 : 1.35 }); if (!D) return; D.g.position.set(x, H(x, z), z); D.g.rotation.y = rnd(0, 6); D.tgt.bow = .9; D.ctl = 1; s.add(D.g); }); });
  // cielo: estrellas, luna llena y luciérnagas
  { const n = 900, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const a = rnd(0, 6.28), e = rnd(.08, 1.3), r = 260; pos[k * 3] = Math.cos(a) * Math.cos(e) * r; pos[k * 3 + 1] = Math.sin(e) * r; pos[k * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
    const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const sm = new TH.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .85, fog: false, depthWrite: false }); const stars = new TH.Points(gg, sm); stars.frustumCulled = false; s.add(stars);
    const moon = new TH.Sprite(new TH.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(.42, 'rgba(255,246,214,1)'); gr.addColorStop(.46, 'rgba(200,210,255,.45)'); gr.addColorStop(1, 'rgba(160,180,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(200,190,160,.35)'; [[110, 100, 14], [150, 140, 20], [120, 150, 9], [96, 132, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }), transparent: true, fog: false, depthWrite: false })); moon.scale.set(46, 46, 1);
    st.upd.push((t) => { stars.position.copy(st.cam.position); moon.position.set(st.cam.position.x - 70, 120, st.cam.position.z - 210); sm.opacity = .7 + Math.sin(t * 1.3) * .1; }); s.add(moon); }
  G.FZ_FX && G.FZ_FX.fireflies(st, 90, [-30, 30, -22, 22], .6, 3.6, 0xb8ff7a);
  X.mountains(s, [0x10182e, 0x161f3a, 0x1e2848], -120);
  // casillas un poco luminosas para leerlas de noche
  S.tiles.forEach(t => { const m = t.top && t.top.material; if (m && m.emissiveIntensity != null) m.emissiveIntensity = Math.max(m.emissiveIntensity, .32); });
};

// ---------- mecánica ----------
const MEC = G.FZ_MECA, U = MEC && MEC.util;
const lanTile = () => MEC.emblem('mec-toro', '#5a2a00', (g, emb) => { emb(() => { g.beginPath(); g.moveTo(60, 92); g.lineTo(196, 92); g.lineTo(128, 40); g.closePath(); g.rect(84, 96, 88, 70); g.rect(112, 166, 32, 54); g.rect(76, 214, 104, 18); }, '#fff4c8', '#ffb050', 14); g.fillStyle = '#ff8a1a'; g.globalAlpha = .9; g.beginPath(); g.ellipse(128, 132, 22, 28, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff6c0'; g.beginPath(); g.ellipse(128, 138, 10, 15, 0, 0, 7); g.fill(); });
// distancia sin dirección (el fantasma flota por los caminos en los dos sentidos) evitando casillas con linterna encendida
const bfs = (S, from, blocked) => { const N = S.nodes, adj = N.map(() => []); N.forEach((n, a) => n.nx.forEach(b => { adj[a].push(b); adj[b].push(a); })); const prev = new Map([[from, -1]]), q = [from]; while (q.length) { const a = q.shift(); for (const b of adj[a]) if (!prev.has(b) && !blocked(b)) { prev.set(b, a); q.push(b); } } return prev; };
const pathTo = (prev, to) => { if (!prev.has(to)) return null; const out = []; let a = to; while (a !== -1 && a != null) { out.unshift(a); a = prev.get(a); } return out; };
const leader = (S) => { const o = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].lan - S.pl[a].lan || S.pl[b].f - S.pl[a].f); if (o.length > 1 && S.pl[o[0]].lan === S.pl[o[1]].lan && S.pl[o[0]].f === S.pl[o[1]].f) return null; return o[0]; }; // null = empate arriba: nadie va ganando
// Mantōrō. Dos hileras escalonadas rodean la lámpara sin tapar su color.
const mantoro = st => {
  const TH = T(), pose = new TH.Object3D();
  const map = canvasTex(128, 128, c => {
    const halo = c.createRadialGradient(64, 60, 10, 64, 60, 60);
    halo.addColorStop(0, '#fff5ac'); halo.addColorStop(.48, '#ff92287a'); halo.addColorStop(1, '#ff781400');
    c.fillStyle = halo; c.fillRect(0, 0, 128, 128);
    c.fillStyle = '#ffd25b'; c.fillRect(62, 82, 4, 21);
    c.fillStyle = '#b82e18'; c.fillRect(50, 29, 28, 62); c.fillRect(60, 96, 8, 10);
    c.beginPath(); c.ellipse(64, 60, 23, 27, 0, 0, 2 * Math.PI); c.clip();
    const silk = c.createRadialGradient(61, 58, 4, 64, 60, 27);
    silk.addColorStop(0, '#ffffdf'); silk.addColorStop(.65, '#ffe171'); silk.addColorStop(1, '#ff5624');
    c.fillStyle = silk; c.fillRect(38, 32, 52, 56);
    c.fillStyle = '#be47164a';
    for (let y = 36; y < 88; y += 6) c.fillRect(38, y, 52, 1.5);
  });
  const lights = new TH.InstancedMesh(new TH.PlaneGeometry(), new TH.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false
  }), 8);
  lights.renderOrder = 4; // después del mar y de los reflejos, respetando la profundidad de la escena
  lights.visible = lights.frustumCulled = false;
  st.s.add(lights);
  let age;
  st.upd.push((t, dt) => {
    if (!lights.visible) return;
    age += dt;
    if (age >= 1.6) { lights.visible = false; return; }
    for (let i = 0; i < lights.count; i++) {
      const row = i >> 1, side = i % 2 ? 1 : -1;
      const u = Math.max(0, Math.min(1, (age - row * .11 - (i % 2) * .06) / 1.21));
      const drift = Math.sin(u * Math.PI);
      pose.position.set(side * (.48 + (.9 + row * .52) * drift), 1.6 + 3 * u, .35 * Math.sin(i + u * 4));
      pose.quaternion.copy(st.cam.quaternion);
      pose.rotateZ(side * .13 * Math.sin(i + u * 6));
      pose.scale.setScalar((1.35 - row * .13) * drift);
      pose.updateMatrix();
      lights.setMatrixAt(i, pose.matrix);
    }
    lights.instanceMatrix.needsUpdate = true;
  });
  return origin => {
    if ((window.KCINE && window.KCINE.off()) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    age = 0; lights.position.copy(origin); lights.visible = true;
  };
};

const DEF = {
  names: { toro: 'Gran linterna' },
  setup(st, S) { const X = S.mecX, N = S.nodes; S.mec.lit = S.mec.lit || {}; X.L = {}; X.mantoro = mantoro(st);
    U.spread(S, 3).forEach(at => { MEC.markTile(S, at, 'toro', 0xff9a3a, lanTile()); const p = U.besideTile(S, at, 2.3, 1.9, 1.5); if (!p) return; const g = bigLantern(); g.position.copy(p); g.scale.setScalar(.82); st.s.add(g); X.L[at] = g; });
    // el fantasma empieza en el punto más lejano de la salida
    if (S.mec.ob == null) { const prev = bfs(S, S.startAt, () => false); let far = S.startAt, fd = -1; N.forEach((n, k) => { const pth = pathTo(prev, k); if (pth && pth.length > fd && n.k !== 'shrine' && n.k !== 'mec') { fd = pth.length; far = k; } }); S.mec.ob = far; }
    const ob = obake(); st.s.add(ob); X.ob = ob; X.mood = ''; const P = U.tilePos(S, S.mec.ob); ob.position.copy(P);
    st.upd.push((t) => { ob.userData.tick(t, X.mood); if (!X.busy) { const li = leader(S), L = li == null ? null : S.pl[li]; if (L && L.obj) ob.rotation.y += (Math.atan2(L.obj.position.x - ob.position.x, L.obj.position.z - ob.position.z) - ob.rotation.y) * .04; }
      Object.entries(X.L).forEach(([at, g], k) => { const who = S.mec.lit[at]; const u = g.userData; if (who == null) { u.fl.material.opacity = 0; u.fire.material.emissive.setHex(0x000000); return; } u.fire.material.emissive.set(COLS[who] || '#ffb050'); u.fire.material.emissiveIntensity = 1.2 + Math.sin(t * 8 + k) * .15; u.fl.material.color.set(COLS[who] || '#ffb050'); u.fl.material.opacity = .75 + Math.sin(t * 9 + k) * .1; }); });
    // el cobrador del peaje: otro farol fantasma flota junto a la puerta de cada atajo con peaje
    X.T = {}; N.forEach((n, at) => { if (!n.cost) return; const p = U.besideTile(S, at, 2.1, 1.7, 1.3) || U.tilePos(S, at); const c = obake(OB_TOLL); c.position.copy(p); c.scale.setScalar(.8); c.rotation.y = Math.atan2(n.x - p.x, n.z - p.z); st.s.add(c); X.T[at] = c; });
    st.upd.push((t) => Object.values(X.T).forEach((c, k) => c.userData.tick(t + k * 1.7, X.tMood)));
    this.refresh(S); },
  tollWho: 'el farol fantasma del peaje',
  // cobra el peaje: la cámara va al cobrador, despierta y las fichas vuelan a su boca
  async toll(i, A, at, cost) { const S = A.S, st = S.st, X = S.mecX, c = X.T && X.T[at], p = S.pl[i]; if (!c) return false; 
    st.look(c.position.clone().setY(c.position.y + 1.2), 7, 3.5); { const cp = st.camT || st.cam.position; c.rotation.y = Math.atan2(cp.x - c.position.x, cp.z - c.position.z); } await A.sleep(400); // de frente a la cámara: se le ve el ojo y la lengua U.tone(300, 0, .5, 'sine', .05, 450); U.bell(740, .25, .4, .05);
    await MEC.card(A, '関所', 'El farol del peaje', `Cobra ${cost} fichas a ${p.name} por pasar por el atajo`, '#b070ff', 1500, 'torii');
    X.tMood = ''; await A.flowF(i, null, cost, { dst: c }); U.tone(520, 0, .25, 'sine', .05, 780); U.tone(780, .15, .3, 'sine', .04, 1040);
    st.burst(c.position.clone().setY(c.position.y + 1.6), ['#d08aff', '#ffffff', '#ffd76a'], 24, { spd: 2, size: .5, g: -1 });
    await A.banner(`<b>¡Pase usted!</b><small>${p.name} pagó ${cost} fichas al farol del peaje</small>`, 1100); A.focus(i); return true; },
  refresh(S) { const X = S.mecX; if (X.ob) X.ob.position.copy(U.tilePos(S, S.mec.ob)); },
  tour(S, P) { const X = S.mecX, k = Object.keys(X.L)[0]; return [
    { t: `Shhh… ¿la ven? Es el <b>chōchin-obake</b>, una linterna fantasma con un solo ojo. Ahora duerme, pero <b>al terminar la primera ronda despierta</b> y persigue a <b>quien va ganando</b>.`, at: X.ob ? X.ob.position.clone().setY(X.ob.position.y + 1.5) : P(S.startAt), d: 7, h: 3.5, act: 'wave' },
    { t: `Su velocidad es siempre la misma: <b>avanza ${OB_STEPS} casillas al empezar cada ronda</b>, ni una más. Si te alcanza, ¡te come ${OB_EAT} fichas! Si todos van empatados, se queda quieto esperando.`, at: X.ob ? X.ob.position.clone().setY(X.ob.position.y + 1.5) : P(S.startAt), d: 7, h: 3.5 },
    ...(() => { const tk = Object.keys(X.T || {})[0]; return tk == null ? [] : [{ t: `Este otro farol, el morado, es el <b>cobrador del peaje</b>. Si en un cruce eliges el atajo, te pregunto primero si quieres pagar, y él te cobra las fichas para dejarte pasar.`, at: X.T[tk].position.clone().setY(X.T[tk].position.y + 1.4), d: 7, h: 3.5 }]; })(),
    { t: `Para protegerse están las <b>grandes linternas</b>. Si caes en una, la enciendes con tu color y ganas ${LIT_F} fichas. El fantasma le tiene miedo a la luz: <b>no puede pasar por linternas encendidas</b> y sale huyendo.`, at: k != null ? P(+k) : P(S.startAt), d: 8, h: 5 },
    { t: `Y si te atreves a caer <b>justo donde está el fantasma</b>… ¡le das un susto tú! Te regala ${BOO_F} fichas y se va volando.`, at: X.ob ? X.ob.position.clone() : P(S.startAt), d: 9, h: 5, act: 'cheer' }]; },
  // flota casilla por casilla (en arco, con estela de fuego fatuo)
  async float(S, A, path, ms = 420) { const st = S.st, X = S.mecX, ob = X.ob; for (let k = 1; k < path.length; k++) { const a = ob.position.clone(), b = U.tilePos(S, path[k]); ob.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); U.tone(420 + k * 40, 0, .18, 'sine', .04, 260);
      await st.tween(ms, (q) => { ob.position.lerpVectors(a, b, q); ob.position.y = lerp(a.y, b.y, q) + Math.sin(q * Math.PI) * .9; st.look(ob.position.clone(), 11, 7); }, (t) => t); st.burst(b.clone().setY(b.y + 1.5), ['#4a8cff', '#9ad8ff'], 10, { spd: 1.5, size: .45, life: 700, g: -1 }); S.mec.ob = path[k]; } },
  async round(A) { const S = A.S, st = S.st, X = S.mecX;
    if ((S.round || 1) < 2) { if (S.rounds > 1) await A.banner(`<b>La linterna fantasma duerme…</b><small>Despierta al terminar esta ronda y avanza ${OB_STEPS} casillas por ronda hacia quien vaya ganando</small>`, 1700); return; }
    const li = leader(S); if (li == null) { X.mood = 'scared'; await A.banner(`<b>La linterna fantasma no sabe a quién perseguir</b><small>Van empatados: se queda quieta esta ronda</small>`, 1600); X.mood = ''; return; }
    X.busy = 1; const tgt = S.pl[li];
    st.look(X.ob.position.clone().setY(X.ob.position.y + 1.2), 8, 4); await A.sleep(500); U.tone(220, 0, .9, 'sine', .06, 330); U.tone(330, .4, .9, 'sine', .05, 220);
    await MEC.card(A, '提灯お化け', '¡La linterna fantasma despierta!', `Persigue a ${tgt.name}, que va ganando · avanza ${OB_STEPS} casillas`, '#ff9a3a', 1600, 'evento');
    const prev = bfs(S, S.mec.ob, (k) => S.mec.lit[k] != null && k !== S.mec.ob), pth = pathTo(prev, tgt.pos);
    if (!pth || pth.length < 2) { X.mood = 'scared'; await A.banner(`<b>El fantasma no encuentra el camino</b><small>Las linternas encendidas le cierran el paso</small>`, 1600); X.mood = ''; X.busy = 0; return; }
    await this.float(S, A, pth.slice(0, OB_STEPS + 1));
    const hit = S.pl.map((p, i) => i).filter(i => S.pl[i].pos === S.mec.ob);
    if (!hit.length) { await A.banner(`<b>El fantasma se acerca…</b><small>Está a ${Math.max(0, pth.length - 1 - OB_STEPS)} casillas de ${tgt.name}</small>`, 1400); X.busy = 0; return; }
    // ¡te atrapó! saca la lengua, se ríe y se come fichas
    U.noise(0, .5, .08, 1800); U.tone(180, 0, .5, 'sawtooth', .05, 520); for (const i of hit) { A.act(S.pl[i].obj, 'fall', 1.6); await A.flowF(i, null, OB_EAT, { dst: X.ob }); }
    await A.banner(`<b>¡Ñam! El fantasma se comió ${OB_EAT} fichas</b><small>${hit.map(i => S.pl[i].name).join(' y ')}</small>`, 1600, 'bad'); X.busy = 0; },
  landAny: 1,
  async land(i, A, n) { const S = A.S, st = S.st, X = S.mecX, p = S.pl[i], at = p.pos;
    if (at === S.mec.ob) { // ¡bu! el jugador asusta al fantasma
      X.busy = 1; X.mood = 'scared'; A.act(p.obj, 'cheer', 1.4); U.bell(880, 0, .3, .07); await MEC.card(A, 'ばあ', '¡Le diste un susto!', `El fantasma le regala ${BOO_F} fichas a ${p.name} y sale volando`, '#3d8bff', 1500, 'estrella');
      await A.flowF(null, i, BOO_F, { src: X.ob }); await this.flee(S, A, i); X.mood = ''; X.busy = 0; return; }
    if (n.mec !== 'toro') return;
    const g = X.L[at]; S.mec.lit[at] = i; if (g) { st.look(g.position.clone().setY(g.position.y + 2.5), 7, 3.5); await A.sleep(300); X.mantoro(g.position); st.burst(g.position.clone().setY(g.position.y + 2.4), [COLS[i], '#ffffff', '#ffd08a'], 40, { spd: 3, size: .6 }); U.bell(659, 0, .5, .07); U.bell(988, .12, .6, .06); }
    await A.banner(`<b>¡${p.name} encendió la gran linterna!</b><small>+${LIT_F} fichas · el fantasma no podrá pasar por aquí</small>`, 1600, 'gold'); A.addF(i, LIT_F);
    if (S.mec.ob !== at) { const d = pathTo(bfs(S, at, () => false), S.mec.ob); if (d && d.length <= 7) { X.busy = 1; X.mood = 'scared'; await A.banner(`<b>¡El fantasma le tiene miedo a la luz!</b><small>Sale huyendo lejos</small>`, 1300); await this.flee(S, A, i); X.mood = ''; X.busy = 0; } } A.focus(i); },
  // huye volando a la casilla más lejana del jugador
  async flee(S, A, i) { const st = S.st, X = S.mecX, ob = X.ob, prev = bfs(S, S.pl[i].pos, () => false); let far = S.mec.ob, fd = -1; S.nodes.forEach((n, k) => { const pth = pathTo(prev, k); if (pth && pth.length > fd && S.mec.lit[k] == null && !S.pl.some(q => q.pos === k)) { fd = pth.length; far = k; } });
    const a = ob.position.clone(), b = U.tilePos(S, far); U.tone(600, 0, .6, 'sine', .05, 1400); await st.tween(1500, (q) => { ob.position.lerpVectors(a, b, q); ob.position.y = lerp(a.y, b.y, q) + Math.sin(q * Math.PI) * 9; ob.rotation.y += .2; st.look(ob.position.clone(), 14, 8); }); S.mec.ob = far; st.burst(b.clone().setY(b.y + 1.5), ['#4a8cff', '#9ad8ff', '#fff'], 24, { spd: 2.5, g: -1 }); }
};

// registrar el tablero (después de fiesta-scene2.js y de fiesta-mecanica.js)
const reg = () => { const X = G.FZ_S2; if (!X || !G.FZ_MECA) return false; X.PATHS.kasuga = PATH; const bi = G.FZ_BOARDS.indexOf(BOARD); G.FZ_LAYOUT[bi] = layout;
  G.FZ_SCENE = G.FZ_SCENE || {}; G.FZ_SCENE.kasuga = { ground: X.buildGround, decor, leaves: [0xb8301c, 0xd0461c, 0xe8b21a] }; G.FZ_MECA.defs.kasuga = DEF; return true; };
if (!reg()) document.addEventListener('DOMContentLoaded', reg);
})();
