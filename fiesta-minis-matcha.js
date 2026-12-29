// Kotodama: «Ceremonia del Matcha» premium (pedido de Mario, 2026-12-18). Reemplaza a MINI.matcha de fiesta-minis.js.
// El maestro del té es el monje 3D animado del tablero (el que sella el goshuin), no el monje de piezas.
// Salón de té (chashitsu) abierto al jardín en la hora dorada: tokonoma con pergamino y chabana, haces de luz, polvo
// dorado y hojas de arce que caen. Cada puesto tiene utensilios de verdad: furo de bronce con carbón encendido, kama de
// hierro con relieve arare, hishaku de bambú, chawan esmaltado (raku negro, raku rojo, celadón y shino), natsume laqueado,
// chashaku, chasen y un wagashi. Misma mecánica de 4 pasos. Sin emojis en pantalla. Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, T = () => window.THREE, F = () => G.FZM;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const PI = Math.PI;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rx, ry) => { const TH = T(), t = new TH.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rx) { t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(rx, ry || rx); } return t; };
const std = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const mk = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
// ---------- texturas pintadas ----------
// esmalte del chawan: base, escurrimientos desde el borde y motitas (arriba del lienzo = borde de la taza)
const GLAZES = [
  { n: 'raku negro', b: ['#2a211c', '#120d0b'], d: '#6a4528', s: '#c89a5a', in: '#1d1512' },
  { n: 'raku rojo', b: ['#9a4a28', '#5e2814'], d: '#d0844a', s: '#2a1408', in: '#6e3218' },
  { n: 'celadón', b: ['#9cc2ae', '#5f8a76'], d: '#c8e2d2', s: '#3e6252', in: '#8ab49e' },
  { n: 'shino', b: ['#efe4d6', '#d8c4ae'], d: '#e08a4c', s: '#9a5a32', in: '#eadccb' }];
const glazeTex = (Gz, inner) => tex(cv(256, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, inner ? Gz.in : Gz.b[0]); gr.addColorStop(1, inner ? Gz.b[1] : Gz.b[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (!inner) { for (let k = 0; k < 34; k++) { const x = Math.random() * w, L = rnd(.25, .8) * h, wd = rnd(4, 12); const d = g.createLinearGradient(0, 0, 0, L); d.addColorStop(0, Gz.d); d.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = rnd(.25, .6); g.fillStyle = d; g.beginPath(); g.moveTo(x - wd / 2, 0); g.lineTo(x + wd / 2, 0); g.quadraticCurveTo(x + wd * .4, L * .8, x, L); g.quadraticCurveTo(x - wd * .4, L * .8, x - wd / 2, 0); g.fill(); }
    g.globalAlpha = .55; g.fillStyle = Gz.d; g.fillRect(0, 0, w, 7); }
  g.globalAlpha = .5; for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < .5 ? Gz.s : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rnd(.4, 1.4), 0, PI * 2); g.fill(); }
  g.globalAlpha = 1; }));
// espuma del matcha: verde jade con burbujitas
const foamTex = () => tex(cv(256, 256, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c, c, 10, c, c, c); gr.addColorStop(0, '#b6dc74'); gr.addColorStop(.7, '#9fcd5c'); gr.addColorStop(1, '#6f9a36'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  for (let k = 0; k < 900; k++) { const a = Math.random() * PI * 2, r = Math.sqrt(Math.random()) * c * .96, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r, s = rnd(.6, 3.2); g.fillStyle = `rgba(240,255,210,${rnd(.25, .7)})`; g.beginPath(); g.arc(x, y, s, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(70,110,30,.25)'; g.beginPath(); g.arc(x + s * .35, y + s * .35, s * .6, 0, PI * 2); g.fill(); } }));
// hierro con relieve arare (bolitas) del kama
const arareTex = () => tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#2c2b2d'; g.fillRect(0, 0, w, h); for (let y = 10; y < h - 6; y += 11) for (let x = (y / 11 % 2) * 6; x < w; x += 12) { const gr = g.createRadialGradient(x - 1.5, y - 1.5, .5, x, y, 4.5); gr.addColorStop(0, '#77736f'); gr.addColorStop(1, '#232224'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 4.2, 0, PI * 2); g.fill(); }
  g.globalAlpha = .18; for (let k = 0; k < 400; k++) { g.fillStyle = Math.random() < .5 ? '#7a4a2a' : '#000'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.globalAlpha = 1; }));
// tatami del puesto: tejido de junco y orilla (heri) negra con hilo del color del jugador
const matTex = (colr) => tex(cv(256, 216, (g, w, h) => { g.fillStyle = '#c7c088'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? 'rgba(120,110,50,.18)' : 'rgba(255,255,220,.12)'; g.fillRect(0, y, w, 1.5); }
  for (let x = 0; x < w; x += 22) { g.fillStyle = 'rgba(90,80,30,.12)'; g.fillRect(x, 0, 1, h); }
  g.fillStyle = '#16120f'; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16); g.fillStyle = colr; g.fillRect(0, 6, w, 3); g.fillRect(0, h - 9, w, 3); }));
// laca negra con hojas de oro (maki-e) del natsume
const makieTex = () => tex(cv(256, 64, (g, w, h) => { g.fillStyle = '#120a08'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c060'; g.fillStyle = '#d9a83c'; g.lineWidth = 1.5;
  for (let k = 0; k < 7; k++) { const x = k * 37 + 10, y = 22 + (k % 2) * 16; g.beginPath(); g.ellipse(x, y, 9, 4, .6, 0, PI * 2); g.fill(); g.beginPath(); g.moveTo(x - 12, y + 8); g.quadraticCurveTo(x, y - 4, x + 18, y + 10); g.stroke(); } }));
// púas del chasen (rayas con transparencia)
const tinesTex = () => tex(cv(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { g.fillStyle = '#efe2bb'; g.fillRect(x, 0, 2.2, h); g.fillStyle = 'rgba(160,130,70,.6)'; g.fillRect(x + 1.6, 0, .6, h); } }));
// termómetro: frío abajo, caliente arriba, banda dorada en la meta
const thermoTex = () => tex(cv(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#2a5a9a'); gr.addColorStop(.55, '#e8c060'); gr.addColorStop(1, '#c8281e'); g.fillStyle = '#f4ead2'; g.fillRect(0, 0, w, h); g.fillStyle = gr; g.globalAlpha = .35; g.fillRect(8, 8, w - 16, h - 16); g.globalAlpha = 1;
  g.strokeStyle = '#3a281a'; g.lineWidth = 2; for (let k = 0; k <= 10; k++) { const y = h - 12 - k * (h - 24) / 10; g.beginPath(); g.moveTo(6, y); g.lineTo(k % 5 ? 16 : 24, y); g.stroke(); }
  g.fillStyle = '#3a281a'; g.font = 'bold 30px serif'; g.textAlign = 'center'; g.fillText('湯', w / 2 + 6, 34); }));
// estrellas doradas dibujadas (puntuación del maestro)
const starSprite = (n) => { const TH = T(), c = cv(512, 112, (g) => { const st = (cx, cy, R, on) => { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? R * .45 : R, a = -PI / 2 + k * PI / 5; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath();
      if (on) { const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(.5, '#f3c24e'); gr.addColorStop(1, '#b07a18'); g.fillStyle = gr; g.shadowColor = 'rgba(255,200,80,.9)'; g.shadowBlur = 14; } else { g.fillStyle = 'rgba(40,28,20,.55)'; g.shadowBlur = 0; }
      g.fill(); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = on ? '#7a4e10' : 'rgba(255,240,200,.5)'; g.stroke(); };
    for (let k = 0; k < 5; k++) st(56 + k * 100, 56, 42, k < n); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex(c), transparent: true, depthWrite: false, depthTest: false })); s.scale.set(2.9, .64, 1); s.renderOrder = 20; return s; };

