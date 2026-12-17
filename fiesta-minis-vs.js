// Kotodama: duelos 1 contra 1 de la Fiesta Kotodama (casilla VS), tanda 2. Diseños propios con cultura japonesa.
// Cada duelo recibe S0.pl = [retador, rival] y devuelve el orden [ganador, perdedor]. La práctica la da miniIntro (fiesta.js).
// Regla de Mario: gana la destreza, pero todo debe ser fácil de entender y divertido de 8 a 43 años.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => S0.pl[i].kind !== 'human';
const ov = () => document.getElementById('fzov');
// color del jugador en el tablero (el mismo de su ficha)
const colOf = (S0, i) => { const all = (Object.getPrototypeOf(S0) || {}).pl || S0.pl, k = all.indexOf(S0.pl[i]); return X().COLS[k >= 0 ? k : i]; };
const end = (P) => [0, 1].sort((a, b) => P[b].pts - P[a].pts);
// semilla compartida: los dos jugadores reciben exactamente lo mismo (justo)
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// estilos propios (sin tocar games.css)
if (!document.getElementById('fzvs-css')) { const s = document.createElement('style'); s.id = 'fzvs-css'; s.textContent = `
.fzv-pad{position:absolute;pointer-events:auto;touch-action:none;display:flex;align-items:center;gap:8px;background:#0004;border-radius:30px;padding:8px;border:3px solid var(--c);bottom:calc(env(safe-area-inset-bottom) + 12px)}
.fzv-pad.l{left:calc(env(safe-area-inset-left) + 10px)}.fzv-pad.r{right:calc(env(safe-area-inset-right) + 10px)}
.fzv-pad button{min-width:78px;height:92px;border-radius:24px;border:4px solid #fff;background:var(--c);color:#fff;font:900 32px system-ui;box-shadow:0 6px 0 #0005;touch-action:none;user-select:none;-webkit-user-select:none;padding:0 6px}
.fzv-pad button.hit{animation:fzTap .12s}.fzv-pad button.hold{transform:translateY(4px);box-shadow:0 2px 0 #0005;filter:brightness(1.15)}
.fzv-pad button.red{background:#e0262e}.fzv-pad button.white{background:#f4f4f4;color:#333}
.fzv-pad img{width:40px;height:40px;object-fit:contain}
.fzv-bar{position:absolute;width:min(40vw,320px);height:26px;top:96px;border-radius:14px;background:#0005;border:3px solid var(--c);overflow:hidden}
.fzv-bar.l{left:4vw}.fzv-bar.r{right:4vw}.fzv-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3dd6ff,#ffd45a,#ff6b6b);width:0}
.fzv-bar em{position:absolute;top:-2px;bottom:-2px;width:14px;margin-left:-7px;background:#3cc47c;border:2px solid #fff;border-radius:6px}
.fzv-order{position:absolute;top:92px;display:flex;gap:6px;padding:6px 10px;border-radius:16px;background:#fffe;border:3px solid var(--c);font-size:34px}
.fzv-order.l{left:3vw}.fzv-order.r{right:3vw}.fzv-order span{opacity:1;transition:.3s}.fzv-order span.ok{opacity:.25;filter:grayscale(1)}.fzv-order span.nx{transform:scale(1.25)}
@media (max-width:560px){.fzv-pad button{min-width:58px;height:74px;font-size:26px;border-radius:20px}.fzv-pad img{width:30px;height:30px}.fzv-pad.l.two{bottom:calc(env(safe-area-inset-bottom) + 108px)}.fzv-order{font-size:26px}.fzv-order.r{top:146px}}
.fz-has-top .fzv-bar.l,.fz-has-top .fzv-order.l,.fz-has-top .fzs-seq.l{top:auto!important;bottom:calc(env(safe-area-inset-bottom) + 132px);left:50%;right:auto;transform:translateX(-50%)}
.fz-has-top .fzv-bar.r,.fz-has-top .fzv-order.r,.fz-has-top .fzs-seq.r{top:calc(env(safe-area-inset-top) + 182px)!important;bottom:auto;left:50%;right:auto;transform:translateX(-50%) rotate(180deg)}
.fz-has-top .fzv-wind,.fz-has-top .fzs-time{top:50%!important;transform:translate(-50%,-50%)}
.fz-has-top .fz-meters{top:50%;transform:translateY(-50%)}
.fz-has-top .fzv-order.l{left:10px;transform:none}.fz-has-top .fzv-order.r{left:auto;right:10px;transform:rotate(180deg)}
.fz-has-top .fzs-seq.l{bottom:calc(env(safe-area-inset-bottom) + 230px)}.fz-has-top .fzs-seq.r{top:calc(env(safe-area-inset-top) + 282px)!important}
.fzv-wind{position:absolute;left:50%;top:150px;transform:translateX(-50%);font:900 30px system-ui;color:#fff;text-shadow:0 2px 6px #0008;background:#0003;padding:4px 16px;border-radius:16px}
`; document.head.appendChild(s); }

// botones propios por jugador (izquierda = retador, derecha = rival). down/up para mantener presionado.
// keys: teclado para pruebas en computadora (jugador 1: flechas/espacio, jugador 2: A D W / Enter)
const KEYS = [[' ', 'ArrowLeft', 'ArrowUp', 'ArrowRight'], ['Enter', 'a', 'w', 'd']];
const vsPads = (S0, btns, onDown, onUp) => { const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = [0, 1].filter(i => !cpu(S0, i));
  hs.forEach((i, k) => { const el = document.createElement('div'); el.className = 'fzv-pad ' + (i ? 'r' : 'l') + (hs.length > 1 ? ' two' : ''); el.style.setProperty('--c', colOf(S0, i));
    const im = `<img src="${(C.img || C.AR().img)(S0.pl[i].c)}" alt="">`; el.innerHTML = (k ? '' : im) + btns.map((b, j) => `<button data-s="${j}" class="${b.cls || ''}">${b.t}</button>`).join('') + (k ? im : ''); box.appendChild(el);
    el.querySelectorAll('button').forEach(b => { const n = btns.length; // s se lee al tocar: fiesta-edges.js puede cambiarlo para quien juega arriba (girado)
      const sOf = () => { let v = +b.dataset.s; if (n >= 3 && b.closest('.fz-e-t')) v = n - 1 - v; return v; }; let s = 0;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit', 'hold'); s = sOf(); onDown(i, s); });
      const up = (e) => { if (!b.classList.contains('hold')) return; b.classList.remove('hold'); onUp && onUp(i, s); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); }); });
  const kmap = (e) => { for (const [k, i] of [[0, hs[0]], [1, hs[1]]]) { if (i == null) continue; const j = KEYS[k].indexOf(e.key); if (j < 0) continue; const s = btns.length === 1 ? 0 : btns.length === 2 ? (j === 3 ? 1 : 0) : j === 1 ? 0 : j === 2 || j === 0 ? 1 : 2; return [i, s]; } return null; };
  const kd = (e) => { if (e.repeat) return; const m = kmap(e); if (m) onDown(m[0], m[1]); }, ku = (e) => { const m = kmap(e); if (m && onUp) onUp(m[0], m[1]); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); ov().appendChild(box); return () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); }; };
