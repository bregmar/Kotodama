// Kotodama: «acabado de consola» en el tablero de la Fiesta (pedido de Mario, 2026-12-17)
// Momento del dado (mirar, golpear, chispas, reacción), avance (polvito, nombre de la casilla, monedas que vuelan a tu fichita),
// flechas en los cruces visibles desde antes de llegar, y una vocecita sintetizada para cada personaje. Todo original.
(function () {
const G = K.games = K.games || {};
const Z = () => G.FZK, T = () => window.THREE, S = () => G._fz && G._fz();
const rnd = (a, b) => a + Math.random() * (b - a);
const eOut = (t) => 1 - Math.pow(1 - t, 3), eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const J = G.FZ_JUICE = {};
const on = () => { const s = S(); return s && s.st && !s.st.dead; };

// ---------- sonido (sintetizado aquí mismo, sin archivos) ----------
const ac = () => Z() && Z().ac();
const tone = (...a) => { if (ac()) Z().tone(...a); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const bell = (f, t0 = 0, d = .4, v = .07) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
// Dejar los tonos de respaldo para las criaturas sin tomas de voz.
const VOX = { kitsune: 1.25, komaa: .95, komaun: .9, kappa: 1.12, tengu: 1, raijin: 1.16, neko: 1.32, ryu: .86, inoshishi: .78, zumian: .9, samurai: 1.05, geisha: 1.3, grulla: 1.38, fenix: 1.22, kodama: 1.46, buda: .94 };
J.voice = (i, mood) => { const s = S(); if (!s || !ac()) return; const p = s.pl[i];
  if (K.VOZ?.reaccion?.(p?.c?.pj, mood)) return;
  const b = 330 * (VOX[p && p.c && p.c.pj] || 1 + (i % 4) * .08);
  const syl = (t, f0, f1, d, v = .085) => { tone(f0, t, d, 'triangle', v, f1); tone(f0 * 2.01, t, d * .8, 'sine', v * .3, f1 * 2.01); tone(f0 * 3, t, d * .4, 'sine', v * .08, f1 * 3); };
  if (mood === 'hup') syl(0, b * 1.1, b * 1.75, .13, .1);
  else if (mood === 'yay') { syl(0, b, b * 1.22, .09); syl(.1, b * 1.22, b * 1.5, .09); syl(.2, b * 1.5, b * 2.2, .26, .095); }
  else if (mood === 'aw') { syl(0, b * 1.2, b * 1.08, .13); syl(.15, b * 1.05, b * .66, .42, .075); }
  else if (mood === 'oh') syl(0, b * .9, b * 1.65, .32);
  else { syl(0, b, b * 1.3, .1); syl(.12, b * 1.25, b * 1.1, .14); } };
// Tanuki habla con balbuceo de animalito (sílabas cortas con tono que sube y baja, no lee el texto). Devuelve una sílaba por llamada
J.tanuki = { i: 0, syl(ch) { if (!ac()) return; const SC = [0, 2, 4, 7, 9, 12], q = /[?¿]/.test(ch) ? 1.35 : /[!¡]/.test(ch) ? 1.25 : 1, f = 260 * Math.pow(2, SC[(this.i++ * 3 + Math.floor(Math.random() * 3)) % SC.length] / 12) * q * rnd(.97, 1.04), d = rnd(.055, .085);
  tone(f, 0, d, 'triangle', .085, f * rnd(1.05, 1.25)); tone(f * 2.01, 0, d * .8, 'sine', .03, f * 2.3); tone(f * .5, 0, d * .6, 'sine', .035); },
  hi() { if (!ac()) return; tone(420, 0, .09, 'triangle', .09, 700); tone(700, .09, .14, 'triangle', .08, 980); tone(1400, .1, .1, 'sine', .025); } };
// redoble mientras el dado gira (sube poco a poco); devuelve la función para pararlo
J.drum = () => { let go = true, k = 0; const tick = () => { if (!go || !on()) return; const v = Math.min(.06, .02 + k * .0009); noise(0, .04, v, 700 + (k % 2) * 600); if (k % 4 === 0) tone(92, 0, .09, 'sine', v * 1.6, 64); k++; setTimeout(tick, 64); }; tick(); return () => { go = false; }; };
J.pop = () => { tone(190, 0, .16, 'sine', .22, 55); noise(0, .09, .14, 2600); bell(1568, .02, .25, .05); };
J.reveal = (n) => { [0, 4, 7, 12].forEach((s2, k) => bell(659 * Math.pow(2, s2 / 12), .04 + k * .055, .4, .055)); if (n >= 5) bell(2093, .3, .6, .05); };
J.sad = () => { tone(392, 0, .2, 'triangle', .06, 370); tone(330, .2, .45, 'triangle', .06, 262); };
J.sparkle = () => { [0, 7, 12, 16, 19].forEach((s2, k) => bell(1319 * Math.pow(2, s2 / 12), k * .045, .3, .035)); };
J.puff = () => { noise(0, .16, .05, 500); tone(140, 0, .12, 'sine', .08, 90); };

// ---------- texturas compartidas ----------
const tx = {};
const ringTex = () => tx.ring || (tx.ring = Z().canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 80, 128, 128, 124); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }));
const puffTex = () => tx.puff || (tx.puff = Z().canvasTex(128, 128, (g) => { for (let k = 0; k < 5; k++) { const x = 64 + rnd(-14, 14), y = 64 + rnd(-10, 10), r = rnd(30, 46), gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }));
const starTex = () => tx.star || (tx.star = Z().canvasTex(128, 128, (g) => { g.translate(64, 64); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr;
  g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = k % 2 ? 12 : 62; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }));
const spr = (map, col, add = true) => { const TH = T(); return new TH.Sprite(new TH.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, blending: add ? TH.AdditiveBlending : TH.NormalBlending })); };
const fx = (obj, ms, upd) => { const s = S(); s.st.s.add(obj); const t0 = performance.now(); s.st.fx.push({ obj, upd: (now, dt) => { const k = (now - t0) / ms; upd(Math.min(1, k), dt); return k < 1; } }); };

