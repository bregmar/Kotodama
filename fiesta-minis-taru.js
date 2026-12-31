// Kotodama: «Salta los Barriles» rehecho (pedido de Mario, 2026-12-17). Reemplaza a MINI.taru de fiesta-minis7.js.
// Ruedan barriles de sake de templo (komodaru / kazaridaru: envoltura de paja, etiqueta pintada y cuerdas) por la ladera
// de terrazas de piedra. Vista de lado: cada quien mira hacia los barriles que vienen. En empate, cuenta alcanzar el punto más alto justo sobre el centro. Si uno te pega, tropiezas un
// momento y sigues jugando. Punto por barril saltado (+2 si es perfecto). Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2;
const JFONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP","Source Han Serif",serif';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, srgb = true) => { const t = new (T().CanvasTexture)(c); if (srgb) t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// ---------- une geometrías (una sola llamada de dibujo) ----------
const merge = (list) => { const TH = T(); let P = [], N = [], U = [], I = [], off = 0;
  list.forEach(([g0, m]) => { const g = g0.index ? g0 : g0; const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; const v = new TH.Vector3();
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, k).transformDirection(m); N.push(v.x, v.y, v.z); U.push(u ? u.getX(k) : 0, u ? u.getY(k) : 0); }
    if (g.index) for (let k = 0; k < g.index.count; k++) I.push(g.index.getX(k) + off); else for (let k = 0; k < p.count; k++) I.push(k + off); off += p.count; g.dispose && g.dispose(); });
  const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); out.setIndex(I); return out; };
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new (T().Object3D)(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); return o.matrix; };

// ---------- texturas del barril de sake ----------
const LABELS = [
  { k: '言霊', s: '清酒', c: '#c8231c', bg: '#1f3f7a', pat: 'wave' },
  { k: '福寿', s: '特撰', c: '#1f3f7a', bg: '#c8231c', pat: 'sun' },
  { k: '祝', s: '奉納', c: '#b8860b', bg: '#7a1d2c', pat: 'crane' },
  { k: '大吉', s: '純米', c: '#2f6b3a', bg: '#d9a520', pat: 'wave' },
  { k: '鶴亀', s: '吟醸', c: '#7a1d2c', bg: '#2b6f8a', pat: 'sun' },
  { k: '宝船', s: '清酒', c: '#c8231c', bg: '#203a2a', pat: 'crane' }];
// paja tejida (komo): tallos verticales + hilos horizontales; palette = colores o grises (para relieve)
const straw = (g, x0, y0, w, h, pal, n = 2400) => { g.fillStyle = pal[0]; g.fillRect(x0, y0, w, h);
  for (let k = 0; k < n; k++) { g.strokeStyle = pal[1 + (k % (pal.length - 1))]; g.lineWidth = rnd(1, 2.6); const x = x0 + Math.random() * w, y = y0 + Math.random() * h, l = rnd(20, 90); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y + l); g.stroke(); }
  g.globalAlpha = .55; g.strokeStyle = pal[pal.length - 1]; for (let y = y0 + 6; y < y0 + h; y += 21) { g.lineWidth = 2.2; g.beginPath(); for (let x = x0; x <= x0 + w; x += 8) g.lineTo(x, y + Math.sin(x * .3) * 1.2); g.stroke(); } g.globalAlpha = 1; };
// cuerda torcida pintada de (x1,y1) a (x2,y2)
const rope = (g, x1, y1, x2, y2, wd, dark, light) => { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1); g.save(); g.translate(x1, y1); g.rotate(a);
  g.fillStyle = dark; g.fillRect(0, -wd / 2, L, wd); g.strokeStyle = light; g.lineWidth = wd * .34; g.lineCap = 'round'; for (let s = -wd; s < L; s += wd * .62) { g.beginPath(); g.moveTo(s, -wd * .42); g.lineTo(s + wd * .5, wd * .42); g.stroke(); } g.restore(); };
