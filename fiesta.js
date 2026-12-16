// Kotodama: Fiesta Kotodama — tablero de fiesta en 3D con tus criaturas, linternas, fichas y minijuegos (diseño original)
(function () {
const G = K.games = K.games || {}; const AR = () => window.ARENA; const T = () => window.THREE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, eOut = (t) => 1 - Math.pow(1 - t, 3), eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const COLS = ['#ff4d6d', '#3d8bff', '#ffc21a', '#3cc47c'], CNAME = ['Rojo', 'Azul', 'Amarillo', 'Verde'];
const LANTERN = 20; // fichas que cuesta una linterna
const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };

// ---------- sonido ----------
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const tone = (f, t0, d, ty = 'sine', v = .12, f2) => { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); };
const sfx = {
  hop: () => { const p = rnd(.9, 1.15); tone(320 * p, 0, .14, 'sine', .14, 640 * p); },
  land: () => { tone(120, 0, .12, 'sine', .2, 60); K.noise && ac() && K.noise(0, .08, .15, 500); },
  coin: (n = 1) => { for (let k = 0; k < Math.min(6, n); k++) { tone(988, k * .07, .08, 'square', .05); tone(1319, k * .07 + .05, .12, 'square', .05); } },
  lose: () => { tone(400, 0, .25, 'triangle', .1, 200); tone(300, .2, .35, 'triangle', .1, 140); },
  roll: () => { for (let k = 0; k < 8; k++) tone(rnd(500, 900), k * .05, .04, 'square', .03); },
  hit: () => { tone(660, 0, .1, 'square', .08); tone(990, .05, .25, 'square', .07); },
  event: () => { [0, 3, 7, 10].forEach((s, k) => tone(440 * Math.pow(2, s / 12), k * .08, .2, 'triangle', .08)); },
  fan: () => { [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => tone(523 * Math.pow(2, s / 12), k * .09, .35, 'triangle', .09)); },
  go: () => { tone(880, 0, .5, 'square', .08); tone(1320, 0, .5, 'square', .05); },
  beep: () => tone(660, 0, .15, 'square', .07),
  bump: () => { tone(180, 0, .12, 'sine', .25, 90); K.noise && ac() && K.noise(0, .1, .2, 900); },
  fall: () => tone(700, 0, .9, 'sine', .1, 90),
  boost: () => { tone(300, 0, .12, 'sawtooth', .04, 700); },
  jump: () => tone(300, 0, .35, 'square', .06, 1100)
};
// música alegre sencilla (se puede apagar)
const music = { on: false, t: null, step: 0,
  start() { if (this.on) return; this.on = true; const bpm = 128, sp = 60 / bpm / 2; const scale = [0, 2, 4, 7, 9, 12, 14, 16]; const prog = [0, 5, 7, 3];
    this.t = setInterval(() => { if (!ac()) return; const s = this.step++, bar = Math.floor(s / 8) % 4, root = 196 * Math.pow(2, prog[bar] / 12);
      if (s % 2 === 0) tone(root / 2, 0, sp * 1.6, 'triangle', .07); if (s % 4 === 2) tone(root, 0, sp, 'square', .025);
      if (Math.random() < .55) tone(root * 2 * Math.pow(2, scale[(s * 3 + bar) % scale.length] / 12), 0, sp * .9, 'sine', .045);
      if (s % 8 === 4) K.noise && K.noise(0, .05, .05, 4000); }, sp * 1000); },
  stop() { this.on = false; clearInterval(this.t); } };

// ---------- piezas 3D: la criatura (GLB con cuerpo flexible) o su dibujo ----------
const texCache = new Map();
const loadTex = (src) => { if (texCache.has(src)) return texCache.get(src); const p = new Promise(res => new (T().TextureLoader)().load(src, t => { t.colorSpace = 'srgb'; res(t); }, undefined, () => res(null))); texCache.set(src, p); return p; };
const makeMon = async (c, h) => {
  const TH = T(), g = new TH.Group(), A = AR();
  const glb = K.glbFor ? await K.glbFor(A.img(c)).catch(() => null) : null;
  if (glb) { const m = glb.clone(true); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = true; } });
    const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const k = h / (sz.y || 1);
    m.scale.setScalar(k); m.position.set(-ct.x * k, -bx.min.y * k, -ct.z * k); const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(m); g.add(pv);
    g.userData.soft = K.softBody ? K.softBody(pv) : null; g.userData.h = h; g.userData.w = h * Math.max(.6, Math.min(1.3, Math.max(sz.x, sz.z) / (sz.y || 1)));
  } else { const tx = await loadTex(A.img(c)); const sp = new TH.Sprite(new TH.SpriteMaterial({ map: tx, transparent: true, alphaTest: .05 })); const ar = tx ? tx.image.width / tx.image.height : 1; sp.center.set(.5, .02); sp.scale.set(h * ar, h, 1); g.add(sp); g.userData.h = h; g.userData.w = h * ar; }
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
    this.r.render(this.s, this.cam); }
  look(at, dist = 12, h = 10, side = 0) { this.camAt.lerp(at, 1); this.camT.set(at.x + side, at.y + h * (this.portrait ? 1.25 : 1), at.z + dist * (this.portrait ? 1.3 : 1)); }
  dispose() { this.dead = true; removeEventListener('resize', this.resize); try { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); } catch (e) { } this.r.domElement.remove(); }
}

