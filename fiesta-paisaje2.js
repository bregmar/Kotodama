// Kotodama: «Paisajes deslumbrantes» para los minijuegos (pedido de Mario, 2026-12-17: «que no solo los juegos sean increíbles
// sino también los paisajes», al nivel de Nube Veloz, ambientado en Japón, sin emojis). Kit propio, hecho en código:
//  - cielo con degradado, sol o luna con halo, nubes que se mueven, estrellas y rayos de luz (shader)
//  - cordilleras en capas que se pierden en la bruma (estilo grabado japonés), con nieve y el Fuji
//  - nubes pintadas con volumen, bandadas de grullas, niebla de valle
//  - árboles pintados (sakura, momiji, pino, cedro, bambú, ginkgo), suelo con textura (musgo, grava rastrillada, losas, nieve)
//  - lago o río con reflejo del cielo y brillos del sol, faroles que brillan, partículas (pétalos, hojas, nieve, luciérnagas)
// Uso: const V = G.FZ_PAIS2.dress(st, sc, 'atardecer', { ... }); V.trees(...), V.lake(...), etc. Todo se anima solo
// mientras la escena se dibuja (onBeforeRender), así no queda nada corriendo al terminar el minijuego.
// localStorage.kFzPais2 = '0' lo apaga (los minijuegos vuelven a su fondo de antes).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), pick = (a) => a[ri(a.length)];
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rep) => { const TH = T(), t = new TH.CanvasTexture(c); t.colorSpace = 'srgb'; if (rep) { t.wrapS = t.wrapT = TH.RepeatWrapping; t.anisotropy = 8; } return t; };
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const C3 = (h) => new (T().Color)(h);
const v3 = (c) => { const k = C3(c); return new (T().Vector3)(k.r, k.g, k.b); };
const hx = (c) => '#' + C3(c).getHexString();
const shadeHex = (c, k) => { const a = C3(c), h = {}; a.getHSL(h, 'srgb'); a.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + k)), 'srgb'); return '#' + a.getHexString(); };

const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// ---------- ambientes (colores en sRGB) ----------
// zen/mid/hor: cielo arriba, medio y horizonte; sun: [azimut°, altura°], sunC: color del sol; cl: cuánto nublado; st: estrellas;
// moon: luna en vez de sol; haze: bruma (y niebla 3D); mt: color de montañas cercanas; snow: nieve en picos; gr: luz del suelo
const PRE = {
  manana:    { zen: 0x3f86d8, mid: 0x8cc4ef, hor: 0xf4e7d2, sun: [-35, 22], sunC: 0xfff0cf, cl: .45, haze: 0xd9e6ef, mt: 0x4d6f8f, snow: .75, hemi: [0xe8f4ff, 0x8a7a5a, 1.2], dir: [0xfff2dc, 2.3], rays: .35 },
  dia:       { zen: 0x2a72d6, mid: 0x76b8f2, hor: 0xe2f0fa, sun: [30, 48], sunC: 0xffffff, cl: .5, haze: 0xcfe2f2, mt: 0x52759a, snow: .72, hemi: [0xeaf6ff, 0x7a6a4a, 1.25], dir: [0xfff6e6, 2.4], rays: .15 },
  atardecer: { zen: 0x2c3570, mid: 0xc06a8a, hor: 0xffb36a, sun: [-20, 6], sunC: 0xffd08a, cl: .55, haze: 0xe6a58e, mt: 0x5a3e6a, snow: .7, hemi: [0xffd9c0, 0x6a4a5a, 1.15], dir: [0xffc58a, 2.4], rays: .8 },
  ocaso:     { zen: 0x141a44, mid: 0x5a3c78, hor: 0xe07a6a, sun: [15, -2], sunC: 0xff9a6a, cl: .4, st: .35, haze: 0x7a5a86, mt: 0x2e2548, snow: .7, hemi: [0xb8a8ff, 0x4a3050, 1.0], dir: [0xffa070, 1.6], rays: .3 },
  noche:     { zen: 0x050a20, mid: 0x0f1d48, hor: 0x2a3a6e, sun: [-28, 30], sunC: 0xe8eeff, moon: 1, cl: .25, st: 1, haze: 0x1f2b52, mt: 0x121a36, snow: .72, hemi: [0x8aa0ff, 0x2a2440, .75], dir: [0xc8d6ff, 1.1], rays: 0 },
  nieve:     { zen: 0x6d8fc0, mid: 0xb8cbe4, hor: 0xeef2f8, sun: [25, 14], sunC: 0xfff4e8, cl: .7, haze: 0xdfe6f0, mt: 0x7a8aa8, snow: .35, hemi: [0xeef4ff, 0x9aa4b8, 1.3], dir: [0xfff4ea, 2.0], rays: .2 },
  alba:      { zen: 0x24407e, mid: 0xa98bb8, hor: 0xffc890, sun: [0, 4], sunC: 0xffe0a8, cl: .35, haze: 0xf0c6b0, mt: 0x4a4a78, snow: .66, hemi: [0xffe6d0, 0x6a5a6a, 1.2], dir: [0xffd8a0, 2.4], rays: 1 },
  neon:      { zen: 0x07041a, mid: 0x1c0d3e, hor: 0x5a1a5e, sun: [0, 30], sunC: 0xff7ad0, moon: 1, cl: .2, st: .4, haze: 0x2a1240, mt: 0x120a26, snow: 1.2, hemi: [0xc0a0ff, 0x30183a, .85], dir: [0xffb0e0, 1.2], rays: 0 },
};

