// Kotodama: duelos 1 contra 1 de la Fiesta Kotodama (casilla VS), tanda 3. Diseños propios con cultura japonesa.
// Mecánicas nuevas que no usa ningún otro minijuego: deslizar el dedo (molinetes), reloj interno (zen),
// perseguir y escapar (onigokko) y buscar el distinto (maneki-neko). Usa las ayudas de fiesta-minis-vs.js (G.FZV).
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, V = () => G.FZV, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const ov = () => document.getElementById('fzov');
const now = () => performance.now();

if (!document.getElementById('fzvs2-css')) { const s = document.createElement('style'); s.id = 'fzvs2-css'; s.textContent = `
.fzs-zone{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 12px);width:min(44vw,340px);height:200px;pointer-events:auto;touch-action:none;z-index:6;border:4px dashed var(--c);border-radius:26px;background:#ffffff26;box-sizing:border-box}
.fzs-zone.l{left:10px}.fzs-zone.r{right:10px}.fzs-zone.full{left:calc(50% - min(22vw,170px))}
.fzs-zone .hint{position:absolute;bottom:12px;left:0;right:0;text-align:center;font:900 18px system-ui;color:#fff;text-shadow:0 2px 4px #0008;pointer-events:none}
.fzs-zone .big{position:absolute;top:30%;left:0;right:0;text-align:center;font-size:52px;opacity:.55;pointer-events:none}
.fzs-seq{position:absolute;top:92px;display:flex;gap:6px;padding:6px 10px;border-radius:16px;background:#fff8ea;border:3px solid var(--c);font:900 34px system-ui;color:#222}
.fzs-seq.l{left:3vw}.fzs-seq.r{right:3vw}.fzs-seq span{width:40px;text-align:center;transition:.2s}.fzs-seq span.ok{color:#3cc47c;transform:scale(.8)}.fzs-seq span.nx{color:#e0262e;transform:scale(1.2)}
.fzs-seq.bad{animation:fzsShake .3s}@keyframes fzsShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.fzs-trail{position:fixed;width:16px;height:16px;margin:-8px;border-radius:50%;background:#111;pointer-events:none;z-index:8;opacity:.75;transition:opacity .4s}
.fzs-grid{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 12px);display:grid;grid-template-columns:repeat(3,62px);gap:6px;padding:8px;border-radius:18px;background:#fffd;border:4px solid var(--c);pointer-events:auto}
.fzs-grid.l{left:10px}.fzs-grid.r{right:10px}.fzs-grid button{height:62px;font-size:38px;border-radius:14px;border:2px solid #0002;background:#fff8ea;padding:0;touch-action:none}
.fzs-grid.off{filter:grayscale(1) brightness(.8)}.fzs-grid button.good{background:#c8f5d2}.fzs-grid button.bad{background:#ffc9c9}
@media (max-width:560px){.fzs-grid{grid-template-columns:repeat(3,50px);gap:4px;padding:5px}.fzs-grid button{height:50px;font-size:30px}.fzs-seq{font-size:26px}.fzs-seq span{width:30px}.fzs-seq.r{top:146px}}
.fzs-time{position:absolute;left:50%;top:92px;transform:translateX(-50%);font:900 46px 'Potta One',system-ui;color:#fff;text-shadow:0 3px 10px #000a;background:#0004;padding:4px 22px;border-radius:20px;transition:opacity .6s}
`; document.head.appendChild(s); }

// ===================== VS 7) Molinetes al Viento (kazaguruma): deslizar el dedo =====================
const ARW = ['↑', '→', '↓', '←'], PINC = [[0xff4d6d, 0xffd45a], [0x3d8bff, 0xffffff], [0x3cc47c, 0xffd45a], [0x9b6bff, 0xff8ad8], [0xff7a1a, 0x3dd6ff]];
const pinwheel = (TH, c1, c2) => { const g = new TH.Group(), hub = new TH.Group(); g.add(hub); for (let k = 0; k < 4; k++) { const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute([0, 0, 0, .55, 0, 0, .55, .55, .02], 3)); geo.computeVertexNormals();
    const m = new TH.Mesh(geo, new TH.MeshStandardMaterial({ color: k % 2 ? c2 : c1, side: 2, roughness: .6 })); m.rotation.z = k * Math.PI / 2; hub.add(m); }
  const pin = new TH.Mesh(new TH.SphereGeometry(.06, 8, 6), new TH.MeshStandardMaterial({ color: 0xffffff })); hub.add(pin); const stick = new TH.Mesh(new TH.CylinderGeometry(.025, .025, 1.3, 6), new TH.MeshStandardMaterial({ color: 0xd9b77a })); stick.position.set(0, -.65, -.03); g.add(stick); g.userData.hub = hub; return g; };
