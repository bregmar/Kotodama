// Kotodama: minijuegos de la Fiesta Kotodama, tanda 2 (diseños propios: pesca, taiko, caballitos, linternas, sumo, memoria)
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const koi = (c = 0xff7a1a) => { const TH = T(), g = new TH.Group(); const b = mesh(new TH.SphereGeometry(.35, 16, 12), Mt(c, { roughness: .3 })); b.scale.set(.6, .5, 1.3); g.add(b); const sp = mesh(new TH.SphereGeometry(.18, 10, 8), Mt(0xffffff)); sp.position.set(0, .12, .1); sp.scale.set(1, .5, 1.4); g.add(sp);
  const tail = mesh(new TH.ConeGeometry(.22, .4, 4), Mt(c)); tail.rotation.x = -Math.PI / 2; tail.position.z = -.55; tail.scale.x = .3; g.add(tail); g.userData.tail = tail; return g; };

// Señales de precisión de los cinco juegos.
const signal = (label, ink = '#075842') => `<b style="color:${ink};font-variant-numeric:tabular-nums">${label}</b>`;
const medianMs = times => {
  if (!times.length) return 2000;
  const a = times.slice().sort((x,y) => x-y), mid = Math.floor(a.length / 2);
  return (a[mid] + a[Math.floor((a.length-1)/2)]) / 2;
};
const nearest = (players, pos) => {
  let best = .95 * .95, pick = -1, tied = 0;
  players.forEach((p, i) => {
    const q = p.mon.position, d = (q.x-pos.x)**2 + (q.z-pos.z)**2;
    if (d < best) { pick = i; best = d; tied = 1; }
    else if (pick >= 0 && d === best && Math.random() < 1 / ++tied) pick = i;
  });
  return pick;
};

// ===================== 5) Pesca de koi (reflejos) =====================
// Orilla, ribera del canal y jardín del fondo en una sola malla de colores.
// El relieve de la ribera sigue un patrón local.
function riberaKoi(sc) {
  const B = G.FZ_FX2.B();
  const ola = k => .5 + .5 * Math.sin(2.41 * k + .45 * Math.sin(k));
  const piedras = [0x807677, 0x706975, 0x99918a, 0x766c68];
  for (let k=0; k<34; k++) {
    const a = k / 34 * 2 * Math.PI, r = rnd(.35,.6);
    B.add('ico', Math.cos(a)*7.1, .03, Math.sin(a)*7.1, 1.7*r, .9*r, 1.95*r, piedras[k%4], rnd(0,6));
  }
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, x = Math.cos(a), z = Math.sin(a);
    const l = .63 + .19 * ola(i), y = .25 + .1 * ola(i * 5);
    B.add('ico', x * 7, .02, z * 7, .87, y * 1.6, l, piedras[i%4], -a);
    if (z > -.76 && i%3) {
      B.add('ico', x * 7.23, .16, z * 7.23, .75, .2, .74, 0x6aab37, -a);
      for (let j=0; j<4; j++) {
        const b = a + .014 * (j - 2);
        B.add('cone', 7.48*Math.cos(b), .25, 7.48*Math.sin(b), .1, .39*ola(j+i)+.24, .1, j%2 ? 0x95d03b : 0x518f29, -a, .45*j-.6);
      }
    }
  }
  for (let i = 0; i < 48; i++) {
    const x = i * .8 - 19;
    for (const z of [-10.55, -17.53]) {
      B.add('ico', x, .04, z, 1.38, .35 + .21 * ola(i), .89, piedras[i%4], i);
      B.add('ico', x, .16, z - .22, 1.28, .34, .86, i%2 ? 0x75b442 : 0x5a9826, i);
    }
    const z = -20 - i%3;
    const altura = 2.9 + ola(i) * 4.35;
    B.add('cyl', x, altura*.34, z, .42, altura*.72, .4, 0x623524);
    const arce = i % 5 < 2;
    for (let j = 0; j < 3; j++) {
      const w = 3.9 - j*.92;
      B.add(arce ? 'ico' : 'cone', x, altura*(.5 + .2*j), z, w, 2.65, w,
        (arce ? [0xbc3624,0xf45821,0xffa532] : [0x125044,0x227454,0x539635])[j], i);
    }
    for (const s of [-1,1]) {
      const l = 2 + .9 * ola(i);
      B.add('ico', s * (10 + ola(i)), .5, -10 + i*.43, l, .96 + ola(i*7), l, i%2 ? 0x4da330 : 0x76be35, i);
    }
  }
  for (let i=0; i<7; i++) {
    B.add('ico', (i-3)*10, .4, -37 - i%2 * 4, 24, 13 + 15*ola(i), 21, i%2 ? 0x649896 : 0x557e8b, i);
  }
  sc.add(B.mesh({ao:.12}));
}
MINI.pesca = { n: 'Pesca de Koi', e: '🎣', d: 'Espera con calma… cuando el flotador se hunda y aparezca «¡PICA!», toca lo más rápido que puedas. Si tocas antes de tiempo, se te enreda la línea en esa ronda. Son cinco rondas. En empate gana la mediana de reacción más rápida.', how: () => '👆 Toca cuando pique',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#7cc8ff', '#d4f0ff', '#f6fff0'); st.setScene(sc); const n = S0.pl.length; const PA = G.FZ_PAIS && G.FZ_PAIS(st, sc, 'dia', { birds: true, land: [{ k: 'pagoda', a: -30, r: 55 }] });
    const jardin = PA && G.FZ_FX2 && localStorage.kFzAgua !== '0';
    const vivo = jardin && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Un suelo macizo a cota cero cortaba los cuerpos sumergidos.
    if (jardin) {
      const tierra = mesh(new TH.RingGeometry(6.86, 90, 80), Mt(0x78b749, {roughness: 1}));
      tierra.rotation.x = -Math.PI/2;
      sc.add(tierra);
    } else F.floor(sc, 0x7fb069, 120);
    const pond = PA ? G.FZ_PAIS.water(new TH.CircleGeometry(7, 64), { r: 7, koi: vivo, boyas: true, deep: vivo ? '#095f75' : null, shallow: vivo ? '#4cd8b2' : null }) : mesh(new TH.CircleGeometry(7, 48), Mt(0x2f8fc4, { roughness: .1, metalness: .2 })); pond.rotation.x = -Math.PI / 2; pond.position.y = .03; sc.add(pond);
    const rim = mesh(new TH.TorusGeometry(7, .35, 8, 48), Mt(0x9c978c)); rim.rotation.x = Math.PI / 2; rim.position.y = jardin ? -.16 : .1; sc.add(rim);
    // Distribuye los lotos fuera del carril de las boyas y sus anillos.
    const lotos = [[-5.48,-1.5],[-5.5,-.24],[-4.6,.48],[5.27,-2.65],[5.72,-1.49],[4.76,-.96],[-3.73,3.01],[-2.8,3.7],[-1.98,3.18],[4.01,2.39],[4.63,1.61]];
    if (PA) { // fondo del estanque, orilla de piedras, flores de loto y puente rojo detrás
      const bed = mesh(new TH.CircleGeometry(7, 48), Mt(0x1d3a3a, { roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = jardin ? -.83 : -.55; bed.scale.setScalar(jardin ? 1.28 : 1); sc.add(bed);
      if (jardin) riberaKoi(sc);
      else for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2, r = mesh(new TH.IcosahedronGeometry(rnd(.35, .6), 0), Mt(k % 3 ? 0x8f8a80 : 0x7a766c, { flatShading: true }), Math.cos(a) * 7.2, .15, Math.sin(a) * 7.2); r.scale.y = .55; r.rotation.y = rnd(0, 6); sc.add(r); }
      for (let k = 0; k < 6; k++) { const f = new TH.Group(); for (let j = 0; j < 7; j++) { const pe = mesh(new TH.SphereGeometry(.12, 8, 6), Mt(j % 2 ? 0xffc2d8 : 0xff9ec2, { emissive: 0x3a0a1a })); const a = j / 7 * 6.28; pe.position.set(Math.cos(a) * .1, .08, Math.sin(a) * .1); pe.scale.set(.7, 1.6, .7); pe.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); f.add(pe); }
        f.add(mesh(new TH.SphereGeometry(.06, 8, 6), Mt(0xffd45a), 0, .12, 0)); if (jardin) {
          const [x,z] = lotos[[0,2,3,6,8,10][k]];
          f.position.set(x + (x < 0 ? .34 : -.34), .06, z + .27);
        } else f.position.set(rnd(-5.5, 5.5), .06, rnd(-5.5, 1));
        sc.add(f); }
      const bri = G.FZ_PAIS.bridge(9, 1.8); bri.position.set(jardin ? 2.65 : 0, 0, -14); if (jardin) bri.rotation.y = .94; sc.add(bri); const pond2 = G.FZ_PAIS.water(new TH.PlaneGeometry(40, 7), { r: 30, koi: vivo }); pond2.rotation.x = -Math.PI / 2; pond2.position.set(0, .04, -14); sc.add(pond2); }
    const prem = localStorage.kFzPrem !== '0';
    let padM = Mt(0x3e9a4a); if (prem) { // hojas de loto con muesca, nervaduras y brillo húmedo
      const tx = X().canvasTex ? X().canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#5fb84e'); r.addColorStop(.8, '#3a8f3c'); r.addColorStop(1, '#2c6e30'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(200,240,150,.45)'; g.lineWidth = 2.5; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a + .15) * 70, 128 + Math.sin(a + .15) * 70, 128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(rnd(60, 200), rnd(60, 200), rnd(3, 7), 0, 7); g.fill(); } }) : null;
      padM = Mt(0xffffff, { map: tx, roughness: .35, side: 2 }); }
    for (let k = 0; k < (prem ? 11 : 8); k++) { const r = prem ? rnd(.45, .8) : .6, pad = mesh(prem ? new TH.CircleGeometry(r, 28, .35, Math.PI * 2 - .35) : new TH.CircleGeometry(.6, 16), padM); pad.rotation.set(-Math.PI / 2, 0, rnd(0, 6)); const [x,z] = jardin ? lotos[k] : [rnd(-5,5), rnd(-5,2)];
      pad.position.set(x, .05 + k * .001, z); sc.add(pad);
      if (prem && k % 4 === 1) { const bud = new TH.Group(); for (let j = 0; j < 6; j++) { const pe = mesh(new TH.SphereGeometry(.1, 10, 8), Mt(j % 2 ? 0xffd2e2 : 0xffa8c8, { emissive: 0x3a0a1a, roughness: .5 })); const a = j / 6 * 6.28; pe.position.set(Math.cos(a) * .05, .14, Math.sin(a) * .05); pe.scale.set(.6, 1.7, .6); pe.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); bud.add(pe); } bud.position.copy(pad.position); sc.add(bud); } }
    const KF = prem && G.FZ_KOIFISH, swim = []; for (let k = 0; k < (KF ? 9 : 7); k++) { const f = KF ? G.FZ_KOIFISH(G.FZ_KOIPAT[k % G.FZ_KOIPAT.length]) : koi([0xff7a1a, 0xffffff, 0xd7261e, 0xffc21a][k % 4]); if (KF) f.scale.setScalar(rnd(1.2, 1.7)); f.position.y = -.1; sc.add(f); swim.push({ f, a: rnd(0, 6), r: rnd(2, 5.5), s: rnd(.3, .6) }); }
    const br = G.FZ_PARTS.torii(1.2, 0xe03a2a); br.position.set(0, 0, -10.5); sc.add(br);
    // Mario (2026-12-17): no se veían todos (en vertical van más juntos para que quepan). Ahora pescan desde la orilla de atrás, de frente a la cámara, todos dentro de la vista
    const P = []; for (let i = 0; i < n; i++) { const a = -Math.PI * (.5 + (n > 1 ? (i / (n - 1) - .5) * (st.portrait ? .29 : .5) : 0)), x = Math.cos(a) * 7.7, z = Math.sin(a) * 7.7, fx = x * .55, fz = z * .55 + .6;
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(x, 0, z); mon.rotation.y = Math.atan2(fx - x, fz - z); sc.add(mon);
      // El mango nace al costado del pescador. La caña no atraviesa
      // la cara y conserva su longitud al recoger el sedal.
      const frente = new TH.Vector3(fx-x,0,fz-z).normalize();
      const base = new TH.Vector3(x,.61,z).addScaledVector(frente,.32);
      base.x += frente.z*.38;
      base.z -= frente.x*.38;
      const dir = new TH.Vector3(fx,1.74,fz).sub(base).normalize();
      const tip = base.clone().addScaledVector(dir,2.6);
      let rod; if (prem) { // caña de bambú con nudos, mango de hilo del color del jugador y anilla en la punta
        rod = new TH.Group(); const bam = Mt(0xc9b36a, { roughness: .45 }), knot = Mt(0x9a8040, { roughness: .5 }); rod.add(mesh(new TH.CylinderGeometry(.022, .05, 2.6, 10), bam)); for (let k = 1; k < 6; k++) rod.add(mesh(new TH.CylinderGeometry(.05 - k * .0055, .05 - k * .0055, .035, 10), knot, 0, -1.3 + k * .42, 0));
        rod.add(mesh(new TH.CylinderGeometry(.058, .058, .5, 12), Mt(col(i), { roughness: .8 }), 0, -1.02, 0)); [-1.27, -.77].forEach(y => rod.add(mesh(new TH.CylinderGeometry(.062, .062, .04, 12), Mt(0xd8a93a, { metalness: .8, roughness: .3 }), 0, y, 0)));
        const ring = mesh(new TH.TorusGeometry(.03, .008, 6, 12), Mt(0xd8a93a, { metalness: .8, roughness: .3 }), 0, 1.29, 0); rod.add(ring); }
      else rod = mesh(new TH.CylinderGeometry(.025, .05, 2.6, 6), Mt(0x6b4423));
      rod.position.copy(base).addScaledVector(dir, 1.3); rod.lookAt(tip); rod.rotateX(Math.PI / 2); sc.add(rod);
      const fl = new TH.Group(); if (prem) { // flotador uki: huso rojo y blanco con la punta del color del jugador
        const a1 = mesh(new TH.SphereGeometry(.13, 16, 12), Mt(0xffffff, { roughness: .3 }), 0, 0, 0); a1.scale.set(1, 1.5, 1); fl.add(a1); const a2 = mesh(new TH.SphereGeometry(.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), Mt(0xe0261e, { roughness: .3 }), 0, .001, 0); a2.scale.set(1.02, 1.52, 1.02); fl.add(a2);
        fl.add(mesh(new TH.CylinderGeometry(.13, .13, .02, 16), Mt(0x111111), 0, 0, 0)); fl.add(mesh(new TH.CylinderGeometry(.012, .012, .32, 6), Mt(col(i), { emissive: col(i), emissiveIntensity: .4 }), 0, .32, 0)); fl.add(mesh(new TH.SphereGeometry(.035, 8, 6), Mt(col(i), { emissive: col(i), emissiveIntensity: .5 }), 0, .49, 0)); }
      else { const fb = mesh(new TH.SphereGeometry(.16, 12, 8), Mt(0xffffff)); fl.add(fb); const ft = mesh(new TH.SphereGeometry(.12, 12, 8), Mt(col(i))); ft.position.y = .1; fl.add(ft); }
      fl.position.set(fx, .08, fz); sc.add(fl);
      if (vivo) {
        pond.material.uniforms.uBoyas.value[i].set(fx, fz);
      }
      if (jardin) mon.userData.tagY = 1.72;
      const lg = new TH.BufferGeometry().setFromPoints([tip, fl.position.clone()]), line = new TH.Line(lg, new TH.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); sc.add(line);
      P.push({ mon, fl, rod, tip, line, base, rumbo: Math.atan2(dir.x, dir.z), inclinacion: Math.asin(dir.y), pts: 0, times: [], tangled: false, hit: null, cpu: G.FZ_CPU(S0.pl[i]) }); }
    G.FZ_FIT(st, new TH.Vector3(0, .45, -3.65), 10.5, 7.5, jardin && st.portrait ? 4.85 : 6.8, -3.8); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'ready', bite = 0, ripple = 0;
    // Una ola breve avisa del amago. Antes el bucle anulaba el movimiento en el siguiente cuadro.
    // El koi que salta es uno de los que nadan. Tras la captura
    // regresa al estanque desde la boya, sin duplicar mallas ni texturas.
    const arco = (p,k) => {
      const angulo = p.inclinacion + .44*Math.sin(k*Math.PI);
      const largo = 2.6*Math.cos(angulo);
      p.tip.set(p.base.x+largo*Math.sin(p.rumbo),p.base.y+2.6*Math.sin(angulo),p.base.z+largo*Math.cos(p.rumbo));
      p.rod.position.copy(p.base).lerp(p.tip,.5);
      p.rod.lookAt(p.tip); p.rod.rotateX(Math.PI/2);
      const hilo = p.line.geometry.attributes.position;
      hilo.setXYZ(0,p.tip.x,p.tip.y,p.tip.z);
      hilo.needsUpdate=true;
    };
    const unirSedal = p => {
      const hilo=p.line.geometry.attributes.position, q=p.fl.position;
      hilo.setXYZ(1,q.x,q.y+.1,q.z); hilo.needsUpdate=true;
    };
    const salta = (p,s,k) => {
      const e = Math.sin(k*Math.PI);
      const f = s.f;
      f.position.lerpVectors(s.origen,s.destino,k);
      f.position.y += 1.48*e;
      // Al mostrar el flanco se ven las aletas y el dibujo del lomo.
      f.rotation.y = s.rumbo + s.giro*e;
      f.rotation.x = -.84*Math.cos(k*Math.PI);
      f.rotation.z = -.42*e;
      if (f.userData.wag) f.userData.wag(k,16);
      else f.userData.tail.rotation.y=.46*Math.sin(k*16);
      p.fl.position.copy(f.position);
      p.fl.position.y+=.22;
      arco(p,k);
      unirSedal(p);
    };
    let primera=true;
    // Todo el estanque usa el mismo reloj de juego, incluso los amagos
    // y la reacción de la CPU. Al pausar no se puede perder una captura.
    let relojPesca = 0;
    const tap = (i) => { const p = P[i]; if (p.tangled || p.hit != null || window.kPause?.paused) return; if (state === 'wait') { p.mon.userData.mood?.('wow',.7); p.tangled = true; st.grada?.dar(i,'pena'); C.sfx.lose(); tg.set(i, signal('Enredado', '#96243c')); tg.place(); p.mon.userData.hitK = .6; } else if (state === 'bite') {
      // Resolver en milisegundos aunque dos entradas caigan en el mismo cuadro.
      // La CPU espera su turno en el bucle, y puntúa por su reacción programada.
      const desdeCuadro = Math.max(0, Math.min(50, performance.now() - st.last || 0)) * (st.pace || 1);
      p.hit = p.cpu ? p.reaccion : Math.max(0, relojPesca - bite + desdeCuadro);
      if (p.hit > 1300) { p.hit = null; return; }
      p.times.push(p.hit); p.mon.userData.hitK = .6; tg.set(i, signal(Math.round(p.hit) + ' ms')); tg.place(); } };
    const off = C.pads(S0.pl, 'tap', tap), pulso = G.FZ_COMPAS(S0.pl);

    const swimF = (t, dt) => {
      if (vivo) {
        const u = pond.material.uniforms;
        u.uMordida.value = state === 'bite' ? (relojPesca - bite)/1000 : -1;
        u.uAmago.value = ripple/.08;
      }
      swim.forEach(s => {
        if (s.jugando) return;
        s.a += s.s * dt;
        const x = Math.cos(s.a), z = Math.sin(s.a);
        const y = jardin ? -.32 + .04 * Math.sin(1.3*t + s.a) : -.05;
        s.f.position.set(x * s.r, y, z * s.r * .8);
        s.f.rotation.y = Math.atan2(-z, .8*x);
        if (s.vuelta>0) {
          s.vuelta=Math.max(0,s.vuelta-dt*1.6);
          s.f.position.y -= .74*s.vuelta;
        }
        if (s.f.userData.wag) s.f.userData.wag(t + s.a, 7);
        else s.f.userData.tail.rotation.y = Math.sin(t * 8) * .4;
      });
      P.forEach((p, i) => {
        if (p.tangled) pulso(i, 'Enredo', 'aviso', 1);
        else if (p.hit != null) pulso(i, Math.round(p.hit) + ' ms', 'acierto', 1);
        else if (state === 'bite') pulso(i, '¡Pesca!', 'toca', 1 - (relojPesca - bite) / 1300);
        else pulso(i, state === 'show' ? 'Terminó' : ripple ? 'Amago' : 'Espera', 'espera', .12 + ripple);
        if (p.pescando) return;
        tg.guia?.(i,state==='bite' && !p.tangled && p.hit==null ? 1-(relojPesca-bite)/1300 : null);
        p.fl.position.y = .08 + Math.sin(t * 2 + i) * .03 - ripple - (state === 'bite' && p.hit == null ? .2 : 0);
        const a = p.line.geometry.attributes.position;
        a.setXYZ(1, p.fl.position.x, p.fl.position.y + .1, p.fl.position.z); a.needsUpdate = true;
      });
    };
    F.runLoop(st, (t, dt) => { relojPesca = t * 1000; ripple = state === 'wait' ? Math.max(0, ripple - dt * .34) : 0; swimF(t, dt); return !S0.st || state === 'end'; });
    await C.countdown();
    for (let r = 0; r < 5; r++) { P.forEach((p, i) => { p.tangled = false; p.hit = null; tg.set(i, p.pts + ' koi'); }); tg.place(); state = 'ready'; await C.banner(`Ronda ${r + 1} de 5`, 700); state = 'wait';
      const wait = (st.edicion==='g:pesca') ? rnd(2.35,4.1) : rnd(1.6, 4.2);
      const amagos = (st.edicion==='g:pesca') ? [rnd(.4,.74),wait-rnd(.48,.93)] : Array.from({length:ri(3)}, () => rnd(.35, wait - .42)).sort((a,b)=>a-b);
      await F.runLoop(st, t => {
        if (amagos.length && t >= amagos[0]) {
          amagos.shift(); ripple = .08;
          C.tone(260, 0, .08, 'sine', .08);
          P.forEach((p,i) => {
            if (p.cpu && Math.random() < G.FZ_P(p.cpu, .1)) tap(i);
          });
        }
        return t >= wait;
      });
      state = 'bite'; bite = relojPesca; C.sfx.go(); C.banner('<b class="big">¡PICA!</b>', 700, 'cd');
      P.forEach((p,i) => {
        if (p.cpu) p.reaccion = G.FZ_T(p.cpu, rnd(260, 620));
        // Seis gotas al picar de verdad. El señuelo mantiene sólo sus ondas.
        if (!p.tangled) G.FZ_HUELLA?.(st,i,p.fl,'M-14 10C-12-14 0-9 0-17C14-1 7 12-14 10Z','#00bff7',6,1.5,.19,-.12);
        if (!p.tangled) st.burst(p.fl.position.clone(), ['#77eaff','#fff'], 8, {spd:1.2, size:.18});
      });
      await F.runLoop(st, t => {
        P.forEach((p,i) => { if (p.cpu && t * 1000 >= p.reaccion) tap(i); });
        return t >= 1.3;
      });
      state = 'show';
      // Dos pulsaciones en el mismo milisegundo ganan el punto, sin ventaja para el primer asiento.
      const best = Math.min(...P.map(p => p.hit == null ? Infinity : Math.round(p.hit)));
      if (Number.isFinite(best)) {
        const won = [];
        P.forEach((p, i) => {
          st.grada?.dar(i,p.hit==null?'pena':Math.round(p.hit)===best?'triunfo':'susto');
          if (p.hit == null || Math.round(p.hit) !== best) return;
          const from=p.fl.position.clone(), to=p.base.clone().lerp(from,.34).setY(1.24);
          let mejor=Infinity, s;
          for (const candidato of swim) {
            const d=candidato.f.position.distanceToSquared(from);
            if (!candidato.jugando && d<mejor) { s=candidato; mejor=d; }
          }
          s.jugando=p.pescando=true;
          s.origen=from; s.destino=to; s.giro=to.x>0 ? -1.18 : 1.18;
          s.rumbo=Math.atan2(to.x-from.x,to.z-from.z);
          p.mon.userData.mood?.('smile',1.12);
          p.pts++; won.push({ p,s,from,to });
          salta(p,s,0);
          st.burst(from,['#c4fbff','#66cbe8','#fff'],Math.ceil(16/n),{spd:1.55,size:.21});
          tg.set(i, signal('+1 · ' + best + ' ms'));
        });
        G.FZ_OIDO?.marcador?.(P, 'pts');
        tg.place(); C.sfx.coin(2);
        // Solo una captura individual admite el plano corto. Con un empate
        // se ven todos los peces. La toma usa la pausa que ya tenía el juego.
        const { from, to } = won[0];
        if (r===4) st.toma?.preparar?.(1000);
        await F.instante(st, 1120, {
          cuando: (primera || r===4) && won.length===1,
          foco: from.clone().setY(1.38), hasta: to, alto: 1.94, ancho: 2.2,
          giro: to.x < 0 ? -.24 : .24, elevacion: .32, distancia: .48, tags: tg
        }, async () => {
          primera=false;
          await st.tween(720,k=>{
            for (const {p,s} of won) salta(p,s,k);
          },k=>k);
          if (r===4) st.toma?.destacar?.('Último koi',best+' ms de reacción',won.length===1?to:null,4);
          await st.tween(400,k=>{
            for (const {p,s,from,to} of won) {
              s.f.position.lerpVectors(to,from,k);
              s.f.position.y+=.38*Math.sin(Math.PI*k)-.57*k;
              s.f.rotation.x=.84+.36*Math.sin(k*Math.PI);
              s.f.rotation.y=s.rumbo+Math.PI*k;
              p.fl.position.lerpVectors(to,from,k);
              p.fl.position.y+=.22*(1-k);
              unirSedal(p);
            }
          });
          for (const {p,s,from} of won) {
            s.jugando=p.pescando=false;
            s.a=Math.atan2(from.z/.8,from.x);
            s.r=Math.hypot(from.x,from.z/.8);
            s.vuelta=.62;
            s.f.rotation.set(0,0,0);
            st.burst(from,['#bcfcff','#fff','#3dd6ff'],Math.ceil(18/won.length),{spd:2.2});
            p.mon.userData.hitK=.55;
          }
        });
        await sleep(420);
      } else {
        await C.banner('Nadie atrapó al koi…', 800); await sleep(900);
      }
    }
    state = 'end'; off(); P.forEach((p, i) => tg.set(i, p.pts + ' koi' + (p.times.length ? ' · ' + Math.round(medianMs(p.times)) + ' ms' : ''))); tg.place(); const order = F.rankBy(n, i => P[i].pts * 10 - Math.round(medianMs(P[i].times)) / 1000);
    // Depositar las cañas en la orilla antes de acercarse a las caras.
    // El sedal sigue unido a la punta y el bambú mantiene su longitud.
    const recoger = k => {
      for (const { base, rumbo, inclinacion, rod, tip, line } of P) {
        const angulo = inclinacion * (1 - k), largo = 2.6 * Math.cos(angulo);
        const y = base.y - k * (base.y - .19);
        tip.set(base.x + largo * Math.sin(rumbo), y + 2.6 * Math.sin(angulo), base.z + largo * Math.cos(rumbo));
        rod.position.set(base.x, y, base.z).lerp(tip, .5);
        rod.lookAt(tip); rod.rotateX(Math.PI / 2);
        const hilo = line.geometry.attributes.position;
        hilo.setXYZ(0, tip.x, tip.y, tip.z); hilo.needsUpdate = true;
      }
    };
    await F.remate(st, P, order, 1300, { tags: tg, recoger, festejo: order.sc[0] > 0 });
    tg.rm(); return order;
  } };