// ---------- tablero ----------
const N = 26;
const buildBoard = (st, S) => {
  const TH = T(), s = st.s, pts = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; const r = 11 + 2.2 * Math.sin(a * 2 + .6) + 1.2 * Math.cos(a * 3); pts.push(new TH.Vector3(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r)); }
  // isla, arena y mar
  const sea = new TH.Mesh(new TH.CircleGeometry(160, 64), new TH.MeshStandardMaterial({ color: 0x2fb6e6, roughness: .25, metalness: .1 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.9; sea.receiveShadow = true; s.add(sea);
  const sand = new TH.Mesh(new TH.CylinderGeometry(22, 23.5, 1.2, 64), new TH.MeshStandardMaterial({ color: 0xf2d79a, roughness: .9 })); sand.scale.z = .82; sand.position.y = -.65; sand.receiveShadow = true; s.add(sand);
  const grass = new TH.Mesh(new TH.CylinderGeometry(20.5, 21, .5, 64), new TH.MeshStandardMaterial({ color: 0x7cd45a, roughness: .85 })); grass.scale.z = .8; grass.position.y = -.25; grass.receiveShadow = true; s.add(grass);
  const waves = []; for (let k = 0; k < 3; k++) { const w = new TH.Mesh(new TH.RingGeometry(23.6 + k * 1.5, 24.1 + k * 1.5, 64), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); w.rotation.x = -Math.PI / 2; w.scale.y = .82; w.position.y = -.85; s.add(w); waves.push(w); }
  st.upd.push((t) => waves.forEach((w, k) => { const q = (t * .25 + k / 3) % 1; w.scale.set(1 + q * .12, (1 + q * .12) * .82, 1); w.material.opacity = .5 * (1 - q); }));
  // camino de piedras entre casillas
  const pathM = new TH.MeshStandardMaterial({ color: 0xfff3dc, roughness: .8 });
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; for (let k = 1; k < 3; k++) { const p = a.clone().lerp(b, k / 3); const d = new TH.Mesh(new TH.CylinderGeometry(.22, .25, .12, 12), pathM); d.position.set(p.x, -.02, p.z); d.receiveShadow = true; s.add(d); } }
  // casillas
  const KIND = []; for (let i = 0; i < N; i++) KIND.push(i === 0 ? 'start' : i % 5 === 2 ? 'evt' : i % 7 === 4 ? 'red' : (i % 9 === 6 ? 'red' : 'blue'));
  const KC = { blue: 0x3d8bff, red: 0xff4d6d, evt: 0x3cc47c, start: 0xffffff }, KI = { blue: '＋', red: '－', evt: '❓', start: '🏁' };
  const tiles = pts.map((p, i) => { const k = KIND[i], g = new TH.Group(); g.position.copy(p);
    const base = new TH.Mesh(new TH.CylinderGeometry(1.05, 1.15, .35, 32), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .5 })); base.position.y = .05; base.castShadow = base.receiveShadow = true; g.add(base);
    const top = new TH.Mesh(new TH.CylinderGeometry(.9, .9, .08, 32), new TH.MeshStandardMaterial({ color: KC[k], roughness: .35, emissive: KC[k], emissiveIntensity: .15 })); top.position.y = .26; top.receiveShadow = true; g.add(top);
    const ic = emojiSprite(KI[k], .9); ic.position.y = .32; ic.material.depthTest = true; const icm = new TH.Mesh(new TH.PlaneGeometry(.9, .9), new TH.MeshBasicMaterial({ map: ic.material.map, transparent: true, depthWrite: false })); icm.rotation.x = -Math.PI / 2; icm.position.y = .31; g.add(icm);
    s.add(g); return { g, top, k, p }; });
  // decoración: árboles, rocas, faroles y un gran torii en el centro
  const trunk = new TH.MeshStandardMaterial({ color: 0x8a5a2b, roughness: .9 }), leaf = [0x3fae4a, 0x58c35a, 0x2e9a5a].map(c => new TH.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true }));
  const tree = (x, z, sc) => { const g = new TH.Group(); const tr = new TH.Mesh(new TH.CylinderGeometry(.15, .22, 1.2, 8), trunk); tr.position.y = .6; tr.castShadow = true; g.add(tr);
    for (let k = 0; k < 3; k++) { const c = new TH.Mesh(new TH.IcosahedronGeometry(.75 - k * .15, 0), leaf[k % 3]); c.position.set(rnd(-.2, .2), 1.3 + k * .45, rnd(-.2, .2)); c.castShadow = true; g.add(c); }
    g.position.set(x, -.05, z); g.scale.setScalar(sc); s.add(g); const ph = Math.random() * 6; st.upd.push((t) => { g.rotation.z = Math.sin(t * 1.3 + ph) * .03; }); };
  for (let k = 0; k < 34; k++) { const a = rnd(0, 6.28), r = k < 18 ? rnd(15.5, 19) : rnd(2, 6.5); const x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r * .8; if (pts.some(p => Math.hypot(p.x - x, p.z - z) < 2.2)) continue; tree(x, z, rnd(.8, 1.5)); }
  const rockM = new TH.MeshStandardMaterial({ color: 0xa9a39a, roughness: 1, flatShading: true });
  for (let k = 0; k < 14; k++) { const a = rnd(0, 6.28), r = rnd(17, 21); const m = new TH.Mesh(new TH.IcosahedronGeometry(rnd(.4, 1), 0), rockM); m.position.set(Math.cos(a) * r * 1.1, -.2, Math.sin(a) * r * .82); m.castShadow = true; s.add(m); }
  const red = new TH.MeshStandardMaterial({ color: 0xe8453c, roughness: .5 }), dark = new TH.MeshStandardMaterial({ color: 0x2a1a1a, roughness: .6 });
  const torii = new TH.Group(); [-1.8, 1.8].forEach(x => { const c = new TH.Mesh(new TH.CylinderGeometry(.25, .3, 4.2, 16), red); c.position.set(x, 2.1, 0); c.castShadow = true; torii.add(c); });
  const b1 = new TH.Mesh(new TH.BoxGeometry(5.4, .4, .5), dark); b1.position.y = 4.35; torii.add(b1); const b2 = new TH.Mesh(new TH.BoxGeometry(4.6, .28, .4), red); b2.position.y = 3.5; torii.add(b2); torii.traverse(o => { if (o.isMesh) o.castShadow = true; }); s.add(torii);
  const sign = emojiSprite('🎉', 1.6); sign.position.set(0, 5.4, 0); s.add(sign); st.upd.push((t) => { sign.position.y = 5.4 + Math.sin(t * 2) * .15; });
  // nubes
  const cloudM = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .95 });
  for (let k = 0; k < 7; k++) { const g = new TH.Group(); for (let j = 0; j < 4; j++) { const b = new TH.Mesh(new TH.SphereGeometry(rnd(1.2, 2), 12, 10), cloudM); b.position.set(j * 1.6 - 2.4, rnd(-.3, .3), rnd(-.5, .5)); g.add(b); } g.position.set(rnd(-50, 50), rnd(14, 22), rnd(-60, -25)); s.add(g); const v = rnd(.3, .8); st.upd.push((t, dt) => { g.position.x += v * dt; if (g.position.x > 60) g.position.x = -60; }); }
  // linterna dorada flotante
  const lan = new TH.Group(); const body = new TH.Mesh(new TH.CylinderGeometry(.45, .45, .8, 16), new TH.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff6a00, emissiveIntensity: .8, roughness: .4 })); lan.add(body);
  [-.45, .45].forEach(y => { const c = new TH.Mesh(new TH.CylinderGeometry(.3, .3, .12, 16), new TH.MeshStandardMaterial({ color: 0xffd45a, metalness: .6, roughness: .3 })); c.position.y = y; lan.add(c); });
  const lg = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffb347, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); lg.scale.set(3.2, 3.2, 1); lan.add(lg); s.add(lan);
  const beam = new TH.Mesh(new TH.CylinderGeometry(.7, 1, 9, 24, 1, true), new TH.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .18, side: 2, depthWrite: false, blending: TH.AdditiveBlending })); beam.position.y = 4.5; lan.add(beam);
  st.upd.push((t) => { lan.position.y = 1.9 + Math.sin(t * 2) * .2; lan.rotation.y = t; });
  S.pts = pts; S.tiles = tiles; S.lan = lan;
  S.setLantern = (i) => { S.lanAt = i; lan.position.x = pts[i].x; lan.position.z = pts[i].z; tiles.forEach((t, k) => { t.top.material.color.set(k === i ? 0xffd45a : KC[t.k]); t.top.material.emissive.set(k === i ? 0xffaa00 : KC[t.k]); }); };
};

