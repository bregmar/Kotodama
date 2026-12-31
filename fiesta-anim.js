// Kotodama: animaciones CC0 (Quaternius «Universal Animation Library», CC0 1.0, pedido de Mario 2026-12-17).
// img/fiesta/anim/ual.glb = solo esqueleto + animaciones (sin malla), sacado del paquete con tools/pack.py.
// G.FZ_ANIM.apply(gl, k) pasa esas animaciones al esqueleto de nuestros personajes (Meshy) al cargarlos:
// copia la rotación de cada hueso en el mundo respecto a la pose en T de los dos esqueletos (retarget).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const A = G.FZ_ANIM = { ARM: 38, DAMP: { Hips: .7, Spine02: .45, Spine01: .45, Spine: .45, neck: .4, Head: .4 }, on: localStorage.kFzAnim !== '0', skip: ['monje', 'buda', 'tanuki'] };
// nuestro nombre → [paquete, animación(es)]. Las propias de cada personaje (shiko, push, wave, bow) se quedan.
A.MAP = { idle: [1, 'Idle_Loop'], walk: [1, 'Walk_Loop'], run: [1, 'Jog_Fwd_Loop'], dance: [1, 'Dance_Loop'], fall: [2, 'Hit_Knockback'], push: [1, 'Push_Loop', { keep: 1 }] }; // jump, hurt, punch y throw se hacen aquí (acciones)
const BONES = { 1: { 'DEF-hips': 'Hips', 'DEF-spine.001': 'Spine02', 'DEF-spine.002': 'Spine01', 'DEF-spine.003': 'Spine', 'DEF-neck': 'neck', 'DEF-head': 'Head' },
  2: { pelvis: 'Hips', spine_01: 'Spine02', spine_02: 'Spine01', spine_03: 'Spine', neck_01: 'neck', Head: 'Head' } };
[['shoulder', 'Shoulder'], ['upper_arm', 'Arm'], ['forearm', 'ForeArm'], ['hand', 'Hand'], ['thigh', 'UpLeg'], ['shin', 'Leg'], ['foot', 'Foot'], ['toe', 'ToeBase']].forEach(([a, b]) => { BONES[1][`DEF-${a}.L`] = 'Left' + b; BONES[1][`DEF-${a}.R`] = 'Right' + b; });
[['clavicle', 'Shoulder'], ['upperarm', 'Arm'], ['lowerarm', 'ForeArm'], ['hand', 'Hand'], ['thigh', 'UpLeg'], ['calf', 'Leg'], ['foot', 'Foot'], ['ball', 'ToeBase']].forEach(([a, b]) => { BONES[2][`${a}_l`] = 'Left' + b; BONES[2][`${a}_r`] = 'Right' + b; });
// GLTFLoader quita los puntos de los nombres (DEF-spine.001 → DEF-spine001)
const SN = (n) => n.replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, ''); for (const P of Object.values(BONES)) Object.keys(P).forEach(k => { const v = P[k]; delete P[k]; P[SN(k)] = v; });
const packs = {};
A.load = (n = 1) => packs[n] || (packs[n] = (async () => { const TH = T(); if (!TH.GLTFLoader) return null; const r = await fetch(`img/fiesta/anim/ual${n === 1 ? '' : n}.glb`); if (!r.ok) return null; const b = await r.arrayBuffer();
  return new Promise(res => new TH.GLTFLoader().parse(b, '', res, () => res(null))); })().catch(() => null));

const wq = (o, q) => o.getWorldQuaternion(q);
// muestrea una animación del paquete y la convierte para el esqueleto destino
const convert = (src, BONE, want, tgt, tracksOf, fps = 30) => { const TH = T(); const sRoot = src.scene, mx = new TH.AnimationMixer(sRoot); const S = (t) => Object.keys(BONE).find(k => BONE[k] === t);
  const sB = {}, tB = {}; sRoot.traverse(o => { if (BONE[o.name]) sB[o.name] = o; }); tgt.traverse(o => { if (o.isBone) tB[o.name] = o; });
  const pairs = Object.entries(BONE).filter(([s, t]) => sB[s] && tB[t]); if (pairs.length < 18) return null;
  const tpose = src.animations.find(c => c.name === 'A_TPose');
  // pose de referencia (T) del paquete y del personaje
  const pose = (clip, t) => { mx.stopAllAction(); const a = mx.clipAction(clip); a.reset(); a.play(); mx.setTime(t); sRoot.updateMatrixWorld(true); };
  if (tpose) pose(tpose, 0); const Rs = {}, Ps = new TH.Vector3(); pairs.forEach(([s]) => { Rs[s] = wq(sB[s], new TH.Quaternion()); }); sB[S('Hips')].getWorldPosition(Ps);
  // brazos: nuestros personajes son cabezones y panzones; con los brazos tan abajo se meten en la panza.
  // Se «baja» la pose de referencia del paquete A.ARM grados: así el brazo del personaje queda esa cantidad más arriba siempre.
  for (const sd of ['L', 'R']) { const ua = sB[S((sd === 'L' ? 'Left' : 'Right') + 'Arm')], fa = sB[S((sd === 'L' ? 'Left' : 'Right') + 'ForeArm')]; if (!ua || !fa) continue; const dir = fa.getWorldPosition(new TH.Vector3()).sub(ua.getWorldPosition(new TH.Vector3())).normalize();
    const ax = dir.clone().cross(new TH.Vector3(0, -1, 0)).normalize(), Q = new TH.Quaternion().setFromAxisAngle(ax, A.ARM * Math.PI / 180);
    ['Arm', 'ForeArm', 'Hand'].forEach(n => { const k = S((sd === 'L' ? 'Left' : 'Right') + n); if (Rs[k]) Rs[k].premultiply(Q); }); }
  tgt.updateMatrixWorld(true); const Rt = {}, Pt = new TH.Vector3(); Object.values(tB).forEach(b => { Rt[b.name] = wq(b, new TH.Quaternion()); }); tB.Hips.getWorldPosition(Pt);
  // hacia dónde mira cada esqueleto (de hombro derecho a izquierdo, cruzado con «arriba»)
  const face = (L, R) => { const v = L.clone().sub(R); v.y = 0; v.normalize(); return Math.atan2(v.x, v.z); };
  const wp = (o) => o.getWorldPosition(new TH.Vector3());
  const yaw = face(wp(tB.LeftUpLeg), wp(tB.RightUpLeg)) - face(wp(sB[S('LeftUpLeg')]), wp(sB[S('RightUpLeg')])); A.yaw = (A.yaw || []).concat(yaw);
  const C = new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 1, 0), yaw), Ci = C.clone().invert();
  const hipH = Math.max(.01, Pt.y - tgt.getWorldPosition(new TH.Vector3()).y); const hipS = Math.max(.01, Pt.y - tgt.getWorldPosition(new TH.Vector3()).y) / Math.max(.01, Ps.y);
  // orden de huesos destino de padre a hijo
  const order = []; tgt.traverse(o => { if (o.isBone) order.push(o); });
  const parentW = new Map(), tmp = new TH.Quaternion(), D = new TH.Quaternion();
  const hipPar = tB.Hips.parent, hipParInv = new TH.Matrix4().copy(hipPar.matrixWorld).invert();
  const rootW = hipPar ? wq(hipPar, new TH.Quaternion()) : new TH.Quaternion();
  const out = (clipList, name, opt = {}) => { const seq = (Array.isArray(clipList) ? clipList : [clipList]).map(n => src.animations.find(c => c.name === n)).filter(Boolean); if (!seq.length) return null;
    const times = [], Q = {}, H = []; order.forEach(b => Q[b.name] = []); let t0 = 0;
    // setTime(duration) reinicia el clip de origen. Muestrear justo antes
    // conserva la última pose de caída. Los bucles siguen cerrando en cero.
    for (const c of seq) { const n = Math.max(2, Math.round(c.duration * fps)); for (let i = 0; i <= n; i++) { if (t0 > 0 && i === 0) continue; const t = c.duration * i / n; pose(c, name === 'fall' ? Math.min(t, c.duration - 1e-5) : t); times.push(t0 + t);
        const W = new Map(); for (const b of order) { const s = pairs.find(p => p[1] === b.name); const pw = b.parent && W.get(b.parent) || (b.parent && b.parent.isBone ? null : rootW); let g;
          if (s) { D.copy(wq(sB[s[0]], tmp)).multiply(Rs[s[0]].clone().invert()); D.premultiply(C).multiply(Ci); g = D.clone().multiply(Rt[b.name]); const dk = A.DAMP[b.name]; if (dk != null) g = (pw || rootW).clone().multiply(b.quaternion).slerp(g, dk); } // cabeza grande y panza: solo parte del movimiento (si no, se doblan hasta el piso al correr)
          else g = (pw || rootW).clone().multiply(b.quaternion); // hueso sin pareja: se queda en su pose
          W.set(b, g); const l = (pw || rootW).clone().invert().multiply(g); Q[b.name].push(l.x, l.y, l.z, l.w); }
        const hp = wp(sB[S('Hips')]).sub(Ps).applyQuaternion(C).multiplyScalar(hipS).add(Pt); if (opt.arc && seq.length === 3 && c === seq[1]) hp.y += opt.arc * hipH * Math.sin(Math.PI * t / c.duration); hp.applyMatrix4(hipParInv); H.push(hp.x, hp.y, hp.z); }
      t0 += seq[0] === c && seq.length > 1 ? c.duration : c.duration; }
    const tr = []; const { QT, VT } = tracksOf; for (const b of order) if (pairs.find(p => p[1] === b.name)) tr.push(new QT(b.name + '.quaternion', times, Q[b.name]));
    tr.push(new VT(tB.Hips.name + '.position', times, H)); return new tracksOf.Clip(name, times[times.length - 1], tr); };
  const res = {}; for (const [k, v] of want) { try { const c = out(v[1], k, v[2]); if (c) res[k] = c; } catch (e) { console.warn('FZ_ANIM', k, e); } }
  mx.stopAllAction(); return res; };

