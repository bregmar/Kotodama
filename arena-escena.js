// Kotodama Arena: escenario premium de las batallas (solo el lugar: cielo, luz, suelo, plataforma, templo y clima).
// Reemplaza A.Scene.prototype.buildWorld de arena3d.js. Los poderes y las criaturas siguen en arena3d.js / arena-fx.js.
// Pensado para iPad: piezas juntadas en pocas mallas, partículas animadas en la tarjeta gráfica (sin trabajo por cuadro en JS),
// una sola luz con sombra (mapa 1024) y nada de posproceso.  localStorage.kArenaEsc = '0' vuelve al escenario anterior.
(function () {
const A = window.ARENA; if (!A || !A.Scene) return;
const T = () => window.THREE;
const G = () => (window.K && K.games) || {};
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const off = () => { try { return localStorage.getItem('kArenaEsc') === '0'; } catch (e) { return false; } };
const ctex = (w, h, draw, o = {}) => { const TH = T(), c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new TH.CanvasTexture(c); if (o.srgb !== false) t.colorSpace = TH.SRGBColorSpace; if (o.rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(o.rep[0], o.rep[1]); } t.anisotropy = 8; return t; };
const hex = (c) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rgb = (h) => { const c = new (T().Color)(h); return [c.r, c.g, c.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255)); }; // THREE.Color guarda lineal

// ---------- cada lugar del Camino con su propio paisaje ----------
// trees: tipos de árbol de FZ_FX2; gr: pasto; sand: color de la grava rastrillada; stone: piedra de la plataforma; water: [hondo, orilla]
const LOOK = {
  asia: { trees: ['sakura', 'sakura', 'pine', 'maple'], gr: [0x6fae4a, 0x82c25a, 0x5d9a3e], grass: 1, sand: '#e7dccb', stone: '#d8cdbd', trim: '#c8a24a', water: [0x16607a, 0x52c3c9], kanji: ['魂', '勇', '龍', '桜'], flag: '#c0182b' },
  america: { trees: ['bush', 'cedar', 'pine', 'bush'], gr: [0x4f9a35, 0x67b444, 0x3f8a2c], grass: 1, sand: '#d9cfae', stone: '#cfc6ae', trim: '#d7a83a', water: [0x0f5f66, 0x3fbfa8], kanji: ['力', '勇', '森', '鷲'], flag: '#1f7a46' },
  europa: { trees: ['cedar', 'pine', 'cedar', 'bush'], gr: [0x5f9a48, 0x76ad58, 0x4c8a3c], grass: 1, sand: '#dcdad2', stone: '#d4d3cc', trim: '#b9c2d8', water: [0x1a4f7a, 0x5ab0d0], kanji: ['騎', '勇', '城', '剣'], flag: '#2a4c9a' },
  africa: { trees: ['acacia', 'acacia', 'bush'], gr: [0xb59a4a, 0xc7ab55, 0x9c8a3e], grass: 1, sand: '#e8cc98', stone: '#dcc39a', trim: '#e0a63a', water: [0x2a6a6a, 0x6ac0a0], kanji: ['獅', '力', '陽', '砂'], flag: '#c9651c' },
  oceania: { trees: ['palm', 'palm', 'bush'], gr: [0x5fae52, 0x7cc466, 0x4e9a44], grass: 1, sand: '#f1e4c2', stone: '#e6dcc6', trim: '#3fc9c0', water: [0x0a6f8f, 0x45e0d8], kanji: ['海', '波', '島', '魂'], flag: '#11869a' },
  india: { trees: ['sakura', 'maple', 'bush'], gr: [0x6ea84c, 0x84bc5c, 0x5a9440], grass: 1, sand: '#ecd9d6', stone: '#e3cfcf', trim: '#e0a640', water: [0x1a5f7a, 0x5ac8c8], kanji: ['蓮', '象', '魂', '光'], flag: '#b0216a' },
  artico: { trees: ['snowpine', 'snowpine', 'snowpine'], gr: null, sand: '#e6eefc', stone: '#cfdaf0', trim: '#9fe8ff', water: [0x0c2f5a, 0x5aa8d8], kanji: ['氷', '雪', '狼', '星'], flag: '#3a6ad0', snow: 1 },
  dojo: { trees: ['pine', 'maple', 'pine', 'cedar'], gr: [0x3f6a3a, 0x4f7a44, 0x35592f], grass: 1, sand: '#cfc6b4', stone: '#8c8478', trim: '#e0b04a', water: [0x0a2a40, 0x2f6f8a], kanji: ['武', '道', '魂', '龍'], flag: '#8a1a22' }
};

// ---------- geometría ----------
// torno: perfil [[radio, alto, color]] girado; segs = lados
const lathe = (prof, segs = 96) => { const TH = T(), pos = [], col = [], idx = [], c = new TH.Color(); const n = prof.length;
  for (let s = 0; s <= segs; s++) { const a = s / segs * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); prof.forEach(([r, y, cc]) => { pos.push(ca * r, y, sa * r); c.set(cc); const k = 1 + (Math.random() - .5) * .05; col.push(c.r * k, c.g * k, c.b * k); }); }
  for (let s = 0; s < segs; s++) for (let j = 0; j < n - 1; j++) { const a = s * n + j, b = a + 1, d = a + n, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// anillo radial r0..r1 con alto h(r, a), uv (r, a) y atributo opcional
const ringGrid = (r0, r1, nr, na, h, opt = {}) => { const TH = T(), pos = [], uv = [], idx = [], col = [], ex = [];
  for (let i = 0; i <= nr; i++) { const t = i / nr, r = opt.log ? r0 * Math.pow(r1 / r0, t) : r0 + (r1 - r0) * t;
    for (let j = 0; j <= na; j++) { const a = j / na * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, h(r, a, x, z), z); uv.push(r, j / na); if (opt.col) col.push(...opt.col(r, a, x, z)); if (opt.ex) ex.push(opt.ex(r, a)); } }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + 1, c = a + na + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2));
  if (opt.col) g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); if (opt.ex) g.setAttribute('edge', new TH.Float32BufferAttribute(ex, 1));
  g.setIndex(idx); g.computeVertexNormals(); return g; };
// ruido suave barato
const hn = (x, z) => Math.sin(x * .11 + Math.sin(z * .07) * 2) * .5 + Math.sin(z * .13 + x * .05) * .35 + Math.sin((x + z) * .31) * .15;