// ---------- estado y flujo ----------
let S = null;
const hud = () => {
  const box = $('#fzhud'); if (!box || !S) return;
  const order = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].lan - S.pl[a].lan || S.pl[b].f - S.pl[a].f);
  box.innerHTML = S.pl.map((p, i) => `<div class="fz-pc ${i === S.cur ? 'on' : ''}" style="--c:${COLS[i]}"><img src="${AR().img(p.c)}" alt=""><div><b>${esc(p.name)}</b><span>🏮 ${p.lan} · 🎉 ${p.f}</span></div><em>${order.indexOf(i) + 1}°</em></div>`).join('');
  const r = $('#fzround'); if (r) r.textContent = `Ronda ${Math.min(S.round, S.rounds)} de ${S.rounds}`;
};
const banner = async (html, ms = 1500, cls = '') => { const b = document.createElement('div'); b.className = 'fz-ban ' + cls; b.innerHTML = html; $('#fzov').appendChild(b); await sleep(ms); b.classList.add('out'); setTimeout(() => b.remove(), 400); await sleep(250); };
const float = (i, txt, cls = '') => { if (!S) return; const p = S.pl[i]; const v = p.obj.position.clone(); v.y += 2.6; const q = v.project(S.st.cam), r = S.st.r.domElement.getBoundingClientRect();
  const e = document.createElement('div'); e.className = 'fz-float ' + cls; e.innerHTML = txt; e.style.left = ((q.x + 1) / 2 * r.width + r.left) + 'px'; e.style.top = ((1 - q.y) / 2 * r.height + r.top) + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1500); };
