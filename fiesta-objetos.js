// Kotodama: cinemática 3D de cada artículo de la Fiesta (pedido de Mario, 2026-12-18:
// «cuando gana premios, por ejemplo doble dado, da vuelta pero se ve que es una imagen 2D.
//  Que la animación sea 3D real con una pequeña cinemática para cada objeto»).
// Cada artículo es un modelo 3D hecho en código (sin imágenes) con su propia mini película:
// barras de cine, cámara que gira alrededor, haz de luz, efectos propios, y al final el objeto vuela al personaje.
// Reglas: NO se agregan luces al tablero (recompila materiales: ver estabilidad), todo se libera al terminar, sin emojis.
(function () {
const G = K.games = K.games || {};
let MUTE = 0; // modelo quieto para otra pantalla: sin sonido ni efectos
const Z = () => G.FZK, T = () => window.THREE, S = () => G._fz && G._fz(), J = () => MUTE ? {} : (G.FZ_JUICE || {});
const rnd = (a, b) => a + Math.random() * (b - a);
const eOut = (t) => 1 - Math.pow(1 - t, 3), eIn = (t) => t * t * t, eIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ac = () => Z() && Z().ac && Z().ac();
const tone = (...a) => { if (!MUTE && ac()) Z().tone(...a); };
const noise = (t0, d, v, f) => { if (!MUTE && ac() && K.noise) K.noise(t0, d, v, f); };
const bell = (f, t0 = 0, d = .5, v = .06) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const SND = {
  whoosh: (t0 = 0, up = 1) => { noise(t0, .45, .18, up ? 1800 : 900); tone(up ? 220 : 660, t0, .4, 'sine', .04, up ? 660 : 200); },
  clink: (t0 = 0) => { bell(1760, t0, .25, .05); bell(2637, t0 + .02, .2, .03); noise(t0, .05, .08, 5000); },
  thud: (t0 = 0) => { tone(110, t0, .25, 'sine', .14, 55); noise(t0, .12, .25, 400); },
  rise: (t0 = 0) => { [0, 4, 7, 12].forEach((s, k) => bell(523 * Math.pow(2, s / 12), t0 + k * .07, .45, .045)); },
  fanfare: (t0 = 0) => { [523, 659, 784, 1047, 1319].forEach((f, k) => { tone(f, t0 + k * .085, .4, 'triangle', .065); tone(f / 2, t0 + k * .085, .3, 'sine', .03); }); },
  tick: (n) => { tone(500 + n * 70, 0, .07, 'triangle', .06); tone(1000 + n * 140, 0, .04, 'sine', .02); },
  gong: (t0 = 0) => { [98, 196.4, 263, 392.8, 523].forEach((f, k) => tone(f, t0, 2.4 - k * .3, 'sine', .09 / (k + 1), f * .985)); noise(t0, .08, .2, 800); },
  swirl: (t0 = 0) => { for (let k = 0; k < 6; k++) tone(300 + k * 90, t0 + k * .06, .25, 'sine', .03, 600 + k * 120); },
  zap: (t0 = 0) => { tone(1400, t0, .18, 'sawtooth', .025, 300); tone(700, t0, .2, 'square', .015, 160); }
};
const DIE_COL = { dado2: '#2f7bff', dado3: '#9b4dff', lento: '#25b46a' };
const DIE_Q = { 3: [0, 1, 0, 0], 4: [0, 1, 0, Math.PI], 1: [0, 1, 0, -Math.PI / 2], 6: [0, 1, 0, Math.PI / 2], 2: [1, 0, 0, Math.PI / 2], 5: [1, 0, 0, -Math.PI / 2] };
const KAN = { dado2: '二', dado3: '三', azar: '謎', cambio: '替', lento: '亀', hanko: '印', sello: '門' };

// ---------- caja de herramientas de cada cinemática (todo lo creado se libera al final) ----------
const kit = (st) => { const TH = T(), bag = [], ups = [], C = Z();
  const keep = (x) => { bag.push(x); return x; };
  const tex = (w, h, draw) => keep(C.canvasTex(w, h, draw));
  const std = (color, o = {}) => keep(new TH.MeshStandardMaterial(Object.assign({ color, roughness: .4, metalness: .05 }, o)));
  const glo = (color, o = {}) => keep(new TH.MeshBasicMaterial(Object.assign({ color, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: 2 }, o)));
  const M = (geo, mat) => { keep(geo); const m = new TH.Mesh(geo, mat); return m; };
  const spr = (color, s = 1, map = st.glow, o = {}) => { const sp = new TH.Sprite(keep(new TH.SpriteMaterial(Object.assign({ map, color, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }, o)))); sp.scale.setScalar(s); return sp; };
  const on = (f) => { ups.push(f); st.upd.push(f); return f; };
  const off = (f) => { const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); const q = ups.indexOf(f); if (q >= 0) ups.splice(q, 1); };
  const free = () => { ups.slice().forEach(off); bag.forEach(x => { try { x.dispose && x.dispose(); } catch (e) { } }); bag.length = 0; };
  // dado de la Fiesta (mismo modelo y números que el dado del tablero)
  const die = (col, s = 1) => { const DZ = G.FZ_DADOS; if (DZ && !MUTE) { const m = DZ.make(DZ.theme()); keep(m.geometry); m.material.forEach(mt => { keep(mt); keep(mt.map); }); m.scale.setScalar(s); return m; } // el dado del tablero donde se juega (fiesta-dados.js)
    const m = M(C.roundBox(1.2), [1, 6, 2, 5, 3, 4].map(n => std('#ffffff', { map: keep(C.dieTex(n, col)), roughness: .3, metalness: .02 }))); m.scale.setScalar(s); m.castShadow = true; return m; };
  // texto dorado de videojuego (×2, ×3, ?) dibujado en canvas, sin emojis
  const goldTxt = (txt, s = 1.4, font = '900 170px KotoDice, "Baloo 2", system-ui, sans-serif', asp = 1) => { const W = 256 * asp, t = tex(W, 256, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; g.lineJoin = 'round';
      g.lineWidth = 26; g.strokeStyle = '#3a1d00'; g.strokeText(txt, W / 2, 136); const gr = g.createLinearGradient(0, 50, 0, 210); gr.addColorStop(0, '#fff7c2'); gr.addColorStop(.45, '#ffd23a'); gr.addColorStop(1, '#e08a00'); g.fillStyle = gr; g.fillText(txt, W / 2, 136);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 60, W, 46); });
    const sp = new TH.Sprite(keep(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }))); sp.renderOrder = 30; sp.scale.setScalar(s); return sp; };
  return { TH, keep, tex, std, glo, M, spr, on, off, free, die, goldTxt }; };