// ---------- partículas animadas en la tarjeta gráfica ----------
// mode 0 = punto suave, 1 = gota alargada (lluvia), 2 = pétalo/hoja que gira, 3 = estrella
const gpuParts = (n, o) => { const TH = T(), pos = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let k = 0; k < n; k++) { pos[k * 3] = rnd(o.box[0], o.box[1]); pos[k * 3 + 1] = rnd(0, o.h); pos[k * 3 + 2] = rnd(o.box[2], o.box[3]); sd[k] = Math.random(); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new TH.Float32BufferAttribute(sd, 1));
  const U = { uT: { value: 0 }, uC: { value: new TH.Color(o.col || 0xffffff) }, uS: { value: o.size || 6 }, uV: { value: o.fall || 1 }, uW: { value: new TH.Vector2(o.wind ? o.wind[0] : 0, o.wind ? o.wind[1] : 0) }, uH: { value: o.h }, uY0: { value: o.y0 || 0 }, uO: { value: o.op || .9 }, uM: { value: o.mode || 0 }, uPR: { value: 1 }, uImpacto: { value: new Float32Array(4) } };
  const m = new TH.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: o.add ? TH.AdditiveBlending : TH.NormalBlending,
    vertexShader: `attribute float seed; uniform float uT, uS, uV, uH, uY0, uPR; uniform vec2 uW; uniform vec4 uImpacto; varying float vA, vR, vSd;
      void main(){ vec3 p = position; float t = uT * (0.6 + seed * 0.8);
        p.y = uY0 + mod(p.y - t * uV, uH); p.x += uW.x * mod(t, 60.0) * 0.6 + sin(t * 0.9 + seed * 40.0) * 0.5; p.z += uW.y * mod(t, 60.0) * 0.6 + cos(t * 0.7 + seed * 30.0) * 0.4;
        p.x = mod(p.x + 40.0, 80.0) - 40.0; p.z = mod(p.z + 40.0, 80.0) - 40.0;
        if (uImpacto.w > 0.0) {
          vec2 delta = p.xz - uImpacto.xy;
          float d = length(delta), fase = uImpacto.z - d * 0.041;
          float onda = uImpacto.w * smoothstep(0.0, 0.12, fase) * (1.0 - smoothstep(0.12, 0.68, fase))
            * (1.0 - smoothstep(3.0, 11.0, p.y)) * (1.0 - smoothstep(6.0, 14.0, d));
          p.xz += (delta + vec2(-delta.y, delta.x) * 0.26) / max(0.4, d) * onda * (0.75 + 0.68 * seed);
          p.y += onda * (0.56 + 0.64 * seed);
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = uS * uPR * (0.6 + seed * 0.8) * (12.0 / max(1.0, -mv.z));
        float yy = (p.y - uY0) / uH; vA = smoothstep(0.0, 0.08, yy) * smoothstep(1.0, 0.85, yy) * smoothstep(70.0, 30.0, -mv.z); vR = t * (1.0 + seed * 2.0) + seed * 6.28; vSd = seed; }`,
    fragmentShader: `uniform vec3 uC; uniform float uO, uM, uT; varying float vA, vR, vSd;
      void main(){ vec2 q = gl_PointCoord - 0.5; float a;
        if (uM < 0.5) { a = smoothstep(0.5, 0.0, length(q)); }
        else if (uM < 1.5) { a = smoothstep(0.06, 0.0, abs(q.x + q.y * 0.12)) * smoothstep(0.5, 0.2, abs(q.y)); }
        else if (uM < 2.5) { float c = cos(vR), s = sin(vR); vec2 r = vec2(c * q.x - s * q.y, s * q.x + c * q.y); r.y *= 1.0 + 0.8 * abs(sin(vR * 1.3)); a = smoothstep(0.32, 0.26, length(r * vec2(1.0, 1.9))); }
        else if (uM > 3.5) { a = smoothstep(0.05, 0.0, abs(q.y)) * smoothstep(0.5, 0.1, abs(q.x)); }
        else { float tw = 0.55 + 0.45 * sin(uT * 2.0 + vSd * 50.0); a = (smoothstep(0.5, 0.0, length(q)) * 0.5 + smoothstep(0.08, 0.0, abs(q.x)) * smoothstep(0.5, 0.0, abs(q.y)) * 0.5 + smoothstep(0.08, 0.0, abs(q.y)) * smoothstep(0.5, 0.0, abs(q.x)) * 0.5) * tw; }
        if (a < 0.01) discard; vec3 col = uC; if (uM > 1.5 && uM < 2.5) col *= 0.85 + 0.3 * vSd;
        gl_FragColor = vec4(col, a * uO * vA); }` });
  const p = new TH.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; p.userData.U = U; return p; };

// ---------- piezas japonesas ----------
// farol de piedra (tōrō): base, pilar, caja de fuego con ventanitas que brillan, techo con puntas y joya
const toro = (stone) => { const FX2 = G().FZ_FX2, B = FX2.B(), s = stone, d = FX2.shade(stone, -.12);
  B.add('cyl6', 0, .12, 0, 1.1, .24, 1.1, d).add('cyl6', 0, .32, 0, .8, .18, .8, s).add('cyl12', 0, 1.05, 0, .34, 1.3, .34, s).add('cyl6', 0, 1.78, 0, .9, .16, .9, d);
  B.add('box', 0, 2.12, 0, .62, .52, .62, s); B.add('box', 0, 2.12, 0, .64, .3, .3, 0x2a1d10).add('box', 0, 2.12, 0, .3, .3, .64, 0x2a1d10);
  B.add('cone4', 0, 2.62, 0, 1.55, .5, 1.55, d, Math.PI / 4).add('cyl6', 0, 2.42, 0, 1.2, .08, 1.2, d).add('sph', 0, 2.98, 0, .22, .3, .22, s).add('cyl6', 0, 2.85, 0, .18, .1, .18, d);
  const g = new (T().Group)(); g.add(B.mesh({ noise: .1, ao: true, ao0: .7 })); return g; };
