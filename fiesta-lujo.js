// Kotodama: escenarios «de lujo» para los duelos y juegos de premio de la Fiesta (pedido de Mario, 2026-12-17:
// «escenarios deslumbrantes, ambientados en Japón, detalles premium, nada de emojis», al nivel de Nube Veloz).
// G.FZ_LUJO.world(st, sc, 'preset', opt) pone: cielo pintado por sombreador (degradado, sol/luna con halo, nubes con
// luz, estrellas), cordilleras en capas con perspectiva aérea (estilo ukiyo-e) y Fuji, bancos de nubes pintadas,
// niebla del color del horizonte, suelo con textura procedural (pasto/arena/piedra/nieve) que se funde con el horizonte,
// luces del momento del día y partículas (pétalos, hojas de arce, nieve, luciérnagas, chispas de luz).
// Además piezas para cada juego: koinobori, cuerdas de farolitos, fuegos artificiales, pueblo, castillo, bambú, bosques.
// Todo en pocas llamadas de dibujo (pensado para iPad/iPhone). localStorage.kFzLujo = '0' lo apaga.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const L = G.FZ_LUJO = { on: localStorage.kFzLujo !== '0' };
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = T().SRGBColorSpace || 'srgb'; return t; };
const col = (h) => new (T().Color)(h);
// mezcla en sRGB (lo que se ve) y regresa Color
const mixS = (a, b, k) => { const A = col(a), B = col(b); const ca = '#' + A.getHexString(), cb = '#' + B.getHexString(); const pa = parseInt(ca.slice(1), 16), pb = parseInt(cb.slice(1), 16);
  const r = ((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k, g = ((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k, bl = (pa & 255) * (1 - k) + (pb & 255) * k; return col(`rgb(${Math.round(r)},${Math.round(g)},${Math.round(bl)})`); };

const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < OCT; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s / (1. - pow(.5, float(OCT))); }`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// ---------- momentos del día (colores en sRGB) ----------
// sun: [azimut respecto a «atrás» en grados, elevación]; mts: colores de las capas (cerca → lejos); cl: [luz, sombra] de nubes
const P = L.P = {
  haru: { zen: '#3f7fd8', mid: '#94c8f2', hor: '#fde9e6', glow: '#ffe4b8', sunC: '#fff1d0', sun: [28, 32], cov: .42, cl: ['#ffffff', '#c9cde6'], stars: 0,
    mts: ['#6d8fb8', '#93a9cf', '#b8c4e0'], snow: 2, fuji: 1, hemi: ['#eaf4ff', '#8f7a5a', 1.2], dir: ['#fff0d8', 2.3], fog: [30, 240], parts: 'petal', banks: 'lit' },
  natsu: { zen: '#1d6fe6', mid: '#6cb9ff', hor: '#e8f7ff', glow: '#fff7dc', sunC: '#fff6dc', sun: [35, 52], cov: .3, cl: ['#ffffff', '#b9c9e8'], stars: 0,
    mts: ['#5a8494', '#84a6c6', '#adc4e0'], snow: 2, fuji: 1, hemi: ['#e6f4ff', '#6f8a4a', 1.25], dir: ['#fff6e6', 2.4], fog: [30, 240], parts: 'motes', banks: 'tower' },
  yuyake: { zen: '#26306e', mid: '#b4628c', hor: '#ffb070', glow: '#ffd27a', sunC: '#ffc070', sun: [-8, 5], cov: .5, cl: ['#ffd6a8', '#7a4a7a'], stars: .15,
    mts: ['#5a3a6a', '#87577f', '#b27a8a'], snow: 2, fuji: 1, hemi: ['#ffd8c0', '#5a3a4a', 1.05], dir: ['#ffc890', 2.2], fog: [28, 220], parts: 'motes', banks: 'dusk' },
  matsuri: { zen: '#060a22', mid: '#1b2458', hor: '#5a3c74', glow: '#ff9a5a', sunC: '#d8e4ff', sun: [-30, 30], moon: 1, cov: .32, cl: ['#5a6a9a', '#141a38'], stars: 1,
    mts: ['#1b1d3e', '#2a2c58', '#3d3a6e'], snow: 2, fuji: 1, hemi: ['#8f9aff', '#3a2a3a', .9], dir: ['#c8d0ff', 1.2], fog: [26, 200], parts: 'fire', banks: 'night', night: 1 },
  kiri: { zen: '#6f84b4', mid: '#c4c3dc', hor: '#f7e6d6', glow: '#ffd9a8', sunC: '#ffe2b8', sun: [18, 9], cov: .25, cl: ['#fff4ea', '#b8b4cc'], stars: 0,
    mts: ['#5b6a86', '#8390ab', '#aeb4cb'], snow: 1, fuji: 1, hemi: ['#eef0ff', '#7a7a6a', 1.15], dir: ['#ffe6c8', 2.0], fog: [22, 180], parts: 'motes', banks: 'mist', mist: 1 },
  aki: { zen: '#3c76c8', mid: '#a6cbea', hor: '#fbe4c4', glow: '#ffcf8a', sunC: '#ffe0a8', sun: [-25, 22], cov: .38, cl: ['#fff8ee', '#c8b8c8'], stars: 0,
    mts: ['#8a5a4a', '#a67f72', '#bfa8a8'], snow: 2, fuji: 1, hemi: ['#fff0dc', '#8a5a3a', 1.15], dir: ['#ffe2b8', 2.3], fog: [30, 240], parts: 'momiji', banks: 'lit', autumn: 1 },
  yuki: { zen: '#7c98c8', mid: '#c4d2ea', hor: '#f4f3f8', glow: '#fff6ea', sunC: '#fff4e6', sun: [20, 18], cov: .62, cl: ['#ffffff', '#b8c0d8'], stars: 0,
    mts: ['#8c9cbc', '#a8b4cc', '#c6cede'], snow: 0, fuji: 1, hemi: ['#f0f4ff', '#a0a8b8', 1.25], dir: ['#fff8f0', 1.9], fog: [24, 190], parts: 'snow', banks: 'lit', winter: 1 }
};

// ---------- cielo ----------
const skyDome = (pr, U, sunDir, moonDir) => { const TH = T(), oct = LOW() ? 3 : 4;
  const m = new TH.ShaderMaterial({ side: TH.BackSide, depthWrite: false, fog: false, defines: { OCT: oct },
    uniforms: Object.assign({ uZen: { value: col(pr.zen) }, uMid: { value: col(pr.mid) }, uHor: { value: col(pr.hor) }, uGlow: { value: col(pr.glow) }, uSunC: { value: col(pr.sunC) },
      uSun: { value: sunDir }, uMoon: { value: moonDir }, uMoonOn: { value: pr.moon ? 1 : 0 }, uCov: { value: pr.cov }, uCL: { value: col(pr.cl[0]) }, uCS: { value: col(pr.cl[1]) }, uStars: { value: pr.stars || 0 }, uDisc: { value: pr.moon ? 0 : 1 } }, U),
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: NOISE + `uniform vec3 uZen, uMid, uHor, uGlow, uSunC, uSun, uMoon, uCL, uCS; uniform float uT, uCov, uStars, uMoonOn, uDisc; varying vec3 vD;
      float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d, uSun), 0.);
        float az = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-5), normalize(vec3(uSun.x, 0., uSun.z) + 1e-5)), 0.);
        vec3 hor = mix(uHor, uGlow, pow(az, 3.) * .85 * (1. - smoothstep(.0, .5, uSun.y) * .5));
        vec3 c = mix(hor, uMid, smoothstep(0., .3, y)); c = mix(c, uZen, smoothstep(.22, .9, y)); c = mix(c, uHor, smoothstep(0., -.08, y));
        // halo del sol y disco
        c += uSunC * (pow(s, 6.) * .28 + pow(s, 48.) * .5) * (1. - uMoonOn * .6);
        c += uSunC * 2.6 * smoothstep(.9991, .9996, s) * uDisc;
        // nubes con luz del sol (más finas cerca del horizonte)
        vec2 uv = d.xz / (y + .1) * .9 + uT * vec2(.004, .0025);
        float f = fbm(uv * 1.3), cl = smoothstep(1. - uCov, 1. - uCov + .32, f) * smoothstep(0., .16, y);
        float f2 = fbm(uv * 1.3 + normalize(uSun.xz + 1e-5) * .06); float lit = clamp((f - f2) * 5. + .55, 0., 1.);
        vec3 cc = mix(uCS, uCL, lit); cc += uSunC * pow(s, 5.) * (1. - cl) * 1.2 * (1. - uMoonOn); cc = mix(cc, hor, (1. - smoothstep(.0, .35, y)) * .45);
        c = mix(c, cc, cl * .92);
        // estrellas que titilan
        if (uStars > 0.) { vec3 sd = d * 220.; vec3 ip = floor(sd); float h = h31(ip); vec3 fp = fract(sd) - .5; float st = step(.9965, h) * smoothstep(.25, .0, length(fp)) * smoothstep(.02, .3, y) * (1. - cl);
          c += vec3(.9, .95, 1.) * st * uStars * (.55 + .45 * sin(uT * 2.5 + h * 60.)) * 2.; }
        // luna con halo
        if (uMoonOn > .5) { float mm = max(dot(d, uMoon), 0.); c += vec3(.75, .8, 1.) * (pow(mm, 30.) * .25 + pow(mm, 400.) * .5); float disc = smoothstep(.99955, .9997, mm);
          vec3 mc = vec3(1.25, 1.22, 1.1) * (.85 + .15 * vn((d.xy + d.z) * 900.)); c = mix(c, mc, disc); }
        gl_FragColor = vec4(c, 1.); ${OUT} }` });
  const sky = new TH.Mesh(new TH.SphereGeometry(380, 40, 20), m); sky.renderOrder = -20; sky.frustumCulled = false; return sky; };

// ---------- cordilleras en capas (anillo completo, facetas con luz del sol) ----------
const n1 = (seed) => { const K = []; for (let k = 0; k < 64; k++) K.push(Math.random()); void seed; return (u) => { const x = ((u % 1) + 1) % 1 * 64, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return K[i % 64] * (1 - s) + K[(i + 1) % 64] * s; }; };
const ridgeRing = (o) => { const TH = T(), N = o.n || 220, f1 = n1(), f2 = n1(), f3 = n1(), pos = [], cl = [];
  const H = (u) => { const r = 1 - Math.abs(2 * f2(u * 3) - 1); let h = f1(u * 1.5) * .55 + r * .35 + f3(u * 9) * .1; h = Math.pow(h, 1.6); return o.h0 + h * o.h; };
  const top = col(o.top), base = col(o.base), mid = col(o.mid || o.top), snowC = col(o.snowC || '#f4f6ff'), sh = col(o.shade || '#000'); let hmax = 0; for (let k = 0; k < N; k++) hmax = Math.max(hmax, H(k / N));
  for (let k = 0; k < N; k++) { const u0 = k / N, u1 = (k + 1) / N, a0 = u0 * Math.PI * 2, a1 = u1 * Math.PI * 2, h0 = H(u0), h1 = H(u1), y0 = o.y0 ?? -6;
    const slope = (h1 - h0), facing = Math.sin((a0 + a1) / 2 - o.sunA) * Math.sign(slope || 1); const lit = Math.max(-1, Math.min(1, Math.abs(slope) * 2.2 * facing * (o.facet ?? 1)));
    const ct = top.clone().lerp(lit > 0 ? col('#ffffff') : sh, Math.abs(lit) * (lit > 0 ? .16 : .22)), cm = mid.clone().lerp(sh, lit < 0 ? -lit * .12 : 0);
    const P0 = [Math.cos(a0) * o.R, Math.sin(a0) * o.R], P1 = [Math.cos(a1) * o.R, Math.sin(a1) * o.R];
    // tres filas: base (bruma), media, cresta; nieve en las puntas altas
    const rows = [[y0, base], [y0 + (Math.min(h0, h1) - y0) * (o.midK ?? .45), cm], [null, ct]];
    for (let r = 0; r < 2; r++) { const [ya, ca] = rows[r], [yb, cb] = rows[r + 1]; const ya0 = ya, ya1 = ya, yb0 = yb == null ? h0 : yb, yb1 = yb == null ? h1 : yb;
      const sn = (yy) => o.snow && yy > hmax * .72; const cTop0 = r === 1 && sn(h0) ? snowC.clone().lerp(sh, lit < 0 ? -lit * .3 : 0) : cb, cTop1 = r === 1 && sn(h1) ? snowC.clone().lerp(sh, lit < 0 ? -lit * .3 : 0) : cb;
      pos.push(P0[0], ya0, P0[1], P1[0], ya1, P1[1], P1[0], yb1, P1[1], P0[0], ya0, P0[1], P1[0], yb1, P1[1], P0[0], yb0, P0[1]);
      [ca, ca, cTop1, ca, cTop1, cTop0].forEach(c => cl.push(c.r, c.g, c.b)); } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(cl, 3));
  const m = new TH.Mesh(g, new TH.MeshBasicMaterial({ vertexColors: true, fog: false, side: TH.DoubleSide })); m.frustumCulled = false; return m; };

// Fuji pintado: perfil cóncavo, nieve con lenguas y lado en sombra; perspectiva aérea hacia el horizonte
const fujiPaint = (R, Hh, pr, sunA, haze) => { const TH = T(), N = 72, rows = 10, pos = [], cl = [], rock = mixS(pr.mts[2], '#2a3460', .25), snow = col('#f7f8ff'), sh = mixS('#9aa6d0', pr.mts[2], .3), hz = col(pr.hor);
  const pt = (i, j) => { const a = i / N * Math.PI * 2, t = j / rows, r = R * (.08 + .92 * Math.pow(1 - t, 1.8)); return [Math.cos(a) * r, t * Hh, Math.sin(a) * r, a, t]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < rows; j++) { const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
    const cc = q.map(([, , , a, t]) => { const line = .58 + Math.sin(a * 7) * .06 + Math.sin(a * 19 + 1) * .04, gully = Math.pow(Math.abs(Math.sin(a * 21)), 5), lt = Math.cos(a - sunA);
      let c = t > line ? (lt > -.1 ? snow.clone() : sh.clone()) : rock.clone().lerp(col('#000'), lt < 0 ? .18 : 0); if (t > line - .05 && gully > .4) c = rock.clone(); c.lerp(hz, haze * (1 - t * .5)); return c; });
    [0, 1, 2, 0, 2, 3].forEach(k => { pos.push(q[k][0], q[k][1], q[k][2]); cl.push(cc[k].r, cc[k].g, cc[k].b); }); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(cl, 3));
  const m = new TH.Mesh(g, new TH.MeshBasicMaterial({ vertexColors: true, fog: false, side: TH.DoubleSide })); m.frustumCulled = false; return m; };

// ---------- nubes pintadas (sprites) ----------
const cloudCanvas = (pal, tall) => cv(256, tall ? 256 : 160, (g, W, H) => { const blobs = [];
  for (let k = 0; k < (tall ? 46 : 32); k++) { const u = Math.random(), x = W / 2 + (Math.random() - .5) * W * (tall ? .5 : .66) * (1 - u * .3), y = tall ? H * .82 - Math.pow(Math.random(), .9) * H * .62 : H * .64 - Math.pow(Math.random(), .8) * H * .38, r = rnd(.09, .19) * W * (1 - Math.abs(x - W / 2) / W);
    if (y + r * .5 > H * .86) continue; blobs.push([x, y, r]); }
  blobs.forEach(([x, y, r]) => { const gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.72, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-atop'; const vg = g.createLinearGradient(0, H * .15, 0, H * .85); vg.addColorStop(0, pal[0]); vg.addColorStop(.6, pal[1]); vg.addColorStop(1, pal[2]); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  blobs.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { const s2 = g.createRadialGradient(x + r * .25, y + r * .35, r * .1, x, y, r * 1.05); s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(1, pal[4]); g.fillStyle = s2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const hl = g.createRadialGradient(x - r * .3, y - r * .4, 0, x - r * .3, y - r * .4, r * .8); hl.addColorStop(0, pal[3]); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over'; });
const BANK = { lit: ['#ffffff', '#eef0fa', '#c8cce4', 'rgba(255,250,235,.8)', 'rgba(80,90,140,.22)'], tower: ['#ffffff', '#f2f6ff', '#b8c8e6', 'rgba(255,252,240,.9)', 'rgba(60,80,140,.25)'],
  dusk: ['#ffe2bc', '#e8a8a0', '#7a5a8a', 'rgba(255,220,160,.85)', 'rgba(50,20,70,.35)'], night: ['#56608e', '#2c3260', '#151a3a', 'rgba(180,190,255,.35)', 'rgba(0,0,20,.4)'],
  mist: ['#fff6ee', '#efe6ee', '#c8c4da', 'rgba(255,240,220,.7)', 'rgba(90,90,130,.16)'] };

// ---------- banda de neblina (entre cordilleras) ----------
const mistTex = () => L._mist || (L._mist = tex(cv(256, 64, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,.0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-in'; const hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(.2, '#000'); hg.addColorStop(.8, '#000'); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.fillRect(0, 0, W, H); })));

// ---------- suelo procedural (sin perder sombras): pasto, tierra, piedra o nieve según el color ----------
const kindOf = (c) => { const h = {}; col(c).getHSL(h, 'srgb'); if (h.l > .82 && h.s < .35) return 3; if (h.s < .16) return 2; if (h.h > .16 && h.h < .45 && h.s > .2) return 0; return 1; };
L.groundMat = (c, o = {}) => { const TH = T(), k = o.kind ?? kindOf(c), m = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: k === 3 ? .7 : .95 }); const base = col(c);
  m.onBeforeCompile = (sh) => { sh.uniforms.uBase = { value: base }; sh.uniforms.uK = { value: k };
    sh.vertexShader = 'varying vec3 vLjW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLjW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = '#define OCT 3\nvarying vec3 vLjW; uniform vec3 uBase; uniform float uK;\n' + NOISE + '\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 q = vLjW.xz; float a = fbm(q * .09), b = vn(q * .7), c2 = vn(q * 3.3), d2 = h21(floor(q * 9.));
      vec3 cc = uBase;
      if (uK < .5) { cc *= .8 + .34 * a; cc = mix(cc, cc * vec3(1.14, 1.08, .72), smoothstep(.55, .85, b) * .55); cc *= .9 + .2 * c2;
        cc = mix(cc, vec3(1., .96, .82), step(.985, d2) * .35); }
      else if (uK < 1.5) { cc *= .84 + .28 * a; cc *= .9 + .18 * c2; cc = mix(cc, cc * .78, step(.93, d2) * .6); }
      else if (uK < 2.5 || uK > 3.5) { vec2 g2 = fract(q * 1.3) - .5; float cell = h21(floor(q * 1.3)); cc *= .86 + .2 * cell + .12 * a; cc *= .92 + .14 * c2; cc *= 1. - .18 * smoothstep(.42, .5, max(abs(g2.x), abs(g2.y))) * step(3.5, uK); }
      else { cc *= .93 + .1 * a; cc += vec3(.25, .3, .35) * step(.992, d2) * .8; }
      if (uK > 1.5 && uK < 2.5) { float pb = h21(floor(q * 14.)); cc *= .9 + .2 * pb; }
      diffuseColor.rgb *= cc;`); };
  m.customProgramCacheKey = () => 'lujoGround' + k; return m; };
