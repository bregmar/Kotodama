// Kotodama: minijuegos de la Fiesta Kotodama, tanda 6 (para todos). Diseños propios con cultura japonesa.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const win = async (st, P, order, obj = (p) => p.mon) => { const C = X(), w = P[order[0]], o = obj(w); act(w.mon, 'dance', 3); st.confetti(o.getWorldPosition(V3()).add(V3(0, 2.5, 0)), 60); C.sfx.fan(); await sleep(1600); };
// sprite con texto grande (flechas, números)
const txtSprite = (txt, size = 1, fg = '#fff', bg = null) => { const C = X(), TH = T(); const t = C.canvasTex(256, 256, (g) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(); } g.font = '900 150px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#3b2a00'; g.strokeText(txt, 128, 138); g.fillStyle = fg; g.fillText(txt, 128, 138); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s; };

// ---------- paisajes deslumbrantes (G.FZ_PAIS2, fiesta-paisaje.js) ----------
// Abanico Veloz: tarde de primavera en Kioto, túnel de sakura, río y pagoda, pétalos por todos lados
const paisSensu = (st, sc, w) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'dia', { fuji: [18, 30, 20], rh: .6, tune: { hor: 0xffe6e0, haze: 0xeedde0, sun: [-40, 30] }, parts: [['petalos', { n: 220, box: [40, 12, 30], at: [0, 0, -4] }]], clouds: 8 });
  PA.hideFloors(sc); V.ground('musgo', 0x7a9a50, 300, 80); V.patch('grava', 0xdcd2bc, w + 10, 14, 0, 0, 4);
  V.belt({ kinds: ['sakura', 'sakura', 'sakura', 'pino'], n: 14, z0: -16, z1: -9, s0: 5, s1: 7.5, skip: (x) => Math.abs(x) < 7 });
  V.belt({ kinds: ['sakura', 'cedro', 'sakura'], n: 22, z0: -44, z1: -26, s0: 6, s1: 9, wide: 1.2, skip: (x) => Math.abs(x) < 6 });
  V.lake(70, 7, 0, .03, -21, { edge: .15 }); if (FX2) { V.add(FX2.pagoda(5), -14, 0, -30, 1.3, .4); V.add(FX2.house({ w: 3, d: 2.4 }), 13, 0, -28, 1.4, -.3); }
  V.flock({ n: 7, r: 150, h: 34 }); return V; };
// Cuenta Hanabi: noche de verano junto al río, luna, estrellas, montañas oscuras, puestos y faroles que se reflejan en el agua
const paisHanabi = (st, sc) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'noche', { fuji: [-22, 40, 20], rh: .9, tune: { sun: [24, 26] }, parts: [['luciernagas', { n: 60, box: [36, 4, 10], at: [0, .6, -2] }]], clouds: 0, fogN: 80, fogF: 260 });
  PA.hideFloors(sc); V.ground('musgo', 0x24321f, 320, 90); V.lake(220, 14, 0, .03, -9, { lights: .3, glit: .15, deep: 0x040816 });
  V.belt({ kinds: ['pino', 'cedro', 'sakura'], n: 18, x0: -60, x1: 60, z0: -30, z1: -20, s0: 6, s1: 10 });
  if (FX2) { for (let k = 0; k < 8; k++) { const sx = -26 + k * 7.4; V.add(FX2.stall([0xd42a1e, 0x2a6cd4, 0xe0a020][k % 3]), sx, 0, -18, 1.3, 0); }
    V.add(FX2.pagoda(5), 22, 0, -34, 1.6, -.3); V.add(FX2.gate({ w: 5 }), -24, 0, -30, 1.2, .3); }
  V.lampLine(-40, -4, 4.2, -17, 8, { col: 0xd42a1e }); V.lampLine(4, 40, 4.2, -17, 8, { col: 0xd42a1e });
  // puente de madera rojo sobre el río
  const TH = T(), br = new TH.Group(), red = new TH.MeshStandardMaterial({ color: 0xb8301e, roughness: .7 }); for (let k = 0; k <= 12; k++) { const u = k / 12, x = -9 + u * 18, y = .5 + Math.sin(u * Math.PI) * 1.6; const p = new TH.Mesh(new TH.BoxGeometry(1.6, .14, 3), red); p.position.set(x, y, 0); p.rotation.z = Math.cos(u * Math.PI) * .3; br.add(p); if (k % 2 === 0) [-1.5, 1.5].forEach(z => { const r = new TH.Mesh(new TH.BoxGeometry(.14, .9, .14), red); r.position.set(x, y + .45, z); br.add(r); }); }
  V.add(br, 26, 0, -9, 1, 0); V.lamps([[19, 2.6, -7.5], [33, 2.6, -7.5]], { r: .25 }); return V; };
// Muñeco Gigante: aldea de montaña nevada, cedros con nieve, casas de techo de paja, nieve que cae
const paisYuki = (st, sc, R) => { const PA = G.FZ_PAIS2; if (!PA || !PA.on()) return null; const FX2 = G.FZ_FX2;
  const V = PA.dress(st, sc, 'nieve', { fuji: [10, 36, 20], parts: [['nieve', { n: 320, box: [40, 16, 34], at: [0, 0, 0] }]], clouds: 9 });
  PA.hideFloors(sc); V.ground('nieve', 0xf2f6fc, 320, 80);
  for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + rnd(-.05, .05), r = R + rnd(3, 8), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > R) continue; V.tree(k % 3 ? 'nevado' : 'pino', x, z, rnd(6, 9)); }
  if (FX2) [[-15, -16, .5], [15, -15, -.5], [-24, -4, 1.2], [24, -5, -1.2]].forEach(([x, z, ry]) => { const h = FX2.house({ w: 3.2, d: 2.6, h: 1.4, roof: 0xf2f6fc, wood: 0x5a3a24 }); V.add(h, x, 0, z, 1.5, ry); });
  V.lamps([[-R - 1.2, 1.3, -R + 1], [R + 1.2, 1.3, -R + 1]], { glowOnly: 1, r: .3, glow: 0xffc070 }); V.flock({ n: 6, r: 150, h: 40 }); return V; };

// ===================== 1) Sensu: dobla abanicos siguiendo las flechas =====================
const crane = (c = 0xffffff, s = 1) => { const TH = T(), g = new TH.Group(); const tex = X().canvasTex(256, 128, (q) => { const hex = '#' + c.toString(16).padStart(6, '0'); q.fillStyle = hex; q.fillRect(0, 0, 256, 128); q.fillStyle = '#ffffff88'; for (let k = 0; k < 5; k++) { q.beginPath(); q.arc(40 + k * 45, 70 + (k % 2) * 20, 12, 0, 7); q.fill(); } q.strokeStyle = '#0003'; q.lineWidth = 3; for (let k = 0; k <= 12; k++) { q.beginPath(); q.moveTo(128, 128); q.lineTo(128 - Math.cos(k / 12 * Math.PI) * 140, 128 - Math.sin(k / 12 * Math.PI) * 140); q.stroke(); } });
  const leaf = mesh(new TH.RingGeometry(.15 * s, .6 * s, 24, 1, 0, Math.PI), new TH.MeshStandardMaterial({ map: tex, side: 2, roughness: .8 })); g.add(leaf); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI, rib = mesh(new TH.BoxGeometry(.025 * s, .6 * s, .02 * s), Mt(0x6b4423), Math.cos(a) * .3 * s, Math.sin(a) * .3 * s, -.01); rib.rotation.z = a - Math.PI / 2; g.add(rib); } return g; };
