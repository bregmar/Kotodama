// Kotodama RPG: «El Nombre del Silencio» (pedido de Mario, 2026-12-19).
// RPG por capítulos con historia propia (estilo Rothfuss: un monje cuenta su vida en tres noches) y batallas de
// escuadrones al estilo Unicorn Overlord: dos filas (adelante / atrás), cada personaje corre hacia su objetivo, golpea y
// regresa; habilidades activas por turno y pasivas automáticas (cubrir, contraatacar, curar, esquivar).
// Idioma: en el modo «Con idioma» el ataque Kotodama se carga contestando palabras del idioma que cada quien estudia
// (cuentan como repaso) y los capítulos se abren al ir haciendo lecciones; en «Solo jugar» el Kotodama es de puntería.
// Datos de la historia: rpg-historia.js (window.KRPG). Guardado: P.rpg (se une en core2.js mergeP0).
// Personajes 3D: los mismos de la Fiesta (G._fzPjMon, animados) y criaturas de la Arena para las sombras.
(function () {
  const K = window.K; if (!K) return; const G = K.games = K.games || {};
  const T = () => window.THREE; const D = () => window.KRPG;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise(r => setTimeout(r, ms / (R.fast || 1)));
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S = (n, ...a) => { try { K.sfx && K.sfx[n] && K.sfx[n](...a); } catch (e) { } };
  const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;

  // ---------------- sonidos propios (sintetizados) ----------------
  const ac = () => (K.sfx && K.sfx.on && K.ac ? K.ac() : null);
  const SX = {
    noise(t0, dur, vol, f0, f1, q = 1) { const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; const t = a.currentTime + t0; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(a.destination); s.start(t); },
    tone(t0, dur, vol, f0, f1, type = 'sine') { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05); },
    whoosh() { SX.noise(0, .28, .25, 600, 2400, .8); },
    slash() { SX.noise(0, .18, .35, 5000, 1200, 1.2); SX.tone(0, .12, .06, 1800, 900, 'sawtooth'); },
    hit(big) { SX.noise(0, big ? .35 : .2, big ? .7 : .45, 900, 120, .7); SX.tone(0, big ? .3 : .18, big ? .5 : .3, big ? 140 : 200, 50, 'sine'); },
    guard() { SX.tone(0, .25, .25, 1200, 1100, 'triangle'); SX.tone(.01, .3, .15, 2400, 2300, 'sine'); SX.noise(0, .1, .2, 3000, 2000, 2); },
    magic() { [0, .05, .1, .15].forEach((t, i) => SX.tone(t, .4, .08, 600 + i * 300, 1400 + i * 200, 'triangle')); },
    fire() { SX.noise(0, .6, .4, 400, 1600, .6); SX.tone(0, .4, .15, 120, 60, 'sawtooth'); },
    bolt() { SX.noise(0, .5, .8, 3000, 200, .5); SX.tone(0, .35, .3, 90, 40, 'square'); },
    water() { SX.noise(0, .5, .35, 1200, 300, .9); SX.tone(.05, .3, .1, 500, 900, 'sine'); },
    heal() { [523, 659, 784, 1047].forEach((f, i) => SX.tone(i * .08, .5, .08, f, f * 1.01, 'sine')); },
    ko() { SX.tone(0, .6, .3, 300, 60, 'triangle'); SX.noise(.1, .4, .3, 400, 100, .6); },
    gong() { SX.tone(0, 2.4, .35, 110, 104, 'sine'); SX.tone(0, 1.8, .18, 220, 214, 'sine'); SX.tone(0, 1.2, .08, 331, 320, 'triangle'); },
    taiko() { SX.tone(0, .35, .7, 90, 45, 'sine'); SX.noise(0, .08, .3, 300, 100, .5); },
    text() { SX.tone(0, .04, .025, 900 + Math.random() * 200, 800, 'triangle'); },
    shing() { SX.tone(0, .9, .14, 2600, 2500, 'sine'); SX.tone(0, .9, .1, 3900, 3800, 'sine'); SX.noise(0, .25, .15, 7000, 4000, 2); }
  };

  // ---------------- guardado ----------------
  const R = { fast: 1 }; // estado de la sesión
  const save = () => { try { R.P.rpg.t = Date.now(); K.save && K.save(); } catch (e) { console.warn('rpg save', e); } };
  const st = (P) => { const s = P.rpg = P.rpg || {}; s.v = 1; s.ch = s.ch || 0; s.st = s.st || 0; s.xp = s.xp || {}; s.team = s.team || null; s.ryo = s.ryo || 0; s.om = s.om || {}; s.inv = s.inv || {}; s.won = s.won || {}; s.words = s.words || { ok: 0, n: 0 }; s.join = s.join || []; s.gone = s.gone || []; s.keys = s.keys || {}; s.rel = s.rel || {}; s.seal = s.seal || {}; for (const [k, v] of Object.entries(D().KEYS || {})) if (s.ch > v.at) s.keys[k] = 1; if (!s.join.length) { s.join = ['kaito']; s.team = { kaito: [0, 1] }; } return s; };
  const prac = (P) => { const x = P.stats || {}; return x.prac !== undefined ? x.prac : (x.lessons || 0); };

  // ---------------- niveles y estadísticas ----------------
  const ELN = { fire: 'fuego', water: 'agua', bolt: 'rayo', wind: 'viento', slash: 'espada', claw: 'garras', impact: 'golpes de sumo', kotodama: 'el Kotodama' };
  const XPN = (lv) => Math.round(36 * Math.pow(lv, 1.42)); // experiencia para pasar de lv a lv+1
  const lvOf = (xp) => { let lv = 1; while (lv < 60 && xp >= XPN(lv)) { xp -= XPN(lv); lv++; } return { lv, rest: xp, need: XPN(lv) }; };
  const statsAt = (b, lv, k = 1) => { const g = (lv - 1); return { hp: Math.round(b.hp * (1 + .115 * g) * k), atk: Math.round(b.atk * (1 + .095 * g) * (k > 1 ? 1 + (k - 1) * .35 : 1)), def: Math.round(b.def * (1 + .09 * g)), mag: Math.round((b.mag || b.atk) * (1 + .095 * g)), spd: Math.round(b.spd * (1 + .035 * g)) }; };
  const omOf = (id) => { const O = D().OMAMORI; return O[R.S.om[id]] || null; };
  const heroUnit = (id) => { const H = D().HEROES[id], L = lvOf(R.S.xp[id] || 0), s = statsAt(H.b, L.lv), om = omOf(id);
    if (om) for (const [k, v] of Object.entries(om.b)) s[k] = Math.round(s[k] * (1 + v));
    const rid = Object.keys(R.S.rel || {}).find(r => R.S.rel[r] === id), rl = rid && (D().RELICS || {})[rid]; if (rl) for (const [k, v] of Object.entries(rl.b)) s[k] = Math.round(s[k] * (1 + v));
    return { id, hero: 1, side: 0, n: H.n, m: H.m, c: H.c, kan: H.kan, lv: L.lv, max: s.hp, hp: s.hp, atk: s.atk, def: s.def, mag: s.mag, spd: s.spd,
      sk: H.sk.filter(x => x[1] <= L.lv).map(x => x[0]), pas: (H.pas || []).filter(x => (x[1] || 1) <= L.lv).map(x => x[0] || x), ult: H.ult, om: om && om.id }; };
  const foeUnit = (f, lvAdd = 0) => { const E = D().FOES[f[0]], lv = Math.max(1, (f[1] || 1) + lvAdd), s = statsAt(E.b, lv, E.boss ? (E.k || 2.6) : 1);
    return { id: f[0], side: 1, n: E.n, m: E.m, c: E.c || '#7b3fbf', kan: E.kan || '影', lv, max: s.hp, hp: s.hp, atk: s.atk, def: s.def, mag: s.mag, spd: s.spd, sk: E.sk.slice(), pas: (E.pas || []).slice(), boss: !!E.boss, h: E.h || (E.boss ? 2.4 : 1.4), tint: E.tint, row: f[2] || 0, col: f[3] == null ? 1 : f[3], lines: E.lines, ultHp: E.ult, weak: E.weak, charge: E.charge, turns: 0 }; };

  // =====================================================================
  //                       ESCENARIO 3D (un solo renderer)
  // =====================================================================
  const Stage = {
    make() { const TH = T(); if (Stage.R) return Stage; const cv = document.createElement('canvas'); cv.className = 'rp-cv';
      let Rr; try { Rr = new TH.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
      Rr.shadowMap.enabled = true; Rr.shadowMap.type = TH.PCFSoftShadowMap; Rr.toneMapping = TH.ACESFilmicToneMapping; Rr.toneMappingExposure = 1.02; if (TH.SRGBColorSpace) Rr.outputColorSpace = TH.SRGBColorSpace;
      Stage.R = Rr; Stage.cv = cv; Stage.cam = new TH.PerspectiveCamera(36, 1, .1, 900); Stage.st = { cam: Stage.cam, camT: null, upd: [], s: null };
      Stage.camGoal = { p: new TH.Vector3(0, 3.6, 13), t: new TH.Vector3(0, 1.1, 0), k: 3 }; Stage.camAt = new TH.Vector3(0, 1.1, 0); Stage.shake = 0; Stage.slow = 1; Stage.hold = 0;
      Stage.tw = []; Stage.anims = new Set(); Stage.t = 0; Stage.resize(); Stage._rs = () => Stage.resize(); window.addEventListener('resize', Stage._rs);
      const loop = (now) => { if (!Stage.R) return; Stage.raf = requestAnimationFrame(loop); const last = Stage.last || now; Stage.last = now; let dt = Math.min(.05, (now - last) / 1000);
        if (Stage.paused) return; if (Stage.hold > 0) { Stage.hold -= dt; dt *= .04; } dt *= Stage.slow * (R.fast || 1); Stage.t += dt;
        try { Stage.step(dt); } catch (e) { console.warn('rpg step', e); } };
      Stage.raf = requestAnimationFrame(loop); return Stage; },
    resize() { const TH = T(); if (!Stage.R) return; const w = innerWidth, h = innerHeight; let pr = Math.min(window.devicePixelRatio || 1, 2); if (w * h * pr * pr > 3.2e6) pr = Math.sqrt(3.2e6 / (w * h)); Stage.R.setPixelRatio(pr); Stage.R.setSize(w, h, false);
      Stage.portrait = h > w; Stage.cam.fov = Stage.portrait ? 50 : 36; Stage.cam.aspect = w / h; Stage.cam.updateProjectionMatrix(); },
    step(dt) { const TH = T(), st = Stage.st, sc = st.s; if (!sc) return;
      for (const f of st.upd.slice()) try { f(Stage.t, dt); } catch (e) { }
      Stage.tw = Stage.tw.filter(tw => { tw.e += dt; const k = Math.min(1, tw.e / tw.d); try { tw.f(tw.ease ? tw.ease(k) : k, dt); } catch (e) { } if (k >= 1) { tw.done && tw.done(); return false; } return true; });
      for (const a of Stage.anims) { try { if (a(dt) === false) Stage.anims.delete(a); } catch (e) { Stage.anims.delete(a); } }
      // cámara: sigue su meta con suavidad, más temblor
      const g = Stage.camGoal, c = Stage.cam, kk = 1 - Math.exp(-dt * g.k); c.position.lerp(g.p, kk); Stage.camAt.lerp(g.t, kk);
      if (Stage.shake > 0) { Stage.shake = Math.max(0, Stage.shake - dt * 2.6); const s = Stage.shake * Stage.shake * .35; c.position.x += rnd(-s, s); c.position.y += rnd(-s, s); }
      c.lookAt(Stage.camAt); Stage.R.render(sc, c); Stage.onFrame && Stage.onFrame(dt); },
    tween(d, f, ease, done) { return new Promise(res => Stage.tw.push({ e: 0, d: Math.max(.001, d), f, ease, done: () => { done && done(); res(); } })); },
    // posición de un punto 3D en la pantalla (px)
    toScreen(v) { const p = v.clone().project(Stage.cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, z: p.z }; },
    dispose() { cancelAnimationFrame(Stage.raf); window.removeEventListener('resize', Stage._rs); Stage.clearScene(); Chars.clear(); try { Stage.R.dispose(); Stage.R.forceContextLoss(); } catch (e) { } Stage.cv && Stage.cv.remove(); Stage.R = null; Stage.st = null; Stage.cv = null; },
    // libera lo que no es personaje (los personajes se reusan entre escenas)
    clearScene() { const sc = Stage.st && Stage.st.s; if (!sc) return; Chars.detachAll(); const seen = new Set();
      sc.traverse(o => { if (o.userData && o.userData.rpKeep) return; if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
        const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { if (seen.has(m)) return; seen.add(m); for (const k in m) { const v = m[k]; if (v && v.isTexture && !v.userData.rpKeep) v.dispose(); } m.dispose(); }); });
      if (sc.background && sc.background.isTexture) sc.background.dispose(); Stage.st.s = null; Stage.st.upd.length = 0; Stage.anims.clear(); Stage.tw.length = 0; }
  };

  // escenario por lugar: cielo, suelo, piezas japonesas al fondo (G.FZ_LUJO / G.FZ_FX2)
  const buildScene = (set = {}) => { const TH = T(); Stage.clearScene(); const sc = new TH.Scene(); Stage.st.s = sc;
    const hemi = new TH.HemisphereLight(0xffffff, 0x887766, 1.1); sc.add(hemi);
    const sun = new TH.DirectionalLight(0xffffff, 2.2); sun.position.set(6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(LOW() ? 1024 : 2048, LOW() ? 1024 : 2048); const s = sun.shadow.camera; s.left = -12; s.right = 12; s.top = 9; s.bottom = -9; s.near = 1; s.far = 50; sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sc.add(sun); sc.add(sun.target);
    const floor = new TH.Mesh(new TH.PlaneGeometry(60, 60), new TH.MeshStandardMaterial({ color: new TH.Color(set.floor || '#8fb36a'), roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const L = G.FZ_LUJO; let ctx = null;
    if (L && L.world) ctx = L.world(Stage.st, sc, set.sky || 'haru', { c: new TH.Vector3(0, 0, -2), back: new TH.Vector3(0, 0, -1), fuji: set.fuji, floorKind: set.floorKind, parts: set.parts, groundCol: set.ground, banks: set.banks, P: set.P });
    if (!ctx) { sc.background = new TH.Color(set.bgc || '#9cc8f0'); sc.fog = new TH.Fog(sc.background, 30, 160); }
    Stage.ctx = ctx; try { props(ctx, sc, set.props || []); } catch (e) { console.warn('rpg props', e); }
    if (set.tint) { sc.fog && sc.fog.color.set(set.tint); }
    if (set.dark) { hemi.intensity = .55; sun.intensity = 1.1; }
    return sc; };
  const props = (ctx, sc, list) => { const TH = T(), X2 = G.FZ_FX2, L = G.FZ_LUJO; if (!X2 || !ctx) return;
    const put = (o, x, z, ry = 0, s = 1) => { if (!o) return; o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); sc.add(o); return o; };
    for (const p of list) { const [k, a = {}] = Array.isArray(p) ? p : [p];
      if (k === 'templo') put(X2.hall({ w: 7, d: 5, h: 2.2, roof: a.roof || 0x3b4450 }), a.x || 0, a.z || -13, 0, a.s || 1.3);
      else if (k === 'pagoda') put(X2.pagoda(a.n || 5, {}), a.x || 9, a.z || -16, 0, a.s || 1.1);
      else if (k === 'puerta') put(X2.gate({}), a.x || 0, a.z || -9, 0, a.s || 1.2);
      else if (k === 'torii') { const n = a.n || 1; for (let i = 0; i < n; i++) L.torii(ctx, (a.x || 0) + (a.dx || 0) * i, (a.z || -8) - (a.dz || 0) * i, a.s || 1.8, 0, a.c); }
      else if (k === 'toro') (a.pts || [[-6, -6], [6, -6]]).forEach(([x, z]) => L.toro(ctx, x, z, a.s || 1.1));
      else if (k === 'casas') { for (let i = 0; i < (a.n || 6); i++) { const x = (i - (a.n || 6) / 2 + .5) * 4.2 + rnd(-.6, .6); put(X2.house({ roof: pick([0x3b4450, 0x4a4040, 0x34404a]) }), x, (a.z || -11) - rnd(0, 2.5), rnd(-.2, .2), rnd(1.1, 1.4)); } }
      else if (k === 'puestos') { for (let i = 0; i < (a.n || 5); i++) put(X2.stall(pick([0xe0392b, 0x2b6be0, 0xe0a42b, 0x8a3be0])), (i - (a.n || 5) / 2 + .5) * 3.6, a.z || -7.5, 0, 1.15); }
      else if (k === 'farolitos') { const z = a.z || -6.5; L.string(ctx, new TH.Vector3(-14, 3.4, z), new TH.Vector3(14, 3.4, z), 15, {}); }
      else if (k === 'bambu') L.bamboo(ctx, L.scatter(ctx, a.n || 40, -1.3, 1.3, 9, 22, .9, 1.4));
      else if (k === 'castillo') L.castle(ctx, a.th || .3, a.R || 60, a.s || 1);
      else if (k === 'lago') L.lake(ctx, a.x || 0, a.z || -12, a.w || 40, a.d || 9, {});
      else if (k === 'pueblo') L.village(ctx, a.n || 14, -1.1, 1.1, 22, 40);
      else if (['sakura', 'maple', 'pine', 'cedar', 'bush', 'rocks'].includes(k)) L.forest(ctx, k, L.scatter(ctx, a.n || 26, a.th0 ?? -1.35, a.th1 ?? 1.35, a.R0 || 9, a.R1 || 26, a.s0 || 1.1, a.s1 || 1.8), { cast: true });
      else if (k === 'linea') { const kind = a.k || 'pine'; const pts = []; for (let i = 0; i < (a.n || 9); i++) pts.push([-16 + i * 32 / ((a.n || 9) - 1) + rnd(-1, 1), (a.z || -7) - rnd(0, 2), rnd(1.2, 1.7), rnd(0, 6.28)]); L.forest(ctx, kind, pts, { cast: true }); }
      else if (k === 'kurotorii') { for (let i = 0; i < (a.n || 9); i++) L.torii(ctx, -12 + i * 3, -7.5 - (i % 2) * .4, 1.6, 0, 0xe8453c); }
      else if (k === 'niebla') { sc.fog && (sc.fog.near = a.n || 8, sc.fog.far = a.f || 70); }
      else if (k === 'agua') { const w = new TH.Mesh(new TH.PlaneGeometry(80, 80), new TH.MeshStandardMaterial({ color: a.c || 0x2a7fd0, roughness: .15, metalness: .2, transparent: true, opacity: .85 })); w.rotation.x = -Math.PI / 2; w.position.y = a.y || .02; w.position.z = a.z || -40; sc.add(w); }
    } };

  // =====================================================================
  //                       PERSONAJES 3D
  // =====================================================================
  const NPC = ['mono', 'shafu', 'yukata', 'abuelo'];
  const Chars = { pool: new Map(), live: new Set(),
    async get(m, h = 1.45, opt = {}) { const key = m + '|' + h.toFixed(2) + '|' + (opt.tint || ''); let arr = this.pool.get(key); if (!arr) this.pool.set(key, arr = []);
      let o = arr.find(x => !x.parent && !this.live.has(x)); if (!o) { o = await this.make(m, h, opt); if (!o) return null; o.userData.rpKey = key; arr.push(o); }
      this.live.add(o); o.visible = true; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.userData.rpGone = 0; o.traverse(x => { x.userData.rpKeep = 1; }); return o; },
    async make(m, h, opt) { const TH = T(); let o = null;
      if (m.startsWith('c:')) o = await creature(m.slice(2), h);
      else if (G._fzPjMon) { try { o = await G._fzPjMon(m, h); } catch (e) { console.warn('rpg pj', m, e); } }
      if (!o) return null; o.userData.h = h; o.userData.noFace = 1; o.userData.m = m;
      o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = false; } });
      if (opt.tint) tintObj(o, opt.tint); return o; },
    detachAll() { for (const o of this.live) { o.parent && o.parent.remove(o); o.userData.flash = null; } this.live.clear(); },
    clear() { this.detachAll(); this.pool.clear(); }
  };
  // tinte de sombra (los corrompidos por el Silencio) o de jefe
  const tintObj = (o, t) => { const TH = T(); const c = new TH.Color(t === 'kage' ? '#6b4a9a' : t === 'mugon' ? '#55506a' : t === 'oro' ? '#ffd27a' : t), em = new TH.Color(t === 'kage' ? '#2a0a4a' : t === 'mugon' ? '#140a24' : '#000');
    o.traverse(x => { if (!x.isMesh || !x.material) return; const ms = Array.isArray(x.material) ? x.material : [x.material]; const nm = ms.map(m => { const n = m.clone(); if (n.color) n.color.multiply(c); if (n.emissive) n.emissive.copy(em); return n; }); x.material = Array.isArray(x.material) ? nm : nm[0]; }); };
  // criatura de la Arena (sin esqueleto): se anima moviendo todo el cuerpo
  const CRE = new Map();
  const creature = async (id, h) => { const TH = T(); if (!TH.GLTFLoader) return null;
    if (!CRE.has(id)) CRE.set(id, new Promise(res => { const Ld = new TH.GLTFLoader(); if (TH.MeshoptDecoder) Ld.setMeshoptDecoder(TH.MeshoptDecoder);
      Ld.load('img/arena3d/' + id + '.glb', g => { try { K.stripBase && K.stripBase(g.scene); } catch (e) { } res(g.scene); }, undefined, () => res(null)); }));
    const src = await CRE.get(id); if (!src) return null; const m = src.clone(true); m.traverse(x => { if (x.isMesh && x.material) x.material = x.material.clone(); });
    const g = new TH.Group(), pv = new TH.Group(), body = new TH.Group(); const bx = new TH.Box3().setFromObject(m), sz = bx.getSize(new TH.Vector3()), ct = bx.getCenter(new TH.Vector3()), s0 = h / (sz.y || 1);
    m.scale.setScalar(s0); m.position.set(-ct.x * s0, -bx.min.y * s0, -ct.z * s0); const yaw = ((K.YAW && K.YAW[id]) || 0) * Math.PI / 180; const turn = new TH.Group(); turn.rotation.y = -Math.PI / 2 + yaw; turn.add(m); body.add(turn); pv.add(body); g.add(pv);
    // animación procedural: respira, embiste, se sacude, cae
    const U = g.userData; U.h = h; U.cre = 1; let act = null, at = 0, ph = Math.random() * 6;
    U.act = (n) => { act = n; at = 0; if (n === 'fall') U.down = 1; };
    U.has = (n) => ['punch', 'hurt', 'fall', 'throw', 'cheer', 'jump'].includes(n);
    U.mood = () => { }; U.force = () => { };
    U.tick = (dt) => { ph += dt; at += dt; let sy = 1 + Math.sin(ph * 2.4) * .025, sx = 1 - Math.sin(ph * 2.4) * .012, rx = 0, rz = 0, y = 0, z = 0;
      const mv = U.mv || 0; if (mv > .4) { y = Math.abs(Math.sin(ph * 14)) * .16 * h; rx = .12; }
      if (act === 'punch' || act === 'throw') { const k = at / .55; if (k < 1) { const e = Math.sin(k * Math.PI); z = e * .45 * h; rx = e * .35; sy = 1 + e * .12; sx = 1 - e * .06; } else act = null; }
      else if (act === 'hurt') { const k = at / .5; if (k < 1) { z = -Math.sin(k * Math.PI) * .25 * h; rz = Math.sin(at * 40) * .12 * (1 - k); sy = 1 - .18 * (1 - k); sx = 1 + .1 * (1 - k); } else act = null; }
      else if (act === 'cheer' || act === 'jump') { const k = at / .7; if (k < 1) { y = Math.sin(k * Math.PI) * .5 * h; sy = 1 + .1 * Math.sin(k * Math.PI); } else act = null; }
      if (U.down) { const k = Math.min(1, at / .7); rz = k * 1.45; y = 0; sy = 1; sx = 1; }
      body.position.set(0, y, z); body.rotation.set(rx, 0, rz); body.scale.set(sx, sy, sx); };
    return g; };
  const act = (o, n, secs) => { if (!o) return; const U = o.userData; if (U.cre) return U.act(n); U.act && U.act(n, secs); };
  const mood = (o, n, secs) => { try { o && o.userData.mood && o.userData.mood(n, secs); } catch (e) { } };

  // aura oscura bajo las sombras / aura dorada del Kotodama
  let auraTex = null; const aura = (o, col = '#7a3cff', s = 1.6) => { const TH = T(); if (!auraTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); auraTex = new TH.CanvasTexture(c); auraTex.userData.rpKeep = 1; }
    const m = new TH.Mesh(new TH.PlaneGeometry(s, s), new TH.MeshBasicMaterial({ map: auraTex, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .8 })); m.rotation.x = -Math.PI / 2; m.position.y = .03; return m; };

  // =====================================================================
  //                       EFECTOS
  // =====================================================================
  const texCache = {}; const ctex = (k, f, w = 256, h = 256) => { if (texCache[k]) return texCache[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.userData.rpKeep = 1; return texCache[k] = t; };
  const TX = {
    slash: () => ctex('slash', (g, w, h) => { g.translate(w / 2, h / 2); for (let i = 0; i < 26; i++) { const k = i / 26; g.strokeStyle = `rgba(255,${230 - k * 60},${200 - k * 120},${(1 - k) * .5})`; g.lineWidth = 18 * (1 - k) + 2; g.beginPath(); g.arc(0, 0, 100 - i * .6, -2.4 + k * .3, .2 - k * .2); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 100, -2.2, .1); g.stroke(); }),
    spark: () => ctex('spark', (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,240,180,.9)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, 64, 64),
    ring: () => ctex('ring', (g, w) => { g.translate(w / 2, w / 2); const gr = g.createRadialGradient(0, 0, w * .3, 0, 0, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w / 2, 0, 7); g.fill(); }, 128, 128),
    claw: () => ctex('claw', (g, w, h) => { for (let i = 0; i < 3; i++) { const x = 70 + i * 55; const gr = g.createLinearGradient(x, 20, x + 40, 236); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, 'rgba(255,120,200,0)'); g.strokeStyle = gr; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 20); g.quadraticCurveTo(x + 30, 128, x + 20, 236); g.stroke(); } }),
    kanji: (ch, col) => ctex('kj' + ch + col, (g, w, h) => { g.font = '900 190px "Yuji Syuku","Hiragino Mincho ProN","Noto Serif JP",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 40; g.fillStyle = '#fff'; g.fillText(ch, w / 2, h / 2 + 8); g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = col; g.strokeText(ch, w / 2, h / 2 + 8); })
  };
  const FX = {
    add(o, life, upd) { const sc = Stage.st.s; if (!sc) return; sc.add(o); let t = 0; Stage.anims.add((dt) => { t += dt; const k = t / life; if (k >= 1 || !o.parent) { o.parent && o.parent.remove(o); o.geometry && o.geometry.dispose(); if (o.material) { o.material.dispose(); } o.children.forEach(c => { c.geometry && c.geometry.dispose(); c.material && c.material.dispose(); }); return false; } upd(k, dt); }); },
    sprite(tex, col, size, pos, add = true) { const TH = T(); const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: add ? TH.AdditiveBlending : TH.NormalBlending })); s.scale.setScalar(size); s.position.copy(pos); return s; },
    slash(pos, col = '#ffffff', s = 2.2, flip = 1, ang = 0) { const TH = T(); const m = new TH.Mesh(new TH.PlaneGeometry(s, s), new TH.MeshBasicMaterial({ map: TX.slash(), color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide }));
      m.position.copy(pos); m.rotation.z = ang + (flip < 0 ? Math.PI : 0); m.scale.x = flip; FX.add(m, .32, (k) => { m.material.opacity = 1 - k; m.rotation.z += .09 * flip; m.scale.setScalar(1 + k * .4); m.scale.x *= flip; }); },
    claw(pos, col = '#ff8ad8') { const TH = T(); const m = new TH.Mesh(new TH.PlaneGeometry(1.8, 1.8), new TH.MeshBasicMaterial({ map: TX.claw(), color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide })); m.position.copy(pos); FX.add(m, .35, (k) => { m.material.opacity = 1 - k; m.scale.setScalar(1 + k * .3); }); },
    sparks(pos, col = '#ffd27a', n = 16, sp = 5, life = .55, grav = 9) { const TH = T(); const g = new TH.BufferGeometry(), P = new Float32Array(n * 3), V = []; for (let i = 0; i < n; i++) { P.set([pos.x, pos.y, pos.z], i * 3); const a = rnd(0, 6.28), b = rnd(-.5, 1.2); V.push(new TH.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) + .4, Math.sin(a) * Math.cos(b)).multiplyScalar(sp * rnd(.4, 1))); }
      g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); const PA = g.attributes.position; const m = new TH.Points(g, new TH.PointsMaterial({ map: TX.spark(), color: col, size: .32, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); FX.add(m, life, (k, dt) => { for (let i = 0; i < n; i++) { V[i].y -= grav * dt; PA.array[i * 3] += V[i].x * dt; PA.array[i * 3 + 1] += V[i].y * dt; PA.array[i * 3 + 2] += V[i].z * dt; } PA.needsUpdate = true; m.material.opacity = 1 - k; }); },
    ring(pos, col = '#ffffff', s = 3, life = .45, flat = true) { const TH = T(); const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: TX.ring(), color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide })); m.position.copy(pos); if (flat) m.rotation.x = -Math.PI / 2; FX.add(m, life, (k) => { const e = 1 - Math.pow(1 - k, 3); m.scale.setScalar(.2 + e * s); m.material.opacity = 1 - k; }); },
    glow(pos, col, s = 1.5, life = .4) { const sp = FX.sprite(TX.spark(), col, s, pos); FX.add(sp, life, (k) => { sp.material.opacity = 1 - k; sp.scale.setScalar(s * (1 + k)); }); },
    bolt(to, col = '#bfe6ff') { const TH = T(); const pts = []; let p = to.clone().add(new TH.Vector3(rnd(-1, 1), 9, rnd(-.5, .5))); const n = 12; for (let i = 0; i <= n; i++) { const k = i / n; pts.push(p.clone().lerp(to, k).add(new TH.Vector3(i && i < n ? rnd(-.45, .45) : 0, 0, i && i < n ? rnd(-.3, .3) : 0))); }
      const g = new TH.BufferGeometry().setFromPoints(pts); const ln = new TH.Line(g, new TH.LineBasicMaterial({ color: col, transparent: true, blending: TH.AdditiveBlending })); FX.add(ln, .3, (k) => { ln.material.opacity = (1 - k) * (Math.random() < .5 ? 1 : .4); });
      for (let i = 1; i < pts.length; i += 2) FX.glow(pts[i], col, .9, .28); const g2 = new TH.BufferGeometry().setFromPoints(pts.map(p => p.clone().add(new TH.Vector3(.04, 0, .03)))); const l2 = new TH.Line(g2, new TH.LineBasicMaterial({ color: '#ffffff', transparent: true, blending: TH.AdditiveBlending })); FX.add(l2, .22, (k) => { l2.material.opacity = 1 - k; }); FX.glow(to, col, 3, .45); },
    // proyectil con estela (fuego zorro, agua, viento, plumas)
    shot(from, to, col, size = .9, dur = .38, arc = 1.2) { const TH = T(); return new Promise(res => { const sp = FX.sprite(TX.spark(), col, size, from); const sc = Stage.st.s; if (!sc) return res(); sc.add(sp); let t = 0, trail = 0;
      Stage.anims.add((dt) => { t += dt; const k = Math.min(1, t / dur); sp.position.lerpVectors(from, to, k); sp.position.y += Math.sin(k * Math.PI) * arc; trail += dt; if (trail > .025) { trail = 0; FX.glow(sp.position.clone(), col, size * .7, .3); }
        if (k >= 1) { sp.parent && sp.parent.remove(sp); sp.material.dispose(); res(); return false; } }); }); },
    heal(pos, col = '#7dffb0') { FX.ring(pos.clone().setY(.05), col, 2.4, .7); for (let i = 0; i < 10; i++) { const p = pos.clone().add(new (T().Vector3)(rnd(-.5, .5), rnd(0, .6), rnd(-.4, .4))); const sp = FX.sprite(TX.spark(), col, .35, p); const v = rnd(1.2, 2.2); FX.add(sp, .9, (k, dt) => { sp.position.y += v * dt; sp.material.opacity = 1 - k; }); } },
    kanji(pos, ch, col = '#ffcf4a', s = 3.2, life = 1.2) { const sp = FX.sprite(TX.kanji(ch, col), '#ffffff', s, pos, false); FX.add(sp, life, (k) => { sp.material.opacity = k < .15 ? k / .15 : 1 - Math.max(0, (k - .6) / .4); sp.scale.setScalar(s * (1 + .15 * k)); }); },
    pillar(pos, col, h = 5, life = .8) { const TH = T(); const m = new TH.Mesh(new TH.CylinderGeometry(.5, .9, h, 18, 1, true), new TH.MeshBasicMaterial({ color: col, transparent: true, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide })); m.position.copy(pos).setY(h / 2); FX.add(m, life, (k) => { m.material.opacity = (1 - k) * .7; m.scale.set(1 + k, 1, 1 + k); }); }
  };

  // =====================================================================
  //                       CAPA HTML (pantalla completa)
  // =====================================================================
  let ov = null, onKey = null;
  const mount = (cls, html) => { if (!ov) { ov = document.createElement('div'); document.body.appendChild(ov); document.body.classList.add('kx-game', 'rp-on'); K.inLesson = true; K.rpgOn = true;
      onKey = (e) => { if (!ov) return; if (e.key === 'Escape') { const b = ov.querySelector('[data-r=back]'); if (b) { e.preventDefault(); b.click(); } } else if ((e.key === 'Enter' || e.key === ' ') && R.onAdv) { e.preventDefault(); R.onAdv(); } }; window.addEventListener('keydown', onKey); }
    ov.className = 'rp ' + cls; ov.innerHTML = html; return ov; };
  const $ = (s) => ov && ov.querySelector(s), $$ = (s) => ov ? [...ov.querySelectorAll(s)] : [];
  const close = () => { R.onAdv = null; if (Stage.R) Stage.dispose(); if (ov) ov.remove(); ov = null; document.body.classList.remove('kx-game', 'rp-on'); K.inLesson = false; K.rpgOn = false; if (onKey) window.removeEventListener('keydown', onKey); onKey = null;
    try { K.MUS && K.MUS.zona(null); } catch (e) { } if (K.toHome) K.toHome(); };
  const music = (k) => { try { K.MUS && K.MUS.zona(k); } catch (e) { } };
  const IC = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    sword: '<svg viewBox="0 0 24 24"><path d="M14.5 3H21v6.5L10 20.5l-2-2L19 7.5V5h-2.5L5.5 16l-2-2z" fill="currentColor"/><path d="M4 17l3 3-2 2-3-3z" fill="currentColor"/></svg>',
    scroll: '<svg viewBox="0 0 24 24"><path d="M6 3h11a3 3 0 0 1 0 6h-1v10a2 2 0 0 1-2 2H5a2 2 0 0 1 0-4h1z" fill="currentColor" opacity=".9"/><path d="M8 7h6M8 11h6M8 15h4" stroke="#00000055" stroke-width="1.6"/></svg>',
    boss: '<svg viewBox="0 0 24 24"><path d="M4 9l3-6 3 5 2-5 2 5 3-5 3 6v4a8 8 0 0 1-16 0z" fill="currentColor"/><circle cx="9" cy="13" r="1.6" fill="#000"/><circle cx="15" cy="13" r="1.6" fill="#000"/></svg>',
    team: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.4" fill="currentColor"/><circle cx="16.5" cy="9" r="2.8" fill="currentColor" opacity=".8"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6zM13 20c0-3 2-5 4-5s5 2 5 5z" fill="currentColor"/></svg>',
    shop: '<svg viewBox="0 0 24 24"><path d="M4 9h16l-1 11H5z" fill="currentColor"/><path d="M8 9V7a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    path: '<svg viewBox="0 0 24 24"><path d="M5 21c2-5 8-4 9-9s-3-6-1-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 3.5"/><circle cx="5" cy="21" r="2" fill="currentColor"/><path d="M13 3l3 1-1 3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    fast: '<svg viewBox="0 0 24 24"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/></svg>',
    auto: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.4 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M3 4v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
    skip: '<svg viewBox="0 0 24 24"><path d="M4 5l9 7-9 7zM13 5l9 7-9 7z" fill="currentColor"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z" fill="currentColor" opacity=".85"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20z" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.4 5.1l1.6 1.2-2 3.4-1.9-.7a8 8 0 0 1-1.8 1l-.3 2H12h-2l-.3-2a8 8 0 0 1-1.8-1l-1.9.7-2-3.4 1.6-1.2a8 8 0 0 1 0-2.2L3.6 9.2l2-3.4 1.9.7a8 8 0 0 1 1.8-1l.3-2h4l.3 2a8 8 0 0 1 1.8 1l1.9-.7 2 3.4-1.6 1.2a8 8 0 0 1 0 2.2z" fill="currentColor"/></svg>'
  };
  const top = (title, sub, back = true) => `<div class="rp-top"><button class="rp-home" data-r="back">${back ? IC.back : IC.home}<small>${back ? 'Volver' : 'Inicio'}</small></button><div class="rp-tt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div><span class="rp-ryo" title="Ryō">${koban()}<b>${R.S ? R.S.ryo : 0}</b></span></div>`;
  const koban = () => '<svg viewBox="0 0 24 30" class="rp-kb"><ellipse cx="12" cy="15" rx="10" ry="13.5" fill="#f2c94c" stroke="#8a5a12" stroke-width="1.6"/><ellipse cx="12" cy="15" rx="6.5" ry="10" fill="none" stroke="#c48a1e" stroke-width="1.2"/><path d="M8 9h8M8 13h8M8 17h8M8 21h8" stroke="#c48a1e" stroke-width="1"/></svg>';
  const crest = (u, s = 56) => { const img = D().PORT[u.m] || (u.m && u.m.startsWith('c:') ? 'img/arena/' + u.m.slice(2) + '.webp' : null); return img ? `<span class="rp-face" style="--c:${u.c};width:${s}px;height:${s}px"><img src="${img}" alt="" loading="lazy"></span>` : `<span class="rp-face kan" style="--c:${u.c};width:${s}px;height:${s}px"><b>${esc(u.kan || '?')}</b></span>`; };

  // =====================================================================
  //                       ESCENAS DE HISTORIA
  // =====================================================================
  // paso: ['set', {lugar}], ['cast', [[clave, x, z, giro], ...]], ['say', quién, texto, gesto?], ['narr', texto], ['cam', 'x'|[...]],
  // ['act', quién, animación], ['move', quién, x, z], ['fx', tipo, quién], ['title', texto, sub], ['word', clave], ['join', héroe], ['leave', héroe], ['wait', ms]
  const cast = new Map(); // quién → objeto 3D
  const who = (k) => D().WHO[k] || { n: k, m: k };
  const playScene = async (steps, opt = {}) => { Stage.make(); if (!Stage.R) return; if (!Stage.cv.parentNode) ov.prepend(Stage.cv);
    const box = document.createElement('div'); box.className = 'rp-dlg'; ov.appendChild(box); const skip = document.createElement('button'); skip.className = 'rp-skip'; skip.innerHTML = IC.skip + '<span>Saltar</span>'; ov.appendChild(skip);
    let skipping = false; skip.onclick = () => { skipping = true; S('tap'); R.onAdv && R.onAdv(); };
    const adv = () => new Promise(res => { if (skipping) return res(); let ok = false; const go = () => { if (ok) return; ok = true; R.onAdv = null; box.onclick = null; res(); }; setTimeout(() => { R.onAdv = go; box.onclick = go; Stage.cv.onclick = go; }, 120); });
    const typeOut = async (el, txt) => { el.innerHTML = ''; const parts = txt.split(/(\*[^*]+\*)/); let full = parts.map(p => p.startsWith('*') ? `<em>${esc(p.slice(1, -1))}</em>` : esc(p)).join(''); if (skipping) { el.innerHTML = full; return; }
      let done = false; const fin = () => { done = true; }; R.onAdv = fin; box.onclick = fin; Stage.cv.onclick = fin; const plain = txt.replace(/\*/g, ''); let i = 0;
      while (!done && i < plain.length) { i += 2; let n = 0, out = ''; for (const p of parts) { const isE = p.startsWith('*'), raw = isE ? p.slice(1, -1) : p; const take = Math.max(0, Math.min(raw.length, i - n)); n += raw.length; if (take > 0) out += isE ? `<em>${esc(raw.slice(0, take))}</em>` : esc(raw.slice(0, take)); } el.innerHTML = out; if (i % 6 === 0) SX.text(); await new Promise(r => setTimeout(r, 22)); }
      el.innerHTML = full; R.onAdv = null; };
    for (const s of steps) { if (!ov || R.abort) break; const [k, ...a] = s;
      try {
        if (k === 'set') { await setPlace(a[0]); }
        else if (k === 'cast') { await setCast(a[0]); }
        else if (k === 'cam') camShot(a[0], a[1]);
        else if (k === 'act') { const o = cast.get(a[0]); act(o, a[1], a[2]); }
        else if (k === 'mood') { const o = cast.get(a[0]); mood(o, a[1], a[2] || 3); }
        else if (k === 'move') { const o = cast.get(a[0]); if (o) await walkTo(o, a[1], a[2], a[3]); }
        else if (k === 'face') { const o = cast.get(a[0]); if (o) faceTo(o, a[1]); }
        else if (k === 'hide') { const o = cast.get(a[0]); if (o) { await fadeOut(o); } }
        else if (k === 'fx') { const o = cast.get(a[1]); const p = o ? o.position.clone().setY(1) : new (T().Vector3)(0, 1, 0); if (a[0] === 'kage') { FX.ring(p.clone().setY(.05), '#7a3cff', 5, 1); FX.sparks(p, '#a070ff', 30, 4, 1.2, 1); SX.magic(); } else if (a[0] === 'luz') { FX.pillar(p, '#ffe9a8', 8, 1.6); SX.shing(); } else if (a[0] === 'piedra') { if (o) tintObj(o, '#8a8a8a'); SX.hit(true); Stage.shake = .5; } else if (a[0] === 'gong') SX.gong(); else if (a[0] === 'kanji') FX.kanji(p.clone().setY(2.6), a[2] || '言', a[3] || '#ffcf4a'); }
        else if (k === 'title') { await titleCard(a[0], a[1]); }
        else if (k === 'video') { await playVideo(a[0]); }
        else if (k === 'word') { await wordCard(a[0]); }
        else if (k === 'join') { joinHero(a[0]); await toastBig(`${esc(D().HEROES[a[0]].n)} se une al grupo`, D().HEROES[a[0]]); }
        else if (k === 'leave') { leaveHero(a[0]); }
        else if (k === 'back') { const b = cast.get(a[0]); if (b) { b.parent && b.parent.remove(b); Chars.live.delete(b); cast.delete(a[0]); } }
        else if (k === 'wait') await sleep(a[0]);
        else if (k === 'say' || k === 'narr' || k === 'think') { const W = k === 'say' ? who(a[0]) : null; const o = W && cast.get(a[0]);
          if (o && !opt.noCam) camOn(o); if (o && a[2]) mood(o, a[2], 3); else if (o) mood(o, 'smile', 2);
          if (o) talk(o);
          box.className = 'rp-dlg on ' + k + (W && W.side ? ' r' : '');
          box.innerHTML = W ? `<div class="rp-dname" style="--c:${W.c || '#c8a04a'}">${crest({ m: W.m, c: W.c || '#c8a04a', kan: W.kan }, 58)}<b>${esc(W.n)}</b></div><p class="rp-dtx"></p><i class="rp-dnext"></i>` : `<p class="rp-dtx"></p><i class="rp-dnext"></i>`;
          await typeOut($('.rp-dtx'), a[k === 'say' ? 1 : 0]); await adv(); }
      } catch (e) { console.warn('rpg paso', s, e); } }
    box.remove(); skip.remove(); R.onAdv = null; };
  let curPlace = null;
  const setPlace = async (k) => { const pl = D().PLACES[k] || {}; curPlace = k; buildScene(pl); cast.clear(); camHome(); };
  const setCast = async (list) => { for (const o of cast.values()) { o.parent && o.parent.remove(o); Chars.live.delete(o); } cast.clear(); const sc = Stage.st.s;
    await Promise.all(list.map(async ([k, x, z, ry]) => { const W = who(k); const o = await Chars.get(W.m, W.h || (W.small ? 1.1 : 1.45), { tint: W.tint }); if (!o) return; o.position.set(x, 0, z); o.rotation.y = ry != null ? ry : (x < 0 ? .6 : -.6); sc.add(o); cast.set(k, o);
      if (W.aura) o.add(aura(o, W.aura, 2.2)); })); };
  const talk = (o) => { if (o.userData.cre) { act(o, 'jump'); return; } const U = o.userData; if (U.has && U.has('wave') && Math.random() < .3) act(o, 'wave', 1.2); };
  const camHome = () => { const g = Stage.camGoal; g.p.set(0, 3.4, Stage.portrait ? 17 : 12.5); g.t.set(0, 1.1, 0); g.k = 2.5; };
  const camOn = (o) => { const g = Stage.camGoal, p = o.position, h = o.userData.h || 1.45; g.t.set(p.x * .85, h * .72, p.z); g.p.set(p.x * .6 + (p.x > 0 ? -1.2 : 1.2), h * .95 + .5, p.z + (Stage.portrait ? 7.5 : 5.2)); g.k = 2.2; };
  const camShot = (k, a) => { const g = Stage.camGoal; if (k === 'home') camHome(); else if (k === 'wide') { g.p.set(0, 5.5, Stage.portrait ? 22 : 16); g.t.set(0, 1.5, -2); } else if (k === 'sky') { g.p.set(0, 2, 9); g.t.set(0, 7, -20); } else if (k === 'low') { g.p.set(a || 0, .6, 6); g.t.set(a || 0, 1.6, 0); } else if (Array.isArray(k)) { g.p.set(k[0], k[1], k[2]); g.t.set(k[3], k[4], k[5]); } };
  const faceTo = (o, x) => { const tgt = typeof x === 'number' ? x : (cast.get(x) || { position: { x: 0, z: 0 } }).position.x; const dx = tgt - o.position.x; const r = dx >= 0 ? Math.PI / 2 : -Math.PI / 2; Stage.tween(.3, (k) => { o.rotation.y += (r - o.rotation.y) * k; }); };
  const fadeOut = async (o) => { const mats = []; o.traverse(x => { if (x.isMesh && x.material) { const ms = Array.isArray(x.material) ? x.material : [x.material]; ms.forEach(m => { m.transparent = true; mats.push(m); }); } });
    FX.sparks(o.position.clone().setY(1), '#c8b8ff', 26, 2.5, 1.1, -1); await Stage.tween(.9, (k) => { mats.forEach(m => m.opacity = 1 - k); }); o.visible = false; mats.forEach(m => { m.opacity = 1; m.transparent = false; }); };
  // caminar / correr de un punto a otro (la animación de pasos la elige el personaje según su velocidad)
  const walkTo = (o, x, z, spd = 3) => { const p0 = o.position.clone(), p1 = new (T().Vector3)(x, 0, z), d = p0.distanceTo(p1); if (d < .01) return Promise.resolve(); const ang = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    o.rotation.y = ang; o.userData.mv = 1; return Stage.tween(d / spd, (k) => { o.position.lerpVectors(p0, p1, k); }, null, () => { o.userData.mv = 0; }); };
  const titleCard = (t, sub) => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-title'; e.innerHTML = `<div><small>${esc(sub || '')}</small><b>${esc(t)}</b><i></i></div>`; ov.appendChild(e); SX.gong(); setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); res(); }, 600); }, 2600 / (R.fast || 1)); });
  // video cinemático a pantalla completa (img/rpg/vid/<n>.mp4); si no existe o falla, se salta solo
  const playVideo = (n) => new Promise(async (res) => { let ok = false; try { const r = await fetch(`img/rpg/vid/${n}.mp4`, { method: 'HEAD' }); ok = r.ok; } catch (e) { } if (!ok) return res();
    const w = document.createElement('div'); w.className = 'rp-vid'; w.innerHTML = `<video playsinline preload="auto" src="img/rpg/vid/${n}.mp4"></video><button class="rp-vskip">Saltar</button>`; ov.appendChild(w); const v = w.querySelector('video'); Stage.paused = true; try { K.MUS && K.MUS.stop && K.MUS.stop(); } catch (e) { }
    let done = false; const end = () => { if (done) return; done = true; R.onAdv = prevAdv; v.pause(); w.classList.add('out'); Stage.paused = false; setTimeout(() => { w.remove(); res(); }, 400); };
    const prevAdv = R.onAdv; R.onAdv = end; v.onended = end; v.onerror = end; w.querySelector('.rp-vskip').onclick = (e) => { e.stopPropagation(); S('back'); end(); };
    v.play().catch(() => { v.muted = true; v.play().catch(end); }); });
  const toastBig = (html, H) => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-join'; e.innerHTML = `${H ? crest(H, 84) : ''}<b>${html}</b>`; ov.appendChild(e); S('fanfare'); setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); res(); }, 500); }, 2100); });
  // palabra del capítulo: en español, en japonés (la historia pasa en Japón) y en el idioma que estudias
  const wordCard = (wk) => new Promise(res => { const W = D().WORDS[wk]; if (!W) return res(); const lang = R.P.lang || 'en', tl = W[lang] || W.en, LN = K.lang ? K.lang(lang) : { name: lang };
    const e = document.createElement('div'); e.className = 'rp-word'; e.innerHTML = `<div class="rp-wcard"><small>Palabra del capítulo</small><b class="rp-wjp">${esc(W.ja.split('|')[0])}</b><span class="rp-wro">${esc((W.ja.split('|')[1] || ''))}</span><p>${esc(W.es)}</p>${lang !== 'ja' ? `<div class="rp-wtl"><small>En ${esc(LN.name || lang)}</small><b>${esc(tl.split('|')[0])}</b></div>` : ''}<em>${esc(W.nota || '')}</em><button class="rp-btn gold">Seguir</button></div>`;
    ov.appendChild(e); SX.shing(); try { K.speak && K.speak(tl.split('|')[0], lang); } catch (x) { } const b = e.querySelector('button'); const go = () => { R.onAdv = null; e.remove(); res(); }; b.onclick = go; setTimeout(() => { R.onAdv = go; }, 400); });
  const joinHero = (id) => { const s = R.S; if (!s.join.includes(id)) s.join.push(id); s.gone = s.gone.filter(x => x !== id); if (!s.xp[id]) { const avg = Object.keys(s.xp).length ? Math.max(...s.join.filter(x => x !== id).map(x => s.xp[x] || 0)) * .85 : 0; s.xp[id] = Math.round(avg); }
    const t = s.team || (s.team = {}); if (Object.keys(t).length < 5 && !t[id]) { const used = new Set(Object.values(t).map(v => v.join())), H = D().HEROES[id]; const rows = H.row ? [1, 0] : [0, 1]; outer: for (const r of rows) for (const c of [1, 0, 2]) if (!used.has(r + ',' + c)) { t[id] = [r, c]; break outer; } } save(); };
  const leaveHero = (id) => { const s = R.S; if (!s.gone.includes(id)) s.gone.push(id); if (s.team) delete s.team[id]; save(); };
  const avail = () => R.S.join.filter(id => !R.S.gone.includes(id) && D().HEROES[id]);

  // =====================================================================
  //                       BATALLA
  // =====================================================================
  const POS = (side, row, col) => { const x = (side ? 1 : -1) * (2.3 + row * 2.2 + (1 - col) * 1.1), z = (col - 1) * 2.45; return [x, z]; };
  const battle = (B0) => new Promise(async (resolve) => {
    Stage.make(); if (!Stage.R) return resolve({ win: true });
    const DATA = D(), s = R.S, lang = R.P.lang, wordsMode = s.mode === 'idioma';
    const pl = DATA.PLACES[B0.place] || {}; buildScene(pl); if (!Stage.cv.parentNode) ov.prepend(Stage.cv); const sc = Stage.st.s;
    // escuadrones
    const team = Object.entries(s.team || {}).filter(([id]) => avail().includes(id)).slice(0, 5); if (!team.length) avail().slice(0, 5).forEach((id, i) => team.push([id, [i < 3 ? 0 : 1, i % 3]]));
    const U = []; for (const [id, [r, c]] of team) { const u = heroUnit(id); u.row = r; u.col = c; U.push(u); }
    if (B0.guest) for (const g of B0.guest) { const H = DATA.HEROES[g[0]]; if (!H || U.some(u => u.id === g[0])) continue; const lv = Math.max(1, (g[1] || 1)); const st2 = statsAt(H.b, lv); U.push(Object.assign({ id: g[0], hero: 1, guest: 1, side: 0, n: H.n, m: H.m, c: H.c, kan: H.kan, lv, max: st2.hp, hp: st2.hp, sk: H.sk.filter(x => x[1] <= lv).map(x => x[0]), pas: (H.pas || []).map(x => x[0] || x), ult: H.ult, row: g[2] || 0, col: g[3] == null ? 1 : g[3] }, st2)); }
    for (const f of B0.foes) U.push(foeUnit(f, B0.lvAdd || 0));
    // dos en la misma casilla: se acomodan
    [0, 1].forEach(sd => { const used = new Set(); U.filter(u => u.side === sd).forEach(u => { let k = u.row + ',' + u.col; if (used.has(k)) { outer: for (const r of [u.row, 1 - u.row]) for (const c of [1, 0, 2]) if (!used.has(r + ',' + c)) { u.row = r; u.col = c; break outer; } } used.add(u.row + ',' + u.col); }); });
    // cargar figuras
    mount('rp-bt', ''); ov.prepend(Stage.cv); const ld = document.createElement('div'); ld.className = 'rp-load'; ld.innerHTML = `<div class="rp-spin"></div><b>${esc(B0.t || 'Batalla')}</b>`; ov.appendChild(ld);
    await Promise.all(U.map(async u => { const W = u.hero ? null : DATA.FOES[u.id]; const o = await Chars.get(u.m, u.h || 1.45, { tint: u.tint }); u.o = o; if (!o) return; const [x, z] = POS(u.side, u.row, u.col); o.position.set(x, 0, z); o.rotation.y = u.side ? -Math.PI / 2 : Math.PI / 2; u.home = [x, z]; sc.add(o);
      if (!u.hero && (u.tint === 'kage' || u.boss)) { const a = aura(o, u.boss ? '#ff3c6a' : '#7a3cff', u.boss ? 4 : 2.4); o.add(a); u.aura = a; } }));
    ld.remove(); music(B0.boss ? 'duelo' : 'minijuego');
    // HUD
    const heroes = () => U.filter(u => u.side === 0), foes = () => U.filter(u => u.side === 1), alive = (l) => l.filter(u => u.hp > 0);
    const hudHTML = () => `${top(esc(B0.t || 'Batalla'), B0.sub ? esc(B0.sub) : (B0.boss ? 'Jefe' : ''), true)}
      <div class="rp-hud"><div class="rp-side l">${heroes().map(card).join('')}</div><div class="rp-side r">${foes().map(card).join('')}</div></div>
      <div class="rp-bar"><button class="rp-kbtn" id="kbtn" disabled><span class="rp-kfill" id="kfill"></span><b>言霊</b><small>Kotodama</small></button>
      <div class="rp-cmd" id="cmd"></div>
      <div class="rp-tog"><button id="aut" class="${R.auto ? 'on' : ''}">${IC.auto}<small>Auto</small></button><button id="spd" class="${R.fast > 1 ? 'on' : ''}">${IC.fast}<small>${R.fast > 1 ? '×2' : '×1'}</small></button></div></div>
      <div class="rp-msg" id="msg"></div>`;
    const card = (u) => `<div class="rp-u ${u.side ? 'f' : ''} ${u.boss ? 'boss' : ''}" data-u="${U.indexOf(u)}">${crest(u, 38)}<div class="rp-ui"><b>${esc(u.n)} <small>Nv ${u.lv}</small></b><span class="rp-hp"><i style="width:100%"></i></span>${u.side && u.weak ? `<em class="rp-wk">Débil: ${ELN[u.weak] || u.weak}</em>` : ''}</div></div>`;
    ov.insertAdjacentHTML('beforeend', hudHTML());
    const upd = () => U.forEach((u, i) => { const e = ov && ov.querySelector(`[data-u="${i}"]`); if (!e) return; const p = clamp(u.hp / u.max, 0, 1); e.querySelector('.rp-hp i').style.width = (p * 100) + '%'; e.classList.toggle('low', p < .3 && p > 0); e.classList.toggle('ko', u.hp <= 0); e.classList.toggle('sil', !!u.sil); e.classList.toggle('shd', u.shield > 0); e.classList.toggle('chg', !!u.charging); });
    let gauge = s.kg || 0, endNow = false; const setG = (v) => { gauge = clamp(v, 0, 100); const f = $('#kfill'); if (f) f.style.height = gauge + '%'; const b = $('#kbtn'); if (b) { b.disabled = gauge < 100 || !alive(heroes()).length; b.classList.toggle('ready', gauge >= 100); } };
    setG(B0.tutorialK ? 100 : Math.max(30, s.kg || 0));
    $('[data-r=back]').onclick = async () => { if (await confirmBox('¿Salir de la batalla?', 'Si sales ahora, no ganas experiencia.', 'Salir', 'Seguir peleando')) { endNow = 'quit'; } };
    $('#spd').onclick = () => { R.fast = R.fast > 1 ? 1 : 2; localStorage.kRpgFast = R.fast; $('#spd').classList.toggle('on', R.fast > 1); $('#spd small').textContent = R.fast > 1 ? '×2' : '×1'; S('tap'); };
    $('#aut').onclick = () => { R.auto = !R.auto; localStorage.kRpgAuto = R.auto ? '1' : '0'; $('#aut').classList.toggle('on', R.auto); S('tap'); if (R.auto && R.cmdPick) R.cmdPick(null); };
    let kReq = false; $('#kbtn').onclick = () => { if (gauge >= 100) { kReq = true; S('select'); $('#kbtn').classList.add('wait'); } };
    const msg = (t) => { const m = $('#msg'); if (!m) return; m.innerHTML = t; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); };
    const pop = (u, txt, cls = '') => { if (!u.o) return; const p = Stage.toScreen(u.o.position.clone().setY((u.o.userData.h || 1.4) * 1.05)); const e = document.createElement('div'); e.className = 'rp-pop ' + cls; e.innerHTML = txt; e.style.left = p.x + rnd(-14, 14) + 'px'; e.style.top = p.y + 'px'; ov.appendChild(e); setTimeout(() => e.remove(), 1300); };
    // cámara de batalla
    const camWide = () => { const g = Stage.camGoal; g.p.set(Stage.portrait ? -1.2 : 0, Stage.portrait ? 10 : 6.4, Stage.portrait ? 23 : 14); g.t.set(Stage.portrait ? .4 : 0, Stage.portrait ? 2.6 : .55, -.4); g.k = 2.4; };
    const camAct = (a, t) => { const g = Stage.camGoal, m = (a.o.position.x + (t ? t.o.position.x : a.o.position.x)) / 2, mz = (a.o.position.z + (t ? t.o.position.z : a.o.position.z)) / 2; g.t.set(m * .85, .9, mz * .5); g.p.set(m * (Stage.portrait ? .4 : .6), Stage.portrait ? 8 : 4.6, mz * .4 + (Stage.portrait ? 19 : 11)); g.k = 3; };
    camWide(); Stage.camAt.set(0, 1, 0); Stage.cam.position.set(0, 12, 28);
    // intro: los dos escuadrones, título
    const withCast = async (steps) => { const keep = [...cast.entries()]; cast.clear(); U.forEach(u => { if (u.o && u.hp > 0) cast.set(u.id, u.o); }); await playScene(steps); cast.clear(); keep.forEach(([k, v]) => cast.set(k, v)); camWide(); };
    await sleep(700); if (B0.intro && B0.intro.length) await withCast(B0.intro);
    SX.taiko(); setTimeout(() => SX.taiko(), 220); await banner(B0.boss ? '決戦' : '戦', B0.boss ? '¡Batalla decisiva!' : '¡A pelear!');
    // ---------- reglas ----------
    const DS = DATA.SKILLS;
    const front = (l) => { const a = alive(l); const f = a.filter(u => u.row === 0); return f.length ? f : a; };
    const pickTargets = (a, sk) => { const foeL = a.side ? heroes() : foes(), allyL = a.side ? foes() : heroes(); const A = sk.area;
      if (sk.k === 'heal' || sk.k === 'buff' || sk.k === 'revive') { if (A === 'all') return alive(allyL); if (sk.k === 'revive') { const d = allyL.filter(u => u.hp <= 0 && !u.gone); return d.length ? [d[0]] : []; } if (sk.k === 'buff' && sk.self) return [a]; const l = alive(allyL).sort((x, y) => x.hp / x.max - y.hp / y.max); return l.slice(0, 1); }
      let pool = sk.k === 'm' && !sk.pierce ? front(foeL) : alive(foeL); if (sk.back) { const b = alive(foeL).filter(u => u.row === 1); if (b.length) pool = b; }
      const taunt = pool.filter(u => u.taunt > 0); if (sk.k === 'm' && taunt.length && !sk.pierce) pool = taunt;
      if (!pool.length) return []; let t = pool.slice().sort((x, y) => (x.hp / x.max) - (y.hp / y.max) + rnd(-.25, .25))[0]; if (a.side && Math.random() < .35) t = pick(pool);
      if (A === 'all') return alive(foeL); if (A === 'row') return alive(foeL).filter(u => u.row === t.row); if (A === 'lane') return alive(foeL).filter(u => u.col === t.col); if (sk.hits && sk.rand) return Array.from({ length: sk.hits }, () => pick(alive(foeL)));
      return [t]; };
    const choose = (a) => { const opts = a.sk.map(k => [k, DS[k]]).filter(([, x]) => x); const allyL = a.side ? foes() : heroes();
      const hurt = alive(allyL).some(u => u.hp / u.max < .55), dead = allyL.some(u => u.hp <= 0 && !u.gone);
      const rev = opts.find(([, x]) => x.k === 'revive'); if (rev && dead && !a.used.revive) return rev;
      const heal = opts.filter(([, x]) => x.k === 'heal'); if (heal.length && hurt) return heal[heal.length - 1];
      const buff = opts.filter(([, x]) => x.k === 'buff' && !a.used[x.id || x.n]); if (buff.length && Math.random() < .7) return buff[0];
      const dmg = opts.filter(([, x]) => x.k === 'm' || x.k === 'r'); if (!dmg.length) return opts[0];
      // la habilidad más fuerte a veces, la básica otras (variedad)
      return Math.random() < .55 ? dmg[dmg.length - 1] : pick(dmg); };
    U.forEach(u => { u.used = {}; u.buf = {}; u.taunt = 0; u.sil = 0; u.cov = 0; });
    const pasOf = (u, p) => u.pas.includes(p);
    const atkOf = (u, sk) => (sk.mag ? u.mag : u.atk) * (u.buf.atk ? 1.3 : 1);
    const defOf = (u) => u.def * (u.buf.def ? 1.45 : 1) * (u.guard ? 1.6 : 1);
    const dmgCalc = (a, t, sk, mult = 1) => { let d = atkOf(a, sk) * (sk.p || 1) * 42 / (42 + defOf(t)) * rnd(.9, 1.1) * mult; if (t.row === 1 && sk.k === 'm' && !sk.pierce) d *= .9; if (t.weak && (t.weak === sk.fx || (t.weak === 'kotodama' && sk.kot))) d *= 1.5; if (t.shield > 0 && !(t.weak && t.weak === sk.fx) && !sk.kot) d *= .45; return Math.max(1, Math.round(d)); };
    // Golpe a tiempo: un aro se cierra sobre el objetivo; tocar justo a tiempo = golpe crítico (opcional)
    let tapAt = 0; const onTap = (e) => { if (e.target.closest && e.target.closest('button')) return; tapAt = performance.now(); };
    ov.addEventListener('pointerdown', onTap); const onKeyT = (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'a' || e.key === 'A') tapAt = performance.now(); }; window.addEventListener('keydown', onKeyT);
    if (K.pad && K.pad.on) try { K.pad.on('a', () => { tapAt = performance.now(); }); } catch (e) { }
    // aro que se cierra: tocar cuando llega al centro. kind 'atk' = golpe a tiempo (más daño), 'def' = bloqueo a tiempo (mitad de daño)
    const timingRing = async (t, ms, kind = 'atk') => { if (!t.o || !ov) return 1; ms = Math.max(ms, 420); const p = Stage.toScreen(t.o.position.clone().setY((t.o.userData.h || 1.4) * .6)); const e = document.createElement('div'); e.className = 'rp-ring ' + kind; e.innerHTML = `<b>${kind === 'def' ? '¡Cúbrete!' : '¡Ahora!'}</b>`; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; e.style.setProperty('--d', (ms / (R.fast || 1)) + 'ms'); ov.appendChild(e); const t0 = performance.now(); await sleep(ms); const t1 = performance.now(); await new Promise(r => setTimeout(r, 110)); e.remove();
      const ok = tapAt > t0 + (t1 - t0) * .55 && tapAt < t1 + 110; if (ok) { e.classList.add('hit'); } return ok ? (kind === 'def' ? .5 : 1.35) : 1; };
    // ----- un ataque: correr, golpear, regresar -----
    const hitOne = async (a, t, sk, mult, opt = {}) => { if (t.hp <= 0) return 0;
      // pasiva: cubrir (un aliado de adelante recibe el golpe del de atrás)
      if (sk.k === 'm' && t.row === 1) { const cv = alive(t.side ? foes() : heroes()).find(u => u !== t && u.row === 0 && pasOf(u, 'cubrir') && u.cov < 1 && Math.abs(u.col - t.col) <= 1); if (cv) { cv.cov++; pop(cv, 'Cubrir', 'sk'); SX.guard(); if (cv.o && t.o) { const keep = cv.o.position.clone(); await Stage.tween(.18, (k) => { cv.o.position.lerpVectors(keep, t.o.position.clone().setX((t.o.position.x + keep.x) / 2), k); }); setTimeout(() => cv.o && Stage.tween(.3, (k) => cv.o.position.lerp(new (T().Vector3)(cv.home[0], 0, cv.home[1]), k)), 400); } t = cv; t.guard = 1; } }
      if (pasOf(t, 'esquiva') && Math.random() < .2 && sk.k !== 'heal') { pop(t, 'Esquiva', 'miss'); SX.whoosh(); if (t.o) { const z0 = t.o.position.z; Stage.tween(.3, (k) => { t.o.position.z = z0 + Math.sin(k * Math.PI) * .7; }); } return 0; }
      let crit = (sk.crit || .06) > Math.random() ? 1.6 : 1; const tm = opt.tm || 1; if (tm > 1) crit = Math.max(crit, tm); const bl = opt.bl || 1; if (bl < 1) crit = 1;
      const d = dmgCalc(a, t, sk, mult * crit * bl); if (bl < 1) { pop(t, '¡Bloqueo!', 'sk'); SX.guard(); FX.ring(t.o.position.clone().setY(.9), '#9fe0ff', 2.2, .35, false); } t.hp = Math.max(0, t.hp - d); t.guard = 0;
      // efectos del golpe
      const hp = t.o ? t.o.position.clone().setY((t.o.userData.h || 1.4) * .55) : new (T().Vector3)(); const col = sk.col || (a.side ? '#ff7a9a' : '#ffd27a');
      const fx = sk.fx || 'slash'; if (fx === 'slash') FX.slash(hp, col, 2.2 * (crit > 1 ? 1.3 : 1), a.side ? -1 : 1, rnd(-.5, .5)); else if (fx === 'claw') FX.claw(hp, col); else if (fx === 'impact') FX.ring(hp, col, 2.6, .4, false);
      FX.sparks(hp, col, crit > 1 ? 26 : 14, crit > 1 ? 6 : 4.5); if (crit > 1) { FX.ring(hp, '#fff', 3.6, .5, false); Stage.hold = .09; }
      SX.hit(crit > 1 || d > t.max * .3); Stage.shake = Math.max(Stage.shake, crit > 1 ? .55 : .3);
      act(t.o, t.hp > 0 ? 'hurt' : 'fall'); mood(t.o, t.hp > 0 ? 'hurt' : 'cry', 1.5); if (t.hero && t.hp > 0) try { K.VOZ && K.VOZ.say(t.m, 'auch'); } catch (e) { }
      if (t.o && t.hp > 0) { const dir = t.side ? 1 : -1, x0 = t.home ? t.home[0] : t.o.position.x; Stage.tween(.35, (k) => { t.o.position.x = x0 + dir * Math.sin(k * Math.PI) * .35; }); }
      pop(t, (crit > 1 ? '<small>' + (tm > 1 ? '¡A tiempo!' : '¡Crítico!') + '</small>' : '') + d, (t.side ? 'dmg' : 'hurt') + (crit > 1 ? ' crit' : ''));
      setG(gauge + ((a.side ? 5 : 8) * (sk.area ? .6 : 1)) + (tm > 1 || bl < 1 ? 6 : 0)); upd();
      if (t.weak && t.weak === sk.fx && t.hp > 0) { pop(t, '¡Débil!', 'sk'); if (t.shield > 0) { t.shield = 0; pop(t, '¡Escudo roto!', 'sk'); FX.ring(hp, '#ffffff', 4, .5, false); SX.shing(); upd(); } }
      if (sk.kot && t.shield > 0) { t.shield = 0; pop(t, '¡Escudo roto!', 'sk'); upd(); }
      if (t.boss && !t.ph2 && t.hp > 0 && t.hp <= t.max * .5) { t.ph2 = 1; t.atk = Math.round(t.atk * 1.2); t.spd = Math.round(t.spd * 1.12); t.shield = 2; await sleep(250); pop(t, '¡Furia!', 'say'); SX.gong(); Stage.shake = .7; FX.pillar(t.o.position.clone(), '#b080ff', 7, 1.4);
        msg(`<b style="color:${t.c}">${esc(t.n)}</b> · se cubre con un escudo de sombra. Rómpelo ${t.weak ? 'con <b>' + (ELN[t.weak] || t.weak) + '</b>' : 'con el <b>Kotodama</b>'}`); upd(); await sleep(900); }
      if (t.hp <= 0) await koUnit(t);
      // pasiva: contraataque
      else if (sk.k === 'm' && pasOf(t, 'contra') && !opt.counter && Math.random() < .5 && a.hp > 0 && t.o && a.o) { await sleep(250); pop(t, 'Contra', 'sk'); act(t.o, 'punch'); SX.slash(); await sleep(200); await hitOne(t, a, DS.tajo || { p: .6, k: 'm' }, .6, { counter: 1 }); }
      if (sk.stun && t.hp > 0 && Math.random() < sk.stun) { t.stun = 1; pop(t, 'Aturdido', 'sk'); }
      if (sk.silence && t.hp > 0 && t.hero && Math.random() < sk.silence) { t.sil = 2; pop(t, 'Silenciado', 'sk'); upd(); }
      return d; };
    const koUnit = async (t) => { SX.ko(); if (t.hero) try { K.VOZ && K.VOZ.say(t.m, 'pierde'); } catch (e) { } if (t.aura) t.aura.visible = false; await sleep(450);
      if (!t.hero && t.o) { const o = t.o; const mats = []; o.traverse(x => { if (x.isMesh && x.material) (Array.isArray(x.material) ? x.material : [x.material]).forEach(m => { m.transparent = true; mats.push(m); }); });
        FX.sparks(o.position.clone().setY(.8), '#b49aff', 30, 3, 1.2, -2); Stage.tween(.8, (k) => { mats.forEach(m => m.opacity = 1 - k); o.position.y = -k * .3; }, null, () => { o.visible = false; }); } };
    const doAction = async (a, forced, mult = 1) => { if (a.hp <= 0 || endNow) return;
      if (a.stun) { a.stun = 0; if (a.charging) { a.charging = 0; pop(a, '¡Interrumpido!', 'sk'); SX.guard(); } else pop(a, 'Aturdido', 'miss'); await sleep(500); return; }
      if (a.boss && !a.hero) { a.turns = (a.turns || 0) + 1; if (a.shield > 0) a.shield--; const CH = a.charge || { n: 'Golpe del Vacío', p: 1.55 };
        if (a.charging) { a.charging = 0; forced = ['charge', { n: CH.n, k: 'r', p: CH.p, area: 'all', fx: CH.fx || 'impact', col: CH.col || '#b080ff' }]; Stage.shake = .8; }
        else if (a.turns % 3 === 0) { a.charging = 1; pop(a, 'Cargando…', 'say'); FX.pillar(a.o.position.clone(), '#ff4a6a', 6, 1.2); SX.taiko(); msg(`<b style="color:${a.c}">${esc(a.n)}</b> carga <b>${esc(CH.n)}</b>. ¡Aturde para interrumpir, cura o prepárate para bloquear!`); upd(); await sleep(1100); return; } }
      if (a.sil > 0) { a.sil--; upd(); pop(a, 'Silencio…', 'miss'); await sleep(550); return; }
      let pickd = forced; if (!pickd && a.hero && !R.auto) pickd = await command(a); if (endNow) return; if (pickd === 'k') { await kotodama(a); return; }
      const [skId, sk] = pickd || choose(a); if (!sk) return; const tg = pickTargets(a, sk); if (!tg.length) return; a.used[sk.id || sk.n] = 1; if (sk.k === 'revive') a.used.revive = 1;
      msg(`<b style="color:${a.c}">${esc(a.n)}</b> · ${esc(sk.n)}`); if (a.boss && a.lines && Math.random() < .35) pop(a, esc(pick(a.lines)), 'say');
      const o = a.o; if (!o) return; const home = new (T().Vector3)(a.home[0], 0, a.home[1]);
      camAct(a, tg[0]);
      if (sk.k === 'heal' || sk.k === 'buff' || sk.k === 'revive') { act(o, a.hero ? 'cheer' : 'jump'); SX.magic(); FX.ring(o.position.clone().setY(.05), sk.col || '#9effc8', 3, .6); await sleep(450);
        for (const t of tg) { if (sk.k === 'heal') { const h = Math.round(a.mag * (sk.p || 1) * rnd(.95, 1.05)); t.hp = Math.min(t.max, t.hp + h); FX.heal(t.o.position.clone(), sk.col); pop(t, '+' + h, 'heal'); SX.heal(); }
          else if (sk.k === 'revive') { t.hp = Math.round(t.max * (sk.p || .4)); t.o.visible = true; t.o.position.set(t.home[0], 0, t.home[1]); t.o.traverse(x => { if (x.isMesh && x.material) (Array.isArray(x.material) ? x.material : [x.material]).forEach(m => { m.opacity = 1; m.transparent = false; }); }); if (t.o.userData.cre) t.o.userData.down = 0; act(t.o, 'cheer'); FX.pillar(t.o.position, '#ffe9a8', 6, 1.2); FX.heal(t.o.position.clone(), '#ffe9a8'); pop(t, '¡De pie!', 'heal'); SX.shing(); }
          else { (sk.buf || ['atk']).forEach(b => t.buf[b] = sk.turns || 2); if (sk.taunt) t.taunt = 2; FX.ring(t.o.position.clone().setY(.05), sk.col || '#ffd27a', 2.2, .6); pop(t, sk.tag || 'Más fuerte', 'buf'); } await sleep(160); }
        upd(); await sleep(500); return; }
      if (sk.k === 'm') { // cuerpo a cuerpo: corre hasta el objetivo
        const t0 = tg[0]; const dir = a.side ? 1 : -1; let dest = t0.o.position.clone(); if (sk.area === 'row' || sk.area === 'all') dest = new (T().Vector3)(t0.home[0], 0, 0); dest.x += dir * (t0.boss ? 1.9 : 1.15); dest.z = sk.area === 'row' ? 0 : dest.z;
        SX.whoosh(); await walkTo(o, dest.x, dest.z, 11); o.rotation.y = a.side ? -Math.PI / 2 : Math.PI / 2;
        const hits = sk.hits && !sk.rand ? sk.hits : 1;
        for (let h = 0; h < hits; h++) { act(o, 'punch'); SX.slash(); let tm = 1, bl = 1; if (a.hero && !R.auto) tm = await timingRing(t0, 480); else if (!a.hero && t0.hero && !R.auto) bl = await timingRing(t0, 520, 'def'); else await sleep(300);
          for (const t of tg) { await hitOne(a, t, Object.assign({ id: skId }, sk), mult * (h ? .9 : 1), { tm, bl: t === t0 ? bl : 1 }); if (tg.length > 1) await sleep(70); } await sleep(hits > 1 ? 220 : 300); }
        if (a.hp > 0) { await walkTo(o, home.x, home.z, 9); o.rotation.y = a.side ? -Math.PI / 2 : Math.PI / 2; }
      } else { // a distancia o magia
        act(o, o.userData.has && o.userData.has('throw') ? 'throw' : 'punch'); await sleep(380); const from = o.position.clone().setY((o.userData.h || 1.4) * .7).add(new (T().Vector3)(a.side ? -.4 : .4, 0, 0));
        const col = sk.col || '#ffd27a'; const list = tg;
        for (let i = 0; i < list.length; i++) { const t = list[i]; if (!t.o || t.hp <= 0) continue; const to = t.o.position.clone().setY((t.o.userData.h || 1.4) * .55);
          let bl = 1, tm = 1; const ring = !R.auto && i === 0 ? timingRing(t, 520, a.hero ? 'atk' : 'def') : null;
          if (sk.fx === 'bolt') { if (ring) await sleep(380); FX.bolt(to, col); SX.bolt(); } else { if (sk.fx === 'fire') SX.fire(); else if (sk.fx === 'water') SX.water(); else SX.whoosh(); await FX.shot(from, to, col, sk.fx === 'fire' ? 1.1 : .8, ring ? .5 : .32, sk.fx === 'water' ? .4 : 1); }
          if (ring) { const v = await ring; if (a.hero) tm = v; else bl = v; }
          await hitOne(a, t, Object.assign({ id: skId }, sk), mult, { tm: a.hero ? (list.length > 1 && i > 0 ? R._tm || 1 : tm) : 1, bl }); if (i === 0) R._tm = tm; if (list.length > 1) await sleep(90); }
        await sleep(380); }
      if (sk.self && sk.k !== 'buff') { (sk.buf || []).forEach(b => a.buf[b] = 2); }
      camWide(); };
    // ---------- Kotodama: palabra (modo idioma) o puntería (solo jugar) ----------
    // turno de un héroe (como Mario RPG): eliges la habilidad; el objetivo se elige solo
    const skTag = (x) => x.k === 'heal' ? (x.area === 'all' ? 'Cura a todos' : 'Cura') : x.k === 'revive' ? 'Revive' : x.k === 'buff' ? (x.area === 'all' ? 'Apoyo a todos' : 'Apoyo') : x.area === 'all' ? 'A todos' : x.area === 'row' ? 'Una fila' : x.area === 'lane' ? 'Una columna' : x.back ? 'Fila de atrás' : x.hits ? '×' + x.hits + ' golpes' : x.k === 'r' ? 'A distancia' : 'Cuerpo a cuerpo';
    const command = (a) => new Promise(res => { const box = $('#cmd'); if (!box || !a.o) return res(null); if (Stage.portrait) camWide(); else { camAct(a, null); const g = Stage.camGoal; g.p.x = a.o.position.x * .5; g.t.x = a.o.position.x * .6; }
      const ring = aura(a.o, '#ffe27a', 1.9); a.o.add(ring); a.o.userData.sel = ring;
      const opts = a.sk.map(k => [k, DS[k]]).filter(([, x]) => x); const kOk = gauge >= 100;
      box.innerHTML = `<div class="rp-cwho" style="--c:${a.c}">${crest(a, 44)}<b>${esc(a.n)}</b></div><div class="rp-copts">${opts.map(([k, x], i) => `<button data-s="${i}" class="rp-co k-${x.k}"><b>${esc(x.n)}</b><small>${skTag(x)}</small></button>`).join('')}${kOk ? `<button data-s="k" class="rp-co kot"><b>言霊 ${esc((DS[a.ult] || {}).n || 'Kotodama')}</b><small>Kotodama</small></button>` : ''}</div>`;
      box.classList.add('on'); S('flip');
      const done = (v) => { R.cmdPick = null; box.classList.remove('on'); box.innerHTML = ''; ring.parent && ring.parent.remove(ring); ring.geometry.dispose(); ring.material.dispose(); res(v); };
      R.cmdPick = (v) => done(v);
      box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S('select'); const v = b.dataset.s; if (v === 'k') return done('k'); const o = opts[+v]; done([o[0], o[1]]); });
      // el botón grande de Kotodama también sirve en tu turno
      const kb = $('#kbtn'); if (kb) kb.onclick = () => { if (gauge >= 100) { S('select'); done('k'); } }; });
    const kotodama = async (pre) => { kReq = false; $('#kbtn') && $('#kbtn').classList.remove('wait'); const hs = alive(heroes()); if (!hs.length) return;
      const kb = $('#kbtn'); if (kb) kb.onclick = () => { if (gauge >= 100) { kReq = true; S('select'); kb.classList.add('wait'); } };
      const u = pre || await pickHero(hs); if (!u) { setG(gauge); return; } setG(0);
      let mult = 1, ok = true; if (wordsMode) { const r = await wordQuiz(); ok = r; mult = r ? 1.6 : .9; } else { mult = await aimRing(); ok = mult > 1; }
      u.sil = 0; const ult = DATA.SKILLS[u.ult] || DATA.SKILLS.kotonoha;
      // cinemática
      const band = document.createElement('div'); band.className = 'rp-cut'; band.style.setProperty('--c', u.c); band.innerHTML = `${crest(u, 120)}<div><small>${ok ? 'Kotodama' : 'Kotodama débil'}</small><b>${esc(ult.n)}</b></div><span class="rp-cutk">言霊</span>`; ov.appendChild(band); SX.shing(); try { K.VOZ && K.VOZ.say(u.m, 'festeja'); } catch (e) { }
      Stage.slow = .25; FX.pillar(u.o.position, u.c, 7, 1.4); FX.kanji(u.o.position.clone().setY(3.2), '言', u.c); await sleep(1100); Stage.slow = 1; band.classList.add('out'); setTimeout(() => band.remove(), 500);
      await doAction(u, [u.ult, Object.assign({ id: u.ult, kot: 1 }, ult)], mult); };
    const pickHero = (hs) => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-pick'; e.innerHTML = `<div class="rp-pickb"><b>¿Quién usa el Kotodama?</b><div class="rp-pl">${hs.map((u, i) => `<button data-i="${i}" style="--c:${u.c}">${crest(u, 64)}<span>${esc(u.n)}</span><small>${esc((DATA.SKILLS[u.ult] || {}).n || '')}</small></button>`).join('')}</div><button class="rp-btn ghost" data-x>Ahora no</button></div>`; ov.appendChild(e); Stage.paused = true;
      e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { S('select'); e.remove(); Stage.paused = false; res(hs[+b.dataset.i]); }); e.querySelector('[data-x]').onclick = () => { e.remove(); Stage.paused = false; res(null); }; });
    const wordQuiz = () => new Promise(res => { const Q = R.P, all = (K.items && K.items(Q)) || {}, good = (id) => all[id] && all[id].es && all[id].tgt && all[id].ty !== 's' && all[id].tgt.length < 26;
      let ids = Object.keys(Q.srs || {}).filter(good); const learned = ids.length >= 4; if (ids.length < 6) ids = ids.concat(Object.keys(all).filter(good).slice(0, 40)); ids = [...new Set(ids)]; if (ids.length < 3) return res(true);
      // primero las que más te cuestan
      let sorted = ids; try { sorted = ids.slice().sort((x, y) => (K.difficulty && Q.srs[y] ? K.difficulty(Q.srs[y]) : 0) - (K.difficulty && Q.srs[x] ? K.difficulty(Q.srs[x]) : 0) + rnd(-1.5, 1.5)); } catch (e) { }
      const id = sorted[0], it = all[id], opts = [it]; for (const x of ids.map(i => all[i]).sort(() => Math.random() - .5)) if (opts.length < 3 && !opts.some(o => o.tgt === x.tgt || o.es === x.es)) opts.push(x); const o3 = opts.sort(() => Math.random() - .5);
      const rev = Math.random() < .5; // a veces de tu idioma al español, a veces al revés
      const voice = ((K.catalog && K.catalog(Q.lang)) || {}).voice || Q.lang;
      const e = document.createElement('div'); e.className = 'rp-quiz'; Stage.paused = true;
      e.innerHTML = `<div class="rp-qb"><div class="rp-qk">言霊</div><small>${rev ? '¿Qué significa?' : '¿Cómo se dice en ' + esc((K.lang ? K.lang(Q.lang).name : Q.lang)) + '?'}</small><h2>${esc(rev ? it.tgt : it.es)}</h2>${rev && it.rom ? `<i>${esc(it.rom)}</i>` : ''}<div class="rp-qt"><i></i></div><div class="rp-qo">${o3.map((x, k) => `<button data-q="${k}">${esc(rev ? x.es : x.tgt)}</button>`).join('')}</div></div>`;
      ov.appendChild(e); if (rev) try { K.speak(it.tgt, voice); } catch (x) { }
      const T0 = (Q.kid ? 12 : 9) * 1000, t0 = performance.now(); let done = false; const bar = e.querySelector('.rp-qt i'); const iv = setInterval(() => { const k = 1 - (performance.now() - t0) / T0; bar.style.width = Math.max(0, k * 100) + '%'; if (k <= 0) end(-1); }, 80);
      const end = (k) => { if (done) return; done = true; clearInterval(iv); const ok = k >= 0 && o3[k] === it; e.querySelectorAll('[data-q]').forEach((b, j) => { b.disabled = true; if (o3[j] === it) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); });
        if (ok) S('correct'); else S('wrong'); if (!rev) try { K.speak(it.tgt, voice); } catch (x) { }
        R.S.words.n++; if (ok) R.S.words.ok++; try { if (learned && Q.srs[id] && K.grade) K.grade(Q, id, ok ? 2 : 0); } catch (x) { }
        setTimeout(() => { e.remove(); Stage.paused = false; res(ok); }, ok ? 900 : 2300); };
      e.querySelectorAll('[data-q]').forEach(b => b.onclick = () => end(+b.dataset.q)); });
    const aimRing = () => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-aim'; e.innerHTML = `<div class="rp-aimb"><small>Toca cuando el anillo dorado toque el círculo</small><div class="rp-aimc"><i class="rp-aimt"></i><i class="rp-aimr"></i><b>言</b></div></div>`; ov.appendChild(e); Stage.paused = true;
      const r = e.querySelector('.rp-aimr'), t0 = performance.now(), D0 = 1300; let done = false; const fr = () => { if (done) return; const k = ((performance.now() - t0) % D0) / D0; r.style.transform = `translate(-50%,-50%) scale(${2.4 - k * 2})`; r.dataset.k = k; requestAnimationFrame(fr); }; fr();
      const hit = () => { if (done) return; done = true; const k = +r.dataset.k, sc = 2.4 - k * 2, d = Math.abs(sc - 1); const m = d < .08 ? 1.7 : d < .2 ? 1.35 : 1; e.querySelector('small').textContent = m > 1.6 ? '¡Perfecto!' : m > 1.3 ? '¡Bien!' : 'Uy…'; if (m > 1) S('correct'); else S('wrong'); setTimeout(() => { e.remove(); Stage.paused = false; res(m); }, 700); };
      e.onpointerdown = hit; setTimeout(() => { if (!done) hit(); }, 4000); });
    // ---------- eventos del jefe (frases a la mitad, llegada de ayuda) ----------
    const events = (B0.events || []).map(x => Object.assign({ done: 0 }, x));
    const checkEvents = async () => { for (const ev of events) { if (ev.done) continue; const f = foes().find(u => u.boss) || foes()[0]; const p = f ? f.hp / f.max : 0; if ((ev.at != null && p <= ev.at) || (ev.round && round >= ev.round)) { ev.done = 1; Stage.paused = false;
          if (ev.scene) await withCast(ev.scene);
          if (ev.end) { endNow = 'win'; return; }
          if (ev.heal) foes().forEach(u => { if (u.hp > 0) u.hp = Math.min(u.max, u.hp + u.max * ev.heal); });
          if (ev.join) { for (const g of ev.join) { if (heroes().some(u => u.id === g[0])) continue; const H = DATA.HEROES[g[0]]; const lv = Math.max(...heroes().map(u => u.lv)); const st2 = statsAt(H.b, lv); const u = Object.assign({ id: g[0], hero: 1, guest: 1, side: 0, n: H.n, m: H.m, c: H.c, kan: H.kan, lv, max: st2.hp, hp: st2.hp, sk: H.sk.map(x => x[0]), pas: (H.pas || []).map(x => x[0] || x), ult: H.ult, row: g[1] || 0, col: g[2] || 1, used: {}, buf: {}, taunt: 0, sil: 0, cov: 0 }, st2);
              const o = await Chars.get(u.m, 1.45); u.o = o; const [x, z] = POS(0, u.row, u.col); u.home = [x, z]; o.position.set(-12, 0, z); o.rotation.y = Math.PI / 2; Stage.st.s.add(o); U.push(u); FX.pillar(new (T().Vector3)(x, 0, z), '#ffe9a8', 8, 1.6); SX.shing(); await walkTo(o, x, z, 8); o.rotation.y = Math.PI / 2; act(o, 'cheer'); }
            ov.querySelector('.rp-side.l').innerHTML = heroes().map(card).join(''); upd(); }
          if (ev.free) heroes().forEach(u => { u.sil = 0; }); if (ev.k100) setG(100); upd(); } } };
    // ---------- bucle de rondas ----------
    let round = 0, result = null;
    while (!result && ov && !R.abort) { round++; U.forEach(u => { u.cov = 0; for (const b in u.buf) if (--u.buf[b] <= 0) delete u.buf[b]; if (u.taunt > 0) u.taunt--; });
      const order = alive(U).map(u => [u, u.spd * rnd(.85, 1.15) + (u.side ? 0 : .5)]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
      msg(`Ronda ${round}`); await sleep(500);
      for (const u of order) { if (endNow) break; if (u.hp <= 0) continue; while (Stage.paused) await sleep(100); if (kReq) await kotodama(); if (!alive(heroes()).length || !alive(foes()).length) break; if (u.hp > 0) await doAction(u); await checkEvents(); if (!alive(heroes()).length || !alive(foes()).length) break; }
      if (endNow === 'quit') { result = { quit: true }; break; } if (endNow === 'win') { result = { win: true }; break; }
      if (!alive(foes()).length) result = { win: true }; else if (!alive(heroes()).length) result = { win: false };
      if (round > 40) result = { win: false }; }
    ov && ov.removeEventListener('pointerdown', onTap); window.removeEventListener('keydown', onKeyT);
    s.kg = 0;
    if (result && result.win) { music(null); heroes().filter(u => u.hp > 0).forEach(u => { act(u.o, 'cheer'); mood(u.o, 'win', 3); }); try { K.MUS && K.MUS.jingle('gana'); } catch (e) { } const g = Stage.camGoal; g.p.set(-3.5, 2.2, 7.5); g.t.set(-3, 1, 0); await banner('勝', '¡Victoria!'); }
    else if (result && !result.quit) { music(null); try { K.MUS && K.MUS.jingle('pierde'); } catch (e) { } await banner('敗', 'Derrota'); }
    result = result || { quit: true }; result.units = U; result.rounds = round; resolve(result); });
  const banner = (kj, t) => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-ban'; e.innerHTML = `<span>${kj}</span><b>${esc(t)}</b>`; ov.appendChild(e); setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); res(); }, 450); }, 1500 / (R.fast || 1)); });
  const confirmBox = (t, sub, yes, no) => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-conf'; e.innerHTML = `<div class="rp-confb"><b>${esc(t)}</b><p>${esc(sub || '')}</p><div><button class="rp-btn ghost" data-n>${esc(no || 'No')}</button><button class="rp-btn" data-y>${esc(yes || 'Sí')}</button></div></div>`; ov.appendChild(e); Stage.paused = true;
    e.querySelector('[data-y]').onclick = () => { e.remove(); Stage.paused = false; res(true); }; e.querySelector('[data-n]').onclick = () => { e.remove(); Stage.paused = false; res(false); }; });

  // recompensas: experiencia para todos (los que pelearon, completa), ryō
  const reward = async (B0, res, mult = 1) => { const s = R.S, foes = res.units.filter(u => u.side === 1); const xp = Math.round(foes.reduce((a, u) => a + (12 + u.lv * 7) * (u.boss ? 4 : 1), 0) * mult * 1.2), ryo = Math.round(foes.reduce((a, u) => a + 6 + u.lv * 2 * (u.boss ? 5 : 1), 0) * mult);
    const fought = res.units.filter(u => u.hero && !u.guest).map(u => u.id); const before = {}; avail().forEach(id => { before[id] = lvOf(s.xp[id] || 0).lv; s.xp[id] = (s.xp[id] || 0) + Math.round(xp * (fought.includes(id) ? 1 : .5)); });
    s.ryo += ryo; save(); const ups = avail().filter(id => lvOf(s.xp[id]).lv > before[id]);
    await new Promise(r => { const e = document.createElement('div'); e.className = 'rp-res'; const H = D().HEROES;
      e.innerHTML = `<div class="rp-resb"><h2>¡Victoria!</h2><div class="rp-rr"><span>${koban()}<b>+${ryo}</b> ryō</span><span><b>+${xp}</b> experiencia</span></div>
        <div class="rp-rl">${avail().map(id => { const L = lvOf(s.xp[id]); const up = L.lv > before[id]; return `<div class="rp-rh ${up ? 'up' : ''} ${fought.includes(id) ? '' : 'half'}">${crest(H[id], 46)}<div><b>${esc(H[id].n)} <small>Nv ${L.lv}</small>${up ? '<em>¡Sube de nivel!</em>' : ''}</b><span class="rp-xp"><i style="width:${Math.round(L.rest / L.need * 100)}%"></i></span></div></div>`; }).join('')}</div>
        ${ups.length ? `<p class="rp-newsk">${ups.map(id => { const nw = H[id].sk.filter(x => x[1] > before[id] && x[1] <= lvOf(s.xp[id]).lv).map(x => D().SKILLS[x[0]].n); return nw.length ? `<b>${esc(H[id].n)}</b> aprendió <b>${nw.map(esc).join(', ')}</b>` : ''; }).filter(Boolean).join('<br>')}</p>` : ''}
        <button class="rp-btn gold">Seguir</button></div>`; ov.appendChild(e); if (ups.length) S('levelup'); else S('coin');
      e.querySelector('button').onclick = () => { e.remove(); r(); }; }); };

  // =====================================================================
  //                       PANTALLAS
  // =====================================================================
  const bgOnly = () => { if (Stage.R) { Stage.dispose(); } };
  // portada
  const title = () => { bgOnly(); music('ginkakuji'); const s = R.S, started = s.ch > 0 || s.st > 0;
    mount('rp-cover', `<div class="rp-cbg"></div>${top('', '', false)}
      <div class="rp-logo"><small>Kotodama</small><b>El Nombre<br>del Silencio</b><span>沈黙の名</span></div>
      <p class="rp-tag">Un monje sin nombre cuenta, en tres noches, la historia que nadie recuerda.</p>
      <div class="rp-cbt">${started ? `<button class="rp-btn gold big" data-go="map">${IC.play}<span>Continuar<small>${esc(chapterName(s.ch))}</small></span></button>` : `<button class="rp-btn gold big" data-go="new">${IC.play}<span>Empezar la historia</span></button>`}
      <button class="rp-btn" data-go="mode">${IC.gear}<span>Modo: ${s.mode === 'jugar' ? 'Solo jugar' : 'Con idioma'}</span></button></div>`);
    $('[data-r=back]').onclick = close;
    $$('[data-go]').forEach(b => b.onclick = async () => { S('select'); const g = b.dataset.go; if (g === 'mode') { await chooseMode(); title(); } else if (g === 'new') { if (!s.mode) await chooseMode(); s.base = prac(R.P); save(); runChapter(0); } else map(); }); };
  const chooseMode = () => new Promise(res => { const e = document.createElement('div'); e.className = 'rp-conf'; const s = R.S;
    e.innerHTML = `<div class="rp-confb wide"><b>¿Cómo quieres jugar?</b><div class="rp-modes">
      <button data-m="idioma" class="${s.mode !== 'jugar' ? 'on' : ''}"><span class="rp-mk">言</span><b>Con idioma</b><small>Tu ataque Kotodama se carga contestando palabras de ${esc(K.lang ? K.lang(R.P.lang).name : 'tu idioma')} (cuentan como repaso). Los capítulos se abren conforme haces lecciones.</small></button>
      <button data-m="jugar" class="${s.mode === 'jugar' ? 'on' : ''}"><span class="rp-mk">遊</span><b>Solo jugar</b><small>Sin preguntas ni requisitos. El Kotodama se lanza con puntería.</small></button></div></div>`;
    ov.appendChild(e); e.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; save(); S('select'); e.remove(); res(); }); });
  const chapterName = (i) => { const C = D().CHAPTERS[i]; return C ? `Capítulo ${i + 1}: ${C.t}` : 'Epílogo'; };
  // puerta de idioma: en modo idioma, cada capítulo desde el 3 pide lecciones hechas desde que empezaste
  const need = (i) => R.S.mode === 'idioma' ? Math.max(0, (i - 1) * 2) : 0;
  const have = () => Math.max(0, prac(R.P) - (R.S.base || 0));
  // mapa de capítulos (pergamino de las tres noches)
  const map = () => { bgOnly(); music('ginkakuji'); const s = R.S, C = D().CHAPTERS, N = D().NIGHTS;
    const node = (c, i) => { const open = i <= s.ch, lockL = i <= s.ch && have() < need(i), done = i < s.ch; return `<button class="rp-node ${done ? 'done' : ''} ${i === s.ch ? 'cur' : ''} ${open ? '' : 'lock'}" data-c="${i}" style="--c:${c.c || '#c8a04a'}"><span class="rp-nk">${open ? esc(c.kan || '章') : IC.lock}</span><span class="rp-nt"><small>Capítulo ${i + 1} · ${esc(c.place)}</small><b>${open ? esc(c.t) : '???'}</b>${lockL ? `<em>Practica ${need(i) - have()} lección${need(i) - have() === 1 ? '' : 'es'} más</em>` : done ? '<em class="ok">Completado</em>' : i === s.ch ? '<em class="go">¡Sigue aquí!</em>' : ''}<i>Nivel sugerido ${c.lv}</i></span></button>`; };
    mount('rp-map', `<div class="rp-mbg"></div>${top('El Nombre del Silencio', s.mode === 'jugar' ? 'Solo jugar' : 'Con idioma')}
      <div class="rp-tools"><button data-t="team">${IC.team}<span>Escuadrón</span></button><button data-t="shop">${IC.shop}<span>Tienda</span></button><button data-t="tre"><i class="rp-ti">宝</i><span>Tesoros</span></button><button data-t="book">${IC.book}<span>Crónica</span></button><button data-t="mode">${IC.gear}<span>Modo</span></button></div>
      <div class="rp-scroll">${N.map(n => `<section class="rp-night"><h3><span>${esc(n.kan)}</span>${esc(n.t)}<small>${esc(n.sub)}</small></h3><div class="rp-nodes">${C.map((c, i) => c.night === n.id ? node(c, i) : '').join('')}</div></section>`).join('')}
      ${s.ch >= C.length ? `<section class="rp-night"><h3><span>終</span>Fin</h3><div class="rp-nodes"><button class="rp-node done" data-ep><span class="rp-nk">終</span><span class="rp-nt"><b>Ver el epílogo otra vez</b></span></button></div></section>` : ''}</div>`);
    $('[data-r=back]').onclick = title;
    $$('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c; if (i > s.ch) { S('wrong'); K.toast && K.toast('Termina el capítulo anterior'); return; } if (have() < need(i)) { S('wrong'); return gate(i); } S('select'); chapter(i); });
    $$('[data-t]').forEach(b => b.onclick = async () => { S('select'); const t = b.dataset.t; if (t === 'team') squad(map); else if (t === 'shop') shop(map); else if (t === 'tre') treasures(map); else if (t === 'book') chronicle(); else { await chooseMode(); map(); } });
    const ep = $('[data-ep]'); if (ep) ep.onclick = () => runEpilogue();
    const cur = $('.rp-node.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200); };
  const gate = (i) => { const e = document.createElement('div'); e.className = 'rp-conf'; const n = need(i) - have();
    e.innerHTML = `<div class="rp-confb"><span class="rp-mk big">言</span><b>La puerta de las palabras</b><p>Para abrir el capítulo ${i + 1} necesitas practicar <b>${n} lección${n === 1 ? '' : 'es'}</b> más en Mi aventura. Las palabras que aprendes le dan fuerza a tu Kotodama.</p><div><button class="rp-btn ghost" data-n>Ahora no</button><button class="rp-btn" data-y>Ir a practicar</button></div><small class="rp-hint">¿Solo quieres jugar? Cambia el modo en el botón Modo.</small></div>`;
    ov.appendChild(e); e.querySelector('[data-n]').onclick = () => e.remove(); e.querySelector('[data-y]').onclick = () => { close(); setTimeout(() => { try { K._tab && K._tab('path'); } catch (x) { } }, 200); }; };
  // capítulo: lista de momentos (escenas y batallas) y senderos
  const chapter = (i) => { bgOnly(); const s = R.S, C = D().CHAPTERS[i], cur = i === s.ch ? s.st : i < s.ch ? C.beats.length : 0;
    mount('rp-chap', `<div class="rp-chbg" style="--c:${C.c || '#c8a04a'}"><span>${esc(C.kan || '')}</span></div>${top(`Capítulo ${i + 1}`, esc(C.place))}
      <div class="rp-chh"><h2>${esc(C.t)}</h2><p>${esc(C.sum || '')}</p></div>
      <div class="rp-beats">${C.beats.map((b, j) => { const done = j < cur, open = j <= cur; const ic = b.battle ? (b.battle.boss ? IC.boss : IC.sword) : IC.scroll; return `<button class="rp-beat ${done ? 'done' : ''} ${j === cur ? 'cur' : ''} ${open ? '' : 'lock'} ${b.battle && b.battle.boss ? 'boss' : ''}" data-b="${j}"><span class="rp-bi">${open ? ic : IC.lock}</span><span><b>${open ? esc(b.t) : '???'}</b><small>${b.battle ? (b.battle.boss ? 'Jefe' : 'Batalla') + ' · enemigos nivel ' + Math.max(...b.battle.foes.map(f => f[1] || 1)) + (open && b.battle.boss ? weakTxt(b.battle) : '') : 'Historia'}</small></span>${j === cur ? '<em>¡Aquí!</em>' : ''}</button>`; }).join('')}${sealsHTML(i)}</div>
      <div class="rp-chb"><button class="rp-btn" data-x="team">${IC.team}<span>Escuadrón</span></button><button class="rp-btn" data-x="path">${IC.path}<span>Senderos<small>Entrena y gana ryō</small></span></button></div>`);
    $('[data-r=back]').onclick = map;
    $$('[data-b]').forEach(b => b.onclick = () => { const j = +b.dataset.b; if (j > cur) { S('wrong'); return; } S('select'); runBeat(i, j); });
    $('[data-x=team]').onclick = () => { S('select'); squad(() => chapter(i)); }; $('[data-x=path]').onclick = () => { S('select'); paths(i); };
    $$('[data-seal]').forEach(b => b.onclick = () => { const z = D().SEALS[+b.dataset.seal], K2 = D().KEYS[z.key]; if (!s.keys[z.key]) { S('wrong'); sealInfo(z, K2); return; } S('select'); runSeal(z, i); }); };
  // lugares sellados: se abren con una llave que se gana más adelante en la historia
  const weakTxt = (B) => { const E = D().FOES, f = B.foes.map(x => E[x[0]]).find(x => x && x.boss && x.weak); const N = { fire: 'fuego', water: 'agua', bolt: 'rayo', wind: 'viento', slash: 'espada', claw: 'garras', impact: 'sumo', kotodama: 'Kotodama' }; return f ? ' · débil a ' + (N[f.weak] || f.weak) : ''; };
  const sealsHTML = (i) => { const s = R.S, L = (D().SEALS || []).map((z, n) => [z, n]).filter(([z]) => z.ch === i); if (!L.length) return '';
    return `<div class="rp-seals"><h4><span>封</span>Lugares sellados</h4>${L.map(([z, n]) => { const K2 = D().KEYS[z.key], RL = D().RELICS[z.id], has = s.keys[z.key], done = s.seal[z.id];
      return `<button class="rp-beat rp-sealb ${has ? '' : 'lock'} ${done ? 'done' : ''}" data-seal="${n}" style="--c:${K2.c}"><span class="rp-bi">${has ? `<i class="rp-kk">${esc(K2.kan)}</i>` : IC.lock}</span><span><b>${has ? esc(z.t) : 'Sellado'}</b><small>${has ? (done ? 'Tesoro obtenido: ' + esc(RL.n) : 'Guardián nivel ' + Math.max(...z.foes.map(f => f[1])) + ' · tesoro escondido') : 'Necesitas: ' + esc(K2.n) + ' (capítulo ' + (K2.at + 1) + ')'}</small></span></button>`; }).join('')}</div>`; };
  const sealInfo = (z, K2) => { const e = document.createElement('div'); e.className = 'rp-conf'; e.innerHTML = `<div class="rp-confb"><span class="rp-mk big" style="color:${K2.c}">封</span><b>Un lugar sellado</b><p>Todavía no puedes pasar. Necesitas <b>${esc(K2.n)}</b>, que se consigue al terminar el <b>capítulo ${K2.at + 1}</b>. ${esc(K2.d)}</p><div><button class="rp-btn" data-y>Entendido</button></div></div>`; ov.appendChild(e); e.querySelector('[data-y]').onclick = () => { S('back'); e.remove(); }; };
  const runSeal = async (z, i) => { const s = R.S, RL = D().RELICS[z.id]; mount('rp-play', ''); const res = await battle(Object.assign({ sub: 'Lugar sellado', boss: 1 }, z)); if (res.quit) return chapter(i);
    if (!res.win) { await banner('敗', 'Retirada'); return chapter(i); } await reward(z, res, s.seal[z.id] ? .5 : 1);
    if (!s.seal[z.id]) { s.seal[z.id] = 1; if (!(z.id in s.rel)) s.rel[z.id] = ''; save(); await treasure(RL); } chapter(i); };
  const treasure = (RL) => new Promise(res => { mount('rp-play', `<div class="rp-chend tre" style="--c:${RL.c}"><small>Tesoro encontrado</small><span>${esc(RL.kan)}</span><b>${esc(RL.n)}</b><p>${esc(RL.d)}. Equípala a un héroe en <b>Tesoros</b>, en el mapa.</p><button class="rp-btn gold">Seguir</button></div>`); S('fanfare'); $('.rp-btn').onclick = () => { S('select'); res(); }; });
  // tesoros: llaves conseguidas y reliquias para equipar (una por héroe)
  const treasures = (back) => { bgOnly(); const s = R.S, H = D().HEROES, KS = D().KEYS, RS = D().RELICS; let who = avail()[0];
    const draw = () => { const mine = Object.keys(s.rel); mount('rp-shop', `<div class="rp-mbg shop"></div>${top('Tesoros', 'Llaves y reliquias')}
      <div class="rp-tsec"><h4>Llaves</h4><div class="rp-keys">${Object.entries(KS).map(([k, v]) => `<div class="rp-key ${s.keys[k] ? '' : 'no'}" style="--c:${v.c}"><span>${s.keys[k] ? esc(v.kan) : '?'}</span><b>${s.keys[k] ? esc(v.n) : '???'}</b><small>${s.keys[k] ? esc(v.d) : 'Se consigue en el capítulo ' + (v.at + 1)}</small></div>`).join('')}</div></div>
      <div class="rp-tsec"><h4>Reliquias</h4>${mine.length ? `<p class="rp-note">Elige un héroe y toca una reliquia para equipársela.</p><div class="rp-whos">${avail().map(id => `<button class="${id === who ? 'on' : ''}" data-w="${id}">${crest(H[id], 46)}<small>${esc(H[id].n)}</small></button>`).join('')}</div>
      <div class="rp-oms">${mine.map(r => { const v = RS[r], on = s.rel[r]; return `<button class="rp-om ${on === who ? 'on' : ''}" data-rl="${r}" style="--c:${v.c}"><span class="rp-rk">${esc(v.kan)}</span><b>${esc(v.n)}</b><small>${esc(v.d)}</small>${on && H[on] ? `<em>${esc(H[on].n)}</em>` : ''}</button>`; }).join('')}</div>` : '<p class="rp-note">Aún no tienes reliquias. Búscalas en los lugares sellados de cada capítulo.</p>'}</div>`);
      $('[data-r=back]').onclick = back; $$('[data-w]').forEach(b => b.onclick = () => { who = b.dataset.w; S('tap'); draw(); });
      $$('[data-rl]').forEach(b => b.onclick = () => { const r = b.dataset.rl; if (s.rel[r] === who) { s.rel[r] = ''; S('back'); } else { for (const x of Object.keys(s.rel)) if (s.rel[x] === who) s.rel[x] = ''; s.rel[r] = who; S('select'); } save(); draw(); }); };
    draw(); };
  // jugar un momento de la historia; al terminar, avanza al siguiente sin volver al menú
  const runBeat = async (i, j, chain = true) => { const s = R.S, C = D().CHAPTERS[i], b = C.beats[j]; if (!b) return chapter(i);
    mount('rp-play', ''); Stage.make(); if (!Stage.R) return chapter(i); ov.prepend(Stage.cv); R.abort = false;
    const back = document.createElement('button'); back.className = 'rp-home fl'; back.dataset.r = 'back'; back.innerHTML = IC.back + '<small>Salir</small>'; back.onclick = () => { R.abort = true; R.onAdv && R.onAdv(); }; ov.appendChild(back);
    if (b.scene) { music(b.music || C.music || 'ginkakuji'); await playScene(b.scene); if (R.abort) { R.abort = false; return chapter(i); } }
    if (b.battle) { back.remove(); const res = await battle(Object.assign({ place: b.battle.place || C.place0 }, b.battle)); if (res.quit) return chapter(i);
      if (!res.win) { await lost(i, j); return; } await reward(b.battle, res, (i < s.ch || j < s.st) ? .5 : 1);
      if (b.after) { mount('rp-play', ''); Stage.make(); ov.prepend(Stage.cv); await playScene(b.after); } }
    // avanzar
    if (i === s.ch && j === s.st) { s.st++; if (s.st >= C.beats.length) { s.ch++; s.st = 0; } save(); }
    if (!chain) return chapter(i);
    if (j + 1 < C.beats.length) return runBeat(i, j + 1);
    // fin del capítulo
    await chapterEnd(i); if (i + 1 < D().CHAPTERS.length) { if (have() < need(i + 1)) return map(); return runChapter(i + 1); } return runEpilogue(); };
  const runChapter = (i) => { const C = D().CHAPTERS[i]; if (!C) return map(); const s = R.S; return runBeat(i, i === s.ch ? s.st : 0); };
  const chapterEnd = async (i) => { await chapterEnd0(i); const s = R.S; for (const [k, v] of Object.entries(D().KEYS || {})) if (v.at === i && !s.keys[k]) { s.keys[k] = 1; save(); await keyGot(v); } };
  const keyGot = (v) => new Promise(res => { const n = (D().SEALS || []).filter(z => D().KEYS[z.key] === v).length; mount('rp-play', `<div class="rp-chend tre" style="--c:${v.c}"><small>Llave obtenida</small><span>${esc(v.kan)}</span><b>${esc(v.n)}</b><p>${esc(v.d)} Abre ${n} lugar${n === 1 ? '' : 'es'} sellado${n === 1 ? '' : 's'} en capítulos anteriores.</p><button class="rp-btn gold">Seguir</button></div>`); S('fanfare'); $('.rp-btn').onclick = () => { S('select'); res(); }; });
  const chapterEnd0 = (i) => new Promise(res => { const C = D().CHAPTERS[i]; mount('rp-play', `<div class="rp-chend" style="--c:${C.c || '#c8a04a'}"><small>Fin del capítulo ${i + 1}</small><b>${esc(C.t)}</b><span>${esc(C.kan || '')}</span>${i + 1 < D().CHAPTERS.length ? `<p>Siguiente: ${esc(D().CHAPTERS[i + 1].t)}</p>` : ''}<button class="rp-btn gold">Seguir</button></div>`); S('stamp'); $('.rp-btn').onclick = () => { S('select'); res(); }; });
  const runEpilogue = async () => { mount('rp-play', ''); Stage.make(); ov.prepend(Stage.cv); music('ginkakuji'); await playScene(D().EPILOGUE); R.S.fin = 1; save(); mount('rp-play', `<div class="rp-chend fin"><small>Kotodama</small><b>El Nombre del Silencio</b><span>終</span><p>Gracias por escuchar la historia del Monje. Tus héroes te esperan en los Senderos.</p><button class="rp-btn gold">Volver al mapa</button></div>`); $('.rp-btn').onclick = map; };
  const lost = (i, j) => new Promise(res => { mount('rp-play', `<div class="rp-chend lost"><small>Derrota</small><b>El Silencio avanza…</b><p>Sube de nivel en los Senderos, cambia tu formación o compra omamori en la tienda, y vuelve a intentarlo.</p><div class="rp-row"><button class="rp-btn" data-a="re">Reintentar</button><button class="rp-btn ghost" data-a="path">Ir a Senderos</button><button class="rp-btn ghost" data-a="team">Escuadrón</button></div></div>`);
    $$('[data-a]').forEach(b => b.onclick = () => { S('select'); const a = b.dataset.a; res(); if (a === 're') runBeat(i, j); else if (a === 'path') paths(i); else squad(() => chapter(i)); }); });
  // senderos: batallas para entrenar en el lugar del capítulo
  const paths = (i) => { bgOnly(); const C = D().CHAPTERS[Math.min(i, D().CHAPTERS.length - 1)], P = C.paths || [];
    mount('rp-chap', `<div class="rp-chbg" style="--c:${C.c || '#c8a04a'}"><span>道</span></div>${top('Senderos', esc(C.place))}
      <div class="rp-chh"><h2>Senderos de ${esc(C.place)}</h2><p>Sombras sueltas rondan el camino. Pelea para que tus héroes suban de nivel y ganar ryō. Los que no pelean ganan la mitad de experiencia.</p></div>
      <div class="rp-beats">${P.map((p, j) => `<button class="rp-beat" data-p="${j}"><span class="rp-bi">${IC.path}</span><span><b>${esc(p.t)}</b><small>Enemigos nivel ${Math.max(...p.foes.map(f => f[1]))}</small></span></button>`).join('')}</div>`);
    $('[data-r=back]').onclick = () => chapter(i);
    $$('[data-p]').forEach(b => b.onclick = async () => { S('select'); const p = P[+b.dataset.p]; mount('rp-play', ''); const res = await battle(Object.assign({ place: p.place || C.place0, sub: 'Sendero' }, p)); if (res.win) await reward(p, res, 1); else if (!res.quit) { await banner('敗', 'Retirada'); } paths(i); }); };
  // escuadrón: formación de 2 filas × 3 columnas, hasta 5
  const squad = (back) => { bgOnly(); const s = R.S, H = D().HEROES; s.team = s.team || {}; let sel = null;
    const draw = () => { const cell = (r, c) => { const id = Object.keys(s.team).find(k => s.team[k][0] === r && s.team[k][1] === c && avail().includes(k)); const u = id && heroUnit(id); return `<button class="rp-cell ${id ? 'has' : ''} ${sel === id && id ? 'sel' : ''}" data-cell="${r},${c}">${u ? `${crest(H[id], 54)}<b>${esc(u.n)}</b><small>Nv ${u.lv}</small>` : '<i>+</i>'}</button>`; };
      const n = Object.keys(s.team).filter(k => avail().includes(k)).length;
      mount('rp-team', `<div class="rp-mbg"></div>${top('Escuadrón', n + ' de 5 en la formación')}
        <div class="rp-form"><div class="rp-frow"><small>Atrás</small>${[0, 1, 2].map(c => cell(1, c)).join('')}</div><div class="rp-frow"><small>Adelante</small>${[0, 1, 2].map(c => cell(0, c)).join('')}</div><div class="rp-arrow">Enemigos ▸</div></div>
        <p class="rp-note">Los de <b>adelante</b> reciben los golpes cuerpo a cuerpo; los de <b>atrás</b> están protegidos pero las flechas y la magia sí los alcanzan. Toca un héroe y luego una casilla.</p>
        <div class="rp-roster">${avail().map(id => { const u = heroUnit(id), L = lvOf(s.xp[id] || 0), D2 = D(), on = !!s.team[id]; return `<button class="rp-hc ${on ? 'on' : ''} ${sel === id ? 'sel' : ''}" data-h="${id}" style="--c:${u.c}">${crest(H[id], 60)}<div class="rp-hci"><b>${esc(u.n)} <small>${esc(H[id].cls)} · Nv ${u.lv}</small></b><span class="rp-xp"><i style="width:${Math.round(L.rest / L.need * 100)}%"></i></span>
          <span class="rp-st"><i>Vida ${u.max}</i><i>Ataque ${u.atk}</i><i>Defensa ${u.def}</i><i>Magia ${u.mag}</i><i>Rapidez ${u.spd}</i></span>
          <span class="rp-sk">${u.sk.map(k => `<em>${esc(D2.SKILLS[k].n)}</em>`).join('')}${u.pas.map(k => `<em class="p">${esc((D2.PASSIVES[k] || { n: k }).n)}</em>`).join('')}<em class="u">言 ${esc((D2.SKILLS[u.ult] || {}).n || '')}</em>${u.om ? `<em class="o">${esc(D2.OMAMORI[u.om].n)}</em>` : ''}</span></div></button>`; }).join('')}</div>`);
      $('[data-r=back]').onclick = () => { save(); back(); };
      $$('[data-h]').forEach(b => b.onclick = () => { S('tap'); sel = sel === b.dataset.h ? null : b.dataset.h; draw(); });
      $$('[data-cell]').forEach(b => b.onclick = () => { const [r, c] = b.dataset.cell.split(',').map(Number); const here = Object.keys(s.team).find(k => s.team[k][0] === r && s.team[k][1] === c);
        if (!sel) { if (here) { sel = here; S('tap'); draw(); } return; }
        if (here === sel) { if (Object.keys(s.team).length > 1) { delete s.team[sel]; S('back'); } sel = null; save(); return draw(); }
        const cnt = Object.keys(s.team).filter(k => avail().includes(k)).length; if (!s.team[sel] && !here && cnt >= 5) { S('wrong'); K.toast && K.toast('Máximo 5 en la formación'); return; }
        const old = s.team[sel]; if (here) { if (old) s.team[here] = old; else delete s.team[here]; } s.team[sel] = [r, c]; S('select'); sel = null; save(); draw(); }); };
    draw(); };
  // tienda de omamori de Tanuki (un amuleto por héroe)
  const shop = (back) => { bgOnly(); const s = R.S, O = D().OMAMORI, H = D().HEROES; let who = avail()[0];
    const draw = () => { const maxT = 1 + Math.floor(s.ch / 3); mount('rp-shop', `<div class="rp-mbg shop"></div>${top('Tienda de Tanuki', 'Omamori: amuletos de la suerte')}
      <div class="rp-tanu">${crest({ m: 'tanuki', c: '#a0703a', kan: '狸' }, 70)}<p>¡Bienvenido, bienvenido! Cada héroe puede llevar <b>un omamori</b>. Los más poderosos llegan conforme avanzas en la historia.</p></div>
      <div class="rp-whos">${avail().map(id => `<button class="${id === who ? 'on' : ''}" data-w="${id}">${crest(H[id], 46)}<small>${esc(H[id].n)}</small></button>`).join('')}</div>
      <div class="rp-oms">${Object.values(O).map(o => { const lock = o.tier > maxT, mine = s.om[who] === o.id, has = (s.inv[o.id] || 0) > 0; return `<button class="rp-om ${lock ? 'lock' : ''} ${mine ? 'on' : ''}" data-o="${o.id}" style="--c:${o.c}"><span class="rp-omi"><svg viewBox="0 0 40 54"><path d="M20 2c-4 0-6 3-6 5s2 4 6 4 6-2 6-4-2-5-6-5z" fill="none" stroke="#e8c15a" stroke-width="2.4"/><path d="M6 16 Q20 9 34 16 L36 50 Q20 54 4 50 Z" fill="${o.c}" stroke="#2b2340" stroke-width="2.4"/><rect x="11" y="22" width="18" height="22" rx="2" fill="#fffaeb" stroke="#e8c15a" stroke-width="1.6"/><text x="20" y="39" text-anchor="middle" font-size="15" font-weight="900" fill="#2b2340">${o.kan}</text></svg></span><b>${esc(o.n)}</b><small>${esc(o.d)}</small><em>${lock ? 'Pronto' : mine ? 'Lo lleva' : has ? 'Ponérselo' : koban() + o.cost}</em></button>`; }).join('')}</div>`);
      $('[data-r=back]').onclick = back; $$('[data-w]').forEach(b => b.onclick = () => { who = b.dataset.w; S('tap'); draw(); });
      $$('[data-o]').forEach(b => b.onclick = () => { const o = O[b.dataset.o]; if (o.tier > maxT) { S('wrong'); return; } if (s.om[who] === o.id) { delete s.om[who]; S('back'); save(); return draw(); }
        const owned = s.inv[o.id] || 0, inUse = Object.values(s.om).filter(x => x === o.id).length; if (owned <= inUse) { if (s.ryo < o.cost) { S('wrong'); K.toast && K.toast('Te faltan ryō: gana más en los Senderos'); return; } s.ryo -= o.cost; s.inv[o.id] = owned + 1; S('coin'); }
        s.om[who] = o.id; save(); S('select'); draw(); }); };
    draw(); };
  // crónica: los personajes y lo que has vivido
  const chronicle = () => { bgOnly(); const s = R.S, W = D().WHO, H = D().HEROES;
    mount('rp-team', `<div class="rp-mbg"></div>${top('Crónica', 'Personajes de la historia')}
      <div class="rp-chron">${D().CODEX.filter(c => c.at <= s.ch).map(c => { const w = W[c.k] || H[c.k] || {}; return `<div class="rp-cx">${crest({ m: w.m, c: w.c || '#c8a04a', kan: w.kan }, 64)}<div><b>${esc(w.n || c.k)}</b><p>${esc(c.d)}</p></div></div>`; }).join('')}</div>
      <p class="rp-note">Palabras del Kotodama acertadas: <b>${s.words.ok}</b> de ${s.words.n}.</p>`);
    $('[data-r=back]').onclick = map; };

  // ---------------- entrada ----------------
  const open = (P) => { P = P || K.cur(); if (!P) return; if (!D()) { K.toast && K.toast('Cargando la historia…'); return; } if (!T() || !G._fzPjMon) { K.toast && K.toast('Esta aventura necesita gráficos 3D'); return; }
    R.P = P; R.S = st(P); R.fast = +(localStorage.kRpgFast || 1) || 1; R.auto = localStorage.kRpgAuto === '1'; title(); };

  // ---------- control físico (PS5, Xbox, Switch) en escenas y batallas ----------
  // En menús manda gamepad.js (cuadro amarillo). En escenas y batallas: A = avanzar / golpe a tiempo / elegir,
  // cruceta = moverse entre opciones, Y = Kotodama, X = Auto, R1 = velocidad, B = Saltar escena.
  (() => { const G = K.games = K.games || {}; const prev = G.GP_HOOK; const held = {};
    const pressed = (b) => !!b && (b.pressed || b.value > .5); let fi = 0, navT = 0;
    const vis = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().width > 4;
    const mark = (list) => { list.forEach((b, i) => b.classList.toggle('gp-focus', i === fi)); };
    G.GP_HOOK = (gp, k) => { if (!K.rpgOn || !ov || !(ov.classList.contains('rp-play') || ov.classList.contains('rp-bt'))) return prev ? prev(gp, k) : false;
      const h = held[k] || (held[k] = {}), B = gp.buttons || []; const edge = (j) => { const p = pressed(B[j]), was = h[j]; h[j] = p; return p && !was; };
      const e0 = edge(0), e1 = edge(1), e2 = edge(2), e3 = edge(3), e5 = edge(5), e9 = edge(9); let ax = (gp.axes || [])[0] || 0, ay = (gp.axes || [])[1] || 0;
      if (pressed(B[14])) ax = -1; if (pressed(B[15])) ax = 1; if (pressed(B[12])) ay = -1; if (pressed(B[13])) ay = 1;
      const now = performance.now(), dir = Math.abs(ax) > .6 || Math.abs(ay) > .6 ? (Math.abs(ax) > Math.abs(ay) ? Math.sign(ax) : Math.sign(ay)) : 0; const step = dir && now - navT > 220 ? dir : 0; if (step) navT = now; if (!dir) navT = 0;
      const aim = ov.querySelector('.rp-aim'); if (aim) { if (e0 || e3) aim.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; }
      const quiz = [...ov.querySelectorAll('.rp-qo button')].filter(vis); const cmd = [...ov.querySelectorAll('.rp-co')].filter(vis); const conf = [...ov.querySelectorAll('.rp-conf button, .rp-chend .rp-btn, .rp-res .rp-btn')].filter(vis);
      const list = quiz.length ? quiz : cmd.length ? cmd : conf;
      if (list.length) { if (fi >= list.length) fi = 0; if (step) { fi = (fi + step + list.length) % list.length; S('tap'); } mark(list); if (e3 && cmd.length) { const kb = ov.querySelector('.rp-co.kot'); if (kb) { kb.click(); return true; } } if (e0) { const b = list[fi]; fi = 0; b.classList.remove('gp-focus'); b.click(); } }
      else if (e0) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }
      if (e2) { const a = ov.querySelector('#aut'); if (a) a.click(); } if (e5) { const f = ov.querySelector('#spd'); if (f) f.click(); }
      if (e1 || e9) { const sk = ov.querySelector('.rp-skip'); if (sk && vis(sk)) sk.click(); }
      return true; }; })();
  K.rpg = { open, close, _R: R, _S: Stage, _battle: (b) => battle(b), _scene: (s) => playScene(s), _lv: lvOf, _stats: statsAt, _chars: Chars, _run: (i, j) => runBeat(i, j), _ch: (i) => chapter(i), _map: () => map(), _tre: () => treasures(map), _end: (i) => chapterEnd(i) };
})();
