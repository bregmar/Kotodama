// Kotodama: «Columpio del Gong» rehecho (pedido de Mario, 2026-12-17). Reemplaza a MINI.campana de fiesta-minis5.js.
// Cada quien tiene su campanario: jala la cuerda del tronco (shumoku) a tiempo. Un círculo de tu color se cierra sobre el
// tronco cuando llega atrás del todo: toca justo ahí. 4 farolitos encendidos = ¡GONG!. Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const TAU = Math.PI * 2;

// cilindro delgado que une dos puntos (cuerdas)
const linkTo = (m, a, b) => { const TH = T(), d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, Math.max(.001, l), 1); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); };
const rope = (c = 0xe8d9a8, r = .025) => { const TH = T(); return mesh(new TH.CylinderGeometry(r, r, 1, 6), Mt(c, { roughness: 1 })); };

// arce japonés (momiji) de colores de otoño
const momiji = (s = 1) => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(.12 * s, .2 * s, 1.6 * s, 7), Mt(0x6b3a1f), 0, .8 * s, 0));
  const cs = [0xe5391f, 0xf26b1d, 0xf7b32b, 0xd62a4e]; for (let k = 0; k < 5; k++) { const b = mesh(new TH.IcosahedronGeometry(rnd(.65, .95) * s, 0), Mt(cs[k % 4], { flatShading: true, roughness: .8 })); b.position.set(rnd(-.7, .7) * s, rnd(1.8, 2.6) * s, rnd(-.5, .5) * s); g.add(b); } return g; };
// farolito de papel (chōchin)
const chochin = (c = 0xd8342a) => { const TH = T(), g = new TH.Group(); const b = mesh(new TH.SphereGeometry(.17, 14, 10), new TH.MeshStandardMaterial({ color: c, roughness: .7, emissive: 0x000000 })); b.scale.y = 1.25; g.add(b);
  g.add(mesh(new TH.CylinderGeometry(.09, .09, .05, 10), Mt(0x222222), 0, .22, 0)); g.add(mesh(new TH.CylinderGeometry(.09, .09, .05, 10), Mt(0x222222), 0, -.22, 0)); g.userData.b = b; return g; };

