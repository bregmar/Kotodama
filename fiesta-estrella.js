// fiesta-estrella.js — cinemática de la casilla de la ESTRELLA DORADA (casilla ⭐ 'bev' de cada tablero).
// Pedido de Mario 2026-12-18: «que lo que sucede cuando caes en la casilla de la estrella dorada tenga una animación cinemática
// de primera, al estilo de una película animada de cine. Memorable, premium, estilo consola. Sorpréndeme: algo distinto en cada mapa».
// Secuencia (≈6 s, se puede saltar tocando la pantalla):
//   1) golpe de luz, franjas de cine y una estrella dorada 3D sale girando de la casilla (toma desde abajo, de héroe);
//   2) la estrella sale disparada hacia el templo del mapa y la cámara la sigue con un barrido;
//   3) toma abierta del templo con un efecto propio de cada mapa y el título que cae letra por letra con su sello en kanji:
//      Sensō-ji tormenta de Raijin (rayos y tambores) · Chureito tornado de pétalos · Katsuō-ji lluvia de darumas ·
//      Kinkaku-ji fénix dorado · Ginkaku-ji sale la luna llena · Namba Yasaka el león abre los ojos y ruge · Nara linternas al cielo;
//   4) la estrella regresa en picada al personaje: onda dorada, estrellitas y festejo. Después sigue el evento de siempre.
// Música orquestal sintetizada aquí mismo (metales, cuerdas, coro, taiko, koto, campanas) con reverberación; distinta por mapa.
// Sin luces nuevas (recompilar materiales congela el iPad): la noche/tormenta se hace bajando la intensidad de las luces que ya hay
// y con una cúpula de cielo propia. Todo lo creado se libera al terminar. localStorage.kFzEstrella = '0' la apaga.
(() => {
const G = K.games = K.games || {};
const T = () => window.THREE, S = () => G._fz && G._fz();
const rnd = (a, b) => a + Math.random() * (b - a);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => cl((t - a) / (b - a)); // 0..1 dentro del tramo
const eOut = (k) => 1 - Math.pow(1 - k, 3), eIn = (k) => k * k * k, eIO = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const off = () => { try { return localStorage.kFzEstrella === '0'; } catch (e) { return false; } };

// =====================================================================================================
// MÚSICA: pequeña orquesta sintetizada con reverberación
// =====================================================================================================
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
let NB = null; const noiseBuf = (a) => { if (NB && NB.sampleRate === a.sampleRate) return NB; const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (NB = b); };
let IR = null; const impulse = (a) => { if (IR && IR.sampleRate === a.sampleRate) return IR; const n = Math.floor(a.sampleRate * 2.4), b = a.createBuffer(2, n, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { const k = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.6) * (i < 400 ? i / 400 : 1); } } return (IR = b); };
const bus = (vol = 1, music = false) => { const a = K.sfx && K.sfx.on && K.ac && K.ac(); if (!a) return null;
  const out = a.createGain(); out.gain.value = vol; const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3.5; comp.attack.value = .004; comp.release.value = .2;
  const rv = a.createConvolver(); rv.buffer = impulse(a); const rs = a.createGain(); rs.gain.value = .32; out.connect(comp); rs.connect(rv); rv.connect(comp); comp.connect(music ? a.destination : (G.FZK?.fxOut?.(a) || a.destination));
  const B = { a, out, rs, t0: a.currentTime + .03, fade(ms = 300) { try { out.gain.setTargetAtTime(0, a.currentTime, ms / 3000); rs.gain.setTargetAtTime(0, a.currentTime, ms / 3000); } catch (e) { } } };
  return B; };
const at = (B, t) => B.t0 + t;
const dest = (B, node, wet = 1) => { node.connect(B.out); if (wet) { const g = B.a.createGain(); g.gain.value = wet; node.connect(g); g.connect(B.rs); } };
const envG = (B, t, d, v, atk = .02, rel = .25) => { const g = B.a.createGain(), s = at(B, t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + atk); g.gain.setValueAtTime(v, s + Math.max(atk, d - rel)); g.gain.linearRampToValueAtTime(0, s + d); return g; };
const osc = (B, ty, f, t, d, det = 0) => { const o = B.a.createOscillator(); o.type = ty; o.frequency.value = f; o.detune.value = det; o.start(at(B, t)); o.stop(at(B, t + d + .05)); return o; };
const vib = (B, o, t, d, rate = 5.5, depth = 7) => { const l = B.a.createOscillator(), g = B.a.createGain(); l.frequency.value = rate; g.gain.value = depth; l.connect(g); g.connect(o.detune); l.start(at(B, t)); l.stop(at(B, t + d + .05)); };
const I = {
  brass(B, m, t, d, v = .06) { const f = mf(m), lp = B.a.createBiquadFilter(), s = at(B, t); lp.type = 'lowpass'; lp.Q.value = 1.2; lp.frequency.setValueAtTime(350, s); lp.frequency.linearRampToValueAtTime(1500 + f * 2.2, s + .07); lp.frequency.exponentialRampToValueAtTime(900 + f, s + .45);
    const g = envG(B, t, d, v, .035, .22); [-9, 0, 8].forEach(dt => { const o = osc(B, 'sawtooth', f, t, d, dt); vib(B, o, t + .25, d, 5.2, 5); o.connect(lp); }); lp.connect(g); dest(B, g, .9); },
  strings(B, m, t, d, v = .035) { const f = mf(m), lp = B.a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800 + f; lp.Q.value = .5; const g = envG(B, t, d, v, Math.min(.35, d * .4), Math.min(.6, d * .4));
    [-14, -5, 5, 13].forEach(dt => { const o = osc(B, 'sawtooth', f, t, d, dt); vib(B, o, t, d, 5 + Math.random(), 6); o.connect(lp); }); lp.connect(g); dest(B, g, 1.2); },
  choir(B, m, t, d, v = .03) { const f = mf(m), bp = B.a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = .6; const g = envG(B, t, d, v, .3, .5);
    [-10, 0, 11].forEach(dt => { const o = osc(B, 'triangle', f, t, d, dt); vib(B, o, t, d, 4.8, 9); o.connect(bp); }); const o2 = osc(B, 'sine', f, t, d); o2.connect(g); bp.connect(g); dest(B, g, 1.4); },
  flute(B, m, t, d, v = .05) { const f = mf(m), g = envG(B, t, d, v, .07, .2), o = osc(B, 'sine', f, t, d); vib(B, o, t + .15, d, 5.4, 14); o.connect(g); const o2 = osc(B, 'triangle', f * 2, t, d); const g2 = B.a.createGain(); g2.gain.value = .12; o2.connect(g2); g2.connect(g);
    const n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); const bp = B.a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; const gn = envG(B, t, Math.min(d, .25), v * .5, .02, .15); n.connect(bp); bp.connect(gn); n.start(at(B, t)); n.stop(at(B, t + .3)); dest(B, gn, .8); dest(B, g, 1); },
  koto(B, m, t, v = .07, d = 1.1) { const f = mf(m), s = at(B, t), g = B.a.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .004); g.gain.exponentialRampToValueAtTime(.0004, s + d);
    const o = osc(B, 'triangle', f * 1.012, t, d); o.frequency.setValueAtTime(f * 1.012, s); o.frequency.exponentialRampToValueAtTime(f, s + .06); o.connect(g); const o2 = osc(B, 'sine', f * 2, t, d * .5); const g2 = B.a.createGain(); g2.gain.value = .35; o2.connect(g2); g2.connect(g);
    const o3 = osc(B, 'sawtooth', f, t, .08); const g3 = B.a.createGain(); g3.gain.setValueAtTime(.25, s); g3.gain.exponentialRampToValueAtTime(.001, s + .08); o3.connect(g3); g3.connect(g); dest(B, g, .7); },
  bell(B, m, t, v = .045, d = 1.8) { const f = mf(m), s = at(B, t); [[1, 1, d], [2.76, .35, d * .5], [5.4, .18, d * .3], [8.9, .07, d * .2]].forEach(([r, a, dd]) => { if (f * r > 15000) return; const g = B.a.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * a, s + .003); g.gain.exponentialRampToValueAtTime(.0003, s + dd); osc(B, 'sine', f * r, t, dd).connect(g); dest(B, g, 1); }); },
  taiko(B, t, v = .32, f0 = 118) { const s = at(B, t), g = B.a.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .005); g.gain.exponentialRampToValueAtTime(.0005, s + .7); const o = osc(B, 'sine', f0, t, .7); o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f0 * .42, s + .4); o.connect(g); dest(B, g, .5);
    const n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); const lp = B.a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; const gn = B.a.createGain(); gn.gain.setValueAtTime(v * .7, s); gn.gain.exponentialRampToValueAtTime(.0005, s + .14); n.connect(lp); lp.connect(gn); n.start(s); n.stop(s + .2); dest(B, gn, .4); },
  roll(B, t, d, v = .1) { let x = 0, k = 0; while (x < d) { I.taiko(B, t + x, v * (.4 + .6 * x / d), 150); x += Math.max(.045, .16 - k * .012); k++; } },
  crash(B, t, v = .09, d = 2) { const s = at(B, t), n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); n.loop = true; const hp = B.a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3800; const g = B.a.createGain(); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0004, s + d); n.connect(hp); hp.connect(g); n.start(s); n.stop(s + d); dest(B, g, .8); },
  swell(B, t, d, v = .07) { const s = at(B, t), n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); n.loop = true; const hp = B.a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.setValueAtTime(1500, s); hp.frequency.exponentialRampToValueAtTime(6000, s + d); const g = B.a.createGain(); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + d); g.gain.linearRampToValueAtTime(0, s + d + .03); n.connect(hp); hp.connect(g); n.start(s); n.stop(s + d + .05); dest(B, g, .6); },
  whoosh(B, t, d = .45, v = .09, f0 = 400, f1 = 3200) { const s = at(B, t), n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); const bp = B.a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(f0, s); bp.frequency.exponentialRampToValueAtTime(f1, s + d); const g = B.a.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + d * .6); g.gain.linearRampToValueAtTime(0, s + d); n.connect(bp); bp.connect(g); n.start(s); n.stop(s + d + .05); dest(B, g, .5); },
  thunder(B, t, v = .3) { const s = at(B, t), n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); n.loop = true; const lp = B.a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, s); lp.frequency.exponentialRampToValueAtTime(180, s + .5); const g = B.a.createGain(); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.setTargetAtTime(v * .5, s + .05, .12); g.gain.exponentialRampToValueAtTime(.0005, s + 1.9); n.connect(lp); lp.connect(g); n.start(s); n.stop(s + 2); dest(B, g, .9); I.taiko(B, t + .02, v * .6, 70); },
  roar(B, t, v = .16) { const s = at(B, t), lp = B.a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, s); lp.frequency.linearRampToValueAtTime(1300, s + .25); lp.frequency.exponentialRampToValueAtTime(260, s + 1.4); const g = envG(B, t, 1.5, v, .08, .8);
    [62, 66, 93].forEach((f, k) => { const o = osc(B, 'sawtooth', f, t, 1.5, k * 7); o.frequency.setValueAtTime(f * .8, s); o.frequency.linearRampToValueAtTime(f * 1.1, s + .3); o.frequency.linearRampToValueAtTime(f * .7, s + 1.5); vib(B, o, t, 1.5, 22, 40); o.connect(lp); });
    const n = B.a.createBufferSource(); n.buffer = noiseBuf(B.a); n.connect(lp); n.start(s); n.stop(s + 1.5); lp.connect(g); dest(B, g, 1); },
  wood(B, t, v = .08, f = 1400) { const s = at(B, t), g = B.a.createGain(); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0004, s + .09); osc(B, 'sine', f, t, .1).connect(g); dest(B, g, .3); },
  gliss(B, root, sc, t, n = 12, dt = .035, v = .045, up = 1) { for (let k = 0; k < n; k++) { const j = up ? k : n - 1 - k, m = root + sc[j % sc.length] + 12 * Math.floor(j / sc.length); I.koto(B, m, t + k * dt, v, .7); } },
  chord(B, ins, root, iv, t, d, v) { iv.forEach(s => I[ins](B, root + s, t, d, v)); }
};
const YO = [0, 2, 5, 7, 9], MAJ = [0, 4, 7], MIN = [0, 3, 7];
// partitura por mapa: tonalidad, instrumento solista, color y melodía (nota, inicio, duración) desde el título
const SCORE = {
  sensoji: { r: 62, lead: 'brass', col: 'taiko', mel: [[74, 0, .22], [76, .25, .22], [79, .5, .45], [81, 1.0, .22], [79, 1.25, .22], [86, 1.5, .55]], pad: [[0, MAJ], [5, MAJ]], minor: 1 },
  chureito: { r: 65, lead: 'flute', col: 'koto', mel: [[77, 0, .4], [79, .45, .2], [82, .7, .5], [84, 1.25, .25], [82, 1.5, .2], [89, 1.75, .5]], pad: [[0, MAJ], [-3, MIN]] },
  katsuoji: { r: 60, lead: 'brass', col: 'wood', mel: [[72, 0, .14], [72, .18, .14], [76, .36, .14], [79, .54, .3], [76, .95, .14], [79, 1.13, .14], [84, 1.31, .5]], pad: [[0, MAJ], [7, MAJ]] },
  kinkakuji: { r: 63, lead: 'brass', col: 'choir', mel: [[75, 0, .5], [82, .55, .5], [80, 1.1, .25], [87, 1.4, .7]], pad: [[0, MAJ], [8, MAJ]] },
  ginkakuji: { r: 57, lead: 'bell', col: 'koto', mel: [[81, 0, .4], [84, .35, .4], [88, .7, .4], [86, 1.05, .4], [93, 1.4, .8]], pad: [[0, MIN], [5, MAJ]], minor: 1 },
  yasaka: { r: 48, lead: 'brass', col: 'taiko', mel: [[60, 0, .3], [63, .35, .3], [67, .7, .55], [70, 1.3, .25], [72, 1.6, .6]], pad: [[0, MIN], [8, MAJ]], minor: 1 },
  shibuya: { r: 64, lead: 'brass', col: 'wood', mel: [[76, 0, .14], [79, .18, .14], [83, .36, .3], [81, .75, .14], [83, .93, .14], [88, 1.11, .5]], pad: [[0, MAJ], [9, MIN]] },
  kasuga: { r: 58, lead: 'bell', col: 'koto', mel: [[82, 0, .4], [85, .35, .4], [89, .7, .4], [87, 1.05, .4], [94, 1.4, .8]], pad: [[0, MIN], [8, MAJ]], minor: 1 },
  zojoji: { r: 62, lead: 'flute', col: 'koto', mel: [[74, 0, .3], [76, .32, .3], [79, .64, .3], [81, .96, .3], [86, 1.3, .6]], pad: [[0, MAJ], [5, MAJ]] },
  nara: { r: 55, lead: 'flute', col: 'bell', mel: [[79, 0, .3], [81, .35, .3], [86, .7, .5], [84, 1.25, .25], [86, 1.5, .25], [91, 1.8, .45]], pad: [[0, MAJ], [5, MAJ]] }
};
// todo lo que va antes del golpe final (t en segundos desde que empieza)
const score = (B, id) => { const s = SCORE[id] || SCORE.sensoji, r = s.r, iv0 = s.minor ? MIN : MAJ;
  // golpe inicial
  I.taiko(B, 0, .34); I.crash(B, 0, .07, 1.6); I.chord(B, 'brass', r, iv0.concat(12), 0, .42, .04);
  // la estrella sube: cuerdas que crecen, redoble y color del mapa
  I.chord(B, 'strings', r - 12, [0, 7, 12].concat(iv0.map(x => x + 12)), .2, 1.3, .022); I.roll(B, .3, 1.0, .09);
  for (let k = 0; k < 6; k++) { const m = r + 12 + YO[k % 5] + (k >= 5 ? 12 : 0); if (s.col === 'koto') I.koto(B, m, .3 + k * .14, .05); else I.bell(B, m + 12, .3 + k * .14, .03, 1); }
  I.bell(B, r + 31, 1.1, .05, 1.6); // destello
  // sale disparada: barrido y arpa
  I.whoosh(B, 1.32, .45, .1); I.gliss(B, r + 12, YO, 1.33, 14, .028, .04);
  // TÍTULO: acorde grande
  const T0 = 1.95, [c1, c2] = s.pad;
  I.taiko(B, T0, .36); I.taiko(B, T0 + .16, .22); I.crash(B, T0, .085, 2.2);
  I.chord(B, 'brass', r + c1[0], c1[1].concat(12), T0, .9, .045); I.chord(B, 'strings', r + c1[0] - 12, [0, 12].concat(c1[1].map(x => x + 12)), T0, 1.15, .02);
  if (s.col === 'choir' || id === 'kinkakuji') I.chord(B, 'choir', r + c1[0] + 12, c1[1], T0, 2.2, .022);
  // melodía del mapa sobre el colchón
  const M0 = T0 + .25; s.mel.forEach(([m, t, d]) => { if (s.lead === 'bell') I.bell(B, m, M0 + t, .06, 1.3); else I[s.lead](B, m, M0 + t, d + .06, s.lead === 'brass' ? .045 : .055); if (s.col === 'koto') I.koto(B, m - 12, M0 + t, .035); });
  I.chord(B, 'strings', r + c2[0], c2[1].concat(12), T0 + 1.15, 1.2, .022);
  if (s.col === 'wood') for (let k = 0; k < 10; k++) I.wood(B, M0 + k * .18, .06, k % 2 ? 1250 : 1600);
  if (s.col === 'taiko') for (let k = 0; k < 6; k++) I.taiko(B, M0 + .1 + k * .33, .16, 100);
  // vuelve la estrella: subida
  I.swell(B, 4.35, .9, .08); I.roll(B, 4.4, .85, .11); I.gliss(B, r + 12, YO, 4.6, 16, .04, .035);
  I.chord(B, 'strings', r + 7, [0, 4, 7, 12], 4.35, .95, .022); };
