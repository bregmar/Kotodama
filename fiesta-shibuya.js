// Kotodama: tablero «Cruce de Shibuya» (pedido de Mario 2026-12-18): una ciudad típica de Tokio, distinta a los mapas de templos.
// En el centro, el famoso cruce Scramble: los autos pasan por turnos y luego TODOS los peatones cruzan a la vez (también en diagonal).
// Alrededor, edificios que recuerdan a los reales (la torre de cristal con la pantalla gigante, la torre cilíndrica de moda,
// el rascacielos de cristal, las vías elevadas del tren con la estación, la plaza del perro fiel con su vagón verde) y un templo
// escondido entre árboles en medio de la ciudad. La pantalla gigante muestra a un gatito propio (dibujado aquí) jugando con su ovillo.
// Sin marcas ni logotipos reales: los letreros son palabras comunes en japonés.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const lerp = (a, b, t) => a + (b - a) * t, ease = (k) => k * k * (3 - 2 * k), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let SEED = 9; const sr = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647, sR = (a, b) => a + sr() * (b - a), pick = (a) => a[Math.floor(sr() * a.length)];
const GW = 96, GD = 78;               // tamaño del suelo de la ciudad
const AV = 5;                          // medio ancho de las avenidas (la N-S en x=0 y la E-O en z=0)
const XB = [5.6, 8.4];                 // franja de los pasos de cebra alrededor del cruce
const RX = -17, RY = 5.4;              // vías elevadas del tren (eje x y altura de la losa)
const LANE = 2.5;                      // carriles (se maneja por la izquierda, como en Japón)
const QF = { x: -10.5, z: -12.4, w: 7.8, d: 10.8, h: 10.5 }; // la torre de cristal con la pantalla del gatito

const BOARD = { id: 'shibuya', n: 'Cruce de Shibuya', city: 'Tokio · Shibuya, la gran ciudad', kanji: '渋谷', emb: '猫', dato: 'El cruce Scramble de Shibuya, en Tokio, es uno de los más transitados del mundo: cuando se pone el verde, hasta 3.000 personas cruzan a la vez en todas direcciones, también en diagonal. Junto a la estación está la estatua de Hachikō, un perro akita que esperó a su dueño ahí casi 10 años.', diff: 3, nophoto: true, map: 'img/fiesta/maps/shibuya.webp',
  sky: ['#3b4f9a', '#f4a37a', '#ffe0b0'], ground: 0xc9c6bf, accent: 0xe0392b,
  d: 'Una gran ciudad de Tokio. En el centro del Scramble avanza por la flecha verde. Cambia con cada turno y la siguiente ronda empieza al revés. La pantalla gigante muestra a un gatito jugando, el tren pasa por las vías elevadas y el templo se esconde entre árboles en medio de los rascacielos.',
  rules: ['En el centro sigue la flecha verde. El semáforo cambia al pasar el turno y cada ronda empieza al revés',
    'Hay cuatro cruces entre las avenidas, el centro y la calle de las tiendas',
    'En las estrellas puedes seguir a la multitud, atrapar el ovillo o tomar el expreso hasta dos pasos antes del templo',
    'Disponible desde el principio, junto al Sensō-ji'],
  bevTxt: 'En el centro, la gente te guía por el semáforo verde. Puedes seguirla o quedarte. Las estrellas traen el expreso, el ovillo del gato o hasta tres pasos gratis.' };
G.FZ_BOARDS.push(BOARD);
// orden de desbloqueo: Shibuya es un tablero de inicio, abierto como el Sensō-ji (comparte el rango 0, así no recorre el de nadie);
// ganarlo abre el siguiente igual que ganar el Sensō-ji.
{ const R0 = G.FZ_RANK; G.FZ_RANK = (bi) => { const B = G.FZ_BOARDS[bi]; if (B && B.id === 'shibuya') return 0; return R0 ? R0(bi) : bi; }; }

// ---------- utilidades ----------
const canvasTex = (w, h, draw) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; return t; };
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .7 }, o));
const JP = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","WenQuanYi Zen Hei",sans-serif';
const JPM = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","WenQuanYi Zen Hei",serif';
const shade = (hex, k) => { const c = new (T().Color)(hex); c.offsetHSL(0, 0, k); return c.getHex(); };
// zonas que deben quedar libres (camino, avenidas, vías del tren)
const onRoad = (x, z, m = 0) => Math.abs(x) < AV + 1.2 + m || Math.abs(z) < AV + 1.2 + m;

// =====================================================================
// MAPA DE CASILLAS
// =====================================================================
const layout = () => { const X = G.FZ_S2, g = X.graph(); X.seed(97); const pat = X.pat;
  const w = { path: 'shibuya', gw: GW, gd: GD, island: X.blob(0, 0, 400, 400, 0, 0), terr: [], ponds: [], rivers: [], grass: 0xffffff, rock: 0xffffff, deck: 0,
    mood: { sky: ['#2f4a9a', '#f29a78', '#ffd9a6'], sun: 0xffc48a, sunI: 2.6, hemi: ['#ffe6d0', '#4a4a5a'], hemiI: 1.15, fill: 0x9ab0ff, fillI: .6, fog: ['#ecd2c6', 80, 230], exp: 1.08, glow: [.2, .62], sunPos: [-22, 20, 6], sunGlow: 'rgba(255,214,160,1)', cloud: 'rgba(255,226,214,.55)' } };
  // calle de las afueras (sentido horario): sale junto al templo del lado este, baja, cruza el sur, sube por el oeste y vuelve por el norte al templo
  const L = g.loop([[26.5, -11.2], [26.5, 6], [25.6, 17], [20, 20.5], [6, 20.5], [-8, 20.5], [-20, 20.5], [-25.6, 17], [-26.5, 6], [-26.5, -8], [-25.6, -17], [-18, -20.5], [-8, -20.5], [6, -20.5], [20, -20.5], [25.6, -17.6], [26.5, -15]], 48,
    pat('bbebrbsbbibrbebbrbbebsbbibrbbebrbbibsbbrbebbib'));
  const N = g.N, nr = (x, z) => g.near(L, x, z), snap = (i, x, z) => { if (x != null) N[i].x = x; if (z != null) N[i].z = z; return i; };
  N[L[0]].k = 'start'; const sh = L[L.length - 1]; N[sh].k = 'shrine';
  const top = snap(nr(0, -20.5), 0, -20.5), bot = snap(nr(0, 20.5), 0, 20.5), lef = snap(nr(-26.5, 0), -26.5, 0), rig = snap(nr(26.5, 0), 26.5, 0);
  const hub = g.add(0, 0, 'jct', { hub: 1 });
  // A: la avenida del norte, entre la torre de la pantalla y la torre cilíndrica, baja hasta el cruce
  g.branch(top, hub, [[0, -15.5], [0, -10.5], [0, -4.6]], pat('bxe'));
  // B: la avenida del oeste: pasa bajo las vías del tren y la estación hasta el cruce
  g.branch(lef, hub, [[-21.4, 0], [-15.8, 0], [-10.5, 0], [-4.6, 0]], pat('bxbe'));
  // desde el centro del Scramble: hacia el sur o hacia el este
  g.branch(hub, bot, [[0, 4.6], [0, 10.5], [0, 15.5]], pat('ebx'));
  g.branch(hub, rig, [[4.6, 0], [10.5, 0], [15.5, 0], [21, 0]], pat('bxbr'));
  // C: la calle de las tiendas (arco de neón): atajo de la esquina sureste, con tienda
  const jC = nr(26.5, 8.5); g.branch(jC, nr(12, 20.5), [[22.2, 11], [18.6, 13.8], [15.2, 16.8]], pat('sxi'));
  // casillas ⭐ también en la calle de las afueras: junto a la estación (tren) y frente a la torre de cristal (gatito)
  N[nr(-26.5, 11)].k = 'bev'; N[nr(-20, -20.5)].k = 'bev'; N[nr(16, 20.5)].k = 'bev'; { const q = N.findIndex(n => Math.hypot(n.x + 10.5, n.z) < .5); if (q >= 0) N[q].k = 'bev'; }
  N.forEach(n => { n.y = 0; if (n.k !== 'bev') return; const dq = Math.hypot(n.x - QF.x, n.z - QF.z); n.ev = n.x < -14 ? 'tren' : dq < 13.5 ? 'gatito' : 'scramble'; });
  // la casilla del tren que lleva junto al templo
  w.trainTo = L[L.length - 3]; w.trainBack = L[1];
  return X.finalize('shibuya', g, w, { start: L[0], shrine: sh }); };

// =====================================================================
// TEXTURA DEL SUELO: banquetas, asfalto, pasos de cebra (también en diagonal), líneas, «止まれ», plaza y bosque del templo
// =====================================================================
const SC = 2048 / GW; // píxeles por unidad
const cityTex = (foot) => canvasTex(2048, Math.round(GD * SC), (g, W, H) => { const px = (x) => (x + GW / 2) * SC, pz = (z) => (z + GD / 2) * SC, U = SC;
  // banqueta de losas grises cálidas
  const tile = document.createElement('canvas'); tile.width = tile.height = 64; { const t = tile.getContext('2d'); t.fillStyle = '#cbc7bf'; t.fillRect(0, 0, 64, 64);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) { const v = 196 + Math.random() * 22 | 0; t.fillStyle = `rgb(${v},${v - 3},${v - 9})`; t.fillRect(k * 16 + 1, j * 16 + 1, 14, 14); } }
  g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W, H);
  // plaza del perro fiel (losas de piedra más cálidas) y bosque del templo (grava y musgo)
  g.fillStyle = '#c9b89a'; g.fillRect(px(-15), pz(5.8), (15 - 5.8) * U, (17.6 - 5.8) * U);
  g.strokeStyle = 'rgba(120,100,80,.35)'; g.lineWidth = 2; for (let x = -15; x < -5.8; x += 1.2) { g.beginPath(); g.moveTo(px(x), pz(5.8)); g.lineTo(px(x), pz(17.6)); g.stroke(); } for (let z = 5.8; z < 17.6; z += 1.2) { g.beginPath(); g.moveTo(px(-15), pz(z)); g.lineTo(px(-5.8), pz(z)); g.stroke(); }
  g.fillStyle = '#5f8f42'; g.fillRect(px(29.2), pz(-25), 19 * U, 18.4 * U); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '40,80,30' : '140,190,90'},${Math.random() * .35})`; g.beginPath(); g.arc(px(sR(29.4, 48)), pz(sR(-25, -6.8)), Math.random() * 9 + 2, 0, 7); g.fill(); }
  g.fillStyle = '#ddd3bc'; g.fillRect(px(28.6), pz(-17), 10 * U, 3 * U); g.fillRect(px(30.4), pz(-20.4), 7.6 * U, 10 * U); g.fillRect(px(29.4), pz(-9.4), 3 * U, 2.6 * U);
  // sombra suave al pie de cada edificio
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(40,36,44,.4)'; foot.forEach(f => { g.save(); g.translate(px(f.x), pz(f.z)); g.rotate(-(f.ry || 0)); if (f.r) { g.beginPath(); g.arc(0, 0, (f.r + .6) * U, 0, 7); g.fill(); } else g.fillRect(-(f.w / 2 + .6) * U, -(f.d / 2 + .6) * U, (f.w + 1.2) * U, (f.d + 1.2) * U); g.restore(); }); g.restore();
  // asfalto de las dos avenidas, con textura
  const asp = document.createElement('canvas'); asp.width = asp.height = 128; { const t = asp.getContext('2d'); t.fillStyle = '#50505a'; t.fillRect(0, 0, 128, 128); for (let k = 0; k < 1400; k++) { const v = 60 + Math.random() * 50 | 0; t.fillStyle = `rgba(${v},${v},${v + 8},.55)`; t.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); } }
  g.fillStyle = g.createPattern(asp, 'repeat'); g.fillRect(px(-AV), 0, AV * 2 * U, H); g.fillRect(0, pz(-AV), W, AV * 2 * U);
  // bordillos claros
  g.fillStyle = '#e6e2da'; [-1, 1].forEach(sd => { g.fillRect(px(sd * AV) - (sd < 0 ? .3 * U : 0), 0, .3 * U, H); g.fillRect(0, pz(sd * AV) - (sd < 0 ? .3 * U : 0), W, .3 * U); });
  g.fillStyle = g.createPattern(asp, 'repeat'); g.fillRect(px(-AV), pz(-AV), AV * 2 * U, AV * 2 * U);
  // líneas: naranja al centro (no rebasar) y blancas a la orilla; manchitas de aceite
  const line = (x0, z0, x1, z1, wd, col, dash) => { g.strokeStyle = col; g.lineWidth = wd * U; g.setLineDash(dash ? dash.map(d => d * U) : []); g.beginPath(); g.moveTo(px(x0), pz(z0)); g.lineTo(px(x1), pz(z1)); g.stroke(); g.setLineDash([]); };
  [[-1], [1]].forEach(([sd]) => { const a = sd < 0 ? -GD / 2 : XB[1] + 1, b = sd < 0 ? -XB[1] - 1 : GD / 2, c = sd < 0 ? -GW / 2 : XB[1] + 1, d = sd < 0 ? -XB[1] - 1 : GW / 2;
    line(-.18, a, -.18, b, .12, '#f0a21e'); line(.18, a, .18, b, .12, '#f0a21e'); line(c, -.18, d, -.18, .12, '#f0a21e'); line(c, .18, d, .18, .12, '#f0a21e');
    [-1, 1].forEach(s2 => { line(s2 * (AV - .5), a, s2 * (AV - .5), b, .13, '#f4f4f0', [3, 2]); line(c, s2 * (AV - .5), d, s2 * (AV - .5), .13, '#f4f4f0', [3, 2]); }); });
  for (let k = 0; k < 60; k++) { const on = Math.random() < .5, x = on ? sR(-AV + .5, AV - .5) : sR(-GW / 2, GW / 2), z = on ? sR(-GD / 2, GD / 2) : sR(-AV + .5, AV - .5); g.fillStyle = 'rgba(30,30,36,.18)'; g.beginPath(); g.ellipse(px(x), pz(z), sR(.2, .6) * U, sR(.15, .4) * U, sR(0, 3), 0, 7); g.fill(); }
  // pasos de cebra: barras paralelas a los autos en los cuatro lados del cruce
  g.fillStyle = '#f7f6f0'; const bar = .5;
  for (let t = -AV + .3; t < AV - .2; t += bar * 2) { [-1, 1].forEach(sd => { g.fillRect(px(t), pz(sd > 0 ? XB[0] : -XB[1]), bar * U, (XB[1] - XB[0]) * U); g.fillRect(px(sd > 0 ? XB[0] : -XB[1]), pz(t), (XB[1] - XB[0]) * U, bar * U); }); }
  // y las dos diagonales del Scramble (barras perpendiculares a quien camina)
  [1, -1].forEach(sd => { g.save(); g.translate(px(0), pz(0)); g.rotate(sd * Math.PI / 4); for (let t = -7.2; t < 7.2; t += bar * 2) { if (Math.abs(t) < 1.3) continue; g.fillRect(t * U, -1.5 * U, bar * U, 3 * U); } g.restore(); });
  // líneas de alto y «止まれ» pintado en cada carril que llega
  const stop = (x, z, rot) => { g.save(); g.translate(px(x), pz(z)); g.rotate(rot); g.fillStyle = '#f7f6f0'; g.fillRect(-AV * U + .4 * U, -.2 * U, (AV - .6) * U, .4 * U);
    g.font = `900 ${1.4 * U}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(-AV / 2 * U, 2.3 * U); g.scale(1, 1.9); g.fillText('止まれ', 0, 0); g.restore(); g.restore(); };
  stop(0, -9.4, 0); stop(0, 9.4, Math.PI); stop(-9.4, 0, -Math.PI / 2); stop(9.4, 0, Math.PI / 2);
  // flechas de dirección más atrás en cada carril
  const arrow = (x, z, rot) => { g.save(); g.translate(px(x), pz(z)); g.rotate(rot); g.fillStyle = 'rgba(247,246,240,.9)'; g.fillRect(-.15 * U, -1.2 * U, .3 * U, 2 * U); g.beginPath(); g.moveTo(-.6 * U, .7 * U); g.lineTo(.6 * U, .7 * U); g.lineTo(0, 1.7 * U); g.fill(); g.restore(); };
  [-16, -28].forEach(d => { arrow(LANE, d, 0); arrow(-LANE, -d, Math.PI); arrow(d, -LANE, -Math.PI / 2); arrow(-d, LANE, Math.PI / 2); });
  // tapas de alcantarilla
  for (let k = 0; k < 14; k++) { const x = sR(-30, 30), z = sR(-26, 26); if (onRoad(x, z, -1)) continue; g.fillStyle = '#7d7a74'; g.beginPath(); g.arc(px(x), pz(z), .35 * U, 0, 7); g.fill(); g.strokeStyle = '#5c5a55'; g.lineWidth = 2; for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(px(x - .3), pz(z + j * .12)); g.lineTo(px(x + .3), pz(z + j * .12)); g.stroke(); } }
});

// camino: losas de granito con la franja amarilla de bloques táctiles (como en las banquetas de Japón);
// dentro del cruce solo queda la franja amarilla sobre el asfalto y la cebra
const pathPiece = (M, x, y, z, ry, t) => { const inX = Math.abs(x) < XB[1] + .2 && Math.abs(z) < XB[1] + .2, onAv = Math.abs(x) < AV || Math.abs(z) < AV;
  if (!inX && !onAv) M.add('box', x, y - .03, z, 1.9, .07, .52, pick([0xd9d6cf, 0xe1ded7, 0xd2cfc8, 0xdedad2]), ry);
  else if (!inX) M.add('box', x, y - .03, z, 1.5, .05, .52, pick([0xb9b6b0, 0xc2bfb8]), ry);
  M.add('box', x, y + .01, z, .42, .06, .48, pick([0xf2c21a, 0xf5c925, 0xedbb14]), ry);
  if (Math.round(t * 60) % 2) M.add('box', x, y + .05, z, .34, .03, .1, 0xf8d040, ry); };