// ---------- cielo (domo que sigue a la cámara) ----------
const skyMesh = (P, U) => { const TH = T(), a = P.sun[0] * Math.PI / 180, e = P.sun[1] * Math.PI / 180;
  const sun = new TH.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
  const m = new TH.Mesh(new TH.SphereGeometry(330, 40, 20), new TH.ShaderMaterial({ side: TH.BackSide, depthWrite: false, fog: false,
    uniforms: Object.assign({ uSun: { value: sun }, uZen: { value: v3(P.zen) }, uMid: { value: v3(P.mid) }, uHor: { value: v3(P.hor) }, uSunC: { value: v3(P.sunC) },
      uCl: { value: P.cl || 0 }, uSt: { value: P.st || 0 }, uMoon: { value: P.moon ? 1 : 0 }, uHaze: { value: v3(P.haze) } }, U),
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: NOISE + `uniform vec3 uSun, uZen, uMid, uHor, uSunC, uHaze; uniform float uT, uCl, uSt, uMoon; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d, uSun), 0.);
        float az = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-4), normalize(vec3(uSun.x, 0., uSun.z) + 1e-4)), 0.);
        vec3 hor = mix(uHor, uHor * vec3(1.12, 1.0, .9) + vec3(.06, .03, 0.), pow(az, 4.) * (1. - uMoon));
        vec3 c = mix(hor, uMid, smoothstep(0., .25, y)); c = mix(c, uZen, smoothstep(.2, .85, y)); c = mix(c, uHaze, smoothstep(.02, -.15, y));
        // sol o luna con halo
        if (uMoon < .5) { c += uSunC * (pow(s, 6.) * .35 + pow(s, 60.) * .6) + uSunC * 3.2 * smoothstep(.9990, .9996, s); }
        else { float md = smoothstep(.99935, .9996, s); vec3 mp = d - uSun; float cr = vn(mp.xy * 900.) * .25 + vn(mp.yz * 400.) * .2; c = mix(c, vec3(1.05, 1.02, .95) * (1. - cr), md); c += uSunC * (pow(s, 40.) * .35 + pow(s, 8.) * .12); }
        // estrellas (y una banda de vía láctea)
        if (uSt > 0.) { vec2 g = d.xz / (y + .25) * 60.; vec2 cel = floor(g); float r = h21(cel), tw = .6 + .4 * sin(uT * (2. + r * 4.) + r * 30.);
          float sd = length(fract(g) - .5 - (vec2(h21(cel + 3.), h21(cel + 7.)) - .5) * .6); float star = step(.965, r) * smoothstep(.12, .0, sd) * tw;
          float band = exp(-pow(dot(d, normalize(vec3(.6, .5, -.4))) * 3.2, 2.)) * fbm(d.xz * 6.) ; c += (vec3(star) * 1.4 + vec3(.35, .32, .55) * band * .35) * uSt * smoothstep(.0, .25, y); }
        // nubes altas que se mueven (iluminadas por el lado del sol)
        if (uCl > 0.) { vec2 uv = d.xz / (y + .18) * 1.15 + vec2(uT * .006, uT * .004); float f = fbm(uv * 1.3) * .65 + fbm(uv * 3.7 + 3.) * .35;
          float cl = smoothstep(1. - uCl * .9, 1.05 - uCl * .55, f) * smoothstep(.0, .18, y);
          vec3 cc = mix(uMid * .85 + uHaze * .25, vec3(1.), .55); cc = mix(cc, uSunC * 1.15 + uHor * .2, pow(s, 3.) * .8 + pow(az, 6.) * .35);
          if (uMoon > .5) cc = mix(uMid * 1.25, uSunC * .6, pow(s, 6.)); c = mix(c, cc, cl * .85); }
        gl_FragColor = vec4(c, 1.); ${OUT} }` }));
  m.renderOrder = -20; m.frustumCulled = false; m.userData.sun = sun; return m; };