L.kindOf = kindOf;

// ---------- partículas ----------
const partTex = (kind) => { const key = '_pt' + kind; if (L[key]) return L[key]; const c = cv(64, 64, (g, W) => { g.translate(W / 2, W / 2);
    if (kind === 'petal') { g.rotate(.6); const gr = g.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, '#ffd6e6'); gr.addColorStop(1, '#ff9cc2'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(18, -14, 16, 14, 0, 24); g.bezierCurveTo(-16, 14, -18, -14, 0, -22); g.fill(); g.fillStyle = '#fff4f8'; g.beginPath(); g.moveTo(-3, -22); g.lineTo(0, -14); g.lineTo(3, -22); g.fill(); }
    else if (kind === 'momiji') { g.fillStyle = '#e8441c'; g.beginPath(); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .42, r = k % 2 ? 13 : 26; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } g.lineTo(0, 14); g.closePath(); g.fill(); g.strokeStyle = '#a0200c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 22); g.lineTo(0, -6); g.stroke(); }
    else { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-32, -32, 64, 64); } });
  return L[key] = tex(c); };
// nube de partículas que cae/flota alrededor del área de juego (una sola llamada de dibujo)
L.particles = (ctx, kind, n, o = {}) => { const TH = T(), c = ctx.c, A = o.area || [22, 9, 22]; n = Math.round(n * (LOW() ? .55 : 1)); const pos = new Float32Array(n * 3), ph = new Float32Array(n), sz = new Float32Array(n);
  for (let k = 0; k < n; k++) { pos[k * 3] = c.x + rnd(-A[0], A[0]); pos[k * 3 + 1] = rnd(0, A[1]); pos[k * 3 + 2] = c.z + rnd(-A[2], A[2]); ph[k] = rnd(0, 6.28); sz[k] = rnd(.6, 1.3); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('ph', new TH.Float32BufferAttribute(ph, 1)); g.setAttribute('sz', new TH.Float32BufferAttribute(sz, 1));
  const glow = kind === 'fire' || kind === 'motes' || kind === 'spark', size = { petal: 34, momiji: 40, snow: 16, fire: 26, motes: 14, spark: 20 }[kind] || 20;
  const colr = col({ petal: '#ffffff', momiji: '#ffffff', snow: '#ffffff', fire: '#ffd27a', motes: '#fff2c8', spark: '#ffe6a0' }[kind] || '#fff');
  const m = new TH.ShaderMaterial({ transparent: true, depthWrite: false, blending: glow ? TH.AdditiveBlending : TH.NormalBlending, uniforms: { uT: ctx.U.uT, uMap: { value: partTex(kind === 'petal' || kind === 'momiji' ? kind : 'glow') }, uC: { value: colr }, uS: { value: size * (o.size || 1) }, uSpin: { value: glow ? 0 : 1 }, uGlow: { value: glow ? 1 : 0 } },
    vertexShader: `attribute float ph, sz; uniform float uT, uS; varying float vA, vR; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = min(uS * sz / max(1., -mv.z) * 10., 30.); vA = .55 + .45 * sin(uT * 2.2 + ph * 3.); vR = uT * (1.2 + sz) + ph; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uC; uniform float uSpin, uGlow; varying float vA, vR; void main(){ vec2 p = gl_PointCoord - .5; if (uSpin > .5) { float c = cos(vR), s = sin(vR); p = vec2(c * p.x - s * p.y, (s * p.x + c * p.y) * (.55 + .45 * abs(sin(vR * .7)))); }
      vec4 t = texture2D(uMap, p + .5); float a = t.a * (uGlow > .5 ? vA : 1.); if (a < .02) discard; gl_FragColor = vec4(t.rgb * uC, a); }` });
  const pts = new TH.Points(g, m); pts.frustumCulled = false; ctx.sc.add(pts);
  const sp = { petal: [-.55, .8], momiji: [-.7, 1], snow: [-.9, .5], fire: [.25, .6], motes: [.08, .35], spark: [.5, .4] }[kind] || [-.5, .5], P = g.attributes.position;
  ctx.upd((t, dt) => { for (let k = 0; k < n; k++) { let x = P.array[k * 3], y = P.array[k * 3 + 1], z = P.array[k * 3 + 2]; const q = ph[k];
      y += sp[0] * dt * sz[k]; x += (Math.sin(t * .9 + q) * sp[1] + (o.wind || .35)) * dt; z += Math.cos(t * .7 + q * 1.3) * sp[1] * dt * .6;
      const ox = ctx.off ? ctx.off.x : 0, oz = ctx.off ? ctx.off.z : 0; if (y < 0 || y > A[1] + 1 || x > c.x + ox + A[0] || x < c.x + ox - A[0] || z > c.z + oz + A[2] || z < c.z + oz - A[2]) { y = sp[0] < 0 ? (y < 0 ? A[1] : rnd(0, A[1])) : (y > A[1] + 1 ? 0 : rnd(0, A[1])); x = c.x + ox + rnd(-A[0], A[0]); z = c.z + oz + rnd(-A[2], A[2]); }
      P.array[k * 3] = x; P.array[k * 3 + 1] = y; P.array[k * 3 + 2] = z; } P.needsUpdate = true; }); return pts; };

// ---------- fuegos artificiales (hanabi): cada estallido es un Points calculado en la GPU ----------
L.hanabi = (ctx, o = {}) => { const TH = T(), N = LOW() ? 140 : 220, n = o.n || 3, bursts = [], CO = o.cols || [['#ff5a7a', '#ffd27a'], ['#7ad0ff', '#ffffff'], ['#ffd25a', '#ff7a2a'], ['#b07aff', '#ff9ad0'], ['#7aff9a', '#e6ffb0']];
  const dir = new Float32Array(N * 3), rr = new Float32Array(N); for (let k = 0; k < N; k++) { const u = rnd(-1, 1), a = rnd(0, 6.28), s = Math.sqrt(1 - u * u); dir[k * 3] = s * Math.cos(a); dir[k * 3 + 1] = u; dir[k * 3 + 2] = s * Math.sin(a); rr[k] = k % 2 ? rnd(.92, 1) : rnd(.5, 1); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(dir, 3)); g.setAttribute('rr', new TH.Float32BufferAttribute(rr, 1));
  for (let b = 0; b < n; b++) { const U = { uK: { value: 9 }, uC1: { value: col('#fff') }, uC2: { value: col('#fff') }, uR: { value: 18 }, uO: { value: new TH.Vector3() }, uS: { value: o.size || 9 } };
    const m = new TH.ShaderMaterial({ transparent: true, depthWrite: false, blending: TH.AdditiveBlending, fog: false, uniforms: Object.assign({ uMap: { value: partTex('glow') } }, U),
      vertexShader: `attribute float rr; uniform float uK, uR, uS; uniform vec3 uO; varying float vF, vR; void main(){ float t = uK; float e = 1. - exp(-t * 2.6); vec3 p = uO + position * uR * rr * e; p.y -= t * t * 2.2; vF = clamp(1. - t / 2.4, 0., 1.); vR = rr;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uS * 60. / max(1., -mv.z) * (1. + (1. - vF) * .4); }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uC1, uC2; uniform float uK; varying float vF, vR; void main(){ float a = texture2D(uMap, gl_PointCoord).a; float tw = .6 + .4 * sin(uK * 40. + vR * 90.); vec3 c = mix(uC2, uC1, vF) * 1.6; gl_FragColor = vec4(c, a * vF * mix(1., tw, 1. - vF)); }` });
    const p = new TH.Points(g, m); p.frustumCulled = false; ctx.sc.add(p); bursts.push({ U, nt: b * 1.3 + rnd(.3, 1.2) }); }
  const flash = o.flash; ctx.upd((t, dt) => { bursts.forEach(B => { B.U.uK.value += dt; if (B.U.uK.value > B.nt) { const th = rnd(-.55, .55), R = rnd(.75, 1) * (o.R || 120); B.U.uO.value.copy(ctx.at(th, R, rnd(o.y0 || 32, o.y1 || 62))).add(ctx.off || new (T().Vector3)()); const cc = pick(CO); B.U.uC1.value.set(cc[0]); B.U.uC2.value.set(cc[1]); B.U.uR.value = rnd(.7, 1.1) * (o.r || 16); B.U.uK.value = 0; B.nt = rnd(2.4, 4.2);
        if (flash) flash(cc[0]); } }); }); return bursts; };

// ---------- piezas ----------
const FX2 = () => G.FZ_FX2;
L.MOMIJI = [0xd9542a, 0xe8843a, 0xc8402a, 0xf0a040, 0xb83a2a];
// bosque en una sola malla (con viento): kind = sakura | maple | pine | cedar | bush; pts = [[x,z,s,ry]]
L.forest = (ctx, kind, pts, o = {}) => { const X2 = FX2(); if (!X2 || !pts.length) return null; const vars = []; for (let k = 0; k < (o.vars || 3); k++) vars.push(X2[kind](o.cols || undefined)); const B = X2.B();
  pts.forEach(([x, z, s, ry], i) => { const v = vars[i % vars.length].children[0]; B.addG(v.geometry, x, ctx.yAt ? ctx.yAt(x, z) : 0, z, ry ?? rnd(0, 6.28), null, s); });
  const msh = new (T().Mesh)(B.geometry(), vars[0].children[0].material); msh.castShadow = !!o.cast; msh.receiveShadow = true; ctx.sc.add(msh); return msh; };
// puntos alrededor del centro, en el arco de atrás (th = 0 es justo detrás del área de juego vista desde la cámara)
L.scatter = (ctx, n, th0, th1, R0, R1, s0 = 1, s1 = 1.4) => { const out = []; for (let k = 0; k < n; k++) { const th = rnd(th0, th1), R = rnd(R0, R1), p = ctx.at(th, R, 0); out.push([p.x, p.z, rnd(s0, s1), rnd(0, 6.28)]); } return out; };
// cuerda de farolitos (chōchin) entre dos puntos; brillan de noche
L.string = (ctx, a, b, n = 9, o = {}) => { const TH = T(), X2 = FX2(), B = X2.B(), sag = o.sag ?? .9, cols = o.cols || [0xd42a1e, 0xf4f0e6, 0xd42a1e, 0xffb02e], glow = [];
  const at = (u) => new TH.Vector3().lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * sag);
  for (let k = 0; k < 16; k++) { const p = at(k / 16), q = at((k + 1) / 16); B.seg([p.x, p.y, p.z], [q.x, q.y, q.z], .02, 0, 0x2a2018, 'cyl6'); }
  for (let k = 1; k < n; k++) { const p = at(k / n), r = o.r || .2, c = cols[k % cols.length]; B.add('sph', p.x, p.y - r * 1.4, p.z, r * 2, r * 2.6, r * 2, c); B.add('cyl12', p.x, p.y - r * .05, p.z, r * 1.1, .09, r * 1.1, 0x1d1a16); B.add('cyl12', p.x, p.y - r * 2.75, p.z, r * 1.1, .09, r * 1.1, 0x1d1a16); glow.push(p.clone().setY(p.y - r * 1.4)); }
  const msh = B.mesh({ cast: false, m: { emissive: 0xff7a3a, emissiveIntensity: ctx.night ? .9 : .25, roughness: .7, flatShading: false } }); ctx.sc.add(msh); if (ctx.night || o.glow) L.glows(ctx, glow, o.gc || '#ffb35a', o.gs || 1.6); return msh; };