const ground = (st, S, B) => { const TH = T(), s = st.s, X = G.FZ_S2, w = X.W.shibuya, N = S.nodes, FX = G.FZ_FX; SEED = 31;
  if (FX && w.mood) FX.mood(st, S, w.mood);
  S.groundAt = () => 0;
  const foot = (w.foot = buildingPlan());
  // suelo lejano (más allá del mapa) y el de la ciudad con su textura
  const far = new TH.Mesh(new TH.CircleGeometry(330, 48), MS(0x8c8c96, { roughness: .95 })); far.rotation.x = -Math.PI / 2; far.position.y = -.06; far.receiveShadow = true; s.add(far);
  const pg = new TH.PlaneGeometry(GW, GD, 1, 1); pg.rotateX(-Math.PI / 2); const tex = cityTex(foot); tex.anisotropy = 8;
  const gm = new TH.Mesh(pg, MS(0xffffff, { map: tex, roughness: .88 })); gm.receiveShadow = true; s.add(gm); S.terrain = gm;
  // las avenidas siguen fuera del mapa
  [[0, -GD / 2 - 60, AV * 2, 120], [0, GD / 2 + 60, AV * 2, 120], [-GW / 2 - 60, 0, 120, AV * 2], [GW / 2 + 60, 0, 120, AV * 2]].forEach(([x, z, a, b]) => { const m = new TH.Mesh(new TH.PlaneGeometry(a, b), MS(0x55555e, { roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, -.03, z); m.receiveShadow = true; s.add(m); });
  // camino de casillas
  const M = X.Merge();
  N.forEach((a) => a.nx.forEach((bi) => { const b = N[bi], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(ux, uz);
    for (let d = 1; d <= L - 1; d += .5) pathPiece(M, a.x + ux * d, .02, a.z + uz * d, ry, d / L); }));
  s.add(M.mesh());
};

// =====================================================================
// EDIFICIOS: fachadas con ventanas (una sola malla por tipo, con ventanas encendidas al atardecer)
// =====================================================================
// tipos: glass (cortina de cristal), office (ventanas con marco), band (franjas horizontales), shop (casitas con cortinas y jardineras)
// Estilo de juguete premium: marcos gruesos y redondeados, vidrio con reflejo, alféizar con sombra; además un mapa de relieve
// (normalMap) para que marcos y alféizares tengan volumen con la luz, y un mapa de ventanas encendidas al atardecer.
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// geometría de la ventana dentro de una celda (fracciones de la celda)
const WIN = { office: [.17, .16, .66, .58, .1], glass: [.03, .03, .94, .74, .02], band: [0, .26, 1, .48, 0], shop: [.15, .14, .7, .56, .14] };
const winTex = (kind) => { const S0 = 1024, n = 8, c = S0 / n, [wx, wy, ww, wh, wr] = WIN[kind];
  const cells = []; SEED = 77 + kind.length; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push({ i, j, on: sr() < (kind === 'glass' ? .2 : .28), lit: pick(['#ffd79a', '#ffe6b8', '#ffc985', '#cfe4ff']), sky: sr(), cur: pick(['#ff9fb8', '#ffd36a', '#9fd8b0', '#a8c8ff', '#ffffff', '#f6b38a']), curS: sr(), fl: pick(['#ff5c7a', '#ffd21a', '#ff8fd0', '#ffffff', '#ff7a3a']) });
  const glassFill = (g, x, y, w, h, s) => { const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, s > .5 ? '#cfe6fb' : '#b4d4f2'); gr.addColorStop(.5, '#7fa9d8'); gr.addColorStop(1, s > .7 ? '#5a86c2' : '#4b74ae'); g.fillStyle = gr; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.moveTo(x + w * .15, y + h); g.lineTo(x + w * .45, y); g.lineTo(x + w * .6, y); g.lineTo(x + w * .3, y + h); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x + w * .55, y + h); g.lineTo(x + w * .8, y); g.lineTo(x + w * .86, y); g.lineTo(x + w * .61, y + h); g.fill();
      g.fillStyle = 'rgba(20,30,70,.28)'; g.fillRect(x, y, w, Math.max(4, h * .07)); g.restore(); };
  const map = canvasTex(S0, S0, (g) => { cells.forEach(C => { const x = C.i * c, y = C.j * c, X0 = x + c * wx, Y0 = y + c * wy, W0 = c * ww, H0 = c * wh, R0 = c * wr;
      // pared (casi blanca: el color del edificio la tiñe)
      g.fillStyle = kind === 'glass' ? '#e9eef4' : '#fbf9f5'; g.fillRect(x, y, c, c);
      if (kind === 'shop') { g.fillStyle = 'rgba(120,90,60,.07)'; for (let k = 0; k < c; k += 14) g.fillRect(x, y + k, c, 2); }
      else if (kind !== 'glass') { g.fillStyle = 'rgba(0,0,0,.035)'; for (let k = 0; k < c; k += 16) g.fillRect(x, y + k, c, 1.5); for (let k = (C.j % 2) * 16; k < c; k += 32) g.fillRect(x + k, y, 1.5, c); }
      if (kind === 'glass') { rr(g, X0, Y0, W0, H0, 4); glassFill(g, X0, Y0, W0, H0, C.sky); g.fillStyle = '#c7d2de'; g.fillRect(x, y + c * .8, c, c * .2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y + c * .8, c, 3); g.fillStyle = '#f2f5f8'; g.fillRect(x, y, 5, c); g.fillRect(x + c - 3, y, 3, c); return; }
      if (kind === 'band') { g.fillStyle = '#f2efe9'; g.fillRect(x, y + c * .74, c, c * .26); rr(g, x - 2, Y0, c + 4, H0, 0); glassFill(g, x, Y0, c, H0, C.sky); g.fillStyle = '#ffffff'; g.fillRect(x, Y0 - 5, c, 5); g.fillRect(x, Y0 + H0, c, 6); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, Y0 + H0 + 6, c, 4); g.fillStyle = '#e8edf2'; g.fillRect(x + c - 4, Y0, 4, H0); return; }
      // office / shop: marco blanco redondeado, vidrio, travesaño y alféizar con sombra
      g.fillStyle = 'rgba(0,0,0,.10)'; rr(g, X0 - 6, Y0 - 3, W0 + 14, H0 + 14, R0 + 6); g.fill();
      g.fillStyle = '#ffffff'; rr(g, X0 - 8, Y0 - 8, W0 + 16, H0 + 16, R0 + 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; g.stroke();
      rr(g, X0, Y0, W0, H0, R0); glassFill(g, X0, Y0, W0, H0, C.sky);
      if (kind === 'shop') { g.save(); rr(g, X0, Y0, W0, H0, R0); g.clip(); g.fillStyle = C.cur; const cw = W0 * (.18 + C.curS * .16); g.fillRect(X0, Y0, cw, H0); g.fillRect(X0 + W0 - cw, Y0, cw, H0); g.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < 3; k++) { g.fillRect(X0 + cw * (k + 1) / 4, Y0, 2, H0); g.fillRect(X0 + W0 - cw * (k + 1) / 4, Y0, 2, H0); } g.fillStyle = C.cur; g.fillRect(X0, Y0, W0, 8); g.restore();
        // jardinera con flores
        g.fillStyle = '#8a5a3a'; rr(g, X0 - 4, Y0 + H0 + 6, W0 + 8, 16, 4); g.fill(); g.fillStyle = '#4fae4a'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(X0 + 6 + k * (W0 - 12) / 6, Y0 + H0 + 6, 7, 0, 7); g.fill(); } g.fillStyle = C.fl; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(X0 + 12 + k * (W0 - 24) / 3, Y0 + H0 + 2, 4.5, 0, 7); g.fill(); } }
      else { g.fillStyle = '#ffffff'; g.fillRect(X0 + W0 / 2 - 3, Y0, 6, H0); g.fillRect(X0, Y0 + H0 * .62, W0, 5); }
      g.fillStyle = '#e9e3d8'; rr(g, X0 - 12, Y0 + H0 + (kind === 'shop' ? 22 : 8), W0 + 24, 9, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(X0 - 10, Y0 + H0 + (kind === 'shop' ? 31 : 17), W0 + 20, 5); }); });
  // relieve: (128,128,255) plano; bordes del marco con normales hacia afuera, vidrio hundido
  const nor = canvasTex(S0, S0, (g) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, S0, S0);
    const bev = (X0, Y0, W0, H0, b, out) => { const s = out ? 1 : -1, u = (v) => `rgb(${128 + v[0] * s * 90},${128 + v[1] * s * 90},225)`;
      g.fillStyle = u([0, 1]); g.fillRect(X0, Y0, W0, b); g.fillStyle = u([0, -1]); g.fillRect(X0, Y0 + H0 - b, W0, b); g.fillStyle = u([-1, 0]); g.fillRect(X0, Y0 + b, b, H0 - 2 * b); g.fillStyle = u([1, 0]); g.fillRect(X0 + W0 - b, Y0 + b, b, H0 - 2 * b); };
    cells.forEach(C => { const x = C.i * c, y = C.j * c, X0 = x + c * wx, Y0 = y + c * wy, W0 = c * ww, H0 = c * wh;
      if (kind === 'glass') { bev(x, y, 6, c, 3, true); bev(x, y + c * .8, c, 6, 3, true); return; }
      if (kind === 'band') { bev(x, Y0 - 6, c, 7, 3, true); bev(x, Y0 + H0, c, 8, 4, true); return; }
      bev(X0 - 8, Y0 - 8, W0 + 16, H0 + 16, 5, true); bev(X0, Y0, W0, H0, 4, false); bev(X0 - 12, Y0 + H0 + (kind === 'shop' ? 22 : 8), W0 + 24, 9, 4, true); }); });
  nor.colorSpace = T().LinearSRGBColorSpace || '';
  const em = canvasTex(S0, S0, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, S0, S0); cells.forEach(C => { if (!C.on) return; const x = C.i * c, y = C.j * c; g.fillStyle = C.lit;
      if (kind === 'band') g.fillRect(x, y + c * wy, c, c * wh); else { rr(g, x + c * wx, y + c * wy, c * ww, c * wh, c * wr); g.fill(); } }); });
  [map, em, nor].forEach(t => { t.wrapS = t.wrapT = 1000; }); return { map, em, nor }; };
// destino actual de fachadas y letreros (cada edificio cercano al camino arma el suyo aparte, para poder esconderlo si tapa la cámara)
let CTX = { FAC: {}, SG: { pos: [], uv: [] } }; const newCtx = () => ({ FAC: {}, SG: { pos: [], uv: [] } });
const facade = (kind) => CTX.FAC[kind] || (CTX.FAC[kind] = { pos: [], nor: [], uv: [], col: [] });
// caja de fachada: 4 lados con UV en metros (bay = ancho de ventana, fl = alto del piso); y0 = base
const fbox = (kind, cx, y0, cz, w, h, d, ry = 0, col = 0xffffff, o = {}) => { const F = facade(kind), c = new (T().Color)(col), cs = Math.cos(ry), sn = Math.sin(ry), bay = o.bay || 1.4, fl = o.fl || 1.3, v0 = o.v0 || 0;
  const P = (x, z) => [cx + x * cs + z * sn, cz - x * sn + z * cs];
  [[[-w / 2, d / 2], [w / 2, d / 2], [0, 1]], [[w / 2, d / 2], [w / 2, -d / 2], [1, 0]], [[w / 2, -d / 2], [-w / 2, -d / 2], [0, -1]], [[-w / 2, -d / 2], [-w / 2, d / 2], [-1, 0]]].forEach(([a, b, nn]) => {
    const A = P(a[0], a[1]), Bp = P(b[0], b[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = nn[0] * cs + nn[1] * sn, nz = -nn[0] * sn + nn[1] * cs, u0 = (o.u0 || 0) + sR(0, 8) | 0;
    const q = [[A[0], y0, A[1], u0, v0], [Bp[0], y0, Bp[1], u0 + L / bay, v0], [Bp[0], y0 + h, Bp[1], u0 + L / bay, v0 + h / fl], [A[0], y0 + h, A[1], u0, v0 + h / fl]];
    [0, 1, 2, 0, 2, 3].forEach(k => { const p = q[k]; F.pos.push(p[0], p[1], p[2]); F.nor.push(nx, 0, nz); F.uv.push(p[3] / 8, p[4] / 8); F.col.push(c.r, c.g, c.b); }); }); };
// cilindro de fachada (la torre de moda)
const fcyl = (kind, cx, y0, cz, r, h, col = 0xffffff, o = {}) => { const F = facade(kind), c = new (T().Color)(col), n = o.seg || 28, bay = o.bay || 1.2, fl = o.fl || 1.3;
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, L = r * (a1 - a0);
    const q = [[a0, y0, i * L / bay, 0], [a1, y0, (i + 1) * L / bay, 0], [a1, y0 + h, (i + 1) * L / bay, h / fl], [a0, y0 + h, i * L / bay, h / fl]];
    [0, 1, 2, 0, 2, 3].forEach(k => { const p = q[k], x = Math.sin(p[0]), z = Math.cos(p[0]); F.pos.push(cx + x * r, p[1], cz + z * r); F.nor.push(x, 0, z); F.uv.push(p[2] / 8, p[3] / 8); F.col.push(c.r, c.g, c.b); }); } };
const FMAT = {}; const facMat = (k) => { if (FMAT[k]) return FMAT[k]; const t = winTex(k); const m = MS(0xffffff, { map: t.map, normalMap: t.nor, vertexColors: true, emissive: 0xffffff, emissiveMap: t.em, emissiveIntensity: k === 'glass' ? .4 : .6, roughness: k === 'glass' ? .2 : .58, metalness: k === 'glass' ? .3 : 0 }); m.normalScale.set(1.1, 1.1); return (FMAT[k] = m); };
const facadeMeshes = (s, C = CTX) => { const TH = T(), FAC = C.FAC; Object.keys(FAC).forEach(k => { const F = FAC[k]; if (!F.pos.length) return; const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute(F.pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(F.nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(F.uv, 2)); g.setAttribute('color', new TH.Float32BufferAttribute(F.col, 3)); g.computeBoundingSphere();
    const m = new TH.Mesh(g, facMat(k));
    m.castShadow = true; m.receiveShadow = true; s.add(m); delete FAC[k]; }); };

// letreros de neón (un atlas para todos: horizontales arriba, verticales abajo) → una malla que brilla
const HS = ['ラーメン', 'カラオケ', '本屋', '寿司', 'ゲーム', 'カフェ', '居酒屋', '焼肉', '靴', '服', '薬', 'うどん', '花屋', '映画', 'パン', 'ホテル', '雑貨', 'たこ焼き', 'おもちゃ', '音楽', 'スイーツ', 'メガネ', '時計', '文具'];
const VS = ['ラーメン', 'カラオケ', '居酒屋', '焼肉', 'ゲーム', 'ホテル', '寿司', '本屋', '映画館', '喫茶店', '洋服', '歯医者', '英会話', 'ダンス', '写真', '整体'];
const NEON = [['#ff3d6e', '#fff'], ['#20c4ff', '#fff'], ['#ffd21a', '#2a1a10'], ['#29d07a', '#fff'], ['#ff7a1a', '#fff'], ['#b46bff', '#fff'], ['#ffffff', '#d81e2a'], ['#14213d', '#ffd21a'], ['#d81e2a', '#fff'], ['#0b3d91', '#fff']];
let ATL = null; const atlas = () => ATL || (ATL = canvasTex(2048, 2048, (g) => {
  HS.forEach((t, k) => { const x = (k % 8) * 256, y = Math.floor(k / 8) * 128, c = NEON[k % NEON.length]; g.fillStyle = c[0]; g.fillRect(x + 4, y + 4, 248, 120); g.strokeStyle = c[1]; g.globalAlpha = .6; g.lineWidth = 4; g.strokeRect(x + 12, y + 12, 232, 104); g.globalAlpha = 1;
    g.fillStyle = c[1]; g.font = `900 ${t.length > 4 ? 58 : 72}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 68, 220); });
  VS.forEach((t, k) => { const x = (k % 16) * 128, y = 1024 + Math.floor(k / 16) * 512, c = NEON[(k + 3) % NEON.length]; g.fillStyle = c[0]; g.fillRect(x + 4, y + 4, 120, 504); g.strokeStyle = c[1]; g.globalAlpha = .55; g.lineWidth = 4; g.strokeRect(x + 12, y + 12, 104, 488); g.globalAlpha = 1;
    g.fillStyle = c[1]; const fs = Math.min(96, 460 / t.length); g.font = `900 ${fs}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; t.split('').forEach((ch, j) => g.fillText(ch, x + 64, y + 256 + (j - (t.length - 1) / 2) * fs * 1.02)); });
  // celdas especiales (fila 3 de horizontales): nombre de la estación, arco de la calle de tiendas, torre de moda, rascacielos
  const sp = (k, draw) => { const x = (k % 8) * 256, y = 384 + Math.floor(k / 8) * 128; g.save(); g.translate(x, y); draw(g); g.restore(); };
  sp(0, (c) => { c.fillStyle = '#f4f2ec'; c.fillRect(4, 4, 248, 120); c.fillStyle = '#1d7a3a'; c.fillRect(4, 96, 248, 10); c.fillStyle = '#1a1a1a'; c.font = `900 60px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('渋谷駅', 128, 52); c.font = `700 18px sans-serif`; c.fillText('SHIBUYA STATION', 128, 116); });
  sp(1, (c) => { const gr = c.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#ff3d6e'); gr.addColorStop(.5, '#ffd21a'); gr.addColorStop(1, '#20c4ff'); c.fillStyle = gr; c.fillRect(4, 4, 248, 120); c.fillStyle = '#fff'; c.font = `900 66px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.strokeText('商店街', 128, 66); c.fillText('商店街', 128, 66); });
  sp(2, (c) => { c.fillStyle = '#1a1a1e'; c.fillRect(4, 4, 248, 120); c.fillStyle = '#ffffff'; c.font = `800 46px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ファッション', 128, 64, 236); });
  sp(3, (c) => { c.fillStyle = '#0d1a2e'; c.fillRect(4, 4, 248, 120); c.fillStyle = '#9fe0ff'; c.font = `800 56px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('展望台', 128, 66); });
  sp(4, (c) => { c.fillStyle = '#c8202a'; c.fillRect(4, 4, 248, 120); c.fillStyle = '#fff5e0'; c.font = `900 64px ${JPM}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('交番', 128, 66); });
  sp(5, (c) => { c.fillStyle = '#ffd21a'; c.fillRect(4, 4, 248, 120); c.fillStyle = '#14213d'; c.font = `900 50px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('タクシー', 128, 66); });
}));
const quad = (cx, cy, cz, ry, w, h, u0, v0, u1, v1) => { const cs = Math.cos(ry), sn = Math.sin(ry), rx = cs * w / 2, rz = -sn * w / 2, P = [[cx - rx, cy - h / 2, cz - rz, u0, v1], [cx + rx, cy - h / 2, cz + rz, u1, v1], [cx + rx, cy + h / 2, cz + rz, u1, v0], [cx - rx, cy + h / 2, cz - rz, u0, v0]];
  const SG = CTX.SG; [0, 1, 2, 0, 2, 3].forEach(k => { const p = P[k]; SG.pos.push(p[0], p[1], p[2]); SG.uv.push(p[3], 1 - p[4]); }); };
const signH = (k, cx, cy, cz, ry, w = 2.6) => { const x = (k % 8) * 256, y = Math.floor(k / 8) * 128; quad(cx, cy, cz, ry, w, w / 2, x / 2048, y / 2048, (x + 256) / 2048, (y + 128) / 2048); };
const signSp = (k, cx, cy, cz, ry, w = 2.6) => signH(24 + k, cx, cy, cz, ry, w);
const signV = (k, cx, cy, cz, ry, h = 3.2) => { const x = (k % 16) * 128, y = 1024 + Math.floor(k / 16) * 512; quad(cx, cy, cz, ry, h / 4, h, x / 2048, y / 2048, (x + 128) / 2048, (y + 512) / 2048); };
let SMAT = null; const signMesh = (s, C = CTX) => { const TH = T(), SG = C.SG; if (!SG.pos.length) return; const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(SG.pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(SG.uv, 2)); g.computeBoundingSphere();
  if (!SMAT) { SMAT = new TH.MeshBasicMaterial({ map: atlas(), side: 2, toneMapped: false }); SMAT.color.setScalar(.92); } const m = new TH.Mesh(g, SMAT); s.add(m); SG.pos = []; SG.uv = []; return m; };

// constructor de piezas SUAVE (estilo juguete): cajas con cantos redondeados y cilindros/esferas con sombreado liso.
// Misma forma de uso que FX2.B() (add / mesh / n), pero guarda las normales de cada pieza.
const SGEO = {}; const sgeo = (k) => SGEO[k] || (SGEO[k] = (() => { const TH = T(), g = ({ ico: () => new TH.IcosahedronGeometry(.5, 1), cyl12: () => new TH.CylinderGeometry(.5, .5, 1, 16), cyl: () => new TH.CylinderGeometry(.5, .5, 1, 10), cyl6: () => new TH.CylinderGeometry(.5, .5, 1, 6), sph: () => new TH.SphereGeometry(.5, 12, 8), hemi: () => new TH.SphereGeometry(.5, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2), cone: () => new TH.ConeGeometry(.5, 1, 16), box: () => new TH.BoxGeometry(1, 1, 1), tor: () => new TH.TorusGeometry(.5, .12, 8, 20) })[k](); return g.index ? g.toNonIndexed() : g; })());
// caja redondeada con el radio real (cacheada por medidas)
const RBOX = {}; const rboxG = (w, h, d, r) => { const key = [w, h, d, r].map(v => v.toFixed(2)).join(); if (RBOX[key]) return RBOX[key]; const TH = T(), hs = [w / 2, h / 2, d / 2], pos = [], nor = [];
  const co = (H) => { const a = r * (1 - Math.SQRT1_2); return [-H, -H + a, -H + r, H - r, H - a, H]; };
  const V = (p) => { const inn = p.map((v, i) => clamp(v, -hs[i] + r, hs[i] - r)), dv = p.map((v, i) => v - inn[i]), L = Math.hypot(...dv) || 1; const n = dv.map(v => v / L); return [inn.map((v, i) => v + n[i] * r), n]; };
  // 6 caras: eje fijo f con signo s; ejes u, v
  [[0, 1, 2, 1], [0, -1, 2, 1], [1, 1, 0, 2], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 0, 1]].forEach(([f, sg, ua, va]) => { const cu = co(hs[ua]), cv = co(hs[va]);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const p = [0, 0, 0]; p[f] = sg * hs[f]; p[ua] = cu[a]; p[va] = cv[b]; return V(p); });
      // orden de vértices según la cara (normal hacia afuera)
      const fl = (f === 1 ? -sg : sg) < 0; const tri = fl ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; tri.forEach(k => { pos.push(...q[k][0]); nor.push(...q[k][1]); }); } });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); return (RBOX[key] = g); };
