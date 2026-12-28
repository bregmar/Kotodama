// Kotodama: tablero «Zōjō-ji · Jardín de los jizō» (pedido de Mario 2026-12-18).
// En el templo Zōjō-ji de Tokio, con la Torre de Tokio detrás, hay filas de pequeños jizō de piedra con gorritos rojos de
// lana tejidos a mano, baberos rojos y molinillos de viento que giran. Es invierno y cae nieve suave.
// Mecánica única (el cuento de Kasa-jizō): en el camino hay 4 jizō grandes con la cabeza cubierta de nieve. Si pasas o
// caes junto a uno, puedes regalarle un gorrito de lana (4 fichas): queda tejido con el color de tu babero. Al empezar
// cada ronda, tus jizō despiertan, vienen saltando hasta ti y te traen un regalo, como en el cuento.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t;
const HAT = 4, GIFT = 3;
const COLS = ['#ff5a5a', '#3d8bff', '#3cc47c', '#ffb21a'];

const BOARD = { id: 'zojoji', n: 'Zōjō-ji · Jardín de los jizō', city: 'Tokio · junto a la Torre de Tokio', kanji: '増上寺', emb: '地', diff: 2, nophoto: true, map: 'img/fiesta/maps/zojoji.webp',
  sky: ['#9fc4ec', '#e2eefa', '#fff4ec'], ground: 0xdfe8e2, accent: 0xd7261e,
  d: 'Invierno en Zōjō-ji, con la Torre de Tokio detrás. Cientos de jizō con gorritos rojos de lana cuidan el jardín. Regálale un gorrito a un jizō grande y cada ronda vendrá a traerte un regalo.',
  rules: ['Mecánica: regálale un gorrito de lana a un jizō (4 fichas) y cada ronda te trae 3 fichas', 'Cuatro jizō grandes en el camino, uno para cada quien que llegue primero', 'Cae nieve: el camino es de piedra con escarcha'],
  dato: 'En Zōjō-ji hay más de mil estatuas de jizō, el protector de los niños. Las familias les tejen gorritos rojos y les ponen molinillos de viento que giran con el aire.' };
G.FZ_BOARDS.push(BOARD);
// se abre al ganar Sensō-ji (mismo rango que Chureito)
{ const r0 = G.FZ_RANK; G.FZ_RANK = (bi) => { const B = G.FZ_BOARDS[bi]; if (B && B.id === 'zojoji') return 1; return r0 ? r0(bi) : bi; }; }

// ---------- trazado ----------
const layout = () => { const X = G.FZ_S2, g = X.graph(); X.seed(131); const blob = X.blob, pat = X.pat;
  const w = { path: 'zojoji', gw: 84, gd: 66,
    mood: { sky: ['#8ab6e8', '#dfeaf8', '#fff1e6'], sun: 0xfff0e0, sunI: 2.3, hemi: ['#f2f6ff', '#8a8a96'], hemiI: 1.25, fill: 0xbcd4ff, fillI: .6, fog: ['#e6eef8', 60, 180], exp: 1.08, glow: [.32, .58], sunPos: [16, 18, 10], sunGlow: 'rgba(255,240,220,.95)', cloud: 'rgba(255,255,255,.7)' },
    wcol: { deep: 0x1a4a6a, shallow: 0x4a8aa6, sky: 0xdfeaf8 }, grass: 0xc9d8c8, rock: 0x9a9aa2, bed: 0x5a6a72, water: '#4a8ab0', wall: 0x8a8a8e, deck: .4,
    paint: (c, x, y, z, nz) => { if (nz > .1) c.lerp(new (T().Color)(0xf7fafc), Math.min(1, (nz - .1) * 2.4)); },
    island: blob(0, -1, 32.5, 25.5, .05, .4),
    terr: [{ b: blob(0, -20, 12, 4.6, .06, 1.1), h: 1.2 }],
    ponds: [{ b: blob(-15.5, -5.5, 4.2, 2.8, .12, 1.7), bed: -1.1, lvl: -.3 }],
    rivers: [] };
  // circuito: salida en la puerta Sangedatsumon (sur), templo Daiden al norte
  const L = g.loop([[0, 15.4], [9.5, 15], [18, 12.4], [24, 6], [25.4, -2], [22.4, -10], [15.6, -14.8], [7.5, -16], [0, -15.6], [-7.5, -16], [-15.6, -14.8], [-22.4, -10], [-25.4, -2], [-24, 6], [-18, 12.4], [-9.5, 15]], 40, pat('bbebrbbibbsbbebrbbibbrbebbibrbsbbebrbbib'));
  const nr = (x, z) => g.near(L, x, z); g.N[L[0]].k = 'start'; const sh = nr(0, -15.6); g.N[sh].k = 'shrine';
  // A: el jardín de los mil jizō (oeste), con filas de estatuas a los lados
  const jA = nr(-24, 6); const a = g.branch(jA, nr(-15.6, -14.8), [[-18.6, 3.6], [-13.6, 1.4], [-9.6, -2.6], [-9.8, -8.4], [-12.4, -12.6]], pat('bebib')); w.garden = a;
  // B: avenida central de ginkgos hasta el Daiden (peaje 5)
  const jB = nr(0, 15.4); const b = g.branch(jB, nr(0, -15.6), [[1.6, 10.4], [2.6, 5.4], [2.4, .4], [1.6, -4.6], [.8, -9.8]], pat('ibrbe')); g.N[b[0]].cost = 5;
  // C: camino del cementerio de los Tokugawa y el bosque (este)
  const jC = nr(22.4, -10); g.branch(jC, nr(9.5, 15), [[17.6, -5.4], [14.6, .2], [13.4, 6], [12, 11.2]], pat('rbeb'));
  // Mismos índices, caminos y ruleta al volver de una partida anterior.
  for(const at of [23, 33])if(g.N[at].k==='evt')Object.assign(g.N[at],{k:'bev',ev:'ruleta'});
  return X.finalize('zojoji', g, w, { start: L[0], shrine: sh }); };

