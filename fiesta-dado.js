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
const noise = (t0, d, v, f) => { if (ac() && K.noise) K.noise(t0, d, v, f); };
const bell = (f, t0 = 0, d = .4, v = .07) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
// vocecita de cada personaje: sílabas cortas con su propio tono (no imita a nadie)
const VOX = { kitsune: 1.25, komaa: .95, komaun: .9, kappa: 1.12, tengu: 1, raijin: 1.16, neko: 1.32, ryu: .86, inoshishi: .78, zumian: .9, samurai: 1.05, grulla: 1.38, fenix: 1.22, kodama: 1.46, buda: .94 };
J.voice = (i, mood) => { const s = S(); if (!s || !ac()) return; const p = s.pl[i], b = 330 * (VOX[p && p.c && p.c.pj] || 1 + (i % 4) * .08);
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
// burbuja de expresión sobre la cabeza (estilo manga): ✨ 💦 ❗ 🎵 …
J.emote = (o, e, ms = 1300) => { if (!on() || !o) return; const TH = T(), st = S().st, sp = Z().emojiSprite(e, 1); sp.material.depthTest = false; sp.renderOrder = 31; const h = o.userData.h || 1.4, side = new TH.Vector3();
  const pos = () => { side.set(1, 0, 0).applyQuaternion(st.cam.quaternion).setY(0).normalize().multiplyScalar(.55 * h); sp.position.copy(o.position).add(side); sp.position.y += h * 1.25 + .35; };
  pos(); fx(sp, ms, (q) => { pos(); const pin = q < .18 ? eBack(q / .18) : 1; sp.scale.setScalar(.95 * pin); sp.position.y += Math.sin(q * 14) * .05; sp.material.rotation = Math.sin(q * 10) * .12 * (1 - q); sp.material.opacity = q > .8 ? (1 - q) / .2 : 1; }); };
// el dado revienta en pedacitos, estrellas y un aro de luz
J.shatter = (die, col = '#e8453c') => { if (!on() || !die || !die.parent) return; const TH = T(), st = S().st, at = die.position.clone();
  for (let k = 0; k < 14; k++) { const m = new TH.Mesh(new TH.BoxGeometry(.3, .3, .3), new TH.MeshStandardMaterial({ color: k % 3 ? col : '#fbf8f1', roughness: .35, transparent: true })); m.position.copy(at).add(new TH.Vector3(rnd(-.4, .4), rnd(-.4, .4), rnd(-.4, .4)));
    const v = m.position.clone().sub(at).normalize().multiplyScalar(rnd(4, 7.5)).add(new TH.Vector3(0, rnd(1.5, 3.5), 0)), w = new TH.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), s0 = rnd(.6, 1.1);
    fx(m, rnd(700, 1000), (q, dt) => { m.position.addScaledVector(v, dt); v.y -= 13 * dt; m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; m.scale.setScalar(s0 * (q < .6 ? 1 : 1 - (q - .6) / .4)); }); }
  J.shock(at, '#ffffff', 4.6, 460); J.shock(at, col, 3, 380); J.stars(at, 14, ['#ffd45a', '#ffffff', col]); st.burst(at, ['#ffd45a', '#ffffff', col], 26, { spd: 7, size: .55, life: 650, g: 4 });
  st.s.remove(die); die.material.forEach(m => { m.map && m.map.dispose(); m.dispose(); }); die.geometry.dispose(); J.pop(); };

// ---------- interfaz mínima ----------
// qué botón mostrar: el del control si hay uno conectado, si no la mano (toque)
J.key = () => { const gp = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; if (!gp.length) return '<i class="fz-key tap">👆</i>'; const id = gp[0].id || '';
  return /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) ? '<i class="fz-key ps">✕</i>' : '<i class="fz-key">A</i>'; };
// espera a que el jugador golpee: botón abajo, toque en cualquier parte de la pantalla o el control
J.waitHit = (txt, peek) => new Promise(res => { const s = S(), ov = document.getElementById('fzov'); const box = document.createElement('div'); box.className = 'fz-rollbox fz-hitbox';
  box.innerHTML = `<button class="fz-roll fz-hit">${J.key()}<span>${txt}</span></button>${peek ? '<button class="fz-peek fz-peek-s" title="Ver mapa">🗺️</button>' : ''}`; ov.appendChild(box);
  const cv = s.st.r.domElement; let d0 = null; const dn = (e) => { d0 = [e.clientX, e.clientY, performance.now()]; }, up = (e) => { if (!d0 || box.hidden) return; const ok = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) < 12 && performance.now() - d0[2] < 450; d0 = null; if (ok) done(); };
  const done = () => { cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointerup', up); box.remove(); res(); };
  cv.addEventListener('pointerdown', dn); cv.addEventListener('pointerup', up); box.querySelector('.fz-hit').onclick = done;
  const pk = box.querySelector('.fz-peek'); if (pk) pk.onclick = async () => { box.hidden = true; await peek(); box.hidden = false; }; });