const sideTex = (L, bump) => cv(1024, 512, (g, W, H) => {
  const pal = bump ? ['#808080', '#9a9a9a', '#6a6a6a', '#b0b0b0', '#5a5a5a'] : ['#e4d29c', '#efe0b0', '#d3bd80', '#f6ebc4', '#c4ab6c', '#a48c52'];
  straw(g, 0, 0, W, H, pal);
  // bandas de arriba y abajo (paja doblada y cuerda enrollada)
  [[0, 54], [H - 54, 54]].forEach(([y, h]) => { g.fillStyle = bump ? '#707070' : '#cbb578'; g.fillRect(0, y, W, h); for (let x = 0; x < W; x += 10) { g.strokeStyle = bump ? '#a0a0a0' : '#e2cf95'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 6, y + h - 4); g.stroke(); } });
  [70, H - 70].forEach(y => rope(g, 0, y, W, y, 18, bump ? '#909090' : '#8a6a36', bump ? '#d8d8d8' : '#c79f5c'));
  if (!bump) { // etiquetas pintadas (dos, para que se vea al rodar)
    [W * .25, W * .75].forEach((cx, side) => { const lw = 330, lh = 340, x = cx - lw / 2, y = 86; g.save(); g.globalAlpha = .93;
      g.fillStyle = '#f7efd9'; g.fillRect(x, y, lw, lh); g.fillStyle = L.bg; g.fillRect(x, y, lw, 46); g.fillRect(x, y + lh - 46, lw, 46);
      g.globalAlpha = .9; g.strokeStyle = '#f7efd9'; g.lineWidth = 3;
      if (L.pat === 'wave') { for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { const ox = x + 18 + k * 37, oy = (r ? y + lh - 6 : y + 50); for (let q = 3; q > 0; q--) { g.beginPath(); g.arc(ox, oy, q * 6, Math.PI, 0); g.stroke(); } } }
      if (L.pat === 'sun') { g.fillStyle = '#f7efd9'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + 22 + k * 41, y + 23, 9, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 22 + k * 41, y + lh - 23, 9, 0, TAU); g.fill(); } }
      if (L.pat === 'crane') { g.fillStyle = '#f7efd9'; for (let k = 0; k < 6; k++) [y + 23, y + lh - 23].forEach(yy => { const ox = x + 30 + k * 55; g.beginPath(); g.moveTo(ox - 18, yy + 4); g.quadraticCurveTo(ox, yy - 14, ox + 18, yy + 4); g.quadraticCurveTo(ox, yy - 4, ox - 18, yy + 4); g.fill(); }); }
      g.globalAlpha = 1; // emblema de color (sol/marca del templo) y kanji grande a pincel
      g.fillStyle = L.c; g.beginPath(); g.arc(cx, y + lh / 2 + 4, 104, 0, TAU); g.fill(); g.strokeStyle = '#f7efd9'; g.lineWidth = 8; g.beginPath(); g.arc(cx, y + lh / 2 + 4, 92, 0, TAU); g.stroke();
      const big = L.k.length > 1 ? 112 : 190; g.font = `900 ${big}px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      [...L.k].forEach((ch, j, A) => { const yy = y + lh / 2 + 4 + (j - (A.length - 1) / 2) * big * .98; g.lineWidth = 16; g.strokeStyle = '#f7efd9'; g.strokeText(ch, cx, yy); g.fillStyle = '#141210'; g.fillText(ch, cx, yy); });
      g.font = `700 34px ${JFONT}`; [...L.s].forEach((ch, j) => { g.fillStyle = L.bg; g.fillText(ch, x + 30, y + 92 + j * 38); });
      g.fillStyle = '#c8231c'; g.fillRect(x + lw - 56, y + lh - 112, 36, 36); g.fillStyle = '#f7efd9'; g.font = `700 22px ${JFONT}`; g.fillText(side ? '酒' : '印', x + lw - 38, y + lh - 93);
      g.restore(); }); }
  // cuerdas en rombo entre etiquetas (u ≈ 0 y 0.5)
  [0, W * .5, W].forEach(cx => { const d = bump ? ['#9a9a9a', '#e0e0e0'] : ['#7c5e2e', '#c49a52']; rope(g, cx - 70, 80, cx + 70, H / 2, 14, ...d); rope(g, cx + 70, 80, cx - 70, H / 2, 14, ...d); rope(g, cx - 70, H / 2, cx + 70, H - 80, 14, ...d); rope(g, cx + 70, H / 2, cx - 70, H - 80, 14, ...d); });
});
const lidTex = (bump) => cv(512, 512, (g, W) => { const c = W / 2;
  g.fillStyle = bump ? '#808080' : '#d9c387'; g.fillRect(0, 0, W, W);
  for (let k = 0; k < 900; k++) { const a = Math.random() * TAU, r1 = rnd(150, 256); g.strokeStyle = bump ? (k % 2 ? '#9a9a9a' : '#666') : ['#e9d9a4', '#c4ab6c', '#f2e5bb'][k % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.lineTo(c + Math.cos(a) * (r1 - rnd(20, 60)), c + Math.sin(a) * (r1 - rnd(20, 60))); g.stroke(); }
  g.fillStyle = bump ? '#a0a0a0' : '#caa46a'; g.beginPath(); g.arc(c, c, 160, 0, TAU); g.fill(); // tapa de cedro
  for (let r = 10; r < 160; r += rnd(9, 16)) { g.strokeStyle = bump ? '#8a8a8a' : 'rgba(120,80,40,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(c + rnd(-3, 3), c + rnd(-3, 3), r, 0, TAU); g.stroke(); }
  g.strokeStyle = bump ? '#606060' : '#8a6a36'; g.lineWidth = 6; g.beginPath(); g.arc(c, c, 162, 0, TAU); g.stroke();
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; rope(g, c + Math.cos(a) * 166, c + Math.sin(a) * 166, c + Math.cos(a) * 250, c + Math.sin(a) * 250, 14, bump ? '#9a9a9a' : '#7c5e2e', bump ? '#e0e0e0' : '#c49a52'); }
  if (!bump) { g.fillStyle = '#c8231c'; g.beginPath(); g.arc(c, c, 46, 0, TAU); g.fill(); g.fillStyle = '#f7efd9'; g.font = `900 52px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('酒', c, c + 3); } });
