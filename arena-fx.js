// Kotodama Arena: cuerpo con movimiento orgánico (esqueleto virtual en el sombreador), sonidos de videojuego variados,
// clima y presentación de sinergias al empezar cada pelea.
(function () {
const A = window.ARENA, T = () => window.THREE;

// Algunos retratos conservan el plano de estudio entre las patas o una peana
// clara. Sólo se examina la franja afectada de las familias revisadas. No se
// cambia el src: de él dependen el modelo 3D, los gestos y la caché sin conexión.
const peana = /^(?:anka.|alci[45]|alpi5|baghi[0-4]|chispa.|drako[1-4]|duma5|fenni5|gobi[0-3]|hongo.|hoo.|jagu5|kangu.|khepri[0-3]|kiwi.|komo.|koral[0-4]|levi[1-5]|lodo.|loto[0-3]|lundi[0-3]|manti[0-4]|mayu.|mudoni.|nhai.|ori.|pandi.|pari.|reybrote.|rino.|roca.|trolli.|vesu[0-3]|zumbi.)$/;
// Inicio del hueco en porcentaje de la altura. El umbral es mucho más
// restrictivo que el de la peana para respetar plumas, espuma y pelaje.
const hueco = {
  alci0: 67, alci3: 70, alci4: 71, alci5: 60, alpi5: 65, aurora0: 82, aurora1: 72, aurora2: 67, aurora3: 63,
  basti2: 70, basti3: 69, baghi1: 77, baghi2: 75, baghi3: 75, baghi4: 75, drako1: 77, duma2: 65, duma3: 70, galo5: 74,
  gobi1: 54, gobi2: 52, gobi3: 52, jagu2: 57, jagu3: 60, jagu4: 60, jagu5: 59,
  khepri0: 67, khepri1: 65, khepri2: 58, khepri3: 50,
  kirin0: 74, kirin1: 70, kirin2: 70, kirin3: 70, kirin4: 69,
  linci1: 70, linci2: 70, linci3: 70, loto1: 68, loto2: 68, loto3: 68,
  nhai1: 66, nhai3: 39, nhai4: 38, nhai5: 37, ori5: 78,
  pegi0: 65, pegi1: 61, pegi2: 63, pegi3: 59, pegi4: 50,
  rai0: 82, rai1: 71, rai2: 68, rai5: 70, reybrote0: 67,
  rino0: 71, rino1: 68, rino2: 68, rino3: 68, rino4: 68,
  seti2: 74, seti3: 66, takhi0: 69, takhi1: 71, takhi2: 67, takhi3: 68,
  thundi0: 75, thundi2: 74, thundi3: 73, thundi4: 74,
  twiga0: 69, twiga1: 70, twiga2: 70, twiga3: 70, twiga4: 70,
  vesu1: 72, vesu2: 72, vesu3: 71, vesu4: 71, zunzu1: 77
};
const recorte = (img, mascara) => {
  const id = /(?:^|\/)arena\/(?:expr\/)?(([a-z]+)\d)(?:_(\w+))?\.webp$/.exec(img.src);
  if (!id) return null;
  const base = peana.test(id[1]), inicio = hueco[id[1]] || 100;
  if (!base && inicio === 100) return null;
  const cv = document.createElement('canvas'), n = Math.min(mascara ? 320 : 720, img.naturalWidth);
  cv.width = cv.height = n;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx || !n) return null;
  // La peana a veces deja un margen transparente por debajo de los pies.
  const pie = Math.floor(n * (id[3] ? .895 : /^(anka|hoo)$/.test(id[2]) ? .82 : .868));
  const y = Math.min(pie, Math.floor(n * inicio / 100));
  ctx.drawImage(img, 0, 0, n, n);
  const banda = ctx.getImageData(0, y, n, n - y), d = banda.data;
  const suelo = base ? (pie - y) * n * 4 : d.length;
  const alfa = new Uint8Array(d.length / 4);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const min = Math.min(d[i], d[i + 1], d[i + 2]), max = Math.max(d[i], d[i + 1], d[i + 2]);
    const fondo = inicio < 100 ? (min - 221) / 21 : 0;
    const claro = i < suelo ? fondo : Math.max(fondo, Math.min((min - 116) / 31, (68 - max + min) / 17));
    if (claro > 0) alfa[i >> 2] = Math.min(255, 255 * claro);
  }
  // Suavizar también los bordes donde se mezclan el blanco y el pelaje.
  for (let j = 0; j < alfa.length; j++) {
    let a = alfa[j];
    if (j > n && j < alfa.length - n && j % n && (j + 1) % n) {
      a = Math.max(a, .82 * Math.max(alfa[j - n], alfa[j + n], alfa[j - 1], alfa[j + 1]));
    }
    d[4 * j + 3] *= 1 - a / 255;
  }
  ctx.putImageData(banda, 0, y);
  return cv;
};
A.figuraLimpia = img => recorte(img, false) || img;
// Una sola máscara alfa por retrato, incluso para el brillo legendario.
// Caché acotada: ni lienzos persistentes ni lectura de píxeles por fotograma.
const mascaras = new Map();
document.addEventListener('load', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.src.includes('/img/arena/') || !img.isConnected || !img.closest('.kp, .ar-team, .as-mon, .ar-pic, .ar-fm')) return;
  const brillo = img.parentElement.querySelector(':scope > .shine');
  let mask = mascaras.get(img.src);
  if (!mask) {
    const cv = recorte(img, true);
    if (cv) {
      const g = cv.getContext('2d');
      g.globalCompositeOperation = 'source-in';
      g.fillRect(0, 0, cv.width, cv.height);
      mask = 'url(' + cv.toDataURL() + ')';
      if (mascaras.size >= 24) mascaras.delete(mascaras.keys().next().value);
      mascaras.set(img.src, mask);
    }
  }
  if (!mask && !img.dataset.recorte && !brillo) return;
  if (mask) img.dataset.recorte = '1';
  img.style.webkitMaskImage = img.style.maskImage = mask || '';
  if (mask) {
    img.style.webkitMaskSize = img.style.maskSize = 'contain';
    img.style.webkitMaskRepeat = img.style.maskRepeat = 'no-repeat';
    img.style.webkitMaskPosition = img.style.maskPosition = 'center';
  }
  if (brillo) brillo.style.webkitMaskImage = brillo.style.maskImage = mask || 'url(' + img.src + ')';
}, true);

