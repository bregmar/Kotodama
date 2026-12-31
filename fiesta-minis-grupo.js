// Kotodama: minijuegos de grupo de la Fiesta Kotodama (para todos, G.FZ_MINI). Diseños propios.
// Rastrillo Zen (territorio con palanca) y ¿Dónde está Tanuki? (seguir el sombrero que se revuelve).
// ===================== Kit de paisajes premium (G.FZ_SCN3, 2026-12-17) =====================
// Pedido de Mario: «escenarios deslumbrantes» en todos los minijuegos, como «Nube Veloz». Piezas baratas para iPad:
// cielo por shader (degradado, sol con halo, nubes pintadas, estrellas, luna), cordilleras en capas que se pierden en la
// bruma (con Fuji opcional), franjas de neblina, nubes pintadas en sprites, partículas por shader (pétalos, hojas de arce,
// nieve, luciérnagas, polvo de luz), rayos de luz, faroles que brillan, bosques con InstancedMesh y suelo con textura.
// localStorage.kFzScn3 = '0' lo apaga (vuelve el escenario automático de fiesta-escena.js).
(function () {
const G = K.games = K.games || {}, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);
const S3 = G.FZ_SCN3 = {};
S3.on = () => { try { return localStorage.kFzScn3 !== '0'; } catch (e) { return true; } };
S3.low = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const col = (c) => new (T().Color)(c);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rep) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping ?? 1000; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };
S3.cv = cv; S3.tex = tex;
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// corre fn(t, dt) mientras esta escena sea la activa
S3.tick = (st, sc, fn) => { const go = (t, dt) => { if (st.s !== sc) { const i = st.upd.indexOf(go); if (i >= 0) st.upd.splice(i, 1); return; } fn(t, dt); }; st.upd.push(go); };

// ---------- luces y bruma ----------
S3.light = (sc, o = {}) => { sc.children.forEach(l => { if (l.isHemisphereLight) { if (o.sky) l.color.set(o.sky); if (o.ground) l.groundColor.set(o.ground); if (o.hemi != null) l.intensity = o.hemi; }
    if (l.isDirectionalLight) { if (o.sunC) l.color.set(o.sunC); if (o.sun != null) l.intensity = o.sun; } });
  if (o.fog) sc.fog = new (T().Fog)(o.fog[0], o.fog[1], o.fog[2]); sc.background = o.bg ? col(o.bg) : null; };

