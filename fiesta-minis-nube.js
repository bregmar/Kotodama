// Kotodama: «Nube Saltarina» rehecho (pedido de Mario, 2026-12-17). Reemplaza a MINI.toriicielo de fiesta-minis5.js.
// Vista de lado (como «Salta los Barriles»): cada quien vuela en su nube de la suerte (zuiun) de izquierda a derecha,
// en su propia franja del cielo. Vienen torii flotantes: la «ventana» del siguiente torii brilla y unas bolitas de luz
// marcan el camino; una flecha arriba o abajo dice si hay que subir o bajar. Mantén = sube, suelta = baja.
// En pantallas anchas con 3-4 jugadores se usan 2 columnas para que todos se vean grandes y completos.
// Torii myōjin detallados (kasagi curvo, shimaki, nuki con cuñas, placa 雲, shimenawa y shide), nubes cúmulo,
// mar de nubes, montañas en capas, Fuji, pagoda en un pico y grullas. Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const JFONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP","Source Han Serif",serif';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// ---------- une piezas en una sola geometría con colores por vértice (una llamada de dibujo) ----------
// list: [geometría, matriz, color | (x,y,z)=>color]
const merge = (list) => { const TH = T(); const P = [], N = [], C = [], I = []; let off = 0; const v = new TH.Vector3(), c = new TH.Color();
  list.forEach(([g, m, col]) => { const p = g.attributes.position, n = g.attributes.normal;
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); P.push(v.x, v.y, v.z); const cc = typeof col === 'function' ? col(v.x, v.y, v.z) : col; c.set(cc); C.push(c.r, c.g, c.b);
      v.fromBufferAttribute(n, k).transformDirection(m); N.push(v.x, v.y, v.z); }
    if (g.index) for (let k = 0; k < g.index.count; k++) I.push(g.index.getX(k) + off); else for (let k = 0; k < p.count; k++) I.push(k + off); off += p.count; g.dispose(); });
  const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); out.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); out.setIndex(I); return out; };
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const TH = T(), o = new TH.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix; };
// viga con las puntas levantadas (sori) y un poco más gruesa en las puntas
const beam = (len, h, d, lift, flare = 0) => { const TH = T(), g = new TH.BoxGeometry(len, h, d, 28, 1, 1), p = g.attributes.position;
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), u = Math.abs(x) / (len / 2), y = p.getY(k); p.setY(k, y * (1 + flare * u * u) + lift * Math.pow(u, 2.6)); p.setZ(k, p.getZ(k) * (1 + flare * .5 * u * u)); }
  g.computeVertexNormals(); return g; };

// ---------- torii myōjin (dos juegos de colores: bermellón y dorado) ----------
const ROJO = 0xe0412a, NEGRO = 0x1d1b1f, PAJA = 0xd9c48a, BLANCO = 0xfbfaf4, NUBE = 0xffffff;
const toriiGeo = (gold) => { const TH = T(), L = [], body = gold ? 0xffc93c : ROJO, top = gold ? 0x6b3f12 : NEGRO, foot = gold ? 0x6b3f12 : NEGRO;
  const PX = .78, y0 = -.42, y1 = 1.72;
  [-1, 1].forEach(s => { const lean = s * .025; // los pilares se inclinan un poquito hacia adentro (como los de verdad)
    L.push([new TH.CylinderGeometry(.078, .096, y1 - y0, 20), M4(s * PX, (y0 + y1) / 2, 0, 0, 0, lean), body]);
    L.push([new TH.CylinderGeometry(.112, .118, .2, 20), M4(s * (PX + .004), y0 + .12, 0), foot]); // nemaki
    L.push([new TH.CylinderGeometry(.108, .108, .05, 20), M4(s * (PX - .02), 1.56, 0), top]); // daiwa
    L.push([new TH.BoxGeometry(.05, .16, .05), M4(s * (PX + .13), 1.25, 0), top]); // kusabi (cuña)
    for (let k = 0; k < 5; k++) L.push([new TH.SphereGeometry(rnd(.16, .24), 12, 9), M4(s * PX + rnd(-.22, .22), y0 - .02 + rnd(-.04, .06), rnd(-.14, .14), 0, 0, 0, 1, .62, 1), NUBE]); }); // nubecitas en los pies
  L.push([new TH.BoxGeometry(2.06, .12, .085), M4(0, 1.25, 0), body]); // nuki
  L.push([new TH.BoxGeometry(.11, .24, .08), M4(0, 1.43, 0), body]); // gakuzuka
  L.push([beam(2.34, .11, .15, .05, .1), M4(0, 1.62, 0), body]); // shimaki
  L.push([beam(2.62, .12, .22, .15, .25), M4(0, 1.76, 0), top]); // kasagi
  L.push([beam(2.66, .025, .24, .155, .25), M4(0, 1.833, 0), gold ? 0x9a6a2a : 0x3a383e]); // borde de arriba del kasagi
  // shimenawa (cuerda de paja torcida) colgada bajo el nuki, con shide de papel en zigzag
  const sag = (u) => 1.08 - Math.sin(u * Math.PI) * .12; for (let k = 0; k < 12; k++) { const u0 = k / 12, u1 = (k + 1) / 12, xa = -PX + u0 * PX * 2, xb = -PX + u1 * PX * 2, ya = sag(u0), yb = sag(u1), l = Math.hypot(xb - xa, yb - ya);
    L.push([new TH.CylinderGeometry(.034, .034, l + .01, 8), M4((xa + xb) / 2, (ya + yb) / 2, .07, 0, 0, Math.atan2(yb - ya, xb - xa) - Math.PI / 2), PAJA]); }
  for (let k = 0; k < 14; k++) { const u = (k + .5) / 14, x = -PX + u * PX * 2; L.push([new TH.TorusGeometry(.034, .012, 4, 8), M4(x, sag(u), .07, 0, Math.PI / 2), 0xb89a58]); }
  [-.42, 0, .42].forEach(x => { const yb = 1.08 - Math.sin((x + PX) / (2 * PX) * Math.PI) * .12 - .02; for (let j = 0; j < 4; j++) L.push([new TH.BoxGeometry(.075, .075, .008), M4(x + (j % 2 ? .035 : -.035), yb - .04 - j * .07, .075), BLANCO]); });
  return merge(L); };