// ===================== 6) Tambores taiko (ritmo) =====================
// Brenda (2026-12-18): cuatro calificaciones (Perfecto, Casi perfecto, Bueno, Malo), todas las vías iguales y que bajen darumas del color de cada jugador
// Con dos notas a medio pulso no debe ganar una nota ya perdida
// frente a otra aún puntuable. La ventana es la misma que muestra el aro.
const notaCercana = (notas, ahora) => {
  let mejor = null, distancia = TK_J[3][2];
  for (const q of notas) {
    if (q.tn - ahora >= distancia) break;
    if (q.done) continue;
    const d = Math.abs(q.tn - ahora);
    if (d < distancia) { mejor = q; distancia = d; }
  }
  return mejor;
};
const TK_J = [['perf', 'Perfecto', .05, 5], ['casi', '¡Casi!', .1, 3], ['bien', 'Bueno', .17, 1], ['malo', 'Intenta', .26, 0]];
const tkCss = () => { if (document.getElementById('fz-tk-css')) return; const s = document.createElement('style'); s.id = 'fz-tk-css';
  s.textContent = `.fz-tag.fz-tkj{background:none;box-shadow:none;border:0;padding:0;font:900 clamp(15px,2.6vw,24px)/1 system-ui;letter-spacing:.02em;white-space:nowrap;opacity:0;transform:translate(-50%,-50%) scale(.6);-webkit-text-stroke:5px #2a1608;paint-order:stroke fill;text-shadow:0 3px 0 #2a1608,0 6px 12px rgba(0,0,0,.45)}
.fz-tag.fz-tkj.go{animation:fzTkJ .8s cubic-bezier(.2,1.6,.4,1) both}
.fz-tkj .perf{color:#ffd23a;font-size:1.15em}
.fz-tkj .casi{color:#ffe9a8}.fz-tkj .bien{color:#9fe7ff}.fz-tkj .malo{color:#ff8a8a}
@keyframes fzTkJ{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}70%{opacity:1;transform:translate(-50%,-80%) scale(1)}100%{opacity:0;transform:translate(-50%,-110%) scale(.95)}}`;
  document.head.appendChild(s); };