// orientación del dado que muestra el número n a la cámara (posición en el mundo)
const faceQ = (pos, n, cam) => { const TH = T(), d = new TH.Object3D(); d.position.copy(pos); d.lookAt(cam.position); const [x, y, z, a] = DIE_Q[n]; return d.quaternion.clone().multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(x, y, z), a)); };
const wpos = (o) => o.getWorldPosition(new (T().Vector3)());

// ---------- escenario común: haz de luz, aro en el piso, polvo dorado que sube ----------
const stageFx = (c) => { const { TH, M, glo, spr, tex, on, root } = c;
  const beamT = tex(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); });
  const beam = M(new TH.CylinderGeometry(.75, 1.45, 7, 32, 1, true), glo(c.col, { map: beamT, opacity: 0 })); beam.position.y = 2.1; root.add(beam);
  const ringT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 30, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const ring = M(new TH.PlaneGeometry(3.4, 3.4), glo(c.col, { map: ringT, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.position.y = -1.35; root.add(ring);
  const back = spr(c.col, 5.5); back.material.opacity = 0; back.position.copy(c.dir).multiplyScalar(-1.2); root.add(back);
  const motes = []; for (let k = 0; k < 18; k++) { const m = spr(k % 3 ? '#ffe08a' : '#ffffff', rnd(.08, .18)); m.userData = { a: rnd(0, 7), r: rnd(.6, 1.6), y: rnd(-1.3, 2.2), v: rnd(.4, 1.1) }; m.material.opacity = 0; root.add(m); motes.push(m); }
  let vis = 0, tgt = 1; on((t, dt) => { vis += (tgt - vis) * Math.min(1, dt * 4); beam.material.opacity = .32 * vis; ring.material.opacity = .85 * vis; back.material.opacity = .32 * vis; ring.rotation.z += dt * .6; ring.scale.setScalar(.9 + Math.sin(t * 3) * .06);
    motes.forEach(m => { const u = m.userData; u.y += u.v * dt; u.a += dt * .8; if (u.y > 2.4) u.y = -1.3; m.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r); m.material.opacity = vis * Math.min(1, (2.4 - u.y) / .8) * .9; }); });
  return { out: () => { tgt = 0; } }; };

// ---------- los 7 artículos ----------
const A = {};
// Dado doble: dos dados azules caen dando vueltas, chocan, bailan en órbita y muestran 6 y 6 con un ×2 dorado
A.dado2 = { col: '#7fb4ff', async run(c) { const { TH, root, side, st } = c, col = DIE_COL.dado2, D = [c.die(col, .85), c.die(col, .85)];
  D.forEach((d, k) => { d.position.copy(side).multiplyScalar(k ? .8 : -.8).setY(5 + k * 1.2); d.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); root.add(d); });
  const w = D.map(() => new TH.Vector3(rnd(6, 10), rnd(6, 10), rnd(-6, 6)));
  const spinF = c.on((t, dt) => D.forEach((d, k) => { if (d.userData.lock) return; d.rotation.x += w[k].x * dt; d.rotation.y += w[k].y * dt; d.rotation.z += w[k].z * dt; }));
  SND.whoosh(0, 0);
  await Promise.all(D.map((d, k) => c.tw(620 + k * 140, (e) => { d.position.y = (5 + k * 1.2) * (1 - e) - .55 * e; }, eIn).then(() => { SND.clink(); c.squash(d, .85); c.dust(d); w[k].multiplyScalar(.5); })));
  await c.wait(160);
  // bailan en órbita uno alrededor del otro
  SND.swirl(); const t0 = performance.now(); await c.tw(1300, (e) => { const a = e * Math.PI * 3, r = .85 + Math.sin(e * Math.PI) * .25; D.forEach((d, k) => { const q = a + k * Math.PI; d.position.copy(side).multiplyScalar(Math.cos(q) * r).addScaledVector(c.dir, Math.sin(q) * r * .8).setY(-.55 + Math.sin(e * Math.PI) * 1.1 + Math.sin(q * 2) * .1); }); }, eIO);
  // se acomodan de frente y muestran el 6
  D.forEach(d => { d.userData.lock = 1; }); const q0 = D.map(d => d.quaternion.clone()), p0 = D.map(d => d.position.clone()), p1 = D.map((d, k) => side.clone().multiplyScalar(k ? .75 : -.75).setY(.25));
  const q1 = D.map((d, k) => { const wp = root.localToWorld(p1[k].clone()); return faceQ(wp, 6, st.cam); });
  await c.tw(520, (e) => D.forEach((d, k) => { d.position.lerpVectors(p0[k], p1[k], e); d.quaternion.slerpQuaternions(q0[k], q1[k], e); }), eOut);
  c.off(spinF); J().reveal && J().reveal(6); D.forEach(d => c.shock(d, '#ffffff')); c.caption();
  const x2 = c.goldTxt('×2', .1); x2.position.set(0, 1.45, 0); root.add(x2); c.tw(420, (e) => x2.scale.setScalar(1.5 * eBack(e)));
  c.on((t) => { D.forEach((d, k) => { d.position.y = .25 + Math.sin(t * 3 + k) * .06; }); x2.material.rotation = Math.sin(t * 2.4) * .06; });
  await c.wait(1300); } };