// golpe final cuando la estrella llega al personaje (suena aunque se salte la escena)
const finale = (id) => { const B = bus(.95, true); if (!B) return; const s = SCORE[id] || SCORE.sensoji, r = s.r;
  I.taiko(B, 0, .4); I.taiko(B, .12, .25); I.crash(B, 0, .1, 2.6);
  I.chord(B, 'brass', r, [0, 4, 7, 12], 0, 1.5, .05); I.chord(B, 'strings', r - 12, [0, 12, 16, 19, 24], 0, 1.8, .022); I.chord(B, 'choir', r + 12, [0, 4, 7], 0, 1.8, .02);
  [0, 4, 7, 12, 16, 19, 24].forEach((x, k) => I.bell(B, r + 24 + x, .05 + k * .045, .035, 1.4)); };
const sfx = {
  whip: () => { const B = bus(.9); if (B) I.whoosh(B, 0, .32, .12, 300, 4200); },
  glint: () => { const B = bus(.9); if (B) { I.bell(B, 100, 0, .05, 1.2); I.bell(B, 107, .06, .035, 1); } },
  dive: () => { const B = bus(.9); if (B) I.whoosh(B, 0, .7, .1, 2600, 300); },
  thunder: (v = .28) => { const B = bus(.9); if (B) I.thunder(B, 0, v); },
  roar: () => { const B = bus(1); if (B) I.roar(B, 0, .17); },
  bounce: (k = 0) => { const B = bus(.7); if (B) { I.wood(B, 0, .07, 900 + k * 60); I.taiko(B, 0, .06, 200); } },
  pop: (k = 0) => { const B = bus(.7); if (B) I.bell(B, 84 + YO[k % 5] + 12 * Math.floor(k / 5) % 24, 0, .03, .7); }
};

// =====================================================================================================
// TEXTURAS
// =====================================================================================================
const tx = {};
const cTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
const glowT = () => tx.glow || (tx.glow = cTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const raysT = () => tx.rays || (tx.rays = cTex(512, 512, (g) => { g.translate(256, 256); for (let k = 0; k < 18; k++) { g.rotate(Math.PI * 2 / 18); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; const w = k % 2 ? 9 : 20; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, -w); g.lineTo(256, w); g.closePath(); g.fill(); } }));
const glintT = () => tx.glint || (tx.glint = cTex(256, 256, (g) => { g.translate(128, 128); const r = g.createRadialGradient(0, 0, 0, 0, 0, 40); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
  [[128, 7], [80, 4]].forEach(([L, w], k) => { g.save(); g.rotate(k * Math.PI / 4); for (let j = 0; j < 4; j++) { g.rotate(Math.PI / 2); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w); g.lineTo(L, 0); g.lineTo(0, w); g.fill(); } g.restore(); }); }));