// ---------- cielo ----------
S3.sky = (st, sc, o = {}) => { const TH = T(), U = { uT: { value: 0 }, uTop: { value: col(o.top || '#2f6fc4') }, uMid: { value: col(o.mid || '#86c0ee') }, uHor: { value: col(o.hor || '#ffe3c4') }, uLow: { value: col(o.low || o.hor || '#ffe3c4') },
    uSun: { value: new TH.Vector3(...(o.sun || [-.4, .16, -1])).normalize() }, uSunC: { value: col(o.sunC || '#fff1cc') }, uSunS: { value: o.sunS ?? 1 }, uHalo: { value: o.halo ?? 1 }, uDisc: { value: o.disc ?? 1 },
    uCl: { value: col(o.cloud || '#ffffff') }, uClS: { value: col(o.cloudS || '#a9b8d8') }, uClA: { value: o.clouds ?? .75 }, uClK: { value: o.cloudK ?? 1 }, uStar: { value: o.stars || 0 }, uMoon: { value: o.moon ? 1 : 0 } };
  const m = new TH.ShaderMaterial({ uniforms: U, side: TH.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }`,
    fragmentShader: NOISE + `uniform float uT, uSunS, uHalo, uDisc, uClA, uClK, uStar, uMoon; uniform vec3 uTop, uMid, uHor, uLow, uSun, uSunC, uCl, uClS; varying vec3 vD;
    void main(){ vec3 d = normalize(vD); float h = d.y;
      vec3 c = mix(uHor, uMid, smoothstep(.0, .26, h)); c = mix(c, uTop, smoothstep(.2, .92, h)); c = mix(c, uLow, smoothstep(0., -.22, h));
      float s = max(dot(d, uSun), 0.), a = acos(clamp(dot(d, uSun), -1., 1.));
      if (uStar > 0.) { vec3 q = d * 170.; vec3 i = floor(q); float r = fract(sin(dot(i, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float sz = length(fract(q) - .5);
        float tw = .55 + .45 * sin(uT * (1.5 + r * 3.) + r * 60.); c += vec3(.9, .92, 1.) * step(.982, r) * smoothstep(.16, .0, sz) * tw * uStar * smoothstep(.0, .35, h);
        c += vec3(.55, .5, .8) * pow(fbm(d.xz * 3. + 7.), 3.) * .25 * uStar * smoothstep(.1, .6, h); }
      vec2 p = d.xz / (max(h, 0.) + .1) * uClK; float n = fbm(p * 1.05 + vec2(uT * .008, 0.)), n2 = fbm(p * 2.7 - vec2(uT * .013, 0.));
      float cl = smoothstep(.5, .8, n * .78 + n2 * .34) * smoothstep(.0, .2, h) * uClA;
      vec3 cc = mix(uClS, uCl, smoothstep(.42, .95, n2 + (n - .5) * .5)); cc += uSunC * pow(s, 5.) * .65 * (1. - uMoon * .6);
      // halo, disco (sol o luna) y destello
      float halo = (exp(-a * a * 22.) * .55 + exp(-a * 3.2) * .22) * uHalo;
      float disc = smoothstep(.034 * uSunS, .027 * uSunS, a) * uDisc;
      vec3 dc = uMoon > .5 ? vec3(1., .97, .88) * (.78 + .22 * fbm(d.xy * 55. + 3.)) * 1.6 : uSunC * 2.6;
      c += uSunC * halo * (1. - cl * .5); c = mix(c, cc, cl); c = mix(c, dc, disc * (1. - cl * .85));
      gl_FragColor = vec4(c, 1.);` + OUT + `}` });
  const me = new TH.Mesh(new TH.SphereGeometry(340, 48, 24), m); me.renderOrder = -10; me.frustumCulled = false; me.onBeforeRender = (r, s, cam) => me.position.copy(cam.position); sc.add(me); sc.background = null;
  S3.tick(st, sc, (t) => { U.uT.value = t; }); me.userData.U = U; return me; };

// ---------- cordilleras en capas (perspectiva aérea) ----------
// layers: [{ r, h, col, rim, snow, seed, fuji: [ángulo, alto, ancho], a0, a1, y }]; haze = color de la bruma al pie
S3.ranges = (sc, o = {}) => { const TH = T(), g = new TH.Group(), haze = col(o.haze || '#dfe8f4'), sunA = o.sunA ?? -Math.PI / 2;
  (o.layers || []).forEach((L, li) => { const N = L.n || 260, a0 = L.a0 ?? -Math.PI, a1 = L.a1 ?? Math.PI, s = L.seed ?? li * 3.7, H = L.h, R = L.r, y0 = L.y ?? 0;
    const C0 = col(L.col), RIM = col(L.rim || L.col).lerp(col('#ffffff'), L.rim ? 0 : .18), SN = col(L.snowC || '#f6f4ff'), dark = C0.clone().multiplyScalar(.8), P = [], CL = [], I = [];
    const ridge = (a) => { let y = .46 + .24 * Math.sin(a * 2 + s) + .16 * Math.sin(a * 5.3 + s * 2.1) + .13 * (1 - Math.abs(Math.sin(a * 11.7 + s * 3.3))) + .06 * Math.sin(a * 29 + s) + .03 * Math.sin(a * 61 + s * 5);
      y *= H; if (L.fuji) { const [fa, fh, fw] = L.fuji; let d = Math.atan2(Math.sin(a - fa), Math.cos(a - fa)); const f = Math.max(0, 1 - Math.abs(d) / fw); const fy = fh * Math.min(1, Math.pow(f, 1.7) / Math.pow(.93, 1.7)); y = Math.max(y * (1 - f * .8), fy); }
      return Math.max(H * .06, y); };
    const ROWS = [1, .72, .45, .2, -0.0001], top = []; for (let i = 0; i <= N; i++) top.push(ridge(a0 + (a1 - a0) * i / N));
    const mx = Math.max(...top);
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, yt = top[i], sl = (top[Math.min(N, i + 1)] - top[Math.max(0, i - 1)]), lit = Math.sin(a - sunA) * Math.sign(sl) > 0;
      ROWS.forEach((k, j) => { const jit = j && j < ROWS.length - 1 ? Math.sin(i * 12.9 + j * 4.1 + s) * .05 : 0, y = j === ROWS.length - 1 ? -4 : yt * (k + jit), rr = R * (1 + (1 - k) * .03);
        P.push(Math.cos(a) * rr, y0 + y, Math.sin(a) * rr);
        const c = (lit ? RIM : C0).clone(); if (!lit) c.lerp(dark, .4); if (L.snow && y > mx * L.snow + Math.sin(i * 7.3 + s) * mx * .04) c.copy(lit ? SN : SN.clone().multiplyScalar(.82).lerp(C0, .25));
        c.lerp(haze, Math.pow(1 - Math.max(0, k), 1.6) * (L.mist ?? .85)); CL.push(c.r, c.g, c.b); });
      if (i < N) { const b = i * ROWS.length, n2 = (i + 1) * ROWS.length; for (let j = 0; j < ROWS.length - 1; j++) I.push(b + j, n2 + j, b + j + 1, n2 + j, n2 + j + 1, b + j + 1); } }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new TH.Float32BufferAttribute(CL, 3)); geo.setIndex(I);
    const m = new TH.Mesh(geo, new TH.MeshBasicMaterial({ vertexColors: true, fog: false, side: TH.DoubleSide })); m.renderOrder = -9 + li * .1; m.frustumCulled = false; g.add(m); });
  sc.add(g); return g; };

// ---------- franja de neblina (cilindro con degradado) ----------
S3.mist = (sc, o = {}) => { const TH = T(), t = tex(cv(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  const m = new TH.Mesh(new TH.CylinderGeometry(o.r || 200, o.r || 200, o.h || 30, 64, 1, true), new TH.MeshBasicMaterial({ map: t, color: col(o.col || '#ffffff'), transparent: true, opacity: o.a ?? .7, depthWrite: false, fog: false, side: TH.BackSide }));
  m.position.y = (o.y || 0) + (o.h || 30) / 2; m.renderOrder = o.ro ?? -8.5; sc.add(m); return m; };

// ---------- nubes pintadas (sprites con volumen) ----------
const cloudCanvas = (pal, W = 256, H = 160) => cv(W, H, (g) => { const blobs = [];
  for (let k = 0; k < 30; k++) { const x = W / 2 + (Math.random() - .5) * W * .64, y = H * .62 - Math.pow(Math.random(), .8) * H * .36, r = rnd(.1, .2) * W * (1 - Math.abs(x - W / 2) / W); if (y + r * .5 > H * .8) continue; blobs.push([x, y, r]); }
  blobs.forEach(([x, y, r]) => { const gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-atop'; const vg = g.createLinearGradient(0, H * .2, 0, H * .8); vg.addColorStop(0, pal[0]); vg.addColorStop(.55, pal[1]); vg.addColorStop(1, pal[2]); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  blobs.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { const sh = g.createRadialGradient(x + r * .25, y + r * .35, r * .1, x, y, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, pal[4]); g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const hl = g.createRadialGradient(x - r * .3, y - r * .4, 0, x - r * .3, y - r * .4, r * .8); hl.addColorStop(0, pal[3]); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over'; });
S3.PAL = { day: ['#ffffff', '#f1f4fb', '#b9c6dc', 'rgba(255,255,250,.9)', 'rgba(60,80,130,.22)'], gold: ['#fff5e2', '#ffd9b0', '#c99a9a', 'rgba(255,235,190,.9)', 'rgba(110,60,80,.25)'],
  dusk: ['#ffd7c0', '#e7a7b0', '#7a6a98', 'rgba(255,220,170,.8)', 'rgba(40,20,70,.3)'], night: ['#59628f', '#3a3f68', '#1d2040', 'rgba(190,200,255,.45)', 'rgba(5,5,25,.4)'], snow: ['#ffffff', '#eef1f8', '#c4ccdc', 'rgba(255,255,255,.9)', 'rgba(70,80,120,.2)'] };
S3.puffs = (st, sc, o = {}) => { const TH = T(), pal = o.pal || S3.PAL.day, texs = [0, 1, 2].map(() => tex(cloudCanvas(pal))), g = new TH.Group(), list = [];
  for (let k = 0; k < (o.n || 8); k++) { const a = (o.a0 ?? -Math.PI) + Math.random() * ((o.a1 ?? Math.PI) - (o.a0 ?? -Math.PI)), r = rnd(...(o.r || [180, 260])), s = rnd(...(o.s || [50, 90]));
    const sp = new TH.Sprite(new TH.SpriteMaterial({ map: texs[k % 3], transparent: true, depthWrite: false, fog: false, opacity: o.op ?? 1 })); sp.scale.set(s, s * .62, 1); sp.position.set(Math.cos(a) * r, rnd(...(o.y || [30, 70])), Math.sin(a) * r); sp.renderOrder = -8; g.add(sp); list.push([sp, a, r, rnd(.002, .006) * (o.drift ?? 1)]); }
  sc.add(g); S3.tick(st, sc, (t, dt) => list.forEach(L => { L[1] += L[3] * dt; L[0].position.x = Math.cos(L[1]) * L[2]; L[0].position.z = Math.sin(L[1]) * L[2]; })); return g; };

// ---------- partículas por shader (una sola llamada de dibujo) ----------
// kind: petal | leaf | snow | glow (luciérnagas, polvo de luz, chispas); box: [cx, cy, cz, sx, sy, sz]
const KIND = { petal: 0, leaf: 1, snow: 2, glow: 3 };
S3.motes = (st, sc, o = {}) => { const TH = T(), n = Math.round((o.n || 220) * (S3.low() ? .6 : 1)), [cx, cy, cz, sx, sy, sz] = o.box || [0, 5, 0, 30, 10, 30], cols = (o.cols || ['#ffb3cf']).map(col);
  const P = [], R = [], CL = []; for (let k = 0; k < n; k++) { P.push(rnd(-.5, .5) * sx, rnd(-.5, .5) * sy, rnd(-.5, .5) * sz); R.push(Math.random(), rnd(.6, 1.4), rnd(-1, 1), rnd(.6, 1.3)); const c = cols[k % cols.length]; CL.push(c.r, c.g, c.b); }
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); geo.setAttribute('aR', new TH.Float32BufferAttribute(R, 4)); geo.setAttribute('aC', new TH.Float32BufferAttribute(CL, 3));
  const glow = o.kind === 'glow', U = { uT: { value: 0 }, uS: { value: (o.size || .25) }, uPx: { value: 600 }, uBox: { value: new TH.Vector3(sx, sy, sz) }, uFall: { value: o.fall ?? .8 }, uWind: { value: o.wind ?? .5 }, uSway: { value: o.sway ?? .6 }, uA: { value: o.a ?? 1 } };
  const m = new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: glow ? TH.AdditiveBlending : TH.NormalBlending, defines: { KIND: KIND[o.kind || 'petal'] },
    vertexShader: `attribute vec4 aR; attribute vec3 aC; uniform float uT, uS, uPx, uFall, uWind, uSway; uniform vec3 uBox; varying vec3 vC; varying float vA, vRot;
      void main(){ vec3 p = position; float t = uT * aR.y + aR.x * 50.;
        #if KIND == 3
          p += vec3(sin(t * .7 + aR.x * 9.), sin(t * .53 + aR.z * 5.) * .6 + uT * uFall * aR.y * -.2, cos(t * .61 + aR.x * 4.)) * uSway; vA = .35 + .65 * pow(.5 + .5 * sin(t * 1.7 + aR.x * 30.), 3.);
        #else
          p.y -= uT * uFall * aR.y; p.x += uT * uWind * aR.y + sin(t * .9) * uSway; p.z += cos(t * .7) * uSway * .6; vA = 1.;
        #endif
        p = mod(p + uBox * .5, uBox) - uBox * .5; p += modelMatrix[3].xyz * 0.;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uS * aR.w * uPx / max(.5, -mv.z);
        float e = min(min(p.x + uBox.x * .5, uBox.x * .5 - p.x), min(p.y + uBox.y * .5, uBox.y * .5 - p.y)); vA *= smoothstep(0., uBox.y * .08, e);
        vC = aC; vRot = t * aR.z * .8; }`,
    fragmentShader: `uniform float uA; varying vec3 vC; varying float vA, vRot;
      void main(){ vec2 q = gl_PointCoord - .5; float c = cos(vRot), s = sin(vRot); q = mat2(c, -s, s, c) * q; float r = length(q), al;
        #if KIND == 0
          vec2 e = q * vec2(1.9, 1.2); al = smoothstep(.5, .42, length(e)) * (1. - smoothstep(.06, 0., abs(q.x)) * step(.3, q.y)); vec3 cc = mix(vC, vec3(1.), .35 - q.y * .5);
        #elif KIND == 1
          float an = atan(q.y, q.x); float lb = .2 + .26 * pow(abs(cos(an * 2.5)), 1.4); al = smoothstep(lb + .03, lb - .02, r); vec3 cc = vC * (.85 + .3 * (q.x + .5)); cc *= 1. - smoothstep(.02, 0., abs(q.x)) * .25;
        #elif KIND == 2
          al = smoothstep(.5, .1, r); vec3 cc = vC;
        #else
          al = exp(-r * r * 22.) + exp(-r * 7.) * .35; vec3 cc = vC * 1.6;
        #endif
        gl_FragColor = vec4(cc, al * vA * uA); if (gl_FragColor.a < .01) discard; }` });
  const pts = new TH.Points(geo, m); pts.position.set(cx, cy, cz); pts.frustumCulled = false; pts.renderOrder = 5; sc.add(pts);
  S3.tick(st, sc, (t) => { U.uT.value = t; U.uPx.value = (st.r.domElement.height || 800) * .55; }); return pts; };

// ---------- puntos de luz (halos de faroles) en una sola llamada ----------
S3.glows = (st, sc, pts, o = {}) => { const TH = T(), P = [], CL = [], c0 = col(o.col || '#ffb35a'); pts.forEach(p => { P.push(p[0], p[1], p[2]); const c = p[3] ? col(p[3]) : c0; CL.push(c.r, c.g, c.b); });
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new TH.Float32BufferAttribute(CL, 3));
  const m = new TH.PointsMaterial({ map: st.glow, size: o.size || 2, vertexColors: true, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: o.a ?? .8, fog: false, sizeAttenuation: true });
  const p = new TH.Points(geo, m); p.renderOrder = 6; sc.add(p); if (o.flick !== false) S3.tick(st, sc, (t) => { m.opacity = (o.a ?? .8) * (.88 + .12 * Math.sin(t * 7.3) * Math.sin(t * 3.1)); }); return p; };

// ---------- rayos de luz (haces suaves que entran entre los árboles) ----------
S3.rays = (st, sc, o = {}) => { const TH = T(), t = tex(cv(64, 256, (g, w, h) => { const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(.25, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, h); }));
  const g = new TH.Group(), dir = new TH.Vector3(...(o.dir || [.35, -1, .25])).normalize(), q = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, -1, 0), dir), list = [];
  for (let k = 0; k < (o.n || 6); k++) { const L = rnd(...(o.len || [18, 30])), w = rnd(...(o.w || [1.2, 3])), m = new TH.MeshBasicMaterial({ map: t, color: col(o.col || '#fff0c0'), transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending, fog: false, side: TH.DoubleSide });
    const r = new TH.Group(); [0, Math.PI / 2].forEach(ry => { const pl = new TH.Mesh(new TH.PlaneGeometry(w, L), m); pl.rotation.y = ry; pl.position.y = -L / 2; r.add(pl); });
    const at = o.pts ? o.pts[k % o.pts.length] : [rnd(-o.sx || -12, o.sx || 12), o.y || 16, rnd(-o.sz || -12, o.sz || 0)]; r.position.set(at[0], at[1], at[2]); r.quaternion.copy(q); g.add(r); list.push([m, rnd(0, 6), rnd(.2, .5)]); }
  sc.add(g); S3.tick(st, sc, (tt) => list.forEach(([m, ph, sp]) => { m.opacity = (o.a ?? .16) * (.55 + .45 * Math.sin(tt * sp + ph)); })); return g; };

// ---------- faroles de papel colgados en curva (brillan con el posproceso) ----------
S3.lanternLine = (st, sc, a, b, o = {}) => { const TH = T(), FX2 = G.FZ_FX2, n = o.n || 8, sag = o.sag ?? 1.2, r = o.r || .32, B = FX2.B(), R = FX2.B(), pts = [], cs = o.cols || [0xd8261c, 0xe8d6b0];
  const at = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u];
  for (let k = 0; k < 24; k++) R.seg(at(k / 24), at((k + 1) / 24), .02, 0, 0x2a2018, 'cyl6');
  for (let k = 0; k < n; k++) { const u = (k + .5) / n, p = at(u), c = cs[k % cs.length], y = p[1] - r * 1.5;
    R.seg(p, [p[0], y + r * 1.25, p[2]], .012, 0, 0x2a2018, 'cyl6'); R.add('cyl12', p[0], y + r * 1.22, p[2], r * 1.1, r * .22, r * 1.1, 0x1c1814).add('cyl12', p[0], y - r * 1.22, p[2], r * 1.1, r * .22, r * 1.1, 0x1c1814);
    B.add('sph', p[0], y, p[2], r * 2, r * 2.5, r * 2, c); for (let j = -2; j <= 2; j++) B.add('cyl12', p[0], y + j * r * .45, p[2], r * 2.04 * Math.cos(j / 3.2), .02, r * 2.04 * Math.cos(j / 3.2), FX2.shade(c, -.15));
    pts.push([p[0], y, p[2], c === 0xe8d6b0 ? '#ffd890' : '#ff7a3a']); }
  const g = new TH.Group(); g.add(R.mesh({ cast: false })); const lm = B.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true, color: new TH.Color(o.lum || 1.3, o.lum || 1.3, o.lum || 1.3) }) }); g.add(lm);
  sc.add(g); if (o.halo !== false) S3.glows(st, sc, pts, { size: r * 7, a: .55 }); return g; };

// ---------- bosque: copias con InstancedMesh (una llamada por variante) ----------
// make() → árbol (Group con mallas); pos: [[x, z, s, ry]]
S3.grove = (sc, make, pos, o = {}) => { const TH = T(), nv = Math.min(o.variants || 3, pos.length), vars = Array.from({ length: nv }, make), g = new TH.Group(), M4 = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0);
  vars.forEach((v, vi) => { const mine = pos.filter((_, k) => k % nv === vi); if (!mine.length) return; v.updateMatrixWorld(true);
    v.traverse(me => { if (!me.isMesh) return; const im = new TH.InstancedMesh(me.geometry, me.material, mine.length);
      mine.forEach(([x, z, s = 1, ry = Math.random() * 6.28, y = 0], k) => { q.setFromAxisAngle(up, ry); M4.compose(new TH.Vector3(x, y, z), q, new TH.Vector3(s, s, s)).multiply(me.matrixWorld); im.setMatrixAt(k, M4); });
      im.castShadow = o.cast ?? false; im.receiveShadow = true; im.computeBoundingSphere && im.computeBoundingSphere(); im.frustumCulled = false; g.add(im); }); });
  sc.add(g); return g; };
// posiciones al azar en un anillo (a0..a1) que no caen donde skip(x, z)
S3.ring = (n, r0, r1, o = {}) => { const out = []; let tries = 0; while (out.length < n && tries++ < n * 30) { const a = (o.a0 ?? -Math.PI) + Math.random() * ((o.a1 ?? Math.PI) - (o.a0 ?? -Math.PI)), r = rnd(r0, r1), x = (o.cx || 0) + Math.cos(a) * r, z = (o.cz || 0) + Math.sin(a) * r;
    if (o.skip && o.skip(x, z)) continue; if (o.gap && out.some(p => Math.hypot(p[0] - x, p[1] - z) < o.gap)) continue; out.push([x, z, rnd(...(o.s || [.9, 1.3]))]); } return out; };

// ---------- suelo grande con textura (pasto, musgo, grava, nieve, tierra) que se funde con la bruma ----------
S3.groundTex = (kind, base, rep = 30) => { const c0 = col(base), hsl = {}; c0.getHSL(hsl, 'srgb'); const css = (dl, ds = 0, dh = 0) => `hsl(${((hsl.h + dh) * 360) % 360},${Math.max(0, Math.min(100, (hsl.s + ds) * 100))}%,${Math.max(0, Math.min(100, (hsl.l + dl) * 100))}%)`;
  return tex(cv(256, 256, (g, w, h) => { g.fillStyle = css(0); g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = Math.random() * w, y = Math.random() * h; g.fillStyle = css(rnd(-.07, .07), rnd(-.05, .05), rnd(-.015, .015)); g.globalAlpha = rnd(.25, .7);
      if (kind === 'grass' || kind === 'moss') { g.fillRect(x, y, 1.2, rnd(2, kind === 'grass' ? 6 : 3)); } else if (kind === 'gravel') { g.beginPath(); g.arc(x, y, rnd(.6, 1.8), 0, 7); g.fill(); } else if (kind === 'stone') { if (k < 64) { const sx = (k % 8) * 32 + (Math.floor(k / 8) % 2) * 16, sy = Math.floor(k / 8) * 32; g.globalAlpha = .5; g.fillStyle = css(rnd(-.06, .05)); g.fillRect(sx + 1, sy + 1, 30, 30); g.globalAlpha = .22; g.strokeStyle = 'rgb(40,30,30)'; g.lineWidth = 1.5; g.strokeRect(sx, sy, 32, 32); g.strokeRect(sx - 256, sy, 32, 32); } g.fillRect(x, y, 1.5, 1.5); } else if (kind === 'snow') { g.globalAlpha = rnd(.08, .25); g.beginPath(); g.arc(x, y, rnd(1, 6), 0, 7); g.fill(); } else { g.fillRect(x, y, rnd(1, 3), rnd(1, 3)); } }
    g.globalAlpha = 1; for (let k = 0; k < 26; k++) { const x = Math.random() * w, y = Math.random() * h, r = rnd(14, 44), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, kind === 'snow' ? 'rgba(150,170,220,.12)' : 'rgba(0,0,0,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }), rep); };
S3.ground = (sc, o = {}) => { const TH = T(), R = o.r || 300, geo = new TH.RingGeometry(o.r0 || 0.01, R, 72, 14), p = geo.attributes.position, cl = [], haze = col(o.haze || '#dfe8f4'), base = col('#ffffff');
  for (let k = 0; k < p.count; k++) { const d = Math.hypot(p.getX(k), p.getY(k)), f = Math.max(0, Math.min(1, (d - (o.fade0 || 40)) / ((o.fade1 || 160) - (o.fade0 || 40)))), c = base.clone().lerp(haze, f * f); cl.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k) / 8, p.getY(k) / 8);
  const t = S3.groundTex(o.kind || 'grass', o.col || '#6a9a4a', 1); const m = new TH.Mesh(geo, new TH.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(o.x || 0, o.y ?? -.02, o.z || 0); m.receiveShadow = true; sc.add(m); return m; };
// vuelve invisibles los suelos planos que puso el juego (F.floor) para que mande el nuestro
S3.hideFloors = (sc, minSize = 40) => sc.children.forEach(o => { const P = o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters; if (P && P.width >= minSize && Math.abs(o.rotation.x + Math.PI / 2) < .01) o.visible = false; });

// ---------- silueta: objeto pintado de un solo color sin luz (lejos, en la bruma) ----------
S3.silhouette = (obj, c) => { const m = new (T().MeshBasicMaterial)({ color: col(c), fog: false }); obj.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; } }); return obj; };

// ---------- fuegos artificiales (hanabi) en el cielo: estallidos por shader que se reciclan ----------
S3.fireworks = (st, sc, o = {}) => { const TH = T(), n = S3.low() ? 90 : 150, cols = (o.cols || ['#ff4a5a', '#ffd84a', '#5ad0ff', '#ff8af0', '#9aff7a', '#ffffff']).map(col), list = [];
  for (let k = 0; k < (o.k || 4); k++) { const P = [], D = []; for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u); P.push(0, 0, 0); D.push(r * Math.cos(a), u, r * Math.sin(a), rnd(.85, 1)); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); geo.setAttribute('aD', new TH.Float32BufferAttribute(D, 4));
    const U = { uT: { value: 99 }, uR: { value: 14 }, uC: { value: new TH.Color(1, 1, 1) }, uC2: { value: new TH.Color(1, 1, 1) }, uPx: { value: 600 }, uS: { value: o.size || 1.1 } };
    const m = new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: TH.AdditiveBlending,
      vertexShader: `attribute vec4 aD; uniform float uT, uR, uPx, uS; varying float vA, vK;
        void main(){ float e = 1. - exp(-uT * 2.6); vec3 p = aD.xyz * uR * aD.w * e; p.y -= uT * uT * 1.6; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
          vA = clamp(1. - uT / 2.4, 0., 1.) * (uT < 0. ? 0. : 1.); vA *= .6 + .4 * sin(uT * 30. + aD.w * 80.); vK = e; gl_PointSize = uS * uPx / max(1., -mv.z) * (1.3 - e * .5); }`,
      fragmentShader: `uniform vec3 uC, uC2; varying float vA, vK; void main(){ float r = length(gl_PointCoord - .5); float a = exp(-r * r * 26.) + exp(-r * 8.) * .3; gl_FragColor = vec4(mix(vec3(1.), mix(uC, uC2, vK), clamp(vK * 1.4, 0., 1.)) * 1.8, a * vA); if (gl_FragColor.a < .01) discard; }` });
    const p = new TH.Points(geo, m); p.frustumCulled = false; p.renderOrder = -7; sc.add(p); list.push({ p, U, at: rnd(.2, 3) + k * .9 }); }
  // destello que ilumina el cielo un instante
  S3.tick(st, sc, (t, dt) => list.forEach(F => { F.U.uPx.value = (st.r.domElement.height || 800) * .55; F.U.uT.value += dt; if (F.U.uT.value > 2.6 + F.at) { F.at = rnd(.3, 2.2); F.U.uT.value = 0; const a = rnd(...(o.a || [-2.2, -.95])), r = rnd(...(o.r || [110, 160]));
      F.p.position.set(Math.cos(a) * r, rnd(...(o.y || [30, 55])), Math.sin(a) * r); F.U.uR.value = rnd(9, 16); F.U.uC.value.copy(cols[ri(cols.length)]); F.U.uC2.value.copy(cols[ri(cols.length)]); if (o.boom) o.boom(F.p.position); } })); return list; };
// ---------- charcos de luz cálida en el suelo (bajo faroles y puestos) ----------
S3.pools = (sc, pts, o = {}) => { const TH = T(), t = S3._pool || (S3._pool = tex(cv(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); })));
  const g = new TH.Group(); pts.forEach(p => { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: t, color: col(p[3] || o.col || '#ff9a40'), transparent: true, opacity: p[4] ?? o.a ?? .35, depthWrite: false, blending: TH.AdditiveBlending, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p[0], o.y ?? .04, p[2]); m.scale.setScalar(p[1] || o.r || 6); g.add(m); }); sc.add(g); return g; };
// ---------- nobori: estandarte vertical con kanji (festivales, sumo, santuarios) ----------
S3.nobori = (txt, o = {}) => { const TH = T(), bg = o.bg || '#c8202a', fg = o.fg || '#ffffff', h = o.h || 3.2, w = h * .3, g = new TH.Group();
  const t = tex(cv(96, 320, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = o.edge || 'rgba(255,255,255,.9)'; c.fillRect(0, 0, W, 14); c.fillRect(0, 0, 6, H); for (let k = 0; k < 5; k++) c.fillRect(W - 6, k * 64 + 10, 6, 40);
    c.fillStyle = fg; c.font = `900 ${Math.floor(W * .72)}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [...txt]; L.forEach((ch, k) => c.fillText(ch, W / 2 + 2, 40 + (H - 60) * (k + .5) / L.length)); }));
  const pole = new TH.Mesh(new TH.CylinderGeometry(.04, .05, h + .9, 6), new TH.MeshStandardMaterial({ color: 0x3a2a1a, roughness: .7 })); pole.position.y = (h + .9) / 2; g.add(pole);
  const fl = new TH.Mesh(new TH.PlaneGeometry(w, h, 1, 6), new TH.MeshStandardMaterial({ map: t, side: TH.DoubleSide, roughness: .9 })); fl.position.set(w / 2 + .05, h / 2 + .55, 0); fl.castShadow = true; g.add(fl);
  const bar = new TH.Mesh(new TH.CylinderGeometry(.025, .025, w + .1, 5), pole.material); bar.rotation.z = Math.PI / 2; bar.position.set(w / 2 + .05, h + .55, 0); g.add(bar);
  const ph = Math.random() * 6, P = fl.geometry.attributes.position, P0 = P.array.slice(); fl.onBeforeRender = () => { const t2 = performance.now() / 1000; for (let k = 0; k < P.count; k++) { const y = P0[k * 3 + 1], x = P0[k * 3]; P.array[k * 3 + 2] = Math.sin(t2 * 2.2 + y * 1.3 + ph) * .06 * (x / w + .5); } P.needsUpdate = true; };
  return g; };
// ---------- piedra de jardín tōrō que brilla de noche o al atardecer ----------
S3.toro = (o = {}) => { const TH = T(), FX2 = G.FZ_FX2, B = FX2.B(), s = o.s || 1, st = o.stone || 0x9a958a;
  B.add('cyl6', 0, .06 * s, 0, .9 * s, .12 * s, .9 * s, FX2.shade(st, -.05)).add('cyl6', 0, .55 * s, 0, .28 * s, .9 * s, .28 * s, st).add('cyl6', 0, 1.05 * s, 0, .7 * s, .14 * s, .7 * s, st);
  [[0, .3], [Math.PI / 2, .3]].forEach(([ry]) => { B.add('box', 0, 1.33 * s, 0, .5 * s, .4 * s, .12 * s, st, ry); });
  B.add('cone', 0, 1.75 * s, 0, 1.05 * s, .45 * s, 1.05 * s, FX2.shade(st, -.03)).add('sph', 0, 2.03 * s, 0, .18 * s, .22 * s, .18 * s, st);
  const g = new TH.Group(); g.add(B.mesh({ noise: .08 })); const L = new TH.Mesh(new TH.BoxGeometry(.38 * s, .3 * s, .38 * s), new TH.MeshBasicMaterial({ color: new TH.Color(o.lum || 2.2, (o.lum || 2.2) * .7, (o.lum || 2.2) * .32) })); L.position.y = 1.33 * s; g.add(L); g.userData.light = [0, 1.33 * s, 0]; return g; };
})();

