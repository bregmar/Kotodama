// fiesta-ruleta.js — «Ruleta del Destino» al caer en la casilla «?» (pedido de Mario, 2026-12-18:
// «una ruleta que haya que parar con las cosas buenas o malas que puedes ganar… hazlo tan memorable que todos quieran caer en una»).
// G.FZ_RULETA.spin(i, ctx) → promesa {k, x}: k = premio que tocó (lluvia, mapache, remolino, viento, fiesta, regalo, postal, bache, oni, gran)
// y x = multiplicador (la casilla «¡Otra vuelta ×2!» vuelve a girar y duplica). fiesta.js (evApply) aplica el premio en el tablero.
// Momento: el «?» sale girando de la casilla, estalla en luz, cae la rueda de laca con canto de oro y focos que se encienden uno a uno,
// la rueda gira y el jugador toca «¡ALTO!» (o cualquier parte, Espacio/Enter o el botón del control). Frena con tic-tac de la lengüeta,
// redoble y latido en los últimos gajos; si queda pegada junto al Gran Premio, tiembla en la orilla y a veces cae («¡¡CASI!!»).
// Sello de tinta según el resultado (大当たり / 当たり / 残念 / もう一回), lluvia de koban en el Gran Premio y tarjeta que se cierra sola.
// Sin emojis: símbolos dibujados de fiesta-glifos. localStorage.kFzRuleta = '0' la apaga (vuelven los avisos de antes).
(() => {
const G = K.games = K.games || {};
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tone = (f, t0, d, ty = 'sine', v = .1, f2) => G.FZK?.tone(f, t0, d, ty, v, f2);
const bell = (f, t0 = 0, d = .5, v = .07) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const taiko = (t0, v = .22) => { tone(95, t0, .45, 'sine', v, 55); tone(180, t0, .12, 'triangle', v * .4, 90); noise(t0, .08, v * .5, 500); };
const marimba = (f, t0, v = .1) => { tone(f, t0, .35, 'sine', v); tone(f * 4, t0, .08, 'sine', v * .25); };
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const SND = {
  intro() { taiko(0, .26); taiko(.18, .18); tone(420, .05, .5, 'triangle', .05, 1500); noise(.05, .5, .05, 2500); },
  burst() { taiko(0, .3); bell(1047, .02, .9, .07); bell(1568, .1, .8, .05); noise(0, .35, .09, 3500); },
  slam() { taiko(0, .32); tone(70, 0, .6, 'sine', .2, 40); },
  bulb(k) { tone(523 * Math.pow(2, PENTA[k % PENTA.length] / 12), 0, .14, 'triangle', .035); },
  tick(sp) { const f = 1400 + Math.min(1, sp) * 900; tone(f, 0, .035, 'square', .028); tone(f / 2, 0, .05, 'triangle', .04); },
  stop() { tone(300, 0, .25, 'sawtooth', .04, 120); noise(0, .2, .06, 900); },
  beat() { tone(62, 0, .22, 'sine', .22, 45); tone(58, .16, .2, 'sine', .14, 42); },
  roll(d) { for (let t = 0; t < d; t += .055) noise(t, .05, .025 + .05 * (t / d), 700); },
  good() { [0, 4, 7, 12, 16].forEach((s, k) => bell(523 * Math.pow(2, s / 12), k * .09, .6, .07)); taiko(0, .2); },
  great() { [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => bell(523 * Math.pow(2, s / 12), k * .07, .9, .08)); [0, .25, .5].forEach(t => taiko(t, .24)); for (let k = 0; k < 14; k++) bell(1568 + Math.random() * 900, .6 + k * .06, .4, .03); },
  bad() { [7, 4, 2, 0].forEach((s, k) => marimba(392 * Math.pow(2, s / 12), k * .16, .09)); }, // suave, como pidió Mario al perder
  again() { [0, 7, 12, 7, 12, 19].forEach((s, k) => bell(659 * Math.pow(2, s / 12), k * .07, .4, .06)); taiko(0, .2); },
  almost() { tone(880, 0, .18, 'triangle', .05, 1100); tone(1100, .2, .2, 'triangle', .05, 820); },
};

// ---------- gajos de la rueda (orden en el sentido del reloj; Gran Premio angosto entre Bache y Oni para el «¡casi!») ----------
const pago=G.FZ_ECONOMIA.ruleta;
const SEG = [
  { k: 'lluvia', w: 1, c: ['#5fc2ff', '#1557b0'], g: 'cloud', t: '+' + pago.lluvia, n: '¡Lluvia de fichas!', d: (x) => `Ganas <b>${pago.lluvia * x} fichas</b>`, v: 1 },
  { k: 'remolino', w: 1, c: ['#b48cff', '#5a2fb5'], g: 'swirl', t: 'CAMBIO', n: '¡Remolino!', d: () => 'Cambias de lugar con alguien', v: 0 },
  { k: 'viento', w: 1, c: ['#5fe3c5', '#118a77'], g: 'wind', t: '+3 ▶', n: '¡Viento a favor!', d: (x) => `Avanzas <b>${3 * x} casillas</b>`, v: 1 },
  { k: 'bache', w: 1, c: ['#7d6a8e', '#2b2036'], g: 'boom', t: '−4', n: '¡Bache!', d: (x) => `Pierdes <b>${4 * x} fichas</b>`, v: -1 },
  { k: 'gran', w: .55, c: ['#fff2a8', '#c98a12'], g: 'crown', t: '+' + pago.gran, n: '¡GRAN PREMIO!', d: (x) => `¡Ganas <b>${pago.gran * x} fichas</b> de golpe!`, v: 2 },
  { k: 'oni', w: 1, c: ['#ff6b5a', '#8e1414'], g: 'oni', t: 'ONI', n: '¡Oni travieso!', d: (x) => `Cada rival te quita <b>${2 * x} fichas</b>`, v: -1 },
  { k: 'fiesta', w: 1, c: ['#ff8ad0', '#b0247a'], g: 'fireworks', t: 'TODOS +' + pago.fiesta, n: '¡Fiesta para todos!', d: (x) => `Todos ganan <b>${pago.fiesta * x} fichas</b>`, v: 1 },
  { k: 'doble', w: .8, c: ['#ffe066', '#e0602a'], g: 'star', t: '×2', n: '¡Otra vuelta ×2!', d: () => 'Vuelve a girar: lo que toque vale el doble', v: 3 },
  { k: 'mapache', w: 1, c: ['#ffb057', '#b4560e'], g: 'tanuki', t: 'ROBA 5', n: '¡Mapache travieso!', d: (x) => `Le quitas <b>${5 * x} fichas</b> a un rival`, v: 1 },
  { k: 'postal', w: 1, c: ['#ffc2d6', '#d9577f'], g: 'sakura', t: '+' + pago.postal, n: '¡Postal de recuerdo!', d: (x) => `Un bonito recuerdo y <b>${pago.postal * x} fichas</b>`, v: 1 },
  { k: 'regalo', w: 1, c: ['#ff5a6e', '#9c0f2a'], g: 'torii', t: 'REGALO', n: '¡Regalo del templo!', d: (x) => x > 1 ? `Recibes <b>${x} artículos</b>` : 'Recibes un <b>artículo</b>', v: 1 },
];
const TOT = SEG.reduce((a, s) => a + s.w, 0);
let acc = 0; SEG.forEach(s => { s.a0 = acc / TOT * 360; acc += s.w; s.a1 = acc / TOT * 360; s.am = (s.a0 + s.a1) / 2; });
const segAt = (phi) => { phi = ((phi % 360) + 360) % 360; return SEG.findIndex(s => phi >= s.a0 && phi < s.a1); };

// ---------- dibujo SVG ----------
const R = 86, P = (r, a) => { const t = (a - 90) * Math.PI / 180; return [(r * Math.cos(t)).toFixed(2), (r * Math.sin(t)).toFixed(2)]; };
const wedge = (r0, r1, a0, a1) => { const [x0, y0] = P(r1, a0), [x1, y1] = P(r1, a1), [x2, y2] = P(r0, a1), [x3, y3] = P(r0, a0), lg = a1 - a0 > 180 ? 1 : 0;
  return `M${x3} ${y3}L${x0} ${y0}A${r1} ${r1} 0 ${lg} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${lg} 0 ${x3} ${y3}Z`; };
const wheelSVG = () => {
  const defs = SEG.map((s, k) => `<radialGradient id="ruG${k}" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${s.c[0]}"/><stop offset=".78" stop-color="${s.c[1]}"/><stop offset="1" stop-color="${s.c[1]}" stop-opacity=".85"/></radialGradient>`).join('');
  const segs = SEG.map((s, k) => {
    const [gx, gy] = P(49, s.am), gs = s.w < .7 ? 17 : 23, tx = P(72, s.am), url = G.FZ_GLYPH ? G.FZ_GLYPH(s.g) : '';
    const fs = s.t.length > 6 ? 7.6 : s.t.length > 4 ? 9 : 12;
    return `<g class="ru-seg${s.k === 'gran' ? ' ru-gran' : ''}" data-k="${k}"><path class="ru-fill" d="${wedge(23, R, s.a0, s.a1)}" fill="url(#ruG${k})"/>
      <path class="ru-shine" d="${wedge(R - 9, R - 1, s.a0 + .6, s.a1 - .6)}"/>
      ${url ? `<image href="${url}" x="${(gx - gs / 2).toFixed(2)}" y="${(gy - gs / 2).toFixed(2)}" width="${gs}" height="${gs}" transform="rotate(${s.am.toFixed(2)} ${gx} ${gy})"/>` : ''}
      <text x="${tx[0]}" y="${tx[1]}" font-size="${fs}" transform="rotate(${s.am.toFixed(2)} ${tx[0]} ${tx[1]})">${esc(s.t)}</text>
      <path class="ru-hi" d="${wedge(23, R, s.a0, s.a1)}"/></g>`; }).join('');
  const seps = SEG.map(s => { const [x0, y0] = P(23, s.a0), [x1, y1] = P(R, s.a0), [px, py] = P(R - 4.5, s.a0); return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/><circle class="ru-peg" cx="${px}" cy="${py}" r="2.6"/>`; }).join('');
  return `<svg class="ru-wsvg" viewBox="-100 -100 200 200"><defs>${defs}
      <radialGradient id="ruGold" cx="-.3" cy="-.4" r="1.2"><stop offset="0" stop-color="#fff7d0"/><stop offset=".35" stop-color="#f4cb55"/><stop offset=".7" stop-color="#b07a18"/><stop offset="1" stop-color="#6e450c"/></radialGradient></defs>
    <circle r="${R + 1.5}" fill="#1a0b05"/>${segs}<g class="ru-seps">${seps}</g>
    <circle r="23" fill="url(#ruGold)" stroke="#5a3608" stroke-width="1.2"/><circle r="${R}" fill="none" stroke="#5a3608" stroke-width="1.4"/></svg>`;
};
const frameSVG = (nb) => {
  const bulbs = Array.from({ length: nb }, (_, k) => { const [x, y] = P(94, k * 360 / nb); return `<circle class="ru-b" style="--k:${k}" cx="${x}" cy="${y}" r="3.1"/>`; }).join('');
  return `<svg class="ru-fsvg" viewBox="-100 -100 200 200"><defs>
      <linearGradient id="ruRim" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#e8473c"/><stop offset=".55" stop-color="#9e1219"/><stop offset="1" stop-color="#4e0508"/></linearGradient>
      <linearGradient id="ruG2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4bf"/><stop offset=".3" stop-color="#e7b13a"/><stop offset=".55" stop-color="#8f5d14"/><stop offset=".8" stop-color="#f4cb55"/><stop offset="1" stop-color="#fff7d0"/></linearGradient></defs>
    <circle r="98.5" fill="none" stroke="url(#ruG2)" stroke-width="3"/><circle r="94" fill="none" stroke="url(#ruRim)" stroke-width="7"/><circle r="89.6" fill="none" stroke="url(#ruG2)" stroke-width="2.2"/>
    <g class="ru-bulbs">${bulbs}</g></svg>`;
};
// lengüeta: oro con joya bermellón y borla, gira sobre su perno arriba de la rueda
const flapSVG = () => `<svg class="ru-flap" viewBox="-30 -14 60 64"><defs><linearGradient id="ruFl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f5d14"/><stop offset=".35" stop-color="#fff2b0"/><stop offset=".6" stop-color="#e7b13a"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient>
    <radialGradient id="ruJw" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb3a8"/><stop offset=".45" stop-color="#e3242b"/><stop offset="1" stop-color="#6e070c"/></radialGradient></defs>
  <path d="M-13 0 C-13 -9 13 -9 13 0 L3 44 Q0 49 -3 44 Z" fill="url(#ruFl)" stroke="#3a2206" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cy="0" r="7.5" fill="url(#ruJw)" stroke="#3a2206" stroke-width="1.8"/><circle cx="-2.2" cy="-2.4" r="2" fill="#fff" opacity=".8"/>
  <path d="M-9 -3 Q-20 6 -16 20 M-16 20 l-3 7 M-16 20 l1 8 M-16 20 l4 6" fill="none" stroke="#c4161f" stroke-width="2.4" stroke-linecap="round"/></svg>`;

const coinRain = (root, n) => { const box = document.createElement('div'); box.className = 'ru-rain'; box.innerHTML = Array.from({ length: n }, (_, k) =>
  `<i style="--x:${(Math.random() * 100).toFixed(1)}vw;--d:${(Math.random() * 1.4).toFixed(2)}s;--t:${(1.4 + Math.random() * 1.2).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--s:${(.7 + Math.random() * .6).toFixed(2)}"></i>`).join('');
  root.appendChild(box); setTimeout(() => box.remove(), 4800); };

const STAMP = { 2: ['大当たり', 'gold'], 1: ['当たり', 'red'], 0: ['運命', 'ind'], '-1': ['残念', 'ink'], 3: ['もう一回', 'red'] };

let current = null;
const spin = async (i, ctx = {}) => {
  const S = ctx.S || (G._fz && G._fz()); if (!S) return null;
  const p = S.pl[i], human = ctx.human ? ctx.human(i) : p.kind === 'human', img = G._fzImg, col = (G._fzCOLS && G._fzCOLS[i]) || '#ffd45a';
  const NB = 24, root = document.createElement('div'); root.className = 'ru-ov';
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Ruleta del Destino'); root.style.setProperty('--pc', col);
  root.innerHTML = `<div class="ru-bg"><i class="ru-rays"></i><i class="ru-vig"></i></div>
    <div class="ru-q">${G.FZ_GLYPH && G.FZ_GLYPH('question') ? `<img src="${G.FZ_GLYPH('question')}" alt="">` : '<b>?</b>'}</div><i class="ru-flash"></i>
    <div class="ru-top"><div class="ru-kan">運命のルーレット</div><div class="ru-tit">¡RULETA DEL DESTINO!</div></div>
    <div class="ru-stage"><div class="ru-wheel"><div class="ru-rot">${wheelSVG()}</div>${frameSVG(NB)}
      <div class="ru-hub"><b>運</b><span class="ru-mult"></span></div><div class="ru-pin">${flapSVG()}</div></div></div>
    <div class="ru-bot"><div class="ru-who">${img && p.c ? `<img src="${img(p.c)}" alt="">` : ''}<span>${esc(p.name)}</span></div>
      <button class="ru-alto" type="button" disabled><i class="ru-input" hidden aria-hidden="true"></i><span>${human ? '¡Listos!' : 'CPU'}</span></button><div class="ru-hint">${human ? 'Toca para parar la ruleta' : 'La compu va a parar la ruleta'}</div></div>
    <div class="ru-stamp"></div><div class="ru-card"></div>`;
  // Viaja con el tablero al pausar o salir de la partida.
  (document.getElementById('fzov') || document.body).appendChild(root);
  const $ = (s) => root.querySelector(s), rot = $('.ru-rot'), flap = $('.ru-flap'), btn = $('.ru-alto'), label = $('.ru-alto span'), wheel = $('.ru-wheel');
  G.FZ_NET && G.FZ_NET.msg && G.FZ_NET.msg(`${p.name}: ¡Ruleta del Destino!`);
  // El mando de quien juega tiene prioridad si hay varios conectados.
  const showPad = () => {
    if (!human || !root.isConnected || !G.FZ_GPSVG) return;
    const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
    const own = pads.find((gp, k) => G.GP?.playerOf(k) === i);
    const family = own ? G.FZ_GPSVG.famOf(own) : G.FZ_GPFAM?.();
    const svg = family && G.FZ_GPSVG.one(0, family);
    root.querySelectorAll('.ru-input').forEach(el => {
      el.hidden = !svg;
      el.style.backgroundImage = svg ? 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")' : '';
    });
    $('.ru-hint').textContent = svg ? 'Pulsa una vez para frenar' : 'Toca para parar la ruleta';
  };

  // Una espera por fase. Tocar, pulsar y agotar el tiempo resuelven la
  // misma promesa y desactivan la acción antes de pasar a la siguiente.
  let active = null;
  const accept = () => { if (!window.kPause?.paused) active?.click(); };
  const waitAction = (button, ms) => new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      if (active) { active.onclick = null; active.disabled = true; active = null; }
      resolve();
    };
    const timer = setTimeout(finish, ms);
    if (!human) return;
    active = button; button.disabled = false;
    button.onclick = e => { e.stopPropagation(); if (!window.kPause?.paused) finish(); };
  });
  const onKey = e => {
    if (!human || !root.isConnected || window.kPause?.paused || (e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    if (!e.repeat) accept();
  };
  root.addEventListener('pointerdown', e => { if (active === btn) { e.preventDefault(); accept(); } });
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('kotodama-pad', showPad);
  let th = Math.random() * 360, w = 0, x = 1, raf = 0, last = 0, fa = 0, fv = 0, lastSeg = segAt(-th), alive = true, free = true, spinning = false;
  const W0 = human ? 520 : 470, draw = () => { rot.style.transform = `rotate(${th.toFixed(3)}deg)`; flap.style.transform = `rotate(${fa.toFixed(2)}deg)`; };
  // lengüeta: muelle que la devuelve al centro; cada perno que pasa la empuja hacia atrás y suena «tic»
  const step = (dt) => { fv += (-fa * 340 - fv * 16) * dt; fa += fv * dt; const s = segAt(-th); if (s !== lastSeg) { lastSeg = s; const sp = Math.min(1, w / W0); fa = Math.max(-34, Math.min(fa, -(8 + 26 * sp))); fv = 0; SND.tick(sp); wheel.classList.remove('pk'); void wheel.offsetWidth; wheel.classList.add('pk'); } draw(); };
  const loop = now => {
    if (!alive || !root.isConnected) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000);
    last = now;
    if (free) {
      if (spinning) w = W0 * (1 + .06 * Math.sin(now / 260));
      th += w * dt; step(dt);
    }
    raf = requestAnimationFrame(loop);
  };
  const frame = () => new Promise(r => requestAnimationFrame(r));
  let res = null;
  try {
    current = { root, accept };
    showPad();
    // ---- entrada ----
    SND.intro(); await sleep(30); root.classList.add('in'); await sleep(380);
    SND.burst(); root.classList.add('burst'); await sleep(180);
    SND.slam(); root.classList.add('title'); await sleep(300);
    root.classList.add('drop'); await sleep(640); root.classList.replace('drop', 'dropped'); taiko(0, .2);
    if (S.st && localStorage.kFzTapado !== '0') S.st.tapado = root; // el tablero queda detrás: menos cuadros para él, todos para la rueda
    for (let k = 0; k < NB; k += 2) { SND.bulb(k / 2); await sleep(14); } root.classList.add('lit');
    raf = requestAnimationFrame(loop);
    for (let round = 0; round < 4; round++) {
      // ---- arranque ----
      root.classList.remove('done', 'tense', 'win', 'jack', 'bad', 'stamped', 'card'); root.querySelectorAll('.ru-seg.win').forEach(s => s.classList.remove('win'));
      if (human) label.textContent = '¡Listos!';
      free = true; root.classList.add('spin'); const t0 = performance.now(); while (true) { const k = Math.min(1, (performance.now() - t0) / 900); w = W0 * (k * k * (3 - 2 * k)) * (1 + .06 * Math.sin(performance.now() / 260)); if (k >= 1) break; await frame(); }
      // ---- esperar «¡ALTO!» ----
      if (!root.isConnected) return null;
      if (human) label.textContent = '¡ALTO!';
      spinning = true; root.classList.add('ask');
      await waitAction(btn, human ? 9000 : 350 + Math.random() * 500);
      if (!root.isConnected) return null;
      if (human) label.textContent = 'Frenando…';
      spinning = false; root.classList.remove('ask'); root.classList.add('braked'); SND.stop(); setTimeout(() => root.classList.remove('braked'), 400);
      // ---- frenado: curva fija (1 − u)^3.6 → quien está atento puede aprender a apuntar, pero el gajo dorado es angosto ----
      const PW = 3.6; let D = (human ? 560 : 330) + (Math.random() * 16 - 8); const fk = ctx.force && ctx.force[round] != null ? SEG.findIndex(q => q.k === ctx.force[round]) : -1; if (fk >= 0) { const tgt = -(SEG[fk].am + (ctx.off || 0)); D = tgt - th; while (D < (human ? 480 : 250)) D += 360; } const T = PW * D / w, a0 = th, tb = performance.now(); let rolled = false, beatAt = 0;
      free = false; last = 0;
      while (true) { if (!root.isConnected) return null; const u = Math.min(1, (performance.now() - tb) / 1000 / T); const e = 1 - Math.pow(1 - u, PW); const thN = a0 + D * e; const dt = Math.min(.05, (performance.now() - (last || performance.now())) / 1000); last = performance.now(); w = (thN - th) / Math.max(dt, 1e-3); th = thN; step(dt || .016);
        const left = D * (1 - e); if (left < 70 && !root.classList.contains('tense')) { root.classList.add('tense'); if (!rolled) { rolled = true; SND.roll(1.4); } }
        if (left < 70 && performance.now() - beatAt > 520) { beatAt = performance.now(); SND.beat(); }
        if (u >= 1) break; await frame(); }
      w = 0;
      // ---- ¡casi! si queda pegada al perno de un gajo especial, tiembla en la orilla y a veces cae ----
      let si = segAt(-th); const phi = ((-th % 360) + 360) % 360, toEdge = phi - SEG[si].a0, nx = (si + SEG.length - 1) % SEG.length;
      if (toEdge < 5.5 && SEG[nx].v >= 2) { root.classList.add('teeter'); SND.almost(); const thA = th; const fall = Math.random() < .3;
        for (let t = 0; t < 1100; t += 16) { th = thA + Math.sin(t / 55) * 1.1 * (1 - t / 1300) + (t / 1100) * toEdge * .7; fa = -18 - Math.sin(t / 40) * 5; draw(); await frame(); }
        if (fall) { const th1 = th, need = toEdge + 3; for (let t = 0; t <= 380; t += 16) { th = th1 + need * Math.pow(t / 380, 2); step(.016); await frame(); } }
        else { const th1 = th; for (let t = 0; t <= 300; t += 16) { th = th1 - 2.4 * Math.sin(t / 300 * Math.PI / 2); draw(); await frame(); } fa = 0; fv = -60; flt(root, '¡Uy, casi!'); }
        root.classList.remove('teeter'); si = segAt(-th); }
      // lengüeta vuelve a su sitio
      for (let t = 0; t < 400; t += 16) { step(.016); await frame(); }
      root.classList.remove('tense', 'spin');
      // ---- resultado ----
      if (!root.isConnected) return null;
      const s = SEG[si]; root.querySelector(`.ru-seg[data-k="${si}"]`).classList.add('win'); root.classList.add('done', s.v === 2 ? 'jack' : s.v < 0 ? 'bad' : 'win');
      const [kan, sc] = STAMP[s.v] || STAMP[1]; const st = $('.ru-stamp'); st.className = 'ru-stamp ' + sc; st.innerHTML = `<b>${kan}</b>`;
      await sleep(320); root.classList.add('stamped'); SND.slam();
      if (s.v === 3) SND.again();
      else if (s.v >= 2) { SND.great(); coinRain(root, 46); root.classList.add('flashj'); setTimeout(() => root.classList.remove('flashj'), 900); if (S.st && S.st.confetti && p.obj) S.st.confetti(p.obj.position.clone().setY(3), 70); }
      else if (s.v < 0) SND.bad(); else SND.good();
      await sleep(s.v === 2 ? 1300 : 900);
      if (s.k === 'doble' && round < 3) { x = Math.min(8, x * 2); const m = $('.ru-mult'); m.textContent = '×' + x; root.classList.add('mx'); await sleep(700); root.classList.remove('stamped'); continue; }
      // ---- tarjeta del premio ----
      // En el cuarto ×2 el tablero concede una lluvia sencilla. La tarjeta
      // debe mostrar ese premio en vez de prometer otro giro.
      const reward = s.k === 'doble' ? SEG.find(seg => seg.k === 'lluvia') : s;
      res = { k: reward.k, x: s.k === 'doble' ? 1 : x };
      const card = $('.ru-card'), gl = G.FZ_GLYPH ? G.FZ_GLYPH(reward.g) : '';
      card.className = 'ru-card ' + (s.v === 2 ? 'gold' : s.v < 0 ? 'bad' : '');
      const next = human ? '<button class="ru-go" type="button" disabled><i class="ru-input" hidden aria-hidden="true"></i>Seguir</button><small class="ru-auto">Seguimos en <b>3</b> s</small>' : '';
      card.innerHTML = `<div class="ru-emb">${gl ? `<img src="${gl}" alt="">` : ''}</div>${res.x > 1 ? `<div class="ru-xb">×${res.x}</div>` : ''}<h3>${esc(reward.n)}</h3><p>${reward.d(res.x)}</p>${next}`;
      showPad();
      root.classList.add('card'); await sleep(350);
      if (human) {
        const left = $('.ru-auto b');
        const two = setTimeout(() => left.textContent = '2', 1000);
        const one = setTimeout(() => left.textContent = '1', 2000);
        await waitAction($('.ru-go'), 3000);
        clearTimeout(two); clearTimeout(one);
      } else await sleep(1700);
      break;
    }
  } finally {
    if (S.st?.tapado === root) S.st.tapado = null;
    alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('kotodama-pad', showPad);
    if (root.isConnected) { root.classList.add('out'); await sleep(400); root.remove(); }
    if (current?.root === root) current = null;
  }
  return res;
};
const flt = (root, t) => { const d = document.createElement('div'); d.className = 'ru-flt'; d.textContent = t; root.appendChild(d); setTimeout(() => d.remove(), 1600); };

G.FZ_RULETA = { spin, get control() { return current?.root.isConnected ? current.accept : null; }, on: () => { try { return localStorage.kFzRuleta !== '0'; } catch (e) { return true; } }, SEG };
// prueba: G._fzRuleta(i) con el tablero abierto
G._fzRuleta = (i = 0) => spin(i);
})();