// ---------- piezas premium de Don-Don Taiko: nagadō-daiko de barril con tachuelas, mitsudomoe, asas y base de madera ----------
const taikoKit = () => { const TH = T(), C = X(), FX2 = G.FZ_FX2;
  const B = FX2.B(), R0 = .74, R1 = .86, HL = .6, N = 8; // barril que se abomba al centro (eje y; luego se acuesta)
  for (let k = 0; k < N; k++) { const y0 = -HL + k * 2 * HL / N, y1 = y0 + 2 * HL / N, r = (y) => R0 + (R1 - R0) * (1 - (y / HL) ** 2); B.addG(new TH.CylinderGeometry(r(y1), r(y0), y1 - y0, 32, 1, true), 0, (y0 + y1) / 2, 0, 0, k % 2 ? 0x9a3a16 : 0x8e3412); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; B.add('box', Math.cos(a) * (R1 - .005), 0, Math.sin(a) * (R1 - .005), .012, 1.05, .03, 0x6a2408, -a); } // juntas de las duelas
  [-1, 1].forEach(sd => { B.addG(new TH.CylinderGeometry(R0 + .03, R0 + .03, .08, 32, 1, true), 0, sd * (HL + .02), 0, 0, 0xefe3c4); // orilla de piel
    for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2; B.add('sph', Math.cos(a) * (R0 + .045), sd * (HL - .03), Math.sin(a) * (R0 + .045), .05, .05, .05, 0xe8c25a); } }); // tachuelas byō
  [-1, 1].forEach(sd => { B.add('box', sd * (R1 + .03), 0, 0, .06, .16, .12, 0xc9a040).add('tor', sd * (R1 + .1), 0, 0, .3, .3, .3, 0xd9b050, 0, 0, Math.PI / 2); }); // asas kan
  const barrel = B.mesh({ m: { flatShading: false, roughness: .35, metalness: .1 } });
  const skinTex = C.canvasTex(512, 512, (c, w) => { const cx = w / 2; const g = c.createRadialGradient(cx, cx, 30, cx, cx, cx); g.addColorStop(0, '#fbf3dc'); g.addColorStop(.85, '#efe1bd'); g.addColorStop(1, '#c9b38a'); c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.save(); c.translate(cx, cx); const R = 150; c.fillStyle = '#c8241c'; // mitsudomoe
    for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI * 2 / 3); c.translate(0, -R * .48); c.rotate(2); const r = R * .46; c.beginPath(); c.arc(0, 0, r, Math.PI / 2, Math.PI * 3 / 2); c.arc(0, -r / 2, r / 2, Math.PI * 3 / 2, Math.PI / 2); c.arc(0, r / 2, r / 2, Math.PI * 3 / 2, Math.PI / 2, true); c.fill(); c.restore(); } c.restore();
    c.strokeStyle = 'rgba(120,80,30,.35)'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cx, cx - 30, 0, 7); c.stroke(); });
  const skinM = new TH.MeshStandardMaterial({ map: skinTex, roughness: .75 }), skinG = new TH.CircleGeometry(R0 + .02, 40);
  const S = FX2.B(), wd = 0x4a2c18, wd2 = 0x3a2010; // base: dos caballetes con travesaño
  [-1, 1].forEach(sd => { const z = sd * .38; S.add('box', -.55, .3, z, .1, .66, .12, wd, 0, 0, -.5).add('box', .55, .3, z, .1, .66, .12, wd, 0, 0, .5).add('box', 0, .05, z, 1.7, .1, .16, wd2).add('box', 0, .5, z, 1.1, .1, .14, wd2)
    .add('box', -.45, .56, z, .2, .16, .18, wd2).add('box', .45, .56, z, .2, .16, .18, wd2); });
  S.add('box', 0, .5, 0, .08, .08, .8, wd2); const stand = S.mesh({ noise: .06, m: { roughness: .7 } });
  const drum = () => { const g = new TH.Group(), d = new TH.Group(); d.position.y = 1.32; d.rotation.x = Math.PI / 2; d.add(barrel.clone()); g.add(d);
    [-1, 1].forEach(sd => { const sk = new TH.Mesh(skinG, skinM); sk.position.set(0, 1.32, sd * (HL + .045)); sk.rotation.y = sd > 0 ? 0 : Math.PI; g.add(sk); });
    g.add(stand.clone());
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  // vía de madera lacada oscura con vetas y tablones
  const laneTex = C.canvasTex(256, 1024, (c, w, h) => { c.fillStyle = '#2a1712'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { c.strokeStyle = `rgba(${Math.random() < .5 ? '90,50,30' : '20,8,4'},${Math.random() * .35})`; c.lineWidth = Math.random() * 2 + .5; const x = Math.random() * w; c.beginPath(); c.moveTo(x, Math.random() * h); c.lineTo(x + (Math.random() - .5) * 4, Math.random() * h); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.45)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,200,120,.0)'); g.addColorStop(.5, 'rgba(255,200,120,.12)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  // aro dorado de metal sobre el aro plano (se ve 3D y brilla)
  const grG = new TH.TorusGeometry(.8, .05, 10, 48), grM = new TH.MeshStandardMaterial({ color: 0xffd25a, metalness: .9, roughness: .25, emissive: 0x6a4a00, emissiveIntensity: .6 });
  const goldRing = () => { const m = new TH.Mesh(grG, grM); m.rotation.x = -Math.PI / 2; return m; };
  return { drum, laneTex, goldRing }; };
MINI.taiko = { n: 'Tambores Taiko', e: '🥁', d: 'Bajan darumas de tu color por tu vía. Toca justo cuando lleguen al aro dorado: Perfecto, Casi perfecto, Bueno o Malo. ¡Encadena perfectos para sumar más!', how: () => '👆 Toca al ritmo',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a1a4a', '#6a3a7a', '#ff9a6b'); st.setScene(sc); const n = S0.pl.length, W = 2.6, L = 14, SPD = 7; tkCss();
    const PA = G.FZ_PAIS && G.FZ_PAIS(st, sc, 'noche', { hanabi: true, lanterns: true, r: 170 }); if (PA) G.FZ_PAIS.set(st, sc, 'festival', { z0: -6.5, night: true, yagura: true });
    F.floor(sc, 0x3a2a2a, 80); if (!PA) for (let k = 0; k < 14; k++) { const ch = C.emojiSprite('🏮', 1.3); ch.position.set(-14 + k * 2.2, 6 + Math.sin(k) * .4, -10); sc.add(ch); }
    const P = []; const bpm = 116, beat = 60 / bpm; const chart = [];
    // Cuatro frases de ocho pulsos. Primera vuelta regular y después
    // redobles cortos. Las pausas dejan ver el inicio de la frase siguiente.
    const frases = (st.edicion==='g:taiko') ? [
      [0,1,2,3,4,5,6], [0,.5,2,2.5,4,5,6], [0,1,2,3,4,4.5,6,6.5], [0,.5,2,2.5,4,4.5,6,7]
    ] : [[0,1,2,3,4,5,6], [0,1,2,2.5,3,4,5,6],
      [0,1,1.5,2,3,4,4.5,5,6], [0,.5,1,2,3,3.5,4,5,5.5,6,7]];
    frases.forEach((frase,j) => frase.forEach(p => chart.push(1.5 + beat * (8*j + p))));
    // materiales compartidos: todas las vías, aros y tambores se ven exactamente iguales
    const mLane = Mt(0x2a1a14, { roughness: .55 }), mEdge = Mt(0xd9a630, { roughness: .3, metalness: .7 }), mTie = Mt(0x3a2418, { roughness: .8 }), mBody = Mt(0x8a3a1a, { roughness: .45 }), mSkin = Mt(0xf3e9d2, { roughness: .7 }), mRing = new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .95 }), mIn = new TH.MeshBasicMaterial({ color: 0x4a3626 });
    const gLane = new TH.PlaneGeometry(W * .8, L), gEdge = new TH.BoxGeometry(.08, .06, L), gTie = new TH.BoxGeometry(W * .8, .02, .1), gRing = new TH.RingGeometry(.62, .8, 40), gIn = new TH.CircleGeometry(.62, 40);
    // Aro de aproximación: la distancia al oro mide el tiempo que falta.
    const pulsoGeo = new TH.RingGeometry(.83, .91, 40);
    const pulsoMat = new TH.MeshBasicMaterial({ color: 0xfff0a3, transparent: true, opacity: .9, depthWrite: false });
    const pulsoBien = new TH.MeshBasicMaterial({ color: 0x7dffdc, depthWrite: false });
    const DAR = !!G.FZ_DARUMA3D, POOL = 10, TKP = PREM && G.FZ_FX2 ? taikoKit() : null; if (TKP) { mLane.map = TKP.laneTex; mLane.color.set(0xffffff); mLane.needsUpdate = true; }
    for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W);
      const lane = mesh(gLane, mLane); lane.rotation.x = -Math.PI / 2; lane.position.set(x, .02, -L / 2 + 1); sc.add(lane);
      [-1, 1].forEach(sd => sc.add(mesh(gEdge, mEdge, x + sd * W * .4, .05, -L / 2 + 1))); for (let z = 0; z < L; z += 1.4) sc.add(mesh(gTie, mTie, x, .03, 1 - z - .7));
      const drumG = new TH.Group(); drumG.position.set(x, 0, 2.3); sc.add(drumG); if (TKP) drumG.add(TKP.drum()); else { const body = mesh(new TH.CylinderGeometry(.85, .85, 1, 24), mBody); body.rotation.x = Math.PI / 2; body.position.y = 1; drumG.add(body); const skin = mesh(new TH.CircleGeometry(.8, 24), mSkin); skin.position.set(0, 1, -.51); skin.rotation.y = Math.PI; drumG.add(skin); }
      const ring = mesh(gRing, mRing); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .06, 0); sc.add(ring); if (TKP) { const gr = TKP.goldRing(); gr.position.set(x, .07, 0); sc.add(gr); } const inn = mesh(gIn, mIn); inn.rotation.x = -Math.PI / 2; inn.position.set(x, .05, 0); sc.add(inn); ring.userData.tagY = 1.3;
      const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(x, 0, 3.5); mon.userData.tagY = -.68; mon.rotation.y = Math.PI; sc.add(mon);
      // darumas del color del jugador (unos pocos que se reciclan: así no se llena la memoria del iPad)
      const pool = []; for (let k = 0; k < POOL; k++) { let d; try { d = DAR ? G.FZ_DARUMA3D({ col: col(i), s: .4, eyes: 2, lite: true }) : null; } catch (_) { d = null; } if (!d) { d = new TH.Group(); const b = mesh(new TH.SphereGeometry(.32, 16, 12), Mt(col(i), { roughness: .25 })); b.scale.y = 1.15; b.position.y = .36; d.add(b); }
        d.visible = false; d.position.set(x, 0, -L); sc.add(d); pool.push(d); }
      const notes = chart.map(tn => ({ tn, done: false, d: null }));
      const guia = mesh(pulsoGeo, pulsoMat, x, .09, 0);
      guia.rotation.x = -Math.PI / 2; guia.visible = false; sc.add(guia);
      P.push({ x, mon, ring, guia, ultimo: -1, notes, pool, sc: 0, combo: 0, cnt: [0, 0, 0, 0], cpu: G.FZ_CPU(S0.pl[i]), skill: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'b', rnd(.05, .14)) }); }
    const free = (q) => { if (q.d) { q.d.visible = false; q.d.userData.busy = false; q.d = null; } };
    // Mario (2026-12-17): los de las orillas no se veían; cámara más lejos y más desde arriba para ver cuándo la nota pasa por el círculo
    { const a = (st.cam && st.cam.aspect) || 1.4, tf = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360), half = (n - 1) * W / 2 + 2, D = Math.max(half / (tf * a), 6.6 / tf) * 1.1, el = 52 * Math.PI / 180, pz = st.portrait ? 1.3 : 1, ph = st.portrait ? 1.25 : 1;
      st.look(new TH.Vector3(0, 0, -.6), D * Math.cos(el) / pz, D * Math.sin(el) / ph); st.camP.copy(st.camT); }
    const tg = F.tags(st, P.map(p => p.mon), 'sm fz-tfoot'), jg = F.tags(st, P.map(p => p.ring), 'fz-tkj'); let now = 0;
    const judge = (i, k, delta = 0) => { st.grada?.dar(i,!k?'triunfo':k===3?'pena':'alegria'); const p = P[i], [cls, txt] = TK_J[k]; p.cnt[k]++; const hint = !k ? '' : delta === 0 ? 'Sin tocar' : delta < 0 ? 'Antes' : 'Tarde';
      if (k !== 3) G.FZ_OIDO?.marcador?.(P);
      if (k<2 && Math.abs(now-chart[chart.length-1])<.21)
        st.toma?.destacar?.('Último golpe', k===0?'¡Ritmo perfecto!':'¡A tiempo!',p.ring.position,5);
      tg.set(i, `<b>${p.sc}</b>${p.combo >= 4 ? ' · Racha ' + p.combo : ''}`);
      jg.set(i, `<span class="${cls}">${txt}${hint ? '<small style="display:block;text-align:center;font-size:.78em;margin-top:5px">'+hint+'</small>' : ''}</span>`);
      const box = document.querySelectorAll(".fz-tag.fz-tkj")[i]; if (box) { box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); } jg.place(); };
    const tap = (i) => {
      const p = P[i];
      // Evita dos pulsos del mismo golpe (táctil + botón o rebote).
      // El intervalo mínimo entre notas del patrón es de 259 ms.
      if (now - p.ultimo < .095) return;
      p.ultimo = now;
      C.tone(90, 0, .18, 'sine', .25, 55); p.mon.userData.hitK = .6; p.ring.scale.setScalar(1.3);
      const nt = notaCercana(p.notes, now);
      // Fuera de ventana el tambor suena, pero la nota pendiente no
      // se juzga otra vez ni se corta una racha con un fallo fantasma.
      if (!nt) return;
      // Un golpe anticipado no puede comerse la siguiente nota de una
      // pareja cuando el primer golpe acaba de entrar en el aro.
      if (nt.tn-now>=TK_J[2][2] && now-p.acierto<.215) return;
      if (Math.abs(nt.tn-now)<TK_J[2][2]) p.acierto=now;
      nt.done = true; const e = Math.abs(nt.tn - now), k = TK_J.findIndex(j => e < j[2]); const pts = TK_J[k][3];
      if (k === 3) p.combo = 0; else { p.sc += pts + (k === 0 ? Math.min(3, Math.floor(p.combo / 4)) : 0); p.combo = k <= 1 ? p.combo + 1 : 0; }
      judge(i, k, now - nt.tn);
      // Tambores en cruz. Se ensancha en cada golpe exacto de la cadena.
      if (k===0) G.FZ_HUELLA?.(st,i,p.ring,'M-11-5L-6-12L9-12L13 0L8 9L-8 9ZM-10-2L12-2Z','#fa4852',4,1.56+Math.min(.8,p.combo*.05),.04,0);
      if (k===0 && p.combo && p.combo%4===0) {
        p.eco=.38; p.mon.userData.mood?.('smile',.55);
        if (!p.cpu) C.tone(440,.075,.14,'triangle',.045);
      }
      const d = nt.d; if (d && k < 3) { const from = d.position.clone(); d.userData.busy = true; nt.d = null; st.tween(260, (u) => { d.position.set(from.x, from.y + Math.sin(u * Math.PI) * 1.2 + u * .6, from.z - u * .4); d.scale.setScalar(1 - u * .8); d.rotation.y = u * 6; }).then(() => { d.visible = false; d.scale.setScalar(1); d.userData.busy = false; }); } else free(nt);
      if (k < 3) st.burst(new TH.Vector3(p.x, .6, 0), k === 0 ? ['#ffd45a', '#fff', X().COLS[i]] : [X().COLS[i], '#fff'], [22, 14, 8][k], { spd: 3, size: .4 }); };
    P.forEach((p, i) => tg.set(i, '0')); tg.place();
    await C.countdown();
    const off = C.pads(S0.pl, 'tap', tap), ck = F.clock(21), pulso = G.FZ_COMPAS(S0.pl);
    let lastBeat = -1; await F.runLoop(st, (t, dt) => { now = t; ck.set(t); const b = Math.floor((t - 1.5) / beat);
      if (b===29) st.toma?.preparar?.(1700);
      if (b !== lastBeat && b >= 0 && b < 32) { lastBeat = b; X().tone(b % 8 ? 55 : 88, 0, .12, 'sine', b % 8 ? .065 : .13); }
      P.forEach((p, i) => { p.ring.scale.multiplyScalar(Math.pow(.02, dt)); if (p.ring.scale.x < 1) p.ring.scale.setScalar(1);
        p.eco = Math.max(0,(p.eco||0)-dt);
        if (p.eco>0) p.ring.scale.setScalar(1+.26*Math.sin(Math.PI*p.eco/.38));
        let proxima = notaCercana(p.notes, t);
        if (!proxima || t - proxima.tn >= TK_J[2][2]) proxima = p.notes.find(q => !q.done && q.tn > t);
        const delta = proxima ? proxima.tn - t : Infinity;
        const tocar = Math.abs(delta) < TK_J[2][2];
        p.guia.visible = delta < beat;
        if (p.guia.visible) {
          p.guia.material = tocar ? pulsoBien : pulsoMat;
          p.guia.scale.setScalar(1 + .6 * Math.max(0, delta) / beat);
        }
        const doble = proxima && p.notes.some(q => !q.done && q.tn > proxima.tn && q.tn - proxima.tn < beat * .6);
        if (!p.cpu) pulso(i, tocar ? (doble ? '¡Doble!' : '¡Toca!') : delta === Infinity ? 'Fin' : 'Ritmo', tocar ? 'toca' : 'espera', 1 - Math.abs(delta) / beat);
        tg.guia?.(i,proxima ? (1-delta/beat)*.75 : null,.75-.75*TK_J[2][2]/beat,.75+.75*TK_J[2][2]/beat,delta<0 && !tocar);
        p.notes.forEach(q => { if (q.done) return; const dz = (q.tn - t) * SPD; if (dz > L) return;
          if (t - q.tn > TK_J[3][2]) { q.done = true; free(q); p.combo = 0; judge(i, 3); return; } // se pasó: «Malo»
          if (!q.d) { q.d = p.pool.find(d => !d.visible && !d.userData.busy) || null; if (!q.d) return; q.d.visible = true; }
          const d = q.d; d.position.set(p.x, Math.abs(Math.sin(dz * 1.1)) * .25, -dz); d.rotation.set(-.35, 0, Math.sin(dz * 1.1) * .18); /* un poco de cara a la cámara, bamboleándose */ });
        // la compu decide de antemano cuándo tocar cada daruma (con el reloj del juego, no con setTimeout: así no se desfasa si el aparato va lento)
        if (p.cpu) p.notes.forEach(q => { if (q.plan == null) q.plan = Math.random() < G.FZ_P(p.cpu, .92) ? q.tn + rnd(-p.skill, p.skill) : -1; if (q.plan > 0 && t >= q.plan) { q.plan = -1; if (!q.done) tap(i); } }); });
      tg.place(); jg.place(); return t > 21; });
    off(); ck.rm(); jg.rm(); P.forEach((p, i) => tg.set(i, `<b>${p.sc}</b> pts · ${p.cnt[0]} perfectos`)); tg.place(); const order = F.rankBy(n, i => P[i].sc);
    await F.remate(st, P, order, 1600, { tags: tg, toma: { desde: .12, hasta: .89, giro: .28 }, festejo: order.sc[0] > 0 });
    tg.rm(); return order;
  } };

// ===================== 7) Carrera de caballitos (alternar) =====================

// ---------- piezas premium de la Carrera de Caballitos (pista de tierra, vallas de concurso, barandal y meta) ----------
// localStorage.kFzPrem = '0' vuelve a las piezas viejas (fotos de antes)
const PREM = (() => { try { return localStorage.kFzPrem !== '0'; } catch (_) { return true; } })();
// tierra rastrillada con huellas de cascos, carriles de cal y orillas de pasto
const hipTrackMat = (n, LW, L) => { const C = X(), TH = T(), W = 512, H = 1024;
  const tx = C.canvasTex(W, H, (c, w, h) => { c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 9000; k++) { const v = Math.random(); c.fillStyle = v < .5 ? `rgba(120,80,40,${Math.random() * .25})` : `rgba(255,235,200,${Math.random() * .22})`; const r = Math.random() * 2.2 + .4; c.fillRect(Math.random() * w, Math.random() * h, r, r); }
    c.strokeStyle = 'rgba(110,70,35,.16)'; c.lineWidth = 3; for (let y = 0; y < h; y += 9) { c.beginPath(); c.moveTo(0, y + Math.random() * 3); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * .05 + y) * 1.5); c.stroke(); } // surcos del rastrillo
    const lw = w / n; for (let i = 0; i < n; i++) { const cx = (i + .5) * lw; for (let y = 10; y < h; y += 46) [-1, 1].forEach(sd => { c.fillStyle = 'rgba(90,55,25,.33)'; c.beginPath(); c.ellipse(cx + sd * lw * .09 + (Math.random() - .5) * 6, y + sd * 12, 7, 9, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,230,190,.25)'; c.beginPath(); c.ellipse(cx + sd * lw * .09, y + sd * 12 - 3, 6, 3, 0, 0, 7); c.fill(); }); }
    c.fillStyle = 'rgba(255,255,250,.85)'; for (let i = 1; i < n; i++) { const x = i * lw; for (let y = 0; y < h; y += 2) c.fillRect(x - 2.5 + Math.sin(y * .3) * .5, y, 5, 2); } // cal entre carriles
    const g1 = c.createLinearGradient(0, 0, 14, 0); g1.addColorStop(0, '#6aa94a'); g1.addColorStop(1, 'rgba(106,169,74,0)'); c.fillStyle = g1; c.fillRect(0, 0, 14, h); const g2 = c.createLinearGradient(w, 0, w - 14, 0); g2.addColorStop(0, '#6aa94a'); g2.addColorStop(1, 'rgba(106,169,74,0)'); c.fillStyle = g2; c.fillRect(w - 14, 0, 14, h); });
  tx.wrapT = TH.RepeatWrapping ?? 1000; // RepeatWrapping no está exportado en el paquete recortado.
   tx.repeat.set(1, Math.max(1, Math.round(L / 12))); tx.anisotropy = 4;
  return new TH.MeshStandardMaterial({ map: tx, roughness: .95, bumpMap: tx, bumpScale: .02 }); };
// barandal blanco de hipódromo a los dos lados, con macetas de flores y banderines nobori cada tanto
const hipRails = (sc, hw, L) => { const FX2 = G.FZ_FX2; if (!FX2) return; const B = FX2.B(), wh = 0xf6f3ec, sh = 0xd9d3c6;
  [-1, 1].forEach(sd => { const x = sd * hw; for (let z = 6; z >= -L - 10; z -= 2.5) { B.add('box', x, .55, z, .12, 1.1, .12, wh).add('box', x, 1.13, z, .18, .06, .18, sh); }
    B.add('box', x, 1.02, -L / 2 - 2, .1, .14, L + 16, wh).add('box', x, .62, -L / 2 - 2, .06, .1, L + 16, wh);
    for (let z = 2; z >= -L - 6; z -= 7.5) { const bx = x + sd * .55; B.add('box', bx, .18, z, .5, .36, 1.6, 0x7a5232).add('box', bx, .37, z, .52, .04, 1.62, 0x5c3c22);
      for (let k = 0; k < 7; k++) { const fz = z - .65 + k * .22; B.add('ico', bx + (Math.random() - .5) * .2, .45, fz, .26, .2, .26, 0x3f8a3a); B.add('sph', bx + (Math.random() - .5) * .25, .56, fz + (Math.random() - .5) * .1, .11, .09, .11, [0xff5fa0, 0xffd23a, 0xffffff, 0xff7a3a, 0xb07aff][k % 5]); } }
    for (let z = -4; z >= -L; z -= 15) { const fx = x + sd * 1.4, cl = [0xd42a1e, 0x2f6fd6, 0x22a060, 0xf0a020][Math.abs(Math.round(z / 15)) % 4]; B.add('cyl', fx, 2, z, .07, 4, .07, 0x3a2a1e).add('box', fx, 3.95, z + .45, .03, .06, 1, 0x3a2a1e).add('box', fx, 2.9, z + .45, .02, 2.1, .9, cl).add('box', fx, 3.82, z + .45, .025, .22, .92, 0xfaf6ea).add('box', fx, 1.9, z + .45, .025, .14, .92, 0xfaf6ea); } });
  sc.add(B.mesh({ noise: .05, m: { flatShading: false } })); };
// valla de concurso hípico: alas pintadas, barras a rayas, seto de ramitas y jardinera de flores (una sola malla compartida)
const hipHurdleGeo = (LW) => { const FX2 = G.FZ_FX2, B = FX2.B(), w = Math.min(1.95, LW * .72), wx = w / 2 + .12, red = 0xd8262a, wh = 0xfbf8f0, blu = 0x2a5fc8;
  [-1, 1].forEach(sd => { const x = sd * wx; // ala: poste grueso, panel con marco y remate
    B.add('box', x, .55, 0, .14, 1.1, .14, wh).add('box', x + sd * .32, .42, 0, .1, .84, .1, wh).add('box', x + sd * .16, .58, 0, .4, .5, .05, blu).add('box', x + sd * .16, .84, 0, .46, .06, .08, wh).add('box', x + sd * .16, .33, 0, .46, .06, .08, wh)
     .add('sph', x, 1.14, 0, .16, .16, .16, 0xffd23a).add('sph', x + sd * .32, .88, 0, .12, .12, .12, 0xffd23a).add('box', x + sd * .16, 0, 0, .7, .04, .34, 0x6b4a2e);
    [.42, .7].forEach(y => B.add('box', x - sd * .1, y, 0, .06, .05, .12, 0x888888)); }); // soportes de las barras
  [.42, .7].forEach((y, r) => { const N = 8; for (let k = 0; k < N; k++) { const x0 = -w / 2 + (k + .5) * w / N; B.add('cyl12', x0, y, .0, .11, w / N + .002, .11, (k + r) % 2 ? red : wh, 0, 0, Math.PI / 2); } });
  for (let k = 0; k < 11; k++) { const x0 = -w / 2 + .05 + k * (w - .1) / 10; B.add('ico1', x0, .14, .18, .34, .3, .3, [0x3a7a2e, 0x4a8a34, 0x2f6a28][k % 3], k); B.add('cone4', x0 + .03, .3, .2, .05, .28, .05, 0x6b4a2e, 0, .2, (k % 2 - .5) * .4); }
  B.add('box', 0, .07, .42, w * .9, .14, .26, 0x8a5a32).add('box', 0, .145, .42, w * .9 + .02, .02, .28, 0x5c3c22);
  for (let k = 0; k < 9; k++) { const x0 = -w * .42 + k * w * .105; B.add('ico1', x0, .2, .42, .2, .14, .2, 0x3f8a3a); B.add('sph', x0 + .03, .26, .44, .09, .08, .09, [0xff5fa0, 0xffffff, 0xffd23a][k % 3]); }
  return B.geometry({ noise: .04 }); };