const envT = () => tx.env || (tx.env = (() => { const t = cTex(512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fffdf2'); gr.addColorStop(.45, '#ffe2a0'); gr.addColorStop(.55, '#8a4a12'); gr.addColorStop(1, '#2a1404'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffffff'; [[40, 70], [210, 120], [400, 60]].forEach(([x, w]) => g.fillRect(x, 30, w, 50)); }); t.mapping = T().EquirectangularReflectionMapping || 303; return t; })());
const petalT = () => tx.petal || (tx.petal = cTex(64, 64, (g) => { g.translate(32, 34); const gr = g.createRadialGradient(0, 6, 2, 0, 0, 30); gr.addColorStop(0, '#fff6fa'); gr.addColorStop(1, '#ff9cc4'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-26, 8, -18, -22, -4, -24); g.lineTo(0, -16); g.lineTo(4, -24); g.bezierCurveTo(18, -22, 26, 8, 0, 26); g.fill(); }));
const lanternT = () => tx.lan || (tx.lan = cTex(64, 96, (g) => { const r = g.createRadialGradient(32, 52, 2, 32, 52, 44); r.addColorStop(0, 'rgba(255,240,180,1)'); r.addColorStop(.5, 'rgba(255,160,60,.55)'); r.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 96);
  const b = g.createLinearGradient(0, 26, 0, 74); b.addColorStop(0, '#ffb347'); b.addColorStop(.6, '#ffe7a3'); b.addColorStop(1, '#ff9a2e'); g.fillStyle = b; g.beginPath(); g.moveTo(20, 28); g.lineTo(44, 28); g.lineTo(48, 72); g.lineTo(16, 72); g.closePath(); g.fill(); g.fillStyle = '#7a3a10'; g.fillRect(18, 26, 28, 4); }));
const moonT = () => tx.moon || (tx.moon = cTex(512, 512, (g) => { const r0 = g.createRadialGradient(256, 256, 120, 256, 256, 256); r0.addColorStop(0, 'rgba(220,235,255,.55)'); r0.addColorStop(1, 'rgba(180,210,255,0)'); g.fillStyle = r0; g.fillRect(0, 0, 512, 512);
  const r = g.createRadialGradient(220, 220, 20, 256, 256, 130); r.addColorStop(0, '#ffffff'); r.addColorStop(.7, '#eef3ff'); r.addColorStop(1, '#c9d6f0'); g.fillStyle = r; g.beginPath(); g.arc(256, 256, 128, 0, 7); g.fill();
  g.fillStyle = 'rgba(150,165,200,.28)'; [[210, 230, 26], [290, 200, 18], [270, 300, 34], [200, 300, 14], [320, 270, 12], [240, 180, 10]].forEach(([x, y, rr]) => { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }); }));
const tomoeT = () => tx.tomoe || (tx.tomoe = cTex(128, 128, (g) => { g.fillStyle = '#f3e2b8'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2b1a0c'; g.stroke(); g.translate(64, 64);
  ['#d8261e', '#1c1c1c', '#f0b41e'].forEach((c, k) => { g.save(); g.rotate(k * Math.PI * 2 / 3); g.fillStyle = c; g.beginPath(); g.arc(0, -20, 16, 0, 7); g.fill(); g.beginPath(); g.moveTo(16, -20); g.quadraticCurveTo(28, 14, -4, 36); g.quadraticCurveTo(14, 6, -16, -20); g.fill(); g.restore(); }); }));
const darumaT = () => tx.dar || (tx.dar = cTex(256, 256, (g) => { g.fillStyle = '#fff6ea'; g.beginPath(); g.ellipse(128, 118, 84, 70, 0, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(66, 82); g.quadraticCurveTo(92, 62, 112, 84); g.moveTo(144, 84); g.quadraticCurveTo(164, 62, 190, 82); g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(92, 112, 15, 0, 7); g.arc(164, 112, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(97, 106, 5, 0, 7); g.arc(169, 106, 5, 0, 7); g.fill();
  g.lineWidth = 5; g.beginPath(); g.moveTo(98, 150); g.quadraticCurveTo(128, 170, 158, 150); g.stroke(); g.fillStyle = '#ffd34a'; g.font = 'bold 52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', 128, 222); }));
const featherT = () => tx.fea || (tx.fea = cTex(256, 128, (g) => { const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(.4, 'rgba(255,200,60,.95)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr;
  for (let k = 0; k < 9; k++) { const y = 10 + k * 13; g.beginPath(); g.moveTo(0, 64); g.quadraticCurveTo(120, y - 6, 250 - Math.abs(k - 4) * 22, y); g.quadraticCurveTo(120, y + 10, 0, 64); g.fill(); } }));
const pinT = () => tx.pin || (tx.pin = cTex(128, 128, (g) => { g.translate(64, 64); ['#ff3b6b', '#ffd23a', '#3bc8ff', '#6be06b'].forEach((c, k) => { g.save(); g.rotate(k * Math.PI / 2); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60); g.quadraticCurveTo(40, -40, 46, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60); g.lineTo(18, -30); g.closePath(); g.fill(); g.restore(); }); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); }));
const beamT = () => tx.beam || (tx.beam = cTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const sx = g.createLinearGradient(0, 0, w, 0); sx.addColorStop(0, '#000'); sx.addColorStop(.5, '#0000'); sx.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, w, h); }));
const skyT = (top, mid, bot, stars) => cTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (stars) { g.fillStyle = '#fff'; for (let k = 0; k < 90; k++) { g.globalAlpha = rnd(.3, 1); g.fillRect(rnd(0, w), rnd(0, h * .55), 1, rnd(.6, 1.4)); } g.globalAlpha = 1; } });

// =====================================================================================================
// PIEZAS 3D
// =====================================================================================================
// estrella dorada facetada (5 puntas, abombada al frente y atrás)
const starGeo = () => { const TH = T(), P = [], R1 = 1, R0 = .46, Z = .36, E = .1, ring = [];
  for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R0 : R1; ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const tri = (a, b, c) => P.push(...a, ...b, ...c);
  for (let k = 0; k < 10; k++) { const [x0, y0] = ring[k], [x1, y1] = ring[(k + 1) % 10];
    tri([0, 0, Z], [x0, y0, E], [x1, y1, E]); tri([0, 0, -Z], [x1, y1, -E], [x0, y0, -E]);
    tri([x0, y0, E], [x0, y0, -E], [x1, y1, -E]); tri([x0, y0, E], [x1, y1, -E], [x1, y1, E]); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
const add = (TH, o = {}) => Object.assign({ transparent: true, depthWrite: false, blending: TH.AdditiveBlending }, o);
const sprite = (map, col, o = {}) => { const TH = T(); return new TH.Sprite(new TH.SpriteMaterial(add(TH, Object.assign({ map, color: col }, o)))); };
const makeStar = () => { const TH = T(), g = new TH.Group();
  const core = new TH.Mesh(starGeo(), new TH.MeshStandardMaterial({ color: 0xffc634, metalness: .85, roughness: .2, emissive: 0xff9800, emissiveIntensity: .55, envMap: envT(), envMapIntensity: 1.4 }));
  g.add(core); const halo = sprite(glowT(), 0xffcf4a, { opacity: .85 }); halo.scale.setScalar(3.4); g.add(halo); const rays = sprite(raysT(), 0xfff0a0, { opacity: .0 }); rays.scale.setScalar(7); g.add(rays);
  const glint = sprite(glintT(), 0xffffff, { opacity: 0 }); glint.scale.setScalar(4); glint.position.z = .5; g.add(glint);
  const motes = []; for (let k = 0; k < 14; k++) { const m = sprite(glowT(), k % 3 ? 0xffe27a : 0xffffff); m.userData = { a: k / 14 * 6.28, r: rnd(1.1, 1.8), y: rnd(-.6, .6), v: rnd(1.4, 2.6), s: rnd(.12, .28) }; g.add(m); motes.push(m); }
  return { g, core, halo, rays, glint, motes, tick(t, dt, k = 1) { motes.forEach(m => { const u = m.userData; u.a += u.v * dt; m.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * 2 + u.a) * .25, Math.sin(u.a) * u.r); m.scale.setScalar(u.s * k * (.8 + Math.sin(t * 9 + u.a * 3) * .3)); }); rays.material.rotation += dt * .6; } }; };
const free = (st, o) => { if (!o) return; if (o.parent) o.parent.remove(o); o.traverse(c => { c.geometry && c.geometry.dispose(); if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m.dispose()); }); };
// partícula de vida corta (va en st.fx: el escenario la quita y la libera)
const spark = (st, pos, col, o = {}) => { const TH = T(), sp = sprite(glowT(), col), v = o.v ? o.v.clone() : new TH.Vector3(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).multiplyScalar(o.spd || 1.5), s0 = o.s || rnd(.25, .5), life = o.life || rnd(450, 800), t0 = performance.now();
  sp.position.copy(pos); sp.scale.setScalar(s0); sp.renderOrder = 20; st.s.add(sp); st.fx.push({ obj: sp, upd: (now, dt) => { const k = (now - t0) / life; sp.position.addScaledVector(v, dt); v.y -= (o.g || 0) * dt; sp.scale.setScalar(s0 * (1 - k * .7)); sp.material.opacity = 1 - k; return k < 1; } }); };

