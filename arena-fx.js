// Kotodama Arena: cuerpo con movimiento orgánico (esqueleto virtual en el sombreador), sonidos de videojuego variados,
// clima y presentación de sinergias al empezar cada pelea.
(function () {
const A = window.ARENA, T = () => window.THREE;

// ---------- esqueleto virtual: la figura se dobla desde los pies, respira, la cabeza va con retraso y tiembla como gelatina al recibir golpes ----------
const DEFORM = `
  vec4 kwp = modelMatrix * vec4(transformed, 1.0);
  float khh = clamp((kwp.y - uBase) / uH, 0.0, 1.25), kh2 = khh * khh;
  vec3 koff = vec3(0.0);
  koff += uSide * (sin(uT * 1.7 + uPh) * 0.045 * uAmp * kh2 * uH);
  koff += uFwd * (sin(uT * 1.15 + uPh * 1.3) * 0.032 * uAmp * kh2 * uH);
  koff += uSide * (sin(uT * 1.7 + uPh - 0.9) * 0.03 * uAmp * smoothstep(0.62, 1.0, khh) * uH);
  vec2 krc = kwp.xz - uC.xz;
  float kbm = smoothstep(0.12, 0.5, khh) * (1.0 - smoothstep(0.7, 1.0, khh));
  koff.xz += krc * (sin(uT * 2.3 + uPh) * 0.04 * uAmp * kbm);
  koff.y += sin(uT * 2.3 + uPh - 0.6) * 0.02 * uAmp * smoothstep(0.55, 1.0, khh) * uH;
  koff += uBend * kh2 * uH;
  koff.xz += vec2(sin(khh * 13.0 - uT * 32.0), cos(khh * 11.0 - uT * 29.0)) * uHit * 0.025 * uH * khh;
  // poderes (arena-poderes.js): torsión, ondulación, inflarse y estirar la cabeza hacia delante
  vec2 krt = kwp.xz + koff.xz - uC.xz; float kta = uTw * khh, kcs = cos(kta), ksn = sin(kta);
  koff.xz += vec2(krt.x * kcs - krt.y * ksn, krt.x * ksn + krt.y * kcs) - krt;
  koff += uSide * (sin(khh * 7.0 - uT * 18.0) * uWv * 0.09 * uH * khh);
  koff.xz += krc * (uPf * kbm); koff.y += uPf * kbm * 0.12 * uH;
  koff += uFwd * (uRe * smoothstep(0.45, 1.0, khh) * uH * 0.3);
  kwp.xyz += koff;
  transformed = (inverse(modelMatrix) * kwp).xyz;`;
K.softBody = (root) => {
  const TH = T(); if (!TH || !root) return null;
  const U = { uT: { value: 0 }, uBase: { value: 0 }, uH: { value: 1 }, uPh: { value: Math.random() * 6.28 }, uAmp: { value: 1 }, uHit: { value: 0 }, uTw: { value: 0 }, uWv: { value: 0 }, uPf: { value: 0 }, uRe: { value: 0 },
    uSide: { value: new TH.Vector3(1, 0, 0) }, uFwd: { value: new TH.Vector3(0, 0, 1) }, uC: { value: new TH.Vector3() }, uBend: { value: new TH.Vector3() } };
  root.traverse(o => { if (!o.isMesh || !o.material) return; const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(mt => { mt.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'uniform float uT, uBase, uH, uPh, uAmp, uHit, uTw, uWv, uPf, uRe; uniform vec3 uSide, uFwd, uC, uBend;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + DEFORM); };
      mt.customProgramCacheKey = () => 'kotoSoft2'; mt.needsUpdate = true; }); });
  return U;
};

const SP = A.Scene && A.Scene.prototype;
if (SP) {
  const _set = SP.setMon;
  SP.setMon = async function (i, c, opt) { const r = await _set.call(this, i, c, opt); const m = this.mons[i]; if (m && m.glb && !m.soft) { const pv = m.spr.children[0]; m.soft = K.softBody(pv); } return r; };
  const _loop = SP.loop;
  SP.loop = function (now) {
    if (!this.dead && this.mons) { const TH = T(), t = (now - this.t0) / 1000;
      this.mons.forEach((m, i) => { if (!m || !m.soft || m.gone) return; const U = m.soft, me = this.P[i], op = this.P[1 - i];
        const fx = op.x - me.x, fz = op.z - me.z, l = Math.hypot(fx, fz) || 1;
        U.uT.value = t; U.uBase.value = m.g.position.y; U.uH.value = m.h; U.uC.value.copy(m.g.position);
        U.uFwd.value.set(fx / l, 0, fz / l); U.uSide.value.set(-fz / l, 0, fx / l);
        m.hitK = (m.hitK || 0) * .86; U.uHit.value = m.hitK;
        U.uAmp.value = m.mood != null && m.mood < .3 ? .4 : .22; // reposo firme (Mario 2026-12-18: «se deforma constantemente»): el cuerpo se mueve entero, casi no se dobla
        U.uTw.value = (m.tw || 0) * .55; U.uWv.value = (m.wv || 0) * .4; U.uPf.value = (m.pf || 0) * .5; U.uRe.value = (m.re || 0) * .6;
        const L = m.lean || 0; U.uBend.value.set(-fx / l * L * .25, 0, -fz / l * L * .25); });
    }
    return _loop.call(this, now);
  };
  const _hit = SP.hitMon; SP.hitMon = function (i, crit) { const m = this.mons[i]; if (m) m.hitK = crit ? 1.4 : 1; return _hit.call(this, i, crit); };
  const _lunge = SP.lunge; SP.lunge = function (i) { sfx.whoosh(); return _lunge.call(this, i); };
  const _faint = SP.faint; SP.faint = function (i) { setTimeout(() => sfx.crowd(i ? 1 : -1), 500); { const bt = document.querySelector('.ar-bt'); if (bt) { const k = document.createElement('div'); k.className = 'ar-ko'; k.textContent = 'K.O.'; bt.appendChild(k); setTimeout(() => k.remove(), 1600); } } return _faint.call(this, i); };
  const _cheer = SP.cheer; SP.cheer = function (i) { sfx.applause(); return _cheer.call(this, i); };
  const _miss = SP.miss; SP.miss = function (i) { sfx.dodge(); return _miss.call(this, i); };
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
