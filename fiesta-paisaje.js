// Kotodama: paisajes deslumbrantes para los minijuegos de la Fiesta (G.FZ_PAIS). Diseño original, ambientado en Japón.
// Inspirado en el acabado de «Nube Veloz»: cielo pintado por sombreador (degradado, sol con halo, nubes que se mueven,
// estrellas, Vía Láctea y luna), cordilleras facetadas con nieve que se pierden en la bruma, un gran volcán nevado,
// nubes pintadas con volumen, bandas de niebla en el horizonte, pájaros, linternas que suben al cielo, hanabi a lo lejos
// y siluetas de pagodas y castillos. Lo llaman los minijuegos de fiesta-minis.js, fiesta-minis2.js y fiesta-minis3.js
// justo después de st.setScene(sc). Reemplaza el cielo pintado de G.FZ_DRESS (fzDressSky) pero deja su bosque, suelo y vida.
// Pensado para iPad/iPhone: las cordilleras van unidas en pocas mallas y todo se anima con uniformes.
// localStorage.kFzPais = '0' lo apaga.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// ---------- ambientes (colores en sRGB; el sombreador los recibe ya en lineal) ----------
// zen/mid/hor = cielo; sun = color del sol (y su dirección: az desde −z hacia +x, el = altura en grados);
// cl/cs = nube iluminada/sombra; cov = cuánto cielo tapan las nubes; mt = roca de montaña cercana; air = bruma
const PRE = {
  dia: { zen: '#2f6fd8', mid: '#72aef0', hor: '#d9ecfb', sun: '#fff4dc', az: 25, el: 38, cl: '#ffffff', cs: '#9fb3d6', cov: .5, mt: '#5d7fa6', air: '#cfe2f6', snow: '#ffffff', hemi: ['#e8f4ff', '#7d6a48', 1.3], dir: ['#fff3dc', 2.2], fog: '#d4e7f8', star: 0 },
  dorada: { zen: '#3b4fa0', mid: '#c37ea0', hor: '#ffc68a', sun: '#ffd9a0', az: -18, el: 7, cl: '#ffe0c4', cs: '#8a6a9e', cov: .46, mt: '#5a4f86', air: '#f3b494', snow: '#ffe6d6', hemi: ['#ffd9c0', '#6a4a5a', 1.25], dir: ['#ffcf9a', 2.3], fog: '#f2b99a', star: 0 },
  alba: { zen: '#5468b8', mid: '#c9a2cc', hor: '#ffd6c8', sun: '#fff0dc', az: 30, el: 5, cl: '#fff0f0', cs: '#a89ac6', cov: .5, mt: '#7a7aae', air: '#efd2da', snow: '#fff4f6', hemi: ['#ffe6ee', '#6e6080', 1.25], dir: ['#ffe0cc', 2], fog: '#ecd4dc', star: .25 },
  noche: { zen: '#050a24', mid: '#132a5e', hor: '#3a4a86', sun: '#fff6e0', az: 28, el: 32, cl: '#4a5a8e', cs: '#141c3c', cov: .62, mt: '#1a2350', air: '#2a3870', snow: '#b9c6ee', hemi: ['#8ea6ff', '#2a2440', 1.05], dir: ['#c8d6ff', 1.35], fog: '#24326a', star: 1, moon: 1 },
  ocaso: { zen: '#1c2260', mid: '#6a3e86', hor: '#ff8a5a', sun: '#ffb070', az: -8, el: 3, cl: '#ffb38a', cs: '#4a3070', cov: .5, mt: '#3a2f66', air: '#c4708a', snow: '#ffd0c8', hemi: ['#ffc0b0', '#3a2a50', 1.2], dir: ['#ffb27a', 2.1], fog: '#b8708a', star: .45 } };
const lin = (h) => new (T().Color)(h); // THREE.Color convierte de sRGB a lineal

// ---------- cielo ----------
const skyMat = (p, U) => { const TH = T(), dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return new TH.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
  const u = Object.assign({ uZen: { value: lin(p.zen) }, uMid: { value: lin(p.mid) }, uHor: { value: lin(p.hor) }, uSunC: { value: lin(p.sun) }, uSun: { value: dir(p.az, p.el) }, uMoon: { value: dir(p.az, p.el) },
    uCl: { value: lin(p.cl) }, uCs: { value: lin(p.cs) }, uCov: { value: p.cov }, uStar: { value: p.star || 0 }, uIsMoon: { value: p.moon ? 1 : 0 } }, U);
  return new TH.ShaderMaterial({ side: TH.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: u,
    // sin traslación: el cielo queda «en el infinito» para cualquier cámara (también en pantalla dividida)
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: NOISE + `uniform vec3 uZen, uMid, uHor, uSunC, uSun, uMoon, uCl, uCs; uniform float uT, uCov, uStar, uIsMoon, uF; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d, uSun), 0.);
        vec2 hz = normalize(vec2(d.x, d.z) + 1e-5), hs = normalize(vec2(uSun.x, uSun.z) + 1e-5); float az = max(dot(hz, hs), 0.);
        vec3 c = mix(uHor, uMid, smoothstep(-.02, .28, y)); c = mix(c, uZen, smoothstep(.22, .9, y)); c = mix(c, uHor * .8, smoothstep(0., -.25, y));
        // resplandor del horizonte hacia el sol
        c += uSunC * pow(az, 6.) * (1. - smoothstep(-.05, .35, y)) * .45 * (1. - uIsMoon * .8);
        // estrellas y Vía Láctea
        if (uStar > 0.) { vec2 sp = vec2(atan(d.z, d.x) * 140., asin(clamp(y, -1., 1.)) * 140.); vec2 ci = floor(sp); float h = h21(ci), tw = .6 + .4 * sin(uT * (2. + h * 5.) + h * 40.);
          vec2 f = fract(sp) - .5; float st = smoothstep(.12, .0, length(f)) * step(.985, h) * tw; float band = exp(-pow(dot(d, normalize(vec3(.35, .55, -.75))) * 3.2, 2.));
          float mw = band * (fbm(sp * .05) * .9 + fbm(sp * .13) * .3); c += (vec3(1.) * st * (1.2 + band * 2.) + vec3(.55, .6, 1.) * mw * .22) * uStar * smoothstep(-.02, .2, y); }
        // nubes que corren (proyección plana sobre el cielo)
        vec2 uv = d.xz / (y + .16) * 1.25 + vec2(uT * .006, uT * .011); float f = fbm(uv) * .66 + fbm(uv * 2.6 + 3.1) * .34; float cv = smoothstep(uCov, uCov + .28, f) * smoothstep(.0, .22, y);
        float lit = clamp(.5 + (fbm(uv + hs * .08) - f) * 4., 0., 1.); vec3 cc = mix(uCs, uCl, lit * .75 + .25 * smoothstep(.5, .9, f));
        cc += uSunC * pow(s, 5.) * .9 * (1. - smoothstep(.55, .85, f)); cc += uSunC * pow(az, 5.) * (1. - smoothstep(0., .3, y)) * .35; c = mix(c, cc, cv * .92);
        // sol (o luna) con halo
        if (uIsMoon > .5) { float m = max(dot(d, uMoon), 0.); float disk = smoothstep(.99955, .9997, m); vec2 mu = (d.xy - uMoon.xy) * 900.; float cr = fbm(mu * .5) * .35;
          c += vec3(.75, .8, 1.) * pow(m, 60.) * .35 + vec3(.5, .55, .8) * pow(m, 8.) * .12; c = mix(c, vec3(1.15, 1.12, 1.) * (1. - cr), disk); }
        else { c += uSunC * (pow(s, 9.) * .55 + pow(s, 90.) * .9) + uSunC * 3. * smoothstep(.9993, .9997, s) * (1. - cv * .8); }
        c += vec3(.6, .6, .9) * uF * .25;
        gl_FragColor = vec4(c, 1.); ${OUT} }` }); };

// ---------- montañas facetadas (unidas en una malla por cordillera) ----------
const peakGeo = (r, h, snow, rock, snowC, fuji) => { const TH = T(), g = new TH.ConeGeometry(r, h, fuji ? 40 : 9, fuji ? 10 : 6, true).toNonIndexed(), p = g.attributes.position, c = [], v = new TH.Vector3(), seed = Math.random() * 100;
  const q = (x, z, y, s0) => { const t = Math.sin(Math.round(x * 5) * 12.9898 + Math.round(z * 5) * 78.233 + Math.round(y * 5) * 37.7 + s0 + seed) * 43758.5453; return (t - Math.floor(t)) * 2 - 1; };
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const u = (v.y + h / 2) / h;
    if (fuji) { const a = Math.atan2(v.z, v.x), rr = Math.hypot(v.x, v.z) || 1, prof = r * (.1 + .9 * Math.pow(1 - u, 1.65)) * (1 + Math.sin(a * 21) * .015 * (1 - u)); v.x = v.x / rr * prof; v.z = v.z / rr * prof; }
    else if (u < .99) { const j = (1 - u) * r * .2; v.x += q(v.x, v.z, v.y, 1) * j; v.z += q(v.x, v.z, v.y, 2) * j; v.y += q(v.x, v.z, v.y, 3) * h * .05 * (1 - u); }
    p.setXYZ(k, v.x, v.y + h / 2, v.z); }
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let k = 0; k < p.count; k += 3) { // color por cara (facetas): nieve arriba con borde dentado, roca abajo
    let yy = 0, a = 0; for (let j = 0; j < 3; j++) { yy += p.getY(k + j) / 3; a += Math.atan2(p.getZ(k + j), p.getX(k + j)) / 3; }
    const u = yy / h, line = snow + Math.sin(a * 7 + seed) * .05 + Math.sin(a * 17 + seed * 2) * .03, gul = fuji ? Math.pow(Math.abs(Math.sin(a * 21)), 6) : 0;
    const col = (u > line && !(fuji && gul > .6 && u < line + .1)) ? new TH.Color(snowC) : new TH.Color(rock).multiplyScalar(.75 + .35 * u + (Math.random() - .5) * .08);
    for (let j = 0; j < 3; j++) c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new TH.Float32BufferAttribute(c, 3)); return g; };