(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const ov = () => document.getElementById('fzov');
const hexOf = (c) => parseInt(String(c).slice(1), 16);

// torno (el three.js recortado no trae LatheGeometry): gira un perfil [[r, y], …] alrededor del eje Y (como en fiesta-minis-bola.js)
const lathe = (pts, seg = 48) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const cvs = (w, h, f) => G.FZ_SCN3.cv(w, h, f), txr = (c, o = {}) => { const t = G.FZ_SCN3.tex(c); if (o.data) t.colorSpace = ''; if (o.rep) { t.wrapS = t.wrapT = T().RepeatWrapping ?? 1000; t.repeat.set(...o.rep); } return t; };
const KIT = {}; // texturas y materiales compartidos (se crean una vez)
// madera de hinoki con vetas, nudos y poro (para el marco del jardín y los rastrillos)
const woodMat = () => KIT.wood || (KIT.wood = (() => { const c = cvs(512, 64, (g, w, h) => { g.fillStyle = '#b07f48'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 46; k++) { const y0 = Math.random() * h, a = rnd(1, 4), f = rnd(.006, .02), ph = rnd(0, 6); g.strokeStyle = Math.random() < .55 ? `rgba(110,66,30,${rnd(.15, .45)})` : `rgba(235,196,140,${rnd(.15, .35)})`; g.lineWidth = rnd(.6, 2.2); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * a); g.stroke(); }
    for (let k = 0; k < 3; k++) { const x = rnd(40, w - 40), y = rnd(10, h - 10); for (let r = 9; r > 1; r -= 2) { g.strokeStyle = `rgba(90,50,20,${.35 - r * .02})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, r * 2.2, r * .8, 0, 0, 7); g.stroke(); } }
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(70,40,15,${rnd(.05, .2)})`; g.fillRect(Math.random() * w, Math.random() * h, rnd(2, 6), .8); } });
  return new (T().MeshStandardMaterial)({ map: txr(c), bumpMap: txr(c, { data: 1 }), bumpScale: 1.2, roughness: .62, color: 0xffffff }); })());
