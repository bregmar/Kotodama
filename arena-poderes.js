// Kotodama Arena: poderes premium por tipo (pedido de Mario, 2026-12-17).
// Cada poder tiene su propio efecto hecho con sombreadores (rayos 3D ramificados como los de «Nube Veloz», agua con
// espuma y brillo, fuego vivo, rocas con física, enredaderas que crecen, espíritus con estela) y su propia animación del
// cuerpo de la criatura (torsión, ondulación, inflarse, estirar el cuello, saltar, girar, levitar…) sobre el esqueleto
// virtual del sombreador (K.softBody en arena-fx.js). Sin emojis. Diseño original.
(function () {
const A = window.ARENA; if (!A || !A.Scene) return;
const T = () => window.THREE, SP = A.Scene.prototype;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const LOW = /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const Q = (n) => Math.max(1, Math.round(LOW ? n * .55 : n));
const V = (x = 0, y = 0, z = 0) => new (T().Vector3)(x, y, z);
const lerp3 = (a, b, k) => a.clone().lerp(b, k);
const noDispose = (o) => { o.dispose = () => { }; return o; };
const easeOut = (k) => 1 - Math.pow(1 - k, 3), easeIn = (k) => k * k * k, back = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const fadeEnd = (k, s = .7) => k < s ? 1 : 1 - (k - s) / (1 - s);

// ---------- sombreadores ----------
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
`;
const VS_UV = `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const VS_N = `varying vec2 vU; varying vec3 vN, vV, vP; void main(){ vU = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const HEAD = `uniform float uT, uA; uniform vec3 uC1, uC2, uC3; varying vec2 vU;\n` + NOISE;
const FS = {
  // llama: bola (uSh 0) o lengua de fuego (uSh 1)
  flame: HEAD + `uniform float uSd, uSh;
void main(){ vec2 p = vU - .5;
  float n = fbm(vec2(p.x * 3.5 + uSd, p.y * 3. - uT * 3.2)), n2 = fbm(vec2(p.x * 7. - uSd, p.y * 6. - uT * 5.));
  vec2 q = p; q.y *= mix(1., .72, uSh); q.x *= mix(1., 1. + (q.y + .5) * 1.7, uSh);
  float d = length(q) * 2. + (n - .5) * .75 + (n2 - .5) * .3 - uSh * p.y * .55;
  float f = pow(clamp(1. - d, 0., 1.), .8);
  vec3 col = mix(uC3, uC2, smoothstep(.05, .45, f)); col = mix(col, uC1, smoothstep(.45, .88, f));
  float cv = smoothstep(0., .22, f); gl_FragColor = vec4(col * cv * 1.9 * uA, cv * uA * .8); }`,
  // superficie de agua: vetas que corren, espuma y brillo de borde (uL/uL0 recortan para que el chorro avance)
  water: `uniform float uT, uA, uL, uL0, uSp, uAx; uniform vec3 uC1, uC2, uC3; varying vec2 vU; varying vec3 vN, vV, vP;\n` + NOISE + `
void main(){ vec2 u = uAx > .5 ? vU.yx : vU; if (u.x > uL || u.x < uL0) discard;
  float fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 1.6);
  float s = fbm(vec2(u.x * 10. - uT * uSp, u.y * 6. + uT * .7)), fo = smoothstep(.6, .82, fbm(vec2(u.x * 22. - uT * uSp * 1.6, u.y * 12.)));
  vec3 col = mix(uC2, uC1, s * .8 + fr * .45) + fo * .6 * uC3 + fr * .3;
  float a = uA * clamp(.42 + fr * .55 + fo * .5, 0., 1.) * smoothstep(uL, uL - .05, u.x) * smoothstep(uL0, uL0 + .05, u.x);
  gl_FragColor = vec4(col, a); }`,
  // esfera de energía con borde brillante y remolinos por dentro
  orb: `uniform float uT, uA; uniform vec3 uC1, uC2, uC3; varying vec2 vU; varying vec3 vN, vV, vP;\n` + NOISE + `
void main(){ float fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2);
  float n = fbm(vP.xy * 2.6 + vec2(uT * 1.7, -uT * 1.1) + vP.z * 1.3);
  vec3 col = uC2 * (.2 + n * .9) + uC1 * (fr * 1.7 + pow(n, 4.) * 2.6) + uC3 * (1. - fr) * .4;
  gl_FragColor = vec4(col * uA, uA * clamp(.45 + fr * .4 + n * .3, 0., 1.)); }`,
  // remolino en un cilindro abierto (tornado, columna de fuego, vórtice, pilar de luz)
  swirl: HEAD + `uniform float uSp, uTw, uBd;
void main(){ float a = vU.x * 6.2832 + vU.y * uTw - uT * uSp;
  float n = fbm(vec2(cos(a), sin(a)) * 1.6 + vec2(vU.y * 3. - uT * 1.5, vU.y * 1.7));
  float b = smoothstep(.36 + uBd, .78, n), e = smoothstep(0., .16, vU.y) * smoothstep(1., .55, vU.y);
  gl_FragColor = vec4(mix(uC2, uC1, b) * (b * 1.7 + .12) * e * uA, (b * .55 + .08) * e * uA); }`,
  // dibujos en el suelo: 0 grietas, 1 ondas, 2 círculo rúnico, 3 estrella quemada, 4 raíces
  decal: HEAD + `uniform float uM, uRot;
void main(){ vec2 p = (vU - .5) * 2.; float r = length(p); if (r > 1.) discard; float a = atan(p.y, p.x), v = 0.;
  if (uM < .5 || uM > 3.5) { float N = uM > 3.5 ? 6. : 9.;
    float l = abs(fract(a / 6.2832 * N + fbm(p * 2.2 + uRot) * 1.4) - .5), l2 = abs(fract(a / 6.2832 * N * 1.9 + fbm(p * 4.1 + 3.) * 2.) - .5);
    v = (1. - smoothstep(0., .04 + r * .02, l * (.6 + r))) * step(.12, r) + (1. - smoothstep(0., .03, l2 * (1. + r))) * .6 * step(.38, r);
    v *= smoothstep(1., .55, r); v += smoothstep(.32, 0., r) * .7; }
  else if (uM < 1.5) { v = pow(.5 + .5 * sin(r * 30. - uT * 9.), 6.) * smoothstep(1., .25, r) + smoothstep(.25, 0., r) * .35; }
  else if (uM < 2.5) { float b = a + uRot; float t1 = r * cos(mod(b, 2.0944) - 1.0472) - .5, t2 = r * cos(mod(b + 1.0472, 2.0944) - 1.0472) - .5;
    v = ((1. - smoothstep(0., .02, abs(t1))) + (1. - smoothstep(0., .02, abs(t2)))) * step(r, .9);
    v += (1. - smoothstep(0., .02, abs(r - .93))) + (1. - smoothstep(0., .014, abs(r - .79)));
    v += step(.86, fract((a - uRot * .5) / 6.2832 * 48.)) * step(.8, r) * step(r, .92) * .8;
    v += (1. - smoothstep(0., .02, abs(r - .22))) * .8; }
  else { float s = pow(abs(cos(a * 3. + fbm(p * 3.) * 2.)), 18.) * (1. - r) + pow(abs(cos(a * 5. + 1. + fbm(p * 5.) * 2.)), 30.) * (1. - r) * .8; v = s + smoothstep(.4, 0., r); }
  gl_FragColor = vec4(mix(uC2, uC1, clamp(v, 0., 1.)) * clamp(v, 0., 1.6) * uA * 1.5, clamp(v, 0., 1.) * uA * .55); }`,
  // media luna de corte
  slash: HEAD + `uniform float uSpan;
void main(){ vec2 p = vU - .5; float r = length(p) * 2., a = atan(p.y, p.x); if (a < 0.) a += 6.2832; float t = clamp(a / uSpan, 0., 1.);
  float rb = clamp((r - .72) / .28, 0., 1.), e = sin(rb * 3.1416) * (1. - rb * .4);
  float v = e * pow(t, 1.4) * smoothstep(1., .9, t);
  gl_FragColor = vec4(mix(uC2, uC1, pow(e, 3.) * t) * v * 2. * uA, clamp(v, 0., 1.) * uA * .7); }`,
  // enredadera (opaca, con espiral y luz simple)
  vine: `uniform float uT, uA, uL; uniform vec3 uC1, uC2, uC3; varying vec2 vU; varying vec3 vN, vV, vP;
void main(){ if (vU.x > uL) discard; float s = .5 + .5 * sin(vU.x * 90. + vU.y * 12.566);
  float l = .45 + .55 * max(0., dot(normalize(vN), normalize(vec3(.3, .8, .5)))), fr = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
  vec3 col = mix(uC2, uC1, s * .6) * l + uC3 * fr * .5; gl_FragColor = vec4(col, uA); }`,
  // estela que mira a la cámara (alfa a lo largo)
  trail: `uniform float uA; uniform vec3 uC1, uC2; varying float vAl, vSd;
void main(){ float e = 1. - abs(vSd); e = e * e; gl_FragColor = vec4(mix(uC2, uC1, e * vAl) * e * vAl * 1.8 * uA, e * vAl * uA * .65); }`
};
const VS_TRAIL = `attribute float al, sd; varying float vAl, vSd; void main(){ vAl = al; vSd = sd; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
// rayo 3D ramificado (mismo método que «Nube Veloz»): cinta que mira a la cámara, núcleo blanco y brillo de color
const VS_BOLT = `attribute vec3 oth; attribute float side, endp, wd, br; uniform float uW; varying float vS, vB;
void main(){ vec4 p = modelViewMatrix * vec4(position, 1.), q = modelViewMatrix * vec4(oth, 1.); vec2 d = q.xy - p.xy; float L = length(d); d = L > 1e-5 ? d / L : vec2(0., 1.);
  vec2 n = vec2(-d.y, d.x); float w = wd * uW, s = side * (endp > .5 ? -1. : 1.); p.xy += n * s * w - d * w * .45; vS = side; vB = br; gl_Position = projectionMatrix * p; }`;
const FS_BOLT = `uniform vec3 uC1, uC2; uniform float uA; varying float vS, vB;
void main(){ float d = abs(vS); float core = exp(-d * d * 42.), glow = exp(-d * d * 4.) * (1. - d); gl_FragColor = vec4((uC1 * core * 2.4 + uC2 * glow * 1.1) * vB * uA, clamp(core + glow * .4, 0., 1.) * vB * uA * .7); }`;

const boltSegs = (a, b, o = {}) => { const out = [];
  const rec = (a, b, disp, depth, w, br, bp) => { if (depth <= 0) { out.push([a, b, w, br]); return; }
    const d = b.clone().sub(a), L = d.length(), m = a.clone().add(b).multiplyScalar(.5);
    const r = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); r.addScaledVector(d, -r.dot(d) / (L * L || 1)); m.addScaledVector(r, disp);
    rec(a, m, disp * .56, depth - 1, w, br, bp); rec(m, b, disp * .56, depth - 1, w, br, bp);
    if (Math.random() < bp) { const dir = b.clone().sub(m).normalize(); dir.x += rnd(-.9, .9); dir.z += rnd(-.6, .6); dir.y += rnd(-.5, .3); dir.normalize(); const end = m.clone().addScaledVector(dir, L * rnd(.35, .6));
      rec(m, end, disp * .5, depth - 1, w * .55, br * .75, bp * .45); } };
  rec(a, b, o.disp ?? a.distanceTo(b) * .2, o.depth ?? 5, 1, 1, o.bp ?? .35); return out; };
const boltGeo = (segs) => { const TH = T(), P = [], O = [], S = [], E = [], W = [], B = [], I = []; let v = 0;
  segs.forEach(([a, b, w, br]) => { [[a, b, -1, 0], [a, b, 1, 0], [b, a, -1, 1], [b, a, 1, 1]].forEach(([p, q, s, e]) => { P.push(p.x, p.y, p.z); O.push(q.x, q.y, q.z); S.push(s); E.push(e); W.push(w); B.push(br); });
    I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 4; });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('oth', new TH.Float32BufferAttribute(O, 3));
  g.setAttribute('side', new TH.Float32BufferAttribute(S, 1)); g.setAttribute('endp', new TH.Float32BufferAttribute(E, 1)); g.setAttribute('wd', new TH.Float32BufferAttribute(W, 1)); g.setAttribute('br', new TH.Float32BufferAttribute(B, 1)); g.setIndex(I);
  return g; };
