// Kotodama: «¡Frena el Shinkansen!» rehecho (pedido de Mario 2026-12-17: meta más lejos y más clara, trenes separados, mecánica más divertida).
// Sobrescribe MINI.shinkansen de fiesta-minis6.js.
// Mecánica: MANTÉN para frenar y SUELTA para seguir rodando (puedes corregir). Zona de parada pintada en la vía: dorada ¡PERFECTO! 5 ⭐,
// verde ¡Bien! 3 ⭐, azul Cerca 1 ⭐. Reloj de la estación: el Shinkansen es puntual; al acabarse el tiempo entra el freno de emergencia.
// Tren 1 con guía (marca de «si frenas ya, paras aquí»), tren 2 con lluvia (frena menos), tren 3 Súper Express (más rápido, puntos dobles).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);

// tren bala: la PUNTA de la nariz queda en x = 0 del grupo (así «la punta en la línea» es exacto)
const train = (c) => { const TH = T(), g = new TH.Group(), wht = Mt(0xf7f7f3, { roughness: .28, metalness: .15 }), blu = Mt(0x1d3b8f, { roughness: .4 }), dk = Mt(0x1b2433, { roughness: .2, metalness: .3 });
  g.add(mesh(new TH.BoxGeometry(9, 1.05, 1.15), wht, -6.6, .95, 0)); // vagón
  const nose = mesh(new TH.SphereGeometry(.6, 20, 14), wht, -1.55, .9, 0); nose.scale.set(2.6, .88, .96); g.add(nose); // nariz de pato larga
  g.add(mesh(new TH.BoxGeometry(10.4, .12, 1.17), Mt(c), -5.9, .62, 0)); g.add(mesh(new TH.BoxGeometry(9.6, .08, 1.17), blu, -6.4, .78, 0)); // franjas: color del jugador + azul
  g.add(mesh(new TH.BoxGeometry(8.4, .22, 1.18), dk, -6.9, 1.17, 0)); // ventanas
  const cab = mesh(new TH.SphereGeometry(.34, 12, 8), dk, -1.75, 1.22, 0); cab.scale.set(1.7, .55, 1.55); g.add(cab); // parabrisas
  const lamp = Mt(0xfff6c8, { emissive: 0xfff2b0, emissiveIntensity: 1 }); for (const s of [-1, 1]) g.add(mesh(new TH.SphereGeometry(.07, 8, 6), lamp, -.32, .72, s * .32));
  for (const x of [-1.9, -4.2, -8.9, -10.6]) { g.add(mesh(new TH.BoxGeometry(1.2, .32, 1), Mt(0x30343a), x, .36, 0)); for (const s of [-1, 1]) { const w = mesh(new TH.CylinderGeometry(.2, .2, .1, 12), Mt(0x55585e, { metalness: .6 }), x, .26, s * .5); w.rotation.x = Math.PI / 2; g.add(w); } }
  g.add(mesh(new TH.BoxGeometry(1.6, .1, .12), Mt(0x333333), -7, 1.55, 0)); // pantógrafo
  return g; };