// =====================================================================================================
// EFECTO PROPIO DE CADA MAPA. C = { st, S, L (centro del templo), H (alto), R (radio), F (hacia el tablero), Sd (lado), gy(x,z) }
// Cada uno devuelve { mood: {dim, sky:[top,mid,bot,stars], skyA}, upd(tc, dt), dispose() }; tc = segundos desde la toma abierta
// =====================================================================================================
const V = (x, y, z) => new (T().Vector3)(x, y, z);
const FX = {
  // ---- Sensō-ji: tormenta de Raijin con tambores que giran y rayos ----
  sensoji(C) { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const top = C.L.clone().setY(C.L.y + C.H + 5.5);
    const drums = []; for (let k = 0; k < 8; k++) { const d = new TH.Group(); const body = new TH.Mesh(new TH.CylinderGeometry(.62, .62, .5, 20), new TH.MeshBasicMaterial({ color: 0xb2261c })); body.rotation.x = Math.PI / 2; d.add(body);
      const face = new TH.Mesh(new TH.CircleGeometry(.6, 24), new TH.MeshBasicMaterial({ map: tomoeT() })); face.position.z = .26; d.add(face); const rim = new TH.Mesh(new TH.TorusGeometry(.62, .05, 6, 24), new TH.MeshBasicMaterial({ color: 0xf2c14e })); rim.position.z = .26; d.add(rim); d.scale.setScalar(.01); grp.add(d); drums.push(d); }
    const ringG = new TH.Mesh(new TH.TorusGeometry(4.2, .1, 6, 64), new TH.MeshBasicMaterial(add(TH, { color: 0xffd76a, opacity: 0 }))); grp.add(ringG);
    const clouds = []; for (let k = 0; k < 9; k++) { const c = new TH.Sprite(new TH.SpriteMaterial({ map: glowT(), color: 0x2a3550, transparent: true, depthWrite: false, opacity: 0 })); c.position.copy(top).add(V(rnd(-9, 9), rnd(1, 4), rnd(-6, 3))); c.scale.setScalar(rnd(7, 11)); grp.add(c); clouds.push(c); }
    const bolts = []; let next = .25, n = 0;
    const bolt = () => { const p0 = top.clone().add(V(rnd(-3, 3), 6, rnd(-2, 2))), side = (n % 2 ? 1 : -1) * rnd(.5, 1.2), p1 = C.L.clone().addScaledVector(C.Sd, side * C.R * 1.1).addScaledVector(C.F, rnd(.2, 1) * C.R); p1.y = C.gy(p1.x, p1.z) + .1;
      const pts = []; for (let k = 0; k <= 9; k++) { const q = p0.clone().lerp(p1, k / 9); if (k && k < 9) q.add(V(rnd(-.9, .9), rnd(-.3, .3), rnd(-.9, .9))); pts.push(q); }
      const cam = st.cam.position, P = []; for (let k = 0; k < 9; k++) { const a = pts[k], b = pts[k + 1], d = b.clone().sub(a), vw = a.clone().sub(cam), sd = d.clone().cross(vw).normalize().multiplyScalar(.3); P.push(...a.clone().add(sd).toArray(), ...a.clone().sub(sd).toArray(), ...b.clone().add(sd).toArray(), ...a.clone().sub(sd).toArray(), ...b.clone().sub(sd).toArray(), ...b.clone().add(sd).toArray()); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); const m = new TH.Mesh(g, new TH.MeshBasicMaterial(add(TH, { color: 0xd8ecff, side: TH.DoubleSide }))); grp.add(m);
      const gl = sprite(glowT(), 0x9cc8ff, { opacity: 1 }); gl.position.copy(p1).setY(p1.y + .8); gl.scale.setScalar(7); grp.add(gl); const gl2 = sprite(glowT(), 0xcfe4ff, { opacity: 1 }); gl2.position.copy(pts[4]); gl2.scale.setScalar(5); grp.add(gl2); bolts.push({ m, gl, gl2, t: 0 });
      for (let k = 0; k < 14; k++) spark(st, p1.clone().setY(p1.y + .3), k % 2 ? '#bfe0ff' : '#ffffff', { spd: 5, g: 9, life: 600 }); const J = G.FZ_JUICE; J && J.flash && J.flash(140, '#cfe4ff'); J && J.shake && J.shake(.22, 260); sfx.thunder(.22 + rnd(0, .08)); C.boost = 1; drums.forEach(d => d.userData.hit = 1); n++; };
    return { mood: { dim: .42, sky: ['#0b1030', '#26345e', '#4f5f86'], skyA: .92, tint: '#0a1030', tintA: .5 },
      upd(tc, dt) { clouds.forEach((c, k) => { c.material.opacity = cl(tc * 1.5) * .9; c.position.x += Math.sin(k) * dt * .4; });
        drums.forEach((d, k) => { const a = k / 8 * 6.28 + tc * 1.1, s = eBack(seg(tc, .1 + k * .05, .6 + k * .05)) * (1 + (d.userData.hit || 0) * .35); d.userData.hit = (d.userData.hit || 0) * .9; d.position.set(top.x + Math.cos(a) * 4.2, top.y + Math.sin(tc * 3 + k) * .2, top.z + Math.sin(a) * 4.2); d.lookAt(st.cam.position); d.scale.setScalar(Math.max(.01, s)); });
        ringG.position.copy(top); ringG.rotation.x = Math.PI / 2; ringG.material.opacity = cl(tc * 2) * .7; ringG.rotation.z += dt * .4;
        if (tc > next && tc < 2.4) { bolt(); next = tc + rnd(.32, .55); }
        bolts.forEach(b => { b.t += dt; const o = b.t < .06 ? 1 : b.t < .12 ? .3 : b.t < .2 ? 1 : Math.max(0, 1 - (b.t - .2) * 4); b.m.material.opacity = o; b.gl.material.opacity = o; b.gl2.material.opacity = o * .6; }); C.boost = (C.boost || 0) * .86; },
      dispose() { free(st, grp); } }; },
  // ---- Chureito: tornado de pétalos de cerezo alrededor de la pagoda ----
  chureito(C) { const TH = T(), st = C.st, N = 520, pos = new Float32Array(N * 3), D = []; for (let k = 0; k < N; k++) D.push({ a: rnd(0, 6.28), h: rnd(0, 1), r: rnd(.6, 1), v: rnd(1.4, 2.6), off: rnd(0, 1) });
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const pts = new TH.Points(geo, new TH.PointsMaterial({ map: petalT(), size: 1.5, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0 })); pts.frustumCulled = false; st.s.add(pts);
    const glow = sprite(glowT(), 0xffc2dc, { opacity: 0 }); glow.position.copy(C.L).setY(C.L.y + C.H * .6); glow.scale.setScalar(C.H * 2.4); st.s.add(glow);
    return { mood: { dim: .9, sky: ['#ff9cc8', '#ffd6e6', '#fff2f6'], skyA: .45, tint: '#ff6fa8', tintA: .1 },
      upd(tc, dt) { const P = geo.attributes.position.array, burst = eIn(seg(tc, 1.7, 2.6)), Hh = C.H + 6; pts.material.opacity = cl(tc * 3);
        D.forEach((d, k) => { d.a += d.v * dt * (1 + burst * 2); const h = (d.h + tc * .18 * d.v) % 1, rr = (1.2 + h * C.R * 1.4) * d.r * (1 + burst * 3.5), y = C.L.y + h * Hh + burst * d.off * 4;
          P[k * 3] = C.L.x + Math.cos(d.a) * rr + C.F.x * burst * 8 * d.off; P[k * 3 + 1] = y; P[k * 3 + 2] = C.L.z + Math.sin(d.a) * rr + C.F.z * burst * 8 * d.off; });
        geo.attributes.position.needsUpdate = true; glow.material.opacity = Math.sin(seg(tc, 0, 2.6) * Math.PI) * .45; },
      dispose() { free(st, pts); free(st, glow); } }; },
  // ---- Katsuō-ji: lluvia de darumas que rebotan y se mecen ----
  katsuoji(C) { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const L = []; const bodyM = new TH.MeshStandardMaterial({ color: 0xd8251c, roughness: .35, metalness: .05 }), faceM = new TH.MeshBasicMaterial({ map: darumaT(), transparent: true }), goldM = new TH.MeshStandardMaterial({ color: 0xf4c23c, roughness: .3, metalness: .6 });
    const bG = new TH.SphereGeometry(.5, 18, 14), fG = new TH.CircleGeometry(.36, 24), rG = new TH.TorusGeometry(.33, .04, 6, 20);
    const ctr = C.L.clone().addScaledVector(C.F, C.R * 1.25);
    for (let k = 0; k < 34; k++) { const d = new TH.Group(), b = new TH.Mesh(bG, bodyM); b.scale.set(1, 1.08, .95); d.add(b); const f = new TH.Mesh(fG, faceM); f.position.set(0, .06, .46); d.add(f); const r = new TH.Mesh(rG, goldM); r.position.set(0, .06, .44); d.add(r);
      const a = rnd(0, 6.28), rr = Math.sqrt(Math.random()) * C.R * 1.6 + 1, x = ctr.x + Math.cos(a) * rr, z = ctr.z + Math.sin(a) * rr, s = k < 3 ? rnd(2.6, 3.2) : rnd(1.1, 1.8);
      d.userData = { x, z, y0: C.gy(x, z) + .5 * s, t0: rnd(0, 1.5), y: 16 + rnd(0, 6), v: 0, s, land: 0, ph: rnd(0, 6) }; d.position.set(x, d.userData.y, z); d.scale.setScalar(s); d.visible = false; grp.add(d); L.push(d); }
    let bc = 0;
    return { mood: { dim: 1, sky: ['#ff9a5c', '#ffd2a0', '#fff0dc'], skyA: .3 },
      upd(tc, dt) { L.forEach(d => { const u = d.userData; if (tc < u.t0) return; d.visible = true;
          if (u.land < 3) { u.v -= 26 * dt; u.y += u.v * dt; if (u.y <= u.y0) { u.y = u.y0; u.v = -u.v * .42; u.land++; u.sq = 1; if (u.land === 1 && bc++ % 2 === 0) sfx.bounce(bc % 6); if (u.land === 1) for (let k = 0; k < 4; k++) spark(st, d.position.clone().setY(u.y0 - .4 * u.s), '#ffd34a', { spd: 3, life: 400 }); } }
          u.sq = (u.sq || 0) * .82; d.position.set(u.x, u.y, u.z); const wob = tc > 1.9 ? Math.sin(tc * 7 + u.ph) * .25 * Math.min(1, (tc - 1.9) * 2) : 0;
          d.lookAt(st.cam.position.x, d.position.y, st.cam.position.z); d.rotateZ(wob); d.scale.set(u.s * (1 + u.sq * .3), u.s * (1 - u.sq * .3), u.s * (1 + u.sq * .3)); }); },
      dispose() { free(st, grp); bodyM.dispose(); goldM.dispose(); faceM.dispose(); } }; },
  // ---- Kinkaku-ji: fénix dorado que vuela alrededor del pabellón soltando hojas de oro ----
  kinkakuji(C) { const TH = T(), st = C.st, ph = new TH.Group(); st.s.add(ph); const fM = () => new TH.MeshBasicMaterial({ map: featherT(), side: TH.DoubleSide, color: 0xffd36a, transparent: true, depthWrite: false });
    const body = sprite(glowT(), 0xfff0b0); body.scale.set(2.4, 2.4, 1); ph.add(body); const head = sprite(glowT(), 0xffffff); head.scale.setScalar(1.1); head.position.set(0, .35, 1.1); ph.add(head);
    const wing = (sd) => { const p = new TH.Group(), m = new TH.Mesh(new TH.PlaneGeometry(4.2, 2.1), fM()); m.position.x = 2.1 * sd; m.rotation.x = -Math.PI / 2; if (sd < 0) m.scale.x = -1; p.add(m); ph.add(p); return p; };
    const wl = wing(-1), wr = wing(1); const tails = [0, 1, 2].map(k => { const m = new TH.Mesh(new TH.PlaneGeometry(1.1, 4.5), fM()); m.material.color.set(k === 1 ? 0xff8a3a : 0xffc04a); m.rotation.x = -Math.PI / 2 + .25; m.position.set((k - 1) * .5, -.1, -2.6); m.rotation.y = (k - 1) * .25; ph.add(m); return m; });
    const glow = sprite(glowT(), 0xffb93a, { opacity: .8 }); glow.scale.setScalar(8); ph.add(glow); ph.scale.setScalar(.01);
    const Rr = C.R * 1.5 + 3, yy = C.L.y + C.H * .7 + 1, path = (k) => { const a = Math.PI * (.95 - k * .9), r = Rr; return V(C.L.x + Math.cos(a) * r * C.Sd.x + Math.sin(a) * r * C.F.x, yy + k * 4 + Math.sin(k * Math.PI * 2) * .8, C.L.z + Math.cos(a) * r * C.Sd.z + Math.sin(a) * r * C.F.z); };
    let leaf = 0;
    return { mood: { dim: .85, sky: ['#ff9b3d', '#ffd27a', '#fff2c8'], skyA: .55, tint: '#ff8a1a', tintA: .14 },
      upd(tc, dt) { const k = seg(tc, .05, 2.6), p = path(eIO(k)), q = path(eIO(Math.min(1, k + .02))); ph.position.copy(p); ph.lookAt(q); ph.scale.setScalar(Math.max(.01, eOut(seg(tc, 0, .4)) * 3));
        const fl = Math.sin(tc * 11); wl.rotation.z = -fl * .55; wr.rotation.z = fl * .55; tails.forEach((t, j) => t.rotation.z = Math.sin(tc * 5 + j) * .12);
        if ((leaf += dt) > .025) { leaf = 0; const L = new TH.Mesh(new TH.PlaneGeometry(.22, .22), new TH.MeshBasicMaterial({ color: Math.random() < .5 ? 0xffd34a : 0xfff0a0, side: TH.DoubleSide, transparent: true })); L.position.copy(p).add(V(rnd(-1, 1), rnd(-.4, .4), rnd(-1, 1))); st.s.add(L); const t0 = performance.now(), sp = V(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3));
          st.fx.push({ obj: L, upd: (now, d2) => { const kk = (now - t0) / 1800; L.position.y -= d2 * 1.2; L.position.x += Math.sin(now / 300 + sp.x) * d2 * .6; L.rotation.x += sp.x * d2; L.rotation.y += sp.y * d2; L.material.opacity = 1 - kk; return kk < 1; } });
          if (Math.random() < .5) spark(st, p, '#ffe07a', { spd: 1, life: 500, s: .4 }); } },
      dispose() { free(st, ph); } }; },
  // ---- Ginkaku-ji: cae la noche y sale una luna llena enorme; ondas plateadas en la arena ----
  ginkakuji(C) { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const back = C.L.clone().addScaledVector(C.F, -C.R * 2.2 - 8);
    const moon = new TH.Sprite(new TH.SpriteMaterial({ map: moonT(), transparent: true, depthWrite: false, fog: false })); moon.scale.setScalar(17); grp.add(moon);
    const halo = sprite(glowT(), 0xbcd4ff, { opacity: 0, fog: false }); halo.scale.setScalar(34); grp.add(halo);
    const ff = []; for (let k = 0; k < 44; k++) { const f = sprite(glowT(), k % 3 ? 0xd6ffb0 : 0xffffff); f.userData = { p: C.L.clone().addScaledVector(C.F, rnd(0, C.R * 1.8)).add(V(rnd(-C.R * 1.4, C.R * 1.4), rnd(.5, 3.2), rnd(-2, 2))), ph: rnd(0, 6), s: rnd(.15, .3) }; grp.add(f); ff.push(f); }
    let rip = 0;
    return { mood: { dim: .32, sky: ['#020619', '#0d1f4a', '#2b3f73'], skyA: 1, stars: 1, tint: '#06123a', tintA: .58 },
      upd(tc, dt) { const k = eOut(seg(tc, 0, 2)); moon.position.copy(back).addScaledVector(C.Sd, -C.R * .9).setY(C.L.y - 6 + k * (C.H * .8 + 10)); halo.position.copy(moon.position); halo.material.opacity = k * .55;
        ff.forEach(f => { const u = f.userData; f.position.copy(u.p).add(V(Math.sin(tc * 1.3 + u.ph) * .6, Math.sin(tc * 2 + u.ph) * .3, Math.cos(tc + u.ph) * .5)); f.scale.setScalar(u.s * cl(tc * 2) * (.6 + .4 * Math.sin(tc * 6 + u.ph))); });
        if ((rip += dt) > .38 && tc > .4 && tc < 2.4) { rip = 0; const J = G.FZ_JUICE, p = C.L.clone().addScaledVector(C.F, rnd(.6, 1.3) * C.R).addScaledVector(C.Sd, rnd(-1, 1) * C.R); p.y = C.gy(p.x, p.z) + .12; J && J.ground && J.ground(p, '#d8e6ff', 4.5, 1100); sfx.pop(Math.floor(rnd(0, 7))); } },
      dispose() { free(st, grp); } }; },
  // ---- Namba Yasaka: el gran león abre los ojos y ruge; viento que barre la pantalla ----
  yasaka(C) { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const eyeY = C.L.y + C.H * .66, fz = C.L.clone().addScaledVector(C.F, C.R * .78);
    const eyes = [-1, 1].map(sd => { const e = sprite(glowT(), 0xffcf3a, { opacity: 0 }); e.position.copy(fz).addScaledVector(C.Sd, sd * C.R * .34).setY(eyeY); e.scale.setScalar(.1); grp.add(e); const c = sprite(glintT(), 0xffffff, { opacity: 0 }); c.position.copy(e.position); grp.add(c); return { e, c }; });
    const mouth = fz.clone().setY(C.L.y + C.H * .36); const streaks = []; let roared = 0;
    return { mood: { dim: .55, sky: ['#3a0a10', '#a2301c', '#ff9a4a'], skyA: .78, tint: '#4a0a06', tintA: .38 },
      upd(tc, dt) { const o = seg(tc, .15, .55); eyes.forEach(({ e, c }, k) => { e.material.opacity = o; e.scale.setScalar(.1 + o * (3.4 + Math.sin(tc * 30 + k) * .4)); c.material.opacity = o * (tc < .8 ? 1 : .6); c.scale.setScalar(o * 5); c.material.rotation = tc * 2; });
        if (tc > .75 && !roared) { roared = 1; sfx.roar(); const J = G.FZ_JUICE; [0, 160, 320, 480].forEach((ms, k) => setTimeout(() => { if (!J || !S()) return; J.shock && J.shock(mouth.clone(), k % 2 ? '#ffd45a' : '#ffffff', 10 + k * 3, 650); }, ms)); J && J.shake && J.shake(.5, 1100); J && J.flash && J.flash(160, '#ffe2b0');
          const el = document.querySelector('.fze'); el && el.classList.add('roar'); }
        if (roared && tc < 2.2 && streaks.length < 60) for (let k = 0; k < 3; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(.08, rnd(2, 4.5)), new TH.MeshBasicMaterial(add(TH, { color: 0xfff1d0, opacity: .8, side: TH.DoubleSide }))); m.position.copy(mouth).add(V(rnd(-1.5, 1.5), rnd(-1, 1.5), rnd(-1.5, 1.5)));
          const v = C.F.clone().multiplyScalar(rnd(16, 26)).add(V(rnd(-4, 4), rnd(-1, 3), rnd(-4, 4))); m.lookAt(m.position.clone().add(v)); m.rotateX(Math.PI / 2); grp.add(m); streaks.push({ m, v, t: 0 }); }
        streaks.forEach(s => { s.t += dt; s.m.position.addScaledVector(s.v, dt); s.m.material.opacity = Math.max(0, .8 - s.t * .9); }); },
      dispose() { free(st, grp); } }; },
  // ---- Nara: linternas de papel que suben al cielo del atardecer ----
  nara(C) { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const L = [];
    for (let k = 0; k < 64; k++) { const s = sprite(lanternT(), 0xffffff); s.material.blending = TH.NormalBlending; const base = C.L.clone().addScaledVector(C.F, rnd(-.2, 1.9) * C.R).addScaledVector(C.Sd, rnd(-1.6, 1.6) * C.R); base.y = C.gy(base.x, base.z);
      s.userData = { b: base, t0: rnd(0, 1.4), v: rnd(1.4, 2.6), ph: rnd(0, 6), s: rnd(.8, 1.4) }; s.scale.set(.01, .01, 1); grp.add(s); L.push(s); }
    return { mood: { dim: .5, sky: ['#1a1446', '#7a3a78', '#ffa25a'], skyA: .85, tint: '#2a1250', tintA: .42 },
      upd(tc) { L.forEach(l => { const u = l.userData, t = tc - u.t0; if (t < 0) return; const k = eOut(cl(t * 2)); l.position.copy(u.b).add(V(Math.sin(t * 1.2 + u.ph) * .5, .4 + t * u.v, Math.cos(t + u.ph) * .4)); l.scale.set(u.s * .66 * k, u.s * k, 1); l.material.opacity = k * (.85 + Math.sin(tc * 9 + u.ph) * .15); }); },
      dispose() { free(st, grp); } }; }
};
// ---- Shibuya: la ciudad se enciende: reflectores que barren el cielo y fuegos artificiales sobre los edificios ----
FX.shibuya = (C) => { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const cols = [0xff3bd0, 0x3bd6ff, 0xffe23b, 0x7a5bff, 0x3bff9a], beams = [];
  for (let k = 0; k < 6; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(2.2, 34), new TH.MeshBasicMaterial(add(TH, { map: beamT(), color: cols[k % cols.length], opacity: 0, side: TH.DoubleSide }))); m.geometry.translate(0, 17, 0);
    const b = C.L.clone().addScaledVector(C.Sd, (k - 2.5) * C.R * .55).addScaledVector(C.F, -C.R * .4); b.y = C.gy(b.x, b.z); m.position.copy(b); m.userData = { ph: k * 1.3, sp: rnd(.8, 1.4) }; grp.add(m); beams.push(m); }
  let nx = .3, n = 0; const boom = () => { const at = C.L.clone().addScaledVector(C.Sd, rnd(-1.4, 1.4) * C.R).addScaledVector(C.F, rnd(-.6, .3) * C.R); at.y = C.L.y + C.H + rnd(3, 8); const c = cols[n % cols.length], hex = '#' + c.toString(16).padStart(6, '0');
    st.burst(at, [hex, '#ffffff', hex], 64, { spd: 11, size: 1.1, life: 1300, g: 2.2, up: 1 }); const J = G.FZ_JUICE; J && J.shock && J.shock(at, hex, 12, 650); sfx.pop(n % 7); const B = bus(.8); B && I.taiko(B, 0, .1, 70); n++; };
  return { mood: { dim: .5, sky: ['#0a0628', '#2a1460', '#ff5ab0'], skyA: .9, stars: 1, tint: '#140a3a', tintA: .42, camUp: 9 },
    upd(tc, dt) { beams.forEach(m => { const u = m.userData; m.material.opacity = cl(tc * 2) * .55; m.rotation.z = Math.sin(tc * u.sp + u.ph) * .5; m.rotation.y = Math.atan2(st.cam.position.x - m.position.x, st.cam.position.z - m.position.z); });
      if (tc > nx && tc < 2.5) { boom(); nx = tc + rnd(.22, .4); } },
    dispose() { free(st, grp); } }; };
