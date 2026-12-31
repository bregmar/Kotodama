// Kotodama: minijuegos de la Fiesta Kotodama, tanda 6 (para todos). Diseños propios con cultura japonesa.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const win = async (st, P, order, obj = (p) => p.mon) => { const C = X(); Z().celebrar(st, P, order, 'dance', 2.5, obj); C.sfx.fan(); await sleep(1600); };
// Marcadores comunes para los juegos de la feria, incluidas las reglas de desempate.
const fairStyle = document.createElement('style');
fairStyle.textContent = `
.fz-tag.fz-fair{background:linear-gradient(#303968,#111631);color:#fff7df;border:2px solid var(--c);border-radius:13px;padding:4px 8px;font:800 clamp(12px,1.5vw,16px)/1.25 system-ui;font-variant-numeric:tabular-nums;box-shadow:inset 0 0 0 1px #fff2,0 3px #0c112b,0 6px 12px #090e2833}
.fz-tag.fz-fair b{color:#ffdc7b}
.fz-tag.fz-fair:empty{display:none}
@media(max-width:540px){.fz-tag.fz-fair{padding:3px 5px}}
`;
document.head.appendChild(fairStyle);
// sprite con texto grande (flechas, números)
const txtSprite = (txt, size = 1, fg = '#fff', bg = null) => { const C = X(), TH = T(); const t = C.canvasTex(256, 256, (g) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(); } g.font = '900 150px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#3b2a00'; g.strokeText(txt, 128, 138); g.fillStyle = fg; g.fillText(txt, 128, 138); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s; };

// ---------- paisajes deslumbrantes (G.FZ_PAIS2, fiesta-paisaje.js) ----------
// Abanico Veloz: tarde de primavera en Kioto, túnel de sakura, río y pagoda, pétalos por todos lados
const paisSensu = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'dia', { fuji: [18, 30, 20], rh: .6, tune: { hor: 0xffe6e0, haze: 0xeedde0, sun: [-40, 30] }, parts: [['petalos', { n: 220, box: [40, 12, 30], at: [0, 0, -4] }]], clouds: 8 });
  PA.hideFloors(sc); V.ground('musgo', 0x7a9a50, 300, 80); V.patch('grava', 0xdcd2bc, w + 10, 14, 0, 0, 4);
  V.belt({ kinds: ['sakura', 'sakura', 'sakura', 'pino'], n: 14, z0: -16, z1: -9, s0: 5, s1: 7.5, skip: (x) => Math.abs(x) < 7 });
  V.belt({ kinds: ['sakura', 'cedro', 'sakura'], n: 22, z0: -44, z1: -26, s0: 6, s1: 9, wide: 1.2, skip: (x) => Math.abs(x) < 6 });
  V.lake(70, 7, 0, .03, -21, { edge: .15 }); if (FX2) { V.add(FX2.pagoda(5), -14, 0, -30, 1.3, .4); V.add(FX2.house({ w: 3, d: 2.4 }), 13, 0, -28, 1.4, -.3); }
  V.flock({ n: 7, r: 150, h: 34 }); return V; };
// Cuenta Hanabi: noche de verano junto al río, luna, estrellas, montañas oscuras, puestos y faroles que se reflejan en el agua
const paisHanabi = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'noche', { fuji: [-22, 40, 20], rh: .9, tune: { sun: [24, 26] }, parts: [['luciernagas', { n: 60, box: [36, 4, 10], at: [0, .6, -2] }]], clouds: 0, fogN: 80, fogF: 260 });
  PA.hideFloors(sc); V.ground('musgo', 0x24321f, 320, 90); V.lake(220, 14, 0, .03, -9, { lights: .3, glit: .15, deep: 0x040816 });
  V.belt({ kinds: ['pino', 'cedro', 'sakura'], n: 18, x0: -60, x1: 60, z0: -30, z1: -20, s0: 6, s1: 10 });
  if (FX2) { for (let k = 0; k < 8; k++) { const sx = -26 + k * 7.4; V.add(FX2.stall([0xd42a1e, 0x2a6cd4, 0xe0a020][k % 3]), sx, 0, -18, 1.3, 0); }
    V.add(FX2.pagoda(5), 22, 0, -34, 1.6, -.3); V.add(FX2.gate({ w: 5 }), -24, 0, -30, 1.2, .3); }
  V.lampLine(-40, -4, 4.2, -17, 8, { col: 0xd42a1e }); V.lampLine(4, 40, 4.2, -17, 8, { col: 0xd42a1e });
  // puente de madera rojo sobre el río
  const TH = T(), br = new TH.Group(), red = new TH.MeshStandardMaterial({ color: 0xb8301e, roughness: .7 }); for (let k = 0; k <= 12; k++) { const u = k / 12, x = -9 + u * 18, y = .5 + Math.sin(u * Math.PI) * 1.6; const p = new TH.Mesh(new TH.BoxGeometry(1.6, .14, 3), red); p.position.set(x, y, 0); p.rotation.z = Math.cos(u * Math.PI) * .3; br.add(p); if (k % 2 === 0) [-1.5, 1.5].forEach(z => { const r = new TH.Mesh(new TH.BoxGeometry(.14, .9, .14), red); r.position.set(x, y + .45, z); br.add(r); }); }
  V.add(br, 26, 0, -9, 1, 0); V.lamps([[19, 2.6, -7.5], [33, 2.6, -7.5]], { r: .25 }); return V; };
// Muñeco Gigante: aldea de montaña nevada, cedros con nieve, casas de techo de paja, nieve que cae
const paisYuki = (st, sc, R) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'nieve', { fuji: [10, 36, 20], parts: [['nieve', { n: 320, box: [40, 16, 34], at: [0, 0, 0] }]], clouds: 9 });
  PA.hideFloors(sc); V.ground('nieve', 0xf2f6fc, 320, 80);
  for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + rnd(-.05, .05), r = R + rnd(3, 8), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > R) continue; V.tree(k % 3 ? 'nevado' : 'pino', x, z, rnd(6, 9)); }
  if (FX2) [[-15, -16, .5], [15, -15, -.5], [-24, -4, 1.2], [24, -5, -1.2]].forEach(([x, z, ry]) => { const h = FX2.house({ w: 3.2, d: 2.6, h: 1.4, roof: 0xf2f6fc, wood: 0x5a3a24 }); V.add(h, x, 0, z, 1.5, ry); });
  V.lamps([[-R - 1.2, 1.3, -R + 1], [R + 1.2, 1.3, -R + 1]], { glowOnly: 1, r: .3, glow: 0xffc070 }); V.flock({ n: 6, r: 150, h: 40 }); return V; };