let SBMAT = null; const SBld = () => { const parts = [], TH = T(), o = new TH.Object3D();
  const B = { add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { let g, sc = [sx, sy, sz];
      if (k === 'box') { const r = Math.min(.16, Math.min(sx, sy, sz) * .32); if (r > .045 && Math.max(sx, sy, sz) > .9) { g = rboxG(sx, sy, sz, r); sc = [1, 1, 1]; } else g = sgeo('box'); } else g = sgeo(['ico', 'cyl12', 'cyl', 'cyl6', 'sph', 'hemi', 'cone', 'box', 'tor'].includes(k) ? k : 'box');
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sc[0], sc[1], sc[2]); o.updateMatrix(); parts.push([g, o.matrix.clone(), col]); return B; },
    addG(g, x = 0, y = 0, z = 0, ry = 0, col = null, sc = 1) { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); o.updateMatrix(); parts.push([g, o.matrix.clone(), col]); return B; },
    seg(a, b, r0, r1, col) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), new TH.Vector3(dx / L, dy / L, dz / L)); o.scale.set(r0 * 2, L, r0 * 2); o.updateMatrix(); parts.push([sgeo('cyl'), o.matrix.clone(), col]); o.quaternion.identity(); return B; },
    mesh(opt = {}) { let n = 0; parts.forEach(p => n += p[0].attributes.position.count); const pos = new Float32Array(n * 3), nr = new Float32Array(n * 3), cl = new Float32Array(n * 3), v = new TH.Vector3(), c = new TH.Color(), nm = new TH.Matrix4(); let j = 0;
      parts.forEach(([g, m, col]) => { const a = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color; if (col != null) c.set(col); nm.copy(m).invert().transpose(); const k = opt.noise ? 1 + (Math.random() - .5) * opt.noise : 1;
        for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; v.fromBufferAttribute(na, i).transformDirection(nm); nr[j * 3] = v.x; nr[j * 3 + 1] = v.y; nr[j * 3 + 2] = v.z; if (col == null && ca) c.setRGB(ca.getX(i), ca.getY(i), ca.getZ(i)); cl[j * 3] = c.r * k; cl[j * 3 + 1] = c.g * k; cl[j * 3 + 2] = c.b * k; j++; } });
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new TH.Float32BufferAttribute(nr, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); bg.computeBoundingSphere();
      if (!SBMAT) SBMAT = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 });
      const me = new TH.Mesh(bg, opt.mat || SBMAT); me.castShadow = opt.cast !== false; me.receiveShadow = true; return me; },
    get n() { return parts.length; } }; return B; };

// ---------- plan de la ciudad: dónde va cada edificio ----------
// cada entrada: [tipo, x, z, ancho, fondo, alto, color, opciones]
const buildingPlan = () => { const P = [];
  // colores de juguete (pastel cálido): las oficinas, franjas y tiendas toman uno de la paleta en orden
  const PAL = [0xfff0d6, 0xffc4ac, 0xc2ead6, 0xc2dbf5, 0xffe39c, 0xe0d0f4, 0xffd2bc, 0xd6f0de, 0xf9cdd9, 0xf3f0e8]; let pi = 0;
  const b = (kind, x, z, w, d, h, col, o = {}) => { if (kind === 'office' || kind === 'band' || kind === 'shop') col = PAL[pi++ % PAL.length]; P.push(Object.assign({ kind, x, z, w, d, h, col }, o)); };
  // torre de cristal con la pantalla del gatito (esquina noroeste del cruce)
  b('qfront', QF.x, QF.z, QF.w, QF.d, QF.h, 0xffffff, { occ: 1 });
  // torre cilíndrica de moda (esquina noreste) y vecinos
  P.push({ kind: 'tower109', x: 11.4, z: -11.8, r: 4.3, h: 12.5, occ: 1 });
  b('office', 19.8, -15.4, 7.6, 5, 9.5, 0xf1e6d6, { occ: 1, signs: [['v', 3, 'w'], ['h', 6, 's']] });
  b('screenB', 20.2, -9, 7.4, 4, 6.4, 0xdfe4ea, { occ: 1 });
  // al oeste de las vías: grandes almacenes y edificio de la estación
  b('band', -21.8, -12.2, 4.6, 10.4, 8.5, 0xf3ede2, { occ: 1, signs: [['v', 0, 'e'], ['v', 8, 'e', 6]] });
  b('station', -21.9, 12.4, 4.4, 10.6, 5.2, 0xe9e2d4, { occ: 1 });
  // sureste: tiendas bajas de la calle del arco, con muchos letreros
  b('shop', 10.4, 9.4, 6.6, 5.2, 5.6, 0xf6eadb, { occ: 1, signs: [['h', 0, 's'], ['v', 1, 'w'], ['v', 4, 's', -1.6]] });
  b('shop', 16.2, 8.4, 4.6, 3.4, 4.4, 0xe8f0f2, { occ: 1, signs: [['h', 3, 's']] });
  b('shop', 8.8, 15.8, 4.6, 4.4, 3.8, 0xf9e3d0, { occ: 1, signs: [['h', 7, 's']] });
  b('shop', 21.4, 17.2, 5.4, 2.6, 3.4, 0xfff2e0, { occ: 1, signs: [['h', 12, 's']] });
  b('shop', 22.8, 8.6, 2.4, 2.2, 4.6, 0xf2dcdc, { occ: 1, signs: [['v', 5, 's']] });
  // detrás del templo y la calle del norte: rascacielos de cristal, torre de franjas, oficinas
  b('scramble', -6.6, -30.8, 9.4, 8.6, 27, 0xffffff);
  b('terminal', RX, -35.6, 7.2, 23, 7.2, 0xeee8dc);
  b('band', 14.2, -30.6, 8.4, 7.4, 19, 0xf6f1e8, { round: 1 });
  b('office', 24.2, -30, 6.4, 7, 13, 0xe8ddd0);
  b('glass', 4.2, -40, 7, 5, 16, 0xdfe9f4);
  b('office', -31.8, -31, 7, 8, 11, 0xf0e4d4);
  b('glass', -34, -20.4, 6.6, 5.6, 14, 0xcfe0f0);
  b('glass', 34.6, -32, 7, 6, 15, 0xd6e4f0);
  // lados del mapa (fuera de la calle de las afueras)
  b('band', 33.6, 13.6, 6.4, 9.6, 7.5, 0xf2efe8, { signs: [['v', 7, 'w']] });
  b('shop', 32.6, 7.2, 4.4, 2.6, 4.2, 0xe2eef0, { signs: [['h', 10, 'w']] });
  b('office', 33.4, 25.6, 6, 6, 5.5, 0xebe2d6);
  b('office', -33.8, -12.4, 6.4, 9.6, 9, 0xf0e6d8, { signs: [['v', 9, 'e']] });
  b('shop', -32.8, -6.9, 4.4, 2.8, 4.6, 0xf6e9d6, { signs: [['h', 2, 'e']] });
  b('band', -33.8, 13.4, 6.4, 9.8, 6.5, 0xefe9de, { signs: [['v', 11, 'e']] });
  b('shop', -32.6, 7.2, 4.4, 2.6, 4, 0xfaeadf, { signs: [['h', 19, 'e']] });
  b('office', -33.4, 25.6, 6, 6, 5, 0xe6ddd2);
  // al sur (cerca de la cámara): casitas bajas
  [[-21, 26.6, 6.6, 'shop', 3.4, 18], [-11.6, 26.2, 7.4, 'shop', 2.8, 22], [10.6, 26.4, 7.6, 'shop', 3.2, 9], [20.8, 26.2, 6.4, 'shop', 2.6, 21]].forEach(([x, z, w, k, h, sg]) => b(k, x, z, w, 4.4, h, pick([0xf8ecdc, 0xeef0ea, 0xf7e2d2, 0xe6eef4]), { occ: 1, signs: [['h', sg, 'n']] }));
  [[-21.5, 34, 9], [-8, 34.5, 8], [9, 34.5, 10], [22, 34, 8]].forEach(([x, z, w]) => b('office', x, z, w, 5, sR(5, 7), 0xebe3d6));
  return P; };

// arma cada edificio: fachadas + techo y detalles (malla de colores) + letreros
let GMAT = null; const glowMat = () => GMAT || (GMAT = new (T().MeshBasicMaterial)({ vertexColors: true, toneMapped: false }));
// Intersección de un segmento con la fachada o el viaducto.
// Se comprueba también la cara inferior de la vía aunque el jugador esté debajo.
const tapa = (b,c,a,ancho=0) => {
  let desde=0,hasta=.994;
  for(let e=0;e<3;e++){
    const p=e===0?c.x:e===1?c.z:c.y;
    const d=(e===0?a.x:e===1?a.z:a.y)-p;
    const lo=e===2?(b[5]??-1):b[2*e]-ancho, hi=e===2?b[4]:b[2*e+1]+ancho;
    if(Math.abs(d)<1e-7){ if(p<lo||p>hi)return false;continue; }
    const u=(lo-p)/d,v=(hi-p)/d;
    desde=Math.max(desde,Math.min(u,v));hasta=Math.min(hasta,Math.max(u,v));
    if(desde>hasta)return false;
  }
  return true;
};
const occlude = (st, OCC) => {
  const a=new (T().Vector3)();
  // Las posiciones se consultan después del resorte, antes de dibujar.
  // No proyectamos el centro de los botones como si fuera el jugador.
  st.despejarCiudad=()=>{
    if(!st.calm?.()||st.free||st._noOcc){
      for(const o of OCC){o.g.visible=true;o.hasta=0;}
      return;
    }
    const c=st.cam.position,toma=st._last;
    const ruta=toma?.trazado,viaje=toma?.urbana&&toma.ficha;
    a.copy(viaje||st.camAt);
    a.y+=viaje ? .18 : 1;
    const ahora=performance.now();
    let via=false;
    for(const o of OCC){
      const b=o.b;
      let ocultar=false;
      if(ruta){
        for(const q of ruta)if(tapa(b,c,q,.34)){ocultar=true;break;}
      }else if(viaje){
        ocultar=tapa(b,c,a,.5)||tapa(b,c,toma.siguiente,.35);
      }else{
        const dentro=b[5]==null&&a.x>b[0]&&a.x<b[1]&&a.z>b[2]&&a.z<b[3];
        ocultar=!dentro&&tapa(b,c,a);
      }
      if(ocultar)o.hasta=ahora+170;
      o.g.visible=!ocultar&&!(ahora<o.hasta);
      if(b[5]!=null&&!o.g.visible)via=true;
    }
    // El tren no debe flotar sin viaducto al abrir la calle de la estación.
    if(via&&st.trenCiudad)st.trenCiudad.visible=false;
  };
};
const buildCity = (st, S, plan) => { const TH = T(), s = st.s, FX2 = G.FZ_FX2, R = SBld(), Gw = FX2.B(); // R = piezas opacas; Gw = piezas que brillan
  const sideRy = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
  let RR = R; // azotea de juguete: borde redondeado, piso verde grisáceo, aire acondicionado con ventilador, tanque de agua con patas, caseta y macetas
  const roofTop = (x, z, w, d, h, col = 0x9a9590) => { const R = RR, cap = shade(col, .05), H2 = Math.PI / 2;
    R.add('box', x, h + .05, z, w - .1, .1, d - .1, 0xa7b4ad);
    [[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, 0, d, 1], [-w / 2, 0, d, 1]].forEach(([ox, oz, L, a]) => { R.add('box', x + ox, h + .25, z + oz, a ? .26 : L, .5, a ? L : .26, col); R.add('cyl12', x + ox, h + .5, z + oz, .34, L, .34, cap, 0, a ? H2 : 0, a ? 0 : H2); });
    [-1, 1].forEach(a => [-1, 1].forEach(b => R.add('cyl12', x + a * w / 2, h + .3, z + b * d / 2, .44, .4, .44, cap)));
    const N = Math.max(1, Math.min(4, Math.round(w * d / 14)));
    for (let k = 0; k < N; k++) { const ax = x + sR(-w / 2 + 1, w / 2 - 1), az = z + sR(-d / 2 + 1, d / 2 - 1); R.add('box', ax, h + .4, az, 1, .6, .8, pick([0xeef0f2, 0xdfe4e8, 0xf4efe6])).add('cyl12', ax, h + .71, az, .62, .04, .62, 0x3a4048).add('cyl12', ax, h + .74, az, .18, .04, .18, 0xc0c6cc); }
    if (w > 3.5 && d > 3) { const tx = x + w / 4, tz = z - d / 4, tc = pick([0x8fc8ec, 0xf4f4f0, 0xffb8a0, 0x9fdcc0]); [-1, 1].forEach(a => [-1, 1].forEach(b => R.add('cyl12', tx + a * .35, h + .4, tz + b * .35, .1, .7, .1, 0x7d838a))); R.add('cyl12', tx, h + 1.25, tz, 1.15, 1, 1.15, tc).add('hemi', tx, h + 1.75, tz, 1.15, .5, 1.15, shade(tc, -.08)).add('cyl12', tx, h + 1.25, tz, 1.18, .08, 1.18, shade(tc, -.15)); }
    if (w > 5 && d > 4) { const hx = x - w / 4, hz = z + d / 4; R.add('box', hx, h + .75, hz, 1.4, 1.4, 1.2, shade(col, -.06)).add('box', hx, h + 1.5, hz, 1.6, .12, 1.4, cap).add('box', hx, h + .6, hz + .61, .6, 1, .04, 0x5a6a7a);
      [[-1, 1], [1, -1]].forEach(([a, b]) => R.add('box', x + a * (w / 2 - .6), h + .25, z + b * (d / 2 - .6), .5, .3, .5, 0xb07a52).add('sph', x + a * (w / 2 - .6), h + .55, z + b * (d / 2 - .6), .6, .5, .6, 0x5cb84e)); } };
  // detalles de fachada estilo juguete: zócalo, esquinas redondas, cornisas por piso
  const trim = (R, kind, x, z, w, d, h, col, fl, round) => { const lip = shade(col, .07), base = shade(col, -.3);
    R.add('box', x, kind === 'shop' ? .09 : .22, z, w + .22, kind === 'shop' ? .18 : .44, d + .22, base);
    if (!round) [-1, 1].forEach(a => [-1, 1].forEach(b => R.add('cyl12', x + a * w / 2, h / 2, z + b * d / 2, .44, h, .44, lip)));
    const step = kind === 'band' ? fl : kind === 'glass' ? fl * 3 : fl * 2, th = kind === 'glass' ? .1 : .14;
    for (let y = step; y < h - .9; y += step) R.add('box', x, y, z, w + .24, th, d + .24, kind === 'glass' ? 0xe4e9ef : lip); };
  const build = (B, R, Gw) => { RR = R; const { kind, x, z, w, d, h, col } = B;
    if (kind === 'qfront') qfront(st, S, R, Gw);
    else if (kind === 'tower109') tower109(R, Gw, B);
    else if (kind === 'scramble') scrambleTower(R, Gw, B);
    else if (kind === 'station') { fbox('band', x, 0, z, w, h, d, 0, col, { fl: 1.6 }); roofTop(x, z, w, d, h, col); R.add('box', x + w / 2 + .5, 2.8, z, 1, .2, d, 0x2f7a46); signSp(0, x + w / 2 + .04, h - 1.1, z - 1.6, Math.PI / 2, 3.6); signSp(5, x + w / 2 + .04, 1.7, z + 3.2, Math.PI / 2, 2); }
    else if (kind === 'terminal') { fbox('band', x, 0, z, w, h, d, 0, col, { fl: 1.8, bay: 1.6 }); roofTop(x, z, w, d, h, col); R.add('box', x, RY - .4, z + d / 2 + .3, 4.8, 4.2, .6, 0x2a2a2e); R.add('box', x, h + .5, z + d / 2 - 1, w * .8, 1, .3, 0x2f9a4a); signSp(0, x, h - 1.3, z + d / 2 + .05, 0, 3.4); }
    else if (kind === 'screenB') { fbox('office', x, 0, z, w, h, d, 0, col); roofTop(x, z, w, d, h, col); B.scr = [x, h * .52 + .4, z + d / 2 + .12, w * .86, h * .66]; R.add('box', x, h * .52 + .4, z + d / 2 + .05, w * .92, h * .72, .14, 0x1a1a1e); }
    else { const k2 = kind === 'shop' ? 'shop' : kind; fbox(k2, x, 0, z, w, h, d, 0, col, kind === 'shop' ? { bay: 1.5, fl: 1.4 } : {}); trim(R, k2, x, z, w, d, h, col, kind === 'shop' ? 1.4 : 1.3, B.round);
      if (B.round) { [-1, 1].forEach(a => [-1, 1].forEach(c => fcyl('band', x + a * (w / 2 - 1), 0, z + c * (d / 2 - 1), 1, h, col))); }
      roofTop(x, z, w, d, h, col);
      if (kind === 'shop') { // toldo y planta baja con escaparate que brilla
        const fr = B.signs && B.signs[0] ? B.signs[0][2] : 's', ry = sideRy[fr], fx = Math.sin(ry), fz = Math.cos(ry), L = (fr === 's' || fr === 'n') ? w : d, D = (fr === 's' || fr === 'n') ? d : w;
        R.add('box', x + fx * (D / 2 + .45), 2.05, z + fz * (D / 2 + .45), L * .92, .12, .9, pick([0xd8302a, 0x2f6fb0, 0x2e8a5a, 0xf0a21e, 0x8a4ab0]), ry, -.22);
        Gw.add('box', x + fx * (D / 2 + .03), 1, z + fz * (D / 2 + .03), L * .8, 1.5, .06, pick([0xfff0c8, 0xffe6b0, 0xe8f4ff]), ry); } }
    // letreros pegados a la fachada
    (B.signs || []).forEach(([t, k, fr, off = 0]) => { const ry = sideRy[fr], fx = Math.sin(ry), fz = Math.cos(ry), D = (fr === 's' || fr === 'n') ? d : w, L = (fr === 's' || fr === 'n') ? w : d, ox = Math.cos(ry), oz = -Math.sin(ry);
      if (t === 'h') { const sw = Math.min(L * .7, 3.2); signH(k, x + fx * (D / 2 + .06) + ox * off, Math.min(h - .7, 2.9), z + fz * (D / 2 + .06) + oz * off, ry, sw); R.add('box', x + fx * (D / 2 + .02) + ox * off, Math.min(h - .7, 2.9), z + fz * (D / 2 + .02) + oz * off, sw + .12, sw / 2 + .12, .06, 0x2a2a2e, ry); }
      else { // letrero vertical que sale de la esquina (perpendicular a la fachada)
        const hh = Math.min(h - 1.2, 4.2), ex = x + fx * (D / 2 + .55) + ox * (L / 2 - .4 + off), ez = z + fz * (D / 2 + .55) + oz * (L / 2 - .4 + off); signV(k, ex + ox * .07, h - hh / 2 - .5, ez + oz * .07, ry + Math.PI / 2, hh); signV(k, ex - ox * .07, h - hh / 2 - .5, ez - oz * .07, ry - Math.PI / 2, hh);
        R.add('box', ex, h - hh / 2 - .5, ez, .1, hh + .14, hh / 4 + .1, 0x2a2a2e, ry); } }); };
  const OCC = S.sby.occ = [];
  plan.forEach(B0 => { if (!B0.occ) return build(B0, R, Gw); // edificios junto al camino: malla propia para esconderlos si tapan la cámara
    const C = newCtx(), prev = CTX, R2 = SBld(), G2 = FX2.B(); CTX = C; build(B0, R2, G2); CTX = prev; const grp = new TH.Group();
    facadeMeshes(grp, C); if (R2.n) grp.add(R2.mesh({ noise: .02 })); if (G2.n) grp.add(G2.mesh({ mat: glowMat(), cast: false })); signMesh(grp, C); s.add(grp); B0.grp = grp;
    const hw = (B0.r || B0.w / 2) + .9, hd = (B0.r || B0.d / 2) + .9; OCC.push({ g: grp, b: [B0.x - hw, B0.x + hw, B0.z - hd, B0.z + hd, (B0.h || 5) + 2.5] }); });
  return { R, Gw }; };