// ---------- piezas ----------
const PATH = { step: .5, piece: (M, x, y, z, ry) => { const X = G.FZ_S2; M.add('box', x, y - .03, z, 1.72, .08, .52, X.pick([0xb8b4ac, 0xc2beb6, 0xaeaaa2]), ry); M.add('box', x, y + .015, z, .58, .06, .42, X.pick([0xe8eef2, 0xdfe6ea, 0xf4f8fa]), ry + X.sR(-.08, .08)); },
  side: (M, x, y, z) => { const X = G.FZ_S2; M.add('ico', x, y + .02, z, X.sR(.3, .5), X.sR(.1, .16), X.sR(.3, .5), 0xf6f9fc, X.sR(0, 6)); }, sideP: .7, stair: 0x8a8680, stairTop: 0xe6ecf0 };
const canvasTex = (w, h, draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; return t; };
// textura de punto de lana (filas de «V» tejidas) en blanco: se tiñe con el color del material
let KNIT = null; const knitTex = () => KNIT || (KNIT = (() => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { [[-1, 1], [1, 1]].forEach(([sx]) => { const gr = g.createLinearGradient(x, y, x + 8, y + 16); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#9a9a9a'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + 8 + sx * 3.4, y + 8, 3.6, 7.6, sx * .55, 0, 7); g.fill(); }); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 8; x < w; x += 16) g.fillRect(x - .5, 0, 1, h); }); t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(6, 3); return t; })());
// ---------- jizō de piedra (detallado) ----------
// o.cap: 'pom' (gorrito con pompón), 'fold' (gorro con doblez), 'ear' (orejeras) o null (cabeza con nieve)
const jizo = (o = {}) => { const TH = T(), g = new TH.Group(), stone = new TH.MeshStandardMaterial({ color: o.stone || 0xa9a59c, roughness: .92 }), dark = new TH.MeshStandardMaterial({ color: 0x4a4640, roughness: .8 });
  // pedestal de loto
  const ped = new TH.Mesh(new TH.CylinderGeometry(.62, .7, .32, 16), stone); ped.position.y = .16; g.add(ped);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, p = new TH.Mesh(new TH.SphereGeometry(.2, 10, 8), stone); p.scale.set(.8, .45, 1.1); p.position.set(Math.cos(a) * .5, .38, Math.sin(a) * .5); p.rotation.y = -a; g.add(p); }
  // túnica: perfil torneado de monje sentado-de-pie, redondito
  const prof = [[0, 0], [.5, 0], [.55, .12], [.54, .45], [.48, .76], [.37, .98], [.22, 1.1], [0, 1.14]].map(([r, y]) => new TH.Vector2(r, y)); const body = new TH.Mesh(G.FZ_MECA.util.lathe(prof, 24), stone); body.position.y = .4; g.add(body);
  // pliegues de la túnica
  for (let k = 0; k < 5; k++) { const f = new TH.Mesh(new TH.CylinderGeometry(.02, .03, .7, 6), stone); const a = -.9 + k * .45; f.position.set(Math.sin(a) * .42, .82, Math.cos(a) * .4); f.rotation.x = .1; g.add(f); }
  // manos juntas (gasshō) y bolita de las joyas
  const hands = new TH.Mesh(new TH.SphereGeometry(.1, 12, 10), stone); hands.scale.set(1, 1.5, .8); hands.position.set(0, 1.12, .44); g.add(hands);
  // cabeza: redonda y lisa, cara serena con ojos cerrados
  const head = new TH.Group(); head.position.y = 1.78; g.add(head);
  const hd = new TH.Mesh(new TH.SphereGeometry(.34, 24, 18), stone); hd.scale.set(1, .95, .95); head.add(hd);
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.TorusGeometry(.065, .014, 6, 12, Math.PI), dark); e.position.set(x * .12, .02, .3); e.rotation.z = Math.PI; head.add(e); const ear = new TH.Mesh(new TH.SphereGeometry(.08, 10, 8), stone); ear.scale.set(.5, 1.5, .7); ear.position.set(x * .33, -.02, 0); head.add(ear); });
  const sm = new TH.Mesh(new TH.TorusGeometry(.06, .012, 6, 12, Math.PI), dark); sm.position.set(0, -.12, .31); sm.rotation.z = Math.PI; head.add(sm);
  const ur = new TH.Mesh(new TH.SphereGeometry(.022, 8, 6), dark); ur.position.set(0, .14, .32); head.add(ur);
  [-1, 1].forEach(x => { const ck = new TH.Mesh(new TH.SphereGeometry(.06, 8, 6), new TH.MeshBasicMaterial({ color: 0xff9a9a, transparent: true, opacity: .35 })); ck.scale.z = .3; ck.position.set(x * .2, -.07, .3); head.add(ck); });
  // babero rojo (yodarekake)
  const bibM = new TH.MeshStandardMaterial({ color: o.bib || 0xd7261e, roughness: .85, side: 2 }); const bib = new TH.Mesh(new TH.CylinderGeometry(.3, .63, .52, 24, 1, true, -.85, 1.7), bibM); bib.position.y = 1.27; g.add(bib); g.userData.bib = bibM;
  const tie = new TH.Mesh(new TH.TorusGeometry(.24, .03, 6, 20), bibM); tie.rotation.x = Math.PI / 2; tie.position.y = 1.58; g.add(tie);
  // gorrito tejido
  const cap = new TH.Group(); head.add(cap); g.userData.cap = cap; g.userData.head = head;
  const capM = new TH.MeshStandardMaterial({ color: o.capCol || 0xd7261e, map: knitTex(), roughness: 1 }); g.userData.capM = capM;
  let ultimo;
  const build = (kind) => {
    if (kind === ultimo) return;
    ultimo = kind;
    for (const c of cap.children.slice()) {
      cap.remove(c);
      c.geometry.dispose();
      if (c.material !== capM) c.material.dispose();
    }
    if (!kind) { const sn = new TH.Mesh(new TH.SphereGeometry(.35, 20, 10, 0, Math.PI * 2, 0, Math.PI * .42), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .95, emissive: 0xe8f0ff, emissiveIntensity: .25 })); sn.position.y = .04; cap.add(sn); return; }
    const dome = new TH.Mesh(new TH.SphereGeometry(.37, 24, 14, 0, Math.PI * 2, 0, Math.PI * .52), capM); dome.position.y = .02; dome.scale.y = 1.12; cap.add(dome);
    const brim = new TH.Mesh(new TH.TorusGeometry(.35, .06, 10, 28), capM); brim.rotation.x = Math.PI / 2; brim.position.y = kind === 'fold' ? .1 : .03; brim.scale.z = kind === 'fold' ? 2 : 1; cap.add(brim);
    if (kind === 'pom' || kind === 'ear') { const pm = new TH.Mesh(new TH.IcosahedronGeometry(.12, 2), new TH.MeshStandardMaterial({ color: o.pom || 0xffffff, roughness: 1, flatShading: true })); pm.position.y = .46; cap.add(pm); }
    if (kind === 'fold') { const tip = new TH.Mesh(new TH.ConeGeometry(.16, .3, 16), capM); tip.position.set(0, .46, -.06); tip.rotation.x = -.5; cap.add(tip); }
    if (kind === 'ear') [-1, 1].forEach(x => { const f = new TH.Mesh(new TH.SphereGeometry(.12, 12, 8), capM); f.scale.set(.5, 1.1, .9); f.position.set(x * .34, -.12, 0); cap.add(f); const str = new TH.Mesh(new TH.CylinderGeometry(.012, .012, .3, 5), capM); str.position.set(x * .34, -.34, 0); cap.add(str); }); };
  build(o.cap === undefined ? 'pom' : o.cap); g.userData.setCap = build;
  // molinillo de viento (kazaguruma) en la mano
  if (o.pin !== false) { const pin = pinwheel(o.pinCol); pin.position.set(.32, 1.25, .3); g.add(pin); g.userData.pin = pin; }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
