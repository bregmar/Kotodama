// Kotodama: «¡Frena el Shinkansen!» rehecho (pedido de Mario 2026-12-17: meta más lejos y más clara, trenes separados, mecánica más divertida).
// Sobrescribe MINI.shinkansen de fiesta-minis6.js.
// Un toque en la franja de frenado. La asistencia calcula una desaceleración constante
// desde la posición real del tren. Dorado 5 puntos, verde 3 y azul 1.
// La señal y la predicción están presentes en las tres rondas. La lluvia anticipa el aviso.
// Acabado premium (2026-12-19, «nivel Switch 2»): tren bala tipo N700 con nariz de pato torneada en una sola malla (librea pintada en canvas:
// ventanas, puertas, franja del jugador), bogies, pantógrafo y faros; vía con balasto, durmientes de concreto, rieles y catenaria con cable;
// estación con andén de losas y franja táctil, techo curvo, letrero de estación, reloj, tablero de salidas, bancas y máquinas expendedoras;
// campo japonés: arrozales con agua que refleja el cielo, brotes en surcos, casas de campo, postes de luz, bosque pintado y el Fuji (G.FZ_PAIS2).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, H5 = () => G.FZM5, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const V3 = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const hexS = (c) => '#' + c.toString(16).padStart(6, '0');
const RT = .3; // alto del riel (los trenes ruedan sobre el riel)

// ---------- tren bala: nariz de pato larga torneada en una sola malla ----------
// secciones transversales (superelipse) a lo largo de x; la PUNTA de la nariz queda en x = 0 del grupo (así «la punta en la línea» es exacto)
const TL = 11.2, LN = 4.4, LR = 2.6, HA = .6; // largo total, nariz, cola, medio ancho
const sm = (s) => s * s * (3 - 2 * s);
const prof = (s, rear) => { const k = Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s))), a = HA * Math.pow(k, rear ? .55 : .75);
  const yb = (rear ? .58 : .62) + ((.45) - (rear ? .58 : .62)) * k, yt = (rear ? .95 : .62) + ((rear ? 1.2 : .96) - (rear ? .95 : .62)) * k + (1.78 - (rear ? 1.2 : .96)) * Math.pow(sm(s), rear ? .9 : 1.3);
  return { a: Math.max(a, .004), yb, yt: Math.max(yt, yb + .008), p: 2.2 + 1.2 * s }; };
const loftGeo = () => { const TH = T(), S = [], N = 30;
  for (let i = 0; i <= 26; i++) { const s = Math.pow(i / 26, 1.6); S.push(Object.assign({ x: -LN * s }, prof(s, 0))); } // nariz
  for (let i = 1; i <= 4; i++) S.push(Object.assign({ x: -LN - (TL - LN - LR) * i / 4 }, prof(1, 0))); // cuerpo
  for (let i = 15; i >= 0; i--) { const s = Math.pow(i / 16, 1.5); S.push(Object.assign({ x: -TL + LR * s }, prof(Math.max(s, .002), 1))); } // cola
  const pos = [], uv = [], idx = [];
  S.forEach((q) => { const ym = (q.yb + q.yt) / 2, b = (q.yt - q.yb) / 2; for (let j = 0; j <= N; j++) { const th = j / N * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
      const cz = Math.sign(c) * Math.pow(Math.abs(c), 2 / q.p), cy = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / q.p);
      pos.push(q.x, ym + b * cy, q.a * cz * (1 - .1 * Math.max(0, cy) * Math.max(0, cy))); uv.push(-q.x / TL, (cy + 1) / 2); } });
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// librea pintada: falda gris, blanco perla, franja del jugador + línea azul, ventanas, puertas, ventanilla de cabina y letras
const liveryTex = (c) => X().canvasTex(1024, 256, (g, W, H) => { const ux = (x) => (-x / TL) * W, vy = (v) => (1 - v) * H, hc = hexS(c);
  const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, '#3f454e'); gr.addColorStop(.13, '#59606a'); gr.addColorStop(.145, '#f4f5f3'); gr.addColorStop(.8, '#fbfbf9'); gr.addColorStop(.95, '#eef0f1'); gr.addColorStop(1, '#d9dde1'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = hc; g.fillRect(0, vy(.37), W, vy(.29) - vy(.37)); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, vy(.37), W, 2); g.fillStyle = '#1d3b8f'; g.fillRect(0, vy(.41), W, vy(.39) - vy(.41));
  // ventanas de pasajeros (vidrio azul oscuro con reflejo)
  for (let x = -5.15; x > -8.35; x -= .62) { const x0 = ux(x), w = ux(x - .44) - x0, y0 = vy(.66), h = vy(.5) - y0; const wg = g.createLinearGradient(0, y0, 0, y0 + h); wg.addColorStop(0, '#2c3c5a'); wg.addColorStop(.5, '#16213a'); wg.addColorStop(1, '#0d1424'); g.fillStyle = '#c9ced4'; g.beginPath(); g.roundRect(x0 - 2, y0 - 2, w + 4, h + 4, 6); g.fill(); g.fillStyle = wg; g.beginPath(); g.roundRect(x0, y0, w, h, 5); g.fill();
    g.fillStyle = 'rgba(190,220,255,.28)'; g.beginPath(); g.moveTo(x0 + w * .15, y0); g.lineTo(x0 + w * .45, y0); g.lineTo(x0 + w * .2, y0 + h); g.lineTo(x0, y0 + h); g.lineTo(x0, y0 + h * .4); g.fill(); }
  // puertas (con ventanita) y costuras de los paneles
  for (const x of [-4.35, -8.75]) { const x0 = ux(x), w = ux(x - .5) - x0, y0 = vy(.76), h = vy(.16) - y0; g.strokeStyle = '#9aa1a8'; g.lineWidth = 2; g.beginPath(); g.roundRect(x0, y0, w, h, 4); g.stroke(); g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
    g.fillStyle = '#1a2438'; for (const k of [0, 1]) { g.beginPath(); g.roundRect(x0 + 3 + k * w / 2, vy(.68), w / 2 - 6, vy(.52) - vy(.68), 3); g.fill(); } g.fillStyle = '#b9c0c6'; g.fillRect(x0 + w / 2 - 6, vy(.42), 3, 8); }
  g.strokeStyle = 'rgba(120,128,136,.45)'; g.lineWidth = 1.5; for (const x of [-4.1, -9.05]) { g.beginPath(); g.moveTo(ux(x), vy(.95)); g.lineTo(ux(x), vy(.15)); g.stroke(); }
  // ventanilla lateral de la cabina
  { const x0 = ux(-3.05), w = ux(-3.85) - x0, y0 = vy(.8), h = vy(.58) - y0; g.fillStyle = '#121a2c'; g.beginPath(); g.moveTo(x0, y0 + h * .55); g.quadraticCurveTo(x0 + w * .2, y0, x0 + w, y0); g.lineTo(x0 + w, y0 + h); g.lineTo(x0 + w * .15, y0 + h); g.fill(); }
  // La vista alta del iPad también muestra el color del conductor.
  // El vidrio curvo se pinta siguiendo las UV, sin superficies que se solapen.
  g.fillStyle = hc;
  g.fillRect(ux(-.72), 0, ux(-9.9), vy(.9));
  g.fillRect(ux(-.56), vy(.26), ux(-10), vy(.22) - vy(.26));
  g.fillStyle = 'rgba(255,255,255,.66)';
  g.fillRect(ux(-.85), vy(.93), ux(-9.5), 3);
  const glass = g.createLinearGradient(0, 0, 0, vy(.7));
  glass.addColorStop(0, '#5699ba'); glass.addColorStop(.27, '#285277'); glass.addColorStop(1, '#101f37');
  g.fillStyle = glass; g.strokeStyle = '#d2e8f6'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(ux(-1.96), -4); g.quadraticCurveTo(ux(-2.2), vy(.74), ux(-3.67), vy(.74));
  g.lineTo(ux(-3.76), -4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(239,255,255,.45)';
  g.beginPath(); g.moveTo(ux(-2.6), 0); g.lineTo(ux(-3.08), 0); g.lineTo(ux(-3.44), vy(.79)); g.closePath(); g.fill();
  // letras del tren y número de coche
  g.fillStyle = '#1d3b8f'; g.font = '700 22px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ことだま  KOTODAMA', ux(-6.7), vy(.215)); g.fillStyle = '#6a737c'; g.font = '600 14px system-ui'; g.fillText('1', ux(-4.9), vy(.6));
  // suciedad suave abajo
  const dg = g.createLinearGradient(0, vy(.28), 0, vy(.14)); dg.addColorStop(0, 'rgba(90,80,70,0)'); dg.addColorStop(1, 'rgba(90,80,70,.12)'); g.fillStyle = dg; g.fillRect(0, vy(.28), W, vy(.14) - vy(.28)); });
let _lg = null;
const train = (c, st) => { const TH = T(), g = new TH.Group(), FX2 = G.FZ_FX2;
  const body = new TH.Mesh(_lg || (_lg = loftGeo()), new TH.MeshStandardMaterial({ map: liveryTex(c), roughness: .26, metalness: .12 })); body.castShadow = body.receiveShadow = true; g.add(body);
  // faros (y su brillo)
  const lamp = Mt(0xfff6d8, { emissive: 0xfff0c0, emissiveIntensity: 1.4, roughness: .2 }), hq = prof(.3, 0);
  for (const s of [-1, 1]) { const l = mesh(new TH.SphereGeometry(.5, 14, 8), lamp, -1.32, hq.yb + .12, s * hq.a * .86); l.scale.set(.34, .08, .14); l.rotation.y = s * .5; g.add(l);
    if (st && st.glow) { const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xfff2c8, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .7 })); gl.position.set(-1.2, hq.yb + .12, s * hq.a * .9); gl.scale.setScalar(.9); g.add(gl); } }
  // bogies, ruedas, pantógrafo, carenado del techo y faldón entre bogies (una sola malla)
  if (FX2) { const B = FX2.B(), dk = 0x2b2f35, mt = 0x6c7178;
    for (const bx of [-2.4, -8.6]) { B.add('box', bx, .36, 0, 2.0, .2, .9, dk); for (const ax of [-.62, .62]) { for (const s of [-1, 1]) { B.add('cyl12', bx + ax, .23, s * .46, .46, .09, .46, mt, 0, Math.PI / 2); B.add('cyl12', bx + ax, .23, s * .51, .22, .04, .22, 0x9aa0a8, 0, Math.PI / 2); B.add('cyl', bx + ax, .44, s * .42, .14, .16, .14, 0x8a3a2a); } B.add('cyl', bx + ax, .23, 0, .08, .9, .08, mt, 0, Math.PI / 2); }
      for (const s of [-1, 1]) B.add('box', bx, .3, s * .5, 1.7, .08, .05, 0x444a52); }
    // pantógrafo de un brazo: base, aisladores, brazo inferior, brazo superior y zapata con cuernos
    const px = -7, r0 = 1.78; B.add('box', px, r0 + .04, 0, 1.0, .06, .7, 0x50565e); for (const s of [-1, 1]) for (const k of [0, 1, 2]) B.add('cyl12', px - .3 + .6 * (k % 2), r0 + .1 + k * .05, s * .25, .12 - k * .01, .04, .12 - k * .01, 0x9a5a3a);
    const k1 = [px - .45, r0 + .22, 0], k2 = [px + .45, r0 + .85, 0], k3 = [px - .1, r0 + 1.52, 0]; for (const s of [-1, 1]) B.seg([k1[0], k1[1], s * .22], [k2[0], k2[1], s * .08], .035, .03, 0x3a3f46, 'cyl');
    B.seg(k2, k3, .028, .022, 0x3a3f46, 'cyl'); B.seg([k1[0], k1[1], 0], [k2[0] - .2, k2[1] - .2, 0], .015, .015, 0x8a9098, 'cyl'); B.add('box', k3[0], k3[1], 0, .12, .05, 1.0, 0x2a2e34); for (const s of [-1, 1]) B.seg([k3[0], k3[1], s * .5], [k3[0], k3[1] - .12, s * .62], .025, .02, 0x2a2e34, 'cyl');
    for (const s of [-1, 1]) B.add('box', px, r0 + .12, s * .42, 1.3, .18, .04, 0xdfe3e6); // mamparas laterales
    B.add('box', -5.9, r0 - .01, 0, 1.2, .05, .5, 0xd4d8dc); B.add('box', -9.2, r0 - .02, 0, .9, .05, .45, 0xd4d8dc); // tapas en el techo
    g.add(B.mesh({ m: { roughness: .5, metalness: .4 } })); }
  return g; };