// tubo a lo largo de una lista de puntos (uv.x = a lo largo, uv.y = alrededor)
const tubeGeo = (pts, rad, seg = 8) => { const TH = T(), n = pts.length, P = [], N = [], U = [], I = []; let up = V(0, 1, 0);
  for (let i = 0; i < n; i++) { const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    if (Math.abs(t.dot(up)) > .95) up = V(1, 0, 0); const b = V().crossVectors(t, up).normalize(), nn = V().crossVectors(b, t).normalize(); const r = typeof rad === 'function' ? rad(i / (n - 1)) : rad;
    for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, d = nn.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); const p = pts[i].clone().addScaledVector(d, r);
      P.push(p.x, p.y, p.z); N.push(d.x, d.y, d.z); U.push(i / (n - 1), j / seg); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
const bez = (a, c, b, k) => { const u = 1 - k; return a.clone().multiplyScalar(u * u).addScaledVector(c, 2 * u * k).addScaledVector(b, k * k); };

// ---------- materiales: plantillas que se compilan una vez por escena; cada efecto usa un clon (mismo programa) ----------
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = T().SRGBColorSpace; return t; };
let TX = null;
const texs = () => TX || (TX = {
  smoke: canvasTex(128, 128, (g) => { for (let k = 0; k < 14; k++) { const x = 64 + rnd(-22, 22), y = 64 + rnd(-22, 22), r = rnd(18, 40), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }),
  dark: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(10,6,4,.75)'); r.addColorStop(.55, 'rgba(10,6,4,.4)'); r.addColorStop(1, 'rgba(10,6,4,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }),
  star: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,255,255,.5)'); r.addColorStop(.4, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = 'lighter'; [[128, 6], [6, 128]].forEach(([w, h]) => { const l = g.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(64 - w / 2, 64 - h / 2, w, h); }); }),
  dot: canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })
});
const build = () => { const TH = T();
  const sm = (fs, vs, uni, o = {}) => new TH.ShaderMaterial({ uniforms: Object.assign({ uT: { value: 0 }, uA: { value: 1 }, uC1: { value: new TH.Color(1, 1, 1) }, uC2: { value: new TH.Color(1, 1, 1) }, uC3: { value: new TH.Color(0, 0, 0) } }, uni),
    vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: !!o.dw, blending: TH.NormalBlending, premultipliedAlpha: !o.norm, side: TH.DoubleSide, fog: false, toneMapped: false }); // premultiplicado: brilla y además tapa el fondo claro
  const M = {
    flame: sm(FS.flame, VS_UV, { uSd: { value: 0 }, uSh: { value: 0 } }),
    water: sm(FS.water, VS_N, { uL: { value: 1 }, uL0: { value: 0 }, uSp: { value: 6 }, uAx: { value: 0 } }, { norm: 1 }),
    orb: sm(FS.orb, VS_N, {}),
    swirl: sm(FS.swirl, VS_UV, { uSp: { value: 3 }, uTw: { value: 4 }, uBd: { value: 0 } }),
    decal: sm(FS.decal, VS_UV, { uM: { value: 0 }, uRot: { value: 0 } }),
    slash: sm(FS.slash, VS_UV, { uSpan: { value: 3.3 } }),
    vine: sm(FS.vine, VS_N, { uL: { value: 1 } }, { norm: 1, dw: 1 }),
    trail: sm(FS.trail, VS_TRAIL, {}),
    bolt: sm(FS_BOLT, VS_BOLT, { uW: { value: .3 } }),
    rock: new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .92, metalness: 0, flatShading: true }),
    leaf: new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .55, side: TH.DoubleSide, emissive: 0x0a2a08 }),
    drop: new TH.MeshStandardMaterial({ color: 0xcfefff, roughness: .04, metalness: .25, emissive: 0x2a78c0, emissiveIntensity: .45, transparent: true, opacity: .88 }),
    ice: new TH.MeshStandardMaterial({ color: 0x8fd8ff, roughness: .08, metalness: .35, emissive: 0x58b8ff, emissiveIntensity: .5, flatShading: true, transparent: true, opacity: .9 }),
    smoke: new TH.SpriteMaterial({ map: texs().smoke, transparent: true, depthWrite: false, opacity: .6 }),
    glow: new TH.SpriteMaterial({ map: texs().dot, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }),
    star: new TH.SpriteMaterial({ map: texs().star, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }),
    dark: new TH.MeshBasicMaterial({ map: texs().dark, transparent: true, depthWrite: false })
  };
  const G = { // geometrías compartidas (no se desechan)
    quad: noDispose(new TH.PlaneGeometry(1, 1)), ground: noDispose(new TH.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
    sphere: noDispose(new TH.SphereGeometry(1, 28, 20)), rock: noDispose(new TH.IcosahedronGeometry(1, 0)), drop: noDispose(new TH.IcosahedronGeometry(1, 1)),
    shard: noDispose(new TH.ConeGeometry(.5, 1, 5).translate(0, .5, 0)), pillar: noDispose((() => { const g = new TH.ConeGeometry(.8, 1, 6, 3).translate(0, .5, 0), pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), k = 1 + Math.sin(i * 12.9898) * .18 * (y < .99 ? 1 : 0); pa.setXYZ(i, pa.getX(i) * k, y, pa.getZ(i) * k); } g.computeVertexNormals(); return g; })()),
    leaf: noDispose((() => { const g = new TH.BufferGeometry(), P = [0, 0, 0, .35, .5, .1, 0, 1.2, 0, -.35, .5, .1, 0, .55, -.12]; g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]); g.computeVertexNormals(); g.translate(0, -.5, 0); return g; })()),
    petal: noDispose(new TH.CircleGeometry(.6, 8).scale(.7, 1, 1)), ring: noDispose(new TH.RingGeometry(.72, 1, 48, 1, 0, 3.3)),
    cyl: noDispose(new TH.CylinderGeometry(1, 1, 1, 36, 6, true).translate(0, .5, 0))
  };
  return { M, G };
};
const P = (sc) => sc._pp || (sc._pp = build());
const mat = (sc, k, o = {}) => { const m = P(sc).M[k].clone(); const u = m.uniforms;
  if (u) { for (const n in o) { if (!u[n]) continue; const v = o[n]; if (u[n].value && u[n].value.isColor) u[n].value.set(v); else u[n].value = v; } if (u.uSd) u.uSd.value = rnd(0, 50); }
  else Object.assign(m, o); return m; };
const geo = (sc, k) => P(sc).G[k];
// precalienta: compila todos los programas antes de la primera pelea para que el primer poder no dé tirones
SP.warmPoderes = function () { if (this._pw || this.dead) return; this._pw = 1; const TH = T(), { M, G } = P(this), grp = new TH.Group(); grp.position.set(0, -50, 0);
  for (const k of ['flame', 'swirl', 'decal', 'slash']) grp.add(new TH.Mesh(G.quad, M[k])); for (const k of ['water', 'orb', 'vine']) grp.add(new TH.Mesh(G.sphere, M[k]));
  const bg = boltGeo(boltSegs(V(), V(0, 1, 0), { depth: 1 })); grp.add(new TH.Mesh(bg, M.bolt));
  const tg = new TH.BufferGeometry(); tg.setAttribute('position', new TH.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); tg.setAttribute('al', new TH.Float32BufferAttribute([1, 1, 1], 1)); tg.setAttribute('sd', new TH.Float32BufferAttribute([0, 0, 0], 1)); grp.add(new TH.Mesh(tg, M.trail));
  for (const k of ['rock', 'leaf', 'drop', 'ice']) { const im = new TH.InstancedMesh(G.rock, M[k], 1); im.setColorAt(0, new TH.Color(1, 1, 1)); grp.add(im); }
  for (const k of ['smoke', 'glow', 'star']) grp.add(new TH.Sprite(M[k])); grp.add(new TH.Mesh(G.quad, M.dark));
  this.s.add(grp); try { this.r.compile(this.s, this.cam); } catch (e) { } this.s.remove(grp); };

// ---------- motor de efectos: cada efecto vive en this.fx (el bucle de la escena lo quita y desecha) ----------
const run = (sc, obj, ms, fn, delay = 0) => { sc.s.add(obj); const t0 = performance.now() + delay; let last = t0; obj.visible = false;
  // se agrega en una microtarea: si se crea dentro de otro efecto, el filtro del bucle lo perdería
  const item = { obj, update: (now) => { const k = (now - t0) / ms; if (k < 0) return true; obj.visible = true; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; fn(Math.min(1, k), dt, (now - sc.t0) / 1000); return k < 1; } }; queueMicrotask(() => sc.fx.push(item)); return obj; };
const every = (sc, ms, step, fn, delay = 0) => { let next = 0; return run(sc, new (T().Object3D)(), ms, (k, dt) => { const t = k * ms; while (t >= next) { fn(next / ms); next += step; } }, delay); };
const mesh = (g, m) => { const o = new (T().Mesh)(g, m); o.frustumCulled = false; return o; };
const billboard = (sc, o) => o.quaternion.copy(sc.cam.quaternion);
// colores por tipo
const PAL = {
  agua: ['#e8fbff', '#58b8ff', '#0a4f9c'], fuego: ['#fff4c8', '#ffa024', '#b0180a'], planta: ['#f0ffc0', '#5fd068', '#165c24'],
  tierra: ['#ffe2b0', '#b7864b', '#4a3220'], rayo: ['#ffffff', '#ffe14a', '#ff9a1a'], espiritu: ['#f4e8ff', '#a070ff', '#2a0f55'], neutro: ['#fffbe8', '#ffd45a', '#a0601a']
};
const BOLT_C = { y: ['#ffffff', '#ffd21a'], c: ['#ffffff', '#5ac8ff'], v: ['#f4ecff', '#9a6bff'], r: ['#fff2f0', '#ff3a3a'], g: ['#fffbe0', '#ffc23a'] };

// rayo entre dos puntos, re-golpea (cambia de forma) varias veces mientras dura
SP.pBolt = function (a, b, o = {}) { const c = BOLT_C[o.c || 'y'], m = mat(this, 'bolt', { uC1: c[0], uC2: c[1], uW: o.w ?? .3 });
  const mk = () => boltGeo(boltSegs(a, b, { depth: o.depth ?? 5, bp: o.bp ?? .4, disp: o.disp })); const me = mesh(mk(), m); let gen = 0;
  return run(this, me, o.ms || 420, (k) => { const g = Math.floor(k * (o.re ?? 3)); if (g !== gen) { gen = g; me.geometry.dispose(); me.geometry = mk(); }
    m.uniforms.uA.value = (k < .12 ? 1.5 : 1 - k * .85) * (Math.random() < .22 ? .3 : 1); }, o.delay || 0); };
// luz de golpe en un punto
SP.pLight = function (at, color, power = 6, ms = 350, delay = 0) { const L = this.flashLight; setTimeout(() => { if (this.dead) return; L.position.copy(at).setY(Math.max(1.5, at.y)); this.flash(color, power, ms); }, delay); };
// rayo que cae del cielo con quemadura, chispas y ramas que corren por el suelo
SP.pSkyBolt = function (at, o = {}) { const g = at.clone().setY(.02), top = g.clone().add(V(rnd(-2.5, 2.5), 17, rnd(-2.5, 1))), d = o.delay || 0, c = o.c || 'y';
  this.pBolt(top, g, { w: o.w ?? .55, depth: 6, bp: .55, ms: o.ms || 560, re: 4, c, delay: d });
  this.pBolt(top.clone().add(V(rnd(-1, 1), 0, 0)), g, { w: (o.w ?? .55) * .45, depth: 5, bp: .4, ms: 300, re: 2, c: 'c', delay: d + 70 });
  if (!o.noGround) { for (let k = 0; k < Q(4); k++) { const a = rnd(0, 6.28), e = g.clone().add(V(Math.cos(a) * rnd(1.4, 2.8), .05, Math.sin(a) * rnd(1.4, 2.8))); this.pBolt(g.clone().setY(.08), e, { w: .14, depth: 4, bp: .3, ms: 260, re: 2, c, delay: d + 40 }); }
    this.pDecal(g, 3, BOLT_C[c][0], BOLT_C[c][1], o.r || 5, 1100, d); }
  setTimeout(() => { if (this.dead) return; this.burst(g.clone().setY(.4), '#fff6c0', Q(40), { spd: 9, up: 3, size: .32, life: 600 }); this.glowAt(g.clone().setY(1.2), BOLT_C[c][1], o.r || 5, 380); this.shake = Math.max(this.shake, o.shake ?? .45); }, d);
  this.pLight(g, '#fff6c0', o.pow || 8, 300, d); };
// chispas eléctricas que trepan por el cuerpo de una criatura
SP.pArcs = function (m, ms = 900, c = 'y', step = 70) { if (!m) return; every(this, ms, step, () => { const p = m.g.position, r = m.w * .45, a = rnd(0, 6.28), b = a + rnd(.6, 1.6);
  const p1 = V(p.x + Math.cos(a) * r, rnd(.1, m.h * .95), p.z + Math.sin(a) * r), p2 = V(p.x + Math.cos(b) * r, rnd(.1, m.h * .95), p.z + Math.sin(b) * r);
  this.pBolt(p1, p2, { w: .09, depth: 3, bp: .2, ms: 150, re: 1, c }); }); };
// dibujo en el suelo
SP.pDecal = function (at, mode, c1, c2, size = 5, ms = 1200, delay = 0, o = {}) { const m = mat(this, 'decal', { uM: mode, uC1: c1, uC2: c2 }), d = mesh(geo(this, 'ground'), m); d.position.copy(at).setY(.07 + Math.random() * .02); d.renderOrder = 2;
  return run(this, d, ms, (k, dt, t) => { const s = size * (o.grow === false ? 1 : easeOut(Math.min(1, k * 4))); d.scale.set(s, 1, s); m.uniforms.uT.value = t; m.uniforms.uRot.value = t * (o.spin || 0); m.uniforms.uA.value = (o.a || 1) * fadeEnd(k, .55); }, delay); };
// mancha oscura (quemadura, cráter)
SP.pScorch = function (at, size = 4, ms = 1800, delay = 0) { const m = P(this).M.dark.clone(), d = mesh(geo(this, 'quad'), m); d.rotation.x = -Math.PI / 2; d.position.copy(at).setY(.06); d.renderOrder = 1;
  return run(this, d, ms, (k) => { d.scale.setScalar(size * easeOut(Math.min(1, k * 6))); m.opacity = fadeEnd(k, .6); }, delay); };
// remolino/columna en cilindro abierto
SP.pSwirl = function (at, o = {}) { const p = PAL[o.t] || PAL.neutro, m = mat(this, 'swirl', { uC1: o.c1 || p[0], uC2: o.c2 || p[1], uSp: o.sp ?? 4, uTw: o.tw ?? 5, uBd: o.bd ?? 0 }), c = mesh(geo(this, 'cyl'), m);
  c.position.copy(at).setY(at.y || 0); const r0 = o.r0 ?? 1, r1 = o.r1 ?? 1.8, h = o.h ?? 5; c.renderOrder = 3;
  return run(this, c, o.ms || 1200, (k, dt, t) => { const g = o.grow === false ? 1 : easeOut(Math.min(1, k * 3.5)); c.scale.set(r1 * (.6 + .4 * g), h * g, r1 * (.6 + .4 * g)); c.rotation.y += dt * (o.spin ?? 3);
    if (o.follow) c.position.copy(o.follow()); m.uniforms.uT.value = t; m.uniforms.uA.value = (o.a || 1) * fadeEnd(k, .6); }, o.delay || 0); };
// esfera de energía (orbe)
SP.pOrb = function (at, o = {}) { const p = PAL[o.t] || PAL.neutro, m = mat(this, 'orb', { uC1: o.c1 || p[0], uC2: o.c2 || p[1], uC3: o.c3 || p[2] }), s = mesh(geo(this, 'sphere'), m); s.position.copy(at); s.scale.setScalar(o.size || 1); this.s.add(s);
  s.userData.tick = (t, a = 1) => { m.uniforms.uT.value = t; m.uniforms.uA.value = a; }; return s; };
// llama suelta (cartel que mira a la cámara)
SP.pFlame = function (at, o = {}) { const p = o.pal || PAL.fuego, m = mat(this, 'flame', { uC1: p[0], uC2: p[1], uC3: p[2], uSh: o.sh ?? 1 }), f = mesh(geo(this, 'quad'), m); f.position.copy(at);
  const v = o.vel || V(), s0 = o.s0 ?? (o.size || 1.5) * .5, s1 = o.size || 1.5;
  return run(this, f, o.ms || 700, (k, dt, t) => { f.position.addScaledVector(v, dt); if (o.rise) f.position.y += o.rise * dt; billboard(this, f); const s = s0 + (s1 - s0) * easeOut(k); f.scale.set(s, s * (o.sh === 0 ? 1 : 1.35), 1);
    m.uniforms.uT.value = t + (o.ph || 0); m.uniforms.uA.value = (o.a || 1) * (k < .1 ? k / .1 : 1) * fadeEnd(k, .45); }, o.delay || 0); };