// muchos resplandores en una sola llamada de dibujo
L.glows = (ctx, pts, c = '#ffb35a', s = 1.5) => { const TH = T(), pos = []; pts.forEach(p => pos.push(p.x, p.y, p.z)); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  const m = new TH.ShaderMaterial({ transparent: true, depthWrite: false, blending: TH.AdditiveBlending, uniforms: { uMap: { value: partTex('glow') }, uC: { value: col(c) }, uS: { value: s }, uT: ctx.U.uT },
    vertexShader: 'uniform float uS, uT; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uS * 420. / max(1., -mv.z); vA = .8 + .2 * sin(uT * 3. + position.x * 7.); }',
    fragmentShader: 'uniform sampler2D uMap; uniform vec3 uC; varying float vA; void main(){ float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(uC * 1.3, a * vA * .85); }' });
  const p = new TH.Points(g, m); p.frustumCulled = false; ctx.sc.add(p); return p; };
// farolitos de papel flotando (tōrō nagashi): cajitas que brillan + resplandor, en una o dos llamadas de dibujo
L.floaters = (ctx, pts, o = {}) => { const X2 = FX2(), B = X2.B(), gl = []; pts.forEach(([x, z]) => { const s = o.s || .32; B.add('box', x, .05, z, s * 1.2, .06, s * 1.2, 0x5a3a20).add('box', x, .05 + s * .55, z, s, s * .95, s, pick([0xfff1c9, 0xffe0a0, 0xffd0c0])).add('box', x, .07 + s * 1.05, z, s * 1.1, .04, s * 1.1, 0x5a3a20); gl.push(new (T().Vector3)(x, .05 + s * .55, z)); });
  const m = B.mesh({ cast: false, m: { emissive: 0xffa040, emissiveIntensity: .9, roughness: .8, flatShading: false } }); ctx.sc.add(m); L.glows(ctx, gl, o.c || '#ffb050', o.g || .8); return m; };
