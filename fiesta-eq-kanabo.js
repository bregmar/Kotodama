// Kotodama: «El Gigante del Kanabō» — minijuego 3 contra 1 (y 2 contra 1) de la Fiesta (pedido de Mario, 2026-12-20). Diseño original.
// El solitario se vuelve gigante y golpea la plaza del templo con su kanabō (mazo de madera con clavos de hierro).
// Mueve la mira con la palanca y pulsa GOLPE: el círculo se pone rojo y, un instante después, cae el mazo.
// Los demás corren por la plaza; con SALTO esquivan la onda del golpe (pero no el golpe directo en el centro).
// Quien recibe el golpe sale volando de la plaza. Si alguien sigue en pie a los 30 segundos, gana el equipo; si no, el gigante.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2, JF = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const cvT = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };

// kanabō: mazo de roble negro que se ensancha, anillos de hierro y clavos; mango con cuerda roja
const kanabo = () => { const TH = T(), E = EQ(), g = new TH.Group(), wood = E.M(0x2a1a12, { roughness: .55, metalness: .1, envMap: E.env(), envMapIntensity: .5 }), iron = E.M(0x5a5a62, { metalness: .8, roughness: .35, envMap: E.env() });
  g.add(E.mesh(new TH.CylinderGeometry(.42, .2, 3.2, 12), wood, 0, 1.9, 0)); g.add(E.mesh(new TH.CylinderGeometry(.14, .16, 1.1, 10), wood, 0, -.2, 0));
  const grip = E.M(0xb0201a, { roughness: .7 }); for (let k = 0; k < 6; k++) {
    const vuelta = E.mesh(new TH.TorusGeometry(.16, .035, 6, 16), grip, 0, -.6 + k * .15, 0);
    vuelta.rotation.x = Math.PI / 2;
    g.add(vuelta);
  }
  [.5, 3.45].forEach(y => { const r = E.mesh(new TH.CylinderGeometry(y > 2 ? .44 : .23, y > 2 ? .44 : .23, .12, 14), iron, 0, y, 0); g.add(r); });
  // Un único dibujo de GPU para las seis hileras de nueve remaches.
  const puas = new TH.InstancedMesh(new TH.ConeGeometry(.06,.2,6),iron,54);
  const punta = new TH.Object3D();
  for (let ry=0;ry<6;ry++) for (let k=0;k<9;k++) {
    const a = k / 9 * TAU + ry * .35, y = 1 + ry * .45, rr = .22 + (y - .3) / 3.2 * .2;
    punta.position.set(Math.cos(a)*(rr+.06),y,Math.sin(a)*(rr+.06));
    punta.rotation.set(0,0,0); punta.lookAt(Math.cos(a)*3,y,Math.sin(a)*3);
    punta.rotateX(Math.PI/2); punta.updateMatrix(); puas.setMatrixAt(ry*9+k,punta.matrix);
  }
  puas.castShadow = puas.receiveShadow = true; g.add(puas);
  return g; };