// meta: arco con letrero ゴール, banderas a cuadros y postes rojo y blanco
const hipGoal = (sc, ar, w, L) => { const FX2 = G.FZ_FX2, C = X(), TH = T(); if (!FX2) return;
  const sign = new TH.Mesh(new TH.BoxGeometry(2.6, .7, .1), [0, 0, 0, 0, 1, 1].map(() => null).map((_, k) => k >= 4 ? new TH.MeshStandardMaterial({ map: C.canvasTex(512, 140, (c, ww, hh) => { c.fillStyle = '#1d2a4a'; c.fillRect(0, 0, ww, hh); c.strokeStyle = '#ffd23a'; c.lineWidth = 10; c.strokeRect(8, 8, ww - 16, hh - 16); c.fillStyle = '#ffd23a'; c.font = '900 92px "Hiragino Mincho ProN",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ゴール', ww / 2, hh / 2 + 4); }), roughness: .5 }) : new TH.MeshStandardMaterial({ color: 0x1d2a4a })));
  ar.visible = false; sign.position.set(0, 4.78, -L); sign.castShadow = true; sc.add(sign);
  const B = FX2.B(); [-1, 1].forEach(sd => { const x = sd * (w / 2 + .9); for (let k = 0; k < 8; k++) B.add('cyl12', x, .25 + k * .5, -L, .2, .5, .2, k % 2 ? 0xd8262a : 0xfbf8f0); B.add('sph', x, 4.15, -L, .32, .32, .32, 0xffd23a);
    B.add('cyl', x, 4.8, -L, .05, 1.3, .05, 0x3a2a1e); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B.add('box', x - sd * (.15 + i * .2), 5.25 - j * .2, -L, .2, .2, .02, (i + j) % 2 ? 0x1c1c22 : 0xfbf8f0); });
  const bw = w + 1.8; B.add('box', 0, 4.15, -L, bw, .32, .3, 0xd8262a).add('box', 0, 4.36, -L, bw + .3, .1, .4, 0x2a2a30).add('box', 0, 3.75, -L, bw, .14, .2, 0xfbf8f0);
  for (let k = 0; k < 14; k++) { const x = -bw / 2 + .4 + k * (bw - .8) / 13; B.add('cyl', x, 3.55, -L + .05, .02, .3, .02, 0x3a2a1e).add('sph', x, 3.28, -L + .05, .3, .38, .3, k % 2 ? 0xd42a1e : 0xffd23a).add('cyl12', x, 3.48, -L + .05, .2, .05, .2, 0x2a2a30).add('cyl12', x, 3.08, -L + .05, .2, .05, .2, 0x2a2a30); } // farolitos colgando
  sc.add(B.mesh({ m: { flatShading: false } })); };