DUEL.kaze = { n: 'Molinetes al Viento', e: '🎐', d: 'En las fiestas de verano venden molinetes de papel (kazaguruma). Arriba ves de dónde debe soplar el viento: desliza el dedo en tu mitad de la pantalla en esa dirección, una flecha tras otra. Si te equivocas, el viento se corta un momento. ¡Gana quien haga girar sus 5 molinetes primero!', how: () => '👆 Desliza en tu lado',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#8fd0ff', '#d9f2ff', '#fff6e0'); st.setScene(sc); F.floor(sc, 0x9fd36a, 80); H.backdrop(sc, -7);
    const rand = H.seeded(ri(1e9)), LEN = [3, 4, 4, 5, 5], seqs = LEN.map(n => [...Array(n)].map(() => Math.floor(rand() * 4)));
    const P = [];
    for (let i = 0; i < 2; i++) { const x = i ? 1.6 : -1.6; const stand = mesh(new TH.BoxGeometry(2.3, .7, .6), Mt(0x8a5a2b), x, .35, .4); sc.add(stand);
      const wh = PINC.map((c, k) => { const w = pinwheel(TH, c[0], c[1]); w.position.set(x - .84 + k * .42, 1.2 + (k % 2) * .18, .4); w.scale.setScalar(.36); sc.add(w); return w; });
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x + (i ? 1.65 : -1.65), 0, .5); mon.rotation.y = i ? -.7 : .7; mon.userData.tagY = 1.75; sc.add(mon);
      P.push({ wh, mon, k: 0, s: 0, stun: 0, pts: 0, cpu: H.cpu(S0, i), x, spin: 0 }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tags.set(i, '🎐 0/5'));
    const boxes = P.map((p, i) => H.el('fzs-seq ' + (i ? 'r' : 'l'), '', H.colOf(S0, i)));
    const show = (i) => { const p = P[i]; if (p.k >= 5) { boxes[i].innerHTML = '<span>✅</span>'; return; } boxes[i].innerHTML = `<span style="width:auto;margin-right:6px">🎐${p.k + 1}</span>` + seqs[p.k].map((d, j) => `<span class="${j < p.s ? 'ok' : j === p.s ? 'nx' : ''}">${ARW[d]}</span>`).join(''); };
    let run = false, win = -1;
    const stroke = (i, d) => { const p = P[i]; if (!run || p.k >= 5 || p.stun > 0) return; const want = seqs[p.k][p.s];
      if (d === want) { const w = p.wh[p.k]; p.spin = 6 + p.s * 3; C.tone(500 + p.s * 80, 0, .08, 'triangle', .05); p.s++; p.mon.userData.lean = .25;
        const leaf = H.sprite('🍃', .4, w.position.x + [0, .8, 0, -.8][d] * -1, w.position.y + [-.8, 0, .8, 0][d], .5); sc.add(leaf); const dx = [0, .8, 0, -.8][d], dy = [.8, 0, -.8, 0][d], l0 = leaf.position.clone(); st.tween(380, k => { leaf.position.set(l0.x + dx * k * 1.2, l0.y + dy * k * 1.2, .5); H.fade(leaf, 1 - k); }).then(() => sc.remove(leaf));
        if (p.s >= seqs[p.k].length) { p.k++; p.s = 0; p.spin = 0; C.sfx.coin(p.k); tags.set(i, `🎐 ${p.k}/5`); tags.place(); w.userData.done = true; st.tween(400, k => w.scale.setScalar(.42 + .2 * Math.sin(k * Math.PI))); st.burst(w.position.clone(), ['#fff', '#ffd45a', '#3dd6ff'], 16, { spd: 3 });
          H.act(p.mon, 'jump', .7); if (p.k >= 5 && win < 0) win = i; } }
      else { p.stun = .7; p.spin = 0; C.sfx.lose(); boxes[i].classList.remove('bad'); void boxes[i].offsetWidth; boxes[i].classList.add('bad'); }
      show(i); };
    // zonas para deslizar (una por jugador humano) + teclado: flechas jugador 1, WASD jugador 2
    // un solo .fz-pads con la zona de cada humano (en orden): fiesta-edges.js pone a cada quien en su lado del iPad y fiesta-live.js la manda a su control
    const hs = [0, 1].filter(i => !P[i].cpu), zbox = document.createElement('div'); zbox.className = 'fz-pads'; ov().appendChild(zbox);
    const zones = hs.map(i => { const z = document.createElement('div'); z.className = 'fzs-zone ' + (hs.length === 1 ? 'full' : i ? 'r' : 'l'); z.style.setProperty('--c', H.colOf(S0, i)); z.innerHTML = `<div class="big">👆</div><div class="hint">Desliza aquí</div>`; zbox.appendChild(z); let p0 = null;
      const turn = (d) => z.closest('.fz-e-t') ? (d + 2) % 4 : d; // si juegas arriba (girado), tu «arriba» es el «abajo» de la pantalla
      z.addEventListener('pointerdown', e => { e.preventDefault(); p0 = [e.clientX, e.clientY, e.pointerId]; try { z.setPointerCapture(e.pointerId); } catch (x) { } });
      z.addEventListener('pointermove', e => { if (!p0 || e.pointerId !== p0[2]) return; const t = document.createElement('div'); t.className = 'fzs-trail'; t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px'; ov().appendChild(t); setTimeout(() => t.style.opacity = 0, 30); setTimeout(() => t.remove(), 450);
        const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; if (Math.hypot(dx, dy) > 40) { stroke(i, turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0))); p0 = null; } });
      z.addEventListener('pointerup', () => p0 = null); return z; });
    const KM = [{ ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }, { w: 0, d: 1, s: 2, a: 3 }];
    const kd = (e) => { if (e.repeat) return; hs.forEach((i, k) => { const d = KM[k][e.key]; if (d != null) stroke(i, d); }); }; addEventListener('keydown', kd);
    P.forEach((p, i) => show(i)); H.vlook(st, new TH.Vector3(0, .9, 0), 6.8, 2.4); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true;
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { p.stun -= dt; p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt); p.spin *= Math.pow(.5, dt);
        p.wh.forEach((w, k) => { w.userData.hub.rotation.z -= dt * (w.userData.done ? 14 : k === p.k ? p.spin : 0); if (!w.userData.done) w.scale.setScalar(k === p.k ? .36 + .06 * (1 + Math.sin(t * 5)) / 2 + .04 : .36); });
        if (p.cpu && p.k < 5 && p.stun <= 0) { p.cd = (p.cd == null ? rnd(.5, .9) : p.cd) - dt; if (p.cd <= 0) { p.cd = rnd(.42, .85); const w = seqs[p.k][p.s]; stroke(i, Math.random() < G.FZ_P(p.cpu, .08) ? (w + 1) % 4 : w); } } });
      return win >= 0 || t > 75; });
    run = false; removeEventListener('keydown', kd); zbox.remove(); boxes.forEach(b => b.remove()); if (win < 0) win = P[0].k === P[1].k ? (P[0].s >= P[1].s ? 0 : 1) : P[0].k > P[1].k ? 0 : 1; P[win].pts = 1;
    C.banner(`🎐 ¡Los 5 molinetes de ${C.esc(S0.pl[win].name)} giran!`, 1200); await H.winFx(st, P, win); tags.rm(); return H.end(P); } };

