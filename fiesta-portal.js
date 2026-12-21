// Kotodama: portales cinematográficos en el tablero de la Fiesta (pedido de Mario, 2026-12-17)
// Se abre un portal bajo el personaje, la cámara se acerca, el personaje gira, se recoge sin deformarse y entra en el vórtice,
// sale disparado como una estrella fugaz que la cámara sigue por el cielo, y en el destino se abre otro portal del que salta.
// Lo usan el Portal sorpresa, el Portal del monje y el Portal de cambio (los dos jugadores viajan a la vez y se cruzan).
(function () {
const G = K.games = K.games || {};
const Z = () => G.FZK, T = () => window.THREE, S = () => G._fz && G._fz();
const rnd = (a, b) => a + Math.random() * (b - a);
const eIn = (t) => t * t * t, eIO = (t) => t * t * (3 - 2 * t);
const eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const CA = '#9b6bff', CB = '#3dd6ff', CW = '#ffffff';

// ---------- texturas (dibujadas una vez) ----------
const tx = {};
const spiralTex = () => tx.sp || (tx.sp = Z().canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(200,240,255,.95)'); gr.addColorStop(.55, 'rgba(150,110,255,.55)'); gr.addColorStop(1, 'rgba(60,20,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.translate(128, 128); g.lineCap = 'round';
  for (let a = 0; a < 6; a++) { g.save(); g.rotate(a * Math.PI / 3); g.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 60, r = 8 + t * 116, th = t * 4.2; const x = Math.cos(th) * r, y = Math.sin(th) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.strokeStyle = a % 2 ? 'rgba(120,230,255,.9)' : 'rgba(255,255,255,.85)'; g.lineWidth = a % 2 ? 7 : 4; g.stroke(); g.restore(); } }));
// aro de símbolos (trazos geométricos, sin letras ni emojis)
const runeTex = () => tx.ru || (tx.ru = Z().canvasTex(512, 512, (g) => {
  g.translate(256, 256); g.strokeStyle = '#fff'; g.lineCap = 'round';
  g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 240, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke();
  for (let k = 0; k < 24; k++) { g.save(); g.rotate(k / 24 * Math.PI * 2); g.translate(0, -218); g.lineWidth = 4; g.beginPath();
    const m = k % 4; if (m === 0) { g.moveTo(-8, -9); g.lineTo(0, 9); g.lineTo(8, -9); } else if (m === 1) { g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(0, -9); g.lineTo(0, 9); } else if (m === 2) { g.arc(0, 0, 8, 0, 7); } else { g.moveTo(-9, -8); g.lineTo(9, -8); g.moveTo(-5, 0); g.lineTo(5, 0); g.moveTo(-9, 8); g.lineTo(9, 8); }
    g.stroke(); g.restore(); }
  for (let k = 0; k < 8; k++) { g.save(); g.rotate(k / 8 * Math.PI * 2); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -190); g.stroke(); g.restore(); } }));
const pillarTex = () => tx.pi || (tx.pi = Z().canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 18 + Math.random() * 40); } }));
const add = (TH) => ({ transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide });

