// Kotodama: Fiesta Kotodama — tablero de fiesta en 3D con tus criaturas, templos, artículos, fichas y minijuegos (diseño original)
(function () {
const G = K.games = K.games || {}; const AR = () => window.ARENA; const T = () => window.THREE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, eOut = (t) => 1 - Math.pow(1 - t, 3), eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const COLS = ['#ff4d6d', '#3d8bff', '#ffc21a', '#3cc47c'], CNAME = ['Rojo', 'Azul', 'Amarillo', 'Verde'];
const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };

// ---------- sonido ----------
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const tone = (f, t0, d, ty = 'sine', v = .12, f2) => { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); };
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const bell = (f, t0 = 0, d = .5, v = .08) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const sfx = {
  hop: () => { const p = rnd(.95, 1.1); tone(420 * p, 0, .12, 'sine', .12, 760 * p); },
  land: () => { tone(150, 0, .12, 'sine', .16, 80); K.noise && ac() && K.noise(0, .06, .08, 600); },
  coin: (n = 1) => { for (let k = 0; k < Math.min(6, n); k++) { bell(1047 * Math.pow(2, PENTA[k % 5] / 12), k * .07, .35, .06); } },
  lose: () => { tone(523, 0, .22, 'triangle', .08, 392); tone(392, .16, .3, 'triangle', .08, 330); },
  roll: () => { for (let k = 0; k < 6; k++) bell(660 * Math.pow(2, PENTA[ri(6)] / 12), k * .05, .12, .03); },
  hit: () => { bell(784, 0, .25, .08); bell(1175, .06, .35, .07); },
  event: () => { [0, 2, 4, 7].forEach((s2, k) => bell(523 * Math.pow(2, s2 / 12), k * .09, .4, .06)); },
  fan: () => { [0, 4, 7, 12, 16, 19, 24].forEach((s2, k) => bell(523 * Math.pow(2, s2 / 12), k * .09, .5, .06)); },
  go: () => { bell(1047, 0, .6, .09); bell(1568, .05, .6, .06); },
  beep: () => bell(784, 0, .2, .06),
  bump: () => { tone(200, 0, .14, 'sine', .2, 110); K.noise && ac() && K.noise(0, .06, .1, 900); },
  fall: () => tone(800, 0, .8, 'sine', .08, 200),
  boost: () => { tone(500, 0, .1, 'sine', .05, 900); },
  jump: () => tone(400, 0, .3, 'sine', .07, 1000)
};
// música alegre sencilla (se puede apagar)
const koto = (f, t0, v = .07) => { const a2 = ac(); if (!a2) return; tone(f, t0, 1.1, 'triangle', v); tone(f * 1.003, t0, .9, 'sine', v * .6); tone(f * 2, t0, .25, 'sine', v * .25); K.noise && K.noise(t0, .02, v * .4, 3000); };
const flute = (f, t0, d, v = .035) => { const a2 = ac(); if (!a2) return; const o = a2.createOscillator(), g = a2.createGain(), lf = a2.createOscillator(), lg = a2.createGain(), t = a2.currentTime + t0; o.type = 'sine'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .12);
  lf.frequency.value = 5.2; lg.gain.value = f * .012; lf.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .15); g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a2.destination); o.start(t); lf.start(t); o.stop(t + d + .05); lf.stop(t + d + .05); };
const YO = [0, 2, 5, 7, 9]; // escala yo (alegre, típica de canciones japonesas)
const music = { on: false, t: null, step: 0, mel: [],
  note: (deg, base = 293.66) => base * Math.pow(2, (YO[((deg % 5) + 5) % 5] + 12 * Math.floor(deg / 5)) / 12),
  start() { if (this.on) return; this.on = true; const bpm = 96, sp = 60 / bpm / 2; let deg = 5;
    this.t = setInterval(() => { if (!ac()) return; const s2 = this.step++, bar = Math.floor(s2 / 8) % 8, beat = s2 % 8;
      if (beat === 0 || beat === 4) { tone(73.4, 0, .35, 'sine', .14, 55); } if (beat === 6 && bar % 2) tone(110, 0, .2, 'sine', .07, 80); // taiko suave
      if (beat % 2 === 0) koto(this.note([0, 2, 3, 1, 0, 3, 2, 4][bar] - 5 + (beat === 4 ? 2 : 0)), 0, .05); // bajo del koto
      if (bar < 4) { if (Math.random() < .62) { deg = Math.max(3, Math.min(11, deg + [-2, -1, -1, 1, 1, 2, 0][ri(7)])); koto(this.note(deg), 0, .06); } }
      else if (beat === 0 || beat === 3 || beat === 6) { deg = Math.max(4, Math.min(10, deg + [-1, 1, 2, -2][ri(4)])); flute(this.note(deg) * 2, 0, sp * (beat === 6 ? 2 : 3) * .95); }
      if (beat === 7 && bar === 7) bell(1175, 0, .8, .03);
    }, sp * 1000); },
  stop() { this.on = false; clearInterval(this.t); } };

