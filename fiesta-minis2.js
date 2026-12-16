// Kotodama: minijuegos de la Fiesta Kotodama, tanda 2 (diseños propios: pesca, taiko, caballitos, linternas, sumo, memoria)
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const koi = (c = 0xff7a1a) => { const TH = T(), g = new TH.Group(); const b = mesh(new TH.SphereGeometry(.35, 16, 12), Mt(c, { roughness: .3 })); b.scale.set(.6, .5, 1.3); g.add(b); const sp = mesh(new TH.SphereGeometry(.18, 10, 8), Mt(0xffffff)); sp.position.set(0, .12, .1); sp.scale.set(1, .5, 1.4); g.add(sp);
  const tail = mesh(new TH.ConeGeometry(.22, .4, 4), Mt(c)); tail.rotation.x = -Math.PI / 2; tail.position.z = -.55; tail.scale.x = .3; g.add(tail); g.userData.tail = tail; return g; };

// ===================== 5) Pesca de koi (reflejos) =====================
MINI.pesca = { n: 'Pesca de Koi', e: '🎣', d: 'Espera con calma… cuando el flotador se hunda y aparezca «¡PICA!», toca lo más rápido que puedas. Si tocas antes de tiempo, se te enreda la línea en esa ronda. 5 rondas.', how: () => '👆 Toca cuando pique',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#7cc8ff', '#d4f0ff', '#f6fff0'); st.setScene(sc); const n = S0.pl.length;
    F.floor(sc, 0x7fb069, 120); const pond = mesh(new TH.CircleGeometry(7, 48), Mt(0x2f8fc4, { roughness: .1, metalness: .2 })); pond.rotation.x = -Math.PI / 2; pond.position.y = .03; sc.add(pond);
    const rim = mesh(new TH.TorusGeometry(7, .35, 8, 48), Mt(0x9c978c)); rim.rotation.x = Math.PI / 2; rim.position.y = .1; sc.add(rim);
    for (let k = 0; k < 8; k++) { const pad = mesh(new TH.CircleGeometry(.6, 16), Mt(0x3e9a4a)); pad.rotation.x = -Math.PI / 2; pad.position.set(rnd(-5, 5), .05, rnd(-5, 2)); sc.add(pad); }
    const swim = []; for (let k = 0; k < 7; k++) { const f = koi([0xff7a1a, 0xffffff, 0xd7261e, 0xffc21a][k % 4]); f.position.y = -.1; sc.add(f); swim.push({ f, a: rnd(0, 6), r: rnd(2, 5.5), s: rnd(.3, .6) }); }
    const br = G.FZ_PARTS.torii(1.2, 0xe03a2a); br.position.set(0, 0, -8); sc.add(br);
    const P = []; for (let i = 0; i < n; i++) { const a = Math.PI * (.25 + .5 * (n > 1 ? i / (n - 1) : .5)), x = -Math.cos(a) * 8.2, z = Math.sin(a) * 3.2 + 1.5;
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(x, 0, z); mon.rotation.y = Math.atan2(-x, -z + 1); sc.add(mon);
      const rod = mesh(new TH.CylinderGeometry(.03, .05, 3, 6), Mt(0x6b4423)); rod.position.set(x * .9, 1.6, z * .9); rod.lookAt(x * .45, 2.6, z * .45 - 1); rod.rotateX(Math.PI / 2); sc.add(rod);
      const fl = new TH.Group(); const fb = mesh(new TH.SphereGeometry(.16, 12, 8), Mt(0xffffff)); fl.add(fb); const ft = mesh(new TH.SphereGeometry(.12, 12, 8), Mt(col(i))); ft.position.y = .1; fl.add(ft); fl.position.set(x * .45, .08, z * .45 - 1); sc.add(fl);
      P.push({ mon, fl, rod, pts: 0, tangled: false, hit: null, cpu: S0.pl[i].kind !== 'human' }); }
    st.look(new TH.Vector3(0, 0, 1.2), 7.5, 6.5); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'wait', bite = 0, t0 = 0; const tick = performance.now();
    const tap = (i) => { const p = P[i]; if (p.tangled || p.hit != null) return; if (state === 'wait') { p.tangled = true; C.sfx.lose(); tg.set(i, '🧶 ¡Enredado!'); p.mon.userData.hitK = .6; } else if (state === 'bite') { p.hit = performance.now() - bite; } };
    const off = C.pads(S0.pl, 'tap', tap); const swimF = (t, dt) => { swim.forEach(s => { s.a += s.s * dt; s.f.position.set(Math.cos(s.a) * s.r, -.05, Math.sin(s.a) * s.r * .8); s.f.rotation.y = -s.a; s.f.userData.tail.rotation.y = Math.sin(t * 8) * .4; }); P.forEach((p, i) => { p.fl.position.y = .08 + Math.sin(t * 2 + i) * .03 - (state === 'bite' && p.hit == null ? .2 : 0); }); return false; };
    F.runLoop(st, (t, dt) => { swimF(t, dt); return !S0.st || state === 'end'; });
    await C.countdown();
    for (let r = 0; r < 5; r++) { P.forEach((p, i) => { p.tangled = false; p.hit = null; tg.set(i, '⭐'.repeat(p.pts) || '·'); }); tg.place(); state = 'wait'; await C.banner(`Ronda ${r + 1} de 5`, 700);
      const wait = rnd(1.6, 4.2); const fakes = ri(3); for (let k = 0; k < fakes; k++) setTimeout(() => { if (state !== 'wait') return; P.forEach(p => p.fl.position.y -= .08); C.tone(260, 0, .08, 'sine', .08); P.forEach((p, i) => { if (p.cpu && Math.random() < .07) tap(i); }); }, rnd(400, wait * 900));
      await sleep(wait * 1000); state = 'bite'; bite = performance.now(); C.sfx.go(); const ex = C.emojiSprite('❗', 1.6); ex.position.set(0, 3, 0); st.s.add(ex); C.banner('<b class="big">¡PICA!</b>', 700, 'cd');
      P.forEach((p, i) => { if (p.cpu && !p.tangled) setTimeout(() => tap(i), rnd(260, 620)); });
      await sleep(1300); state = 'show'; st.s.remove(ex);
      const ok = P.map((p, i) => i).filter(i => P[i].hit != null).sort((a, b) => P[a].hit - P[b].hit); if (ok.length) { const w = ok[0], p = P[w]; p.pts++; C.sfx.coin(2); const fish = koi(0xff7a1a); fish.position.copy(p.fl.position); st.s.add(fish);
        const from = p.fl.position.clone(), to = p.mon.position.clone().setY(1.5); await st.tween(600, (k) => { fish.position.lerpVectors(from, to, k); fish.position.y += Math.sin(k * Math.PI) * 3; fish.rotation.x += .3; }); st.s.remove(fish); st.burst(to, ['#ff7a1a', '#fff', '#3dd6ff'], 20, { spd: 3 }); p.mon.userData.hitK = 1;
        ok.forEach(i => tg.set(i, `${(P[i].hit / 1000).toFixed(2)} s`)); tg.place(); } else await C.banner('Nadie atrapó al koi…', 800);
      await sleep(900); }
    state = 'end'; off(); P.forEach((p, i) => tg.set(i, '🐟 ' + p.pts)); tg.place(); await sleep(1300); tg.rm(); return F.rankBy(n, i => P[i].pts * 10 - (P[i].hit || 2000) / 1000);
  } };