// ---------- utensilios ----------
const R0 = .5, BY = .085, BH = R0 * .85; // chawan: radio, alto del pie, hondo (semiesfera aplastada)
const chawan = (TH, Gz) => { const g = new TH.Group();
  const shell = new TH.SphereGeometry(R0, 40, 14, 0, PI * 2, PI / 2, PI / 2);
  const out = mk(shell, std(0xffffff, { map: glazeTex(Gz), roughness: .32, metalness: .05 }), 0, BY + BH, 0); out.scale.y = .85; g.add(out);
  const inn = mk(shell, std(0xffffff, { map: glazeTex(Gz, 1), roughness: .28, side: TH.BackSide }), 0, BY + BH, 0); inn.scale.set(.93, .8, .93); g.add(inn);
  const rim = mk(new TH.TorusGeometry(R0 * .965, .028, 8, 40), std(Gz.d, { roughness: .3 }), 0, BY + BH, 0); rim.rotation.x = PI / 2; g.add(rim);
  g.add(mk(new TH.CylinderGeometry(.2, .23, BY + .02, 24), std(0xb89a78, { roughness: .9 }), 0, (BY + .02) / 2, 0)); return g; };
// radio de la superficie del líquido a cierta altura (0..1 del hondo)
const RI = R0 * .93, DI = RI * .8; // hueco interior: radio y hondo
const liqY = (f) => BY + BH - (1 - f) * DI * .97;
const liqR = (f) => { const u = (1 - f) * DI * .97 / .8; return Math.sqrt(Math.max(0, RI * RI - u * u)) * .985; };
const kama = (TH, ar) => { const g = new TH.Group(), iron = std(0xffffff, { map: ar, roughness: .55, metalness: .55 }), dk = std(0x1c1b1d, { roughness: .5, metalness: .6 }), br = std(0x8a6a3a, { roughness: .35, metalness: .85 });
  const b = mk(new TH.SphereGeometry(.4, 28, 18), iron); b.scale.y = .78; g.add(b);
  const sh = mk(new TH.TorusGeometry(.38, .035, 8, 32), dk, 0, .04, 0); sh.rotation.x = PI / 2; g.add(sh);
  g.add(mk(new TH.CylinderGeometry(.17, .19, .1, 24), dk, 0, .31, 0)); g.add(mk(new TH.CylinderGeometry(.165, .165, .03, 24), br, 0, .37, 0)); g.add(mk(new TH.SphereGeometry(.045, 10, 8), br, 0, .4, 0));
  [-1, 1].forEach(s => { g.add(mk(new TH.SphereGeometry(.05, 8, 6), dk, s * .36, .14, 0)); const ring = mk(new TH.TorusGeometry(.07, .014, 6, 18), br, s * .43, .1, 0); ring.rotation.y = PI / 2; g.add(ring); }); return g; };
const furo = (TH, st) => { const g = new TH.Group(), bz = std(0x6b4b2c, { roughness: .38, metalness: .75 }), dk = std(0x2a1c12, { roughness: .6, metalness: .4 });
  g.add(mk(new TH.CylinderGeometry(.47, .4, .46, 28, 1, true), Object.assign(bz.clone(), { side: 2 }), 0, .27, 0));
  const lip = mk(new TH.TorusGeometry(.47, .035, 8, 30), bz, 0, .5, 0); lip.rotation.x = PI / 2; g.add(lip);
  [0, 2.1, 4.2].forEach(a => g.add(mk(new TH.SphereGeometry(.07, 10, 8), dk, Math.cos(a) * .33, .04, Math.sin(a) * .33)));
  // ventana (mado) al frente: se ve el carbón encendido
  const win = mk(new TH.CircleGeometry(.12, 20), new TH.MeshBasicMaterial({ color: 0xff7a2a }), 0, .26, .43); win.rotation.x = -.12; g.add(win);
  const coal = std(0x1a1210, { emissive: 0xff5a10, emissiveIntensity: .4, roughness: .9 }); const coals = [];
  [[-.12, 0], [.1, .05], [0, -.12]].forEach(([x, z]) => { const c = mk(new TH.CylinderGeometry(.07, .07, .2, 8), coal, x, .44, z); c.rotation.z = PI / 2; c.rotation.y = rnd(0, 3); g.add(c); coals.push(c); });
  { const ash = mk(new TH.CircleGeometry(.42, 24), std(0xbab0a0, { roughness: 1 }), 0, .4, 0); ash.rotation.x = -PI / 2; g.add(ash); }
  const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff8a2a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .5 })); gl.position.set(0, .3, .5); gl.scale.setScalar(.5); g.add(gl);
  g.userData = { win, coal, gl }; return g; };
// Herramientas de primer plano. El origen es el centro de la carga, nunca el del mango.
const mango = (TH, g, bam) => {
  const h = mk(new TH.CylinderGeometry(.054, .067, .99, 12), bam, -.63, 0, 0);
  h.rotation.z = PI / 2; g.add(h);
  const grip = mk(new TH.CylinderGeometry(.075, .075, .32, 12), std(0xbf3924), -.965, 0, 0);
  grip.rotation.z = PI / 2; g.add(grip);
  const oro = std(0xffc541, { emissive: 0x553010 });
  for (const x of [-.81, -1.12]) {
    const ring = mk(new TH.TorusGeometry(.074, .018, 5, 12), oro, x, 0, 0);
    ring.rotation.y = PI / 2; g.add(ring);
  }
};
const hishaku = TH => {
  const g = new TH.Group(), bam = std(0xf3ba60, { side: TH.DoubleSide });
  mango(TH, g, bam);
  g.add(mk(new TH.CylinderGeometry(.24, .21, .32, 24), bam));
  const rim = mk(new TH.TorusGeometry(.24, .025, 6, 24), std(0xffde8a), 0, .16);
  rim.rotation.x = PI / 2; g.add(rim);
  const water = mk(new TH.CircleGeometry(.214, 24), std(0x54daff, { emissive: 0x1173b3 }), 0, .165);
  water.rotation.x = -PI / 2; g.add(water);
  return g;
};
const chashaku = TH => {
  const g = new TH.Group(), bam = std(0xffd37c, { emissive: 0x482305 });
  mango(TH, g, bam);
  const tip = mk(new TH.SphereGeometry(.32, 22, 10), bam);
  tip.scale.set(1, .41, .86); g.add(tip);
  const heap = mk(new TH.SphereGeometry(.26, 18, 10), std(0x99de37, { emissive: 0x356807, roughness: 1 }), 0, .09);
  heap.scale.set(1, .76, .85);
  // El polvo cae en vertical aunque se incline la pala.
  const carga = new TH.Group(); carga.add(g, heap);
  g.rotation.z = .06;
  return { g: carga, pala: g, heap };
};
const natsume = (TH, mt) => { const g = new TH.Group(), lac = std(0xffffff, { map: mt, roughness: .14, metalness: .1 });
  g.add(mk(new TH.CylinderGeometry(.14, .13, .18, 28), lac, 0, .09, 0)); const top = mk(new TH.SphereGeometry(.14, 28, 10, 0, PI * 2, 0, PI / 2), lac, 0, .18, 0); top.scale.y = .35; g.add(top);
  const seam = mk(new TH.TorusGeometry(.141, .006, 4, 32), std(0xe0b84a, { metalness: .9, roughness: .3 }), 0, .14, 0); seam.rotation.x = PI / 2; g.add(seam); return g; };
