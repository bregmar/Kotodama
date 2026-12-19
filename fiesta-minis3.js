// Kotodama: minijuegos de la Fiesta Kotodama, tanda 3 (diseños propios con cultura japonesa)
// G.FZ_MINI: para todos · G.FZ_DUEL: 1 contra 1 (casilla VS) · G.FZ_SOLO: un jugador (casilla de premio, devuelve 0..1)
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const end = (F, P) => F.rankBy(P.length, i => P[i].pts);
// escena para dos: frente a frente
const duelScene = async (S0, sky, ground, d = 2.3) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); const th = look3(st, sc); if (!th) backdrop(sc);
  const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.35); const x = i ? d : -d; mon.position.set(x, 0, 0); mon.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; sc.add(mon); P.push({ mon, x, pts: 0, cpu: cpu(S0, i) }); }
  // cámara más baja que antes para que se vea el paisaje detrás (cielo, montañas, Fuji) sin perder a los dos jugadores
  if (th) st.look(new (T().Vector3)(0, 1.45, 0), 8.6, st.portrait ? 2.6 : 1.7); else st.look(new (T().Vector3)(0, .9, 0), 8, 3.2); st.camP.copy(st.camT); return { sc, P }; };
// paisaje deslumbrante por minijuego (fiesta-paisaje.js): ambiente + escenario cercano
const LOOK3 = { 'd:kendo': ['alba', 'dojo', { birds: 1 }], 'd:cuerda': ['dia', 'campo', { birds: 1 }], 'd:mochi': ['dia', 'aldea', { birds: 1, fuji: 14 }], 'd:karuta': ['dorada', 'santuario', { birds: 1 }], 'd:otoshi': ['ocaso', 'festival', { hanabi: 1, lanterns: 1 }],
  's:shateki': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:kingyo': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:takoyaki': ['ocaso', 'festival', { hanabi: 1 }], 's:kakigori': ['dia', 'santuario', { birds: 1 }] };
const look3 = (st, sc, z0 = -6) => { const P3 = G.FZ_PAIS, k = G.FZ_DRESS && G.FZ_DRESS.key(), L = k && LOOK3[k]; if (!P3 || !L) return null; const r = P3(st, sc, L[0], L[2]); if (!r) return null;
  P3.set(st, sc, L[1], { z0, night: L[0] === 'noche' || L[0] === 'ocaso' }); return r; };
// fondo de festival: colinas, cerezos, torii y farolitos (para que no quede vacío)
const backdrop = (sc, z0 = -6) => { const TH = T(), PT = G.FZ_PARTS; for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 16 - rnd(0, 6)); sc.add(h); }
  const tr = PT.torii(1.4); tr.position.set(0, 0, z0 - 2); sc.add(tr); for (let k = 0; k < 8; k++) { const t = PT.tree(k % 2 === 0, rnd(1.1, 1.5)); t.position.set((k < 4 ? -1 : 1) * (4 + (k % 4) * 2.2), 0, z0 + rnd(-2, 1)); sc.add(t); }
  for (let k = -4; k <= 4; k++) sc.add(lantern(k * 1.5, 3.6 + Math.cos(k * .6) * .3, z0 + 1)); };
const lantern = (x, y, z) => { const l = X().emojiSprite('🏮', 1); l.position.set(x, y, z); return l; };

// ===================== DUELO 1) Kendo: reflejos =====================
DUEL.kendo = { noFace: true, n: 'Duelo de Kendo', e: '🎋', d: 'Frente a frente con espadas de bambú. Espera el golpe del tambor y el grito «¡MEN!». El primero que toque gana el punto. Si tocas antes, pierdes el punto. Gana quien llegue a 2.', how: () => '👆 Toca al oír ¡MEN!',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f7e1b5', '#f4d9a8', '#e8c28a'], 0xa8a49a);
    const tat = mesh(new TH.BoxGeometry(9, .06, 4), Mt(0xd8c58a)); tat.position.y = .03; sc.add(tat); for (let k = -3; k <= 3; k++) sc.add(lantern(k * 1.8, 3.4, -3));
    // shinai de verdad (Mario 2026-12-17: el palo atravesaba a los personajes): va en las manos, frente al cuerpo, y el golpe se detiene en el men (la cabeza) del rival
    const L = 1.25, HY = .78, HZ = .46;
    const shinai = () => { const g = new TH.Group(), bam = Mt(0xe8d08a, { roughness: .6 });
      const blade = mesh(new TH.CylinderGeometry(.03, .045, L - .3, 8), bam); blade.rotation.x = Math.PI / 2; blade.position.z = .3 + (L - .3) / 2; g.add(blade);
      for (let k = 1; k < 4; k++) { const n = mesh(new TH.TorusGeometry(.045, .012, 5, 10), Mt(0xc9a860)); n.position.z = .3 + (L - .3) * k / 4; g.add(n); }
      const tip = mesh(new TH.SphereGeometry(.05, 8, 6), Mt(0xf5f0e0)); tip.position.z = L; g.add(tip);
      const grip = mesh(new TH.CylinderGeometry(.045, .045, .42, 8), Mt(0xf2ede0, { roughness: .8 })); grip.rotation.x = Math.PI / 2; grip.position.z = .05; g.add(grip);
      const tsuba = mesh(new TH.CylinderGeometry(.13, .13, .03, 16), Mt(0x2a1a10)); tsuba.rotation.x = Math.PI / 2; tsuba.position.z = .28; g.add(tsuba);
      const str = mesh(new TH.CylinderGeometry(.006, .006, L - .3, 4), Mt(0x222222)); str.rotation.x = Math.PI / 2; str.position.set(0, .045, .3 + (L - .3) / 2); g.add(str); return g; };
    P.forEach((p, i) => { const g = shinai(); sc.add(g); p.sw = g; p.ang = .35; p.side = 0; });
    // cada cuadro: la espada sigue al luchador y apunta al rival (ang = qué tan alzada, side = desviada a un lado)
    const swUpd = () => P.forEach((p, i) => { const dir = i ? -1 : 1, m = p.mon.position; p.sw.position.set(m.x + dir * HZ, m.y + HY, m.z + .12 * dir); p.sw.rotation.set(0, 0, 0, 'YXZ'); p.sw.rotation.y = dir * Math.PI / 2 + p.side * dir; p.sw.rotation.x = -p.ang; });
    P.forEach(p => p.sw.rotation.order = 'YXZ'); st.upd.push(swUpd); swUpd();
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'wait', t0 = 0;
    const tap = (i) => { const p = P[i]; if (p.done) return; p.done = true; if (state === 'wait') { p.foul = true; C.sfx.lose(); tg.set(i, '❌ ¡Antes de tiempo!'); tg.place(); } else if (state === 'go') { p.t = performance.now() - t0; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    while (P[0].pts < 2 && P[1].pts < 2) { P.forEach((p, i) => { p.done = false; p.foul = false; p.t = null; tg.set(i, '⭐'.repeat(p.pts) || '·'); }); tg.place(); state = 'wait'; await sleep(rnd(1300, 3600));
      if (Math.random() < .4) { C.tone(330, 0, .12, 'sine', .1); C.banner('🐦 …', 500); P.forEach((p, i) => { if (p.cpu && Math.random() < G.FZ_P(p.cpu, .08)) tap(i); }); await sleep(rnd(700, 1500)); }
      if (!P.some(p => p.foul)) { state = 'go'; t0 = performance.now(); Z().drum(300); C.banner('<b class="big">¡MEN!</b>', 600, 'cd'); P.forEach((p, i) => { if (p.cpu && !p.done) setTimeout(() => tap(i), G.FZ_T(p.cpu, rnd(300, 560))); }); await sleep(1100); }
      state = 'show'; let w = -1; const f = P.findIndex(p => p.foul); if (f >= 0) w = 1 - f; else { const ok = [0, 1].filter(i => P[i].t != null).sort((a, b) => P[a].t - P[b].t); if (ok.length) w = ok[0]; }
      if (w >= 0) { const p = P[w], q = P[1 - w], x0 = p.mon.position.x, dir = w ? -1 : 1; P[w].pts++;
        // el que pega: alza la espada (furikaburi) y da un paso largo (fumikomi) hasta quedar a distancia de golpe, sin chocar con el rival
        const hitAng = Math.asin(Math.min(.9, (1.38 - HY) / L)), reach = HZ + L * Math.cos(hitAng) - .18, x1 = q.mon.position.x - dir * reach;
        await st.tween(150, k => { p.ang = .35 + (1.9 - .35) * k; q.side = .55 * k; q.ang = .35 - .45 * k; });
        await st.tween(170, k => { p.mon.position.x = x0 + (x1 - x0) * k; p.ang = 1.9 + (hitAng - 1.9) * k; });
        C.sfx.hit(); Z().drum && Z().drum(160); st.burst(q.mon.position.clone().setY(1.45), ['#fff', '#ffd45a'], 18, { spd: 4 }); act(q.mon, 'fall', 1.4); q.mon.userData.hitK = 1; C.banner('<b class="big">¡MEN!</b>', 450, 'cd');
        await sleep(350); await st.tween(380, k => { p.mon.position.x = x1 + (x0 - x1) * k; p.ang = hitAng + (.35 - hitAng) * k; q.side = .55 * (1 - k); q.ang = -.1 + .45 * k; }); act(p.mon, 'cheer', 1.4); tg.set(w, '🎋 ¡Punto!'); tg.place(); }
      else await C.banner('Nadie tocó…', 700); await sleep(1000); }
    off(); tg.rm(); const ku = st.upd.indexOf(swUpd); if (ku >= 0) st.upd.splice(ku, 1); return end(F, P); } };

// ===================== DUELO 2) Tsunahiki: jalar la cuerda =====================
DUEL.cuerda = { n: 'Tsunahiki', e: '🪢', d: 'Jalen la cuerda del festival. Toca lo más rápido que puedas para traer la cinta roja a tu lado. 12 segundos.', how: () => '👆 Toca rápido',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#9fd3ff', '#d7efff', '#fff4d6'], 0x8fbf6a, 2.6);
    // Mario: nivel premium — cuerda de paja torcida de verdad (3 cabos), bandera kōhaku al centro y líneas de cal en el pasto
    const D3 = G.FZ_D3; let rope, rib, line;
    if (D3) { rope = D3.rope(8); rope.position.y = .62; sc.add(rope); rib = D3.flag(); rib.position.y = .62; rib.scale.setScalar(.7); sc.add(rib); line = D3.chalk(0, .1, 2.6); sc.add(line); [-2, 2].forEach((gx, k) => { sc.add(D3.chalk(gx, .12, 2.2, k ? 0x8ab8ff : 0xff8a8a)); }); st.upd.push(rib.userData.tick); }
    else { rope = mesh(new TH.CylinderGeometry(.06, .06, 8, 8), Mt(0xd9b77a)); rope.rotation.z = Math.PI / 2; rope.position.y = .9; sc.add(rope); rib = mesh(new TH.BoxGeometry(.12, .5, .12), Mt(0xe0262e)); rib.position.y = .9; sc.add(rib);
      line = mesh(new TH.BoxGeometry(.06, .02, 2), Mt(0xffffff)); line.position.y = .02; sc.add(line); } let x = 0, done = false;
    const tap = (i) => { if (done) return; x += (i ? .045 : -.045); P[i].mon.userData.hitK = .3; C.tone(220 + ri(40), 0, .05, 'sine', .04); };
    const off = C.pads(S0.pl, 'tap', tap); const ck = F.clock(12); await C.countdown(); const rate = P.map(p => rnd(6.2, 8.6));
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu && Math.random() < rate[i] * dt) tap(i); }); x = Math.max(-1, Math.min(1, x)); rib.position.x = x * 2; rope.position.x = x * 2;
      P.forEach((p, i) => { p.mon.position.x = (i ? 2.6 : -2.6) + x * 2; p.mon.rotation.z = (i ? -1 : 1) * -.15; }); return t > 12 || Math.abs(x) >= 1; });
    done = true; ck.rm(); off(); if (rib.userData.tick) { const ku = st.upd.indexOf(rib.userData.tick); if (ku >= 0) st.upd.splice(ku, 1); } const w = x >= 0 ? 1 : 0; P[w].pts = 1; act(P[w].mon, 'cheer', 2); act(P[1 - w].mon, 'fall', 2); C.sfx.fan(); await sleep(1600); return end(F, P); } };