const addF = (i, n) => { const p = S.pl[i]; const before = p.f; p.f = Math.max(0, p.f + n); const d = p.f - before; if (d > 0) { sfx.coin(Math.ceil(d / 2)); float(i, '+' + d + ' 🎉', 'good'); } else if (d < 0) { sfx.lose(); float(i, d + ' 🎉', 'bad'); } hud(); return d; };
const spot = (i, at) => { const n = S.pl.filter((p, k) => p.pos === at).length, idx = S.pl.filter((p, k) => p.pos === at && k < i).length; if (n <= 1) return [0, 0]; const a = idx / n * Math.PI * 2 + .6; return [Math.cos(a) * .55, Math.sin(a) * .55]; };
const placeAll = () => S.pl.forEach((p, i) => { const q = S.pts[p.pos], [dx, dz] = spot(i, p.pos); p.obj.position.set(q.x + dx, .3, q.z + dz); });
const focus = (i, h = 9, d = 11) => { const p = S.pl[i]; S.st.look(p.obj.position.clone(), d, h); };
const hopTo = async (i, to) => { const p = S.pl[i], o = p.obj, a = o.position.clone(), q = S.pts[to], b = new (T().Vector3)(q.x, .3, q.z);
  o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); sfx.hop();
  await S.st.tween(110, (k) => { o.scale.set(1 + .15 * k, 1 - .22 * k, 1 + .15 * k); });
  await S.st.tween(330, (k) => { o.position.lerpVectors(a, b, k); o.position.y = .3 + Math.sin(k * Math.PI) * 1.2; o.scale.set(1 - .08 * Math.sin(k * Math.PI), 1 + .15 * Math.sin(k * Math.PI), 1 - .08 * Math.sin(k * Math.PI)); o.userData.lean = -.25 * Math.sin(k * Math.PI); }, (t) => t);
  sfx.land(); o.userData.hitK = .6; S.st.burst(b.clone().setY(.4), '#fff3d6', 8, { spd: 2.5, size: .35, life: 400, g: 2 });
  await S.st.tween(160, (k) => { const s2 = Math.sin(k * Math.PI); o.scale.set(1 + .12 * s2, 1 - .16 * s2, 1 + .12 * s2); o.userData.lean = 0; });
  o.scale.set(1, 1, 1); S.st.look(o.position.clone(), 11, 9); };
const ask = (html, btns) => new Promise(res => { const o = ovl(`<div class="modal center fz-ask">${html}<div class="grid2">${btns.map((b, k) => `<button class="btn ${k ? '' : 'ghost'}" data-k="${k}">${b}</button>`).join('')}</div></div>`); $$('[data-k]', o).forEach(b => b.onclick = () => { o.remove(); res(+b.dataset.k); }); });
const human = (i) => S.pl[i].kind === 'human';