// ===================== 6) Tambores taiko (ritmo) =====================
MINI.taiko = { n: 'Tambores Taiko', e: '🥁', d: 'Las notas bajan por tu carril. Toca justo cuando lleguen al tambor. ¡Perfecto vale más que bien!', how: () => '👆 Toca al ritmo',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a1a4a', '#6a3a7a', '#ff9a6b'); st.setScene(sc); const n = S0.pl.length, W = 2.6, L = 14, SPD = 7;
    F.floor(sc, 0x3a2a2a, 80); for (let k = 0; k < 14; k++) { const ch = C.emojiSprite('🏮', 1.3); ch.position.set(-14 + k * 2.2, 6 + Math.sin(k) * .4, -10); sc.add(ch); }
    const P = []; const bpm = 116, beat = 60 / bpm; const chart = []; let tt = 1.5; while (tt < 19) { chart.push(tt); tt += beat * [1, 1, .5, 2, 1][ri(5)]; }
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W);
      const lane = mesh(new TH.PlaneGeometry(W * .8, L), Mt(0x1a1424, { roughness: .4, emissive: col(i), emissiveIntensity: .08 })); lane.rotation.x = -Math.PI / 2; lane.position.set(x, .02, -L / 2 + 1); sc.add(lane);
      const drumG = new TH.Group(); drumG.position.set(x, 0, 1.4); sc.add(drumG); const body = mesh(new TH.CylinderGeometry(.85, .85, 1, 24), Mt(0x8a3a1a)); body.rotation.x = Math.PI / 2; body.position.y = 1; drumG.add(body); const skin = mesh(new TH.CircleGeometry(.8, 24), Mt(0xf3e9d2)); skin.position.set(0, 1, -.51); skin.rotation.y = Math.PI; drumG.add(skin);
      const ring = mesh(new TH.RingGeometry(.55, .75, 32), new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .9 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .05, 0); sc.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(x, 0, 2.6); mon.rotation.y = Math.PI; sc.add(mon);
      const notes = chart.map(tn => { const s = C.emojiSprite('', .9, X().COLS[i]); s.position.set(x, .4, -L); s.visible = false; sc.add(s); return { s, tn, done: false }; });
      P.push({ x, mon, ring, notes, sc: 0, combo: 0, cpu: S0.pl[i].kind !== 'human', skill: rnd(.08, .17) }); }
    st.look(new TH.Vector3(0, 0, -3), 9 + n * .8, 7); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let now = 0;
    const tap = (i) => { const p = P[i]; C.tone(90, 0, .18, 'sine', .25, 55); p.mon.userData.hitK = .6; p.ring.scale.setScalar(1.3); const nt = p.notes.find(q => !q.done && Math.abs(q.tn - now) < .25);
      if (!nt) { p.combo = 0; return; } nt.done = true; nt.s.visible = false; const e = Math.abs(nt.tn - now); const pts = e < .09 ? 3 : 1; p.sc += pts + Math.min(2, Math.floor(p.combo / 5)); p.combo++; tg.set(i, `${pts === 3 ? '¡Perfecto!' : 'Bien'} · ${p.sc}`);
      st.burst(new TH.Vector3(p.x, .6, 0), pts === 3 ? ['#ffd45a', '#fff'] : [X().COLS[i]], pts === 3 ? 18 : 8, { spd: 3, size: .4 }); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); const ck = F.clock(21);
    let lastBeat = -1; await F.runLoop(st, (t, dt) => { now = t; ck.set(t); const b = Math.floor(t / beat); if (b !== lastBeat) { lastBeat = b; if (b % 2 === 0) X().tone(55, 0, .12, 'sine', .12); }
      P.forEach((p, i) => { p.ring.scale.multiplyScalar(Math.pow(.02, dt)); if (p.ring.scale.x < 1) p.ring.scale.setScalar(1);
        p.notes.forEach(q => { const dz = (q.tn - t) * SPD; if (q.done) return; if (dz > L) { q.s.visible = false; return; } if (dz < -1.2) { q.done = true; q.s.visible = false; p.combo = 0; return; } q.s.visible = true; q.s.position.z = -dz; });
        if (p.cpu) p.notes.forEach(q => { if (!q.done && !q.plan) { q.plan = true; if (Math.random() < .9) setTimeout(() => tap(i), Math.max(0, (q.tn - t + rnd(-p.skill, p.skill)) * 1000)); } }); });
      tg.place(); return t > 21; });
    off(); ck.rm(); P.forEach(p => p.notes.forEach(q => sc.remove(q.s))); P.forEach((p, i) => tg.set(i, '🥁 ' + p.sc)); tg.place(); await sleep(1400); tg.rm(); return F.rankBy(n, i => P[i].sc);
  } };

