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
const dot = (c) => `<i style="display:inline-block;width:.62em;height:.62em;border-radius:50%;margin:0 .12em;vertical-align:middle;background:${c};box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)"></i>`;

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
const hishaku = (TH) => { const g = new TH.Group(), bam = std(0xd8c08a, { roughness: .6 });
  const h = mk(new TH.CylinderGeometry(.016, .016, .95, 8), bam, .45, 0, 0); h.rotation.z = PI / 2; g.add(h);
  const cup = mk(new TH.CylinderGeometry(.075, .07, .1, 16, 1, true), Object.assign(bam.clone(), { side: 2 }), 0, 0, 0); g.add(cup); { const bt = mk(new TH.CircleGeometry(.07, 16), bam, 0, -.05, 0); bt.rotation.x = -PI / 2; g.add(bt); }
  const nd = mk(new TH.TorusGeometry(.018, .006, 4, 10), std(0x9a7a44), .6, 0, 0); nd.rotation.y = PI / 2; g.add(nd); return g; };
const chashaku = (TH) => { const g = new TH.Group(), bam = std(0xd9b77a, { roughness: .55 });
  g.add(mk(new TH.BoxGeometry(.86, .018, .06), bam)); g.add(mk(new TH.BoxGeometry(.03, .024, .066), std(0x9a7240), .06, 0, 0));
  const tip = mk(new TH.BoxGeometry(.1, .014, .062), bam, -.46, .02, 0); tip.rotation.z = -.45; g.add(tip); return g; };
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

