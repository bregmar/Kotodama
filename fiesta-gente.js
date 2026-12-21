// Kotodama · Fiesta: la gente de los mapas con personajes 3D de verdad (pedido de Mario 2026-12-19: «revisa que en todos los mapas
// los personajes sean 3D premium… nada de bolitas en ninguno»). G.FZ_FX.npc antes armaba a los visitantes y al monje que barre
// con esferas y cilindros. Ahora el monje es el mismo monje 3D del tablero (con su escoba de bambú), y los visitantes son personajes
// propios hechos con Meshy (img/fiesta/pj3d): niña con yukata y sombrilla, y abuelito de kimono. También el mono de Minoh
// (fiesta-scene.js) y el conductor del jinrikisha (fiesta-mecanica.js). Mientras cargan, no se ve nada.
// localStorage.kFzGente = '0' vuelve a lo de antes.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .75 }, o));
const off = () => window.localStorage && localStorage.kFzGente === '0';
// Un gesto que arranca y termina en reposo. Tiempo en segundos del mezclador.
const pulse = (t, span) => t <= 0 || t >= span ? 0 : .5 - .5 * Math.cos(2 * Math.PI * t / span);
// escoba de bambú (hōki): palo con nudos y abanico de ramitas atado con cuerda
const broom = (h) => { const TH = T(), g = new TH.Group(), bam = MS(0xc9a75a, { roughness: .6 }), twig = MS(0x8a6a34, { roughness: .9 }), rope = MS(0x5a3a1e);
  const L = h * .36; const stick = new TH.Mesh(new TH.CylinderGeometry(.018 * h, .022 * h, L, 8), bam); stick.position.y = -L / 2; g.add(stick);
  for (let k = 1; k < 4; k++) { const n = new TH.Mesh(new TH.TorusGeometry(.022 * h, .006 * h, 5, 10), bam); n.rotation.x = Math.PI / 2; n.position.y = -L * k / 4; g.add(n); }
  const tie = new TH.Mesh(new TH.CylinderGeometry(.035 * h, .035 * h, .05 * h, 10), rope); tie.position.y = -L; g.add(tie);
  g.userData.reach = L;
  for (let k = 0; k < 13; k++) { const a = (k / 12 - .5) * 1.1, len = h * rnd(.26, .32); const t = new TH.Mesh(new TH.CylinderGeometry(.004 * h, .008 * h, len, 4), twig); t.position.set(Math.sin(a) * len * .5, -L - Math.cos(a) * len * .5, rnd(-.02, .02) * h); t.rotation.z = a; g.add(t);
    g.userData.reach = Math.max(g.userData.reach, L + Math.cos(a) * len);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// monje que barre: monje 3D + escoba que sigue su mano derecha y barre de lado a lado
const monk = (st, x, y, z, ry) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g); const ph = rnd(0, 6.28);
  if (!G._fzPjMon) return g;
  G._fzPjMon('monje', 1.55).then(m => { if (!m) return; g.add(m); let hand = null; m.traverse(o => { if (!hand && o.isBone && o.name === 'RightHand') hand = o; });
    const br = broom(1.55); g.add(br); const v = new TH.Vector3(); let t = ph;
    // Mide hasta la cerda más larga. El barrido gira desde la muñeca
    // sin arrastrar los pies ni hundir el abanico bajo el suelo.
    m.userData.noFace = true;
    m.userData.post = dt => {
      t += dt;
      const phase = t * 2.35, sw = Math.sin(phase + .24 * Math.sin(phase));
      const lift = .055 * Math.max(0, -Math.cos(phase));
      m.userData.gaze = -.24 - .13 * sw + .23 * pulse(t % 8, 1.7);
      if (hand) { hand.getWorldPosition(v); g.worldToLocal(v); br.position.copy(v); }
      else br.position.set(.3, .95, .2);
      const pitch = Math.acos(Math.max(0, Math.min(1, (br.position.y - lift) / br.userData.reach)));
      br.rotation.set(-pitch, .28 + .49 * sw, 0, 'YXZ');
    };
  }).catch(() => { });
  return g; };