// ---- Kasuga de noche: mil lucecitas que se encienden en ola desde el santuario y suben en espiral ----
FX.kasuga = (C) => { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const L = [];
  for (let k = 0; k < 130; k++) { const a = k * 2.399, r = 1.2 + Math.sqrt(k / 130) * C.R * 2.2, b = C.L.clone().addScaledVector(C.Sd, Math.cos(a) * r).addScaledVector(C.F, Math.abs(Math.sin(a)) * r * .9 + .5); b.y = C.gy(b.x, b.z) + rnd(.3, 1.2);
    const s = sprite(glowT(), k % 4 ? 0xffc35a : 0xfff0b0, { opacity: 0 }); s.userData = { b, t0: k / 130 * 1.2, a, r, ph: rnd(0, 6) }; grp.add(s); L.push(s); }
  return { mood: { dim: .45, sky: ['#02040f', '#0c1638', '#2a2550'], skyA: .9, stars: 1, tint: '#050a24', tintA: .4 },
    upd(tc) { L.forEach(l => { const u = l.userData, t = tc - u.t0; if (t < 0) return; const on = eBack(cl(t * 3)), up = Math.max(0, tc - 1.5) * 2.2, a = u.a + up * .5;
      l.position.copy(u.b); if (up > 0) { l.position.x = C.L.x + (u.b.x - C.L.x) * (1 - up * .12) + Math.cos(a) * up * .4; l.position.z = C.L.z + (u.b.z - C.L.z) * (1 - up * .12) + Math.sin(a) * up * .4; l.position.y += up * (1.2 + u.r * .15); }
      l.scale.setScalar(Math.max(.01, on * (.55 + Math.sin(tc * 8 + u.ph) * .1))); l.material.opacity = cl(on); }); },
    dispose() { free(st, grp); } }; };