// ===================== DUELO 3) Mochitsuki =====================
DUEL.mochi = { n: 'Mochitsuki', e: '🍡', d: 'El mazo sube y baja solo. Toca cuando el mazo esté abajo, sobre el mochi, para golpearlo. ¡Pero si la mano del ayudante está dentro, no golpees! 15 segundos.', how: () => '👆 Toca con el mazo abajo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#a9d4ff', '#e6f2ff', '#ffffff'], 0xf2f4f8, 2.8);
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? .9 : -.9, 0, .8); sc.add(g); const usu = mesh(new TH.CylinderGeometry(.6, .5, .8, 16), Mt(0x8a5a2b)); usu.position.y = .4; g.add(usu); const mo = mesh(new TH.SphereGeometry(.45, 16, 10), Mt(0xfaf6ee)); mo.scale.y = .45; mo.position.y = .85; g.add(mo);
      const ham = new TH.Group(); ham.position.set(0, 1.9, 0); g.add(ham); const h1 = mesh(new TH.CylinderGeometry(.22, .22, .6, 12), Mt(0x9c6b3a)); h1.rotation.z = Math.PI / 2; h1.position.y = -.9; ham.add(h1); const h2 = mesh(new TH.CylinderGeometry(.04, .04, 1, 6), Mt(0x6b4423)); h2.position.y = -.45; ham.add(h2);
      const hand = C.emojiSprite('✋', .7); hand.position.set(0, 1.1, .4); hand.visible = false; g.add(hand); Object.assign(p, { g, mo, ham, hand, ph: rnd(0, 6), sq: 0 }); });
    const tg = F.tags(st, P.map(p => p.g), 'sm'); const low = (p) => Math.cos(p.ph) < -.8;
    const tap = (i) => { const p = P[i]; if (p.cool > 0) return; p.cool = .25; if (p.hand.visible) { p.pts -= 2; C.sfx.lose(); tg.set(i, '✋ ¡Cuidado!'); act(p.mon, 'fall', 1); } else if (low(p)) { p.pts++; p.sq = 1; C.sfx.hit(); st.burst(p.mo.getWorldPosition(new TH.Vector3()), ['#fff'], 6, { spd: 2, size: .3 }); tg.set(i, '🍡 ' + p.pts); } else { tg.set(i, '💨'); } tg.place(); };
    const off = C.pads(S0.pl, 'tap', tap); const ck = F.clock(15); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.cool = (p.cool || 0) - dt; p.ph += dt * (3.2 + t * .12); p.ham.position.y = 1.5 + Math.cos(p.ph) * .5; p.ham.rotation.z = (i ? 1 : -1) * Math.cos(p.ph) * .3; p.sq = Math.max(0, p.sq - dt * 4); p.mo.scale.set(1 + p.sq * .3, .45 - p.sq * .15, 1 + p.sq * .3);
      if (!p.hand.visible && Math.random() < dt * .45) { p.hand.visible = true; p.hT = rnd(.7, 1.2); } if (p.hand.visible && (p.hT -= dt) < 0) p.hand.visible = false;
      if (p.cpu && low(p) && !p.hand.visible && Math.random() < dt * 9) tap(i); if (p.cpu && p.hand.visible && Math.random() < dt * .25) tap(i); }); return t > 15; });
    ck.rm(); off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 4) Hanetsuki =====================