// pads = true: va dentro de un .fz-pads para que el modo «cada quien en su aparato» (fiesta-live.js) lo mande al control de ese jugador
const el = (cls, html, c, pads) => { const e = document.createElement('div'); e.className = cls; if (c) e.style.setProperty('--c', c); e.innerHTML = html || ''; let par = ov(); if (pads) { par = document.createElement('div'); par.className = 'fz-pads'; ov().appendChild(par); e._box = par; } par.appendChild(e); const rm = e.remove.bind(e); e.remove = () => { rm(); if (e._box) e._box.remove(); }; return e; };
// fondo de festival
const backdrop = (sc, z0 = -7) => { const TH = T(), PT = G.FZ_PARTS; for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 16 - rnd(0, 6)); sc.add(h); }
  for (let k = 0; k < 6; k++) { const t = PT.tree(k % 2 === 0, rnd(1.1, 1.5)); t.position.set((k < 3 ? -1 : 1) * (6 + (k % 3) * 2.4), 0, z0 + rnd(-1, 1)); sc.add(t); } };
const lantern = (x, y, z, s = 1) => { const l = X().emojiSprite('🏮', s); l.position.set(x, y, z); return l; };
const sprite = (e, s, x, y, z) => { const o = X().emojiSprite(e, s); o.position.set(x, y, z); return o; };
const fade = (o, op) => { o.material.transparent = true; o.material.opacity = op; };
const vlook = (st, at, d, h) => { const a = st.cam.aspect || 1.5, k = a < 1.25 ? Math.max(1, Math.min(1.8, 1.1 / a) / (st.portrait ? 1.3 : 1)) : 1; st.look(at, d * k, h * (1 + (k - 1) * .6)); };
const winFx = async (st, P, w) => { const C = X(); act(P[w].mon, 'cheer', 2.2); act(P[1 - w].mon, 'fall', 1.6); C.sfx.fan(); st.confetti(P[w].mon.getWorldPosition(new (T().Vector3)()).setY(3), 50); await sleep(1700); };

// ===================== VS 1) Avioncitos de papel (mantener y soltar) =====================
DUEL.avion = { n: 'Avioncitos de Papel', e: '✈️', d: 'Mantén presionado tu botón para cargar la fuerza y suéltalo cuando la barra llegue a la marca verde. Tu avión de papel volará hasta el blanco. Cuanto más cerca caiga, más puntos. Son 3 tiros y el viento mueve la marca cada vez.', how: () => '✋ Mantén y suelta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#7cc8ff', '#d4efff', '#fff6e0'); st.setScene(sc); F.floor(sc, 0x9fd36a, 120); backdrop(sc, -9);
    const LX = [-2.2, 2.2], P = [];
    for (let i = 0; i < 2; i++) { const lane = mesh(new TH.BoxGeometry(3, .03, 26), Mt(i ? 0xe8f3d8 : 0xf3ead8)); lane.position.set(LX[i], .02, -11); sc.add(lane);
      const tg = new TH.Group(); sc.add(tg); [[1.5, 0xffffff], [1.05, 0x3d8bff], [.6, 0xffd45a], [.25, 0xe0262e]].forEach(([r, c], k) => { const d = mesh(new TH.CylinderGeometry(r, r, .04, 32), Mt(c)); d.position.y = .05 + k * .012; tg.add(d); });
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(LX[i] + (i ? .55 : -.55), 0, -.6); mon.rotation.y = Math.PI; sc.add(mon);
      const pl = new TH.Group(); const wing = new TH.BufferGeometry(); wing.setAttribute('position', new TH.Float32BufferAttribute([0, 0, -.5, -.35, 0, .3, 0, .06, .3, 0, 0, -.5, .35, 0, .3, 0, .06, .3], 3)); wing.computeVertexNormals();
      const pm = new TH.Mesh(wing, new TH.MeshStandardMaterial({ color: [0xff8aa8, 0x8ab4ff][i], side: 2, roughness: .7 })); pm.castShadow = true; pl.add(pm); pl.scale.setScalar(.9); sc.add(pl);
      P.push({ mon, tg, pl, pts: 0, pow: 0, hold: false, done: false, land: null, cpu: cpu(S0, i), lane }); }
    const FAR = 16, z0 = -1.2; // poder 1 = 16 m
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm'); const bars = P.map((p, i) => { const b = el('fzv-bar ' + (i ? 'r' : 'l'), '<i></i><em style="width:6px;margin-left:-3px"></em>', colOf(S0, i)); return b; }); // Mario: marca verde más delgada
    const off = vsPads(S0, [{ t: '✈️' }], (i) => { const p = P[i]; if (p.done || p.hold || !p.open) return; p.hold = true; p.pow = 0; C.tone(330, 0, .08, 'sine', .04); }, (i) => { const p = P[i]; if (!p.hold) return; p.hold = false; p.done = true; });
    vlook(st, new TH.Vector3(0, .8, -7), 13, 4.5); st.camP.copy(st.camT); await C.countdown();
    for (let r = 0; r < 3; r++) { const tgt = [.45, .65, .82, .55, .75][ri(5)] - (r === 0 ? .05 : 0) + rnd(-.04, .04); const tz = z0 - tgt * FAR;
      P.forEach((p, i) => { p.tg.position.set(LX[i], 0, tz); p.pow = 0; p.done = false; p.hold = false; p.open = true; p.pl.position.set(LX[i] + (i ? -.3 : .3), 1.1, -.9); p.pl.rotation.set(0, 0, 0); p.pl.visible = true; bars[i].querySelector('em').style.left = (tgt * 100) + '%'; tags.set(i, '⭐ ' + p.pts); p.cpuT = rnd(.9, 1.6); });
      C.banner(`Tiro ${r + 1} de 3 · 🍃 el blanco está a ${Math.round(tgt * 20)} m`, 1300); tags.place();
      // fase de carga: la barra sube mientras mantienes; si te pasas de 1 vuelve a bajar
      await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { if (p.hold) { p.ph = (p.ph || 0) + dt * .75; /* Mario: se llena un poco más rápido */ const k = p.ph % 2; p.pow = k < 1 ? k : 2 - k;}
          else if (!p.done) p.ph = 0; bars[i].querySelector('i').style.width = (p.pow * 100) + '%';
          if (p.cpu && !p.done) { if (!p.hold && t > p.cpuT * .5) { p.hold = true; p.pow = 0; p.cpuAim = tgt + rnd(-.09, .09); } if (p.hold && p.pow >= p.cpuAim) { p.hold = false; p.done = true; } } });
        if (t > 9) P.forEach(p => { p.hold = false; p.done = true; }); return P.every(p => p.done); });
      P.forEach(p => p.open = false);
      // vuelo: los dos a la vez
      await sleep(250); C.sfx.jump && C.sfx.jump(); P.forEach(p => { act(p.mon, 'jump', .8); });
      const lz = P.map(p => z0 - p.pow * FAR), dur = 1700;
      await st.tween(dur, (k) => { P.forEach((p, i) => { const z = -.9 + (lz[i] + .9) * k; p.pl.position.set(LX[i] + Math.sin(k * 6 + i) * .15, 1.1 + Math.sin(k * Math.PI) * (1.6 + p.pow * 1.5) - k * 1.0, z); p.pl.rotation.set(-.25 + k * .4, 0, Math.sin(k * 6 + i) * .3); });
      }, (x) => x);
      P.forEach((p, i) => { const d = Math.abs(lz[i] - (z0 - tgt * FAR)); const s = d < .3 ? 5 : d < .7 ? 3 : d < 1.1 ? 2 : d < 1.6 ? 1 : 0; p.pts += s; tags.set(i, (s === 5 ? '🎯 ¡Centro! ' : s ? '+' + s + ' ' : '💨 ') + '⭐ ' + p.pts);
        st.burst(p.pl.position.clone().setY(.4), s >= 3 ? ['#ffd45a', '#fff', colOf(S0, i)] : ['#fff'], s >= 3 ? 26 : 8, { spd: 3 }); if (s >= 3) act(p.mon, 'cheer', 1.4); });
      C.sfx.coin(Math.max(1, Math.max(...P.map(p => p.pts)) % 5)); tags.place(); await sleep(1600);
    }
    off(); bars.forEach(b => b.remove()); if (P[0].pts === P[1].pts) P[ri(2)].pts += .5; const w = P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w); tags.rm(); return end(P); } };