// gl = resultado de GLTFLoader del personaje (antes de pjFix): cambia sus animaciones básicas por las CC0
// ---------- movimientos hechos aquí (no vienen en los paquetes): festejos y mareo ----------
// Cada uno es una función del tiempo que da, en ejes del personaje (x = su izquierda, y = arriba, z = al frente),
// cuánto gira cada hueso respecto a su pose en T, y cuánto sube la cadera (en alturas de cadera).
const DEG = Math.PI / 180;
// Gesto, brazo conductor, altura de salto relativa al personaje, giro de
// cabeza en grados y retraso del segundo brazo. Incluso en los grupos se
// reconocen siluetas distintas. El abanico siempre va en la mano derecha.
const festejos = {
  neko:     ['patita',     1, .111,  6, .095],
  kitsune:  ['saludo',    -1, .082,  9, .12],
  komaa:    ['guardia',    1, .070,  8, .06],
  komaun:   ['guardia',   -1, .053,  4, .15],
  kappa:    ['patita',     1, .092,  5, .16],
  inoshishi:['fuerza',     1, .064,  7, .09],
  ryu:      ['vuelo',     -1, .105,  6, .16],
  grulla:   ['vuelo',      1, .084,  8, .08],
  fenix:    ['vuelo',      1, .122,  5, .02],
  tengu:    ['saludo',     1, .081,  4, .09],
  raijin:   ['fuerza',    -1, .096,  8, .14],
  geisha:   ['abanico',   -1, .032,  7, .16],
  zumian:   ['fuerza',    -1, .045,  5, .04],
  samurai:  ['guardia',   -1, .066,  6, .10],
  monje:    ['reverencia', 1, 0,     3, .04],
  buda:     ['reverencia',-1, 0,     5, .13],
  kodama:   ['patita',     1, .075,  9, .18],
  abuelo:   ['reverencia', 1, 0,     4, .10],
  shafu:    ['fuerza',     1, .052,  4, .08],
  mono:     ['saludo',    -1, .117,  8, .06],
  yukata:   ['saludo',     1, .047,  6, .13]
};
const perfilVictoria = id => festejos[id] || festejos.samurai;
const pulsoActivo = localStorage.kFzPulso !== '0';
A.festejo = (id, variante = 0) => {
  if (variante === 2 || localStorage.kFzVida === '0' || matchMedia('(prefers-reduced-motion: reduce)').matches) return 'orgullo';
  const lado = perfilVictoria(id)[1];
  return (variante === 1 ? -lado : lado) > 0 ? 'triunfoL' : 'triunfoR';
};
const vuelo = (t, altura) => {
  const u = Math.min(1, Math.max(0, (t - .34) / .5));
  return altura * 4 * u * (1 - u);
};
// Anticipación, acento en 0,59 s, pose sostenida y salida. El puño
// acompaña al codo con retraso, sin pistas propias de muñeca ni dedos.
// Brazos arriba: elevación del hombro, elevación del antebrazo y cuánto
// miran las manos al frente. Primero el brazo que guía, después el otro.
const estirar = {
  patita:     [[52, 80, 20], [47, 70, 20]],
  saludo:     [[56, 80, 14], [50, 72, 14]],
  guardia:    [[54, 82, 16], [48, 74, 16]],
  fuerza:     [[50, 84, 18], [48, 80, 18]],
  vuelo:      [[46, 62, 8],  [43, 57, 8]],
  abanico:    [[46, 74, 16], [46, 74, 16]],
  reverencia: [[34, 66, 26], [31, 60, 26]]
};
// Cabezas anchas, cascos, mangas y alas: abrir o bajar el arco para que las
// manos queden a la vista y la malla no se doble. [hombro, antebrazo, frente]
const alcance = {
  tengu: [-22, -20, 0], ryu: [-22, -26, 0], komaa: [-20, -24, 0],
  grulla: [-26, -24, 0], fenix: [-10, -6, 0], kitsune: [-26, -24, 22], inoshishi: [-12, -16, 26],
  zumian: [-14, -22, 6], samurai: [-20, -26, 16], shafu: [-18, -26, 0], yukata: [-24, -18, 0],
  abuelo: [-8, -4, 0], mono: [-22, -12, 0], geisha: [-20, -12, 0], kappa: [-8, -8, 0], komaun: [-8, -6, 20], raijin: [-8, -10, 10]
};
const victoria = lado => [1.6, (t, q, piernas, id) => {
  const [tipo, , alto, giro, demora] = perfilVictoria(id);
  const curva = (a, b) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const pulso = (a, b, c) => curva(a, b) - curva(b, c);
  const fuerte = tipo === 'fuerza', alas = tipo === 'vuelo', saludo = tipo === 'saludo';
  const sobrio = !lado || tipo === 'reverencia';
  const carga = sobrio ? .53 * pulso(.03, .32, .7) + .28 * pulso(.9, 1.1, 1.42)
    : (fuerte ? 1 : .78) * (pulso(.03, .205, .34) + .8 * pulso(.84, .96, 1.23));
  const arco = lado && alto ? vuelo(t, 1) : 0;
  const alza = curva(.23, .57) - curva(.91, 1.38);
  const eco = pulso(.69, .8, 1.04);
  // Recoger la rodilla contraria al brazo que sube, extender la pierna
  // antes del contacto y recibir el peso con las dos. Los apoyos de
  // reverencia y la opción de movimiento reducido no abandonan el suelo.
  const acento = pulsoActivo && !sobrio;
  const vueloLibre = acento ? pulso(.34, .55, .80) : 0;
  const impacto = acento ? pulso(.78, .94, 1.24) : 0;
  const salida = acento ? pulso(1.03, 1.24, 1.51) : 0;
  const peso = acento ? (fuerte ? 1 : .74) * (pulso(.04,.21,.36) + impacto - .38 * salida) : 0;
  const inclinacion = sobrio ? .14 * carga - .045 * alza : .10 * carga - .09 * alza + .026 * eco + .085 * peso;
  const pose = {
    hip: .32 * arco,
    Head: q('y', lado * giro * DEG * (alza - .34 * eco))
      .multiply(q('x', inclinacion)).multiply(q('z', -lado * (.05 * alza + .072 * vueloLibre - .047 * impacto)))
  };
  if (acento) {
    // La cadera dirige el giro. Las piernas y la cabeza se resuelven en
    // ejes del personaje, no heredan dos veces esta rotación.
    pose.Hips = q('y', lado * (.117 * vueloLibre - .052 * peso))
      .multiply(q('z', lado * (.065 * vueloLibre - .048 * impacto)));
  }
  for (const [signo, prefijo] of [[1, 'Left'], [-1, 'Right']]) {
    const lider = lado === signo;
    const d = lider || !lado ? 0 : demora;
    const brazo = curva(.14 + d, .49 + d) - curva(.87 + d, 1.36 + d);
    const mano = curva(.20 + d, .56 + d) - curva(.94 + d, 1.4 + d);
    // Mario 2026-12-31: recoger los codos hacia abajo y estirar los DOS brazos
    // hacia arriba en un solo impulso. El hombro sale primero, el codo lo
    // sigue y la mano llega al final, con un rebote pequeño antes de sostener.
    // Objetivos en ejes del personaje, desde la horizontal de la pose T.
    let hombro = -53, codo = 12, frente = 94;
    if (lado) {
      [hombro, codo, frente] = estirar[tipo][lider ? 0 : 1].map((v, n) => v + (alcance[id]?.[n] || 0));
      if (tipo === 'abanico' && signo > 0) hombro = -8, codo = 38, frente = 40;
    }
    const recoge = lado ? pulso(.0, .2, .43 + d) + .34 * pulso(.95, 1.16, 1.5) : 0;
    const rebote = lado ? pulso(.40 + d, .57 + d, .76 + d) - .5 * eco : 0;
    // Las alas baten y la patita hace una llamada corta con los brazos arriba.
    const llama = acento && lider && tipo === 'patita' ? pulso(.62,.78,.98) : 0;
    const elev = -63 + (hombro + 63) * brazo - (sobrio && !lado ? 4 : 0) * carga
      - 7 * recoge * (1 - brazo) + (alas ? 13 : 7) * rebote;
    const flexion = -56 + (codo + 56) * mano + (lado ? 72 * recoge * (1 - mano) : 14 * carga)
      + (alas ? 10 : 6) * rebote - 17 * llama;
    const giraCodo = 27 + (frente - 27) * mano + 48 * recoge * (1 - mano);
    pose[prefijo + 'Arm'] = q('y', -signo * ((lado ? 12 - 26 * recoge * (1 - brazo) : 12) + 5 * brazo) * DEG).multiply(q('z', signo * elev * DEG));
    pose[prefijo + 'ForeArm'] = q('y', -signo * giraCodo * DEG).multiply(q('z', signo * flexion * DEG));
    const pierna = piernas[prefijo];
    if (!pierna) continue;
    const flex = .42 * carga + arco * (lider ? .25 : .13)
      + vueloLibre * (lider ? -.11 : fuerte ? .12 : .23) + .055 * impacto;
    const tibia = Math.asin(Math.min(.72, Math.sin(flex) * pierna.muslo / pierna.tibia));
    pose[prefijo + 'UpLeg'] = q('x', -flex);
    pose[prefijo + 'Leg'] = q('x', tibia);
    pose[prefijo + 'Foot'] = q('x', (lider ? .15 : .09) * arco + (lider ? .08 : -.18) * vueloLibre);
    pose.hip -= .5 * (pierna.muslo * (1 - Math.cos(flex)) + pierna.tibia * (1 - Math.cos(tibia)));
  }
  return pose;
}];
// Mario 2026-12-31: antes de un minijuego flexionan los codos y las rodillas,
// listos para salir. Un pulso por golpe del tambor de la cuenta (0,77 s) y
// los puños alternan. Termina justo con el ¡YA!, sin quitar control.
A.LISTO = 2.31;
const listo = [A.LISTO, (t, q, piernas, id) => {
  const tipo = perfilVictoria(id)[0], guia = perfilVictoria(id)[1];
  const curva = (a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const pulso = (a, b, c) => curva(a, b) - curva(b, c);
  const calma = tipo === 'reverencia' || tipo === 'abanico' ? .55 : tipo === 'fuerza' ? 1.12 : 1;
  const guardia = curva(.05, .36) - curva(2.0, 2.31), abre = pulso(0, .1, .26);
  const golpe = [pulso(.24, .4, .72), pulso(.77, .91, 1.3), pulso(1.54, 1.68, 2.05)];
  const rebote = golpe[0] + golpe[1] + golpe[2], cambia = guia * (golpe[0] - golpe[1] + golpe[2]);
  const flex = calma * (.35 + .65 * cuida(id).baja) * (.25 * guardia + .26 * rebote), pose = {
    hip: 0,
    Hips: q('y', .07 * calma * cambia).multiply(q('x', .05 * calma * guardia)),
    Head: q('x', .05 * guardia + .05 * rebote).multiply(q('z', -.045 * cambia))
  };
  for (const [signo, prefijo] of [[1, 'Left'], [-1, 'Right']]) {
    const sube = .5 * rebote + .5 * signo * cambia;
    const elev = -63 + 8 * guardia + 13 * abre + 9 * sube * calma;
    const flexion = -56 + (72 + (alcanceListo[id] || 0)) * guardia + 24 * sube * calma;
    pose[prefijo + 'Arm'] = q('y', signo * (-12 + 30 * guardia) * DEG).multiply(q('z', signo * elev * DEG));
    pose[prefijo + 'ForeArm'] = q('y', -signo * (27 + 45 * guardia) * DEG).multiply(q('z', signo * flexion * DEG));
    const pierna = piernas[prefijo]; if (!pierna) continue;
    const tibia = Math.asin(Math.min(.72, Math.sin(flex) * pierna.muslo / pierna.tibia));
    pose[prefijo + 'UpLeg'] = q('x', -flex); pose[prefijo + 'Leg'] = q('x', tibia); pose[prefijo + 'Foot'] = q('x', 0);
    pose.hip -= .5 * (pierna.muslo * (1 - Math.cos(flex)) + pierna.tibia * (1 - Math.cos(tibia)));
  }
  return pose;
}];
const alcanceListo = { grulla: -30, fenix: -12, neko: 26, kitsune: 22, komaa: 24, komaun: 22, kappa: 24, inoshishi: 20, ryu: 26, tengu: 16, raijin: 24, kodama: 18 };
// Puñetazo al dado. fiesta.js marca el reloj con el salto real, así el puño
// llega en el mismo cuadro del impacto aunque cambie el ritmo de la partida:
// 0–0,30 toma impulso · 0,55 contacto · 0,67 el cuerpo cede · 0,90 toca suelo.
A.GOLPE = { salto: .3, toca: .55, cede: .67, suelo: .9, fin: 1.2 };
const golpe = [A.GOLPE.fin, (t, q, piernas, id) => {
  const [tipo, guia] = perfilVictoria(id), ajuste = alcance[id] || [0, 0, 0];
  const curva = (a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mano = tipo === 'abanico' ? 1 : guia, dos = tipo === 'vuelo';
  const carga = curva(0, .26) - curva(.3, .44), sube = curva(.32, .545), baja = curva(.6, .92);
  const alto = sube - baja, cede = curva(.555, .65) - curva(.68, .84), aire = curva(.33, .5) - curva(.74, .9);
  const caida = curva(.86, .95) - curva(.98, 1.2), blando = cuida(id).baja, flex = blando * (.62 * carga + .5 * caida) + .07 * curva(0, .1) * (1 - curva(1.05, 1.2));
  const pose = {
    hip: 0,
    Hips: q('y', mano * (-.2 * carga + .24 * alto) * (dos ? 0 : 1)).multiply(q('z', mano * .06 * alto)),
    Head: q('x', .16 * carga - .16 * alto + .2 * cede + .14 * caida).multiply(q('z', -mano * .07 * alto))
  };
  for (const [signo, prefijo] of [[1, 'Left'], [-1, 'Right']]) {
    const pega = dos || signo === mano;
    // El que pega sale de un codo muy recogido y se estira del todo. El otro
    // baja como contrapeso y se abre al caer.
    const elev = pega ? -63 - 6 * carga + (120 + ajuste[0]) * alto - 16 * cede + 22 * caida
      : -63 + 24 * carga + 8 * aire + 30 * caida;
    const flexion = pega ? -56 + 96 * carga * (1 - sube) + (116 + ajuste[1]) * alto - 24 * cede + 34 * caida
      : -56 + 62 * carga + 34 * aire + 40 * caida;
    const frente = 27 + 46 * carga * (1 - sube) + (pega ? 14 + ajuste[2] : 30) * alto; // el puño sube por delante de la cara, no detrás
    pose[prefijo + 'Arm'] = q('y', signo * (-12 + 24 * carga - (pega ? 16 : 0) * alto) * DEG).multiply(q('z', signo * elev * DEG));
    pose[prefijo + 'ForeArm'] = q('y', -signo * frente * DEG).multiply(q('z', signo * flexion * DEG));
    const pierna = piernas[prefijo]; if (!pierna) continue;
    const f = flex + blando * aire * (pega ? .12 : .55);
    const tibia = Math.asin(Math.min(.8, Math.sin(f) * pierna.muslo / pierna.tibia));
    pose[prefijo + 'UpLeg'] = q('x', -f); pose[prefijo + 'Leg'] = q('x', tibia); pose[prefijo + 'Foot'] = q('x', .3 * blando * aire);
    pose.hip -= .5 * (1 - aire) * (pierna.muslo * (1 - Math.cos(flex)) + pierna.tibia * (1 - Math.cos(tibia)));
  }
  return pose;
}];
// Mario 2026-12-31: que los dedos no se deformen al saltar. Medido por
// personaje. codo: cuánto acompaña el antebrazo al brazo [izquierdo, derecho]
// (1 = de una pieza). calma: cuánto se queda cada brazo en su postura inicial
// (molde: en la postura en que se modeló, sin doblez). baja: cuánto dobla las piernas al agacharse y saltar.
const cuidaBase = { baja: .6 };
A.CUIDA = {
  kappa: { codo: [.3, .3], calma: [0, .92], molde: true, baja: .45 }, // el pepino está unido al cuerpo: ese brazo casi no se mueve
  grulla: { calma: [.4, .4], baja: .6 }, ryu: { calma: [.3, .3], baja: .6 },
  raijin: { codo: [.6, .6], baja: .4 },
  neko: { codo: [.3, .3], baja: .55 },
  kitsune: { calma: [.15, .3], baja: .45 }, komaun: { baja: .3 },
  geisha: { codo: [.3, .3], baja: .35 }, fenix: { baja: .5 },
  zumian: { baja: .5 }, samurai: { baja: .55 },
  buda: { codo: [.35, .35], baja: .35 }, monje: { codo: [.4, .4], baja: .4 }
};
const cuida = id => A.CUIDA[id] || cuidaBase;
// ---------- acciones de juego (Mario 2026-12-31: mejores movimientos en tablero y minijuegos) ----------
// Los clips del paquete para saltar, golpear, lanzar y recibir un golpe casi
// no se leían en cuerpos cabezones: brazos quietos y solo un ladeo. Estas
// siluetas son del juego. Preparación corta, acción clara y recuperación.
// El cuerpo se inclina entero desde la cadera (giro rígido, no estira tela).
A.ACCIONES = { jump: 1.0, hurt: .62, punch: .62, throw: .9 };
const tramoT = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const onda = (t, a, b, c) => tramoT(t, a, b) - tramoT(t, b, c);
// Postura desde la guardia natural (brazos a -63°, antebrazos a -56°).
// brazos: [hombro, codo, frente del hombro, frente del codo] en grados que se
// suman; piernas: [adelanta el muslo, dobla la rodilla] en radianes.
const postura = (q, piernas, id, c) => {
  const cuerpo = q('y', c.giro || 0).multiply(q('x', c.pecho || 0)).multiply(q('z', c.lado || 0));
  const pose = { hip: c.hip || 0, Hips: cuerpo, Head: cuerpo.clone().multiply(q('x', c.cabeza || 0)).multiply(q('z', c.ladeo || 0)) };
  const blando = cuida(id).baja, aj = alcance[id] || [0, 0, 0]; let baja = 0;
  for (const [signo, p] of [[1, 'Left'], [-1, 'Right']]) {
    const [h, k, fh, fk] = c[p];
    const sube = Math.max(0, Math.min(1, h / 110)); // cuanto más arriba, más se respeta el alcance de cada malla
    pose[p + 'Arm'] = cuerpo.clone().multiply(q('y', signo * (-12 - fh) * DEG)).multiply(q('z', signo * (-63 + h + aj[0] * sube) * DEG));
    pose[p + 'ForeArm'] = cuerpo.clone().multiply(q('y', -signo * (27 + fk) * DEG)).multiply(q('z', signo * (-56 + k + aj[1] * sube) * DEG));
    const l = piernas[p]; if (!l) continue;
    const [m, r] = c['p' + p], muslo = -m * blando, rodilla = r * blando;
    const base = c.suelto ? cuerpo : q('x', 0);
    pose[p + 'UpLeg'] = base.clone().multiply(q('x', muslo));
    pose[p + 'Leg'] = base.clone().multiply(q('x', muslo + rodilla));
    pose[p + 'Foot'] = base.clone().multiply(q('x', (c.suelto ? .35 : 0) * (muslo + rodilla)));
    baja += .5 * (l.muslo * (1 - Math.cos(muslo)) + l.tibia * (1 - Math.cos(muslo + rodilla)));
  }
  if (!c.suelto) pose.hip -= baja;
  return pose;
};
const acciones = {
  // 0–0,14 se agacha · 0,14–0,72 vuela (brazos arriba, luego abiertos) · recibe el suelo con las rodillas
  jump: [A.ACCIONES.jump, (t, q, piernas, id) => {
    const [tipo, guia] = perfilVictoria(id), calma = tipo === 'reverencia' || tipo === 'abanico' ? .62 : 1;
    const carga = onda(t, 0, .09, .2), sube = onda(t, .1, .3, .6), abre = onda(t, .36, .6, .82), cae = onda(t, .68, .8, 1);
    const u = Math.min(1, Math.max(0, (t - .13) / .6)), aire = tramoT(t, .12, .24) * (1 - tramoT(t, .6, .74));
    const c = { hip: .5 * calma * 4 * u * (1 - u), pecho: .13 * carga - .09 * sube + .05 * abre + .12 * cae,
      cabeza: -.1 * sube + .1 * abre + .07 * cae, lado: guia * .05 * aire, giro: guia * .1 * aire };
    for (const [signo, p] of [[1, 'Left'], [-1, 'Right']]) {
      const lider = signo === guia, a = calma * (lider ? 1 : .82);
      c[p] = [-6 * carga + 104 * a * sube + 62 * a * abre + 20 * cae, 26 * carga + 112 * a * sube + 58 * a * abre + 26 * cae, -14 * carga + 10 * sube, 26 * carga + 12 * sube];
      const pliega = aire * (lider ? .8 : .28) * calma;
      c['p' + p] = [.5 * carga + pliega + .52 * cae, .95 * carga + aire * (lider ? 1.25 : .85) * calma + 1.0 * cae];
    }
    return postura(q, piernas, id, c);
  }],
  // Encoge y se va hacia atrás; los brazos llegan tarde y vuelve con un rebote
  hurt: [A.ACCIONES.hurt, (t, q, piernas, id) => {
    const guia = perfilVictoria(id)[1], golpe = onda(t, 0, .09, .4), sigue = onda(t, .03, .17, .52), vuelve = onda(t, .3, .43, .62);
    const c = { pecho: -.3 * golpe + .13 * vuelve, cabeza: .26 * golpe - .12 * sigue, lado: guia * .1 * golpe, giro: guia * .2 * golpe, ladeo: guia * .1 * sigue, hip: .05 * golpe };
    for (const [signo, p] of [[1, 'Left'], [-1, 'Right']]) {
      const a = signo === guia ? 1 : .72;
      c[p] = [66 * a * sigue + 8 * vuelve, 74 * a * sigue + 20 * vuelve, 0, 30 * golpe + 18 * vuelve];
      c['p' + p] = signo === guia ? [.62 * golpe + .18 * vuelve, .75 * golpe + .36 * vuelve] : [.14 * golpe + .18 * vuelve, .3 * golpe + .36 * vuelve];
    }
    return postura(q, piernas, id, c);
  }],
  // Recoge el puño con la cadera, lo suelta al frente y se queda un instante
  punch: [A.ACCIONES.punch, (t, q, piernas, id) => {
    const [tipo, guia] = perfilVictoria(id), mano = tipo === 'abanico' ? 1 : guia;
    const carga = onda(t, 0, .13, .22), pega = tramoT(t, .15, .24) - tramoT(t, .36, .6);
    const c = { giro: mano * (.34 * carga - .42 * pega), pecho: .03 * carga + .13 * pega, cabeza: -.05 * pega, hip: 0 };
    for (const [signo, p] of [[1, 'Left'], [-1, 'Right']]) {
      c[p] = signo === mano ? [18 * carga + 54 * pega, 62 * carga + 50 * pega, -26 * carga + 66 * pega, 20 * carga + 52 * pega]
        : [16 * carga + 6 * pega, 48 * carga + 40 * pega, 16 * carga - 18 * pega, 40 * carga + 22 * pega];
      c['p' + p] = signo === mano ? [.1 * carga - .12 * pega, .4 * carga + .1 * pega] : [.26 * carga + .42 * pega, .4 * carga + .62 * pega];
    }
    if (id === 'kitsune') {
      // El giro común escondía la pata corta sobre el pecho. Cargar a un lado,
      // despejar la silueta con el hombro y recoger el brazo antes que el peso.
      const sale = tramoT(t, .14, .24) - tramoT(t, .32, .56);
      c.giro = -.48 * carga + .22 * pega;
      c.lado = .065 * carga + .045 * pega;
      c.pecho = -.12 * carga + .14 * pega;
      c.cabeza = .14 * carga - .16 * pega;
      c.ladeo = -.04 * carga + .08 * pega;
      c.Right = [48 * carga + 126 * sale, 89 * carga + 132 * sale, -65 * carga - 20 * sale, -12 * carga + 2 * sale];
      c.Left = [22 * carga + 30 * pega, 47 * carga + 32 * pega, 24 * carga - 58 * pega, 32 * carga - 28 * pega];
      c.pRight = [.28 * carga - .08 * pega, .55 * carga + .055 * pega];
      c.pLeft = [.32 * carga + .38 * pega, .61 * carga + .6 * pega];
    }
    return postura(q, piernas, id, c);
  }],
  // Lleva la mano atrás y arriba, gira la cadera y suelta por encima
  throw: [A.ACCIONES.throw, (t, q, piernas, id) => {
    const [tipo, guia] = perfilVictoria(id), mano = tipo === 'abanico' ? 1 : guia;
    const carga = onda(t, 0, .26, .4), suelta = onda(t, .3, .42, .8);
    const c = { giro: mano * (.36 * carga - .4 * suelta), pecho: -.14 * carga + .24 * suelta, cabeza: .08 * carga - .12 * suelta, hip: 0 };
    for (const [signo, p] of [[1, 'Left'], [-1, 'Right']]) {
      c[p] = signo === mano ? [88 * carga + 46 * suelta, 118 * carga + 34 * suelta, -34 * carga + 60 * suelta, -30 * carga + 58 * suelta]
        : [56 * carga + 8 * suelta, 58 * carga + 26 * suelta, 40 * carga - 16 * suelta, 24 * carga + 20 * suelta];
      c['p' + p] = signo === mano ? [.05 * carga - .1 * suelta, .34 * carga + .16 * suelta] : [.5 * carga + .34 * suelta, .62 * carga + .56 * suelta];
    }
    return postura(q, piernas, id, c);
  }]
};
const PROC = {
  listo, golpe, ...acciones,
  triunfoL: victoria(1), triunfoR: victoria(-1), orgullo: victoria(0),
  banzai: [2.4, (t, q) => { const p = Math.sin(Math.PI * t / .8) ** 2, a = (68 + 18 * p) * DEG; return { LeftArm: q('z', a), RightArm: q('z', -a), Head: q('x', -12 * DEG * p), hip: .14 * p }; }],
  fist: [2.4, (t, q) => { const p = (Math.sin(Math.PI * 2 * t / .8 - Math.PI / 2) + 1) / 2; return { RightArm: q('z', -(25 + 65 * p) * DEG), RightForeArm: q('z', -(115 + 45 * p) * DEG), LeftArm: q('z', -62 * DEG), Spine: q('x', -8 * DEG * p), hip: -.04 * p }; }],
  // El pivote de la figura da la vuelta completa en fiesta.js. La cadera solo
  // marca el salto y los brazos se abren con él, sin torsión en las muñecas.
  spin: [1.9, (t, q) => {
    const lift = Math.sin(Math.PI * Math.min(1, t / 1.5)) ** 2;
    const open = (12 + 18 * lift) * DEG;
    return { LeftArm: q('z', open), RightArm: q('z', -open), hip: .28 * lift };
  }],
  dizzy: [2.4, (t, q) => { const w = Math.PI * 2 * t / 1.2, b = q('z', .1 * Math.sin(w)).multiply(q('x', .08 * Math.cos(w))); return { Hips: b, Head: b.clone().multiply(q('z', .28 * Math.sin(w + 1))).multiply(q('x', .15)), LeftArm: b.clone().multiply(q('z', (-66 + 10 * Math.sin(w * 2)) * DEG)), RightArm: b.clone().multiply(q('z', (66 + 10 * Math.sin(w * 2 + 1)) * DEG)), hip: -.03 }; }] };
A.CHEERS = ['triunfoL', 'triunfoR', 'orgullo', 'spin'];
const procs = (tgt, K3, fps = 30, soloVictoria = false, id) => { const TH = T(), tB = {}; tgt.traverse(o => { if (o.isBone) tB[o.name] = o; }); if (!tB.Hips || !tB.LeftUpLeg || !tB.LeftArm) return {};
  tgt.updateMatrixWorld(true); const Rt = {}, order = []; tgt.traverse(o => { if (o.isBone) { order.push(o); Rt[o.name] = o.getWorldQuaternion(new TH.Quaternion()); } });
  const wp = (o) => o.getWorldPosition(new TH.Vector3()), Pt = wp(tB.Hips), hipH = Math.max(.01, Pt.y - tgt.getWorldPosition(new TH.Vector3()).y);
  const left = wp(tB.LeftUpLeg).sub(wp(tB.RightUpLeg)); left.y = 0; left.normalize(); const up = new TH.Vector3(0, 1, 0), fwd = left.clone().cross(up).normalize();
  const F = new TH.Quaternion().setFromRotationMatrix(new TH.Matrix4().makeBasis(left, up, fwd)), Fi = F.clone().invert();
  const AX = { x: new TH.Vector3(1, 0, 0), y: new TH.Vector3(0, 1, 0), z: new TH.Vector3(0, 0, 1) }, q = (a, r) => new TH.Quaternion().setFromAxisAngle(AX[a], r);
  const hp = tB.Hips.parent, hpInv = new TH.Matrix4().copy(hp.matrixWorld).invert(), rootW = hp.getWorldQuaternion(new TH.Quaternion()); const out = {};
  // ¿qué tan caídos están los brazos en su pose de reposo? (los ángulos de PROC son desde la horizontal)
  const elev = (a, b) => { const d = wp(tB[b]).sub(wp(tB[a])).normalize(); return Math.asin(Math.max(-1, Math.min(1, d.y))); }, eL = elev('LeftArm', 'LeftForeArm'), eR = elev('RightArm', 'RightForeArm');
  const fix = { LeftArm: q('z', -eL), LeftForeArm: q('z', -eL), RightArm: q('z', eR), RightForeArm: q('z', eR) };
  const piernas = {};
  for (const lado of ['Left', 'Right']) {
    const a = tB[lado + 'UpLeg'], b = tB[lado + 'Leg'], c = tB[lado + 'Foot'];
    if (a && b && c) piernas[lado] = {
      muslo: wp(a).distanceTo(wp(b)) / hipH, tibia: Math.max(.01, wp(b).distanceTo(wp(c)) / hipH)
    };
  }
  for (const [name, [dur, fn]] of Object.entries(PROC)) {
    if (soloVictoria && name !== 'listo' && name !== 'golpe' && !A.ACCIONES[name] && (name === "spin" || !A.CHEERS.includes(name))) continue;
    // Los huesos que el gesto no mueve quedan fijos: bastan dos claves. Solo se
    // calculan los que se mueven y sus padres (carga y memoria a la mitad).
    const { codo, calma, molde } = cuida(id), P0 = calma && fn(0, q, piernas, id);
    if (molde) for (const k in fix) if (P0[k]) P0[k] = fix[k].clone().invert();
    const n = Math.round(dur * fps), times = [], Q = {}, H = [], mueve = new Set(), usa = new Set();
    for (const k in fn(dur * .3, q, piernas, id)) if (tB[k]) { mueve.add(k); for (let b = tB[k]; b && b.isBone; b = b.parent) usa.add(b); }
    mueve.forEach(k => Q[k] = []);
    for (let i = 0; i <= n; i++) { const t = dur * i / n; times.push(t); const P = fn(t, q, piernas, id), W = new Map();
      if (calma) ['Left', 'Right'].forEach((s, j) => { for (const h of ['Arm', 'ForeArm']) if (P[s + h] && P0[s + h]) P[s + h] = P[s + h].clone().slerp(P0[s + h], calma[j]); });
      if (codo) ['Left', 'Right'].forEach((s, j) => { const a = P[s + 'Arm'], b = P[s + 'ForeArm']; if (a && b) P[s + 'ForeArm'] = b.clone().slerp(a, codo[j]); }); for (const k in fix) if (P[k]) P[k] = P[k].clone().multiply(fix[k]);
      for (const b of order) { if (!usa.has(b)) continue; const pw = b.parent && W.get(b.parent) || rootW; let g; const d = P[b.name];
        if (d) g = F.clone().multiply(d).multiply(Fi).multiply(Rt[b.name]); else g = pw.clone().multiply(b.quaternion);
        W.set(b, g); if (!mueve.has(b.name)) continue; const l = pw.clone().invert().multiply(g); Q[b.name].push(l.x, l.y, l.z, l.w); }
      const h = Pt.clone(); h.y += (P.hip || 0) * hipH; h.applyMatrix4(hpInv); H.push(h.x, h.y, h.z); }
    const tr = order.map(b => { const c = b.quaternion; return Q[b.name] ? new K3.QT(b.name + '.quaternion', times, Q[b.name]) : new K3.QT(b.name + '.quaternion', [0, dur], [c.x, c.y, c.z, c.w, c.x, c.y, c.z, c.w]); }); tr.push(new K3.VT(tB.Hips.name + '.position', times, H)); out[name] = new K3.Clip(name, dur, tr); }
  return out; };

// ---------- impacto (recoge el cuerpo y recupera el tamaño) y mareado (estrellitas + tambaleo) ----------
const LIVE = new Set(); let raf = 0;
const loop = () => { raf = 0; const now = performance.now();
  for (const o of LIVE) { const U = o.userData, pv = U.sqPv; if (!pv || !o.parent) {
      if (pv && U.sq) { pv.scale.copy(U.sq.s0); U.sq = null; }
      if (U.dz) { U.dz.g.removeFromParent(); U.dz.g.children.forEach(s => s.material.dispose()); U.dz = null; }
      LIVE.delete(o); continue;
    }
    if (U.sq) {
      const z = U.sq, age = Math.max(0, (now - z.t0) / 1000);
      const u = Math.min(1, age / .12), release = Math.max(0, age - Math.max(.12, z.hold));
      const impact = u * u * (3 - 2 * u) * Math.exp(-release * 9) * Math.cos(release * 13);
      if (release > .65) { pv.scale.copy(z.s0); U.sq = null; }
      else pv.scale.copy(z.s0).multiplyScalar(1 - .09 * impact);
    }
    if (U.dz) { const d = U.dz, k = (now - d.t0) / 1000; d.g.visible = k < d.secs; d.g.children.forEach((s, i) => { const a = k * 6 + i * 2.09; s.position.set(Math.cos(a) * .38, Math.sin(k * 9 + i) * .05, Math.sin(a) * .38); });
      if (k >= d.secs) { d.g.parent && d.g.parent.remove(d.g); d.g.children.forEach(s => s.material.dispose()); U.dz = null; } }
    if (!U.sq && !U.dz) LIVE.delete(o); }
  if (LIVE.size) raf = requestAnimationFrame(loop); };
const wake = (o) => { LIVE.add(o); if (!raf) raf = requestAnimationFrame(loop); };
const pvOf = (o) => o.children.find(c => c.isGroup) || o;
let starT = null; const starTex = () => starT || (starT = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.translate(32, 32); g.fillStyle = '#ffd93a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; })());
// A.squash(personaje, duración): respuesta uniforme al golpe, sin aplastar la cara, manos ni pies
A.squash = (o, hold = .7) => { if (!o) return; const U = o.userData, pv = pvOf(o); if (!U.sqPv) { U.sqPv = pv; U.sqS0 = pv.scale.clone(); } U.sq = { t0: performance.now(), hold, s0: U.sqS0 }; wake(o); };
// A.dizzy(personaje, segundos): estrellitas girando sobre la cabeza y tambaleo (el castigo de tiempo)
A.dizzy = (o, secs = 2) => { if (!o) return; const TH = T(), U = o.userData; if (!U.sqPv) { U.sqPv = pvOf(o); U.sqS0 = U.sqPv.scale.clone(); }
  if (!U.dz) { const g = new TH.Group(); for (let k = 0; k < 3; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false })); s.scale.setScalar(.3); g.add(s); } g.position.y = (U.h || 1.3) * 1.12; o.add(g); U.dz = { g, t0: 0, secs }; }
  U.dz.t0 = performance.now(); U.dz.secs = secs; U.act && U.act(U.has && U.has('dizzy') ? 'dizzy' : 'fall', secs); wake(o); };