// ---------- sonido sintetizado ----------
const tone = (...a) => { if (Z() && Z().ac()) Z().tone(...a); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const snd = {
  open: () => { tone(110, 0, 1.1, 'sawtooth', .025, 330); tone(220, 0, 1.1, 'sine', .06, 660); noise(0, .9, .05, 900); [0, 3, 7, 10].forEach((s, k) => tone(523 * Math.pow(2, s / 12), .15 + k * .1, .5, 'sine', .035)); },
  suck: () => { tone(880, 0, .45, 'sine', .08, 90); tone(1320, 0, .35, 'triangle', .03, 160); noise(0, .4, .09, 2200); },
  zoom: () => { tone(300, 0, .9, 'sine', .05, 1400); tone(600, 0, .9, 'triangle', .02, 2600); noise(0, .9, .04, 3000); },
  pop: () => { tone(160, 0, .25, 'sine', .14, 520); [0, 4, 7, 12, 16].forEach((s, k) => tone(784 * Math.pow(2, s / 12), .04 + k * .05, .45, 'sine', .045)); noise(0, .12, .08, 1400); }
};

// ---------- piezas del portal ----------
// abre un portal en «at» (posición del suelo de la casilla). Devuelve { g, close() }
const portal = (st, at, big = 1) => {
  const TH = T(), g = new TH.Group(); g.position.copy(at); g.position.y += .26; st.s.add(g);
  const disk = new TH.Mesh(new TH.CircleGeometry(1.25, 48), new TH.MeshBasicMaterial(Object.assign({ map: spiralTex(), color: 0xb08cff, opacity: .85 }, add(TH)))); disk.rotation.x = -Math.PI / 2; g.add(disk);
  const disk2 = new TH.Mesh(new TH.CircleGeometry(1.0, 48), new TH.MeshBasicMaterial(Object.assign({ map: spiralTex(), color: 0x4fc8ff, opacity: .55 }, add(TH)))); disk2.rotation.x = -Math.PI / 2; disk2.position.y = .02; g.add(disk2);
  const rune = new TH.Mesh(new TH.PlaneGeometry(3.6, 3.6), new TH.MeshBasicMaterial(Object.assign({ map: runeTex(), color: 0xb894ff }, add(TH)))); rune.rotation.x = -Math.PI / 2; rune.position.y = .04; g.add(rune);
  const ring = new TH.Mesh(new TH.TorusGeometry(1.32, .07, 8, 64), new TH.MeshBasicMaterial(Object.assign({ color: 0xc7f4ff }, add(TH)))); ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
  const pil = new TH.Mesh(new TH.CylinderGeometry(1.05, 1.25, 7, 32, 1, true), new TH.MeshBasicMaterial(Object.assign({ map: pillarTex(), color: 0xa98bff, opacity: 0 }, add(TH)))); pil.position.y = 3.5; g.add(pil);
  const light = null; // sin luz nueva: agregar una luz obliga a recompilar TODOS los materiales del tablero (en iPad congelaba el portal y podía tumbar la tarjeta gráfica)
  const motes = []; for (let k = 0; k < 26; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: k % 3 ? CB : CA, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); sp.userData = { a: rnd(0, 6.3), r: rnd(.5, 1.3), y: rnd(0, 4), v: rnd(1.2, 2.6), s: rnd(.15, .35) }; sp.scale.setScalar(.01); g.add(sp); motes.push(sp); }
  let open = 0, dead = 0, pil1 = 0; const t0 = performance.now();
  const f = (t, dt) => { if (dead) return; const tt = (performance.now() - t0) / 1000;
    disk.rotation.z -= dt * 3.2; disk2.rotation.z += dt * 5; rune.rotation.z += dt * .7; ring.scale.setScalar(1 + Math.sin(tt * 9) * .03);
    const sc = open * big; disk.scale.setScalar(Math.max(.001, sc)); disk2.scale.setScalar(Math.max(.001, sc * (1 + Math.sin(tt * 6) * .06))); rune.scale.setScalar(Math.max(.001, sc * (.9 + open * .1))); ring.scale.multiplyScalar(Math.max(.001, sc));
    rune.material.opacity = open * .9; ring.material.opacity = open; pil.material.opacity = pil1 * open * .22; pil.scale.set(Math.max(.001, sc), .2 + pil1 * .8, Math.max(.001, sc)); pil.position.y = 3.5 * (.2 + pil1 * .8); pil.rotation.y += dt * 1.5;
    if (light) light.intensity = open * (6 + pil1 * 18);
    motes.forEach(m => { const u = m.userData; u.y += u.v * dt; u.a += dt * 2.4; if (u.y > 5) u.y = 0; const r = u.r * sc * (1 - u.y / 7); m.position.set(Math.cos(u.a) * r, u.y, Math.sin(u.a) * r); m.scale.setScalar(u.s * open * (1 - u.y / 5.5)); }); };
  st.upd.push(f);
  const me = {
    g, grow: (ms = 520) => st.tween(ms, (k) => { open = eBack(k); }, (x) => x),
    beam: (v, ms = 300) => { const a = pil1; return st.tween(ms, (k) => { pil1 = a + (v - a) * k; }, (x) => x); },
    close: async (ms = 420) => { await st.tween(ms, (k) => { open = 1 - eIn(k); }, (x) => x); dead = 1; const j = st.upd.indexOf(f); if (j >= 0) st.upd.splice(j, 1); st.s.remove(g); g.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); }
  };
  return me;
};

// estela de la estrella fugaz (sprites que se apagan)
const trail = (st, at, col) => { const TH = T(), sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })), s0 = rnd(.5, .9), t0 = performance.now(), v = new TH.Vector3(rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6));
  sp.position.copy(at); sp.scale.setScalar(s0); st.s.add(sp); st.fx.push({ obj: sp, upd: (now, dt) => { const k = (now - t0) / 520; sp.position.addScaledVector(v, dt); sp.scale.setScalar(s0 * (1 - k)); sp.material.opacity = 1 - k; return k < 1; } }); };