MINI.shinkansen = { n: '¡Frena el Shinkansen!', e: '🚄', d: 'Eres el conductor del tren bala. MANTÉN tu botón para frenar y SUÉLTALO para seguir rodando. Deja la punta en la zona DORADA de tu vía. ¡Ojo con el reloj! 3 trenes: con guía, con lluvia y Súper Express.', how: () => '✋ Mantén = frenar · suelta = rodar',
  noDress: true,
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8ecbff', '#d4ecff', '#fff6e6'); st.setScene(sc);
    const n = S0.pl.length, LZ = 3.4, X0 = -150, W2 = (n * LZ) / 2, ZP = -W2 - 1.6; // ZP: andén detrás de la última vía
    st.look(V3(0, 1, -1), 16, 12); st.camP.copy(st.camT); // mientras cargan los personajes, ya se ve la meta
    F.floor(sc, 0x9bbf7a, 420); if (sc.fog) { sc.fog.near = 90; sc.fog.far = 330; } const fuji = mesh(new TH.ConeGeometry(34, 22, 28), Mt(0x6d7fa8, { flatShading: true }), -20, 9, -80); sc.add(fuji); sc.add(mesh(new TH.ConeGeometry(10.3, 6.8, 28), Mt(0xffffff), -20, 16.6, -79.7));
    // estación: andén largo con techo, columnas y bancas
    sc.add(mesh(new TH.BoxGeometry(30, .7, 2.6), Mt(0xc9c4ba), 4, .35, ZP)); sc.add(mesh(new TH.BoxGeometry(30, .04, .3), Mt(0xffd23a), 4, .72, ZP + 1.1));
    sc.add(mesh(new TH.BoxGeometry(30, .18, 3.2), Mt(0x2e3a3a), 4, 3.6, ZP - .1)); for (let k = -5; k <= 5; k++) sc.add(mesh(new TH.CylinderGeometry(.08, .08, 2.9, 6), Mt(0x8a8f96), 4 + k * 2.8, 2.15, ZP - .6));
    // vía con durmientes (se ven pasar: referencia de velocidad)
    const vtex = C.canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#a7a196'; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < .5 ? '#8f897e' : '#bdb7ab'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#7a5a3c'; g.fillRect(20, 6, 26, h - 12); g.fillRect(84, 6, 26, h - 12); g.fillStyle = '#3d3d42'; g.fillRect(0, 14, w, 6); g.fillRect(0, h - 20, w, 6); });
    vtex.wrapS = 1000; vtex.repeat.set(140, 1);
    const board = (txt, bg, w = 1.9, h = .95, fs = 78, cw = 256) => { const t = C.canvasTex(cw, 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeRect(6, 6, W - 12, H - 12); g.font = `900 ${fs}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, W / 2, H / 2 + 4); }); return new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshBasicMaterial({ map: t })); };
    for (let d = 10; d <= 60; d += 10) { const s = board(d + ' m', d <= 20 ? '#e0402a' : d <= 40 ? '#e8a21a' : '#2f8f4e'); s.position.set(-d, 1.25, W2 + 1.3); sc.add(s); sc.add(mesh(new TH.CylinderGeometry(.06, .06, 1.2, 6), Mt(0x555555), -d, .6, W2 + 1.28)); }
    // postes de catenaria
    for (let x = -165; x <= 30; x += 9) { if (x > -12 && x < 20) continue; sc.add(mesh(new TH.CylinderGeometry(.09, .12, 4.8, 6), Mt(0x6f7378), x, 2.4, -W2 - .6)); sc.add(mesh(new TH.BoxGeometry(.12, .12, n * LZ + .4), Mt(0x6f7378), x, 4.6, 0)); }
    // paisaje
    const PT = G.FZ_PARTS || {};
    for (let x = -170; x <= 40; x += rnd(5, 8)) { if (x > -14 && x < 22) continue; const t = PT.tree && Math.random() < .5 ? PT.tree(rnd(1, 1.5)) : PT.pine && PT.pine(rnd(1.1, 1.7)); if (t) { t.position.set(x, 0, -W2 - rnd(4, 9)); t.rotation.y = rnd(0, 6.3); sc.add(t); } }
    for (let x = -160; x <= 34; x += rnd(9, 14)) { if (x > -6 && x < 6) continue; const b = mesh(new TH.SphereGeometry(rnd(.5, .8), 10, 8), Mt([0x5f9a48, 0x6fae52, 0xf3a9c4][Math.floor(rnd(0, 3))], { roughness: .9 }), x, .25, W2 + rnd(2.6, 3.6)); b.scale.y = .6; sc.add(b); }
    for (let k = 0; k < 9; k++) sc.add(mesh(new TH.BoxGeometry(16, .05, 10), Mt(k % 2 ? 0x7fb2c4 : 0x8cc06a, { roughness: .4 }), -150 + k * 20, .03, -W2 - 16));

    // ===== META muy clara: zona de parada pintada en cada vía + cortina dorada + letrero grande =====
    const zone = (z) => { const g = new TH.Group(); g.position.set(0, 0, z);
      const band = (w, c, y) => { const m = new TH.Mesh(new TH.PlaneGeometry(w, 1.5), new TH.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 })); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m; };
      band(5, 0x4aa8ff, .06); band(2.4, 0x48d17a, .07); const gold = band(.8, 0xffd23a, .08);
      const ck = C.canvasTex(32, 128, (q, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 2; x++) { q.fillStyle = (x + y) % 2 ? '#111' : '#fff'; q.fillRect(x * 16, y * 16, 16, 16); } });
      const line = new TH.Mesh(new TH.PlaneGeometry(.16, 1.5), new TH.MeshBasicMaterial({ map: ck })); line.rotation.x = -Math.PI / 2; line.position.y = .09; g.add(line);
      // flechas en la vía antes de la zona (te dicen «ya viene»)
      const ar = C.canvasTex(128, 128, (q) => { q.fillStyle = '#fff'; q.beginPath(); q.moveTo(20, 14); q.lineTo(70, 14); q.lineTo(118, 64); q.lineTo(70, 114); q.lineTo(20, 114); q.lineTo(68, 64); q.fill(); });
      for (let k = 1; k <= 4; k++) { const a = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: ar, transparent: true, opacity: .75, depthWrite: false })); a.rotation.x = -Math.PI / 2; a.position.set(-2.5 - k * 2.6, .07, 0); g.add(a); }
      sc.add(g); return { g, gold }; };
    const curtain = new TH.Mesh(new TH.PlaneGeometry(n * LZ + .4, 2.6), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .22, side: 2, depthWrite: false, blending: TH.AdditiveBlending })); curtain.rotation.y = Math.PI / 2; curtain.position.set(0, 1.3, 0); sc.add(curtain);
    for (const z of [-W2 - .3, W2 + .3]) { sc.add(mesh(new TH.CylinderGeometry(.14, .14, 5, 10), Mt(0xc8202a), 0, 2.5, z + Math.sign(z) * .5)); }
    sc.add(mesh(new TH.BoxGeometry(.3, .3, n * LZ + 2.2), Mt(0xc8202a), 0, 5, 0)); // portal rojo tipo torii sobre las vías
    const big = board('停 ¡ALTO AQUÍ!', '#e0402a', 5.4, 1.35, 64, 512); big.position.set(0, 5.85, W2 + 1.1); sc.add(big); const big2 = big.clone(); big2.position.z = -W2 - 1.1; big2.rotation.y = Math.PI; sc.add(big2);
    // pasajeros darumas en el andén que festejan los ¡PERFECTO!
    const fans = []; if (G.FZ_DARUMA3D) for (let k = 0; k < 6; k++) { try { const d = G.FZ_DARUMA3D({ col: [0xd8282a, 0xf2f2ee, 0xe8b21a, 0x2a6fd8, 0xd8282a, 0x3aa65a][k], s: .42, lite: true }); d.position.set(-3 + k * 1.4, .7, ZP - .2); sc.add(d); fans.push(d); } catch (_) { } }
    const hop = () => fans.forEach((d, k) => { const t0 = performance.now() + k * 60; st.fx.push({ obj: new TH.Object3D(), upd: (now) => { const q = (now - t0) / 500; if (q > 0 && q < 1) d.position.y = .7 + Math.sin(q * Math.PI) * .7; else if (q >= 1) d.position.y = .7; return q < 1.05; } }); });

    // lluvia (tren 2)
    const RN = 1800, rg = new TH.BufferGeometry(), rp = new Float32Array(RN * 3); rg.setAttribute('position', new TH.Float32BufferAttribute(rp, 3)); const rpa = rg.attributes.position;
    const dropT = C.canvasTex(32, 64, (q) => { const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(220,235,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.95)'); q.fillStyle = gr; q.fillRect(14, 0, 4, 64); });
    const rain = new TH.Points(rg, new TH.PointsMaterial({ map: dropT, size: 1.5, transparent: true, opacity: .9, depthWrite: false })); rain.visible = false; rain.frustumCulled = false; sc.add(rain);
    const rainAt = (cx) => { for (let k = 0; k < RN; k++) { rpa.array[k * 3] = cx + rnd(-40, 40); rpa.array[k * 3 + 1] = rnd(0, 14); rpa.array[k * 3 + 2] = rnd(-W2 - 8, W2 + 8); } rpa.needsUpdate = true; };
    const rainStep = (dt, cx) => { const a = rpa.array; for (let k = 0; k < RN; k++) { const o = k * 3; a[o + 1] -= dt * 24; if (a[o + 1] < 0) { a[o + 1] += 14; a[o] = cx + rnd(-40, 40); } } rpa.needsUpdate = true; };

    const P = []; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * LZ; const bal = new TH.Mesh(new TH.PlaneGeometry(260, 1.5), new TH.MeshStandardMaterial({ map: vtex, roughness: 1 })); bal.rotation.x = -Math.PI / 2; bal.position.set(-100, .04, z); sc.add(bal);
      const zn = zone(z), tr = train(col(i)); tr.position.set(X0, 0, z); sc.add(tr);
      // guía: «si frenas ya, tu punta para aquí»
      const gd = new TH.Group(); const gm = new TH.MeshBasicMaterial({ color: col(i), transparent: true, opacity: .85, depthWrite: false }); const gb = new TH.Mesh(new TH.PlaneGeometry(.5, 1.7), gm); gb.rotation.x = -Math.PI / 2; gb.position.y = .12; gd.add(gb);
      const gp = new TH.Mesh(new TH.ConeGeometry(.55, 1.1, 14), gm); gp.rotation.z = Math.PI; gp.position.y = 2.3; gd.add(gp); gd.add(mesh(new TH.CylinderGeometry(.07, .07, 1.8, 6), gm, 0, .9, 0)); gd.add(mesh(new TH.SphereGeometry(.4, 12, 8), gm, 0, 3.1, 0)); gd.position.z = z; gd.visible = false; sc.add(gd);
      const mon = await C.makeMon(S0.pl[i].c, .9); mon.position.set(-4.4, 1.5, 0); mon.rotation.y = Math.PI / 2; tr.add(mon); tr.userData.tagY = 2.6;
      P.push({ tr, mon, z, zn, gd, pts: 0, err: 0, cpu: G.FZ_CPU(S0.pl[i]), hold: false }); }
    const tg = F.tags(st, P.map(p => p.tr), 'sm');
    // cámara que SIEMPRE encuadra a todos los trenes y la meta (x = 0)
    const up = V3(0, 1, 0), dirL = V3(-.62, .6, .9).normalize(), dirP = V3(-1, 1.25, .3).normalize();
    const fit = (xs) => { const lo = Math.min(...xs), hi = Math.max(...xs), c = V3((lo + hi) / 2, .8, -.5), dir = st.portrait ? dirP : dirL, f = dir.clone().negate(), r = f.clone().cross(up).normalize(), u = r.clone().cross(f), tv = Math.tan(st.cam.fov * Math.PI / 360), ta = tv * st.cam.aspect;
      const pts = []; xs.forEach(x => [ZP - 1, W2 + 1.4].forEach(z => [0, 3].forEach(y => pts.push(V3(x, y, z))))); if (lo < 1 && hi > -1) pts.push(V3(-2.7, 6.6, W2 + 1.1), V3(2.7, 6.6, W2 + 1.1));
      const ok = (d) => { const pos = c.clone().addScaledVector(dir, d); return pts.every(p => { const v = p.clone().sub(pos), zv = v.dot(f); return zv > 1 && Math.abs(v.dot(r) / (zv * ta)) < .86 && Math.abs(v.dot(u) / (zv * tv)) < .74; }); };
      let a = 6, b = 260; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } st.camAt.copy(c); st.camT.copy(c).addScaledVector(dir, b); };
    let near = 46; const frame = () => { const xs = []; let far = 0; P.forEach(p => { xs.push(p.x + 9, p.x - 11); far = Math.min(far, p.x); }); if (far > -near) xs.push(-4, 5); fit(xs); }; // lejos: sigue a los trenes; cerca: trenes + meta
    P.forEach(p => { p.x = X0; });
    // presentación: primero la META de cerca, luego el tren lejos
    fit([-6, 6]); st.camP.copy(st.camT); tg.place();
    const off = H5().holdPads(S0.pl, (i, d) => { const p = P[i]; p.hold = d; if (d && st._fzGo && !p.stop) C.tone(900, 0, .35, 'sawtooth', .015, 320); }, '✋ FRENA');
    const intro = () => fit([-7, 7]); st.upd.push(intro); // la cámara se queda mirando la META mientras se explica
    await C.banner('🎯 <b>Deja la punta en la zona dorada</b><small>✋ Mantén = frenar · suelta = seguir rodando</small>', 2800); ((_i) => _i >= 0 && st.upd.splice(_i, 1))(st.upd.indexOf(intro));
    const ROUNDS = [{ t: 'Tren 1 · con guía 👀', s: 'La marca de tu color dice dónde paras si frenas ya', v: 30, A: 15, guide: true },
      { t: 'Tren 2 · ¡Lluvia! 🌧️', s: 'Los frenos resbalan: frena antes', v: 30, A: 10.5, rain: true },
      { t: 'Tren 3 · ¡Súper Express! ⚡', s: 'Más rápido y puntos dobles', v: 40, A: 15, x2: true }];
    const pop = (p, txt, c) => H5().pop(st, V3(p.x, 3.2, p.z), txt, c);
    for (let r = 0; r < 3; r++) { const R = ROUNDS[r], v0 = R.v + rnd(-2, 2), A = R.A, CO = .8; // CO: roce al rodar sin frenar
      const sd = v0 * v0 / (2 * A); near = Math.max(40, sd + 18); const TL = (-X0 - sd) / v0 + v0 / A + 2.4; // tiempo justo + margen
      P.forEach((p, i) => { Object.assign(p, { x: X0, v: v0, stop: false, emer: false, sp: 0, scr: 0, hold: false, brk: false });
        const e = rnd(-1, 1) * G.FZ_K(p.cpu, 'b', R.rain ? 2.2 : 1.5); p.cpuAim = e; p.tr.position.x = X0; p.gd.visible = false; tg.set(i, `⭐ ${p.pts}`); });
      rain.visible = !!R.rain; if (R.rain) rainAt(-40);
      frame(); st.camP.copy(st.camT); tg.place(); await C.banner(`<b>${R.t}</b><small>${R.s}</small>`, 1500);
      await (r ? (G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown()) : C.countdown()); // ritmo: 3-2-1 completo solo en el primer tren st._fzGo = true; C.tone(523, 0, .45, 'triangle', .05); C.tone(659, .12, .5, 'triangle', .05); // ¡pííí!
      const ck = F.clock(Math.ceil(TL)); let late = false;
      await F.runLoop(st, (t, dt) => { ck.set(t * Math.ceil(TL) / TL); if (!late && t >= TL) { late = true; P.forEach(p => { if (!p.stop) { p.emer = true; pop(p, '¡EMERGENCIA!', '#ff8a8a'); C.tone(240, 0, .6, 'sawtooth', .04, 120); } }); }
        P.forEach((p, i) => { if (p.stop) return; const pred = p.x + p.v * p.v / (2 * A);
          if (p.cpu || G._shkAuto) { const lag = p.cpu === 1 ? .25 : 0; if (pred + lag >= p.cpuAim) p.hold = true; else if (pred < p.cpuAim - .15) p.hold = false; }
          const brk = p.emer || p.hold; const dec = p.emer ? A * 2.2 : brk ? A : CO; p.v = Math.max(0, p.v - dec * dt); p.x += p.v * dt; p.brk = brk;
          if (p.v <= 0 || p.x > 30) { p.stop = true; p.v = 0; p.brk = false; }
          p.tr.position.x = p.x; p.gd.visible = !!R.guide && !p.stop && p.x > -90; p.gd.position.x = Math.min(30, pred);
          if (brk && p.v > 1.5) { p.sp -= dt; if (p.sp <= 0) { p.sp = .07; st.burst(V3(p.x - 1.9, .3, p.z + (Math.random() < .5 ? -.55 : .55)), ['#ffd27a', '#ff9a3a', '#fff'], 3, { spd: 2.2, size: .18, life: 300 }); }
            p.scr -= dt; if (p.scr <= 0 && !p.cpu) { p.scr = .22; C.tone(1300 + Math.random() * 300, 0, .2, 'square', .006, 1100); } }
          tg.set(i, p.stop ? `⭐ ${p.pts}` : `${brk ? '🔴' : '🟢'} ${Math.round(p.v * 8)} km/h${p.x < -near ? ` · 🏁 ${Math.round(-p.x)} m` : ''}`); });
        if (R.rain) rainStep(dt, st.camAt.x);
        frame(); st.camP.lerp(st.camT, 1 - Math.exp(-dt * 6)); tg.place(); return P.every(p => p.stop); });
      st._fzGo = false; ck.rm(); P.forEach(p => { p.gd.visible = false; p.hold = false; }); await sleep(450);
      let anyP = false;
      for (const [i, p] of P.entries()) { const d = p.x, ad = Math.abs(d); let s = ad < .4 ? 5 : ad < 1.2 ? 3 : ad < 2.5 ? 1 : 0; if (R.x2) s *= 2; p.pts += s; p.err += ad; if (G._shkAuto) console.log('SHK', r, i, d.toFixed(2), s, p.emer ? 'EMER' : '');
        const txt = ad < .4 ? '¡PERFECTO!' : ad < 1.2 ? '¡Bien!' : ad < 2.5 ? 'Cerca' : d > 0 ? '¡Te pasaste!' : '¡Muy corto!';
        pop(p, `${txt} +${s}⭐`, ad < .4 ? '#ffd23a' : ad < 1.2 ? '#7cf29a' : ad < 2.5 ? '#9fd0ff' : '#ff8a8a'); tg.set(i, `⭐ ${p.pts}`);
        if (ad < .4) { anyP = true; C.sfx.coin(3); act(p.mon, 'cheer', 1.4); st.burst(V3(p.x, 2.2, p.z), ['#ffd23a', '#fff', X().COLS[i]], 26, { spd: 3.5 }); p.zn.gold.material.color.set(0xffffff); setTimeout(() => p.zn.gold.material.color.set(0xffd23a), 400); }
        else if (ad < 1.2) { C.sfx.coin(1); act(p.mon, 'cheer', 1); } }
      if (anyP) hop(); tg.place(); await sleep(2000); }
    rain.visible = false; off(); const order = F.rankBy(n, i => P[i].pts * 100 - P[i].err); await sleep(200);
    const C2 = X(), w = P[order[0]]; act(w.mon, 'dance', 3); st.confetti(w.tr.getWorldPosition(V3()).add(V3(0, 3, 0)), 60); C2.sfx.fan(); await sleep(1600); tg.rm(); return order; } };
})();