// ===================== VS 2) Mamemaki: ¡fuera oni! (tres ventanas) =====================
DUEL.mame = { n: '¡Fuera, Oni!', e: '👹', d: 'Es Setsubun: los oni se asoman por las 3 ventanas de tu casa. Toca el botón de esa ventana (◀ ● ▶) para lanzarles frijoles. ¡Pero a la cara feliz de la buena suerte no le tires! Gana quien saque más oni en 20 segundos.', how: () => '◀ ● ▶ La ventana del oni',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#ffb36b', '#ffe0c0', '#fff4e4'); st.setScene(sc); F.floor(sc, 0xc9a06a, 80); backdrop(sc, -9);
    const HX = [-2.6, 2.6], P = [], rand = seeded(ri(1e9));
    for (let i = 0; i < 2; i++) { const h = new TH.Group(); h.position.set(HX[i], 0, -2.4); sc.add(h);
      h.add(mesh(new TH.BoxGeometry(4.2, 2.3, .6), Mt(0x8a5a2b), 0, 1.15, 0)); const roof = mesh(new TH.ConeGeometry(3.3, 1.3, 4), Mt(0x37474f, { flatShading: true }), 0, 2.9, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = .45; h.add(roof);
      const wins = [-1.3, 0, 1.3].map(x => { const g = new TH.Group(); g.position.set(x, 1.25, .31); h.add(g); g.add(mesh(new TH.BoxGeometry(1.05, 1.05, .05), Mt(0x2b1a10))); const sh = mesh(new TH.BoxGeometry(.48, 1, .06), Mt(0xfdf6e3), -.27, 0, .03); const sh2 = mesh(new TH.BoxGeometry(.48, 1, .06), Mt(0xfdf6e3), .27, 0, .03); g.add(sh, sh2);
        const face = sprite('👹', .9, 0, 0, .05); face.visible = false; g.add(face); return { g, sh, sh2, face, open: 0, kind: null }; });
      h.add(lantern(-2.3, 2.2, .4, .7), lantern(2.3, 2.2, .4, .7));
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(HX[i], 0, 1.4); mon.rotation.y = Math.PI; mon.userData.tagY = 1.8; sc.add(mon);
      P.push({ h, wins, mon, pts: 0, stun: 0, cpu: cpu(S0, i), cool: 0 }); }
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm'); P.forEach((p, i) => tags.set(i, '👹 0'));
    // misma secuencia para los dos: [tiempo, ventana, tipo]
    const seq = []; let tt = 1; while (tt < 20) { const w = Math.floor(rand() * 3), good = rand() < .2; seq.push([tt, w, good ? 'good' : 'oni', .9 + rand() * .5 - tt * .012]); tt += .55 + rand() * .45 - tt * .008; }
    const throwBean = (i, w) => { const p = P[i], from = p.mon.position.clone().setY(1.2), to = p.h.position.clone().add(new TH.Vector3([-1.3, 0, 1.3][w], 1.25, .4)); for (let k = 0; k < 3; k++) { const b = mesh(new TH.SphereGeometry(.07, 8, 6), Mt(0xd9b45a)); sc.add(b); const o = new TH.Vector3(rnd(-.15, .15), rnd(-.1, .1), 0);
        st.tween(220 + k * 30, (q) => { b.position.lerpVectors(from, to, q).add(o.clone().multiplyScalar(q)); b.position.y += Math.sin(q * Math.PI) * .6; }).then(() => sc.remove(b)); } };
    const hit = (i, w) => { const p = P[i]; if (p.stun > 0 || p.cool > 0 || !run) return; p.cool = .18; throwBean(i, w); p.mon.userData.lean = .3; const W = p.wins[w];
      setTimeout(() => { if (W.kind === 'oni' && W.open > .5) { W.kind = 'hit'; p.pts++; C.sfx.hit(); st.burst(W.g.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#ff4d6d', '#fff'], 14, { spd: 3 }); W.face.material.map = X().emojiSprite('💫', 1).material.map; tags.set(i, '👹 ' + p.pts); }
        else if (W.kind === 'good' && W.open > .5) { W.kind = 'sad'; p.pts = Math.max(0, p.pts - 2); p.stun = .8; C.sfx.lose(); act(p.mon, 'fall', .9); tags.set(i, '😢 −2 · 👹 ' + p.pts); } else C.tone(200, 0, .05, 'sine', .03); tags.place(); }, 220); };
    let run = false; const off = vsPads(S0, [{ t: '◀' }, { t: '●' }, { t: '▶' }], hit);
    vlook(st, new TH.Vector3(0, 1.2, -.8), 8.6, 3.2); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true; const ck = F.clock(20); let si = 0; const faces = { oni: '👹', good: '😊' };
    await F.runLoop(st, (t, dt) => { ck.set(t);
      while (si < seq.length && seq[si][0] <= t) { const [, w, kind, life] = seq[si++]; P.forEach(p => { const W = p.wins[w]; if (W.kind) return; W.kind = kind; W.life = life; W.face.material.map = X().emojiSprite(faces[kind], 1).material.map; W.face.visible = true; }); }
      P.forEach((p, i) => { p.stun -= dt; p.cool -= dt; p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt);
        p.wins.forEach((W, w) => { if (W.kind) { W.life -= dt; const tgt = W.life > 0 && W.kind !== 'hit' && W.kind !== 'sad' ? 1 : 0; W.open += (tgt - W.open) * Math.min(1, dt * 12); if (W.life < -.4 || ((W.kind === 'hit' || W.kind === 'sad') && W.open < .05)) { W.kind = null; W.face.visible = false; W.open = 0; } }
          W.sh.position.x = -.27 - W.open * .42; W.sh2.position.x = .27 + W.open * .42; W.face.scale.setScalar(.9 * Math.max(.01, W.open));
          if (p.cpu && W.kind && W.open > .6 && !W.seen) { W.seen = 1; const ok = W.kind === 'oni' ? Math.random() < .78 : Math.random() < .1; if (ok) setTimeout(() => hit(i, w), rnd(260, 520)); } if (!W.kind) W.seen = 0; }); });
      return t >= 20; });
    run = false; ck.rm(); off(); if (P[0].pts === P[1].pts) P[ri(2)].pts += .5; const w = P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w); tags.rm(); return end(P); } };