const pinwheel = (cols = [0xff5a8a, 0x3dbbff, 0xffd23a, 0x5ad87a]) => { const TH = T(), g = new TH.Group(), stick = new TH.Mesh(new TH.CylinderGeometry(.015, .015, .7, 5), new TH.MeshStandardMaterial({ color: 0xf2e6c8 })); stick.position.y = -.25; g.add(stick);
  const hub = new TH.Group(); hub.position.y = .1; g.add(hub); for (let k = 0; k < 4; k++) { const b = new TH.Mesh(new TH.ConeGeometry(.12, .2, 3), new TH.MeshStandardMaterial({ color: cols[k % cols.length], roughness: .5, side: 2 })); b.scale.z = .15; b.position.set(Math.cos(k * Math.PI / 2) * .1, Math.sin(k * Math.PI / 2) * .1, 0); b.rotation.z = k * Math.PI / 2; hub.add(b); }
  g.userData.hub = hub; return g; };
// jizō pequeños de las filas (una sola malla con colores, para que el iPad vaya rápido)
const smallJizo = (B, x, y, z, s, ry, v) => { const X = G.FZ_S2, st = X.pick([0xa9a59c, 0xb4b0a6, 0x9c988e, 0xbab6ac]), red = [0xd7261e, 0xc81e1a, 0xe0302a, 0xd7261e, 0xb01a16][v % 5], white = 0xf6f2ea;
  B.add('cyl', x, y + .1 * s, z, .7 * s, .2 * s, .7 * s, 0x8a867e, ry); B.add('sph', x, y + .55 * s, z, .56 * s, .8 * s, .5 * s, st, ry); B.add('sph', x, y + 1.04 * s, z, .44 * s, .42 * s, .42 * s, st, ry);
  B.add('cone', x + Math.sin(ry) * .14 * s, y + .74 * s, z + Math.cos(ry) * .14 * s, .5 * s, .34 * s, .2 * s, red, ry, Math.PI);
  const cap = v % 4; B.add('sph', x, y + 1.16 * s, z, .47 * s, .34 * s, .47 * s, red, ry); B.add('cyl', x, y + 1.12 * s, z, .48 * s, .07 * s, .48 * s, cap === 1 ? white : red, ry);
  if (cap === 0 || cap === 2) B.add('sph', x, y + 1.36 * s, z, .16 * s, .16 * s, .16 * s, white); if (cap === 3) B.add('cone', x, y + 1.4 * s, z, .2 * s, .28 * s, .2 * s, red, ry);
  if (cap === 2) [-1, 1].forEach(sd => B.add('sph', x + Math.cos(ry) * sd * .22 * s, y + .98 * s, z - Math.sin(ry) * sd * .22 * s, .1 * s, .22 * s, .12 * s, red, ry)); };