// ===================== VS 8) Diez Segundos Zen: reloj interno =====================
DUEL.zen = { n: 'Diez Segundos Zen', e: '🧘', d: 'En el templo zen se medita en silencio. El reloj cuenta en voz alta los primeros segundos y luego se esconde. Toca tu botón cuando creas que llegó exactamente al número de la ronda. ¡Gana quien se acerque más! Son 3 rondas.', how: () => '🧘 Toca al llegar al número',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#cfe3f0', '#eef4f2', '#fbfaf2'); st.setScene(sc); H.backdrop(sc, -10);
    // jardín de arena rastrillada (karesansui): surcos paralelos, círculos alrededor de las rocas, musgo, borde de madera y cerca de bambú
    const GW = 14, GD = 8, GZ = -5.1, PPU = 80, ROCKS = [[-2.7, -3.4, .62, 3], [2.5, -4.4, .5, 2], [.3, -7, .7, 3], [-5.3, -7.2, .35, 1], [5.4, -2.4, .32, 1]];
    const sand = (() => { const cv = document.createElement('canvas'); cv.width = GW * PPU; cv.height = GD * PPU; const g = cv.getContext('2d'); const W2 = cv.width, H2 = cv.height;
      const grooves = (clip) => { g.save(); if (clip) clip(); g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W2, H2); g.restore(); };
      grooves(); for (let y = 6; y < H2; y += 12) { g.strokeStyle = '#d6c9a6'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= W2; x += 20) g.lineTo(x, y + Math.sin(x * .004 + y * .02) * 1.5); g.stroke(); g.strokeStyle = '#fbf6e8'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= W2; x += 20) g.lineTo(x, y + 4 + Math.sin(x * .004 + y * .02) * 1.5); g.stroke(); }
      ROCKS.forEach(([x, z, r]) => { const cx = (x + GW / 2) * PPU, cy = (z - (GZ - GD / 2)) * PPU, R0 = (r + .25) * PPU, Rn = R0 + 6 * 12; g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(cx, cy, Rn + 4, 0, 7); g.fill();
        for (let rr = R0; rr <= Rn; rr += 12) { g.strokeStyle = '#d6c9a6'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); g.strokeStyle = '#fbf6e8'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, rr + 4, 0, 7); g.stroke(); } });
      const t = new TH.CanvasTexture(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; })();
    F.floor(sc, 0x7da05a, 80);
    const gar = mesh(new TH.PlaneGeometry(GW, GD), new TH.MeshStandardMaterial({ map: sand, bumpMap: sand, bumpScale: 2.5, roughness: 1 })); gar.rotation.x = -Math.PI / 2; gar.position.set(0, .04, GZ); sc.add(gar);
    const wood = Mt(0x6b4a2b, { roughness: .9 }); for (const [w, d, x, z] of [[GW + .4, .2, 0, GZ + GD / 2 + .1], [GW + .4, .2, 0, GZ - GD / 2 - .1], [.2, GD, -GW / 2 - .1, GZ], [.2, GD, GW / 2 + .1, GZ]]) sc.add(mesh(new TH.BoxGeometry(w, .14, d), wood, x, .07, z));
    ROCKS.forEach(([x, z, r, k]) => { const moss = mesh(new TH.SphereGeometry(r * 1.25, 14, 8), Mt(0x4f8a2e, { roughness: 1, flatShading: true })); moss.scale.y = .18; moss.position.set(x, .05, z); sc.add(moss);
      for (let j = 0; j < k; j++) { const rs = r * (j ? rnd(.45, .6) : 1); const rk = mesh(new TH.IcosahedronGeometry(rs, 0), Mt([0x77746c, 0x8a867c, 0x5f5d57][j % 3], { flatShading: true, roughness: .95 })); rk.scale.set(1.15, rnd(.75, 1.15), .9); rk.rotation.set(rnd(0, 1), rnd(0, 6), rnd(0, .4)); rk.position.set(x + (j ? (j % 2 ? 1 : -1) * r * .95 : 0), rs * .55, z + (j ? r * .35 : 0)); sc.add(rk); } });
    // cerca de bambú al fondo del jardín
    for (let x = -GW / 2; x <= GW / 2; x += .16) sc.add(mesh(new TH.CylinderGeometry(.06, .06, 1.6, 6), Mt([0xb9a14a, 0xa8913c][Math.round(x * 6.25) & 1]), x, .8, GZ - GD / 2 - .45));
    for (const y of [.4, 1.2]) { const tie = mesh(new TH.BoxGeometry(GW + .2, .08, .1), Mt(0x3b2a18), 0, y, GZ - GD / 2 - .36); sc.add(tie); }
    // tarima de madera (engawa) donde meditan
    sc.add(mesh(new TH.BoxGeometry(6.4, .16, 2.2), Mt(0x9a6a3c, { roughness: .8 }), 0, .08, .2)); for (let k = 0; k < 9; k++) sc.add(mesh(new TH.BoxGeometry(.03, .02, 2.2), Mt(0x6b4a2b), -3.2 + k * .8, .17, .2));
    const bell = G.FZ_PARTS && G.FZ_PARTS.lanternStone ? G.FZ_PARTS.lanternStone(1) : null; if (bell) { bell.position.set(-4.1, 0, -.4); sc.add(bell); const b2 = G.FZ_PARTS.lanternStone(1); b2.position.set(4.1, 0, -.4); sc.add(b2); }
    const P = [];
    for (let i = 0; i < 2; i++) { const x = i ? 1.6 : -1.6; const cush = mesh(new TH.CylinderGeometry(.6, .65, .18, 20), Mt(i ? 0x3d5bd6 : 0xc0392b)); cush.position.set(x, .25, 0); sc.add(cush);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, .34, 0); mon.rotation.y = 0; mon.userData.tagY = 1.75; sc.add(mon); P.push({ mon, pts: 0, cpu: H.cpu(S0, i), tap: null, tot: 0 }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); const clk = H.el('fzs-time', '0'); clk.style.opacity = 0;
    let t0 = 0, open = false;
    const tap = (i) => { const p = P[i]; if (!open || p.tap != null) return; p.tap = (now() - t0) / 1000; C.tone(1318, 0, .5, 'sine', .05); tags.set(i, '🔔'); tags.place(); p.mon.userData.hitK = .3; };
    const off = H.vsPads(S0, [{ t: '🧘' }], tap); H.vlook(st, new TH.Vector3(0, .9, -.6), 7.4, 3.2); st.camP.copy(st.camT); tags.place();
    const goals = [10, 7, 12];
    for (let r = 0; r < 3; r++) { const goal = goals[r]; P.forEach((p, i) => { p.tap = null; tags.set(i, '⭐ ' + p.pts); }); tags.place();
      await C.banner(`Ronda ${r + 1} de 3<small>Toca cuando el reloj llegue a <b>${goal}</b> segundos</small>`, 1800); await C.countdown(); t0 = now(); open = true; clk.style.opacity = 1;
      P.forEach((p, i) => { if (p.cpu) setTimeout(() => tap(i), (goal + rnd(-.75, .75)) * 1000); });
      let shown = -1; await F.runLoop(st, () => { const e = (now() - t0) / 1000, s = Math.floor(e); if (s !== shown && s <= 3) { shown = s; clk.textContent = s; if (s > 0) C.tone(660, 0, .06, 'sine', .04); } if (e > 3.2) clk.style.opacity = 0; P.forEach(p => { if (p.tap == null) p.mon.userData.lean = Math.sin(e * 1.4) * .04; }); return P.every(p => p.tap != null) || e > goal + 4; });
      open = false; P.forEach(p => { if (p.tap == null) p.tap = goal + 4; });
      // revelación con redoble
      clk.style.opacity = 1; Z().drum(1200); await st.tween(1200, k => { clk.textContent = (goal * k).toFixed(2); });
      const d = P.map(p => Math.abs(p.tap - goal)); P.forEach((p, i) => { tags.set(i, `${p.tap.toFixed(2)} s · ${d[i] < .05 ? '¡PERFECTO!' : (d[i] < 1 ? 'a ' + d[i].toFixed(2) : 'a ' + d[i].toFixed(1))}`); }); tags.place(); clk.textContent = goal.toFixed(2);
      const w = d[0] === d[1] ? -1 : d[0] < d[1] ? 0 : 1; if (w >= 0) { P[w].pts++; C.sfx.coin(2); H.act(P[w].mon, 'cheer', 1.2); st.burst(P[w].mon.position.clone().setY(2), ['#ffd45a', '#fff'], 18, { spd: 3 }); } await sleep(2400); clk.style.opacity = 0; }
    off(); clk.remove(); if (P[0].pts === P[1].pts) P[ri(2)].pts += .5; const w = P[0].pts > P[1].pts ? 0 : 1; await H.winFx(st, P, w); tags.rm(); return H.end(P); } };