// ---- Zōjō-ji: brotan cientos de rehiletes de colores (kazaguruma de los jizō) que giran con el viento ----
FX.zojoji = (C) => { const TH = T(), st = C.st, grp = new TH.Group(); st.s.add(grp); const P = [], pm = new TH.MeshBasicMaterial({ map: pinT(), transparent: true, side: TH.DoubleSide }), sm = new TH.MeshBasicMaterial({ color: 0x6a4a2a }), pg = new TH.PlaneGeometry(1, 1), sg = new TH.CylinderGeometry(.03, .03, 1.3, 5);
  for (let k = 0; k < 46; k++) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * C.R * 2 + 1.5, b = C.L.clone().addScaledVector(C.F, C.R * 1.1).addScaledVector(C.Sd, Math.cos(a) * r).addScaledVector(C.F, Math.sin(a) * r * .7); b.y = C.gy(b.x, b.z);
    const g = new TH.Group(), stick = new TH.Mesh(sg, sm); stick.position.y = .65; g.add(stick); const w = new TH.Mesh(pg, pm); w.position.y = 1.3; g.add(w); g.position.copy(b); g.userData = { w, t0: rnd(0, 1.1), sp: rnd(6, 12) * (Math.random() < .5 ? -1 : 1), s: rnd(.9, 1.5) }; g.scale.setScalar(.01); grp.add(g); P.push(g); }
  let wind = 0;
  return { mood: { dim: 1, sky: ['#5fb8ff', '#cfeaff', '#fff4e0'], skyA: .2 },
    upd(tc, dt) { P.forEach(g => { const u = g.userData, t = tc - u.t0; if (t < 0) return; g.scale.setScalar(Math.max(.01, eBack(cl(t * 2.5)) * u.s)); g.lookAt(st.cam.position.x, g.position.y, st.cam.position.z); u.w.rotation.z += u.sp * dt * (1 + Math.min(1, tc * .5)); });
      if ((wind += dt) > .05 && tc < 2.4) { wind = 0; const p = C.L.clone().addScaledVector(C.Sd, rnd(-2, 2) * C.R).addScaledVector(C.F, rnd(0, 2) * C.R); p.y = C.gy(p.x, p.z) + rnd(.5, 3); spark(st, p, ['#ff3b6b', '#ffd23a', '#3bc8ff', '#6be06b'][Math.floor(rnd(0, 4))], { v: C.Sd.clone().multiplyScalar(rnd(4, 7)), life: 700, s: .3 }); } },
    dispose() { free(st, grp); pm.dispose(); sm.dispose(); pg.dispose(); sg.dispose(); } }; };
const INFO = {
  sensoji: { k: '雷', t: '¡Estrella del Trueno!', c: '#7fb4ff' },
  chureito: { k: '桜', t: '¡Estrella de los Cerezos!', c: '#ff8fbf' },
  katsuoji: { k: '勝', t: '¡Estrella de la Victoria!', c: '#ff5a4a' },
  kinkakuji: { k: '鳳', t: '¡Estrella del Fénix Dorado!', c: '#ffb43a' },
  ginkakuji: { k: '月', t: '¡Estrella de la Luna!', c: '#c9d8ff' },
  yasaka: { k: '獅', t: '¡Estrella del Gran León!', c: '#ff7a3a' },
  nara: { k: '灯', t: '¡Estrella de las Linternas!', c: '#ffb15a' },
  shibuya: { k: '渋', t: '¡Estrella de la Gran Ciudad!', c: '#ff5ad0' },
  kasuga: { k: '春', t: '¡Estrella de las Mil Luces!', c: '#ffc35a' },
  zojoji: { k: '地', t: '¡Estrella de los Rehiletes!', c: '#3bc8ff' }
};

// =====================================================================================================
// ESTILO (franjas de cine, título que cae letra por letra, sello en kanji)
// =====================================================================================================
const css = () => { if (document.getElementById('fze-css')) return; const s = document.createElement('style'); s.id = 'fze-css'; s.textContent = `
.fze{position:absolute;inset:0;z-index:60;pointer-events:all;overflow:hidden;font-family:'Baloo 2',system-ui,sans-serif;-webkit-user-select:none;user-select:none}
.fz.fze-on .fz-hud,.fz.fze-on .fz-top,.fz.fze-on .fz-rc,.fz.fze-on .fz-lbl{opacity:0!important;transition:opacity .25s}
.fze-bar{position:absolute;left:0;right:0;height:11.5vh;background:#050505;transition:transform .42s cubic-bezier(.2,.9,.25,1);box-shadow:0 0 30px #000a}
.fze-bar.t{top:0;transform:translateY(-102%)}.fze-bar.b{bottom:0;transform:translateY(102%)}
.fze.in .fze-bar{transform:none}
.fze-vig{position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 50%,#0000 55%,#000a 100%);opacity:0;transition:opacity .5s}.fze.in .fze-vig{opacity:1}
.fze-whip{position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(0deg,#fff0 0 9px,#ffffff2e 9px 11px,#fff0 11px 23px,#fff6 23px 24px);filter:blur(1px)}
.fze-whip.go{animation:fzeWhip .38s ease-out}
@keyframes fzeWhip{0%{opacity:0;transform:translateX(-30%) scaleX(1.6)}30%{opacity:1}100%{opacity:0;transform:translateX(30%) scaleX(1.6)}}
.fze-ttl{position:absolute;left:0;right:0;bottom:calc(11.5vh + 2.5vh);display:flex;justify-content:center;padding:0 3vw;text-align:center;pointer-events:none}
.fze-row{position:relative;display:flex;align-items:center;gap:clamp(8px,2vw,22px)}.fze-col{display:flex;flex-direction:column;align-items:center;gap:.15em}
.fze-kick{display:flex;align-items:center;gap:.5em;color:#fff3c4;font-weight:800;letter-spacing:.32em;font-size:clamp(12px,2.3vw,22px);text-shadow:0 2px 0 #6b3500,0 0 12px #ffb300aa;opacity:0;transform:scale(.6)}
.fze-kick svg{width:1.3em;height:1.3em;filter:drop-shadow(0 2px 0 #6b3500)}
.fze-ttl.on .fze-kick{animation:fzeKick .45s cubic-bezier(.2,1.6,.4,1) .05s both}
@keyframes fzeKick{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:none}}
.fze-h{margin:0;line-height:1;font-weight:800;font-size:clamp(28px,6.6vw,80px);letter-spacing:.01em;display:flex;flex-wrap:wrap;justify-content:center;column-gap:.28em}
.fze-w{display:inline-flex;white-space:nowrap}
.fze-l{display:inline-block;background:linear-gradient(180deg,#fffbe0 0%,#ffe372 34%,#ffb21a 52%,#ff8a00 70%,#ffd55a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #4a1d00;
  filter:drop-shadow(0 3px 0 #a04f00) drop-shadow(0 3px 0 #6a2e00) drop-shadow(0 4px 0 #3a1600) drop-shadow(0 10px 12px #0008);opacity:0;transform-origin:50% 100%}
.fze-ttl.on .fze-l{animation:fzeDrop .62s cubic-bezier(.3,.7,.4,1) calc(.12s + var(--i) * 38ms) both}
@keyframes fzeDrop{0%{opacity:0;transform:translateY(-140%) rotate(calc(var(--r) * 1deg)) scale(.7)}45%{opacity:1;transform:translateY(6%) scale(1.22,.74)}65%{transform:translateY(-12%) scale(.92,1.1)}82%{transform:translateY(2%) scale(1.04,.96)}100%{opacity:1;transform:none}}
.fze-seal{flex:none;width:clamp(56px,10vw,110px);height:clamp(56px,10vw,110px);border-radius:22%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#ff5a48,#c4140e 60%,#8a0a06);color:#fff6e6;font-family:serif;font-weight:900;font-size:clamp(34px,6.4vw,70px);
  box-shadow:inset 0 0 0 4px #ffe0b0,inset 0 0 0 7px #c4140e,0 6px 0 #5a0602,0 12px 22px #0009;transform:rotate(-8deg) scale(0);}
.fze-ttl.on .fze-seal{animation:fzeSeal .5s cubic-bezier(.2,1.4,.4,1) both}
@keyframes fzeSeal{0%{transform:rotate(-30deg) scale(2.6);opacity:0}60%{transform:rotate(-6deg) scale(.88);opacity:1}100%{transform:rotate(-8deg) scale(1)}}
.fze-sub{margin-top:.35em;padding:.18em 1.1em;border-radius:99px;background:linear-gradient(#1c2350,#0d1230);border:2px solid #ffd35a;color:#ffefb8;font-weight:700;font-size:clamp(13px,2.3vw,22px);box-shadow:0 4px 0 #050817,0 8px 16px #0008;opacity:0}
.fze-ttl.on .fze-sub{animation:fzeKick .4s ease-out .75s both}
.fze-ttl.out{animation:fzeOut .32s ease-in both}
@keyframes fzeOut{to{opacity:0;transform:scale(1.3);filter:blur(6px)}}
.fze.roar .fze-row{animation:fzeShake .5s linear}
@keyframes fzeShake{0%,100%{margin-left:0}20%{margin-left:-14px}40%{margin-left:12px}60%{margin-left:-8px}80%{margin-left:5px}}
.fze-glint{position:absolute;width:70px;height:70px;pointer-events:none;background:radial-gradient(circle,#fff 0 6%,#fff0 40%),conic-gradient(from 0deg,#fff0 0 10%,#fff 12%,#fff0 14% 35%,#fff 37%,#fff0 39% 60%,#fff 62%,#fff0 64% 85%,#fff 87%,#fff0 89%);border-radius:50%;opacity:0;mix-blend-mode:screen}
.fze-ttl.on .fze-glint{animation:fzeGl .7s ease-out both}
@keyframes fzeGl{0%{opacity:0;transform:scale(.2) rotate(0)}40%{opacity:1}100%{opacity:0;transform:scale(1.4) rotate(90deg)}}
.fze-skip{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:calc(11.5vh + 10px);color:#fff9;font-size:13px;font-weight:700;letter-spacing:.06em;opacity:0;transition:opacity .4s .8s}.fze.in .fze-skip{opacity:1}
`; document.head.appendChild(s); };
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z" fill="#ffd34a" stroke="#6b3500" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const titleHTML = (inf, sub) => { let i = 0; const words = inf.t.split(' ').map(w => `<span class="fze-w">${[...w].map(ch => `<span class="fze-l" style="--i:${i++};--r:${Math.round(rnd(-24, 24))}">${esc(ch)}</span>`).join('')}</span>`).join('');
  return `<div class="fze-row"><div class="fze-seal">${inf.k}</div><div class="fze-col"><div class="fze-kick">${STAR_SVG}<span>ESTRELLA DORADA</span>${STAR_SVG}</div><h1 class="fze-h">${words}</h1><div class="fze-sub">${esc(sub)}</div></div></div><i class="fze-glint" style="left:18%;top:30%"></i><i class="fze-glint" style="right:16%;top:58%;animation-delay:.9s"></i>`; };