const merge = (parts) => { const TH = T(); let n = 0; parts.forEach(([g]) => n += g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let j = 0; const v = new TH.Vector3(), m = new TH.Matrix4(), nm = new TH.Vector3();
  parts.forEach(([g, x, y, z, s, ry]) => { const a = g.attributes.position, b = g.attributes.normal, c = g.attributes.color, cs = Math.cos(ry || 0), sn = Math.sin(ry || 0);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const vx = v.x * cs + v.z * sn, vz = -v.x * sn + v.z * cs; P[j * 3] = vx * s + x; P[j * 3 + 1] = v.y * s + y; P[j * 3 + 2] = vz * s + z;
      nm.fromBufferAttribute(b, i); N[j * 3] = nm.x * cs + nm.z * sn; N[j * 3 + 1] = nm.y; N[j * 3 + 2] = -nm.x * sn + nm.z * cs; C[j * 3] = c.getX(i); C[j * 3 + 1] = c.getY(i); C[j * 3 + 2] = c.getZ(i); j++; } g.dispose(); });
  const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); out.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); out.computeBoundingSphere(); return out; };
// material de montaña: luz normal + bruma propia (más fuerte abajo y a lo lejos) del color del horizonte
const mtMat = (air, k, mistH) => { const TH = T(), m = new TH.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95, fog: false });
  const U = { uAir: { value: lin(air) }, uK: { value: k }, uMH: { value: mistH } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;').replace('#include <project_vertex>', '#include <project_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAir; uniform float uK, uMH; varying float vWY;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat mist = 1. - smoothstep(0., uMH, vWY); gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir, clamp(uK + (1. - uK) * mist * .85, 0., 1.));'); };
  m.customProgramCacheKey = () => 'fzpaisMt'; return m; };
// banda de niebla (anillo abierto con degradado hacia arriba)
const haze = (R, H, col, a) => { const TH = T(), m = new TH.Mesh(new TH.CylinderGeometry(R, R, H, 64, 1, true), new TH.ShaderMaterial({ transparent: true, depthWrite: false, side: TH.BackSide, fog: false,
  uniforms: { uC: { value: lin(col) }, uA: { value: a } }, vertexShader: 'varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform vec3 uC; uniform float uA; varying float vY; void main(){ gl_FragColor = vec4(uC, uA * pow(1. - vY, 2.2)); ${OUT} }` })); m.position.y = H / 2 - 2; m.renderOrder = -5; return m; };

// ---------- nubes pintadas con volumen ----------
const cloudCanvas = (pal, W = 256, H = 150) => cv(W, H, (g) => { const B = [];
  for (let k = 0; k < 30; k++) { const x = W / 2 + (Math.random() - .5) * W * .66, r = rnd(.09, .19) * W * (1 - Math.abs(x - W / 2) / W * 1.2), y = H * .66 - Math.pow(Math.random(), .8) * H * .34; if (y + r * .5 > H * .8 || r < 6) continue; B.push([x, y, r]); }
  B.forEach(([x, y, r]) => { const gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-atop'; const vg = g.createLinearGradient(0, H * .2, 0, H * .8); vg.addColorStop(0, pal[0]); vg.addColorStop(.6, pal[0]); vg.addColorStop(1, pal[1]); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  B.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { const sh = g.createRadialGradient(x + r * .2, y + r * .35, r * .1, x, y, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, pal[3]); g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const hl = g.createRadialGradient(x - r * .3, y - r * .4, 0, x - r * .3, y - r * .4, r * .8); hl.addColorStop(0, pal[2]); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over'; });

// ---------- piezas de lugar: pagoda, castillo, torii en el agua ----------
const castle = () => { const FX2 = G.FZ_FX2, B = FX2.B(); B.add('box', 0, 1.4, 0, 8, 2.8, 6.4, 0x8d8a82); B.add('box', 0, 2.9, 0, 8.4, .25, 6.8, 0x6a6660);
  let y = 3.05; [[6.6, 5, 1.6], [5.2, 4, 1.35], [3.9, 3, 1.2], [2.8, 2.2, 1.1]].forEach(([w, d, h], i) => { B.add('box', 0, y + h / 2, 0, w, h, d, 0xf6f2ea); for (let k = -2; k <= 2; k++) B.add('box', k * w / 5, y + h * .55, d / 2 + .02, .34, .34, .04, 0x2a2a30);
    FX2.roof(B, 0, y + h, 0, w + 1.3, d + 1.3, i === 3 ? 1.3 : .8, { col: 0x2f3c4a, t1: i === 3 ? 1 : .6, lift: .35, tile: .2 }); y += h + (i === 3 ? 1.4 : .75); });
  B.add('box', -.7, y - .2, 0, .25, .5, .18, 0xe0b040); B.add('box', .7, y - .2, 0, .25, .5, .18, 0xe0b040); // shachihoko dorados
  const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); return g; };

// ---------- entrada ----------
// opt: c = [x, z] centro del juego; r = radio de las cordilleras; fuji (true | ángulo en grados); land = ['pagoda', 'castillo']
//      birds, lanterns (linternas al cielo), hanabi, keepFog, fog = [near, far], mist = altura de bruma, clouds = cuántas nubes pintadas
const P = G.FZ_PAIS = (st, sc, pre = 'dia', opt = {}) => { if (localStorage.kFzPais === '0') return null; const TH = T(); try {
  const p = Object.assign({}, PRE[pre] || PRE.dia, opt.p || {}), low = LOW(), c = opt.c || [0, 0], R = opt.r || 190, U = { uT: { value: 0 }, uF: { value: 0 } };
  const root = new TH.Group(); root.name = 'fzPais'; root.userData.dz = 1; root.position.set(c[0], 0, c[1]); sc.add(root);
  // quita el cielo pintado de FZ_DRESS (el bosque y el suelo se quedan) y el fondo plano
  const hideDress = () => sc.children.forEach(o => { if (o.name === 'fzDressSky') o.visible = false; }); hideDress();
  sc.background = lin(p.hor); if (!opt.keepFog) { const f = opt.fog || [70, 300]; sc.fog = new TH.Fog(lin(p.fog).getHex(), f[0], f[1]); sc.fog.color.copy(lin(p.fog)); }
  sc.children.forEach(o => { if (o.isHemisphereLight) { o.color.set(p.hemi[0]); o.groundColor.set(p.hemi[1]); o.intensity = p.hemi[2]; } if (o.isDirectionalLight && o === sc.userData.sun) { o.color.set(p.dir[0]); o.intensity = p.dir[1]; } });
  const sky = new TH.Mesh(new TH.SphereGeometry(10, 32, 16), skyMat(p, U)); sky.frustumCulled = false; sky.renderOrder = -20; sky.userData.dz = 1; root.add(sky);
  // cordilleras: lejana (azulada), media y cercana; el volcán nevado al fondo
  const sunA = p.az * Math.PI / 180, back = opt.back != null ? opt.back * Math.PI / 180 : 0; // 0 = hacia −z (detrás del juego)
  const ring = (r0, r1, N, hm, hM, k, snow, arc) => { const parts = []; for (let i = 0; i < N; i++) { const a = back + (arc ? (i / (N - 1) - .5) * arc : i / N * Math.PI * 2) + rnd(-.04, .04), rr = rnd(r0, r1), h = rnd(hm, hM), r = h * rnd(1.4, 2.1);
      parts.push([peakGeo(r, h, snow, p.mt, p.snow, false), Math.sin(a) * rr, -2, -Math.cos(a) * rr, 1, rnd(0, 6)]); }
    const m = new TH.Mesh(merge(parts), mtMat(p.air, k, opt.mist ?? 14)); m.renderOrder = -8; m.userData.dz = 1; m.castShadow = m.receiveShadow = false; root.add(m); return m; };
  ring(R * 1.45, R * 1.65, low ? 18 : 26, 40, 78, .55, .56);
  ring(R * 1.12, R * 1.3, low ? 16 : 24, 26, 52, .32, .7);
  if (!opt.noNear) ring(R * .82, R * .98, low ? 12 : 18, 14, 30, .14, .9, opt.nearArc ?? 4.2);
  if (opt.fuji !== false) { const fa = back + (typeof opt.fuji === 'number' ? opt.fuji : (p.az > 0 ? -22 : 24)) * Math.PI / 180, fr = R * 1.25;
    const fm = new TH.Mesh(merge([[peakGeo(95, 70, .62, '#4b5c92', p.snow, true), Math.sin(fa) * fr, -3, -Math.cos(fa) * fr, 1, 0]]), mtMat(p.air, .28, 16)); fm.renderOrder = -8; fm.userData.dz = 1; root.add(fm); }
  root.add(haze(R * 1.38, 40, p.air, .85)); root.add(haze(R * 1.02, 22, p.air, .6)); if (opt.mistNear) root.add(haze(R * .7, 14, p.air, .5));
  // nubes pintadas que pasan despacio
  const ct = [0, 1, 2].map(() => tex(cloudCanvas([p.cl, p.cs, 'rgba(255,252,245,.8)', 'rgba(40,30,70,.1)']))), CL = [];
  const NC = opt.clouds ?? (pre === 'noche' ? 6 : low ? 8 : 12); for (let k = 0; k < NC; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: ct[k % 3], transparent: true, depthWrite: false, fog: false, opacity: pre === 'noche' ? .3 : .92, color: pre === 'noche' ? 0x8090c0 : 0xffffff }));
    const a = back + rnd(-1.6, 1.6), rr = R * rnd(1.05, 1.5), sz = rnd(50, 110); s.position.set(Math.sin(a) * rr, rnd(16, 48), -Math.cos(a) * rr); s.scale.set(sz * 1.3, sz * .55, 1); s.renderOrder = -7; s.userData = { a, rr, w: rnd(.004, .01) * (Math.random() < .5 ? 1 : -1) }; root.add(s); CL.push(s); }
  // siluetas de lugar
  (opt.land || []).forEach((L, i) => { const FX2 = G.FZ_FX2; if (!FX2) return; const a = back + (L.a ?? (i % 2 ? 28 : -32)) * Math.PI / 180, rr = L.r || R * .45; let o = null;
    if (L.k === 'pagoda') { o = FX2.pagoda(5, { s: 2.4 }); o.scale.setScalar(L.s || 3.2); }
    else if (L.k === 'castillo') { o = castle(); o.scale.setScalar(L.s || 2.6); }
    else if (L.k === 'torii') { o = G.FZ_PARTS && G.FZ_PARTS.torii(L.s || 6, 0xe03a2a); }
    if (!o) return; o.position.set(Math.sin(a) * rr, L.y || 0, -Math.cos(a) * rr); o.rotation.y = -a; o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); o.userData.dz = 1; root.add(o);
    if (L.hill !== false && FX2.mount) { const h = FX2.mount(rr * .16, (L.y || 0) + 2, [0x3f6a3a, 0x4d7a3e, 0x5a8644, 0x6a7a3a]); h.position.set(o.position.x, -1, o.position.z); h.userData.dz = 1; root.add(h); } });
  // pájaros en V
  const birds = []; if (opt.birds) { const bm = new TH.MeshBasicMaterial({ color: pre === 'dorada' || pre === 'ocaso' ? 0x2a1e30 : 0x30364a, side: TH.DoubleSide, fog: false });
    for (let f = 0; f < 2; f++) { const fl = new TH.Group(), a0 = back + rnd(-.8, .8), n = 5 + ri(3); for (let k = 0; k < n; k++) { const b = new TH.Group(), w1 = new TH.Mesh(new TH.PlaneGeometry(1.4, .22), bm), w2 = w1.clone(); w1.position.x = -.65; w2.position.x = .65; b.add(w1, w2);
        const row = Math.ceil(k / 2), sd = k % 2 ? 1 : -1; b.position.set(sd * row * 2.2, -row * .6 + rnd(-.2, .2), row * 2); b.userData = { w1, w2, ph: rnd(0, 6) }; fl.add(b); birds.push(b); }
      fl.position.set(Math.sin(a0) * R * .55, rnd(28, 45), -Math.cos(a0) * R * .55); fl.userData = { v: rnd(3, 5) * (f ? 1 : -1), a0 }; fl.rotation.y = f ? -Math.PI / 2 : Math.PI / 2; fl.userData.fl = 1; root.add(fl); } }
  // linternas que suben al cielo (noche de festival)
  const lan = []; if (opt.lanterns) { const lt = tex(cv(64, 96, (g) => { const gr = g.createRadialGradient(32, 52, 2, 32, 52, 34); gr.addColorStop(0, 'rgba(255,220,140,.95)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 96);
      g.fillStyle = '#ffcf7a'; g.beginPath(); g.moveTo(20, 30); g.lineTo(44, 30); g.lineTo(41, 70); g.lineTo(23, 70); g.closePath(); g.fill(); const ig = g.createLinearGradient(0, 30, 0, 70); ig.addColorStop(0, 'rgba(255,255,230,.2)'); ig.addColorStop(1, 'rgba(255,250,200,.95)'); g.fillStyle = ig; g.fill(); }));
    const NL = low ? 22 : 40; for (let k = 0; k < NL; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: lt, transparent: true, depthWrite: false, fog: false, blending: TH.AdditiveBlending })); const a = back + rnd(-1.3, 1.3), rr = rnd(45, R * .9), sz = rnd(1.6, 3.2) * rr / 60;
      s.position.set(Math.sin(a) * rr, rnd(4, 70), -Math.cos(a) * rr); s.scale.set(sz, sz * 1.5, 1); s.userData = { v: rnd(1.2, 2.6), ph: rnd(0, 6), a, rr }; root.add(s); lan.push(s); } }
  // hanabi a lo lejos: chispas en un solo Points, cada estallido con su color
  let hb = null; if (opt.hanabi) { const NB = 4, NP = low ? 70 : 110, pos = new Float32Array(NB * NP * 3), col = new Float32Array(NB * NP * 3), base = new Float32Array(NB * NP * 3), vel = [], B = [];
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
    const dot = tex(cv(32, 32, (q) => { const gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }));
    const pts = new TH.Points(g, new TH.PointsMaterial({ size: 2.2, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, fog: false, sizeAttenuation: true })); pts.frustumCulled = false; root.add(pts);
    const PAL = ['#ff4d6a', '#ffd23a', '#5ad1ff', '#b07cff', '#7dff8a', '#ff9a3a', '#ffffff'];
    const fire = (b) => { const a = back + rnd(-.9, .9), rr = rnd(R * .55, R * .85), cx = Math.sin(a) * rr, cz = -Math.cos(a) * rr, cy = rnd(38, 62), cc = lin(PAL[ri(PAL.length)]), c2 = lin(PAL[ri(PAL.length)]), sp = rnd(9, 14);
      B[b] = { t: 0, life: rnd(2.2, 2.8), cx, cy, cz }; for (let k = 0; k < NP; k++) { const i = b * NP + k, u = rnd(-1, 1), th = rnd(0, 6.283), r = Math.sqrt(1 - u * u); vel[i] = [Math.cos(th) * r * sp, u * sp, Math.sin(th) * r * sp]; pos[i * 3] = cx; pos[i * 3 + 1] = cy; pos[i * 3 + 2] = cz; const cl = k % 3 ? cc : c2; base[i * 3] = cl.r * 2; base[i * 3 + 1] = cl.g * 2; base[i * 3 + 2] = cl.b * 2; } };
    for (let b = 0; b < NB; b++) { fire(b); B[b].t = -b * .9 - rnd(0, .5); } hb = { g, pos, col, base, vel, B, NB, NP, fire }; }
  // animación
  let t = 0; const upd = (tt, dt) => { if (st.s !== sc) { const i = st.upd.indexOf(upd); if (i >= 0) st.upd.splice(i, 1); return; } t += dt; U.uT.value = t; if (t < .5) hideDress();
    U.uF.value = Math.max(0, U.uF.value - dt * 2);
    CL.forEach(s => { const u = s.userData; u.a += u.w * dt; s.position.x = Math.sin(u.a) * u.rr; s.position.z = -Math.cos(u.a) * u.rr; });
    root.children.forEach(fl => { if (!fl.userData.fl) return; fl.position.x += fl.userData.v * dt; if (Math.abs(fl.position.x) > R * .9) fl.position.x = -Math.sign(fl.userData.v) * R * .9; });
    birds.forEach(b => { const u = b.userData, f = Math.sin(t * 7 + u.ph) * .55; u.w1.rotation.z = f; u.w2.rotation.z = -f; u.w1.position.y = u.w2.position.y = Math.sin(t * 7 + u.ph) * .1; });
    lan.forEach(s => { const u = s.userData; s.position.y += u.v * dt * .5; s.position.x += Math.sin(t * .5 + u.ph) * dt * .3; s.material.opacity = .75 + Math.sin(t * 3 + u.ph) * .2; if (s.position.y > 80) s.position.y = rnd(2, 6); });
    if (hb) { const { pos, col, base, vel, B, NB, NP } = hb; for (let b = 0; b < NB; b++) { const q = B[b]; q.t += dt; if (q.t < 0) { for (let k = 0; k < NP; k++) { const i = (b * NP + k) * 3; pos[i + 1] = -999; } continue; } if (q.t > q.life) { hb.fire(b); B[b].t = -rnd(.3, 1.6); continue; }
        const e = q.t, drag = (1 - Math.exp(-e * 1.6)) / 1.6, fade = Math.max(0, 1 - e / q.life), tw = fade * fade; if (e < .06) U.uF.value = Math.max(U.uF.value, .5);
        for (let k = 0; k < NP; k++) { const i = b * NP + k, v = vel[i]; pos[i * 3] = q.cx + v[0] * drag; pos[i * 3 + 1] = q.cy + v[1] * drag - 2.2 * e * e; pos[i * 3 + 2] = q.cz + v[2] * drag; const sp = tw * (Math.random() < .15 ? .3 : 1); col[i * 3] = base[i * 3] * sp; col[i * 3 + 1] = base[i * 3 + 1] * sp; col[i * 3 + 2] = base[i * 3 + 2] * sp; } }
      hb.g.attributes.color.needsUpdate = true;
      hb.g.attributes.position.needsUpdate = true; } };
  st.upd.push(upd);
  return { root, U, p, sky }; } catch (e) { console.error('FZ_PAIS', e); return null; } };