MINI.sensu = { noDress: true, n: 'Abanico Veloz', e: '🪭', d: 'Haz abanicos japoneses (sensu) doblando el papel en zigzag. Arriba de TU mesa (de tu color) sale una flecha ◀ o ▶: toca tu botón de ese mismo lado. Cada acierto dobla el papel (🟢). Con seis dobleces correctos tu abanico se abre y se cuelga en la pared. Si te equivocas, el papel se arruga un momento. Gana quien haga más abanicos en 25 segundos.', how: () => '◀ ▶ Sigue la flecha',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffd1dc', '#fff0f3', '#fffaf2'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0xc9b78a); const PV = paisSensu(st, sc, n * W); H5().templeBack(sc, -7, { pais: !!PV }); const seq = []; for (let k = 0; k < 400; k++) seq.push(ri(2));
    const PAP = [0xff6b8a, 0x5ed3ff, 0xffd45a, 0x7ee08a];
    // Mario (2026-12-17): los de atrás no se veían y no se entendía. Filas más separadas, cámara más alta, personaje DETRÁS de su mesa y la flecha grande con su progreso
    const G2 = F.grid2(st, n), RD = G2 ? 5.4 : 3.6;
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, RD), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const desk = mesh(new TH.BoxGeometry(2.2, .5, 1.3), Mt(0x6b4a2a), 0, .25, 0); g.add(desk); g.add(mesh(new TH.BoxGeometry(2.25, .05, 1.35), Mt(col(i)), 0, .51, 0));
      const paper = mesh(new TH.BoxGeometry(1.3, .02, 1.3), Mt(PAP[i], { side: 2 }), 0, .54, 0); g.add(paper);
      const arrow = txtSprite('◀', 1.1, '#fff', X().COLS[i]); arrow.position.set(0, 2.55, -.2); g.add(arrow);
      const line = new TH.Group(); line.position.set(0, 3.1, -.3); g.add(line); // cuerda para colgar los abanicos
      line.add(mesh(new TH.CylinderGeometry(.01, .01, 2.6, 4), Mt(0xffffff), 0, 0, 0)).children; line.children[0].rotation.z = Math.PI / 2;
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(0, 0, -1.05); mon.rotation.y = Math.PI; g.add(mon);
      P.push({ g, paper, arrow, line, mon, k: 0, fold: 0, pts: 0, stun: 0, cpu: cpu(S0, i), rate: G.FZ_K(cpu(S0, i), 'f', rnd(2.3, 3.4)), err: G.FZ_K(cpu(S0, i), 'b', rnd(.06, .16)), acc: 0 }); }
    P.forEach(p => p.mon.rotation.y = 0);
    const cv = F.camFor(st, n, W, 3); st.look(V3(0, 1.2, G2 ? .4 : .2), G2 ? cv.d * .7 : cv.d, G2 ? cv.d * .8 : cv.h + 1.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.arrow), 'sm'); const prog = (p) => `🪭 ${p.pts} · ${'🟢'.repeat(p.fold)}${'⚪'.repeat(6 - p.fold)}`; P.forEach((p, i) => { p.arrow.userData.tagY = .95; tg.set(i, prog(p)); });
    const setArrow = (p, i) => { const t = txtSprite(seq[p.k] ? '▶' : '◀', .9, '#fff', X().COLS[i]); p.arrow.material.map = t.material.map; p.arrow.material.needsUpdate = true; };
    P.forEach(setArrow);
    const press = (i, s) => { const p = P[i]; if (p.stun > 0 || !st._fzGo || p.busy) return;
      if (s === seq[p.k]) { p.k++; p.fold++; if (p.fold < 6) tg.set(i, prog(p)); C.tone(700 + p.fold * 90, 0, .08, 'sine', .06); const f = p.fold, ax = f % 2;
        st.tween(140, k => { p.paper.rotation[ax ? 'x' : 'z'] = Math.sin(k * Math.PI) * .9; }).then(() => { p.paper.rotation.set(0, 0, 0); p.paper.scale.set(Math.pow(.86, Math.ceil(f / 2)), 1 + f * .8, Math.pow(.86, Math.floor(f / 2))); });
        if (f >= 6) { p.busy = true; p.fold = 0; p.pts++; tg.set(i, prog(p)); C.sfx.coin(2); act(p.mon, 'cheer', 1.2); const cr = crane(PAP[i], 1); cr.position.set(0, .7, 0); p.g.add(cr); p.paper.visible = false;
          H5().pop(st, p.g.position.clone().add(V3(0, 2.7, 0)), '¡Abanico!', '#fff');
          const to = V3(-1.1 + ((p.pts - 1) % 8) * .3, -.25, 0); st.tween(650, k => { cr.position.set(to.x * k, .7 + (3.1 - .3 - .7) * k + Math.sin(k * Math.PI) * 1, -.3 * k); cr.rotation.y = k * Math.PI * 4; cr.scale.setScalar(1 - .55 * k); })
            .then(() => { p.g.remove(cr); const c2 = crane(PAP[i], .45); c2.position.copy(to).add(V3(0, -.05, 0)); c2.rotation.z = Math.PI; p.line.add(c2); p.paper.visible = true; p.paper.scale.set(1, 1, 1); p.busy = false; }); }
        setArrow(p, i); }
      else { p.stun = .6; C.sfx.bump(); act(p.mon, 'fall', .8); tg.set(i, '❌ ¡Al revés!'); setTimeout(() => tg.set(i, prog(p)), 650); st.burst(p.paper.getWorldPosition(V3()), ['#fff', X().COLS[i]], 8, { spd: 2, size: .25 }); } };
    const off = F.pads2(S0.pl, press); await C.banner('Mira la flecha de TU mesa y toca ◀ o ▶ del mismo lado<small>6 aciertos (🟢🟢🟢🟢🟢🟢) = 1 abanico 🪭 · si fallas, se arruga un momento</small>', 2600); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { if (p.stun > 0) { p.stun -= dt; p.paper.rotation.y = Math.sin(t * 40) * .3; p.arrow.material.opacity = .4; } else { p.arrow.material.opacity = 1; } const s = .9 + Math.sin(t * 8) * .05; p.arrow.scale.set(s, s, 1);
        if (p.cpu && p.stun <= 0 && !p.busy) { p.acc += dt * p.rate; if (p.acc > 1) { p.acc = 0; press(i, Math.random() < p.err ? 1 - seq[p.k] : seq[p.k]); } } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Tiempo!', 900); const order = F.rankBy(n, i => P[i].pts * 10 + P[i].fold); tg.place(); await win(st, P, order); tg.rm(); return order; } };

// ===================== 2) Kendama: atrapa la bola en la copa =====================
const CUPS = [['Copa grande', 1, .5], ['Copa chica', 2, .34], ['¡Punta!', 3, .22]];
MINI.kendama = { n: 'Kendama Hop', e: '🪀', d: 'La bola de tu kendama se mece en su cuerda. Toca cuando pase justo por encima para saltar y atraparla. Primero en la copa grande (1 punto), luego en la chica (2) y luego en la punta (3), que es más difícil. Si fallas, vuelves a la copa grande. 25 segundos.', how: () => '👆 Toca cuando esté arriba',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fe0c9', '#dcf7ee', '#fffbea'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0x8fbf6a); H5().templeBack(sc, -7);
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      const ken = new TH.Group(); ken.position.set(0, 1.4, 0); g.add(ken); const wood = Mt(0xd9b77a);
      ken.add(mesh(new TH.CylinderGeometry(.07, .07, 1, 10), wood, 0, -.3, 0)); const cross = mesh(new TH.CylinderGeometry(.11, .11, .9, 10), wood, 0, .25, 0); cross.rotation.z = Math.PI / 2; ken.add(cross);
      const big = mesh(new TH.CylinderGeometry(.22, .12, .14, 14, 1, true), Mt(0xd9b77a, { side: 2 }), -.45, .32, 0); ken.add(big); const small = mesh(new TH.CylinderGeometry(.16, .1, .12, 14, 1, true), Mt(0xd9b77a, { side: 2 }), .45, .32, 0); ken.add(small); const spike = mesh(new TH.ConeGeometry(.05, .3, 8), wood, 0, .35, 0); ken.add(spike);
      const ball = mesh(new TH.SphereGeometry(.24, 18, 14), Mt(col(i), { roughness: .3 })); g.add(ball); const str = mesh(new TH.CylinderGeometry(.008, .008, 1, 4), Mt(0xffffff)); g.add(str);
      const mark = mesh(new TH.TorusGeometry(.3, .04, 6, 20), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .6 }), 0, 0, 0); g.add(mark);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(-.9, 0, .4); g.add(mon);
      P.push({ g, ken, big, small, spike, ball, str, mark, mon, ph: rnd(0, 6), sp: rnd(2.6, 3.0), lv: 0, pts: 0, busy: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.6, .9)) }); }
    const two = F.grid2(st, n); if (two) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2.2 }); const cv = F.camFor(st, n, W, 2.2); if (two) st.look(V3(0, 3, .6), cv.d, cv.h + 1.6); else st.look(V3(0, 1.9, 0), cv.d, cv.h - 1.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.ken), 'sm'); P.forEach((p, i) => { p.ken.userData.tagY = 1.6; tg.set(i, `${CUPS[0][0]} · ⭐0`); });
    const tgtX = (p) => p.lv === 0 ? -.45 : p.lv === 1 ? .45 : 0, pos = (p) => { const L = 1.25, a = Math.sin(p.ph) * .9; return [Math.sin(a) * L, 1.75 + 1.25 - Math.cos(a) * L]; }; // pivote sobre el ken
    const tap = (i) => { const p = P[i]; if (p.busy > 0 || !st._fzGo) return; const [bx] = pos(p), ok = Math.abs(bx - tgtX(p)) < CUPS[p.lv][2] * .55; p.busy = .7; p.ok = ok; p.fx = bx; C.sfx.jump();
      setTimeout(() => { if (ok) { const c = CUPS[p.lv]; p.pts += c[1]; C.sfx.coin(c[1]); C.tone(1200, 0, .05, 'square', .03); H5().pop(st, p.g.position.clone().add(V3(0, 3.4, 0)), '+' + c[1] + (p.lv === 2 ? ' ¡Punta!' : ''), p.lv === 2 ? '#ffd23a' : '#fff'); act(p.mon, 'cheer', 1); p.lv = (p.lv + 1) % 3; }
        else { C.sfx.bump(); act(p.mon, 'fall', .8); p.lv = 0; } tg.set(i, `${CUPS[p.lv][0]} · ⭐${p.pts}`); }, 330); };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { const tx = tgtX(p), cy = 1.4 + .32; p.mark.position.set(tx, 1.86, 0); p.mark.scale.setScalar(.8 + CUPS[p.lv][2]); p.mark.material.opacity = .35 + Math.sin(t * 8) * .2;
        p.ken.rotation.z = Math.sin(t * 2 + i) * .05;
        if (p.busy > 0) { p.busy -= dt; const k = 1 - p.busy / .7; if (p.ok) { const k2 = Math.min(1, k / .47); p.ball.position.set(p.fx + (tx - p.fx) * k2, cy + .25 + Math.sin(k2 * Math.PI) * 1.1 + (k2 >= 1 ? 0 : 0), 0); } else { p.ball.position.set(p.fx + (k * 1.4) * Math.sign(p.fx || 1), cy + .9 + Math.sin(k * Math.PI) * 1.2 - k * .6, 0); }
          if (p.busy <= 0) p.ph = Math.PI; }
        else { p.ph += dt * p.sp; const [bx, by] = pos(p); p.ball.position.set(bx, by, 0); if (p.cpu && Math.abs(bx - tx) < CUPS[p.lv][2] * .3 && Math.random() < dt * 9) { if (Math.random() < p.skill - p.lv * .12) tap(i); else { p.ph += .5; tap(i); } } }
        const top = V3(0, 3.0, 0), b = p.ball.position; p.str.position.copy(top).add(b).multiplyScalar(.5); const len = top.distanceTo(b); p.str.scale.y = len; p.str.lookAt(p.g.localToWorld(top.clone())); p.str.rotation.set(0, 0, Math.atan2(b.x - top.x, top.y - b.y)); p.str.visible = p.busy <= 0; });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('⏱ ¡Tiempo!', 900); const order = F.rankBy(n, i => P[i].pts); await win(st, P, order); tg.rm(); return order; } };