// koinobori: mástil con carpas de tela que ondean (Día del Niño)
L.koinobori = (ctx, x, z, h = 7) => { const TH = T(), g = new TH.Group(); const pole = new TH.Mesh(new TH.CylinderGeometry(.07, .1, h, 8), new TH.MeshStandardMaterial({ color: 0xe8e2d4, roughness: .6 })); pole.position.y = h / 2; g.add(pole);
  const ball = new TH.Mesh(new TH.SphereGeometry(.16, 12, 8), new TH.MeshStandardMaterial({ color: 0xffd25a, metalness: .7, roughness: .3 })); ball.position.y = h + .1; g.add(ball);
  const cols = [['#1a1a2a', '#3a3a5a'], ['#d42a1e', '#ff7a5a'], ['#2a6ad4', '#7ab4ff'], ['#2aa86a', '#8ae0b0']], fish = [];
  cols.forEach(([a, b], k) => { const L0 = 2.4 - k * .35, c = cv(256, 96, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); q.fillStyle = gr; q.fillRect(0, 0, W, H);
      q.globalAlpha = .55; q.strokeStyle = '#fff'; q.lineWidth = 3; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { q.beginPath(); q.arc(70 + i * 20, 10 + j * 24 + (i % 2) * 12, 11, .3, Math.PI - .3); q.stroke(); }
      q.globalAlpha = 1; q.fillStyle = '#fff'; q.beginPath(); q.arc(28, H / 2, 16, 0, 7); q.fill(); q.fillStyle = '#111'; q.beginPath(); q.arc(28, H / 2, 8, 0, 7); q.fill(); q.fillStyle = '#ffd25a'; q.fillRect(0, 0, 8, H);
      q.fillStyle = b; q.beginPath(); q.moveTo(W - 30, 0); q.lineTo(W, H * .2); q.lineTo(W - 18, H / 2); q.lineTo(W, H * .8); q.lineTo(W - 30, H); q.fill(); });
    const geo = new TH.CylinderGeometry(.32 - k * .03, .2 - k * .02, L0, 14, 8, true); geo.rotateZ(Math.PI / 2); geo.translate(L0 / 2, 0, 0);
    const m = new TH.Mesh(geo, new TH.MeshStandardMaterial({ map: tex(c), side: TH.DoubleSide, roughness: .8 })); m.position.set(.06, h - .55 - k * .75, 0); g.add(m); fish.push([m, geo.attributes.position.array.slice(), L0, k]); });
  g.position.set(x, 0, z); ctx.sc.add(g); const P0 = fish.map(f => f[1]);
  ctx.upd((t) => fish.forEach(([m, , L0, k], i) => { const a = m.geometry.attributes.position, b = P0[i]; for (let j = 0; j < a.count; j++) { const u = b[j * 3] / L0; a.array[j * 3 + 1] = b[j * 3 + 1] + Math.sin(t * 4 - u * 5 + k) * .16 * u; a.array[j * 3 + 2] = b[j * 3 + 2] + Math.cos(t * 3.1 - u * 4 + k) * .2 * u; } a.needsUpdate = true; m.rotation.y = Math.sin(t * .6 + k) * .25 - .3; }));
  return g; };
