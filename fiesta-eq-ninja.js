// Kotodama · Ninjas en el Castillo. Un pergamino, un intento por ninja y 15 segundos de guardia.
(function () {
const G = K.games = K.games || {}, TEAM = G.FZ_TEAM = G.FZ_TEAM || {};
const X = () => G.FZK, Z = () => G.FZM, EQ = () => G.FZ_EQ, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const TAU = Math.PI * 2;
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

// Tiempo de juego en segundos reales a cualquier ritmo de Fiesta.
const D = 15, R0 = 1.65, RFLASH = 2.48, META = 1.25, EXPOSICION = .24;
const RECARGA = 3.6, HUMO = 1.18, RECARGA_HUMO = 4.8;
const limita = (v, min, max) => Math.max(min, Math.min(v, max));
const distancia = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Una ruta por ninja. Anticipar la curva sin retroceder cuando el guardia
// se queda frente a la meta. La lateralidad se elige una vez por partida.
const correr = (p, guard, ZG, dt, humo) => {
  const falta = p.z - ZG, d = distancia(p, guard);
  const lado = Math.sign(p.x0) || p.lado;
  const peligro = Math.max(0, 1 - d / (R0 + 2.5));
  const carril = p.x0 * .96 + lado * peligro * 2;
  const desvio = limita((carril - p.x) * .8, -.85, .85);
  // Interpolar el ángulo mantiene el paso constante al doblar hacia el centro.
  const k = limita((falta - 3.35) / 2.2, 0, 1);
  const a = Math.atan2(-p.x, Math.max(0, falta));
  const rumbo = a + (Math.asin(desvio) - a) * k * k * (3 - 2*k);
  p.rumbo += (rumbo - p.rumbo) * (1 - Math.exp(-dt * 8));
  p.ix = Math.sin(p.rumbo); p.iz = -Math.cos(p.rumbo);
  p.reaccion -= dt;
  if (p.reaccion <= 0) {
    p.reaccion += G.FZ_T(p.cpu, .19);
    if (d <= R0 + .42 && !p.cd) humo(p);
  }
};
const vigilar = (guard, N, ZG, dt, flash) => {
  guard.think -= dt;
  if (guard.think <= 0) {
    const intervalo = .27 + G.FZ_T(guard.cpu, .15);
    guard.think += intervalo;
    let riesgo = Infinity, objetivo, juntos = 0;
    for (const p of N) {
      if (p.out) continue;
      const d = distancia(p, guard);
      if (d <= RFLASH) juntos++;
      // Solo cuentan desplazamientos observados. El guardia no conoce la
      // dirección de la palanca ni las decisiones futuras de los ninjas.
      const primero = p.vistoX == null;
      p.dx = primero ? 0 : p.x - p.vistoX;
      p.dz = primero ? 0 : p.z - p.vistoZ;
      p.vistoX = p.x; p.vistoZ = p.z;
      // El aro celeste visible marca si el humo se agotará antes de la recarga.
      if (p.smoke && guard.cd > p.smoke) continue;
      const coste = Math.hypot(p.x, p.z - ZG) + d * .46 - (guard.sigue === p ? .82 : 0);
      if (coste < riesgo) { riesgo = coste; objetivo = p; }
    }
    guard.sigue = objetivo;
    if (objetivo) {
      const adelanto = G.FZ_K(guard.cpu, 'g', .74);
      guard.tx = objetivo.x + objetivo.dx * adelanto;
      guard.tz = objetivo.z + objetivo.dz * adelanto;
      if (distancia(guard, objetivo) < RFLASH - .12 &&
        (objetivo.smoke || objetivo.z - ZG < 3 || juntos > 1)) flash();
    } else { guard.tx = 0; guard.tz = ZG + 1.2; }
  }
  const dx = guard.tx - guard.x, dz = guard.tz - guard.z;
  const l = Math.max(.8, Math.hypot(dx, dz)), paso = 1 - Math.exp(-dt * 12);
  guard.ix += (dx/l - guard.ix) * paso;
  guard.iz += (dz/l - guard.iz) * paso;
};
const avanzar = (p, dt, HW, ZG, ZS) => {
  const l = Math.hypot(p.ix, p.iz);
  if (l <= .08) return false;
  const paso = dt * p.spd / Math.max(1, l);
  p.x = limita(p.x + p.ix * paso, -HW, HW);
  p.z = limita(p.z + p.iz * paso, ZG - .4, ZS + .5);
  return true;
};
const resolver = (p, guard, dt, ZG) => {
  const d = distancia(p, guard);
  // El fogonazo atraviesa el humo. En un empate de fotograma la captura tiene prioridad.
  if (guard.flash > 0 && d <= RFLASH) return 'fuera';
  p.seen = !p.smoke && d <= R0 ? p.seen + dt : 0;
  if (p.seen >= EXPOSICION) return 'fuera';
  if (Math.hypot(p.x, p.z - ZG) <= META) return 'meta';
};

TEAM.ninja = { n: 'Ninjas en el Castillo', e: '忍', sz: ['3v1', '2v1'], noFace: false, noFit: true, noDress: true,
  clip: 'img/fiesta/clips/e-ninja-v2.mp4', capturaUnica: true,
  d: 'En 15 segundos basta con que un ninja alcance el pergamino. El humo te oculta del foco. El destello atrapa incluso con humo. Si te atrapan, quedas fuera.',
  how: (k, pl, S0) => S0?.teams?.[1].includes(k) ? 'Mueve el foco con la palanca · Destello' : 'Corre con la palanca · Humo',
  run: async (S0) => { const C = X(), F = Z(), E = EQ(), TH = T(), st = S0.st, sc = st.newScene('#0b1030', '#1c2350', '#2a2a48'); st.setScene(sc);
    const kt = E.kit(S0), asp = (st.cam && st.cam.aspect) || 1.4, tall = asp < .9;
    const luzLista = (st.edicion==='e:ninja') ? 3.05 : RECARGA, humoListo = (st.edicion==='e:ninja') ? 3.85 : RECARGA_HUMO;
    const ninjas = S0.teams[0], gI = S0.teams[1][0];
    const HW = tall ? 4.6 : 7.2, ZS = tall ? 6.2 : 4.6, ZG = tall ? -6.4 : -4.8;
    // cámara (antes del paisaje)
    const encuadrar = G.FZ_EQ_CAMPO?.(st, .6, .62, .9, [[HW+.3,2, ZG, ZS+.4],[2.6,3.7,ZG-1.4,ZG]]);
    // patio de grava con camino de losas y faroles de piedra
    const grav = cvT(512, 512, (c, W, H) => { c.fillStyle = '#5c5a62'; c.fillRect(0, 0, W, H); for (let k = 0; k < 6000; k++) { c.fillStyle = ['#6a6870', '#4e4c55', '#77757d', '#55535c'][k % 4]; c.beginPath(); c.arc(rnd(0, W), rnd(0, H), rnd(1, 2.6), 0, TAU); c.fill(); } }, [16, 16]);
    const fl = E.mesh(new TH.PlaneGeometry(80, 80), E.M(0xffffff, { map: grav, roughness: .95 }), 0, 0, 0, false); fl.rotation.x = -Math.PI / 2; sc.add(fl);
    // Una sola textura para el patio. Las juntas y las incrustaciones conducen al pergamino.
    const piedra = cvT(768, 768, (c, w, h) => {
      const cols = tall ? 9 : 13, filas = tall ? 15 : 11, a = w / cols, b = h / filas;
      c.fillStyle = '#1b1e35'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
        const central = Math.abs(x - (cols - 1) * .5) <= 1, l = central ? 44 : 35;
        const xx = x * a, yy = y * b;
        c.fillStyle = 'hsl(229,19%,' + (l + (x * 13 + y * 11) % 5) + '%)';
        c.fillRect(xx + 1, yy + 1, a - 2, b - 2);
        c.fillStyle = '#eeeaff35'; c.fillRect(xx + 3, yy + 2, a - 6, 2);
        c.fillStyle = '#16133142'; c.fillRect(xx + 2, yy + b - 5, a - 4, 3);
      }
      c.strokeStyle = '#d6a456'; c.lineWidth = 3;
      for (const x of [6, w - 6, w / 2 - a * 1.5, w / 2 + a * 1.5]) {
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
      }
      c.strokeStyle = '#ffe998b5'; c.lineWidth = 7; c.lineJoin = 'round';
      for (let y = 3; y < filas - 1; y += 3) {
        c.beginPath(); c.moveTo(w / 2 - a * .33, (y + .64) * b);
        c.lineTo(w / 2, (y + .35) * b); c.lineTo(w / 2 + a * .33, (y + .64) * b); c.stroke();
      }
    });
    const patio = E.mesh(new TH.PlaneGeometry(HW * 2 + 1, ZS - ZG + 1.3),
      E.M(0xffffff, { map: piedra, roughness: .9 }), 0, .015, (ZS + ZG) / 2, false);
    patio.rotation.x = -Math.PI / 2; sc.add(patio);
    // Atajos a ambos lados del patio. Solo aceleran si se avanza hacia el pergamino.
    const carril = cvT(128, 256, c => {
      const luz = c.createLinearGradient(0, 0, 0, 256);
      luz.addColorStop(0, '#065a7100'); luz.addColorStop(.5, '#00636ce8'); luz.addColorStop(1, '#065a7100');
      c.fillStyle = luz; c.fillRect(0, 0, 128, 256); c.lineJoin = 'round'; c.lineCap = 'round';
      for (let y = 30; y < 200; y += 62) {
        c.beginPath(); c.moveTo(22,y+33); c.lineTo(64,y); c.lineTo(106,y+33);
        c.strokeStyle = '#07878b'; c.lineWidth = 28; c.stroke();
        c.strokeStyle = '#affff3'; c.lineWidth = 14; c.stroke();
      }
    });
    // Un único material para las dos corrientes. Animar las flechas
    // dentro de los límites del atajo sin cortar las puntas al subir.
    const corrientes = [];
    const viento = new TH.MeshBasicMaterial({ map: carril, transparent: true, depthWrite: false });
    const carrilX = HW * .62, carrilZ = ZG + (ZS - ZG) * .58;
    for (const x of [-carrilX, carrilX]) {
      const m = new TH.Mesh(new TH.PlaneGeometry(2, 3.55), viento);
      m.rotation.x = -Math.PI / 2; m.position.set(x, .028, carrilZ); sc.add(m); corrientes.push(m);
    }
    const LJ = G.FZ_LUJO; if (LJ && LJ.on) LJ.world(st, sc, 'matsuri', { c: V3(0, 0, ZG - 4), back: V3(0, 0, -1), retex: false, groundCol: 0x2a3a2a, pool: 0, parts: 'motes' });
    // castillo al fondo: muro, puerta y torre (yagura); el guardia está en el muro
    const wall = castleWall(HW * 2 + 8, 2.2); wall.position.set(0, 0, ZG - 2.4); sc.add(wall);
    const FX2 = G.FZ_FX2; if (FX2 && FX2.gate) { const gt = FX2.gate({ w: 3.2, post: 0x3a2a20, roof: 0x2c2f36 }); gt.position.set(0, 0, ZG - 1.4); sc.add(gt); }
    const goalM = scroll(); goalM.position.set(0, 0, ZG); goalM.scale.setScalar(1.4); sc.add(goalM); const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd25a, transparent: true, opacity: .8, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(3); gl.position.set(0, .8, ZG); sc.add(gl);
    const zoneM = new TH.Mesh(new TH.RingGeometry(META - .14, META, 48), new TH.MeshBasicMaterial({ color: 0xffce52, transparent: true, opacity: .94, depthWrite: false })); zoneM.rotation.x = -Math.PI / 2; zoneM.position.set(0, .03, ZG); sc.add(zoneM);
    // salida de los ninjas: tapete del color de su equipo
    const startM = E.mesh(new TH.BoxGeometry(HW * 2, .05, .08), E.M(kt.hex(0), { roughness: .6, emissive: kt.hex(0), emissiveIntensity: .35 }), 0, .03, ZS + .75); sc.add(startM); for (let x = -HW; x <= HW + .01; x += HW / 3) sc.add(E.mesh(new TH.CylinderGeometry(.05, .06, .5, 8), E.M(0x4a3424, { roughness: .8 }), x, .25, ZS + .75));
    const PT = G.FZ_PARTS; if (PT && PT.lanternStone) [[-HW - .8, ZG + .5], [HW + .8, ZG + .5], [-HW - .8, ZS - 1], [HW + .8, ZS - 1]].forEach(([x, z]) => { const l = PT.lanternStone(1.1); l.position.set(x, 0, z); sc.add(l); const pl = new TH.PointLight(0xffb060, 6, 6, 2); pl.position.set(x, 1.3, z); sc.add(pl); });
    // arbustos (solo de adorno a los lados) y pinos
    if (FX2) [[-HW - 2.2, 0], [HW + 2.2, -1], [-HW - 2, ZS], [HW + 2.4, ZS - .5]].forEach(([x, z], k) => { const b = FX2[k % 2 ? 'pine' : 'bush'](); b.position.set(x, 0, z); sc.add(b); });
    sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .98; if (o.isDirectionalLight && o.castShadow) { o.intensity = .78; o.color.set(0x8a9aff); } });
    // el guardia en el muro con su gran farol; el haz de luz baja hasta el círculo del suelo
    const guard = { i: gI, mon: await C.makeMon(S0.pl[gI].c, 1.5), x: 0, z: ZG + 2.2, ix: 0, iz: 0, flash: 0, cd: 0, cpu: G.FZ_CPU(S0.pl[gI]) };
    // El tejado ocultaba al guardia. Se adelanta a la galería izquierda.
    const galeria = -Math.min(3.7, HW * .73);
    sc.add(E.mesh(new TH.BoxGeometry(2.45, 1.3, 1.55), E.lacq(0x77301e), galeria, .65, ZG - 1.25));
    sc.add(E.mesh(new TH.BoxGeometry(2.6, .1, 1.65), E.gold(), galeria, 1.3, ZG - 1.25));
    const madera = E.lacq(0x8c261b), laton = E.gold();
    for (const x of [-1.16, -.58, 0, .58, 1.16]) {
      sc.add(E.mesh(new TH.BoxGeometry(.11, 1.86, .12), madera, galeria + x, .96, ZG - .46));
      sc.add(E.mesh(new TH.SphereGeometry(.079, 8, 6), laton, galeria + x, 1.9, ZG - .46));
    }
    sc.add(E.mesh(new TH.BoxGeometry(2.62, .09, .16), madera, galeria, 1.78, ZG - .46));
    guard.mon.position.set(galeria - .33, 1.35, ZG - 1.08); guard.mon.rotation.y = 0; guard.mon.userData.noFace = true; sc.add(guard.mon);
    if (!guard.cpu) G.FZ_EQ_INSIGNIA?.(guard.mon,gI,kt.col(1),1.97);
    const lamp = FX2 && FX2.chochin ? FX2.chochin(.32, 0xf2e6c8) : new TH.Mesh(new TH.SphereGeometry(.3, 12, 10), E.M(0xfff0c8)); lamp.position.set(galeria + .49, 2.15, ZG - .88); sc.add(lamp); lamp.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.emissive = new TH.Color(0xffc870); o.material.emissiveIntensity = 1.2; } });
    // (el three recortado no trae SpotLight: la luz es un círculo pintado + luz puntual que lo sigue)
    const pool = new TH.PointLight(0xfff0c0, 18, 5.5, 1.6); sc.add(pool);
    const luzTex = cvT(192,192,c => {
      c.translate(96,96);
      const centro = c.createRadialGradient(0,0,0,0,0,96);
      centro.addColorStop(0,'#ffefa8'); centro.addColorStop(.64,'#ffaa51');
      centro.addColorStop(.95,'#ffe594'); centro.addColorStop(1,'#fff1cc00');
      c.fillStyle = centro; c.fillRect(-96,-96,192,192);
      c.fillStyle = '#fffde4';
      for (let i=0;i<12;i++) {
        c.rotate(TAU/12); c.beginPath(); c.moveTo(-9,83); c.lineTo(0,i%3 ? 72 : 53); c.lineTo(9,83); c.fill();
      }
    });
    const circ = new TH.Mesh(new TH.PlaneGeometry(2,2), new TH.MeshBasicMaterial({ map:luzTex, transparent: true, opacity: .42, depthWrite: false, blending: TH.AdditiveBlending })); circ.rotation.x = -Math.PI / 2; sc.add(circ);
    const edge = new TH.Mesh(new TH.RingGeometry(.94, 1, 56), new TH.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .9, depthWrite: false })); edge.rotation.x = -Math.PI / 2; sc.add(edge);
    const beamG = new TH.CylinderGeometry(.08, 1, 1, 32, 1, true); beamG.translate(0, -.5, 0); const beam = new TH.Mesh(beamG, new TH.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .12, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide })); sc.add(beam);
    // Solo cambia el tramo visible del aro. Se conserva la geometría toda la partida.
    const aro = (r, grosor, color, tramos = 48) => {
      const m = new TH.Mesh(new TH.RingGeometry(r - grosor, r, tramos),
        new TH.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: TH.DoubleSide }));
      m.rotation.x = -Math.PI / 2; sc.add(m); return m;
    };
    const avance = (ZS - ZG) / 7.25;
    // El guardia recorre más patio cuando hay tres rutas. Nunca supera la velocidad manual.
    // Con dos rutas el guardia apenas necesita desplazarse para cerrar la
    // entrada. Dejar margen para que el segundo ninja rodee el haz.
    const ritmo = ninjas.length === 2 ? .42 : tall ? 1.80 : 1.66;
    // En el patio estrecho los tres llegan juntos al último tramo. Una
    // recuperación larga dejaría la luz detenida al pasar los otros dos.
    const ajustado = tall && ninjas.length === 3;
    guard.recuperar = ajustado ? [0, .54, .44, .42][guard.cpu] : .58 + G.FZ_T(guard.cpu, .26);
    // Reducir la diferencia entre niveles en el tramo corto en el que
    // convergen tres atacantes en vertical. Conservar el límite manual.
    const destreza = ajustado ? [0, .91, 1, 1.01][guard.cpu] : .5 + G.FZ_K(guard.cpu, 'f', .5);
    guard.spd = guard.cpu ? Math.min(3.65, avance * ritmo * destreza) : 3.65;
    guard.think = .52; guard.tx = guard.x; guard.tz = guard.z;
    const N = [];
    for (let k = 0; k < ninjas.length; k++) {
      const i = ninjas[k], mon = await C.makeMon(S0.pl[i].c, 1.19), cpu = G.FZ_CPU(S0.pl[i]);
      const x = (k - (ninjas.length - 1) / 2) * (HW * 2 / (ninjas.length + .5));
      mon.position.set(x, 0, ZS); mon.rotation.y = Math.PI; sc.add(mon);
      const mats = [];
      mon.traverse(o => {
        if (!o.isMesh || !o.material) return;
        const copia = mat => {
          const m = mat.clone(); m.transparent = true; mats.push([m, m.opacity]); return m;
        };
        o.material = Array.isArray(o.material) ? o.material.map(copia) : copia(o.material);
      });
      if (!cpu) G.FZ_EQ_INSIGNIA?.(mon,i,kt.col(0));
      const base = aro(.52, .076, kt.hex(0)), meter = aro(.69, .115, 0xff544e);
      base.position.set(x, .07, ZS); meter.visible = false;
      N.push({ i, mon, mats, base, meter, x, z: ZS, x0: x, ix: 0, iz: 0, seen: 0,
        smoke: 0, cd: 0, out: false, rumbo: 0, cpu, lado: Math.random() < .5 ? -1 : 1, reaccion: rnd(0, .2),
        spd: avance * (cpu ? rnd(.77, .96) + (cpu - 2) * .04 : 1) });
    }
    const byI = {}; N.forEach(p => byI[p.i] = p);
    let caught = 0, won = false, elapsed = 0;
    const scb = E.score(S0, { cls: 'fq-kemari', lbl: t => t ? 'Fuera' : 'Meta' });
    scb.set(0, '0/1'); scb.set(1, '0/' + N.length);
    const humo = p => {
      if (!st._fzGo || p.out || p.cd) return;
      // Recompensar el escape apurado sin inmunizar contra el destello.
      p.fuga = p.seen > 0 && distancia(p, guard) <= R0;
      p.cd = humoListo; p.smoke = HUMO;
      st.burst(V3(p.x, .6, p.z), ['#9ae7ff', '#badbf8', '#effeff'], 16, { spd: 1.5, up: .9, size: .6, g: -1, life: 550 });
      C.tone(330, 0, .24, 'sine', .05, 165);
    };
    const flash = () => {
      if (!st._fzGo || guard.cd) return;
      guard.cd = luzLista; guard.flash = .22;
      // La pulsación se valida en la posición mostrada antes del siguiente movimiento.
      for (const p of N) if (!p.out && distancia(p, guard) <= RFLASH) atrapar(p);
      C.tone(784, 0, .15, 'triangle', .06, 1175);
      st.burst(V3(guard.x, .35, guard.z), ['#fff5a7', '#ff9e4d'], 16, { spd: 5, size: .26, life: 390 });
    };
    const pads = E.stickPads(S0.pl, (i, x, y) => {
      const p = i === gI ? guard : byI[i];
      if (p && !p.out) { p.ix = x; p.iz = y; }
    }, (i, down) => { if (!down) return; if (i === gI) flash(); else if (byI[i]) humo(byI[i]); }, i => i === gI ? 'DESTELLO' : 'HUMO');
    for (const boton of Object.values(pads.btns)) {
      boton.style.background = 'radial-gradient(closest-side,#24223e 77%,transparent 80%),conic-gradient(var(--c) var(--cd,360deg),#61556e 0)';
      boton.querySelector('small').style.cssText = 'font:900 11px system-ui;color:#ffeaac;text-shadow:0 1px 2px #111';
    }
    const luz = (p, activa) => {
      if (p.velado === activa) return;
      p.velado = activa;
      p.mats.forEach(([m, opacidad]) => m.opacity = opacidad * (activa ? .36 : 1));
    };
    const atrapar = p => {
      p.out = true; st.grada?.dar(p.i,'pena');
      st.grada?.dar(gI,'alegria');
      G.FZ_TRAZO?.(st,V3(p.x,.96,p.z),'diana',0xffbb44,1.09); p.hasta = elapsed + .38;
      p.mon.userData.lean = 0; p.base.visible = p.meter.visible = false;
      luz(p, false); act(p.mon, 'fall', .38);
      if (guard.sigue === p) {
        guard.think = guard.recuperar; guard.tx = guard.x; guard.tz = guard.z;
      }
      caught++; scb.set(1, caught + '/' + N.length);
      const boton = pads.btns[p.i];
      if (boton) {
        boton.querySelector('small').textContent = 'FUERA';
        boton.closest('.fz-spad').style.opacity = '.48';
      }
      C.tone(659, 0, .11, 'sine', .11); C.tone(440, .08, .18, 'triangle', .06, 330);
      E.pop(st, V3(p.x, 1.65, p.z), '¡Fuera!', kt.col(1));
      st.burst(V3(p.x, 1, p.z), ['#ffbc54', '#fff9d3'], 14, { spd: 2.5, life: 400 });
    };
    // Aro fino de alcance potencial. El disco interior sigue siendo la luz que captura.
    const radio = new TH.Mesh(new TH.RingGeometry(RFLASH - .045, RFLASH, 64),
      new TH.MeshBasicMaterial({ color: 0xffee9c, transparent: true, depthWrite: false }));
    radio.rotation.x = -Math.PI / 2;
    radio.visible = false;
    sc.add(radio);
    const punto = V3();
    window._njD = { N, guard };
    await C.countdown(); st._fzGo = true;
    const ck = F.clock(D);
    await F.runLoop(st, (_, paso) => {
      encuadrar?.();
      // El último cuadro no regala distancia al ninja ni exposición al foco.
      const dt = Math.min(D - elapsed, paso / (st.pace || 1));
      elapsed += dt; ck.set(elapsed);
      const oleada = Math.sin(elapsed*4.8);
      for (const m of corrientes) m.position.z = carrilZ - .2*oleada;
      viento.opacity = .91+.09*oleada;
      guard.cd = Math.max(0, guard.cd - dt); guard.flash = Math.max(0, guard.flash - dt);
      if (guard.cpu) vigilar(guard, N, ZG, dt, flash);
      pads.cd(gI, 1 - guard.cd / luzLista);
      avanzar(guard, dt, HW, ZG, ZS);
      const fuerte = guard.flash > 0, R = fuerte ? RFLASH : R0;
      radio.visible = !guard.cd && !fuerte;
      radio.position.set(guard.x, .055, guard.z);
      let alAlcance = 0;
      for (const p of N) if (!p.out && distancia(p, guard) <= RFLASH) alAlcance++;
      radio.material.opacity = alAlcance ? .88 : .40;
      pads.aviso(gI, guard.cd ? 'espera' : alAlcance ? 'ya' : 'mueve',
        guard.cd ? Math.ceil(guard.cd) + ' s' : alAlcance ? '¡Luz! ×' + alAlcance : 'Destello');
      circ.position.set(guard.x, .04, guard.z); circ.scale.setScalar(R);
      edge.position.copy(circ.position); edge.scale.setScalar(R);
      edge.material.color.set(fuerte ? 0xff873e : 0xffe08a);
      pool.position.set(guard.x, 2.4, guard.z); pool.intensity = fuerte ? 14 : 8;
      circ.rotation.z = elapsed*.52;
      circ.material.opacity = fuerte ? .87 : .49;
      radio.material.color.setHex(alAlcance ? 0xff954b : 0xffee9c);
      punto.set(guard.x, .05, guard.z);
      beam.position.copy(lamp.position); beam.scale.set(R, lamp.position.distanceTo(punto), R);
      beam.lookAt(punto); beam.rotateX(-Math.PI / 2); beam.material.opacity = fuerte ? .22 : .09;
      lamp.rotation.z = Math.sin(elapsed * 2) * .06;
      guard.mon.rotation.y = Math.atan2(guard.x - guard.mon.position.x, guard.z - guard.mon.position.z) * .5;
      for (const p of N) {
        if (p.out) { p.mon.visible = elapsed < p.hasta; continue; }
        p.cd = Math.max(0, p.cd - dt); p.smoke = Math.max(0, p.smoke - dt);
        if (p.cpu) correr(p, guard, ZG, dt, humo);
        pads.cd(p.i, 1 - p.cd / humoListo);
        const impulso = p.iz < -.3 && Math.abs(Math.abs(p.x) - carrilX) < 1 && Math.abs(p.z - carrilZ) < 2;
        const fuga = p.fuga && p.smoke > HUMO - .62;
        const seMueve = avanzar(p, dt * (fuga ? 1.36 : impulso ? 1.22 : 1), HW, ZG, ZS);
        if (seMueve) C.turnTo(p.mon, Math.atan2(p.ix, p.iz), dt);
        const anterior = p.mon.userData.lean || 0;
        p.mon.userData.lean = anterior + ((seMueve ? .14 : 0) - anterior) * (1 - Math.exp(-dt * 14));
        p.mon.position.set(p.x, 0, p.z);
        const resultado = resolver(p, guard, dt, ZG);
        if (resultado === 'fuera') { atrapar(p); continue; }
        if (resultado === 'meta') won = true;
        const peligro = distancia(p, guard) <= (guard.cd ? R0 : RFLASH);
        pads.aviso(p.i, p.cd ? 'espera' : peligro ? 'ya' : 'mueve',
          fuga ? '¡Escapa!' : p.smoke ? (!guard.cd && peligro ? '¡Corre!' : 'Oculto') : p.cd ? Math.ceil(p.cd) + ' s' : peligro ? '¡Humo!' : impulso ? '¡Viento!' : 'Humo');
        luz(p, p.smoke > 0);
        p.base.position.set(p.x, .07, p.z);
        p.base.material.color.set(peligro && !guard.cd ? 0xff9648 : impulso ? 0x67ffec : kt.hex(0));
        // La sombra del corredor se estrecha antes de que lo atrapen.
        // Si sale del haz a tiempo, el color vuelve a la base del equipo.
        const alerta=Math.min(1,p.seen/EXPOSICION);
        if(alerta>.5 && !p.smoke) p.base.material.color.setHex(0xff4956);
        const ancho=p.smoke?1:alerta?1-.27*alerta:impulso?1.22:1;
        p.base.scale.setScalar(p.base.scale.x+(ancho-p.base.scale.x)*(1-Math.exp(-16*dt)));
        p.meter.visible = p.seen > 0 || p.smoke > 0;
        if (p.meter.visible) {
          p.meter.position.set(p.x, .08, p.z);
          p.meter.material.color.set(fuga ? 0xffea85 : p.smoke ? 0x68edff : 0xff544e);
          p.meter.scale.setScalar(fuga ? 1 + .32 * (HUMO - p.smoke) / .62 : 1);
          const progreso = p.smoke ? p.smoke / HUMO : p.seen / EXPOSICION;
          p.meter.geometry.setDrawRange(0, Math.ceil(progreso * 48) * 6);
        }
      }
      gl.material.opacity = .44 + Math.sin(elapsed * 4) * .14;
      return won || caught === N.length || elapsed >= D - 1e-6;
    });
    if (window._njD?.N === N) delete window._njD;
    st._fzGo = false; radio.visible = false; pads.off(); ck.rm();
    const win = won ? 0 : 1;
    N.forEach(p => {
      p.meter.visible = p.base.visible = false; luz(p, false);
      p.mon.userData.lean = 0;
      if (won && !p.out) act(p.mon, 'cheer', 2);
    });
    if (won) {
      scb.set(0, '1/1'); C.sfx.coin(2);
      E.pop(st, V3(0, 1.5, ZG), '¡Pergamino!', kt.col(0), 'big');
      st.burst(V3(0, 1, ZG), ['#ffd25a', '#fff'], 22, { spd: 3 });
    } else act(guard.mon, 'cheer', 2);
    scb.finish(win, won ? '¡Botín!' : caught === N.length ? '¡Todos fuera!' : '¡A salvo!');
    const equipo = won ? N.filter(p => !p.out).map(p => p.mon) : [guard.mon];
    const brillo = pool.intensity, foco = circ.material.opacity, haz = beam.material.opacity;
    await E.cierre(st, equipo, 1100, t => {
      const queda = Math.max(0, 1-t/.32);
      pool.intensity = brillo * queda;
      circ.material.opacity = foco * queda;
      beam.material.opacity = haz * queda;
      edge.visible = queda > 0;
      for (const p of N) if (p.out) p.mon.visible = elapsed + t < p.hasta;
    }); scb.rm(); return { win, sc: [won ? 1 : 0, caught] };
  }
};
})();