// granito moteado (para las rocas: se multiplica con el color de cada vértice)
const graniteTex = () => KIT.gran || (KIT.gran = txr(cvs(256, 256, (g, w, h) => { g.fillStyle = '#d4d0c8'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 160; k++) { const x = Math.random() * w, y = Math.random() * h, r = rnd(6, 26), gr = g.createRadialGradient(x, y, 0, x, y, r), v = ri(2) ? '255,255,250' : '120,115,105'; gr.addColorStop(0, `rgba(${v},.22)`); gr.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let k = 0; k < 5000; k++) { const v = Math.random(); g.fillStyle = v < .45 ? `rgba(40,38,36,${rnd(.2, .6)})` : v < .8 ? `rgba(255,255,255,${rnd(.2, .6)})` : `rgba(150,120,95,${rnd(.2, .5)})`; const s = rnd(.8, 2.4); g.fillRect(Math.random() * w, Math.random() * h, s, s); } }), { rep: [1, 1] }));
// roca natural de jardín: icosaedro soldado y deformado con ruido (sin facetas), base aplanada, musgo arriba por color de vértice
const zenRock = (r, o = {}) => { const TH = T(), sd = o.seed ?? rnd(0, 100), g0 = new TH.IcosahedronGeometry(1, o.det ?? 3), P = g0.attributes.position, key = {}, pos = [], idx = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4); let j = key[k]; if (j == null) { j = key[k] = pos.length / 3; pos.push(x, y, z); } idx.push(j); }
  g0.dispose(); const nz = (x, y, z) => Math.sin(x * 1.9 + sd) * Math.sin(y * 2.3 + sd * 1.3) * Math.sin(z * 2.1 + sd * .7) * .55 + Math.sin(x * 4.7 + y * 3.9 + sd * 2) * .13 + Math.sin(z * 6.1 - x * 5.3 + sd) * .08 + Math.sin(y * 11 + z * 9 + x * 3 + sd) * .03;
  const sx = o.sx ?? 1.15, sy = o.sy ?? .72, sz = o.sz ?? .9, cav = [];
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2], n = nz(x, y, z), d = 1 + n * .5; cav.push(n); let Y = y * d * sy; const fl = -.22 * sy; if (Y < fl) Y = fl + (Y - fl) * .12; pos[i] = x * d * sx * r; pos[i + 1] = (Y + .22 * sy) * r; pos[i + 2] = z * d * sz * r; }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const N = g.attributes.normal, cols = [], uvs = [], cA = new TH.Color(o.dark || 0x6a6763), cB = new TH.Color(o.light || 0xb4b0a8), mo1 = new TH.Color(0x3f6e22), mo2 = new TH.Color(0x7aa43c), tmp = new TH.Color(), mz = o.moss ?? 1;
  for (let i = 0, v = 0; i < pos.length; i += 3, v++) { const x = pos[i], y = pos[i + 1], z = pos[i + 2], ny = N.getY(v), n = cav[v];
    tmp.copy(cA).lerp(cB, Math.min(1, Math.max(0, .55 + n * 1.6 + (Math.random() - .5) * .12))); tmp.multiplyScalar(.75 + .25 * Math.min(1, y / (r * .25))); // más oscura al pie (húmeda)
    const m = Math.min(1, Math.max(0, (ny - .74 + Math.sin(x * 7 / r + sd) * Math.sin(z * 6 / r + sd) * .3 + n * .6) * 3)) * mz * .9; if (m > 0) tmp.lerp(mo1.clone().lerp(mo2, Math.random() * .7), m);
    cols.push(tmp.r, tmp.g, tmp.b); uvs.push((x + z * .6) / r * .45, (y + z * .4) / r * .45); }
  g.setAttribute('color', new TH.Float32BufferAttribute(cols, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
  const m = new TH.Mesh(g, KIT.rockM || (KIT.rockM = new TH.MeshStandardMaterial({ vertexColors: true, map: graniteTex(), bumpMap: graniteTex(), bumpScale: 1.6, roughness: .88 }))); m.castShadow = m.receiveShadow = true; m.rotation.y = rnd(0, 6.3); return m; };

// ---------- tablero premium del Rastrillo Zen: grava blanca rastrillada pintada en un lienzo (color + relieve) ----------
// Sin rastrillar: surcos rectos y ondas concéntricas alrededor de las rocas. Al pasar un jugador, la casilla queda con surcos
// ondulados en la dirección en que iba, teñidos suavemente de su color (los surcos empatan de una casilla a otra).
const zenBoard = (sc, N, ROCKS) => { const TH = T(), H = N / 2, CS = 64, BS = 32, PX = N * CS, BX = N * BS, SP = .125, W8 = Math.PI * 2 / 1.25;
  const mk = (w) => { const c = document.createElement('canvas'); c.width = c.height = w; return c; };
  const cC = mk(PX), cB = mk(BX), base = mk(PX), baseB = mk(BX), gC = cC.getContext('2d'), gB = cB.getContext('2d');
  // trazo de surcos en coordenadas del mundo (s = px por unidad); ond: ondulados; dir 0 = corren a lo largo de x, 1 = a lo largo de z
  const lines = (g, s, x0, z0, x1, z1, ond, dir, off) => { const A = ond ? .05 : 0, [a0, a1, b0, b1] = dir ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    g.beginPath(); for (let b = Math.floor(b0 / SP) * SP - SP; b <= b1 + SP; b += SP) { let first = true; for (let a = a0 - .05; a <= a1 + .06; a += .05) { const bb = b + A * Math.sin(a * W8) + off, X = dir ? bb : a, Z = dir ? a : bb; if (first) { g.moveTo((X + H) * s, (Z + H) * s); first = false; } else g.lineTo((X + H) * s, (Z + H) * s); } } g.stroke(); };
  const rings = (g, s, x, z, r) => { g.beginPath(); for (let rr = r + .08; rr < r + .62; rr += SP) { g.moveTo((x + H + rr) * s, (z + H) * s); g.arc((x + H) * s, (z + H) * s, rr * s, 0, Math.PI * 2); } g.stroke(); };
  // surcos con luz: sombra abajo, brillo arriba (color) y valle oscuro (relieve)
  const shade = (g, s, fn, dir, sh, hi, off = 0) => { const d = s * SP * .14; g.lineCap = 'round'; g.lineWidth = s * SP * .42; g.strokeStyle = sh; g.save(); g.translate(dir ? d : 0, dir ? 0 : d); fn(g, s); g.restore(); g.lineWidth = s * SP * .24; g.strokeStyle = hi; g.save(); g.translate(dir ? -d : 0, dir ? 0 : -d); fn(g, s); g.restore(); };
  const bump = (g, s, fn) => { g.lineCap = 'round'; g.lineWidth = s * SP * .55; g.strokeStyle = 'rgba(40,40,40,.55)'; fn(g, s); g.lineWidth = s * SP * .28; g.strokeStyle = 'rgba(0,0,0,.7)'; fn(g, s); };
  const noRocks = (g, s) => { g.beginPath(); g.rect(0, 0, N * s, N * s); ROCKS.forEach(([x, z, r]) => { g.moveTo((x + H + r + .62) * s, (z + H) * s); g.arc((x + H) * s, (z + H) * s, (r + .62) * s, 0, Math.PI * 2); }); g.clip('evenodd'); };
  { const g = base.getContext('2d'); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, PX, PX); // grano de la grava (granito blanco triturado)
    for (let k = 0; k < 22000; k++) { const v = Math.random(), s = rnd(.8, 2.6); g.fillStyle = v < .4 ? `rgba(150,140,120,${rnd(.15, .45)})` : v < .85 ? `rgba(255,255,252,${rnd(.3, .8)})` : `rgba(95,90,82,${rnd(.2, .5)})`; g.fillRect(Math.random() * PX, Math.random() * PX, s, s); }
    const sh = 'rgba(120,105,80,.32)', hi = 'rgba(255,254,248,.75)';
    g.save(); noRocks(g, CS); shade(g, CS, (gg, s) => lines(gg, s, -H, -H, H, H, 0, 0, 0), 0, sh, hi); g.restore();
    ROCKS.forEach(([x, z, r]) => { g.save(); g.beginPath(); g.arc((x + H) * CS, (z + H) * CS, (r + .62) * CS, 0, 7); g.clip(); shade(g, CS, (gg, s) => rings(gg, s, x, z, r), 0, sh, hi); g.restore(); });
    const b = baseB.getContext('2d'); b.fillStyle = '#9a9a9a'; b.fillRect(0, 0, BX, BX); for (let k = 0; k < 6000; k++) { b.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.4)'; b.fillRect(Math.random() * BX, Math.random() * BX, 1, 1); }
    b.save(); noRocks(b, BS); bump(b, BS, (gg, s) => lines(gg, s, -H, -H, H, H, 0, 0, 0)); b.restore();
    ROCKS.forEach(([x, z, r]) => { b.save(); b.beginPath(); b.arc((x + H) * BS, (z + H) * BS, (r + .62) * BS, 0, 7); b.clip(); bump(b, BS, (gg, s) => rings(gg, s, x, z, r)); b.restore(); }); }
  // Un rombo de piedra marca cada parcela libre, hasta el primer barrido.
  gC.drawImage(base, 0, 0); gB.drawImage(baseB, 0, 0);
  const guia = gC;
  guia.save();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = c + .5, z = r + .5;
    if (ROCKS.some(([rx,rz,rr]) => Math.hypot(x-H-rx,z-H-rz) < rr+.1)) continue;
    guia.save();
    guia.translate(x*CS,z*CS);
    guia.rotate(Math.PI/4);
    guia.fillStyle = '#967447';
    guia.fillRect(-.088*CS,-.088*CS,.176*CS,.176*CS);
    guia.fillStyle = '#fff4cb';
    guia.fillRect(-.053*CS,-.053*CS,.106*CS,.106*CS);
    guia.restore();
  }
  guia.restore();
  const tC = txr(cC), tB = txr(cB, { data: 1 }); tC.anisotropy = 8;
  const plane = new TH.Mesh(new TH.PlaneGeometry(N, N), new TH.MeshStandardMaterial({ map: tC, bumpMap: tB, bumpScale: 2.2, roughness: .96 })); plane.rotation.x = -Math.PI / 2; plane.position.y = .3; plane.receiveShadow = true; sc.add(plane);
  const slab = mesh(new TH.BoxGeometry(N, .3, N), Mt(0xd9d0bc, { roughness: 1 })); slab.position.y = .148; slab.castShadow = false; sc.add(slab);
  // marco de madera de hinoki con esquinas ensambladas y clavijas de bronce
  const wm = woodMat(), FW = .34, FH = .44, L = N + FW * 2;
  [[0, H + FW / 2, L + .16, 0], [0, -H - FW / 2, L + .16, 0], [H + FW / 2, 0, N, 1], [-H - FW / 2, 0, N, 1]].forEach(([x, z, l, v]) => { const b = mesh(new TH.BoxGeometry(l, v ? FH - .04 : FH, FW), wm); b.position.set(x, (v ? FH - .04 : FH) / 2, z); if (v) b.rotation.y = Math.PI / 2; sc.add(b);
    const cap = mesh(new TH.BoxGeometry(l + .02, .035, FW + .04), wm); cap.position.set(x, (v ? FH - .04 : FH) + .012, z); if (v) cap.rotation.y = Math.PI / 2; sc.add(cap); });
  const pegM = Mt(0x8a6a32, { metalness: .8, roughness: .35 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const pg = mesh(new TH.CylinderGeometry(.06, .06, .05, 14), pegM); pg.position.set(a * (H + FW / 2), FH + .04, b * (H + FW / 2)); sc.add(pg); });
  // pintar: la casilla aparece con un barrido suave (alfa 0 → 1)
  const anim = new Map(), dirty = { v: false };
  const draw = (cell, a) => { const c = Math.round(cell.x - .5 + H), r = Math.round(cell.z - .5 + H), x0 = c - H, z0 = r - H;
    gC.drawImage(base, c * CS, r * CS, CS, CS, c * CS, r * CS, CS, CS); gB.drawImage(baseB, c * BS, r * BS, BS, BS, c * BS, r * BS, BS, BS);
    if (cell.own >= 0 && cell.tint) { const fn = (gg, s) => lines(gg, s, x0, z0, x0 + 1, z0 + 1, 1, cell.dir, 0);
      gC.save(); gC.beginPath(); gC.rect(c * CS, r * CS, CS, CS); gC.clip(); gC.globalAlpha = a; gC.globalCompositeOperation = 'multiply'; gC.fillStyle = cell.tint[0]; gC.fillRect(c * CS, r * CS, CS, CS); gC.globalCompositeOperation = 'source-over';
      gC.fillStyle = 'rgba(239,233,220,.55)'; gC.fillRect(c * CS, r * CS, CS, CS); gC.globalCompositeOperation = 'multiply'; gC.fillStyle = cell.tint[1]; gC.fillRect(c * CS, r * CS, CS, CS); gC.globalCompositeOperation = 'source-over';
      shade(gC, CS, fn, cell.dir, cell.tint[2], 'rgba(255,253,246,.8)'); gC.restore();
      gB.save(); gB.beginPath(); gB.rect(c * BS, r * BS, BS, BS); gB.clip(); gB.globalAlpha = a; gB.fillStyle = '#9a9a9a'; gB.fillRect(c * BS, r * BS, BS, BS); bump(gB, BS, fn); gB.restore(); }
    dirty.v = true; };
  const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255], mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
  let sube = false; // subir la grava un cuadro sí y otro no: dos lienzos enteros
  return { tint: (hex) => { const c = rgb(hex), W = [255, 255, 255]; return [`rgb(${mix(c, W, .2)})`, `rgb(${mix(c, W, .45)})`, `rgba(${mix(c, [0, 0, 0], .35)},.42)`]; },
    paint: (cell) => anim.set(cell, 0),
    update: (dt) => { anim.forEach((a, cell) => { a = Math.min(1, a + dt * 5); draw(cell, a); if (a >= 1) anim.delete(cell); else anim.set(cell, a); }); if (dirty.v && ((sube = !sube) || !anim.size)) { tC.needsUpdate = tB.needsUpdate = true; dirty.v = false; } } }; };
// rastrillo de madera (kumade de jardín zen) con púas, amarre del color del jugador y mango pulido
const zenRakeTool = (hex) => { const TH = T(), g = new TH.Group(), wm = woodMat(), cm = Mt(hex, { roughness: .45 }), hd = new TH.Vector3(0, .075, .62), gp = new TH.Vector3(.1, .66, .06), dv = gp.clone().sub(hd), L = dv.length() + .32;
  const hn = mesh(new TH.CylinderGeometry(.026, .03, L, 10), wm); hn.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), dv.clone().normalize()); hn.position.copy(hd).addScaledVector(dv.clone().normalize(), L / 2); g.add(hn);
  const wrap = mesh(new TH.CylinderGeometry(.036, .036, .16, 12), cm); wrap.quaternion.copy(hn.quaternion); wrap.position.copy(hd).addScaledVector(dv.clone().normalize(), dv.length() - .02); g.add(wrap);
  const bar = mesh(new TH.BoxGeometry(.74, .06, .07), wm); bar.position.copy(hd); g.add(bar); const band = mesh(new TH.BoxGeometry(.2, .068, .078), cm); band.position.copy(hd); g.add(band);
  const tg = new TH.BoxGeometry(.024, .11, .026); for (let k = 0; k < 11; k++) { const t = mesh(tg, wm); t.position.set(-.33 + k * .066, hd.y - .07, hd.z + .01); t.rotation.x = .25; g.add(t); }
  return g; };