// Torre de Tokio: celosía roja y blanca con dos miradores
const tokyoTower = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), O = 0xf0501e, W = 0xf6f4ee, H = 62; const band = (y) => Math.floor(y / H * 11) % 2 ? W : O;
  const half = (y) => lerp(9, 1.1, Math.pow(y / H, .62));
  for (let y = 0; y < H; y += 2.2) { const h0 = half(y), h1 = half(y + 2.2), c = band(y); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => B.seg([sx * h0, y, sz * h0], [sx * h1, y + 2.2, sz * h1], .28, 0, c, 'cyl'));
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => { const px = dx ? dx * h0 : 0, pz = dz ? dz * h0 : 0; const a = [dx ? px : -h0, y, dz ? pz : -h0], b = [dx ? dx * h1 : h1, y + 2.2, dz ? dz * h1 : h1]; B.seg(a, b, .1, 0, c, 'cyl'); const a2 = [dx ? px : h0, y, dz ? pz : h0], b2 = [dx ? dx * h1 : -h1, y + 2.2, dz ? dz * h1 : -h1]; B.seg(a2, b2, .1, 0, c, 'cyl'); });
    if (y % 6.6 < 2.2) B.add('box', 0, y, 0, h0 * 2, .2, h0 * 2, c); }
  // miradores (principal y superior) y antena
  B.add('box', 0, 25, 0, 7, 2.6, 7, W).add('box', 0, 26.5, 0, 7.6, .4, 7.6, O).add('box', 0, 25, 0, 7.04, 1.2, 7.04, 0x6aa0c8);
  B.add('box', 0, 44, 0, 3.4, 1.6, 3.4, W).add('box', 0, 44, 0, 3.44, .7, 3.44, 0x6aa0c8);
  B.add('cyl', 0, H + 6, 0, .5, 14, .5, O).add('cyl', 0, H + 14, 0, .2, 6, .2, W);
  const g = new TH.Group(); g.add(B.mesh({ m: { roughness: .5, flatShading: true } })); return g; };
// Daiden (salón principal) con techo verde de cobre y la puerta Sangedatsumon
const daiden = () => { const FX2 = G.FZ_FX2; return FX2.hall({ w: 9, d: 5.6, h: 2.2, ph: .9, post: 0x8a2a1e, wall: 0xf3ece0, roof: 0x5a8a7a, rh: 2.8, bay: 1.4 }); };