// Inspiración algo más breve que la espiración. La fase avanza con dt: ni
// cambiar de postura ni quedarse con poca vida provoca un salto de ritmo.
const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
K.pulsoArena = (m, dt, reposo = 1) => {
  const fatiga = m.fatigue || 0;
  m.fase = (m.fase ?? m.ph) + Math.min(.1, dt) * (2.52 - .12 * (m.c?.f || 0) + .45 * fatiga);
  const a = m.fase;
  return reducir.matches ? 0 : Math.sin(a + .19 * Math.sin(a)) * reposo * (1 + .26 * fatiga);
};

// ---------- esqueleto virtual: la figura se dobla desde los pies, respira, la cabeza va con retraso y acompaña los gestos de ataque ----------
const DEFORM = `
  vec4 kwp = modelMatrix * vec4(transformed, 1.0);
  float khh = clamp((kwp.y - uBase) / uH, 0.0, 1.25), kh2 = khh * khh;
  vec3 koff = vec3(0.0);
  koff += uSide * (sin(uT * 1.7 + uPh) * 0.045 * uAmp * kh2 * uH);
  koff += uFwd * (sin(uT * 1.15 + uPh * 1.3) * 0.032 * uAmp * kh2 * uH);
  koff += uSide * (sin(uT * 1.7 + uPh - 0.9) * 0.03 * uAmp * smoothstep(0.62, 1.0, khh) * uH);
  vec2 krc = kwp.xz - uC.xz;
  float kbm = smoothstep(0.12, 0.5, khh) * (1.0 - smoothstep(0.7, 1.0, khh));
  #ifdef KOTO_ARENA
  // Apoyo desde la cadera. La planta queda fija y, por encima de los
  // hombros, la cara gira en bloque sin separar los ojos del modelo.
  float apoyo = smoothstep(.12, .62, khh);
  koff += uFwd * uCarga.x * apoyo * uH;
  koff.y += uCarga.y * apoyo * uH;
  float pecho = smoothstep(0.14, 0.39, khh) * (1.0 - smoothstep(0.46, 0.66, khh));
  koff.xz += krc * (0.025 * uAire * pecho);
  koff.y += 0.019 * uAire * smoothstep(0.10, 0.60, khh) * uH;
  #else
  // Las figuras de Fiesta siguen con sus parámetros de movimiento.
  koff.xz += krc * (sin(uT * 2.3 + uPh) * 0.04 * uAmp * kbm);
  koff.y += sin(uT * 2.3 + uPh - 0.6) * 0.02 * uAmp * smoothstep(0.55, 1.0, khh) * uH;
  #endif
  koff += uBend * kh2 * uH;
  koff.xz += vec2(sin(khh * 13.0 - uT * 32.0), cos(khh * 11.0 - uT * 29.0)) * uHit * 0.025 * uH * khh;
  // poderes (arena-poderes.js): torsión, ondulación, inflarse y estirar la cabeza hacia delante
  vec2 krt = kwp.xz + koff.xz - uC.xz; float kta = uTw * khh;
  #ifdef KOTO_ARENA
  kta += uCarga.z * apoyo;
  #endif
  float kcs = cos(kta), ksn = sin(kta);
  koff.xz += vec2(krt.x * kcs - krt.y * ksn, krt.x * ksn + krt.y * kcs) - krt;
  koff += uSide * (sin(khh * 7.0 - uT * 18.0) * uWv * 0.09 * uH * khh);
  koff.xz += krc * (uPf * kbm); koff.y += uPf * kbm * 0.12 * uH;
  koff += uFwd * (uRe * smoothstep(0.45, 1.0, khh) * uH * 0.3);
  kwp.xyz += koff;
  transformed = (inverse(modelMatrix) * kwp).xyz;`;