// ---------- efectos ----------
J.shock = (at, col = '#ffffff', size = 3.2, ms = 420) => { if (!on()) return; const sp = spr(ringTex(), col); sp.position.copy(at); sp.scale.setScalar(.2); fx(sp, ms, (k) => { sp.scale.setScalar(.2 + size * eOut(k)); sp.material.opacity = 1 - k; }); };
J.ground = (at, col = '#ffffff', size = 2.6, ms = 520) => { if (!on()) return; const TH = T(), m = new TH.Mesh(new TH.RingGeometry(.7, 1, 40), new TH.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: 2 })); m.rotation.x = -Math.PI / 2; m.position.copy(at); fx(m, ms, (k) => { m.scale.setScalar(.3 + size * eOut(k)); m.material.opacity = (1 - k) * .9; }); };
J.stars = (at, n = 12, cols = ['#ffd45a', '#ffffff']) => { if (!on()) return; const TH = T(), cam = S().st.cam, r = new TH.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), u = new TH.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  for (let k = 0; k < n; k++) { const sp = spr(starTex(), cols[k % cols.length]), a = k / n * Math.PI * 2 + rnd(-.2, .2), sp0 = rnd(4, 7.5), v = r.clone().multiplyScalar(Math.cos(a) * sp0).addScaledVector(u, Math.sin(a) * sp0 + 1.5), s0 = rnd(.45, .8), spin = rnd(-6, 6);
    sp.position.copy(at); fx(sp, rnd(550, 800), (q, dt) => { sp.position.addScaledVector(v, dt); v.multiplyScalar(.9); v.y -= 6 * dt; sp.material.rotation += spin * dt; sp.scale.setScalar(s0 * (q < .2 ? q / .2 : 1 - (q - .2) * .8)); sp.material.opacity = 1 - q * q; }); } };
J.dust = (at, n = 10, col = '#f1e6cf') => { if (!on()) return; for (let k = 0; k < n; k++) { const sp = spr(puffTex(), col, false), a = k / n * Math.PI * 2 + rnd(-.3, .3), sp0 = rnd(1.8, 3), v = new (T().Vector3)(Math.cos(a) * sp0, rnd(.4, 1.1), Math.sin(a) * sp0), s0 = rnd(.45, .7);
  sp.position.copy(at).add(new (T().Vector3)(Math.cos(a) * .35, .15, Math.sin(a) * .35)); sp.material.rotation = rnd(0, 6); fx(sp, rnd(600, 850), (q, dt) => { sp.position.addScaledVector(v, dt); v.multiplyScalar(.9); sp.scale.setScalar(s0 * (1 + q * 1.6)); sp.material.opacity = .85 * (1 - q); }); } J.puff(); };
J.flash = (ms = 200, col = '#fff') => { const ov = document.getElementById('fzov'); if (!ov) return; const d = document.createElement('div'); d.className = 'fz-flash'; d.style.background = col; d.style.animationDuration = ms + 'ms'; ov.appendChild(d); setTimeout(() => d.remove(), ms + 50); };
J.shake = (amp = .25, ms = 260) => { const s = S(); if (!s) return; const st = s.st, t0 = performance.now(), f = () => { const k = (performance.now() - t0) / ms; if (k >= 1) { const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); return; } const a = amp * (1 - k); st.camP.x += rnd(-a, a); st.camP.y += rnd(-a, a) * .7; }; st.upd.push(f); };
// Cada tirada comparte una de tres ilustraciones del tablero. El material sí es
// individual para animar la opacidad sin afectar a otra ficha.
const gestoDado = (st, e) => {
  const tipo = e === '\u{1f4a6}' || e === 'gotas' ? 'gotas' : e === '\u{1f3b5}' || e === 'nota' ? 'nota' : 'luz';
  const cache = st.gestosDado || (st.gestosDado = new Map());
  if (!cache.has(tipo)) cache.set(tipo, Z().canvasTex(192, 192, g => {
    g.lineCap = g.lineJoin = 'round';
    const pieza = (x, y, s, a, path, luz, base, borde) => {
      g.save(); g.translate(x,y); g.rotate(a); g.scale(s,s);
      const p = new Path2D(path), color = g.createLinearGradient(0,-45,0,52);
      color.addColorStop(0,luz); color.addColorStop(1,base);
      g.strokeStyle = '#fffaf0'; g.lineWidth = 15; g.stroke(p);
      g.strokeStyle = borde; g.lineWidth = 7; g.stroke(p);
      g.fillStyle = color; g.fill(p);
      g.restore();
    };
    const destello = 'M0-57 Q8-12 46 0 Q9 9 0 56 Q-9 10-46 0 Q-10-10 0-57Z';
    const brillo = (x,y,s) => pieza(x,y,s,.1,destello,'#fffbd0','#ffae18','#9f4a18');
    if (tipo === 'gotas') {
      const agua = 'M0 51 Q-54-15-23-40 C5-66 44-43 31-5 Q23 25 0 51Z';
      for (const [x,y,s,a] of [[65,69,1,.05],[139,110,.73,1.28],[120,42,.43,.8]]) {
        pieza(x,y,s,a,agua,'#95ffff','#248aff','#163e8c');
        g.save(); g.translate(x,y); g.rotate(a); g.scale(s,s);
        g.fillStyle='#fff'; g.beginPath(); g.ellipse(-13,-26,7,12,.52,0,Math.PI*2); g.fill(); g.restore();
      }
    } else if (tipo === 'nota') {
      pieza(94,105,1.15,-.15,'M-24 17V-50L48-64V29C48 56 4 54 6 34Q7 17 31 18V-28L-8-20V29C-8 54-53 58-51 33Q-48 15-24 17Z','#ffadce','#ff447a','#721b63');
      brillo(39,47,.46);
    } else {
      brillo(75,95,1.31); brillo(146,50,.58); brillo(141,143,.48);
      g.fillStyle='#fffee0'; g.beginPath(); g.ellipse(72,86,9,19,.22,0,Math.PI*2); g.fill();
    }
  }));
  const TH = T();
  return new TH.Sprite(new TH.SpriteMaterial({ map: cache.get(tipo), transparent: true, depthTest: false, depthWrite: false }));
};
J.emote = (o, e, ms = 1300) => { if (!on() || !o) return; const TH = T(), st = S().st, sp = gestoDado(st, e); sp.renderOrder = 31; const h = o.userData.h || 1.4, side = new TH.Vector3();
  const pos = () => { side.set(1, 0, 0).applyQuaternion(st.cam.quaternion).setY(0).normalize().multiplyScalar(.55 * h); sp.position.copy(o.position).add(side); sp.position.y += h * 1.25 + .35; };
  pos(); fx(sp, ms, (q) => { pos(); const pin = q < .18 ? eBack(q / .18) : 1; sp.scale.setScalar(.95 * pin); sp.position.y += Math.sin(q * 14) * .05; sp.material.rotation = Math.sin(q * 10) * .12 * (1 - q); sp.material.opacity = q > .8 ? (1 - q) / .2 : 1; }); };
