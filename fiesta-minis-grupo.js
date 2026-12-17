// Kotodama: minijuegos de grupo de la Fiesta Kotodama (para todos, G.FZ_MINI). Diseños propios.
// Rastrillo Zen (territorio con palanca) y ¿Dónde está Tanuki? (seguir el sombrero que se revuelve).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const ov = () => document.getElementById('fzov');
const hexOf = (c) => parseInt(String(c).slice(1), 16);

// ===================== Rastrillo Zen: pinta la arena con tu color =====================
MINI.zen = { n: 'Rastrillo Zen', e: '🪨', d: 'En el jardín zen del templo, cada quien tiene un rastrillo de su color. Muévete con tu palanca: donde pasas, la arena se pinta de tu color. ¡Puedes pintar encima del color de los demás! Gana quien tenga más arena al final. 25 segundos.', how: () => '🕹️ Muévete con la palanca',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#bfe3ff', '#e6f4ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, PT = G.FZ_PARTS;
    F.floor(sc, 0x7fb069, 90); const N = 10, H = N / 2, SAND = new TH.Color(0xeadfc4);
    const frame = mesh(new TH.BoxGeometry(N + .8, .3, N + .8), Mt(0x6b4423)); frame.position.y = .1; sc.add(frame);
    const cells = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const m = mesh(new TH.BoxGeometry(.96, .08, .96), Mt(0xeadfc4, { roughness: 1 })); m.position.set(c - H + .5, .27, r - H + .5); sc.add(m); cells.push({ m, own: -1, x: c - H + .5, z: r - H + .5, rock: false }); }
    // líneas de rastrillo decorativas
    for (let k = 0; k < N; k++) { const l = mesh(new TH.BoxGeometry(N, .005, .03), Mt(0xd8cbb0)); l.position.set(0, .315, k - H + .5); sc.add(l); }
    const ROCKS = [[-1.6, 1.4, .9], [2.2, -1.8, .75], [.4, 2.6, .55]]; ROCKS.forEach(([x, z, r]) => { const rk = mesh(new TH.SphereGeometry(r, 9, 7), Mt(0x8a8580, { flatShading: true })); rk.scale.y = .7; rk.position.set(x, .3 + r * .35, z); sc.add(rk);
      const moss = mesh(new TH.SphereGeometry(r * .55, 8, 6), Mt(0x5a8a3a, { flatShading: true })); moss.scale.y = .35; moss.position.set(x - r * .2, .3 + r * .7, z); sc.add(moss); cells.forEach(c => { if (Math.hypot(c.x - x, c.z - z) < r + .1) { c.rock = true; c.m.visible = false; } }); });
    for (let k = 0; k < 6; k++) { const t = k % 2 ? PT.pine(1.3) : PT.tree(true, 1.4); const a = k / 6 * Math.PI * 2 + .3; t.position.set(Math.cos(a) * 9, 0, Math.sin(a) * 9 - 1); sc.add(t); } const hl = PT.hall(6, 3); hl.position.set(0, 0, -10); sc.add(hl);
    st.look(new TH.Vector3(0, 0, .6), 10.5, 12); st.camP.copy(st.camT); const free = cells.filter(c => !c.rock), total = free.length, COLS = C.COLS;
    const START = [[-H + .7, H - .7], [H - .7, -H + .7], [H - .7, H - .7], [-H + .7, -H + .7]];
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(START[i][0], .3, START[i][1]); sc.add(mon);
      const rake = new TH.Group(); const hd = mesh(new TH.BoxGeometry(.7, .08, .1), Mt(hexOf(COLS[i]))); hd.position.set(0, .05, .45); rake.add(hd); const st2 = mesh(new TH.CylinderGeometry(.03, .03, 1, 6), Mt(0xc9a26b)); st2.rotation.x = 1.1; st2.position.set(0, .4, .2); rake.add(st2); mon.add(rake);
      const col = new TH.Color(hexOf(COLS[i])).lerp(SAND, .35); P.push({ mon, col, vx: 0, vz: 0, ix: 0, iz: 0, cnt: 0, cpu: S0.pl[i].kind !== 'human', tgt: null, tt: 0 }); }
    st.look(new TH.Vector3(0, 0, .6), 10.5, 12); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const pct = (i) => Math.round(P[i].cnt / total * 100);
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].ix = x; P[i].iz = y; });
    const ck = F.clock(25); await C.countdown(); let sndT = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); sndT -= dt;
      P.forEach((p, i) => { if (p.cpu) { p.tt -= dt; if (p.tt <= 0 || !p.tgt || p.tgt.own === i) { p.tt = rnd(.5, .9); const cand = free.filter(c => c.own !== i); cand.sort((a, b) => (Math.hypot(a.x - p.mon.position.x, a.z - p.mon.position.z) - (a.own >= 0 ? -.8 : 0)) - (Math.hypot(b.x - p.mon.position.x, b.z - p.mon.position.z) - (b.own >= 0 ? -.8 : 0))); p.tgt = cand[ri(Math.min(4, cand.length))]; }
          if (p.tgt) { const dx = p.tgt.x - p.mon.position.x, dz = p.tgt.z - p.mon.position.z, l = Math.hypot(dx, dz) || 1; p.ix = dx / l * .8; p.iz = dz / l * .8; } }
        const SP = 3.3; p.vx += (p.ix * SP - p.vx) * Math.min(1, dt * 8); p.vz += (p.iz * SP - p.vz) * Math.min(1, dt * 8);
        let nx = p.mon.position.x + p.vx * dt, nz = p.mon.position.z + p.vz * dt; nx = Math.max(-H + .3, Math.min(H - .3, nx)); nz = Math.max(-H + .3, Math.min(H - .3, nz));
        ROCKS.forEach(([x, z, r]) => { const dx = nx - x, dz = nz - z, d = Math.hypot(dx, dz), m = r + .35; if (d < m) { nx = x + dx / (d || 1) * m; nz = z + dz / (d || 1) * m; } });
        p.mon.position.x = nx; p.mon.position.z = nz; if (Math.hypot(p.vx, p.vz) > .3) { const a = Math.atan2(p.vx, p.vz); let d = a - p.mon.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.mon.rotation.y += d * Math.min(1, dt * 10); } });
      // empujoncitos entre jugadores
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const A = P[a].mon.position, B = P[b].mon.position, dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz); if (d < .7 && d > 0) { const k = (.7 - d) / 2 / d; A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k; } }
      // pintar: la casilla bajo el rastrillo
      P.forEach((p, i) => { const fx = p.mon.position.x + Math.sin(p.mon.rotation.y) * .45, fz = p.mon.position.z + Math.cos(p.mon.rotation.y) * .45;
        [[p.mon.position.x, p.mon.position.z], [fx, fz]].forEach(([x, z]) => { const c = Math.floor(x + H), r = Math.floor(z + H); if (c < 0 || r < 0 || c >= N || r >= N) return; const cell = cells[r * N + c]; if (cell.rock || cell.own === i) return; if (cell.own >= 0) P[cell.own].cnt--; cell.own = i; p.cnt++; cell.m.material.color.copy(p.col); cell.pop = 1; if (sndT <= 0) { sndT = .06; C.tone(500 + ri(300), 0, .03, 'sine', .02); } }); });
      cells.forEach(c => { if (c.pop) { c.pop = Math.max(0, c.pop - dt * 4); c.m.scale.y = 1 + c.pop * 2; } });
      P.forEach((p, i) => tg.set(i, pct(i) + '%')); tg.place(); return t > 25; });
    off(); ck.rm(); await C.banner('¡Alto! Veamos el jardín…', 1200); st.look(new TH.Vector3(0, 0, 0), 9, 14); await sleep(900);
    const order = F.rankBy(n, i => P[i].cnt); act(P[order[0]].mon, 'cheer', 2.4); C.sfx.fan(); st.burst(P[order[0]].mon.position.clone().setY(1.6), ['#ffd45a', '#fff', COLS[order[0]]], 30, { spd: 4 });
    await C.banner(`🪨 <b>${X().esc(S0.pl[order[0]].name)}</b> pintó el ${pct(order[0])}% del jardín`, 1800, 'gold'); tg.rm(); return order; } };

