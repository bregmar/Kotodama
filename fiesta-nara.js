// Kotodama: tablero secreto «Parque de Nara» (pedido de Mario 2026-12-18).
// En la plaza de salida viven los venados de peluche (img/fiesta/ciervo.glb). En los puntos más lejanos del mapa hay puestos de
// shika senbei: hay que comprar galletas allí y volver a la plaza; el jugador hace la reverencia, el venadito la devuelve, se come
// la galleta y entonces el monje sella el goshuin. Aquí el sello NO cuesta fichas: cuesta llegar con comida para los venados.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const lerp = (a, b, t) => a + (b - a) * t, ease = (k) => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a);
const SENBEI = 6; // fichas que cuesta un paquete de galletas en el puesto

// =====================================================================
// VENADOS DE PELUCHE: un modelo 3D (Meshy) con cuello, cabeza y colita que se mueven en el sombreador
// (reverencia, mirar, ladear la cabeza, pastar, masticar y mover la cola) y brillo de tela de peluche en los bordes.
// =====================================================================
let CV = null, cvP = null;
const loadDeer = () => cvP || (cvP = new Promise(res => { const TH = T(); if (!TH || !TH.GLTFLoader) return res(null); const L = new TH.GLTFLoader(); if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder);
  L.load('img/fiesta/ciervo.glb', (g) => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!m && o.isMesh) m = o; }); if (!m) return res(null);
    // el modelo viene cuantizado (enteros): se pasa a flotantes ya con su escala, así el sombreador trabaja en unidades reales (alto 1, mira a +z)
    const src = m.geometry, geo = new TH.BufferGeometry();
    ['position', 'normal', 'uv'].forEach(k => { const a = src.attributes[k]; if (!a) return; const n = a.count, sz = a.itemSize, arr = new Float32Array(n * sz); for (let i = 0; i < n; i++) for (let c = 0; c < sz; c++) arr[i * sz + c] = a.getComponent(i, c); geo.setAttribute(k, new TH.Float32BufferAttribute(arr, sz)); });
    if (src.index) geo.setIndex(Array.from(src.index.array)); geo.applyMatrix4(m.matrixWorld); geo.computeBoundingSphere();
    const map = m.material && m.material.map; if (map) { map.anisotropy = 4; }
    CV = { geo, map }; res(CV); }, undefined, () => { cvP = null; res(null); }); }));