K.softBody = (root, arena = false) => {
  const TH = T(); if (!TH || !root) return null;
  const U = { uT: { value: 0 }, uBase: { value: 0 }, uH: { value: 1 }, uPh: { value: Math.random() * 6.28 }, uAmp: { value: arena ? .14 : 1 }, uAire: { value: 0 }, uHit: { value: 0 }, uTw: { value: 0 }, uWv: { value: 0 }, uPf: { value: 0 }, uRe: { value: 0 },
    uSide: { value: new TH.Vector3(1, 0, 0) }, uFwd: { value: new TH.Vector3(0, 0, 1) }, uC: { value: new TH.Vector3() }, uBend: { value: new TH.Vector3() } };
  if (arena) U.uCarga = { value: new TH.Vector3() };
  root.traverse(o => { if (!o.isMesh || !o.material) return; const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(mt => { mt.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      // También los materiales sin defines (p. ej. las capas de la cara).
      sh.vertexShader = (arena ? '#define KOTO_ARENA 1\nuniform vec3 uCarga;\n' : '') + 'uniform float uT, uBase, uH, uPh, uAmp, uAire, uHit, uTw, uWv, uPf, uRe; uniform vec3 uSide, uFwd, uC, uBend;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + DEFORM); };
      mt.customProgramCacheKey = () => arena ? 'kotoSoft4' : 'kotoSoft2'; mt.needsUpdate = true; }); });
  return U;
};

