// Kotodama: minijuegos de la Fiesta Kotodama, tanda 5 (para todos). Diseños propios con temas de templos japoneses.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => S0.pl[i].kind !== 'human';
const $ov = () => document.getElementById('fzov');

// botón de «mantener apretado» por jugador (onInput(i, true) al apretar, (i, false) al soltar)
const holdPads = (players, onInput, label = '¡MANTÉN!') => {
  const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']]; const down = {};
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad tap fz-hold ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<b>${label}</b><img src="${(C.img || C.AR().img)(players[i].c)}" alt="">`; box.appendChild(el);
    const on = (e) => { e.preventDefault(); if (down[i]) return; down[i] = true; el.classList.add('on'); onInput(i, true); };
    const offF = (e) => { if (!down[i]) return; down[i] = false; el.classList.remove('on'); onInput(i, false); };
    el.addEventListener('pointerdown', (e) => { try { el.setPointerCapture(e.pointerId); } catch (_) { } on(e); }); el.addEventListener('pointerup', offF); el.addEventListener('pointercancel', offF); el.addEventListener('lostpointercapture', offF); });
  const km = { ' ': 0, Enter: 1 }; const kd = (e) => { const k = km[e.key]; if (k == null || hs[k] == null || e.repeat) return; const i = hs[k]; if (e.type === 'keydown' && !down[i]) { down[i] = true; onInput(i, true); } else if (e.type === 'keyup' && down[i]) { down[i] = false; onInput(i, false); } };
  addEventListener('keydown', kd); addEventListener('keyup', kd); $ov().appendChild(box);
  return () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
};
// letrero grande flotante de puntos (+1, ¡Perfecto!…)
const pop = (st, at, txt, color = '#fff') => { const C = X(), s = C.emojiSprite(' ', 1); const t = C.canvasTex(512, 160, (g) => { g.font = '900 96px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#3b2a00'; g.strokeText(txt, 256, 84); g.fillStyle = color; g.fillText(txt, 256, 84); });
  s.material.map = t; s.scale.set(2.4, .75, 1); s.position.copy(at); st.s.add(s); const t0 = performance.now(); st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1100; s.position.y += dt * 1.2; s.material.opacity = k < .7 ? 1 : 1 - (k - .7) / .3; return k < 1; } }); };
// suelo de piedra de templo, fondo con salón y faroles de piedra
const templeBack = (sc, z0 = -7) => { const TH = T(), PT = G.FZ_PARTS; const h = PT.hall(10, 4); h.position.set(0, 0, z0 - 4); sc.add(h);
  for (const x of [-7, 7]) { const l = PT.lanternStone(1.2); l.position.set(x, 0, z0 + 1); sc.add(l); }
  for (let k = 0; k < 6; k++) { const t = PT.tree(k % 2 === 0, rnd(1.2, 1.6)); t.position.set((k < 3 ? -1 : 1) * (10 + (k % 3) * 2.5), 0, z0 - rnd(0, 3)); sc.add(t); }
  for (let k = 0; k < 6; k++) { const m = mesh(new TH.ConeGeometry(rnd(7, 11), rnd(6, 10), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); m.position.set(-26 + k * 10, 2, z0 - 22 - rnd(0, 6)); sc.add(m); } };
const stoneFloor = (sc) => { const C = X(), TH = T(); const tx = C.canvasTex(256, 256, (g) => { g.fillStyle = '#cfc8b8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a79f8f'; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); });
  tx.wrapS = tx.wrapT = TH.RepeatWrapping; tx.repeat.set(12, 12); const f = mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ map: tx, roughness: .95 })); f.rotation.x = -Math.PI / 2; sc.add(f); return f; };

// ===================== 1) Incienso: llena tu humo justo hasta la línea =====================
MINI.farolhumo = { n: 'Farol de Humo', e: '🪔', d: 'Frente al templo, el humo del incienso trae buena suerte. Mantén apretado para llenar tu farol de humo y suelta para que quede justo en la línea dorada. ¡El humo sigue subiendo un poquito después de soltar! Si te pasas… ¡cof, cof! Son 3 turnos.', how: () => '✋ Mantén y suelta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length, W = 3.6;
    stoneFloor(sc); templeBack(sc);
    // gran incensario (jōkōro) al centro, atrás
    const jo = new TH.Group(); jo.position.set(0, 0, -4); sc.add(jo); const bronze = Mt(0x5a4a32, { metalness: .6, roughness: .45 });
    jo.add(mesh(new TH.CylinderGeometry(1.4, 1.1, 1.1, 24), bronze, 0, 1.25, 0)); for (let k = 0; k < 3; k++) { const a = k * 2.09; jo.add(mesh(new TH.CylinderGeometry(.12, .15, .8, 8), bronze, Math.cos(a) * .9, .4, Math.sin(a) * .9)); }
    jo.add(mesh(new TH.ConeGeometry(1.8, .7, 6), Mt(0x3d3226, { metalness: .5 }), 0, 3.2, 0)); for (let k = 0; k < 4; k++) { const a = k * 1.57 + .78; jo.add(mesh(new TH.CylinderGeometry(.08, .08, 1.3, 6), bronze, Math.cos(a) * 1.15, 2.35, Math.sin(a) * 1.15)); }
    const ash = mesh(new TH.CylinderGeometry(1.3, 1.3, .05, 24), Mt(0xbdb6a8), 0, 1.8, 0); jo.add(ash); for (let k = 0; k < 14; k++) { const s = mesh(new TH.CylinderGeometry(.025, .025, .6, 4), Mt(0x9b5a2a), rnd(-.9, .9), 2.05, rnd(-.9, .9)); s.rotation.z = rnd(-.2, .2); jo.add(s); }
    const bigSmoke = setInterval(() => st.burst(new TH.Vector3(rnd(-.6, .6), 2.4, -4 + rnd(-.5, .5)), ['#ffffff', '#e9e4dc'], 2, { spd: .5, up: 1.5, g: -1.2, size: 1.2, life: 2200 }), 160);
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.4), g = new TH.Group(); g.position.set(x, 0, z + 1); sc.add(g);
      // farol de cristal donde se junta el humo
      const glass = mesh(new TH.CylinderGeometry(.42, .42, 2.4, 20, 1, true), new TH.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: .1, side: 2, depthWrite: false }), .9, 1.5, 0); g.add(glass);
      g.add(mesh(new TH.CylinderGeometry(.5, .5, .25, 20), Mt(0x6b4a2a), .9, .25, 0)); g.add(mesh(new TH.CylinderGeometry(.5, .45, .15, 20), Mt(0x6b4a2a), .9, 2.78, 0));
      const fill = mesh(new TH.CylinderGeometry(.38, .38, 1, 20), new TH.MeshStandardMaterial({ color: 0xb7a4e0, transparent: true, opacity: .9, roughness: 1, emissive: 0x3a2a66 }), .9, .38, 0); fill.scale.y = .001; g.add(fill);
      const line = mesh(new TH.TorusGeometry(.47, .05, 6, 28), new TH.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xb88a00, metalness: .5 }), .9, 1.5, 0); line.rotation.x = Math.PI / 2; g.add(line);
      const pot = mesh(new TH.CylinderGeometry(.32, .26, .35, 16), Mt(0x3d3226, { metalness: .5 }), -.2, .18, .5); g.add(pot); const stick = mesh(new TH.CylinderGeometry(.03, .03, .8, 5), Mt(0x9b5a2a), -.2, .7, .5); g.add(stick);
      const ember = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff6a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); ember.scale.setScalar(.25); ember.position.set(-.2, 1.1, .5); g.add(ember);
      const rim = mesh(new TH.TorusGeometry(.55, .05, 6, 28), Mt(col(i)), .9, .1, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(-.55, 0, 1.1); g.add(mon);
      P.push({ g, fill, line, ember, mon, lvl: 0, v: 0, hold: false, done: false, pts: 0, tgt: .6, cpu: cpu(S0, i), plan: 0, sm: 0 }); }
    const cv = F.camFor(st, n, W, 3.6); const view = () => st.look(new TH.Vector3(0, 1.3, F.grid2(st, n) ? 1.2 : 1), cv.d, cv.h); view(); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.line), 'sm'); P.forEach(p => p.line.userData.tagY = 1.6);
    const RATE = .42, H = 2.3; // nivel 1 = tope del farol
    const release = (i) => { const p = P[i]; if (!p.hold) return; p.hold = false; p.v = RATE; act(p.mon, 'idle'); K.noise && K.noise(0, .3, .05, 1600); /* «pff»: el humo sale */ };
    const off = holdPads(S0.pl, (i, d) => { const p = P[i]; if (p.done || !st._fzGo) return; if (d && !p.hold && p.lvl === 0) { p.hold = true; C.tone(300, 0, .2, 'sine', .04, 500); } else if (!d) release(i); });
    for (let r = 0; r < 3; r++) {
      const tgt = [.55, .7, .62][r] + rnd(-.06, .06); P.forEach((p, i) => { Object.assign(p, { lvl: 0, v: 0, hold: false, done: false, tgt, settle: 0 }); p.fill.scale.y = .001; p.line.position.y = .38 + tgt * H; p.cough = 0; tg.set(i, `⭐ ${p.pts}`);
        p.plan = tgt - RATE * .55 + rnd(-.07, .06) * (r === 0 ? 1.4 : 1); });
      tg.place(); st._fzGo = false; await C.banner(`Turno ${r + 1} de 3`, 900); await C.countdown(); st._fzGo = true; const t0 = performance.now();
      P.forEach((p, i) => { if (p.cpu) setTimeout(() => { if (!p.done && p.lvl === 0) p.hold = true; }, rnd(150, 700)); });
      await F.runLoop(st, (t, dt) => {
        P.forEach((p, i) => { if (p.done) return; if (p.cpu && p.hold && p.lvl >= p.plan) release(i);
          if (p.hold) { p.lvl += RATE * dt; p.sm += dt; if (p.sm > .09) { p.sm = 0; if (!p.cpu || i === 0) { C.ac && C.ac() && K.noise(0, .12, .03, 900 + p.lvl * 2600); } st.burst(p.g.position.clone().add(new TH.Vector3(-.2, 1.15, .5)), ['#ffffff', '#ddd6cc'], 1, { spd: .3, up: 1, g: -1.5, size: .45, life: 900 }); } p.mon.userData.lean = .15; }
          else if (p.v > 0) { p.lvl += p.v * dt; p.v = Math.max(0, p.v - dt * RATE / .45); if (p.v === 0) p.settle = 1; } // inercia: sube ~0.2 más tras soltar
          if (p.lvl >= 1) { p.lvl = 1; p.hold = false; p.v = 0; p.settle = 1; }
          p.fill.scale.y = Math.max(.001, p.lvl * H); p.fill.position.y = .38 + p.lvl * H / 2; p.ember.scale.setScalar(p.hold ? .38 + Math.sin(t * 30) * .05 : .25);
          if (p.settle) { p.done = true; const d = p.lvl - p.tgt; let pts, txt, colr;
            if (d > .045) { pts = 0; txt = '¡Cof, cof!'; colr = '#ff8a8a'; p.cough = 1; act(p.mon, 'fall', 1.5); [0, .22].forEach(t => { K.noise && K.noise(t, .14, .12, 700); C.tone(190, t, .12, 'sawtooth', .03, 120); }); /* tos */ st.burst(p.g.position.clone().add(new TH.Vector3(.9, 2.6, 0)), ['#fff', '#ccc'], 22, { spd: 2.5, g: -.5, size: .7, life: 1200 }); }
            else { const ad = Math.abs(d); pts = ad < .035 ? 3 : ad < .1 ? 2 : ad < .2 ? 1 : 0; txt = ['¡Poquito!', '¡Bien!', '¡Muy bien!', '¡PERFECTO!'][pts]; colr = ['#fff', '#bdf', '#9f9', '#ffd23a'][pts]; if (pts) { C.sfx.coin(pts); act(p.mon, pts === 3 ? 'cheer' : 'jump', 1.6); } if (pts === 3) st.burst(p.line.getWorldPosition(new TH.Vector3()), ['#ffd23a', '#fff'], 24, { spd: 3 }); }
            p.pts += pts; pop(st, p.g.position.clone().add(new TH.Vector3(.4, 3.3, 0)), txt, colr); tg.set(i, `⭐ ${p.pts}`); } });
        tg.place(); return P.every(p => p.done) || (performance.now() - t0) > 9000; });
      P.forEach(p => { if (!p.done) { p.done = true; } }); await sleep(1300); }
    off(); clearInterval(bigSmoke); st._fzGo = false;
    const order = F.rankBy(n, i => P[i].pts + P[i].lvl * .001); const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.g.position.clone().setY(3), 60); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };

// ===================== 2) Temizu: cucharón, mano izquierda, mano derecha, boca =====================
const STEPS5 = [['💧', 'Agua'], ['✋', 'Izq.'], ['✋', 'Der.'], ['👄', 'Boca']];
// ícono con letrero abajo (la mano izquierda se dibuja en espejo)
const stepSprite = (k) => { const C = X(), TH = T(), [e, lab] = STEPS5[k]; const t = C.canvasTex(256, 300, (g) => { g.fillStyle = '#ffffffdd'; g.beginPath(); g.arc(128, 120, 116, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3b6b8a'; g.stroke();
    g.save(); if (k === 1) { g.translate(256, 0); g.scale(-1, 1); } g.font = '130px system-ui, "Apple Color Emoji"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 128, 128); g.restore();
    g.font = '900 54px system-ui'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText(lab, 128, 282); g.fillStyle = '#1f3b52'; g.fillText(lab, 128, 282); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.center.set(.5, .4); return s; };
MINI.cucharon = { n: 'Agua, Mano, ¡Boca!', e: '🎐', d: 'En la fuente del templo te purificas en orden: 💧 sacar agua, 🫲 mano izquierda, 🫱 mano derecha y 👄 boca. El cucharón va y viene solo: toca cuando esté sobre el paso que brilla. Si te equivocas, ¡splash! Gana quien complete más purificaciones en 25 segundos.', how: () => '👆 Toca sobre lo que brilla',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#a9dcff', '#dff2ff', '#f7fbf2'); st.setScene(sc); const n = S0.pl.length, W = 3.8, D = 25;
    stoneFloor(sc); templeBack(sc);
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 5.4), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const basin = mesh(new TH.BoxGeometry(2.6, .8, 1.1), Mt(0x8f8a80, { roughness: 1 }), 0, .4, -.6); g.add(basin); const wat = mesh(new TH.BoxGeometry(2.4, .05, .9), new TH.MeshStandardMaterial({ color: 0x5fb8e6, transparent: true, opacity: .85, roughness: .05, metalness: .2 }), 0, .79, -.6); g.add(wat);
      const pipe = mesh(new TH.CylinderGeometry(.07, .07, 1.2, 8), Mt(0x9ccf6a), .9, 1.1, -.9); pipe.rotation.z = 1.2; g.add(pipe); const trickle = mesh(new TH.CylinderGeometry(.02, .02, .35, 6), new TH.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: .7 }), .35, .95, -.9); g.add(trickle);
      const st4 = STEPS5.map((s, k) => { const sp = stepSprite(k); sp.position.set(-1.2 + k * .8, 1.9, -.1); g.add(sp); return sp; });
      const lad = new TH.Group(); lad.position.set(-1.2, 1.2, -.1); lad.scale.setScalar(1.5); g.add(lad); const cup = mesh(new TH.CylinderGeometry(.16, .14, .2, 14), Mt(0xd9b77a), 0, 0, 0); lad.add(cup); const hd = mesh(new TH.CylinderGeometry(.025, .025, .9, 6), Mt(0xc9a46a), .4, -.1, .15); hd.rotation.z = 1.25; lad.add(hd);
      const dot = mesh(new TH.SphereGeometry(.07, 8, 6), new TH.MeshBasicMaterial({ color: col(i) }), 0, .16, 0); lad.add(dot);
      const rim = mesh(new TH.BoxGeometry(2.7, .06, .1), Mt(col(i)), 0, .82, -.04); g.add(rim);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(0, 0, .75); mon.rotation.y = Math.PI; g.add(mon); // de espaldas a la cámara, mirando la fuente
      P.push({ g, st4, lad, mon, step: 0, ph: rnd(0, 6), spd: 1.6, stun: 0, pts: 0, cpu: cpu(S0, i), skill: rnd(.8, .93), cool: 0 }); }
    P.forEach(p => { p.mon.rotation.y = 0; });
    const cv = F.camFor(st, n, W, 2.6); st.look(new TH.Vector3(0, 1.4, F.grid2(st, n) ? 1.6 : .2), cv.d, cv.h + (F.grid2(st, n) ? 2.5 : -.6)); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '✨ 0'));
    const lx = (p) => -1.2 + (1 - Math.cos(p.ph)) / 2 * 2.4; // de -1.2 a 1.2 y de vuelta
    const tap = (i) => { const p = P[i]; if (p.stun > 0 || p.cool > 0 || !st._fzGo) return; p.cool = .12; const want = -1.2 + p.step * .8, x = lx(p);
      if (Math.abs(x - want) < .3) { const s = p.step; p.step = (p.step + 1) % 4; C.tone(880 + s * 120, 0, .12, 'sine', .07); st.burst(p.st4[s].getWorldPosition(new TH.Vector3()), ['#bfe8ff', '#ffffff'], 8, { spd: 1.6, size: .3 });
        if (s === 3) { p.pts++; p.spd = Math.min(3.2, p.spd + .18); C.sfx.coin(2); act(p.mon, 'cheer', 1.2); pop(st, p.g.position.clone().add(new TH.Vector3(0, 2.9, 0)), '¡Puro! ✨', '#bfe8ff'); tg.set(i, '✨ ' + p.pts); } }
      else { p.stun = .7; C.sfx.bump(); st.burst(p.lad.getWorldPosition(new TH.Vector3()), ['#5fb8e6', '#bfe8ff'], 16, { spd: 3, size: .3 }); act(p.mon, 'fall', 1); pop(st, p.g.position.clone().add(new TH.Vector3(0, 2.9, 0)), '¡Splash!', '#9cf'); } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { p.cool -= dt; if (p.stun > 0) { p.stun -= dt; p.lad.rotation.z = Math.sin(t * 40) * .3; } else { p.lad.rotation.z = 0; p.ph += dt * p.spd; }
        const x = lx(p); p.lad.position.x = x; p.lad.position.y = 1.2 + Math.sin(p.ph * 2) * .05;
        p.st4.forEach((s, k) => { const on = k === p.step; const sz = on ? .82 + Math.sin(t * 9) * .06 : .55; s.scale.set(sz, sz * 1.17, 1); s.material.opacity = on ? 1 : .55; });
        if (p.cpu && p.stun <= 0) { const want = -1.2 + p.step * .8; if (Math.abs(x - want) < .12 && Math.random() < dt * 14 * p.skill) tap(i); else if (Math.random() < dt * .25 * (1 - p.skill) * 6) tap(i); } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].step); const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.g.position.clone().setY(3), 60); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };

// ===================== 3) La campana del templo: impulsa el tronco en el momento justo =====================
MINI.campana = { n: 'Columpio del Gong', e: '🔔', d: 'El tronco que cuelga de cuerdas se mece solo. Toca cuando llegue atrás del todo (cuando brille ✨) para darle impulso. Cada buen empujón lo mece más fuerte… ¡hasta que golpea la gran campana! Gana quien haga sonar más gongs en 25 segundos.', how: () => '👆 Toca cuando brille atrás',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffb27a', '#ffd9b8', '#fff2df'); st.setScene(sc); const n = S0.pl.length, W = 4.4, D = 25;
    stoneFloor(sc); templeBack(sc, -9);
    const wood = Mt(0x7a3e22), dark = Mt(0x2e3a3a), bronze = Mt(0x5b6b4a, { metalness: .55, roughness: .4 });
    const P = [];
    for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 4), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      // torre de campana (shōrō) pequeña
      for (const px of [-1.5, 1.5]) g.add(mesh(new TH.CylinderGeometry(.1, .12, 3.6, 8), wood, px, 1.8, -1));
      g.add(mesh(new TH.BoxGeometry(3.6, .2, .3), wood, 0, 3.6, -1)); for (const pz of [-1, 0]) g.add(mesh(new TH.BoxGeometry(.2, .2, 1.2), wood, pz < 0 ? .55 : -1, 3.6, -.45)); const rf = mesh(new TH.BoxGeometry(4.2, .16, 1.4), dark, 0, 3.95, -1.1); rf.rotation.x = -.25; g.add(rf);
      const bell = new TH.Group(); bell.position.set(.55, 3.5, 0); g.add(bell); const bb = mesh(new TH.CylinderGeometry(.62, .78, 1.7, 24, 1, true), Mt(0x5b6b4a, { metalness: .55, roughness: .4, side: 2 }), 0, -.95, 0); bell.add(bb); bell.add(mesh(new TH.SphereGeometry(.62, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), bronze, 0, -.1, 0)); bell.add(mesh(new TH.TorusGeometry(.15, .05, 6, 12), bronze, 0, .55, 0));
      for (let k = 0; k < 3; k++) { const rr = mesh(new TH.TorusGeometry(.66 + k * .05, .025, 4, 24), bronze, 0, -.4 - k * .55, 0); rr.rotation.x = Math.PI / 2; bell.add(rr); }
      const boss = mesh(new TH.CylinderGeometry(.16, .16, .08, 16), Mt(0xc9a46a, { metalness: .5 }), -.75, -1.1, 0); boss.rotation.z = Math.PI / 2; bell.add(boss);
      // tronco (shumoku) colgado de dos cuerdas: pivote arriba, se mece en X
      const piv = new TH.Group(); piv.position.set(-1.0, 3.5, 0); g.add(piv); const L = 1.75;
      for (const rz of [-.35, .35]) piv.add(mesh(new TH.CylinderGeometry(.02, .02, L, 5), Mt(0xe8d9a8), 0, -L / 2, rz));
      const log = mesh(new TH.CylinderGeometry(.18, .18, 1.3, 12), Mt(0xb9874e), 0, -L, 0); log.rotation.z = Math.PI / 2; piv.add(log); const cap = mesh(new TH.CylinderGeometry(.185, .185, .05, 12), Mt(col(i)), 0, -.66, 0); log.add(cap);
      const spark = C.emojiSprite('✨', 1); spark.position.set(-2.1, 2.1, .4); spark.visible = false; g.add(spark);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(-1.9, 0, .9); mon.rotation.y = Math.PI / 2; g.add(mon);
      const meter = mesh(new TH.BoxGeometry(.18, 1, .05), new TH.MeshBasicMaterial({ color: 0xffd23a }), 1.75, 0, 1.05); meter.geometry.translate(0, .5, 0); meter.scale.y = .01; g.add(meter); g.add(mesh(new TH.BoxGeometry(.26, 1.6, .03), Mt(0x3b2a00), 1.75, .8, 1.03));
      P.push({ g, bell, piv, log, spark, mon, meter, A: .25, th: Math.PI, gong: 0, pushed: false, ring: 0, cool: 0, pts: 0, cpu: cpu(S0, i), skill: rnd(.75, .92) }); }
    const cv = F.camFor(st, n, W, 5.6); st.look(new TH.Vector3(0, 2.1, F.grid2(st, n) ? 1 : 0), cv.d, cv.h - .4); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.bell), 'sm'); P.forEach((p, i) => { p.bell.userData.tagY = .9; tg.set(i, '🔔 0'); });
    const MAXA = .62, OM = 4.2; // amplitud de golpe (rad) y velocidad angular
    const ang = (p) => -p.A * Math.cos(p.th); // atrás (−A) cuando cos θ = 1 … adelante (+A) en θ = π
    const inWin = (p) => Math.cos(p.th) > .8; // cerca del punto de atrás
    const tap = (i) => { const p = P[i]; if (p.cool > 0 || !st._fzGo) return; p.cool = .2;
      if (inWin(p) && !p.pushed) { p.pushed = true; p.A = Math.min(MAXA, p.A + .14); if (p.A >= MAXA - .001) p.armed = true; C.tone(330, 0, .12, 'triangle', .05, 440); act(p.mon, 'jump', .8); st.burst(p.spark.getWorldPosition(new TH.Vector3()), ['#ffd23a', '#fff'], 6, { spd: 1.5, size: .25 }); }
      else { p.armed = false; p.A = Math.max(.12, p.A * .7); C.tone(160, 0, .15, 'sine', .06, 110); act(p.mon, 'fall', .9); } };
    const gong = (p, i) => { p.pts++; p.ring = 1; const f = 98 * (1 + i * .06); C.tone(f, 0, 3.2, 'sine', .2); C.tone(f * 2.76, 0, 2, 'sine', .07); C.tone(f * 5.4, 0, 1, 'sine', .03); C.tone(f * 1.5, .02, 2.4, 'triangle', .05);
      st.burst(p.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(-.7, -1.1, 0)), ['#ffd23a', '#fff', X().COLS[i]], 26, { spd: 4, size: .45 }); pop(st, p.g.position.clone().add(new TH.Vector3(.5, 4.9, 0)), '¡GONG!', '#ffd23a'); tg.set(i, '🔔 ' + p.pts); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { p.cool -= dt; const th0 = p.th; p.th += dt * OM; if (Math.floor(th0 / (2 * Math.PI)) !== Math.floor(p.th / (2 * Math.PI))) p.pushed = false; // nuevo ciclo
        if (!p.armed) p.A = Math.max(.12, p.A - dt * .02); let a = ang(p);
        if (p.armed && Math.cos(p.th) < -.96) { p.armed = false; gong(p, i); p.A = .36; p.th = Math.PI + .25; p.pushed = false; a = ang(p); } // rebote tras el golpe
        p.piv.rotation.z = -a; p.log.rotation.z = Math.PI / 2 + a; p.spark.visible = inWin(p) && !p.pushed; if (p.spark.visible) { const s = .9 + Math.sin(t * 20) * .15; p.spark.scale.set(s, s, 1); }
        p.meter.scale.y = Math.max(.01, (p.A - .12) / (MAXA - .12)) * 1.5;
        p.ring = Math.max(0, p.ring - dt * .7); p.bell.rotation.z = Math.sin(t * 25) * .05 * p.ring; p.bell.position.x = .55 + Math.sin(t * 31) * .02 * p.ring;
        if (p.cpu && inWin(p) && !p.pushed && Math.cos(p.th) > .93 && Math.random() < dt * 30) { if (Math.random() < p.skill) tap(i); else { p.cool = 0; p.th += .5; tap(i); p.th -= .5; } } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); P.forEach(p => p.spark.visible = false); await C.banner('⏱ ¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].A); const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.g.position.clone().setY(4), 60); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };

// ===================== 4) Pinta el ojo del daruma con el dedo =====================
MINI.ojos = { n: 'Ojito de Daruma', e: '👁️', d: 'Pide un deseo y pinta con el dedo el ojo de tu daruma. Rellena todo el círculo blanco con tinta… ¡sin salirte de la línea! Gana quien lo pinte más completo y más limpio. 10 segundos.', how: () => '☝️ Pinta con el dedo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf9a', '#ffe8cc', '#fff7ea'); st.setScene(sc); const n = S0.pl.length, D = 10;
    stoneFloor(sc); templeBack(sc); const shelf = []; for (let k = 0; k < 9; k++) { const d = G.FZ_DARUMA(.9 + (k % 3) * .2, [0xd7261e, 0xd7261e, 0xe0a800, 0x2b6cd6][k % 4]); d.position.set(-6 + k * 1.5, 0, -3.5 + (k % 2) * .4); sc.add(d); shelf.push(d); }
    st.look(new TH.Vector3(0, 1, -2), 9, 3); st.camP.copy(st.camT);
    // paneles 2D por jugador
    const box = document.createElement('div'); box.className = 'fz-ojos'; const cols = n <= 2 ? 1 : 2, rows = n <= 1 ? 1 : 2;
    // cada humano pinta en su lado del iPad: abajo derecho, arriba girado 180° (igual que sus botones en fiesta-edges.js)
    const CELLS = n <= 2 ? [[2, 1], [1, 1]] : [[2, 1], [1, 2], [2, 2], [1, 1]], used = [], cellOf = []; const hs = S0.pl.map((q, i) => i).filter(i => S0.pl[i].kind === 'human');
    hs.forEach((i, k) => { cellOf[i] = CELLS[k]; used.push(k); }); S0.pl.forEach((q, i) => { if (cellOf[i] || n === 1) return; const k = CELLS.findIndex((c, j) => !used.includes(j)); used.push(k); cellOf[i] = CELLS[k]; }); if (n === 1) cellOf[0] = [1, 1];
    box.style.cssText = `position:absolute;inset:calc(env(safe-area-inset-top) + 120px) 8px calc(env(safe-area-inset-bottom) + 8px) 8px;display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);gap:8px;z-index:6;pointer-events:none`;
    $ov().appendChild(box); const DPR = Math.min(2, devicePixelRatio || 1);
    const P = S0.pl.map((pl, i) => { const el = document.createElement('div'); el.style.cssText = `position:relative;border-radius:22px;border:4px solid ${C.COLS[i]};background:#fff8ef;box-shadow:0 6px 16px #0004;overflow:hidden;pointer-events:auto;touch-action:none`;
      el.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:8px;top:6px;display:flex;gap:6px;align-items:center;font:900 16px system-ui;color:#333"><img src="${C.img(pl.c)}" style="width:30px;height:30px;object-fit:contain">${C.esc(pl.name)}${pl.kind !== 'human' ? ' 🤖' : ''}</div><b class="sc" style="position:absolute;right:10px;top:6px;font:900 22px system-ui;color:#333"></b>`;
      const [gr, gc] = cellOf[i]; el.style.gridRow = gr; el.style.gridColumn = gc; const flip = rows > 1 && gr === 1; if (flip) el.style.transform = 'rotate(180deg)';
      box.appendChild(el); return { el, flip, cv: el.querySelector('canvas'), sc: el.querySelector('.sc'), cpu: pl.kind !== 'human', pts: 0 }; });
    const loc = (p, e) => { const r = p.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return p.flip ? [r.width - x, r.height - y] : [x, y]; };
    await sleep(50);
    P.forEach((p) => { const r = p.el.getBoundingClientRect(); p.w = Math.max(10, r.width); p.h = Math.max(10, r.height); p.cv.width = p.w * DPR; p.cv.height = p.h * DPR; p.g = p.cv.getContext('2d'); p.g.scale(DPR, DPR);
      p.R = Math.min(p.w / 7.6, p.h / 5.2); p.cx = p.w / 2 - p.R * 1.15; p.cy = p.h * .5; p.brush = p.R * .3; // radio del ojo y del pincel
      p.ink = document.createElement('canvas'); p.ink.width = p.ink.height = 320; p.ig = p.ink.getContext('2d'); p.ig.fillStyle = '#000'; // máscara para medir (160 px = 2.5 R)
      p.draw = () => { const g = p.g, R = p.R, cx = p.cx, cy = p.cy; g.clearRect(0, 0, p.w, p.h);
        const mx = p.w / 2; // centro del daruma
        g.fillStyle = '#d7261e'; g.beginPath(); g.ellipse(mx, cy + R * .7, R * 3.5, R * 2.75, 0, 0, 7); g.fill(); g.fillStyle = '#b81d17'; g.beginPath(); g.ellipse(mx, cy + R * 2.6, R * 2.9, R * .7, 0, 0, 7); g.fill();
        g.fillStyle = '#ffeedd'; g.beginPath(); g.ellipse(mx, cy + R * .15, R * 2.65, R * 1.55, 0, 0, 7); g.fill();
        g.strokeStyle = '#222'; g.lineWidth = R * .12; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(mx + s * R * 1.15, cy - R * .55, R * .7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        g.beginPath(); g.arc(mx, cy + R * 1.0, R * .35, .2, Math.PI - .2); g.stroke(); g.fillStyle = '#d4af37'; g.font = `900 ${R * .9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', mx, cy + R * 2.45);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(mx + R * 1.15, cy, R * .75, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#bbb'; g.stroke(); // el otro ojo: se pinta cuando se cumple el deseo
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#333'; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
        g.save(); g.globalAlpha = .95; g.drawImage(p.ink, cx - R * 1.25, cy - R * 1.25, R * 2.5, R * 2.5); g.restore(); };
      p.draw(); });
    const score = (p) => { const d = p.ig.getImageData(0, 0, 320, 320).data, c = 160, R = 128; let inI = 0, inT = 0, out = 0; for (let y = 0; y < 320; y += 2) for (let x = 0; x < 320; x += 2) { const a = d[(y * 320 + x) * 4 + 3] > 60, r = Math.hypot(x + .5 - c, y + .5 - c); if (r <= R) { inT++; if (a) inI++; } else if (r > R + 6 && a) out++; } const fill = inI / inT, spill = out / inT; return { fill, spill, s: Math.max(0, Math.round(100 * fill - 160 * spill)) }; };
    const stroke = (p, x0, y0, x1, y1) => { const k = 128 / p.R, g = p.ig; g.lineCap = 'round'; g.lineWidth = p.brush * k * 2; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(160 + (x0 - p.cx) * k, 160 + (y0 - p.cy) * k); g.lineTo(160 + (x1 - p.cx) * k, 160 + (y1 - p.cy) * k); g.stroke(); p.dirty = true; };
    let live = false;
    P.forEach((p) => { if (p.cpu) return; let last = null; p.el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!live) return; try { p.el.setPointerCapture(e.pointerId); } catch (_) { }; last = loc(p, e); stroke(p, ...last, ...last); });
      p.el.addEventListener('pointermove', (e) => { if (!last || !live) return; const q = loc(p, e); stroke(p, ...last, ...q); last = q; if (Math.random() < .15) C.tone(rnd(1800, 2400), 0, .03, 'sine', .01); });
      const up = () => { last = null; }; p.el.addEventListener('pointerup', up); p.el.addEventListener('pointercancel', up); });
    // la compu pinta en espiral con algo de temblor
    P.forEach(p => { if (!p.cpu) return; p.skill = rnd(.55, .9); p.ang = 0; p.rad = p.R * rnd(.75, .9); p.prev = null; });
    await C.countdown(); live = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach(p => { if (p.cpu && t > .4) { p.ang += dt * 9; p.rad = Math.max(p.R * .1, p.rad - dt * p.R * .13 * (1.4 - p.skill)); const wob = (1 - p.skill) * p.R * .45 * Math.sin(t * 7 + p.R); const r = p.rad + wob, q = [p.cx + Math.cos(p.ang) * r, p.cy + Math.sin(p.ang) * r]; if (p.prev) stroke(p, ...p.prev, ...q); p.prev = q; }
        if (p.dirty) { p.dirty = false; p.draw(); } });
      shelf.forEach((d, k) => d.rotation.z = Math.sin(t * 3 + k) * .05); return t >= D; });
    live = false; ck.rm(); await C.banner('¡Pinceles abajo! 🖌️', 1000);
    for (const p of P) { const r = score(p); p.pts = r.s; p.sc.textContent = `${r.s} pts`; p.el.title = ''; const tip = document.createElement('div'); tip.style.cssText = 'position:absolute;left:0;right:0;bottom:8px;text-align:center;font:900 15px system-ui;color:#333'; tip.textContent = `Relleno ${Math.round(r.fill * 100)}%${r.spill > .01 ? ` · se salió ${Math.round(r.spill * 100)}%` : ' · ¡limpio!'}`; p.el.appendChild(tip); C.sfx.coin(1); await sleep(450); }
    const order = F.rankBy(n, i => P[i].pts); P[order[0]].el.style.boxShadow = '0 0 0 6px #ffd23a, 0 6px 16px #0004'; P[order[0]].sc.textContent = '🏆 ' + P[order[0]].pts + ' pts'; C.sfx.fan(); await sleep(2200);
    box.remove(); return order; } };

// ===================== 5) Omikuji: atrapa la gran suerte =====================
MINI.omikuji = { n: '¡Gran Suerte!', e: '🎋', d: 'Por las puertas del templo salen papelitos de la fortuna (omikuji). Si sale 大吉, ¡la gran suerte!, tócalo rápido para atraparlo: el más rápido gana 2 puntos y los demás que atinen, 1. Pero si sale 凶, mala suerte, ¡no lo toques! Eso resta.', how: () => '👆 Toca solo el 大吉',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9ad0ff', '#d6eeff', '#fff4e0'); st.setScene(sc); const n = S0.pl.length;
    stoneFloor(sc); templeBack(sc, -10);
    // fachada con 3 puertas corredizas
    const front = new TH.Group(); front.position.set(0, 0, -4.5); sc.add(front); front.add(mesh(new TH.BoxGeometry(11, 4.2, .4), Mt(0x8a2b1f), 0, 2.1, -.3)); front.add(mesh(new TH.BoxGeometry(12, .5, 1.6), Mt(0x2e3a3a), 0, 4.4, 0));
    const doors = [-3.4, 0, 3.4].map(x => { const fr = mesh(new TH.BoxGeometry(2.6, 3, .1), Mt(0x3b2a20), x, 1.6, -.05); front.add(fr); const L = mesh(new TH.BoxGeometry(1.25, 2.8, .12), Mt(0xf4ead2), x - .63, 1.6, .05), R = mesh(new TH.BoxGeometry(1.25, 2.8, .12), Mt(0xf4ead2), x + .63, 1.6, .05); front.add(L); front.add(R);
      const face = new TH.Group(); face.position.set(x, 1.7, -.02); front.add(face); return { x, L, R, face, open: 0 }; });
    // papelito de omikuji: 大吉 (gran suerte) o 凶 (mala suerte)
    const mkFace = (good) => { const TH = T(), C = X(), g = new TH.Group(); const t = C.canvasTex(256, 400, (c) => { c.fillStyle = good ? '#fffaf0' : '#d9d4cc'; c.fillRect(0, 0, 256, 400); c.lineWidth = 14; c.strokeStyle = good ? '#d7261e' : '#555'; c.strokeRect(10, 10, 236, 380);
        c.fillStyle = good ? '#d7261e' : '#333'; c.font = '900 150px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (good) { c.fillText('大', 128, 120); c.fillText('吉', 128, 270); } else c.fillText('凶', 128, 190);
        c.font = '900 34px system-ui'; c.fillText(good ? '¡Gran suerte!' : 'Mala suerte', 128, 365); });
      const pa = mesh(new TH.PlaneGeometry(1.2, 1.9), new TH.MeshStandardMaterial({ map: t, roughness: .8, side: 2 })); g.add(pa); if (good) { const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd23a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(2.6); gl.position.z = -.1; g.add(gl); }
      g.scale.setScalar(.01); return g; };
    const P = []; for (let i = 0; i < n; i++) { const x = F.laneX(i, n, 2.4); const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, 2.6); mon.rotation.y = Math.PI; sc.add(mon);  P.push({ mon, pts: 0, cpu: cpu(S0, i), rt: rnd(.42, .7), cool: 0 }); }
    st.look(new TH.Vector3(0, 1.6, -1.5), 9.5, 2.6); st.camP.copy(st.camT); st.camP.z += 1; st.camT.z += 1; const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '🍀 0')); tg.place();
    let cur = null; const throwBean = (i, d) => { const p = P[i], TH2 = T(), b = new TH2.Sprite(new TH2.SpriteMaterial({ map: st.glow, color: X().COLS[i], transparent: true, depthWrite: false, blending: TH2.AdditiveBlending })); b.scale.setScalar(.6); const a = p.mon.position.clone().setY(1.3), to = new TH2.Vector3(d.x, 1.7, -4.2); st.s.add(b); const t0 = performance.now();
      st.fx.push({ obj: b, upd: (now) => { const k = Math.min(1, (now - t0) / 280); b.position.lerpVectors(a, to, k); b.position.y += Math.sin(k * Math.PI) * 1.2; return k < 1; } }); act(p.mon, 'jump', .8); };
    const tap = (i) => { const p = P[i]; if (p.cool > 0 || !st._fzGo) return; p.cool = .35;
      if (!cur || cur.open < .6) { p.pts = Math.max(0, p.pts - 1); C.sfx.lose(); tg.set(i, '🍀 ' + p.pts + ' ❌'); tg.place(); return; }
      if (cur.hit.includes(i)) return; cur.hit.push(i); throwBean(i, cur.d);
      if (cur.oni) { const g = cur.hit.length === 1 ? 2 : 1; p.pts += g; C.sfx.hit(); setTimeout(() => { st.burst(new (T().Vector3)(cur ? cur.d.x : 0, 1.7, -4), ['#ffd23a', '#fff'], 12, { spd: 3, size: .3 }); }, 280); pop(st, p.mon.position.clone().setY(2.8), '+' + g, g === 2 ? '#ffd23a' : '#fff'); }
      else { p.pts = Math.max(0, p.pts - 2); C.sfx.lose(); act(p.mon, 'fall', 1.2); pop(st, p.mon.position.clone().setY(2.8), '¡Ay! −2', '#ff8a8a'); }
      tg.set(i, '🍀 ' + p.pts); tg.place(); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const N = 12;
    for (let r = 0; r < N; r++) { await sleep(rnd(600, 1500)); const d = doors[ri(3)], oni = r < 2 ? true : Math.random() < .68, face = mkFace(oni); d.face.add(face); cur = { d, oni, hit: [], open: 0, face }; const show = rnd(1.1, 1.6) - r * .03;
      C.tone(oni ? 880 : 200, 0, .15, oni ? 'sine' : 'triangle', .05);
      P.forEach((p, i) => { if (!p.cpu) return; const ok = oni ? Math.random() < .9 : Math.random() < .12; if (ok) setTimeout(() => tap(i), (p.rt + rnd(0, .35)) * 1000 + 200); });
      await st.tween(200, k => { cur.open = k; d.L.position.x = d.x - .63 - k * .95; d.R.position.x = d.x + .63 + k * .95; face.scale.setScalar(Math.max(.01, k)); });
      await F.runLoop(st, (t) => { face.rotation.y = Math.sin(t * 6) * .15; face.position.y = Math.sin(t * 8) * .05; P.forEach(p => p.cool -= 1 / 60); return t > show; });
      if (oni && cur.hit.length) await st.tween(220, k => { face.position.y = k * -.8; face.rotation.z = k * .8; });
      await st.tween(180, k => { cur.open = 1 - k; d.L.position.x = d.x - .63 - (1 - k) * .95; d.R.position.x = d.x + .63 + (1 - k) * .95; face.scale.setScalar(Math.max(.01, 1 - k)); });
      d.face.remove(face); cur = null; }
    st._fzGo = false; off(); await C.banner('🍀 ¡Qué suerte!', 1100);
    const order = F.rankBy(n, i => P[i].pts); act(P[order[0]].mon, 'dance', 3); st.confetti(P[order[0]].mon.position.clone().setY(3), 60); C.sfx.fan(); await sleep(1500); tg.rm(); return order; } };

// ===================== 6) Torii en el cielo: vuela en tu nube y cruza las puertas =====================
MINI.toriicielo = { n: 'Nube Saltarina', e: '⛩️', d: 'Cada quien va en su nube mágica por el cielo. Mantén apretado para subir y suelta para bajar suavecito. Cruza por dentro de los torii flotantes: cada torii da 1 punto, ¡y los dorados dan 3! 25 segundos.', how: () => '✋ Mantén para subir',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#4fa8ff', '#bfe3ff', '#ffeede'); st.setScene(sc); sc.fog = new TH.Fog(0xbfe3ff, 30, 90); const n = S0.pl.length, D = 25, SP = 7;
    for (let k = 0; k < 40; k++) { const c = new TH.Group(); for (let j = 0; j < 4; j++) c.add(mesh(new TH.SphereGeometry(rnd(1, 2), 12, 10), Mt(0xffffff, { roughness: 1 }), j * 1.4 - 2, rnd(-.3, .3), rnd(-.5, .5))); c.position.set(rnd(-30, 30), rnd(-8, -3), rnd(-200, 10)); sc.add(c); }
    const fuji = new TH.Group(); sc.add(fuji); fuji.add(mesh(new TH.ConeGeometry(34, 22, 24), Mt(0x6d7fa8, { flatShading: true }), 0, -8, 0)); fuji.add(mesh(new TH.ConeGeometry(10.3, 6.7, 24), Mt(0xffffff), 0, .4, .3)); sc.fog = new TH.Fog(0xbfe3ff, 30, 200);
    const LW = 3.2, P = []; const gates = [];
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, LW), g = new TH.Group(); g.position.set(x, 2, 0); sc.add(g);
      const cl = new TH.Group(); for (let k = 0; k < 6; k++) cl.add(mesh(new TH.SphereGeometry(.4 + (k % 2) * .15, 12, 10), Mt(0xffffff, { roughness: .9 }), (k - 2.5) * .3, (k % 2) * .1, ((k * 7) % 3 - 1) * .2)); const tail = mesh(new TH.ConeGeometry(.3, 1.2, 10), Mt(0xffffff), 0, 0, .9); tail.rotation.x = Math.PI / 2; cl.add(tail); g.add(cl);
      const ring = mesh(new TH.TorusGeometry(.55, .05, 6, 20), Mt(col(i)), 0, -.15, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, .95); mon.position.y = .25; mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, cl, mon, x, y: 2, vy: 0, hold: false, pts: 0, cpu: cpu(S0, i), skill: rnd(.35, .85) }); }
    // misma secuencia de puertas para todos (justo)
    const seq = []; for (let k = 0; k < 40; k++) seq.push({ z: -14 - k * 6.5, y: 1.4 + rnd(0, 3.2) * Math.min(1, .5 + k * .05), gold: k > 2 && Math.random() < .18 });
    P.forEach((p, i) => seq.forEach((s) => { const t = G.FZ_PARTS.torii(.55, s.gold ? 0xffc62a : 0xe8453c); t.position.set(p.x, s.y - .9, s.z); sc.add(t); if (s.gold) t.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new TH.Color(0x7a5a00); o.material.metalness = .6; } }); gates.push({ t, i, s, done: false }); }));
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tg.set(i, '⛩️ 0'));
    const off = holdPads(S0.pl, (i, d) => { P[i].hold = d; }, '¡SUBE!');
    let z = 0; const cam = () => { st.camAt.set(0, 2.6, z - 8); st.camT.set(0, 4.6 + (st.portrait ? 1.5 : 0), z + 6 + n * 1.3 + (st.portrait ? 4 : 0)); };
    cam(); st.camP.copy(st.camT); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); z -= dt * (SP + t * .08);
      P.forEach((p, i) => { if (p.cpu) { const nx = seq.find(s => s.z < z - .5); const want = nx ? nx.y + (1 - p.skill) * Math.sin(t * 1.7 + i * 2) * 2.4 : 2; p.hold = p.y + p.vy * .35 < want; }
        p.vy += (p.hold ? 9 : -6) * dt; p.vy = Math.max(-3.2, Math.min(3.2, p.vy)); p.y += p.vy * dt; if (p.y < .6) { p.y = .6; p.vy = 0; } if (p.y > 5.4) { p.y = 5.4; p.vy = 0; }
        p.g.position.set(p.x, p.y, z); p.cl.rotation.x = -p.vy * .08; p.mon.rotation.x = -p.vy * .05; p.cl.children.forEach((b, k) => b.scale.setScalar(1 + Math.sin(t * 4 + k) * .05)); });
      gates.forEach(gt => { if (gt.done || gt.s.z < z - .3) return; gt.done = true; const p = P[gt.i]; const dy = p.y - gt.s.y; if (Math.abs(dy) < .8) { const g = gt.s.gold ? 3 : 1; p.pts += g; gt.t.scale.setScalar(.6); if (gt.s.gold) C.sfx.coin(3); else C.tone(1047, 0, .15, 'sine', .05); st.burst(new TH.Vector3(p.x, gt.s.y, gt.s.z), gt.s.gold ? ['#ffd23a', '#fff'] : ['#ff8a8a', '#fff'], gt.s.gold ? 18 : 8, { spd: 2.5, size: .3 }); tg.set(gt.i, '⛩️ ' + p.pts); } });
      fuji.position.set(0, 4, z - 150); gates.forEach(gt => { gt.t.visible = gt.s.z > z - 48 && gt.s.z < z + 3; }); cam(); tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Aterrizamos!', 1000);
    const order = F.rankBy(n, i => P[i].pts); const w = P[order[0]]; act(w.mon, 'cheer', 3); st.confetti(w.g.position.clone().setY(w.y + 2), 60); C.sfx.fan(); await sleep(1500); tg.rm(); return order; } };
G.FZM5 = { holdPads, pop, templeBack, stoneFloor };
})();