// dado 3D sobre la cabeza
const dieTex = (n) => canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = n === 1 ? '#e8453c' : '#222'; const P = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[30, 30], [98, 30], [64, 64], [30, 98], [98, 98]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] }[n];
  P.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, n === 1 ? 18 : 12, 0, 7); g.fill(); }); g.strokeStyle = '#ddd'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); });
const rollDie = async (i) => {
  const TH = T(), p = S.pl[i], die = new TH.Mesh(new TH.BoxGeometry(1.1, 1.1, 1.1), [1, 6, 2, 5, 3, 4].map(n => new TH.MeshStandardMaterial({ map: dieTex(n), roughness: .4 }))); die.castShadow = true;
  die.position.copy(p.obj.position).add(new TH.Vector3(0, 3.2, 0)); S.st.s.add(die); let spin = true; S.st.upd.push(function f(t, dt) { if (!spin) { S.st.upd.splice(S.st.upd.indexOf(f), 1); return; } die.rotation.x += dt * 9; die.rotation.y += dt * 11; die.position.y = p.obj.position.y + 3.2 + Math.sin(t * 6) * .12; });
  const n = 1 + ri(6);
  if (human(i)) { const b = document.createElement('button'); b.className = 'fz-roll'; b.innerHTML = `🎲 ¡Golpea el dado!<small>${esc(p.name)}</small>`; $('#fzov').appendChild(b); await new Promise(r => b.onclick = r); b.remove(); }
  else await sleep(900);
  spin = false; sfx.hit(); p.obj.userData.hitK = .8; await S.st.tween(140, (k) => { p.obj.position.y = .3 + Math.sin(k * Math.PI) * 1.4; });
  S.st.burst(die.position.clone(), ['#ffd45a', '#fff', COLS[i]], 26, { spd: 6, size: .5, life: 600 }); S.st.s.remove(die);
  const num = emojiSprite(String(n), 1.6, COLS[i]); num.position.copy(die.position); S.st.s.add(num); await S.st.tween(300, (k) => num.scale.setScalar(1.6 * eBack(k)));
  return { n, num };
};
const eventSpace = async (i) => {
  const ev = ri(6), p = S.pl[i], others = S.pl.map((q, k) => k).filter(k => k !== i);
  sfx.event();
  if (ev === 0) { await banner('🌧️ <b>¡Lluvia de fichas!</b><small>+6 fichas</small>'); addF(i, 6); }
  else if (ev === 1) { const v = others[ri(others.length)]; await banner(`🦝 <b>¡Mapache travieso!</b><small>Le quitas 5 fichas a ${esc(S.pl[v].name)}</small>`); const d = -addF(v, -5); addF(i, d); }
  else if (ev === 2) { const v = others[ri(others.length)]; await banner(`🌀 <b>¡Remolino!</b><small>Cambias de lugar con ${esc(S.pl[v].name)}</small>`);
    const a = p.pos; p.pos = S.pl[v].pos; S.pl[v].pos = a; [i, v].forEach(k => S.st.burst(S.pl[k].obj.position.clone().setY(1), ['#9b6bff', '#fff'], 30, { spd: 4, size: .5 })); await sleep(200); placeAll(); [i, v].forEach(k => S.st.burst(S.pl[k].obj.position.clone().setY(1), ['#9b6bff', '#fff'], 30, { spd: 4, size: .5 })); focus(i); await sleep(700); }
  else if (ev === 3) { await banner('🌪️ <b>¡Viento a favor!</b><small>Avanzas 3 casillas</small>'); for (let k = 0; k < 3; k++) { p.pos = (p.pos + 1) % N; await hopTo(i, p.pos); if (p.pos === S.lanAt) await lanternStop(i); } placeAll(); }
  else if (ev === 4) { await banner('🎊 <b>¡Fiesta para todos!</b><small>Todos ganan 3 fichas</small>'); S.pl.forEach((q, k) => addF(k, 3)); }
  else { await banner('🕳️ <b>¡Bache!</b><small>Pierdes 4 fichas</small>', 1500, 'bad'); addF(i, -4); }
};
const lanternStop = async (i) => {
  const p = S.pl[i]; focus(i, 7, 9);
  if (p.f < LANTERN) { if (human(i)) await banner(`🏮 Te faltan <b>${LANTERN - p.f}</b> fichas para la linterna`, 1300); return; }
  const yes = human(i) ? (await ask(`<div style="font-size:54px">🏮</div><h3>¡La Linterna dorada!</h3><p>¿La compras por <b>${LANTERN} fichas</b>, ${esc(p.name)}?</p>`, ['Ahora no', '¡Sí, la quiero!'])) === 1 : true;
  if (!yes) return; addF(i, -LANTERN); p.lan++; sfx.fan(); S.st.confetti(p.obj.position.clone().setY(2), 80); p.obj.userData.hitK = 1;
  await banner(`🏮 <b>¡${esc(p.name)} consiguió una Linterna!</b>`, 1700, 'gold'); hud();
  let nx; do { nx = 1 + ri(N - 1); } while (Math.abs(nx - S.lanAt) < 5 || S.pl.some(q => q.pos === nx)); S.setLantern(nx); await banner('✨ La linterna vuela a otro lugar…', 1100);
};
const turnOf = async (i) => {
  S.cur = i; hud(); const p = S.pl[i]; focus(i);
  await banner(`<span class="dot" style="background:${COLS[i]}"></span> Turno de <b>${esc(p.name)}</b>`, 1000);
  const { n, num } = await rollDie(i);
  for (let k = n; k > 0; k--) { p.pos = (p.pos + 1) % N; num.position.copy(p.obj.position).add(new (T().Vector3)(0, 3.4, 0)); await hopTo(i, p.pos); num.material.map = emojiSprite(String(k - 1), 1, COLS[i]).material.map; num.position.copy(p.obj.position).add(new (T().Vector3)(0, 3.4, 0)); if (p.pos === S.lanAt && k > 0) await lanternStop(i); }
  S.st.s.remove(num); placeAll();
  const t = S.tiles[p.pos].k; await sleep(250);
  if (t === 'blue') addF(i, 3); else if (t === 'red') { addF(i, -3); p.obj.userData.amp = 1.8; setTimeout(() => p.obj.userData.amp = 1, 1500); } else if (t === 'evt') await eventSpace(i);
  await sleep(500);
};
const play = async () => {
  hud(); placeAll(); S.setLantern(8 + ri(10)); focus(0, 18, 22); await sleep(400);
  await banner(`<b>¡Bienvenidos a la Fiesta Kotodama!</b><small>Junta fichas 🎉 y compra Linternas 🏮. Gana quien tenga más linternas al final.</small>`, 2600);
  for (S.round = 1; S.round <= S.rounds && S; S.round++) {
    hud(); await banner(`Ronda <b>${S.round}</b> de ${S.rounds}${S.round === S.rounds ? '<small>¡Última ronda!</small>' : ''}`, 1300);
    for (let i = 0; i < S.pl.length && S; i++) await turnOf(i);
    if (!S) return; await miniRound();
  }
  if (S) await final();
};