// ===================== VS 9) Onigokko: las traes (perseguir y escapar) =====================
DUEL.oni = { n: 'Onigokko: ¡Las Traes!', e: '🏃', d: 'El juego de "las traes" de Japón. Uno lleva la máscara de oni y persigue; el otro escapa por el jardín usando las linternas de piedra para esconderse. Luego cambian. ¡Gana quien aguante más tiempo sin que lo atrapen! (máximo 15 segundos)', how: () => '🕹️ Palanca para correr',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#9fd3ff', '#dff3ff', '#f4ffe8'); st.setScene(sc); F.floor(sc, 0x8fcf5a, 80); H.backdrop(sc, -9);
    const R = 4.4; const ground = mesh(new TH.CylinderGeometry(R + .3, R + .3, .06, 48), Mt(0xe8d9b0)); ground.position.y = .03; sc.add(ground); const fence = mesh(new TH.TorusGeometry(R + .3, .08, 6, 64), Mt(0xc0392b)); fence.rotation.x = Math.PI / 2; fence.position.y = .25; sc.add(fence);
    const OBS = [[-1.8, -1.2], [1.8, -1.2], [0, 1.6], [-2.6, 1.8], [2.6, 1.8], [0, -2.9]].map(([x, z]) => { const o = G.FZ_PARTS && G.FZ_PARTS.lanternStone ? G.FZ_PARTS.lanternStone(.8) : mesh(new TH.CylinderGeometry(.35, .45, 1.2, 8), Mt(0x9a9a92), 0, .6, 0); o.position.set(x, 0, z); sc.add(o); return { x, z, r: .55 }; });
    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.userData.tagY = 1.8; sc.add(mon); const mask = H.sprite('👹', .75, 0, 1.45, 0); mask.visible = false; mon.add(mask); P.push({ mon, mask, x: 0, z: 0, ix: 0, iz: 0, pts: 0, surv: [0, 0], cpu: H.cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm');
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].ix = x; P[i].iz = y; });
    const nar = (st.cam.aspect || 1.5) < 1 ? 1.45 : 1; H.vlook(st, new TH.Vector3(0, 0, .5), 5.6 * nar, 7.6 * nar); st.camP.copy(st.camT);
    // acelera y frena con suavidad, gira hacia donde corre y se inclina; las piernas siguen la velocidad real (pjMon)
    const move = (p, dt, spd) => { const l = Math.hypot(p.ix, p.iz), s = Math.min(1, l), tx = l > .05 ? p.ix / l * s * spd : 0, tz = l > .05 ? p.iz / l * s * spd : 0; const k = 1 - Math.exp(-dt * (l > .05 ? 9 : 12));
      p.vx = (p.vx || 0) + (tx - (p.vx || 0)) * k; p.vz = (p.vz || 0) + (tz - (p.vz || 0)) * k; p.x += p.vx * dt; p.z += p.vz * dt;
      OBS.forEach(o => { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1e-3; if (d < o.r + .35) { const nx = dx / d, nz = dz / d; p.x = o.x + nx * (o.r + .35); p.z = o.z + nz * (o.r + .35); const vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= vn * nx; p.vz -= vn * nz; } } }); // resbala alrededor de la linterna en vez de atorarse
      const r = Math.hypot(p.x, p.z); if (r > R - .2) { p.x *= (R - .2) / r; p.z *= (R - .2) / r; }
      const v = Math.hypot(p.vx, p.vz); if (v > .25) C.turnTo(p.mon, Math.atan2(p.vx, p.vz), dt, 12); p.mon.userData.lean += (Math.min(.18, v * .06) - (p.mon.userData.lean || 0)) * Math.min(1, dt * 8); p.mon.position.set(p.x, .06, p.z); };
    for (let r = 0; r < 2; r++) { const oi = r, ri2 = 1 - r, O = P[oi], Rn = P[ri2]; O.mask.visible = true; Rn.mask.visible = false;
      O.x = -3.1; O.z = -.2; Rn.x = 3.1; Rn.z = -.2; [O, Rn].forEach(p => { p.ix = p.iz = p.vx = p.vz = 0; p.mon.position.set(p.x, .06, p.z); }); O.mon.rotation.y = Math.PI / 2; Rn.mon.rotation.y = -Math.PI / 2;
      tags.set(oi, '👹 ¡Atrapa!'); tags.set(ri2, '🏃 ¡Escapa!'); tags.place(); await C.banner(`Ronda ${r + 1} de 2<small>👹 ${C.esc(S0.pl[oi].name)} persigue · 🏃 ${C.esc(S0.pl[ri2].name)} escapa</small>`, 2000); await C.countdown();
      const ck = F.clock(15); let caught = false; const tS = now();
      await F.runLoop(st, (t, dt) => { const e = (now() - tS) / 1000; ck.set(e);
        if (O.cpu) { const tx = Rn.x, tz = Rn.z; const dx = tx - O.x, dz = tz - O.z, l = Math.hypot(dx, dz) || 1; O.ix = dx / l * .95; O.iz = dz / l * .95; }
        if (Rn.cpu) { let fx = Rn.x - O.x, fz = Rn.z - O.z; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const rr = Math.hypot(Rn.x, Rn.z); if (rr > R - 1.2) { fx -= Rn.x / rr * 1.1; fz -= Rn.z / rr * 1.1; } const side = Math.sin(e * 1.3) * .5; Rn.ix = fx - fz * side; Rn.iz = fz + fx * side; const m = Math.hypot(Rn.ix, Rn.iz) || 1; Rn.ix /= m; Rn.iz /= m; }
        move(O, dt, 2.65); move(Rn, dt, 2.35); tags.place();
        if (Math.hypot(O.x - Rn.x, O.z - Rn.z) < .75) { caught = true; Rn.surv[r] = e; return true; } if (e >= 15) { Rn.surv[r] = 15; return true; } return false; });
      ck.rm(); if (caught) { C.sfx.hit(); H.act(O.mon, 'cheer', 1.2); H.act(Rn.mon, 'fall', 1.2); st.burst(Rn.mon.position.clone().setY(1), ['#ff4d6d', '#fff'], 20, { spd: 4 }); await C.banner(`👹 ¡Atrapado a los ${Rn.surv[r].toFixed(1)} s!`, 1300, 'bad'); }
      else { C.sfx.fan(); H.act(Rn.mon, 'cheer', 1.4); await C.banner(`🏃 ¡${C.esc(S0.pl[ri2].name)} aguantó los 15 segundos!`, 1400); } tags.set(ri2, `🏃 ${Rn.surv[r].toFixed(1)} s`); tags.place(); await sleep(600); }
    off(); P.forEach(p => { p.mask.visible = false; p.pts = p.surv[0] + p.surv[1]; }); if (Math.abs(P[0].pts - P[1].pts) < .05) P[ri(2)].pts += .1;
    const w = P[0].pts > P[1].pts ? 0 : 1; P.forEach((p, i) => tags.set(i, `🏃 ${p.pts.toFixed(1)} s`)); tags.place(); await H.winFx(st, P, w); tags.rm(); return H.end(P); } };