// pueblo de machiya lejos (ventanas que brillan de noche)
L.village = (ctx, n, th0, th1, R0, R1) => { const X2 = FX2(), B = X2.B(), win = []; const roofs = [0x3b4450, 0x4a4040, 0x34404a];
  for (let k = 0; k < n; k++) { const th = rnd(th0, th1), R = rnd(R0, R1), p = ctx.at(th, R, 0), w = rnd(2.2, 3.4), d = rnd(1.8, 2.6), h = rnd(1.1, 1.6), ry = Math.atan2(ctx.c.x - p.x, ctx.c.z - p.z);
    const H = X2.house({ w, d, h, roof: pick(roofs), noren: k % 3 ? null : pick([0x2a4a8a, 0xc8202a]) }); B.addG(H.children[0].geometry, p.x, 0, p.z, ry); if (ctx.night) win.push(p.clone().setY(h * .6)); }
  const m = B.mesh({ cast: false, m: { vertexColors: true } }); m.material.flatShading = true; ctx.sc.add(m); if (ctx.night && win.length) L.glows(ctx, win, '#ffc070', 1.1); return m; };
// castillo japonés (tenshu) blanco sobre muro de piedra
L.castle = (ctx, th, R, s = 1) => { const X2 = FX2(), B = X2.B(); B.add('cyl', 0, 2, 0, 11, 4, 9, 0x8a8478, Math.PI / 4).add('box', 0, 4.1, 0, 7.4, .3, 6.2, 0x6a665e);
  let y = 4.2; [[6.6, 5.4, 2.2], [5.2, 4.2, 1.9], [3.8, 3.2, 1.7], [2.6, 2.2, 1.6]].forEach(([w, d, h], k) => { B.add('box', 0, y + h / 2, 0, w, h, d, 0xf7f3ea); for (let i = -2; i <= 2; i++) B.add('box', i * w / 5.5, y + h * .55, d / 2 + .02, .35, .4, .04, 0x2a2a30);
    X2.roof(B, 0, y + h, 0, w + 1.4, d + 1.4, 1.1, { col: 0x3d4a5a, lift: .35, ridge: 1, shachi: k === 3 }); y += h + .6; });
  const p = ctx.at(th, R, 0), m = B.mesh({ cast: false, noise: .03 }); m.position.copy(p); m.rotation.y = Math.atan2(ctx.c.x - p.x, ctx.c.z - p.z); m.scale.setScalar(s); ctx.sc.add(m); return m; };
