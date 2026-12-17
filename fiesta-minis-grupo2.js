// Kotodama: minijuegos para todos (2 a 4 jugadores) de la Fiesta Kotodama, hechos por el hilo de duelos. Diseños propios.
// Mecánicas nuevas: clasificar cosas en su bote (Gomi) y sillas musicales con palanca (Zabuton).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, V = () => G.FZV, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const col = (i) => X().COLS[i];
// cámara que se aleja un poco en pantallas verticales para que quepan los 4
const vlook = (st, at, d, h) => { const a = st.cam.aspect || 1.5, k = a < 1.25 ? Math.max(1, Math.min(1.8, 1.1 / a) / (st.portrait ? 1.3 : 1)) : 1; st.look(at, d * k, h * (1 + (k - 1) * .6)); };
// orden final: más puntos primero; empate al azar
// orden.sc = puntos (sin el azar) para que la Fiesta reparta el premio a todos los empatados
const rank = (P) => { const o = P.map((p, i) => [i, p.pts + Math.random() * .01]).sort((a, b) => b[1] - a[1]).map(x => x[0]); o.sc = o.map(i => P[i].pts); return o; };

// ===================== 1) Gomi: separa la basura como en Japón =====================
// En Japón la basura se separa con mucho cuidado. ◀ = bote rojo 🔥 (se quema) · ▶ = bote azul ♻️ (se recicla)
const BURN = ['🍌', '🍂', '🧻', '🍙', '🥢', '🍎', '🐟', '🌸'], RECY = ['🧴', '🥫', '🥤', '🍾', '📦', '🥛', '📰', '🧃'];
MINI.gomi = { n: '¡A Separar la Basura!', e: '♻️', d: 'En Japón la basura se separa con mucho cuidado. Te cae una cosa: si se quema (cáscaras, hojas, papel de baño, comida) va al bote ROJO 🔥 con ◀. Si se recicla (botellas, latas, cajas, periódico) va al bote AZUL ♻️ con ▶. Bien = +1, mal = −1. ¡Separa todo lo que puedas en 30 segundos!', how: () => '◀ 🔥 · ♻️ ▶',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9fd8ff', '#e1f3ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, W = 2.7;
    F.floor(sc, 0x9a9a9a, 80); const walk = mesh(new TH.BoxGeometry(30, .04, 3), Mt(0xd8d2c4)); walk.position.set(0, .02, .6); sc.add(walk);
    for (let k = -3; k <= 3; k++) { const h = mesh(new TH.BoxGeometry(3.4, 3.6 + (k % 2) * .8, 2), Mt([0xf4e3c3, 0xe8d0b0, 0xdfe7ef][(k + 3) % 3]), k * 3.6, 1.8, -4.5); sc.add(h); const rf = mesh(new TH.BoxGeometry(3.7, .25, 2.4), Mt(0x37474f), k * 3.6, 3.7 + (k % 2) * .8, -4.5); sc.add(rf); }
    const net = mesh(new TH.BoxGeometry(n * W + 1, .05, 2.4), Mt(0x2e7d32, { roughness: 1 })); net.position.set(0, .05, -1.2); sc.add(net); const sign = C.emojiSprite('🚮', 1); sign.position.set(0, 3.4, -3); sc.add(sign);
    const P = []; const bin = (c, x, z, e) => { const g = new TH.Group(); g.position.set(x, 0, z); const b = mesh(new TH.CylinderGeometry(.42, .36, .95, 16), Mt(c)); b.position.y = .48; g.add(b); const l = mesh(new TH.CylinderGeometry(.45, .45, .08, 16), Mt(c)); l.position.y = .98; g.add(l); const ic = C.emojiSprite(e, .45); ic.position.set(0, .5, .44); g.add(ic); sc.add(g); g.userData.lid = l; return g; };
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const bl = bin(0xe0262e, x - .62, -.9, '🔥'), br = bin(0x2b6cd6, x + .62, -.9, '♻️');
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(x, 0, 1.15); mon.rotation.y = Math.PI; mon.userData.tagY = 1.5; sc.add(mon);
      P.push({ x, bl, br, mon, pts: 0, k: 0, item: null, t0: 0, combo: 0, cpu: cpu(S0, i) }); }
    // la misma lista de cosas para todos (justo)
    const seq = [...Array(80)].map(() => { const r = Math.random() < .5; const L = r ? RECY : BURN; return { e: L[ri(L.length)], r }; });
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tags.set(i, '♻️ 0'));
    let run = false; const TOP = 3.1, BOT = 1.25;
    const spawn = (i, t) => { const p = P[i], it = seq[p.k % seq.length]; const s = C.emojiSprite(it.e, .7); s.position.set(p.x, TOP, -.9); sc.add(s); p.item = { s, it, t0: t, fall: Math.max(1.3, 2.4 - p.k * .05) }; p.cpuAt = t + rnd(.55, 1.1); };
    const sort = (i, side) => { const p = P[i]; if (!run || !p.item || p.item.go) return; const { s, it } = p.item; p.item.go = true; const ok = (side === 1) === it.r, B = side ? p.br : p.bl;
      const from = s.position.clone(), to = B.position.clone().setY(1.05); B.userData.lid.rotation.x = -.8; setTimeout(() => B.userData.lid.rotation.x = 0, 350);
      st.tween(260, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * .5; s.scale.setScalar(.7 * (1 - k * .5)); }).then(() => { sc.remove(s); });
      if (ok) { p.combo++; p.pts += 1; C.tone(880 + Math.min(6, p.combo) * 60, 0, .07, 'sine', .05); st.burst(to.clone().setY(1.3), ['#3cc47c', '#fff'], 8, { spd: 2, size: .3 }); tags.set(i, `♻️ ${p.pts}${p.combo >= 3 ? ` · ⚡x${p.combo}` : ''}`); }
      else { p.combo = 0; p.pts -= 1; C.sfx.lose(); act(p.mon, 'fall', .8); tags.set(i, `❌ ${it.e} ${it.r ? 'se recicla' : 'se quema'} · ${p.pts}`); }
      tags.place(); p.mon.userData.lean = side ? -.2 : .2; p.k++; p.item = null; p.wait = .25; };
    const off = F.pads2(S0.pl, (i, s2) => sort(i, s2), ['🔥', '♻️']);
    vlook(st, new TH.Vector3(0, 1.5, -.4), 5.6 + n * 1.1, 1.6); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true; const D = 30, ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt); if (!p.item) { p.wait = (p.wait || 0) - dt; if (p.wait <= 0) spawn(i, t); return; }
        const q = p.item; if (q.go) return; const k = Math.min(1, (t - q.t0) / q.fall); q.s.position.y = TOP - (TOP - BOT) * k; q.s.rotation && (q.s.material.rotation = Math.sin(t * 3 + i) * .2);
        if (k >= 1) { q.go = true; sc.remove(q.s); p.item = null; p.combo = 0; p.k++; p.wait = .2; tags.set(i, `⌛ ${p.pts}`); tags.place(); C.tone(220, 0, .1, 'sine', .04); return; }
        if (p.cpu && t >= p.cpuAt) sort(i, Math.random() < G.FZ_P(p.cpu, .86) ? (q.it.r ? 1 : 0) : (q.it.r ? 0 : 1)); });
      return t >= D; });
    run = false; ck.rm(); off(); P.forEach(p => { if (p.item) sc.remove(p.item.s); }); const ord = rank(P); P.forEach((p, i) => tags.set(i, `♻️ ${p.pts}`)); tags.place();
    await C.banner(`♻️ ¡${C.esc(S0.pl[ord[0]].name)} separó mejor!`, 1300); st.confetti(P[ord[0]].mon.position.clone().setY(3), 60); C.sfx.fan(); act(P[ord[0]].mon, 'cheer', 2); await sleep(1400); tags.rm(); return ord; } };