const ropeTex = (bump) => cv(128, 32, (g) => rope(g, 0, 16, 128, 16, 32, bump ? '#8a8a8a' : '#7c5e2e', bump ? '#e0e0e0' : '#c9a058'));

// modelo compartido (se crea una vez): geometrías y materiales
let KIT = null;
const kit = () => { if (KIT) return KIT; const TH = T(), R = .42, LEN = .86;
  const bump = tex(sideTex(LABELS[0], true), false), lidB = tex(lidTex(true), false);
  const side = LABELS.map(L => new TH.MeshStandardMaterial({ map: tex(sideTex(L)), bumpMap: bump, bumpScale: 2.2, roughness: .86 }));
  const lid = new TH.MeshStandardMaterial({ map: tex(lidTex()), bumpMap: lidB, bumpScale: 2, roughness: .85 });
  const rt = tex(ropeTex()), rb = tex(ropeTex(true), false); [rt, rb].forEach(t => { t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(22, 1); });
  const ropeM = new TH.MeshStandardMaterial({ map: rt, bumpMap: rb, bumpScale: 3, roughness: .9 });
  const body = new TH.CylinderGeometry(R, R * .985, LEN, 36, 1);
  // cuerdas en 3D: dos vueltas en cada orilla, borde enrollado de la tapa y dos amarres verticales
  const L = []; [-1, 1].forEach(s => { L.push([new TH.TorusGeometry(R + .012, .03, 7, 40), M4(0, s * (LEN / 2 - .1), 0, Math.PI / 2)]); L.push([new TH.TorusGeometry(R + .006, .024, 7, 40), M4(0, s * (LEN / 2 - .17), 0, Math.PI / 2)]); L.push([new TH.TorusGeometry(R - .03, .038, 7, 40), M4(0, s * (LEN / 2 + .005), 0, Math.PI / 2)]); });
  [0, Math.PI].forEach(a => L.push([new TH.CylinderGeometry(.02, .02, LEN - .16, 6), M4(Math.sin(a) * (R + .012), 0, Math.cos(a) * (R + .012))]));
  // asas de cuerda en la tapa de arriba (para cargarlo)
  [-1, 1].forEach(s => L.push([new TH.TorusGeometry(.09, .018, 6, 16, Math.PI), M4(s * (R - .07), LEN / 2 + .02, 0, 0, Math.PI / 2)]));
  const ropes = merge(L);
  KIT = { R, LEN, side, lid, ropeM, body, ropes }; return KIT; };
// barril de sake: acostado (rueda en x) o parado (adorno). Devuelve grupo; .userData.spin = grupo que gira
const sakeTaru = (li = 0, upright = false) => { const TH = T(), k = kit(), g = new TH.Group(), spin = new TH.Group(); g.add(spin);
  const inner = new TH.Group(); spin.add(inner); if (!upright) inner.rotation.x = Math.PI / 2;
  const b = new TH.Mesh(k.body, [k.side[li % k.side.length], k.lid, k.lid]); b.castShadow = true; b.receiveShadow = true; inner.add(b);
  const r = new TH.Mesh(k.ropes, k.ropeM); r.castShadow = true; inner.add(r); if (!upright) inner.rotation.y = rnd(0, TAU); else inner.rotation.y = Math.PI / 2 + .02 * (li % 3 - 1);
  g.userData.spin = spin; g.userData.cuerpo = b; return g; };
G.FZ_SAKETARU = sakeTaru;

