// Kotodama RPG: encargos, mazmorras opcionales, equipo, herrería y forja (todo en pixel art).
// Datos en rpg-misiones-datos.js (window.KRPGM). Pinta con el pintor de pixeles de rpg-pixel.js (K.rpgPx).
// API para el resto del RPG (todo opcional):
//   K.rpgM.npcs(lugar) → [{id,n,x,y,fx,fy,mark}]   gente de la ciudad con su marca ! (encargo nuevo) o ? (entregar)
//   K.rpgM.talk(id) → promesa                       diálogo con esa persona (aceptar, entregar, tienda, forja)
//   K.rpgM.dungeons() → [{id,n,place,x,y,open,done,lv,recommended}] entradas de mazmorra en el mapa del mundo (px de 1920×1440)
//   K.rpgM.enter(id) → promesa                      recorrer la mazmorra
//   K.rpgM.puntoGuardado() → {id,i,pelea} | null   guardar junto al perfil y al turno de batalla
//   K.rpgM.reanudar(punto) → promesa                con el perfil restaurado, hasta salir al mapa
//   K.rpgM.track() → {name,place,x,y} | null        destino del encargo seguido, para la brújula
//   K.rpgM.pickups(lugar) / K.rpgM.pick(lugar, i)   cosas que brillan en el suelo y recogerlas
//   K.rpgM.bonus(h) → {atk,def,mag,spd,hp,fx:[…]}   lo que suma el equipo del héroe
//   K.rpgM.onWin(foes, lugar)                       avisar una victoria (encargos de vencer y botín)
//   K.rpgM.visit(lugar), K.rpgM.hasDef(h, poder), K.rpgM.journal(), K.rpgM.gear(h), K.rpgM.shop(lugar), K.rpgM.forge()
(function () {
  const K = window.K || (window.K = {});
  const { requestAnimationFrame, performance, setTimeout } = K.rpgPausa || window;
  const pausada = () => K.rpgPausa?.pausada;
  const D = () => window.KRPGM, H = () => (window.KRPG && window.KRPG.HEROES) || {}, X = () => window.KRPGX || null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const HX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // ------------------------------------------------------------------ estado (P.rpg del perfil, o localStorage en la prueba)
  let LOCAL = null;
  const prof = () => (K.cur && K.cur()) || (LOCAL || (LOCAL = (() => { try { return JSON.parse(localStorage.kRpgM || 'null'); } catch (e) { return null; } })() || { rpg: {} }));
  const S = () => { const P = prof(); const s = P.rpg = P.rpg || {}; s.ch = s.ch || 0; s.ryo = s.ryo || 0; s.xp = s.xp || {}; s.inv = s.inv || {}; s.join = s.join && s.join.length ? s.join : ['kaito'];
    s.q = s.q || {}; s.bag = s.bag || {}; s.own = s.own || {}; s.eq = s.eq || {}; s.dg = s.dg || {}; s.pwDef = s.pwDef || {}; s.pick = s.pick || {}; s.visto = s.visto || {}; return s; };
  // Una victoria incluye progreso de encargos, botín y sala. Persistir el conjunto una sola vez.
  let pagando = false;
  const save = () => { if (pagando) return; try { if (K.cur && K.cur()) { S().t = Date.now(); K.save && K.save(); } else localStorage.kRpgM = JSON.stringify(prof()); } catch (e) { console.warn('rpgM save', e); } };
  const lvOf = (xp) => { let lv = 1, need = 40; xp = xp || 0; while (xp >= need && lv < 60) { xp -= need; lv++; need = Math.round(40 + lv * lv * 6); } return lv; };
  const heroLv = (h) => lvOf(S().xp[h]);
  const heroN = (h) => (H()[h] && H()[h].n) || h;
  const clase = (h) => { const x = X(); return (x && x.HEROES && x.HEROES[h] && (x.HEROES[h].cl || x.HEROES[h].clase)) || D().CLASE[h]; };
  const claseN = (h) => { const x = X(), c = clase(h); return (x && x.CLASES && x.CLASES[c] && x.CLASES[c].n) || c; };
  const armaDef = (h) => { const x = X(), c = clase(h); return (x && x.ARMA_DEF && x.ARMA_DEF[c]) || D().ARMA_DEF[c]; };
  const powerN = (h, id) => { const x = X(); const p = x && x.HEROES && x.HEROES[h] && x.HEROES[h].pw && x.HEROES[h].pw[id]; return p ? p.n : id; };
  const itemN = (id) => { const e = D().EQUIPO[id]; if (e) return e.t === 4 ? armaDef(e.h) : e.n; const c = D().COSAS[id]; return c ? c.n : id; };

  // ------------------------------------------------------------------ sonido (tonos cortos, sin archivos)
  let AC = null; const ac = () => { try { return AC || (AC = (K.ac && K.ac()) || new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { return null; } };
  const tone = (f, d = .08, type = 'square', v = .04, f2) => { const a = ac(); if (!a) return; if (a.state === 'suspended') a.resume(); const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
  const noise = (d = .1, v = .05, hp = 800) => { const a = ac(); if (!a) return; const n = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate), c = n.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = n; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v; s.connect(f).connect(g).connect(a.destination); s.start(); };
  const SX = { sel: () => { tone(660, .05, 'square', .03); setTimeout(() => tone(990, .06, 'square', .03), 45); }, back: () => tone(440, .07, 'square', .03, 300), step: () => noise(.03, .02, 1800),
    coin: () => { tone(1320, .06, 'square', .03); setTimeout(() => tone(1760, .12, 'square', .03), 60); }, open: () => { noise(.18, .05, 600); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .14, 'triangle', .05), 120 + i * 80)); },
    talk: () => tone(520 + Math.random() * 120, .03, 'square', .015), clang: () => { noise(.12, .08, 2500); tone(1800, .25, 'triangle', .04, 1200); }, boss: () => { tone(110, .6, 'sawtooth', .06, 55); noise(.5, .05, 200); },
    fan: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, .22, 'triangle', .05), i * 90)), no: () => tone(200, .15, 'square', .04, 140) };

  // ------------------------------------------------------------------ iconos en pixel art (24×24, se ven ×3)
  const TIER = { 1: ['#b8bfca', '#8a5a32'], 2: ['#9ad0f4', '#3a5aa8'], 3: ['#f2c444', '#c8303c'], 4: ['#fff2b0', '#e8484a'] };
  const ICO = {};
  const P = (w = 24, h = 24) => new K.rpgPx.Px(w, h), R = (c, k) => K.rpgPx.ramp(c, k);
  const DRAW = {
    katana: (p, M, T, A) => { p.cap(8, 16, 21, 3, 1.4, M, { r1: .7 }); p.line(9, 15, 20, 4, M[4]); p.ell(7.5, 16.5, 2.6, 2.6, T); p.cap(3, 21, 6.5, 17.5, 1.6, A); p.set(4, 20, A[4]); },
    kunai: (p, M, T, A) => { p.poly([[11, 13], [19, 3], [21, 5], [13, 15]], M); p.line(13, 12, 19, 5, M[4]); p.cap(6, 18, 11, 14, 1.3, A); p.ell(4.5, 19.5, 2.4, 2.4, T); p.ell(4.5, 19.5, 1, 1, [0, 0, 0], { flat: 1 }); p.poly([[14, 17], [20, 11], [21, 13], [15, 18]], M); },
    yari: (p, M, T, A) => { p.cap(3, 22, 17, 8, 1.1, R('#8a5a32')); p.poly([[16, 9], [20, 2], [22, 4], [17, 10]], M); p.line(17, 8, 21, 3, M[4]); p.cap(14, 11, 17, 8, 1.6, A); },
    shakujo: (p, M, T, A) => { p.cap(5, 22, 15, 9, 1.1, R('#6a4a2a')); p.ell(17, 6, 5, 5, M); p.ell(17, 6, 3, 3, [0, 0, 0], { flat: 1 }); for (let i = 0; i < 4; i++) p.ell(17 + Math.cos(i * 1.6) * 5, 6 + Math.sin(i * 1.6) * 5, 1.4, 1.4, T); p.d.fill(0, 0, 0); const q = p; for (let y = 4; y < 9; y++) for (let x = 15; x < 20; x++) { const dx = x + .5 - 17, dy = y + .5 - 6; if (dx * dx + dy * dy < 7) { const i = (y * 24 + x) * 4; q.d[i + 3] = 0; } } },
    cuenco: (p, M, T, A) => { p.ell(12, 13, 9, 7, M, { clip: (x, y) => y >= 13 }); p.ell(12, 13, 9, 2.4, R('#3aa8e0')); p.ell(10, 12.5, 3, 1, R('#bff0ff'), { flat: 0 }); p.rr(9, 19, 6, 2, 1, T); },
    rama: (p, M, T, A) => { p.cap(4, 21, 18, 6, 1.2, R('#7a5232')); p.cap(12, 13, 19, 12, .8, R('#7a5232')); [[18, 5], [20, 11], [14, 9], [9, 14]].forEach(([x, y], i) => p.ell(x, y, 2.6, 2, i % 2 ? R('#ffb0d0') : R('#7ac860'))); p.ell(18, 5, 1, 1, T); },
    varita: (p, M, T, A) => { p.cap(4, 21, 14, 10, 1.1, R('#c8a070')); p.ell(15, 9, 2.2, 2.2, T); p.ell(18, 6, 4, 4.5, R('#8ad0ff')); p.ell(18.5, 5, 2, 2.6, R('#ffffff')); p.poly([[16, 3], [19, -1], [21, 4]], R('#8ad0ff')); },
    abanico: (p, M, T, A) => { p.poly([[12, 20], [2, 9], [5, 5], [10, 3], [14, 3], [19, 5], [22, 9]], A); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14); p.line(12, 20, 12 + Math.cos(a) * 11, 20 + Math.sin(a) * 15, A[1]); } p.ell(9, 9, 2.4, 2.4, R('#ffffff')); p.ell(15, 8, 2, 2, R('#ffffff')); p.ell(12, 20, 1.6, 1.6, M); p.poly([[2, 9], [5, 5], [10, 3], [14, 3], [19, 5], [22, 9], [21, 10], [3, 10]], M, { clip: (x, y) => y < 6 }); },
    taiko: (p, M, T, A) => { p.rr(4, 8, 16, 12, 5, A); p.ell(12, 9, 8, 3, R('#f4e8d0')); p.ell(12, 9, 3, 1.4, T); for (let i = 0; i < 5; i++) p.ell(5.5 + i * 3.2, 15, .9, .9, M); p.cap(17, 4, 22, 1, 1, M); p.ell(22, 1.5, 1.6, 1.6, T); p.cap(2, 5, 7, 2, 1, M); p.ell(2, 5, 1.6, 1.6, T); },
    perla: (p, M, T, A) => { p.poly([[3, 21], [6, 16], [9, 18], [12, 15], [15, 18], [18, 16], [21, 21]], R('#2a7ac8')); p.ell(12, 10, 6.5, 6.5, M); p.ell(10, 8, 2, 1.6, R('#ffffff')); p.ell(12, 10, 7.5, 7.5, T, { clip: (x, y) => { const dx = x + .5 - 12, dy = y + .5 - 10; return dx * dx + dy * dy > 42; } }); },
    zarpa: (p, M, T, A) => { p.ell(9, 15, 6, 5, A); [[13, 7, 19, 3], [15, 11, 22, 9], [15, 15, 22, 16]].forEach(([a, b, c, d]) => p.cap(a, b, c, d, 1.4, M, { r1: .5 })); p.rr(4, 18, 8, 3, 1, T); },
    escudo: (p, M, T, A) => { p.poly([[4, 4], [20, 4], [20, 12], [12, 21], [4, 12]], M); p.poly([[6, 6], [18, 6], [18, 12], [12, 18], [6, 12]], A); p.ell(12, 11, 3, 3, T); p.line(12, 6, 12, 17, T[1]); },
    pluma: (p, M, T, A) => { p.cap(4, 21, 18, 4, .7, R('#f4e8d0')); for (let i = 0; i < 9; i++) { const t = i / 9, x = 6 + t * 11, y = 19 - t * 14; p.cap(x, y, x - 4 + t, y - 2, 1.4, i % 3 ? A : T, { r1: .6 }); p.cap(x, y, x + 3, y + 1.5, 1.2, A, { r1: .5 }); } p.ell(17, 5, 1.6, 1.6, M); },
    puno: (p, M, T, A) => { p.rr(5, 6, 14, 13, 5, R('#f3c49c')); for (let i = 0; i < 4; i++) p.line(6, 8 + i * 3, 17, 7 + i * 3, A[3]); p.rr(5, 17, 14, 4, 1, M); p.line(19, 9, 21, 7, T[3], 2); },
    // armaduras
    do: (p, M, T, A) => { p.rr(6, 5, 12, 15, 3, A); for (let j = 0; j < 4; j++) p.line(7, 9 + j * 3, 16, 9 + j * 3, A[1]); p.rr(2, 5, 6, 8, 2, A); p.rr(16, 5, 6, 8, 2, A); p.line(7, 18, 16, 18, M[3]); p.ell(12, 7, 2, 1.5, T); },
    mawashi: (p, M, T, A) => { p.rr(3, 7, 18, 7, 3, A); p.rr(9, 6, 6, 9, 2, A, { b: .1 }); for (let i = 0; i < 6; i++) p.cap(5 + i * 2.8, 14, 5 + i * 2.8, 21, .9, M); p.ell(12, 10, 2, 2, T); },
    peto: (p, M, T, A) => { p.rr(5, 4, 14, 16, 4, R('#a0703a')); p.line(6, 6, 17, 17, T[3], 2); p.line(17, 6, 6, 17, T[3], 2); p.ell(12, 11, 3, 3, M); },
    tunica: (p, M, T, A) => { p.poly([[8, 3], [16, 3], [21, 21], [3, 21]], A); p.poly([[10, 3], [14, 3], [12, 9]], R('#f4e8d0')); p.rr(5, 11, 14, 3, 1, T); for (let i = 0; i < 3; i++) p.ell(9 + i * 3, 6 + i * 1.5, .9, .9, M); },
    caparazon: (p, M, T, A) => { p.ell(12, 12, 9, 8, A); for (const [x, y] of [[12, 12], [7, 10], [17, 10], [9, 16], [15, 16], [12, 6]]) p.ell(x, y, 2.4, 2, A, { b: .25 }); p.ell(12, 12, 10, 9, M, { clip: (x, y) => { const dx = (x + .5 - 12) / 9, dy = (y + .5 - 12) / 8; return dx * dx + dy * dy > 1; } }); },
    hojas: (p, M, T, A) => { for (let i = 0; i < 12; i++) { const a = i * .9, r = 3 + (i % 4) * 2; p.ell(12 + Math.cos(a) * r, 12 + Math.sin(a) * r, 3, 2, i % 3 ? R('#6ab850') : R('#9ad870')); } p.ell(12, 6, 2, 1.6, R('#ffb0d0')); },
    kimono: (p, M, T, A) => { p.poly([[7, 3], [17, 3], [23, 10], [19, 12], [18, 21], [6, 21], [5, 12], [1, 10]], A); p.poly([[10, 3], [14, 3], [12, 10]], R('#fff4ee')); p.rr(6, 11, 12, 4, 1, T); p.ell(9, 17, 1.6, 1.6, R('#ffffff')); p.ell(15, 18, 1.2, 1.2, R('#ffffff')); p.ell(4, 9, 1.2, 1.2, M); },
    sombra: (p, M, T, A) => { p.poly([[8, 4], [16, 4], [20, 21], [4, 21]], R('#2a2440')); p.ell(12, 6, 5, 4.5, R('#2a2440')); p.rr(8, 5, 8, 2, 1, A); p.rr(5, 12, 14, 2, 1, T); },
    escamas: (p, M, T, A) => { p.rr(4, 4, 16, 16, 4, A); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) p.ell(6 + i * 4 + (j % 2) * 2, 6 + j * 4, 2, 1.6, A, { b: .3 }); p.rr(4, 4, 16, 2, 1, M); },
    melena: (p, M, T, A) => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; p.ell(12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, 3.2, 3.2, A); } p.ell(12, 12, 4, 4, M); p.ell(12, 12, 1.6, 1.6, T); },
    plumaje: (p, M, T, A) => { for (let i = 0; i < 7; i++) p.cap(12, 6, 3 + i * 3, 21, 2.2, i % 2 ? A : T, { r1: 1.2 }); p.ell(12, 6, 3, 2.4, M); },
    // cosas de encargo
    farol: (p) => { p.rr(6, 5, 12, 15, 5, R('#e0302a')); for (let j = 0; j < 4; j++) p.line(7, 8 + j * 3, 16, 8 + j * 3, HX('#8a1a1a')); p.rr(9, 3, 6, 2, 1, R('#2a2a2a')); p.rr(9, 20, 6, 2, 1, R('#2a2a2a')); p.ell(12, 12, 2, 3, R('#ffe08a')); },
    dango: (p) => { p.line(4, 21, 20, 3, HX('#c8a070'), 2); p.ell(15, 8, 3.4, 3.4, R('#ff9ab8')); p.ell(11.5, 12, 3.4, 3.4, R('#fff4e8')); p.ell(8, 16, 3.4, 3.4, R('#8ac860')); },
    lena: (p) => { [[4, 16], [9, 18], [7, 12]].forEach(([x, y]) => { p.cap(x, y, x + 11, y - 4, 2.6, R('#8a5a32')); p.ell(x + 11, y - 4, 2.4, 2.4, R('#e8c898')); }); },
    plumanegra: (p) => DRAW.pluma(p, R('#3a3a4a'), R('#2a2a38'), R('#2a2a3a')),
    pepino: (p) => { p.cap(4, 18, 19, 6, 3.2, R('#3a8a3a')); for (let i = 0; i < 5; i++) p.set(7 + i * 3, 15 - i * 2.4, [180, 230, 150]); p.ell(19.5, 5.5, 1.6, 1.6, R('#f2d040')); },
    inarizushi: (p) => { p.rr(4, 8, 16, 11, 5, R('#c88a3a')); p.ell(12, 9, 6, 2, R('#fff8ee')); p.set(10, 8, [255, 255, 255]); },
    te: (p) => { for (let i = 0; i < 3; i++) p.ell(8 + i * 4, 10 + (i % 2) * 4, 3.4, 6, R('#4a9a3a')); p.line(12, 20, 12, 7, HX('#2a6a2a')); },
    kanzashi: (p) => { p.line(4, 21, 17, 6, HX('#d8dce8'), 1); p.ell(17, 6, 3, 3, R('#ff8ab0')); p.ell(17, 6, 1, 1, R('#ffe08a')); p.cap(17, 9, 19, 15, .7, R('#d8dce8')); p.ell(19, 16, 1.4, 1.4, R('#ff8ab0')); },
    cuerda: (p) => { for (let i = 0; i < 3; i++) p.ell(12, 12, 8 - i * 2.2, 7 - i * 2, R('#c8a060'), { clip: (x, y) => { const dx = (x + .5 - 12) / (8 - i * 2.2), dy = (y + .5 - 12) / (7 - i * 2); return dx * dx + dy * dy > .55; } }); p.cap(18, 14, 22, 20, 1, R('#c8a060')); },
    caja: (p) => { p.rr(4, 8, 16, 12, 2, R('#2a1a1a')); p.rr(3, 6, 18, 4, 1, R('#3a2222')); p.line(12, 6, 12, 19, HX('#e03040'), 2); p.line(3, 13, 20, 13, HX('#e03040'), 2); p.ell(12, 6, 2.6, 1.6, R('#e03040')); for (let i = 0; i < 3; i++) p.set(6 + i * 5, 16, [230, 190, 90]); },
    lana: (p) => { p.ell(12, 13, 8, 7, R('#e8e0f0')); for (let i = 0; i < 4; i++) p.line(5, 10 + i * 2, 19, 8 + i * 3, HX('#b8a8d0')); p.cap(18, 18, 22, 22, .7, R('#e8e0f0')); },
    placa: (p) => { p.poly([[4, 8], [12, 4], [20, 8], [20, 19], [4, 19]], R('#d8a868')); p.line(12, 2, 12, 5, HX('#e03040')); p.line(8, 11, 16, 11, HX('#5a3a2a')); p.line(8, 14, 14, 14, HX('#5a3a2a')); },
    sellito: (p) => { p.rr(4, 4, 16, 16, 2, R('#fff8ee')); p.ell(12, 12, 5.5, 5.5, R('#e03040')); p.ell(12, 12, 3.5, 3.5, R('#fff8ee')); p.line(12, 9, 12, 15, HX('#e03040')); p.line(9, 12, 15, 12, HX('#e03040')); },
    tamahagane: (p) => { p.poly([[3, 15], [8, 7], [17, 6], [21, 12], [17, 19], [7, 19]], R('#8a94a8')); p.poly([[8, 9], [15, 8], [11, 13]], R('#e8f0ff')); p.ell(15, 14, 2, 1.6, R('#ffb04a')); p.set(6, 13, [255, 240, 200]); p.set(18, 10, [255, 240, 200]); },
    llave: (p) => { p.ell(7, 8, 4.5, 4.5, R('#d8a040')); p.ell(7, 8, 2, 2, [0, 0, 0], { flat: 1 }); p.cap(10, 11, 20, 20, 1.3, R('#d8a040')); p.rr(16, 18, 3, 3, 0, R('#d8a040')); p.rr(13, 15, 3, 3, 0, R('#d8a040')); },
    ryo: (p) => { p.ell(12, 12, 6.5, 9, R('#f2c444')); p.ell(12, 12, 5, 7.5, R('#e8a82a'), { b: -.2 }); p.rr(10, 8, 4, 8, 1, R('#fff0a8')); },
    om: (p) => { p.rr(6, 6, 12, 15, 3, R('#e03040')); p.poly([[6, 8], [12, 3], [18, 8]], R('#e03040')); p.rr(8, 10, 8, 7, 1, R('#ffe08a')); p.line(12, 1, 12, 4, HX('#fff')); },
    xp: (p) => { p.poly([[12, 2], [15, 9], [22, 10], [17, 15], [18, 22], [12, 18], [6, 22], [7, 15], [2, 10], [9, 9]], R('#8ae0ff')); }
  };
  // DRAW.shakujo deja un hueco en el aro: se dibuja aparte sin trucos
  DRAW.shakujo = (p, M, T, A) => { p.cap(5, 22, 15, 10, 1.1, R('#6a4a2a')); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; p.ell(17 + Math.cos(a) * 5, 6 + Math.sin(a) * 5, 1, 1, M); } [[12, 6], [22, 6], [17, 11]].forEach(([x, y]) => p.ell(x, y, 1.6, 1.6, T)); p.ell(17, 6, 1.4, 1.4, A); };
  const icon = (kind, tier = 1, acc = '#c8303c') => { const key = kind + tier + acc; if (ICO[key]) return ICO[key]; if (!K.rpgPx) return null; const p = P(); const [m, t] = TIER[tier] || TIER[1]; const fn = DRAW[kind] || DRAW.xp;
    fn(p, R(m), R(t), R(tier === 4 ? '#ffd25a' : acc)); p.outline([22, 12, 34], .72, tier >= 3 ? (tier === 4 ? [255, 240, 150] : [255, 210, 120]) : null); return (ICO[key] = p.canvas()); };
  const iconOf = (id) => { const e = D().EQUIPO[id]; if (e) return icon(e.k, e.t, (H()[e.h] && H()[e.h].c) || '#c8303c'); const c = D().COSAS[id]; return icon(c ? c.k : id, c && c.mat ? 3 : 1); };
  const cvTag = (cv, cls = '') => { if (!cv) return `<i class="pm-ic ${cls}"></i>`; return `<img class="pm-ic ${cls}" src="${cv.toDataURL()}" alt="">`; };
  const icoTag = (id, cls) => { const e = D().EQUIPO[id]; return cvTag(iconOf(id), (cls || '') + (e ? ' t' + e.t : '')); };

  // ------------------------------------------------------------------ retratos: gente del pueblo y héroes
  const POR = {};
  // El diario usa la misma persona que el mapa. La página aislada de
  // misiones mantiene su propio pintor cuando no se carga la ciudad.
  const npcFace = (id) => {
    const retrato = K.rpgMapa?.retratoNpc?.(id);
    if (retrato) return retrato;
    if (POR[id]) return POR[id]; const g = D().GENTE[id]; if (!g || !K.rpgPx) return null; const L = g.look, p = P(32, 32); const skin = R(L.piel), hair = L.pelo ? R(L.pelo) : null, ropa = R(L.ropa), cx = 16, cy = 15;
    p.poly([[4, 32], [8, 24], [24, 24], [28, 32]], ropa); p.poly([[12, 24], [20, 24], [16, 31]], R('#f4ecdc'));
    if (L.gorro === 'maiko' || L.gorro === 'miko' || L.gorro === 'mono' || L.gorro === 'corona') hair && p.ell(cx, cy - 6, 10, 7, hair);
    if (L.gorro === 'miko') hair && p.rr(6, 10, 4, 16, 2, hair);
    p.ell(cx, cy, L.nino ? 8 : 8.5, L.nino ? 8 : 9, L.gorro === 'maiko' ? R('#fffaf6') : skin);
    if (hair && L.gorro !== 'calvo' && L.gorro !== 'tokin') p.poly([[cx - 9, cy - 3], [cx - 7, cy - 9], [cx + 1, cy - 10], [cx + 8, cy - 7], [cx + 9, cy - 2], [cx + 4, cy - 5], [cx - 2, cy - 4]], hair);
    if (L.gorro === 'mono' || L.gorro === 'maiko') hair && p.ell(cx + 1, cy - 12, 5, 4, hair);
    if (L.gorro === 'maiko') { p.ell(cx + 7, cy - 12, 2, 2, R('#ff8ab0')); p.ell(cx - 6, cy - 11, 1.6, 1.6, R('#ffe08a')); p.line(cx + 8, cy - 10, cx + 11, cy - 4, HX('#ff8ab0')); }
    if (L.gorro === 'miko') p.rr(cx - 3, cy - 10, 6, 2, 1, R('#ffffff'));
    if (L.gorro === 'hachimaki') { p.rr(cx - 9, cy - 6, 18, 3, 1, R('#f4f0e8')); p.ell(cx, cy - 5, 1.2, 1.2, R('#e03040')); p.cap(cx + 9, cy - 5, cx + 13, cy - 2, .8, R('#f4f0e8')); }
    if (L.gorro === 'kasa') p.poly([[cx - 14, cy - 3], [cx, cy - 14], [cx + 14, cy - 3]], R('#d8b868'));
    if (L.gorro === 'tokin') p.rr(cx - 3, cy - 12, 6, 4, 1, R('#2a2a2a'));
    if (L.gorro === 'tortuga') { p.ell(cx, cy - 6, 9, 5, R('#6a5a3a'), { clip: (x, y) => y < cy - 4 }); }
    if (L.gorro === 'corona') { p.poly([[cx - 6, cy - 12], [cx - 4, cy - 17], [cx - 1, cy - 13], [cx + 2, cy - 18], [cx + 4, cy - 13], [cx + 7, cy - 16], [cx + 7, cy - 11]], R('#f2c444')); p.ell(cx + 1, cy - 14, 1, 1, R('#4ad0ff')); }
    if (L.barba) p.ell(cx, cy + 7, 5, 3, hair || R('#3a3036'), { clip: (x, y) => y > cy + 5 });
    const ey = cy + 1; p.rr(cx - 5, ey - 1, 2, 3, 0, R('#22182a'), { flat: 1 }); p.rr(cx + 3, ey - 1, 2, 3, 0, R('#22182a'), { flat: 1 }); p.set(cx - 5, ey - 1, [255, 255, 255]); p.set(cx + 3, ey - 1, [255, 255, 255]);
    p.line(cx - 1, cy + 5, cx + 1, cy + 5, HX(L.gorro === 'maiko' ? '#e03040' : '#8a4a3a')); p.set(cx - 6, cy + 4, [255, 170, 170]); p.set(cx + 5, cy + 4, [255, 170, 170]);
    p.outline([22, 12, 34], .7); return (POR[id] = p.canvas()); };
  const heroFace = (h) => { if (POR['h_' + h]) return POR['h_' + h]; if (!K.rpgPx || !K.rpgPx._C || !K.rpgPx._C[h]) return null; try { const s = K.rpgPx.sprite(h).idle[0].cv, c = document.createElement('canvas'); c.width = 28; c.height = 26; const off = { kaito: [22, 13], zumian: [24, 15], ino: [24, 13] }[h] || [21, 26]; c.getContext('2d').drawImage(s, off[0], off[1], 28, 26, 0, 0, 28, 26); return (POR['h_' + h] = c); } catch (e) { return null; } };
  const heroMed = (h, cls = '') => { const hh = H()[h] || {}, f = heroFace(h); return `<span class="pm-med ${cls}" style="--c:${hh.c || '#888'}">${f ? `<img src="${f.toDataURL()}" alt="">` : `<b>${esc(hh.kan || '?')}</b>`}</span>`; };

  // ------------------------------------------------------------------ capa de pantalla
  let ROOT = null;
  const root = () => { if (ROOT && ROOT.isConnected) return ROOT; ROOT = document.createElement('div'); ROOT.className = 'pm-root';
    ROOT.addEventListener('click', ev => { if (pausada()) { ev.preventDefault(); ev.stopPropagation(); } }, true);
    document.body.appendChild(ROOT); return ROOT; };
  const close = () => { if (ROOT) ROOT.remove(); ROOT = null; };
  const screen = (cls, html) => { const r = root(); r.innerHTML = `<div class="pm-scr ${cls}"><div class="pm-bgfx"></div>${html}</div>`; stars(r.querySelector('.pm-bgfx')); return r.firstChild; };
  // fondo: noche con estrellas de pixel y faroles lejanos
  const stars = (el) => { if (!el) return; const c = document.createElement('canvas'), w = 160, h = 100; c.width = w; c.height = h; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a1c'); gr.addColorStop(1, '#2a1640'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,240,210,${.25 + Math.random() * .6})`; g.fillRect(Math.random() * w | 0, Math.random() * h * .7 | 0, 1, 1); }
    g.fillStyle = '#0c0614'; for (let x = 0; x < w; x++) { const y = h - 18 - Math.round(Math.sin(x * .07) * 5 + Math.sin(x * .19) * 3); g.fillRect(x, y, 1, h - y); }
    for (let i = 0; i < 6; i++) { const x = 10 + i * 27, y = h - 12 - (i % 2) * 3; g.fillStyle = '#ff9a3a'; g.fillRect(x, y, 2, 3); g.fillStyle = 'rgba(255,154,58,.25)'; g.fillRect(x - 2, y - 2, 6, 7); }
    el.style.backgroundImage = `url(${c.toDataURL()})`; };
  const top = (t, sub) => `<div class="pm-top"><button class="pm-x" data-x>Volver</button><div class="pm-tt"><small>${esc(sub || '')}</small><b>${esc(t)}</b></div><span class="pm-ryo">${cvTag(icon('ryo', 3), 'sm')}<b>${S().ryo}</b></span></div>`;
  const onX = (el, fn) => el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { SX.back(); fn(); });

  // aviso corto
  // Un aviso suelto (p. ej. al reanudar tras abrir un cofre) no debe crear
  // una capa de menú que capture los toques y el mando después de desaparecer.
  const toast = (t) => {
    const e = document.createElement('div');
    e.className = 'pm-toast'; e.textContent = t;
    (ROOT?.isConnected ? ROOT : document.body).appendChild(e);
    setTimeout(() => e.remove(), 2200);
  };

  // ------------------------------------------------------------------ recompensas
  const give = (rew, why) => { const s = S(); const out = []; if (!rew) return out;
    if (rew.ryo) { s.ryo += rew.ryo; out.push({ ic: icon('ryo', 3), n: `${rew.ryo} ryō` }); }
    if (rew.xp) {
      // Los encargos dan experiencia para las técnicas del RPG pixel. La
      // forja conserva su progreso anterior. No se suman historiales ni se
      // vuelve a acreditar la experiencia de las batallas de fight().
      const px = s.px && (s.px.xp = s.px.xp || {});
      for (const h of new Set(s.join)) {
        s.xp[h] = (s.xp[h] || 0) + rew.xp;
        if (px && px !== s.xp) px[h] = (px[h] || 0) + rew.xp;
      }
      out.push({ ic: icon('xp', 2), n: `${rew.xp} de experiencia para cada uno` });
    }
    if (rew.om) { s.inv[rew.om] = (s.inv[rew.om] || 0) + 1; const O = window.KRPG && window.KRPG.OMAMORI && window.KRPG.OMAMORI[rew.om]; out.push({ ic: icon('om', 1), n: O ? O.n : 'Omamori' }); }
    (rew.it || []).forEach(id => { if (D().EQUIPO[id]) { if (!s.own[id]) { s.own[id] = 1; autoEquip(id); } out.push({ id, ic: iconOf(id), n: itemN(id), gear: 1 }); } else { s.bag[id] = (s.bag[id] || 0) + 1; out.push({ id, ic: iconOf(id), n: itemN(id) }); } });
    save(); return out; };
  // equipa solo si el héroe no tiene nada en ese lugar o la pieza nueva es mejor
  const power = (id) => { const e = D().EQUIPO[id]; if (!e) return 0; const b = e.b; return (b.atk || 0) + (b.mag || 0) + (b.def || 0) * 1.2 + (b.hp || 0) / 4 + (b.spd || 0) + (e.fx ? 4 : 0); };
  const autoEquip = (id) => { const e = D().EQUIPO[id], s = S(); const cur = (s.eq[e.h] || {})[e.slot]; if (!cur || power(id) > power(cur)) { s.eq[e.h] = s.eq[e.h] || {}; s.eq[e.h][e.slot] = id; return true; } return false; };
  // Un solo consumidor para la elección y la recompensa. El lector del RPG
  // ya detecta flancos, de modo que mantener A al entrar nunca elige por error.
  const leerCuadro = (box, elegir, volver, mover) => {
    const V = K.games?.FZ_GPSVG;
    let familia;
    const pistas = () => {
      const fam = V?.actFam();
      if (familia === fam) return;
      familia = fam;
      box.classList.toggle('pm-con-mando', !!fam);
      if (fam) [0, 1].forEach(j => box.style.setProperty('--boton-' + j,
        'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(V.one(j, fam)) + '")'));
    };
    const mando = bits => {
      pistas();
      if (!box.isConnected || pausada()) return;
      if (bits & 2) volver();
      else if (bits & 1) elegir();
      else if (bits & (1 << 12 | 1 << 14)) mover?.(-1);
      else if (bits & (1 << 13 | 1 << 15)) mover?.(1);
    };
    const tecla = ev => {
      if (pausada()) return;
      const bit = { enter: 0, ' ': 0, a: 0, z: 0, b: 1, backspace: 1, arrowup: 12, arrowdown: 13, arrowleft: 14, arrowright: 15 }[ev.key.toLowerCase()];
      if (bit == null || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (!ev.repeat) mando(1 << bit);
    };
    pistas();
    addEventListener('gamepadconnected', pistas);
    addEventListener('gamepaddisconnected', pistas);
    K.rpgM.mandoDialogo = mando;
    addEventListener('keydown', tecla, true);
    return () => {
      removeEventListener('keydown', tecla, true);
      removeEventListener('gamepadconnected', pistas);
      removeEventListener('gamepaddisconnected', pistas);
      if (K.rpgM.mandoDialogo === mando) delete K.rpgM.mandoDialogo;
    };
  };

  // tarjeta grande con cofre o regalo
  const rewardCard = (title, items, sub) => new Promise(res => { if (!items.length) return res(); const r = root(), e = document.createElement('div'); e.className = 'pm-rew'; SX.open();
    e.innerHTML = `<div class="pm-rays"></div><div class="pm-panel pm-rewb"><small>${esc(sub || '¡Recompensa!')}</small><b>${esc(title)}</b><ul>${items.map((it, i) => `<li style="--d:${.25 + i * .18}s" class="${it.gear ? 'gear' : ''}">${cvTag(it.ic, 'lg')}<span>${esc(it.n)}${it.gear ? `<small>${esc(gearLine(it.id))}</small>` : ''}</span></li>`).join('')}</ul><button class="pm-a pm-opt a" data-ok><i>A</i><span>Seguir</span></button></div>`;
    r.appendChild(e);
    const done = () => { if (!e.isConnected) return; quitar(); e.remove(); res(); SX.sel(); };
    const quitar = leerCuadro(e, done, done);
    e.querySelector('[data-ok]').onclick = done;
  });
  const statTxt = (b) => Object.entries(b).filter(([, v]) => v).map(([k, v]) => `+${v} ${({ atk: 'ataque', mag: 'magia', def: 'defensa', hp: 'vida', spd: 'rapidez' })[k]}`).join(' · ');
  const gearLine = (id) => { const e = D().EQUIPO[id]; if (!e) return ''; return `${heroN(e.h)} · ${statTxt(e.b)}${e.fx ? ' · ' + D().FX[e.fx].n : ''}`; };

  // ------------------------------------------------------------------ encargos: estado y avance
  const QS = () => D().ENCARGOS;
  // Recomendaciones informativas. El acceso sigue dependiendo de la historia
  // y las habilidades. Un encargo solo requiere la primera victoria, no la revancha.
  const dungeonLv = (m, rematch = false) => Math.max(m.lv, D().MALOS[m.jefe].lv + (rematch ? 6 : 0));
  const questLv = q => {
    if (q.lv > 0) return q.lv;
    const { MAZMORRAS, GENTE, LUGARES } = D(), B = window.KRPGB;
    const zone = p => B?.ZONE_LV?.(p) || B?.FOE_LV?.(LUGARES[p]?.ch ?? q.ch) || 2 + 3 * q.ch;
    // El combate obligatorio prima sobre el lugar donde se recoge la misión.
    const fights = q.pasos.filter(p => p.k === 'mazmorra' || p.k === 'vencer');
    return (fights.length ? fights : q.pasos).reduce((lv, p) => {
      if (p.m && MAZMORRAS[p.m]) return Math.max(lv, dungeonLv(MAZMORRAS[p.m]));
      const place = p.p || GENTE[p.a]?.p;
      return place ? Math.max(lv, zone(place)) : lv;
    }, 0) || zone(GENTE[q.de].p);
  };
  const levelTag = lv => `<span class="pm-rec">Nivel recomendado <strong>${lv}</strong></span>`;
  const qById = (id) => QS().find(q => q.id === id);
  const postOK = () => { const s = S(); return s.ch >= 11 || !!s.fin; };
  const avail = (q) => { const s = S(); return !s.q[q.id] && q.ch <= s.ch && (!q.post || postOK()); };
  // Las cartas reconocen rutas hechas en cualquier orden. Solo se paga al
  // enviar la respuesta desde el diario, nunca al consultar la brújula.
  const resuelto = (s, p) => p.m ? !!s.dg[p.m]?.jefe :
    s.mapa?.secretos?.[p.sec] === 2 || (p.sec.startsWith('pag-') && !!s.cap?.pages?.includes(+p.sec.slice(4)));
  const pendiente = (s, q) => q.pasos.find(p => !resuelto(s, p));
  const cur = (q) => { const r = S().q[q.id]; return r && r.st === 'activo' ? q.pasos[r.paso] : null; };
  const accept = (q) => { const s = S(); s.q[q.id] = { st: 'activo', paso: 0, n: 0 }; (q.dar || []).forEach(it => s.bag[it] = (s.bag[it] || 0) + 1); save(); check(q); };
  // revisa si el paso actual ya se cumple (por ejemplo, si ya traes las cosas)
  const check = (q) => { const s = S(), r = s.q[q.id]; if (!r || r.st !== 'activo') return; const p = q.pasos[r.paso]; if (!p) return finish(q);
    if (p.k === 'buscar' && (s.bag[p.it] || 0) >= p.n) return advance(q);
    if (p.k === 'mazmorra' && s.dg[p.m] && s.dg[p.m].jefe) return advance(q); };
  const advance = (q) => { const r = S().q[q.id]; r.paso++; r.n = 0; save(); if (r.paso >= q.pasos.length) return finish(q); check(q); };
  let PEND = []; // encargos terminados que esperan su tarjeta
  const finish = (q) => { const s = S(), r = s.q[q.id]; r.st = 'hecho'; r.t = Date.now(); if (s.track === q.id) s.track = null; const got = give(q.rew); PEND.push({ q, got }); save(); };
  const flush = async () => { while (PEND.length) { const { q, got } = PEND.shift(); await rewardCard(q.t, got, '¡Encargo cumplido!'); } };
  const stepTxt = (p, q) => { const s = S(), L = D().LUGARES, G = D().GENTE, r = s.q[q.id] || {}; switch (p.k) {
    case 'rastro': return p.texto;
    case 'ir': return `Ve a ${L[p.p].n}`;
    case 'hablar': return `Habla con ${G[p.a].n}`;
    case 'buscar': return `Busca ${itemN(p.it).toLowerCase()} en ${L[p.p].n} (${Math.min(s.bag[p.it] || 0, p.n)}/${p.n})`;
    case 'llevar': return `Lleva ${p.n > 1 ? p.n + ' × ' : ''}${itemN(p.it).toLowerCase()} a ${G[p.a].n}`;
    case 'vencer': { const m = D().MALOS[p.f]; const fn = m ? m.n : ((window.KRPG && window.KRPG.FOES[p.f] && window.KRPG.FOES[p.f].n) || p.f); return `Vence a ${p.n > 1 ? p.n + ' × ' : ''}${fn} en ${L[p.p].n} (${r.paso === q.pasos.indexOf(p) ? r.n || 0 : 0}/${p.n})`; }
    case 'mazmorra': { const m = D().MAZMORRAS[p.m]; return `Vence al jefe de ${m.n}`; }
    default: return ''; } };
  // a dónde ir para el paso actual
  const stepPlace = (q) => { const p = cur(q); if (!p) return null; if (p.p) return p.p; if (p.a) return D().GENTE[p.a].p; if (p.m) return D().MAZMORRAS[p.m].p; return D().GENTE[q.de].p; };

  // ------------------------------------------------------------------ API para mapa y peleas
  const W_MUNDO = { hoshimura: [640, 905], bosque: [260, 620], kurama: [890, 150], rio: [1000, 830], inari: [1240, 330], gion: [1300, 700], asakusa: [430, 1150], ryugu: [1700, 1300], zojoji: [1440, 150], aokigahara: [1600, 430], fuji: [1650, 230], izumo: [120, 1000] };
  const DG_OFF = { cedro: [-90, -70], cuervos: [70, -30], manantial: [90, 60], lluvia: [70, -60], trueno: [-80, -50], marea: [-110, -40], cerezo: [-90, 50], orochi: [0, 0] };
  const mundo = (p) => { const M = K.rpgMapa && K.rpgMapa.PLACES && K.rpgMapa.PLACES[p]; if (M) return [M.x != null ? M.x : M[0], M.y != null ? M.y : M[1]]; return W_MUNDO[p] || [960, 720]; };
  const npcs = (place) => { const s = S(), G = D().GENTE; return Object.keys(G).filter(id => G[id].p === place).map(id => { const g = G[id]; return { id, n: g.n, fx: g.x, fy: g.y, x: Math.round(g.x * 1280), y: Math.round(g.y * 1024), mark: markOf(id), face: npcFace(id) }; }); };
  const markOf = (id) => { const s = S(); if (QS().some(q => cur(q) && ((cur(q).k === 'llevar' && cur(q).a === id && (s.bag[cur(q).it] || 0) >= (cur(q).n || 1)) || (cur(q).k === 'hablar' && cur(q).a === id)))) return '?'; if (QS().some(q => q.de === id && avail(q))) return '!'; return ''; };
  const dungeons = () => { const s = S(), M = D().MAZMORRAS; return Object.keys(M).map(id => { const m = M[id], [x, y] = mundo(m.p), o = DG_OFF[id] || [0, 0]; return { id, n: m.n, place: m.p, x: x + o[0], y: y + o[1], req: m.req, open: (m.post ? postOK() : s.ch >= m.ch) && can(m.req), done: !!(s.dg[id] && s.dg[id].jefe), lv: m.lv, recommended: dungeonLv(m, s.dg[id]?.jefe) }; }); };
  const pistaRuta = (s, q) => {
    const p = pendiente(s, q);
    if (!p) return null;
    // En el mundo, pasar la escena sin plaza evita que la brújula envíe
    // al jugador a la ciudad cuando el secreto está detrás o dentro.
    const pos = p.m ? dungeons().find(d => d.id === p.m) : K.rpgMapa?.pistaSecreta?.(p.scene, p.sec);
    const [x, y] = mundo(p.p);
    return { id: q.id, name: q.t, step: p.texto, place: pos ? null : p.p, kind: p.k, secret: p.sec, dungeon: p.m,
      scene: pos ? p.scene || 'mundo' : null, x: pos ? pos.x : x, y: pos ? pos.y : y };
  };
  const track = () => { const s = S(); const q = s.track && qById(s.track); if (!q || !cur(q)) return null; if (q.ruta) return pistaRuta(s, q); const p = cur(q), pl = stepPlace(q); let xy = mundo(pl); if (p.k === 'mazmorra') { const d = dungeons().find(d => d.id === p.m); if (d) xy = [d.x, d.y]; } return { id: q.id, name: q.t, step: stepTxt(p, q), place: pl, x: xy[0], y: xy[1], who: p.a || null, kind: p.k, it: p.it, dungeon: p.m, foe: p.f }; };
  // cosas que brillan en el suelo: una por cosa que se busca en ese lugar (más las que faltan)
  const pickups = (place) => { const s = S(), out = []; QS().forEach(q => { const p = cur(q); if (!p || p.k !== 'buscar' || p.p !== place) return; const falta = p.n - (s.bag[p.it] || 0); for (let i = 0; i < falta; i++) { const h = (q.id.length * 31 + i * 97) % 100; out.push({ it: p.it, q: q.id, i, fx: .12 + (h % 10) * .08, fy: .25 + ((h * 7) % 10) * .06, x: 0, y: 0 }); } }); out.forEach(o => { o.x = Math.round(o.fx * 1280); o.y = Math.round(o.fy * 1024); }); return out; };
  const pick = (place, i = 0) => { const pk = pickups(place)[i]; if (!pk) return null; const s = S(); s.bag[pk.it] = (s.bag[pk.it] || 0) + 1; SX.coin(); QS().forEach(check); save(); toast(`Encontraste: ${itemN(pk.it)}`); flush(); return pk.it; };
  const visit = (place) => { const s = S(); s.visto[place] = 1; QS().forEach(q => { const p = cur(q); if (p && p.k === 'ir' && p.p === place) advance(q); }); save(); flush(); };
  // La pelea pixel avisa por onWin antes de devolver el resultado. En las
  // mazmorras lo tramita fight al conceder la experiencia, con el lugar y los rivales reales.
  let enEncargo = false;
  const onWin = (foes, place) => { if (!enEncargo) registrarVictoria(foes, place); };
  const registrarVictoria = (foes, place) => { const s = S(); foes = (foes || []).map(f => typeof f === 'string' ? f : (f && (f.id || f.k))).filter(Boolean);
    QS().forEach(q => { const p = cur(q); if (!p || p.k !== 'vencer') return; if (p.p && place && p.p !== place) return; const n = foes.filter(f => f === p.f).length; if (!n) return; const r = s.q[q.id]; r.n = (r.n || 0) + n; if (q.gana) Object.entries(q.gana).forEach(([f, it]) => { if (foes.includes(f)) s.bag[it] = (s.bag[it] || 0) + 1; }); if (r.n >= p.n) advance(q); });
    // botín: algo que se busca en este lugar cae a veces en las peleas
    QS().forEach(q => { const p = cur(q); if (p && p.k === 'buscar' && p.p === place && (s.bag[p.it] || 0) < p.n && Math.random() < .55) { s.bag[p.it] = (s.bag[p.it] || 0) + 1; toast(`Botín: ${itemN(p.it)}`); check(q); } });
    save(); };
  const bonus = (h) => { const s = S(), e = s.eq[h] || {}, out = { atk: 0, def: 0, mag: 0, spd: 0, hp: 0, fx: [] }; ['w', 'a'].forEach(sl => { const it = D().EQUIPO[e[sl]]; if (!it) return; Object.entries(it.b).forEach(([k, v]) => out[k] += v); if (it.fx) { if (it.fx === 'leyenda') out.fx.push('aro', 'carga', 'leyenda'); else out.fx.push(it.fx); } }); if (out.fx.includes('vel')) out.spd += 3; out.fx = [...new Set(out.fx)]; return out; };
  const can = (hab) => { const s = S(), A = D().HABILIDADES[hab]; if (!A) return true; if (A.post) return postOK(); return s.ch >= A.ch || !!(s.hab && s.hab[hab]); };
  const temples = () => { const s = S(); let nx = false; return D().TEMPLOS.map(t => { const saved = s.ch > t.ch, [x, y] = mundo(t.p === 'cielo' ? 'fuji' : t.p); const o = { id: t.id, place: t.p, n: t.n, x, y: t.p === 'cielo' ? y - 120 : y, saved, next: !saved && !nx }; if (o.next) nx = true; return o; }); };
  const S_XY = { kaito: [830, 200], tengu: [950, 210], raijin: [1380, 200], komaun: [1500, 200], ino: [200, 700], zumian: [380, 1100], neko: [500, 1180], kappa: [1060, 880], kitsune: [1180, 420], komaa: [1300, 420], geisha: [1360, 760], ryu: [1596, 1186], kodama: [1540, 480], fenix: [1600, 420] };
  const santuarios = () => { const s = S(); return Object.values(D().SANTUARIOS).map(m => { const st = s.dg[m.id] || {}, xy = S_XY[m.h] || mundo(m.p); const last = m.h === 'tengu', otros = last && Object.keys(D().SANTUARIOS).filter(h => h !== 'tengu').every(h => (s.pwDef[h] || []).length >= 4); return { id: m.id, h: m.h, n: m.n, place: m.p, x: xy[0], y: xy[1], req: m.req, last, joined: last ? postOK() && otros : s.join.includes(m.h), open: last ? postOK() && otros : s.join.includes(m.h) && can(m.req), pisos: (s.pwDef[m.h] || []).length, lv: m.lv, recommended: m.pisos[s.pwDef[m.h]?.length || 0] }; }); };
  // poderes definitivos de un héroe en orden (de rpg-clases.js); si no hay datos, nombres genéricos
  const defPowers = (h) => { const x = X(); const pw = x && x.HEROES && x.HEROES[h] && x.HEROES[h].pw; const l = pw ? Object.entries(pw).filter(([, p]) => p.k === 'summon' || p.def).map(([id]) => id) : []; return l.length >= 4 ? l.slice(0, 4) : ['def1', 'def2', 'def3', 'def4']; };
  // cofres del mapa del mundo (los pinta rpg-mapa.js): premio una sola vez
  const COFRES = { 'cofre-biwa': { ryo: 500, om: 'inochi2', it: ['kappa_a2'] } };
  const cofre = async (id) => { const s = S(); s.cofres = s.cofres || {}; const r = COFRES[id]; if (!r) return null; if (s.cofres[id]) { toast('El cofre está vacío'); return null; } s.cofres[id] = 1; const own = !ROOT; const got = give(r); await rewardCard('Cofre del camino', got, '¡Cofre abierto!'); if (own) close(); return got; };
  const hasDef = (h, pw) => !!(S().pwDef[h] || []).includes(pw);

  // ------------------------------------------------------------------ diálogo con la gente
  const say = (who, text, opts = [], tag) => new Promise(res => {
    const r = root(), box = document.createElement('div');
    box.className = 'pm-talk';
    box.setAttribute('role', 'dialog');
    const G = D().GENTE[who], name = G ? G.n : heroN(who);
    const CA = K.rpgCaras, cu = CA?.has(who) && CA.url(who, /gracias|lo lograste|genial|perfecto|¡bien|qué alegría|bienvenid/i.test(text) ? 'happy' : 'neutral');
    const pixel = () => (G ? npcFace(who) : heroFace(who))?.toDataURL();
    const img = cu || pixel();
    const opciones = opts.length ? opts : [{ t: 'Continuar', v: null }];
    const atras = opciones.length - 1;
    box.setAttribute('aria-label', name);
    box.innerHTML = `<div class="pm-panel pm-tb">
      <div class="pm-face${cu ? ' pm-prem' : ''}">${img ? `<img src="${img}" alt="">` : ''}</div>
      <div class="pm-tx"><header><b class="pm-nm">${esc(name)}</b>${tag ? `<strong>${esc(tag)}</strong>` : ''}</header>
      <p></p><div class="pm-op">${opciones.map(o => `<button type="button" class="pm-opt">${esc(o.t)}</button>`).join('')}</div></div></div>`;
    if (cu) {
      // Si la expresión aún no se ha descargado, enseñar el busto local.
      const foto = box.querySelector('img');
      foto.onerror = () => {
        foto.onerror = null;
        foto.parentElement.classList.remove('pm-prem');
        const suplente = pixel();
        if (suplente) foto.src = suplente;
        else foto.remove();
      };
    }
    r.appendChild(box);
    const p = box.querySelector('p'), bs = [...box.querySelectorAll('button')];
    let at = 0, i = 0, done = false;
    const T = String(text);
    const revelar = () => { i = T.length; p.textContent = T; };
    const tick = () => {
      if (done || i >= T.length || !box.isConnected) return;
      i += 2; p.textContent = T.slice(0, i);
      if (i % 6 === 0) SX.talk();
      if (i < T.length) setTimeout(tick, 22);
    };
    const select = j => {
      at = j;
      bs.forEach((b, k) => b.classList.toggle('a', k === at));
    };
    const end = j => {
      if (done || pausada()) return;
      done = true; quitar(); box.remove();
      res(opciones[j].v);
      if (atras && j === atras) SX.back(); else SX.sel();
    };
    const confirmar = () => i < T.length ? revelar() : end(at);
    const quitar = leerCuadro(box, confirmar, () => end(atras), d => {
      revelar();
      if (bs.length > 1) { select((at + d + bs.length) % bs.length); SX.step(); }
    });
    bs.forEach((b, j) => {
      b.onclick = () => end(j);
      b.onfocus = () => select(j);
    });
    box.onclick = ev => { if (!ev.target.closest('button')) revelar(); };
    select(0); tick();
  });
  const talkEnd = () => ROOT?.querySelector('.pm-talk')?.remove();

  const talk = async id => {
    const g = D().GENTE[id];
    if (!g) return;
    const s = S(), own = !ROOT?.isConnected;
    const capa = root();
    if (own) capa.classList.add('pm-only');
    try {
      // Una entrega o una respuesta completa la interacción. No encadenar
      // tienda, charla de relleno u otra misión al intentar volver al mapa.
      for (const q of QS()) {
        const p = cur(q);
        if (!p || p.a !== id || !['llevar', 'hablar'].includes(p.k)) continue;
        if (p.k === 'llevar') {
          const need = p.n || 1;
          if ((s.bag[p.it] || 0) < need) {
            await say(id, `Todavía me falta ${itemN(p.it).toLowerCase()} (${s.bag[p.it] || 0}/${need}).`);
            return;
          }
          await say(id, `¿Eso es ${itemN(p.it).toLowerCase()}? ¡Justo lo que necesitaba!`);
          s.bag[p.it] -= need;
        }
        advance(q);
        if (s.q[q.id].st === 'hecho' && q.fin) await say(id, q.fin);
        else if (cur(q)) await say(id, stepTxt(cur(q), q));
        await flush();
        return;
      }
      const nuevas = QS().filter(o => o.de === id && avail(o));
      let q = nuevas[0];
      if (nuevas.length > 1 || (q && g.forja)) {
        const menu = nuevas.map(o => ({ t: o.t, v: o }));
        if (g.forja) menu.push({ t: 'Herrería y forja', v: 'taller' });
        menu.push({ t: 'Volver', v: null });
        q = await say(id, '¿De qué quieres hablar?', menu);
        if (!q) return;
        if (q === 'taller') q = null;
      }
      if (q) {
        const ok = await say(id, q.d, [{ t: 'Aceptar encargo', v: 1 }, { t: 'Ahora no', v: 0 }], `${q.t} · Nivel ${questLv(q)}`);
        if (!ok) return;
        accept(q); SX.fan();
        const p = q.ruta ? pendiente(s, q) : cur(q);
        if (p) {
          const seguir = await say(id, `¡Gracias! Ya está en tu diario. ${stepTxt(p, q).replace(/[.]$/, '')}.`,
            [{ t: 'Seguir en el mapa', v: 1 }, { t: 'Volver sin seguir', v: 0 }], q.t);
          if (seguir) { s.track = q.id; save(); }
        } else if (q.ruta) await say(id, 'Ya encontraste todas las pistas. Responde la carta desde tu diario.');
        await flush();
        return;
      }
      if (g.forja) {
        const v = await say(id, 'Hijo, ¿qué hacemos hoy en la fragua?', [{ t: 'Forjar un arma definitiva', v: 'f' }, { t: 'Ver la herrería', v: 's' }, { t: 'Nada, gracias', v: 0 }]);
        if (v === 'f') await forge(); else if (v === 's') await shop(g.p);
        return;
      }
      const actual = QS().find(o => o.de === id && cur(o));
      if (actual) await say(id, stepTxt(cur(actual), actual), [{ t: 'Volver', v: 0 }], actual.t);
      else await say(id, QS().some(o => o.de === id && s.q[o.id]) ? '¡Gracias otra vez por tu ayuda!' : 'Buen viaje, viajero.', [{ t: 'Volver', v: 0 }]);
    } finally {
      if (own && ROOT === capa) close();
    }
  };

  // ------------------------------------------------------------------ diario de encargos
  // Diario de encargos. El registro es de solo lectura, incluso si se abre
  // desde una partida anterior a la incorporación del diario de secretos.
  const hallazgos = s => {
    const vistos = new Map(), cofres = new Map();
    const registrar = (id, estado) => {
      // El cofre de Hoshimura tenía otro identificador en las primeras partidas.
      if (id === 'casa-hoshi') id = 'cofre-casa-hoshi';
      if (estado) vistos.set(id, Math.max(estado, vistos.get(id) || 0));
    };
    for (const [id, estado] of Object.entries(s.mapa?.secretos || {})) registrar(id, estado);
    for (const n of s.cap?.pages || []) registrar('pag-' + n, 2);
    for (const [key, abierto] of Object.entries(s.cofres || {})) {
      if (!abierto) continue;
      const id = key === 'sec-casa-hoshi' ? 'cofre-casa-hoshi' : key.replace(/^sec-/, '');
      registrar(id, 2);
      cofres.set(id, key);
    }
    if (s.mapa?.cofres?.['cofre-biwa']) registrar('cofre-biwa', 2);
    // La entrada y el tesoro de una misma gruta forman un solo hallazgo.
    for (const id of vistos.keys()) if (id.endsWith('-tesoro')) vistos.delete(id.slice(0, -7));
    // El guardado conserva el identificador del cofre. COFRES solo contiene
    // su botín mientras dure la sesión, así que recuperamos los objetos por id.
    const objetos = {
      'cueva-hoshi': ['inochi2'], 'jizo-hoshi': ['inochi2'], 'pozo-kurama': ['mamori2', 'tengu_w2'],
      'cofre-cuervo': ['tengu_a2'], 'zorro-espalda': ['chie2'], 'callejon-gion': ['geisha_a2'],
      'sotano-tambor': ['tamahagane'], 'cofre-ryugu': ['inochi3'], 'jizo-nieve': ['kaze3'],
      'arbol-recuerda': ['tamahagane'], 'cueva-fuji': ['kaze4'], 'biblioteca-eco': ['fuerza4']
    };
    return Array.from(vistos, ([id, estado]) => {
      const pagina = id.startsWith('pag-') ? Number(id.slice(4)) : 0;
      const lugar = id.replace(/-tesoro$/, ''), hecho = estado === 2;
      const info = K.rpgMapa?.nombreSecreto?.(lugar);
      const nombre = id === 'cofre-biwa' ? 'Cofre del lago Biwa' : info?.name || lugar.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
      const botin = hecho && COFRES[cofres.get(id) || id];
      const items = !hecho ? [] : botin ? [...(botin.it || []), ...(botin.om ? [botin.om] : [])] : objetos[id] || [];
      const zona = D().LUGARES[info?.scene?.replace(/^hondo-/, '')]?.n;
      return { id, pagina, hecho, items, botin, zona, t: pagina ? 'Diario de Ren · Página ' + pagina : nombre };
    }).sort((a, b) => Number(b.hecho) - Number(a.hecho) || a.pagina - b.pagina);
  };

  // Estampa de apertura del diario. El sol, las montañas y el puente se
  // dibujan una vez al abrir el libro, sin un segundo bucle de animación.
  const estampa = () => {
    if (!K.rpgPx) return '';
    const p = P(192, 40), flat = { flat: true };
    const tinta = HX('#492c53'), loma = HX('#905674'), nieve = HX('#fff4d6'), luz = HX('#ffbb77');
    const franja = (x, y, ancho, tono) => p.line(x, y, x + ancho, y, tono);
    const cielo = ['#fff3ce', '#ffe4aa', '#ffcd8c', '#ffb075', '#f78b65', '#b26773', '#745573'].map(HX);
    for (let j = 0; j < 40; j++) franja(0, j, 191, cielo[Math.floor(j / 6)]);
    p.ell(134, 15, 11, 11, nieve, flat);
    for (const [x, y, ancho] of [[4, 12, 33], [27, 10, 21], [111, 17, 19], [142, 12, 28], [160, 10, 16]]) franja(x, y, ancho, nieve);
    p.poly([[22, 31], [65, 14], [77, 5], [86, 5], [97, 13], [138, 31]], loma, flat);
    p.poly([[38, 26], [76, 9], [81, 5], [66, 20]], HX('#c57875'), flat);
    p.poly([[60, 16], [77, 5], [86, 5], [101, 15], [89, 11], [91, 15], [81, 10], [74, 16], [74, 12]], nieve, flat);
    for (let j = 0; j < 192; j++) {
      const y = Math.round(25 + Math.sin(j * .09) * 2 + Math.sin(j * .19) + Math.sin(j * .63));
      p.line(j, y, j, 29, tinta);
    }
    for (let j = 0; j < 14; j++) franja(113 + (j * 7) % 28, 30 + j % 8, 3 + (j * 11) % 12, luz);
    for (let j = 0; j < 68; j++) {
      const y = 27 + Math.round(((j - 34) / 10) ** 2);
      if (j % 6 === 0) p.line(19 + j, y - 5, 19 + j, y + 2, tinta);
      p.line(19 + j, y, 19 + j, y + 1, tinta);
      p.set(19 + j, y - 3, HX('#a33142'));
    }
    for (const [x, h] of [[4, 28], [11, 21], [21, 14], [164, 11], [172, 19], [181, 26], [189, 35]]) {
      p.line(x, 39 - h, x, 39, tinta, 2);
      for (let j = 0; j < 3; j++) {
        const y = 39 - h + j * 5;
        p.poly([[x, y], [x - 6 - j, y + 9], [x + 7 + j, y + 9]], tinta, flat);
      }
    }
    return `<img class="jr-estampa" src="${p.canvas().toDataURL()}" alt="">`;
  };

  const journal = back => new Promise(res => {
    const s = S(), { LUGARES, GENTE } = D(), G = K.games || {};
    const tabs = [['activo', 'En curso'], ['secretos', 'Secretos'], ['nuevo', 'Disponibles'], ['hecho', 'Cumplidos']];
    let tab = 'activo', sel = s.track, lista = [], bloqueo = false, familia = '';
    const marca = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M20 2 15 22 10 14 2 10Z"/><path fill="#162a43" d="m18 5-7 8 3 5Z"/></svg>';
    const el = screen('pm-jr', `
      <header><button data-x>Volver</button><div><small>Misiones secundarias</small><b>Diario de viaje</b></div>
        <span>${cvTag(icon('ryo', 3), 'sm')}${esc(s.ryo)}</span></header>
      <nav aria-label="Secciones del diario"></nav>
      <div class="jr-book"><div class="jr-list" aria-label="Lista del diario"></div>
        <section><article aria-live="polite"></article><footer></footer></section>
      </div>
      <div class="jr-key"><span>${marca}Historia</span><span>${marca}Encargo marcado</span><small></small></div>`);
    const vista = estampa();
    const menu = el.querySelector('nav'), list = el.querySelector('.jr-list');
    const ficha = el.querySelector('article'), pie = el.querySelector('footer');
    const listo = q => q.ruta && !pendiente(s, q) && s.q[q.id]?.st === 'activo';
    const sigue = q => tab === 'activo' && s.track === q.id && !listo(q);
    const zona = q => {
      const paso = tab === 'activo' && (q.ruta ? pendiente(s, q) : cur(q));
      return LUGARES[paso?.p || GENTE[paso?.a]?.p || D().MAZMORRAS[paso?.m]?.p || GENTE[q.de].p];
    };
    const ruta = q => sigue(q) ? `<span class="jr-mark">${marca}Siguiendo</span>` : '';
    const objeto = id => window.KRPG?.OMAMORI?.[id];
    const pieza = id => objeto(id) ? cvTag(icon('om'), 'md') : icoTag(id, 'md');
    const fila = q => {
      const secreto = tab === 'secretos';
      const sello = secreto ? pieza(q.items[0] || (q.pagina ? 'placa' : 'caja')) : cvTag(npcFace(q.de), 'md');
      const lugar = secreto ? (q.hecho ? q.pagina ? 'Recogida' : 'Encontrado' : 'Visto · Falta investigar') :
        (listo(q) ? 'Por cobrar' : (q.ruta ? 'Carta · ' : '') + esc(zona(q).n));
      return `<button data-q="${esc(q.id)}" class="${sigue(q) ? 'jr-live' : ''}">
        <i>${sello}</i><span><b>${esc(q.t)}</b>
        <small>${secreto ? '' : '<strong>Nv. ' + questLv(q) + '</strong> '}${lugar}</small>${ruta(q)}</span></button>`;
    };
    const detalleSecreto = q => {
      const texto = q.pagina && q.hecho && window.KRPGC?.DIARIO?.[q.pagina - 1];
      const cuenta = lista.filter(o => o.pagina && o.hecho).length;
      const estado = q.hecho ? (q.pagina ? 'Página recogida' : 'Secreto encontrado') : 'Visto · Falta investigar';
      const dinero = q.botin && (q.botin.ryo || q.botin.xp) ?
        `<div class="pm-rw"><div>${rewIcons({ ryo: q.botin.ryo, xp: q.botin.xp })}</div></div>` : '';
      return `<small>${estado}${q.zona ? ' · ' + esc(q.zona) : ''}</small><h2 class="jr-name">${esc(q.t)}</h2>
        <div class="jr-find">${pieza(q.items[0] || (q.pagina ? 'placa' : 'caja'))}</div>
        ${q.hecho ? '' : '<p>Vuelve al lugar y gira la vista con <b data-giro>L1 o R1</b> para investigar.</p>'}
        ${texto ? '<blockquote>«' + esc(texto) + '»</blockquote>' : ''}
        ${q.pagina ? '<p>' + cuenta + ' de 24 páginas recogidas</p>' : ''}
        ${q.items.length ? '<small>Objetos encontrados</small>' : ''}
        ${q.items.map(id => `<div class="jr-item">${pieza(id)}<span><b>${esc(objeto(id)?.n || itemN(id))}</b>
          ${esc(objeto(id)?.d || D().COSAS[id]?.d || gearLine(id))}</span></div>`).join('')}
        ${dinero}`;
    };
    const detalle = q => {
      const persona = GENTE[q.de], r = s.q[q.id], nuevo = !r, hecho = r?.st === 'hecho';
      const paso = q.ruta ? pendiente(s, q) : cur(q);
      const estado = p => hecho || (q.ruta ? resuelto(s, p) : r && q.pasos.indexOf(p) < r.paso);
      const letrero = hecho ? 'Encargo cumplido' : nuevo ? 'Cómo empezar' : listo(q) ? 'Carta lista' :
        paso ? 'Paso ' + (q.pasos.indexOf(paso) + 1) + ' de ' + q.pasos.length : 'Encargo';
      let objetivo = hecho ? q.fin : nuevo ? (q.ruta ? 'Acepta la carta de ' + persona.n + ' en este diario.' :
        'Habla con ' + persona.n + ' en ' + LUGARES[persona.p].n + '.') : listo(q) ? 'Envía tu respuesta para recibir la recompensa.' :
        paso ? stepTxt(paso, q) : 'Vuelve a hablar con ' + persona.n + '.';
      let progreso = '';
      if (paso && !nuevo && !hecho && (paso.k === 'buscar' || paso.k === 'vencer')) {
        const busca = paso.k === 'buscar', lleva = Math.min(paso.n, (busca ? s.bag[paso.it] : r.n) || 0);
        objetivo = (busca ? 'Busca en ' : 'Vence en ') + zona(q).n;
        const nombre = busca ? itemN(paso.it) : D().MALOS[paso.f]?.n || window.KRPG?.FOES?.[paso.f]?.n || paso.f;
        progreso = `<div class="jr-count">${busca ? pieza(paso.it) : ''}<div>${esc(nombre)}
          <progress max="${paso.n}" value="${Number(lleva)}"></progress></div><strong>${lleva} de ${paso.n}</strong></div>`;
      }
      const pista = paso?.sec && !nuevo && !hecho ? '<span>Gira la vista con <strong data-giro>L1 o R1</strong>.</span>' : '';
      const pasos = q.pasos.map((p, i) => {
        const ok = estado(p), actual = p === paso && !nuevo && !hecho;
        if (actual) return '';
        const texto = stepTxt(p, q).replace(/\s*\(\d+\/\d+\)$/, '');
        return `<li class="${ok ? 'jr-done' : ''}"><i>${i + 1}</i>${esc(texto)}</li>`;
      }).join('');
      return `<small>${q.ruta ? 'Carta de ' : 'Encargo de '}${esc(persona.n)}</small><h2 class="jr-name">${esc(q.t)}</h2>
        ${levelTag(questLv(q))}
        <div class="jr-goal ${sigue(q) ? 'jr-live' : ''}"><small>${letrero}${ruta(q)}</small>
          <b>${esc(objetivo)}</b>${progreso}${pista}</div>
        <p>${esc(q.d)}</p>
        ${q.pasos.length > 1 || nuevo ? '<ol>' + pasos + '</ol>' : ''}
        <div class="pm-rw"><small>${hecho ? 'Recompensa recibida' : 'Recompensa'}</small><div>${rewIcons(q.rew)}</div></div>`;
    };
    const accion = q => {
      if (!q && tab === 'activo') return '<button data-t="nuevo">Ver disponibles</button>';
      if (!q || tab === 'secretos' || tab === 'hecho') return '';
      if (listo(q)) return '<button data-carta>Enviar respuesta y cobrar</button>';
      if (tab === 'nuevo') return q.ruta ? '<button data-carta>Aceptar carta</button>' : '';
      if (!cur(q)) return '';
      return `<button data-track aria-pressed="${sigue(q)}">${marca}${sigue(q) ? 'Dejar de seguir' : 'Seguir en el mapa'}</button>`;
    };
    const vacio = {
      activo: 'No tienes encargos en curso. Habla con los vecinos o acepta una carta en Disponibles.',
      secretos: 'Gira el mapa con L1 o R1. Aquí se guardan las páginas de Ren, los cofres y los lugares que descubras.',
      nuevo: 'Vuelve al llegar a un lugar nuevo para ver más encargos.',
      hecho: 'Aquí podrás recordar las misiones que termines.'
    };
    const ayuda = () => {
      const boton = pie.querySelector('button'), V = G.FZ_GPSVG, giro = ficha.querySelector('[data-giro]');
      if (giro) giro.textContent = ({ ns: 'L o R', xb: 'LB o RB', gen: 'los botones superiores' })[familia] || 'L1 o R1';
      if (boton && familia && V?.one && !boton.querySelector('i')) {
        const icono = document.createElement('i');
        icono.innerHTML = V.one(0, familia);
        boton.prepend(icono);
      }
      el.querySelector('.jr-key small').textContent = familia ? 'Arriba y abajo para elegir · A los lados para cambiar de pestaña' : '';
    };
    const elegir = id => {
      if (bloqueo) return;
      const q = lista.find(o => o.id === id) || lista[0];
      sel = q?.id;
      for (const b of list.querySelectorAll('[data-q]')) {
        const actual = b.dataset.q === sel;
        b.setAttribute('aria-pressed', actual);
        if (actual) b.scrollIntoView({ block: 'nearest' });
      }
      const contenido = q ? tab === 'secretos' ? detalleSecreto(q) : detalle(q) : `<h2>${esc(vacio[tab])}</h2>`;
      ficha.innerHTML = `<div class="jr-text">${contenido}</div><div class="jr-print">${vista}</div>`;
      ficha.scrollTop = 0;
      pie.innerHTML = accion(q);
      ayuda();
    };
    const dibujar = () => {
      const grupos = { activo: [], hecho: [], nuevo: [], secretos: hallazgos(s) };
      for (const q of QS()) {
        if (avail(q)) grupos.nuevo.push(q);
        else if (s.q[q.id]) grupos[s.q[q.id].st]?.push(q);
      }
      grupos.nuevo.sort((a, b) => b.ch - a.ch || Number(!!b.ruta) - Number(!!a.ruta));
      lista = grupos[tab];
      menu.innerHTML = tabs.map(([id, nombre]) =>
        `<button data-t="${id}" aria-pressed="${id === tab}">${nombre}<i>${grupos[id].length}</i></button>`).join('');
      list.innerHTML = lista.map(fila).join('') || cvTag(icon(tab === 'secretos' ? 'caja' : 'farol'), 'xl');
      elegir(sel);
    };
    const cambiar = destino => {
      if (destino === tab || bloqueo) return;
      tab = destino; sel = tab === 'activo' ? s.track : null; dibujar();
    };
    const ejecutar = async b => {
      if (bloqueo || !b.isConnected || pausada()) return;
      const q = lista.find(o => o.id === sel);
      SX.sel();
      if (b.hasAttribute('data-x')) { limpiar(); res(); back ? back() : close(); return; }
      if (b.dataset.t) return cambiar(b.dataset.t);
      if (b.dataset.q) return elegir(b.dataset.q);
      if (!q || tab === 'secretos') return;
      if (b.hasAttribute('data-track') && cur(q)) {
        s.track = s.track === sel ? null : sel;
        save();
      } else if (b.hasAttribute('data-carta') && q.ruta) {
        if (avail(q)) { accept(q); tab = 'activo'; SX.fan(); }
        else if (listo(q)) {
          bloqueo = true;
          finish(q);
          await flush();
          bloqueo = false;
          tab = 'hecho';
        }
      }
      if (el.isConnected) dibujar();
    };
    el.onclick = e => { const b = e.target.closest('button'); if (b) ejecutar(b); };

    // La cruceta cambia de fila o sección. La palanca derecha lee la ficha.
    // Las acciones recaen siempre sobre la ficha visible, sin un segundo cursor.
    const mover = tecla => {
      if (bloqueo || pausada()) return;
      if (tecla === 1) return el.querySelector('[data-x]').click();
      if (tecla === 0) return pie.querySelector('button')?.click();
      if (tecla === 12 || tecla === 13) {
        if (!lista.length) return;
        const i = lista.findIndex(q => q.id === sel);
        elegir(lista[(i + (tecla === 12 ? -1 : 1) + lista.length) % lista.length].id);
      } else {
        const i = tabs.findIndex(([id]) => id === tab);
        cambiar(tabs[(i + (tecla === 14 ? -1 : 1) + tabs.length) % tabs.length][0]);
      }
      SX.sel();
    };
    const teclado = e => {
      if (bloqueo || pausada()) return;
      const t = { Escape: 1, Enter: 0, ' ': 0, ArrowUp: 12, ArrowDown: 13, ArrowLeft: 14, ArrowRight: 15 }[e.key];
      if (t == null) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (t === 0 && el.contains(document.activeElement) && document.activeElement.matches('button:focus-visible')) {
        if (!e.repeat) document.activeElement.click();
      } else if (!e.repeat || t >= 12) {
        el.focus({ preventScroll: true }); mover(t);
      }
    };
    const previo = G.GP_HOOK, pulsos = new Map();
    const mando = (gp, k) => {
      if (!el.isConnected) { limpiar(); return previo?.(gp, k); }
      const b = j => gp.buttons[j]?.pressed || gp.buttons[j]?.value > .5;
      const [x, y, , scroll] = gp.axes || [];
      const t = b(1) ? 1 : b(0) ? 0 : b(12) || y < -.58 ? 12 : b(13) || y > .58 ? 13 :
        b(14) || b(4) || x < -.58 ? 14 : b(15) || b(5) || x > .58 ? 15 : null;
      const ant = pulsos.get(k), ahora = performance.now();
      const toca = ant && t != null && (ant.t !== t || t >= 12 && ahora >= ant.repite);
      if (!ant || ant.t !== t || toca) pulsos.set(k, { t, repite: ahora + (ant?.t === t ? 180 : 450) });
      if (bloqueo) return previo?.(gp, k);
      if (pausada()) return true;
      const f = G.GP?.famOf?.(gp) || 'gen';
      if ((!familia || toca) && familia !== f) { familia = f; pie.querySelector('i')?.remove(); ayuda(); }
      if (Math.abs(scroll) > .35) ficha.scrollTop += scroll * 12;
      if (toca) mover(t);
      return true;
    };
    const desconectar = () => {
      pulsos.clear();
      familia = '';
      pie.querySelector('i')?.remove();
      ayuda();
    };
    const limpiar = () => {
      if (G.GP_HOOK === mando) G.GP_HOOK = previo;
      removeEventListener('keydown', teclado, true);
      removeEventListener('gamepaddisconnected', desconectar);
      cambios.disconnect();
    };
    const cambios = new MutationObserver(() => { if (!el.isConnected) limpiar(); });
    cambios.observe(document.body, { childList: true });
    cambios.observe(ROOT, { childList: true });
    G.GP_HOOK = mando;
    addEventListener('keydown', teclado, true);
    addEventListener('gamepaddisconnected', desconectar);
    el.tabIndex = -1;
    dibujar();
    el.focus({ preventScroll: true });
  });
  const rewIcons = (rew) => { const a = []; if (rew.ryo) a.push(`<span>${cvTag(icon('ryo', 3), 'sm')}${rew.ryo}</span>`); if (rew.xp) a.push(`<span>${cvTag(icon('xp', 2), 'sm')}${rew.xp} exp</span>`); if (rew.om) a.push(`<span>${cvTag(icon('om', 1), 'sm')}Omamori</span>`); (rew.it || []).forEach(id => a.push(`<span title="${esc(itemN(id))}">${icoTag(id, 'sm')}${esc(itemN(id))}</span>`)); return a.join(''); };

  // ------------------------------------------------------------------ equipo
  const baseOf = (h) => { const b = (H()[h] && H()[h].b) || { hp: 100, atk: 15, def: 10, mag: 10, spd: 10 }, lv = heroLv(h), k = 1 + (lv - 1) * .1; return { hp: Math.round(b.hp * k), atk: Math.round(b.atk * k), def: Math.round(b.def * k), mag: Math.round((b.mag || 0) * k), spd: Math.round(b.spd + (lv - 1) * .3) }; };
  const gear = (h0, back) => new Promise(res => { const s0 = S(); let h = h0 && s0.join.includes(h0) ? h0 : s0.join[0], slot = 'w', pick = null;
    const draw = () => { const s = S(), e = s.eq[h] || {}, E = D().EQUIPO; const mine = Object.values(E).filter(it => it.h === h && it.slot === slot && s.own[it.id]).sort((a, b) => a.t - b.t);
      const cand = pick || e[slot]; const b0 = bonus(h), base = baseOf(h);
      const prev = (() => { if (!pick || pick === e[slot]) return null; const old = E[e[slot]], nw = E[pick]; const d = {}; ['atk', 'mag', 'def', 'hp', 'spd'].forEach(k => d[k] = ((nw && nw.b[k]) || 0) - ((old && old.b[k]) || 0)); return d; })();
      const row = (k, n) => { const v = base[k] + b0[k], d = prev ? prev[k] : 0; return `<li><span>${n}</span><b>${v}</b>${d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</em>` : '<em></em>'}</li>`; };
      const slots = ['w', 'a'].map(sl => { const it = E[e[sl]]; return `<button class="pm-slot ${slot === sl ? 'on' : ''}" data-s="${sl}">${it ? icoTag(it.id, 'lg') : `<span class="pm-ic lg pm-none"></span>`}<span><small>${sl === 'w' ? 'Arma' : 'Armadura'}</small><b>${it ? esc(itemN(it.id)) : 'Nada'}</b>${it && it.fx ? `<em>${esc(D().FX[it.fx].n)}</em>` : ''}</span></button>`; }).join('');
      const defId = `${h}_wX`, defOwn = s.own[defId];
      const el = screen('pm-gear', `${top('Equipo', 'Arma y armadura de cada héroe')}
        <div class="pm-heroes">${s.join.map(x => `<button data-h="${x}" class="${x === h ? 'on' : ''}">${heroMed(x)}<small>${esc(heroN(x))}</small></button>`).join('')}</div>
        <div class="pm-two"><div class="pm-panel pm-hero"><div class="pm-hh">${heroMed(h, 'big')}<div><b>${esc(heroN(h))}</b><small>${esc(claseN(h))} · Nv ${heroLv(h)}</small></div></div>
          <ul class="pm-stats">${row('hp', 'Vida')}${row('atk', 'Ataque')}${row('mag', 'Magia')}${row('def', 'Defensa')}${row('spd', 'Rapidez')}</ul>${slots}
          <div class="pm-defw ${defOwn ? 'own' : ''}">${defOwn ? icoTag(defId, 'md') : cvTag(icon(D().FORMA[h].w, 1, '#222'), 'md sil')}<span><small>Arma definitiva</small><b>${esc(armaDef(h))}</b>${defOwn ? '' : '<em>Tetsu la forja con Tamahagane</em>'}</span></div></div>
        <div class="pm-panel pm-bag"><small class="pm-cap">${slot === 'w' ? 'Armas' : 'Armaduras'} de ${esc(heroN(h))}</small>${mine.length ? mine.map(it => `<button data-i="${it.id}" class="${cand === it.id ? 'on' : ''} ${e[slot] === it.id ? 'eq' : ''}">${icoTag(it.id, 'md')}<span><b>${esc(itemN(it.id))}</b><small>${esc(statTxt(it.b))}${it.fx ? ' · ' + esc(D().FX[it.fx].n) : ''}</small>${it.fx ? `<em>${esc(D().FX[it.fx].d)}</em>` : ''}</span>${e[slot] === it.id ? '<i class="pm-e">E</i>' : ''}</button>`).join('') : '<p class="pm-empty">Aún no tiene. Búscalas en tiendas, encargos y mazmorras.</p>'}
          ${pick && pick !== e[slot] ? `<button class="pm-a" data-eq><i>A</i><span>Equipar</span></button>` : ''}</div></div>`);
      onX(el, () => { res(); back ? back() : close(); });
      el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { SX.sel(); h = b.dataset.h; pick = null; draw(); });
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { SX.sel(); slot = b.dataset.s; pick = null; draw(); });
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { SX.sel(); pick = b.dataset.i; draw(); });
      const q = el.querySelector('[data-eq]'); if (q) q.onclick = () => { SX.clang(); s.eq[h] = s.eq[h] || {}; s.eq[h][slot] = pick; pick = null; save(); draw(); }; };
    draw(); });

  // ------------------------------------------------------------------ tienda (herrería del lugar)
  const shop = (place, back) => new Promise(res => { const T = D().TIENDAS[place] || { n: 'Herrería', t: [1] }; let sel = null;
    const draw = () => { const s = S(), E = D().EQUIPO; const tiers = T.t.filter(t => t === 1 || s.ch >= 5); const list = Object.values(E).filter(it => tiers.includes(it.t) && it.p && s.join.includes(it.h) && (!T.solo || it.slot === T.solo)).sort((a, b) => s.join.indexOf(a.h) - s.join.indexOf(b.h) || a.t - b.t || (a.slot > b.slot ? 1 : -1));
      const it = sel && E[sel];
      const el = screen('pm-shop', `${top(T.n, D().LUGARES[place] ? D().LUGARES[place].n : '')}
        <div class="pm-two"><div class="pm-panel pm-bag pm-grid">${list.map(o => `<button data-i="${o.id}" class="${sel === o.id ? 'on' : ''} ${s.own[o.id] ? 'own' : ''}">${heroMed(o.h, 'xs')}${icoTag(o.id, 'md')}<span><b>${esc(o.n)}</b><small>${esc(statTxt(o.b))}</small></span><em>${s.own[o.id] ? 'Ya lo tienes' : `${cvTag(icon('ryo', 3), 'xs')}${o.p}`}</em></button>`).join('') || '<p class="pm-empty">Hoy no hay nada para tu equipo.</p>'}</div>
        <div class="pm-panel pm-det">${it ? `<div class="pm-big">${icoTag(it.id, 'xl')}</div><b class="pm-bn">${esc(it.n)}</b><small>${esc(heroN(it.h))} · ${it.slot === 'w' ? 'Arma' : 'Armadura'}</small><p>${esc(statTxt(it.b))}</p>${s.own[it.id] ? '<p class="pm-hint">Ya es tuyo.</p>' : `<button class="pm-a ${s.ryo < it.p ? 'off' : ''}" data-buy><i>A</i><span>Comprar · ${it.p} ryō</span></button>`}` : '<p class="pm-empty">Elige una pieza para verla.</p>'}</div></div>`);
      onX(el, () => { res(); back ? back() : close(); });
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { SX.sel(); sel = b.dataset.i; draw(); });
      const bb = el.querySelector('[data-buy]'); if (bb) bb.onclick = async () => { if (s.ryo < it.p) { SX.no(); toast('Te faltan ryō: haz encargos o explora mazmorras'); return; } s.ryo -= it.p; s.own[it.id] = 1; const eq = autoEquip(it.id); save(); SX.coin(); toast(eq ? `¡${heroN(it.h)} ya lo lleva puesto!` : 'Comprado. Equípalo en Equipo.'); draw(); }; };
    draw(); });

  // ------------------------------------------------------------------ forja de Tetsu: arma definitiva
  const forge = (back) => new Promise(res => { let h = null;
    const draw = () => { const s = S(), F = D().FORJA; const ready = (x) => !s.own[x + '_wX'] && (s.bag.tamahagane || 0) >= F.tamahagane && s.ryo >= F.ryo && heroLv(x) >= F.lv;
      const el = screen('pm-forge', `${top('La fragua de Tetsu', 'Armas definitivas')}
        <div class="pm-two"><div class="pm-panel pm-bag">${s.join.map(x => `<button data-h="${x}" class="${h === x ? 'on' : ''} ${s.own[x + '_wX'] ? 'own' : ''}">${heroMed(x, 'sm')}<span><b>${esc(armaDef(x))}</b><small>${esc(heroN(x))} · ${esc(claseN(x))}</small></span><em>${s.own[x + '_wX'] ? 'Forjada' : ready(x) ? 'Lista para forjar' : `Nv ${heroLv(x)}/${F.lv}`}</em></button>`).join('')}</div>
        <div class="pm-panel pm-det">${h ? `<div class="pm-big">${s.own[h + '_wX'] ? icoTag(h + '_wX', 'xl') : cvTag(icon(D().FORMA[h].w, 4, '#ffd25a'), 'xl sil')}</div><b class="pm-bn">${esc(armaDef(h))}</b><small>${esc(heroN(h))}</small><p>${esc(statTxt(D().EQUIPO[h + '_wX'].b))} · ${esc(D().FX.leyenda.d)}</p>
          <ul class="pm-need"><li class="${(s.bag.tamahagane || 0) >= F.tamahagane ? 'ok' : ''}">${cvTag(iconOf('tamahagane'), 'xs')}Tamahagane ${s.bag.tamahagane || 0}/${F.tamahagane}</li><li class="${s.ryo >= F.ryo ? 'ok' : ''}">${cvTag(icon('ryo', 3), 'xs')}${F.ryo} ryō</li><li class="${heroLv(h) >= F.lv ? 'ok' : ''}">${cvTag(icon('xp', 2), 'xs')}Nivel ${F.lv}</li></ul>
          ${s.own[h + '_wX'] ? '<p class="pm-hint">Ya la forjaste.</p>' : `<button class="pm-a ${ready(h) ? '' : 'off'}" data-f><i>A</i><span>¡Forjar!</span></button>`}<p class="pm-hint">El Tamahagane cae de los jefes de las mazmorras opcionales y de algunos encargos.</p>` : '<p class="pm-empty">Elige un héroe.</p>'}</div></div>`);
      onX(el, () => { res(); back ? back() : close(); });
      el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { SX.sel(); h = b.dataset.h; draw(); });
      const fb = el.querySelector('[data-f]'); if (fb) fb.onclick = async () => { if (!ready(h)) { SX.no(); toast('Aún falta algo para forjarla'); return; } s.bag.tamahagane -= F.tamahagane; s.ryo -= F.ryo; save(); await forgeCine(h); s.own[h + '_wX'] = 1; s.eq[h] = s.eq[h] || {}; s.eq[h].w = h + '_wX'; save(); draw(); }; };
    draw(); });
  // cinemática de forja: yunque, tres martillazos con chispas y el arma que brilla
  const forgeCine = (h) => new Promise(res => { const r = root(), e = document.createElement('div'); e.className = 'pm-cine'; r.appendChild(e); const cv = document.createElement('canvas'); e.appendChild(cv); const g = cv.getContext('2d');
    const W = 200, Hh = 120; cv.width = W; cv.height = Hh; const ic = icon(D().FORMA[h].w, 4, '#ffd25a'); const sp = []; let t0 = performance.now(), hits = 0, alive = true;
    const cap = document.createElement('div'); cap.className = 'pm-ctx'; cap.innerHTML = `<small>Tetsu forja para ${esc(heroN(h))}</small><b>${esc(armaDef(h))}</b>`; e.appendChild(cap);
    const fr = (now) => { if (!alive) return; const t = Math.max(0, now - t0) / 1000; g.fillStyle = '#140a10'; g.fillRect(0, 0, W, Hh);
      // fragua al fondo
      const fl = .6 + Math.sin(t * 9) * .15 + Math.random() * .1; const gr = g.createRadialGradient(40, 70, 2, 40, 70, 50); gr.addColorStop(0, `rgba(255,140,40,${fl})`); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      g.fillStyle = '#3a2a2a'; g.fillRect(14, 60, 52, 50); g.fillStyle = '#ff8a2a'; g.fillRect(24, 74, 32, 10); g.fillStyle = '#ffd25a'; for (let i = 0; i < 5; i++) g.fillRect(26 + i * 6, 76 + (Math.sin(t * 12 + i) * 2 | 0), 3, 3);
      // yunque
      g.fillStyle = '#4a4a5a'; g.fillRect(96, 84, 56, 8); g.fillRect(110, 92, 28, 12); g.fillRect(100, 104, 48, 6); g.fillStyle = '#7a7a8a'; g.fillRect(96, 84, 56, 2);
      // arma al rojo vivo sobre el yunque
      const heat = Math.min(1, t / 4.2); g.save(); g.translate(124, 76); g.globalAlpha = 1; g.drawImage(ic, -12, -12); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,${80 + heat * 175},${40 + heat * 160},${.75 - heat * .75})`; g.fillRect(-12, -12, 24, 24); g.restore();
      // martillo
      const ph = (t % 1.1) / 1.1, up = t < 3.3 ? (ph < .7 ? ph / .7 : 1 - (ph - .7) / .3) : 1; const ang = -1.4 + (1 - up) * 1.3; g.save(); g.translate(170, 50); g.rotate(ang); g.fillStyle = '#7a5a3a'; g.fillRect(-2, 0, 4, 38); g.fillStyle = '#5a5a6a'; g.fillRect(-9, 32, 18, 10); g.restore();
      if (t < 3.3 && ph > .69 && ph < .73 && hits < Math.floor(t / 1.1) + 1) { hits++; SX.clang(); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); for (let i = 0; i < 26; i++) sp.push({ x: 128, y: 76, vx: (Math.random() - .5) * 120, vy: -Math.random() * 110, l: .6 + Math.random() * .4 }); }
      sp.forEach(s => { s.l -= 1 / 60; s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 4; if (s.l > 0) { g.fillStyle = s.l > .5 ? '#fff0a0' : '#ff9a3a'; g.fillRect(s.x | 0, s.y | 0, 2, 2); } });
      if (t > 3.6) { const k = Math.min(1, (t - 3.6) / .6); g.fillStyle = `rgba(255,248,220,${k * .9})`; g.fillRect(0, 0, W, Hh); }
      if (t > 4.4) { alive = false; e.classList.add('rev'); SX.fan(); const big = document.createElement('div'); big.className = 'pm-reveal'; big.innerHTML = `<div class="pm-rays"></div>${cvTag(iconOf(h + '_wX'), 'xxl')}<b>${esc(armaDef(h))}</b><small>${esc(gearLine(h + '_wX'))}</small><button class="pm-a" data-ok><i>A</i><span>¡Increíble!</span></button>`; e.appendChild(big); big.querySelector('[data-ok]').onclick = () => { SX.sel(); e.remove(); res(); }; return; }
      requestAnimationFrame(fr); };
    requestAnimationFrame(fr); });

  // ------------------------------------------------------------------ peleas (usa el motor de pixel si está)
  const team3 = () => { const s = S(); const t = (s.team3 && s.team3.filter(h => s.join.includes(h))) || []; return (t.length ? t : s.join).slice(0, 3); };
  const fight = async (foes, o = {}) => { const s = S(); if (!o.hero && ROOT && ROOT.dataset.hero) o.hero = ROOT.dataset.hero; const cfg = { team: o.hero ? [o.hero].concat(team3().filter(h => h !== o.hero)).slice(0, 3) : team3(), foes, boss: o.boss || null, place: o.place, bg: o.bg, title: o.title, lv: o.lv, bonus };
    if (enEncargo) return { win: false };
    let win = true, resultado;
    // La pantalla de experiencia puede seguir abierta al guardar. No esperar a «Seguir»
    // para acreditar el resto de premios ni volver a concederlos al cerrar la pelea.
    cfg.alGanar = () => {
      if (resultado) return;
      pagando = true;
      try {
        registrarVictoria(o.boss ? [o.boss] : foes, o.place);
        const gap = (o.lv || 1) - teamLv(), catchUp = Math.max(.25, Math.min(2, 1 + gap * .15));
        const xp = Math.round((o.boss ? 160 : 30) * (1 + (o.lv || 1) * .25) * catchUp), ryo = Math.round((o.boss ? 120 : 20) * (1 + (o.lv || 1) * .2));
        cfg.team.forEach(h => s.xp[h] = (s.xp[h] || 0) + xp);
        s.ryo += ryo;
        resultado = { win: true, xp, ryo };
        o.alGanar?.();
      } finally { pagando = false; }
      save();
    };
    const r0 = ROOT;
    if (r0) r0.style.visibility = 'hidden';
    enEncargo = true;
    try {
      if (K.rpgPx?.battle) {
        const r = await K.rpgPx.battle(cfg);
        win = !r || r.win !== false;
      } else if (K.rpgPx?.demo) {
        const r = await K.rpgPx.demo({ auto: !!o.auto });
        await wait(900);
        K.rpgPx._close && K.rpgPx._close();
        win = !r || r.win !== false;
      }
    } finally {
      enEncargo = false;
      if (r0) r0.style.visibility = '';
    }
    if (win) cfg.alGanar(); // También funciona en la demo y con el motor anterior.
    return resultado || { win }; };

  // ------------------------------------------------------------------ mazmorras
  const teamLv = () => { const t = team3(); return Math.round(t.reduce((a, h) => a + heroLv(h), 0) / (t.length || 1)); };
  const shadowOf = (M, r) => { const hh = H()[M.h] || {}; return { n: `Sombra de ${heroN(M.h)}`, kan: hh.kan || '影', lv: M.pisos[r.i], c: hh.c || '#5a3a7a', lines: [['¿Tan pronto aquí? Muéstrame tu primer golpe.', 'Peleas como yo… pero yo no dudo.', 'Para ser fuerte, primero vence lo que temes.', 'Soy todo lo que podrías ser. Tómalo, si puedes.'][r.i]] }; };
  const SALA_N = { sello: 'Guardián del piso', pelea: 'Pelea', cofre: 'Cofre', fuente: 'Fuente de descanso', secreto: 'Pasadizo secreto', jefe: 'Jefe' };
  const findDg = (id) => D().MAZMORRAS[id] || D().SANTUARIOS[id] || D().SANTUARIOS[String(id).replace(/^s_/, '')];
  let puntoActivo = null;
  const puntoGuardado = () => puntoActivo?.() || null;
  const reanudar = async punto => {
    if (!punto || typeof punto.id !== 'string' || puntoActivo) return;
    const M = findDg(punto.id), st = S().dg[punto.id];
    // El índice y el inventario válidos son los del perfil, nunca los de un marcador antiguo.
    if (!M?.salas || (M.id && M.id !== punto.id) || !Number.isInteger(st?.i) ||
        st.i !== punto.i || st.i < 0 || st.i > M.salas.length) return;
    await enter(punto.id, punto);
  };
  const enter = (id, punto) => new Promise(res => {
    const M = findDg(id), s = S();
    if (!M?.salas || puntoActivo) return res();
    id = M.id || id;
    if (M.sant && M.h === 'tengu') { const x = santuarios().find(z => z.h === 'tengu'); if (!x.open) { toast('Este santuario despierta después del final, con los otros 13 completos'); return res(); } } else if (M.sant && !s.join.includes(M.h)) { toast(`${heroN(M.h)} aún no está en tu escuadrón`); return res(); } if (M.req && !can(M.req)) { toast(`Necesitas ${D().HABILIDADES[M.req].n} para entrar`); return res(); }
    const st = s.dg[id] = s.dg[id] || { i: 0, got: [] };
    if (!punto && st.jefe && st.i >= M.salas.length) st.i = 0;
    const own = !ROOT;
    const el = screen('pm-dg', `<canvas class="pm-dgcv"></canvas>
      <div class="pm-top"><button class="pm-x" data-x>Salir</button><div class="pm-tt"><small>${M.sant ? `Santuario de ${esc(heroN(M.h))} · 4 poderes definitivos` : `${st.jefe ? 'Revancha' : 'Mazmorra opcional'}`}</small><b>${esc(M.n)}</b></div><span class="pm-ryo">${cvTag(icon('ryo', 3), 'sm')}<b data-ryo>${s.ryo}</b></span></div>
      <div class="pm-dgbar"><div class="pm-rooms">${M.salas.map((r, i) => `<i class="k-${r.k}" data-r="${i}"></i>`).join('')}</div></div>
      <div class="pm-dgcmd"><div class="pm-panel pm-dgnext"><small>Siguiente sala</small><b data-nx></b><em data-ex></em>${M.sant ? '' : levelTag(dungeonLv(M, st.jefe))}</div><button class="pm-a big" data-go><i>A</i><span data-gl>Avanzar</span></button><button class="pm-b" data-skip hidden><i>B</i><span>Seguir de largo</span></button></div>`);
    if (M.sant) root().dataset.hero = M.h; else delete root().dataset.hero; const cv = el.querySelector('.pm-dgcv'), g = cv.getContext('2d'); let Wd, Hd, SC, alive = true, busy = false;
    const lead = M.sant ? M.h : team3()[0], spr = (K.rpgPx && K.rpgPx._C && K.rpgPx._C[lead]) ? K.rpgPx.sprite(lead) : (K.rpgPx && K.rpgPx.sprite('kaito'));
    const fit = () => { const sw = innerWidth, sh = innerHeight; SC = Math.max(2, Math.round(Math.min(sw, sh) / (sh > sw ? 190 : 240))); Wd = Math.ceil(sw / SC); Hd = Math.ceil(sh / SC); cv.width = Wd; cv.height = Hd; cv.style.width = Wd * SC + 'px'; cv.style.height = Hd * SC + 'px'; };
    fit(); addEventListener('resize', fit);
    const SP = 90; let hx = Math.min(st.i, M.salas.length - 1) * SP, tx = hx, cam = hx; const pal = M.pal; const parts = []; const t0 = performance.now(); let shake = 0;
    const rock = (x, y) => { const h = Math.sin(x * .05) * 8 + Math.sin(x * .13 + y) * 5 + Math.sin(x * .31) * 2; return h; };
    const drawRoom = (k, x, y, t, done, r) => { if (k === 'pelea') { g.fillStyle = done ? '#5a5a6a' : '#e8d8b8'; g.fillRect(x - 6, y - 14, 2, 12); g.fillRect(x + 4, y - 14, 2, 12); g.fillRect(x - 9, y - 6, 8, 2); g.fillRect(x + 1, y - 6, 8, 2); if (!done) { g.fillStyle = '#e04848'; g.fillRect(x - 1, y - 18 + Math.sin(t * 4) * 1.5, 2, 3); } }
      if (k === 'cofre') { const op = done; g.fillStyle = '#6a3a1a'; g.fillRect(x - 8, y - 9, 16, 9); g.fillStyle = op ? '#3a2010' : '#8a4a22'; g.fillRect(x - 8, op ? y - 15 : y - 13, 16, op ? 3 : 5); g.fillStyle = '#f2c444'; g.fillRect(x - 8, y - 7, 16, 1); g.fillRect(x - 1, y - 9, 2, 3); if (!op) { const a = .4 + Math.sin(t * 3) * .3; g.fillStyle = `rgba(255,230,140,${a})`; g.fillRect(x - 10, y - 17, 1, 1); g.fillRect(x + 9, y - 13, 1, 1); } }
      if (k === 'fuente') { g.fillStyle = '#6a7a8a'; g.fillRect(x - 9, y - 6, 18, 6); g.fillStyle = '#8ae0ff'; g.fillRect(x - 7, y - 7, 14, 2); for (let i = 0; i < 4; i++) { const yy = y - 8 - ((t * 20 + i * 5) % 16); g.fillStyle = `rgba(160,240,255,${1 - ((t * 20 + i * 5) % 16) / 16})`; g.fillRect(x - 3 + i * 2, yy, 1, 2); } }
      if (k === 'secreto') { g.fillStyle = shade(pal.roca, -.2); g.fillRect(x - 9, y - 22, 18, 22); g.fillStyle = done ? '#120a10' : shade(pal.roca, .1); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) g.fillRect(x - 8 + i * 6 + (j % 2) * 3, y - 21 + j * 5, 5, 4); if (!done) { g.fillStyle = `rgba(255,240,180,${.3 + Math.sin(t * 2) * .2})`; g.fillRect(x - 1, y - 16, 1, 10); g.fillRect(x + 2, y - 10, 3, 1); } else { g.fillStyle = '#000'; g.fillRect(x - 6, y - 18, 12, 18); } }
      if (k === 'sello') { g.fillStyle = done ? '#3a3a4a' : '#5a3a8a'; g.fillRect(x - 12, y - 30, 24, 30); g.fillStyle = '#f2c444'; g.fillRect(x - 14, y - 33, 28, 3); g.fillStyle = done ? '#2a2a34' : `rgba(190,140,255,${.4 + Math.sin(t * 3) * .2})`; g.fillRect(x - 8, y - 26, 16, 26); g.fillStyle = '#fff0c0'; g.font = '9px serif'; g.textAlign = 'center'; g.fillText(['一', '二', '三', '四'][r ? r.i : 0] || '印', x, y - 12); }
      if (k === 'jefe') { g.fillStyle = '#2a0a0a'; g.fillRect(x - 16, y - 36, 32, 36); g.fillStyle = done ? '#4a3a3a' : '#a8202a'; g.fillRect(x - 18, y - 40, 36, 5); g.fillRect(x - 15, y - 36, 4, 36); g.fillRect(x + 11, y - 36, 4, 36); g.fillRect(x - 13, y - 31, 26, 3); if (!done) { g.fillStyle = `rgba(255,60,60,${.25 + Math.sin(t * 3) * .15})`; g.fillRect(x - 11, y - 28, 22, 28); } g.fillStyle = '#f2c444'; g.font = '10px serif'; g.textAlign = 'center'; g.fillText(D().MALOS[M.jefe].kan, x, y - 15); } };
    const shade = (hex, k) => { const c = HX(hex); const f = k > 0 ? (v) => Math.round(v + (255 - v) * k) : (v) => Math.round(v * (1 + k)); return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`; };
    const frame = (now) => { if (!alive) return; const t = Math.max(0, now - t0) / 1000; const gy = Math.round(Hd * (Hd > Wd ? .64 : .7));
      hx += Math.sign(tx - hx) * Math.min(Math.abs(tx - hx), 1.4); cam += (hx - cam) * .12; const ox = Math.round(Wd * .38 - cam) + (shake > 0 ? Math.round((Math.random() - .5) * 4) : 0); shake = Math.max(0, shake - 1);
      g.fillStyle = pal.fondo; g.fillRect(0, 0, Wd, Hd);
      // capas de roca con paralaje
      [[.25, -.45, -.12], [.5, -.3, .02], [.8, -.16, .1]].forEach(([f, hy, lt]) => { g.fillStyle = shade(pal.roca, lt - .2 + f * .1); for (let x = 0; x < Wd; x++) { const wx = x - ox * f; const top = Math.round(Hd * (.18 + f * .08) + rock(wx, f * 10) * (1 + f)); g.fillRect(x, 0, 1, Math.max(0, top - Hd * .1)); const bot = Math.round(gy - 10 - f * 14 + rock(wx + 99, f) * .8); g.fillRect(x, bot, 1, Hd - bot); }
        // estalactitas
        for (let i = -2; i < Wd / 22 + 2; i++) { const wx = Math.floor((-ox * f) / 22) + i, sx = Math.round(wx * 22 + ox * f), hh = 6 + ((wx * 37) % 11 + 11) % 11 * (1 + f); g.fillRect(sx + 6, Math.round(Hd * (.08 + f * .08)), 4, hh); g.fillRect(sx + 7, Math.round(Hd * (.08 + f * .08)) + hh, 2, 3); } });
      for (let i = -1; i < Wd / 40 + 2; i++) { const wx = Math.floor(-ox * .35 / 40) + i, sx = Math.round(wx * 40 + ox * .35), hsh = ((wx * 53) % 7 + 7) % 7; if (hsh < 3) { const cy = Math.round(Hd * .42 + hsh * 9), pul = .5 + Math.sin(t * 1.5 + wx) * .3; g.fillStyle = shade(pal.luz, -.35); g.fillRect(sx, cy, 3, 8); g.fillRect(sx + 4, cy + 3, 2, 5); g.fillRect(sx - 3, cy + 4, 2, 4); g.fillStyle = pal.luz; g.globalAlpha = pul; g.fillRect(sx + 1, cy + 1, 1, 5); g.fillRect(sx + 4, cy + 4, 1, 3); g.globalAlpha = pul * .18; g.beginPath(); g.arc(sx + 2, cy + 4, 9, 0, 7); g.fill(); g.globalAlpha = 1; } else if (hsh === 5) { g.fillStyle = shade(pal.roca, -.1); const vl = 14 + (wx % 3 + 3) % 3 * 8; for (let k = 0; k < vl; k++) g.fillRect(sx + Math.round(Math.sin(k * .4 + t * .8 + wx) * 1.5), Math.round(Hd * .1) + k, 1, 1); } }
      if (pal.torii) for (let i = -1; i < Wd / 26 + 2; i++) { const wx = Math.floor(-ox * .6 / 26) + i, sx = Math.round(wx * 26 + ox * .6); g.fillStyle = '#c8301e'; g.fillRect(sx, gy - 44, 3, 40); g.fillRect(sx + 16, gy - 44, 3, 40); g.fillRect(sx - 3, gy - 46, 25, 3); g.fillStyle = '#2a1a1a'; g.fillRect(sx - 4, gy - 48, 27, 2); }
      if (pal.coral) for (let i = -1; i < Wd / 30 + 2; i++) { const wx = Math.floor(-ox * .7 / 30) + i, sx = Math.round(wx * 30 + ox * .7); g.fillStyle = i % 2 ? '#ff7a9a' : '#ffa86a'; for (let j = 0; j < 4; j++) g.fillRect(sx + j * 3, gy - 12 - ((wx * 7 + j * 5) % 9) - Math.round(Math.sin(t * 2 + j) * 1), 2, 14); }
      if (pal.sakura) for (let i = -1; i < Wd / 50 + 2; i++) { const wx = Math.floor(-ox * .5 / 50) + i, sx = Math.round(wx * 50 + ox * .5); g.fillStyle = '#4a3a3a'; g.fillRect(sx + 10, gy - 36, 3, 28); g.fillStyle = '#ffc8e0'; for (let j = 0; j < 9; j++) g.fillRect(sx + 2 + (j * 7) % 20, gy - 48 + (j * 5) % 14, 6, 4); g.fillStyle = '#ffffff'; g.fillRect(sx + 3, gy - 49, 18, 2); }
      if (pal.telon) { const ty = Math.round(Hd * .14); g.fillStyle = '#7a1a2a'; g.fillRect(0, ty, Wd, 10); for (let x = 0; x < Wd; x += 6) g.fillRect(x, ty + 10, 4, 5 + Math.round(Math.sin(x + t) * 1)); g.fillStyle = '#f2c444'; g.fillRect(0, ty + 10, Wd, 1); for (let i = -1; i < Wd / 70 + 2; i++) { const wx = Math.floor(-ox * .7 / 70) + i, sx = Math.round(wx * 70 + ox * .7); g.fillStyle = '#e8d8b8'; g.fillRect(sx + 20, ty + 22, 12, 16); g.fillStyle = '#c8202a'; g.fillRect(sx + 22, ty + 26, 3, 2); g.fillRect(sx + 27, ty + 26, 3, 2); g.fillRect(sx + 24, ty + 32, 4, 1); g.fillStyle = '#1a0f22'; g.fillRect(sx + 25, ty + 18, 2, 4); } }
      // suelo
      g.fillStyle = pal.piso; g.fillRect(0, gy, Wd, Hd - gy); g.fillStyle = shade(pal.piso, .15); g.fillRect(0, gy, Wd, 2); g.fillStyle = shade(pal.piso, -.25); for (let x = 0; x < Wd; x += 3) { const wx = x - ox; if (((wx * 13) % 17 + 17) % 17 < 3) g.fillRect(x, gy + 4 + ((wx * 7) % 9 + 9) % 9, 2, 1); }
      // antorchas
      for (let i = -1; i < Wd / 60 + 2; i++) { const wx = Math.floor(-ox / 60) + i, sx = Math.round(wx * 60 + ox + 30), sy = gy - 34; g.fillStyle = '#3a2a1a'; g.fillRect(sx, sy, 2, 8); const fl = Math.sin(t * 13 + wx) > 0 ? 1 : 0; [[12, .07], [8, .1], [4, .16]].forEach(([rr, a]) => { g.fillStyle = `rgba(255,170,60,${a + fl * .02})`; g.beginPath(); g.arc(sx + 1, sy - 3, rr, 0, 7); g.fill(); }); g.fillStyle = '#ff8a2a'; g.fillRect(sx - 1, sy - 4 - fl, 4, 4); g.fillStyle = '#ffe08a'; g.fillRect(sx, sy - 3 - fl, 2, 2); }
      // salas
      M.salas.forEach((r, i) => { const x = Math.round(i * SP + ox + SP * .5), done = i < st.i || (r.k === 'jefe' && st.jefe); if (x < -40 || x > Wd + 40) return; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 11, gy + 1, 22, 3); drawRoom(r.k, x, gy, t, done, r); });
      // camino
      g.fillStyle = shade(pal.piso, .25); for (let i = 0; i < M.salas.length - 1; i++) for (let k = 1; k < 9; k++) { const x = Math.round(i * SP + ox + SP * .5 + k * SP / 9); if (x > -2 && x < Wd + 2) g.fillRect(x, gy + 6, 2, 1); }
      // héroe
      if (spr) { const moving = Math.abs(tx - hx) > .5; const fr = moving ? spr.run[Math.floor(t * 10) % spr.run.length] : spr.idle[Math.floor(t * 4) % spr.idle.length]; const x = Math.round(hx + ox + SP * .5 - 34 - 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 22, gy + 1, 24, 3); g.drawImage(fr.cv, x, gy - 66 + 2); if (moving && Math.floor(t * 10) % 3 === 0) SX.step(); }
      // partículas del lugar
      if (parts.length < 60) parts.push({ x: Math.random() * Wd, y: pal.bicho === 'burbuja' || pal.bicho === 'brasa' ? Hd : pal.bicho === 'luciernaga' ? Hd * (.3 + Math.random() * .4) : -4, v: Math.random(), p: Math.random() * 6 });
      parts.forEach(q => { const b = pal.bicho; if (b === 'luciernaga') { q.x += Math.sin(t + q.p) * .3; q.y += Math.cos(t * .7 + q.p) * .2; const on = Math.sin(t * 3 + q.p * 5) > 0; if (on) { g.fillStyle = 'rgba(200,255,140,.25)'; g.fillRect(q.x - 1, q.y - 1, 3, 3); g.fillStyle = pal.luz; g.fillRect(q.x, q.y, 1, 1); } }
        else if (b === 'burbuja' || b === 'brasa') { q.y -= .3 + q.v * .5; q.x += Math.sin(t * 2 + q.p) * .2; g.fillStyle = b === 'brasa' ? (q.v > .5 ? '#ff6a3a' : '#ffc06a') : 'rgba(180,250,255,.7)'; g.fillRect(q.x, q.y, b === 'burbuja' && q.v > .6 ? 2 : 1, b === 'burbuja' && q.v > .6 ? 2 : 1); if (q.y < -4) { q.y = Hd + 2; q.x = Math.random() * Wd; } }
        else { const sp = b === 'lluvia' ? 3 : b === 'gota' ? 1.6 : b === 'pluma' ? .25 : b === 'chispa' ? .6 : .35; q.y += sp * (.6 + q.v); q.x += b === 'lluvia' ? -1 : b === 'nieve' || b === 'pluma' ? Math.sin(t + q.p) * .3 : 0;
          g.fillStyle = b === 'lluvia' ? 'rgba(255,220,170,.5)' : b === 'gota' ? 'rgba(160,230,255,.8)' : b === 'pluma' ? '#1a1a26' : b === 'chispa' ? '#ffd25a' : (q.v > .7 ? '#ffc8e0' : '#ffffff'); if (b === 'lluvia') g.fillRect(q.x, q.y, 1, 3); else if (b === 'pluma') { g.fillRect(q.x, q.y, 3, 1); g.fillRect(q.x + 1, q.y + 1, 1, 1); } else g.fillRect(q.x, q.y, 1, b === 'gota' ? 2 : 1); if (q.y > Hd) { q.y = -4; q.x = Math.random() * Wd; } } });
      // viñeta de luz
      const vg = g.createRadialGradient(Wd * .4, gy - 20, 20, Wd * .4, gy - 20, Wd * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, Wd, Hd);
      requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
    const nx = el.querySelector('[data-nx]'), ex = el.querySelector('[data-ex]'), go = el.querySelector('[data-go]'), gl = el.querySelector('[data-gl]'), sk = el.querySelector('[data-skip]');
    const hud = () => { const r = M.salas[st.i]; el.querySelectorAll('.pm-rooms i').forEach((e, i) => { e.className = `k-${M.salas[i].k} ${i < st.i ? 'ok' : i === st.i ? 'now' : ''}`; }); el.querySelector('[data-ryo]').textContent = S().ryo;
      if (!r) { nx.textContent = M.sant ? '¡Santuario completo!' : '¡Mazmorra completa!'; ex.textContent = M.sant ? 'Los 4 poderes definitivos son tuyos.' : st.rev ? 'Ya venciste la revancha del jefe.' : 'Vuelve cuando quieras: el jefe acepta revancha.'; gl.textContent = 'Salir'; sk.hidden = true; return; }
      const sh = r.k === 'sello' ? shadowOf(M, r) : null; nx.textContent = r.k === 'jefe' ? D().MALOS[M.jefe].n : sh ? sh.n : SALA_N[r.k]; if (sh) { const got = (s.pwDef[M.h] || []).includes(defPowers(M.h)[r.i]); ex.textContent = r.req && !can(r.req) ? `Sellado: vuelve con ${D().HABILIDADES[r.req].n}` : `Piso ${r.i + 1} · nivel recomendado ${sh.lv} · tu equipo ${teamLv()}${got ? ' · ya ganado' : ''}`; gl.textContent = r.req && !can(r.req) ? 'Salir' : '¡A pelear!'; sk.hidden = !got; return; } ex.textContent = r.k === 'pelea' ? `${r.f.length} enemigos · Nv. ${M.lv}` : r.k === 'cofre' ? 'Algo brilla dentro' : r.k === 'fuente' ? 'El equipo descansa y se guarda el avance' : r.k === 'secreto' ? `Tras la pared hay un guardián de nivel ${M.lv + 2}` : (st.jefe ? 'Revancha: más fuerte, suelta Tamahagane' : `Nivel ${D().MALOS[M.jefe].lv} · jefe opcional`);
      gl.textContent = r.k === 'pelea' || r.k === 'jefe' ? '¡A pelear!' : r.k === 'cofre' ? 'Abrir' : r.k === 'secreto' ? 'Romper la pared' : 'Descansar'; sk.hidden = r.k !== 'secreto'; };
    const walkTo = (i) => new Promise(r => { tx = i * SP; const chk = () => Math.abs(tx - hx) < .6 ? r() : setTimeout(chk, 50); chk(); });
    let pelea = false;
    puntoActivo = () => ({ id, i: st.i, pelea });
    const mover = () => { hud(); return walkTo(Math.min(st.i, M.salas.length - 1)); };
    const combatir = async (foes, opts, premio) => {
      pelea = true;
      try {
        return await fight(foes, { ...opts, place: M.p, bg: id, alGanar: () => {
          pelea = false;
          st.i++;
          premio?.();
        } });
      } finally { pelea = false; }
    };
    const run = async (skip, retomar = false) => {
      if (!alive || busy || pausada() || (skip && sk.hidden)) return;
      busy = true;
      const i = st.i, r = M.salas[i];
      let got;
      const tesoro = () => {
        if (st.got.includes(i)) return;
        st.got.push(i);
        got = give({ it: [r.it] });
      };
      try {
        if (!r) { exit(); return; }
        if (!retomar) SX.sel();
        if (skip || r.k === 'fuente' || r.k === 'cofre') {
          if (!skip && r.k === 'fuente') {
            SX.fan(); el.classList.add('heal'); await wait(900); el.classList.remove('heal');
            toast('El equipo descansó. Avance guardado.');
          }
          st.i++;
          if (!skip && r.k === 'cofre') tesoro();
          if (got) await rewardCard(M.n, got, '¡Cofre abierto!');
          else save();
        } else if (r.k === 'pelea') {
          const out = await combatir(r.f, { lv: M.lv, title: M.n });
          if (!out.win) { await say('tetsu', 'Retirarse también es de sabios. Sube de nivel y vuelve: la mazmorra te espera donde la dejaste.'); talkEnd(); exit(); return; }
          shake = 10; toast(`+${out.xp} exp · +${out.ryo} ryō`);
        } else if (r.k === 'secreto') {
          const foes = M.salas.filter(x => x.k === 'pelea').pop().f.concat(['roca']).slice(0, 3);
          if (!retomar) { shake = 14; SX.clang(); }
          const out = await combatir(foes, { lv: M.lv + 2, title: 'Pasadizo secreto' }, tesoro);
          if (!out.win) { toast('El guardián del pasadizo es muy fuerte. Puedes seguir de largo.'); return; }
          if (got) await rewardCard('Pasadizo secreto', got, '¡Tesoro escondido!');
        } else if (r.k === 'sello') {
          if (r.req && !can(r.req)) { await say(M.h, `Una puerta de nubes sella el último piso. Volveremos cuando tengamos ${D().HABILIDADES[r.req].n}.`); talkEnd(); exit(); return; }
          const sh = shadowOf(M, r), pw = defPowers(M.h)[r.i];
          if (!retomar && teamLv() < sh.lv - 4) { const v = await say(M.h, `Mi sombra del piso ${r.i + 1} es muy fuerte (nivel ${sh.lv}). Somos nivel ${teamLv()}. ¿Lo intentamos igual?`, [{ t: 'Sí, ¡vamos!', v: 1 }, { t: 'Mejor vuelvo luego', v: 0 }]); talkEnd(); if (!v) { exit(); return; } }
          if (!retomar) await bossIntro(sh);
          const nuevo = !(s.pwDef[M.h] || []).includes(pw);
          const out = await combatir(['sombra:' + M.h], { boss: 'sombra:' + M.h, lv: sh.lv, title: sh.n }, () => {
            if (!nuevo) return;
            (s.pwDef[M.h] ||= []).push(pw);
            if (r.i === 3) got = give({ ryo: 1500, it: ['tamahagane'] });
          });
          if (!out.win) { toast('La sombra ganó esta vez. Sube de nivel o cambia el equipo, y vuelve.'); exit(); return; }
          if (nuevo) await powerCine(M.h, pw);
          if (got) await rewardCard(M.n, got, '¡Santuario completo!');
        } else if (r.k === 'jefe') {
          const B = D().MALOS[M.jefe], primera = !st.jefe, revancha = !primera && !st.rev, poderes = [];
          if (!retomar) await bossIntro(B, st.jefe);
          const out = await combatir([M.jefe], { boss: M.jefe, lv: B.lv + (primera ? 0 : 6), title: B.n }, () => {
            if (primera) {
              st.jefe = 1;
              got = give(M.rew);
              for (const [h, pw] of M.pw) {
                const lista = s.pwDef[h] ||= [];
                if (!lista.includes(pw)) { lista.push(pw); poderes.push([h, pw]); }
              }
              QS().forEach(check);
            } else if (revancha) { st.rev = 1; got = give({ it: ['tamahagane'], ryo: 500 }); }
            else got = give({ ryo: 300 });
          });
          if (!out.win) { toast('¡Casi! Mejora tu equipo y vuelve.'); exit(); return; }
          await rewardCard(B.n, got, primera ? '¡Jefe opcional vencido!' : revancha ? '¡Revancha ganada!' : 'Otra vez vencido');
          for (const [h, pw] of poderes) await powerCine(h, pw);
          if (primera) await flush();
        }
        await mover();
      } finally { busy = false; }
    };
    const exit = () => { alive = false; puntoActivo = null; if (ROOT) delete ROOT.dataset.hero; removeEventListener('resize', fit); removeEventListener('keydown', key); if (own) close(); res(); };
    const key = (ev) => { if (pausada() || busy) return; if (ev.key === 'Enter' || ev.key === 'a' || ev.key === ' ') run(); if (ev.key === 'b') run(true); if (ev.key === 'Escape') exit(); };
    addEventListener('keydown', key); go.onclick = () => run(); sk.onclick = () => run(true);
    el.querySelector('[data-x]').onclick = () => { if (!busy) { SX.back(); exit(); } };
    hud();
    if (punto?.pelea === true && ['pelea', 'secreto', 'sello', 'jefe'].includes(M.salas[st.i]?.k)) run(false, true);
  });
  // entrada del jefe: pantalla oscura, sello rojo con su kanji y su frase
  const bossIntro = (B, rematch) => new Promise(res => { SX.boss(); const r = root(), e = document.createElement('div'); e.className = 'pm-boss'; e.style.setProperty('--c', B.c || '#a8202a');
    e.innerHTML = `<div class="pm-bstripe"></div><div class="pm-bseal">${esc(B.kan)}</div><div class="pm-bname"><small>${rematch ? 'Revancha' : 'Jefe opcional'} · Nivel ${B.lv + (rematch ? 6 : 0)}</small><b>${esc(B.n)}</b><p>«${esc(B.lines[0])}»</p></div>`; r.appendChild(e); setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); res(); }, 450); }, 2600); });
  // poder definitivo desbloqueado: sello estilo goshuin
  const powerCine = (h, pw) => new Promise(res => { const r = root(), e = document.createElement('div'); e.className = 'pm-pow'; SX.fan(); const hh = H()[h] || {};
    e.innerHTML = `<div class="pm-rays"></div><div class="pm-panel pm-powb" style="--c:${hh.c || '#f2c444'}">${heroMed(h, 'big')}<small>Poder definitivo de ${esc(heroN(h))}</small><b>${esc(powerN(h, pw))}</b><span class="pm-stamp">${esc(hh.kan || '力')}</span><p>Ya puedes ponerlo en uno de sus 4 botones.</p><button class="pm-a" data-ok><i>A</i><span>¡Genial!</span></button></div>`;
    r.appendChild(e); e.querySelector('[data-ok]').onclick = () => { SX.sel(); e.remove(); res(); }; });

  // ------------------------------------------------------------------ mundo completado
  const worldStats = () => { const s = S(); const T = temples(), SA = santuarios(), DG = dungeons().filter(d => !D().MAZMORRAS[d.id].post || postOK()), QQ = QS(), HB = Object.keys(D().HABILIDADES);
    const parts = [['Templos salvados', T.filter(t => t.saved).length, T.length], ['Poderes definitivos', SA.reduce((a, x) => a + x.pisos, 0), SA.length * 4], ['Mazmorras opcionales', DG.filter(d => d.done).length, Object.keys(D().MAZMORRAS).length], ['Encargos cumplidos', QQ.filter(q => s.q[q.id] && s.q[q.id].st === 'hecho').length, QQ.length], ['Armas definitivas', Object.keys(D().CLASE).filter(h => s.own[h + '_wX']).length, Object.keys(D().CLASE).length], ['Habilidades', HB.filter(can).length, HB.length]];
    const pct = Math.floor(parts.reduce((a, [, n, t]) => a + n / t, 0) / parts.length * 100); return { parts, pct }; };
  const world = (back) => new Promise(res => { const s = S(), L = D().LUGARES, HB = D().HABILIDADES; const { parts, pct } = worldStats();
    const el = screen('pm-world', `${top('Mundo completado', `${pct} %`)}
      <div class="pm-panel pm-wbar"><div class="pm-pct"><i style="width:${pct}%"></i><b>${pct} %</b></div><ul>${parts.map(([n, a, b]) => `<li class="${a >= b ? 'ok' : ''}"><span>${n}</span><b>${a}/${b}</b></li>`).join('')}</ul></div>
      <div class="pm-panel pm-habs"><small class="pm-cap">Habilidades del camino</small><div>${Object.entries(HB).map(([k, a]) => `<span class="pm-hab ${can(k) ? 'on' : ''}" title="${esc(a.d)}"><i>${can(k) ? a.kan : '？'}</i><b>${can(k) ? esc(a.n) : '???'}</b><small>${can(k) ? esc(a.d) : a.post ? 'Después del final' : `Salva ${esc(L[a.p] ? L[a.p].n : '')}`}</small></span>`).join('')}</div></div>
      <div class="pm-two"><div class="pm-panel pm-tlist"><small class="pm-cap">Templos por salvar, en orden</small><ol>${temples().map((t, i) => `<li class="${t.saved ? 'ok' : t.next ? 'now' : ''}"><span class="pm-seal" style="--c:${(L[t.place] || { c: '#7a5aa0' }).c}">${(L[t.place] || { kan: '空' }).kan}</span><span><b>${esc(t.n)}</b><small>${t.saved ? 'Salvado' : t.next ? 'Siguiente' : 'Por salvar'}</small></span></li>`).join('')}</ol></div>
      <div class="pm-panel pm-slist"><small class="pm-cap">Santuarios de los héroes</small>${santuarios().map(x => `<button data-s="${x.id}" class="${x.open ? '' : 'off'}">${heroMed(x.h, 'sm')}<span><b>${esc(x.n)}</b><small>${esc(L[x.place].n)} · ${x.last && !x.open ? 'Despierta después del final, con los otros 13 completos' : x.joined ? (can(x.req) ? x.recommended ? `Piso ${x.pisos + 1} · Nv. ${x.recommended}` : 'Completado' : `necesita ${esc(HB[x.req].n)}`) : 'héroe por conocer'}</small></span><em>${[0, 1, 2, 3].map(i => `<i class="${i < x.pisos ? 'on' : ''}"></i>`).join('')}</em></button>`).join('')}</div></div>`);
    onX(el, () => { res(); back ? back() : close(); });
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { const x = santuarios().find(z => z.id === b.dataset.s); if (!x.open) { SX.no(); toast(x.joined ? `Necesitas ${HB[x.req].n}` : 'Ese héroe todavía no se une'); return; } await enter(x.id); world(back).then(res); }); });

  // ------------------------------------------------------------------ pantalla de ciudad (para probar sin el mapa)
  const town = (place) => new Promise(res => { const s = S(); const L = D().LUGARES; place = place || Object.keys(L).filter(p => L[p].ch <= s.ch).pop() || 'hoshimura';
    const draw = () => { const s = S(); const ps = Object.keys(L).filter(p => L[p].ch <= s.ch || (p === 'izumo' && postOK())); const ppl = npcs(place); const dgs = dungeons().filter(d => d.place === place); const tr = track(); const pk = pickups(place);
      const el = screen('pm-town', `${top(L[place].n, 'Ciudad')}
        <div class="pm-places">${ps.map(p => `<button data-p="${p}" class="${p === place ? 'on' : ''}"><span class="pm-seal" style="--c:${L[p].c}">${L[p].kan}</span><small>${esc(L[p].n)}</small></button>`).join('')}</div>
        <div class="pm-two"><div class="pm-panel pm-people"><small class="pm-cap">Gente</small>${ppl.map(n => `<button data-n="${n.id}">${n.face ? `<img src="${n.face.toDataURL()}" alt="">` : ''}<span>${esc(n.n)}</span>${n.mark ? `<i class="pm-mk ${n.mark === '?' ? 'q' : ''}">${n.mark}</i>` : ''}</button>`).join('') || '<p class="pm-empty">No hay nadie por aquí.</p>'}
          ${pk.length ? `<small class="pm-cap">Algo brilla en el suelo</small>${pk.map((o, i) => `<button data-pk="${i}" class="pm-pk">${icoTag(o.it, 'sm')}<span>${esc(itemN(o.it))}</span><i class="pm-mk">✦</i></button>`).join('')}` : ''}</div>
        <div class="pm-panel pm-acts"><small class="pm-cap">Qué hacer</small>
          ${dgs.map(d => `<button data-d="${d.id}" class="pm-dgb ${d.open ? '' : 'off'}"><span class="pm-seal" style="--c:${D().MAZMORRAS[d.id].pal.luz}">${D().MAZMORRAS[d.id].kan}</span><span><b>${esc(d.n)}</b><small>${d.open ? (d.done ? 'Completada · revancha' : 'Mazmorra opcional') : d.req && !can(d.req) ? `Necesita ${esc(D().HABILIDADES[d.req].n)}` : 'Cerrada por ahora'}</small>${levelTag(d.recommended)}</span></button>`).join('')}
          ${santuarios().filter(x => x.place === place && x.joined).map(x => `<button data-sa="${x.id}" class="pm-dgb ${x.open ? '' : 'off'}">${heroMed(x.h, 'xs')}<span><b>${esc(x.n)}</b><small>${x.open ? `Poderes definitivos ${x.pisos}/4` : `Necesita ${esc(D().HABILIDADES[x.req].n)}`}</small>${x.recommended ? levelTag(x.recommended) : ''}</span></button>`).join('')}
          ${D().TIENDAS[place] ? `<button data-shop><b>${esc(D().TIENDAS[place].n)}</b><small>Armas y armaduras</small></button>` : ''}
          <button data-fight><b>Explorar los alrededores</b><small>Pelea y busca cosas</small></button>
          <button data-j><b>Diario de encargos</b><small>${tr ? 'Siguiendo: ' + esc(tr.name) : 'Misiones secundarias'}</small></button>
          <button data-w><b>Mundo completado</b><small>${worldStats().pct} % · templos, santuarios y habilidades</small></button>
          <button data-g><b>Equipo</b><small>Arma y armadura de cada héroe</small></button>
          ${tr ? `<div class="pm-compass"><i style="--a:${Math.atan2(tr.y - mundo(place)[1], tr.x - mundo(place)[0]) + Math.PI / 2}rad"></i><span><small>Brújula</small><b>${esc(tr.step)}</b><em>${tr.place === place ? 'Aquí mismo' : esc(L[tr.place] ? L[tr.place].n : '')}</em></span></div>` : ''}</div></div>`);
      onX(el, () => { res(); close(); });
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { SX.sel(); place = b.dataset.p; visit(place); draw(); });
      el.querySelectorAll('[data-n]').forEach(b => b.onclick = async () => { SX.sel(); await talk(b.dataset.n); draw(); });
      el.querySelectorAll('[data-pk]').forEach(b => b.onclick = async () => { pick(place, +b.dataset.pk); await flush(); draw(); });
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { const d = dungeons().find(x => x.id === b.dataset.d); if (!d.open) { SX.no(); toast(d.req && !can(d.req) ? `Necesitas ${D().HABILIDADES[d.req].n}` : 'Avanza en la historia para abrir esta mazmorra'); return; } await enter(d.id); draw(); });
      const sh = el.querySelector('[data-shop]'); if (sh) sh.onclick = () => shop(place, draw);
      el.querySelector('[data-j]').onclick = () => journal(draw); el.querySelector('[data-w]').onclick = () => world(draw); el.querySelectorAll('[data-sa]').forEach(b => b.onclick = async () => { const x = santuarios().find(z => z.id === b.dataset.sa); if (!x.open) { SX.no(); toast(`Necesitas ${D().HABILIDADES[x.req].n}`); return; } await enter(x.id); draw(); }); el.querySelector('[data-g]').onclick = () => gear(null, draw);
      el.querySelector('[data-fight]').onclick = async () => { const F = window.KRPG && window.KRPG.FOES; const want = QS().map(cur).filter(p => p && p.k === 'vencer' && p.p === place).map(p => p.f); const pool = { hoshimura: ['brote'], bosque: ['brote', 'hongo'], kurama: ['zumbi', 'tengu_il'], rio: ['lodo', 'koral'], inari: ['kitsu_il', 'chispa'], gion: ['kitsu_il', 'linci'], asakusa: ['chispa', 'galo'], ryugu: ['koral', 'nessi'], zojoji: ['trolli', 'sinnombre'], aokigahara: ['sinnombre2', 'linci'], fuji: ['pegi', 'trolli'], izumo: ['trolli', 'pegi'] }[place] || ['brote'];
        const foes = want.length && !D().MALOS[want[0]] ? [want[0], pool[0], want[0]] : want.length ? [want[0]] : [pool[0], pool[pool.length - 1]]; const boss = D().MALOS[foes[0]] ? foes[0] : null;
        const out = await fight(foes, { place, lv: (L[place].ch + 1) * 2, boss }); if (out.win) toast(`¡Victoria! +${out.xp} exp · +${out.ryo} ryō`); await flush(); draw(); }; };
    visit(place); draw(); });

  // addCofre: el mapa registra cofres de los secretos de la vista giratoria (rpg-mapa.js SECRETS)
  K.rpgM = { addCofre: (id, r) => { if (!COFRES[id]) COFRES[id] = r; }, cofre, can, temples, santuarios, world, npcs, talk, dungeons, enter, puntoGuardado, reanudar, track, pickups, pick, bonus, onWin, visit, hasDef, journal, gear, shop, forge, town, close, icon, iconOf, npcFace, state: S, save, _accept: (id) => accept(qById(id)) };
})();