// Fotofinish de Galope Loco. Solo guardamos los últimos instantes de movimiento
// en la pista, sin vídeo, texturas ni otra escena. El orden ya está decidido.
const llegada = async (st, P, order, cinta, L) => {
  const primero = P[order[0]], fin = primero.done;
  if (fin == null || cinta.length < 2) { await sleep(1200); return; }
  const C = X(), F = Z(), ganan = order.filter((i,k) => P[i].done != null && order.sc[k] === order.sc[0]);
  const inicio = Math.max(cinta[0].t, fin - .48);
  if (inicio >= fin) { await sleep(1200); return; }
  const placa = document.createElement('div');
  placa.className = 'fz-repeticion-meta';
  placa.style.cssText = 'position:absolute;left:50%;top:9%;transform:translateX(-50%);display:flex;align-items:center;gap:.7em;padding:.28em .8em;border-radius:2em;background:linear-gradient(#292454,#141632);border:2px solid #ffe9a7;box-shadow:0 4px 9px #12072977;color:white;font:800 clamp(15px,3vmin,25px)/1.2 "Baloo 2",system-ui;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none';
  placa.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 1 3 6M1 7l3 5 5-3" fill="none" stroke="#ffcb49" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path fill="#fff" d="M10 8l6 4-6 4z"/></svg><b style="color:#ffda70">Repetición</b><span></span>';
  const reloj = placa.lastElementChild;
  document.getElementById('fzov').appendChild(placa);
  P.forEach(p => { p.zone.visible = false; });
  const xs = ganan.map(i => P[i].g.position.x);
  const ancho = Math.max(...xs) - Math.min(...xs), centro = (Math.min(...xs) + Math.max(...xs)) / 2;
  const lado = centro > 0 ? -1 : 1;
  const relleno = st.s.children.find(o => o.isHemisphereLight), luz = relleno && relleno.intensity;
  if (relleno) relleno.intensity = luz * 1.55;
  let k = 1, anterior = inicio, foto = false;
  st.toma?.soltar?.();
  G.FZ_ALBUM?.carrera?.(st,'caballitos',order);
  try {
    await F.runLoop(st, t => {
      const u = Math.min(1,t / 1.08), ahora = inicio + (fin-inicio) * u * (1.6 - .6*u);
      while (k + 1 < cinta.length && cinta[k].t < ahora) k++;
      const a = cinta[k-1], b = cinta[k], peso = Math.min(1, (ahora-a.t)/(b.t-a.t));
      for (let i=0; i<P.length; i++) {
        const p = P[i], de = a.pos[i], hasta = b.pos[i], rig = p.h.userData;
        p.g.position.lerpVectors(de, hasta, peso);
        p.ajustaSombra?.();
        if (u === 1 && ganan.includes(i)) p.g.position.z = -L;
        if (rig.run && ahora > anterior) {
          rig.air(Math.min(1,p.g.position.y*1.4),(hasta.y-de.y)/(b.t-a.t));
          rig.run(ahora, Math.max(0,(de.z-hasta.z)/(b.t-a.t)), ahora-anterior);
          p.mon.position.y = p.mon.userData.seat + (rig.bob || 0);
          p.mon.position.z = .05 + .24*Math.sin(rig.body.rotation.x);
          p.mon.rotation.x = rig.riderPitch || 0;
        }
      }
      anterior = ahora;
      const aspect = st.cam.aspect || 1;
      const d = Math.max(3.55, (2.8 + ancho * 1.35) / aspect);
      const z = primero.g.position.z;
      st.camAt.set(centro,1.21,z-.15);
      st.camT.set(centro + lado * (3.85 - .54*u), 2.5 + ancho*.22, z-d+.45*u);
      st.camP.copy(st.camT);
      if (!foto) reloj.textContent = ahora.toFixed(3).replace('.',',') + ' s';
      if (u === 1 && !foto) {
        foto = true;
        placa.querySelector('b').textContent = ganan.length > 1 ? 'Empate' : '¡Meta!';
        const icon = placa.querySelector('svg');
        icon.remove();
        for (const i of ganan) {
          const photo = document.createElement('img');
          photo.src = P[i].photo; photo.alt = '';
          photo.style.cssText = 'width:1.65em;height:1.65em;object-fit:contain;border-radius:50%;border:2px solid #fff1c9;background:'+C.COLS[i];
          placa.insertBefore(photo, placa.querySelector('b'));
        }
        C.tone(740,0,.15,'sine',.055);
        C.tone(988,.09,.18,'sine',.05);
      }
      return t >= 1.55;
    });
  } finally { if (relleno) relleno.intensity = luz; placa.remove(); }
};
// Faroles de Tsukimi. La marca cubre la misma valla a la que se refiere
// la cinta de puestos. Una única malla instanciada para los 16 faroles.
const luzDeLuna = altura => altura >= .88;
// Guardar la orden nocturna hasta que el arco pase por el farol. La
// distancia usa la fricción del caballo, igual con tacto, mando o CPU.
const despegue = noche => noche ? .43 : .62;
const impulsoLuna = racha => racha >= 2 ? 1.8 : 1.3;
// El reflejo del farol se puede rescatar con cuatro pasos de buen ritmo.
// Nunca repone la serie de saltos perfectos ni devuelve el tiempo perdido.
const rescateLuna = (p,t) => p.ultimoFallo!=null && p.pasos===4 && p.stun<=0 && t-p.ultimoFallo<=3.35;
const farolesDeLuna = (sc, n, vallas, lx) => {
  const TH=T(), C=X();
  const map = C.canvasTex(128,128,ctx=>{
    const halo=ctx.createRadialGradient(64,62,21,64,62,64);
    halo.addColorStop(0,'#ffda52ed'); halo.addColorStop(.47,'#ff9e2e66');halo.addColorStop(1,'#ff9e2e00');
    ctx.fillStyle=halo;ctx.fillRect(0,0,128,128);
    ctx.fillStyle='#ffac32';ctx.fillRect(60,98,8,18);
    ctx.fillStyle='#4c2542';ctx.fillRect(47,16,34,86);
    ctx.beginPath();ctx.ellipse(64,59,31,37,0,0,2*Math.PI);
    const luz=ctx.createRadialGradient(64,50,12,64,60,35);
    luz.addColorStop(0,'#fffcc4');luz.addColorStop(.7,'#ffcf43');luz.addColorStop(1,'#f1671b');
    ctx.fillStyle=luz;ctx.fill();ctx.strokeStyle='#ffa035';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#a3362555';ctx.lineWidth=1;
    for(let j=-3;j<=3;j++){
      const w=30*Math.sqrt(1-j*j/14);
      ctx.beginPath();ctx.moveTo(64-w,59+9*j);ctx.lineTo(64+w,59+9*j);ctx.stroke();
    }
    ctx.fillStyle='#a8322d';ctx.beginPath();ctx.arc(64,59,17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff7bc';ctx.beginPath();ctx.arc(67,55,14,0,Math.PI*2);ctx.fill();
  });
  // El conejo de la luna y las nubes de papel comparten una sola textura.
  const cielo=C.canvasTex(512,384,g=>{
    const halo=g.createRadialGradient(273,191,51,273,191,185);
    halo.addColorStop(0,'#ffeebdf7');halo.addColorStop(.42,'#ffd69662');halo.addColorStop(1,'#ffbc7800');
    g.fillStyle=halo;g.fillRect(0,0,512,384);
    const el=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill();};
    el(273,191,86,86,'#ffe6ac');el(272,186,82,81,'#fff9d1');
    for(const [x,y,a,b,r] of [[284,211,34,28,-.68],[259,176,22,19,0],[263,149,6,24,-.52],[277,151,7,26,.35],[313,204,9,10,0],[256,225,8,14,.8]])
      el(x,y,a,b,'#f3c795',r);
    el(253,171,3,3,'#bd7551');
    for(const [x,y,w] of [[305,230,163],[124,161,96],[70,238,148],[352,108,86]]){
      g.lineWidth=6;g.lineCap='round';g.strokeStyle='#ffe1acb5';
      for(const [a,b,d] of [[0,1,0],[.26,.79,10],[.4,.62,-10]]){
        g.beginPath();g.moveTo(x+w*a,y+d);g.lineTo(x+w*b,y+d);g.stroke();
      }
    }
  });
  const luna=new TH.Mesh(new TH.PlaneGeometry(25,18.75),new TH.MeshBasicMaterial({map:cielo,fog:false,transparent:true,depthWrite:false}));
  luna.position.set(-4.8,14.5,-58);sc.add(luna);
  const brillo = new TH.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:2});
  const m = new TH.InstancedMesh(new TH.PlaneGeometry(1.76,1.76),brillo,n*vallas.length);
  const pose = new TH.Matrix4();
  vallas.forEach((z,k)=>{
    for (let i=0;i<n;i++) m.setMatrixAt(n*k+i,pose.makeTranslation(lx(i),2.18,-z));
  });
  m.frustumCulled=false;sc.add(m);sc.userData.kUp?.add(m);
  // Un halo en el suelo por cada poste, sin sumar luces a la escena.
  const tierra=C.canvasTex(64,64,ctx=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#ffa637db');g.addColorStop(.33,'#ff8f225e');g.addColorStop(1,'#ff8f2200');
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  });
  const postes=[];
  for (let i=0;i<17;i++)for (let d of [-1,1]) postes.push([d*(n*1.4+1.04),4-i*6]);
  if (G.FZ_FX2) {
    const bases=G.FZ_FX2.B(), luces=G.FZ_FX2.B();
    for (const [x,z] of postes) {
      bases.add('box',x,1,z,.14,2,.14,0x592f35);
      bases.add('box',x,2.76,z,.63,.12,.63,0x412236);
      bases.add('cone4',x,2.94,z,.86,.32,.86,0x983940,Math.PI/4);
      bases.add('box',x,1.88,z,.61,.12,.61,0x602a34);
      luces.add('cyl12',x,2.31,z,.47,.74,.47,0xffca52);
      luces.add('cyl12',x,2.30,z,.5,.41,.5,0xffec9f);
      for (const lado of [-1,1]) bases.add('box',x+lado*.23,2.31,z+.13,.048,.76,.05,0x833435);
    }
    sc.add(bases.mesh({cast:false}),luces.mesh({cast:false,mat:new TH.MeshBasicMaterial({vertexColors:true})}));
  }
  const plano = new TH.PlaneGeometry(8.3,6.8); plano.rotateX(-Math.PI/2);
  const halos = new TH.InstancedMesh(plano,new TH.MeshBasicMaterial({map:tierra,transparent:true,depthWrite:false,blending:TH.AdditiveBlending}),postes.length);
  postes.forEach(([x,z],i)=>halos.setMatrixAt(i,pose.makeTranslation(x,.042,z)));
  halos.frustumCulled=false;sc.add(halos);sc.userData.kUp?.add(halos);
  const reflejos=new TH.InstancedMesh(new TH.PlaneGeometry(2.36,4.6).rotateX(-Math.PI/2),
    new TH.MeshBasicMaterial({map:tierra,transparent:true,depthWrite:false,blending:TH.AdditiveBlending}),n);
  reflejos.frustumCulled=false;sc.add(reflejos);sc.userData.kUp?.add(reflejos);
  for(let i=0;i<n;i++)reflejos.setMatrixAt(i,pose.makeScale(0,0,0));
  return (i,k,p,t) => {
    if(p){
      if(i===0)luna.position.z=-58-(k||0);
      const u=Math.min(1,Math.max(0,(p.luna||0)-t)*2.4);
      if(!u&&!p.reflejo)return;
      p.reflejo=u;
      pose.makeScale(u,1,u).setPosition(lx(i),.069,-p.z+.36);
      reflejos.setMatrixAt(i,pose);reflejos.instanceMatrix.needsUpdate=true;
      return;
    }
    m.setMatrixAt(n*k+i,pose.makeScale(0,0,0)); m.instanceMatrix.needsUpdate=true;
  };
};
MINI.caballitos = { get noDress() { return PREM && !!G.FZ_FX2; }, n: 'Carrera de Caballitos', e: '🐴', d: 'Llega primero a la meta. Alterna ◀ y ▶ al ritmo del galope. Al ver «¡Salta!», pulsa el botón central. Superar cada valla de un salto te da impulso. Si tropiezas, tu caballo vuelve a saltar solo.', how: () => 'Alterna ◀ ▶ · Salta al ver la señal verde',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fd3ff', '#e2f6ff', '#fff6dc'); st.setScene(sc); const n = S0.pl.length, LW = 2.8, L = 90;
    const noche=st.edicion==='g:caballitos';
    const PA = G.FZ_PAIS && G.FZ_PAIS(st, sc, noche ? 'noche' : 'dia', { c: [0, -50], birds: !noche, r: 220, land: [{ k: 'castillo', a: 26, r: 120 }, { k: 'pagoda', a: -30, r: 100 }] });
    F.floor(sc, 0x8fd16a, 300); const track = mesh(new TH.PlaneGeometry(n * LW + 1, L + 20), PREM ? hipTrackMat(n, LW, L + 20) : Mt(0xd9b07a, { roughness: 1 })); track.rotation.x = -Math.PI / 2; track.position.set(0, .01, -L / 2 + 4); sc.add(track);
    if (noche) {
      track.material.color.set(0xbbb6e0);
      if (!PA) sc.background.set?.(0x122c60);
      if (sc.fog) { sc.fog.color.set(0x293068); sc.fog.near=15; sc.fog.far=99; }
    }
    if (PREM) hipRails(sc, n * LW / 2 + .5, L);
    // Banderines de festival y rodales de flores, una sola malla para ambas orillas.
    if (PREM && G.FZ_FX2) {
      const B = G.FZ_FX2.B(), colors = [0xd93842,0xffcb45,0x179e92,0x3768b3];
      for (const side of [-1,1]) for (let j=0; j<100; j++) {
        const x = side*(n*LW/2+.52), z = 4-j;
        B.add('cone4', x, .86, z, .08, .36, .42, colors[j%4], 0, Math.PI);
        const d = 1.1+.55*Math.sin(j*1.4)**2;
        B.add('ico',x+side*d,.09,z,.93,.46,1.4,j%2 ? 0x478333 : 0x69b744);
        for(let k=0;k<3;k++) B.add('ico',x+side*(d+.18*Math.sin(k*4)),.31,z+.26*(k-1),.16,.14,.16,[0xffb3bc,0xfff5cf,0xffab21][(j+k)%3]);
      }
      sc.add(B.mesh({noise:.04}));
    }
    const fences = [20, 42, 64, 80]; const lx = (i) => F.laneX(i, n, LW);
    const recoger = noche && farolesDeLuna(sc,n,fences,lx);
    if (PREM && G.FZ_FX2) {
      // Un lote por salto. Se descarta la fila completa al dejarla atrás.
      const hg = hipHurdleGeo(LW), hm = new TH.MeshStandardMaterial({ vertexColors:true, roughness:.6 });
      const matriz = new TH.Matrix4();
      for (const z of fences) {
        const fila = new TH.InstancedMesh(hg,hm,n);
        for (let i=0; i<n; i++) fila.setMatrixAt(i,matriz.makeTranslation(lx(i),0,-z));
        fila.castShadow = fila.receiveShadow = true;
        sc.add(fila); sc.userData.kUp?.add(fila);
      }
    } else
    fences.forEach(z => { for (let i = 0; i < n; i++) { const f = new TH.Group(); [-.9, .9].forEach(x => f.add(mesh(new TH.BoxGeometry(.12, .8, .12), Mt(0xffffff), x, .4, 0))); f.add(mesh(new TH.BoxGeometry(1.9, .14, .1), Mt(0xff4d6d), 0, .6, 0)); f.position.set(lx(i), 0, -z); sc.add(f); } });
    // Paseo de cerezos. Pequeñas gradas con toldos de tela delimitan cada tramo.
    if (PREM && G.FZ_FX2) {
      const madera = 0x673b35, rosa = [0xf7889c,0xffabba,0xffced4,0xffe3d6];
      const bola = new TH.IcosahedronGeometry(.5,1);
      for (let tramo=0; tramo<4; tramo++) {
        const B = G.FZ_FX2.B();
        for (const lado of [-1,1]) {
          const borde = n*LW/2, base = 4-tramo*27;
          for (let j=0; j<5; j++) {
            const k = 5*tramo+j, z = base-5.4*j+.6*Math.cos(3*k+lado);
            const x = lado*(borde+(j===2||j===3 ? 10 : 5.8)+.8*Math.sin(k*3.7));
            const h = 2.8+.5*Math.sin(k*1.7+lado);
            B.add(bola,x,.02,z,6.8,1.1,6.4,0x619838);
            B.seg([x,0,z],[x+.35,h*.76,z],.29,0,madera);
            for (const d of [-1,1]) {
              B.seg([x+.2,h*.49,z],[x+d*1.32,h+.14,z+d*.63],.17,0,madera);
              B.add(bola,x+d*1.27,h+.18,z+d*.72,3.3,1.82,3.1,rosa[k%2]);
              B.add(bola,x+d*1.1,h+.77,z+d*.68,2.95,1.48,2.6,rosa[2]);
              B.add(bola,x+d*1.65,.65,z-d,2.4,1.44,2.9,d===1?0x72af35:0x417d38);
            }
            B.add(bola,x,h+1.15,z,3.45,2.25,3.7,rosa[1]);
            B.add(bola,x+.66*Math.sin(k+lado),h+1.7,z-.73,2.85,1.76,2.56,rosa[2]);
            for (let t=0; t<5; t++) {
              const a = t*2.51+k;
              B.add('ico',x+1.65*Math.sin(a),h+1.03+.43*Math.cos(3*a),z+1.72*Math.cos(a),1.24,1.13,1.35,rosa[2+t%2],a);
            }
            // Pétalos sueltos en la hierba junto a las macetas.
            for (let t=0; t<14; t++) B.add('box',lado*(borde+1.42+1.54*Math.sin(t*4+k)**2),.025,z-2.6+.37*t,.15,.024,.08,rosa[t%4],t*5);
          }
          const x = lado*(borde+5), z = base-13;
          const tela = tramo%2 ? 0x218e92 : 0xd63642;
          for (const d of [-1,1]) {
            B.add('cyl',x+lado,1.38,z+3.9*d,.15,2.76,.15,madera);
            B.add('box',x,2.54,z+3.9*d,3,.15,.15,madera);
          }
          for (let j=0; j<11; j++) {
            const tono = j%2 ? 0xffefce : tela, zz=z+(j-5)*.78;
            B.add('box',x,2.75,zz,3.4,.09,.782,tono,0,0,-lado*.12);
            B.add('box',x-lado*1.65,2.76,zz,.09,.42,.782,tono);
          }
          for (let r=0; r<2; r++) {
            const xx=x+lado*(r-.5), y=.47+.55*r;
            B.add('box',xx,y*.5,z,.98,y,8.25,madera);
            B.add('box',xx,y,z,1.06,.12,8.35,0xc58544);
            for (let j=0; j<10; j++) {
              const zz=z+(j-4.5)*.79+.07*r;
              const pelaje = [0xf8d8a1,0xae5a39,0xfff1de,0xd18c40][(j+2*r+tramo)%4];
              B.add('ico',xx,y+.26,zz,.59,.6,.59,(j+r)%2?tela:0xe8a434);
              B.add(bola,xx-lado*.08,y+.65,zz,.56,.53,.6,pelaje);
              for (const d of [-1,1]) {
                B.add('cone4',xx-lado*.08,y+.9,zz+d*.18,.22,.29,.23,pelaje);
                B.add('box',xx-lado*.34,y+.66,zz+d*.11,.047,.076,.047,0x382344);
              }
            }
          }
        }
        // Las colinas cierran la vista tras la línea de llegada.
        if (tramo===3) {
          for (let k=-4; k<=4; k++) {
            B.add(bola,k*6,-1,-L-34+4*Math.sin(k),18,10+5*Math.sin(k*2),17,k%2?0x699c73:0x548b63);
            B.add(bola,k*5,-.8,-L-23+3*Math.cos(k),12,6+2*Math.cos(k*3),10,k%2?0x80b347:0x669837);
          }
        }
        sc.add(B.mesh({cast:false,ao:true}));
      }
    } else
    for (let k = 0; k < 40; k++) { const t2 = G.FZ_PARTS.tree(k % 3 === 0, rnd(1, 1.5)); t2.position.set((k % 2 ? 1 : -1) * (n * LW / 2 + rnd(2, 14)), 0, -rnd(-6, L + 10)); sc.add(t2); }
    const finM = mesh(new TH.PlaneGeometry(n * LW, 1.2), PREM ? new TH.MeshStandardMaterial({ map: X().canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++) { c.fillStyle = (x + y) % 2 ? '#1c1c22' : '#fbf7ee'; c.fillRect(x * 8, y * 8, 8, 8); } }), roughness: .8 }) : new TH.MeshBasicMaterial({ color: 0xffffff })); finM.rotation.x = -Math.PI / 2; finM.position.set(0, .03, -L); sc.add(finM); const ar = G.FZ_PARTS.torii(1.6, 0xffc21a); ar.position.set(0, 0, -L); sc.add(ar); if (PREM) hipGoal(sc, ar, n * LW, L);
    const horse = (c) => { const g = new TH.Group(), wood = Mt(c, { roughness: .5 }); const b = mesh(new TH.BoxGeometry(.6, .5, 1.4), wood, 0, .9, 0); g.add(b); const nk = mesh(new TH.BoxGeometry(.35, .7, .35), wood, 0, 1.3, -.6); nk.rotation.x = -.4; g.add(nk); const hd = mesh(new TH.BoxGeometry(.4, .35, .65), wood, 0, 1.6, -.9); g.add(hd);
      const mane = mesh(new TH.BoxGeometry(.12, .5, .5), Mt(0x3a2618), 0, 1.5, -.55); g.add(mane); [-.3, .3].forEach(x => [-.5, .5].forEach(z => g.add(mesh(new TH.CylinderGeometry(.06, .06, .6, 6), Mt(0x6b4423), x, .45, z)))); const rk = mesh(new TH.TorusGeometry(1.2, .06, 6, 24, Math.PI * .5), Mt(0x6b4423)); rk.rotation.set(0, Math.PI / 2, Math.PI * 1.25); rk.position.y = 1.3; g.add(rk);
      const st2 = mesh(new TH.ConeGeometry(.1, .4, 6), Mt(0xffffff), 0, 1.9, -.8); g.add(st2); return g; };
    // caballo 3D nuevo (fiesta-caballo.js): pelaje por carril y arreos del color del jugador; el viejo de cajas queda de respaldo
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const h = G.FZ_HORSE ? G.FZ_HORSE(col(i), i) : horse(col(i)); g.add(h); const mon = await C.makeMon(S0.pl[i].c, 1); const seat = h.userData.seatY ? h.userData.seatY - .2 : 1.1; mon.position.set(0, seat, .05); mon.userData.seat = seat; mon.userData.ride = mon.userData.noFace = true; mon.rotation.y = Math.PI; g.add(mon); g.position.set(lx(i), 0, 0); sc.add(g); P.push({ g, h, mon, z: 0, v: 0, y: 0, vy: 0, last: -1, done: null, cpu: G.FZ_CPU(S0.pl[i]), rate: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'f', rnd(3.2, 4.1)), acc: 0, ph: 0, beat: -1, fences: [], praise: 0 }); }
    // La sombra de contacto se queda sobre la tierra durante el salto.
    if (PREM) {
      const mapa = C.canvasTex(64,64,ctx => {
        const g = ctx.createRadialGradient(32,32,0,32,32,32);
        g.addColorStop(0,'#451b24'); g.addColorStop(.54,'rgba(81,37,34,.75)'); g.addColorStop(1,'rgba(81,37,34,0)');
        ctx.fillStyle=g; ctx.fillRect(0,0,64,64);
      });
      const plano = new TH.PlaneGeometry(1.88,2.9);
      for (const p of P) {
        const m = new TH.MeshBasicMaterial({map:mapa,transparent:true,opacity:.55,depthWrite:false});
        p.sombra = new TH.Mesh(plano,m); p.sombra.rotation.x = -Math.PI/2;
        p.sombra.position.y = .04; p.g.add(p.sombra);
        p.ajustaSombra = () => {
          const alto = p.g.position.y;
          p.sombra.position.y = .04-alto;
          m.opacity = .55/(1+alto);
        };
      }
    }
    // En pantallas estrechas mantener las dos barandas dentro del cuadro.
    // Stage.look ya amplía la distancia vertical. Descontar ese factor una vez.
    const encuadre = (z, distancia, alto, adelanto) => {
      const campo = st.cam.aspect*Math.tan(st.cam.fov*Math.PI/360);
      const minimo = ((n*LW*.5+.52)/campo+adelanto)/(st.portrait ? 1.3 : 1);
      const extra = Math.max(0,minimo-(9+n));
      st.look(new TH.Vector3(0, PA ? 1 : 0,z),distancia+extra,alto+.3*extra);
    };
    encuadre(-4,9+n,PA ? 3.6 : 5.5,4); st.camP.copy(st.camT);
    // controles: ◀ Saltar ▶ (alternar para galopar, botón del centro para saltar)
    const box = document.createElement('div'); box.className = 'fz-pads'; const hs = S0.pl.map((p, i) => i).filter(i => S0.pl[i].kind === 'human'), btnJ = {};
    const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
    hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad2 fz-pad3 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
      el.innerHTML = `<button data-s="0">◀</button><button data-s="2" aria-label="Saltar" class="fz-jmp"><svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25Q5 7 26 7M18 2L27 7L21 16"/></svg></button><button data-s="1">▶</button><img class="fz-p3me" src="${(C.img || C.AR().img)(S0.pl[i].c)}" alt="">`; /* la cara del jugador: así su teléfono (sala en vivo) y su control físico encuentran sus botones */ box.appendChild(el); btnJ[i] = el.querySelector('.fz-jmp');
      el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); input(i, +b.dataset.s); })); });
    const kd = (e) => { if (e.repeat) return; const m = { ArrowLeft: [0, 0], ArrowRight: [0, 1], ArrowUp: [0, 2], ' ': [0, 2], a: [1, 0], d: [1, 1], w: [1, 2] }[e.key]; if (m && hs[m[0]] != null) input(hs[m[0]], m[1]); };
    addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box); const off = () => { box.remove(); removeEventListener('keydown', kd); };
    let go = false, T0 = 0; const vmax = p => 5 + Math.min(6, T0 * .55) + (p.luna>T0 ? 1.65 : 0); // arranca lento y va tomando vuelo
    // Un paso cada 150 ms como máximo. Coger un ritmo regular funciona
    // mejor que machacar los botones. La CPU usa las mismas dos entradas.
    const press = (i, s) => {
      const p = P[i], gap = T0 - p.beat;
      if (p.done != null || s === p.last || p.stun > 0 || gap < .149) return;
      p.beat = T0; p.last = s;
      const ritmo = gap >= .18 && gap <= .5;
      p.pasos = ritmo ? (p.pasos||0)+1 : 0;
      const impulso = ritmo ? 1.88 : 1.35;
      if(noche && rescateLuna(p,T0)){
        const lampara=rows[i].lamps[p.rescate];
        lampara.className='rescate';
        p.luna=T0+.84;p.recuperado=T0+.72;p.praise=T0+.72;
        p.ultimoFallo=null;
        if(!p.cpu) C.tone(984,.12,.13,'triangle',.04);
      }
      if (p.pasos===4) {
        p.pasos=0; p.cadencia=T0+.44;
        if (!p.cpu) C.tone(652,.06,.11,'triangle',.038);
      }
      p.v = Math.min(vmax(p), p.v + impulso * Math.max(.15, 1 - p.v / vmax(p)));
      if (btnJ[i]) {
        const pad = btnJ[i].parentNode;
        pad.firstElementChild.classList.toggle('fz-sigue', s === 1);
        btnJ[i].nextElementSibling.classList.toggle('fz-sigue', s === 0);
        C.tone(s ? 362 : 296, 0, .062, 'sine', .026);
      }
    };
    const jump = i => {
      const p = P[i];
      if (p.done != null || p.stun > 0 || p.y > 0 || p.vy > 0) return;
      // Aceptar una sola orden apenas antes de la franja, sin premiar saltos a distancia.
      const valla = nextF(p), d = valla == null ? Infinity : valla - .6 - p.z;
      if (d > range(p.v,despegue(noche)) && d <= range(p.v,.78)) { p.salto = valla; return; }
      p.salto = null;
      p.vy = 6.2; p.v = Math.max(p.v, 4.2); C.sfx.jump();
    };
    const input = (i, s) => { if (!go) return; if (s === 2) jump(i); else press(i, s); };
    const nextF = (p) => { for (const fz of fences) if (fz - .6 > p.z) return fz; return null; };
    // Cada jinete ve sobre la tierra el tramo en que puede despegar.
    const chalk = C.canvasTex(128,256,(ctx,w,h) => {
      ctx.fillStyle = noche ? '#008d87d2' : '#0b855c65'; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = '#ffdf63'; ctx.fillRect(0,0,5,h); ctx.fillRect(w-5,0,5,h);
      for (let y=36;y<h;y+=82) {
        ctx.beginPath(); ctx.moveTo(22,y+32); ctx.lineTo(64,y); ctx.lineTo(106,y+32);
        ctx.lineWidth=18; ctx.strokeStyle='#00624c'; ctx.stroke();
        ctx.lineWidth=10; ctx.strokeStyle='#fff7c0'; ctx.stroke();
      }
    });
    const runway = new TH.MeshBasicMaterial({map:chalk, transparent:true, depthWrite:false});
    const strip = new TH.PlaneGeometry(1.48,1);
    for (const p of P) {
      p.zone = new TH.Mesh(strip,runway); p.zone.rotation.x = -Math.PI/2;
      p.zone.visible = false; sc.add(p.zone); p.recoil = 0; p.landing = 0;
    }
    const drag = -Math.log(.6);
    const range = (v, sec) => Math.max(4.2,v) * -Math.expm1(-drag*sec)/drag;
    const jumpHeight = (y, vy, dt) => Math.max(0, y + vy*dt - 8*dt*dt);
    let follow = null, spread = 0;
    const hints = F.tags(st, P.map(p => p.mon), 'sm');
    // El puesto sigue visible aunque dos corredores se tapen. Cada
    // farol indica una valla, con forma distinta para salto y tropiezo.
    const ribbon = document.createElement('div');
    ribbon.className = noche ? 'fz-hip fz-luna' : 'fz-hip';
    ribbon.innerHTML = '<style>' +
      '.fz-hip{position:absolute;top:calc(env(safe-area-inset-top) + 48px);left:50%;transform:translateX(-50%);display:flex;gap:clamp(3px,1vw,10px);pointer-events:none;z-index:6}' +
      '.fz-hip>div{display:flex;align-items:center;gap:4px;background:linear-gradient(#382b50,#201a3b);box-shadow:0 3px 0 #281638b5,0 4px 9px #38234276;border:2px solid #fff1ca;padding:3px 8px 4px 4px;border-radius:34px 18px 18px 34px;white-space:nowrap;color:#fff6df;font:900 clamp(13px,1.7vmin,18px) system-ui;font-variant-numeric:tabular-nums}' +
      '.fz-hip img{width:2.4em;height:2.4em;background:var(--team);border:2px solid #fff4dc;border-radius:50%;object-fit:contain}' +
      '.fz-hip b{color:#ffdf7c;font-size:1.12em}.fz-hip small{display:inline-block;min-width:3em;text-align:right;font-weight:800}' +
      '.fz-hip span{display:flex;gap:5px;justify-content:space-between;margin:3px 2px 0}' +
      '.fz-hip i{display:block;border-radius:3px;width:21%;height:6px;background:#211933;border:1px solid #b9aac4}.fz-hip i.ok{background:#50efaf;border-color:#dcffeb}.fz-hip i.no{background:#fa6668;border-radius:50%;border-color:#ffcbad}' +
      '.fz-luna i.rescate{background:#44ecf0;border-color:#bffffe;box-shadow:0 0 4px #5df}.fz-luna i{height:10px;border-radius:42%;border-width:1px 1px 2px}.fz-luna i.luz{border-color:#fff7a7;background:radial-gradient(#fffdd5,#ffbe31 48%,#e54616);box-shadow:0 0 6px #ffc542}' +
      '#fzov .fz-pad3 button.fz-sigue{outline:5px solid #fffaac;outline-offset:2px;filter:brightness(1.14)}' +
      '#fzov .fz-pad3 button.fz-jmp.fz-on{--bc:#00b378;outline:5px solid #95ffd1;outline-offset:2px}' +
      '@media(max-width:550px),(max-height:490px){.fz-hip>div{padding:2px 5px 3px;border-radius:15px;gap:2px;font-size:12px}.fz-hip img{width:1.8em;height:1.8em}.fz-hip{top:calc(env(safe-area-inset-top) + 36px)}}' +
      '@media(max-width:370px){.fz-hip small{min-width:2.4em}.fz-hip img{width:1.4em;height:1.4em}.fz-hip>div{padding:2px}}' +
      '@media(max-width:640px){#fzov .fz-hip-multi>.fz-pad3{gap:3px;padding:4px}#fzov .fz-hip-multi>.fz-pad3 button{width:clamp(54px,17vw,82px);height:70px}#fzov .fz-hip-multi .fz-p3me{left:50%;top:-24%;width:32px!important;height:32px!important;transform:translateX(-50%)}}' +
      '</style>';
    if (hs.length > 1) box.classList.add('fz-hip-multi');
    const rows = P.map((p,i) => {
      const card = document.createElement('div');
      card.style.setProperty('--team', C.COLS[i]);
      card.innerHTML = '<img alt=""><div><b></b><small></small><span>' + '<i></i>'.repeat(fences.length) + '</span></div>';
      const c = S0.pl[i].c;
      p.photo = c.pj && C.pjCut ? C.pjCut(c.pj) : C.img(c);
      card.firstElementChild.src = p.photo;
      st.grada?.colocar(i,null,card.firstElementChild);
      ribbon.appendChild(card);
      return { rank:card.querySelector('b'), left:card.querySelector('small'), lamps:card.querySelectorAll('i') };
    });
    document.getElementById('fzov').appendChild(ribbon);
    let updateAt = 0;
    const positions = () => P.forEach((p,i) => {
      const row = rows[i], meters = Math.max(0, Math.ceil(L-p.z));
      const place = 1 + P.filter(q => p.done == null ? q.z > p.z :
        q.done != null && Math.round(q.done*1000) < Math.round(p.done*1000)).length;
      if (row.place !== place) row.rank.textContent = (row.place = place) + 'º';
      if (row.meters !== meters) row.left.textContent = (row.meters = meters) ? meters + ' m' : 'Meta';
    });
    positions();
    await C.countdown(); go = true; let order = [];
    P.forEach(p => { p.stun = 0; p.skill = G.FZ_K(p.cpu, 'g', rnd(.75, .95)); p.jAt = null; p.anticipa = rnd(.18, .4); });
    const repetir = PREM && localStorage.kFzRepetir!=='0' && localStorage.kFzRepeticion!=='0' && localStorage.kFzCam!=='0' && !window.KCINE?.off?.() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cinta = [];
    await F.runLoop(st, (t, dt) => { T0 = t; P.forEach((p, i) => { const nf = nextF(p), dist = nf == null ? 99 : nf - .6 - p.z;
        if (p.salto != null && p.salto === nf && dist <= range(p.v,despegue(noche))) jump(i);
        if (p.cpu && p.done == null && p.stun <= 0) { p.acc += dt * p.rate; while (p.acc > 1) { p.acc -= 1; press(i, 1 - Math.max(0, p.last)); }
          if (nf != null && p.jAt !== nf && p.y <= 0) { const want = Math.max(.6, p.v * p.anticipa); if (dist < want) { p.jAt = nf; p.anticipa = rnd(.18,.4); if (Math.random() < p.skill) jump(i); } } }
        if (!p.cpu) {
          // Distancia a la altura segura del salto, con la misma fricción y velocidad mínima.
          const near = range(p.v,noche ? .22 : .1), far = range(p.v,.62);
          const safe = dist >= near && dist <= far;
          p.zone.visible = nf != null && dist < 12 && p.y <= 0 && p.vy <= 0;
          if (p.zone.visible) {
            p.zone.position.set(lx(i),.024,-nf+.6+(near+far)/2);
            p.zone.scale.y = far-near;
          }
          const cue = p.done != null ? '' : p.stun > 0 ? '¡Ánimo!' : p.recuperado>t ? '¡Rescate!' : p.ultimoFallo!=null && t-p.ultimoFallo<3.35 && dist>range(p.v,1.1) ? 'Ritmo '+(p.pasos||0)+'/4' : p.praise > t ? (p.luna > t ? (p.faroles>1 ? '¡Luna! ×'+p.faroles : '¡Farol!') : p.serie > 1 ? '¡Galope! ×' + p.serie : '¡Impulso!') :
            p.y > 0 || p.vy > 0 ? '' :
            p.cadencia>t && dist>range(p.v,1.1) ? '¡A ritmo!' : nf==null ? Math.max(0,Math.ceil(L-p.z))+' m' :
            p.salto != null ? '¡Listo!' : safe ? '¡Salta!' : dist > far && dist < range(p.v,1.08) ? 'Prepárate' :
            p.last < 0 ? '◀ ▶' : p.last ? '◀' : '▶';
          if (p.cue !== cue) {
            p.cue = cue;
            if (btnJ[i]) btnJ[i].classList.toggle('fz-on', cue === '¡Salta!');
            hints.set(i, cue ? signal(cue, cue === '¡Salta!' || p.praise > t ? '#006044' : cue === 'Prepárate' ? '#78400c' : '#413063') : '');
          }
          hints.guia?.(i,p.zone.visible ? 1-dist/12 : null,1-far/12,1-near/12,dist<near);
        }
        // Tras tropezar, todos recuperan el paso sin una segunda pulsación.
        if (p.stun > 0) {
          p.stun = Math.max(0,p.stun-dt);
          if (!p.stun) jump(i);
        } else if (p.done == null) p.v = Math.max(p.v, 2.35);
        const z0 = p.z, v0 = p.v;
        p.z += v0 * -Math.expm1(-drag*dt)/drag;
        p.v *= Math.exp(-drag*dt);
        p.ph += (p.z-z0)*1.8;
        p.landing = Math.max(0,p.landing-dt);
        p.recoil *= Math.exp(-10*dt);
        // Resolver el cruce dentro del cuadro, antes de actualizar la altura.
        if (nf != null && z0 < nf-.6 && p.z >= nf-.6) {
          const cross = -Math.log1p(-drag*dist/v0)/drag;
          const k = fences.indexOf(nf);
          const altura=jumpHeight(p.y,p.vy,cross);
          if (noche && !p.fences[k]) recoger(i,k);
          if (altura < .35) {
            if(noche&&!p.fences[k]){p.ultimoFallo=t;p.rescate=k;p.beat=-1;p.luna=0;}
            p.fences[k] = 'no'; st.grada?.dar(i,'pena'); rows[i].lamps[k].className = 'no';
            p.serie = p.faroles = 0; p.salto = null; p.last = -1; p.pasos=0; p.cadencia=0; p.v = 0; p.z = nf - 1.8; p.recoil = 1.2; p.stun = .7; p.jAt = null;
            C.sfx.bump(); p.h.userData.stun && p.h.userData.stun(1);
            p.mon.userData.hitK = 1;
            st.burst(new TH.Vector3(lx(i),.6,-nf), ['#ff4d6d','#fff'],10,{spd:3});
          } else if (!p.fences[k]) {
            p.ultimoFallo=null;
            p.fences[k] = 'ok'; st.grada?.dar(i,'alegria'); rows[i].lamps[k].className = 'ok';
            p.serie = (p.serie || 0) + 1;
            const luz = noche && luzDeLuna(altura);
            p.faroles = luz ? (p.faroles || 0)+1 : 0;
            // Las herraduras marcan el plano que se acaba de superar.
            G.FZ_HUELLA?.(st,i,new TH.Vector3(lx(i),0,-nf),'M-12 11Q-19-15 0-15Q19-15 12 11L6 11Q12-7 0-8Q-12-7-6 11Z','#ffaa29',4,luz ? 2.9 : 2.2,.9);
            if (luz) {
              p.luna=t+impulsoLuna(p.faroles);
              rows[i].lamps[k].className='luz';
              st.grada?.dar(i,'triunfo');
              if (!p.cpu) C.tone(1410,.14,.17,'triangle',.05);
            }
            p.praise = t + .66;
            p.v = Math.min(vmax(p), p.v + (luz ? 3.1 : 1.45) + Math.min(2, p.serie - 1) * .38);
            if (!p.cpu) {
              C.tone(784,0,.1,'sine',.048); C.tone(988,.08,.14,'sine',.04);
              st.burst(new TH.Vector3(lx(i),.82,-nf), luz ? ['#fffbe4','#ffb320','#ff7545'] : ['#ffe48a','#83ffcd'], luz ? 13 : 9, {spd:2.1,life:360,size:.16});
            }
          }
        }
        if (p.y > 0 || p.vy > 0) {
          p.y = jumpHeight(p.y,p.vy,dt); p.vy -= 16 * dt;
          if (!p.y) {
            p.vy = 0; p.landing = .2; C.sfx.land();
            st.burst(new TH.Vector3(lx(i),.12,-p.z+.32),['#edcf9f','#ffe4ac'],6,{spd:1.35,size:.25,life:300,g:3});
          }
        }
        if(noche)recoger(i,follow,p,t);
        p.g.position.set(lx(i),p.y,-p.z-p.recoil);
        p.ajustaSombra?.();
        if (p.h.userData.run) {
          const rig = p.h.userData;
          rig.air(Math.min(1,p.y*1.4), p.vy);
          rig.run(t,p.stun>0 ? 0 : p.v,dt);
          p.mon.position.y = p.mon.userData.seat + (rig.bob || 0) - .035*Math.sin(p.landing*5*Math.PI);
          p.mon.position.z = .05 + .24*Math.sin(rig.body.rotation.x);
          p.mon.rotation.x = rig.riderPitch || 0;
          if (p.v > 3.5 && p.y <= 0 && Math.random() < dt * p.v * .9) st.burst(new TH.Vector3(lx(i) + rnd(-.25, .25), .1, -p.z + .6), ['#e6c793', '#fff6e0'], 3, { spd: 1.2, size: .3, life: 450, g: -1 }); } // polvito de los cascos
        else p.h.rotation.x = p.y > 0 ? -.18 : Math.sin(p.ph) * .14 * Math.min(1, p.v / 6);
        if (p.done == null && p.z >= L) { p.done = t-dt-Math.log1p(-drag*(L-z0)/v0)/drag; order.push(i); order.sort((a,b) => P[a].done-P[b].done); C.sfx.fan(); st.confetti(p.g.position.clone().setY(2), 40); } });
      if (t >= updateAt) { positions(); updateAt = t + .1; }
      // Muestras espaciadas por tiempo. Incluir siempre el fotograma de llegada.
      if (repetir && (order.length ? P[order[0]].done >= t-dt : P.some(p => p.z > L-8))) {
        const ultima = cinta[cinta.length-1];
        if (!ultima || (t > ultima.t && (order.length || t - ultima.t >= .032))) {
          cinta.push({ t, pos:P.map(p => p.g.position.clone()) });
          if (cinta.length > 20) cinta.shift();
        }
      }
      if (P.some(p => p.cue)) hints.place();
      // la cámara encuadra a todos los caballitos (no solo al de adelante)
      const zs = P.filter(p => p.done == null).map(p => p.z), Z2 = zs.length ? zs : P.map(p => p.z), lo = Math.min(...Z2), hi = Math.max(...Z2), sp = Math.min(30, hi - lo);
      // Evitar que la cámara salte al cambiar el grupo de jinetes que aún corre.
      const ease = 1-Math.exp(-7*dt);
      if (follow == null) follow = lo;
      follow += (Math.min(L,lo*.35+hi*.65)-follow)*ease;
      spread += (sp-spread)*(sp>spread ? 1-Math.exp(-12*dt) : ease);
      encuadre(-follow-2,9+n+spread*1.05,PA ? 4+spread*.45 : 6+spread*.6,2);
      if (order.length === n || t > 55) { P.map((p, i) => i).filter(i => !order.includes(i)).sort((a, b) => P[b].z - P[a].z).forEach(i => order.push(i)); return true; } });
    go = false; hints.rm(); off(); ribbon.remove();
    // Compartir puesto si el crono coincide a la milésima. En el límite
    // de tiempo se ordena a los que faltan por distancia, detrás de la meta.
    order.sc = order.map(i => P[i].done != null ? -Math.round(1000*P[i].done) : -60000-Math.round(1000*(L-P[i].z)));
    await llegada(st, P, order, cinta, L);
    return order;
  } };