// ---------- decoración ----------
const decor = (st, S, B) => { const TH = T(), X = G.FZ_S2, FX2 = G.FZ_FX2, s = st.s, w = X.W.zojoji, H = (x, z) => X.H(w, x, z), N = S.nodes; X.seed(1311);
  X.swapTemple(S, daiden()); X.placeTemple(S, w, 0, -21.4, 0);
  X.life(st, S, w, { area: [-30, 30, -23, 23], grass: 2600, flowers: 0, gcols: [0xb8ccb8, 0xc8d8c8, 0xa8bca8, 0xdde8dc], fcols: [0xffffff], bf: 0, birds: 6 });
  // Sangedatsumon junto a la salida
  { const n0 = N[S.startAt], gt = FX2.gate({ w: 6, d: 2.6, h: 3.2, post: 0x8a2a1e, roof: 0x3a3a40, side: 0xf3ece0, sideH: 2.8, mid: .34 }); gt.position.set(n0.x, H(n0.x, n0.z + 6.2), n0.z + 6.2); gt.scale.setScalar(.95); s.add(gt); X.occl(st, S, gt); }
  // Torre de Tokio detrás del templo
  { const tw = tokyoTower(); tw.position.set(20, -2, -62); s.add(tw); }
  // ciudad a lo lejos
  { const CB = FX2.B(); for (let k = 0; k < 70; k++) { const x = rnd(-120, 120), z = rnd(-150, -80), h = rnd(8, 34), c = [0xd8dde4, 0xc4ccd6, 0xe8ecf0, 0xb4bcc8][k % 4]; if (Math.abs(x - 20) < 12 && z > -100) continue; CB.add('box', x, h / 2 - 2, z, rnd(6, 12), h, rnd(6, 12), c); } s.add(CB.mesh({ m: { roughness: .9 } })); }
  const R = X.Merge(), JB = FX2.B();
  // filas de jizō pequeños a ambos lados del jardín y en las orillas de los caminos
  let v = 0; (w.garden || []).concat([N.findIndex(n => n.nx.includes((w.garden || [])[0]))]).forEach(id => { const n = N[id]; if (!n) return; n.nx.forEach(bi => { const m = N[bi], dx = m.x - n.x, dz = m.z - n.z, L = Math.hypot(dx, dz) || 1, ry = Math.atan2(dx, dz);
    for (let d = .7; d < L - .5; d += .75) [-1, 1].forEach(sd => [1.75, 2.45].forEach((off, row) => { const x = n.x + dx * d / L - dz / L * off * sd, z = n.z + dz * d / L + dx / L * off * sd; if (N.some(q => Math.hypot(q.x - x, q.z - z) < 1.6)) return; if (!X.clear(w, N, x, z, 1.5, 1.25)) return; smallJizo(JB, x, H(x, z), z, row ? .55 : .5, ry + sd * Math.PI / 2, v++); })); }); });
  X.scatter(st, S, w, (x, z) => { for (let k = 0; k < 5; k++) smallJizo(JB, x + k * .62 - 1.2, H(x, z), z, .5, 0, v++); return 1; }, 16, [-30, 30, -22, 22], { rn: 2.6, re: 2.2, tr: 4 });
  s.add(JB.mesh({ noise: .03 }));
  // molinillos de viento que giran (todos juntos en una InstancedMesh por color)
  { const spots = []; X.scatter(st, S, w, (x, z) => { spots.push([x, H(x, z), z]); return 1; }, 90, [-28, 28, -20, 20], { rn: 1.5, re: 1.2, tr: 2 });
    const cols = [0xff5a8a, 0x3dbbff, 0xffd23a, 0x5ad87a], bl = new TH.ConeGeometry(.14, .24, 3); bl.scale(1, 1, .15); const IM = cols.map(c => { const m = new TH.InstancedMesh(bl, new TH.MeshStandardMaterial({ color: c, roughness: .5, side: 2 }), spots.length); m.castShadow = true; s.add(m); return m; });
    spots.forEach(([x, y, z]) => { R.add('cyl', x, y + .45, z, .03, .9, .03, 0xf2e6c8); }); const o = new TH.Object3D();
    st.upd.push((t) => { spots.forEach(([x, y, z], k) => { const a0 = t * (3 + (k % 3)) + k; for (let j = 0; j < 4; j++) { const a = a0 + j * Math.PI / 2; o.position.set(x + Math.cos(a) * .12, y + .92 + Math.sin(a) * .12, z); o.rotation.set(0, 0, a); o.updateMatrix(); IM[j].setMatrixAt(k, o.matrix); } }); IM.forEach(m => { m.instanceMatrix.needsUpdate = true; }); }); }
  // ginkgos dorados de invierno, pinos con nieve y faroles de piedra
  X.scatter(st, S, w, () => X.maple(X.sR(1.1, 1.5), [0xffd23a, 0xf5c21a, 0xffe06a, 0xe8b21a]), 22, [-31, 31, -24, 24], { tr: 7 });
  X.scatter(st, S, w, () => { const p = X.pine2(X.sR(1.1, 1.6)); const sn = new TH.Mesh(new TH.ConeGeometry(1.4, .6, 10), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .95 })); sn.position.y = 3.1; p.add(sn); return p; }, 20, [-32, 32, -25, 25], { tr: 7 });
  X.scatter(st, S, w, (x, z) => { X.rocks(R, x, H(x, z), z, X.sR(.5, 1), 0x8a8a92); R.add('sph', x, H(x, z) + .5, z, .9, .3, .9, 0xffffff); return 1; }, 16, [-31, 31, -24, 24], { tr: 5 });
  X.scatter(st, S, w, (x, z) => { X.bush(R, x, H(x, z), z, X.sR(.8, 1.2), 0x3a6a3a); R.add('sph', x, H(x, z) + .7, z, 1, .35, 1, 0xffffff); return 1; }, 22, [-31, 31, -24, 24], { tr: 5 });
  s.add(R.mesh());
  X.mountains(s, [0xb8c4d8, 0xc8d2e2, 0xd8e0ec], -125);
  // nieve suave que cae
  { const n = 1400, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = rnd(-34, 34); pos[k * 3 + 1] = rnd(0, 24); pos[k * 3 + 2] = rnd(-26, 26); }
    const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const sm = new TH.PointsMaterial({ map: st.glow, color: 0xffffff, size: .34, transparent: true, opacity: .95, depthWrite: false }); const sn = new TH.Points(gg, sm); sn.frustumCulled = false; s.add(sn);
    st.upd.push((t, dt) => { const p = gg.attributes.position; for (let k = 0; k < n; k++) { let y = p.getY(k) - dt * (1 + (k % 4) * .3); if (y < 0) y += 24; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(t * .8 + k) * dt * .4); } p.needsUpdate = true; }); }
};

