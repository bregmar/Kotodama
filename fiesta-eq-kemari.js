// Kotodama: «Kemari en Pareja» — minijuego 2 contra 2 de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// El kemari es el juego de la corte de Heian: mantener la pelota de piel (mari) en el aire pasándola con el pie.
// Cada pareja tiene su mari. Cuando la pelota va hacia ti, un aro de tu color se cierra bajo tus pies: toca justo cuando
// se cierra para devolverla a tu compañero («¡Ari!»). Bien a tiempo suma 1, perfecto suma 2. Si se cae, se pierde la racha.
// Si tocas antes de tiempo, tropiezas. Cada pase acelera la pelota. Gana la pareja que sume más en 35 segundos.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2;
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
const cvT = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

// pelota de kemari: piel de venado blanca, costura en cruz y cinta morada en la cintura
let MARI = null; const mariTex = () => MARI || (MARI = cvT(256, 128, (g, W, H) => { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, W, H); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,130,100,${rnd(.02, .07)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 3)); }
  g.fillStyle = '#5b2a86'; g.fillRect(0, H / 2 - 9, W, 18); g.strokeStyle = '#f2d27a'; g.lineWidth = 2; [H / 2 - 9, H / 2 + 9].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
  g.strokeStyle = '#8a6a4a'; g.lineWidth = 2; g.setLineDash([4, 4]); for (let k = 0; k < 4; k++) { const x = k * W / 4 + W / 8; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, H - 4); g.stroke(); } }));
const mari = color => { const TH = T(), E = EQ(), g = new TH.Group(); const b = E.mesh(new TH.SphereGeometry(.24, 24, 16), E.M(0xffffff, { map: mariTex(), roughness: .55 })); g.add(b);
  const k = E.mesh(new TH.TorusGeometry(.24, .045, 8, 30), E.M(color, { roughness: .5 })); k.rotation.x = Math.PI / 2; g.add(k); g.userData.b = b; return g; };

// cancha de kemari (mariba): arena rastrillada, cerca de bambú baja y los cuatro árboles de las esquinas (kakari)
const court = (st, sc, cx, cz, w, d, col) => { const TH = T(), E = EQ(), FX2 = G.FZ_FX2, mesh = E.mesh;
  const sand = cvT(512, 512, (g, W, H) => { g.fillStyle = '#e6d6b2'; g.fillRect(0, 0, W, H); for (let k = 0; k < 4000; k++) { g.fillStyle = ['#d8c7a0', '#efe2c4', '#cdbb92', '#f6ecd4'][k % 4]; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 2)); }
    g.strokeStyle = 'rgba(160,140,100,.35)'; g.lineWidth = 3; for (let y = 8; y < H; y += 22) { g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x * .02) * 2); g.stroke(); } }, [w / 4, d / 4]);
  const f = mesh(new TH.PlaneGeometry(w, d), E.M(0xffffff, { map: sand, roughness: .95 }), cx, .015, cz, false); f.rotation.x = -Math.PI / 2; sc.add(f);
  // orilla de madera pintada del color del equipo
  const rim = E.M(col, { roughness: .6 }); [[0, d / 2, w, .12], [0, -d / 2, w, .12], [w / 2, 0, .12, d], [-w / 2, 0, .12, d]].forEach(([x, z, a, b]) => sc.add(mesh(new TH.BoxGeometry(a, .1, b), rim, cx + x, .05, cz + z)));
  // cerca de bambú atrás
  const bam = E.M(0x8fae4a, { roughness: .55 }), knot = E.M(0x6f8a34, { roughness: .6 });
  for (let x = -w / 2; x <= w / 2 + .01; x += .9) { sc.add(mesh(new TH.CylinderGeometry(.045, .05, .9, 8), bam, cx + x, .45, cz - d / 2 - .4)); }
  [.35, .72].forEach(y => { const r = mesh(new TH.CylinderGeometry(.035, .035, w + .2, 8), knot, cx, y, cz - d / 2 - .4); r.rotation.z = Math.PI / 2; sc.add(r); });
};

