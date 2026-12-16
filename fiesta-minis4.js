// Kotodama: minijuegos de la Fiesta, tanda 4 (ideas de Mario: campana del templo, temizu y humo de incienso). Diseños propios.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

// campana de bronce (bonshō) con su marco y el tronco que la golpea
const bellTower = () => { const TH = T(), g = new TH.Group(), wood = Mt(0x7a4a2a), bronze = Mt(0xb08a40, { metalness: .6, roughness: .3, emissive: 0x2a1a00 });
  [-1.3, 1.3].forEach(x => g.add(mesh(new TH.BoxGeometry(.22, 3.6, .22), wood, x, 1.8, 0))); g.add(mesh(new TH.BoxGeometry(3.1, .22, .3), wood, 0, 3.55, 0));
  const rf = G.FZ_PARTS && G.FZ_PARTS.roof ? G.FZ_PARTS.roof(3.4, 1.4, .9, 0x2e3a3a) : null; if (rf) { rf.position.y = 3.65; g.add(rf); }
  const bell = mesh(new TH.CylinderGeometry(.56, .78, 1.2, 28, 1, true), Mt(0xb08a40, { metalness: .6, roughness: .3, emissive: 0x2a1a00, side: 2 })); bell.geometry.translate(0, 1.05, 0);
  bell.add(mesh(new TH.CylinderGeometry(.78, .9, .5, 28, 1, true), Mt(0xb08a40, { metalness: .6, roughness: .3, emissive: 0x2a1a00, side: 2 }), 0, .25, 0)); bell.add(mesh(new TH.TorusGeometry(.9, .06, 8, 28), bronze, 0, .02, 0)).rotation.x = Math.PI / 2; bell.position.y = 1.55; g.add(bell); bell.add(mesh(new TH.SphereGeometry(.56, 20, 10, 0, 6.3, 0, 1.6), bronze, 0, 1.7, 0));
  for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; bell.add(mesh(new TH.SphereGeometry(.05, 6, 4), bronze, Math.cos(a) * (.6 + r * .02), 1.45 - r * .12, Math.sin(a) * (.6 + r * .02))); }
  const piv = new TH.Group(); piv.position.set(0, 3.45, 0); g.add(piv); const log = mesh(new TH.CylinderGeometry(.17, .17, 1.6, 12), Mt(0xc9a06a)); log.rotation.z = Math.PI / 2; log.position.set(-1.45, -1.25, 0); piv.add(log);
  [-.5, .5].forEach(x => { const rope = mesh(new TH.CylinderGeometry(.02, .02, 1.2, 4), Mt(0xe8dcc0)); rope.position.set(-1.25 + x, -.6, 0); piv.add(rope); });
  g.userData = { bell, piv, log }; return g; };