// chorro de fuego: muchas llamas que viajan y crecen
SP.pFlameJet = function (from, to, o = {}) { const ms = o.ms || 900, life = o.life || 420, d = to.clone().sub(from), L = d.length();
  every(this, ms, LOW ? 55 : 34, () => { const side = V(rnd(-1, 1), rnd(-.5, 1), rnd(-1, 1)).multiplyScalar(o.spread ?? .5); const v = d.clone().multiplyScalar(1000 / life).add(side);
    this.pFlame(from.clone().add(V(rnd(-.1, .1), rnd(-.1, .1), 0)), { vel: v, ms: life, s0: .5, size: (o.size || 2) * rnd(.8, 1.2), sh: 0, pal: o.pal, rise: .8, ph: rnd(0, 9) }); }, o.delay || 0);
  every(this, ms, 90, () => this.burst(to.clone(), (o.pal || PAL.fuego)[1], Q(5), { spd: 3.5, grav: -2.5, life: 700, size: .3 }), (o.delay || 0) + life * .8); };
// explosión de fuego
SP.pBoom = function (at, o = {}) { const n = Q(o.n || 7), s = o.size || 3, pal = o.pal || PAL.fuego;
  for (let i = 0; i < n; i++) { const dir = V(rnd(-1, 1), rnd(-.1, 1), rnd(-1, 1)).normalize(); this.pFlame(at.clone().addScaledVector(dir, s * .15), { vel: dir.multiplyScalar(s * rnd(.8, 1.6)), ms: rnd(500, 800), s0: s * .3, size: s * rnd(.7, 1.1), sh: 0, pal, rise: 1.2, delay: (o.delay || 0) + i * 18 }); }
  this.pFlame(at, { ms: 420, s0: s * .4, size: s * 1.5, sh: 0, pal: [pal[0], pal[0], pal[1]], delay: o.delay || 0 });
  setTimeout(() => { if (this.dead) return; this.burst(at, pal[1], Q(o.embers || 50), { spd: s * 2.4, up: 2, size: .32, life: 1100, grav: 3 }); }, o.delay || 0);
  this.pLight(at, pal[1], o.pow || 8, 420, o.delay || 0); };
// estela que sigue una trayectoria fn(k) -> Vector3
SP.pTrail = function (fn, o = {}) { const TH = T(), N = o.n || 26, pos = new Float32Array(N * 2 * 3), al = new Float32Array(N * 2), sd = new Float32Array(N * 2), I = [];
  for (let i = 0; i < N; i++) { al[i * 2] = al[i * 2 + 1] = i / (N - 1); sd[i * 2] = -1; sd[i * 2 + 1] = 1; if (i < N - 1) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('al', new TH.Float32BufferAttribute(al, 1)); g.setAttribute('sd', new TH.Float32BufferAttribute(sd, 1)); g.setIndex(I); const PA = g.attributes.position.array;
  const p = PAL[o.t] || PAL.neutro, m = mat(this, 'trail', { uC1: o.c1 || p[0], uC2: o.c2 || p[1] }), me = mesh(g, m), hist = []; const w = o.w || .35, cam = this.cam;
  return run(this, me, o.ms || 800, (k) => { const h = fn(k); hist.push(h.clone()); if (hist.length > N) hist.shift(); while (hist.length < N) hist.unshift(hist[0].clone());
    const cp = cam.position; for (let i = 0; i < N; i++) { const a = hist[Math.max(0, i - 1)], b = hist[Math.min(N - 1, i + 1)], t = b.clone().sub(a), toC = cp.clone().sub(hist[i]); const s = V().crossVectors(t, toC).normalize().multiplyScalar(w * (o.taper === false ? 1 : i / (N - 1)));
      PA.set([hist[i].x - s.x, hist[i].y - s.y, hist[i].z - s.z, hist[i].x + s.x, hist[i].y + s.y, hist[i].z + s.z], i * 6); }
    g.attributes.position.needsUpdate = true; m.uniforms.uA.value = (o.a || 1) * fadeEnd(k, o.fade ?? .75); }, o.delay || 0); };
// corte en media luna
SP.pSlash = function (at, o = {}) { const p = PAL[o.t] || PAL.neutro, m = mat(this, 'slash', { uC1: o.c1 || p[0], uC2: o.c2 || p[1] }), s = mesh(geo(this, 'ring'), m); s.position.copy(at); const roll = o.ang ?? rnd(0, 6.28), sz = o.size || 3;
  return run(this, s, o.ms || 340, (k) => { billboard(this, s); s.rotateZ(roll + k * (o.sweep ?? 2.2)); const z = sz * (.55 + easeOut(k) * .6); s.scale.set(z, z, 1); m.uniforms.uA.value = (k < .15 ? k / .15 : 1 - (k - .15) / .85); }, o.delay || 0); };
// humo (sprites normales)
SP.pSmoke = function (at, o = {}) { const n = Q(o.n || 8);
  for (let i = 0; i < n; i++) { const m = P(this).M.smoke.clone(); m.color.set(o.color || '#d8c8b0'); m.rotation = rnd(0, 6.28); const s = new (T().Sprite)(m), dir = V(rnd(-1, 1), rnd(0, o.up ?? .6), rnd(-1, 1)).normalize(), sz = o.size || 2.4, r0 = o.r || .4;
    s.position.copy(at).addScaledVector(dir, r0);
    run(this, s, o.ms || 1300, (k, dt) => { s.position.addScaledVector(dir, dt * (o.spd || 2) * (1 - k)); s.position.y += dt * (o.rise ?? .4); const z = sz * (.5 + easeOut(k) * .8); s.scale.set(z, z, 1); m.opacity = (o.a || .7) * (k < .1 ? k / .1 : 1 - k); m.rotation += dt * .3; }, (o.delay || 0) + i * 12); } };
// brillos (sprite) que crecen y se apagan
SP.pGlint = function (at, color, size = 2, ms = 500, delay = 0, star) { const m = P(this).M[star ? 'star' : 'glow'].clone(); m.color.set(color); const s = new (T().Sprite)(m); s.position.copy(at);
  return run(this, s, ms, (k) => { const z = size * (star ? (.3 + Math.sin(k * Math.PI) * .9) : (.5 + k * .8)); s.scale.set(z, z, 1); m.opacity = star ? Math.sin(k * Math.PI) : 1 - k; m.rotation = k * 1.5; }, delay); };
// trozos con física: rocas, hojas, gotas, pétalos, hielo
SP.pDebris = function (kind, at, n, o = {}) { const TH = T(), cnt = Q(n), gk = { rock: 'rock', leaf: 'leaf', drop: 'drop', petal: 'petal', ice: 'shard' }[kind], mk = { rock: 'rock', leaf: 'leaf', drop: 'drop', petal: 'leaf', ice: 'ice' }[kind];
  const im = new TH.InstancedMesh(geo(this, gk), P(this).M[mk].clone(), cnt); im.frustumCulled = false; const cols = o.colors || { rock: ['#7d7064', '#66594d', '#94846f', '#a08a6a'], leaf: ['#4fb04f', '#7bd35a', '#2f8a3a', '#a8e060'], drop: ['#ffffff'], petal: ['#ffc8e0', '#ff9ac8', '#fff0f6'], ice: ['#ffffff'] }[kind];
  const st = [], q = new TH.Quaternion(), mx = new TH.Matrix4(), sc = new TH.Vector3(), ax = new TH.Vector3(), qq = new TH.Quaternion(), c = new TH.Color();
  for (let i = 0; i < cnt; i++) { const a = rnd(0, 6.28), r = rnd(0, o.r ?? .5), sp = rnd(.4, 1) * (o.spd ?? 6), dir = o.dir ? o.dir.clone().add(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(o.spread ?? .45)).normalize() : V(Math.cos(a), rnd(.3, 1.2) * (o.up ?? 1), Math.sin(a)).normalize();
    st.push({ p: at.clone().add(V(Math.cos(a) * r, rnd(0, o.h ?? 0), Math.sin(a) * r)), v: dir.multiplyScalar(sp), q: new TH.Quaternion().setFromAxisAngle(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), rnd(0, 6)), ax: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), w: rnd(4, 12) * (o.spin ?? 1), s: (o.size || .3) * rnd(.5, 1.3), ph: rnd(0, 6) });
    im.setColorAt(i, c.set(cols[i % cols.length])); }
  const grav = o.grav ?? { rock: 14, leaf: 2.2, drop: 13, petal: 1.6, ice: 12 }[kind], drag = { leaf: 1.6, petal: 1.8 }[kind] || .15, life = o.ms || 1400;
  return run(this, im, life, (k, dt, t) => { for (let i = 0; i < cnt; i++) { const s = st[i];
      if (o.swirl) { const rel = s.p.clone().sub(o.swirl.c); const tan = V(-rel.z, 0, rel.x).normalize(); s.v.addScaledVector(tan, dt * o.swirl.w).addScaledVector(rel.setY(0).normalize(), -dt * (o.swirl.in ?? 3)); s.v.y += dt * (o.swirl.up ?? 3); }
      s.v.y -= grav * dt; s.v.multiplyScalar(1 - drag * dt); if (kind === 'leaf' || kind === 'petal') { s.v.x += Math.sin(t * 5 + s.ph) * dt * 2; s.v.z += Math.cos(t * 4 + s.ph) * dt * 2; }
      s.p.addScaledVector(s.v, dt); const fl = kind === 'drop' ? s.s * .4 : kind === 'ice' ? 0 : s.s * .5;
      if (s.p.y < fl && s.v.y < 0) { if (kind === 'drop') s.s *= .6; s.p.y = fl; s.v.y *= -(o.bounce ?? (kind === 'rock' ? .35 : 0)); s.v.x *= .6; s.v.z *= .6; s.w *= .6; }
      s.q.multiply(qq.setFromAxisAngle(s.ax, s.w * dt)); const z = s.s * (k > .8 ? (1 - k) / .2 : 1) * (kind === 'ice' ? Math.min(1, k * 8) : 1);
      sc.set(z, kind === 'drop' ? z * (1 + Math.min(1.2, s.v.length() * .06)) : z, z); mx.compose(s.p, kind === 'drop' ? q.identity() : s.q, sc); im.setMatrixAt(i, mx); }
    im.instanceMatrix.needsUpdate = true; if (o.opacity) im.material.opacity = o.opacity * fadeEnd(k, .7); }, o.delay || 0); };
// chorro de agua en tubo: avanza de from a to (con arco o espiral), luego se recoge
SP.pWaterJet = function (from, to, o = {}) { const n = 42, ctl = lerp3(from, to, .5).add(V(0, o.arc ?? 1.2, 0)), pts = [], d = to.clone().sub(from).normalize(), sd = V(-d.z, 0, d.x);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), p = bez(from, ctl, to, k); if (o.spiral) { const a = k * o.spiral * 6.28, r = (o.sr || 1.2) * Math.sin(k * Math.PI); p.addScaledVector(sd, Math.cos(a) * r).add(V(0, Math.sin(a) * r, 0)); } else p.y += Math.sin(k * 18) * .05; pts.push(p); }
  const p = PAL.agua, r = o.r || .3, m = mat(this, 'water', { uC1: o.c1 || p[0], uC2: o.c2 || p[1], uC3: '#ffffff', uSp: o.sp ?? 9, uL: 0 }), tb = mesh(tubeGeo(pts, (k) => r * (o.taper ? (.35 + .65 * k) : (.7 + .3 * Math.sin(k * Math.PI))), 10), m);
  const ms = o.ms || 800, inT = o.in ?? .4, outT = o.out ?? .7;
  if (!o.noSpray) every(this, ms * .85, 70, (k) => { const q = pts[Math.floor(Math.min(1, k / inT) * (n - 1))]; this.pDebris('drop', q, 3, { spd: 3, up: 1, size: .09, ms: 600, r: r }); }, 0);
  return run(this, tb, ms, (k, dt, t) => { m.uniforms.uT.value = t; m.uniforms.uL.value = Math.min(1.05, k / inT); m.uniforms.uL0.value = Math.max(0, (k - outT) / (1 - outT)); m.uniforms.uA.value = o.a || .95; }, o.delay || 0); };
// corona de salpicadura con gotas y ondas
SP.pSplash = function (at, o = {}) { const g = at.clone().setY(0), s = o.size || 1, p = PAL.agua, m = mat(this, 'water', { uC1: p[0], uC2: p[1], uC3: '#ffffff', uSp: 7, uAx: 1 }), c = mesh(geo(this, 'cyl'), m); c.position.copy(g);
  run(this, c, o.ms || 700, (k, dt, t) => { const e = easeOut(k); c.scale.set(s * (.6 + e * 1.6), s * 1.8 * Math.sin(Math.min(1, k * 1.4) * Math.PI) + .01, s * (.6 + e * 1.6)); m.uniforms.uT.value = t; m.uniforms.uL.value = 1; m.uniforms.uA.value = .8 * (1 - k); }, o.delay || 0);
  this.pDebris('drop', g.clone().setY(.3), o.n || 30, { spd: 6 * s, up: 2.2, size: .13 * Math.max(1, s * .8), ms: 1100, r: .4 * s, delay: o.delay || 0 });
  this.pDecal(g, 1, '#e8fbff', '#58b8ff', 5 * s, 1300, o.delay || 0, { a: .8 }); };
// ola gigante que avanza
SP.pWave = function (from, to, o = {}) { const TH = T(), W = o.w || 9, H = o.h || 5, gg = new TH.PlaneGeometry(W, H, 36, 14), pa = gg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i) + H / 2, k = y / H; pa.setXYZ(i, x, y * (1 - .15 * Math.cos(x / W * 6.28)), -Math.pow(k, 2.4) * H * .55 + Math.sin(x * 1.3) * .15 - Math.pow(x / (W / 2), 2) * W * .32); } gg.computeVertexNormals();
  const p = PAL.agua, m = mat(this, 'water', { uC1: p[0], uC2: '#1f78d0', uC3: '#ffffff', uSp: 5, uAx: 1 }), wv = mesh(gg, m), d = to.clone().sub(from).setY(0), L = d.length(); d.normalize();
  wv.rotation.y = Math.atan2(d.x, d.z); const f0 = from.clone().addScaledVector(d, -3).setY(0); let last = 0;
  return run(this, wv, o.ms || 1100, (k, dt, t) => { const e = easeIn(Math.min(1, k * 1.05)); wv.position.copy(f0).addScaledVector(d, (L + 4) * e); wv.scale.set(1, .35 + Math.sin(Math.min(1, k * 1.2) * Math.PI * .5) * .75, 1); m.uniforms.uT.value = t; m.uniforms.uL.value = 1; m.uniforms.uA.value = .92 * fadeEnd(k, .85);
    const now = performance.now(); if (now - last > 70) { last = now; const top = wv.position.clone().add(V(0, H * wv.scale.y * .95, 0)).addScaledVector(d, H * .35); this.pDebris('drop', top.add(V(rnd(-W / 3, W / 3) * Math.abs(d.z), 0, rnd(-W / 3, W / 3) * Math.abs(d.x))), 4, { spd: 3, up: 1.4, size: .12, ms: 700, r: 1.5 }); this.burst(top, '#ffffff', Q(6), { spd: 2, size: .4, life: 500 }); } }); };