// Mario 2026-12-18: «cuando el monje escribe el goshuin y celebra con las manos, los brazos le atraviesan la cabeza».
// Sus animaciones vienen de Meshy, hechas para un cuerpo normal; la cabeza del monje es enorme. A.clearHead(escena, clips)
// revisa cada cuadro de los brazos y, si el codo, la muñeca o la mano entran en la cabeza, abre el brazo hacia afuera (lejos
// de la cabeza) lo justo para que pase por fuera. Se hace una vez al cargar: la animación ya queda corregida.
A.clearHead = (root, clips) => { const TH = T(), B = {}; root.traverse(o => { if (o.isBone) B[o.name] = o; }); const HB = B.Head; if (!HB || !B.LeftArm || !B.RightArm) return 0;
  root.updateMatrixWorld(true); let sk = null; root.traverse(o => { if (!sk && o.isSkinnedMesh) sk = o; }); if (!sk) return 0;
  // cabeza = vértices pegados (casi) solo al hueso Head; su centro se guarda en el espacio del hueso (gira con él)
  const hi = sk.skeleton.bones.indexOf(HB), si = sk.geometry.attributes.skinIndex, sw = sk.geometry.attributes.skinWeight, v = new TH.Vector3(), bx = new TH.Box3();
  for (let i = 0; i < si.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (si.getComponent(i, c) === hi) w += sw.getComponent(i, c); if (w > .9) { sk.getVertexPosition(i, v); bx.expandByPoint(v.applyMatrix4(sk.matrixWorld)); } }
  if (bx.isEmpty()) return 0; const sz = bx.getSize(new TH.Vector3()), C0 = HB.worldToLocal(bx.getCenter(new TH.Vector3())), R = (sz.y + sz.z) / 4; // las orejas no cuentan (x)
  const wp = (o) => o.getWorldPosition(new TH.Vector3()), arm = (sd) => ['Arm', 'ForeArm', 'Hand'].map(n => B[sd + n]);
  const thick = .5 * wp(B.LeftForeArm).distanceTo(wp(B.LeftHand)) * .75; // grosor de manga y mano (con un poco de aire)
  const keep = Object.values(B).map(b => [b, b.position.clone(), b.quaternion.clone(), b.scale.clone()]), mx = new TH.AnimationMixer(root); let fixed = 0; const Q = new TH.Quaternion(), PQ = new TH.Quaternion(), ax = new TH.Vector3();
  for (const clip of clips) for (const sd of ['Left', 'Right']) { const [ua, fa, hd] = arm(sd); const tr = clip.tracks.find(t => t.name === ua.name + '.quaternion'); if (!tr) continue;
    const a = mx.clipAction(clip); const out = tr.values.slice(), ang = [];
    for (let k = 0; k < tr.times.length; k++) { mx.stopAllAction(); a.reset(); a.play(); mx.setTime(Math.min(tr.times[k], clip.duration - 1e-4)); root.updateMatrixWorld(true);
      const c = HB.localToWorld(C0.clone()), s = wp(ua), hl = wp(hd).sub(wp(fa)); // punta de los dedos ≈ muñeca + 60 % del antebrazo
      const pts = () => { const e = wp(fa), w = wp(hd); return [e, e.clone().lerp(w, .5), w, w.clone().add(hl.clone().multiplyScalar(.6))]; };
      const pen = () => Math.max(...pts().map(p => R + thick - p.distanceTo(c))); let d = pen(), t = 0;
      if (d > 0) { const hnd = wp(hd); ax.copy(c).sub(s).cross(hnd.sub(s)).normalize(); if (ax.lengthSq() < .5) ax.set(0, 0, 1);
        ua.parent.getWorldQuaternion(PQ); const W0 = PQ.clone().multiply(ua.quaternion);
        while (d > 0 && t < 75) { t += 2.5; Q.setFromAxisAngle(ax, t * Math.PI / 180).multiply(W0); ua.quaternion.copy(PQ.clone().invert().multiply(Q)); ua.updateMatrixWorld(true); d = pen(); }
        ua.quaternion.toArray(out, k * 4); fixed++; } ang.push(t); }
    // suaviza: sin saltos entre cuadros (el brazo se abre y se cierra con calma)
    if (ang.some(x => x)) { const base = tr.values; const sm = ang.map((x, k) => Math.max(...ang.slice(Math.max(0, k - 3), k + 4).map((y, j) => y * (1 - Math.abs(j + Math.max(0, k - 3) - k) * .2))));
      for (let k = 0; k < ang.length; k++) { if (sm[k] <= ang[k] || sm[k] === 0) continue; mx.stopAllAction(); a.reset(); a.play(); mx.setTime(Math.min(tr.times[k], clip.duration - 1e-4)); root.updateMatrixWorld(true);
        const c = HB.localToWorld(C0.clone()), s = wp(ua); ax.copy(c).sub(s).cross(wp(hd).sub(s)).normalize(); if (ax.lengthSq() < .5) ax.set(0, 0, 1);
        ua.parent.getWorldQuaternion(PQ); Q.setFromAxisAngle(ax, sm[k] * Math.PI / 180).multiply(PQ.clone().multiply(ua.quaternion)); PQ.invert().multiply(Q).toArray(out, k * 4); } }
    tr.values = out; }
  mx.stopAllAction(); mx.uncacheRoot(root); keep.forEach(([b, p, q, s]) => { b.position.copy(p); b.quaternion.copy(q); b.scale.copy(s); }); root.updateMatrixWorld(true); return fixed; };
A.apply = async (gl, k) => { if (!A.on || !gl || !gl.animations.length) return false;
  const any = gl.animations[0], qt = any.tracks.find(t => /quaternion$/.test(t.name)), vt = any.tracks.find(t => /position$/.test(t.name)); if (!qt || !vt) return false;
  if (A.skip.includes(k)) {
    if (k === 'monje' || k === 'buda') {
      const cache = A._victorias || (A._victorias = new Map());
      if (!cache.has(k)) cache.set(k, Object.values(procs(gl.scene, { QT: qt.constructor, VT: vt.constructor, Clip: any.constructor }, 30, true, k)));
      const propias = cache.get(k); gl.animations = gl.animations.filter(c => !propias.some(p => p.name === c.name)).concat(propias);
    }
    return false;
  }
  // Rapidez (2026-12-19): las animaciones adaptadas a cada personaje salen iguales siempre; se adaptan una vez y se reusan
  const MK = k + '|' + gl.animations.map(c => c.name).join(), RM = A._memo || (A._memo = new Map()), hit = RM.get(MK);
  if (hit) { gl.animations = gl.animations.filter(c => !hit[c.name]).concat(Object.values(hit)); gl.cc0 = true; return true; }
  const R = {}; for (const n of [1, 2]) { const src = await A.load(n); if (!src) continue; const want = Object.entries(A.MAP).filter(([nm, v]) => v[0] === n && !(v[2] && v[2].keep && gl.animations.some(c => c.name === nm)));
    try { Object.assign(R, convert(src, BONES[n], want, gl.scene, { QT: qt.constructor, VT: vt.constructor, Clip: any.constructor }) || {}); } catch (e) { console.warn('FZ_ANIM', e); } }
  if (R.idle) try { Object.assign(R, procs(gl.scene, { QT: qt.constructor, VT: vt.constructor, Clip: any.constructor }, 30, false, k)); } catch (e) { console.warn('FZ_ANIM proc', e); }
  if (!R.idle) return false; RM.set(MK, Object.assign({}, R)); gl.animations = gl.animations.filter(c => !R[c.name]).concat(Object.values(R)); gl.cc0 = true; console.log('FZ_ANIM ok', k, Object.keys(R).join()); return true; };