P.PRE = PRE;

// ---------- agua de estanque: transparente al centro (se ven los koi), brillo del sol, ondas y reflejo del cielo ----------
// Las cuatro boyas comparten el material del estanque. Cada una crea dos
// frentes de onda en su sitio sin añadir geometría al morder el anzuelo.
function aguaKoi(geo, U, o) {
  const TH = T(), circular = !!o.boyas;
  if (circular) {
    U.uBoyas = { value: Array.from({length: 4}, () => new TH.Vector2(30, 30)) };
    U.uMordida = { value: -1 };
    U.uAmago = { value: 0 };
  }
  const m = new TH.Mesh(geo, new TH.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    defines: circular ? { KOI: 1 } : {},
    vertexShader: `
      varying vec2 vL;
      varying vec3 vW;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.);
        vL = position.xy;
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying vec2 vL;
      varying vec3 vW;
      uniform vec3 uDeep, uShal, uSky, uSunC;
      uniform float uT, uR;
      #ifdef KOI
        uniform vec2 uBoyas[4];
        uniform float uMordida, uAmago;
      #endif
      void main(){
        vec2 p = vW.xz;
        #ifdef KOI
          float radio = length(vL) / uR;
          float d2 = 9.;
          for (int i = 0; i < 4; i++) {
            vec2 delta = p - uBoyas[i];
            d2 = min(d2, dot(delta, delta));
          }
        #else
          float radio = abs(vL.y) / 3.5;
        #endif
        vec2 remanso = sin(p * vec2(.92, 1.5) + vec2(.63, -.71) * uT);
        vec2 ondas = sin(vec2(3.1, 4.3) * p + remanso.yx * 1.4 + uT * vec2(.89,-1.21));
        float cresta = sin(dot(p, vec2(3.3, 16.2)) + 1.74 * ondas.x - 2.05 * uT + 1.19 * ondas.y);
        float surco = abs(ondas.x + .76 * ondas.y - .29 * remanso.y);
        float brillo = 1. - smoothstep(.018, .29, surco);
        vec3 V = normalize(cameraPosition - vW);
        vec3 n = normalize(vec3(remanso.x * .11 + ondas.x * .08, 1., remanso.y * .11 + .067 * cresta));
        float ras = 1. - max(dot(V, n), 0.);
        float playa = smoothstep(.36, .96, radio);
        vec3 c = mix(uDeep, uShal, .06 + .83 * playa);
        c += uShal * (.15 * brillo + .095 * smoothstep(.28, .9, ondas.x * ondas.y));
        c = mix(c, uSky, .048 + .57 * ras * ras);
        float borde = radio + .011 * ondas.y + .018 * remanso.x;
        float espuma = 1. - smoothstep(.003, .018, abs(borde - .918));
        c = mix(c, vec3(.71,.96,1.), espuma * (.38 + .22 * ondas.x));
        c += uSunC * .46 * smoothstep(.86, .999, cresta) * smoothstep(.75, 1.58, ondas.x + .71 * ondas.y + .55 * remanso.x);
        float alfa = .82;
        #ifdef KOI
          alfa = .39 + .28 * playa + .16 * ras;
          if (d2 < 1.7) {
            float d = sqrt(d2);
            // Un amago apenas agita la superficie. La doble onda nace en la
            // misma transición que el aviso ¡PICA!, nunca antes.
            float mordida = step(0., uMordida);
            float edad = mix(fract(uT * .64), uMordida, mordida);
            float frente = mix(.14 + .44 * edad, .14 + 1.19 * edad, mordida);
            float f = d - frente - .012 * ondas.y;
            float ancho = .024 + .023 * mordida + .55 * fwidth(d);
            float crece = smoothstep(.0, .085, edad);
            float aro = 1. - smoothstep(.005, ancho, abs(f));
            aro += .65 * (1. - smoothstep(.002, ancho, abs(f + .205))) * smoothstep(.18, .5, frente);
            float fuerza = mix(.41 + .35 * uAmago, 1., mordida);
            float onda = aro * fuerza * crece * (1. - smoothstep(.29, .91, edad));
            c *= .78 + .22 * smoothstep(.12, .36, d);
            c = mix(c, mix(vec3(.78, .98, 1.), uSunC, mordida), onda);
            alfa += .47 * onda;
          }
        #endif
        gl_FragColor = vec4(c, alfa); ${OUT}
      }`
  }));
  m.onBeforeRender = () => { U.uT.value = performance.now() / 1000; };
  m.renderOrder = 2;
  return m;
}
P.water = (geo, o = {}) => { const TH = T(), U = { uT: { value: 0 }, uDeep: { value: lin(o.deep || '#0f4a5e') }, uShal: { value: lin(o.shallow || '#3fa6a8') }, uSky: { value: lin(o.sky || '#cfe8ff') }, uSunC: { value: lin(o.sun || '#fff3d0') }, uR: { value: o.r || 7 } };
  if (o.koi) return aguaKoi(geo, U, o);
  const m = new TH.Mesh(geo, new TH.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vW; varying vec2 vL; void main(){ vL = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: NOISE + `uniform vec3 uDeep, uShal, uSky, uSunC; uniform float uT, uR; varying vec3 vW; varying vec2 vL;
      float H(vec2 p){ return vn(p * 1.3 + vec2(uT * .35, uT * .2)) * .6 + vn(p * 3.1 - vec2(uT * .5, -uT * .3)) * .4; }
      void main(){ vec2 p = vW.xz; float e = .06, h = H(p), hx = H(p + vec2(e, 0.)) - h, hz = H(p + vec2(0., e)) - h; vec3 n = normalize(vec3(-hx * 3.5, 1., -hz * 3.5));
        vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, V), 0.), 3.) * .85 + .1; float edge = smoothstep(uR * .55, uR, length(vL));
        vec3 c = mix(uDeep, uShal, edge * .8 + h * .2); vec3 L = normalize(vec3(.4, .8, .3)), R = reflect(-V, n); float sp = pow(max(dot(R, L), 0.), 90.) * 2.5;
        float caus = pow(vn(p * 2.4 + uT * .4) * vn(p * 2.9 - uT * .3), 2.) * 1.6; c += uShal * caus * .35 * (1. - edge * .3);
        c = mix(c, uSky, fr); c += uSunC * sp; float a = mix(.62, .9, fr) + edge * .1;
        gl_FragColor = vec4(c, a); ${OUT} }` }));
  m.onBeforeRender = () => { U.uT.value = performance.now() / 1000; }; m.renderOrder = 2; return m; };