DUEL.hane = { n: 'Hanetsuki', e: '🏸', d: 'El volante va y viene. Toca cuando llegue cerca de ti para devolverlo; cada vez va más rápido. Si fallas, ¡te pintan la cara con tinta! Gana quien haga 3 puntos.', how: () => '👆 Toca cuando llegue',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#cfe8ff', '#eef7ff', '#fff'], 0xe7d9c0, 3);
    for (let k = -2; k <= 2; k++) { const pine = G.FZ_PARTS.pine(1); pine.position.set(k * 3, 0, -5); sc.add(pine); }
    const sh = new TH.Group(); const b = mesh(new TH.SphereGeometry(.12, 10, 8), Mt(0x111111)); sh.add(b); for (let k = 0; k < 4; k++) { const f = mesh(new TH.ConeGeometry(.06, .35, 5), Mt([0xff4d6d, 0xffd45a, 0x3dd6ff, 0x3cc47c][k])); f.position.y = .2; f.rotation.z = (k - 1.5) * .35; sh.add(f); } sc.add(sh);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let to = 1, k = 0, dur = 1.6, hit = [false, false], ink = [0, 0];
    const tap = (i) => { if (i !== to || hit[i]) return; if (k > .72) { hit[i] = true; C.sfx.hit(); act(P[i].mon, 'jump', .8); } else { hit[i] = 'x'; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    while (P[0].pts < 3 && P[1].pts < 3) { hit = [false, false]; k = 0; P[to].miss = Math.random() > .97 - (1.6 - dur) * .45; const from = to ? -2.6 : 2.6, dest = to ? 2.6 : -2.6; const lag = rnd(.04, .2);
      await F.runLoop(st, (t, dt) => { k = Math.min(1, t / dur); sh.position.set(from + (dest - from) * k, 1.3 + Math.sin(k * Math.PI) * 2.2, 0); sh.rotation.z += dt * 6; if (P[to].cpu && !hit[to] && k > .78 + lag && !P[to].miss) tap(to); return k >= 1 || hit[to] === true; });
      if (hit[to] === true) { to = 1 - to; dur = Math.max(.65, dur * .9); C.tone(880, 0, .06, 'sine', .06); }
      else { const l = to; P[1 - l].pts++; ink[l]++; C.sfx.lose(); act(P[l].mon, 'fall', 1.4); const dot = C.emojiSprite('⚫', .35); dot.position.set(rnd(-.2, .2), 1.2 + rnd(-.1, .15), .3); P[l].mon.add(dot);
        tg.set(0, '⭐'.repeat(P[0].pts) || '·'); tg.set(1, '⭐'.repeat(P[1].pts) || '·'); tg.place(); await C.banner(`¡Punto para ${X().esc(S0.pl[1 - l].name)}!`, 900); dur = 1.6; to = l; } }
    off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 5) Karuta =====================
const KARUTA = [['🌸', 'sakura', 'flor de cerezo'], ['🗻', 'yama', 'montaña'], ['🐟', 'sakana', 'pez'], ['🍵', 'ocha', 'té'], ['🐱', 'neko', 'gato'], ['🐶', 'inu', 'perro'], ['🌙', 'tsuki', 'luna'], ['☀️', 'hi', 'sol'], ['🍙', 'onigiri', 'bola de arroz'], ['🎋', 'take', 'bambú'], ['⛩️', 'torii', 'puerta del templo'], ['🐉', 'ryū', 'dragón'], ['🌊', 'umi', 'mar'], ['🍎', 'ringo', 'manzana']];
DUEL.karuta = { n: 'Karuta', e: '🎴', d: 'Tanuki lee una palabra en japonés. Busca la carta correcta en tu esquina y tócala antes que tu rival. Si te equivocas, esperas esa ronda. Gana quien junte 4 cartas.', how: () => '👆 Toca la carta correcta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f4e7d0', '#f7eedd', '#fff8ec'], 0x7fae5a, 2.4);
    const D3 = G.FZ_D3, KGL = ['sakura', 'yama', 'fish', 'tea', 'cat', 'dog', 'moon', 'sun', 'onigiri', 'bamboo', 'torii', 'dragon', 'wave', 'apple'], KKANA = ['さ', 'や', 'さ', 'お', 'ね', 'い', 'つ', 'ひ', 'お', 'た', 'と', 'り', 'う', 'り'];
    const cards = []; if (D3) { /* Mario: nivel premium — tatami de verdad y cartas karuta con grosor, dibujo y kana en círculo rojo */ const tat = D3.tatami(6, 3.6); sc.add(tat);
      for (let k = 0; k < 8; k++) { const n = (k * 5) % KGL.length, c = D3.card(KGL[n], KKANA[n]); c.position.set(-1.8 + (k % 4) * 1.2, .09, -.6 + Math.floor(k / 4) * 1.2); c.rotation.y = rnd(-.15, .15); sc.add(c); cards.push(c); }
      P.forEach(p => { p.mon.position.y = .07; p.pile = 0; }); }
    else { const tat = mesh(new TH.BoxGeometry(6, .05, 3.5), Mt(0xd9cb8e)); tat.position.y = .03; sc.add(tat); { const pics = ['sakura', 'yama', 'fish', 'tea', 'cat', 'dog', 'moon', 'sun', 'onigiri', 'bamboo', 'torii', 'dragon', 'wave', 'apple']; for (let k = 0; k < 8; k++) { const n = pics[(k * 5) % pics.length], tx = C.canvasTex(128, 176, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = '#2e7d32'; g.strokeRect(4, 4, w - 8, h - 8); const gl = G.FZ_GLYPHTEX && G.FZ_GLYPHTEX(n); if (gl && gl.image) g.drawImage(gl.image, 14, 30, 100, 100); g.fillStyle = '#c0282a'; g.beginPath(); g.arc(30, 30, 14, 0, 7); g.fill(); }); }
      const c = new TH.Mesh(new TH.BoxGeometry(.62, .025, .86), [Mt(0x2e7d32), Mt(0x2e7d32), new TH.MeshStandardMaterial({ map: tx, roughness: .7 }), Mt(0x2e7d32), Mt(0x2e7d32), Mt(0x2e7d32)]); tx.rotation = 0; c.position.set(-1.8 + (k % 4) * 1.2, .07, -.6 + Math.floor(k / 4) * 1.2); c.rotation.y = rnd(-.15, .15); c.castShadow = c.receiveShadow = true; sc.add(c); cards.push(c); } }
    const box = document.createElement('div'); box.className = 'fz-pads'; document.getElementById('fzov').appendChild(box); const hs = [0, 1].filter(i => !P[i].cpu); const corners = [['l', 'b'], ['r', 'b']];
    const els = hs.map((i, k) => { const el = document.createElement('div'); el.className = `fz-kar ${corners[k][0]} ${corners[k][1]}`; { const all = (Object.getPrototypeOf(S0) || {}).pl || S0.pl, bi = all.indexOf(S0.pl[i]); el.style.setProperty('--c', C.COLS[bi >= 0 ? bi : i]); } el.innerHTML = '<button>🎴</button>'.repeat(4); box.appendChild(el); return [i, el]; });
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let ans = null, open = false, lock = [false, false], won = -1;
    const pick = (i, e) => { if (!open || lock[i]) return; if (e === ans) { open = false; won = i; } else { lock[i] = true; C.sfx.lose(); tg.set(i, '⏳'); tg.place(); } };
    await C.countdown();
    while (P[0].pts < 4 && P[1].pts < 4) { const W = KARUTA[ri(KARUTA.length)]; ans = W[0]; const opts = [W, ...KARUTA.filter(x => x !== W).sort(() => Math.random() - .5).slice(0, 3)];
      els.forEach(([i, el]) => { el.classList.toggle('fz-kar3', !!D3); el.innerHTML = opts.slice().sort(() => Math.random() - .5).map(o => { const n = KARUTA.indexOf(o); return D3 && n >= 0 && G.FZ_GLYPHH ? `<button data-e="${o[0]}"><i>${KKANA[n]}</i>${G.FZ_GLYPHH(KGL[n])}</button>` : `<button data-e="${o[0]}">${o[0]}</button>`; }).join(''); el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', ev => { ev.preventDefault(); pick(i, b.dataset.e); })); }); dispatchEvent(new Event('resize'));
      lock = [false, false]; won = -1; tg.set(0, '🎴 ' + P[0].pts); tg.set(1, '🎴 ' + P[1].pts); tg.place(); await C.banner(`<b class="big">${W[1]}</b><small>(${W[2]})</small>`, 1400, 'cd'); if (K.speak) try { K.speak(W[1], 'ja'); } catch (e) { }
      open = true; P.forEach((p, i) => { if (p.cpu) setTimeout(() => pick(i, Math.random() < G.FZ_P(p.cpu, .82) ? ans : opts[1 + ri(3)][0]), G.FZ_T(p.cpu, rnd(1300, 2600))); });
      await F.runLoop(st, (t) => !open || t > 6 || (lock[0] && lock[1]));
      open = false; if (won >= 0) { P[won].pts++; C.sfx.coin(2); act(P[won].mon, 'jump', 1); const free = cards.filter(c => !c.userData.taken), c = free.length ? free[ri(free.length)] : cards[ri(cards.length)]; st.burst(c.position.clone(), ['#ffd45a', '#fff'], 12, { spd: 3 });
        if (D3 && !c.userData.taken) { c.userData.taken = 1; const pw = P[won], a = c.position.clone(), b = new TH.Vector3(pw.x + (won ? .05 : -.05), .2 + pw.pile * .035, .65), r0 = c.rotation.y; pw.pile++; st.tween(520, k => { c.position.lerpVectors(a, b, k); c.position.y += Math.sin(k * Math.PI) * 1.1; c.rotation.y = r0 + k * Math.PI * 2; c.rotation.z = Math.sin(k * Math.PI) * .6; }); } } else await C.banner('Nadie la encontró', 600); await sleep(700); }
    box.remove(); tg.rm(); return end(F, P); } };