// ---------- geometría de rectángulos en el piso (con UV), juntados en una malla ----------
const quads = (L) => { const TH = T(), pos = [], nor = [], uv = [], idx = []; L.forEach(([x0, z0, x1, z1, y, ru = 1, rv = 1]) => { const b = pos.length / 3;
    pos.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); uv.push(0, 0, ru, 0, ru, rv, 0, rv); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
const rep = (t) => { t.wrapS = t.wrapT = T().RepeatWrapping; t.anisotropy = 8; return t; };
// texturas del campo
const sproutTex = () => rep(X().canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); // brotes de arroz en surcos (con transparencia: se ve el agua)
  for (let r = 0; r < 8; r++) { const y0 = r * 32 + 16; for (let x = 6; x < W; x += 15 + Math.random() * 4) { const cx = x + rnd(-2, 2), cy = y0 + rnd(-2, 2); for (let k = 0; k < 6; k++) { g.strokeStyle = pick(['#7fbf4a', '#5fa83a', '#9fd060', '#4a8a2e']); g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + rnd(-7, 7), cy + rnd(-9, 9)); g.stroke(); } g.fillStyle = '#3f7a2a'; g.beginPath(); g.arc(cx, cy, 2.5, 0, 7); g.fill(); } } }));
const riceTex = () => rep(X().canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#5f9a3a'; g.fillRect(0, 0, W, H); // arrozal ya crecido: surcos verdes con luz y sombra
  for (let r = 0; r < 8; r++) { const y0 = r * 32; const gr = g.createLinearGradient(0, y0, 0, y0 + 32); gr.addColorStop(0, '#3e6e26'); gr.addColorStop(.35, '#7fb84a'); gr.addColorStop(.7, '#9ccc5a'); gr.addColorStop(1, '#4a7e2c'); g.fillStyle = gr; g.fillRect(0, y0, W, 32); }
  for (let k = 0; k < 2600; k++) { g.strokeStyle = pick(['#b6dc6a', '#6aa23e', '#4f8a30', '#c8e27a']); g.globalAlpha = .55; g.lineWidth = 1.3; const x = rnd(0, W), y = rnd(0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(4, 9)); g.stroke(); } g.globalAlpha = 1; }));
const grassTex = (base = '#7da653') => rep(X().canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 2200; k++) { g.strokeStyle = pick(['#94bd62', '#6a9446', '#a8cc70', '#5e8a40']); g.globalAlpha = .6; g.lineWidth = 1.2; const x = rnd(0, W), y = rnd(0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - rnd(3, 7)); g.stroke(); }
  g.globalAlpha = .4; for (let k = 0; k < 40; k++) { g.fillStyle = pick(['#fff6c8', '#ffd6e6', '#ffffff']); g.beginPath(); g.arc(rnd(0, W), rnd(0, H), 1.6, 0, 7); g.fill(); } g.globalAlpha = 1; }));