// ---------- mecánica: Kasa-jizō ----------
const MEC = G.FZ_MECA, U = MEC && MEC.util;
const jizoTile = () => MEC.emblem('mec-jizo', '#7a0d08', (g, emb) => { emb(() => { g.beginPath(); g.ellipse(128, 176, 58, 50, 0, 0, 7); g.moveTo(186, 104); g.arc(128, 104, 58, 0, Math.PI * 2); }, '#f2efe8', '#c8c2b6', 12);
  g.fillStyle = '#d7261e'; g.beginPath(); g.arc(128, 98, 62, Math.PI, 0); g.closePath(); g.fill(); g.fillRect(64, 92, 128, 14); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 32, 16, 0, 7); g.fill();
  g.fillStyle = '#d7261e'; g.beginPath(); g.moveTo(84, 150); g.lineTo(172, 150); g.lineTo(128, 200); g.closePath(); g.fill(); g.strokeStyle = '#4a4640'; g.lineWidth = 5; [[108, 124], [148, 124]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, Math.PI * .15, Math.PI * .85); g.stroke(); }); });
// Una grulla de papel nace de la nieve del gorro. Los pliegues son rígidos.
const grulla = st => {
  const TH = T(), bird = new TH.Group();
  const paper = new TH.MeshBasicMaterial({ vertexColors: true, side: TH.DoubleSide, toneMapped: false });
  const fold = faces => {
    const geo = new TH.BufferGeometry(), xyz = [], rgb = [];
    for (const [color, ...vertices] of faces) {
      const ink = new TH.Color(color);
      for (const v of vertices) { xyz.push(...v); rgb.push(ink.r, ink.g, ink.b); }
    }
    geo.setAttribute('position', new TH.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('color', new TH.Float32BufferAttribute(rgb, 3));
    const mesh = new TH.Mesh(geo, paper); bird.add(mesh); return mesh;
  };
  const tail = [-.84, .38, 0], chest = [.29, .03, 0], neck = [.53, .53, 0], belly = [0, -.17, 0];
  fold([
    [0xffdb86, tail, belly, [.03, .05, 0]],
    [0xfff9df, belly, chest, [0, .17, 0]],
    [0xffefbd, [.08, .04, 0], chest, neck],
    [0xe94132, neck, [.46, .4, 0], [.76, .36, 0]]
  ]);
  const wings = [1, -1].map(side => {
    const tip = [-.43, 0, side * .87], hinge = [-.2, 0, 0], crease = [.05, .11, 0];
    return fold([
      [0xb3233d, hinge, crease, tip],
      [0xff5a39, crease, [.24, 0, 0], tip],
      [0xffc554, [.24, 0, 0], [.3, 0, 0], tip]
    ]);
  });
  bird.visible = false; st.s.add(bird);
  const start = new TH.Vector3();
  let age;
  st.upd.push((t, dt) => {
    if (!bird.visible) return;
    const u = (age += dt) / 2.1;
    if (u >= 1) { bird.visible = false; return; }
    const beat = Math.sin(6 * Math.PI * u), arc = Math.sin(Math.PI * u);
    bird.position.copy(start);
    bird.position.x += 1.55 * u - 1.8 * Math.sin(1.35 * Math.PI * u);
    bird.position.y += 2.35 + u * 1.5 + .5 * arc - .065 * beat;
    bird.position.z += .6 * arc;
    bird.rotation.set(.18, -.36, .15 + .13 * beat);
    bird.scale.setScalar(Math.min(1, arc * 2.2));
    wings[0].rotation.x = -.26 - .85 * beat;
    wings[1].rotation.x = -wings[0].rotation.x;
  });
  return origin => {
    if ((window.KCINE && window.KCINE.off()) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    age = 0; start.copy(origin); bird.visible = true;
  };
};

const DEF = {
  names: { jizo: 'Jizō grande' },
  setup(st, S) { const X = S.mecX; S.mec.hat = S.mec.hat || {}; X.J = {}; X.grulla = grulla(st);
    U.spread(S, 4).forEach(at => { MEC.markTile(S, at, 'jizo', 0xd7261e, jizoTile()); const p = U.besideTile(S, at, 2.2, 1.9, 1.5); if (!p) return; const j = jizo({ cap: null, bib: 0xd7261e }); j.position.copy(p); const n = S.nodes[at]; j.rotation.y = Math.atan2(n.x - p.x, n.z - p.z) * .3; j.scale.setScalar(1.25); st.s.add(j); X.J[at] = { g: j, home: p.clone(), ry: j.rotation.y }; });
    st.upd.push((t) => Object.values(X.J).forEach((J, k) => { const pin = J.g.userData.pin; if (pin) pin.userData.hub.rotation.z = t * 4 + k; if (!J.busy) J.g.userData.head.rotation.z = Math.sin(t * .8 + k) * .04; }));
    this.refresh(S); },
  refresh(S) { const X = S.mecX; Object.entries(X.J).forEach(([at, J]) => { const who = S.mec.hat[at]; if (who == null) { J.g.userData.setCap(null); J.g.userData.bib.color.set(0xd7261e); return; } J.g.userData.capM.color.set(0xd7261e); J.g.userData.setCap(['pom', 'fold', 'ear', 'pom'][who % 4]); J.g.userData.bib.color.set(COLS[who] || '#d7261e'); }); },
  tour(S, P) { const X = S.mecX, k = Object.keys(X.J)[0]; const J = k != null ? X.J[k] : null; return [
    { t: `En Japón cuentan el cuento de <b>Kasa-jizō</b>: un abuelito le puso sombreros a unos jizō que tenían frío en la nieve… ¡y en la noche los jizō le llevaron regalos!`, at: J ? J.g.position.clone().setY(J.g.position.y + 2) : P(S.startAt), d: 6, h: 3, act: 'wave' },
    { t: `Estos <b>jizō grandes</b> tienen la cabeza llena de nieve. Si pasas o caes junto a uno, puedes regalarle un <b>gorrito de lana</b> por ${HAT} fichas. Se queda con un babero de tu color: ¡es tu jizō!`, at: k != null ? P(+k) : P(S.startAt), d: 8, h: 5 },
    { t: `Y al empezar cada ronda, tus jizō <b>vienen saltando hasta ti con un regalo</b>: ${GIFT} fichas cada uno. Hay 4 jizō: ¡el que llegue primero se lo queda!`, at: k != null ? P(+k) : P(S.startAt), d: 10, h: 7, act: 'cheer' }]; },
  // regalar gorrito (al pasar o al caer)
  async offer(i, A, at, landed) { const S = A.S, st = S.st, X = S.mecX, J = X.J[at], p = S.pl[i]; if (!J) { if (landed) A.addF(i, 3); return; }
    const own = S.mec.hat[at]; if (own != null) { if (landed) { if (own === i) { await A.banner(`<b>Tu jizō te saluda</b><small>+2 fichas</small>`, 1200); A.addF(i, 2); } else A.addF(i, 3); } return; }
    let go; if (A.human(i)) go = (await A.ask(`<h3>Un jizō con frío</h3><p>Tiene la cabeza cubierta de nieve. ¿Le regalas un gorrito de lana por <b>${HAT} fichas</b>? Cada ronda te traerá <b>${GIFT} fichas</b>.</p>`, ['Seguir', `Regalar gorrito (${HAT})`], [false, p.f < HAT])) === 1;
    else go = p.f >= HAT + (A.cpuLv(i) === 0 ? 0 : 2) && (S.rounds - S.round >= 2) && Math.random() < (A.cpuLv(i) === 2 ? .95 : .7);
    if (!go) { if (landed) A.addF(i, 3); return; }
    J.busy = 1; st.look(J.g.position.clone().setY(J.g.position.y + 2), 5.5, 2.2, 1.2); A.act(p.obj, 'jump', 1); await A.flowF(i, null, HAT, { dst: J.g, cam: false });
    // la nieve cae de la cabeza y el gorrito se teje de abajo hacia arriba
    const cap = J.g.userData.cap; st.burst(J.g.position.clone().setY(J.g.position.y + 2.5), ['#ffffff', '#e8f0ff'], 30, { spd: 2.5, size: .4 }); U.noise(0, .3, .05, 3000);
    S.mec.hat[at] = i; this.refresh(S); X.grulla(J.g.position); cap.scale.set(1, .01, 1); for (let k = 0; k < 6; k++) setTimeout(() => U.tone(1200 + k * 90, 0, .05, 'triangle', .03), k * 90);
    await st.tween(900, (k) => { cap.scale.set(1 + Math.sin(k * Math.PI) * .1, Math.max(.01, k), 1 + Math.sin(k * Math.PI) * .1); }); st.burst(J.g.position.clone().setY(J.g.position.y + 2.6), [COLS[i], '#d7261e', '#ffffff'], 24, { spd: 2 });
    // el jizō abre los ojos un momentito y hace reverencia
    const hd = J.g.userData.head; await st.tween(700, (k) => { hd.rotation.x = Math.sin(k * Math.PI) * .45; }); U.bell(784, 0, .5, .06); U.bell(1175, .12, .6, .05);
    await A.banner(`<b>¡${p.name} le regaló un gorrito!</b><small>Este jizō ahora es suyo: cada ronda le traerá ${GIFT} fichas</small>`, 1700); J.busy = 0; A.focus(i); },
  async pass(i, A, at) { await this.offer(i, A, at, false); },
  async land(i, A, n) { await this.offer(i, A, S2(A).pl[i].pos, true); },
  // al empezar la ronda: los jizō con gorrito saltan hasta su dueño con un regalo
  async round(A) { const S = A.S, st = S.st, X = S.mecX; const own = Object.entries(S.mec.hat).filter(([at]) => X.J[at]); if (!own.length || S.round === 1) return;
    await MEC.card(A, '笠地蔵', '¡Los jizō traen regalos!', 'Como en el cuento de Kasa-jizō', '#d7261e', 1500, 'premio');
    for (const [at, i] of own) { const J = X.J[at], p = S.pl[i]; if (!p || !p.obj) continue; J.busy = 1; const g = J.g, a = J.home.clone(), b = p.obj.position.clone();
      const dir = b.clone().sub(a); dir.y = 0; const Ld = dir.length(); const stop = Ld > 2.2 ? a.clone().add(dir.multiplyScalar((Ld - 1.8) / Ld)) : a.clone(); stop.y = U.gH(S, stop.x, stop.z) || b.y - .3;
      g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); st.look(a.clone().setY(a.y + 1.5), 9, 5);
      // saltitos en su lugar y luego salta hasta el jugador (con huellas de nieve)
      for (let k = 0; k < 2; k++) await st.tween(260, (q) => { g.position.y = a.y + Math.sin(q * Math.PI) * .5; });
      const hops = Math.max(2, Math.round(a.distanceTo(stop) / 2.4)); for (let k = 0; k < hops; k++) { const p0 = a.clone().lerp(stop, k / hops), p1 = a.clone().lerp(stop, (k + 1) / hops); p0.y = lerp(a.y, stop.y, k / hops); p1.y = lerp(a.y, stop.y, (k + 1) / hops);
        U.tone(520 + k * 30, 0, .08, 'sine', .05, 700); await st.tween(Math.max(160, 340 - hops * 8), (q) => { g.position.lerpVectors(p0, p1, q); g.position.y += Math.sin(q * Math.PI) * 1.1; g.scale.set(1.25, 1.25 * (1 + Math.sin(q * Math.PI) * .08), 1.25); st.look(g.position.clone(), 9, 5); }, (t) => t); st.burst(p1.clone().setY(p1.y + .1), ['#ffffff'], 5, { spd: 1, size: .3, life: 400 }); }
      await st.tween(500, (q) => { g.userData.head.rotation.x = Math.sin(q * Math.PI) * .45; }); await A.flowF(null, i, GIFT, { src: g }); A.act(p.obj, 'cheer', 1.4);
      // vuelve a su lugar (un salto grande)
      const s0 = g.position.clone(); await st.tween(700, (q) => { g.position.lerpVectors(s0, a, q); g.position.y = lerp(s0.y, a.y, q) + Math.sin(q * Math.PI) * 3; }); g.position.copy(a); g.rotation.y = J.ry; g.scale.setScalar(1.25); J.busy = 0; }
    await A.sleep(200); }
};
const S2 = (A) => A.S;

const reg = () => { const X = G.FZ_S2; if (!X || !G.FZ_MECA) return false; X.PATHS.zojoji = PATH; const bi = G.FZ_BOARDS.indexOf(BOARD); G.FZ_LAYOUT[bi] = layout;
  G.FZ_SCENE = G.FZ_SCENE || {}; G.FZ_SCENE.zojoji = { ground: X.buildGround, decor, leaves: [0xffd23a, 0xf5c21a, 0xffffff] }; G.FZ_MECA.defs.zojoji = DEF; return true; };
if (!reg()) document.addEventListener('DOMContentLoaded', reg);
G.FZ_JIZO = jizo;
})();