// ===================== DUELO 6) Daruma otoshi =====================
DUEL.otoshi = { n: 'Daruma Otoshi', e: '🔨', d: 'Saca las piezas de colores de debajo del daruma con tu martillo. Toca cuando la aguja esté en la zona verde. Si fallas dos veces, la torre se tambalea y pierdes una pieza. ¡Gana quien saque las 5 primero!', how: () => '👆 Toca en lo verde',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x9a968c, 3);
    const CL = [0xe0262e, 0x3d8bff, 0xffc21a, 0x3cc47c, 0x9b6bff];
    // Mario: nivel premium — juguete de madera de verdad: piezas laqueadas con veta y filo dorado, base de laca, daruma 3D y mazo kozuchi que golpea
    const D3 = G.FZ_D3, blk = (k) => D3 ? D3.otoshi(k) : mesh(new TH.CylinderGeometry(.4, .4, .28, 18), Mt(CL[k]));
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? 1.2 : -1.2, D3 ? .08 : 0, .6); sc.add(g); p.blocks = CL.map((c, k) => { const b = blk(k); b.position.y = .14 + k * .29; g.add(b); return b; });
      let d; if (D3) { d = new TH.Group(); const h = D3.head(.3); h.position.y = -.04; d.add(h); const bs = D3.base(); bs.position.set(g.position.x, 0, g.position.z); sc.add(bs);
        const dir = i ? 1 : -1, piv = new TH.Group(); piv.position.set(g.position.x - dir * .62, .08 + .14, g.position.z + .95); const m = D3.mallet(); m.rotation.x = -Math.PI / 2; m.position.z = -.95; piv.add(m); sc.add(piv); p.piv = piv; p.rest = dir * .75; piv.rotation.y = p.rest; }
      else d = G.FZ_PARTS.daruma ? G.FZ_PARTS.daruma(.55) : mesh(new TH.SphereGeometry(.4, 16, 12), Mt(0xd7261e)); d.position.y = 5 * .29 + .05; g.add(d); Object.assign(p, { g, d, ph: rnd(0, 6), miss: 0, left: 5 }); });
    const swing = (p, hit) => { if (!p.piv) return; const r = p.rest; st.tween(110, k => { p.piv.rotation.y = r * (1 - k) + (hit ? 0 : -r * .25) * k; }).then(() => st.tween(300, k => { p.piv.rotation.y = (hit ? 0 : -r * .25) * (1 - k) + r * k; })); };
    const box = document.createElement('div'); box.className = 'fz-meters fz-ot'; box.innerHTML = P.map((p, i) => `<div class="fz-otw ${i ? 'r' : 'l'}" style="--c:${C.COLS[i]}"><div class="fz-otn"><img src="${C.img(S0.pl[i].c)}" alt=""><span>${C.esc(S0.pl[i].name)}</span><em>${i ? '▶' : '◀'}</em></div><div class="fz-meter"><i></i><b></b></div></div>`).join(''); /* Mario: cada barra con la cara y el nombre, del lado de su personaje */ document.getElementById('fzov').appendChild(box); const needles = [...box.querySelectorAll('b')];
    const tg = F.tags(st, P.map(p => p.g), 'sm'); const val = (p) => (Math.sin(p.ph) + 1) / 2, ok = (p) => Math.abs(val(p) - .5) < .085; /* Mario: zona verde más chica (antes .12) */ let done = false;
    const tap = async (i) => { const p = P[i]; if (done || p.busy) return; p.busy = true; if (ok(p)) { const b = p.blocks[5 - p.left]; p.left--; swing(p, 1); C.sfx.hit(); const x0 = b.position.x; await st.tween(260, k => { b.position.x = x0 + (i ? 1 : -1) * 3 * k; b.rotation.z += .2; }); p.g.remove(b); p.blocks.slice(5 - p.left).forEach(o => o.position.y -= .29); p.d.position.y -= .29; tg.set(i, '🔨 ' + (5 - p.left)); }
      else { p.miss++; swing(p, 0); C.tone(160, 0, .15, 'sine', .1); await st.tween(400, k => { p.g.rotation.z = Math.sin(k * Math.PI * 4) * .08 * (1 - k); }); if (p.miss >= 2) { p.miss = 0; if (p.left < 5) { p.left++; const b = blk(5 - p.left); p.g.add(b); p.blocks[5 - p.left] = b; p.blocks.slice(5 - p.left).forEach((o, k) => o.position.y = .14 + k * .29); p.d.position.y = p.left * .29 + .05; } tg.set(i, '😵'); act(p.mon, 'fall', 1); } }
      tg.place(); p.busy = false; };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { p.ph += dt * (3 + (5 - p.left) * .5); needles[i].style.left = (val(p) * 100) + '%'; if (p.cpu && !p.busy && Math.random() < dt * 4 && (ok(p) || Math.random() < G.FZ_P(p.cpu, .12))) tap(i); }); const w = P.findIndex(p => p.left <= 0); if (w >= 0) { P[w].pts = 1; return true; } return t > 40; });
    done = true; off(); box.remove(); if (!P.some(p => p.pts)) { P[0].pts = 5 - P[0].left; P[1].pts = 5 - P[1].left; } const w = P[0].pts >= P[1].pts ? 0 : 1; act(P[w].mon, 'cheer', 2); await sleep(1200); tg.rm(); return end(F, P); } };

// ===================== SOLO: escena para uno =====================
const soloScene = async (S0, sky, ground) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); if (!look3(st, sc, -7) && !/2a1a4a/.test(sky[0])) backdrop(sc, -7); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon); return { sc, mon }; };
const soloTap = (S0, fn) => X().pads(S0.pl, 'tap', fn);