// ===================== 3) Hanabi: cuenta los fuegos artificiales de tu color =====================
MINI.hanabi = { noDress: true, n: 'Cuenta Hanabi', e: '🎆', d: 'Noche de festival de verano. Explotan fuegos artificiales de muchos colores. ¡Cuenta solo los de TU color! Al final elige el número con ◀ ▶. Gana quien se acerque más.', how: () => '👀 Cuenta · ◀ ▶ elige',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#060a24', '#1b1f4a', '#3a2a55'); st.setScene(sc); sc.fog = null; const n = S0.pl.length;
    sc.children.filter(o => o.isLight).forEach(l => l.intensity *= .45); F.floor(sc, 0x1d2a3a); const PV = paisHanabi(st, sc);
    if (!PV) for (let k = 0; k < 80; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: rnd(.3, .9), depthWrite: false })); s.scale.setScalar(rnd(.1, .25)); s.position.set(rnd(-40, 40), rnd(12, 30), -30); sc.add(s); }
    if (!PV) { const river = mesh(new TH.PlaneGeometry(80, 6), new TH.MeshStandardMaterial({ color: 0x1a3b6b, roughness: .1, metalness: .5 }), 0, .02, -6); river.rotation.x = -Math.PI / 2; sc.add(river); }
    for (let k = -6; k <= 6; k++) { const l = X().emojiSprite('🏮', .9); l.position.set(k * 1.6, 2.4, -2.5); sc.add(l); }
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(F.laneX(i, n, st.portrait ? 1.9 : 2.7), 0, 2.2); mon.rotation.y = Math.PI + (i - (n - 1) / 2) * .25; sc.add(mon); const ring = mesh(new TH.CylinderGeometry(.75, .75, .05, 28), new TH.MeshBasicMaterial({ color: X().COLS[i], transparent: true, opacity: .8 }), mon.position.x, .03, 2.2); sc.add(ring); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: X().COLS[i], transparent: true, opacity: .55, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(2.6); gl.position.set(mon.position.x, .9, 2.4); sc.add(gl); P.push({ mon, cnt: 0, guess: 0, cpu: cpu(S0, i) }); }
    st.camAt.set(0, 4, -14); st.camT.set(0, 4.5, 12.5 + n * .4 + (st.portrait ? 5 : 0)); st.camP.copy(st.camT);
    const COLS = X().COLS, total = [], plan = [];
    for (let i = 0; i < n; i++) { const c = 7 + ri(7); total[i] = c; for (let k = 0; k < c; k++) plan.push(i); } for (let k = 0; k < 6 + ri(5); k++) plan.push(-1); // blancos que no cuentan
    plan.sort(() => Math.random() - .5); await C.banner('👀 ¡Cuenta solo los de tu color!', 1500);
    const spark = (at, c) => { for (let k = 0; k < 44; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false })); const a = k / 44 * Math.PI * 2, b = rnd(-1, 1), v = V3(Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b) * .3).multiplyScalar(rnd(4.5, 5.5)); sp.scale.setScalar(.45); sp.position.copy(at); sc.add(sp); const t0 = performance.now();
      st.fx.push({ obj: sp, upd: (now, dt) => { const k2 = (now - t0) / 1500; sp.position.addScaledVector(v, dt); v.multiplyScalar(Math.pow(.25, dt)); v.y -= 1.2 * dt; sp.material.opacity = 1 - k2 * k2; return k2 < 1; } }); }
      const fl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); fl.scale.setScalar(5); fl.position.copy(at); sc.add(fl); const t1 = performance.now(); st.fx.push({ obj: fl, upd: (now) => { const k = (now - t1) / 400; fl.material.opacity = .6 * (1 - k); return k < 1; } }); };
    const shell = (ci) => { const c = ci < 0 ? '#ffffff' : COLS[ci], x = rnd(-9, 9), y = rnd(8, 13), z = rnd(-22, -14); const r = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); r.scale.setScalar(.6); sc.add(r); const t0 = performance.now();
      C.tone(300, 0, .6, 'sine', .02, 900);
      st.fx.push({ obj: r, upd: (now) => { const k = Math.min(1, (now - t0) / 520); r.position.set(x, 1 + (y - 1) * (1 - Math.pow(1 - k, 2)), z); if (k >= 1) { spark(V3(x, y, z), c); C.tone(70, 0, .5, 'sine', .25, 40); K.noise && K.noise(0, .3, .06, 1200); } return k < 1; } }); };
    for (let q = 0; q < plan.length; q++) { shell(plan[q]); if (Math.random() < .3 && q + 1 < plan.length) { await sleep(rnd(90, 180)); shell(plan[++q]); } await sleep(rnd(300, 620) * Math.max(.7, 1 - q / plan.length * .4)); }
    await sleep(1600);
    // elegir número
    P.forEach((p, i) => { p.guess = 5; if (p.cpu) p.guess = Math.max(0, total[i] + [0, 0, 1, -1, 2][ri(5)]); });
    const tg = F.tags(st, P.map(p => p.mon), 'big'); const show = () => P.forEach((p, i) => tg.set(i, (p.cpu ? '🤖 ' : '') + p.guess));
    const off = F.pads2(S0.pl, (i, s) => { const p = P[i]; if (p.lock) return; p.guess = Math.max(0, Math.min(20, p.guess + (s ? 1 : -1))); C.tone(600 + p.guess * 20, 0, .05, 'sine', .05); show(); }, ['−', '+']);
    show(); const ck = F.clock(7); await C.banner('¿Cuántos de tu color? ◀ − · + ▶', 1000); await F.runLoop(st, (t) => { ck.set(t); tg.place(); return t >= 7; }); off(); ck.rm(); P.forEach(p => p.lock = true);
    for (const [i, p] of P.entries()) { tg.set(i, `${p.guess} → <b>${total[i]}</b>${p.guess === total[i] ? ' 🎯' : ''}`); tg.place(); C.sfx.coin(1); if (p.guess === total[i]) { st.burst(p.mon.position.clone().setY(2.5), [COLS[i], '#fff'], 24, { spd: 3 }); act(p.mon, 'cheer', 1.5); } await sleep(700); }
    const order = F.rankBy(n, i => -Math.abs(P[i].guess - total[i]) - (P[i].guess > total[i] ? .1 : 0)); await sleep(1200); await win(st, P, order); tg.rm(); return order; } };

