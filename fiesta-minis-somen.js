// Kotodama: minijuegos de la Fiesta, tanda 6 (para todos): Nagashi Sōmen y Yukigassen. Diseños propios.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const M = (c, o) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o || {}));
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
// letrero flotante (+2, ¡Perfecto!, ¡Pica!)
const popCache = {};
const pop = (st, sc, at, txt, color = '#fff') => { const C = X(), TH = T(), key = txt + color; let t = popCache[key]; if (!t) { t = popCache[key] = C.canvasTex(768, 160, (g) => { g.font = '900 92px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#0008'; g.strokeText(txt, 384, 80); g.fillStyle = color; g.fillText(txt, 384, 80); }); }
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(3.6, .75, 1); s.position.copy(at); sc.add(s); const y0 = at.y;
  st.tween(900, (k) => { s.position.y = y0 + k * 1.2; s.material.opacity = 1 - Math.max(0, k - .5) * 2; }).then(() => { sc.remove(s); s.material.dispose(); }); };

// ===================== Nagashi Sōmen: atrapa los fideos que bajan por el bambú =====================
MINI.somen = { n: 'Nagashi Sōmen', e: '🥢', d: 'Por tu caña de bambú bajan fideos con agua fresca. Toca justo cuando pasen por el aro para atraparlos con los palillos: justo a tiempo vale 2. ¡Pero si baja un chile 🌶️ o wasabi 🟢, no lo toques! El fideo rosa dorado vale 3.', how: () => '👆 Toca cuando el fideo pase por el aro',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#7fd3ff', '#d4f1ff', '#f2ffe8'); st.setScene(sc); const n = S0.pl.length, W = 2.4;
    F.floor(sc, 0x8fd16a, 200);
    // bosque de bambú y una casa de té atrás
    for (let k = 0; k < 70; k++) { const side = k % 2 ? 1 : -1, x = side * rnd(n * W / 2 + 2.5, 26), z = rnd(-60, 8), h = rnd(6, 11); const b = mesh(new TH.CylinderGeometry(.12, .14, h, 7), M(k % 3 ? 0x6fbf3a : 0x86cf4a), x, h / 2, z); sc.add(b); for (let j = 0; j < 3; j++) { const lf = mesh(new TH.IcosahedronGeometry(rnd(.6, 1), 0), M(0x4fa63a, { flatShading: true }), x + rnd(-.6, .6), h - j * 1.3, z + rnd(-.6, .6)); lf.scale.y = .45; sc.add(lf); } }
    const house = G.FZ_PARTS.hall(9, 4, 0x8a5a32, 0x3a3a44); house.position.set(0, 0, -44); sc.add(house);
    // carriles: caña de bambú partida a la mitad, en pendiente, con agua que corre
    const L = 30, Y0 = 7.5, Y1 = 1.25, ZC = -1.2, ang = Math.atan2(Y0 - Y1, L); const waterT = C.canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#9fe4ff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,255,255,${rnd(.3, .8)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(10, 40)); } }); waterT.wrapS = waterT.wrapT = TH.RepeatWrapping; waterT.repeat.set(1, 6);
    const lane = (i) => F.laneX(i, n, W), Ls = Math.hypot(L, Y0 - Y1); const posAt = (i, u) => { const y = Y1 + (1 - u) * (Y0 - Y1); return new TH.Vector3(lane(i), y + .18, ZC - (1 - u) * L); };
    const P = [];
    for (let i = 0; i < n; i++) { const g = new TH.Group(); g.position.set(lane(i), (Y0 + Y1) / 2, ZC - L / 2); g.rotation.x = ang; sc.add(g);
      const half = mesh(new TH.CylinderGeometry(.42, .42, Ls + 2, 16, 1, true, Math.PI / 2, Math.PI), M(0x7cc24a, { side: 2, roughness: .5 })); half.rotation.set(Math.PI / 2, 0, 0); half.rotateY(Math.PI); g.add(half);
      for (let k = 0; k < 7; k++) { const nd = mesh(new TH.TorusGeometry(.42, .04, 6, 16, Math.PI), M(0x5a9a32), 0, 0, -Ls / 2 + k * Ls / 6); nd.rotation.z = Math.PI; g.add(nd); }
      const water = new TH.Mesh(new TH.PlaneGeometry(.6, Ls + 2), new TH.MeshStandardMaterial({ map: waterT, transparent: true, opacity: .8, roughness: .1, emissive: 0x5fc8ff, emissiveIntensity: .25 })); water.rotation.x = -Math.PI / 2; water.position.y = -.25; g.add(water);
      // patas de la caña
      for (let k = 0; k < 4; k++) { const z = ZC - L * (k + .5) / 4, y = Y1 + (k + .5) / 4 * (Y0 - Y1); [-1, 1].forEach(sx => { const leg = mesh(new TH.CylinderGeometry(.06, .07, y + .3, 6), M(0x8a6a3a), lane(i) + sx * .45, (y - .2) / 2, z); leg.rotation.z = -sx * .12; sc.add(leg); }); }
      // aro donde se atrapa
      const ring = new TH.Mesh(new TH.TorusGeometry(.62, .07, 8, 28), new TH.MeshStandardMaterial({ color: col(i), emissive: col(i), emissiveIntensity: .6 })); const rp = posAt(i, 1); ring.position.copy(rp).setY(rp.y - .15); ring.rotation.x = ang; sc.add(ring);
      const bowl = mesh(new TH.SphereGeometry(.45, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0xd7261e, { side: 2 }), lane(i) + .8, .75, ZC + 2.3); bowl.scale.setScalar(.7); sc.add(bowl); const ped = mesh(new TH.CylinderGeometry(.18, .22, .75, 10), M(0x8a6a3a), lane(i) + .8, .37, ZC + 2.3); sc.add(ped);
      const chop = new TH.Group(); [-.05, .05].forEach(x => { const c = mesh(new TH.CylinderGeometry(.02, .03, 1.1, 6), M(0xc8a060), x, 0, 0); c.rotation.x = Math.PI / 2; chop.add(c); }); chop.position.copy(rp).add(new TH.Vector3(.55, .5, .6)); sc.add(chop);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(lane(i), 0, ZC + 2.1); mon.rotation.y = Math.PI; sc.add(mon);
      P.push({ mon, ring, chop, bowl, sc: 0, lock: 0, cpu: G.FZ_CPU(S0.pl[i]), plan: [] }); }
    const tg = F.tags(st, P.map(p => p.mon)); const view = () => { const cf = F.camFor(st, n, W, 5); st.look(new TH.Vector3(0, 1.2, -3.2), cf.d + 1.5, cf.h + 6); }; view();
    // la misma secuencia para todos (justo)
    const D = 40, items = []; let t = 1.2; while (t < D - 3) { const r = Math.random(), type = r < .14 ? 'chile' : r < .24 ? 'wasabi' : r < .3 ? 'oro' : 'men'; const travel = 2.7 - (t / D) * 1.1; items.push({ t0: t, arr: t + travel, type }); t += rnd(.75, 1.35) - (t / D) * .3; }
    const LANES = P.map(() => items.map(it => ({ ...it, obj: null, done: false })));
    const GC = { str: new TH.CylinderGeometry(.025, .025, .9, 4), dot: new TH.SphereGeometry(.09, 8, 6), chi: new TH.ConeGeometry(.13, .6, 10), stem: new TH.CylinderGeometry(.03, .03, .14, 6), was: new TH.SphereGeometry(.2, 12, 8) };
    const MC = { men: M(0xfffaf0, { roughness: .4 }), oro: M(0xffb8d8, { roughness: .4, emissive: 0xff7ab0, emissiveIntensity: .4 }), dot: M(0xffd45a, { emissive: 0xffaa00, emissiveIntensity: .6 }), chi: M(0xe8261e, { roughness: .3 }), stem: M(0x3a8a2a), was: M(0x8fd14a, { roughness: .8 }) };
    const sm = (g, m, x = 0, y = 0, z = 0) => { const o = new TH.Mesh(g, m); o.position.set(x, y, z); return o; };
    const makeItem = (type) => { const g = new TH.Group(); if (type === 'men' || type === 'oro') { for (let k = 0; k < 7; k++) { const s2 = sm(GC.str, MC[type], rnd(-.12, .12), rnd(-.04, .06), 0); s2.rotation.x = Math.PI / 2 + rnd(-.25, .25); s2.rotation.z = rnd(-.3, .3); g.add(s2); } if (type === 'oro') g.add(sm(GC.dot, MC.dot, 0, .1, 0)); }
      else if (type === 'chile') { const c = sm(GC.chi, MC.chi); c.rotation.x = Math.PI / 2; g.add(c); g.add(sm(GC.stem, MC.stem, 0, 0, -.35)); }
      else { const w = sm(GC.was, MC.was); w.scale.y = .7; g.add(w); } return g; };
    const tap = (i, tt) => { const p = P[i]; if (p.lock > tt) return; p.chop.rotation.z = .5; setTimeout(() => { p.chop.rotation.z = 0; }, 120);
      const L2 = LANES[i]; let best = null, bd = 9; L2.forEach(it => { if (it.done || !it.obj) return; const d = Math.abs(tt - it.arr); if (d < bd) { bd = d; best = it; } });
      if (!best || bd > .2) { p.lock = tt + .35; C.sfx.bump && C.sfx.bump(); pop(st, sc, p.ring.position.clone().add(new TH.Vector3(0, 1, 0)), '¡Uy!', '#ddd'); return; }
      best.done = true; const at = best.obj.position.clone(); const o = best.obj;
      if (best.type === 'chile' || best.type === 'wasabi') { p.sc -= 2; p.lock = tt + .9; sc.remove(o); st.burst(p.mon.position.clone().setY(1.8), best.type === 'chile' ? ['#ff3a1a', '#ffb31a'] : ['#8fd14a', '#e8ffb0'], 30, { spd: 4 }); pop(st, sc, at.setY(at.y + 1), best.type === 'chile' ? '¡PICA! -2' : '¡WASABI! -2', '#ff6a5a'); act(p.mon, 'fall', 1.2); p.mon.userData.hitK = 1; C.tone(220, 0, .3, 'sawtooth', .06, 120); return; }
      const pts = bd < .08 ? 2 : 1, gain = best.type === 'oro' ? 3 : pts; p.sc += gain; pop(st, sc, at.clone().setY(at.y + 1), (bd < .08 ? '¡Perfecto! ' : '') + '+' + gain, best.type === 'oro' ? '#ffd45a' : bd < .08 ? '#7fffb0' : '#fff');
      C.tone(best.type === 'oro' ? 1320 : 880 + pts * 200, 0, .12, 'sine', .08); if (best.type === 'oro') C.sfx.coin && C.sfx.coin(2);
      const to = p.bowl.position.clone().setY(1.2); st.tween(380, (k) => { o.position.lerpVectors(at, to, k); o.position.y += Math.sin(k * Math.PI) * 1; o.scale.setScalar(1 - k * .4); }).then(() => sc.remove(o)); act(p.mon, 'cheer', .8); };
    const off = C.pads(S0.pl, 'tap', (i) => tap(i, tNow)); let tNow = 0;
    P.forEach((p, i) => { if (p.cpu) p.plan = items.map(it => ({ at: it.arr + (it.type === 'men' || it.type === 'oro' ? (Math.random() < G.FZ_P(p.cpu, .84) ? rnd(-.09, .09) : 99) : (Math.random() < G.FZ_P(p.cpu, .1) ? rnd(-.05, .05) : 99)) })).filter(q => q.at < 90).sort((a, b) => a.at - b.at); });
    await C.countdown(); const ck = F.clock(D);
    await F.runLoop(st, (tt, dt) => { tNow = tt; ck.set(tt); waterT.offset.y = tt * 2.2;
      LANES.forEach((L2, i) => { L2.forEach(it => { if (it.done) return; const u = (tt - it.t0) / (it.arr - it.t0); if (u < 0) return; if (!it.obj) { it.obj = makeItem(it.type); sc.add(it.obj); }
        if (u <= 1.35) { const pp = posAt(i, Math.min(u, 1)); if (u > 1) { pp.z += (u - 1) * 3.2; pp.y -= (u - 1) * 2; } it.obj.position.copy(pp); it.obj.rotation.x = ang; it.obj.rotation.z += dt * 2; } else { it.done = true; sc.remove(it.obj); } });
        const p = P[i]; p.ring.scale.setScalar(1 + .08 * Math.sin(tt * 8)); if (p.cpu) while (p.plan.length && p.plan[0].at <= tt) { p.plan.shift(); tap(i, tt); }
        tg.set(i, `🥢 ${p.sc}`); }); tg.place(); return tt >= D; });
    off(); ck.rm(); tg.rm(); await sleep(500); S0.lastScores = P.map(p => p.sc); const order = F.rankBy(n, i => P[i].sc); const w = P[order[0]]; act(w.mon, 'jump', 2); st.confetti(w.mon.position.clone().setY(2.5), 60); C.sfx.fan(); await sleep(1400); return order; } };