const gravelTex = () => rep(X().canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#8f8a82'; g.fillRect(0, 0, W, H); // balasto: piedra triturada
  for (let k = 0; k < 2400; k++) { const r = rnd(1.2, 3.6); g.fillStyle = pick(['#a8a39a', '#7d786f', '#bdb8ae', '#6e6a63', '#9a8f80']); g.beginPath(); g.ellipse(rnd(0, W), rnd(0, H), r, r * rnd(.6, 1), rnd(0, 3), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.22)'; for (let k = 0; k < 500; k++) g.fillRect(rnd(0, W), rnd(0, H), 1.5, 1.5); }));

// ---------- paisaje: campo japonés con arrozales, casas, bosque y el Fuji ----------
const nieveSurcos = () => rep(X().canvasTex(128,128,g=>{
  const cielo=g.createLinearGradient(0,0,0,128);
  cielo.addColorStop(0,'#bcd6ed'); cielo.addColorStop(1,'#f7fbff');
  g.fillStyle=cielo;g.fillRect(0,0,128,128);
  for (let y=0;y<128;y+=16) {
    const hilo=g.createLinearGradient(0,y,0,y+15);
    hilo.addColorStop(0,'#a4bddca1'); hilo.addColorStop(.4,'#daefffaa'); hilo.addColorStop(.88,'#ffffffbe');
    g.fillStyle=hilo;g.fillRect(0,y,128,16);
  }
}));
const paisShk = (st, sc, n, W2, ZP, nieve) => { const TH = T(), PA = G.FZ_PAIS2, FX2 = G.FZ_FX2, on = !!(PA && PA.on());
  const V = on ? PA.dress(st, sc, nieve ? 'nieve' : 'manana', { at: [-60, -10], tune: { sun: [-25, 30], cl: .5 }, clouds: 8, fogN: 90, fogF: 330, noRays: true, cloudO: { a0: -.6, span: 2.6 } }) : null;
  if (V) { PA.hideFloors(sc, 100); const gm = new TH.Mesh(new TH.PlaneGeometry(900, 900), new TH.MeshStandardMaterial({ map: (() => { const t = nieve ? nieveSurcos() : grassTex(); t.repeat.set(220, 220); return t; })(), roughness: .95 })); gm.rotation.x = -Math.PI / 2; gm.position.y = -.02; gm.receiveShadow = true; sc.add(gm); }
  const sprT = nieve ? nieveSurcos() : sproutTex();
  const riT = nieve ? sprT : riceTex(), grT = nieve ? sprT : grassTex('#82aa58');
  const sprM = new TH.MeshStandardMaterial({ map: sprT, transparent: true, alphaTest: .35, roughness: .8, side: 2 }), riM = new TH.MeshStandardMaterial({ map: riT, roughness: .92 }), lnM = new TH.MeshStandardMaterial({ map: grT, roughness: .95 });
  const land = []; // celdas de tierra (para casas y árboles)
  const paddies = (x0, x1, z0, z1, cw, cd, houses) => { const sp = [], ri = [], ln = [], B = FX2 && FX2.B();
    if (V) V.lake(x1 - x0, z1 - z0, (x0 + x1) / 2, .02, (z0 + z1) / 2, { glit: .15, deep: 0x2f5a66 }); else sc.add(mesh(quads([[x0, z0, x1, z1, .02]]), Mt(0x7fb2c4, { roughness: .2 })));
    for (let x = x0; x < x1 - .1; x += cw) for (let z = z0; z < z1 - .1; z += cd) { const r = Math.random(), a = [x + .25, z + .25, x + cw - .25, z + cd - .25];
      if (houses && r < .2) { ln.push([...a, .06, cw / 3, cd / 3]); land.push([x + cw / 2, z + cd / 2, cw, cd]); } else if (r < .45) ri.push([...a, .1, cw / 4, cd / 4]); else if (r < .9) sp.push([...a, .07, cw / 3.2, cd / 3.2]); }
    if (sp.length) sc.add(new TH.Mesh(quads(sp), sprM)); if (ri.length) { const m = new TH.Mesh(quads(ri), riM); m.receiveShadow = true; sc.add(m); } if (ln.length) { const m = new TH.Mesh(quads(ln), lnM); m.receiveShadow = true; sc.add(m); }
    // bordos (aze): caminitos de tierra con pasto entre los arrozales
    if (B) { for (let z = z0; z <= z1 + .01; z += cd) B.add('box', (x0 + x1) / 2, .07, z, x1 - x0, .18, .5, nieve ? 0x93b2ce : 0x7a9a4a); for (let x = x0; x <= x1 + .01; x += cw) B.add('box', x, .07, (z0 + z1) / 2, .5, .18, z1 - z0, nieve ? 0x93b2ce : 0x86a452);
      const m = B.mesh({ noise: .1, cast: false }); sc.add(m); } };
  const zb = ZP - 6.5; // camino de tierra detrás de la estación
  paddies(-250, 86, zb - 44, zb - 3, 14, 8.2, true); paddies(-250, 86, W2 + 4.5, W2 + 34.5, 14, 7.5, false);
  if (V) V.patch('tierra', 0xb5a07a, 340, 3.2, -82, zb - 1.4, 30);
  // terraplén de pasto junto a las vías y canaleta de cables
  if (FX2) { const B = FX2.B(); B.add('box', -100, .05, W2 + 2.9, 340, .12, 3.2, nieve ? 0xe0f2ff : 0x86ad58); B.add('box', -100, .05, -W2 - 3.6, 340, .12, 3.4, nieve ? 0xe0f2ff : 0x86ad58); B.add('box', -100, .14, W2 + 1.9, 300, .22, .45, 0xa9a59c); B.add('box', -100, .26, W2 + 1.9, 300, .03, .5, 0xbdb9b0);
    sc.add(B.mesh({ noise: .05, cast: false })); }
  if (!V || !FX2) return V;
  // casas de campo (techos de teja y de paja), bodegas kura, árboles y bambú alrededor
  land.sort((a, b) => b[1] - a[1]).forEach(([x, z], k) => { if (x > -18 && x < 26 && z > zb - 12) return; const r = Math.random();
    if (r < .55) V.add(FX2.house({ w: 3.4, d: 2.6, h: 1.4, roof: pick([0x3b4450, 0x4a525c, 0x8a7350]), wood: 0x5a3c24, noren: Math.random() < .4 ? 0x2a4a8a : null }), x + rnd(-2, 2), 0, z + rnd(-1, 1), 1.5, rnd(-.3, .3) + (Math.random() < .5 ? 0 : Math.PI / 2));
    else if (r < .75) V.add(FX2.house({ w: 2.2, d: 2, h: 2.2, wall: 0xf6f2ea, roof: 0x2e343c, wood: 0x2a2420 }), x + rnd(-2, 2), 0, z, 1.3, rnd(-.2, .2));
    for (let q = 0; q < 3; q++) V.tree(nieve ? 'nevado' : pick(['sakura', 'pino', 'cedro', 'bambu', 'verde']), x + rnd(-6, 6), z - rnd(2.5, 4), rnd(4.5, 7.5)); });
  // bosque al fondo, árboles sueltos junto al camino
  V.belt({ kinds: nieve ? ['nevado','cedro'] : ['cedro', 'cedro', 'pino', 'sakura', 'bambu', 'verde'], n: 70, x0: -260, x1: 100, z0: zb - 60, z1: zb - 46, s0: 7, s1: 11 });
  for (let x = -61; x <= 16; x += 5.5) V.tree('sakura', x, zb - 1, 4.8 + Math.sin(x));
  for (let x = -240; x < 80; x += rnd(9, 16)) { if (x > -16 && x < 24) continue; V.tree(nieve ? 'nevado' : pick(['sakura', 'pino', 'verde', 'sakura']), x, zb - rnd(.5, 2.2), rnd(4.2, 6)); }
  // postes de luz de madera con cables a lo largo del camino
  const B = FX2.B(), poles = []; for (let x = -240; x <= 80; x += 22) { const pz = zb - 2.6; B.add('cyl', x, 3, pz, .22, 6, .22, 0x8a7a66); B.add('box', x, 5.6, pz, .1, .1, 1.5, 0x5a4a3a); for (const s of [-.6, 0, .6]) B.add('cyl', x, 5.72, pz + s, .08, .14, .08, 0xe8e2d6); B.add('cyl12', x, 4.9, pz + .25, .4, .55, .4, 0x7a8088); poles.push(x); }
  for (let k = 0; k < poles.length - 1; k++) for (const s of [-.6, 0, .6]) { const a = poles[k], b = poles[k + 1]; let prev = [a, 5.8, zb - 2.6 + s]; for (let q = 1; q <= 6; q++) { const u = q / 6, p = [a + (b - a) * u, 5.8 - Math.sin(u * Math.PI) * .7, zb - 2.6 + s]; B.seg(prev, p, .02, .02, 0x2a2a2a, 'cyl6'); prev = p; } }
  sc.add(B.mesh({ cast: false })); V.add(FX2.pagoda(5), 40, 0, zb - 40, 1.5, -.4); V.add(FX2.gate({ w: 4 }), -60, 0, zb - 38, 1.2, .2);
  // el Fuji nevado de laderas suaves, detrás del campo (como el de antes, pero torneado y con nieve irregular)
  const fj = FX2.fuji(62, 34, { rock: 0x5a6f9e, dark: 0x3f507e }); fj.position.set(-70, -.5, -165); fj.rotation.y = 2.2; sc.add(fj);
  V.flock({ n: 7, r: 160, h: 38 }); V.parts('petalos', { n: 90, box: [60, 10, 26], at: [-20, 0, -4] }); return V; };

// ---------- vías: balasto, durmientes de concreto con sujeciones, rieles; catenaria con postes, ménsulas, aisladores y cables ----------
const XA = -240, XB = 50; // largo de la vía
const tracks = (sc, zs, W2) => { const TH = T(), FX2 = G.FZ_FX2, L = XB - XA, XM = (XA + XB) / 2;
  // balasto: prisma trapecial con textura de piedra
  const pos = [], uv = [], idx = [], prf = [[-1.4, 0], [-.98, .15], [.98, .15], [1.4, 0]];
  zs.forEach((z) => { for (let k = 0; k < 3; k++) { const b = pos.length / 3, [za, ya] = prf[k], [zc, yc] = prf[k + 1];
      pos.push(XA, ya, z + za, XB, ya, z + za, XB, yc, z + zc, XA, yc, z + zc); uv.push(0, k / 3, L / 2.2, k / 3, L / 2.2, (k + 1) / 3, 0, (k + 1) / 3); idx.push(b, b + 2, b + 1, b, b + 3, b + 2); } });
  const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); bg.setIndex(idx); bg.computeVertexNormals();
  const gt = gravelTex(); gt.repeat.set(1, 1); const bal = new TH.Mesh(bg, new TH.MeshStandardMaterial({ map: gt, roughness: 1 })); bal.receiveShadow = true; sc.add(bal);
  // durmientes y sujeciones (instancias: pocas llamadas de dibujo)
  const SP = .62, per = Math.floor(L / SP), cnt = per * zs.length, o = new TH.Object3D();
  const sl = new TH.InstancedMesh(new TH.BoxGeometry(.26, .08, 2.0), new TH.MeshStandardMaterial({ color: 0xc2bdb2, roughness: .85 }), cnt), cl = new TH.InstancedMesh(new TH.BoxGeometry(.16, .05, .1), new TH.MeshStandardMaterial({ color: 0x2a2c30, roughness: .5, metalness: .5 }), cnt * 2);
  let i = 0, j = 0; const c = new TH.Color(); zs.forEach((z) => { for (let k = 0; k < per; k++) { const x = XA + .3 + k * SP; o.position.set(x, .17, z); o.rotation.set(0, rnd(-.01, .01), 0); o.updateMatrix(); sl.setMatrixAt(i, o.matrix); if (sl.setColorAt) sl.setColorAt(i, c.setHSL(.1, .06, rnd(.62, .74))); i++;
      for (const s of [-1, 1]) { o.position.set(x, .22, z + s * .45 + s * .07); o.rotation.set(0, 0, 0); o.updateMatrix(); cl.setMatrixAt(j++, o.matrix); } } });
  sl.receiveShadow = true; sc.add(sl, cl);
  // rieles: alma oxidada, patín y cabeza de acero brillante
  if (FX2) { const B = FX2.B(); zs.forEach((z) => { for (const s of [-1, 1]) { const zr = z + s * .45; B.add('box', XM, .215, zr, L, .02, .15, 0x4a3a30); B.add('box', XM, .25, zr, L, .07, .035, 0x6a4a38); B.add('box', XM, .29, zr, L, .025, .075, 0xd6dade); } });
    const m = B.mesh({ m: { roughness: .32, metalness: .35, flatShading: true }, cast: false }); sc.add(m); }
};
const catenary = (sc, zs, W2) => { const FX2 = G.FZ_FX2; if (!FX2) return; const B = FX2.B(), CW = 3.6, MW = 4.25, BY = 4.9, zp = -W2 - .75, zf = W2 + .9, gal = 0x8c949c, dk = 0x3a3330;
  const px = []; for (let x = XA + 5; x <= XB - 2; x += 12) { if (x > -68 && x < 12) continue; px.push(x); }
  px.forEach((x) => { // poste de celosía (perfil H con travesaños), base de concreto y ménsula que cruza las vías
    B.add('box', x, .3, zp, .7, .6, .7, 0xb0aca4); B.add('box', x, BY / 2 + .3, zp - .08, .26, BY + .3, .06, gal); B.add('box', x, BY / 2 + .3, zp + .08, .26, BY + .3, .06, gal); for (let y = .9; y < BY; y += .55) B.seg([x - .12, y, zp], [x + .12, y + .5, zp], .025, .025, gal, 'cyl6');
    B.add('box', x, BY, (zp + zf) / 2 - .4, .14, .14, zf - zp + .4, gal); B.add('box', x, BY - .55, (zp + zf) / 2 - .4, .1, .1, zf - zp + .1, gal);
    for (let z = zp + .4; z < zf - .3; z += .9) B.seg([x, BY - .55, z], [x, BY, z + .45], .03, .03, gal, 'cyl6'); B.seg([x, BY - 1.6, zp], [x, BY - .55, zp + 1.6], .05, .05, gal, 'cyl6');
    zs.forEach((z) => { for (let k = 0; k < 4; k++) B.add('cyl12', x, BY - .7 - k * .09, z, .17, .05, .17, 0x8a4a2a); B.add('cyl', x, BY - .62, z, .05, .2, .05, dk); B.seg([x, BY - .95, z], [x, MW, z], .02, .02, dk, 'cyl6'); B.seg([x, MW - .1, z], [x - .6, CW + .02, z + .12], .02, .02, gal, 'cyl6'); }); });
  // cables: mensajero con curva entre postes, péndolas y el hilo de contacto recto
  // Catenaria en la vía abierta. Despejar el tramo de frenado y los retratos.
  const sup = [XA, ...px, XB]; zs.forEach((z) => {
    for (let k = 0; k < sup.length - 1; k++) { const a = sup[k], b = sup[k + 1];
      if (a < 0 && b > 0) continue;
      B.add('cyl', (a + b) / 2, CW, z + .08, .035, b - a, .035, dk, 0, 0, Math.PI / 2);
      const ns = Math.max(2, Math.round((b - a) / 3)); let prev = [a, MW, z];
      for (let q = 1; q <= ns; q++) { const u = q / ns, y = MW - Math.sin(u * Math.PI) * .42 * Math.min(1, (b - a) / 12), p = [a + (b - a) * u, y, z]; B.seg(prev, p, .025, .025, dk, 'cyl6'); if (q < ns) B.seg([p[0], CW, z + .04], p, .012, .012, 0x6a6058, 'cyl6'); prev = p; } } });
  sc.add(B.mesh({ m: { roughness: .5, metalness: .55 }, cast: false })); };

// ---------- estación: andén de losas con franja táctil, techo curvo, columnas, letreros, reloj, bancas y máquinas ----------
const PY = .95; // alto del andén
const station = (st, sc, ZP, W2) => { const TH = T(), FX2 = G.FZ_FX2, C = X(), x0 = -11, x1 = 19, XC = (x0 + x1) / 2, LEN = x1 - x0, zf = ZP + 1.3;
  // cuerpo de concreto con sombra bajo el borde, y piso de losas con franja amarilla táctil y línea blanca
  const side = C.canvasTex(512, 64, (g, W, H) => { g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, W, H); for (let k = 0; k < 500; k++) { g.fillStyle = pick(['#a8a398', '#c6c1b7', '#9c978d']); g.fillRect(rnd(0, W), rnd(0, H), 2, 2); } g.fillStyle = '#e9e6df'; g.fillRect(0, 0, W, 10); g.fillStyle = '#6c6860'; g.fillRect(0, H * .62, W, H * .38); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, H * .62, W, 4); for (let x = 0; x < W; x += 64) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 10, 2, H); } }); side.repeat.set(4, 1); rep(side); side.repeat.set(4, 1);
  const plat = mesh(new TH.BoxGeometry(LEN, PY, 2.6), new TH.MeshStandardMaterial({ map: side, roughness: .9 }), XC, PY / 2, ZP); sc.add(plat);
  const top = C.canvasTex(1024, 128, (g, W, H) => { g.fillStyle = '#cfcbc4'; g.fillRect(0, 0, W, H); const s = 17;
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { g.fillStyle = pick(['#d6d2cb', '#c9c5bd', '#d2cec7', '#c3bfb7']); g.fillRect(x + 1, y + 1, s - 2, s - 2); }
    g.fillStyle = '#f2f0ea'; g.fillRect(0, H - 9, W, 9); g.fillStyle = '#e8b81e'; g.fillRect(0, H - 30, W, 15); g.fillStyle = '#f5cd34'; for (let x = 3; x < W; x += 6) for (let y = H - 28; y < H - 16; y += 6) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; g.fillRect(0, H - 40, W, 3); g.fillStyle = '#e8b81e'; for (let x = 60; x < W; x += 170) g.fillRect(x, H - 64, 15, 24); // franja táctil y marcas de puertas
    g.fillStyle = 'rgba(30,60,140,.85)'; g.font = '700 18px system-ui'; g.textAlign = 'center'; for (let x = 120; x < W; x += 170) { g.beginPath(); g.roundRect(x - 13, H - 74, 26, 22, 4); g.fill(); g.fillStyle = '#fff'; g.fillText(String(Math.round((x - 120) / 170) + 1), x, H - 57); g.fillStyle = 'rgba(30,60,140,.85)'; } });
  const tp = mesh(new TH.PlaneGeometry(LEN, 2.6), new TH.MeshStandardMaterial({ map: top, roughness: .8 }), XC, PY + .004, ZP); tp.rotation.x = -Math.PI / 2; sc.add(tp);
  // techo curvo: lámina metálica por arriba y plafón blanco con líneas de luz por debajo
  const R = 8, hw = 1.95, th = Math.asin(hw / R), ry = 4.05, rg = new TH.CylinderGeometry(R, R, LEN + 1, 40, 1, true, Math.PI / 2 - th, th * 2); rg.rotateZ(Math.PI / 2);
  const roofT = C.canvasTex(256, 64, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#8a939c'); gr.addColorStop(.5, '#b4bcc4'); gr.addColorStop(1, '#8a939c'); g.fillStyle = gr; g.fillRect(0, 0, W, H); // lámina con costuras y tragaluz al centro
    g.fillStyle = '#6f7880'; for (let y = 0; y < H; y += 16) g.fillRect(0, y, W, 2); g.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 2; y < H; y += 16) g.fillRect(0, y, W, 1);
    g.fillStyle = '#cfe6f2'; g.fillRect(W * .44, 0, W * .12, H); g.fillStyle = '#7f98a8'; for (let y = 0; y < H; y += 8) g.fillRect(W * .44, y, W * .12, 1); g.fillStyle = '#5f6870'; g.fillRect(W * .44 - 2, 0, 2, H); g.fillRect(W * .56, 0, 2, H); }); rep(roofT); roofT.repeat.set(1, 24);
  const out = new TH.Mesh(rg, new TH.MeshStandardMaterial({ map: roofT, roughness: .45, metalness: .5 })); out.position.set(XC, ry - R, ZP - .15); out.castShadow = true; sc.add(out);
  const ceil = C.canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#eef0f2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d4d8dc'; g.lineWidth = 2; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.fillStyle = '#fffbe8'; g.fillRect(0, H * .3, W, 7); g.fillRect(0, H * .68, W, 7); }); rep(ceil); ceil.repeat.set(5, 1);
  const inn = new TH.Mesh(rg, new TH.MeshStandardMaterial({ map: ceil, roughness: .7, side: TH.BackSide, emissive: 0xfff6e0, emissiveIntensity: .25 })); inn.position.copy(out.position); inn.position.y -= .06; sc.add(inn);
  const B = FX2 && FX2.B(); if (!B) return;
  const zE = ZP - .15 + hw, yE = ry - R * (1 - Math.cos(th)); // borde del techo
  B.add('box', XC, yE - .12, zE, LEN + 1, .3, .08, 0xf4f5f6); B.add('box', XC, yE - .2, zE + .045, LEN + 1, .06, .02, 0x2a8a5a); B.add('box', XC, yE - .12, ZP - .15 - hw, LEN + 1, .3, .08, 0xe4e6e8); // fascia con línea verde
  // columnas blancas con brazos en Y
  for (const x of [-9, -4.5, 4, 8.5, 13, 17.5]) { const zc = ZP - .35; B.add('cyl12', x, PY + .05, zc, .5, .1, .5, 0x9aa0a6); B.add('cyl12', x, (PY + ry - .5) / 2, zc, .2, ry - .5 - PY, .2, 0xf2f3f4); for (const s of [-1, 1]) B.seg([x, ry - .75, zc], [x, yE - .08, zc + s * (hw - .2) + .15], .07, .07, 0xf2f3f4, 'cyl'); B.add('box', x, ry - .45, zc, .5, .12, .5, 0xd8dcdf); }
  // bancas azules, botes de basura, máquinas expendedoras y escalera de bajada con barandal
  for (const x of [6.2, 10.6, 15]) { B.add('box', x, PY + .42, ZP - .8, 1.7, .08, .42, 0x2a5ab8); B.add('box', x, PY + .68, ZP - 1, 1.7, .45, .07, 0x2a5ab8); for (const s of [-1, 1]) B.add('box', x + s * .75, PY + .2, ZP - .85, .07, .4, .4, 0x8a9096); }
  for (const x of [2.6, 12.3]) { B.add('cyl12', x, PY + .4, ZP - .95, .42, .8, .42, 0x7a8288); B.add('cyl12', x, PY + .82, ZP - .95, .45, .06, .45, 0x2a8a5a); }
  for (const s of [-1, 1]) { B.add('box', -8.6, PY + .5, ZP - .35 + s * .7, 3.2, 1, .06, 0xb8c4cc); B.add('box', -8.6, PY + 1.02, ZP - .35 + s * .7, 3.2, .06, .1, 0x8a9096); } B.add('box', -8.6, PY + .01, ZP - .35, 3.2, .04, 1.3, 0x3a3e44);
  for (const x of [x0 + .1, x1 - .1]) { B.add('box', x, PY + .55, ZP, .06, .06, 2.5, 0x8a9096); for (let z = -1.2; z <= 1.21; z += .6) B.add('box', x, PY + .3, ZP + z, .05, .6, .05, 0x8a9096); }
  // varillas que cuelgan los letreros
  const hang = (x, z, w, y) => { for (const s of [-1, 1]) B.add('cyl', x + s * w * .4, (y + yE) / 2, z, .03, yE - y, .03, 0x6a7078); };
  hang(-6.4, zE - .3, 3, 3.35); hang(9.5, zE - .3, 3, 3.35); hang(14.2, ZP + .35, 1.9, 3.25); hang(4.6, ZP + .6, .3, 3.35);
  sc.add(B.mesh({ m: { roughness: .5, metalness: .25 } }));
  // máquinas expendedoras: cuerpo y frente pintado con bebidas
  const vend = (x, c1) => { const ft = C.canvasTex(128, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = '#eaf2fa'; g.fillRect(8, 14, W - 16, 140); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const bx = 14 + k * 21, by = 24 + r * 44; g.fillStyle = pick(['#e8432e', '#2a8a4a', '#f0b21a', '#3a6ad8', '#ffffff', '#8a4a2a']); g.beginPath(); g.roundRect(bx, by, 14, 30, 4); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx + 3, by + 10, 8, 6); g.fillStyle = '#2a2a2a'; g.fillRect(bx, by + 34, 14, 4); }
      g.fillStyle = '#1a1a1a'; g.fillRect(14, 176, 60, 26); g.fillStyle = '#7cf29a'; g.font = '700 14px monospace'; g.fillText('¥130', 22, 195); g.fillStyle = '#2a2a2a'; g.fillRect(16, 214, W - 32, 28); });
    const b = mesh(new TH.BoxGeometry(.9, 1.8, .7), Mt(c1 === '#c8202a' ? 0xc8202a : 0x2a5ab8, { roughness: .4 }), x, PY + .9, ZP - .85); sc.add(b); const f = new TH.Mesh(new TH.PlaneGeometry(.86, 1.72), new TH.MeshStandardMaterial({ map: ft, roughness: .3, emissive: 0xffffff, emissiveIntensity: .12, emissiveMap: ft })); f.position.set(x, PY + .9, ZP - .499); sc.add(f); };
  vend(17.6, '#c8202a'); vend(18.55, '#2a5ab8');
  // letrero de la estación (estilo japonés): nombre grande en hiragana, kanji, romaji y las estaciones vecinas
  const sign = C.canvasTex(1024, 288, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 120px system-ui'; g.fillText('ことだま', W / 2, 92); g.font = '600 40px system-ui'; g.fillStyle = '#333'; g.fillText('言 霊   Kotodama', W / 2, 172);
    g.fillStyle = '#2a8a5a'; g.fillRect(0, 206, W, 30); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W / 2 - 20, 206); g.lineTo(W / 2 + 20, 206); g.lineTo(W / 2, 236); g.fill();
    g.fillStyle = '#1a1a1a'; g.font = '700 34px system-ui'; g.textAlign = 'left'; g.fillText('◀ さくら', 24, 262); g.textAlign = 'right'; g.fillText('ふじ ▶', W - 24, 262); g.strokeStyle = '#c8ccd0'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
  const board = (t, w, h, x, y, z, back = 0x2a2e34) => { const gg = new TH.Group(); gg.add(mesh(new TH.BoxGeometry(w + .1, h + .1, .08), Mt(back, { roughness: .4, metalness: .4 }), 0, 0, -.05)); const f = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); gg.add(f); gg.position.set(x, y, z); sc.add(gg); return gg; };
  board(sign, 3, .85, -6.4, 3.35, zE - .3); board(sign, 3, .85, 9.5, 3.35, zE - .3);
  // tablero de salidas (LED naranja)
  const led = C.canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#0b0b0e'; g.fillRect(0, 0, W, H); g.font = '700 34px monospace'; g.textBaseline = 'middle'; g.fillStyle = '#ffb02a'; g.fillText('のぞみ  12:00  ふじ', 16, 36); g.fillStyle = '#7cf29a'; g.fillText('ひかり  12:10  さくら', 16, 92);
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1); });
  board(led, 1.9, .48, 14.2, 3.25, ZP + .35, 0x1a1c20);
  // reloj de estación
  const ck = C.canvasTex(256, 256, (g, W) => { const c = W / 2; g.fillStyle = '#2a2e34'; g.beginPath(); g.arc(c, c, 128, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(c, c, 116, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a';
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r0 = k % 5 ? 104 : 90; g.lineWidth = k % 5 ? 2 : 7; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * 110, c - Math.cos(a) * 110); g.stroke(); }
    g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 50, c - 4); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 4, c - 92); g.stroke(); g.strokeStyle = '#d8282a'; g.lineWidth = 3; g.beginPath(); g.moveTo(c, c + 20); g.lineTo(c + 60, c - 70); g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(c, c, 9, 0, 7); g.fill(); });
  const cg = new TH.CylinderGeometry(.34, .34, .1, 32); cg.rotateX(Math.PI / 2); const cm = Mt(0x2a2e34, { metalness: .5, roughness: .3 }), cf = new TH.MeshStandardMaterial({ map: ck, roughness: .3, emissive: 0xffffff, emissiveMap: ck, emissiveIntensity: .2 });
  const clock = new TH.Mesh(cg, [cm, cf, cf]); clock.position.set(4.6, 3.25, ZP + .6); sc.add(clock); };