// ===================== Campana del templo (ritmo y puntería) =====================
MINI.kane = { n: '¡Gooong!', e: '🔔', d: 'El tronco se mece hacia la campana. Toca justo cuando la va a tocar (brilla dorado) para un ¡GONG! perfecto. Tienes 5 golpes y cada vez se mece más rápido.', how: () => '👆 Toca en el momento justo',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ff9a6b', '#ffd2a0', '#fff1dc'); st.setScene(sc); const n = S0.pl.length, W = 4.2;
    F.floor(sc, 0xb8a27a, 120); for (let k = 0; k < 10; k++) { const p = G.FZ_PARTS.pine ? G.FZ_PARTS.pine(rnd(2.5, 4)) : null; if (p) { p.position.set(rnd(-20, 20), 0, rnd(-18, -9)); sc.add(p); } }
    const g2 = F.grid2(st, n), D2 = 5.2; const P = []; for (let i = 0; i < n; i++) { const [x, z0] = F.slot(st, i, n, W, D2); const z = g2 ? z0 * 1.1 : 0; const tw = bellTower(); tw.position.set(x + .5, 0, z - 1); sc.add(tw);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x - 1.3, 0, z + .5); mon.rotation.y = .5; sc.add(mon);
      P.push({ tw, mon, ph: rnd(0, 6.28), w: 1.9, left: 5, pts: 0, lock: 0, cpu: S0.pl[i].kind !== 'human', nextCpu: rnd(1.5, 3) }); }
    const cam = F.camFor(st, n, W, 6); st.look(new TH.Vector3(0, 1.3, g2 ? .3 : -.6), g2 ? 9.5 : cam.d + 1.5, g2 ? 6 : 3.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const ang = (p) => Math.sin(p.ph); // 1 = junto a la campana
    const hit = (i) => { const p = P[i]; if (p.left <= 0 || p.lock > 0) return; p.left--; p.lock = .9; const c = ang(p), lv = c > .93 ? 3 : c > .78 ? 2 : c > .55 ? 1 : 0; p.pts += lv;
      const from = p.tw.userData.piv.rotation.z; st.tween(180, (k) => { p.tw.userData.piv.rotation.z = from + (.3 - from) * k; }).then(() => { if (lv) { const b = p.tw.userData.bell; b.rotation.z = .05 * lv; st.tween(900, (k) => { b.rotation.z = Math.sin(k * 30) * .05 * lv * (1 - k); }); } });
      setTimeout(() => { if (lv) { C.tone(98 + lv * 6, 0, 2.2, 'sine', .12 + lv * .05); C.tone(196 + lv * 12, 0, 1.6, 'triangle', .04 + lv * .02); C.tone(392, .02, 1.2, 'sine', .02 * lv); st.burst(p.tw.position.clone().add(new TH.Vector3(0, 1.8, .6)), lv === 3 ? ['#ffd45a', '#fff', '#ffb02e'] : ['#ffffff', '#ffd45a'], 10 + lv * 10, { spd: 2 + lv }); if (lv === 3) C.act && C.act(p.mon, 'cheer', 1.6); } else C.sfx.lose(); }, 170);
      tg.set(i, `${['💨 ¡Uy!', '🙂 Bien', '😃 ¡Muy bien!', '🌟 ¡PERFECTO!'][lv]} · ${p.pts}`); p.w *= 1.13; };
    const off = C.pads(S0.pl, 'tap', hit); await C.countdown(); const D = 32, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.lock -= dt; if (p.lock <= 0 && p.left > 0) { p.ph += p.w * dt; const a = ang(p); p.tw.userData.piv.rotation.z = .22 * Math.max(0, a) - .55 * Math.max(0, -a); p.tw.userData.log.material.emissive.setHex(a > .93 ? 0xffaa00 : a > .78 ? 0x553300 : 0); }
        else if (p.lock <= 0) p.tw.userData.piv.rotation.z *= .95;
        if (p.cpu && p.left > 0 && p.lock <= 0) { if (p.cpuAt == null && t > p.nextCpu) { const to = Math.PI / 2 - (((p.ph % 6.283) + 6.283) % 6.283); p.cpuAt = t + Math.max(.05, ((to % 6.283) + 6.283) % 6.283 / p.w + gauss() * .12); } if (p.cpuAt != null && t >= p.cpuAt) { p.cpuAt = null; p.nextCpu = t + rnd(.6, 1.6); hit(i); } }
        if (p.left > 0) tg.set(i, `🔔 ${p.left} · ${p.pts}`); });
      tg.place(); return t >= D || P.every(p => p.left <= 0 && p.lock <= 0); });
    off(); ck.rm(); P.forEach((p, i) => tg.set(i, `🔔 ${p.pts} pts`)); tg.place(); await sleep(1300); tg.rm(); return F.rankBy(n, i => P[i].pts);
  } };

// ===================== Temizu: purificación con el cucharón (dos toques) =====================
const basin = () => { const TH = T(), g = new TH.Group(), stone = Mt(0x8e8a80, { roughness: .9 });
  g.add(mesh(new TH.BoxGeometry(1.8, .9, 1), stone, 0, .45, 0)); const wat = mesh(new TH.BoxGeometry(1.55, .05, .75), Mt(0x5ab8e8, { roughness: .05, metalness: .2, transparent: true, opacity: .85 }), 0, .88, 0); g.add(wat);
  const sp = mesh(new TH.CylinderGeometry(.07, .07, 1.2, 8), Mt(0x7fae4a)); sp.rotation.z = Math.PI / 2.6; sp.position.set(.6, 1.35, -.2); g.add(sp);
  const lad = new TH.Group(); const cup = mesh(new TH.CylinderGeometry(.18, .15, .22, 12, 1, true), Mt(0xd8b884, { side: 2 })); lad.add(cup); const water = mesh(new TH.CircleGeometry(.17, 12), Mt(0x5ab8e8)); water.rotation.x = -Math.PI / 2; water.position.y = .06; lad.add(water);
  const hd = mesh(new TH.CylinderGeometry(.025, .025, 1.1, 6), Mt(0xd8b884)); hd.rotation.z = Math.PI / 2; hd.position.x = .6; lad.add(hd); lad.position.set(-.4, 1.5, .8); g.add(lad);
  const meter = new TH.Group(); const tube = mesh(new TH.CylinderGeometry(.16, .16, 2, 12, 1, true), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, side: 2 })); tube.position.y = 1; meter.add(tube);
  const zone = mesh(new TH.CylinderGeometry(.18, .18, 1, 12, 1, true), new TH.MeshBasicMaterial({ color: 0x3cc47c, transparent: true, opacity: .55, side: 2 })); meter.add(zone);
  const fill = mesh(new TH.CylinderGeometry(.13, .13, 1, 12), new TH.MeshBasicMaterial({ color: 0x3d8bff })); fill.scale.y = .001; meter.add(fill); meter.position.set(1.35, .2, .5); g.add(meter);
  g.userData = { lad, water, zone, fill }; return g; };