// ===================== VS 3) El tronco del estanque (equilibrio) =====================
DUEL.tronco = { n: 'El Tronco del Estanque', e: '🪵', d: 'Cada quien camina sobre un tronco encima del estanque de los koi. El viento te empuja: usa ◀ ▶ para no caerte al agua. Mira la flecha del viento, ¡avisa antes de soplar! Si los dos aguantan 25 segundos, gana quien se tambaleó menos.', how: () => '◀ ▶ No te caigas',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#8fd0ff', '#d8f1ff', '#f2fff0'); st.setScene(sc); F.floor(sc, 0x7cc24a, 120); backdrop(sc, -10);
    const pond = mesh(new TH.CylinderGeometry(7.5, 7.5, .1, 48), Mt(0x3f9fd6, { roughness: .2, metalness: .1 })); pond.position.set(0, .03, -1); sc.add(pond);
    for (let k = 0; k < 8; k++) { const koi = sprite(['🐟', '🐠'][k % 2], .7, rnd(-6, 6), .12, rnd(-5, 3)); koi.userData.v = rnd(.3, .8); sc.add(koi); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = mesh(new TH.IcosahedronGeometry(rnd(.5, .9), 0), Mt(0x9a9a92, { flatShading: true })); r.position.set(Math.cos(a) * 7.6, .2, -1 + Math.sin(a) * 7.6); sc.add(r); }
    const LX = [-1.8, 1.8], P = [], rand = seeded(ri(1e9));
    for (let i = 0; i < 2; i++) { const log = mesh(new TH.CylinderGeometry(.32, .32, 12, 14), Mt(0x8a5a2b, { roughness: .9 })); log.rotation.x = Math.PI / 2; log.position.set(LX[i], .5, -1); sc.add(log);
      const piv = new TH.Group(); piv.position.set(LX[i], .8, 1.5); sc.add(piv); const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.rotation.y = Math.PI; piv.add(mon);
      const pole = mesh(new TH.CylinderGeometry(.03, .03, 2.6, 6), Mt(0xd9b77a)); pole.rotation.z = Math.PI / 2; pole.position.y = .8; piv.add(pole);
      P.push({ piv, mon, pole, a: 0, v: 0, pts: 0, wob: 0, out: false, cpu: cpu(S0, i), push: 0 }); }
    // ráfagas iguales para los dos: aviso 0.8 s antes
    const gusts = []; let tt = 1.6; while (tt < 25) { const dir = rand() < .5 ? -1 : 1, str = .9 + rand() * .9 + tt * .03, len = .6 + rand() * .8; gusts.push({ t: tt, dir, str, len }); tt += len + 1 + rand() * 1.4; }
    const wind = el('fzv-wind', ''); P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');
    const off = vsPads(S0, [{ t: '◀' }, { t: '▶' }], (i, s) => { const p = P[i]; if (p.out || !run) return; p.v += (s ? 1 : -1) * .55; C.tone(s ? 520 : 440, 0, .05, 'sine', .03); });
    let run = false; vlook(st, new TH.Vector3(0, 1.1, 0), 8.5, 3); st.camP.copy(st.camT); await C.countdown(); run = true; const ck = F.clock(25); const done = [];
    await F.runLoop(st, (t, dt) => { ck.set(t); const g = gusts.find(g => t >= g.t - .8 && t < g.t + g.len), on = g && t >= g.t;
      wind.textContent = g ? (on ? (g.dir > 0 ? '🍃🍃 ➡️ ¡VIENTO!' : '⬅️ 🍃🍃 ¡VIENTO!') : (g.dir > 0 ? '🍃 ➡️' : '⬅️ 🍃')) : ''; wind.style.opacity = g ? 1 : 0;
      sc.children.forEach(o => { if (o.userData.v) { o.position.x += o.userData.v * dt; if (o.position.x > 6) o.position.x = -6; } });
      P.forEach((p, i) => { if (p.out) return; const f = on ? g.dir * g.str : 0; p.v += (p.a * 1.6 + f + Math.sin(t * 2.3 + i) * .25) * dt; p.v *= Math.pow(.55, dt); p.a += p.v * dt; p.wob += Math.abs(p.a) * dt;
        if (p.cpu) { p.cd = (p.cd || 0) - dt; const fut = p.a + p.v * .35 + (on ? g.dir * .08 : 0); if (p.cd <= 0 && Math.abs(fut) > rnd(.12, .3)) { p.v -= Math.sign(fut) * .55; p.cd = rnd(.16, .34); } }
        p.piv.rotation.z = -p.a * .9; p.pole.rotation.y = Math.sin(t * 3) * .05; p.mon.userData.lean = p.a * .3;
        if (Math.abs(p.a) > 1) { p.out = true; done.push(i); C.sfx.fall(); const s = Math.sign(p.a); st.tween(600, (k) => { p.piv.position.x = LX[i] + s * k * 1; p.piv.position.y = .8 - k * 1.4; p.piv.rotation.z = -s * (.9 + k * 1.2); }).then(() => { st.burst(p.piv.position.clone().setY(.2), ['#3dd6ff', '#fff'], 34, { spd: 5, g: 6 }); C.tone(180, 0, .4, 'triangle', .12, 60); });
          C.banner(`💦 ¡${C.esc(S0.pl[i].name)} cayó al estanque!`, 900, 'bad'); } tags.set(i, p.out ? '💦' : Math.abs(p.a) > .6 ? '😱' : '🙂'); });
      tags.place(); return t >= 25 || done.length; });
    run = false; wind.remove(); ck.rm(); off(); await sleep(800);
    if (done.length) { P[1 - done[0]].pts = 1; } else { P.forEach(p => p.pts = -p.wob); await C.banner('¡Los dos aguantaron! Gana quien se tambaleó menos', 1500); }
    const w = P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w); tags.rm(); return end(P); } };