// torre de cristal con pantalla gigante (la del gatito), base con escaparates y letrero arriba
const qfront = (st, S, R, Gw) => { const { x, z, w, d, h } = QF;
  fbox('glass', x, 0, z, w, h, d, 0, 0xe6f0ff, { bay: 1.1, fl: 1.1 });
  R.add('box', x, h + .1, z, w + .25, .2, d + .25, 0xc9ced6).add('box', x, .02, z, w + .3, .1, d + .3, 0x8f8c88);
  // marco negro de la pantalla en la cara sur (mira al cruce y a la cámara)
  const sw = w * .9, shh = h * .5, sy = h * .58; R.add('box', x, sy, z + d / 2 + .08, sw + .3, shh + .3, .2, 0x15151a);
  S.sby.screen = { x, y: sy, z: z + d / 2 + .2, w: sw, h: shh };
  // planta baja: escaparates que brillan y un café en la esquina
  Gw.add('box', x, 1.1, z + d / 2 + .04, w * .9, 1.8, .05, 0xfff1d0); R.add('box', x, 2.15, z + d / 2 + .35, w * .95, .14, .7, 0x1d5a3a);
  // pantalla pequeña en el lado este
  S.sby.screen2 = { x: x + w / 2 + .14, y: h * .78, z: z + 1.2, w: 4, h: 2.2, ry: Math.PI / 2 }; R.add('box', x + w / 2 + .06, h * .78, z + 1.2, .14, 2.45, 4.25, 0x15151a); };
// torre cilíndrica de moda: cilindro plateado con aletas verticales y letrero arriba
const tower109 = (R, Gw, B) => { const { x, z, r, h } = B;
  fcyl('glass', x, 0, z, r, h, 0xd8dde4, { seg: 30, bay: .9, fl: 1.25 });
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; R.add('box', x + Math.sin(a) * (r + .1), h / 2, z + Math.cos(a) * (r + .1), .14, h, .3, 0xeef1f5, a); }
  R.add('cyl12', x, h + .25, z, r * 2 + .3, .5, r * 2 + .3, 0xcfd4da).add('cyl12', x, .05, z, r * 2 + .4, .1, r * 2 + .4, 0x8f8c88);
  // corona del letrero (un cilindro alto encima, como en la torre real) con un letrero hacia el cruce
  R.add('cyl12', x - .4, h + 2, z + .6, 3.2, 3.2, 3.2, 0x2a2a30); signSp(2, x - .4 + Math.sin(-.6) * 1.62, h + 2, z + .6 + Math.cos(-.6) * 1.62, -.6, 2.7);
  // entrada con toldo
  R.add('box', x - 1.6, 2.2, z + r + .5, 3.2, .14, 1.2, 0x1a1a1e, -.6); Gw.add('box', x - 1.4, 1.1, z + r + .02, 3, 1.8, .05, 0xfff3dc, -.6); };
// rascacielos de cristal con corona escalonada y mirador
const scrambleTower = (R, Gw, B) => { const { x, z, w, d, h } = B;
  fbox('glass', x, 0, z, w, h * .62, d, 0, 0xd8e6f6, { bay: 1.2, fl: 1.2 });
  fbox('glass', x - .4, h * .62, z + .3, w * .86, h * .26, d * .82, 0, 0xe4eefa, { bay: 1.2, fl: 1.2, v0: 3 });
  fbox('glass', x - .7, h * .88, z + .5, w * .72, h * .12, d * .66, 0, 0xf0f6ff, { bay: 1, fl: 1, v0: 5 });
  [[w, d, h * .62], [w * .86, d * .82, h * .88], [w * .72, d * .66, h]].forEach(([a, b2, y], k) => R.add('box', x - [0, .4, .7][k], y + .08, z + [0, .3, .5][k], a + .3, .16, b2 + .3, 0xc9d2de));
  // mirador en la azotea con barandal de cristal
  Gw.add('box', x - .7, h + .5, z + .5, w * .72 - .2, .8, .06, 0xbfe8ff); R.add('box', x - .7, h + 1.0, z + .5, w * .5, .1, d * .4, 0x8f98a4);
  signSp(3, x - .7, h * .94, z + .5 + d * .33 + .02, 0, 2.2);
  // franja de luz vertical en las esquinas
  [-1, 1].forEach(sd => Gw.add('box', x + sd * (w / 2 + .02), h * .31, z + d / 2 + .02, .12, h * .6, .12, 0xd8f0ff)); };

