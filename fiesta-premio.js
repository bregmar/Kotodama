// fiesta-premio.js — cinemática de la casilla de premio (juego de un jugador). Pedido de Mario 2026-12-18:
// «que salga con imágenes 3D premium la barra de lo que ganaría dependiendo de cómo le vaya, antes, con una explicación corta de Tanuki;
//  y al final la barra se llena dependiendo de cómo le fue, Tanuki lo felicita y se le da el premio».
// Reemplaza K.games.FZ_JUICE.prize.intro/result (fiesta-dado.js). Sin emojis: tres pedestales 3D (fichas · plata · oro) en su propio
// lienzo WebGL que se suelta al terminar, barra de laca con canto dorado (mismo estilo que los cuadros .fzq), Tanuki con voz.
// Objetos: si existe G.FZ_OBJ.model (fiesta-objetos.js, hilo de objetos 3D) se usa su modelo; si no, la imagen del objeto en un cartel que flota.
// localStorage.kFzPremio = '0' vuelve a la versión anterior.
(() => {
const G = K.games = K.games || {};
const T = () => window.THREE, S = () => G._fz && G._fz();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const tone = (f, t0, d, ty = 'sine', v = .1, f2) => G.FZK?.tone(f, t0, d, ty, v, f2);
const bell = (f, t0 = 0, d = .6, v = .07) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
const taiko = (t0, v = .22) => { tone(95, t0, .45, 'sine', v, 55); tone(180, t0, .12, 'triangle', v * .4, 90); noise(t0, .08, v * .5, 500); };
const whoosh = (t0 = 0) => noise(t0, .35, .05, 1800);
const off = () => { try { return localStorage.kFzPremio === '0'; } catch (e) { return false; } };
const human = (i) => { const s = S(); return s && s.pl[i] && s.pl[i].kind === 'human'; };
const ease = { out: (k) => 1 - Math.pow(1 - k, 3), back: (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, io: (k) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 };
const ZONES = [0, .35, .7, 1]; // mismas fronteras que prizeSpace: r ≥ .7 oro, r ≥ .35 plata
const MID = [(ZONES[0] + ZONES[1]) / 2, (ZONES[1] + ZONES[2]) / 2, (ZONES[2] + ZONES[3]) / 2];

// Llamadas cortas de Tanuki. Montaje de las voces propias del juego en ambos idiomas.
// Las tomas se alternan sin consumir el azar del tablero y se decodifican una sola vez.
const idioma = () => K.VOZ?.lang?.() === 'en' ? 'en' : 'es';
const conVoz = () => { try { return localStorage.kVoces !== '0'; } catch (_) { return true; } };
const audios = new Map(), ultimas = new Map();
const getV = (id, a) => {
  if (!audios.has(id)) {
    const tarea = fetch(`snd/premio-v2/${id}.mp3`).then(r => {
      if (!r.ok) throw Error('Audio no disponible');
      return r.arrayBuffer();
    }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)?.catch(no)))
      .catch(() => { audios.delete(id); return null; });
    audios.set(id, tarea);
  }
  return audios.get(id);
};
let llamada = null;
const silencio = o => {
  const v = llamada;
  if (!v || (o && v.panel !== o)) return;
  llamada = null;
  K.VOZ?.reserva?.(0,v);
  if (!v.src) return;
  const t = v.src.context.currentTime;
  v.gain.cancelScheduledValues(t);
  v.gain.setTargetAtTime(0, t, .006);
  v.src.stop(t + .028);
};
const say = async (k, vol = 1, panel = null) => {
  silencio();
  const a = ac();
  if (!a || !conVoz() || document.hidden || window.kPause?.paused) return;
  const lang = idioma(), base = lang + '-' + k;
  const id = (k === 'premio' || k === 'mayor') && ultimas.get(base) === base ? base + '2' : base;
  const v = llamada = { panel, inicio: performance.now() };
  // Abrir un hueco antes de que el festejo de la ficha dispare su propia exclamación.
  K.VOZ?.reserva?.(350,v,silencio);
  try {
    const b = await getV(id, a);
    if (llamada !== v) return;
    if (!b || !ac() || !conVoz() || idioma() !== lang || document.hidden || window.kPause?.paused ||
        (panel && !panel.isConnected) || performance.now() - v.inicio > 330) {
      silencio();
      return;
    }
    // Primero el golpe de tambor. Las consonantes quedan libres del transitorio.
    const retardo = Math.max(.034, (k === 'veamos' ? .08 : .20) - (performance.now() - v.inicio) / 1000);
    const t = a.currentTime + retardo, fin = t + b.duration;
    const src = v.src = a.createBufferSource(), g = a.createGain();
    src.buffer = b;
    K.VOZ?.narrar?.(src,k,t,0,b.duration);
    v.gain = g.gain;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.setValueAtTime(vol, fin - .035);
    g.gain.linearRampToValueAtTime(0, fin);
    src.connect(g).connect(a.destination);
    src.onended = () => {
      src.disconnect(); g.disconnect();
      if (llamada === v) { llamada = null; K.VOZ?.reserva?.(0,v); }
    };
    const ms = (retardo + b.duration) * 1000;
    K.VOZ?.reserva?.(ms,v,silencio);
    K.MUS?.duck?.(ms, .48);
    src.start(t);
    ultimas.set(base, id);
  } catch (_) { if (llamada === v) silencio(); } // el texto permite seguir sin audio
};
const preload = () => {
  const a = ac();
  if (!a || !conVoz()) return;
  const lang = idioma();
  for (const k of ['premio', 'premio2', 'veamos', 'mayor', 'mayor2', 'bien', 'casi']) getV(lang + '-' + k, a);
};

// ---------- texturas pintadas ----------
// El mapa de reflejos pertenece a una sola vitrina. Compartir la textura
// entre renderizadores deja en ella un listener de WebGL por cada apertura.
const envTex = () => { const TH = T(), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.42, '#ffe7bd'); gr.addColorStop(.56, '#6b4c8f'); gr.addColorStop(1, '#1a1440'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ffffff'; for (const [x, w] of [[60, 90], [290, 130], [450, 40]]) g.fillRect(x, 26, w, 56);
  const tex = new TH.CanvasTexture(c); tex.mapping = TH.EquirectangularReflectionMapping || 303; tex.colorSpace = 'srgb'; return tex; };
const canvasTex = (w, h, draw) => { const TH = T(), c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new TH.CanvasTexture(c); t.colorSpace = 'srgb'; return t; };
const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ffffffff'); r.addColorStop(.25, '#ffffffaa'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const raysTex = () => canvasTex(256, 256, (g) => { g.translate(128, 128); for (let k = 0; k < 16; k++) { g.rotate(Math.PI / 8); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(1, '#ffffff00'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, -10); g.lineTo(128, 10); g.closePath(); g.fill(); } });
const shaftTex = () => canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.35, '#ffffff66'); gr.addColorStop(1, '#ffffffcc'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const sx = g.createLinearGradient(0, 0, w, 0); sx.addColorStop(0, '#000'); sx.addColorStop(.5, '#0000'); sx.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, w, h); });
// cara del koban con 福 grabado (oro)
const kobanTex = () => canvasTex(256, 256, (g) => { const r = g.createRadialGradient(100, 80, 10, 128, 128, 150); r.addColorStop(0, '#fff6c4'); r.addColorStop(.45, '#f2c443'); r.addColorStop(1, '#a46a0c'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#8a5a0a55'; g.lineWidth = 3; for (let y = 20; y < 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.fillStyle = '#7a4a05'; g.font = '900 120px "Yuji Syuku","Hiragino Mincho ProN",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', 128, 136); g.fillStyle = '#ffe9a0'; g.fillText('福', 125, 131); });

// ---------- escena 3D: tres pedestales (fichas · plata · oro) ----------
const PED = [{ top: 0x9c6a3a, rim: 0xd99a4e, name: 'bronce' }, { top: 0xdfe6ee, rim: 0xf4f8ff, name: 'plata' }, { top: 0xf2c232, rim: 0xffe48a, name: 'oro' }];
const LIT = ['#ffc890', '#dff0ff', '#ffe27a'];
const stage = (host, low, top) => {
  const TH = T(); if (!TH) return null; let r; try { r = new TH.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if ('outputColorSpace' in r) r.outputColorSpace = 'srgb'; if (TH.ACESFilmicToneMapping) { r.toneMapping = TH.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; }
  r.setClearColor(0x000000, 0); r.domElement.className = 'fzpc-cv'; host.appendChild(r.domElement);
  const sc = new TH.Scene(), cam = new TH.PerspectiveCamera(26, 2.6, .1, 80), CD = 8.2; const own = []; // lo que es nuestro y se suelta
  const keep = (o) => { own.push(o); return o; };
  sc.add(new TH.HemisphereLight(0xfff2de, 0x3a2f6a, 1.3)); const key = new TH.DirectionalLight(0xffffff, 2.2); key.position.set(3, 6, 7); sc.add(key); const rim = new TH.DirectionalLight(0x9fc4ff, 1.4); rim.position.set(-5, 3, -4); sc.add(rim);
  const env = keep(envTex()), gT = keep(glowTex()), rT = keep(raysTex()), shT = keep(shaftTex());
  // Crear los modelos solo si hay contexto, y compartir los reflejos dentro de la escena.
  const items = [coins3(env), itemObj(low), itemObj(top)];
  const lac = keep(new TH.MeshStandardMaterial({ color: 0x8e0f17, roughness: .22, metalness: .1, envMap: env, envMapIntensity: .9 }));
  const black = keep(new TH.MeshStandardMaterial({ color: 0x1b1020, roughness: .3, metalness: .2, envMap: env, envMapIntensity: .6 }));
  const geo = { base: keep(new TH.CylinderGeometry(.78, .86, .34, 48)), mid: keep(new TH.CylinderGeometry(.62, .7, .42, 48)), top: keep(new TH.CylinderGeometry(.7, .66, .12, 48)), rim: keep(new TH.TorusGeometry(.7, .045, 10, 64)), rim2: keep(new TH.TorusGeometry(.84, .035, 10, 64)), pl: keep(new TH.PlaneGeometry(1, 1)), shaft: keep(new TH.CylinderGeometry(.55, .9, 4.2, 32, 1, true)) };
  const W = { w: 10 }, peds = PED.map((d, k) => { const g = new TH.Group(); sc.add(g);
    const metal = keep(new TH.MeshStandardMaterial({ color: d.top, roughness: .18, metalness: 1, envMap: env, envMapIntensity: 1.3 })), rimM = keep(new TH.MeshStandardMaterial({ color: d.rim, roughness: .2, metalness: 1, envMap: env, envMapIntensity: 1.4, emissive: d.rim, emissiveIntensity: 0 }));
    const b = new TH.Mesh(geo.base, black); b.position.y = .17; const m = new TH.Mesh(geo.mid, lac); m.position.y = .55; const t = new TH.Mesh(geo.top, metal); t.position.y = .82;
    const r1 = new TH.Mesh(geo.rim, rimM); r1.rotation.x = Math.PI / 2; r1.position.y = .88; const r2 = new TH.Mesh(geo.rim2, rimM); r2.rotation.x = Math.PI / 2; r2.position.y = .35; g.add(b, m, t, r1, r2);
    // halo y columna de luz (apagados hasta que la barra llega)
    const halo = new TH.Sprite(keep(new TH.SpriteMaterial({ map: gT, color: LIT[k], transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 }))); halo.position.y = 1.4; halo.scale.set(3, 3, 1); g.add(halo);
    const rays = new TH.Sprite(keep(new TH.SpriteMaterial({ map: rT, color: LIT[k], transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 }))); rays.position.y = 1.45; rays.scale.set(3.4, 3.4, 1); g.add(rays);
    const sh = new TH.Mesh(geo.shaft, keep(new TH.MeshBasicMaterial({ map: shT, color: LIT[k], transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0, side: TH.DoubleSide }))); sh.position.y = 2.9; g.add(sh);
    const piv = new TH.Group(); piv.position.y = 1.45; g.add(piv); if (items[k]) piv.add(items[k]);
    return { g, piv, halo, rays, sh, rimM, lit: 0, pop: 0, x: 0, focus: 0, spin: 0 }; });
  // confeti 3D (instanciado)
  const N = 90, cg = keep(new TH.PlaneGeometry(.09, .16)), cm = keep(new TH.MeshStandardMaterial({ color: 0xffffff, side: TH.DoubleSide, roughness: .5, metalness: .3, envMap: env, envMapIntensity: .6 }));
  const conf = new TH.InstancedMesh(cg, cm, N); conf.visible = false; conf.frustumCulled = false; sc.add(conf); const CP = [];
  const CC = [0xffd45a, 0xe8473c, 0xffffff, 0x3dd6ff, 0x7cdb6a, 0xff8ad8]; for (let k = 0; k < N; k++) conf.setColorAt(k, new TH.Color(CC[k % CC.length]));
  const Mx = new TH.Object3D();
  const burst = (k) => { const x = peds[k].g.position.x; CP.length = 0; for (let j = 0; j < N; j++) CP.push({ p: new TH.Vector3(x + (Math.random() - .5) * .6, 1.8, (Math.random() - .5) * .6), v: new TH.Vector3((Math.random() - .5) * 5, 3 + Math.random() * 4.5, (Math.random() - .5) * 3), r: new TH.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: 4 + Math.random() * 8 }); conf.visible = true; };
  let lw = 0, lh = 0, dead = false, last = performance.now(), camX = 0, camZ = CD, camY = 2.0, tgX = 0, tgZ = CD, tgY = 2.0;
  const layout = () => { const w = host.clientWidth || 300, h = host.clientHeight || 120; if (w === lw && h === lh) return; lw = w; lh = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    // ancho visible en z = 0 para que cada pedestal quede sobre su tramo de la barra
    const vis = 2 * Math.tan(cam.fov * Math.PI / 360) * CD * cam.aspect; W.w = vis; peds.forEach((p, k) => { p.x = (MID[k] - .5) * vis; p.g.position.x = p.x; });
    const sz = Math.min(1, vis / 8.4); peds.forEach(p => p.g.scale.setScalar(sz)); W.sz = sz; };
  let revelacion = null;
  const api = { cam, sc, peds, burst, W, alive: () => !dead, pace: 1 };
  const loop = (now) => { if (dead) return; if (!host.isConnected) return api.free(); requestAnimationFrame(loop); layout(); const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    // El pulso y el confeti siguen el reloj de esta escena y terminan con ella.
    const fase = revelacion ? Math.min(1, (now - revelacion.inicio) / 1150) : 1;
    if (revelacion && !revelacion.lanzado && fase >= .34) {
      revelacion.lanzado = true;
      burst(revelacion.k);
    }
    const pulso = Math.sin(Math.PI * Math.max(0, fase)) ** 2;
    peds.forEach((p, k) => { p.pop = p.t0 == null ? 1 : Math.max(-1, Math.min(1, (now - p.t0) / 480)); const e = p.pop <= 0 ? 0 : ease.back(Math.min(1, p.pop)); p.g.position.y = -2.2 * (1 - (p.pop <= 0 ? 0 : Math.min(1, ease.out(Math.min(1, p.pop * 1.4))))); p.piv.scale.setScalar(Math.max(.001, e * (1 + p.focus * .55)));
      p.piv.position.y = 1.45 + Math.sin(t * 2 + k) * .07 + p.focus * .55 + (p.lift || 0);
      p.piv.rotation.y += dt * (.7 + p.focus * .7 + p.spin); p.spin = (p.spin || 0) * Math.pow(.25, dt);
      const brillo = revelacion && revelacion.k === k ? pulso : 0;
      const L = p.lit * (1 + .23 * brillo); p.halo.material.opacity = L * (.55 + Math.sin(t * 5) * .08); p.halo.scale.setScalar(2.4 + L * 1 + p.focus * 1.4); p.rays.material.opacity = L * (.35 + p.focus * .4); p.rays.material.rotation = t * .5; p.rays.scale.setScalar(2.6 + p.focus * 2.6 + brillo * .7);
      p.sh.material.opacity = L * .32; p.rimM.emissiveIntensity = L * .9; const it = p.piv.children[0]; if (it && it.userData.fit) it.userData.fit(); if (it && it.userData.tick) { try { it.userData.tick(t, dt); } catch (e) { it.userData.tick = null; } } });
    if (conf.visible) { let any = false; CP.forEach((c, j) => { c.v.y -= 7 * dt; c.v.multiplyScalar(Math.pow(.6, dt)); c.p.addScaledVector(c.v, dt); c.r.x += c.w * dt; c.r.y += c.w * .7 * dt; if (c.p.y > -1) any = true; Mx.position.copy(c.p); Mx.rotation.set(c.r.x, c.r.y, c.r.z); Mx.updateMatrix(); conf.setMatrixAt(j, Mx.matrix); }); conf.instanceMatrix.needsUpdate = true; if (!any) conf.visible = false; }
    const kk = 1 - Math.pow(.02, dt); camX += (tgX - camX) * kk; camZ += (tgZ - camZ) * kk; camY += (tgY - camY) * kk; cam.position.set(camX, camY - .16 * pulso, camZ); cam.lookAt(camX * .9, 1.2, 0);
    r.render(sc, cam); };
  api.focus = (k) => { if (k) revelacion = { k, inicio: performance.now() }; const p = peds[k]; if (lw > 500) { tgX = p.x * .2; tgZ = CD * .88; tgY = 1.9; } /* en el celular no se mueve: no se corta ningún pedestal */ peds.forEach((q, j) => { q.focusT = j === k ? 1 : 0; }); const t0 = performance.now(); const f = () => { if (dead) return; const e = ease.io(Math.min(1, (performance.now() - t0) / 900)); peds.forEach(q => q.focus = q.focusT ? e : 0); if (e < 1) requestAnimationFrame(f); }; f(); p.spin = 5; };
  api.unfocus = () => { tgX = 0; tgZ = CD; tgY = 2.0; peds.forEach(q => q.focus = 0); };
  api.light = (k, v = 1) => { const p = peds[k]; const t0 = performance.now(), a = p.lit; const f = () => { if (dead) return; const e = Math.min(1, (performance.now() - t0) / 260); p.lit = a + (v - a) * e; if (e < 1) requestAnimationFrame(f); }; f(); if (v > a) p.spin = 6; };
  api.fly = (k) => new Promise(res => { const p = peds[k], t0 = performance.now(); const focus = p.focus; const f = () => { if (dead) return res(); const e = Math.min(1, (performance.now() - t0) / 650); p.focus = focus + e * .55; p.lift = ease.io(e) * 4; p.spin = 4 + 2 * e; if (e < 1) requestAnimationFrame(f); else res(); }; f(); });
  api.rise = (ms = 0) => { const n = performance.now(); peds.forEach((p, k) => { p.t0 = n + ms + k * 200; }); };
  api.free = () => {
    if (dead) return;
    dead = true;
    for (const item of items) { try { item?.userData.fzpOwn?.(); } catch (_) {} }
    // Soltar primero los mapas, con el contexto aún válido para borrar sus reflejos derivados.
    for (const o of own) { try { o.dispose?.(); } catch (_) {} }
    conf.dispose?.();
    try { r.dispose(); } catch (_) {}
    try { r.forceContextLoss?.(); } catch (_) {}
    r.domElement.remove();
  };
  requestAnimationFrame(loop); return api; };

// ---------- objetos sobre los pedestales ----------
// encaja el objeto en un cubo de «size»; se mide en el primer cuadro (los modelos de fiesta-objetos.js arman su pose en microtareas)
const fitObj = (o, size) => { const TH = T(), w = new TH.Group(), inner = new TH.Group(); inner.add(o); w.add(inner); inner.visible = false;
  w.userData.fit = () => { inner.remove(o); o.updateMatrixWorld(true); const b = new TH.Box3().setFromObject(o); inner.add(o); if (b.isEmpty()) return; const sz = b.getSize(new TH.Vector3()), c = b.getCenter(new TH.Vector3()), k = size / (Math.max(sz.x, sz.y, sz.z) || 1);
    inner.scale.setScalar(k); inner.position.copy(c).multiplyScalar(-k); inner.visible = true; w.userData.fit = null; };
  return w; };
// tres koban (monedas ovaladas de oro) = «+3 fichas por intentarlo»
const coins3 = env => { const TH = T(), g = new TH.Group(), tex = kobanTex(), side = new TH.MeshStandardMaterial({ color: 0xe0a51c, roughness: .2, metalness: 1, envMap: env, envMapIntensity: 1.3 }), face = new TH.MeshStandardMaterial({ map: tex, roughness: .25, metalness: .85, envMap: env, envMapIntensity: 1.1 }), geo = new TH.CylinderGeometry(.34, .34, .07, 40);
  [[-.34, 0, .05, -.35], [.34, 0, .05, .35], [0, .16, -.02, 0]].forEach(([x, y, z, rz]) => { const m = new TH.Mesh(geo, [side, face, face]); m.scale.set(1, 1, 1.45); m.rotation.set(Math.PI / 2, 0, rz); m.position.set(x, y, z); g.add(m); });
  g.userData.fzpOwn = () => { geo.dispose(); side.dispose(); face.dispose(); tex.dispose(); }; return g; };
// objeto de premio: modelo 3D del hilo de objetos si existe; si no, su imagen en un cartel que flota (sin girar)
const itemObj = (k) => { const TH = T();
  // G.FZ_OBJ.model(k) → { obj, tick(t, dt), dispose() } (hilo «Objetos de premio en 3D», fiesta-objetos.js)
  try { if (G.FZ_OBJ && G.FZ_OBJ.model) { const m = G.FZ_OBJ.model(k); if (m && m.obj && m.obj.isObject3D) { const w = fitObj(m.obj, 2.0); w.userData.tick = m.tick; w.userData.fzpOwn = () => { try { m.dispose && m.dispose(); } catch (e) { } }; return w; } } } catch (e) { console.warn('FZ_OBJ.model', e); }
  const tex = new TH.TextureLoader().load(`img/fiesta/items/${k}.webp`); tex.colorSpace = 'srgb'; const mat = new TH.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }); const sp = new TH.Sprite(mat); sp.scale.set(1.9, 1.9, 1);
  const g = new TH.Group(); g.add(sp); g.userData.flat = true; g.userData.fzpOwn = () => { tex.dispose(); mat.dispose(); }; return g; };

// ---------- capa HTML ----------
const IT = (k) => G.FZ_ITEMS[k] || { n: k, d: '' };
const coin = '<em class="fz-coin"></em>';
const overlay = (p, top, low, title) => { const o = document.createElement('div'); o.className = 'fzpc';
  o.innerHTML = `<i class="fzpc-lb t"></i><i class="fzpc-lb b"></i>
  <div class="fzpc-card"><div class="fzpc-emb"><b>賞</b></div><h3>${title}</h3>
    <div class="fzpc-stage"></div>
    <div class="fzpc-lbl">${[['Inténtalo', `3 fichas`], ['¡Bien!', IT(low).n], ['¡Muy bien!', IT(top).n]].map(([a, b], k) => `<div class="z${k}"><em>${a}</em><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="fzpc-meter"><div class="fzpc-tr"><i class="z0"></i><i class="z1"></i><i class="z2"></i><b class="fill"></b><s class="sh"></s></div><u class="mk"></u><span class="tk t1"></span><span class="tk t2"></span></div>
    <div class="fzpc-go"></div><div class="fzpc-seal"></div></div>
  <div class="fzpc-tanu"><img src="img/fiesta/pj-cut/tanuki-luz.webp" alt="" draggable="false"><div class="fzpc-say"><b>Tanuki</b><p></p></div></div>
`;
  document.getElementById('fzov').appendChild(o);
  // en las orejas de la barra: pequeños emblemas de pedestal de color (sin emojis)
  return o; };
const typeIn = async (o, html, cps = 38) => { const p = o.querySelector('.fzpc-say p'); p.innerHTML = html; const txt = p.textContent; const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const nodes = []; while (tw.nextNode()) nodes.push([tw.currentNode, tw.currentNode.textContent]); nodes.forEach(([n]) => n.textContent = '');
  o.querySelector('.fzpc-tanu').classList.add('talk'); const tot = nodes.reduce((a, [, x]) => a + x.length, 0), t0 = performance.now(); let shown = -1;
  while (o.isConnected) { const n = o._skip ? tot : Math.min(tot, Math.floor((performance.now() - t0) / 1000 * cps)); if (n !== shown) { let left = n; nodes.forEach(([nd, x]) => { nd.textContent = x.slice(0, Math.max(0, left)); left -= x.length; }); if (!llamada && ((n / 6) | 0) !== ((shown / 6) | 0)) tone(520 + (n % 5) * 40, 0, .042, 'sine', .008); shown = n; } if (n >= tot) break; await sleep(30); }
  o.querySelector('.fzpc-tanu').classList.remove('talk'); return txt; };
const waitBtn = (o, label, i, cpuMs = 2200) => new Promise(res => { const go = o.querySelector('.fzpc-go'); if (!human(i)) { setTimeout(res, cpuMs); return; }
  go.innerHTML = `<button class="btn fzq-b fzpc-b">${label}</button>`; const b = go.querySelector('button'); b.onclick = () => { tone(880, 0, .12, 'sine', .06); res(); }; try { b.focus({ preventScroll: true }); } catch (e) { } });
const close = async (o, st) => { silencio(o); o.classList.add('out'); await sleep(380); if (st) st.free(); o.remove(); };
const camOn = (i) => { const s = S(); if (!s) return; const p = s.pl[i]; try { s.st.look(p.obj.position.clone().add(new (T().Vector3)(0, 1, 0)), 6.5, 3.2); } catch (e) { } };
const setMeter = (o, v) => { o.querySelector('.fzpc-tr .fill').style.width = (v * 100) + '%'; o.querySelector('.fzpc-meter .mk').style.left = (v * 100) + '%'; };
const litLbl = (o, k, on = true) => { const e = o.querySelector(`.fzpc-lbl .z${k}`), z = o.querySelector(`.fzpc-tr .z${k}`); e && e.classList.toggle('on', on); z && z.classList.toggle('on', on); };
const stamp = (o, ch, cls) => { const s = o.querySelector('.fzpc-seal'); s.className = 'fzpc-seal ' + cls; s.innerHTML = `<b>${ch}</b>`; void s.offsetWidth; s.classList.add('fzpc-sgo'); taiko(0, .26); };

// ---------- antes: qué puedes ganar ----------
const intro = async (i, top, low) => { const s = S(); if (!s) return; const p = s.pl[i]; preload(); camOn(i); const J = G.FZ_JUICE;
  const o = overlay(p, top, low, '¡Casilla de premio!'); const st = stage(o.querySelector('.fzpc-stage'), low, top);
  taiko(0, .24); taiko(.18, .16); whoosh(.05); say('premio', 1, o); if (st) st.rise(250);
  try { G.FZK.act(p.obj, 'cheer', 1.6); } catch (e) { }
  [0, 1, 2].forEach(k => setTimeout(() => bell([523, 659, 784][k], 0, .36, .024), 450 + k * 220)); await sleep(1100);
  // Tanuki explica (corto)
  const tx = typeIn(o, `<b>${esc(p.name)}</b>, este juego es solo tuyo. Si te va <i class="s">bien</i>, ganas <b>${esc(IT(low).n)}</b>. ¡Si te va <i class="g">muy bien</i>, te llevas <b>${esc(IT(top).n)}</b>!`);
  // la barra hace una pasada de muestra y enciende cada pedestal
  await sleep(500); const t0 = performance.now(), D = 1700; let lastZ = 0;
  await new Promise(res => { const f = () => { if (!o.isConnected) return res(); const q = Math.min(1, (performance.now() - t0) / D), v = ease.io(q); setMeter(o, v); const z = v >= ZONES[2] ? 2 : v >= ZONES[1] ? 1 : 0; if (z !== lastZ) { lastZ = z; st && st.light(z); litLbl(o, z); bell([659, 988][z - 1], 0, .5, .05); } if (q < 1) requestAnimationFrame(f); else res(); }; litLbl(o, 0); st && st.light(0, .6); f(); });
  await sleep(250); o.querySelector('.fzpc-meter').classList.add('reset'); setMeter(o, 0); [0, 1, 2].forEach(k => { st && st.light(k, .35); litLbl(o, k, false); }); await tx;
  J && J.sparkle && J.sparkle();
  await waitBtn(o, '¡A jugar!', i, 1800); o._skip = true; await close(o, st); };

// ---------- después: la barra se llena, Tanuki felicita y entrega ----------
const result = async (i, r, top, low) => { const s = S(); if (!s) return null; const p = s.pl[i], k = r >= .7 ? top : r >= .35 ? low : null, J = G.FZ_JUICE; camOn(i);
  const o = overlay(p, top, low, `¿Cómo te fue, ${esc(p.name)}?`); o.classList.add('fzpc-res'); const st = stage(o.querySelector('.fzpc-stage'), low, top); if (st) st.rise(0);
  [0, 1, 2].forEach(z => st && st.light(z, .2)); say('veamos', 1, o); typeIn(o, 'Veamos… ¿cómo te fue?'); await sleep(1300);
  const stop = J && J.drum ? J.drum() : () => { }; const goal = Math.max(.03, Math.min(1, r)), D = 1500 + goal * 2200, t0 = performance.now(); let last = -1, lastZ = -1;
  await new Promise(res => { const f = () => { if (!o.isConnected) return res(); const q = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - q, 2.4), v = goal * e; setMeter(o, v); const n = Math.floor(v * 24); if (n !== last) { last = n; tone(380 + n * 34, 0, .065, 'triangle', .018); }
      const z = v >= ZONES[2] ? 2 : v >= ZONES[1] ? 1 : 0; if (z !== lastZ) { if (lastZ >= 0) { st && st.light(lastZ, .25); litLbl(o, lastZ, false); } lastZ = z; st && st.light(z, 1); litLbl(o, z); if (z) { bell([659, 988][z - 1], 0, .7, .07); J && J.flash && J.flash(90, z === 2 ? '#fff3b0' : '#ffffff'); o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump'); } }
      if (q < 1) requestAnimationFrame(f); else res(); }; f(); });
  stop(); o.querySelector('.fzpc-meter').classList.add('done'); await sleep(690); const z = k ? (k === top ? 2 : 1) : 0;
  [0, 1, 2].forEach(j => { if (j !== z) { st && st.light(j, 0); litLbl(o, j, false); } }); st && st.focus(z);
  if (k) { const gold = z === 2; o.classList.add(gold ? 'fzpc-gold' : 'fzpc-silver'); J && J.flash && J.flash(160, gold ? '#fff3b0' : '#ffffff'); stamp(o, gold ? '見事' : '良', gold ? 'fzpc-sg' : 'fzpc-ss');
    // Dos notas de entrada, respuesta de campanas tras la palabra acentuada.
    [523, 784].forEach((f, j) => tone(f, j * .085, .22, 'triangle', .055));
    (gold ? [784, 988, 1175, 1568] : [659, 784, 1047]).forEach((f, j) =>
      bell(f, (gold ? .97 : .75) + j * .08, .36, .034));
    say(gold ? 'mayor' : 'bien', 1, o);
    try { G.FZK.act(p.obj, 'cheer', 2); s.st.confetti && s.st.confetti(p.obj.position.clone().add(new (T().Vector3)(0, 3, 0)), gold ? 80 : 40); } catch (e) { }
    await typeIn(o, gold ? `¡Felicidades, <b>${esc(p.name)}</b>! ¡Lo hiciste increíble! Aquí tienes el premio mayor: <b>${esc(IT(k).n)}</b>.` : `¡Bien hecho, <b>${esc(p.name)}</b>! Te ganaste <b>${esc(IT(k).n)}</b>. ¡Aquí tienes!`);
    await waitBtn(o, 'Recibir premio', i, 1600); tone(1047, 0, .2, 'triangle', .06); whoosh(); if (st) await st.fly(z); }
  else { o.classList.add('fzpc-try'); tone(494, 0, .24, 'triangle', .045, 440); bell(587, .98, .4, .032); say('casi', 1, o);
    await typeIn(o, `¡Uy, casi, <b>${esc(p.name)}</b>! Esta vez no alcanzó, pero te doy <b>3 fichas</b> ${coin} por intentarlo. ¡La próxima seguro lo logras!`);
    await waitBtn(o, 'Seguir', i, 1600); }
  o._skip = true; await close(o, st); return k; };

// ---------- conectar ----------
const hook = () => { const J = G.FZ_JUICE; if (!J || !J.prize) return false; if (J.prize._fzp) return true; const old = { intro: J.prize.intro, result: J.prize.result };
  J.prize.intro = (...a) => off() || !T() ? old.intro(...a) : intro(...a).catch(e => { silencio(); console.error('fzpc intro', e); document.querySelectorAll('.fzpc').forEach(x => x.remove()); });
  J.prize.result = (...a) => off() || !T() ? old.result(...a) : result(...a).catch(e => { silencio(); console.error('fzpc result', e); document.querySelectorAll('.fzpc').forEach(x => x.remove()); const r = a[1]; return r >= .7 ? a[2] : r >= .35 ? a[3] : null; });
  J.prize._fzp = true; return true; };
if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 40) clearInterval(t); }, 250); }
G.FZ_PREMIO = { intro, result, say };
})();