MINI.matcha = { n: 'Ceremonia del Matcha', e: '🍵', d: 'Cuatro pasos: calienta el agua, viértela hasta la línea, echa dos cucharadas de matcha y bate alternando los lados al compás o a toda velocidad. El maestro del té prueba cada taza y elige al ganador.', how: (i, pl) => 'Toca · ◀ ▶ para batir', noDress: true,
  run: async (S0) => {
    const C = X(), TH = T(), Fm = F(), { runLoop, clock, tags, pads2, rankBy, floor, slot, camFor, grid2, drum } = Fm; const st = S0.st, sc = st.newScene('#f3e2c0', '#f7ecd6', '#fff4e0'); st.setScene(sc); const n = S0.pl.length, W = 3.2;
    const TS = G._mtFast || 1; /* pruebas: G._mtFast acorta los pasos */ const DR = G.FZ_DRESS, fl = floor(sc, 0xc9b78a); if (DR) fl.material = DR.tatami(60, 60);
    if (G.FZ_PAIS) G.FZ_PAIS(st, sc, 'dorada', { birds: true, r: 170, land: [{ k: 'pagoda', a: 30, r: 60 }] }); teaRoom(st, sc, DR);
    const AR = arareTex(), MT = makieTex(), TT = tinesTex(), FT = foamTex(), TM = thermoTex(), P = []; FT.center.set(.5, .5);
    for (let i = 0; i < n; i++) { const [x, z] = slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g); const Gz = GLAZES[i % 4];
      g.add(mk(new TH.BoxGeometry(2.95, .07, 2.6), [0, 0, std(0xffffff, { map: matTex(C.COLS[i]), roughness: .95 }), 0, 0, 0].map(m => m || std(0x16120f, { roughness: .9 })), 0, .035, 0));
      const fu = furo(TH, st); fu.position.set(-.9, .07, .3); fu.scale.setScalar(.84); g.add(fu); const flame = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff7a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); flame.position.set(0, .5, 0); flame.scale.setScalar(.3); fu.add(flame);
      const kettle = kama(TH, AR); kettle.position.set(0, .82, 0); fu.add(kettle);
      const steam = []; for (let k = 0; k < 5; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(.4); s.position.set(0, .4, 0); kettle.add(s); steam.push(s); }
      const ladle = hishaku(TH); ladle.position.set(-.38, .6, .3); ladle.rotation.set(0, .5, .5); fu.add(ladle);
      const bowl = chawan(TH, Gz); bowl.position.set(.62, .07, .45); bowl.scale.setScalar(.92); g.add(bowl);
      const tea = mk(new TH.CircleGeometry(1, 32), std(0xbfe3f5, { roughness: .15, metalness: .1, transparent: true, opacity: 0 })); tea.rotation.x = -PI / 2; tea.castShadow = false; bowl.add(tea);
      const foam = mk(new TH.CircleGeometry(1, 32), std(0xffffff, { map: FT, roughness: .85, transparent: true, opacity: 0 })); foam.rotation.x = -PI / 2; foam.castShadow = false; bowl.add(foam);
      const line = new TH.Mesh(new TH.TorusGeometry(liqR(.72), .012, 4, 40), new TH.MeshBasicMaterial({ color: 0xffe08a })); line.rotation.x = PI / 2; line.position.y = liqY(.72); line.visible = false; bowl.add(line);
      const stream = new TH.Mesh(new TH.CylinderGeometry(.016, .022, 1, 8), new TH.MeshStandardMaterial({ color: 0xcfeefa, transparent: true, opacity: .75, roughness: .05, emissive: 0x2a4a5a })); stream.visible = false; g.add(stream);
      const whisk = chasen(TH, TT); whisk.position.set(.72, .25, .5); bowl.add(whisk); const wRest = whisk.position.clone();
      const spoon = new TH.Group(); spoon.position.set(.62, 1.1, .45); spoon.visible = false; g.add(spoon); const sk = chashaku(TH); spoon.add(sk); const heap = mk(new TH.SphereGeometry(.07, 10, 6), std(0x7fc24a, { roughness: 1 }), -.44, .05, 0); heap.scale.y = .6; spoon.add(heap);
      const nat = natsume(TH, MT); nat.position.set(1.15, .07, -.35); g.add(nat); const rest = chashaku(TH); rest.position.set(1.25, .3, -.5); rest.rotation.y = .4; nat.add(rest); rest.position.set(0, .23, 0);
      const ws = wagashi(TH); ws.position.set(-.1, .07, .85); g.add(ws);
      const gauge = new TH.Group(); gauge.position.set(-1.32, .07, -.45); g.add(gauge); gauge.add(mk(new TH.BoxGeometry(.32, 1.72, .08), std(0x4a301c, { roughness: .5 }), 0, .9, 0));
      gauge.add(mk(new TH.PlaneGeometry(.24, 1.6), new TH.MeshStandardMaterial({ map: TM, roughness: .8 }), 0, .9, .045)); gauge.add(mk(new TH.SphereGeometry(.07, 12, 8), std(0xc8281e, { emissive: 0x6a0a0a }), 0, .1, .07));
      const gz = mk(new TH.BoxGeometry(.3, .16, .1), std(0xf3c24e, { emissive: 0x7a5010, metalness: .6, roughness: .3, transparent: true, opacity: .75 }), 0, .1 + 1.5 * .8, .05); gauge.add(gz);
      const fill = mk(new TH.BoxGeometry(.05, 1, .05), std(0xff3a2a, { emissive: 0xaa1408 }), 0, .1, .08); fill.scale.y = .01; gauge.add(fill); gauge.visible = false;
      const mon = await C.makeMon(S0.pl[i].c, 1.32); mon.position.set(-.16, .07, -.8); mon.rotation.y = 0; g.add(mon);
      P.push({ g, fu, flame, kettle, steam, ladle, bowl, tea, foam, line, stream, whisk, wRest, spoon, heap, rest, gauge, fill, mon, sc: [0, 0, 0, 0], cpu: G.FZ_CPU(S0.pl[i]), heat: 0, water: 0, stop: false, scoops: 0, tries: 0, strokes: 0, pulses: 0, beatHit: -1, last: -1, acc: 0, f: 0 }); }
    // el maestro del té: el monje 3D animado del tablero (si no carga, el de piezas)
    const jz = grid2(st, n) ? -3.35 : -2.9; let judge = null;
    try { const m = await C.makeMon({ pj: 'monje', nick: 'Monje' }, 2.15); if (m && m.userData.pj === 'monje') judge = m; } catch (e) { }
    if (!judge) judge = G.FZ_MONK(); judge.userData.noFace = true; judge.position.set(0, 0, jz); sc.add(judge);
    const jact = (a) => judge.userData.act && judge.userData.act(a);
    if (grid2(st, n)) { G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2 }); judge.position.y = 2.08; } // en vertical el monje espera arriba de la terraza
    const cvm = camFor(st, n, W, 2.6); const view = () => grid2(st, n) ? st.look(new TH.Vector3(0, 1.8, .4), cvm.d, cvm.h + 2.8) : G.FZ_FIT(st, new TH.Vector3(0, 1.3, -.3), 6.5, .4, (n - 1) / 2 * W + 1.6, 1.2); view(); st.camP.copy(st.camT);
    // superficie del líquido según qué tan llena está la taza
    const level = (p, f) => { p.f = f; const r = liqR(f), y = liqY(f); p.tea.scale.setScalar(r); p.tea.position.y = y; p.foam.scale.setScalar(r * .995); p.foam.position.y = y + .006; };
    P.forEach(p => level(p, .02));
    // Dos caminos a la misma espuma. Doce pulsos de catorce o la velocidad original.
    let phase = 0, beat = 0;
    const foamLevel = p => Math.min(1, Math.max(p.strokes / 80, p.pulses / 12));
    const tg = tags(st, P.map(p => p.bowl), 'sm'); P.forEach(p => p.bowl.userData.tagY = 1.35);
    const input = (i, s) => { const p = P[i];
      if (phase === 1) { p.heat = Math.min(1.15, p.heat + .045); p.flame.scale.setScalar(.5 + p.heat * .6); p.mon.userData.hitK = .3; }
      else if (phase === 2 && !p.stop) { p.stop = true; C.sfx.hit(); }
      else if (phase === 3 && p.tries < 2 && !p.cool) { p.tries++; p.cool = .35; const off = Math.abs(p.spoon.position.x - .62); const good = off < .28; if (good) { p.scoops++; C.sfx.coin(1); } else C.sfx.lose(); st.burst(p.g.position.clone().add(new TH.Vector3(p.spoon.position.x - .44, .75, .45)), good ? ['#7fc24a', '#c8f09a'] : ['#7fc24a'], 16, { spd: 1.5, size: .22, g: 3 }); p.sc[2] = p.scoops * 50; }
      else if (phase === 4 && s != null && s !== p.last) { p.last = s; p.strokes++;
        if (p.attempt !== beat) {
          p.attempt = beat;
          if (s === beat % 2) { p.beatHit = beat; p.pulses++; }
        }
        p.whisk.position.x = s ? .14 : -.14; p.whisk.rotation.z = s ? -.3 : .3; p.mon.userData.hitK = .3; if (Math.random() < .25) K.noise && C.ac() && K.noise(0, .05, .06, 3000); } };
    const offT = C.pads(S0.pl, 'tap', (i) => input(i)); let offL = null;
    const fire = (p, t) => { const h = p.heat, u = p.fu.userData; u.coal.emissiveIntensity = .35 + h * 2.2 + Math.sin(t * 9 + p.g.position.x) * .15; u.gl.material.opacity = .25 + h * .7; u.gl.scale.setScalar(.4 + h * .5); };
    // 1. calentar el agua
    jact('bow'); P.forEach(p => p.gauge.visible = true); await C.banner('<b>1. Calienta el agua</b><small>Toca para avivar el carbón y deja la aguja en la banda dorada</small>', 1800); await C.countdown(); phase = 1; let ck = clock(6);
    await runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu) { p.acc += dt * (p.heat < .74 ? 8 : p.heat < .8 ? 2.5 : 0); while (p.acc > 1) { p.acc -= 1; input(i); } } p.heat = Math.max(0, p.heat - dt * .12); p.fill.scale.y = Math.max(.01, p.heat * 1.5); p.fill.position.y = .1 + p.heat * .75; p.flame.scale.setScalar(Math.max(.3, p.flame.scale.x * Math.pow(.4, dt))); fire(p, t);
      p.steam.forEach((s, k) => { const q = (t * .8 + k / 5) % 1; s.position.set(Math.sin(q * 5 + k) * .08, .4 + q * 1.3, 0); s.scale.setScalar(.25 + q * .5); s.material.opacity = p.heat * .55 * (1 - q); }); tg.set(i, Math.round(p.heat * 100) + '°'); }); tg.place(); return t >= 6 * TS; });
    ck.rm(); phase = 0; P.forEach(p => { p.sc[0] = Math.max(0, Math.round(100 - Math.abs(p.heat - .8) * 400)); }); P.forEach((p, i) => tg.set(i, `Fuego <b>${p.sc[0]}</b>`)); await sleep(850); P.forEach(p => p.gauge.visible = false);
    // 2. verter el agua con el hishaku hasta la línea dorada
    P.forEach(p => { p.line.visible = true; p.ladle.userData.home = [p.ladle.parent, p.ladle.position.clone(), p.ladle.rotation.clone()]; p.g.attach(p.ladle); });
    await C.banner('<b>2. Vierte el agua</b><small>Toca para dejar de verter justo en la línea dorada</small>', 1700); await (G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown()); phase = 2; const stopAt = P.map(() => rnd(.66, .78)); const TW = new TH.Vector3(.5, 1.12, .42);
    await runLoop(st, (t, dt) => { P.forEach((p, i) => { if (!p.stop) { p.water = Math.min(1.2, p.water + dt * (.18 + p.water * .5)); if (p.cpu && p.water >= stopAt[i]) input(i); }
        p.ladle.position.lerp(p.stop ? new TH.Vector3(-.2, .9, .1) : TW, Math.min(1, dt * 6)); p.ladle.rotation.set(0, PI, p.stop ? .3 : -.55 + Math.sin(t * 6) * .04);
        const f = Math.min(1, p.water / .7 * .72); level(p, Math.max(.02, f)); p.tea.material.opacity = Math.min(.85, p.water * 3); p.tea.material.color.set(0xbfe3f5);
        p.stream.visible = !p.stop && p.water > .01; if (p.stream.visible) { const top = .07 + 1.0, bot = .07 + liqY(p.f) * .92; p.stream.scale.y = top - bot; p.stream.position.set(.52, (top + bot) / 2, .42); if (Math.random() < .4) st.burst(p.g.position.clone().add(new TH.Vector3(.52, bot + .05, .43)), '#dff4ff', 1, { spd: .6, size: .1, life: 260, g: 6 }); }
        tg.set(i, Math.round(p.water / .7 * 100) + '%'); }); tg.place(); return P.every(p => p.stop) || t > 7 * TS; });
    phase = 0; P.forEach(p => { p.stop = true; p.stream.visible = false; p.sc[1] = Math.max(0, Math.round(100 - Math.abs(p.water - .7) * 350)); }); P.forEach((p, i) => tg.set(i, `Agua <b>${p.sc[1]}</b>`)); await sleep(750);
    P.forEach(p => { const [par, pos, rot] = p.ladle.userData.home; par.add(p.ladle); p.ladle.position.copy(pos); p.ladle.rotation.copy(rot); p.line.visible = false; }); await sleep(200);
    // 3. dos cucharadas con el chashaku
    P.forEach(p => { p.spoon.visible = true; p.rest.visible = false; p.heap.visible = true; }); await C.banner('<b>3. Dos cucharadas de matcha</b><small>Toca cuando la cuchara esté sobre la taza. ¡Solo tienes 2 intentos!</small>', 1900); await (G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown()); phase = 3; const sp = P.map(() => rnd(2.2, 3.2)), ph = P.map(() => rnd(0, 6)), GREEN = new TH.Color(0x5f9a2e), BLUE = new TH.Color(0xbfe3f5);
    await runLoop(st, (t, dt) => { P.forEach((p, i) => { p.cool = Math.max(0, (p.cool || 0) - dt); p.spoon.position.x = .62 + Math.sin(t * sp[i] + ph[i]) * 1.1; p.spoon.rotation.z = Math.cos(t * sp[i] + ph[i]) * .08; p.heap.visible = p.cool <= 0 && p.tries < 2;
        if (p.cpu && p.tries < 2 && !p.cool && Math.abs(p.spoon.position.x - .62) < (Math.random() < G.FZ_P(p.cpu, .03) ? 1 : .18)) input(i); p.tea.material.color.lerp(p.scoops ? GREEN : BLUE, dt * 3); if (p.scoops) p.tea.material.opacity = Math.min(1, p.tea.material.opacity + dt);
        tg.set(i, dot('#6aa83a').repeat(p.scoops) + dot('rgba(255,255,255,.35)').repeat(2 - p.tries)); }); tg.place(); return P.every(p => p.tries >= 2) || t > 9 * TS; });
    phase = 0; P.forEach(p => { p.spoon.visible = false; p.rest.visible = true; }); await sleep(600);
    // 4. batir con el chasen
    offT(); offL = pads2(S0.pl, (i, s) => input(i, s), ['◀', '▶']); P.forEach(p => { p.whisk.position.set(0, liqY(p.f) + .2, 0); p.whisk.rotation.set(0, 0, 0); });
    await C.banner('<b>4. ¡Bate el matcha!</b><small>Sigue las flechas a ritmo o alterna muy rápido</small>', 1700); await (G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown()); phase = 4; ck = clock(7);
    await runLoop(st, (t, dt) => { ck.set(t);
      beat = Math.min(13, Math.floor(t * 2 / TS));
      P.forEach((p, i) => { if (p.cpu && p.tried !== beat) {
          p.tried = beat;
          if (Math.random() >= G.FZ_P(p.cpu, .12)) input(i, beat % 2);
        }
        p.whisk.position.x *= Math.pow(.05, dt); p.whisk.rotation.z *= Math.pow(.05, dt); p.whisk.rotation.y += dt * 4;
        const f = foamLevel(p); p.foam.material.opacity = f; p.foam.material.map.rotation = t * .3; p.foam.position.y = p.tea.position.y + .006 + f * .03; const lit = p.beatHit === beat;
        tg.set(i, `<b style="display:inline-block;color:#382118;background:${lit ? '#aeeba1' : '#ffdc77'};padding:0 .45em;border-radius:8px">${beat % 2 ? '▶' : '◀'}</b> ${Math.round(f * 100)}%`); }); tg.place(); return t >= 7 * TS; });
    ck.rm(); offL(); phase = 0; P.forEach(p => { p.sc[3] = Math.round(foamLevel(p) * 100); p.whisk.position.copy(p.wRest); p.whisk.rotation.set(0, 0, 0); });
    // el maestro camina a cada puesto, levanta la taza, la prueba con una reverencia y da su calificación
    tg.rm(); await C.banner('<b>El maestro del té prueba cada taza…</b>', 1200); const tot = P.map(p => p.sc[0] * .2 + p.sc[1] * .2 + p.sc[2] * .25 + p.sc[3] * .35);
    const walk = async (to, ms) => { const from = judge.position.clone(), a = Math.atan2(to.x - from.x, to.z - from.z); if (from.distanceTo(to) > .2) { const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(a - r0), Math.cos(a - r0)) * k; }); }
      await st.tween(ms, (k) => judge.position.lerpVectors(from, to, k)); };
    const stars = [], post = st.post; st.post = null; // el guardián de encuadre alejaría los acercamientos
    for (let i = 0; i < n; i++) { const p = P[i], to = p.g.position.clone().add(new TH.Vector3(1.05, 0, -1.2)); stars.forEach(s => s.visible = false); await walk(to, 750); // ritmo: antes 1.1 s por puesto
      st.look(to.clone().setY(to.y + 1.1), 4.4, 1.6); const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(-r0), Math.cos(-r0)) * k; });
      const b0 = p.bowl.position.clone(), b1 = new TH.Vector3(1.05, 1.05, -.72); await st.tween(380, (k) => { p.bowl.position.lerpVectors(b0, b1, k); p.bowl.rotation.x = -k * .35; });
      jact('bow'); await sleep(600); await st.tween(320, (k) => { p.bowl.position.lerpVectors(b1, b0, k); p.bowl.rotation.x = -(1 - k) * .35; });
      const ns = Math.max(1, Math.min(5, Math.round(tot[i] / 20))), s = starSprite(ns); s.position.copy(to).add(new TH.Vector3(-.4, 2.45, .6)); sc.add(s); stars.push(s); drum(400); await sleep(400); C.sfx.hit(); if (ns >= 4) { C.sfx.fan(); st.burst(s.position.clone(), ['#ffe08a', '#fff4c0'], 24, { spd: 2, size: .2, g: 1 }); } p.mon.userData.hitK = 1; await sleep(450); }
    const ord = rankBy(n, i => Math.round(tot[i] * 100)), oro = Fm.primeros(ord);
    const centro = new TH.Vector3();
    oro.forEach(i => centro.add(P[i].g.position));
    centro.divideScalar(oro.length);
    await walk(centro.add(new TH.Vector3(1.05, 0, -1.3)), 650); { const r0 = judge.rotation.y; await st.tween(250, (k) => { judge.rotation.y = r0 + Math.atan2(Math.sin(-r0), Math.cos(-r0)) * k; }); }
    stars.forEach(s => s.visible = true); jact('cheer'); st.post = post; view(); await sleep(1000); return ord;
  } };
})();