// ===================== Yukigassen: guerra de bolas de nieve =====================
MINI.yukigassen = { n: 'Yukigassen: Guerra de Nieve', e: '☃️', d: 'Guerra de bolas de nieve en la aldea nevada. Tu mira cambia sola de un rival a otro: lanza ❄️ cuando apunte a quien quieras. Si te lanzan a ti verás ⚠️: ¡agáchate 🛡️ detrás de tu muro! Cada golpe vale un punto.', how: () => '🛡️ agáchate · ❄️ lanza',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fb8ff', '#dfeaff', '#ffffff'); st.setScene(sc); sc.fog.near = 30; sc.fog.far = 90; const n = S0.pl.length;
    const snow = M(0xf4f8ff, { roughness: .9 }); const snowT = C.canvasTex(256, 256, (g) => { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 90; k++) { const r = rnd(8, 40); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(170,195,240,.35)'); gr.addColorStop(1, 'rgba(170,195,240,0)'); g.save(); g.translate(rnd(0, 256), rnd(0, 256)); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } }); snowT.wrapS = snowT.wrapT = TH.RepeatWrapping; snowT.repeat.set(14, 14); const fl = new TH.Mesh(new TH.CircleGeometry(80, 48), M(0xffffff, { map: snowT, roughness: .95 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
    // aldea con casas de techo de paja muy inclinado cubiertas de nieve, pinos y faroles nevados
    const gassho = () => { const g = new TH.Group(); g.add(mesh(new TH.BoxGeometry(4, 2, 3), M(0x6b4a2a), 0, 1, 0)); const rf = mesh(new TH.ConeGeometry(3.4, 5, 4), M(0x9a7a4a, { flatShading: true }), 0, 4.4, 0); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .65); g.add(rf); const sn = mesh(new TH.ConeGeometry(3.5, 4.2, 4), snow, 0, 4.9, 0); sn.rotation.y = Math.PI / 4; sn.scale.set(1.02, 1, .68); g.add(sn); for (let k = 0; k < 3; k++) g.add(mesh(new TH.BoxGeometry(.6, .5, .05), M(0xffd98a, { emissive: 0xffa040, emissiveIntensity: .7 }), -1.2 + k * 1.2, 1.1, 1.53)); return g; };
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + .2, r = rnd(20, 26), h = gassho(); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); h.rotation.y = -a - Math.PI / 2; sc.add(h); }
    for (let k = 0; k < 30; k++) { const a = rnd(0, 6.28), r = rnd(12, 30), g = G.FZ_PARTS.pine(rnd(1, 1.6)); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); sc.add(g); const cap = mesh(new TH.ConeGeometry(.9 * g.scale.x, .6, 8), snow, g.position.x, 3.3 * g.scale.x, g.position.z); sc.add(cap); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, L2 = G.FZ_PARTS.lanternStone(1.1); L2.position.set(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5); sc.add(L2); sc.add(mesh(new TH.SphereGeometry(.45, 10, 6, 0, 6.3, 0, 1.4), snow, L2.position.x, 1.75, L2.position.z)); }
    // copos de nieve
    const flakes = []; for (let k = 0; k < 140; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .85, depthWrite: false })); s.scale.setScalar(rnd(.12, .25)); s.position.set(rnd(-18, 18), rnd(0, 14), rnd(-18, 18)); sc.add(s); flakes.push(s); }
    // jugadores en círculo, cada uno detrás de su muro de nieve
    const R = n === 2 ? 5.5 : 6.2, P = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R, z = Math.sin(a) * R; const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(x, 0, z); mon.rotation.y = Math.atan2(-x, -z); sc.add(mon);
      const wall = new TH.Group(); const wb = mesh(new TH.BoxGeometry(2.3, .8, .75), snow, 0, .4, 0); wall.add(wb); for (let k = 0; k < 5; k++) wall.add(mesh(new TH.SphereGeometry(.28, 10, 8), snow, -.9 + k * .45, .8, rnd(-.1, .1))); const fl2 = mesh(new TH.BoxGeometry(2.32, .12, .77), M(col(i)), 0, .2, 0); wall.add(fl2);
      wall.position.set(Math.cos(a) * (R - 1.25), 0, Math.sin(a) * (R - 1.25)); wall.rotation.y = mon.rotation.y; sc.add(wall);
      const ring = new TH.Mesh(new TH.RingGeometry(.55, .75, 28), new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .85 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .03, z); sc.add(ring);
      P.push({ mon, wall, a, sc: 0, got: 0, duck: 0, dcd: 0, stun: 0, rel: 0, aim: 0, aimT: rnd(0, .9), warn: 0, cpu: G.FZ_CPU(S0.pl[i]), next: rnd(.8, 1.6), react: 0 }); }
    // mira: flecha del color del que apunta, encima del rival
    const arrows = P.map((p, i) => { const g = new TH.Mesh(new TH.ConeGeometry(.22, .5, 4), new TH.MeshBasicMaterial({ color: col(i) })); g.rotation.x = Math.PI; sc.add(g); return g; });
    const others = (i) => P.map((q, j) => j).filter(j => j !== i);
    P.forEach((p, i) => { p.aim = others(i)[ri(n - 1)]; });
    st.look(new TH.Vector3(0, .5, -.8), st.portrait ? 14 : 15.5, 10);
    const tg = F.tags(st, P.map(p => p.mon)); const balls = [];
    const input = (i, b) => { const p = P[i]; if (b === 0) { if (p.dcd <= 0 && p.stun <= 0) { p.duck = .95; p.dcd = 1.45; C.tone(330, 0, .08, 'triangle', .05); } return; }
      if (p.rel > 0 || p.stun > 0 || p.duck > 0) return; p.rel = .7; const tgt = p.aim, q = P[tgt]; const from = p.mon.position.clone().setY(1.5), ball = mesh(new TH.SphereGeometry(.2, 12, 8), snow); ball.position.copy(from); sc.add(ball); act(p.mon, 'wave', .6); C.tone(520, 0, .1, 'sine', .06);
      q.warn = Math.max(q.warn, .75); balls.push({ ball, from, by: i, to: tgt, t: 0, dur: .78 }); if (q.cpu && Math.random() < G.FZ_P(q.cpu, .55)) q.react = rnd(.18, .42); };
    const off = F.pads2(S0.pl, input, ['🛡️', '❄️']); await C.countdown(); const D = 35, ck = F.clock(D);
    await F.runLoop(st, (tt, dt) => { ck.set(tt);
      flakes.forEach(f => { f.position.y -= dt * 1.4; f.position.x += Math.sin(tt + f.position.z) * dt * .3; if (f.position.y < 0) f.position.y = 14; });
      P.forEach((p, i) => { p.duck -= dt; p.dcd -= dt; p.stun -= dt; p.rel -= dt; p.warn -= dt; p.aimT += dt;
        if (p.aimT > .9) { p.aimT = 0; const o = others(i); p.aim = o[(o.indexOf(p.aim) + 1) % o.length]; }
        const d = p.duck > 0; p.mon.position.y += ((d ? -.6 : 0) - p.mon.position.y) * Math.min(1, dt * 14); p.mon.scale.y += ((d ? .72 : 1) - p.mon.scale.y) * Math.min(1, dt * 14);
        const q = P[p.aim].mon.position; arrows[i].position.set(q.x + (i - (n - 1) / 2) * .35, 3.1 + Math.sin(tt * 6 + i) * .12, q.z);
        if (p.cpu) { if (p.react > 0) { p.react -= dt; if (p.react <= 0) input(i, 0); } p.next -= dt; if (p.next <= 0 && p.duck <= 0 && p.stun <= 0) { input(i, 1); p.next = rnd(1, 1.9); } }
        tg.set(i, `❄️ ${p.sc}${p.warn > 0 ? ' ⚠️' : ''}${p.stun > 0 ? ' 💫' : ''}`); });
      for (let k = balls.length - 1; k >= 0; k--) { const b = balls[k]; b.t += dt; const u = Math.min(1, b.t / b.dur), q = P[b.to], to = q.mon.position.clone().setY(1.3); b.ball.position.lerpVectors(b.from, to, u); b.ball.position.y += Math.sin(u * Math.PI) * 2.2;
        if (u >= .82 && !b.chk) { b.chk = true; if (q.duck > 0) { b.block = true; } }
        if (b.block && u >= .82) { const wp = q.wall.position.clone().setY(1); st.burst(wp, ['#ffffff', '#dfeaff'], 18, { spd: 3, size: .35 }); q.wall.scale.set(1.06, .94, 1.06); setTimeout(() => q.wall.scale.set(1, 1, 1), 120); C.tone(200, 0, .1, 'triangle', .06); sc.remove(b.ball); balls.splice(k, 1); continue; }
        if (u >= 1) { sc.remove(b.ball); balls.splice(k, 1); st.burst(to, ['#ffffff', '#cfe0ff'], 26, { spd: 4, size: .4 }); P[b.by].sc++; q.got++; q.stun = .9; act(q.mon, 'fall', .9); q.mon.userData.hitK = 1; C.sfx.bump && C.sfx.bump(); pop(st, sc, to.clone().setY(2.6), '+1', X().COLS[b.by]); } }
      tg.place(); return tt >= D; });
    off(); ck.rm(); tg.rm(); balls.forEach(b => sc.remove(b.ball)); arrows.forEach(a => sc.remove(a)); await sleep(400);
    S0.lastScores = P.map(p => p.sc + '/' + p.got); const order = [...Array(n).keys()].sort((a, b) => (P[b].sc - P[a].sc) || (P[a].got - P[b].got)); const w = P[order[0]]; act(w.mon, 'cheer', 2); st.confetti(w.mon.position.clone().setY(2.5), 70); C.sfx.fan(); st.look(w.mon.position.clone(), 6, 4); await sleep(1600); return order; } };
})();