const SP = A.Scene && A.Scene.prototype;
if (SP) {
  const _set = SP.setMon;
  SP.setMon = async function (i, c, opt) { const r = await _set.call(this, i, c, opt); const m = this.mons[i]; if (m && m.glb && !m.soft) { const pv = m.spr.children[0]; m.soft = K.softBody(pv, true); } return r; };
  // Después de la pose y antes del render. El eje del cuerpo viaja con la figura,
  // también al saltar: la altura del suelo no debe retorcer las patas en el aire.
  SP.syncBody = function (m, t, aire = 0) {
    const U = m.soft, u = m.away;
    U.uT.value = t; U.uH.value = m.h;
    U.uC.value.copy(m.g.position).add(m.spr.position);
    U.uBase.value = U.uC.value.y;
    U.uFwd.value.set(-u.x, 0, -u.z); U.uSide.value.set(u.z, 0, -u.x);
    U.uAire.value = aire;
    U.uAmp.value = reducir.matches ? 0 : .14 + .05 * m.fatigue;
    U.uTw.value = (m.tw || 0) * .24; U.uWv.value = (m.wv || 0) * .18;
    U.uPf.value = (m.pf || 0) * .2; U.uRe.value = (m.re || 0) * .21;
    const bend = (m.lean || 0) * .075;
    U.uBend.value.set(u.x * bend, 0, u.z * bend);
  };
  const _lunge = SP.lunge; SP.lunge = function (i) { sfx.whoosh(); return _lunge.call(this, i); };
  const _faint = SP.faint; SP.faint = function (i) { setTimeout(() => sfx.crowd(i ? 1 : -1), 500); { const bt = document.querySelector('.ar-bt'); if (bt) { const k = document.createElement('div'); k.className = 'ar-ko'; k.textContent = 'K.O.'; bt.appendChild(k); setTimeout(() => k.remove(), 1600); } } return _faint.call(this, i); };
  const _cheer = SP.cheer; SP.cheer = function (i) { sfx.applause(); return _cheer.call(this, i); };
  const _miss = SP.miss; SP.miss = function (i, shot) { sfx.dodge(); return _miss.call(this, i, shot); };
  const _buff = SP.buff; SP.buff = function (...a) { sfx.powerUp(); return _buff.call(this, ...a); };
  const _heal = SP.heal; SP.heal = function (...a) { sfx.healS(); return _heal.call(this, ...a); };
}

