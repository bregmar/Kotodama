// Kotodama: Camino de lecciones en 3D subiendo el Monte Fuji.
// Cada nivel (Pre-A1 … C2, N5 … N1, HSK) es una vuelta completa alrededor del Fuji. Las lecciones son monedas sobre el sendero,
// cada examen es una estación (合目) con torii y cabaña, y el último examen es la cima (頂上) con su santuario.
// La Maestría infinita da vueltas al cráter (お鉢巡り). La cámara sigue el sendero: se arrastra para subir o bajar.
// app.js arma los datos (K.fuji.mount(el, data, cb)); aquí solo se dibuja y se maneja la cámara.
(() => {
  const T = () => window.THREE;
  const H = 12, R0 = 26, RT = 2.4, ALT0 = 800, ALT1 = 3776, A0 = Math.PI * .5, TAU = Math.PI * 2;
  const KAN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const baseR = (h) => h >= H ? RT : RT + (R0 - RT) * Math.pow(1 - Math.max(0, h) / H, 1.9);
  const wob = (h, a) => 1 + .035 * Math.sin(3 * a + .7) + .02 * Math.sin(7 * a + h * .9) + .014 * Math.sin(17 * a + h * 2.1) * (h / H);
  const surfR = (h, a) => baseR(h) * wob(Math.min(h, H), a);
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const stationNum = (b, B) => Math.max(1, Math.min(10, Math.round((b + 1) * 10 / B)));
  const stationJa = (b, B) => b >= B - 1 ? '頂上' : KAN[stationNum(b, B) - 1] + '合目';
  const stationEs = (b, B) => b >= B - 1 ? 'Cima del Fuji' : 'Estación ' + stationNum(b, B);
  const FONT = '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic", system-ui, sans-serif';

  let glOk = null;
  const ok = () => { if (glOk != null) return glOk; try { const c = document.createElement('canvas'); glOk = !!(window.THREE && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { glOk = false; } return glOk; };

  // ---------- texturas dibujadas (sin emojis) ----------
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const mkTex = (c, rep) => { const TH = T(), t = new TH.CanvasTexture(c); if ('colorSpace' in t) t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = 1000; } return t; };
  const shade = (hex, k) => { const n = parseInt(hex.replace('#', ''), 16); let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; const f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const icon = (x, kind, s) => {
    x.save(); x.translate(128, 128); x.lineCap = 'round'; x.lineJoin = 'round';
    const out = (fn) => { x.save(); x.translate(0, 6); x.fillStyle = x.strokeStyle = 'rgba(40,10,0,.45)'; fn(); x.restore(); x.fillStyle = x.strokeStyle = '#fffdf4'; fn(); };
    if (kind === 'check') out(() => { x.lineWidth = 26; x.beginPath(); x.moveTo(-46, 4); x.lineTo(-12, 38); x.lineTo(50, -34); x.stroke(); });
    else if (kind === 'lock') out(() => { x.lineWidth = 18; x.beginPath(); x.arc(0, -14, 30, Math.PI, 0); x.lineTo(30, 6); x.moveTo(-30, 6); x.lineTo(-30, -14); x.stroke(); x.beginPath(); x.roundRect ? x.roundRect(-46, 0, 92, 66, 14) : x.rect(-46, 0, 92, 66); x.fill(); });
    else if (kind === 'torii') out(() => { x.beginPath(); x.moveTo(-74, -52); x.quadraticCurveTo(0, -36, 74, -52); x.lineTo(70, -34); x.quadraticCurveTo(0, -22, -70, -34); x.closePath(); x.fill(); x.fillRect(-58, -14, 116, 14); x.fillRect(-46, -34, 16, 100); x.fillRect(30, -34, 16, 100); x.fillRect(-7, -30, 14, 18); });
    else if (kind === 'inf') out(() => { x.lineWidth = 20; x.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU; const d = 1 + Math.sin(t) ** 2; const px = 58 * Math.cos(t) / d, py = 58 * Math.sin(t) * Math.cos(t) / d; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); });
    else { const txt = s || ''; out(() => { x.font = `800 ${txt.length > 2 ? (txt.length > 4 ? 50 : 64) : 120}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 6); }); }
    x.restore();
  };
  const coinTex = (col, kind, txt) => {
    const c = cvs(256, 256), x = c.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff3b8'); g.addColorStop(.45, '#e9b949'); g.addColorStop(1, '#9a6a12');
    x.fillStyle = g; x.beginPath(); x.arc(128, 128, 127, 0, TAU); x.fill();
    x.fillStyle = '#4a2a05'; x.beginPath(); x.arc(128, 128, 104, 0, TAU); x.fill();
    g = x.createRadialGradient(96, 84, 10, 128, 128, 104); g.addColorStop(0, shade(col, .45)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.35));
    x.fillStyle = g; x.beginPath(); x.arc(128, 128, 98, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,236,170,.75)'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 88, 0, TAU); x.stroke();
    // brillo de laca
    x.save(); x.beginPath(); x.arc(128, 128, 98, 0, TAU); x.clip(); g = x.createLinearGradient(0, 30, 0, 130); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(110, 70, 70, 38, -.35, 0, TAU); x.fill(); x.restore();
    icon(x, kind, txt); return mkTex(c);
  };
  const starTex = (n) => {
    const c = cvs(256, 96), x = c.getContext('2d');
    for (let i = 0; i < 3; i++) { x.save(); x.translate(48 + i * 80, 50); x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 15 : 36, a = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath();
      x.lineWidth = 7; x.strokeStyle = i < n ? '#7a4a00' : 'rgba(60,40,70,.5)'; x.stroke(); const g = x.createLinearGradient(0, -36, 0, 30); if (i < n) { g.addColorStop(0, '#fff6b0'); g.addColorStop(.5, '#ffc83d'); g.addColorStop(1, '#e08a00'); } else { g.addColorStop(0, '#e8e2ee'); g.addColorStop(1, '#a89fb8'); } x.fillStyle = g; x.fill(); x.restore(); }
    return mkTex(c);
  };
  const glowTex = (inner, outer) => { const c = cvs(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(.35, outer); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return mkTex(c); };
  const ringTex = () => { const c = cvs(256, 256), x = c.getContext('2d'); x.strokeStyle = '#fff2a8'; x.lineWidth = 12; x.shadowColor = '#ffb100'; x.shadowBlur = 22; x.beginPath(); x.arc(128, 128, 100, 0, TAU); x.stroke(); x.lineWidth = 4; x.setLineDash([10, 14]); x.beginPath(); x.arc(128, 128, 118, 0, TAU); x.stroke(); return mkTex(c); };
  const cloudTex = () => { const c = cvs(256, 128), x = c.getContext('2d'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const px = 40 + rnd() * 176, py = 50 + rnd() * 40, r = 18 + rnd() * 34; const g = x.createRadialGradient(px, py - r * .3, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(244,246,255,.6)'); g.addColorStop(1, 'rgba(230,236,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
    return mkTex(c); };
  const pathTex = () => { // sendero de piedras con bordillo
    const c = cvs(128, 256), x = c.getContext('2d'); x.fillStyle = '#d8b981'; x.fillRect(0, 0, 128, 256);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) { const px = 22 + rnd() * 84, py = rnd() * 256, rx = 9 + rnd() * 12, ry = 7 + rnd() * 9; for (const dy of [-256, 0, 256]) { x.fillStyle = `rgb(${200 + rnd() * 30 | 0},${178 + rnd() * 26 | 0},${132 + rnd() * 22 | 0})`; x.strokeStyle = 'rgba(110,80,40,.45)'; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py + dy, rx, ry, rnd() * 3, 0, TAU); x.fill(); x.stroke(); } }
    const g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, '#6b4a22'); g.addColorStop(.1, '#a77a3c'); g.addColorStop(.16, 'rgba(167,122,60,0)'); g.addColorStop(.84, 'rgba(167,122,60,0)'); g.addColorStop(.9, '#a77a3c'); g.addColorStop(1, '#6b4a22'); x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    return mkTex(c, true); };
  const signTex = (ja, es) => { const c = cvs(512, 160), x = c.getContext('2d');
    x.fillStyle = '#3b2412'; x.beginPath(); x.roundRect ? x.roundRect(6, 6, 500, 148, 22) : x.rect(6, 6, 500, 148); x.fill();
    const g = x.createLinearGradient(0, 12, 0, 148); g.addColorStop(0, '#fff6dc'); g.addColorStop(1, '#ecd7a6'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(16, 16, 480, 128, 16) : x.rect(16, 16, 480, 128); x.fill();
    x.strokeStyle = '#c7962f'; x.lineWidth = 4; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#7a1f16'; x.font = `800 58px ${FONT}`; x.fillText(ja, 256, 64); x.fillStyle = '#4a2a05'; x.font = `800 32px ${FONT}`; x.fillText(es, 256, 118);
    return mkTex(c); };

  // ---------- piezas 3D ----------
  const torii = (TH, mats) => { const g = new TH.Group(), red = mats.red, blk = mats.blk;
    const add = (geo, m, x, y, z) => { const o = new TH.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    add(new TH.CylinderGeometry(.09, .11, 2.2, 10), red, -.8, 1.1, 0); add(new TH.CylinderGeometry(.09, .11, 2.2, 10), red, .8, 1.1, 0);
    add(new TH.BoxGeometry(2.3, .16, .22), red, 0, 2.18, 0); add(new TH.BoxGeometry(2.6, .09, .28), blk, 0, 2.3, 0);
    add(new TH.BoxGeometry(1.95, .1, .12), red, 0, 1.78, 0); add(new TH.BoxGeometry(.12, .34, .1), red, 0, 1.98, 0);
    add(new TH.CylinderGeometry(.14, .14, .14, 10), blk, -.8, .07, 0); add(new TH.CylinderGeometry(.14, .14, .14, 10), blk, .8, .07, 0);
    return g; };
  const hut = (TH, mats) => { const g = new TH.Group();
    const w = new TH.Mesh(new TH.BoxGeometry(1.6, .8, 1), mats.wood); w.position.y = .4; g.add(w);
    const rg = new TH.CylinderGeometry(.75, .75, 1.95, 3, 1); rg.rotateX(-Math.PI / 2); rg.rotateY(Math.PI / 2); const roof = new TH.Mesh(rg, mats.roof); roof.scale.set(1, .8, 1); roof.position.y = 1.05; g.add(roof);
    const door = new TH.Mesh(new TH.PlaneGeometry(.34, .5), mats.blk); door.position.set(0, .25, .505); g.add(door);
    const win = new TH.Mesh(new TH.PlaneGeometry(.3, .22), mats.lamp); win.position.set(-.5, .45, .505); g.add(win); const win2 = win.clone(); win2.position.x = .5; g.add(win2);
    const pole = new TH.Mesh(new TH.CylinderGeometry(.03, .03, .9, 6), mats.blk); pole.position.set(.95, .45, .45); g.add(pole);
    const lan = new TH.Mesh(new TH.SphereGeometry(.13, 10, 8), mats.lamp); lan.scale.y = 1.3; lan.position.set(.95, .82, .45); g.add(lan);
    return g; };
  const shrine = (TH, mats) => { const g = new TH.Group();
    const base = new TH.Mesh(new TH.BoxGeometry(1.7, .16, 1.3), mats.stone); base.position.y = .08; g.add(base);
    const body = new TH.Mesh(new TH.BoxGeometry(1.2, .8, .9), mats.red); body.position.y = .56; g.add(body);
    const roof = new TH.Mesh(new TH.ConeGeometry(1.15, .62, 4, 1), mats.roof); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, .95); roof.position.y = 1.27; g.add(roof);
    const ch = new TH.Mesh(new TH.BoxGeometry(.9, .07, .07), mats.gold); ch.position.set(0, 1.62, 0); g.add(ch);
    const door = new TH.Mesh(new TH.PlaneGeometry(.5, .52), mats.gold); door.position.set(0, .5, .455); g.add(door);
    return g; };
  const pagoda = (TH, mats) => { const g = new TH.Group(); let y = 0;
    const b0 = new TH.Mesh(new TH.BoxGeometry(1.6, .3, 1.6), mats.stone); b0.position.y = .15; g.add(b0); y = .3;
    for (let k = 0; k < 5; k++) { const w = 1.05 - k * .12; const b = new TH.Mesh(new TH.BoxGeometry(w, .5, w), mats.red); b.position.y = y + .25; g.add(b);
      const r = new TH.Mesh(new TH.ConeGeometry(w * 1.05, .34, 4, 1), mats.roof); r.rotation.y = Math.PI / 4; r.position.y = y + .62; g.add(r); y += .7; }
    const sp = new TH.Mesh(new TH.CylinderGeometry(.03, .05, 1, 6), mats.gold); sp.position.y = y + .45; g.add(sp); return g; };

  // ---------- escena ----------
  let inst = null;
  const saved = {}; // por perfil+idioma: { t, sel, flown }

  function mount(el, D, cb) {
    if (inst) inst.dispose();
    const TH = T(); if (!TH || !el) return null;
    const key = D.id + ':' + D.lang, sv = saved[key] = saved[key] || {};
    const N = D.nodes.length, MAIN = D.main, B = D.bands.length, CUR = Math.min(D.cur, N - 1);
    // cuántos nodos hay en cada vuelta (nivel)
    const perBand = new Array(B).fill(0); D.nodes.forEach(n => { if (n.kind !== 'inf') perBand[n.b]++; });
    const kIn = new Array(B).fill(0);
    const TURN = .83; // un poco menos de una vuelta por nivel: así cada estación queda en otro lado del Fuji
    const hU = (u) => .3 + (H - .3) * Math.pow(Math.max(0, u), 1.15), aU = (u) => A0 - TAU * B * TURN * u;
    const surfPt = (h, a, lift = 0) => { const r = surfR(h, a) + lift; return new TH.Vector3(r * Math.cos(a), h, r * Math.sin(a)); };
    const normalAt = (h, a) => { const e = .01, p = surfPt(h, a), pa = surfPt(h, a + e), ph = surfPt(Math.min(H, h + e), a); const n = new TH.Vector3().crossVectors(ph.sub(p), pa.sub(p)).normalize(); if (n.x * Math.cos(a) + n.z * Math.sin(a) < 0) n.negate(); return n; };
    const sAt = (h) => Math.max(.24, .05 * baseR(Math.min(h, H)));
    // marco de cada nodo
    const frames = D.nodes.map((n, i) => {
      if (n.kind !== 'inf') { const k = kIn[n.b]++; const u = (n.b + (k + 1) / perBand[n.b]) / B; const h = hU(u), a = aU(u); return { u, h, a, s: sAt(h), p: surfPt(h, a) }; }
      const j = i - MAIN; const a = aU(1) - (j + 1) * TAU / 14; const h = H + .12; return { u: 1, h, a, s: sAt(H), p: new TH.Vector3(RT * 1.02 * wob(H, a) * Math.cos(a), h, RT * 1.02 * wob(H, a) * Math.sin(a)) };
    });
    frames.forEach((f, i) => { f.c = f.p.clone().add(new TH.Vector3(0, f.s * (i === CUR ? 1.42 : 1.18), 0)); });

    // ---- renderer ----
    let R; try { R = new TH.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if ('outputColorSpace' in R) R.outputColorSpace = TH.SRGBColorSpace; R.toneMapping = TH.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    el.innerHTML = ''; el.appendChild(R.domElement); R.domElement.className = 'fj-cv';
    const scene = new TH.Scene(), cam = new TH.PerspectiveCamera(48, 1, .05, 900);
    const fog = new TH.Fog(0xcfe6ff, 60, 330); scene.fog = fog;
    const sunDir = new TH.Vector3(Math.cos(A0 + .5), .32, Math.sin(A0 + .5)).normalize();
    const hemi = new TH.HemisphereLight(0xd6ebff, 0x4b5a3a, .8); scene.add(hemi);
    const sun = new TH.DirectionalLight(0xfff0d4, 1.7); sun.position.copy(sunDir).multiplyScalar(100); scene.add(sun);
    scene.add(new TH.AmbientLight(0xffffff, .14));

    const mats = {
      red: new TH.MeshStandardMaterial({ color: 0xd4322a, roughness: .55 }), blk: new TH.MeshStandardMaterial({ color: 0x241c1c, roughness: .7 }),
      wood: new TH.MeshStandardMaterial({ color: 0x8a5a32, roughness: .85 }), roof: new TH.MeshStandardMaterial({ color: 0x3b3f4c, roughness: .6, metalness: .1 }),
      stone: new TH.MeshStandardMaterial({ color: 0x9a948c, roughness: .9 }), gold: new TH.MeshStandardMaterial({ color: 0xe9b949, roughness: .3, metalness: .85, emissive: 0x3a2400 }),
      lamp: new TH.MeshBasicMaterial({ color: 0xffd27a }), coinEdge: new TH.MeshStandardMaterial({ color: 0xd9a43a, roughness: .28, metalness: .9, emissive: 0x2a1800 }),
      lockEdge: new TH.MeshStandardMaterial({ color: 0x9d94ad, roughness: .5, metalness: .4 })
    };

    // ---- cielo (cambia del día al amanecer en la cima: goraikō) ----
    const skyU = { top: { value: new TH.Color(0x3d8fe6) }, hor: { value: new TH.Color(0xd6ecff) }, sunC: { value: new TH.Color(0xfff2c0) }, sunDir: { value: sunDir }, glow: { value: .6 } };
    const sky = new TH.Mesh(new TH.SphereGeometry(420, 32, 16), new TH.ShaderMaterial({ uniforms: skyU, side: TH.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sunC; uniform vec3 sunDir; uniform float glow; varying vec3 vP; void main(){ float y = vP.y; vec3 c = mix(hor, top, smoothstep(-0.02, 0.55, y)); float d = max(0.0, dot(vP, sunDir)); c += sunC * (pow(d, 60.0) * 1.4 + pow(d, 7.0) * 0.32) * glow; c = mix(c, hor * 0.92, smoothstep(0.0, -0.25, y)); gl_FragColor = vec4(c, 1.0); }' }));
    sky.renderOrder = -1; scene.add(sky);
    const DAY = { top: new TH.Color(0x3d8fe6), hor: new TH.Color(0xd8edff), sun: new TH.Color(0xfff2c0), fog: new TH.Color(0xcfe6ff), hemi: new TH.Color(0xd6ebff) };
    const DAWN = { top: new TH.Color(0x23306e), hor: new TH.Color(0xffb47e), sun: new TH.Color(0xffcf73), fog: new TH.Color(0xf2c3a4), hemi: new TH.Color(0xffd7b8) };

    // ---- montaña ----
    const COLS = 200, ROWS = 120;
    const rows = [[-.7, () => R0 + 3.5]];
    for (let j = 0; j <= ROWS; j++) { const h = H * j / ROWS; rows.push([h, (a) => surfR(h, a)]); }
    rows.push([H + .12, (a) => RT * 1.02 * wob(H, a)], [H + .05, (a) => RT * .86 * wob(H, a)], [H - .45, (a) => RT * .55], [H - .55, () => 0]);
    const pos = [], col = [], idx = []; const cc = new TH.Color(), tmp = new TH.Color();
    const C = (h) => new TH.Color(h);
    const F1 = C(0x2c5e34), F2 = C(0x4f8a3e), SC = C(0x7d7a4c), K1 = C(0x74545a), K2 = C(0x4f5784), K3 = C(0x4262a0), SN = C(0xf6f9ff), SS = C(0xc6d6f2), CR = C(0x7d6458);
    const snowLine = (a) => 8.7 - 1.5 * Math.pow(Math.abs(Math.sin(a * 6.5 + .8 * Math.sin(a * 2.3))), 8) - .35 * Math.sin(a * 21) + .18 * Math.sin(a * 47);
    rows.forEach(([h, rf], j) => { for (let i = 0; i <= COLS; i++) { const a = i / COLS * TAU, r = rf(a); pos.push(r * Math.cos(a), h, r * Math.sin(a));
      const nz = .5 + .5 * Math.sin(a * 31 + h * 3.7) * Math.sin(a * 13 - h * 5.1);
      if (j === rows.length - 4) cc.copy(SN).lerp(SS, nz * .4);
      else if (j >= rows.length - 3) cc.copy(CR).lerp(K1, .35 + nz * .3).lerp(SN, j === rows.length - 3 ? .25 * nz : 0);
      else {
        cc.copy(F1).lerp(F2, nz * .8); cc.lerp(SC, sstep(2.4, 3.6, h) * .6); tmp.copy(K1).lerp(K2, sstep(4.6, 7, h)).lerp(K3, sstep(7, 9.5, h)).multiplyScalar(.85 + nz * .3);
        cc.lerp(tmp, sstep(3.2, 4.8, h));
        const sl = snowLine(a), sn = sstep(sl - .32, sl + .32, h); const gul = Math.pow(Math.abs(Math.sin(a * 6.5 + .8 * Math.sin(a * 2.3))), 8);
        tmp.copy(SN).lerp(SS, .25 + gul * .35 + nz * .15); cc.lerp(tmp, sn);
      }
      col.push(cc.r, cc.g, cc.b); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < COLS; i++) { const a = j * (COLS + 1) + i, b = a + COLS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const mg = new TH.BufferGeometry(); mg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); mg.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); mg.setIndex(idx); mg.computeVertexNormals();
    const mountain = new TH.Mesh(mg, new TH.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, side: TH.DoubleSide })); scene.add(mountain);

    // ---- suelo, lago y pagoda ----
    const ground = new TH.Mesh(new TH.CircleGeometry(420, 64), new TH.MeshStandardMaterial({ color: 0x5f9147, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.06; scene.add(ground);
    const lakeA = A0 + .75, lakeC = new TH.Vector3(Math.cos(lakeA) * (R0 + 16), 0, Math.sin(lakeA) * (R0 + 16));
    const shore = new TH.Mesh(new TH.CircleGeometry(12.6, 48), new TH.MeshStandardMaterial({ color: 0xcdbb8a, roughness: 1 })); shore.rotation.x = -Math.PI / 2; shore.scale.set(1, .62, 1); shore.position.copy(lakeC).setY(-.03); shore.rotation.z = -lakeA; scene.add(shore);
    const lake = new TH.Mesh(new TH.CircleGeometry(11.8, 48), new TH.MeshStandardMaterial({ color: 0x2f74c0, roughness: .08, metalness: .35, emissive: 0x0a2244 })); lake.rotation.x = -Math.PI / 2; lake.scale.set(1, .6, 1); lake.position.copy(lakeC).setY(.0); lake.rotation.z = -lakeA; scene.add(lake);
    const pag = pagoda(TH, mats); const pa = lakeA - .26; pag.position.set(Math.cos(pa) * (R0 + 10), 0, Math.sin(pa) * (R0 + 10)); pag.scale.setScalar(2.1); pag.rotation.y = -pa + Math.PI / 2; scene.add(pag);

    // ---- árboles (pinos en la falda y el valle, cerezos junto al lago) ----
    let rs = 1234; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const lapH = (H - .3) / B;
    const nearPath = (h, a) => { const fr = (((A0 - a) / TAU) % 1 + 1) % 1; for (let b = -1; b <= Math.ceil(B * TURN); b++) { const uu = (b + fr) / (B * TURN); if (uu < -.05 || uu > 1.05) continue; const hp = hU(uu); if (Math.abs(h - hp) < Math.max(.5, sAt(h) * 1.4)) return true; } return false; };
    const pines = [], mtx = new TH.Matrix4(), q = new TH.Quaternion(), sc3 = new TH.Vector3(), up = new TH.Vector3(0, 1, 0);
    for (let k = 0; k < 2600 && pines.length < 1500; k++) { const h = Math.pow(rnd(), 1.6) * 3.8, a = rnd() * TAU; if (h > 2.6 && rnd() < (h - 2.6) / 1.2) continue; if (nearPath(h, a)) continue; const p = surfPt(h, a, -.05); pines.push([p, .32 + rnd() * .35 + (3.8 - h) * .06]); }
    for (let k = 0; k < 900; k++) { const a = rnd() * TAU, r = R0 + 2 + rnd() * 60; const p = new TH.Vector3(r * Math.cos(a), 0, r * Math.sin(a)); if (p.distanceTo(lakeC) < 15) continue; if (p.distanceTo(pag.position) < 4) continue; pines.push([p, .55 + rnd() * .7]); }
    const pineG = new TH.ConeGeometry(.55, 1.7, 7); pineG.translate(0, .85, 0);
    const pineM = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .9 });
    const pinesI = new TH.InstancedMesh(pineG, pineM, pines.length);
    const pc = new TH.Color();
    pines.forEach(([p, s], i) => { sc3.set(s, s * (1 + rnd() * .4), s); q.setFromAxisAngle(up, rnd() * TAU); mtx.compose(p, q, sc3); pinesI.setMatrixAt(i, mtx); if (pinesI.setColorAt) { pc.setHSL(.3 + rnd() * .06, .45 + rnd() * .15, .2 + rnd() * .1); pinesI.setColorAt(i, pc); } });
    scene.add(pinesI);
    const blossoms = []; for (let k = 0; k < 70; k++) { const a = rnd() * TAU, r = 13 + rnd() * 5; const p = lakeC.clone().add(new TH.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r * .66)); blossoms.push([p, .6 + rnd() * .5]); }
    const bloG = new TH.IcosahedronGeometry(.9, 1); bloG.translate(0, 1.6, 0);
    const bloI = new TH.InstancedMesh(bloG, new TH.MeshStandardMaterial({ color: 0xffb7cf, roughness: .8, emissive: 0x3a1020 }), blossoms.length);
    blossoms.forEach(([p, s], i) => { sc3.set(s, s * .8, s); q.identity(); mtx.compose(p, q, sc3); bloI.setMatrixAt(i, mtx); }); scene.add(bloI);
    const trunkG = new TH.CylinderGeometry(.12, .16, 1.2, 6); trunkG.translate(0, .6, 0);
    const trI = new TH.InstancedMesh(trunkG, mats.wood, blossoms.length); blossoms.forEach(([p, s], i) => { sc3.set(s, s, s); q.identity(); mtx.compose(p, q, sc3); trI.setMatrixAt(i, mtx); }); scene.add(trI);

    // ---- sendero en espiral ----
    const uCur = frames[Math.min(CUR, MAIN - 1)].u + (CUR >= MAIN ? 1 : 0);
    { const NS = 260 * B, vp = [], vu = [], vc = [], vi = []; let acc = 0, prev = null;
      for (let k = 0; k <= NS; k++) { const u = k / NS, h = hU(u), a = aU(u), s = sAt(h), p = surfPt(h, a); const n = normalAt(h, a);
        const p2 = surfPt(hU(Math.min(1, u + .0005)), aU(Math.min(1, u + .0005))), p1 = surfPt(hU(Math.max(0, u - .0005)), aU(Math.max(0, u - .0005))); const tg = p2.sub(p1).normalize();
        const side = new TH.Vector3().crossVectors(tg, n).normalize(); const w = s * .62, lift = s * .05 + .02;
        if (prev) acc += p.distanceTo(prev); prev = p;
        const L = p.clone().addScaledVector(side, -w).addScaledVector(n, lift), Rr = p.clone().addScaledVector(side, w).addScaledVector(n, lift);
        vp.push(L.x, L.y, L.z, Rr.x, Rr.y, Rr.z); const v = acc / (w * 4); vu.push(0, v, 1, v);
        const done = u <= uCur + 1e-4; const c = done ? [1, .97, .9] : [.6, .58, .62]; vc.push(...c, ...c);
        if (k < NS) { const i = k * 2; vi.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); } }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(vp, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(vu, 2)); g.setAttribute('color', new TH.Float32BufferAttribute(vc, 3)); g.setIndex(vi); g.computeVertexNormals();
      const tex = pathTex(); const m = new TH.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: .95, side: TH.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      scene.add(new TH.Mesh(g, m)); }
    // sendero en el borde del cráter (Maestría infinita)
    if (N > MAIN) { const vp = [], vi = []; const a0 = aU(1), M = 120; for (let k = 0; k <= M; k++) { const a = a0 - k / M * TAU, r1 = RT * 1.02 * wob(H, a) - .14, r2 = r1 + .28; vp.push(r1 * Math.cos(a), H + .16, r1 * Math.sin(a), r2 * Math.cos(a), H + .16, r2 * Math.sin(a)); if (k < M) { const i = k * 2; vi.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); } }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(vp, 3)); g.setIndex(vi); g.computeVertexNormals(); scene.add(new TH.Mesh(g, new TH.MeshStandardMaterial({ color: 0xc9a46a, roughness: .9, side: TH.DoubleSide }))); }

    // ---- monedas (nodos) ----
    const texCache = {}, matCache = {}; const own = [];
    const faceMat = (n, i) => {
      const lock = n.lock, kind = lock ? 'lock' : n.done && n.kind !== 'exam' ? 'check' : n.kind === 'exam' ? (n.b === B - 1 ? 'txt' : 'torii') : n.kind === 'inf' ? 'inf' : n.kind === 'review' ? 'txt' : 'txt';
      const txt = kind === 'txt' ? (n.kind === 'exam' ? '頂' : n.kind === 'review' ? (n.talk ? 'Charla' : 'Repaso') : String((n.step || 0) + 1)) : '';
      const colr = lock ? '#b8b0c6' : n.done ? (n.kind === 'exam' ? '#c22f27' : '#3cb371') : n.color;
      const k = colr + kind + txt; if (!matCache[k]) { const t = texCache[k] = coinTex(colr, kind, txt); matCache[k] = new TH.MeshStandardMaterial({ map: t, roughness: .35, metalness: .15 }); } return matCache[k]; };
    const coinG = new TH.CylinderGeometry(1, 1, .26, 40); coinG.rotateX(Math.PI / 2);
    const faceG = new TH.CircleGeometry(.995, 40); faceG.translate(0, 0, .132);
    const backG = new TH.CircleGeometry(.995, 40); backG.rotateY(Math.PI); backG.translate(0, 0, -.132);
    const starT = [0, 1, 2, 3].map(starTex); const starM = starT.map(t => new TH.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
    const coins = frames.map((f, i) => { const n = D.nodes[i]; const g = new TH.Group(); g.position.copy(f.c); g.scale.setScalar(f.s * (n.cur ? 1.22 : n.kind === 'exam' ? 1.12 : 1));
      g.add(new TH.Mesh(coinG, n.lock ? mats.lockEdge : mats.coinEdge)); const fm = faceMat(n, i); g.add(new TH.Mesh(faceG, fm)); g.add(new TH.Mesh(backG, fm));
      if (n.done && n.stars && n.kind !== 'inf') { const sp = new TH.Sprite(starM[Math.min(3, n.stars)]); sp.scale.set(1.9, .72, 1); sp.position.set(0, 1.45, 0); g.add(sp); }
      scene.add(g); return g; });

    // ---- estaciones: torii sobre cada examen, cabaña y letrero ----
    const signs = [];
    D.nodes.forEach((n, i) => { if (n.kind !== 'exam') return; const f = frames[i];
      const tg = torii(TH, mats); tg.position.copy(surfPt(f.h, f.a, -f.s * .35)); tg.scale.setScalar(f.s * 1.75); tg.rotation.y = -f.a + Math.PI / 2; scene.add(tg);
      if (n.b < B - 1) { const hh = f.h + lapH * .45, ha = f.a + 2.2 * f.s / surfR(f.h, f.a); const hp = surfPt(hh, ha, -.05); const hu = hut(TH, mats); hu.position.copy(hp); hu.scale.setScalar(f.s * 1.25); hu.rotation.y = -ha + Math.PI / 2; scene.add(hu);
        const sp = new TH.Sprite(new TH.SpriteMaterial({ map: signTex(stationJa(n.b, B), stationEs(n.b, B) + ' · ' + D.bands[n.b].label), depthWrite: false, transparent: true })); sp.scale.set(f.s * 3.6, f.s * 1.12, 1); sp.position.copy(hp).add(new TH.Vector3(0, f.s * 2.9, 0)); scene.add(sp); signs.push([sp, n.b]); } });
    // puerta de entrada al pie del Fuji
    { const f0 = frames[0]; const a = aU(0) + 1.6 * f0.s / R0; const p = surfPt(hU(0), a); const tg = torii(TH, mats); tg.position.copy(p); tg.scale.setScalar(f0.s * 1.9); tg.rotation.y = -a + Math.PI / 2; scene.add(tg);
      const sp = new TH.Sprite(new TH.SpriteMaterial({ map: signTex('富士山', 'Inicio del camino'), depthWrite: false, transparent: true })); sp.scale.set(f0.s * 2.6, f0.s * .82, 1); sp.position.copy(p).add(new TH.Vector3(0, f0.s * 4.7, 0)); scene.add(sp); signs.push([sp, -1]); }
    // santuario de la cima
    const top = frames[MAIN - 1]; const shA = top.a + .95; const shP = new TH.Vector3(RT * .68 * Math.cos(shA), H - .08, RT * .68 * Math.sin(shA));
    { const s = shrine(TH, mats); s.position.copy(shP); s.scale.setScalar(.62); s.rotation.y = -shA + Math.PI / 2; scene.add(s);
      const sp = new TH.Sprite(new TH.SpriteMaterial({ map: signTex('頂上', 'Cima · ' + D.bands[B - 1].label), depthWrite: false, transparent: true })); sp.scale.set(1.5, .47, 1); sp.position.copy(shP).add(new TH.Vector3(0, 1.75, 0)); scene.add(sp); signs.push([sp, B - 1]); }
    const gT = glowTex('rgba(255,250,220,1)', 'rgba(255,200,80,.55)');
    const sumGlow = new TH.Sprite(new TH.SpriteMaterial({ map: gT, blending: TH.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 })); sumGlow.position.set(0, H + .9, 0); sumGlow.scale.setScalar(7); scene.add(sumGlow);
    // destellos dorados en la cima
    { const pp = []; for (let k = 0; k < 90; k++) { const a = rnd() * TAU, r = rnd() * 3.4; pp.push(r * Math.cos(a), H + .3 + rnd() * 2.6, r * Math.sin(a)); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pp, 3));
      var spark = new TH.Points(g, new TH.PointsMaterial({ map: gT, size: .22, color: 0xffe08a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); scene.add(spark); }
    // ---- nubes ----
    const cT = cloudTex(); const clouds = new TH.Group(); scene.add(clouds);
    for (let k = 0; k < 34; k++) { const a = rnd() * TAU, r = 48 + rnd() * 90, h = 2 + rnd() * 8; const sp = new TH.Sprite(new TH.SpriteMaterial({ map: cT, transparent: true, depthWrite: false, opacity: .8 + rnd() * .2 })); const s = 16 + rnd() * 26; sp.scale.set(s, s * .45, 1); sp.position.set(r * Math.cos(a), h, r * Math.sin(a)); clouds.add(sp); }

    // ---- mar de nubes (unkai): aparece debajo cuando ya vas alto ----
    const unkT = (() => { const c = cvs(256, 256), x = c.getContext('2d'); x.fillStyle = 'rgba(238,243,255,.8)'; x.fillRect(0, 0, 256, 256); let s2 = 99; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const px = r2() * 256, py = r2() * 256, r = 14 + r2() * 34; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px + ox, py + oy, r, 0, TAU); x.fill(); } }
      const t2 = mkTex(c, true); t2.repeat.set(14, 14); return t2; })();
    const unkai = new TH.Mesh(new TH.RingGeometry(baseR(4) - .4, 320, 96, 4), new TH.MeshBasicMaterial({ map: unkT, transparent: true, depthWrite: false, opacity: 0, color: 0xffffff }));
    unkai.rotation.x = -Math.PI / 2; unkai.position.y = 4; unkai.renderOrder = 2; scene.add(unkai);
    // ---- nivel actual y seleccionado ----
    const curGlow = new TH.Sprite(new TH.SpriteMaterial({ map: gT, blending: TH.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 })); scene.add(curGlow);
    const selRing = new TH.Sprite(new TH.SpriteMaterial({ map: ringTex(), depthWrite: false, transparent: true })); scene.add(selRing);

    // ---- HUD ----
    const hud = document.createElement('div'); hud.className = 'fj-ui';
    hud.innerHTML = `<div class="fj-plate"><b class="fj-st"></b><span class="fj-lv"></span><small class="fj-alt"></small></div>
      <div class="fj-tools"><button class="fj-tb" data-fj="me" aria-label="Ir a mi nivel"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" class="f"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></svg><span>Mi nivel</span></button><button class="fj-tb" data-fj="top" aria-label="Ver la cima"><svg viewBox="0 0 24 24"><path d="M2 20 9.5 7.5l2.5 2 2-3L22 20z" class="f"/><path d="M8 10l1.5-2.5 2.5 2 2-3 2 3"/></svg><span>Cima</span></button><button class="fj-tb" data-fj="list" aria-label="Ver como lista"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.4" class="f"/><circle cx="3.5" cy="12" r="1.4" class="f"/><circle cx="3.5" cy="18" r="1.4" class="f"/></svg><span>Lista</span></button></div>
      <div class="fj-meter" aria-hidden="true"><svg class="fj-mt" viewBox="0 0 40 26"><path d="M2 25 15 6l3 2 3-3 3 3 3-2 11 19z" fill="#4a5a8c"/><path d="M15 6l3 2 3-3 3 3 3-2 2.6 4-3.6 1-2-2-3 2-2-2-3 2-2.6-1z" fill="#fff"/></svg><div class="fj-bar"><i class="fj-fill"></i><b class="fj-you"></b><b class="fj-cam"></b></div></div>
      <div class="fj-pet"></div>
      <div class="fj-hint">Arrastra para subir y bajar por el Fuji</div>
      <div class="fj-card"></div>`;
    el.appendChild(hud);
    const $ = (s) => hud.querySelector(s);
    const pet = $('.fj-pet'); pet.innerHTML = D.pet || '';
    const card = $('.fj-card');

    // ---- estado de cámara ----
    let t = sv.t != null ? Math.min(N - 1, sv.t) : CUR, vel = 0, glide = null, gk = 3.2, sel = sv.sel != null && sv.sel < N ? sv.sel : CUR, drag = null, alive = true, touched = false;
    if (cb.goto != null) { sel = Math.min(N - 1, cb.goto); glide = sel; }
    else if (sv.cur != null && sv.cur !== CUR) { sel = CUR; glide = CUR; gk = 1.6; } // terminó una lección: la cámara sube al nivel nuevo
    else if (!sv.flown) { t = MAIN - 1; glide = CUR; gk = 1.15; sv.flown = 1; } else if (sv.t == null) t = CUR;
    const frameAt = (tt) => { const i0 = Math.max(0, Math.min(N - 1, Math.floor(tt))), i1 = Math.min(N - 1, i0 + 1), f = Math.max(0, Math.min(1, tt - i0)); const A = frames[i0], Bf = frames[i1];
      return { a: lerp(A.a, Bf.a, f), h: lerp(A.h, Bf.h, f), s: lerp(A.s, Bf.s, f), p: A.p.clone().lerp(Bf.p, f), rim: i0 >= MAIN - 1 && i1 >= MAIN }; };
    const camPos = new TH.Vector3(), camLook = new TH.Vector3(), wantPos = new TH.Vector3(), wantLook = new TH.Vector3();
    const want = (tt) => { const F = frameAt(tt); const D2 = F.s * 19 + 2.5; const ca = F.a + (cam.aspect < .8 ? .08 : .2); const rad = new TH.Vector3(Math.cos(ca), 0, Math.sin(ca));
      wantPos.copy(F.p).addScaledVector(rad, D2 * .86).add(new TH.Vector3(0, D2 * .5 + F.s, 0));
      const rr = Math.hypot(wantPos.x, wantPos.z), need = surfR(Math.max(0, Math.min(H, wantPos.y)), Math.atan2(wantPos.z, wantPos.x)) + F.s * 3; if (rr < need) { wantPos.x *= need / rr; wantPos.z *= need / rr; }
      wantLook.copy(F.p).add(new TH.Vector3(0, F.s * 1.3, 0)); return F; };
    want(t); camPos.copy(wantPos); camLook.copy(wantLook);

    // ---- tarjeta del nodo seleccionado ----
    const ARL = '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>', ARR = '<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg>';
    const drawCard = () => { const n = D.nodes[sel]; if (!n) return; const bd = D.bands[n.b] || D.bands[B - 1];
      const where = n.kind === 'inf' ? 'お鉢巡り · Vuelta al cráter' : `${stationJa(n.b, B) === '頂上' ? 'Camino a la cima' : 'Camino al ' + stationJa(n.b, B)} · ${esc(bd.label)}`;
      let title = '', sub = '', extra = '';
      if (n.kind === 'lesson') { title = esc(n.title); sub = `Lección ${n.step + 1} de 3 · ${esc(n.stepName)} · ${esc(n.cat)}`; extra = n.lock ? '' : (n.goshuin ? `<span class="fj-chip r">Goshuin conseguido${n.goshuinN > 1 ? ' ×' + n.goshuinN : ''}</span>` : `<span class="fj-chip">Goshuin ★${n.unitStars}/9</span>`) + (n.country && !n.lock ? `<button class="fj-chip hi" data-fjhi="${esc(n.hi)}" data-fjhl="${esc(n.hl)}">${esc(n.country)} · “${esc(n.hi)}”</button>` : ''); }
      else if (n.kind === 'review') { title = n.talk ? 'Conversación pendiente' : 'Repaso con Ryu'; sub = 'Repasa lo que más te cuesta antes de seguir subiendo'; }
      else if (n.kind === 'exam') { title = n.b === B - 1 ? '¡Examen final en la cima del Fuji!' : `Examen de nivel ${esc(bd.label)}`; sub = n.b === B - 1 ? 'El último nivel posible: llega al santuario de la cima' : `Apruébalo para llegar a la ${esc(stationEs(n.b, B).toLowerCase())} (${stationJa(n.b, B)})`; }
      else { title = `Maestría infinita · vuelta ${n.n}`; sub = 'Ya estás en la cima: lecciones nuevas sin fin alrededor del cráter'; }
      const stars = n.done && n.stars ? `<span class="fj-stars">${[0, 1, 2].map(k => `<i class="${k < n.stars ? 'on' : ''}"></i>`).join('')}</span>` : '';
      const go = n.lock ? `<button class="fj-go lk" data-fjgo>${'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}<span>Bloqueado</span></button>` : `<button class="fj-go${n.cur ? ' cur' : ''}" data-fjgo><span>${n.cur ? (n.kind === 'exam' ? '¡Al examen!' : '¡Empieza!') : n.done ? 'Repetir' : 'Jugar'}</span></button>`;
      card.className = 'fj-card k-' + n.kind + (n.lock ? ' lk' : '') + (n.cur ? ' cur' : '');
      card.innerHTML = `<button class="fj-nav" data-fjnav="-1" aria-label="Nivel anterior"${sel <= 0 ? ' disabled' : ''}>${ARL}</button>
        <div class="fj-info"><div class="fj-k">${where}</div><h3>${title} ${stars}</h3><p>${sub}</p>${extra ? `<div class="fj-x">${extra}</div>` : ''}${n.fact && !n.lock ? `<p class="fj-fact">¿Sabías que…? ${esc(n.fact)}</p>` : ''}</div>
        <div class="fj-act">${go}${n.kind !== 'inf' ? `<button class="fj-sm" data-fjstory="${n.b}">Historia</button>` : ''}</div>
        <button class="fj-nav" data-fjnav="1" aria-label="Nivel siguiente"${sel >= N - 1 ? ' disabled' : ''}>${ARR}</button>`;
      card.querySelectorAll('[data-fjnav]').forEach(b => b.onclick = (e) => { e.stopPropagation(); select(sel + +b.dataset.fjnav, true); });
      const g = card.querySelector('[data-fjgo]'); if (g) g.onclick = (e) => { e.stopPropagation(); if (n.lock) { cb.locked && cb.locked(); return; } save(); cb.start && cb.start(sel); };
      const st = card.querySelector('[data-fjstory]'); if (st) st.onclick = (e) => { e.stopPropagation(); cb.story && cb.story(+st.dataset.fjstory); };
      const hi = card.querySelector('[data-fjhi]'); if (hi) hi.onclick = (e) => { e.stopPropagation(); cb.hi && cb.hi(hi.dataset.fjhi, hi.dataset.fjhl); };
    };
    const select = (i, sound) => { i = Math.max(0, Math.min(N - 1, i)); if (i === sel && glide === i) return; sel = i; glide = i; gk = 3.4; vel = 0; if (sound && cb.tap) cb.tap(); drawCard(); };
    drawCard();
    $('[data-fj=me]').onclick = (e) => { e.stopPropagation(); select(CUR, true); };
    $('[data-fj=top]').onclick = (e) => { e.stopPropagation(); select(MAIN - 1, true); };
    $('[data-fj=list]').onclick = (e) => { e.stopPropagation(); save(); cb.list && cb.list(); };
    // barra de altura: tocarla lleva a esa parte del camino
    const bar = $('.fj-bar'); bar.parentNode.onpointerdown = (e) => { e.stopPropagation(); const r = bar.getBoundingClientRect(); const f = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); select(Math.round(f * (MAIN - 1)), true); };
    $('.fj-fill').style.height = (100 * Math.min(1, CUR / Math.max(1, MAIN - 1))) + '%'; $('.fj-you').style.bottom = (100 * Math.min(1, CUR / Math.max(1, MAIN - 1))) + '%';

    // ---- arrastrar, rueda y toque ----
    const cv = R.domElement;
    const onDown = (e) => { if (e.button > 0) return; drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), lt: performance.now(), moved: 0 }; vel = 0; glide = null; touched = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { } };
    const pxPer = () => Math.max(120, cv.clientWidth / 3.2);
    const onMove = (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(); drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      const dt = (-dx + dy) / pxPer(); t = Math.max(0, Math.min(N - 1, t + dt)); const el2 = Math.max(8, now - drag.lt); vel = lerp(vel, dt / (el2 / 1000), .5); drag.lt = now; hideHint(); };
    const onUp = (e) => { if (!drag) return; const d = drag; drag = null; if (d.moved < 10 && performance.now() - d.t0 < 600) { vel = 0; pick(e.clientX, e.clientY); } else if (performance.now() - d.lt > 90) vel = 0; };
    const onWheel = (e) => { e.preventDefault(); glide = null; vel = 0; touched = true; t = Math.max(0, Math.min(N - 1, t + (e.deltaY + e.deltaX) / 160)); hideHint(); };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', () => { drag = null; }); cv.addEventListener('wheel', onWheel, { passive: false });
    const onKey = (e) => { if (!alive || !el.isConnected || document.querySelector('.ov,.story,.les')) return; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { select(sel + 1, true); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { select(sel - 1, true); e.preventDefault(); } };
    addEventListener('keydown', onKey);
    let hinted = false; const hideHint = () => { if (hinted) return; hinted = true; const h = $('.fj-hint'); if (h) h.classList.add('off'); };
    setTimeout(hideHint, 6000);
    const v3 = new TH.Vector3();
    const project = (p) => { v3.copy(p).project(cam); return [(v3.x + 1) / 2 * cv.clientWidth, (1 - v3.y) / 2 * cv.clientHeight, v3.z]; };
    const facing = (p) => { const l1 = Math.hypot(p.x, p.z) || 1, l2 = Math.hypot(camPos.x, camPos.z) || 1; return (p.x * camPos.x + p.z * camPos.z) / (l1 * l2); };
    const pick = (x, y) => { const r = cv.getBoundingClientRect(); x -= r.left; y -= r.top; let best = -1, bd = 1e9;
      frames.forEach((f, i) => { if (facing(f.c) < .15) return; const [sx, sy, sz] = project(f.c); if (sz > 1) return; const [ex, ey] = project(v3.copy(f.c).add(new TH.Vector3(0, f.s, 0))); const rp = Math.hypot(ex - sx, ey - sy); const d = Math.hypot(sx - x, sy - y); if (d < Math.max(26, rp * 1.35) && d < bd) { bd = d; best = i; } });
      if (best >= 0) select(best, true); };

    // ---- tamaño ----
    const fit = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; const pr = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.2e6 / (w * h))); R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .8 ? 56 : 46; cam.updateProjectionMatrix(); };
    fit(); const ro = 'ResizeObserver' in window ? new ResizeObserver(fit) : null; if (ro) ro.observe(el); else addEventListener('resize', fit);

    // ---- bucle ----
    let last = performance.now(), raf = 0, clock = 0, lastBand = -2;
    const cA = new TH.Color();
    const loop = (now) => {
      if (!alive) return; if (!el.isConnected) { dispose(); return; }
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
      try {
        if (glide != null) { t += (glide - t) * (1 - Math.exp(-dt * gk)); if (Math.abs(glide - t) < .003) { t = glide; glide = null; } }
        else if (!drag && Math.abs(vel) > .01) { t = Math.max(0, Math.min(N - 1, t + vel * dt)); vel *= Math.exp(-dt * 3.2); if (t <= 0 || t >= N - 1) vel = 0; }
        const F = want(t); const k = 1 - Math.exp(-dt * 7); camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
        cam.position.copy(camPos); cam.lookAt(camLook); sky.position.copy(camPos);
        // amanecer al acercarse a la cima
        const dawn = sstep(.58, .98, F.h / H);
        skyU.top.value.copy(DAY.top).lerp(DAWN.top, dawn); skyU.hor.value.copy(DAY.hor).lerp(DAWN.hor, dawn); skyU.sunC.value.copy(DAY.sun).lerp(DAWN.sun, dawn); skyU.glow.value = .55 + dawn * .9;
        fog.color.copy(DAY.fog).lerp(DAWN.fog, dawn); hemi.color.copy(DAY.hemi).lerp(DAWN.hemi, dawn); sun.color.setRGB(1, lerp(.94, .8, dawn), lerp(.83, .62, dawn));
        const hi = sstep(.42, .75, F.h / H); unkai.material.opacity = hi; unkai.visible = hi > .01; unkai.material.color.setRGB(1, lerp(1, .9, dawn), lerp(1, .82, dawn)); unkT.offset.x = clock * .004;
        fog.near = 40 + F.s * 20; fog.far = 260 + F.s * 40;
        // monedas miran a la cámara; la actual flota
        coins.forEach((g, i) => { g.rotation.y = Math.atan2(camPos.x - g.position.x, camPos.z - g.position.z); });
        const cf = frames[CUR]; if (cf) { const bob = Math.sin(clock * 2.6) * cf.s * .12; coins[CUR].position.copy(cf.c).add(new TH.Vector3(0, bob, 0)); curGlow.position.copy(coins[CUR].position); const pz = cf.s * (2.9 + Math.sin(clock * 3) * .3); curGlow.scale.set(pz, pz, 1); }
        const sf = frames[sel]; selRing.position.copy(coins[sel].position).add(new TH.Vector3(0, 0, 0)); const rz = sf.s * (2.7 + Math.sin(clock * 4) * .08); selRing.scale.set(rz, rz, 1); selRing.material.rotation = clock * .4;
        sumGlow.material.opacity = .4 + Math.sin(clock * 1.3) * .12; spark.rotation.y = clock * .08;
        clouds.rotation.y = clock * .004;
        R.render(scene, cam);
        // mascota sobre el nivel actual
        if (cf && pet.firstChild) { const [sx, sy, sz] = project(coins[CUR].position); const [, ty] = project(v3.copy(coins[CUR].position).add(new TH.Vector3(0, cf.s, 0))); const rp = Math.abs(sy - ty);
          const vis = sz < 1 && facing(cf.c) > .2 && sx > -60 && sx < cv.clientWidth + 60 && sy > -60 && sy < cv.clientHeight + 60; pet.style.opacity = vis ? 1 : 0;
          if (vis) { const sc = Math.max(.45, Math.min(1.25, rp / 34)); pet.style.transform = `translate(${sx + rp * 1.15}px, ${sy - rp * .4}px) translate(0,-100%) scale(${sc})`; } }
        // placa de arriba: estación, nivel y altura
        const ti = Math.round(t), nb = D.nodes[Math.max(0, Math.min(N - 1, ti))]; const b = nb.kind === 'inf' ? B : nb.b;
        if (b !== lastBand) { lastBand = b; $('.fj-st').textContent = b >= B ? 'お鉢巡り' : stationJa(b, B); $('.fj-lv').textContent = b >= B ? 'Maestría infinita · cráter' : (b === B - 1 ? 'Camino a la cima · ' : 'Camino a la ' + stationEs(b, B).toLowerCase() + ' · ') + D.bands[b].label; }
        $('.fj-alt').textContent = 'Altura ' + Math.round(ALT0 + (ALT1 - ALT0) * Math.min(1, F.h / H)).toLocaleString('es-MX') + ' m de 3,776 m';
        $('.fj-cam').style.bottom = (100 * Math.min(1, t / Math.max(1, MAIN - 1))) + '%';
      } catch (err) { if (window.kLogErr) kLogErr(err, 'fuji'); }
    };
    sv.cur = CUR; raf = requestAnimationFrame(loop);
    const save = () => { sv.t = t; sv.sel = sel; };
    const dispose = () => { if (!alive) return; alive = false; save(); cancelAnimationFrame(raf); removeEventListener('keydown', onKey); if (ro) ro.disconnect(); else removeEventListener('resize', fit);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(mm => { if (mm.map) mm.map.dispose(); mm.dispose(); }); });
      Object.values(texCache).forEach(x => x.dispose()); starT.forEach(x => x.dispose());
      try { R.dispose(); R.forceContextLoss(); } catch (_) { } if (inst === api) inst = null; };
    // los letreros se vuelven a dibujar cuando carga la letra redonda
    if (document.fonts && document.fonts.load) document.fonts.load(`800 40px ${FONT}`).then(() => { if (!alive) return; signs.forEach(([sp, b]) => { const old = sp.material.map; sp.material.map = b < 0 ? signTex('富士山', 'Inicio del camino') : b === B - 1 ? signTex('頂上', 'Cima · ' + D.bands[B - 1].label) : signTex(stationJa(b, B), stationEs(b, B) + ' · ' + D.bands[b].label); sp.material.needsUpdate = true; old.dispose(); }); }).catch(() => { });
    const api = { dispose, go: (i) => select(i, true), get t() { return t; }, get sel() { return sel; }, stage: el };
    inst = api; return api;
  }
  K.fuji = { ok, mount, go: (i) => inst && inst.go(i), active: () => !!(inst && inst.stage && inst.stage.isConnected), stationJa, stationEs };
})();