// ===================== 1) Sensu: dobla abanicos siguiendo las flechas =====================
// Premium (2026-12-19): mesa de artesano de hinoki con utensilios, washi pintado que se pliega en zigzag de verdad,
// sensu terminado con varillas de bambú, guardas lacadas y remache dorado, colgado en un biombo de pan de oro. Sin emojis.
const hexS = (c) => '#' + c.toString(16).padStart(6, '0');
const dotH = (c) => `<i style="display:inline-block;width:.6em;height:.6em;border-radius:50%;margin:0 .08em;vertical-align:middle;background:${c};box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)"></i>`;
const SVG_FAN = '<svg viewBox="0 0 26 15" style="width:1.3em;height:.78em;vertical-align:-.06em;margin-right:.18em"><path d="M13 14L1.5 5.5A13 13 0 0 1 24.5 5.5Z" fill="#ffcf4a" stroke="#7a4a1e" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 14L5 2.6M13 14L9 1M13 14V.6M13 14L17 1M13 14L21 2.6" stroke="#7a4a1e" stroke-width=".8"/><circle cx="13" cy="13.2" r="1.5" fill="#d7261e"/></svg>';
const SN = {}; // caché del sensu (texturas, geometrías y materiales compartidos)
const snOnce = (k, f) => SN[k] || (SN[k] = f());
const mixHex = (a, b, k) => { const c = new (T().Color)(a); c.lerp(new (T().Color)(b), k); return c; };
// hinoki con vetas y nudos
const woodTex = () => snOnce('wood', () => X().canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d9b47c'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 80; k++) { g.strokeStyle = `rgba(${k % 3 ? 128 : 96},${k % 3 ? 78 : 56},34,${rnd(.08, .3)})`; g.lineWidth = rnd(.6, 2.6); g.beginPath(); const y = rnd(-10, h + 10), ph = rnd(0, 6); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .011 + ph) * 7 + Math.sin(x * .05 + ph) * 1.5); g.stroke(); }
  for (let k = 0; k < 2; k++) { const x = rnd(60, w - 60), y = rnd(40, h - 40); for (let r = 16; r > 2; r -= 3) { g.strokeStyle = `rgba(110,62,26,${.15 + (16 - r) * .02})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, r * 2.2, r * .8, 0, 0, 7); g.stroke(); } }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(60,30,10,.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
const sakuraAt = (g, x, y, r, c) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .34, a, 0, 7); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); };
const seigaiha = (g, x0, y0, x1, y1, R, c, lw = 2) => { g.strokeStyle = c; g.lineWidth = lw; for (let y = y0, row = 0; y <= y1 + R; y += R * .5, row++) for (let x = x0 + (row % 2) * R; x <= x1 + R; x += R * 2) for (let r = R; r > 3; r -= R / 3.2) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } };
// papel washi del color del jugador: fibras, láminas de oro, olas seigaiha y flores de cerezo pintadas
const washiTex = (c) => snOnce('washi' + c, () => X().canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#' + mixHex(c, 0xfff8ec, .45).getHexString(); g.fillRect(0, 0, w, h);
  for (let k = 0; k < 420; k++) { g.strokeStyle = `rgba(255,255,255,${rnd(.12, .4)})`; g.lineWidth = rnd(.5, 1.4); g.beginPath(); const x = rnd(0, w), y = rnd(0, h), a = rnd(0, 6); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10 + rnd(-4, 4), x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); }
  g.save(); g.beginPath(); g.rect(0, h * .62, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, h * .62, w, h); seigaiha(g, 0, h * .66, w, h, 22, 'rgba(255,255,255,.7)', 2.4); g.restore();
  g.strokeStyle = '#6b3a1e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, 40); g.bezierCurveTo(120, 70, 200, 20, 330, 60); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(180, 45); g.quadraticCurveTo(220, 90, 260, 110); g.stroke();
  [[70, 55, 15], [150, 52, 18], [240, 38, 14], [320, 62, 16], [262, 108, 13], [205, 82, 12], [400, 120, 10], [460, 60, 12]].forEach(([x, y, r], k) => sakuraAt(g, x, y, r, k % 2 ? '#ffd9e4' : '#ffffff'));
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${230 + ri(25)},${180 + ri(40)},60,${rnd(.5, .95)})`; const s = rnd(1.5, 5); g.fillRect(rnd(0, w), rnd(0, h), s, s * rnd(.5, 1)); }
  g.strokeStyle = '#d8a63a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }));
// pintura del sensu terminado (mapeo plano): cielo, sol rojo, monte Fuji, olas y cerezos, con filetes de oro
const FAN = { S: 2.75, NP: 16, r0: .19, r1: .62 };
const fanTex = (c) => snOnce('fan' + c, () => X().canvasTex(512, 256, (g, w, h) => { const cx = 256, cy = 256, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#' + mixHex(c, 0xffffff, .15).getHexString()); sky.addColorStop(.55, '#' + mixHex(c, 0xfff4dc, .7).getHexString()); sky.addColorStop(1, '#fff6e2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d7261e'; g.beginPath(); g.arc(330, 92, 36, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(322, 84, 20, 0, 7); g.fill();
  g.fillStyle = '#28406e'; g.beginPath(); g.moveTo(60, 230); g.lineTo(190, 120); g.lineTo(215, 118); g.lineTo(350, 230); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(160, 146); g.lineTo(190, 120); g.lineTo(215, 118); g.lineTo(245, 146); g.lineTo(225, 140); g.lineTo(212, 150); g.lineTo(196, 138); g.lineTo(180, 152); g.fill();
  g.save(); g.beginPath(); g.rect(0, 190, w, h); g.clip(); g.fillStyle = '#' + mixHex(c, 0x1d3f7a, .55).getHexString(); g.fillRect(0, 190, w, h); seigaiha(g, 0, 196, w, h, 16, 'rgba(255,255,255,.8)', 2); g.restore();
  [[80, 70, 13], [118, 40, 10], [420, 150, 12], [450, 110, 9], [396, 186, 10]].forEach(([x, y, r]) => sakuraAt(g, x, y, r, '#ffe0ea'));
  for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(240,${190 + ri(40)},70,${rnd(.5, .95)})`; const s = rnd(1.5, 4.5); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
  const gold = g.createLinearGradient(0, 0, w, 0); gold.addColorStop(0, '#a8741e'); gold.addColorStop(.5, '#ffe08a'); gold.addColorStop(1, '#a8741e'); g.strokeStyle = gold;
  g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, 250, Math.PI, 0); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 238, Math.PI, 0); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, FAN.r0 / FAN.r1 * 256 + 3, Math.PI, 0); g.stroke(); }));
// biombo de pan de oro con nubes suyarigasumi
const goldTex = () => snOnce('gold', () => X().canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = `hsl(${42 + rnd(-3, 3)},${70 + rnd(-6, 6)}%,${55 + rnd(-6, 6)}%)`; g.fillRect(x, y, 32, 32); g.strokeStyle = 'rgba(120,80,10,.25)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, 31, 31); }
  g.fillStyle = 'rgba(255,248,220,.55)'; [[40, 60, 120, 22], [150, 150, 130, 26], [20, 210, 100, 18]].forEach(([x, y, l, t]) => { g.beginPath(); g.ellipse(x + l / 2, y, l / 2, t / 2, 0, 0, 7); g.fill(); });
  g.strokeStyle = '#2e5a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(180, 256); g.quadraticCurveTo(170, 200, 210, 170); g.stroke(); g.fillStyle = '#3f7a38'; [[210, 168], [190, 190], [226, 182]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 18, 7, -.3, 0, 7); g.fill(); }); }));
// flecha en escena: medallón lacado del color del jugador, aro de oro y flecha pintada (sin emojis)
const arrowTex = (dir, css) => snOnce('arr' + dir + css, () => X().canvasTex(256, 256, (g) => { g.fillStyle = 'rgba(40,20,0,.28)'; g.beginPath(); g.arc(128, 136, 114, 0, 7); g.fill();
  const bg = g.createRadialGradient(96, 84, 10, 128, 128, 120); bg.addColorStop(0, '#fff'); bg.addColorStop(.18, css); bg.addColorStop(1, '#' + mixHex(parseInt(css.slice(1), 16), 0x000000, .4).getHexString()); g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill();
  const gold = g.createLinearGradient(0, 0, 256, 256); gold.addColorStop(0, '#fff1b0'); gold.addColorStop(.45, '#d9a032'); gold.addColorStop(1, '#8a5a14'); g.strokeStyle = gold; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke();
  g.save(); g.translate(128, 130); if (dir > 0) g.scale(-1, 1); g.beginPath(); g.moveTo(-74, 0); g.lineTo(-6, -62); g.lineTo(-6, -26); g.lineTo(70, -26); g.lineTo(70, 26); g.lineTo(-6, 26); g.lineTo(-6, 62); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#2b1806'; g.stroke(); const ag = g.createLinearGradient(0, -60, 0, 60); ag.addColorStop(0, '#ffffff'); ag.addColorStop(1, '#ffe7b8'); g.fillStyle = ag; g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(112, 62, 62, 24, -.25, 0, 7); g.fill(); }));
// washi plisado: NP paneles; a = ángulo de pliegue (0 = plano)
const pleatGeo = (NP) => { const TH = T(), g = new TH.BufferGeometry(), uv = [], idx = []; for (let i = 0; i < NP; i++) { uv.push(i / NP, 1, i / NP, 0, (i + 1) / NP, 1, (i + 1) / NP, 0); const b = i * 4; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(new Float32Array(NP * 12), 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return g; };
const setPleat = (g, NP, L, D, a) => { const p = g.attributes.position, w = L / NP, cx = w * Math.cos(a), hy = w * Math.sin(a), x0 = -cx * NP / 2;
  for (let i = 0; i < NP; i++) { const xa = x0 + i * cx, xb = xa + cx, ya = i % 2 ? hy : 0, yb = i % 2 ? 0 : hy, b = i * 4; p.setXYZ(b, xa, ya, -D / 2); p.setXYZ(b + 1, xa, ya, D / 2); p.setXYZ(b + 2, xb, yb, -D / 2); p.setXYZ(b + 3, xb, yb, D / 2); }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
// papel del sensu (abanico de paneles plisados); open 0..1
const fanGeo = () => { const TH = T(), g = new TH.BufferGeometry(), NP = FAN.NP, uv = [], idx = [], hs = FAN.S / 2;
  for (let i = 0; i < NP; i++) { const a0 = Math.PI / 2 + hs - i * FAN.S / NP, a1 = a0 - FAN.S / NP; [[a0, FAN.r0], [a0, FAN.r1], [a1, FAN.r0], [a1, FAN.r1]].forEach(([a, r]) => uv.push(.5 + Math.cos(a) * r / (2 * FAN.r1), Math.sin(a) * r / FAN.r1)); const b = i * 4; idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
  g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(new Float32Array(NP * 12), 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return g; };
const setFan = (g, open) => { const p = g.attributes.position, NP = FAN.NP, sp = FAN.S * Math.max(.03, open), hs = sp / 2, dz = .03 + (1 - open) * .02;
  for (let i = 0; i < NP; i++) { const a0 = Math.PI / 2 + hs - i * sp / NP, a1 = a0 - sp / NP, z0 = (i % 2 ? dz : -dz), z1 = -z0, b = i * 4;
    p.setXYZ(b, Math.cos(a0) * FAN.r0, Math.sin(a0) * FAN.r0, z0 * FAN.r0 / FAN.r1); p.setXYZ(b + 1, Math.cos(a0) * FAN.r1, Math.sin(a0) * FAN.r1, z0); p.setXYZ(b + 2, Math.cos(a1) * FAN.r0, Math.sin(a1) * FAN.r0, z1 * FAN.r0 / FAN.r1); p.setXYZ(b + 3, Math.cos(a1) * FAN.r1, Math.sin(a1) * FAN.r1, z1); }
  p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
// varillas (bambú), guardas lacadas, remache de latón y borla del color del jugador, todo en una sola malla
const ribAng = (k, open = 1) => Math.PI / 2 + FAN.S * open / 2 - k * FAN.S * open / FAN.NP;
const ribsGeo = (c) => snOnce('ribs' + c, () => { const B = G.FZ_FX2.B(), gold = 0xe0b04a;
  for (let k = 0; k <= FAN.NP; k += 2) { const a = ribAng(k), guard = k === 0 || k === FAN.NP, r1 = guard ? FAN.r1 + .02 : FAN.r1 * .97, rm = r1 / 2; B.add('box', Math.cos(a) * rm, Math.sin(a) * rm, guard ? .012 : -.014, guard ? .045 : .026, r1, guard ? .022 : .012, guard ? 0x3a1810 : 0xdcbc82, 0, 0, a - Math.PI / 2); }
  B.add('cyl12', 0, 0, 0, .08, .07, .08, gold, 0, Math.PI / 2).add('sph', 0, 0, .04, .045, .045, .03, 0xfff0b8);
  B.seg([0, -.02, 0], [0, -.2, .02], .008, .008, c).add('cone', 0, -.25, .02, .07, .12, .07, c).add('sph', 0, -.19, .02, .045, .04, .045, gold); return B.geometry(); });
const ribMat = () => snOnce('ribM', () => new (T().MeshStandardMaterial)({ vertexColors: true, roughness: .45, metalness: .1 }));
const fanMat = (c) => snOnce('fanM' + c, () => new (T().MeshStandardMaterial)({ map: fanTex(c), side: 2, roughness: .7 }));
const fanStatic = (c) => { const TH = T(), g = new TH.Group(), pg = snOnce('fanG', () => { const q = fanGeo(); setFan(q, 1); return q; });
  const p = new TH.Mesh(pg, fanMat(c)), r = new TH.Mesh(ribsGeo(c), ribMat()); p.castShadow = r.castShadow = true; g.add(r, p); return g; };
// sensu que se abre (paper dinámico + varillas sueltas que giran); uno por jugador, se reusa
const fanLive = (c) => { const TH = T(), g = new TH.Group(), pg = fanGeo(), paper = new TH.Mesh(pg, fanMat(c)); g.add(paper);
  const rg = snOnce('ribBox', () => new TH.BoxGeometry(.026, FAN.r1 * .97, .012).translate(0, FAN.r1 * .97 / 2, 0)), gg = snOnce('guardBox', () => new TH.BoxGeometry(.045, FAN.r1 + .02, .022).translate(0, (FAN.r1 + .02) / 2, 0));
  const rm = snOnce('ribBM', () => new TH.MeshStandardMaterial({ color: 0xdcbc82, roughness: .5 })), gm = snOnce('guardM', () => new TH.MeshStandardMaterial({ color: 0x3a1810, roughness: .3, metalness: .1 }));
  const ribs = []; for (let k = 0; k <= FAN.NP; k += 2) { const guard = k === 0 || k === FAN.NP, m = new TH.Mesh(guard ? gg : rg, guard ? gm : rm); m.position.z = guard ? .012 : -.014; g.add(m); ribs.push([m, k]); }
  const pin = new TH.Mesh(snOnce('pinG', () => new TH.CylinderGeometry(.04, .04, .07, 12).rotateX(Math.PI / 2)), snOnce('pinM', () => new TH.MeshStandardMaterial({ color: 0xe0b04a, roughness: .3, metalness: .7 }))); g.add(pin);
  g.userData.open = (o) => { setFan(pg, o); ribs.forEach(([m, k]) => { m.rotation.z = ribAng(k, Math.max(.03, o)) - Math.PI / 2; }); }; g.userData.open(0); return g; };
// mesa de trabajo del artesano: tablero de hinoki, faldón lacado del color del jugador, patas, y utensilios (tintero, pincel, varillas, cola)
const tarima = .43;
const deskGeo = (c) => { const B = G.FZ_FX2.B(), dk = 0x4a2a16, lac = 0x2a140c;
  // La mesa tapaba ojos y sonrisa al entrar en el plano del ganador.
  // Una tarima lacada forma parte de la misma geometría que el escritorio.
  B.add('box', 0, tarima/2, -1.09, 1.32, tarima, .84, dk)
   .add('box', 0, tarima-.06, -1.09, 1.34, .048, .86, c);
  [[-1.1, -.52], [1.1, -.52], [-1.1, .52], [1.1, .52]].forEach(([x, z]) => B.add('box', x, .29, z, .13, .58, .13, dk).add('box', x, .03, z, .17, .06, .17, lac));
  B.add('box', 0, .5, .6, 2.3, .14, .05, c).add('box', 0, .5, -.6, 2.3, .14, .05, c).add('box', -1.17, .5, 0, .05, .14, 1.2, c).add('box', 1.17, .5, 0, .05, .14, 1.2, c);
  B.add('box', 0, .575, .63, 2.34, .025, .03, 0xe0b04a).add('box', 0, .12, 0, 2.1, .05, .06, dk).add('box', -1.1, .12, 0, .06, .05, 1, dk).add('box', 1.1, .12, 0, .06, .05, 1, dk);
  // tintero (suzuri) de pizarra con pozo y barra de tinta
  B.add('box', 1.02, .715, -.3, .3, .07, .42, 0x2c2f36).add('box', 1.02, .745, -.42, .2, .02, .12, 0x0c0d12).add('box', 1.05, .77, -.2, .06, .05, .18, 0x15161c, .4);
  // pincel sobre su apoyo
  B.add('box', 1.0, .705, .12, .26, .05, .05, 0x7a3a22).seg([.86, .76, .14], [1.2, .76, .3], .018, .014, 0xc9a24a).seg([.86, .76, .14], [.78, .755, .1], .02, .004, 0x111111, 'cone');
  // haz de varillas de bambú y abanico de muestra cerrado
  for (let k = 0; k < 6; k++) B.add('box', -1.0 + k * .025, .7 + k * .012, -.22 + k * .02, .025, .015, .58, 0xdcbc82, rnd(-.12, .12));
  B.add('box', -1.02, .72, -.2, .03, .02, .02, 0xd7261e);
  // tarro de cola de arroz con espátula
  B.add('cyl12', -1.0, .74, .32, .17, .13, .17, 0xb07a4a).add('cyl12', -1.0, .81, .32, .19, .02, .19, 0x5a3420).add('box', -.96, .86, .3, .02, .16, .05, 0xdcbc82, 0, 0, -.3);
  return B.geometry({ ao: true, ao0: .7 }); };
// biombo de dos hojas, marco lacado negro, pan de oro y cordón del color del jugador
const screenOf = (c) => { const TH = T(), g = new TH.Group(), gm = snOnce('goldM', () => new TH.MeshStandardMaterial({ map: goldTex(), roughness: .38, metalness: .18, emissive: 0x5a3a08, emissiveIntensity: .25 })), pw = 1.3, ph = 1.55;
  const B = G.FZ_FX2.B(), lac = 0x1a0d08;
  [-1, 1].forEach(s => { const pan = new TH.Mesh(snOnce('panG', () => new TH.PlaneGeometry(pw, ph)), gm), hold = new TH.Group(); hold.position.set(s * Math.cos(.14) * pw / 2, 0, Math.sin(.14) * pw / 2); hold.rotation.y = -s * .14; pan.position.set(0, 0, 0); hold.add(pan); g.add(hold);
    const cx = Math.cos(.14) * pw / 2 * s, dz = Math.sin(.14) * pw / 2; B.add('box', cx, ph / 2 + .04, dz, pw + .06, .08, .07, lac, -s * .14).add('box', cx, -ph / 2 - .04, dz, pw + .06, .08, .07, lac, -s * .14);
    B.add('box', s * Math.cos(.14) * pw * .99, 0, Math.sin(.14) * pw, .08, ph + .16, .07, lac); });
  B.add('box', 0, 0, .01, .06, ph + .16, .07, lac).add('box', 0, ph / 2 + .1, .05, 2.3, .03, .03, c).add('box', -1.05, ph / 2 - .05, .06, .02, .22, .02, c).add('box', 1.05, ph / 2 - .05, .06, .02, .22, .02, c);
  const fr = B.mesh({ m: { flatShading: false, roughness: .25, metalness: .1 } }); g.add(fr); return g; };
MINI.sensu = { noDress: true, n: 'Abanico Veloz', e: '🪭', d: 'Haz abanicos japoneses (sensu) doblando el papel en zigzag. Arriba de TU mesa (de tu color) sale una flecha ◀ o ▶: toca tu botón de ese mismo lado. Cada acierto dobla el papel (🟢). Con seis dobleces correctos tu abanico se abre y se cuelga en la pared. Si te equivocas, el papel se arruga un momento. Gana quien haga más abanicos en 25 segundos.', how: () => 'Sigue la flecha',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffd1dc', '#fff0f3', '#fffaf2'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0xc9b78a); const PV = paisSensu(st, sc, n * W); H5().templeBack(sc, -7, { pais: !!PV });
    // El primer abanico enseña la alternancia. En los siguientes,
    // cada mano dobla tres veces, con patrones por pareja.
    const seq = [];
    for (let j=0; j<70; j++) {
      const inicio = j ? 0 : ri(2);
      for (let par=0; par<3; par++) {
        const dir = j ? ri(2) : inicio;
        seq.push(dir, (st.edicion==='g:sensu') && j ? dir : 1-dir);
      }
    }
    const PAP = [0xff6b8a, 0x5ed3ff, 0xffd45a, 0x7ee08a], NPL = 12, PL = 1.3, PD = .82, AMAX = 1.22, TOP = .685;
    // Mario (2026-12-17): los de atrás no se veían y no se entendía. Filas más separadas, cámara más alta, personaje DETRÁS de su mesa y la flecha grande con su progreso
    const G2 = F.grid2(st, n), RD = G2 ? 5.4 : 3.6;
    const topM = new TH.MeshStandardMaterial({ map: woodTex(), roughness: .5 }), topG = new TH.BoxGeometry(2.5, .1, 1.32), deskM = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .45 });
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, RD), g = new TH.Group(), pc = PAP[i % 4]; g.position.set(x, 0, z); sc.add(g);
      const desk = new TH.Mesh(deskGeo(col(i)), deskM); desk.castShadow = desk.receiveShadow = true; g.add(desk); g.add(mesh(topG, topM, 0, .63, 0));
      // estera de corte bajo el papel
      const mat = mesh(snOnce('matG', () => new TH.PlaneGeometry(1.5, .98)), snOnce('matM', () => new TH.MeshStandardMaterial({ color: 0x2f5a3a, roughness: .9 })), 0, .682, 0); mat.rotation.x = -Math.PI / 2; g.add(mat);
      const pg = pleatGeo(NPL); setPleat(pg, NPL, PL, PD, 0); const paper = new TH.Group(); paper.position.set(0, TOP, .02); g.add(paper);
      const sheet = new TH.Mesh(pg, new TH.MeshStandardMaterial({ map: washiTex(pc), side: 2, roughness: .85 })); sheet.castShadow = true; paper.add(sheet);
      const scr = screenOf(col(i)); scr.position.set(0, 1.5, -1.8); g.add(scr);
      const arrow = new TH.Sprite(new TH.SpriteMaterial({ map: arrowTex(0, X().COLS[i]), transparent: true, depthWrite: false })); arrow.scale.set(1.05, 1.05, 1); arrow.position.set(0, 2.78, -.2); arrow.renderOrder = 6; g.add(arrow);
      const line = new TH.Group(); line.position.set(0, 1.45, -1.58); g.add(line); // abanicos colgados en el biombo
      const live = fanLive(pc); live.visible = false; g.add(live);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(0, tarima, -1.05); mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, paper, sheet, pg, arrow, line, live, pc, mon, k: 0, fold: 0, ang: 0, pts: 0, stun: 0, cpu: cpu(S0, i), rate: G.FZ_K(cpu(S0, i), 'f', rnd(2.3, 3.4)), err: G.FZ_K(cpu(S0, i), 'b', rnd(.06, .16)), acc: 0 }); }
    P.forEach(p => p.mon.rotation.y = 0);
    const cv = F.camFor(st, n, W, 3); st.look(V3(0, 1.2, G2 ? .4 : .2), G2 ? cv.d * .7 : cv.d, G2 ? cv.d * .8 : cv.h + 1.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.arrow), 'sm fz-fair'); const prog = (p) => `${SVG_FAN}<b>${p.pts}</b> · ${dotH('#3fc25a').repeat(p.fold)}${dotH('#d8d0c0').repeat(6 - p.fold)}`; P.forEach((p, i) => { p.arrow.userData.tagY = .95; tg.set(i, prog(p)); });
    const setArrow = (p, i) => {
      const dir = seq[p.k];
      // Mostrar el siguiente doblez en pequeño, sin confundirlo con el actual.
      if (!p.cpu && !p.siguiente) {
        const base = new TH.SpriteMaterial({ transparent: true, depthWrite: false, opacity: .74 });
        p.siguiente = new TH.Sprite(base);
        p.siguiente.scale.set(.63, .63, 1);
        p.arrow.parent.add(p.siguiente);
      }
      if (p.siguiente) {
        p.siguiente.material.map = arrowTex(seq[p.k + 1], X().COLS[i]);
        p.siguiente.position.set(.86, 2.68, -.22);
      }
      p.arrow.material.map = arrowTex(dir, X().COLS[i]); p.arrow.material.needsUpdate = true; };
    P.forEach(setArrow);
    // pliegue animado con un pequeño rebote; el papel se va cerrando en acordeón
    const foldTo = (p, a1) => { const a0 = p.ang; p.ang = a1; st.tween(170, k => { const e = a0 + (a1 - a0) * k + Math.sin(k * Math.PI) * .18; setPleat(p.pg, NPL, PL, PD, Math.max(0, e)); p.paper.position.y = TOP + Math.sin(k * Math.PI) * .08; }); };
    // Dos hileras de tres, dejando libre la borla del abanico superior.
    const hangAt = k => V3([-.81, .81, 0][k % 3], k % 6 < 3 ? .24 : -.38, 0);
    const hang = p => {
      // Una sola pieza por hueco. La séptima vuelve al primero en vez
      // de retirar del árbol de escena un modelo con geometrías vivas.
      const slot=(p.pts-1)%6;
      let pieza=p.line.children[slot];
      if (!pieza) { pieza=fanStatic(p.pc); p.line.add(pieza); }
      pieza.position.copy(hangAt(slot));
      pieza.rotation.z=(slot%2?-1:1)*.06;
      st.tween(260,k=>pieza.scale.setScalar(.62*(1+Math.sin(k*Math.PI)*.25)));
    };
    const press = (i, s) => { const p = P[i]; if (p.stun > 0 || !st._fzGo) return;
      if (p.busy) { if (p.ready && p.queued == null) p.queued = s; return; }
      // Bloquear solo los rebotes del mismo toque durante el primer
      // tramo del pliegue. Mantiene el gesto de la otra mano disponible.
      if (p.ultimo === s && p.rebote > 0) return;
      p.ultimo = s; p.rebote = .075;
      st.grada?.dar(i,s===seq[p.k]?(p.fold===5?'triunfo':'alegria'):'pena');
      if (s === seq[p.k]) { p.k++; p.fold++; if (p.fold < 6) tg.set(i, prog(p)); C.tone(700 + p.fold * 90, 0, .08, 'sine', .06); const f = p.fold;
        foldTo(p, AMAX * f / 6); st.burst(p.paper.getWorldPosition(V3()).add(V3(0, .25, 0)), ['#fff6c8', hexS(p.pc)], 4, { spd: 1.2, size: .14 });
        if (f >= 6) { p.busy = true; p.ready = false; p.queued = null; p.fold = 0; p.pts++; tg.set(i, prog(p)); C.sfx.coin(2); act(p.mon, 'cheer', 1.2);
          H5().pop(st, p.g.position.clone().add(V3(0, 2.7, 0)), '¡Abanico!', '#fff');
          const lv = p.live, from = V3(0, TOP + .2, .1), mid = V3(0, 1.75, .45), to = hangAt(p.pts - 1).add(p.line.position);
          setTimeout(() => {
            if (st.s!==sc) return;
            p.paper.visible = false; lv.visible = true; lv.position.copy(from); lv.scale.setScalar(.6); lv.rotation.set(-1.2, 0, 0); lv.userData.open(0);
            // Seis abanicos que siguen el sentido del último pliegue.
            G.FZ_HUELLA?.(st,i,from.clone().add(p.g.position),'M0 12L-15-7Q0-19 15-7ZM0 12L-3-9ZM0 12L5-9Z','#fb5781',6,1.64,0,s ? .7 : -.7);
            st.burst(from.clone().add(p.g.position), ['#ffd45a', '#fff', hexS(p.pc)], 14, { spd: 2.4, size: .22 });
            st.tween(520, k => { const e = 1 - Math.pow(1 - k, 3); lv.position.lerpVectors(from, mid, e); lv.rotation.x = -1.2 * (1 - e); lv.scale.setScalar(.6 + .55 * e); lv.userData.open(Math.min(1, k * 1.25)); })
              .then(() => sleep(220)).then(() => st.tween(420, k => { p.ready = k >= 1 - 120 / 420; const e = k * k * (3 - 2 * k); lv.position.lerpVectors(mid, to, e); lv.position.y += Math.sin(k * Math.PI) * .25; lv.scale.setScalar(1.15 - .53 * e); lv.rotation.z = Math.sin(k * Math.PI) * .3; }))
              .then(() => { lv.visible = false; hang(p, i); C.tone(1200, 0, .1, 'sine', .04); p.ang = 0; setPleat(p.pg, NPL, PL, PD, 0); p.paper.visible = true; p.paper.scale.set(.2, 1, .2); st.tween(180, k => p.paper.scale.set(.2 + .8 * k, 1, .2 + .8 * k)); p.busy = false;
                if (p.queued != null && st.s === sc && st._fzGo) press(i, p.queued);
              }); }, 170); }
        setArrow(p, i); }
      else { p.stun = p.fold === 5 ? .4 : .6; C.sfx.bump(); act(p.mon, 'fall', p.stun);
        tg.set(i, '<b style="color:#9b2539">Gira a ' + (seq[p.k] ? 'derecha' : 'izquierda') + '</b>'); p.recordatorio = true; st.burst(p.paper.getWorldPosition(V3()), ['#fff', X().COLS[i]], 8, { spd: 2, size: .25 }); } };
    const off = F.pads2(S0.pl, press); await C.banner('Sigue la flecha grande de tu mesa<small>La pequeña anuncia la siguiente · 6 dobleces = 1 abanico</small>', 2600); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { p.rebote = Math.max(0,(p.rebote || 0)-dt); if (p.stun > 0) { p.stun -= dt; p.paper.rotation.y = Math.sin(t * 40) * .25; p.paper.scale.set(1 - Math.abs(Math.sin(t * 30)) * .12, 1, 1); p.arrow.material.opacity = .4; } else { p.paper.rotation.y = 0; if (!p.busy && p.paper.scale.x < 1 && p.paper.scale.x > .85) p.paper.scale.set(1, 1, 1); p.arrow.material.opacity = p.busy && !p.ready ? .25 : 1; }
        if (p.recordatorio && p.stun<=0) { p.recordatorio=false; tg.set(i,prog(p)); }
        tg.guia?.(i,p.stun>0 ? null : p.busy ? 1 : p.fold/6,0,p.busy ? 1 : p.fold/6);
        if (p.siguiente) p.siguiente.visible = !p.busy && p.stun <= 0 && p.fold < 5;
        if (p.busy) p.arrow.visible = p.ready && p.queued == null;
        else if (p.fold===5) { p.arrow.visible=true; p.arrow.material.color.setHex(0xffe58c); }
        else {p.arrow.visible = true; p.arrow.material.color.setHex(0xffffff);}
        const s = 1 + Math.sin(t * 8) * .05; p.arrow.scale.set(s, s, 1); p.arrow.position.x = (seq[p.k] ? 1 : -1) * Math.max(0, Math.sin(t * 8)) * .07;
        if (p.cpu && p.stun <= 0 && !p.busy) { p.acc += dt * p.rate; if (p.acc >= 1) { p.acc -= 1; press(i, Math.random() < p.err ? 1 - seq[p.k] : seq[p.k]); } } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm();
    P.forEach(p => { p.arrow.visible = false; if (p.siguiente) p.siguiente.visible = false; });
    await C.banner('¡Tiempo!', 900);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].fold), oro = F.primeros(order);
    P.forEach((p,i) => tg.set(i, prog(p)));
    tg.place();
    // Alzar los abanicos terminados en el biombo, sin inventar un
    // abanico por un pliegue ni interrumpir el que aún se está colgando.
    const recoger = k => {
      for (const i of oro) P[i].line.position.y = 1.45 + .14 * k;
    };
    if (order.sc[0] > 0) C.sfx.fan();
    await F.remate(st, P, order, 1600, { tags: tg, gesto: 'propio', elevacion: .49, recoger, festejo: order.sc[0] > 0 });
    tg.rm(); return order; } };
// ===================== 2) Kendama: atrapa la bola en la copa =====================
const CUPS = [['Copa grande', 1, .5], ['Copa chica', 2, .34], ['¡Punta!', 3, .22]];
MINI.kendama = { n: 'Kendama Hop', e: '🪀', d: 'La bola de tu kendama se mece en su cuerda. Toca cuando pase justo por encima para saltar y atraparla. Primero en la copa grande (1 punto), luego en la chica (2) y luego en la punta (3), que es más difícil. Si fallas, vuelves a la copa grande. 25 segundos.', how: () => '👆 Toca cuando esté arriba',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fe0c9', '#dcf7ee', '#fffbea'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0x8fbf6a); H5().templeBack(sc, -7);
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const ken = new TH.Group(); ken.position.set(0, 1.4, 0); g.add(ken); const wood = Mt(0xd9b77a);
      ken.add(mesh(new TH.CylinderGeometry(.07, .07, 1, 10), wood, 0, -.3, 0)); const cross = mesh(new TH.CylinderGeometry(.11, .11, .9, 10), wood, 0, .25, 0); cross.rotation.z = Math.PI / 2; ken.add(cross);
      const big = mesh(new TH.CylinderGeometry(.22, .12, .14, 14, 1, true), Mt(0xd9b77a, { side: 2 }), -.45, .32, 0); ken.add(big); const small = mesh(new TH.CylinderGeometry(.16, .1, .12, 14, 1, true), Mt(0xd9b77a, { side: 2 }), .45, .32, 0); ken.add(small); const spike = mesh(new TH.ConeGeometry(.05, .3, 8), wood, 0, .35, 0); ken.add(spike);
      const ball = mesh(new TH.SphereGeometry(.24, 18, 14), Mt(col(i), { roughness: .3 })); g.add(ball); const str = mesh(new TH.CylinderGeometry(.008, .008, 1, 4), Mt(0xffffff)); g.add(str);
      const mark = mesh(new TH.TorusGeometry(.3, .04, 6, 20), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .6 }), 0, 0, 0); g.add(mark);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(-.9, 0, .4); g.add(mon);
      P.push({ g, ken, big, small, spike, ball, str, mark, mon, ph: rnd(0, 6), sp: rnd(2.6, 3.0), lv: 0, pts: 0, busy: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.6, .9)) }); }
    const two = F.grid2(st, n); if (two) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2.2 }); const cv = F.camFor(st, n, W, 2.2); if (two) st.look(V3(0, 3, .6), cv.d, cv.h + 1.6); else st.look(V3(0, 1.9, 0), cv.d, cv.h - 1.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.ken), 'sm'); P.forEach((p, i) => { p.ken.userData.tagY = 1.6; tg.set(i, `${CUPS[0][0]} · ⭐0`); });
    const tgtX = (p) => p.lv === 0 ? -.45 : p.lv === 1 ? .45 : 0, pos = (p) => { const L = 1.25, a = Math.sin(p.ph) * .9; return [Math.sin(a) * L, 1.75 + 1.25 - Math.cos(a) * L]; }; // pivote sobre el ken
    const tap = (i) => { const p = P[i]; if (p.busy > 0 || !st._fzGo) return; const [bx] = pos(p), ok = Math.abs(bx - tgtX(p)) < CUPS[p.lv][2] * .55; p.busy = .7; p.ok = ok; p.fx = bx; C.sfx.jump();
      setTimeout(() => { if (ok) { const c = CUPS[p.lv]; p.pts += c[1]; C.sfx.coin(c[1]); C.tone(1200, 0, .05, 'square', .03); H5().pop(st, p.g.position.clone().add(V3(0, 3.4, 0)), '+' + c[1] + (p.lv === 2 ? ' ¡Punta!' : ''), p.lv === 2 ? '#ffd23a' : '#fff'); act(p.mon, 'cheer', 1); p.lv = (p.lv + 1) % 3; }
        else { C.sfx.bump(); act(p.mon, 'fall', .8); p.lv = 0; } tg.set(i, `${CUPS[p.lv][0]} · ⭐${p.pts}`); }, 330); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { const tx = tgtX(p), cy = 1.4 + .32; p.mark.position.set(tx, 1.86, 0); p.mark.scale.setScalar(.8 + CUPS[p.lv][2]); p.mark.material.opacity = .35 + Math.sin(t * 8) * .2;
        p.ken.rotation.z = Math.sin(t * 2 + i) * .05;
        if (p.busy > 0) { p.busy -= dt; const k = 1 - p.busy / .7; if (p.ok) { const k2 = Math.min(1, k / .47); p.ball.position.set(p.fx + (tx - p.fx) * k2, cy + .25 + Math.sin(k2 * Math.PI) * 1.1 + (k2 >= 1 ? 0 : 0), 0); } else { p.ball.position.set(p.fx + (k * 1.4) * Math.sign(p.fx || 1), cy + .9 + Math.sin(k * Math.PI) * 1.2 - k * .6, 0); }
          if (p.busy <= 0) p.ph = Math.PI; }
        else { p.ph += dt * p.sp; const [bx, by] = pos(p); p.ball.position.set(bx, by, 0); if (p.cpu && Math.abs(bx - tx) < CUPS[p.lv][2] * .3 && Math.random() < dt * 9) { if (Math.random() < p.skill - p.lv * .12) tap(i); else { p.ph += .5; tap(i); } } }
        const top = V3(0, 3.0, 0), b = p.ball.position; p.str.position.copy(top).add(b).multiplyScalar(.5); const len = top.distanceTo(b); p.str.scale.y = len; p.str.lookAt(p.g.localToWorld(top.clone())); p.str.rotation.set(0, 0, Math.atan2(b.x - top.x, top.y - b.y)); p.str.visible = p.busy <= 0; });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Tiempo!', 900); const order = F.rankBy(n, i => P[i].pts); await win(st, P, order); tg.rm(); return order; } };

// ===================== 3) Hanabi: cuenta los fuegos artificiales de tu color =====================
MINI.hanabi = { noDress: true, n: 'Cuenta Hanabi', e: '🎆', d: 'Noche de festival de verano. Explotan fuegos artificiales de muchos colores. ¡Cuenta solo los de TU color! Al final elige el número con ◀ ▶. Gana quien se acerque más.', how: () => '👀 Cuenta · ◀ ▶ elige',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#060a24', '#1b1f4a', '#3a2a55'); st.setScene(sc); sc.fog = null; const n = S0.pl.length;
    sc.children.filter(o => o.isLight).forEach(l => l.intensity *= .45); F.floor(sc, 0x1d2a3a); const PV = paisHanabi(st, sc);
    if (!PV) for (let k = 0; k < 80; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: rnd(.3, .9), depthWrite: false })); s.scale.setScalar(rnd(.1, .25)); s.position.set(rnd(-40, 40), rnd(12, 30), -30); sc.add(s); }
    if (!PV) { const river = mesh(new TH.PlaneGeometry(80, 6), new TH.MeshStandardMaterial({ color: 0x1a3b6b, roughness: .1, metalness: .5 }), 0, .02, -6); river.rotation.x = -Math.PI / 2; sc.add(river); }
    for (let k = -6; k <= 6; k++) { const l = X().emojiSprite('🏮', .9); l.position.set(k * 1.6, 2.4, -2.5); sc.add(l); }
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(F.laneX(i, n, st.portrait ? 1.9 : 2.7), 0, 2.2); mon.rotation.y = Math.PI + (i - (n - 1) / 2) * .25; sc.add(mon); const ring = mesh(new TH.CylinderGeometry(.75, .75, .05, 28), new TH.MeshBasicMaterial({ color: X().COLS[i], transparent: true, opacity: .8 }), mon.position.x, .03, 2.2); sc.add(ring); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: X().COLS[i], transparent: true, opacity: .55, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(2.6); gl.position.set(mon.position.x, .9, 2.4); sc.add(gl); P.push({ mon, cnt: 0, guess: 0, cpu: cpu(S0, i) }); }
    st.camAt.set(0, 4, -14); st.camT.set(0, 4.5, 12.5 + n * .4 + (st.portrait ? 5 : 0)); st.camP.copy(st.camT);
    const COLS = X().COLS, total = [], plan = [];
    for (let i = 0; i < n; i++) { const c = 7 + ri(7); total[i] = c; for (let k = 0; k < c; k++) plan.push(i); } for (let k = 0; k < 6 + ri(5); k++) plan.push(-1); // blancos que no cuentan
    plan.sort(() => Math.random() - .5); await C.banner('👀 ¡Cuenta solo los de tu color!', 1500);
    const spark = (at, c) => { for (let k = 0; k < 44; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false })); const a = k / 44 * Math.PI * 2, b = rnd(-1, 1), v = V3(Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b) * .3).multiplyScalar(rnd(4.5, 5.5)); sp.scale.setScalar(.45); sp.position.copy(at); sc.add(sp); const t0 = performance.now();
      st.fx.push({ obj: sp, upd: (now, dt) => { const k2 = (now - t0) / 1500; sp.position.addScaledVector(v, dt); v.multiplyScalar(Math.pow(.25, dt)); v.y -= 1.2 * dt; sp.material.opacity = 1 - k2 * k2; return k2 < 1; } }); }
      const fl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); fl.scale.setScalar(5); fl.position.copy(at); sc.add(fl); const t1 = performance.now(); st.fx.push({ obj: fl, upd: (now) => { const k = (now - t1) / 400; fl.material.opacity = .6 * (1 - k); return k < 1; } }); };
    const shell = (ci) => { const c = ci < 0 ? '#ffffff' : COLS[ci], x = rnd(-9, 9), y = rnd(8, 13), z = rnd(-22, -14); const r = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); r.scale.setScalar(.6); sc.add(r); const t0 = performance.now();
      C.tone(300, 0, .6, 'sine', .02, 900);
      st.fx.push({ obj: r, upd: (now) => { const k = Math.min(1, (now - t0) / 520); r.position.set(x, 1 + (y - 1) * (1 - Math.pow(1 - k, 2)), z); if (k >= 1) { spark(V3(x, y, z), c); C.tone(70, 0, .5, 'sine', .25, 40); K.noise && K.noise(0, .3, .06, 1200); } return k < 1; } }); };
    for (let q = 0; q < plan.length; q++) { shell(plan[q]); if (Math.random() < .3 && q + 1 < plan.length) { await sleep(rnd(90, 180)); shell(plan[++q]); } await sleep(rnd(300, 620) * Math.max(.7, 1 - q / plan.length * .4)); }
    await sleep(1600);
    // elegir número
    P.forEach((p, i) => { p.guess = 5; if (p.cpu) p.guess = Math.max(0, total[i] + [0, 0, 1, -1, 2][ri(5)]); });
    const tg = F.tags(st, P.map(p => p.mon), 'big'); const show = () => P.forEach((p, i) => tg.set(i, (p.cpu ? '🤖 ' : '') + p.guess));
    const off = F.pads2(S0.pl, (i, s) => { const p = P[i]; if (p.lock) return; p.guess = Math.max(0, Math.min(20, p.guess + (s ? 1 : -1))); C.tone(600 + p.guess * 20, 0, .05, 'sine', .05); show(); }, ['−', '+']);
    show(); const ck = F.clock(7); await C.banner('¿Cuántos de tu color? ◀ − · + ▶', 1000); await F.runLoop(st, (t) => { ck.set(t); tg.place(); return t >= 7; }); off(); ck.rm(); P.forEach(p => p.lock = true);
    for (const [i, p] of P.entries()) { tg.set(i, `${p.guess} → <b>${total[i]}</b>${p.guess === total[i] ? ' 🎯' : ''}`); tg.place(); C.sfx.coin(1); if (p.guess === total[i]) { st.burst(p.mon.position.clone().setY(2.5), [COLS[i], '#fff'], 24, { spd: 3 }); act(p.mon, 'cheer', 1.5); } await sleep(700); }
    const order = F.rankBy(n, i => -Math.abs(P[i].guess - total[i]) - (P[i].guess > total[i] ? .1 : 0)); await sleep(1200); await win(st, P, order); tg.rm(); return order; } };

// ===================== 4) Shinkansen: frena justo en la línea =====================
const train = (c) => { const TH = T(), g = new TH.Group(); const wht = Mt(0xf6f6f2, { roughness: .3, metalness: .2 });
  const body = mesh(new TH.BoxGeometry(5, .9, .9), wht, -2.5, .75, 0); g.add(body); const nose = mesh(new TH.SphereGeometry(.45, 16, 12), wht, 0, .7, 0); nose.scale.set(2.4, 1, 1); g.add(nose);
  g.add(mesh(new TH.BoxGeometry(5.6, .14, .92), Mt(c), -2.2, .6, 0)); g.add(mesh(new TH.BoxGeometry(4.4, .22, .93), Mt(0x1d2b44), -2.6, 1, 0)); const wnd = mesh(new TH.SphereGeometry(.25, 10, 8), Mt(0x1d2b44), .45, .95, 0); wnd.scale.set(1.6, .6, 1.6); g.add(wnd); return g; };
MINI.shinkansen = { n: '¡Frena el Shinkansen!', e: '🚄', d: 'Eres el conductor del tren bala. Viene rapidísimo hacia la estación: toca UNA vez para frenar. El tren tarda en detenerse, así que frena con tiempo para que la punta quede justo en la línea amarilla. 3 trenes.', how: () => '👆 Toca una vez para frenar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8ecbff', '#d4ecff', '#fff6e6'); st.setScene(sc); const n = S0.pl.length, LZ = 2.2, X0 = -78, W2 = (n * LZ) / 2;
    F.floor(sc, 0x9bbf7a, 200); const fuji = mesh(new TH.ConeGeometry(30, 20, 24), Mt(0x6d7fa8, { flatShading: true }), 10, 8, -60); sc.add(fuji); sc.add(mesh(new TH.ConeGeometry(9.2, 6.2, 24), Mt(0xffffff), 10, 15.1, -59.7));
    const plat = mesh(new TH.BoxGeometry(22, .6, 2.2), Mt(0xb8b4ac), 2, .3, -W2 - 1.1); sc.add(plat); const roofS = mesh(new TH.BoxGeometry(22, .15, 2.6), Mt(0x2e3a3a), 2, 3.2, -W2 - 1.1); sc.add(roofS); for (let k = -4; k <= 4; k++) sc.add(mesh(new TH.CylinderGeometry(.07, .07, 2.6, 6), Mt(0x888888), 2 + k * 2.5, 1.9, -W2 - 1.8));
    // vía con durmientes pintados (se ven pasar: referencia de velocidad)
    const vtex = C.canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#a7a196'; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < .5 ? '#8f897e' : '#bdb7ab'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#7a5a3c'; g.fillRect(20, 6, 26, h - 12); g.fillRect(84, 6, 26, h - 12); g.fillStyle = '#3d3d42'; g.fillRect(0, 14, w, 6); g.fillRect(0, h - 20, w, 6); });
    vtex.wrapS = 1000; vtex.repeat.set(110, 1);
    // tablas de distancia y postes a lo largo de la vía: para saber cuánto falta
    const sign = (txt, bg) => { const t = C.canvasTex(256, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeRect(6, 6, w - 12, h - 12); g.font = '900 78px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2 + 4); }); return new TH.Mesh(new TH.PlaneGeometry(1.7, .85), new TH.MeshBasicMaterial({ map: t })); };
    for (let d = 10; d <= 70; d += 10) { const x = -d, s = sign(d + ' m', d <= 20 ? '#e0402a' : d <= 40 ? '#e8a21a' : '#2f8f4e'); s.position.set(x, 1.15, W2 + .9); sc.add(s); sc.add(mesh(new TH.CylinderGeometry(.06, .06, 1.1, 6), Mt(0x555555), x, .55, W2 + .88)); }
    for (let x = -120; x <= 30; x += 7.5) { const pz = -W2 - (x > -9 && x < 13 ? 2.6 : .7); sc.add(mesh(new TH.CylinderGeometry(.09, .12, 4.6, 6), Mt(0x6f7378), x, 2.3, pz)); sc.add(mesh(new TH.BoxGeometry(.12, .12, n * LZ * .9 + .6), Mt(0x6f7378), x, 4.4, pz + n * LZ * .45 + .3)); }
    sc.add(mesh(new TH.BoxGeometry(160, .02, .03), Mt(0x333333), -45, 4.25, 0));
    // paisaje: cerezos, pinos y arrozales a los lados (detrás de la vía y bajitos delante)
    const PT = G.FZ_PARTS || {};
    for (let x = -118; x <= 34; x += rnd(4.5, 7)) { const back = PT.tree && Math.random() < .5 ? PT.tree(rnd(1, 1.5)) : PT.pine && PT.pine(rnd(1.1, 1.7)); if (back) { back.position.set(x, 0, -W2 - rnd(5, 9) - (x > -11 && x < 15 ? 2 : 0)); back.rotation.y = rnd(0, 6.3); sc.add(back); } }
    for (let x = -114; x <= 30; x += rnd(9, 14)) { if (x > -4 && x < 4) continue; const b = mesh(new TH.SphereGeometry(rnd(.5, .8), 10, 8), Mt([0x5f9a48, 0x6fae52, 0xf3a9c4][Math.floor(rnd(0, 3))], { roughness: .9 }), x, .25, W2 + rnd(2.2, 3.2)); b.scale.y = .6; sc.add(b); }
    for (let k = 0; k < 6; k++) sc.add(mesh(new TH.BoxGeometry(14, .05, 9), Mt(k % 2 ? 0x7fb2c4 : 0x8cc06a, { roughness: .4 }), -100 + k * 20, .03, -W2 - 14));
    const P = []; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * LZ; const bal = new TH.Mesh(new TH.PlaneGeometry(220, 1.4), new TH.MeshStandardMaterial({ map: vtex, roughness: 1 })); bal.rotation.x = -Math.PI / 2; bal.position.set(-80, .04, z); sc.add(bal);
      const ln = mesh(new TH.BoxGeometry(.25, .05, 1.7), new TH.MeshBasicMaterial({ color: 0xffd23a }), 0, .1, z); sc.add(ln); const post = mesh(new TH.CylinderGeometry(.05, .05, 2, 6), Mt(0x333333), 0, 1, z + .85); sc.add(post); const sg = X().emojiSprite('🟡', 1.1); sg.position.set(0, 2.1, z + .85); sc.add(sg); const tr = train(col(i)); tr.position.set(X0 - 5, 0, z); sc.add(tr);
      const mon = await C.makeMon(S0.pl[i].c, .9); mon.position.set(-4.4, 1.2, 0); mon.rotation.y = Math.PI / 2; tr.add(mon); P.push({ tr, mon, z, tot: 0, cpu: cpu(S0, i) }); }
    const goal = sign('🏁', '#ffd23a'); goal.scale.set(.8, 1.4, 1); goal.position.set(0, 3.1, -W2 - .2); sc.add(goal);
    const tg = F.tags(st, P.map(p => p.tr), 'sm'); P.forEach((p, i) => { p.tr.userData.tagY = 2.2; tg.set(i, '📏 0'); });
    // cámara que SIEMPRE encuadra a todos los trenes y la meta (x = 0): busca la distancia justa cada cuadro
    const up = V3(0, 1, 0), dirL = V3(-.12, .6, 1).normalize(), dirP = V3(-.7, 1.7, .6).normalize();
    const fit = (xs) => { const lo = Math.min(...xs), hi = Math.max(...xs), c = V3((lo + hi) / 2, .8, 0), dir = st.portrait ? dirP : dirL, f = dir.clone().negate(), r = f.clone().cross(up).normalize(), u = r.clone().cross(f), tv = Math.tan(st.cam.fov * Math.PI / 360), ta = tv * st.cam.aspect;
      const pts = []; xs.forEach(x => [-W2 - .4, W2 + .9].forEach(z => [0, 2.6].forEach(y => pts.push(V3(x, y, z)))));
      const ok = (d) => { const pos = c.clone().addScaledVector(dir, d); return pts.every(p => { const v = p.clone().sub(pos), zv = v.dot(f); return zv > 1 && Math.abs(v.dot(r) / (zv * ta)) < .86 && Math.abs(v.dot(u) / (zv * tv)) < .78; }); };
      let a = 6, b = 220; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } st.camAt.copy(c); st.camT.copy(c).addScaledVector(dir, b); };
    const frame = () => { const xs = [-3, 4]; P.forEach(p => { if (p.x > X0 - 12) xs.push(p.x + 1.4, p.x - 5.2); }); fit(xs); };
    P.forEach(p => { p.x = X0; }); frame(); st.camP.copy(st.camT);
    const off = C.pads(S0.pl, 'tap', (i) => { const p = P[i]; if (!st._fzGo || p.brake) return; p.brake = true; C.tone(900, 0, .6, 'sawtooth', .02, 300); });
    for (let r = 0; r < 3; r++) { const v0 = [26, 30, 34][r] + rnd(-2, 2), A = rnd(13, 17); // frenado (u/s²)
      P.forEach((p, i) => { Object.assign(p, { x: X0, v: v0, brake: false, stop: false }); p.tr.position.x = X0; tg.set(i, `📏 ${p.tot.toFixed(1)}`); p.cpuAt = -(v0 * v0) / (2 * A) + rnd(-2.6, 2.6); });
      frame(); tg.place(); await C.banner(`Tren ${r + 1} de 3`, 900); await C.countdown(); st._fzGo = true; C.tone(1200, 0, .4, 'sine', .04);
      await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { if (p.stop) return; if (p.cpu && !p.brake && p.x >= p.cpuAt) p.brake = true; if (p.brake) p.v = Math.max(0, p.v - A * dt); p.x += p.v * dt; if (p.v <= 0 || p.x > 25) { p.stop = true; p.v = 0; } p.tr.position.x = p.x; });
        frame(); st.camP.lerp(st.camT, 1 - Math.exp(-dt * 9)); tg.place(); return P.every(p => p.stop); });
      st._fzGo = false; frame(); await sleep(500);
      P.forEach((p, i) => { const d = p.x, e = d > 0 ? d * 1.5 : -d; p.tot += e; const txt = Math.abs(d) < .3 ? '¡PERFECTO!' : d > 0 ? `+${d.toFixed(1)} m` : `${d.toFixed(1)} m`; H5().pop(st, V3(p.x, 2.6, p.z), txt, Math.abs(d) < .3 ? '#ffd23a' : d > 0 ? '#ff8a8a' : '#fff'); tg.set(i, `📏 ${p.tot.toFixed(1)}`); if (Math.abs(d) < .3) { C.sfx.coin(3); act(p.mon, 'cheer', 1.4); } }); tg.place(); await sleep(1800); }
    off(); const order = F.rankBy(n, i => -P[i].tot); await win(st, P, order, p => p.tr); tg.rm(); return order; } };

// ===================== 5) Yukidaruma: rueda tu bola de nieve =====================
// ---------- Fogata detallada (Muñeco Gigante): piedras, leños en tipi, brasas, llamas con shader, chispas, humo y nieve derretida ----------
const FLAME_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FLAME_FS = 'uniform float uT, uSeed, uK; uniform vec3 uC1, uC2, uC3; varying vec2 vUv;\n' +
  'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
  'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }\n' +
  'float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(p); p *= 2.03; a *= 0.5; } return v; }\n' +
  'void main(){ float y = vUv.y; float nz = fbm(vec2(vUv.x * 3.0 + uSeed, y * 2.6 - uT * 2.4)); float nz2 = fbm(vec2(vUv.x * 6.0 - uSeed, y * 5.0 - uT * 4.0));\n' +
  '  float x = (vUv.x - 0.5) * 2.0 + (nz - 0.5) * 1.1 * y + sin(uT * 3.0 + uSeed + y * 4.0) * 0.08 * y;\n' +
  '  float w = mix(0.95, 0.0, pow(y, 1.15)); float d = abs(x) / max(w, 0.001); float top = y + (nz2 - 0.5) * 0.55;\n' +
  '  float body = smoothstep(1.0, 0.45, d) * smoothstep(1.0, 0.5, top) * smoothstep(0.0, 0.1, y);\n' +
  '  float core = smoothstep(0.65, 0.0, d) * smoothstep(0.75, 0.15, top);\n' +
  '  vec3 c = mix(uC3, uC2, smoothstep(0.0, 0.6, body)); c = mix(c, uC1, core);\n' +
  '  float a = clamp(body * 1.25, 0.0, 1.0) * uK; if (a < 0.01) discard; gl_FragColor = vec4(c, a); }';
const fogata = (st, sc) => { const TH = T(), C = X(), g = new TH.Group(), U = [];
  // nieve derretida: charco oscuro y bordo de nieve alrededor
  const wet = new TH.Mesh(new TH.CircleGeometry(1.45, 32), new TH.MeshStandardMaterial({ color: 0x8d97a6, roughness: .35, metalness: .1, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); wet.rotation.x = -Math.PI / 2; wet.position.y = .015; g.add(wet);
  const dirt = new TH.Mesh(new TH.CircleGeometry(.95, 28), new TH.MeshStandardMaterial({ color: 0x241a14, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); dirt.rotation.x = -Math.PI / 2; dirt.position.y = .02; g.add(dirt);
  const berm = mesh(new TH.TorusGeometry(1.6, .16, 8, 36), Mt(0xffffff, { roughness: .95 })); berm.rotation.x = Math.PI / 2; berm.scale.z = .55; berm.position.y = .02; g.add(berm);
  // anillo de piedras redondeadas
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + rnd(-.08, .08), s = rnd(.17, .24), c = new TH.Color().setHSL(rnd(.05, .6), rnd(.04, .1), rnd(.13, .21));
    const r = mesh(new TH.IcosahedronGeometry(s, 1), Mt(c.getHex(), { roughness: .7, flatShading: true })); r.position.set(Math.cos(a) * .82, s * .55, Math.sin(a) * .82); r.scale.set(rnd(1, 1.35), rnd(.65, .85), rnd(.9, 1.2)); r.rotation.set(rnd(0, 3), a, rnd(0, 3)); g.add(r); }
  // leños con corteza y corte claro con anillos
  const ringT = C.canvasTex(64, 64, (q) => { q.fillStyle = '#c99a62'; q.fillRect(0, 0, 64, 64); q.strokeStyle = '#8a5f34'; q.lineWidth = 2; for (let r = 6; r < 32; r += 6) { q.beginPath(); q.arc(32, 32, r, 0, 7); q.stroke(); } q.fillStyle = '#2a1a10'; q.beginPath(); q.arc(32, 32, 31, 0, 7); q.lineWidth = 5; q.strokeStyle = '#2a1a10'; q.stroke(); });
  const barkT = C.canvasTex(64, 128, (q) => { q.fillStyle = '#5a3a22'; q.fillRect(0, 0, 64, 128); for (let k = 0; k < 26; k++) { q.strokeStyle = k % 2 ? '#3a2414' : '#7a5232'; q.lineWidth = rnd(1, 3); q.beginPath(); const x = rnd(0, 64); q.moveTo(x, 0); q.bezierCurveTo(x + rnd(-6, 6), 40, x + rnd(-6, 6), 90, x + rnd(-4, 4), 128); q.stroke(); }
    const gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(20,10,5,.85)'); gr.addColorStop(.35, 'rgba(20,10,5,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 128); });
  const barkM = Mt(0xffffff, { map: barkT, roughness: 1, emissive: 0xff4a10, emissiveIntensity: 0 }), endM = Mt(0xffffff, { map: ringT, roughness: .9 });
  const charM = new TH.MeshStandardMaterial({ color: 0x1a0e08, emissive: 0xff4a10, emissiveIntensity: .6, roughness: 1 }); const log = (len, rad, top = endM) => { const m = new TH.Mesh(new TH.CylinderGeometry(rad * .8, rad * 1.08, len, 10, 1), [barkM, top, endM]); m.castShadow = true; return m; };
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3, l = log(1.05, rnd(.07, .09), charM), p = new TH.Group(); p.rotation.y = -a; l.position.set(.24, .44, 0); l.rotation.z = .55; p.add(l); g.add(p); }
  for (let k = 0; k < 2; k++) { const l = log(1.3, .1); l.rotation.z = Math.PI / 2; l.rotation.y = k ? .9 : -.6; l.position.y = .1; g.add(l); }
  // brasas que laten
  const emb = []; for (let k = 0; k < 14; k++) { const s = rnd(.05, .1), m = mesh(new TH.IcosahedronGeometry(s, 0), new TH.MeshStandardMaterial({ color: 0x2a1408, emissive: k % 3 ? 0xff5a10 : 0xffa030, emissiveIntensity: 1.5, roughness: 1, flatShading: true })); const a = rnd(0, 7), r = rnd(0, .55); m.position.set(Math.cos(a) * r, .05, Math.sin(a) * r); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.castShadow = false; g.add(m); emb.push([m, rnd(0, 7), rnd(2, 5)]); }
  // llamas: tres capas que siempre miran a la cámara
  const fl = [[.9, 1.4, 0xc8240a, 0xff6a14, 0xffb030, .9, -.32], [.9, 1.5, 0xc8240a, 0xff6a14, 0xffb030, .9, .3], [1.7, 2.2, 0xc8240a, 0xff6a14, 0xffb030, .95, 0], [1.2, 1.7, 0xff5a10, 0xff9a20, 0xffdc6a, 1, 0], [.65, 1.0, 0xffa020, 0xffd860, 0xfffbe8, 1, 0]].map(([w, h, c3, c2, c1, k, ox], i) => {
    const u = { uT: { value: 0 }, uSeed: { value: rnd(0, 50) }, uK: { value: k }, uC1: { value: new TH.Color(c1) }, uC2: { value: new TH.Color(c2) }, uC3: { value: new TH.Color(c3) } };
    const m = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.ShaderMaterial({ uniforms: u, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, side: TH.DoubleSide, fog: false }));
    m.renderOrder = 5 + i; g.add(m); U.push(u); return { m, h, k, ox }; });
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff9030, transparent: true, depthWrite: false, opacity: .4, fog: false })); glow.scale.set(2.2, 2.2, 1); glow.position.y = .9; glow.renderOrder = 4; g.add(glow);
  const pool = new TH.Mesh(new TH.CircleGeometry(1.9, 32), new TH.MeshBasicMaterial({ map: st.glow, color: 0xff7a20, transparent: true, opacity: .3, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = .03; pool.renderOrder = 3; g.add(pool);
  const light = new TH.PointLight(0xff8a30, 9, 7, 2); light.position.y = 1; g.add(light);
  // chispas que suben y se apagan
  const NS = 26, sp = new Float32Array(NS * 3), sv = []; for (let k = 0; k < NS; k++) sv.push({ l: rnd(0, 1.6), vx: 0, vz: 0, vy: 0 });
  const sg = new TH.BufferGeometry(); sg.setAttribute('position', new TH.Float32BufferAttribute(sp, 3)); const spk = new TH.Points(sg, new TH.PointsMaterial({ map: st.glow, color: 0xffb040, size: .16, transparent: true, depthWrite: false, fog: false })); spk.frustumCulled = false; spk.renderOrder = 8; g.add(spk);
  // humo suave
  const smT = C.canvasTex(64, 64, (q) => { const gr = q.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); });
  const smoke = []; for (let k = 0; k < 6; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smT, color: 0x6a6a72, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 2; g.add(s); smoke.push({ s, t: k / 6 }); }
  // vapor al tocar la fogata
  const steam = []; let boost = 0, hiss = 0;
  g.userData.hit = () => { hiss = .5; for (let k = 0; k < 8; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smT, color: 0xffffff, transparent: true, depthWrite: false, opacity: .9 })); s.position.set(rnd(-.4, .4), .6, rnd(-.4, .4)); s.renderOrder = 9; g.add(s); steam.push({ s, t: 0, vx: rnd(-.6, .6), vz: rnd(-.6, .6) }); } };
  const cam = st.cam, tmp = new TH.Vector3(), up = new TH.Vector3(), rt = new TH.Vector3(); let last = null;
  const upd = (t) => { const dt = last == null ? .016 : Math.min(.05, t - last); last = t; up.set(0, 1, 0).applyQuaternion(cam.quaternion); rt.set(1, 0, 0).applyQuaternion(cam.quaternion);
    hiss = Math.max(0, hiss - dt); const dip = hiss > .25 ? .45 : 1 + hiss * 1.2; boost += (dip - boost) * Math.min(1, dt * 8);
    const fk = (.92 + Math.sin(t * 9.1) * .05 + Math.sin(t * 23.7) * .03) * boost;
    fl.forEach((f, i) => { f.m.quaternion.copy(cam.quaternion); U[i].uT.value = t; const sy = fk * (1 + Math.sin(t * 5 + i) * .04); f.m.scale.set(1, sy, 1); f.m.position.copy(up).multiplyScalar(f.h * sy / 2 - .05).add(tmp.set(0, .18, 0)).addScaledVector(rt, f.ox); });
    light.intensity = 9 * fk + Math.sin(t * 17) * .8; glow.material.opacity = .35 + .12 * fk; pool.material.opacity = .22 + .1 * fk;
    barkM.emissiveIntensity = .15 + .1 * Math.sin(t * 6); emb.forEach(([m, ph, sp2]) => { m.material.emissiveIntensity = 1.1 + Math.sin(t * sp2 + ph) * .7; });
    const pa = sg.attributes.position; sv.forEach((v, k) => { v.l -= dt; if (v.l <= 0) { v.l = rnd(.8, 1.7); pa.setXYZ(k, rnd(-.25, .25), rnd(.3, .7), rnd(-.25, .25)); v.vx = rnd(-.35, .35); v.vz = rnd(-.35, .35); v.vy = rnd(1.4, 2.6) * (hiss > 0 ? 1.6 : 1); }
      pa.setXYZ(k, pa.getX(k) + (v.vx + Math.sin(t * 3 + k) * .3) * dt, pa.getY(k) + v.vy * dt, pa.getZ(k) + v.vz * dt); }); pa.needsUpdate = true;
    smoke.forEach((m) => { m.t = (m.t + dt * .22) % 1; const q = m.t; m.s.position.set(Math.sin(q * 5 + m.t * 9) * .25 + q * .5, 1.7 + q * 2.6, Math.cos(q * 4) * .2); m.s.scale.setScalar(.6 + q * 1.8); m.s.material.opacity = .32 * Math.sin(q * Math.PI); });
    for (let k = steam.length - 1; k >= 0; k--) { const m = steam[k]; m.t += dt; const q = m.t / .9; m.s.position.x += m.vx * dt; m.s.position.z += m.vz * dt; m.s.position.y += 2.2 * dt; m.s.scale.setScalar(.5 + q * 1.4); m.s.material.opacity = .85 * (1 - q); if (q >= 1) { g.remove(m.s); m.s.material.dispose(); steam.splice(k, 1); } } };
  st.upd.push(upd); upd(0); sc.add(g); return g; };
// ---------- Muñeco Gigante premium (2026-12-19): bola con textura de nieve compacta y grumos, surco que deja al rodar, montones de nieve modelados y muñeco final con carita ----------
const SVG_YUKI = '<svg viewBox="0 0 16 20" style="width:.8em;height:1em;vertical-align:-.12em;margin-right:.2em"><circle cx="8" cy="14" r="5.4" fill="#fff" stroke="#6a7a90" stroke-width="1"/><circle cx="8" cy="6.6" r="3.8" fill="#fff" stroke="#6a7a90" stroke-width="1"/><path d="M4.6 3.6h6.8l-.8-3h-5.2z" fill="#d7261e" stroke="#7a1010" stroke-width=".6"/><circle cx="6.7" cy="6.3" r=".6" fill="#222"/><circle cx="9.3" cy="6.3" r=".6" fill="#222"/><path d="M8 7.2l2.4.7-2.4.4z" fill="#ff8a1a"/><path d="M3.6 10.3c2.6 1.2 6.2 1.2 8.8 0" stroke="#d7261e" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const YK = {}; const ykOnce = (k, f) => YK[k] || (YK[k] = f());
// nieve compacta: granos azulados, capas enrolladas y destellos
const snowTex = () => ykOnce('snow', () => X().canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f6f9fe'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(150,175,215,${rnd(.08, .2)})`; g.lineWidth = rnd(1.5, 5); g.beginPath(); const y = rnd(0, h), ph = rnd(0, 6); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .02 + ph) * 6); g.stroke(); }
  for (let k = 0; k < 2600; k++) { const c = Math.random() < .55; g.fillStyle = c ? `rgba(140,165,205,${rnd(.06, .22)})` : `rgba(255,255,255,${rnd(.4, .9)})`; const s = rnd(1, c ? 4.5 : 3); g.beginPath(); g.arc(rnd(0, w), rnd(0, h), s, 0, 7); g.fill(); }
  for (let k = 0; k < 70; k++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(2, 5); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); } }));