// carga un personaje de los mapas (mono, shafu, yukata, abuelo) con su esqueleto y animaciones
// varios visitantes iguales comparten la misma textura (una sola copia en la memoria del iPad)
const TEX = {}; const share = (k, m) => m.traverse(o => { if (!o.isMesh || !o.material || !o.material.map) return; const c = TEX[k]; if (c && c.image) { if (o.material.map !== c) { o.material.map.dispose(); o.material.map = c; } } else TEX[k] = o.material.map; });
const load = async (k, h) => { if (off() || !G._fzPjMon) return null; const m = await G._fzPjMon(k, h); if (m) try { share(k, m); } catch (e) { } return m || null; };
// sombrilla de papel (wagasa) que sigue la mano derecha
const wagasa = (col) => { const TH = T(), g = new TH.Group(), paper = MS(col, { roughness: .7, side: 2 }), wood = MS(0x7a4a22);
  const sh = new TH.Mesh(new TH.CylinderGeometry(.012, .012, 1.29, 6), wood); sh.position.y = .57; g.add(sh);
  const top = new TH.Group(); top.position.y = 1.19; g.add(top); const c = new TH.Mesh(new TH.ConeGeometry(.62, .24, 24, 1, true), paper); top.add(c);
  const ring = new TH.Mesh(new TH.TorusGeometry(.18, .012, 6, 24), MS(0xffffff, { roughness: .6 })); ring.rotation.x = Math.PI / 2; ring.position.y = -.05; top.add(ring);
  const kn = new TH.Mesh(new TH.SphereGeometry(.035, 8, 6), wood); kn.position.y = .13; top.add(kn);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// visitante: niña de yukata con sombrilla, o abuelito; pasean un poco alrededor de su lugar
const visitor = (st, x, y, z, ry, col) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; st.s.add(g); const girl = Math.random() < .6;
  load(girl ? 'yukata' : 'abuelo', girl ? 1.35 : 1.5).then(m => { if (!m) { st.s.remove(g); const o = G.FZ_FX.npc.old; o && o(st, 'v', x, y, z, ry, col); return; } g.add(m); let hand = null; m.traverse(o => { if (!hand && o.isBone && o.name === 'RightHand') hand = o; });
    let um = null; if (girl) { um = wagasa([0xd7261e, 0x2a5ab8, 0xf0a020, 0x8a3ab8][Math.floor(Math.random() * 4)]); g.add(um); }
    const v = new TH.Vector3();
    m.userData.noFace = true;
    let gesture = 10, next = rnd(2, 5), from = 0, to = 0, k = 1, duration = 1;
    m.userData.post = dt => {
      gesture += dt;
      next -= dt;
      if (next <= 0) {
        next = rnd(3, 6);
        if (Math.random() < .3) {
          gesture = 0;
          // Con la mano ocupada saluda asintiendo. El abuelo devuelve el saludo con la mano.
          if (!girl) m.userData.act('wave', 2);
        }
        else {
          from = m.position.x;
          to = rnd(-.7, .7);
          // Evita que el visitante se deslice unos centímetros sin dar un paso.
          if (Math.abs(to - from) > .32) { k = 0; duration = .62 + Math.abs(to - from) * 1.1; }
        }
      }
      if (k < 1) {
        k = Math.min(1, k + dt / duration);
        const u = Math.max(0, (k - .12) / .88);
        m.position.x = from + (to - from) * u * u * (3 - 2 * u);
      }
      // El giro anticipa el primer paso. La sombrilla sigue la mano tras girar.
      const yaw = k < 1 ? Math.sign(to - from) * Math.PI / 2 : 0;
      m.rotation.y += (yaw - m.rotation.y) * (1 - Math.exp(-dt * (k < 1 ? 8 : 4)));
      if (um) {
        const glance = pulse(gesture - .65, 1.6);
        m.userData.gaze = -.35 * pulse(gesture, .74) + .28 * glance;
        if (hand) { hand.getWorldPosition(v); g.worldToLocal(v); um.position.copy(v); }
        um.rotation.set(-.12 - .11 * glance, m.rotation.y, -.09 + .13 * pulse(gesture, 1.5), 'YXZ');
      } else {
        m.userData.gaze = -.32 * pulse(gesture, 1) - .16 * pulse(gesture - 1, .78);
      }
    };
  }).catch(() => { });
  return g; };
// conductor del jinrikisha: personaje 3D; run(t, k) cambia entre correr (k>0) y esperar
const shafu = () => { const TH = T(), g = new TH.Group(), O = () => new TH.Object3D(); const U = g.userData = { hip: O(), A: [O(), O()], L: [O(), O()], head: O(), m: null, st: 'idle' };
  U.run = (t, k) => { const m = U.m; if (!m) return; const w = k > 0 ? 'run' : 'idle'; if (U.st !== w) { U.st = w; m.userData.force(w, w === 'run' ? 1.25 : 1); } };
  load('shafu', 1.75).then(m => { if (!m) { const o = U.old && U.old(); if (o) { g.add(o); Object.assign(U, o.userData); } return; } g.add(m); U.m = m; m.userData.force('idle', 1);
    let wait = 0, running = false;
    m.userData.post = dt => {
      const moving = U.st === 'run';
      wait = moving !== running ? 0 : wait + dt;
      running = moving;
      // Al partir mira el camino. Al parar baja la cabeza y luego busca pasajeros.
      m.userData.gaze = moving ? -.16 * pulse(wait, 1.2)
        : -.29 * pulse(wait, 1.45) + .22 * pulse(wait % 6 - 2.5, 1.8);
    };
  }).catch(() => { });
  return g; };
const patch = () => { const FX = G.FZ_FX; if (!FX || !FX.npc || FX.npc._g) return !!FX; const old = FX.npc;
  FX.npc = (st, kind, x, y, z, ry = 0, col) => off() ? old(st, kind, x, y, z, ry, col) : kind === 'monk' ? monk(st, x, y, z, ry) : visitor(st, x, y, z, ry, col); FX.npc._g = 1; FX.npc.old = old; return true; };
if (!patch()) document.addEventListener('DOMContentLoaded', patch);
G.FZ_GENTE = { broom, monk, visitor, wagasa, shafu, load };
})();
