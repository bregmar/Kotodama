// Kotodama Arena 3D: escenario, criaturas y efectos con three.js
(function () {
const A = window.ARENA;
const T = () => window.THREE;
const THEMES = [
  { bg: 'asia', fog: '#f6c9d3', ground: '#e9b9a8', rim: '#ff8fb1', sky: '#ffe3ea', sun: '#ffd2a8', part: 'petal', pc: '#ffb7cf' },
  { bg: 'america', fog: '#bfe3c0', ground: '#7fa66a', rim: '#ffd24a', sky: '#e6fff0', sun: '#fff0b0', part: 'firefly', pc: '#fff38a' },
  { bg: 'europa', fog: '#d9e2f2', ground: '#a5a89a', rim: '#8fb4ff', sky: '#eef3ff', sun: '#ffe6a8', part: 'dust', pc: '#fff6d8' },
  { bg: 'africa', fog: '#f4d2a0', ground: '#d7a565', rim: '#ffb347', sky: '#fff0d6', sun: '#ffc070', part: 'dust', pc: '#ffe1a8' },
  { bg: 'oceania', fog: '#b9ecf0', ground: '#e8d8b0', rim: '#4fe0d0', sky: '#e8fffb', sun: '#fff4c0', part: 'bubble', pc: '#c9fbff' },
  { bg: 'india', fog: '#f3cfe0', ground: '#e8d3d8', rim: '#ff9ad0', sky: '#fff0f6', sun: '#ffd6a0', part: 'petal', pc: '#ffd0ea' },
  { bg: 'artico', fog: '#27346b', ground: '#bcd2ff', rim: '#7dffcf', sky: '#22305f', sun: '#b9c8ff', part: 'snow', pc: '#ffffff', night: 1 },
  { bg: 'dojo', fog: '#2b2340', ground: '#8a6a4a', rim: '#ffb84a', sky: '#2b2340', sun: '#ffd9a0', part: 'firefly', pc: '#ffd37a', night: 1 }
];
A.THEMES = THEMES;
A.bgUrl = (i) => `img/arena/bg-${THEMES[i].bg}.webp`;
A.webgl = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();

// ---------- utilidades ----------
const ease = { out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, lin: t => t };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = T().SRGBColorSpace; return t; };
let DOT, RING, GLOW, LEAF, SHADOW;
const texInit = () => {
  if (DOT) return;
  DOT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  GLOW = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  RING = canvasTex(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 14; g.shadowColor = '#fff'; g.shadowBlur = 24; g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 78, 0, Math.PI * 2); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 89, 128 + Math.sin(a) * 89, 4, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); } });
  LEAF = canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(62, 32, 32, 60); g.quadraticCurveTo(2, 32, 32, 4); g.fill(); });
  SHADOW = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(.6, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
};
const loadTex = (url) => new Promise((res) => { new (T().TextureLoader)().load(url, (t) => { t.colorSpace = T().SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)); });
const typeColor = (t) => (A.TYPES[t] || { c: '#ffd45a' }).c;