// ===================== 4) Shinkansen: frena justo en la línea =====================
const train = (c) => { const TH = T(), g = new TH.Group(); const wht = Mt(0xf6f6f2, { roughness: .3, metalness: .2 });
  const body = mesh(new TH.BoxGeometry(5, .9, .9), wht, -2.5, .75, 0); g.add(body); const nose = mesh(new TH.SphereGeometry(.45, 16, 12), wht, 0, .7, 0); nose.scale.set(2.4, 1, 1); g.add(nose);
  g.add(mesh(new TH.BoxGeometry(5.6, .14, .92), Mt(c), -2.2, .6, 0)); g.add(mesh(new TH.BoxGeometry(4.4, .22, .93), Mt(0x1d2b44), -2.6, 1, 0)); const wnd = mesh(new TH.SphereGeometry(.25, 10, 8), Mt(0x1d2b44), .45, .95, 0); wnd.scale.set(1.6, .6, 1.6); g.add(wnd); return g; };
MINI.shinkansen = { n: '¡Frena el Shinkansen!', e: '🚄', d: 'Eres el conductor del tren bala. Viene rapidísimo hacia la estación: toca UNA vez para frenar. El tren tarda en detenerse, así que frena con tiempo para que la punta quede justo en la línea amarilla. 3 trenes.', how: () => '👆 Toca una vez para frenar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8ecbff', '#d4ecff', '#fff6e6'); st.setScene(sc); const n = S0.pl.length, LZ = 2.2, X0 = -78, W2 = (n * LZ) / 2;
    F.floor(sc, 0x9bbf7a, 200); const fuji = mesh(new TH.ConeGeometry(30, 20, 24), Mt(0x6d7fa8, { flatShading: true }), 10, 8, -60); sc.add(fuji); sc.add(mesh(new TH.ConeGeometry(9.2, 6.2, 24), Mt(0xffffff), 10, 15.1, -59.7));
    const plat = mesh(new TH.BoxGeometry(22, .6, 2.2), Mt(0xb8b4ac), 2, .3, -W2 - 1.1); sc.add(plat); const roofS = mesh(new TH.BoxGeometry(22, .15, 2.6), Mt(0x2e3a3a), 2, 3.2, -W2 - 1.1); sc.add(roofS); for (let k = -4; k <= 4; k++) sc.add(mesh(new TH.CylinderGeometry(.07, .07, 2.6, 6), Mt(0x888888), 2 + k * 2.5, 1.9, -W2 - 1.8));
    // vía con durmientes pintados (se ven pasar: referencia de velocidad)
    const vtex = C.canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#a7a196'; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < .5 ? '#8f897e' : '#bdb7ab'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#7a5a3c'; g.fillRect(20, 6, 26, h - 12); g.fillRect(84, 6, 26, h - 12); g.fillStyle = '#3d3d42'; g.fillRect(0, 14, w, 6); g.fillRect(0, h - 20, w, 6); });
    vtex.wrapS = 1000; vtex.repeat.set(110, 1);
    // tablas de distancia y postes a lo largo de la vía: para saber cuánto falta
    const sign = (txt, bg) => { const t = C.canvasTex(256, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeRect(6, 6, w - 12, h - 12); g.font = '900 78px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2 + 4); }); return new TH.Mesh(new TH.PlaneGeometry(1.7, .85), new TH.MeshBasicMaterial({ map: t })); };
    for (let d = 10; d <= 70; d += 10) { const x = -d, s = sign(d + ' m', d <= 20 ? '#e0402a' : d <= 40 ? '#e8a21a' : '#2f8f4e'); s.position.set(x, 1.15, W2 + .9); sc.add(s); sc.add(mesh(new TH.CylinderGeometry(.06, .06, 1.1, 6), Mt(0x555555), x, .55, W2 + .88)); }
    for (let x = -120; x <= 30; x += 7.5) { const pz = -W2 - (x > -9 && x < 13 ? 2.6 : .7); sc.add(mesh(new TH.CylinderGeometry(.09, .12, 4.6, 6), Mt(0x6f7378), x, 2.3, pz)); sc.add(mesh(new TH.BoxGeometry(.12, .12, n * LZ * .9 + .6), Mt(0x6f7378), x, 4.4, pz + n * LZ * .45 + .3)); }
    sc.add(mesh(new TH.BoxGeometry(160, .02, .03), Mt(0x333333), -45, 4.25, 0));
    // paisaje: cerezos, pinos y arrozales a los lados (detrás de la vía y bajitos delante)
    const PT = G.FZ_PARTS || {};
    for (let x = -118; x <= 34; x += rnd(4.5, 7)) { const back = PT.tree && Math.random() < .5 ? PT.tree(rnd(1, 1.5)) : PT.pine && PT.pine(rnd(1.1, 1.7)); if (back) { back.position.set(x, 0, -W2 - rnd(5, 9) - (x > -11 && x < 15 ? 2 : 0)); back.rotation.y = rnd(0, 6.3); sc.add(back); } }
    for (let x = -114; x <= 30; x += rnd(9, 14)) { if (x > -4 && x < 4) continue; const b = mesh(new TH.SphereGeometry(rnd(.5, .8), 10, 8), Mt([0x5f9a48, 0x6fae52, 0xf3a9c4][Math.floor(rnd(0, 3))], { roughness: .9 }), x, .25, W2 + rnd(2.2, 3.2)); b.scale.y = .6; sc.add(b); }
    for (let k = 0; k < 6; k++) sc.add(mesh(new TH.BoxGeometry(14, .05, 9), Mt(k % 2 ? 0x7fb2c4 : 0x8cc06a, { roughness: .4 }), -100 + k * 20, .03, -W2 - 14));
    const P = []; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * LZ; const bal = new TH.Mesh(new TH.PlaneGeometry(220, 1.4), new TH.MeshStandardMaterial({ map: vtex, roughness: 1 })); bal.rotation.x = -Math.PI / 2; bal.position.set(-80, .04, z); sc.add(bal);
      const ln = mesh(new TH.BoxGeometry(.25, .05, 1.7), new TH.MeshBasicMaterial({ color: 0xffd23a }), 0, .1, z); sc.add(ln); const post = mesh(new TH.CylinderGeometry(.05, .05, 2, 6), Mt(0x333333), 0, 1, z + .85); sc.add(post); const sg = X().emojiSprite('🟡', 1.1); sg.position.set(0, 2.1, z + .85); sc.add(sg); const tr = train(col(i)); tr.position.set(X0 - 5, 0, z); sc.add(tr);
      const mon = await C.makeMon(S0.pl[i].c, .9); mon.position.set(-4.4, 1.2, 0); mon.rotation.y = Math.PI / 2; tr.add(mon); P.push({ tr, mon, z, tot: 0, cpu: cpu(S0, i) }); }
    const goal = sign('🏁', '#ffd23a'); goal.scale.set(.8, 1.4, 1); goal.position.set(0, 3.1, -W2 - .2); sc.add(goal);
    const tg = F.tags(st, P.map(p => p.tr), 'sm'); P.forEach((p, i) => { p.tr.userData.tagY = 2.2; tg.set(i, '📏 0'); });
    // cámara que SIEMPRE encuadra a todos los trenes y la meta (x = 0): busca la distancia justa cada cuadro
    const up = V3(0, 1, 0), dirL = V3(-.12, .6, 1).normalize(), dirP = V3(-.7, 1.7, .6).normalize();
    const fit = (xs) => { const lo = Math.min(...xs), hi = Math.max(...xs), c = V3((lo + hi) / 2, .8, 0), dir = st.portrait ? dirP : dirL, f = dir.clone().negate(), r = f.clone().cross(up).normalize(), u = r.clone().cross(f), tv = Math.tan(st.cam.fov * Math.PI / 360), ta = tv * st.cam.aspect;
      const pts = []; xs.forEach(x => [-W2 - .4, W2 + .9].forEach(z => [0, 2.6].forEach(y => pts.push(V3(x, y, z)))));
      const ok = (d) => { const pos = c.clone().addScaledVector(dir, d); return pts.every(p => { const v = p.clone().sub(pos), zv = v.dot(f); return zv > 1 && Math.abs(v.dot(r) / (zv * ta)) < .86 && Math.abs(v.dot(u) / (zv * tv)) < .78; }); };
      let a = 6, b = 220; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } st.camAt.copy(c); st.camT.copy(c).addScaledVector(dir, b); };
    const frame = () => { const xs = [-3, 4]; P.forEach(p => { if (p.x > X0 - 12) xs.push(p.x + 1.4, p.x - 5.2); }); fit(xs); };
    P.forEach(p => { p.x = X0; }); frame(); st.camP.copy(st.camT);
    const off = C.pads(S0.pl, 'tap', (i) => { const p = P[i]; if (!st._fzGo || p.brake) return; p.brake = true; C.tone(900, 0, .6, 'sawtooth', .02, 300); });
    for (let r = 0; r < 3; r++) { const v0 = [26, 30, 34][r] + rnd(-2, 2), A = rnd(13, 17); // frenado (u/s²)
      P.forEach((p, i) => { Object.assign(p, { x: X0, v: v0, brake: false, stop: false }); p.tr.position.x = X0; tg.set(i, `📏 ${p.tot.toFixed(1)}`); p.cpuAt = -(v0 * v0) / (2 * A) + rnd(-2.6, 2.6); });
      frame(); tg.place(); await C.banner(`Tren ${r + 1} de 3`, 900); await C.countdown(); st._fzGo = true; C.tone(1200, 0, .4, 'sine', .04);
      await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { if (p.stop) return; if (p.cpu && !p.brake && p.x >= p.cpuAt) p.brake = true; if (p.brake) p.v = Math.max(0, p.v - A * dt); p.x += p.v * dt; if (p.v <= 0 || p.x > 25) { p.stop = true; p.v = 0; } p.tr.position.x = p.x; });
        frame(); st.camP.lerp(st.camT, 1 - Math.exp(-dt * 9)); tg.place(); return P.every(p => p.stop); });
      st._fzGo = false; frame(); await sleep(500);
      P.forEach((p, i) => { const d = p.x, e = d > 0 ? d * 1.5 : -d; p.tot += e; const txt = Math.abs(d) < .3 ? '¡PERFECTO!' : d > 0 ? `+${d.toFixed(1)} m` : `${d.toFixed(1)} m`; H5().pop(st, V3(p.x, 2.6, p.z), txt, Math.abs(d) < .3 ? '#ffd23a' : d > 0 ? '#ff8a8a' : '#fff'); tg.set(i, `📏 ${p.tot.toFixed(1)}`); if (Math.abs(d) < .3) { C.sfx.coin(3); act(p.mon, 'cheer', 1.4); } }); tg.place(); await sleep(1800); }
    off(); const order = F.rankBy(n, i => -P[i].tot); await win(st, P, order, p => p.tr); tg.rm(); return order; } };