// Una sola señal para todas las vías. La posición y los puntos salen de la
// misma predicción física, tanto en el Express como con lluvia.
const OPEN = -.55, CLOSE = .82; // entrada desde el verde, salida después del azul
const brakeGuide = (x, speed, decel, gold) => {
  const miss = x + speed * speed / (2 * decel);
  const t = miss / Math.max(.01, speed);
  const d = Math.abs(t);
  const offset = d < gold ? .4 * d / gold : d < -OPEN ? .4 + (d - gold) * .8 / (-OPEN - gold) : 1.2 + (d + OPEN) * 1.3 / (CLOSE + OPEN);
  return { t, x: Math.sign(t) * offset };
};
const scores = x => Math.abs(x) < .4 ? 5 : Math.abs(x) <= 1.2 ? 3 : Math.abs(x) < 2.5 ? 1 : 0;
// El rival reacciona a la misma señal que el jugador. Nadie puede
// anticiparla ni pulsar en el primer fotograma del verde.
const reaction = (cpu, rain) => {
  const spread = G.FZ_K(cpu, 'b', rain ? .66 : .58);
  return rnd(Math.max(OPEN + .16, -spread), spread);
};
// Mantener la distancia exacta tanto en 30 como en 60 pasos por segundo.
// La frenada se calcula una sola vez. Un segundo toque no cambia el destino.
const lockBrake = (p, guide) => {
  if (p.target != null || guide.t < OPEN) return false;
  p.emer = guide.t >= CLOSE;
  p.needle = Math.min(CLOSE, guide.t);
  p.target = p.emer ? Math.max(3, p.x + 1) : guide.x;
  p.autoA = p.v * p.v / (2 * Math.max(.1, p.target - p.x));
  return true;
};
const roll = (p, dt, timeout) => {
  const dec = p.target != null ? p.autoA : .8;
  const travel = Math.min(dt, p.v / dec);
  p.x += (p.v - dec * travel * .5) * travel;
  p.v = Math.max(0, p.v - dec * dt);
  if (p.v <= 0 || p.x > 30 || timeout) {
    p.stop = true; p.v = 0;
    if (p.target != null) p.x = p.target;
  }
};
// El cursor de cada conductor se queda clavado en la zona que puntuó.
// La última luz prepara el freno. Un toque casi simultáneo se conserva.
const esperaFreno = t => t >= OPEN - .075 && t < OPEN;
const marcaFreno = t => Math.max(0,Math.min(100,50 + t*50/CLOSE));
const cruzarMarca = (p,guia,t,aceleracion,oro) => {
  if (p.target != null || guia.t < t) return false;
  // Interpolar el cruce exacto. No se regala ni se resta un cuadro al rival.
  const x = p.x - (guia.t - t) * p.v;
  const punto = brakeGuide(x,p.v,aceleracion,oro);
  return lockBrake(p,{x:punto.x,t});
};
// Las tres luces se completan con el dorado. Antes, el último
// aviso coincidía con el verde y sugería frenar antes de tiempo.
const lucesFreno = (t, centro) => centro ? 3 : t >= 0 ? 0 :
  t >= OPEN-.52 ? 2 : t >= OPEN-1.04 ? 1 : 0;
