// Kotodama: caballo 3D de Galope Loco (pedido de Brenda, 2026-12-18: «mejorar la gráfica del caballo»).
// Caballito de juguete estilo consola: cuerpo redondo y suave, cabeza grande con ojos brillantes, crin y cola que se mecen,
// patas con dos articulaciones y cascos, y arreos de festival (silla laqueada, manta con borde dorado, cascabeles y borlas)
// del color de cada jugador. El pelaje cambia por carril (blanco, alazán, castaño oscuro, palomino).
// G.FZ_HORSE(colorJugador, k) → Group que mira hacia −z, con userData.run(t, v, dt), air(k), stun(k) y blink.
(function () {
const G = K.games = K.games || {};
const T = () => window.THREE;
const COATS = [ // pelaje, crin/cola, hocico, calcetines
  { c: 0xf6f1e8, m: 0xb9b3c8, mz: 0xf0c9c0, s: 0xffffff },
  { c: 0xc06a32, m: 0x5a2a12, mz: 0xe0a882, s: 0xfff6ea },
  { c: 0x5b3a2a, m: 0x1f1512, mz: 0x8a6252, s: 0x5b3a2a },
  { c: 0xe9c27c, m: 0xfff4dc, mz: 0xf3d6a8, s: 0xfff4dc }];

G.FZ_HORSE = (pc, k = 0) => {
  const TH = T(), g = new TH.Group(), co = COATS[k % COATS.length];
  const std = (c, o) => new TH.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: 0 }, o || {}));
  const coat = std(co.c, { roughness: .5 }), mane = std(co.m, { roughness: .7 }), muz = std(co.mz, { roughness: .6 }), sock = std(co.s, { roughness: .6 });
  const hoof = std(0x3a2b24, { roughness: .4 }), dark = std(0x16110f, { roughness: .2 }), white = std(0xffffff, { roughness: .15 });
  const tack = std(pc, { roughness: .35 }), tackD = std(new TH.Color(pc).multiplyScalar(.6), { roughness: .4 }), gold = std(0xf2c14e, { metalness: .85, roughness: .25 }), lac = std(0x9e1b1b, { roughness: .2, metalness: .1 });
  const add = (par, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new TH.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const SPH = new TH.SphereGeometry(1, 28, 20), SPHs = new TH.SphereGeometry(1, 14, 10);
  // elipsoide moldeado: fn(x, y, z) devuelve un factor para el ancho (afinar hacia un lado)
  const sculpt = (fn) => { const geo = new TH.SphereGeometry(1, 32, 22), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = fn(x, y, z); p.setXYZ(i, x * f[0], y * f[1], z); } geo.computeVertexNormals(); return geo; };
  const capsule = (r1, r2, L, mat, par) => { const o = new TH.Group(); par.add(o); add(o, new TH.CylinderGeometry(r1, r2, L, 18, 1, true), mat, 0, -L / 2, 0); add(o, SPH, mat, 0, 0, 0, r1, r1, r1); add(o, SPH, mat, 0, -L, 0, r2, r2, r2); return o; };

  // ---------- cuerpo ----------
  const body = new TH.Group(); body.position.y = .86; g.add(body);
  // barril: más ancho en el pecho y la grupa, un poco más fino en la cintura
  add(body, sculpt((x, y, z) => { const w = 1 - .1 * Math.exp(-z * z * 6); return [w, w * (1 + .06 * z), 1]; }), coat, 0, 0, 0, .37, .35, .72);
  add(body, SPH, coat, 0, .04, -.44, .36, .36, .36); // pecho
  add(body, SPH, coat, 0, .05, .45, .38, .37, .36); // grupa
  add(body, SPH, coat, 0, -.06, .02, .3, .28, .5); // panza
  // ---------- cuello y cabeza ----------
  const neck = new TH.Group(); neck.position.set(0, .2, -.58); body.add(neck);
  const nk = add(neck, sculpt((x, y, z) => [1, 1 + .25 * y, 1]), coat, 0, .3, -.1, .2, .42, .24); nk.rotation.x = -.5;
  const head = new TH.Group(); head.position.set(0, .66, -.3); neck.add(head);
  add(head, SPH, coat, 0, .02, .02, .27, .27, .29); // cráneo grande (cabezón, estilo juguete)
  const snout = add(head, sculpt((x, y, z) => [1 - .12 * y, 1, 1]), muz, 0, -.14, -.25, .2, .17, .22); snout.rotation.x = .35;
  add(head, SPH, coat, 0, -.03, -.16, .22, .2, .2);
  for (const s of [-1, 1]) {
    add(head, SPHs, dark, s * .07, -.13, -.44, .035, .025, .02); // fosas
    // ojos grandes y brillantes
    const eye = new TH.Group(); eye.position.set(s * .155, .07, -.17); eye.rotation.y = s * .42; head.add(eye);
    add(eye, SPH, white, 0, 0, 0, .095, .115, .055); add(eye, SPH, dark, 0, -.01, -.032, .075, .092, .038); add(eye, SPHs, std(0x5a3a8a, { roughness: .2 }), 0, -.035, -.05, .045, .04, .02);
    add(eye, SPHs, white, s * -.022, .035, -.068, .026, .026, .01); add(eye, SPHs, white, s * .022, -.035, -.066, .012, .012, .008);
    (g.userData.eyes = g.userData.eyes || []).push(eye);
    add(eye, new TH.TorusGeometry(.098, .01, 6, 18, Math.PI * .8), dark, 0, .005, -.025).rotation.set(0, 0, Math.PI * .1); // pestaña
    // orejas
    const ear = new TH.Group(); ear.position.set(s * .13, .22, .06); ear.rotation.set(-.15, 0, s * -.28); head.add(ear); (g.userData.ears = g.userData.ears || []).push(ear);
    add(ear, new TH.ConeGeometry(.065, .2, 12), coat, 0, .09, 0, 1, 1, .7); add(ear, new TH.ConeGeometry(.04, .14, 10), muz, 0, .08, -.02, 1, 1, .4);
    // mejillas
    add(head, SPHs, std(0xff9aa8, { roughness: .8, transparent: true, opacity: .55 }), s * .19, -.07, -.18, .05, .035, .03);
  }
  add(head, new TH.TorusGeometry(.07, .009, 6, 16, Math.PI * .8), dark, 0, -.25, -.4).rotation.set(-.5, 0, Math.PI * 1.1); // sonrisa
  // copete
  for (let j = 0; j < 3; j++) { const f = add(head, new TH.ConeGeometry(.07, .2, 10), mane, (j - 1) * .055, .27, -.02 - j * .015, 1, 1, .6); f.rotation.set(-.9, 0, (j - 1) * .35); }
  // brida del color del jugador con cascabel
  add(head, new TH.TorusGeometry(.2, .018, 8, 28), tack, 0, -.12, -.28, 1, .88, 1).rotation.set(Math.PI / 2 + .35, 0, 0);
  for (const s of [-1, 1]) { const st = add(head, new TH.CylinderGeometry(.016, .016, .32, 6), tack, s * .225, -.02, -.12); st.rotation.x = .9; add(head, SPHs, gold, s * .23, -.12, -.26, .03, .03, .03); }
  add(head, new TH.TorusGeometry(.235, .016, 8, 28, Math.PI), tack, 0, -.02, .12).rotation.set(.35, Math.PI / 2, 0);
  // crin: mechones que se mecen a lo largo del cuello
  const tufts = []; for (let j = 0; j < 7; j++) { const t = new TH.Group(), u = j / 6; t.position.set(0, .12 + u * .62, .12 - u * .18); neck.add(t);
    const m = add(t, new TH.ConeGeometry(.11 - u * .03, .42 - u * .1, 10), mane, 0, -.02, .1, .6, 1, 1); m.rotation.x = 2.2; tufts.push({ t, ph: j * .6 });
    if (j % 2 === 0) { const r = add(t, SPHs, tack, 0, .02, .02, .04, .04, .04); r.castShadow = false; } } // cintitas
  // ---------- cola ----------
  const tail = new TH.Group(); tail.position.set(0, .2, .78); body.add(tail); const tsegs = []; let par = tail;
  for (let j = 0; j < 4; j++) { const s = new TH.Group(); s.position.set(0, j ? -.15 : 0, j ? .03 : 0); par.add(s); const w = [.09, .13, .14, .11][j]; add(s, SPH, mane, 0, -.1, .02, w, .19, w * .85); tsegs.push(s); par = s; }
  for (const a of [-.35, 0, .35]) add(par, new TH.ConeGeometry(.06, .22, 8), mane, a * .12, -.32, .02).rotation.set(Math.PI, 0, a); // puntas
  add(tail, SPHs, tack, 0, .02, -.02, .06, .06, .06);
  // ---------- patas ----------
  const legs = []; // ph = fase del galope (rotatorio): atrás izq, atrás der, adelante izq, adelante der
  for (const [x, z, ph, fr] of [[-.19, .44, 0, 0], [.19, .44, .12, 0], [-.19, -.42, .5, 1], [.19, -.42, .62, 1]]) {
    const hip = new TH.Group(); hip.position.set(x, -.08, z); body.add(hip);
    add(hip, SPH, coat, 0, -.04, 0, fr ? .15 : .17, .2, fr ? .17 : .2); // hombro / muslo
    capsule(.105, .075, .36, coat, hip);
    const knee = new TH.Group(); knee.position.y = -.36; hip.add(knee); capsule(.07, .06, .3, k % 2 === 0 ? sock : coat, knee);
    add(knee, SPH, sock, 0, -.22, 0, .075, .06, .075); // menudillo
    add(knee, new TH.CylinderGeometry(.075, .095, .1, 16), hoof, 0, -.33, -.01);
    legs.push({ hip, knee, ph, fr }); }
  // ---------- arreos de festival ----------
  const saddle = new TH.Group(); saddle.position.set(0, .3, .02); body.add(saddle);
  // manta (aori) a los lados, del color del jugador con borde dorado
  { const cl = add(saddle, new TH.CylinderGeometry(.385, .385, .56, 32, 1, true, Math.PI * .42, Math.PI * 1.16), std(pc, { roughness: .45, side: 2 }), 0, -.3, 0); cl.rotation.x = Math.PI / 2; cl.userData.noShadow = 1; // manta que cubre el lomo
    for (const s of [-1, 1]) { const a = Math.PI * .58; const ed = add(saddle, new TH.CylinderGeometry(.022, .022, .58, 8), gold, s * Math.sin(a) * .39, -.3 + Math.cos(a) * .39, 0); ed.rotation.x = Math.PI / 2; } }
  for (const s of [-1, 1]) {
    const em = add(saddle, new TH.CylinderGeometry(.075, .075, .012, 24), gold, s * .392, -.26, 0); em.rotation.z = Math.PI / 2 + s * .1; // emblema dorado
    add(saddle, new TH.CylinderGeometry(.05, .05, .014, 20), tackD, s * .398, -.26, 0).rotation.z = Math.PI / 2 + s * .1;
  }
  add(saddle, SPH, lac, 0, 0, 0, .3, .07, .3); // asiento laqueado
  for (const [z, r] of [[-.2, .2], [.22, .23]]) { const b = add(saddle, new TH.CylinderGeometry(r, r, .05, 24, 1, false, -Math.PI / 2, Math.PI), lac, 0, 0, z, 1, 1, .5); b.rotation.set(Math.PI / 2, 0, 0); b.scale.set(1, 1, .5); // tablas (maewa / shizuwa)
    add(saddle, new TH.TorusGeometry(r, .014, 6, 24, Math.PI), gold, 0, 0, z, 1, .5, 1); }
  // pretal con cascabeles y crupera con borlas
  const bells = []; for (let j = -2; j <= 2; j++) { const b = new TH.Group(); const a = j * .55; b.position.set(Math.sin(a) * .33, -.1, -.5 - Math.cos(a) * .26); body.add(b); add(b, SPHs, gold, 0, -.035, 0, .034, .034, .034); bells.push(b); } // cascabeles en el pecho
  const tassels = []; for (const [x, z] of [[-.39, .26], [.39, .26], [-.39, -.22], [.39, -.22]]) { const t = new TH.Group(); t.position.set(x, -.02, z); body.add(t); add(t, SPHs, gold, 0, 0, 0, .035, .035, .035); add(t, new TH.ConeGeometry(.05, .18, 10), tack, 0, -.11, 0).rotation.x = Math.PI; tassels.push(t); }
  g.userData.seatY = body.position.y + .37; g.userData.body = body;

  // ---------- animación ----------
  let blinkT = 1 + Math.random() * 3, bl = 0, air = 0, stun = 0, idleT = Math.random() * 10;
  g.userData.air = (k2) => { air = k2; }; g.userData.stun = (k2) => { stun = k2; };
  g.userData.run = (t, v, dt = 1 / 60) => { const s = Math.min(1, v / 6), f = 1.5 + 1.6 * Math.min(1, v / 9), cyc = t * f;
    // patas: galope rotatorio; al pisar se estiran, al levantarse doblan la rodilla (adelante hacia atrás, atrás hacia adelante)
    legs.forEach(l => { const a = (cyc + l.ph) * Math.PI * 2, sw = Math.sin(a), lift = Math.max(0, Math.cos(a));
      let hr = sw * .75 * s, kr = (l.fr ? 1 : -1) * lift * 1.1 * s;
      if (air > 0) { hr = hr * (1 - air) + (l.fr ? -.9 : .9) * air; kr = kr * (1 - air) + (l.fr ? 1.5 : -1.2) * air; } // salto: patas recogidas
      if (s < .05 && air <= 0) { hr = 0; kr = 0; }
      l.hip.rotation.x = hr; l.knee.rotation.x = kr; });
    const ph = cyc * Math.PI * 2, bob = Math.abs(Math.sin(ph)) * .09 * s;
    body.position.y = .86 + bob; body.rotation.x = Math.sin(ph) * .07 * s - air * .22 + (stun > 0 ? Math.sin(t * 30) * .04 : 0);
    body.rotation.z = stun > 0 ? Math.sin(t * 22) * .08 * stun : 0;
    neck.rotation.x = -Math.sin(ph + .6) * .13 * s - air * .2 + (s < .05 ? Math.sin(t * 1.4) * .04 : 0);
    head.rotation.x = Math.sin(ph + 1.2) * .1 * s + air * .15; head.rotation.y = stun > 0 ? Math.sin(t * 18) * .35 * stun : 0;
    idleT += dt; if (s < .05 && idleT > 4) { idleT = 0; } head.rotation.z = s < .05 && idleT < .6 ? Math.sin(idleT * 25) * .15 * (1 - idleT / .6) : 0; // sacude la cabeza de vez en cuando
    // crin y cola se mecen con el viento de la carrera
    tufts.forEach((q, j) => { q.t.rotation.x = .25 * s + Math.sin(ph * 1 + q.ph) * (.12 + .18 * s) + air * .3; q.t.rotation.z = Math.sin(t * 2 + q.ph) * .06; });
    tail.rotation.x = -.5 - .9 * s - air * .4 + Math.sin(ph + 2) * .15 * s; tsegs.forEach((q, j) => { q.rotation.x = -.18 * s + Math.sin(ph * 1 + j * .7) * (.08 + .1 * s); q.rotation.z = s < .05 ? Math.sin(t * 2.2 + j * .5) * .12 : Math.sin(ph + j) * .05; });
    bells.forEach((b, j) => b.rotation.x = Math.sin(ph * 2 + j) * .5 * s); tassels.forEach((q, j) => { q.rotation.x = .5 * s + Math.sin(ph + j) * .3 * s; q.rotation.z = Math.sin(t * 3 + j) * .1; });
    g.userData.ears.forEach((e, j) => e.rotation.x = -.15 - .45 * s + (stun > 0 ? .6 : 0) + (s < .05 ? Math.max(0, Math.sin(t * 1.3 + j * 2) - .9) * 3 : 0));
    // parpadeo (y ojos en espiral cuando choca: se cierran)
    blinkT -= dt; if (blinkT < 0) { bl = .16; blinkT = 2 + Math.random() * 3.5; } bl = Math.max(0, bl - dt); const close = stun > 0 ? .85 : bl > 0 ? Math.sin(bl / .16 * Math.PI) : 0;
    g.userData.eyes.forEach(e => { e.scale.y = 1 - close * .88; });
    stun = Math.max(0, stun - dt * 1.4); g.userData.bob = bob; };
  g.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; if (o.userData.noShadow) o.receiveShadow = false; } });
  return g; };
})();