// surco: banda de nieve aplastada con bordes levantados (blanca; el color va por instancia)
const trackTex = () => ykOnce('trk', () => X().canvasTex(64, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.12, 'rgba(255,255,255,.95)'); gr.addColorStop(.22, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(255,255,255,.7)'); gr.addColorStop(.78, 'rgba(255,255,255,.55)'); gr.addColorStop(.88, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .6)})`; g.fillRect(rnd(10, 54), rnd(0, 64), rnd(1, 3), rnd(2, 6)); } }));
const carrotTex = () => ykOnce('car', () => X().canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#ff8a1a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,70,0,.5)'; g.lineWidth = 2; for (let y = 6; y < h; y += rnd(6, 11)) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd(-2, 2)); g.stroke(); } }));
const knitTex = (c) => ykOnce('knit' + c, () => X().canvasTex(128, 64, (g, w, h) => { g.fillStyle = hexS(c); g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, 24, w, 8); g.fillRect(0, 40, w, 4);
  for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 5); g.lineTo(x + 6, y); g.stroke(); } }));
// montón de nieve: domo irregular con dos grumos (geometría indexada lisa), base a -.12 para mantener la colisión de antes
const domeGeo = (cx, cz, r, hgt, seed) => { const TH = T(), g = new TH.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .14 * Math.sin(x * 9 + seed) * Math.sin(z * 8 + seed * 2) + .08 * Math.sin(y * 11 + x * 5); p.setXYZ(i, cx + x * k, y * hgt / r * (y > .01 ? k : 1) - .12, cz + z * k); } g.computeVertexNormals(); return g; };
const mergeIdx = (gs) => { const TH = T(), pos = [], nor = [], uv = [], idx = []; let o = 0; gs.forEach(g => { const p = g.attributes.position; pos.push(...p.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); g.index.array.forEach(i => idx.push(i + o)); o += p.count; });
  const m = new TH.BufferGeometry(); m.setIndex(idx); m.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); m.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); m.computeBoundingSphere(); return m; };