// ===================== 5) Yukidaruma: rueda tu bola de nieve =====================
// ---------- Fogata detallada (Muñeco Gigante): piedras, leños en tipi, brasas, llamas con shader, chispas, humo y nieve derretida ----------
const FLAME_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FLAME_FS = 'uniform float uT, uSeed, uK; uniform vec3 uC1, uC2, uC3; varying vec2 vUv;\n' +
  'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
  'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }\n' +
  'float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(p); p *= 2.03; a *= 0.5; } return v; }\n' +
  'void main(){ float y = vUv.y; float nz = fbm(vec2(vUv.x * 3.0 + uSeed, y * 2.6 - uT * 2.4)); float nz2 = fbm(vec2(vUv.x * 6.0 - uSeed, y * 5.0 - uT * 4.0));\n' +
  '  float x = (vUv.x - 0.5) * 2.0 + (nz - 0.5) * 1.1 * y + sin(uT * 3.0 + uSeed + y * 4.0) * 0.08 * y;\n' +
  '  float w = mix(0.95, 0.0, pow(y, 1.15)); float d = abs(x) / max(w, 0.001); float top = y + (nz2 - 0.5) * 0.55;\n' +
  '  float body = smoothstep(1.0, 0.45, d) * smoothstep(1.0, 0.5, top) * smoothstep(0.0, 0.1, y);\n' +
  '  float core = smoothstep(0.65, 0.0, d) * smoothstep(0.75, 0.15, top);\n' +
  '  vec3 c = mix(uC3, uC2, smoothstep(0.0, 0.6, body)); c = mix(c, uC1, core);\n' +
  '  float a = clamp(body * 1.25, 0.0, 1.0) * uK; if (a < 0.01) discard; gl_FragColor = vec4(c, a); }';