// Medir el apoyo en la malla real. En las patas cortas el hueso del tobillo
// puede quedar por debajo de la baldosa aunque el clip esté bien sincronizado.
// Se guarda únicamente la huella en reposo, nunca una malla por fotograma.
const huellas = new Map();
A.apoyo = (g, pivote, actos, h, id, plantar) => {
  if (!A.on || localStorage.kFzApoyo === '0' || !actos.idle) return;
  const TH = window.THREE, p = new TH.Vector3(), inv = new TH.Matrix4();
  const huella = [], cadena = new Set();
  let indice = 0;
  g.updateMatrixWorld(true);
  g.traverse(m => {
    if (!m.isSkinnedMesh) return;
    const { position, skinIndex, skinWeight } = m.geometry.attributes;
    if (!position || !skinIndex || !skinWeight) return;
    const clave = id + '|' + indice++ + '|' + position.count;
    let indices = huellas.get(clave);
    if (!indices) {
      const celdas = new Map();
      // En una pezuña o una garra corta el extremo que apoya al correr
      // puede compartir celda con la almohadilla que apoya al estar quieto.
      const paso = /^(inoshishi|komaa|komaun)$/.test(id) ? 32 : 18;
      // Guardar sólo índices, nunca los huesos de la primera copia. La
      // planta, los dedos y la sandalia pueden ocupar la misma celda.
      for (let i = 0; i < position.count; i++) {
        m.applyBoneTransform(i, p.fromBufferAttribute(position, i));
        p.applyMatrix4(m.matrixWorld);
        if (p.y > h * .1) continue;
        const col = Math.round(p.x * paso / h), fila = Math.round(p.z * paso / h);
        const n = (col * 128 + fila) * 128 + skinIndex.getX(i);
        const actual = celdas.get(n);
        if (!actual || p.y < actual.y) celdas.set(n, { i, y: p.y });
      }
      indices = Array.from(celdas.values(), c => c.i);
      huellas.set(clave, indices);
    }
    for (const i of indices) {
      const partes = [];
      for (let k = 0; k < 4; k++) {
        const w = skinWeight.getComponent(i, k);
        if (!w) continue;
        const j = skinIndex.getComponent(i, k), b = m.skeleton.bones[j];
        p.fromBufferAttribute(position, i).applyMatrix4(m.bindMatrix).applyMatrix4(m.skeleton.boneInverses[j]);
        partes.push({ b, w, x: p.x * w, y: p.y * w, z: p.z * w });
        for (let n = b; n && n !== g; n = n.parent) cadena.add(n);
      }
      if (partes.length) huella.push(partes);
    }
  });
  if (!huella.length && !plantar) return;
  // En las sandalias de Tengu y Zumian la huella no siempre está ligada
  // a los dos tobillos. Actualizar esas dos cadenas aunque el vértice más
  // bajo lo mueva otro hueso.
  if (plantar) g.traverse(b => {
    if (b.isBone && /^(Left|Right)Foot$/.test(b.name)) {
      for (let n = b; n && n !== g; n = n.parent) cadena.add(n);
    }
  });
  const orden = [];
  g.traverse(n => { if (cadena.has(n)) orden.push(n); });
  let altura = 0;
  return (dt, activos) => {
    let peso = 0, carrera = 0, victoria = 0, salto = 0;
    for (const a of activos) {
      if (a === actos.run) carrera = a.getEffectiveWeight();
      else if (a === actos.walk || a === actos.idle) peso += a.getEffectiveWeight();
      else if (a === actos.triunfoL || a === actos.triunfoR || a === actos.orgullo) {
        const w = a.getEffectiveWeight();
        victoria += w;
        if (a !== actos.orgullo) salto += w * vuelo(a.time, perfilVictoria(id)[2]) * h;
      }
    }
    // Sin desplazar el centro lógico del jugador ni interferir con un salto.
    if (g.userData.ride || peso + carrera + victoria < .001 || !dt) { pivote.position.y = altura = 0; return; }
    pivote.position.y = 0;
    g.updateWorldMatrix(true, false);
    if (!g.matrixWorld.determinant()) { altura = 0; return; }
    inv.copy(g.matrixWorld).invert();
    for (const n of orden) n.updateWorldMatrix(false, false);
    const plano = plantar?.(dt, inv);
    const f = inv.elements;
    // Proyectar las muestras de las dos plantas sobre el plano del
    // recorrido. Sólo cambia esta fila de la matriz, no el coste por vértice.
    const sx=plano?.x || 0, sz=plano?.z || 0;
    const xx=f[1]-sx*f[0]-sz*f[2], yy=f[5]-sx*f[4]-sz*f[6];
    const zz=f[9]-sx*f[8]-sz*f[10], tt=f[13]-sx*f[12]-sz*f[14]-(plano?.ajuste || 0);
    let suelo = Infinity;
    // Sólo la componente vertical de skinning, en coordenadas de la ficha.
    for (const muestra of huella) {
      let y = 0;
      for (const { b, w, x, y: py, z } of muestra) {
        const e = b.matrixWorld.elements;
        y += xx * (e[0]*x + e[4]*py + e[8]*z + e[12]*w)
          + yy * (e[1]*x + e[5]*py + e[9]*z + e[13]*w)
          + zz * (e[2]*x + e[6]*py + e[10]*z + e[14]*w) + tt*w;
      }
      suelo = Math.min(suelo, y);
    }
    if (!Number.isFinite(suelo)) return;
    const correccion = Math.min(h * .22, Math.max(-h * .05, -suelo));
    // Durante la celebración separar el descenso real de las plantas de la
    // parábola del salto. Así ni la túnica ni las patitas cortan la baldosa.
    const apoyoVictoria = Math.max(-h * .24, Math.min(h * .22, -suelo));
    const piso = (g.userData.alzaCasilla || 0) * Math.min(1, peso + carrera + victoria);
    const meta = piso + peso * correccion + carrera * Math.max(0, correccion) + victoria * apoyoVictoria + salto;
    altura += (meta - altura) * (1 - Math.exp(-dt * 52));
    // En el apoyo prima el contacto. La salida puede conservar inercia.
    pivote.position.y = altura = Math.max(meta - h * .002, altura);
  };
};
// Caída del hombro, recogida del codo y duración de la respiración.
// Las unidades son radianes y segundos. Las mangas largas y las alas
// llevan menos recorrido que las patas cortas.
const porte = {
  neko: [.23, .11, 3.5], kitsune: [.07, .05, 3.9], inoshishi: [.14, .12, 2.8],
  komaa: [.18, .12, 3.6], komaun: [.16, .09, 4.2], ryu: [.20, .15, 4.6],
  grulla: [.045, .04, 5.4], fenix: [.055, .05, 3.2], tengu: [.10, .08, 3.8],
  kappa: [.20, .18, 3.1], kodama: [.115, .09, 4.8], raijin: [.095, .13, 3.0],
  zumian: [.11, .14, 4.3], geisha: [.038, .07, 4.9], samurai: [.06, .08, 3.7],
  monje: [.03, .04, 5.7], buda: [.05, .035, 6.3], mono: [.036, .065, 2.7],
  shafu: [.063, .08, 3.3], yukata: [.042, .055, 4.4], abuelo: [.034, .06, 5.2]
};
// Al esperar el dado, el brazo dominante se abre primero. El otro
// equilibra la pose. Grados de hombro, codo y proporción del brazo libre.
// Las alas abren en pareja. La manga y el abanico necesitan menos arco.
const tirada = {
  neko: [38, 25, .31], kitsune: [36, 20, .40], inoshishi: [26, 21, .79],
  komaa: [26, 24, .72], komaun: [33, 23, .50], ryu: [29, 22, .72],
  grulla: [24, 6, .92], fenix: [25, 8, .94], tengu: [25, 10, .43],
  kappa: [29, 24, .33], kodama: [49, 10, .43], raijin: [36, 27, .58],
  zumian: [18, 25, .85], geisha: [13, 12, .36], samurai: [31, 20, .43],
  monje: [6, 6, .9], buda: [8, 6, .9]
};
// Respuesta al último acento de la jugada. Primero busca con la vista,
// después toma aire y por último se lo cuenta al vecino. Cada intérprete
// usa sólo el alcance ya calibrado para sus mangas, patas o alas.
// Parámetros de la pose en grados y fracciones del alcance del dado.
//                        giro, barbilla, ladeo, brazo, libre, codo, eco, ceja
const matices = {
  neko(p,a,b,c) { // Atrapa a dos tiempos. La pata se queda un instante en alto.
    p(9*a-6*b,7*a-8*b+4*c,-10*b+7*c,.90*a+.81*c,.14*b,.96*b+.34*c,.11*c,.55*b);
  },
  kitsune(p,a,b,c) { // Examina, vuelve a mirar y finge indiferencia.
    p(-13*a+8*c,-7*b+7*c,9*b,.69*b,.04*a,.81*b,.13*c,.87*a);
  },
  komaa(p,a,b,c) { // Dos patas abiertas, luego un gesto de invitación.
    p(6*c,9*a-7*b,4*c,.92*a+.85*c,.90*a,.64*b,.34*b,.36*c);
  },
  komaun(p,a,b,c) { // La guardia cerrada acaba con una venia breve.
    p(-6*a,-11*b+5*c,-5*a,.51*a,.32*b,.89*a,.94*a,.92*b);
  },
  inoshishi(p,a,b,c) { // Dos resoplidos, el último con el hocico en alto.
    p(-4*b,-9*a+10*b-5*c,4*c,.70*a+.52*c,.73*a+.50*c,.53*b,.52*b,.85*a+.43*c);
  },
  kappa(p,a,b,c) { // Salva el equilibrio del plato con la otra pata.
    p(10*a-8*c,5*b,-12*a+10*b-6*c,.88*a+.51*c,.90*b,.32*b,.74*c,.50*c);
  },
  ryu(p,a,b,c) { // Retiene el aliento, lo suelta abriendo las dos alas.
    p(-7*a,11*b-8*c,5*b,.84*b,.94*b,.62*a,.70*a,.63*a);
  },
  grulla(p,a,b,c) { // Una reverencia de origami que despliega primero un ala.
    p(9*a-4*c,-12*b+3*c,7*a,.95*a,.90*b,.18*c,.33*c,.28*b);
  },
  fenix(p,a,b,c) { // Abanica hacia arriba y recoge las alas a la vez.
    p(-7*b,9*a-5*b+8*c,7*c,.95*a+.85*c,.96*a+.80*c,.52*b,.50*b,.39*a);
  },
  tengu(p,a,b,c) { // Mira de medio lado y esconde el pico tras el abanico.
    p(-15*b+6*c,7*a-8*b,-7*c,.95*b,.14*a,.84*b,.31*a,.98*b);
  },
  kodama(p,a,b,c) { // Sigue una hoja, pierde el rastro y vuelve a encontrarla.
    p(11*a-13*b+6*c,12*a-8*b+8*c,11*a-11*c,.62*b,.72*c,.26*b,.56*c,.42*b);
  },
  raijin(p,a,b,c) { // Redoble izquierda, derecha y remate.
    p(-6*a+7*b,6*a-6*b+7*c,-7*a+8*b,.75*a+.91*c,.81*b,.8*b,.86*c,.76*b);
  },
  zumian(p,a,b,c) { // Guardia baja, recoge ambos puños y planta el pecho.
    p(0,-12*a+8*c,0,.83*b,.83*b,.90*a+.63*c,.90*a+.63*c,.94*a);
  },
  geisha(p,a,b,c) { // Vuelve la cara tras la manga, muestra el perfil y asiente.
    p(-11*b+6*c,-8*c,9*b,.70*b,.27*a,.57*b,.25*c,.58*a);
  },
  samurai(p,a,b,c) { // Pulso en la empuñadura, mirada al frente.
    p(-8*a,-9*b+7*c,2*c,.35*b,.11*c,.81*a,.06*b,.95*b);
  },
  monje(p,a,b,c) { // Acerca las manos, venia y exhalación.
    p(0,-12*b+4*c,3*c,.65*a,.65*a,.9*b,.9*b,0);
  },
  buda(p,a,b,c) { // Conserva la mano elevada, ofrece la palma contraria.
    p(6*a,9*b-6*c,-6*a,.9*b,.48*c,.41*b,.57*c,0);
  },
  hakuryu(p,a,b,c) { // Frena el hocico y la onda pasa a los bigotes.
    p(-12*a+11*c,11*b-9*c,0,0,0,0,0,.58*a);
  }
};
// Un mismo pulso enlaza los ojos, la cabeza, el brazo conductor y su eco.
// Reutiliza la lateralidad de los festejos y los topes de la tirada. La
// respuesta es local a la ficha, incluso en repartos a varios jugadores.
A.recibir = id => {
  const dragon = id === 'hakuryu', limites = tirada[id];
  if ((!limites && !dragon) || localStorage.kFzFirmas === '0') return null;
  // Hakuryū guía el giro con el hocico. El cuello no admite ladeo lateral.
  const [estilo, mano, , ladeo, demora] = dragon ? ['vuelo', -1, 0, 0, .10] : perfilVictoria(id);
  const ala = estilo === 'vuelo', palma = estilo === 'fuerza', inclina = estilo === 'reverencia';
  const pata = estilo === 'patita', guarda = estilo === 'guardia';
  const r = {};
  const firma=matices[id], ocupado=apoyosSuaves[id]?.[3];
  // Cada receptor conserva su propio estado. Se reutiliza en cada cuadro.
  let escala=0, actitud=0;
  const marcar=(giro,alto,lado,brazo,otro,codo,eco,ceja)=>{
    r.giro=.56*r.giro+giro*DEG*escala;
    r.alto=.60*r.alto+alto*DEG*escala;
    r.lado=.48*r.lado+lado*DEG*escala;
    r.vistaX=giro*DEG*escala*.54;
    r.vistaY=alto*DEG*escala*.57;
    r.decision=ceja*actitud;
    if(limites) {
      r.brazo=.39*r.brazo+brazo*limites[0]*DEG*escala;
      r.libre=.39*r.libre+otro*limites[0]*DEG*escala;
      r.codo=.46*r.codo+codo*limites[1]*DEG*escala;
      r.otro=.46*r.otro+eco*limites[1]*DEG*escala;
    }
  };
  const sube = (t, a, b) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x*x*(3 - 2*x);
  };
  // El tiempo procede del premio, nunca del número de cuadros. Si el
  // peón aterriza tarde entra en la fase que corresponda sin reiniciarla.
  return (tipo, t, propio, peso, vecino=0) => {
    if (!Number.isFinite(t) || t <= 0 || t >= 1 || !peso) return null;
    const pierde = tipo === 'pierde', objeto = tipo === 'objeto', sello = tipo === 'sello';
    const ve = sube(t,0,.12) - sube(t,.16,.33);
    const alza = sube(t,.10,.32) - sube(t,.41,.74);
    const recoge = sube(t,.29,.53) - sube(t,.64,.91);
    const afirma = sube(t,.48,.67) - sube(t,.70,.93);
    const eco = t - demora * (sello ? .58 : .88);
    const segundo = sube(eco,.10,.35) - sube(eco,.40,.79);
    // Un testigo acompaña con un gesto pequeño. No celebra una pérdida.
    const fuerza = propio ? 1 : peso * .24;
    const signo = mano * fuerza;
    r.propio = propio;
    r.fase = t;
    r.sorpresa = ve;
    r.sonrisa = pierde ? 0 : sube(t,.13,.36) - sube(t,.73,1);
    r.risa = pierde || objeto || inclina ? 0 : (sello ? .91 : .67) * recoge;
    r.boca = pierde ? .19 * ve : .16*ve + (objeto ? .09 : .29)*alza + (sello ? .12*afirma : 0);
    r.pena = pierde ? sube(t,.11,.34) - sube(t,.66,.98) : 0;
    // La moneda abre la guardia y cae en las manos. El objeto se examina
    // de lado. Ante el sello hay una reverencia antes de abrir los brazos.
    let abre, libre, flexiona;
    if (pierde) {
      abre = .43*ve - .23*recoge;
      libre = .33*ve - .19*recoge;
      flexiona = .33*ve - .16*recoge;
      r.alto = fuerza * (.09*ve - .13*recoge);
      r.giro = signo * (.075*alza - .065*afirma);
    } else {
      abre = (sello ? 1 : objeto ? .70 : .85)*alza + (pata || sello ? .41 : .18)*afirma;
      libre = segundo * (objeto ? .35 : sello || ala || palma ? .95 : limites?.[2] || .5);
      flexiona = (guarda || palma || objeto ? .94 : .74)*recoge + .24*alza;
      r.alto = fuerza * ((sello || inclina ? -.14 : -.055)*ve +
        (inclina ? -.09 : .055)*alza - (objeto ? .145 : .085)*afirma);
      r.giro = signo * (objeto ? .19*recoge : (pata ? .145 : .076)*alza);
    }
    r.lado = signo * ladeo * DEG * (pierde ? -.64*recoge : .62*segundo - .24*afirma);
    r.acento = fuerza * (abre - .38*afirma);
    if (limites) {
      r.brazo = fuerza * limites[0] * DEG * Math.min(1, abre);
      r.libre = fuerza * limites[0] * DEG * libre;
      r.codo = fuerza * limites[1] * DEG * Math.min(1, flexiona);
      r.otro = r.codo * (ala || palma || objeto ? .94 : limites[2]);
    }
    if(firma){
      r.mano=0;
      r.ofrece=0;
      // Tanto la ficha que recibe como la que observa actúan desde el
      // mismo reloj. Primero el impulso propio, luego la respuesta del otro.
      const d=demora*.44+(propio?0:.034);
      const a=sube(t,d,.18+d)-sube(t,.23+d,.45+d);
      const b=sube(t,.21+d,.43+d)-sube(t,.50+d,.73+d);
      const c=sube(t,.56+d,.74+d)-sube(t,.79+d,1);
      const mira=sube(t,.48,.65)-sube(t,.76,.96);
      const vuelve=sube(t,.59,.76)-sube(t,.81,1);
      const cercania=Math.abs(vecino);
      const ayuda=!propio && pierde && cercania>0;
      const escucha=propio ? 1 : peso*(.23+.12*cercania);
      escala=escucha*(pierde ? .36 : objeto ? .54 : .60);
      actitud=(propio ? 1 : .52)*(pierde ? .63 : objeto ? .26 : .14);
      firma(marcar,a,b,c);
      // Si la recompensa tiene interlocutor, los ojos llegan antes
      // que la cabeza. Al perder, el vecino ofrece apoyo sin festejar.
      r.giro+=vecino*(propio ? .155 : .038)*vuelve;
      r.vistaX+=vecino*(.15*mira-.053*vuelve);
      r.vistaY+=(pierde ? -.096 : .056)*b+.04*c;
      r.oreja=mano*(.53*a-.38*b)+vecino*.56*mira;
      r.carga=escucha*(.18*mano*(a-b)+.11*vecino*vuelve);
      r.flexion=propio ? .57*a+.43*c : 0;
      r.acento+=fuerza*(.19*a-.17*b+.20*c);
      r.parpado=(pierde && propio ? .98 : .34)*(sube(t,.27+d,.37+d)-sube(t,.43+d,.59+d));
      r.alto+=escucha*(pierde ? -.065*b+.063*c : .029*c);
      if(ayuda) {
        r.alto-=.067*b-.051*c;
        r.pena*=1-.65*c;
        r.parpado+=.25*c;
        r.decision*=.36;
        // Con las alas o las dos manos ocupadas basta el asentimiento.
        // Kappa saluda con la mano opuesta a la que sostiene el pepino.
        if(limites && ocupado!==2){
          r.mano=ocupado ? -ocupado : Math.sign(vecino);
          r.ofrece=vuelve*peso;
          r.brazo+=.43*limites[0]*DEG*r.ofrece;
          r.codo+=.45*limites[1]*DEG*r.ofrece;
        }
      }
    }
    return r;
  };
};
// Saludo al pasar el turno. La mano principal llama, la otra equilibra
// y el gesto de cabeza termina cuando los brazos ya empiezan a bajar.
// Cabeza y codos en grados. Los hombros respetan los límites de cada rig.
const relevos = {
  //                barbilla, ladeo, brazo principal, libre, codo, segundo codo
  neko:      (p,a,b,c) => p(6*a-10*b, 8*a, a+.45*c, .10*b, 23*a+8*c, 2*b),
  kitsune:   (p,a,b,c) => p(8*a-5*b, -8*b, .72*b, .35*a, 16*b, 7*a),
  komaa:     (p,a,b,c) => p(4*a-8*c, 5*b, a, .80*b, 19*a, 18*b),
  komaun:    (p,a,b,c) => p(-11*b, -4*b, .70*b, .20*c, 17*a, 7*c),
  inoshishi: (p,a,b,c) => p(-9*a-8*c, 2*b, .71*a+.6*c, .50*b, 15*b, 11*b),
  kappa:     (p,a,b,c) => p(7*b, 8*c-6*a, .95*a, .89*c, 15*a, 17*c),
  tengu:     (p,a,b,c) => p(-7*a+4*b, -5*b, b, .41*c, 8*b, 2*c),
  ryu:       (p,a,b,c) => p(8*a-7*c, -6*b, a, .82*b, 13*b, 10*c),
  grulla:    (p,a,b,c) => p(-9*b, 5*a, .98*b, .83*b, 3*b, 3*b),
  fenix:     (p,a,b,c) => p(7*b, -4*c, a+.63*c, .96*a+.5*c, 4*c, 4*c),
  raijin:    (p,a,b,c) => p(-6*a+5*b, 6*c, b, .21*a, 25*b, 16*a),
  kodama:    (p,a,b,c) => p(6*a-5*c, 10*b, .86*a+.62*c, .38*b, 8*a, 6*b),
  zumian:    (p,a,b,c) => p(-11*b+3*c, 0, .77*a, .74*a, 21*b, 21*b),
  geisha:    (p,a,b,c) => p(-10*b, 6*c, .85*a, .31*c, 9*a, 4*b),
  samurai:   (p,a,b,c) => p(-12*b, 0, .48*a, .13*c, 20*b, 3*a),
  monje:     (p,a,b,c) => p(-13*b, 2*b, .47*b, .47*b, 4*a, 4*a),
  buda:      (p,a,b,c) => p(-8*b, -5*a, .80*b, .14*a, 5*b, 2*b),
  hakuryu:   (p,a,b,c) => p(6*a-11*b, 0, a-.55*c, 0, 0, 0)
};
A.relevo = (id, ficha, vecino) => {
  const gesto = relevos[id];
  if (!gesto || localStorage.kFzFirmas === '0' || localStorage.kFzVida === '0') return;
  const limite = tirada[id]?.[0] || 0;
  // La pata más cercana al compañero responde primero. El abanico de
  // Geisha y la guardia de Samurái se conservan en su mano original.
  const dx = vecino.position.x - ficha.position.x, dz = vecino.position.z - ficha.position.z;
  const lado = dx * Math.cos(ficha.rotation.y) - dz * Math.sin(ficha.rotation.y);
  const r = { vecino, mano: id === 'geisha' || id === 'samurai' ? 0 : Math.sign(lado) };
  const ojos = o => o.position.y + (o.userData.h || 1.4) * (o.userData.flyer ? .95 : .68);
  const pendiente = (ojos(vecino) - ojos(ficha)) / Math.max(1, ficha.position.distanceTo(vecino.position));
  // Girar la palma hacia un compañero más bajo. Un viajero que se
  // acerca a mitad del saludo recibe un arco cada vez más recogido.
  // El propio personaje conserva la mano elegida hasta terminarlo.
  const libre = !/^(geisha|samurai|raijin|tengu|monje|grulla|fenix|hakuryu)$/.test(id);
  const ofrecer = libre && (id!=='kappa'||r.mano>0);
  const saluda = id==='neko'||id==='kodama' ? .118 : id==='zumian'||id==='buda' ? .065 : .09;
  const marcar = (alto, lado, brazo, libre, codo, otro) => {
    const mirada = r.foco * Math.max(-.12, Math.min(.12, pendiente));
    r.alto = Math.max(-.23, Math.min(.23, alto * DEG + mirada));
    r.lado = lado * DEG;
    r.brazo = Math.min(1, brazo) * limite * DEG;
    r.libre = libre * limite * DEG;
    r.codo = codo * DEG;
    r.otro = otro * DEG;
    // La oreja del lado del compañero se alza. En el dragón conduce el hocico.
    r.acento = id === 'hakuryu' ? brazo : r.sentido * (brazo - .36 * libre);
  };
  const pulso = t => t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI) ** 2;
  return (t, rumbo) => {
    r.sentido = Math.max(-1, Math.min(1, rumbo * 3));
    r.foco = t < .18 ? pulso(t/.36) : t > .64 ? pulso((1-t)/.72) : 1;
    r.giro = Math.max(-.39, Math.min(.39, rumbo)) * r.foco;
    r.cara = t < .09 || t > .85 ? null : t < .25 ? 'ilusion' : 'smile';
    // Durante el cambio de turno la expresión sigue el gesto del vecino.
    // No usar «encuentro», reservado al saludo en movimiento con piernas.
    r.relevo=t;
    gesto(marcar, pulso((t-.03)/.57), pulso((t-.18)/.68), pulso((t-.49)/.46));
    // El pie recoge el peso antes de girar la palma. El cuerpo sigue al
    // brazo desde la pelvis. La despedida cae sobre el apoyo contrario.
    const prepara=pulso((t-.008)/.32), apoya=pulso((t-.12)/.56);
    const venia=pulso((t-.29)/.48), suelta=pulso((t-.51)/.46);
    const guia=r.mano || r.sentido;
    r.carga=guia*(.65*apoya-.27*prepara-.32*suelta);
    r.flexion=.33*prepara+.54*venia+.14*suelta;
    r.pecho=.75*venia-.28*apoya-.16*suelta;
    r.palmas=r.palmaTurno=r.recogeCodo=0;
    if(ofrecer){
      const talla=(ficha.userData.h||1.4)+(vecino.userData.h||1.4);
      const separacion=ficha.position.distanceTo(vecino.position)/talla;
      const cerca=Math.max(0,Math.min(1,(.65-separacion)*3));
      const extiende=pulso((t-.12)/.62), recoge=pulso((t-.46)/.49);
      const altura=Math.max(-.35,Math.min(.35,(ojos(vecino)-ojos(ficha))/talla));
      r.presenta=saluda*((1-.59*cerca)*extiende-.37*recoge);
      r.codo+=saluda*(.45*cerca-.51*altura)*extiende;
      r.brazo*=1-.22*cerca;
      // El brazo se recoge al acercarse. La mano da una respuesta más
      // corta y tardía, sin alargar huesos ni abrir los dedos del modelo.
      const toque=pulso((t-.28)/.34), eco=pulso((t-.54)/.22);
      r.palmas=(.76-.34*cerca)*apoya-.18*suelta;
      r.palmaTurno=(.39+.32*cerca)*extiende+.29*toque-.33*eco;
      r.recogeCodo=(.07+.11*cerca)*toque-.044*eco;
    } else r.presenta=0;
    return r;
  };
};