// Dado triple: tres dados morados caen y se apilan en torre, la torre gira y estalla en un triángulo que muestra 6·6·6 con ×3
A.dado3 = { col: '#c69bff', async run(c) { const { TH, root, side, st } = c, col = DIE_COL.dado3, D = [0, 1, 2].map(() => c.die(col, .72)), H = .88;
  D.forEach((d, k) => { d.position.set(0, 6, 0); d.visible = false; d.rotation.set(rnd(0, 6), rnd(0, 6), 0); root.add(d); });
  for (let k = 0; k < 3; k++) { const d = D[k], y1 = -.85 + k * H; d.visible = true; SND.whoosh(0, 0); const r0 = { x: d.rotation.x, y: d.rotation.y, z: d.rotation.z }, r1 = { x: 0, y: (k - 1) * .35, z: 0 };
    await c.tw(420, (e) => { d.position.y = 6 * (1 - e) + y1 * e; d.rotation.set(r0.x * (1 - e) + r1.x * e + (1 - e) * 8, r0.y * (1 - e) + r1.y * e, r0.z * (1 - e)); }, eIn);
    SND.clink(); tone(330 + k * 110, 0, .2, 'triangle', .06); c.squash(d, .72); if (!k) c.dust(d); for (let j = 0; j < k; j++) c.squash(D[j], .72, .4); await c.wait(140); }
  // la torre gira cada vez más rápido…
  SND.swirl(); const base = D.map(d => d.rotation.y); await c.tw(900, (e) => D.forEach((d, k) => { d.rotation.y = base[k] + e * e * (8 + k * 3) * (k % 2 ? -1 : 1); d.position.x = Math.sin(e * 30 + k) * .04 * e; }), (k) => k);
  // …y estalla en un triángulo
  J().flash && J().flash(120, '#f2e2ff'); SND.zap(); D.forEach(d => c.shock(d, col)); const p0 = D.map(d => d.position.clone());
  const p1 = [side.clone().multiplyScalar(-.85).setY(-.3), side.clone().multiplyScalar(.85).setY(-.3), new TH.Vector3(0, .65, 0)];
  const tmpO = new TH.Object3D(), q0 = D.map(d => d.quaternion.clone()), q1 = p1.map(p => faceQ(root.localToWorld(p.clone()), 6, st.cam)), wv = D.map(() => new TH.Vector3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)));
  await c.tw(750, (e) => D.forEach((d, k) => { const out = Math.sin(e * Math.PI) * 1.3; d.position.lerpVectors(p0[k], p1[k], e).addScaledVector(p1[k].clone().setY(0).normalize(), out * .6); d.position.y += out * .4;
    tmpO.rotation.set(wv[k].x * (1 - e), wv[k].y * (1 - e), wv[k].z * (1 - e)); const spin = tmpO.quaternion; d.quaternion.slerpQuaternions(q0[k], q1[k], e).multiply(spin); }), eOut);
  J().reveal && J().reveal(6); c.caption(); D.forEach(d => c.shock(d, '#ffffff'));
  const x3 = c.goldTxt('×3', .1); x3.position.set(0, 1.55, 0); root.add(x3); c.tw(420, (e) => x3.scale.setScalar(1.5 * eBack(e)));
  c.on((t) => { D.forEach((d, k) => { d.position.y = p1[k].y + Math.sin(t * 3 + k * 2) * .06; }); x3.material.rotation = Math.sin(t * 2.4) * .06; });
  await c.wait(1300); } };