const fogata = (st, sc) => { const TH = T(), C = X(), g = new TH.Group(), U = [];
  // nieve derretida: charco oscuro y bordo de nieve alrededor
  const wet = new TH.Mesh(new TH.CircleGeometry(1.45, 32), new TH.MeshStandardMaterial({ color: 0x8d97a6, roughness: .35, metalness: .1, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); wet.rotation.x = -Math.PI / 2; wet.position.y = .015; g.add(wet);
  const dirt = new TH.Mesh(new TH.CircleGeometry(.95, 28), new TH.MeshStandardMaterial({ color: 0x241a14, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); dirt.rotation.x = -Math.PI / 2; dirt.position.y = .02; g.add(dirt);
  const berm = mesh(new TH.TorusGeometry(1.6, .16, 8, 36), Mt(0xffffff, { roughness: .95 })); berm.rotation.x = Math.PI / 2; berm.scale.z = .55; berm.position.y = .02; g.add(berm);
  // anillo de piedras redondeadas
  for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + rnd(-.08, .08), s = rnd(.17, .24), c = new TH.Color().setHSL(rnd(.05, .6), rnd(.04, .1), rnd(.13, .21));
    const r = mesh(new TH.IcosahedronGeometry(s, 1), Mt(c.getHex(), { roughness: .7, flatShading: true })); r.position.set(Math.cos(a) * .82, s * .55, Math.sin(a) * .82); r.scale.set(rnd(1, 1.35), rnd(.65, .85), rnd(.9, 1.2)); r.rotation.set(rnd(0, 3), a, rnd(0, 3)); g.add(r); }
  // leños con corteza y corte claro con anillos
  const ringT = C.canvasTex(64, 64, (q) => { q.fillStyle = '#c99a62'; q.fillRect(0, 0, 64, 64); q.strokeStyle = '#8a5f34'; q.lineWidth = 2; for (let r = 6; r < 32; r += 6) { q.beginPath(); q.arc(32, 32, r, 0, 7); q.stroke(); } q.fillStyle = '#2a1a10'; q.beginPath(); q.arc(32, 32, 31, 0, 7); q.lineWidth = 5; q.strokeStyle = '#2a1a10'; q.stroke(); });
  const barkT = C.canvasTex(64, 128, (q) => { q.fillStyle = '#5a3a22'; q.fillRect(0, 0, 64, 128); for (let k = 0; k < 26; k++) { q.strokeStyle = k % 2 ? '#3a2414' : '#7a5232'; q.lineWidth = rnd(1, 3); q.beginPath(); const x = rnd(0, 64); q.moveTo(x, 0); q.bezierCurveTo(x + rnd(-6, 6), 40, x + rnd(-6, 6), 90, x + rnd(-4, 4), 128); q.stroke(); }
    const gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(20,10,5,.85)'); gr.addColorStop(.35, 'rgba(20,10,5,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 128); });
  const barkM = Mt(0xffffff, { map: barkT, roughness: 1, emissive: 0xff4a10, emissiveIntensity: 0 }), endM = Mt(0xffffff, { map: ringT, roughness: .9 });
  const charM = new TH.MeshStandardMaterial({ color: 0x1a0e08, emissive: 0xff4a10, emissiveIntensity: .6, roughness: 1 }); const log = (len, rad, top = endM) => { const m = new TH.Mesh(new TH.CylinderGeometry(rad * .8, rad * 1.08, len, 10, 1), [barkM, top, endM]); m.castShadow = true; return m; };
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3, l = log(1.05, rnd(.07, .09), charM), p = new TH.Group(); p.rotation.y = -a; l.position.set(.24, .44, 0); l.rotation.z = .55; p.add(l); g.add(p); }
  for (let k = 0; k < 2; k++) { const l = log(1.3, .1); l.rotation.z = Math.PI / 2; l.rotation.y = k ? .9 : -.6; l.position.y = .1; g.add(l); }
  // brasas que laten
  const emb = []; for (let k = 0; k < 14; k++) { const s = rnd(.05, .1), m = mesh(new TH.IcosahedronGeometry(s, 0), new TH.MeshStandardMaterial({ color: 0x2a1408, emissive: k % 3 ? 0xff5a10 : 0xffa030, emissiveIntensity: 1.5, roughness: 1, flatShading: true })); const a = rnd(0, 7), r = rnd(0, .55); m.position.set(Math.cos(a) * r, .05, Math.sin(a) * r); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.castShadow = false; g.add(m); emb.push([m, rnd(0, 7), rnd(2, 5)]); }
  // llamas: tres capas que siempre miran a la cámara
  const fl = [[.9, 1.4, 0xc8240a, 0xff6a14, 0xffb030, .9, -.32], [.9, 1.5, 0xc8240a, 0xff6a14, 0xffb030, .9, .3], [1.7, 2.2, 0xc8240a, 0xff6a14, 0xffb030, .95, 0], [1.2, 1.7, 0xff5a10, 0xff9a20, 0xffdc6a, 1, 0], [.65, 1.0, 0xffa020, 0xffd860, 0xfffbe8, 1, 0]].map(([w, h, c3, c2, c1, k, ox], i) => {
    const u = { uT: { value: 0 }, uSeed: { value: rnd(0, 50) }, uK: { value: k }, uC1: { value: new TH.Color(c1) }, uC2: { value: new TH.Color(c2) }, uC3: { value: new TH.Color(c3) } };
    const m = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.ShaderMaterial({ uniforms: u, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, side: TH.DoubleSide, fog: false }));
    m.renderOrder = 5 + i; g.add(m); U.push(u); return { m, h, k, ox }; });
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff9030, transparent: true, depthWrite: false, opacity: .4, fog: false })); glow.scale.set(2.2, 2.2, 1); glow.position.y = .9; glow.renderOrder = 4; g.add(glow);
  const pool = new TH.Mesh(new TH.CircleGeometry(1.9, 32), new TH.MeshBasicMaterial({ map: st.glow, color: 0xff7a20, transparent: true, opacity: .3, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = .03; pool.renderOrder = 3; g.add(pool);
  const light = new TH.PointLight(0xff8a30, 9, 7, 2); light.position.y = 1; g.add(light);
  // chispas que suben y se apagan
  const NS = 26, sp = new Float32Array(NS * 3), sv = []; for (let k = 0; k < NS; k++) sv.push({ l: rnd(0, 1.6), vx: 0, vz: 0, vy: 0 });
  const sg = new TH.BufferGeometry(); sg.setAttribute('position', new TH.Float32BufferAttribute(sp, 3)); const spk = new TH.Points(sg, new TH.PointsMaterial({ map: st.glow, color: 0xffb040, size: .16, transparent: true, depthWrite: false, fog: false })); spk.frustumCulled = false; spk.renderOrder = 8; g.add(spk);
  // humo suave
  const smT = C.canvasTex(64, 64, (q) => { const gr = q.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); });
  const smoke = []; for (let k = 0; k < 6; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smT, color: 0x6a6a72, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 2; g.add(s); smoke.push({ s, t: k / 6 }); }
  // vapor al tocar la fogata
  const steam = []; let boost = 0, hiss = 0;
  g.userData.hit = () => { hiss = .5; for (let k = 0; k < 8; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smT, color: 0xffffff, transparent: true, depthWrite: false, opacity: .9 })); s.position.set(rnd(-.4, .4), .6, rnd(-.4, .4)); s.renderOrder = 9; g.add(s); steam.push({ s, t: 0, vx: rnd(-.6, .6), vz: rnd(-.6, .6) }); } };
  const cam = st.cam, tmp = new TH.Vector3(), up = new TH.Vector3(), rt = new TH.Vector3(); let last = null;
  const upd = (t) => { const dt = last == null ? .016 : Math.min(.05, t - last); last = t; up.set(0, 1, 0).applyQuaternion(cam.quaternion); rt.set(1, 0, 0).applyQuaternion(cam.quaternion);
    hiss = Math.max(0, hiss - dt); const dip = hiss > .25 ? .45 : 1 + hiss * 1.2; boost += (dip - boost) * Math.min(1, dt * 8);
    const fk = (.92 + Math.sin(t * 9.1) * .05 + Math.sin(t * 23.7) * .03) * boost;
    fl.forEach((f, i) => { f.m.quaternion.copy(cam.quaternion); U[i].uT.value = t; const sy = fk * (1 + Math.sin(t * 5 + i) * .04); f.m.scale.set(1, sy, 1); f.m.position.copy(up).multiplyScalar(f.h * sy / 2 - .05).add(tmp.set(0, .18, 0)).addScaledVector(rt, f.ox); });
    light.intensity = 9 * fk + Math.sin(t * 17) * .8; glow.material.opacity = .35 + .12 * fk; pool.material.opacity = .22 + .1 * fk;
    barkM.emissiveIntensity = .15 + .1 * Math.sin(t * 6); emb.forEach(([m, ph, sp2]) => { m.material.emissiveIntensity = 1.1 + Math.sin(t * sp2 + ph) * .7; });
    const pa = sg.attributes.position; sv.forEach((v, k) => { v.l -= dt; if (v.l <= 0) { v.l = rnd(.8, 1.7); pa.setXYZ(k, rnd(-.25, .25), rnd(.3, .7), rnd(-.25, .25)); v.vx = rnd(-.35, .35); v.vz = rnd(-.35, .35); v.vy = rnd(1.4, 2.6) * (hiss > 0 ? 1.6 : 1); }
      pa.setXYZ(k, pa.getX(k) + (v.vx + Math.sin(t * 3 + k) * .3) * dt, pa.getY(k) + v.vy * dt, pa.getZ(k) + v.vz * dt); }); pa.needsUpdate = true;
    smoke.forEach((m) => { m.t = (m.t + dt * .22) % 1; const q = m.t; m.s.position.set(Math.sin(q * 5 + m.t * 9) * .25 + q * .5, 1.7 + q * 2.6, Math.cos(q * 4) * .2); m.s.scale.setScalar(.6 + q * 1.8); m.s.material.opacity = .32 * Math.sin(q * Math.PI); });
    for (let k = steam.length - 1; k >= 0; k--) { const m = steam[k]; m.t += dt; const q = m.t / .9; m.s.position.x += m.vx * dt; m.s.position.z += m.vz * dt; m.s.position.y += 2.2 * dt; m.s.scale.setScalar(.5 + q * 1.4); m.s.material.opacity = .85 * (1 - q); if (q >= 1) { g.remove(m.s); m.s.material.dispose(); steam.splice(k, 1); } } };
  st.upd.push(upd); upd(0); sc.add(g); return g; };