// ===================== 7) Carrera de caballitos (alternar) =====================
MINI.caballitos = { n: 'Carrera de Caballitos', e: '🐴', d: 'Cada quien monta un caballito de juguete. Alterna los dos botones para galopar. Si llegas rápido a una valla la saltas; si vas lento, tropiezas.', how: () => '◀ ▶ Alterna rápido',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fd3ff', '#e2f6ff', '#fff6dc'); st.setScene(sc); const n = S0.pl.length, LW = 2.8, L = 90;
    F.floor(sc, 0x8fd16a, 300); const track = mesh(new TH.PlaneGeometry(n * LW + 1, L + 20), Mt(0xd9b07a, { roughness: 1 })); track.rotation.x = -Math.PI / 2; track.position.set(0, .01, -L / 2 + 4); sc.add(track);
    const fences = [20, 42, 64, 80]; const lx = (i) => F.laneX(i, n, LW);
    fences.forEach(z => { for (let i = 0; i < n; i++) { const f = new TH.Group(); [-.9, .9].forEach(x => f.add(mesh(new TH.BoxGeometry(.12, .8, .12), Mt(0xffffff), x, .4, 0))); f.add(mesh(new TH.BoxGeometry(1.9, .14, .1), Mt(0xff4d6d), 0, .6, 0)); f.position.set(lx(i), 0, -z); sc.add(f); } });
    for (let k = 0; k < 40; k++) { const t2 = G.FZ_PARTS.tree(k % 3 === 0, rnd(1, 1.5)); t2.position.set((k % 2 ? 1 : -1) * (n * LW / 2 + rnd(2, 14)), 0, -rnd(-6, L + 10)); sc.add(t2); }
    const finM = mesh(new TH.PlaneGeometry(n * LW, 1), new TH.MeshBasicMaterial({ color: 0xffffff })); finM.rotation.x = -Math.PI / 2; finM.position.set(0, .03, -L); sc.add(finM); const ar = G.FZ_PARTS.torii(1.6, 0xffc21a); ar.position.set(0, 0, -L); sc.add(ar);
    const horse = (c) => { const g = new TH.Group(), wood = Mt(c, { roughness: .5 }); const b = mesh(new TH.BoxGeometry(.6, .5, 1.4), wood, 0, .9, 0); g.add(b); const nk = mesh(new TH.BoxGeometry(.35, .7, .35), wood, 0, 1.3, -.6); nk.rotation.x = -.4; g.add(nk); const hd = mesh(new TH.BoxGeometry(.4, .35, .65), wood, 0, 1.6, -.9); g.add(hd);
      const mane = mesh(new TH.BoxGeometry(.12, .5, .5), Mt(0x3a2618), 0, 1.5, -.55); g.add(mane); [-.3, .3].forEach(x => [-.5, .5].forEach(z => g.add(mesh(new TH.CylinderGeometry(.06, .06, .6, 6), Mt(0x6b4423), x, .45, z)))); const rk = mesh(new TH.TorusGeometry(1.2, .06, 6, 24, Math.PI * .5), Mt(0x6b4423)); rk.rotation.set(0, Math.PI / 2, Math.PI * 1.25); rk.position.y = 1.3; g.add(rk);
      const st2 = mesh(new TH.ConeGeometry(.1, .4, 6), Mt(0xffffff), 0, 1.9, -.8); g.add(st2); return g; };
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const h = horse(col(i)); g.add(h); const mon = await C.makeMon(S0.pl[i].c, 1); mon.position.set(0, 1.1, .1); mon.rotation.y = Math.PI; g.add(mon); g.position.set(lx(i), 0, 0); sc.add(g); P.push({ g, h, mon, z: 0, v: 0, y: 0, vy: 0, last: -1, done: null, cpu: S0.pl[i].kind !== 'human', rate: rnd(7, 10), acc: 0, ph: 0 }); }
    st.look(new TH.Vector3(0, 0, -4), 8 + n * 1.2, 5.5); st.camP.copy(st.camT);
    const press = (i, s) => { const p = P[i]; if (p.done != null || s === p.last) return; p.last = s; p.v = Math.min(17, p.v + 1.1); if (Math.random() < .3) C.tone(rnd(300, 380), 0, .06, 'sine', .03); };
    const off = F.pads2(S0.pl, press); await C.countdown(); let order = [];
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { if (p.cpu && p.done == null) { p.acc += dt * p.rate; while (p.acc > 1) { p.acc -= 1; press(i, 1 - Math.max(0, p.last)); } }
        p.v *= Math.pow(.45, dt); const z0 = p.z; p.z += p.v * dt; p.ph += p.v * dt * 1.8;
        fences.forEach(fz => { if (z0 < fz - .9 && p.z >= fz - .9 && p.y <= 0) { if (p.v > 9) { p.vy = 5.5; C.sfx.jump(); } else { p.v = 1; p.z = fz - 1; C.sfx.bump(); p.mon.userData.hitK = 1; st.burst(new TH.Vector3(lx(i), .6, -fz), ['#ff4d6d', '#fff'], 10, { spd: 3 }); } } });
        if (p.y > 0 || p.vy > 0) { p.vy -= 16 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (!p.y) { p.vy = 0; C.sfx.land(); } }
        p.g.position.set(lx(i), p.y, -p.z); p.h.rotation.x = Math.sin(p.ph) * .25 * Math.min(1, p.v / 6); p.mon.userData.lean = Math.sin(p.ph) * .2;
        if (p.done == null && p.z >= L) { p.done = t; order.push(i); C.sfx.fan(); st.confetti(p.g.position.clone().setY(2), 40); } });
      const lead = Math.max(...P.map(p => p.z)); st.look(new TH.Vector3(0, 0, -Math.min(L, lead) - 3), 8 + n * 1.2, 5.5); if (order.length === n || t > 40) { P.map((p, i) => i).filter(i => !order.includes(i)).sort((a, b) => P[b].z - P[a].z).forEach(i => order.push(i)); return true; } });
    off(); await sleep(1200); return order;
  } };