// SOLO 1) Shateki: tiro al blanco del festival
// 2026-12-19 premium: puesto de madera con lona a rayas y terciopelo, repisas de laca, pistola de corcho que apunta, corcho que vuela y premios que se caen
SOLO.shateki = { n: 'Shateki del Festival', e: '🎯', d: 'Los premios pasan por el estante. Toca cuando uno esté dentro de la mira para tumbarlo con el corcho. 20 segundos.', how: () => '👆 Toca con el premio en la mira',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, SP = G.FZ_SP; const { sc, mon } = await soloScene(S0, ['#2a1a4a', '#5a2a5a', '#ff9a6b'], 0x8a8478); mon.position.set(-1.6, 0, 3.2); mon.rotation.y = Math.PI * .92;
    sc.add(SP.stall()); [-3.4, 3.4].forEach(x => sc.add(lantern(x, 3.75, 1.5)));
    const lamp = new TH.PointLight(0xffc477, 1.4, 9, 1.6); lamp.position.set(0, 3.6, 2); sc.add(lamp);
    const aim = SP.reticle(); aim.position.set(0, 2.15, .7); sc.add(aim);
    const gg = new TH.Group(), gun = SP.gun(); gun.rotation.y = Math.PI; gg.add(gun); gg.position.set(1.35, 2.35, 4.7); gg.scale.setScalar(1.2); sc.add(gg); const ck0 = gun.userData.cork; let kick = 0;
    const items = []; for (let k = 0; k < 9; k++) { const s = toy3d(k); s.userData.row = k % 2; s.userData.x = -4 + k * 1.1; s.position.set(0, k % 2 ? 3.2 : 2, .1); sc.add(s); items.push(s); }
    st.look(new TH.Vector3(0, 2.2, 0), 7, 1.6); st.camP.copy(st.camT); let hits = 0, shots = 0, cool = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🎯 0'); tg.place();
    const fly = (to) => { const c = SP.cork(); c.scale.setScalar(1.4); sc.add(c); const a = gg.localToWorld(new TH.Vector3(0, .06, .95)); ck0.visible = false; kick = 1; st.tween(170, k => { c.position.lerpVectors(a, to, k); c.rotation.x += .5; }).then(() => { sc.remove(c); setTimeout(() => ck0.visible = true, 140); }); };
    const tap = () => { if (cool > 0) return; cool = .3; shots++; C.tone(520, 0, .06, 'sine', .08); C.tone(180, 0, .05, 'square', .05); const hitIt = items.find(s => s.visible && !s.userData.down && Math.abs(s.position.x) < .4 && Math.abs(s.position.y - 2.15) < .7); fly(hitIt ? hitIt.position.clone() : aim.position.clone().setZ(-.6));
      if (hitIt) { hits++; C.sfx.coin(1); st.burst(hitIt.position.clone(), ['#ffd45a', '#fff'], 14, { spd: 3 }); hitIt.userData.down = true; const y0 = hitIt.position.y; st.tween(380, k => { hitIt.rotation.x = -k * 1.6; hitIt.position.y = y0 + Math.sin(k * Math.PI) * .25 - k * .5; }).then(() => { hitIt.visible = false; setTimeout(() => { hitIt.visible = true; hitIt.userData.down = false; hitIt.rotation.x = 0; }, 2500 - 380); }); act(mon, 'cheer', .8); tg.set(0, '🎯 ' + hits); tg.place(); } };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown(); const tv = new TH.Vector3();
    await F.runLoop(st, (t, dt) => { ck.set(t); cool -= dt; items.forEach(s => { s.userData.x += dt * (s.userData.row ? -1.3 : 1.6) * (1 + t * .03); if (s.userData.x > 5) s.userData.x -= 10; if (s.userData.x < -5) s.userData.x += 10; s.position.x = s.userData.x; if (!s.userData.down) { s.position.y = s.userData.row ? 2.75 : 1.95; s.rotation.y = Math.sin(t * 2 + s.userData.x) * .15; } });
      aim.position.y = 2.15 + Math.sin(t * 1.3) * .6; aim.rotation.z = t * .6; tv.copy(aim.position); gg.lookAt(tv); kick = Math.max(0, kick - dt * 6); gun.position.z = -kick * .18; gun.rotation.x = kick * .25; lamp.intensity = 1.3 + Math.sin(t * 9) * .08; if (S0.pl[0].kind !== 'human' && Math.random() < dt * 2) tap(); return t > 20; });
    ck.rm(); off(); tg.rm(); return Math.min(1, hits / 8); } };