const entradaDado = t => Math.sin(Math.min(1, Math.max(0, t * 3.8)) * Math.PI / 2) ** 2;
// Pequeñas acciones durante el silencio del turno. La mirada se adelanta,
// el brazo acompaña y el codo vuelve al reposo después del hombro. Dos
// pulsos permiten tanto un gesto sostenido como una respuesta a contratiempo.
// Ángulos en grados. No se escriben pistas de manos, pies ni escala.
const descansos = {
  //                  mira    alza izquierda/derecha    codos
  neko:      (p,a,b) => p( 22*a, -12*a,  9*b, 35*a+8*b,  3*b, 26*a,  0), // mira la patita
  kitsune:   (p,a,b) => p(-24*a+9*b, 5*b, -9*a,  2*b, 20*a,  1*b, 12*a), // escucha y se vuelve
  inoshishi: (p,a,b) => p(  5*b, 12*a+8*b, 0,  9*a,  9*a,  7*b,  7*b), // olfatea dos veces
  komaa:     (p,a,b) => p( 19*a,  9*b,  4*a, 22*a,  5*b, 18*a,  3*b),
  komaun:    (p,a,b) => p(-16*a, -9*b, -4*a,  5*a, 20*b,  3*a, 18*b),
  kappa:     (p,a,b) => p(-12*a+14*b, -4*a, 7*a-6*b, 23*b, 26*a, 19*b, 18*a), // boga
  ryu:       (p,a,b) => p( -9*a, 12*a-6*b, -4*b, 16*b, 19*a, 11*b, 15*a),
  grulla:    (p,a,b) => p( 22*a, -7*b,  8*a, 20*a, 14*b,  2*a,  4*b), // estira un ala
  fenix:     (p,a,b) => p( -5*b, 10*a,  4*b, 18*a+7*b, 18*a+7*b, 4*b, 4*b),
  tengu:     (p,a,b) => p(-13*a, -4*a, -5*b,  6*b, 16*a,  4*b,  8*a),
  kodama:    (p,a,b) => p( 11*a-9*b, 7*b, 12*a-8*b, 31*a, 15*b,  6*a, 5*b),
  raijin:    (p,a,b) => p( 13*a-11*b, -8*b, -4*a, 24*a, 24*b, 20*a, 20*b), // marca dos tiempos
  zumian:    (p,a,b) => p(  0, 5*a-13*b, 0, 17*a, 17*a, 16*b, 16*b), // afloja hombros y asiente
  geisha:    (p,a,b) => p(-16*a, -8*a, -6*b,  2*b, 12*a,  4*b, 11*a),
  samurai:   (p,a,b) => p(-19*a, -9*b,  0,  5*a, 22*a,  4*a, 16*b),
  monje:     (p,a,b) => p( -5*a, -8*a+4*b, -2*b,  5*a, 5*a,  4*b,  4*b),
  buda:      (p,a,b) => p(  6*b, 11*a-3*b, 3*b,  8*a,  8*a,  3*b,  3*b),
  mono:      (p,a,b) => p( 16*a-13*b, 5*a, 7*b, 12*a, 10*b,  7*a, 7*b),
  shafu:     (p,a,b) => p(-17*a, 6*b, 0, 6*a, 12*b, 6*a, 7*b),
  yukata:    (p,a,b) => p( 14*a, -5*b, 4*b, 9*a, 5*b, 5*a, 3*b),
  abuelo:    (p,a,b) => p( -8*a, -8*a-4*b, -3*a, 3*a, 4*b, 3*a, 4*b)
};
// Caída extra de cada hombro y flexión del codo, en grados. Las patas
// cortas de Komaun y el paraguas de Kappa necesitan distinto espacio.
// Al terminar la primera acción, alternar con otra más tranquila. El
// último valor expresa cuánto sonríe el personaje al resolver el gesto.
const pausas = {
  //          izq der codo  mirada, cuello, brazos y antebrazos
  neko:      [17,25, 7, (p,a,b) => p(-18*a,  7*a, -10*a+4*b,  3*b, 17*a,  5*b, 12*a), .86], // escucha, ladea la cabeza
  kitsune:   [11,14, 3, (p,a,b) => p( 17*a, -9*a,   7*b,     19*a,  3*b, 13*a,  1*b), .73], // comprueba una garra
  inoshishi: [ 8, 6, 4, (p,a,b) => p(-11*a, -8*a+7*b, 0,     13*b, 11*b,  6*a,  6*a), .62], // resopla
  komaa:     [ 7,10, 4, (p,a,b) => p(-14*a, -6*b,  -8*a,      2*a, 12*a,  5*b, 11*a), .72],
  komaun:    [18,20, 6, (p,a,b) => p( 13*a, 10*a,   6*b,     16*a, 16*b, 10*a,  9*b), .53],
  kappa:     [13, 7, 3, (p,a,b) => p(-10*a, -5*a,  -3*b,      5*b, 12*a,  2*b, 11*a), .79], // revisa el paraguas
  ryu:       [14,16, 5, (p,a,b) => p( 10*a, -3*a,   2*a,     18*a,  6*b, 10*a,  6*b), .82],
  grulla:    [ 5, 6, 1, (p,a,b) => p(-13*a,  9*a,  -4*a,     11*b, 14*a,  2*b,  2*a), .47],
  fenix:     [ 4, 5, 1, (p,a,b) => p( 14*a, -7*a,   8*b,     17*a,  6*b,  3*a,  0),   .57], // se mira el ala
  tengu:     [ 2, 2, 0, (p,a,b) => p( 11*a,  8*a,   0,       12*b, 10*b,  3*b,  3*b), .46],
  kodama:    [12,14, 3, (p,a,b) => p( -7*a, -9*a+8*b, -9*a,  12*b, 21*b,  5*b,  4*b), .95], // brota
  raijin:    [ 6, 8, 3, (p,a,b) => p( -9*a,  7*b,  -7*a,     13*a, 13*a, 11*b, 11*b), .78], // prepara los dos mazos
  zumian:    [ 9, 8, 4, (p,a,b) => p( 12*a, -7*a,   4*b,     19*a, 11*b, 10*a, 10*b), .70],
  geisha:    [ 0, 0, 0, (p,a,b) => p( 14*a,  4*a,   6*b,      8*a,  3*b,  5*a,  3*b), .60],
  samurai:   [ 0, 0, 0, (p,a,b) => p( 14*a, -8*b,   0,       13*a,  4*b,  9*a,  3*b), .34],
  monje:     [ 0, 0, 0, (p,a,b) => p(  4*b,  5*a,   2*b,      3*b,  3*b,  2*a,  2*a), .40],
  buda:      [ 8, 7, 2, (p,a,b) => p( -9*a, -7*b,  -4*a,      3*b, 11*a,  3*b,  7*a), .61],
  mono:      [ 0, 0, 0, (p,a,b) => p( -9*b, -8*a,  -6*b,     13*a, 13*a,  8*a,  8*a), .90],
  shafu:     [ 3, 5, 2, (p,a,b) => p( 13*a, -5*a,   3*b,     11*a,  7*b,  7*a,  5*b), .58],
  yukata:    [ 0, 0, 0, (p,a,b) => p(-10*a,  7*b,  -4*a,      4*b,  8*a,  2*b,  6*a), .65],
  abuelo:    [ 0, 0, 0, (p,a,b) => p(  9*a,  4*a,   3*b,      6*a,  2*b,  4*a,  2*b), .43]
};
const descanso = (id, periodo, ficha) => {
  const accion = descansos[id];
  if (!accion || localStorage.kFzFirmas === '0') return null;
  const pulso = x => x <= 0 || x >= 1 ? 0 : Math.sin(x*Math.PI) ** 2;
  const pose = { giro:0, alto:0, lado:0, izq:0, der:0, cizq:0, cder:0, acento:0 };
  let reloj = 0, mezcla = 0, lanzado = false, otra = true;
  const ritmo = .80 + periodo * .075, ciclo = 5.5 + periodo * .66;
  const [,,, segunda, sonrisa] = pausas[id];
  const marcar = (giro, alto, lado, izq, der, cizq, cder) => {
    // Las pupilas parten antes que la cabeza, que amortigua su llegada.
    pose.vistaX = giro * DEG * .58;
    pose.vistaY = alto * DEG * .64;
    pose.giro += (giro * DEG - pose.giro) * mezcla;
    pose.alto += (alto * DEG - pose.alto) * mezcla;
    pose.lado += (lado * DEG - pose.lado) * mezcla;
    pose.izq = izq * DEG; pose.der = der * DEG;
    pose.cizq = cizq * DEG; pose.cder = cder * DEG;
  };
  return (dt, libre) => {
    // En el tablero los vecinos no se mueven a coro. En la vitrina
    // termina primero la bienvenida. Cada acción deja unos segundos de calma.
    reloj = libre ? reloj + dt : 0;
    const inicio = ficha?.escaparate ? 2.65 : 1.45 + (periodo * 2.3) % 3.6;
    if (!lanzado && reloj < inicio) return null;
    const t = ((reloj - inicio) % ciclo) / ritmo;
    mezcla = 1 - Math.exp(-dt * (libre ? 13 : 18));
    const a = pulso(t / 1.24), b = pulso((t - .65) / .79);
    if (!lanzado && !a && !b) return null;
    // Las pausas cortas también alternan, aunque una tirada interrumpa
    // el gesto anterior. No consumir azar de la partida.
    if (!lanzado) otra = !otra;
    (otra ? segunda : accion)(marcar, a, b);
    pose.atencion = a * (otra ? .29 : .44);
    pose.sonrisa = b * sonrisa;
    pose.acento += (a - pose.acento) * mezcla;
    lanzado = !!(a || b || Math.max(Math.abs(pose.giro), Math.abs(pose.alto),
      Math.abs(pose.lado), pose.acento) > .0001);
    return pose;
  };
};
// Contrapeso al viajar. Las entradas vienen del tiempo de la casilla,
// nunca de la velocidad aparente de la cámara. Los brazos aprovechan el
// recorrido seguro del dado y la mano dominante de cada personaje.
A.viaje = id => {
  if (!A.on || (id !== 'hakuryu' && !tirada[id]) || localStorage.kFzVida === '0' ||
      localStorage.kFzFirmas === '0' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Al llegar, cada cuerpo devuelve el peso a las plantas a su manera.
  // Duración, cabeceo, apertura y recogida de brazos, ladeo y eco de ropa.
  const [tipo, mano, , , demora] = perfilVictoria(id);
  const [duracion, asiente, hombro, flexion, ladeo, eco] = ({
    patita:     [.46, .087, .42, .47, .071, .86],
    fuerza:     [.56, .142, .38, .74, .016, .49],
    guardia:    [.47, .105, .20, .60, .020, .37],
    saludo:     [.51, .080, .34, .37, .063, .76],
    vuelo:      [.65, .094, .49, .18, .039, .64],
    abanico:    [.62, .115, .28, .36, .048, .43],
    reverencia: [.70, .154, .14, .28, .012, .21]
  })[id === 'hakuryu' ? 'vuelo' : tipo];
  const ala = id === 'grulla' || id === 'fenix' || id === 'tengu';
  const peso = ({ monje:.50, buda:.52, geisha:.65, zumian:.86, inoshishi:1.12, kodama:1.08 })[id] || 1;
  const pose = { cuerpo:0, banco:0, giro:0, lado:0, alto:0, abre:0, codo:0, curva:0, aire:0, cara:null };
  const arco = t => t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 2;
  let edad = Infinity, tierra = false, llegada = false, carga = 0, salto = 0;
  let vel = 0, salida = 0, freno = 0, curva = 0, baja = 0, fase = 0;
  const paso = (v, empuje, parada, lado) => {
    edad = 0; llegada = tierra = false; carga = salto = baja = 0;
    vel = v; salida = empuje; freno = parada; curva = Math.tanh(lado * 2.5);
  };
  const montar = t => {
    paso(0,0,0,0);
    carga = arco(t * .77);
  };
  const subir = t => {
    paso(0,0,0,0);
    carga = arco(.77 + t);
    salto = arco(t * .81);
  };
  const bajar = t => {
    paso(0,0,0,0);
    baja = t;
  };
  // Solo la última casilla. Caminar no desencadena la caída de la nube.
  const plantar = () => { paso(0,0,0,0); llegada = true; };
  const apoyar = () => { plantar(); tierra = true; };
  const tick = dt => {
    if (edad >= 1.1) return null;
    edad += dt;
    // Si el jugador se detiene ante una bifurcación, esperar en equilibrio.
    // No predecir qué camino escogerá ni quedarse inclinado hacia la salida.
    const vivo = Math.exp(-18 * Math.max(0, edad - .065));
    const v = vel * vivo, g = curva * vivo, empuje = salida * vivo, parar = freno * vivo;
    const despega = salto * vivo, cae = baja * vivo;
    const golpe = tierra ? arco(edad / .23) : 0;
    const recupera = tierra ? arco((edad - .13) / .36) : 0;
    // Flexión, exhalación y cola de la manga. Al encadenar otra acción
    // se disuelven desde la pose actual con los mismos filtros que el paso.
    const t = llegada ? (edad - (tierra ? .08 : 0)) / duracion : -1;
    const apoya = arco(t / .57) * (tierra ? .42 : 1);
    const suelta = arco((t - .25) / .75);
    const cola = arco((t - .16 - demora) / .64);
    const recoge = carga * vivo + golpe;
    fase += dt * (3.8 + 1.4 * v);
    const vaiven = v * Math.sin(fase);
    const abrir = (ala ? .86 : .49) * v + .08 * vaiven + .29 * parar + .16 * Math.abs(g) +
      .81 * despega + .82 * cae + .28 * recupera + hombro * (apoya + .43 * suelta);
    const alza = Math.min(1, abrir);
    const cuerpo = peso * (.135 * v + .10 * empuje - .185 * parar + .205 * recoge -
      .088 * despega - .065 * cae - .047 * recupera + .68 * asiente * (apoya - .29 * suelta));
    const rapido = 1 - Math.exp(-dt * 19), lento = 1 - Math.exp(-dt * 11);
    pose.cuerpo += (cuerpo - pose.cuerpo) * rapido;
    pose.banco += (-peso * (.215 * g + .022 * vaiven + .47 * mano * ladeo * apoya) - pose.banco) * lento;
    pose.curva += (g - pose.curva) * rapido;
    pose.giro += (.295 * g - pose.giro) * rapido;
    pose.alto += (.51 * cuerpo + .132 * despega - .19 * cae - .225 * recoge +
      .072 * recupera - .086 * parar + asiente * (.58 * suelta - 1.23 * apoya) - pose.alto) * rapido;
    pose.lado += (-.54 * pose.banco + mano * ladeo * suelta - pose.lado) * lento;
    pose.abre += (alza - pose.abre) * rapido;
    pose.codo += (.62 * v + .62 * recoge + .33 * despega + flexion * cola - pose.codo) * lento;
    pose.aire += (vaiven + mano * eco * (cola - .48 * apoya) - pose.aire) * lento;
    pose.cara = llegada ? (t < .26 ? 'focus' : t < .94 ? 'smile' : null)
      : despega > .12 ? 'ilusion' : empuje > .38 || Math.abs(g) > .56 ? 'focus'
      : v > .25 || parar > .2 ? 'smile' : null;
    return pose;
  };
  const brazo = (lado, flexion) => {
    const guia = ala || lado === mano;
    // El brazo exterior se extiende al girar. El interior recoge el codo.
    const compensar = lado * pose.curva;
    return flexion ? pose.codo * (guia ? .91 : .47) + .27 * compensar
      : pose.abre * (guia ? 1 : .58) - .33 * compensar;
  };
  return { montar, subir, paso, bajar, apoyar, plantar, tick, brazo, pose };
};
// El jugador decide cuándo golpear. El actor sigue el cubo, busca al
// jugador un instante y vuelve a cargar el apoyo. El reloj es el mismo
// que el giro, sin consultar la cara del dado ni consumir azar.
// Duración, amplitud del ladeo, atención, peso, rebote y tipo de voz.
const rituales={
  neko:      [1.74,  .175,.78,.48,.56,'trino'],
  kitsune:   [1.87, -.148,.66,.34,.21,'trino'],
  komaa:     [1.60,  .092,.83,.69,.62,'salto'],
  komaun:    [2.01, -.096,.48,.48,.18,'grave'],
  kappa:     [1.81, -.166,.86,.53,.45,'salto'],
  inoshishi: [1.58,  .076,.57,.72,.88,'soplo'],
  ryu:       [2.15,  .125,.67,.52,.27,'soplo'],
  grulla:    [2.34, -.110,.44,.27,.11,'aire'],
  fenix:     [1.73,  .144,.87,.39,.53,'aire'],
  tengu:     [1.98, -.084,.54,.42,.31,'grave'],
  raijin:    [1.56, -.050,.75,.46,.74,'salto'],
  geisha:    [2.29,  .117,.59,.20,.20,'aire'],
  zumian:    [2.10,  .039,.71,.90,.47,'grave'],
  samurai:   [1.96, -.045,.40,.72,.15,'soplo'],
  monje:     [2.51,  .078,.35,.26,.13,'aire'],
  buda:      [2.62, -.054,.37,.27,.08,'grave'],
  kodama:    [1.90,  .188,.93,.45,.63,'trino'],
  hakuryu:   [2.38, -.116,.58,.32,.20,'soplo']
};
A.prepararDado=(id,lento,turno)=>{
  const datos=rituales[id];
  if (!datos || !A.on || localStorage.kFzVida==='0' || localStorage.kFzFirmas==='0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [ciclo,lado,fuerza,peso,eco,voz]=datos;
  const p={voz,encuentro:true};
  const onda=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a))**2;
  let tiempo=0,llamo=false,n=-1;
  return (dt,d,k,flex)=>{
    if (d!==n) {tiempo=0;n=d;}
    tiempo+=Math.max(0,Math.min(.08,dt));
    const sec=Math.max(0,tiempo-.65);
    const vuelta=Math.floor(sec/(ciclo+2.48)), t=(sec-vuelta*(ciclo+2.48))/ciclo;
    const inversa=(turno+vuelta+n)%2;
    const guia=inversa ? -1 : 1;
    // Las pupilas bajan antes que el hocico. En dado lento el jugador
    // está eligiendo un número y la mirada no abandona el cubo.
    const busca=onda(t,.05,.62)*(lento ? .16 : 1);
    const mira=onda(t,-.02,.47)*(lento ? .10 : 1);
    const junta=onda(t,.07,.54), soltar=onda(t,.36,.83), rebote=onda(t,.64,1)*eco;
    const atento=rampa(tiempo,0,.38);
    const osc=Math.sin(tiempo*2.8+fuerza*3)*atento;
    const balance=Math.sin(tiempo*3.25)*atento;
    p.llama=!llamo && !lento && !n && t>.25 && t<.42;
    if(p.llama) llamo=true;
    p.giro=.115*guia*busca+.085*k*atento+.021*osc;
    p.alto=-.44*busca+.034*soltar+.020*balance;
    p.lado=lado*guia*(junta-.62*soltar+.41*rebote+.153*osc);
    p.ojos=.126*k*atento+.094*mira*guia;
    p.vista=.127*atento-.25*mira;
    p.risa=fuerza*(.81*busca+.48*rebote);
    p.ceja=.82*soltar+.36*rebote;
    p.cierra=.36*onda(t,.38,.49)+.26*flex;
    p.pulso=fuerza*(busca+.7*rebote);
    p.levanta=.08*balance-.83*junta+.29*soltar+.21*rebote;
    p.segundo=.08*osc+.44*junta-.60*soltar+.39*rebote;
    p.pecho=peso*(.69*junta-.54*soltar+.52*rebote+.21*balance+.56*flex);
    p.palmas=fuerza*(.43*junta+.68*soltar+.28*rebote-.14*balance);
    p.flexion=peso*(.55*junta+.36*rebote+flex);
    p.carga=guia*peso*(.73*junta-.47*soltar+.31*rebote);
    p.acento=p.levanta*guia;
    return p;
  };
};

