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
// Un saludo por encuentro. Dejar pasar a la ficha sin desviar la ruta
// del visitante. Todos comparten coordenadas del tablero, así que no
// hace falta recorrer la escena ni invertir matrices para decidir a quién mirar.
const encuentro = g => {
  if (window.localStorage?.kFzFirmas === '0' || window.localStorage?.kFzVida === '0' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const r = { inicio:false, t:0, giro:0, fuerza:0 };
  let visto = null, tiempo = 3, descanso = 0, rumbo = 0;
  return (dt, x, libre) => {
    const S = G._fz?.();
    const activo = S?.board && S.st?.s === S.board && g.parent === S.board &&
      !G.FZ_CURM && S.cur === S.who && S.cur != null && S.pl[S.cur];
    const o = activo && !activo.out && activo.obj;
    let cerca = false;
    r.inicio = false;
    descanso = Math.max(0, descanso - dt);
    const ov=g.userData.ovacion;
    if(ov && (ov.dt+=dt)>=0){
      if(!ov.visto){
        ov.visto=true;
        const dx=ov.x-g.position.x,dz=ov.z-g.position.z;
        const a=g.rotation.y;
        rumbo=Math.max(-.73,Math.min(.73,Math.atan2(dx*Math.cos(a)-dz*Math.sin(a),dz*Math.cos(a)+dx*Math.sin(a))));
        tiempo=0;r.inicio=true;descanso=4;
      }
      if(ov.dt>2.4)delete g.userData.ovacion;
    }else if (o && o.visible && o.parent === g.parent) {
      const dx = o.position.x - g.position.x, dz = o.position.z - g.position.z;
      const a = g.rotation.y, ca = Math.cos(a), sa = Math.sin(a);
      const derecha = dx * ca - dz * sa - x, frente = dz * ca + dx * sa;
      const d2 = derecha*derecha + frente*frente;
      // Un segundo radio impide saludos repetidos en el límite de la zona.
      if (visto !== o || d2 > 23) visto = null;
      cerca = d2 < 14 && frente > -.24 && Math.abs(o.position.y - g.position.y) < 2.5;
      if (cerca && libre && visto !== o && !descanso && dt > 0) {
        tiempo = 0; visto = o; r.inicio = true; descanso = 5;
      }
      if (cerca && tiempo < 1.45 && d2 > .09 && visto === o) {
        rumbo = Math.max(-.56, Math.min(.56, Math.atan2(derecha,frente)));
      }
    } else visto = null;
    tiempo += dt;
    r.t = tiempo;
    const peso = Math.min(1, tiempo/.28, Math.max(0,(2.2-tiempo)/.65));
    r.fuerza = peso*peso*(3-2*peso);
    r.giro += (rumbo*r.fuerza-r.giro) * (1-Math.exp(-dt*8));
    return r;
  };
};
// monje que barre: monje 3D + escoba que sigue su mano derecha y barre de lado a lado
const monk = (st, x, y, z, ry) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.userData.vecino=true; st.s.add(g); const ph = rnd(0, 6.28);
  if (!G._fzPjMon) return g;
  G._fzPjMon('monje', 1.55).then(m => { if (!m) return; g.add(m); let hand = null; m.traverse(o => { if (!hand && o.isBone && o.name === 'RightHand') hand = o; });
    const br = broom(1.55); g.add(br); const v = new TH.Vector3(); let t = ph;
    const ver = encuentro(g);
    // Mide hasta la cerda más larga. El barrido gira desde la muñeca
    // sin arrastrar los pies ni hundir el abanico bajo el suelo.
    m.userData.noFace = true;
    m.userData.post = dt => {
      const visita = ver?.(dt,0,true), pausa = visita?.fuerza || 0;
      // Recoger la escoba, reconocer al viajero y ofrecer una reverencia.
      // El barrido se reanuda en el mismo punto del ciclo.
      t += dt * (1 - pausa);
      const phase = t * 2.35, sw = Math.sin(phase + .24 * Math.sin(phase)) * (1 - pausa);
      const lift = .055 * Math.max(0, -Math.cos(phase)) * (1 - pausa) + .025 * pausa;
      if (visita) m.rotation.y = visita.giro * .70;
      const saludo = pausa ? .11 - .50*pulse(visita.t - .42, .92) : 0;
      m.userData.gaze = (-.24 - .13 * sw + .23 * pulse(t % 8, 1.7)) * (1 - pausa) + saludo * pausa;
      if (hand) { hand.getWorldPosition(v); g.worldToLocal(v); br.position.copy(v); }
      else br.position.set(.3, .95, .2);
      const pitch = Math.acos(Math.max(0, Math.min(1, (br.position.y - lift) / br.userData.reach)));
      br.rotation.set(-pitch, .28 + .49 * sw + m.rotation.y, 0, 'YXZ');
    };
    m.userData.post(0);
  }).catch(() => { });
  return g; };
