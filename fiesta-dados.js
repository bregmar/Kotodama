// Kotodama: dados propios de cada tablero y el Dragón de los dobles (pedido de Mario, 2026-12-18:
// «cambia el diseño de los dados y mejora la animación al pegarles, incluyendo cuando son varios dados… que den satisfacción…
//  con temas japoneses… si saca dos números iguales que salga un dragón en una cinemática… dados distintos para cada mapa»).
// Todo hecho en código (sin modelos ni imágenes de otros): cada tablero tiene su dado (laca, sakura, daruma, pan de oro,
// plata y luna, bronce del león, madera de hinoki), su golpe (sonido, partículas, aro de pincel) y un dragón oriental original.
// Reglas del proyecto: NO se agregan luces al tablero, todo lo creado se libera al terminar, sin emojis.
(function () {
const G = K.games = K.games || {};
const Z = () => G.FZK, T = () => window.THREE, S = () => G._fz && G._fz();
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const eOut = (t) => 1 - Math.pow(1 - t, 3), eIn = (t) => t * t * t, eIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ac = () => Z() && Z().ac && Z().ac();
const tone = (...a) => { if (ac()) Z().tone(...a); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const bell = (f, t0 = 0, d = .5, v = .06) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const on = () => { const s = S(); return s && s.st && !s.st.dead; };
const D = G.FZ_DADOS = {};

// ---------- texturas compartidas (se dibujan una vez) ----------
const tx = {};
const ctex = (k, w, h, draw) => tx[k] || (tx[k] = Z().canvasTex(w, h, draw));
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const sakura = (g, x, y, r, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .55, -r * .35, -r * .5, -r * .95, -r * .14, -r); g.lineTo(0, -r * .82); g.lineTo(r * .14, -r); g.bezierCurveTo(r * .5, -r * .95, r * .55, -r * .35, 0, 0); g.fill(); } g.restore(); };
const momiji = (g, x, y, r, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); const L = [.62, .82, .95, 1, .95, .82, .62]; for (let k = 0; k < 7; k++) { const an = -Math.PI / 2 + (k - 3) * .5, a0 = an - .19, a1 = an + .19; g.lineTo(Math.cos(a0) * r * .3, Math.sin(a0) * r * .3); g.lineTo(Math.cos(an) * r * L[k], Math.sin(an) * r * L[k]); g.lineTo(Math.cos(a1) * r * .3, Math.sin(a1) * r * .3); } g.lineTo(0, r * .2); g.closePath(); g.fill(); g.fillRect(-r * .04, r * .1, r * .08, r * .5); g.restore(); };
// motivos japoneses para el fondo de cada cara
const PAT = {
  raimon: (g, W, c) => { g.strokeStyle = c; g.lineWidth = W * .018; const s = W / 8; for (let i = 0; i < 8; i++) [[i * s, 0], [i * s, W - s], [0, i * s], [W - s, i * s]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x + s * .15, y + s * .85); g.lineTo(x + s * .15, y + s * .15); g.lineTo(x + s * .85, y + s * .15); g.lineTo(x + s * .85, y + s * .7); g.lineTo(x + s * .35, y + s * .7); g.lineTo(x + s * .35, y + s * .38); g.lineTo(x + s * .62, y + s * .38); g.stroke(); }); },
  sakura: (g, W, c) => { g.fillStyle = c; for (let k = 0; k < 16; k++) sakura(g, rnd(0, W), rnd(0, W), rnd(W * .05, W * .09), rnd(0, 6)); },
  kumo: (g, W, c) => { g.strokeStyle = c; g.lineWidth = W * .016; for (let k = 0; k < 7; k++) { const x = rnd(0, W), y = rnd(0, W), r = rnd(W * .05, W * .08); g.beginPath(); for (let a = 0; a < 3; a++) g.arc(x + a * r * 1.3, y - (a % 2) * r * .5, r, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + r * 1.3, y + r * .2, r * .45, 0, Math.PI * 1.6); g.stroke(); } },
  kikko: (g, W, c) => { g.strokeStyle = c; g.lineWidth = W * .012; const r = W / 9, h = r * Math.sqrt(3) / 2; for (let row = -1; row < 12; row++) for (let col = -1; col < 8; col++) { const x = col * r * 3 + (row % 2) * r * 1.5, y = row * h; g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); } },
  seigaiha: (g, W, c) => { g.strokeStyle = c; g.lineWidth = W * .01; const r = W / 7; for (let row = 0; row < 16; row++) for (let col = -1; col < 9; col++) { const x = col * r * 2 + (row % 2) * r, y = row * r * .5; for (let q = 1; q >= .25; q -= .25) { g.beginPath(); g.arc(x, y, r * q, Math.PI, 0); g.stroke(); } } },
  shippo: (g, W, c) => { g.strokeStyle = c; g.lineWidth = W * .012; const s = W / 5; for (let y = 0; y <= 5; y++) for (let x = 0; x <= 5; x++) { g.beginPath(); g.arc(x * s, y * s, s * .71, 0, 7); g.stroke(); } },
  neon: (g, W, c) => { g.fillStyle = 'rgba(255,255,255,.16)'; for (let k = 0; k < 7; k++) g.fillRect(k * W / 7 + W * .02, W * .02, W / 14, W * .2); g.strokeStyle = c; g.lineWidth = W * .01; g.shadowColor = c; g.shadowBlur = W * .03; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, k * W / 6); g.lineTo(W, k * W / 6); g.stroke(); g.beginPath(); g.moveTo(k * W / 6, 0); g.lineTo(k * W / 6, W); g.stroke(); } g.shadowBlur = 0; },
  // farol de papel (chōchin): costillas horizontales de bambú y costura vertical, como las linternas de Kasuga
  chochin: (g, W, c) => { g.strokeStyle = c; for (let k = 1; k < 12; k++) { const y = k * W / 12; g.lineWidth = W * (k % 3 ? .006 : .012); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y + W * .012, W, y); g.stroke(); } g.lineWidth = W * .005; [.2, .8].forEach(x => { g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * x, W); g.stroke(); }); },
  hinoki: (g, W, c) => { g.strokeStyle = c; for (let k = 0; k < 22; k++) { g.lineWidth = rnd(1, W * .012); g.beginPath(); const y0 = rnd(-W * .1, W * 1.1); for (let x = 0; x <= W; x += W / 16) g.lineTo(x, y0 + Math.sin(x / W * 6 + k) * W * .02 + Math.sin(x / W * 17 + k * 3) * W * .006); g.stroke(); } g.fillStyle = 'rgba(190,60,20,.55)'; for (let k = 0; k < 5; k++) momiji(g, rnd(0, W), rnd(0, W), W * .07, rnd(0, 6)); }
};
const leaf = (g, W, rng) => { for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(${rng ? '255,250,215' : '120,80,0'},${rnd(.05, .2)})`; const s = rnd(W * .04, W * .12); g.save(); g.translate(rnd(0, W), rnd(0, W)); g.rotate(rnd(0, 1)); g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } };
const KAN = ['', '一', '二', '三', '四', '五', '六'];

// ---------- los dados de cada tablero ----------
// bg: laca de fondo, pat: motivo, plate: medallón del número, num: color del número, caps: esquinas de metal, fx: partículas, snd: sonido del golpe, dragon: color del dragón
const TH_D = {
  sensoji: { n: 'Kaminarimon', bg: ['#d93a2b', '#8e120d'], pat: 'raimon', patC: 'rgba(255,215,110,.55)', trim: '#f0c860', plate: '#1a1210', num: ['#fff3b0', '#ffc93a', '#d98a00'], numS: '#2a1200', kan: '#f0c860', caps: '#e6b84a', rough: .26, metal: .05, glow: '#ff6a3a', chip: '#d93a2b', fx: 'spark', fxC: ['#ffd45a', '#ff7a3d', '#ffffff'], snd: 'lacquer', dragon: 'jade' },
  chureito: { n: 'Sakura', bg: ['#ffd6e6', '#f08fb0'], pat: 'sakura', patC: 'rgba(255,255,255,.75)', trim: '#f3d27a', plate: '#fffaf4', num: ['#ff5d8a', '#e0245a', '#9c0f3a'], numS: '#4a0a20', kan: '#c2184b', caps: null, rough: .38, metal: 0, glow: '#ff8fbf', chip: '#f6a8c4', fx: 'petal', fxC: ['#ffd1e1', '#ffffff', '#ff9cc0'], snd: 'bell', dragon: 'jade' },
  katsuoji: { n: 'Daruma', bg: ['#ef3a2c', '#a5140f'], pat: 'kumo', patC: 'rgba(255,210,90,.6)', trim: '#ffd45a', plate: '#fff4e2', num: ['#3a3a3a', '#141414', '#000000'], numS: '#ffd45a', kan: '#b3201a', caps: '#ffcf3a', rough: .24, metal: .05, glow: '#ff5a3a', chip: '#e8453c', fx: 'paper', fxC: ['#e8453c', '#ffd45a', '#ffffff'], snd: 'lacquer', dragon: 'kurenai' },
  kinkakuji: { n: 'Pan de oro', bg: ['#ffe58a', '#c48a12'], pat: 'kikko', patC: 'rgba(120,70,0,.35)', gold: 1, trim: '#fff2b0', plate: '#16100c', num: ['#fff7c2', '#ffd23a', '#c27a00'], numS: '#000000', kan: '#ffd45a', caps: '#fff0a8', rough: .2, metal: .2, glow: '#ffd45a', chip: '#e0a82a', fx: 'gold', fxC: ['#ffe27a', '#fff6cf', '#d9a21a'], snd: 'metal', dragon: 'gold' },
  ginkakuji: { n: 'Plata y luna', bg: ['#ffffff', '#b8c4d4'], pat: 'seigaiha', patC: 'rgba(40,70,120,.35)', trim: '#ffffff', plate: '#1d2a4a', num: ['#ffffff', '#dfe8f7', '#9fb2cf'], numS: '#0b1226', kan: '#cfe0ff', caps: '#e8eef8', moon: 1, rough: .2, metal: .06, glow: '#bfe2ff', chip: '#c9d4e4', fx: 'moon', fxC: ['#ffffff', '#bfe2ff', '#7fb2ff'], snd: 'silver', dragon: 'silver' },
  yasaka: { n: 'León de bronce', bg: ['#3a8a72', '#163a30'], pat: 'shippo', patC: 'rgba(255,205,90,.45)', trim: '#e9b94a', plate: '#b3201a', num: ['#fff7c2', '#ffd23a', '#c27a00'], numS: '#2a0800', kan: '#ffd45a', caps: '#d9a441', rough: .3, metal: .2, glow: '#ff8a3a', chip: '#2f7a62', fx: 'ember', fxC: ['#ffb03a', '#ff5a2a', '#fff0a0'], snd: 'taiko', dragon: 'indigo' },
  shibuya: { n: 'Neón de Shibuya', bg: ['#26306b', '#0b0f26'], pat: 'neon', patC: 'rgba(255,80,200,.45)', trim: '#46e6ff', plate: '#0b0f26', num: ['#ffffff', '#ff7ad9', '#c2187a'], numS: '#1a0420', kan: '#46e6ff', caps: '#46e6ff', rough: .22, metal: .05, glow: '#ff5ad0', chip: '#3a3f8a', fx: 'spark', fxC: ['#46e6ff', '#ff5ad0', '#ffffff'], snd: 'silver', dragon: 'indigo' },
  // Kasuga de noche (Mario 2026-12-19: «el dado está muy oscuro»): farol de papel encendido que brilla por dentro (lit = luz propia)
  kasuga: { n: 'Farol de Kasuga', bg: ['#ffe6ad', '#ef8f2e'], pat: 'chochin', patC: 'rgba(150,55,10,.5)', trim: '#d2461c', plate: '#2a0e06', num: ['#fffbe0', '#ffd84a', '#ff9a1a'], numS: '#1a0600', kan: '#c8401a', caps: '#ffd27a', rough: .5, metal: 0, lit: .42, glow: '#ffc060', chip: '#ffb648', fx: 'ember', fxC: ['#ffd27a', '#ff9a3a', '#fff6d0'], snd: 'bell', dragon: 'gold' },
  nara: { n: 'Hinoki y momiji', bg: ['#f0d09b', '#b98a52'], pat: 'hinoki', patC: 'rgba(120,70,30,.45)', trim: '#7a4a22', plate: '#fff6e4', num: ['#8a4a20', '#5b2d12', '#3a1a08'], numS: '#fff2d6', kan: '#a8401a', caps: null, rough: .62, metal: 0, glow: '#ffb070', chip: '#d9ad72', fx: 'leaf', fxC: ['#e8452a', '#ff8a2a', '#ffc23a'], snd: 'wood', dragon: 'jade' }
};
D.themes = TH_D;
D.bid = () => { const s = S(); const B = s && G.FZ_BOARDS && G.FZ_BOARDS[s.bi]; return B ? B.id : 'sensoji'; };
D.theme = (id) => TH_D[id || D.bid()] || TH_D.sensoji;
// tablero de noche: todo dado lleva algo de luz propia para que se lea bien (sin agregar luces a la escena)
D.night = () => { const s = S(); const B = s && G.FZ_BOARDS && G.FZ_BOARDS[s.bi]; return !!(B && B.night); };
const faceTex = (th, n, W = 320) => Z().canvasTex(W, W, (g) => {
  const bg = g.createLinearGradient(0, 0, W, W); bg.addColorStop(0, th.bg[0]); bg.addColorStop(1, th.bg[1]); g.fillStyle = bg; g.fillRect(0, 0, W, W);
  if (th.gold) leaf(g, W, 1);
  g.save(); PAT[th.pat](g, W, th.patC); g.restore(); if (th.gold) leaf(g, W, 0);
  const hl = g.createRadialGradient(W * .28, W * .22, 0, W * .28, W * .22, W * .75); hl.addColorStop(0, 'rgba(255,255,255,.38)'); hl.addColorStop(.5, 'rgba(255,255,255,.06)'); hl.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = hl; g.fillRect(0, 0, W, W);
  if (th.moon) { g.fillStyle = 'rgba(255,248,215,.95)'; g.beginPath(); g.arc(W * .8, W * .2, W * .065, 0, 7); g.fill(); g.fillStyle = th.bg[0]; g.beginPath(); g.arc(W * .83, W * .18, W * .055, 0, 7); g.fill(); }
  g.strokeStyle = th.trim; g.lineWidth = W * .022; rr(g, W * .07, W * .07, W * .86, W * .86, W * .16); g.stroke(); g.lineWidth = W * .007; rr(g, W * .1, W * .1, W * .8, W * .8, W * .13); g.stroke();
  const cx = W / 2, cy = W * .45, R = W * .285;
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(cx, cy + W * .018, R, 0, 7); g.fill();
  const pg = g.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R); pg.addColorStop(0, th.plate); pg.addColorStop(1, th.plate); g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = th.trim; g.lineWidth = W * .028; g.stroke(); g.lineWidth = W * .006; g.beginPath(); g.arc(cx, cy, R * .84, 0, 7); g.stroke();
  
  g.save(); g.translate(cx, cy + W * .012); g.font = `${Math.round(W * .44)}px KotoDice, "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = W * .07; g.strokeStyle = th.numS; g.strokeText(String(n), 0, 0); const ng = g.createLinearGradient(0, -W * .17, 0, W * .17); ng.addColorStop(0, th.num[0]); ng.addColorStop(.5, th.num[1]); ng.addColorStop(1, th.num[2]); g.fillStyle = ng; g.fillText(String(n), 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-W * .3, -W * .2, W * .6, W * .1); g.restore();
  g.font = `900 ${Math.round(W * .085)}px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = W * .02; g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeText(KAN[n], cx, W * .815); g.fillStyle = th.kan; g.fillText(KAN[n], cx, W * .815); });
// dado del tablero: mismo tamaño y orden de caras que el de fiesta.js (+x 1, −x 6, +y 2, −y 5, +z 3, −z 4)
D.make = (th, st) => { const TH = T(), C = Z(); th = th || D.theme();
  // El metal de la cara frontal queda en sombra durante casi todo el plano.
  // Reutilizar su color como emisión mantiene legibles tanto la tinta como el oro.
  const lit = th.lit || (D.night() ? .5 : .13 + .38 * th.metal);
  // Un único molde con seis caras por partida. El brillo y la opacidad sí
  // pertenecen a cada dado. Fuera del tablero se mantiene la vida independiente.
  const caras = [1, 6, 2, 5, 3, 4];
  if (st && !st.dead && !st.moldeDado) {
    st.moldeDado = { th, geo: C.roundBox(1.2), mapas: caras.map(n => faceTex(th, n)) };
  }
  const molde = st && !st.dead && st.moldeDado.th === th ? st.moldeDado : null;
  const die = new TH.Mesh(molde ? molde.geo : C.roundBox(1.2), caras.map((n, i) => {
    const map = molde ? molde.mapas[i] : faceTex(th, n);
    return new TH.MeshStandardMaterial({ map, roughness: th.rough, metalness: th.metal,
      emissive: 0xffffff, emissiveMap: map, emissiveIntensity: lit });
  }));
  die.castShadow = true;
  die.userData.lit = lit;
  die.userData.compartido = !!molde;
  if (th.caps) { const geo = tx.capG || (tx.capG = new TH.SphereGeometry(.12, 12, 8)), ck = 'capM' + th.caps + (lit ? 'L' : ''), mat = tx[ck] || (tx[ck] = new TH.MeshStandardMaterial({ color: th.caps, roughness: .25, metalness: lit ? .3 : .55, emissive: th.caps, emissiveIntensity: lit ? .3 : .12 }));
    for (let k = 0; k < 8; k++) { const m = new TH.Mesh(geo, mat); m.position.set(k & 1 ? .54 : -.54, k & 2 ? .54 : -.54, k & 4 ? .54 : -.54); m.scale.set(1, 1, 1); die.add(m); } }
  die.userData.th = th; return die; };

D.retirar = die => {
  if (die.userData.retirado) return;
  die.userData.retirado = true;
  die.parent?.remove(die);
  for (const m of die.material) {
    if (!die.userData.compartido) m.map?.dispose();
    m.dispose();
  }
  if (!die.userData.compartido) die.geometry.dispose();
};

// ---------- partículas propias del golpe ----------
const PTX = {
  petal: () => ctex('petal', 64, 64, (g) => { g.translate(32, 32); const gr = g.createLinearGradient(0, -28, 0, 28); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffc0d6'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-24, 10, -20, -22, -6, -28); g.lineTo(0, -20); g.lineTo(6, -28); g.bezierCurveTo(20, -22, 24, 10, 0, 28); g.fill(); }),
  leaf: () => ctex('leaf', 64, 64, (g) => { g.fillStyle = '#fff'; momiji(g, 32, 34, 30, 0); }),
  flake: () => ctex('flake', 32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(4, 6); g.lineTo(27, 3); g.lineTo(29, 26); g.lineTo(6, 29); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(4, 18, 26, 5); }),
  streak: () => ctex('streak', 128, 16, (g) => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 8); g.lineTo(120, 3); g.lineTo(128, 8); g.lineTo(120, 13); g.closePath(); g.fill(); }),
  enso: () => ctex('enso', 256, 256, (g) => { g.translate(128, 128); g.lineCap = 'round'; for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(255,255,255,${rnd(.25, .7)})`; g.lineWidth = rnd(3, 9); const r = 96 + rnd(-6, 6); g.beginPath(); g.arc(0, 0, r, -1.3 + rnd(-.05, .05), 4.4 + rnd(-.3, .2)); g.stroke(); } }),
  puff: () => ctex('dpuff', 128, 128, (g) => { for (let k = 0; k < 6; k++) { const x = 64 + rnd(-18, 18), y = 64 + rnd(-12, 12), r = rnd(28, 44), gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }),
  bolt: () => ctex('bolt', 128, 512, (g) => { const pts = [[64, 0]]; let x = 64; for (let y = 30; y <= 512; y += rnd(26, 46)) { x = clamp(x + rnd(-30, 30), 18, 110); pts.push([x, y]); }
    [[16, 'rgba(160,200,255,.25)'], [7, 'rgba(200,225,255,.7)'], [3, '#ffffff']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], k) => k ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); });
    g.strokeStyle = 'rgba(220,235,255,.8)'; g.lineWidth = 2; for (let k = 2; k < pts.length - 2; k += 3) { g.beginPath(); g.moveTo(pts[k][0], pts[k][1]); g.lineTo(pts[k][0] + rnd(-40, 40), pts[k][1] + rnd(30, 70)); g.stroke(); } })
};
const sprite = (map, col, add = true) => { const TH = T(); return new TH.Sprite(new TH.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, blending: add ? TH.AdditiveBlending : TH.NormalBlending })); };
const fx = (obj, ms, upd) => { const s = S(); s.st.s.add(obj); const t0 = performance.now(); s.st.fx.push({ obj, upd: (now, dt) => { const k = (now - t0) / ms; upd(Math.min(1, k), dt); return k < 1; } }); };
const camAxes = () => { const TH = T(), q = S().st.cam.quaternion; return [new TH.Vector3(1, 0, 0).applyQuaternion(q), new TH.Vector3(0, 1, 0).applyQuaternion(q)]; };
// lluvia de partículas del tema (pétalos, hojas de arce, pan de oro, papelitos, chispas de luna, brasas)
D.burst = (th, at, n = 16, pow = 1) => { if (!on()) return; const TH = T(), st = S().st, kind = th.fx, cols = th.fxC;
  const map = kind === 'petal' ? PTX.petal() : kind === 'leaf' ? PTX.leaf() : kind === 'gold' || kind === 'paper' ? PTX.flake() : st.glow, add = !(kind === 'petal' || kind === 'leaf' || kind === 'paper');
  for (let k = 0; k < n; k++) { const sp = sprite(map, cols[k % cols.length], add), a = rnd(0, Math.PI * 2), el = rnd(-.2, 1.1), sp0 = rnd(3.5, 7) * pow, v = new TH.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el) + .25, Math.sin(a) * Math.cos(el)).multiplyScalar(sp0);
    const s0 = (kind === 'ember' || kind === 'moon' || kind === 'spark' ? rnd(.18, .38) : rnd(.22, .36)) * (kind === 'moon' ? 1.4 : 1), spin = rnd(-7, 7), ph = rnd(0, 6), grav = kind === 'ember' ? -2.2 : kind === 'spark' ? 7 : kind === 'moon' ? .4 : 2.4, drag = kind === 'spark' ? 1.6 : 3.2;
    sp.position.copy(at); sp.material.rotation = rnd(0, 6); const life = kind === 'spark' ? rnd(450, 700) : rnd(1100, 1800);
    fx(sp, life, (q, dt) => { v.multiplyScalar(Math.exp(-dt * drag)); v.y -= grav * dt; sp.position.addScaledVector(v, dt); if (!add || kind === 'gold') { sp.position.x += Math.sin(q * 9 + ph) * dt * .8; sp.material.rotation += spin * dt; }
      const fl = (kind === 'gold' || kind === 'moon') ? .6 + .4 * Math.abs(Math.sin(q * 22 + ph)) : 1; sp.scale.set(s0 * (kind === 'leaf' || kind === 'petal' ? Math.abs(Math.cos(q * 8 + ph)) * .7 + .3 : 1), s0, 1); sp.material.opacity = (q > .7 ? (1 - q) / .3 : 1) * fl; }); } };