// enredadera que crece por una curva
SP.pVine = function (from, to, o = {}) { const n = 36, ctl = o.ctl || lerp3(from, to, .5).add(V(rnd(-1, 1), o.arc ?? 2, rnd(-1, 1))), pts = [];
  for (let i = 0; i < n; i++) { const k = i / (n - 1), p = bez(from, ctl, to, k); p.x += Math.sin(k * 11 + (o.ph || 0)) * .14 * (1 - k); p.z += Math.cos(k * 9 + (o.ph || 0)) * .14 * (1 - k); pts.push(p); }
  const p = PAL.planta, r = o.r || .16, m = mat(this, 'vine', { uC1: '#7bd35a', uC2: '#2f7a2a', uC3: '#c8ff9a', uL: 0 }), v = mesh(tubeGeo(pts, (k) => r * (1.15 - k * .8), 7), m), ms = o.ms || 1100, g = o.grow || .4;
  let li = 0; return run(this, v, ms, (k) => { const L = Math.min(1, k / g); m.uniforms.uL.value = L; const idx = Math.floor(L * (n - 1)); if (!o.noLeaf && idx > li + 5) { li = idx; this.pDebris('leaf', pts[idx], 2, { spd: 1.2, up: .5, size: .22, ms: 900 }); }
    const s = k > .8 ? 1 - (k - .8) / .2 : 1; v.scale.setScalar(1); m.uniforms.uA.value = s; if (k > .8) m.uniforms.uL.value = L * s; }, o.delay || 0); };
// pilares de roca que brotan
SP.pPillars = function (at, o = {}) { const n = Q(o.n || 7), r = o.r ?? 2, h = o.h || 2.6;
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(-.2, .2), rr = o.r0 != null && i === 0 ? 0 : r * rnd(.75, 1.15), m = P(this).M.rock.clone(); m.color.set(['#7d7064', '#66594d', '#94846f', '#584c42'][i % 4]);
    const pl = mesh(geo(this, 'pillar'), m), hh = h * rnd(.7, 1.25), tilt = V(Math.cos(a), 0, Math.sin(a)); pl.position.copy(at).add(tilt.clone().multiplyScalar(rr)).setY(-hh);
    pl.rotation.set(tilt.z * .35 * (o.lean ?? 1), rnd(0, 6), -tilt.x * .35 * (o.lean ?? 1)); const w = (o.w || .9) * rnd(.7, 1.2), dl = (o.delay || 0) + i * (o.stagger ?? 35);
    run(this, pl, o.ms || 1300, (k) => { const up = k < .22 ? back(k / .22) : k > .8 ? 1 - easeIn((k - .8) / .2) : 1; pl.scale.set(w, hh, w); pl.position.y = -hh + hh * .98 * up; }, dl);
    setTimeout(() => { if (this.dead) return; this.pDebris('rock', pl.position.clone().setY(.2), 4, { spd: 4, up: 1.5, size: .16, ms: 900 }); }, dl + 40); }
  this.pSmoke(at.clone().setY(.4), { n: 7, r: r, size: 2.6, ms: 1300, delay: o.delay || 0, color: '#cdb796' }); };
// roca grande de cristal/piedra con malla deformada
const bigRock = (sc, size, color = '#776a5c', emi) => { const TH = T(), g = new TH.IcosahedronGeometry(1, 1), pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)), k = 1 + Math.sin(v.x * 3.1 + v.y * 2.3) * .12 + Math.cos(v.z * 2.7) * .1; pa.setXYZ(i, v.x * k, v.y * k * .9, v.z * k); } g.computeVertexNormals();
  const m = P(sc).M.rock.clone(); m.color.set(color); if (emi) { m.emissive = new TH.Color(emi); m.emissiveIntensity = .9; } const o = mesh(g, m); o.scale.setScalar(size); return o; };

// ---------- animaciones del cuerpo por poder ----------
// variables que lee el bucle: m.sq (aplastar/estirar), m.lean (inclinarse), m.dy (altura), m.spin (giro), y las nuevas del sombreador:
// m.tw (torsión), m.wv (ondulación), m.pf (inflarse), m.re (estirar cuello/cabeza hacia delante)
const KEYS = ['sq', 'lean', 'dy', 'spin', 'tw', 'wv', 'pf', 're'];
const pose = (sc, m, to, ms, e = 'io') => { const from = {}; KEYS.forEach(k => from[k] = m[k] || 0); return sc.tween(ms, (x) => { KEYS.forEach(k => { if (k in to) m[k] = from[k] + (to[k] - from[k]) * x; }); }, e); };
const rest = (sc, m, ms = 420) => pose(sc, m, { sq: 0, lean: 0, dy: 0, spin: 0, tw: 0, wv: 0, pf: 0, re: 0 }, ms, 'out');
// Conserva espacio para ambas siluetas y recoge los pies al regresar.
const goTo = (sc, i, frac, ms, e = 'in') => {
  const m = sc.mons[i], tg = sc.mons[1 - i], p0 = m.home;
  const dist = p0.distanceTo(tg.g.position) || 1;
  const limit = 1 - (m.w + tg.w) * .42 / dist;
  const to = lerp3(p0, tg.g.position, Math.min(frac, Math.max(.12, limit)));
  return sc.tween(ms, k => m.g.position.lerpVectors(p0, to, k), e);
};
const goHome = (sc, m) => {
  const start = m.g.position.clone(), d = Math.min(.42, start.distanceTo(m.home) * .09);
  return sc.tween(450, (x, k) => {
    m.g.position.lerpVectors(start, m.home, x);
    m.dy = 4 * d * k * (1 - k);
  }, 'io');
};
const BODY = {
  // rugido: toma aire (se infla y se echa atrás), luego empuja la cabeza al frente temblando
  roar: { wind: async (s, i, m) => { await pose(s, m, { pf: .28, lean: -.18, re: -.25, sq: .06 }, 380); await pose(s, m, { pf: -.1, lean: .2, re: .7, sq: -.08, wv: .5 }, 140, 'out'); }, hold: 700 },
  // abalanzarse: se agacha y salta hacia el rival en arco
  pounce: { wind: async (s, i, m) => {
    await pose(s, m, { sq: -.22, lean: .15, re: .2 }, 240);
    const j = s.tween(330, k => {
      const arc = 4 * k * (1 - k);
      m.dy = arc * Math.min(1.05, m.h * .32);
      m.sq = -.22 * (1 - k) + .2 * arc;
      m.lean = .15 - k * .33;
    }, 'lin');
    await goTo(s, i, .45, 330, 'io'); await j;
    await pose(s, m, { sq: -.16, lean: -.07 }, 90, 'out');
  }, back: true },
  // Una vuelta continua. La torsión se libera al aterrizar.
  spin: { wind: async (s, i, m) => {
    await pose(s, m, { sq: -.18, tw: -.65 }, 220);
    await s.tween(560, k => {
      const arc = Math.sin(k * Math.PI);
      m.spin = k * k * (3 - 2 * k) * Math.PI * 2;
      m.tw = -.65 * (1 - k) + .35 * arc;
      m.dy = arc * .52; m.sq = -.18 * (1 - k) + .12 * arc;
    }, 'lin');
    m.spin = 0; m.dy = 0;
  } },
  // pisotón: se para en dos patas y golpea el suelo
  stomp: { wind: async (s, i, m) => { for (let h = 0; h < 2; h++) { await pose(s, m, { lean: -.28, dy: .6, sq: .14, re: -.2 }, h ? 200 : 300, 'out'); await pose(s, m, { lean: .18, dy: 0, sq: -.3, re: .3 }, 110, 'in'); s.shake = Math.max(s.shake, .35); s.pDust(m.g.position, 1); } } },
  // conjuro: levita, se estira y se tuerce suave
  cast: { wind: async (s, i, m) => { await pose(s, m, { dy: 1.1, sq: .14, lean: -.12, pf: .12 }, 600, 'io'); }, hold: 900, sway: 1 },
  // carga: se agacha temblando y suelta
  charge: { wind: async (s, i, m) => { await pose(s, m, { sq: -.24, pf: .2, wv: .9, lean: .1 }, 520, 'in'); await pose(s, m, { sq: .26, pf: -.05, wv: 0, lean: .2, re: .45 }, 130, 'out'); } },
  // latigazo: torsión hacia atrás y suelta rápido
  whip: { wind: async (s, i, m) => { await pose(s, m, { tw: -1.1, lean: -.15, sq: -.08 }, 300, 'out'); await pose(s, m, { tw: 1, lean: .18, re: .4, sq: .06 }, 130, 'in'); await pose(s, m, { tw: -.25 }, 160, 'out'); } },
  // cabezazo: carrera hasta el rival
  headbutt: { wind: async (s, i, m) => { await pose(s, m, { lean: -.2, sq: -.15, re: -.3 }, 260); const p = pose(s, m, { lean: .3, re: .8, sq: .1 }, 200, 'in'); await goTo(s, i, .78, 240, 'in'); await p; s.shake = Math.max(s.shake, .5); await pose(s, m, { sq: -.25, re: .2 }, 90, 'out'); }, back: true },
  // salto con estrella: se agacha, salta alto y cae aplastando
  leap: { wind: async (s, i, m) => { await pose(s, m, { sq: -.3 }, 220); await s.tween(520, (x, k) => { m.dy = Math.sin(k * Math.PI) * 1.55; m.sq = -.3 * (1 - k) + .23 * Math.sin(k * Math.PI); m.spin = x * x * (3 - 2 * x) * Math.PI * 2; }, 'lin'); m.spin = 0; m.dy = 0; await pose(s, m, { sq: -.34, lean: .12 }, 90, 'out'); s.shake = Math.max(s.shake, .4); } },
  // sacudirse como perro mojado
  shake: { wind: async (s, i, m) => { await pose(s, m, { sq: -.1 }, 160); await s.tween(560, (x, k) => { m.tw = Math.sin(k * 40) * .55 * Math.sin(k * Math.PI); m.wv = Math.sin(k * Math.PI) * .8; }, 'lin'); m.tw = 0; m.wv = 0; await pose(s, m, { sq: .12, lean: .2, re: .4 }, 140, 'out'); } },
  // en dos patas, llamando al cielo
  rear: { wind: async (s, i, m) => { await pose(s, m, { lean: -.28, dy: .65, sq: .2, re: -.3, pf: .18 }, 480, 'out'); }, hold: 800, shiver: 1 },
  // se hunde en la tierra y emerge
  dig: { wind: async (s, i, m) => { await pose(s, m, { dy: -.6, sq: -.3, wv: .6 }, 380, 'in'); s.pDust(m.g.position, 1.2); await pose(s, m, { dy: .9, sq: .3, wv: 0, lean: .2, re: .4 }, 200, 'out'); await pose(s, m, { dy: 0, sq: -.12 }, 220, 'in'); } },
  // aliento sostenido: cuello estirado y cuerpo que vibra
  breath: { wind: async (s, i, m) => { await pose(s, m, { pf: .3, lean: -.22, re: -.2 }, 320); await pose(s, m, { pf: -.12, lean: .16, re: .85, sq: -.06 }, 160, 'out'); }, hold: 1000, shiver: 1 },
  // embestida a toda velocidad (con estela)
  dash: { wind: async (s, i, m) => { await pose(s, m, { sq: -.25, lean: .22, re: .3 }, 160); await goTo(s, i, .7, 150, 'in'); await pose(s, m, { sq: .2, lean: .26 }, 60); }, back: true },
  // danza: saltitos a los lados con giro
  dance: { wind: async (s, i, m) => { for (let h = 0; h < 3; h++) { await s.tween(260, (x, k) => { m.dy = Math.sin(k * Math.PI) * .8; m.tw = (h % 2 ? 1 : -1) * Math.sin(k * Math.PI) * .7; m.lean = (h % 2 ? .14 : -.14) * Math.sin(k * Math.PI); if (h === 2) m.spin = x * Math.PI * 2; }, 'lin'); } m.spin = 0; m.tw = 0; } },
  // reverencia (curas y mejoras)
  bow: { wind: async (s, i, m) => { await pose(s, m, { lean: .24, sq: -.12, re: .3 }, 320); await pose(s, m, { lean: -.12, sq: .14, dy: .5, pf: .15 }, 420, 'out'); }, hold: 600 },
  // meditar: se sienta, flota y respira hondo
  meditate: { wind: async (s, i, m) => { await pose(s, m, { sq: -.2, dy: .2 }, 300); await pose(s, m, { sq: .05, dy: .9, pf: .2 }, 700, 'io'); }, hold: 700, sway: 1 },
  // flotar girando (espíritus)
  float: { wind: async (s, i, m) => { await pose(s, m, { dy: .8, wv: .5, tw: .4 }, 420, 'io'); await s.tween(500, (x) => { m.spin = x * Math.PI * 2; }, 'io'); m.spin = 0; }, hold: 700, sway: 1 }
};
SP.pDust = function (at, s = 1) { this.pSmoke(at.clone().setY(.25), { n: 6, r: .8 * s, size: 2 * s, ms: 900, color: '#d9c4a2', up: .2, spd: 2.5, a: .55 }); };
// qué animación usa cada poder (cada poder de un tipo tiene una distinta)
const MOVE_BODY = {
  a1: 'pounce', a2: 'shake', a3: 'bow', a4: 'rear', a5: 'cast', d_agua: 'spin', w_helado: 'roar', w_geiser: 'dig', w_niebla: 'breath',
  f1: 'whip', f2: 'breath', f3: 'charge', f4: 'roar', f5: 'rear', d_fuego: 'cast', w_meteoro: 'leap', w_fantasma: 'float', w_ceniza: 'shake',
  p1: 'spin', p2: 'shake', p3: 'bow', p4: 'whip', p5: 'dig', d_planta: 'stomp', w_polen: 'breath', w_petalos: 'dance', w_tornado: 'cast',
  t1: 'whip', t2: 'stomp', t3: 'charge', t4: 'rear', t5: 'dig', d_tierra: 'leap', w_cabezazo: 'headbutt', w_rugido: 'roar',
  r1: 'whip', r2: 'rear', r3: 'charge', r4: 'roar', r5: 'cast', d_rayo: 'dash', w_rafaga: 'shake', w_puno: 'pounce',
  e1: 'float', e2: 'roar', e3: 'bow', e4: 'charge', e5: 'cast', d_espiritu: 'dance', w_vampiro: 'pounce', w_eclipse: 'meditate',
  s_exam: 'leap', s_ach: 'spin', s_talk: 'bow', w_rapido: 'dash', w_medita: 'meditate', w_danza: 'dance', w_estelar: 'cast', w_furia: 'charge'
};
A.MOVE_BODY = MOVE_BODY;
// tiembla o se mece mientras dura el poder
const holdLoop = (s, m, b) => {
  if (!b.hold) return;
  const action = s.curBody, tw = m.tw || 0, wv = m.wv || 0;
  s.tween(b.hold, k => {
    if (s.curBody !== action) return;
    const t = k * b.hold / 1000, envelope = Math.sin(k * Math.PI);
    if (b.shiver) m.wv = wv + envelope * (.24 + Math.sin(t * 20) * .1);
    if (b.sway) m.tw = tw + envelope * Math.sin(t * 3) * .25;
  }, 'lin');
};
SP.bodyPlay = async function (i, id) { const m = this.mons[i], b = BODY[MOVE_BODY[id]]; if (!m || m.gone || !b) return false; m.home = m.home || this.P[i].clone(); this.curBody = { i, b };
  try { await b.wind(this, i, m); } catch (e) { } holdLoop(this, m, b); return true; };