// ===================== VS 10) ¡El Gato Distinto! (buscar el diferente) =====================
const ODD = [['🐱', '🐶'], ['🍙', '🍘'], ['🎎', '🎏'], ['🌸', '🌼'], ['🐟', '🐡'], ['🍡', '🍢'], ['🏮', '🎐'], ['🗻', '🌋'], ['🍵', '☕'], ['🦊', '🐺'], ['🐸', '🐢'], ['🌙', '⭐']];
DUEL.maneki = { n: '¡El Gato Distinto!', e: '🐱', d: 'En la tienda de la suerte todo viene repetido… menos uno. En tu cuadro de 9 busca el dibujo que es diferente y tócalo antes que tu rival. Si tocas uno igual, tu cuadro se apaga un momento. ¡Gana quien junte 5!', how: () => '👆 Toca el distinto',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#ffd1dc', '#ffe8ee', '#fff8f0'); st.setScene(sc); F.floor(sc, 0xb98a5a, 80);
    const shelf = new TH.Group(); shelf.position.set(0, 0, -2.6); sc.add(shelf); shelf.add(mesh(new TH.BoxGeometry(8, 3.6, .5), Mt(0x8a5a2b), 0, 1.8, -.3)); for (let k = 0; k < 3; k++) shelf.add(mesh(new TH.BoxGeometry(8, .12, .9), Mt(0x6b4423), 0, .7 + k * 1.1, 0));
    const cats = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const c = H.sprite('🐱', .7, -3 + k, 1.05 + r * 1.1, .1); shelf.add(c); cats.push(c); }
    const nor = mesh(new TH.BoxGeometry(9, .9, .1), Mt(0xc0392b), 0, 4.2, -2.4); sc.add(nor); for (let k = -3; k <= 3; k++) sc.add(H.lantern(k * 1.3, 3.6, -2.2, .6));
    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(i ? 2.1 : -2.1, 0, .6); mon.rotation.y = i ? -.4 : .4; mon.userData.tagY = 1.8; sc.add(mon); P.push({ mon, pts: 0, stun: 0, cpu: H.cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm'); const hs = [0, 1];
    const gbox = document.createElement('div'); gbox.className = 'fz-pads'; ov().appendChild(gbox);
    const grids = hs.map(i => { const g = document.createElement('div'); g.className = 'fzs-grid ' + (i ? 'r' : 'l'); g.style.setProperty('--c', H.colOf(S0, i)); g.innerHTML = '<button></button>'.repeat(9); gbox.appendChild(g); if (P[i].cpu) g.style.pointerEvents = 'none'; return g; });
    let pair = null, odd = [0, 0], open = false, won = -1;
    const pick = (i, j, btn) => { const p = P[i]; if (!open || p.stun > 0) return; if (j === odd[i]) { if (won < 0) { won = i; open = false; } if (btn) btn.classList.add('good'); }
      else { p.stun = 1; C.sfx.lose(); if (btn) btn.classList.add('bad'); const g = grids[hs.indexOf(i)]; if (g) { g.classList.add('off'); setTimeout(() => g.classList.remove('off'), 1000); } tags.set(i, '😵'); tags.place(); } };
    H.vlook(st, new TH.Vector3(0, 1.4, -.6), 7, 2.6); st.camP.copy(st.camT); P.forEach((p, i) => tags.set(i, '🐱 0')); tags.place(); await C.countdown();
    let round = 0; while (P[0].pts < 5 && P[1].pts < 5 && round < 14) { round++; const easy = round <= 3; pair = ODD[ri(easy ? 6 : ODD.length)]; const swap = Math.random() < .5, base = swap ? pair[1] : pair[0], dif = swap ? pair[0] : pair[1];
      odd = [ri(9), ri(9)]; won = -1; P.forEach(p => p.stun = 0);
      hs.forEach((i, k) => { const g = grids[k]; g.innerHTML = [...Array(9)].map((_, j) => `<button data-j="${j}">${j === odd[i] ? dif : base}</button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', ev => { ev.preventDefault(); pick(i, +b.dataset.j, b); })); }); dispatchEvent(new Event('resize'));
      cats.forEach((c, k) => c.visible = true); C.tone(880, 0, .1, 'sine', .05); open = true; const tR = now();
      P.forEach((p, i) => { if (p.cpu) { const tm = rnd(1.5, 3.2) * 1000; setTimeout(() => { if (!open) return; const j = Math.random() < G.FZ_P(p.cpu, .88) ? odd[i] : (odd[i] + 1 + ri(8)) % 9; pick(i, j, grids[i].querySelectorAll('button')[j]); }, tm); } });
      await F.runLoop(st, (t, dt) => { P.forEach(p => p.stun -= dt); return !open || (now() - tR) > 9000; }); open = false;
      if (won >= 0) { P[won].pts++; C.sfx.coin(P[won].pts); H.act(P[won].mon, 'jump', .8); const c = cats[ri(cats.length)]; st.tween(500, k => c.rotation.z = Math.sin(k * Math.PI * 4) * .4); st.burst(P[won].mon.position.clone().setY(2), ['#ffd45a', '#fff'], 14, { spd: 3 }); tags.set(won, `🐱 ${P[won].pts} · ¡${dif}!`); tags.set(1 - won, `🐱 ${P[1 - won].pts}`); }
      else { await C.banner('Nadie lo encontró', 700); } tags.place(); await sleep(900); }
    gbox.remove(); if (P[0].pts === P[1].pts) P[ri(2)].pts += .5; const w = P[0].pts > P[1].pts ? 0 : 1; await H.winFx(st, P, w); tags.rm(); return H.end(P); } };
})();
