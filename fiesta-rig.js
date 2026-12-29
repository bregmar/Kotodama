// Kotodama: re-armado del esqueleto de los personajes de la Fiesta (Mario 2026-12-19: «la pata derecha sale con un defecto vacío»).
// El esqueleto automático de Meshy se hizo con 12 personajes girados 90°: veía al personaje de lado, así que puso la «pierna izquierda»
// delante y la «derecha» detrás DENTRO de la misma pierna (la otra pierna no tenía hueso), y los brazos igual (uno en el pecho, otro en la espalda).
// Al moverse, una pierna se partía en dos, la otra iba pegada a la cadera, y el arreglo de costuras quitaba triángulos: quedaban huecos.
// G.FZ_RIG(gl, k) lo arregla al cargar, antes de las caras y de las animaciones:
//  1) gira el «Armature» 90° y la malla −90° (se ve igual, pero ahora el esqueleto mira hacia donde mira el personaje, como el samurái);
//  2) pone cada hueso donde está su parte del cuerpo de verdad (piernas en cada pierna, brazos en cada brazo, columna al centro);
//  3) pesa la malla por cercanía a cada hueso (pjFix de fiesta.js la afina después);
//  4) corrige las pistas de posición de las animaciones de Meshy que quedan (saludo, festejo, reverencia…).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const FRONT = ['zumian', 'monje', 'geisha', 'mono', 'shafu', 'yukata', 'abuelo']; // estos ya miran al frente con su esqueleto (zumian con pesos a mano, monje y geisha bien armados)
const med = (a) => { if (!a.length) return 0; const s = Float64Array.from(a).sort(); return s[s.length >> 1]; };
const RIG = G.FZ_RIG = (gl, k) => { const TH = T(); if (!gl || !gl.scene || FRONT.includes(k) || localStorage.kFzRig === '0') return false;
  let sk = null; const meshes = []; gl.scene.traverse(o => { if (o.isSkinnedMesh) { meshes.push(o); sk = sk || o.skeleton; } }); if (!sk || meshes.some(o => o.userData.pjw || o.userData.keepW || o.skeleton !== sk)) return false;
  const B = sk.bones, by = {}; B.forEach((b, i) => by[b.name] = i); const need = ['Hips', 'Spine', 'neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand'];
  if (need.some(n => by[n] == null)) return false; const arm = B[by.Hips].parent; if (!arm || arm.isBone) return false;
  if (Math.abs(arm.quaternion.y) > .2) return false; // ya girado (samurái)
  gl.scene.updateMatrixWorld(true); const C = B[0].matrixWorld.clone().multiply(sk.boneInverses[0]); // en reposo: hueso (mundo) × inversa = C, igual para todos
  // ¿el esqueleto está de lado? de la pierna derecha a la izquierda debe ir a lo ancho del personaje (x de la malla si mira a +z). Aquí la malla mira a +x.
  const bp = sk.boneInverses.map(M => new TH.Vector3().setFromMatrixPosition(M.clone().invert()));
  const dL = bp[by.LeftUpLeg].clone().sub(bp[by.RightUpLeg]); if (Math.abs(dL.x) < Math.abs(dL.z)) return false; // el esqueleto ya va a lo ancho de la malla: nada que hacer
  // 1) malla −90° (mira a +z) y Armature +90°: en pantalla no cambia nada
  const Rg = new TH.Matrix4().makeRotationY(-Math.PI / 2), Qs = new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 1, 0), Math.PI / 2);
  meshes.forEach(o => { const g = o.geometry; ['position', 'normal'].forEach(n => { const a = g.attributes[n]; if (a) (n === 'position' ? a.applyMatrix4(Rg) : a.transformDirection(Rg)); }); if (g.attributes.tangent) { const t = g.attributes.tangent, v = new TH.Vector3(); for (let i = 0; i < t.count; i++) { v.set(t.getX(i), t.getY(i), t.getZ(i)).applyMatrix4(Rg); t.setXYZ(i, v.x, v.y, v.z); } t.needsUpdate = true; } g.computeBoundingBox(); g.computeBoundingSphere(); });
  arm.children.forEach(c => { if (c.isMesh && !c.isSkinnedMesh) c.geometry.applyMatrix4(Rg); });
  arm.quaternion.premultiply(Qs); gl.scene.updateMatrixWorld(true); const A1 = C.clone().multiply(Rg.clone().invert()); // espacio de la malla girada → mundo
  // 2) dónde va cada articulación (en el espacio de la malla: y arriba, +z al frente, +x a su izquierda)
  const P = []; meshes.forEach(o => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) P.push(new TH.Vector3().fromBufferAttribute(a, i)); });
  const yG = Math.min(...P.map(p => p.y)), hipY = bp[by.Hips].y, nkY = bp[by.neck].y, legH = Math.max(.05, hipY - yG);
  const band = P.filter(p => p.y > hipY && p.y < nkY);
  let x0 = med(band.map(p => p.x)), zc = med(band.map(p => p.z));
  // En Neko la cola curva concentra tantos vértices como la barriga.
  // La mediana del torso caía sobre la pata derecha (-.24) y separaba
  // la almohadilla de sus dedos. Usar el punto medio entre las dos huellas
  // y el centro de los tobillos, sin que intervengan la cola o el cascabel.
  // En Tengu las dos alas y el abanico sesgan ese mismo cálculo.
  // Centrar entre las dos patas evita arrastrar los dedos con el muslo.
  if (k === 'neko' || k === 'tengu') {
    const planta = P.filter(p => p.y < yG + .18 * legH);
    const xs = planta.map(p => p.x);
    const mitad = (Math.min(...xs) + Math.max(...xs)) / 2;
    const a = xs.filter(x => x < mitad), b = xs.filter(x => x > mitad);
    if (a.length > 8 && b.length > 8) {
      x0 = (med(a) + med(b)) / 2;
      const fin = k === 'tengu' ? .28 : .46, inicio = k === 'tengu' ? .12 : .22;
      zc = med(P.filter(p => p.y < yG + fin * legH && p.y > yG + inicio * legH).map(p => p.z));
    }
  }
  const tgt = {}; const rot = (i) => bp[i].clone().applyMatrix4(Rg);
  // columna, cuello y cabeza: giran con la malla y se centran
  const h0 = rot(by.Hips), off = new TH.Vector3(x0 - h0.x, 0, zc - h0.z); B.forEach((b, i) => { if (!/Leg|Foot|Toe|Arm|Hand|Shoulder/.test(b.name)) tgt[i] = rot(i).add(off); });
  // piernas: cada lado por su cuenta (sin la cola, que va detrás)
  const legs = {}; for (const [sd, sg] of [['Left', 1], ['Right', -1]]) {
    const sl = (y0, y1) => P.filter(p => p.y >= y0 && p.y <= y1 && (p.x - x0) * sg > .015 * legH && p.z > zc - .6 * legH);
    const s0 = sl(yG, yG + .12 * legH), s1 = sl(yG + .3 * legH, yG + .5 * legH), s2 = sl(yG + .5 * legH, yG + .75 * legH);
    // El abanico y las plumas de Tengu llegan por debajo de la rodilla.
    // El tobillo y la planta identifican el eje de cada pierna.
    if (k === 'tengu' && s0.length) {
      const ax = med(s0.map(p => p.x)), az = med(s0.map(p => p.z));
      const cerca = p => Math.abs(p.x - ax) < .22 * legH && Math.abs(p.z - az) < .22 * legH;
      const rodilla = s1.filter(cerca);
      const lx = med(rodilla.map(p => p.x)) || ax, kz = med(rodilla.map(p => p.z)) || az;
      const toeZ = Math.max(...s0.map(p => p.z));
      legs[sd] = {
        UpLeg: new TH.Vector3(.67*lx+.33*x0, hipY-.08*legH, zc),
        Leg: new TH.Vector3(lx, yG+.45*legH, kz),
        Foot: new TH.Vector3(ax, yG+.14*legH, az),
        ToeBase: new TH.Vector3(ax, yG+.05*legH, toeZ)
      };
      for (const n in legs[sd]) if (by[sd+n] != null) tgt[by[sd+n]] = legs[sd][n];
      continue;
    }
    const lx = med((s1.length > 20 ? s1 : s0).map(p => p.x)) || x0 + sg * .2 * legH, ax = med(s0.map(p => p.x)) || lx, az = med(s0.map(p => p.z)) || zc, kz = med(s1.map(p => p.z)) || az, ux = med(s2.map(p => p.x)) || lx;
    const toeZ = s0.length ? Math.max(...s0.map(p => p.z)) : az + .1 * legH;
    legs[sd] = { UpLeg: new TH.Vector3((ux + x0) / 2 * .4 + ux * .6, hipY - .08 * legH, zc), Leg: new TH.Vector3(lx, yG + .45 * legH, kz), Foot: new TH.Vector3(ax, yG + .14 * legH, az), ToeBase: new TH.Vector3(ax, yG + .05 * legH, az + .6 * (toeZ - az)) };
    for (const n in legs[sd]) if (by[sd + n] != null) tgt[by[sd + n]] = legs[sd][n]; }
  // brazos: la punta más lejana del cuerpo a cada lado, entre la cadera y el cuello
  // Las colas de Kitsune y Komaun quedan atrás y llegan más lejos que la
  // pata izquierda. En Neko ocurre lo mismo en la derecha. Evitar que la
  // punta de la cola decida dónde caen el codo y la mano del modelo.
  const planoPatas = (k === 'neko' || k === 'kitsune' || k === 'komaun') ? zc - .22 * legH : -Infinity;
  const hY = tgt[by.Head].y, shY = Math.min(nkY, hipY + .8 * (nkY - hipY)); for (const [sd, sg] of [['Left', 1], ['Right', -1]]) {
    const limite = k === 'kitsune' || k === 'komaun' ? shY : (nkY + hY) / 2;
    const S = P.filter(p => p.z > planoPatas && p.y > hipY - .1 * legH && p.y < limite && (p.x - x0) * sg > 0); if (!S.length) continue;
    const far = Math.max(...S.map(p => (p.x - x0) * sg)), tip = S.filter(p => (p.x - x0) * sg > far - .12 * legH), hx = med(tip.map(p => p.x)), hy = med(tip.map(p => p.y)), hz = med(tip.map(p => p.z));
    const sh = new TH.Vector3(x0 + sg * .3 * far, shY, zc), Hn = new TH.Vector3(hx, hy, hz), ar = sh.clone().lerp(Hn, .42); ar.y = Math.max(ar.y, Math.min(shY, hy + .5 * (shY - hy)));
    const pts = { Shoulder: sh, Arm: ar, ForeArm: ar.clone().lerp(Hn, .5), Hand: ar.clone().lerp(Hn, .8) }; for (const n in pts) if (by[sd + n] != null) tgt[by[sd + n]] = pts[n]; }
  // mueve los huesos (solo su posición; el giro de reposo se queda) y rehace las matrices inversas
  const oldLocal = B.map(b => b.position.clone()); const order = []; gl.scene.traverse(o => { if (o.isBone && by[o.name] != null) order.push(by[o.name]); });
  const W = new TH.Matrix4(), PI = new TH.Matrix4(), v = new TH.Vector3();
  for (const i of order) { const b = B[i]; if (!tgt[i]) continue; b.parent.updateMatrixWorld(true); v.copy(tgt[i]).applyMatrix4(A1); PI.copy(b.parent.matrixWorld).invert(); v.applyMatrix4(PI); b.position.copy(v); b.updateMatrixWorld(true); }
  gl.scene.updateMatrixWorld(true); B.forEach((b, i) => { sk.boneInverses[i].copy(b.matrixWorld).invert().multiply(A1); });
  // las pistas de posición de las animaciones de Meshy llevan la posición vieja de cada hueso: se corren lo mismo
  // (la cadera se corre lo mismo que su reposo; los demás huesos no se trasladan: se quedan fijos en su nueva posición)
  const dl = B.map((b, i) => b.position.clone().sub(oldLocal[i])); (gl.animations || []).forEach(c => c.tracks.forEach(t => { const m = /^(.*)\.position$/.exec(t.name); if (!m || by[m[1]] == null) return; const j = by[m[1]], d = dl[j], P0 = B[j].position;
    for (let q = 0; q + 2 < t.values.length; q += 3) { if (j === by.Hips) { t.values[q] += d.x; t.values[q + 1] += d.y; t.values[q + 2] += d.z; } else { t.values[q] = P0.x; t.values[q + 1] = P0.y; t.values[q + 2] = P0.z; } } }));
  // 3) pesos por cercanía: cada punto con el hueso más cercano de su lado (pjFix los suaviza y ajusta después)
  const NB = B.map(() => new TH.Vector3()); B.forEach((b, i) => NB[i].setFromMatrixPosition(sk.boneInverses[i].clone().invert()));
  const segs = []; const add = (n, m, grp, sg) => { const i = by[n]; if (i == null) return; const a = NB[i], e = m == null ? null : typeof m === 'string' ? (by[m] != null ? NB[by[m]] : null) : m; if (!e) return; segs.push([i, a, e, grp, sg]); };
  for (const [sd, sg] of [['Left', 1], ['Right', -1]]) { add(sd + 'UpLeg', sd + 'Leg', 'leg', sg); add(sd + 'Leg', sd + 'Foot', 'leg', sg); add(sd + 'Foot', sd + 'ToeBase', 'leg', sg); const tb = by[sd + 'ToeBase']; if (tb != null) add(sd + 'ToeBase', NB[tb].clone().add(new TH.Vector3(0, 0, .12 * legH)), 'leg', sg);
    add(sd + 'Arm', sd + 'ForeArm', 'arm', sg); add(sd + 'ForeArm', sd + 'Hand', 'arm', sg); const hd = by[sd + 'Hand']; if (hd != null) add(sd + 'Hand', NB[hd].clone().lerp(NB[by[sd + 'ForeArm']], -.8), 'arm', sg); }
  add('Hips', 'Spine02', 'body', 0); add('Spine02', 'Spine01', 'body', 0); add('Spine01', 'Spine', 'body', 0); add('Spine', 'neck', 'body', 0); add('neck', 'Head', 'body', 0); add('Head', 'head_end', 'head', 0);
  const sd2 = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
  const legR = .32 * legH, armR = .3 * legH;
  meshes.forEach(o => { const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (!si || !sw) return; const p = new TH.Vector3();
    for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); const lat = p.x - x0; let best = -1, bd = 1e9, bb = -1, bbd = 1e9;
      for (const [j, a, e, grp, sg] of segs) { const d = sd2(p, a, e); if (grp === 'body' || grp === 'head') { if (d < bbd) { bbd = d; bb = j; } continue; }
        if (Math.abs(lat) > .01 * legH && Math.sign(lat) !== sg) continue; if (grp === 'leg' && (p.y > hipY || d > legR)) continue; if (grp === 'arm' && (d > armR || Math.abs(lat) < .25 * Math.abs(NB[by[(sg > 0 ? 'Left' : 'Right') + 'Arm']].x - x0))) continue;
        if (d < bd) { bd = d; best = j; } }
      const j = best >= 0 && bd < bbd * 1.15 ? best : bb >= 0 ? bb : by.Hips; si.setXYZW(i, j, 0, 0, 0); sw.setXYZW(i, 1, 0, 0, 0); }
    si.needsUpdate = true; sw.needsUpdate = true; });
  gl.rigFixed = true; return true; };
})();