// Dado lento: una tortuguita sale del suelo con un dado verde en el caparazón; camina despacio y el dado cambia en orden 1…6
A.lento = { col: '#8ff0b0', async run(c) { const { TH, root, side, st } = c, M = c.M, std = c.std, tu = new TH.Group();
  const hexT = c.tex(256, 128, (g) => { g.fillStyle = '#3f9a4a'; g.fillRect(0, 0, 256, 128); const r = 16; for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) { const cx = x * r * 1.5 + 8, cy = y * r * 1.73 + (x % 2 ? r * .86 : 0); g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(cx + Math.cos(a * Math.PI / 3) * r * .92, cy + Math.sin(a * Math.PI / 3) * r * .92); g.closePath(); g.fillStyle = (x + y) % 3 ? '#5cbf5a' : '#79d06a'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2d6e35'; g.stroke(); } });
  const shell = M(new TH.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#ffffff', { map: hexT, roughness: .45 })); shell.scale.set(.95, .62, 1.08); tu.add(shell);
  const rim = M(new TH.TorusGeometry(1, .08, 10, 40), std('#e6c25a', { roughness: .4, metalness: .2 })); rim.rotation.x = Math.PI / 2; rim.scale.set(.95, 1.08, 1); tu.add(rim);
  const belly = M(new TH.CylinderGeometry(.9, .84, .16, 32), std('#f2e6b6')); belly.scale.set(1, 1, 1.12); belly.position.y = -.07; tu.add(belly);
  const skin = std('#9ed97c', { roughness: .5 }), head = new TH.Group(); head.position.set(0, .12, 1.18); tu.add(head);
  const hd = M(new TH.SphereGeometry(.36, 24, 16), skin); hd.scale.set(1, .92, 1.08); head.add(hd); const neck = M(new TH.CylinderGeometry(.2, .24, .4, 16), skin); neck.rotation.x = Math.PI / 2; neck.position.z = -.25; head.add(neck);
  const eyeM = std('#1b1b1b', { roughness: .15 }), hiM = c.keep(new TH.MeshBasicMaterial({ color: '#ffffff' })), chM = c.glo('#ff8fa8', { blending: TH.NormalBlending, opacity: .55 });
  [-1, 1].forEach(sx => { const e = M(new TH.SphereGeometry(.075, 12, 10), eyeM); e.position.set(.15 * sx, .08, .3); head.add(e); const h = M(new TH.SphereGeometry(.025, 8, 6), hiM); h.position.set(.15 * sx + .02, .11, .37); head.add(h);
    const ck = M(new TH.CircleGeometry(.06, 16), chM); ck.position.set(.23 * sx, -.04, .29); ck.rotation.y = .5 * sx; head.add(ck); });
  const legs = [[-.68, .6], [.68, .6], [-.62, -.62], [.62, -.62]].map(([x, z]) => { const l = M(new TH.SphereGeometry(.22, 16, 12), skin); l.scale.set(1, .7, 1.25); l.position.set(x, -.16, z); tu.add(l); return l; });
  const tail = M(new TH.ConeGeometry(.1, .3, 10), skin); tail.rotation.x = -Math.PI / 2; tail.position.set(0, -.05, -1.15); tu.add(tail);
  const d = c.die(DIE_COL.lento, .62); root.add(d);
  const fwd = side.clone().multiplyScalar(.85).addScaledVector(c.dir, .55).normalize(); tu.rotation.y = Math.atan2(fwd.x, fwd.z); tu.scale.setScalar(.01); const x0 = -1.5, x1 = .35;
  const at = (s) => side.clone().multiplyScalar(s).setY(-.95); tu.position.copy(at(x0)); root.add(tu);
  let walk = 0, face = 1, show = 1; const place = (t) => { const bob = Math.abs(Math.sin(t * 5)) * .05 * walk; tu.position.y = -.95 + bob; d.position.copy(tu.position).setY(tu.position.y + .62 + .38 + Math.sin(t * 5) * .03 * walk); };
  const fq = () => faceQ(wpos(d), show, st.cam);
  c.on((t, dt) => { legs.forEach((l, k) => { l.rotation.x = Math.sin(t * 5 + (k % 3 ? Math.PI : 0)) * .55 * walk; }); head.rotation.x = Math.sin(t * 2.5) * .08; head.position.y = .12 + Math.sin(t * 5) * .03 * walk; tu.rotation.z = Math.sin(t * 5) * .04 * walk; tail.rotation.y = Math.sin(t * 9) * .4; place(t); d.quaternion.slerp(fq(), Math.min(1, dt * 7)); });
  // sale del suelo con un ¡pop!
  c.dust({ position: root.localToWorld(at(x0).setY(-1.2)) }); SND.thud(); tone(660, .05, .15, 'triangle', .06, 990); await c.tw(520, (e) => tu.scale.setScalar(.85 * eBack(e)), (k) => k); d.quaternion.copy(fq());
  // camina muy despacio y el dado cambia en orden: así puedes saltar en el número que quieras
  walk = 1; const Dm = 2600; c.tw(Dm, (e) => tu.position.copy(at(x0 + (x1 - x0) * e)), (k) => k);
  await c.tw(Dm, (e) => { const n = Math.min(6, 1 + Math.floor(e * 6)); if (n !== show) { show = n; SND.tick(n); } }, (k) => k);
  walk = 0; c.caption();
  // se detiene, mira a la cámara y el dado queda en el 6 brillando
  const yaw0 = tu.rotation.y, toCam = Math.atan2(c.dir.x, c.dir.z); await c.tw(380, (e) => { tu.rotation.y = yaw0 + (((toCam - yaw0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * e * .7; }, eOut);
  J().reveal && J().reveal(6); c.shock(d, '#ffffff'); c.squash(d, .62, .6); tone(880, 0, .2, 'triangle', .05, 1320);
  await c.wait(1200); } };

// Portal sorpresa: remolino morado y turquesa que se abre girando, chupa chispas y lanza un «?» dorado
A.azar = { col: '#b98aff', async run(c) { const { TH, root, st } = c, P = new TH.Group(); root.add(P); P.lookAt(st.cam.position.clone().setY(wpos(root).y)); // mira a la cámara
  const swT = c.tex(256, 256, (g) => { g.translate(128, 128); for (let k = 0; k < 5; k++) { g.rotate(Math.PI * 2 / 5); for (let s = 0; s < 60; s++) { const r = s * 2, a = s * .09; g.fillStyle = `hsla(${265 - s * 1.4},95%,${60 + s * .4}%,${.9 - s / 70})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 9 - s * .1, 0, 7); g.fill(); } }
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(210,180,255,.8)'); gr.addColorStop(1, 'rgba(60,0,120,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(-128, -128, 256, 256); });
  const d1 = c.M(new TH.CircleGeometry(1.3, 48), c.glo('#ffffff', { map: swT })), d2 = c.M(new TH.CircleGeometry(.95, 48), c.glo('#7ff6ff', { map: swT, opacity: .7 })); d2.position.z = .02; P.add(d1, d2);
  const dark = c.M(new TH.CircleGeometry(1.28, 48), c.keep(new TH.MeshBasicMaterial({ color: '#1a0638', transparent: true, opacity: .85 }))); dark.position.z = -.03; P.add(dark);
  const r1 = c.M(new TH.TorusGeometry(1.36, .1, 14, 72), c.std('#8a4dff', { emissive: '#5b1fd6', emissiveIntensity: .9, metalness: .6, roughness: .25 })), r2 = c.M(new TH.TorusGeometry(1.56, .035, 8, 72), c.glo('#7ff6ff'));
  P.add(r1, r2); const gems = []; for (let k = 0; k < 6; k++) { const g = c.M(new TH.IcosahedronGeometry(.13, 0), c.std(k % 2 ? '#7ff6ff' : '#d6a8ff', { emissive: k % 2 ? '#1fb6c9' : '#8a4dff', emissiveIntensity: .8, metalness: .3, roughness: .2, flatShading: true })); P.add(g); gems.push(g); }
  let sp = 1, pull = 0; P.scale.setScalar(.01);
  const sparks = []; c.on((t, dt) => { d1.rotation.z -= dt * 2.4 * sp; d2.rotation.z += dt * 3.6 * sp; r2.rotation.z += dt * .8; r1.rotation.z -= dt * .3;
    gems.forEach((g, k) => { const a = t * 1.4 * sp + k * Math.PI / 3; g.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, .1); g.rotation.x += dt * 3; g.rotation.y += dt * 2; });
    if (pull && Math.random() < dt * 30) { const s2 = c.spr(Math.random() < .5 ? '#d6a8ff' : '#7ff6ff', rnd(.12, .25)); const a = rnd(0, 7); s2.userData = { a, r: rnd(2.2, 3) }; P.add(s2); sparks.push(s2); }
    for (let k = sparks.length - 1; k >= 0; k--) { const s2 = sparks[k], u = s2.userData; u.r -= dt * 2.6; u.a += dt * 4 / Math.max(.4, u.r); s2.position.set(Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, .2); if (u.r < .15) { P.remove(s2); sparks.splice(k, 1); } } });
  SND.whoosh(0, 1); SND.swirl(.1); await c.tw(700, (e) => { P.scale.setScalar(Math.max(.01, eBack(e))); P.rotation.z = (1 - e) * -3; }, (k) => k);
  pull = 1; await c.tw(1300, (e) => { sp = 1 + e * 3; }, (k) => k); c.caption();
  // ¡sale un «?» del centro!
  J().flash && J().flash(110, '#efe2ff'); SND.zap(); const q = c.goldTxt('?', .1, '900 210px KotoDice, "Baloo 2", system-ui, sans-serif'); root.add(q); q.position.set(0, 0, 0);
  const qd = c.dir.clone(); await c.tw(520, (e) => { q.scale.setScalar(1.7 * eBack(e)); q.position.copy(qd).multiplyScalar(e * 1.1).setY(Math.sin(e * Math.PI) * .4 + e * .25); q.material.rotation = (1 - e) * 4; }, (k) => k);
  pull = 0; c.on((t) => { q.material.rotation = Math.sin(t * 6) * .15; q.position.y = .25 + Math.sin(t * 4) * .07; }); bell(1568, 0, .6, .05); bell(2093, .1, .6, .04);
  await c.wait(1100); } };

// Portal de cambio: dos portales (naranja y turquesa); dos esferas de luz cambian de lugar cruzándose en arco, dos veces
A.cambio = { col: '#ffc27a', async run(c) { const { TH, root, side, st } = c, toCam = Math.atan2(c.dir.x, c.dir.z), cols = ['#ff8a3d', '#3dc8ff'];
  const mk = (col, s) => { const g = new TH.Group(); g.position.copy(side).multiplyScalar(1.25 * s); g.rotation.y = toCam; root.add(g);
    const r = c.M(new TH.TorusGeometry(.78, .09, 14, 60), c.std(col, { emissive: col, emissiveIntensity: .8, metalness: .5, roughness: .25 })); g.add(r);
    const dT = c.tex(128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
    const d = c.M(new TH.CircleGeometry(.74, 40), c.glo(col, { map: dT, opacity: .55 })); g.add(d); const dk = c.M(new TH.CircleGeometry(.72, 40), c.keep(new TH.MeshBasicMaterial({ color: '#160b2a', transparent: true, opacity: .8 }))); dk.position.z = -.02; g.add(dk); const r2 = c.M(new TH.TorusGeometry(.95, .025, 6, 60), c.glo(col)); g.add(r2);
    g.scale.setScalar(.01); g.userData = { r, d, r2 }; return g; };
  const G2 = [mk(cols[0], -1), mk(cols[1], 1)];
  const orb = (col) => { const o = new TH.Group(); const core = c.M(new TH.SphereGeometry(.3, 24, 16), c.std(col, { emissive: col, emissiveIntensity: .55, roughness: .15, metalness: .2 })); o.add(core); const h = c.spr(col, 1.1); h.material.opacity = .7; o.add(h); root.add(o); return o; };
  const O = [orb(cols[1]), orb(cols[0])]; O.forEach((o, k) => { o.position.copy(G2[k].position); o.scale.setScalar(.01); });
  c.on((t, dt) => G2.forEach((g, k) => { g.userData.r2.rotation.z += dt * (k ? -2 : 2); g.userData.d.rotation.z += dt; g.userData.r.scale.setScalar(1 + Math.sin(t * 5 + k * 3) * .03); }));
  SND.whoosh(0, 1); await c.tw(560, (e) => { G2.forEach(g => g.scale.setScalar(Math.max(.01, eBack(e)))); O.forEach(o => o.scale.setScalar(Math.max(.01, eBack(e)))); }, (k) => k);
  const trail = (o, col) => { const s2 = c.spr(col, .5); s2.position.copy(o.position); root.add(s2); c.tw(380, (e) => { s2.material.opacity = 1 - e; s2.scale.setScalar(.5 * (1 - e * .7)); }).then(() => root.remove(s2)); };
  for (let rep = 0; rep < 2; rep++) { SND.zap(); tone(523 + rep * 130, 0, .3, 'triangle', .05, 1046 + rep * 260); const a = O.map(o => o.position.clone()), b = [a[1], a[0]]; let lt = 0;
    await c.tw(640, (e) => { O.forEach((o, k) => { o.position.lerpVectors(a[k], b[k], e); o.position.y += Math.sin(e * Math.PI) * (k ? 1.1 : -.7); o.position.addScaledVector(c.dir, Math.sin(e * Math.PI) * .6 * (k ? 1 : -1)); }); if (e - lt > .06) { lt = e; O.forEach((o, k) => trail(o, cols[1 - k])); } }, eIO);
    G2.forEach(g => c.shock(g, '#ffffff')); SND.clink(); if (!rep) c.caption(); await c.wait(220); }
  // los portales giran y se juntan en un destello
  SND.swirl(); const p0 = G2.map(g => g.position.clone()); await c.tw(600, (e) => { G2.forEach((g, k) => { g.position.lerpVectors(p0[k], new TH.Vector3(0, .1, 0), e * e); g.rotation.z = e * 6 * (k ? 1 : -1); }); O.forEach(o => o.scale.setScalar(1 - e)); }, (k) => k);
  J().flash && J().flash(120, '#fff3e0'); G2.forEach(g => c.shock(g, '#ffffff')); await c.wait(700); } };

// Sello de goshuin (hanko): un sello lacado baja girando, golpea el washi con tinta roja y el papel se levanta con tu sello
A.hanko = { col: '#ff9a8a', cam: { R: 5.2, H: 2.4 }, async run(c, p) { const { TH, root, st } = c, toCam = Math.atan2(c.dir.x, c.dir.z), base = new TH.Group(); base.rotation.y = toCam; root.add(base);
  const tray = c.M(new TH.BoxGeometry(2.5, .16, 2.1), c.std('#2a0d0b', { roughness: .25, metalness: .3 })); tray.position.y = -1.1; base.add(tray);
  const trim = c.M(new TH.BoxGeometry(2.6, .06, 2.2), c.std('#c9a13a', { roughness: .3, metalness: .7 })); trim.position.y = -1.2; base.add(trim);
  const washi = c.tex(256, 256, (g) => { g.fillStyle = '#f7f0de'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 140; k++) { g.strokeStyle = `rgba(160,130,80,${rnd(.04, .12)})`; g.lineWidth = rnd(.5, 1.5); g.beginPath(); const x = rnd(0, 256), y = rnd(0, 256), a = rnd(0, 6); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14 + rnd(-6, 6), x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); }
    g.strokeStyle = '#b8312a'; g.lineWidth = 4; g.strokeRect(14, 14, 228, 228); g.lineWidth = 1.5; g.strokeRect(22, 22, 212, 212); });
  const paper = new TH.Group(); paper.position.y = -1.0; base.add(paper); const sheet = c.M(new TH.PlaneGeometry(1.9, 1.9), c.std('#ffffff', { map: washi, roughness: .85 })); sheet.rotation.x = -Math.PI / 2; paper.add(sheet);
  // sello con la inicial del jugador (es «tu» sello) y su color de jugador en el borde
  const ini = (p.name || '?').trim().charAt(0).toUpperCase(), pc = (Z().COLS || [])[c.i] || '#c0302a';
  const sealT = c.tex(256, 256, (g) => { g.translate(128, 128); g.fillStyle = '#c8241c'; g.strokeStyle = '#c8241c'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.stroke();
    g.font = '900 120px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ini, 0, -10); g.font = '900 40px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; g.fillText('之印', 0, 62);
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(0,0,0,${rnd(.2, .9)})`; g.beginPath(); g.arc(rnd(-120, 120), rnd(-120, 120), rnd(.6, 2.6), 0, 7); g.fill(); } });
  const mark = c.M(new TH.PlaneGeometry(1.3, 1.3), c.keep(new TH.MeshBasicMaterial({ map: sealT, transparent: true, opacity: 0, depthWrite: false }))); mark.rotation.x = -Math.PI / 2; mark.position.y = .005; paper.add(mark);
  // el hanko: mango lacado negro con banda dorada y cara de sello bermellón
  const hk = new TH.Group(); hk.position.y = 2.6; base.add(hk);
  const body = c.M(new TH.CylinderGeometry(.3, .33, 1.3, 32), c.std('#151515', { roughness: .18, metalness: .25 })); body.position.y = .75; hk.add(body);
  const cap = c.M(new TH.SphereGeometry(.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), c.std('#151515', { roughness: .18, metalness: .25 })); cap.position.y = 1.4; hk.add(cap);
  const band = c.M(new TH.TorusGeometry(.32, .04, 10, 36), c.std('#d9ac3c', { roughness: .25, metalness: .8 })); band.rotation.x = Math.PI / 2; band.position.y = 1.15; hk.add(band); const band2 = band.clone(); band2.position.y = .3; hk.add(band2);
  const dot = c.M(new TH.SphereGeometry(.07, 12, 8), c.std(pc, { emissive: pc, emissiveIntensity: .4 })); dot.position.set(0, 1.12, .3); hk.add(dot);
  const face = c.M(new TH.CylinderGeometry(.36, .36, .14, 32), c.std('#c8241c', { roughness: .5 })); face.position.y = .07; hk.add(face);
  // baja girando
  SND.whoosh(0, 0); await c.tw(900, (e) => { hk.position.y = 2.6 - 1.7 * e; hk.rotation.y = (1 - e) * 7; hk.rotation.z = Math.sin(e * Math.PI) * .25; }, eOut);
  tone(392, 0, .4, 'triangle', .05, 330); await c.tw(320, (e) => { hk.position.y = .9 + e * .35; }, eOut); await c.wait(140);
  // ¡golpe!
  await c.tw(110, (e) => { hk.position.y = 1.25 - 2.25 * e; }, eIn); hk.position.y = -.99;
  SND.thud(); noise(0, .2, .2, 300); J().shake && J().shake(.2, 220); J().flash && J().flash(100, '#fff0e8'); c.shock({ position: root.localToWorld(new TH.Vector3(0, -.95, 0)) }, '#ff4a3a', 3.2);
  const at = wpos(paper); st.burst(at, ['#c8241c', '#ff5a4a', '#ffd0c8'], 22, { spd: 4, size: .3, life: 500, g: 12 });
  c.tw(200, (e) => hk.scale.set(1 + .15 * Math.sin(e * Math.PI), 1 - .2 * Math.sin(e * Math.PI), 1 + .15 * Math.sin(e * Math.PI))); mark.material.opacity = 1; mark.scale.setScalar(1.15); c.tw(260, (e) => mark.scale.setScalar(1.15 - .15 * e), eOut);
  await c.wait(380);
  await c.tw(520, (e) => { hk.position.y = -.99 + e * 3.4; hk.rotation.y = e * 3; }, eIn); hk.visible = false;
  c.caption(); bell(1047, 0, .6, .05); bell(1568, .12, .7, .045);
  // el papel se levanta y te muestra tu sello
  await c.tw(800, (e) => { paper.position.y = -1.0 + e * 1.15; paper.rotation.x = e * 1.15; paper.position.z = e * .3; }, eBack);
  c.on((t) => { paper.rotation.z = Math.sin(t * 2) * .04; paper.position.y = .15 + Math.sin(t * 2.6) * .04; });
  await c.wait(1100); } };

// Portal del monje: un torii bermellón crece del piso, suena el gong, y entre sus pilares se abre una luz dorada con 御朱印
A.sello = { col: '#ffd36b', cam: { R: 6.6, H: .2 }, async run(c) { const { TH, root } = c, toCam = Math.atan2(c.dir.x, c.dir.z), tor = new TH.Group(); tor.rotation.y = toCam; tor.position.y = -1.35; root.add(tor);
  const ver = c.std('#d8322a', { roughness: .45 }), blk = c.std('#1d1a18', { roughness: .35, metalness: .2 }), gold = c.std('#d9ac3c', { metalness: .8, roughness: .25 });
  [-1, 1].forEach(s => { const p = c.M(new TH.CylinderGeometry(.11, .14, 2.45, 20), ver); p.position.set(.88 * s, 1.22, 0); tor.add(p); const b = c.M(new TH.CylinderGeometry(.17, .18, .26, 20), blk); b.position.set(.88 * s, .13, 0); tor.add(b); });
  const nuki = c.M(new TH.BoxGeometry(2.4, .13, .12), ver); nuki.position.y = 1.85; tor.add(nuki);
  const shimaki = c.M(new TH.BoxGeometry(2.9, .16, .22), ver); shimaki.position.y = 2.38; tor.add(shimaki);
  const kasagi = c.M(new TH.BoxGeometry(3.05, .12, .28), blk); kasagi.position.y = 2.52; tor.add(kasagi);
  [-1, 1].forEach(s => { const tip = c.M(new TH.BoxGeometry(.4, .12, .28), blk); tip.position.set(1.62 * s, 2.58, 0); tip.rotation.z = .28 * s; tor.add(tip); });
  const plaqT = c.tex(64, 128, (g) => { g.fillStyle = '#1d1a18'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#d9ac3c'; g.lineWidth = 4; g.strokeRect(4, 4, 56, 120); g.fillStyle = '#ffd36b'; g.font = '900 40px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('寺', 32, 44); g.fillText('門', 32, 90); });
  const plaq = c.M(new TH.BoxGeometry(.32, .52, .06), [blk, blk, blk, blk, c.std('#ffffff', { map: plaqT }), blk]); plaq.position.set(0, 2.12, .07); tor.add(plaq);
  const gT = c.tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 70, 4, 64, 70, 70); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,230,150,.85)'); gr.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const portal = c.M(new TH.PlaneGeometry(1.66, 1.7), c.glo('#ffd36b', { map: gT, opacity: 0 })); portal.position.set(0, 1.0, 0); tor.add(portal);
  const rays = []; for (let k = 0; k < 7; k++) { const r = c.M(new TH.PlaneGeometry(.12, 3.2), c.glo('#fff0b0', { opacity: 0 })); r.position.set(0, 1.0, -.05); r.rotation.z = k / 7 * Math.PI; tor.add(r); rays.push(r); }
  const kanji = c.goldTxt('御朱印', .1, '900 190px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif', 3); kanji.visible = false; root.add(kanji);
  // crece desde el piso con temblor
  tor.scale.set(1, .01, 1); SND.thud(); noise(0, .9, .15, 160); J().shake && J().shake(.12, 700); c.dust({ position: root.localToWorld(new TH.Vector3(0, -1.35, 0)) });
  await c.tw(900, (e) => { tor.scale.set(.82, .82 * Math.max(.01, eBack(e)), .82); }, (k) => k);
  await c.wait(150); SND.gong(); J().flash && J().flash(150, '#fff6d8'); c.caption();
  // se abre la luz del templo
  let glow = 0; c.on((t, dt) => { portal.material.opacity = glow * (.85 + Math.sin(t * 5) * .1); rays.forEach((r, k) => { r.rotation.z += dt * .4; r.material.opacity = glow * .25 * (.6 + .4 * Math.sin(t * 3 + k)); }); });
  await c.tw(700, (e) => { glow = e; }, eOut);
  kanji.visible = true; kanji.position.set(0, -.5, 0).addScaledVector(c.dir, .3); SND.rise(); c.tw(500, (e) => { kanji.scale.set(1.8 * eBack(e), .6 * eBack(e), 1); });
  c.on((t) => { kanji.position.y = -.5 + Math.sin(t * 2.6) * .05; });
  await c.wait(1300); } };

// ---------- director de la cinemática ----------
const O = G.FZ_OBJ = { A }, DEAD = new Promise(() => { });
O.show = async (i, k) => { const s = S(), it = G.FZ_ITEMS[k], def = A[k]; if (!s || !s.st || !it || !def) return false;
  const st = s.st, p = s.pl[i], o = p.obj, C = Z(), TH = T(); if (!o) return false;
  const kt = kit(st), root = new TH.Group(); let skip = false, skipR; const skipP = new Promise(r => { skipR = r; });
  const hid = s.pl.filter((q, j) => j !== i && q.obj && q.obj.visible).map(q => q.obj); hid.forEach(x => { x.visible = false; });
  // barras de cine + rótulo; tocar salta
  const ov = document.getElementById('fzov') || document.body, ui = document.createElement('div'); ui.className = 'fzo-cine'; ui.innerHTML = `<i class="fzo-bar t"></i><i class="fzo-bar b"></i><div class="fzo-cap"><span class="fzo-kan">${KAN[k] || ''}</span><div><em>${esc(p.name)} consiguió</em><b>${esc(it.n)}</b><small>${esc(it.d)}</small></div></div><div class="fzo-skip">Toca para seguir</div>`; ov.appendChild(ui);
  ui.addEventListener('pointerdown', () => { skip = true; skipR(); });
  requestAnimationFrame(() => ui.classList.add('on'));
  // dónde ocurre: frente al personaje, del lado de la cámara
  const h = o.userData.h || 1.3, dir = st.camP.clone().sub(o.position).setY(0); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize(); const side = new TH.Vector3(dir.z, 0, -dir.x);
  root.position.copy(o.position).addScaledVector(dir, 2.1); root.position.y += h * .9 + 1.4; st.s.add(root);
  const cam = Object.assign({ R: 6.3, H: -.35 }, def.cam || {}), port = st.portrait ? 1.4 : 1, a0 = -.55, a1 = .35, T0 = performance.now(), DUR = 5200, camAt = st.camAt.clone();
  const savedLast = st._last; let camOn = true;
  // escenario propio de la película: se ocultan el tablero y los adornos (las luces se quedan: quitar luces recompila todo)
  // y se pone un cielo de estudio con el color del objeto, así nada tapa el objeto
  J().flash && J().flash(220, '#ffffff'); const hidB = []; st.s.children.forEach(x => { if (x !== root && !x.isLight && x.visible) { x.visible = false; hidB.push(x); } });
  const skyT = kt.tex(16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#070a1f'); gr.addColorStop(.38, '#1b1440'); gr.addColorStop(.5, def.col); gr.addColorStop(.56, '#2a1838'); gr.addColorStop(1, '#05040c'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); });
  const sky = kt.M(new TH.SphereGeometry(40, 32, 16), kt.keep(new TH.MeshBasicMaterial({ map: skyT, side: 1, depthWrite: false, fog: false }))); sky.renderOrder = -10; root.add(sky);
  const halo = kt.spr(def.col, 26); halo.material.opacity = .35; halo.material.fog = false; halo.position.copy(dir).multiplyScalar(-14); root.add(halo);
  const starsS = []; for (let k = 0; k < 60; k++) { const sp = kt.spr(k % 4 ? '#ffffff' : def.col, rnd(.08, .22)); sp.material.fog = false; const a = rnd(0, Math.PI * 2), b = rnd(-.2, .9); sp.position.set(Math.cos(a) * Math.cos(b) * 22, Math.sin(b) * 22, Math.sin(a) * Math.cos(b) * 22); sp.userData.tw = rnd(0, 7); root.add(sp); starsS.push(sp); }
  kt.on((t) => starsS.forEach(sp => { sp.material.opacity = .45 + .55 * Math.abs(Math.sin(t * 1.5 + sp.userData.tw)); }));
  const unBoard = () => { if (!hidB.length) return; hidB.forEach(x => { x.visible = true; }); hidB.length = 0; sky.visible = false; halo.visible = false; starsS.forEach(sp => { sp.visible = false; }); };
  const camF = kt.on(() => { if (!camOn) return; const q = Math.min(1, (performance.now() - T0) / DUR), a = a0 + (a1 - a0) * eIO(q), R = cam.R * port * (1 - .08 * q);
    const v = dir.clone().applyAxisAngle(new TH.Vector3(0, 1, 0), a); st.camT.copy(root.position).addScaledVector(v, R); st.camT.y += cam.H * port + .3; camAt.lerp(root.position.clone().setY(root.position.y + .1), .12); st.camAt.copy(camAt); });
  try { C.faceTo ? C.faceTo(o, st.camT.x, st.camT.z, 300) : null; } catch (e) { }
  const sc = stageFx(Object.assign({ root, dir, col: def.col }, kt));
  let capOn = false;
  const c = Object.assign({}, kt, { st, root, dir, side, i, s,
    // al saltar, la película se detiene ahí (promesa que nunca termina) y pasa directo al final
    tw: (ms, fn, e) => skip ? DEAD : st.tween(ms, fn, e || ((x) => x)).then(v => skip ? DEAD : v),
    wait: (ms) => skip ? DEAD : Promise.race([new Promise(r => setTimeout(r, ms)), skipP]).then(() => skip ? DEAD : 0),
    caption: () => { if (capOn) return; capOn = true; ui.classList.add('cap'); },
    shock: (obj, col = '#ffffff', size = 2.4) => { J().shock && J().shock(obj.getWorldPosition ? wpos(obj) : obj.position.clone(), col, size, 380); },
    dust: (obj) => { J().dust && J().dust(obj.getWorldPosition ? wpos(obj).setY(wpos(obj).y - .4) : obj.position.clone(), 8, '#fff4d6'); },
    squash: (m, s0 = 1, amp = 1) => skip ? DEAD : st.tween(480, (q) => { const e = Math.cos(q * Math.PI * 3.5) * Math.pow(1 - q, 1.6) * amp; m.scale.set(s0 * (1 + .3 * e), s0 * (1 - .36 * e), s0 * (1 + .3 * e)); }).then(() => m.scale.setScalar(s0)) });
  try {
    J().voice && J().voice(i, 'oh'); C.act(o, 'cheer', 1.2);
    await Promise.race([def.run(c, p).catch(e => console.warn('obj ' + k, e)), skipP]);
    c.caption(); if (skip) await new Promise(r => setTimeout(r, 120));
    // final: el objeto se encoge y vuela al personaje
    sc.out(); camOn = false; J().flash && J().flash(200, '#ffffff'); unBoard(); hid.forEach(x => { x.visible = true; }); const chest = o.position.clone(); chest.y += h * .75; st.look(chest.clone().setY(chest.y + .4), 6.2, 2.2); SND.whoosh(0, 1);
    const p0 = root.position.clone(), s0 = root.scale.x; let lt = 0;
    await st.tween(skip ? 380 : 620, (e) => { root.position.lerpVectors(p0, chest, e); root.position.y += Math.sin(e * Math.PI) * 1.4; root.scale.setScalar(s0 * (1 - e * .92)); root.rotation.y = e * 6;
      if (e - lt > .08) { lt = e; st.burst(root.position.clone(), ['#ffe27a', '#ffffff'], 3, { spd: .6, size: .35, life: 380, g: 0 }); } }, eIn);
    root.visible = false; J().shock && J().shock(chest, '#ffe27a', 3.4, 450); J().stars && J().stars(chest, 12, ['#ffd45a', '#ffffff', def.col]); st.confetti && st.confetti(chest.clone().setY(chest.y + 1.6), 40);
    SND.fanfare(); J().voice && J().voice(i, 'yay'); C.act(o, 'cheer', 1.8); o.userData.hitK = 1;
    await new Promise(r => setTimeout(r, skip ? 500 : 1100));
  } finally {
    ui.classList.remove('on'); ui.classList.add('off'); setTimeout(() => ui.remove(), 400);
    kt.off(camF); unBoard(); st.s.remove(root); kt.free(); hid.forEach(x => { x.visible = true; });
    try { if (G._fzA) G._fzA().focus(i); else if (savedLast) st.look(...savedLast); } catch (e) { }
  }
  return true; };
// modelo 3D quieto (con su animación en reposo) para mostrarlo en otra escena: { obj, tick(t, dt), dispose() }
// obj está centrado en el origen y mira hacia +z (pon tu cámara en +z). No trae luces: tu escena debe tener luz.
O.model = (k) => { const def = A[k], TH = T(); if (!def || !TH || !Z()) return null; const C = Z(), cam = new TH.PerspectiveCamera(40, 1, .1, 100); cam.position.set(0, 0, 10);
  const fst = { upd: [], glow: C.glowTex ? C.glowTex() : null, cam, burst() { }, tween: () => Promise.resolve() }, kt = kit(fst), root = new TH.Group(); if (fst.glow) kt.keep(fst.glow);
  const dir = new TH.Vector3(0, 0, 1), side = new TH.Vector3(1, 0, 0), now = () => Promise.resolve();
  const c = Object.assign({}, kt, { st: fst, root, dir, side, i: 0, s: null, tw: (ms, fn, e) => { fn(1, 1); return Promise.resolve(); }, wait: now, caption() { }, shock() { }, dust() { }, squash: (m, s0 = 1) => { m.scale.setScalar(s0); return Promise.resolve(); } });
  MUTE++; Promise.resolve().then(() => def.run(c, { name: '印' })).catch(e => console.warn('modelo ' + k, e)).finally(() => { MUTE--; });
  return { obj: root, tick: (t, dt) => fst.upd.slice().forEach(f => { try { f(t, dt); } catch (e) { } }), dispose: () => { root.parent && root.parent.remove(root); kt.free(); } }; };
// prueba: G._fzObjTest('dado2') en un tablero abierto
G._fzObjTest = (k, i = 0) => O.show(i, k);
})();