// bambú: cañas verdes con nudos y hojas
L.bamboo = (ctx, pts) => { const X2 = FX2(), B = X2.B(); pts.forEach(([x, z, s]) => { const h = 7 * s, lean = rnd(-.25, .25); for (let k = 0; k < 7; k++) { const y0 = k * h / 7, y1 = (k + 1) * h / 7; B.seg([x + lean * y0 / h, y0, z], [x + lean * y1 / h, y1, z], .09 * s, 0, k % 2 ? 0x6aa84a : 0x5a9a3e, 'cyl6'); B.add('cyl6', x + lean * y1 / h, y1, z, .21 * s, .06, .21 * s, 0x8ac06a); }
    for (let k = 0; k < 6; k++) B.add('ico', x + lean + rnd(-.7, .7) * s, h * rnd(.55, 1), z + rnd(-.7, .7) * s, rnd(.6, 1.1) * s, rnd(.2, .35) * s, rnd(.6, 1.1) * s, pick([0x4f9a3e, 0x6ab84e, 0x3f8a36])); });
  const m = new (T().Mesh)(B.geometry({ noise: .06 }), G.FZ_FX ? G.FZ_FX.vmat('bambooLj', { flatShading: true, roughness: .8 }, .03) : new (T().MeshStandardMaterial)({ vertexColors: true })); m.receiveShadow = true; ctx.sc.add(m); return m; };