// premios 3D del puesto de tiro (antes emojis)
const toy3d = (k) => { const TH = T(), g = new TH.Group(), S = (c, o) => Mt(c, Object.assign({ roughness: .45 }, o || {})); const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new TH.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); g.add(o); return o; };
  switch (k % 7) {
    case 0: { const d = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: [0xc8161d, 0xd8a400, 0x1f5fbf][ri(3)], s: .14, eyes: 1, lite: true }) : G.FZ_DARUMA(.42); d.position.y = -.2; g.add(d); break; } // daruma de laca (el de los sumo)
    case 1: { const c = [0xff4d6d, 0xffd23a, 0x3cc4ff][ri(3)]; add(new TH.SphereGeometry(.15, 14, 10), S(c, { roughness: .2 }), 0, 0, 0, 0, 0, 0, 1.25, 1, 1); [-1, 1].forEach(sd => add(new TH.ConeGeometry(.11, .16, 10), S(c, { roughness: .2 }), sd * .25, 0, 0, 0, 0, sd * Math.PI / 2)); break; } // caramelo
    case 2: { const b = add(new TH.CylinderGeometry(.12, .08, .62, 14), S(0xff3b3b), 0, 0, 0, 0, 0, Math.PI / 2); add(new TH.CylinderGeometry(.125, .125, .1, 14), S(0xffffff), -.1, 0, 0, 0, 0, Math.PI / 2); add(new TH.ConeGeometry(.1, .2, 4), S(0x2b6cd6), .38, 0, 0, 0, 0, -Math.PI / 2, 1, 1, .3); add(new TH.SphereGeometry(.05, 8, 6), S(0xffffff), -.24, .05, .09); add(new TH.SphereGeometry(.025, 6, 4), S(0x111111), -.24, .05, .13); add(new TH.CylinderGeometry(.015, .015, .5, 5), S(0x8a5a32), -.32, .1, 0); break; } // koinobori
    case 3: { const c = [0x2b6cd6, 0xd7261e, 0x1f8a4a][ri(3)], w = S(0xffffff, { map: G.FZ_SP.kanjiTex('景品', '#' + c.toString(16).padStart(6, '0'), '#fff3c8', 256, 256, 90, '#ffd45a'), roughness: .35 }), pl = S(c, { roughness: .35 }), rb = S(0xffd45a, { metalness: .6, roughness: .3 }); add(new TH.BoxGeometry(.38, .3, .3), [pl, pl, pl, pl, w, pl], 0, -.05, 0); add(new TH.BoxGeometry(.4, .04, .32), pl, 0, .11, 0); add(new TH.BoxGeometry(.06, .315, .315), rb, 0, -.05, 0); add(new TH.BoxGeometry(.39, .06, .02), rb, 0, .1, .155); [-1, 1].forEach(sd => add(new TH.TorusGeometry(.06, .018, 6, 14), rb, sd * .06, .17, 0, 0, sd * .4, 0, 1, .7, 1)); break; } // caja de regalo con listón dorado
    case 4: { const w = S(0xd8b070, { roughness: .6 }); add(new TH.CylinderGeometry(.03, .03, .36, 8), w, 0, -.1, 0); add(new TH.CylinderGeometry(.1, .06, .1, 14), w, 0, .1, 0); add(new TH.CylinderGeometry(.06, .08, .08, 14), w, 0, -.3, 0); add(new TH.SphereGeometry(.13, 14, 10), S(0xd7261e, { roughness: .2 }), .12, .32, 0); break; } // kendama
    case 5: { add(new TH.SphereGeometry(.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), S(0xdff6ff, { transparent: true, opacity: .75, roughness: .05 })); add(new TH.SphereGeometry(.03, 6, 4), S(0xff4d6d), .07, .08, .13); add(new TH.CylinderGeometry(.005, .005, .22, 4), S(0x555555), 0, -.11, 0); add(new TH.BoxGeometry(.1, .2, .005), S(0xffb0c8), 0, -.3, 0); break; } // furin
    case 6: { const tx = X().canvasTex(128, 128, (c) => { for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff4d6d', '#ffffff', '#ffd23a', '#ffffff', '#3cc4ff', '#ffffff'][i]; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 64, i * 1.047, (i + 1) * 1.047 + .02); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 10, 0, 7); c.fill(); }); add(new TH.CylinderGeometry(.22, .22, .06, 24), [S(0xff8ab4), new TH.MeshStandardMaterial({ map: tx, roughness: .25 }), new TH.MeshStandardMaterial({ map: tx, roughness: .25 })], 0, .1, 0, Math.PI / 2, 0, 0); add(new TH.CylinderGeometry(.02, .02, .4, 6), S(0xffffff), 0, -.28, 0); break; } // paleta
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(1.6); return g; };
// SOLO 2) Kingyo-sukui: pescar pececitos dorados
// 2026-12-19 premium: tina con olas pintadas, peces con escamas y aletas de velo, poi de papel que se moja y bol de vidrio para los atrapados
SOLO.kingyo = { n: 'Kingyo-sukui', e: '🐠', d: 'Tu red de papel (poi) da vueltas sobre la tina. Toca cuando un pececito esté debajo. Cada intento moja el papel: tienes 6 intentos.', how: () => '👆 Toca con un pez debajo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, SP = G.FZ_SP; const { sc, mon } = await soloScene(S0, ['#141a4a', '#2a2a6a', '#6a4a8a'], 0x8a8478); mon.position.set(-1.7, 0, 3.4); mon.rotation.y = Math.PI * .9;
    sc.add(SP.tub(2.5)); const WP = G.FZ_PAIS && G.FZ_PAIS.water, water = WP ? WP(new TH.CircleGeometry(2.45, 48), { r: 2.45, deep: '#0d3c8a', shallow: '#4aa8f0', sky: '#a8b8f0', sun: '#ffe2b0' }) : mesh(new TH.CircleGeometry(2.45, 48), Mt(0x9fd8ff, { roughness: .05, transparent: true, opacity: .55 })); water.rotation.x = -Math.PI / 2; water.position.y = .62; if (water.material) { water.material.transparent = true; water.material.opacity = Math.min(water.material.opacity ?? 1, .78); } sc.add(water);
    const lamp = new TH.PointLight(0xffd8a0, 1.2, 10, 1.5); lamp.position.set(0, 3.2, 1); sc.add(lamp);
    const bw = SP.bowl(); bw.scale.setScalar(1.15); bw.position.set(1.7, 0, 3.0); sc.add(bw); const inBowl = [];
    const fish = []; for (let k = 0; k < 7; k++) { const f = SP.fish(k); f.scale.setScalar(1.6); f.position.y = .48; sc.add(f); fish.push({ f, a: rnd(0, 6), r: rnd(.4, 2), s: rnd(.5, 1.1) * (Math.random() < .5 ? 1 : -1), on: true }); }
    const poi = SP.poi(); poi.position.y = .72; sc.add(poi); let dip = 0;
    st.look(new TH.Vector3(0, .5, .4), 6.5, 5.5); st.camP.copy(st.camT); let tries = 6, got = 0, busy = false; const tg = F.tags(st, [mon], 'sm'); tg.set(0, `🐠 0 · ${'📄'.repeat(tries)}`); tg.place();
    const tap = async () => { if (busy || tries <= 0) return; busy = true; tries--; dip = 1; poi.userData.wet((6 - tries) / 6); const c = fish.find(o => o.on && Math.hypot(o.f.position.x - poi.position.x, o.f.position.z - poi.position.z) < .5);
      if (c) { c.on = false; got++; C.sfx.coin(2); act(mon, 'cheer', .8); st.burst(c.f.position.clone().setY(.7), ['#9fd8ff', '#fff'], 12, { spd: 2.5 }); const p0 = c.f.position.clone(), p1 = bw.position.clone().add(new TH.Vector3(rnd(-.2, .2), .5, rnd(-.2, .2))); await st.tween(520, k => { c.f.position.set(p0.x + (p1.x - p0.x) * k, .7 + Math.sin(k * Math.PI) * 1.6 + (p1.y - .7) * k, p0.z + (p1.z - p0.z) * k); c.f.rotation.z = k * 6; }); c.f.rotation.z = 0; c.f.scale.setScalar(.9); inBowl.push({ f: c.f, a: rnd(0, 6) }); st.burst(p1.clone().setY(.75), ['#9fd8ff', '#fff'], 8, { spd: 1.5 }); }
      else { C.sfx.lose(); st.burst(poi.position.clone(), ['#9fd8ff', '#fff'], 10, { spd: 2 }); }
      tg.set(0, `🐠 ${got} · ${'📄'.repeat(tries)}`); tg.place(); busy = false; };
    const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { fish.forEach(o => { if (!o.on) return; o.a += o.s * dt; o.f.position.set(Math.cos(o.a) * o.r, .48 + Math.sin(t * 2 + o.a) * .03, Math.sin(o.a) * o.r); const vx = -Math.sin(o.a) * o.s, vz = Math.cos(o.a) * o.s; o.f.rotation.y = -Math.atan2(vz, vx); if (o.f.userData.tail) o.f.userData.tail.rotation.y = Math.sin(t * 12 + o.a * 5) * .5; });
      inBowl.forEach((o, i) => { o.a += dt * (1 + i * .2); o.f.position.set(bw.position.x + Math.cos(o.a) * .25, .48, bw.position.z + Math.sin(o.a) * .25); o.f.rotation.y = -o.a - Math.PI / 2; if (o.f.userData.tail) o.f.userData.tail.rotation.y = Math.sin(t * 10 + i) * .45; });
      dip = Math.max(0, dip - dt * 3); poi.position.set(Math.cos(t * .9) * 1.4, .72 - Math.sin(dip * Math.PI) * .22, Math.sin(t * 1.3) * 1.4); poi.rotation.set(Math.sin(dip * Math.PI) * .35, -t * .9 * .3, 0); if (S0.pl[0].kind !== 'human' && Math.random() < dt * 1.2) tap(); return tries <= 0 && !busy || t > 40; });
    off(); tg.rm(); return Math.min(1, got / 4); } };