// plaza de piedra redonda con anillos y kanji 祭 en el centro
const plaza = (R) => { const TH = T(), E = EQ(), g = new TH.Group();
  const tx = cvT(1024, 1024, (c, W) => { const C0 = W / 2; c.fillStyle = '#8f8678'; c.fillRect(0, 0, W, W);
    for (let r = 40; r < C0; r += 56) { const n = Math.max(6, Math.floor(r * TAU / 70)); for (let k = 0; k < n; k++) { const a0 = k / n * TAU + r * .01, a1 = (k + 1) / n * TAU + r * .01, s = rnd(-10, 10); c.fillStyle = `hsl(32,${rnd(5, 10)}%,${54 + s}%)`; c.beginPath(); c.arc(C0, C0, r + 52, a0 + .01, a1 - .01); c.arc(C0, C0, r + 4, a1 - .01, a0 + .01, true); c.fill(); } }
    c.fillStyle = 'rgba(120,30,20,.55)'; c.font = `900 220px ${JF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祭', C0, C0 + 10);
    c.strokeStyle = 'rgba(70,50,30,.5)'; c.lineWidth = 10; c.beginPath(); c.arc(C0, C0, C0 - 8, 0, TAU); c.stroke(); });
  const f = E.mesh(new TH.CircleGeometry(R, 72), E.M(0xffffff, { map: tx, roughness: .9 }), 0, .02, 0, false); f.rotation.x = -Math.PI / 2; g.add(f);
  const rim = E.mesh(new TH.TorusGeometry(R + .1, .16, 8, 80), E.M(0x6a6258, { roughness: .9 }), 0, .05, 0); rim.rotation.x = Math.PI / 2; rim.scale.z = .5; g.add(rim); return g; };

TEAM.kanabo = { n: 'El Gigante del Kanabō', e: '槌', sz: ['3v1', '2v1'], noFace: false, noFit: true, noDress: true,
  d: 'Uno se vuelve gigante y golpea la plaza con su kanabō: mueve la mira y pulsa GOLPE. Los demás corren y saltan para esquivar la onda. Quien recibe el golpe sale volando. Si alguien queda en pie a los 30 segundos, gana el equipo.',
  how: (k, pl, S0) => S0 && S0.teams && S0.teams[1].includes(k) ? 'Gigante: mueve la mira · Golpe' : 'Corre con la palanca · Salto esquiva la onda',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#4c7fd0', '#f8d2b0', '#fff0e0'); st.setScene(sc);
    const kt = E.kit(S0), D = 30, asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9, R = tall ? 4.7 : 5.6, gI = S0.teams[1][0], run = S0.teams[0];
    const encuadrar = G.FZ_EQ_CAMPO?.(st, 1, .3, .82, [[R+.3,2.3,-R,R],[2.2,4.8,-R-2.7,-R-2]]);
    const gr = E.mesh(new TH.PlaneGeometry(60, 60), E.M(0xb8a888, { roughness: 1 }), 0, 0, 0, false); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'aki', { c: V3(0, 0, -8), back: V3(0, 0, -1), floorCol: '#b8a888', floorKind: 2 });
    sc.add(plaza(R));
    const FX2 = G.FZ_FX2, PT = G.FZ_PARTS; if (FX2) { const h = FX2.hall({ w: 10, d: 6, post: 0xc8231c, roof: 0x30323a }); h.position.set(0, 0, -R - 9); h.scale.setScalar(1.2); sc.add(h);
      [[-R - 2.4, -R + .5], [R + 2.4, -R + .5], [-R - 2.8, R - 1], [R + 2.8, R - 1]].forEach(([x, z], k) => { const tr = FX2.maple(); tr.position.set(x, 0, z); tr.scale.setScalar(1.2); sc.add(tr); }); }
    if (PT && PT.lanternStone) [[-R - .9, -1], [R + .9, -1], [-R - .9, 2.4], [R + .9, 2.4]].forEach(([x, z]) => { const l = PT.lanternStone(1); l.position.set(x, 0, z); sc.add(l); });
    // el gigante: el personaje del solitario en grande, detrás de la plaza, con su kanabō
    const giant = await C.makeMon(S0.pl[gI].c, 4.4); giant.position.set(0, 0, -R - 2.6); giant.userData.noFace = true; giant.userData.tagY = 4.9; sc.add(giant);
    const club = kanabo(); club.name = 'kanabo'; club.scale.setScalar(.95); sc.add(club); const pivot = V3(1.92, 2.58, -R - 1.54); club.position.copy(pivot); club.rotation.set(-.4, 0, -.64);
    // mira en el suelo (color del solitario), aviso rojo que se cierra y onda de choque
    const ret = new TH.Group(); sc.add(ret); const rm = new TH.MeshBasicMaterial({ color: kt.hex(1), transparent: true, opacity: .9, depthWrite: false });
    const r1 = new TH.Mesh(new TH.RingGeometry(1.36, 1.5, 56), rm); r1.rotation.x = -Math.PI / 2; ret.add(r1); for (let k = 0; k < 4; k++) { const tk = new TH.Mesh(new TH.PlaneGeometry(.1, .45), rm); tk.rotation.x = -Math.PI / 2; tk.rotation.z = k * Math.PI / 2; tk.position.set(Math.sin(k * Math.PI / 2) * 1.05, .01, Math.cos(k * Math.PI / 2) * 1.05); ret.add(tk); }
    const warn = new TH.Mesh(new TH.RingGeometry(.62, 1.5, 48), new TH.MeshBasicMaterial({ color: 0xff9517, transparent: true, opacity: 0, depthWrite: false })); warn.rotation.x = -Math.PI / 2; warn.position.y = .03; ret.add(warn);
    // El anillo fijo mide la zona peligrosa. El segundo marca el tiempo hasta el golpe.
    const pulso = new TH.Mesh(new TH.RingGeometry(.91, 1, 48), new TH.MeshBasicMaterial({
      color: 0xfff7a0, transparent: true, opacity: .98, depthWrite: false
    }));
    pulso.rotation.x = -Math.PI / 2; pulso.position.y = .05; pulso.visible = false; ret.add(pulso);
    const core = new TH.Mesh(new TH.CircleGeometry(.62, 32), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); core.rotation.x = -Math.PI / 2; core.position.y = .035; ret.add(core);
    // El borde ámbar es la onda que sí se puede saltar, la cruz central obliga a salir.
    const peligro = new TH.MeshBasicMaterial({ color: 0x9e192e, transparent: true, depthWrite: false, opacity: 0 });
    for (const signo of [-1, 1]) {
      const aspa = new TH.Mesh(new TH.PlaneGeometry(.91, .18), peligro);
      aspa.rotation.x = -Math.PI / 2; aspa.rotation.z = signo * Math.PI / 4;
      aspa.position.y = .04; aspa.renderOrder = 2; ret.add(aspa);
    }
    // El sello ocupa la huella del golpe. La onda de tinta va por el
    // suelo, por debajo de los corredores. Sin partículas sobre sus caras.
    const sello = cvT(256,256,c => {
      c.translate(128,128);
      const tinta = c.createRadialGradient(0,0,5,0,0,120);
      tinta.addColorStop(0,'#39152e'); tinta.addColorStop(.64,'#761e35');
      tinta.addColorStop(.95,'#cd4d1e'); tinta.addColorStop(1,'#ffce52');
      c.fillStyle = tinta; c.beginPath(); c.arc(0,0,119,0,TAU); c.fill();
      c.strokeStyle = '#ffe489'; c.lineWidth = 4;
      c.beginPath(); c.arc(0,0,94,0,TAU); c.stroke();
      for (let i=0;i<12;i++) {
        c.rotate(TAU/12); c.fillStyle = '#fff3b8';
        c.beginPath(); c.arc(0,106,5,0,TAU); c.fill();
        if (!(i%3)) {
          c.beginPath(); c.moveTo(0,15); c.lineTo(24,52); c.lineTo(0,85); c.lineTo(-24,52); c.fill();
        }
      }
    });
    const estallido = cvT(256,256,c => {
      c.translate(128,128); c.fillStyle = '#ffe067';
      for (let i=0;i<24;i++) {
        c.rotate(TAU/24);
        c.beginPath(); c.moveTo(-9,78); c.lineTo(2,i%2 ? 108 : 127); c.lineTo(8,78); c.fill();
      }
      c.beginPath(); c.arc(0,0,82,0,TAU);
      c.strokeStyle = '#ff9245'; c.lineWidth = 22; c.stroke();
      c.strokeStyle = '#fff8bd'; c.lineWidth = 12; c.stroke();
    });
    const huella = (map,lado) => {
      const m = new TH.Mesh(new TH.PlaneGeometry(lado,lado),new TH.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      m.rotation.x = -Math.PI/2; m.visible = false; sc.add(m); return m;
    };
    const wave = huella(estallido,3.9), marca = huella(sello,3.2);
    let edad = 1;
    const O = { i: gI, x: 0, z: 0, ix: 0, iz: 0, st: 'aim', k: 0, cd: 0, cpu: G.FZ_CPU(S0.pl[gI]), hits: 0 };
    if (!O.cpu) G.FZ_EQ_INSIGNIA?.(giant,gI,kt.col(1),5.14);
    // corredores
    const P = []; for (let k = 0; k < run.length; k++) { const i = run[k], mon = await C.makeMon(S0.pl[i].c, 1.15), a = (k - (run.length - 1) / 2) * 1.1 + Math.PI; const x = Math.sin(a) * R * .6, z = Math.cos(a) * R * .6 * -1 + R * .2; mon.position.set(x, 0, z); sc.add(mon); mon.userData.tagY = 1.7;
      const c = G.FZ_CPU(S0.pl[i]);
      const insignia = c ? null : G.FZ_EQ_INSIGNIA?.(mon,i,kt.col(0));
      P.push({ i, mon, insignia, x, z, ix: 0, iz: 0, y: 0, vy: 0, out: false, cpu: c, spd: c ? Math.min(3.7, Math.max(3.05, G.FZ_K(c, 'f', 3.4))) : 3.7, plan: c ? { angulo: Math.atan2(-x, -z) + rnd(-1.35, 1.35), hasta: 0 } : null, jcd: 0, fly: null }); }
    const byI = {}; P.forEach(p => byI[p.i] = p);
    const scb = E.score(S0, { cls: 'fq-kemari', lbl: (t) => t ? 'Fuera' : 'En pie' }); scb.set(0, run.length); scb.set(1, 0);
    const WIND = () => (st.edicion==='e:kanabo') ? (O.hits%2 ? .49 : .74) : O.tt > 15 ? .52 : .62;
    // La punta llega al centro de la mira justo al resolver el impacto.
    // El lanzamiento y la vuelta comparten extremos, sin saltos de rotación.
    const aterriza = V3();
    const vuelo = (fase, vuelta) => {
      const t = Math.min(1, Math.max(0, fase));
      const avance = t * t * (3 - 2 * t);
      aterriza.set(O.ax, .29, O.az - 2.94);
      club.position.lerpVectors(pivot, aterriza, avance);
      // El mazo pasa por fuera del hombro. Mantener la cara visible
      // tanto al levantarlo como en el regreso después del impacto.
      club.position.x += Math.sin(t * Math.PI) * (vuelta ? 1.24 : .92);
      club.position.y += Math.sin(t * Math.PI) * (vuelta ? .77 : 1.18);
      const giro = vuelta ? avance : t * t * t;
      club.rotation.set(-.4 + 1.9 * giro, 0, -.64 * (1 - avance));
    };
    const slam = () => { if (!st._fzGo || O.tt >= D || O.st !== 'aim' || O.cd > 0 || P.every(p => p.out)) return; O.st = 'wind'; O.k = 0; O.ax = O.x; O.az = O.z; act(giant, 'punch', 1); C.tone(160, 0, .5, 'sawtooth', .04, 320); };
    const jump = (p) => { if (!st._fzGo || O.tt >= D || p.out || p.y > .02 || p.jcd > 0) return; p.vy = 6.4; p.jcd = .2; C.sfx.jump && C.sfx.jump(); };
    // El gigante sigue al mismo corredor hasta soltar el golpe. Estima la
    // velocidad por dos posiciones observadas, sin leer la palanca del rival.
    let objetivo = null;
    const apuntar = (t, dt, vivos) => {
      if (!objetivo || objetivo.p.out) {
        let mejor = Infinity;
        for (const p of vivos) {
          const d = Math.hypot(p.x - O.x, p.z - O.z) + rnd(0, .5);
          if (d < mejor) {
            mejor = d;
            objetivo = { p, x: p.x, z: p.z, vx: 0, vz: 0, desde: t, muestra: t };
          }
        }
        if (!objetivo || objetivo.p.out) return;
        const error = G.FZ_K(O.cpu, 'e', .61);
        objetivo.ex = rnd(-error, error); objetivo.ez = rnd(-error, error);
        O.ix = O.iz = 0;
      }
      const q = objetivo, edad = t - q.desde;
      if (t - q.muestra >= G.FZ_T(O.cpu, .14)) {
        q.vx = (q.p.x - q.x) / (t - q.muestra);
        q.vz = (q.p.z - q.z) / (t - q.muestra);
        q.x = q.p.x; q.z = q.p.z; q.muestra = t;
      }
      const adelanto = G.FZ_K(O.cpu, 'g', .76) * WIND() + t - q.muestra;
      const x = q.x + q.vx * adelanto + q.ex, z = q.z + q.vz * adelanto + q.ez;
      // El punto previsto debe ser alcanzable incluso si el objetivo corre junto al borde.
      const k = (R - .4) / Math.max(R - .4, Math.hypot(x, z));
      const dx = x * k - O.x, dz = z * k - O.z, d = Math.hypot(dx, dz);
      const escala = 1 / Math.max(.62, d), suavidad = 1 - Math.exp(-dt * 15);
      O.ix += (dx * escala - O.ix) * suavidad;
      O.iz += (dz * escala - O.iz) * suavidad;
      // Si la presa zigzaguea, tomar una oportunidad imperfecta en vez de
      // esperar indefinidamente. El aviso y la recuperación son los de todos.
      if (O.cd <= 0 && edad > G.FZ_T(O.cpu, .36) && (d < .73 || edad > 1.55)) {
        slam();
        objetivo = null;
      }
    };
    // Un arco de carrera por decisión. Elegir un destino interior evita que
    // el empuje de la pared se oponga a la huida en fotogramas consecutivos.
    const trazar = (p, t, vivos, esquiva) => {
      const q = p.plan, largo = Math.min(R - 1, rnd(.75, 1.1) * p.spd), preferida = q.angulo + rnd(-.86, .86);
      let mejor = -Infinity;
      for (let j = 0; j < 16; j++) {
        const a = preferida + TAU * j / 16, x = p.x + largo * Math.sin(a), z = p.z + largo * Math.cos(a);
        const radio = Math.hypot(x, z);
        if (radio > R - .74) continue;
        let valor = Math.cos(a - preferida) + .55 * Math.cos(a - q.angulo);
        for (const otro of vivos) if (otro !== p) valor -= Math.max(0, 1.5 - Math.hypot(x - otro.x, z - otro.z));
        if (esquiva) valor += Math.min(4, Math.hypot(x - O.ax, z - O.az)) * 1.3;
        if (valor > mejor) { mejor = valor; q.x = x; q.z = z; }
      }
      q.hasta = t + (esquiva ? .65 : rnd(.62, 1.06));
      q.revisa = t + .32; q.inicioX = p.x; q.inicioZ = p.z;
    };
    const correr = (p, t, dt, vivos) => {
      const q = p.plan;
      let huir = false;
      if (O.st === 'wind') {
        // Cada aviso se percibe una sola vez. El nivel cambia la reacción,
        // no los radios, la gravedad, ni el tiempo de aviso de la partida.
        if (q.aviso !== O.hits) {
          q.aviso = O.hits; q.evito = false;
          // El principiante también dispone de tiempo para apartarse tras
          // el aviso corto de la segunda mitad.
          q.reaccion = t + Math.min(.36, G.FZ_T(p.cpu, rnd(.18, .3)));
          // Con dos corredores hay menos margen si cae un compañero.
          const acierto = (run.length === 2 ? .65 : .57) + .05 * p.cpu;
          q.salto = Math.random() < acierto ? rnd(.48, .69) : Infinity;
        }
        const d = Math.hypot(p.x - O.ax, p.z - O.az);
        if (t >= q.reaccion) {
          if (!q.evito && d < 2.5) { huir = true; q.evito = true; }
          if (O.k > q.salto && d < 1.8) { jump(p); q.salto = Infinity; }
        }
      }
      const lento = t >= q.revisa && Math.hypot(p.x - q.inicioX, p.z - q.inicioZ) < .36;
      if (huir || lento || t >= q.hasta || Math.hypot(p.x - q.x, p.z - q.z) < .6) trazar(p, t, vivos, huir);
      else if (t >= q.revisa) { q.revisa = t + .32; q.inicioX = p.x; q.inicioZ = p.z; }
      const ang = Math.atan2(q.x - p.x, q.z - p.z) - q.angulo;
      const delta = Math.atan2(Math.sin(ang), Math.cos(ang)), giro = dt * 6;
      q.angulo += Math.max(-giro, Math.min(giro, delta));
      const paso = .78 + .22 * Math.cos(delta);
      p.ix = Math.sin(q.angulo) * paso; p.iz = Math.cos(q.angulo) * paso;
    };
    // La fórmula del salto y la del cierre coinciden a cualquier frecuencia.
    const saltar = (p, dt) => {
      p.y = Math.max(0, p.y + p.vy * dt - 9 * dt * dt);
      p.vy = p.y > 0 ? p.vy - 18 * dt : 0;
      p.mon.position.set(p.x, p.y, p.z);
    };
    // El vuelo termina exactamente en el borde exterior y completa una vuelta.
    // Ni la orientación ni el punto de aterrizaje se corrigen de golpe al tocar suelo.
    const lanzar = p => {
      p.mon.userData.lean = 0;
      const dx = p.x - O.ax, dz = p.z - O.az;
      const a = dx || dz ? Math.atan2(dx, dz) : Math.atan2(p.x, p.z);
      const x = p.x + Math.sin(a) * 6.5, z = p.z + Math.cos(a) * 6.5;
      const k = (R + 1.4) / Math.hypot(x, z);
      p.fly = { x: p.x, y: p.y, z: p.z, tx: x * k, tz: z * k, t: 0, dur: (7.5 + Math.sqrt(7.5 * 7.5 + 28 * p.y)) / 14 };
    };
    const caer = (p, dt) => {
      const f = p.fly;
      f.t = Math.min(f.t + dt, f.dur);
      const k = f.t / f.dur;
      p.x = f.x + (f.tx - f.x) * k;
      p.z = f.z + (f.tz - f.z) * k;
      p.y = Math.max(0, f.y + f.t * (7.5 - 7 * f.t));
      p.mon.rotation.x = TAU * k * k * (3 - 2 * k);
      if (k >= 1) { p.fly = null; p.mon.rotation.x = 0; p.y = 0; }
      p.mon.position.set(p.x, p.y, p.z);
    };
    const pads = E.stickPads(S0.pl, (i, x, y) => { if (i === gI) { O.ix = x; O.iz = y; } else if (byI[i]) { byI[i].ix = x; byI[i].iz = y; } }, (i, d) => { if (!d) return; if (i === gI) slam(); else if (byI[i]) jump(byI[i]); }, (i) => i === gI ? 'GOLPE' : 'SALTO');
    window._kbD = { O, P };
    await C.countdown(); st._fzGo = true; const ck = F.clock(D); let shake = 0;
    const impacto = localStorage.kFzCam !== '0' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    await F.runLoop(st, (t, dt) => {
      encuadrar?.();
      // Durante una última expulsión los demás completan el salto sin
      // ganar distancia ni quedar suspendidos hasta empezar el festejo.
      if (O.tt >= D) {
        ret.visible = wave.visible = marca.visible = false;
        for (const p of P) {
          if (p.fly) caer(p, dt);
          else if (!p.out) {
            p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.exp(-dt * 12);
            saltar(p, dt);
          }
        }
        if (impacto && shake > 0) st.camP.copy(st.camT);
        return !P.some(p => p.fly);
      }
      dt = Math.min(dt, D - (O.tt || 0));
      O.tt = Math.min(t, D); ck.set(O.tt); O.cd = Math.max(0, O.cd - dt); pads.cd(gI, O.st === 'aim' ? 1 - O.cd / .45 : 0); const alive = P.filter(p => !p.out);
      if (alive.length && O.cpu && O.st === 'aim' && st._fzGo) apuntar(t, dt, alive);
      if (alive.length && O.st === 'aim' && st._fzGo) { const l = Math.hypot(O.ix, O.iz), sp = 6; if (l > .08) { O.x += O.ix / Math.max(1, l) * sp * dt; O.z += O.iz / Math.max(1, l) * sp * dt; const d = Math.hypot(O.x, O.z); if (d > R - .4) { O.x *= (R - .4) / d; O.z *= (R - .4) / d; } } }
      ret.position.set(O.st === 'aim' ? O.x : O.ax, .03, O.st === 'aim' ? O.z : O.az); r1.rotation.z = t * 1.5;
      // Resolver después de avanzar a todos. Un salto anotado en la última
      // actualización cuenta si al llegar el mazo los pies ya libran la onda.
      // En el centro el salto no protege, solo sirve correr hacia el borde.
      // corredores
      P.forEach(p => { p.jcd = Math.max(0, p.jcd - dt); if (p.out) { pads.aviso(p.i, 'espera', 'Fuera'); if (p.fly) caer(p, dt); return; }
        p.fuga = Math.max(0, (p.fuga || 0) - dt);
        if (p.cpu && st._fzGo) correr(p, t, dt, alive);
        const l = Math.hypot(p.ix, p.iz); if (l > .12 && st._fzGo) { const s = Math.min(1, l) * p.spd * (1 + p.fuga * .45); p.x += p.ix / l * s * dt; p.z += p.iz / l * s * dt; const d = Math.hypot(p.x, p.z); if (d > R - .35) { p.x *= (R - .35) / d; p.z *= (R - .35) / d; } X().turnTo(p.mon, Math.atan2(p.ix, p.iz), dt); }
        const anterior = p.mon.userData.lean || 0;
        p.mon.userData.lean = anterior + (.13 * Math.min(1, l) - anterior) * (1 - Math.exp(-dt * 12));
        saltar(p, dt);
        if (!p.cpu) {
          const d = O.st === 'wind' ? Math.hypot(p.x - O.ax, p.z - O.az) : Infinity;
          if (d < .62) pads.aviso(p.i, 'peligro', '¡Corre!');
          else if (p.y > .02 || p.jcd) pads.aviso(p.i, 'espera', 'En salto');
          else if (d < 1.5) {
            // No pedir el salto durante el principio de un amago largo
            // si el corredor ya estaría en el suelo al caer el kanabō.
            const falta=WIND()*(1-O.k);
            const y=6.4*falta-9*falta*falta;
            if(y<.22 && falta>.35) pads.aviso(p.i,'espera','Prepara');
            else pads.aviso(p.i,'ya','¡Salta!');
          }
          else pads.aviso(p.i, 'mueve', 'Saltar');
        }
      });
      if (O.st==='wind' && (alive.length===1 || t>D-2)) st.toma?.preparar?.(800);
      // La franja de salto conserva su radio incluso al principio del golpe.
      if (O.st === 'wind') { O.k += dt / WIND(); warn.material.opacity = .15 + O.k * .45; core.material.opacity = .25 + O.k * .4; pulso.scale.setScalar(1.5 - .88 * Math.min(1,O.k)); vuelo(O.k, false);
        if (O.k >= 1) { O.st = 'hit'; O.k = 0; O.hits++; shake = .35; C.tone(70, 0, .5, 'sine', .35, 35); if (K.noise) K.noise(0, .3, .25, 260); C.sfx.bump && C.sfx.bump();
          st.burst(V3(O.ax, .3, O.az), ['#ffa339', '#f6d991', '#fff8de'], 22, { spd: 3.5, up: 1, size: .39 });
          { const p = V3(O.ax, .06, O.az); G.FZ_JUGO?.piso(p, 1.4, 0xf0d9a6, .9); G.FZ_JUGO?.golpe(p, 1.2, 0xffa339); G.FZ_JUGO?.freno(80); }
          wave.position.set(O.ax,.085,O.az); marca.position.set(O.ax,.067,O.az);
          edad = 0;
          alive.forEach(p => { const d = Math.hypot(p.x - O.ax, p.z - O.az); if (d < .62 || (d < 1.5 && p.y < .22)) { p.out = true; st.grada?.dar(p.i,'pena'); if (p.insignia) p.insignia.visible = false; lanzar(p); act(p.mon, 'fall', 2); E.pop(st, V3(p.x, 2.2, p.z), '¡Fuera!', kt.col(1), 'big'); C.tone(600, 0, .3, 'square', .05, 120); }
            else if (d < 1.5 && p.y >= .22) {
              st.grada?.dar(p.i,'triunfo');
              G.FZ_TRAZO?.(st,V3(p.x,.17,p.z),'viento',0x76f9ff,.72,true);
              p.fuga = .85; E.pop(st, V3(p.x, 2.4, p.z), '¡Impulso!', '#ffe465');
              st.burst(V3(p.x, p.y, p.z), ['#64f4ff', '#ffefa0'], 9, { spd: 1.7, size: .25 });
            } });
          const quedan = P.filter(p => !p.out).length;
          if (!quedan || t>D-1.4) st.toma?.destacar?.('Golpe de kanabō',
            quedan ? 'En pie · '+quedan : '¡Último derribo!',V3(O.ax,.6,O.az),7);
          for (const p of alive) if (p.out) pads.aviso(p.i, 'espera', 'Fuera');
          scb.set(0, quedan); scb.set(1, P.length - quedan); } }
      else if (O.st === 'hit') { O.k += dt; vuelo((.75 - O.k) / .46, true); warn.material.opacity = Math.max(0, .5 - O.k * 2); core.material.opacity = Math.max(0, .5 - O.k * 2);
        if (O.k > .75) { O.st = 'aim'; O.cd = .45; club.position.copy(pivot); club.rotation.set(-.4, 0, -.64); } }
      // Duración independiente de la tasa de refresco. El sello se
      // retira antes de que el gigante recupere el control de la mira.
      if (edad < .72) {
        const u = Math.min(1,edad/.4);
        wave.visible = u < 1;
        wave.scale.setScalar(.55+.72*(1-(1-u)**3));
        wave.material.opacity = 1-u*u;
        marca.visible = true;
        marca.material.opacity = .84 * (1-edad/.72);
        edad += dt;
      } else marca.visible = wave.visible = false;
      ret.visible = O.st !== 'hit';
      giant.rotation.y = Math.atan2(ret.position.x - giant.position.x, ret.position.z - giant.position.z) * .6;
      rm.color.setHex(O.st === 'wind' ? 0xd52b33 : kt.hex(1));
      pulso.visible = O.st === 'wind';
      peligro.opacity = pulso.visible ? .94 : 0;
      const listo = O.st === 'aim' && !O.cd;
      pads.aviso(gI, listo ? 'ya' : 'espera', listo ? '¡Golpea!' : O.st === 'wind' ? 'Impacto' : 'Apunta');
      if (impacto && shake > 0) {
        // Oscilación amortiguada desde el encuadre base. El temblor no
        // consume azar de los rivales ni se acumula al subir los FPS.
        shake = Math.max(0, shake - dt);
        const u = 1 - shake / .35, amplitud = .115 * (1-u) ** 2;
        st.camP.x = st.camT.x + amplitud * Math.sin(u * TAU * 2);
        st.camP.y = st.camT.y - amplitud * Math.sin(u * TAU * 2.5);
      }
      return (t >= D || !P.some(p => !p.out)) && !P.some(p => p.fly); });
    if (window._kbD?.P === P) delete window._kbD;
    st._fzGo = false; pads.off(); ck.rm(); const left = P.filter(p => !p.out); const win = left.length ? 0 : 1;
    for (const p of left) p.mon.userData.lean = 0;
    if (win === 0) left.forEach(p => act(p.mon, 'cheer', 3)); else act(giant, 'cheer', 3);
    scb.finish(win, win === 0 ? '¡En pie!' : '¡Derribo!');
    ret.visible = wave.visible = marca.visible = false;
    const origen = club.position.clone(), rx = club.rotation.x, rz = club.rotation.z;
    // Al soltarlo, apoyar el extremo del mango en la plaza, fuera de
    // la silueta del gigante. El mango mide 1,1 y está centrado en -0,2.
    const apoyo = V3(2.65, (.55 + .2) * club.scale.y, pivot.z);
    await E.cierre(st, win === 0 ? left.map(p => p.mon) : [giant], 1100, t => {
      // Si sonó el tiempo en pleno salto, completar solo la caída.
      for (const p of left) p.mon.position.y = Math.max(0, p.y + p.vy*t - 9*t*t);
      const u = Math.min(1, t / .48), v = u*u*(3-2*u);
      club.position.lerpVectors(origen, apoyo, v);
      club.position.y += .76 * Math.sin(Math.PI * u);
      club.rotation.set(rx * (1-v), 0, rz * (1-v));
    }); scb.rm(); return { win, sc: [left.length, P.length - left.length] }; } };
})();