// puente rojo arqueado (taikobashi)
P.bridge = (len = 7, w = 1.6) => { const FX2 = G.FZ_FX2, B = FX2.B(), N = 14, H = len * .22, red = 0xd42a1e;
  for (let k = 0; k < N; k++) { const u0 = k / N, u1 = (k + 1) / N, y0 = Math.sin(u0 * Math.PI) * H, y1 = Math.sin(u1 * Math.PI) * H, x0 = (u0 - .5) * len, x1 = (u1 - .5) * len;
    B.add('box', (x0 + x1) / 2, (y0 + y1) / 2 + .1, 0, Math.hypot(x1-x0,y1-y0) + .03, .19, w, k%2 ? 0xad6037 : 0xb57241, 0, 0, Math.atan2(y1-y0, x1-x0)); [-1, 1].forEach(sd => B.seg([x0, y0 + .75, sd * w / 2], [x1, y1 + .75, sd * w / 2], .05, 0, red)); }
  for (let k = 0; k <= 6; k++) { const u = k / 6, y = Math.sin(u * Math.PI) * H, x = (u - .5) * len; [-1, 1].forEach(sd => { B.add('cyl', x, y + .4, sd * w / 2, .1, .8, .1, red); if (k === 0 || k === 6) B.add('cone', x, y + .9, sd * w / 2, .14, .2, .14, 0xe8b72e); }); }
  [-1, 1].forEach(sd => [-.35, .35].forEach(xx => B.add('cyl', xx * len, .13, sd * w / 2, .19, 1.93, .16, 0x5a2a1e))); const g = new (T().Group)(); g.add(B.mesh({ noise: .04 })); return g; };

// ---------- escenarios cercanos (se ven detrás de los jugadores; no son «dz»: el bosque de FZ_DRESS los rodea) ----------
// banderín nobori con kanji
const noboriTex = (bg, fg, txt) => tex(cv(64, 256, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 64, 256); g.fillStyle = fg; g.fillRect(0, 0, 64, 10); g.fillRect(0, 246, 64, 10);
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let y = 14; y < 246; y += 6) g.fillRect(0, y, 64, 1); g.fillStyle = fg; g.font = 'bold 44px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [...txt].forEach((ch, k, a) => g.fillText(ch, 32, 128 + (k - (a.length - 1) / 2) * 50)); }));
const nobori = (bg, fg, txt, h = 4.2) => { const TH = T(), g = new TH.Group(), wood = new TH.MeshStandardMaterial({ color: 0x3a2a1e, roughness: .8 });
  const pole = new TH.Mesh(new TH.CylinderGeometry(.05, .06, h, 6), wood); pole.position.y = h / 2; g.add(pole); const bar = new TH.Mesh(new TH.CylinderGeometry(.03, .03, .8, 5), wood); bar.rotation.z = Math.PI / 2; bar.position.set(.38, h - .12, 0); g.add(bar);
  const cl = new TH.Mesh(new TH.PlaneGeometry(.72, h * .72, 1, 6), new TH.MeshStandardMaterial({ map: noboriTex(bg, fg, txt), side: TH.DoubleSide, roughness: .9 })); cl.position.set(.4, h - .14 - h * .36, .01); g.add(cl);
  const ph = Math.random() * 6; cl.onBeforeRender = () => { cl.rotation.y = Math.sin(performance.now() / 900 + ph) * .18; }; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// cuerda de farolitos colgando entre dos postes (de noche brillan)
const lanternRope = (x0, x1, y, z, n, glow, st, cols = [0xd42a1e, 0xf2efe6]) => { const TH = T(), FX2 = G.FZ_FX2, g = new TH.Group(), B = FX2.B(), sag = .45 + (x1 - x0) * .03;
  [x0, x1].forEach(x => B.add('cyl', x, y / 2 + .1, z, .14, y + .2, .14, 0x4a3424)); const pt = (u) => [x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * sag, z];
  for (let k = 0; k < 16; k++) B.seg(pt(k / 16), pt((k + 1) / 16), .02, 0, 0x2a201a); g.add(B.mesh());
  for (let k = 1; k <= n; k++) { const u = k / (n + 1), q = pt(u), l = FX2.chochin(.2, cols[k % cols.length]); l.position.set(q[0], q[1] - .32, q[2]); g.add(l);
    if (glow && st) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffb04a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .8 })); s.scale.setScalar(1.6); s.position.copy(l.position); g.add(s); }
    const ph = Math.random() * 6; l.children[0].onBeforeRender = () => { l.rotation.z = Math.sin(performance.now() / 800 + ph) * .07; }; } return g; };
const kadomatsu = () => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(); B.add('cyl', 0, .35, 0, .7, .7, .7, 0x8a6a3a); for (let k = 0; k < 3; k++) { const a = k * 2.1, h = [1.7, 1.4, 1.2][k]; B.add('cyl', Math.cos(a) * .14, .7 + h / 2, Math.sin(a) * .14, .13, h, .13, 0x5f9a3a); B.add('cone', Math.cos(a) * .14, .7 + h + .06, Math.sin(a) * .14, .13, .14, .13, 0xd8e6b0); }
  for (let k = 0; k < 6; k++) { const a = k * 1.05; B.add('cone', Math.cos(a) * .3, .85, Math.sin(a) * .3, .24, .5, .24, 0x2f6a34, 0, Math.cos(a) * .8, Math.sin(a) * .8); } const g = new TH.Group(); g.add(B.mesh({ noise: .05 })); return g; };