// ===================== ¿Dónde está Tanuki? sombreros que se revuelven =====================
// botones 1-2-3 por jugador, en su esquina
const pads3 = (players, onPick) => { const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human'); const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
  const els = {}; hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad2 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]); el.innerHTML = [0, 1, 2].map(j => `<button data-s="${j}" style="font:900 26px system-ui">${j + 1}</button>`).join(''); box.appendChild(el); els[i] = el;
    el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); onPick(i, +b.dataset.s); })); });
  const kd = (e) => { if (e.repeat || hs[0] == null) return; const j = ['1', '2', '3'].indexOf(e.key); if (j >= 0) onPick(hs[0], j); }; addEventListener('keydown', kd); ov().appendChild(box);
  return { mark: (i, j) => { const el = els[i]; if (!el) return; el.querySelectorAll('button').forEach((b, k) => { b.style.opacity = j == null || k === j ? 1 : .35; b.style.outline = k === j ? '4px solid #fff' : ''; }); }, off: () => { box.remove(); removeEventListener('keydown', kd); } }; };
MINI.kasa = { n: '¿Dónde está Tanuki?', e: '👒', d: 'Tanuki se esconde debajo de uno de los 3 sombreros de paja… ¡y los sombreros se revuelven! No le quites el ojo. Cuando paren, elige 1, 2 o 3 con tus botones. Se revuelven cada vez más rápido, ¡hasta volverse locos! 4 rondas: gana quien más veces encuentre a Tanuki.', how: () => '👆 Elige 1, 2 o 3',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffd9a8', '#ffeed6', '#fff8ec'); st.setScene(sc); const n = S0.pl.length, PT = G.FZ_PARTS;
    F.floor(sc, 0xcfc6b4, 90); const hl = PT.hall(7, 3.4); hl.position.set(0, 0, -6); sc.add(hl); [-4.5, 4.5].forEach(x => { const l = PT.lanternStone(1.1); l.position.set(x, 0, -2.5); sc.add(l); }); for (let k = 0; k < 4; k++) { const t = PT.tree(k % 2 === 0, 1.5); t.position.set((k < 2 ? -1 : 1) * (7 + (k % 2) * 2.2), 0, -3 - k % 2); sc.add(t); }
    const tab = mesh(new TH.BoxGeometry(6, .2, 2.2), Mt(0xc8202a, { roughness: .4 })); tab.position.set(0, .9, 0); sc.add(tab); const cloth = mesh(new TH.BoxGeometry(6.02, .7, 2.22), Mt(0x8a1a1a)); cloth.position.set(0, .55, 0); sc.add(cloth);
    const SX = [-2, 0, 2]; const nums = SX.map((x, k) => { const s = C.emojiSprite(String(k + 1), .55, '#5a2a12'); s.position.set(x, 1.15, 1.25); sc.add(s); return s; });
    const hat = () => { const g = new TH.Group(); const c = mesh(new TH.ConeGeometry(.62, .85, 24, 1, true), Mt(0xe2c27a, { side: 2, roughness: 1 })); c.position.y = .43; g.add(c); const band = mesh(new TH.TorusGeometry(.5, .04, 6, 24), Mt(0xc8202a)); band.rotation.x = Math.PI / 2; band.position.y = .2; g.add(band); const tip = mesh(new TH.SphereGeometry(.07, 8, 6), Mt(0xc9a26b)); tip.position.y = .86; g.add(tip); return g; };
    const H3 = SX.map(x => { const h = hat(); h.position.set(x, 1, 0); sc.add(h); return h; }); let slot = [0, 1, 2]; // slot[k] = sombrero que está en la posición k
    const tanu = C.emojiSprite('🦝', .9); tanu.position.set(0, 1.35, 0); sc.add(tanu);
    // jugadores a los lados de la mesa
    st.look(new TH.Vector3(0, 1.3, .6), 8.8, 3.2); st.camP.copy(st.camT); const POS = [[-3.7, 1.9], [3.7, 1.9], [-3.9, .5], [3.9, .5]]; const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(POS[i][0], 0, POS[i][1]); mon.rotation.y = POS[i][0] < 0 ? Math.PI * .65 : -Math.PI * .65; sc.add(mon); P.push({ mon, pts: 0, spd: 0, pick: null, at: 0, cpu: S0.pl[i].kind !== 'human' }); }
    st.look(new TH.Vector3(0, 1.3, .6), 8.8, 3.2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const upd = () => { P.forEach((p, i) => tg.set(i, '🦝 ' + p.pts)); tg.place(); }; upd(); const placer = () => tg.place(); st.upd.push(placer);
    let open = false, t0 = 0; const pad = pads3(S0.pl, (i, j) => { if (!open || P[i].pick != null) return; P[i].pick = j; P[i].at = performance.now() - t0; pad.mark(i, j); C.tone(600 + j * 120, 0, .06, 'sine', .05); });
    const lift = (k, up, ms = 350) => { const h = H3[slot[k]]; return st.tween(ms, e => { h.position.y = 1 + (up ? e : 1 - e) * 1.25; h.rotation.z = (up ? e : 1 - e) * .25; }); };
    const swap = (a, b, ms) => { const ha = H3[slot[a]], hb = H3[slot[b]], xa = SX[a], xb = SX[b]; const r = Math.abs(xb - xa) / 2 * .6; C.tone(300 + ri(150), 0, .05, 'triangle', .03);
      return st.tween(ms, e => { ha.position.x = xa + (xb - xa) * e; ha.position.z = Math.sin(e * Math.PI) * r; hb.position.x = xb + (xa - xb) * e; hb.position.z = -Math.sin(e * Math.PI) * r; }).then(() => { [slot[a], slot[b]] = [slot[b], slot[a]]; ha.position.z = hb.position.z = 0; }); };
    const ROUNDS = [[5, 400], [7, 300], [9, 220], [12, 165]]; // Mario: cada vez más rápido (y dentro de cada ronda también acelera) await C.countdown();
    for (let r = 0; r < ROUNDS.length; r++) { const [sw, ms] = ROUNDS[r]; let pos = ri(3); // posición de Tanuki
      tanu.visible = true; tanu.position.set(SX[pos], 1.35, 0); await C.banner(`Ronda ${r + 1}: Tanuki está en el <b>${pos + 1}</b>`, 900); await lift(pos, true, 250); await sleep(500); await lift(pos, false, 250); tanu.visible = false;
      const tH = slot[pos]; // sombrero que tapa a Tanuki
      for (let k = 0; k < sw; k++) { const a = ri(3), b = (a + 1 + ri(2)) % 3; await swap(a, b, Math.max(110, ms * (1 - .4 * k / sw))); }
      pos = slot.indexOf(tH); P.forEach((p, i) => { p.pick = null; pad.mark(i, null); });
      await C.banner('<b>¿Dónde está Tanuki?</b><small>Elige 1, 2 o 3</small>', 700); open = true; t0 = performance.now();
      P.forEach((p, i) => { if (p.cpu) setTimeout(() => { if (open && p.pick == null) { p.pick = Math.random() < .7 - r * .11 ? pos : (pos + 1 + ri(2)) % 3; p.at = performance.now() - t0; } }, rnd(700, 2600)); });
      const ck = F.clock(5); await F.runLoop(st, t => { ck.set(t); return t > 5 || P.every(p => p.pick != null); }); ck.rm(); open = false;
      P.forEach((p, i) => { if (p.pick != null) { const d = C.emojiSprite('●', .45); d.material.color = new TH.Color(hexOf(C.COLS[i])); d.position.set(SX[p.pick] + (i - (n - 1) / 2) * .28, 2.5, .3); sc.add(d); p.dot = d; } });
      await sleep(400); tanu.position.set(SX[pos], 1.35, 0); tanu.visible = true; Z().drum && Z().drum(500); await sleep(500); await Promise.all([0, 1, 2].map(k => lift(k, true, 300)));
      st.burst(new TH.Vector3(SX[pos], 1.6, 0), ['#ffd45a', '#fff'], 20, { spd: 3 }); let any = false;
      P.forEach((p, i) => { if (p.pick === pos) { p.pts++; p.spd += p.at; any = true; act(p.mon, 'cheer', 1.4); } else { p.spd += 6000; act(p.mon, 'fall', 1.2); } }); any ? C.sfx.coin(3) : C.sfx.lose(); upd();
      await sleep(1300); P.forEach(p => { if (p.dot) { sc.remove(p.dot); p.dot = null; } }); await Promise.all([0, 1, 2].map(k => lift(k, false, 250))); }
    pad.off(); st.upd.splice(st.upd.indexOf(placer), 1); tg.rm(); tanu.visible = true; return [...Array(n).keys()].sort((a, b) => P[b].pts - P[a].pts || P[a].spd - P[b].spd); } };
})();
