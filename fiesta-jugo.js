// Kotodama: jugo de los minijuegos (G.FZ_JUGO). Una sola capa para todos.
// - Personajes: se estiran al despegar, se aplastan al caer y levantan polvo con un aro en el piso; derrapan y reciben los golpes.
// - Pelotas y objetos: J.bola(obj, {...}) los estira con la velocidad, los aplasta contra lo que tocan y les deja estela.
// - Golpes a mano: J.golpe(pos, fuerza, color), J.piso(pos, fuerza, color), J.aplasta(obj, fuerza).
// Rendimiento: todas las partículas de la pantalla son UNA malla de N cuadros con memoria fija. En reposo no se dibuja,
// y ningún cuadro crea objetos. Usa MeshBasicMaterial (mapa + color por punto), sin sombreadores nuevos ni luces.
// Sonido: cada golpe suena según su material y su fuerza (muestras calculadas una sola vez, sin archivos).
// localStorage.kFzJugo = '0' lo apaga.
(function () {
'use strict';
const G = K.games = K.games || {}, T = () => window.THREE;
const off = () => { try { return localStorage.kFzJugo === '0'; } catch (_) { return false; } };
const calma = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const rnd = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => v < a ? a : v > b ? b : v;
const N = 96, CAMPOS = 17; // por partícula: xyz, vel xyz, gravedad, tam0, tam1, giro, velgiro, rgb, alfa, edad, vida
const POLVO = 0, ESTRELLA = 1, ARO = 2, LUZ = 3;
const D = new Float32Array(N * CAMPOS), TIPO = new Uint8Array(N), PLANO = new Uint8Array(N);
const U0 = { t: -1e9, x: 0, y: 0, z: 0 }; // último destello
let sigue = 0, vivas = 0, C = null, W = null, atlas = null;

// Cuatro dibujos en una textura: nubecita, destello de cuatro puntas, aro y punto de luz.
const pintar = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  const bola = (x, y, r) => { const d = g.createRadialGradient(x - r * .25, y - r * .3, r * .1, x, y, r); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.62, 'rgba(255,255,255,.92)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  bola(50, 72, 36); bola(80, 70, 34); bola(64, 48, 36);
  g.save(); g.translate(192, 64); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 15 : i % 4 ? 32 : 56; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
  g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(64, 192, 50, 0, 7); g.stroke(); g.lineWidth = 17; g.strokeStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(64, 192, 46, 0, 7); g.stroke();
  { const d = g.createRadialGradient(192, 192, 0, 192, 192, 60); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.3, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(128, 128, 128, 128); }
  const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; };

const malla = st => { if (st.jugoM) return st.jugoM; const TH = T(), geo = new TH.BufferGeometry(), ix = [];
  for (let i = 0; i < N; i++) { const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  geo.setIndex(ix); for (const [n, s] of [['position', 3], ['color', 4], ['uv', 2]]) { const a = new TH.Float32BufferAttribute(new Float32Array(N * 4 * s), s); a.usage = 35048; geo.setAttribute(n, a); }
  geo.setDrawRange(0, 0);
  const m = new TH.Mesh(geo, new TH.MeshBasicMaterial({ map: atlas || (atlas = pintar()), vertexColors: true, transparent: true, depthWrite: false, side: 2, toneMapped: false, fog: false, forceSinglePass: true }));
  m.name = 'fz-jugo'; m.frustumCulled = false; m.visible = false; m.renderOrder = 6; return st.jugoM = m; };

const pon = (tipo, x, y, z, vx, vy, vz, g, s0, s1, a, vida, col, plano = 0, vr = 0) => {
  const i = sigue; sigue = (sigue + 1) % N; const o = i * CAMPOS;
  if (D[o + 15] >= D[o + 16]) vivas++;
  C.set(col); D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = vx; D[o + 4] = vy; D[o + 5] = vz; D[o + 6] = g; D[o + 7] = s0; D[o + 8] = s1;
  D[o + 9] = plano ? 0 : rnd(0, 6.28); D[o + 10] = vr; D[o + 11] = C.r; D[o + 12] = C.g; D[o + 13] = C.b; D[o + 14] = a; D[o + 15] = 0; D[o + 16] = vida; TIPO[i] = tipo; PLANO[i] = plano; };

const dibujar = (st, dt) => { const m = malla(st);
  if (!vivas) { // los primeros cuadros se muestra vacía: el sombreador queda listo antes del primer golpe
    if (!J.listo && st.s) { if (m.parent !== st.s) { st.s.add(m); m.geometry.setDrawRange(0, 0); J.frio = 0; } m.visible = true; if (++J.frio > 4) J.listo = 1; } else if (m.visible) m.visible = false;
    return; }
  if (m.parent !== st.s) st.s.add(m); m.visible = true;
  const at = m.geometry.attributes, P = at.position.array, Q = at.color.array, U = at.uv.array, e = st.cam.matrixWorld.elements; let n = 0;
  for (let i = 0; i < N; i++) { const o = i * CAMPOS, vida = D[o + 16]; if (D[o + 15] >= vida) continue;
    const t = D[o + 15] += dt, k = t / vida; if (k >= 1) { vivas--; continue; }
    const fr = Math.exp(-dt * 3.2); D[o + 4] -= D[o + 6] * dt; D[o] += D[o + 3] * dt; D[o + 1] += D[o + 4] * dt; D[o + 2] += D[o + 5] * dt; if (TIPO[i] === POLVO) { D[o + 3] *= fr; D[o + 4] *= fr; D[o + 5] *= fr; }
    const sale = 1 - (1 - k) * (1 - k) * (1 - k), s = (D[o + 7] + (D[o + 8] - D[o + 7]) * sale) * .5, al = D[o + 14] * (k < .35 ? 1 : 1 - (k - .35) / .65);
    const r = D[o + 9] += D[o + 10] * dt, c = Math.cos(r) * s, q = Math.sin(r) * s, pl = PLANO[i];
    const ac = TIPO[i] === POLVO ? .1 : .45, x = D[o] + (pl ? 0 : e[8] * ac), y = D[o + 1] + (pl ? 0 : e[9] * ac), z = D[o + 2] + (pl ? 0 : e[10] * ac); // hacia la cámara, para que no lo tape el cuerpo
    const u0 = TIPO[i] & 1 ? .5 : 0, v0 = TIPO[i] < 2 ? .5 : 0;
    for (let j = 0; j < 4; j++) { const sx = j === 0 || j === 3 ? -1 : 1, sy = j < 2 ? -1 : 1, a = sx * c - sy * q, b = sx * q + sy * c, v = (n * 4 + j), p3 = v * 3, p4 = v * 4;
      if (pl) { P[p3] = D[o] + a; P[p3 + 1] = D[o + 1]; P[p3 + 2] = D[o + 2] - b; }
      else { P[p3] = x + e[0] * a + e[4] * b; P[p3 + 1] = y + e[1] * a + e[5] * b; P[p3 + 2] = z + e[2] * a + e[6] * b; }
      Q[p4] = D[o + 11]; Q[p4 + 1] = D[o + 12]; Q[p4 + 2] = D[o + 13]; Q[p4 + 3] = al; U[v * 2] = u0 + (sx > 0 ? .5 : 0); U[v * 2 + 1] = v0 + (sy > 0 ? .5 : 0); }
    n++; }
  m.geometry.setDrawRange(0, n * 6); at.position.needsUpdate = at.color.needsUpdate = at.uv.needsUpdate = true; m.visible = n > 0; };

// Color del polvo según el piso de cada juego. Los que ocurren en el aire o sobre agua usan espuma o nube.
const TINTE = { yukigassen: 0xffffff, yukidaruma: 0xffffff, bola: 0xe6f7ff, nubes: 0xffffff, toriicielo: 0xffffff, taue: 0xb98f63, temizu: 0xe6fbff, onsen: 0xe6fbff, sumo: 0xf0dcb4, zen: 0xf2e6cc, taru: 0xe9d6ae };
// Juegos de ritmo o de reflejos medidos en milisegundos: nunca se les toca el reloj.
const FIRMES = new Set(['taiko', 'pulso', 'kane', 'campana', 'zen', 'daruma', 'matcha', 'shinkansen', 'hata']);
// ---------- sonidos de dibujo animado ----------
// [duración, muestra(t, u, ruido, fase)]. La frecuencia baja o sube con hz(u) y fase() la acumula sin saltos.
const ex = Math.exp, sen = x => Math.sin(6.28318 * x);
const VOCES = {
  pum: [.2, u => 60 + 190 * ex(-u * 7), (t, u, r, f) => .85 * Math.tanh(1.5 * sen(f)) * ex(-u * 4) + .55 * r * ex(-t * 95) + .3 * sen(t * 620) * ex(-t * 70)],
  plaf: [.36, u => 40 + 120 * ex(-u * 8), (t, u, r, f) => .8 * Math.tanh(1.6 * sen(f)) * ex(-u * 4.5) + .5 * r * (ex(-t * 48) + (t > .055 ? .6 * ex(-(t - .055) * 34) : 0))],
  cae: [.17, u => 66 + 80 * ex(-u * 6), (t, u, r, f) => .7 * sen(f) * ex(-u * 5) + .26 * r * ex(-t * 26)],
  salto: [.2, u => 250 + 430 * u * u + 40 * Math.sin(u * 19) * u, (t, u, r, f) => (.6 * sen(f) + .16 * sen(2 * f)) * Math.sin(Math.PI * Math.sqrt(u))],
  bote: [.24, u => 235 + 190 * ex(-u * 9) + 46 * Math.sin(t2 * u) * ex(-u * 3), (t, u, r, f) => (.65 * sen(f) + .2 * sen(2.01 * f)) * ex(-u * 5) + .2 * r * ex(-t * 160)],
  madera: [.17, u => 430, (t, u, r, f) => .55 * sen(f) * ex(-t * 34) + .3 * sen(2.63 * f) * ex(-t * 52) + .16 * sen(4.4 * f) * ex(-t * 80) + .4 * sen(t * 128) * ex(-t * 26) + .3 * r * ex(-t * 210)],
  nieve: [.2, u => 78 + 60 * ex(-u * 6), (t, u, r, f) => .55 * sen(f) * ex(-u * 5) + .62 * r * (.45 + .55 * Math.abs(Math.sin(t * 250))) * ex(-u * 4)],
  metal: [.26, u => 1320, (t, u, r, f) => .3 * sen(f) * ex(-t * 20) + .2 * sen(1.593 * f) * ex(-t * 27) + .12 * sen(2.41 * f) * ex(-t * 38) + .5 * sen(t * 150) * ex(-t * 38) + .2 * r * ex(-t * 260)],
  chispa: [.34, u => 1760, (t, u, r, f) => .3 * sen(f) * ex(-t * 13) + (t > .05 ? .26 * sen(1.4983 * f) * ex(-(t - .05) * 12) : 0)],
  acierto: [.42, u => 523.25, (t, u, r, f) => (.62 * sen(f) * ex(-t * 9) + .2 * sen(3.98 * f) * ex(-t * 26) + .07 * sen(9.2 * f) * ex(-t * 60) + .12 * r * ex(-t * 240)) * Math.min(1, t / .002)],
  fallo: [.3, u => 300 - 150 * u + 26 * Math.sin(u * 13), (t, u, r, f) => (.6 * sen(f) + .12 * sen(2 * f)) * Math.min(1, u * 16) * (1 - u) * (1 - u)],
  mareo: [.5, u => 860 - 560 * u + 38 * Math.sin(u * 38), (t, u, r, f) => (.5 * sen(f) + .1 * sen(2 * f)) * Math.min(1, u * 14) * (1 - u) ]
}, t2 = 44;
let banco = {}, bancoAc = null; const SR = 22050;
const graba = (a, n) => { if (bancoAc !== a) { banco = {}; bancoAc = a; } if (banco[n]) return banco[n]; const [d, hz, f] = VOCES[n], b = a.createBuffer(1, Math.ceil(SR * d), SR), y = b.getChannelData(0); let z = 4711, r = 0, fase = 0;
  for (let i = 0; i < y.length; i++) { const t = i / SR, u = t / d; z = Math.imul(z, 16807) >>> 0; r += (z / 2147483648 - 1 - r) * .6; fase += hz(u) / SR; y[i] = f(t, u, r, fase) * Math.min(1, t / .0015) * Math.min(1, (1 - u) * 12); } return banco[n] = b; };
// De qué está hecho lo que choca en cada juego. Lo demás suena a golpe blando.
const MATERIA = { taru: 'madera', kanabo: 'plaf', kendo: 'madera', otoshi: 'madera', tronco: 'madera', kendama: 'madera', koma: 'metal', pachinko: 'metal', bola: 'bote', kemari: 'bote', yukidaruma: 'nieve', yukigassen: 'nieve' };
const NOMBRES = Object.keys(VOCES), ULT = {}; let rafaga = 0, tRafaga = 0, tJuego = -1e9;
const son = (n, vol, fz = .5, tono = 1, pausa = 70) => { if (!J.st || FIRMES.has(J.clave)) return; const F = G.FZK, now = performance.now(); if (now - (ULT[n] ?? -1e9) < pausa) return;
  if (now - tRafaga > 130) { tRafaga = now; rafaga = 0; } if (rafaga >= 4) return; // nunca más de cuatro voces a la vez en un mismo choque
  try { if (!K.sfx.on || document.hidden) return; const a = F.ac(); if (!a || a.state !== 'running') return; const m = graba(a, n); ULT[n] = now; rafaga++; J.cuenta.sonidos++;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = m; s.playbackRate.value = n === 'acierto' ? tono : tono * (1.14 - .22 * lim(fz, 0, 1.3)) * rnd(.95, 1.05); g.gain.value = vol; s.connect(g).connect(F.fxOut(a)); s.start(); } catch (_) { } };
const J = G.FZ_JUGO = { st: null, actores: [], bolas: [], tinte: 0xf6ead2, cuenta: { saltos: 0, caidas: 0, golpes: 0, botes: 0, sonidos: 0, aciertos: 0, fallos: 0 }, son,
  // nubecitas que salen a ras del piso y un aro que se abre
  piso(p, f = .5, col = J.tinte, r = .5, mudo) { if (!J.st) return; if (!mudo) son(MATERIA[J.clave] === 'nieve' ? 'nieve' : f > .95 ? 'plaf' : 'cae', .12 + .2 * f, f); f = lim(f, .15, 1.4); const n = J.poco ? 3 : Math.round(4 + 5 * f), a0 = rnd(0, 6.28);
    for (let k = 0; k < n; k++) { const a = a0 + k * 6.283 / n, c = Math.cos(a), s = Math.sin(a), v = (1.6 + 2.6 * f) * rnd(.75, 1.2); pon(POLVO, p.x + c * r * .5, p.y + .08, p.z + s * r * .5, c * v, rnd(.5, 1.1) * (.6 + f), s * v, 0, .16 + .12 * f, (.42 + .42 * f) * rnd(.8, 1.2), .86, rnd(.38, .58), col, 0, rnd(-2, 2)); }
    pon(ARO, p.x, p.y + .05, p.z, 0, 0, 0, 0, r * .8, r * 2 + 1.9 * f, .75, .34 + .12 * f, 0xffffff, 1); },
  // destello seco del choque, aro y chispas
  golpe(p, f = .7, col = 0xffd85a, mudo) { if (!J.st) return; f = lim(f, .2, 1.5);
    const n = performance.now(); if (n - U0.t < 130 && Math.abs(p.x - U0.x) + Math.abs(p.y - U0.y) + Math.abs(p.z - U0.z) < 1.8) return; // un choque, un destello
    U0.t = n; U0.x = p.x; U0.y = p.y; U0.z = p.z; J.cuenta.golpes++; if (!mudo) { son(MATERIA[J.clave] || 'pum', .12 + .17 * f, f); if (f > .85) son('chispa', .05 + .03 * f, f, 1, 160); }
    const e = J.st.cam.matrixWorld.elements, z = lim(Math.hypot(e[12] - p.x, e[13] - p.y, e[14] - p.z) / 11, 1, 1.8); // con la cámara lejos, el destello crece
    pon(ESTRELLA, p.x, p.y, p.z, 0, 0, 0, 0, .45 * f * z, (1.3 * f + .25) * z, .92, .17 + .05 * f, 0xffffff, 0, 3); pon(ARO, p.x, p.y, p.z, 0, 0, 0, 0, .3, (1.7 * f + .4) * z, .85, .26, col);
    for (let k = J.poco ? 3 : Math.round(4 + 4 * f); k--;) { const a = rnd(0, 6.28), v = rnd(2.2, 4.6) * (.6 + .6 * f); pon(LUZ, p.x, p.y, p.z, Math.cos(a) * v, rnd(1, 4) * (.5 + f * .5), Math.sin(a) * v, 9, .34 * (.7 + f * .4) * z, .04, 1, rnd(.28, .5), k & 1 ? col : 0xffffff); } },
  chispa(x, y, z, s, col, vida = .3) { if (J.st) pon(LUZ, x, y, z, 0, 0, 0, 0, s, s * .25, .7, vida, col); },
  bola(o, op = {}) { if (!J.st || !o || J.bolas.some(b => b.o === o)) return o; const b = { o, r: op.r || .3, estela: op.estela ?? 0xffffff, duro: op.duro || 1, polvo: op.polvo !== false, corre: op.corre || 7, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, listo: 0, ax: 0, ay: 1, az: 0, k: 0, v: 0, est: 0, paso: 0, pausa: 0, ps: null }; b.d = deforma(o); J.bolas.push(b); return o; },
  // pausa de un parpadeo en el choque (el reloj del juego casi se detiene): da peso sin mover la cámara
  freno(ms = 55) { const n = performance.now(); if (!J.st || calma?.matches || FIRMES.has(J.clave) || n < J.hasta + 350) return; J.hasta = n + Math.min(ms, 90); },
  hasta: 0, ritmo: () => J.st && performance.now() < J.hasta ? .1 : 1,
  aplasta(o, f = .6, x = 0, y = 1, z = 0) { if (!J.st || !o || calma?.matches) return; let b = null; for (const q of J.bolas) if (q.o === o) b = q; if (!b) { J.bola(o, { estela: 0, polvo: false, corre: 1e9 }); b = J.bolas[J.bolas.length - 1]; b.fijo = 1; } const l = Math.hypot(x, y, z) || 1; b.ax = x / l; b.ay = y / l; b.az = z / l; b.v -= 9 * lim(f, .1, 1.2); },
  actor(g, c) { if (!J.st || !g || !g.userData || J.actores.some(a => a.g === g)) return; const pv = g.children.find(c => c.isGroup); if (!pv) return;
    J.actores.push({ g, c, pv, s0: pv.scale.clone(), listo: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, quieto: 0, aire: 0, alto: 0, cae: 0, k: 0, v: 0, suelta: 0, der: 0, tocado: 0 }); }
};
// Estira o aplasta a lo largo de un eje sin cambiar la jerarquía ni la escala que pone cada juego.
const deforma = o => { if (o.userData.jugoD) return o.userData.jugoD; const d = o.userData.jugoD = { x: 0, y: 1, z: 0, k: 1 }, base = o.updateMatrix;
  o.updateMatrix = function () { base.call(this); const k = d.k; if (k > .995 && k < 1.005) return; const e = this.matrix.elements, l = 1 / Math.sqrt(k), q = k - l;
    for (let c = 0; c < 9; c += 4) { const p = (e[c] * d.x + e[c + 1] * d.y + e[c + 2] * d.z) * q; e[c] = e[c] * l + d.x * p; e[c + 1] = e[c + 1] * l + d.y * p; e[c + 2] = e[c + 2] * l + d.z * p; } };
  return d; };

// Si el juego acaba de tocar su propia nota para ese salto o caída, la nuestra solo la acompaña.
const eco = v => performance.now() - tJuego < 90 ? v * .45 : v;
const pasoActor = (a, dt, st) => { const g = a.g, U = g.userData; if (!g.parent || !g.visible) { a.listo = 0; return; }
  g.getWorldPosition(W); const h = (U.h || 1.3) * Math.abs(g.scale.y || 1), vx = (W.x - a.x) / dt, vy = (W.y - a.y) / dt, vz = (W.z - a.z) / dt, ya = a.y; a.x = W.x; a.y = W.y; a.z = W.z;
  if (!a.listo) { a.listo = 1; a.quieto = a.aire = 0; a.vx = a.vz = 0; return; }
  if (Math.abs(vy) > 45 || Math.abs(vx) + Math.abs(vz) > 60) { a.aire = a.quieto = 0; a.vx = a.vz = 0; return; }
  a.der -= dt; a.tocado -= dt;
  if (!a.aire) {
    if (vy > 1.4) { a.aire = 1e-4; a.alto = W.y; a.cae = 0; if (a.quieto > .05) { a.v += 2.6; J.cuenta.saltos++; W.y = ya; J.piso(W, .2, J.tinte, h * .3, 1); son('salto', eco(.15), .4, lim(1.5 / h, .82, 1.25), 90); } }
    else if (vy < -2) { a.aire = 1e-4; a.alto = ya; a.cae = -vy; }
    else { a.quieto = Math.abs(vy) < .4 ? Math.min(1, a.quieto + dt) : 0;
      // cambio brusco de rumbo corriendo: derrape
      const s0 = Math.hypot(a.vx, a.vz), s1 = Math.hypot(vx, vz); if (a.der < 0 && J.clave !== 'bola' && s0 > 2.4 && !U.ride && (vx * a.vx + vz * a.vz) < .15 * s0 * s1 && a.quieto > .1) { a.der = .35; for (let k = 0; k < 3; k++) pon(POLVO, W.x, W.y + .1, W.z, a.vx * .4 + rnd(-.5, .5), rnd(.4, 1), a.vz * .4 + rnd(-.5, .5), 0, .12, rnd(.3, .46), .5, .36, J.tinte); } }
  } else { a.aire += dt; if (W.y > a.alto) a.alto = W.y; if (vy < 0) a.cae = Math.max(a.cae, -vy);
    if (a.cae > 1.2 && vy > -.3 * a.cae) { const baja = a.alto - W.y;
      if (baja > .16 * h) { const f = lim(a.cae / 8, .22, 1.2); a.v -= 3 + 6.5 * f; J.cuenta.caidas++; J.piso(W, f, J.tinte, h * .36, 1); son(MATERIA[J.clave] === 'nieve' ? 'nieve' : f > .85 ? 'plaf' : 'cae', eco(.1 + .17 * f), f);
        if (f > .85) { J.golpe(W, f * .8, 0xfff0b8, 1); G.FZ_CAMFX?.kick?.(.7 * f, 240); } }
      a.aire = a.cae = 0; a.quieto = 0; }
    else if (a.aire > 5) a.aire = 0; }
  const sua = 1 - Math.exp(-dt * 12); a.vx += (vx - a.vx) * sua; a.vz += (vz - a.vz) * sua;
  // resorte del cuerpo: volumen constante, tope corto para no deformar la cara
  if (calma?.matches || U.sq) { a.k = a.v = 0; return; }
  const meta = a.aire > .03 ? lim(Math.abs(vy) * .009, 0, .07) : 0; let q = dt; while (q > 1e-5) { const p = Math.min(q, .012); a.v += ((meta - a.k) * 420 - a.v * 17) * p; a.k = lim(a.k + a.v * p, -.2, .13); q -= p; }
  if (Math.abs(a.k) + Math.abs(a.v) < .004) { if (a.suelta) { a.suelta = 0; a.pv.scale.copy(a.s0); } a.k = a.v = 0; return; }
  a.suelta = 1; const sy = 1 + a.k, sx = 1 / Math.sqrt(sy); a.pv.scale.set(a.s0.x * sx, a.s0.y * sy, a.s0.z * sx); };

const pasoBola = (b, dt) => { const o = b.o; if (!o.parent) return false; const p = o.position; if (!o.visible) { b.listo = 0; return true; }
  if (!b.fijo) { const vx = (p.x - b.x) / dt, vy = (p.y - b.y) / dt, vz = (p.z - b.z) / dt; b.x = p.x; b.y = p.y; b.z = p.z;
    if (!b.listo) { b.listo = 1; b.vx = b.vy = b.vz = 0; return true; }
    const s1 = Math.hypot(vx, vy, vz), s0 = Math.hypot(b.vx, b.vy, b.vz), dx = vx - b.vx, dy = vy - b.vy, dz = vz - b.vz, ds = Math.hypot(dx, dy, dz); b.vx = vx; b.vy = vy; b.vz = vz; b.pausa -= dt;
    if (s1 > 90) { b.listo = 0; return true; }
    if (ds > 2.6 && s0 > 1.2 && b.pausa < 0 && (vx * (vx - dx) + vy * (vy - dy) + vz * (vz - dz)) < .55 * s0 * s1 + .01) { // rebote o golpe: se aplasta contra la superficie
      const f = lim(ds / 14, .15, 1.2) * b.duro; b.ax = dx / ds; b.ay = dy / ds; b.az = dz / ds; b.v = -(5 + 9 * f); b.k = Math.min(b.k, 0); b.est = 0; b.pausa = .09; J.cuenta.botes++;
      if (b.polvo) { W.set(p.x - b.ax * b.r, p.y - b.ay * b.r, p.z - b.az * b.r); if (o.parent !== J.st.s) o.parent.localToWorld(W); if (b.ay > .7) J.piso(W, f * .55, J.tinte, b.r, 1); else J.golpe(W, f * .6, b.estela || 0xffffff, 1); }
      son(MATERIA[J.clave] || 'bote', .07 + .13 * f, f, lim(.62 + .11 / b.r, .8, 1.5));
    } else if (b.pausa < 0 && s1 > 1 && b.k > -.02) { b.ax = vx / s1; b.ay = vy / s1; b.az = vz / s1; b.est = lim((s1 - 3) * .018, 0, .17); }
    if (b.estela && s1 > b.corre) { b.paso += dt; if (b.paso > (J.poco ? .06 : .032)) { b.paso = 0; W.copy(p); if (o.parent !== J.st.s) o.parent.localToWorld(W); pon(LUZ, W.x, W.y, W.z, 0, 0, 0, 0, b.r * 1.9, b.r * .3, .5, .26, b.estela); } } }
  let q = dt; const meta = b.pausa < 0 ? b.est : 0; while (q > 1e-5) { const t = Math.min(q, .012); b.v += ((meta - b.k) * 520 - b.v * 19) * t; b.k = lim(b.k + b.v * t, -.36, .22); q -= t; }
  const d = b.d; if (calma?.matches) { d.k = 1; return true; } d.x = b.ax; d.y = b.ay; d.z = b.az; d.k = 1 + b.k; return true; };

// Acierto y fallo de cada jugador: lo avisa el propio juego con st.grada.dar(i, gesto). Los aciertos seguidos suben
// una escala de marimba y encienden más luces; el fallo suelta tres nubecitas grises y corta la racha.
const ESCALA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2], MARCAS = []; let tDar = -1e9;
const acento = (i, gesto) => { const bien = gesto === 'alegria' || gesto === 'triunfo'; if (!J.st || (!bien && gesto !== 'pena' && gesto !== 'susto')) return;
  const m = MARCAS[i] || (MARCAS[i] = { t: -1e9, ef: -1e9, prom: 2000, racha: 0, bien: true }), now = performance.now(), d = Math.min(3000, now - m.t); m.t = now; m.prom = m.prom * .6 + d * .4;
  // en los juegos de tocar muy rápido el aviso llega en cada toque: se marca solo de vez en cuando
  if (gesto === 'susto' && m.prom < 480) return; // ir perdiendo mientras se toca rápido no es un fallo
  if (now - m.ef < (m.prom < 480 ? 1300 : 260) && bien === m.bien) return; m.ef = now; m.bien = bien; m.racha = bien ? m.racha + 1 : 0; J.cuenta[bien ? 'aciertos' : 'fallos']++;
  const n = m.racha, gran = gesto === 'triunfo'; let a = null; for (const q of J.actores) if (q.c === m.c && q.g.visible && q.g.parent) { a = q; break; }
  if (bien) { son('acierto', eco(gran ? .17 : .13), .5, ESCALA[Math.min(n - 1, ESCALA.length - 1)], 60); if (n >= 3 && n % 3 === 0) son('chispa', eco(.06), .5, 1, 200); } else son('fallo', eco(.13), .5, 1, 120);
  if (!a) return; const U = a.g.userData; a.g.getWorldPosition(W); const h = (U.h || 1.3) * Math.abs(a.g.scale.y || 1), x = W.x, y = W.y, z = W.z; if (!U.sq) a.v += bien ? (gran ? 3 : 2) : -2.6;
  if (!bien) { for (let k = 0; k < 3; k++) pon(POLVO, x + (k - 1) * h * .26, y + h * 1.02, z, (k - 1) * .5, rnd(.3, .7), 0, 0, h * .14, h * rnd(.34, .46), .85, rnd(.55, .75), 0x8d93a8, 0, rnd(-1, 1)); return; }
  const e = J.st.cam.matrixWorld.elements, lejos = Math.hypot(e[12] - x, e[13] - y, e[14] - z), tam = Math.max(h * .34, lejos * .042); // que se note también con la cámara lejos
  const col = m.col, c = J.poco ? 3 : Math.min(9, 3 + n + (gran ? 2 : 0));
  for (let k = 0; k < c; k++) { const g = k * 6.283 / c + rnd(-.3, .3); pon(k & 1 || J.poco ? LUZ : ESTRELLA, x + Math.cos(g) * h * .3, y + h * rnd(.45, .8), z + Math.sin(g) * h * .3, Math.cos(g) * rnd(.4, 1), rnd(1.5, 2.6), Math.sin(g) * rnd(.4, 1), 1.6, tam * .45, tam * rnd(.75, 1.15), 1, rnd(.5, .8), k % 3 ? 0xffdf7a : col, 0, rnd(-3, 3)); }
  if (gran || n >= 5) { pon(ARO, x, y + .06, z, 0, 0, 0, 0, h * .4, h * (n >= 5 ? 2.1 : 1.5), .9, .42, n >= 5 ? 0xffd24a : col, 1); } };
const escucha = (st, pl) => { MARCAS.length = 0; (pl || []).forEach((p, i) => { MARCAS[i] = { t: -1e9, ef: -1e9, prom: 2000, racha: 0, bien: true, c: p.c, col: G.FZK.COLS[i] }; });
  const g = st.grada; if (!g || g.jugo) return; const da = g.dar; g.jugo = 1; g.dar = (i, x) => { tDar = performance.now(); try { acento(i, x); } catch (_) { } return da(i, x); }; };
J.acento = acento;

// Lo llama minOn (fiesta.js) al entrar y al salir de cada minijuego.
J.entra = (st, M, pl) => { J.sale(); if (off() || !T()) return; if (!C) { C = new (T().Color)(); W = new (T().Vector3)(); }
  let k = ''; for (const L of [G.FZ_MINI, G.FZ_DUEL, G.FZ_SOLO, G.FZ_TEAM]) for (const n in L || {}) if (L[n] === M) k = n;
  J.st = st; J.clave = k; J.listo = J.frio = J.graba = 0; J.tinte = TINTE[k] ?? 0xf6ead2; J.poco = !!(st.ahorro || st.rescate); malla(st); escucha(st, pl);
  st.upd.push((t, dt) => { if (J.st !== st || !(dt > 0) || st.keep.has(st.s)) return;
    if (J.graba < NOMBRES.length) try { const a = G.FZK.ac(); if (a) graba(a, NOMBRES[J.graba]); J.graba++; } catch (_) { J.graba = 99; } // una muestra por cuadro, durante la entrada
    for (const a of J.actores) pasoActor(a, dt, st);
    for (let i = J.bolas.length; i--;) if (!pasoBola(J.bolas[i], dt)) { J.bolas[i] = J.bolas[J.bolas.length - 1]; J.bolas.length--; }
    dibujar(st, dt); }); };
J.sale = () => { for (const a of J.actores) if (a.suelta) a.pv.scale.copy(a.s0); J.actores.length = J.bolas.length = 0; if (J.st) { const m = J.st.jugoM; if (m) { m.removeFromParent(); m.visible = false; } } D.fill(0); vivas = sigue = J.hasta = 0; J.st = null; };

// Todos los minijuegos piden sus personajes por aquí: se registran solos y sus caídas y golpes se notan.
const F = G.FZK; if (F?.tone) { const suena = F.tone; F.tone = (...x) => { tJuego = performance.now(); return suena(...x); }; }
if (F?.makeMon) { const hace = F.makeMon; F.makeMon = async function (...x) { const st = J.st, g = await hace.apply(this, x); if (g && st && J.st === st) { J.actor(g, x[0]); toque(g); } return g; }; }
const toque = g => { const U = g.userData, act = U.act; if (!act || U.jugoA) return; U.jugoA = 1; U.act = (n, s) => { if (J.st && (n === 'hurt' || n === 'fall' || n === 'dizzy')) for (const a of J.actores) if (a.g === g && a.tocado <= 0 && g.visible) { a.tocado = .5; a.v -= 4; g.getWorldPosition(W); W.y += (U.h || 1.3) * .62; J.golpe(W, n === 'hurt' ? .55 : .75, 0xffc94a); if (n !== 'hurt') son('mareo', .075, .4, 1, 700); } if (J.st && n === 'cheer' && performance.now() - tDar > 700) for (const a of J.actores) if (a.g === g) for (let i = 0; i < MARCAS.length; i++) if (MARCAS[i] && MARCAS[i].c === a.c) { acento(i, 'alegria'); break; }
  return act(n, s); }; };
})();