// ===================== VS 4) Kaiten sushi (reconocer y atrapar) =====================
const NETA = ['🍣', '🍤', '🍙', '🥚', '🐟', '🦐', '🍥', '🥒'];
DUEL.sushi = { n: 'Kaiten Sushi', e: '🍣', d: 'Los platos pasan por tu banda. Arriba ves tu pedido. Toca cuando el plato que necesitas esté frente a ti, dentro del círculo. Si agarras uno que no pediste, te quedas quieto un momento. ¡Gana quien complete su pedido de 5 primero!', how: () => '👆 Toca tu plato',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#f6d7a7', '#fbe8cc', '#fff7ea'); st.setScene(sc); F.floor(sc, 0xb98a5a, 80);
    const wall = mesh(new TH.BoxGeometry(30, 8, .4), Mt(0xf4e6c8), 0, 4, -14); sc.add(wall); for (let k = -4; k <= 4; k++) sc.add(lantern(k * 2.2, 4.4, -13.6, 1)); const nor = mesh(new TH.BoxGeometry(30, 1.2, .1), Mt(0x1e3a6e), 0, 6.5, -13.75); sc.add(nor);
    const LX = [-1.5, 1.5], SPD = 2.4, LEN = 16, ZR = .6, P = [], rand = seeded(ri(1e9));
    const order = []; const pool = NETA.slice(); for (let k = 0; k < 5; k++) order.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
    // banda: la misma lista de platos para los dos (los pedidos salen seguido para que no se aburra)
    const belt = []; for (let k = 0; k < 120; k++) belt.push(rand() < .5 ? order[Math.floor(rand() * 5)] : NETA[Math.floor(rand() * NETA.length)]);
    for (let i = 0; i < 2; i++) { const x = LX[i]; const counter = mesh(new TH.BoxGeometry(1.5, .8, LEN), Mt(0x6b4423), x, .4, ZR - LEN / 2 + 3); sc.add(counter); const bt = mesh(new TH.BoxGeometry(1.1, .1, LEN), Mt(0x9aa4ad, { metalness: .4, roughness: .4 })); bt.position.set(x, .85, ZR - LEN / 2 + 3); sc.add(bt);
      const ring = mesh(new TH.TorusGeometry(.62, .07, 8, 32), new TH.MeshBasicMaterial({ color: colOf(S0, i) })); ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.0, ZR); sc.add(ring);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x + (i ? 1.5 : -1.5), 0, ZR + .3); mon.rotation.y = i ? -Math.PI / 2 - .5 : Math.PI / 2 + .5; sc.add(mon);
      const plates = []; P.push({ x, mon, ring, plates, got: 0, pts: 0, stun: 0, cpu: cpu(S0, i), cool: 0 }); }
    const mkPlate = (e, i) => { const g = new TH.Group(); const pl = mesh(new TH.CylinderGeometry(.42, .3, .08, 24), Mt([0xff6b8a, 0x3d8bff, 0xffd45a, 0xffffff][ri(4)])); g.add(pl); const s = sprite(e, .7, 0, .35, 0); g.add(s); g.userData.e = e; return g; };
    const ords = P.map((p, i) => el('fzv-order ' + (i ? 'r' : 'l'), order.map(e => `<span>${e}</span>`).join(''), colOf(S0, i))); const showOrd = () => P.forEach((p, i) => ords[i].querySelectorAll('span').forEach((s, k) => { s.className = k < p.got ? 'ok' : k === p.got ? 'nx' : ''; }));
    showOrd(); P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');
    let run = false, bi = 0, spawnT = 0, win = -1;
    const grab = (i) => { const p = P[i]; if (!run || p.stun > 0 || p.cool > 0) return; p.cool = .3; const pl = p.plates.find(o => Math.abs(o.position.z - ZR) < .5 && !o.userData.taken); act(p.mon, 'jump', .5);
      if (!pl) { C.tone(220, 0, .06, 'sine', .03); return; } pl.userData.taken = true; const e = pl.userData.e;
      if (e === order[p.got]) { p.got++; C.sfx.coin(p.got); st.burst(pl.position.clone().setY(1.4), ['#ffd45a', '#fff'], 16, { spd: 3 }); st.tween(300, (k) => { pl.position.y = 1.03 + k * .8; pl.position.x = p.x + (i ? 1 : -1) * k * 1.2; pl.scale.setScalar(1 - k * .6); }).then(() => sc.remove(pl)); tags.set(i, `🍣 ${p.got}/5`); showOrd(); if (p.got >= 5 && win < 0) win = i; }
      else { p.stun = 1.1; C.sfx.lose(); act(p.mon, 'fall', 1); tags.set(i, '🙅 ¡No lo pediste!'); st.tween(300, (k) => { pl.position.y = 1.03 + Math.sin(k * Math.PI) * .5; }); }
      tags.place(); };
    const off = vsPads(S0, [{ t: '🥢' }], grab);
    vlook(st, new TH.Vector3(0, .9, -3.2), 9.5, 4.6); st.camP.copy(st.camT); tags.place(); await C.countdown(); run = true;
    await F.runLoop(st, (t, dt) => { spawnT -= dt; if (spawnT <= 0 && bi < belt.length) { const e = belt[bi++]; P.forEach((p, i) => { const g = mkPlate(e, i); g.position.set(p.x, .95, ZR - LEN + 3); g.userData.dir = 1; sc.add(g); p.plates.push(g); }); spawnT = .62 + (bi % 3) * .12; }
      P.forEach((p, i) => { p.stun -= dt; p.cool -= dt; p.ring.material.color.set(p.stun > 0 ? 0x888888 : colOf(S0, i)); for (let k = p.plates.length - 1; k >= 0; k--) { const o = p.plates[k]; if (o.userData.taken) continue; o.position.z += SPD * dt; if (o.position.z > 3.2) { sc.remove(o); p.plates.splice(k, 1); } }
        if (p.cpu && p.stun <= 0) { const pl = p.plates.find(o => !o.userData.taken && Math.abs(o.position.z - ZR) < .25); if (pl && pl !== p.seen) { p.seen = pl; const ok = pl.userData.e === order[p.got]; if (ok ? Math.random() < .7 : Math.random() < .06) setTimeout(() => grab(i), rnd(60, 160)); } } });
      return win >= 0 || t > 60; });
    run = false; off(); ords.forEach(o => o.remove()); if (win < 0) win = P[0].got === P[1].got ? ri(2) : P[0].got > P[1].got ? 0 : 1; P[win].pts = 1; C.banner(`🍣 ¡${C.esc(S0.pl[win].name)} completó su pedido!`, 1200); await winFx(st, P, win); tags.rm(); return end(P); } };