// El hielo concede un intento de corregir al soltar un freno muy temprano.
// El segundo toque sigue con la misma física. No corrige un fallo tardío.
const ensayarHielo = (p,t,oro) => !p.ensayo && t>=OPEN && t<=-oro;
const cab = document.createElement('style');
cab.textContent = `
#fzov .fz-tag.fz-cab:not(:empty){padding:0;box-sizing:border-box;width:clamp(25px,4vmin,37px);aspect-ratio:1;border:2px solid white;border-radius:50%;background:radial-gradient(at 40% 20%,white,var(--c) 77%);box-shadow:0 0 0 2px var(--c),0 3px 4px #10214699}
.fz-cab img{width:100%;height:100%;object-fit:contain}
.fz-cab:after{content:'';position:absolute;bottom:-8px;left:calc(50% - 6px);border:6px solid transparent;border-top-color:var(--c);border-bottom:none}
.shk-hud{position:absolute;top:calc(env(safe-area-inset-top) + 16px);left:50%;transform:translateX(-50%);z-index:7;pointer-events:none;width:min(90vw,490px);color:white;text-align:center;font:900 clamp(15px,2.5vmin,22px)/1.1 system-ui;font-variant-numeric:tabular-nums}
.shk-panel{padding:.42em .75em .68em;background:linear-gradient(155deg,#224581,#122047 75%);border:.14em solid #fff;border-radius:1em;box-shadow:inset 0 -4px #090e303d,0 4px 0 #0b1f40,0 8px 14px #13274744}
.shk-heading{display:flex;align-items:center;justify-content:space-between;gap:6px}
.shk-heading small{font-weight:800;font-size:.8em;color:#d5eaff}
.shk-lights{display:flex;gap:.26em;border-radius:1em;background:#081833;padding:.23em;border:1px solid #fff5}
.shk-lights i{display:block;width:.87em;height:.87em;border-radius:50%;background:radial-gradient(at 35% 25%,#6884a8,#233453 63%);box-shadow:inset 0 2px 3px #0004}
.shk-lights .lit{background:radial-gradient(at 35% 25%,#fffde4,#ffad22 63%);box-shadow:0 0 8px #ffc145}
.shk-lights.on .lit{background:radial-gradient(at 35% 25%,#fff,#28ef9f 65%);box-shadow:0 0 8px #27ff9d}
.shk-centro .shk-panel{border-color:#ffe275;box-shadow:0 0 0 3px #643923,0 0 18px #ffe988,inset 0 -5px #090e306d}
.shk-centro .shk-heading strong{outline:2px solid #fff4c8}
.shk-lights.on i:last-child{outline:2px solid white}
.shk-heading strong{font:inherit;padding:.2em .65em;background:#345997;border-radius:.65em}
.shk-heading .shk-now{background:linear-gradient(#fff9a1,#ffc23e);color:#412106;box-shadow:0 0 13px #ffdc5a8a}
.shk-rail{position:relative;margin-top:.68em;display:grid;grid-template-columns:1fr var(--green) var(--gold) var(--green) 1fr;height:1.28em;background:#59bcff;border-radius:.55em;box-shadow:0 0 0 3px #081834}
.shk-rail b{display:grid;place-items:center;color:#112342;font-size:.84em;border-radius:inherit;background:linear-gradient(#fff6,transparent 48%,#0001)}
.shk-rail b:first-child{background:#274574;color:#ccedff;border-radius:.55em 0 0 .55em;letter-spacing:.07em}
.shk-rail b:nth-child(even){background-color:#52e5a7;border-radius:0}
.shk-rail b:nth-child(3){color:#632900;font-size:1em;background-color:#ffcc3f;box-shadow:0 0 0 2px white,0 0 15px #ffc442;z-index:1;border-radius:.24em}
.shk-centro .shk-rail b:nth-child(3){background:#fff8af;box-shadow:0 0 0 3px #ffd64f,0 0 20px #ffd663}
.shk-rail b:nth-child(3):before,.shk-rail b:nth-child(3):after{position:absolute;top:50%;transform:translateY(-50%);font-size:.84em;color:#995612}
.shk-rail b:nth-child(3){position:relative}
.shk-rail b:nth-child(3):before{content:'›';left:10%}
.shk-rail b:nth-child(3):after{content:'‹';right:10%}
.shk-rail i{position:absolute;z-index:2;top:-.2em;bottom:-.2em;width:3px;margin-left:-1.5px;border-radius:4px;background:white;box-shadow:0 0 0 2px #142041}
.shk-rail i:before{content:'';position:absolute;width:0;height:0;left:50%;transform:translateX(-50%);top:-.42em;border-style:solid;border-width:.52em .38em 0;border-color:#fff transparent transparent;filter:drop-shadow(0 2px #142041)}
.shk-rail em{position:absolute;z-index:3;top:100%;transform:translateX(-50%);width:.84em;height:.84em;border-radius:50%;background:var(--piloto);box-shadow:0 0 0 1px #0b1738;border:2px solid white}
.shk-rail em:before{content:'';position:absolute;bottom:98%;width:2px;left:calc(50% - 1px);height:1.32em;background:var(--piloto);box-shadow:0 0 0 1px #0d214c}
.shk-rail:has(em){margin-bottom:.5em}
.shk-results{display:flex;justify-content:center;gap:1.4%;margin-top:.5em}
.shk-results div[data-win]{background:linear-gradient(150deg,#66400e,#27152b);box-shadow:0 0 0 2px #ffed9a,0 0 12px #ffc743}
.shk-results span{display:block;font-weight:800;font-size:max(.74em,11px);color:#d9edff;margin:.15em 0 .35em}
.shk-results img{border-radius:50%;background:radial-gradient(ellipse at 40% 35%,#fff,var(--c))}
.shk-results strong{display:block;font-size:1.06em;line-height:1.25;color:#fff}
.shk-results div{flex:1;min-width:0;border:3px solid var(--c);border-radius:.8em;background:linear-gradient(#283e74,#132045);box-shadow:0 4px #0c1736;padding:.24em .1em .4em}
.shk-results img{height:1.75em;width:1.75em;object-fit:contain;vertical-align:middle}
.shk-results b{font-size:1.05em;color:#ffe074;vertical-align:middle}
.shk-results small{display:block;font-size:.8em;margin-top:.24em}
.shk-note{display:inline-block;padding:.4em .92em;color:#fff5ca}
#fzov .fz-pad.tap[data-shk="go"]{box-shadow:0 0 0 5px #fff79c,0 0 22px 10px #ffb430!important}
#fzov .fz-pad.tap[data-shk="go"]>b{background:#ffdb52;color:#331b08;text-shadow:none}
#fzov .fz-pad.tap[data-shk="done"]>b{background:#102647;color:#ffe586}
#fzov .fz-pad.tap[data-shk="wait"]>b{background:#142c56}
#fzov .fz-pad.tap[data-shk="early"]>b{background:#fff;color:#672d0c;text-shadow:none}
#fzov .fz-cab .shk-mark{display:grid;position:absolute;inset:0;place-items:center;background:#143462;border-radius:50%;color:#fff;font-size:clamp(12px,2vmin,17px);text-shadow:0 1px 2px #120d1f88}
#fzov .fz-cab .shk-mark.gold{background:linear-gradient(#fff8c3,#ffc236);color:#572700;text-shadow:none}
#fzov .fz-pad.tap[data-shk="result"]{visibility:hidden}
@media(prefers-reduced-motion:no-preference){
.shk-heading .shk-now,.shk-results div,.shk-mark{animation:shk-pop .26s ease-out}
@keyframes shk-pop{0%{transform:scale(.82)}65%{transform:scale(1.06)}}
}
@media(max-width:680px){.shk-hud{top:calc(env(safe-area-inset-top) + 55px)}}
@media(max-height:520px){.shk-hud{width:min(55vw,375px);top:calc(env(safe-area-inset-top) + 8px);font-size:14px}}
.shk-hud.shk-shared{left:calc(env(safe-area-inset-left) + 10px);width:min(36vw,390px);transform:none;font-size:clamp(14px,2vmin,18px);top:calc(env(safe-area-inset-top) + 24px)}
@media(orientation:portrait){.shk-hud.shk-shared{left:50%;transform:translateX(-50%);width:min(90vw,450px);top:calc(env(safe-area-inset-top) + 21vh)}}
@media(max-height:520px){.shk-hud.shk-shared{top:calc(env(safe-area-inset-top) + 10px)}.shk-results{margin-top:.28em}.shk-results img{height:1.45em;width:1.45em}}
`;
document.head.appendChild(cab);
const cabView = (P, players) => {
  const C = X(), root = document.getElementById('fzov'), box = document.createElement('div');
  const humans = P.filter(p => !p.cpu);
  const pads = root.querySelectorAll('.fz-pads:last-child .fz-pad');
  P.forEach((p, i) => {
    const c = players[i].c;
    p.photo = c.pj ? C.pjCut(c.pj) : C.img(c);
    if (!p.cpu) {
      p.pad = pads[humans.indexOf(p)];
      const img = p.pad?.querySelector('img');
      if (img) img.src = p.photo;
    }
  });
  box.className = 'shk-hud';
  box.hidden = true;
  root.appendChild(box);
  let needle, message, lights, double;
  const pad = (p, state, label) => {
    if (!p.pad) return;
    if (p.pad.dataset.shk !== state) p.pad.dataset.shk = state;
    if (p.label && p.label.textContent !== label) p.label.textContent = label;
  };
  humans.forEach(p => { p.label = p.pad?.querySelector('b'); pad(p, 'wait', 'Espera'); });
  const note = text => {
    box.classList.remove('shk-shared');
    box.innerHTML = '<div class="shk-panel shk-note"></div>';
    box.firstChild.textContent = text;
    box.hidden = false;
  };
  const begin = (title, x2, gold) => {
    double = x2;
    box.classList.toggle('shk-shared', humans.length > 1);
    box.innerHTML = '<div class="shk-panel"><div class="shk-heading"><small>' + title + '</small><div class="shk-lights" aria-hidden="true"><i></i><i></i><i></i></div><strong>Espera</strong></div>' +
      '<div class="shk-rail"><b>›››</b>' + [3, 5, 3, 1].map(v => '<b>' + (x2 ? v * 2 : v) + '</b>').join('') + '<i></i></div></div>';
    box.style.setProperty('--green', (-OPEN - gold) * 50 / CLOSE + '%');
    box.style.setProperty('--gold', gold * 100 / CLOSE + '%');
    const vias = humans.length ? humans : P;
    for (const p of vias) {
      p.pin = document.createElement('em');
      p.pin.hidden = true;
      p.pin.style.setProperty('--piloto',C.COLS[P.indexOf(p)]);
      box.querySelector('.shk-rail').appendChild(p.pin);
    }
    lights = box.querySelector('.shk-lights');
    needle = box.querySelector('.shk-rail i');
    message = box.querySelector('strong');
    box.hidden = false;
  };
  const tick = (t, text, ready, centro) => {
    box.classList.toggle('shk-centro', centro);
    if (message.textContent !== text) message.textContent = text;
    const ya=centro || (ready && t>=0);
    if (message.classList.contains('shk-now') !== ya) message.classList.toggle('shk-now', ya);
    if (lights.classList.contains('on') !== centro) lights.classList.toggle('on',centro);
    const nLuces=lucesFreno(t,centro);
    for (let i = 0; i < 3; i++) {
      const lamp = lights.children[i], on = i<nLuces;
      if (on !== lamp.classList.contains('lit')) lamp.classList.toggle('lit', on);
    }
    let libres = 0;
    for (const p of (humans.length ? humans : P)) {
      if (p.target == null) libres++;
      else if (p.pin.hidden && !p.emer) {
        p.pin.style.left = marcaFreno(p.needle) + '%'; p.pin.hidden = false;
      }
    }
    needle.hidden = !libres;
    const left = marcaFreno(t) + '%';
    if (needle.style.left !== left) needle.style.left = left;
    humans.forEach(p => {
      if (p.target != null) {
        const gain = scores(p.target) * (double ? 2 : 1);
        pad(p, 'done', p.emer ? 'Seguro' : '+' + gain + (gain === 1 ? ' pt' : ' pts'));
      } else if (p.held) pad(p, 'early', 'Suelta');
      else if (p.ensayo) pad(p, centro?'go':'wait',centro?'¡Otra vez!':'Repite');
      else if (ready) pad(p, ya?'go':'wait', centro ? '¡FRENA!' : t < 0 ? 'Ya casi' : '¡Ahora!');
      else if (p.early > 0) pad(p, 'early', 'Aún no');
      else pad(p, 'wait', t < OPEN - 1.04 ? 'Espera' : 'Prepara');
    });
  };
  const result = final => {
    humans.forEach(p => { if (p.pad) p.pad.dataset.shk = 'result'; });
    const p = humans[0];
    const top = Math.max(...P.map(p => p.pts));
    const closest = Math.min(...P.filter(p => p.pts === top).map(p => Math.round(p.err * 100)));
    const tie = final && P.filter(p => p.pts === top).length > 1;
    note(tie ? 'A igual puntaje gana el menor error total' : final ? 'Llegada · Puntos dobles' : humans.length !== 1 ? 'Puntos de la ronda' : p.emer ? 'Pulsa al ver ¡FRENA!' : scores(p.x) === 5 ? '¡Parada perfecta!' :
      p.x < 0 ? '¡Casi! Espera un poco más' : '¡Casi! Pulsa un poco antes');
    const row = document.createElement('div');
    row.className = 'shk-results';
    P.forEach((p, i) => {
      const card = document.createElement('div'), img = new Image();
      card.style.setProperty('--c', C.COLS[i]);
      if (final && p.pts === top && Math.round(p.err * 100) === closest) card.dataset.win = '';
      const advice = p.emer ? 'Sin tocar' : scores(p.x) === 5 ? '¡Perfecto!' : p.x < 0 ? 'Pronto' : 'Tarde';
      const error = Math.round((tie ? p.err : Math.abs(p.x)) * 100);
      card.innerHTML = '<b> +' + p.gain + '</b><span>' + (tie ? error + ' cm' : p.emer ? advice : advice + ' · ' + error + ' cm') + '</span>' +
        '<strong>Total ' + p.pts + '</strong>';
      img.alt = players[i].name; img.src = p.photo;
      card.prepend(img); row.appendChild(card);
      G.FZ_MEDALLON?.(img,players[i].c?.pj,players[i])?.(p.emer?'pena':scores(p.x)===5?'triunfo':scores(p.x)===3?'alegria':'susto');
    });
    box.appendChild(row);
  };
  return { begin, tick, result,
    reset: () => humans.forEach(p => pad(p, 'wait', 'Espera')),
    hide: () => { box.hidden = true; },
    rm: () => box.remove()
  };
};
// El aviso se adelanta en función de la adherencia real, sin acortar la
// ventana de reacción. Incluso a velocidad máxima hay tiempo para prepararse.
const trenesDeNieve = [
  { t:'Tren 1 · Primera nevada', s:'Prueba el freno en el dorado', v:27, A:11.5, label:'1/3 · Nieve' },
  { t:'Tren 2 · ¡Hielo!', s:'Si tocas en el primer verde, repite en dorado.', v:30, A:7.2, rain:true, label:'2/3 · Hielo' },
  { t:'Tren 3 · Nieve polvo', s:'El último tren vale doble', v:35, A:11, x2:true, label:'3/3 · Nieve' }
];
MINI.shinkansen = { n: '¡Frena el Shinkansen!', e: '駅',
  d: 'Mira las tres luces. Al ver ¡FRENA!, toca una vez con la aguja en el dorado. El tren completa la frenada solo. El centro dorado vale 5 puntos, el verde 3 y el azul 1. Con lluvia, la señal aparece antes. El último tren vale doble.',
  how: () => 'Tres luces verdes · Un toque en el dorado',
  noDress: true,
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8ecbff', '#d4ecff', '#fff6e6'); st.setScene(sc);
    const still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const n = S0.pl.length, LZ = 3.4, X0 = -150, W2 = (n * LZ) / 2, ZP = -W2 - 1.6; // ZP: andén detrás de la última vía
    st.look(V3(0, 1, -1), 16, 12); st.camP.copy(st.camT); // mientras cargan los personajes, ya se ve la meta
    const nieve=st.edicion==='g:shinkansen';
    F.floor(sc, nieve ? 0xedefff : 0x9bbf7a, 420); if (sc.fog) { sc.fog.near = 90; sc.fog.far = 330; }
    const zs = []; for (let i = 0; i < n; i++) zs.push((i - (n - 1) / 2) * LZ);
    paisShk(st, sc, n, W2, ZP, nieve); tracks(sc, zs, W2); catenary(sc, zs, W2); station(st, sc, ZP, W2);
    const board = (txt, bg, w = 1.9, h = .95, fs = 78, cw = 256) => { const t = C.canvasTex(cw, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg); gr.addColorStop(1, '#00000022'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, W, H * .42);
      g.lineWidth = 10; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(8, 8, W - 16, H - 16, 14); g.stroke(); g.font = `900 ${fs}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillText(txt, W / 2 + 3, H / 2 + 7); g.fillStyle = '#fff'; g.fillText(txt, W / 2, H / 2 + 4);
      if (txt === 'ESTACIÓN') {
        // Dos rosetas de cinco pétalos sobre el esmalte del cartel.
        for (const x of [54, W - 54]) {
          g.save(); g.translate(x, H / 2); g.fillStyle = '#ffde80';
          for (let i = 0; i < 5; i++) { g.rotate(2 * Math.PI / 5); g.beginPath(); g.ellipse(0, -17, 8, 12, 0, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = '#eb734d'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); g.restore();
        }
      }
    });
      return new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshBasicMaterial({ map: t })); };
    // Las placas se giran junto con los soportes para que, en vertical,
    // se lea la distancia en vez de ver solo el canto de la señal.
    const signs = [];
    for (let d = 10; d <= 60; d += 10) {
      const post = new TH.Group(), face = board(d + ' m', d <= 20 ? '#e0402a' : d <= 40 ? '#e8a21a' : '#2f8f4e');
      post.position.set(-d, 0, W2 + 1.3); face.position.y = 1.25;
      post.add(face, mesh(new TH.BoxGeometry(2.02, 1.07, .06), Mt(0x5a6068, { metalness: .5, roughness: .4 }), 0, 1.25, -.04));
      for (const side of [-1, 1]) post.add(mesh(new TH.CylinderGeometry(.05, .05, 1.3, 8),
        Mt(0x8a9098, { metalness: .6, roughness: .35 }), side * .75, .65, -.08));
      sc.add(post); signs.push(post);
    }
    // ===== META muy clara: zona de parada pintada en cada vía + cortina dorada + letrero grande =====
    const zone = (z) => { const g = new TH.Group(); g.position.set(0, .22, z); // pintada sobre la vía (encima de los durmientes)
      const band = (w, c, y) => { const m = new TH.Mesh(new TH.PlaneGeometry(w, 1.5), new TH.MeshBasicMaterial({ color: c, transparent: true, opacity: .9 })); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m; };
      band(5, 0x4aa8ff, .06); band(2.4, 0x48d17a, .07); const gold = band(.8, 0xffd23a, .08);
      const ck = C.canvasTex(32, 128, (q, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 2; x++) { q.fillStyle = (x + y) % 2 ? '#111' : '#fff'; q.fillRect(x * 16, y * 16, 16, 16); } });
      const line = new TH.Mesh(new TH.PlaneGeometry(.16, 1.5), new TH.MeshBasicMaterial({ map: ck })); line.rotation.x = -Math.PI / 2; line.position.y = .09; g.add(line);
      // flechas en la vía antes de la zona (te dicen «ya viene»)
      const arrows = [], ar = C.canvasTex(128, 128, (q) => { q.fillStyle = '#fff'; q.beginPath(); q.moveTo(20, 14); q.lineTo(70, 14); q.lineTo(118, 64); q.lineTo(70, 114); q.lineTo(20, 114); q.lineTo(68, 64); q.fill(); });
      for (let k = 1; k <= 4; k++) { const a = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: ar, transparent: true, opacity: .75, depthWrite: false })); a.rotation.x = -Math.PI / 2; a.position.set(-2.5 - k * 2.6, .07, 0); g.add(a); arrows.push(a.material); }
      sc.add(g); return { g, gold, arrows }; };
    const curtain = new TH.Mesh(new TH.PlaneGeometry(n * LZ + .4, 2.6), new TH.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .22, side: 2, depthWrite: false, blending: TH.AdditiveBlending })); curtain.rotation.y = Math.PI / 2; curtain.position.set(0, 1.3, 0); sc.add(curtain);
    // El arco queda más allá de la frenada. Nunca debe tapar la nariz del tren.
    const gate = 8;
    if (G.FZ_FX2) {
      const b = G.FZ_FX2.B();
      for (const side of [-1, 1]) {
        const z = side * (W2 + .8);
        b.add('cyl12', gate, 2.5, z, .34, 5, .34, 0xdd382c);
        b.add('cyl12', gate, .4, z, .46, .8, .46, 0x1d3252);
        for (const y of [.88, 4.38, 4.76]) b.add('cyl12', gate, y, z, .43, .12, .43, 0xffbd49);
      }
      b.add('box', gate, 4.64, 0, .2, .2, n * LZ + 2.45, 0xe85430);
      b.add('box', gate, 5, 0, .43, .32, n * LZ + 3, 0xc8262d);
      b.add('box', gate, 5.23, 0, .6, .14, n * LZ + 3.35, 0x172a40);
      for (let j = 0; j < n; j++) {
        const z = zs[j];
        for (const side of [-1, 1]) {
          b.add('box', -70, .225, z + side * 1.03, 166, .025, .12, col(j));
          b.add('box', -70, .225, z + side * 1.14, 166, .022, .05, 0xfffaf0);
          b.add('cyl12', gate, 4.35, z + side, .38, .48, .38, col(j));
          for (const y of [4.06, 4.6]) b.add('cyl12', gate, y, z + side, .3, .08, .3, 0x32293c);
        }
      }
      sc.add(b.mesh({ cast: false }));
    }
    const big = board('ESTACIÓN', '#183c6c', 5.4, 1.35, 64, 512);
    big.position.set(-3, 4.74, ZP + .6); big.rotation.x = -.34; sc.add(big);
    // pasajeros darumas en el andén que festejan los ¡PERFECTO!
    const fans = []; if (G.FZ_DARUMA3D) for (let k = 0; k < 6; k++) { try { const d = G.FZ_DARUMA3D({ col: [0xd8282a, 0xf2f2ee, 0xe8b21a, 0x2a6fd8, 0xd8282a, 0x3aa65a][k], s: .42, lite: true }); d.position.set(-3 + k * 1.4, PY, ZP - .2); sc.add(d); fans.push(d); } catch (_) { } }
    const hop = () => fans.forEach((d, k) => { const t0 = performance.now() + k * 60; st.fx.push({ obj: new TH.Object3D(), upd: (now) => { const q = (now - t0) / 500; if (q > 0 && q < 1) d.position.y = PY + Math.sin(q * Math.PI) * .7; else if (q >= 1) d.position.y = PY; return q < 1.05; } }); });

    // Las vías conservan su anchura y el contraste de cada color. Los
    // ventisqueros y los muñecos quedan fuera de la zona de circulación.
    if (nieve && G.FZ_FX2) {
      const b = G.FZ_FX2.B();
      for(let i=0;i<98;i++){
        const x=-175+2*i, h=.26+.11*Math.sin(i*5);
        for(const d of [-1,1]) {
          const z=d*(W2+2.96);
          if (d===-1 && x>-22) continue;
          b.add('sph',x,.15,z,3.48,h*2.3,2.64,0xf3fcff);
          b.add('sph',x+.54,.08,z-d*.93,2.1,h*1.51,1.41,0xcadffb);
        }
        if(i%6!==0)continue;
        const z=-W2-3.7;
        if(x>-22) continue;
        const bufanda = i%12 ? 0xea433c:0x2377ca;
        b.add('sph',x,.71,z,1.55,1.47,1.55,0xcdeaff);
        b.add('sph',x,1.66,z,1.16,1.16,1.16,0xf5fbff);
        b.add('cyl12',x,1.29,z,1.12,.22,1.12,bufanda);
        b.add('box',x+.23,1.02,z+.66,.22,.6,.13,bufanda);
        b.add('cyl12',x,2.19,z,.87,.44,.87,bufanda);
        for(const j of [-1,1]) b.add('sph',x+.22*j,1.78,z+.5,.13,.15,.13,0x302941);
        b.add('sph',x,1.58,z+.6,.21,.22,.34,0xff7716);
      }
      sc.add(b.mesh({cast:false}));
    }
    // El plano de precipitación acompaña la cámara. La nieve usa un solo
    // lote de copos, también sobre los tramos ya recorridos.

    const RN = nieve ? 680 : 1800, rg = new TH.BufferGeometry(), rp = new Float32Array(RN * 3); rg.setAttribute('position', new TH.Float32BufferAttribute(rp, 3)); const rpa = rg.attributes.position;
    const dropT = nieve ? C.canvasTex(32,32,q=>{
      const copo=q.createRadialGradient(16,16,1,16,16,16);
      copo.addColorStop(0,'#fff');copo.addColorStop(.52,'#ffffffed');copo.addColorStop(1,'#c4faff00');
      q.fillStyle=copo;q.fillRect(0,0,32,32);
    }) : C.canvasTex(32, 64, (q) => { const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(220,235,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,.95)'); q.fillStyle = gr; q.fillRect(14, 0, 4, 64); });
    const rain = new TH.Points(rg, new TH.PointsMaterial({ map: dropT, size: nieve ? .27 : 1.5, transparent: true, opacity: .9, depthWrite: false })); rain.visible = false; rain.frustumCulled = false; sc.add(rain);
    const rainAt = (cx) => { for (let k = 0; k < RN; k++) { rpa.array[k * 3] = cx + rnd(-40, 40); rpa.array[k * 3 + 1] = rnd(0, 14); rpa.array[k * 3 + 2] = rnd(-W2 - 8, W2 + 8); } rpa.needsUpdate = true; };
    const rainStep = (dt, cx) => { const a = rpa.array; for (let k = 0; k < RN; k++) { const o = k * 3; if (nieve) {
        a[o] -= dt*(.8+.36*Math.sin(k+a[o+1]*1.7));
        if (a[o]<cx-40) a[o]+=80;
        a[o+1]-=dt*(1.65+k%5*.3);
      } else a[o + 1] -= dt * 24; if (a[o + 1] < 0) { a[o + 1] += 14; a[o] = cx + rnd(-40, 40); } } rpa.needsUpdate = true; };

    const targetTex = C.canvasTex(128, 128, q => {
      q.translate(64, 64);
      for (const color of ['#182849', '#fff']) {
        q.strokeStyle = color; q.lineWidth = color === '#fff' ? 6 : 13;
        q.beginPath(); q.arc(0, 0, 43, 0, Math.PI * 2); q.stroke();
        for (let i = 0; i < 4; i++) {
          q.beginPath(); q.moveTo(28, 0); q.lineTo(57, 0); q.stroke(); q.rotate(Math.PI / 2);
        }
      }
      q.fillStyle = '#ffd04a'; q.beginPath(); q.arc(0, 0, 11, 0, Math.PI * 2); q.fill();
    });
    const P = []; for (let i = 0; i < n; i++) { const z = zs[i];
      const zn = zone(z), tr = train(col(i), st); tr.position.set(X0, RT, z); sc.add(tr);
      // Mirilla plana, fijada en cuanto entra la orden. Un solo plano por vía.
      const gd = mesh(new TH.PlaneGeometry(2.2, 2.2), new TH.MeshBasicMaterial({
        map: targetTex, transparent: true, depthWrite: false
      }), 0, RT + .065, z);
      gd.rotation.x = -Math.PI / 2; gd.castShadow = false; gd.visible = false; sc.add(gd);
      const pilot = new TH.Group(), mon = await C.makeMon(S0.pl[i].c, 1.13);
      pilot.position.set(-4.75, 1.78, 0); pilot.add(mon); tr.add(pilot);
      const tag = new TH.Group(); tag.position.set(.35, 1.3, 0); tag.userData.tagY = .4; tr.add(tag);
      P.push({ tr, mon, z, zn, gd, tag, pilot, pts: 0, err: 0, cpu: G.FZ_CPU(S0.pl[i]), held: false });
    }
    // Una baliza para cada tercer travesaño. Pintamos sobre la nieve el
    // semáforo del cuadro de mandos sin añadir luces ni ocultar los trenes.
    let balizas;
    if(nieve) {
      const marca=C.canvasTex(128,128,g=>{
        const luz=g.createRadialGradient(64,64,29,64,64,64);
        luz.addColorStop(0,'#ffffffff');luz.addColorStop(.63,'#ffffff77');luz.addColorStop(1,'#ffffff00');
        g.fillStyle=luz;g.fillRect(0,0,128,128);
        g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';g.lineWidth=13;
        for(const x of [38,74]){
          g.beginPath();g.moveTo(x-15,32);g.lineTo(x+14,64);g.lineTo(x-15,96);g.stroke();
        }
      });
      const placa=new TH.PlaneGeometry(1.78,1.75);placa.rotateX(-Math.PI/2);
      const panel=new TH.InstancedMesh(placa,new TH.MeshBasicMaterial({map:marca,transparent:true,depthWrite:false}),n*3);
      const alza=new TH.Matrix4(), matiz=new TH.Color();
      panel.frustumCulled=false;sc.add(panel);sc.userData.kUp?.add(panel);
      balizas=(gold,activo)=>{
        panel.visible=activo;
        if(!activo)return;
        P.forEach((p,i)=>{
          const listo=p.target==null&&p.needle!=null,centro=listo&&Math.abs(p.needle)<gold;
          const luces=listo?lucesFreno(p.needle,centro):0;
          for(let j=0;j<3;j++){
            const k=i*3+j;
            panel.setMatrixAt(k,alza.makeTranslation(p.x+2.7+j*2.25,RT+.064,p.z));
            panel.setColorAt(k,matiz.setHex(!listo || j>=luces?0x4a77a5:centro?0xffb71b:0x00b58d));
          }
        });
        panel.instanceColor.needsUpdate=true;panel.instanceMatrix.needsUpdate=true;
      };
      panel.visible=false;
    }
    const tg = F.tags(st, P.map(p => p.tag), 'sm fz-cab');
    // cámara que SIEMPRE encuadra a todos los trenes y la meta (x = 0)
    const up = V3(0, 1, 0), dirL = V3(-.49, .97, 1.04).normalize(), dirP = V3(-1, 1.52, .12).normalize();
    // Proyectar las esquinas una sola vez. Al alejar la cámara solo cambia
    // la profundidad, así que el margen da la distancia sin búsquedas por fotograma.
    const c = V3(), v = V3(), f = V3(), right = V3(), vertical = V3();
    const fit = xs => {
      const lo = Math.min(...xs), hi = Math.max(...xs), dir = st.portrait ? dirP : dirL;
      const yaw = st.portrait ? -1.45 : 0;
      if (signs[0].rotation.y !== yaw) signs.forEach(post => { post.rotation.y = yaw; });
      c.set((lo + hi) / 2, 1.1, -.5);
      f.copy(dir).negate(); right.crossVectors(f, up).normalize(); vertical.crossVectors(right, f);
      const tv = Math.tan(st.cam.fov * Math.PI / 360), ta = tv * st.cam.aspect;
      let distance = 6;
      const include = (x, y, z) => {
        v.set(x, y, z).sub(c);
        const depth = Math.max(1, Math.abs(v.dot(right)) / (.86 * ta), Math.abs(v.dot(vertical)) / (.74 * tv));
        distance = Math.max(distance, depth - v.dot(f));
      };
      for (const x of [lo, hi]) for (const z of [ZP - 1, W2 + 1.4]) {
        include(x, 0, z); include(x, 3, z);
      }
      st.camAt.copy(c); st.camT.copy(c).addScaledVector(dir, distance);
    };
    // Antes, al acercarse a la estación el plano se abría hasta 80 metros.
    // Mantener la misma escala de lectura al llegar la señal, incluso con lluvia.
    const frame = (zoom = 0) => {
      let lo = Infinity, hi = -Infinity;
      for (const p of P) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }
      const k = still ? 0 : zoom;
      fit([lo - 12 + 2 * k, hi + 12 - 6 * k]);
    };
    P.forEach(p => { p.x = X0; });
    // presentación: primero la META de cerca, luego el tren lejos
    fit([-6, 6]); st.camP.copy(st.camT); tg.place();
    let hielo=false, braking = false, decel = 15, gold = .32;
    const point = p => brakeGuide(p.x, p.v, decel, gold);
    // La señal abre la entrada. Una pulsación durante la cuenta o mantener
    // pulsado desde la salida nunca gasta el intento de ese jugador.
    const off = H5().holdPads(S0.pl, (i, down) => {
      const p = P[i];
      p.held = down;
      if (!braking || p.stop || p.target != null) return;
      if (down) {
        const aim = point(p);
        if(hielo && ensayarHielo(p,aim.t,gold)){
          p.ensayo=aim;p.buffer=true;
          C.tone(520,0,.1,'sine',.052,710);
        } else if (esperaFreno(aim.t)) p.buffer = true;
        else if (aim.t < OPEN) p.early = .46;
        else if (lockBrake(p, aim) && !p.emer) C.tone(740, 0, .11, 'sine', .045, 530);
      }
    }, 'FRENA');
    const hud = cabView(P, S0.pl);
    try {
      const intro = () => fit([-7, 7]);
      st.upd.push(intro);
      try { await C.banner('<b>Deja la punta en la zona dorada</b><small>Tres luces verdes · Un toque en el dorado</small>', 2800); }
      finally { const i = st.upd.indexOf(intro); if (i >= 0) st.upd.splice(i, 1); }
      const ROUNDS = nieve ? trenesDeNieve : [{ t: 'Tren 1 · Aprende a frenar', s: 'Azul 1 · Verde 3 · Dorado 5', v: 30, A: 15, label: '1/3 · Sakura' },
        { t: 'Tren 2 · ¡Lluvia!', s: 'El tren resbala. ¡La señal llega antes!', v: 30, A: 10.5, rain: true, label: '2/3 · Lluvia' },
        { t: 'Tren 3 · ¡Súper Express!', s: 'Más rápido y puntos dobles', v: 40, A: 15, x2: true, label: '3/3 · Doble' }];
      const humans = P.filter(p => !p.cpu);
      for (const [r, R] of ROUNDS.entries()) {
        hielo=nieve&&!!R.rain;
        const v0 = R.v + rnd(-2, 2), A = R.A;
        decel = A;
        // Una franja más amplia al aprender o si costó la anterior. En
        // multijugador todos ven la misma aguja y tienen el mismo margen.
        gold = !r || humans.some(p => p.gain <= 1) ? .32 : .27;
        const sd = v0 * v0 / (2 * A);
        const limit = (-X0 - sd) / v0 + v0 / A + 5.4;
        P.forEach((p, i) => {
          Object.assign(p, { x: X0, v: v0, stop: false, emer: false, ensayo:false, cpuRepite:null, sp: 0, scr: 0, early: 0, buffer: false, target: null, needle: null, brakeTime: 0, marked: false });
          // Error de reacción en segundos, no en metros. La CPU utiliza
          // exactamente el freno, los puntos y el límite de los jugadores.
          p.cpuAim = reaction(p.cpu, R.rain);
          p.tr.position.x = X0; p.gd.visible = false; p.gd.material.color.setHex(0xffffff);
          p.pilot.rotation.set(0, 1.3, 0); p.zn.gold.material.color.setHex(0xffd23a);
          tg.set(i, '');
        });
        hud.reset();
        rain.visible = (nieve || !!R.rain) && !still;
        if (rain.visible) rainAt(X0);
        frame(); st.camP.copy(st.camT);
        await C.banner(`<b>${R.t}</b><small>${R.s}</small>`, 1500);
        await (r && G.FZ_RITMO ? G.FZ_RITMO.go() : C.countdown());
        P.forEach((p, i) => {
          const photo = new Image(); photo.src = p.photo; photo.alt = '';
          tg.set(i, photo.outerHTML);
          p.cara=G.FZ_MEDALLON?.(tg.foto?.(i),S0.pl[i].c?.pj,S0.pl[i]);
        });
        hud.begin(R.label, R.x2, gold);
        braking = st._fzGo = true;
        C.tone(523, 0, .45, 'triangle', .05); C.tone(659, .12, .5, 'triangle', .05);
        let warned = false, prepared = false, finish = 0, sounded = false;
        const drivers = humans.length ? humans : P;
        const multiplier = R.x2 ? 2 : 1;
        await F.runLoop(st, (t, dt) => {
          // Cámara lenta local al llegar a la estación. El tren y el freno
          // siguen el mismo paso físico en todas las vías y no cambian la
          // puntuación por tener otro piloto que aún no haya frenado.
          const mark = P.find(p => !p.stop && p.target == null);
          const a = mark ? Math.abs(point(mark).t) : 2;
          const paso = dt * (1 - (nieve && R.rain ? .4 : .26) * sm(Math.max(0, Math.min(1, (.69-a)/.36))));
          let approach = 0;
          P.forEach((p, i) => {
            if (p.stop) return;
            p.early -= dt;
            const brk = p.target != null;
            roll(p, paso, t >= limit);
            p.tr.position.x = p.x;
            if (!brk) {
              const guide = point(p);
              p.needle = guide.t;
              tg.guia?.(i,guide.t/3+.5,.5-gold/3,.5+gold/3,guide.t>gold);
              p.cara?.(guide.t>-.8?'atento':'reposo');
              if(hielo && p.buffer && guide.t>=OPEN){
                // Guardar el primer toque en verde. Si no se confirma, se
                // conserva su valor sin convertirlo en una frenada perfecta.
                if(!p.ensayo)p.ensayo={t:OPEN,x:-1.2};
                if(p.cpu && p.cpuRepite!=null && guide.t>=p.cpuRepite)
                  cruzarMarca(p,guide,p.cpuRepite,decel,gold);
                else if(guide.t>gold) lockBrake(p,p.ensayo);
              } else if (p.buffer && guide.t >= OPEN) {
                lockBrake(p,{t:OPEN,x:-1.2});
                C.tone(740,0,.11,'sine',.045,530);
              } else if (hielo && p.cpu && guide.t>=p.cpuAim && ensayarHielo(p,p.cpuAim,gold)) {
                const correccion=reaction(p.cpu,R.rain);
                p.ensayo=brakeGuide(p.x-(guide.t-p.cpuAim)*p.v,p.v,decel,gold);
                p.buffer=true;
                p.cpuRepite=Math.max(p.cpuAim+.19,correccion);
              } else if (p.cpu || G._shkAuto) cruzarMarca(p,guide,Math.min(CLOSE,p.cpuAim),decel,gold);
              if (p.target == null && guide.t >= CLOSE) lockBrake(p,guide);
              p.gd.position.x = Math.max(p.x, Math.min(8, p.target ?? guide.x));
              approach = Math.max(approach, Math.min(1, Math.max(0, 1.5 + guide.t)));
            } else p.gd.position.x = p.target;
            if (p.target != null) {
              p.brakeTime += dt;
              const grade = scores(p.target);
              if (!p.marked) {
                p.marked = true;
                tg.set(i, '<span class="shk-mark' + (grade === 5 ? ' gold' : '') + '">+' + grade * multiplier + '</span>');
                p.gd.material.color.setHex(grade === 5 ? 0xffdf54 : grade === 3 ? 0x68ffba : 0xa1e2ff);
              }
              if (!still) {
                const load = Math.min(1, p.v / 5) * (1 - Math.exp(-p.brakeTime * 14));
                p.pilot.rotation.z = -.15 * load;
                p.pilot.rotation.y = 1.3 - (st.portrait ? 2.7 : 1.7) * sm(Math.max(0, 1 - p.v / 9));
              }
              if (p.stop && !p.emer) {
                if (!sounded && (!p.cpu || !humans.length)) {
                  sounded = true; C.tone(grade === 5 ? 1318 : 784, 0, .2, 'sine', .058);
                }
                if (!still) {
                  act(p.mon, grade === 5 ? 'cheer' : 'bow', 1);
                  st.burst(V3(p.x, .55, p.z), ['#fff7cf', C.COLS[i], '#ffe168'], grade === 5 ? 12 : 5, { spd: 2, life: 450 });
                  // Las cuatro marcas convergen en el morro al quedar bien alineado.
                  if (grade>=3) G.FZ_HUELLA?.(st,i,V3(p.x,.55,p.z),'M-12-10H12L9 7H-9ZM-9-5H9ZM-6 12H6Z','#1aeca9',4,grade===5 ? 2.2 : 1.53,.32,0);
                }
              }
            }
            p.gd.visible = !p.emer && p.x > -15 && (!p.stop || !still);
            // La diana se cierra bajo la nariz del tren al tocar el andén.
            if (p.gd.visible && !still) {
              const llegada = sm(Math.min(1,Math.max(0,1 - p.v / 11)));
              p.gd.scale.setScalar(1 - .35*llegada + (p.stop ? .03*Math.sin(t*7) : 0));
            }
            p.zn.arrows.forEach((m, k) => {
              m.opacity = still ? .8 : .58 + .4 * Math.cos(t * 6 + k * 1.45);
              m.color.setHex(brk ? 0xffdc5b : 0xffffff);
            });
            if (brk && p.v > 1.5) {
              p.sp -= dt;
              if (!still && p.sp <= 0) {
                p.sp = .13;
                st.burst(V3(p.x - 1.8, RT, p.z + (Math.random() < .5 ? -.55 : .55)), ['#ffd27a', '#ff9a3a', '#fff'], 3, { spd: 2.2, size: .18, life: 300 });
              }
              p.scr -= dt;
              if (p.scr <= 0 && !p.cpu) { p.scr = .22; C.tone(850 + p.v * 12, 0, .18, 'triangle', .012, 520); }
            }
          });
          const active = drivers.find(p => p.target == null);
          const dial = active || drivers[0], ready = !!active && dial.needle >= OPEN;
          if (!prepared && !ready && active && dial.needle >= OPEN - 1.04) {
            prepared = true; C.tone(520, 0, .1, 'sine', .045);
          }
          const centro = ready && Math.abs(dial.needle) < gold;
          if (centro && !warned) {
            warned = true; C.tone(880, 0, .09, 'sine', .085); C.tone(1320, .1, .14, 'sine', .065);
          }
          const text = !active ? (dial.emer ? 'Freno seguro' : 'Frenando') :
            dial.held && humans.length === 1 ? 'Suelta' : ready ? (centro ? '¡FRENA!' : dial.needle < 0 ? 'Ya casi' : '¡Ahora!') : dial.needle < OPEN - 1.04 ? 'Espera' : 'Prepara';
          hud.tick(dial.needle, active?.ensayo&&centro&&humans.length===1?'¡Otra vez!':text, ready, centro);
          balizas?.(gold,!!active);
          curtain.material.opacity = .16 + .24 * approach;
          if (rain.visible) rainStep(dt, st.camAt.x);
          if (P.every(p => p.target != null)) finish = Math.min(1, finish + dt * .7);
          frame(sm(finish)); st.camP.copy(st.camT); tg.place();
          if (R.x2 && P.every(p=>p.target!=null && p.v<13)) st.toma?.preparar?.(500);
          return P.every(p => p.stop);
        });
        balizas?.(gold,false);
        braking = st._fzGo = false;
        curtain.material.opacity = .22;
        let best = 0;
        for (const [i, p] of P.entries()) {
          const s = scores(p.x);
          best = Math.max(best, s);
          p.gain = R.x2 ? s * 2 : s; p.pts += p.gain; p.err += Math.abs(p.x);
          if (G._shkAuto) console.log('SHK', r, i, p.x.toFixed(2), p.gain, p.emer ? 'EMER' : '');
          if (s === 5) {
            if (!still) st.burst(V3(p.x, 2.2, p.z), ['#ffd23a', '#fff', C.COLS[i]], 12, { spd: 3.5 });
            p.zn.gold.material.color.set(0xffffff);
          }
        }
        if (R.x2 && best>0) {
          const cerca=P.reduce((a,b)=>Math.abs(a.x)<=Math.abs(b.x)?a:b);
          st.toma?.destacar?.('¡Frenada doble!', 'A '+Math.round(Math.abs(cerca.x)*100)+' cm del centro', V3(cerca.x,.45,cerca.z));
        }
        if (!still && best === 5) hop();
        if (best >= 3) C.sfx.coin(best === 5 ? 3 : 1);
        hud.result(R.x2);
        await F.runLoop(st, (t, dt) => {
          if (rain.visible) rainStep(dt, st.camAt.x);
          const k = sm(Math.min(1, t / .55));
          P.forEach(p => { if (scores(p.x) === 5) p.zn.gold.material.color.setRGB(1, 1 - .36 * k, 1 - .96 * k); });
          finish = Math.min(1, finish + dt * .7);
          frame(sm(finish)); st.camP.copy(st.camT); tg.place();
          return t >= 2.1;
        });
        if (!R.x2) hud.hide();
      }
      rain.visible = false;
      // El desempate se decide con los mismos centímetros que muestra el panel.
      const order = F.rankBy(n, i => P[i].pts * 100 - Math.round(P[i].err * 100) / 100);
      if (!still) F.celebrar(st, P, order, 'dance', 3, p => p.tr);
      C.sfx.fan(); await sleep(1600);
      return order;
    } finally {
      st._fzGo = false; off(); hud.rm(); tg.rm();
    }
  }
};
})();
