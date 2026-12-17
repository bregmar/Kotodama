// Kotodama: «Kendama Hop» rehecho (sobrescribe MINI.kendama de fiesta-minis6.js).
// Pedido de Mario (2026-12-17): la física se veía rara (la bola colgaba de un punto en el aire, ENCIMA del kendama) y no se
// entendía dónde caía la bola; además los marcadores se encimaban.
// Ahora: la cuerda va atada al centro del kendama y la bola se mece ABAJO como péndulo de verdad. Al tocar, el kendama da un
// jalón y la bola sale volando con física (gravedad + el impulso del vaivén). Una línea punteada muestra en todo momento
// dónde caería la bola si tocas ya; el blanco (copa grande → copa chica → punta) brilla en verde cuando el punto cae dentro.
// Si cae cerca pero no adentro, pega en la orilla y rebota; si cae lejos, pasa de largo y la cuerda la vuelve a atrapar.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);

// física (unidades del mundo; los personajes miden ~1.1)
const GR = 9, L = .8, R = .2, KY = 1.12, PIV = .25, ZF = .22; // gravedad, cuerda, radio bola, altura del kendama, nudo (sobre KY), bola al frente
const VY0 = 5.3, KX = .32; // jalón hacia arriba y cuánto del vaivén se lleva la bola de lado
// blancos: [nombre, puntos, x, altura donde se apoya la bola, tolerancia, rapidez del vaivén, amplitud]
const CUPS = [['Copa grande', 1, -.45, .39 + R * .55, .17, 1, .72], ['Copa chica', 2, .45, .38 + R * .62, .13, 1.08, .68], ['¡Punta!', 3, 0, .5 + R * .15, .085, 1.12, .6]];
const W0 = Math.sqrt(GR / L);