// ===================== 8) Lluvia de linternas (recolectar) =====================

// ---------- piezas premium de Lluvia de Linternas ----------
// tōrō de piedra estilo Kasuga (base, poste, plataforma, caja de fuego con ventanas encendidas, techo con hōju); todos en 2 mallas
const toroRing = (sc, rad, N) => toroAt(sc, [...Array(N).keys()].map(k => { const a = k / N * Math.PI * 2; return [Math.cos(a) * rad, Math.sin(a) * rad, -a + Math.PI / 2, 1]; }));
const toroAt = (sc, pts) => { const FX2 = G.FZ_FX2, B = FX2.B(), L = FX2.B(), TH = T(), st0 = 0x9d978a, st1 = 0x8a8478, st2 = 0xb0aa9c;
  for (const [x, z, ry] of pts) {
    B.add('cyl6', x, .1, z, .95, .2, .95, st1, ry).add('cyl6', x, .26, z, .7, .14, .7, st0, ry).add('cyl12', x, .75, z, .28, .9, .28, st2, ry).add('cyl12', x, .74, z, .34, .06, .34, st1, ry)
     .add('cyl6', x, 1.28, z, .85, .16, .85, st0, ry).add('cyl6', x, 1.38, z, .64, .06, .64, st1, ry);
    { const c = Math.cos(ry), s2 = Math.sin(ry); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([u, v]) => B.add('box', x + (u * c + v * s2) * .21, 1.62, z + (-u * s2 + v * c) * .21, .09, .46, .09, st2, ry)); }
    L.add('box', x, 1.62, z, .36, .32, .36, 0xffc060, ry);
    B.add('cyl6', x, 1.92, z, 1.1, .1, 1.1, st1, ry).add('cone', x, 2.14, z, 1.05, .36, 1.05, st0, ry).add('cyl12', x, 2.36, z, .14, .1, .14, st1, ry).add('sph', x, 2.48, z, .18, .22, .18, st2, ry);
    [0, 1, 2, 3, 4, 5].forEach(j => { const b = ry + j / 6 * Math.PI * 2 + Math.PI / 6; B.add('sph', x + Math.cos(b) * .53, 1.99, z + Math.sin(b) * .53, .09, .09, .09, st1); }); } // warabite: puntas del techo
  const m = B.mesh({ noise: .08, ao: true, m: { flatShading: false, roughness: .95 } }); sc.add(m);
  const lm = L.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true }) }); sc.add(lm); };
// linternas que caen: chōchin rojo (1) y dorado (3) de papel con kanji, nube de lluvia con gotas; sombra suave
const lanKit = (st) => { const TH = T(), C = X();
  const paper = (bg, ink, kj) => C.canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(.5, bg[1]); g.addColorStop(1, bg[0]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; for (let y = 8; y < h; y += 19) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.font = '900 150px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; [w * .25, w * .75].forEach(x => c.fillText(kj, x, h / 2 + 6)); });
  const geoB = new TH.SphereGeometry(.36, 24, 16), geoR = new TH.TorusGeometry(.36, .012, 6, 28), geoC = new TH.CylinderGeometry(.2, .22, .1, 18), geoK = new TH.ConeGeometry(.05, .26, 8), geoH = new TH.TorusGeometry(.06, .015, 6, 12);
  const mk = (bg, ink, kj, emi) => { const tx = paper(bg, ink, kj); return { body: new TH.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: emi, roughness: .7 }), rib: new TH.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: .2 }) }; };
  const RED = mk(['#a3140e', '#ff3a22'], '#1a0a06', '祭', .75), GOLD = mk(['#c48a10', '#ffe27a'], '#7a1206', '福', .95);
  const blk = new TH.MeshStandardMaterial({ color: 0x1b1714, roughness: .45, metalness: .3 }), gold = new TH.MeshStandardMaterial({ color: 0xffd25a, roughness: .25, metalness: .85, emissive: 0x5a3a00, emissiveIntensity: .4 });
  const lantern = (gold2) => { const g = new TH.Group(), Mx = gold2 ? GOLD : RED, b = new TH.Mesh(geoB, Mx.body); b.scale.y = 1.22; g.add(b);
    for (let k = -3; k <= 3; k++) { const a = k / 4 * Math.PI / 2, r = new TH.Mesh(geoR, Mx.rib); r.scale.setScalar(Math.cos(a) * 1.01); r.rotation.x = Math.PI / 2; r.position.y = Math.sin(a) * .36 * 1.22; g.add(r); }
    [1, -1].forEach(sd => { const c = new TH.Mesh(geoC, gold2 ? gold : blk); c.position.y = sd * .42; g.add(c); });
    const h = new TH.Mesh(geoH, gold2 ? gold : blk); h.position.y = .52; g.add(h); const tas = new TH.Mesh(geoK, gold2 ? gold : RED.body); tas.position.y = -.58; tas.rotation.x = Math.PI; g.add(tas);
    const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: gold2 ? 0xffd25a : 0xff6a3a, transparent: true, opacity: gold2 ? .85 : .6, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(gold2 ? 2.4 : 1.8); g.add(gl);
    if (gold2) { const sp = []; for (let k = 0; k < 4; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xfff2b0, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); s.scale.setScalar(.25); g.add(s); sp.push(s); }
      let t = Math.random() * 6; g.userData.tick = (dt) => { t += dt; sp.forEach((s, k) => { const a = t * 2.4 + k * 1.57; s.position.set(Math.cos(a) * .55, Math.sin(t * 3 + k) * .4, Math.sin(a) * .55); s.material.opacity = .5 + .5 * Math.sin(t * 9 + k * 2); }); g.rotation.z = Math.sin(t * 2.2) * .12; }; }
    else { let t = Math.random() * 6; g.userData.tick = (dt) => { t += dt; g.rotation.z = Math.sin(t * 2.2) * .12; }; }
    return g; };
  // nube de lluvia: bolas suaves unidas en una malla (sombreado suave), panza oscura, gotas que caen
  let cloudGeo = null; const cloudMat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false }), dropMat = new TH.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: .75 }), dropGeo = new TH.CylinderGeometry(.018, .018, .32, 4);
  const cloud = () => { if (!cloudGeo) { const B = G.FZ_FX2.B(); [[0, .05, 0, .62], [.42, -.02, .1, .48], [-.44, -.03, -.05, .5], [.15, .28, -.08, .45], [-.2, .22, .12, .42], [.6, -.1, -.2, .34], [-.62, -.1, .18, .34], [0, -.12, .3, .42]].forEach(([x, y, z, r], k) => B.add('ico1', x, y, z, r * 2, r * 1.6, r * 2, k < 3 ? 0x6d7690 : 0x8a93ac, k)); B.add('ico1', 0, -.22, 0, 2, .5, 1.3, 0x4a5168); cloudGeo = B.geometry({ ao: true, ao0: .6 }); }
    const g = new TH.Group(); g.add(new TH.Mesh(cloudGeo, cloudMat)); const ds = []; for (let k = 0; k < 9; k++) { const d = new TH.Mesh(dropGeo, dropMat); d.position.set((Math.random() - .5) * 1.2, -.3 - Math.random() * 1.4, (Math.random() - .5) * .8); g.add(d); ds.push(d); }
    g.userData.tick = (dt) => { g.rotation.y -= dt * 2; ds.forEach(d => { d.position.y -= dt * 6; if (d.position.y < -1.9) d.position.y = -.3; }); }; return g; };
  // La propia sombra indica el premio o la lluvia, sin otra pasada.
  const shGeo = new TH.PlaneGeometry(1.45, 1.45), tintas = {};
  for (const kind of ['gold', 'red', 'cloud']) {
    const map = C.canvasTex(128, 128, c => {
      const oro = kind === 'gold', nube = kind === 'cloud';
      const g = c.createRadialGradient(64,64,30,64,64,64);
      g.addColorStop(0,'#201336c0'); g.addColorStop(1,'#20133600');
      c.fillStyle = g; c.fillRect(0,0,128,128);
      if (oro) {
        c.save(); c.translate(64,64);
        c.fillStyle = '#ffcb47'; c.strokeStyle = '#3e2248'; c.lineWidth = 2;
        for (let j = 0; j < 8; j++) {
          c.rotate(Math.PI / 4);
          c.beginPath(); c.moveTo(-8,-44); c.lineTo(0,-60); c.lineTo(8,-44); c.closePath();
          c.fill(); c.stroke();
        }
        c.restore();
      }
      c.beginPath(); c.arc(64,64,45,0,Math.PI*2);
      c.fillStyle = oro ? '#581d39' : nube ? '#183464' : '#311e3a';
      c.fill();
      c.strokeStyle = oro ? '#ffd344' : nube ? '#a1e3ff' : '#ff9284';
      c.lineWidth = 6; c.stroke();
      c.fillStyle = '#fffbea'; c.font = '900 52px system-ui'; c.textAlign = 'center';
      c.fillText(oro ? '+3' : nube ? '!' : '+1',64,82);
    });
    tintas[kind] = new TH.MeshBasicMaterial({map, transparent:true, depthWrite:false});
  }
  return { make: (kind) => kind === 'cloud' ? cloud() : lantern(kind === 'gold'), shadow: kind => new TH.Mesh(shGeo, tintas[kind]) }; };