const chasen = (TH, tt) => { const g = new TH.Group(), bam = std(0xead9a8, { roughness: .6 });
  const t = new TH.Mesh(new TH.CylinderGeometry(.075, .15, .26, 40, 1, true), new TH.MeshStandardMaterial({ map: tt, alphaTest: .45, transparent: false, side: 2, roughness: .7 })); t.position.y = -.08; t.castShadow = true; g.add(t);
  g.add(mk(new TH.CylinderGeometry(.04, .07, .2, 12), bam, 0, -.06, 0)); g.add(mk(new TH.CylinderGeometry(.05, .05, .22, 14), bam, 0, .13, 0));
  g.add(mk(new TH.CylinderGeometry(.052, .052, .03, 14), std(0x2a1a12), 0, .04, 0)); return g; };
const wagashi = (TH) => { const g = new TH.Group(); g.add(mk(new TH.CylinderGeometry(.22, .17, .04, 24), std(0xf0ebe0, { roughness: .3 }), 0, .02, 0));
  const s = mk(new TH.SphereGeometry(.1, 16, 10), std(0xf6a6c0, { roughness: .8 }), 0, .09, 0); s.scale.y = .6; g.add(s);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2, p = mk(new TH.SphereGeometry(.045, 8, 6), std(0xffc4d6, { roughness: .8 }), Math.cos(a) * .06, .12, Math.sin(a) * .06); p.scale.y = .4; g.add(p); }
  g.add(mk(new TH.SphereGeometry(.02, 6, 4), std(0xffd84a), 0, .14, 0)); return g; };

// ---------- salón de té abierto al jardín ----------
const teaRoom = (st, sc, DR) => { const TH = T(), FX2 = G.FZ_FX2, S3 = G.FZ_SCN3, wood = std(0x5a3c24, { roughness: .7 }), dark = std(0x3a281a, { roughness: .7 }), shoji = (w, h) => DR ? DR.shoji(w, h) : std(0xf4ead2);
  // tokonoma: hueco con pilar de madera natural, tarima laqueada, pergamino con brocado y chabana
  sc.add(mk(new TH.BoxGeometry(4.8, 7, .3), std(0xd8c7a4, { roughness: .95 }), 0, 3.5, -4.3)); sc.add(mk(new TH.BoxGeometry(5, .32, 1.1), std(0x2a1610, { roughness: .25, metalness: .1 }), 0, .16, -3.8));
  sc.add(mk(new TH.CylinderGeometry(.17, .19, 7, 10), std(0x8a6a48, { roughness: .8 }), -2.55, 3.5, -3.6)); sc.add(mk(new TH.BoxGeometry(.24, 7, .36), wood, 2.55, 3.5, -3.6)); sc.add(mk(new TH.BoxGeometry(5.4, .3, .4), dark, 0, 5.5, -3.65));
  const scroll = mk(new TH.PlaneGeometry(1.25, 3.3), std(0xffffff, { roughness: .9, map: tex(cv(150, 400, (g, w, h) => { g.fillStyle = '#5a6a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8a24a'; g.fillRect(0, 40, w, 4); g.fillRect(0, h - 64, w, 4);
    g.fillStyle = '#f8f1e0'; g.fillRect(16, 52, w - 32, h - 124); g.fillStyle = '#1a1410'; g.font = 'bold 64px serif'; g.textAlign = 'center'; ['一', '期', '一', '会'].forEach((c, k) => g.fillText(c, w / 2, 118 + k * 66)); g.fillStyle = '#b8241c'; g.fillRect(w / 2 + 14, h - 98, 16, 16); })) }), 0, 3.4, -4.13); sc.add(scroll);
  [5.05, 1.75].forEach(y => { const r = mk(new TH.CylinderGeometry(.045, .045, 1.45, 8), dark, 0, y, -4.1); r.rotation.z = PI / 2; sc.add(r); });
  const vase = mk(new TH.CylinderGeometry(.13, .15, .75, 12), std(0x8a9a4a, { roughness: .6 }), 1.55, .69, -3.9); sc.add(vase); { const vr = mk(new TH.TorusGeometry(.13, .02, 4, 14), std(0x5a6a2a), 1.55, 1.06, -3.9); vr.rotation.x = PI / 2; sc.add(vr); }
  const leaf = std(0x2f6a2a, { roughness: .5 }); [[-.18, 1.3, .3], [.2, 1.45, -.2], [0, 1.6, .1]].forEach(([x, y, r]) => { const l = mk(new TH.SphereGeometry(.12, 8, 6), leaf, 1.55 + x, y, -3.85); l.scale.set(.5, 1.2, .25); l.rotation.z = r; sc.add(l); });
  const cam = mk(new TH.SphereGeometry(.12, 12, 8), std(0xc8141e, { roughness: .45 }), 1.62, 1.5, -3.8); cam.scale.y = .7; sc.add(cam); sc.add(mk(new TH.SphereGeometry(.05, 8, 6), std(0xffd84a, { emissive: 0x553300 }), 1.62, 1.56, -3.72));
  // paredes de shoji y ramma, shoji corridos a las orillas y engawa
  [-1, 1].forEach(sd => { sc.add(mk(new TH.BoxGeometry(3, 7, .3), shoji(3, 7), sd * 13.5, 3.5, -4)); const ram = mk(new TH.BoxGeometry(9.6, 1.5, .22), shoji(9.6, 1.5), sd * 7.2, 6.25, -4); sc.add(ram); sc.add(mk(new TH.BoxGeometry(9.8, .22, .4), dark, sd * 7.2, 5.45, -3.95));
    for (let k = 0; k < 2; k++) sc.add(mk(new TH.BoxGeometry(1.5, 5.3, .08), shoji(1.5, 5.3), sd * (11.1 - k * .12), 2.7, -4.12 - k * .1)); });
  [-12, 12, -7.2, 7.2].forEach(x => sc.add(mk(new TH.BoxGeometry(.24, 7, .36), wood, x, 3.5, -3.9)));
  sc.add(mk(new TH.BoxGeometry(30, .22, 2.2), std(0x8a6440, { roughness: .45 }), 0, .1, -5.2)); for (let k = -14; k <= 14; k += .5) sc.add(mk(new TH.BoxGeometry(.03, .23, 2.2), dark, k, .1, -5.2));
  // jardín: musgo, estanque con piedras, arces, pinos, linterna, tsukubai con bambú y cerca
  const moss = mk(new TH.PlaneGeometry(80, 60), (DR && DR.floorMat(0x5f9a48, 80)) || std(0x5f9a48), 0, -.02, -36.4); moss.rotation.x = -PI / 2; sc.add(moss);
  const pond = mk(new TH.CircleGeometry(4.2, 40), std(0x2a5a6a, { roughness: .05, metalness: .6, emissive: 0x0a2a3a, emissiveIntensity: .5 }), 2.5, .03, -11); pond.rotation.x = -PI / 2; pond.scale.set(1.6, 1, 1); sc.add(pond);
  for (let k = 0; k < 22; k++) { const a = k / 22 * PI * 2, r = mk(new TH.IcosahedronGeometry(rnd(.28, .5), 0), std(0x8f8a80, { flatShading: true }), 2.5 + Math.cos(a) * 4.3 * 1.6, .12, -11 + Math.sin(a) * 4.3); r.scale.y = .6; sc.add(r); }
  [[-1.5, -11.4], [0, -9.6], [1.8, -12.2]].forEach(([x, z]) => { const l = mk(new TH.CircleGeometry(.45, 12), std(0x3f8a3a), 2.5 + x, .05, z); l.rotation.x = -PI / 2; sc.add(l); sc.add(mk(new TH.SphereGeometry(.14, 8, 6), std(0xffb6d0, { emissive: 0x401020 }), 2.5 + x + .15, .12, z)); });
  if (FX2) { const add = (o, x, z, s) => { o.position.set(x, 0, z); o.scale.setScalar(s); sc.add(o); return o; };
    add(FX2.maple(), -6.5, -9, 1.9); add(FX2.maple(), 9.5, -14, 2.2); add(FX2.maple([0xffa21f, 0xe8611c, 0xd8331e]), -12, -15, 2.4); add(FX2.pine(), -2.5, -16, 2); add(FX2.pine(), 13, -8.5, 1.6);
    add(FX2.bush(0x3f8a3a), -4, -7, 1.2); add(FX2.bush(0x4a9a3e), 7.5, -7.5, 1.1); add(FX2.rocks(), -8.5, -6.8, 1.4); if (G.FZ_PARTS) add(G.FZ_PARTS.lanternStone(1.5), -2.2, -8, 1);
    const fence = FX2.B(); for (let x = -26; x <= 26; x += .32) fence.add('cyl', x, .9, -20, .14, 1.8, .14, 0x8a9a4a); [.5, 1.4].forEach(y => fence.add('box', 0, y, -19.9, 52, .07, .07, 0x5a4a2a)); sc.add(fence.mesh({ noise: .08 })); }
  const tsu = mk(new TH.CylinderGeometry(.55, .65, .55, 14), std(0x8a857a, { roughness: .95, flatShading: true }), -5.4, .27, -7.6); sc.add(tsu); const wt = mk(new TH.CircleGeometry(.4, 18), std(0x3a6a7a, { roughness: .05, metalness: .5 }), -5.4, .56, -7.6); wt.rotation.x = -PI / 2; sc.add(wt);
  const kakei = mk(new TH.CylinderGeometry(.06, .06, 1.4, 8), std(0x7a9a4a), -5.4, .95, -8.3); kakei.rotation.x = 1.2; sc.add(kakei);
  // luz de la tarde: haces dorados que entran por el jardín, polvo dorado en el salón y hojas de arce que caen afuera
  if (S3) { try { S3.light(sc, { sunC: '#ffd9a0', sun: 1.15, hemi: .9, sky: '#ffe8c8', ground: '#6a5030' }); } catch (e) { }
    S3.rays(st, sc, { n: 7, dir: [-.45, -1, .55], sx: 11, sz: 6, y: 9, len: [12, 18], w: [1, 2.4], a: .13, col: '#ffe2a0' });
    S3.motes(st, sc, { kind: 'glow', n: 70, box: [0, 2.6, 0, 22, 4.5, 7], size: .05, cols: ['#fff0c0', '#ffd890'], a: .7, sway: .5 });
    S3.motes(st, sc, { kind: 'leaf', n: 90, box: [0, 5, -11, 34, 10, 12], size: .32, cols: ['#e8501c', '#f08a1c', '#d8331e', '#f3b02a'], fall: .5, wind: .25 }); } };