const STEPS = [['🤚', 'Mano izquierda', .55, .78], ['✋', 'Mano derecha', .5, .72], ['👄', 'Boca', .4, .56]];
MINI.temizu = { n: 'Agua Pura', e: '🫗', d: 'Purifícate como en el templo: mano izquierda, mano derecha y boca. Toca una vez para echar agua con el cucharón y otra vez para parar cuando el agua llegue a la zona verde. ¡Si te pasas, se derrama!', how: () => '👆 Toca para echar · 👆 toca para parar',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e6f6ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 4;
    F.floor(sc, 0xd9cdb0, 120); const tor = G.FZ_PARTS.torii(1.6, 0xe03a2a); tor.position.set(0, 0, -9); sc.add(tor);
    const roofG = false && G.FZ_PARTS.roof ? G.FZ_PARTS.roof(Math.max(6, n * W + 1), 3, 1.2, 0x3a3a3a) : null; if (roofG) { roofG.position.set(0, 3.6, -.3); sc.add(roofG); [-1, 1].forEach(s => sc.add(mesh(new TH.BoxGeometry(.25, 3.6, .25), Mt(0x8a5a2a), s * (Math.max(6, n * W + 1) / 2 - .3), 1.8, -.3))); }
    const g2 = F.grid2(st, n); const P = []; for (let i = 0; i < n; i++) { const [x, z0] = F.slot(st, i, n, W, 4.6); const z = g2 ? z0 : 0; const b = basin(); b.position.set(x, 0, z - .6); sc.add(b);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x - .6, 0, z + 1.2); sc.add(mon);
      P.push({ b, mon, step: 0, lvl: 0, pour: false, spd: 0, pts: 0, done: false, cpu: S0.pl[i].kind !== 'human', aim: 0 }); }
    const cam = F.camFor(st, n, W, 5.5); st.look(new TH.Vector3(0, 1, g2 ? .4 : 0), g2 ? 8.5 : cam.d, g2 ? 5.5 : 3.4); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const setStep = (i) => { const p = P[i], s = STEPS[p.step]; p.lvl = 0; p.pour = false; p.spd = .34 + p.step * .1 + rnd(0, .06); const z = p.b.userData.zone; z.scale.y = (s[3] - s[2]) * 2; z.position.y = .2 + (s[2] + s[3]); p.b.userData.fill.scale.y = .001; tg.set(i, `${s[0]} ${s[1]}`); p.aim = (s[2] + s[3]) / 2 + gauss() * .09; };
    const score = (i) => { const p = P[i], s = STEPS[p.step]; let g = 0, msg; if (p.lvl > 1) { msg = '💦 ¡Se derramó!'; C.sfx.lose(); } else if (p.lvl >= s[2] && p.lvl <= s[3]) { g = 3; msg = '🌟 ¡Perfecto!'; C.sfx.coin(2); X().act && X().act(p.mon, 'cheer', 1.2); } else { const d = p.lvl < s[2] ? s[2] - p.lvl : p.lvl - s[3]; g = d < .1 ? 2 : d < .22 ? 1 : 0; msg = g ? (p.lvl < s[2] ? '💧 Poquita' : '💧 Mucha') : '😅 Casi'; if (g) C.sfx.coin(1); }
      p.pts += g; tg.set(i, `${msg} · ${p.pts}`); st.burst(p.mon.position.clone().setY(1.3), ['#7ad0ff', '#ffffff'], 12 + g * 6, { spd: 2 }); p.step++; if (p.step >= STEPS.length) { p.done = true; setTimeout(() => tg.set(i, `✨ ${p.pts} pts`), 900); } else setTimeout(() => setStep(i), 900); };
    const tap = (i) => { const p = P[i]; if (p.done || p.lvl === -1) return; if (!p.pour && p.lvl === 0) { p.pour = true; C.tone(500, 0, .08, 'sine', .05); } else if (p.pour) { p.pour = false; const l = p.lvl; p.lvl = -1; p.lvl = l; p.stopT = 1; score(i); } };
    P.forEach((p, i) => setStep(i)); const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); const D = 34, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { const u = p.b.userData; if (p.pour) { p.lvl += p.spd * dt; u.fill.scale.y = Math.min(2, p.lvl * 2); u.fill.position.y = .2 + Math.min(2, p.lvl * 2) / 2; u.lad.rotation.z = Math.min(1.1, u.lad.rotation.z + dt * 4);
          if (Math.random() < .5) st.burst(u.lad.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(0, -.1, 0)), '#7ad0ff', 2, { spd: .6, g: 8, size: .25 });
          if (p.lvl > 1.02) { p.pour = false; score(i); } else if (p.cpu && p.lvl >= p.aim) tap(i); }
        else { u.lad.rotation.z *= .9; if (p.cpu && !p.done && p.lvl === 0 && !p.pour) { p.wt = (p.wt || 0) + dt; if (p.wt > .8) { p.wt = 0; tap(i); } } } });
      tg.place(); return t >= D || P.every(p => p.done); });
    off(); ck.rm(); await sleep(1300); P.forEach((p, i) => tg.set(i, `✨ ${p.pts} pts`)); tg.place(); await sleep(900); tg.rm(); return F.rankBy(n, i => P[i].pts * 10 + (P[i].step));
  } };