// Suelo de madera lacada e incrustaciones de latón. Los aros más luminosos
// caen fuera de la zona de captura. Una sola textura sustituye al baldosín.
const plazaFestival = () => {
  const TH = T(), tau = Math.PI * 2;
  const mapa = X().canvasTex(768, 768, c => {
    c.translate(384, 384);
    const aro = (radio, tinta, ancho) => {
      c.beginPath(); c.arc(0, 0, radio, 0, tau);
      c.lineWidth = ancho; c.strokeStyle = tinta; c.stroke();
    };
    const grad = c.createRadialGradient(-46, -58, 12, 0, 0, 384);
    grad.addColorStop(0, '#697ca3'); grad.addColorStop(.76, '#44567f'); grad.addColorStop(1, '#283260');
    c.fillStyle = grad; c.fillRect(-384, -384, 768, 768);
    for (let i = -10; i < 10; i++) {
      const x = i * 40;
      c.fillStyle = '#1c20414c'; c.fillRect(x, -384, 1.8, 768);
      c.fillStyle = '#e0edff28'; c.fillRect(x + 2, -384, 1.3, 768);
      c.fillStyle = '#15254450';
      for (let y = -374 + (i & 1) * 112; y < 380; y += 224) c.fillRect(x, y, 40, 1.7);
    }
    const flor = (n, largo, ancho, tinta, filo) => {
      c.save();
      for (let i = 0; i < n; i++) {
        c.rotate(tau / n); c.beginPath(); c.moveTo(0, 0);
        c.bezierCurveTo(ancho, -largo * .46, ancho * .72, -largo, 0, -largo);
        c.bezierCurveTo(-ancho * .72, -largo, -ancho, -largo * .46, 0, 0);
        c.fillStyle = tinta; c.fill(); c.strokeStyle = filo; c.lineWidth = 2; c.stroke();
      }
      c.restore();
    };
    flor(12, 170, 45, '#a9bdff14', '#f9dda641');
    c.rotate(tau / 24);
    flor(12, 114, 28, '#64719f70', '#ffe8c352');
    c.rotate(-tau / 24);
    aro(32, '#d6dfff41', 4); aro(16, '#efcb9147', 22);
    aro(190, '#d4cfff35', 3); aro(198, '#fff3d833', 2);
    aro(330, '#dbc9ef5e', 2); aro(339, '#f2ce8888', 3);
    aro(364, '#472f50', 40); aro(364, '#ac3d47', 31);
    aro(346, '#ffdc87', 4); aro(379, '#f2a854', 5);
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48); c.save(); c.translate(0, -363);
      if (i % 3 === 0) {
        const luz = c.createRadialGradient(0, 0, 9, 0, 0, 81);
        luz.addColorStop(0, '#ffb84f99'); luz.addColorStop(1, '#ff905000');
        c.fillStyle = luz; c.fillRect(-81, -81, 162, 162);
        flor(5, 14, 6, '#fff5c3', '#ffdda3');
      } else {
        c.rotate(.7854); c.fillStyle = '#ffcb78'; c.fillRect(-4, -4, 8, 8);
      }
      c.restore();
    }
  });
  const tapa = mesh(new TH.CircleGeometry(7.38, 48), Mt(0xffffff, { map: mapa, roughness: .8 }), 0, .305, 0);
  tapa.rotation.x = -Math.PI / 2;
  return tapa;
};
MINI.linternas = { n: 'Lluvia de Linternas', e: '🏮', d: 'Caen linternas del cielo: atrápalas con tu palanca. Las doradas valen 3 y caen juntas al final. ¡Cuidado con las nubes de lluvia, te dejan mojado y lento! Si embistes a alguien a la carrera, lo mandas rodando lejos de su linterna.', how: () => '🕹️ Muévete',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#1c2a5a', '#4a3a7a', '#ff9a6b'); st.setScene(sc); const n = S0.pl.length, R = 7;
    if (G.FZ_PAIS && G.FZ_PAIS(st, sc, 'noche', { hanabi: true, lanterns: true, r: 170 })) G.FZ_PAIS.set(st, sc, 'santuario', { z0: -10, night: true, w: 8 });
    F.floor(sc, 0x3a5a3a, 100); const plaza = mesh(new TH.CylinderGeometry(R + .4, R + .6, .3, 48), Mt(PREM ? 0x63283b : 0xc9b78a), 0, .15, 0); sc.add(plaza);
    if (PREM) sc.add(plazaFestival());
    if (PREM && G.FZ_FX2) toroRing(sc, R + 1.6, 16); else for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, l = G.FZ_PARTS.lanternStone(1.2); l.position.set(Math.cos(a) * (R + 1.6), 0, Math.sin(a) * (R + 1.6)); sc.add(l); }
    const LK = PREM ? lanKit(st) : null;
    for (let k = 0; k < 60; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, opacity: .6, depthWrite: false })); s.position.set(rnd(-40, 40), rnd(8, 25), rnd(-40, -10)); s.scale.setScalar(rnd(.2, .6)); sc.add(s); }
    const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .7; const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(Math.cos(a) * 3, .3, Math.sin(a) * 3); sc.add(mon); const ring = mesh(new TH.RingGeometry(.6, .8, 24), new TH.MeshBasicMaterial({ color: col(i) })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; mon.add(ring); P.push({ mon, in: [0, 0], v: new TH.Vector3(), sc: 0, wet: 0, cpu: G.FZ_CPU(S0.pl[i]), tgt: null }); }
    // Reservar el radio completo desde el inicio. La cámara no persigue al
    // jugador que llegue primero al borde ni desplaza los objetivos al caer.
    const centro = new TH.Vector3(0, .6, 2.1);
    let aspecto;
    const encuadrar = () => {
      aspecto = st.cam.aspect;
      const tan = Math.tan(st.cam.fov * Math.PI / 360);
      const distancia = Math.max(18.2, (R + .55) / (tan * aspecto) + 1.5);
      const angulo = .94;
      st.look(centro, distancia * Math.cos(angulo) / (st.portrait ? 1.3 : 1),
        distancia * Math.sin(angulo) / (st.portrait ? 1.25 : 1));
      st.camP.copy(st.camT);
      // Las etiquetas se proyectan antes de camStep incluso al girar el móvil.
      st.cam.position.copy(st.camP); st.cam.lookAt(centro); st.cam.updateMatrixWorld();
    };
    encuadrar();
    const drops = [], reserva = { cloud: [], red: [], gold: [] };
    const aroCaida=new TH.RingGeometry(.92,1,32), tintas={};
    for (const [k,color] of Object.entries({gold:0xffdb44,cloud:0x7562d2,red:0xff6548}))
      tintas[k]=new TH.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false});
    const fabricar = kind => {
      let o;
      if (LK) o = LK.make(kind);
      else {
        o = new TH.Group();
        if (kind === 'cloud') {
          for (let j = 0; j < 3; j++) o.add(mesh(new TH.SphereGeometry(.5, 10, 8), Mt(0x55607a), (j - 1) * .5, 0, 0));
        } else {
          const oro = kind === 'gold';
          const ch = mesh(new TH.SphereGeometry(.38, 14, 10), Mt(oro ? 0xffd45a : 0xd7261e,
            { emissive: oro ? 0x8a6a00 : 0x6a0a00, emissiveIntensity: .6 }));
          ch.scale.y = 1.25; o.add(ch);
        }
      }
      const sh = LK ? LK.shadow(kind) : mesh(new TH.CircleGeometry(.5, 16),
        new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25 }));
      sh.rotation.x = -Math.PI / 2;
      sc.add(o, sh);
      const halo = new TH.Mesh(aroCaida, tintas[kind]);
      halo.rotation.x=-Math.PI/2; sc.add(halo);
      return { o, sh, kind, halo };
    };
    const soltar = (kind, a, r, velocidad, final = false) => {
      const d = reserva[kind].pop() || fabricar(kind);
      d.o.visible = d.sh.visible = true; d.final = final; d.vy = -velocidad;
      d.o.position.set(Math.cos(a) * r, 12, Math.sin(a) * r);
      d.o.rotation.y = 0; d.o.scale.setScalar(final ? 1.36 : 1);
      d.sh.position.set(d.o.position.x, .32, d.o.position.z);
      d.halo.position.set(d.o.position.x,.34,d.o.position.z); d.halo.visible=false;
      drops.push(d);
    };
    // Las mallas permanecen en la escena para que setScene libere también
    // sus materiales y texturas. Ninguna CPU sigue una linterna reciclada.
    const guardar = d => {
      d.halo.visible = d.o.visible = d.sh.visible = false;
      reserva[d.kind].push(d);
      for (const p of P) if (p.tgt === d) p.tgt = null;
    };
    const cuerpos = P.map(p => ({ o: p.mon, v: p.v })), limites = { R: R - .4 };
    let cierre = false;
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; }); await C.countdown(); const D = 30, ck = F.clock(D); let acc = 0;
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    // Tiempo de decisión propio de la dificultad. La velocidad física es la misma para todos.
    P.forEach(p => { p.think = 0; p.delay = G.FZ_K(p.cpu, 'b', .19); });
    await F.runLoop(st, (t, dt) => {
      ck.set(t);
      if (aspecto !== st.cam.aspect) encuadrar();
      // Todas las linternas llegan antes de que suene el final. Última
      // oportunidad en círculo, con un destino de oro por participante.
      if (t < D - 4.65) {
        acc += dt * (1.6 + t * .06);
        while (acc >= 1) {
          acc -= 1;
          const k = Math.random();
          soltar(k < ((st.edicion==='g:linternas') ? .23 : .14) ? 'cloud' : k < ((st.edicion==='g:linternas') ? .55 : .3) ? 'gold' : 'red',
            rnd(0, Math.PI * 2), Math.sqrt(Math.random()) * (R - .6), rnd(3.5, 5));
        }
      } else if (!cierre && t >= D - 3.95) {
        cierre = true;
        const a = rnd(0, Math.PI * 2);
        for (let j = 0; j < n; j++) soltar('gold', a + j * Math.PI * 2 / n, 3.76, 3.32, true);
        C.tone(740, 0, .22, 'sine', .09);
        C.tone(1110, .15, .26, 'sine', .07);
      }
      P.forEach((p, i) => { if (p.cpu) {
          if (t >= p.think) {
            p.think = t + p.delay;
            let best = Infinity; p.tgt = null;
            for (const d of drops) {
              if (d.kind === 'cloud') continue;
              const v = d.o.position, m = p.mon.position;
              const cost = Math.hypot(v.x - m.x, v.z - m.z) + v.y * .32
                + (P.some(q => q !== p && q.tgt === d) ? 4 : 0) - (d.kind === 'gold' ? 1.3 : 0);
              if (cost < best) { best = cost; p.tgt = d; }
            }
          }
          const at = p.tgt && p.tgt.o.position, m = p.mon.position;
          const x = at ? at.x - m.x : 0, z = at ? at.z - m.z : 0, len = Math.max(.75, Math.hypot(x, z));
          p.in[0] = x / len * .9; p.in[1] = z / len * .9;
        }
        // La nube frena al principio y luego deja recuperar el paso poco a poco.
        p.rueda = Math.max(0,(p.rueda||0)-dt); p.choque = Math.max(0,(p.choque||0)-dt); const mando = p.rueda>0 ? 1.6 : 8; const sp = 7 - 4.5 * Math.min(1, Math.max(0, p.wet) / 1.1); p.wet = Math.max(0,p.wet-dt); p.v.x += (p.in[0] * sp - p.v.x) * Math.min(1, dt * mando); p.v.z += (p.in[1] * sp - p.v.z) * Math.min(1, dt * mando); p.mon.position.x += p.v.x * dt; p.mon.position.z += p.v.z * dt;
        const r = Math.hypot(p.mon.position.x, p.mon.position.z); if (r > R - .4) { p.mon.position.x *= (R - .4) / r; p.mon.position.z *= (R - .4) / r; } if (Math.hypot(p.v.x, p.v.z) > .5) C.turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt); p.mon.userData.lean = Math.min(.3, Math.hypot(p.v.x, p.v.z) * .04); });
      // Topetazo: al chocar corriendo, el más rápido hacia el otro lo empuja y conserva el paso.
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        const A = P[a], B = P[b], dx = B.mon.position.x - A.mon.position.x, dz = B.mon.position.z - A.mon.position.z, d = Math.hypot(dx, dz);
        if (d > 1.15 || d < .01 || A.choque || B.choque) continue;
        const ux = dx / d, uz = dz / d, va = A.v.x * ux + A.v.z * uz, vb = -(B.v.x * ux + B.v.z * uz);
        if (va + vb < 4.2) continue;
        const gana = va >= vb, V = gana ? B : A, H = gana ? A : B, s = gana ? 1 : -1, parejo = Math.abs(va - vb) < 1.2;
        const f = Math.min(1.2, (va + vb) / 9);
        V.v.x = ux * s * (6 + 3 * f); V.v.z = uz * s * (6 + 3 * f); V.rueda = .38;
        if (parejo) { H.v.x = -ux * s * 7; H.v.z = -uz * s * 7; H.rueda = .38; } else { H.v.x *= .55; H.v.z *= .55; }
        A.choque = B.choque = .8;
        G.FZ_JUGO?.golpe(new TH.Vector3(A.mon.position.x + dx / 2, 1.1, A.mon.position.z + dz / 2), .5 + .5 * f, 0xffc94a); G.FZ_JUGO?.freno(45);
        V.mon.userData.mood?.('wow', .7); C.sfx.bump?.();
      }
      C.sep(cuerpos, limites); // no se atraviesan: se empujan suavecito
      for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.o.position.y += d.vy * dt; d.o.rotation.y += dt * 2; if (d.o.userData.tick) d.o.userData.tick(dt); d.sh.scale.setScalar(d.final ? 1.6 : Math.max(.85, 1.42 - d.o.position.y / 16));
        const segundos=(d.o.position.y-1.6)/-d.vy;
        d.halo.visible=segundos<.82;
        if (d.halo.visible) d.halo.scale.setScalar(.64+Math.max(0,segundos)*.76);
        if (d.o.position.y < 1.6) { const who = nearest(P, d.o.position); if (who >= 0 || d.o.position.y < .3) { if (who >= 0) { const p = P[who];
          st.grada?.dar(who,d.kind==='cloud'?'pena':d.kind==='gold'?'triunfo':'alegria');
          // Tres farolillos al recoger el premio triple.
          if (d.kind==='gold') G.FZ_HUELLA?.(st,who,p.mon,'M-4-11L4-11L4-8C15-5 15 6 4 8L4 12L-4 12L-4 8C-15 5-15-5-4-8Z','#fd6927',3,2,.42);
          p.until = t + .65; p.bonus = d.kind === 'cloud' ? 'Lento' : d.kind === 'gold' ? '+3' : '+1';
          if (d.kind === 'cloud') { p.wet = 1.75; C.sfx.lose(); st.burst(d.o.position.clone(), '#7ab8ff', 20, { spd: 3, g: 6 }); } else { if (d.kind === 'gold') p.wet = 0; p.sc += d.kind === 'gold' ? 3 : 1; G.FZ_OIDO?.marcador?.(P); C.sfx.coin(d.kind === 'gold' ? 3 : 1); p.mon.userData.hitK = .5; st.burst(d.o.position.clone(), d.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#ff4d4d', '#ffd45a'], 14, { spd: 3 }); } } else if (d.kind === 'cloud') st.burst(d.o.position.clone(), '#7ab8ff', 10, { spd: 2, g: 6 }); guardar(d); drops.splice(k, 1); } } }
      P.forEach((p, i) => {
        const label = t < p.until ? p.bonus + ' · ' + p.sc : p.wet > 0 ? 'Lento ' + p.wet.toFixed(1).replace('.',',') + ' · ' + p.sc : String(p.sc);
        if (p.label !== label) { p.label = label; tg.set(i, signal(label, p.wet > 0 ? '#344588' : '#765000')); }
        tg.guia?.(i,p.wet>0 ? 1-p.wet/1.75 : null,0,1,true);
      });
      tg.place(); return t >= D; });
    off(); ck.rm(); drops.forEach(guardar); const order = F.rankBy(n, i => P[i].sc);
    await F.remate(st, P, order, 1200, { tags: tg, toma: { desde: .05, hasta: .92, giro: -.48 }, festejo: order.sc[0] > 0 });
    tg.rm(); return order;
  } };

// 9) El sumo ahora vive en fiesta-minis-sumo.js («¡Hakkeyoi! Gran Sumo», dohyō completo)

// ===================== 10) Farolitos Gemelos (memoria) =====================
// 4 faroles chōchin en rombo, como los botones de un control (△ arriba, ○ derecha, ✕ abajo, □ izquierda).
// Tanuki los enciende en un orden y cada quien lo repite con sus 4 botones (o con el control: misma posición).
const LAN = [ // 0 arriba, 1 derecha, 2 abajo, 3 izquierda
  { sym: '△', col: 0x22c070, css: '#22c070', x: 0, y: 1.75, f: 523 },
  { sym: '○', col: 0xe8302a, css: '#e8302a', x: 1.95, y: 0, f: 659 },
  { sym: '✕', col: 0x2f7dff, css: '#2f7dff', x: 0, y: -1.75, f: 392 },
  { sym: '□', col: 0xff5fb0, css: '#ff5fb0', x: -1.95, y: 0, f: 784 }];
// farol de papel japonés: costillas de bambú, tapas negras, cordón, borla y su símbolo pintado
const chochin = (L, r, gtex) => { const TH = T(), C = X(), g = new TH.Group();
  const tx = C.canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0000'); gr.addColorStop(.5, L.css + '55'); gr.addColorStop(1, '#0000'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#0002'; c.lineWidth = 2; for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = L.css; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26);
    [w * .25, w * .75].forEach(cx => { c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, h / 2, 62, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = L.css; c.stroke(); c.font = '900 92px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = L.css; c.fillText(L.sym, cx, h / 2 + 4); }); });
  const mat = new TH.MeshStandardMaterial({ map: tx, color: 0xffffff, emissive: L.col, emissiveMap: tx, emissiveIntensity: .08, roughness: .75 });
  const body = new TH.Mesh(new TH.SphereGeometry(r, 32, 24), mat); body.scale.y = 1.3; g.add(body);
  const rib = new TH.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: .18 });
  for (let k = -4; k <= 4; k++) { const a = k / 5 * Math.PI / 2, rr = r * Math.cos(a) * 1.005; const ring = new TH.Mesh(new TH.TorusGeometry(rr, .012, 6, 40), rib); ring.rotation.x = Math.PI / 2; ring.position.y = r * 1.3 * Math.sin(a); g.add(ring); }
  const blk = new TH.MeshStandardMaterial({ color: 0x1b1714, roughness: .5, metalness: .2 });
  [1, -1].forEach(s => { const cap = new TH.Mesh(new TH.CylinderGeometry(r * .55, r * .6, .16, 24), blk); cap.position.y = s * r * 1.2; g.add(cap); const lip = new TH.Mesh(new TH.TorusGeometry(r * .58, .025, 6, 24), Mt(0xd9a630, { metalness: .6, roughness: .3 })); lip.rotation.x = Math.PI / 2; lip.position.y = s * r * 1.12; g.add(lip); });
  const hook = new TH.Mesh(new TH.TorusGeometry(.09, .018, 6, 16), blk); hook.position.y = r * 1.38; g.add(hook);
  const tas = new TH.Mesh(new TH.ConeGeometry(.08, .3, 8), Mt(L.col)); tas.position.y = -r * 1.45; g.add(tas); const knot = new TH.Mesh(new TH.SphereGeometry(.05, 8, 6), Mt(0xd9a630)); knot.position.y = -r * 1.3; g.add(knot);
  const lt = new TH.PointLight(L.col, 0, 7); g.add(lt);
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: gtex, color: L.col, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending }));
  glow.scale.setScalar(r * 6); g.add(glow);
  g.userData = { mat, lt, glow, body }; return g; };