// ---------- escenario: terrazas de piedra (ishigaki) que bajan de la colina del templo ----------
const stoneTex = (TH) => { const c = cv(512, 256, (g, W, H) => { g.fillStyle = '#5b5750'; g.fillRect(0, 0, W, H); let y = 0;
    while (y < H) { const h = rnd(26, 44); let x = -rnd(0, 40); while (x < W) { const w = rnd(40, 86), s = rnd(-12, 12); g.fillStyle = `hsl(${30 + rnd(-8, 8)},${rnd(4, 10)}%,${52 + s}%)`; g.beginPath(); const r = 9;
        g.moveTo(x + r, y + 2); g.lineTo(x + w - r, y + 2 + rnd(-2, 2)); g.quadraticCurveTo(x + w - 2, y + 2, x + w - 2, y + r); g.lineTo(x + w - 2, y + h - r); g.quadraticCurveTo(x + w - 2, y + h - 2, x + w - r, y + h - 2); g.lineTo(x + r, y + h - 2); g.quadraticCurveTo(x + 2, y + h - 2, x + 2, y + h - r); g.lineTo(x + 2, y + r); g.quadraticCurveTo(x + 2, y + 2, x + r, y + 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 6, y + 5, w - 14, 4); g.fillStyle = 'rgba(70,110,50,.35)'; if (Math.random() < .2) g.fillRect(x + 4, y + h - 9, w * .5, 6); x += w; } y += h; } });
  const t = tex(c); t.wrapS = t.wrapT = TH.RepeatWrapping; return t; };