// =====================================================================================================
// LA SECUENCIA
// =====================================================================================================
let busy = false;
const play = async (i, A, n, id) => {
  const s = A && A.S || S(); if (!s || !s.st || busy || off()) return; const st = s.st, TH = T(), p = s.pl[i], o = p && p.obj; if (!o) return;
  const B0 = (G.FZ_BOARDS || [])[s.bi] || {}; id = id || B0.id; const inf = INFO[id] || INFO.sensoji, J = G.FZ_JUICE || {};
  const baseY = o.position.y, gaze = o.userData && o.userData.gaze;
  busy = true; css(); const ov = document.getElementById('fzov');
  const made = [], dimmed = []; let mapFx = null, star = null, sky = null, dome = null, upd = null, el = null, oldOrb = st.orbOn, oldPace = st.pace, B = null;
  try {
    // ---- datos del templo / punto de interés ----
    const tg = s.templeObj, P0 = o.position.clone();
    const ctr = s.pts.reduce((a, v) => a.add(v), new TH.Vector3()).divideScalar(s.pts.length);
    let L = ctr.clone(), Hh = 6, R = 5; if (tg) { const bx = new TH.Box3().setFromObject(tg), sz = new TH.Vector3(); bx.getSize(sz); L = new TH.Vector3((bx.min.x + bx.max.x) / 2, bx.min.y, (bx.min.z + bx.max.z) / 2); Hh = cl(sz.y, 3, 18); R = cl(Math.max(sz.x, sz.z) / 2, 2.5, 12); }
    const F = ctr.clone().sub(L).setY(0); if (F.lengthSq() < .01) F.set(0, 0, 1); F.normalize(); const Sd = new TH.Vector3(F.z, 0, -F.x);
    const gy = (x, z) => { try { if (s.groundAt) return s.groundAt(x, z); if (s.scn && s.scn.ground) return s.scn.ground(x, z); } catch (e) { } return L.y; };
    const C = { st, S: s, L, H: Hh, R, F, Sd, gy };
    // dirección actual de la cámara (para la toma de héroe)
    const dir = new TH.Vector3(st.camP.x - P0.x, 0, st.camP.z - P0.z); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize(); const side = new TH.Vector3(dir.z, 0, -dir.x);
    const portrait = st.portrait, far = portrait ? 1.3 : 1;
    // toma abierta: delante del templo, un poco de lado, que se acerque despacio
    const wideAt = L.clone().setY(L.y + Hh * .62 + 1.2), wideD = (R * 2.5 + Hh * 1.15 + 8) * far;
    const wideP = (k) => { const a = -.32 + k * .28; return wideAt.clone().addScaledVector(F, Math.cos(a) * wideD * (1 - k * .14)).addScaledVector(Sd, Math.sin(a) * wideD * (1 - k * .14)).setY(wideAt.y + Hh * .25 + 3 * far - k * 1.2 + (md.camUp || 0) * far); };
    let md = {}; const skyAt = L.clone().setY(L.y + Hh + 2.6);

    // ---- capa de cine ----
    el = document.createElement('div'); el.className = 'fze'; el.innerHTML = `<div class="fze-vig"></div><div class="fze-whip"></div><div class="fze-ttl"></div><div class="fze-bar t"></div><div class="fze-bar b"></div><div class="fze-skip">Toca para saltar</div>`;
    (ov || document.body).appendChild(el); ov && ov.classList.add('fze-on'); requestAnimationFrame(() => el && el.classList.add('in'));
    let speed = 1; const skip = () => { if (speed > 1) return; speed = 4.5; B && B.fade(250); const t = el.querySelector('.fze-ttl'); if (t.classList.contains('on')) t.classList.add('out'); };
    el.addEventListener('pointerdown', skip); const kd = (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') skip(); }; addEventListener('keydown', kd);
    st.orbOn = false; st.pace = 1;
    if (K.MUS && K.MUS.duck) K.MUS.duck(6800, .22);
    B = bus(1, true); if (B) score(B, id);

    const old0 = new Set(st.s.children);
    // ---- estrella ----
    star = makeStar(); star.g.position.copy(P0).setY(P0.y + .4); star.g.scale.setScalar(.01); st.s.add(star.g); made.push(star.g);
    // ---- cúpula de cielo (noche / atardecer) sin tocar el cielo del tablero ----
    mapFx = (FX[id] || FX.sensoji)(C); md = mapFx.mood || {};
    if (md.sky) { sky = skyT(md.sky[0], md.sky[1], md.sky[2], md.stars); dome = new TH.Mesh(new TH.SphereGeometry(190, 24, 16), new TH.MeshBasicMaterial({ map: sky, side: TH.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false })); dome.renderOrder = -10; st.s.add(dome); made.push(dome); }
    let shade = null; if (md.tint) { shade = new TH.Mesh(new TH.PlaneGeometry(4, 4), new TH.MeshBasicMaterial({ color: md.tint, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); shade.renderOrder = 15; shade.frustumCulled = false; st.s.add(shade); made.push(shade); }
    const top = (g) => g && g.traverse && g.traverse(x => { x.renderOrder = Math.max(x.renderOrder || 0, 20); });
    st.s.traverse(x => { if (x.isLight) dimmed.push([x, x.intensity]); }); const fog0 = st.s.fog ? st.s.fog.color.clone() : null, fogN = md.sky ? new TH.Color(md.sky[2]) : null;
    let mood = 0; const fwd = new TH.Vector3(); const setMood = (k) => { mood = k; if (shade) { st.cam.getWorldDirection(fwd); shade.position.copy(st.cam.position).addScaledVector(fwd, .3); shade.quaternion.copy(st.cam.quaternion); shade.material.opacity = k * md.tintA; if (k > .01) st.s.children.forEach(c => { if (!old0.has(c) && c !== shade && c !== dome) top(c); }); } /* lo nuevo (estrella, efectos del mapa, chispas) va encima de la sombra */ const dm = 1 - (1 - (md.dim == null ? 1 : md.dim)) * k, b = 1 + (C.boost || 0) * 1.8; dimmed.forEach(([lt, v]) => lt.intensity = v * dm * b); if (dome) { dome.material.opacity = k * (md.skyA || 1); dome.position.copy(st.camP); } if (fog0 && fogN) st.s.fog.color.copy(fog0).lerp(fogN, k * (md.skyA || 1) * .8); };

    // ---- línea de tiempo ----
    const D = { hero: 1.32, shoot: 1.75, wide: 4.35, dive: 5.2, end: 6.55 }; let estela = 0, ascenso = 0, festejo = false;
    let t = 0, f0 = 0, titled = 0, untitled = 0, whip = 0, dived = 0, hit = 0, glinted = 0;
    const heroA = P0.clone().setY(P0.y + 1.7), camHero = (k) => { const a = -.55 + k * .75, r = (6.4 - k * .8) * far; return P0.clone().addScaledVector(dir, Math.cos(a) * r).addScaledVector(side, Math.sin(a) * r).setY(P0.y + 1.05); };
    const starUp = P0.clone().setY(P0.y + 3.4), bez = (a, c, b, k) => { const u = 1 - k; return new TH.Vector3(u * u * a.x + 2 * u * k * c.x + k * k * b.x, u * u * a.y + 2 * u * k * c.y + k * k * b.y, u * u * a.z + 2 * u * k * c.z + k * k * b.z); };
    const upMid = starUp.clone().lerp(skyAt, .5); upMid.y = Math.max(starUp.y, skyAt.y) + 6; const dnMid = skyAt.clone().lerp(P0, .5); dnMid.y = Math.max(skyAt.y, P0.y) + 5;
    const camA0 = st.camAt.clone(), camP0 = st.camP.clone(); let shotA = camA0.clone(), shotP = camP0.clone();
    if (o.userData) o.userData.gaze = 1; A.act && A.act(o, 'cheer', 1.2); J.voice && J.voice(i, 'oh'); J.flash && J.flash(160, '#fff6d0');
    const sub = `${B0.n || ''}`;
    let done; const fin = new Promise(r => { done = r; });
    let last = performance.now();
    upd = (tt, dt0) => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000) * speed; last = now; t += dt; const sk = star;
      sk.tick(t, dt, 1); sk.g.lookAt(st.cam.position); // la estrella siempre de frente a la cámara, girando sobre sí
      // 1) toma de héroe: sube girando
      if (t < D.hero) { const k = seg(t, 0, 1.05), e = eBack(k); sk.g.position.lerpVectors(P0.clone().setY(P0.y + .4), starUp, eOut(k)); sk.g.scale.setScalar(Math.max(.01, e * 1.05)); sk.core.rotation.z = (1 - eOut(k)) * 14 + t * 1.2; sk.core.rotation.y = Math.sin(t * 3) * .35;
        sk.rays.material.opacity = eOut(seg(t, .4, 1.1)) * .42; sk.rays.scale.setScalar(5 + e * 3);
        if (t > .95 && !glinted) { glinted = 1; sfx.glint(); } sk.glint.material.opacity = Math.sin(seg(t, .95, 1.3) * Math.PI); sk.glint.material.rotation = t * 2;
        shotA.lerpVectors(heroA, sk.g.position, .45); shotP.copy(camHero(eIO(seg(t, 0, D.hero)))); const kk = eOut(seg(t, 0, .45)); st.camAt.lerpVectors(camA0, shotA, kk); st.camP.lerpVectors(camP0, shotP, kk);
        if (Math.random() < .6) spark(st, sk.g.position.clone().add(new TH.Vector3(rnd(-.5, .5), -.6, rnd(-.5, .5))), Math.random() < .5 ? '#ffd45a' : '#fff', { spd: 1.2, g: 2, life: 600 }); }
      // 2) sale disparada hacia el templo: barrido de cámara
      else if (t < D.shoot) { if (!whip) { whip = 1; sfx.whip(); el.querySelector('.fze-whip').classList.add('go'); J.shock && J.shock(sk.g.position.clone(), '#ffd45a', 3, 300); f0 = 0; }
        const k = seg(t, D.hero, D.shoot), e = eIO(k); sk.g.position.copy(bez(starUp, upMid, skyAt, eIO(k))); sk.g.scale.setScalar(1.05 + k * 1.2); sk.core.rotation.z += dt * 20;
        ascenso += Math.min(3, dt * 100);
        for (let j = 0; ascenso >= 1; ascenso--, j++) spark(st, sk.g.position, j ? '#ffd45a' : '#ffffff', { spd: .6, life: 700, s: .7 });
        st.camAt.lerpVectors(shotA, wideAt, e);
        st.camAt.y += 2 * Math.sin(Math.PI * e);
        st.camP.lerpVectors(shotP, wideP(0), e); setMood(eIO(k)); }
      // 3) toma abierta con el efecto del mapa y el título
      else if (t < D.wide) { const k = seg(t, D.shoot, D.wide), tc = t - D.shoot; mapFx.upd(tc, dt); setMood(1);
        sk.g.position.copy(skyAt).setY(skyAt.y + Math.sin(tc * 2.4) * .3); sk.g.scale.setScalar(2.25 + Math.sin(tc * 5) * .06); sk.core.rotation.z = Math.sin(tc * 2) * .25; sk.rays.material.opacity = .5; sk.rays.scale.setScalar(9);
        // Recoger las luces antes de la caída. Reutilizar los destellos de la estrella.
        const carga = eIO(seg(t, D.wide - .86, D.wide));
        sk.motes.forEach(m => m.position.multiplyScalar(1 - .48 * carga));
        sk.glint.material.opacity = .72 * carga;
        sk.rays.material.rotation += dt * carga * 1.6;
        st.camAt.copy(wideAt); st.camP.copy(wideP(eOut(k)));
        if (!titled && tc > .2) { titled = 1; const tl = el.querySelector('.fze-ttl'); tl.innerHTML = titleHTML(inf, sub); tl.style.setProperty('--acc', inf.c); requestAnimationFrame(() => tl.classList.add('on')); if (speed > 1) tl.classList.add('out'); }
        if (!untitled && t > D.wide - .32) { untitled = 1; const tl = el.querySelector('.fze-ttl'); tl.classList.add('out'); } }
      // 4) regresa en picada hacia el personaje; la cámara la persigue
      else if (t < D.dive) { if (!dived) { dived = 1; sfx.dive(); shotA.copy(st.camAt); shotP.copy(st.camP); } const k = seg(t, D.wide, D.dive), e = eIO(seg(k, .12, 1)), tc = t - D.shoot; mapFx.upd(tc, dt); setMood(1 - eIO(seg(t, D.wide, D.dive + .3)));
        const pos = bez(skyAt, dnMid, P0.clone().setY(P0.y + 1.1), e); sk.g.position.copy(pos); sk.g.scale.setScalar(2.25 - e * 1.4);
        sk.motes.forEach(m => m.position.multiplyScalar(.52 + .48 * e)); sk.core.rotation.z += dt * 16; sk.rays.material.opacity = .85 * (1 - e); sk.glint.material.opacity = .72 * (1 - e);
        // Presupuesto por segundo para que una pantalla de 120 Hz no duplique los sprites.
        estela = Math.min(3, estela + dt * 90);
        const cantidad = Math.floor(estela);
        estela -= cantidad;
        for (let j = 0; j < cantidad; j++) spark(st, pos, j % 2 ? '#ffd45a' : '#ffffff', { spd: .5, life: 650, s: .8 });
        const want = pos.clone().addScaledVector(dir, 6.5 * far).add(new TH.Vector3(0, 3.2 * far, 0)); st.camAt.lerpVectors(shotA, pos, e); st.camP.lerpVectors(shotP, want, e); }
      // 5) golpe: onda dorada, el personaje festeja
      else { if (!hit) { hit = 1; finale(id); sk.g.visible = false; const at2 = P0.clone().setY(P0.y + 1);
          J.flash && J.flash(220, '#fff2b8'); J.shake && J.shake(.3, 380); J.shock && J.shock(at2, '#ffffff', 6, 520); J.shock && J.shock(at2, '#ffd45a', 4.2, 460); J.ground && J.ground(P0.clone().setY(P0.y + .12), '#ffd45a', 5, 700);
          J.stars && J.stars(at2.clone().setY(at2.y + .6), 16, ['#ffd45a', '#ffffff', inf.c]); st.burst(at2, ['#ffd45a', '#fff', inf.c], 40, { spd: 7, size: .5, up: 1.6, g: 6 }); A.act && A.act(o, 'jump', .8);
          el.classList.remove('in'); ov && ov.classList.remove('fze-on'); }
        const k = seg(t, D.dive, D.end), want = P0.clone().addScaledVector(dir, 6.2 * far).add(new TH.Vector3(0, 3.4 * far, 0)); const paso = dt * 60 * eIO(seg(k, .04, .25));
        st.camAt.lerp(P0.clone().setY(P0.y + 1.2), 1 - .88 ** paso);
        st.camP.lerp(want, 1 - .9 ** paso); setMood(0);
        // El salto mueve la ficha completa, aunque el tablero use una escala propia.
        // El festejo sigue el reloj de la estrella, incluso al saltar la secuencia.
        const salto = seg(t, D.dive + .06, D.dive + .55);
        o.position.y = baseY + .38 * 4 * salto * (1 - salto);
        if (!festejo && salto >= 1) {
          festejo = true;
          A.act && A.act(o, 'cheer', 1.6);
          if (speed === 1 && J.voice) J.voice(i, 'yay');
        }
        if (t >= D.end) done(); }
      st.camT.copy(st.camP); if (dome) dome.position.copy(st.camP); };
    st.upd.push(upd);
    await fin;
    removeEventListener('keydown', kd);
  } catch (e) { console.warn('estrella', e); }
  finally {
    try { const j = upd ? st.upd.indexOf(upd) : -1; if (j >= 0) st.upd.splice(j, 1); } catch (e) { }
    try { dimmed.forEach(([lt, v]) => lt.intensity = v); } catch (e) { }
    try { if (st.s.fog && mapFx) { /* la niebla vuelve a su color */ } } catch (e) { }
    try { mapFx && mapFx.dispose(); } catch (e) { } made.forEach(m => { try { free(st, m); } catch (e) { } }); try { sky && sky.dispose(); } catch (e) { }
    o.position.y = baseY; if (o.userData) o.userData.gaze = gaze;
    st.orbOn = oldOrb; st.pace = oldPace || 1; if (el) { el.classList.remove('in'); const e2 = el; setTimeout(() => e2.remove(), 450); } ov && ov.classList.remove('fze-on'); busy = false;
    try { A.focus && A.focus(i); } catch (e) { }
  }
};
// restaura la niebla: se guarda al empezar (ver setMood); aquí un envoltorio que la devuelve siempre
const run = async (i, A, n, id) => { const s = A && A.S || S(), fog = s && s.st && s.st.s.fog ? s.st.s.fog.color.clone() : null; try { await play(i, A, n, id); } finally { if (fog && s.st && s.st.s.fog) s.st.s.fog.color.copy(fog); } };

// La estrella que regresó a la ficha sostiene el vuelo hasta la nueva casilla.
// El rastro se mide en unidades del mundo: mantiene el largo a 30, 60 o 120 Hz.
const transporte = (st, origen, destino, color) => {
  if (off()) return null;
  const TH = T(), quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const geo = starGeo(), colores = [];
  // Las caras de la estrella original, con luz fija bajo los pies incluso de noche.
  for (let i = 0; i < 10; i++) {
    for (const tono of [i % 2 ? 0xffbc20 : 0xffeb73, 0xe45c15, 0xff8122, 0xf06312]) {
      const c = new TH.Color(tono);
      for (let j = 0; j < 3; j++) colores.push(c.r, c.g, c.b);
    }
  }
  geo.setAttribute('color', new TH.Float32BufferAttribute(colores, 3));
  const tabla = new TH.Mesh(geo, new TH.MeshBasicMaterial({vertexColors:true}));
  tabla.name = 'fz-estrella-viaje';
  const luz = sprite(st.glow, 0xffcc3c);
  luz.renderOrder = 12;
  const eje = destino.clone().sub(origen), distancia2 = eje.lengthSq();
  const avance = new TH.Vector3(), lado = new TH.Vector3(), vista = new TH.Vector3();
  const actual = origen.clone(), delta = origen.clone();
  const tramos = 24, salto = .26;
  const ruta = Array.from({length: tramos}, () => origen.clone());
  // Dos filamentos del color del mapa flanquean la franja de luz.
  const franjas = [-1.48,-1.32,-1.16,-.96,-.64,-.17,0,.17,.64,.96,1.16,1.32,1.48];
  const tintas = [color, color, color, 0xff7a23, 0xffa413, 0xffeb50, 0xffffea].map(t => new TH.Color(t));
  const alfa = [0, .9, 0, 0, .9, 1, 1];
  const ancho = franjas.length, pos = [], rgb = [], idx = [];
  for (let j = 0; j <= tramos; j++) {
    for (let l = 0; l < ancho; l++) {
      const f = Math.min(l, ancho - 1 - l), c = tintas[f];
      pos.push(0,0,0);
      rgb.push(c.r, c.g, c.b, alfa[f] * (1 - j/tramos) ** .7);
      if (j && l) {
        const b = j*ancho + l;
        idx.push(b-ancho-1, b-1, b, b, b-ancho, b-ancho-1);
      }
    }
  }
  const banda = new TH.BufferGeometry(), vertices = new TH.Float32BufferAttribute(pos, 3);
  banda.setAttribute('position', vertices);
  banda.setAttribute('color', new TH.Float32BufferAttribute(rgb, 4));
  banda.setIndex(idx);
  const cinta = new TH.Mesh(banda, new TH.MeshBasicMaterial({vertexColors:true, transparent:true, depthWrite:false, side:TH.DoubleSide}));
  cinta.name = 'fz-estela-viaje';
  cinta.material.forceSinglePass = true;
  cinta.frustumCulled = false;
  cinta.renderOrder = 11;
  const escena = st.s;
  escena.add(tabla, luz, cinta);
  tabla.visible = luz.visible = cinta.visible = false;
  return {
    frame(p, k) {
      if (k == null) k = distancia2 ? cl(avance.subVectors(p, origen).dot(eje) / distancia2) : 1;
      const s = Math.min(1, Math.sqrt(k/.048), Math.sqrt((1-k)/.048));
      tabla.visible = luz.visible = s > 0;
      tabla.position.copy(p);
      tabla.position.y -= .18 * s;
      tabla.rotation.set(-Math.PI/2 + .055, 0, quiet ? 0 : .52*Math.sin(Math.PI*k));
      tabla.scale.set(1.33*s, 1.33*s, .49*s);
      luz.position.copy(tabla.position);
      luz.scale.setScalar(3.5*s);
      luz.material.opacity = s*.64;
      cinta.visible = !quiet && s > 0;
      if (!cinta.visible) return;

      // Reutilizar los mismos puntos y el mismo búfer durante todo el trayecto.
      actual.copy(tabla.position);
      const d = delta.subVectors(actual, ruta[0]).length();
      const pasos = d / salto, n = Math.min(tramos, Math.floor(pasos));
      if (n) {
        delta.multiplyScalar(salto / d);
        for (let i = tramos - 1; i >= n; i--) ruta[i].copy(ruta[i - n]);
        const resto = pasos - Math.floor(pasos);
        for (let i = 0; i < n; i++) ruta[i].copy(actual).addScaledVector(delta, -(resto + i));
      }
      lado.set(1,0,0);
      for (let i = 0; i <= tramos; i++) {
        const v = i ? ruta[i - 1] : actual, u = i / tramos;
        const a = i > 1 ? ruta[i - 2] : actual, b = ruta[Math.min(i, tramos-1)];
        avance.subVectors(a,b).cross(vista.subVectors(st.cam.position,v));
        if (avance.lengthSq() > .00001) {
          if (avance.dot(lado) < 0) avance.negate();
          lado.copy(avance).normalize();
        }
        const radio = (.51 - .44*u) * s;
        for (let j = 0; j < ancho; j++) {
          const w = franjas[j]*radio;
          vertices.setXYZ(i*ancho+j, v.x+lado.x*w, v.y+lado.y*w, v.z+lado.z*w);
        }
      }
      vertices.needsUpdate = true;
    },
    dispose() {
      escena.remove(tabla, luz, cinta);
      geo.dispose(); tabla.material.dispose(); luz.material.dispose();
      banda.dispose(); cinta.material.dispose();
    }
  };
};

G.FZ_ESTRELLA = { play: run, INFO, FX, score, finale, transporte };
})();
