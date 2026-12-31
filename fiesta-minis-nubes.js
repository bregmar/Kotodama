// Kotodama: «Nube Veloz» (Nubes de Raijin) rehecho (pedido de Mario, 2026-12-17). Reemplaza a MINI.nubes de fiesta-minis3.js.
// Cada quien vuela en su nube sobre un mar de nubes al atardecer, con montañas nevadas que asoman, un cielo de tormenta
// que relampaguea a lo lejos y los tambores de Raijin flotando entre los nubarrones. Los rayitos dorados son rayos 3D
// de verdad (ramificados, con núcleo blanco, brillo y parpadeo); los nubarrones son nubes de tormenta con relámpagos
// adentro. Misma mecánica: ◀ ▶ entre 3 carriles, rayito = +1, nubarrón = paraliza y −1. Diseño original.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;

// ---------- trozos de shader ----------
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

// ---------- rayo: segmentos con desplazamiento al azar y ramas ----------
const boltSegs = (a, b, o = {}) => { const TH = T(), out = [];
  const rec = (a, b, disp, depth, w, br, bp) => { if (depth <= 0) { out.push([a, b, w, br]); return; }
    const d = b.clone().sub(a), L = d.length(), m = a.clone().add(b).multiplyScalar(.5);
    const r = new TH.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); r.addScaledVector(d, -r.dot(d) / (L * L)); m.addScaledVector(r, disp);
    rec(a, m, disp * .56, depth - 1, w, br, bp); rec(m, b, disp * .56, depth - 1, w, br, bp);
    if (Math.random() < bp) { const dir = b.clone().sub(m).normalize(); dir.x += rnd(-.9, .9); dir.z += rnd(-.6, .6); dir.y -= rnd(0, .3); dir.normalize(); const end = m.clone().addScaledVector(dir, L * rnd(.35, .6));
      rec(m, end, disp * .5, depth - 1, w * .55, br * .75, bp * .45); } };
  rec(a, b, o.disp ?? a.distanceTo(b) * .22, o.depth ?? 5, o.w ?? 1, 1, o.bp ?? .35); return out; };
// cinta que siempre mira a la cámara: 4 vértices por segmento
const boltGeo = (segs) => { const TH = T(), P = [], O = [], S = [], E = [], W = [], B = [], I = []; let v = 0;
  segs.forEach(([a, b, w, br]) => { [[a, b, -1, 0], [a, b, 1, 0], [b, a, -1, 1], [b, a, 1, 1]].forEach(([p, q, s, e]) => { P.push(p.x, p.y, p.z); O.push(q.x, q.y, q.z); S.push(s); E.push(e); W.push(w); B.push(br); });
    I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 4; });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('oth', new TH.Float32BufferAttribute(O, 3));
  g.setAttribute('side', new TH.Float32BufferAttribute(S, 1)); g.setAttribute('endp', new TH.Float32BufferAttribute(E, 1)); g.setAttribute('wd', new TH.Float32BufferAttribute(W, 1)); g.setAttribute('br', new TH.Float32BufferAttribute(B, 1)); g.setIndex(I);
  g.computeBoundingSphere(); g.boundingSphere.radius += 2; return g; };
const boltMat = (core, glow, w) => new (T().ShaderMaterial)({ side: T().DoubleSide, transparent: true, depthWrite: false, blending: T().AdditiveBlending, fog: false, toneMapped: false,
  uniforms: { uW: { value: w }, uI: { value: 1 }, uCore: { value: new (T().Color)(core) }, uGlow: { value: new (T().Color)(glow) } },
  vertexShader: `attribute vec3 oth; attribute float side, endp, wd, br; uniform float uW; varying float vS, vB;
    void main(){ vec4 p = modelViewMatrix * vec4(position, 1.), q = modelViewMatrix * vec4(oth, 1.); vec2 d = q.xy - p.xy; float L = length(d); d = L > 1e-5 ? d / L : vec2(0., 1.);
      vec2 n = vec2(-d.y, d.x); float w = wd * uW, s = side * (endp > .5 ? -1. : 1.); p.xy += n * s * w - d * w * .45; vS = side; vB = br; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform vec3 uCore, uGlow; uniform float uI; varying float vS, vB;
    void main(){ float d = abs(vS); float core = exp(-d * d * 42.), glow = exp(-d * d * 4.) * (1. - d); gl_FragColor = vec4((uCore * core * 2.4 + uGlow * glow * 1.1) * vB * uI, 1.); }` });