// nombre de la casilla donde cayó, grande y con brillo
const TL = { blue: ['Casilla azul', '#2f8bff', '🔵'], red: ['Casilla roja', '#ff3b5c', '🔴'], evt: ['Casilla de evento', '#2bb673', '❓'], shop: ['Tienda de Tanuki', '#ff9a3d', '🏪'], item: ['Casilla de artículo', '#b45cff', '🎁'], vs: ['¡Duelo VS!', '#ff5a3d', '⚔️'], prz: ['Casilla de premio', '#ffb800', '🏆'], bev: ['Casilla especial', '#ffb800', '⭐'], jct: ['Casilla azul', '#2f8bff', '🔵'], start: ['Casilla azul', '#2f8bff', '🔵'] };
J.label = (kind) => { const L = TL[kind], ov = document.getElementById('fzov'); if (!L || !ov) return; const d = document.createElement('div'); d.className = 'fz-tlab'; d.style.setProperty('--c', L[1]); d.innerHTML = `<i>${L[2]}</i><b>${L[0]}</b>`; ov.appendChild(d); J.sparkle(); setTimeout(() => d.classList.add('out'), 1500); setTimeout(() => d.remove(), 1950); };
// monedas que vuelan de tu personaje a tu fichita de la esquina
J.coinsTo = (i, n) => { const s = S(), el = document.getElementById('fzc' + i); if (!s || !el || !s.pl[i].obj || n <= 0) return; const o = s.pl[i].obj, v = o.position.clone(); v.y += (o.userData.h || 1.4) * 1.2; v.project(s.st.cam); const r = s.st.r.domElement.getBoundingClientRect(), x0 = (v.x + 1) / 2 * r.width + r.left, y0 = (1 - v.y) / 2 * r.height + r.top, t = el.getBoundingClientRect(), x1 = t.left + t.width / 2, y1 = t.top + t.height / 2;
  if (!t.width || v.z > 1) return; for (let k = 0; k < Math.min(8, n); k++) setTimeout(() => { const c = document.createElement('i'); c.className = 'fz-coin fz-flyc'; document.body.appendChild(c); const mx = (x0 + x1) / 2 + rnd(-80, 80), my = Math.min(y0, y1) - rnd(40, 120);
    const an = c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${mx}px,${my}px) scale(1.3)`, offset: .45 }, { transform: `translate(${x1}px,${y1}px) scale(.8)` }], { duration: 650, easing: 'cubic-bezier(.4,0,.6,1)' });
    an.onfinish = () => { c.remove(); bell(1760 + k * 60, 0, .12, .04); el.parentElement && (el.parentElement.classList.remove('bump'), void el.offsetWidth, el.parentElement.classList.add('bump')); }; }, 380 + k * 85); };

// ---------- flechas en los cruces, visibles desde antes de llegar ----------
const LC = ['#ffd21a', '#3dd6ff', '#ff6bd5'];
// flecha plana en forma de «V» gruesa que apunta hacia +z (triángulos hechos a mano: este three no trae Shape)
const chevGeo = (k) => { const TH = T(), P = [[0, .5], [.62, -.12], [.62, -.46], [0, .06], [-.62, -.46], [-.62, -.12]].map(([x, z]) => [x * k, z * k]), I = [0, 1, 3, 1, 2, 3, 0, 3, 5, 3, 4, 5], v = [];
  I.forEach(i => v.push(P[i][0], 0, P[i][1])); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
const nx = (s, at) => s.rev ? s.prv[at] : s.nodes[at].nx;
J.forkOff = () => { const s = S(), F = J._fk; J._fk = null; if (!F) return; if (s) { const j = s.st.upd.indexOf(F.f); if (j >= 0) s.st.upd.splice(j, 1); F.objs.forEach(o => s.st.s.remove(o)); } F.objs.forEach(o => o.traverse(c => { c.geometry && c.geometry.dispose(); c.material && c.material.dispose(); })); };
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