// ---------- sonidos sintetizados, nunca iguales (tono y variante al azar) ----------
const on = () => K.sfx && K.sfx.on && K.ac && K.ac();
const rnd = (a, b) => a + Math.random() * (b - a);
const osc = (a, f, f2, t0, dur, type = 'sine', vol = .15) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05); };
const nz = (a, t0, dur, vol, ft, f1, f2, q = 1, shape = 2) => { const len = Math.max(1, Math.floor(a.sampleRate * dur)), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, shape);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = ft; f.Q.value = q; const t = a.currentTime + t0; f.frequency.setValueAtTime(f1, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(t); };
const HIT = {
  agua: (a, p, t) => { nz(a, t, .4, .5, 'bandpass', 2200 * p, 380, 1.4); for (let k = 0; k < 3; k++) osc(a, rnd(500, 1100) * p, rnd(900, 1600) * p, t + .05 + k * rnd(.04, .08), .07, 'sine', .08); },
  fuego: (a, p, t) => { nz(a, t, .45, .55, 'lowpass', 1400 * p, 300, 1); osc(a, 140 * p, 55, t, .35, 'sine', .3); for (let k = 0; k < 6; k++) nz(a, t + rnd(.05, .4), .02, .35, 'highpass', 3000, 0, 1, 1); },
  planta: (a, p, t) => { nz(a, t, .3, .45, 'bandpass', 2800 * p, 700, 2); osc(a, 320 * p, 180, t + .02, .12, 'triangle', .18); osc(a, 260 * p, 150, t + .1, .1, 'triangle', .12); },
  tierra: (a, p, t) => { osc(a, 95 * p, 38, t, .5, 'sine', .45); nz(a, t, .6, .6, 'lowpass', 380 * p, 120, 1, 1.5); nz(a, t + .08, .25, .25, 'bandpass', 900, 300, 3); },
  rayo: (a, p, t) => { osc(a, 1900 * p, 180, t, .22, 'sawtooth', .1); nz(a, t, .3, .35, 'highpass', 2500 * p, 6000, 1); osc(a, 60, 40, t + .05, .4, 'square', .08); },
  espiritu: (a, p, t) => { osc(a, 760 * p, 260, t, .45, 'sine', .14); osc(a, 770 * p, 265, t, .45, 'triangle', .08); nz(a, t, .5, .25, 'bandpass', 600 * p, 1800, 4); },
  neutro: (a, p, t) => { nz(a, t, .18, .55, 'lowpass', 1400 * p, 400, 1); osc(a, 170 * p, 70, t, .22, 'sine', .3); }
};
const sfx = A.sfx2 = {
  whoosh: () => { const a = on(); if (!a) return; nz(a, 0, rnd(.22, .32), .35, 'bandpass', rnd(500, 900), rnd(2500, 4200), 1.6, 1); },
  dodge: () => { const a = on(); if (!a) return; nz(a, 0, .25, .3, 'bandpass', 3800, 900, 2, 1); osc(a, 900, 1500, .05, .12, 'sine', .05); },
  powerUp: () => { const a = on(); if (!a) return; const b = rnd(330, 440); [0, 4, 7, 12].forEach((s, k) => osc(a, b * Math.pow(2, s / 12), 0, k * .07, .18, 'square', .04)); nz(a, 0, .5, .12, 'highpass', 4000, 9000, 1, 1); },
  healS: () => { const a = on(); if (!a) return; const b = rnd(520, 640); [0, 7, 12, 16].forEach((s, k) => osc(a, b * Math.pow(2, s / 12), 0, k * .09, .4, 'sine', .07)); },
  crowd: (side) => { const a = on(); if (!a) return; for (let k = 0; k < 3; k++) nz(a, k * .12, 1.3, .18, 'bandpass', rnd(400, 700), rnd(900, 1400), 1.2, .6); },
  applause: () => { const a = on(); if (!a) return; for (let k = 0; k < 70; k++) nz(a, rnd(0, 1.8), .03, rnd(.1, .3), 'bandpass', rnd(1500, 3500), 0, 1.5, 1); nz(a, 0, 1.6, .12, 'bandpass', 800, 1600, .8, .7); },
  drum: () => { const a = on(); if (!a) return; for (let k = 0; k < 10; k++) { osc(a, rnd(90, 110), 50, k * .07, .12, 'sine', .25 + k * .02); nz(a, k * .07, .06, .15, 'lowpass', 600, 0, 1); } osc(a, 70, 35, .75, .8, 'sine', .5); nz(a, .75, .9, .4, 'lowpass', 500, 120, 1); },
  stinger: () => { const a = on(); if (!a) return; const b = rnd(392, 523); [0, 3, 7, 10, 12].forEach((s, k) => osc(a, b * Math.pow(2, s / 12), 0, k * .06, .25, 'sawtooth', .035)); },
  weather: (id) => { const a = on(); if (!a) return;
    if (id === 'lluvia') nz(a, 0, 2.5, .2, 'highpass', 2500, 0, .7, .3);
    else if (id === 'tormenta') { nz(a, .2, 2.2, .5, 'lowpass', 220, 60, 1, 1.2); nz(a, 0, .15, .4, 'highpass', 2000, 0, 1, 1); }
    else if (id === 'viento' || id === 'niebla') nz(a, 0, 2.4, .22, 'bandpass', 400, 1600, 3, .4);
    else if (id === 'sismo') { osc(a, 45, 30, 0, 1.6, 'sine', .5); nz(a, 0, 1.6, .4, 'lowpass', 160, 60, 1, .8); }
    else if (id === 'sol') { osc(a, 220, 440, 0, 1.4, 'sine', .06); osc(a, 330, 660, .1, 1.3, 'sine', .04); }
    else if (id === 'luna') [0, 5, 9].forEach((s, k) => osc(a, 440 * Math.pow(2, s / 12), 0, k * .2, 1.2, 'sine', .05));
    else if (id === 'primavera') [0, 4, 7, 11, 14].forEach((s, k) => osc(a, 660 * Math.pow(2, s / 12), 0, k * .1, .3, 'triangle', .05)); }
};
const flash = (cls, ms) => { const bt = document.querySelector('.ar-bt'); if (!bt) return; const f = document.createElement('div'); f.className = 'ar-flash ' + cls; bt.appendChild(f); setTimeout(() => f.remove(), ms); };
A.hitFx = (type, crit, eff) => { const col = (A.TYPES[type] || {}).c || '#ffd45a'; const bt = document.querySelector('.ar-bt'); if (bt) bt.style.setProperty('--hit', col);
  if (crit) { flash('crit', 520); bt && (bt.classList.remove('zoomhit'), void bt.offsetWidth, bt.classList.add('zoomhit')); }
  else if (eff === 2) flash('super', 600); else flash('norm', 300); };