SP.bodyEnd = async function () { const cb = this.curBody; this.curBody = null; if (!cb) return; const m = this.mons[cb.i]; if (!m) return; const settle = rest(this, m, 450); if (cb.b.back) await goHome(this, m); await settle; };

// ---------- enganches con la escena ----------
const _lunge = SP.lunge;
SP.lunge = async function (i) { if (this._mvPlay && this.mons[i] && this.mons[i].glb) { const id = this._mvPlay; this._mvPlay = null; if (await this.bodyPlay(i, id)) return; } return _lunge.call(this, i); };
const _attack = SP.attack;
SP.attack = async function (i, type, tier, banner, id, cue) { this.warmPoderes(); this._mvPlay = id || null; this._mvT = type;
  try { await _attack.call(this, i, type, tier, banner, id, cue); } finally { this._mvPlay = null; this.bodyEnd(); } };
const _set = SP.setMon;
SP.setMon = async function (i, c, opt) { const r = await _set.call(this, i, c, opt); const m = this.mons[i]; if (m) { m.home = this.P[i].clone(); } setTimeout(() => this.warmPoderes(), 50); return r; };
// curas, mejoras y estados (sin daño): animación propia + efecto propio
const _selfFx = SP.selfFx;
// Una animación fallida no anula la cura o el cambio de estado. Recoger
// siempre la pose del lanzador y dejar que buff/heal usen el efecto base.
async function efectoEstado(s, i, id, rival) {
  const actor = rival ? 1 - i : i;
  const m = s.mons[actor], objetivo = s.mons[i];
  let bp;
  try {
    s.warmPoderes();
    if (m && m.glb) bp = s.bodyPlay(actor, id);
    SELF[id](s, objetivo, objetivo.g.position.clone(), rival ? m : undefined);
    await sleep(rival ? 1000 : 900);
    return true;
  } catch (err) {
    window.kLogErr?.(err, 'arena-estado-' + id);
    return false;
  } finally {
    if (bp) { await bp; await s.bodyEnd(); }
  }
}
SP.selfFx = async function (i, id) {
  return SELF[id] ? efectoEstado(this, i, id, false) : _selfFx.call(this, i, id);
};
const _buff = SP.buff;
SP.buff = async function (i, color, id) {
  const mv = this._mv;
  // Danza y las bajadas al rival (Rugido, Niebla) usan el poder en curso.
  if (!id && mv && SELF[mv]) {
    const move = A.MOVES[mv];
    if ((!move || !move.heal || move.debuff) && await efectoEstado(this, i, mv, !!move?.debuff)) return;
  }
  return _buff.call(this, i, color, id);
};
const _heal = SP.heal;
SP.heal = async function (i, color, id) { return _heal.call(this, i, color, id || (this._mv && SELF[this._mv] && !(A.MOVES[this._mv] || {}).pow ? this._mv : id)); };

// ---------- los poderes ----------
const W = (s, i, k) => s.mons[i] && s.mons[i].g.position.clone().setY(s.mons[i].h * k);
const FX = A.MOVEFX;
// ===== AGUA =====
FX.a1 = async (s, f, t, g) => { s.snd('water'); s.pWaterJet(f, t, { r: .42, arc: 1.6, ms: 800 }); s.pWaterJet(f, t, { r: .2, arc: 1.7, ms: 760, c1: '#ffffff', noSpray: true, delay: 40 }); await sleep(330); s.pSplash(t.clone().setY(0), { size: .9 }); s.pDebris('drop', t, 26, { spd: 5, up: 1.2, size: .12, ms: 900, r: .5 }); await sleep(350); };
FX.a2 = async (s, f, t, g) => { s.snd('water'); for (let n = 0; n < Q(7); n++) { const o = s.pOrb(f.clone(), { c1: '#ffffff', c2: '#6cc8ff', c3: '#0a3f80', size: rnd(.22, .42) }), a = f.clone(), b = t.clone().add(V(rnd(-.8, .8), rnd(-.6, .8), rnd(-.5, .5))), ph = rnd(0, 6);
    run(s, o, rnd(650, 900), (k, dt, tt) => { o.position.lerpVectors(a, b, easeOut(k)); o.position.y += Math.sin(k * 9 + ph) * .25; o.scale.setScalar(o.userData.s0 || (o.userData.s0 = o.scale.x)); o.userData.tick(tt, k > .95 ? 0 : .9);
      if (k >= 1) { s.pDebris('drop', o.position.clone(), 8, { spd: 3, up: .6, size: .08, ms: 600 }); s.pGlint(o.position.clone(), '#bfe8ff', 1.2, 300); } }, n * 80); }
  await sleep(1000); s.pDecal(g, 1, '#e8fbff', '#58b8ff', 4, 900); };
FX.a4 = async (s, f, t, g, me, tg, big) => { s.snd('water'); const top = g.clone().setY(15); s.pDecal(g, 1, '#e8fbff', '#58b8ff', 5, 1800);
  s.pWaterJet(top, g.clone().setY(.2), { r: big ? 1 : .8, arc: 0, ms: 1200, in: .3, out: .75, sp: 14, noSpray: true }); s.pWaterJet(top.clone().add(V(.5, 0, .3)), g.clone().setY(.2), { r: .45, arc: 0, ms: 1100, in: .32, out: .8, sp: 18, c1: '#ffffff', noSpray: true });
  await sleep(380); s.pSplash(g, { size: big ? 1.5 : 1.2, n: 50 }); s.pSmoke(g.clone().setY(.6), { n: 8, color: '#e8f6ff', size: 3, r: 1.2, a: .45 }); s.shake = .6;
  every(s, 700, 120, () => s.pDebris('drop', g.clone().setY(.4), 10, { spd: 6, up: 1.6, size: .12, ms: 800 })); await sleep(700); };
FX.a5 = async (s, f, t, g, me, tg) => { s.snd('water'); s.pDecal(me.g.position, 1, '#e8fbff', '#58b8ff', 6, 1400); s.pSwirl(me.g.position, { t: 'agua', h: 3, r1: 2, sp: 6, ms: 900, a: .6 });
  s.pWave(me.g.position, tg.g.position, { ms: 1250, w: 12, h: 5.8 }); await sleep(950); s.pSplash(g, { size: 1.7, n: 60 }); s.shake = 1; s.pDebris('drop', t, 40, { spd: 9, up: 1, size: .14, ms: 1200, r: 1 }); s.pSmoke(g.clone().setY(1), { n: 9, color: '#eaf8ff', size: 3.4, r: 1.5, a: .45 }); await sleep(500); };
FX.d_agua = async (s, f, t, g) => { s.snd('water'); s.pSwirl(g, { t: 'agua', h: 7, r0: 1.2, r1: 2.4, sp: 7, tw: 7, ms: 1700 }); s.pDecal(g, 1, '#e8fbff', '#58b8ff', 6, 1700);
  s.pWaterJet(f, t, { r: .34, spiral: 2.2, sr: 1.3, arc: 2, ms: 1000, in: .45, sp: 12 }); s.pWaterJet(f, t, { r: .22, spiral: -2.2, sr: 1, arc: 2.4, ms: 1000, in: .5, sp: 12, c1: '#ffffff', delay: 120 });
  await sleep(600); s.pDebris('drop', g.clone().setY(.5), 50, { spd: 4, size: .12, ms: 1300, swirl: { c: g, w: 30, up: 9, in: 4 }, grav: 4 }); await sleep(500); s.pSplash(g, { size: 1.4 }); };
FX.w_helado = async (s, f, t, g) => { s.snd('water'); s.pDecal(g, 0, '#ffffff', '#7fd0ff', 5, 1500); const d = s.awayOf(1);
  for (let n = 0; n < Q(10); n++) { const side = n % 2 ? 1 : -1, a = (n >> 1) / 5 * 2.4 - 1.2; const m = mesh(geo(s, 'shard'), P(s).M.ice.clone()), base = g.clone().add(V(Math.cos(a) * 1.4 * d.z, 0, 0)).add(V(-d.z * side * 1.5, 0, d.x * side * 1.5)), h = rnd(1.4, 2.4);
    m.position.copy(base); run(s, m, 1200, (k) => { const up = k < .25 ? back(k / .25) : k > .8 ? 1 - (k - .8) / .2 : 1; m.scale.set(1.1, h * 1.4 * up, 1.1); m.rotation.set(side * (.5 + Math.min(1, k * 3) * .4) * -d.x, 0, side * (.5 + Math.min(1, k * 3) * .4) * d.z); }, n * 25); }
  await sleep(300); s.pDebris('ice', t, 22, { spd: 6, size: .35, ms: 1000 }); s.burst(t, '#ffffff', Q(40), { spd: 5, size: .3, life: 900, grav: 1 }); s.pLight(t, '#bfe8ff', 6, 400); await sleep(600); };
FX.w_geiser = async (s, f, t, g, me) => { s.snd('water'); s.pDecal(g, 1, '#e8fbff', '#58b8ff', 4, 1600); s.pDebris('drop', g.clone().setY(.1), 14, { spd: 2, up: 3, size: .1, ms: 500 }); await sleep(300); s.shake = .6;
  s.pWaterJet(g.clone().setY(0), g.clone().setY(9), { r: .75, arc: 0, ms: 1100, in: .2, out: .7, sp: -12, taper: true }); s.pSmoke(g.clone().setY(.5), { n: 6, color: '#ffffff', size: 2.6, a: .5 });
  every(s, 800, 80, () => s.pDebris('drop', g.clone().setY(rnd(5, 8)), 6, { spd: 5, up: .8, size: .14, ms: 1100, r: .4 })); await sleep(800); s.pTrail((k) => lerp3(t, W(s, 0, .5) || t, easeOut(k)).add(V(0, Math.sin(k * Math.PI) * 1.5, 0)), { t: 'agua', ms: 700, w: .3 }); };
// ===== FUEGO =====
FX.f1 = async (s, f, t) => { s.snd('fire'); for (let n = 0; n < 3; n++) { const a = f.clone().add(V(0, n * .15, 0)), b = t.clone().add(V(rnd(-.4, .4), rnd(-.3, .3), 0)), c = lerp3(a, b, .5).add(V(0, 1 + n * .6, 0)), o = s.pOrb(a, { t: 'fuego', size: .3 });
    run(s, o, 420, (k, dt, tt) => { o.position.copy(bez(a, c, b, k)); o.userData.tick(tt, k >= 1 ? 0 : 1); if (k >= 1) s.pBoom(b, { size: 1.4, n: 4, embers: 18, pow: 4 }); }, n * 110);
    s.pTrail((k) => bez(a, c, b, Math.min(1, k * 1.25)), { t: 'fuego', ms: 520, w: .22, delay: n * 110 }); }
  await sleep(800); };
FX.f2 = async (s, f, t, g) => { s.snd('fire'); s.pFlameJet(f, t, { ms: 800, size: 2.2, spread: .6 }); await sleep(650); s.pBoom(t, { size: 2.4, n: 7 }); s.pScorch(g, 3.5); s.pDecal(g, 0, '#ffd27a', '#ff4a10', 3.5, 1300, 0, { a: .7 }); await sleep(400); };
FX.f4 = async (s, f, t, g) => { s.snd('fire'); s.pFlameJet(f, t, { ms: 1300, size: 2.8, spread: .9 }); await sleep(700); s.pSwirl(g, { t: 'fuego', c1: '#fff0b0', c2: '#ff6a1a', h: 5.5, r0: 1, r1: 1.9, sp: 5, ms: 1200 }); s.pScorch(g, 4.5);
  s.pDecal(g, 0, '#ffd27a', '#ff3a10', 4.5, 1600); every(s, 900, 120, () => s.pFlame(g.clone().add(V(rnd(-1.3, 1.3), .5, rnd(-1.3, 1.3))), { size: rnd(1.4, 2.2), ms: 650, rise: 2 })); s.shake = .5; await sleep(800); };
FX.f5 = async (s, f, t, g, me, tg, big) => { s.snd('fire'); const top = me.g.position.clone().setY(me.h + 2), sun = s.pOrb(top, { c1: '#fffbe0', c2: '#ffb020', c3: '#ff4010', size: .1 });
  const cor = []; for (let n = 0; n < Q(6); n++) cor.push(s.pFlame(top, { ms: 1500, s0: 1, size: 3.4, sh: 0, ph: n * 3 }));
  await s.tween(800, (k) => { sun.scale.setScalar(.1 + 2 * easeOut(k)); sun.userData.tick((performance.now() - s.t0) / 1000, 1); cor.forEach((c, n) => c.position.copy(top).add(V(Math.cos(n + k * 3) * .6, Math.sin(n + k * 3) * .6, 0))); }, 'out');
  s.pLight(top, '#ffb52e', 8, 400); s.pDecal(g, 2, '#fff0b0', '#ff7a1a', 6, 1500, 0, { spin: 1 });
  await s.tween(520, (k) => { const p = lerp3(top, t, easeIn(k)); sun.position.copy(p); sun.userData.tick((performance.now() - s.t0) / 1000, 1); cor.forEach((c, n) => c.position.copy(p).add(V(Math.cos(n * 1.1) * .5, Math.sin(n * 1.1) * .5, 0))); if (Math.random() < .5) s.pFlame(p, { ms: 400, size: 1.6, rise: 1 }); }, 'in');
  s.s.remove(sun); sun.material.dispose(); s.pBoom(t, { size: big ? 4.6 : 3.8, n: 12, embers: 120, pow: 12 }); s.pSwirl(g, { t: 'fuego', c1: '#fff0b0', c2: '#ff6a1a', h: 6, r0: 1.4, r1: 3, sp: 6, ms: 1300 });
  s.pScorch(g, 6); s.pDecal(g, 0, '#ffd27a', '#ff3a10', 6.5, 1800); s.shake = 1.1; await sleep(700); };