// rayitas de velocidad desde el golpe (plano de la cámara)
const streaks = (at, n, col) => { const [r, u] = camAxes(); for (let k = 0; k < n; k++) { const sp = sprite(PTX.streak(), col), a = k / n * Math.PI * 2 + rnd(-.15, .15), dir = r.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a)), len = rnd(1, 1.8), sp0 = rnd(9, 14);
  sp.material.rotation = a; sp.position.copy(at).addScaledVector(dir, .5); fx(sp, rnd(220, 320), (q, dt) => { sp.position.addScaledVector(dir, sp0 * dt * (1 - q)); sp.scale.set(len * (1 - q * .6), .14 * (1 - q), 1); sp.material.opacity = 1 - q; }); } };
// aro de pincel (ensō) que se abre detrás del dado
const enso = (at, col, size = 3.2, ms = 520) => { const sp = sprite(PTX.enso(), col), r0 = rnd(0, 6); sp.position.copy(at); fx(sp, ms, (q) => { sp.scale.setScalar(.6 + size * eOut(q)); sp.material.rotation = r0 + q * .8; sp.material.opacity = (1 - q) * .95; }); };

// ---------- sonido del golpe según el dado ----------
const SND = {
  lacquer: (p) => { tone(560 * p, 0, .14, 'triangle', .16, 400 * p); tone(1120 * p, 0, .07, 'sine', .06); noise(0, .05, .25, 3200); },
  wood: (p) => { tone(1300 * p, 0, .06, 'square', .04, 1150 * p); tone(900 * p, 0, .13, 'triangle', .16, 780 * p); noise(0, .04, .32, 5200); },
  metal: (p) => { bell(1568 * p, 0, .9, .07); bell(2349 * p, .01, .6, .035); noise(0, .04, .2, 6000); },
  silver: (p) => { [2093, 2637, 3136].forEach((f, k) => bell(f * p, k * .035, .5, .035)); noise(0, .05, .12, 7000); },
  taiko: (p) => { tone(82 * p, 0, .38, 'sine', .3, 48); tone(165 * p, 0, .14, 'triangle', .08, 100); noise(0, .1, .3, 700); },
  bell: (p) => { bell(1175 * p, 0, .5, .06); bell(1760 * p, .03, .45, .04); noise(0, .04, .15, 4000); }
};
D.sound = (th, k = 0) => { const p = Math.pow(2, k * 2 / 12); tone(120, 0, .2, 'sine', .22, 55); noise(0, .07, .22, 1600); (SND[th.snd] || SND.lacquer)(p); };