TEAM.kemari = { n: 'Kemari en Pareja', e: '蹴', sz: ['2v2'], noFace: true, noFit: true, noDress: true,
  d: 'Cada pareja mantiene su pelota de kemari en el aire pasándosela con el pie. Cuando el aro de tu color se cierre a tus pies, toca para devolverla. Perfecto suma 2. Si se cae, se pierde la racha. Gana la pareja con más puntos en 35 segundos. En empate cuenta la mejor racha.',
  how: (i, pl, s) => 'Toca al cerrarse el aro. Perfecto +2, cuarto perfecto +' + (s?.st?.edicion==='e:kemari' ? 4 : 3) + '.',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#6fb6ff', '#d6efff', '#fff4e6'); st.setScene(sc);
    const kt = E.kit(S0), D = 35, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9;
    const ROW = [1.6, -3.6], HX = tall ? 1.9 : 2.5, CW = HX * 2 + 3.2, CD = 3.4;
    // cámara (antes del paisaje)
    const encuadrar = G.FZ_EQ_CAMPO?.(st, 1.24, -.78, .58, [[CW/2+.12,2,-5.3,3.3],[HX,5.1,-3.6,1.6]]);
    // suelo general (pasto del jardín) y canchas
    const gr = E.mesh(new TH.PlaneGeometry(60, 60), E.M(0x8fbf5a, { roughness: 1 }), 0, 0, -4, false); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    [0, 1].forEach(t => court(st, sc, 0, ROW[t], CW, CD, kt.hex(t)));
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'haru', { c: V3(0, 0, -6), back: V3(0, 0, -1), floorCol: '#8fbf5a', floorKind: 0, retex: true });
    const FX2 = G.FZ_FX2; if (FX2) { // los cuatro árboles de las esquinas, palacio de Heian al fondo y farolitos de piedra
      [['sakura', -CW / 2 - 1.4, 3.6], ['maple', CW / 2 + 1.4, 3.6], ['pine', -CW / 2 - 1.6, -6.4], ['sakura', CW / 2 + 1.6, -6.4]].forEach(([k, x, z]) => { const tr = FX2[k](); tr.position.set(x, 0, z); tr.scale.setScalar(k === 'pine' ? 1.1 : 1.25); sc.add(tr); });
      const h = FX2.hall({ w: 12, d: 5, post: 0xc8231c, roof: 0x3a3a40 }); h.position.set(0, 0, -11.5); h.scale.setScalar(1.15); sc.add(h);
      const PT = G.FZ_PARTS; if (PT && PT.lanternStone) [-CW / 2 - .2, CW / 2 + .2].forEach(x => { const l = PT.lanternStone(1); l.position.set(x, 0, -7.4); sc.add(l); }); }
    // jugadores: cada pareja frente a frente en su cancha
    const P = [], TM = [0, 1].map(t => ({ t, mem: S0.teams[t].slice(0, 2), pts: 0, streak: 0, best: 0 }));
    for (const tm of TM) for (let j = 0; j < tm.mem.length; j++) { const i = tm.mem[j], mon = await C.makeMon(S0.pl[i].c, 1.25); mon.userData.noFace = true; const x = (j ? 1 : -1) * HX; mon.position.set(x, 0, ROW[tm.t]); mon.rotation.y = j ? -Math.PI / 2 + .5 : Math.PI / 2 - .5; sc.add(mon);
      const ring = new TH.Mesh(new TH.RingGeometry(.86, 1, 48), new TH.MeshBasicMaterial({ color: kt.hex(tm.t), transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .04, ROW[tm.t]); sc.add(ring);
      const tgtR = new TH.Mesh(new TH.RingGeometry(.3, .38, 40), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); tgtR.rotation.x = -Math.PI / 2; tgtR.position.set(x, .045, ROW[tm.t]); sc.add(tgtR);
      const c = G.FZ_CPU(S0.pl[i]);
      if (!c) G.FZ_EQ_INSIGNIA?.(mon,i,kt.col(tm.t),1.88);
      P[i] = { i, mon, tm, j, x, ring, tgtR, cpu: c, lock: 0, sig: c ? G.FZ_K(c, 'b', .085) : 0, slip: c ? G.FZ_K(c, 'b', .07) : 0 }; }
    // pelotas: una por pareja, con sombra en la arena y estela
    TM.forEach(tm => { tm.ball = mari(kt.hex(tm.t)); tm.ball.scale.setScalar(1.16); sc.add(tm.ball); G.FZ_JUGO?.bola(tm.ball, { r: .28, estela: 0 }); const sh = new TH.Mesh(new TH.CircleGeometry(.26, 24), new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sc.add(sh); tm.sh = sh;
      // Costura de la cancha. Las puntas indican quién recibe y el
      // tinte dorado anuncia el cuarto pase desde el inicio del vuelo.
      const direccion = cvT(384,80,c => {
        c.lineJoin = 'round'; c.lineCap = 'round';
        for (let x=0;x<384;x+=64) {
          c.beginPath(); c.moveTo(x+12,12); c.lineTo(x+45,40); c.lineTo(x+12,68);
          c.lineWidth = 25; c.strokeStyle = '#45272f9c'; c.stroke();
          c.lineWidth = 17; c.strokeStyle = '#fff'; c.stroke();
        }
      });
      tm.rumbo = new TH.Mesh(new TH.PlaneGeometry(HX*2-2.4,.66),
        new TH.MeshBasicMaterial({map:direccion,transparent:true,depthWrite:false}));
      tm.rumbo.rotation.x = -Math.PI/2; tm.rumbo.position.set(0,.042,ROW[tm.t]);
      tm.rumbo.visible = false; sc.add(tm.rumbo);
      tm.trail = []; for (let k = 0; k < 7; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: kt.hex(tm.t), transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.5 - k * .05); sc.add(s); tm.trail.push(s); }
      tm.from = 0; tm.dur = 1.25; tm.k = 0; tm.state = 'wait'; tm.wait = .3; tm.reserva = null; tm.ball.position.set(-HX, .5, ROW[tm.t]); });
    const scb = E.score(S0, { cls: 'fq-kemari', lbl: t => kt.nm(t) });
    const marcar = tm => scb.set(tm.t, tm.pts, tm.streak % 4 === 3 ? 'Pase de oro' : tm.streak ? 'Racha ' + tm.streak : kt.nm(tm.t));
    const recv = (tm) => P[tm.mem[1 - tm.from]] || P[tm.mem[0]];
    let final=false;
    const launch = (tm, from, dur) => { tm.from = from; tm.dur = dur; tm.k = 0; tm.state = 'fly'; tm.reserva = null; tm.h = rnd(2.6, 3.4) + dur * .6 + (tm.streak % 4 === 3 ? .3 : 0); const r = recv(tm); if (r && r.cpu) { const late = Math.random() < r.slip ? (Math.random() < .5 ? -1 : 1) * rnd(.22, .4) : gauss() * r.sig; r.cpuAt = dur + late; } };
    const dropBall = (tm, why) => { tm.state = 'drop'; tm.wait = 1.15; tm.streak = 0; marcar(tm); tm.vy = 2.2; tm.vx = (tm.from ? -1 : 1) * 1.4; C.tone(220, 0, .22, 'sine', .08, 110); E.pop(st, tm.ball.position.clone().add(V3(0, .8, 0)), why || '¡Se cayó!', '#ffffff'); const r = recv(tm); if (r) act(r.mon, 'fall', .9); };
    const kick = (i, contacto = false) => { const p = P[i]; if (!p || !st._fzGo) return; const tm = p.tm; if (p.lock > 0 || (tm.reserva && !contacto)) return; const r = recv(tm); if (tm.state !== 'fly' || r !== p) { if (tm.state === 'fly' || tm.state === 'wait') { p.lock = .4; act(p.mon, 'hurt', .4); E.pop(st, p.mon.position.clone().add(V3(0, 2.1, 0)), 'Espera…', '#ffffff'); } return; }
      const tt = tm.k * tm.dur, e = contacto ? tm.reserva.e : tt - tm.dur; // negativo = antes de que llegue
      if (e < -.34) { p.lock = .45; act(p.mon, 'hurt', .4); E.pop(st, p.mon.position.clone().add(V3(0, 2.1, 0)), '¡Muy pronto!', '#ffffff'); return; }
      // Conserva la precisión original. El balón debe llegar al pie antes del pase.
      if (e < 0 && !contacto) { tm.reserva = { e }; return; }
      if (e > .2) return;
      const ae = Math.abs(e), perf = ae < .075, good = ae < .2; const oro = perf && tm.streak % 4 === 3;
      const pts = oro ? ((st.edicion==='e:kemari') ? 4 : 3) : perf ? 2 : 1; tm.pts += pts; tm.streak++; tm.best = Math.max(tm.best, tm.streak); marcar(tm);
      if (final && perf) st.toma?.destacar?.(oro?'¡Pase de oro!':'¡Pase perfecto!', '+'+pts+' · Racha de '+tm.streak,tm.ball.position,6);
      act(p.mon, 'jump', .45); p.mon.userData.hitK = .7; C.tone(perf ? 880 : 640, 0, .09, 'sine', .07); C.tone(perf ? 1320 : 960, .05, .12, 'sine', .04); if (K.noise) K.noise(0, .03, .06, 2400);
      st.grada?.dar(i,oro?'triunfo':perf?'alegria':'atento');
      if(perf) K.games?.FZ_TRAZO?.(st,tm.ball.position,oro?'flor':'abanico',oro?0xffb92c:kt.col(tm.t),oro?1.15:.77,false,p.j?2.46:.68);
      st.burst(tm.ball.position.clone(), perf ? ['#ffe08a', '#fff'] : [kt.col(tm.t), '#fff'], perf ? 14 : 7, { spd: 2.2, size: .3 });
      E.pop(st, tm.ball.position.clone().add(V3(0, .9, 0)), oro ? '¡Oro! +' + pts : perf ? '¡Ari! +2' : good ? '¡Ari! +1' : '+1', perf ? '#ffd25a' : kt.col(tm.t), perf ? 'big' : '');
      // El cuarto pase dibuja un globo. Se alarga el vuelo, sin ensanchar el instante perfecto.
      const sp = Math.max(.62, 1.22 - tm.streak * .045) * (good ? 1 : 1.12);
      launch(tm, p.j, sp + (tm.streak % 4 === 3 ? .13 : 0)); };
    const pads = E.tapPads(S0.pl, kick, 'Espera');
    for (const p of P) {
      const pad = p && pads.el[p.i];
      if (!pad) continue;
      p.pad = pad;
      p.label = pad.querySelector('b');
      pad.dataset.mari = 'espera';
      pad.style.setProperty('--equipo', kt.col(p.tm.t));
    }
    // Botón y diana comparten las ventanas del golpe. Solo escribir al cambiar de fase.
    const aviso = (p, fase, texto) => {
      if (!p.pad || p.pad.dataset.mari === fase) return;
      p.pad.dataset.mari = fase;
      p.label.textContent = texto;
    };
    const orientar = tm => {
      const r = tm.state === 'fly' ? recv(tm) : null;
      tm.rumbo.visible = !!r;
      tm.rumbo.rotation.z = tm.from ? Math.PI : 0;
      tm.rumbo.material.color.setHex(tm.streak % 4 === 3 ? 0xffaa09 : kt.hex(tm.t));
      tm.rumbo.material.opacity = .51 + .44 * Math.min(1,tm.k);
      for (const i of tm.mem) {
        const p = P[i];
        if (p !== r) {
          p.ring.material.opacity = p.tgtR.material.opacity = 0;
          aviso(p, 'espera', 'Espera');
          continue;
        }
        const falta = (1 - tm.k) * tm.dur;
        const doble = Math.abs(falta) < .075, listo = falta <= .34;
        const activo = !p.lock && listo;
        if (tm.reserva) aviso(p, 'tomado', '¡Listo!');
        else if (p.lock) aviso(p, 'espera', 'Espera');
        else if (doble) aviso(p, 'doble', tm.streak % 4 === 3 ? ((st.edicion==='e:kemari') ? '¡YA! ×4' : '¡YA! ×3') : '¡YA! ×2');
        else if (listo) aviso(p, 'patea', 'Patea');
        else if (tm.streak % 4 === 3) aviso(p, 'oro', 'Pase de oro');
        else aviso(p, 'prepara', 'Prepárate');
        const oro = activo && doble;
        if (p.oro !== oro || p.habiaReserva) { p.oro = oro; p.ring.material.color.setHex(oro ? 0xffb21d : kt.hex(tm.t)); }
        // Una reserva cambia de color en el pie receptor y permanece ahí
        // hasta el contacto. También lo ve quien juega sin botón en pantalla.
        if(tm.reserva) p.ring.material.color.setHex(0x60ffdb);
        p.ring.material.opacity = activo ? 1 : .68;
        p.ring.scale.setScalar(.75 + Math.min(1, Math.abs(falta) / .75) * .95);
        p.habiaReserva=!!tm.reserva; p.tgtR.scale.setScalar(1.98);
        p.tgtR.material.color.setHex(tm.streak % 4 === 3 ? 0xffba18 : 0xffffff);
        p.tgtR.material.opacity = activo ? .98 : .62;
      }
    };
    window._kmD = { TM, P, kick };
    await C.countdown(); st._fzGo = true; const reloj = F.clock(D);
    TM.forEach(tm => { tm.state = 'wait'; tm.wait = .3; });
    await F.runLoop(st, (t, dt) => {
      encuadrar?.(); // Una devolución perfecta no debe prolongar la partida después de cero.
      if (t >= D) { st._fzGo = false; return true; }
      reloj.set(t);
      if(t>D-3) {final=true; st.toma?.preparar?.(450);}
      P.forEach(p => { if (p) p.lock = Math.max(0, p.lock - dt); });
      TM.forEach(tm => { const b = tm.ball, z = ROW[tm.t];
        if (tm.state === 'wait') { tm.wait -= dt; b.position.set(P[tm.mem[tm.from]] ? P[tm.mem[tm.from]].x * .9 : -HX, .5 + Math.abs(Math.sin(t * 6)) * .2, z); if (tm.wait <= 0) { const kk = P[tm.mem[tm.from]]; if (kk) act(kk.mon, 'jump', .4); C.tone(520, 0, .08, 'sine', .05); launch(tm, tm.from, 1.3); } }
        else if (tm.state === 'fly') { tm.k += dt / tm.dur; const r = recv(tm), s = P[tm.mem[tm.from]] || r, x0 = s.x * .86, x1 = r.x * .86, k = Math.min(1, tm.k);
          b.position.set(x0 + (x1 - x0) * k, .5 + tm.h * Math.sin(k * Math.PI), z); b.rotation.z -= dt * 9 * (x1 > x0 ? 1 : -1);
          if (tm.reserva && tm.k >= 1) kick(r.i, true);
          else if (r.cpu && st._fzGo && r.cpuAt != null && tm.k * tm.dur >= r.cpuAt) { r.cpuAt = null; kick(r.i); }
          if (tm.state === 'fly' && tm.k * tm.dur > tm.dur + .2) { r.ring.material.opacity = 0; r.tgtR.material.opacity = 0; dropBall(tm); } }
        else if (tm.state === 'drop') { tm.wait -= dt; tm.vy -= 12 * dt; b.position.y = Math.max(.24, b.position.y + tm.vy * dt); if (b.position.y <= .24 && tm.vy < 0) tm.vy = -tm.vy * .4; b.position.x += tm.vx * dt; tm.vx *= Math.pow(.96, dt * 60); P.forEach(p => { if (p && p.tm === tm) { p.ring.material.opacity = 0; p.tgtR.material.opacity = 0; } });
          if (tm.wait <= 0) { tm.state = 'wait'; tm.from = 1 - tm.from; tm.wait = .35; } }
        orientar(tm);
        tm.sh.position.set(b.position.x, .03, z); tm.sh.scale.setScalar(Math.max(.5, 1.4 - b.position.y * .2)); tm.sh.material.opacity = Math.max(.08, .32 - b.position.y * .05);
        tm.trail.forEach((s, j) => { s.position.lerp(j ? tm.trail[j - 1].position : b.position, j ? 1 - Math.exp(-dt * 48) : 1); s.material.opacity = tm.state === 'fly' ? .35 - j * .045 : 0; }); });
      return false; });
    if (window._kmD?.TM === TM) delete window._kmD;
    st._fzGo = false; pads.off(); reloj.rm(); P.forEach(p => { if (p) { p.ring.material.opacity = 0; p.tgtR.material.opacity = 0; } });
    const win = TM[0].pts === TM[1].pts ? (TM[0].best === TM[1].best ? -1 : TM[0].best > TM[1].best ? 0 : 1) : TM[0].pts > TM[1].pts ? 0 : 1;
    if (win >= 0) { TM[win].mem.forEach(i => act(P[i].mon, 'cheer', 3)); st.confetti(V3(0, 4, ROW[win]), 50); }
    else P.forEach(p => act(p.mon, 'wave', 1));
    scb.finish(win, win >= 0 && TM[0].pts === TM[1].pts ? 'Racha ' + TM[win].best : '¡Victoria!');
    TM.forEach(tm => {
      tm.rumbo.visible = tm.ball.visible = tm.sh.visible = false;
      tm.trail.forEach(s => s.visible = false);
    });
    await E.cierre(st, win < 0 ? [] : TM[win].mem.map(i => P[i].mon), 1100); scb.rm(); return { win, sc: TM.map(tm => tm.pts) }; } };
})();