// SOLO 3) Takoyaki: voltear a tiempo
// 2026-12-19 premium: plancha de hierro con huecos de verdad sobre fuego, masa con trocitos que se dora, pico de bambú y barquita con salsa, mayonesa, aonori y katsuobushi
SOLO.takoyaki = { n: 'Takoyaki al Punto', e: '🐙', d: 'La luz recorre las bolitas de takoyaki. Toca para voltear la que está iluminada: dorada da punto, cruda no sirve y quemada resta. 20 segundos.', how: () => '👆 Voltea las doradas',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, SP = G.FZ_SP; const { sc, mon } = await soloScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x8a8478); mon.position.set(-.2, 0, -3.4); mon.rotation.y = 0; mon.scale.multiplyScalar(1.15);
    const POS = []; for (let k = 0; k < 9; k++) POS.push([-1.2 + (k % 3) * 1.2, -1.2 + Math.floor(k / 3) * 1.2]);
    const plate = SP.plate(POS); plate.position.y = 1.05; sc.add(plate); const fire = new TH.PointLight(0xff8a3a, 1.2, 4, 2); fire.position.set(0, .5, 2.6); sc.add(fire);
    const balls = []; for (let k = 0; k < 9; k++) { const b = SP.ball(); b.position.set(POS[k][0], 1.02, POS[k][1]); b.scale.setScalar(.92); b.rotation.y = Math.random() * 6; sc.add(b); balls.push({ b, h: rnd(0, .4), r: rnd(.12, .2) }); }
    const hl = new TH.Mesh(new TH.RingGeometry(.5, .56, 40), new TH.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .9, blending: TH.AdditiveBlending, depthWrite: false })); hl.rotation.x = -Math.PI / 2; sc.add(hl);
    const pk = SP.pick(); pk.rotation.z = -.5; sc.add(pk); let poke = 0;
    const stand = mesh(new TH.BoxGeometry(2.6, .9, 1.3), Mt(0xffffff, { map: SP.woodTex('#8a5630', '#5a3418'), roughness: .7 })); stand.position.set(0, .45, 3.15); sc.add(stand); const bt = SP.boat(); bt.position.set(0, .9, 3.15); sc.add(bt); const done = [];
    st.look(new TH.Vector3(0, 1, .4), 6.4, 5.5); st.camP.copy(st.camT); let pts = 0, cur = 0, ct = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🐙 0'); tg.place();
    const serve = () => { if (done.length >= 12) return; const n = done.length, tk = SP.topping(); tk.scale.setScalar(.48); const to = new TH.Vector3(-.85 + (n % 6) * .34, 1.12, 3.0 + Math.floor(n / 6) * .32), fr = balls[cur].b.position.clone(); sc.add(tk); done.push(tk); st.tween(420, k => tk.position.set(fr.x + (to.x - fr.x) * k, fr.y + (to.y - fr.y) * k + Math.sin(k * Math.PI) * 1.1, fr.z + (to.z - fr.z) * k)); };
    const tap = () => { const o = balls[cur]; poke = 1; if (o.h >= .45 && o.h < .8) { pts++; C.sfx.coin(1); act(mon, 'cheer', .6); st.burst(o.b.position.clone().setY(1.5), ['#ffd45a', '#fff'], 10, { spd: 2 }); serve(); } else if (o.h >= .8) { pts = Math.max(0, pts - 1); C.sfx.lose(); st.burst(o.b.position.clone().setY(1.5), ['#555', '#222'], 10, { spd: 1.5 }); } else C.tone(200, 0, .08, 'sine', .06); const b0 = o.b.rotation.x; st.tween(250, k => o.b.rotation.x = b0 + Math.PI * k); o.h = 0; tg.set(0, '🐙 ' + pts); tg.place(); };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); balls.forEach(o => { o.h = Math.min(1.2, o.h + o.r * dt); SP.cook(o.b, o.h); }); ct += dt; if (ct > .42) { ct = 0; cur = (cur + 1) % 9; } const bp = balls[cur].b.position; hl.position.set(bp.x, 1.1, bp.z); hl.material.opacity = .65 + Math.sin(t * 14) * .3;
      poke = Math.max(0, poke - dt * 5); pk.position.lerp(new TH.Vector3(bp.x + .35, 1.25 + .35 * (1 - poke), bp.z + .2), .35); done.forEach(d => d.userData.tick && d.userData.tick(t)); fire.intensity = 1.1 + Math.sin(t * 17) * .15; if (plate.userData.flame) plate.userData.flame.material.opacity = .6 + Math.sin(t * 23) * .15;
      if (S0.pl[0].kind !== 'human' && balls[cur].h >= .5 && balls[cur].h < .78 && Math.random() < dt * 6) tap(); return t > 20; });
    ck.rm(); off(); tg.rm(); return Math.min(1, pts / 10); } };

// SOLO 4) Torre de kakigōri
// 2026-12-19 premium: copa de vidrio tallado, raspadora de hierro con manivela, capas de hielo esponjoso con jarabe que escurre, trozo cortado que cae y bandera 氷
SOLO.kakigori = { n: 'Torre de Kakigōri', e: '🍧', d: 'Un bloque de hielo raspado va y viene. Toca para soltarlo encima de la torre: lo que sobresale se cae. ¡Haz la torre más alta!', how: () => '👆 Toca para soltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, SP = G.FZ_SP; const { sc, mon } = await soloScene(S0, ['#a8e6ff', '#d8f4ff', '#fffaf0'], 0x8fbf6a); mon.position.set(2.4, 0, 1.5); mon.rotation.y = -Math.PI / 4;
    let w = 1.8, x = 0, lvl = 0, mov = null, dirn = 1, done = false; const H = .38, B0 = 1.0;
    const gb = SP.glassBowl(); sc.add(gb); const mc = SP.machine(); mc.position.set(-4.1, 0, -1.3); mc.rotation.y = .5; sc.add(mc); const fl = SP.flag(); fl.position.set(3.4, 0, -1.6); fl.rotation.y = -.3; sc.add(fl); let top = { x: 0, w };
    const geoB = new TH.BoxGeometry(1, H, 1.2), bits = [];
    const spawn = () => { const m = new TH.Mesh(geoB, SP.iceMat(lvl)); m.scale.x = w; m.castShadow = true; m.receiveShadow = true; m.position.set(-3, B0 + H / 2 + lvl * H, 0); sc.add(m); mov = m; x = -3; dirn = 1; };
    const chunk = (cx, cw, y, mat) => { if (cw < .03) return; const c = new TH.Mesh(geoB, mat); c.scale.x = cw; c.position.set(cx, y, 0); sc.add(c); bits.push(c); const sgn = Math.sign(cx - top.x) || 1, y0 = y; st.tween(700, k => { c.position.y = y0 - k * k * 3.2; c.position.x = cx + sgn * k * .8; c.rotation.z = -sgn * k * 1.6; }).then(() => { sc.remove(c); }); st.burst(new TH.Vector3(cx, y, .3), ['#ffffff', '#e8f6ff'], 8, { spd: 1.6 }); };
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🍧 0'); tg.place(); spawn();
    const tap = () => { if (!mov || done) return; const L = Math.max(x - w / 2, top.x - top.w / 2), R = Math.min(x + w / 2, top.x + top.w / 2); if (R - L < .08) { done = true; C.sfx.lose(); const m = mov; st.tween(500, k => { m.position.y -= .1; m.rotation.z += .05; }); return; }
      const ol = x - w / 2, or = x + w / 2, y = mov.position.y, mat = mov.material; if (L - ol > .03) chunk((ol + L) / 2, L - ol, y, mat); if (or - R > .03) chunk((R + or) / 2, or - R, y, mat);
      w = R - L; const cx = (L + R) / 2; mov.scale.x = w; mov.position.x = cx; top = { x: cx, w }; lvl++; C.sfx.hit(); st.burst(new TH.Vector3(cx, y + H / 2, .4), ['#ffffff', SYR3[lvl % 5]], 12, { spd: 2 }); act(mon, 'jump', .6); tg.set(0, '🍧 ' + lvl); tg.place(); st.look(new TH.Vector3(0, B0 + .5 + lvl * H * .8, 0), 6.5 + lvl * .12, 2.5); if (lvl >= 12) { done = true; return; } spawn(); };
    st.look(new TH.Vector3(0, B0 + .5, 0), 6.5, 2.5); st.camP.copy(st.camT); const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { fl.userData.tick(t); if (mov && !done) { mc.userData.crank.rotation.y += dt * 6; x += dirn * dt * (2.2 + lvl * .22); if (x > 3) dirn = -1; if (x < -3) dirn = 1; mov.position.x = x; if (S0.pl[0].kind !== 'human' && Math.abs(x - top.x) < .15 + Math.random() * .2 && Math.random() < dt * 10) tap(); } return done || t > 45; });
    off(); await sleep(900); tg.rm(); bits.forEach(b => sc.remove(b)); return Math.min(1, lvl / 9); } };
const SYR3 = ['#ff3a64', '#2fb4ff', '#ffd23a', '#5cd65a', '#b57bff'];