// ---------- golpe: congelado de un instante, destello del dado, zoom de la cámara, rebote físico, partículas ----------
// Tres trazos de oro y rombos de papel alrededor del dado que admite el golpe.
// Mismo sprite que el halo y una sola textura para todos los turnos.
D.corona = () => ctex('corona', 256, 256, g => {
  g.translate(128, 128);
  const luz = g.createRadialGradient(0, 0, 38, 0, 0, 128);
  luz.addColorStop(0, '#ffba36cc'); luz.addColorStop(.61, '#ffd66380'); luz.addColorStop(1, '#ffc34200');
  g.fillStyle = luz; g.fillRect(-128, -128, 256, 256);
  const oro = g.createLinearGradient(0, -108, 0, 108);
  oro.addColorStop(0, '#fffbd6'); oro.addColorStop(.52, '#ffca44'); oro.addColorStop(1, '#fffce7');
  g.lineJoin = 'round'; g.strokeStyle = '#88452b88'; g.lineWidth = 1.5;
  for (let j = 0; j < 3; j++) {
    g.rotate(Math.PI * 2 / 3);
    g.fillStyle = oro; g.beginPath(); g.arc(0, 0, 101, .12, 1.89);
    g.arc(0, 0, 94, 1.89, .12, true); g.closePath(); g.stroke(); g.fill();
    g.beginPath(); g.arc(0, 0, 108, .27, 1.34);
    g.lineWidth = 2; g.strokeStyle = '#fffde3'; g.stroke();
    g.strokeStyle = '#88452b88'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(96, -2, 99, -13);
    g.quadraticCurveTo(102, -2, 118, 0); g.quadraticCurveTo(102, 2, 99, 13);
    g.quadraticCurveTo(96, 2, 80, 0); g.stroke(); g.fill();
    g.beginPath(); g.arc(99, 0, 3.5, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
  }
});
D.kick = (die, amp = 1, tilt = 1) => {
  const TH = T();
  die.userData.kick = { t0: performance.now(), amp, tilt, ax: rnd(-.35, .35),
    eje: new TH.Vector3(), q: new TH.Quaternion(), y: 0 };
};
// Reutilizar el eje, la rotación y la respuesta mientras dure el rebote.
D.kickOff = die => {
  const b = die.userData.kick;
  if (!b) return null;
  const k = (performance.now() - b.t0) / 1000;
  if (k > 1.6) { die.userData.kick = null; return null; }
  b.eje.set(1, 0, 0).applyQuaternion(S().st.cam.quaternion);
  b.eje.z += b.ax;
  b.y = b.amp * .62 * Math.exp(-k * 4.2) * Math.sin(k * 10.5);
  b.q.setFromAxisAngle(b.eje.normalize(), -b.tilt * .75 * Math.exp(-k * 4.8) * Math.sin(k * 12.5));
  return b;
};
D.impact = (die, o, k = 0, nd = 1, dice = []) => { if (!on()) return; const TH = T(), st = S().st, th = die.userData.th || D.theme(), at = die.position.clone(), pow = 1 + k * .3;
  D.sound(th, k);
  // un instante congelado (hitstop): las partículas y el mundo se detienen ~85 ms y siguen
  const p0 = st.pace || 1; st.pace = .03; setTimeout(() => { if (st.pace === .03) st.pace = p0; }, 85);
  // El acento se queda en la tinta del dado. No sacudir la cámara ni cambiar
  // el campo de visión al pulsar, especialmente con varios dados o en vertical.
  const lit = die.userData.lit;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  st.tween(320, q => {
    const brillo = lit + (reducido ? .19 : .72) * (1 - q);
    for (const m of die.material) m.emissiveIntensity = brillo;
  }, t => t);
  if (reducido) return;
  enso(at, th.glow, 3 * pow); enso(at, '#ffffff', 2.2 * pow, 380); streaks(at, 10 + k * 3, '#ffffff'); D.burst(th, at, Math.round(14 * pow), pow);
  st.burst(at, ['#ffffff', th.glow, th.fxC[0]], 14, { spd: 6, size: .4, life: 420 });
  D.kick(die, 1 + k * .15, 1); dice.forEach(d2 => { if (d2 !== die && d2.parent) setTimeout(() => { D.kick(d2, .28, .35); tone(700 + rnd(0, 200), 0, .05, 'triangle', .04); }, 60); }); };
// varios dados: al final chocan entre sí (clac) y regresan, antes de sumar
D.clack = async (dice) => { if (!on() || dice.length < 2) return; const st = S().st, n = dice.length;
  await st.tween(170, (q) => dice.forEach((d, j) => { d.userData.gx = -(j - (n - 1) / 2) * .32 * eIn(q); }));
  const th = dice[0].userData.th || D.theme(); D.sound(th, 3); tone(1500, 0, .05, 'square', .03); dice.forEach((d, j) => { if (j) enso(d.position.clone().lerp(dice[j - 1].position, .5), '#ffffff', 1.6, 300); D.kick(d, .35, .5); });
  await st.tween(320, (q) => dice.forEach((d, j) => { d.userData.gx = -(j - (n - 1) / 2) * .32 * (1 - eOut(q)); })); dice.forEach(d => { d.userData.gx = 0; }); };

// =====================================================================================
// Dragón de los dobles: un ryū oriental original (cuerpo largo de serpiente, cuernos de ciervo, bigotes,
// melena de fuego, cuatro patas de tres garras y la perla mágica). El cielo se oscurece, los dados se funden
// en la perla, el dragón sale de la tierra en espiral, ruge frente a la cámara y bendice al jugador.
// =====================================================================================
const DRC = {
  jade: { back: '#0d5c44', side: '#2fb07c', belly: '#f6d986', fin: '#ff5a2a', fin2: '#ffc93a', horn: '#f4e6c8', eye: '#ff3b2f', glow: '#7dffc0', aura: '#ffd45a' },
  kurenai: { back: '#6a0c10', side: '#d8352a', belly: '#ffe08a', fin: '#ffb81f', fin2: '#fff07a', horn: '#fff3dc', eye: '#ffe14d', glow: '#ff9a5a', aura: '#ffd45a' },
  gold: { back: '#94640a', side: '#ffcf3a', belly: '#fff2c4', fin: '#ff6a1a', fin2: '#fff07a', horn: '#fff6dc', eye: '#ff2a2a', glow: '#ffe27a', aura: '#ffd45a' },
  silver: { back: '#3c4a66', side: '#c4d2e8', belly: '#f6f9ff', fin: '#4ab0ff', fin2: '#e6f4ff', horn: '#ffffff', eye: '#4de1ff', glow: '#bfe6ff', aura: '#cfe8ff' },
  indigo: { back: '#151c58', side: '#3f5bd6', belly: '#efdca6', fin: '#ff3d5e', fin2: '#ffb03a', horn: '#f1e4c4', eye: '#ffd23a', glow: '#8fa8ff', aura: '#ffd45a' },
  celestial: { back: '#b8860b', side: '#fff0b0', belly: '#ffffff', fin: '#ff4f8b', fin2: '#7af0ff', horn: '#ffffff', eye: '#ff3b2f', glow: '#fff6c8', aura: '#ffffff' }
};
const VS = `varying vec3 vN; varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
// escamas, panza de placas, borde de luz y pulsos de energía que recorren el cuerpo
const FS = `uniform vec3 uBack, uSide, uBelly, uGlow; uniform float uT, uPulse, uRows; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ float d = abs(fract(vUv.x + .5) - .5) * 2.0; float bel = smoothstep(.6, .72, d);
  vec2 p = vec2(vUv.x * 18.0, vUv.y * uRows); float row = floor(p.y); p.x += mod(row, 2.0) * .5; vec2 c = fract(p) - vec2(.5, 0.0); float dd = length(c * vec2(1.0, 1.15));
  float edge = smoothstep(.42, .56, dd), hl = 1.0 - smoothstep(0.0, .5, dd);
  vec3 col = mix(uBack, uSide, smoothstep(.12, .62, d)); col *= mix(1.12, .55, edge); col += uSide * hl * .18;
  float pl = fract(vUv.y * uRows * .42); float ridge = smoothstep(0.0, .16, pl) * smoothstep(1.0, .78, pl); col = mix(col, uBelly * (.62 + .38 * ridge), bel);
  vec3 N = normalize(vN), L = normalize(vec3(.35, 1.0, .45)), V = normalize(cameraPosition - vW), H = normalize(L + V);
  float df = max(dot(N, L), 0.0) * .7 + .38, sp = pow(max(dot(N, H), 0.0), 36.0) * (.55 - bel * .3), fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  vec3 o = col * df + vec3(1.0, .95, .8) * sp + uGlow * fr * .5;
  float pu = pow(max(0.0, sin(vUv.y * 26.0 - uT * 7.0)), 10.0) * uPulse; o += uGlow * pu * .55 * (1.0 - bel);
  gl_FragColor = vec4(o, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const bodyMat = (TH, c, rows) => new TH.ShaderMaterial({ uniforms: { uBack: { value: new TH.Color(c.back) }, uSide: { value: new TH.Color(c.side) }, uBelly: { value: new TH.Color(c.belly) }, uGlow: { value: new TH.Color(c.glow) }, uT: { value: 0 }, uPulse: { value: 1 }, uRows: { value: rows } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: true });
// tubo que se deforma cada cuadro (cuerpo y bigotes)
const tube = (TH, NS, NR, mat) => { const R1 = NR + 1, n = NS * R1, uv = new Float32Array(n * 2), idx = [];
  for (let s = 0; s < NS; s++) for (let r = 0; r <= NR; r++) { const k = s * R1 + r; uv[k * 2] = r / NR; uv[k * 2 + 1] = s / (NS - 1); }
  for (let s = 0; s < NS - 1; s++) for (let r = 0; r < NR; r++) { const a = s * R1 + r, b = a + 1, c = a + R1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new TH.Mesh(g, mat); m.frustumCulled = false; const CS = [], SN = []; for (let r = 0; r <= NR; r++) { const a = r / NR * Math.PI * 2; CS.push(Math.cos(a)); SN.push(Math.sin(a)); }
  m.userData.set = (P, N, B, rx, ry) => { const p = g.attributes.position.array, q = g.attributes.normal.array;
    for (let s = 0; s < NS; s++) { const c = P[s], nn = N[s], bb = B[s], ax = rx[s], ay = ry[s];
      for (let r = 0; r <= NR; r++) { const k = (s * R1 + r) * 3, cn = CS[r], sn = SN[r];
        p[k] = c.x + nn.x * cn * ay + bb.x * sn * ax; p[k + 1] = c.y + nn.y * cn * ay + bb.y * sn * ax; p[k + 2] = c.z + nn.z * cn * ay + bb.z * sn * ax;
        let x = nn.x * cn / ay + bb.x * sn / ax, y = nn.y * cn / ay + bb.y * sn / ax, z = nn.z * cn / ay + bb.z * sn / ax; const l = Math.hypot(x, y, z) || 1; q[k] = x / l; q[k + 1] = y / l; q[k + 2] = z / l; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; };
  return m; };
// marcos (tangente, arriba, lado) a lo largo de una línea de puntos
const frames = (P, Tn, N, B, up) => { const n = P.length; for (let k = 0; k < n; k++) { Tn[k].subVectors(P[Math.min(k + 1, n - 1)], P[Math.max(k - 1, 0)]).normalize();
  N[k].copy(up).addScaledVector(Tn[k], -Tn[k].dot(up)); if (N[k].lengthSq() < .03) N[k].copy(k ? N[k - 1] : new (T().Vector3)(1, 0, 0)).addScaledVector(Tn[k], -Tn[k].dot(N[k])); N[k].normalize();
  if (k) N[k].lerp(N[k - 1], .35).normalize(); B[k].crossVectors(Tn[k], N[k]).normalize(); N[k].crossVectors(B[k], Tn[k]); } };
// curva suave (Catmull-Rom) con búsqueda por distancia recorrida
const curve = (TH, CP) => { const pts = [CP[0]], len = [0], cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return new TH.Vector3(
  .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
  .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  .5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)); };
  for (let i = 0; i < CP.length - 1; i++) { const p0 = CP[Math.max(i - 1, 0)], p1 = CP[i], p2 = CP[i + 1], p3 = CP[Math.min(i + 2, CP.length - 1)]; for (let s = 1; s <= 30; s++) { const v = cr(p0, p1, p2, p3, s / 30); len.push(len[len.length - 1] + v.distanceTo(pts[pts.length - 1])); pts.push(v); } }
  const L = len[len.length - 1], d0 = pts[1].clone().sub(pts[0]).normalize(), d1 = pts[pts.length - 1].clone().sub(pts[pts.length - 2]).normalize();
  const at = (l, out) => { if (l <= 0) return out.copy(pts[0]).addScaledVector(d0, l); if (l >= L) return out.copy(pts[pts.length - 1]).addScaledVector(d1, l - L); let a = 0, b = len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] < l) a = m; else b = m; } return out.lerpVectors(pts[a], pts[b], (l - len[a]) / (len[b] - len[a] || 1)); };
  const lenTo = (k) => len[Math.min(len.length - 1, k * 30)]; return { at, L, lenTo }; };

const CSS = `.fzd-ov{position:absolute;inset:0;z-index:58;pointer-events:auto;cursor:pointer}
.fzd-t{position:absolute;left:0;right:0;top:9%;display:flex;align-items:center;justify-content:center;gap:2.4vmin;pointer-events:none;z-index:60;opacity:0}
.fzd-k{font:900 min(25vmin,190px)/1 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;background:linear-gradient(#fff9d2,#ffd23a 48%,#c27a00);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:#ffd23a;-webkit-text-stroke:2px #2a1200;filter:drop-shadow(0 0 16px rgba(255,200,80,.85)) drop-shadow(0 5px 0 #2a1200)}
.fzd-w{display:flex;flex-direction:column;align-items:flex-start}
.fzd-w b{display:block;font:900 min(11vmin,86px)/1 "Baloo 2",system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px #3a1d00;text-shadow:0 5px 0 #b3201a,0 0 26px rgba(255,90,60,.85);letter-spacing:.02em}
.fzd-w small{display:inline-flex;align-items:center;gap:.35em;margin-top:.55em;padding:.38em 1em;border-radius:999px;background:linear-gradient(#2a1a3a,#120a1c);border:2px solid #ffd45a;box-shadow:0 0 18px rgba(255,200,80,.5);color:#fff3c8;font:800 min(4.2vmin,26px)/1.1 "Baloo 2",system-ui,sans-serif}
.fzd-hint{position:absolute;bottom:3.5%;left:0;right:0;text-align:center;color:rgba(255,255,255,.6);font:700 min(3.2vmin,16px) "Baloo 2",system-ui,sans-serif;z-index:60;pointer-events:none}
@media (max-aspect-ratio:4/5){.fzd-t{flex-direction:column;top:7%;gap:1vmin}.fzd-w{align-items:center}}`;
const css = () => { if (document.getElementById('fzd-css')) return; const s = document.createElement('style'); s.id = 'fzd-css'; s.textContent = CSS; document.head.appendChild(s); };

// ---------- sonidos de la cinemática ----------
const DS = {
  thunder: (t0 = 0, v = 1) => { noise(t0, 2.2, .5 * v, 180); noise(t0, .5, .25 * v, 900); tone(55, t0, 1.8, 'sine', .14 * v, 38); },
  crack: (t0 = 0) => { noise(t0, .25, .45, 6000); noise(t0 + .05, 1.6, .45, 260); tone(70, t0, 1.2, 'sine', .12, 40); },
  gong: (t0 = 0) => { [98, 196.4, 263, 392.8, 523].forEach((f, k) => tone(f, t0, 2.6 - k * .3, 'sine', .1 / (k + 1), f * .985)); noise(t0, .08, .2, 800); },
  koto: (t0 = 0, up = 1) => { const SC = [329.6, 349.2, 440, 493.9, 523.3, 659.3, 698.5, 880, 987.8, 1046.5]; (up ? SC : SC.slice().reverse()).forEach((f, k) => { tone(f, t0 + k * .075, .7, 'triangle', .06, f * .995); tone(f * 2, t0 + k * .075, .25, 'sine', .02); }); },
  whoosh: (t0 = 0, v = 1) => { noise(t0, .7, .22 * v, 1400); tone(180, t0, .6, 'sine', .05 * v, 520); },
  roar: (t0 = 0) => { tone(96, t0, 1.4, 'sawtooth', .15, 52); tone(144, t0 + .02, 1.3, 'sawtooth', .08, 78); tone(192, t0 + .04, 1.1, 'square', .035, 104); tone(62, t0, 1.5, 'sine', .2, 40);
    noise(t0, 1.3, .4, 650); noise(t0 + .05, 1.0, .22, 2400); for (let k = 0; k < 8; k++) tone(110 + k * 7, t0 + k * .12, .14, 'sawtooth', .03, 90); },
  bless: (t0 = 0) => { [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => bell(784 * Math.pow(2, s / 12), t0 + k * .06, .9, .045)); }
};

D.dragon = async (o) => { if (!on()) return null; const s = S(), st = s.st, TH = T(), C0 = Z(), J = G.FZ_JUICE || {}; css();
  const { i, dice = [], vals = [] } = o, tri = vals.length >= 3 && new Set(vals).size === 1, th = o.th || D.theme(), dc = DRC[tri ? 'celestial' : th.dragon] || DRC.jade, p = s.pl[i], pl = p.obj;
  const bag = [], keep = (x) => { bag.push(x); return x; }, root = new TH.Group(); st.s.add(root);
  const RO = 60, mk = (col, o2 = {}) => keep(new TH.MeshStandardMaterial(Object.assign({ color: col, roughness: .45, metalness: .05, transparent: true, depthWrite: true }, o2)));
  const glo = (col, o2 = {}) => keep(new TH.MeshBasicMaterial(Object.assign({ color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }, o2)));
  const M = (geo, mat) => new TH.Mesh(keep(geo), mat);
  const spr = (map, col, sc = 1) => { const sp = new TH.Sprite(keep(new TH.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }))); sp.scale.setScalar(sc); sp.renderOrder = RO + 2; return sp; };
  const C = pl.position.clone(), up = new TH.Vector3(0, 1, 0), cd = st.camP.clone().sub(C).setY(0); if (cd.lengthSq() < .01) cd.set(0, 0, 1); cd.normalize(); const side = new TH.Vector3().crossVectors(up, cd).normalize();
  const W = (a, b, c) => C.clone().addScaledVector(cd, a).addScaledVector(up, b).addScaledVector(side, c), por = st.portrait ? 1.35 : 1;

  // --- cielo de tormenta: una capa de pantalla que oscurece el mundo (el dragón se dibuja encima) ---
  const skyU = { uK: { value: 0 }, uT: { value: 0 }, uFlash: { value: 0 }, uAsp: { value: st.cam.aspect }, uTint: { value: new TH.Color(dc.glow) } };
  const sky = M(new TH.PlaneGeometry(2, 2), keep(new TH.ShaderMaterial({ uniforms: skyU, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform float uK, uT, uFlash, uAsp; uniform vec3 uTint; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = .5; for (int i = 0; i < 4; i++){ s += a * n(p); p *= 2.03; a *= .5; } return s; }
      void main(){ vec2 p = vUv - vec2(.5, 1.08); p.x *= uAsp; float r = length(p), a = atan(p.y, p.x);
        float c = fbm(vec2(a * 2.2 + uT * .3 + r * 2.6, r * 3.6 - uT * .22) * 1.6); float top = smoothstep(.1, 1.0, vUv.y);
        float vig = length((vUv - .5) * vec2(1.0, 1.2)); float dark = uK * (.6 + .3 * smoothstep(.15, .75, vig) + .1 * top);
        vec3 col = mix(vec3(.012, .016, .05), vec3(.09, .08, .16), c * top); float edge = smoothstep(.58, .74, c) * top; col += uTint * edge * .12 * (.65 + .35 * sin(uT * 2.3));
        col = mix(col, vec3(.85, .9, 1.0), uFlash); gl_FragColor = vec4(col, clamp(dark + c * top * uK * .2 + uFlash * .55, 0.0, .95)); }` })));
  Object.assign(sky.material, { blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 205, blendSrcAlpha: 200, blendDstAlpha: 201 }); // CustomBlending: oscurece sin tocar el alfa del lienzo
  sky.frustumCulled = false; sky.renderOrder = 50; root.add(sky);

  // --- perla mágica ---
  const pearl = new TH.Group(); root.add(pearl); pearl.visible = false;
  const pCore = M(new TH.SphereGeometry(.42, 24, 16), keep(new TH.MeshBasicMaterial({ color: '#fffbe8', transparent: true }))); pCore.renderOrder = RO + 1; pearl.add(pCore);
  const pGlow = spr(st.glow, dc.aura, 3.4), pGlow2 = spr(st.glow, '#ffffff', 1.6); pearl.add(pGlow, pGlow2);
  const pRing = M(new TH.TorusGeometry(.62, .03, 6, 48), glo(dc.aura)); pRing.renderOrder = RO + 2; pearl.add(pRing);
  const flames = []; for (let k = 0; k < 6; k++) { const f = spr(st.glow, k % 2 ? dc.fin : dc.aura, .55); pearl.add(f); flames.push(f); }

  // --- cuerpo ---
  const NS = 96, SEG = .25, R = .62 * (tri ? 1.08 : 1), P = [], P0 = [], Tn = [], N = [], B = [], RX = [], RY = []; for (let k = 0; k < NS; k++) { P.push(new TH.Vector3()); P0.push(new TH.Vector3()); Tn.push(new TH.Vector3()); N.push(new TH.Vector3()); B.push(new TH.Vector3()); const v = k / (NS - 1);
    const r = v < .07 ? .78 + .22 * (v / .07) : v < .34 ? 1 + .06 * Math.sin((v - .07) / .27 * Math.PI) : Math.max(.08, 1 - .9 * Math.pow((v - .34) / .66, 1.25)); RX.push(R * r); RY.push(R * r * .9); }
  const bMat = keep(bodyMat(TH, dc, NS * 2.2)), body = tube(TH, NS, 14, bMat); keep(body.geometry); body.renderOrder = RO; root.add(body);
  // púas del lomo (aletas de fuego)
  const NSP = 34, spG = keep(new TH.ConeGeometry(.13, .62, 5)); spG.translate(0, .31, 0); const spikes = new TH.InstancedMesh(spG, mk(dc.fin, { emissive: dc.fin, emissiveIntensity: .35 }), NSP); spikes.frustumCulled = false; spikes.renderOrder = RO; root.add(spikes);
  const mx = new TH.Matrix4(), vX = new TH.Vector3(), vY = new TH.Vector3(), vZ = new TH.Vector3();
  // piezas esculpidas de una sola malla (Mario: «que no se vean como bolitas sino premium»)
  const limb = (pts, r0, r1, mat, bulge = 0) => { const n = pts.length, Pp = pts.map(v => v.clone()), Tt = pts.map(() => new TH.Vector3()), Nn = pts.map(() => new TH.Vector3()), Bb = pts.map(() => new TH.Vector3()), rr = pts.map((_, k) => { const q = k / (n - 1); return r0 + (r1 - r0) * q + bulge * Math.sin(q * Math.PI); });
    frames(Pp, Tt, Nn, Bb, new TH.Vector3(0, 0, 1)); const m = tube(TH, n, 10, mat); keep(m.geometry); m.userData.set(Pp, Nn, Bb, rr, rr); return m; };
  const arc = (a, b, c, n = 8) => { const o = []; for (let k = 0; k < n; k++) { const q = k / (n - 1); o.push(new TH.Vector3().copy(a).multiplyScalar((1 - q) * (1 - q)).addScaledVector(b, 2 * q * (1 - q)).addScaledVector(c, q * q)); } return o; };
  const sculpt = (seg, f, cols) => { const g = keep(new TH.SphereGeometry(1, seg, Math.round(seg * .7))), P2 = g.attributes.position, v = new TH.Vector3(), col = []; const cA = new TH.Color(cols[0]), cB = new TH.Color(cols[1]), cC = new TH.Color(cols[2]), c = new TH.Color();
    for (let k = 0; k < P2.count; k++) { v.fromBufferAttribute(P2, k); const y0 = v.y; f(v); P2.setXYZ(k, v.x, v.y, v.z); c.copy(cA).lerp(cB, sm(-.35, .25, y0)).lerp(cC, sm(.45, .95, y0)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  // patas: brazo de una pieza con músculo, mano en cuña y tres garras curvas
  const sMat = mk(dc.side), clawM = mk(dc.horn, { roughness: .3 }), finM = mk(dc.fin, { emissive: dc.fin, emissiveIntensity: .4 }), fin2M = mk(dc.fin2, { emissive: dc.fin2, emissiveIntensity: .45 });
  const cyl = (r0, r1, a, b, mat) => { const L = a.distanceTo(b), m = M(new TH.CylinderGeometry(r1, r0, L, 8), mat); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize()); return m; };
  const legs = [[.14, 1], [.14, -1], [.56, 1], [.56, -1]].map(([v, sg], j) => { const g = new TH.Group(), piv = new TH.Group(); g.add(piv); const V3 = (x, y, z) => new TH.Vector3(x, y, z);
    piv.add(limb(arc(V3(-.1, .05, 0), V3(.75, -.05, -.05), V3(.62, -.72, .12), 12), .2, .085, sMat, .05));
    const palm = M(sculpt(16, (v) => { v.set(v.x * .13, v.y * .07, v.z * .16 + .06); }, [dc.belly, dc.side, dc.back]), mk('#ffffff', { vertexColors: true, roughness: .4 })); palm.position.set(.62, -.76, .14); piv.add(palm);
    for (let c = 0; c < 3; c++) { const x = .62 + (c - 1) * .085; piv.add(limb(arc(V3(x, -.76, .22), V3(x + (c - 1) * .05, -.8, .42), V3(x + (c - 1) * .07, -.98, .46), 7), .04, .004, clawM)); }
    piv.add(limb(arc(V3(.62, -.76, .04), V3(.6, -.84, -.1), V3(.6, -.98, -.12), 6), .035, .004, clawM));
    const tuft = M(new TH.ConeGeometry(.1, .5, 5), finM); tuft.position.set(.5, -.2, -.18); tuft.rotation.x = -1.9; piv.add(tuft);
    g.traverse(x => { x.renderOrder = RO; }); root.add(g); return { g, piv, k: Math.round(v * (NS - 1)), sg, ph: j * 1.7 }; });
  // punta de la cola: penacho de fuego
  const tail = new TH.Group(); for (let k = 0; k < 7; k++) { const f = M(new TH.ConeGeometry(.12, 1 + (k % 3) * .25, 5), k % 2 ? fin2M : finM); f.position.z = -.4; f.rotation.x = -Math.PI / 2 + (k - 3) * .18; f.rotation.y = (k - 3) * .12; tail.add(f); } tail.traverse(x => { x.renderOrder = RO; }); root.add(tail);

  // --- cabeza (+z adelante, +y arriba) ---
  const head = new TH.Group(), hs = 1.25 * (tri ? 1.08 : 1); head.scale.setScalar(hs); root.add(head);
  const skM = mk(dc.side, { roughness: .38 }), dkM = mk(dc.back, { roughness: .4 }), bellM = mk(dc.belly, { roughness: .5 }), mouthM = mk('#5a0b12', { roughness: .7 }), toothM = mk('#fffaf0', { roughness: .25 });
  const ad = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, par = head) => { const m = M(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); par.add(m); return m; };
  const sph = (r) => new TH.SphereGeometry(r, 18, 12);
  // cráneo y hocico de una sola pieza: hocico largo, cejas marcadas, pómulos y nariz con fosas
  const headG = sculpt(56, (v) => { const t = (v.z + 1) / 2, ax = Math.abs(v.x), top = Math.max(v.y, 0);
    const Wd = t < .45 ? .5 + .1 * Math.sin(t / .45 * Math.PI / 2) : .6 - .38 * Math.pow((t - .45) / .55, .85), Ht = t < .38 ? .44 : .44 - .22 * Math.pow((t - .38) / .62, .8), Hb = .24 - .1 * t;
    let x = v.x * Wd * (1 + .16 * Math.exp(-Math.pow((t - .3) / .1, 2)) * (v.y < .2 ? 1 : 0)), y = v.y > 0 ? v.y * Ht : v.y * Hb;
    y += .16 * Math.exp(-Math.pow((t - .44) / .07, 2)) * sm(.25, .6, ax) * top + .07 * Math.exp(-Math.pow((t - .92) / .05, 2)) * top - .05 * Math.exp(-Math.pow((t - .66) / .1, 2)) * top * (1 - sm(0, .3, ax));
    v.set(x, y, -.55 + t * 2.15); }, [dc.belly, dc.side, dc.back]);
  const headM = mk('#ffffff', { vertexColors: true, roughness: .36 }); ad(headG, headM, 0, .04, 0);
  [-1, 1].forEach(sg => { const ns = ad(sph(.045), mouthM, sg * .1, .17, 1.5, 1, .45, 1.4); ns.rotation.y = sg * .4; });
  // cresta del hocico y escamas de las mejillas (aletas, no esferas)
  for (let k = 0; k < 5; k++) { const c = ad(new TH.ConeGeometry(.05, .2 - k * .02, 4), dkM, 0, .3 - k * .025, .55 + k * .18); c.rotation.x = -1.2; }
  [-1, 1].forEach(sg => { for (let k = 0; k < 3; k++) { const c = ad(new TH.ConeGeometry(.07, .55 - k * .1, 5), k % 2 ? fin2M : finM, sg * (.55 - k * .02), -.06 - k * .07, -.05 - k * .1); c.rotation.x = -1.6; c.rotation.z = -sg * (1.1 + k * .15); } });
  const jaw = new TH.Group(); jaw.position.set(0, -.12, .05); head.add(jaw);
  const jawG = sculpt(40, (v) => { const t = (v.z + 1) / 2, Wd = .44 - .27 * Math.pow(t, 1.1); v.set(v.x * Wd, v.y > 0 ? v.y * .05 : v.y * (.2 - .1 * t), -.1 + t * 1.55); }, [dc.belly, dc.belly, dc.side]);
  ad(jawG, headM, 0, -.04, 0, 1, 1, 1, jaw);
  ad(sph(.3), mouthM, 0, -.06, .7, .78, .16, 1.95); // boca por dentro
  [-1, 1].forEach(sg => { const f = ad(new TH.ConeGeometry(.045, .26, 6), toothM, sg * .17, -.15, 1.3); f.rotation.x = Math.PI; ad(new TH.ConeGeometry(.038, .2, 6), toothM, sg * .14, .04, 1.25, 1, 1, 1, jaw); });
  for (let k = 0; k < 5; k++) [-1, 1].forEach(sg => { const t2 = ad(new TH.ConeGeometry(.024, .09, 5), toothM, sg * (.27 - k * .025), -.14, .55 + k * .14); t2.rotation.x = Math.PI; });
  // ojos almendrados metidos bajo la ceja, cejas de fuego
  const eyes = []; [-1, 1].forEach(sg => { for (let k = 0; k < 3; k++) { const c = ad(new TH.ConeGeometry(.06, .5 - k * .08, 5), k % 2 ? fin2M : finM, sg * (.36 + k * .04), .36 + k * .05, .3 - k * .13); c.rotation.x = -1.95; c.rotation.z = -sg * .45; }
    const ey = ad(sph(.1), keep(new TH.MeshBasicMaterial({ color: '#fff4c0', transparent: true })), sg * .55, .24, .34, .55, .6, 1.3); ey.rotation.y = sg * .5; ey.rotation.z = -sg * .25;
    const pu = ad(sph(.06), keep(new TH.MeshBasicMaterial({ color: dc.eye, transparent: true })), sg * .6, .24, .37, .35, .95, .75); pu.rotation.y = sg * .5;
    const pk = ad(sph(.03), keep(new TH.MeshBasicMaterial({ color: '#160404', transparent: true })), sg * .63, .24, .39, .3, 1.3, .4); pk.rotation.y = sg * .5; const eg = spr(st.glow, dc.eye, .9); eg.position.set(sg * .62, .24, .4); head.add(eg); eyes.push(eg, pu, pk); });
  // cuernos de ciervo
  [-1, 1].forEach(sg => { const a = new TH.Vector3(sg * .2, .36, -.05), b = new TH.Vector3(sg * .55, 1.0, -.85), c = new TH.Vector3(sg * .7, 1.2, -1.55), br = new TH.Vector3(sg * .85, 1.35, -.6), br2 = new TH.Vector3(sg * .9, 1.0, -1.25);
    head.add(cyl(.095, .06, a, b, clawM), cyl(.06, .02, b, c, clawM), cyl(.05, .018, a.clone().lerp(b, .5), br, clawM), cyl(.04, .015, b.clone().lerp(c, .3), br2, clawM)); });
  // melena de fuego alrededor del cuello
  const mane = []; for (let k = 0; k < 14; k++) { const a = (k / 13 - .5) * 3.6, m = ad(new TH.ConeGeometry(.12, .8 + (k % 3) * .2, 5), k % 2 ? fin2M : finM, Math.sin(a) * .42, .05 + Math.cos(a) * .38, -.42); m.rotation.x = -1.75; m.rotation.z = -a * .6; m.userData.a = a; mane.push(m); }
  for (let k = 0; k < 3; k++) { const bd = ad(new TH.ConeGeometry(.06, .55, 5), finM, (k - 1) * .1, -.34, .45 - k * .05, 1, 1, 1, jaw); bd.rotation.x = Math.PI + .6; }
  // bigotes largos que ondean
  const WN = 22, whisk = [-1, 1].map(sg => { const m = tube(TH, WN, 5, mk(dc.fin2, { emissive: dc.fin2, emissiveIntensity: .35 })); keep(m.geometry); m.renderOrder = RO; head.add(m);
    const WP = [], WT = [], WNn = [], WB = [], wr = []; for (let k = 0; k < WN; k++) { WP.push(new TH.Vector3()); WT.push(new TH.Vector3()); WNn.push(new TH.Vector3()); WB.push(new TH.Vector3()); wr.push(.035 * (1 - k / WN) + .006); } return { m, sg, WP, WT, WNn, WB, wr }; });
  head.traverse(x => { if (x.isMesh || x.isSprite) x.renderOrder = Math.max(x.renderOrder, RO); });

  // --- recorrido: sale de la tierra detrás del jugador, sube en espiral, viene de frente a la cámara, se va al cielo ---
  const a0 = Math.atan2(-1, -.4), CP = [W(-6, -9, -9), W(-5, -4, -6)]; const turns = 1.3, NSPI = 14;
  for (let j = 0; j <= NSPI; j++) { const q = j / NSPI, a = a0 + q * turns * Math.PI * 2, rad = 6.5 - q * 2.2, h = -2 + q * 9; CP.push(C.clone().addScaledVector(cd, Math.cos(a) * rad).addScaledVector(side, Math.sin(a) * rad).addScaledVector(up, h)); }
  CP.push(W(-2.2, 7.6, 2.4), W(1, 5.6, .8)); const iF = CP.length; CP.push(W(3.4, 4.7, 0), W(4.6, 5.0, 0), W(2.6, 10, -2.8), W(-1, 20, -1), W(-4, 34, 2));
  const crv = curve(TH, CP), LF = crv.lenTo(iF), LS = crv.lenTo(2) - 4;
  const headL = (t) => t < 1.8 ? LS : t < 4.8 ? LS + (LF - LS) * eIO((t - 1.8) / 3) : t < 6.4 ? LF + .35 * sm(4.8, 6.4, t) : LF + .35 + (crv.L + 12 - LF) * eIn(clamp((t - 6.4) / 1.5, 0, 1));
  const pearlAt = W(4.4, 3.0, -1.9), rise0 = dice.length ? dice.reduce((a, d) => a.add(d.position), new TH.Vector3()).divideScalar(dice.length) : W(0, 3.6, 0);
  const D0 = dice.map(d => d.position.clone());

  // --- control de tiempo y salto ---
  let t = 0, t0 = performance.now(), skip = false, done = false, lastWh = 0, bolts = [];
  const ov = document.createElement('div'); ov.className = 'fzd-ov'; const host = document.getElementById('fzov') || document.body; host.appendChild(ov); const hint = document.createElement('div'); hint.className = 'fzd-hint'; hint.textContent = 'Toca para saltar'; host.appendChild(hint);
  ov.addEventListener('pointerdown', () => { skip = true; });
  const tit = document.createElement('div'); tit.className = 'fzd-t'; tit.innerHTML = `<div class="fzd-k">龍</div><div class="fzd-w"><b>${tri ? '¡TRIPLES!' : '¡DOBLES!'}</b><small>El dragón te bendice · +${o.bonus || 5} <i class="fz-coin"></i></small></div>`; host.appendChild(tit);
  const camAt = st.camAt.clone(), q0 = new TH.Quaternion(), qf = new TH.Quaternion(), mB = new TH.Matrix4(), hp = new TH.Vector3(), dir = new TH.Vector3();
  const lightning = (strong) => { skyU.uFlash.value = strong ? .85 : .5; const b = spr(PTX.bolt(), '#ffffff', 1); b.material.blending = TH.AdditiveBlending; b.scale.set(3.5, 14, 1); b.position.copy(W(rnd(-8, -2), 9, rnd(-7, 7))); b.material.rotation = rnd(-.3, .3); root.add(b); bolts.push({ b, t: t }); };
  pl.userData.gaze = 1; C0.faceTo && C0.faceTo(pl, st.camP.x, st.camP.z, 300);
  const ev = { thunder: 0, crack: 0, gong: 0, emerge: 0, roar: 0, title: 0, bless: 0, away: 0 };
  const step = (tt, dt) => { if (done) return; t = (performance.now() - t0) / 1000; skyU.uT.value = t; skyU.uAsp.value = st.cam.aspect; bMat.uniforms.uT.value = t;
    skyU.uK.value = t < 7.6 ? sm(0, .8, t) : 1 - sm(7.6, 8.4, t); skyU.uFlash.value *= Math.exp(-dt * 9);
    bolts = bolts.filter(x => { const k = t - x.t; x.b.material.opacity = k < .25 ? (Math.random() < .7 ? 1 : .3) * (1 - k / .25) : 0; if (k > .3) { root.remove(x.b); return false; } return true; });
    // dados: suben, giran y se funden en la perla
    dice.forEach((d, j) => { if (!d.parent) return; const k1 = sm(0, .9, t), k2 = sm(.9, 1.5, t), base = D0[j].clone().addScaledVector(up, .6 * k1), a = t * 3 + j * 2.1, orb = base.clone().lerp(rise0.clone().addScaledVector(up, .6), k2);
      orb.addScaledVector(side, Math.cos(a) * .9 * k2 * (1 - k2) * 2).addScaledVector(cd, Math.sin(a) * .9 * k2 * (1 - k2) * 2); d.position.copy(orb); d.rotation.x += dt * (2 + 10 * k2); d.rotation.y += dt * (3 + 12 * k2); d.scale.setScalar(1 - .75 * k2);
      d.material.forEach(m => { m.emissive && m.emissive.set(dc.aura); m.emissiveIntensity = .25 + .6 * k1 + .25 * Math.sin(t * 14 + j); }); });
    // perla
    if (t >= 1.5 && t < 6.6) { pearl.visible = true; const k = sm(2.2, 4.8, t); pearl.position.copy(rise0).addScaledVector(up, .6).lerp(pearlAt, eIO(k)); pearl.position.y += Math.sin(t * 2.4) * .12; }
    const pk = t < 1.5 ? 0 : t < 1.8 ? eOut((t - 1.5) / .3) : t < 6.4 ? 1 : 1 - sm(6.4, 6.7, t); pearl.scale.setScalar(Math.max(.001, pk)); pGlow.scale.setScalar(2.6 + Math.sin(t * 6) * .3); pRing.rotation.x = t * 1.7; pRing.rotation.y = t * 1.1;
    flames.forEach((f, k) => { const a = t * 3.4 + k / flames.length * Math.PI * 2; f.position.set(Math.cos(a) * .65, Math.sin(a * 1.3) * .2, Math.sin(a) * .65); f.material.opacity = .6 + .4 * Math.sin(t * 9 + k); });
    // cuerpo
    const LH = headL(t), dragonOn = t >= 1.75 && t < 8.1; body.visible = spikes.visible = head.visible = tail.visible = dragonOn; legs.forEach(l => { l.g.visible = dragonOn; });
    if (dragonOn) {
      for (let k = 0; k < NS; k++) crv.at(LH - k * SEG, P0[k]); frames(P0, Tn, N, B, up);
      for (let k = 0; k < NS; k++) { const L2 = LH - k * SEG, A = .42 * sm(0, 14, k) * (1 + .3 * Math.sin(t * .7)); P[k].copy(P0[k]).addScaledVector(N[k], Math.sin(L2 * .55 - t * 3.6) * A).addScaledVector(B[k], Math.sin(L2 * .38 - t * 2.6 + 1) * A * .9); }
      frames(P, Tn, N, B, up); body.userData.set(P, N, B, RX, RY);
      for (let j = 0; j < NSP; j++) { const k = 4 + Math.round(j * (NS * .9 - 4) / NSP), h = (1.15 - j / NSP * .8) * (j % 2 ? .78 : 1) * (1 + .12 * Math.sin(t * 8 + j)), r = RY[k];
        vX.copy(B[k]); vY.copy(N[k]).multiplyScalar(.75).addScaledVector(Tn[k], .6).normalize(); vZ.crossVectors(vX, vY).normalize(); vX.crossVectors(vY, vZ);
        mx.makeBasis(vX.multiplyScalar(h * .9), vY.multiplyScalar(h * (1.1 + r)), vZ.multiplyScalar(h * .9)); mx.setPosition(P[k].x + N[k].x * r * .8, P[k].y + N[k].y * r * .8, P[k].z + N[k].z * r * .8); spikes.setMatrixAt(j, mx); }
      spikes.instanceMatrix.needsUpdate = true;
      legs.forEach(l => { const k = l.k; vY.copy(N[k]); vX.copy(B[k]).multiplyScalar(l.sg); vZ.crossVectors(vX, vY); mB.makeBasis(vX, vY, vZ); l.g.quaternion.setFromRotationMatrix(mB);
        l.g.position.copy(P[k]).addScaledVector(B[k], l.sg * RX[k] * .75).addScaledVector(N[k], -RY[k] * .3); l.g.scale.setScalar(1.15 * (tri ? 1.08 : 1)); l.piv.rotation.z = -.2 + Math.sin(t * 5 + l.ph) * .35; l.piv.rotation.y = Math.sin(t * 5 + l.ph + 1) * .45; });
      { const k = NS - 1; vZ.copy(Tn[k]).negate(); vY.copy(N[k]); vX.crossVectors(vY, vZ); mB.makeBasis(vX, vY, vZ); tail.quaternion.setFromRotationMatrix(mB); tail.position.copy(P[k]); tail.children.forEach((f, j) => { f.rotation.y = (j - 3) * .12 + Math.sin(t * 9 + j) * .18; }); }
      // la cabeza: sigue al cuerpo, y frente a la cámara la mira de frente
      vZ.copy(Tn[0]).negate(); vY.copy(N[0]); vX.crossVectors(vY, vZ).normalize(); vY.crossVectors(vZ, vX); mB.makeBasis(vX, vY, vZ); q0.setFromRotationMatrix(mB);
      hp.copy(P[0]).addScaledVector(vZ, .3 * hs); const w = .38 * sm(4.7, 5.2, t) * (1 - sm(6.25, 6.55, t));
      if (w > 0) { dir.copy(st.cam.position).sub(hp).normalize(); vZ.copy(dir); vX.crossVectors(up, vZ).normalize(); vY.crossVectors(vZ, vX); mB.makeBasis(vX, vY, vZ); qf.setFromRotationMatrix(mB); q0.slerp(qf, w); }
      head.quaternion.copy(q0); head.position.copy(hp); head.position.y += Math.sin(t * 2.2) * .06 * w;
      const roar = t > 5 && t < 6.1 ? Math.sin((t - 5) / 1.1 * Math.PI) : 0; jaw.rotation.x = .06 + roar * .3 + Math.sin(t * 30) * .03 * roar + (t > 6.35 && t < 6.9 ? .45 * Math.sin((t - 6.35) / .55 * Math.PI) : 0);
      mane.forEach((m, k) => { m.rotation.x = -1.75 + Math.sin(t * 7 + k) * .16 + roar * .25; });
      whisk.forEach(wk => { for (let k = 0; k < WN; k++) { const q = k / (WN - 1); wk.WP[k].set(wk.sg * (.16 + q * 1.7), .06 + Math.sin(q * 5 - t * 5 + wk.sg) * .28 * q - q * .35, 1.4 - q * 2.3 + Math.sin(q * 4 - t * 3.4) * .2 * q); } frames(wk.WP, wk.WT, wk.WNn, wk.WB, up); wk.m.userData.set(wk.WP, wk.WNn, wk.WB, wk.wr, wk.wr); });
      eyes.forEach((e, k) => { if (e.isSprite) e.scale.setScalar(.8 + .25 * Math.sin(t * 8 + k) + roar * .5); });
      // chispas doradas que se desprenden del cuerpo
      if (Math.random() < .5) { const k = Math.floor(rnd(4, NS * .8)); st.burst(P[k].clone().addScaledVector(N[k], RY[k]), [dc.aura, dc.glow, '#ffffff'], 1, { spd: .8, size: .3, life: 700, g: -1 }); }
      if (t > 2 && t < 4.8 && t - lastWh > .75) { lastWh = t; DS.whoosh(0, .8); }
    }
    // cámara
    let cp, ct; if (t < 1.8) { cp = W(7 * por, 3.4, 0); ct = W(0, 3, 0); }
    else if (t < 4.75) { const k = (t - 1.8) / 3, a = .45 * k; cp = C.clone().addScaledVector(cd, Math.cos(a) * 14 * por).addScaledVector(side, Math.sin(a) * 14 * por).addScaledVector(up, 1.2 + 2.2 * k); ct = W(0, 3.6 + 1.8 * k, 0); }
    else if (t < 6.4) { cp = W(9.6 * por, 3.4, 4.6); ct = head.position.clone().lerp(pearlAt, .2).addScaledVector(up, 1.1); }
    else if (t < 7.7) { cp = W(10.6 * por, 3.4, 0); ct = head.position.y < C.y + 16 ? head.position.clone() : W(3, 16, 0); ct.lerp(W(0, 2, 0), sm(7.2, 7.7, t)); }
    else { cp = W(7 * por, 2.6, 0); ct = W(0, 1.6, 0); }
    st.camT.copy(cp); camAt.lerp(ct, Math.min(1, dt * 5)); st.camAt.copy(camAt);
    // momentos
    if (!ev.crack && t > .9) { ev.crack = 1; lightning(1); DS.crack(); J.shake && J.shake(.18, 300); }
    if (!ev.gong && t > 1.5) { ev.gong = 1; DS.gong(); J.flash && J.flash(160, '#fff6d0'); dice.forEach(d => { D.retirar(d); }); st.burst(rise0.clone().addScaledVector(up, .6), [dc.aura, '#ffffff', dc.glow], 30, { spd: 6, size: .5, life: 700 }); enso(rise0.clone().addScaledVector(up, .6), dc.aura, 4.5, 700); }
    if (!ev.emerge && t > 1.8) { ev.emerge = 1; DS.koto(0, 1); DS.whoosh(0, 1.2); const at = crv.at(LS + 6, new TH.Vector3()); at.y = C.y + .3; for (let k = 0; k < 18; k++) { const sp = new TH.Sprite(keep(new TH.SpriteMaterial({ map: PTX.puff(), color: k % 3 ? '#d9d6ea' : dc.glow, transparent: true, depthWrite: false }))); sp.renderOrder = RO + 1; const v = new TH.Vector3(rnd(-1, 1), rnd(.2, 1.2), rnd(-1, 1)).multiplyScalar(rnd(2, 4)), s0 = rnd(1.2, 2.4); sp.position.copy(at); fx(sp, rnd(1300, 1900), (q, d2) => { sp.position.addScaledVector(v, d2); v.multiplyScalar(Math.exp(-d2 * 1.5)); sp.scale.setScalar(s0 * (1 + q * 1.5)); sp.material.opacity = .85 * (1 - q); }); } J.shake && J.shake(.2, 400); }
    if (!ev.thunder && t > 3.2) { ev.thunder = 1; lightning(0); DS.thunder(0, .6); }
    if (!ev.roar && t > 5) { ev.roar = 1; DS.roar(); J.shake && J.shake(.35, 900); lightning(1); setTimeout(() => lightning(0), 260); }
    if (!ev.title && t > 5.05) { ev.title = 1; const t1 = performance.now(); const tw = () => { if (done) return; const k = (performance.now() - t1) / 1000; tit.style.opacity = k < .25 ? k / .25 : k > 1.9 ? Math.max(0, 1 - (k - 1.9) / .4) : 1; tit.style.transform = `scale(${k < .3 ? 1.6 - .6 * eOut(k / .3) : 1 + (k - .3) * .02})`; if (k < 2.4) requestAnimationFrame(tw); }; tw(); }
    if (!ev.bless && t > 6.45) { ev.bless = 1; DS.bless(); const at = pearl.position.clone(); st.tween(380, (q) => pearl.position.lerpVectors(at, C.clone().addScaledVector(up, 1.2), q)); setTimeout(() => { if (!on()) return; const top = C.clone().addScaledVector(up, 1); D.burst({ fx: 'gold', fxC: [dc.aura, '#ffffff', dc.glow] }, top, 26, 1.1); enso(top, dc.aura, 4, 700); st.burst(top, [dc.aura, '#ffffff'], 30, { spd: 5, size: .45, life: 800, g: 3 }); C0.act && C0.act(pl, 'cheer', 1.6); }, 380); }
    if (!ev.away && t > 6.6) { ev.away = 1; DS.whoosh(0, 1.4); DS.koto(.2, 0); }
  };
  st.upd.push(step);
  await new Promise(res => { const chk = () => { if (!on()) return res(); if (skip || t >= 8.45) return res(); setTimeout(chk, 50); }; chk(); });
  if (skip && !ev.bless) { DS.bless(); C0.act && C0.act(pl, 'cheer', 1.4); }
  done = true; { const j = st.upd.indexOf(step); if (j >= 0) st.upd.splice(j, 1); }
  dice.forEach(d => { if (d.parent) { D.retirar(d); } });
  st.s.remove(root); bag.forEach(x => { try { x.dispose && x.dispose(); } catch (e) { } }); spikes.dispose && spikes.dispose(); ov.remove(); hint.remove(); tit.remove(); pl.userData.gaze = 0;
  return C.clone().addScaledVector(up, 3); };
G._fzDragonTest = (i = 0, vals = [3, 3]) => { const s = S(); if (!s) return; const th = D.theme(), dice = vals.map((v, j) => { const d = D.make(th); d.position.copy(s.pl[i].obj.position).add(new (T().Vector3)((j - (vals.length - 1) / 2) * 1.4, 3.6, 0)); s.st.s.add(d); return d; }); return D.dragon({ i, dice, vals, th }); };
})();