// ---------- ¿Dónde está Tanuki?: sombrero kasa de paja tejida y mesa con mantel de brocado ----------
// paja: tiras radiales en tejido de canasta, costuras en anillos y ribete oscuro en el ala (v = 0 en el ala, 1 en la punta)
const strawTex = () => KIT.straw || (KIT.straw = (() => { const c = cvs(512, 256, (g, w, h) => { g.fillStyle = '#c99f58'; g.fillRect(0, 0, w, h); const P = ['#dcb86c', '#cfa65c', '#e6c983', '#c09048', '#d4ae66'], SW = 8, SH = 14;
    for (let x = 0; x < w; x += SW) { const base = P[ri(P.length)]; for (let y = 0, j = 0; y < h; y += SH, j++) { const up = ((x / SW) + j) % 2 === 0; g.fillStyle = base; g.fillRect(x, y, SW, SH); const gr = g.createLinearGradient(0, y, 0, y + SH);
      if (up) { gr.addColorStop(0, 'rgba(255,240,200,.55)'); gr.addColorStop(.5, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(80,50,15,.4)'); } else { gr.addColorStop(0, 'rgba(70,45,15,.45)'); gr.addColorStop(.5, 'rgba(70,45,15,.12)'); gr.addColorStop(1, 'rgba(70,45,15,.3)'); }
      g.fillStyle = gr; g.fillRect(x, y, SW, SH); g.fillStyle = 'rgba(70,45,15,.45)'; g.fillRect(x, y, 1, SH); g.fillStyle = 'rgba(255,235,190,.35)'; g.fillRect(x + 1, y, 1, SH); } }
    for (let k = 0; k < 700; k++) { g.strokeStyle = Math.random() < .5 ? 'rgba(255,240,200,.35)' : 'rgba(90,60,20,.3)'; g.lineWidth = .7; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-1, 1), y + rnd(6, 18)); g.stroke(); }
    for (let y = 40; y < h - 20; y += 46) { g.fillStyle = 'rgba(90,55,20,.75)'; g.fillRect(0, y, w, 3); for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(240,215,160,.8)'; g.fillRect(x, y - 2, 4, 2); g.fillStyle = 'rgba(60,35,10,.6)'; g.fillRect(x + 4, y + 3, 4, 2); } }
    const gr = g.createLinearGradient(0, h - 16, 0, h); gr.addColorStop(0, 'rgba(70,40,12,0)'); gr.addColorStop(.5, 'rgba(70,40,12,.7)'); gr.addColorStop(1, 'rgba(50,28,8,.9)'); g.fillStyle = gr; g.fillRect(0, h - 16, w, 16); });
  return { map: txr(c), bump: txr(c, { data: 1 }) }; })());
const kasaHat = () => { const TH = T(), g = new TH.Group(), S = strawTex(), R0 = .74, HT = .9;
  const prof = (t0, t1, n, dr = 0, dy = 0) => { const p = []; for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; p.push([R0 * (1 - t) + dr * (1 - t * .5), .02 + (HT - .02) * (1.3 * t - .3 * t * t) + dy]); } return p; };
  const outM = KIT.kO || (KIT.kO = new TH.MeshStandardMaterial({ map: S.map, bumpMap: S.bump, bumpScale: 3, roughness: .86 })), inM = KIT.kI || (KIT.kI = new TH.MeshStandardMaterial({ map: S.map, color: 0x9a7a4a, roughness: .95, side: TH.BackSide }));
  const o = mesh(lathe(prof(0, 1, 18), 56), outM); g.add(o); const i = mesh(lathe(prof(0, .97, 12, -.02, -.035), 40), inM); g.add(i);
  const lip = mesh(new TH.TorusGeometry(R0, .028, 8, 56), KIT.kL || (KIT.kL = Mt(0x6e4a22, { roughness: .6 }))); lip.rotation.x = Math.PI / 2; lip.position.y = .015; g.add(lip);
  // cinta de tela roja con cordón dorado trenzado y borla al frente
  const cloth = KIT.kC || (KIT.kC = new TH.MeshStandardMaterial({ map: txr(cvs(256, 32, (c, w, h) => { c.fillStyle = '#b3141e'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { c.fillStyle = `rgba(0,0,0,${x % 4 ? .12 : 0})`; c.fillRect(x, 0, 1, h); } for (let x = 0; x < w; x += 16) { c.fillStyle = '#e8bf5a'; c.fillRect(x + 4, h / 2 - 2, 8, 4); } })), roughness: .7 }));
  const bp = prof(.2, .34, 3, .018); g.add(mesh(lathe(bp, 48), cloth));
  const gold = KIT.kG || (KIT.kG = Mt(0xd8ae50, { roughness: .4, metalness: .55 }));
  [bp[0], bp[bp.length - 1]].forEach(([r, y]) => { const t = mesh(new TH.TorusGeometry(r + .006, .012, 6, 48), gold); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); });
  const [rk, yk] = bp[1]; const kn = mesh(new TH.SphereGeometry(.045, 12, 10), gold); kn.position.set(0, yk, rk + .02); g.add(kn);
  [-.05, .05].forEach((dx, k) => { const ts = new TH.Group(); ts.position.set(dx, yk - .02, rk + .05); ts.rotation.set(-.55, 0, k ? -.25 : .25); const c1 = mesh(new TH.CylinderGeometry(.012, .012, .1, 6), cloth); c1.position.y = -.05; ts.add(c1); const f = mesh(new TH.ConeGeometry(.034, .12, 10), cloth); f.position.y = -.14; f.rotation.x = Math.PI; ts.add(f); const ring = mesh(new TH.TorusGeometry(.02, .007, 5, 12), gold); ring.rotation.x = Math.PI / 2; ring.position.y = -.095; ts.add(ring); g.add(ts); });
  // remate de la punta: perilla de madera lacada con anillo dorado
  const tip = mesh(lathe([[0, HT - .03], [.055, HT - .02], [.062, HT + .03], [.036, HT + .07], [.05, HT + .1], [.03, HT + .135], [0, HT + .145]], 20), KIT.kT || (KIT.kT = Mt(0x2a1410, { roughness: .28, metalness: .1 }))); g.add(tip);
  const tr = mesh(new TH.TorusGeometry(.04, .01, 6, 18), gold); tr.rotation.x = Math.PI / 2; tr.position.y = HT + .07; g.add(tr);
  return g; };
