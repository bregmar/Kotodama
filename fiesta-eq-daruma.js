// Kotodama: «Protege al Daruma» — minijuego 3 contra 1 (y 2 contra 1) de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// El solitario cuida su gran daruma con un abanico gigante (uchiwa) que gira a su alrededor con la palanca. Los demás le lanzan
// bolsitas otedama desde su lado (se pueden mover un poco por el borde). Cada bolsita que pega en el daruma cuenta para el equipo.
// El guardián tiene una RÁFAGA que regresa todas las bolsitas que van hacia el daruma de su lado. El equipo gana si suma
// suficientes golpes antes de los 30 segundos; si no, gana el guardián.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2, JF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const angD = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const cvT = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// abanico uchiwa gigante: papel del color del guardián con varillas de bambú, canto dorado y kanji 守 (proteger)
const uchiwa = (col, kj) => { const TH = T(), E = EQ(), g = new TH.Group();
  const tx = cvT(512, 512, (c, W) => { const C0 = W / 2; c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.beginPath(); c.arc(C0, C0, C0 - 4, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; c.beginPath(); c.moveTo(C0, C0); c.lineTo(C0 + Math.cos(a) * C0, C0 + Math.sin(a) * C0); c.stroke(); }
    c.fillStyle = '#fff7e6'; c.beginPath(); c.arc(C0, C0, C0 * .48, 0, TAU); c.fill(); c.fillStyle = '#1a1210'; c.font = `900 ${Math.round(C0 * .62)}px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kj, C0, C0 + 8);
    c.strokeStyle = '#e8b840'; c.lineWidth = 14; c.beginPath(); c.arc(C0, C0, C0 - 8, 0, TAU); c.stroke(); });
  const face = E.mesh(new TH.CircleGeometry(1, 48), E.M(0xffffff, { map: tx, side: TH.DoubleSide, roughness: .7 }), 0, 1.35, 0); g.add(face);
  const rim = E.mesh(new TH.TorusGeometry(1, .045, 8, 56), E.gold(), 0, 1.35, 0); g.add(rim);
  g.add(E.mesh(new TH.CylinderGeometry(.06, .07, 1.1, 10), E.M(0xc9a066, { roughness: .6 }), 0, .2, 0)); g.add(E.mesh(new TH.CylinderGeometry(.08, .08, .08, 10), E.gold(), 0, .35, 0));
  const tas = E.mesh(new TH.ConeGeometry(.08, .3, 8), E.M(0xb0201a, { roughness: .7 }), 0, -.45, 0); g.add(tas); g.userData.face = face; return g; };
// bolsita otedama: tela con dibujo de cuadros (como las de verdad), cuatro esquinas redondeadas
const bagMats = {}; const bagMat = (col) => bagMats[col] || (bagMats[col] = (() => { const tx = cvT(128, 128, (c, W) => { c.fillStyle = col; c.fillRect(0, 0, W, W); c.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 0; y < W; y += 16) for (let x = (y / 16 % 2) * 8; x < W; x += 16) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } });
  return EQ().M(0xffffff, { map: tx, roughness: .85 }); })());
const otedama = (col) => { const TH = T(), E = EQ(), g = new TH.Group(); const b = E.mesh(new TH.SphereGeometry(.2, 14, 10), bagMat(col)); b.scale.set(1, .78, 1); g.add(b); const k = E.mesh(new TH.TorusGeometry(.12, .03, 6, 14), E.M(0xf2e6c8), 0, .14, 0); k.rotation.x = Math.PI / 2; g.add(k); return g; };

TEAM.mamoru = { n: 'Protege al Daruma', e: '🔴', sz: ['3v1', '2v1'], noFace: false, noFit: true, noDress: true,
  d: 'Uno cuida su gran daruma con un abanico gigante que gira con la palanca; la RÁFAGA regresa las bolsitas de su lado. Los demás lanzan bolsitas otedama desde el borde. Si el equipo pega suficientes veces antes de 30 segundos, gana; si no, gana el guardián.',
  how: (k, pl, S0) => S0 && S0.teams && S0.teams[1].includes(k) ? 'Gira el abanico con la palanca · Ráfaga' : 'Muévete por el borde · Lanzar',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#5a9be8', '#ffe2c8', '#fff4e6'); st.setScene(sc);
    const kt = E.kit(S0), D = 30, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9, gI = S0.teams[1][0], att = S0.teams[0];
    const RA = tall ? 5.2 : 6.2, RS = 2.15, NEED = att.length >= 3 ? 15 : 10, SPD = 7.4;
    const fv = (st.cam.fov || 45) * Math.PI / 360, tf = Math.tan(fv), pitch = tall ? .95 : .78, halfW = RA + 1.2, halfH = RA * .8 + 2.6;
    const d0 = Math.max(halfW / (tf * asp), halfH * Math.sin(pitch) / tf + 1.2), at = V3(0, 1, RA * .32); st.camAt.copy(at); st.camT.set(0, 1 + d0 * Math.sin(pitch), at.z + d0 * Math.cos(pitch)); st.camP.copy(st.camT);
    const gr = E.mesh(new TH.PlaneGeometry(60, 60), E.M(0xd8c8a6, { roughness: 1 }), 0, 0, 0, false); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'yuyake', { c: V3(0, 0, -7), back: V3(0, 0, -1), floorCol: '#d8c8a6', floorKind: 2 });
    // tarima de piedra del daruma, arco de lanzamiento y fondo de templo
    sc.add(E.mesh(new TH.CylinderGeometry(1.35, 1.5, .35, 32), E.M(0x8f877a, { roughness: .9 }), 0, .17, 0));
    const arc = new TH.Mesh(new TH.RingGeometry(RA - .25, RA + .25, 80, 1, -Math.PI / 2 - 1.45, 2.9), new TH.MeshBasicMaterial({ color: kt.hex(0), transparent: true, opacity: .35, depthWrite: false, side: TH.DoubleSide })); arc.rotation.x = -Math.PI / 2; arc.position.y = .03; sc.add(arc);
    const guardRing = new TH.Mesh(new TH.RingGeometry(RS - .06, RS + .06, 80), new TH.MeshBasicMaterial({ color: kt.hex(1), transparent: true, opacity: .35, depthWrite: false })); guardRing.rotation.x = -Math.PI / 2; guardRing.position.y = .04; sc.add(guardRing);
    const FX2 = G.FZ_FX2, PT = G.FZ_PARTS; if (FX2) { const h = FX2.hall({ w: 11, d: 6, post: 0xc8231c, roof: 0x30323a }); h.position.set(0, 0, -8.5); h.scale.setScalar(1.15); sc.add(h); [[-7.5, -4], [7.5, -4]].forEach(([x, z]) => { const s = FX2.sakura(); s.position.set(x, 0, z); s.scale.setScalar(1.2); sc.add(s); }); }
    if (PT && PT.lanternStone) [[-3.6, -3.2], [3.6, -3.2]].forEach(([x, z]) => { const l = PT.lanternStone(1); l.position.set(x, 0, z); sc.add(l); });
    // gran daruma del color del guardián
    const DR = new TH.Group(); DR.position.set(0, .35, 0); sc.add(DR); const dar = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: kt.hex(1) === 0x3d8bff ? 0x2b5fc8 : 0xc8161d, s: 1.05, eyes: 1 }) : G.FZ_DARUMA(2, 0xc8161d); DR.add(dar);
    // guardián detrás del daruma y su abanico
    const gm = await C.makeMon(S0.pl[gI].c, 1.3); gm.position.set(0, .35, -1.45); gm.scale.setScalar(1.08); gm.userData.noFace = true; sc.add(gm);
    const fan = uchiwa(kt.hex(1), '守'); sc.add(fan); const Gd = { i: gI, a: 0, ta: 0, ix: 0, iz: 0, cd: 0, gust: 0, cpu: G.FZ_CPU(S0.pl[gI]), blocks: 0 };
    // lanzadores en el borde (pueden moverse un poco a los lados)
    const base = att.length >= 3 ? [-1.0, 0, 1.0] : [-.6, .6]; const A = [];
    for (let k = 0; k < att.length; k++) { const i = att[k], mon = await C.makeMon(S0.pl[i].c, 1.2); sc.add(mon); mon.userData.tagY = 1.7; const c = G.FZ_CPU(S0.pl[i]);
      const line = new TH.Mesh(new TH.PlaneGeometry(.08, 1), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })); line.rotation.x = -Math.PI / 2; sc.add(line);
      A.push({ i, mon, line, a0: base[k], a: base[k], ix: 0, cd: rnd(.2, .6), cpu: c, think: rnd(.3, .9), hits: 0 }); }
    const byI = {}; A.forEach(p => byI[p.i] = p);
    const bags = []; let hits = 0; const scb = E.score(S0, { lbl: (t) => t ? 'Bloqueos' : 'Golpes' }); scb.set(0, `0/${NEED}`); scb.set(1, 0);
    const posA = (a, r) => V3(Math.sin(a) * r, 0, Math.cos(a) * r);
    const throwB = (p) => { if (!st._fzGo || p.cd > 0) return; p.cd = 1.05; const b = otedama(['#ff5a7a', '#ffc21a', '#5ad1ff', '#7ee08a', '#c39bff'][Math.floor(Math.random() * 5)]); const from = posA(p.a, RA - .4); b.position.set(from.x, 1, from.z); sc.add(b);
      bags.push({ b, a: p.a, r: RA - .4, st: 'in', p, spin: V3(rnd(-8, 8), rnd(-8, 8), 0), vy: 0, y: 1 }); act(p.mon, 'throw', .5); C.tone(420, 0, .08, 'triangle', .04, 600); };
    const gust = () => { if (!st._fzGo || Gd.cd > 0) return; Gd.cd = 4.5; Gd.gust = .45; C.tone(200, 0, .5, 'sawtooth', .025, 900); if (K.noise) K.noise(0, .45, .14, 1400); E.pop(st, V3(Math.sin(Gd.a) * RS, 2.6, Math.cos(Gd.a) * RS), '¡Ráfaga!', kt.col(1), 'big');
      bags.forEach(q => { if (q.st === 'in' && Math.abs(angD(q.a, Gd.a)) < 1.0) { q.st = 'out'; q.vy = 3; Gd.blocks++; } }); scb.set(1, Gd.blocks); };
    const pads = E.stickPads(S0.pl, (i, x, y) => { if (i === gI) { Gd.ix = x; Gd.iz = y; } else if (byI[i]) byI[i].ix = x; }, (i, d) => { if (!d) return; if (i === gI) gust(); else if (byI[i]) throwB(byI[i]); }, (i) => i === gI ? 'RÁFAGA' : 'LANZAR');
    window._drD = { A, Gd, bags };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); let won = false, wob = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); Gd.cd = Math.max(0, Gd.cd - dt); Gd.gust = Math.max(0, Gd.gust - dt); pads.cd(gI, 1 - Gd.cd / 4.5);
      // guardián: la palanca apunta hacia dónde va el abanico (gira rápido, pero no al instante)
      if (Gd.cpu && st._fzGo) { Gd.think = (Gd.think || 0) - dt; if (Gd.think <= 0) { Gd.think = G.FZ_T(Gd.cpu, .16); let best = null, bt = 1e9; bags.forEach(q => { if (q.st !== 'in') return; const tt = (q.r - RS) / SPD; if (tt < bt) { bt = tt; best = q; } }); Gd.want = best ? best.a + rnd(-.1, .1) * (3 - Gd.cpu) : Gd.want ?? 0;
          if (bags.filter(q => q.st === 'in' && q.r < 4.5).length >= 2 && Gd.cd <= 0 && Math.random() < [.15, .3, .5][Gd.cpu - 1]) gust(); }
        Gd.ta = Gd.want; }
      else if (Math.hypot(Gd.ix, Gd.iz) > .3) Gd.ta = Math.atan2(Gd.ix, Gd.iz);
      { const d = angD(Gd.ta, Gd.a), mx = (Gd.cpu ? G.FZ_K(Gd.cpu, 'f', 5.4) : 6.2) * dt; Gd.a += Math.max(-mx, Math.min(mx, d)); }
      fan.position.set(Math.sin(Gd.a) * RS, .05, Math.cos(Gd.a) * RS); fan.rotation.set(0, Gd.a, Gd.gust > 0 ? Math.sin(t * 40) * .3 : Math.sin(t * 3) * .04); gm.rotation.y = Gd.a * .8;
      guardRing.material.opacity = Gd.gust > 0 ? .8 : .35;
      // lanzadores
      A.forEach(p => { p.cd = Math.max(0, p.cd - dt); pads.cd(p.i, 1 - p.cd / 1.05);
        if (p.cpu && st._fzGo) { p.think -= dt; if (p.think <= 0) { p.think = rnd(.25, .5); const far = Math.abs(angD(p.a, Gd.a)); p.goal = p.a0 + rnd(-.35, .35); if (p.cd <= 0 && (far > [.35, .5, .6][p.cpu - 1] || Math.random() < [.45, .3, .2][p.cpu - 1])) throwB(p); }
          if (p.goal != null) { const d = p.goal - p.a; p.ix = Math.abs(d) > .05 ? Math.sign(d) : 0; } }
        if (st._fzGo && Math.abs(p.ix) > .15) { p.a = Math.max(p.a0 - .42, Math.min(p.a0 + .42, p.a + p.ix * 1.1 * dt)); }
        const pp = posA(p.a, RA); p.mon.position.copy(pp); p.mon.rotation.y = p.a + Math.PI;
        const mid = posA(p.a, (RA + 1.3) / 2); p.line.position.set(mid.x, .035, mid.z); p.line.scale.y = RA - 1.3; p.line.rotation.z = -p.a; p.line.material.opacity = p.cd <= 0 ? .45 : .15; });
      // bolsitas
      for (let k = bags.length - 1; k >= 0; k--) { const q = bags[k];
        if (q.st === 'in') { q.r -= SPD * dt; q.y = 1 + Math.sin(Math.min(1, (RA - .4 - q.r) / (RA - 1.4)) * Math.PI) * .9;
          if (q.r <= RS + .15 && q.r > RS - .3 && Math.abs(angD(q.a, Gd.a)) < .42) { q.st = 'out'; q.vy = 3.4; Gd.blocks++; scb.set(1, Gd.blocks); fan.scale.setScalar(1.12); C.tone(300, 0, .1, 'sine', .08, 180); st.burst(q.b.position.clone(), ['#ffffff', kt.col(1)], 8, { spd: 2.2, size: .3 }); }
          else if (q.r <= 1.05) { q.st = 'hit'; hits++; q.p.hits++; wob = 1; scb.set(0, `${Math.min(hits, NEED)}/${NEED}`); C.tone(140, 0, .2, 'sine', .2, 70); C.tone(660, .02, .1, 'triangle', .05); st.burst(V3(Math.sin(q.a) * 1, 1.4, Math.cos(q.a) * 1), ['#ffd25a', '#fff', kt.col(0)], 14, { spd: 3 }); E.pop(st, V3(0, 3.4, 0), '¡Pum!', kt.col(0)); if (hits >= NEED) won = true; } }
        else if (q.st === 'out') { q.r += 6 * dt; q.vy -= 12 * dt; q.y += q.vy * dt; if (q.y < 0) { sc.remove(q.b); bags.splice(k, 1); continue; } }
        else { q.y -= 4 * dt; q.r = Math.max(.9, q.r - dt); if (q.y < .2) { sc.remove(q.b); bags.splice(k, 1); continue; } }
        q.b.position.set(Math.sin(q.a) * q.r, q.y, Math.cos(q.a) * q.r); q.b.rotation.x += q.spin.x * dt; q.b.rotation.y += q.spin.y * dt; }
      fan.scale.setScalar(1 + (fan.scale.x - 1) * Math.exp(-8 * dt));
      wob = Math.max(0, wob - dt * 1.6); DR.rotation.z = Math.sin(t * 18) * .12 * wob; DR.rotation.x = Math.cos(t * 15) * .06 * wob;
      return won || t >= D; });
    if (window._drD?.A === A) delete window._drD;
    st._fzGo = false; pads.off(); ck.rm(); bags.forEach(q => sc.remove(q.b)); const win = won ? 0 : 1;
    if (win === 0) A.forEach(p => act(p.mon, 'cheer', 3)); else act(gm, 'cheer', 3);
    scb.finish(win, win === 0 ? '¡Objetivo!' : '¡A salvo!');
    await sleep(1100); scb.rm(); return { win, sc: [hits, Gd.blocks] }; } };
})();