P.set = (st, sc, kind, o = {}) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS; if (!FX2 || !PT) return null; const g = new TH.Group(); g.name = 'fzSet'; const z0 = o.z0 ?? -6, night = !!o.night, W = o.w ?? 7;
  const add = (m, x, y, z, s = 1, ry = 0) => { if (!m) return m; m.position.set(x, y, z); m.scale.multiplyScalar(s); m.rotation.y = ry; g.add(m); return m; };
  const flags = (bg, fg, txts, xs, z) => xs.forEach((x, k) => add(nobori(bg[k % bg.length], fg, txts[k % txts.length]), x, 0, z + (k % 2) * .4, 1, x > 0 ? Math.PI : 0));
  const lamps = (xs, z) => xs.forEach(x => add(PT.lanternStone(1.15), x, 0, z));
  if (kind === 'santuario') { add(PT.torii(1.9, 0xe03a2a), 0, 0, z0 - 1); add(FX2.hall({ w: 7, d: 4.4, h: 2, roof: 0x2e4a52 }), 0, 0, z0 - 11, 1.35); lamps([-3.6, 3.6, -6.4, 6.4], z0 - .4);
    flags(['#f6f1e6', '#d42a1e'], '#b11e16', ['奉納', '稲荷'], [-W - 1.5, -W - 3.2, W + 1.5, W + 3.2], z0 - 1.5); g.add(lanternRope(-W, W, 4, z0 + 1.2, 9, night, st)); }
  else if (kind === 'festival') { const cs = [0xe0392b, 0x2b8ad6, 0xf0a020, 0x3aa65a, 0xd94f9a, 0x8a4ad6]; [-11.5, -8.3, -5.1, 5.1, 8.3, 11.5].forEach((x, k) => add(FX2.stall(cs[k]), x, 0, z0 - 1 - Math.abs(x) * .12, 1.5, -x * .03));
    add(FX2.hall({ w: 7, d: 4, h: 2 }), 0, 0, z0 - 12, 1.3); add(PT.torii(1.7, 0xe03a2a), 0, 0, z0 - 4);
    g.add(lanternRope(-13, -1.6, 4.6, z0 + .6, 7, night, st)); g.add(lanternRope(1.6, 13, 4.6, z0 + .6, 7, night, st)); g.add(lanternRope(-9, 9, 6.4, z0 - 6, 11, night, st, [0xf2efe6, 0xffcf4a]));
    flags(['#d42a1e', '#1f4fa8', '#f6f1e6'], '#ffffff', ['祭', '夏祭', '縁日'], [-14.5, -16.2, 14.5, 16.2], z0 + .5);
    if (o.yagura) { const B = FX2.B(), h = 3.4; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B.add('cyl', a * 2, h / 2, b * 2, .22, h, .22, 0x5a3a24)); B.add('box', 0, h, 0, 4.8, .25, 4.8, 0x6b4a2e);
      for (let k = 0; k < 16; k++) B.add('box', -2.4 + k * .32 + .16, h - .7, 2.42, .3, 1.1, .03, k % 2 ? 0xf4f0e6 : 0xd42a1e); // telón rojo y blanco (kōhaku)
      [-1, 1].forEach(sd => { B.add('box', 0, h + .55, sd * 2.4, 4.8, .08, .08, 0xd42a1e); B.add('box', sd * 2.4, h + .55, 0, .08, .08, 4.8, 0xd42a1e); }); B.add('cyl', 0, h + .85, 0, 1.3, 1.1, 1.3, 0x7a2a16); B.add('cyl', 0, h + 1.42, 0, 1.25, .04, 1.25, 0xf3e9d2);
      FX2.roof(B, 0, h + 2.1, 0, 5.6, 5.6, 1, { col: 0x2e3a3a, t1: 1, lift: .3, tile: .2 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B.add('cyl', a * 2, h + 1.05, b * 2, .14, 2.1, .14, 0x5a3a24));
      const y = new TH.Group(); y.add(B.mesh({ noise: .04 })); add(y, 0, 0, z0 - 6.5, 1.25);
      [[-11, 7], [11, 7]].forEach(([x, yy]) => g.add(lanternRope(x > 0 ? 2.5 : -11, x > 0 ? 11 : -2.5, yy, z0 - 6.5, 6, night, st, [0xf2efe6, 0xd42a1e]))); } }
  else if (kind === 'dojo') { const d = FX2.hall({ w: 11, d: 5, h: 2.3, roof: 0x2a3036 }); add(d, 0, 0, z0 - 9, 1.25); lamps([-4.5, 4.5], z0 - 1.2); add(PT.torii(1.6, 0x2a2a2e), 0, 0, z0 - 3.2);
    flags(['#14203a', '#f6f1e6'], '#e8c46a', ['必勝', '剣道', '一本'], [-W - 1, -W - 2.6, W + 1, W + 2.6], z0); for (let k = 0; k < 4; k++) add(PT.pine(rnd(1.4, 1.9)), (k < 2 ? -1 : 1) * rnd(9, 13), 0, z0 - rnd(2, 7)); }
  else if (kind === 'aldea') { [[-9, -8, .3], [-4.2, -11, .1], [4.6, -10.5, -.15], [9.5, -7.5, -.35]].forEach(([x, z, r], k) => add(FX2.house({ w: 3.4, d: 2.6, h: 1.5, roof: k % 2 ? 0x6a5038 : 0x7a5a3a }), x, 0, z0 + z + 4, 1.35, r));
    [-2.2, 2.2].forEach(x => add(kadomatsu(), x, 0, z0 + .4, 1)); add(PT.torii(1.5, 0xe03a2a), 0, 0, z0 - 6); g.add(lanternRope(-6, 6, 3.8, z0 + 1, 7, night, st, [0xd42a1e, 0xf2efe6]));
    flags(['#f6f1e6', '#d42a1e'], '#b11e16', ['餅', '正月'], [-W - 1.5, W + 1.5], z0); }
  else if (kind === 'campo') { flags(['#d42a1e', '#1f4fa8', '#f0a020', '#2f8a4a'], '#ffffff', ['綱引', '大会', '紅', '白'], [-12, -9.5, -7, 7, 9.5, 12], z0 - 1); add(FX2.pagoda(3, { s: 2 }), -8, 0, z0 - 14, 1.6); add(PT.torii(1.6, 0xe03a2a), 6, 0, z0 - 9);
    g.add(lanternRope(-5, 5, 3.6, z0 + .5, 6, night, st, [0xd42a1e, 0xf2efe6])); lamps([-3, 3], z0 - 2); }
  g.traverse(m => { if (m.isMesh && m.castShadow == null) m.castShadow = true; }); sc.add(g); return g; };