// mesa del juego: mantel de brocado carmesí (asanoha y bordados dorados) con faldón de pliegues y franja de olas seigaiha
const kasaTable = (sc, SX) => { const TH = T(), W = 6.1, D = 2.3, Y = 1.0, HG = .9;
  const top = txr(cvs(1024, 384, (g, w, h) => { g.fillStyle = '#8e1420'; g.fillRect(0, 0, w, h); const s = 36; g.strokeStyle = 'rgba(60,0,8,.35)'; g.lineWidth = 1.4;
      for (let y = 0; y < h + s; y += s * .866) for (let x = (Math.round(y / (s * .866)) % 2) * s / 2; x < w + s; x += s) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s / 2, y + Math.sin(a) * s / 2); g.stroke(); } g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.lineTo(x + Math.cos(a) * s * .29, y + Math.sin(a) * s * .29); } g.stroke(); }
      for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,120,120' : '40,0,5'},.06)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
      [[10, '#e6bd5c', 8], [26, '#1d2a5a', 6], [34, '#e6bd5c', 3]].forEach(([m, c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(m, m, w - m * 2, h - m * 2); });
      SX.forEach(x => { const cx = (x + W / 2) / W * w, cy = h / 2, r = .8 / W * w; g.fillStyle = 'rgba(40,0,6,.35)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#e6bd5c'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r - 10, 0, 7); g.stroke();
        for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.fillStyle = '#e6bd5c'; g.beginPath(); g.arc(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5), 2.2, 0, 7); g.fill(); } }); }));
  const tm = new TH.MeshStandardMaterial({ map: top, roughness: .72 }), t = mesh(new TH.PlaneGeometry(W, D), tm); t.rotation.x = -Math.PI / 2; t.position.y = Y + .004; sc.add(t);
  const sk = txr(cvs(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a1622'); gr.addColorStop(1, '#6e0c16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e6bd5c'; g.fillRect(0, 0, w, 8); g.fillStyle = '#1d2a5a'; g.fillRect(0, 8, w, 5);
      const by = h * .66; g.fillStyle = '#22357a'; g.fillRect(0, by, w, h - by); const R = 22; g.lineWidth = 2.2;
      for (let row = 0; row < 6; row++) for (let x = (row % 2) * R; x < w + R * 2; x += R * 2) { const cy = by + 8 + row * R * .5; for (let k = 4; k >= 1; k--) { g.fillStyle = k % 2 ? '#22357a' : '#2d4496'; g.strokeStyle = '#e6bd5c'; g.beginPath(); g.arc(x, cy + R, R * k / 4, Math.PI, 0); g.fill(); g.stroke(); } }
      g.fillStyle = '#e6bd5c'; g.fillRect(0, by - 6, w, 6); g.fillRect(0, h - 7, w, 7); }), { rep: [1, 1] }); sk.wrapS = T().RepeatWrapping ?? 1000;
  const sm = new TH.MeshStandardMaterial({ map: sk, roughness: .78, side: TH.DoubleSide });
  const side = (len) => { const gg = new TH.PlaneGeometry(len, HG, Math.round(len * 14), 6), P = gg.attributes.position, f = rnd(0, 6); for (let k = 0; k < P.count; k++) { const x = P.getX(k), v = (HG / 2 - P.getY(k)) / HG, edge = Math.min(1, (len / 2 - Math.abs(x)) / .2);
      P.setZ(k, (Math.sin(x * 9 + f) * .022 + Math.sin(x * 23 + f * 2) * .006) * (.3 + v * 1.4) * edge + v * .05); } gg.computeVertexNormals(); return gg; };
  [[0, D / 2, 0, W], [0, -D / 2, Math.PI, W], [W / 2, 0, Math.PI / 2, D], [-W / 2, 0, -Math.PI / 2, D]].forEach(([x, z, ry, len]) => { const m = mesh(side(len + .02), sm); m.position.set(x, Y - HG / 2, z); m.rotation.y = ry; m.material = sm.clone(); m.material.map = sk.clone(); m.material.map.repeat.set(len / W, 1); m.material.map.needsUpdate = true; sc.add(m); });
  // borlas doradas en las esquinas
  const gold = Mt(0xd8ae50, { roughness: .4, metalness: .55 }); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { const kn = mesh(new TH.SphereGeometry(.05, 10, 8), gold); kn.position.set(a * W / 2, Y - .03, b * D / 2); sc.add(kn); const f = mesh(new TH.ConeGeometry(.06, .22, 12), Mt(0xc9952e, { roughness: .8 })); f.position.set(a * (W / 2 + .02), Y - .19, b * (D / 2 + .02)); sc.add(f); });
  // placas de madera con el número pintado a pincel, colgadas al frente del faldón
  return SX.map((x, k) => { const tx = txr(cvs(256, 256, (g, w, h) => { g.fillStyle = '#ecd3a2'; g.fillRect(0, 0, w, h); for (let j = 0; j < 30; j++) { g.strokeStyle = `rgba(150,100,50,${rnd(.1, .25)})`; g.lineWidth = rnd(1, 3); g.beginPath(); const y0 = rnd(0, h); for (let xx = 0; xx <= w; xx += 16) g.lineTo(xx, y0 + Math.sin(xx * .03 + j) * 4); g.stroke(); }
      g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.strokeStyle = '#b3141e'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 108, 0, 7); g.stroke(); g.fillStyle = '#140c08'; g.font = '900 178px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(k + 1), 0, 8); }));
    const p = new TH.Mesh(new TH.CylinderGeometry(.27, .27, .05, 36), [Mt(0x7a5228, { roughness: .6 }), new TH.MeshStandardMaterial({ map: tx, roughness: .55 }), Mt(0x7a5228)]); p.rotation.x = Math.PI / 2; p.position.set(x, .76, D / 2 + .09); p.castShadow = true; sc.add(p);
    const rope = mesh(new TH.TorusGeometry(.13, .012, 5, 16, Math.PI), gold); rope.position.set(x, .96, D / 2 + .07); sc.add(rope); return p; }); };

// ---------- escenario premium del Rastrillo Zen: jardín seco de un templo de Kioto en otoño, a la hora dorada ----------
const zenDeco = (st, sc, N) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, H = N / 2, low = S3.low();
  S3.light(sc, { sky: '#ffe6c4', ground: '#4f4630', hemi: 1.05, sunC: '#ffd39c', sun: 2.6, fog: ['#e7c49a', 70, 260] });
  S3.sky(st, sc, { top: '#3d6fb4', mid: '#9fc0de', hor: '#ffd29a', low: '#e7c49a', sun: [-.45, .1, -1], sunC: '#ffc77a', sunS: 1.4, clouds: .55, cloud: '#fff3dc', cloudS: '#d49a86' });
  S3.ranges(sc, { haze: '#e9c39a', sunA: -2.0, layers: [{ r: 250, h: 62, col: '#7d86ad', rim: '#c9a6b8', snow: .82, mist: .7 }, { r: 190, h: 40, col: '#6a6f8f', rim: '#b58a8a', seed: 2.2 }, { r: 140, h: 24, col: '#8a3d2c', rim: '#c2642e', seed: 5.1, mist: .6 }, { r: 100, h: 12, col: '#5a3a24', rim: '#a5491f', seed: 8.4, mist: .5 }] });
  S3.mist(sc, { r: 120, h: 16, col: '#f6d6ae', a: .55 }); S3.puffs(st, sc, { pal: S3.PAL.gold, n: 7, r: [200, 270], y: [40, 80], a0: -Math.PI * .95, a1: -Math.PI * .05 });
  S3.ground(sc, { kind: 'moss', col: '#3d7a34', haze: '#b59a6a', fade0: 30, fade1: 140 });
  // lecho de grava rastrillada (karesansui) con bordillo de granito y ondas alrededor de las rocas de afuera
  const GW = N + 7, GD = N + 5, gt = S3.tex(S3.cv(256, 256, (g, w, h) => { g.fillStyle = '#e8dfcb'; g.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { const y = k * 16 + 8, gr = g.createLinearGradient(0, y - 8, 0, y + 8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.4, 'rgba(110,95,70,.28)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(.75, 'rgba(255,252,240,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, y - 8, w, 16); }
    for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '110,100,80' : '255,255,250'},${.1 + Math.random() * .25})`; g.fillRect(Math.random() * w, Math.random() * h, 1.3, 1.3); } }));
  gt.repeat.set(GW / 4, GD / 4); const bed = new TH.Mesh(new TH.PlaneGeometry(GW, GD), new TH.MeshStandardMaterial({ map: gt, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = .012; bed.receiveShadow = true; sc.add(bed);
  const ripT = S3.tex(S3.cv(256, 256, (g, w, h) => { g.fillStyle = '#e8dfcb'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { const r = 40 + k * 10; g.lineWidth = 4; g.strokeStyle = 'rgba(110,95,70,.3)'; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,252,240,.7)'; g.beginPath(); g.arc(w / 2, h / 2, r + 4, 0, 7); g.stroke(); }
    const gr = g.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 128); gr.addColorStop(0, 'rgba(232,223,203,0)'); gr.addColorStop(1, 'rgba(232,223,203,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  const B = FX2.B(), stone = 0x6f6c68; // bordillo del lecho y marco del tablero (granito)
  [[0, GD / 2, GW + .5, .5], [0, -GD / 2, GW + .5, .5]].forEach(([x, z, w, d]) => B.add('box', x, .08, z, w, .22, d, stone)); [[GW / 2, 0], [-GW / 2, 0]].forEach(([x, z]) => B.add('box', x, .08, z, .5, .22, GD, stone));
  [[-H - 2.4, -H + 1.6, 1.1], [H + 2.3, H - 1.2, .9], [H + 2.2, -H + .6, .7]].forEach(([x, z, r]) => { const d = new TH.Mesh(new TH.CircleGeometry(r * 2.6, 40), new TH.MeshStandardMaterial({ map: ripT, roughness: 1 })); d.rotation.x = -Math.PI / 2; d.position.set(x, .02, z); d.receiveShadow = true; sc.add(d);
    const a = zenRock(r * .95, { sy: .78 }); a.position.set(x, 0, z); sc.add(a); const b = zenRock(r * .48, { sy: .6, moss: .7 }); b.position.set(x + r * .75, 0, z + r * .45); sc.add(b); });
  // muro de barro con tejado (tsuiji-bei) detrás, con sus franjas blancas
  const WZ = -14.5; for (let x = -26; x < 26; x += 4) { B.add('box', x + 2, .9, WZ, 4, 1.8, .7, 0xd9c79a).add('box', x + 2, .35, WZ + .02, 4.01, .7, .72, 0x9a8a6a); for (let j = 0; j < 4; j++) B.add('box', x + 2, 1.05 + j * .16, WZ + .37, 4.01, .035, .02, 0xf6efe0); }
  sc.add(B.mesh({ noise: .05 })); const roof = FX2.B(); roof.addG(FX2.roofGeo(52, 1.6, .55, { col: 0x404650, lift: .05, ridge: 1 }), 0, 1.8, WZ); sc.add(roof.mesh());
  // salón del templo con galería, pagoda de cinco pisos y portón entre los arces
  const hall = FX2.hall({ w: 8.5, d: 4.4, h: 2.1, mokoshi: true, roof: 0x3c414c, ph: .7 }); hall.position.set(1.5, 0, -21); hall.scale.setScalar(1.15); sc.add(hall);
  const pg = FX2.pagoda(5, { s: 2.3 }); pg.position.set(-15, 0, -26); pg.scale.setScalar(1.55); sc.add(pg);
  const gate = FX2.gate({ w: 4.6 }); gate.position.set(13.5, 0, WZ + .2); sc.add(gate);
  // arces rojos, naranjas y amarillos (ginkgo), pinos negros podados y arbustos redondos (o-karikomi)
  const inBed = (x, z) => Math.abs(x) < GW / 2 + 1.2 && Math.abs(z) < GD / 2 + 1.2, front = (x, z) => z > GD / 2 - 1 && Math.abs(x) < GW / 2 + 3.5, wall = (x, z) => Math.abs(z - WZ) < 1.6;
  const skip = (x, z) => inBed(x, z) || front(x, z) || wall(x, z) || (Math.abs(x - 1.5) < 8 && z < -16 && z > -27) || Math.hypot(x + 15, z + 26) < 4.5;
  const nM = low ? 22 : 34; S3.grove(sc, () => FX2.maple([0xd8261c, 0xf04a1a, 0xc21818]), S3.ring(nM, 9, 30, { skip, gap: 2.6, s: [1.1, 1.7] }), { variants: 3, cast: true });
  S3.grove(sc, () => FX2.maple([0xf2a21b, 0xffc02a, 0xe8861a]), S3.ring(low ? 8 : 14, 10, 32, { skip, gap: 3, s: [1.1, 1.6] }), { variants: 2 });
  S3.grove(sc, () => FX2.pine(0x2c5e34), S3.ring(low ? 6 : 10, 9, 26, { skip, gap: 3.2, s: [1, 1.4] }), { variants: 2, cast: true });
  S3.grove(sc, () => FX2.bush(0x3f7a32), S3.ring(low ? 14 : 22, 8, 18, { skip, gap: 1.6, s: [.8, 1.3] }), { variants: 2 });
  // tōrō encendidos en las esquinas del lecho
  const lights = []; [[-GW / 2 - 1.2, -GD / 2 + .8], [GW / 2 + 1.2, -GD / 2 + .8], [-GW / 2 - 1.2, GD / 2 - 2], [GW / 2 + 1.2, GD / 2 - 2]].forEach(([x, z]) => { const t = S3.toro({ s: 1.05 }); t.position.set(x, 0, z); sc.add(t); lights.push([x, 1.4, z]); });
  S3.glows(st, sc, lights, { size: 3.2, a: .5, col: '#ffb860' });
  // hojas de arce que caen, polvo dorado en el aire y rayos de sol entre los árboles
  S3.motes(st, sc, { kind: 'leaf', n: 160, box: [0, 6, -3, 36, 12, 30], cols: ['#e8331c', '#ff6a1f', '#f2a21b', '#c81e1e', '#ff8a2a'], size: .55, fall: .5, wind: .3, sway: .7 });
  S3.motes(st, sc, { kind: 'glow', n: 70, box: [0, 2.6, -1, 22, 4, 16], cols: ['#ffd89a', '#fff0c8'], size: .1, fall: 0, sway: .5, a: .8 });
  S3.rays(st, sc, { n: 6, dir: [.18, -1, .42], pts: [[-9, 15, -16], [-3, 16, -18], [4, 15, -17], [9, 15, -15], [-13, 14, -10], [13, 14, -9]], len: [20, 28], w: [1.6, 3.2], col: '#ffd9a0', a: .13 }); };

// ===================== Rastrillo Zen: pinta la arena con tu color =====================
// La CPU mueve el mismo rastrillo que una persona. Buscar entre las cuatro
// casillas cercanas sin ordenar el tablero entero cada vez que pinta.
// Zonas que el color i deja encerradas: lo que no se alcanza desde la orilla sin pisar su color.
// Las piedras no cierran por sí solas. 100 casillas y solo cuando cambia alguna.
const zenPila = new Int16Array(400), zenVisto = new Uint8Array(100);
const zenCerco = (cells, N, i, out) => {
  zenVisto.fill(0); out.length = 0; let q = 0;
  const mete = k => { if (!zenVisto[k] && (cells[k].rock || cells[k].own !== i)) { zenVisto[k] = 1; zenPila[q++] = k; } };
  for (let k = 0; k < N; k++) { mete(k); mete((N - 1) * N + k); mete(k * N); mete(k * N + N - 1); }
  while (q) { const k = zenPila[--q], c = k % N, r = (k - c) / N; if (c) mete(k - 1); if (c < N - 1) mete(k + 1); if (r) mete(k - N); if (r < N - 1) mete(k + N); }
  for (let k = 0; k < N * N; k++) if (!zenVisto[k] && !cells[k].rock && cells[k].own !== i) out.push(k);
  return out;
};
// La compu también cierra cercos: recorre el borde de un cuadro cercano que todavía no es suyo.
const zenRuta = (p, cells, N, i) => {
  const pos = p.mon.position, H = N / 2, L = 3 + ri(2), c0 = Math.max(0, Math.min(N - L, Math.floor(pos.x + H) - ri(L))), r0 = Math.max(0, Math.min(N - L, Math.floor(pos.z + H) - ri(L))), v = [];
  for (let k = 0; k < L - 1; k++) v.push([c0 + k, r0]); for (let k = 0; k < L - 1; k++) v.push([c0 + L - 1, r0 + k]);
  for (let k = L - 1; k > 0; k--) v.push([c0 + k, r0 + L - 1]); for (let k = L - 1; k > 0; k--) v.push([c0, r0 + k]);
  const q = v.map(([c, r]) => cells[r * N + c]); if (q.some(c => c.rock) || q.filter(c => c.own === i).length > q.length * .5) return null;
  let m = 0, d = 1e9; q.forEach((c, k) => { const e = Math.hypot(c.x - pos.x, c.z - pos.z); if (e < d) { d = e; m = k; } });
  return q.slice(m).concat(q.slice(0, m));
};
const zenAim = (p, free, i, dt, cells, N) => {
  const pos = p.mon.position;
  p.tt -= dt;
  if (p.ruta) {
    while (p.ruta.length && p.ruta[0].own === i) p.ruta.shift();
    p.plazo -= dt;
    if (!p.ruta.length || p.plazo < 0) { p.ruta = null; p.tgt = null; } else { p.tgt = p.ruta[0]; p.tt = .5; }
  }
  if (p.tt <= 0 || !p.tgt || p.tgt.own === i) {
    const near = [];
    for (const cell of free) {
      if (cell.own === i) continue;
      const d = Math.hypot(cell.x - pos.x, cell.z - pos.z) + (cell.own >= 0 ? .8 : 0);
      if (near.length === 4 && d >= near[3].d) continue;
      let j = near.length;
      while (j && near[j - 1].d > d) j--;
      near.splice(j, 0, { cell, d });
      if (near.length > 4) near.pop();
    }
    p.tgt = near.length ? near[ri(near.length)].cell : null;
    if (Math.random() < G.FZ_K(p.cpu, 'g', .3) && (p.ruta = zenRuta(p, cells, N, i))) { p.plazo = 5.5; p.tgt = p.ruta[0]; }
    p.tt = G.FZ_T(p.cpu, rnd(.5, .9));
  }
  if (!p.tgt) { p.ix = p.iz = 0; return; }
  const dx = p.tgt.x - pos.x, dz = p.tgt.z - pos.z;
  const scale = p.stick / (Math.hypot(dx, dz) || 1);
  p.ix = dx * scale; p.iz = dz * scale;
};
MINI.zen = { n: 'Rastrillo Zen', e: '🪨', get noDress() { return !!(G.FZ_SCN3 && G.FZ_SCN3.on()); }, d: 'En el jardín zen del templo, cada quien tiene un rastrillo de su color. Muévete con tu palanca: donde pasas, la arena se pinta de tu color. ¡Puedes pintar encima del color de los demás! Si rodeas un trozo con tu color, se llena todo por dentro. Gana quien tenga más arena al final. 25 segundos.', how: () => '🕹️ Muévete con la palanca',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#bfe3ff', '#e6f4ff', '#fff8ea'); st.setScene(sc); const n = S0.pl.length, PT = G.FZ_PARTS;
    const S3 = G.FZ_SCN3, fancy = S3 && S3.on(); const N = 10, H = N / 2; const ROCKS = [[-1.6, 1.4, .9], [2.2, -1.8, .75], [.4, 2.6, .55]];
    if (fancy) zenDeco(st, sc, N); else F.floor(sc, 0x7fb069, 90);
    // tablero premium: grava rastrillada en lienzo (zenBoard); las casillas ya no son mallas, solo datos
    const BD = zenBoard(sc, N, ROCKS), cells = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) cells.push({ own: -1, x: c - H + .5, z: r - H + .5, rock: false, dir: 0, tint: null });
    ROCKS.forEach(([x, z, r], k) => { const rk = zenRock(r * 1.08, { seed: k * 17 + 3, sy: .8 }); rk.position.set(x, .27, z); sc.add(rk); if (k < 2) { const sm = zenRock(r * .38, { seed: k * 5 + 40, sy: .6, moss: .5 }); sm.position.set(x + r * .9, .27, z - r * .55); sc.add(sm); } cells.forEach(c => { if (Math.hypot(c.x - x, c.z - z) < r + .1) c.rock = true; }); });
    if (!fancy) { for (let k = 0; k < 6; k++) { const t = k % 2 ? PT.pine(1.3) : PT.tree(true, 1.4); const a = k / 6 * Math.PI * 2 + .3; t.position.set(Math.cos(a) * 9, 0, Math.sin(a) * 9 - 1); sc.add(t); } const hl = PT.hall(6, 3); hl.position.set(0, 0, -10); sc.add(hl); }
    const CAM = fancy ? [new TH.Vector3(0, 0, .2), 12, 10.2] : [new TH.Vector3(0, 0, .6), 10.5, 12]; G.FZ_FIT(st, ...CAM, 5.4, 4.3); st.camP.copy(st.camT); const free = cells.filter(c => !c.rock), total = free.length, COLS = C.COLS;
    const START = [[-H + .7, H - .7], [H - .7, -H + .7], [H - .7, H - .7], [-H + .7, -H + .7]];
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.15); mon.position.set(START[i][0], .3, START[i][1]); sc.add(mon);
      const rastrillo = zenRakeTool(hexOf(COLS[i]));
      mon.add(rastrillo);
      const cpu = G.FZ_CPU(S0.pl[i]);
      mon.rotation.y = Math.atan2(-mon.position.x, -mon.position.z);
      P.push({ mon, rastrillo, reposo: rastrillo.rotation.x, tint: BD.tint(hexOf(COLS[i])), vx: 0, vz: 0, ix: 0, iz: 0, cnt: 0,
        cpu, stick: Math.min(1, G.FZ_K(cpu, 'f', .8)), tgt: null, tt: 0 }); }
    G.FZ_FIT(st, ...CAM, 5.4, 4.3); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const pct = (i) => Math.round(P[i].cnt / total * 100);
    const off = C.pads(S0.pl, 'stick', (i, x, y) => {
      const l = Math.max(1, Math.hypot(x, y));
      P[i].ix = x / l; P[i].iz = y / l;
    });
    const touched = [], cerco = [], cambio = new Set(), olas = [];
    const cuerpos=P.map(p=>p.mon), limites={box:[-H+.3,H-.3,-H+.3,H-.3]};
    let anterior=-1;

    const claim = (cell, i, x, z) => {
      if (!cell || cell.rock) return;
      const d = (x-cell.x)**2 + (z-cell.z)**2;
      if (cell.pick == null) touched.push(cell);
      else if (Math.abs(d-cell.dist) < 1e-8) { cell.tie = true; return; }
      else if (d > cell.dist) return;
      cell.pick = i; cell.dist = d; cell.tie = false;
    };
    await C.countdown();
    const ck = F.clock(25); let sndT = 0;
    await F.runLoop(st, (t, dt) => { ck.set(t); sndT -= dt;
      P.forEach((p, i) => {
        if (p.cpu) zenAim(p, free, i, dt, cells, N);
        // Soltar el rastrillo para cerrar una esquina. Ya no arrastra sobre la siguiente zona.
        const SP = 3.3, soltado = Math.hypot(p.ix, p.iz) < .12;
        const contrapie = p.ix * p.vx + p.iz * p.vz < 0;
        const ajuste = 1 - Math.exp(-dt * (soltado || contrapie ? 18 : 9));
        p.vx += (p.ix * SP - p.vx) * ajuste; p.vz += (p.iz * SP - p.vz) * ajuste;
        const marcha = Math.min(1, Math.hypot(p.vx, p.vz) / SP);
        p.rastrillo.rotation.x = p.reposo + Math.sin(t * 9 + i) * marcha * .062;
        let nx = p.mon.position.x + p.vx * dt, nz = p.mon.position.z + p.vz * dt; nx = Math.max(-H + .3, Math.min(H - .3, nx)); nz = Math.max(-H + .3, Math.min(H - .3, nz));
        ROCKS.forEach(([x, z, r]) => { const dx = nx - x, dz = nz - z, d = Math.hypot(dx, dz), m = r + .35; if (d < m) { nx = x + dx / (d || 1) * m; nz = z + dz / (d || 1) * m; } });
        p.mon.position.x = nx; p.mon.position.z = nz; if (Math.hypot(p.vx, p.vz) > .3) { const a = Math.atan2(p.vx, p.vz); let d = a - p.mon.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.mon.rotation.y += d * Math.min(1, dt * 10); } });
      // empujoncitos entre jugadores
      C.sep(cuerpos, limites); // no se atraviesan (ayuda compartida)
      // Cada rastrillo propone sus dos casillas. Resolver una vez por celda.
      touched.length = 0;
      P.forEach((p, i) => {
        const pos = p.mon.position;
        // En reposo la punta no pinta una segunda casilla solo por quedar
        // mirando al interior del tablero desde uno de los puestos del fondo.
        const reach = Math.min((st.edicion==='g:zen') ? .91 : .45, Math.max(0, (Math.hypot(p.vx, p.vz) - .3) * .3));
        const fx = pos.x + Math.sin(p.mon.rotation.y) * reach, fz = pos.z + Math.cos(p.mon.rotation.y) * reach;
        const foot = Math.floor(pos.z + H) * N + Math.floor(pos.x + H);
        const c = Math.floor(fx + H), r = Math.floor(fz + H);
        claim(cells[foot], i, fx, fz);
        if (c >= 0 && r >= 0 && c < N && r < N && r*N+c !== foot) claim(cells[r*N+c], i, fx, fz);
      });
      for (const cell of touched) {
        const i = cell.tie ? cell.own : cell.pick;
        cell.pick = null;
        if (i === cell.own) continue;
        if (cell.own >= 0) P[cell.own].cnt--;
        const p = P[i]; cambio.add(i);
        cell.own = i; p.cnt++; cell.tint = p.tint;
        // Surcos de rastrillo al batir cada marca de cuatro parcelas.
        if (p.cnt>=(p.marcaZen||4)) {
          G.FZ_HUELLA?.(st,i,p.mon,'M-14 10Q-9-9 12-11Q-3-4-4 8ZM1 9Q7 0 14 0L9 10Z','#87cd56',4,1.93,.22,.49);
          p.marcaZen=p.cnt+4;
        }
        if(p.cnt===1||p.cnt%4===0) st.grada?.dar(i,p.cnt>=8?'triunfo':'alegria');
        cell.dir = Math.abs(p.vx) > Math.abs(p.vz) ? 0 : 1;
        BD.paint(cell);
        if (sndT <= 0) { sndT = .06; C.tone(500 + ri(300), 0, .03, 'sine', .02); }
      }
      // Cerco completo: el interior cambia de dueño en el acto y la arena se pinta en ola desde el jugador.
      for (const i of cambio) {
        zenCerco(cells, N, i, cerco); if (!cerco.length) continue;
        const p = P[i], o = p.mon.position; let robo = 0;
        for (const k of cerco) { const c = cells[k]; if (c.own >= 0) { P[c.own].cnt--; robo++; } c.own = i; c.tint = p.tint; c.dir = 0; p.cnt++; olas.push({ c, i, t: t + .05 + Math.hypot(c.x - o.x, c.z - o.z) * .07 }); }
        const m = cerco.length; st.grada?.dar(i, m > 2 ? 'triunfo' : 'alegria'); p.aviso = m > 1 ? '+' + m : ''; p.avisoT = t + .9; p.shown = -1;
        G.FZ_JUGO?.piso(o, Math.min(1.2, .35 + m * .1), COLS[i], .5, 1); if (m > 3) G.FZ_CAMFX?.kick?.(.5, 220);
        for (let k = 0; k < Math.min(m, 6); k++) C.tone(392 * Math.pow(2, [0, 2, 4, 7, 9, 12][k] / 12), k * .055, .16, 'triangle', .05);
      }
      cambio.clear();
      for (let k = olas.length; k--;) { const w = olas[k]; if (t < w.t && t < 24.7) continue; if (w.c.own === w.i) { BD.paint(w.c); G.FZ_JUGO?.chispa(w.c.x, .42, w.c.z, .55, COLS[w.i], .34); } olas[k] = olas[olas.length - 1]; olas.length--; }
      for (const p of P) if (p.aviso && t > p.avisoT) { p.aviso = ''; p.shown = -1; }
      BD.update(dt);
      // Al recuperar la delantera hay un pequeño remolino de arena,
      // con pausa entre avisos para evitar parpadeos en las disputas.
      let primero=-1, max=0;
      for (let i=0;i<n;i++) {
        const q=P[i];
        if (q.cnt>max) { max=q.cnt; primero=i; }
        else if (q.cnt===max) primero=-1;
      }
      if (primero>=0 && anterior!==primero && t>2) {
        const p=P[primero];
        if (!p.destello || t-p.destello>2.5) {
          p.destello=t;
          p.mon.userData.mood?.('smile',.6);
          st.burst(p.mon.position.clone().setY(.35),[COLS[primero],'#fff4d0'],8,{spd:1.4,g:3,life:320,size:.22});
        }
        anterior=primero;
      }
      P.forEach((p, i) => {
        // Los cambios de dueño se ven en la grava y en una barra del mismo color.
        // Mostrar cuántas zonas se necesitan para adelantar al líder.
        const faltan=i===primero ? 0 : max-p.cnt+1;
        if (p.shown === p.cnt && p.faltan===faltan && p.lider===(i===primero)) return;
        p.faltan=faltan;
        p.lider=i===primero;
        p.shown = p.cnt;
        const zona=p.cnt===1 ? ' zona' : ' zonas';
        const meta=faltan && max>0 ? ' · 1.º con +'+faltan : ' · '+pct(i)+'%';
        tg.set(i, (p.aviso?'<b style="color:#1c7a3a">'+p.aviso+'</b> ':p.lider?'<b style="color:#8a4b10">1.º </b>':'')+'<b>'+p.cnt+(st.portrait ? '' : zona)+'</b>'+meta+
          '<span style="display:block;height:4px;background:#1c1d39;border-radius:4px;overflow:hidden"><span style="display:block;height:100%;background:var(--c);width:' + pct(i) + '%"></span></span>');
      }); tg.place(); return t >= 25; });
    off(); ck.rm(); await C.banner('¡Alto! Veamos el jardín…', 1200); st.look(new TH.Vector3(0, 0, 0), 9, 14); await sleep(900);
    const order = F.rankBy(n, i => P[i].cnt); const oro = F.primeros(order);
    for (const i of oro) {
      act(P[i].mon, 'cheer', 2.4);
      st.burst(P[i].mon.position.clone().setY(1.6), ['#ffd45a', '#fff', COLS[i]], Math.floor(30 / oro.length), { spd: 4 });
    }
    C.sfx.fan();
    await C.banner(oro.length > 1 ? `¡Empate con el ${pct(order[0])}% del jardín!` : `<b>${X().esc(S0.pl[order[0]].name)}</b> pintó el ${pct(order[0])}% del jardín`, 1800, 'gold'); tg.rm(); return order; } };

// ---------- escenario premium de ¿Dónde está Tanuki?: festival de verano (natsu matsuri) de noche frente al santuario ----------
const kasaDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, PT = G.FZ_PARTS, low = S3.low();
  S3.light(sc, { sky: '#8a90e0', ground: '#4a2e3a', hemi: 1.0, sunC: '#ffcf98', sun: 2.0, fog: ['#2e2850', 30, 150] });
  S3.sky(st, sc, { top: '#070b26', mid: '#1d2560', hor: '#a24f7c', low: '#2a2040', sun: [.5, .12, -1], sunC: '#d8e0ff', sunS: 1.9, halo: .8, moon: true, stars: 1.1, clouds: .35, cloud: '#6a6a9a', cloudS: '#1c1c38' });
  S3.ranges(sc, { haze: '#5a3a6a', sunA: -1.2, layers: [{ r: 240, h: 50, col: '#232650', rim: '#3a3c78', seed: 1.3, mist: .55 }, { r: 170, h: 28, col: '#1b1c3a', rim: '#2c2c5a', seed: 4.4, mist: .5 }] });
  S3.mist(sc, { r: 150, h: 18, col: '#7a4a7a', a: .45 }); S3.fireworks(st, sc, { a: [-2.2, -.95], r: [95, 125], y: [12, 24], size: 5 });
  S3.hideFloors(sc); S3.ground(sc, { kind: 'stone', col: '#8f857e', haze: '#2a2444', fade0: 18, fade1: 80 });
  // sandō (camino de piedra) hacia el santuario
  const B = FX2.B(); for (let z = -2.6; z > -16; z -= 1.05) B.add('box', 0, .03, z, 2.6, .06, 1, FX2.shade(0x8a857c, ((z * 7) % 3) * .02));
  // postes de madera para las cuerdas de faroles
  [[-8.5, -3], [8.5, -3], [-9.5, -8], [9.5, -8]].forEach(([x, z]) => B.add('cyl', x, 2.6, z, .22, 5.2, .22, 0x4a3020).add('box', x, 5.1, z, .5, .12, .5, 0x2a1a12));
  sc.add(B.mesh({ noise: .05 }));
  const hall = FX2.hall({ w: 7, d: 4.4, h: 2.1, mokoshi: true, roof: 0x34343f, ph: .7 }); hall.position.set(0, 0, -17); hall.scale.setScalar(1.25); sc.add(hall);
  const tr = PT.torii(2.2, 0xd8301e); tr.position.set(0, 0, -10.5); sc.add(tr);
  [[-6.8, -4.6, .55, 0xd8261c], [6.8, -4.6, -.55, 0x2a5fb0], [-9.4, -8.6, .8, 0x1e8a5a], [9.4, -8.6, -.8, 0xe08a1c], [-11, -12.5, .9, 0x6a2ab0], [11, -12.5, -.9, 0xd8261c]].forEach(([x, z, ry, c]) => { const s = FX2.stall(c); s.position.set(x, 0, z); s.rotation.y = ry; s.scale.setScalar(1.25); sc.add(s); });
  S3.lanternLine(st, sc, [-8.5, 5, -3], [8.5, 5, -3], { n: 11, sag: 1.1, r: .3 }); S3.lanternLine(st, sc, [-9.5, 5, -8], [9.5, 5, -8], { n: 13, sag: 1.3, r: .32, cols: [0xe8d6b0, 0xd8261c] });
  S3.lanternLine(st, sc, [-8.5, 5, -3], [-9.5, 5, -8], { n: 4, sag: .6, r: .26 }); S3.lanternLine(st, sc, [8.5, 5, -3], [9.5, 5, -8], { n: 4, sag: .6, r: .26 });
  [[-7.4, 2.6, '祭', '#c8202a'], [7.2, 2.4, '夏祭', '#1d3f8a'], [-10.5, -1, '奉納', '#f2ead8'], [10.5, -1.2, '祭', '#c8202a']].forEach(([x, z, t, bg]) => { const nb = S3.nobori(t, { bg, fg: bg === '#f2ead8' ? '#b01818' : '#ffffff' }); nb.position.set(x, 0, z); nb.rotation.y = x < 0 ? .5 : Math.PI - .5; sc.add(nb); });
  S3.lanternLine(st, sc, [-5.3, 4.8, -14.1], [5.3, 4.8, -14.1], { n: 8, sag: .25, r: .34, cols: [0xe8d6b0] });
  // luz cálida de los puestos y tōrō a los lados del camino
  const L = []; [[-6.8, -4.6], [6.8, -4.6], [-9.4, -8.6], [9.4, -8.6], [-11, -12.5], [11, -12.5]].forEach(([x, z]) => L.push([x * .93, 1.6, z + .6, '#ffb060']));
  [-1, 1].forEach(sd => [-6, -12].forEach(z => { const t = S3.toro({ s: 1 }); t.position.set(sd * 2.4, 0, z); sc.add(t); L.push([sd * 2.4, 1.4, z, '#ffc070']); }));
  S3.glows(st, sc, L, { size: 4, a: .55 }); S3.pools(sc, L.map(p => [p[0], 7, p[2], '#ff9a48', .32]).concat([[0, 9, .2, '#ffb868', .28], [0, 10, -3.5, '#ff8a40', .25], [-4, 8, -6, '#ff7a40', .22], [4, 8, -6, '#ff7a40', .22]]));
  // bosque del santuario (cedros) en silueta y luciérnagas
  const skip = (x, z) => Math.abs(x) < 13 && z > -21 || Math.abs(x) < 7 && z > -24;
  S3.grove(sc, () => FX2.cedar(0x1f4a3a), S3.ring(low ? 20 : 30, 20, 46, { a0: -Math.PI, a1: 0, skip: (x, z) => skip(x, z) || (x > 4 && z < -18), gap: 3.4, s: [1.1, 1.6] }), { variants: 2 });
  S3.motes(st, sc, { kind: 'glow', n: 80, box: [0, 3, -6, 26, 5, 16], cols: ['#c8ff7a', '#ffe08a'], size: .14, fall: 0, sway: .9 });
  S3.motes(st, sc, { kind: 'glow', n: 40, box: [0, 6, -10, 30, 10, 14], cols: ['#ffb060'], size: .09, fall: -.25, sway: .4, a: .7 }); };

// ===================== ¿Dónde está Tanuki? sombreros que se revuelven =====================
// Cada rival sigue un sombrero desde la presentación, igual que el jugador.
// Si pierde la pista en un cruce, se queda mirando la posición anterior.
// No conoce la posición de Tanuki al elegir.
const seguirSombrero = (p, a, b, ronda) => {
  if (!p.cpu || (p.track !== a && p.track !== b)) return;
  const error = G.FZ_K(p.cpu, 'b', .08 + .04 * ronda);
  if (Math.random() >= error) p.track = p.track === a ? b : a;
};
// botones 1-2-3 por jugador, en su esquina
const pads3 = (players, onPick) => { const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human'); const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
  const els = {}; hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad2 ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]); el.innerHTML = [0, 1, 2].map(j => `<button data-s="${j}" style="font:900 26px system-ui">${j + 1}</button>`).join(''); box.appendChild(el); els[i] = el;
    el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); onPick(i, +b.dataset.s); })); });
  const kd = (e) => { if (e.repeat || hs[0] == null) return; const j = ['1', '2', '3'].indexOf(e.key); if (j >= 0) onPick(hs[0], j); }; addEventListener('keydown', kd); ov().appendChild(box);
  const activo = ready => Object.values(els).forEach(el => {
    el.style.opacity = ready ? '1' : '.56';
    el.setAttribute('aria-disabled', String(!ready));
    el.style.boxShadow = ready ? '0 0 0 3px #fff,0 3px 16px #ffe179' : '';
  });
  activo(false);
  return { activo, mark: (i, j) => { const el = els[i]; if (!el) return; el.querySelectorAll('button').forEach((b, k) => { b.style.opacity = j == null || k === j ? 1 : .35; b.style.outline = k === j ? '4px solid #fff' : ''; }); }, off: () => { box.remove(); removeEventListener('keydown', kd); } }; };
MINI.kasa = { n: '¿Dónde está Tanuki?', e: '👒', get noDress() { return !!(G.FZ_SCN3 && G.FZ_SCN3.on()); }, d: 'Tanuki se esconde debajo de uno de los 3 sombreros de paja… ¡y los sombreros se revuelven! No le quites el ojo. Cuando paren, elige 1, 2 o 3 con tus botones. Se revuelven cada vez más rápido, ¡hasta volverse locos! 4 rondas: gana quien más veces encuentre a Tanuki.', how: () => '👆 Elige 1, 2 o 3',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#ffd9a8', '#ffeed6', '#fff8ec'); st.setScene(sc); const n = S0.pl.length, PT = G.FZ_PARTS;
    F.floor(sc, 0xcfc6b4, 90); const KCAM = G.FZ_SCN3 && G.FZ_SCN3.on() ? [new TH.Vector3(0, 2, .6), 9.4, 2.1] : [new TH.Vector3(0, 1.3, .6), 8.8, 3.2]; if (G.FZ_SCN3 && G.FZ_SCN3.on()) kasaDeco(st, sc); else { const hl = PT.hall(7, 3.4); hl.position.set(0, 0, -6); sc.add(hl); [-4.5, 4.5].forEach(x => { const l = PT.lanternStone(1.1); l.position.set(x, 0, -2.5); sc.add(l); }); for (let k = 0; k < 4; k++) { const t = PT.tree(k % 2 === 0, 1.5); t.position.set((k < 2 ? -1 : 1) * (7 + (k % 2) * 2.2), 0, -3 - k % 2); sc.add(t); } }
    const SX = [-2, 0, 2]; kasaTable(sc, SX); // mesa con mantel de brocado y placas 1-2-3
    if (G.FZ_GPON && G.FZ_GPON() && G.FZ_GPSPRITE) SX.forEach((x, k) => { const s = G.FZ_GPSPRITE([2, 0, 1][k], 1.25); /* izquierda = botón izquierdo, centro = abajo, derecha = derecho */ s.position.set(x, .55, 1.35); sc.add(s); }); // con control: A / B / X debajo de cada número (Mario)
    const hat = kasaHat; // sombrero kasa de paja tejida
    const H3 = SX.map(x => { const h = hat(); h.position.set(x, 1, 0); sc.add(h); return h; }); let slot = [0, 1, 2]; // slot[k] = sombrero que está en la posición k
    const tanu = new TH.Group(); tanu.position.set(0, 1.35, 0); sc.add(tanu); try { const tm = await C.makeMon({ pj: 'tanuki' }, .5); tm.position.y = -.33; tm.userData.noTag = 1; tanu.add(tm); } catch (e) { tanu.add(C.emojiSprite('🦝', .9)); }
    // jugadores a los lados de la mesa
    G.FZ_FIT(st, ...KCAM, 4.55, 2); st.camP.copy(st.camT); const POS = [[-3.7, 1.9], [3.7, 1.9], [-3.9, .5], [3.9, .5]]; const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(POS[i][0], 0, POS[i][1]); mon.rotation.y = POS[i][0] < 0 ? Math.PI * .65 : -Math.PI * .65; sc.add(mon); P.push({ mon, pts: 0, spd: 0, pick: null, at: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }
    G.FZ_FIT(st, ...KCAM, 4.55, 2); st.camP.copy(st.camT);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const upd = final => {
      P.forEach((p, i) => {
        const tied = final && p.pts && P.some(q => q.pts === p.pts && q.spd !== p.spd);
        const time = tied ? '<br><b style="color:#663e12">' + (p.spd / 1000).toFixed(3).replace('.', ',') + ' s</b>' : '';
        tg.set(i, p.pts + (p.pts === 1 ? ' acierto' : ' aciertos') + time);
      });
      tg.place();
    }; upd(); const placer = () => tg.place(); st.upd.push(placer);
    // La pausa y el ritmo infantil afectan a todos por igual. Un botón o
    // una decisión de CPU solo cuentan durante el reloj activo de la ronda.
    let open = false, elapsed = 0;
    const choose = (i, j) => {
      const p = P[i];
      if (!open || window.kPause?.paused || elapsed >= 5 || p.pick != null) return;
      p.pick = j; p.at = Math.round(elapsed * 1000);
      if (!p.cpu) { pad.mark(i, j); C.tone(600 + j * 120, 0, .06, 'sine', .05); }
    };
    const pad = pads3(S0.pl, choose);
    const lift = (k, up, ms = 350) => { const h = H3[slot[k]]; return st.tween(ms, e => { h.position.y = 1 + (up ? e : 1 - e) * 1.25; h.rotation.z = (up ? e : 1 - e) * .25; }); };
    const swap = (a, b, ms) => { const ha = H3[slot[a]], hb = H3[slot[b]], xa = SX[a], xb = SX[b]; const r = Math.abs(xb - xa) / 2 * .85; C.tone(300 + ri(150), 0, .05, 'triangle', .03);
      return st.tween(ms, k => {
        const e = k * k * (3 - 2 * k);
        const vuelo = Math.sin(k * Math.PI);
        ha.rotation.z = vuelo * .10 * Math.sign(xa - xb);
        hb.rotation.z = -ha.rotation.z;
        // El de atrás sube y el de delante se desliza. En la
        // perspectiva baja siguen viéndose las dos coronas y el del centro.
        hb.position.y = 1 + vuelo * (Math.abs(a-b) === 2 ? 1.08 : .78);
        ha.position.x = xa + (xb - xa) * e; ha.position.z = Math.sin(e * Math.PI) * r; hb.position.x = xb + (xa - xb) * e; hb.position.z = -Math.sin(e * Math.PI) * r; }).then(() => { [slot[a], slot[b]] = [slot[b], slot[a]]; ha.position.z = hb.position.z = 0; hb.position.y = 1; }); };
    const ROUNDS = [[4, 470], [6, 385], [8, 318], [10, 277]];
    for (let r = 0; r < ROUNDS.length; r++) { const [sw, ms] = ROUNDS[r]; let pos = ri(3); // posición de Tanuki
      P.forEach((p, i) => { p.track = pos; p.pick = null; pad.mark(i, null); });
      tanu.visible = true; tanu.position.set(SX[pos], 1.35, 0);
      const rule = r ? '' : '<small>En empate gana quien tarde menos en total al acertar.</small>';
      await C.banner(`Ronda ${r + 1} · Tanuki está en el <b>${pos + 1}</b>${rule}`, r ? 900 : 2200); await lift(pos, true, 250); await sleep(500); await lift(pos, false, 250); tanu.visible = false;
      let sinMover=-1;
      const tH = slot[pos]; // sombrero que tapa a Tanuki
      for (let k = 0; k < sw; k++) {
        // Dos cruces seguidos de la misma pareja se anulan.
        // Alternar el que descansa evita rondas sin desplazamiento.
        const quieto = sinMover<0 ? ri(3) : (sinMover+1+ri(2))%3;
        sinMover=quieto;
        const a=(quieto+1+ri(2))%3, b=3-quieto-a;
        // El cruce entre extremos recorre el doble de camino. Darle margen para seguirlo.
        const largo = Math.abs(a - b) === 2;
        // Dar tiempo a leer la segunda mitad sin revelar el sombrero correcto.
        const remate = k === sw - 1;
        await swap(a, b, Math.max(243, ms * ((st.edicion==='g:kasa') ? (k%2 ? .72 : 1.18) : 1 - .24 * k / sw)) * (largo ? 1.42 : 1) * (remate ? 1.16 : 1));
        if (k + 1 < sw && (k+1) % 3 === 0) await sleep(145);
        P.forEach(p => seguirSombrero(p, a, b, r));
      }
      pos = slot.indexOf(tH);
      for (const p of P) if (p.cpu) p.react = G.FZ_T(p.cpu, rnd(.82, 1.85) + r * .12);
      elapsed = 0; open = true; pad.activo(true);
      C.tone(790, 0, .12, 'sine', .06);
      const aviso = C.banner('<b>¿Dónde está Tanuki?</b><small>Elige ahora · 1, 2 o 3</small>', 700);
      const ck = F.clock(5);
      await F.runLoop(st, t => {
        elapsed = t; ck.set(t);
        P.forEach((p, i) => {
          if (p.cpu && p.pick == null && t >= p.react) choose(i, p.track);
          tg.guia?.(i,p.pick==null ? 1-t/5 : null,0,1,t>4);
        });
        return t >= 5 || P.every(p => p.pick != null);
      });
      open = false; pad.activo(false); ck.rm();
      await aviso;
      P.forEach((p, i) => { if (p.pick != null) { const d = new TH.Mesh(new TH.SphereGeometry(.115, 12, 8), Mt(hexOf(C.COLS[i]))); d.position.set(SX[p.pick] + (i - (n - 1) / 2) * .28, 2.5, .3); sc.add(d); p.dot = d; } });
      await sleep(400); tanu.position.set(SX[pos], 1.35, 0); tanu.visible = true;
      Z().drum && Z().drum(500); await sleep(500);
      const ultimo = r === ROUNDS.length - 1;
      if (ultimo) st.toma?.preparar?.(1600);
      // Solo se orienta al sombrero correcto cuando todos han elegido.
      await F.instante(st, ultimo ? 1200 : 1600, {
        cuando:ultimo, foco:tanu.position, hasta:tanu.position.clone().setY(1.68),
        elevacion:.21, giro:pos === 2 ? -.12 : .12, distancia:.48,
        pico:.39, salida:.57, ancho:1.44, alto:1.52, tags:tg
      }, async cine => {
        await Promise.all([0, 1, 2].map(k => lift(k, true, 300)));
        st.burst(new TH.Vector3(SX[pos], 1.6, 0), ['#ffd45a', '#fff'], 20, { spd: 3 }); let any = false;
        P.forEach((p, i) => { st.grada?.dar(i,p.pick===pos?'alegria':'pena'); if (p.pick === pos) {
          // La sombrilla se abre sobre cada acierto simultáneo.
          G.FZ_HUELLA?.(st,i,p.mon,'M-14-2Q0-19 14-2L7 0L2-1V11H-2V-1L-7 0Z','#eb3972',4,1.68,.78);
           p.pts++; p.spd += p.at; any = true; act(p.mon, 'cheer', 1.4); } else { act(p.mon, 'fall', 1.2); } }); any ? C.sfx.coin(3) : C.sfx.lose(); upd(r === ROUNDS.length - 1);
        if (ultimo) {
          const aciertos = P.filter(p => p.pick === pos).length;
          st.toma?.destacar?.('¡Aquí estaba!', aciertos+' de '+n+' acertaron',tanu.position,6);
          for (const p of P) p.mon.userData.mood?.(p.pick===pos?'smile':'wow',.98);
        }
        if (cine) {
          await st.tween(480, (_, t) => {
            tanu.position.y = 1.35 + .18*Math.sin(t*Math.PI);
            tanu.rotation.z = .09*Math.sin(t*2*Math.PI);
          });
          await sleep(420);
        } else await sleep(ultimo ? 900 : 1300);
      });
      P.forEach(p => { if (p.dot) { sc.remove(p.dot); p.dot.geometry.dispose(); p.dot.material.dispose(); p.dot = null; } }); await Promise.all([0, 1, 2].map(k => lift(k, false, 250))); }
    pad.off();
    const idx = st.upd.indexOf(placer);
    if (idx >= 0) st.upd.splice(idx, 1);
    tanu.visible = true;
    const base = 1 + Math.max(...P.map(p => Math.round(p.spd)));
    const orden = F.rankBy(n, i => P[i].pts * base - Math.round(P[i].spd));
    orden.aciertos = orden.map(i=>P[i].pts);
    try {
      return await F.remate(st,P,orden,1080,{tags:tg, gesto:'propio',
        altura:1.55, elevacion:.35, festejo:P[orden[0]].pts>0});
    } finally { tg.rm(); }
  } };
})();