// torii (gran portal) — usa el de los tableros si está
L.torii = (ctx, x, z, s = 1.6, ry = 0, c = 0xe8453c) => { const PT = G.FZ_PARTS; if (!PT) return null; const t = PT.torii(s, c); t.position.set(x, 0, z); t.rotation.y = ry; ctx.sc.add(t); return t; };
// linterna de piedra (tōrō) con luz cálida
L.toro = (ctx, x, z, s = 1.2) => { const PT = G.FZ_PARTS; if (!PT) return null; const t = PT.lanternStone(s); t.position.set(x, 0, z); ctx.sc.add(t); if (ctx.night || ctx.P.mist) L.glows(ctx, [new (T().Vector3)(x, 1.05 * s, z)], '#ffc070', .9); return t; };
// agua grande (lago o mar) con reflejo del cielo y brillo del sol/luna
L.waterMat = (ctx, o = {}) => { const TH = T(), U = ctx.U; return new TH.ShaderMaterial({ transparent: true, depthWrite: false, defines: { OCT: 3 }, fog: false,
    uniforms: Object.assign({ uDeep: { value: col(o.deep || '#1f4f7a') }, uSky: { value: col(ctx.P.hor) }, uZen: { value: col(ctx.P.mid) }, uSunC: { value: col(ctx.P.sunC) }, uSun: { value: ctx.sunDir }, uFar: { value: ctx.P.fog[1] }, uRef: { value: o.refl ?? .6 } }, U),
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: NOISE + `uniform vec3 uDeep, uSky, uZen, uSunC, uSun; uniform float uT, uFar, uRef; varying vec3 vW;
      void main(){ vec2 p = vW.xz * .35; float e = .08, h = fbm(p + uT * .15) + vn(p * 3.1 - uT * .4) * .4; float hx = fbm(p + vec2(e, 0.) + uT * .15) + vn((p + vec2(e, 0.)) * 3.1 - uT * .4) * .4 - h, hz = fbm(p + vec2(0., e) + uT * .15) + vn((p + vec2(0., e)) * 3.1 - uT * .4) * .4 - h;
        vec3 n = normalize(vec3(-hx * .7, 1., -hz * .7)); vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, V), 0.), 3.); vec3 R = reflect(-V, n);
        vec3 sky = mix(uSky, uZen, smoothstep(0., .5, R.y)); vec3 c = mix(uDeep, sky, (.18 + fr * .6) * uRef / .6); float sp = pow(max(dot(R, uSun), 0.), 140.); c += uSunC * sp * 1.4;
        float dd = length(vW.xz - cameraPosition.xz); c = mix(c, uSky, smoothstep(uFar * .35, uFar, dd)); gl_FragColor = vec4(c, .92); ${OUT} }` }); };
L.lake = (ctx, x, z, w, d, o = {}) => { const TH = T(), m = L.waterMat(ctx, o);
  const ms = new TH.Mesh(new TH.PlaneGeometry(w, d), m); ms.rotation.x = -Math.PI / 2; ms.position.set(x, o.y ?? -.05, z); ctx.sc.add(ms); return ms; };