FX.d_fuego = async (s, f, t, g, me) => { s.snd('fire'); const a = f.clone(), up = f.clone().add(V(0, 5, 0)), b = t.clone(), body = s.pOrb(a, { t: 'fuego', size: .55 }); const path = (k) => k < .5 ? bez(a, a.clone().add(V(0, 3, 0)), up, k * 2) : bez(up, lerp3(up, b, .5).add(V(0, 1.5, 0)), b, (k - .5) * 2);
  const wing = (sd) => (k) => { const p = path(k), fl = Math.sin(k * 30) * .9; return p.add(V(sd * 1.4, fl, 0)); };
  s.pTrail(wing(1), { t: 'fuego', c1: '#fff0b0', c2: '#ff5a10', ms: 1200, w: .55, n: 20 }); s.pTrail(wing(-1), { t: 'fuego', c1: '#fff0b0', c2: '#ff5a10', ms: 1200, w: .55, n: 20 }); s.pTrail(path, { t: 'fuego', ms: 1250, w: .35, n: 30 });
  await s.tween(1100, (k) => { const p = path(k); body.position.copy(p); body.userData.tick((performance.now() - s.t0) / 1000, 1); if (Math.random() < .55) s.pFlame(p, { ms: 450, size: 1.4, rise: 1.2 }); }, 'io');
  s.s.remove(body); body.material.dispose(); s.pBoom(t, { size: 3, n: 8 }); s.pScorch(g, 4); await sleep(300); s.pTrail((k) => lerp3(t, me.g.position.clone().setY(me.h * .5), easeOut(k)).add(V(0, Math.sin(k * Math.PI) * 2, 0)), { t: 'fuego', ms: 700, w: .3 });
  await sleep(500); s.pFlame(me.g.position.clone().setY(me.h * .5), { ms: 700, size: me.h * 1.6, sh: 0, a: .6 }); };
FX.w_meteoro = async (s, f, t, g, me, tg, big) => { s.snd('fire'); const top = g.clone().add(V(-6 * (s.mons.indexOf(me) ? -1 : 1), 16, -4)), rk = bigRock(s, 1, '#4a2a18', '#ff5a10'); rk.position.copy(top); s.s.add(rk);
  s.pTrail((k) => lerp3(top, g.clone().setY(tg.h * .4), easeIn(k)), { t: 'fuego', c1: '#fff0b0', c2: '#ff4a10', ms: 900, w: 1.2, n: 24 });
  await s.tween(700, (k) => { rk.position.lerpVectors(top, g.clone().setY(tg.h * .4), easeIn(k)); rk.rotation.x += .1; rk.rotation.z += .07; if (Math.random() < .7) s.pFlame(rk.position.clone(), { ms: 380, size: 2.2, rise: .5 }); }, 'lin');
  s.s.remove(rk); rk.geometry.dispose(); rk.material.dispose(); s.pBoom(g.clone().setY(1), { size: big ? 4.4 : 3.8, n: 12, embers: 100, pow: 12 }); s.pDebris('rock', g.clone().setY(.5), 26, { spd: 9, size: .3, ms: 1500, colors: ['#3a2418', '#5a3a28', '#ff7a2a'] });
  s.pScorch(g, 6); s.pDecal(g, 0, '#ffd27a', '#ff3a10', 6, 1900); s.shake = 1.2; s.pSmoke(g.clone().setY(1), { n: 9, color: '#5a4a40', size: 3.4, r: 1.4, a: .55 }); await sleep(600); };
const GHOST = ['#e8f0ff', '#7a8cff', '#1a1060'];
FX.w_fantasma = async (s, f, t, g) => { s.snd('ghost'); for (let n = 0; n < 4; n++) { const a = f.clone(), b = t.clone().add(V(rnd(-.6, .6), rnd(-.3, .6), 0)), ph = n * 1.6, path = (k) => lerp3(a, b, easeIn(k)).add(V(Math.sin(k * 7 + ph) * .7, Math.sin(k * Math.PI) * 1.6 + Math.cos(k * 6 + ph) * .4, Math.cos(k * 7 + ph) * .5));
    s.pTrail(path, { c1: '#e8f0ff', c2: '#6a7cff', ms: 1000, w: .35, delay: n * 120 }); every(s, 900, 60, (k) => s.pFlame(path(k), { ms: 380, size: .9, pal: GHOST, rise: .6 }), n * 120); }
  await sleep(1050); for (let n = 0; n < Q(5); n++) s.pFlame(g.clone().add(V(Math.cos(n * 1.25) * 1.1, .6, Math.sin(n * 1.25) * 1.1)), { ms: 1100, size: 2.2, pal: GHOST, rise: 1.2, delay: n * 60 });
  s.pDecal(g, 2, '#e8f0ff', '#6a7cff', 4.5, 1300, 0, { spin: 1.5 }); s.pLight(t, '#7a8cff', 6, 500); await sleep(500); };
FX.w_ceniza = async (s, f, t, g) => { s.snd('fire'); s.pSmoke(g.clone().setY(7), { n: 12, color: '#3a3030', size: 4.2, r: 2.2, up: .1, rise: 0, spd: .8, ms: 1900, a: .8 });
  every(s, 1300, 40, () => { const p = g.clone().add(V(rnd(-2.2, 2.2), 7, rnd(-2.2, 2.2))); s.pFlame(p, { vel: V(rnd(-.5, .5), -9, rnd(-.3, .3)), ms: 760, s0: .4, size: .6, sh: 0 }); }, 250);
  every(s, 1200, 130, () => s.pFlame(g.clone().add(V(rnd(-1.6, 1.6), .4, rnd(-1.6, 1.6))), { ms: 500, size: 1.2, rise: 1.5 }), 700); await sleep(1500); s.pScorch(g, 4); };
// ===== PLANTA =====
FX.p1 = async (s, f, t) => { s.snd('leaf'); for (let n = 0; n < Q(6); n++) { const a = f.clone(), b = t.clone().add(V(rnd(-.5, .5), rnd(-.4, .5), 0)), c = lerp3(a, b, .5).add(V(rnd(-2, 2), rnd(.5, 2.5), rnd(-1.5, 1.5)));
    s.pTrail((k) => bez(a, c, b, easeIn(k)), { t: 'planta', ms: 520, w: .26, delay: n * 70 }); s.pDebris('leaf', a, 1, { dir: b.clone().sub(a).normalize(), spread: 0, spd: 0, size: .45, ms: 480, grav: 0, spin: 3, delay: n * 70 }); }
  await sleep(420); for (let n = 0; n < 3; n++) s.pSlash(t, { t: 'planta', size: 3.2, ang: n * 1.2, delay: n * 70 }); s.pDebris('leaf', t, 24, { spd: 5, size: .22, ms: 1300 }); await sleep(450); };
FX.p2 = async (s, f, t, g) => { s.snd('leaf'); s.stream(f, t, '#e0b8ff', 1300, Q(140), { spread: 2.4, grow: 1, size: .35, wave: .6, arc: 1.5, life: .7 }); s.stream(f, t, '#c8ff9a', 1300, Q(60), { spread: 2, size: .3, wave: .4, arc: 1, life: .7 });
  s.pSmoke(f, { n: 5, color: '#d8b8ff', size: 1.8, a: .4, spd: 3 }); await sleep(1000); s.pSwirl(g, { c1: '#f4e0ff', c2: '#b080ff', h: 3.5, r1: 1.8, ms: 1200, a: .7 });
  s.pSmoke(g.clone().setY(1), { n: 8, color: '#d8b8ff', size: 2.6, r: 1.2, a: .5 }); s.pDebris('petal', g.clone().setY(3), 18, { spd: 1, up: .2, size: .2, ms: 1600, colors: ['#e8c8ff', '#c8ff9a', '#ffffff'] }); await sleep(500); };
FX.p4 = async (s, f, t, g, me) => { s.snd('leaf'); const base = me.g.position.clone().setY(.1); s.pDecal(base, 4, '#c8ff9a', '#2f8a3a', 3, 1500);
  s.pVine(base, t.clone(), { ms: 1200, r: .2, arc: 3, grow: .35 }); s.pVine(base.clone().add(V(.4, 0, .3)), t.clone().add(V(0, .4, 0)), { ms: 1200, r: .13, arc: 4, grow: .38, ph: 2, delay: 80 });
  await sleep(480); s.pSlash(t, { t: 'planta', size: 3.6, ang: .3, sweep: 3 }); s.pSlash(t, { c1: '#ffffff', c2: '#7bd35a', size: 2.8, ang: 2.2, delay: 90 }); s.shake = .45; s.pDebris('leaf', t, 26, { spd: 6, size: .24, ms: 1300 }); await sleep(700); };
FX.p5 = async (s, f, t, g, me, tg, big) => { s.snd('leaf'); s.pDecal(g, 4, '#c8ff9a', '#2f8a3a', 7, 2200); s.shake = .5;
  for (let n = 0; n < Q(7); n++) { const a = n / 7 * 6.28, b = g.clone().add(V(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4)); s.pVine(b, g.clone().add(V(Math.cos(a + 1) * .6, tg.h * rnd(.5, 1.1), Math.sin(a + 1) * .6)), { ms: 1700, r: rnd(.16, .26), arc: 3.5, grow: .45, ph: n, delay: n * 60, ctl: b.clone().add(V(0, 4, 0)) }); }
  await sleep(500); s.pDebris('leaf', g.clone().setY(.5), 50, { spd: 3, size: .26, ms: 1800, swirl: { c: g, w: 22, up: 5, in: 3 }, grav: 1 }); s.pSwirl(g, { t: 'planta', h: 7, r1: 2.6, ms: 1500, a: .6 });
  s.pSwirl(g, { c1: '#fffbe0', c2: '#ffe08a', h: 14, r0: .8, r1: 1.2, tw: 1, sp: 2, ms: 1400, a: .7, delay: 400 }); await sleep(1000); s.pTrail((k) => lerp3(t, me.g.position.clone().setY(me.h * .5), easeOut(k)).add(V(0, Math.sin(k * Math.PI) * 2, 0)), { t: 'planta', ms: 800, w: .35 }); await sleep(400); };
FX.d_planta = async (s, f, t, g, me, tg) => { s.snd('leaf'); s.pDecal(g, 4, '#c8ff9a', '#2f8a3a', 5, 1800);
  for (let n = 0; n < Q(5); n++) { const a = n / 5 * 6.28, b = g.clone().add(V(Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8)); s.pVine(b, g.clone().add(V(Math.cos(a) * .35, tg.h * .55, Math.sin(a) * .35)), { ms: 1500, r: .15, arc: 1.5, grow: .35, delay: n * 50, ctl: b.clone().add(V(0, 2.5, 0)), noLeaf: n % 2 }); }
  await sleep(700); for (let n = 0; n < 3; n++) { const ph = n * 2; s.pTrail((k) => lerp3(t, me.g.position.clone().setY(me.h * .5), easeOut(k)).add(V(Math.sin(k * 8 + ph) * .5, Math.sin(k * Math.PI) * 2.2, Math.cos(k * 8 + ph) * .5)), { c1: '#e8ffd0', c2: '#4fd068', ms: 900, w: .3, delay: n * 120 }); }
  await sleep(900); s.pGlint(me.g.position.clone().setY(me.h * .5), '#8dff9c', me.h * 2, 600); };
FX.w_polen = async (s, f, t, g) => { s.snd('leaf'); s.stream(f, t, '#ffe27a', 1200, Q(160), { spread: 1.8, size: .3, wave: .7, arc: 1.4, life: .75 }); every(s, 1000, 60, () => s.pGlint(lerp3(f, t, Math.random()).add(V(rnd(-.8, .8), rnd(0, 1.5), rnd(-.8, .8))), '#ffe27a', .5, 600, 0, true));
  await sleep(1100); s.pSmoke(g.clone().setY(1.2), { n: 9, color: '#ffd8ec', size: 2.8, r: 1.1, a: .5, spd: 1 }); s.pSwirl(g, { c1: '#fff6d0', c2: '#ffc8e0', h: 3, r1: 1.6, ms: 1300, a: .6, sp: 2 }); await sleep(600); };
FX.w_petalos = async (s, f, t, g) => { s.snd('leaf'); for (let w = 0; w < 3; w++) { s.pDebris('petal', f.clone(), 22, { dir: t.clone().sub(f).normalize(), spread: .35, spd: 9, size: .22, ms: 1000, grav: .4, delay: w * 220 });
    s.pTrail((k) => lerp3(f, t, easeIn(k)).add(V(0, Math.sin(k * Math.PI) * (1 + w * .5), 0)), { c1: '#ffffff', c2: '#ff9ac8', ms: 600, w: .3, delay: w * 220 }); }
  await sleep(800); for (let n = 0; n < 3; n++) s.pSlash(t, { c1: '#ffffff', c2: '#ff9ac8', size: 2.6, ang: n * 2, delay: n * 110 }); s.pDebris('petal', t, 30, { spd: 4, size: .2, ms: 1500 }); await sleep(500); };
FX.w_tornado = async (s, f, t, g, me, tg) => { s.snd('leaf'); const a = me.g.position.clone(), b = tg.g.position.clone(); let c = a.clone(); const pos = () => c;
  s.pSwirl(a, { t: 'planta', h: 5, r0: .7, r1: 2, sp: 9, tw: 6, ms: 1400, follow: pos, a: .7 }); const lv = s.pDebris('leaf', a.clone().setY(.5), 40, { spd: 2, size: .24, ms: 1500, swirl: { c, w: 34, up: 5, in: 6 }, grav: 2 });
  await s.tween(800, (k) => { c.copy(lerp3(a, b, easeIn(k))); }, 'lin'); s.pDebris('leaf', t, 26, { spd: 6, size: .24, ms: 1200 }); s.shake = .4; await sleep(600); };
// ===== TIERRA =====
FX.t1 = async (s, f, t, g, me) => { s.snd('rock'); const p0 = me.g.position.clone().add(V(s.mons.indexOf(me) ? -1 : 1, 0, 0)).setY(-.6), rk = bigRock(s, .5); rk.position.copy(p0); s.s.add(rk); s.pDust(p0, .8);
  await s.tween(320, (k) => { rk.position.y = -.6 + easeOut(k) * (me.h + .4); rk.rotation.y += .05; }, 'out'); const a = rk.position.clone();
  s.pTrail((k) => lerp3(a, t, easeIn(k)).add(V(0, Math.sin(k * Math.PI) * 1.2, 0)), { c1: '#fff0d0', c2: '#b7864b', ms: 460, w: .3 });
  await s.tween(380, (k) => { rk.position.copy(lerp3(a, t, easeIn(k))).add(V(0, Math.sin(k * Math.PI) * 1.2, 0)); rk.rotation.x += .3; }, 'lin');
  s.s.remove(rk); rk.geometry.dispose(); rk.material.dispose(); s.pDebris('rock', t, 22, { spd: 6, size: .22, ms: 1300 }); s.pSmoke(t, { n: 6, color: '#d9c4a2', size: 2.2, a: .5 }); s.pDecal(g, 0, '#ffe2b0', '#8a5a2a', 3, 1100, 0, { a: .7 }); s.shake = .45; await sleep(300); };
FX.t2 = async (s, f, t, g, me) => { s.snd('rock'); const a = me.g.position.clone(); for (let n = 0; n < 3; n++) { s.snd('rock'); s.pDecal(g, 0, '#ffe2b0', '#8a5a2a', 4 + n * 2, 1100, 0, { a: .8 });
    s.shockRing(g, '#c79a5b', 5 + n * 3, 600); for (let r = 0; r < Q(6); r++) { const p = g.clone().add(V(rnd(-2.5, 2.5), 0, rnd(-2.5, 2.5))); s.pDebris('rock', p, 3, { spd: 4, up: 2, size: .2, ms: 900 }); }
    s.pDust(lerp3(a, g, .5 + n * .25), 1.2); s.shake = .5 + n * .2; await sleep(280); } await sleep(300); };