// placa (gaku) con el kanji 雲 (nube)
const gakuTex = (gold) => tex(cv(128, 176, (g, W, H) => { g.fillStyle = gold ? '#4a2a10' : '#1c2340'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8c25a'; g.lineWidth = 10; g.strokeRect(9, 9, W - 18, H - 18); g.lineWidth = 3; g.strokeRect(22, 22, W - 44, H - 44);
  g.fillStyle = '#f2d06b'; g.font = `900 88px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('雲', W / 2, H / 2 + 4); }));

// ---------- nube de la suerte (zuiun) del jugador: cojín esponjoso con rizos ----------
const cloudGeo = () => { const TH = T(), L = [], cB = new TH.Color(0xc9c4f2), cT = new TH.Color(0xffffff), tmp = new TH.Color(); const shade = (x, y) => { tmp.copy(cB).lerp(cT, clamp((y + .2) / .45, 0, 1)); return tmp.getHex(); };
  [[0, 0, 0, .42], [-.38, -.03, .05, .32], [.38, -.04, .04, .3], [-.12, .12, -.08, .3], [.2, .1, -.06, .28], [-.62, -.08, 0, .22], [.62, -.1, 0, .2], [0, -.04, .22, .3], [-.3, 0, -.2, .26], [.32, 0, -.18, .25]]
    .forEach(([x, y, z, r]) => L.push([new TH.SphereGeometry(r, 18, 14), M4(x, y, z, 0, 0, 0, 1, .7, 1), shade]));
  // rizos (como en las pinturas japonesas) adelante y atrás
  [[-.78, -.02, 1], [.8, -.05, -1]].forEach(([x, y, s]) => { L.push([new TH.TorusGeometry(.13, .055, 10, 24, Math.PI * 1.5), M4(x, y, 0, 0, 0, s > 0 ? .4 : Math.PI + .4), shade]); });
  // estela que se afina hacia atrás
  L.push([new TH.ConeGeometry(.22, 1.1, 16), M4(-1.05, -.06, 0, 0, 0, Math.PI / 2, 1, 1, .7), shade]);
  return merge(L); };

// ---------- cúmulo grande del cielo ----------
const cumulus = (w, h, seed) => { const TH = T(), L = [], cB = new TH.Color(0xc9d6ec), cT = new TH.Color(0xffffff), tmp = new TH.Color(); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const shade = (x, y) => { tmp.copy(cB).lerp(cT, clamp((y + h * .1) / (h * .8), 0, 1)); return tmp.getHex(); };
  for (let k = 0; k < 14; k++) { const u = r(), x = (u - .5) * w, top = Math.cos((u - .5) * Math.PI) * h, rr = (.3 + r() * .35) * Math.max(h, w * .25); L.push([new TH.IcosahedronGeometry(rr, 2), M4(x, Math.max(rr * .4, top * (.35 + r() * .4)), (r() - .5) * w * .2, 0, 0, 0, 1, .82, .8), shade]); }
  return merge(L); };
// silueta de cordillera (plana, con degradado) para el fondo
const ridge = (w, h, col, seed) => { const TH = T(); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const P = [], C = [], I = [];
  const c0 = new TH.Color(col), c1 = new TH.Color(col).lerp(new TH.Color(0xdfeaf7), .6), cb = new TH.Color(col).lerp(new TH.Color(0xffffff), .75); let x = -w / 2, k = 0;
  while (x <= w / 2 + .1) { const y = h * (.3 + .7 * Math.abs(Math.sin(x * .07 + seed) * .7 + Math.sin(x * .19 + seed * 2) * .3)) * (.85 + r() * .15);
    P.push(x, y, 0, x, -h, 0); C.push(c0.r, c0.g, c0.b, cb.r, cb.g, cb.b); if (k) { const a = (k - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } x += 1.5 + r() * 2.5; k++; }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); g.setIndex(I);
  return mesh(g, new TH.MeshBasicMaterial({ vertexColors: true, fog: true, side: TH.DoubleSide })); };
// Fuji: perfil con laderas cóncavas y nieve con bordes irregulares
const fuji = (s) => { const TH = T(), g = new TH.ConeGeometry(30 * s, 17 * s, 72, 24, true), p = g.attributes.position, C = [], cs = new TH.Color(0xfbfdff), cm = new TH.Color(0x5d6f9e), cl = new TH.Color(0x91a3c6);
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k) + 8.5 * s, z = p.getZ(k), u = y / (17 * s), lin = Math.max(1e-3, 1 - u), prof = Math.max(.07, (1 - u) * (1 - u) * .55 + (1 - u) * .45), f = prof / lin; p.setX(k, x * f); p.setZ(k, z * f); p.setY(k, y);
    const a = Math.atan2(z, x), sn = 11.5 * s + Math.sin(a * 9) * 1.3 * s + Math.sin(a * 23) * .7 * s; const c = y > sn ? cs : cm.clone().lerp(cl, clamp(1 - y / (12 * s), 0, 1) * .6); C.push(c.r, c.g, c.b); }
  g.computeVertexNormals(); g.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); return mesh(g, new TH.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); };
// grulla (tsuru) sencilla que aletea
const crane = () => { const TH = T(), g = new TH.Group(), w = Mt(0xffffff, { roughness: .8 }), k = Mt(0x222222); const b = mesh(new TH.SphereGeometry(.22, 12, 9), w); b.scale.set(2, .8, .8); g.add(b);
  const nk = mesh(new TH.CylinderGeometry(.03, .045, .7, 6), w, .55, .18, 0); nk.rotation.z = -1; g.add(nk); const hd = mesh(new TH.SphereGeometry(.07, 8, 6), w, .82, .36, 0); g.add(hd); g.add(mesh(new TH.SphereGeometry(.035, 6, 5), Mt(0xd7261e), .84, .42, 0));
  const bk = mesh(new TH.ConeGeometry(.025, .22, 5), Mt(0x6b5a2a), .96, .33, 0); bk.rotation.z = -Math.PI / 2 - .3; g.add(bk);
  const wings = [1, -1].map(s => { const p = new TH.Group(); p.position.set(0, .06, s * .1); const wm = mesh(new TH.BoxGeometry(.55, .02, .9), w, 0, 0, s * .45); p.add(wm); const tip = mesh(new TH.BoxGeometry(.35, .025, .3), k, -.12, 0, s * .82); p.add(tip); g.add(p); return p; });
  const tail = mesh(new TH.ConeGeometry(.12, .35, 6), k, -.5, -.02, 0); tail.rotation.z = Math.PI / 2; g.add(tail); g.userData.flap = (t) => wings.forEach((p, i) => { p.rotation.x = (i ? -1 : 1) * Math.sin(t) * .6; }); return g; };
// flecha (chevron) dibujada para «sube» / «baja»
const chevTex = (hex) => tex(cv(128, 128, (g) => { g.lineJoin = 'round'; g.lineCap = 'round'; const draw = (y) => { g.beginPath(); g.moveTo(26, y + 30); g.lineTo(64, y - 6); g.lineTo(102, y + 30); g.stroke(); };
  g.strokeStyle = '#ffffff'; g.lineWidth = 30; draw(40); draw(78); g.strokeStyle = hex; g.lineWidth = 16; draw(40); draw(78); }));
const glowTex = (hex) => tex(cv(128, 160, (g, W, H) => { const r = g.createLinearGradient(0, 0, W, 0); [[0, .15], [.15, .7], [.5, .38], [.85, .7], [1, .15]].forEach(([s, a]) => r.addColorStop(s, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); g.strokeStyle = hex; g.lineWidth = 10; g.strokeRect(9, 9, W - 18, H - 18); }));

MINI.toriicielo = { n: 'Nube Saltarina', e: '⛩️', noFace: true, noDress: true,
  d: 'Cada quien vuela en su nube por su franja del cielo. <b>Mantén apretado para subir</b> y <b>suelta para bajar</b>. Pasa por dentro de cada torii: su puerta brilla y una flecha te dice si subir o bajar. +1 por torii, +3 por los dorados y +4 por el centro dorado. 25 segundos.',
  how: () => '✋ Mantén = sube · suelta = baja',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#3d8be6', '#bfe1ff', '#ffe6cf'); st.setScene(sc); sc.fog = new TH.Fog(0xd6e8ff, 90, 520);
    const n = S0.pl.length, D = 25, cam = st.cam, fv = (cam.fov || 45) * Math.PI / 360, humans = S0.pl.filter(p => p.kind === 'human').length;
    const PY0 = 0, PY1 = 1.95, YMIN = -.8, YMAX = 4.05, BH = 4.45, TS = 1.18; // franja de cada jugador (coordenadas locales)
    // ---------- acomodo: filas (y columnas en pantallas anchas) para que todos se vean completos ----------
    // acomodo: se buscan columnas y zoom para que cada jugador (nube, cabeza y marcador) quede libre de los botones reales,
    // del reloj y del título, con al menos LA de cielo por delante para ver venir los torii. Se elige el más grande que cumpla.
    const obst = (W, H) => { const R = [{ l: 0, t: 0, r: 120, b: 112 }, { l: W / 2 - 120, t: 0, r: W / 2 + 120, b: 52 }, { l: W - 124, t: 0, r: W, b: 58 }];
      document.querySelectorAll('#fzov .fz-pads .fz-pad').forEach(el => { const q = G.FZK.localRect(el); if (q.width) R.push({ l: q.left - 8, t: q.top - 8, r: q.right + 8, b: q.bottom + 8, side: q.right > W - 30 }); }); return R; };
    const LA = 6.2, NOSE = .85, TAIL = 1.45;
    // cada persona vuela en la franja más cercana a su botón (abajo, arriba, izquierda, derecha); la compu llena lo que queda
    const slots = (cols) => { const hs = S0.pl.map((p, i) => i).filter(i => S0.pl[i].kind === 'human'), out = new Array(n), used = new Set(), top = n - 1;
      const pref = cols === 2 ? [[0, 1, 2, 3], [3, 2, 1, 0], [2, 0, 3, 1], [1, 3, 0, 2]] : [[0, 1, 2, 3], [top, top - 1, 1, 0], [1, 2, 0, 3], [2, 1, 3, 0]];
      hs.forEach((i, k) => { const j = (pref[k] || pref[0]).find(j => j >= 0 && j < n && !used.has(j)); out[i] = j; used.add(j); });
      for (let i = 0, j = 0; i < n; i++) if (out[i] == null) { while (used.has(j)) j++; out[i] = j; used.add(j); } return out; };
    const tryL = (Vh, cols, W, H, asp, R) => { const rows = Math.ceil(n / cols), Vw = Vh * asp, hc = (rows - 1) * BH + (YMAX - YMIN), mt = 52, mb = 18;
      const avail = Vh * (1 - (mt + mb) / H); if (avail < hc) return null; const cy = (YMIN + (rows - 1) * BH + YMAX) / 2 + (mb - mt) / 2 / H * Vh, Wc = Vw / cols;
      const sx = (x) => (x + Vw / 2) / Vw * W, sy = (y) => (cy + Vh / 2 - y) / Vh * H, wx = (px) => px / W * Vw - Vw / 2;
      const slot = slots(cols); const lanes = []; for (let i = 0; i < n; i++) { const j = slot[i], c = cols === 2 ? j % 2 : 0, r = cols === 2 ? Math.floor(j / 2) : j, x0 = -Vw / 2 + c * Wc, x1 = x0 + Wc, y = r * BH;
        const bT = sy(y + PY1 + 2.1), bB = sy(y - .45), gT = sy(y + YMAX), gB = sy(y + YMIN); let px = x0 + TAIL + .3;
        for (let it = 0; it < 6; it++) { let moved = false; R.forEach(o => { if (o.b < bT || o.t > bB) return; if (sx(px + NOSE) < o.l || sx(px - TAIL) > o.r) return; px = wx(o.r) + TAIL + .05; moved = true; }); if (!moved) break; }
        let ahead = x1 - px - NOSE; R.forEach(o => { if (!o.side || o.b < gT || o.t > gB) return; const ox = wx(o.l); if (ox > px) ahead = Math.min(ahead, ox - px - NOSE); });
        if (ahead < LA) return null; lanes.push({ c, r, x0, x1, px, y, z: -r * .35 }); }
      return { asp, cols, rows, Vw, Vh, cy, d: Vh / 2 / Math.tan(fv), lanes, Wc, pb: { t: R.filter(o => o.t > 40 && o.t < H * .3).reduce((m, o) => Math.max(m, o.b), 0) } }; };
    let Lo = null; const layout = () => { const frame = K.tv?.frame(), W = frame?.width || innerWidth || 1024, H = frame?.height || innerHeight || 768, asp = cam.aspect || W / H, R = obst(W, H); let best = null;
      (n >= 3 && asp >= 1.1 ? [2, 1] : [1]).forEach(cols => { const rows = Math.ceil(n / cols); let Vh = ((rows - 1) * BH + (YMAX - YMIN)) * 1.05; for (let k = 0; k < 60; k++, Vh *= 1.04) { const L = tryL(Vh, cols, W, H, asp, R); if (L) { if (!best || L.Vh < best.Vh) best = L; break; } } });
      return best || tryL(400, 1, W, H, asp, []); };
    const camSet = () => { const p = .07; st.camAt.set(0, Lo.cy, 0); st.camT.set(0, Lo.cy + Lo.d * Math.sin(p), Lo.d * Math.cos(p)); };
    const HOLD = []; const off = G.FZM5.holdPads(S0.pl, (i, d) => { HOLD[i] = d; }, '¡SUBE!');
    const pulso = G.FZ_COMPAS(S0.pl); await sleep(220);
    Lo = layout();

    // ---------- paisaje: sol, montañas en capas, Fuji, mar de nubes, pagoda en un pico, cúmulos y grullas ----------
    // todo el fondo se acomoda con la cámara: cielo arriba, montañas en el horizonte (a media pantalla) y mar de nubes abajo
    const Vh = Lo.Vh, Vw = Lo.Vw, cy = Lo.cy, d0 = Lo.d, onScr = (f, z) => cy + f * Vh * (d0 - z) / d0, wideAt = (z) => Vw * (d0 - z) / d0; // altura para que algo a la distancia z se vea en la fracción f de pantalla
    const seaY = cy - .5 * Vh;
    const sunS = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xfff0c0, transparent: true, depthWrite: false, fog: false })); sunS.scale.setScalar(Vh * 6); sunS.position.set(-wideAt(-300) * .28, onScr(.32, -300), -300); sc.add(sunS);
    const sunC = mesh(new TH.CircleGeometry(Vh * .75, 40), new TH.MeshBasicMaterial({ color: 0xfffbe8, fog: false })); sunC.position.copy(sunS.position).add(new TH.Vector3(0, 0, 1)); sc.add(sunC);
    const par = []; // capas con paralaje: {o, k (velocidad relativa), w (ancho para dar la vuelta)}
    const fjS = (onScr(.13, -260) - seaY) / 17, fj = fuji(fjS); sc.add(fj); par.push({ o: fj, k: .01, x: wideAt(-260) * .16, y: seaY - 2, z: -260 });
    [[0x7286b8, -190, .07, .025, 1], [0x5f8a9e, -150, .03, .045, 2], [0x4f8a70, -118, -.01, .07, 3]].forEach(([c, z, f, k, sd]) => { const h = onScr(f, z) - seaY, w = wideAt(z) * 1.6; for (let j = 0; j < 2; j++) { const r = ridge(w, h, c, sd + j * 7); par.push({ o: r, k, x: (j - .5) * w, y: seaY, z, w: w * 2 }); sc.add(r); } });
    // mar de nubes (muchas bolas instanciadas, más grandes las de lejos)
    const NS = 230, sea = new TH.InstancedMesh(new TH.IcosahedronGeometry(1, 2), new TH.MeshStandardMaterial({ color: 0xf4eefc, roughness: 1, emissive: 0xb3aee0, emissiveIntensity: .3 }), NS); sc.add(sea);
    const seaP = []; for (let k = 0; k < NS; k++) { const z = -8 - Math.pow(Math.random(), 1.3) * 105, w = wideAt(z) * 1.3; seaP.push({ x: rnd(-w / 2, w / 2), w, y: seaY + rnd(-1, .5), z, s: 1.6 + -z * .07 + rnd(0, 1.5), k: clamp(1.1 - (-z) / 110, .12, 1) }); }
    const dm = new TH.Object3D(); const seaUpd = (dist) => seaP.forEach((q, k) => { let x = q.x - dist * q.k; x = ((x + q.w / 2) % q.w + q.w) % q.w - q.w / 2; dm.position.set(x, q.y, q.z); dm.scale.set(q.s * 1.4, q.s * .5, q.s); dm.updateMatrix(); sea.setMatrixAt(k, dm.matrix); });
    // pico con pagoda que sale del mar de nubes
    const pkS = Vh / 13, peak = new TH.Group(); const rock = mesh(new TH.ConeGeometry(7, 16, 9, 3), Mt(0x5b6e58, { flatShading: true, roughness: 1 })); rock.position.y = -4; peak.add(rock);
    for (let k = 0; k < 6; k++) { const pn = G.FZ_PARTS.pine(rnd(.9, 1.3)); pn.position.set(rnd(-2.4, 2.4), 2 + rnd(-.6, .4), rnd(-1, 1.5)); peak.add(pn); }
    const pg = G.FZ_PARTS.pagoda(5); pg.scale.setScalar(.75); pg.position.set(.4, 3.4, 0); peak.add(pg); peak.scale.setScalar(pkS); sc.add(peak); par.push({ o: peak, k: .2, x: wideAt(-80) * .3, y: seaY - 1, z: -80, w: wideAt(-80) * 1.8 });
    // torii grande en otro pico, a lo lejos
    const peak2 = new TH.Group(); const rock2 = mesh(new TH.ConeGeometry(5, 12, 8, 3), Mt(0x6a7a66, { flatShading: true, roughness: 1 })); rock2.position.y = -3; peak2.add(rock2);
    const tg2 = mesh(toriiGeo(false), new TH.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); tg2.scale.setScalar(2.2); tg2.position.set(0, 3.9, 0); peak2.add(tg2); peak2.scale.setScalar(pkS); sc.add(peak2); par.push({ o: peak2, k: .16, x: -wideAt(-95) * .55, y: seaY - 1, z: -95, w: wideAt(-95) * 1.8 });
    // cúmulos arriba, en el cielo
    const cuM = new TH.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0x8a9cc8, emissiveIntensity: .22 }), cuG = [0, 1, 2, 3].map(k => cumulus(rnd(9, 15), rnd(3.2, 5), 11 + k * 17));
    for (let k = 0; k < 10; k++) { const m = new TH.Mesh(cuG[k % 4], cuM), z = rnd(-110, -55), s = rnd(1.1, 2) * Vh / 13; m.scale.setScalar(s); sc.add(m); const w = wideAt(z) * 1.5; par.push({ o: m, k: .05 + .1 * (1 + z / 110), x: rnd(-w / 2, w / 2), y: onScr(rnd(.14, .4), z), z, w }); }
    const cranes = []; for (let k = 0; k < 5; k++) { const c = crane(); c.scale.setScalar(1.3 * Vh / 13); sc.add(c); cranes.push({ o: c, x: -k * 3.2, y: onScr(.3, -40) + (k % 2) * 1.1, z: -40 - k * .8, ph: k * .7, w: wideAt(-40) * 1.3 }); }
    const parUpd = (dist, t) => { par.forEach(q => { let x = q.x - dist * q.k; if (q.w) x = ((x + q.w / 2) % q.w + q.w) % q.w - q.w / 2; q.o.position.set(x, q.y, q.z); });
      cranes.forEach(c => { const x = c.x + t * 2.4 - dist * .1 - c.w * .3; c.o.position.set(((x + c.w / 2) % c.w + c.w) % c.w - c.w / 2, c.y + Math.sin(t * 1.3 + c.ph) * .3, c.z); c.o.userData.flap(t * 6 + c.ph); });
      seaUpd(dist); sea.instanceMatrix.needsUpdate = true; };

    // ---------- jugadores en su nube ----------
    const cGeo = cloudGeo(), cMat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .95, emissive: 0xb8b0ff, emissiveIntensity: .12 });
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); sc.add(g); const cl = new TH.Mesh(cGeo, cMat); cl.castShadow = true; g.add(cl);
      // cinta de su color alrededor de la nube (para saber cuál es la tuya)
      const rib = mesh(new TH.TorusGeometry(.5, .04, 8, 40), Mt(X().COLS[i], { emissive: X().COLS[i], emissiveIntensity: .35 }), 0, .02, 0); rib.scale.set(1.45, 1, .62); rib.rotation.x = Math.PI / 2; g.add(rib);
      const mon = await C.makeMon(S0.pl[i].c, 1.12); mon.position.set(.05, .2, 0); mon.rotation.y = Math.PI / 2 - .6; mon.userData.noFace = true; mon.userData.ride = true; g.add(mon); // va en su nube: no camina ni salta
      const bb = new TH.Box3().setFromObject(mon), alto = bb.max.y - bb.min.y;
      // Sin malla, usar la altura solicitada para mantener el marcador junto a la nube.
      mon.userData.tagY = (Number.isFinite(alto) && alto > 0 ? alto : 1.12) + .45;
      // estela de su color
      const trail = []; for (let k = 0; k < 10; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: X().COLS[i], transparent: true, opacity: .5 * (1 - k / 10), depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.55 - k * .035); sc.add(s); trail.push(s); }
      const c = cpu(S0, i); P.push({ g, cl, mon, trail, hist: [], y: 1, vy: 0, hold: false, pts: 0, combo: 0, best: 0, centered: 0, gold: 0, cpu: c, skill: c ? G.FZ_K(c, 'g', rnd(.68, .8)) : 0, human: S0.pl[i].kind === 'human' }); }
    // ---------- misma secuencia de torii para todos (justo) ----------
    const seq = []; { let s = 7.5, y = 1, k = 0; while (s < 150) { const gold = (st.edicion==='g:toriicielo') ? k%4===3 : k > 2 && Math.random() < .2, mx = Math.min(1.5, .75 + k * .06); let ny = k === 0 ? 1 : gold ? (y > .95 ? .15 : 1.75) : clamp(y + rnd(-mx, mx), .2, 1.7); if (!gold && Math.abs(ny - y) < .35 && k > 0) ny = clamp(y + (Math.random() < .5 ? -.6 : .6), .2, 1.7);
      if (gold && Math.abs(ny - y) > 1.3) s += 1.4; seq.push({ s, y: ny, gold }); y = ny; s += rnd(4.6, 6) - Math.min(1, k * .03); k++; } }
    const tGeo = [toriiGeo(false), toriiGeo(true)], tMat = [new TH.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .02 }), new TH.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .18, emissive: 0x9a6c00, emissiveIntensity: .45 })];
    const gMat = [0, 1].map(k => new TH.MeshStandardMaterial({ map: gakuTex(k), roughness: .5 })), gGeo = new TH.BoxGeometry(.3, .4, .04);
    const gates = []; P.forEach((p, i) => seq.forEach((q, k) => { const o = new TH.Group(), m = new TH.Mesh(tGeo[q.gold ? 1 : 0], tMat[q.gold ? 1 : 0]); m.castShadow = true; o.add(m); const gk = new TH.Mesh(gGeo, gMat[q.gold ? 1 : 0]); gk.position.set(0, 1.45, .07); o.add(gk);
      o.rotation.y = -.42; o.visible = false; sc.add(o); gates.push({ o, i, q, k, done: false, ok: false, wob: 0 }); }));
    // ventana que brilla (siguiente torii), bolitas de luz hacia ella y flecha sube/baja
    const cue = P.map((p, i) => { const hex = X().COLS[i]; const win = new TH.Mesh(new TH.PlaneGeometry(1.42, 1.5), new TH.MeshBasicMaterial({ map: glowTex(hex), transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide, fog: false })); win.position.set(0, .52, 0); win.visible = false;
      const beads = []; if (p.human) for (let k = 0; k < 7; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.34); s.visible = false; sc.add(s); beads.push(s); }
      const chev = new TH.Sprite(new TH.SpriteMaterial({ map: chevTex(hex), transparent: true, depthWrite: false, depthTest: false })); chev.scale.setScalar(.75); chev.renderOrder = 5; chev.visible = false; sc.add(chev);
      // Una única marca móvil por jugador. El diámetro vertical indica el tercio central.
      const diamond = new TH.Mesh(new TH.RingGeometry(.65, 1, 4), new TH.MeshBasicMaterial({ color: 0xffce51, side: TH.DoubleSide, fog: false }));
      diamond.position.z = .06; win.add(diamond);
      return { win, beads, chev, diamond, at: null, origen:new TH.Vector3(), destino:new TH.Vector3() }; });
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const tagOf = (p) => `<b>${p.pts}</b>${p.combo >= 3 ? ` · racha ${p.combo}` : ''}`; P.forEach((p, i) => tg.set(i, tagOf(p)));
    // ayuda en pantalla al empezar (texto, sin emojis)
    const hint = document.createElement('div'); hint.className = 'fz-nube-hint'; hint.innerHTML = '<b>Mantén apretado</b> = sube &nbsp;·&nbsp; <b>suelta</b> = baja<br><small>El rombo central desempata</small>';
    Object.assign(hint.style, { position: 'absolute', left: '50%', transform: 'translateX(-50%)', zIndex: 8, background: 'rgba(20,30,70,.78)', color: '#fff', font: '800 clamp(13px,2vw,20px) system-ui', whiteSpace: 'nowrap', textAlign: 'center', padding: '.4em 1em', borderRadius: '18px', border: '3px solid #fff', pointerEvents: 'none', lineHeight: 1.35, boxShadow: '0 6px 18px #0005', transition: 'opacity .5s' });
    hint.style.top = (Lo.pb.t > 100 ? Lo.pb.t - 6 : 108) + 'px'; document.getElementById('fzov').appendChild(hint);

    let dist = 0, spd = 0, lastAsp = Lo.asp; const W0 = new TH.Vector3();
    const place = (t) => { if (Math.abs((cam.aspect || 1) - lastAsp) > .01) { Lo = layout(); lastAsp = Lo.asp; camSet(); st.camP.copy(st.camT); }
      P.forEach((p, i) => { const L = Lo.lanes[i]; p.g.position.set(L.px, L.y + p.y, L.z); p.g.rotation.z = clamp(p.vy * .07, -.25, .25); p.cl.scale.set(1 + Math.sin(t * 3 + i) * .03, 1 - Math.sin(t * 3 + i) * .03, 1);
        const huella=p.hist.length>=40 ? p.hist.pop() : new TH.Vector3();
        p.hist.unshift(huella.copy(p.g.position)); p.trail.forEach((s, k) => { const h = p.hist[Math.min(p.hist.length - 1, k * 2 + 1)] || p.g.position; s.position.set(h.x - .95 - k * .16 * (spd / 4), h.y - .05, h.z - .05); }); });
      gates.forEach(gt => { const L = Lo.lanes[gt.i], lx = gt.q.s - dist; const vis = lx > L.x0 - L.px - 1.5 && lx < L.x1 - L.px + 1.5; gt.o.visible = vis; if (!vis) return;
        // en 2 columnas, los torii aparecen y desaparecen suavecito en la orilla de su columna
        const e = Lo.cols > 1 ? clamp(Math.min((L.x1 - L.px - lx) / 1.3, (lx - (L.x0 - L.px)) / 1.1), 0, 1) : 1; const bump = gt.wob > 0 ? 1 + Math.sin(gt.wob * 30) * gt.wob * .3 : 1;
        gt.o.scale.setScalar(Math.max(.001, e * e * (3 - 2 * e) * bump * TS)); gt.o.position.set(L.px + lx, L.y + gt.q.y, L.z); }); };
    Lo = layout(); camSet(); st.camP.copy(st.camT); parUpd(0, 0); place(0);
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); setTimeout(() => { hint.style.opacity = '0'; }, 3000);
    await F.runLoop(st, (t, dt) => { ck.set(t); spd = 3.9 + (t - dt / 2) * .055; dist += spd * dt;
      P.forEach((p, i) => { if (!p.cpu) p.hold = !!HOLD[i]; else { const nx = seq.find(q => q.s - dist > -.1); if (nx && p.aim !== nx) { p.aim = nx; const ok = Math.random() < p.skill; p.err = ok ? rnd(-.18, .18) : (nx.y > .95 ? -1 : 1) * rnd(.8, 1.1); /* falla hacia donde sí hay espacio */ } const want = nx ? nx.y + (p.err || 0) : 1; p.hold = p.y + p.vy * .3 < want; }
        p.prevY = p.y;
        // Integrar el frenado de forma exponencial y la altura con la
        // velocidad media, incluso cuando el navegador salta fotogramas.
        const v0=p.vy, drag=-Math.log(.35);
        const impulso=p.hold ? 10 : -7.5;
        p.vy = clamp(v0+(impulso/drag-v0)*(1-Math.exp(-drag*dt)), -3.4, 3.4);
        p.y += (v0+p.vy)*.5*dt; if (p.y < PY0) { p.y = PY0; p.vy = Math.max(0, p.vy) * .3; } if (p.y > PY1) { p.y = PY1; p.vy = Math.min(0, p.vy); } });
      gates.forEach(gt => { gt.wob = Math.max(0, gt.wob - dt * 2.2); if (gt.done) return; const lx = gt.q.s - dist; if (lx > 0) return; gt.done = true; const p = P[gt.i], L = Lo.lanes[gt.i], dy = p.y + (p.y - p.prevY) * lx / Math.max(.0001, spd * dt) - gt.q.y, tol = gt.q.gold ? .45 : .58;
        const at = new TH.Vector3(L.px, L.y + gt.q.y + .7, L.z);
        st.grada?.dar(gt.i,Math.abs(dy)>=tol?'pena':gt.q.gold?'triunfo':'alegria');
        if (Math.abs(dy) < tol) { const centered = Math.abs(dy) < tol / 3;
          const g = gt.q.gold ? (centered ? 4 : 3) : 1; p.pts += g; if (centered) p.centered++; p.combo++; p.best = Math.max(p.best, p.combo); if (gt.q.gold) p.gold++; gt.wob = .6;
          // Portales concéntricos al cruzar el tercio central.
          if (centered) G.FZ_HUELLA?.(st,gt.i,at,'M-14-12Q0-7 14-12L12-6L-12-6ZM-9-3H9V11H6V1H-6V11H-9Z','#fa5833',4,gt.q.gold ? 1.98 : 1.48,0,0);
          if (gt.q.gold) C.sfx.coin(3); else C.tone(988 + Math.min(6, p.combo) * 60, 0, .14, 'sine', .05); st.burst(at, gt.q.gold ? ['#ffd23a', '#fff4b8', '#fff'] : ['#ff9a8a', '#fff', '#ffe08a'], gt.q.gold ? 20 : 10, { spd: 2.6, size: .3 });
          G.FZM5.pop(st, at.clone().add(new TH.Vector3(.4, 2.1, .4)), centered ? '+' + g + (gt.q.gold ? ' ¡Pleno!' : ' ¡Centro!') : gt.q.gold ? '+3 ¡Dorado!' : '+1', gt.q.gold ? '#ffd23a' : '#ffffff'); }
        else { p.combo = 0; gt.wob = .35; C.tone(220, 0, .16, 'triangle', .04, 150); G.FZM5.pop(st, at.clone().add(new TH.Vector3(.2, dy > 0 ? -.6 : 1.4, .3)), dy > 0 ? '¡Muy alto!' : '¡Muy bajo!', '#cfd8ff'); }
        tg.set(gt.i, tagOf(p)); });
      // pistas: ventana del siguiente torii, bolitas de luz y flecha
      P.forEach((p, i) => { const L = Lo.lanes[i], cu = cue[i], nx = gates.find(gt => gt.i === i && !gt.done && gt.q.s - dist < L.x1 - L.px - .4);
        if (!nx) { tg.guia?.(i,null); pulso(i, 'En vuelo', 'espera', 0); cu.win.visible = false; cu.chev.visible = false; cu.beads.forEach(b => { b.visible = false; }); return; }
        if (cu.at !== nx) { nx.o.add(cu.win); cu.at = nx; cu.diamond.scale.setScalar((nx.q.gold ? .45 : .58) / (3 * TS)); }
        // Un solo pronóstico para todos los avisos. La flecha, la senda
        // y el botón antes podían aconsejar direcciones opuestas.
        const lx = nx.q.s - dist;
        // Proyectar el frenado hasta la puerta, limitado al tiempo de
        // reacción. Un toque que aún impulsa hacia arriba cuenta al soltar.
        const margen = Math.min(.25,lx/spd);
        const frenado = p.vy>0 ? -7.5 : 10;
        const hasta = Math.min(margen,Math.abs(p.vy/frenado));
        const desvio = nx.q.y - p.y - (p.vy+.5*frenado*hasta)*hasta;
        cu.diamond.material.color.set(Math.abs(desvio) < (nx.q.gold ? .45 : .58) / 3 ? 0x73ffb4 : 0xffc039);
        const margenCentro=(nx.q.gold ? .45 : .58)/3;
        tg.guia?.(i,.5-desvio*.5,.5-margenCentro*.5,.5+margenCentro*.5);
        const al = Math.abs(desvio) < (nx.q.gold ? .45 : .58); cu.win.visible = true; cu.win.material.opacity = .7 + Math.sin(t * 8) * .25; cu.win.material.color.set(al ? 0x9dffb0 : 0xffffff);
        const from = cu.origen.set(L.px + .5, L.y + p.y + .6, L.z + .2), to = cu.destino.set(L.px + lx, L.y + nx.q.y + .62 * TS, L.z + .2);
        cu.beads.forEach((b, k) => { const u = (k + 1 + ((t * 2.2) % 1)) / (cu.beads.length + 1); b.visible = lx > .8; b.position.lerpVectors(from, to, u); b.material.color.set(al ? 0x8dff9c : 0xfff3b0); b.material.opacity = .9 * Math.sin(u * Math.PI); });
        pulso(i, desvio > .24 ? '¡Sube!' : desvio < -.24 ? 'Suelta' : 'A nivel',
          al ? 'acierto' : 'toca', 1 - lx / (L.x1 - L.px));
        cu.chev.visible = p.human && Math.abs(desvio) > .24 && lx > .3; if (cu.chev.visible) { const up = desvio > 0, b = Math.sin(t * 9) * .1; cu.chev.material.rotation = up ? 0 : Math.PI; cu.chev.position.set(L.px + 1.15, L.y + p.y + .75 + (up ? .25 + b : -.25 - b), L.z + .6); } });
      parUpd(dist, t); place(t); tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); hint.remove(); cue.forEach(cu => { cu.win.visible = false; cu.chev.visible = false; cu.beads.forEach(b => { b.visible = false; }); });
    await C.banner('¡Aterrizamos!', 1000);
    const order = F.rankBy(n, i => ((P[i].pts * 100 + P[i].centered) * 100 + P[i].best) * 100 + P[i].gold); P.forEach((p, i) => tg.set(i, `<b>${p.pts}</b> · Centros ${p.centered}`)); tg.place();
    // Desacelerar hasta quedar en equilibrio. La cámara mira donde
    // quedarán los pies cuando la nube recupere la horizontal.
    const destinos = P.map(p => p.g.position.clone().add(p.mon.position));
    const banco = P.map(p => p.g.rotation.z);
    // Retirar los torii antes de entrar con la cámara entre sus columnas.
    const portales = gates.filter(g => g.o.visible).map(({ o }) => ({ o, escala:o.scale.x }));
    const recoger = k => {
      for (const { o, escala } of portales) {
        o.visible = k < 1;
        o.scale.setScalar(escala * (1-k));
      }
      P.forEach((p,i) => {
        p.g.rotation.z = banco[i] * (1-k);
        p.trail.forEach((s,j) => { s.material.opacity = .5 * (1-j/10) * (1-k); });
      });
    };
    if (order.sc[0] > 0) C.sfx.fan();
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', destinos, recoger, elevacion: .12, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };
})();