// ===================== 8) Lluvia de linternas (recolectar) =====================
MINI.linternas = { n: 'Lluvia de Linternas', e: '🏮', d: 'Caen linternas del cielo: atrápalas con tu palanca. Las doradas valen 3. ¡Cuidado con las nubes de lluvia, te dejan mojado y lento!', how: () => '🕹️ Muévete',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#1c2a5a', '#4a3a7a', '#ff9a6b'); st.setScene(sc); const n = S0.pl.length, R = 7;
    F.floor(sc, 0x3a5a3a, 100); const plaza = mesh(new TH.CylinderGeometry(R + .4, R + .6, .3, 48), Mt(0xc9b78a), 0, .15, 0); sc.add(plaza);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, l = G.FZ_PARTS.lanternStone(1.2); l.position.set(Math.cos(a) * (R + 1.6), 0, Math.sin(a) * (R + 1.6)); sc.add(l); }
    for (let k = 0; k < 60; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, opacity: .6, depthWrite: false })); s.position.set(rnd(-40, 40), rnd(8, 25), rnd(-40, -10)); s.scale.setScalar(rnd(.2, .6)); sc.add(s); }
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .7; const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(Math.cos(a) * 3, .3, Math.sin(a) * 3); sc.add(mon); const ring = mesh(new TH.RingGeometry(.6, .8, 24), new TH.MeshBasicMaterial({ color: col(i) })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; mon.add(ring); P.push({ mon, in: [0, 0], v: new TH.Vector3(), sc: 0, wet: 0, cpu: S0.pl[i].kind !== 'human', tgt: null }); }
    st.look(new TH.Vector3(0, 0, .5), 11, 12); st.camP.copy(st.camT);
    const drops = []; const spawn = () => { const k = Math.random(), kind = k < .14 ? 'cloud' : k < .3 ? 'gold' : 'red'; const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * (R - .6); let o;
      if (kind === 'cloud') { o = new TH.Group(); for (let j = 0; j < 3; j++) o.add(mesh(new TH.SphereGeometry(.5, 10, 8), Mt(0x55607a), (j - 1) * .5, 0, 0)); } else { o = G.FZ_PARTS.daruma ? new TH.Group() : new TH.Group(); const ch = mesh(new TH.SphereGeometry(.38, 14, 10), Mt(kind === 'gold' ? 0xffd45a : 0xd7261e, { emissive: kind === 'gold' ? 0x8a6a00 : 0x6a0a00, emissiveIntensity: .6 })); ch.scale.y = 1.25; o.add(ch); }
      o.position.set(Math.cos(a) * r, 12, Math.sin(a) * r); sc.add(o); const sh = mesh(new TH.CircleGeometry(.5, 16), new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25 })); sh.rotation.x = -Math.PI / 2; sh.position.set(o.position.x, .32, o.position.z); sc.add(sh); drops.push({ o, sh, kind, vy: -rnd(3.5, 5) }); };
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; }); await C.countdown(); const D = 30, ck = F.clock(D); let acc = 0;
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    await F.runLoop(st, (t, dt) => { ck.set(t); acc += dt * (1.6 + t * .06); while (acc > 1) { acc -= 1; spawn(); }
      P.forEach((p, i) => { if (p.cpu) { if (!p.tgt || !p.tgt.o.parent || p.tgt.kind === 'cloud') p.tgt = drops.filter(d => d.kind !== 'cloud').sort((a, b) => a.o.position.distanceTo(p.mon.position) - b.o.position.distanceTo(p.mon.position))[0]; if (p.tgt) { const d = p.tgt.o.position.clone().sub(p.mon.position); d.y = 0; const l = d.length() || 1; p.in = [d.x / l * .9, d.z / l * .9]; } }
        const sp = p.wet > 0 ? 2.5 : 7; p.wet -= dt; p.v.x += (p.in[0] * sp - p.v.x) * Math.min(1, dt * 8); p.v.z += (p.in[1] * sp - p.v.z) * Math.min(1, dt * 8); p.mon.position.x += p.v.x * dt; p.mon.position.z += p.v.z * dt;
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (Math.hypot(p.v.x, p.v.z) > .5) p.mon.rotation.y = Math.atan2(p.v.x, p.v.z); p.mon.userData.lean = Math.min(.3, Math.hypot(p.v.x, p.v.z) * .04); tg.set(i, `${p.wet > 0 ? '💧' : '🏮'} ${p.sc}`); });
      for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.o.position.y += d.vy * dt; d.o.rotation.y += dt * 2; d.sh.scale.setScalar(Math.max(.3, 1.4 - d.o.position.y / 12));
        if (d.o.position.y < 1.6) { const who = P.findIndex(p => Math.hypot(p.mon.position.x - d.o.position.x, p.mon.position.z - d.o.position.z) < .95); if (who >= 0 || d.o.position.y < .3) { if (who >= 0) { const p = P[who]; if (d.kind === 'cloud') { p.wet = 2; C.sfx.lose(); st.burst(d.o.position.clone(), '#7ab8ff', 20, { spd: 3, g: 6 }); } else { p.sc += d.kind === 'gold' ? 3 : 1; C.sfx.coin(d.kind === 'gold' ? 3 : 1); p.mon.userData.hitK = .5; st.burst(d.o.position.clone(), d.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#ff4d4d', '#ffd45a'], 14, { spd: 3 }); } } else if (d.kind === 'cloud') st.burst(d.o.position.clone(), '#7ab8ff', 10, { spd: 2, g: 6 }); sc.remove(d.o); sc.remove(d.sh); drops.splice(k, 1); } } }
      tg.place(); return t >= D; });
    off(); ck.rm(); drops.forEach(d => { sc.remove(d.o); sc.remove(d.sh); }); await sleep(1200); tg.rm(); return F.rankBy(n, i => P[i].sc);
  } };

// ===================== 9) Sumo en el dohyō (empujar) =====================
MINI.sumo = { n: 'Sumo de Panzas', e: '🤼', d: 'Todos en el ring de sumo. Muévete con la palanca y empuja a los demás fuera del círculo. ¡El último adentro gana!', how: () => '🕹️ Empuja',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffcf8a', '#fff0d6', '#fff8ec'); st.setScene(sc); const n = S0.pl.length, R = 5;
    F.floor(sc, 0x6b4a2a, 80); const base = mesh(new TH.BoxGeometry(14, 1, 14), Mt(0xd9c49a, { roughness: 1 }), 0, .5, 0); sc.add(base); const ropeRing = mesh(new TH.TorusGeometry(R, .18, 8, 64), Mt(0xe8d49a)); ropeRing.rotation.x = Math.PI / 2; ropeRing.position.y = 1.05; sc.add(ropeRing);
    const roof = G.FZ_PARTS.roof(13, 13, 2.2, 0x3a3a3a); roof.position.y = 11; sc.add(roof); [[1, 1, 0x2b6cd6], [-1, 1, 0xd7261e], [1, -1, 0xffffff], [-1, -1, 0x222222]].forEach(([x, z, c]) => { const ts = mesh(new TH.SphereGeometry(.6, 12, 10), Mt(c), x * 6, 10, z * 6); sc.add(ts); });
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; const mon = await C.makeMon(S0.pl[i].c, 1.45); mon.position.set(Math.cos(a) * 2.6, 1, Math.sin(a) * 2.6); mon.rotation.y = Math.atan2(-mon.position.x, -mon.position.z); sc.add(mon);
      const belt = mesh(new TH.TorusGeometry(.55, .09, 6, 20), Mt(col(i))); belt.rotation.x = Math.PI / 2; belt.position.y = .45; mon.add(belt); P.push({ mon, v: new TH.Vector3(), in: [0, 0], alive: true, vy: 0, cpu: S0.pl[i].kind !== 'human', t: rnd(0, 5) }); }
    st.look(new TH.Vector3(0, 1, 0), 10, 9); st.camP.copy(st.camT); const out = [];
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; }); await C.countdown();
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { const pos = p.mon.position; if (!p.alive) { p.vy -= 18 * dt; pos.y += p.vy * dt; pos.addScaledVector(p.v, dt); return; }
        if (p.cpu) { const tg2 = P.map((q, k) => k).filter(k => k !== i && P[k].alive).sort((a, b) => P[a].mon.position.distanceTo(pos) - P[b].mon.position.distanceTo(pos))[0]; let dx = -pos.x * .25, dz = -pos.z * .25; if (tg2 != null) { const q = P[tg2].mon.position; dx += q.x - pos.x; dz += q.z - pos.z; } dx += Math.sin(t * 2 + p.t) * .4; const l = Math.hypot(dx, dz) || 1; p.in = [dx / l * .8, dz / l * .8]; }
        p.v.x += p.in[0] * 16 * dt; p.v.z += p.in[1] * 16 * dt; p.v.multiplyScalar(Math.pow(.25, dt)); pos.x += p.v.x * dt; pos.z += p.v.z * dt; if (Math.hypot(p.v.x, p.v.z) > .4) p.mon.rotation.y = Math.atan2(p.v.x, p.v.z); p.mon.userData.lean = -Math.min(.35, Math.hypot(p.v.x, p.v.z) * .06);
        if (Math.hypot(pos.x, pos.z) > R) { p.alive = false; p.vy = 4; out.push(i); C.sfx.fall(); st.burst(pos.clone(), ['#d9c49a', '#fff'], 20, { spd: 4 }); C.banner(`💨 ¡${C.esc(S0.pl[i].name)} salió del ring!`, 800, 'bad'); } });
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const A = P[a], B = P[b]; if (!A.alive || !B.alive) continue; const d = A.mon.position.clone().sub(B.mon.position); d.y = 0; const l = d.length(); if (l < 1.4 && l > 0) { d.divideScalar(l); const rv = A.v.clone().sub(B.v).dot(d); if (rv < 0) { const j = -rv * 1.9; A.v.addScaledVector(d, j * .5 + 1.4); B.v.addScaledVector(d, -j * .5 - 1.4); C.sfx.bump(); A.mon.userData.hitK = B.mon.userData.hitK = 1; } const push = (1.4 - l) / 2; A.mon.position.addScaledVector(d, push); B.mon.position.addScaledVector(d, -push); } }
      const alive = P.map((p, i) => i).filter(i => P[i].alive); return alive.length <= 1 || t > 45; });
    off(); const alive = P.map((p, i) => i).filter(i => P[i].alive).sort((a, b) => Math.hypot(P[a].mon.position.x, P[a].mon.position.z) - Math.hypot(P[b].mon.position.x, P[b].mon.position.z)); if (alive.length) { st.confetti(P[alive[0]].mon.position.clone().setY(3), 60); C.sfx.fan(); } await sleep(1500); return alive.concat(out.reverse());
  } };