// ---------- minijuegos ----------
const MINI = {};
const miniRound = async () => {
  const ks = Object.keys(MINI), k = ks[(S.round - 1 + S.seed) % ks.length], M = MINI[k];
  const o = ovl(`<div class="modal center fz-mi"><small>MINIJUEGO</small><h2>${M.e} ${M.n}</h2><p>${M.d}</p><div class="fz-ctl">${S.pl.map((p, i) => `<div style="--c:${COLS[i]}"><img src="${AR().img(p.c)}" alt=""><b>${esc(p.name)}</b><small>${p.kind === 'human' ? M.how(i, S.pl) : '🤖 Compu'}</small></div>`).join('')}</div><button class="btn wide" id="go">¡A jugar!</button></div>`);
  sfx.event(); await new Promise(r => $('#go', o).onclick = r); o.remove();
  const order = await M.run(S); const pts = [10, 6, 3, 1];
  const res = ovl(`<div class="modal center fz-mi"><h2>🏁 Resultados</h2>${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${k + 1}°</em><img src="${AR().img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>+${pts[k] || 0} 🎉</span></div>`).join('')}<button class="btn wide" id="ok">Seguir</button></div>`);
  sfx.fan(); order.forEach((i, k) => S.pl[i].f += pts[k] || 0); hud();
  await new Promise(r => $('#ok', res).onclick = r); res.remove();
  S.st.setScene(S.board); focus(0, 18, 22);
};
// controles en pantalla para varios jugadores en un mismo aparato
const CORNERS = (n) => [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']].slice(0, n);
const pads = (players, kind, onInput) => {
  const box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human'); const cs = CORNERS(hs.length);
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad ${kind} ${x} ${y}`; el.style.setProperty('--c', COLS[i]);
    el.innerHTML = kind === 'stick' ? `<div class="knob"><img src="${AR().img(players[i].c)}" alt=""></div>` : `<b>¡TOCA!</b><img src="${AR().img(players[i].c)}" alt="">`; box.appendChild(el);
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
  focus(w, 6, 9); S.st.confetti(S.pl[w].obj.position.clone().setY(3), 140); sfx.fan(); music.stop();
  const lines = [];
  for (const [k, i] of order.entries()) { const p = S.pl[i]; if (p.kind !== 'human' || !p.pid) continue; const P = K.state.profiles[p.pid]; if (!P) continue;
    const fz = K.fichaGain ? K.fichaGain(P, Math.min(200, p.f + (k === 0 ? 30 : 10))) : 0; const ess = G.reward ? G.reward(P, k === 0 ? 'win' : 'lose') : 0; let st = null;
    if (k === 0) { const F = K.fichas(P); F.wins = (F.wins || 0) + 1; st = { k: '祭', t: `Campeón de la Fiesta Kotodama #${F.wins}`, d: `Ganó la Fiesta Kotodama con ${p.lan} linternas`, kind: 'fiesta', date: K.today(), special: true }; P.stamps = P.stamps || []; P.stamps.push(st); }
    K.save(P.id); lines.push({ p, fz, ess, st }); }
  const o = ovl(`<div class="modal center fz-end"><div style="font-size:60px">🏆</div><h2>¡${esc(S.pl[w].name)} gana la Fiesta!</h2>
    ${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${k + 1}°</em><img src="${AR().img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>🏮 ${S.pl[i].lan} · 🎉 ${S.pl[i].f}</span></div>`).join('')}
    ${lines.length ? `<div class="card" style="text-align:left;margin-top:8px">${lines.map(l => `<div>• <b>${esc(l.p.name)}</b>: +${l.fz} fichas de fiesta${l.ess ? ` · +${l.ess} ✨ Esencia` : ''}${l.st ? ' · 🎴 ¡goshuin de campeón!' : ''}</div>`).join('')}</div>` : ''}
    <button class="btn wide" id="ok">Terminar</button></div>`);
  await new Promise(r => $('#ok', o).onclick = r); o.remove();
  const gs = lines.filter(l => l.st); const next = () => { const l = gs.shift(); if (l && K.showGoshuin) K.showGoshuin(l.st, true, next); else leave(); }; next();
};
const leave = () => { if (!S) return; music.stop(); try { S.st.dispose(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#fzov'); if (o) o.remove(); K._tab && K._tab('arena'); };

const open = async (players, rounds) => {
  document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
  const ov = document.createElement('div'); ov.id = 'fzov'; ov.className = 'fz';
  ov.innerHTML = `<div class="fz-stage" id="fzst"></div><div class="fz-top"><button class="pz-x" id="fzx">✕</button><b id="fzround"></b><button class="pz-x" id="fzm">🎵</button></div><div class="fz-hud" id="fzhud"></div>`;
  document.body.appendChild(ov);
  let st; try { st = new Stage($('#fzst')); } catch (e) { ov.remove(); document.body.classList.remove('pz-on'); K.toast('Este aparato no puede mostrar 3D'); return; }
  S = { st, pl: players.map((p, i) => Object.assign({ pos: 0, f: 10, lan: 0 }, p)), rounds, round: 1, cur: 0, seed: ri(10) }; S.board = st.s; buildBoard(st, S);
  for (const [i, p] of S.pl.entries()) { p.obj = await makeMon(p.c, 1.4); p.obj.rotation.y = 0; st.s.add(p.obj); const ring = new (T().Mesh)(new (T().RingGeometry)(.45, .6, 32), new (T().MeshBasicMaterial)({ color: COLS[i], transparent: true, opacity: .9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; p.obj.add(ring); }
  $('#fzx').onclick = () => { if (window.confirm('¿Salir de la fiesta? Se pierde esta partida.')) leave(); };
  $('#fzm').onclick = (e) => { if (music.on) { music.stop(); e.target.textContent = '🔇'; } else { music.start(); e.target.textContent = '🎵'; } };
  music.start(); play().catch(e => { console.error(e); });
};

// ---------- menú: elegir jugadores y criaturas ----------
G.fiestaMenu = (P) => {
  const A = AR(), profs = K.order().map(id => K.state.profiles[id]).filter(Q => Q && Q.arena && Object.keys((Q.arena || {}).coll || {}).length);
  const pool = []; profs.forEach(Q => Object.values(Q.arena.coll).forEach(c => pool.push(c)));
  const slots = [{ kind: 'human', pid: P.id }, { kind: 'cpu' }, { kind: 'cpu' }, { kind: 'cpu' }]; let rounds = 6; const chosen = {};
  const myC = (Q) => { const u = chosen[Q.id] || (Q.arena.team || [])[0] || Object.keys(Q.arena.coll)[0]; return Q.arena.coll[u]; };
  const F = K.fichas ? K.fichas(P) : { f: 0 };
  const draw = () => {
    const ov = ovl(`<div class="modal fz-menu"><h3>🎉 Fiesta Kotodama</h3><p class="muted small">Tablero de fiesta con tus criaturas. Junta fichas 🎉, compra Linternas 🏮 y gana minijuegos. El ganador recibe un goshuin.</p>
      <div class="fz-fichas">🎉 Tienes <b>${F.f}</b> fichas de fiesta <button class="btn sm" id="xch" ${F.f < 10 ? 'disabled' : ''}>Cambiar 10 → ${10 * K.FICHA_ESS} ✨</button></div>
      <h4>Jugadores</h4><div class="fz-slots">${slots.map((s, i) => { const Q = s.kind === 'human' ? K.state.profiles[s.pid] : null; const c = Q ? myC(Q) : null;
        return `<div class="fz-slot" style="--c:${COLS[i]}"><select data-sl="${i}">${i > 0 ? `<option value="off" ${s.kind === 'off' ? 'selected' : ''}>— Nadie —</option>` : ''}<option value="cpu" ${s.kind === 'cpu' ? 'selected' : ''}>🤖 Compu</option>${profs.map(Q2 => `<option value="${Q2.id}" ${s.pid === Q2.id ? 'selected' : ''}>${esc(Q2.name)}</option>`).join('')}</select>
        ${c ? `<button class="fz-mon" data-mc="${s.pid}"><img src="${A.img(c)}" alt=""><small>${esc(c.nick || A.sp(c.sp).forms[c.f])} ▾</small></button>` : s.kind === 'cpu' ? '<span class="fz-mon cpu">🤖</span>' : ''}</div>`; }).join('')}</div>
      <h4>Rondas</h4><div class="row" style="gap:8px">${[4, 6, 10].map(r => `<button class="btn sm ${rounds === r ? '' : 'ghost'}" data-r="${r}">${r} rondas${r === 4 ? ' · rápida' : r === 10 ? ' · larga' : ''}</button>`).join('')}</div>
      <p class="small muted">En un solo aparato: cada quien toca su dado en su turno, y en los minijuegos cada jugador tiene su control en una esquina de la pantalla.</p>
      <div class="grid2"><button class="btn ghost" id="bk">Volver</button><button class="btn" id="go">¡Empezar fiesta!</button></div></div>`);
    $('#bk', ov).onclick = () => { ov.remove(); G.menu && G.menu(P); };
    $('#xch', ov).onclick = () => { if (F.f < 10) return; F.f -= 10; K.essGain(P, 10 * K.FICHA_ESS); K.save(P.id); sfx.coin(3); K.toast(`+${10 * K.FICHA_ESS} ✨ Esencia`); ov.remove(); draw(); };
    $$('[data-r]', ov).forEach(b => b.onclick = () => { rounds = +b.dataset.r; ov.remove(); draw(); });
    $$('[data-sl]', ov).forEach(sel => sel.onchange = () => { const i = +sel.dataset.sl, v = sel.value; if (v === 'off') slots[i] = { kind: 'off' }; else if (v === 'cpu') slots[i] = { kind: 'cpu' }; else { if (slots.some((s, k) => k !== i && s.pid === v)) { K.toast('Esa persona ya está en otro lugar'); } else slots[i] = { kind: 'human', pid: v }; } ov.remove(); draw(); });
    $$('[data-mc]', ov).forEach(b => b.onclick = () => { const Q = K.state.profiles[b.dataset.mc]; const o2 = ovl(`<div class="modal fz-pick"><h3>${esc(Q.name)}: elige criatura</h3><div class="fz-grid">${Object.entries(Q.arena.coll).map(([u, c]) => `<button data-u="${u}"><img src="${A.img(c)}" alt=""><small>${esc(c.nick || A.sp(c.sp).forms[c.f])}</small></button>`).join('')}</div></div>`);
      $$('[data-u]', o2).forEach(x => x.onclick = () => { chosen[Q.id] = x.dataset.u; o2.remove(); ov.remove(); draw(); }); });
    $('#go', ov).onclick = () => { const pl = []; slots.forEach((s, i) => { if (s.kind === 'off') return; if (s.kind === 'human') { const Q = K.state.profiles[s.pid]; pl.push({ kind: 'human', pid: Q.id, name: Q.name, c: myC(Q) }); } else { const c = pool.length ? JSON.parse(JSON.stringify(pool[ri(pool.length)])) : { sp: 'puri', f: 0, lv: 5 }; pl.push({ kind: 'cpu', name: 'Compu ' + CNAME[i], c }); } });
      if (pl.length < 2) { K.toast('Se necesitan al menos 2 jugadores'); return; } ov.remove(); open(pl, rounds); };
  };
  if (!profs.length) { K.toast('Primero consigue una criatura en la Arena'); return; }
  draw();
};
G._fz = () => S; G._fzOpen = open; G._fzMini = MINI;
})();