const dirtTex = (TH) => { const c = cv(256, 256, (g, W, H) => { g.fillStyle = '#b58e5c'; g.fillRect(0, 0, W, H); for (let k = 0; k < 2200; k++) { g.fillStyle = ['#a47e4f', '#c39c68', '#9a7447', '#cfae7c'][k % 4]; g.fillRect(Math.random() * W, Math.random() * H, rnd(1, 4), rnd(1, 3)); }
    for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(80,60,40,.35)'; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, rnd(2, 5), 0, TAU); g.fill(); } });
  const t = tex(c); t.wrapS = t.wrapT = TH.RepeatWrapping; return t; };
// pared vertical con cima en polilínea (xs, yTop) hasta yBot, en el plano z
const wallGeo = (TH, pts, yBot, z, u = .45) => { const P = [], U = [], I = []; pts.forEach(([x, y], k) => { P.push(x, y, z, x, yBot, z); U.push(x * u, y * u, x * u, yBot * u); if (k) { const a = (k - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };

MINI.taru = { n: 'Salta los Barriles', e: '🛢️', noFace: true,
  d: 'Por las terrazas del templo bajan rodando barriles de sake. Toca para saltar justo cuando llegan: +1 por barril saltado y +2 si es un salto perfecto (bien alto encima del barril). En empate, cuenta alcanzar el punto más alto justo sobre el centro. Si uno te pega, tropiezas un momento y sigues. Gana quien sume más. 30 segundos.',
  how: () => '👆 Toca para saltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fd0ff', '#d8f0ff', '#fff6e2'); st.setScene(sc);
    const n = S0.pl.length, D = 30, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9;
    const PX = 3.2, X0 = -1.6, XL = -24, XR = 22, SL = .21, tS = Math.tan(SL), LZ = 1.9, R = .42;
    const fv = ((st.cam && st.cam.fov) || 45) * Math.PI / 360, tf = Math.tan(fv), pitch = tall ? .36 : .34, halfW = tall ? 5.2 : 6.4, dep = LZ * (n - 1) * Math.tan(pitch);
    // en vertical (celular) las terrazas son más altas para llenar la pantalla; en horizontal, bajitas
    const TY = n < 2 ? 1.45 : Math.max(1.45, Math.min(4, tall ? (.7 * 2 * halfW / asp - 1.9 - dep) / (n - 1) : 1.45));
    const yL = (j) => j * TY, zL = (j) => -j * LZ; // altura y fondo del carril j (el 0 es el de enfrente)
    const yOn = (j, x) => yL(j) + (x < X0 ? (X0 - x) * tS : 0);
    F.floor(sc, 0x7cc25a, 160);
    const sT = stoneTex(TH), dT = dirtTex(TH), stoneM = new TH.MeshStandardMaterial({ map: sT, roughness: .95 }), dirt = (rx, ry) => { const t = dT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new TH.MeshStandardMaterial({ map: t, roughness: 1 }); };
    const capM = Mt(0x8d877c, { roughness: .9 });
    for (let j = 0; j < n; j++) { const z0 = zL(j) + LZ / 2, z1 = zL(j) - LZ / 2, top = [[XL, yOn(j, XL)], [X0, yL(j)], [XR, yL(j)]];
      // piso del carril (tierra apisonada) en dos tramos: rampa y plano
      const flat = mesh(new TH.PlaneGeometry(XR - X0, LZ), dirt((XR - X0) / 3, LZ / 3));
      flat.rotation.x = -Math.PI / 2; flat.position.set((XR + X0) / 2, yL(j) + .005, zL(j)); flat.receiveShadow = true; sc.add(flat);
      const rl = Math.hypot(X0 - XL, (X0 - XL) * tS), ramp = mesh(new TH.PlaneGeometry(rl, LZ), dirt(rl / 3, LZ / 3)); ramp.rotation.order = 'ZXY'; ramp.rotation.x = -Math.PI / 2; ramp.rotation.z = -SL; ramp.position.set((XL + X0) / 2, yL(j) + (X0 - XL) * tS / 2 + .005, zL(j)); ramp.receiveShadow = true; sc.add(ramp);
      // muro de piedra al frente del carril (del carril de abajo hasta este)
      const w = mesh(wallGeo(TH, top, j ? yL(j - 1) : -.6, z0), stoneM); w.receiveShadow = true; sc.add(w);
      // bordillo de piedra en la orilla
      const cap = mesh(new TH.BoxGeometry(XR - X0, .12, .22), capM, (XR + X0) / 2, yL(j) + .06, z0 - .11); sc.add(cap);
      const cap2 = mesh(new TH.BoxGeometry(rl, .12, .22), capM); cap2.rotation.z = -SL; cap2.position.set((XL + X0) / 2, yL(j) + (X0 - XL) * tS / 2 + .06, z0 - .11); sc.add(cap2);
      // banderín (nobori) del color del jugador al final de su carril
      const pole = mesh(new TH.CylinderGeometry(.04, .05, 2.4, 6), Mt(0x5a3d2a), PX + 2.4, yL(j) + 1.2, z1 + .25); sc.add(pole);
      const fl = mesh(new TH.PlaneGeometry(.5, 1.5), Mt(col(j), { side: TH.DoubleSide, roughness: .7 }), PX + 2.4 + .27, yL(j) + 1.55, z1 + .25); sc.add(fl); const sw = rnd(0, 6); st.upd.push((t) => { fl.rotation.y = Math.sin(t * 2.2 + sw) * .25; }); }
    // pared trasera del último carril (para que no se vea hueco)
    const jb = n - 1, back = mesh(wallGeo(TH, [[XL, yOn(jb, XL) + 1.2], [X0, yL(jb) + 1.2], [XR, yL(jb) + 1.2]], -.6, zL(jb) - LZ / 2 - .02), stoneM); sc.add(back);
    const lawn = mesh(new TH.PlaneGeometry(XR - XL + 10, 12), Mt(0x6fb44c, { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set((XL + XR) / 2, yL(jb) + 1.21, zL(jb) - LZ / 2 - 6); sc.add(lawn);
    // arriba: santuario y pared de barriles de sake ofrecidos (kazaridaru) en su repisa
    const FX2 = G.FZ_FX2, yTop = yL(jb) + 1.2, zTop = zL(jb) - LZ / 2 - 2.6;
    if (FX2 && FX2.hall) { const h = FX2.hall({ w: 6, d: 4, post: 0xc8231c, roof: 0x34343c }); h.position.set(-9, yTop, zTop - 2.4); sc.add(h); }
    const rack = new TH.Group(); rack.position.set(1.6, yTop, zTop); sc.add(rack); const wood = Mt(0x6b4a2e, { roughness: .8 });
    [[0, 5], [1, 4], [2, 3]].forEach(([row, cnt]) => { const yy = row * (kit().LEN + .08), zz = -row * .55; rack.add(mesh(new TH.BoxGeometry(cnt * .9 + .3, .08, .8), wood, 0, yy + .04, zz)); rack.add(mesh(new TH.BoxGeometry(cnt * .9 + .3, .08, .08), wood, 0, yy - .3, zz + .38));
      for (let k = 0; k < cnt; k++) { const b = sakeTaru(k + row * 2, true); b.position.set((k - (cnt - 1) / 2) * .9, yy + .08 + kit().LEN / 2, zz); rack.add(b); } });
    rack.add(mesh(new TH.BoxGeometry(5, .05, .05), Mt(0xe9e2c8), 0, 3.05, .1)); // cuerda de shimenawa encima
    for (let k = 0; k < 5; k++) rack.add(mesh(new TH.PlaneGeometry(.16, .34), Mt(0xffffff, { side: TH.DoubleSide }), -2 + k, 2.85, .12));
    // farolitos colgantes en postes junto a la rampa
    for (let k = 0; k < 4; k++) { const x = -4.5 + k * 3.2 + (k > 1 ? 4.4 : 0), y = yTop, zz = zL(jb) - LZ / 2 - .5; if (FX2 && FX2.chochin) { const p = mesh(new TH.CylinderGeometry(.06, .07, 2.3, 6), Mt(0x5a3d2a), x, y + 1.15, zz); sc.add(p); const l = FX2.chochin(.26); l.position.set(x + .35, y + 1.8, zz); sc.add(l); const ar = mesh(new TH.BoxGeometry(.5, .05, .05), Mt(0x5a3d2a), x + .2, y + 2.2, zz); sc.add(ar); const sw = rnd(0, 6); st.upd.push(t => { l.rotation.z = Math.sin(t * 2 + sw) * .12; }); } }

    // jugadores: de lado, mirando cuesta arriba (hacia los barriles), un poco girados a la cámara para verles la cara
    const FACE_Y = -Math.PI / 2 + .55;
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(PX, yL(i), zL(i)); mon.rotation.y = FACE_Y; mon.userData.noFace = true; sc.add(mon);
      const bb = new TH.Box3().setFromObject(mon), hh = Math.max(1, bb.max.y - bb.min.y); mon.userData.tagY = hh + .55;
      const stars = new TH.Group(); for (let k = 0; k < 3; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd84a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.32); stars.add(s); const c = mesh(new TH.IcosahedronGeometry(.07, 0), Mt(0xffd84a, { emissive: 0xffb000, emissiveIntensity: .8 })); s.userData.c = c; stars.add(c); }
      stars.visible = false; sc.add(stars);
      const shade = mesh(new TH.CircleGeometry(.43, 20), new TH.MeshBasicMaterial({ color: 0x211932, transparent: true, opacity: .36, depthWrite: false }), PX, yL(i) + .018, zL(i));
      shade.rotation.x = -Math.PI / 2; sc.add(shade);
      const c = cpu(S0, i); P.push({ mon, hh, stars, shade, centers: 0, y: 0, vy: 0, pts: 0, hits: 0, combo: 0, best: 0, stun: 0, inv: 0, cpu: c, skill: c ? G.FZ_K(c, 'g', rnd(.74, .86)) : 0, plan: null }); }
    // cámara: de frente, un poco alta; cabe a lo ancho y a lo alto según el aparato
    // cámara: de frente, un poco alta; cabe a lo ancho y a lo alto; el carril de abajo queda arriba de los botones
    const top = yL(n - 1) + 1.9 + dep, dd = Math.max(halfW / (tf * asp), top / 1.4 / tf, 7.5), Hh = 2 * dd * tf;
    const at = V3(tall ? PX - 2.8 : PX - 3.6, .3 * Hh, zL(n - 1) / 2), pf = st.portrait ? [1.3, 1.25] : [1, 1];
    st.look(at, dd * Math.cos(pitch) / pf[0], dd * Math.sin(pitch) / pf[1]); st.camP.copy(st.camT);
    // marcador al lado de cada quien, en su propio carril (a media altura, entre el personaje y su banderín):
    // sobre la cabeza caía en el carril de arriba y tapaba al otro jugador (pedido de Mario)
    const anc = P.map((p, i) => { const a = new TH.Object3D(); a.position.set(PX + (tall ? 1.15 : 1.25), yL(i) + Math.min(.62, p.hh * .5), zL(i)); a.userData.tagY = .001; sc.add(a); return a; });
    const tg = F.tags(st, anc, 'fz-tmid fz-fair'); const tagOf = (p) => `<b style="color:#31224b">${p.pts}</b>${p.combo >= 3 ? ` · racha ${p.combo}` : ''}`; P.forEach((p, i) => tg.set(i, tagOf(p)));
    // ritmo de barriles: igual para todos (misma secuencia en cada carril)
    const plan = []; { let t = .6; while (t < D - 1.2) { const s = 6.2 + t * .13, big = t > 6 && Math.random() < ((st.edicion==='g:taru') ? .51 : .22), dbl = t > 9 && !big && Math.random() < ((st.edicion==='g:taru') ? .12 : .28); plan.push({ t, s, big, li: Math.floor(Math.random() * LABELS.length) }); if (dbl) plan.push({ t: t + rnd(.95, 1.1), s, big: false, li: Math.floor(Math.random() * LABELS.length) }); t += (dbl ? 1.25 : 0) + rnd(1.05, 1.9) * (1 - t / 75); } }
    plan.sort((a, b) => a.t - b.t);
    // La rampa se recorre a distintas velocidades. Separar las llegadas,
    // no solo las salidas, para poder aterrizar entre barriles consecutivos.
    const viaje = q => (PX - XL - .5) / (q.s * (q.big ? .92 : 1));
    let anterior = 0;
    for (const q of plan) {
      q.t = Math.max(q.t, anterior + .95 - viaje(q));
      anterior = q.t + viaje(q);
      q.llega = anterior;
    }
    // Una pareja de chevrones marca la zona de despegue en cada carril.
    const aviso = tex(cv(256, 92, g => {
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const x of [28,112]) {
        g.beginPath(); g.moveTo(x,20); g.lineTo(x+48,46); g.lineTo(x,72);
        g.strokeStyle='#492932'; g.lineWidth=31; g.stroke();
        g.strokeStyle='#ffde7e'; g.lineWidth=19; g.stroke();
        g.strokeStyle='#fff9d8'; g.lineWidth=8; g.stroke();
      }
    }));
    const pista = new TH.PlaneGeometry(2.2, .76);
    P.forEach((p,i) => {
      p.guia = mesh(pista, new TH.MeshBasicMaterial({map:aviso,transparent:true,depthWrite:false}));
      p.guia.position.set(0,yL(i)+.46,zL(i)+.46);
      p.guia.castShadow = false; p.guia.visible = false;
      sc.add(p.guia);
    });
    const bars = [], libres = []; let pi = 0;
    const spawn = (q) => P.forEach((p, i) => {
      const b = libres.pop() || sakeTaru(q.li+i,false);
      const rr = R * (q.big ? 1.32 : 1), x = XL + .5;
      if (!b.parent) sc.add(b);
      b.visible = true;
      b.userData.cuerpo.material[0] = kit().side[(q.li+i)%kit().side.length];
      b.userData.spin.rotation.z = 0;
      b.scale.setScalar(q.big ? 1.32 : 1);
      b.position.set(x, yOn(i,x)+rr, zL(i));
      const o = { b, i, x, s: q.s * (q.big ? .92 : 1), rr, vy: 0, hop: 0, hit: false, done: false, scored: false, spin: b.userData.spin }; bars.push(o);
      if (p.cpu) { // la compu decide si lo salta bien (y a veces se equivoca, como cualquiera)
        const ok = Math.random() < p.skill, ideal = .4 + (q.big ? .04 : 0); o.cpuAt = ok ? ideal + rnd(-.06, .06) : (Math.random() < .5 ? rnd(.86, 1.05) : rnd(.03, .1)); } });
    const jump = i => {
      const p = P[i];
      if (!st._fzGo || p.stun > 0) return;
      // Solo reservar en los últimos 90 ms de caída, nunca al despegar.
      if (p.y > .01 || p.vy > 0) {
        // Al encadenar barriles usamos también la gravedad para anticipar el contacto.
        const anticipo = p.combo >= 2 ? .14 : .09;
        if (p.vy < 0 && p.y + p.vy * anticipo - 8 * anticipo * anticipo <= .01) p.reserva = true;
        return;
      }
      p.reserva = false; p.vy = 6.6; C.sfx.jump();
    };
    const off = C.pads(S0.pl, 'tap', jump); window._taruD = { P, bars, jump };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      while (pi < plan.length && plan[pi].t <= t) {
        const q = plan[pi++];
        if (q.llega < D - .18) spawn(q);
      }
      for (const p of P) p.proximo = Infinity;
      bars.forEach(o => { if (o.done) return; const p = P[o.i];
        o.x += o.s * dt; const ground = yOn(o.i, o.x) + o.rr; o.vy -= 18 * dt; o.hop = Math.max(0, o.hop + o.vy * dt); if (o.hop <= 0) { if (o.vy < -3) { C.tone(90, 0, .06, 'sine', .03); G.FZ_JUGO?.aplasta(o.b, .5); } o.vy = Math.max(0, -o.vy * .3); }
        o.b.position.set(o.x, ground + o.hop, zL(o.i)); o.spin.rotation.z -= o.s * dt / o.rr;
        // compu: salta cuando faltan cpuAt segundos para que llegue
        if (p.cpu && o.cpuAt != null && !o.cpuDone && (PX - o.x - o.rr) / o.s <= o.cpuAt) { o.cpuDone = true; if (o.cpuAt > .03 || Math.random() < .5) jump(o.i); }
        const dx = Math.abs(o.x - PX);
        if (!o.hit && o.x < PX && dx / o.s < p.proximo) {
          p.proximo = dx / o.s;
          p.guia.position.x = PX - o.s * .405;
        }
        if (o.x >= PX && o.x - o.s * dt < PX) {
          // Velocidad vertical interpolada en el instante en que el eje pasa bajo los pies.
          const at = Math.max(0, dt - (o.x - PX) / o.s);
          o.center = p.y > .3 && Math.abs(p.vy - 16 * at) <= 1.28;
        }
        // Comprobar la altura al entrar y salir del ancho del barril.
        // Con saltos largos de reloj no usar la altura vieja del jugador.
        const entra=(PX-o.rr-.22-o.x)/o.s+dt;
        const sale=(PX+o.rr+.22-o.x)/o.s+dt;
        const alto=u=>p.y+p.vy*u-8*u*u;
        const desde=Math.max(0,entra), hasta=Math.min(dt,sale);
        const cruza=!o.hit && !o.scored && desde<=hasta;
        if (cruza) {
          // La parábola alcanza el máximo en el vértice o en un extremo.
          const pico=Math.min(hasta,Math.max(desde,p.vy/16));
          o.pk=Math.max(o.pk || 0,alto(pico));
        }
        if (cruza && p.inv<=0 && Math.min(alto(desde),alto(hasta))<o.rr*1.55) { // ¡golpe! tropieza y sigue
          o.hit = true; p.reserva = false; st.grada?.dar(o.i,'pena'); p.hits++; p.combo = 0; p.stun = .55; p.inv = .95; p.vy = 0; o.vy = 6.5; G.FZ_JUGO?.freno(60); act(p.mon, 'fall', .8); C.sfx.bump(); C.tone(160, 0, .18, 'square', .05, 70);
          st.burst(p.mon.position.clone().setY(yL(o.i) + .9), ['#e4d29c', '#c49a52', '#fff'], 16, { spd: 3 }); p.stars.visible = true; tg.set(o.i, tagOf(p)); }
        if (!o.hit && !o.scored && sale <= dt) { o.scored = true; if (p.inv <= 0 || p.y > .3) { const perf = o.pk >= Math.min(o.rr * 2 + .35, 1.22); st.grada?.dar(o.i,perf?'triunfo':'alegria'); p.pts += perf ? 2 : 1;
            if (o.center) { p.centers++; C.tone(1648, .14, .1, 'sine', .045); }
            // Aros de barril en cada salto perfecto. La racha ensancha el arco.
            if (perf) G.FZ_HUELLA?.(st,o.i,p.mon,'M-9-11Q-15 0-9 11H9Q15 0 9-11ZM-9-5H9M-9 5H9Z','#d97929',4,1.44+Math.min(.65,p.combo*.13),.15,.31);
            p.combo++; p.best = Math.max(p.best, p.combo); C.tone(perf ? 880 : 660, 0, .08, 'sine', .04); if (perf) { C.tone(1320, .07, .1, 'sine', .04); st.burst(p.mon.position.clone().setY(yL(o.i) + p.y + 1.2), ['#ffd23a', '#fff'], 10, { spd: 2.2 }); } tg.set(o.i, tagOf(p)); } }
        if (o.x > XR + 1) { o.done = true; o.b.visible=false; libres.push(o.b); } });
      P.forEach((p, i) => { p.stun -= dt; p.inv -= dt;
        p.y=Math.max(0,p.y+p.vy*dt-8*dt*dt);
        p.vy-=16*dt; if (p.y <= 0) p.vy = 0; p.mon.position.y = yL(i) + p.y;
        if (p.reserva && p.y <= .01) jump(i);
        const momento = !p.cpu && p.stun <= 0 && p.y === 0 && p.proximo <= .5 && p.proximo >= .24;
        p.guia.visible = !p.cpu && p.stun <= 0 && p.proximo <= 1.18 && p.proximo > .19;
        if (p.guia.visible) {
          p.guia.material.opacity = momento ? 1 : .63;
          p.guia.material.color.setHex(momento ? 0x58ffb9 : 0xffffff);
        }
        const fase = p.reserva ? 'En cadena' : momento ? '¡Salta!' : p.stun > 0 ? 'Tropiezo' : '';
        if (fase !== p.fase) {
          p.fase = fase;
          tg.set(i, fase ? '<b style="color:#31224b">' + p.pts + '</b> · ' + fase : tagOf(p));
        }
        tg.guia?.(i,p.guia.visible ? 1-p.proximo/1.18 : null,1-.5/1.18,1-.24/1.18);
        p.shade.scale.setScalar(1 - p.y * .22); p.shade.material.opacity = .36 - p.y * .13;
        p.mon.visible = p.inv > 0 && p.stun <= 0 ? Math.floor(t * 14) % 2 === 0 : true;
        if (p.stun > 0) { p.stars.visible = true; p.stars.position.set(PX, yL(i) + p.hh + .15, zL(i)); p.stars.children.forEach((s, k) => { if (!s.isSprite) return; const a = t * 7 + k * TAU / 3; s.position.set(Math.cos(a) * .38, Math.sin(a * 2) * .05, Math.sin(a) * .38); s.userData.c.position.copy(s.position); s.userData.c.rotation.set(t * 5, t * 4, 0); }); }
        else p.stars.visible = false; });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); bars.forEach(o => { o.b.visible=false; });
    P.forEach(p => { p.guia.visible = false; p.stars.visible = false; p.mon.visible = true; });
    // Terminar un salto en curso durante el cartel. Usar la misma gravedad
    // que en el carril, sin procesar nuevas entradas ni conceder puntos.
    const suelo = (_, t) => {
      if (st.dead || st.s !== sc) return;
      P.forEach((p,i) => { p.mon.position.y = yL(i) + Math.max(0, p.y + p.vy * t - 8*t*t); });
    };
    const salto = P.some(p => p.y > 0 || p.vy > 0);
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (salto && quieto) suelo(1, 1);
    await Promise.all([C.banner('¡Se acabaron los barriles!', 1000), salto && !quieto && st.tween(1000, suelo)]);
    const order = F.rankBy(n, i => P[i].pts * 10000 + P[i].centers * 100 + P[i].best); P.forEach((p, i) => tg.set(i, `<b>${p.pts}</b> · centros ${p.centers}`)); tg.place();
    if (order.sc[0] > 0) C.sfx.fan();
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', elevacion: .24, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };
})();