// ---------- nube pintada en canvas (para sprites con volumen) ----------
const cloudCanvas = (pal, seed = 0, W = 256, H = 176) => cv(W, H, (g) => { const blobs = [];
  for (let k = 0; k < 34; k++) { const u = Math.random(), x = W / 2 + (Math.random() - .5) * W * .62 * (1 - u * .3), y = H * .62 - Math.pow(Math.random(), .8) * H * .36 + (Math.random() - .5) * 10, r = rnd(.1, .2) * W * (1 - Math.abs(x - W / 2) / W);
    if (y + r * .55 > H * .78) continue; blobs.push([x, y, r]); }
  // silueta suave
  blobs.forEach(([x, y, r]) => { const gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.7, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  // panza plana y oscura, arriba iluminado
  g.globalCompositeOperation = 'source-atop'; const vg = g.createLinearGradient(0, H * .2, 0, H * .8); vg.addColorStop(0, pal[0]); vg.addColorStop(.55, pal[1]); vg.addColorStop(1, pal[2]); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // cada bola con luz arriba a la izquierda y sombra abajo (da volumen)
  blobs.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { const sh = g.createRadialGradient(x + r * .25, y + r * .35, r * .1, x, y, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, pal[4] || 'rgba(0,0,0,.25)'); g.fillStyle = sh; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const hl = g.createRadialGradient(x - r * .3, y - r * .4, 0, x - r * .3, y - r * .4, r * .8); hl.addColorStop(0, pal[3]); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over'; });
const PAL = { lit: ['#fff6ee', '#f3dcd8', '#a9a3c8', 'rgba(255,236,205,.85)', 'rgba(70,60,120,.28)'], storm: ['#5d5880', '#2f2b48', '#141222', 'rgba(205,195,255,.4)', 'rgba(5,0,20,.5)'] };

// ---------- montañas facetadas con nieve ----------
const mountain = (r, h, snow) => { const TH = T(), g = new TH.ConeGeometry(r, h, 11, 6, true), p = g.attributes.position, c = [], v = new TH.Vector3();
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const u = (v.y + h / 2) / h; if (u < .99) { const q = (s0) => { const x = Math.sin(Math.round(v.x * 7) * 12.9898 + Math.round(v.z * 7) * 78.233 + Math.round(v.y * 7) * 37.7 + s0) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }, j = (1 - u) * r * .16, dx = q(1) * j, dz = q(2) * j, dy = q(3) * h * .03 * (1 - u); v.x += dx; v.z += dz; v.y += dy; } p.setXYZ(k, v.x, v.y, v.z);
    const s = u > snow + (Math.sin(v.x * 3.1 + v.z * 1.7) * .05) ? 1 : 0, a = new TH.Color(s ? 0xf4f0ff : 0x3a3668).lerp(new TH.Color(0x1c1a3a), s ? 0 : (1 - u) * .7); c.push(a.r, a.g, a.b); }
  g.setAttribute('color', new TH.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 })); m.position.y = h / 2 - 9; return m; };

// ---------- tambores de Raijin flotando entre los nubarrones ----------
const drumRing = () => { const TH = T(), g = new TH.Group(), wood = new TH.MeshStandardMaterial({ color: 0x8c2a1c, roughness: .6, metalness: .1 }), skin = new TH.MeshStandardMaterial({ color: 0xf1e4c8, roughness: .8 }), gold = new TH.MeshStandardMaterial({ color: 0xd9a63a, roughness: .35, metalness: .8 });
  const ring = new TH.Mesh(new TH.TorusGeometry(7, .32, 8, 48), gold); g.add(ring);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, d = new TH.Group(); d.position.set(Math.cos(a) * 7, Math.sin(a) * 7, 0);
    const body = new TH.Mesh(new TH.CylinderGeometry(1.25, 1.25, 1.5, 18), wood); body.rotation.x = Math.PI / 2; d.add(body);
    [-.78, .78].forEach(z => { const s = new TH.Mesh(new TH.CircleGeometry(1.22, 18), skin); s.position.z = z; if (z < 0) s.rotation.y = Math.PI; d.add(s); const t = new TH.Mesh(new TH.TorusGeometry(1.25, .08, 6, 18), gold); t.position.z = z * .96; d.add(t); });
    // tomoe (remolino) pintado de rojo en el parche
    const tm = new TH.Mesh(new TH.CircleGeometry(.55, 16), new TH.MeshStandardMaterial({ color: 0xb8231b, roughness: .8 })); tm.position.z = .8; d.add(tm); g.add(d); }
  return g; };

// Leer el peligro más próximo primero. Una pulsación como máximo por
// decisión, con el mismo desplazamiento que la cruceta y el control táctil.
const carrilSeguro = (objetos,i,carril,alcance) => {
  let peligro=null,rayo=null;
  for(const o of objetos) {
    if(!o.on || o.i!==i) continue;
    const z=o.o.position.z;
    if(z<2-alcance || z>=1.5) continue;
    if(o.bad && (!peligro || z>peligro.o.position.z)) peligro=o;
    if(!o.bad && (!rayo || z>rayo.o.position.z)) rayo=o;
  }
  const dest=rayo?rayo.lane:carril;
  const paso=Math.sign(dest-carril);
  if(!peligro || (rayo && rayo.o.position.z>peligro.o.position.z)) return paso;
  if(carril!==peligro.lane) return carril+paso===peligro.lane?0:paso;
  if(paso) return paso;
  return carril===2?-1:1;
};
const reaccionNube = (cpu,u) => [.78,.43,.29][cpu-1]+.13*u;
MINI.nubes = { n: 'Nube Veloz', e: '雲', noDress: true, d: 'Cada quien vuela en su nube sobre el mar de nubes. Muévete a los lados para atrapar los rayos dorados y esquiva los nubarrones de tormenta, que te quitan un punto y te frenan un segundo. Tres rayos encienden un escudo que reduce a la mitad el siguiente bloqueo. 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a2850', '#c89ab0', '#ffcf9a'); st.setScene(sc); const n = S0.pl.length, LW = 3.4, low = LOW();
    const SUN = new TH.Vector3(-.42, .07, -1).normalize(), HOR = new TH.Color(0xd99aa0), U = { uT: { value: 0 }, uF: { value: 0 }, uFd: { value: new TH.Vector3(0, .3, -1) } };
    sc.background = new TH.Color(0x2a2850); sc.fog = new TH.Fog(0xb88aa6, 110, 620);
    // luces de tormenta al atardecer: sol dorado de atrás (contraluz) y relleno frío de frente
    let hemi = null; sc.children.forEach(o => { if (o.isHemisphereLight) { hemi = o; o.color.set(0xcac4ff); o.groundColor.set(0x8a5a6a); o.intensity = 1.15; } if (o.isDirectionalLight) { o.color.set(0xffc690); o.intensity = 2.3; o.position.set(-9, 12, -16); } });
    const fill = new TH.DirectionalLight(0xc8d4ff, 1.3); fill.position.set(5, 9, 16); sc.add(fill);

    // cielo: degradado de tormenta, sol bajo, techo de nubarrones que se ilumina con los relámpagos
    const sky = new TH.Mesh(new TH.SphereGeometry(360, 32, 18), new TH.ShaderMaterial({ side: TH.BackSide, depthWrite: false, fog: false, uniforms: Object.assign({ uSun: { value: SUN } }, U),
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
      fragmentShader: NOISE + `uniform vec3 uSun, uFd; uniform float uT, uF; varying vec3 vD;
        void main(){ vec3 d = normalize(vD); float y = d.y, s = max(dot(d, uSun), 0.), az = max(dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(uSun.x, 0., uSun.z))), 0.);
          vec3 zen = vec3(.05, .05, .13), mid = vec3(.24, .17, .36), hor = mix(vec3(.62, .36, .52), vec3(1.25, .62, .32), pow(az, 3.));
          vec3 c = mix(hor, mid, smoothstep(0., .22, y)); c = mix(c, zen, smoothstep(.2, .75, y)); c = mix(c, vec3(.42, .32, .5), smoothstep(0., -.2, y));
          c += vec3(1.6, .9, .45) * pow(s, 10.) * .9 + vec3(4., 2.6, 1.4) * smoothstep(.9993, .9998, s);
          // techo de nubarrones
          vec2 uv = d.xz / (y + .12) * 1.4 + vec2(uT * .03, uT * .05); float f = fbm(uv) * .65 + fbm(uv * 2.7 + 4.) * .35; float cl = smoothstep(.38, .72, f) * smoothstep(.0, .2, y);
          vec3 cc = mix(vec3(.07, .06, .13), vec3(.2, .15, .27), smoothstep(.5, .9, f)); cc += vec3(1., .55, .3) * pow(az, 5.) * (1. - smoothstep(.0, .35, y)) * .6 * smoothstep(.45, .8, f);
          float fl = uF * smoothstep(.55, 1., dot(d, normalize(uFd))); cc += vec3(.8, .75, 1.2) * fl * (.4 + f); c = mix(c, cc, cl); c += vec3(.25, .22, .4) * uF * .25;
          gl_FragColor = vec4(c, 1.); ${OUT} }` }));
    sky.renderOrder = -10; sky.frustumCulled = false; sc.add(sky);

    // mar de nubes que corre hacia nosotros (da la sensación de ir volando)
    const sea = new TH.Mesh(new TH.PlaneGeometry(900, 900, 1, 1), new TH.ShaderMaterial({ fog: false, uniforms: Object.assign({ uSun: { value: SUN }, uHor: { value: HOR } }, U),
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: NOISE + `uniform vec3 uSun, uHor; uniform float uT, uF; varying vec3 vW;
        float H(vec2 p){ return fbm(p) * .7 + vn(p * 3.1) * .3; }
        void main(){ vec2 p = vec2(vW.x, vW.z - uT * 9.) * .045; float h = H(p), e = .05, hx = H(p + vec2(e, 0.)) - h, hz = H(p + vec2(0., e)) - h;
          vec3 nr = normalize(vec3(-hx * 9., 1., -hz * 9.)); float lit = clamp(dot(nr, normalize(vec3(uSun.x, .5, uSun.z))), 0., 1.), puff = smoothstep(.35, .78, h);
          vec3 c = mix(vec3(.06, .06, .17), mix(vec3(.62, .5, .7), vec3(1.05, .72, .55), lit), puff * .6 + lit * .45); c *= .75 + .25 * smoothstep(.3, .7, h); vec3 V = normalize(vW - cameraPosition);
          float sv = pow(max(dot(normalize(vec3(V.x, 0., V.z)), normalize(vec3(uSun.x, 0., uSun.z))), 0.), 5.); c += vec3(1., .5, .25) * sv * .55 * (puff + lit * .5);
          c += vec3(.55, .5, .9) * uF * .35 * puff; float dd = length(vW.xz - cameraPosition.xz); c = mix(c, uHor, smoothstep(90., 360., dd) * .9);
          gl_FragColor = vec4(c, 1.); ${OUT} }` }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -7, -200); sea.renderOrder = -9; sc.add(sea);

    // montañas nevadas que asoman entre las nubes (con un gran pico al fondo)
    const mts = new TH.Group(); [[-170, -300, 55, 42, .55], [-95, -320, 46, 34, .55], [10, -340, 70, 58, .6], [120, -310, 50, 40, .55], [215, -290, 48, 34, .55], [-250, -270, 40, 28, .55], [65, -345, 40, 30, .55], [-40, -345, 36, 26, .55], [260, -330, 45, 32, .55]].forEach(([x, z, r, h, s]) => { const m = mountain(r, h, s); m.position.x = x; m.position.z = z; mts.add(m); });
    sc.add(mts);
    // tambores de Raijin entre las nubes, a lo lejos
    const drums = drumRing(); drums.position.set(40, 20, -170); drums.scale.setScalar(1.5); sc.add(drums);

    // nubes con volumen (sprites pintados): bancos lejanos, nubes que pasan de lado y el nubarrón que rodea los tambores
    const litT = [0, 1, 2].map(k => tex(cloudCanvas(PAL.lit, k))), stT = [0, 1, 2, 3].map(k => tex(cloudCanvas(PAL.storm, k)));
    const spr = (map, col = 0xffffff, op = 1) => new TH.Sprite(new TH.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, opacity: op }));
    [[40, 22, -182, 75], [10, 40, -200, 90], [-60, 36, -180, 80], [110, 28, -190, 70]].forEach(([x, y, z, s], k) => { const c = spr(stT[k % 4], 0x9b8fb8); c.position.set(x, y, z); c.scale.set(s, s * .62, 1); sc.add(c); });
    const pass = []; const NP = low ? 12 : 20; for (let k = 0; k < NP; k++) { const c = spr(litT[k % 3], 0xffffff, .95), s = rnd(4, 9); const side = k % 2 ? 1 : -1;
      c.position.set(side * rnd((n - 1) / 2 * LW + 6, 32), rnd(-5.5, -2.5), rnd(-95, -6)); c.scale.set(s, s * .62, 1); sc.add(c); pass.push(c); }

    // relámpagos grandes a lo lejos (con destello en el cielo)
    const bigMat = boltMat(0xf4f0ff, 0x9a7cff, 1.7); let big = null, bigT = 0, nextBig = 1.2;
    const strike = () => { if (big) { sc.remove(big); big.geometry.dispose(); } const z = rnd(-220, -120), x = rnd(-.5, .5) * -z * 1.05, top = new TH.Vector3(x, rnd(45, 70), z);
      big = new TH.Mesh(boltGeo(boltSegs(top, new TH.Vector3(x + rnd(-20, 20), -7, z + rnd(-10, 10)), { depth: 7, bp: .45, w: 1 })), bigMat); big.frustumCulled = false; sc.add(big); bigT = .45; U.uFd.value.set(x, 40, z).normalize();
      try { C.tone(46 + ri(10), .25 + Math.random() * .3, 1.1, 'triangle', .05); C.tone(70, .2, .5, 'sine', .03); } catch (e) {} };

    // rayitos para atrapar: muchas formas precalculadas que se turnan (parpadeo sin rehacer geometría)
    const POOL = []; for (let k = 0; k < (low ? 12 : 18); k++) POOL.push(boltGeo(boltSegs(new TH.Vector3(rnd(-.12, .12), .72, 0), new TH.Vector3(rnd(-.12, .12), -.62, 0), { depth: 5, bp: .4, disp: .32, w: 1 })));
    const glowT = st.glow; const goldMat = boltMat(0xffeaa0, 0xff9000, .19);
    const mkBolt = () => { const g = new TH.Group(), m = new TH.Mesh(POOL[ri(POOL.length)], goldMat.clone()); m.frustumCulled = false; g.add(m);
      const h = new TH.Sprite(new TH.SpriteMaterial({ map: glowT, color: 0xffa31a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .7 })); h.scale.setScalar(1.7); g.add(h); g.userData = { m, h, nt: 0 }; return g; };
    // nubarrón: nube de tormenta pintada + resplandor que relampaguea dentro + un rayito violeta que cae a ratos
    const zapMat = boltMat(0xf0e8ff, 0x8a5cff, .1), ZAP = [0, 1, 2, 3].map(() => boltGeo(boltSegs(new TH.Vector3(0, -.15, 0), new TH.Vector3(rnd(-.2, .2), -1.05, 0), { depth: 4, bp: .3, disp: .22 })));
    const mkStorm = () => { const g = new TH.Group(), c = spr(stT[ri(4)], 0xffffff); c.scale.set(2.3, 1.55, 1); c.position.y = .1; g.add(c);
      const fl = new TH.Sprite(new TH.SpriteMaterial({ map: glowT, color: 0xa47cff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); fl.scale.set(1.6, 1.1, 1); fl.position.set(0, .1, .05); g.add(fl);
      const z = new TH.Mesh(ZAP[ri(4)], zapMat.clone()); z.visible = false; z.frustumCulled = false; g.add(z); g.userData = { c, fl, z, nt: rnd(.2, 1.4), on: 0 }; return g; };

    // nube de cada jugador: bolitas con panza azulada + colita en remolino (como nube mágica)
    const cloudGeo = (r) => { const g = new TH.SphereGeometry(r, 16, 12), p = g.attributes.position, c = []; for (let k = 0; k < p.count; k++) { const u = p.getY(k) / r, a = new TH.Color(0xb3b8e6).lerp(new TH.Color(0xffffff), Math.min(1, Math.max(0, (u + .55) / 1.1))); c.push(a.r, a.g, a.b); } g.setAttribute('color', new TH.Float32BufferAttribute(c, 3)); return g; };
    const cMat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .92, emissive: 0x3a2f4a, emissiveIntensity: .35 });
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const cx = F.laneX(i, n, LW); g.position.set(cx, 0, 2); sc.add(g); const cl = new TH.Group();
      [[0, 0, 0, .55], [-.42, -.04, .05, .44], [.44, -.03, .04, .46], [-.22, .1, -.28, .42], [.24, .12, -.3, .4], [-.7, -.1, -.1, .3], [.72, -.1, -.08, .32], [0, -.12, .32, .4]].forEach(([x, y, z, r]) => { const b = new TH.Mesh(cloudGeo(r), cMat); b.position.set(x, y, z); b.scale.y = .78; cl.add(b); });
      [[.72, -.05, .42, .2], [.9, .08, .6, .14], [.98, .22, .72, .1]].forEach(([x, y, z, r]) => { const b = new TH.Mesh(cloudGeo(r), cMat); b.position.set(x * (i % 2 ? -1 : 1), y, z); cl.add(b); });
      const halo = new TH.Sprite(new TH.SpriteMaterial({ map: glowT, color: 0xffd36a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); halo.scale.set(2.6, 1.6, 1); halo.position.y = .1; cl.add(halo);
      g.add(cl); const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.y = .35; mon.rotation.y = Math.PI; mon.userData.ride = true; g.add(mon); P.push({ g, cl, halo, mon, cx, lane: 1, x: 0, pts: 0, stun: 0, glow: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }

    // rayo que cae del cielo sobre la nube del que atrapa (¡zas!)
    const zasMat = boltMat(0xffffff, 0xffc23a, .15), zas = [];
    const zap = (p) => { const top = new TH.Vector3(p.g.position.x + rnd(-1, 1), 10, p.g.position.z - 5), m = new TH.Mesh(boltGeo(boltSegs(top, p.g.position.clone().setY(.9), { depth: 5, bp: .3 })), zasMat.clone()); m.frustumCulled = false; sc.add(m); zas.push({ m, t: .22 }); };

    // Una misma secuencia de peligros y oportunidades para todos los puestos.
    const objs = [],reserva=[[],[]];
    const sacar = bad => {
      const o=reserva[+bad].pop() || (bad?mkStorm():mkBolt());
      o.visible=true;
      if(bad) {
        const u=o.userData;
        u.on=0;u.nt=rnd(.2,1.4);u.z.visible=false;u.fl.material.opacity=0;u.c.material.color.setScalar(1);
      }
      return o;
    };
    // Una tira de rayos permite seguir un pequeño arco de carril a
    // carril. Dejar siempre un hueco de recuperación tras una tormenta.
    let ultimo=-1,anterior=false,serie=0;
    const spawn = z => {
      const bad = !anterior && Math.random()<.41;
      let lane=ri(3);
      if(ultimo!==-1 && Math.abs(lane-ultimo)===2 && !bad) lane=1;
      if(serie>=2 && lane===ultimo) lane=ultimo===1?ri(2)*2:1;
      serie=lane===ultimo?serie+1:1;ultimo=lane;anterior=bad;
      P.forEach((p, i) => {
        const o = sacar(bad);
        o.position.set(p.cx + lane - 1, .8, z);
        sc.add(o); objs.push({o, i, lane, bad, on:true});
      });
    };
    // El objeto oculto queda en la escena. Stage suelta sus materiales
    // al cerrar, también cuando se interrumpe una ronda antes del resultado.
    const drop = ob => {
      if(!ob.on)return;
      ob.on=false;ob.o.visible=false;reserva[+ob.bad].push(ob.o);
    };
    for (let z = -6; z > -60; z -= 4) spawn(z);
    let aspecto, labelTime=0;
    const encuadre = () => {
      if(aspecto===st.cam.aspect)return;
      aspecto=st.cam.aspect;labelTime=0;
      G.FZ_FIT(st,st.portrait ? new TH.Vector3(0,.2,-5) : new TH.Vector3(0,1.3,-2),
        6+n*1.6,st.portrait?7.1:4.7,(n-1)/2*LW+2,2);
      st.camP.copy(st.camT);
      P.forEach(p=>{p.g.userData.tagY=st.portrait?2.34:1.98;});
    };
    encuadre();
    const tg = F.tags(st, P.map(p => p.g), 'sm');
    const mark = (p, i) => {
      const wait = Math.ceil(p.stun * 10);
      const carga = p.carga || 0;
      if (p.markWait === wait && p.markPts === p.pts && p.alarma === p.riesgo && p.bateria === carga) return;
      p.bateria = carga;
      p.alarma = p.riesgo;
      p.markWait = wait; p.markPts = p.pts;
      const icon = wait
        ? '<path d="M5 9V7a5 5 0 0 1 10 0v2" fill="none" stroke="#542a86" stroke-width="3"/><rect x="2" y="8" width="16" height="11" rx="3" fill="#542a86"/><circle cx="10" cy="13" r="2" fill="white"/>'
        : '<path d="M9 1H17L12 8H18L5 19L8 11H3Z" fill="#ffca30" stroke="#81441a" stroke-width="1.3"/>';
      const bar = p.alarma && !wait ? '<strong style="display:block;background:#74263b;color:white;border-radius:1em;padding:0 .36em;font-size:.82em">¡Sal!</strong>' : wait ? '<i style="display:block;height:4px;background:#d9cdeb;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;background:#622db5;width:'+wait*10+'%"></i></i>' : '';
      const reserva = wait || p.alarma ? '' : carga===3
        ? '<svg width="38" height="13" viewBox="0 0 38 13" style="display:block;margin:auto" aria-label="Escudo cargado"><path d="M1 6H37" stroke="#027067" stroke-width="3"/><path d="M19 1L26 3Q26 10 19 12Q12 10 12 3Z" fill="#62f1ca" stroke="#064a4f" stroke-width="1.5"/><path d="M16 6L18 8L22 4" stroke="#064a4f" fill="none" stroke-width="1.5"/></svg>'
        : '<i style="display:block;border-radius:6px;overflow:hidden;background:#263559;height:5px"><i style="display:block;height:100%;width:'+(carga*100/3)+'%;background:'+(carga===3?'#59ffe5':'#ffd052')+'"></i></i>';
      tg.set(i, '<span style="display:flex;align-items:center;gap:4px;min-width:2em"><svg width="17" height="17" viewBox="0 0 20 20" aria-label="'+(wait ? 'Bloqueo temporal' : 'Rayos')+'">'+icon+'</svg>'+p.pts+'</span>'+bar+reserva);
    };
    let playing = false;
    const move = (p, dir) => {
      if (!playing) return false;
      // Una dirección al terminar el bloqueo. No se acumulan desplazamientos.
      if (p.stun > 0) {
        if (p.stun < .18 && p.lane + dir >= 0 && p.lane + dir <= 2) p.proximo = dir;
        return false;
      }
      const lane = p.lane + dir;
      if (lane < 0 || lane > 2) return false;
      p.lane = lane;
      return true;
    };
    const off = F.pads2(S0.pl, (i, s) => {
      if (move(P[i], s ? 1 : -1)) C.tone(600 + s * 100, 0, .04, 'sine', .04);
    });
    // animación del paisaje también durante la cuenta regresiva
    let T0 = 0; const amb = (t, dt) => { U.uT.value += dt; sky.position.copy(st.cam.position); drums.rotation.z += dt * .12; drums.position.y = 20 + Math.sin(U.uT.value * .5) * 1.2;
      U.uF.value = Math.max(0, U.uF.value - dt * 3.2); if (hemi) hemi.intensity = 1.15 + U.uF.value * 1.1;
      nextBig -= dt; if (nextBig <= 0) { strike(); U.uF.value = 1; nextBig = rnd(1.6, 3.6); }
      if (big) { bigT -= dt; bigMat.uniforms.uI.value = bigT > 0 ? (Math.random() < .7 ? rnd(.7, 1.4) : .15) : 0; if (bigT < .15 && bigT > 0 && Math.random() < .3) U.uF.value = Math.max(U.uF.value, .5); if (bigT <= 0) { sc.remove(big); big.geometry.dispose(); big = null; } }
      P.forEach((p, i) => { p.g.position.y = Math.sin(U.uT.value * 3 + i) * .12; p.glow = Math.max(0, p.glow - dt * 2.5); p.halo.material.opacity = p.glow * .9; });
      for (let k = zas.length - 1; k >= 0; k--) { const z = zas[k]; z.t -= dt; z.m.material.uniforms.uI.value = z.t > 0 ? rnd(.7, 1.3) : 0; if (z.t <= 0) { sc.remove(z.m); z.m.geometry.dispose(); z.m.material.dispose(); zas.splice(k, 1); } }
      objs.forEach(ob => { if (!ob.on) return; const u = ob.o.userData; u.nt -= dt;
        if (!ob.bad) { if (u.nt <= 0) { u.m.geometry = POOL[ri(POOL.length)]; u.nt = rnd(.05, .12); u.m.scale.x = Math.random() < .5 ? -1 : 1; } u.m.material.uniforms.uI.value = rnd(.6, 1.05); u.h.material.opacity = .3 + Math.random() * .2; ob.o.rotation.y += dt; }
        else { if (u.nt <= 0 && !u.on) { u.on = rnd(.12, .3); u.nt = rnd(.6, 1.8); u.z.geometry = ZAP[ri(4)]; u.z.visible = true; } if (u.on > 0) { u.on -= dt; const f = Math.random() < .6 ? 1 : .2; u.fl.material.opacity = .85 * f; u.c.material.color.setScalar(1 + .9 * f); u.z.material.uniforms.uI.value = f * rnd(.8, 1.3); if (u.on <= 0) { u.on = 0; u.z.visible = false; u.fl.material.opacity = 0; u.c.material.color.setScalar(1); } }
          u.c.material.rotation = Math.sin(U.uT.value * 1.3 + ob.o.position.x) * .05; } });
      return false; };
    const ambOff = F.runLoop(st, (t, dt) => { amb(t, dt); return T0 < 0; });
    const ck = F.clock(25); await C.countdown();
    playing = true;
    let travel = 0;
    await F.runLoop(st, (t, dt) => {
      encuadre();ck.set(t);
      const dz = (8 + (t - dt / 2) * .25) * dt;
      travel += dz;
      if (travel >= 4) { travel -= 4; spawn(-58 + travel - dz); }
      pass.forEach(c => { c.position.z += dz * .8; c.material.opacity = .95 * Math.min(1, Math.max(0, (-2 - c.position.z) / 8), (c.position.z + 100) / 15); if (c.position.z > -2) { c.position.z -= rnd(95, 100); c.position.x = (c.position.x > 0 ? 1 : -1) * rnd((n - 1) / 2 * LW + 6, 32); } });
      for (let k = objs.length - 1; k >= 0; k--) if (!objs[k].on) objs.splice(k, 1);
      const slide = 1 - Math.exp(-10 * dt);
      P.forEach(p => {
        p.stun = p.stun <= dt + 1e-8 ? 0 : p.stun - dt;
        if (p.stun === 0 && p.proximo) { move(p,p.proximo); p.proximo=0; }
        p.prevX = p.x;
        p.x += (p.lane - 1 - p.x) * slide;
        p.g.position.x = p.cx + p.x;
        // Inclinar la nube con el cambio de carril, sin latigazo si se
        // pulsa dos veces seguidas. El personaje compensa con el cuerpo.
        const balance = Math.max(-.32, Math.min(.32, (1 + p.x - p.lane) * .52));
        p.cl.rotation.z += (balance - p.cl.rotation.z) * (1 - Math.exp(-dt * 14));
        p.mon.rotation.z = Math.sin(t * 24) * .12 * p.stun - .4 * p.cl.rotation.z;
      });
      objs.forEach(ob => {
        const p = P[ob.i], pos = ob.o.position, z0 = pos.z;
        pos.z += dz;
        if (z0 > 2.5 || pos.z < 1.5 || dz <= 0) { if (pos.z > 6) drop(ob); return; }
        // Recortar el trayecto lateral al tiempo que el objeto cruza la nube.
        const dx = p.x - p.prevX;
        const x0 = p.prevX + dx * Math.max(0, (1.5 - z0) / dz);
        const x1 = p.prevX + dx * Math.min(1, (2.5 - z0) / dz);
        const x = ob.lane - 1;
        if (x < Math.min(x0,x1) - .48 || x > Math.max(x0,x1) + .48) return;
        const at = pos.clone(); at.z = 2; drop(ob);
        // Acumular tres rayos descarga medio segundo del siguiente bloqueo.
        st.grada?.dar(ob.i,ob.bad?'pena':p.carga===2?'triunfo':'alegria');
        // Los tres rayos anuncian el escudo al completar la carga.
        if (!ob.bad && p.carga===2) G.FZ_HUELLA?.(st,ob.i,at,'M1-16L10-16L3-3L12-3L-5 16L-2 3L-13 3Z','#47dfce',3,1.36,.2);
        if (ob.bad) { p.escudo=false;p.proximo=0; p.stun = p.carga >= 3 ? .5 : 1; if (!(st.edicion==='g:nubes') || p.carga < 3) p.pts = Math.max(0, p.pts - 1); p.carga = 0; C.tone(120, 0, .2, 'sine', .1); act(p.mon, 'fall', 1); st.burst(at, ['#8a5cff', '#d8ccff', '#2a2440'], 14, { spd: 2.4, size: .35 }); try { G.FZ_ANIM && G.FZ_ANIM.dizzy && G.FZ_ANIM.dizzy(p.mon, 1); } catch (e) {} }
        else { p.carga = Math.min(3, (p.carga || 0) + 1); p.pts++; p.glow = 1; if (p.carga === 3 && !p.escudo) st.burst(at, ['#51eaca','#faf7b2'], 7, { spd: 2, size: .18 }); p.escudo=p.carga===3; zap(p); C.sfx.coin(1); C.tone(1400, 0, .06, 'square', .025); st.burst(at, ['#fff6c8', '#ffc21a', '#ffffff'], 12, { spd: 2.6, size: .3 }); }
      });
      // La CPU decide después de los choques, como los botones entre cuadros.
      P.forEach((p, i) => {
        if(!p.cpu || p.stun>0 || t<p.reaccion)return;
        p.reaccion=t+reaccionNube(p.cpu,Math.random());
        const dir=carrilSeguro(objs,i,p.lane,[4.5,5.4,6.9][p.cpu-1]);
        if(dir)move(p,dir);
      });
      // No reconstruir etiquetas ni forzar la medición de texto en cada cuadro.
      P.forEach((p,i) => {
        // La nube oscura de tu carril está a menos de medio segundo.
        p.riesgo = !p.cpu && objs.some(o => o.on && o.i === i && o.bad &&
          o.lane === p.lane && o.o.position.z < 1.5 && (1.5 - o.o.position.z) < (8 + t * .25) * .48);
        mark(p,i);
        // El borde cambia al habilitar la cola de entrada, también con escudo.
        tg.guia?.(i,p.stun>0 ? 1-p.stun : null,.82,1,p.stun>=.18);
      });
      if (t >= labelTime) { tg.place(); labelTime = t + 1/30; }
      return t >= 25;
    });
    playing = false;
    T0 = -1; ck.rm(); off();
    const orden = F.rankBy(n, i => P[i].pts);
    // Nada debe seguir tapando a quien llega. Retirar el aviso de riesgo
    // y devolver la nube a la horizontal antes de la pose.
    for (const ob of objs) if (ob.on) drop(ob);
    const balance = P.map(p => [p.cl.rotation.z,p.mon.rotation.z]);
    P.forEach((p,i) => { p.stun = 0; p.riesgo = false; mark(p,i); });
    tg.place();
    try {
      return await F.remate(st,P,orden,1080,{
        tags:tg, gesto:'propio', altura:1.5, elevacion:.2,
        festejo:P[orden[0]].pts>0,
        recoger(k) {
          P.forEach((p,i) => {
            p.cl.rotation.z = balance[i][0]*(1-k);
            p.mon.rotation.z = balance[i][1]*(1-k);
          });
        }
      });
    } finally {
      tg.rm(); POOL.forEach(g => g.dispose()); ZAP.forEach(g => g.dispose());
    }
  } };
})();