FX.t4 = async (s, f, t, g, me, tg) => { s.snd('rock'); s.pSmoke(g.clone().setY(9), { n: 6, color: '#c8b496', size: 3.4, r: 2, rise: -1, a: .45 });
  for (let n = 0; n < Q(10); n++) { const r = bigRock(s, rnd(.35, .75)), p = g.clone().add(V(rnd(-1.8, 1.8), 0, rnd(-1.8, 1.8))), top = p.clone().setY(12 + rnd(0, 3)), land = r.scale.x * .7; r.position.copy(top);
    let vy = 0, y = top.y, bounces = 0; run(s, r, 1500, (k, dt) => { vy -= 30 * dt; y += vy * dt; if (y < land) { y = land; vy = -vy * .3; if (bounces++ === 0) { s.pDebris('rock', p.clone().setY(.2), 5, { spd: 5, size: .16, ms: 800 }); s.pDust(p, .8); s.shake = Math.max(s.shake, .35); } } r.position.y = y; r.rotation.x += dt * 4; if (k > .85) r.scale.multiplyScalar(.9); }, n * 70); }
  await sleep(900); s.pDecal(g, 0, '#ffe2b0', '#8a5a2a', 5.5, 1300); s.shockRing(g, '#c79a5b', 9, 700); await sleep(500); };
FX.t5 = async (s, f, t, g, me) => { s.snd('rock'); const a = me.g.position.clone(); for (let n = 1; n <= 6; n++) { const p = lerp3(a, g, n / 6); s.pDecal(p, 0, '#ffd08a', '#ff6a10', 2.4 + n * .3, 1400, 0, { a: .9 }); s.pPillars(p, { n: 3, r: .9, h: 1.2 + n * .25, ms: 1100, w: .5 }); s.shake = .4 + n * .12; await sleep(110); }
  s.snd('slam'); s.pPillars(g, { n: 8, r: 1.9, h: 3.2, ms: 1400, w: .9 }); s.pDecal(g, 0, '#ffd08a', '#ff5a10', 7, 1800); s.pDebris('rock', g.clone().setY(.5), 30, { spd: 9, size: .28, ms: 1500 }); s.pLight(g, '#ffcf8a', 8, 400); s.shake = 1.2; await sleep(700); };
FX.d_tierra = async (s, f, t, g, me, tg) => { s.snd('whoosh'); const top = g.clone().setY(13), fist = bigRock(s, 1.6, '#9a7246'); fist.position.copy(top); s.s.add(fist); const land = tg.h * .5 + 1.4;
  s.pTrail((k) => lerp3(top, g.clone().setY(land), easeIn(k)), { c1: '#fff0d0', c2: '#b7864b', ms: 560, w: 1.2 });
  await s.tween(480, (k) => { fist.position.y = 13 - (13 - land) * easeIn(k); fist.rotation.y += .04; }, 'lin'); s.snd('slam');
  s.pPillars(g, { n: 9, r: 2.6, h: 2.4, ms: 1300, lean: 1.4 }); s.pDecal(g, 0, '#ffe2b0', '#8a5a2a', 8, 1800); s.pScorch(g, 6); s.pDebris('rock', g.clone().setY(.6), 36, { spd: 10, size: .3, ms: 1600 }); s.pLight(g, '#ffcf8a', 8, 400); s.shake = 1.3;
  await sleep(350); await s.tween(380, (k) => { fist.scale.setScalar(1.6 * (1 - k)); }, 'in'); s.s.remove(fist); fist.geometry.dispose(); fist.material.dispose(); };
FX.w_cabezazo = async (s, f, t, g) => { s.snd('rock'); s.shockRing(t, '#ffffff', 5, 380); s.pDecal(g, 0, '#ffe2b0', '#8a5a2a', 3.5, 1100); s.pDebris('rock', t, 22, { spd: 7, size: .22, ms: 1200 }); s.pSmoke(t, { n: 6, color: '#d9c4a2', size: 2.4, a: .5 }); s.pGlint(t, '#ffffff', 3.5, 300, 0, true); s.shake = .7; await sleep(350); };
// ===== RAYO =====
FX.r1 = async (s, f, t, g, me, tg) => { s.snd('zap'); s.pBolt(f, t, { w: .34, depth: 5, ms: 460, re: 4, bp: .4 }); s.pBolt(f, t, { w: .2, depth: 5, ms: 380, re: 3, c: 'c', delay: 60 }); s.pLight(t, '#fff6c0', 5, 300);
  await sleep(220); s.burst(t, '#fff6c0', Q(30), { spd: 7, size: .3, life: 500 }); s.pArcs(tg, 500); s.pGlint(t, '#ffffff', 2.4, 260, 0, true); await sleep(250); };
FX.r2 = async (s, f, t, g, me, tg, big) => { s.snd('zap'); s.pSmoke(g.clone().setY(9), { n: 8, color: '#3a3a5a', size: 4, r: 2, rise: 0, spd: .5, ms: 1400, a: .7 }); s.flash('#2a2a5a', 3, 300); await sleep(250);
  s.pSkyBolt(g, { w: big ? .75 : .6, r: 5.5, pow: big ? 12 : 9, shake: .6 }); await sleep(160); s.pSkyBolt(g.clone().add(V(rnd(-.6, .6), 0, rnd(-.6, .6))), { w: .35, r: 3, noGround: true }); s.pArcs(tg, 700); await sleep(500); };
FX.r4 = async (s, f, t, g, me, tg) => { s.snd('zap'); const l = t.clone().add(V(-.7, .2, 0)), r = t.clone().add(V(.7, -.1, 0));
  s.pBolt(f, l, { w: .3, ms: 520, re: 4, bp: .45 }); s.pBolt(f, r, { w: .3, ms: 520, re: 4, bp: .45, c: 'c', delay: 140 }); await sleep(260);
  s.pSkyBolt(g.clone().add(V(-.6, 0, 0)), { w: .5, r: 4 }); await sleep(160); s.pSkyBolt(g.clone().add(V(.6, 0, 0)), { w: .5, r: 4, c: 'c' }); s.pArcs(tg, 800, 'c'); await sleep(500); };
FX.r5 = async (s, f, t, g, me, tg) => { s.snd('zap'); s.pSmoke(g.clone().setY(10), { n: 12, color: '#2a2a48', size: 5, r: 3, rise: 0, spd: .5, ms: 2400, a: .8 }); s.flash('#1a1a40', 4, 600); s.pDecal(g, 2, '#ffffff', '#ffd21a', 8, 2200, 0, { spin: 1.2 });
  for (let n = 0; n < Q(7); n++) { const a = n / 7 * 6.28; s.pSkyBolt(g.clone().add(V(Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6)), { w: .4, r: 3, c: n % 2 ? 'c' : 'y', noGround: n % 2, pow: 5 }); await sleep(110); }
  s.pSkyBolt(g, { w: 1.1, r: 8, pow: 14, shake: 1.1 }); s.pBolt(g.clone().setY(16), g, { w: .6, ms: 700, re: 6, depth: 6, bp: .6, c: 'c', delay: 60 }); s.pArcs(tg, 1000); await sleep(700); };
FX.d_rayo = async (s, f, t, g, me) => { s.snd('zap'); const i = s.mons.indexOf(me), a = (me.home || me.g.position).clone().setY(me.h * .5);
  s.pTrail(() => me.g.position.clone().setY(me.h * .5), { c1: '#ffffff', c2: '#ffd21a', ms: 500, w: me.h * .45, taper: true, n: 18 }); s.pBolt(a, t, { w: .2, ms: 300, re: 3, depth: 4 });
  for (let n = 0; n < 3; n++) s.pSlash(t, { c1: '#ffffff', c2: '#ffd21a', size: 3.4, ang: .4 + n * 1.1, delay: n * 70 }); s.pLight(t, '#fff6c0', 8, 300); s.pArcs(s.mons[1 - i], 600); await sleep(350); s.burst(t, '#fff4a0', Q(50), { spd: 8, size: .35 }); };
FX.w_rafaga = async (s, f, t) => { s.snd('zap'); for (let n = 0; n < 4; n++) { s.pBolt(f, t.clone().add(V(rnd(-.4, .4), rnd(-.4, .4), 0)), { w: .2, ms: 240, re: 2, c: n % 2 ? 'c' : 'y' }); s.pGlint(t, '#ffffff', 1.8, 200, 0, true); s.burst(t, '#fff6c0', Q(14), { spd: 6, size: .28, life: 400 }); if (n) s.snd('zap'); await sleep(170); } };
FX.w_puno = async (s, f, t, g, me, tg) => { s.snd('zap'); s.pArcs(me, 500); s.pLight(t, '#fff6c0', 8, 300); for (let n = 0; n < Q(8); n++) { const a = n / 8 * 6.28; s.pBolt(t, t.clone().add(V(Math.cos(a) * 2.6, Math.sin(a) * 2.6, rnd(-.5, .5))), { w: .22, depth: 4, ms: 320, re: 2 }); }
  s.shockRing(t, '#ffe14a', 6, 400); s.pGlint(t, '#ffffff', 4, 300, 0, true); s.pArcs(tg, 800); await sleep(450); };
// ===== ESPÍRITU =====
const wisp = (s, a, b, o = {}) => { const ph = rnd(0, 6), sp = o.sp || 6, path = (k) => lerp3(a, b, (o.e || easeIn)(k)).add(V(Math.sin(k * sp + ph) * (o.r || .8) * (1 - k), Math.sin(k * Math.PI) * (o.up ?? 1.5), Math.cos(k * sp + ph) * (o.r || .8) * (1 - k)));
  s.pTrail(path, { t: 'espiritu', c1: o.c1, c2: o.c2, ms: o.ms || 900, w: o.w || .32, delay: o.delay || 0 }); const hm = P(s).M.glow.clone(); hm.color.set(o.c1 || PAL.espiritu[0]); const hd = new (T().Sprite)(hm);
  run(s, hd, o.ms || 900, (k) => { hd.position.copy(path(k)); const z = .9 + Math.sin(k * 30) * .15; hd.scale.set(z, z, 1); hm.opacity = fadeEnd(k, .85); }, o.delay || 0); return path; };
FX.e1 = async (s, f, t, g) => { s.snd('ghost'); for (let n = 0; n < 3; n++) wisp(s, f, t.clone().add(V(rnd(-.4, .4), rnd(-.3, .4), 0)), { delay: n * 140, ms: 950 }); await sleep(1050); s.pGlint(t, '#c7a6ff', 4, 600); s.pDecal(g, 2, '#f4e8ff', '#a070ff', 3.5, 1000, 0, { spin: 1 }); s.burst(t, '#d8c4ff', Q(30), { spd: 3, grav: -2, life: 1000, size: .4 }); await sleep(300); };
FX.e2 = async (s, f, t, g, me, tg) => { s.snd('ghost'); s.pDecal(g, 2, '#f4e8ff', '#8a40ff', 6, 1900, 0, { spin: -1.5 }); s.pSwirl(g, { c1: '#d8b8ff', c2: '#4a1a8a', h: 5, r0: 1.6, r1: .9, sp: -4, tw: 8, ms: 1700, a: .8, bd: .05 });
  for (let n = 0; n < Q(6); n++) { const a = n / 6 * 6.28; wisp(s, g.clone().add(V(Math.cos(a) * 3, 2.5, Math.sin(a) * 3)), t, { delay: 300 + n * 90, ms: 700, up: .5, r: 1.2 }); }
  await sleep(1100); s.pGlint(t, '#6a2aa8', 5, 700); s.burst(t, '#c7a6ff', Q(40), { spd: 3, grav: -2, life: 1100, size: .45 }); await sleep(400); };
FX.e4 = async (s, f, t, g, me) => { s.snd('ghost'); const c = lerp3(f, t, .22).add(V(0, 1.1, 0)), o = s.pOrb(c, { c1: '#e0c8ff', c2: '#3a0a7a', c3: '#000000', size: .1 });
  for (let n = 0; n < Q(6); n++) { const a = n / 6 * 6.28; wisp(s, c.clone().add(V(Math.cos(a) * 3, Math.sin(a) * 2, rnd(-1, 1))), c, { ms: 600, delay: n * 50, up: 0, r: .3 }); }
  await s.tween(650, (k) => { o.scale.setScalar(.1 + 1.1 * easeOut(k)); o.userData.tick((performance.now() - s.t0) / 1000, 1); }, 'out');
  s.pTrail((k) => lerp3(c, t, easeIn(k)), { t: 'espiritu', ms: 520, w: .8 }); await s.tween(420, (k) => { o.position.lerpVectors(c, t, easeIn(k)); o.userData.tick((performance.now() - s.t0) / 1000, 1); }, 'lin');
  await s.tween(140, (k) => { o.scale.setScalar(1.2 * (1 - k * .7)); }, 'in'); s.s.remove(o); o.material.dispose(); s.pGlint(t, '#ffffff', 5, 300, 0, true); s.pGlint(t, '#8a4bff', 9, 700);
  s.pSwirl(g, { c1: '#e0c8ff', c2: '#6a2aff', h: 4, r1: 2.6, ms: 900, sp: 8 }); s.shockRing(g, '#8a4bff', 9, 700); s.burst(t, '#c7a6ff', Q(80), { spd: 7, size: .45 }); s.shake = .6; await sleep(300); };
FX.e5 = async (s, f, t, g, me) => { s.snd('ghost'); s.pDecal(g, 2, '#fff0fa', '#ff8ad0', 6, 2000, 0, { spin: .6 });
  for (let n = 0; n < 8; n++) { const a = n / 8 * 6.28, sl = mesh(geo(s, 'ring'), mat(s, 'slash', { uC1: '#ffffff', uC2: n % 2 ? '#ff9ad5' : '#ffc8ec' })), p = g.clone().add(V(Math.cos(a) * .4, .15, Math.sin(a) * .4));
    sl.position.copy(p); run(s, sl, 1700, (k) => { const o = easeOut(Math.min(1, k * 2)); sl.rotation.set(-Math.PI / 2 + o * 1.1, 0, 0); sl.rotation.order = 'YXZ'; sl.rotation.y = -a + Math.PI / 2; sl.scale.setScalar(.5 + o * 2.6); sl.material.uniforms.uA.value = .9 * fadeEnd(k, .65); }, n * 40); }
  s.pSwirl(g, { c1: '#ffffff', c2: '#ffb0e0', h: 12, r0: .8, r1: 1.4, tw: 1, sp: 2, ms: 1500, a: .7, delay: 500 }); await sleep(900); s.pGlint(t, '#ffc8ec', 7, 700);
  s.pDebris('petal', g.clone().setY(4), 24, { spd: 1.2, up: .2, size: .24, ms: 1800 }); s.pTrail((k) => lerp3(t, me.g.position.clone().setY(me.h * .5), easeOut(k)).add(V(0, Math.sin(k * Math.PI) * 2, 0)), { c1: '#ffffff', c2: '#ff9ad5', ms: 800, w: .35 }); await sleep(600); };