// ===================== 10) Memoria de linternas (memoria) =====================
MINI.memoria = { n: 'Memoria de Linternas', e: '🧠', d: 'Tanuki enciende las linternas de la izquierda y la derecha en un orden. ¡Repite el orden con tus dos botones! Cada ronda es más larga; si te equivocas, quedas fuera.', how: () => '◀ ▶ Repite el orden',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#1a1a3a', '#3a2a5a', '#7a4a6a'); st.setScene(sc); const n = S0.pl.length, W = 3;
    F.floor(sc, 0x2a2a3a, 80); const big = [0, 1].map(s => { const l = mesh(new TH.SphereGeometry(1.2, 24, 16), Mt(s ? 0x2b6cd6 : 0xd7261e, { emissive: s ? 0x2b6cd6 : 0xd7261e, emissiveIntensity: .15 })); l.scale.y = 1.25; l.position.set(s ? 3 : -3, 4.5, -5); sc.add(l); const g = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: s ? 0x6ab8ff : 0xff6a4a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); g.scale.setScalar(6); g.position.copy(l.position); sc.add(g); return { l, g }; });
    const tan = G.FZ_TANUKI(); tan.position.set(0, 0, -5); sc.add(tan);
    const P = []; for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, 2); mon.rotation.y = Math.PI; sc.add(mon);
      const mini = [0, 1].map(s => { const l = mesh(new TH.SphereGeometry(.28, 14, 10), Mt(s ? 0x2b6cd6 : 0xd7261e, { emissive: s ? 0x2b6cd6 : 0xd7261e, emissiveIntensity: .1 })); l.position.set(x + (s ? .6 : -.6), 2.3, 2); sc.add(l); return l; });
      P.push({ mon, mini, alive: true, pos: 0, best: 0, cpu: S0.pl[i].kind !== 'human' }); }
    st.look(new TH.Vector3(0, 2, 0), 6.5 + n * .6, 2.8); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const flash = async (L, ms, s) => { L.l.material.emissiveIntensity = 1.2; L.g.material.opacity = .9; C.tone(s ? 660 : 440, 0, ms / 1000, 'triangle', .1); await sleep(ms); L.l.material.emissiveIntensity = .15; L.g.material.opacity = 0; await sleep(120); };
    const seq = []; let phase = 'show', want = null;
    const press = (i, s) => { const p = P[i]; if (phase !== 'input' || !p.alive || p.pos >= seq.length) return; const m = p.mini[s]; m.material.emissiveIntensity = 1.2; setTimeout(() => m.material.emissiveIntensity = .1, 180); C.tone(s ? 660 : 440, 0, .12, 'triangle', .06);
      if (seq[p.pos] === s) { p.pos++; if (p.pos === seq.length) { p.best = seq.length; tg.set(i, '✅'); C.sfx.coin(1); } } else { p.alive = false; p.outAt = seq.length; tg.set(i, '❌'); C.sfx.lose(); p.mon.userData.hitK = 1; F.toStone && null; } };
    const off = F.pads2(S0.pl, press); await C.countdown();
    for (let round = 1; round <= 12; round++) { seq.push(ri(2)); if (round === 1) seq.push(ri(2)); phase = 'show'; P.forEach((p, i) => { p.pos = 0; if (p.alive) tg.set(i, `Ronda ${round}`); }); tg.place(); await C.banner(`👀 Mira bien: ${seq.length} linternas`, 900);
      const sp = Math.max(260, 520 - round * 25); for (const s of seq) { tan.userData.armR && (tan.userData.armR.rotation.z = s ? -.6 : .9); await flash(big[s], sp, s); }
      phase = 'input'; await C.banner('¡Tu turno!', 500); P.forEach((p, i) => { if (p.cpu && p.alive) { const ok = Math.random() < Math.max(.35, .98 - seq.length * .055); const errAt = ok ? -1 : ri(seq.length); seq.forEach((s, k) => setTimeout(() => press(i, k === errAt ? 1 - s : s), 400 + k * rnd(250, 420))); } });
      const lim = 2 + seq.length * .7; const ck = F.clock(lim); await F.runLoop(st, (t) => { ck.set(t); tg.place(); return t > lim || P.every(p => !p.alive || p.pos >= seq.length); }); ck.rm();
      P.forEach((p, i) => { if (p.alive && p.pos < seq.length) { p.alive = false; p.outAt = seq.length; tg.set(i, '⌛'); } }); phase = 'show'; tg.place(); await sleep(700);
      const alive = P.filter(p => p.alive).length; if (alive <= 1 && n > 1) break; if (!alive) break; }
    off(); P.forEach((p, i) => tg.set(i, `🏮 ${p.best}`)); tg.place(); await sleep(1300); tg.rm(); return F.rankBy(n, i => (P[i].alive ? 100 : 0) + P[i].best);
  } };
})();
