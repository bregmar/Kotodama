// Kotodama: «Ninjas en el Castillo» — minijuego 3 contra 1 (y 2 contra 1) de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// De noche, en el patio del castillo. El solitario es el guardia: mueve la luz de su gran farol por el patio. Los demás son
// ninjas que cruzan hasta el pergamino junto a la puerta del castillo. Si la luz te ilumina un momento, te descubren y
// regresas al inicio. Los ninjas pueden lanzar humo (un momento invisibles); el guardia puede hacer un destello (luz más grande).
// Los ninjas ganan si entregan 3 pergaminos (2 si son dos) antes de 35 segundos; si no, gana el guardia.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2, JF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const cvT = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

// muro de piedra del castillo (ishigaki) con muro blanco y tejado encima
const castleWall = (w, h) => { const TH = T(), E = EQ(), g = new TH.Group();
  const st = cvT(512, 256, (c, W, H) => { c.fillStyle = '#4a4640'; c.fillRect(0, 0, W, H); let y = 0; while (y < H) { const hh = rnd(24, 40); let x = -rnd(0, 30); while (x < W) { const ww = rnd(40, 80), s = rnd(-10, 10); c.fillStyle = `hsl(30,${rnd(3, 8)}%,${36 + s}%)`; c.fillRect(x + 2, y + 2, ww - 4, hh - 4); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 4, y + 4, ww - 10, 3); x += ww; } y += hh; } }, [w / 4, h / 2]);
  g.add(E.mesh(new TH.BoxGeometry(w, h, 1.4), E.M(0xffffff, { map: st, roughness: .95 }), 0, h / 2, 0));
  g.add(E.mesh(new TH.BoxGeometry(w, 1.1, .5), E.M(0xf2efe6, { roughness: .8 }), 0, h + .55, 0));
  const rf = E.mesh(new TH.BoxGeometry(w + .4, .14, 1.0), E.M(0x2c2f36, { roughness: .5 }), 0, h + 1.2, 0); rf.rotation.x = .25; g.add(rf);
  for (let x = -w / 2 + 1; x < w / 2; x += 2) { g.add(E.mesh(new TH.BoxGeometry(.3, .26, .05), E.M(0x22201e), x, h + .55, .26, false)); } return g; };
// pergamino (makimono) dorado sobre su atril
const scroll = () => { const TH = T(), E = EQ(), g = new TH.Group(); g.add(E.mesh(new TH.BoxGeometry(.9, .5, .6), E.lacq(0x5a1414), 0, .25, 0)); g.add(E.mesh(new TH.BoxGeometry(1, .05, .7), E.gold(), 0, .52, 0));
  const r = E.mesh(new TH.CylinderGeometry(.12, .12, .8, 16), E.M(0xf4ecd8, { roughness: .7 }), 0, .7, 0); r.rotation.z = Math.PI / 2; g.add(r); [-.43, .43].forEach(x => { const k = E.mesh(new TH.CylinderGeometry(.05, .05, .12, 10), E.gold(), x, .7, 0); k.rotation.z = Math.PI / 2; g.add(k); });
  const b = E.mesh(new TH.TorusGeometry(.125, .02, 6, 20), E.M(0x7a1a8a), 0, .7, 0); b.rotation.y = Math.PI / 2; g.add(b); return g; };