// fondo: noche de festival con puestos, cuerdas de faroles, salón, pagoda, arces y montañas
const festBack = (st, sc) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS, pick = (a) => a[ri(a.length)];
  const fl = mesh(new TH.PlaneGeometry(90, 90), Mt(0x6a5a4c, { roughness: .95 })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
  for (let x = -12; x <= 12; x += 1.5) for (let z = -16; z <= 6; z += 1.5) { const s = mesh(new TH.BoxGeometry(1.4, .04, 1.4), Mt(pick([0x8a7a66, 0x7d6e5c, 0x948472]), { roughness: 1 })); s.position.set(x + (z % 3 ? .75 : 0), .02, z); sc.add(s); }
  for (let k = 0; k < 90; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: rnd(.3, .9), depthWrite: false })); s.scale.setScalar(rnd(.12, .3)); s.position.set(rnd(-60, 60), rnd(16, 40), -60); sc.add(s); }
  if (FX2 && FX2.hall) { const h = FX2.hall({ w: 7, d: 4.4, h: 2, ph: .9, post: 0xe0261e, roof: 0x2c3e66, bracket: 0x1fa37a, shachi: true }); h.position.set(0, 0, -20); h.scale.setScalar(1.3); sc.add(h);
    const pg = FX2.pagoda(5, { body: 0xe0261e, roof: 0x2c3e66 }); pg.position.set(-15, 0, -24); sc.add(pg);
    for (const [x, z] of [[-11, -12], [12, -13], [-19, -17], [20, -18]]) { const t = Math.abs(x) > 15 ? FX2.maple() : FX2.sakura(); t.position.set(x, 0, z); t.scale.setScalar(rnd(1.3, 1.7)); sc.add(t); }
    if (FX2.stall) [[-8.5, -6, .5], [8.5, -6, -.5], [-9.5, -1, .9], [9.5, -1, -.9]].forEach(([x, z, ry], k) => { const s = FX2.stall([0xe0392b, 0x2f7dff, 0xff5fb0, 0x22c070][k]); s.position.set(x, 0, z); s.rotation.y = ry; s.scale.setScalar(1.5); sc.add(s); });
    if (FX2.chochin) for (let k = -7; k <= 7; k++) for (const z of [-9, -13]) { const c = FX2.chochin(.22, k % 2 ? 0xd42a1e : 0xffd23a); c.position.set(k * 1.5, 4.6 - Math.cos(k / 7 * 1.4) * .9 + (z + 9) * -.1, z); sc.add(c); }
  } else { const h = PT.hall(10, 4); h.position.set(0, 0, -20); sc.add(h); }
  if (PREM && FX2) toroAt(sc, [[-6.5, -3, 0], [6.5, -3, 0]], 1.15); else for (const x of [-6.5, 6.5]) { const l = PT.lanternStone(1.4); l.position.set(x, 0, -3); sc.add(l); }
  for (let k = 0; k < 7; k++) { const m = mesh(new TH.ConeGeometry(rnd(9, 13), rnd(7, 11), 9), Mt([0x1f5a6a, 0x2a4a7a, 0x233f66][k % 3], { flatShading: true })); m.position.set(-36 + k * 12, 2.5, -45 - rnd(0, 8)); sc.add(m); }
  const moon = new TH.Mesh(new TH.SphereGeometry(3, 24, 16), new TH.MeshBasicMaterial({ color: 0xfff2c0 })); moon.position.set(22, 26, -70); sc.add(moon); };
// 4 botones táctiles en rombo; orden en el DOM = abajo, derecha, izquierda, arriba (así el control físico usa la misma posición)
const pads4 = (players, onInput) => { const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']], ORD = [2, 1, 3, 0], DIR = ['U', 'R', 'D', 'L'], CL = ['u', 'r', 'd', 'l'];
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad4 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = ORD.map(s => `<button data-s="${s}" data-d="${DIR[s]}" class="${CL[s]}" style="--lc:${LAN[s].css}">${LAN[s].sym}</button>`).join('') + `<img src="${(C.img || C.AR().img)(players[i].c)}" alt="">`; box.appendChild(el);
    el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onInput(i, +b.dataset.s); })); });
  const kd = (e) => { if (e.repeat) return; const m = { ArrowUp: [0, 0], ArrowRight: [0, 1], ArrowDown: [0, 2], ArrowLeft: [0, 3], w: [1, 0], d: [1, 1], s: [1, 2], a: [1, 3] }[e.key]; if (m && hs[m[0]] != null) { e.preventDefault(); onInput(hs[m[0]], m[1]); } };
  addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box); return () => { box.remove(); removeEventListener('keydown', kd); }; };

// tarima de laca negra con cojín zabuton del color del jugador (antes un disco plano)
const memDais = (sc, x, z, c) => { const FX2 = G.FZ_FX2, B = FX2.B(); B.addG(new (T().CylinderGeometry)(.82, .88, .14, 40), x, .07, z, 0, 0x1d1714).addG(new (T().TorusGeometry)(.82, .03, 8, 48).rotateX(Math.PI / 2), x, .14, z, 0, 0xd9a630);
  B.add('box', x, .2, z + .05, .95, .1, .95, c, .785).add('box', x, .255, z + .05, .9, .02, .9, FX2.shade(c, .08), .785); [[.42, 0], [-.42, 0], [0, .42], [0, -.42]].forEach(([dx, dz]) => B.add('sph', x + dx, .27, z + .05 + dz, .09, .06, .09, 0xd9a630)); B.add('sph', x, .29, z + .05, .1, .05, .1, 0xd9a630);
  sc.add(B.mesh({ m: { flatShading: false, roughness: .4 } })); };
// varita de bambú con travesaño de donde cuelgan los 4 farolitos del jugador
const memYoke = (sc, x, z) => { const FX2 = G.FZ_FX2, B = FX2.B(), bam = 0x9aa94a, k = 0x6e7a2e; B.add('cyl12', x + .78, 1.6, z - .05, .07, 3.3, .07, bam); for (let y = .4; y < 3.2; y += .55) B.add('cyl12', x + .78, y, z - .05, .085, .05, .085, k);
  B.add('cyl12', x + .15, 3.22, z, .06, 1.35, .06, bam, 0, 0, Math.PI / 2).add('sph', x - .52, 3.22, z, .08, .08, .08, k);
  [[0, 2.97 + .2], [-.47, 2.55 + .2], [.47, 2.55 + .2]].forEach(([dx, y]) => B.add('cyl', x + dx, (3.22 + y) / 2, z, .012, 3.22 - y, .012, 0x1d1a16)); B.add('cyl', x, 2.38, z, .012, .3, .012, 0x1d1a16);
  sc.add(B.mesh({ m: { flatShading: false, roughness: .6 } })); };
MINI.memoria = { n: 'Farolitos Gemelos', e: '🏮', d: 'Tanuki enciende los <b>4 faroles</b> en un orden: △ arriba, ○ derecha, ✕ abajo y □ izquierda, como los botones de un control. ¡Repite el orden con tus 4 botones (o con los botones del control en la misma posición)! Cada ronda es más larga y más rápida; si te equivocas, quedas fuera. Si caen varios, gana entre ellos quien recordó más pasos.', how: () => '△ ○ ✕ □ Repite el orden',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#141a4a', '#4a3a8a', '#ff9a6a'); st.setScene(sc); if (!(G.FZ_PAIS && G.FZ_PAIS(st, sc, 'noche', { hanabi: true, lanterns: true, r: 170 }))) sc.fog && (sc.fog.near = 30, sc.fog.far = 110); const n = S0.pl.length, W = 3;
    sc.children.filter(o => o.isLight).forEach(l => l.intensity *= .8); festBack(st, sc);
    // armazón de madera con los 4 faroles colgando en rombo
    const CX = 0, CY = 5.1, CZ = -5.2, wood = Mt(0x6b3a1e, { roughness: .8 }), red = Mt(0xe0261e, { roughness: .5 });
    [-3.4, 3.4].forEach(x => { const p = mesh(PREM ? new TH.CylinderGeometry(.17, .2, 7.8, 20) : new TH.BoxGeometry(.32, 7.8, .32), red); p.position.set(x, 3.9, CZ); sc.add(p); const b = mesh(new TH.CylinderGeometry(.3, .36, .3, 12), Mt(0x222222)); b.position.set(x, .15, CZ); sc.add(b);
      if (PREM) [.32, 7.05].forEach(y => { const r = mesh(new TH.TorusGeometry(.2, .035, 8, 24), Mt(0xffd45a, { metalness: .8, roughness: .3 })); r.rotation.x = Math.PI / 2; r.position.set(x, y, CZ); sc.add(r); }); });
    const beam = mesh(new TH.BoxGeometry(8.2, .34, .4), Mt(0x1d1a16)); beam.position.set(0, 7.75, CZ); sc.add(beam); const beam2 = mesh(new TH.BoxGeometry(7.2, .24, .3), red); beam2.position.set(0, 7.2, CZ); sc.add(beam2);
    const big = LAN.map((L, s) => { const g = chochin(L, .62, st.glow); g.position.set(CX + L.x, CY + L.y, CZ + .1); sc.add(g);
      const top = CY + L.y + .85, cord = mesh(new TH.CylinderGeometry(.015, .015, 7.2 - top, 4), Mt(0x1d1a16)); cord.position.set(CX + L.x, (7.2 + top) / 2, CZ + .1); sc.add(cord); return g; });
    // Tanuki 3D (el bueno, el del tablero) sobre su tarima, debajo de los faroles
    const plat = mesh(new TH.CylinderGeometry(1.1, 1.25, .3, 32), Mt(0xe0262e)); plat.position.set(0, .15, -3.4); sc.add(plat);
    const rim = mesh(new TH.TorusGeometry(1.12, .05, 8, 40), Mt(0xffd45a, { metalness: .4 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, .3, -3.4); sc.add(rim);
    let tan = G.FZ_TANUKI3D ? await G.FZ_TANUKI3D(1.7).catch(() => null) : null; if (!tan) tan = G.FZ_TANUKI(); if (tan.userData.props) tan.userData.props.forEach(o => o.visible = false);
    const troot = new TH.Group(); troot.position.set(0, .3, -3.4); troot.add(tan); sc.add(troot);
    const P = []; for (let i = 0; i < n; i++) { const x = F.laneX(i, n, W); const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, PREM && G.FZ_FX2 ? .265 : .075, 2); mon.rotation.y = Math.PI; sc.add(mon);
      if (PREM && G.FZ_FX2) memDais(sc, x, 2, col(i)); else { const ring = mesh(new TH.CylinderGeometry(.75, .75, .05, 28), new TH.MeshBasicMaterial({ color: C.COLS[i], transparent: true, opacity: .75 })); ring.position.set(x, .05, 2); sc.add(ring); }
      const mini = LAN.map((L, s) => { if (PREM) { const l = chochin(L, .16, st.glow); l.position.set(x + L.x * .24, 2.55 + L.y * .24, 2); l.userData.glow.scale.setScalar(.9); l.remove(l.userData.lt); sc.add(l); l.material = l.userData.mat; return l; } const l = mesh(new TH.SphereGeometry(.17, 14, 10), Mt(L.col, { emissive: L.col, emissiveIntensity: .1 })); l.scale.y = 1.25; l.position.set(x + L.x * .24, 2.55 + L.y * .24, 2); sc.add(l); return l; });
      if (PREM && G.FZ_FX2) memYoke(sc, x, 2);
      mon.userData.tagY = (PREM ? 3.62 : 3.3) - mon.position.y; P.push({ mon, mini, alive: true, pos: 0, best: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }
    G.FZ_FIT(st, new TH.Vector3(0, 3.3, -1), 9 + n * .5, 2.6, (n - 1) / 2 * W + 1.2, 2); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    let bob = 0, mirada = 0;
    // Un solo reloj por farol. Repetir color reinicia el destello sin que
    // el apagado del toque anterior corte la segunda respuesta.
    const destello = (m, intensidad) => {
      const base = PREM ? .08 : .1, k = 1 + .32 * intensidad;
      m.material.emissiveIntensity = base + (1.3 - base) * intensidad;
      m.scale.set(k, PREM ? k : 1.25*k, k);
      if (m.userData.glow) m.userData.glow.material.opacity = .9 * intensidad;
    };
    const tanUpd = (t, dt) => {
      troot.rotation.y += (mirada - troot.rotation.y) * (1 - Math.exp(-dt * 17));
      bob = Math.max(0, bob - dt * 3); troot.position.y = .3 + Math.sin(bob * Math.PI) * .35;
      for (const p of P) for (const m of p.mini) {
        const u = m.userData;
        if (!(u.pulso > 0)) continue;
        u.pulso = Math.max(0, u.pulso - dt);
        destello(m, Math.min(1, u.pulso / .13));
      }
    };
    st.upd && st.upd.push && st.upd.push(tanUpd);
    const light = (s, on) => { const u = big[s].userData; u.mat.emissiveIntensity = on ? 1.1 : .08; u.lt.intensity = on ? 3.5 : 0; u.glow.material.opacity = on ? .95 : 0; big[s].scale.setScalar(on ? 1.12 : 1); };
    const flash = async (s, ms) => { light(s, true); bob = 1; mirada = [0, -.5, 0, .5][s]; C.tone(LAN[s].f, 0, ms / 1000, 'triangle', .1); await sleep(ms); light(s, false); await sleep(Math.max(70, ms * .25)); };
    const seq = []; let phase = 'show';
    const press = (i, s) => {
      const p = P[i];
      if (phase !== 'input' || !p.alive || p.pos >= seq.length) return;
      const m = p.mini[s];
      // Evitar que una misma pulsación llegue dos veces por dos controles.
      const tiempo=performance.now();
      if (p.ultima===s && tiempo-p.cuando<92) return;
      p.ultima=s; p.cuando=tiempo;
      m.userData.pulso = .2; destello(m, 1);
      C.tone(LAN[s].f, 0, .12, 'triangle', .06);
      st.grada?.dar(i,seq[p.pos]===s?(p.pos+1===seq.length?'triunfo':'alegria'):'pena');
      if (seq[p.pos] === s) { p.pos++; p.wrong=null;
        if (p.pos%3===0) p.mon.userData.mood?.('smile',.38);
        if (p.pos < seq.length) tg.set(i, signal(p.pos + ' de ' + seq.length));
        if (p.pos === seq.length) {
          // Cuatro destellos sólo cuando se ha repetido la secuencia completa.
          G.FZ_HUELLA?.(st,i,p.mon,'M0-14L4-5L12 0L4 5L0 14L-4 5L-12 0L-4-5Z','#ffc337',4,2.28,.9,s%2 ? .45 : -.45);
           p.best = seq.length; tg.set(i, signal('Completo')); C.sfx.coin(1); } } else { p.alive = false; p.outAt = seq.length; p.partial = p.pos; p.wrong = s; tg.set(i, 'Paso ' + (p.pos + 1)); C.sfx.lose(); p.mon.userData.hitK = 1; } };
    const off = pads4(S0.pl, press); await C.countdown();
    for (let round = 1; round <= 14; round++) { seq.push((st.edicion==='g:memoria') && seq.length%3===2 ? seq[seq.length-1] : ri(4)); if (round === 1) seq.push(ri(4)); phase = 'show'; P.forEach((p, i) => { p.pos = 0; if (p.alive) tg.set(i, `Ronda ${round}`); }); tg.place(); await C.banner(`Mira bien · ${seq.length} faroles`, 900);
      const sp = Math.max(265, 515 - round * 24);
      for (let j=0; j<seq.length; j++) {
        // Frases de tres. Separar también dos destellos consecutivos del mismo farol.
        if (j && j % 3 === 0) await sleep(180);
        else if (j && seq[j] === seq[j-1]) await sleep(100);
        for (let i=0;i<n;i++) if (P[i].alive) tg.set(i, signal((j+1) + ' de ' + seq.length));
        tg.place(); await flash(seq[j], sp);
      }
      mirada = 0;
      await C.banner('¡Tu turno!', 500); phase = 'input';
      P.forEach((p, i) => { if (p.alive) { p.ultima=-1; tg.set(i, '0 de ' + seq.length); } });
      // Una orden por vez, ligada a la ronda. Un fallo no deja más pulsaciones programadas.
      P.forEach(p => {
        if (!p.cpu || !p.alive) return;
        const chance = G.FZ_K(p.cpu, 'g', Math.max(.3, .97 - seq.length * .06));
        p.errAt = Math.random() < chance ? -1 : ri(seq.length);
        p.next = .1 + rnd(.25, .42);
      });
      const lim = 2 + seq.length * .75 + Math.floor((seq.length - 1) / 3) * .18; const ck = F.clock(lim); await F.runLoop(st, (t) => { ck.set(t);
        P.forEach((p, i) => {
          if (!p.cpu || !p.alive || p.pos >= seq.length || t < p.next) return;
          const key = seq[p.pos];
          press(i, p.pos === p.errAt ? (key + 1 + ri(3)) % 4 : key);
          p.next = t + rnd(.25, .42);
        });
        P.forEach((p,i)=>tg.guia?.(i,p.alive ? p.pos/seq.length : null,0,p.pos/seq.length));
        tg.place(); return t > lim || P.every(p => !p.alive || p.pos >= seq.length); }); ck.rm();
        P.forEach((p,i)=>tg.guia?.(i,null));
      P.forEach((p, i) => { if (p.alive && p.pos < seq.length) { p.alive = false; p.outAt = seq.length; p.partial = p.pos; }
        if (p.outAt === seq.length) {
          const step = p.partial + 1, expected = LAN[seq[p.partial]].sym;
          const played = p.wrong == null ? 'Sin tocar' : 'Tocaste ' + LAN[p.wrong].sym;
          const farol=p.mini[seq[p.partial]];
          farol.userData.pulso=.98; destello(farol,1);
          tg.set(i, signal('Paso ' + step + ' · Era ' + expected) + '<br>' + signal(played, '#96243c'));
        }
      });
      phase = 'show'; tg.place(); await sleep(P.some(p => p.outAt === seq.length) ? 1450 : 700);
      const alive = P.filter(p => p.alive).length; if (alive <= 1 && n > 1) break; if (!alive) break; }
    off(); if (st.upd && st.upd.indexOf) { const k = st.upd.indexOf(tanUpd); if (k >= 0) st.upd.splice(k, 1); }
    P.forEach((p, i) => tg.set(i, p.alive ? p.best + ' aciertos' : p.partial + ' de ' + p.outAt)); tg.place(); const order = F.rankBy(n, i => (P[i].alive ? 100 : 0) + P[i].best + (P[i].partial || 0) / 16);
    await F.remate(st, P, order, 1300, { tags: tg, festejo: order.sc[0] > 0 });
    tg.rm(); return order;
  } };
})();