FX.d_espiritu = async (s, f, t, g) => { s.snd('ghost'); s.pDecal(g, 2, '#f4e8ff', '#a070ff', 5, 1900, 0, { spin: 2 }); const paths = [];
  for (let n = 0; n < Q(5); n++) { const ph = n / 5 * 6.28; const path = (k) => g.clone().add(V(Math.cos(ph + k * 9) * 2.4 * (1 - k * .8), t.y + Math.sin(k * 12 + ph) * .6, Math.sin(ph + k * 9) * 2.4 * (1 - k * .8)));
    s.pTrail(path, { t: 'espiritu', ms: 1100, w: .34, delay: n * 40 }); }
  await sleep(1000); for (let n = 0; n < 4; n++) s.pSlash(t, { t: 'espiritu', size: 3.2, ang: n * .8, delay: n * 70 }); s.pGlint(t, '#9a5bff', 8, 700); s.burst(t, '#c7a6ff', Q(70), { spd: 6, grav: -1.5, life: 1100, size: .45 }); await sleep(400); };
FX.w_vampiro = async (s, f, t, g, me) => { s.snd('ghost'); s.pSlash(t.clone().add(V(0, .5, 0)), { c1: '#ffffff', c2: '#ff2a4a', size: 3, ang: Math.PI * 1.15, sweep: 1 }); s.pSlash(t.clone().add(V(0, -.4, 0)), { c1: '#ffffff', c2: '#ff2a4a', size: 3, ang: .05, sweep: 1, delay: 60 });
  s.pGlint(t, '#ff3a5a', 4, 500); await sleep(350); for (let n = 0; n < 4; n++) wisp(s, t, me.g.position.clone().setY(me.h * .5), { c1: '#ffd0d8', c2: '#ff2a4a', ms: 750, delay: n * 100, e: easeOut }); await sleep(900); s.pGlint(me.g.position.clone().setY(me.h * .5), '#ff5a7a', me.h * 1.8, 600); };
// ===== NEUTRO / SECRETOS =====
FX.s_exam = async (s, f, t, g, me, tg) => { s.snd('whoosh'); const TH = T(); s.pDecal(g, 2, '#fff0b0', '#ff3a3a', 7, 2000, 0, { spin: .8 });
  const st = new TH.Mesh(new TH.CylinderGeometry(1.5, 1.6, .8, 40), new TH.MeshStandardMaterial({ color: '#c8102e', roughness: .45, emissive: '#5a0010', emissiveIntensity: .4 })); const land = tg.h + .5; st.position.copy(g).setY(13); s.s.add(st);
  await s.tween(450, (k) => { st.position.y = 13 - (13 - land) * easeIn(k); st.rotation.y = k * 2; }, 'lin'); s.snd('slam'); s.shockRing(g, '#ffd45a', 12, 800); s.pLight(g, '#ff6b6b', 10, 400); s.shake = 1.2;
  s.pGlint(t, '#ffffff', 6, 400, 0, true); s.burst(t, '#ffd45a', Q(90), { spd: 8, size: .45 }); for (let n = 0; n < 6; n++) s.pGlint(g.clone().add(V(Math.cos(n) * 3, rnd(.5, 3), Math.sin(n) * 3)), '#ffd45a', 1.6, 700, n * 60, true);
  await sleep(350); await s.tween(380, (k) => { st.position.y = land + k * 3; st.material.transparent = true; st.material.opacity = 1 - k; }, 'in'); s.s.remove(st); st.geometry.dispose(); st.material.dispose(); };
FX.s_ach = async (s, f, t, g) => { s.snd('gold'); for (let n = 0; n < Q(9); n++) { const p = g.clone().add(V(rnd(-1.6, 1.6), 11, rnd(-1.6, 1.6))), e = t.clone().add(V(rnd(-.6, .6), rnd(-.5, .5), 0)); s.pTrail((k) => lerp3(p, e, easeIn(k)), { t: 'neutro', ms: 520, w: .3, delay: n * 70 }); s.pGlint(e, '#ffe14a', 2.2, 380, n * 70 + 450, true); }
  for (let n = 0; n < 5; n++) { const a = f.clone(), b = t.clone(), c = lerp3(a, b, .5).add(V(0, 2 + n * .4, rnd(-1, 1))); s.pTrail((k) => bez(a, c, b, easeIn(k)), { c1: '#ffffff', c2: n % 2 ? '#ffffff' : '#ffd45a', ms: 520, w: .25, delay: n * 80 }); }
  await sleep(1000); s.pGlint(t, '#fff0a0', 7, 700, 0, true); s.burst(t, '#ffe28a', Q(80), { spd: 8, size: .45 }); s.pDecal(g, 3, '#ffffff', '#ffd45a', 5, 1200); await sleep(300); };
FX.w_rapido = async (s, f, t, g, me) => { s.snd('whoosh'); s.pTrail(() => me.g.position.clone().setY(me.h * .5), { c1: '#ffffff', c2: '#bfe0ff', ms: 450, w: me.h * .4, n: 16 }); s.pSlash(t, { c1: '#ffffff', c2: '#bfe0ff', size: 3.2, ang: .5 }); s.pGlint(t, '#ffffff', 3, 260, 0, true); s.burst(t, '#ffffff', Q(26), { spd: 6, size: .3, life: 500 }); await sleep(380); };
FX.w_estelar = async (s, f, t, g) => { s.snd('gold'); const c = t.clone().add(V(0, 1.9, 0)), pts = []; for (let n = 0; n < 5; n++) { const a = n / 5 * 6.28 - Math.PI / 2; pts.push(c.clone().add(V(Math.cos(a) * 1.7, -Math.sin(a) * 1.7, 0))); }
  pts.forEach((p, n) => s.pGlint(p, '#fff0b0', 1.8, 1400, n * 90, true)); for (let n = 0; n < 5; n++) s.pBolt(pts[n], pts[(n + 2) % 5], { w: .08, disp: .05, depth: 3, bp: 0, ms: 900, re: 1, c: 'g', delay: 450 + n * 60 });
  await sleep(1100); pts.forEach((p, n) => s.pTrail((k) => lerp3(p, t, easeIn(k)), { t: 'neutro', ms: 380, w: .28 })); await sleep(380); s.pGlint(t, '#ffffff', 6, 500, 0, true); s.pDecal(g, 2, '#ffffff', '#ffd45a', 6, 1300, 0, { spin: 2 }); s.burst(t, '#ffe28a', Q(80), { spd: 8, size: .45 }); s.pLight(t, '#ffe28a', 8, 400); await sleep(300); };
FX.w_furia = async (s, f, t, g, me) => { s.snd('fire'); const pal = ['#fff0e0', '#ff3a2a', '#5a0000']; every(s, 700, 70, () => s.pFlame(me.g.position.clone().add(V(rnd(-.8, .8), rnd(0, me.h * .6), rnd(-.8, .8))), { ms: 500, size: 1.8, pal, rise: 2.5 }));
  await sleep(450); const o = s.pOrb(f, { c1: '#ffd0c0', c2: '#ff2a1a', c3: '#400000', size: .7 }); s.pTrail((k) => lerp3(f, t, easeIn(k)), { c1: '#ffd0c0', c2: '#ff2a1a', ms: 450, w: .5 });
  await s.tween(380, (k) => { o.position.lerpVectors(f, t, easeIn(k)); o.userData.tick((performance.now() - s.t0) / 1000, 1); }, 'lin'); s.s.remove(o); o.material.dispose(); s.pBoom(t, { size: 3, n: 8, pal, pow: 9 }); s.shake = .8; await sleep(300); };
// Golpe Vampiro, Ráfaga Triple, etc. heredan el tipo si falta algo: cualquier poder sin efecto propio usa uno de su tipo
const BY_TYPE = { agua: 'a1', fuego: 'f2', planta: 'p1', tierra: 't1', rayo: 'r1', espiritu: 'e1', neutro: 'w_rapido' };
Object.values(A.MOVES).forEach(mv => { if (mv.pow > 0 && !FX[mv.id] && FX[BY_TYPE[mv.t]]) FX[mv.id] = FX[BY_TYPE[mv.t]]; });

// ---------- curas, mejoras y estados ----------
const SELF = {
  a3: (s, m, p) => { s.pDecal(p, 1, '#e8fbff', '#58b8ff', 4, 1400); s.pSmoke(p.clone().setY(m.h + 2.5), { n: 6, color: '#e8f6ff', size: 2.6, r: 1, up: .1, rise: 0, ms: 1500, a: .5 });
    every(s, 1100, 40, () => s.pDebris('drop', p.clone().add(V(rnd(-1.2, 1.2), m.h + 2.4, rnd(-1.2, 1.2))), 1, { spd: 0, size: .09, ms: 900, grav: 10 }), 200); s.pSwirl(p, { t: 'agua', h: m.h * 1.3, r1: m.w * .6, ms: 1400, a: .5, sp: 2 }); },
  f3: (s, m, p) => { s.pSwirl(p, { t: 'fuego', c1: '#fff0b0', c2: '#ff6a1a', h: m.h * 1.4, r0: m.w * .5, r1: m.w * .75, ms: 1400, sp: 4 }); s.pDecal(p, 2, '#fff0b0', '#ff6a1a', 4, 1400, 0, { spin: 1.5 });
    every(s, 1000, 90, () => s.pFlame(p.clone().add(V(rnd(-1, 1), rnd(0, m.h * .4), rnd(-1, 1))), { ms: 600, size: 1.4, rise: 2 })); },
  p3: (s, m, p) => { s.pSwirl(p, { c1: '#fffbe0', c2: '#ffe08a', h: 12, r0: m.w * .4, r1: m.w * .6, tw: 1, sp: 2, ms: 1500, a: .8 }); s.pDecal(p, 4, '#e8ffc0', '#4fb04f', 4, 1500);
    s.pDebris('leaf', p.clone().setY(m.h + 3), 16, { spd: .6, up: .1, size: .22, ms: 1600, grav: 1.2 }); every(s, 1100, 90, () => s.pGlint(p.clone().add(V(rnd(-1, 1), rnd(0, m.h), rnd(-1, 1))), '#ffe08a', .6, 600, 0, true)); },
  t3: (s, m, p) => { s.pPillars(p, { n: 8, r: m.w * .7 + .6, h: m.h * .9, ms: 1500, w: .7, lean: -.6, stagger: 50 }); s.pDecal(p, 0, '#ffe2b0', '#8a5a2a', 4.5, 1400); },
  r3: (s, m, p) => { s.pArcs(m, 1100); s.pSkyBolt(p, { w: .4, r: 3.5, pow: 6, shake: .3 }); s.pGlint(p.clone().setY(m.h * .5), '#fff19a', m.h * 2.2, 900); s.pDecal(p, 3, '#ffffff', '#ffd21a', 4, 1100, 300); },
  e3: (s, m, p) => { const o = s.pOrb(p.clone().setY(m.h * .45), { c1: '#e8d8ff', c2: '#3a1a7a', c3: '#000000', size: .1 }); run(s, o, 1500, (k, dt, t) => { o.scale.setScalar(m.h * .85 * easeOut(Math.min(1, k * 3))); o.userData.tick(t, .55 * fadeEnd(k, .7)); }); 
    s.pDecal(p, 2, '#f4e8ff', '#a070ff', 4.5, 1500, 0, { spin: 1 }); },
  s_talk: (s, m, p) => { for (let n = 0; n < 3; n++) setTimeout(() => !s.dead && s.shockRing(p, '#ffd45a', 4 + n * 2, 600), n * 180); s.pSwirl(p, { c1: '#fffbe0', c2: '#ffd45a', h: 10, r0: m.w * .4, r1: m.w * .6, tw: 1, sp: 2, ms: 1400 });
    every(s, 1000, 80, () => s.pGlint(p.clone().add(V(rnd(-1.2, 1.2), rnd(0, m.h), rnd(-1.2, 1.2))), '#ffe28a', .7, 700, 0, true)); },
  w_medita: (s, m, p) => { s.pDecal(p, 2, '#e8f6ff', '#5ab8ff', 4.5, 1700, 0, { spin: .5 }); every(s, 1300, 60, () => s.pGlint(p.clone().add(V(rnd(-1.3, 1.3), rnd(0, .4), rnd(-1.3, 1.3))), '#bfe0ff', .5, 1000, 0)); s.pGlint(p.clone().setY(m.h * .6), '#8fd0ff', m.h * 1.8, 1200); },
  w_danza: (s, m, p) => { s.pSwirl(p, { c1: '#fff0d0', c2: '#ff7a3a', h: m.h * 1.3, r1: m.w * .7, ms: 1400, sp: 6 }); s.pSwirl(p, { c1: '#e0f0ff', c2: '#3a8aff', h: m.h * 1.1, r1: m.w * .9, ms: 1400, sp: -6 }); s.pDecal(p, 2, '#ffffff', '#ff9a3d', 4, 1400, 0, { spin: 3 }); },
  w_eclipse: (s, m, p) => { const top = p.clone().setY(m.h + 2.2), d = s.pOrb(top, { c1: '#ffe9a0', c2: '#000000', c3: '#000000', size: 1 }); run(s, d, 1500, (k, dt, t) => { d.userData.tick(t, fadeEnd(k, .7)); });
    s.pGlint(top, '#ffe9a0', 4.5, 1500); s.pSwirl(p, { c1: '#fffbe0', c2: '#c8a0ff', h: m.h + 2.2, r0: m.w * .4, r1: m.w * .5, tw: 1, sp: 2, ms: 1500, a: .7 }); },
  // bajadas al rival: m = el rival que recibe, me = quien usa el poder
  w_rugido: (s, m, p, me) => { const a = me.g.position.clone().setY(me.h * .55), b = m.g.position.clone().setY(m.h * .5);
    for (let n = 0; n < 5; n++) { const r = mesh(geo(s, 'ring'), mat(s, 'slash', { uC1: '#ffffff', uC2: '#ffb070', uSpan: 6.2832 })); run(s, r, 700, (k) => { r.position.lerpVectors(a, b, k); r.lookAt(b); const z = .8 + k * 2.4; r.scale.set(z, z, 1); r.material.uniforms.uA.value = .8 * (1 - k); }, n * 120); }
    setTimeout(() => { if (s.dead) return; s.pDust(m.g.position, 1.2); s.shake = .5; }, 600); },
  w_niebla: (s, m, p) => { s.pSmoke(p.clone().setY(1.2), { n: 14, color: '#a8c8e4', size: 3.6, r: 1.6, spd: 1, rise: .2, ms: 1900, a: .85 }); s.pDecal(p, 1, '#e8fbff', '#58b8ff', 5, 1600, 0, { a: .5 }); }
};
})();