// ===================== VS 5) Trompos de festival (palanca, empujar fuera) =====================
DUEL.koma = { n: 'Trompos de Festival', e: '🌀', d: 'Primero lanza tu trompo: toca cuando la barra esté en lo verde para que gire con más fuerza. Luego muévelo con ◀ ▶ y choca al otro para sacarlo del plato. Pierde quien salga del plato o se quede sin vueltas.', how: () => '◀ ▶ Empuja al otro',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#2a1a4a', '#6b4aa8', '#ffcf8a'); st.setScene(sc); F.floor(sc, 0x5a3a2a, 80);
    for (let k = -5; k <= 5; k++) sc.add(lantern(k * 1.6, 3.8 + Math.cos(k * .5) * .4, -4, .9)); for (let k = 0; k < 14; k++) sc.add(sprite('✨', .4, rnd(-10, 10), rnd(5, 9), rnd(-12, -6)));
    const R = 2.6, dish = mesh(new TH.CylinderGeometry(R + .25, R - .2, .5, 48), Mt(0xd9c49a, { roughness: .8 })); dish.position.y = .25; sc.add(dish); const top0 = mesh(new TH.CylinderGeometry(R, R, .02, 48), Mt(0xf2e4c4)); top0.position.y = .51; sc.add(top0);
    const rim = mesh(new TH.TorusGeometry(R + .1, .08, 8, 48), Mt(0xe0262e)); rim.rotation.x = Math.PI / 2; rim.position.y = .52; sc.add(rim);
    const P = [];
    for (let i = 0; i < 2; i++) { const g = new TH.Group(); const c = parseInt(colOf(S0, i).slice(1), 16); const body = mesh(new TH.ConeGeometry(.42, .55, 20), Mt(c, { metalness: .3, roughness: .35 })); body.rotation.x = Math.PI; body.position.y = .3; g.add(body);
      const cap = mesh(new TH.CylinderGeometry(.43, .43, .14, 20), Mt(0xffffff)); cap.position.y = .62; g.add(cap); const stripe = mesh(new TH.CylinderGeometry(.44, .44, .05, 20), Mt(c)); stripe.position.y = .62; g.add(stripe); const knob = mesh(new TH.CylinderGeometry(.06, .06, .2, 8), Mt(0x333333)); knob.position.y = .78; g.add(knob);
      g.scale.setScalar(1.25); g.position.set(i ? 1.3 : -1.3, .52, 0); sc.add(g);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(i ? 3.3 : -3.3, 0, 1.6); mon.rotation.y = i ? -Math.PI / 2 - .5 : Math.PI / 2 + .5; sc.add(mon);
      P.push({ g, mon, x: i ? 1.3 : -1.3, z: 0, vx: 0, vz: 0, spin: 0, inp: 0, pts: 0, out: false, cpu: cpu(S0, i), ph: rnd(0, 6) }); }
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm'); vlook(st, new TH.Vector3(0, .5, .3), 6.4, 4.2); st.camP.copy(st.camT);
    // 1) lanzamiento: barra que va y viene
    const bars = P.map((p, i) => el('fzv-bar ' + (i ? 'r' : 'l'), '<i></i><em style="left:85%;width:22%;margin-left:-11%;opacity:.8"></em>', colOf(S0, i)));
    let phase = 'launch'; const off = vsPads(S0, [{ t: '◀' }, { t: '▶' }], (i, s) => { const p = P[i]; if (phase === 'launch') { if (p.locked) return; p.locked = true; const v = (Math.sin(p.ph) + 1) / 2; p.spin = .55 + .45 * Math.max(0, 1 - Math.abs(v - .85) / .5); tags.set(i, `🌀 ${Math.round(p.spin * 100)}%`); tags.place(); C.sfx.hit(); } else if (phase === 'go') p.inp = s ? 1 : -1; }, (i, s) => { const p = P[i]; if (phase === 'go' && p.inp === (s ? 1 : -1)) p.inp = 0; });
    C.banner('¡Toca en lo verde para lanzar con fuerza!', 1300); await sleep(400);
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { if (!p.locked) { p.ph += dt * 3.4; bars[i].querySelector('i').style.width = ((Math.sin(p.ph) + 1) / 2 * 100) + '%'; if (p.cpu && t > .8 && Math.abs((Math.sin(p.ph) + 1) / 2 - .85) < rnd(.04, .25)) { p.locked = true; const v = (Math.sin(p.ph) + 1) / 2; p.spin = .55 + .45 * Math.max(0, 1 - Math.abs(v - .85) / .5); tags.set(i, `🌀 ${Math.round(p.spin * 100)}%`); tags.place(); } } }); if (t > 7) P.forEach(p => { if (!p.locked) { p.locked = true; p.spin = .55; } }); return P.every(p => p.locked); });
    bars.forEach(b => b.remove()); P.forEach(p => act(p.mon, 'cheer', 1)); await C.banner('<b class="big">¡Go-shoot!</b>', 700, 'cd'); C.sfx.go && C.sfx.go(); phase = 'go'; const ck = F.clock(30);
    P.forEach((p, i) => { p.vx = (i ? -1 : 1) * .8; p.vz = rnd(-.4, .4); });
    let loser = -1; await F.runLoop(st, (t, dt) => { ck.set(t);
      P.forEach((p, i) => { if (p.out) return; const q = P[1 - i];
        if (p.cpu) { p.cd = (p.cd || 0) - dt; if (p.cd <= 0) { p.cd = rnd(.25, .5); const dx = q.x - p.x, r = Math.hypot(p.x, p.z); p.inp = r > R * .72 ? -Math.sign(p.x) : (Math.random() < .8 ? Math.sign(dx) : 0); } }
        // control: ◀ ▶ mueve en el eje de la pantalla; un poco de atracción al centro (plato cóncavo)
        p.vx += p.inp * 3 * dt - p.x * .8 * dt; p.vz += -p.z * 1.1 * dt + Math.sin(t * 2.2 + i * 2) * .5 * dt; p.vx *= Math.pow(.6, dt); p.vz *= Math.pow(.6, dt);
        p.x += p.vx * dt; p.z += p.vz * dt; p.spin -= dt * (.022 + Math.hypot(p.vx, p.vz) * .004); });
      const a = P[0], b = P[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 1.0 && !a.out && !b.out) { const nx = dx / d, nz = dz / d, rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rel > 0) { const ka = .55 + b.spin * .6, kb = .55 + a.spin * .6; a.vx -= rel * nx * ka; a.vz -= rel * nz * ka; b.vx += rel * nx * kb; b.vz += rel * nz * kb; a.spin -= .03; b.spin -= .03; C.sfx.bump(); st.burst(new TH.Vector3((a.x + b.x) / 2, .9, (a.z + b.z) / 2), ['#fff', '#ffd45a'], 12, { spd: 4 }); a.mon.userData.hitK = .6; b.mon.userData.hitK = .6; }
        const push = (1.0 - d) / 2; a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push; }
      P.forEach((p, i) => { p.g.rotation.y += dt * (8 + p.spin * 30); const wob = Math.max(0, .35 - p.spin) * 1.6; p.g.rotation.z = Math.sin(t * 9) * wob; p.g.rotation.x = Math.cos(t * 9) * wob; p.g.position.set(p.x, .52, p.z);
        tags.set(i, `🌀 ${Math.max(0, Math.round(p.spin * 100))}%`);
        if (loser < 0 && Math.hypot(p.x, p.z) > R) { loser = i; p.out = true; C.sfx.fall(); const s = new TH.Vector3(p.x, 0, p.z).normalize(); st.tween(500, (k) => { p.g.position.addScaledVector(s, .06); p.g.position.y = .52 - k * .5; p.g.rotation.z += .1; }); C.banner(`💨 ¡El trompo de ${C.esc(S0.pl[i].name)} salió del plato!`, 1000, 'bad'); }
        if (loser < 0 && p.spin <= 0) { loser = i; p.out = true; C.tone(300, 0, .5, 'triangle', .08, 90); st.tween(500, (k) => { p.g.rotation.z = k * 1.3; p.g.position.y = .52 - k * .1; }); C.banner(`😵 ¡El trompo de ${C.esc(S0.pl[i].name)} dejó de girar!`, 1000, 'bad'); } });
      tags.place(); return loser >= 0 || t > 30; });
    ck.rm(); off(); phase = 'end'; if (loser < 0) loser = P[0].spin < P[1].spin ? 0 : 1; P[1 - loser].pts = 1; await sleep(600); await winFx(st, P, 1 - loser); tags.rm(); return end(P); } };