// =====================================================================
// LA PANTALLA GIGANTE: un gatito propio jugando con su ovillo (dibujado en un canvas que se anima)
// =====================================================================
const CAT = { st: 0, mode: 'play', t0: 0, launch: 0 };
const drawCat = (g, W, H, t) => { // fondo
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd6e8'); gr.addColorStop(.6, '#ffeef5'); gr.addColorStop(1, '#fff6e0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // lunares y estrellitas que flotan
  for (let k = 0; k < 14; k++) { const x = ((k * 97 + t * 18) % (W + 40)) - 20, y = (k * 53) % (H * .7) + 10, r = 4 + (k % 3) * 3; g.fillStyle = k % 2 ? 'rgba(255,170,200,.55)' : 'rgba(255,214,120,.6)'; star(g, x, y, r, t * .8 + k); }
  // piso de cojín
  g.fillStyle = '#f7c3d6'; g.beginPath(); g.ellipse(W * .5, H * .93, W * .42, H * .09, 0, 0, 7); g.fill();
  const cyc = CAT.mode === 'throw' ? 3 : (t % 9), cx = W * .46, base = H * .87, U = H / 80;
  // ovillo: rueda, el gatito lo golpea con la patita
  let bx, by, bs = 1; const tossing = CAT.mode === 'throw';
  if (tossing) { const k = CAT.launch; bx = lerp(W * .7, W * .65, k); by = lerp(base - 10 * U, H * .43, k); bs = 1 + k * .2; }
  else if (cyc < 5) { const q = (cyc % 1.25) / 1.25; bx = W * .68 + Math.sin(cyc * 2.5) * W * .05; by = base - 9 * U - Math.abs(Math.sin(q * Math.PI)) * 16 * U; }
  else { bx = W * .74; by = base - 9 * U; }
  const swipe = tossing ? Math.sin(CAT.launch * Math.PI) : (cyc < 5 ? Math.max(0, Math.sin(cyc * 5.03)) : 0);
  const wave = !tossing && cyc >= 6 && cyc < 8.4 ? Math.sin((cyc - 6) * 7) : 0;
  const jump = !tossing && cyc >= 5 && cyc < 6 ? Math.sin((cyc - 5) * Math.PI) * 14 * U : 0;
  // hilo del ovillo
  if (CAT.mode !== 'air') { g.strokeStyle = '#ff6fa0'; g.lineWidth = 2 * U * .4; g.beginPath(); g.moveTo(bx, by); g.bezierCurveTo(bx - 10 * U, base + 2 * U, W * .3, base + 4 * U, W * .2, base); g.stroke(); }
  const cy0 = base - jump;
  // cola (se mueve)
  const tw = Math.sin(t * 3.2) * .5; g.strokeStyle = '#f39a3c'; g.lineCap = 'round'; g.lineWidth = 6 * U; g.beginPath(); g.moveTo(cx - 13 * U, cy0 - 8 * U); g.bezierCurveTo(cx - 30 * U, cy0 - 10 * U, cx - (28 + tw * 6) * U, cy0 - 36 * U, cx - (18 + tw * 12) * U, cy0 - 40 * U); g.stroke();
  g.strokeStyle = '#d9772a'; g.lineWidth = 6.2 * U; g.setLineDash([3 * U, 5 * U]); g.stroke(); g.setLineDash([]);
  // cuerpo
  g.fillStyle = '#f5a54a'; g.beginPath(); g.ellipse(cx, cy0 - 13 * U, 17 * U, 14 * U, 0, 0, 7); g.fill();
  g.fillStyle = '#fff1dc'; g.beginPath(); g.ellipse(cx + 3 * U, cy0 - 10 * U, 9 * U, 10 * U, 0, 0, 7); g.fill();
  g.strokeStyle = '#d9772a'; g.lineWidth = 2.2 * U; [-8, -2].forEach(o => { g.beginPath(); g.moveTo(cx + (o - 8) * U, cy0 - 24 * U); g.quadraticCurveTo(cx + (o - 5) * U, cy0 - 18 * U, cx + (o - 8) * U, cy0 - 13 * U); g.stroke(); });
  // patitas traseras
  g.fillStyle = '#f5a54a'; [[-11, 0], [9, 0]].forEach(([o]) => { g.beginPath(); g.ellipse(cx + o * U, cy0 - 2 * U, 6.5 * U, 4 * U, 0, 0, 7); g.fill(); });
  g.fillStyle = '#ffc2d4'; [[-11], [9]].forEach(([o]) => { g.beginPath(); g.ellipse(cx + o * U, cy0 - 1 * U, 2.4 * U, 1.6 * U, 0, 0, 7); g.fill(); });
  // pata delantera izquierda (quieta) y derecha (golpea el ovillo / saluda)
  g.fillStyle = '#f7b25e'; g.beginPath(); g.ellipse(cx - 2 * U, cy0 - 3 * U, 4.6 * U, 4 * U, 0, 0, 7); g.fill();
  { const ang = -.3 - swipe * 1.1 - Math.abs(wave) * 1.6, L = 13 * U, sx = cx + 8 * U, sy = cy0 - 14 * U, ex = sx + Math.cos(ang) * L + (wave ? wave * 3 * U : 0), ey = sy - Math.sin(ang) * L * (wave ? -1 : -1) * -1;
    g.strokeStyle = '#f5a54a'; g.lineWidth = 8 * U; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#f7b25e'; g.beginPath(); g.arc(ex, ey, 5 * U, 0, 7); g.fill();
    g.fillStyle = '#ffb3c9'; g.beginPath(); g.arc(ex, ey, 2 * U, 0, 7); g.fill(); }
  // cabeza (se ladea)
  const hx = cx + 2 * U, hy = cy0 - 36 * U, tilt = Math.sin(t * 1.3) * .12 + (wave ? .15 : 0) + swipe * .1;
  g.save(); g.translate(hx, hy); g.rotate(tilt);
  // orejas
  [[-1], [1]].forEach(([sd]) => { g.fillStyle = '#f5a54a'; g.beginPath(); g.moveTo(sd * 6 * U, -13 * U); g.lineTo(sd * 17 * U, -25 * U + Math.sin(t * 4 + sd) * U); g.lineTo(sd * 17 * U, -6 * U); g.fill(); g.fillStyle = '#ffb3c9'; g.beginPath(); g.moveTo(sd * 8.5 * U, -12 * U); g.lineTo(sd * 15.5 * U, -20.5 * U); g.lineTo(sd * 15 * U, -8 * U); g.fill(); });
  g.fillStyle = '#f5a54a'; g.beginPath(); g.ellipse(0, 0, 19 * U, 16 * U, 0, 0, 7); g.fill();
  // mejillas peluditas
  [[-1], [1]].forEach(([sd]) => { g.beginPath(); g.moveTo(sd * 16 * U, -2 * U); g.lineTo(sd * 22 * U, 2 * U); g.lineTo(sd * 17 * U, 5 * U); g.lineTo(sd * 21 * U, 8 * U); g.lineTo(sd * 13 * U, 10 * U); g.fill(); });
  g.fillStyle = '#fff1dc'; g.beginPath(); g.ellipse(0, 7 * U, 10 * U, 7 * U, 0, 0, 7); g.fill();
  // rayitas de la frente
  g.strokeStyle = '#d9772a'; g.lineWidth = 2 * U; [-4, 0, 4].forEach(o => { g.beginPath(); g.moveTo(o * U, -15 * U); g.lineTo(o * .8 * U, -9 * U); g.stroke(); });
  // ojos grandes (parpadean) que siguen el ovillo
  const blink = (t % 3.7) > 3.55 ? .12 : 1, lx = clamp((bx - hx) / W * 6, -1.6, 1.6) * U, ly = clamp((by - hy) / H * 5, -1, 1.6) * U;
  [[-7.5], [7.5]].forEach(([o]) => { g.fillStyle = '#2a1d1a'; g.beginPath(); g.ellipse(o * U, -1 * U, 4.6 * U, 5.6 * U * blink, 0, 0, 7); g.fill(); if (blink > .5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(o * U + lx + 1.4 * U, -3 * U + ly, 1.8 * U, 0, 7); g.fill(); g.beginPath(); g.arc(o * U + lx - 1.2 * U, 1 * U + ly, .9 * U, 0, 7); g.fill(); } });
  // nariz, boca «ω», bigotes y chapitas
  g.fillStyle = '#ff7fa0'; g.beginPath(); g.moveTo(-1.8 * U, 4 * U); g.lineTo(1.8 * U, 4 * U); g.lineTo(0, 6 * U); g.fill();
  g.strokeStyle = '#5a3a2a'; g.lineWidth = 1.2 * U; g.beginPath(); g.arc(-2 * U, 7 * U, 2 * U, 0, Math.PI); g.arc(2 * U, 7 * U, 2 * U, 0, Math.PI); g.stroke();
  if (wave || tossing) { g.fillStyle = '#c8485a'; g.beginPath(); g.ellipse(0, 9.6 * U, 2.2 * U, 2 * U, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,58,42,.75)'; g.lineWidth = .8 * U; [-1, 1].forEach(sd => [-1, 0, 1].forEach(j => { g.beginPath(); g.moveTo(sd * 9 * U, 5 * U + j * 1.6 * U); g.lineTo(sd * 24 * U, 3 * U + j * 3.4 * U); g.stroke(); }));
  g.fillStyle = 'rgba(255,120,150,.4)'; [[-1], [1]].forEach(([sd]) => { g.beginPath(); g.ellipse(sd * 12 * U, 4 * U, 3.4 * U, 2 * U, 0, 0, 7); g.fill(); });
  g.restore();
  // ovillo
  if (CAT.mode !== 'air') { g.save(); g.translate(bx, by); g.rotate(t * 3); g.scale(bs, bs); g.fillStyle = '#ff8fb5'; g.beginPath(); g.arc(0, 0, 7 * U, 0, 7); g.fill(); g.strokeStyle = '#e0587f'; g.lineWidth = 1.2 * U; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(0, 0, 7 * U, (2 + k * 1.4) * U, k * .8, 0, 7); g.stroke(); } g.restore();
  }
  // globito «ニャー!» al saludar
  if (wave) { const bx2 = hx + 22 * U, by2 = hy - 30 * U; g.fillStyle = '#fff'; g.strokeStyle = '#ff6fa0'; g.lineWidth = 1.4 * U; g.beginPath(); g.ellipse(bx2, by2, 18 * U, 9 * U, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff4f86'; g.font = `900 ${10 * U}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ニャー!', bx2, by2 + U * .5); }
  // franja de texto que corre abajo
  g.fillStyle = 'rgba(40,20,50,.82)'; g.fillRect(0, H - 11 * U, W, 11 * U); g.fillStyle = '#fff'; g.font = `800 ${7 * U}px ${JP}`; g.textBaseline = 'middle'; g.textAlign = 'left'; const msg = '渋谷へようこそ  ★  SHIBUYA  ★  ねこちゃんタイム  ★  スクランブル交差点  ★  '; const tw2 = g.measureText(msg).width; const off = -(t * 60 % tw2); for (let k = 0; k < 3; k++) g.fillText(msg, off + k * tw2, H - 5.5 * U);
  // brillo de pantalla (líneas finas)
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1); };
const star = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, aa = k / 10 * Math.PI * 2; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.fill(); g.restore(); };
// segunda pantalla: anuncios que cambian (ramen, el cruce, el tren); y la de la torre: palabras del día
const drawAds = (g, W, H, t, k0 = 0) => { const k = (Math.floor(t / 4) + k0) % 3, f = (t % 4) / 4, U = H / 100;
  if (k === 0) { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#ff7a1a'); gr.addColorStop(1, '#ffd21a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // tazón de ramen
    const cx = W * .3, cy = H * .58; g.fillStyle = '#c8202a'; g.beginPath(); g.ellipse(cx, cy, 26 * U, 10 * U, 0, 0, Math.PI); g.fill(); g.beginPath(); g.ellipse(cx, cy, 26 * U, 7 * U, 0, 0, 7); g.fillStyle = '#f3d7a0'; g.fill();
    g.strokeStyle = '#f7e6b8'; g.lineWidth = 1.5 * U; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(cx - 6 * U + j * 2 * U, cy, 12 * U, 3 * U, .2, 0, 3); g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 10 * U, cy - 1 * U, 4 * U, 0, 7); g.fill(); g.fillStyle = '#ffb21a'; g.beginPath(); g.arc(cx + 10 * U, cy - 1 * U, 2 * U, 0, 7); g.fill();
    for (let j = 0; j < 3; j++) { g.strokeStyle = `rgba(255,255,255,${.6 - j * .15})`; g.lineWidth = 1.4 * U; g.beginPath(); const x = cx - 8 * U + j * 8 * U; g.moveTo(x, cy - 10 * U); g.bezierCurveTo(x - 4 * U, cy - 20 * U, x + 4 * U, cy - 26 * U, x, cy - 34 * U - f * 6 * U); g.stroke(); }
    g.fillStyle = '#fff'; g.font = `900 ${22 * U}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ラーメン', W * .7, H * .42); g.font = `800 ${11 * U}px ${JP}`; g.fillText('おいしい!', W * .7, H * .68); }
  else if (k === 1) { g.fillStyle = '#14213d'; g.fillRect(0, 0, W, H); g.fillStyle = '#f7f6f0'; for (let j = 0; j < 9; j++) g.fillRect(W * .08 + j * W * .1, H * .55, W * .05, H * .3);
    g.font = `900 ${20 * U}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd21a'; g.fillText('スクランブル', W / 2, H * .3); g.fillStyle = '#9fe0ff'; g.font = `800 ${10 * U}px sans-serif`; g.fillText('SCRAMBLE · CRUCE', W / 2, H * .47);
    for (let j = 0; j < 5; j++) { const x = (j * .22 + f) % 1 * W; g.fillStyle = ['#ff3d6e', '#29d07a', '#20c4ff', '#ffd21a', '#fff'][j]; g.beginPath(); g.arc(x, H * .7, 3 * U, 0, 7); g.fill(); g.fillRect(x - 2 * U, H * .73, 4 * U, 7 * U); } }
  else { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fd3ff'); gr.addColorStop(1, '#e9f8ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const x0 = lerp(-W * .6, W * 1.1, f); g.fillStyle = '#dfe4ea'; g.fillRect(x0, H * .5, W * .55, H * .2); g.fillStyle = '#29a04a'; g.fillRect(x0, H * .62, W * .55, H * .04); g.fillStyle = '#2a3440'; for (let j = 0; j < 6; j++) g.fillRect(x0 + W * .03 + j * W * .085, H * .53, W * .05, H * .06);
    g.fillStyle = '#58606a'; g.fillRect(0, H * .72, W, H * .05); g.fillStyle = '#14213d'; g.font = `900 ${17 * U}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('電車でGO!', W / 2, H * .26); } };
const screenMesh = (st, scr, draw, cw = 512, ch = 320, fps = 15) => { const TH = T(), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'); const tex = new TH.CanvasTexture(cv); tex.colorSpace = TH.SRGBColorSpace; tex.anisotropy = 4;
  const m = new TH.Mesh(new TH.PlaneGeometry(scr.w, scr.h), new TH.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(scr.x, scr.y, scr.z); m.rotation.y = scr.ry || 0; (scr.parent || st.s).add(m);
  let acc = 1; st.upd.push((t, dt) => { acc += dt || .016; if (acc < 1 / fps) return; acc = 0; draw(g, cw, ch, t); tex.needsUpdate = true; }); draw(g, cw, ch, 0); tex.needsUpdate = true; return m; };

// =====================================================================
// SEMÁFOROS, AUTOS Y LA MULTITUD DEL SCRAMBLE
// =====================================================================
// ciclo (segundos): autos N-S, amarillo, autos E-O, amarillo, ¡todos los peatones cruzan a la vez!
// ---- muñecas kokeshi (la multitud del cruce): madera lacada, cabeza grande con flequillo, kimono pintado con flores ----
// 6 diseños, cada uno su malla instanciada; cuerpo y cabeza en una sola geometría de torno con su textura pintada.
const KOKE = [{ c: '#d8283a', c2: '#a81a2c', p: 'kiku', ob: '#ffcf3a' }, { c: '#24407e', c2: '#172c5c', p: 'nami', ob: '#e8303a' }, { c: '#ff9cbc', c2: '#e86f98', p: 'sakura', ob: '#ffffff' },
  { c: '#ffb42a', c2: '#e88a14', p: 'ume', ob: '#2a8a5a' }, { c: '#6cc8a0', c2: '#3e9e78', p: 'dots', ob: '#ff6a8a' }, { c: '#8a5ac8', c2: '#6a3aa8', p: 'hoshi', ob: '#ffd24a' }];
const kokeTex = (V, vi) => canvasTex(512, 512, (g) => { const H0 = 256;
  // cabeza: piel, pelo negro con flequillo y melena, cara de muñeca
  g.fillStyle = '#fde8d4'; g.fillRect(0, 0, 512, H0); g.fillStyle = '#16120f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0);
  for (let x = 512; x >= 0; x -= 4) { const d = Math.abs(x - 256) / 256 * 180, sc = d < 36 ? 6 * Math.abs(Math.sin(x / 512 * Math.PI * 22)) : 0; const y = d < 36 ? 84 - sc : d < 64 ? lerp(84, 176, ease((d - 36) / 28)) : 176; g.lineTo(x, y); } g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 22, 512, 10); // brillo del pelo
  g.fillStyle = V.ob; [[316, 46], [196, 40]].slice(0, vi % 2 + 1).forEach(([x, y]) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); g.fill(); } g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = V.ob; });
  // ojos: curvas felices o redondos con brillo
  g.strokeStyle = '#1a1210'; g.fillStyle = '#1a1210'; g.lineWidth = 5; g.lineCap = 'round';
  [-1, 1].forEach(sd => { const x = 256 + sd * 27, y = 134; if (vi % 3 === 0) { g.beginPath(); g.arc(x, y + 4, 9, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } else { g.beginPath(); g.ellipse(x, y, 6.5, 9, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2, y - 3.5, 2.6, 0, 7); g.fill(); g.fillStyle = '#1a1210'; }
    g.lineWidth = 2.5; g.beginPath(); g.arc(x, y - 4, 14, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); g.lineWidth = 5;
    const ch = g.createRadialGradient(256 + sd * 44, 156, 1, 256 + sd * 44, 156, 14); ch.addColorStop(0, 'rgba(255,110,130,.75)'); ch.addColorStop(1, 'rgba(255,110,130,0)'); g.fillStyle = ch; g.beginPath(); g.arc(256 + sd * 44, 156, 14, 0, 7); g.fill(); g.fillStyle = '#1a1210'; });
  g.fillStyle = '#e8283a'; g.beginPath(); g.arc(252, 165, 4, 0, 7); g.arc(260, 165, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(249, 167); g.lineTo(263, 167); g.lineTo(256, 173); g.fill();
  // cuerpo: kimono
  const Y0 = H0, gr = g.createLinearGradient(0, Y0, 0, 512); gr.addColorStop(0, V.c); gr.addColorStop(1, V.c2); g.fillStyle = gr; g.fillRect(0, Y0, 512, 256);
  const fl = (x, y, r, petals, col, mid) => { g.fillStyle = col; for (let k = 0; k < petals; k++) { const a = k / petals * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .32, a, 0, 7); g.fill(); } g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * .25, 0, 7); g.fill(); };
  SEED = 300 + vi; const spots = []; for (let k = 0; k < 26; k++) spots.push([sR(0, 512), sR(Y0 + 30, 492), sR(.8, 1.25)]);
  spots.forEach(([x, y, s]) => { if (Math.abs(y - 360) < 18) return;
    if (V.p === 'kiku') fl(x, y, 26 * s, 12, k2(x) ? '#fff6e0' : '#ffd24a', '#ff8a2a');
    else if (V.p === 'sakura') fl(x, y, 22 * s, 5, '#fff', '#ff6a9a');
    else if (V.p === 'ume') fl(x, y, 22 * s, 5, '#e8283a', '#ffe680');
    else if (V.p === 'dots') { g.fillStyle = k2(x) ? '#fff' : '#ffe0ea'; g.beginPath(); g.arc(x, y, 9 * s, 0, 7); g.fill(); }
    else if (V.p === 'hoshi') { g.fillStyle = '#ffd24a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = (k % 2 ? 6 : 14) * s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } });
  if (V.p === 'nami') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let y = Y0 + 40; y < 500; y += 22) for (let x = ((y / 22) % 2) * 22; x < 530; x += 44) for (let r = 20; r > 4; r -= 7) { if (Math.abs(y - 360) < 22) continue; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } }
  // cuello del kimono cruzado (blanco y rojo) al frente, obi dorado
  g.lineCap = 'butt'; [['#ffffff', 16], ['#e8283a', 6]].forEach(([c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(210, Y0); g.lineTo(262, 344); g.moveTo(302, Y0); g.lineTo(250, 344); g.stroke(); });
  g.fillStyle = V.ob; g.fillRect(0, 342, 512, 36); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 374, 512, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 344, 512, 4);
  g.fillStyle = shadeCss(V.ob); g.fillRect(0, 356, 512, 6);
  // base de madera natural
  g.fillStyle = '#e9c897'; g.fillRect(0, 494, 512, 18); g.fillStyle = 'rgba(120,70,30,.35)'; g.fillRect(0, 494, 512, 3); });
const k2 = (x) => Math.floor(x / 37) % 2 === 0;
const shadeCss = (c) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.max(0, (v * .75) | 0); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
// geometría de torno (cuerpo + cabeza) con normales y UV: u alrededor (0,5 = frente, +z), v abajo→arriba
let KGEO = null; const kokeGeo = () => { if (KGEO) return KGEO; const TH = T(), prof = [];
  [[0, 0], [.15, 0], [.172, .018], [.182, .07], [.172, .2], [.158, .34], [.162, .46], [.152, .54], [.112, .595], [0, .605]].forEach(([r, y]) => prof.push([r, y, y / .605 * .48]));
  for (let k = 0; k <= 11; k++) { const t = -Math.PI / 2 + k / 11 * Math.PI; prof.push([.215 * Math.cos(t), .8 + .195 * Math.sin(t), .5 + .5 * k / 11]); }
  const SEG = 18, pos = [], nor = [], uv = [], idx = [], P = prof.length;
  for (let i = 0; i < P; i++) { const [r, y, v] = prof[i], a0 = prof[Math.max(0, i - 1)], a1 = prof[Math.min(P - 1, i + 1)]; let dr = a1[0] - a0[0], dy = a1[1] - a0[1]; const L = Math.hypot(dr, dy) || 1; let nr = dy / L, ny = -dr / L;
    if (i === 0) { nr = 0; ny = -1; } if (i === P - 1) { nr = 0; ny = 1; }
    for (let j = 0; j <= SEG; j++) { const u = j / SEG, a = u * Math.PI * 2, sx = -Math.sin(a), sz = -Math.cos(a); pos.push(sx * r, y, sz * r); nor.push(sx * nr, ny, sz * nr); uv.push(u, v); } }
  for (let i = 0; i < P - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; if (i === 9) continue; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return (KGEO = g); };
const CY = [[0, 'ns'], [7, 'nsY'], [8.5, 'ew'], [15.5, 'ewY'], [17, 'walk'], [26, 'end']];
const phaseAt = (q) => { for (let k = CY.length - 2; k >= 0; k--) if (q >= CY[k][0]) return CY[k][1]; return 'ns'; };
// La prioridad pertenece a las fichas. Se calcula a partir de datos que ya
// guarda la partida, nunca del reloj de los coches ni del orden de los colores.
// Cada ronda invierte la primera luz para no atar un asiento a una sola salida.
const turnos = new WeakMap();
function fase(S) {
  if (G.FZ_BOARDS[S.bi]?.id !== 'shibuya' || !S.prv || S.cur == null) return;
  const orden = S.ord?.indexOf(S.cur) ?? -1;
  const alterna = ((S.round || 1) - 1 + (orden < 0 ? S.cur : orden)) & 1;
  const rev = !!S.rev;
  let f = turnos.get(S);
  if (f && f.alterna === alterna && f.rev === rev && f.nodes === S.nodes) return f;
  const origen = S.nodes.findIndex(n => n.hub);
  if (origen < 0) return;
  const salidas = rev ? S.prv[origen] : S.nodes[origen].nx;
  if (salidas?.length !== 2) return;
  const horizontal = Math.abs(S.nodes[salidas[0]].x) > Math.abs(S.nodes[salidas[0]].z);
  const eje = Number(horizontal) ^ alterna;
  const verde = salidas[eje], rojo = salidas[1-eje];
  const rumbo = alterna ? (rev ? 'Oeste' : 'Este') : (rev ? 'Norte' : 'Sur');
  f = { origen, verde, rojo, rumbo, rev, alterna, nodes:S.nodes };
  turnos.set(S, f);
  return f;
}
const enRojo = (S,k) => fase(S)?.rojo === k;
function avisar(S) {
  const f=fase(S), box=document.getElementById('fzov');
  if(!f || !box)return;
  const d=document.createElement('div');
  d.className='sby-senal';
  d.setAttribute('role','status');
  d.innerHTML='<span><i></i><i></i><i></i></span><div><small>SHIBUYA</small><b>Verde al '+f.rumbo+'</b></div>';
  box.appendChild(d);
  S.sby?.chime?.();
  setTimeout(()=>d.remove(),1180);
}
G.FZ_SEMAFORO = {fase,rojo:enRojo,avisar};

// Señales del tablero en el suelo. Las flechas y la barra distinguen las
// salidas incluso sin color. Los semáforos de las esquinas son para el tráfico.
function senales(st,S) {
  const TH=T(), geo=new TH.PlaneGeometry(2.18,1.82);
  function cartel(pasa) {
    const tex=canvasTex(256,216,g=>{
      const col=pasa?'#4cffba':'#ff5d76', borde='#101533';
      g.fillStyle=borde; rr(g,5,5,246,206,54);g.fill();
      g.lineWidth=8;g.strokeStyle=col;rr(g,12,12,232,192,46);g.stroke();
      const gr=g.createLinearGradient(0,19,0,148);
      gr.addColorStop(0,pasa?'#166258':'#7f2648');gr.addColorStop(1,borde);
      g.fillStyle=gr;rr(g,18,18,220,148,41);g.fill();
      for(let j=0;j<3;j++){
        const x=67+j*61,y=52;
        g.beginPath();g.arc(x,y,23,0,Math.PI*2);g.fillStyle='#080f24';g.fill();
        g.beginPath();g.arc(x,y,17,0,Math.PI*2);
        if(j===(pasa?2:0)){
          g.shadowBlur=16;g.fillStyle=g.shadowColor=col;g.fill();g.shadowBlur=0;
          g.beginPath();g.arc(x-4,y-7,6,0,Math.PI*2);g.fillStyle='#fff';g.fill();
        }else{g.fillStyle=['#6a2940','#67492c','#194845'][j];g.fill();}
      }
      g.fillStyle=col;
      for(const y of [82,126]){
        if(pasa){
          g.beginPath();g.moveTo(128,y);g.lineTo(194,y+39);g.lineTo(194,y+62);
          g.lineTo(128,y+27);g.lineTo(62,y+62);g.lineTo(62,y+39);g.closePath();
        } else rr(g,60,y+18,136,29,13);
        g.fill();
      }
    });
    const m=new TH.Mesh(geo,new TH.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
    m.visible=false;m.renderOrder=4;st.s.add(m);return m;
  }
  const si=cartel(true),no=cartel(false);
  // Las marcas están junto a la primera casilla de cada salida, por encima
  // del asfalto. Los coches quedan fuera de esta zona al llegar una ficha.
  let anterior;
  st.upd.push(t=>{
    const f=fase(S);
    if (f!==anterior) {
      anterior=f;si.visible=no.visible=!!f;
      if(f) for(const [m,k] of [[si,f.verde],[no,f.rojo]]) {
        const n=S.nodes[k], a=Math.atan2(n.x,n.z);
        m.position.set(n.x*.535,.18,n.z*.535);
        m.rotation.set(-Math.PI/2,a+Math.PI,0,'YXZ');
      }
    }
    if(f)si.position.y=.18+.035*Math.sin(t*3);
  });
}

// Una zona peatonal por carril. También reservamos el destino antes del
// primer fotograma del salto. Si la ficha ya estaba en el carril (al cargar
// una partida o salir de un portal) un coche atrapado despeja el paso oculto.
function prioridad(S,ln) {
  const eje=ln.ax, lado=eje==='z'?'x':'z';
  let paso=!!S.sby.ola;
  ln.cruces=0;
  for (const p of S.pl) {
    if(p.out)continue;
    const o=p.obj?.position, destino=S.nodes[p.pos];
    if(!o||!destino)continue;
    if(Math.abs(o.x)<10 && Math.abs(o.z)<10 ||
       Math.abs(destino.x)<10 && Math.abs(destino.z)<10)paso=true;
    // En el anillo exterior se cruza en perpendicular a los carriles.
    if(Math.min(o[lado],destino[lado])>ln.o+2.3 || Math.max(o[lado],destino[lado])<ln.o-2.3)continue;
    ln.paso[ln.cruces++]=o[eje]*ln.dir;
  }
  return paso;
}
function frenar(ln,c,lim) {
  const frente=c.s+c.len*.5;
  for(let j=0;j<ln.cruces;j++) {
    const alto=ln.paso[j]-2.2;
    if (frente<=alto+.001)lim=Math.min(lim,alto-c.len*.5);
  }
  return lim;
}
function despejado(S,c) {
  const ln=c.ln, eje=ln.ax, lado=eje==='z'?'x':'z';
  for (const p of S.pl) {
    const o=p.obj?.position;
    if (p.out||!o)continue;
    if(Math.abs(o[lado]-ln.o)<2.1 && Math.abs(o[eje]*ln.dir-c.s)<c.len*.5+1.45)return false;
  }
  return true;
}

const traffic = (st, S) => { const TH = T(), s = st.s, FX2 = G.FZ_FX2, X = G.FZ_S2, P = SBld();
  const SB = S.sby; SB.cyc = 0; senales(st,S);
  // materiales de luces (cambian de intensidad, nunca se agregan luces nuevas)
  const lm = (c) => new TH.MeshStandardMaterial({ color: 0x1c1c20, emissive: c, emissiveIntensity: .05, roughness: .4 });
  const LM = { nsG: lm(0x29e07a), nsY: lm(0xffc21a), nsR: lm(0xff2a2a), ewG: lm(0x29e07a), ewY: lm(0xffc21a), ewR: lm(0xff2a2a), pG: lm(0x3cf08a), pR: lm(0xff3a3a) }, LB = {}; Object.keys(LM).forEach(k => LB[k] = FX2.B());
  // un poste en cada esquina: brazo con semáforo horizontal (verde, amarillo, rojo) que mira a los autos que llegan, y semáforo de peatones
  [[1, -1], [-1, 1], [-1, -1], [1, 1]].forEach(([sx, sz]) => { const x = sx * (AV + .75), z = sz * (AV + .75);
    P.add('cyl', x, 2.6, z, .2, 5.2, .2, 0x8a8f96).add('box', x, .1, z, .5, .2, .5, 0x6a6e74);
    // brazo sobre la avenida N-S (para autos que bajan o suben) y sobre la E-O
    const armNS = { x: x - sx * 2.6, z, ry: sz < 0 ? 0 : Math.PI }, armEW = { x, z: z - sz * 2.6, ry: sx < 0 ? Math.PI / 2 : -Math.PI / 2 };
    P.add('box', x - sx * 1.6, 5, z, 3.2, .12, .12, 0x8a8f96).add('box', x, 5, z - sz * 1.6, .12, .12, 3.2, 0x8a8f96);
    [[armNS, 'ns'], [armEW, 'ew']].forEach(([a, k]) => { const cs = Math.cos(a.ry), sn = Math.sin(a.ry); P.add('box', a.x, 5, a.z, 1.5, .5, .3, 0x2a2d32, a.ry).add('box', a.x - sn * .2, 5.28, a.z - cs * .2, 1.6, .06, .5, 0x2a2d32, a.ry);
      [['G', -.45], ['Y', 0], ['R', .45]].forEach(([c, o]) => LB[k + c].add('cyl12', a.x + cs * o + sn * .17, 5, a.z - sn * o + cs * .17, .34, .08, .34, 0xffffff, a.ry, Math.PI / 2)); });
    // semáforos de peatones (cajas verticales) que miran al otro lado de cada paso de cebra
    [[0, -sz], [-sx, 0]].forEach(([dx, dz]) => { const ry = Math.atan2(dx, dz), cs = Math.cos(ry), sn = Math.sin(ry), px = x + (dx ? 0 : sx * .25), pz = z + (dz ? 0 : sz * .25);
      P.add('box', px, 2.5, pz, .44, .9, .3, 0x2a2d32, ry); LB.pR.add('box', px + sn * .16, 2.72, pz + cs * .16, .3, .3, .02, 0xffffff, ry); LB.pG.add('box', px + sn * .16, 2.28, pz + cs * .16, .3, .3, .02, 0xffffff, ry); }); });
  s.add(P.mesh()); Object.keys(LB).forEach(k => { if (LB[k].n) s.add(LB[k].mesh({ mat: LM[k], cast: false })); });
  // ---- autos (de juguete) ----
  const mkCar = (kind) => { const B = SBld(), c = { taxi: 0x1d2a44, taxi2: 0xffcf1a, white: 0xf4f4f2, red: 0xd8302a, blue: 0x58a8e8, green: 0x6cc04a, bus: 0x2a9a5a, truck: 0xf2f2ee, pink: 0xff8fb5 }[kind];
    if (kind === 'bus') { B.add('box', 0, 1.05, 0, 1.5, 1.6, 5.2, 0xf4f4f0).add('box', 0, .55, 0, 1.52, .5, 5.22, c).add('box', 0, 1.25, 0, 1.54, .55, 4.8, 0x2a3440).add('box', 0, 1.9, 0, 1.3, .12, 4.6, 0xdcdcdc); [-1.8, 1.8].forEach(z => [-1, 1].forEach(sd => B.add('cyl12', sd * .7, .32, z, .6, .2, .6, 0x1a1a1a, 0, 0, Math.PI / 2))); B.add('box', 0, 1.6, 2.62, 1, .3, .04, 0x1a1a1a); return B; }
    if (kind === 'truck') { B.add('box', 0, .7, -.5, 1.25, 1.1, 2.2, 0xe8e8e4).add('box', 0, .62, 1.1, 1.2, .9, 1.1, 0x58a8e8).add('box', 0, .9, 1.42, 1.1, .4, .5, 0x2a3440); [-1, .95].forEach(z => [-1, 1].forEach(sd => B.add('cyl12', sd * .6, .28, z, .5, .2, .5, 0x1a1a1a, 0, 0, Math.PI / 2))); return B; }
    B.add('box', 0, .5, 0, 1.25, .5, 2.4, c).add('box', 0, .92, -.12, 1.1, .45, 1.3, c).add('box', 0, .95, -.12, 1.12, .3, 1.32, 0x2a3440);
    B.add('sph', 0, .55, 1.2, 1.2, .5, .2, c).add('sph', 0, .55, -1.2, 1.2, .5, .2, c);
    [[.45, 1.2, 0xfff6d0], [-.45, 1.2, 0xfff6d0], [.45, -1.22, 0xff3030], [-.45, -1.22, 0xff3030]].forEach(([x, z, cc]) => B.add('box', x, .6, z, .26, .14, .08, cc));
    [-.8, .8].forEach(z => [-1, 1].forEach(sd => B.add('cyl12', sd * .62, .28, z, .52, .2, .52, 0x1a1a1a, 0, 0, Math.PI / 2)));
    if (kind === 'taxi' || kind === 'taxi2') { B.add('box', 0, 1.24, 0, .5, .2, .22, kind === 'taxi' ? 0xffd21a : 0xff6a1a); B.add('box', 0, .52, 0, 1.27, .08, 2.3, kind === 'taxi' ? 0xe8b72e : 0x1a1a1a); }
    return B; };
  const KINDS = ['taxi', 'white', 'taxi2', 'red', 'bus', 'blue', 'taxi', 'truck', 'white', 'green', 'taxi', 'pink'];
  // carriles: (dirección, fase que lo deja pasar)
  const LN = [{ ax: 'z', dir: 1, o: LANE, ph: 'ns' }, { ax: 'z', dir: -1, o: -LANE, ph: 'ns' }, { ax: 'x', dir: 1, o: -LANE, ph: 'ew' }, { ax: 'x', dir: -1, o: LANE, ph: 'ew' }];
  const cars = []; LN.forEach((ln, li) => { const Lm = ln.ax === 'z' ? GD / 2 + 6 : GW / 2 + 6; ln.L = Lm; ln.paso=[]; ln.fila=[]; for (let k = 0; k < 3; k++) { const kind = KINDS[li * 3 + k], m = new TH.Group(); m.add(mkCar(kind).mesh({ noise: .03 })); s.add(m);
    cars.push({ m, ln, s: -Lm + 6 + k * (Lm * 2 / 3) + sR(-3, 3), v: 6, len: kind === 'bus' ? 5.4 : kind==='truck'?3.4:2.6, vmax: kind === 'bus' ? 5.5 : sR(6.5, 8) }); } });
  const STOP = XB[1] + .9; // línea de alto (desde el centro)
  SB.cars = cars;
  for (const c of cars)c.ln.fila.push(c);
  // ---- multitud: muñecas kokeshi instanciadas (6 diseños) ----
  const NP = 120, NV = KOKE.length, KG = kokeGeo();
  const KM = KOKE.map((V, vi) => { const m = new TH.InstancedMesh(KG, MS(0xffffff, { map: kokeTex(V, vi), roughness: .32, metalness: 0 }), Math.ceil(NP / NV)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; s.add(m); return m; });
  const corner = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]][c];
  const spot = (c) => { const [sx, sz] = corner(c); return [sx * sR(XB[0] + .4, XB[1] + .4), sz * sR(XB[0] + .4, XB[1] + .4)]; };
  const ppl = [];
  for (let k = 0; k < NP; k++) { const c = k % 4, p = spot(c); ppl.push({ c, x: p[0], z: p[1], from: p, to: p, mid: p, t0: 0, dur: 1, go: 0, ry: sR(0, 6.28), ph: sR(0, 9), h: sR(1.02, 1.3), m: KM[k % NV], i: Math.floor(k / NV) }); }
  SB.ppl = ppl;
  // casillas dentro del cruce (la gente las rodea)
  const tiles = S.nodes.filter(n => Math.abs(n.x) < XB[1] + 1.5 && Math.abs(n.z) < XB[1] + 1.5).map(n => [n.x, n.z]);
  const o3 = new TH.Object3D();
  let last = -1, walkStart = 0;
  const startWalk = (t) => { walkStart = t; ppl.forEach(p => { if (sr() < .22) { p.go = 0; return; } let c2 = (p.c + 1 + Math.floor(sr() * 3)) % 4; const to = spot(c2), from = [p.x, p.z];
      let mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]; const diag = (p.c + 2) % 4 === c2; if (diag) { const px = -(to[1] - from[1]), pz = to[0] - from[0], L = Math.hypot(px, pz) || 1, off = sR(1.8, 3.6) * (sr() < .5 ? -1 : 1); mid = [mid[0] + px / L * off, mid[1] + pz / L * off]; }
      p.from = from; p.to = to; p.mid = mid; p.t0 = t + sR(.2, 1.4); p.dur = sR(5.2, 6.8) * (diag ? 1.15 : 1); p.go = 1; p.c = c2; }); };
  SB.force = (ph) => { const q = CY.find(c => c[1] === ph); if (q) SB.cyc = q[0] + .01; };
  st.upd.push((t, dt) => { dt = Math.min(dt || .016, .05); let pausa = false;
    for (const ln of LN) if(prioridad(S,ln))pausa=true;
    SB.cyc = pausa ? 17.2 : (SB.cyc + dt) % 26; const ph = phaseAt(SB.cyc); SB.ph = ph;
    if (ph !== last) { // luces
      const on = (k, v) => { LM[k].emissiveIntensity = v ? 2.6 : .12; };
      on('nsG', ph === 'ns'); on('nsY', ph === 'nsY'); on('nsR', ph !== 'ns' && ph !== 'nsY'); on('ewG', ph === 'ew'); on('ewY', ph === 'ewY'); on('ewR', ph !== 'ew' && ph !== 'ewY'); on('pG', ph === 'walk'); on('pR', ph !== 'walk');
      if (ph === 'walk') { startWalk(t); if (SB.chime) SB.chime(); } last = ph; }
    if (ph === 'walk' && SB.cyc > 24) LM.pG.emissiveIntensity = (Math.floor(t * 4) % 2) ? 2.6 : .12; // parpadea antes de cambiar
    // autos: respetan el semáforo y al auto de enfrente
    LN.forEach(ln => { const list = ln.fila.sort((a, b) => b.s - a.s);
      list.forEach((c, k) => { const green = ln.ph === 'ns' ? (ph === 'ns') : (ph === 'ew'); const yellow = ln.ph === 'ns' ? ph === 'nsY' : ph === 'ewY'; let lim = 1e9;
        const front = c.s + c.len / 2; if (!green && front < -STOP + .1) { if (!(yellow && front > -STOP - 1.5)) lim = -STOP - c.len / 2; }
        if (k > 0) { const a = list[k - 1]; if (a.s > c.s) lim = Math.min(lim, a.s - a.len / 2 - 1.2 - c.len / 2); }
        lim=frenar(ln,c,lim);
        const want = lim - c.s < 7 ? Math.max(0, (lim - c.s) * 1.2) : c.vmax; c.v += clamp(want - c.v, -16 * dt, 5 * dt); c.v = Math.max(0, c.v); c.s = Math.min(c.s+c.v*dt,Math.max(c.s,lim));
        if (c.s > ln.L) { // vuelve a entrar por el otro lado si hay lugar
          const back = list[list.length - 1]; const ns = -ln.L; if (!back || back === c || back.s - back.len / 2 - ns > c.len + 2) { c.s = ns; c.v = c.vmax * .8; } else c.s = ln.L; }
        const sc = clamp((ln.L - Math.abs(c.s)) / 3, 0, 1), m = c.m; m.scale.setScalar(Math.max(.001, sc));
        if (ln.ax === 'z') { m.position.set(ln.o, 0, c.s * ln.dir); m.rotation.y = ln.dir > 0 ? 0 : Math.PI; } else { m.position.set(c.s * ln.dir, 0, ln.o); m.rotation.y = ln.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
        // La ficha nunca atraviesa un vehículo, tampoco cuando reaparece
        // sobre el asfalto por un portal o por la carga de una partida.
        m.visible=despejado(S,c);
        m.position.y = c.v > .5 ? Math.abs(Math.sin(t * 9 + c.len)) * .025 : 0; }); });
    // gente
    ppl.forEach((p, k) => { let moving = false;
      if (p.go) { const q = (t - p.t0) / p.dur; if (q >= 1) { p.go = 0; p.x = p.to[0]; p.z = p.to[1]; } else if (q > 0) { moving = true; const e = q, a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c2 = e * e;
          const nx = a * p.from[0] + b * p.mid[0] + c2 * p.to[0], nz = a * p.from[1] + b * p.mid[1] + c2 * p.to[1]; p.ry = Math.atan2(nx - p.x, nz - p.z) || p.ry; p.x = nx; p.z = nz; } }
      // rodear las casillas del cruce
      for (let i = 0; i < tiles.length; i++) { const tx = tiles[i][0], tz = tiles[i][1], dx = p.x - tx, dz = p.z - tz, d2 = dx * dx + dz * dz; if (d2 < 2.1025 && d2 > .000001) { const d = Math.sqrt(d2); p.x = tx + dx / d * 1.45; p.z = tz + dz / d * 1.45; } }
      // andar de kokeshi: saltitos y bamboleo de lado a lado (no tiene piernas)
      const ph2 = t * 10 + p.ph, hop = moving ? Math.abs(Math.sin(ph2)) * .1 : 0, wob = moving ? Math.sin(ph2) * .16 : Math.sin(t * 1.4 + p.ph) * .035;
      o3.position.set(p.x, hop, p.z); o3.rotation.set(moving ? .07 : 0, p.ry, wob, 'YXZ');
      // Reutilizar las 12 primeras kokeshi. Dos filas a los lados de la
      // ficha, con el centro libre y un movimiento propio de cada peatón.
      if (SB.ola && k < 12) {
        const {ux,uz,o,k:peso}=SB.ola, lado=k%2?1:-1;
        const fila=Math.floor(k/2), d=(fila-2.6)*1.14+lado*.16;
        const ancho=lado*(1.26+.15*Math.cos(t*6+p.ph)+Math.abs(d)*.19);
        o3.position.x=lerp(p.x,o.position.x+d*ux-ancho*uz,peso);
        o3.position.z=lerp(p.z,o.position.z+d*uz+ancho*ux,peso);
        o3.position.y=.14*Math.abs(Math.sin(ph2));
        o3.rotation.set(.11,Math.atan2(ux,uz)-.2*lado,.12*Math.sin(ph2),'YXZ');
      }
      o3.scale.setScalar(p.h); o3.updateMatrix(); p.m.setMatrixAt(p.i, o3.matrix); });
    KM.forEach(m => { m.instanceMatrix.needsUpdate = true; }); }); };

// =====================================================================
// VÍAS ELEVADAS, ESTACIÓN Y TREN
// =====================================================================
const railway = (st, S) => { const TH = T(), s = st.s, FX2 = G.FZ_FX2, Z0 = -24.5, Z1 = GD / 2 + 30, gray = 0xb8b4ac;
  // la vía va en tramos (cada uno su malla): el tramo que quede entre la cámara y el jugador se esconde
  const OCC = S.sby.occ || (S.sby.occ = []), pz0 = -15, pz1 = -7, SEG = 8;
  for (let za = Z0; za < Z1 - .01; za += SEG) { const zb = Math.min(Z1, za + SEG), zm = (za + zb) / 2, L = zb - za, B = FX2.B();
    // losa, muros con franja verde, rieles y durmientes
    B.add('box', RX, RY - .4, zm, 4.6, .8, L, gray).add('box', RX, RY - .82, zm, 4.2, .06, L, shade(gray, -.12));
    [-1, 1].forEach(sd => { B.add('box', RX + sd * 2.2, RY + .45, zm, .2, .9, L, 0xd8d4cc).add('box', RX + sd * 2.31, RY + .35, zm, .04, .14, L, 0x2f9a4a); });
    [-1.1, 1.1].forEach(o => [-.36, .36].forEach(r => B.add('box', RX + o + r, RY + .06, zm, .08, .1, L, 0x8a8f96)));
    for (let z = za + .35; z < zb; z += .7) [-1.1, 1.1].forEach(o => B.add('box', RX + o, RY + .02, z, 1.1, .06, .2, 0x6a5a4a));
    // pilares (lejos del camino y de la avenida)
    for (let z = za + 4; z < zb; z += SEG) { if (Math.abs(z) < AV + 2.6 || Math.abs(Math.abs(z) - 20.5) < 2.8 || S.nodes.some(n => Math.hypot(n.x - RX, n.z - z) < 2.6)) continue; [-1.4, 1.4].forEach(o => B.add('box', RX + o, (RY - .8) / 2, z, .9, RY - .8, .9, 0xc9c4ba)); B.add('box', RX, RY - 1.1, z, 4.2, .5, 1, 0xc9c4ba); }
    // puente pintado sobre la avenida E-O
    if (za <= 0 && zb > 0) B.add('box', RX, RY - 1.05, 0, 4.8, .5, AV * 2 + 2, 0x2f7a46);
    // andén con techo de la estación (junto al cruce)
    if (zm > pz0 && zm < pz1 + SEG / 2 && za < pz1 && zb > pz0) { const a = Math.max(za, pz0), b2 = Math.min(zb, pz1), m2 = (a + b2) / 2; B.add('box', RX + 2.95, RY - .1, m2, 1.3, .25, b2 - a, 0xd9d4ca);
      for (let z = a + .5; z <= b2; z += 2) B.add('box', RX + 3.1, RY + 1.3, z, .12, 2.6, .12, 0x8a8f96);
      B.add('box', RX + 1, RY + 2.65, m2, 5.4, .14, b2 - a, 0x6f7a84).add('box', RX + 1, RY + 2.5, m2, 5.6, .06, b2 - a, 0x2f9a4a); }
    const m = B.mesh({ noise: .03 }); s.add(m); OCC.push({ g: m, b: [RX - 3, RX + 3.6, za, zb, RY + 3, RY - 1.4] }); }
  // letrero de la estación hacia el cruce
  signSp(0, RX + 3.7, RY + 2.05, (pz0 + pz1) / 2, Math.PI / 2, 3.2);
  // tren: cuatro vagones plateados con franja verde
  const TB = FX2.B(), NC = 4, CL = 5.2;
  for (let k = 0; k < NC; k++) { const z = k * (CL + .25); TB.add('box', 0, 1.1, z, 1.9, 1.9, CL, 0xe4e6ea).add('box', 0, 1.35, z, 1.94, .62, CL - .5, 0x2a3440).add('box', 0, .62, z, 1.95, .22, CL, 0x2f9a4a).add('box', 0, 2.1, z, 1.6, .14, CL - .6, 0xc8ccd2);
    [-1, 1].forEach(sd => [-1.2, 1.2].forEach(dz => TB.add('box', sd * .98, 1.05, z + dz, .02, 1.3, .7, 0xb8bcc2))); TB.add('box', 0, .15, z, 1.4, .3, CL - 1, 0x3a3a3e); }
  [[-.4, 0xfff6d0], [.4, 0xfff6d0]].forEach(([x, c]) => { TB.add('box', x, .85, -CL / 2 - .02, .3, .16, .06, c); TB.add('box', x, .85, (NC - 1) * (CL + .25) + CL / 2 + .02, .3, .16, .06, 0xff3030); });
  const train = new TH.Group(); train.add(TB.mesh({ noise: .02 })); train.position.set(RX + 1.1, RY + .1, Z0); s.add(train);
  const TL = NC * (CL + .25);
  st.trenCiudad=train;
  const SB = S.sby; SB.train = { g: train, z: Z0 - TL + 2.4, dir: 1, wait: 3, stop: 0, v: 0 };
  st.upd.push((t, dt) => { dt = Math.min(dt || .016, .05); const R = SB.train; if (R.wait > 0) { R.wait -= dt; train.visible = false; return; } train.visible = true;
    const mid = R.z + TL / 2 * R.dir - (R.dir > 0 ? 0 : TL), stz = (pz0 + pz1) / 2; // parada breve en la estación
    if (R.stopAt != null && !R.stopped && Math.abs((R.dir > 0 ? R.z + TL / 2 : R.z - TL / 2) - stz) < .4) { R.stopped = 1; R.hold = 2.2; }
    if (R.hold > 0) { R.hold -= dt; R.v = Math.max(0, R.v - 30 * dt); } else R.v = Math.min(R.stopAt != null ? 9 : 16, R.v + 8 * dt);
    R.z += R.v * R.dir * dt; train.position.x = R.dir > 0 ? RX + 1.1 : RX - 1.1; train.rotation.y = R.dir > 0 ? 0 : Math.PI; train.position.z = R.z;
    if ((R.dir > 0 && R.z > Z1) || (R.dir < 0 && R.z < Z0 - 3)) { R.dir *= -1; R.z = R.dir > 0 ? Z0 - TL + 2.4 : Z1 + TL; R.wait = 5 + sR(0, 6); R.v = 12; R.stopAt = sr() < .5 ? 1 : null; R.stopped = 0; } }); };

// =====================================================================
// CALLE: postes, cables, máquinas expendedoras, faroles, árboles, plaza del perro fiel y el templo entre árboles
// =====================================================================
const hachiko = (B, x, z, ry) => { const br = 0x6f5a3c, br2 = 0x5e4a30, P = (dx, y, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), y, z - dx * Math.sin(ry) + dz * Math.cos(ry)];
  B.add('box', x, .55, z, 1.4, 1.1, 1.9, 0x8f8a80, ry).add('box', x, 1.12, z, 1.5, .06, 2, 0x7a766e, ry);
  const a = (k, dx, y, dz, sx, sy, sz, c = br, rx = 0) => { const p = P(dx, y, dz); B.add(k, p[0], p[1], p[2], sx, sy, sz, c, ry, rx); };
  a('sph', 0, 1.62, -.2, .78, .82, 1.15, br, -.25); a('sph', 0, 2.05, .25, .62, .72, .7, br); // cuerpo sentado y pecho
  a('sph', 0, 2.55, .42, .6, .56, .62, br); a('sph', 0, 2.42, .74, .32, .28, .36, br2); a('sph', 0, 2.46, .9, .1, .08, .08, 0x2a1d16); // cabeza y hocico
  [-1, 1].forEach(sd => { a('cone', sd * .2, 2.92, .38, .2, .34, .14, br2); a('cyl', sd * .2, 1.6, .58, .16, .9, .16, br); a('sph', sd * .2, 1.18, .66, .2, .12, .26, br2); a('sph', sd * .3, 1.3, -.35, .36, .4, .6, br); });
  a('tor', 0, 1.62, -.85, .36, .36, .36, br2, Math.PI / 2); };
const temple = (st, S, R) => { const TH = T(), s = st.s, X = G.FZ_S2, FX2 = G.FZ_FX2, w = X.W.shibuya;
  // salón de santuario bermellón con techo de cobre verde, entre árboles altos
  const B = FX2.B(); FX2.podium(B, 7.6, 6, .7, { col: 0xb7b0a2, sw: 3 }); FX2.body(B, 6, 4.4, 2, .78, { post: 0xc8202a, wall: 0xf4ede0, bracket: 0x2f8a6a, lattice: 0x6b3a1e, bay: 1.2, open: true });
  FX2.roof(B, 0, .78 + 2 + .1, 0, 8, 6.4, 2.2, { col: 0x4f9a86, lift: .35, ridge: 1, pw: 1.4, shachi: 0 });
  B.add('box', 0, 4.1, 2.5, 1.2, .5, .1, 0x2a2a2e); // tablilla
  const g = new TH.Group(); g.add(B.mesh({ noise: .04 })); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  X.swapTemple(S, g); X.placeTemple(S, w, 34.4, -15.6, -Math.PI / 2, 0);
  // torii grande a la entrada del bosque, linternas de piedra y cuerda sagrada en el árbol grande
  const tor = G.FZ_PARTS && G.FZ_PARTS.torii ? G.FZ_PARTS.torii(1.1, 0xd8301e) : null; if (tor) { tor.position.set(30.8, 0, -8.2); tor.rotation.y = 0; s.add(tor); }
  // Dos piezas separadas para despejar la vista al girar frente al santuario.
  S.sby.faroles = [[29.8, -19.8], [29.8, -11.4]].map(([x, z]) => {
    const farol = FX2.B();
    farol.add('cyl6', x, .2, z, .7, .4, .7, 0x9a958a).add('cyl', x, .9, z, .24, 1.2, .24, 0x9a958a).add('cyl6', x, 1.7, z, .6, .5, .6, 0xffe0a0).add('cone', x, 2.15, z, 1, .45, 1, 0x8c877c);
    const pieza = farol.mesh();
    pieza.castShadow = pieza.receiveShadow = true;
    s.add(pieza);
    return pieza;
  });
  R.add('cyl', 40.6, 2.2, -9.6, 1.5, 4.4, 1.5, 0x5a3d26).add('cyl', 40.6, 2.6, -9.6, 1.6, .25, 1.6, 0xe8dcc0);
  // árboles altos del bosque (cedros, alcanforero y arces) que rodean al templo
  const trees = [[31, -23, 'c'], [35, -23.4, 'k'], [39.6, -22.4, 'c'], [43.4, -19, 'c'], [41.2, -15, 'm'], [44, -11.4, 'c'], [40.6, -9.6, 'k'], [36.4, -8.4, 'm'], [33.6, -8.2, 'k'], [43.4, -23.6, 'm'], [46.4, -16, 'c'], [38, -25.6, 'c']];
  trees.forEach(([x, z, k]) => { const tr = k === 'c' ? X.pine2(sR(1.5, 2)) : k === 'k' ? X.maple(sR(1.4, 1.8), [0x3f8f3a, 0x4fa045, 0x5aae4a, 0x2f7a32]) : X.maple(sR(1.2, 1.5)); tr.position.set(x, 0, z); s.add(tr); }); };
const street = (st, S, R, Gw) => { const TH = T(), s = st.s, X = G.FZ_S2, FX2 = G.FZ_FX2, N = S.nodes, free = (x, z, r = 1.6) => !N.some(n => Math.hypot(n.x - x, n.z - z) < r + 1) && !segNear(N, x, z, r);
  // máquinas expendedoras (frente luminoso) a lo largo de las calles
  const vend = (x, z, ry) => { const c = pick([0xf4f4f2, 0xd8302a, 0x2f6fb0, 0x29a04a]), sx = Math.sin(ry), cz = Math.cos(ry); R.add('box', x, .9, z, .95, 1.8, .7, c, ry); Gw.add('box', x + sx * .36, 1.15, z + cz * .36, .78, .9, .02, 0xeaf6ff, ry);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) R.add('box', x + sx * .37 + Math.cos(ry) * (-.27 + k * .18), .82 + r * .28, z + cz * .37 - Math.sin(ry) * (-.27 + k * .18), .1, .16, .02, pick([0xd8302a, 0xf2c21a, 0x29a04a, 0x2f6fb0, 0xff8fb5, 0xffffff]), ry); R.add('box', x + sx * .37, .45, z + cz * .37, .6, .18, .03, 0x1a1a1a, ry); };
  [[-29.4, -15.8, Math.PI / 2], [-29.4, -14.8, Math.PI / 2], [29.4, 10.4, -Math.PI / 2], [29.4, 11.4, -Math.PI / 2], [15.4, -23.4, Math.PI], [16.4, -23.4, Math.PI], [-6.8, 23.4, 0], [-5.8, 23.4, 0], [7.6, -6.6, Math.PI], [-23.4, 23.4, 0]].forEach(([x, z, ry]) => { if (free(x, z, .6)) vend(x, z, ry); });
  // faroles de calle a lo largo de las avenidas (fuera del paso de los peatones)
  for (let d = 12; d < 44; d += 7) [[AV + .8, -d], [-AV - .8, d], [d, AV + .8], [-d, -AV - .8], [AV + .8, d], [-AV - .8, -d], [d, -AV - .8], [-d, AV + .8]].forEach(([x, z]) => { if (Math.abs(x) > GW / 2 || Math.abs(z) > GD / 2 || !free(x, z, .4) || Math.abs(x - RX) < 3) return;
    const ix = Math.abs(x) < AV + 2 ? -Math.sign(x) : 0, iz = Math.abs(z) < AV + 2 ? -Math.sign(z) : 0; R.add('cyl', x, 2.4, z, .14, 4.8, .14, 0x5a5e64).add('box', x + ix * .5, 4.8, z + iz * .5, ix ? 1 : .12, .1, iz ? 1 : .12, 0x5a5e64); Gw.add('box', x + ix * .9, 4.7, z + iz * .9, .45, .12, .45, 0xfff1c8); });
  // barandales blancos junto a las avenidas (con hueco en los cruces y en las casillas)
  for (let d = XB[1] + 1.5; d < 44; d += 1.6) [[AV + .35, d, 0], [-AV - .35, d, 0], [AV + .35, -d, 0], [-AV - .35, -d, 0], [d, AV + .35, 1], [d, -AV - .35, 1], [-d, AV + .35, 1], [-d, -AV - .35, 1]].forEach(([x, z, r]) => { if (Math.abs(x) > GW / 2 - 1 || Math.abs(z) > GD / 2 - 1 || !free(x, z, .2) || Math.abs(x - RX) < 2.6) return;
    R.add('box', x, .55, z, r ? 1.5 : .06, .06, r ? .06 : 1.5, 0xf4f4f2).add('box', x, .3, z, r ? 1.5 : .06, .06, r ? .06 : 1.5, 0xf4f4f2).add('box', x + (r ? .75 : 0), .3, z + (r ? 0 : .75), .07, .6, .07, 0xe0e0dc); });
  // postes de luz con cables (calles de las afueras), muy de Japón
  const WP = []; [[-30, -26, -30, 30], [30, -26, 30, 30], [-30, -25, 30, -25]].forEach(([x0, z0, x1, z1]) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 9); let prev = null;
    for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), z = lerp(z0, z1, k / n); if (onRoad(x, z, -1) || !free(x, z, .3) || (z0 === -25 && ((x > -21 && x < -1) || x > 4)) || (x0 === 30 && z > -27 && z < -5)) { prev = null; continue; } R.add('cyl', x, 3.3, z, .22, 6.6, .22, 0x9a9590).add('box', x, 6.1, z, 1.4, .1, .1, 0x7a7570).add('cyl', x + .5, 5.6, z, .3, .5, .3, 0x8a8f96);
      if (prev) [-.6, 0, .6].forEach(o => { const sag = 6.05; WP.push(prev[0] + (z0 === z1 ? 0 : o), sag, prev[1] + (z0 === z1 ? o : 0), x + (z0 === z1 ? 0 : o), sag, z + (z0 === z1 ? o : 0)); }); prev = [x, z]; } });
  // cables que cuelgan un poco entre poste y poste (cilindros finitos)
  for (let k = 0; k < WP.length; k += 6) { const a = WP.slice(k, k + 3), b = WP.slice(k + 3, k + 6); let prev = a; for (let j = 1; j <= 4; j++) { const q = j / 4, pt = [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * .45, lerp(a[2], b[2], q)]; R.seg(prev, pt, .025, 0, 0x2a2a2e, 'cyl'); prev = pt; } }
  // árboles de la avenida (zelkova) y de la plaza
  [[-AV - 1.6, -24], [AV + 1.6, -24], [-AV - 1.6, 26], [AV + 1.6, 26], [-13.8, 7.4], [-7.2, 16.6], [-14, 16.4], [24.4, -23.8], [-28.8, 23.8], [28.8, 23.8], [-28.8, -23.6]].forEach(([x, z]) => { if (!free(x, z, .9)) return; const tr = X.maple(sR(1, 1.3), [0x4fa045, 0x5cb04e, 0x3f9a3a, 0x6ab84f]); tr.position.set(x, 0, z); s.add(tr); X.occl(st, S, tr); });
  // plaza del perro fiel: estatua, vagón verde de exhibición, bancas y macetas
  hachiko(R, -9.6, 10.2, .35);
  { const x = -11.2, z = 14.8; R.add('box', x, 1.25, z, 5.2, 2, 2, 0x4f9a46).add('box', x, 1.45, z, 5.22, .62, 2.02, 0x2a3440).add('box', x, .72, z, 5.24, .3, 2.04, 0x2f7a3a).add('box', x, 2.35, z, 5, .25, 1.8, 0x3f8a3a).add('box', x, .12, z, 4, .25, 1.4, 0x3a3a3e); for (let k = 0; k < 4; k++) R.add('box', x - 1.9 + k * 1.25, 1.48, z + 1.02, .9, .5, .02, 0xbfe8ff); }
  [[-13.4, 11], [-7.4, 13.4]].forEach(([x, z]) => R.add('box', x, .42, z, 1.8, .1, .6, 0x8a5e38).add('box', x, .2, z, 1.6, .4, .1, 0x6a6e74));
  [[-14.2, 6.6], [-6.6, 6.6], [-14.2, 17.2]].forEach(([x, z]) => { R.add('cyl', x, .35, z, 1, .7, 1, 0x9a958a); X.bush(R, x, .6, z, .7, 0x3f9a3a, 0xff7aa8); });
  // caseta de policía junto a la plaza y una parada de taxis
  { const x = -21.4, z = 22.8; R.add('box', x, 1.2, z, 2.6, 2.4, 2, 0xe9e2d4); FX2.roof(R, x, 2.4, z, 3.2, 2.6, .5, { col: 0x5a5e64, oni: false }); signSp(4, x, 2.0, z + 1.03, 0, 1.6); Gw.add('sph', x, 2.4, z + 1.06, .3, .3, .1, 0xff3a3a); }
  // arco de neón de la calle de tiendas (sobre el atajo de la esquina sureste)
  { const a = N[N.findIndex(n => Math.hypot(n.x - 22.2, n.z - 11) < .5)], b2 = N[N.findIndex(n => Math.hypot(n.x - 18.6, n.z - 13.8) < .5)]; if (a && b2) { const mx = (a.x + b2.x) / 2, mz = (a.z + b2.z) / 2, ry = Math.atan2(b2.x - a.x, b2.z - a.z), cs = Math.cos(ry), sn = Math.sin(ry);
      [-1, 1].forEach(sd => R.add('cyl', mx + cs * sd * 1.9, 2.2, mz - sn * sd * 1.9, .24, 4.4, .24, 0x2a2a2e)); R.add('box', mx, 4.5, mz, 4.4, .9, .26, 0x2a2a2e, ry); signSp(1, mx + sn * .15, 4.5, mz + cs * .15, ry, 3.6); signSp(1, mx - sn * .15, 4.5, mz - cs * .15, ry + Math.PI, 3.6);
      for (let k = 0; k < 9; k++) Gw.add('sph', mx + cs * (-2 + k * .5), 5.02, mz - sn * (-2 + k * .5), .16, .16, .16, pick([0xff3d6e, 0xffd21a, 0x20c4ff, 0x29d07a])); } }
  // palomas en las plazas
  G.FZ_FX && G.FZ_FX.birds && G.FZ_FX.birds(st, 6, 0, -4, 26, 16, 0x8a8f9a); };
const segNear = (N, x, z, r) => { const X = G.FZ_S2; for (const n of N) for (const bi of n.nx) { const b = N[bi]; if (X.segD(x, z, n.x, n.z, b.x, b.z)[0] < r + .9) return true; } return false; };

// horizonte lejano de Tokio (cajas con ventanas, en las mismas mallas de fachada) y la torre roja a lo lejos
const skyline = (st, S, R) => { SEED = 501; for (let k = 0; k < 70; k++) { const a = sR(-Math.PI * .95, Math.PI * .95) - Math.PI / 2 * 0, r = sR(58, 125), x = Math.cos(a) * r * 1.1, z = -Math.abs(Math.sin(a)) * r * .9 - 12; if (z > -30 && Math.abs(x) < 52) continue;
    const w = sR(6, 14), d = sR(6, 12), h = sR(10, 46) * (r < 80 ? .7 : 1); fbox(pick(['glass', 'office', 'band', 'glass']), x, 0, z, w, h, d, sR(-.3, .3), pick([0xffffff, 0xe8eef6, 0xf2ece2, 0xdfe6ee])); R.add('box', x, h + .1, z, w, .2, d, 0x9a9590); }
  // torre roja y blanca a lo lejos (silueta de torre de comunicaciones, sin nombre)
  const x = -62, z = -118, B = R; for (let k = 0; k < 6; k++) { const y = k * 9, s0 = 9 - k * 1.45, c = k % 2 ? 0xf4f4f2 : 0xe2401f; [-1, 1].forEach(a => [-1, 1].forEach(b => B.seg([x + a * s0, y, z + b * s0], [x + a * (s0 - 1.45), y + 9, z + b * (s0 - 1.45)], .35, .3, c))); B.add('box', x, y + 9, z, (s0 - 1.45) * 2 + .6, .5, (s0 - 1.45) * 2 + .6, c); }
  B.add('cyl', x, 58, z, 1.4, 8, 1.4, 0xe2401f).add('cyl', x, 66, z, .4, 8, .4, 0xf4f4f2); };

// ---------- decoración del tablero ----------
const decor = (st, S, B) => { const TH = T(), s = st.s, X = G.FZ_S2, FX2 = G.FZ_FX2, w = X.W.shibuya; SEED = 777;
  S.sby = {};
  // música del tablero (por ahora el tema alegre del Inicio, en su propio archivo para poder cambiarlo luego)
  if (K.MUS && K.MUS.TR && !K.MUS.TR.shibuya) K.MUS.TR.shibuya = { ls: 0, d: 80.07 };
  const plan = w.foot || buildingPlan(); const { R, Gw } = buildCity(st, S, plan);
  temple(st, S, R); street(st, S, R, Gw); skyline(st, S, R); railway(st, S); traffic(st, S); occlude(st, S.sby.occ);
  // planta de todo lo sólido [x0, x1, z0, z1, alto]: la plataforma de salida no se pone encima (Mario 2026-12-19: «metidos dentro de un edificio»)
  // y el dragón Hakuryū los rodea o vuela por encima en vez de atravesarlos
  S.sby.solid = plan.map(B => { const hw = B.r || B.w / 2, hd = B.r || B.d / 2; return [B.x - hw, B.x + hw, B.z - hd, B.z + hd, B.h || 5]; })
    .concat([[30.6, 38.2, -19.8, -11.4, 6.2], [29.6, 32, -8.8, -7.6, 4.2], [RX - 2.4, RX + 2.4, -24.5, 60, RY + 1]]);
  facadeMeshes(s); s.add(R.mesh({ noise: .035 })); if (Gw.n) s.add(Gw.mesh({ mat: new TH.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), cast: false })); signMesh(s);
  // pantallas animadas
  const qg = (plan.find(p => p.kind === 'qfront') || {}).grp; const sc = S.sby.screen; if (sc) { sc.parent = qg; if (S.sby.screen2) S.sby.screen2.parent = qg; } if (sc) S.sby.catM = screenMesh(st, sc, (g, W, H, t) => drawCat(g, W, H, t), 512, 360, 15);
  const s2 = S.sby.screen2; if (s2) screenMesh(st, s2, (g, W, H, t) => drawAds(g, W, H, t, 1), 320, 176, 10);
  const pb = plan.find(p => p.scr); if (pb) { const [x, y, z, w2, h2] = pb.scr; screenMesh(st, { x, y, z, w: w2, h: h2, parent: pb.grp }, (g, W, H, t) => drawAds(g, W, H, t, 0), 384, 256, 10); }
  // edificios altos cerca del camino se esconden si tapan la cámara
  // (las fachadas están juntas, así que se usan cajas invisibles de prueba que apagan la torre de la pantalla solo si estorba)
  // cascabel suave cuando cambia a verde para peatones (como el sonido de los semáforos de Japón)
  S.sby.chime = () => { const A = G._fzA && G._fzA(); if (!A || !A.sfx || G.FZ_CURM) return; try { A.sfx.step && A.sfx.step(); } catch (e) { } };
  // nubecitas de vapor de las alcantarillas y las tiendas de ramen
  G.FZ_FX && G.FZ_FX.mist && [[10.4, 12.4], [-21, 24.6]].forEach(([x, z]) => { try { G.FZ_FX.mist(st, x, .4, z, 1); } catch (e) { } }); };

// =====================================================================
// CASILLAS ⭐: la multitud del Scramble, el ovillo del gatito y el tren al templo
// =====================================================================
const yarn = () => { const TH = T(), t = canvasTex(256, 128, (g) => { g.fillStyle = '#ff8fb5'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#e0587f'; g.lineWidth = 6; for (let k = 0; k < 18; k++) { g.beginPath(); g.moveTo(0, k * 9); g.bezierCurveTo(80, k * 9 - 20, 170, k * 9 + 26, 256, k * 9); g.stroke(); } });
  const m = new TH.Mesh(new TH.SphereGeometry(.55, 18, 14), new TH.MeshStandardMaterial({ map: t, roughness: .9 })); m.castShadow = true; return m; };
// Las seis fichas se desprenden del ovillo y se abren en abanico sobre la casilla.
const pawTrail = st => {
  const TH = T(), map = canvasTex(128, 128, g => {
    const disk = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const glow = g.createRadialGradient(64, 64, 40, 64, 64, 64);
    glow.addColorStop(0, '#ffb433'); glow.addColorStop(1, '#ff9c2200');
    disk(64, 64, 64, glow); disk(64, 67, 45, '#cc4937'); disk(64, 62, 45, '#fffada');
    const gold = g.createLinearGradient(40, 25, 86, 100);
    gold.addColorStop(0, '#fff79f'); gold.addColorStop(.6, '#ffbb20'); gold.addColorStop(1, '#ff9233');
    disk(64, 62, 39, gold);
    for (const [x, y, r] of [[44, 55, 7], [57, 43, 7], [73, 43, 7], [85, 55, 7], [64, 68, 12], [55, 75, 10], [73, 75, 10]]) disk(x, y, r, '#aa3652');
  });
  const mat = new TH.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  const coins = Array.from({ length: 6 }, (_, i) => {
    const sprite = new TH.Sprite(mat); sprite.visible = false; st.s.add(sprite);
    const angle = (i / 5 - .5) * 2.5;
    return { sprite, dx: Math.sin(angle) * 2.6, dy: 1.1 + Math.cos(angle) * 2.6 };
  });
  return {
    show(arc, b, k, collect) {
      const u = clamp((k - .68) / .32, 0, 1), fan = u * u * (3 - 2 * u);
      const radius = 1 - collect ** 3;
      mat.opacity = clamp(radius * 2, 0, 1);
      coins.forEach(({ sprite, dx, dy }, i) => {
        const q = k - (i + 1) * .065;
        sprite.visible = q > 0; if (!sprite.visible) return;
        const pos = sprite.position;
        arc(pos, q);
        pos.set(lerp(pos.x, b.x + dx * radius, fan), lerp(pos.y, b.y + dy * radius + .5, fan), lerp(pos.z, b.z, fan));
        sprite.scale.setScalar(Math.min(1, q * 18) * (.84 + fan * .48) * radius);
      });
    },
    free() { coins.forEach(({ sprite }) => st.s.remove(sprite)); map.dispose(); mat.dispose(); }
  };
};
// El sorteo escoge un sentido real del grafo y lo muestra antes de
// comprometer el paso. No sustituir una compra o una bifurcación de pago.
const activo = S => !S.st.dead && (!G._fz || G._fz()===S);
const tranquilo = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
function calles(S,i,largo) {
  const origen=S.pl[i].pos, opciones=[];
  const libre=k=>S.nodes[k] && !enRojo(S,k) && !S.nodes[k].cost && !S.nodes[k].tide && !S.marks?.[k] &&
    !['shrine','mec','fox','senbei','rev','red','flip','shop'].includes(S.nodes[k].k);
  const sale=k=>(S.rev?S.prv[k]:S.nodes[k].nx).filter(libre);
  for(const primer of sale(origen)){
    const via=[primer];
    while(via.length<largo){
      const at=via[via.length-1], nx=sale(at);
      if(nx.length!==1 || via.includes(nx[0]) || nx[0]===origen)break;
      via.push(nx[0]);
    }
    const a=S.nodes[origen], b=S.nodes[primer];
    const rumbo=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?(b.x>a.x?'Este':'Oeste'):(b.z>a.z?'Sur':'Norte');
    opciones.push({via,rumbo});
  }
  return opciones;
}
const cruceActivo = () => window.localStorage?.kFzCruce!=='0';
async function corriente(i,A,estrella=false){
  const S=A.S, p=S.pl[i], st=S.st, SB=S.sby;
  if(!SB || !activo(S) || !estrella && (!S.nodes[p.pos].hub || !cruceActivo()))return false;
  const lista=calles(S,i,estrella?3:2);
  if(!lista.length)return false;
  // El sorteo sobrevive a cerrar la app y volver al comienzo del turno.
  const m=S.mec || (S.mec={});
  if(m.semaforo==null)m.semaforo=(m.rito?.semilla ?? S.seed ?? 0)*1289;
  const n=(m.semaforo*1664525+1013904223)>>>0;
  const plan=lista[Math.floor(n/4294967296*lista.length)];
  const pasos=plan.via.length, texto=pasos===1?'1 paso':pasos+' pasos';
  const calma=tranquilo() || !cruceActivo();
  let seguir=true;
  const x=S.nodes[plan.via[0]], a=S.nodes[p.pos], dx=x.x-a.x, dz=x.z-a.z, largo=Math.hypot(dx,dz)||1;
  const cartel=document.createElement('div');
  cartel.className='sby-senal';
  cartel.setAttribute('role','status');
  cartel.innerHTML='<span><i></i><i></i><i></i></span><div><small>SHIBUYA · PASO LIBRE</small><b>'+plan.rumbo+' · '+texto+'</b></div>';
  m.semaforo=n;
  SB.force?.('walk');
  if(!calma){
    const punto=p.obj.position.clone().lerp(S.pts[plan.via[0]],.25);
    st.look(punto,st.portrait?7:8,7.5,0,true);
    SB.ola={o:p.obj,ux:dx/largo,uz:dz/largo,k:0};
  }
  try{
    if(!activo(S))return true;
    if(SB.ola)await st.tween(510,t=>{if(SB.ola)SB.ola.k=t});
    if(!activo(S))return true;
    if(A.human(i)) {
      const detalle=lista.length>1?'La gente eligió una salida al azar.':S.nodes[p.pos].hub?'Solo la vía verde está abierta.':'La gente te abre paso.';
      const decision=await A.ask('<div class="sby-via">渋谷 · SHIBUYA</div><h3>¡Semáforo verde!</h3><p>'+detalle+'<br><b>'+plan.rumbo+' · '+texto+' sin pagar</b></p><p>Solo avanzas. La casilla de llegada no se activa.</p>',
        ['Quedarme aquí','Ir con la gente'],[],'sby-pregunta');
      seguir=decision===1;
    }
    if(!activo(S) || !seguir)return true;
    SB.force?.('walk');
    document.getElementById('fzov')?.appendChild(cartel);
    G.FZ_MECA?.util?.bell?.(830,0,.31,.03);
    await A.sleep(A.human(i)?340:810);
    if(!activo(S))return true;
    const contador=A.stepBadge?.(i,pasos);
    S._w0=1; S._wPrev=null;
    try{
      for(const [j,k] of plan.via.entries()){
        if(!activo(S))break;
        const fin=j===pasos-1;
        contador?.userData.point?.(p.pos,k);
        S._wNx=fin?null:plan.via[j+1];
        p.hist.push(p.pos);p.pos=k;p.sx.steps++;
        await A.hopTo(i,k,fin,null,contador);
        if(!activo(S))break;
        A.stepFx?.(i,k,j,fin);
        if(!fin)contador?.userData.set?.(pasos-j-1);
      }
      if(activo(S)){A.placeAll();A.focus(i);A.hud();}
    }finally{
      contador?.userData.off?.();
      S._wNx=null; S._wPrev=null;
    }
    return true;
  }finally{
    cartel.remove();
    if(SB.ola && activo(S))await st.tween(400,k=>{if(SB.ola)SB.ola.k=1-k});
    SB.ola=null;
    if(activo(S))A.focus(i);
  }
}

// Un pequeño diorama lateral. Se cambia la posición del tablero solo
// detrás del vagón, con un corte por las puertas de la estación.
async function expreso(i,A,destino){
  const S=A.S,p=S.pl[i],st=S.st;
  if(!activo(S) || !S.nodes[destino])return;
  const ov=document.getElementById('fzov');
  const entrar=()=>{
    p.pos=destino;p.out=0;p.hist=[];
    A.placeAll();A.focus(i);A.hud();
  };
  if(!ov || tranquilo() || !cruceActivo()){
    await A.banner('<b>Expreso de Shibuya</b><small>Próxima parada · A dos pasos del templo</small>',1100,'gold nb');
    if(activo(S))entrar();
    return;
  }
  const foto=p.c?.pj ? G.FZK?.pjCut(p.c.pj) : G._fzImg?.(p.c);
  const hoja=document.createElement('div');
  hoja.className='sby-expreso';
  hoja.setAttribute('role','status');
  hoja.innerHTML='<div class="sby-ciudad"></div><div class="sby-vias"></div><div class="sby-tren"><div class="sby-puerta"></div><div class="sby-ventana"></div><div class="sby-puerta"></div></div>'+
    '<div class="sby-estacion"><em>渋</em><div><small>渋谷 · SHIBUYA</small><strong>Expreso al templo</strong><div class="sby-linea"><i></i></div></div></div>';
  const vent=hoja.querySelector('.sby-ventana');
  if(foto){
    const img=document.createElement('img');img.alt='';img.src=foto;
    img.onerror=()=>img.remove();vent.appendChild(img);
  }
  const ciudad=hoja.firstChild;
  for(let j=0;j<24;j++){
    const casa=document.createElement('i');
    casa.style.height=(18+((j*j*7+21*j+37)%66))+'%';
    ciudad.appendChild(casa);
  }
  const vagon=hoja.querySelector('.sby-tren'), cartel=hoja.querySelector('strong');
  const marca=hoja.querySelector('.sby-linea i');
  const bell=G.FZ_MECA?.util?.bell;
  let cambio=false;
  ov.appendChild(hoja);
  try{
    bell?.(659,0,.36,.04); bell?.(988,.14,.44,.037);
    await st.tween(2630,(_,k)=>{
      if(!activo(S))return;
      const subir=ease(clamp(k/.2,0,1)), bajar=ease(clamp((k-.79)/.21,0,1));
      const ruta=ease(clamp((k-.16)/.57,0,1));
      hoja.style.opacity=String(clamp(Math.min(k,1-k)/.105,0,1));
      vagon.style.transform='translate3d('+((subir-1+bajar)*110)+'vw,'+(-Math.cos(k*72)*1.8*Math.sin(k*Math.PI))+'px,0)';
      ciudad.style.transform='translate3d('+(-50*ruta)+'%,0,0)';
      marca.style.transform='scaleX('+ruta+')';
      if(!cambio && k>=.48){
        cambio=true;entrar();
        cartel.textContent='A dos pasos del templo';
        bell?.(1108,.24,.49,.036);
      }
    },v=>v);
    if(activo(S) && !cambio)entrar();
  }finally{hoja.remove();}
  if(activo(S)){A.act(p.obj,'cheer',1.2);A.sfx.land?.();}
}
G.FZ_CRUCE={corriente,calles};


const event = async (i, A, n) => { const S = A.S, p = S.pl[i], st = S.st, SB = S.sby || {}, TH = T(), X = G.FZ_S2;
  if (n.ev === 'gatito') { // el gatito de la pantalla lanza su ovillo fuera de la pantalla; al caer suelta fichas
    await A.banner('<b>¡El gatito de la pantalla gigante juega contigo!</b><small>Golpea su ovillo… ¡y sale volando de la pantalla hacia ti con 6 fichas!</small>', 2100, 'gold');
    const sc = SB.screen;
    if (sc) {
      CAT.mode = 'throw'; CAT.launch = 0;
      st.look(new TH.Vector3((sc.x + p.obj.position.x) / 2, 3, (sc.z + p.obj.position.z) / 2), 16, 9);
      await st.tween(900, k => { CAT.launch = k; });
      // El último centro del dibujo (65 %, 43 %) pasa al plano de la fachada.
      CAT.mode = 'air';
      const y = yarn(), a = new TH.Vector3(sc.x + sc.w * .15, sc.y + sc.h * .07, sc.z + .1), b = p.obj.position.clone().setY(.55);
      const arc = (pos, k) => {
        pos.lerpVectors(a, b, k);
        const wave = Math.sin(Math.PI * k);
        pos.x += wave * 2.8; pos.y += wave * 3.1;
      };
      y.position.copy(a); st.s.add(y);
      const trail = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? null : pawTrail(st);
      try {
        await st.tween(1300, k => {
          arc(y.position, k); y.rotation.x = k * 12; y.scale.setScalar(lerp(sc.h * 8.4 / 80 / .55, 1.2, k));
          trail?.show(arc, b, k, 0);
        });
        for (let j = 0; j < 2; j++) await st.tween(260, k => {
          y.position.y = .55 + Math.sin(k * Math.PI) * (.9 - j * .5);
          trail?.show(arc, b, 1, (j + k) / 2);
        });
        st.burst(y.position.clone().setY(1), ['#ff8fb5', '#ffd21a', '#fff'], 34, { spd: 4 });
      } finally {
        CAT.mode = 'play'; trail?.free(); st.s.remove(y); y.geometry.dispose(); y.material.map.dispose(); y.material.dispose();
      }
    }
    A.act(p.obj, 'cheer', 1.4); A.addF(i, 6); A.hud(); return; }
  if (n.ev === 'tren') {
    const w=X.W.shibuya;
    await expreso(i,A,G.FZ_TK.antesDelTemplo(S,i,w.trainTo,2));
  } else await corriente(i,A,true);
  if(activo(S)){A.addF(i,2);A.hud();}
};

// registrar el tablero (después de fiesta-scene2.js, que comparte sus piezas en G.FZ_S2)
const reg = () => { const X = G.FZ_S2; if (!X) return false; X.PATHS.shibuya = { step: .5, piece: pathPiece, stair: 0x9a9690, stairTop: 0xc9c6bf }; const bi = G.FZ_BOARDS.indexOf(BOARD); G.FZ_LAYOUT[bi] = layout;
  G.FZ_SCENE = G.FZ_SCENE || {}; G.FZ_SCENE.shibuya = { ground, decor, event, leaves: [0x6ab84f, 0xffb7d0, 0x5cb04e, 0xffffff] };
  return true; };
if (!reg()) document.addEventListener('DOMContentLoaded', reg);
G._fzSby = () => ({ CAT, drawCat, drawAds });
})();