TEAM.ninja = { n: 'Ninjas en el Castillo', e: '🏯', sz: ['3v1', '2v1'], noFace: false, noFit: true, noDress: true,
  d: 'De noche en el castillo. Uno es el guardia y mueve la luz de su farol; los demás son ninjas que cruzan el patio hasta el pergamino. Si la luz te descubre, regresas al inicio. Humo te hace invisible un momento; el guardia tiene un destello. Los ninjas ganan si entregan los pergaminos a tiempo.',
  how: (k, pl, S0) => S0 && S0.teams && S0.teams[1].includes(k) ? 'Guardia: mueve la luz con la palanca · Destello' : 'Ninja: camina con la palanca · Humo',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#0b1030', '#1c2350', '#2a2a48'); st.setScene(sc);
    const kt = E.kit(S0), D = 35, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9;
    const ninjas = S0.teams[0], gI = S0.teams[1][0], NEED = ninjas.length >= 3 ? 3 : 2;
    const HW = tall ? 4.6 : 7.2, ZS = tall ? 6.2 : 4.6, ZG = tall ? -6.4 : -4.8, R0 = 1.45;
    // cámara (antes del paisaje)
    const fv = (st.cam.fov || 45) * Math.PI / 360, tf = Math.tan(fv), pitch = tall ? 1.02 : .9, halfW = HW + 1.2, halfH = (ZS - ZG) / 2 + 3.2;
    const d0 = Math.max(halfW / (tf * asp), halfH * Math.sin(pitch) / tf + 1.5), cz0 = (ZS + ZG) / 2 - .3; st.camAt.set(0, .6, cz0); st.camT.set(0, .6 + d0 * Math.sin(pitch), cz0 + d0 * Math.cos(pitch)); st.camP.copy(st.camT);
    // patio de grava con camino de losas y faroles de piedra
    const grav = cvT(512, 512, (c, W, H) => { c.fillStyle = '#5c5a62'; c.fillRect(0, 0, W, H); for (let k = 0; k < 6000; k++) { c.fillStyle = ['#6a6870', '#4e4c55', '#77757d', '#55535c'][k % 4]; c.beginPath(); c.arc(rnd(0, W), rnd(0, H), rnd(1, 2.6), 0, TAU); c.fill(); } }, [8, 8]);
    const fl = E.mesh(new TH.PlaneGeometry(40, 40), E.M(0xffffff, { map: grav, roughness: .95 }), 0, 0, 0, false); fl.rotation.x = -Math.PI / 2; sc.add(fl);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'matsuri', { c: V3(0, 0, ZG - 4), back: V3(0, 0, -1), retex: false, groundCol: 0x2a3a2a, pool: 0, parts: 'motes' });
    // castillo al fondo: muro, puerta y torre (yagura); el guardia está en el muro
    const wall = castleWall(HW * 2 + 8, 2.2); wall.position.set(0, 0, ZG - 2.4); sc.add(wall);
    const FX2 = G.FZ_FX2; if (FX2 && FX2.gate) { const gt = FX2.gate({ w: 3.2, post: 0x3a2a20, roof: 0x2c2f36 }); gt.position.set(0, 0, ZG - 1.4); sc.add(gt); }
    const goalM = scroll(); goalM.position.set(0, 0, ZG); sc.add(goalM); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd25a, transparent: true, opacity: .8, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(3); gl.position.set(0, .8, ZG); sc.add(gl);
    const zoneM = new TH.Mesh(new TH.RingGeometry(1.15, 1.35, 48), new TH.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: .7, depthWrite: false })); zoneM.rotation.x = -Math.PI / 2; zoneM.position.set(0, .03, ZG); sc.add(zoneM);
    // salida de los ninjas: tapete del color de su equipo
    const startM = E.mesh(new TH.BoxGeometry(HW * 2, .05, .08), E.M(kt.hex(0), { roughness: .6, emissive: kt.hex(0), emissiveIntensity: .35 }), 0, .03, ZS + .75); sc.add(startM); for (let x = -HW; x <= HW + .01; x += HW / 3) sc.add(E.mesh(new TH.CylinderGeometry(.05, .06, .5, 8), E.M(0x4a3424, { roughness: .8 }), x, .25, ZS + .75));
    const PT = G.FZ_PARTS; if (PT && PT.lanternStone) [[-HW - .8, ZG + .5], [HW + .8, ZG + .5], [-HW - .8, ZS - 1], [HW + .8, ZS - 1]].forEach(([x, z]) => { const l = PT.lanternStone(1.1); l.position.set(x, 0, z); sc.add(l); const pl = new TH.PointLight(0xffb060, 6, 6, 2); pl.position.set(x, 1.3, z); sc.add(pl); });
    // arbustos (solo de adorno a los lados) y pinos
    if (FX2) [[-HW - 2.2, 0], [HW + 2.2, -1], [-HW - 2, ZS], [HW + 2.4, ZS - .5]].forEach(([x, z], k) => { const b = FX2[k % 2 ? 'pine' : 'bush'](); b.position.set(x, 0, z); sc.add(b); });
    sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .55; if (o.isDirectionalLight && o.castShadow) { o.intensity = .45; o.color.set(0x8a9aff); } });
    // el guardia en el muro con su gran farol; el haz de luz baja hasta el círculo del suelo
    const guard = { i: gI, mon: await C.makeMon(S0.pl[gI].c, 1.5), x: 0, z: ZG + 2.2, ix: 0, iz: 0, flash: 0, cd: 0, cpu: G.FZ_CPU(S0.pl[gI]) };
    guard.mon.position.set(-.5, 2.2, ZG - 1.95); guard.mon.rotation.y = 0; guard.mon.userData.noFace = true; sc.add(guard.mon);
    const lamp = FX2 && FX2.chochin ? FX2.chochin(.32, 0xf2e6c8) : new TH.Mesh(new TH.SphereGeometry(.3, 12, 10), E.M(0xfff0c8)); lamp.position.set(.35, 2.2 + 1.45, ZG - 1.75); sc.add(lamp); lamp.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.emissive = new TH.Color(0xffc870); o.material.emissiveIntensity = 1.2; } });
    // (el three recortado no trae SpotLight: la luz es un círculo pintado + luz puntual que lo sigue)
    const pool = new TH.PointLight(0xfff0c0, 18, 5.5, 1.6); sc.add(pool);
    const circ = new TH.Mesh(new TH.CircleGeometry(1, 48), new TH.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .42, depthWrite: false, blending: TH.AdditiveBlending })); circ.rotation.x = -Math.PI / 2; sc.add(circ);
    const edge = new TH.Mesh(new TH.RingGeometry(.94, 1, 56), new TH.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .9, depthWrite: false })); edge.rotation.x = -Math.PI / 2; sc.add(edge);
    const beamG = new TH.CylinderGeometry(.08, 1, 1, 32, 1, true); beamG.translate(0, -.5, 0); const beam = new TH.Mesh(beamG, new TH.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .12, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide })); sc.add(beam);
    // ninjas
    const N = []; for (let k = 0; k < ninjas.length; k++) { const i = ninjas[k], mon = await C.makeMon(S0.pl[i].c, 1.1), x = (k - (ninjas.length - 1) / 2) * (HW * 2 / (ninjas.length + .5)); mon.position.set(x, 0, ZS); mon.rotation.y = Math.PI; sc.add(mon); mon.userData.tagY = 1.6;
      const meter = new TH.Mesh(new TH.RingGeometry(.5, .62, 32, 1, 0, .001), new TH.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, depthWrite: false, side: TH.DoubleSide })); meter.rotation.x = -Math.PI / 2; sc.add(meter);
      const c = G.FZ_CPU(S0.pl[i]); N.push({ i, mon, meter, x, z: ZS, x0: x, ix: 0, iz: 0, seen: 0, stun: 0, smoke: 0, cd: 0, cpu: c, spd: c ? G.FZ_K(c, 'f', 2.55) : 2.75, wig: rnd(0, 6), got: 0 }); }
    const byI = {}; N.forEach(p => byI[p.i] = p);
    let got = 0, caught = 0; const scb = E.score(S0, { lbl: (t) => t ? 'Descubiertos' : 'Pergaminos' }); scb.set(0, `0/${NEED}`); scb.set(1, 0);
    const puff = (x, z, n = 22) => st.burst(V3(x, .6, z), ['#b8b8c8', '#8a8a9a', '#e8e8f0'], n, { spd: 2, up: .9, size: .7, g: -1, life: 900 });
    const smoke = (p) => { if (!st._fzGo || p.cd > 0 || p.stun > 0) return; p.cd = 5; p.smoke = 1.25; puff(p.x, p.z); C.tone(220, 0, .25, 'sine', .05, 90); if (K.noise) K.noise(0, .25, .08, 600); };
    const flash = () => { if (!st._fzGo || guard.cd > 0) return; guard.cd = 3.6; guard.flash = .85; C.tone(1200, 0, .15, 'triangle', .05, 1800); E.pop(st, V3(guard.x, 1.6, guard.z), '¡Destello!', '#ffe08a'); };
    const pads = E.stickPads(S0.pl, (i, x, y) => { if (i === gI) { guard.ix = x; guard.iz = y; } else if (byI[i]) { byI[i].ix = x; byI[i].iz = y; } }, (i, down) => { if (!down) return; if (i === gI) flash(); else if (byI[i]) smoke(byI[i]); }, (i) => i === gI ? 'DESTELLO' : 'HUMO');
    window._njD = { N, guard };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); let won = false;
    await F.runLoop(st, (t, dt) => { ck.set(t); const R = R0 * (guard.flash > 0 ? 1.6 : 1);
      guard.cd = Math.max(0, guard.cd - dt); guard.flash = Math.max(0, guard.flash - dt); pads.cd(gI, 1 - guard.cd / 3.6);
      // compu guardia: persigue al ninja que más cerca esté del pergamino, adelantándose un poco
      if (guard.cpu) { let tg = null, bs = 1e9; N.forEach(p => { if (p.stun > 0 || p.smoke > 0) return; const s = (p.z - ZG) * 1.2 + Math.hypot(p.x - guard.x, p.z - guard.z) * .6; if (s < bs) { bs = s; tg = p; } });
        guard.think = (guard.think || 0) - dt; if (guard.think <= 0) { guard.think = G.FZ_T(guard.cpu, .32); guard.aim = tg ? [tg.x + tg.ix * .6, tg.z + tg.iz * .6] : [0, (ZS + ZG) / 2]; }
        if (guard.aim) { const dx = guard.aim[0] - guard.x, dz = guard.aim[1] - guard.z, l = Math.hypot(dx, dz); guard.ix = l > .2 ? dx / l * Math.min(1, l) : 0; guard.iz = l > .2 ? dz / l * Math.min(1, l) : 0; if (l < 1.3 && guard.cd <= 0 && Math.random() < dt * [1, 2, 3][guard.cpu - 1]) flash(); } }
      { const l = Math.hypot(guard.ix, guard.iz), sp = G.FZ_CPU(S0.pl[gI]) ? G.FZ_K(guard.cpu, 'f', 4.1) : 4.6; if (l > .08 && st._fzGo) { guard.x = Math.max(-HW, Math.min(HW, guard.x + guard.ix / Math.max(1, l) * sp * dt)); guard.z = Math.max(ZG - .5, Math.min(ZS + .5, guard.z + guard.iz / Math.max(1, l) * sp * dt)); } }
      circ.position.set(guard.x, .04, guard.z); circ.scale.setScalar(R); edge.position.copy(circ.position); edge.scale.setScalar(R); pool.position.set(guard.x, 2.4, guard.z); pool.intensity = guard.flash > 0 ? 34 : 18; circ.material.opacity = guard.flash > 0 ? .62 : .42;
      { const top = lamp.position, dx = guard.x - top.x, dz = guard.z - top.z, dy = .05 - top.y, L = Math.hypot(dx, dy, dz); beam.position.copy(top); beam.scale.set(R, L, R); beam.lookAt(V3(guard.x, .05, guard.z)); beam.rotateX(-Math.PI / 2); }
      lamp.rotation.z = Math.sin(t * 2) * .06; guard.mon.rotation.y = Math.atan2(guard.x - guard.mon.position.x, guard.z - guard.mon.position.z) * .5;
      // ninjas
      N.forEach(p => { p.cd = Math.max(0, p.cd - dt); p.smoke = Math.max(0, p.smoke - dt); pads.cd(p.i, 1 - p.cd / 5);
        if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) { p.x = p.x0; p.z = ZS; puff(p.x, p.z, 14); p.mon.visible = true; } p.mon.position.set(p.x, 0, p.z); p.meter.visible = false; return; }
        if (p.cpu && st._fzGo) { // compu ninja: hacia el pergamino, esquivando la luz
          const gx = -p.x * .2, gz = ZG - p.z; let vx = gx, vz = gz; const l0 = Math.hypot(vx, vz) || 1; vx /= l0; vz /= l0;
          const dx = p.x - guard.x, dz = p.z - guard.z, dl = Math.hypot(dx, dz) || 1, fear = Math.max(0, (R + 2.2 - dl) / 2.2) * G.FZ_K(p.cpu, 'g', .8) * 2.2; vx += dx / dl * fear; vz += dz / dl * fear * .7 + (fear > .6 ? .4 : 0);
          vx += Math.sin(t * 1.7 + p.wig) * .35; const l = Math.hypot(vx, vz) || 1; p.ix = vx / l; p.iz = vz / l;
          if (dl < R + .3 && p.cd <= 0 && Math.random() < dt * [1.2, 2.5, 4][p.cpu - 1]) smoke(p); }
        const l = Math.hypot(p.ix, p.iz); if (l > .12 && st._fzGo) { const s = Math.min(1, l) * p.spd; p.x = Math.max(-HW, Math.min(HW, p.x + p.ix / l * s * dt)); p.z = Math.max(ZG - .4, Math.min(ZS + .6, p.z + p.iz / l * s * dt)); X().turnTo(p.mon, Math.atan2(p.ix, p.iz), dt); p.mon.userData.lean = .2; } else p.mon.userData.lean = 0;
        p.mon.position.set(p.x, 0, p.z);
        // humo: casi invisible y la luz no lo ve
        p.mon.traverse(o => { if (o.isMesh && o.material && !o.material._nj) { o.material = o.material.clone(); o.material._nj = 1; o.material.transparent = true; } if (o.isMesh && o.material) o.material.opacity = p.smoke > 0 ? .22 : 1; });
        const inL = st._fzGo && p.smoke <= 0 && Math.hypot(p.x - guard.x, p.z - guard.z) < R + .15;
        p.seen = inL ? p.seen + dt : Math.max(0, p.seen - dt * 1.5); p.meter.visible = p.seen > 0; p.meter.position.set(p.x, .05, p.z); p.meter.geometry.dispose(); p.meter.geometry = new TH.RingGeometry(.5, .62, 32, 1, Math.PI / 2, Math.max(.001, Math.min(1, p.seen / .5) * TAU));
        if (p.seen >= .5) { p.seen = 0; p.stun = 1.1; caught++; scb.set(1, caught); act(p.mon, 'fall', .9); C.tone(880, 0, .1, 'square', .05); C.tone(440, .1, .2, 'square', .05, 220); E.pop(st, V3(p.x, 2, p.z), '¡Te vi!', kt.col(1), 'big'); st.burst(V3(p.x, 1, p.z), ['#ffe08a', '#fff'], 14, { spd: 2.5 }); }
        if (Math.hypot(p.x, p.z - ZG) < 1.25) { got++; p.got++; scb.set(0, `${Math.min(got, NEED)}/${NEED}`); C.sfx.coin && C.sfx.coin(2); C.tone(988, 0, .1, 'sine', .07); C.tone(1319, .08, .14, 'sine', .06); E.pop(st, V3(p.x, 2.2, p.z), '¡Pergamino!', kt.col(0), 'big'); st.burst(V3(0, 1, ZG), ['#ffd25a', '#fff'], 22, { spd: 3 }); p.stun = .6; p.mon.visible = false; act(p.mon, 'cheer', .6); if (got >= NEED) won = true; } });
      gl.material.opacity = .6 + Math.sin(t * 4) * .2; zoneM.rotation.z = t * .5;
      return won || t >= D; });
    if (window._njD?.N === N) delete window._njD;
    st._fzGo = false; pads.off(); ck.rm(); N.forEach(p => { p.mon.visible = true; p.meter.visible = false; p.mon.traverse(o => { if (o.isMesh && o.material) o.material.opacity = 1; }); });
    const win = won ? 0 : 1; if (win === 0) N.forEach(p => act(p.mon, 'cheer', 3)); else act(guard.mon, 'cheer', 3);
    scb.finish(win, win === 0 ? '¡Botín!' : '¡A salvo!');
    await sleep(1100); scb.rm(); return { win, sc: [got, NEED] }; } };
})();