// ---------- escena ----------
A.Scene = class {
  constructor(host, themeIdx) {
    const TH = T(); texInit();
    this.host = host; this.th = THEMES[themeIdx] || THEMES[0]; this.themeIdx = themeIdx;
    this.tweens = []; this.fx = []; this.mons = [null, null]; this.t0 = performance.now(); this.shake = 0; this.dead = false;
    const r = this.r = new TH.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.outputColorSpace = TH.SRGBColorSpace; r.toneMapping = TH.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    host.appendChild(r.domElement);
    const s = this.s = new TH.Scene();
    s.background = new TH.Color(this.th.sky);
    s.fog = new TH.Fog(this.th.fog, 30, 95);
    const cam = this.cam = new TH.PerspectiveCamera(48, 1, .1, 300);
    this.P = [new TH.Vector3(-3.3, 0, 2.4), new TH.Vector3(3.1, 0, -2.6)];
    this.home = { pos: new TH.Vector3(-1.6, 3.6, 12.5), look: new TH.Vector3(1.2, 1.8, -1.4) };
    this.camPos = this.home.pos.clone(); this.camLook = this.home.look.clone();
    s.add(new TH.HemisphereLight(this.th.night ? 0x9fb0ff : 0xffffff, this.th.night ? 0x2a2040 : 0x8a7a60, this.th.night ? 1.6 : 2.2));
    const sun = new TH.DirectionalLight(new TH.Color(this.th.sun), this.th.night ? 1.2 : 2.4); sun.position.set(-8, 14, 10); s.add(sun);
    this.flashLight = new TH.PointLight(0xffffff, 0, 30); this.flashLight.position.set(0, 3, 0); s.add(this.flashLight);
    this.buildWorld();
    this.resize(); this.onR = () => this.resize(); window.addEventListener('resize', this.onR);
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  async buildWorld() {
    const TH = T(), s = this.s, th = this.th;
    // panorama curvo al fondo
    const tex = await loadTex(A.bgUrl(this.themeIdx));
    if (this.dead) return;
    if (tex) {
      const R = 60, H = 70, len = Math.PI * .8, mid = Math.atan2(this.home.look.x - this.home.pos.x, this.home.look.z - this.home.pos.z);
      const g = new TH.CylinderGeometry(R, R, H, 64, 1, true, mid - len / 2, len);
      const m = new TH.MeshBasicMaterial({ map: tex, side: TH.BackSide, fog: false });
      const bg = new TH.Mesh(g, m); bg.position.set(this.home.pos.x * .3, H / 2 - 22, this.home.pos.z * .3); bg.scale.x = -1; s.add(bg); this.bg = bg;
    }
    // suelo
    const gtex = canvasTex(1024, 1024, (g, w) => {
      const r = g.createRadialGradient(512, 512, 60, 512, 512, 512); r.addColorStop(0, th.ground); r.addColorStop(.55, th.ground); r.addColorStop(1, th.fog); g.fillStyle = r; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 2600; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * 500; g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .06})`; g.beginPath(); g.arc(512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 2 + Math.random() * 7, 0, 7); g.fill(); }
    });
    const ground = new TH.Mesh(new TH.CircleGeometry(70, 64), new TH.MeshStandardMaterial({ map: gtex, roughness: .95 }));
    ground.rotation.x = -Math.PI / 2; s.add(ground);
    // plataforma de piedra con el emblema 言霊
    const ptex = canvasTex(1024, 1024, (g) => {
      g.fillStyle = th.night ? '#5c5470' : '#d9cdb8'; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(512, 512, 60 + i * 52, 0, 7); g.stroke(); }
      for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; g.beginPath(); g.moveTo(512 + Math.cos(a) * 112, 512 + Math.sin(a) * 112); g.lineTo(512 + Math.cos(a) * 500, 512 + Math.sin(a) * 500); g.stroke(); }
      for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,30,20'},${Math.random() * .12})`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 3 + Math.random() * 8, 3 + Math.random() * 8); }
      g.save(); g.translate(512, 512); g.globalAlpha = .38; g.fillStyle = th.rim; g.font = 'bold 150px "Hiragino Mincho ProN", "Yu Mincho", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('言霊', 0, 0); g.restore();
    });
    const plat = new TH.Mesh(new TH.CylinderGeometry(7.6, 8.1, .5, 72), [new TH.MeshStandardMaterial({ color: th.night ? 0x403850 : 0xa89878, roughness: .9 }), new TH.MeshStandardMaterial({ map: ptex, roughness: .85 }), new TH.MeshStandardMaterial({ color: 0x6b5d48 })]);
    plat.position.y = -.25; s.add(plat);
    const rim = new TH.Mesh(new TH.RingGeometry(7.55, 7.85, 96), new TH.MeshBasicMaterial({ color: th.rim, transparent: true, opacity: .85, blending: TH.AdditiveBlending, depthWrite: false }));
    rim.rotation.x = -Math.PI / 2; rim.position.y = .02; s.add(rim); this.rim = rim;
    // pilares con fuego guardián
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + .3, x = Math.cos(a) * 10.5, z = Math.sin(a) * 10.5;
      const pil = new TH.Mesh(new TH.CylinderGeometry(.35, .5, 2.6, 12), new TH.MeshStandardMaterial({ color: th.night ? 0x51476a : 0xbfae90, roughness: .8 }));
      pil.position.set(x, 1.3, z); s.add(pil);
      const fl = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color: th.rim, blending: TH.AdditiveBlending, depthWrite: false, transparent: true }));
      fl.position.set(x, 2.95, z); fl.scale.set(1.6, 1.9, 1); s.add(fl); (this.flames = this.flames || []).push(fl);
    }
    // partículas ambientales
    const N = 260, pos = new Float32Array(N * 3); this.amb = { v: [] };
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 60; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - .5) * 50 - 6; this.amb.v.push(Math.random()); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const tx = th.part === 'petal' ? LEAF : DOT;
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: tx, color: th.pc, size: th.part === 'snow' ? .18 : th.part === 'bubble' ? .3 : .26, transparent: true, depthWrite: false, opacity: .9, blending: th.part === 'firefly' ? TH.AdditiveBlending : TH.NormalBlending }));
    s.add(pts); this.amb.pts = pts;
  }
  resize() { const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight; this.r.setSize(w, h, false); this.r.domElement.style.width = '100%'; this.r.domElement.style.height = '100%'; this.cam.aspect = w / h; this.cam.fov = w / h < .8 ? 62 : 48; this.cam.updateProjectionMatrix(); this.portrait = w / h < .8; }
  tween(ms, fn, e = 'out') { return new Promise(res => this.tweens.push({ t0: performance.now(), ms, fn, e: ease[e], res })); }
  loop(now) {
    if (this.dead) return; requestAnimationFrame(this.loop);
    const t = (now - this.t0) / 1000;
    this.tweens = this.tweens.filter(tw => { const k = Math.min(1, (now - tw.t0) / tw.ms); tw.fn(tw.e(k), k); if (k >= 1) { tw.res(); return false; } return true; });
    this.fx = this.fx.filter(f => { const alive = f.update(now); if (!alive) { this.s.remove(f.obj); f.obj.traverse && f.obj.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); }); } return alive; });
    this.mons.forEach((m, i) => { if (!m || m.gone) return; const b = Math.sin(t * 2.2 + i * 1.7); m.spr.position.y = m.baseY + b * .06; if (m.glb) { // reposo natural: respiración, balanceo de peso, mirada que va y viene y un pequeño rebote de vez en cuando
        const ph = m.ph || (m.ph = Math.random() * 10), br = Math.sin(t * 2.3 + ph), sw = Math.sin(t * .9 + ph), lk = Math.sin(t * .37 + ph) * .7 + Math.sin(t * 1.3 + ph * 2) * .3, hop = Math.max(0, Math.sin(t * .8 + ph * 3)) ** 24;
        m.spr.scale.set(m.sx * (1 - br * .018), m.h * (1 + br * .03), m.sz * (1 - br * .018));
        m.spr.position.y = m.baseY + hop * .35 + Math.abs(sw) * .03; m.spr.rotation.z = sw * .045 * (i ? -1 : 1); m.spr.rotation.x = br * .02;
        m.spr.rotation.y = m.face + lk * .12;
      } else { m.spr.scale.set(m.w * (1 + b * .02), m.h * (1 - b * .02), 1); m.spr.material.rotation = Math.sin(t * .9 + i * 2) * .03; } m.ring.material.opacity = .45 + Math.sin(t * 3 + i) * .2; m.ring.rotation.z = t * .4; if (m.aura) { m.aura.forEach((a, k) => { a.material.rotation = t * (k ? -.35 : .5); const sc = m.h * (1.25 + .06 * Math.sin(t * 2.5 + k)); a.scale.set(sc, sc, 1); }); } if (m.orbit) { const p = m.orbit.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const a = t * (0.8 + (k % 5) * .15) + k * 2.4, rr = m.w * .55 + (k % 3) * .25; p.setXYZ(k, Math.cos(a) * rr, ((k * 37) % 100) / 100 * m.h + Math.sin(t * 2 + k) * .2, Math.sin(a) * rr); } p.needsUpdate = true; } });
    if (this.amb) { const p = this.amb.pts.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - (this.th.part === 'bubble' || this.th.part === 'firefly' ? -.01 : .012) * (.5 + this.amb.v[i]); if (y < 0) y = 18; if (y > 18) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * .006); } p.needsUpdate = true; }
    if (this.flames) this.flames.forEach((f, i) => { const k = 1 + Math.sin(t * 9 + i * 2) * .08 + Math.sin(t * 23 + i) * .05; f.scale.set(1.5 * k, 1.9 * k, 1); });
    // cámara con balanceo suave
    const sw = Math.sin(t * .25) * .35, sh = this.shake > 0 ? this.shake : 0; this.shake *= .88; if (this.shake < .01) this.shake = 0;
    const portraitBack = this.portrait ? 1.35 : 1;
    this.cam.position.set(this.camPos.x * portraitBack + sw + (Math.random() - .5) * sh, this.camPos.y * (this.portrait ? 1.15 : 1) + (Math.random() - .5) * sh, this.camPos.z * portraitBack + (Math.random() - .5) * sh);
    this.cam.lookAt(this.camLook);
    this.r.render(this.s, this.cam);
  }
  // pantalla: coordenadas de un punto 3D
  screenOf(v) { const p = v.clone().project(this.cam); const r = this.r.domElement.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width + r.left, y: (1 - p.y) / 2 * r.height + r.top }; }
  monTop(i) { const m = this.mons[i]; return this.screenOf(new (T().Vector3)(m.spr.position.x, m.baseY + m.h * .9, m.spr.position.z)); }
  // ángulo para que la figura 3D mire al rival (de frente, uno contra otro), girada apenas hacia la cámara para que se le vea la cara
  faceTo(i) {
    const me = this.P[i], op = this.P[1 - i], cp = this.home.pos;
    const a = Math.atan2(op.x - me.x, op.z - me.z), c = Math.atan2(cp.x - me.x, cp.z - me.z);
    let d = c - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    return i === 0 ? a + Math.sign(d) * Math.min(Math.abs(d), .45) : a - Math.sign(d) * .5; // el rival se gira un poco más hacia el jugador para que se note que lo encara
  }
  async setMon(i, c, opt = {}) {
    const TH = T(), old = this.mons[i];
    if (old) { this.s.remove(old.g); }
    const glb = K.glbFor ? await K.glbFor(A.img(c)).catch(() => null) : null;
    const tex = glb ? null : await loadTex(A.img(c)); if (this.dead) return;
    const g = new TH.Group(); g.position.copy(this.P[i]);
    const h = (i === 0 ? 2.3 : 2.6) + c.f * .38 + (c.f === 5 ? .3 : 0);
    let spr, w, gl = null;
    if (glb) { // modelo 3D real: normalizado a altura 1, pies en el suelo, mirando hacia el rival
      const mdl = glb.clone(true); mdl.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o._c0 = o.material.color.clone(); o.castShadow = true; } });
      const bx = new TH.Box3().setFromObject(mdl), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct);
      const k = 1 / (sz.y || 1); mdl.scale.setScalar(k); mdl.position.set(-ct.x * k, -bx.min.y * k, -ct.z * k);
      const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(mdl); spr = new TH.Group(); spr.add(pv); g.add(spr);
      const mats = []; mdl.traverse(o => { if (o.isMesh) mats.push(o); });
      let op = 1; spr.material = { get opacity() { return op; }, set opacity(v) { op = v; mats.forEach(o => { o.material.opacity = v; }); }, color: { setRGB: (r, gg, b) => mats.forEach(o => o.material.color.setRGB(o._c0.r * r, o._c0.g * gg, o._c0.b * b)) } };
      w = h * Math.max(.6, Math.min(1.4, Math.max(sz.x, sz.z) / (sz.y || 1))); gl = { sx: h, sz: h, face: this.faceTo(i) };
      spr.scale.set(h, h, h);
    } else {
      const ar = tex ? tex.image.width / tex.image.height : 1; w = h * ar;
      spr = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true, alphaTest: .05 }));
      spr.center.set(.5, .03); spr.scale.set(w, h, 1); g.add(spr);
    }
    const sh = new TH.Mesh(new TH.PlaneGeometry(w * 1.1, w * .55), new TH.MeshBasicMaterial({ map: SHADOW, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .03; g.add(sh);
    const col = typeColor(A.sp(c.sp).t);
    const ring = new TH.Mesh(new TH.PlaneGeometry(w * 1.3, w * 1.3), new TH.MeshBasicMaterial({ map: RING, color: col, transparent: true, blending: TH.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .05; g.add(ring);
    const m = { g, spr, ring, w, h, baseY: 0, c, col }; if (gl) { m.glb = true; Object.assign(m, gl); }
    if (c.f === 5) { // aura legendaria: oro metálico + color del tipo, chispas en órbita y pilar de luz
      m.aura = [col, '#ffd86b'].map((cc, k) => { const a = new TH.Sprite(new TH.SpriteMaterial({ map: k ? RING : GLOW, color: cc, transparent: true, blending: TH.AdditiveBlending, depthWrite: false, opacity: k ? .55 : .75 })); a.center.set(.5, .38); a.renderOrder = -1; g.add(a); return a; });
      const n = 40, pp = new Float32Array(n * 3), geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pp, 3));
      m.orbit = new TH.Points(geo, new TH.PointsMaterial({ map: DOT, color: '#fff2b0', size: .32, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); g.add(m.orbit);
      const pil = new TH.Mesh(new TH.CylinderGeometry(w * .35, w * .55, 14, 24, 1, true), new TH.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .12, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide })); pil.position.y = 7; g.add(pil);
    }
    this.s.add(g); this.mons[i] = m;
    if (opt.enter !== false) await this.enter(i);
    return m;
  }
  async enter(i) {
    const m = this.mons[i], TH = T();
    this.beam(m.g.position, m.col);
    m.spr.material.opacity = 0; m.baseY = 6;
    await this.tween(520, (k) => { m.baseY = 6 * (1 - k); m.spr.material.opacity = Math.min(1, k * 2); }, 'in');
    m.baseY = 0; this.shake = .25; this.burst(m.g.position.clone().setY(.2), '#ffffff', 40, { spd: 5, up: 1, life: 600, size: .5, flat: 1 });
    K.noise && K.noise(0, .25, .25, 200);
  }
  beam(pos, col) {
    const TH = T();
    const b = new TH.Mesh(new TH.CylinderGeometry(.9, 1.3, 20, 24, 1, true), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide }));
    b.position.set(pos.x, 10, pos.z); this.s.add(b); const t0 = performance.now();
    this.fx.push({ obj: b, update: (now) => { const k = (now - t0) / 900; b.material.opacity = .6 * (1 - k); b.scale.set(1 - k * .7, 1, 1 - k * .7); return k < 1; } });
  }
  // ráfaga de partículas genérica
  burst(at, color, n, o = {}) {
    const TH = T(); const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
      const a = Math.random() * Math.PI * 2, e = o.flat ? Math.random() * .25 : (Math.random() - .3) * Math.PI / 2, sp = (o.spd || 6) * (.4 + Math.random() * .8);
      vel.push([Math.cos(a) * Math.cos(e) * sp, (Math.sin(e) * sp) + (o.up || 0) * Math.random() * 3, Math.sin(a) * Math.cos(e) * sp]);
    }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: o.tex || DOT, color, size: o.size || .45, transparent: true, depthWrite: false, blending: o.normal ? TH.NormalBlending : TH.AdditiveBlending }));
    this.s.add(pts); const t0 = performance.now(), life = o.life || 800; let last = t0;
    this.fx.push({ obj: pts, update: (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; const k = (now - t0) / life; const p = geo.attributes.position; for (let i = 0; i < n; i++) { const v = vel[i]; v[1] -= (o.grav ?? 4) * dt; v[0] *= .97; v[2] *= .97; p.setXYZ(i, p.getX(i) + v[0] * dt, Math.max(.05, p.getY(i) + v[1] * dt), p.getZ(i) + v[2] * dt); } p.needsUpdate = true; pts.material.opacity = 1 - k * k; return k < 1; } });
  }
  flash(color, power = 6, ms = 400) { const L = this.flashLight; L.color.set(color); L.intensity = power * 10; this.tween(ms, (k) => { L.intensity = power * 10 * (1 - k); }); }
  glowAt(at, color, size, ms) {
    const TH = T(); const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.position.copy(at); this.s.add(s); const t0 = performance.now();
    this.fx.push({ obj: s, update: (now) => { const k = (now - t0) / ms; const sc = size * (0.3 + k * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - k; return k < 1; } });
  }
  shockRing(at, color, size = 6, ms = 600) {
    const TH = T(); const r = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: RING, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(at.x, .15, at.z); this.s.add(r); const t0 = performance.now();
    this.fx.push({ obj: r, update: (now) => { const k = (now - t0) / ms; const sc = .5 + size * ease.out(k); r.scale.set(sc, sc, 1); r.material.opacity = 1 - k; return k < 1; } });
  }
  async camTo(pos, look, ms = 450, e = 'io') { const p0 = this.camPos.clone(), l0 = this.camLook.clone(); await this.tween(ms, (k) => { this.camPos.lerpVectors(p0, pos, k); this.camLook.lerpVectors(l0, look, k); }, e); }
  camHome(ms = 600) { return this.camTo(this.home.pos, this.home.look, ms); }
  // proyectil con estela
  async projectile(from, to, color, size = .9, ms = 450, arc = 1.2, n = 1) {
    const TH = T();
    const shots = [];
    for (let j = 0; j < n; j++) {
      const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); this.s.add(s);
      const core = new TH.Sprite(new TH.SpriteMaterial({ map: DOT, color: '#ffffff', transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); core.scale.set(size * .45, size * .45, 1); s.add(core);
      shots.push(s);
    }
    let lastTrail = 0;
    await this.tween(ms, (k) => {
      shots.forEach((s, j) => { const kk = Math.max(0, Math.min(1, k * 1.25 - j * .12)); const off = (j - (n - 1) / 2) * .6; s.position.set(from.x + (to.x - from.x) * kk + off * (1 - kk), from.y + (to.y - from.y) * kk + Math.sin(kk * Math.PI) * arc, from.z + (to.z - from.z) * kk); });
      const now = performance.now(); if (now - lastTrail > 30) { lastTrail = now; shots.forEach(s => this.burst(s.position.clone(), color, 4, { spd: .6, grav: 0, life: 380, size: size * .5 })); }
    }, 'lin');
    shots.forEach(s => this.s.remove(s));
  }
  lightning(at, color) {
    const TH = T();
    for (let b = 0; b < 3; b++) {
      const pts = []; let x = at.x + (Math.random() - .5) * 2, z = at.z + (Math.random() - .5) * 2;
      for (let y = 16; y >= at.y; y -= 1.1) { pts.push(new TH.Vector3(x, y, z)); x += (Math.random() - .5) * 1.1; z += (Math.random() - .5) * 1.1; }
      pts.push(at.clone());
      const geo = new TH.BufferGeometry().setFromPoints(pts);
      const ln = new TH.Line(geo, new TH.LineBasicMaterial({ color: b ? color : '#ffffff', transparent: true, blending: TH.AdditiveBlending }));
      this.s.add(ln); const t0 = performance.now() + b * 90;
      this.fx.push({ obj: ln, update: (now) => { const k = (now - t0) / 380; ln.visible = k > 0 && (Math.floor(now / 40) % 2 === 0 || k > .5); ln.material.opacity = 1 - Math.max(0, k); return k < 1; } });
    }
  }
  rocks(at, color, big) {
    const TH = T(); const n = big ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const m = new TH.Mesh(new TH.IcosahedronGeometry(.25 + Math.random() * (big ? .55 : .35), 0), new TH.MeshStandardMaterial({ color: i % 3 ? '#8b6a45' : color, roughness: .9, flatShading: true }));
      const a = i / n * Math.PI * 2, r = .6 + Math.random() * 1.2; m.position.set(at.x + Math.cos(a) * r, -1, at.z + Math.sin(a) * r); this.s.add(m);
      const t0 = performance.now() + i * 25, peak = 1.2 + Math.random() * 2.4, rx = Math.random() * 4, ry = Math.random() * 4;
      this.fx.push({ obj: m, update: (now) => { const k = (now - t0) / 1100; if (k < 0) return true; m.position.y = -1 + Math.sin(Math.min(1, k) * Math.PI) * peak; m.rotation.set(k * rx, k * ry, 0); return k < 1; } });
    }
  }
  spiral(at, color, n = 60, h = 3, ms = 900, tex) {
    const TH = T(); const pos = new Float32Array(n * 3); const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: tex || DOT, color, size: tex ? .4 : .38, transparent: true, depthWrite: false, blending: tex ? TH.NormalBlending : TH.AdditiveBlending })); this.s.add(pts); const t0 = performance.now();
    this.fx.push({ obj: pts, update: (now) => { const k = (now - t0) / ms; const p = geo.attributes.position; for (let i = 0; i < n; i++) { const q = i / n, a = q * Math.PI * 8 + k * 9, r = (1.7 - q) * (1 - k * .5); p.setXYZ(i, at.x + Math.cos(a) * r, q * h * Math.min(1, k * 2), at.z + Math.sin(a) * r); } p.needsUpdate = true; pts.material.opacity = 1 - Math.max(0, k - .6) / .4; return k < 1; } });
  }
  orbs(at, color, ms = 900) {
    const TH = T(); const n = 6, grp = new TH.Group(); this.s.add(grp);
    const os = []; for (let i = 0; i < n; i++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: GLOW, color, transparent: true, blending: TH.AdditiveBlending, depthWrite: false })); s.scale.set(.9, .9, 1); grp.add(s); os.push(s); }
    const t0 = performance.now();
    this.fx.push({ obj: grp, update: (now) => { const k = (now - t0) / ms; os.forEach((s, i) => { const a = i / n * Math.PI * 2 + k * 8, r = 2.4 * (1 - ease.in(k)); s.position.set(at.x + Math.cos(a) * r, at.y + Math.sin(k * 6 + i) * .4, at.z + Math.sin(a) * r); s.material.opacity = 1 - Math.max(0, k - .85) / .15; }); return k < 1; } });
  }
  charge(i, color, ms = 900) {
    const m = this.mons[i], c = m.g.position.clone().setY(m.h * .5), TH = T(); const n = 70; const pos = new Float32Array(n * 3); const st = [];
    for (let j = 0; j < n; j++) { const a = Math.random() * Math.PI * 2, e = (Math.random() - .5) * 2, r = 4 + Math.random() * 3; st.push([Math.cos(a) * r, e * 3, Math.sin(a) * r, Math.random() * .4]); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    const pts = new TH.Points(geo, new TH.PointsMaterial({ map: DOT, color, size: .45, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); this.s.add(pts); const t0 = performance.now();
    this.fx.push({ obj: pts, update: (now) => { const k = (now - t0) / ms; const p = geo.attributes.position; for (let j = 0; j < n; j++) { const q = Math.max(0, Math.min(1, (k - st[j][3]) / .6)), f = 1 - ease.in(q); p.setXYZ(j, c.x + st[j][0] * f, c.y + st[j][1] * f, c.z + st[j][2] * f); } p.needsUpdate = true; return k < 1; } });
    this.glowAt(c, color, m.h * 2.2, ms);
  }
  async hitMon(i, crit) {
    const m = this.mons[i]; const x0 = m.spr.position.x; this.shake = crit ? .55 : .3;
    await this.tween(360, (k) => { m.spr.position.x = x0 + Math.sin(k * Math.PI * 7) * .18 * (1 - k); const on = Math.floor(k * 8) % 2 === 0; m.spr.material.color.setRGB(1, on ? .45 : 1, on ? .45 : 1); }, 'lin');
    m.spr.position.x = x0; m.spr.material.color.setRGB(1, 1, 1);
  }
  async lunge(i) {
    const m = this.mons[i], dir = i === 0 ? 1 : -1, p0 = m.g.position.clone();
    await this.tween(160, (k) => { m.g.position.x = p0.x - dir * .3 * k; m.g.position.z = p0.z + dir * .25 * k; }, 'out');
    await this.tween(140, (k) => { m.g.position.x = p0.x - dir * .3 + dir * 1.1 * k; m.g.position.z = p0.z + dir * .25 - dir * .9 * k; }, 'in');
    this.tween(300, (k) => { m.g.position.lerpVectors(m.g.position.clone(), p0, k); }, 'out').then(() => m.g.position.copy(p0));
  }
  // un ataque completo según el tipo y la fuerza
  async attack(i, type, tier, banner) {
    const TH = T(); const j = 1 - i; const me = this.mons[i], tg = this.mons[j]; if (!me || !tg) return;
    const col = typeColor(type === 'neutro' ? null : type) || '#ffd45a';
    const from = me.g.position.clone().setY(me.h * .55), to = tg.g.position.clone().setY(tg.h * .5), ground = tg.g.position.clone();
    const ult = tier >= 4;
    // tomas de película para figuras 3D: plano heroico de frente en contrapicado, carga con acercamiento lento y paneo lateral al disparar
    const d = new TH.Vector3(tg.g.position.x - me.g.position.x, 0, tg.g.position.z - me.g.position.z).normalize();
    let side = new TH.Vector3(-d.z, 0, d.x); const hp = this.home.pos.clone().sub(me.g.position); if (side.dot(hp) < 0) side.negate();
    const R = Math.max(me.h, me.w) * 1.25, look = me.g.position.clone().setY(me.h * .55), mid = me.g.position.clone().lerp(tg.g.position, .5).setY(1.4);
    const hero = (r, y) => me.g.position.clone().addScaledVector(d, r * .85).addScaledVector(side, r * .62).setY(y);
    if (ult && me.glb) {
      await this.camTo(hero(R * 1.35, me.h * .35), look, 420, 'out');
      this.charge(i, col, 1300); K.tone && K.tone(180, 0, 1.3, 'sawtooth', .05, 900);
      const dolly = this.camTo(hero(R * .85, me.h * .22), look.clone().setY(me.h * .62), 1300, 'io'); banner && banner(); await dolly;
      this.flash(col, 6, 250); this.shake = .35;
      await this.camTo(mid.clone().addScaledVector(side, 13).setY(3.2), mid, 300, 'out');
    } else if (ult) {
      const back = me.g.position.clone().add(new TH.Vector3(i ? 2.5 : -2.5, me.h * .6, i ? -4 : 4.5));
      await this.camTo(back, me.g.position.clone().setY(me.h * .6), 500);
      this.charge(i, col, 1100); K.tone && K.tone(180, 0, 1.1, 'sawtooth', .05, 900);
      banner && banner(); await sleep(1100);
      await this.camTo(new TH.Vector3(i ? 6 : -6, 4.5, i ? -3 : 8), new TH.Vector3((from.x + to.x) / 2, 1.4, (from.z + to.z) / 2), 380);
    } else if (tier >= 2 && me.glb) {
      await this.camTo(hero(R * 1.15, me.h * .4), look, 380, 'out'); banner && banner(); this.charge(i, col, 500); await sleep(450);
      await this.camTo(mid.clone().addScaledVector(side, 11).setY(2.8), mid, 260, 'out');
    } else if (tier >= 2) {
      const over = me.g.position.clone().add(new TH.Vector3(i ? 3 : -3.2, 2.4, i ? -3.6 : 4.2));
      await this.camTo(over, to, 420); banner && banner();
    } else { banner && banner(); }
    await this.lunge(i);
    const big = tier >= 3, n = ult ? 3 : 1, sz = ult ? 2 : big ? 1.4 : .9;
    switch (type) {
      case 'agua': this.snd('water'); await this.projectile(from, to, col, sz, 420, 1.4, n); this.spiral(ground, '#bfe8ff', big ? 120 : 60, big ? 5 : 3, 900); this.burst(to, '#9fd8ff', big ? 90 : 45, { spd: 7, up: 1, size: .5 }); this.shockRing(ground, col, big ? 9 : 5); break;
      case 'fuego': this.snd('fire'); await this.projectile(from, to, '#ff7a2e', sz, 400, 1, n); this.burst(to, '#ffb347', big ? 120 : 60, { spd: 8, up: 2, size: .6 }); this.burst(to, '#ff3d1f', big ? 60 : 30, { spd: 4, grav: -2, life: 1300, size: .5 }); this.glowAt(to, '#ff8a3d', big ? 8 : 5, 600); this.flash('#ff7a2e', big ? 8 : 5); break;
      case 'planta': this.snd('leaf'); this.spiral(ground, '#7be07f', big ? 110 : 55, big ? 5 : 3.2, 1000, LEAF); await this.projectile(from, to, col, sz * .8, 380, .6, ult ? 5 : 2); this.burst(to, '#b9ff9a', big ? 70 : 35, { spd: 6, up: 1, size: .55, tex: LEAF, normal: 1 }); break;
      case 'tierra': this.snd('rock'); this.rocks(ground, '#c79a5b', big); this.shockRing(ground, '#c79a5b', big ? 12 : 7, 700); this.shake = big ? 1 : .6; await sleep(420); this.burst(ground.clone().setY(.3), '#d9b98a', big ? 80 : 40, { spd: 6, up: 1.5, size: .7, normal: 1 }); break;
      case 'rayo': this.snd('zap'); this.lightning(to.clone().setY(0), col); if (ult) { await sleep(120); this.lightning(to.clone().setY(0), '#ffffff'); } this.flash('#fff6c0', big ? 10 : 6, 300); this.glowAt(to, '#fff19a', big ? 9 : 5, 420); await sleep(260); this.burst(to, '#fff4a0', big ? 80 : 40, { spd: 9, size: .4 }); break;
      case 'espiritu': this.snd('ghost'); this.orbs(to, col, 850); await sleep(700); this.glowAt(to, '#b48cff', big ? 9 : 5, 700); this.burst(to, '#c7a6ff', big ? 90 : 45, { spd: 5, grav: -1.5, life: 1200, size: .55 }); break;
      default: this.snd('gold'); await this.projectile(from, to, '#ffd45a', sz * 1.2, 380, .8, 1); this.shockRing(ground, '#ffd45a', 10, 800); this.glowAt(to, '#fff0a0', 9, 700); this.burst(to, '#ffe28a', 100, { spd: 8, size: .5 }); this.flash('#ffe28a', 8);
    }
    if (ult) { this.shockRing(ground, '#ffffff', 16, 900); this.flash('#ffffff', 12, 600); this.shake = 1.2; }
  }
  async heal(i, color = '#8dff9c') { const m = this.mons[i]; this.snd('heal'); this.spiral(m.g.position, color, 70, m.h * 1.2, 1000); this.glowAt(m.g.position.clone().setY(m.h * .5), color, m.h * 2, 900); await sleep(700); }
  async buff(i, color = '#ffd45a') { const m = this.mons[i]; this.snd('buff'); this.shockRing(m.g.position, color, 5, 700); this.burst(m.g.position.clone().setY(.2), color, 40, { spd: 1.5, grav: -5, life: 1000, size: .4 }); await sleep(600); }
  async miss(i) { const m = this.mons[i]; const x0 = m.g.position.x; await this.tween(380, (k) => { m.g.position.x = x0 + Math.sin(k * Math.PI) * (i ? .9 : -.9); }); m.g.position.x = x0; }
  // Golpe Final Kotodama: cámara lenta, órbita, ráfaga y el rival se deshace en luz
  async finisher(i, type) {
    const TH = T(), j = 1 - i, me = this.mons[i], tg = this.mons[j]; if (!me || !tg) return;
    const col = typeColor(type === 'neutro' ? null : type) || '#ffd45a';
    const tp = tg.g.position.clone(), to = tp.clone().setY(tg.h * .5), from = me.g.position.clone().setY(me.h * .55);
    this.snd('fin');
    if (me.glb) { const d = new TH.Vector3(tp.x - me.g.position.x, 0, tp.z - me.g.position.z).normalize(); let sd = new TH.Vector3(-d.z, 0, d.x); if (sd.dot(this.home.pos.clone().sub(me.g.position)) < 0) sd.negate(); const R = Math.max(me.h, me.w) * 1.3;
      await this.camTo(me.g.position.clone().addScaledVector(d, R).addScaledVector(sd, R * .5).setY(me.h * .3), me.g.position.clone().setY(me.h * .6), 650);
      this.camTo(me.g.position.clone().addScaledVector(d, R * .75).addScaledVector(sd, R * .35).setY(me.h * .2), me.g.position.clone().setY(me.h * .7), 1700, 'io');
    } else await this.camTo(me.g.position.clone().add(new TH.Vector3(i ? 1.6 : -1.6, me.h * .75, i ? -2.8 : 3)), me.g.position.clone().setY(me.h * .65), 650);
    this.charge(i, col, 1700); this.charge(i, '#ffffff', 1700); this.spiral(me.g.position, col, 160, me.h * 1.8, 1700); this.spiral(me.g.position, '#fff3b0', 80, me.h * 2.2, 1700);
    this.glowAt(me.g.position.clone().setY(me.h * .5), col, me.h * 3, 1700); this.shake = .25;
    await sleep(1700);
    const a0 = Math.atan2(this.camPos.x - tp.x, this.camPos.z - tp.z);
    if (me.glb) this.tween(400, (k) => { me.spr.material.opacity = 1 - k * .8; });
    const orbit = this.tween(2300, (k) => { const a = a0 + (i ? -1 : 1) * k * 1.9; const r = 8 - k * 2.5; this.camPos.set(tp.x + Math.sin(a) * r, 1.6 + k * 2.4, tp.z + Math.cos(a) * r); this.camLook.copy(to); }, 'io');
    this.snd('whoosh');
    this.projectile(from, to, col, 2.4, 800, 1.8, 3);
    await sleep(500); this.projectile(from, to, '#ffffff', 1.6, 700, -1.2, 3);
    await sleep(450); this.lightning(tp.clone().setY(0), '#ffffff'); this.lightning(tp.clone().setY(0), col);
    this.flash('#ffffff', 14, 700); this.shake = 1.4; this.snd('slam');
    this.shockRing(tp, col, 18, 1100); this.shockRing(tp, '#ffffff', 12, 800);
    this.burst(to, col, 160, { spd: 10, up: 2, size: .7 }); this.burst(to, '#ffffff', 90, { spd: 6, size: .5 });
    if (type === 'tierra') this.rocks(tp, '#c79a5b', true); if (type === 'planta') this.spiral(tp, '#7be07f', 120, 5, 1000); if (type === 'agua') this.spiral(tp, '#bfe8ff', 120, 5, 1000);
    await orbit;
    // el rival se convierte en luz
    tg.spr.material.color.setRGB(3, 3, 3); this.glowAt(to, '#ffffff', tg.h * 4, 1200);
    this.burst(to, '#ffffff', 220, { spd: 4, grav: -3, life: 1600, size: .45, normal: 1 }); this.burst(to, col, 120, { spd: 3, grav: -4, life: 1800, size: .55 });
    await this.tween(1100, (k) => { tg.spr.material.opacity = 1 - k; tg.spr.scale.multiplyScalar(1.012); tg.ring.material.opacity = 0; }, 'in');
    tg.gone = true; this.s.remove(tg.g); this.shake = 0;
    if (me.glb) this.tween(500, (k) => { me.spr.material.opacity = .2 + k * .8; });
    await this.camHome(900);
  }
  async faint(i) {
    const m = this.mons[i]; if (!m || m.gone) return; this.snd('faint');
    this.burst(m.g.position.clone().setY(.3), '#ffffff', 50, { spd: 3, grav: -1, life: 900, size: .6, normal: 1 });
    await this.tween(700, (k) => { m.baseY = -k * m.h * .9; m.spr.material.opacity = 1 - k; m.ring.material.opacity = 0; }, 'in');
    m.gone = true; this.s.remove(m.g);
  }
  // sonidos sintetizados para cada tipo
  snd(k) {
    if (!K.tone || !K.sfx.on) return; const t = K.tone, n = K.noise;
    ({ water: () => { n(0, .5, .18, 900); t(400, 0, .3, 'sine', .08, 180); },
      fire: () => { n(0, .6, .3, 300); t(120, 0, .5, 'sawtooth', .06, 60); },
      leaf: () => { n(0, .45, .1, 4000); t(700, 0, .2, 'triangle', .06, 1200); },
      rock: () => { n(0, .7, .5, 90); t(70, 0, .6, 'sine', .35, 35); },
      zap: () => { n(0, .3, .25, 6000); t(1400, 0, .25, 'square', .05, 200); },
      ghost: () => { t(300, 0, .8, 'sine', .08, 600); t(450, .1, .7, 'sine', .05, 200); },
      gold: () => { [784, 1047, 1319, 1568].forEach((f, i) => t(f, i * .06, .4, 'triangle', .08)); },
      heal: () => { [523, 659, 784, 1047].forEach((f, i) => t(f, i * .08, .3, 'sine', .08)); },
      buff: () => { t(300, 0, .35, 'square', .05, 900); },
      faint: () => { t(500, 0, .7, 'triangle', .1, 80); },
      fin: () => { t(90, 0, 1.6, 'sawtooth', .07, 600); t(45, 0, 1.6, 'sine', .25, 90); n(0, 1.6, .12, 2000); },
      whoosh: () => { n(0, .7, .3, 1800); t(900, 0, .6, 'sine', .05, 120); },
      slam: () => { n(0, 1.2, .6, 120); t(60, 0, 1.2, 'sine', .45, 28); [523, 659, 784, 1047, 1319].forEach((f, k) => t(f, .35 + k * .07, .6, 'triangle', .07)); } }[k] || (() => { }))();
  }
  dispose() { this.dead = true; window.removeEventListener('resize', this.onR); try { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); } catch (e) { } this.r.domElement.remove(); }
};
})();