// fondo: atardecer saturado, montañas lejanas con un volcán nevado, pagoda, salón, torii, arces rojos y faroles
const scenery = (st, sc, zb) => { const TH = T(), PT = G.FZ_PARTS;
  const sun = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd27a, transparent: true, depthWrite: false, fog: false })); sun.scale.set(34, 34, 1); sun.position.set(14, 12, -95); sc.add(sun);
  const disc = mesh(new TH.CircleGeometry(4.2, 32), new TH.MeshBasicMaterial({ color: 0xfff0c2, fog: false })); disc.position.set(14, 12, -96); sc.add(disc);
  const mc = [0x7a5aa8, 0x9068b8, 0x6c4f9c, 0x8a5fa8]; for (let k = 0; k < 7; k++) { const h = rnd(9, 16); const m = mesh(new TH.ConeGeometry(rnd(12, 18), h, 7), new TH.MeshStandardMaterial({ color: mc[k % 4], flatShading: true, roughness: 1, fog: false })); m.position.set(-60 + k * 20, h / 2 - 1, -80 - rnd(0, 10)); sc.add(m); }
  const fj = new TH.Group(); fj.position.set(-14, 0, -70); sc.add(fj); fj.add(mesh(new TH.ConeGeometry(22, 18, 24, 1, true), new TH.MeshStandardMaterial({ color: 0x5b6fb8, roughness: 1, fog: false }), 0, 9, 0)); fj.add(mesh(new TH.ConeGeometry(7.4, 6, 24), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .9, fog: false }), 0, 15.1, 0));
  // colinas verdes y arces
  for (let k = 0; k < 6; k++) { const m = mesh(new TH.SphereGeometry(rnd(8, 12), 12, 8), Mt([0x3f9b4a, 0x58b25a, 0x2f8a46][k % 3], { flatShading: true })); m.scale.y = .45; m.position.set(-30 + k * 12, 0, zb - 20 - rnd(0, 6)); sc.add(m); }
  const pg = PT.pagoda(5, 0xd02a2a, 0x33333d, 1.25); pg.position.set(-11, 0, zb - 7); sc.add(pg);
  const h = PT.hall(9, 4, 0xd02a2a); h.position.set(2, 0, zb - 5); sc.add(h);
  const to = PT.torii(1.6, 0xf04a2a); to.position.set(11, 0, zb - 4); sc.add(to);
  for (let k = 0; k < 10; k++) { const t = momiji(rnd(1.1, 1.6)); const s = k < 5 ? -1 : 1; t.position.set(s * (9 + (k % 5) * 2.6), 0, zb - 1 - rnd(0, 5) - (k % 2) * 2); sc.add(t); }
  for (let k = 0; k < 4; k++) { const p = PT.pine(rnd(1.4, 1.9)); p.position.set(-16 + k * 10.5, 0, zb - 12 - rnd(0, 3)); sc.add(p); }
  for (const x of [-7.5, 7.5]) { const l = PT.lanternStone(1.4); l.position.set(x, 0, zb + 2); sc.add(l); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa040, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.set(2.4, 2.4, 1); gl.position.set(x, 1.65, zb + 2); sc.add(gl); }
  // cuerda con farolitos colgando sobre el patio
  const garland = []; for (let k = 0; k < 13; k++) { const x = -15 + k * 2.5, y = 7.2 - Math.sin(k / 12 * Math.PI) * 1.2; const c = chochin([0xd8342a, 0xf2a02a, 0xffffff][k % 3]); c.position.set(x, y, zb + 1); c.userData.b.material.emissive.set(0x6a1a00); sc.add(c); garland.push(c); }
  // hojas de arce que caen
  const leaves = []; for (let k = 0; k < 26; k++) { const s = new TH.Mesh(new TH.CircleGeometry(rnd(.14, .22), 5), new TH.MeshStandardMaterial({ color: [0xe5391f, 0xf26b1d, 0xf7b32b, 0xc81e3a][k % 4], side: 2, roughness: .8 })); s.rotation.set(rnd(0, 6), rnd(0, 6), 0); s.position.set(rnd(-16, 16), rnd(0, 10), rnd(zb, 6)); s.userData.v = [rnd(-.4, .4), rnd(.5, 1.1), rnd(0, TAU)]; sc.add(s); leaves.push(s); }
  return (t, dt) => { leaves.forEach(s => { const v = s.userData.v; s.position.x += (v[0] + Math.sin(t * 1.3 + v[2]) * .6) * dt; s.position.y -= v[1] * dt; s.rotation.x += dt * 2.2; s.rotation.y += dt * 1.4; if (s.position.y < 0) { s.position.y = rnd(8, 11); s.position.x = rnd(-16, 16); } });
    garland.forEach((c, k) => { c.rotation.z = Math.sin(t * 1.7 + k) * .08; }); };
};