const pileGeos = () => ykOnce('piles', () => [0, 1, 2].map(v => mergeIdx([domeGeo(0, 0, .52, .3, v * 3.1), domeGeo(.32, .18 - v * .1, .24, .17, v + 7), domeGeo(-.28, -.2 + v * .12, .2, .14, v + 13)])));
// muñeco: piezas en unidades de la bola (r = 1); se escala con su tamaño
const snowman = (c) => { const TH = T(), g = new TH.Group(), snowM = ykOnce('snowM', () => new TH.MeshStandardMaterial({ map: snowTex(), roughness: .88 }));
  const HC = new TH.Vector3(0, 1.48, 0), HR = .62, on = (cen, rad, dx, dy) => new TH.Vector3(dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))).multiplyScalar(rad).add(cen);
  const head = new TH.Mesh(ykOnce('headG', () => new TH.SphereGeometry(HR, 28, 20)), snowM); head.position.copy(HC); head.castShadow = true; g.add(head);
  // carbón: ojos, sonrisa y botones en una sola malla
  const B = G.FZ_FX2.B(), coal = 0x1d1e24; [-1, 1].forEach(s => { const e = on(HC, HR, s * .3, .2); B.add('ico1', e.x, e.y, e.z, .13, .15, .09, coal); const hl = on(HC, HR + .045, s * .3 - .03, .24); B.add('sph', hl.x, hl.y, hl.z, .035, .035, .02, 0xffffff); });
  for (let k = 0; k < 5; k++) { const t = k / 4 * 2 - 1, m = on(HC, HR, t * .24, -.2 - .08 * (1 - t * t)); B.add('ico1', m.x, m.y, m.z, .07, .07, .06, coal); }
  [.42, .08, -.26].forEach(y => { const b = on(new TH.Vector3(0, 0, 0), 1, 0, y); B.add('ico1', b.x, b.y, b.z, .14, .14, .09, coal); });
  // ramas: brazos con ramitas
  [-1, 1].forEach(s => { const a = [s * .92, .25, .1], b = [s * 1.75, .82, .18], m = [s * 1.42, .58, .15]; B.seg(a, b, .045, .03, 0x5a3a22).seg(m, [s * 1.6, 1.05, .1], .025, .015, 0x5a3a22).seg([s * 1.62, .72, .17], [s * 1.95, .78, .25], .02, .012, 0x5a3a22).seg(b, [s * 1.92, 1.02, .2], .018, .01, 0x5a3a22).seg(b, [s * 2.0, .78, .12], .018, .01, 0x6a4a2a); });
  const parts = B.mesh({ m: { flatShading: false, roughness: .45 } }); g.add(parts);
  // nariz de zanahoria
  const nose = new TH.Mesh(ykOnce('noseG', () => new TH.ConeGeometry(.085, .5, 12).rotateX(Math.PI / 2).translate(0, 0, .25)), ykOnce('noseM', () => new TH.MeshStandardMaterial({ map: carrotTex(), roughness: .6 }))); nose.position.copy(on(HC, HR - .02, 0, .02)); nose.rotation.x = .08; g.add(nose);
  // mejillas
  const blush = ykOnce('blushM', () => new TH.MeshBasicMaterial({ color: 0xff8aa6, transparent: true, opacity: .55, depthWrite: false })); [-1, 1].forEach(s => { const m = new TH.Mesh(ykOnce('blushG', () => new TH.CircleGeometry(.08, 16)), blush), p = on(HC, HR + .006, s * .42, -.05); m.position.copy(p); m.lookAt(p.clone().sub(HC).multiplyScalar(2).add(HC)); m.scale.y = .7; g.add(m); });
  // cubeta de lata pintada del color del jugador, con aro, costillas y asa
  const metal = ykOnce('tinM', () => new TH.MeshStandardMaterial({ color: 0xc9d2dc, roughness: .3, metalness: .75 })), paint = new TH.MeshStandardMaterial({ color: c, roughness: .35, metalness: .3 });
  const hat = new TH.Group(); hat.position.set(.06, HC.y + HR * .78, -.04); hat.rotation.set(-.12, 0, -.2); g.add(hat);
  hat.add(new TH.Mesh(ykOnce('bkG', () => new TH.CylinderGeometry(.33, .42, .46, 24, 1, true)), paint)); hat.children[0].position.y = .23; hat.children[0].material.side = 2;
  const top = new TH.Mesh(ykOnce('bkT', () => new TH.CircleGeometry(.33, 24).rotateX(-Math.PI / 2)), paint); top.position.y = .46; hat.add(top);
  [[0, .43, .03], [.46, .34, .02], [.24, .385, .016]].forEach(([y, r, t]) => { const m = new TH.Mesh(new TH.TorusGeometry(r, t, 6, 28), metal); m.rotation.x = Math.PI / 2; m.position.y = y; hat.add(m); });
  const handle = new TH.Mesh(ykOnce('hdlG', () => new TH.TorusGeometry(.4, .014, 5, 20, Math.PI)), metal); handle.position.y = .12; handle.rotation.set(0, Math.PI / 2, Math.PI * .9); hat.add(handle);
  // bufanda tejida del color del jugador con dos puntas y flecos
  const knit = new TH.MeshStandardMaterial({ map: knitTex(c), roughness: .95 }); const sc = new TH.Mesh(ykOnce('scfG', () => new TH.TorusGeometry(.56, .13, 10, 32)), knit); sc.rotation.x = Math.PI / 2 - .08; sc.scale.set(1, 1, .75); sc.position.y = .93; g.add(sc);
  [[.26, -.18, .1], [.42, -.1, -.12]].forEach(([x, rz, ry], k) => { const t = new TH.Mesh(ykOnce('tailG', () => new TH.BoxGeometry(.2, .62, .07).translate(0, -.31, 0)), knit); t.position.set(x, .9, .56 - k * .06); t.rotation.set(-.25, ry, rz); g.add(t);
    const fr = new TH.Mesh(ykOnce('frG', () => new TH.BoxGeometry(.2, .08, .05).translate(0, -.66, 0)), ykOnce('frM', () => new TH.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }))); t.add(fr); });
  g.traverse(o => { if (o.isMesh && o !== head) o.castShadow = true; }); return g; };