// carga un personaje de los mapas (mono, shafu, yukata, abuelo) con su esqueleto y animaciones
// varios visitantes iguales comparten la misma textura (una sola copia en la memoria del iPad)
const TEX = {}; const share = (k, m) => m.traverse(o => { if (!o.isMesh || !o.material || !o.material.map) return; const c = TEX[k]; if (c && c.image) { if (o.material.map !== c) { o.material.map.dispose(); o.material.map = c; } } else TEX[k] = o.material.map; });
const load = async (k, h) => { if (off() || !G._fzPjMon) return null; const m = await G._fzPjMon(k, h); if (m) try { share(k, m); } catch (e) { } return m || null; };
// sombrilla de papel (wagasa) que sigue la mano derecha
// Papel plisado. Dos paños por varilla, una cenefa de rombos y un borde
// de laca, todos en la misma malla. El reverso se ve al bajar la cámara.
const papelWagasa = (TH, col) => {
  const P = [], C = [];
  const tinta = new TH.Color(col), arroz = new TH.Color(0xfff1cb);
  const filo = new TH.Color(0xffcb6b), laca = new TH.Color(0x54252c);
  const sombra = tinta.clone().multiplyScalar(.58);
  const claro = tinta.clone().lerp(arroz, .13);
  const vertice = (k, r, color) => {
    const a = k * Math.PI / 24;
    const pliegue = k % 2 ? -.012 * r : 0;
    P.push(.62*r*Math.sin(a), .12-.24*r+pliegue, .62*r*Math.cos(a));
    C.push(color.r, color.g, color.b);
  };
  for (let i=0; i<48; i++) {
    const tono = i % 2 ? tinta : claro;
    const paño = (a,b,base,punta) => {
      vertice(i,a,base); vertice(i,b,punta); vertice(i+1,b,punta);
      if (!a) return;
      vertice(i,a,base); vertice(i+1,b,punta); vertice(i+1,a,base);
    };
    paño(0,.13,laca,sombra);
    paño(.13,.18,filo,arroz);
    paño(.18,.7,tono,tono);
    // En dos pliegues contiguos las mitades claras dibujan un diamante.
    const par = !(i % 2);
    const eje = par ? i : i+1, lado = par ? i+1 : i;
    const flor = (i >> 1) % 3 === 0 ? filo : arroz;
    vertice(eje,.7,tono); vertice(lado,.7,tono); vertice(lado,.81,sombra);
    vertice(eje,.7,flor); vertice(lado,.81,flor); vertice(eje,.92,flor);
    vertice(eje,.92,tono); vertice(lado,.81,sombra); vertice(lado,.92,tono);
    paño(.92,.95,arroz,filo);
    paño(.95,1,sombra,laca);
  }
  const geo = new TH.BufferGeometry();
  geo.setAttribute('position',new TH.Float32BufferAttribute(P,3));
  geo.setAttribute('color',new TH.Float32BufferAttribute(C,3));
  geo.computeVertexNormals();
  return geo;
};
const wagasa = col => {
  const TH = T(), g = new TH.Group();
  const madera = MS(0x804525), papel = MS(0xffffff, { vertexColors:true, roughness:.86, side:TH.DoubleSide });
  const mango = new TH.Mesh(new TH.CylinderGeometry(.013,.016,1.25,7), madera);
  mango.position.y = .535;
  const cubierta = new TH.Mesh(papelWagasa(TH,col), papel);
  cubierta.position.y = 1.04;
  const remate = new TH.Mesh(new TH.SphereGeometry(.041,8,6), MS(0xffb94b,{roughness:.43}));
  remate.position.y = 1.164;
  g.add(mango, cubierta, remate);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
};
// visitante: niña de yukata con sombrilla, o abuelito; pasean un poco alrededor de su lugar
const visitor = (st, x, y, z, ry, col) => { const TH = T(), g = new TH.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.userData.vecino=true; st.s.add(g); const girl = Math.random() < .6;
  load(girl ? 'yukata' : 'abuelo', girl ? 1.35 : 1.5).then(m => { if (!m) { st.s.remove(g); const o = G.FZ_FX.npc.old; o && o(st, 'v', x, y, z, ry, col); return; } g.add(m); let hand = null; m.traverse(o => { if (!hand && o.isBone && o.name === 'RightHand') hand = o; });
    let um = null; if (girl) { um = wagasa([0xd7261e, 0x2a5ab8, 0xf0a020, 0x8a3ab8][Math.floor(Math.random() * 4)]); g.add(um); }
    const v = new TH.Vector3();
    m.userData.noFace = true;
    const ver = encuentro(g);
    let gesture = 10, next = rnd(2, 5), from = 0, to = 0, k = 1, duration = 1;
    m.userData.post = dt => {
      gesture += dt;
      const visita = ver?.(dt,m.position.x,k >= 1 && gesture > 2.25);
      if (visita?.inicio) {
        gesture = 0;
        next = Math.max(next, 2.8);
        if (!girl) m.userData.act(g.userData.ovacion?.m==='record'?'cheer':'wave', 1.85);
      }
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
      const yaw = k < 1 ? Math.sign(to - from) * Math.PI / 2 : visita?.giro || 0;
      // En el saludo ya se filtra el rumbo. Resolver antes la vuelta a
      // reposo para que la mirada no siga a la ficha después de despedirse.
      const ritmo = k < 1 ? 8 : visita?.t < 3 ? 7 : 4;
      m.rotation.y += (yaw - m.rotation.y) * (1 - Math.exp(-dt * ritmo));
      if (um) {
        const glance = pulse(gesture - .65, 1.6);
        m.userData.gaze = -.35 * pulse(gesture, .74) + .28 * glance;
        if (hand) { hand.getWorldPosition(v); g.worldToLocal(v); um.position.copy(v); }
        else um.position.set(m.position.x-.27,.66,.17);
        // Apartar la sombrilla del lado del saludo. El mango se mantiene
        // en la mano incluso al girar hacia un caminante que nos rebasa.
        const abre = (visita?.giro || 0) * pulse(gesture - .14, 1.8);
        um.rotation.set(-.12 - .11 * glance, m.rotation.y, -.09 + .13 * pulse(gesture, 1.5) + .20 * abre, 'YXZ');
      } else {
        m.userData.gaze = -.32 * pulse(gesture, 1) - .16 * pulse(gesture - 1, .78);
      }
    };
    // El mezclador registra la figura al dibujarla. Ajustar el mango
    // ahora evita un cuadro con la sombrilla a la altura del peinado.
    if (um) m.userData.post(0);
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