MINI.kendama = { n: 'Kendama Hop', e: '🪀', d: 'La bola cuelga de la cuerda de tu kendama y se mece. La línea punteada te enseña dónde caería si tocas AHORA: toca cuando su punta llegue a la copa que brilla (se pone verde). Copa grande = 1, copa chica = 2 y la punta = 3. Si fallas, vuelves a la copa grande. 25 segundos.', how: () => '👆 Toca cuando la línea caiga en la copa verde',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fe0c9', '#dcf7ee', '#fffbea'); st.setScene(sc); const n = S0.pl.length, W = 3.4, D = 25;
    F.floor(sc, 0x8fbf6a); H5().templeBack(sc, -7);
    const dotG = new TH.SphereGeometry(.045, 8, 6), endG = new TH.TorusGeometry(.14, .035, 6, 20), wood = Mt(0xd9b77a, { roughness: .55 }), woodD = Mt(0xb98d55, { roughness: .6 });
    const P = []; for (let i = 0; i < n; i++) { const [x, z] = F.slot(st, i, n, W, 3.8), g = new TH.Group(); g.position.set(x, 0, z); sc.add(g);
      // kendama: mango, travesaño con copa grande / copa chica y punta arriba
      const ken = new TH.Group(); ken.position.set(0, KY, 0); g.add(ken);
      ken.add(mesh(new TH.CylinderGeometry(.065, .075, .95, 12), wood, 0, -.32, 0)); ken.add(mesh(new TH.CylinderGeometry(.14, .1, .1, 14), woodD, 0, -.82, 0));
      const cross = mesh(new TH.CylinderGeometry(.1, .1, .86, 12), wood, 0, PIV, 0); cross.rotation.z = Math.PI / 2; ken.add(cross);
      const cup = (x, rt, rb) => { const c = new TH.Group(); c.position.set(x, .32, 0); c.add(mesh(new TH.CylinderGeometry(rt, rb, .14, 18, 1, true), Mt(0xd9b77a, { side: 2, roughness: .55 }))); c.add(mesh(new TH.CircleGeometry(rb, 14), woodD, 0, -.06, 0).rotateX(-Math.PI / 2)); c.add(mesh(new TH.TorusGeometry(rt, .018, 6, 22), woodD, 0, .07, 0).rotateX(Math.PI / 2)); ken.add(c); return c; };
      cup(-.45, .22, .12); cup(.45, .16, .1); ken.add(mesh(new TH.ConeGeometry(.05, .3, 10), woodD, 0, .35, 0));
      ken.add(mesh(new TH.SphereGeometry(.03, 6, 5), Mt(0xffffff), 0, PIV, ZF - .1)); // nudo de la cuerda
      // anillo del blanco (dorado; verde cuando la punta de la línea cae adentro) y su número de puntos
      const ring = mesh(new TH.TorusGeometry(.26, .035, 8, 28), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .9, depthTest: false })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 5; g.add(ring);
      const ball = mesh(new TH.SphereGeometry(R, 20, 16), Mt(col(i), { roughness: .25, metalness: .05 })); g.add(ball);
      ball.add(mesh(new TH.CircleGeometry(.055, 12), Mt(0x222222), 0, R * .98, 0).rotateX(-Math.PI / 2)); // agujero de la bola
      const str = mesh(new TH.CylinderGeometry(.007, .007, 1, 4), Mt(0xfaf6ea)); g.add(str);
      const dm = new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .9, depthTest: false }), dots = []; for (let k = 0; k < 12; k++) { const d = new TH.Mesh(dotG, dm); d.renderOrder = 6; g.add(d); dots.push(d); }
      const end = new TH.Mesh(endG, new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .95, depthTest: false })); end.rotation.x = Math.PI / 2; end.renderOrder = 6; g.add(end);
      const mon = await C.makeMon(S0.pl[i].c, 1.05); mon.position.set(-.95, 0, .25); mon.rotation.y = .5; g.add(mon);
      const c0 = cpu(S0, i) || (G._fzAutoK ? 3 : 0); // _fzAutoK: solo para pruebas
      P.push({ g, ken, ring, ball, str, dots, end, mon, lv: 0, pts: 0, s: 'swing', th: rnd(-.5, .5), A: CUPS[0][6], ph: rnd(0, 6), pos: V3(), vel: V3(), tm: 0, jerk: 0, ok: false, noCatch: false, cpu: c0, skill: G.FZ_K(c0, 'g', rnd(.6, .9)), wait: 0 }); }
    const two = F.grid2(st, n); if (two) G.FZ_TERRACE(sc, G.FZ_TERRACE.back(P.map(p => p.g)), { yb: 2.2 });
    // cámara que encuadra justo a todos (kendama, bola en lo alto, personaje y marcador) sin quedar bajo los botones ni el reloj
    const fit = () => { const cam = st.cam, r = st.r.domElement.getBoundingClientRect(), Wd = r.width || innerWidth, Hh = r.height || innerHeight, pads = [];
      document.querySelectorAll('#fzov .fz-pads > *').forEach(e => { const q = e.getBoundingClientRect(); if (q.height) pads.push([q.left - r.left - 8, q.top - r.top - 8, q.right - r.left + 8, q.bottom - r.top + 8]); });
      // puntos: [mundo, es pie (lleva marcador debajo)]
      const pts = []; P.forEach(p => { [[-1.5, 2.15, 0], [.8, 2.3, 0], [-1.5, 1.3, .3], [.8, 1.3, 0], [-.45, 2.35, 0]].forEach(q => pts.push([p.g.localToWorld(V3(...q)), 0])); [[-1.4, 0, .3], [.7, 0, .2], [-.3, 0, .3]].forEach(q => pts.push([p.g.localToWorld(V3(...q)), 1])); });
      const bb = new (T().Box3)().setFromPoints(pts.map(q => q[0])), c0 = bb.getCenter(V3()), v = V3(), ratio = two ? .55 : .3, at = V3();
      const ok = (dd, sy) => { at.copy(c0); at.y += sy; st.look(at, dd, dd * ratio); cam.position.copy(st.camT); cam.lookAt(st.camAt); cam.updateMatrixWorld();
        return pts.every(([q, foot]) => { v.copy(q).project(cam); const x = (v.x + 1) / 2 * Wd, y = (1 - v.y) / 2 * Hh, yb = y + (foot ? 34 : 0); if (x < 8 || x > Wd - 8 || y < 52 || (x < 120 && y < 112) || yb > Hh - 6) return false; return !pads.some(([l, t, rr, bt]) => x > l - 40 && x < rr + 40 && yb > t && y < bt); }); };
      let best = [99, 0]; for (let k = 0; k <= 16; k++) { const sy = -2 + k * .25; let a = 1, b = 80; if (!ok(b, sy)) continue; for (let j = 0; j < 22; j++) { const m = (a + b) / 2; if (ok(m, sy)) b = m; else a = m; } if (b < best[0] - .02) best = [b, sy]; }
      if (best[0] > 79) best = [F.camFor(st, n, W, 2.2).d, 0]; ok(best[0], best[1]); st.camP.copy(st.camT); };
    fit();
    // marcador chico, a los pies (no tapa la bola ni la línea ni al vecino)
    const tg = F.tags(st, P.map(p => p.g), 'sm fz-tfoot fz-kdt'); P.forEach((p, i) => { p.g.userData.tagY = -.02; });
    const pips = (p) => CUPS.map((c, k) => `<i class="${k < p.lv ? 'ok' : k === p.lv ? 'on' : ''}"></i>`).join('');
    const show = (i) => { const p = P[i]; tg.set(i, `<b>⭐${p.pts}</b><span>${pips(p)}</span>`); }; P.forEach((p, i) => show(i));
    const piv = V3(0, KY + PIV, ZF);
    // posición/velocidad de la bola colgando (péndulo: θ = A·sin(φ))
    const swingPV = (p, w) => { const th = p.A * Math.sin(p.ph), dth = p.A * Math.cos(p.ph) * w; p.th = th; return [piv.x + Math.sin(th) * L, piv.y - Math.cos(th) * L, Math.cos(th) * L * dth, Math.sin(th) * L * dth]; };
    const wOf = (p) => W0 * CUPS[p.lv][5];
    // tiempo de vuelo hasta bajar a la altura y (raíz grande de y0 + v·t − g·t²/2 = y)
    const tHit = (y0, vy, y) => { const d = vy * vy - 2 * GR * (y - y0); return d < 0 ? null : (vy + Math.sqrt(d)) / GR; };
    const yLand = (p) => KY + CUPS[p.lv][3];
    const predict = (p) => { const [bx, by, vx] = swingPV(p, wOf(p)), vx0 = vx * KX, t = tHit(by, VY0, yLand(p)); return { bx, by, vx0, t, x: bx + vx0 * t }; };
    const tap = (i) => { const p = P[i]; if (!st._fzGo || p.s !== 'swing') return; const w = wOf(p), [bx, by, vx] = swingPV(p, w);
      p.px = predict(p).x; p.s = 'fly'; p.noCatch = false; p.rim = false; p.pos.set(bx, by, ZF); p.vel.set(vx * KX, VY0, 0); p.jerk = .22; C.sfx.whoosh(); C.tone(520, 0, .12, 'triangle', .05, 900); };
    const catchIt = (i) => { const p = P[i], c = CUPS[p.lv]; p.s = 'sit'; p.tm = .55; p.pos.set(c[2], yLand(p), 0); p.vel.set(0, 0, 0); p.sq = .18;
      C.tone(260, 0, .07, 'square', .09, 180); C.tone(1500, 0, .05, 'sine', .05); K.noise && K.noise(0, .04, .12, 2600); C.sfx.coin(c[1]); // ¡kon! madera
      H5().pop(st, p.g.position.clone().add(V3(c[2], KY + 1.25, 0)), '+' + c[1] + (p.lv === 2 ? ' ¡Punta!' : ''), p.lv === 2 ? '#ffd23a' : '#fff');
      st.burst && st.burst(p.g.position.clone().add(V3(c[2], yLand(p), 0)), [X().COLS[i], '#fff', '#ffd23a'], p.lv === 2 ? 26 : 14, { spd: 2 });
      p.pts += c[1]; act(p.mon, 'cheer', .9); p.lv = (p.lv + 1) % 3; show(i); };
    const miss = (i, rim) => { const p = P[i]; if (rim) { C.tone(330, 0, .06, 'square', .06, 200); K.noise && K.noise(0, .03, .08, 1800); } C.sfx.bump(); act(p.mon, 'fall', .7); if (p.lv) { p.lv = 0; show(i); } };
    // cuando la cuerda se tensa en vuelo, la bola vuelve a ser péndulo conservando su movimiento
    const toSwing = (p) => { const dx = p.pos.x - piv.x, dy = p.pos.y - piv.y, th = Math.atan2(dx, -dy), w = wOf(p), dth = (p.vel.x * Math.cos(th) + p.vel.y * Math.sin(th)) / L;
      p.A = Math.min(1.4, Math.hypot(th, dth / w)); p.ph = Math.atan2(th, dth / w); p.s = 'swing'; if (Math.abs(dth) > 2) C.tone(140, 0, .06, 'sine', .06, 90); };
    const step = (t, dt) => { P.forEach((p, i) => { const c = CUPS[p.lv], b = p.ball;
        p.jerk = Math.max(0, p.jerk - dt); const jk = p.jerk > 0 ? Math.sin((1 - p.jerk / .22) * Math.PI) : 0; p.ken.position.y = KY - jk * .12; p.ken.rotation.z = 0;
        let pr = null;
        if (p.s === 'swing') { const w = wOf(p); p.A += (c[6] - p.A) * Math.min(1, dt * 1.2); p.ph += w * dt; const [bx, by] = swingPV(p, w); p.pos.set(bx, by, ZF); pr = predict(p);
          if (p.cpu && st._fzGo) { if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) tap(i); }
            else if (Math.abs(pr.x - c[2]) < c[4] * .4 && Math.random() < dt * 10) { if (Math.random() < p.skill - p.lv * .1) tap(i); else p.wait = rnd(.07, .16); } } }
        else if (p.s === 'fly') { const yl = yLand(p), y0 = p.pos.y; p.vel.y -= GR * dt; p.pos.addScaledVector(p.vel, dt); if (p.vel.y < 1) p.pos.z += (0 - p.pos.z) * Math.min(1, dt * 9);
          if (!p.noCatch && p.vel.y < 0 && y0 >= yl && p.pos.y <= yl) { const dx = p.px - c[2]; p.pos.x = p.px; // la misma cuenta que la línea punteada: lo que ves es lo que pasa
            if (Math.abs(dx) <= c[4]) catchIt(i);
            else { p.noCatch = true; const near = [-.45, .45, 0].some(x => Math.abs(p.pos.x - x) < .28); miss(i, near); if (near) { p.vel.y = 2.4; p.vel.x = Math.sign(dx || 1) * 1.6; } } }
          if (p.s === 'fly') { const d = p.pos.distanceTo(piv); if (p.noCatch && d >= L && p.pos.clone().sub(piv).dot(p.vel) > 0) { p.pos.sub(piv).setLength(L).add(piv); toSwing(p); } if (p.pos.y < R) { p.pos.y = R; p.vel.y = Math.abs(p.vel.y) * .3; } } }
        else if (p.s === 'sit') { p.tm -= dt; if (p.tm <= 0) { p.s = 'fly'; p.noCatch = true; p.vel.set(rnd(-.5, .5), 2.2, 0); C.sfx.hop(); } }
        b.position.copy(p.pos); const sq = p.sq > 0 ? (p.sq -= dt, Math.sin(p.sq / .18 * Math.PI) * .22) : 0; b.scale.set(1 + sq, 1 - sq, 1 + sq); b.rotation.z = -p.pos.x * 1.5;
        // cuerda: del nudo a la bola (floja = un poco más gruesa y caída si la bola está más cerca que L)
        const top = V3(0, p.ken.position.y + PIV, ZF), bp = p.pos, len = top.distanceTo(bp); p.str.position.copy(top).add(bp).multiplyScalar(.5); p.str.scale.y = Math.max(.01, len);
        p.str.quaternion.setFromUnitVectors(V3(0, 1, 0), bp.clone().sub(top).normalize()); if (len < L * .97) p.str.position.y -= (L - len) * .25;
        // blanco y línea de dónde caería
        const hot = !!pr && Math.abs(pr.x - c[2]) <= c[4]; p.ring.position.set(c[2], yLand(p) - R * .35, 0); p.ring.scale.setScalar(c[4] / .17 * (hot ? 1.18 : 1 + Math.sin(t * 7) * .06)); p.ring.material.color.setHex(hot ? 0x3dff6a : 0xffd23a); p.ring.material.opacity = p.s === 'swing' ? .95 : .45;
        const vis = !!pr && pr.t; p.dots.forEach((d, k) => { d.visible = vis; if (!vis) return; const tt = pr.t * (k + 1) / (p.dots.length + 1); d.position.set(pr.bx + pr.vx0 * tt, pr.by + VY0 * tt - GR * tt * tt / 2, ZF * (1 - tt / pr.t)); d.scale.setScalar(.6 + k / p.dots.length * .8); });
        p.end.visible = vis; if (vis) { p.end.position.set(pr.x, yLand(p) - R * .3, 0); p.end.material.color.setHex(hot ? 0x3dff6a : col(i)); } }); tg.place(); };
    step(0, 0); const pre = setInterval(() => step(0, .016), 16); // ya se mece durante la cuenta regresiva
    const off = C.pads(S0.pl, 'tap', tap); await sleep(60); fit(); await C.countdown(); clearInterval(pre); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); step(t, Math.min(dt, .05)); return t >= D; });
    st._fzGo = false; off(); ck.rm(); P.forEach(p => { p.dots.forEach(d => d.visible = false); p.end.visible = false; }); await C.banner('⏱ ¡Tiempo!', 900);
    const order = F.rankBy(n, i => P[i].pts * 10 + P[i].lv); tg.place();
    const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.mon.getWorldPosition(V3()).add(V3(0, 2.5, 0)), 60); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };

// estilo del marcador: puntos + 3 lucecitas (copa grande, chica, punta)
const css = document.createElement('style'); css.textContent = `.fz-tag.fz-kdt{display:flex;align-items:center;gap:6px;padding:2px 8px;font-size:15px}.fz-tag.fz-kdt span{display:flex;gap:3px}.fz-tag.fz-kdt i{width:8px;height:8px;border-radius:50%;background:#0002;display:block}.fz-tag.fz-kdt i.ok{background:var(--c)}.fz-tag.fz-kdt i.on{background:#3dff6a;box-shadow:0 0 0 2px #1a9a3a}`;
document.head.appendChild(css);
})();