// La consigna permanece junto al reloj y cada bandeja conserva su propio marcador.
// Una misma oscilación para la mano, la zona verde, la CPU y el vertido.
const cucharaMatcha = (t,alcance) => {
  const pasada = Math.floor(t/1.65);
  const u = -Math.cos(t*PI/1.65);
  return { pasada, dx:u*(.56+.44*u*u)*alcance };
};
// La flor se forma por parejas de trazos. El dibujo es propio y se comparte la textura.
const sakuraMatcha = TH => {
  const arte = tex(cv(128,128,g => {
    g.fillStyle = '#fff5b6'; g.beginPath(); g.moveTo(64,121);
    g.bezierCurveTo(17,84,22,15,53,12); g.lineTo(64,28); g.lineTo(75,12);
    g.bezierCurveTo(106,15,111,84,64,121); g.fill();
    g.fillStyle = '#e9ce65'; g.beginPath(); g.moveTo(64,121);
    g.lineTo(55,56); g.lineTo(64,80); g.lineTo(73,56); g.fill();
  }));
  const material = new TH.MeshBasicMaterial({map:arte,transparent:true,depthWrite:false});
  const forma = new TH.PlaneGeometry(.29,.38);
  return bowl => {
    const flor = new TH.Group();
    for (let k = 0; k < 6; k++) {
      const a = k*PI/3, petalo = new TH.Mesh(forma,material);
      petalo.rotation.x = -PI/2; petalo.rotation.z = -a;
      petalo.position.set(.17*Math.sin(a),0,-.17*Math.cos(a));
      petalo.renderOrder = 2; flor.add(petalo);
    }
    flor.visible = false; bowl.add(flor); return flor;
  };
};
const PASOS = [
  ['Calienta hasta 80°', 'Pulsa 10 veces para calentar.', 'Calienta'],
  ['Llena la taza', 'Para en verde. Si te adelantas, prueba una vez más.', 'Parar'],
  ['Dos cucharadas de té', 'Pulsa cuando la cuchara esté sobre la taza.', 'Echar té'],
  ['Bate hasta hacer espuma', 'Alterna 12 veces. Cada par dibuja un pétalo.', '']
];
const total = p => p.sc[0] * .2 + p.sc[1] * .2 + p.sc[2] * .25 + p.sc[3] * .35;
const panel = (st, P, C, anchoPuesto, jugadores) => {
  const layer = document.createElement('div'), v = new (T().Vector3)();
  layer.className = 'mt-guia'; layer.dataset.puestos = P.length;
  layer.innerHTML = `<style>
    .mt-guia{position:absolute;inset:0;z-index:6;pointer-events:none;text-align:center;font:800 clamp(14px,2.25vmin,21px)/1.15 system-ui;color:#fffbee;font-variant-numeric:tabular-nums}
    .mt-paso,.mt-puntos{position:absolute;transform:translateX(-50%);box-sizing:border-box;background:linear-gradient(#22473f,#102b30);border:2px solid #ffe4a0;box-shadow:0 3px 0 #301e19,0 7px 12px #33180f45}
    .mt-paso{display:flex;align-items:center;justify-content:space-between;gap:.6em;top:calc(env(safe-area-inset-top) + 60px);left:50%;width:max-content;max-width:96%;padding:.5em .75em;border-radius:1.1em}
    .mt-paso strong{display:block;color:#ffde83;font-size:1.24em;margin-bottom:.14em}
    .mt-paso b{flex:none;font-size:1.03em;min-width:2.3em;padding:.56em .07em;background:#fff0c6;color:#392636;border-radius:2em}
    .mt-paso b:last-child{background:#0a2328;color:#fff;border:2px solid #a9eac8}
    .mt-puntos{border-color:var(--jug);border-radius:.9em;padding:.26em .52em .44em;width:min(21vw,214px);white-space:nowrap}
    .mt-puntos>div{display:flex;justify-content:space-between;align-items:center;gap:.2em}
    .mt-puntos[data-lado="0"] span::before,.mt-puntos[data-lado="1"] span::before{content:"";display:inline-block;background:#ffe875;width:.96em;height:.78em;margin-right:.24em;clip-path:polygon(0 50%,54% 0,54% 31%,100% 31%,100% 69%,54% 69%,54% 100%)}
    .mt-puntos[data-lado="1"] span::before{transform:rotate(180deg)}
    .mt-puntos b{font-size:.78em;background:var(--jug);padding:.18em .45em;border:1px solid #fff6;border-radius:1em;text-shadow:0 1px 3px #260f05;color:white}
    .mt-puntos i{display:block;position:relative;border-radius:1em;background:#091d25;height:.55em;margin-top:.27em;box-shadow:0 0 0 1px #fff9}
    .mt-puntos i::before{content:"";display:block;height:100%;background:linear-gradient(#fff496,#ff9725);width:var(--valor);border-radius:inherit}
    .mt-objetivo i::before{position:absolute;top:-2px;height:calc(100% + 4px);left:var(--desde);width:var(--ancho);background:#6cef73;box-shadow:0 0 0 1px #102b30}
    .mt-objetivo i::after{content:"";position:absolute;top:50%;left:var(--valor);transform:translate(-50%,-50%);width:.34em;height:1.1em;border-radius:.25em;background:#fff;box-shadow:0 0 0 2px #152437}
    .mt-puntos[data-sellos]::after{content:attr(data-sellos);display:block;color:#ffde83;font-size:.82em;margin:.35em auto 0}
    .mt-agua.mt-objetivo i::before{background:linear-gradient(90deg,#6cef73 33%,#ffdd57 33% 67%,#6cef73 67%)}
    .mt-ya{background:linear-gradient(#257745,#105544);color:#fff8a7;border-color:#f6ffaf}
    .mt-ya i::before{background:#9efa76}
    .mt-guia~.fz-pads .fz-pad.tap{border:4px solid ivory;border-radius:34%;font-size:19px;box-shadow:inset 0 5px 1px #fff4,0 5px 0 #622828,0 8px 10px #27140266;text-shadow:0 2px 3px #200a07aa}
    .mt-guia~.fz-pads img:not(.fz-gl){border-radius:50%;object-fit:cover}
    .mt-guia~.fz-pads .fz-pad2 button{font-family:system-ui;background:#253f43;color:#fff;border-color:#d6d9cf}
    .mt-guia~.fz-pads .mt-luz{background:linear-gradient(#eeffc4,#80eb72)!important;color:#123626!important;border-color:white!important;box-shadow:0 0 0 4px #217944,0 0 22px 7px #fff875!important;text-shadow:none!important}
    .mt-guia~.fz-pads .fz-e-t{top:calc(env(safe-area-inset-top) + 156px)!important}
    @media(orientation:portrait){.mt-puntos{width:min(34.5vw,240px)}}
    @media(max-height:500px){.mt-paso{top:calc(env(safe-area-inset-top) + 35px);font-size:13px;padding:.24em .5em}.mt-puntos{font-size:12px;padding:.2em .45em .32em}
      .mt-guia[data-puestos="2"] .mt-puntos{width:19vw}
      .mt-guia[data-puestos="2"] .mt-puntos:nth-last-child(2){margin-left:-4vw}
      .mt-guia[data-puestos="2"] .mt-puntos:last-child{margin-left:4vw}
      .mt-guia~.fz-pads .fz-e-t{left:23px!important;top:46px!important}
      .mt-guia~.fz-pads .fz-pad.tap{width:102px;height:86px}.mt-guia~.fz-pads .fz-pad.tap img{width:34px;height:34px}
      .mt-guia~.fz-pads .fz-pad2 button{width:60px;height:58px}}
  </style><div class="mt-paso"><b></b><div><strong></strong><span></span></div><b role="timer"></b></div>`;
  const cab = layer.querySelector('.mt-paso'), reloj = cab.lastElementChild;
  document.getElementById('fzov').appendChild(layer);
  const texto = (el, s) => { if (el && el.textContent !== s) el.textContent = s; };
  P.forEach((p, i) => {
    const box = document.createElement('div');
    box.className = 'mt-puntos'; box.style.setProperty('--jug', C.COLS[i]);
    box.innerHTML = `<div><b>${p.cpu ? 'CPU' : 'J' + (i + 1)}</b><span></span></div><i></i>`;
    p.box = box; p.text = box.querySelector('span'); layer.appendChild(box);
    p.plaza=i;
    st.grada?.colocar(i,box.firstElementChild);
    if(st.grada && box.querySelector('img')) box.classList.add('mt-con-cara');
  });
  let pulso;
  const empezar = (k, desde, ancho) => {
    if (k === 1) pulso = G.FZ_COMPAS(jugadores);
    const [titulo, ayuda, accion] = PASOS[k - 1];
    texto(cab.firstChild, k + '/4'); texto(cab.querySelector('strong'), titulo); texto(cab.querySelector('span'), ayuda);
    const botones = [...document.querySelectorAll(k === 4 ? '#fzov .fz-pad2' : '#fzov .fz-pad.tap')];
    P.forEach((p, i) => {
      p.pad = p.cpu ? null : botones.shift();
      p.puesto = i;
      if (k > 1) {
        // Mostrar lo ya ganado sobre 100, con los mismos pesos que el resultado.
        p.box.dataset.sellos = Math.round(total(p)) + ' pts';
      }
      p.label = k === 4 ? null : p.pad?.querySelector('b');
      texto(p.label, accion);
      p.box.classList.toggle('mt-objetivo', !!ancho);
      p.box.classList.toggle('mt-agua', k === 2);
      p.box.style.setProperty('--desde', desde * 100 + '%'); p.box.style.setProperty('--ancho', ancho * 100 + '%');
    });
  };
  const estado = (p, mensaje, valor, { luz = false, listo = false, lado = null, bien = listo } = {}) => {
    st.grada?.fase(p.plaza,listo?(bien?'alegria':'pena'):luz?'atento':'reposo');
    v.copy(p.g.position); v.z += 1.29; v.y += .05; v.project(st.cam);
    const x = 50 + 50 * v.x, y = 50 - 50 * v.y;
    const ub = x.toFixed(2) + '% ' + y.toFixed(2) + '%';
    if (p.ub !== ub) {
      p.ub = ub; p.box.style.left = x + '%'; p.box.style.top = y + '%';
      v.copy(p.g.position); v.z += 1.29; v.y += .05; v.x += anchoPuesto; v.project(st.cam);
      p.box.style.maxWidth = (50 + 50 * v.x - x) * .95 + '%';
    }
    texto(p.text, mensaje);
    const pct = Math.round(valor * 1000) / 10;
    if (pct !== p.pct) { p.pct = pct; p.box.style.setProperty('--valor', pct + '%'); }
    p.box.classList.toggle('mt-ya', luz || bien);
    if (p.label) {
      const accion = paso === 1 ? '¡Toca!' : paso === 2 ? mensaje : luz ? '¡Vierte!' : 'Espera';
      const avance = paso === 3 ? 1 - Math.abs(2 * valor - 1) : valor;
      pulso(p.puesto, listo ? 'Listo' : accion, bien ? 'acierto' : listo ? 'aviso' : luz || paso === 1 ? 'toca' : 'espera', avance);
      p.pad.classList.toggle('mt-luz', luz);
    } else if (lado !== null && p.lado !== lado) {
      p.lado = lado; p.box.dataset.lado = lado;
      p.pad?.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('mt-luz', +b.dataset.s === lado));
    }
  };
  let paso = 0;
  return { estado, inicio(k, desde = 0, ancho = 0) { paso = k; empezar(k, desde, ancho); },
    reloj: t => texto(reloj, Math.ceil(Math.max(0, t) / (st.pace || 1)) + 's'), quitar: () => layer.remove() };
};