// ===================== Humo de la suerte (incienso del jōkōro) =====================
const burner = () => { const TH = T(), g = new TH.Group(), br = Mt(0xa8843e, { metalness: .55, roughness: .35, emissive: 0x2a1a00 });
  const bowl = mesh(new TH.SphereGeometry(1.3, 24, 12, 0, 6.3, Math.PI / 2, Math.PI / 2), br); bowl.position.y = 1.7; g.add(bowl); g.add(mesh(new TH.TorusGeometry(1.3, .08, 8, 32), br, 0, 1.7, 0)).rotation.x = Math.PI / 2;
  [0, 2.1, 4.2].forEach(a => g.add(mesh(new TH.CylinderGeometry(.1, .14, 1.2, 8), br, Math.cos(a) * .8, .6, Math.sin(a) * .8)));
  const ash = mesh(new TH.CircleGeometry(1.2, 24), Mt(0xd9d0c0)); ash.rotation.x = -Math.PI / 2; ash.position.y = 1.62; g.add(ash);
  for (let k = 0; k < 14; k++) { const a = rnd(0, 6.28), r = rnd(.1, 1); const s = mesh(new TH.CylinderGeometry(.015, .015, .7, 4), Mt(0x8a5a2a), Math.cos(a) * r, 1.95, Math.sin(a) * r); s.rotation.z = rnd(-.2, .2); g.add(s); s.add(mesh(new TH.SphereGeometry(.03, 6, 4), Mt(0xff5a1a, { emissive: 0xff3a00, emissiveIntensity: 1 }), 0, .36, 0)); }
  [-1, 1].forEach(s => g.add(mesh(new TH.BoxGeometry(.12, 2.4, .12), br, s * 1.25, 2.6, 0))); const rf = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(2.6, 2.6, .9, 0x3a3228) : null; if (rf) { rf.position.y = 3.8; g.add(rf); }
  return g; };