// Borduras de temporada. Se usan los lugares que el tablero ya comprobó
// para el césped, respetando sus caminos, sus estanques y las escaleras.
const gardens = {
  // pétalos, reflejo, follaje, número de pétalos (0 para las espigas de susuki)
  sensoji:   [0xdc3768, 0xffc6d9, 0x459331, 5],
  chureito:  [0xf68fbc, 0xfff8ee, 0x55a942, 6],
  katsuoji:  [0xfa6528, 0xffcd59, 0x568337, 8],
  kinkakuji: [0xcb8c39, 0xffec9a, 0x889536, 0],
  ginkakuji: [0x7067cc, 0xe0d2ff, 0x44845b, 5],
  yasaka:    [0xe51e44, 0xffa883, 0x448934, 6],
  nara:      [0xb78252, 0xffe7ba, 0x8a9d39, 0],
  shibuya:   [0xcc3691, 0xffb3dc, 0x3ea552, 7],
  kasuga:    [0x899aff, 0xf4feff, 0x2e8166, 5],
  zojoji:    [0xc32848, 0xff948d, 0x376951, 6]
};
// Visitantes de papel. Ala y envés, abdomen, envergadura, ancho del ala,
// longitud del cuerpo, aleteo, vueltas y vuelo característicos de cada jardín.
const visitors = {
  sensoji:   [0xf34037, 0xffb844, 0x401937, .23, .17, .10, 3.1, 1.1, 'farol'],
  chureito:  [0xff89b9, 0xfff3ed, 0x602958, .29, .20, .13, 2.1, 1.3, 'sakura'],
  katsuoji:  [0xeb4d24, 0xffce42, 0x3e2240, .21, .13, .13, 3.6, 1.6, 'salto'],
  kinkakuji: [0xffce52, 0xffffcf, 0x007477, .34, .08, .23, 4.2, 1.2, 'lago'],
  ginkakuji: [0xcbb9ff, 0xfff6df, 0x483c8e, .29, .19, .14, 2.5,  .9, 'luna'],
  yasaka:    [0xff9953, 0xffec97, 0xbe214e, .24, .13, .12, 2.8, 1.4, 'danza'],
  nara:      [0xfff4cc, 0xffb220, 0x522c2b, .21, .11, .14, 4.4, 1.5, 'polen'],
  shibuya:   [0x40faf1, 0xf363ef, 0x332174, .30, .13, .18, 3.3, 1.1, 'neon'],
  kasuga:    [0x5afcd3, 0xe2fcfe, 0x30548c, .24, .10, .15, 2.8, 1.2, 'bosque'],
  zojoji:    [0xfffbef, 0xfb4554, 0x442335, .31, .17, .16, 2.3, 1.0, 'torre']
};
const visitGarden = (st, S, id, centers) => {
  if (!visitors[id] || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (localStorage.kFzVisitas === '0') return; } catch (e) {}
  const [wing, trim, body, w, h, tail, hz, turns, flight] = visitors[id];
  const TH = T(), scene = st.s, count = LOW() ? 2 : 3, tau = Math.PI * 2;
  const points = [], colors = [], color = new TH.Color();
  const facet = (tint, a, b, c, fold = false) => {
    color.set(tint);
    for (const p of [a, b, c]) {
      points.push(...p, fold);
      colors.push(color.r, color.g, color.b);
    }
  };
  // Pliegues a ambos lados del mismo eje. La punta de la cola queda rígida.
  const nose = [0, .025, -.08], root = [0, 0, .025], tip = [0, 0, tail];
  for (const side of [-1, 1]) {
    const edge = [side * w, 0, -h * .55], peak = [side * w * .82, 0, -h];
    const joint = [side * w * .58, .028, 0], rear = [side * w * .67, 0, h * .86];
    facet(trim, nose, peak, edge, true);
    facet(wing, nose, edge, joint, true);
    facet(trim, root, joint, rear, true);
    facet(wing, root, rear, [side * w * .34, 0, h], true);
    facet(body, nose, joint, root, true);
    const hip = [side * .046, 0, .012], ridge = [0, .062, .012];
    facet(body, nose, hip, ridge);
    facet(side === 1 ? trim : body, ridge, hip, tip);
  }
  const geo = new TH.BufferGeometry(), pos = new TH.Float32BufferAttribute(new Float32Array(colors.length * count), 3);
  // El Three reducido del juego omite el símbolo WebGL DYNAMIC_DRAW.
  pos.setUsage(TH.DynamicDrawUsage ?? 35048);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', new TH.Float32BufferAttribute(Array(count).fill(colors).flat(), 3));
  const mesh = new TH.Mesh(geo, new TH.MeshBasicMaterial({ vertexColors: true, side: TH.DoubleSide }));
  mesh.name = 'fz-visitas'; mesh.frustumCulled = mesh.visible = false;
  scene.add(mesh);
  let round, player, start = -Infinity, check = 0;
  const smooth = u => u * u * (3 - 2 * u);
  st.upd.push(t => {
    const p = S.pl?.[S.cur]?.obj;
    if (!p || p.parent !== scene || st.s !== scene || G.FZ_CURM || st.free || S.consultaMapa) {
      mesh.visible = false;
      return;
    }
    // Una visita por turno. Buscar sólo cuatro veces por segundo, incluso
    // si el jugador se detiene antes de llegar a una bordura.
    if (round !== S.round || player !== p) {
      if (t < check) { mesh.visible = false; return; }
      check = t + .25;
      let best = id === 'shibuya' ? 64 : 17, center;
      for (const c of centers) {
        const d = (c[0] - p.position.x) ** 2 + (c[2] - p.position.z) ** 2;
        if (d < best && Math.abs(c[1] - p.position.y) < 2) { center = c; best = d; }
      }
      if (!center) { mesh.visible = false; return; }
      mesh.position.set(...center);
      round = S.round; player = p; start = t;
    }
    const age = t - start;
    mesh.visible = age >= 0 && age < 4;
    if (!mesh.visible) return;
    for (let j = 0, v = 0; j < count; j++) {
      const u = Math.max(0, Math.min(1, (age - j * .2) / 3.6));
      const fade = smooth(Math.min(1, u * 6, (1 - u) * 6));
      const a = tau * (turns * u + j / count), b = Math.sin(Math.PI * u);
      let r = .56, y = .75 * b, z = Math.sin(a);
      switch (flight) {
        case 'farol': y += .15 * Math.sin(a * 2); break;
        case 'sakura': r *= 1 - .5 * b; y += .46 * b; break;
        case 'salto': y *= .32 + .85 * Math.sin(a) ** 2; break;
        case 'lago': z *= .45; y = .42 * b + .12 * Math.cos(a); break;
        case 'luna': y += .32 * b * Math.cos(a); break;
        case 'danza': z = Math.sin(a * 2); y *= 1 - .35 * Math.sin(a); break;
        case 'polen': y *= .54 + .28 * Math.cos(a * 3); break;
        case 'neon': r *= .92 + .13 * Math.cos(a * 4); y *= 1 + .18 * Math.sin(a * 4); break;
        case 'bosque': y *= 1 + .35 * Math.sin(a); r *= .87; break;
        case 'torre': y += j * .24 * b; break;
      }
      const cx = r * Math.cos(a), cz = r * z, cy = .56 + y;
      const flap = .46 + .72 * Math.sin(tau * hz * age + j * 2);
      const cf = Math.cos(flap), sf = Math.sin(flap), ca = -Math.cos(a), sa = Math.sin(a);
      for (let k = 0; k < points.length; k += 4) {
        const x = points[k] * (points[k + 3] ? cf : 1), z0 = points[k + 2];
        const lift = points[k + 3] ? Math.abs(points[k]) * sf : 0;
        pos.setXYZ(v++, cx + fade * (x * ca + z0 * sa), cy + fade * (points[k + 1] + lift), cz + fade * (z0 * ca - x * sa));
      }
    }
    pos.needsUpdate = true;
  });
};
// Jardines a la altura de la cámara. El color se pinta al construir la
// planta. Cada pareja de caras comparte pliegue, nervio y línea de luz.
// Familia, lóbulos, ancho y altura de cáliz, tono interior, envés,
// nervio al sol y corazón. Las espigas se curvan hacia el agua.
const botanica = {
  sensoji:   ['copa',    5, .91, .45, 0xab1647, 0x165144, 0xb4df4d, 0xffad19],
  chureito:  ['sakura',  5, .99, .30, 0xed548b, 0x20555b, 0xc6eb83, 0xff9624],
  katsuoji:  ['estrella',7, .76, .19, 0xda3927, 0x604226, 0xffbd43, 0x753243],
  kinkakuji: ['espiga',  5, .70, .28, 0xa96124, 0x574621, 0xe9da69, 0xffad24],
  ginkakuji: ['iris',    6, .75, .55, 0x432089, 0x164b4a, 0x78d896, 0xffcb48],
  yasaka:    ['copa',    6, .93, .54, 0xb01428, 0x3e3328, 0xf9c841, 0xffbc31],
  nara:      ['pluma',   6, .92, .36, 0xc48445, 0x35532d, 0xc9e959, 0xffae3c],
  shibuya:   ['estrella',5, .93, .24, 0x832fae, 0x102b65, 0x65ffdf, 0x67feff],
  kasuga:    ['iris',    5, .87, .62, 0x4745b4, 0x133359, 0x6ee6be, 0xffdf77],
  zojoji:    ['sakura',  6, .89, .38, 0xad1b45, 0x244058, 0xa4dbf6, 0xfbb52c]
};
// Color de la segunda flor, caída del labio y color del brote joven.
// La segunda corola sigue presente en la geometría compacta de iPhone.
const variedades = {
  sensoji:   [0xff9149, .10, 0xffcf69], // camelias junto a los faroles
  chureito:  [0xfff8e9, .12, 0xff92b8],
  katsuoji:  [0xffc320,-.11, 0xff9238],
  kinkakuji: [0xffcd45, .18, 0xfff5b8],
  ginkakuji: [0x81cfff,-.24, 0x7cf6ca],
  yasaka:    [0xffb83c, .21, 0xff6849],
  nara:      [0xf49a55, .14, 0xe7f36f],
  shibuya:   [0x65fbff,-.10, 0xf995ff],
  kasuga:    [0xc983ef,-.22, 0x99efba],
  zojoji:    [0xffb58b, .06, 0xb5e5ff]
};
const macizo = (point, paleta, perfil, rnd, compacto, variedad) => {
  const [petalo, borde, hoja] = paleta;
  const [tipo, n, ancho, copa, interior, sombra, luz, polen] = perfil;
  const espiga = tipo === 'espiga' || tipo === 'pluma';
  const giro = rnd() * 6.283;
  const tri = (a,b,c) => { point(...a); point(...b); point(...c); };
  // Las hojas exteriores se abren más y se doblan hacia el suelo.
  // La raíz fría y el pliegue iluminado dan volumen en vista cenital.
  for (let j=0; j<(compacto ? 9 : 13); j++) {
    const a = giro + 2.4*j, dx = Math.cos(a), dz = Math.sin(a);
    const baja = j%3 !== 1, r = (baja ? .43 : .22) + rnd()*.09;
    const h = (baja ? .19 : .35) + rnd()*.09, w = espiga ? .055 : .10;
    // Los dos últimos valores recorren la lámina del nervio al borde
    // y de la raíz a la punta. La distancia negativa identifica hojas.
    const v = (f,d,t,c) => [dx*r*f-dz*d, dz*r*f+dx*d, t*h, c, dx*r*f,dz*r*f,d/w,-f];
    const pie = v(.045,0,0,sombra), nervio = v(.54,0,1.1,luz);
    const p = v(1,.04,baja ? .51 : 1.24,luz);
    const l = v(.55,-w,.90,hoja), r0 = v(.55,w,.78,sombra);
    tri(pie,l,nervio); tri(pie,nervio,r0); tri(l,p,nervio); tri(nervio,p,r0);
  }
  const tallos = espiga ? (compacto ? 4 : 6) : (compacto ? 2 : 3);
  for (let j=0; j<tallos; j++) {
    const a = giro + j*6.283/tallos, dx = Math.cos(a), dz = Math.sin(a);
    const d = .22 + rnd()*.055, u = dx*d, v = dz*d;
    // Cada tallo sale del mismo punto. Variar la inclinación y la
    // apertura sin variar la secuencia de siembra de los demás macizos.
    const flor = variedad && j===1 ? variedad[0] : petalo;
    const joven = variedad && j===1, curva = joven ? variedad[1] : 0;
    const h = .58 - (j%3)*.073 + rnd()*.045 + (joven ? .042 : 0);
    const r = .204 - j*.014 + (joven ? .028 : 0);
    const eje = (f,w,c) => [u*f - dz*w, v*f + dx*w, h*f, c];
    const pie = eje(0,0,sombra), l = eje(.71,-.021,hoja), m = eje(.71,.019,luz);
    const ojo = eje(1,0,interior);
    tri(pie,l,m); tri(l,ojo,m);
    const p1 = [u*.7-dx*.016,v*.7-dz*.016,h*.7,hoja];
    const p2 = [u*.7+dx*.016,v*.7+dz*.016,h*.7,luz];
    tri(pie,p1,p2); tri(p1,ojo,p2);
    tri(l,[u*1.4-.1*dz,v*1.4+.1*dx,h*.91,luz],m);
    if (espiga) {
      const penacho = tipo === 'pluma', w = penacho ? .067 : .042;
      // Una caña, tres o cuatro niveles de espiguillas, punta clara.
      // Perfil continuo desde el tallo hasta la punta. El raquis queda
      // en relieve entre las dos hileras de granos incluso visto de lado.
      const pl = (f, s, c) => [u+.092*f*f+w*s,v+.08*f*dz+dx*w*s*.55-.023*Math.abs(s),
        h-.055+f*.285,joven&&c===borde?variedad[2]:c,.092*f*f,.08*f*dz,s,f];
      const capas = compacto ? 3 : 4;
      for (let k=0;k<capas;k++) {
        const f = k/capas, alto = (k+1.14)/capas, ancho = 1.19 - f*.74;
        for (const lado of [-1,1]) {
          const p = pl(f,0,interior), q = pl(f+.09,lado*ancho,flor);
          const punta = pl(alto,lado*ancho*.78,borde);
          tri(p,q,punta); tri(p,punta,pl((k+1)/capas,0,borde));
        }
      }
      continue;
    }
    // Cabezas inclinadas. El cáliz queda unido al tallo y el ángulo
    // de cada lóbulo define el borde, sin discos planos superpuestos.
    const centro = [u,v,h+.056,0xfffac8];
    const bordeClaro = j===1 && tipo==='sakura' ? 0xfff8ee : borde;
    for (let k=0;k<n;k++) {
      const t = a+k*6.283/n, half = ancho*Math.PI/n;
      const lobulo = variedad && tipo==='iris' && k%2;
      const alto = copa + curva + (variedad ? .09 : .064)*Math.sin(k*4+a) + (lobulo ? .25 : 0);
      const largo = tipo==='iris' && k%2 ? (lobulo ? .79 : .82) : 1;
      const pt = (w,f,y,c) => {
        const x = Math.cos(t+w)*f*r, z = Math.sin(t+w)*f*r;
        return [u+x,v+z,h+y*r-z*.38+x*dx*.1,c,x,z,w/half,f];
      };
      const left = pt(-half,.72*largo,alto*.78,flor);
      const right = pt(half,.72*largo,alto*.82,flor);
      const mid = pt(0,.58*largo,alto*.42,j===1 ? flor : interior);
      const base = [u,v,h,interior];
      const punta = pt(0,largo,variedad && tipo==='iris' && !lobulo ? -.17 : alto,bordeClaro);
      tri(base,left,mid); tri(base,mid,right);
      if (tipo==='sakura' || tipo==='copa') {
        const p = pt(-half*.55,largo,alto,bordeClaro), q = pt(half*.55,largo,alto,bordeClaro);
        const cima = tipo==='sakura' ? pt(0,.84,alto*.84,bordeClaro) : pt(0,1.07,alto,bordeClaro);
        tri(left,p,mid); tri(mid,p,cima); tri(mid,cima,q); tri(mid,q,right);
      } else {
        tri(left,punta,mid); tri(mid,punta,right);
      }
      // El polen no se pliega con la corola. Su pequeño cono queda
      // en el centro incluso cuando se levantan los extremos del pétalo.
      tri(centro,pt(-Math.PI/n,.355,.045,polen).slice(0,4),pt(Math.PI/n,.355,.045,polen).slice(0,4));
    }
  }
};
// Fūrin de los caminos. Forma de la campana, esmalte, borde, papel,
// envés y motivo. El bambú y el nudo comparten el mismo dibujo instanciado.
const talleres = {
  sensoji:   ['farol', 0xd72832,0xffbb55,0xffebb5,0xa02638,6],
  chureito:  ['flor',  0xeb6281,0xffd5c0,0xffb0bc,0xc52952,5],
  katsuoji:  ['bola',  0xd82e21,0xffb136,0xffd66a,0x851629,4],
  kinkakuji: ['bronce',0x087377,0xffc246,0xffbd36,0x007876,8],
  ginkakuji: ['bronce',0x5652a9,0xc7efff,0xaeceff,0x49318b,6],
  yasaka:    ['farol', 0xde4020,0xffe399,0xf95132,0x831343,5],
  nara:      ['bola',  0x984022,0xffbb63,0xffdd85,0x984022,3],
  shibuya:   ['flor',  0x743ac2,0x6ffaf5,0xff57af,0x382486,4],
  kasuga:    ['farol', 0x24656a,0x9df6c4,0xa4fee1,0x133056,8],
  zojoji:    ['flor',  0x1d5792,0xa6eaff,0xf65044,0x152858,6]
};
function campanas(st,id,centros) {
  if (localStorage.kFzFurin==='0' || !talleres[id]) return;
  const TH=T(), sitios=[];
  // Usar solo apoyos validados por el jardín. La tira cuelga sobre las
  // flores, con un corredor de paso libre a ambos lados de la calzada.
  for(const p of centros) {
    if(sitios.some(q=>(q[0]-p[0])**2+(q[2]-p[2])**2<36)) continue;
    sitios.push(p);
    if(sitios.length>=12) break;
  }
  if(!sitios.length) return;
  const [tipo,esmalte,oro,papel,tinta,lados] = talleres[id];
  const xyz=[],rgb=[],bisagra=[],c=new TH.Color(), tau=2*Math.PI;
  const cara=(a,b,d,color,k=0) => {
    xyz.push(...a,...b,...d); c.set(color);
    for(let i=0;i<3;i++){rgb.push(c.r,c.g,c.b);bisagra.push(k);}
  };
  const rect=(a,b,c,d,col,k)=>{cara(a,b,c,col,k);cara(a,c,d,col,k);};
  const torno=(x,filas,k=0,n=12)=>{
    for(let j=1;j<filas.length;j++){
      const [y0,r0]=filas[j-1], [y1,r1,col]=filas[j];
      for(let i=0;i<n;i++){
        const vert=(u,r,y)=>[x+r*Math.cos(tau*u/n),y,r*Math.sin(tau*u/n)];
        const a=vert(i,r0,y0),b=vert(i+1,r0,y0),d=vert(i,r1,y1),e=vert(i+1,r1,y1);
        if(r0) cara(a,d,b,col,k);
        if(r1) cara(b,d,e,col,k);
      }
    }
  };
  // Pie de piedra, dos nudos de caña, punta sellada con laca.
  const madera=0xad7339, sombra=0x5c3025, luz=0xe6b45e;
  torno(-.295,[[-.085,.146],[.105,.112,0x4e5053],[.126,.077,0xaaa18c],
    [.15,.045,sombra],[.49,.044,madera],[.513,.055,oro],[.55,.055,sombra],
    [.564,.044,luz],[1.276,.043,madera],[1.287,.052,luz],[1.32,.052,sombra],
    [1.345,.043,oro],[1.51,.043,madera],[1.548,.054,sombra],[1.588,.054,oro],[1.59,0,sombra]],0,8);
  const v=(x,i)=>[x,1.428+.035*Math.cos(i*tau/8),.035*Math.sin(i*tau/8)];
  for(let i=0;i<8;i++) {
    rect(v(-.38,i),v(-.38,i+1),v(.23,i+1),v(.23,i),i<3?luz:madera);
    cara([.23,1.428,0],v(.23,i),v(.23,i+1),sombra);
  }
  torno(-.295,[[1.369,.064],[1.39,.071,sombra],[1.449,.075,esmalte],[1.481,.069,oro],[1.494,.045,sombra]],0,8);
  const x=.088;
  const perfiles={
    farol:[[1.035,.112],[1.085,.139],[1.185,.14],[1.215,.13]],
    flor:[[1.035,.168],[1.114,.114],[1.168,.126],[1.215,.109]],
    bola:[[1.035,.109],[1.097,.157],[1.154,.153],[1.215,.118]],
    bronce:[[1.035,.172],[1.073,.142],[1.154,.128],[1.215,.119]]
  };
  const perfil=perfiles[tipo], r=perfil[0][1];
  torno(x,[[.445,0],[.47,.026,tinta],[.88,.008,oro],[.927,.039,oro],[.96,.024,tinta],
    [1.012,.011,tinta],[1.012,r*.91,sombra],[1.03,r,oro],[1.05,r,oro],
    ...perfil.slice(1).map(([y,r],i)=>[y,r,i===1 && tipo==='farol'?papel:esmalte]),
    [1.225,.112,oro],[1.262,.065,esmalte],[1.28,.028,oro],[1.293,.011,sombra],[1.428,.011,tinta]],1);
  // Tira de papel plegada, dos caras. Una roseta recortada con el número
  // de puntas del santuario. Las dos caras oscilan con el mismo pivote.
  const borde=(u,y,z)=>[x+u+.024*Math.sin(10*y),y,z];
  for(let i=0;i<6;i++) {
    const y=.43+i*.068;
    rect(borde(-.08,y,0),borde(.08,y,0),borde(.08,y+.068,0),borde(-.08,y+.068,0),
      i===0?tinta:i===5?oro:papel,2);
  }
  for(const lado of [-1,1]) for(let i=0;i<lados;i++) {
    const p=(j,r)=>[x+r*Math.cos(j*tau/lados),.64+r*Math.sin(j*tau/lados),.004*lado];
    rect(p(i,0),p(i+.28,.035),p(i+.5,.065),p(i+.72,.035),tinta,2);
  }
  const geo=new TH.BufferGeometry();
  geo.setAttribute('position',new TH.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new TH.Float32BufferAttribute(rgb,3));
  geo.setAttribute('colgante',new TH.Float32BufferAttribute(bisagra,1));
  geo.computeVertexNormals();
  const mat=new TH.MeshStandardMaterial({vertexColors:true,side:TH.DoubleSide,roughness:.62});
  const m=new TH.InstancedMesh(geo,mat,sitios.length), pose=new TH.Object3D();
  const reloj={value:0}, quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sc=st.s;
  sitios.forEach(([x,y,z],i)=>{
    pose.position.set(x,y,z);
    pose.rotation.y=.53*Math.sin(2.4*i+z);
    pose.updateMatrix(); m.setMatrixAt(i,pose.matrix);
  });
  if(!quieto) {
    mat.onBeforeCompile=sh=>{
      sh.uniforms.hora=reloj;
      sh.vertexShader='attribute float colgante; uniform float hora;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if (colgante>.5) {
          vec2 pos=instanceMatrix[3].xz;
          float fase=pos.x*.31+pos.y*.22;
          float soplo=smoothstep(.52,.98,sin(hora*.73+fase));
          float a=(.043+.122*soplo)*sin(hora*4.2+fase);
          vec2 p=transformed.xy-vec2(.088,1.428);
          transformed.xy=vec2(.088,1.428)+mat2(cos(a),sin(a),-sin(a),cos(a))*p;
          if(colgante>1.5) {
            float k=1.-smoothstep(.41,.84,position.y);
            transformed.xz+=k*vec2(.052,.098)*sin(hora*5.7+fase+position.y*4.)*(.46+soplo);
          }
        }`);
    };
    mat.customProgramCacheKey=()=> 'fz-furin1';
    st.upd.push(t=>{if(st.s===sc) reloj.value=t;});
  }
  m.name='fz-furin'; m.receiveShadow=true;
  sc.add(m);
  if(!quieto) sc.userData.furin=sitios;
}

const borders = (st, S, id) => {
  const palette = gardens[id], TH = T(), tk = G.FZ_TK;
  if (!palette || !tk) return;
  try { if (localStorage.kFzPais === '0' || localStorage.kFzJardin === '0') return; } catch (e) {}
  const centers = [], rnd = tk.rng(475 + S.bi);
  if (id === 'shibuya') {
    // Las jardineras de la plaza de Hachikō son el único suelo vegetal aquí.
    for (const [x, z] of [[-14.2, 6.6], [-6.6, 6.6], [-14.2, 17.2]]) centers.push([x, .95, z]);
  } else {
    let layered = !!G.FZ_CESPED;
    try { if (localStorage.kFzCesped === '0' || localStorage.kFzCapas === '0') layered = false; } catch (e) {}
    st.s.traverse(im => {
      if (!im.isInstancedMesh || !im.material?.customProgramCacheKey ||
          !/^windlindo/.test(im.material.customProgramCacheKey())) return;
      const m = im.instanceMatrix.array, c = im.instanceColor?.array;
      let keep = 0;
      for (let i = 0; i < im.count; i++) {
        const off = i * 16, x = m[off + 12], y = m[off + 13], z = m[off + 14];
        let d2 = Infinity;
        for (const node of S.nodes) d2 = Math.min(d2, (x - node.x) ** 2 + (z - node.z) ** 2);
        // La alfombra por capas cubre el fondo. Conservamos las nueve
        // hojas de cada mata junto al recorrido y una de cada tres lejos.
        if (layered && d2 > 16 && i % 3) continue;
        if (keep !== i) {
          m.copyWithin(keep * 16, off, off + 16);
          if (c) c.copyWithin(keep * 3, i * 3, i * 3 + 3);
        }
        keep++;
        if (centers.length >= 54 || d2 < 3.7 || d2 > 9 || Math.abs(m[off + 5]) < .78) continue;
        if (S.scn?.risco?.(x,z)) continue;
        if (centers.some(p => (x - p[0]) ** 2 + (z - p[2]) ** 2 < 3.5)) continue;
        if (S.nodes.some(a => a.nx.some(j => {
          const b = S.nodes[j], dx = b.x - a.x, dz = b.z - a.z;
          const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
          return (x - a.x - k * dx) ** 2 + (z - a.z - k * dz) ** 2 < 2.7;
        }))) continue;
        centers.push([x, y, z]);
      }
      im.count = keep; im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    });
  }
  if (!centers.length) return;

  const [petal, rim, leaf, n] = palette, P = [], C = [], bend = [], lamina = [], color = new TH.Color();
  // Posiciones locales al tallo. La fuerza del viento es cero en el suelo.
  const urban = id === 'shibuya';
  let perfil = botanica[id];
  try { if (localStorage.kFzFloracion === '0') perfil = null; } catch (e) {}
  const compacto = perfil && LOW();
  let variedad = perfil && variedades[id];
  try { if (localStorage.kFzRocio === '0') variedad = null; } catch (_) {}
  if (variedad && !urban) st.s.userData.raices = centers;
  for (const [x, y, z] of urban ? [[0, 0, 0]] : centers) {
    const point = (u, v, h, tint, dx=0, dz=0, ancho=0, largo=0) => {
      P.push(x + u, y + h, z + v); color.set(tint); C.push(color.r, color.g, color.b);
      bend.push(Math.max(0, h));
      if (perfil) lamina.push(dx,dz,ancho,largo);
    };
    if (perfil) { macizo(point, palette, perfil, rnd, compacto, variedad); continue; }
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4, dx = Math.cos(a), dz = Math.sin(a), r = .24 + rnd() * .22;
      const h = .24 + rnd() * .19;
      point(dx * .06, dz * .06, 0, 0x214730);
      point(dx * r * .65 - dz * .09, dz * r * .65 + dx * .09, h, leaf);
      point(dx * r, dz * r, h * .7, 0xadd15a);
      point(dx * r, dz * r, h * .7, 0xadd15a);
      point(dx * r * .65 + dz * .09, dz * r * .65 - dx * .09, h * .83, leaf);
      point(dx * .06, dz * .06, 0, 0x214730);
    }
    for (let j = 0; j < 4; j++) {
      const a = j * 2.4 + x, u = Math.cos(a) * .23, v = Math.sin(a) * .23;
      const h = .38 + rnd() * .19, r = .11 + rnd() * .055;
      point(0, 0, 0, leaf); point(u - .02, v, h, leaf); point(u + .02, v, h, leaf);
      if (!n) {
        for (const side of [-1, 1]) {
          point(u, v, h - .05, petal);
          point(u + .04 + side * .05, v, h + .12, rim);
          point(u + .16, v + .08 * side, h + .28, rim);
        }
        continue;
      }
      const edge = (t, k, rise, tint) => point(u + Math.cos(t) * k * r, v + Math.sin(t) * k * r,
        h + rise * r - Math.sin(t) * r * .26, tint);
      for (let k = 0; k < n; k++) {
        const t = a + 6.283 * k / n, half = 2.8 / n;
        point(u, v, h, petal); edge(t - half, 1, .4, rim); edge(t, 1.12, .45, rim);
        point(u, v, h, petal); edge(t, 1.12, .45, rim); edge(t + half, 1, .4, rim);
        point(u, v, h + .045, 0xfff4a8); edge(t - half, .4, .17, 0xffaa28); edge(t + half, .4, .17, 0xffaa28);
      }
    }
  }
  const geo = new TH.BufferGeometry();
  geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  geo.setAttribute('color', new TH.Float32BufferAttribute(C, 3));
  geo.setAttribute('bend', new TH.Float32BufferAttribute(bend, 1));
  if (perfil) geo.setAttribute('lamina', new TH.Float32BufferAttribute(lamina, 4));
  // Normales inclinadas hacia la luz del cielo incluso al ver el envés.
  // Las flores ya participan de las sombras y de la luz propia de cada templo.
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  for (let i = 0; i < normals.count; i++) {
    const k = normals.getY(i) < 0 ? -.54 : .54;
    const x = normals.getX(i) * k, z = normals.getZ(i) * k, l = Math.sqrt(1 + x * x + z * z);
    normals.setXYZ(i, x / l, 1 / l, z / l);
  }
  const mat = new TH.MeshStandardMaterial({ vertexColors: true, side: TH.DoubleSide, roughness: .84 });
  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
    if (!perfil) return;
    // Detalle en la propia geometría, sin nuevos materiales o texturas.
    // Suavizar las nervaduras cuando ocupan menos de un píxel.
    sh.vertexShader = 'attribute vec4 lamina; varying vec2 vLamina;\n'+sh.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vLamina = lamina.zw;');
    sh.fragmentShader = 'varying vec2 vLamina;\n'+sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       float largo = abs(vLamina.y);
       float ancho = abs(vLamina.x);
       float nitidez = 1. - smoothstep(.16,.88,fwidth(vLamina.x));
       float nervio = 1. - smoothstep(.015,.14,ancho);
       float labio = smoothstep(.77,1.,largo);
       float marca = smoothstep(.1,.32,largo) * nitidez;
       if (vLamina.y < 0.) {
         float rama = abs(fract(4.*largo - ancho*.69) - .5);
         float vena = (1. - smoothstep(.018,.15,rama)) * (1.-ancho);
         diffuseColor.rgb *= .91 + .2*largo;
         diffuseColor.rgb += vec3(.24,.25,.07) * marca * (nervio*.64 + vena*.24);
       } else {
         diffuseColor.rgb = mix(diffuseColor.rgb,vec3(1.,.92,.76),
           labio*.33 + marca*(.24*nervio + .12*smoothstep(.66,1.,ancho)));
       }
       ${variedad ? `
       // Gota en una de las dos mitades del pliegue. El bisel, la
       // sombra y el reflejo desaparecen juntos al alejar la cámara.
       vec2 gota = (vLamina - vec2(.24,-.55)) * vec2(3.85,14.);
       float d2 = dot(gota,gota);
       float curva = 1. - smoothstep(.20,1.,d2);
       vec2 punto = gota - vec2(-.33,.35);
       float reflex = 1. - smoothstep(.02,.24,dot(punto,punto));
       float foco = 1. - smoothstep(.045,.34,fwidth(vLamina.x));
       float lente = clamp(.58-.29*gota.y,0.,1.)*curva*foco;
       diffuseColor.rgb *= 1.-.72*lente;
       diffuseColor.rgb += (vec3(.11,.46,.53)*lente + vec3(.85,1.,1.)*reflex*foco);
       // Garganta del pétalo con filamentos cálidos y borde estriado.
       float rayas = abs(fract(ancho*1.8 - largo*.38)-.5);
       float oro = (1.-smoothstep(.05,.24,rayas))*(1.-smoothstep(.37,.69,largo));
       diffuseColor.rgb += vec3(.46,.27,.05)*oro*marca*step(0.,vLamina.y);` : ''}`);
  };
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const clock = { value: 0 }, visita = { value: new TH.Vector3() }, light = mat.onBeforeCompile;
    mat.onBeforeCompile = sh => {
      light(sh);
      sh.uniforms.windTime = clock;
      if(perfil) {
        sh.uniforms.visita=visita;
        sh.uniforms.ola=st.s.userData.festival?.viento||{value:new Float32Array(4)};
      }
      sh.vertexShader = 'attribute float bend; uniform float windTime; uniform vec3 visita; uniform vec4 ola;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        perfil ? `#include <begin_vertex>
          vec2 base = position.xz;
          #ifdef USE_INSTANCING
            base += instanceMatrix[3].xz;
          #endif
          float brisa = windTime * 1.64 + dot(base, vec2(.63,.91));
          float vaiven = sin(brisa) + .22 * sin(brisa * 2.27 - bend);
          // La corriente de la visita se propaga al caer. Solo pliega la
          // lámina desde su anclaje, sin despegar las raíces del terreno.
          vec2 radial = base - visita.xz;
          float soplo = (1.-smoothstep(.2,12.,dot(radial,radial))) * visita.y;
          float fiesta = ola.w*(1.-smoothstep(0.,10.,abs(dot(base,ola.xy)-ola.z)));
          float giro = .084*sin(brisa*1.73+lamina.w*.4) + .26*soplo + .13*fiesta;
          transformed.xz += ola.xy*fiesta*bend*.16;
          transformed.xz += radial * (.073*bend*soplo) + lamina.xy*giro;
          transformed.y -= giro * .18 * max(0.,abs(lamina.w)-.045);
          transformed.xz += vec2(.085,.028) * bend * vaiven;
          transformed.y -= .006 * bend * vaiven * vaiven;`
          : '#include <begin_vertex>\ntransformed.x += bend * .085 * sin(windTime * 1.6 + position.z + position.x * .6);');
    };
    const scene=st.s;
    let anterior;
    st.upd.push(t => {
      if(st.s!==scene) return;
      clock.value = t;
      if(!perfil) return;
      const ave=S.aveTablero, v=visita.value;
      const dt=anterior==null?0:Math.min(.1,Math.max(0,t-anterior)); anterior=t;
      const activo=ave?.visible && !S.consultaMapa;
      if(activo){ v.x=ave.position.x; v.z=ave.position.z; }
      v.y += ((activo?1:0)-v.y) * (1-Math.exp(-dt*5));
    });
  }
  const compile = mat.customProgramCacheKey?.();
  mat.customProgramCacheKey = () => (variedad ? 'floracion:rocio:' : perfil ? 'floracion:' : 'borde:') + compile;
  const group = urban ? new TH.InstancedMesh(geo, mat, centers.length) : new TH.Mesh(geo, mat);
  if (urban) {
    const matrix = new TH.Matrix4();
    centers.forEach(([x, y, z], i) => group.setMatrixAt(i, matrix.makeTranslation(x, y, z)));
    group.instanceMatrix.needsUpdate = true;
  }
  group.receiveShadow = true;
  group.name = 'fz-borduras'; st.s.add(group);
  visitGarden(st, S, id, centers);
  campanas(st,id,centers);
};
G.FZ_PAIS.borders = borders;
})();