// ---------- piezas 3D: la criatura (GLB con cuerpo flexible) o su dibujo ----------
const texCache = new Map();
const loadTex = (src) => { if (texCache.has(src)) return texCache.get(src); const p = new Promise(res => new (T().TextureLoader)().load(src, t => { t.colorSpace = 'srgb'; res(t); }, undefined, () => res(null))); texCache.set(src, p); return p; };
// Personajes de la fiesta (mitología japonesa) con esqueleto real y animaciones
const PJ = { kitsune: 'Kitsune', komaa: 'Komainu A', komaun: 'Komainu Un', kappa: 'Kappa', tengu: 'Karasu-tengu', raijin: 'Raijin', neko: 'Nekomata', ryu: 'Ryūjin' };
const PJ_READY = G.FZ_PJ_READY || Object.keys(PJ);
const pjImg = (k) => 'img/fiesta/pj/' + k + '.png';
const img = (c) => c && c.pj ? pjImg(c.pj) : AR().img(c);
const pjBuf = {}; const pjLoad = (k) => pjBuf[k] || (pjBuf[k] = fetch('img/fiesta/pj3d/' + k + '.glb').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
const pjParse = async (k) => { const b = await pjLoad(k); const TH = T(); if (!b || !TH.GLTFLoader) return null; const L = new TH.GLTFLoader(); if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder); return new Promise(res => { try { L.parse(b.slice(0), '', res, () => res(null)); } catch (e) { res(null); } }); };
const MIX = new Set(); let mixT = 0;
const mixLoop = (t) => { const dt = Math.min(.05, mixT ? (t - mixT) / 1000 : 0); mixT = t; const now = performance.now(); MIX.forEach(a => { if (now - a.seen < 300) a.tick(dt); else if (a.seen && now - a.seen > 60000) MIX.delete(a); }); if (MIX.size) requestAnimationFrame(mixLoop); else mixT = 0; };
const pjMon = async (k, h) => {
  const TH = T(), gl = await pjParse(k); if (!gl) return null; const g = new TH.Group(), m = gl.scene;
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const s0 = h / (sz.y || 1);
  m.scale.setScalar(s0); m.position.set(-ct.x * s0, -bx.min.y * s0, -ct.z * s0); const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2; pv.add(m); g.add(pv);
  g.userData.h = h; g.userData.w = h * .8; g.userData.pj = k;
  const mixer = new TH.AnimationMixer(m), acts = {}; gl.animations.forEach(c => { const a = mixer.clipAction(c); acts[c.name] = a; });
  const ONCE = { jump: 2.2, cheer: 2.4, wave: 2.4, bow: 2.6, fall: 2.3, dance: 4 };
  let cur = null, until = 0, last = null; const W = new TH.Vector3(), P0 = new TH.Vector3(); let spd = 0;
  const go = (n, fade = .35, from = 0) => { const a = acts[n]; if (!a || cur === a) return; a.reset(); a.time = from; a.setEffectiveWeight(1); a.enabled = true; a.play(); if (cur) cur.crossFadeTo(a, fade, true); else a.fadeIn(fade); cur = a; };
  const A = { seen: 0, tick: (dt) => {
    g.getWorldPosition(W); if (last) { const d = Math.hypot(W.x - last.x, W.z - last.z); spd += ((dt ? d / dt : 0) - spd) * Math.min(1, dt * 8); } last = (last || P0).copy(W);
    const now = performance.now();
    if (now > until) { const sc = g.getWorldScale(P0.clone()).x || 1, v = spd / sc; const want = v > 3.2 ? 'run' : v > .5 ? 'walk' : 'idle'; if (want !== 'idle' && cur === acts.idle || want === 'idle' || !cur || cur === acts.jump || cur === acts.cheer || cur === acts.wave || cur === acts.bow || cur === acts.fall || cur === acts.dance || want === 'run' && cur === acts.walk || want === 'walk' && cur === acts.run) go(want, want === 'idle' ? .45 : .25);
      if (cur) cur.timeScale = cur === acts.walk ? Math.max(.7, Math.min(1.8, v / 1.2)) : 1; }
    mixer.update(dt); } };
  g.userData.act = (n, secs) => { if (!acts[n]) return; go(n, .25, n === 'jump' || n === 'cheer' ? .2 : 0); until = performance.now() + 1000 * (secs || ONCE[n] || 2); };
  m.traverse(o => { if (o.isSkinnedMesh || o.isMesh) o.onBeforeRender = () => { if (!A.seen) { MIX.add(A); if (MIX.size === 1 || !mixT) requestAnimationFrame(mixLoop); } A.seen = performance.now(); }; });
  go('idle', 0, Math.random() * 3); mixer.update(0); return g;
};
const act = (o, n, secs) => o && o.userData && o.userData.act && o.userData.act(n, secs);
const makeMon = async (c, h) => {
  if (c && c.pj) { const pm = await pjMon(c.pj, h * 1.05); if (pm) return pm; }
  const TH = T(), g = new TH.Group(), A = AR();
  const glb = c && c.pj ? null : K.glbFor ? await K.glbFor(A.img(c)).catch(() => null) : null;
  if (glb) { const m = glb.clone(true); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = true; } });
    const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const k = h / (sz.y || 1);
    m.scale.setScalar(k); m.position.set(-ct.x * k, -bx.min.y * k, -ct.z * k); const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(m); g.add(pv);
    g.userData.soft = K.softBody ? K.softBody(pv) : null; g.userData.h = h; g.userData.w = h * Math.max(.6, Math.min(1.3, Math.max(sz.x, sz.z) / (sz.y || 1)));
  } else { const tx = await loadTex(img(c)); const sp = new TH.Sprite(new TH.SpriteMaterial({ map: tx, transparent: true, alphaTest: .05 })); const ar = tx ? tx.image.width / tx.image.height : 1; sp.center.set(.5, .02); sp.scale.set(h * ar, h, 1); g.add(sp); g.userData.h = h; g.userData.w = h * ar; }
  return g;
};
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; };
const emojiSprite = (txt, size = 1, bg) => { const t = canvasTex(256, 256, (g, w, h) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); } g.font = `${bg ? 150 : 200}px system-ui, "Apple Color Emoji"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, 128, 140); });
  const s = new (T().Sprite)(new (T().SpriteMaterial)({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s; };
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowTex = () => canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#fff8'); gr.addColorStop(1, '#fff0'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// escena base: cielo, luces, sombras, partículas de confeti
class Stage {
  constructor(host) {
    const TH = T(); this.host = host; this.dead = false; this.tw = []; this.fx = []; this.upd = [];
    this.r = new TH.WebGLRenderer({ antialias: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = 2;
    if (TH.ACESFilmicToneMapping) { this.r.toneMapping = TH.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05; }
    host.appendChild(this.r.domElement); this.r.domElement.className = 'fz-cv';
    { const el = this.r.domElement, pts = new Map(); let pd = 0; el.style.touchAction = 'none';
      el.addEventListener('pointerdown', (e) => { if (!this.orbOn) return; pts.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); if (pts.size === 2) { const [a, b] = [...pts.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
      el.addEventListener('pointermove', (e) => { if (!this.orbOn || !pts.has(e.pointerId)) return; const p0 = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 1) this.orbit(-(e.clientX - p0[0]) * .008, 1, (e.clientY - p0[1]) * .004); else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) this.orbit(0, pd / d); pd = d; } this.onOrbit && this.onOrbit(); });
      const up = (e) => { pts.delete(e.pointerId); pd = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('wheel', (e) => { if (!this.orbOn) return; e.preventDefault(); this.orbit(0, e.deltaY > 0 ? 1.08 : .93); this.onOrbit && this.onOrbit(); }, { passive: false }); }
    this.cam = new TH.PerspectiveCamera(45, 1, .1, 400); this.t0 = performance.now(); this.camT = new TH.Vector3(); this.camP = new TH.Vector3(0, 14, 16); this.camAt = new TH.Vector3();
    this.resize = this.resize.bind(this); addEventListener('resize', this.resize); this.loop = this.loop.bind(this); this.glow = glowTex();
    this.setScene(this.newScene()); this.resize(); requestAnimationFrame(this.loop);
  }
  newScene(top = '#5ec8ff', mid = '#bfe9ff', bot = '#fff3d6') { const TH = T(), s = new TH.Scene(); s.background = skyTex(top, mid, bot); s.fog = new TH.Fog(mid, 40, 140);
    s.add(new TH.HemisphereLight(0xe8f6ff, 0x8a6a3a, 1.25)); const sun = new TH.DirectionalLight(0xfff1d6, 2.2); sun.position.set(12, 24, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 }); sun.shadow.bias = -.0006; s.add(sun); s.add(sun.target); s.userData.sun = sun; return s; }
  setScene(s) { this.s = s; this.mons = []; }
  resize() { const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight; this.r.setSize(w, h, false); this.r.domElement.style.width = '100%'; this.r.domElement.style.height = '100%'; this.cam.aspect = w / h; this.cam.fov = w / h < .8 ? 60 : 45; this.cam.updateProjectionMatrix(); this.portrait = w / h < .8; }
  tween(ms, fn, e = ease) { return new Promise(res => this.tw.push({ t0: performance.now(), ms, fn, e, res })); }
  burst(at, color, n = 24, o = {}) { const TH = T(); for (let k = 0; k < n; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: this.glow, color: Array.isArray(color) ? color[k % color.length] : color, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
      const v = new TH.Vector3(rnd(-1, 1), rnd(.3, 1.4) * (o.up || 1), rnd(-1, 1)).multiplyScalar(o.spd || 5), s = (o.size || .4) * rnd(.6, 1.3); sp.scale.set(s, s, 1); sp.position.copy(at); this.s.add(sp);
      const life = (o.life || 700) * rnd(.7, 1.2), t0 = performance.now(); this.fx.push({ obj: sp, upd: (now, dt) => { const k2 = (now - t0) / life; sp.position.addScaledVector(v, dt); v.y -= (o.g == null ? 9 : o.g) * dt; sp.material.opacity = 1 - k2; return k2 < 1; } }); } }
  confetti(at, n = 60) { const TH = T(); for (let k = 0; k < n; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(.18, .3), new TH.MeshBasicMaterial({ color: COLS[k % 4], side: 2 })); m.position.copy(at); this.s.add(m);
      const v = new TH.Vector3(rnd(-4, 4), rnd(5, 10), rnd(-4, 4)), spin = new TH.Vector3(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)), t0 = performance.now();
      this.fx.push({ obj: m, upd: (now, dt) => { m.position.addScaledVector(v, dt); v.y -= 9 * dt; v.multiplyScalar(.985); m.rotation.x += spin.x * dt; m.rotation.y += spin.y * dt; return now - t0 < 2600; } }); } }
  loop(now) { if (this.dead) return; requestAnimationFrame(this.loop); const dt = Math.min(.05, (now - (this.last || now)) / 1000); this.last = now; const t = (now - this.t0) / 1000;
    this.tw = this.tw.filter(w => { const k = Math.min(1, (now - w.t0) / w.ms); w.fn(w.e(k), k); if (k >= 1) { w.res(); return false; } return true; });
    this.fx = this.fx.filter(f => { const ok = f.upd(now, dt); if (!ok) { this.s.remove(f.obj); f.obj.geometry && f.obj.geometry.dispose && f.obj.geometry.dispose(); f.obj.material && f.obj.material.dispose(); } return ok; });
    this.upd.forEach(f => f(t, dt));
    this.s.traverse(o => { const U = o.userData && o.userData.soft; if (U) { const wp = o.getWorldPosition(this._v || (this._v = new (T().Vector3)())); U.uT.value = t; U.uBase.value = wp.y; U.uH.value = o.userData.h || 1; U.uC.value.copy(wp); o.userData.hitK = (o.userData.hitK || 0) * .92; U.uHit.value = o.userData.hitK; U.uAmp.value = o.userData.amp || 1;
      const L = o.userData.lean || 0, a = o.rotation.y; U.uFwd.value.set(Math.sin(a), 0, Math.cos(a)); U.uSide.value.set(Math.cos(a), 0, -Math.sin(a)); U.uBend.value.set(-Math.sin(a) * L, 0, -Math.cos(a) * L); } });
    this.camP.lerp(this.camT, .06); this.cam.position.copy(this.camP); this.cam.lookAt(this.camAt);
    if (this.s.userData.sun) { this.s.userData.sun.position.set(this.camAt.x + 12, 24, this.camAt.z + 10); this.s.userData.sun.target.position.copy(this.camAt); }
    if (this.render2) this.render2(this.r); else this.r.render(this.s, this.cam); }
  look(at, dist = 12, h = 10, side = 0) { this.camAt.lerp(at, 1); const o = this.orb && this.orbOn ? this.orb : null, z = o ? o.zoom : 1, y = o ? o.yaw : 0, dd = dist * (this.portrait ? 1.3 : 1) * z, hh = h * (this.portrait ? 1.25 : 1) * z * (o ? o.tilt : 1);
    this.camT.set(at.x + side * Math.cos(y) + Math.sin(y) * dd, at.y + hh, at.z + Math.cos(y) * dd - side * Math.sin(y)); this._last = [at.clone(), dist, h, side]; }
  orbit(dx, dz, dt = 0) { const o = this.orb = this.orb || { yaw: 0, zoom: 1, tilt: 1 }; o.yaw += dx; o.zoom = Math.max(.5, Math.min(1.8, o.zoom * dz)); o.tilt = Math.max(.45, Math.min(1.6, o.tilt + dt)); if (this._last) this.look(...this._last); }
  dispose() { this.dead = true; removeEventListener('resize', this.resize); try { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); } catch (e) { } this.r.domElement.remove(); }
}

// ---------- tablero (grafo con cruces, atajos y templo) ----------
const SELLO = 20; // fichas que cuesta el sello del templo
const SELLOS = [20, 25, 30, 35, 40, 45]; // sube con la dificultad del tablero
const sello = () => S ? (SELLOS[S.bi] || 20) - (S.fin5 && S.fin5.cheap ? 5 : 0) : SELLO;
const KC = { blue: 0x3d8bff, red: 0xff4d6d, evt: 0x3cc47c, start: 0xffffff, shop: 0xffb000, item: 0xb36bff, jct: 0x3d8bff, rev: 0x22c3c9, fox: 0xff7a1a, shrine: 0xffd45a };
const KI = { blue: '＋', red: '－', evt: '❓', start: '🏁', shop: '🏪', item: '🎁', jct: '＋', rev: '🌀', fox: '🦊', shrine: '⛩️' };
const buildBoard = (st, S) => {
  const TH = T(), s = st.s, B = G.FZ_BOARDS[S.bi], L = G.FZ_LAYOUT[S.bi](); S.nodes = L.N; S.shrineAt = L.shrine; S.startAt = L.start;
  s.background = skyTex(...B.sky); s.fog.color.set(B.sky[1]);
  const sea = new TH.Mesh(new TH.CircleGeometry(160, 64), new TH.MeshStandardMaterial({ color: 0x2fb6e6, roughness: .2, metalness: .15 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.9; sea.receiveShadow = true; s.add(sea);
  const sand = new TH.Mesh(new TH.CylinderGeometry(25, 26.5, 1.2, 72), new TH.MeshStandardMaterial({ color: 0xf2d79a, roughness: .9 })); sand.scale.z = .82; sand.position.y = -.65; sand.receiveShadow = true; s.add(sand);
  const grass = new TH.Mesh(new TH.CylinderGeometry(23.5, 24, .5, 72), new TH.MeshStandardMaterial({ color: B.ground, roughness: .85 })); grass.scale.z = .8; grass.position.y = -.25; grass.receiveShadow = true; s.add(grass);
  if (B.tide) { const bay = new TH.Mesh(new TH.CircleGeometry(9, 40), new TH.MeshStandardMaterial({ color: 0x2fa6d6, roughness: .15, metalness: .2 })); bay.rotation.x = -Math.PI / 2; bay.position.set(-6, .02, -4); bay.scale.y = .9; s.add(bay); S.bay = bay; }
  const waves = []; for (let k = 0; k < 3; k++) { const w = new TH.Mesh(new TH.RingGeometry(26.6 + k * 1.5, 27.1 + k * 1.5, 72), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); w.rotation.x = -Math.PI / 2; w.scale.y = .82; w.position.y = -.85; s.add(w); waves.push(w); }
  st.upd.push((t) => waves.forEach((w, k) => { const q = (t * .25 + k / 3) % 1; w.scale.set(1 + q * .1, (1 + q * .1) * .82, 1); w.material.opacity = .5 * (1 - q); }));
  const pathM = new TH.MeshStandardMaterial({ color: 0xfff3dc, roughness: .8 });
  S.nodes.forEach((a) => a.nx.forEach((bi) => { const b = S.nodes[bi]; const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(d / 1.1) - 1); for (let k = 1; k <= n; k++) { const t = k / (n + 1); const m = new TH.Mesh(new TH.CylinderGeometry(.2, .23, .12, 10), pathM); m.position.set(a.x + (b.x - a.x) * t, -.02 + ((a.y || 0) + ((b.y || 0) - (a.y || 0)) * t), a.z + (b.z - a.z) * t); m.receiveShadow = true; s.add(m); } }));
  const stoneM = new TH.MeshStandardMaterial({ color: 0x9c978c, roughness: .9 });
  S.tiles = S.nodes.map((n, i) => { const g = new TH.Group(); g.position.set(n.x, n.y || 0, n.z); if ((n.y || 0) > .3) { const pil = new TH.Mesh(new TH.CylinderGeometry(.9, 1.1, n.y, 10), stoneM); pil.position.set(n.x, n.y / 2 - .1, n.z); pil.castShadow = pil.receiveShadow = true; s.add(pil); } const big = n.k === 'shrine' ? 1.5 : 1;
    const base = new TH.Mesh(new TH.CylinderGeometry(1.05 * big, 1.15 * big, .35, 32), new TH.MeshStandardMaterial({ color: n.sea ? 0x8f949a : 0xffffff, roughness: .5 })); base.position.y = .05; base.castShadow = base.receiveShadow = true; g.add(base);
    const top = new TH.Mesh(new TH.CylinderGeometry(.9 * big, .9 * big, .08, 32), new TH.MeshStandardMaterial({ color: KC[n.k], roughness: .35, emissive: KC[n.k], emissiveIntensity: n.k === 'shrine' ? .6 : .15 })); top.position.y = .26; top.receiveShadow = true; g.add(top);
    const ic = emojiSprite(KI[n.k], .9); const icm = new TH.Mesh(new TH.PlaneGeometry(.9 * big, .9 * big), new TH.MeshBasicMaterial({ map: ic.material.map, transparent: true, depthWrite: false })); icm.rotation.x = -Math.PI / 2; icm.position.y = .31; g.add(icm);
    if (n.k === 'jct' || n.nx.length > 1) n.nx.forEach((b) => { const m = S.nodes[b]; const ar = new TH.Mesh(new TH.ConeGeometry(.22, .5, 3), new TH.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .3 })); const a = Math.atan2(m.x - n.x, m.z - n.z); ar.rotation.set(Math.PI / 2, 0, 0); const hold = new TH.Group(); hold.add(ar); hold.rotation.y = a; hold.position.set(Math.sin(a) * 1.15, .35, Math.cos(a) * 1.15); g.add(hold); });
    if (n.cost) { const tag = emojiSprite('🚧', .9); tag.position.set(0, 1.2, 0); g.add(tag); }
    if (n.k === 'shrine') { const lg = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); lg.scale.set(5, 5, 1); lg.position.y = .6; g.add(lg); st.upd.push((t) => { lg.material.opacity = .6 + Math.sin(t * 3) * .3; }); }
    s.add(g); return { g, top, k: n.k }; });
  G.FZ_DECOR(S.bi, st, S); G.FZ_PETALS && G.FZ_PETALS(st, B);
  const cloudM = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .95 });
  for (let k = 0; k < 7; k++) { const g = new TH.Group(); for (let j = 0; j < 4; j++) { const b = new TH.Mesh(new TH.SphereGeometry(rnd(1.2, 2), 12, 10), cloudM); b.position.set(j * 1.6 - 2.4, rnd(-.3, .3), rnd(-.5, .5)); g.add(b); } g.position.set(rnd(-50, 50), rnd(16, 24), rnd(-60, -25)); s.add(g); const v = rnd(.3, .8); st.upd.push((t, dt) => { g.position.x += v * dt; if (g.position.x > 60) g.position.x = -60; }); }
  S.pts = S.nodes.map(n => new TH.Vector3(n.x, n.y || 0, n.z));
};
const distTo = (from, to) => { const q = [[from, 0]], seen = new Set([from]); while (q.length) { const [a, d] = q.shift(); if (a === to) return d; S.nodes[a].nx.forEach(b => { if (!seen.has(b)) { seen.add(b); q.push([b, d + 1]); } }); } return 99; };

// ---------- estado y flujo ----------
let S = null;
const hud = () => {
  const box = $('#fzhud'); if (!box || !S) return;
  const order = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].lan - S.pl[a].lan || S.pl[b].f - S.pl[a].f);
  box.innerHTML = S.pl.map((p, i) => `<div class="fz-pc ${i === S.cur ? 'on' : ''}" style="--c:${COLS[i]}"><img src="${img(p.c)}" alt=""><div><b>${esc(p.name)}</b><span>⛩️ ${p.lan} · 🎉 ${p.f}</span><i>${p.items.map(k => G.FZ_ITEMS[k].e.slice(0, 2)).join(' ')}</i></div><em>${order.indexOf(i) + 1}°</em></div>`).join('');
  const r = $('#fzround'); if (r) r.textContent = `${G.FZ_BOARDS[S.bi].n} · Ronda ${Math.min(S.round, S.rounds)}/${S.rounds}`;
};
const banner = async (html, ms = 1500, cls = '') => { const b = document.createElement('div'); b.className = 'fz-ban ' + cls; b.innerHTML = html; $('#fzov').appendChild(b); await sleep(ms); b.classList.add('out'); setTimeout(() => b.remove(), 400); await sleep(250); };
const float = (i, txt, cls = '') => { if (!S) return; const p = S.pl[i]; const v = p.obj.position.clone(); v.y += 2.6; const q = v.project(S.st.cam), r = S.st.r.domElement.getBoundingClientRect();
  const e = document.createElement('div'); e.className = 'fz-float ' + cls; e.innerHTML = txt; e.style.left = ((q.x + 1) / 2 * r.width + r.left) + 'px'; e.style.top = ((1 - q.y) / 2 * r.height + r.top) + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1500); };
const addF = (i, n) => { const p = S.pl[i]; const before = p.f; p.f = Math.max(0, p.f + n); const d = p.f - before; if (d < 0) p.sx.lost -= d; if (d > 0) { sfx.coin(Math.ceil(d / 2)); float(i, '+' + d + ' 🎉', 'good'); } else if (d < 0) { sfx.lose(); float(i, d + ' 🎉', 'bad'); } hud(); return d; };
const spot = (i, at) => { const n = S.pl.filter((p) => p.pos === at).length, idx = S.pl.filter((p, k) => p.pos === at && k < i).length; if (n <= 1) return [0, 0]; const a = idx / n * Math.PI * 2 + .6; return [Math.cos(a) * .55, Math.sin(a) * .55]; };
const tileY = (at) => S.tiles[at] ? S.tiles[at].g.position.y : 0;
const placeAll = () => S.pl.forEach((p, i) => { const q = S.pts[p.pos], [dx, dz] = spot(i, p.pos); p.obj.position.set(q.x + dx, .3 + tileY(p.pos), q.z + dz); });
const focus = (i, h = 9, d = 11) => { const p = S.pl[i]; S.st.look(p.obj.position.clone(), d, h); };
const hopTo = async (i, to) => { const p = S.pl[i], o = p.obj, a = o.position.clone(), q = S.pts[to], b = new (T().Vector3)(q.x, .3 + tileY(to), q.z);
  o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); sfx.hop();
  await S.st.tween(110, (k) => { o.scale.set(1 + .15 * k, 1 - .22 * k, 1 + .15 * k); });
  await S.st.tween(330, (k) => { o.position.lerpVectors(a, b, k); o.position.y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * 1.2; o.scale.set(1 - .08 * Math.sin(k * Math.PI), 1 + .15 * Math.sin(k * Math.PI), 1 - .08 * Math.sin(k * Math.PI)); o.userData.lean = -.25 * Math.sin(k * Math.PI); }, (t) => t);
  sfx.land(); o.userData.hitK = .6; S.st.burst(b.clone().setY(b.y + .1), '#fff3d6', 8, { spd: 2.5, size: .35, life: 400, g: 2 });
  await S.st.tween(160, (k) => { const s2 = Math.sin(k * Math.PI); o.scale.set(1 + .12 * s2, 1 - .16 * s2, 1 + .12 * s2); o.userData.lean = 0; });
  o.scale.set(1, 1, 1); S.st.look(o.position.clone(), 11, 9); };
const ask = (html, btns, dis = [], cls = '') => new Promise(res => { const o = ovl(`<div class="modal center fz-ask">${html}<div class="fz-btns">${btns.map((b, k) => `<button class="btn ${k ? '' : 'ghost'}" data-k="${k}" ${dis[k] ? 'disabled' : ''}>${b}</button>`).join('')}</div></div>`, cls); $$('[data-k]', o).forEach(b => b.onclick = () => { o.remove(); res(+b.dataset.k); }); });
const human = (i) => S.pl[i].kind === 'human';
const teleport = async (i, to) => { const p = S.pl[i]; S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff', '#3dd6ff'], 34, { spd: 5, size: .5 }); sfx.event(); await S.st.tween(250, (k) => p.obj.scale.setScalar(1 - k * .95)); p.pos = to; p.hist = []; placeAll(); focus(i); await sleep(300); await S.st.tween(300, (k) => p.obj.scale.setScalar(.05 + eBack(k) * .95)); p.obj.scale.setScalar(1); S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff', '#3dd6ff'], 34, { spd: 5, size: .5 }); };

// dado 3D giratorio: la criatura salta y lo golpea con la cabeza
const dieTex = (n) => canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = n === 1 ? '#e8453c' : '#222'; const P = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[30, 30], [98, 30], [64, 64], [30, 98], [98, 98]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] }[n];
  P.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, n === 1 ? 18 : 12, 0, 7); g.fill(); }); g.strokeStyle = '#ddd'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); });
const rollDice = async (i, nd) => {
  const TH = T(), p = S.pl[i], dice = [], vals = [];
  for (let d = 0; d < nd; d++) { const die = new TH.Mesh(new TH.BoxGeometry(1.1, 1.1, 1.1), [1, 6, 2, 5, 3, 4].map(n => new TH.MeshStandardMaterial({ map: dieTex(n), roughness: .4 }))); die.castShadow = true; S.st.s.add(die); dice.push(die); }
  let spin = true; const f = (t, dt) => { if (!spin) return; dice.forEach((die, d) => { if (!die.parent) return; die.rotation.x += dt * (9 + d); die.rotation.y += dt * (11 - d); die.position.set(p.obj.position.x + (d - (nd - 1) / 2) * 1.4, p.obj.position.y + 3.6 + Math.sin(t * 6 + d) * .12, p.obj.position.z); }); }; S.st.upd.push(f);
  for (let d = 0; d < nd; d++) {
    if (human(i)) { const b = document.createElement('button'); b.className = 'fz-roll'; b.innerHTML = `🎲 ¡Salta y golpea${nd > 1 ? ` el dado ${d + 1}` : ' el dado'}!<small>${esc(p.name)}</small>`; $('#fzov').appendChild(b); await new Promise(r => b.onclick = r); b.remove(); }
    else await sleep(800);
    const die = dice[d], o = p.obj, x0 = o.position.x, y0 = o.position.y; o.position.x = die.position.x;
    await S.st.tween(200, (k) => { o.position.y = y0 + Math.sin(k * Math.PI / 2) * 2.1; o.scale.set(1 - .1 * k, 1 + .15 * k, 1 - .1 * k); });
    sfx.hit(); o.userData.hitK = 1; const n = 1 + ri(6); vals.push(n); S.st.burst(die.position.clone(), ['#ffd45a', '#fff', COLS[i]], 26, { spd: 6, size: .5, life: 600 }); S.st.s.remove(die);
    const num = emojiSprite(String(n), 1.3, COLS[i]); num.position.copy(die.position); S.st.s.add(num); S.st.tween(300, (k) => num.scale.setScalar(1.3 * eBack(k))).then(() => setTimeout(() => S && S.st.s.remove(num), 500 + (nd - d) * 300));
    await S.st.tween(260, (k) => { o.position.y = y0 + 2.1 * (1 - k * k); o.scale.set(1, 1, 1); }); o.position.set(x0, y0, o.position.z); sfx.land();
  }
  S.st.upd.splice(S.st.upd.indexOf(f), 1); const tot = vals.reduce((a, b) => a + b, 0);
  const num = emojiSprite(String(tot), 1.7, COLS[i]); num.position.copy(p.obj.position).add(new TH.Vector3(0, 3.4, 0)); S.st.s.add(num); await S.st.tween(300, (k) => num.scale.setScalar(1.7 * eBack(k)));
  if (nd > 1) await banner(`${vals.join(' + ')} = <b>${tot}</b>`, 900);
  return { n: tot, num };
};
// tienda
const shopStop = async (i) => {
  const p = S.pl[i], IT = G.FZ_ITEMS, ks = Object.keys(IT);
  if (p.items.length >= 3) { if (human(i)) await banner('🏪 Tu bolsa está llena (3 artículos)', 1000); return; }
  if (!human(i)) { const can = ks.filter(k => IT[k].cost <= p.f - (p.f > sello() + 10 ? 0 : sello())).sort((a, b) => IT[b].cost - IT[a].cost); if (can.length && Math.random() < .7) { const k = can[0]; p.f -= IT[k].cost; p.sx.spent += IT[k].cost; p.items.push(k); sfx.coin(2); await banner(`🏪 ${esc(p.name)} compró <b>${IT[k].e} ${IT[k].n}</b>`, 1200); hud(); } return; }
  focus(i, 6, 8);
  const k = await ask(`<div style="font-size:48px">🏪</div><h3>Tienda del templo</h3><p class="small">Tienes <b>${p.f} 🎉</b> · bolsa ${p.items.length}/3</p>`, ['Nada, gracias'].concat(ks.map(k => `${IT[k].e} ${IT[k].n}<small>${IT[k].d} · ${IT[k].cost} 🎉</small>`)), [false].concat(ks.map(k => IT[k].cost > p.f)));
  if (k > 0) { const it = ks[k - 1]; p.f -= IT[it].cost; p.sx.spent += IT[it].cost; p.items.push(it); sfx.coin(3); float(i, IT[it].e, 'good'); hud(); }
};
// santuario: el monje sella tu libro (cinemática)
const photoInto = (img, path) => { if (!img || !path || !K.ghBlob) return; K.ghBlob(path).then(u => { if (u && img.isConnected) { img.classList.add('real'); img.src = u; } }); };
const templeArt = (B) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 400; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, B.sky[0]); gr.addColorStop(1, B.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 640, 400);
  g.fillStyle = '#00000022'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= 640; x += 40) g.lineTo(x, 300 + Math.sin(x / 70) * 20); g.lineTo(640, 400); g.lineTo(0, 400); g.fill();
  const red = '#' + B.accent.toString(16).padStart(6, '0'); g.fillStyle = red; g.fillRect(150, 150, 22, 200); g.fillRect(468, 150, 22, 200); g.fillStyle = '#222'; g.fillRect(110, 120, 420, 26); g.fillStyle = red; g.fillRect(130, 170, 380, 18);
  g.font = 'bold 64px serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(B.kanji, 320, 290); return cv.toDataURL(); };
const sealCine = async (i) => {
  const TH = T(), p = S.pl[i], B = G.FZ_BOARDS[S.bi], st = S.st, monk = S.monk, ov = $('#fzov'); ov.classList.add('cine');
  const mp = monk.position.clone(), fwd = new TH.Vector3(Math.sin(monk.rotation.y), 0, Math.cos(monk.rotation.y));
  const side = new TH.Vector3(fwd.z, 0, -fwd.x), o = p.obj, from = o.position.clone(), to = mp.clone().addScaledVector(fwd, 2).addScaledVector(side, 1.9); o.rotation.y = Math.atan2(mp.x - to.x, mp.z - to.z);
  st.camAt.copy(mp.clone().setY(mp.y + 1.3)); st.camT.copy(mp.clone().addScaledVector(fwd, 5.2).addScaledVector(side, -2.6).setY(mp.y + 2.6));
  await st.tween(700, (k) => { o.position.lerpVectors(from, to, k); o.position.y = from.y + (mp.y + .3 - from.y) * k + Math.sin(k * Math.PI) * 1; });
  gong(); await banner(`⛩️ <b>${esc(B.n)}</b><small>El monje sellará el libro de ${esc(p.name)}</small>`, 1600, 'gold');
  // reverencia
  await st.tween(600, (k) => { monk.rotation.x = Math.sin(k * Math.PI) * .35; o.userData.lean = Math.sin(k * Math.PI) * .4; });
  // libro de sellos
  const book = new TH.Group(); const pg = canvasTex(512, 360, (g) => { g.fillStyle = '#f8f1e0'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#d8c9a5'; g.lineWidth = 4; g.strokeRect(8, 8, 496, 344); g.beginPath(); g.moveTo(256, 8); g.lineTo(256, 352); g.stroke(); });
  const pgM = new TH.Mesh(new TH.PlaneGeometry(1.6, 1.12), new TH.MeshStandardMaterial({ map: pg, roughness: .9 })); pgM.rotation.x = -Math.PI / 2 + .5; book.add(pgM); const cover = new TH.Mesh(new TH.BoxGeometry(1.7, .06, 1.2), new TH.MeshStandardMaterial({ color: 0x2a3b6b })); cover.position.y = -.05; cover.rotation.x = .5; book.add(cover);
  book.position.copy(mp).addScaledVector(fwd, 1.05).setY(mp.y + 1.15); book.rotation.y = monk.rotation.y; st.s.add(book);
  st.camT.copy(mp.clone().addScaledVector(fwd, 2.6).addScaledVector(side, -1).setY(mp.y + 3.1)); st.camAt.copy(book.position);
  // pinceladas
  const ink = canvasTex(512, 360, (g) => { g.clearRect(0, 0, 512, 360); }); const inkM = new TH.Mesh(new TH.PlaneGeometry(1.6, 1.12), new TH.MeshBasicMaterial({ map: ink, transparent: true })); inkM.rotation.x = -Math.PI / 2 + .5; inkM.position.y = .005; book.add(inkM);
  const cv = ink.image, g2 = cv.getContext('2d'); const arms = monk.userData.arms;
  for (let k = 0; k < B.kanji.length; k++) { brushSnd(); await st.tween(420, (q) => { arms.rotation.x = -.2 + Math.sin(q * Math.PI * 2) * .15; arms.rotation.z = Math.sin(q * Math.PI * 3) * .1; g2.save(); g2.font = `bold ${Math.min(80, 300 / B.kanji.length)}px serif`; g2.fillStyle = `rgba(20,20,20,${q})`; g2.textAlign = 'center'; const step = 300 / B.kanji.length; g2.fillText(B.kanji[k], 384, 40 + step * (k + .8)); g2.restore(); ink.needsUpdate = true; }); }
  arms.rotation.set(0, 0, 0);
  // sello rojo que cae
  const seal = new TH.Mesh(new TH.CylinderGeometry(.32, .32, .3, 24), new TH.MeshStandardMaterial({ color: 0xc8102e, roughness: .4 })); seal.position.copy(book.position).add(new TH.Vector3(0, 2, 0)); st.s.add(seal);
  await st.tween(450, (k) => { seal.position.y = book.position.y + 2 - k * k * 1.9; }, (t) => t);
  stampSnd(); g2.save(); g2.translate(130, 180); g2.rotate(-.12); g2.fillStyle = '#c8102e'; g2.fillRect(-80, -80, 160, 160); g2.fillStyle = '#f8f1e0'; g2.fillRect(-68, -68, 136, 136); g2.fillStyle = '#c8102e'; g2.font = 'bold 54px serif'; g2.textAlign = 'center'; g2.fillText(B.kanji.slice(0, 2), 0, 18); g2.restore(); ink.needsUpdate = true;
  st.burst(seal.position.clone(), ['#c8102e', '#ffd45a', '#fff'], 50, { spd: 6, size: .5 }); st.confetti(book.position.clone().setY(mp.y + 2.5), 60); p.obj.userData.hitK = 1; act(p.obj, 'bow');
  await st.tween(400, (k) => { seal.position.y = book.position.y + .1 + k * 1.5; seal.material.opacity = 1 - k; seal.material.transparent = true; }); st.s.remove(seal);
  await sleep(500); sfx.fan();
  const card = ovl(`<div class="modal center fz-seal"><small>SELLO DEL TEMPLO</small><div class="fz-photo"><img id="fzph" src="${templeArt(B)}" alt=""></div><h2>${esc(B.n)}</h2><p class="muted">${esc(B.city)} · ${B.kanji}</p><p><b>${esc(p.name)}</b> tiene ahora <b>${p.lan} ⛩️</b></p><button class="btn wide" id="ok">¡Gracias, monje!</button></div>`); photoInto($('#fzph', card), B.photo);
  if (human(i)) await new Promise(r => $('#ok', card).onclick = r); else { await sleep(2200); } card.remove(); st.s.remove(book); ov.classList.remove('cine');
  await st.tween(500, (k) => o.position.lerpVectors(to, from, k)); placeAll(); focus(i);
};
const gong = () => { tone(110, 0, 3, 'sine', .25); tone(220.5, 0, 2.5, 'sine', .1); tone(331, 0, 2, 'sine', .05); };
const brushSnd = () => { K.noise && ac() && K.noise(0, .35, .12, 2500); };
const stampSnd = () => { tone(90, 0, .3, 'sine', .4, 40); K.noise && ac() && K.noise(0, .12, .4, 700); };
const shrineStop = async (i) => {
  const p = S.pl[i]; focus(i, 6, 9);
  const SELLO = sello(); if (p.f < sello()) { if (human(i)) await banner(`⛩️ El monje te espera: te faltan <b>${sello() - p.f}</b> fichas para el sello`, 1500); return; }
  const yes = human(i) ? (await ask(`<div style="font-size:54px">⛩️</div><h3>${esc(G.FZ_BOARDS[S.bi].n)}</h3><p>¿Pides el sello del templo por <b>${sello()} fichas</b>, ${esc(p.name)}?</p>`, ['Ahora no', '¡Sí, por favor!'])) === 1 : true;
  if (!yes) return; addF(i, -SELLO); p.sx.lost -= SELLO; p.sx.shrine++; p.lan++; hud(); await sealCine(i);
};
const eventSpace = async (i) => {
  const ev = ri(8), p = S.pl[i], others = S.pl.map((q, k) => k).filter(k => k !== i);
  sfx.event();
  if (ev === 0) { await banner('🌧️ <b>¡Lluvia de fichas!</b><small>+6 fichas</small>'); addF(i, 6); }
  else if (ev === 1) { const v = others[ri(others.length)]; await banner(`🦝 <b>¡Mapache travieso!</b><small>Le quitas 5 fichas a ${esc(S.pl[v].name)}</small>`); const d = -addF(v, -5); addF(i, d); }
  else if (ev === 2) { const v = others[ri(others.length)]; await banner(`🌀 <b>¡Remolino!</b><small>Cambias de lugar con ${esc(S.pl[v].name)}</small>`); const a = p.pos; p.pos = S.pl[v].pos; S.pl[v].pos = a; p.hist = []; S.pl[v].hist = []; [i, v].forEach(k => S.st.burst(S.pl[k].obj.position.clone().setY(1), ['#9b6bff', '#fff'], 30, { spd: 4, size: .5 })); await sleep(200); placeAll(); focus(i); await sleep(700); }
  else if (ev === 3) { await banner('🌪️ <b>¡Viento a favor!</b><small>Avanzas 3 casillas</small>'); await walk(i, 3); }
  else if (ev === 4) { await banner('🎊 <b>¡Fiesta para todos!</b><small>Todos ganan 3 fichas</small>'); S.pl.forEach((q, k) => addF(k, 3)); }
  else if (ev === 5) { const ks = Object.keys(G.FZ_ITEMS).filter(k => k !== 'sello'), k = ks[ri(ks.length)]; await banner(`🎁 <b>¡Regalo del templo!</b><small>${G.FZ_ITEMS[k].e} ${G.FZ_ITEMS[k].n}</small>`); if (p.items.length < 3) p.items.push(k); hud(); }
  else if (ev === 6) { const PO = G.FZ_POSTALES[ri(G.FZ_POSTALES.length)]; const card = ovl(`<div class="modal center fz-seal"><small>POSTAL DE RECUERDO</small><div class="fz-photo"><img id="fzpo" src="${templeArt({ sky: G.FZ_BOARDS[S.bi].sky, accent: G.FZ_BOARDS[S.bi].accent, kanji: '思い出' })}" alt=""></div><h2>${esc(PO.n)}</h2><p class="muted">${esc(PO.city)}</p><p>¡Qué bonito recuerdo! +5 fichas</p><button class="btn wide" id="ok">¡Qué lindo!</button></div>`); photoInto($('#fzpo', card), PO.photo); sfx.event();
    if (human(i)) await new Promise(r => $('#ok', card).onclick = r); else await sleep(2000); card.remove(); addF(i, 5); }
  else { await banner('🕳️ <b>¡Bache!</b><small>Pierdes 4 fichas</small>', 1500, 'bad'); addF(i, -4); }
};
// elegir camino en un cruce
const choose = async (i, at) => {
  const p = S.pl[i], n = S.nodes[at], opts = n.nx.map(b => { const m = S.nodes[b]; const blocked = (m.tide && !S.tideLow) || (m.cost && p.f < m.cost); return { b, m, blocked, d: distTo(b, S.shrineAt) }; });
  if (opts.length === 1) return opts[0].b; const ok = opts.filter(o => !o.blocked); if (ok.length === 1) return ok[0].b;
  if (!human(i)) { const want = p.f >= sello() ? ok.sort((a, b) => a.d - b.d)[0] : ok[ri(ok.length)]; if (want !== opts[0]) p.sx.short++; if (want.m.cost) addF(i, -want.m.cost); return want.b; }
  const TH = T(), marks = [], LC = ['#ffd21a', '#3dd6ff', '#ff6bd5'], LL = ['A', 'B', 'C'];
  opts.forEach((o, k) => { let c = o.b; for (let s2 = 0; s2 < 5 && c != null; s2++) { const q = S.pts[c]; const m = new TH.Mesh(new TH.RingGeometry(.95, 1.25, 32), new TH.MeshBasicMaterial({ color: o.blocked ? 0x888888 : LC[k], transparent: true, opacity: .95 - s2 * .14, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(q.x, .45 + tileY(c), q.z); S.st.s.add(m); marks.push(m);
      if (s2 === 0) { const sp = emojiSprite(o.blocked ? '🚫' : LL[k], 2, o.blocked ? '#888' : LC[k]); sp.position.set(q.x, 2.6, q.z); S.st.s.add(sp); marks.push(sp); const ar = new TH.Mesh(new TH.ConeGeometry(.45, 1, 4), new TH.MeshBasicMaterial({ color: LC[k] })); const a = Math.atan2(q.x - n.x, q.z - n.z); ar.rotation.order = 'YXZ'; ar.rotation.set(Math.PI / 2, a, 0); ar.position.set((q.x + n.x) / 2, 1, (q.z + n.z) / 2); S.st.s.add(ar); marks.push(ar); }
      c = S.nodes[c].nx[0]; } });
  const pulse = (t) => marks.forEach((m, k) => { if (m.isSprite) m.position.y = 2.6 + Math.sin(t * 4 + k) * .25; }); S.st.upd.push(pulse);
  const mid = new TH.Vector3(n.x, 0, n.z); opts.forEach(o => { const q = S.pts[o.b]; mid.x += (q.x - n.x) * 1.2; mid.z += (q.z - n.z) * 1.2; }); S.st.look(mid, 6, 15);
  const k = await ask(`<h3>🔀 ¿Por dónde sigues?</h3><p class="small">El templo ⛩️ está a ${Math.min(...opts.map(o => o.d)) + 1} casillas por el camino más corto.</p>`, opts.map((o, k) => `<span class="fz-ab" style="--c:${LC[k]}">${LL[k]}</span> ${k === 0 ? 'Camino principal' : (o.m.sea ? '🪨 Puente de piedras' : '⤴️ Atajo')}<small>${o.m.tide && !S.tideLow ? 'cerrado: el agua está alta' : o.m.cost ? `peaje ${o.m.cost} 🎉 · ` : ''}${o.d + 1} casillas al templo</small>`), opts.map(o => o.blocked), 'fz-low');
  S.st.upd.splice(S.st.upd.indexOf(pulse), 1); marks.forEach(m => S.st.s.remove(m)); focus(i);
  const o = opts[k]; if (k > 0) p.sx.short++; if (o.m.cost) { addF(i, -o.m.cost); await banner(`🦊 Pagas el peaje de ${o.m.cost} fichas`, 900); } return o.b;
};
const walk = async (i, n, num) => {
  const p = S.pl[i];
  for (let k = n; k > 0; k--) { const nx = await choose(i, p.pos); p.hist.push(p.pos); p.pos = nx; p.sx.steps++; await hopTo(i, p.pos);
    if (num) { num.material.map = emojiSprite(String(k - 1), 1, COLS[i]).material.map; num.position.copy(p.obj.position).add(new (T().Vector3)(0, 3.4, 0)); }
    const kind = S.nodes[p.pos].k; if (kind === 'shrine') await shrineStop(i); else if (kind === 'shop' && k > 1 && human(i)) { if ((await ask('<div style="font-size:42px">🏪</div><h3>Pasas por la tienda</h3>', ['Seguir', 'Entrar'])) === 1) await shopStop(i); } }
};
const useItem = async (i) => {
  const p = S.pl[i], IT = G.FZ_ITEMS; if (!p.items.length) return 1;
  let k;
  if (human(i)) { const r = await ask(`<h3>🎒 ¿Usas un artículo?</h3>`, ['No, solo el dado'].concat(p.items.map(k2 => `${IT[k2].e} ${IT[k2].n}<small>${IT[k2].d}</small>`))); if (!r) return 1; k = p.items.splice(r - 1, 1)[0]; }
  else { const d = distTo(p.pos, S.shrineAt); k = p.items.includes('sello') && p.f >= sello() ? 'sello' : p.items.includes('dado3') ? 'dado3' : p.items.includes('dado2') && d > 4 ? 'dado2' : p.items.includes('cambio') && Math.random() < .5 ? 'cambio' : null; if (!k) return 1; p.items.splice(p.items.indexOf(k), 1); await banner(`${esc(p.name)} usa <b>${IT[k].e} ${IT[k].n}</b>`, 1100); }
  hud(); p.sx.items++;
  if (k === 'dado2') return 2; if (k === 'dado3') return 3;
  if (k === 'azar') { await teleport(i, ri(S.nodes.length)); return 1; }
  if (k === 'cambio') { const os = S.pl.map((q, j) => j).filter(j => j !== i), v = os[ri(os.length)]; await banner(`🔁 ¡Cambias de lugar con ${esc(S.pl[v].name)}!`, 1000); const a = p.pos; p.pos = S.pl[v].pos; S.pl[v].pos = a; p.hist = []; S.pl[v].hist = []; placeAll(); S.st.burst(p.obj.position.clone().setY(1), ['#3dd6ff', '#fff'], 30, { spd: 4 }); focus(i); await sleep(600); return 1; }
  if (k === 'sello') { await teleport(i, S.shrineAt); await shrineStop(i); return 1; }
  return 1;
};
const turnOf = async (i) => {
  S.cur = i; hud(); const p = S.pl[i]; focus(i);
  await banner(`<span class="dot" style="background:${COLS[i]}"></span> Turno de <b>${esc(p.name)}</b>`, 1000);
  const nd = await useItem(i); if (!S) return;
  const { n, num } = await rollDice(i, nd);
  await walk(i, n, num); S.st.s.remove(num); placeAll();
  const t = S.nodes[p.pos].k; await sleep(250);
  const F5 = S.fin5 || {}; if (t === 'blue' || t === 'jct' || t === 'start') { p.sx.blue++; addF(i, F5.blue ? 6 : 3); act(p.obj, Math.random() < .5 ? 'cheer' : 'jump', 1.6); } else if (t === 'red') { p.sx.bad++; addF(i, F5.red ? -1 : -3); p.obj.userData.amp = 1.8; act(p.obj, 'fall'); setTimeout(() => p.obj.userData.amp = 1, 1500); }
  else if (t === 'evt') { p.sx.evt++; await eventSpace(i); } else if (t === 'shop') await shopStop(i);
  else if (t === 'item') { const ks = Object.keys(G.FZ_ITEMS).filter(k => k !== 'sello'), k = ks[ri(ks.length)]; await banner(`🎁 <b>${G.FZ_ITEMS[k].e} ${G.FZ_ITEMS[k].n}</b>`, 1100); if (p.items.length < 3) p.items.push(k); else addF(i, 3); hud(); }
  else if (t === 'rev') { p.sx.bad++; const back = Math.min(3, p.hist.length); await banner(`🌀 <b>¡Remolino!</b><small>Retrocedes ${back} casillas</small>`, 1200, 'bad'); for (let k = 0; k < back; k++) { p.pos = p.hist.pop(); await hopTo(i, p.pos); } placeAll(); }
  else if (t === 'fox') { p.sx.bad++; await banner('🦊 <b>¡El zorro travieso!</b><small>Se lleva 5 fichas… o un artículo</small>', 1400, 'bad'); if (p.items.length && Math.random() < .5) { p.items.splice(ri(p.items.length), 1); hud(); } else addF(i, -5); }
  await sleep(500);
};
// recta final (últimas 5 rondas): reglas especiales y una sorpresa por ronda para remontar
const lastIdx = () => S.pl.map((p, i) => i).sort((a, b) => S.pl[a].lan - S.pl[b].lan || S.pl[a].f - S.pl[b].f)[0];
const finalStretch = async () => {
  S.fin5 = { blue: true, red: true, dbl: true, cheap: true }; sfx.fan(); S.st.confetti(S.pts[S.shrineAt].clone().setY(4), 80);
  await host([`¡Atención! Soy Tanuki otra vez… ¡empieza la <b>RECTA FINAL</b>! 🔥`, `Desde ahora las casillas azules dan el doble, las rojas casi no quitan, los minijuegos dan el doble de fichas… ¡y el sello cuesta solo 15!`, `Y en cada ronda habrá una <b>sorpresa</b>. ¡Todavía cualquiera puede ganar!`], S.pts[S.shrineAt].clone());
  const l = lastIdx(), p = S.pl[l]; focus(l, 6, 9); await banner(`🎁 Para ayudar a <b>${esc(p.name)}</b> (último lugar): <b>+15 fichas</b> y un <b>⛩️ Portal del monje</b>`, 2400); addF(l, 15); if (p.items.length >= 3) p.items.shift(); p.items.push('sello'); hud();
};
const surprise = async () => {
  const kinds = ['rain', 'shuffle', 'thief', 'dice', 'move'], k = kinds[ri(kinds.length)], l = lastIdx(); sfx.event();
  if (k === 'rain') { await banner(`🌧️ <b>¡Lluvia de fichas!</b><small>Los dos últimos lugares ganan 10 fichas</small>`, 2000); S.pl.map((p, i) => i).sort((a, b) => S.pl[a].lan - S.pl[b].lan || S.pl[a].f - S.pl[b].f).slice(0, 2).forEach(i => addF(i, 10)); }
  else if (k === 'shuffle') { await banner('🌀 <b>¡Todos cambian de lugar!</b>', 1500); const ps = S.pl.map(p => p.pos).sort(() => Math.random() - .5); S.pl.forEach((p, i) => { p.pos = ps[i]; p.hist = []; S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff'], 20, { spd: 4 }); }); placeAll(); await sleep(700); }
  else if (k === 'thief') { const r = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].f - S.pl[a].f)[0]; if (r === l) return surprise(); await banner(`🦝 <b>¡El mapache Robin!</b><small>Le quita 8 fichas a ${esc(S.pl[r].name)} y se las da a ${esc(S.pl[l].name)}</small>`, 2400); const d = -addF(r, -8); addF(l, d); }
  else if (k === 'dice') { await banner(`🎲 <b>¡Dado triple de regalo!</b><small>Para ${esc(S.pl[l].name)}</small>`, 1800); const p = S.pl[l]; if (p.items.length >= 3) p.items.shift(); p.items.push('dado3'); hud(); }
  else { await banner(`⛩️ <b>¡El templo se acerca!</b><small>${esc(S.pl[l].name)} salta 5 casillas hacia el templo</small>`, 2000); const p = S.pl[l]; for (let s2 = 0; s2 < 5 && p.pos !== S.shrineAt; s2++) { const nx = S.nodes[p.pos].nx.slice().sort((a, b) => distTo(a, S.shrineAt) - distTo(b, S.shrineAt))[0]; p.pos = nx; await hopTo(l, nx); } placeAll(); if (p.pos === S.shrineAt) await shrineStop(l); }
};
// premios sorpresa del final: 2 categorías al azar de 12, cada una da +1 sello
const AWARDS = [
  ['mini1', '🏆 Rey de los minijuegos', 'ganó más minijuegos', 1], ['steps', '👟 Gran viajero', 'recorrió más casillas', 1], ['steps', '🐢 Paseo tranquilo', 'recorrió menos casillas', -1],
  ['bad', '🍀 Mala suerte… ¡pero premio!', 'cayó más en casillas malas', 1], ['blue', '💙 Amigo del azul', 'cayó más en casillas azules', 1], ['evt', '❓ Curioso', 'cayó más en casillas sorpresa', 1],
  ['spent', '🛍️ Comprador estrella', 'gastó más en la tienda', 1], ['items', '🎒 Maestro de artículos', 'usó más artículos', 1], ['miniF', '🎮 Cazafichas', 'ganó más fichas en minijuegos', 1],
  ['short', '⤴️ Explorador de atajos', 'tomó más atajos', 1], ['lost', '💸 Generoso', 'perdió más fichas', 1], ['miniL', '🤗 Corazón valiente', 'quedó más veces último en minijuegos', 1]];
const awards = async () => {
  const pool = AWARDS.slice().sort(() => Math.random() - .5), got = [];
  for (const [key, title, why, dir] of pool) { if (got.length >= 2) break; const vals = S.pl.map(p => p.sx[key] * dir), best = Math.max(...vals); if (dir > 0 && best <= 0) continue; const ws = S.pl.map((p, i) => i).filter(i => vals[i] === best); if (ws.length > 1) continue; got.push([ws[0], title, why]); }
  music.stop(); await host([`¡Se acabaron las rondas! Antes de anunciar al ganador, Tanuki tiene <b>premios sorpresa</b> 🎁`, got.length ? `Cada premio vale <b>1 sello extra</b> ⛩️. Veamos quién se los lleva…` : `Esta vez nadie ganó un premio sorpresa… ¡quedaron muy parejos!`], S.pts[S.shrineAt].clone()); if (!got.length) return;
  for (const [i, title, why] of got) { focus(i, 6, 8); drumRoll(); await banner(`<b>${title}</b><small>${esc(S.pl[i].name)} ${why}: +1 ⛩️</small>`, 2600, 'gold'); S.pl[i].lan++; S.pl[i].prize = (S.pl[i].prize || []).concat(title); S.st.confetti(S.pl[i].obj.position.clone().setY(3), 50); sfx.fan(); hud(); await sleep(400); }
};
function drumRoll() { return drumRoll0(); }
const drumRoll0 = () => { if (!ac() || !K.noise) return; for (let k = 0; k < 22; k++) K.noise(k * .05, .05, .05 + k * .006, 300); tone(90, 1.1, .5, 'sine', .3, 50); };
// Tanuki, el anfitrión: aparece con un ¡puf! de hoja, habla y se va
const host = async (lines, at) => {
  if (!S) return; const TH = T(), st = S.st; if (!S.tanuki) S.tanuki = G.FZ_TANUKI(); const tk = S.tanuki;
  const c = (at || st.camAt).clone(); const dir = new TH.Vector3(st.camT.x - st.camAt.x, 0, st.camT.z - st.camAt.z); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize();
  const pos = c.clone().addScaledVector(dir, 2.2); pos.y = at ? at.y : 0; tk.position.copy(pos); tk.rotation.y = Math.atan2(dir.x, dir.z); tk.scale.setScalar(.01); st.s.add(tk);
  st.camAt.copy(pos).add(new TH.Vector3(0, 1.5, 0)); st.camT.copy(pos).addScaledVector(dir, 6.5).add(new TH.Vector3(0, 2.6, 0));
  const leaf = emojiSprite('🍃', 1.2); leaf.position.copy(pos).add(new TH.Vector3(0, 3.2, 0)); st.s.add(leaf);
  await st.tween(350, (k) => { leaf.position.y = pos.y + 3.2 - k * 1.2; leaf.material.rotation = k * 6; }); st.s.remove(leaf);
  st.burst(pos.clone().setY(1.2), ['#ffffff', '#c8f09a', '#ffd45a'], 40, { spd: 4, size: .7 }); tone(500, 0, .12, 'sine', .15, 900); tone(900, .08, .2, 'triangle', .08);
  await st.tween(380, (k) => tk.scale.setScalar(.01 + eBack(k) * .99));
  let talk = 0; const anim = (t) => { const H = tk.userData.head, A = tk.userData.armR, TL = tk.userData.tail; if (H) { H.rotation.z = Math.sin(t * 2) * .06; H.position.y = 2.05 + (talk > 0 ? Math.abs(Math.sin(t * 14)) * .05 : 0); } if (A) A.rotation.z = Math.sin(t * 5) * .45 + .3; if (TL) TL.rotation.y = Math.sin(t * 3) * .4; tk.position.y = Math.abs(Math.sin(t * 2.4)) * .06; };
  st.upd.push(anim);
  const box = document.createElement('div'); box.className = 'fz-host'; $('#fzov').appendChild(box);
  for (const ln of lines) { talk = 1; box.innerHTML = `<div class="fz-hb"><b>🦝 Tanuki</b><p>${ln}</p><button>▶</button></div>`; for (let k = 0; k < 4; k++) tone(rnd(380, 620), k * .09, .07, 'sine', .05);
    await new Promise(r => { const tm = setTimeout(r, Math.max(2600, ln.replace(/<[^>]+>/g, '').length * 55)); box.querySelector('button').onclick = () => { clearTimeout(tm); r(); }; box.onclick = box.querySelector('button').onclick; }); talk = 0; }
  box.remove(); await st.tween(260, (k) => tk.scale.setScalar(1 - k * .99)); st.burst(pos.clone().setY(1.2), ['#ffffff', '#c8f09a'], 24, { spd: 3, size: .5 }); st.s.remove(tk); st.upd.splice(st.upd.indexOf(anim), 1);
};
const play = async () => {
  hud(); placeAll(); focus(0, 22, 26); await sleep(400);
  const B = G.FZ_BOARDS[S.bi];
  S.pl.forEach(p => act(p.obj, 'wave', 3)); await host([`¡Hola! Soy <b>Tanuki</b>, el perro mapache de Japón, ¡y hoy soy su anfitrión de la Fiesta Kotodama!`, `Estamos en <b>${esc(B.n)}</b>, ${esc(B.city)}. Dificultad ${'★'.repeat(B.diff)}${'☆'.repeat(Math.max(0, 5 - B.diff))}${B.diff > 5 ? ' ¡Nivel secreto!' : '.'} ${esc(B.d)}`,
    `En tu turno, <b>salta y golpea el dado</b>. Las casillas azules dan fichas 🎉 y las rojas quitan. El camino da vueltas: ¡puedes pasar por el templo muchas veces!`,
    `Llega al templo ⛩️ y el monje sellará tu libro por ${sello()} fichas. <b>Gana quien tenga más sellos.</b>`, `Al final de cada ronda jugamos un minijuego. ¿Listos? ¡Que empiece la fiesta!`], S.pts[S.startAt].clone());
  for (S.round = 1; S.round <= S.rounds && S; S.round++) {
    if (B.tide) { S.tideLow = S.round % 2 === 0; G.FZ_TIDE(S, S.tideLow); placeAll(); }
    hud(); await banner(`Ronda <b>${S.round}</b> de ${S.rounds}${S.round === S.rounds ? '<small>¡Última ronda!</small>' : ''}${B.tide ? `<small>${B.tide[S.tideLow ? 0 : 1]}</small>` : ''}`, 1500);
    if (S.round === Math.max(2, S.rounds - 4)) await finalStretch(); else if (S.fin5) await surprise();
    for (let i = 0; i < S.pl.length && S; i++) await turnOf(i);
    if (!S) return; await miniRound();
  }
  if (S) await awards();
  if (S) await final();
};

// ---------- minijuegos ----------
const MINI = G.FZ_MINI = G.FZ_MINI || {};
const miniRound = async () => {
  if (!S.bag || !S.bag.length) { S.bag = Object.keys(MINI).filter(k => k !== S.lastMini).sort(() => Math.random() - .5); } const k = S.forceMini || S.bag.pop(), M = MINI[k]; S.lastMini = k;
  const o = ovl(`<div class="modal center fz-mi"><small>MINIJUEGO</small><h2>${M.e} ${M.n}</h2><p>${M.d}</p><div class="fz-ctl">${S.pl.map((p, i) => `<div style="--c:${COLS[i]}"><img src="${img(p.c)}" alt=""><b>${esc(p.name)}</b><small>${p.kind === 'human' ? M.how(i, S.pl) : '🤖 Compu'}</small></div>`).join('')}</div><button class="btn wide" id="go">¡A jugar!</button></div>`);
  sfx.event(); await new Promise(r => $('#go', o).onclick = r); o.remove();
  S.st.orbOn = false; $('#fzrc').hidden = true; const order = await M.run(S); S.st.orbOn = true; const pts = [10, 6, 3, 1];
  const res = ovl(`<div class="modal center fz-mi"><h2>🏁 Resultados</h2>${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${k + 1}°</em><img src="${img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>+${(pts[k] || 0) * (S.fin5 && S.fin5.dbl ? 2 : 1)} 🎉</span></div>`).join('')}<button class="btn wide" id="ok">Seguir</button></div>`);
  sfx.fan(); const mul = S.fin5 && S.fin5.dbl ? 2 : 1; order.forEach((i, k) => { const g = (pts[k] || 0) * mul; S.pl[i].f += g; S.pl[i].sx.miniF += g; if (k === 0) { S.pl[i].sx.mini1++; act(S.pl[i].obj, 'jump', 2.4); } if (k === order.length - 1) S.pl[i].sx.miniL++; }); hud();
  await new Promise(r => $('#ok', res).onclick = r); res.remove();
  S.st.render2 = null; S.st.setScene(S.board); focus(0, 18, 22);
};
// controles en pantalla para varios jugadores en un mismo aparato
const CORNERS = (n) => [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']].slice(0, n);
const pads = (players, kind, onInput) => {
  const box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human'); const cs = CORNERS(hs.length);
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad ${kind} ${x} ${y}`; el.style.setProperty('--c', COLS[i]);
    el.innerHTML = kind === 'stick' ? `<div class="knob"><img src="${img(players[i].c)}" alt=""></div>` : `<b>¡TOCA!</b><img src="${img(players[i].c)}" alt="">`; box.appendChild(el);
    if (kind === 'stick') { let id = null, c0 = null; const R = 46; const knob = $('.knob', el);
      el.addEventListener('pointerdown', (e) => { id = e.pointerId; el.setPointerCapture(id); const r = el.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); });
      const mv = (e) => { if (e.pointerId !== id) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; onInput(i, dx / R, dy / R); };
      el.addEventListener('pointermove', mv); const up = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; onInput(i, 0, 0); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    } else el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); onInput(i); });
  });
  // teclado para pruebas en computadora: flechas = jugador 1, WASD = jugador 2; espacio/enter = tocar
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (kind === 'tap' && e.type === 'keydown' && !e.repeat) { if (e.key === ' ' && hs[0] != null) onInput(hs[0]); if (e.key === 'Enter' && hs[1] != null) onInput(hs[1]); } if (kind === 'stick') { const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); if (hs[0] != null) onInput(hs[0], ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); if (hs[1] != null) onInput(hs[1], ax('a', 'd'), ax('w', 's')); } };
  addEventListener('keydown', kd); addEventListener('keyup', kd);
  $('#fzov').appendChild(box); return () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); };
};
const countdown = async () => { for (const t of ['3', '2', '1']) { sfx.beep(); await banner(`<b class="big">${t}</b>`, 520, 'cd'); } sfx.go(); banner('<b class="big">¡YA!</b>', 600, 'cd'); };

// 1) Plataforma giratoria: todos sobre una pelota, gana el último que quede arriba
MINI.bola = { n: 'Bola Loca', e: '🔵', d: 'Todos van montados en una pelota sobre una plataforma que gira y se encoge. ¡Empuja a los demás y sé el último arriba!', how: () => '🕹️ Mueve tu palanca',
  run: async (S0) => {
    const TH = T(), st = S0.st, sc = st.newScene('#ff9ad5', '#ffd6ec', '#fff6e0'); st.setScene(sc);
    const plat = new TH.Group(); sc.add(plat); let R = 7.5;
    const disc = new TH.Mesh(new TH.CylinderGeometry(1, 1, .6, 64), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); disc.scale.set(R, 1, R); disc.position.y = -.3; disc.receiveShadow = true; plat.add(disc);
    const rings = new TH.Group(); plat.add(rings); for (let k = 0; k < 8; k++) { const w = new TH.Mesh(new TH.CylinderGeometry(1, 1, .62, 32, 1, false, k / 8 * Math.PI * 2, Math.PI / 8), new TH.MeshStandardMaterial({ color: k % 2 ? 0xff4d6d : 0x3d8bff, roughness: .4 })); w.position.y = -.29; rings.add(w); }
    const lava = new TH.Mesh(new TH.CircleGeometry(80, 48), new TH.MeshStandardMaterial({ color: 0x5a2db8, emissive: 0x2a0a6a, roughness: .2 })); lava.rotation.x = -Math.PI / 2; lava.position.y = -8; sc.add(lava);
    for (let k = 0; k < 40; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: COLS[k % 4], transparent: true, opacity: .5, depthWrite: false })); s.position.set(rnd(-40, 40), rnd(-7, 10), rnd(-40, -5)); s.scale.setScalar(rnd(.5, 2)); sc.add(s); }
    const P = []; const ballM = (c) => new TH.MeshStandardMaterial({ color: c, roughness: .15, metalness: .1, transparent: true, opacity: .85 });
    for (let i = 0; i < S0.pl.length; i++) { const a = i / S0.pl.length * Math.PI * 2 + .4, g = new TH.Group(); const ball = new TH.Mesh(new TH.SphereGeometry(.75, 32, 24), ballM(COLS[i])); ball.castShadow = true; g.add(ball);
      const stripe = new TH.Mesh(new TH.TorusGeometry(.76, .06, 8, 32), new TH.MeshStandardMaterial({ color: 0xffffff })); ball.add(stripe);
      const mon = await makeMon(S0.pl[i].c, 1.3); mon.position.y = .7; g.add(mon); g.position.set(Math.cos(a) * 4, .75, Math.sin(a) * 4); sc.add(g);
      P.push({ g, ball, mon, v: new TH.Vector3(), in: [0, 0], alive: true, y: .75, vy: 0, cpu: S0.pl[i].kind !== 'human', t: rnd(0, 5) }); }
    st.look(new TH.Vector3(0, 0, 0), 11.5, 10.5);
    const done = []; const off = pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; });
    await countdown(); let w = .25, t = 0, end = false, last = performance.now();
    await new Promise((resolve) => {
      const f = (tt, dt) => { if (end) return; t += dt; w = Math.min(1.25, .25 + t * .03); R = Math.max(3.4, 7.5 - Math.max(0, t - 6) * .09); disc.scale.set(R, 1, R); rings.scale.set(R, 1, R); plat.rotation.y += w * dt;
        P.forEach((p, i) => { if (!p.alive) { p.vy -= 20 * dt; p.y += p.vy * dt; p.g.position.y = p.y; return; }
          if (p.cpu) { const tgt = P.map((q, k) => k).filter(k => k !== i && P[k].alive).sort((a, b) => P[a].g.position.distanceTo(p.g.position) - P[b].g.position.distanceTo(p.g.position))[0]; const pos = p.g.position, r = Math.hypot(pos.x, pos.z);
            let dx = -pos.x / (r || 1) * (r > R * .55 ? 1 : .2), dz = -pos.z / (r || 1) * (r > R * .55 ? 1 : .2); if (tgt != null && r < R * .7) { const q = P[tgt].g.position; dx += (q.x - pos.x) * .3; dz += (q.z - pos.z) * .3; } dx += Math.sin(tt * 2 + p.t) * .3; dz += Math.cos(tt * 1.7 + p.t) * .3; const l = Math.hypot(dx, dz) || 1; p.in = [dx / l * .85, dz / l * .85]; }
          const cx = st.cam.position.x, cz = st.cam.position.z, fl = Math.hypot(cx, cz) || 1, fx = -cx / fl, fz = -cz / fl; // relativo a la cámara: arriba = hacia adelante
          const ax = (p.in[0] * -fz + -p.in[1] * fx) * 14, az = (p.in[0] * fx + -p.in[1] * fz) * 14;
          p.v.x += ax * dt; p.v.z += az * dt; p.v.multiplyScalar(Math.pow(.35, dt));
          const pos = p.g.position, px = pos.x, pz = pos.z; const c = Math.cos(w * dt * .8), s2 = Math.sin(w * dt * .8); pos.x = px * c + pz * s2; pos.z = -px * s2 + pz * c; // la plataforma te arrastra
          pos.x += p.v.x * dt; pos.z += p.v.z * dt; p.ball.rotation.x += p.v.z * dt / .75; p.ball.rotation.z -= p.v.x * dt / .75;
          if (Math.hypot(p.v.x, p.v.z) > .3) p.mon.rotation.y = Math.atan2(p.v.x, p.v.z); p.mon.userData.lean = -Math.min(.3, Math.hypot(p.v.x, p.v.z) * .05);
          if (Math.hypot(pos.x, pos.z) > R + .3) { p.alive = false; p.vy = 2; done.push(i); sfx.fall(); st.burst(pos.clone(), [COLS[i], '#fff'], 20, { spd: 4 }); } });
        for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a], B = P[b]; if (!A.alive || !B.alive) continue; const d = A.g.position.clone().sub(B.g.position); d.y = 0; const l = d.length();
          if (l < 1.5 && l > 0) { d.divideScalar(l); const rv = A.v.clone().sub(B.v).dot(d); if (rv < 0) { const j = -rv * 1.6; A.v.addScaledVector(d, j * .5 + 1.2); B.v.addScaledVector(d, -j * .5 - 1.2); sfx.bump(); A.mon.userData.hitK = B.mon.userData.hitK = .8; st.burst(A.g.position.clone().addScaledVector(d, -.75).setY(1), '#fff', 10, { spd: 3, size: .3, life: 300 }); }
            const push = (1.5 - l) / 2; A.g.position.addScaledVector(d, push); B.g.position.addScaledVector(d, -push); } }
        const alive = P.map((p, i) => i).filter(i => P[i].alive);
        if (alive.length <= 1 || t > 50) { end = true; const rest = alive.sort((a, b) => Math.hypot(P[a].g.position.x, P[a].g.position.z) - Math.hypot(P[b].g.position.x, P[b].g.position.z)); setTimeout(() => resolve(rest.concat(done.slice().reverse())), 1600); if (alive.length) { st.confetti(P[alive[0]].g.position.clone().setY(2), 70); sfx.fan(); } } };
      st.upd.push(f); S0.miniF = f; }).then(r => { S0.order = r; });
    off(); st.upd.splice(st.upd.indexOf(S0.miniF), 1); return S0.order;
  } };

// 2) Carrera de carritos: cada quien en su carril, toca rápido para acelerar y salta en las rampas
MINI.carritos = { n: 'Carrera de Carritos', e: '🏎️', d: 'Cada quien en su carril. ¡Toca tu botón muy rápido para acelerar! Si llegas rápido a una rampa vuelas; si vas lento, frenas.', how: () => '👆 Toca tu botón rápido',
  run: async (S0) => {
    const TH = T(), st = S0.st, sc = st.newScene('#4aa8ff', '#cfeeff', '#fff1cc'); st.setScene(sc); const L = 140, n = S0.pl.length, LW = 2.6;
    const ground = new TH.Mesh(new TH.PlaneGeometry(200, 400), new TH.MeshStandardMaterial({ color: 0x77cc55, roughness: .9 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.02, -L / 2); ground.receiveShadow = true; sc.add(ground);
    const road = new TH.Mesh(new TH.PlaneGeometry(n * LW + 1.2, L + 30), new TH.MeshStandardMaterial({ map: canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#5b5f6b'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b707c'; for (let k = 0; k < 200; k++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }), roughness: .8 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -L / 2 + 5); road.receiveShadow = true; sc.add(road);
    const laneX = (i) => (i - (n - 1) / 2) * LW;
    for (let i = 0; i <= n; i++) for (let z = 10; z > -L - 10; z -= 4) { const m = new TH.Mesh(new TH.PlaneGeometry(.12, 2), new TH.MeshBasicMaterial({ color: i === 0 || i === n ? 0xffffff : 0xffe27a })); m.rotation.x = -Math.PI / 2; m.position.set(laneX(i) - LW / 2, .01, z); sc.add(m); }
    const fin = new TH.Mesh(new TH.PlaneGeometry(n * LW, 1.6), new TH.MeshBasicMaterial({ map: canvasTex(128, 16, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } }) })); fin.rotation.x = -Math.PI / 2; fin.position.set(0, .02, -L); sc.add(fin);
    const arch = new TH.Group(); [-1, 1].forEach(sx => { const c = new TH.Mesh(new TH.CylinderGeometry(.25, .25, 5, 12), new TH.MeshStandardMaterial({ color: 0xff4d6d })); c.position.set(sx * (n * LW / 2 + .6), 2.5, -L); arch.add(c); }); const ab = new TH.Mesh(new TH.BoxGeometry(n * LW + 1.8, .9, .4), new TH.MeshStandardMaterial({ map: canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#ffc21a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a3b00'; g.font = 'bold 44px system-ui'; g.textAlign = 'center'; g.fillText('META 🏁', w / 2, 48); }) })); ab.position.set(0, 5, -L); arch.add(ab); sc.add(arch);
    // rampas y charcos de lodo (iguales para todos)
    const ramps = [35, 72, 108], muds = [52, 90, 125];
    ramps.forEach(z => { for (let i = 0; i < n; i++) { const r = new TH.Mesh(new TH.BoxGeometry(LW * .8, .6, 2.4), new TH.MeshStandardMaterial({ color: 0xffa21a, roughness: .5 })); r.position.set(laneX(i), .1, -z); r.rotation.x = .22; r.castShadow = r.receiveShadow = true; sc.add(r); } });
    muds.forEach(z => { for (let i = 0; i < n; i++) { const m = new TH.Mesh(new TH.CircleGeometry(.9, 20), new TH.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.scale.x = 1.2; m.position.set(laneX(i), .015, -z); sc.add(m); } });
    for (let k = 0; k < 60; k++) { const side = k % 2 ? 1 : -1, z = -rnd(-10, L + 20), x = side * (n * LW / 2 + rnd(3, 25)); const g = new TH.Group(); const tr = new TH.Mesh(new TH.CylinderGeometry(.2, .3, 1.6, 8), new TH.MeshStandardMaterial({ color: 0x8a5a2b })); tr.position.y = .8; g.add(tr); const lf = new TH.Mesh(new TH.ConeGeometry(1.2, 2.6, 8), new TH.MeshStandardMaterial({ color: [0x2e9a5a, 0x3fae4a, 0x58c35a][k % 3], flatShading: true })); lf.position.y = 2.6; g.add(lf); g.traverse(o => o.castShadow = true); g.position.set(x, 0, z); sc.add(g); }
    for (let k = 0; k < 30; k++) { const f = emojiSprite(['🎈', '🚩', '⭐', '🎉'][k % 4], 1.1); f.position.set((k % 2 ? 1 : -1) * (n * LW / 2 + 1.5), 1.6, -k * 5); sc.add(f); }
    const P = [];
    for (let i = 0; i < n; i++) { const g = new TH.Group(); const body = new TH.Mesh(new TH.BoxGeometry(1.5, .5, 2.2), new TH.MeshStandardMaterial({ color: COLS[i], roughness: .3, metalness: .2 })); body.position.y = .55; body.castShadow = true; g.add(body);
      const nose = new TH.Mesh(new TH.SphereGeometry(.55, 16, 12), body.material); nose.scale.set(1.3, .6, .9); nose.position.set(0, .55, -1.05); g.add(nose);
      const wheels = []; [[-.8, -.7], [.8, -.7], [-.8, .75], [.8, .75]].forEach(([x, z]) => { const w = new TH.Mesh(new TH.CylinderGeometry(.35, .35, .3, 16), new TH.MeshStandardMaterial({ color: 0x222222, roughness: .6 })); w.rotation.z = Math.PI / 2; w.position.set(x, .35, z); w.castShadow = true; g.add(w); wheels.push(w); });
      const mon = await makeMon(S0.pl[i].c, 1.25); mon.position.set(0, .78, .25); mon.rotation.y = Math.PI; g.add(mon); g.position.set(laneX(i), 0, 0); g.rotation.y = 0; sc.add(g);
      const flame = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff8a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); flame.position.set(0, .55, 1.3); flame.scale.setScalar(.01); g.add(flame);
      P.push({ g, mon, wheels, flame, z: 0, v: 0, y: 0, vy: 0, done: null, cpu: S0.pl[i].kind !== 'human', rate: rnd(6.2, 8.4), acc: 0 }); }
    const tap = (i) => { const p = P[i]; if (p.done != null) return; p.v = Math.min(26, p.v + 1.35); p.flame.scale.setScalar(1.4); if (Math.random() < .3) sfx.boost(); };
    st.look(new TH.Vector3(0, 0, -4), 10, 6);
    const off = pads(S0.pl, 'tap', tap); await countdown(); let t = 0, end = false; const order = [];
    await new Promise((resolve) => { const f = (tt, dt) => { if (end) return; t += dt;
      P.forEach((p, i) => { if (p.cpu && p.done == null) { p.acc += dt * p.rate * (1 + Math.sin(tt * 1.3 + i) * .15); while (p.acc > 1) { p.acc -= 1; tap(i); } }
        p.v *= Math.pow(.42, dt); if (p.done != null) p.v *= Math.pow(.2, dt);
        const z0 = p.z; p.z += p.v * dt;
        ramps.forEach(rz => { if (z0 < rz - 1 && p.z >= rz - 1 && p.y <= 0) { if (p.v > 13) { p.vy = 5 + p.v * .18; sfx.jump(); p.mon.userData.hitK = .6; } else { p.v *= .45; sfx.bump(); } } });
        muds.forEach(mz => { if (p.y <= 0 && Math.abs(p.z - mz) < .9) { p.v *= Math.pow(.15, dt); if (Math.random() < .3) st.burst(new TH.Vector3(p.g.position.x, .3, -p.z), '#6b4a2a', 2, { spd: 2, size: .3, life: 300, g: 6 }); } });
        if (p.y > 0 || p.vy > 0) { p.vy -= 16 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) { p.vy = 0; sfx.land(); st.burst(new TH.Vector3(p.g.position.x, .2, -p.z), '#fff', 8, { spd: 3, size: .4, life: 400, g: 3 }); } }
        p.g.position.set(p.g.position.x, p.y, -p.z); p.g.rotation.x = p.vy * .03; p.wheels.forEach(w => w.rotation.x -= p.v * dt / .35); p.flame.scale.multiplyScalar(Math.pow(.05, dt)); p.mon.userData.lean = Math.min(.35, p.v * .015); p.g.position.x = laneX(i) + Math.sin(tt * 18 + i) * .02 * p.v / 10;
        if (p.done == null && p.z >= L) { p.done = t; order.push(i); sfx.fan(); st.confetti(new TH.Vector3(p.g.position.x, 2, -L), 40); } });
      const lead = Math.max(...P.map(p => p.z)); st.look(new TH.Vector3(0, 0, -Math.min(L, lead) - 3), 9, 5.5);
      if (order.length === n || t > 45) { end = true; P.map((p, i) => i).filter(i => !order.includes(i)).sort((a, b) => P[b].z - P[a].z).forEach(i => order.push(i)); setTimeout(() => resolve(order), 1500); } };
      st.upd.push(f); S0.miniF = f; });
    off(); st.upd.splice(st.upd.indexOf(S0.miniF), 1); return order;
  } };

// ---------- final y premios ----------
const final = async () => {
  const order = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].lan - S.pl[a].lan || S.pl[b].f - S.pl[a].f), w = order[0];
  await host([`Y ahora… ¡el momento más esperado! El ganador de la Fiesta Kotodama es…`], S.pl[w].obj.position.clone()); drumRoll(); await sleep(1300);
  focus(w, 6, 9); act(S.pl[w].obj, 'dance', 60); order.slice(1).forEach(j => act(S.pl[j].obj, 'wave', 4)); S.st.confetti(S.pl[w].obj.position.clone().setY(3), 140); sfx.fan(); music.stop();
  const lines = [];
  for (const [k, i] of order.entries()) { const p = S.pl[i]; if (p.kind !== 'human' || !p.pid) continue; const P = K.state.profiles[p.pid]; if (!P) continue;
    const fz = K.fichaGain ? K.fichaGain(P, Math.min(200, p.f + (k === 0 ? 30 : 10))) : 0; const ess = G.reward ? G.reward(P, k === 0 ? 'win' : 'lose') : 0; let st = null;
    const F = K.fichas(P); let unl = false; if (k === 0 || p.lan > 0) { const c0 = F.cleared || 0; if (S.bi + 1 > c0) { F.cleared = S.bi + 1; unl = S.bi + 1 < G.FZ_BOARDS.length; } }
    if (k === 0) { F.wins = (F.wins || 0) + 1; const B = G.FZ_BOARDS[S.bi]; st = { k: B.kanji.slice(0, 2), t: `Campeón: ${B.n} #${F.wins}`, d: `Ganó la Fiesta Kotodama en ${B.n} (${B.city}) con ${p.lan} sellos`, kind: 'fiesta', temple: B.id, date: K.today(), special: true }; P.stamps = P.stamps || []; P.stamps.push(st); }
    if (unl) lines.unl = (lines.unl || []).concat(p.name);
    K.save(P.id); lines.push({ p, fz, ess, st }); }
  const o = ovl(`<div class="modal center fz-end"><div style="font-size:60px">🏆</div><h2>¡${esc(S.pl[w].name)} gana la Fiesta!</h2>
    ${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${k + 1}°</em><img src="${img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>⛩️ ${S.pl[i].lan} · 🎉 ${S.pl[i].f}${(S.pl[i].prize || []).map(t => ' · ' + t.split(' ')[0]).join('')}</span></div>`).join('')}
    ${lines.length ? `<div class="card" style="text-align:left;margin-top:8px">${lines.map(l => `<div>• <b>${esc(l.p.name)}</b>: +${l.fz} fichas de fiesta${l.ess ? ` · +${l.ess} ✨ Esencia` : ''}${l.st ? ' · 🎴 ¡goshuin de campeón!' : ''}</div>`).join('')}</div>` : ''}
    ${lines.unl && S.bi + 1 < G.FZ_BOARDS.length ? `<div class="fz-unl">${G.FZ_BOARDS[S.bi + 1].diff === 6 ? `🦁✨ ¡NIVEL SECRETO desbloqueado para ${esc(lines.unl.join(', '))}: <b>${esc(G.FZ_BOARDS[S.bi + 1].n)}</b>, el gran león en la cima!` : `🔓 ¡Nuevo tablero para ${esc(lines.unl.join(', '))}: <b>${esc(G.FZ_BOARDS[S.bi + 1].n)}</b>!`}</div>` : ''}
    <button class="btn wide" id="ok">Terminar</button></div>`);
  await new Promise(r => $('#ok', o).onclick = r); o.remove();
  const gs = lines.filter(l => l.st); const next = () => { const l = gs.shift(); if (l && K.showGoshuin) K.showGoshuin(l.st, true, next); else leave(); }; next();
};
const leave = () => { if (!S) return; music.stop(); try { S.st.dispose(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#fzov'); if (o) o.remove(); K._tab && K._tab('arena'); };

const open = async (players, rounds, bi = 0) => {
  document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
  const ov = document.createElement('div'); ov.id = 'fzov'; ov.className = 'fz';
  ov.innerHTML = `<div class="fz-stage" id="fzst"></div><div class="fz-top"><button class="pz-x" id="fzx">✕</button><b id="fzround"></b><button class="pz-x" id="fzm">🎵</button></div><button class="fz-rc" id="fzrc" hidden>🎯 Centrar</button><div class="fz-hud" id="fzhud"></div>`;
  document.body.appendChild(ov);
  let st; try { st = new Stage($('#fzst')); } catch (e) { ov.remove(); document.body.classList.remove('pz-on'); K.toast('Este aparato no puede mostrar 3D'); return; }
  S = { st, bi, pl: players.map((p, i) => Object.assign({ pos: 0, f: 10, lan: 0, items: [], hist: [], sx: { mini1: 0, miniL: 0, miniF: 0, steps: 0, bad: 0, blue: 0, evt: 0, spent: 0, items: 0, short: 0, lost: 0, shrine: 0 } }, p)), rounds, round: 1, cur: 0, seed: ri(10) }; S.board = st.s; buildBoard(st, S); S.pl.forEach(p => p.pos = S.startAt);
  for (const [i, p] of S.pl.entries()) { p.obj = await makeMon(p.c, 1.4); p.obj.rotation.y = 0; st.s.add(p.obj); const ring = new (T().Mesh)(new (T().RingGeometry)(.45, .6, 32), new (T().MeshBasicMaterial)({ color: COLS[i], transparent: true, opacity: .9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; p.obj.add(ring); }
  $('#fzx').onclick = () => { if (window.confirm('¿Salir de la fiesta? Se pierde esta partida.')) leave(); };
  st.orbOn = true; st.onOrbit = () => { $('#fzrc').hidden = false; }; $('#fzrc').onclick = () => { st.orb = { yaw: 0, zoom: 1, tilt: 1 }; if (st._last) st.look(...st._last); $('#fzrc').hidden = true; };
  $('#fzm').onclick = (e) => { if (music.on) { music.stop(); e.target.textContent = '🔇'; } else { music.start(); e.target.textContent = '🎵'; } };
  music.start(); play().catch(e => { console.error(e); });
};

// ---------- menú: elegir jugadores y criaturas ----------
G.fiestaMenu = (P) => {
  const A = AR(), profs = K.order().map(id => K.state.profiles[id]).filter(Q => Q && Q.arena && Object.keys((Q.arena || {}).coll || {}).length);
  const pool = []; profs.forEach(Q => Object.values(Q.arena.coll).forEach(c => pool.push(c)));
  const slots = [{ kind: 'human', pid: P.id }, { kind: 'cpu' }, { kind: 'cpu' }, { kind: 'cpu' }]; let rounds = 6; const chosen = {}; const F0 = K.fichas ? K.fichas(P) : {}; let bi = Math.min(F0.cleared || 0, G.FZ_BOARDS.length - 1);
  const myC = (Q) => { const u = chosen[Q.id] || (Q.arena.team || [])[0] || Object.keys(Q.arena.coll)[0]; if (String(u).startsWith('pj:')) { const k = u.slice(3); return { pj: k, nick: PJ[k] }; } return Q.arena.coll[u]; };
  const F = K.fichas ? K.fichas(P) : { f: 0 };
  const draw = () => {
    const ov = ovl(`<div class="modal fz-menu"><h3>🎉 Fiesta Kotodama</h3><p class="muted small">Tablero de fiesta con tus criaturas. Junta fichas 🎉, llega al templo ⛩️ para que el monje selle tu libro y gana minijuegos. El ganador recibe un goshuin.</p>
      <div class="fz-fichas">🎉 Tienes <b>${F.f}</b> fichas de fiesta <button class="btn sm" id="xch" ${F.f < 10 ? 'disabled' : ''}>Cambiar 10 → ${10 * K.FICHA_ESS} ✨</button></div>
      <h4>Tablero</h4><div class="fz-boards">${G.FZ_BOARDS.map((B, k) => { const lock = k > (F0.cleared || 0); const sec = B.diff === 6; if (sec && lock) return `<button class="fz-bd lock sec" disabled style="--a:#b8860b"><b>❓</b><span>Nivel secreto</span><small>Gana el templo 5</small></button>`; return `<button class="fz-bd ${k === bi ? 'on' : ''} ${lock ? 'lock' : ''} ${sec ? 'sec' : ''}" data-b="${k}" ${lock ? 'disabled' : ''} style="--a:#${B.accent.toString(16).padStart(6, '0')}"><b>${lock ? '🔒' : sec ? '🦁' : B.kanji}</b><span>${sec ? '✨ ' : ''}${esc(B.n)}</span><small>${esc(B.city)} · ${'★'.repeat(B.diff)}</small></button>`; }).join('')}</div>
      <p class="small fz-bdd">${esc(G.FZ_BOARDS[bi].d)}<br>${G.FZ_BOARDS[bi].rules.map(r => '• ' + esc(r)).join('<br>')}</p>
      <h4>Jugadores</h4><div class="fz-slots">${slots.map((s, i) => { const Q = s.kind === 'human' ? K.state.profiles[s.pid] : null; const c = Q ? myC(Q) : null;
        return `<div class="fz-slot" style="--c:${COLS[i]}"><select data-sl="${i}">${i > 0 ? `<option value="off" ${s.kind === 'off' ? 'selected' : ''}>— Nadie —</option>` : ''}<option value="cpu" ${s.kind === 'cpu' ? 'selected' : ''}>🤖 Compu</option>${profs.map(Q2 => `<option value="${Q2.id}" ${s.pid === Q2.id ? 'selected' : ''}>${esc(Q2.name)}</option>`).join('')}</select>
        ${c ? `<button class="fz-mon" data-mc="${s.pid}"><img src="${img(c)}" alt=""><small>${esc(c.nick || A.sp(c.sp).forms[c.f])} ▾</small></button>` : s.kind === 'cpu' ? '<span class="fz-mon cpu">🤖</span>' : ''}</div>`; }).join('')}</div>
      <h4>Rondas</h4><div class="row" style="gap:8px">${[4, 6, 10].map(r => `<button class="btn sm ${rounds === r ? '' : 'ghost'}" data-r="${r}">${r} rondas${r === 4 ? ' · rápida' : r === 10 ? ' · larga' : ''}</button>`).join('')}</div>
      <p class="small muted">En un solo aparato: cada quien toca su dado en su turno, y en los minijuegos cada jugador tiene su control en una esquina de la pantalla.</p>
      <div class="grid2"><button class="btn ghost" id="bk">Volver</button><button class="btn" id="go">¡Empezar fiesta!</button></div></div>`);
    $('#bk', ov).onclick = () => { ov.remove(); G.menu && G.menu(P); };
    $('#xch', ov).onclick = () => { if (F.f < 10) return; F.f -= 10; K.essGain(P, 10 * K.FICHA_ESS); K.save(P.id); sfx.coin(3); K.toast(`+${10 * K.FICHA_ESS} ✨ Esencia`); ov.remove(); draw(); };
    $$('[data-b]', ov).forEach(b => b.onclick = () => { bi = +b.dataset.b; ov.remove(); draw(); });
    $$('[data-r]', ov).forEach(b => b.onclick = () => { rounds = +b.dataset.r; ov.remove(); draw(); });
    $$('[data-sl]', ov).forEach(sel => sel.onchange = () => { const i = +sel.dataset.sl, v = sel.value; if (v === 'off') slots[i] = { kind: 'off' }; else if (v === 'cpu') slots[i] = { kind: 'cpu' }; else { if (slots.some((s, k) => k !== i && s.pid === v)) { K.toast('Esa persona ya está en otro lugar'); } else slots[i] = { kind: 'human', pid: v }; } ov.remove(); draw(); });
    $$('[data-mc]', ov).forEach(b => b.onclick = () => { const Q = K.state.profiles[b.dataset.mc]; const o2 = ovl(`<div class="modal fz-pick"><h3>${esc(Q.name)}: elige personaje</h3><h4>⛩️ Personajes de la fiesta</h4><div class="fz-grid">${PJ_READY.map(k => `<button data-u="pj:${k}"><img src="${pjImg(k)}" alt=""><small>${esc(PJ[k])}</small></button>`).join('')}</div><h4>🐾 Tus criaturas</h4><div class="fz-grid">${Object.entries(Q.arena.coll).map(([u, c]) => `<button data-u="${u}"><img src="${A.img(c)}" alt=""><small>${esc(c.nick || A.sp(c.sp).forms[c.f])}</small></button>`).join('')}</div></div>`);
      $$('[data-u]', o2).forEach(x => x.onclick = () => { chosen[Q.id] = x.dataset.u; o2.remove(); ov.remove(); draw(); }); });
    $('#go', ov).onclick = () => { const pl = []; slots.forEach((s, i) => { if (s.kind === 'off') return; if (s.kind === 'human') { const Q = K.state.profiles[s.pid]; pl.push({ kind: 'human', pid: Q.id, name: Q.name, c: myC(Q) }); } else { const taken = pl.map(x => x.c && x.c.pj), free = PJ_READY.filter(k => !taken.includes(k)); const c = free.length && Math.random() < .75 ? (k => ({ pj: k, nick: PJ[k] }))(free[ri(free.length)]) : pool.length ? JSON.parse(JSON.stringify(pool[ri(pool.length)])) : { sp: 'puri', f: 0, lv: 5 }; pl.push({ kind: 'cpu', name: 'Compu ' + CNAME[i], c }); } });
      if (pl.length < 2) { K.toast('Se necesitan al menos 2 jugadores'); return; } ov.remove(); open(pl, rounds, bi); };
  };
  if (!profs.length) { K.toast('Primero consigue una criatura en la Arena'); return; }
  draw();
};
G.FZK = { T, AR, $, $$, esc, sleep, rnd, ri, ease, eOut, eBack, COLS, ovl, tone, sfx, ac, makeMon, canvasTex, emojiSprite, glowTex, pads, countdown, banner, human: (i) => S.pl[i].kind === 'human' };
G._fz = () => S; G._fzSeal = (i) => sealCine(i); G._fzOpen = open; G._fzMini = MINI;
})();
