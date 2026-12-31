// Kotodama: daruma 3D detallado y reutilizable (pedido de Mario, 2026-12-17: «un modelo 3D del daruma bien logrado, perfecto»).
// G.FZ_DARUMA3D({ col, s, eyes, kanji, back, lite })   lite: de adorno (menos polígonos, ojos fijos compartidos) → Group de altura ≈ 2.1·s con:
//  · cuerpo redondo de huevo con base plana, laca brillante (clearcoat) y dorado metálico,
//  · cara blanca con borde dorado, cejas de grulla, bigote y barba de tortuga, nariz y boca,
//  · kanji dorado en la panza (福) y 開運 atrás, nubes doradas en los lados,
//  · ojos como piezas aparte: userData.eye[0] (izquierda de quien mira) y eye[1] (derecha de quien mira = ojo izquierdo del daruma, el primero que se pinta);
//    eye[k].paint(tinta 320 px con el ojo de radio 128 | null, lleno) pinta el ojo; userData.eyeScreen(k, cam, w, h) dice dónde cae en pantalla.
//  eyes: 0 = los dos en blanco (para pintar), 1 = el primero pintado, 2 = los dos pintados.
// userData.face: punto (local) entre los ojos; userData.eyeAt(k) da la posición local del centro de cada ojo.
(function () {
const G = K.games = K.games || {};
const T = () => window.THREE;
const TW = 2048, TH2 = 1024, U0 = TW / 4; // en SphereGeometry el frente (+z) cae en u = 0.25
const EYE_U = 112, EYE_V = 392, EYE_R = 66, EYE_SX = 1.16; // EYE_SX: la textura se encoge a lo ancho en la esfera; así los ojos quedan redondos // ojos en px de la textura (equirectangular: 5.69 px por grado)
// deforma la esfera unitaria: huevo, panza ancha, base plana
const FA = 45 * Math.PI / 180, FE = 33 * Math.PI / 180, FY = Math.asin(Math.cos(405 / 1024 * Math.PI));
const shape = (v) => { { const a = Math.atan2(v.x, v.z), e = Math.asin(Math.max(-1, Math.min(1, v.y))) - FY, d = Math.sqrt((a / FA) ** 2 + (e / FE) ** 2), t = Math.max(0, Math.min(1, (1.06 - d) / .14)); v.multiplyScalar(1 - .045 * t * t * (3 - 2 * t)); } // la cara va un poco hundida, con su orilla
  let { x, y, z } = v; const top = Math.max(0, y); x *= 1 - .07 * top * top; z *= 1 - .07 * top * top; y *= y > 0 ? 1.06 : .97; if (y < -.8) y = -.8 + (y + .8) * .25; z *= 1.02; v.set(x, y, z); return v; };
const deform = (geo, r) => { const p = geo.attributes.position, v = new (T().Vector3)(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).divideScalar(r); shape(v).multiplyScalar(r); p.setXYZ(k, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
const dir = (u, v) => { const phi = u / TW * Math.PI * 2, th = v / TH2 * Math.PI; return new (T().Vector3)(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)); };

// ---- texturas (se hacen una vez por color) ----
const brushLine = (g, pts, w0, w1) => { // trazo de pincel que se adelgaza
  for (let k = 1; k < pts.length; k++) { const t = k / (pts.length - 1); g.lineWidth = w0 + (w1 - w0) * t; g.beginPath(); g.moveTo(...pts[k - 1]); g.lineTo(...pts[k]); g.stroke(); } };
const bez = (a, b, c, d, n = 24) => { const o = []; for (let k = 0; k <= n; k++) { const t = k / n, m = 1 - t; o.push([m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]); } return o; };
const swirl = (g, cx, cy, r, turns = 1.6, s = 1) => { g.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 60, a = t * turns * Math.PI * 2 * s, rr = r * (1 - t * .85); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * .8; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
const goldParts = (g, gold, opt) => { // todo lo dorado (se dibuja también en la máscara de metal)
  g.strokeStyle = gold; g.fillStyle = gold; g.lineCap = 'round'; g.lineJoin = 'round';
  // borde dorado de la cara
  g.lineWidth = 14; g.beginPath(); g.ellipse(U0, 405, 262, 196, 0, 0, 7); g.stroke();
  // nubes y remolinos a los lados (la «barba» decorativa del daruma)
  g.lineWidth = 9; for (const s of [-1, 1]) { for (const [dx, dy, r] of [[330, 330, 60], [395, 470, 70], [330, 610, 58], [440, 640, 46], [470, 330, 44]]) swirl(g, U0 + s * dx, dy, r, 1.5, s);
    for (let k = 0; k < 4; k++) brushLine(g, bez([U0 + s * 270, 520 + k * 40], [U0 + s * 330, 560 + k * 40], [U0 + s * 380, 520 + k * 40], [U0 + s * 450, 560 + k * 40]), 8, 3); }
  // kanji de la panza y de la espalda
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 220px "Hiragino Mincho ProN","Yu Mincho",serif`; g.fillText(opt.kanji || '福', U0, 720);
  g.font = `900 150px "Hiragino Mincho ProN","Yu Mincho",serif`; const bk = opt.back || '開運'; [...bk].forEach((ch, k) => g.fillText(ch, U0 * 3, 400 + k * 170));
  // franja dorada abajo
  g.lineWidth = 10; g.beginPath(); g.moveTo(0, 880); g.lineTo(TW, 880); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 905); g.lineTo(TW, 905); g.stroke(); };
const texCache = {};
// px: los de adorno se ven pequeños y pueden ser ocho colores a la vez; a media
// medida se pintan y suben a la gráfica con la cuarta parte de la memoria.
const textures = (col, kanji, back, px = 1) => { const key = col + kanji + back + px; if (texCache[key]) return texCache[key]; const TH = T();
  const cv = document.createElement('canvas'); cv.width = TW * px; cv.height = TH2 * px; const g = cv.getContext('2d'); g.scale(px, px); const c = '#' + col.toString(16).padStart(6, '0');
  // laca: degradado vertical (más oscuro arriba y abajo) + vetas suaves
  const gr = g.createLinearGradient(0, 0, 0, TH2); gr.addColorStop(0, shade(c, -.25)); gr.addColorStop(.35, c); gr.addColorStop(.75, c); gr.addColorStop(1, shade(c, -.35)); g.fillStyle = gr; g.fillRect(0, 0, TW, TH2);
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; g.fillRect(Math.random() * TW, Math.random() * TH2, 3, 3); }
  // cara blanca
  g.fillStyle = '#fbf4e6'; g.beginPath(); g.ellipse(U0, 405, 255, 190, 0, 0, 7); g.fill(); const fs = g.createRadialGradient(U0, 380, 60, U0, 405, 260); fs.addColorStop(0, '#fff0'); fs.addColorStop(1, '#e9d6b833'); g.fillStyle = fs; g.fill();
  g.fillStyle = '#f2c4b4aa'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(U0 + s * 150, 470, 46, 26, 0, 0, 7); g.fill(); } // chapitas
  // cuencas de los ojos (los ojos van encima como pieza aparte)
  g.fillStyle = '#ffffff'; g.strokeStyle = '#5a4a3a'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(U0 + s * EYE_U, EYE_V, (EYE_R + 4) * EYE_SX, EYE_R + 4, 0, 0, 7); g.fill(); g.stroke(); }
  // cejas de grulla (alas que suben hacia afuera)
  g.strokeStyle = '#151515'; g.lineCap = 'round'; for (const s of [-1, 1]) { brushLine(g, bez([U0 + s * 40, 318], [U0 + s * 90, 270], [U0 + s * 160, 250], [U0 + s * 235, 228]), 26, 6); brushLine(g, bez([U0 + s * 120, 300], [U0 + s * 160, 285], [U0 + s * 200, 278], [U0 + s * 230, 262]), 10, 3); }
  // nariz, bigote de tortuga (rizos) y boca
  brushLine(g, bez([U0 - 18, 440], [U0 - 4, 470], [U0 + 18, 470], [U0 + 20, 448]), 9, 5);
  for (const s of [-1, 1]) { brushLine(g, bez([U0 + s * 8, 490], [U0 + s * 70, 470], [U0 + s * 140, 500], [U0 + s * 170, 545]), 18, 6); g.lineWidth = 6; swirl(g, U0 + s * 182, 548, 18, 1.2, s); }
  g.fillStyle = '#9c1b12'; g.beginPath(); g.ellipse(U0, 528, 26, 10, 0, 0, Math.PI); g.fill();
  // barba: rayitas en las mejillas (caparazón de tortuga)
  g.strokeStyle = '#2a2a2a'; for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const y = 360 + k * 28; brushLine(g, [[U0 + s * (210 + (k % 2) * 6), y], [U0 + s * 238, y + 14]], 6, 2); }
  const lum = (((col >> 16) & 255) * .3 + ((col >> 8) & 255) * .59 + (col & 255) * .11) / 255, gold = lum > .55 ? '#a8681a' : '#e7bd45'; goldParts(g, gold, { kanji, back });
  g.save(); g.globalCompositeOperation = 'source-atop'; const sh = g.createLinearGradient(0, 600, 0, 900); sh.addColorStop(0, '#fff0'); sh.addColorStop(1, '#0002'); g.restore();
  const mcv = document.createElement('canvas'); mcv.width = TW / 2 * px; mcv.height = TH2 / 2 * px; const mg = mcv.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, mcv.width, mcv.height); mg.scale(.5 * px, .5 * px); goldParts(mg, '#fff', { kanji, back });
  const map = new TH.CanvasTexture(cv), metal = new TH.CanvasTexture(mcv); map.colorSpace = 'srgb'; map.anisotropy = 8;
  return texCache[key] = { map, metal }; };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// ojo: casquete esférico sobre la cara, un poco más grande que el ojo (lo que se sale del círculo se ve como tinta sobre la cara).
// Su canvas de 320 px tiene el ojo de radio 128 en el centro, igual que la tinta del minijuego: paint(tinta) la pone tal cual.
const INK = 320, IR = 128, PK = INK / 2 / IR; // la pieza cubre 1.25 radios
const eyeGeo = {}, eyeShared = {};
const eyePatch = (R, side, lite) => { const TH = T(), u = U0 + side * EYE_U, d = EYE_R * EYE_SX * PK / TW * Math.PI * 2, dv = EYE_R * PK / TH2 * Math.PI;
  const phi = u / TW * Math.PI * 2, th = EYE_V / TH2 * Math.PI, N = 32; let geo = eyeGeo[side]; if (!geo) { geo = eyeGeo[side] = deform(new TH.SphereGeometry(R * 1.004, N, N, phi - d, d * 2, th - dv, dv * 2), R * 1.004);
  const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) { const a = k % (N + 1), b = Math.floor(k / (N + 1)); uv.setXY(k, a / N, 1 - b / N); } } // x de la textura = derecha de quien mira, y = abajo
  const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = INK; const tex = new TH.CanvasTexture(cv); tex.colorSpace = 'srgb'; tex.anisotropy = 4; return { g: cv.getContext('2d'), tex }; };
  let { g, tex } = lite ? (eyeShared.x || (eyeShared.x = mk())) : mk();
  const mat = new TH.MeshStandardMaterial({ map: tex, transparent: true, roughness: .3, envMap: envTex(), envMapIntensity: .35, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new TH.Mesh(geo, mat); m.renderOrder = 2; const C0 = INK / 2;
  m.paint = (ink, full) => { g.clearRect(0, 0, INK, INK); g.fillStyle = '#fffdf8'; g.beginPath(); g.arc(C0, C0, IR, 0, 7); g.fill();
    const sg = g.createRadialGradient(C0 - 30, C0 - 40, 10, C0, C0, IR); sg.addColorStop(0, '#fff0'); sg.addColorStop(1, '#d9cbb522'); g.fillStyle = sg; g.fill();
    if (full) { g.fillStyle = '#0d0d0d'; g.beginPath(); g.arc(C0, C0, IR * .78, 0, 7); g.fill(); }
    if (ink) { g.globalAlpha = .96; g.drawImage(ink, 0, 0, INK, INK); g.globalAlpha = 1; }
    { g.save(); g.globalCompositeOperation = 'destination-in'; const fg = g.createRadialGradient(C0, C0, C0 * .86, C0, C0, C0); fg.addColorStop(0, '#000'); fg.addColorStop(1, '#0000'); g.fillStyle = fg; g.fillRect(0, 0, INK, INK); g.restore(); } // la tinta que se sale se desvanece en la orilla de la pieza
    g.strokeStyle = '#4a3a2c'; g.lineWidth = 4; g.beginPath(); g.arc(C0, C0, IR, 0, 7); g.stroke(); tex.needsUpdate = true; };
  if (lite) { // los darumas de adorno comparten dos texturas (en blanco / pintado)
    const k = lite === 2 ? 'f' : 'b'; if (!eyeShared[k]) { eyeShared[k] = mk(); g = eyeShared[k].g; tex = eyeShared[k].tex; m.paint(null, lite === 2); } mat.map = eyeShared[k].tex; m.paint = () => { }; }
  else m.paint(null);
  // puntos (locales de la pieza) del centro, la orilla derecha y la de abajo del ojo: para saber dónde cae en pantalla
  const P = (uu, vv) => shape(dir(uu, vv)).multiplyScalar(R * 1.004); m.userData.pts = [P(u, EYE_V), P(u + EYE_R * EYE_SX, EYE_V), P(u, EYE_V + EYE_R)]; m.userData.dir = dir(u, EYE_V); return m; };
G.FZ_DARUMA3D_INK = { size: INK, r: IR };

// reflejo de estudio suave (para que la laca y el dorado brillen sin un HDR)
let ENV = null; const envTex = () => { if (ENV) return ENV; const TH = T(), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.45, '#f4e2c4'); gr.addColorStop(.55, '#c9a983'); gr.addColorStop(1, '#7a5f42'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ffffff'; for (const [x, w] of [[80, 70], [300, 110]]) g.fillRect(x, 30, w, 60); // dos «ventanas» de luz
  ENV = new TH.CanvasTexture(c); ENV.mapping = TH.EquirectangularReflectionMapping || 303; ENV.colorSpace = 'srgb'; return ENV; };
const geoCache = {}, matCache = {};
G.FZ_DARUMA3D = (o = {}) => { const TH = T(), s = o.s || 1, R = 1, col = o.col == null ? 0xc8161d : o.col, g = new TH.Group(), inner = new TH.Group(); g.add(inner); inner.scale.setScalar(s);
  const geo = o.lite ? (geoCache.l || (geoCache.l = deform(new TH.SphereGeometry(R, 56, 36), R))) : (geoCache.b || (geoCache.b = deform(new TH.SphereGeometry(R, 128, 80), R))); const px = o.lite && s <= .6 ? .5 : 1, { map, metal } = textures(col, o.kanji || '福', o.back || '開運', px);
  const bm = () => new TH.MeshStandardMaterial({ map, metalnessMap: metal, metalness: 1, roughness: .2, envMap: envTex(), envMapIntensity: 1 }), mk = col + (o.kanji || '') + (o.back || '') + px;
  const body = new TH.Mesh(geo, o.lite ? (matCache[mk] || (matCache[mk] = bm())) : bm()); // los de adorno comparten material
  body.position.y = .84; body.castShadow = true; body.receiveShadow = !o.lite; inner.add(body);
  // los ojos
  const n = o.eyes || 0, eye = [-1, 1].map((sd) => { const e = eyePatch(R, sd, o.lite ? ((sd > 0 ? n >= 1 : n >= 2) ? 2 : 1) : 0); e.position.copy(body.position); inner.add(e); return e; });
  if (n >= 1) eye[1].paint(null, true); if (n >= 2) eye[0].paint(null, true); // primero se pinta el ojo izquierdo del daruma (derecho de quien mira)
  // sombra de contacto suave
  const sh = new TH.Mesh(new TH.CircleGeometry(.85, 32), new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .005; inner.add(sh);
  // eyeScreen(k, cam, w, h): centro y radios (x, y) del ojo k en píxeles de una vista de w×h
  g.userData.eyeScreen = (k, cam, w, h) => { g.updateMatrixWorld(true); const q = eye[k].userData.pts.map(p => { const v = eye[k].localToWorld(p.clone()).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; });
    return { x: q[0][0], y: q[0][1], rx: Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), ry: Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]), ax: [(q[1][0] - q[0][0]), (q[1][1] - q[0][1])], ay: [(q[2][0] - q[0][0]), (q[2][1] - q[0][1])] }; };
  g.userData.eye = eye; g.userData.body = body; g.userData.eyeAt = (k) => eye[k].userData.pts[0].clone().add(eye[k].position).multiplyScalar(s); // local (con escala)
  g.userData.face = shape(dir(U0, EYE_V)).multiplyScalar(R).add(new TH.Vector3(0, body.position.y, 0)).multiplyScalar(s); g.userData.h = 1.86 * s;
  return g; };
// ojos: radio aproximado (para encuadres) en unidades del daruma de s = 1
G.FZ_DARUMA3D.EYE_R = EYE_R / TW * Math.PI * 2;
})();