MINI.matcha = { n: 'Ceremonia del Matcha', e: '茶', d: 'Calienta con 10 pulsaciones. Para el agua en verde, acierta dos cucharadas y sigue las flechas para batir.', how: () => 'Pulsa para calentar, parar el agua y echar té. Alterna las flechas para batir.', noDress: true,
  run: async (S0) => {
    const C = X(), TH = T(), Fm = F(), { runLoop, pads2, rankBy, floor, slot, grid2, drum } = Fm; const st = S0.st, sc = st.newScene('#f3e2c0', '#f7ecd6', '#fff4e0'); st.setScene(sc); const n = S0.pl.length, W = 3.2;
    const TS = G._mtFast || 1; /* pruebas: G._mtFast acorta los pasos */ const DR = G.FZ_DRESS, fl = floor(sc, 0xc9b78a); if (DR) fl.material = DR.tatami(60, 60);
    if (G.FZ_PAIS) G.FZ_PAIS(st, sc, 'dorada', { birds: true, r: 170, land: [{ k: 'pagoda', a: 30, r: 60 }] }); teaRoom(st, sc, DR);
    const florDeTe = sakuraMatcha(TH);
    const AR = arareTex(), MT = makieTex(), TT = tinesTex(), FT = foamTex(), TM = thermoTex(), P = []; FT.center.set(.5, .5);
    // Separar las esterillas del suelo y de la cornisa de la terraza.
    fl?.position.setY(-.016);
    for (let i = 0; i < n; i++) { const [x, z] = slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g); const Gz = GLAZES[i % 4];
      g.add(mk(new TH.BoxGeometry(2.95, .07, 2.6), [0, 0, std(0xffffff, { map: matTex(C.COLS[i]), roughness: .95 }), 0, 0, 0].map(m => m || std(0x16120f, { roughness: .9 })), 0, .035, 0));
      const fu = furo(TH, st); fu.position.set(-.9, .07, .3); fu.scale.setScalar(.84); g.add(fu); const flame = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff7a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); flame.position.set(0, .5, 0); flame.scale.setScalar(.3); fu.add(flame);
      const kettle = kama(TH, AR); kettle.position.set(0, .82, 0); fu.add(kettle);
      const steam = []; for (let k = 0; k < 5; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(.4); s.position.set(0, .4, 0); kettle.add(s); steam.push(s); }
      const ladle = hishaku(TH); ladle.visible = false; g.add(ladle);
      const bowl = chawan(TH, Gz); bowl.position.set(.52, .07, .57); bowl.scale.setScalar(1.36); g.add(bowl);
      const tea = mk(new TH.CircleGeometry(1, 32), std(0xbfe3f5, { roughness: .15, metalness: .1, transparent: true, opacity: 0 })); tea.rotation.x = -PI / 2; tea.castShadow = false; bowl.add(tea);
      const foam = mk(new TH.CircleGeometry(1, 32), std(0xffffff, { map: FT, roughness: .85, transparent: true, opacity: 0 })); foam.rotation.x = -PI / 2; foam.castShadow = false; bowl.add(foam);
      const line = new TH.Mesh(new TH.TorusGeometry(.494, .024, 6, 36), new TH.MeshBasicMaterial({ color: 0xffd567 }));
      line.rotation.x = PI / 2; line.position.y = BY + BH + .014; line.visible = false; bowl.add(line);
      const stream = new TH.Mesh(new TH.CylinderGeometry(.064, .084, 1, 10), std(0x6cdfff, { emissive: 0x147dce, roughness: .16 }));
      stream.visible = false; g.add(stream);
      const whisk = chasen(TH, TT); whisk.visible = false; whisk.scale.setScalar(1.68); bowl.add(whisk);
      const { g: spoon, pala, heap } = chashaku(TH); spoon.visible = false; g.add(spoon);
      const nat = natsume(TH, MT); nat.position.set(1.15, .07, -.48); nat.scale.setScalar(1.28); g.add(nat);
      const ws = wagashi(TH); ws.position.set(-.1, .07, .85); g.add(ws);
      const gauge = new TH.Group(); gauge.position.set(i%2===0 ? -1.32 : 1.32, .07, -.45); g.add(gauge); gauge.add(mk(new TH.BoxGeometry(.32, 1.72, .08), std(0x4a301c, { roughness: .5 }), 0, .9, 0));
      gauge.add(mk(new TH.PlaneGeometry(.24, 1.6), new TH.MeshStandardMaterial({ map: TM, roughness: .8 }), 0, .9, .045)); gauge.add(mk(new TH.SphereGeometry(.07, 12, 8), std(0xc8281e, { emissive: 0x6a0a0a }), 0, .1, .07));
      const gz = mk(new TH.BoxGeometry(.3, .16, .1), std(0xf3c24e, { emissive: 0x7a5010, metalness: .6, roughness: .3, transparent: true, opacity: .75 }), 0, .1 + 1.5 * .8, .05); gauge.add(gz);
      const fill = mk(new TH.BoxGeometry(.05, 1, .05), std(0xff3a2a, { emissive: 0xaa1408 }), 0, .1, .08); fill.scale.y = .01; gauge.add(fill); gauge.visible = false;
      const mon = await C.makeMon(S0.pl[i].c, 1.32); mon.position.set(-.65, .07, -.92); mon.rotation.y = 0; g.add(mon);
      const cpu = G.FZ_CPU(S0.pl[i]);
      P.push({ g, flor:florDeTe(bowl), fu, flame, kettle, steam, ladle, bowl, tea, foam, line, stream, whisk, spoon, pala, heap, gauge, fill, mon,
        sc: [0, 0, 0, 0], cpu, heat: 0, water: 0, stop: false, scoops: 0, strokes: 0, cool: 0, f: 0 });
    }
    // el maestro del té: el monje 3D animado del tablero (si no carga, el de piezas)
    const jz = grid2(st, n) ? -3.35 : -2.9; let judge = null;
    try { const m = await C.makeMon({ pj: 'monje', nick: 'Monje' }, 2.15); if (m && m.userData.pj === 'monje') judge = m; } catch (e) { }
    if (!judge) judge = G.FZ_MONK(); judge.userData.noFace = true; judge.position.set(0, 0, jz); sc.add(judge);
    const jact = (a) => judge.userData.act && judge.userData.act(a);
    if (grid2(st,n)) {
      const atras = G.FZ_TERRACE.back(P.map(p => p.g));
      G.FZ_TERRACE(sc,atras,{yb:2,lamps:false});
      for (const g of atras) g.position.y += .086;
      judge.position.y = 2.08;
    }
    const dos = grid2(st,n);
    let aspecto;
    const view = () => {
      aspecto = st.cam.aspect;
      const cols = dos ? 2 : n;
      const ancho = (cols - 1) * W / 2 + 1.55;
      const borde = S0.pl.filter(p => p.kind === 'human').length > 2 ? 1.32 : 1;
      G.FZ_FIT(st, new TH.Vector3(0, dos ? 1.66 : .91, dos ? .18 : -.12),
        dos ? 5.4 : 6.15, dos ? 4.1 : 3.55, ancho * .91 * borde, dos ? 2.5 : .53);
    };
    view(); st.camP.copy(st.camT);
    // El maestro espera junto al biombo hasta la cata en pantallas muy bajas.
    if (innerHeight <= 500) judge.visible = false;
    // superficie del líquido según qué tan llena está la taza
    const level = (p, f) => { p.f = f; const r = liqR(f), y = liqY(f); p.tea.scale.setScalar(r); p.tea.position.y = y; p.foam.scale.setScalar(r * .995); p.foam.position.y = y + .006; };
    P.forEach(p => level(p, .02));
    // La misma posición que se ve en el medidor decide el acierto. Una cucharada por pasada.
    const hud = panel(st, P, C, W, S0.pl), minAgua = .6, maxAgua = .8, alcance = .76, margen = .37;
    const verde = p => p.water >= minAgua && p.water <= maxAgua;
    const encima = p => Math.abs(p.spoon.position.x - p.bowl.position.x) <= margen;
    const azul = new TH.Color(0x69ceff), jade = new TH.Color(0x64a530);
    const borde = (p, ya) => p.line.material.color.set(ya ? 0xa2ff62 : 0xffdc74);
    let phase = 0;
    const input = (i, lado) => {
      const p = P[i];
      if (phase === 1 && p.heat < 10) {
        p.heat++; p.flame.scale.setScalar(.52 + p.heat * .044); p.mon.userData.hitK = .3;
        if (!p.cpu) C.tone(360 + p.heat * 38, 0, .075, 'sine', .06);
      } else if (phase === 2 && !p.stop && p.water > 0) {
        // Una corrección por taza. El chorro se corta un instante y vuelve sin saltar de nivel.
        if (p.reanuda > 0) return;
        if (p.water < minAgua && !p.segunda) {
          p.segunda = true; p.reanuda = .38; p.stream.visible = false;
          if (!p.cpu) C.tone(345, 0, .13, 'sine', .045, 515);
          return;
        }
        p.stop = true; p.stream.visible = false;
        if (!p.cpu) verde(p) ? C.sfx.coin(1) : C.sfx.hit();
      } else if (phase === 3 && p.scoops < 2 && !p.cool) {
        if (p.recogida === p.vuelta) return;
        const bien = encima(p);
        p.cool = bien ? .56 : .23; p.acierto = bien;
        if (!bien) { if (!p.cpu) C.tone(265, 0, .1, 'sine', .08); return; }
        p.recogida = p.vuelta; p.scoops++; p.mon.userData.hitK = .4;
        if (!p.cpu) C.sfx.coin(1);
      } else if (phase === 4 && p.strokes < 12 && lado === p.strokes % 2) {
        p.strokes++; p.ladoBatido = lado ? 1 : -1; p.impulso = 1;
        p.mon.userData.hitK = .27;
        if (!p.cpu && K.noise && C.ac()) K.noise(0, .065, .055, 2200);
      }
    };
    let off;
    const paso = async (k, segundos, actualizar, completo, puntuar, desde, ancho) => {
      const [titulo, ayuda] = PASOS[k - 1];
      hud.inicio(k, desde, ancho); hud.reloj(segundos * TS);
      P.forEach((p, i) => actualizar(p, i, 0, 0));
      await C.banner(`<b>${k}. ${titulo}</b><small>${ayuda}</small>`, 1850);
      await (k > 1 && G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown());
      phase = k;
      await runLoop(st, (t, dt) => {
        if (aspecto !== st.cam.aspect) view();
        hud.reloj(segundos * TS - t);
        P.forEach((p, i) => actualizar(p, i, t / TS, dt / TS));
        return t >= segundos * TS || P.every(completo);
      });
      phase = 0;
      P.forEach(p => { p.sc[k - 1] = Math.round(puntuar(p)); });
      await sleep(650);
    };

    const preparar = async () => {
      off = C.pads(S0.pl, 'tap', i => input(i));
      // 1. No hay enfriamiento entre toques. A los 80° se apaga solo.
      jact('bow');
      P.forEach(p => { p.gauge.visible = true; p.intervalo = G.FZ_K(p.cpu, 'f', rnd(1.8, 2.8)); });
      await paso(1, 6, (p, i, t, dt) => {
        if (p.cpu && t * p.intervalo >= p.heat + 1) input(i);
        const h = .2 + p.heat * .06, u = p.fu.userData;
        p.fill.scale.y = h * 1.5; p.fill.position.y = .1 + h * .75;
        p.flame.scale.setScalar(Math.max(.3, p.flame.scale.x * Math.pow(.4, dt)));
        u.coal.emissiveIntensity = .35 + h * 2.2 + Math.sin(t * 9 + p.g.position.x) * .15;
        u.gl.material.opacity = .25 + h * .7; u.gl.scale.setScalar(.4 + h * .5);
        p.steam.forEach((s, k) => {
          const q = (t * .8 + k / 5) % 1;
          s.position.set(Math.sin(q * 5 + k) * .08, .4 + q * 1.3, 0);
          s.scale.setScalar(.25 + q * .5); s.material.opacity = h * .55 * (1 - q);
        });
        hud.estado(p, p.heat === 10 ? '80° · Listo' : p.heat + '/10 · ' + Math.round(h * 100) + '°', p.heat / 10, { listo: p.heat === 10 });
      }, p => p.heat === 10, p => p.heat * 10);

      // 2. El borde del cuenco se enciende al entrar la aguja en la zona de parada.
      P.forEach(p => {
        p.gauge.visible = false; p.line.visible = p.ladle.visible = true;
        p.ladle.position.set(.79, 1.46, .57); p.ladle.rotation.y = PI; p.tea.material.color.copy(azul);
        p.meta = .7 + G.FZ_K(p.cpu, 'e', rnd(-.2, .2));
      });
      await paso(2, 5.45, (p, i, tiempo, dt) => {
        if (!p.stop) {
          // Verter en dos tiempos. El chorro se afina al entrar en verde.
          // Se conservan los 4,3 s del paso y la misma curva para el mando y la CPU.
          const pausa = Math.min(dt, p.reanuda || 0);
          p.reanuda = (p.reanuda || 0) - pausa;
          p.demora = (p.demora || 0) + pausa;
          const t = tiempo - p.demora;
          const u = Math.max(0, Math.min(1, (t - .42) / ((st.edicion==='g:matcha') ? 3.38 : 4.3)));
          p.water = u < .53 ? u * minAgua / .53 : u < .83 ?
            minAgua + (u - .53) * (maxAgua - minAgua) / .30 : maxAgua + (u - .83) * (1 - maxAgua) / .17;
          if (p.cpu && p.water >= p.meta && !p.reanuda) input(i);
          if (p.water === 1) p.stop = true;
        }
        const ya = verde(p), ideal = Math.abs(p.water-.7) < 1/30;
        if (ya && !p.avisoAgua) {
          // La flor se abre al entrar en la franja de agua válida.
          G.FZ_HUELLA?.(st,i,p.bowl,'M0 11Q-18 2-8-13L0-8L8-13Q18 2 0 11Z','#47d38e',5,1.68,.5);
          p.avisoAgua = true; if (!p.cpu) C.tone(780,0,.1,'sine',.046,950);
        }
        p.ladle.rotation.z = p.stop || p.reanuda ? Math.min(0, p.ladle.rotation.z + dt * 4) : -Math.min(.86, tiempo * 2);
        p.ladle.visible = !p.stop || p.ladle.rotation.z < 0;
        level(p, Math.max(.02, p.water));
        p.tea.material.opacity = Math.min(.95, p.water * 5);
        p.stream.visible = !p.stop && !p.reanuda && p.water > 0;
        if (p.stream.visible) {
          p.stream.scale.x = p.stream.scale.z = ya ? .72 : 1;
          const top = 1.39, bot = p.bowl.position.y + liqY(p.f) * p.bowl.scale.y;
          p.stream.scale.y = top - bot; p.stream.position.set(p.bowl.position.x, (top + bot) / 2, p.bowl.position.z);
        }
        borde(p, ya);
        if (ideal) p.line.material.color.set(0xffc629);
        const msg = p.reanuda ? '¡Otra vez!' : p.stop ? (ideal ? '¡Ideal!' : ya ? '¡Muy bien!' : p.water < minAgua ? 'Falta agua' : 'Demasiada') : (ideal ? '¡Ahora!' : ya ? '¡Para!' : p.water < minAgua ? (p.water > .47 ? 'Casi' : 'Espera') : '¡Tarde!');
        hud.estado(p, msg, p.water, { luz: ya && !p.stop, listo: p.stop, bien: ya });
      }, p => p.stop, p => {
        const distancia = Math.abs(p.water - .7);
        return Math.max(0, 100 - 100 * distancia - 300 * Math.max(0, distancia - .1));
      }, minAgua, maxAgua - minAgua);
      P.forEach(p => {
        p.ladle.visible = p.stream.visible = false; p.spoon.visible = true;
        // Incluso una taza fallida recibe la base necesaria para los pasos siguientes.
        level(p, Math.min(.87, Math.max(.53, p.water))); p.tea.material.opacity = .96;
      });

      // 3. La cuchara se inclina, descarga el té y se recarga. Se puede volver a intentar.
      const radio = margen / (2 * alcance);
      await paso(3, 8, (p, i, t, dt) => {
        const {pasada, dx} = cucharaMatcha((st.edicion==='g:matcha') ? t*.84 : t,alcance);
        p.vuelta = pasada;
        p.cool = Math.max(0, p.cool - dt);
        if (!p.cool || !p.acierto) p.spoon.position.x = p.bowl.position.x + dx;
        p.spoon.position.y = 1.13; p.spoon.position.z = p.bowl.position.z + .1;
        const ya = encima(p) && !p.cool && p.scoops < 2 && p.recogida !== pasada;
        if (ya && p.avisoCuchara !== pasada && !p.cpu) {
          p.avisoCuchara = pasada; C.tone(640,0,.09,'sine',.04,815);
        }
        if (p.cpu && ya && p.pasada !== pasada) {
          p.pasada = pasada;
          p.pulsar = Math.random() < G.FZ_P(p.cpu,.6) ?
            t + G.FZ_K(p.cpu,'e',rnd(.12,.36)) : Infinity;
        }
        if (p.cpu && ya && p.pulsar <= t) { p.pulsar = Infinity; input(i); }
        const carga = p.acierto && p.cool > 0, caida = carga ? 1 - p.cool / .56 : 0;
        // El montículo se eleva justo encima del bol. El mango mantiene su trayectoria.
        const centro=Math.max(0,1-Math.abs(p.spoon.position.x-p.bowl.position.x)/margen);
        p.relieve=(p.relieve||0)+((carga ? 0 : centro)-(p.relieve||0))*(1-Math.exp(-dt*22));
        if (carga) {
          const destino = p.bowl.position.x + dx * Math.max(0, 3 * caida - 2);
          p.spoon.position.x += (destino - p.spoon.position.x) * Math.min(1, dt * 24);
        }
        p.pala.rotation.x = Math.sin(caida * PI) * 1.78;
        p.heap.visible = caida < .68;
        p.heap.position.y = .09 + .07*p.relieve - caida * caida * 1.6; p.heap.position.z = caida * .22;
        const size = Math.max(.1, 1 - caida * caida * 1.45) + .36*p.relieve; p.heap.scale.set(size, .76 * size, .85 * size);
        p.spoon.visible = p.scoops < 2 || carga;
        p.tea.material.color.lerp(p.scoops ? jade : azul, Math.min(1, dt * 4));
        borde(p, ya || carga);
        const cuenta = p.scoops + '/2';
        hud.estado(p, (p.scoops === 2 ? 'Listo ' : carga ? '¡Bien! ' : p.cool ? 'Otra vez ' : ya ? '¡Ya! ' : 'Espera ') + cuenta,
          (p.spoon.position.x - p.bowl.position.x) / (2 * alcance) + .5, { luz: ya, listo: p.scoops === 2 });
      }, p => p.scoops === 2 && !p.cool, p => p.scoops * 50, .5 - radio, radio * 2);

      // 4. La siguiente flecha espera al jugador. Pulsar el lado equivocado no consume el acierto.
      off(); off = null; off = pads2(S0.pl, input, ['◀︎', '▶︎']);
      await Promise.resolve(); // fiesta-edges invierte los lados de quien está arriba.
      P.forEach(p => {
        p.line.visible = p.spoon.visible = false; p.whisk.visible = true;
        p.whisk.position.set(0, liqY(p.f) + .28, 0); p.tea.material.color.copy(jade);
        p.intervalo = G.FZ_K(p.cpu, 'f', rnd(1.22, 1.95));
      });
      await paso(4, 7, (p, i, t, dt) => {
        if (p.cpu && t * p.intervalo >= p.strokes + 1) input(i, p.strokes % 2);
        // El batidor atraviesa el cuenco en lugar de saltar de lado.
        const amplitud = (p.impulso || 0) * (p.ladoBatido || 0);
        const suavidad = 1 - Math.exp(-dt * 28);
        p.whisk.position.x += (amplitud * .18 - p.whisk.position.x) * suavidad;
        p.whisk.rotation.z += (-amplitud * .4 - p.whisk.rotation.z) * suavidad;
        p.impulso = (p.impulso || 0) * Math.exp(-dt * 3.5);
        p.whisk.rotation.y += dt * 4;
        const f = p.strokes / 12, listo = p.strokes === 12;
        p.foam.material.opacity = f;
        p.foam.rotation.z = t*.3 + amplitud*.12;
        p.flor.visible = p.strokes > 0;
        p.flor.position.y = p.tea.position.y + .015 + f*.03;
        p.flor.rotation.y = amplitud*.08;
        p.flor.children.forEach((petalo,k) => {
          const nivel = Math.min(1, Math.max(0, (p.strokes - 2*k)/2));
          petalo.visible = nivel > 0;
          petalo.scale.setScalar(nivel * (1 + .12*(p.impulso || 0)));
        });
        p.foam.position.y = p.tea.position.y + .006 + f * .03;
        hud.estado(p, listo ? '¡Listo!' : p.strokes + '/12', f, { listo, lado: listo ? -1 : p.strokes % 2 });
      }, p => p.strokes === 12, p => p.strokes * 100 / 12);
    };
    // También al interrumpir una fase, liberar las teclas y la guía para
    // que nunca reaparezcan encima del tablero o del siguiente juego.
    try { await preparar(); }
    finally {
      phase = 0;
      hud.quitar(); off?.();
      P.forEach(p => p.whisk.visible = false);
    }
    // el maestro camina a cada puesto, levanta la taza, la prueba con una reverencia y da su calificación
    judge.visible = true; await C.banner('<b>El maestro del té prueba cada taza…</b>', 1200); const tot = P.map(total);
    const walk = async (to, ms) => { const from = judge.position.clone(), a = Math.atan2(to.x - from.x, to.z - from.z); if (from.distanceTo(to) > .2) { const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(a - r0), Math.cos(a - r0)) * k; }); }
      await st.tween(ms, (k) => judge.position.lerpVectors(from, to, k)); };
    const stars = [], post = st.post; st.post = null; // el guardián de encuadre alejaría los acercamientos
    try {
    for (let i = 0; i < n; i++) { const p = P[i], to = p.g.position.clone().add(new TH.Vector3(1.05, 0, -1.2)); stars.forEach(s => s.visible = false); await walk(to, 750); // ritmo: antes 1.1 s por puesto
      G.FZ_FIT(st,to.clone().add(new TH.Vector3(-.83,1.15,.7)),4.5,1.8,1.88,1.5); const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(-r0), Math.cos(-r0)) * k; });
      const b0 = p.bowl.position.clone(), b1 = new TH.Vector3(1.05, 1.05, -.72); await st.tween(380, (k) => { p.bowl.position.lerpVectors(b0, b1, k); p.bowl.rotation.x = -k * .35; });
      jact('bow'); await sleep(600); await st.tween(320, (k) => { p.bowl.position.lerpVectors(b1, b0, k); p.bowl.rotation.x = -(1 - k) * .35; });
      const ns = Math.max(1, Math.min(5, Math.round(tot[i] / 20))), s = starSprite(ns); s.position.copy(to).add(new TH.Vector3(-.4, 2.45, .6)); sc.add(s); stars.push(s); drum(400); await sleep(400); C.sfx.hit(); if (ns >= 4) { C.sfx.fan(); st.burst(s.position.clone(), ['#ffe08a', '#fff4c0'], 24, { spd: 2, size: .2, g: 1 }); } p.mon.userData.hitK = 1; await sleep(450); }
    const ord = rankBy(n, i => Math.round(tot[i] * 100)), oro = Fm.primeros(ord);
    const centro = new TH.Vector3();
    oro.forEach(i => centro.add(P[i].g.position));
    centro.divideScalar(oro.length);
    st.toma?.preparar?.(2000);
    await walk(centro.add(new TH.Vector3(1.05, 0, -1.3)), 650); { const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(-r0), Math.cos(-r0)) * k; }); }
    const ns=Math.max(1,Math.min(5,Math.round(tot[oro[0]]/20)));
    st.toma?.destacar?.(oro.length>1?'¡Tazas gemelas!':'La taza favorita',
      ns+' de 5 estrellas',oro.length>1?null:judge.position.clone().setY(1.4),7);
    stars.forEach(s => s.visible = true); jact('cheer'); view(); await sleep(1000); return ord;
    } finally { st.post = post; }
  } };
})();