// sombreador: cabeza (y > .38) gira alrededor del cuello; colita (atrás, a media altura) se mueve de lado
const VS = `
uniform float uBow, uYaw, uTilt, uTail;
mat3 cvRY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 cvRX(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 cvRZ(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
float cvHW(vec3 p){ return smoothstep(.37, .53, p.y); }
float cvTW(vec3 p){ return smoothstep(.205, .245, -p.z) * smoothstep(.32, .38, p.y) * (1. - smoothstep(.52, .58, p.y)); }
mat3 cvHead(float w){ return cvRY(uYaw * w) * cvRX(uBow * w) * cvRZ(uTilt * w); }
const vec3 cvNeck = vec3(0., .43, .01); const vec3 cvTailP = vec3(0., .42, -.2);
`;
const mkMat = (map) => { const TH = T(), u = { uBow: { value: 0 }, uYaw: { value: 0 }, uTilt: { value: 0 }, uTail: { value: 0 } };
  const m = new TH.MeshStandardMaterial({ map, roughness: .95, metalness: 0 }); m.userData.u = u; m.customProgramCacheKey = () => 'ciervo-peluche-1';
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VS)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = cvRY(uTail * cvTW(position)) * (cvHead(cvHW(position)) * vec3(normal));\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed = cvNeck + cvHead(cvHW(position)) * (position - cvNeck);\ntransformed = cvTailP + cvRY(uTail * cvTW(position)) * (transformed - cvTailP);');
    // peluche: los bordes se aclaran como la pelusa de la tela, con un poco de textura de felpa
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float fr = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition)));
        #ifdef USE_MAP
        float nz = fract(sin(dot(floor(vMapUv * 900.), vec2(12.9898, 78.233))) * 43758.5453);
        #else
        float nz = .5;
        #endif
        totalEmissiveRadiance += diffuseColor.rgb * (pow(fr, 2.2) * .5 + .07 + (nz - .5) * .05); }`); };
  return m; };
const DEER = []; // venados vivos del tablero actual
const deer = (o = {}) => { const TH = T(), g = new TH.Group(), m = new TH.Mesh(CV.geo, mkMat(CV.map)); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const D = { g, m, u: m.material.userData.u, s: o.s || 1.3, cur: { bow: 0, yaw: 0, tilt: 0, tail: 0 }, tgt: { bow: 0, yaw: 0, tilt: 0 }, ctl: 0, next: rnd(.5, 3), graze: 0, wag: 0, ph: rnd(0, 9), chew: 0, look: null };
  g.scale.setScalar(D.s); g.userData.deer = D; DEER.push(D); return D; };
// comportamiento: mira alrededor, ladea la cabeza, pasta y mastica, mueve la colita; si alguien trae galletas, lo mira
const tickDeer = (S, t, dt) => { const TH = T(); const v = tickDeer.v || (tickDeer.v = new TH.Vector3());
  DEER.forEach(D => { if (!D.g.parent) return; const c = D.cur, g = D.tgt; D.next -= dt;
    if (!D.ctl) { // vida normal
      let lookYaw = null; if (S && S.pl) { let best = 5.5; S.pl.forEach(p => { if (!p.senbei || !p.obj) return; const d = p.obj.position.distanceTo(D.g.position); if (d < best) { best = d; v.copy(p.obj.position); D.g.worldToLocal(v); lookYaw = Math.atan2(v.x, v.z); } }); }
      if (lookYaw != null) { g.yaw = Math.max(-1, Math.min(1, lookYaw)); g.bow = -.12; g.tilt = Math.sin(t * 1.3 + D.ph) * .18; D.graze = 0; if (D.wag <= 0) D.wag = .8; }
      else if (D.next <= 0) { D.next = rnd(1.8, 4.5); const r = Math.random(); if (r < .3) { D.graze = rnd(2.5, 5); D.next = D.graze + rnd(.5, 1.5); g.bow = rnd(.85, 1.05); g.yaw = rnd(-.25, .25); g.tilt = 0; }
        else { D.graze = 0; g.bow = rnd(-.15, .12); g.yaw = rnd(-.7, .7); g.tilt = Math.random() < .35 ? rnd(-.32, .32) : 0; } if (Math.random() < .45) D.wag = rnd(.6, 1.4); }
      if (D.graze > 0) { D.graze -= dt; if (D.graze <= 0) { g.bow = 0; } } }
    const k = Math.min(1, dt * (D.ctl ? 9 : 3.2)); c.bow += (g.bow - c.bow) * k; c.yaw += (g.yaw - c.yaw) * k; c.tilt += (g.tilt - c.tilt) * k;
    const chew = (D.graze > 0 || D.chew > 0) ? Math.sin(t * 14) * .045 : 0; if (D.chew > 0) D.chew -= dt;
    D.wag -= dt; const tail = D.wag > 0 ? Math.sin(t * 22) * .55 : Math.sin(t * 1.7 + D.ph) * .06;
    D.u.uBow.value = c.bow + chew; D.u.uYaw.value = c.yaw; D.u.uTilt.value = c.tilt; D.u.uTail.value = tail;
    const br = 1 + Math.sin(t * 2.2 + D.ph) * .012; D.g.scale.set(D.s, D.s * br, D.s); }); };
// saltito de venado (pronk): se usa para que el venado se acerque sin patinar
const hop = (st, D, to, ms = 520, h = .55) => { const a = D.g.position.clone(), yA = a.y; return st.tween(ms, (k) => { D.g.position.lerpVectors(a, to, ease(k)); D.g.position.y = lerp(yA, to.y, k) + Math.sin(k * Math.PI) * h; const sq = Math.sin(k * Math.PI); D.g.rotation.x = (k < .5 ? -.25 : .2) * sq; }).then(() => { D.g.rotation.x = 0; }); };
G.FZ_CIERVO = { load: loadDeer, make: (o) => CV ? deer(o) : null, hop, list: DEER };

// =====================================================================
// TABLERO: Parque de Nara (Tōdai-ji, Kōfuku-ji, linternas de Kasuga, estanque Sagi con el Ukimidō y la colina Wakakusa)
// =====================================================================
const BOARD = { id: 'nara', n: 'Parque de Nara', city: 'Nara · Tōdai-ji y los venados', kanji: '東大寺', dato: 'En el parque viven más de mil venados libres, que en Japón se consideran mensajeros de los dioses. Hacen una reverencia para pedir galletas shika senbei, y el Gran Buda del Tōdai-ji mide casi 15 metros.', emb: '鹿', diff: 6, secret: true, feed: true, nophoto: true, lockTxt: 'Gana el Ginkaku-ji',
  sky: ['#4f86d8', '#ffc9a0', '#ffe6c0'], ground: 0x6cc04a, accent: 0xc7863e,
  d: 'Nivel secreto: el gran parque de Nara. Los venados te esperan en la plaza del Gran Buda. Compra galletas shika senbei en los puestos más lejanos del mapa, vuelve y dáselas: el venadito te hace la reverencia y el monje sella tu goshuin sin cobrar fichas.',
  rules: ['El sello no cuesta fichas: llega a la plaza con galletas para los venados', `Las galletas (${SENBEI} fichas) solo se venden en los 3 puestos de shika senbei, en los puntos más lejanos`, 'Cruces: colina Wakakusa, bosque de linternas de Kasuga y el puente del estanque Sagi (peaje 5)', 'Casillas ⭐: los venados te persiguen por tus galletas o se encienden las linternas'],
  bevTxt: 'Casilla ⭐ de Nara: si llevas galletas, los venados te persiguen y corres hacia adelante; si no, un venadito te hace reverencia y te regala fichas. En el bosque de Kasuga se encienden las linternas.' };
G.FZ_BOARDS.push(BOARD);
// orden de desbloqueo: Nara es el nivel secreto antes del final (el león de Namba Yasaka)
G.FZ_ORDER = ['sensoji', 'chureito', 'katsuoji', 'kinkakuji', 'ginkakuji', 'nara', 'yasaka'];
G.FZ_RANK = (bi) => { const B = G.FZ_BOARDS[bi]; const r = B ? G.FZ_ORDER.indexOf(B.id) : -1; return r < 0 ? bi : r; };
G.FZ_BYRANK = (r) => { const id = G.FZ_ORDER[r]; const k = G.FZ_BOARDS.findIndex(b => b.id === id); return k < 0 ? Math.min(r, G.FZ_BOARDS.length - 1) : k; };
{ const Y = G.FZ_BOARDS.find(b => b.id === 'yasaka'); if (Y) { Y.secret = true; Y.lockTxt = 'Gana el Parque de Nara'; } }

const layout = () => { const X = G.FZ_S2, g = X.graph(); X.seed(73); const blob = X.blob, pat = X.pat;
  const w = { path: 'nara', gw: 88, gd: 70,
    mood: { sky: ['#3f78cf', '#f7c49c', '#ffe4c0'], sun: 0xffc890, sunI: 2.7, hemi: ['#ffe9d2', '#5a5a3a'], hemiI: 1.2, fill: 0x9ab8ff, fillI: .55, fog: ['#f1d6b8', 62, 175], exp: 1.12, glow: [.3, .6], sunPos: [-18, 19, 9], sunGlow: 'rgba(255,226,170,1)', cloud: 'rgba(255,236,214,.6)' },
    wcol: { deep: 0x0d3a46, shallow: 0x1f7f7a, sky: 0xe8c8a8 }, grass: 0x6ec24a, rock: 0x9a8a72, bed: 0x3a5a46, water: '#2f8fb0', wall: 0x6e6252, deck: .4,
    island: blob(0, -1, 33.5, 26.5, .06, 1.7),
    terr: [{ b: blob(28.3, 4.5, 3.9, 7.6, .1, 2), h: 2.2 }, { b: blob(28.7, 3, 2.1, 3.3, .1, 1), h: 3.6 }],
    ponds: [{ b: blob(-10.5, 5, 5.6, 3.5, .12, .6), bed: -1.1, lvl: -.3 }, { b: blob(15.5, 8.2, 3.3, 2.3, .1, 2), bed: -1, lvl: -.3 }],
    rivers: [] };
  // circuito principal (en sentido de las agujas): salida junto a la plaza de los venados → este → sur (puesto) → oeste → norte → plaza
  const L = g.loop([[3, -14.6], [11, -15.6], [18.5, -13.2], [23, -7], [23.6, 1], [20.5, 9.5], [13, 15.8], [5, 19.6], [-5, 19.8], [-15, 16.6], [-22.5, 10], [-25.5, 1], [-24, -8], [-17.5, -13.6], [-9, -15.6]], 42, pat('bbebrbxbibbrbebsbbebrbbbibrbxbbrbebibbebb'));
  const nr = (x, z) => g.near(L, x, z); g.N[L[0]].k = 'start'; const sh = L[L.length - 1]; g.N[sh].k = 'shrine';
  const south = nr(0, 19.8); g.N[south].k = 'senbei'; g.N[nr(-15, 16.6)].k = 'blue';
  // A: colina Wakakusa (sube por escaleras de pasto; en la cima, puesto de galletas con vista al parque)
  const jA = nr(23, -7); const a = g.branch(jA, nr(13, 15.8), [[27, -3], [28.6, 3], [28.1, 9.2], [25.6, 14.6], [20, 17.7]], pat('bxsrb')); g.N[a[2]].k = 'senbei';
  // B: bosque de las linternas de Kasuga (cientos de linternas de piedra con musgo), puesto al final del bosque
  const jB = nr(-24, -8); const b = g.branch(jB, nr(-15, 16.6), [[-29.4, -1.5], [-29.6, 5.5], [-26.6, 12.4], [-20.5, 17.4]], pat('xbsb')); g.N[b[2]].k = 'senbei'; w.kasuga = b;
  // C: sandō del estanque Sagi: atajo por el centro con puente de arco junto al Ukimidō (peaje 5)
  const jC = nr(-5, 19.8); const c = g.branch(jC, nr(-6, -15.4), [[-6.6, 13.6], [-7.6, 8.8], [-8, 4.8, { br: 'arch', y: 1 }], [-8.1, .4], [-8.4, -5], [-8.8, -10.2]], pat('bebxrb')); g.N[c[0]].cost = 5;
  // D: calle de Naramachi y la pagoda de Kōfuku-ji: baja más rápido hacia el sur
  const jD = nr(11, -15.6); g.branch(jD, nr(5, 19.6), [[10.4, -9.6], [10, -4], [10.4, 1.8], [9.6, 7.6], [7.6, 13.4]], pat('rbxbe'));
  g.N.forEach(n => { if (n.k === 'bev') n.ev = 'ciervos'; }); b.forEach(i => { if (g.N[i].k === 'bev') g.N[i].ev = 'linternas'; });
  return X.finalize('nara', g, w, { start: L[0], shrine: sh }); };

// ---------- piezas ----------
const PATH = { step: .5, piece: (M, x, y, z, ry, t) => { const X = G.FZ_S2; M.add('box', x, y - .03, z, 1.75, .08, .52, X.pick([0xd9c4a0, 0xd2bb94, 0xe2cfad, 0xcdb68e]), ry); M.add('box', x, y + .015, z, .62, .07, .44, X.pick([0xa7a197, 0xb3ada2, 0x9c968b]), ry + X.sR(-.06, .06)); },
  side: (M, x, y, z, ry) => { const X = G.FZ_S2; M.add('ico', x, y - .02, z, X.sR(.22, .34), X.sR(.12, .2), X.sR(.22, .34), X.pick([0x8f8a80, 0x9c978c, 0x7f8a6a]), X.sR(0, 6)); }, sideP: .55, stair: 0x8c8478, stairTop: 0xb3ab9c };
const canvasTex = (w, h, draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; return t; };
// galleta shika senbei (disco tostado con el sello del ciervo)
let SBT = null; const senbeiTex = () => SBT || (SBT = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, '#f0cf98'); gr.addColorStop(.75, '#dcae6a'); gr.addColorStop(.92, '#b97c3a'); gr.addColorStop(1, '#8a5424'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '120,70,30' : '255,240,200'},${Math.random() * .18})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  g.fillStyle = 'rgba(110,60,25,.85)'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = 'rgba(240,210,160,.9)'; g.font = '900 44px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('鹿', 128, 130);
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; g.fillStyle = 'rgba(120,70,30,.35)'; g.beginPath(); g.arc(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82, 4, 0, 7); g.fill(); } }));
const senbei = (r = .22) => { const TH = T(), top = new TH.MeshStandardMaterial({ map: senbeiTex(), roughness: .8 }), side = new TH.MeshStandardMaterial({ color: 0xb98244, roughness: .85 }); const m = new TH.Mesh(new TH.CylinderGeometry(r, r * .98, r * .16, 28), [side, top, top]); m.castShadow = true; return m; };
let SBI = null; const senbeiIcon = () => SBI || (SBI = (() => { const TH = T(), t = new TH.TextureLoader().load('img/fiesta/items/senbei.webp'); t.colorSpace = TH.SRGBColorSpace; return t; })());
// puesto de galletas: mostrador de madera con montones de senbei atados, noren rojo con 鹿せんべい y farolito
const stall = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), w = 2.3, d = 1.5, wood = 0x6b4a2e, red = 0xc8322a;
  B.add('box', 0, .45, -.1, w, .9, d - .2, 0xefe3c8).add('box', 0, 1.15, -d / 2 + .1, w, 1.3, .1, 0xe3d4b2);
  [-1, 1].forEach(sd => { B.add('box', sd * (w / 2 - .05), .9, d / 2 - .1, .11, 1.8, .11, wood); B.add('box', sd * (w / 2 - .05), .9, -d / 2 + .1, .11, 1.8, .11, wood); });
  B.add('box', 0, .93, .3, w - .1, .06, .7, wood);
  for (let k = 0; k < 6; k++) { const x = -w / 2 + .3 + k * (w - .6) / 5; for (let j = 0; j < 3 + (k % 2); j++) B.add('cyl', x, .99 + j * .045, .3 + (k % 2 ? .12 : -.1), .32, .04, .32, j % 2 ? 0xd9a866 : 0xe4b878); B.add('box', x, 1.02 + .07, .3 + (k % 2 ? .12 : -.1), .06, .16, .34, 0xfaf6ee); }
  B.add('box', 0, 1.88, 0, w + .2, .1, d + .1, wood);
  FX2.roof(B, 0, 1.92, 0, w + .7, d + .7, .7, { col: 0x5a4636, trim: 0x7a6250, lift: .12, ridge: 1, pw: 1.2, oni: false });
  const g = new TH.Group(); g.add(B.mesh({ noise: .04 }));
  // noren con letras (tela que se mece)
  const nt = canvasTex(512, 160, (c) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, 512, 160); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 1; k < 4; k++) c.fillRect(k * 128 - 2, 0, 4, 160); c.fillStyle = '#fff6e8'; c.font = '900 92px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('鹿せんべい', 256, 84); });
  const nr = new TH.Mesh(new TH.PlaneGeometry(w - .1, .62, 8, 1), new TH.MeshStandardMaterial({ map: nt, side: 2, roughness: .9 })); nr.position.set(0, 1.55, d / 2 + .02); g.add(nr); g.userData.noren = nr;
  const lan = FX2.chochin(.2, 0xe0392b); lan.position.set(w / 2 + .1, 1.45, d / 2 + .1); g.add(lan);
  // cartel vertical con el precio
  const sg = canvasTex(96, 256, (c) => { c.fillStyle = '#f4ead2'; c.fillRect(0, 0, 96, 256); c.strokeStyle = '#5a3a22'; c.lineWidth = 8; c.strokeRect(4, 4, 88, 248); c.fillStyle = '#2a1a10'; c.font = '900 50px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; ['鹿', '煎', '餅'].forEach((ch, k) => c.fillText(ch, 48, 52 + k * 64)); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(48, 228, 16, 0, 7); c.fill(); });
  const sign = new TH.Mesh(new TH.BoxGeometry(.38, 1.0, .06), [0, 1, 2, 3].map(() => new TH.MeshStandardMaterial({ color: 0x5a3a22 })).concat([new TH.MeshStandardMaterial({ map: sg }), new TH.MeshStandardMaterial({ map: sg })])); sign.position.set(-w / 2 - .35, .7, d / 2 - .1); sign.castShadow = true; g.add(sign);
  const post = new TH.Mesh(new TH.BoxGeometry(.08, .5, .08), new TH.MeshStandardMaterial({ color: 0x5a3a22 })); post.position.set(-w / 2 - .35, .15, d / 2 - .1); g.add(post);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
// Daibutsuden: el salón del Gran Buda (madera oscura, paredes blancas, dos techos, karahafu dorado al frente y shibi de oro)
// Descansillo a la altura del segundo escalón, en coordenadas del templo.
const atrio = { x: -4.15, z: 5.55, y: .36, ancho: 4.1, fondo: 1.7 };
const monjePagoda = { x: 14, z: 2 };
const daibutsuden = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), W = 10.5, D = 7.4, wood = 0x4a3426, roof = 0x3b3a3e, gold = 0xe8b72e;
  FX2.podium(B, W + 2, D + 2, .9, { col: 0xb5ad9c, sw: 4.2 });
  const { x, z, y: nivel, ancho, fondo } = atrio;
  B.add('box', x, nivel - .36, z, ancho, .56, fondo, 0x8f8677);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    B.add('box', x + (i - 2) * ancho / 5, nivel - .04, z + (j - .5) * fondo / 2,
      ancho / 5 - .012, .08, fondo / 2 - .012, (i + j) % 2 ? 0xc8bba5 : 0xb5ad9c);
  }
  FX2.body(B, W, D, 2.5, .98, { post: wood, beam: wood, wall: 0xf3ecdc, bracket: 0x6b4a32, door: 0xd8c8a6, lattice: 0x4a3426, bay: 1.3, open: true, dark: 0x1e140e });
  let y = .98 + 2.5 + .12; FX2.roof(B, 0, y - .05, 0, W + 2.4, D + 2.4, 1.2, { col: roof, t1: .45, lift: .3 });
  FX2.body(B, W * .86, D * .8, 1.6, y + .3, { post: wood, beam: wood, wall: 0xf3ecdc, bracket: 0x6b4a32, front: false, bay: 1.3 });
  // ventana dorada del rostro del Buda (kanmon) bajo el karahafu
  B.add('box', 0, y + .95, D * .4 + .02, 2.4, .95, .06, 0x1d1a16).add('box', 0, y + .95, D * .4 + .05, 2.1, .7, .03, gold);
  y += 1.95; FX2.roof(B, 0, y, 0, W + 2.6, D + 2.6, 3.2, { col: roof, lift: .45, ridge: 1, pw: 1.75, oni: false });
  B.add('box', 0, y + 3.28, 0, Math.max(0, W - D) + .6, .34, .4, 0x2a292c);
  // shibi dorados en las puntas de la cumbrera
  [-1, 1].forEach(sd => { const x = sd * (Math.max(0, W - D) / 2 + .25); B.add('box', x, y + 3.75, 0, .32, .8, .5, gold); B.add('cone', x + sd * .08, y + 4.25, 0, .3, .5, .42, gold, 0, 0, sd * .35); });
  // karahafu (frontón curvo) sobre la entrada
  for (let k = 0; k <= 14; k++) { const t = k / 14, x = (t - .5) * 4.2, yy = y - .35 + Math.cos((t - .5) * Math.PI) * .55; B.add('box', x, yy, D / 2 + 1.25, .34, .22, 1.3, roof, 0, 0, -Math.sin((t - .5) * Math.PI) * .5); }
  B.add('box', 0, y - .25, D / 2 + 1.9, 4.4, .1, .1, gold);
  const g = new TH.Group(); g.add(B.mesh({ noise: .035 }));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
// gran linterna de bronce octagonal (va a un lado de la plaza, sin tapar al monje)
const bronzeLantern = () => { const TH = T(), FX2 = G.FZ_FX2, gold = 0xe8b72e;
  const L = FX2.B(); L.add('cyl', 0, .25, 0, 1.1, .5, 1.1, 0x8a8478).add('cyl6', 0, 1.2, 0, .32, 1.6, .32, 0x4a5a48).add('cyl6', 0, 2.25, 0, 1.0, .9, 1.0, 0x5a6a52).add('cone', 0, 3.0, 0, 1.5, .7, 1.5, 0x4a5a48).add('sph', 0, 3.5, 0, .3, .4, .3, gold);
  const g = new TH.Group(), lan = L.mesh({ m: { emissive: 0x2a1a00, emissiveIntensity: .2, metalness: .3, roughness: .5, flatShading: true } }); g.add(lan); lan.castShadow = true; return g; };
// linterna de piedra de Kasuga (con musgo y fuego cálido)
const kasugaLantern = (B, x, y, z, s = 1, ry = 0) => { const X = G.FZ_S2, st = X.pick([0x9a958a, 0xa5a093, 0x8c877c]), moss = X.pick([0x5f7d3a, 0x6b8a42, 0x557034]);
  B.add('cyl6', x, y + .12 * s, z, .7 * s, .24 * s, .7 * s, st, ry); B.add('cyl', x, y + .75 * s, z, .2 * s, 1.1 * s, .2 * s, st, ry); B.add('cyl6', x, y + 1.38 * s, z, .56 * s, .14 * s, .56 * s, st, ry);
  B.add('cyl6', x, y + 1.66 * s, z, .44 * s, .42 * s, .44 * s, 0xffd08a, ry); B.add('cone', x, y + 2.05 * s, z, .9 * s, .42 * s, .9 * s, st, ry + .26); B.add('cone', x, y + 2.03 * s, z, .92 * s, .12 * s, .92 * s, moss, ry + .26); B.add('sph', x, y + 2.35 * s, z, .2 * s, .26 * s, .2 * s, st); };
// Ukimidō: pabellón octagonal sobre el estanque
let C8 = null; const cone8 = () => C8 || (C8 = new (T().ConeGeometry)(.5, 1, 8).toNonIndexed());
const ukimido = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), wood = 0x7a5232, R = 1.9;
  B.add('cyl', 0, .55, 0, R * 2 + .3, .12, R * 2 + .3, 0x8a5e38); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; B.add('cyl', Math.cos(a) * R, .1, Math.sin(a) * R, .16, 1.2, .16, 0x5a3a22); B.add('cyl', Math.cos(a) * R, 1.45, Math.sin(a) * R, .14, 1.8, .14, wood); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; B.add('box', Math.cos(a) * (R + .1), .85, Math.sin(a) * (R + .1), .06, .5, .06, wood); } B.add('cyl', 0, 1.1, 0, R * 2 + .25, .06, R * 2 + .25, wood);
  B.add('cyl', 0, 2.38, 0, R * 2 + .1, .14, R * 2 + .1, 0x4a3426); B.add(cone8(), 0, 2.95, 0, R * 2.6, 1.1, R * 2.6, 0x6a5a48); B.add(cone8(), 0, 2.92, 0, R * 2.65, .25, R * 2.65, 0x4a3e32); B.add('sph', 0, 3.55, 0, .26, .3, .26, 0xe8b72e);
  const g = new TH.Group(); g.add(B.mesh({ noise: .04 })); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// ---------- decoración ----------
const decor = (st, S, B) => { const TH = T(), X = G.FZ_S2, FX2 = G.FZ_FX2, s = st.s, w = X.W.nara, H = (x, z) => X.H(w, x, z), N = S.nodes; X.seed(731); DEER.length = 0;
  // el Daibutsuden al norte, detrás de la plaza de los venados
  X.swapTemple(S, daibutsuden()); X.placeTemple(S, w, -.64, -23.45, 0); S.templeObj.scale.setScalar(1.06);
  // El templo puede retroceder al buscar sitio al monje del sello. La
  // linterna y quien barre viajan con él y pisan la misma losa.
  const bl = bronzeLantern();
  bl.position.set(atrio.x - 1.3, atrio.y, atrio.z); bl.scale.setScalar(.77); S.templeObj.add(bl);
  const sinHierba = (x, z) => x > -7.7 && x < -2.65 && z < -16.4 && z > -19 ||
    Math.hypot(x - monjePagoda.x, z - monjePagoda.z) < .9;
  X.life(st, S, w, { gtest: (x, z) => !sinHierba(x, z), area: [-30, 30, -23, 23], grass: 6400, flowers: 300, gcols: [0x6ec24a, 0x7fcf52, 0x5aae3a, 0x96d45a, 0xa8c84e], fcols: [0xffffff, 0xffd23a, 0xffb7d0, 0xf5a623], bf: 8, birds: 8 });
  const barrendero = G.FZ_FX?.npc?.(st, 'monk', atrio.x + .82, atrio.y, atrio.z - .30, .32);
  if (barrendero) { barrendero.scale.setScalar(.87); S.templeObj.add(barrendero); }
  // Semillas de la distribución de Nara v409. Cambiar la hierba del atrio
  // no debería mover visitantes, árboles ni la plataforma de salida.
  X.seed(324424454);
  X.extras(st, S, w, { npc: [['v', 16, -11, -2], ['v', -18, 14, 2.4], ['v', 6, 17, 3], ['monk', monjePagoda.x, monjePagoda.z, -1.2], ['v', -21, -10.5, 1]] });
  const R = X.Merge();
  // La casilla pulida tiene 1,8 de radio. Sus bordes se comían las
  // sandalias del monje del sello. Darle su propio peldaño y declarar
  // la altura real al cálculo de apoyo del tablero.
  const plaza = N[S.shrineAt], mx = plaza.x - .07, mz = plaza.z - 1.9, nivel = plaza.y + .37;
  R.add('box', mx, nivel - .35, mz, 1.56, .54, 1.38, 0x8f8677);
  R.add('box', mx, nivel - .04, mz, 1.66, .08, 1.46, 0xc8bba5);
  S.groundAt = (x, z) => Math.abs(x - mx) <= .83 && Math.abs(z - mz) <= .73 ? nivel : H(x, z);
  S.monk.position.set(mx, nivel, mz);
  // puestos de galletas junto a cada casilla de shika senbei (de frente al camino)
  S.nara = { stalls: [], herd: [] };
  N.forEach((n, i) => { if (n.k !== 'senbei') return; const nx = N[n.nx[0]]; let dx = nx.x - n.x, dz = nx.z - n.z; const Lh = Math.hypot(dx, dz) || 1; dx /= Lh; dz /= Lh;
    // del lado de atrás de la casilla (menor z): el mostrador mira hacia la cámara del juego, que siempre está al sur
    let best = null; [1, -1].forEach(sd => { const x = n.x - dz * 2.7 * sd, z = n.z + dx * 2.7 * sd; if (!best || z < best[1]) best = [x, z]; });
    const sg = stall(); sg.scale.setScalar(1.12); sg.position.set(best[0], H(best[0], best[1]) - .02, best[1]); sg.rotation.y = Math.atan2(n.x - best[0], n.z - best[1]); s.add(sg); S.nara.stalls.push({ i, g: sg }); });
  // linternas de piedra a lo largo del bosque de Kasuga (rama B) y en la plaza
  const LB = FX2.B(); let lit = [];
  (w.kasuga || []).concat([N.findIndex(n => n.nx.includes((w.kasuga || [])[0]))]).forEach(id => { const n = N[id]; if (!n) return; n.nx.forEach(bi => { const m = N[bi]; const dx = m.x - n.x, dz = m.z - n.z, L = Math.hypot(dx, dz) || 1;
    for (let d = .6; d < L - .4; d += 1.25) [-1, 1].forEach(sd => { const x = n.x + dx * d / L - dz / L * 1.85 * sd, z = n.z + dz * d / L + dx / L * 1.85 * sd; if (N.some(q => Math.hypot(q.x - x, q.z - z) < 1.6)) return; const y = H(x, z); kasugaLantern(LB, x, y, z, X.sR(.85, 1.05), X.sR(0, 1)); lit.push([x, y + 1.66, z]); }); }); });
  X.scatter(st, S, w, (x, z) => { kasugaLantern(LB, x, H(x, z), z, X.sR(.8, 1.1), X.sR(0, 1)); lit.push([x, H(x, z) + 1.66, z]); return 1; }, 26, [-31, -17, -6, 20], { rn: 1.8, re: 1.4, tr: 3 });
  const lanM = LB.mesh({ noise: .05 }); s.add(lanM); S.nara.lit = lit;
  // resplandor de los fuegos (puntos con brillo; se encienden fuerte en el evento)
  { const pos = new Float32Array(lit.length * 3); lit.forEach((p, k) => pos.set(p, k * 3)); const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pm = new TH.PointsMaterial({ map: st.glow, color: 0xffb35a, size: 1.6, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .55, sizeAttenuation: true }); const pts = new TH.Points(gg, pm); s.add(pts); S.nara.glow = pm; st.upd.push((t) => { pm.opacity = (S.nara.boost || .55) + Math.sin(t * 3) * .05; }); }
  // Nandaimon (puerta sur del Tōdai-ji) en el prado central
  const gate = FX2.gate({ w: 6.4, d: 2.6, h: 3.1, post: 0x5e4230, roof: 0x3b3a3e, side: 0xe6dcc6, sideH: 2.6, mid: .33 }); gate.position.set(.8, H(.8, 4.6), 4.6); gate.scale.setScalar(1.05); s.add(gate); X.occl(st, S, gate);
  // pagoda de cinco pisos de Kōfuku-ji junto al estanque Sarusawa
  const pg = FX2.pagoda(5, { body: 0x5a3a26, wall: 0xeee4d0, roof: 0x3a3632, s: 2.5, bracket: 0x6b4a32 }); pg.position.set(17.4, H(17.4, -.8), -.8); pg.scale.setScalar(1.1); s.add(pg); X.occl(st, S, pg);
  // Ukimidō sobre el estanque Sagi, con su puentecito
  const uk = ukimido(); uk.position.set(-12.6, -.35, 5.2); s.add(uk);
  for (let d = 0; d < 2.6; d += .3) R.add('box', -14.6 - d * .55, .3, 5.2 + d * .9, 1.1, .08, .3, 0x8a5e38, -.55);
  X.lilies(R, -10.5, 5, 4.2, -.3, 12); X.koi(st, -10.5, 5, 4, -.3, 6); X.lilies(R, 15.5, 8.2, 2.4, -.3, 6); X.koi(st, 15.5, 8.2, 2.2, -.3, 3);
  // casas de Naramachi al norte (no tapan la cámara)
  [[13, -19.6, 0], [16.4, -19.2, -.12], [19.6, -18.2, -.3], [-12.6, -19.6, 0], [-16, -19, .14], [-19.4, -17.6, .32]].forEach(([x, z, ry], k) => { const hs = FX2.house({ w: 2.8, d: 2.1, noren: [0x2b4a8a, 0xc8322a, 0x3a6a3a][k % 3] }); hs.position.set(x, H(x, z), z); hs.rotation.y = ry; s.add(hs); });
  // Reservar también el arco de la escoba junto a la pagoda y el acceso al templo.
  const libre = (x, z) => Math.hypot(x - monjePagoda.x, z - monjePagoda.z) > 2.2 &&
    !(x > -8 && x < 4 && z < -16 && z > -20);
  // rocas, matas y pasto alto
  X.scatter(st, S, w, (x, z) => { X.rocks(R, x, H(x, z), z, X.sR(.5, 1), 0x8f8a7e); return 1; }, 26, [-31, 31, -24, 24], { tr: 5, test: libre });
  X.scatter(st, S, w, (x, z) => { X.tufts(R, x, H(x, z), z, 0x6fbf44, S.nodes); return 1; }, 180, [-31, 31, -24, 24], { rn: 1.4, re: 1.1, tr: 4, test: libre });
  X.scatter(st, S, w, (x, z) => { X.bush(R, x, H(x, z), z, X.sR(.8, 1.2), 0x4a9a3a, Math.random() < .35 ? 0xff7a3a : null); return 1; }, 30, [-31, 31, -24, 24], { tr: 5, test: libre });
  s.add(R.mesh());
  // árboles de otoño: arces rojos, ginkgos dorados, pinos y cedros del bosque primigenio de Kasuga
  X.seed(750204135);
  X.scatter(st, S, w, () => X.maple(X.sR(1, 1.5)), 26, [-31, 31, -24, 24], { tr: 7, test: libre });
  X.scatter(st, S, w, () => X.maple(X.sR(1, 1.4), [0xffc21a, 0xf5d042, 0xe8b21a, 0xffd85a]), 18, [-31, 31, -24, 24], { tr: 7, test: libre });
  X.scatter(st, S, w, () => X.pine2(X.sR(1.1, 1.7)), 26, [-32, 32, -25, 25], { tr: 7, test: (x, z) => libre(x, z) && X.bD(w.island, x, z) < 5 });
  X.scatter(st, S, w, () => X.pine2(X.sR(1.3, 1.9)), 16, [-32, -16, -8, 22], { tr: 4 });
  X.scatter(st, S, w, () => X.niwaki(X.sR(.9, 1.2)), 8, [-16, 16, -12, 14], { tr: 6, test: libre });
  // montañas de Nara al fondo (Wakakusa, Kasuga y Mikasa) en tonos de otoño
  X.mountains(s, [0x6f8f4a, 0x8a9a6a, 0xa8b0a0], -120);
  G.FZ_FX && G.FZ_FX.fireflies(st, 70, [-30, 30, -22, 22], .8, 4.2, 0xffd08a);
  // ---- venados ----
  const sh = N[S.shrineAt], st0 = N[S.startAt]; let fx = st0.x - sh.x, fz = st0.z - sh.z; { const L2 = Math.hypot(fx, fz) || 1; fx /= L2; fz /= L2; }
  const home = (dx, dz, side) => { const x = sh.x + fx * dx - fz * dz, z = sh.z + fz * dx + fx * dz; return [x, H(x, z), z]; };
  const spots = []; // lugares libres cerca del camino para la manada
  for (let k = 0; k < 500 && spots.length < 12; k++) { const n = N[Math.floor(Math.random() * N.length)]; if (n.k === 'shrine' || n.k === 'start') continue; const a = rnd(0, 6.28), r = rnd(2.2, 3.6), x = n.x + Math.cos(a) * r, z = n.z + Math.sin(a) * r; if (!libre(x, z) || !X.clear(w, N, x, z, 1.7, 1.25)) continue; if (spots.some(p => Math.hypot(p[0] - x, p[2] - z) < 5)) continue; if (Math.hypot(x - S.templeObj.position.x, z - S.templeObj.position.z) < 9) continue; spots.push([x, H(x, z), z]); }
  const putHerd = () => { if (!S.st || S.st.s !== s && !S.st.keep) return;
    // la familia de la plaza: mamá venada y dos cervatillos, junto a la casilla del templo (mirando hacia el camino)
    const fam = [[-1.2, 2.6, 1.45], [-3.6, 2.4, .95], [2.65, -2.95, 1.05]]; fam.forEach(([dx, dz, sc], k) => { const D = deer({ s: sc }); if (!D) return; const p = home(dx, dz); D.g.position.set(p[0], p[1], p[2]); D.g.rotation.y = Math.atan2(sh.x - p[0], sh.z - p[2]) + (k ? rnd(-.5, .5) : 0); D.home = D.g.position.clone(); D.hry = D.g.rotation.y; s.add(D.g); if (!k) S.nara.hero = D; else S.nara.herd.push(D); });
    spots.forEach((p, k) => { const D = deer({ s: rnd(.95, 1.4) }); D.g.position.set(p[0], p[1], p[2]); D.g.rotation.y = rnd(0, 6.28); D.home = D.g.position.clone(); D.hry = D.g.rotation.y; s.add(D.g); S.nara.herd.push(D); });
    // y uno junto a cada puesto, esperando que alguien compre
    S.nara.stalls.forEach(({ g: sg }) => { const a = sg.rotation.y + 1.9, x = sg.position.x + Math.sin(a) * 2.1, z = sg.position.z + Math.cos(a) * 2.1; if (!X.clear(w, N, x, z, 1.3, 1)) return; const D = deer({ s: 1.05 }); D.g.position.set(x, H(x, z), z); D.g.rotation.y = Math.atan2(sg.position.x - x, sg.position.z - z) - 1.2; D.home = D.g.position.clone(); D.hry = D.g.rotation.y; s.add(D.g); S.nara.herd.push(D); }); };
  loadDeer().then(cv => { if (cv && S && S.nara) putHerd(); });
  // los venados viven aunque no haya galleta; la galletita flota sobre quien la lleva
  const icoM = new TH.SpriteMaterial({ map: senbeiIcon(), transparent: true, depthWrite: false }); S.nara.icons = [];
  st.upd.push((t, dt) => { tickDeer(S, t, dt || .016);
    (S.pl || []).forEach((p, i) => { let sp = S.nara.icons[i]; if (!p.obj) return; if (!sp) { sp = S.nara.icons[i] = new TH.Sprite(icoM); sp.scale.set(.85, .85, 1); s.add(sp); } sp.visible = !!p.senbei && p.obj.visible !== false; if (sp.visible) { const h = (p.obj.userData.h || 1.4) * 1.3 + .7; sp.position.set(p.obj.position.x, p.obj.position.y + h + Math.sin(t * 3 + i) * .12, p.obj.position.z); } });
    S.nara.stalls.forEach(({ g: sg }, k) => { const nr = sg.userData.noren; if (nr) nr.rotation.x = Math.sin(t * 1.6 + k) * .06; }); });
};

// ---------- casillas ⭐ ----------
const event = async (i, A, n) => { const S = A.S, p = S.pl[i], st = S.st;
  if (n.ev === 'linternas') { await A.banner('<b>¡Las linternas de Kasuga se encienden!</b><small>Mantōrō: cientos de fuegos iluminan el bosque. +5 fichas para ti y +2 para todos los demás</small>', 2300, 'gold');
    S.nara.boost = 1.4; st.tween(2600, (k) => { S.nara.boost = .55 + Math.sin(k * Math.PI) * .9; }).then(() => { S.nara.boost = 0; });
    (S.nara.lit || []).slice(0, 40).forEach((q, k) => setTimeout(() => S && st.burst(new (T().Vector3)(q[0], q[1], q[2]), ['#ffd08a', '#fff2c8'], 4, { spd: 1.2, size: .3, life: 700 }), k * 30));
    A.addF(i, 5); S.pl.forEach((q, j) => { if (j !== i) A.addF(j, 2); }); A.hud(); return; }
  const near = (S.nara.herd || []).concat(S.nara.hero ? [S.nara.hero] : []).filter(D => D.g.parent).sort((a, b) => a.g.position.distanceTo(p.obj.position) - b.g.position.distanceTo(p.obj.position));
  if (p.senbei) { // los venados huelen las galletas y te persiguen: corres 3 casillas hacia adelante
    await A.banner('<b>¡Los venados huelen tus galletas!</b><small>Te persiguen por todo el parque… ¡corres 3 casillas hacia adelante!</small>', 2100, 'gold');
    const run = near.slice(0, 3); run.forEach(D => { D.ctl = 1; D.tgt.bow = -.2; D.wag = 3; });
    for (let k = 0; k < 3; k++) { const nx = (S.rev ? S.prv[p.pos] : S.nodes[p.pos].nx)[0]; if (nx == null) break; p.hist.push(p.pos); p.pos = nx;
      const hp = A.hopTo(i, p.pos); run.forEach((D, j) => { const q = p.obj.position.clone(), back = D.g.position.clone().sub(q).setY(0).normalize().multiplyScalar(1.6 + j * .8); const to = q.clone().add(back); to.y = A.tileY(p.pos); D.g.rotation.y = Math.atan2(q.x - to.x, q.z - to.z); hop(st, D, to, 480, .5); });
      await hp; if (S.nodes[p.pos].k === 'shrine') break; }
    A.placeAll(); run.forEach(D => { D.ctl = 0; D.tgt.bow = 0; }); A.addF(i, 2); A.hud(); return; }
  // sin galletas: un venadito se acerca, hace reverencia y te regala fichas
  await A.banner('<b>¡Un venadito te saluda!</b><small>Se acerca, te hace una reverencia… ¡y encontró 4 fichas para ti!</small>', 2000, 'gold');
  const D = near[0]; if (D) { const q = p.obj.position.clone(), dir = D.g.position.clone().sub(q).setY(0); const L = dir.length() || 1; const to = q.clone().add(dir.multiplyScalar(Math.min(1.8, L) / L)); to.y = q.y - .3; D.ctl = 1; D.g.rotation.y = Math.atan2(q.x - to.x, q.z - to.z); await hop(st, D, to, 600, .5);
    for (let k = 0; k < 2; k++) { D.tgt.bow = .8; await A.sleep(420); D.tgt.bow = 0; await A.sleep(380); } D.wag = 1.5; A.act(p.obj, 'cheer', 1.6);
    const back = D.home.clone(); D.g.rotation.y = Math.atan2(back.x - D.g.position.x, back.z - D.g.position.z); setTimeout(() => { hop(st, D, back, 700, .6).then(() => { D.g.rotation.y = D.hry; D.ctl = 0; }); }, 300); }
  A.addF(i, 4); A.hud(); };

// =====================================================================
// REGLAS: puestos de galletas, plaza sin galletas y la cinemática de dar la galleta
// =====================================================================
const NA = G.FZ_NARA = { price: SENBEI };
// el jugador pasa o cae en un puesto de shika senbei
NA.stall = async (A, i, landed) => { const S = A.S, p = S.pl[i], hu = A.human(i);
  if (p.senbei) { if (landed && hu) await A.banner('<b>Ya llevas galletas para los venados</b><small>¡Vuelve a la plaza del Gran Buda para dárselas!</small>', 1700); return; }
  if (p.f < SENBEI) { if (hu) await A.banner(`<b>Puesto de shika senbei</b><small>Las galletas cuestan ${SENBEI} fichas y tienes ${p.f}. ¡Junta más y vuelve!</small>`, 1900); return; }
  if (hu) { const r = await A.ask(`<div class="fz-sbq"><img src="img/fiesta/items/senbei.webp" alt="" draggable="false"></div><h3>Puesto de shika senbei</h3><p>¿Compras galletas para los venados por <b>${SENBEI} fichas</b>?<br><small>Solo se venden aquí, en los puestos más lejanos del parque.</small></p>`, ['Ahora no', '¡Comprar galletas!']); if (r !== 1) return; }
  A.addF(i, -SENBEI, 'objeto'); p.sx.spent += SENBEI; p.senbei = 1; A.hud();
  // el paquete sale del puesto y vuela a las manos del jugador
  const st = S.st, TH = T(), sg = (S.nara.stalls.find(s0 => s0.i === p.pos) || S.nara.stalls.sort((a, b) => a.g.position.distanceTo(p.obj.position) - b.g.position.distanceTo(p.obj.position))[0] || {}).g;
  if (sg && p.obj) { const pk = new TH.Group(); for (let k = 0; k < 3; k++) { const c = senbei(.2); c.position.y = k * .04; pk.add(c); } const a = sg.position.clone().setY(sg.position.y + 1.1), b = p.obj.position.clone().setY(p.obj.position.y + (p.obj.userData.h || 1.4) * .8); st.s.add(pk); A.tone && A.tone(880, 0, .12, 'sine', .06);
    await st.tween(650, (k) => { pk.position.lerpVectors(a, b, k); pk.position.y += Math.sin(k * Math.PI) * 1.4; pk.rotation.y = k * 6; }); st.s.remove(pk); st.burst(b, ['#ffd08a', '#fff'], 18, { spd: 2.4, size: .35 }); A.act(p.obj, 'cheer', 1.4); }
  const o = A.ovl(`<div class="fz-got"><div class="fz-gi"><img class="fz-ii" src="img/fiesta/items/senbei.webp" alt="" draggable="false"></div><b>¡${A.esc(p.name)} compró shika senbei!</b><small>Llévalas a la plaza del Gran Buda: los venados te esperan</small></div>`, 'fz-gotov'); await A.sleep(1700); o.classList.add('out'); await A.sleep(300); o.remove(); };
// llega a la plaza sin galletas
NA.noFood = async (A, i) => { const S = A.S, D = S.nara && S.nara.hero; if (D) { D.ctl = 1; D.tgt.tilt = .35; D.tgt.bow = -.1; setTimeout(() => { D.tgt.tilt = 0; D.tgt.bow = 0; D.ctl = 0; }, 1800); }
  if (A.human(i)) await A.banner('<b>Los venaditos te miran con hambre…</b><small>Para el sello hay que traerles galletas shika senbei. Se venden en los 3 puestos más lejanos del parque.</small>', 2600, 'gold'); else await A.sleep(600); };
// El agradecimiento de la manada: un emblema de ciervo entre hojas de arce.
// Se dibuja una sola textura durante la reverencia, sin añadir luces ni esperas.
const shikaMon = (st, mid) => {
  const TH = T(), cv = document.createElement('canvas');
  cv.width = cv.height = 384;
  const g = cv.getContext('2d');
  if (!g) return () => {};
  g.translate(192, 192);
  const disk = (x, y, r, c) => {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  };
  const path = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const glow = g.createRadialGradient(0, 0, 78, 0, 0, 183);
  glow.addColorStop(0, '#ffd458dc'); glow.addColorStop(1, '#ff912700');
  disk(0, 0, 184, glow);
  disk(0, 0, 102, '#9c4216'); disk(0, 0, 99, '#fff4a0');
  disk(0, 0, 94, '#da831c'); disk(0, 0, 88, '#861b25');
  disk(0, 0, 82, '#c33724');
  const ivory = '#fff6c1';
  for (const side of [-1, 1]) {
    g.save(); g.scale(side, 1);
    path('M12 -14 Q19 -37 39 -49 L45 -72 Q51 -69 49 -49 Q64 -51 69 -62 Q72 -40 46 -37 Q34 -36 25 -16Z', ivory);
    path('M24 -26 Q13 -46 23 -64 L27 -40 L34 -36Z', ivory);
    path('M23 -6 Q49 -30 76 -23 Q67 9 38 13Z', ivory);
    path('M36 -1 L64 -16 Q57 2 39 5Z', '#ef8742');
    path('M0 -24 Q49 -23 40 22 L22 54 L0 64Z', ivory);
    path('M17 -15 Q47 -8 31 25 L14 44 Q5 14 17 -15Z', '#e69535');
    disk(23, 13, 7, '#4d1926'); disk(21, 11, 2, '#fff');
    path('M107 2 L140 8 L133 -12 L153 0 L175 -23 L171 9 L186 10 L165 26 L172 38 L144 32Z', '#da4523');
    path('M117 6 L157 14 L175 -19 L154 20Z', '#ffdc58');
    for (const [x,y] of [[118,-57],[144,-30],[116,53]]) {
      g.save(); g.translate(x,y); path('M0 -18 Q1 -2 12 0 Q1 2 0 18 Q-1 2 -12 0 Q-1 -2 0 -18', ivory); g.restore();
    }
    g.restore();
  }
  disk(0, 44, 21, ivory); disk(0, 38, 10, '#4d1926');
  disk(-3, 35, 2, '#fff');
  const map = new TH.CanvasTexture(cv); map.colorSpace = TH.SRGBColorSpace;
  const mat = new TH.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false });
  const seal = new TH.Sprite(mat), quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  seal.visible = false; st.s.add(seal);
  const clear = () => {
    if (!seal.parent) return;
    seal.parent.remove(seal); mat.dispose(); map.dispose();
  };
  st.tween(2470, (_, t) => {
    if (!seal.parent) return;
    const rise = ease(Math.min(1, t / .36)), fade = ease(Math.max(0, (t - .76) / .24));
    seal.visible = true;
    seal.position.copy(mid); seal.position.y += quiet ? 2.12 : 1.55 + .57 * rise + fade * .22;
    mat.opacity = Math.min(1, t * 6) * (1 - fade);
    const size = quiet ? 1.64 : .32 + 1.32 * rise + .05 * Math.sin(t * 12);
    seal.scale.set(size, size, 1);
    if (t >= 1) clear();
  });
  return clear;
};
// cinemática: reverencia del jugador, el venado la devuelve, se come la galleta, los demás se acercan; luego sella el monje (en fiesta.js)
NA.feed = async (A, i) => { const S = A.S, st = S.st, TH = T(), p = S.pl[i], o = p.obj, D = S.nara && S.nara.hero;
  if (!D || !D.g.parent || !o) { await A.banner('<b>¡Le das la galleta al venado!</b><small>Te hace una reverencia y se la come feliz</small>', 2200, 'gold'); return; }
  const ov = document.getElementById('fzov'); ov && ov.classList.add('cine');
  let skp = false, skR; const skP = new Promise(r => { skR = r; }), SK = {}; const gate = (pr) => Promise.race([pr, skP]).then(v => { if (skp) throw SK; return v; });
  const skb = document.createElement('button'); skb.className = 'fz-hskip fz-cskip'; skb.textContent = 'Saltar'; skb.onclick = (e) => { e.stopPropagation(); skp = true; skR(); skb.remove(); }; ov && ov.appendChild(skb);
  const tw = (ms, f) => gate(st.tween(ms, f)), zz = (ms) => gate(A.sleep(ms));
  const from = o.position.clone(), dp = D.g.position.clone(); D.ctl = 1; const hs = D.s;
  // el venado se acerca de un saltito, de frente al jugador
  const dir = from.clone().sub(dp).setY(0); const L0 = dir.length() || 1; dir.divideScalar(L0); const meet = from.clone().addScaledVector(dir, -1.75); meet.y = dp.y + (from.y - .3 - dp.y) * .5;
  const side = new TH.Vector3(dir.z, 0, -dir.x), mid = from.clone().add(meet).multiplyScalar(.5); { const tg = S.templeObj ? S.templeObj.position.clone().sub(mid) : st.camP.clone().sub(mid).negate(); if (side.dot(tg) > 0) side.negate(); } // la cámara mira hacia el templo: el monje queda al fondo
  const glide = (pos, at, ms) => { const a0 = st.camAt.clone(), p0 = st.camP.clone(); return tw(ms, (k) => { const e = ease(k); st.camAt.lerpVectors(a0, at, e); st.camP.lerpVectors(p0, pos, e); st.camT.copy(st.camP); }); };
  let clearSeal = null, fam = [];
  const crumbs = []; let pk = null, pkG = null; const hid = S.pl.filter((q, j) => j !== i && q.obj && q.obj.visible).map(q => q.obj); hid.forEach(h => { h.visible = false; }); // los demás no tapan la escena
  const bowD = (on) => { D.tgt.bow = on ? .8 : -.05; const r0 = D.g.rotation.x, r1 = on ? .16 : 0; return st.tween(260, (k) => { D.g.rotation.x = lerp(r0, r1, k); }); };
  try {
    await A.banner('<b>¡Llegas con shika senbei!</b><small>Los venados de Nara saludan con una reverencia… ¡salúdalos tú primero!</small>', 1700, 'gold');
    D.g.rotation.y = Math.atan2(from.x - dp.x, from.z - dp.z); await gate(hop(st, D, meet, 600, .55));
    o.rotation.y = Math.atan2(meet.x - from.x, meet.z - from.z);
    await glide(mid.clone().addScaledVector(side, 3.9).addScaledVector(dir, -.3).setY(mid.y + 1.35), mid.clone().setY(mid.y + .75), 1000);
    // 1) el jugador hace la reverencia (ojigi)
    A.tone && (A.tone(523, 0, .4, 'sine', .05), A.tone(784, .25, .5, 'sine', .04)); A.banner('<b>Ojigi: haces la reverencia</b>', 1300);
    await tw(1300, (k) => { o.userData.lean = Math.sin(k * Math.PI) * .5; }); o.userData.lean = 0;
    // 2) el venadito devuelve la reverencia, una y otra vez como hacen en Nara
    A.banner('<b>¡El venadito te devuelve la reverencia!</b>', 1500); for (let k = 0; k < 3; k++) { bowD(1); await zz(430); bowD(0); await zz(360); } D.wag = 2;
    // 3) la galleta sale de las manos del jugador hacia la boca del venado
    pk = senbei(.3); pkG = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd08a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .8 })); pkG.scale.set(1.3, 1.3, 1); pk.add(pkG); const hand = o.position.clone().setY(o.position.y + (o.userData.h || 1.4) * .62).addScaledVector(dir, -.55); pk.position.copy(hand); pk.rotation.x = Math.PI / 2.4; st.s.add(pk); st.burst(hand.clone(), ['#ffd08a', '#fff'], 14, { spd: 1.8, size: .3 });
    const mouth = () => meet.clone().addScaledVector(dir, .36 * hs).setY(meet.y + .52 * hs);
    D.tgt.bow = .32; D.tgt.yaw = 0; await tw(800, (k) => { pk.position.lerpVectors(hand, mouth(), ease(k)); pk.position.y += Math.sin(k * Math.PI) * .25; });
    // 4) mordiditas: la galleta se achica, migas y crujido
    for (let b = 0; b < 3; b++) { D.tgt.bow = .5; await zz(170); D.tgt.bow = .25; A.crunch && A.crunch(); const sc = 1 - (b + 1) * .3; pk.scale.setScalar(Math.max(.05, sc)); st.burst(mouth(), ['#d9a866', '#f0cf98', '#b97c3a'], 12, { spd: 1.6, size: .16, g: 3 });
      for (let k = 0; k < 4; k++) { const c = new TH.Mesh(new TH.BoxGeometry(.05, .02, .05), new TH.MeshStandardMaterial({ color: 0xd9a866 })); c.position.copy(mouth()); st.s.add(c); crumbs.push(c); const v = new TH.Vector3(rnd(-1, 1), rnd(.5, 1.4), rnd(-1, 1)); const g0 = meet.y + .02; st.tween(700, (q) => { c.position.addScaledVector(v, .016); v.y -= .05; if (c.position.y < g0) { c.position.y = g0; v.set(0, 0, 0); } }); }
      await zz(330); }
    st.s.remove(pk); pk = null; D.chew = 2.2; D.tgt.bow = .1; D.wag = 3;
    // 5) El emblema sube mientras la cámara abre el plano de familia.
    clearSeal = shikaMon(st, mid);
    st.burst(mid.clone().setY(mid.y + 1.7), ['#ffb323', '#ffe788'], 10, { spd: 1.5, size: .18, g: -1 });
    A.tone && [659, 784, 988, 1318].forEach((f, k) => A.tone(f, k * .1, .3, 'triangle', .05));
    fam = (S.nara.herd || []).filter(q => q.g.parent && q.g.position.distanceTo(meet) < 7).slice(0, 3); fam.forEach(q => { q.ctl = 1; q.g.rotation.y = Math.atan2(from.x - q.g.position.x, from.z - q.g.position.z); });
    await glide(mid.clone().addScaledVector(side, 5.6).addScaledVector(dir, 1.2).setY(mid.y + 2.6), mid.clone().setY(mid.y + .9), 900);
    for (let k = 0; k < 2; k++) { fam.forEach(q => { q.tgt.bow = .7; }); bowD(1); await zz(440); fam.forEach(q => { q.tgt.bow = 0; }); bowD(0); await zz(380); }
    A.act(o, 'cheer', 1.8); await A.banner('<b>¡Se comió toda la galleta!</b><small>Ahora el monje sella tu goshuin del Tōdai-ji</small>', 1800, 'gold');
  } catch (e) { if (e !== SK) throw e; if (pk) st.s.remove(pk); o.userData.lean = 0; }
  finally {
    if (clearSeal) clearSeal();
    fam.forEach(q => { q.tgt.bow = 0; q.ctl = 0; });
  }
  hid.forEach(h => { h.visible = true; }); D.g.rotation.x = 0; if (pkG) pkG.material.dispose();
  skb.remove(); crumbs.forEach(c => { st.s.remove(c); c.geometry.dispose(); c.material.dispose(); });
  // el venado vuelve a su lugar
  const back = D.home.clone(); D.g.rotation.y = Math.atan2(back.x - D.g.position.x, back.z - D.g.position.z); hop(st, D, back, 700, .6).then(() => { D.g.rotation.y = D.hry; D.ctl = 0; D.tgt.bow = 0; });
  ov && ov.classList.remove('cine'); };
// la compu busca el puesto más cercano si no lleva galletas, y la plaza si ya las lleva
NA.goals = (S, p) => p.senbei ? [S.shrineAt] : S.nodes.map((n, k) => n.k === 'senbei' ? k : -1).filter(k => k >= 0);

// registrar el tablero (después de fiesta-scene2.js, que comparte sus piezas en G.FZ_S2)
const reg = () => { const X = G.FZ_S2; if (!X) return false; X.PATHS.nara = PATH; const bi = G.FZ_BOARDS.indexOf(BOARD); G.FZ_LAYOUT[bi] = layout;
  G.FZ_SCENE = G.FZ_SCENE || {}; G.FZ_SCENE.nara = { ground: X.buildGround, decor, event, leaves: [0xe8532a, 0xffc21a, 0xd7261e, 0xf5d042] }; return true; };
if (!reg()) document.addEventListener('DOMContentLoaded', reg);
G._fzNaraDeer = () => DEER;
// Venados de los otros mapas (Kinkaku-ji, Ginkaku-ji…): antes eran esferas (G.FZ_FX.deer). Ahora es el mismo venado de peluche
// de Nara, con su cabeza que pasta, mira y mueve la colita (pedido de Mario 2026-12-19: «nada de bolitas en ningún mapa»).
{ const FX = G.FZ_FX; let lastSt = null; const old = FX && FX.deer;
  if (FX && localStorage.kFzDeer3d !== '0') FX.deer = (st, x, y, z, ry = 0) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g);
    if (lastSt !== st) { lastSt = st; DEER.length = 0; } // los del tablero anterior ya no se animan
    if (!st._deerTk) { st._deerTk = 1; st.upd.push((t, dt) => tickDeer(null, t, dt || .016)); }
    loadDeer().then(cv => { if (!cv) { if (old) { st.s.remove(g); old(st, x, y, z, ry); } return; } const D = deer({ s: rnd(1.35, 1.6) }); g.add(D.g); }).catch(() => { });
    return g; }; }
})();