// ---------- el mundo completo ----------
// opt: { c: centro (Vector3), back: dirección «hacia el fondo» (Vector3), ground: true/false, retex: true/false, fuji, parts, nParts, banks, mts: false, sunAz }
L.world = (st, sc, preset, opt = {}) => { if (!L.on) return null; const TH = T(); const pr = Object.assign({}, P[preset] || P.haru, opt.P || {});
  const ctx = { st, sc, P: pr, night: !!pr.night, U: { uT: { value: 0 } } }; const low = LOW();
  try {
    sc.updateMatrixWorld(true);
    // centro y dirección del fondo (desde la cámara hacia el juego)
    const c = opt.c ? opt.c.clone() : new TH.Vector3(0, 0, 0); const cam = (st.camT && st.camT.lengthSq() > 0) ? st.camT : st.cam.position;
    const b = opt.back ? opt.back.clone().setY(0).normalize() : c.clone().sub(cam).setY(0); if (b.lengthSq() < 1e-4) b.set(0, 0, -1); b.normalize(); const r = new TH.Vector3(-b.z, 0, b.x);
    Object.assign(ctx, { c, b, r, at: (th, R, y = 0) => new TH.Vector3(c.x + (b.x * Math.cos(th) + r.x * Math.sin(th)) * R, y, c.z + (b.z * Math.cos(th) + r.z * Math.sin(th)) * R) });
    ctx.upd = (f) => { const g = (t, dt) => { if (st.s !== sc) { const i = st.upd.indexOf(g); if (i >= 0) st.upd.splice(i, 1); return; } f(t, dt); }; st.upd.push(g); };
    ctx.upd((t) => { ctx.U.uT.value = t; if (G.FZ_FX) G.FZ_FX.T.value = t; });
    // sol / luna
    const az = (pr.sun[0] + (opt.sunAz || 0)) * Math.PI / 180, el = pr.sun[1] * Math.PI / 180; const sunDir = new TH.Vector3().addScaledVector(b, Math.cos(az) * Math.cos(el)).addScaledVector(r, Math.sin(az) * Math.cos(el)).setY(Math.sin(el)).normalize();
    ctx.sunDir = sunDir; const sunA = Math.atan2(sunDir.z, sunDir.x);
    // cielo
    sc.background = col(pr.hor); sc.add(skyDome(pr, ctx.U, sunDir, sunDir));
    sc.fog = new TH.Fog(col(pr.hor), opt.fogN ?? pr.fog[0], opt.fogF ?? pr.fog[1]);
    // luces del momento del día
    sc.traverse(o => { if (o.isHemisphereLight) { o.color.set(pr.hemi[0]); o.groundColor.set(pr.hemi[1]); o.intensity = pr.hemi[2]; } if (o.isDirectionalLight && o.castShadow) { o.color.set(pr.dir[0]); o.intensity = pr.dir[1]; } });
    if (pr.night) { const f = new TH.DirectionalLight(0xffb070, .6); f.position.copy(c).add(new TH.Vector3(0, 6, 0)).addScaledVector(b, -8); sc.add(f); const pl = new TH.PointLight(0xffb070, opt.pool ?? 40, 26, 2); pl.position.copy(c).add(new TH.Vector3(0, 5, 0)); sc.add(pl); }
    // suelo: los pisos grandes del juego toman textura y uno enorme llega hasta el horizonte
    const gcol = opt.groundCol ?? (pr.winter ? 0xf2f4f8 : pr.autumn ? 0x9aa860 : pr.night ? 0x3a5a3a : 0x8fc46a);
    if (opt.retex !== false) sc.traverse(o => { if (!o.isMesh || !o.geometry || !o.material || Array.isArray(o.material)) return; const gp = o.geometry.parameters || {}, ty = o.geometry.type;
      if ((ty === 'PlaneGeometry' && gp.width >= 24 && gp.height >= 24 && Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) < .05) || (ty === 'CircleGeometry' && gp.radius >= 14 && Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) < .05)) {
        const c0 = opt.floorCol || (o.material.color ? '#' + o.material.color.getHexString() : '#8fc46a'); o.material = L.groundMat(c0, { kind: opt.floorKind }); o.receiveShadow = true; if (!ctx.floorCol) ctx.floorCol = c0; } });
    if (opt.ground !== false) { const g = new TH.Mesh(new TH.CircleGeometry(340, 48), L.groundMat(opt.groundCol != null ? opt.groundCol : (ctx.floorCol || gcol), { kind: opt.groundCol != null ? undefined : opt.floorKind })); g.rotation.x = -Math.PI / 2; g.position.set(c.x, opt.groundY ?? -.06, c.z); g.receiveShadow = true; sc.add(g); ctx.ground = g; }
    // lo lejano va en un grupo que puede seguir a la cámara (juegos que avanzan mucho, como el río)
    const far = new TH.Group(); sc.add(far); ctx.far = far; ctx.off = new TH.Vector3();
    if (opt.follow) { const c0 = st.cam.position.clone(); ctx.upd(() => { far.position.set(st.cam.position.x - c0.x, 0, st.cam.position.z - c0.z); ctx.off.copy(far.position); }); }
    // cordilleras y Fuji
    if (opt.mts !== false) { const hz = pr.hor, M = pr.mts, sz = opt.mtsH || 1, R0 = opt.mtsR || 1;
      [[300 * R0, 66 * sz, 14, M[2], .55, pr.snow <= 1], [220 * R0, 44 * sz, 6, M[1], .35, pr.snow < 1], [150 * R0, 26 * sz, 0, M[0], .2, false]].forEach(([R, h, h0, cTop, hz0, snow], i) => {
        const m = ridgeRing({ R, h, h0, top: mixS(cTop, hz, hz0 * .5), mid: mixS(cTop, hz, hz0 + .25), base: col(hz), sunA, snow, shade: mixS(cTop, '#1a1430', .5), midK: pr.mist ? .7 : .45, y0: -4, n: low ? 140 : 220 });
        m.position.set(c.x, 0, c.z); m.renderOrder = -15 + i; far.add(m);
        if (pr.mist && i < 2) { const mt = mistTex(); for (let k = -1; k <= 1; k++) { const th = k * .55 + rnd(-.15, .15), p = ctx.at(th, R * .93, 2 + h0 * .5), w = R * .9; const s = new TH.Mesh(new TH.PlaneGeometry(w, h * .55), new TH.MeshBasicMaterial({ map: mt, color: col(hz), transparent: true, opacity: .85, depthWrite: false, fog: false }));
          s.position.copy(p); s.lookAt(c.x, p.y, c.z); s.renderOrder = -14 + i; far.add(s); } } });
      if (opt.fuji ?? pr.fuji) { const th = opt.fujiTh ?? (Math.random() < .5 ? -1 : 1) * rnd(.18, .42), p = ctx.at(th, 268 * R0, -4), f = fujiPaint(110, 84 * sz, pr, sunA - Math.atan2(p.z - c.z, p.x - c.x) + Math.PI, pr.mist ? .5 : .32); f.position.copy(p); f.renderOrder = -14.5; far.add(f); ctx.fuji = f; } }
    // bancos de nubes pintadas cerca del horizonte
    if (opt.banks !== false) { const pal = BANK[opt.banks || pr.banks] || BANK.lit, tall = (opt.banks || pr.banks) === 'tower', T3 = [0, 1, 2].map(() => tex(cloudCanvas(pal, tall)));
      const nb = low ? 6 : 10; for (let k = 0; k < nb; k++) { const th = rnd(-1.2, 1.2), R = rnd(250, 320), s = tall ? rnd(70, 120) : rnd(60, 110), sp = new TH.Sprite(new TH.SpriteMaterial({ map: T3[k % 3], transparent: true, depthWrite: false, fog: false, opacity: pr.night ? .7 : .95 }));
        sp.position.copy(ctx.at(th, R, (tall ? s * .32 : rnd(12, 40)) + (pr.mist ? -6 : 0))); sp.scale.set(s, s * (tall ? 1 : .62), 1); sp.renderOrder = -13; far.add(sp); const v = rnd(.4, 1.2) * (k % 2 ? 1 : -1); ctx.upd((t, dt) => { sp.position.addScaledVector(r, v * dt); }); } }
    // partículas del ambiente
    const pk = opt.parts ?? pr.parts; if (pk) L.particles(ctx, pk, opt.nParts || ({ petal: 90, momiji: 70, snow: 260, fire: 70, motes: 60 }[pk] || 60), { area: opt.area });
  } catch (e) { console.warn('lujo', e); }
  return ctx; };
})();