MINI.yukidaruma = { noDress: true, n: 'Muñeco Gigante', e: '⛄', d: 'Jardín nevado. Rueda tu bola de nieve con la palanca por los montones de nieve ❄️ para que crezca. ¡Cuidado con las fogatas, derriten tu bola! Al final se arman los muñecos: gana el más grande. 25 segundos.', how: () => '🕹️ Rueda con la palanca',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#b9d8ff', '#e8f3ff', '#ffffff'); st.setScene(sc); const n = S0.pl.length, D = 25, R = 9;
    F.floor(sc, 0xf4f8ff, 120); if (!(G.FZ_PAIS2 && G.FZ_PAIS2.on())) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, t = G.FZ_PARTS.pine(rnd(1.2, 1.8)); t.position.set(Math.cos(a) * (R + 3), 0, Math.sin(a) * (R + 3)); sc.add(t); t.traverse(o => { if (o.isMesh && o.position.y > .8) { o.material = o.material.clone(); o.material.color.lerp(new TH.Color(0xffffff), .35); } }); }
    const lan = G.FZ_PARTS.lanternStone(1.4); lan.position.set(0, 0, -R - 1); sc.add(lan); paisYuki(st, sc, R);
    const piles = [], fires = []; const FP = [[-4, -2], [4, -2], [0, 4]], spot = (m) => { for (let k = 0; k < 20; k++) { m.position.set(rnd(-R + 1, R - 1), .12, rnd(-R + 1, R - 1)); if (FP.every(([x, z]) => Math.hypot(m.position.x - x, m.position.z - z) > 2.2)) break; } }; const addPile = () => { const m = mesh(new TH.SphereGeometry(.5, 12, 8), Mt(0xffffff, { roughness: 1 })); m.scale.y = .45; spot(m); sc.add(m); piles.push(m); };
    for (let k = 0; k < 22; k++) addPile();
    for (let k = 0; k < 3; k++) { const f = fogata(st, sc); f.position.set(FP[k][0], 0, FP[k][1]); fires.push(f); }
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 4, g = new TH.Group(); g.position.set(Math.cos(a) * 6, 0, Math.sin(a) * 6); sc.add(g);
      const ball = mesh(new TH.SphereGeometry(1, 20, 14), Mt(0xffffff, { roughness: .9 })); g.add(ball); const ring = mesh(new TH.TorusGeometry(1, .06, 6, 24), Mt(col(i))); ring.rotation.x = Math.PI / 2; g.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, 1); sc.add(mon); P.push({ g, ball, ring, mon, r: .35, vx: 0, vz: 0, ix: 0, iz: 0, cpu: cpu(S0, i), hurt: 0 }); }
    st.look(V3(0, 0, 1), 15, 14); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.g), 'sm');
    const off = C.pads(S0.pl, 'stick', (i, dx, dy) => { P[i].ix = dx; P[i].iz = dy; }); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); 
      P.forEach((p, i) => { if (p.cpu) { const pos = p.g.position; let best = null, bd = 1e9; piles.forEach(m => { const d = m.position.distanceTo(pos); if (d < bd) { bd = d; best = m; } }); let dx = 0, dz = 0; if (best) { dx = best.position.x - pos.x; dz = best.position.z - pos.z; }
          fires.forEach(f => { const ex = pos.x - f.position.x, ez = pos.z - f.position.z, d = Math.hypot(ex, ez); if (d < 2.6 + p.r) { dx += ex / d * 3; dz += ez / d * 3; } }); const l = Math.hypot(dx, dz) || 1; p.ix = dx / l * .8; p.iz = dz / l * .8; }
        const sp = 7 / (1 + p.r * .5); p.vx += (p.ix * sp - p.vx) * Math.min(1, dt * 3); p.vz += (p.iz * sp - p.vz) * Math.min(1, dt * 3);
        const pos = p.g.position; pos.x += p.vx * dt; pos.z += p.vz * dt; const dd = Math.hypot(pos.x, pos.z); if (dd > R - p.r) { pos.x *= (R - p.r) / dd; pos.z *= (R - p.r) / dd; }
        const mv = Math.hypot(p.vx, p.vz) * dt; p.ball.rotation.x += p.vz * dt / p.r; p.ball.rotation.z -= p.vx * dt / p.r; p.r += mv * .012; // crece un poquito al rodar
        piles.forEach((m, k) => { if (m.visible && m.position.distanceTo(V3(pos.x, .12, pos.z)) < p.r + .4) { m.visible = false; p.r += .07; C.tone(900 + p.r * 200, 0, .06, 'sine', .04); setTimeout(() => { spot(m); m.visible = true; }, 2500); } });
        p.hurt -= dt; fires.forEach(f => { if (Math.hypot(pos.x - f.position.x, pos.z - f.position.z) < .8 + p.r && p.hurt <= 0) { p.hurt = .5; p.r = Math.max(.35, p.r * .8); f.userData.hit(); C.tone(200, 0, .3, 'sawtooth', .04, 90); st.burst(V3(pos.x, p.r, pos.z), ['#bfe8ff', '#fff'], 14, { spd: 2.5, size: .3 }); } });
        P.forEach((q, j) => { if (j <= i) return; const qp = q.g.position, ex = pos.x - qp.x, ez = pos.z - qp.z, d = Math.hypot(ex, ez), m = p.r + q.r; if (d < m && d > 0) { const k = (m - d) / 2; pos.x += ex / d * k; pos.z += ez / d * k; qp.x -= ex / d * k; qp.z -= ez / d * k; } });
        pos.y = p.r; p.ball.scale.setScalar(p.r); p.ring.scale.setScalar(p.r * 1.03); p.ring.position.y = -p.r * .55;
        if (Math.hypot(p.vx, p.vz) > .3) { let d = Math.atan2(-p.vx, -p.vz) - (p.ba == null ? Math.PI * 0 : p.ba); d = Math.atan2(Math.sin(d), Math.cos(d)); p.ba = (p.ba || 0) + d * (1 - Math.exp(-dt * 6)); } const ba = p.ba || 0, bk = V3(Math.sin(ba), 0, Math.cos(ba)); p.mon.position.set(pos.x + bk.x * (p.r + .45), 0, pos.z + bk.z * (p.r + .45)); p.mon.rotation.y = ba + Math.PI; // el personaje rodea la bola con suavidad para empujarla
        tg.set(i, '⛄ ' + Math.round(p.r * 100)); });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); await C.banner('¡A armar los muñecos! ⛄', 1100);
    for (const p of P) { const head = mesh(new TH.SphereGeometry(p.r * .62, 18, 12), Mt(0xffffff, { roughness: .9 })); head.position.set(0, p.r * 1.5, 0); p.g.add(head); for (const s of [-1, 1]) head.add(mesh(new TH.SphereGeometry(.08, 8, 6), Mt(0x111111), s * p.r * .2, p.r * .12, p.r * .55));
      const hat = mesh(new TH.CylinderGeometry(p.r * .35, p.r * .4, p.r * .4, 14), Mt(0xc8202a), 0, p.r * .62, 0); head.add(hat); const nose = mesh(new TH.ConeGeometry(.08, p.r * .35, 8), Mt(0xff8a1a), 0, 0, p.r * .65); nose.rotation.x = Math.PI / 2; head.add(nose);
      await st.tween(350, k => head.scale.setScalar(Math.max(.01, k))); C.sfx.hop(); }
    const order = F.rankBy(n, i => P[i].r); await sleep(600); await win(st, P, order, p => p.g); tg.rm(); return order; } };
G.FZM6 = Object.assign(G.FZM6 || {}, { paisHanabi }); // fiesta-minis-hanabi.js usa el paisaje
})();