// el dado revienta en pedacitos, estrellas y un aro de luz
J.shatter = (die, col = '#e8453c') => { if (!on() || !die || !die.parent) return; const TH = T(), st = S().st, at = die.position.clone();
  for (let k = 0; k < 14; k++) { const m = new TH.Mesh(new TH.BoxGeometry(.3, .3, .3), new TH.MeshStandardMaterial({ color: k % 3 ? col : '#fbf8f1', roughness: .35, transparent: true })); m.position.copy(at).add(new TH.Vector3(rnd(-.4, .4), rnd(-.4, .4), rnd(-.4, .4)));
    const v = m.position.clone().sub(at).normalize().multiplyScalar(rnd(4, 7.5)).add(new TH.Vector3(0, rnd(1.5, 3.5), 0)), w = new TH.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), s0 = rnd(.6, 1.1);
    fx(m, rnd(700, 1000), (q, dt) => { m.position.addScaledVector(v, dt); v.y -= 13 * dt; m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; m.scale.setScalar(s0 * (q < .6 ? 1 : 1 - (q - .6) / .4)); }); }
  J.shock(at, '#ffffff', 4.6, 460); J.shock(at, col, 3, 380); J.stars(at, 14, ['#ffd45a', '#ffffff', col]); st.burst(at, ['#ffd45a', '#ffffff', col], 26, { spd: 7, size: .55, life: 650, g: 4 });
  if (G.FZ_DADOS?.retirar) G.FZ_DADOS.retirar(die);
  else { st.s.remove(die); die.material.forEach(m => { m.map?.dispose(); m.dispose(); }); die.geometry.dispose(); }
  J.pop(); };

// ---------- interfaz mínima ----------
// qué botón mostrar: el del control si hay uno conectado, si no la mano (toque)
J.key = () => { const gp = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; if (!gp.length) return '<i class="fz-key tap"><b></b></i>'; const id = gp[0].id || '';
  return /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) ? '<i class="fz-key ps">✕</i>' : '<i class="fz-key">A</i>'; };
// espera a que el jugador golpee: botón abajo, toque en cualquier parte de la pantalla o el control
// botón «Ver mapa» dibujado (sin emoji): mapa de papel plegado en 3 partes, ruta punteada y alfiler rojo (Mario 2026-12-18)
J.mapIco = () => '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3510" stroke-width="2.2" stroke-linejoin="round"><path d="M5 15 22 9v42L5 57z" fill="#f6e7bd"/><path d="M22 9l20 6v42l-20-6z" fill="#e2c584"/><path d="M42 15l17-6v42l-17 6z" fill="#f6e7bd"/></g><path d="M9 30c5-3 9 1 11-3M25 40c4 3 9 0 12 3M45 42c4-2 7 1 10-2" stroke="#7fae5a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M11 49c6-7 12-1 18-9s10-6 14-12 6-8 7-9" stroke="#c8312b" stroke-width="2.8" fill="none" stroke-dasharray="3.5 3.5" stroke-linecap="round"/><circle cx="11" cy="49" r="3.2" fill="#fff" stroke="#5a3510" stroke-width="1.8"/><path d="M50 5a7.5 7.5 0 0 1 7.5 7.5c0 6-7.5 13-7.5 13s-7.5-7-7.5-13A7.5 7.5 0 0 1 50 5z" fill="#e23a2e" stroke="#5a1208" stroke-width="2"/><circle cx="50" cy="12.5" r="2.8" fill="#fff"/></svg>';
J.mapBtn = (sub) => `<span class="fz-mapb"><i class="fz-mapi">${J.mapIco()}</i><span class="fz-mapt">Ver mapa${sub ? `<small>${sub}</small>` : ''}</span></span>`;
// botón «Volver» del mapa: flecha dibujada que regresa (sin emoji), fijo, sin tambalearse
J.backIco = () => '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M27 12 8 30l19 18V37c13 0 22 3 29 15 0-18-10-30-29-31z" fill="#fff" stroke="#5a3510" stroke-width="3" stroke-linejoin="round"/><path d="M14 30l13-12" stroke="#ffffffaa" stroke-width="2" stroke-linecap="round"/></svg>';
J.backBtn = (t, sub) => `<span class="fz-mapb fz-backb"><i class="fz-mapi">${J.backIco()}</i><span class="fz-mapt">${t}${sub ? `<small>${sub}</small>` : ''}</span></span>`;
J.waitHit = (txt, peek) => new Promise(res => { const s = S(), ov = document.getElementById('fzov'); const box = document.createElement('div'); box.className = 'fz-rollbox fz-hitbox';
  box.innerHTML = `<button class="fz-roll fz-hit">${J.key()}<span>${txt}</span></button>${peek ? `<button class="fz-peek fz-peek-s" title="Ver mapa">${J.mapBtn('cuántos pasos a cada casilla')}</button>` : ''}`; ov.appendChild(box);
  const cv = s.st.r.domElement; let d0 = null; const dn = (e) => { d0 = [e.clientX, e.clientY, performance.now()]; }, up = (e) => { if (!d0 || box.hidden) return; const ok = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) < 12 && performance.now() - d0[2] < 450; d0 = null; if (ok) done(); };
  const done = () => { cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointerup', up); box.remove(); res(); };
  cv.addEventListener('pointerdown', dn); cv.addEventListener('pointerup', up); box.querySelector('.fz-hit').onclick = done;
  const pk = box.querySelector('.fz-peek'); if (pk) pk.onclick = async () => { box.hidden = true; await peek(); box.hidden = false; }; });