MINI.incienso = { n: 'Humo de la Suerte', e: '🪔', d: 'En el templo, el humo del incienso trae buena suerte. La nube de humo se pasea por la plaza: muévete con tu palanca y quédate dentro del humo el mayor tiempo posible. ¡La nube se hace más pequeña!', how: () => '🕹️ Sigue el humo',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#7ec4f0', '#d8efff', '#fff6e0'); st.setScene(sc); const n = S0.pl.length, R = 7;
    F.floor(sc, 0x7fb069, 120); const plaza = mesh(new TH.CylinderGeometry(R + .4, R + .6, .3, 48), Mt(0xe0d2b0, { roughness: .95 }), 0, .15, 0); sc.add(plaza);
    const hall = G.FZ_PARTS.hall ? G.FZ_PARTS.hall(8, 4) : null; if (hall) { hall.position.set(0, 0, -R - 4); sc.add(hall); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, l = G.FZ_PARTS.lanternStone(1.1); l.position.set(Math.cos(a) * (R + 1.4), 0, Math.sin(a) * (R + 1.4)); sc.add(l); }
    const bu = burner(); bu.scale.setScalar(.8); sc.add(bu);
    const cloud = new TH.Group(); sc.add(cloud); const puffs = []; for (let k = 0; k < 16; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: .55, depthWrite: false })); s.userData = { a: rnd(0, 6.28), r: rnd(0, 1), y: rnd(.4, 2.6), sp: rnd(.4, 1) }; cloud.add(s); puffs.push(s); }
    const ring = mesh(new TH.RingGeometry(.95, 1, 40), new TH.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .8 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .33; cloud.add(ring);
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(Math.cos(a) * 5, .3, Math.sin(a) * 5); sc.add(mon);
      const rg = mesh(new TH.RingGeometry(.5, .66, 24), new TH.MeshBasicMaterial({ color: col(i) })); rg.rotation.x = -Math.PI / 2; rg.position.y = .02; mon.add(rg); P.push({ mon, in: [0, 0], v: new TH.Vector3(), luck: 0, cpu: S0.pl[i].kind !== 'human', lag: rnd(.25, .5), seen: new TH.Vector3() }); }
    st.look(new TH.Vector3(0, 0, .8), 9.5, 10); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; });
    let ca = rnd(0, 6.28), cr = 3.5, cv = 1, turn = 0; const cpos = new TH.Vector3(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos);
    await C.countdown(); const D = 30, ck = F.clock(D); let chimeT = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); const rad = 2.1 - t / D * .9; turn -= dt; if (turn <= 0) { turn = rnd(1.5, 3.2); cv = (Math.random() < .5 ? -1 : 1) * rnd(.35, .6) * (1 + t / D * .5); }
      ca += cv * dt / Math.max(1.5, cr) * 2.2; cr += (Math.sin(t * .7) * 1.6 + 3.8 - cr) * dt * .5; cpos.set(Math.cos(ca) * cr, 0, Math.sin(ca) * cr); cloud.position.copy(cpos); ring.scale.setScalar(rad);
      puffs.forEach(s => { const u = s.userData; u.a += dt * u.sp; u.y += dt * .5; if (u.y > 2.8) u.y = .4; s.position.set(Math.cos(u.a) * u.r * rad * .8, u.y, Math.sin(u.a) * u.r * rad * .8); s.scale.setScalar(rad * (1 + u.y * .25)); s.material.opacity = .55 * (1 - (u.y - .4) / 2.6) + .1; });
      P.forEach((p, i) => { if (p.cpu) { p.seen.lerp(cpos, Math.min(1, dt / p.lag)); const d = p.seen.clone().sub(p.mon.position); d.y = 0; const l = d.length(); p.in = l > .4 ? [d.x / l * .85, d.z / l * .85] : [0, 0]; }
        p.v.x += (p.in[0] * 5.5 - p.v.x) * Math.min(1, dt * 7); p.v.z += (p.in[1] * 5.5 - p.v.z) * Math.min(1, dt * 7); p.mon.position.x += p.v.x * dt; p.mon.position.z += p.v.z * dt;
        P.forEach((q, j) => { if (j === i) return; const dx = p.mon.position.x - q.mon.position.x, dz = p.mon.position.z - q.mon.position.z, d = Math.hypot(dx, dz); if (d < .9 && d > 0) { p.mon.position.x += dx / d * (.9 - d) * .5; p.mon.position.z += dz / d * (.9 - d) * .5; } });
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (r < 1.3) { p.mon.position.x *= 1.3 / r; p.mon.position.z *= 1.3 / r; }
        if (Math.hypot(p.v.x, p.v.z) > .5) C.turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt);
        const inside = Math.hypot(p.mon.position.x - cpos.x, p.mon.position.z - cpos.z) < rad; if (inside) { p.luck += dt; p.mon.userData.hitK = .08; } tg.set(i, `${inside ? '✨' : '🌫️'} ${Math.floor(p.luck * 10)}`); });
      chimeT -= dt; if (chimeT <= 0) { chimeT = .5; if (P.some(p => Math.hypot(p.mon.position.x - cpos.x, p.mon.position.z - cpos.z) < rad)) C.tone(1200 + ri(4) * 200, 0, .25, 'sine', .025); }
      tg.place(); return t >= D; });
    off(); ck.rm(); P.forEach((p, i) => tg.set(i, `✨ ${Math.floor(p.luck * 10)}`)); tg.place(); await sleep(1300); tg.rm(); return F.rankBy(n, i => P[i].luck);
  } };

const NM = { kane: '¡Gooong!', temizu: 'Agua Pura', incienso: 'Humo de la Suerte' }; Object.keys(NM).forEach(k => { if (MINI[k]) MINI[k].n = NM[k]; });
})();