// anillo de «toca ahora» (se encoge hasta cerrarse sobre el tronco)
const ringTex = (c) => X().canvasTex(256, 256, (g) => { g.lineWidth = 22; g.strokeStyle = '#fff'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = 12; g.strokeStyle = c; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); });
const labelSprite = (txt, c = '#ffd23a', w = 512, sz = 96) => { const TH = T(), t = X().canvasTex(w, 160, (g) => { g.font = `900 ${sz}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#3b1a00'; g.strokeText(txt, w / 2, 84); g.fillStyle = c; g.fillText(txt, w / 2, 84); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 10; s.scale.set(w / 160 * .5, .5, 1); return s; };
const pop = (st, at, txt, color) => { const s = labelSprite(txt, color, 768, 88); s.scale.multiplyScalar(1.3); s.position.copy(at); st.s.add(s); const t0 = performance.now(); st.fx.push({ obj: s, upd: (now, dt) => { const k = (now - t0) / 1000; s.position.y += dt * 1.1; s.material.opacity = k < .65 ? 1 : 1 - (k - .65) / .35; return k < 1; } }); };

MINI.campana = { n: 'Columpio del Gong', e: '🔔',
  d: 'Cada quien tiene su campana. Tu personaje jala la cuerda del tronco 🪵 y el tronco se mece. Un círculo de tu color se va cerrando: ¡toca justo cuando se cierre sobre el tronco! Cada buen jalón enciende un farolito 🏮 y el tronco se mece más fuerte. Con los 4 encendidos… ¡GONG! 🔔 Si tocas a destiempo se apaga uno. Cada gong hace el columpio más rápido y cambiante. Gana quien haga más gongs en 30 segundos.',
  how: () => '👆 Toca cuando el círculo se cierre',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ff6a4d', '#ffae6b', '#ffe6bf'); st.setScene(sc); const n = S0.pl.length, D = 30;
    sc.fog = new TH.Fog(0xffb27a, 45, 160);
    const two = st.portrait && n > 2; // en vertical con 3-4: dos filas y la de atrás sobre una terraza alta (así nadie tapa a nadie)
    const W = 3.9, ZB = two ? -4.8 : 0, YB = two ? 3.1 : 0;
    // suelo de piedra con borde de musgo
    G.FZM5.stoneFloor(sc); const moss = mesh(new TH.PlaneGeometry(80, 18), Mt(0x5aa64a, { roughness: 1 })); moss.rotation.x = -Math.PI / 2; moss.position.set(0, .01, ZB - 14); sc.add(moss);
    const tick = scenery(st, sc, ZB - 3);
    if (two) { const tr = mesh(new TH.BoxGeometry(9.4, YB, 3), Mt(0xa89f8c, { roughness: 1 }), 0, YB / 2, ZB - .2); sc.add(tr); const lip = mesh(new TH.BoxGeometry(9.6, .18, 3.2), Mt(0x8c8372), 0, YB, ZB - .2); sc.add(lip);
      for (let k = 0; k < 4; k++) { const s = mesh(new TH.BoxGeometry(2.2, YB * (k + 1) / 5, .5), Mt(0xbdb4a2), 0, YB * (k + 1) / 10, ZB + 1.55 + (3 - k) * .5); sc.add(s); } // escalones al centro
      for (const x of [-4.9, 4.9]) { const l = G.FZ_PARTS.lanternStone(1); l.position.set(x, YB, ZB - .2); sc.add(l); } }
    const wood = Mt(0xa8322a, { roughness: .55 }), dark = Mt(0x2b2b33), gold = Mt(0xd4af37, { metalness: .7, roughness: .3 }), bronze = Mt(0x4f6a4a, { metalness: .6, roughness: .38 });
    const PX = -1.05, PY = 3.35, L = 1.25, HL = .5, AC = .42; // pivote del tronco, largo de cuerdas, medio tronco, ángulo donde toca la campana
    const pos = (i) => { if (!two) return [F.laneX(i, n, W), 0, 0]; const back = i >= 2; const m = back ? n - 2 : 2, k = back ? i - 2 : i; return [F.laneX(k, m, W), back ? YB : 0, back ? ZB : 1.3]; };
    const P = [];
    for (let i = 0; i < n; i++) { const [x, y, z] = pos(i), g = new TH.Group(); g.position.set(x, y, z); sc.add(g); const pc = col(i);
      // plataforma de piedra con borde del color del jugador
      g.add(mesh(new TH.BoxGeometry(3.5, .22, 2.4), Mt(0xd9d1c0, { roughness: .95 }), -.1, .11, .2)); const edge = mesh(new TH.BoxGeometry(3.56, .08, 2.46), Mt(pc, { emissive: pc, emissiveIntensity: .25 }), -.1, .24, .2); g.add(edge);
      // campanario: postes rojos atrás, vigas y techo
      for (const px of [-1.55, 1.25]) { g.add(mesh(new TH.CylinderGeometry(.11, .13, 3.6, 10), wood, px, 1.9, -.65)); g.add(mesh(new TH.BoxGeometry(.34, .22, .34), dark, px, .33, -.65)); g.add(mesh(new TH.BoxGeometry(.18, .18, .95), wood, px, PY + .05, -.2)); }
      g.add(mesh(new TH.BoxGeometry(3.3, .22, .24), wood, -.15, PY + .05, .22)); g.add(mesh(new TH.BoxGeometry(3.3, .22, .24), wood, -.15, PY + .05, -.65));
      if (!two) { const rf = G.FZ_PARTS.roof(3.9, 2.1, 1.0, 0x3d8a78); rf.position.set(-.15, PY + .2, -.2); g.add(rf); g.add(mesh(new TH.SphereGeometry(.13, 10, 8), gold, -.15, PY + 1.25, -.2)); }
      else { // vista de arriba: sin techo (taparía el tronco); viga curva tipo torii con cuerda sagrada
        const kb = mesh(new TH.BoxGeometry(3.7, .2, .5), Mt(0x30303a), -.15, PY + .32, -.2); g.add(kb); for (const s2 of [-1, 1]) { const tip = mesh(new TH.BoxGeometry(.5, .2, .5), Mt(0x30303a), -.15 + s2 * 1.95, PY + .42, -.2); tip.rotation.z = s2 * .3; g.add(tip); }
        const sh = mesh(new TH.CylinderGeometry(.07, .07, 3.2, 8), Mt(0xf3e1b0, { roughness: 1 }), -.15, PY + .12, .36); sh.rotation.z = Math.PI / 2; g.add(sh); }
      // 4 farolitos en la viga de enfrente = fuerza del columpio
      const lamps = []; for (let k = 0; k < 4; k++) { const c = chochin(pc); c.userData.pc = pc; c.position.set(-1.45 + k * .48, PY - .36, .32); g.add(c); g.add(mesh(new TH.CylinderGeometry(.012, .012, .2, 4), Mt(0x222222), -1.45 + k * .48, PY - .1, .32)); lamps.push(c); }
      // campana de bronce
      const bell = new TH.Group(); bell.position.set(.62, PY - .05, 0); g.add(bell);
      bell.add(mesh(new TH.CylinderGeometry(.04, .04, .3, 6), Mt(0x222222), 0, -.05, 0)); bell.add(mesh(new TH.TorusGeometry(.12, .045, 6, 12), bronze, 0, -.2, 0));
      bell.add(mesh(new TH.SphereGeometry(.46, 20, 10, 0, TAU, 0, Math.PI / 2), bronze, 0, -.6, 0)); bell.add(mesh(new TH.CylinderGeometry(.46, .56, 1.25, 24, 1, true), Mt(0x4f6a4a, { metalness: .6, roughness: .38, side: 2 }), 0, -1.22, 0));
      for (let k = 0; k < 3; k++) { const rr = mesh(new TH.TorusGeometry(.48 + k * .035, .025, 4, 24), gold, 0, -.75 - k * .42, 0); rr.rotation.x = Math.PI / 2; bell.add(rr); }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const a = -.9 + c * .6; bell.add(mesh(new TH.SphereGeometry(.035, 6, 4), gold, Math.sin(a) * .47, -.72 - r * .14, Math.cos(a) * .47)); } // botoncitos (chi)
      const boss = mesh(new TH.CylinderGeometry(.14, .14, .08, 16), gold, -.53, -1.2, 0); boss.rotation.z = Math.PI / 2; bell.add(boss); // donde pega el tronco
      const bglow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); bglow.scale.set(3, 3, 1); bglow.position.set(0, -1.1, .2); bell.add(bglow);
      // tronco (shumoku) colgado de 2 cuerdas paralelas: se columpia sin girar
      const log = new TH.Group(); g.add(log); const lm = mesh(new TH.CylinderGeometry(.17, .17, HL * 2, 14), Mt(0xc89456, { roughness: .8 })); lm.rotation.z = Math.PI / 2; log.add(lm);
      for (const s of [-1, 1]) { const cp = mesh(new TH.CylinderGeometry(.18, .18, .06, 14), Mt(pc, { emissive: pc, emissiveIntensity: .3 }), s * HL, 0, 0); cp.rotation.z = Math.PI / 2; log.add(cp); }
      const ra = rope(), rb = rope(), pull = rope(0xf3e1b0, .03); g.add(ra, rb, pull); for (const s of [-1, 1]) g.add(mesh(new TH.TorusGeometry(.06, .02, 4, 8), dark, PX + s * .38, PY - .06, 0));
      // anillo que se cierra (en la posición de atrás del todo) y letrero ¡AHORA!
      const ring = new TH.Sprite(new TH.SpriteMaterial({ map: ringTex(C.COLS[i]), transparent: true, depthWrite: false, depthTest: false })); ring.renderOrder = 9; g.add(ring);
      const tgt = new TH.Sprite(new TH.SpriteMaterial({ map: ringTex('#ffffff'), transparent: true, opacity: .45, depthWrite: false, depthTest: false })); tgt.renderOrder = 8; g.add(tgt);
      const now = labelSprite('¡AHORA!', '#ffe14a', 512, 92); now.visible = false; g.add(now);
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(-1.25, .24, 1.05); g.add(mon);
      g.userData.tagY = PY + 1.7;
      P.push({ g, bell, bglow, log, ra, rb, pull, ring, tgt, now, lamps, mon, edge, pw: 0, A: .1, th: rnd(.6, 1.6), om: 3.5, win: .6, pushed: false, idle: 0, armed: false, ring2: 0, cool: 0, gongs: 0, flash: 0, cpu: G.FZ_CPU(S0.pl[i]), skill: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'g', rnd(.62, .82)), err: 0 }); }
    // cámara: todos completos y de frente
    if (two) st.look(new TH.Vector3(0, 3.6, ZB * .38), 11.4, 7.6); else { const cv = F.camFor(st, n, W, 6); st.look(new TH.Vector3(-.2, 2.1, 0), cv.d * .92, cv.h * .62); }
    st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.g), 'sm'); P.forEach((p, i) => tg.set(i, '🔔 0'));
    const AMP = (pw) => .1 + pw * .075; // amplitud por farolitos (4 = llega a la campana)
    const lit = (p) => p.lamps.forEach((c, k) => { const on = k < p.pw, mt = c.userData.b.material; mt.color.set(on ? c.userData.pc : 0x6a625a); mt.emissive.set(on ? c.userData.pc : 0x000000); mt.emissiveIntensity = on ? .75 : 0; c.scale.setScalar(on ? 1.15 : .85); });
    const logAt = (p, a) => new TH.Vector3(PX + L * Math.sin(a), PY - L * Math.cos(a), 0);
    const phaseTo = (p) => { const m = ((p.th % TAU) + TAU) % TAU; return Math.min(m, TAU - m); }; // distancia (fase) al punto de atrás
    const tap = (i) => { const p = P[i]; if (p.cool > 0 || !st._fzGo || p.armed) return; p.cool = .18; const d = phaseTo(p);
      if (d < p.win && !p.pushed) { p.pushed = true; p.idle = 0; const perf = d < p.win * .38; p.pw = Math.min(4, p.pw + (perf ? 2 : 1)); lit(p);
        C.tone(perf ? 660 : 440, 0, .14, 'triangle', .06, perf ? 880 : 560); act(p.mon, 'jump', .7); p.mon.userData.lean = .3;
        const at = logAt(p, -p.A).add(p.g.position); st.burst(at, perf ? ['#ffd23a', '#fff'] : [C.COLS[i], '#fff'], perf ? 16 : 8, { spd: perf ? 2.4 : 1.5, size: .3 });
        pop(st, at.clone().add(new TH.Vector3(0, .7, .3)), perf ? '¡PERFECTO!' : '¡Bien!', perf ? '#ffd23a' : '#bff'); if (p.pw >= 4) p.armed = true; }
      else { p.pw = Math.max(0, p.pw - 1); lit(p); p.cool = .4; C.tone(150, 0, .18, 'sine', .07, 100); act(p.mon, 'fall', .8); pop(st, p.g.position.clone().add(new TH.Vector3(-1.2, 2.2, .6)), '¡Uy!', '#ff9a9a'); } };
    const gong = (p, i) => { p.gongs++; p.ring2 = 1; p.armed = false; const f = 82 * (1 + i * .07); C.tone(f, 0, 3.4, 'sine', .22); C.tone(f * 2.76, 0, 2.2, 'sine', .07); C.tone(f * 5.4, 0, 1.1, 'sine', .03); C.tone(f * 1.5, .02, 2.6, 'triangle', .05);
      const at = p.bell.getWorldPosition(new TH.Vector3()).add(new TH.Vector3(-.5, -1.2, .3)); st.burst(at, ['#ffd23a', '#fff', C.COLS[i]], 34, { spd: 4.5, size: .5 });
      // onda de sonido que se expande
      const wv = mesh(new TH.RingGeometry(.5, .62, 40), new TH.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, depthWrite: false, side: 2 })); wv.position.copy(at); st.s.add(wv); const t0 = performance.now();
      st.fx.push({ obj: wv, upd: (now2) => { const k = (now2 - t0) / 900; wv.scale.setScalar(1 + k * 5); wv.material.opacity = 1 - k; wv.quaternion.copy(st.cam.quaternion); return k < 1; } });
      pop(st, p.g.position.clone().add(new TH.Vector3(.4, PY + 1.2, .4)), '¡GONG!', '#ffd23a'); tg.set(i, '🔔 ' + p.gongs); act(p.mon, 'cheer', 1.3);
      // cada gong: más rápido y distinto (no lineal), ventana más justa
      p.pw = 1; lit(p); p.om = Math.min(6, rnd(3.5, 4.3) + p.gongs * rnd(.2, .45)); p.win = Math.max(.36, .6 - p.gongs * .05); p.A = AMP(4); };
    P.forEach(lit);
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown(); st._fzGo = true; const ck = F.clock(D);
    await F.runLoop(st, (t, dt) => { ck.set(t); tick(t, dt);
      P.forEach((p, i) => { p.cool -= dt; const m0 = ((p.th % TAU) + TAU) % TAU; p.th += dt * p.om; const m1 = ((p.th % TAU) + TAU) % TAU;
        if (m0 < Math.PI && m1 >= Math.PI) { if (!p.pushed && p.pw < 4) { p.idle++; if (p.idle >= 2) { p.idle = 0; p.pw = Math.max(0, p.pw - 1); lit(p); } } p.pushed = false; } // pasó adelante: nuevo ciclo
        const tA = p.armed ? AC + .08 : AMP(p.pw); p.A += (tA - p.A) * Math.min(1, dt * 2.2);
        let a = -p.A * Math.cos(p.th);
        if (p.armed && a >= AC) { a = AC; gong(p, i); p.th = Math.PI + .35; } // rebote
        const c = logAt(p, a); p.log.position.copy(c); p.log.rotation.z = Math.sin(t * 3 + i) * .02;
        linkTo(p.ra, new TH.Vector3(PX - .38, PY - .06, 0), c.clone().add(new TH.Vector3(-.38, .12, 0))); linkTo(p.rb, new TH.Vector3(PX + .38, PY - .06, 0), c.clone().add(new TH.Vector3(.38, .12, 0)));
        const hand = p.mon.position.clone().add(new TH.Vector3(.22, .78, .05)); linkTo(p.pull, hand, c.clone().add(new TH.Vector3(-HL, 0, 0)));
        p.mon.userData.lean = Math.max(0, (p.mon.userData.lean || 0) - dt * .8) + Math.max(0, -a) * .25;
        // anillo: se cierra en la mitad de ciclo antes del punto de atrás
        const m = ((p.th % TAU) + TAU) % TAU, rem = TAU - m, back = logAt(p, -AMP(Math.min(4, p.pw))); p.tgt.position.copy(back); p.ring.position.copy(back); p.now.position.copy(back).add(new TH.Vector3(0, .85, .2));
        const showR = !p.armed && !p.pushed && rem < Math.PI; const u = showR ? rem / Math.PI : 0; p.ring.visible = showR; p.ring.scale.setScalar(.95 + u * 2.4); p.ring.material.opacity = showR ? Math.min(1, (1 - u) * 2.2) : 0;
        p.tgt.visible = !p.armed; p.tgt.scale.setScalar(.95); const inW = !p.armed && !p.pushed && phaseTo(p) < p.win; p.tgt.material.opacity = inW ? .95 : .35; p.now.visible = inW; if (inW) { const s = 1 + Math.sin(t * 22) * .08; p.now.scale.set(1.6 * s, .5 * s, 1); }
        p.edge.material.emissiveIntensity = inW ? .9 : .25;
        p.ring2 = Math.max(0, p.ring2 - dt * .6); p.bell.rotation.z = Math.sin(t * 24) * .07 * p.ring2; p.bglow.material.opacity = p.ring2 * .9;
        if (p.armed) p.lamps.forEach((c, k) => c.scale.setScalar(1.12 + Math.sin(t * 18 + k) * .1));
        // compu: toca cerca del cierre con algo de error
        if (p.cpu && !p.pushed && !p.armed && p.cool <= 0) { if (!p.err) p.err = (Math.random() < p.skill ? rnd(-.12, .12) : rnd(-.9, -.55)); const sd = m > Math.PI ? -(TAU - m) : m; if (sd >= p.err) { tap(i); p.err = 0; } } });
      tg.place(); return t >= D; });
    st._fzGo = false; off(); ck.rm(); P.forEach(p => { p.ring.visible = p.now.visible = false; }); await C.banner('⏱ ¡Tiempo!', 1000);
    const order = F.rankBy(n, i => P[i].gongs * 10 + P[i].pw); const w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.g.position.clone().setY(w.g.position.y + 4), 70); C.sfx.fan(); await sleep(1600); tg.rm(); return order; } };
})();