const comet = (st) => { const TH = T(), g = new TH.Group(); const core = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: CW, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); core.scale.setScalar(1.4); g.add(core);
  const halo = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: CA, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .8 })); halo.scale.setScalar(3.2); g.add(halo); st.s.add(g); return g; };
const kill = (st, o) => { st.s.remove(o); o.traverse(c => { c.material && c.material.dispose(); }); };

// ---------- la secuencia ----------
// A = { S, placeAll, focus, sfx, act }. moves = [{ i, to }] (uno o dos jugadores; con dos, se cruzan en el aire)
const warp = async (A, moves) => {
  const s = A.S, st = s.st, TH = T(), J = G.FZ_JUICE || {}, cam0 = st.pace;
  const pls = moves.map(m => s.pl[m.i]); const objs = pls.map(p => p.obj);
  const src = objs.map(o => o.position.clone());
  const escalas = objs.map(o => o.scale.clone());
  const calma = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const vuelta = calma ? 0 : Math.PI * 2;
  const glide = (pos, at, ms) => { const a0 = st.camAt.clone(), p0 = st.camP.clone(); return st.tween(ms, (k) => { st.camAt.lerpVectors(a0, at, k); st.camP.lerpVectors(p0, pos, k); st.camT.copy(st.camP); }, eIO); };
  // dirección de cámara actual (para acercar sin cambiar de lado)
  const dir = new TH.Vector3(st.camP.x - st.camAt.x, 0, st.camP.z - st.camAt.z); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize();
  const mid0 = src[0]; // la cámara acompaña siempre a quien usa el portal (en el cambio, el otro viaja a la vez fuera de cuadro)

  // 1) se abre el portal: la cámara baja y se acerca, el personaje mira hacia abajo, sorprendido
  const P0 = src.map(p => portal(st, p)); snd.open();
  if (!calma) glide(mid0.clone().addScaledVector(dir, 5.4).add(new TH.Vector3(0, 2.6, 0)), mid0.clone().add(new TH.Vector3(0, 1.1, 0)), 700);
  objs.forEach((o, k) => { o.userData.gaze = -1; if (A.act) A.act(o, 'cheer', 1); J.voice && J.voice(moves[k].i, 'oh'); });
  await Promise.all(P0.map(p => p.grow(560))); P0.forEach(p => p.beam(1, 380));
  // Una vuelta continua entre la anticipación y la desaparición. El ángulo
  // depende del tiempo normalizado, no del número de fotogramas del aparato.
  const rot0 = objs.map(o => o.rotation.y);
  await st.tween(900, k => objs.forEach((o, j) => {
    o.rotation.y = rot0[j] + vuelta * eIO(900*k / 1230);
    o.position.y = src[j].y + (calma ? .1 : .48) * eIO(k);
  }), x => x);
  // La energía se concentra hacia el centro. Conservar las proporciones
  // del personaje, incluso si el contenedor ya tenía una escala propia.
  snd.suck();
  await st.tween(330, k => objs.forEach((o, j) => {
    o.rotation.y = rot0[j] + vuelta * eIO((900 + 330*k) / 1230);
    const e = eIO(k*k*k);
    o.scale.copy(escalas[j]).multiplyScalar(1 - .96 * e);
    o.position.y = src[j].y + (calma ? .1 : .48) * (1 - e) + .29*e;
  }), x => x);
  objs.forEach((o, j) => {
    o.visible = false; o.scale.copy(escalas[j]); o.rotation.y = rot0[j]; o.userData.gaze = 0;
  });
  src.forEach(p => { const at = p.clone().setY(p.y + 1); J.shock && J.shock(at, CW, 4.2, 420); J.shock && J.shock(at, CB, 2.8, 360); st.burst(at, [CA, CB, CW], 30, { spd: 6, size: .5, up: 1.6, g: 2 }); });
  !calma && J.flash && J.flash(180, '#e6dcff');
  P0.forEach(p => p.beam(0, 260)); setTimeout(() => P0.forEach(p => p.close(420)), 200);

  // destino: colocar ya (oculto) para saber dónde aparecerá
  moves.forEach((m, k) => { pls[k].pos = m.to; pls[k].hist = []; });
  A.placeAll(); objs.forEach(o => { o.visible = false; });
  const dst = objs.map(o => o.position.clone());

  // 4) estrella fugaz por el cielo; la cámara la sigue
  snd.zoom();
  const C = moves.map(() => comet(st)); const cps = moves.map((m, k) => { const a = src[k], b = dst[k], d = a.distanceTo(b); return { a: a.clone().setY(a.y + 1), b: b.clone().setY(b.y + 1), c: a.clone().lerp(b, .5).setY(Math.max(a.y, b.y) + 5 + d * .3) }; });
  const bez = (q, t) => { const u = 1 - t; return new TH.Vector3(u * u * q.a.x + 2 * u * t * q.c.x + t * t * q.b.x, u * u * q.a.y + 2 * u * t * q.c.y + t * t * q.b.y, u * u * q.a.z + 2 * u * t * q.c.z + t * t * q.b.z); };
  const far = cps[0].a.distanceTo(cps[0].b), flyMs = Math.min(1700, 950 + far * 22);
  const P1 = dst.map(p => portal(st, p)); P1.forEach(p => p.grow(flyMs * .6));
  const camA0 = st.camAt.clone(), camP0 = st.camP.clone();
  const pausa = dst[0].clone().sub(src[0]);
  let tr = -1;
  await st.tween(flyMs, (k) => {
    const pos = cps.map(q => bez(q, eIO(k))); C.forEach((c, j) => c.position.copy(pos[j]));
    // Limitar la emisión por segundo también en pantallas de 120 Hz.
    const paso = Math.floor(k * flyMs * .036);
    if (!calma && paso !== tr) {
      tr = paso;
      pos.forEach((p, j) => { trail(st, p, j ? CB : CA); if (tr % 3 === 0) trail(st, p, CW); });
    }
    if (calma) {
      st.camAt.copy(camA0).addScaledVector(pausa, eIO(k));
      st.camP.copy(camP0).addScaledVector(pausa, eIO(k));
    } else {
      const m = pos[0];
      const want = m.clone().addScaledVector(dir, 6.5 + far*.14);
      want.y += 3.6 + far*.1;
      st.camAt.lerpVectors(camA0, m, eIO(Math.min(1,k*2)));
      st.camP.lerpVectors(camP0, want, eIO(Math.min(1,k*1.8)));
    }
    st.camT.copy(st.camP);
  }, (x) => x);
  // 5) la estrella se clava en el portal de destino: luz, onda y sale el personaje de un salto
  P1.forEach(p => p.beam(1, 200));
  C.forEach(c => kill(st, c));
  const dmid = dst[0], dn = 1;
  if (!calma) glide(dmid.clone().addScaledVector(dir, 6.2 * dn).add(new TH.Vector3(0, 3 * dn, 0)), dmid.clone().add(new TH.Vector3(0, 1.2, 0)), 500);
  dst.forEach(p => { const at = p.clone().setY(p.y + 1); J.shock && J.shock(at, CW, 5, 460); J.shock && J.shock(at, CA, 3.2, 400); st.burst(at, [CA, CB, CW, '#ffd45a'], 36, { spd: 7, size: .55, up: 1.8, g: 5 }); });
  if (!calma) {
    J.flash && J.flash(140, '#fff4e9');
    J.shake && J.shake(.085, 200);
  }
  snd.pop();
  objs.forEach((o,j) => { o.visible = true; o.scale.copy(escalas[j]).multiplyScalar(.04); });
  await st.tween(560, k => objs.forEach((o, j) => {
    const e = eIO(Math.min(1, k * 1.7));
    o.scale.copy(escalas[j]).multiplyScalar(.04 + .96 * e);
    const salto = calma ? 0 : 4.6 * k * (1-k);
    o.position.y = dst[j].y + .29 * (1-e) + salto;
    o.rotation.y = rot0[j] - vuelta * (1-eIO(k));
  }), x => x);
  // Rebote de los pies sin comprimir torso, rostro ni manos.
  objs.forEach((o,j) => {
    o.position.copy(dst[j]);
    J.dust && J.dust(dst[j].clone().setY(dst[j].y + .1), 10);
  });
  A.sfx && A.sfx.land && A.sfx.land();
  await st.tween(320, k => objs.forEach((o,j) => {
    o.position.y = dst[j].y + (calma ? 0 : .12 * Math.sin(k*Math.PI) * (1-k));
  }), x => x);
  objs.forEach((o,j) => {
    o.scale.copy(escalas[j]); o.rotation.y = rot0[j]; o.position.copy(dst[j]);
    J.stars && J.stars(dst[j].clone().setY(dst[j].y + 1.8), 10, ['#ffd45a', CW, CB]);
    J.voice && J.voice(moves[j].i, 'yay');
    if (A.act) A.act(o, 'cheer', 1.4);
  });
  P1.forEach(p => { p.beam(0, 400); setTimeout(() => p.close(520), 350); });
  A.placeAll(); st.pace = cam0;
  await sleep(450);
};

G.FZ_PORTAL = { warp, portal };
})();