// Los objetivos se eligen a intervalos de reacción, no en cada fotograma.
const rumboNieve = (p, piles, fires, t) => {
  if (p.pensar>t) return;
  const nivel=p.cpu-1, pos=p.g.position;
  p.pensar=t+[.44,.29,.17][nivel];
  let mejor=Infinity,dx=0,dz=0;
  for(const m of piles) {
    if(!m.visible||m.userData.go) continue;
    const x=m.position.x-pos.x,z=m.position.z-pos.z,d=Math.hypot(x,z);
    const coste=d*(m.userData.hielo ? [.95,.78,.65][nivel] : 1);
    if(coste<mejor) {mejor=coste;dx=x;dz=z;}
  }
  for(const f of fires) {
    const x=pos.x-f.position.x,z=pos.z-f.position.z,d=Math.hypot(x,z);
    if (d>.001 && d<1.82+p.r) {
      const peso=(1.82+p.r-d)*(1.1+.46*nivel)/d;
      dx+=x*peso;dz+=z*peso;
    }
  }
  const l=Math.hypot(dx,dz)||1, empuje=[.62,.76,.88][nivel];
  p.ix=dx/l*empuje;p.iz=dz/l*empuje;
};
const tamanoNieve = radio => Math.round(radio*100);
MINI.yukidaruma = { noDress: true, n: 'Muñeco Gigante', e: '雪', d: 'Rueda sobre la nieve. Los montones blancos suman 7 y los azules con un cristal suman 14. Aléjate del fuego. Gana el muñeco más grande en 25 segundos.', how: () => 'Rueda con la palanca',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#b9d8ff', '#e8f3ff', '#ffffff'); st.setScene(sc); const n = S0.pl.length, D = 25, R = 9;
    F.floor(sc, 0xf4f8ff, 120); if (!(G.FZ_PAIS2 && G.FZ_PAIS2.on())) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, t = G.FZ_PARTS.pine(rnd(1.2, 1.8)); t.position.set(Math.cos(a) * (R + 3), 0, Math.sin(a) * (R + 3)); sc.add(t); t.traverse(o => { if (o.isMesh && o.position.y > .8) { o.material = o.material.clone(); o.material.color.lerp(new TH.Color(0xffffff), .35); } }); }
    const lan = G.FZ_PARTS.lanternStone(1.4); lan.position.set(0, 0, -R - 1); sc.add(lan); paisYuki(st, sc, R);
    const snowM = ykOnce('snowM', () => new TH.MeshStandardMaterial({ map: snowTex(), roughness: .88 }));
    const piles=[],fires=[],FP=[[-4,-2],[4,-2],[0,4]];
    const spot = (m,jugadores) => {
      // Ni fuera del radio alcanzable ni encima de una fogata.
      let best=-Infinity;
      for(let k=0;k<30;k++) {
        const a=rnd(0,Math.PI*2), r=Math.sqrt(Math.random())*(R-.68),x=Math.cos(a)*r,z=Math.sin(a)*r;
        if (FP.some(([fx,fz])=>Math.hypot(x-fx,z-fz)<2.2)) continue;
        let margen=2;
        // No obsequiar una recogida bajo una bola al reaparecer.
        if(jugadores) for(const p of jugadores) {
          const pos=p.g.position;
          margen=Math.min(margen,Math.hypot(pos.x-x,pos.z-z)-p.r);
        }
        for(const q of piles) if(m!==q && !q.userData.go) margen=Math.min(margen,Math.hypot(q.position.x-x,q.position.z-z));
        if(margen>best) {best=margen;m.position.set(x,.12,z);}
        if(best>1.14) break;
      }
      if(best===-Infinity) m.position.set(0,.12,-7);
      m.rotation.y=rnd(0,7);
    };
    const cristal=new TH.BufferGeometry(),vertices=[];
    for(let k=0;k<4;k++) {
      const a=k*Math.PI/2,b=a+Math.PI/2;
      vertices.push(0,1,0,Math.cos(b),0,Math.sin(b),Math.cos(a),0,Math.sin(a),
        0,-1,0,Math.cos(a),0,Math.sin(a),Math.cos(b),0,Math.sin(b));
    }
    cristal.setAttribute('position',new TH.Float32BufferAttribute(vertices,3));cristal.computeVertexNormals();
    const azul=Mt(0x61c4fa,{roughness:.33,emissive:0x267abb,emissiveIntensity:.32});
    const copo=Mt(0xc2fcff,{emissive:0x65ccfc,emissiveIntensity:.46,flatShading:true});
    const baseNieve=Mt(0xb3d7fa,{roughness:.85});
    const addPile = () => {
      const hielo=piles.length%((st.edicion==='g:yukidaruma') ? 3 : 6)===0;
      const m=mesh(pileGeos()[piles.length%3],hielo?azul:baseNieve);
      m.userData.hielo=hielo;
      if(hielo){
        const punta=mesh(cristal,copo);punta.scale.set(.23,.44,.23);punta.position.y=.73;
        m.add(punta);
      }
      m.castShadow=false;spot(m);sc.add(m);piles.push(m);
    };
    for (let k = 0; k < 22; k++) addPile();
    for (let k = 0; k < 3; k++) { const f = fogata(st, sc); f.position.set(FP[k][0], 0, FP[k][1]); fires.push(f); }
    // surcos en la nieve: una sola malla instanciada para todos
    const NT = 70 * n, trk = new TH.InstancedMesh(new TH.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new TH.MeshStandardMaterial({ map: trackTex(), transparent: true, depthWrite: false, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }), NT);
    trk.renderOrder = 1; trk.receiveShadow = true; trk.frustumCulled = false; sc.add(trk); const dm = new TH.Object3D(), tAge = new Float32Array(NT).fill(99), cA = new TH.Color(0xb8c8e2), cB = new TH.Color(0xf4f7fc), cT = new TH.Color(); let tHead = 0;
    dm.scale.set(0, 0, 0); dm.updateMatrix(); for (let k = 0; k < NT; k++) { trk.setMatrixAt(k, dm.matrix); trk.setColorAt(k, cB); }
    const lumpG = ykOnce('lumpG', () => new TH.SphereGeometry(.17, 10, 7)), lumpM = snowM, UPV = V3(0, 1, 0);
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 4, g = new TH.Group(); g.position.set(Math.cos(a) * 6, 0, Math.sin(a) * 6); sc.add(g);
      const ball = mesh(ykOnce('ballG', () => new TH.SphereGeometry(1, 32, 22)), snowM); g.add(ball);
      for (let k = 0; k < 9; k++) { const l = new TH.Mesh(lumpG, lumpM), v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); l.quaternion.setFromUnitVectors(UPV, v); l.position.copy(v.multiplyScalar(.95)); l.scale.set(rnd(.8, 1.4), rnd(.35, .5), rnd(.7, 1.2)); ball.add(l); }
      const ring = mesh(new TH.TorusGeometry(1, .06, 6, 24), Mt(col(i))); ring.rotation.x = Math.PI / 2; g.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, 1); sc.add(mon); P.push({ g, ball, ring, mon, r: .35, vx: 0, vz: 0, ix: 0, iz: 0, cpu: cpu(S0, i), hurt: 0, lx: g.position.x, lz: g.position.z }); }
    let aspecto;
    const encuadrar = () => {
      if(aspecto===st.cam.aspect) return;
      aspecto=st.cam.aspect;
      const ancho=10.4/(Math.tan(st.cam.fov*Math.PI/360)*aspecto);
      const d=Math.max(21.7,ancho+2.5);
      st.look(V3(0,0,1.05),d*.68/(st.portrait?1.30:1),d*.74/(st.portrait?1.25:1));
      st.camP.copy(st.camT);
    };
    encuadrar();
    // Esta feria hereda la tarjeta blanca de los controles. Tinta oscura también en nieve.
    const tg = F.tags(st, P.map(p => p.g), 'sm');
    const marcador = valor => SVG_YUKI+'<b style="color:#2b2346">'+valor+'</b>';
    const off = C.pads(S0.pl, 'stick', (i, dx, dy) => { P[i].ix = dx; P[i].iz = dy; }); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => {
      encuadrar();ck.set(t);
      for(const m of piles) {
        if(m.userData.hielo && m.visible) m.children[0].rotation.y=t*2;
        if(t>=m.userData.vuelve) {
          delete m.userData.vuelve;
          spot(m,P);m.visible=true;m.userData.go=0;m.scale.setScalar(.01);
          st.tween(320,q=>m.scale.setScalar(q*(1+Math.sin(q*Math.PI)*.25*(1-q))));
        }
      }
      P.forEach((p, i) => {
        if (p.cpu) rumboNieve(p,piles,fires,t);
        // Soltar cerca del fuego permite frenar sin invertir el rumbo.
        const sp = 7 / (1 + p.r * .5), eje = Math.hypot(p.ix,p.iz);
        const freno = eje < .14 || p.vx*p.ix + p.vz*p.iz < 0;
        const avance = 1 - Math.exp(-dt * (freno ? 8 : 3.12));
        p.vx += (p.ix / Math.max(1,eje) * sp - p.vx) * avance;
        p.vz += (p.iz / Math.max(1,eje) * sp - p.vz) * avance;
        const pos = p.g.position, startRadius = Math.hypot(pos.x, pos.z);
        if (startRadius > R - p.r) { pos.x *= (R - p.r) / startRadius; pos.z *= (R - p.r) / startRadius; }
        const x0 = pos.x, z0 = pos.z; pos.x += p.vx * dt; pos.z += p.vz * dt; const dd = Math.hypot(pos.x, pos.z); if (dd > R - p.r) { pos.x *= (R - p.r) / dd; pos.z *= (R - p.r) / dd; }
        // Solo cuenta el tramo propio, ya limitado al jardín y antes de los empujones.
        const dx = pos.x - x0, dz = pos.z - z0;
        p.ball.rotation.x += dz / p.r; p.ball.rotation.z -= dx / p.r; p.r += Math.hypot(dx, dz) * .012; // crece un poquito al rodar
        piles.forEach((m, k) => { if (m.visible && !m.userData.go && Math.hypot(m.position.x - pos.x, m.position.z - pos.z) < p.r + .4) { m.userData.go = 1; p.premio=m.userData.hielo ? 14 : 7;p.r += p.premio/100; p.copoHasta = t + .5; G.FZ_JUGO?.aplasta(p.ball, .45); C.tone(900 + p.r * 200, 0, .06, 'sine', .04); st.burst(m.position.clone().setY(.4), ['#ffffff', '#dcecff'], 7, { spd: 1.8, size: .22 });
        // Copo de seis ramas en la pila de hielo de doble crecimiento.
        if (m.userData.hielo) G.FZ_HUELLA?.(st,i,m,'M-3 12V1L-11-5L-9-10L-3-6L0-15L3-6L9-10L11-5L3 1V12Z','#6fe7ff',6,1.75+p.r,.36);
            st.tween(160, q => m.scale.set(1 - q, 1 - q * .8, 1 - q)).then(() => { m.visible = false; m.scale.set(1, 1, 1); });
            m.userData.vuelve=t+(m.userData.hielo?4.2:2.5);
          }
        });
        p.hurt -= dt;
        let cerca = false;
        fires.forEach(f => {
          const d = Math.hypot(pos.x - f.position.x, pos.z - f.position.z) - p.r;
          if (d < 1.6) cerca = true;
          if (d < .8 && p.hurt <= 0) {
            p.hurt = .5;
            const antes = p.r;
            // Una sola hoguera no puede borrar más de tres montones y un poco de rodadura.
            p.r = Math.max(.35, p.r - Math.min(.23, p.r * .2));
            p.perdida = Math.round(antes * 100) - Math.round(p.r * 100); f.userData.hit(); C.tone(200, 0, .3, 'sawtooth', .04, 90); st.burst(V3(pos.x, p.r, pos.z), ['#bfe8ff', '#fff'], 14, { spd: 2.5, size: .3 }); } });
        P.forEach((q, j) => { if (j <= i) return; const qp = q.g.position, ex = pos.x - qp.x, ez = pos.z - qp.z, d = Math.hypot(ex, ez), m = p.r + q.r; if (d < m && d > 0) { const k = (m - d) / 2; pos.x += ex / d * k; pos.z += ez / d * k; qp.x -= ex / d * k; qp.z -= ez / d * k;
          // Rebote con peso: la bola grande empuja y la chica sale rodando. No quita nieve.
          const nx = ex / d, nz = ez / d, rv = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz;
          if (rv < -.8) { const ma = p.r ** 3, mb = q.r ** 3, j = -1.75 * rv / (ma + mb); p.vx += nx * j * mb; p.vz += nz * j * mb; q.vx -= nx * j * ma; q.vz -= nz * j * ma;
            const f = Math.min(1.1, -rv / 5); G.FZ_JUGO?.aplasta(p.ball, f * .45, nx, 0, nz); G.FZ_JUGO?.aplasta(q.ball, f * .45, nx, 0, nz); G.FZ_JUGO?.golpe(V3(pos.x - nx * p.r, Math.min(p.r, q.r), pos.z - nz * p.r), .35 + f * .6, 0xcfe9ff); C.tone(130, 0, .12, 'sine', .08, 70); } } });
        pos.y = p.r; p.ball.scale.setScalar(p.r); p.ring.scale.setScalar(p.r * 1.03); p.ring.position.y = -p.r * .55;
        // surco: deja una huella cada tanto, del ancho de la bola
        const sx = pos.x - p.lx, sz = pos.z - p.lz, sl = Math.hypot(sx, sz), stp = .16 + p.r * .1; if (sl > stp) { dm.position.set((pos.x + p.lx) / 2, .02 + i * .002, (pos.z + p.lz) / 2); dm.rotation.set(0, Math.atan2(sx, sz), 0); dm.scale.set(p.r * 1.25, 1, sl * 1.25); dm.updateMatrix(); trk.setMatrixAt(tHead, dm.matrix); tAge[tHead] = 0; tHead = (tHead + 1) % NT; trk.instanceMatrix.needsUpdate = true; p.lx = pos.x; p.lz = pos.z; }
        if (Math.hypot(p.vx, p.vz) > .3) { let d = Math.atan2(-p.vx, -p.vz) - (p.ba == null ? Math.PI * 0 : p.ba); d = Math.atan2(Math.sin(d), Math.cos(d)); p.ba = (p.ba || 0) + d * (1 - Math.exp(-dt * 6)); } const ba = p.ba || 0, bk = V3(Math.sin(ba), 0, Math.cos(ba)); p.mon.position.set(pos.x + bk.x * (p.r + .45), 0, pos.z + bk.z * (p.r + .45)); p.mon.rotation.y = ba + Math.PI; // el personaje rodea la bola con suavidad para empujarla
        const ganancia = !cerca && p.hurt <= 0 && t < p.copoHasta;
        st.grada?.fase(i,p.hurt>0?'pena':ganancia?'alegria':cerca?'susto':'atento');
        tg.guia?.(i,p.hurt>0 ? null : Math.hypot(p.vx,p.vz)/sp,0,1,cerca);
        const alerta = p.hurt > 0 && p.perdida ? '−' + p.perdida : cerca && !p.cpu ? 'Calor' : ganancia ? '+'+p.premio : '';
        p.ring.material.color.set(cerca ? 0xff763e : col(i));
        const tam=tamanoNieve(p.r);
        p.g.userData.tagY=p.r+.34;
        if(p.marca===tam && p.aviso===alerta)return;
        p.marca=tam;p.aviso=alerta;
        tg.set(i, marcador(tam) +
          (alerta ? ' <b style="color:' + (ganancia ? '#096253' : '#ac2836') + '">' + alerta + '</b>' : '')); });
      // los surcos se van rellenando de nieve poco a poco
      for (let k = 0; k < NT; k++) { if (tAge[k] > 9) continue; tAge[k] += dt; cT.copy(cA).lerp(cB, Math.min(1, tAge[k] / 8)); trk.setColorAt(k, cT); } trk.instanceColor.needsUpdate = true;
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('¡A armar los muñecos!', 1100);
    // Todos los muñecos entran en la misma toma, incluso si hay empate.
    // Medir antes de montar cabezas y ramas, sin adelantar el resultado.
    const limites = new TH.Box3();
    for (const p of P) {
      const {x,y,z} = p.g.position, r = p.r;
      limites.expandByPoint(V3(x-r*1.92, y-r, z-r));
      limites.expandByPoint(V3(x+r*1.92, y+r*2.15, z+r));
    }
    const foco = limites.getCenter(V3()), talla = limites.getSize(V3());
    await F.instante(st, P.length*420+600, {
      foco, giro:.115, elevacion:.61, distancia:.66, pico:.45, tags:tg,
      ancho:talla.x*.56 + talla.z*.12, alto:talla.y*.56 + talla.z*.42
    }, async cine => {
      for (const [i,p] of P.entries()) {
        const sm = snowman(col(i)), s0 = p.r;
        p.g.add(sm); p.ring.visible = false; sm.scale.setScalar(.01);
        await st.tween(420, k => {
          const e = k < .7 ? k/.7*1.12 : 1.12-(k-.7)/.3*.12;
          sm.scale.setScalar(s0*e);
          if (cine) sm.rotation.y = (i%2 ? -.24 : .24)*(1-k);
        });
        st.burst(p.g.position.clone().add(V3(0,s0*1.6,0)), ['#ffffff','#dff0ff',C.COLS[i]], 12, {spd:2.2,size:.26});
        C.sfx.hop();
      }
      await sleep(600);
    });
    const order = F.rankBy(n, i => tamanoNieve(P[i].r));
    P.forEach((p,i)=>tg.set(i,marcador(tamanoNieve(p.r))));
    await win(st, P, order, p => p.g); tg.rm(); return order; } };
G.FZM6 = Object.assign(G.FZM6 || {}, { paisHanabi }); // fiesta-minis-hanabi.js usa el paisaje
})();