// SOLO 5) Yabusame: tiro con arco a caballo
SOLO.yabusame = { n: 'Yabusame', e: '🏹', d: 'Corres por la pista junto a los blancos de madera. Toca cuando un blanco quede frente a ti para disparar la flecha. Son 8 blancos.', how: () => '👆 Toca frente al blanco',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#bfe3ff', '#e6f4ff', '#fff8e6'], 0x8fbf6a);
    const track = mesh(new TH.BoxGeometry(2, .04, 200), Mt(0xc9a26b)); track.position.set(0, .02, -95); sc.add(track); for (let z = 0; z > -190; z -= 6) { const pine = G.FZ_PARTS.pine(.9); pine.position.set(-4, 0, z); sc.add(pine); }
    const tgs = []; for (let k = 0; k < 8; k++) { const g = new TH.Group(); g.position.set(2.6, 0, -14 - k * 20); const post = mesh(new TH.BoxGeometry(.12, 1.6, .12), Mt(0x6b4423)); post.position.y = .8; g.add(post); const bd = mesh(new TH.BoxGeometry(.06, .9, .9), Mt(0xfaf6ee)); bd.position.y = 1.9; g.add(bd); const eye = mesh(new TH.CylinderGeometry(.22, .22, .08, 16), Mt(0xd7261e)); eye.rotation.z = Math.PI / 2; eye.position.set(-.04, 1.9, 0); g.add(eye); sc.add(g); tgs.push({ g, bd, hit: false, done: false }); }
    let hits = 0, z = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🏹 0'); tg.place();
    const tap = () => { const o = tgs.find(o => !o.done && Math.abs(o.g.position.z - z) < 1.3); C.tone(700, 0, .05, 'sine', .06); if (o) { o.done = true; o.hit = true; hits++; C.sfx.hit(); st.burst(o.g.position.clone().setY(1.9), ['#fff', '#ffd45a'], 14, { spd: 3 }); st.tween(300, k => o.bd.rotation.z = -k * 1.2); tg.set(0, '🏹 ' + hits); tg.place(); } };
    const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { z -= dt * 9; mon.position.set(0, 0, z); mon.rotation.y = Math.PI; st.look(new TH.Vector3(.8, 1, z - 3), 6, 2.6, -1); st.camP.copy(st.camT); tgs.forEach(o => { if (!o.done && o.g.position.z > z + 1.5) o.done = true; if (S0.pl[0].kind !== 'human' && !o.done && Math.abs(o.g.position.z - z) < .6 && Math.random() < .6) tap(); }); return z < -175; });
    off(); tg.rm(); return Math.min(1, hits / 7); } };

// ===================== PARA TODOS: Carrera en las nubes de Raijin =====================
MINI.nubes = { n: 'Nubes de Raijin', e: '☁️', d: 'Cada quien vuela en su nube. Muévete a los lados para atrapar los rayitos ⚡ y esquiva los nubarrones oscuros, que te paralizan un momento. 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#6fb6ff', '#bfe3ff', '#fff4e0'); st.setScene(sc); const n = S0.pl.length, LW = 3.4;
    for (let k = 0; k < 30; k++) { const c = mesh(new TH.SphereGeometry(rnd(1, 2.4), 12, 10), Mt(0xffffff, { roughness: 1 })); c.scale.y = .45; c.position.set(rnd(-20, 20), rnd(-6, -3), rnd(-60, 5)); sc.add(c); }
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const cx = F.laneX(i, n, LW); g.position.set(cx, 0, 2); sc.add(g); const cl = new TH.Group(); for (let k = 0; k < 5; k++) { const b = mesh(new TH.SphereGeometry(.45 + Math.random() * .2, 12, 10), Mt(0xffffff)); b.position.set((k - 2) * .35, 0, (k % 2) * .25); cl.add(b); } g.add(cl);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.y = .35; mon.rotation.y = Math.PI; g.add(mon); P.push({ g, cl, mon, cx, lane: 1, x: 0, pts: 0, stun: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }
    const objs = []; const spawn = (z) => P.forEach((p, i) => { const bad = Math.random() < .3, lane = ri(3); const o = bad ? mesh(new TH.SphereGeometry(.5, 10, 8), Mt(0x45405a, { roughness: 1 })) : C.emojiSprite('⚡', .7); o.position.set(p.cx + (lane - 1) * 1, .8, z); sc.add(o); objs.push({ o, i, lane, bad, on: true }); });
    for (let z = -6; z > -60; z -= 4) spawn(z);
    G.FZ_FIT(st, new TH.Vector3(0, .5, -2), 6 + n * 1.6, 4.5, (n - 1) / 2 * LW + 1.2, 2); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const off = F.pads2(S0.pl, (i, s) => { const p = P[i]; if (p.stun > 0) return; p.lane = Math.max(0, Math.min(2, p.lane + (s ? 1 : -1))); C.tone(600 + s * 100, 0, .04, 'sine', .04); });
    const ck = F.clock(25); await C.countdown(); let next = -60;
    await F.runLoop(st, (t, dt) => { ck.set(t); const v = 8 + t * .25; objs.forEach(ob => { ob.o.position.z += v * dt; if (ob.o.position.z > 6) { sc.remove(ob.o); ob.on = false; } }); next += v * dt; if (next > -56) { spawn(-60); next = -60; }
      P.forEach((p, i) => { p.stun -= dt; p.x += ((p.lane - 1) - p.x) * Math.min(1, dt * 10); p.g.position.x = p.cx + p.x; p.g.position.y = Math.sin(t * 3 + i) * .12; p.cl.rotation.z = (p.lane - 1 - p.x) * -.4; p.mon.rotation.z = p.stun > 0 ? Math.sin(t * 30) * .2 : 0;
        if (p.cpu && Math.random() < dt * 3) { const ahead = objs.filter(o => o.on && o.i === i && o.o.position.z > -8 && o.o.position.z < 1); const good = ahead.find(o => !o.bad), bad = ahead.find(o => o.bad && o.lane === p.lane); const want = good ? good.lane : bad ? (p.lane + 1 + ri(2)) % 3 : p.lane; if (want !== p.lane) p.lane += want > p.lane ? 1 : -1; } });
      objs.forEach(ob => { if (!ob.on) return; const p = P[ob.i]; if (Math.abs(ob.o.position.z - 2) < .5 && ob.lane === p.lane) { ob.on = false; sc.remove(ob.o); if (ob.bad) { p.stun = 1; p.pts = Math.max(0, p.pts - 1); C.tone(120, 0, .2, 'sine', .1); act(p.mon, 'fall', 1); } else { p.pts++; C.sfx.coin(1); } tg.set(ob.i, '⚡ ' + p.pts); tg.place(); } }); return t > 25; });
    ck.rm(); off(); await sleep(600); tg.rm(); return F.rankBy(n, i => P[i].pts); } };
const NAMES = { daruma: '¡Infla-ruma!', arbol: 'Trepa-Daruma', matcha: 'Matcha Express', buda: 'Un, Dos, ¡Buda!', pesca: '¡Pica, Koi!', taiko: 'Don-Don Taiko', caballitos: 'Galope Loco', linternas: 'Lluvia de Luces', sumo: '¡Hakkeyoi! Gran Sumo', memoria: 'Farolitos Gemelos', nubes: 'Nube Veloz', bola: 'Bola Loca', carritos: 'Turbo Carritos',
  kendo: '¡MEN!', cuerda: 'Tira-Tira', mochi: 'Pum-Mochi', hane: 'Hane-Hane', karuta: 'Karuta Rayo', otoshi: 'Martillazo', shateki: 'Tiro de Feria', kingyo: 'Pesca-Pez', takoyaki: 'Taco-Volteo', kakigori: 'Torre Helada', yabusame: 'Flecha Veloz' };
setTimeout(() => [MINI, DUEL, SOLO].forEach(R => Object.keys(R).forEach(k => { if (NAMES[k]) R[k].n = NAMES[k]; })), 0);
})();