// nombre de la casilla donde cayó, grande y con brillo
const TL = { blue: ['Casilla azul', '#2f8bff', '🔵'], red: ['Casilla roja', '#ff3b5c', '🔴'], evt: ['Casilla de evento', '#2bb673', '❓'], shop: ['Tienda de Tanuki', '#ff9a3d', '🏪'], item: ['Casilla de artículo', '#b45cff', '🎁'], vs: ['¡Duelo VS!', '#ff5a3d', '⚔️'], prz: ['Casilla de premio', '#ffb800', '🏆'], bev: ['Casilla especial', '#ffb800', '⭐'], jct: ['Casilla azul', '#2f8bff', '🔵'], start: ['Casilla azul', '#2f8bff', '🔵'] };
J.label = (kind) => { const L = TL[kind], ov = document.getElementById('fzov'); if (!L || !ov) return; const d = document.createElement('div'); d.className = 'fz-tlab'; d.style.setProperty('--c', L[1]); d.innerHTML = `${window.KCINE && window.KCINE.kindOf(L[2]) ? `<i class="kc-ic">${window.KCINE.emb(L[2])}</i>` : `<i>${L[2]}</i>`}<b>${L[0]}</b>`; ov.appendChild(d); J.sparkle(); setTimeout(() => d.classList.add('out'), 1500); setTimeout(() => d.remove(), 1950); };
// monedas que vuelan de tu personaje a tu fichita de la esquina
J.coinsTo = (i, n) => { const s = S(), el = document.getElementById('fzc' + i); if (!s || !el || !s.pl[i].obj || n <= 0) return; const o = s.pl[i].obj, v = o.position.clone(); v.y += (o.userData.h || 1.4) * 1.2; v.project(s.st.cam); const r = G.FZK.localRect(s.st.r.domElement), x0 = (v.x + 1) / 2 * r.width + r.left, y0 = (1 - v.y) / 2 * r.height + r.top, t = G.FZK.localRect(el), x1 = t.left + t.width / 2, y1 = t.top + t.height / 2;
  if (!t.width || v.z > 1) return; for (let k = 0; k < Math.min(8, n); k++) setTimeout(() => { const c = document.createElement('i'); c.className = 'fz-coin fz-flyc'; document.body.appendChild(c); const mx = (x0 + x1) / 2 + rnd(-80, 80), my = Math.min(y0, y1) - rnd(40, 120);
    const an = c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${mx}px,${my}px) scale(1.3)`, offset: .45 }, { transform: `translate(${x1}px,${y1}px) scale(.8)` }], { duration: 650, easing: 'cubic-bezier(.4,0,.6,1)' });
    an.onfinish = () => { c.remove(); bell(1760 + k * 60, 0, .12, .04); el.parentElement && (el.parentElement.classList.remove('bump'), void el.offsetWidth, el.parentElement.classList.add('bump')); }; }, 380 + k * 85); };

// ---------- flechas en los cruces, visibles desde antes de llegar ----------
const LC = ['#ffd21a', '#3dd6ff', '#ff6bd5'];
// flecha plana en forma de «V» gruesa que apunta hacia +z (triángulos hechos a mano: este three no trae Shape)
const chevGeo = (k) => { const TH = T(), P = [[0, .5], [.62, -.12], [.62, -.46], [0, .06], [-.62, -.46], [-.62, -.12]].map(([x, z]) => [x * k, z * k]), I = [0, 1, 3, 1, 2, 3, 0, 3, 5, 3, 4, 5], v = [];
  I.forEach(i => v.push(P[i][0], 0, P[i][1])); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
const nx = (s, at) => {
  const luz=s.nodes[at].hub && G.FZ_SEMAFORO?.fase(s);
  return luz ? [luz.verde] : s.rev ? s.prv[at] : s.nodes[at].nx;
};
J.forkOff = () => { const s = S(), F = J._fk; J._fk = null; if (!F) return; if (s) { const j = s.st.upd.indexOf(F.f); if (j >= 0) s.st.upd.splice(j, 1); F.objs.forEach(o => s.st.s.remove(o)); } F.objs.forEach(o => o.traverse(c => { if (!c.isSprite) c.geometry?.dispose(); c.material?.dispose(); })); };
J.forkAhead = (i, steps) => { const s = S(); if (!s || steps <= 0) { J.forkOff(); return; } const p = s.pl[i]; let at = p.pos, d = 0, J0 = null;
  while (d < steps) { const o = nx(s, at) || []; if (o.length > 1) { J0 = at; break; } if (!o.length) break; at = o[0]; d++; }
  if (J0 == null) { J.forkOff(); return; } if (J._fk && J._fk.at === J0) return; J.forkOff();
  const TH = T(), c = s.pts[J0], y = .55 + (s.tiles[J0] ? s.tiles[J0].g.position.y : 0), objs = [], chev = [];
  nx(s, J0).forEach((b, k) => { const m = s.nodes[b], blocked = (m.tide && !s.tideLow) || (!s.rev && m.cost && p.f < m.cost), col = blocked ? '#9a9a9a' : LC[k % 3], q = s.pts[b], a = Math.atan2(q.x - c.x, q.z - c.z), g = new TH.Group(); g.position.set(c.x, y, c.z); g.rotation.y = a;
    for (let j = 0; j < 3; j++) { const ch = new TH.Group(), mat = new TH.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: 2 }), ol = new TH.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: 2 });
      const fill = new TH.Mesh(chevGeo(1), mat), edge = new TH.Mesh(chevGeo(1.22), ol); fill.position.y = .02; edge.position.z = -.04; fill.renderOrder = 6; edge.renderOrder = 5; ch.add(edge, fill);
      ch.position.z = 1.3 + j * .7; ch.userData.j = j; g.add(ch); chev.push(ch); }
    const gl = spr(S().st.glow, col); gl.position.set(0, .2, 2.1); gl.scale.set(2.6, 2.6, 1); gl.material.opacity = .55; g.add(gl); s.st.s.add(g); objs.push(g); });
  const f = (t) => chev.forEach(ch => { const ph = (t * 1.6 - ch.userData.j * .28) % 1, k = Math.max(0, Math.sin(ph * Math.PI)); ch.children.forEach(m => { m.material.opacity = .35 + .65 * k; }); ch.scale.setScalar(.85 + .3 * k); ch.position.y = .12 * k; });
  s.st.upd.push(f); J._fk = { at: J0, objs, f }; bell(988, 0, .25, .045); bell(1319, .1, .3, .04); };
})();
// ---------- monedas 3D (pedido de Mario 2026-12-17: «cambia totalmente la animación de las monedas») ----------
// Moneda de oro hecha aquí (perfil girado: cara hundida con borde alto, 福 en relieve, canto con estrías) y una sola animación para todo:
// gain = brotan en fuente y un imán las lleva al personaje; lose = saltan, rebotan en el suelo y se apagan; rain = llueven del cielo a la cabeza; pay = vuelan de uno a otro.
(function () {
const G = K.games, J = G.FZ_JUICE, Z = () => G.FZK, T = () => window.THREE, rnd = (a, b) => a + Math.random() * (b - a);
const C = J.coin = {};
const ac = () => Z() && Z().ac(), tone = (...a) => { if (ac()) Z().tone(...a); };
// sonido «ka-ching» propio: dos notas brillantes, sube con cada moneda
C.ding = (k = 0) => { const f = 1319 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][k % 8] / 12); tone(f * .75, 0, .07, 'square', .018); tone(f * .75, 0, .08, 'triangle', .06); tone(f, .055, .32, 'triangle', .07); tone(f * 2, .055, .2, 'sine', .025); tone(f * 3.01, .06, .12, 'sine', .01); };
// Mario 2026-12-18: «el sonido cuando perdemos monedas es muy estridente». Antes: chasquidos agudos (2400-3200 Hz + ruido) por cada rebote de cada moneda.
// Ahora: marimba de madera suave con un poco de eco de sala (sin agudos que piquen) y un «pururú» tierno de tres notas que bajan.
let bus = null;
const out = () => { const a = ac(); if (!a) return null; if (bus && bus.a === a) return bus.in; try {
  const inp = a.createGain(), lp = a.createBiquadFilter(), dry = a.createGain(), rv = a.createConvolver(), wet = a.createGain(), len = Math.floor(a.sampleRate * 1.3), ir = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = .4; rv.buffer = ir; dry.gain.value = .9; wet.gain.value = .22;
  inp.connect(lp); lp.connect(dry).connect(G.FZK?.fxOut?.(a) || a.destination); lp.connect(rv).connect(wet).connect(G.FZK?.fxOut?.(a) || a.destination); bus = { a, in: inp }; return inp; } catch (e) { return G.FZK?.fxOut?.(a) || a.destination; } };
// golpe de marimba: fundamental + armónico 4 que se apaga rápido (suena a madera, no a metal)
const mallet = (f, t0 = 0, v = .05, d = .55) => { const a = ac(), o0 = out(); if (!a || !o0) return; const t = a.currentTime + t0;
  [[1, v, d], [3.98, v * .16, d * .22], [9.6, v * .03, d * .08]].forEach(([m, vv, dd]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * m, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vv, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + dd); o.connect(g).connect(o0); o.start(t); o.stop(t + dd + .05); }); };
C.mallet = mallet;
let lastTok = 0;
C.tok = () => { const n = performance.now(); if (n - lastTok < 85) return; lastTok = n; mallet(rnd(980, 1180), 0, .018, .16); };
C.clink = C.tok; // compatibilidad: el rebote ya no chasquea
// «pururú»: sol, mi, do bajando con calma y un soplito al final (tierno, no triste)
C.drop = () => { mallet(784, 0, .05, .5); mallet(659, .1, .045, .5); mallet(523, .2, .05, .75); const a = ac(), o0 = out(); if (!a || !o0) return; const t = a.currentTime + .34, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(330, t + .28); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.018, t + .05); g.gain.exponentialRampToValueAtTime(.0004, t + .32); o.connect(g).connect(o0); o.start(t); o.stop(t + .4); };
// cada moneda que sale de quien pierde: «pop» de burbuja suave
C.pop = (k = 0) => { const a = ac(), o0 = out(); if (!a || !o0) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = 520 + (k % 5) * 30; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + .11); o.connect(g).connect(o0); o.start(t); o.stop(t + .15); };
let res = null;
const build = () => { const TH = T(); if (res) return res;
  // perfil (radio, alto) que se gira 360°: cara hundida, borde alto redondeado, canto
  // Mario: moneda japonesa clásica con hueco en el centro (estilo 5 yenes, dorada)
  const prof = [[.085, .032], [.1, .046], [.25, .046], [.262, .07], [.3, .076], [.33, .068], [.345, .042], [.345, -.042], [.33, -.068], [.3, -.076], [.262, -.07], [.25, -.046], [.1, -.046], [.085, -.032], [.085, .032]], SEG = 48, pos = [], uv = [], idx = [];
  for (let s = 0; s <= SEG; s++) { const a = s / SEG * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); prof.forEach(([r, y]) => { pos.push(r * c, y, r * sn); uv.push(.5 + r * c / .7 * (y > 0 ? -1 : 1), .5 - r * sn / .7); }); }
  const P = prof.length; for (let s = 0; s < SEG; s++) for (let j = 0; j < P - 1; j++) { const a = s * P + j, b = (s + 1) * P + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.rotateX(Math.PI / 2); // de canto, como rueda: gira sobre el eje vertical
  const cv = (fn) => Z().canvasTex(256, 256, fn);
  const kj = (c, fill, dx = 0, dy = 0) => { c.font = '900 46px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText('福', 128 + dx, 66 + dy); c.fillText('縁', 128 + dx, 192 + dy); };
  const map = cv((c) => { const gr = c.createRadialGradient(100, 90, 10, 128, 128, 140); gr.addColorStop(0, '#fff4b8'); gr.addColorStop(.45, '#ffd23a'); gr.addColorStop(.85, '#e7a200'); gr.addColorStop(1, '#b97400'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#c98a00'; c.lineWidth = 3; c.beginPath(); c.arc(128, 128, 37, 0, 7); c.stroke(); c.beginPath(); c.arc(128, 128, 88, 0, 7); c.stroke();
    c.strokeStyle = '#e9ad10'; c.lineWidth = 2; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; if (Math.abs(Math.sin(a)) > .55) continue; c.beginPath(); c.moveTo(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42); c.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); c.stroke(); }
    kj(c, '#a86400', 3, 4); kj(c, '#ffe37a', -1, -2); kj(c, '#ffb800'); });
  const bump = cv((c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#999'; c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 37, 0, 7); c.stroke(); c.beginPath(); c.arc(128, 128, 88, 0, 7); c.stroke(); c.strokeStyle = '#555'; c.lineWidth = 2; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; if (Math.abs(Math.sin(a)) > .55) continue; c.beginPath(); c.moveTo(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42); c.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); c.stroke(); } kj(c, '#fff'); for (let k = 0; k < 90; k++) { c.fillStyle = '#555'; c.fillRect(128 + Math.cos(k / 90 * 6.283) * 120 - 1, 128 + Math.sin(k / 90 * 6.283) * 120 - 1, 2, 3); } });
  const mat = new TH.MeshStandardMaterial({ side: 2, map, bumpMap: bump, bumpScale: 2.2, color: 0xffffff, metalness: .55, roughness: .26, emissive: 0x7a4b00, emissiveIntensity: .55 });
  const glint = J._star || (J._star = Z().canvasTex(128, 128, (g2) => { g2.translate(64, 64); const gr = g2.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = k % 2 ? 9 : 62; g2.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g2.closePath(); g2.fill(); }));
  return res = { g, mat, glint }; };
C.mesh = (s = 1) => { const TH = T(), R = build(), m = new TH.Mesh(R.g, R.mat); m.castShadow = true; m.scale.setScalar(s); m.userData.noDispose = 1; return m; };
// Dos arcos detrás de la silueta. Las monedas no caen sobre la cara ni
// dependen de la altura del suelo. El centro se fija al terminar el giro.
C.laurel = (st, ganadores) => {
  const TH = T(), escena = st.s, lista = [];
  const lateral = new TH.Vector3(1,0,0).applyQuaternion(st.cam.quaternion);
  const atras = new TH.Vector3(0,0,-1).applyQuaternion(st.cam.quaternion);
  const pares = ganadores.length === 1 ? 4 : 2;
  for (const actor of ganadores) {
    const u = actor.userData, origen = actor.getWorldPosition(new TH.Vector3());
    const h = (u.h || 1.5) * actor.getWorldScale(new TH.Vector3()).y;
    origen.addScaledVector(atras, .34*h);
    if (u.flyer) {
      origen.y += .5*h;
      origen.addScaledVector(lateral, -.23*h);
    }
    for (let i = 0; i < pares; i++) for (const lado of [-1,1]) {
      const m = C.mesh();
      m.visible = m.castShadow = false;
      escena.add(m);
      lista.push({ m, origen, h, lado, i });
    }
  }
  const inicio = performance.now();
  let timbre = -1;
  const paso = () => {
    const t = (performance.now() - inicio) / 1000;
    if (st.dead || st.s !== escena || t >= 1.96) {
      for (const {m} of lista) escena.remove(m);
      const k = st.upd.indexOf(paso);
      if (k >= 0) st.upd.splice(k,1);
      return;
    }
    for (const {m, origen, h, lado, i} of lista) {
      const p = (t - .20*i) / 1.32;
      m.visible = p > 0 && p < 1;
      if (!m.visible) continue;
      const arco = Math.sin(Math.PI*p);
      m.position.copy(origen).addScaledVector(lateral,lado*h*(.42+.27*arco));
      m.position.y += h*(.06 + 1.12*p + .09*arco);
      m.quaternion.copy(st.cam.quaternion);
      m.rotateY(lado*(p*7 + .12*i));
      m.rotateZ(lado*(p-.5));
      m.scale.setScalar(h*.222*Math.min(1,arco*1.8));
      if (i > timbre && p > .29) { timbre = i; C.ding(i); }
    }
  };
  st.upd.push(paso);
};
const glintAt = (st, at, col = '#fff6c8', size = 1.1, ms = 320) => { const TH = T(), sp = new TH.Sprite(new TH.SpriteMaterial({ map: build().glint, color: col, transparent: true, depthWrite: false, depthTest: false, blending: TH.AdditiveBlending })); sp.renderOrder = 40; sp.position.copy(at); st.s.add(sp); const t0 = performance.now(), sp0 = rnd(-3, 3);
  const f = () => { const k = (performance.now() - t0) / ms; if (k >= 1 || !sp.parent) { st.s.remove(sp); sp.material.dispose(); const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); return; } sp.scale.setScalar(size * Math.sin(k * Math.PI)); sp.material.rotation = sp0 * k; }; st.upd.push(f); };
const wp = (t, v) => t && t.isObject3D ? t.getWorldPosition(v) : v.copy(t);
// opts: { mode, from (Vector3), to (Object3D o Vector3), n, ground (y), size, delay, onEach(k), done() }
C.burst = (st, o) => { if (!st || st.dead) return Promise.resolve(); const TH = T(), n = Math.max(1, Math.min(o.n || 6, 24)), mode = o.mode || 'gain', list = [], sz = o.size || 1, tmp = new TH.Vector3(), up = new TH.Vector3(0, 1, 0);
  const h = o.to && o.to.isObject3D ? (o.to.userData.h || 1.4) : 1.4, gY = o.ground != null ? o.ground : (o.from ? o.from.y - (mode === 'lose' ? 1.4 : 2.4) : 0);
  for (let k = 0; k < n; k++) { const m = C.mesh(1.15 * sz), a = rnd(0, Math.PI * 2), c = { m, t: -(o.delay || 0) - k * (mode === 'rain' ? .11 : mode === 'pay' ? .12 : .07), ph: 0, spin: rnd(14, 20), k, b: 0 };
    if (mode === 'gain') { c.p = o.from.clone(); c.v = new TH.Vector3(Math.cos(a) * rnd(1, 2.2), rnd(4.5, 6.2), Math.sin(a) * rnd(1, 2.2)); c.fly = rnd(.36, .48); }
    else if (mode === 'lose') { c.p = o.from.clone(); c.v = new TH.Vector3(Math.cos(a) * rnd(1.2, 2.4), rnd(4.2, 5.8), Math.sin(a) * rnd(1.2, 2.4)); c.spin = rnd(6, 9); }
    else if (mode === 'rain') { wp(o.to, tmp); c.p = tmp.clone().add(new TH.Vector3(rnd(-1.4, 1.4), rnd(5, 7), rnd(-1.4, 1.4))); c.v = new TH.Vector3(0, rnd(-2, 0), 0); c.fly = 0; }
    else { c.p = o.from.clone(); c.a = o.from.clone(); c.v = new TH.Vector3(); c.side = (k % 2 ? 1 : -1) * rnd(.3, .9); m.scale.setScalar(.01); }
    m.position.copy(c.p); m.visible = false; m.rotation.y = rnd(0, 6); st.s.add(m); list.push(c); }
  return new Promise(done => { let alive = n; const f = (t, dt) => { if (st.dead) { const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); done(); return; }
    list.forEach(c => { if (c.gone) return; c.t += dt; if (c.t < 0) return; const m = c.m; m.visible = true; m.rotation.y += c.spin * dt;
      const kill = () => { c.gone = 1; st.s.remove(m); alive--; };
      if (mode === 'gain' || mode === 'rain') {
        if (c.t < c.fly) { c.v.y -= 20 * dt; c.p.addScaledVector(c.v, dt); m.scale.setScalar(1.15 * sz * Math.min(1, .3 + c.t * 6)); }
        else { // imán: acelera hacia el pecho del personaje y se encoge al llegar
          wp(o.to, tmp); tmp.y += mode === 'rain' ? h * 1.05 : h * .7; const d = tmp.clone().sub(c.p), L = d.length(); c.ph += dt; const sp = Math.min(40, 6 + c.ph * 55);
          if (L < .25 || c.ph > 1.2) { kill(); glintAt(st, tmp.clone().add(new TH.Vector3(0, .2, 0))); C.ding(c.k); if (st.burst) st.burst(tmp.clone(), ['#ffe27a', '#ffffff'], 5, { spd: 2.2, size: .22, life: 300, g: 1 }); if (o.onEach) o.onEach(c.k); return; }
          c.v.lerp(d.normalize().multiplyScalar(sp), Math.min(1, dt * 10)); c.p.addScaledVector(c.v, dt); m.scale.setScalar(1.15 * sz * Math.max(.45, Math.min(1, L / 1.2))); c.spin = 26; }
      } else if (mode === 'lose') { // saltitos suaves: un rebote, se quedan quietas un momento y desaparecen en un «puf» de brillitos (sin parpadear)
        if (!c.rest) { c.v.y -= 16 * dt; c.p.addScaledVector(c.v, dt); if (c.p.y < gY + .3 && c.v.y < 0) { c.p.y = gY + .3; c.b++; c.v.y *= -.35; c.v.x *= .5; c.v.z *= .5; c.spin *= .5; if (c.b === 1) C.tok(); if (c.b > 1) { c.rest = c.t; c.v.set(0, 0, 0); } } m.scale.setScalar(1.15 * sz * Math.min(1, .35 + c.t * 5)); }
        else { const q = (c.t - c.rest) / .55; m.rotation.y += dt * 4; if (q > .35) { const e = (q - .35) / .65; m.scale.setScalar(1.15 * sz * (e < .25 ? 1 + e * .8 : Math.max(0, 1.2 * (1 - (e - .25) / .75)))); }
          if (q >= 1) { glintAt(st, c.p.clone().add(new TH.Vector3(0, .15, 0)), '#fff1b8', .8, 280); if (st.burst) st.burst(c.p.clone(), ['#ffe27a', '#ffd1e8', '#ffffff'], 4, { spd: 1.4, size: .16, life: 380, g: -.4 }); kill(); return; } }
        if (c.t > 2.4) { kill(); return; } }
      else { // pay: cada moneda brinca de la cabeza de quien pierde, vuela en arco con estela y aterriza en quien gana
        if (!c.left) { c.left = 1; C.pop(c.k); if (o.onLeave) o.onLeave(c.k); wp(o.to, tmp); c.D = Math.min(1.1, Math.max(.62, .5 + c.a.distanceTo(tmp) * .035)); c.H = 1.4 + Math.min(3, c.a.distanceTo(tmp) * .16); }
        const q = Math.min(1, c.t / c.D), e = q * q * (3 - 2 * q); wp(o.to, tmp); tmp.y += h * .9; c.p.lerpVectors(c.a, tmp, e); c.p.y += Math.sin(q * Math.PI) * c.H;
        const side = new TH.Vector3(tmp.z - c.a.z, 0, c.a.x - tmp.x); if (side.lengthSq() > 1e-4) c.p.addScaledVector(side.normalize(), Math.sin(q * Math.PI) * c.side);
        const pin = q < .16 ? (() => { const x = q / .16 - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; })() : 1, sq = 1 + Math.sin(q * Math.PI * 3) * .08; m.scale.set(1.15 * sz * pin / sq, 1.15 * sz * pin * sq, 1.15 * sz * pin); m.rotation.z = Math.sin(q * Math.PI * 2) * .35;
        if (Math.random() < dt * 9) glintAt(st, c.p.clone(), Math.random() < .5 ? '#fff6c8' : '#ffd6ec', .45, 260);
        if (q >= 1) { kill(); glintAt(st, tmp.clone(), '#fff6c8', 1.2, 340); C.ding(c.k); if (st.burst) st.burst(tmp.clone(), ['#ffe27a', '#ffc6e0', '#ffffff'], 6, { spd: 2, size: .2, life: 340, g: .5 }); if (o.onEach) o.onEach(c.k); return; } }
      m.position.copy(c.p); if (mode !== 'pay' && Math.random() < dt * 2.5) glintAt(st, c.p.clone().add(new TH.Vector3(rnd(-.15, .15), rnd(.05, .25), 0)), '#ffffff', .55, 220); });
    if (alive <= 0) { const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); done(); } }; st.upd.push(f); }); };
})();
// ---------- casilla de premio con calma y emoción (pedido de Mario 2026-12-17: «pasa muy rápido») ----------
// Antes: luz dorada, redoble y dos tarjetas que muestran qué puedes ganar (con botón ¡A jugar!).
// Después: medidor que se llena poco a poco con tic-tac, se detiene en tu resultado y la tarjeta ganada brilla y vuela a ti.
(function () {
const G = K.games, J = G.FZ_JUICE, Z = () => G.FZK, T = () => window.THREE, S = () => G._fz && G._fz();
const ac = () => Z() && Z().ac(), tone = (...a) => { if (ac()) Z().tone(...a); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const card = (k, cls, lbl, need) => { const IT = G.FZ_ITEMS[k]; return `<div class="fz-pc2 ${cls}"><em>${lbl}</em><div class="fz-pci">${G.FZ_ICO(k)}</div><b>${esc(IT.n)}</b><small>${need}</small></div>`; };
const P = J.prize = {};
const human = (i) => { const s = S(); return s && s.pl[i] && s.pl[i].kind === 'human'; };
const glowPlayer = (i) => { const s = S(), o = s.pl[i].obj, TH = T(), at = o.position.clone().add(new TH.Vector3(0, 1, 0)); J.shock(at, '#ffd45a', 3.6, 600); J.stars(at.clone().add(new TH.Vector3(0, 1, 0)), 14, ['#ffd45a', '#fff6c0', '#ffffff']);
  const g = new TH.Sprite(new TH.SpriteMaterial({ map: s.st.glow, color: 0xffd45a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); g.position.copy(at).setY(at.y + 1.4); g.scale.set(2.6, 6, 1); s.st.s.add(g);
  const t0 = performance.now(), f = () => { const k = (performance.now() - t0) / 2600; g.material.opacity = k < .2 ? k / .2 * .7 : k < .75 ? .7 : Math.max(0, .7 * (1 - (k - .75) / .25)); g.scale.x = 2.4 + Math.sin(k * 20) * .2; if (k >= 1) { s.st.s.remove(g); g.material.dispose(); const j = s.st.upd.indexOf(f); if (j >= 0) s.st.upd.splice(j, 1); } }; s.st.upd.push(f); };
P.intro = async (i, top, low) => { const s = S(); if (!s) return; const p = s.pl[i]; s.st.look(p.obj.position.clone().add(new (T().Vector3)(0, 1, 0)), 6.5, 3.2); const stop = J.drum(); glowPlayer(i); J.voice(i, 'yay'); Z().act(p.obj, 'cheer', 1.6);
  [523, 659, 784].forEach((f, k) => tone(f, k * .12, .3, 'triangle', .06)); await sleep(900);
  const o = document.createElement('div'); o.className = 'fz-przov'; o.innerHTML = `<div class="fz-przb"><h3>🏆 ¡Casilla de premio!</h3><p>${esc(p.name)} juega un minijuego solo. ¡Haz tu mejor esfuerzo!</p><div class="fz-pcs"></div><div class="fz-pgo"></div></div>`; document.getElementById('fzov').appendChild(o);
  const cs = o.querySelector('.fz-pcs'); await sleep(500);
  cs.insertAdjacentHTML('beforeend', card(low, 'silver', 'Si lo haces bien', '🥈')); tone(659, 0, .25, 'triangle', .07); tone(988, .08, .3, 'sine', .05); await sleep(700);
  cs.insertAdjacentHTML('beforeend', card(top, 'gold', '¡Si lo haces muy bien!', '🥇')); J.sparkle(); stop(); await sleep(600);
  if (human(i)) { o.querySelector('.fz-pgo').innerHTML = '<button class="btn">¡A jugar!</button>'; await new Promise(r => { o.querySelector('.fz-pgo .btn').onclick = r; }); tone(880, 0, .12, 'sine', .06); }
  else await sleep(2200);
  o.classList.add('out'); setTimeout(() => o.remove(), 350); await sleep(300); };
P.result = async (i, r, top, low) => { const s = S(); if (!s) return null; const p = s.pl[i], k = r >= .7 ? top : r >= .35 ? low : null; s.st.look(p.obj.position.clone().add(new (T().Vector3)(0, 1, 0)), 6.5, 3.2);
  const o = document.createElement('div'); o.className = 'fz-przov'; o.innerHTML = `<div class="fz-przb"><h3>¿Cómo te fue, ${esc(p.name)}?</h3><div class="fz-pm"><i class="z0"></i><i class="z1"><span>🥈</span></i><i class="z2"><span>🥇</span></i><b class="fill"></b><u class="mk"></u></div><div class="fz-pcs"></div><p class="fz-pmsg">&nbsp;</p></div>`; document.getElementById('fzov').appendChild(o);
  const fill = o.querySelector('.fill'), mk = o.querySelector('.mk'), stop = J.drum(); await sleep(500);
  const goal = Math.max(.03, Math.min(1, r)), D = 1400 + goal * 1600, t0 = performance.now(); let last = -1;
  await new Promise(res => { const f = () => { const q = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - q, 2.2), v = goal * e; fill.style.width = (v * 100) + '%'; mk.style.left = (v * 100) + '%'; const n = Math.floor(v * 20); if (n !== last) { last = n; tone(400 + n * 40, 0, .05, 'square', .025); } if (q < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  stop(); await sleep(450); const msg = o.querySelector('.fz-pmsg');
  if (k) { const gold = k === top; o.querySelector(gold ? '.z2' : '.z1').classList.add('on'); J.flash(160, gold ? '#fff3b0' : '#ffffff'); o.querySelector('.fz-pcs').innerHTML = card(k, (gold ? 'gold' : 'silver') + ' win', gold ? '¡Muy bien!' : '¡Bien!', gold ? '🥇' : '🥈');
    msg.innerHTML = gold ? '¡Excelente! Te llevas el premio mayor' : '¡Bien hecho! Te llevas un premio'; [523, 659, 784, 1047, 1319].forEach((f, j) => tone(f, j * .08, .35, 'triangle', .07)); J.sparkle(); glowPlayer(i); J.voice(i, 'yay'); Z().act(p.obj, 'cheer', 2); s.st.confetti && s.st.confetti(p.obj.position.clone().add(new (T().Vector3)(0, 3, 0)), gold ? 80 : 40); await sleep(2300); }
  else { msg.innerHTML = '¡Casi! Esta vez no hubo premio… pero ganas +3 🎉 por intentarlo'; J.sad(); J.voice(i, 'aw'); J.emote && J.emote(p.obj, 'gotas'); await sleep(2200); }
  o.classList.add('out'); setTimeout(() => o.remove(), 350); await sleep(300); return k; };
})();
