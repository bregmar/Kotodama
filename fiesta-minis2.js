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
    const br = G.FZ_PARTS.torii(1.2, 0xe03a2a); br.position.set(0, 0, -10.5); sc.add(br);
    // Mario (2026-12-17): no se veían todos (en vertical van más juntos para que quepan). Ahora pescan desde la orilla de atrás, de frente a la cámara, todos dentro de la vista
    const P = []; for (let i = 0; i < n; i++) { const a = -Math.PI * (.5 + (n > 1 ? (i / (n - 1) - .5) * (st.portrait ? .29 : .5) : 0)), x = Math.cos(a) * 7.7, z = Math.sin(a) * 7.7, fx = x * .55, fz = z * .55 + .6;
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(x, 0, z); mon.rotation.y = Math.atan2(fx - x, fz - z); sc.add(mon);
      const base = new TH.Vector3(x, 1.15, z).add(new TH.Vector3(fx - x, 0, fz - z).normalize().multiplyScalar(.45)), dir = new TH.Vector3(fx, 2.5, fz).sub(base).normalize(), tip = base.clone().addScaledVector(dir, 2.6);
      const rod = mesh(new TH.CylinderGeometry(.025, .05, 2.6, 6), Mt(0x6b4423)); rod.position.copy(base).addScaledVector(dir, 1.3); rod.lookAt(tip); rod.rotateX(Math.PI / 2); sc.add(rod);
      const fl = new TH.Group(); const fb = mesh(new TH.SphereGeometry(.16, 12, 8), Mt(0xffffff)); fl.add(fb); const ft = mesh(new TH.SphereGeometry(.12, 12, 8), Mt(col(i))); ft.position.y = .1; fl.add(ft); fl.position.set(fx, .08, fz); sc.add(fl);
      const lg = new TH.BufferGeometry().setFromPoints([tip, fl.position.clone()]), line = new TH.Line(lg, new TH.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); sc.add(line);
      P.push({ mon, fl, rod, tip, line, pts: 0, tangled: false, hit: null, cpu: S0.pl[i].kind !== 'human' }); }
    st.look(new TH.Vector3(0, 0, -2.4), 10.5, 7.5); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'wait', bite = 0, t0 = 0; const tick = performance.now();
    const tap = (i) => { const p = P[i]; if (p.tangled || p.hit != null) return; if (state === 'wait') { p.tangled = true; C.sfx.lose(); tg.set(i, '🧶 ¡Enredado!'); p.mon.userData.hitK = .6; } else if (state === 'bite') { p.hit = performance.now() - bite; } };
    const off = C.pads(S0.pl, 'tap', tap); const swimF = (t, dt) => { swim.forEach(s => { s.a += s.s * dt; s.f.position.set(Math.cos(s.a) * s.r, -.05, Math.sin(s.a) * s.r * .8); s.f.rotation.y = -s.a; s.f.userData.tail.rotation.y = Math.sin(t * 8) * .4; }); P.forEach((p, i) => { p.fl.position.y = .08 + Math.sin(t * 2 + i) * .03 - (state === 'bite' && p.hit == null ? .2 : 0); const a = p.line.geometry.attributes.position; a.setXYZ(1, p.fl.position.x, p.fl.position.y + .1, p.fl.position.z); a.needsUpdate = true; }); return false; };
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
      const drumG = new TH.Group(); drumG.position.set(x, 0, 2.3); sc.add(drumG); const body = mesh(new TH.CylinderGeometry(.85, .85, 1, 24), Mt(0x8a3a1a)); body.rotation.x = Math.PI / 2; body.position.y = 1; drumG.add(body); const skin = mesh(new TH.CircleGeometry(.8, 24), Mt(0xf3e9d2)); skin.position.set(0, 1, -.51); skin.rotation.y = Math.PI; drumG.add(skin);
      const ring = mesh(new TH.RingGeometry(.55, .75, 32), new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .9 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .05, 0); sc.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(x, 0, 3.5); mon.rotation.y = Math.PI; sc.add(mon);
      const notes = chart.map(tn => { const s = C.emojiSprite('', .9, X().COLS[i]); s.position.set(x, .4, -L); s.visible = false; sc.add(s); return { s, tn, done: false }; });
      P.push({ x, mon, ring, notes, sc: 0, combo: 0, cpu: S0.pl[i].kind !== 'human', skill: rnd(.08, .17) }); }
    // Mario (2026-12-17): los de las orillas no se veían; cámara más lejos y más desde arriba para ver cuándo la nota pasa por el círculo
    { const a = (st.cam && st.cam.aspect) || 1.4, tf = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), half = (n - 1) * W / 2 + 2, D = Math.max(half / (tf * a), 6.6 / tf) * 1.1, el = 52 * Math.PI / 180, pz = st.portrait ? 1.3 : 1, ph = st.portrait ? 1.25 : 1;
      st.look(new TH.Vector3(0, 0, -.6), D * Math.cos(el) / pz, D * Math.sin(el) / ph); st.camP.copy(st.camT); }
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
MINI.caballitos = { n: 'Carrera de Caballitos', e: '🐴', d: 'Cada quien monta un caballito de juguete. Alterna ◀ ▶ para galopar: arranca despacio y va tomando vuelo poco a poco. Cuando se acerque una valla, el botón ⤴️ brilla: tócalo a tiempo para saltarla. Si chocas, te tambaleas un momento y la brincas con ⤴️. ¡Gana quien cruce primero la meta!', how: () => '◀ ▶ alterna para galopar · ⤴️ salta las vallas',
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
    // controles: ◀ ⤴️ ▶ (alternar para galopar, botón del centro para saltar)
    const box = document.createElement('div'); box.className = 'fz-pads'; const hs = S0.pl.map((p, i) => i).filter(i => S0.pl[i].kind === 'human'), btnJ = {};
    const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
    hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad2 fz-pad3 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
      el.innerHTML = `<button data-s="0">◀</button><button data-s="2" class="fz-jmp">⤴️</button><button data-s="1">▶</button>`; box.appendChild(el); btnJ[i] = el.querySelector('.fz-jmp');
      el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); input(i, +b.dataset.s); })); });
    const kd = (e) => { if (e.repeat) return; const m = { ArrowLeft: [0, 0], ArrowRight: [0, 1], ArrowUp: [0, 2], ' ': [0, 2], a: [1, 0], d: [1, 1], w: [1, 2] }[e.key]; if (m && hs[m[0]] != null) input(hs[m[0]], m[1]); };
    addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box); const off = () => { box.remove(); removeEventListener('keydown', kd); };
    let go = false, T0 = 0; const vmax = () => 5 + Math.min(6, T0 * .55); // arranca lento y va tomando vuelo
    const press = (i, s) => { const p = P[i]; if (p.done != null || s === p.last || p.stun > 0) return; p.last = s; p.v = Math.min(vmax(), p.v + 1.15 * Math.max(.15, 1 - p.v / vmax())); if (Math.random() < .3) C.tone(rnd(300, 380), 0, .06, 'sine', .03); };
    const jump = (i) => { const p = P[i]; if (p.done != null || p.y > 0 || p.vy > 0) return; p.vy = 6.2; p.stun = 0; p.v = Math.max(p.v, 4.2); C.sfx.jump(); };
    const input = (i, s) => { if (!go) return; if (s === 2) jump(i); else press(i, s); };
    const nextF = (p) => { for (const fz of fences) if (fz - .6 > p.z) return fz; return null; };
    await C.countdown(); go = true; let order = [];
    P.forEach(p => { p.stun = 0; p.skill = rnd(.75, .95); p.jAt = null; p.rate = rnd(5.5, 7.5); });
    await F.runLoop(st, (t, dt) => { T0 = t; P.forEach((p, i) => { const nf = nextF(p), dist = nf == null ? 99 : nf - .6 - p.z;
        if (p.cpu && p.done == null) { p.acc += dt * p.rate; while (p.acc > 1) { p.acc -= 1; press(i, 1 - Math.max(0, p.last)); }
          if (nf != null && p.jAt !== nf && p.y <= 0) { const want = Math.max(.6, p.v * rnd(.18, .4)); if (dist < want) { p.jAt = nf; if (Math.random() < p.skill || p.stun > 0) jump(i); } } }
        if (btnJ[i]) btnJ[i].classList.toggle('fz-on', dist < 7 && p.y <= 0 && p.done == null);
        if (p.stun > 0) { p.stun -= dt; if (p.cpu && p.stun <= .2) jump(i); }
        p.v *= Math.pow(.6, dt); const z0 = p.z; p.z += p.v * dt; p.ph += p.v * dt * 1.8;
        fences.forEach(fz => { if (z0 < fz - .6 && p.z >= fz - .6 && p.y < .35) { p.v = 0; p.z = fz - 1.8; p.stun = .7; p.jAt = null; C.sfx.bump(); p.mon.userData.hitK = 1; st.burst(new TH.Vector3(lx(i), .6, -fz), ['#ff4d6d', '#fff'], 10, { spd: 3 }); } });
        if (p.y > 0 || p.vy > 0) { p.vy -= 16 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (!p.y) { p.vy = 0; C.sfx.land(); } }
        p.g.position.set(lx(i) + (p.stun > 0 ? Math.sin(t * 40) * .06 : 0), p.y, -p.z); p.h.rotation.x = p.y > 0 ? -.25 : Math.sin(p.ph) * .25 * Math.min(1, p.v / 6); p.mon.userData.lean = Math.sin(p.ph) * .2;
        if (p.done == null && p.z >= L) { p.done = t; order.push(i); C.sfx.fan(); st.confetti(p.g.position.clone().setY(2), 40); } });
      // la cámara encuadra a todos los caballitos (no solo al de adelante)
      const zs = P.filter(p => p.done == null).map(p => p.z), Z2 = zs.length ? zs : P.map(p => p.z), lo = Math.min(...Z2), hi = Math.max(...Z2), sp = Math.min(30, hi - lo);
      st.look(new TH.Vector3(0, 0, -Math.min(L, lo * .35 + hi * .65) - 2), 9 + n + sp * 1.05, 6 + sp * .6); if (order.length === n || t > 55) { P.map((p, i) => i).filter(i => !order.includes(i)).sort((a, b) => P[b].z - P[a].z).forEach(i => order.push(i)); return true; } });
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
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (Math.hypot(p.v.x, p.v.z) > .5) C.turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt); p.mon.userData.lean = Math.min(.3, Math.hypot(p.v.x, p.v.z) * .04); tg.set(i, `${p.wet > 0 ? '💧' : '🏮'} ${p.sc}`); });
      for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.o.position.y += d.vy * dt; d.o.rotation.y += dt * 2; d.sh.scale.setScalar(Math.max(.3, 1.4 - d.o.position.y / 12));
        if (d.o.position.y < 1.6) { const who = P.findIndex(p => Math.hypot(p.mon.position.x - d.o.position.x, p.mon.position.z - d.o.position.z) < .95); if (who >= 0 || d.o.position.y < .3) { if (who >= 0) { const p = P[who]; if (d.kind === 'cloud') { p.wet = 2; C.sfx.lose(); st.burst(d.o.position.clone(), '#7ab8ff', 20, { spd: 3, g: 6 }); } else { p.sc += d.kind === 'gold' ? 3 : 1; C.sfx.coin(d.kind === 'gold' ? 3 : 1); p.mon.userData.hitK = .5; st.burst(d.o.position.clone(), d.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#ff4d4d', '#ffd45a'], 14, { spd: 3 }); } } else if (d.kind === 'cloud') st.burst(d.o.position.clone(), '#7ab8ff', 10, { spd: 2, g: 6 }); sc.remove(d.o); sc.remove(d.sh); drops.splice(k, 1); } } }
      tg.place(); return t >= D; });
    off(); ck.rm(); drops.forEach(d => { sc.remove(d.o); sc.remove(d.sh); }); await sleep(1200); tg.rm(); return F.rankBy(n, i => P[i].sc);
  } };

// 9) El sumo ahora vive en fiesta-minis-sumo.js («¡Hakkeyoi! Gran Sumo», dohyō completo)

// ===================== 10) Memoria de linternas (memoria) =====================
MINI.memoria = { n: 'Memoria de Linternas', e: '🧠', d: 'Tanuki enciende las linternas de la izquierda y la derecha en un orden. ¡Repite el orden con tus dos botones! Cada ronda es más larga; si te equivocas, quedas fuera.', how: () => '◀ ▶ Repite el orden',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#1a1a3a', '#3a2a5a', '#7a4a6a'); st.setScene(sc); const n = S0.pl.length, W = 3;
    F.floor(sc, 0x2a2a3a, 80); const big = [0, 1].map(s => { const l = mesh(new TH.SphereGeometry(1.2, 24, 16), Mt(s ? 0x2b6cd6 : 0xd7261e, { emissive: s ? 0x2b6cd6 : 0xd7261e, emissiveIntensity: .15 })); l.scale.y = 1.25; l.position.set(s ? 3 : -3, 4.5, -5); sc.add(l); const g = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: s ? 0x6ab8ff : 0xff6a4a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); g.scale.setScalar(6); g.position.copy(l.position); sc.add(g); return { l, g }; });
    const tan = G.FZ_TANUKI(); tan.position.set(0, 0, -5); sc.add(tan);
    const P = []; for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, 0, 2); mon.rotation.y = Math.PI; sc.add(mon);
      const mini = [0, 1].map(s => { const l = mesh(new TH.SphereGeometry(.28, 14, 10), Mt(s ? 0x2b6cd6 : 0xd7261e, { emissive: s ? 0x2b6cd6 : 0xd7261e, emissiveIntensity: .1 })); l.position.set(x + (s ? .6 : -.6), 2.3, 2); sc.add(l); return l; });
      P.push({ mon, mini, alive: true, pos: 0, best: 0, cpu: S0.pl[i].kind !== 'human' }); }
    G.FZ_FIT(st, new TH.Vector3(0, 2, 0), 6.5 + n * .6, 2.8, (n - 1) / 2 * W + 1.1, 2); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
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