A.sfxHit = (type, crit, eff, hits) => { A.hitFx(type, crit, eff); const a = on(); if (!a) return; const f = HIT[type] || HIT.neutro, p = rnd(.88, 1.14);
  const n = hits || 1; for (let k = 0; k < n; k++) f(a, p * (1 + k * .06), k * .11);
  if (crit) { osc(a, 1320 * p, 0, .02, .25, 'square', .05); osc(a, 1760 * p, 0, .06, .3, 'square', .04); osc(a, 60, 30, 0, .5, 'sine', .5); }
  if (eff === 2) [0, 4, 7].forEach((s, k) => osc(a, 523 * Math.pow(2, s / 12) * p, 0, .15 + k * .05, .15, 'triangle', .06));
  else if (eff < 1) osc(a, 200, 120, .1, .25, 'triangle', .07); };
// variedad en el anunciador: a veces un acorde de combo
const _call = K.announce; if (_call) K.announce = (t) => { if (/combo|super/i.test(t || '')) sfx.stinger(); return _call(t); };

// ---------- clima y sinergias al empezar ----------
A.battleIntro = async (ov, B) => {
  const bt = ov.querySelector('.ar-bt'); if (!bt) return; const W = B.wx;
  if (W && W.id !== 'calma') { const l = document.createElement('div'); l.className = 'ar-wx wx-' + W.id; if (W.id === 'primavera') l.innerHTML = Array.from({ length: 16 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${-(k * .7) % 6}s;animation-duration:${5 + (k % 4)}s">🌸</i>`).join(''); bt.insertBefore(l, bt.children[1]); }
  const S0 = B.sides[0], S1 = B.sides[1], syn = (S) => Object.keys(S.syn || {}).map(k => `<span class="ar-syn">${A.SYN[k].e} ${A.SYN[k].n}</span>`).join('');
  const card = document.createElement('div'); card.className = 'ar-intro';
  card.innerHTML = `${W ? `<div class="wx"><span>${W.e}</span><b>${W.n}</b><small>${W.d}</small></div>` : ''}${syn(S0) ? `<div class="sy"><small>Tus sinergias</small>${syn(S0)}</div>` : ''}${syn(S1) ? `<div class="sy foe"><small>Sinergias del rival</small>${syn(S1)}</div>` : ''}`;
  bt.appendChild(card); sfx.drum(); if (W) setTimeout(() => sfx.weather(W.id), 700);
  await new Promise(r => setTimeout(r, 2300)); card.classList.add('out'); setTimeout(() => card.remove(), 500);
};
})();