// ---------- rayos de luz (crepusculares) que salen del sol ----------
const raysMesh = (P, U, sun) => { const TH = T(), m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, blending: TH.AdditiveBlending,
  uniforms: Object.assign({ uC: { value: v3(P.sunC) }, uI: { value: P.rays } }, U),
  vertexShader: 'varying vec2 vU; void main(){ vU = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: NOISE + `uniform vec3 uC; uniform float uT, uI; varying vec2 vU;
    void main(){ float r = length(vU) * 2., a = atan(vU.y, vU.x); float k = vn(vec2(a * 9., uT * .12)) * .6 + vn(vec2(a * 23., uT * .2 + 5.)) * .4;
      float ray = smoothstep(.45, .95, k) * (1. - smoothstep(.05, 1., r)) * smoothstep(.0, .06, r); float core = exp(-r * r * 30.) * .5;
      gl_FragColor = vec4(uC * (ray * .5 + core) * uI, 1.); }` }));
  m.renderOrder = -15; m.frustumCulled = false; m.userData.dir = sun; return m; };

// ---------- cordilleras en capas (como grabado japonés): la última se pierde en la bruma ----------
// L: { r (radio), h (alto), amp, f (frecuencia), mix (0 = color de montaña, 1 = bruma), fuji: [azimut°, alto, ancho] }
const ridgeMesh = (P, U, L, k) => { const TH = T(), fj = L.fuji || [0, 0, 1], top = Math.max(L.h * 1.1, fj[1] * 1.02), H = L.h * 1.1 + top, g = new TH.CylinderGeometry(L.r, L.r, H, 200, 1, true); g.translate(0, (top - L.h * 1.1) / 2, 0);
  const m = new TH.Mesh(g, new TH.ShaderMaterial({ side: TH.DoubleSide, transparent: true, depthWrite: true, fog: false,
    uniforms: Object.assign({ uCol: { value: v3(L.col || P.mt) }, uHaze: { value: v3(P.haze) }, uHor: { value: v3(P.hor) }, uSunC: { value: v3(P.sunC) }, uMix: { value: L.mix }, uH: { value: L.h }, uAmp: { value: L.amp }, uF: { value: L.f },
      uSeed: { value: k * 17.3 + rnd(0, 40) }, uSnow: { value: L.snow ?? P.snow }, uFj: { value: new TH.Vector3(fj[0] * Math.PI / 180, fj[1], fj[2] * Math.PI / 180) }, uSunA: { value: Math.atan2(Math.sin(P.sun[0] * Math.PI / 180), -Math.cos(P.sun[0] * Math.PI / 180)) }, uMist: { value: L.mist ?? .6 } }, U),
    vertexShader: 'varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: NOISE + `uniform vec3 uCol, uHaze, uHor, uSunC, uFj; uniform float uMix, uH, uAmp, uF, uSeed, uSnow, uSunA, uMist; varying vec3 vL;
      float ridgeH(float a){ float u = a * uF; float h = fbm(vec2(u, uSeed)) * .75 + abs(vn(vec2(u * 2.7, uSeed + 3.)) - .5) * .5; h = uH * (.35 + h * uAmp);
        float da = abs(atan(sin(a - uFj.x), cos(a - uFj.x))); if (uFj.y > 0.) { float fh = uFj.y * (1. - pow(da / uFj.z, .85)); fh = min(fh, uFj.y * .93); h = max(h, fh); } return h; }
      void main(){ float a = atan(vL.x, -vL.z), y = vL.y; float h = ridgeH(a); if (y > h) discard;
        float e = .004; float sl = (ridgeH(a + e) - ridgeH(a - e)) / (2. * e) / uH; float lit = clamp(.5 + sl * .9 * sin(a - uSunA + 1.57), 0., 1.);
        vec3 c = uCol * (.78 + .42 * lit); float top = smoothstep(h - uH * .05, h, y); c = mix(c, c * 1.12 + uSunC * .08, top * .5);
        // nieve en lo alto (con canaletas); en el Fuji, el gorro blanco
        float da = abs(atan(sin(a - uFj.x), cos(a - uFj.x))); float isF = uFj.y > 0. ? smoothstep(uFj.z * 1.05, uFj.z * .8, da) : 0.;
        float sline = mix(uH * (.35 + uAmp * uSnow), uFj.y * .66, isF) + (vn(vec2(a * mix(260., 70., isF), 1.)) - .5) * mix(uH * .18, uFj.y * .1, isF);
        float sn = smoothstep(sline - uH * .02, sline + uH * .02, y) * step(uSnow, 1.1); c = mix(c, mix(vec3(.82, .86, .96), vec3(1.02, 1.0, .98) + uSunC * .1, lit), sn);
        // bruma de valle: abajo se funde con la bruma; y toda la capa según su lejanía
        float mist = (1. - smoothstep(0., h * uMist, y)) * .85; c = mix(c, uHaze, clamp(uMix + mist * (1. - uMix), 0., 1.));
        c = mix(c, uHor, uMix * .25);
        float alpha = smoothstep(h, h - .25, y); gl_FragColor = vec4(c, alpha); ${OUT} }` }));
  m.position.y = L.y || 0; m.renderOrder = -14 + k; m.frustumCulled = false; return m; };

// ---------- nubes pintadas con volumen ----------
const cloudCanvas = (pal, W = 256, H = 160) => cv(W, H, (g) => { const blobs = [];
  for (let k = 0; k < 30; k++) { const u = Math.random(), x = W / 2 + (Math.random() - .5) * W * .64 * (1 - u * .3), y = H * .62 - Math.pow(Math.random(), .8) * H * .34, r = rnd(.1, .2) * W * (1 - Math.abs(x - W / 2) / W);
    if (y + r * .55 > H * .8) continue; blobs.push([x, y, r]); }
  blobs.forEach(([x, y, r]) => { const gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-atop'; const vg = g.createLinearGradient(0, H * .2, 0, H * .8); vg.addColorStop(0, pal[0]); vg.addColorStop(.55, pal[1]); vg.addColorStop(1, pal[2]); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  blobs.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { const sh = g.createRadialGradient(x + r * .25, y + r * .35, r * .1, x, y, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, pal[4]); g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const hl = g.createRadialGradient(x - r * .3, y - r * .4, 0, x - r * .3, y - r * .4, r * .8); hl.addColorStop(0, pal[3]); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over'; });
const cloudPal = (P) => { const s = hx(P.sunC), m = hx(P.mid), h = hx(P.hor);
  if (P.moon) return [shadeHex(P.mid, .25), shadeHex(P.mid, .12), shadeHex(P.zen, .05), 'rgba(220,230,255,.5)', 'rgba(0,0,20,.35)'];
  return ['#ffffff', shadeHex(P.hor, .04), shadeHex(P.hor, -.04), 'rgba(255,248,235,.95)', 'rgba(90,100,150,.07)']; };

// ---------- árboles pintados (sprites) ----------
const TREEPAL = {
  sakura: { leaf: ['#ffd6e6', '#ffb8d2', '#f593b8', '#e07aa2'], trunk: '#4a2f2a', shape: 'round' },
  momiji: { leaf: ['#ff9a5a', '#e8502a', '#c42a1a', '#7a1a14'], trunk: '#4a2f24', shape: 'round' },
  ginkgo: { leaf: ['#fff2a0', '#ffd84a', '#f0b42a', '#c98a1a'], trunk: '#5a3d2a', shape: 'tall' },
  pino:   { leaf: ['#7fb06a', '#4f8a4a', '#2f6a3a', '#1f4a2e'], trunk: '#5a3d2a', shape: 'pine' },
  cedro:  { leaf: ['#6aa070', '#3f7a52', '#2a5a40', '#173a2a'], trunk: '#4a3020', shape: 'cedar' },
  bambu:  { leaf: ['#d8f0a0', '#9ccc6a', '#5f9a48', '#3a6a34'], trunk: '#7aa04a', shape: 'bamboo' },
  nevado: { leaf: ['#ffffff', '#e8eef8', '#9fb4c8', '#3f5a52'], trunk: '#4a3a30', shape: 'cedar', snow: 1 },
  verde:  { leaf: ['#c8ec8a', '#8cc46a', '#4f9a4a', '#2f6a3a'], trunk: '#5a3d2a', shape: 'round' },
};
const treeCanvas = (kind, side = 1) => { const p = TREEPAL[kind] || TREEPAL.verde, W = 256, H = 320;
  return cv(W, H, (g) => { const L = p.leaf, lx = side < 0 ? -1 : 1, blob = (x, y, r, k) => { const gr = g.createRadialGradient(x - lx * r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, L[0]); gr.addColorStop(.45, L[1]); gr.addColorStop(.85, L[2]); gr.addColorStop(1, L[3]); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      for (let q = 0; q < 6; q++) { const a = rnd(0, 6.28), d = rnd(.2, .9) * r; g.fillStyle = q % 2 ? L[0] + 'aa' : L[2] + '66'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r * rnd(.08, .16), 0, 7); g.fill(); } };
    const trunk = (x0, y0, x1, y1, w) => { g.strokeStyle = p.trunk; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + rnd(-14, 14), (y0 + y1) / 2, x1, y1); g.stroke(); };
    g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(W / 2, H - 10, 70, 10, 0, 0, 7); g.fill(); g.restore();
    // copa en racimos: cada racimo con sombra abajo, luz del lado del sol y florecitas sueltas en la orilla
    const clump = (cx, cy, R) => { for (let q = 0; q < 14; q++) { const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * R * .75; g.fillStyle = L[3]; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7 + R * .12, R * rnd(.25, .4), 0, 7); g.fill(); }
      for (let q = 0; q < 18; q++) { const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * R * .7; g.fillStyle = L[2]; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .65, R * rnd(.2, .34), 0, 7); g.fill(); }
      for (let q = 0; q < 16; q++) { const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * R * .55; g.fillStyle = L[1]; g.beginPath(); g.arc(cx + Math.cos(a) * d - lx * R * .18, cy + Math.sin(a) * d * .6 - R * .2, R * rnd(.14, .26), 0, 7); g.fill(); }
      for (let q = 0; q < 12; q++) { const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * R * .4; g.fillStyle = L[0]; g.beginPath(); g.arc(cx + Math.cos(a) * d - lx * R * .3, cy + Math.sin(a) * d * .5 - R * .35, R * rnd(.08, .16), 0, 7); g.fill(); }
      for (let q = 0; q < 26; q++) { const a = rnd(0, 6.28), d = R * rnd(.75, 1.05); g.fillStyle = pick(L.slice(0, 3)); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7, rnd(1.5, 3.5), 0, 7); g.fill(); } };
    if (p.shape === 'round') { trunk(W / 2, H - 6, W / 2 + rnd(-10, 10), H * .45, 16); trunk(W / 2, H * .62, W / 2 - 55, H * .4, 9); trunk(W / 2, H * .6, W / 2 + 60, H * .38, 9); trunk(W / 2, H * .5, W / 2 + 5, H * .25, 8);
      const cl = [[W / 2 - 62, H * .38, 40], [W / 2 + 64, H * .36, 42], [W / 2, H * .22, 50], [W / 2 - 25, H * .42, 38], [W / 2 + 28, H * .44, 36], [W / 2 - 80, H * .5, 26], [W / 2 + 85, H * .48, 26]];
      cl.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => clump(x + rnd(-6, 6), y + rnd(-5, 5), r)); }
    else if (p.shape === 'tall') { trunk(W / 2, H - 6, W / 2, H * .15, 14); const bl = []; for (let k = 0; k < 9; k++) { const yy = .14 + k * .065, w = 14 + k * 9; bl.push([W / 2 + rnd(-w, w) * .6, H * yy, 22 + k * 3]); } bl.forEach(b => clump(...b)); }
    else if (p.shape === 'pine') { trunk(W / 2, H - 6, W / 2 + 30 * lx, H * .55, 14); trunk(W / 2 + 30 * lx, H * .55, W / 2 - 20 * lx, H * .25, 10); trunk(W / 2 + 10 * lx, H * .5, W / 2 + 85 * lx, H * .42, 7); trunk(W / 2 - 5 * lx, H * .4, W / 2 - 80 * lx, H * .34, 7);
      [[W / 2 - 20 * lx, H * .18, 52], [W / 2 + 85 * lx, H * .37, 44], [W / 2 - 80 * lx, H * .29, 46], [W / 2 + 10 * lx, H * .3, 40]].forEach(([x, y, r]) => { for (let q = 0; q < 5; q++) { const ex = x + rnd(-r * .6, r * .6), ey = y + rnd(-6, 6); g.save(); g.translate(ex, ey); g.scale(1, .42); blob(0, 0, r * rnd(.5, .75)); g.restore(); } }); }
    else if (p.shape === 'cedar') { trunk(W / 2, H - 6, W / 2, H * .08, 12); for (let k = 0; k < 12; k++) { const yy = .08 + k * .062, w = 12 + k * 7.5; [-1, 1].forEach(sd => { g.save(); g.translate(W / 2 + sd * w * .35, H * yy + 12); g.rotate(sd * .35); g.scale(1, .5); clump(0, 0, w * .55); g.restore(); }); }
      if (p.snow) for (let k = 0; k < 9; k++) { const yy = .1 + k * .075, w = 16 + k * 9; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W / 2 + rnd(-6, 6), H * yy + 4, w * .8, 7, 0, 0, 7); g.fill(); } }
    else if (p.shape === 'bamboo') { for (let k = 0; k < 7; k++) { const x = W / 2 + (k - 3) * 22 + rnd(-6, 6), lean = rnd(-14, 14); g.strokeStyle = k % 2 ? '#8ab452' : '#6f9a3e'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + lean * .5, H * .5, x + lean, 10); g.stroke();
        g.strokeStyle = '#4f7a2e'; g.lineWidth = 3; for (let y = H - 30; y > 20; y -= 34) { g.beginPath(); g.moveTo(x - 5 + lean * (1 - y / H), y); g.lineTo(x + 5 + lean * (1 - y / H), y); g.stroke(); } }
      for (let k = 0; k < 50; k++) { const x = rnd(20, W - 20), y = rnd(10, H * .65); g.fillStyle = pick(L.slice(1)); g.save(); g.translate(x, y); g.rotate(rnd(-1, 1)); g.beginPath(); g.ellipse(0, 0, 16, 4, 0, 0, 7); g.fill(); g.restore(); } }
  }); };

// ---------- texturas de suelo ----------
const groundCanvas = (kind, base) => cv(512, 512, (g, W, H) => { const b = hx(base); g.fillStyle = b; g.fillRect(0, 0, W, H);
  const dots = (n, cols, r0, r1, a = 1) => { for (let k = 0; k < n; k++) { g.globalAlpha = a * rnd(.4, 1); g.fillStyle = pick(cols); g.beginPath(); g.arc(rnd(0, W), rnd(0, H), rnd(r0, r1), 0, 7); g.fill(); } g.globalAlpha = 1; };
  if (kind === 'musgo') { dots(900, [shadeHex(base, .08), shadeHex(base, -.08), shadeHex(base, .14)], 3, 14, .35); for (let k = 0; k < 2500; k++) { g.strokeStyle = pick([shadeHex(base, .18), shadeHex(base, -.12)]); g.globalAlpha = .5; g.lineWidth = 1.2; const x = rnd(0, W), y = rnd(0, H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - rnd(4, 9)); g.stroke(); } g.globalAlpha = 1; }
  else if (kind === 'grava') { dots(5000, [shadeHex(base, .06), shadeHex(base, -.07), '#ffffff'], .6, 1.8, .7); g.strokeStyle = shadeHex(base, -.1); g.globalAlpha = .55; g.lineWidth = 2.5; for (let y = 6; y < H; y += 16) { g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x / W * Math.PI * 4) * 3); g.stroke(); } g.globalAlpha = 1; }
  else if (kind === 'losas') { const s = 128; for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { const ox = x * s + (y % 2) * s / 2; g.fillStyle = shadeHex(base, rnd(-.05, .05)); g.fillRect(ox + 3, y * s + 3, s - 6, s - 6); g.strokeStyle = shadeHex(base, -.18); g.lineWidth = 5; g.strokeRect(ox + 2, y * s + 2, s - 4, s - 4); }
    dots(1400, [shadeHex(base, .08), shadeHex(base, -.08)], .6, 2.2, .5); for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(80,120,60,.35)'; g.beginPath(); g.arc(rnd(0, W), (ri(4) + 1) * s + rnd(-4, 4), rnd(3, 8), 0, 7); g.fill(); } }
  else if (kind === 'nieve') { dots(1600, ['#ffffff', '#e6eef8', '#d4e0f0'], 2, 12, .5); dots(300, ['#ffffff'], .5, 1.2, 1); }
  else if (kind === 'tierra') { dots(2500, [shadeHex(base, .08), shadeHex(base, -.1), shadeHex(base, .15)], .8, 3, .6); dots(120, [shadeHex(base, -.2)], 2, 5, .5); }
});
const groundMesh = (P, kind, base, size, rep) => { const TH = T(), t = tex(groundCanvas(kind, base), 1); t.repeat.set(rep, rep);
  const g = new TH.PlaneGeometry(size, size, 48, 48), p = g.attributes.position, c = []; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), n = Math.sin(x * .07 + Math.sin(y * .05) * 2) * .5 + Math.sin(y * .09 + x * .03) * .5, v = .9 + n * .1; c.push(v, v, v * (kind === 'musgo' ? .96 : 1)); }
  g.setAttribute('color', new TH.Float32BufferAttribute(c, 3)); const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .96 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };

// ---------- partículas que caen o flotan (una sola llamada de dibujo) ----------
const PART = { petalos: { c: ['#ffd0e2', '#ffb0cc', '#ffffff'], fall: .7, sway: 1.2, sz: .22, shape: 'petal' }, momiji: { c: ['#ff6a2a', '#e8341a', '#ffb02a'], fall: .9, sway: 1.4, sz: .3, shape: 'leaf' },
  ginkgo: { c: ['#ffd84a', '#ffe98a', '#f0b42a'], fall: .8, sway: 1.3, sz: .26, shape: 'fan' }, nieve: { c: ['#ffffff', '#eef4ff'], fall: .9, sway: .6, sz: .16, shape: 'dot' },
  luciernagas: { c: ['#e8ff8a', '#b8ff6a'], fall: -.05, sway: .8, sz: .2, shape: 'glow', add: 1 }, brasas: { c: ['#ffb04a', '#ff7a2a', '#ffe08a'], fall: -.6, sway: .5, sz: .12, shape: 'glow', add: 1 },
  polvo: { c: ['#fff6d0', '#ffffff'], fall: -.03, sway: .4, sz: .08, shape: 'glow', add: 1 } };
const partTex = (shape) => tex(cv(64, 64, (g) => { if (shape === 'glow' || shape === 'dot') { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(shape === 'dot' ? .5 : .2, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return; }
  g.fillStyle = '#fff'; g.translate(32, 32); if (shape === 'petal') { g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(22, -18, 18, 16, 0, 26); g.bezierCurveTo(-18, 16, -22, -18, 0, -26); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-6, -27); g.lineTo(0, -18); g.lineTo(6, -27); g.fill(); }
  else if (shape === 'leaf') { g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .62, r = k === 2 ? 28 : 22; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + .31) * 9, Math.sin(a + .31) * 9); } g.lineTo(0, 20); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(0, 24); g.lineTo(-24, -10); g.quadraticCurveTo(0, -30, 24, -10); g.closePath(); g.fill(); } }));
const particles = (P, U, kind, o = {}) => { const TH = T(), D = PART[kind], N = Math.round((o.n || 160) * (LOW() ? .6 : 1)), box = o.box || [40, 14, 30], ce = o.at || [0, 0, 0];
  const pos = [], sd = [], cl = []; for (let k = 0; k < N; k++) { pos.push(Math.random(), Math.random(), Math.random()); sd.push(Math.random(), Math.random(), rnd(.7, 1.3)); const c = C3(pick(D.c)); cl.push(c.r, c.g, c.b); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('sd', new TH.Float32BufferAttribute(sd, 3)); g.setAttribute('cl', new TH.Float32BufferAttribute(cl, 3));
  const m = new TH.Points(g, new TH.ShaderMaterial({ transparent: true, depthWrite: false, blending: D.add ? TH.AdditiveBlending : TH.NormalBlending,
    uniforms: Object.assign({ uMap: { value: partTex(D.shape) }, uBox: { value: new TH.Vector3(...box) }, uC: { value: new TH.Vector3(...ce) }, uFall: { value: D.fall }, uSway: { value: D.sway }, uSz: { value: D.sz * (o.size || 1) * 900 }, uAdd: { value: D.add ? 1 : 0 } }, U),
    vertexShader: `attribute vec3 sd, cl; uniform vec3 uBox, uC; uniform float uT, uFall, uSway, uSz; varying vec3 vC; varying float vA, vR;
      void main(){ vec3 p = position; float t = uT * sd.z; p.y = fract(p.y - t * uFall / uBox.y); p.x = fract(p.x + sin(t * .7 + sd.x * 30.) * uSway / uBox.x * .5 + t * .02);
        p.z = fract(p.z + cos(t * .5 + sd.y * 20.) * uSway / uBox.z * .4); vec3 w = uC + (p - vec3(.5, 0., .5)) * uBox; vec4 mv = modelViewMatrix * vec4(w, 1.);
        vC = cl; vR = t * 2. + sd.x * 6.28; vA = smoothstep(0., .08, p.y) * smoothstep(1., .9, p.y) * (.75 + .25 * sin(t * 3. + sd.y * 9.));
        gl_PointSize = uSz * sd.z / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uAdd; varying vec3 vC; varying float vA, vR;
      void main(){ vec2 q = gl_PointCoord - .5; float c = cos(vR), s = sin(vR); q = mat2(c, -s, s, c) * q * vec2(1., 1.35) + .5; vec4 t = texture2D(uMap, q); if (t.a < .02) discard;
        vec3 col = vC * mix(.85 + .3 * q.y, 1.6, uAdd); gl_FragColor = vec4(col * (uAdd > .5 ? t.a * vA : 1.), uAdd > .5 ? 1. : t.a * vA); }` }));
  m.frustumCulled = false; m.renderOrder = 5; return m; };

// ---------- grullas que cruzan el cielo ----------
const flock = (P, U, o = {}) => { const TH = T(), g = new TH.Group(), col = P.moon ? 0x10142a : 0x2a2430, mat = new TH.MeshBasicMaterial({ color: col, side: TH.DoubleSide, fog: false, transparent: true, opacity: .85 });
  const wing = new TH.BufferGeometry(); wing.setAttribute('position', new TH.Float32BufferAttribute([0, 0, -.25, 0, 0, .3, 1.5, .05, .05], 3)); wing.computeVertexNormals();
  const body = new TH.CylinderGeometry(.06, .1, 1.1, 5); body.rotateX(Math.PI / 2);
  const B = []; const n = o.n || 7; for (let k = 0; k < n; k++) { const b = new TH.Group(), wl = new TH.Mesh(wing, mat), wr = new TH.Mesh(wing, mat); wr.scale.x = -1; b.add(wl, wr, new TH.Mesh(body, mat));
    const row = Math.ceil(k / 2), side = k % 2 ? 1 : -1; b.position.set(side * row * 2.2, -row * .4, row * 1.8 * (k ? 1 : 0)); b.userData = { wl, wr, ph: rnd(0, 6) }; g.add(b); B.push(b); }
  g.scale.setScalar(o.s || 2.2); const ang = o.a ?? rnd(-.6, .6), R = o.r || 150, H = o.h || 45; let x = -1;
  g.userData.upd = (t, dt) => { x += dt * (o.v || .018); if (x > 1) x = -1; const a = ang + x * 1.1; const c0 = g.userData.at || [0, 0]; g.position.set(c0[0] + Math.sin(a) * R, H + Math.sin(t * .3) * 2, c0[1] - Math.cos(a) * R); g.rotation.y = -a + Math.PI / 2 * (o.dir || -1);
    B.forEach(b => { const f = Math.sin(t * 5 + b.userData.ph) * .55; b.userData.wl.rotation.z = f; b.userData.wr.rotation.z = -f; }); };
  return g; };

// ---------- lago / río que refleja el cielo ----------
const waterMesh = (P, U, w, d, o = {}) => { const TH = T(), sunA = P.sun[0] * Math.PI / 180;
  const m = new TH.Mesh(new TH.PlaneGeometry(w, d, 1, 1), new TH.ShaderMaterial({ fog: false, transparent: !!o.edge,
    uniforms: Object.assign({ uDeep: { value: v3(o.deep || shadeHex(P.zen, -.05)) }, uSky: { value: v3(P.hor) }, uMid: { value: v3(P.mid) }, uSunC: { value: v3(P.sunC) }, uHaze: { value: v3(P.haze) },
      uSun: { value: new TH.Vector3(Math.sin(sunA), Math.max(.05, Math.sin(P.sun[1] * Math.PI / 180)), -Math.cos(sunA)).normalize() }, uEdge: { value: o.edge || 0 }, uSize: { value: new TH.Vector2(w, d) }, uGlit: { value: o.glit ?? 1 }, uLights: { value: o.lights || 0 } }, U),
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: NOISE + `uniform vec3 uDeep, uSky, uMid, uSunC, uHaze, uSun; uniform float uT, uEdge, uGlit, uLights; uniform vec2 uSize; varying vec3 vW; varying vec2 vU;
      void main(){ vec2 p = vW.xz * .35; float e = .08; float h = fbm(p + vec2(uT * .15, uT * .1)) + fbm(p * 2.3 - vec2(uT * .2, 0.)) * .5;
        float hx = fbm(p + vec2(e, 0.) + vec2(uT * .15, uT * .1)) - fbm(p + vec2(uT * .15, uT * .1)); float hz = fbm(p + vec2(0., e) + vec2(uT * .15, uT * .1)) - fbm(p + vec2(uT * .15, uT * .1));
        vec3 n = normalize(vec3(-hx * 3., 1., -hz * 3.)); vec3 V = normalize(vW - cameraPosition); vec3 R = reflect(V, n); float fr = pow(1. - max(dot(-V, n), 0.), 3.) * .85 + .15;
        vec3 sky = mix(uSky, uMid, smoothstep(.0, .5, R.y)); vec3 c = mix(uDeep, sky, fr); float sp = pow(max(dot(R, uSun), 0.), 180.) * 4. + pow(max(dot(R, uSun), 0.), 20.) * .35;
        float gl = step(.985, vn(vW.xz * 6. + uT * .7)) * pow(max(dot(normalize(vec3(R.x, 0., R.z)), normalize(vec3(uSun.x, 0., uSun.z))), 0.), 8.) * uGlit; c += uSunC * (sp + gl * 1.5);
        if (uLights > 0.) { float l = vn(vec2(vW.x * .8, floor(vW.z * 3.) + uT * .5)); c += vec3(1., .55, .25) * smoothstep(.7, 1., l) * uLights * fr; }
        float dd = length(vW.xz - cameraPosition.xz); c = mix(c, uHaze, smoothstep(40., 200., dd) * .8);
        float a = 1.; if (uEdge > 0.) { vec2 q = abs(vU - .5) * 2.; a = 1. - smoothstep(1. - uEdge, 1., max(q.x, q.y)); }
        gl_FragColor = vec4(c, a); ${OUT} }` }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1; return m; };

// ---------- farolito con brillo (para atardeceres y noches) ----------
const glowLamp = (st, col = 0xffb050, s = 1) => { const TH = T(), sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .85 })); sp.scale.setScalar(s); return sp; };

// =============== armar el paisaje ===============
const on = () => localStorage.kFzPais2 !== '0';
const dress = (st, sc, preset, o = {}) => { const TH = T(), P = Object.assign({}, PRE[preset] || PRE.dia, o.tune || {}), U = { uT: { value: rnd(0, 50) } }, ups = [];
  const V = { P, U, sc, st, ups, on: on() }; if (!V.on) { V.trees = V.lake = V.add = V.lamps = V.parts = V.ground = V.flock = V.clouds = V.belt = () => null; return V; }
  sc.background = C3(P.haze); sc.fog = new TH.Fog(P.haze, o.fogN ?? 60, o.fogF ?? 230);
  sc.children.forEach(c => { if (c.isHemisphereLight) { c.color.set(P.hemi[0]); c.groundColor.set(P.hemi[1]); c.intensity = P.hemi[2]; } if (c.isDirectionalLight) { c.color.set(P.dir[0]); c.intensity = P.dir[1]; } });
  // quita el cielo y bosque automáticos si quedaron
  sc.children.filter(c => c.name === 'fzDressSky').forEach(c => sc.remove(c));
  const sky = skyMesh(P, U); sc.add(sky); const sun = sky.userData.sun;
  let rays = null; if (P.rays && !o.noRays) { rays = raysMesh(P, U, sun); sc.add(rays); }
  // cordilleras
  const R = o.ridges || [{ r: 300, h: 70, amp: .9, f: 2.2, mix: .8, mist: .4 }, { r: 255, h: 44, amp: 1, f: 3.2, mix: .58, fuji: o.fuji }, { r: 205, h: 28, amp: 1.1, f: 4.5, mix: .36 }, { r: 160, h: 15, amp: 1.1, f: 7, mix: .14, snow: 2, col: o.near || shadeHex(P.mt, -.06) }];
  const at = o.at || [0, 0]; if (o.ridges !== false) R.forEach((L, k) => { if (o.rh && !o.ridges) L.h *= o.rh; const m = ridgeMesh(P, U, L, k); m.position.x = at[0]; m.position.z = at[1]; sc.add(m); });
  // nubes con volumen y grullas
  V.clouds = (n = 7, o2 = {}) => { const ts = [0, 1, 2].map(() => tex(cloudCanvas(cloudPal(P)))); for (let k = 0; k < n; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: ts[k % 3], transparent: true, depthWrite: false, fog: false, opacity: o2.op || .95 })),
      a = (o2.a0 ?? -1.2) + (o2.span ?? 2.4) * (k + Math.random() * .6) / n, r = rnd(o2.r0 || 220, o2.r1 || 280), w = rnd(40, 90) * (o2.s || 1); s.position.set(at[0] + Math.sin(a) * r, (o2.y ?? 30) + rnd(-8, 14), at[1] - Math.cos(a) * r); s.scale.set(w, w * .6, 1); s.renderOrder = -13; sc.add(s);
      const v = rnd(.4, 1) * (Math.random() < .5 ? -1 : 1) * .004; ups.push((t, dt) => { const aa = Math.atan2(s.position.x - at[0], -(s.position.z - at[1])) + v * dt; s.position.x = at[0] + Math.sin(aa) * r; s.position.z = at[1] - Math.cos(aa) * r; }); } };
  V.flock = (o2) => { const f = flock(P, U, o2); f.userData.at = at;
    // Colocar la bandada antes de que el renderer calcule las matrices del primer cuadro.
    // El cielo actualiza las posiciones siguientes en onBeforeRender.
    f.userData.upd(U.uT.value, 0);
    sc.add(f); ups.push(f.userData.upd); return f; };
  V.parts = (kind, o2 = {}) => { const m = particles(P, U, kind, o2); sc.add(m); return m; };
  V.lake = (w, d, x, y, z, o2 = {}) => { const m = waterMesh(P, U, w, d, o2); m.position.set(x, y, z); sc.add(m); return m; };
  V.ground = (kind, base, size = 260, rep = 40, y = -.02) => { const m = groundMesh(P, kind, base, size, rep); m.position.y = y; sc.add(m); return m; };
  // parche de suelo (rectángulo con orilla suave): p. ej. grava rastrillada bajo los jugadores sobre el musgo
  V.patch = (kind, base, w, d, x, z, rep = 8, y = .005) => { const t = tex(groundCanvas(kind, base), 1); t.repeat.set(rep * w / Math.max(w, d), rep * d / Math.max(w, d)); const a = tex(cv(128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 128, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.filter = 'blur(5px)'; g.fillRect(10, 10, 108, 108); }));
    const m = new TH.Mesh(new TH.PlaneGeometry(w, d), new TH.MeshStandardMaterial({ map: t, alphaMap: a, transparent: true, roughness: .95, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = -2; sc.add(m); return m; };
  // camino de losas
  V.path = (x, z0, z1, w = 2.2, col = 0xb9b2a6) => { const TH2 = TH, out = new TH2.Group(), mat = new TH2.MeshStandardMaterial({ color: col, roughness: .9 }); for (let z = z0; z > z1; z -= 1.25) { const s = new TH2.Mesh(new TH2.BoxGeometry(w * rnd(.85, 1), .12, 1.05), mat); s.position.set(x + rnd(-.08, .08), .03, z); s.rotation.y = rnd(-.04, .04); s.receiveShadow = true; out.add(s); } sc.add(out); return out; };
  // árboles pintados en hileras. pts: [[x, z, escala, tipo]] o belt({ kinds, n, x0, x1, z0, z1, s0, s1 })
  const TT = {}; const ttex = (k, side) => { const id = k + side; return TT[id] || (TT[id] = tex(treeCanvas(k, side))); };
  V.tree = (kind, x, z, s = 4, y = 0) => { const side = (P.sun[0] < 0 ? -1 : 1), sp = new TH.Sprite(new TH.SpriteMaterial({ map: ttex(kind, side), transparent: true, alphaTest: .25 })); sp.center.set(.5, .02); sp.position.set(x, y, z); sp.scale.set(s * .8, s, 1); sc.add(sp); return sp; };
  // belt con x0/x1 fijos, o sin ellos: se reparte a lo ancho de lo que ve la cámara (se arma en el primer cuadro, ya con la cámara puesta)
  const pend = []; V.belt = (o2) => { pend.push(o2); };
  const doBelt = (o2) => { const cam = st.cam, ct = st.camT, ca = st.camAt, fv = Math.tan((cam.fov || 45) * Math.PI / 360) * (cam.aspect || 1.4);
    for (let k = 0; k < o2.n; k++) { const z = rnd(o2.z0, o2.z1); let x; if (o2.x0 != null) x = rnd(o2.x0, o2.x1); else { const d = Math.max(4, Math.hypot(ct.z - z, ct.y)), hw = d * fv * (o2.wide || 1.08); x = ca.x + (k / o2.n * 2 - 1 + rnd(-.04, .04) * 2) * hw; }
      if (o2.skip && o2.skip(x, z)) continue; V.tree(pick(o2.kinds), x, z, rnd(o2.s0 || 4, o2.s1 || 6.5), o2.y || 0); } };
  V.lamps = (pts, o2 = {}) => { const FX2 = G.FZ_FX2, out = []; pts.forEach(([x, y, z]) => { const g = new TH.Group(); g.position.set(x, y, z); if (FX2 && !o2.glowOnly) { const l = FX2.chochin(o2.r || .28, o2.col || 0xd42a1e); g.add(l); l.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.emissive = C3(o2.col || 0xd42a1e); m.material.emissiveIntensity = P.moon || preset === 'ocaso' ? .9 : .35; } }); }
      const gl = glowLamp(st, o2.glow || 0xffa040, (o2.r || .28) * 7); g.add(gl); sc.add(g); const ph = rnd(0, 6); ups.push((t) => { gl.material.opacity = .65 + Math.sin(t * 2.3 + ph) * .08 + Math.sin(t * 7.1 + ph) * .04; }); out.push(g); }); return out; };
  // cuerda con faroles colgados entre dos puntos (festival)
  V.lampLine = (x0, x1, y, z, n = 8, o2 = {}) => { const pts = [], sag = o2.sag ?? .6; for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push(new TH.Vector3(x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * sag, z)); }
    const rm = new TH.MeshStandardMaterial({ color: 0x3a2a20, roughness: .9 }); for (let k = 0; k < 24; k++) { const a = pts[k], b = pts[k + 1], L = a.distanceTo(b), c = new TH.Mesh(new TH.CylinderGeometry(.025, .025, L, 4), rm); c.position.copy(a).add(b).multiplyScalar(.5); c.lookAt(b); c.rotateX(Math.PI / 2); sc.add(c); }
    const L = []; for (let k = 0; k < n; k++) { const u = (k + .5) / n; L.push([x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * sag - (o2.r || .26) * 1.4, z]); } return V.lamps(L, o2); };
  // ciudad de noche: edificios con ventanas encendidas y letreros verticales de neón (kanji), para Pachinko
  V.city = (o2 = {}) => { const KJ = ['夜', '祭', '福', '猫', '光', '星', '花', '夢', '金', '玉', '龍', '桜'], NEON = ['#ff4fa0', '#4fd8ff', '#ffe14a', '#8a5cff', '#3dff9a', '#ff7a3a'];
    const winT = tex(cv(128, 256, (g, W, H) => { g.fillStyle = '#120a22'; g.fillRect(0, 0, W, H); for (let y = 6; y < H - 6; y += 14) for (let x = 6; x < W - 6; x += 12) { const on = Math.random() < .55; g.fillStyle = on ? pick(['#ffd88a', '#ffe9b8', '#9fd8ff', '#ffb070']) : '#1e1434'; g.globalAlpha = on ? rnd(.6, 1) : 1; g.fillRect(x, y, 7, 9); } g.globalAlpha = 1; }));
    const out = new TH.Group(); const n = o2.n || 26, z0 = o2.z || -40, span = o2.span || 120;
    for (let k = 0; k < n; k++) { const w = rnd(5, 10), h = rnd(10, 34), d = rnd(5, 9), x = -span / 2 + (k + rnd(0, .6)) * span / n, z = z0 - rnd(0, 18);
      const t = winT.clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 16); t.wrapS = t.wrapT = TH.RepeatWrapping;
      const b = new TH.Mesh(new TH.BoxGeometry(w, h, d), new TH.MeshStandardMaterial({ color: 0x241a3a, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .9, roughness: .8 })); b.position.set(x, h / 2, z); out.add(b);
      if (Math.random() < .75) { const c = pick(NEON), txt = [pick(KJ), pick(KJ), pick(KJ)], sh = tex(cv(64, 220, (g, W, H) => { g.fillStyle = '#0a0612'; g.fillRect(0, 0, W, H); g.strokeStyle = c; g.lineWidth = 5; g.shadowColor = c; g.shadowBlur = 14; g.strokeRect(5, 5, W - 10, H - 10); g.fillStyle = '#fff'; g.font = '900 46px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; txt.forEach((q, i) => g.fillText(q, W / 2, 42 + i * 68)); }));
        const sg = new TH.Mesh(new TH.PlaneGeometry(1.8, 6.2), new TH.MeshBasicMaterial({ map: sh, toneMapped: false })); sg.position.set(x + rnd(-w / 3, w / 3), Math.min(h - 4, rnd(7, 14)), z + d / 2 + .3); out.add(sg);
        const gl = glowLamp(st, C3(c).getHex(), 7); gl.position.copy(sg.position); gl.material.opacity = .35; out.add(gl); const ph = rnd(0, 6); ups.push((tt) => { gl.material.opacity = .28 + .1 * Math.sin(tt * 3 + ph); }); } }
    sc.add(out); return out; };
  V.add = (o3, x, y, z, s = 1, ry = 0) => { o3.position.set(x, y, z); o3.scale.setScalar(s); o3.rotation.y = ry; sc.add(o3); return o3; };
  // animación: todo corre mientras se dibuja el cielo
  let last = performance.now(); sky.onBeforeRender = (r, s, cam) => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; U.uT.value += dt; sky.position.copy(cam.position);
    if (rays) { rays.position.copy(cam.position).addScaledVector(sun, 250); rays.lookAt(cam.position); const sz = 260; rays.scale.set(sz, sz, 1); }
    if (pend.length) pend.splice(0).forEach(doBelt); for (const f of ups) f(U.uT.value, dt); };
  if (o.parts) [].concat(o.parts).forEach(p => V.parts(...[].concat(p)));
  if (o.clouds !== 0) V.clouds(o.clouds || 7, o.cloudO || {});
  G.FZ_PAIS2.last = V; return V; };

// esconde el piso plano viejo (F.floor) para poner el nuevo con textura
const hideFloors = (sc, minSize = 50) => { sc.children.forEach(c => { if (c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry' && Math.abs(c.rotation.x + Math.PI / 2) < .01 && Math.abs(c.position.y) < .05 && (c.geometry.parameters.width || 0) >= minSize) c.visible = false; }); };

G.FZ_PAIS2 = { dress, PRE, hideFloors, treeCanvas, on };
})();