// ===================== 2) Zabuton: sillas musicales con cojines =====================
const PENTA = [0, 2, 4, 7, 9, 12, 14];
MINI.zabuton = { n: '¡Al Cojín!', e: '🎶', d: 'Sillas musicales al estilo japonés, con cojines zabuton. Mientras suena el shamisen todos caminan en círculo. Cuando la música PARA, corre con tu palanca y siéntate en un cojín. ¡Hay uno menos que jugadores! Quien se queda sin cojín sale. Gana el último sentado.', how: () => '🕹️ Corre al cojín',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#f6e0b8', '#fbeed6', '#fffaf0'); st.setScene(sc); const n = S0.pl.length, R = 2.9;
    F.floor(sc, 0xcbb47a, 80); for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) { const t = mesh(new TH.BoxGeometry(1.9, .04, .95), Mt((a + b) % 2 ? 0xd9cb8e : 0xd2c283, { roughness: 1 })); t.position.set(a * 1.95, .02, b * 1.95 * .5 + (a % 2) * .25); sc.add(t); }
    const wall = mesh(new TH.BoxGeometry(16, 5, .3), Mt(0xf5ecd8), 0, 2.5, -5); sc.add(wall); for (let k = -3; k <= 3; k++) sc.add(mesh(new TH.BoxGeometry(.12, 5, .35), Mt(0x6b4423), k * 2.2, 2.5, -4.95)); const scroll = C.emojiSprite('🎎', 1.2); scroll.position.set(0, 2.6, -4.7); sc.add(scroll);
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.userData.tagY = 1.6; sc.add(mon); P.push({ mon, alive: true, x: 0, z: 0, ix: 0, iz: 0, seat: -1, pts: 0, out: 0, cpu: cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm');
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].ix = x; P[i].iz = y; });
    vlook(st, new TH.Vector3(0, 0, .5), 6.4, 7.2); st.camP.copy(st.camT); await C.countdown();
    let outN = 0, round = 0;
    while (P.filter(p => p.alive).length > 1) { round++; const alive = P.map((p, i) => i).filter(i => P[i].alive), m = alive.length - 1;
      // cojines nuevos, en lugares al azar dentro del círculo
      const cu = []; for (let k = 0; k < m; k++) { let x, z, ok = false, tries = 0; while (!ok && tries++ < 40) { const a = rnd(0, Math.PI * 2), r = rnd(0, 1.7); x = Math.cos(a) * r; z = Math.sin(a) * r; ok = cu.every(c => Math.hypot(c.x - x, c.z - z) > 1.1); }
        const g = mesh(new TH.BoxGeometry(.8, .14, .8), Mt([0x8e44ad, 0xc0392b, 0x2e86c1][k % 3], { roughness: .9 })); g.position.set(x, .08, z); g.scale.setScalar(.01); sc.add(g); st.tween(300, q => g.scale.setScalar(Math.max(.01, q))); cu.push({ g, x, z, by: -1 }); }
      alive.forEach((i, k) => { const p = P[i]; p.seat = -1; p.ang = k / alive.length * Math.PI * 2; tags.set(i, ''); }); tags.place();
      await C.banner(`🎶 Ronda ${round}<small>${m} ${m === 1 ? 'cojín' : 'cojines'} para ${alive.length}</small>`, 1300);
      // música: shamisen sintetizado; para en un momento al azar
      const dur = rnd(3, 6.5); let stopped = false, ct = 0, note = 0;
      await F.runLoop(st, (t, dt) => { if (t < dur) { ct -= dt; if (ct <= 0) { ct = .22; const f = 330 * Math.pow(2, PENTA[(note += 1 + ri(3)) % PENTA.length] / 12); C.tone(f, 0, .2, 'triangle', .06, f * .98); }
          alive.forEach(i => { const p = P[i]; p.ang += dt * .9; p.x = Math.cos(p.ang) * R; p.z = Math.sin(p.ang) * R * .8; p.mon.position.set(p.x, 0, p.z); p.mon.rotation.y = -p.ang; p.mon.userData.lean = .12; }); return false; }
        if (!stopped) { stopped = true; C.banner('<b class="big">¡SIÉNTATE!</b>', 700, 'cd'); C.tone(180, 0, .25, 'square', .06); alive.forEach(i => { if (P[i].cpu) P[i].react = t + rnd(.25, .6); }); }
        // carrera al cojín
        alive.forEach(i => { const p = P[i]; if (p.seat >= 0) return;
          if (p.cpu) { if (t < p.react) { p.ix = p.iz = 0; } else { const free = cu.filter(c => c.by < 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (free) { const dx = free.x - p.x, dz = free.z - p.z, l = Math.hypot(dx, dz) || 1; p.ix = dx / l; p.iz = dz / l; } } }
          const l = Math.hypot(p.ix, p.iz); if (l > .15) { const s = Math.min(1, l); p.x += p.ix / l * s * 3 * dt; p.z += p.iz / l * s * 3 * dt; X().turnTo(p.mon, Math.atan2(p.ix, p.iz), dt); p.mon.userData.lean = .15; } else p.mon.userData.lean = 0;
          const rr = Math.hypot(p.x, p.z); if (rr > R + .4) { p.x *= (R + .4) / rr; p.z *= (R + .4) / rr; }
          const c = cu.find(c => c.by < 0 && Math.hypot(c.x - p.x, c.z - p.z) < .45); if (c) { c.by = i; p.seat = cu.indexOf(c); p.x = c.x; p.z = c.z; C.sfx.coin(1); act(p.mon, 'jump', .6); tags.set(i, '😌'); tags.place(); }
          p.mon.position.set(p.x, p.seat >= 0 ? .14 : 0, p.z); });
        // empujoncitos entre los que corren
        // no se atraviesan: los sentados no se mueven y quien corre se desliza a su lado (radio chico junto a los cojines para que quepa en el de al lado)
        C.sep(alive.map(k => ({ o: P[k].mon, fixed: P[k].seat >= 0, r: P[k].seat >= 0 ? .22 : .4 })), { R: R + .4 }); alive.forEach(k => { if (P[k].seat < 0) { P[k].x = P[k].mon.position.x; P[k].z = P[k].mon.position.z; } });
        return cu.every(c => c.by >= 0) || t > dur + 12; });
      const loser = alive.filter(i => P[i].seat < 0); const lo = loser.length ? loser[0] : alive[ri(alive.length)]; P[lo].alive = false; P[lo].out = ++outN; act(P[lo].mon, 'fall', 1.4); C.sfx.lose(); tags.set(lo, '💨 ¡Sin cojín!'); tags.place();
      await C.banner(`💨 ¡${C.esc(S0.pl[lo].name)} se quedó sin cojín!`, 1300, 'bad'); const pm = P[lo].mon, p0 = pm.position.clone(); await st.tween(500, k => { pm.position.set(p0.x * (1 + k * .9), 0, p0.z + k * 1.5); }); pm.visible = false; tags.set(lo, '');
      cu.forEach(c => sc.remove(c.g)); }
    off(); const w = P.findIndex(p => p.alive); P.forEach(p => p.pts = p.alive ? 99 : p.out); P[w].mon.position.set(0, 0, 0); tags.set(w, '👑'); tags.place();
    await C.banner(`🎶 ¡${C.esc(S0.pl[w].name)} ganó el último cojín!`, 1300); st.confetti(new TH.Vector3(0, 3, 0), 60); C.sfx.fan(); act(P[w].mon, 'cheer', 2); await sleep(1400); tags.rm(); return rank(P); } };

})();