// gran torii laqueado bermellón con kasagi curvo y placa 言霊
const torii = (w = 8.6, h = 7.2) => { const TH = T(), FX2 = G().FZ_FX2, B = FX2.B(), red = 0xd8361f, blk = 0x1d1a18, cap = 0x2b2622;
  [-1, 1].forEach(sd => { const x = sd * w * .36; B.seg([x, 0, 0], [x * .96, h - .5, 0], .36, 0, red, 'cyl12'); B.add('cyl12', x, .35, 0, .9, .7, .9, blk); B.add('cyl12', x * .96, h - 1.95, 0, .62, .12, .62, blk); });
  B.add('box', 0, h - 2.15, 0, w * .92, .38, .34, red); // nuki
  B.add('box', 0, h - 1.3, 0, .5, 1.3, .3, red).add('box', 0, h - 1.3, .14, 1.3, 1.0, .1, blk); // gakuzuka y placa
  const N = 18; for (let k = 0; k < N; k++) { const t0 = k / N - .5, t1 = (k + 1) / N - .5, y0 = h - .5 + Math.pow(Math.abs(t0) * 2, 2.6) * .55, y1 = h - .5 + Math.pow(Math.abs(t1) * 2, 2.6) * .55, W = w * 1.22;
    B.seg([t0 * W, y0, 0], [t1 * W, y1, 0], .2, 0, red, 'box'); B.seg([t0 * W * 1.04, y0 + .34, 0], [t1 * W * 1.04, y1 + .34, 0], .26, 0, cap, 'box'); }
  const grp = new TH.Group(); grp.add(B.mesh({ noise: .03, m: { roughness: .45, flatShading: false } }));
  const pl = new TH.Mesh(new TH.PlaneGeometry(1.05, .82), new TH.MeshStandardMaterial({ map: ctex(128, 100, (g, W, H) => { g.fillStyle = '#16120f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d4a84a'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#f0c860'; g.font = 'bold 38px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('言霊', W / 2, H / 2 + 2); }), emissive: 0xffc860, emissiveIntensity: .25, roughness: .5 }));
  pl.position.set(0, h - 1.3, .2); grp.add(pl); return grp; };
// bandera nobori que ondea (sombreador en vértices)
const flagMats = [];
const nobori = (col, kanji, U) => { const TH = T(), g = new TH.Group();
  const pole = new TH.Mesh(new TH.CylinderGeometry(.05, .06, 5.2, 6), new TH.MeshStandardMaterial({ color: 0x2b2118, roughness: .6 })); pole.position.y = 2.6; g.add(pole);
  const tx = ctex(96, 320, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(0, 0, W, 22); for (let k = 0; k < 6; k++) c.fillRect(6 + k * 15, 22, 6, 6);
    c.beginPath(); c.arc(W / 2, 80, 30, 0, 7); c.fill(); c.fillStyle = col; c.font = 'bold 40px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kanji[0], W / 2, 82);
    c.fillStyle = '#fff'; c.font = 'bold 46px "Hiragino Mincho ProN","Yu Mincho",serif'; c.fillText(kanji[1], W / 2, 170); c.fillText(kanji[2], W / 2, 232); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(W - 8, 0, 8, H); });
  const geo = new TH.PlaneGeometry(.95, 3.2, 6, 10); geo.translate(.5, 0, 0);
  const m = new TH.MeshStandardMaterial({ map: tx, side: TH.DoubleSide, roughness: .8 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT; sh.uniforms.uWk = U.uWk; sh.vertexShader = 'uniform float uT; uniform float uWk;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fx = max(0.0, position.x); transformed.z += sin(uT * (2.6 + uWk * 2.0) + position.x * 3.2 + position.y * 1.1) * 0.14 * fx * (1.0 + uWk * 1.6);
      transformed.y += sin(uT * 2.0 + position.x * 2.0) * 0.03 * fx;`); };
  const fl = new TH.Mesh(geo, m); fl.position.set(.06, 3.45, 0); fl.castShadow = false; g.add(fl);
  const bar = new TH.Mesh(new TH.CylinderGeometry(.03, .03, 1.0, 5), pole.material); bar.rotation.z = Math.PI / 2; bar.position.set(.55, 5.05, 0); g.add(bar); return g; };
// acacia (copa plana) y palmera, para África y Oceanía
const acacia = () => { const FX2 = G().FZ_FX2, B = FX2.B(), bark = 0x5a4030; const top = [0, 2.6, 0];
  B.seg([0, 0, 0], [.2, 1.6, 0], .16, 0, bark); [[-1.1, 2.5, .3], [1.2, 2.6, -.2], [.1, 2.7, 1]].forEach(e => B.seg([.2, 1.6, 0], e, .08, 0, bark));
  for (let k = 0; k < 9; k++) { const a = rnd(0, 6.28), r = rnd(0, 1.6); B.add('sph', Math.cos(a) * r, 2.75 + rnd(-.1, .15), Math.sin(a) * r, rnd(1.2, 1.8), rnd(.35, .5), rnd(1.2, 1.8), pick([0x6a8a3a, 0x7a9a44, 0x5a7a30])); }
  const g = new (T().Group)(); const FX = G().FZ_FX; g.add(B.mesh({ ao: true, ao0: .7, noise: .08, mat: FX ? FX.vmat('acacia', { flatShading: true, roughness: .9 }, .03) : null })); return g; };
const palm = () => { const FX2 = G().FZ_FX2, B = FX2.B(), bark = 0x8a6a48; let p = [0, 0, 0]; const lean = rnd(-.5, .5);
  for (let k = 1; k <= 6; k++) { const q = [lean * k * k * .03, k * .62, lean * .2 * k * .1]; B.seg(p, q, .16 - k * .012, 0, k % 2 ? bark : 0x7a5a3a); p = q; }
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + rnd(-.2, .2); for (let j = 0; j < 4; j++) { const r0 = j * .45, r1 = (j + 1) * .45, y0 = -Math.pow(j / 4, 1.6) * 1.1, y1 = -Math.pow((j + 1) / 4, 1.6) * 1.1;
      B.seg([p[0] + Math.cos(a) * r0, p[1] + y0, p[2] + Math.sin(a) * r0], [p[0] + Math.cos(a) * r1, p[1] + y1, p[2] + Math.sin(a) * r1], .2 - j * .03, 0, pick([0x3f9a3a, 0x4fae44, 0x358a30]), 'box'); } }
  B.add('sph', p[0], p[1] - .1, p[2], .5, .4, .5, 0x6a4a2a); const g = new (T().Group)(); const FX = G().FZ_FX; g.add(B.mesh({ ao: true, ao0: .7, noise: .06, mat: FX ? FX.vmat('palm', { flatShading: true, roughness: .85 }, .05) : null })); return g; };
const snowpine = () => { const FX2 = G().FZ_FX2, B = FX2.B(); B.seg([0, 0, 0], [0, 1, 0], .2, 0, 0x4a3628);
  for (let k = 0; k < 5; k++) { const y = 1 + k * .85, r = 1.6 - k * .28; B.add('cone', 0, y + .5, 0, r * 2, 1.3, r * 2, k % 2 ? 0x2a5a4a : 0x24503f); B.add('cone', 0, y + .72, 0, r * 1.5, .7, r * 1.5, 0xf4f8ff); }
  const g = new (T().Group)(); const FX = G().FZ_FX; g.add(B.mesh({ ao: true, ao0: .75, noise: .05, mat: FX ? FX.vmat('snowpine', { flatShading: true, roughness: .9 }, .02) : null })); return g; };
const makeTree = (k) => { const FX2 = G().FZ_FX2; if (k === 'acacia') return acacia(); if (k === 'palm') return palm(); if (k === 'snowpine') return snowpine(); return FX2[k] ? FX2[k]() : null; };

// ---------- texturas de la plataforma ----------
// Una pieza del blasón, repetida alrededor del centro. Siluetas grandes para que
// sigan leyéndose en el escorzo de la cámara baja y en el reflejo de los poderes.
const crests = {
  asia: [5, 'M0 -40 C-46 -66 -105 -172 -21 -237 L0 -209 L21 -237 C105 -172 46 -66 0 -40 Z'], // cerezo
  america: [6, 'M-9 -42 Q-95 -124 -11 -236 L30 -202 L16 -157 L51 -181 Q83 -95 13 -42 L5 -166 Z'], // hojas
  europa: [4, 'M0 -42 Q-18 -101 -117 -114 Q-93 -176 -20 -109 L-46 -183 L0 -242 L46 -183 L20 -109 Q93 -176 117 -114 Q18 -101 0 -42 Z'], // lirio
  africa: [9, 'M0 -43 Q-66 -98 -29 -155 L0 -241 Q75 -163 13 -78 L9 -143 Z'], // sol
  oceania: [4, 'M-17 -42 C-153 -164 73 -302 169 -150 Q75 -205 17 -162 C125 -172 104 -42 44 -68 Q98 -119 26 -127 Q-23 -123 -17 -42 Z'], // ola
  india: [8, 'M0 -45 C-80 -122 -37 -136 0 -239 C37 -136 80 -122 0 -45 Z M0 -101 Q-21 -119 0 -166 Q21 -119 0 -101 Z'], // loto
  artico: [6, 'M0 -45 L-16 -68 L-16 -96 L-67 -135 L-58 -158 L-16 -130 L-16 -177 L-35 -195 L0 -243 L35 -195 L16 -177 L16 -130 L58 -158 L67 -135 L16 -96 L16 -68 Z'], // cristal
  dojo: [3, 'M-155 -163 C34 -327 279 -84 66 -19 C-4 2 -65 -103 12 -136 Q-34 -189 -155 -163 Z'] // tomoe
};

// El color y la emisión comparten el mismo dibujo. La máscara solo ilumina el
// metal, dejando la laca en sombra alrededor de las auras de los combatientes.
const inlay = (g, L, th, mask) => {
  const [count, motif] = crests[th.bg] || crests.asia, petal = new Path2D(motif);
  const turn = Math.PI * 2, ink = rgb(L.flag), metal = rgb(L.trim);
  const lacquer = mask ? '#000' : hex(mixc(ink, [36, 32, 55], .52));
  const deep = mask ? '#000' : hex(mixc(ink, [17, 19, 41], .8));
  const gilt = mask ? '#fff' : g.createLinearGradient(-740, -590, 690, 750);
  if (!mask) {
    const shine = hex(mixc(metal, [255, 255, 242], .67));
    [L.trim, shine, L.trim, shine, L.trim].forEach((c, i) => gilt.addColorStop(i / 4, c));
  }
  const band = (r, w, color) => {
    g.beginPath(); g.arc(0, 0, r, 0, turn);
    g.lineWidth = w; g.strokeStyle = color; g.stroke();
  };
  const disk = (r, color) => {
    g.beginPath(); g.arc(0, 0, r, 0, turn); g.fillStyle = color; g.fill();
  };

  const blossom = () => {
    g.save(); g.fillStyle = gilt;
    for (let k = 0; k < count; k++) {
      g.fill(petal, 'evenodd'); g.rotate(turn / count);
    }
    g.restore();
  };

  // Borde de laca y cenefa de olas. Un solo trazado por material.
  band(966, 116, deep); band(964, 84, lacquer);
  band(1006, 12, gilt); band(923, 12, gilt); band(895, 5, gilt);
  if (!mask) {
    g.save(); g.beginPath();
    for (let k = 0; k < 96; k++) {
      for (const r of [29, 17]) { g.moveTo(-r, -950); g.arc(0, -950, r, Math.PI, turn); }
      g.rotate(turn / 96);
    }
    g.strokeStyle = hex(mixc(ink, metal, .52)); g.lineWidth = 5; g.stroke(); g.restore();
  }

  // Reservar la zona de los pies (a unos 520 px del centro) para las auras.
  band(792, 7, gilt);
  g.save(); g.fillStyle = gilt;
  for (let i = 0; i < 8; i++) {
    g.rotate(turn / 8);
    g.beginPath(); g.moveTo(-196, -765); g.lineTo(0, -818);
    g.lineTo(196, -765); g.lineTo(0, -788); g.closePath(); g.fill();
    g.save(); g.translate(0, -794);
    disk(78, deep); band(68, 9, gilt); disk(55, lacquer);
    g.scale(.2, .2); blossom();
    g.restore();
  }
  g.restore();

  // Sello central. Las puntas marcan los ejes sin atravesar las auras.
  disk(342, deep); disk(307, lacquer); disk(256, deep);
  band(329, 13, gilt); band(264, 8, gilt); band(366, 5, gilt);
  g.save(); g.fillStyle = gilt;
  for (let i = 0; i < 16; i++) {
    g.beginPath(); g.moveTo(0, -269); g.lineTo(-20, -296);
    g.lineTo(0, i % 2 ? -319 : -389); g.lineTo(20, -296); g.closePath(); g.fill();
    g.rotate(turn / 16);
  }
  g.restore();
  if (!mask) {
    const glaze = g.createLinearGradient(-65, -245, 65, 245);
    glaze.addColorStop(0, deep); glaze.addColorStop(.42, lacquer); glaze.addColorStop(1, deep);
    disk(252, glaze);
    // Bisel de las incrustaciones. Los brillos se calculan una sola vez.
    g.save(); g.translate(0, 7); g.strokeStyle = '#150f26'; g.lineWidth = 6;
    for (let i = 0; i < count; i++) { g.stroke(petal); g.rotate(turn / count); }
    g.restore();
  }
  blossom(); disk(30, gilt);
};
const platTex = (L, th) => { const S = 2048, C = S / 2;
  const stone = rgb(L.stone).map(v => v * .77);
  const base = ctex(S, S, (g) => { g.fillStyle = hex(stone); g.fillRect(0, 0, S, S);
    // losas en anillos concéntricos con juntas
    const rings = [0, 150, 290, 430, 560, 690, 820, 930]; for (let i = 0; i < rings.length - 1; i++) { const r0 = rings[i], r1 = rings[i + 1], n = i ? 10 + i * 6 : 1;
      for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2 + i * .2, a1 = (k + 1) / n * Math.PI * 2 + i * .2; const v = (Math.random() - .5) * 26; g.fillStyle = hex(stone.map(c => c + v)); g.beginPath(); g.arc(C, C, r1, a0, a1); g.arc(C, C, Math.max(1, r0), a1, a0, true); g.closePath(); g.fill();
        if (n > 1) { g.strokeStyle = 'rgba(40,30,20,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(C + Math.cos(a0) * r0, C + Math.sin(a0) * r0); g.lineTo(C + Math.cos(a0) * r1, C + Math.sin(a0) * r1); g.stroke(); } }
      g.strokeStyle = 'rgba(40,30,20,.4)'; g.lineWidth = 4; g.beginPath(); g.arc(C, C, r1, 0, 7); g.stroke(); }
    // Grano fino, sin analizar miles de cadenas de color en cada combate.
    for (let k = 0; k < 9000; k++) {
      g.fillStyle = Math.random() < .5 ? '#fff' : '#1e1812'; g.globalAlpha = Math.random() * .07;
      const x = Math.random() * S, y = Math.random() * S, r = 1 + Math.random() * 4;
      g.fillRect(x, y, r, r);
    }
    g.globalAlpha = 1;
    const rg = g.createRadialGradient(C, C, 290, C, C, 940);
    rg.addColorStop(0, 'rgba(255,250,235,.18)'); rg.addColorStop(.45, 'rgba(42,29,58,.06)');
    rg.addColorStop(1, 'rgba(42,29,58,.48)'); g.fillStyle = rg; g.fillRect(0, 0, S, S);
    g.translate(C, C); inlay(g, L, th, false);
  });
  const em = ctex(C, C, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, C, C);
    g.scale(.5, .5); g.translate(C, C); inlay(g, L, th, true);
  });
  return { base, em }; };
// grava rastrillada (karesansui): franjas a lo largo del radio
const rakeTex = (col, snow) => ctex(256, 256, (g, W, H) => { const c = rgb(col); g.fillStyle = hex(c); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { const y = (i + .5) * W / 8; const gr = g.createLinearGradient(y - 16, 0, y + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.35, `rgba(70,55,40,${snow ? .12 : .22})`); gr.addColorStop(.55, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(y - 16, 0, 32, H); }
  for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '60,50,40'},${Math.random() * .25})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 2); } }, { rep: [1, 64] });
const noiseTex = (col, k = .1) => ctex(256, 256, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '20,30,10'},${Math.random() * k})`; const s = 1 + Math.random() * 5; g.fillRect(Math.random() * W, Math.random() * H, s, s); } }, { rep: [1, 1] });

// ---------- el escenario ----------
const P = A.Scene.prototype, oldBuild = P.buildWorld, oldLoop = P.loop;
P.buildWorld = async function () {
  if (off()) return oldBuild.call(this);
  const TH = T(), s = this.s, th = this.th, L = LOOK[th.bg] || LOOK.asia, night = !!th.night, FX = G().FZ_FX, FX2 = G().FZ_FX2;
  if (!FX || !FX2) return oldBuild.call(this);
  const B = window.K && K._dbgB ? K._dbgB() : null, wx = (B && B.wx && B.wx.id) || 'calma';
  const E = this.esc = { upd: [], U: { uT: { value: 0 }, uWk: { value: wx === 'viento' ? 1 : wx === 'tormenta' ? .7 : .15 } }, parts: [], wx, t: 0 };
  const st = { s, upd: { push: (f) => E.upd.push(f) }, cam: this.cam, camAt: new TH.Vector3(), r: this.r, host: this.host, glow: null };
  // sombras: solo la luz del sol, mapa chico, encuadre justo sobre la plataforma
  const r = this.r; r.shadowMap.enabled = true; // El renderer usa PCF por defecto.
  let sun = null, hemi = null; s.traverse(o => { if (o.isDirectionalLight && !sun) sun = o; if (o.isHemisphereLight) hemi = o; });
  if (sun) { sun.position.set(-9, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera; c.left = -11; c.right = 11; c.top = 11; c.bottom = -11; c.near = 2; c.far = 45; c.updateProjectionMatrix(); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; this.sun = sun; }
  // luz de contorno desde atrás con el color del lugar: separa a las criaturas del fondo
  const rimL = new TH.DirectionalLight(new TH.Color(th.rim), night ? 1.3 : .9); rimL.position.set(4, 7, -16); s.add(rimL);
  this.cam.far = 400; this.cam.updateProjectionMatrix();

  // --- panorama pintado al fondo, ahora fundido con el cielo y el suelo ---
  const img = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = A.bgUrl(this.themeIdx); });
  if (this.dead) return;
  let skyTop = rgb(th.sky), skyHor = rgb(th.fog), panBot = rgb(th.fog);
  if (img) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data;
    const row = (y) => { const a = [0, 0, 0]; for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4; a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; } return a.map(v => v / 64); };
    skyTop = row(1); skyHor = row(20); panBot = row(62); }
  const fogC = mixc(mixc(skyHor, panBot, .5), rgb(th.fog), .35);
  s.fog = new TH.Fog(hex(fogC), 26, 120); s.background = new TH.Color(hex(skyTop));
  const W = { lluvia: { tint: [.52, .58, .7], fog: [.55, [120, 132, 150]], near: 16, far: 80 }, tormenta: { tint: [.42, .45, .6], fog: [.65, [70, 76, 100]], near: 12, far: 70 }, niebla: { tint: [.9, .92, .95], fog: [.7, [220, 224, 230]], near: 6, far: 46, wash: .5 },
    luna: { tint: [.42, .48, .78], fog: [.6, [32, 40, 80]], near: 24, far: 110 }, sol: { tint: [1.08, 1.0, .9], fog: [.2, [255, 214, 160]], near: 30, far: 130 }, sismo: { tint: [.95, .86, .78], fog: [.35, [190, 150, 110]], near: 22, far: 100 },
    viento: { tint: [.95, .97, 1], fog: [.15, [220, 230, 240]] }, primavera: { tint: [1.04, .98, 1.0], fog: [.2, [255, 214, 230]] } }[wx] || {};
  if (W.fog) { const fc = mixc(fogC, W.fog[1], W.fog[0]); s.fog.color.set(hex(fc)); s.background.set(hex(mixc(skyTop, W.fog[1], W.fog[0] * .8))); }
  if (W.near) { s.fog.near = W.near; s.fog.far = W.far; }
  const tint = W.tint || [1, 1, 1];
  // cúpula de cielo con degradado (tapa los lados que el panorama no cubre)
  const top = mixc(skyTop, [0, 0, 0], night ? .1 : 0).map((v, i) => v * Math.min(1.1, tint[i])), hor = mixc(skyHor, fogC, .4).map((v, i) => v * Math.min(1.1, tint[i]));
  const domeT = ctex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, hex(mixc(top, [0, 0, 20], .15))); gr.addColorStop(.42, hex(top)); gr.addColorStop(.5, hex(hor)); gr.addColorStop(.56, hex(mixc(hor, panBot, .5))); gr.addColorStop(1, hex(panBot)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const dome = new TH.Mesh(new TH.SphereGeometry(260, 32, 16), new TH.MeshBasicMaterial({ map: domeT, side: TH.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; s.add(dome);
  if (img) { const ptex = new TH.CanvasTexture(img); ptex.needsUpdate = true; ptex.anisotropy = 4; ptex.generateMipmaps = true;
    const R = 72, H = 84, len = Math.PI * .86, mid = Math.atan2(this.home.look.x - this.home.pos.x, this.home.look.z - this.home.pos.z);
    const geo = new TH.CylinderGeometry(R, R, H, 64, 1, true, mid - len / 2, len);
    E.pan = { uMap: { value: ptex }, uTint: { value: new TH.Vector3(...tint) }, uFlash: { value: 0 }, uFog: { value: new TH.Vector3(...s.fog.color.toArray().map(v => Math.pow(v, 1 / 2.2))) }, uWash: { value: W.wash || 0 } };
    const m = new TH.ShaderMaterial({ uniforms: E.pan, side: TH.BackSide, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uTint, uFog; uniform float uFlash, uWash; varying vec2 vUv;
        void main(){ vec3 c = texture2D(uMap, vUv).rgb * uTint; c = mix(c, uFog, uWash + (1.0 - smoothstep(0.08, 0.34, vUv.y)) * 0.75); c += uFlash * vec3(0.75, 0.8, 1.0);
          float a = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x) * smoothstep(1.0, 0.93, vUv.y); gl_FragColor = vec4(c, a); }` });
    const bg = new TH.Mesh(geo, m); bg.position.set(this.home.pos.x * .3, H / 2 - 26, this.home.pos.z * .3); bg.scale.x = -1; bg.renderOrder = -9; s.add(bg); this.bg = bg; }

  // --- plataforma de piedra en gradas con borde dorado ---
  const stone = L.stone, stoneD = FX2.shade(new TH.Color(stone).getHex(), -.16), trimC = new TH.Color(L.trim).getHex();
  const prof = [[7.92, 0, trimC], [8.02, -.05, trimC], [8.05, -.12, stoneD], [8.08, -.42, stoneD], [8.3, -.46, stone], [8.42, -.52, stone], [8.45, -.76, stoneD], [8.8, -.8, stone], [8.92, -.86, stone], [8.95, -1.25, stoneD]];
  const tiers = new TH.Mesh(lathe(prof, 120), new TH.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .05 })); tiers.receiveShadow = true; s.add(tiers);
  const pt = platTex(L, th);
  const topM = new TH.MeshStandardMaterial({ map: pt.base, roughness: wx === 'lluvia' || wx === 'tormenta' ? .5 : .66, metalness: .05, emissiveMap: pt.em, emissive: new TH.Color(L.trim), emissiveIntensity: night ? .45 : .18 });
  const plat = new TH.Mesh(new TH.CircleGeometry(7.95, 128), topM); plat.rotation.x = -Math.PI / 2; plat.receiveShadow = true; s.add(plat); E.topM = topM;
  // anillo de luz en el borde (lo usan los poderes como this.rim)
  const rim = new TH.Mesh(new TH.RingGeometry(7.6, 7.82, 128), new TH.MeshBasicMaterial({ color: th.rim, transparent: true, opacity: .55, blending: TH.AdditiveBlending, depthWrite: false })); rim.rotation.x = -Math.PI / 2; rim.position.y = .015; s.add(rim); this.rim = rim;
  // escalones al frente y atrás (hacia el puente y el torii)
  const stepB = FX2.B(); [[0, 1], [Math.PI, 1]].forEach(([a]) => { for (let k = 0; k < 3; k++) { const rr = 8.55 + k * .42, y = -.28 - k * .27; stepB.add('box', Math.sin(a) * rr, y, Math.cos(a) * rr, 2.6 - 0 * k, .26, .5, k % 2 ? stone : stoneD, a); } });
  const steps = stepB.mesh({ noise: .05 }); steps.castShadow = false; s.add(steps);

  // --- foso de agua alrededor, con orilla de piedras ---
  const wcol = night ? [FX2.shade(L.water[0], -.08), FX2.shade(L.water[1], -.15)] : L.water;
  const wm = FX2.waterMat(st, { deep: wcol[0], shallow: wcol[1], sky: new TH.Color(hex(hor)).getHex(), op: .9 });
  if (L.snow) { wm.uniforms.uDeep.value.set(0x5a7fa8); wm.uniforms.uShallow.value.set(0xcfe6ff); }
  const water = new TH.Mesh(ringGrid(8.9, 13.2, 6, 120, () => -.95, { ex: (r) => 1 - Math.min(1, Math.min(r - 8.9, 13.2 - r) / 1.6) }), wm); water.renderOrder = 1; s.add(water); E.water = wm;
  const bankB = FX2.B(); for (let k = 0; k < 70; k++) { const a = k / 70 * Math.PI * 2 + rnd(-.02, .02), rr = 13.25 + rnd(-.1, .15), sc = rnd(.5, .85); bankB.add('ico1', Math.cos(a) * rr, -.92, Math.sin(a) * rr, sc * 1.5, sc * .7, sc * 1.1, FX2.shade(new TH.Color(L.snow ? '#b8c4d8' : '#8f877a').getHex(), rnd(-.06, .06)), rnd(0, 6)); }
  const bank = bankB.mesh({ noise: .12, ao: true }); bank.castShadow = false; s.add(bank);
  // camino de piedras al frente y puente rojo arqueado atrás
  const pathB = FX2.B(); for (let k = 0; k < 5; k++) pathB.add('cyl6', rnd(-.25, .25), -.9, 9.6 + k * .85, 1.1, .22, .9, FX2.shade(0x9a9286, rnd(-.05, .05)), rnd(0, 1)); const path = pathB.mesh({ noise: .1 }); path.castShadow = false; s.add(path);
  const brB = FX2.B(), red = 0xd23a22, wood = 0x8a6a48; for (let k = 0; k <= 12; k++) { const t = k / 12, z = -(9.6 + t * 4.4), y = -.55 + Math.sin(t * Math.PI) * .85; brB.add('box', 0, y, z, 2.4, .12, .42, wood, 0, Math.cos(t * Math.PI) * .5); if (k % 3 === 0) [-1, 1].forEach(sd => brB.add('cyl', sd * 1.25, y + .45, z, .12, .9, .12, red)); }
  for (let k = 0; k < 12; k++) { const t0 = k / 12, t1 = (k + 1) / 12; [-1, 1].forEach(sd => brB.seg([sd * 1.25, -.55 + Math.sin(t0 * Math.PI) * .85 + .85, -(9.6 + t0 * 4.4)], [sd * 1.25, -.55 + Math.sin(t1 * Math.PI) * .85 + .85, -(9.6 + t1 * 4.4)], .06, 0, red, 'box')); }
  const bridge = brB.mesh({ noise: .04, m: { roughness: .55 } }); s.add(bridge);

  // --- suelo: grava rastrillada cerca y paisaje con lomas hasta el horizonte ---
  const gravel = new TH.Mesh(ringGrid(13.2, 24, 8, 120, (rr, a, x, z) => -.9 + ss(19, 24, rr) * .25 + hn(x, z) * .05 * ss(17, 24, rr)), new TH.MeshStandardMaterial({ map: rakeTex(L.sand, L.snow), roughness: .95 })); gravel.receiveShadow = true; s.add(gravel);
  const g0 = rgb(L.gr ? '#' + new TH.Color(L.gr[0]).getHexString() : L.sand), far = fogC;
  const land = new TH.Mesh(ringGrid(23.8, 150, 30, 120, (rr, a, x, z) => { const back = .5 + .5 * Math.cos(a + Math.PI / 2 - .2); return -.65 + ss(24, 70, rr) * (1.2 + back * 3.2 + hn(x, z) * 2.4) - ss(110, 150, rr) * 1.5; }, { log: true,
    col: (rr, a, x, z) => { const k = ss(30, 95, rr), n = hn(x * 3, z * 3) * .08; const c = mixc(g0, far, k * .75).map(v => v * (1 + n) / 255); return c.map(v => Math.pow(Math.max(0, v), 2.2)); } }),
    new TH.MeshStandardMaterial({ vertexColors: true, map: noiseTex('#ffffff', .12), roughness: 1 }));
  land.material.map.repeat.set(30, 40); land.receiveShadow = false; s.add(land);
  // pasto denso (una sola malla instanciada) en el anillo visible
  if (L.gr && L.grass && FX.grass) FX.grass(st, 2400, () => { const a = rnd(0, Math.PI * 2), rr = rnd(24.5, 40); const x = Math.cos(a) * rr, z = Math.sin(a) * rr; return [x, -.65 + ss(24, 70, rr) * (1.2 + (.5 + .5 * Math.cos(a + Math.PI / 2 - .2)) * 3.2 + hn(x, z) * 2.4), z]; }, L.gr, 1.2);

  // --- templo: torii al fondo, faroles de piedra, banderas, pagoda y bosque ---
  const tor = torii(); tor.position.set(0, -.9, -16.2); tor.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); s.add(tor);
  this.flames = []; const lantern = toro(new TH.Color(L.snow ? '#c4cede' : '#a79f90').getHex());
  const glowT = ctex(128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.3, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); });
  st.glow = glowT;
  const LP = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + .31, x = Math.cos(a) * 14.6, z = Math.sin(a) * 14.6; if (z > 5 && Math.abs(x) < 10) continue; LP.push([x, z]); }
  LP.forEach(([x, z], i) => { const l = lantern.clone(); l.position.set(x, -.9, z); l.rotation.y = Math.atan2(x, z); l.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); s.add(l);
    const fl = new TH.Sprite(new TH.SpriteMaterial({ map: glowT, color: night || wx === 'luna' || wx === 'tormenta' ? 0xffb060 : 0xffd090, blending: TH.AdditiveBlending, depthWrite: false, transparent: true, opacity: night || wx === 'luna' || wx === 'tormenta' || wx === 'lluvia' ? 1 : .7 })); fl.position.set(x, 1.22, z); s.add(fl); this.flames.push(fl); });
  // banderas
  const NB = [[-10.5, 6.5], [10.8, 4.5], [-12.5, -3], [12.6, -5.5], [-7, -12.4], [7.4, -12.2]];
  NB.forEach(([x, z], i) => { const f = nobori(i % 2 ? L.flag : th.rim, [L.kanji[i % 4], L.kanji[(i + 1) % 4], L.kanji[(i + 2) % 4]], E.U); f.position.set(x, -.9, z); f.rotation.y = Math.atan2(-x, -z) + Math.PI / 2 + .4; s.add(f); });
  // pagoda lejana y salón detrás del torii (solo en los lugares de Asia y el dojo)
  if (['asia', 'dojo', 'india'].includes(th.bg) && FX2.pagoda) { const pg = FX2.pagoda(5, { s: 2.6 }); pg.position.set(-25, 1.5, -46); pg.scale.setScalar(1.15); pg.traverse(o => { if (o.isMesh) o.castShadow = false; }); s.add(pg); }
  if (FX2.hall && ['asia', 'dojo'].includes(th.bg)) { const hl = FX2.hall({ w: 7, d: 4.6, h: 2 }); hl.position.set(24, 1.2, -42); hl.rotation.y = -.5; hl.scale.setScalar(.9); hl.traverse(o => { if (o.isMesh) o.castShadow = false; }); s.add(hl); }
  // bosque alrededor (más tupido atrás, que es lo que ve la cámara)
  const kinds = L.trees, tprot = {}; let nT = 0;
  for (let k = 0; k < 70 && nT < 30; k++) { const a = rnd(0, Math.PI * 2), z0 = Math.sin(a), rr = rnd(25, 46); const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (z > 0 && Math.abs(x) < 18 && Math.random() < .8) continue; if (Math.abs(x) < 6 && z < -18 && z > -30) continue;
    const kd = pick(kinds); if (!tprot[kd]) tprot[kd] = makeTree(kd); if (!tprot[kd]) continue; const t = tprot[kd].clone(); const y = -.65 + ss(24, 70, rr) * (1.2 + (.5 + .5 * Math.cos(a + Math.PI / 2 - .2)) * 3.2 + hn(x, z) * 2.4);
    t.position.set(x, y - .1, z); t.rotation.y = rnd(0, 6.28); t.scale.setScalar(rnd(1.7, 2.5)); t.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); s.add(t); nT++; }
  // árboles cercanos que enmarcan (a los lados, fuera del camino de la cámara)
  [[-17, -9], [18, -10], [-19.5, 3]].forEach(([x, z]) => { const kd = kinds[0]; if (!tprot[kd]) return; const t = tprot[kd].clone(); t.position.set(x, -.85, z); t.scale.setScalar(2.4); t.rotation.y = rnd(0, 6); t.traverse(o => { if (o.isMesh) o.castShadow = false; }); s.add(t); });
  // pájaros lejanos de día
  if (!night && !['lluvia', 'tormenta', 'niebla', 'luna'].includes(wx) && FX.birds) FX.birds(st, 5, 0, -26, 22, 16, 0x2a2a33);

  // --- rayos de sol, neblina baja y vida en el aire ---
  const fadeT = ctex(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const mist = new TH.Mesh(new TH.CylinderGeometry(52, 52, 12, 48, 1, true), new TH.MeshBasicMaterial({ map: fadeT, color: s.fog.color, transparent: true, opacity: wx === 'niebla' ? .95 : .7, depthWrite: false, side: TH.BackSide, fog: false })); mist.position.y = 3; mist.renderOrder = -1; s.add(mist);
  if (!night && !['lluvia', 'tormenta', 'niebla', 'luna'].includes(wx)) { const rayT = ctex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.2, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
    const rays = []; for (let k = 0; k < 5; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(rnd(2.5, 5), 34), new TH.MeshBasicMaterial({ map: rayT, color: new TH.Color(th.sun), transparent: true, opacity: .1, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide, fog: false })); m.position.set(-14 + k * 6.5 + rnd(-1, 1), 10, -22 + rnd(-3, 3)); m.rotation.z = -.42; m.rotation.y = rnd(-.2, .2); s.add(m); rays.push(m); }
    E.upd.push((t) => rays.forEach((m, k) => { m.material.opacity = (wx === 'sol' ? .16 : .09) * (.6 + .4 * Math.sin(t * .4 + k * 1.7)); })); }
  // partículas del lugar (antes las movía el procesador; ahora la tarjeta gráfica)
  const pc = th.part, amb = gpuParts(pc === 'snow' ? 700 : 320, { box: [-30, 30, -36, 16], h: 18, col: th.pc, size: pc === 'snow' ? 5 : pc === 'petal' ? 9 : pc === 'bubble' ? 7 : 5, fall: pc === 'bubble' || pc === 'firefly' ? -.35 : pc === 'snow' ? .9 : .45, mode: pc === 'petal' ? 2 : 0, add: pc === 'firefly' || pc === 'dust', op: pc === 'firefly' ? 1 : .85, wind: [.3, .1] });
  s.add(amb); E.parts.push(amb);

  // --- clima de la pelea, visible en el lugar ---
  this.buildWeather(wx, { L, st, glowT, hemi, sun, night });
  // luz general según el clima
  if (hemi && ['lluvia', 'tormenta'].includes(wx)) { hemi.intensity *= .72; if (sun) sun.intensity *= .45; }
  if (hemi && wx === 'luna') { hemi.color.set(0x9fb4ff); hemi.intensity *= .8; if (sun) { sun.color.set(0xb8c8ff); sun.intensity *= .6; } }
  if (hemi && wx === 'niebla') { if (sun) sun.intensity *= .55; }
  if (wx === 'sol') { r.toneMappingExposure = 1.14; if (sun) sun.intensity *= 1.15; }
  E.ready = true;
};

P.buildWeather = function (wx, o) { const TH = T(), s = this.s, E = this.esc;
  const add = (p) => { s.add(p); E.parts.push(p); return p; };
  if (wx === 'lluvia' || wx === 'tormenta') {
    add(gpuParts(wx === 'tormenta' ? 2600 : 1800, { box: [-28, 28, -30, 16], h: 22, col: 0xd8e6ff, size: 34, fall: wx === 'tormenta' ? 30 : 22, mode: 1, op: .8, wind: [wx === 'tormenta' ? .8 : .2, 0] }));
    // ondas de gotas sobre la plataforma y el agua
    const ringT = ctex(64, 64, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); });
    const rip = []; for (let k = 0; k < 26; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: ringT, color: 0xdfeaff, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; s.add(m); rip.push({ m, t0: -k * .09 }); }
    E.upd.push((t) => rip.forEach(R => { let k = (t - R.t0) % 1.1 / 1.1; if (k < R.k) { const a = rnd(0, 6.28), rr = Math.sqrt(Math.random()) * 13; R.m.position.set(Math.cos(a) * rr, rr > 8.9 ? -.93 : .02, Math.sin(a) * rr); } R.k = k; R.m.scale.setScalar(.15 + k * .9); R.m.material.opacity = .55 * (1 - k); }));
    if (wx === 'tormenta') { // relámpagos: destello del cielo, luz y un rayo quebrado a lo lejos
      const boltM = new TH.LineBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: 0, fog: false }); let bolt = null; let next = 2.5, fl = 0;
      E.upd.push((t, dt) => { if (t > next) { next = t + rnd(3.5, 7.5); fl = 1;
          if (bolt) s.remove(bolt); const pts = []; let x = rnd(-30, 30), y = 46, z = rnd(-60, -45); while (y > 0) { pts.push(new TH.Vector3(x, y, z)); x += rnd(-3, 3); y -= rnd(3, 6); } pts.push(new TH.Vector3(x, 0, z)); bolt = new TH.Line(new TH.BufferGeometry().setFromPoints(pts), boltM); s.add(bolt); }
        fl = Math.max(0, fl - dt * 2.6); const f = fl > .6 ? 1 : fl > .45 ? .2 : fl > .3 ? .8 : fl * .6; boltM.opacity = fl > .2 ? f : 0; if (E.pan) E.pan.uFlash.value = f * .45; if (o.hemi) o.hemi.intensity = (o.hemi._i0 || (o.hemi._i0 = o.hemi.intensity)) * (1 + f * 1.6); }); }
  } else if (wx === 'niebla') {
    const sp = []; for (let k = 0; k < 14; k++) { const m = new TH.Sprite(new TH.SpriteMaterial({ map: o.glowT, color: 0xf2f4f8, transparent: true, opacity: .32, depthWrite: false, fog: false })); const a = k / 14 * 6.28, rr = rnd(9, 20); m.position.set(Math.cos(a) * rr, rnd(.2, 1.4), Math.sin(a) * rr); m.scale.set(rnd(9, 14), rnd(3, 4.5), 1); s.add(m); sp.push([m, a, rr]); }
    E.upd.push((t) => sp.forEach(([m, a, rr], k) => { const b = a + t * .02 * (k % 2 ? 1 : -1); m.position.x = Math.cos(b) * rr; m.position.z = Math.sin(b) * rr; m.material.opacity = .26 + .1 * Math.sin(t * .5 + k); }));
  } else if (wx === 'primavera') {
    add(gpuParts(900, { box: [-28, 28, -30, 16], h: 16, col: 0xffb7d0, size: 15, fall: .7, mode: 2, op: .95, wind: [.5, .15] }));
    if (G().FZ_FX.flowers) G().FZ_FX.flowers(o.st, 260, () => { const a = rnd(0, 6.28), rr = rnd(14, 23); return [Math.cos(a) * rr, -.9, Math.sin(a) * rr]; }, [0xffffff, 0xff9ac0, 0xffd23a, 0xffc0dc]);
  } else if (wx === 'sol') {
    const glare = new TH.Sprite(new TH.SpriteMaterial({ map: o.glowT, color: 0xfff0c0, transparent: true, opacity: .55, blending: TH.AdditiveBlending, depthWrite: false, fog: false })); glare.position.set(-26, 30, -60); glare.scale.set(40, 40, 1); s.add(glare);
    add(gpuParts(220, { box: [-20, 20, -20, 10], h: 10, col: 0xfff2c0, size: 4, fall: -.12, mode: 0, add: 1, op: .7 }));
  } else if (wx === 'luna') {
    const moonT = ctex(256, 256, (g) => { const rg = g.createRadialGradient(128, 128, 40, 128, 128, 128); rg.addColorStop(0, 'rgba(230,236,255,.6)'); rg.addColorStop(.42, 'rgba(160,180,255,.12)'); rg.addColorStop(1, 'rgba(120,140,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#f4f2e6'; g.beginPath(); g.arc(128, 128, 46, 0, 7); g.fill(); g.fillStyle = 'rgba(180,176,160,.45)'; [[112, 118, 10], [140, 138, 13], [124, 150, 7], [146, 110, 6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
    const moon = new TH.Sprite(new TH.SpriteMaterial({ map: moonT, transparent: true, depthWrite: false, fog: false })); moon.position.set(26, 38, -80); moon.scale.set(30, 30, 1); moon.renderOrder = -8; s.add(moon);
    const stars = gpuParts(500, { box: [-80, 80, -120, -40], h: 50, y0: 18, col: 0xffffff, size: 22, fall: 0, mode: 3, add: 1, op: .9 }); add(stars);
    add(gpuParts(90, { box: [-18, 18, -20, 10], h: 5, col: 0xfff2a0, size: 7, fall: -.05, mode: 0, add: 1, op: 1 }));
  } else if (wx === 'viento') {
    add(gpuParts(420, { box: [-30, 30, -30, 16], h: 12, col: o.L.gr ? 0x7fb84a : 0xdfe8f0, size: 15, fall: .35, mode: 2, op: .95, wind: [4.5, .6] }));
    add(gpuParts(160, { box: [-30, 30, -30, 16], h: 8, col: 0xffffff, size: 26, fall: .05, mode: 4, op: .3, wind: [7, 0] }));
  } else if (wx === 'sismo') {
    add(gpuParts(380, { box: [-24, 24, -26, 14], h: 7, col: 0xc9a77a, size: 7, fall: -.25, mode: 0, op: .55, wind: [.2, 0] }));
    let next = 3; E.upd.push((t) => { if (t > next) { next = t + rnd(4, 7); this.shake = Math.max(this.shake, .22); } });
  }
};

// Una sola onda aparta los pétalos, el polvo y la nieve junto al impacto.
// Usa los vértices del ambiente y el material del tatami de la escena.
P.impulsoAmbiente = function (pos, fuerza) {
  if (this.esc) this.esc.impulso = { desde: performance.now(), x: pos.x, z: pos.z, fuerza };
};
P.loop = function (now) {
  // El bucle principal programa el cuadro siguiente. Una incidencia del
  // decorado nunca debe impedir que se resuelva el turno de combate.
  const E = this.esc;
  if (E && E.ready && !this.dead) try {
    const t = (now - this.t0) / 1000, dt = Math.min(.1, Math.max(0, t - E.t));
    E.t = t; E.U.uT.value = t;
    const FX = G().FZ_FX; if (FX) FX.T.value = t;
    const ratio = this.r.getPixelRatio();
    const edad = E.impulso ? (now - E.impulso.desde) * .001 : 0;
    if (edad > 1.3) E.impulso = null;
    const pulso = E.impulso;
    for (const p of E.parts) {
      const onda = p.userData.U.uImpacto.value;
      if (pulso) { onda[0] = pulso.x; onda[1] = pulso.z; onda[2] = edad; onda[3] = pulso.fuerza; }
      else onda[3] = 0;
      p.userData.U.uT.value = t;
      p.userData.U.uPR.value = ratio;
    }
    for (let i = 0; i < E.upd.length; i++) {
      try { const f = E.upd[i]; f(t, dt); }
      catch (err) { E.upd.splice(i--, 1); window.kLogErr?.(err, 'arena-decorado'); }
    }
    if (E.topM) E.topM.emissiveIntensity = (this.th.night ? .45 : .18) * (.85 + .15 * Math.sin(t * 1.3));
    if (pulso && E.topM && edad < .64) E.topM.emissiveIntensity += .48 * pulso.fuerza * Math.sin(Math.PI * edad / .64) ** 2;
  } catch (err) {
    E.ready = false;
    window.kLogErr?.(err, 'arena-ambiente');
  }
  return oldLoop.call(this, now);
};
})();