// ===================== VS 6) Hata-age: sube la bandera correcta =====================
DUEL.hata = { n: '¡Arriba la Roja!', e: '🚩', d: 'Juego clásico japonés de banderas. Tanuki sube la bandera ROJA o la BLANCA: toca rápido tu botón del mismo color. ¡Ojo! A veces Tanuki solo amaga y la baja: si tocas, pierdes el punto. Gana quien llegue a 5.', how: () => '🟥 ⬜ El mismo color',
  // Mario (2026-12-17): Tanuki 3D bueno (el anfitrión) y banderas grandes que se ven clarito subir y bajar
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#9fd3ff', '#e2f4ff', '#fffaf0'); st.setScene(sc); F.floor(sc, 0xd9c08a, 80); backdrop(sc, -8);
    // bandera de tela que ondea; u = 0 abajo (colgando a un lado), 1 arriba (bien alta y derecha)
    const mkFlag = (col, side, big) => { const g = new TH.Group(), L = big ? 1.5 : 1.0, W = big ? 1.05 : .7, H = big ? .7 : .48;
      const pole = mesh(new TH.CylinderGeometry(.035 * (big ? 1.3 : 1), .035 * (big ? 1.3 : 1), L, 8), Mt(0x6b4423)); pole.position.y = L / 2; g.add(pole);
      const knob = mesh(new TH.SphereGeometry(.06 * (big ? 1.3 : 1), 10, 8), Mt(0xffc21a, { metalness: .4, roughness: .3 })); knob.position.y = L + .03; g.add(knob);
      const geo = new TH.PlaneGeometry(W, H, 14, 2); geo.translate(W / 2, 0, 0); const base = geo.attributes.position.array.slice();
      const cloth = new TH.Mesh(geo, new TH.MeshStandardMaterial({ color: col, side: TH.DoubleSide, roughness: .6, emissive: col, emissiveIntensity: col === 0xffffff ? .12 : .18 })); cloth.castShadow = true;
      cloth.position.set(side * .03, L - H / 2 - .02, 0); cloth.scale.x = side; g.add(cloth);
      const edge = mesh(new TH.BoxGeometry(W, .025, .03), Mt(col === 0xffffff ? 0xcccccc : 0x9a1018)); edge.position.set(side * (W / 2 + .03), L - H - .02, 0); g.add(edge);
      const fu = { u: 0, wave: 1, g, L };
      cloth.onBeforeRender = () => { const t = performance.now() / 1000, p = geo.attributes.position.array, amp = .05 + .1 * fu.wave;
        for (let k = 0; k < p.length; k += 3) { const x = base[k]; p[k + 2] = Math.sin(x * 6 - t * 9) * amp * (x / W) + Math.sin(x * 11 - t * 13) * .02 * (x / W); p[k + 1] = base[k + 1] - (x / W) * (x / W) * .08 * (1 - fu.wave); }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
      return fu; };
    // pose de la bandera: de colgar abajo-afuera a alzarse sobre la cabeza
    const pose = (f, side, down, upP) => { const u = f.u, e = u * u * (3 - 2 * u); f.g.position.set(down[0] + (upP[0] - down[0]) * e, down[1] + (upP[1] - down[1]) * e + Math.sin(e * Math.PI) * .25, down[2] + (upP[2] - down[2]) * e); f.g.rotation.z = -side * (1.95 * (1 - e) + .1 * e); f.g.rotation.x = .25 * (1 - e); };
    const to = (f, u1, ms) => { const u0 = f.u; return st.tween(ms, (k) => { f.u = u0 + (u1 - u0) * k; }); };
    // Tanuki 3D (el mismo anfitrión del tablero) sobre su tarima
    const plat = mesh(new TH.CylinderGeometry(1.3, 1.45, .35, 32), Mt(0xe0262e)); plat.position.set(0, .17, -2.4); sc.add(plat);
    const rim = mesh(new TH.TorusGeometry(1.32, .05, 8, 40), Mt(0xffd45a, { metalness: .4 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, .35, -2.4); sc.add(rim);
    const TH_ = 1.9; let tan = G.FZ_TANUKI3D ? await G.FZ_TANUKI3D(TH_).catch(() => null) : null; const tan3d = !!tan;
    if (!tan) tan = G.FZ_TANUKI ? G.FZ_TANUKI() : sprite('🦝', 2, 0, 1, 0); if (tan3d && tan.userData.props) tan.userData.props.forEach(o => o.visible = false);
    const root = new TH.Group(); root.position.set(0, .35, -2.4); root.add(tan); sc.add(root);
    // banderas de Tanuki en sus manos: roja a la izquierda de la pantalla, blanca a la derecha
    const TD = [[-.8, 1.0, .2], [.8, 1.0, .2]], TU = [[-.62, 1.75, .25], [.62, 1.75, .25]], TS = [-1, 1];
    const TF = [mkFlag(0xe0262e, -1, true), mkFlag(0xffffff, 1, true)]; TF.forEach((f, k) => { root.add(f.g); pose(f, TS[k], TD[k], TU[k]); });
    // luz de color detrás de la bandera alzada
    const glows = [0xff3b4a, 0xffffff].map((c, k) => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); s.scale.set(2.6, 2.6, 1); s.position.set(TU[k][0] * 1.25, TU[k][1] + 1.2, 0); root.add(s); return s; });
    // cartel con la orden encima de Tanuki
    const sayEl = document.createElement('div'); sayEl.className = 'fzh-say'; ov() && ov().appendChild(sayEl);
    const say = (html, cls) => { sayEl.className = 'fzh-say on ' + (cls || ''); sayEl.innerHTML = html; }, hush = () => { sayEl.className = 'fzh-say'; };
    const P = [];
    for (let i = 0; i < 2; i++) { const x0 = i ? 2.5 : -2.5, mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(x0, 0, .9); mon.rotation.y = Math.PI * (i ? 1.12 : .88); sc.add(mon);
      const fl = [mkFlag(0xe0262e, -1, false), mkFlag(0xffffff, 1, false)], dn = [[x0 - .5, .72, 1.15], [x0 + .5, .72, 1.15]], upp = [[x0 - .45, 1.25, 1.15], [x0 + .45, 1.25, 1.15]];
      fl.forEach((f, k) => { f.wave = .4; sc.add(f.g); pose(f, TS[k], dn[k], upp[k]); });
      P.push({ mon, fl, dn, upp, pts: 0, cpu: cpu(S0, i), lock: false }); }
    // todas las banderas se acomodan cada cuadro según su u
    const poser = () => { TF.forEach((f, k) => { pose(f, TS[k], TD[k], TU[k]); glows[k].material.opacity = Math.max(0, f.u - .6) * 1.6; }); P.forEach(p => p.fl.forEach((f, k) => pose(f, TS[k], p.dn[k], p.upp[k]))); }; st.upd.push(poser);
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');
    let want = null, open = false, fake = false, first = -1;
    const press = (i, s) => { const p = P[i]; if (p.lock) return; const f = p.fl[s]; to(f, 1, 110).then(() => setTimeout(() => to(f, 0, 220), 380));
      if (!open) { if (fake || want === null) { p.lock = true; p.pts = Math.max(0, p.pts - 1); C.sfx.lose(); tags.set(i, fake ? '🙈 ¡Te engañó! −1' : '❌ ¡Muy pronto! −1'); tags.place(); act(p.mon, 'fall', .9); } return; }
      if (s === want) { if (first < 0) { first = i; open = false; } } else { p.lock = true; C.sfx.lose(); tags.set(i, '❌ ¡Color equivocado!'); tags.place(); } };
    const off = vsPads(S0, [{ t: '🟥', cls: 'red' }, { t: '⬜', cls: 'white' }], press);
    vlook(st, new TH.Vector3(0, 1.55, -.6), 8.6, 3.2); st.camP.copy(st.camT); P.forEach((p, i) => tags.set(i, '⭐ 0')); await sleep(60); tags.place();
    // demostración antes de empezar: así se ve cuando Tanuki SUBE cada bandera
    say('Así subo la <b class="r">ROJA</b> 🟥'); await to(TF[0], 1, 380); await sleep(700); await to(TF[0], 0, 300);
    say('Y así la <b class="w">BLANCA</b> ⬜'); await to(TF[1], 1, 380); await sleep(700); await to(TF[1], 0, 300);
    say('Si solo amago… ¡no toques! 😜'); await to(TF[0], .32, 220); await sleep(350); await to(TF[0], 0, 260); await sleep(500); hush();
    await C.countdown();
    const SAY = ['Aka age!', 'Shiro age!']; let rounds = 0;
    try { while (P[0].pts < 5 && P[1].pts < 5 && rounds < 16) { rounds++; first = -1; open = false; fake = false; want = null; P.forEach(p => p.lock = false); hush(); await sleep(rnd(700, 1600));
      const s = ri(2); fake = rounds > 2 && Math.random() < .25;
      if (fake) { // amago: la bandera sube apenas, tiembla y baja
        act(tan, 'wave', .8); await to(TF[s], .34, 200); C.tone(500, 0, .08, 'sine', .05); await sleep(260); await to(TF[s], 0, 260);
        P.forEach((p, i) => { if (p.cpu && Math.random() < .12) press(i, s); }); await sleep(800); act(tan, 'cheer', 1); say('😜 ¡Era broma!', 'fk'); fake = false; await sleep(700); continue; }
      want = s; open = true; to(TF[s], 1, 170); act(tan, 'jump', .6); say(s ? '⬜ ¡<b class="w">BLANCA</b> arriba!' : '🟥 ¡<b class="r">ROJA</b> arriba!', s ? 'wt' : 'rd');
      st.burst(new TH.Vector3(TU[s][0] * 1.3, 2.35 + 1.4, -2.2), s ? ['#fff', '#cfe8ff'] : ['#ff4d6d', '#ffd45a'], 14, { spd: 3 });
      if (K.speak) try { K.speak(SAY[s], 'ja'); } catch (e) { } C.tone(s ? 880 : 660, 0, .1, 'square', .05);
      P.forEach((p, i) => { if (p.cpu) setTimeout(() => press(i, Math.random() < .88 ? s : 1 - s), rnd(420, 760)); });
      await F.runLoop(st, (t) => !open || t > 2.2 || P.every(p => p.lock)); open = false; await sleep(750); to(TF[s], 0, 300);
      if (first >= 0) { P[first].pts++; C.sfx.coin(P[first].pts); act(P[first].mon, 'jump', .9); st.burst(P[first].mon.position.clone().setY(2), ['#ffd45a', '#fff', colOf(S0, first)], 16, { spd: 3 }); tags.set(first, '⭐ ' + P[first].pts); tags.set(1 - first, '⭐ ' + P[1 - first].pts); tags.place(); }
      await sleep(600); P.forEach((p, i) => tags.set(i, '⭐ ' + p.pts)); tags.place(); } }
    finally { off(); sayEl.remove(); const k = st.upd.indexOf(poser); if (k >= 0) st.upd.splice(k, 1); }
    if (P[0].pts === P[1].pts) P[ri(2)].pts += .5; const w = P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w); tags.rm(); return end(P); } };
// ayudas compartidas con fiesta-minis-vs2.js
G.FZV = { vsPads, el, backdrop, lantern, sprite, fade, winFx, vlook, colOf, end, cpu, seeded, act, KEYS };
})();