// Las pistas se aceleran al acortar el festejo. Leer su reloj real y
// sus pesos de mezcla también en la cara, la mano y el movimiento secundario.
const rampa = (t, a, b) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u*u*(3-2*u);
};
// Gestos al ver jugar a otra persona. El movimiento parte de los ojos (a),
// llega al pecho y a las manos (b), y tiene una respuesta más corta (c).
// Los ángulos son grados respecto de la postura normal. Las extremidades
// usan fracciones de la amplitud que ya admite cada modelo al tirar el dado.
//                        giro, alza, ladeo, hombros I/D, codos I/D, pecho
const costumbres = {
  neko(p,a,b,c) { // Caza al vuelo, recoge la pata y vuelve a probar.
    p(15*a-6*c,9*a-8*b,-11*b+7*c,.92*b+.63*c,.14*a,b+.68*c,.1*b,-3*b+2*c);
  },
  kitsune(p,a,b,c) { // Siente algo detrás de una oreja y acecha de lado.
    p(-17*a+13*c,-9*b+4*c,-12*a+6*c,.12*b,.7*a+.46*c,.1*c,.81*b,4*b);
  },
  inoshishi(p,a,b,c) { // Dos olfateos cortos y cuello hacia el viento.
    p(7*b,11*a-7*b+10*c,4*c,.47*a+.48*c,.34*a+.64*c,.6*b,.6*b,-3*a+3*b);
  },
  komaa(p,a,b,c) { // El guardián A adelanta una pata y se yergue.
    p(9*a,12*b-6*c,7*a,.9*b,.32*b,.72*a,.46*b,-4*b);
  },
  komaun(p,a,b,c) { // El guardián Un afirma el apoyo y cierra la guardia.
    p(-11*a,-11*b+3*c,-4*c,.33*a,.84*a,.8*b,.96*b,5*b);
  },
  kappa(p,a,b,c) { // Equilibra el agua del plato, primero a un lado.
    p(4*b,-7*a+3*c,9*a-10*b+5*c,.93*a+.5*c,.96*b,.63*b,.61*c,2*b);
  },
  ryu(p,a,b,c) { // Toma aire, contiene el soplo y lo deja escapar.
    p(-8*a+4*b,13*a-7*c,-4*b,.67*b,.84*b,.7*c,.7*c,-4*a+4*c);
  },
  grulla(p,a,b,c) { // Acicala un ala y después la estira.
    p(19*b,-11*a+5*c,-6*b,.98*b,.41*c,.44*b,.47*c,3*a-2*c);
  },
  fenix(p,a,b,c) { // Aleteo en dos tiempos, segundo más suave.
    p(-5*a,6*b+8*c,6*c,.92*a+.54*c,.95*a+.62*c,.65*b,.65*b,-4*b);
  },
  tengu(p,a,b,c) { // Escudriña el horizonte desde arriba.
    p(-17*a+12*c,8*b,-5*c,.12*b,.73*b,.13*b,.7*a,3*b);
  },
  kodama(p,a,b,c) { // Sigue una hoja que cambia de rumbo.
    p(13*a-15*b+4*c,11*b-3*c,12*a-10*b,.61*a,.89*b,.8*b,.84*c,-2*b);
  },
  raijin(p,a,b,c) { // Ensaya un redoble con final doble.
    p(8*a-8*b,5*a-8*b+5*c,-6*a+6*b,.82*a+.55*c,.87*b+.28*c,.73*b,.86*c,3*b);
  },
  zumian(p,a,b,c) { // Abre los brazos, baja el mentón y planta la guardia.
    p(0,6*a-13*b+3*c,0,.98*a+.54*c,.98*a+.54*c,.94*b,.94*b,6*b);
  },
  geisha(p,a,b,c) { // Inclina la cabeza tras el abanico y mira de reojo.
    p(-15*a+7*c,-7*b,9*b,.26*c,.91*b,.27*c,.88*b,2*b);
  },
  samurai(p,a,b,c) { // Comprueba la empuñadura y vuelve a vigilar.
    p(-15*a+5*c,-9*b+5*c,0,.11*b,.6*a,.21*b,.85*b,3*b);
  },
  monje(p,a,b,c) { // Respira a fondo antes de inclinarse.
    p(3*c,7*a-10*b,2*c,.42*a,.42*a,.92*b,.92*b,5*b-2*a);
  },
  buda(p,a,b,c) { // Mira al cielo y abre las palmas sin mover la base.
    p(7*a,12*b-6*c,6*a,.94*b,.94*b,.92*b,.92*b,-3*b+3*c);
  },
  hakuryu(p,a,b,c) { // Inspira de lado, levanta el hocico y exhala.
    p(-15*a+12*c,13*b-8*c,0,0,0,0,0,0);
  }
};
// Duración, retardo, intensidad de la sonrisa, concentración y párpados.
// El pico y el final son independientes del ritmo de refresco.
const cadencia = {
  neko:      [1.45,.31,.88,.24,.12], kitsune: [1.69,.45,.67,.62,.14],
  inoshishi: [1.32,.21,.49,.31,.42], komaa:   [1.55,.32,.93,.16,.08],
  komaun:    [1.92,.41,.34,.58,.25], kappa:   [1.68,.23,.8,.13,.06],
  ryu:       [1.91,.33,.78,.21,.5],  grulla:  [1.84,.35,.52,.15,.32],
  fenix:     [1.39,.28,.84,.26,.09], tengu:   [1.82,.24,.36,.65,.17],
  kodama:    [1.54,.35,.9,.12,.05],  raijin:  [1.31,.21,.8,.32,.26],
  zumian:    [1.72,.23,.55,.71,.24], geisha:  [1.95,.35,.72,.27,.34],
  samurai:   [1.61,.33,.29,.76,.14], monje:   [2.18,.26,.54,0,0],
  buda:      [2.12,.38,0,0,0],      hakuryu: [2.05,.31,.71,0,0]
};
A.testigo = id => {
  const gesto=costumbres[id], replica=matices[id];
  if (!gesto || localStorage.kFzFirmas==='0' || localStorage.kFzVida==='0' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [largo,retardo,risa,ceja,cierra]=cadencia[id];
  const hombro=(tirada[id]?.[0]||0)*DEG, codo=(tirada[id]?.[1]||0)*DEG;
  const p={giro:0,alto:0,lado:0,pecho:0,acento:0};
  let edad=0, turno=-1, ronda=-1, indice=0, demora=0, durante=0;
  let vigor=1, fuerza=0, mezcla=0, sigue=false, saldo=0, pose=0, repite=0;
  const arco=(t,a,b,c,d)=>rampa(t,a,b)-rampa(t,c,d);
  const marcar=(giro,alto,lado,izq,der,cizq,cder,pecho)=>{
    if (Math.abs(saldo)>=2) {
      alto=Math.max(-13,Math.min(13,alto*.57+pose*7));
      pecho=Math.max(-5.9,Math.min(5.9,pecho*.65-pose*2.4));
      lado=lado*.68+pose*3.4;
    }
    p.vistaX=giro*DEG*.67*fuerza;
    p.vistaY=alto*DEG*.79*fuerza;
    p.giro+=(giro*DEG*fuerza-p.giro)*mezcla;
    p.alto+=(alto*DEG*fuerza-p.alto)*mezcla;
    p.lado+=(lado*DEG*fuerza-p.lado)*mezcla;
    p.pecho+=(pecho*DEG*fuerza-p.pecho)*mezcla;
    p.izq=izq*hombro*fuerza; p.der=der*hombro*fuerza;
    p.cizq=cizq*codo*fuerza; p.cder=cder*codo*fuerza;
  };
  let recuerda=false, enfoque=0, elige=0;
  const segunda=(giro,alto,lado,brazo,libre,codo,otro,ceja)=>{
    // El lado del arma o del abanico permanece fijo aunque el jugador
    // esté a su derecha. Sólo se ofrecen las manos libres.
    const derecha=perfilVictoria(id)[1]<0;
    const x=recuerda ? .48 : .68;
    marcar(giro*x+enfoque*7,.78*alto,.81*lado,
      derecha ? libre : brazo, derecha ? brazo : libre, derecha ? otro : codo, derecha ? codo : otro,
      -alto*.26+lado*.11);
    p.ceja=.74*ceja;
  };
  return (dt,s,g,libre,giro=0)=>{
    // El mismo gesto no se reinicia en cada interrupción. Las miradas
    // compartidas y las recompensas tienen prioridad. Si lo interrumpen,
    // dejar reposar los brazos antes de probar la siguiente variante.
    const juega=s?.who!=null && s.who===s.cur && s.pl[s.cur]?.obj!==g;
    if(juega && (s.cur!==turno || s.round!==ronda)){
      turno=s.cur; ronda=s.round;
      indice=s.pl.findIndex(x=>x.obj===g);
      const diario=G.FZ_CARACTER?.leer(s,indice);
      saldo=diario?.saldo || 0;
      recuerda=!!(diario?.parejas?.[turno] || diario?.cruces?.[turno]);
      // Cambiar el primer ademán de ronda en ronda, también si la espera
      // anterior fue demasiado breve para llegar a su segunda mitad.
      elige=(ronda+turno+indice)%3;
      demora=retardo+.18*((indice+turno+2)%3);
      durante=largo;
      repite=0;vigor=1;
      edad=0;
    }
    const puede=juega && libre && indice>=0 && g.visible && !s.st.free &&
      !s.st.render2 && !s.st.dead && !window.kPause?.paused;
    if(!juega) turno=-1;
    if(puede) edad+=Math.min(.075,dt);
    else if(edad>demora){
      edad=0; demora=1.7+retardo;
    }
    if(edad>=demora+durante && puede){
      edad=0;
      demora=3.25+retardo+.28*((indice+turno)%4);
      repite=(repite+1)%3;
      vigor = repite===1 ? .71 : 1;
      durante=largo*(vigor===1?1:.84);
    }
    const t=puede && edad>demora ? (edad-demora)/durante : 0;
    if(!t && !sigue)return null;
    const a=arco(t,0,.19,.24,.53);
    const b=arco(t,.14,.43,.53,.79);
    const c=arco(t,.53,.69,.73,1);
    const mira=Math.min(1,Math.abs(giro)/.3);
    fuerza=vigor*(1-.34*mira);
    mezcla=1-Math.exp(-dt*(t?14:18));
    // Una pausa tras dos intentos fallidos empieza más recogida y
    // acaba tomando aire. El líder en racha enseña el pecho brevemente.
    pose=saldo>=2 ? b : saldo<=-2 ? -.94*a+.52*c : 0;
    const responde=replica && repite===(elige===1 || recuerda ? 0 : 1);
    if(responde) {
      enfoque=Math.tanh(giro*5)*(.66*a+.73*c);
      replica(segunda,a,b,c);
    } else gesto(marcar,a,b,c);
    // Después de un giro hacia el jugador limitar la torsión añadida.
    p.activo=t ? 1 : 0;
    p.atencion=.63*a+.22*c;
    p.ceja=responde?p.ceja:ceja*b;
    p.sonrisa=risa*arco(t,.32,.62,.74,.99);
    if(responde){
      p.vistaX+=.074*enfoque;
      p.sonrisa=Math.min(1,p.sonrisa+.26*(recuerda?a:c));
      p.atencion=Math.min(1,p.atencion+.38*c);
    }
    if(saldo>=2)p.sonrisa=Math.max(p.sonrisa,.94*risa*b);
    if(saldo<=-2){
      p.ceja=Math.min(.88,.68*p.ceja+.56*a);
      p.sonrisa*=c;
      p.atencion*=.58;
    }
    p.parpado=cierra*arco(t,.37,.46,.49,.61);
    p.boca=(id==='ryu' || id==='hakuryu' ? .49 : .23)*c+.13*a;
    // Una espera larga tiene tres tiempos. Tras la costumbre propia
    // busca una mirada en la mesa y luego respira antes de volver a jugar.
    if(repite){
      const fuera=arco(t,.01,.19,.26,.48),vuelve=arco(t,.39,.57,.64,.86);
      const lado=(indice+turno)%2?1:-1;
      if(repite===1){
        p.vistaX+=lado*(.14*fuera-.08*vuelve);
        p.vistaY+=.108*vuelve-.052*fuera;
        p.giro=Math.min(.315,Math.max(-.315,p.giro+mezcla*lado*(.11*b-.06*c)));
        p.parpado=Math.max(p.parpado,.71*arco(t,.26,.33,.35,.42));
        p.sonrisa=Math.min(1,p.sonrisa+.28*c);
      }else{
        p.pecho=Math.min(.1,Math.max(-.1,p.pecho+mezcla*(.024*a-.037*b)));
        p.alto=Math.min(.22,Math.max(-.22,p.alto+mezcla*(.084*b-.048*c)));
        p.vistaY+=.096*fuera-.072*vuelve;
        p.parpado=Math.max(p.parpado,.96*arco(t,.29,.4,.57,.74));
        p.boca=Math.max(p.boca,.31*b);
      }
    }
    p.acento+=(fuerza*(.82*a-.51*b+.75*c)-p.acento)*mezcla;
    sigue=!!t || Math.abs(p.giro)+Math.abs(p.alto)+Math.abs(p.lado)+
      Math.abs(p.acento)+Math.abs(p.pecho)>.0001;
    return sigue ? p : null;
  };
};

const acentuar = (p, t, w, lado, enTierra) => {
  const energia = w * (enTierra ? .55 : 1);
  const toma = energia * (rampa(t,0,.16) - rampa(t,.19,.33));
  const aire = energia * (rampa(t,.19,.44) - rampa(t,.59,.82));
  const cae = energia * (rampa(t,.69,.89) - rampa(t,.92,1.13));
  const eco = energia * (rampa(t,.94,1.13) - rampa(t,1.16,1.53));
  const guia = lado * (enTierra ? .35 : 1);
  p.toma += toma;
  p.aire += aire;
  p.cae += cae;
  p.eco += eco;
  p.mira += guia * (aire - .52 * eco);
  p.palma += guia * (aire - .64 * cae + .37 * eco);
  p.peso += energia * (rampa(t,0,.16) - rampa(t,1.27,1.58));
};
// Relajar el reposo sin retocar la pose original. Correcciones de hombro,
// codo y torsión de tronco en grados. La última columna marca el costado
// ocupado (ambos en las alas y en las herramientas a dos manos).
const apoyosSuaves = {
  neko:[32,27,3.1],kitsune:[11,16,3.7],inoshishi:[12,13,2.2],
  komaa:[18,15,2.8],komaun:[16,21,2.4],ryu:[13,15,3.2],
  kappa:[15,14,2.9,-1],kodama:[19,21,4],zumian:[8,16,2.1],
  grulla:[4,0,2,2],fenix:[4,0,3,2],tengu:[3,2,2,2],
  samurai:[0,0,2.1,2],geisha:[0,0,1.65,2],raijin:[0,0,2.45,2],
  monje:[2,3,1.2,2],buda:[2,2,1.6,2],
  mono:[9,13,4],shafu:[4,6,2.2],yukata:[3,6,2],abuelo:[2,3,1.5,2]
};
A.porte = (m, id, actos) => {
  const perfil = porte[id];
  if (!perfil || localStorage.kFzVida === '0' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const TH = window.THREE, q = new TH.Quaternion(), brazos = [];
  const [caida, codo, periodo] = perfil;
  const [hombroSuelto, pliegue, vaiven, ocupado] = apoyosSuaves[id];
  const vivo = localStorage.kFzDescanso !== '0';
  let apoyoSuave=0;
  let pecho;
  const pasoVivo = A.on && localStorage.kFzPaso !== '0';
  const limite = ({geisha:.025, samurai:.045, grulla:.037, fenix:.04, monje:.03, buda:.035,
    raijin:.05, tengu:.05, yukata:.03, shafu:.037, abuelo:.046})[id] || .115;
  const ficha = m.parent?.parent?.userData;
  const dado = tirada[id], [tipo, mano, altura, , demora] = perfilVictoria(id);
  const triunfo = pulsoActivo && actos.triunfoL ? {} : null;
  const torsion = (tipo === 'patita' ? .24 : tipo === 'saludo' ? .19 :
    tipo === 'vuelo' ? .10 : tipo === 'abanico' ? .035 : .14);
  const abanico = m.userData.fan, inicio = abanico?.quaternion.clone(), detalles = [];
  m.updateWorldMatrix(true, true);
  m.traverse(b => {
    // Utilizar sólo las piezas articuladas del modelo. No añadir canales
    // de deformación ni tocar los gestos de ojos o boca.
    if (b.morphTargetDictionary && localStorage.kFzInercia !== '0') {
      for (const nombre of ['earL', 'earR', 'cola', 'mangas', 'brote', 'hoja', 'penacho', 'moño', 'plumas']) {
        const i = b.morphTargetDictionary['cara_' + nombre];
        if (i != null) detalles.push({ b, nombre, i, previo: 0, final: 0 });
      }
    }
    // Tórax únicamente. No trasladar la pelvis ni modificar los apoyos.
    if (b.isBone && b.name==='Spine01') {
      const inv=b.parent.getWorldQuaternion(new TH.Quaternion()).invert();
      pecho={b,eje:new TH.Vector3(1,0,0).applyQuaternion(inv),
        frente:new TH.Vector3(0,0,1).applyQuaternion(inv),
        altura:new TH.Vector3(0,1,0).applyQuaternion(inv),
        antes:b.quaternion.clone(),despues:b.quaternion.clone(),activo:false};
    }
    if (!b.isBone || !/^(Left|Right)(ForeArm|Arm)$/.test(b.name)) return;
    // Ejes en reposo. La orientación del GLB cambia de un personaje a otro.
    const inv = b.parent.getWorldQuaternion(new TH.Quaternion()).invert();
    const lado = b.getWorldPosition(new TH.Vector3()).x > 0 ? 1 : -1;
    const eje = b.name.includes('Fore') ? new TH.Vector3(0, 1, 0) : new TH.Vector3(0, 0, 1);
    // Pronar desde el codo alrededor de la línea real codo-muñeca. Así
    // se orienta la palma como un conjunto, sin desplazar el agarre.
    const manoHueso = pasoVivo && b.children.find(o => o.isBone && /Hand$/.test(o.name));
    const ejePalma = manoHueso && manoHueso.position.lengthSq() > 1e-10 ? manoHueso.position.clone().normalize() : null;
    const ejeFrente=ejePalma ? new TH.Vector3(1,0,0).applyQuaternion(inv) : null;
    brazos.push({ b, lado, eje: eje.applyQuaternion(inv), ejePalma, ejeFrente, palma: 0, ofrece:0, antes: b.quaternion.clone(),
      despues: b.quaternion.clone(), flexion: b.name.includes('Fore'), giro: 0 });
  });
  const reposo = descanso(id, periodo, ficha);
  const postura = pausas[id];
  let espera = 0, gesto, acentoPremio = 0;
  let aplicado = false, tiempo = 0, compas = 0, abanicar = 0;
  const undo = () => {
    if (!aplicado) return;
    for (const pieza of brazos) {
      const { b, antes, despues } = pieza;
      if (b.quaternion.equals(despues)) b.quaternion.copy(antes);
    }
    for (const d of detalles) {
      const w = d.b.morphTargetInfluences;
      if (w[d.i] === d.final) w[d.i] = d.previo;
    }
    if (pecho?.activo) {
      if (pecho.b.quaternion.equals(pecho.despues)) pecho.b.quaternion.copy(pecho.antes);
      pecho.activo=false;
    }
    if (abanico) abanico.quaternion.copy(inicio);
    m.userData.pausaFiesta = null;
    m.userData.andarFiesta = null;
    if (triunfo) m.userData.triunfoFiesta = null;
    aplicado = false;
  };
  // Los dedos conservan su postura de agarre y nunca se escalan. La manga
  // acompaña al antebrazo con un leve retraso al cambiar de ritmo.
  // La mirada se adelanta a la curva y los codos siguen al apoyo. Un
  // estado por figura, compartido con la cara sin consultar otra vez el rig.
  const andar={peso:0,aliento:0,corre:0,frena:0,curva:0};
  const firme=id==='geisha'||id==='samurai'||id==='raijin';
  let pulmon=0,codoPrevio=0,ultimoPaso=0,rumbo,curvaVisual=0,frenoVisual=0;
  const reflejo={alto:0,giro:0,lado:0};
  // La figura dorada tiene la sonrisa esculpida. Expresa gratitud con
  // una reverencia a la recompensa y alza el rostro hacia los demás.
  const dorado=id==='buda' && localStorage.kFzFirmas!=='0';
  let venia=0,luz=0;
  const tick = (dt, activos, libre, recibe,pie,testigo) => {
    tiempo += dt;
    let pausa = 0, paso = 0, balance = 0, carrera=0;
    if (triunfo) {
      triunfo.toma = triunfo.aire = triunfo.cae = triunfo.eco = 0;
      triunfo.peso = triunfo.mira = triunfo.palma = 0;
    }
    for (const a of activos) {
      const w = a.getEffectiveWeight();
      if (a === actos.idle) pausa = w;
      else if (a === actos.walk || a === actos.run) {
        paso += w;
        if(a===actos.run)carrera+=w;
        balance += w * Math.sin(a.time * 2 * Math.PI / a.getClip().duration) * (a === actos.run ? 1 : .54);
      } else if (triunfo && !ficha?.post && !ficha?.ride &&
        (a === actos.triunfoL || a === actos.triunfoR || a === actos.orgullo)) {
        const lado = a === actos.orgullo ? mano : a === actos.triunfoL ? 1 : -1;
        acentuar(triunfo, a.time, w, lado, !altura || a === actos.orgullo);
      }
    }
    if (triunfo?.peso) m.userData.triunfoFiesta = triunfo;
    const fasePaso=pasoVivo && pie && Number.isFinite(pie.vaiven) ? .52*balance+.48*pie.vaiven : balance;
    compas += (fasePaso - compas) * (1 - Math.exp(-dt * 15));
    codoPrevio+=(compas-codoPrevio)*(1-Math.exp(-dt*21));
    const activo=pasoVivo && !ficha?.ride && !ficha?.post && !ficha?.viajeActivo;
    // Si el clip no tiene recorrido suficiente para medir los tobillos,
    // conservar la mirada en curva a partir del giro real del portador.
    const yaw=m.parent?.parent?.rotation?.y || 0;
    const delta=rumbo==null ? 0 : Math.sin(yaw-rumbo);
    rumbo=yaw;
    const gira=dt>0 && dt<.12 && Math.abs(delta)<.35 ? Math.tanh(delta/(dt*3.6))*paso : 0;
    curvaVisual+=(gira-curvaVisual)*(1-Math.exp(-dt*11));
    const soltar=dt>0 ? Math.max(0,Math.min(1,(ultimoPaso-paso)/dt*.14)) : 0;
    frenoVisual+=(soltar-frenoVisual)*(1-Math.exp(-dt*13));
    ultimoPaso=paso;
    const fin=Math.max(pie?.freno||0,frenoVisual);
    if (activo && (paso>.01 || fin>.015)) {
      pulmon+=dt*(11.2/periodo+1.22*carrera);
      andar.aliento=.5-.5*Math.cos(pulmon);
      andar.peso=Math.min(1,paso);
      andar.corre=carrera;
      andar.curva=Math.tanh(.79*(pie?.curva||0)+.97*curvaVisual);
      andar.frena=Math.min(1,fin);
      m.userData.andarFiesta=andar;
    } else {
      pulmon=0;m.userData.andarFiesta=null;
    }
    const fase = tiempo * Math.PI * 2 / periodo;
    // Durante el plano del dado, el jugador mira arriba, recoge los
    // brazos antes de saltar y al aterrizar vuelve a esperar el resultado.
    // Se mezcla sólo con el reposo para ceder al salto incluso si se
    // interrumpe enseguida. Una mala tirada hace caer los hombros.
    const mira = ficha?.gaze || 0;
    const listo = dado && mira > .5 && ficha.lean > 0;
    espera = listo ? espera + dt : 0;
    // Retrasar el segundo brazo según la personalidad. La respiración
    // continúa durante una espera larga sin repetir la preparación.
    const impulso = listo ? .91 + .13 * Math.sin(Math.PI * Math.min(1, espera * 1.55)) ** 2 : 0;
    const gestoDado=listo && ficha.compasDado;
    const primero = listo ? impulso * entradaDado(espera) * (gestoDado ? .79+.58*gestoDado.levanta : 1) : 0;
    const segundo = listo ? impulso * entradaDado(espera - demora) * (gestoDado ? dado[2]+.45*gestoDado.segundo : dado[2]) : 0;
    const baja = dado && mira < -.5;
    if (recibe || gestoDado || acentoPremio) {
      acentoPremio += (pausa * (recibe?.acento || gestoDado?.acento || 0) - acentoPremio) * (1 - Math.exp(-dt * 10));
      if (!recibe && !gestoDado && Math.abs(acentoPremio) < .0001) acentoPremio = 0;
    }
    // Recibir el pulso de la mirada del cuadro anterior. El cuello cede
    // a la cinemática, al salto y al vecino, sin pisar una pose de agarre.
    if(dorado){
      const premio=recibe?.propio && !recibe.encuentro && !mira ? recibe : null;
      const agradece=premio ? .14*(premio.sonrisa||0)-.085*(premio.sorpresa||0)+
        .156*(premio.pena||0) : 0;
      const festeja=triunfo ? .16*triunfo.aire-.09*triunfo.cae+.082*triunfo.eco : 0;
      venia+=(agradece*pausa-venia)*(1-Math.exp(-dt*11));
      luz+=(festeja-luz)*(1-Math.exp(-dt*13));
    }
    // El antebrazo recibe la sílaba tónica y la palma termina el gesto
    // al soltar el aire. Respetar siempre el contacto de dos manos, el
    // agarre de un accesorio y los clips con los brazos ocupados.
    const habla=pausa && !firme && !recibe && !triunfo?.peso && !listo && !baja &&
      !ficha?.post && !ficha?.ride && !ficha?.viajeActivo && !ficha?.frenteFiesta &&
      m.userData.fraseFiesta;
    const activoCara=m.userData.expresionFiesta;
    const reaccion=activoCara && !mira && !ficha?.post && !ficha?.ride &&
      !ficha?.frenteFiesta && !ficha?.viajeActivo && !recibe && pausa;
    const poseCara=reaccion && Math.abs(activoCara.alto)+Math.abs(activoCara.lado)+
      Math.abs(activoCara.giro)+Math.abs(activoCara.pata)>.003;
    const tranquilo = libre && !poseCara && !recibe && !ficha?.viajeActivo && Math.abs(mira) < .01;
    const escucha = testigo?.activo && !recibe && !ficha?.viajeActivo && !mira &&
      !ficha?.post && !ficha?.frenteFiesta && !ficha?.ride && pausa>.995;
    const descansa = reposo?.(dt, tranquilo && !testigo && pausa > .995);
    gesto = testigo || descansa;
    m.userData.pausaFiesta = testigo ? (escucha ? testigo : null) : tranquilo ? gesto : null;
    // Sobre una pierna, breve pausa y relevo hacia la otra. El hombro
    // llega primero. El codo y el borde de la mano terminan después.
    // Sólo la caja torácica gira sobre el apoyo, sin mover la ficha.
    const reposar=vivo && !recibe && !listo && !baja && !ficha?.viajeActivo &&
      !ficha?.ride && !ficha?.post && !ficha?.frenteFiesta && !ficha?.compasDado;
    const objetivo=reposar ? pausa*(testigo?.activo ? .31 : habla ? .60 : 1) : 0;
    apoyoSuave+=(objetivo-apoyoSuave)*(1-Math.exp(-dt*(objetivo>apoyoSuave?8:23)));
    const peso=reposar ? Math.min(pausa,apoyoSuave) : 0;
    const ciclo=fase*.463+mano*1.04+.24*Math.sin(fase*.31);
    const apoyo=Math.tanh(1.33*Math.sin(ciclo));
    const inclina=vaiven*DEG*peso*(apoyo+.17*Math.sin(fase-.42));
    if (pecho && (Math.abs(gesto?.pecho)>.0001 || peso>.0001)) {
      pecho.antes.copy(pecho.b.quaternion);
      pecho.b.quaternion.premultiply(q.setFromAxisAngle(pecho.eje,(gesto?.pecho||0)+peso*DEG*(.85+1.08*Math.sin(fase))));
      pecho.b.quaternion.premultiply(q.setFromAxisAngle(pecho.frente,inclina));
      pecho.b.quaternion.premultiply(q.setFromAxisAngle(pecho.altura,-.78*inclina)).normalize();
      pecho.despues.copy(pecho.b.quaternion);
      pecho.activo=true;
    }
    for (const pieza of brazos) {
      const { b, lado, flexion, eje, antes, despues } = pieza;
      const aire = Math.sin(fase + lado * .44 - (flexion ? .48 : 0));
      const quieto = flexion ? codo * (1 + aire * .27) : caida * (.94 + aire * .19);
      const arco = pasoVivo ? limite * (1 - lado * compas * .53) : 0;
      // En un apoyo el codo viaja detrás del hombro. Al correr recoge
      // el antebrazo sin rotar la empuñadura de espadas o abanicos.
      const contrapeso=pasoVivo && !firme ? codoPrevio : compas;
      const recoge=pasoVivo && !firme ? limite*(.81*carrera+.47*fin) : 0;
      const andando = flexion ? codo * (.8 - lado * contrapeso * .72) + arco * .81 + recoge
        : caida * (.55 + lado * compas * .28) + arco;
      let meta = quieto * pausa + andando * paso;
      const suelta=ocupado===lado ? 0 : peso;
      const tarda=flexion ? .22 : 0;
      const acompasa=lado*Math.sin(ciclo-tarda);
      if (suelta) {
        const cierra=flexion ? pliegue : hombroSuelto;
        const matiz=flexion ? -.26 : .18;
        meta+=suelta*cierra*DEG*(1+matiz*acompasa+.087*aire);
      }
      // Aflojar el hombro entre acciones. Una pata que se levanta recupera
      // su arco de saludo, sin desplazar la mano que sostiene un objeto.
      if ((tranquilo || escucha) && reposo) {
        const alza = gesto ? (lado > 0 ? gesto.izq : gesto.der) : 0;
        const extra = postura[flexion ? 2 : lado > 0 ? 0 : 1] * DEG;
        meta += extra * pausa * (1 - Math.min(1, alza / .43));
      }
      if (gesto) {
        if (flexion) meta += lado > 0 ? gesto.cizq : gesto.cder;
        else meta -= lado > 0 ? gesto.izq : gesto.der;
      }
      const frase=habla ? pausa*(lado===habla.mano ? 1 : .29) : 0;
      if (frase && dado) {
        const fuerza=flexion ? .24*habla.tono+.46*habla.acento : .16*habla.tono+.39*habla.acento;
        meta+=frase*DEG*(flexion ? dado[1] : -dado[0])*fuerza;
      }
      if(poseCara && dado && !firme) {
        const reacciona=flexion?activoCara.codo:activoCara.pata;
        const medial=lado===mano ? 1 : .32;
        meta+=reaccion*medial*DEG*(flexion ? dado[1]*.57 : -dado[0]*.64)*reacciona;
      }
      if (recibe && pausa) {
        const guia = lado === (recibe.mano || mano);
        if (flexion) {
          const recoge=guia && !recibe.encuentro && !firme && ocupado!==lado && ocupado!==2
            ? recibe.recogeCodo || 0 : 0;
          meta+=pausa*((guia ? recibe.codo : recibe.otro)+recoge);
        }
        else meta -= pausa * (guia ? recibe.brazo : recibe.libre);
      }
      if (ficha?.viajeActivo && dado && (pausa || paso)) {
        // Durante el paso el clip ya mece los brazos. Una fracción del
        // contrapeso basta para que el brazo exterior anticipe la curva.
        const rango = (flexion ? dado[1] : dado[0]) * DEG;
        const fuerza = Math.max(-.09, Math.min(1, ficha.viaje.brazo(lado, flexion)));
        meta += (flexion ? rango : -rango) * (pausa + paso * .18) * fuerza;
      }
      if ((listo || baja) && pausa) {
        const brazo = lado === mano ? primero : segundo;
        const abre = (flexion ? dado[1] : dado[0]) * DEG;
        const preparar = listo ? brazo * (1 + aire * .09) : -.19;
        meta += (flexion ? abre : -abre) * pausa * preparar;
      }
      pieza.giro += (meta - pieza.giro) * (1 - Math.exp(-dt * (flexion ? 11 : 17)));
      antes.copy(b.quaternion);
      b.quaternion.premultiply(q.setFromAxisAngle(eje, -lado * pieza.giro)).normalize();
      if (pieza.ejePalma) {
        // El codo hace el primer arco, la palma lo alcanza después.
        // Aplicar la amortiguación también al interrumpir un saludo.
        const libre=!firme && ocupado!==lado && ocupado!==2;
        const ofrece=libre && recibe?.presenta && !ficha?.post && !ficha?.ride
          ? recibe.presenta*pausa*(lado===(recibe.mano||mano) ? 1 : -.28) : 0;
        pieza.ofrece+=(ofrece-pieza.ofrece)*(1-Math.exp(-dt*16));
        if(Math.abs(pieza.ofrece)>.00005)
          b.quaternion.premultiply(q.setFromAxisAngle(pieza.ejeFrente,-pieza.ofrece));
        // Rotar alrededor de la línea codo-mano. Las falanges, los objetos
        // sujetos y la distancia de la muñeca al codo permanecen intactos.
        const guia = triunfo ? lado * triunfo.palma : 0;
        // La mano ocupada conserva el ángulo del arma o el abanico.
        const librePalma=!firme && ocupado!==lado;
        const saludo=librePalma && pausa ? pausa*(gestoDado ? gestoDado.palmas*(lado===mano?1:.5)
          : recibe?.encuentro ? (recibe.giraPalma||0)*(lado===(recibe.mano||mano)?1:.38)
          : recibe?.palmaTurno && libre && lado===(recibe.mano||mano) ? recibe.palmaTurno
          : recibe?.ofrece && lado===recibe.mano ? .68*recibe.ofrece
          : escucha ? .75*(lado>0 ? testigo.cizq : testigo.cder) : 0) : 0;
        const eco=frase && librePalma ? frase*(.36*habla.eco+.52*habla.acento) : 0;
        const palma = lado * (.51*pieza.ofrece+torsion*(saludo+eco+(ocupado===2?0:suelta*(.38-.26*acompasa+.14*aire))) + limite * paso * (.48 - .88 * lado * contrapeso)
          + torsion * (guia > 0 ? guia : .44 * guia));
        pieza.palma += (palma - pieza.palma) * (1 - Math.exp(-dt * 13));
        b.quaternion.multiply(q.setFromAxisAngle(pieza.ejePalma, pieza.palma)).normalize();
      }
      despues.copy(b.quaternion);
    }
    if (abanico) {
      // Dos golpes de abanico y descanso. El pivote sigue en el mango.
      const p = Math.max(0, Math.min(1, (tiempo % 5.6 - .55) / 1.85));
      const rafaga = Math.sin(p * 4 * Math.PI) * Math.sin(p * Math.PI) ** 2;
      const abanicarAhora=escucha ? .52*testigo.acento : rafaga*.47;
      abanicar += (pausa * abanicarAhora + .27 * acentoPremio + compas * paso * .12 - abanicar) * (1 - Math.exp(-dt * 17));
      abanico.quaternion.copy(inicio);
      abanico.rotateX(abanicar);
    }
    aplicado = true;
    if(dorado && !ficha?.post && !ficha?.ride && !ficha?.viajeActivo && !ficha?.frenteFiesta &&
      !recibe?.encuentro && !mira && (Math.abs(venia)+Math.abs(luz)>.001)){
      reflejo.alto=luz-venia+(gesto?.alto||0);
      reflejo.giro=(gesto?.giro||0)-.42*luz;
      reflejo.lado=(gesto?.lado||0)+.47*venia;
      return reflejo;
    }
    if(poseCara){
      reflejo.alto=reaccion*activoCara.alto+(gesto?.alto||0);
      reflejo.giro=reaccion*activoCara.giro+(gesto?.giro||0);
      reflejo.lado=reaccion*activoCara.lado+(gesto?.lado||0);
      return reflejo;
    }
    return gesto;
  };
  // Respuesta de un resorte amortiguado. La misma llamada funciona a
  // 30, 60 y 120 Hz sin integrar a pasos fijos ni acumular energía.
  // La seda cede lentamente, las plumas se recuperan antes y la hoja
  // todavía se mueve un instante después de apoyar el segundo pie.
  const frecuencia=({geisha:10,kitsune:12,ryu:13,grulla:16,kodama:18,kappa:21,zumian:22})[id] || 17;
  const alfa=.68*frecuencia, beta=Math.sqrt(frecuencia*frecuencia-alfa*alfa);
  let punta=0, velocidad=0;
  const seguir = (dt,pie,mirada) => {
    if (!detalles.length) return;
    const carga=pie?.carga || 0, freno=pie?.freno || 0, giro=pie?.curva || 0;
    const aire=ficha?.viajeActivo?.aire || 0;
    const acento=Math.max(-1,Math.min(1,(gesto?.acento || 0)+aire+acentoPremio));
    const pulso = triunfo ? .47*triunfo.toma-.66*triunfo.aire+.84*triunfo.cae-.32*triunfo.eco : 0;
    const meta=.67*compas+.23*carga-.61*giro-.95*freno+.38*acento+pulso;
    if (dt>=.12 || !dt || ficha?.post) punta=velocidad=0;
    else {
      const c=Math.cos(beta*dt), s=Math.sin(beta*dt)/beta, amortigua=Math.exp(-alfa*dt);
      const distancia=punta-meta;
      punta=meta+amortigua*(distancia*c+(velocidad+alfa*distancia)*s);
      velocidad=amortigua*(velocidad*c-(alfa*velocidad+frecuencia*frecuencia*distancia)*s);
    }
    for (const d of detalles) {
      const w = d.b.morphTargetInfluences;
      const base = d.previo = w[d.i];
      if (d.nombre==='earL' || d.nombre==='earR') {
        const lado=d.nombre==='earL' ? 1 : -1;
        const busca=mirada?.vistaX || gesto?.vistaX || 0;
        const oreja=.49*compas+.52*punta+.38*aire+.58*acentoPremio+2.6*busca;
        const impulso=Math.min(1,Math.max(0,lado*oreja+.4*freno));
        w[d.i] = base + (1 - Math.abs(base)) * impulso * (id === 'neko' ? .56 : .46);
      } else {
        const impulso = d.nombre==='mangas' ? .68*punta+.19*compas+.35*freno :
          d.nombre==='cola' || d.nombre==='plumas' ? .85*punta+.21*acento :
          -.91*punta-.35*(mirada?.lado || 0)-.61*(pie?.cuesta || 0);
        w[d.i] = base + (1 - Math.abs(base)) * Math.max(-1,Math.min(1,impulso));
      }
      d.final = w[d.i];
    }
  };
  return { undo, tick, seguir };
};
})();
