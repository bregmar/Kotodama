// Kotodama: Ajedrez 3D (three.js) con reloj de torneo, contra la compu, en un aparato o cada quien en el suyo.
(() => {
  const { $, $$, esc, sfx } = K;
  const G = K.games = K.games || {};
  const E = window.KOTO_CHESS();
  const T3 = () => window.THREE;

  // ---------- compu en un Worker (no congela la pantalla ni el reloj) ----------
  let WK = null;
  const think = (fen, opt) => new Promise((res) => {
    const local = () => setTimeout(() => { const st = E.fromFEN(fen), m = E.search(st, opt); res(m ? E.uci(m) : null); }, 30);
    try {
      if (!WK) { const src = `const KOTO_CHESS=${window.KOTO_CHESS.toString()};const E=KOTO_CHESS();onmessage=(e)=>{const st=E.fromFEN(e.data.fen);const m=E.search(st,e.data.opt);postMessage(m?E.uci(m):null)}`;
        WK = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }
      WK.onmessage = (e) => res(e.data); WK.onerror = () => { WK = null; local(); }; WK.postMessage({ fen, opt });
    } catch (e) { local(); }
  });
  const ic = (n, c) => window.KICO ? KICO.svg(n, c) : '';
  const dot = (c) => `<i class="ch-dot ${c}"></i>`;
  const LEVELS = [{ n: 'Principiante', i: 'r_ini', k: '初', depth: 1, ms: 300, noise: 160 }, { n: 'Aprendiz', i: 'r_apr', k: '習', depth: 2, ms: 600, noise: 60 }, { n: 'Club', i: 'r_clu', k: '段', depth: 3, ms: 1000, noise: 15 }, { n: 'Maestro', i: 'r_mae', k: '名', depth: 6, ms: 2200, noise: 0 }];

  // ---------- sonidos de madera ----------
  const snd = {
    tock() { if (!sfx.on) return; K.noise(0, .025, .45, 2200); K.tone(240, 0, .07, 'sine', .35, 140); K.tone(900, 0, .02, 'triangle', .05); },
    take() { if (!sfx.on) return; K.noise(0, .04, .6, 2600); K.tone(200, 0, .1, 'sine', .45, 90); K.noise(.09, .03, .3, 3200); K.tone(330, .09, .05, 'sine', .2, 200); },
    castle() { if (!sfx.on) return; snd.tock(); setTimeout(() => snd.tock(), 140); },
    check() { if (!sfx.on) return; K.tone(880, 0, .12, 'triangle', .12); K.tone(1320, .1, .2, 'triangle', .1); },
    lift() { if (!sfx.on) return; K.tone(520, 0, .05, 'sine', .06, 700); },
    press() { if (!sfx.on) return; K.noise(0, .02, .6, 5000); K.tone(1800, 0, .025, 'square', .05); K.tone(160, 0, .06, 'sine', .3, 90); },
    flag() { if (!sfx.on) return;[660, 660, 660].forEach((f, i) => K.tone(f, i * .25, .18, 'square', .08)); },
    dragon() { if (!sfx.on) return; K.noise(0, .05, .5, 1800); K.tone(196, 0, .16, 'sine', .4, 98); [523, 659, 784, 1047].forEach((f, i) => K.tone(f, .08 + i * .07, .22, 'triangle', .07)); },
    bad() { sfx.wrong && sfx.wrong(); }
  };

  // ---------- texturas ----------
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const grain = (g, x, y, w, h, base, dark, n, seed) => {
    g.fillStyle = base; g.fillRect(x, y, w, h); let s = seed || 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let k = 0; k < n; k++) { const yy = y + r() * h, a = .04 + r() * .12, amp = 1 + r() * 4, fr = .01 + r() * .03; g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = .6 + r() * 2.2; g.beginPath();
      for (let xx = x; xx <= x + w; xx += 6) g.lineTo(xx, yy + Math.sin(xx * fr + k) * amp + Math.sin(xx * .003 + k * 2) * amp * 2); g.stroke(); }
    g.restore(); g.globalAlpha = 1;
  };
  const boardTex = (flip) => {
    const S = 1024, c = canvas(S, S), g = c.getContext('2d'), u = S / 9.4, m = .7 * u;
    grain(g, 0, 0, S, S, '#4a2a16', '#1d0f06', 260, 7);
    g.fillStyle = '#c9a25a'; g.fillRect(m - 6, m - 6, 8 * u + 12, 8 * u + 12); g.fillStyle = '#2a170b'; g.fillRect(m - 3, m - 3, 8 * u + 6, 8 * u + 6);
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const light = (r + f) % 2 === 0, x = m + f * u, y = m + r * u;
      g.save(); g.translate(x + (light ? 0 : u), y); if (!light) g.rotate(Math.PI / 2);
      grain(g, 0, 0, u, u, light ? '#e8cf9f' : '#8a5a32', light ? '#b08d5a' : '#4b2c14', 26, 11 + r * 8 + f); g.restore(); }
    g.fillStyle = '#e9d3a8'; g.font = `bold ${Math.round(u * .3)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k < 8; k++) { const fl = 'abcdefgh'[k], rk = String(8 - k);
      g.fillText(fl, m + k * u + u / 2, S - m / 2); g.fillText(rk, m / 2, m + k * u + u / 2);
      g.save(); g.translate(m + k * u + u / 2, m / 2); g.rotate(Math.PI); g.fillText(fl, 0, 0); g.restore();
      g.save(); g.translate(S - m / 2, m + k * u + u / 2); g.rotate(Math.PI); g.fillText(rk, 0, 0); g.restore(); }
    const t = new (T3().CanvasTexture)(c); t.colorSpace = T3().SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const woodTex = (base, dark, rep) => { const c = canvas(512, 512), g = c.getContext('2d'); grain(g, 0, 0, 512, 512, base, dark, 180, 3); const t = new (T3().CanvasTexture)(c); t.colorSpace = T3().SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep, rep); } return t; };
  const envTex = () => { // estudio con ventanas de luz para que las piezas brillen
    const c = canvas(512, 256), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a3a44'); gr.addColorStop(.5, '#14110e'); gr.addColorStop(1, '#2b1d12'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff'; g.globalAlpha = .95; g.fillRect(60, 40, 90, 50); g.fillRect(300, 30, 140, 36); g.globalAlpha = .55; g.fillRect(190, 70, 40, 30); g.fillRect(450, 60, 50, 40); g.globalAlpha = .25; g.fillRect(0, 110, 512, 8);
    const t = new (T3().CanvasTexture)(c); t.mapping = 303; t.colorSpace = T3().SRGBColorSpace; return t;
  };

  // ---------- piezas Staunton torneadas ----------
  const arc = (cy, r, a0, a1, n) => { const o = []; for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; o.push([Math.max(0, r * Math.cos(a)), cy + r * Math.sin(a)]); } return o; };
  const base = (R) => [[0, 0], [R, 0], [R + .012, .025], [R + .005, .06], [R - .03, .085], [R - .022, .11], [R - .06, .14]];
  const lathe = (pts, seg = 40) => {
    const THREE = T3(), pos = [], idx = [], n = pts.length;
    for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); for (const [r, y] of pts) pos.push(r * c, y, r * s); }
    for (let i = 0; i < seg; i++) { const i2 = (i + 1) % seg; for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = i2 * n + j, c = i * n + j + 1, d = i2 * n + j + 1; idx.push(a, c, b, b, c, d); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const earclip = (P) => { // triangula un polígono simple (sentido antihorario)
    const V = P.map((_, i) => i), tris = []; const cross = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
    const inside = (p, a, b, c) => { const d1 = (P[b][0] - P[a][0]) * (p[1] - P[a][1]) - (P[b][1] - P[a][1]) * (p[0] - P[a][0]), d2 = (P[c][0] - P[b][0]) * (p[1] - P[b][1]) - (P[c][1] - P[b][1]) * (p[0] - P[b][0]), d3 = (P[a][0] - P[c][0]) * (p[1] - P[c][1]) - (P[a][1] - P[c][1]) * (p[0] - P[c][0]); return d1 > 0 && d2 > 0 && d3 > 0; };
    let guard = 0; while (V.length > 3 && guard++ < 500) { for (let i = 0; i < V.length; i++) { const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (cross(a, b, c) <= 0) continue; if (V.some(v => v !== a && v !== b && v !== c && inside(P[v], a, b, c))) continue; tris.push([a, b, c]); V.splice(i, 1); break; } }
    if (V.length === 3) tris.push(V.slice()); return tris;
  };
  const KNIGHT = [[-.2, .2], [.19, .2], [.17, .3], [.13, .4], [.12, .5], [.2, .56], [.31, .6], [.37, .64], [.385, .69], [.37, .745], [.3, .79], [.18, .85], [.12, .91], [.1, .97], [.06, 1.0], [.02, .96], [-.03, .985], [-.07, .93], [-.13, .88], [-.19, .8], [-.24, .68], [-.27, .54], [-.27, .4], [-.25, .28]];
  // dragón (variante): cabeza de dragón japonés mirando a +x, boca abierta con su perla, cuerno hacia atrás y crin con picos
  const DRAGON = [[-.21, .2], [.2, .2], [.18, .3], [.15, .42], [.17, .52], [.26, .56], [.37, .575], [.45, .6], [.46, .635], [.36, .65], [.3, .665], [.39, .685], [.48, .705], [.49, .745], [.44, .775], [.36, .785], [.28, .81], [.22, .86], [.16, .92], [.09, 1.04], [-.01, 1.14], [-.07, 1.16], [-.03, 1.09], [.03, .98], [.05, .9], [-.03, .9], [-.1, .87], [-.27, .86], [-.18, .79], [-.31, .72], [-.21, .65], [-.33, .57], [-.24, .5], [-.33, .41], [-.25, .35], [-.27, .27]];
  const extrude = (P, th) => {
    const THREE = T3(), cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    const ring = (sc, z) => P.map(([x, y]) => [cx + (x - cx) * sc, cy + (y - cy) * sc, z]);
    const R = [ring(.86, -th / 2), ring(.97, -th * .38), ring(1, -th * .12), ring(1, th * .12), ring(.97, th * .38), ring(.86, th / 2)], pos = [];
    const tri = (a, b, c) => pos.push(...a, ...b, ...c);
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, a = R[k][i], b = R[k][j], c = R[k + 1][i], d = R[k + 1][j]; tri(a, b, c); tri(b, d, c); } // paredes hacia afuera (antes iban al revés y el caballo se veía hueco desde arriba)
    const tris = earclip(P); for (const [a, b, c] of tris) { tri(R[5][a], R[5][b], R[5][c]); tri(R[0][a], R[0][c], R[0][b]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  };
  let GEO = null;
  const geos = () => {
    if (GEO) return GEO; const THREE = T3();
    GEO = {
      p: [lathe(base(.29).concat([[.2, .17], [.15, .21], [.12, .3], [.1, .37], [.17, .39], [.17, .42], [.095, .44]], arc(.55, .125, -62, 90, 14)))],
      r: [lathe(base(.31).concat([[.24, .17], [.21, .21], [.19, .3], [.2, .54], [.25, .57], [.25, .61], [.265, .62], [.265, .7], [.19, .7], [.19, .66], [0, .66]]))],
      n: [lathe(base(.31).concat([[.24, .17], [.24, .22], [.18, .24], [0, .24]])), extrude(KNIGHT, .3)],
      d: [lathe(base(.32).concat([[.25, .17], [.25, .2], [.21, .215], [.23, .235], [.18, .255], [0, .255]])), extrude(DRAGON, .3)],
      horn: new THREE.ConeGeometry(.035, .24, 14), pearl: new THREE.SphereGeometry(.05, 20, 16), whisk: new THREE.CylinderGeometry(.009, .004, .26, 8),
      b: [lathe(base(.3).concat([[.2, .17], [.14, .23], [.11, .35], [.1, .47], [.17, .49], [.17, .52], [.1, .54], [.12, .59], [.15, .65], [.16, .71], [.14, .78], [.1, .84], [.05, .885], [.03, .9]], arc(.935, .045, -50, 90, 8)))],
      q: [lathe(base(.33).concat([[.23, .17], [.17, .23], [.13, .36], [.11, .55], [.1, .69], [.18, .71], [.18, .74], [.11, .76], [.13, .8], [.18, .88], [.22, .96], [.2, .975], [.14, .955], [.09, .98], [.06, 1.0]], arc(1.05, .06, -55, 90, 10)))],
      k: [lathe(base(.34).concat([[.24, .17], [.18, .23], [.14, .37], [.12, .6], [.11, .77], [.19, .79], [.19, .82], [.12, .84], [.14, .87], [.19, .97], [.2, 1.03], [.16, 1.055], [.1, 1.075], [0, 1.085]]))],
      merlon: new THREE.BoxGeometry(.105, .085, .08), ball: new THREE.SphereGeometry(.032, 12, 10), crossV: new THREE.BoxGeometry(.055, .23, .055), crossH: new THREE.BoxGeometry(.17, .055, .055), slit: new THREE.BoxGeometry(.018, .14, .34)
    };
    return GEO;
  };
  const mats = (env) => { const THREE = T3();
    return { w: new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: .16, metalness: 0, envMap: env, envMapIntensity: 1.1 }),
      b: new THREE.MeshStandardMaterial({ color: 0x15120f, roughness: .12, metalness: .05, envMap: env, envMapIntensity: 1.4 }),
      wa: new THREE.MeshStandardMaterial({ color: 0x9c7a4c, roughness: .3 }), ba: new THREE.MeshStandardMaterial({ color: 0x5a5048, roughness: .3 }) }; };
  const makePiece = (p, M) => {
    const THREE = T3(), g = geos(), w = E.isW(p), t = p.toLowerCase(), mat = w ? M.w : M.b, grp = new THREE.Group();
    const add = (geo, m = mat) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; grp.add(x); return x; };
    g[t].forEach(x => add(x));
    if (t === 'r') for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, x = add(g.merlon); x.position.set(Math.cos(a) * .225, .742, Math.sin(a) * .225); x.rotation.y = -a; }
    if (t === 'q') for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, x = add(g.ball); x.position.set(Math.cos(a) * .205, .985, Math.sin(a) * .205); }
    if (t === 'k') { add(g.crossV).position.y = 1.19; add(g.crossH).position.y = 1.21; }
    if (t === 'b') { const s = add(g.slit, w ? M.wa : M.ba); s.position.set(0, .75, 0); s.rotation.z = .6; s.castShadow = false; }
    if (t === 'd') { // cuernos a los lados, bigotes y la perla en la boca
      for (const z of [-.11, .11]) { const h = add(g.horn); h.position.set(.04, .97, z); h.rotation.set(z > 0 ? .25 : -.25, 0, .95);
        const wh = add(g.whisk); wh.position.set(.36, .69, z * 1.1); wh.rotation.set(z > 0 ? .5 : -.5, 0, -1.05); }
      add(g.pearl, w ? M.wa : M.ba).position.set(.4, .667, 0); }
    if (t === 'n' || t === 'd') grp.rotation.y = w ? Math.PI / 2 : -Math.PI / 2;
    grp.userData.p = p; return grp;
  };

  // ---------- escena 3D ----------
  const sxz = (s) => [E.FL(s) - 3.5, 3.5 - E.RK(s)];
  const Scene3D = (host) => {
    const THREE = T3(), R = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(R.domElement); R.domElement.className = 'ch-cv';
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a120c); sc.fog = new THREE.Fog(0x1a120c, 16, 34);
    const env = envTex(), M = mats(env);
    const cam = new THREE.PerspectiveCamera(36, 1, .1, 100);
    sc.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1a10, .75));
    const sun = new THREE.DirectionalLight(0xfff0dd, 2.1); sun.position.set(-4, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.radius = 3; sc.add(sun);
    const fill = new THREE.PointLight(0xffc98a, 18, 30); fill.position.set(6, 5, -5); sc.add(fill);
    // mesa y tablero
    const table = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: woodTex('#3b2414', '#160b04', 6), roughness: .55 })); table.rotation.x = -Math.PI / 2; table.position.y = -.36; table.receiveShadow = true; sc.add(table);
    const side = new THREE.MeshStandardMaterial({ map: woodTex('#4a2a16', '#1d0f06'), roughness: .35, envMap: env, envMapIntensity: .5 });
    const topM = new THREE.MeshStandardMaterial({ map: boardTex(), roughness: .32, envMap: env, envMapIntensity: .45 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.4, .36, 9.4), [side, side, topM, side, side, side]); board.position.y = -.18; board.receiveShadow = true; board.castShadow = true; sc.add(board);
    // marcas: amarillo = última jugada; verde = a dónde puede ir; rojo = jaque
    const sqGeo = new THREE.PlaneGeometry(.98, .98); sqGeo.rotateX(-Math.PI / 2);
    const yel = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .5, depthWrite: false });
    const last = [new THREE.Mesh(sqGeo, yel), new THREE.Mesh(sqGeo, yel)]; last.forEach(x => { x.visible = false; x.position.y = .003; sc.add(x); });
    const ckc = canvas(128, 128), cg = ckc.getContext('2d'), rg = cg.createRadialGradient(64, 64, 4, 64, 64, 64); rg.addColorStop(0, 'rgba(255,40,30,.95)'); rg.addColorStop(.6, 'rgba(255,40,30,.45)'); rg.addColorStop(1, 'rgba(255,40,30,0)'); cg.fillStyle = rg; cg.fillRect(0, 0, 128, 128);
    const chk = new THREE.Mesh(sqGeo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ckc), transparent: true, depthWrite: false })); chk.visible = false; chk.position.y = .004; sc.add(chk);
    const dotM = new THREE.MeshBasicMaterial({ color: 0x1f8f6a, transparent: true, opacity: .6, depthWrite: false }), dotG = new THREE.CircleGeometry(.15, 24), ringG = new THREE.RingGeometry(.36, .46, 32); dotG.rotateX(-Math.PI / 2); ringG.rotateX(-Math.PI / 2);
    const selM = new THREE.MeshBasicMaterial({ color: 0x1f8f6a, transparent: true, opacity: .28, depthWrite: false }), sel = new THREE.Mesh(sqGeo, selM); sel.visible = false; sel.position.y = .004; sc.add(sel);
    let dots = [];
    const P = {}; let caps = { w: [], b: [] }; const tweens = []; let dirty = 2, view = { yaw: 0, top: false, tilt: null, zoom: 1 }, camT = null, dead = false;
    const place = (o, s) => { const [x, z] = sxz(s); o.position.set(x, 0, z); if (o.userData.p && /[nd]/i.test(o.userData.p)) o.rotation.y = (x < 0 ? 0 : Math.PI) + (E.isW(o.userData.p) ? 1 : -1) * (x < 0 ? .45 : -.45); };
    // dragón en reserva: espera sobre un platito de laca roja en la esquina del marco, a la derecha de su dueño
    const hand = { w: null, b: null }, stands = []; const HS = .78;
    const handPos = (c, up) => c === 'w' ? [4.36, .045 + (up ? .25 : 0), -4.36] : [-4.36, .045 + (up ? .25 : 0), 4.36]; // esquina del marco a la derecha y al fondo de cada jugador (se ve en todas las pantallas)
    const setHand = (st) => { if (st.r == null) { stands.forEach(o => sc.remove(o)); stands.length = 0; } else if (!stands.length) for (const c of ['w', 'b']) {
        const s0 = new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, .045, 40), new THREE.MeshStandardMaterial({ color: 0x5a1208, roughness: .25, envMap: env, envMapIntensity: .8 })), [x, , z] = handPos(c); s0.position.set(x, .022, z); s0.castShadow = s0.receiveShadow = true; sc.add(s0); stands.push(s0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.31, .014, 8, 48), new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: .3, metalness: .7, envMap: env })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .045, z); sc.add(ring); stands.push(ring); }
      for (const c of ['w', 'b']) { const has = !!(st.r && st.r.includes(c === 'w' ? 'D' : 'd'));
        if (has && !hand[c]) { const o = makePiece(c === 'w' ? 'D' : 'd', M); o.scale.setScalar(HS); o.position.set(...handPos(c)); o.rotation.y = c === 'w' ? Math.PI : 0; sc.add(o); hand[c] = o; }
        if (!has && hand[c]) { sc.remove(hand[c]); hand[c] = null; } } dirty = 2; };
    const sync = (st) => { Object.values(P).forEach(o => sc.remove(o)); for (const k in P) delete P[k]; st.b.forEach((p, s) => { if (!p) return; const o = makePiece(p, M); place(o, s); sc.add(o); P[s] = o; }); setHand(st); dirty = 2; };
    const setCaps = (list) => { caps.w.concat(caps.b).forEach(o => sc.remove(o)); caps = { w: [], b: [] }; list.forEach(p => addCap(p, true)); };
    const capPos = (p, i) => { const w = E.isW(p), col = i % 8, row = Math.floor(i / 8); return [w ? -5.35 - row * .55 : 5.35 + row * .55, 0 - .355 + .0, w ? -3.5 + col * .62 : 3.5 - col * .62]; };
    const addCap = (p, instant, from) => { const o = makePiece(p, M); o.scale.setScalar(.62); const arr = caps[E.isW(p) ? 'w' : 'b'], [x, y, z] = capPos(p, arr.length); arr.push(o); sc.add(o);
      if (instant || !from) o.position.set(x, y, z); else { o.position.copy(from); tween(o, [x, y, z], 520, .9); } };
    const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); aimCam(true); };
    const camPos = () => { const a = cam.aspect || 1, tilt = view.tilt != null ? view.tilt : (view.top ? 1.5 : .86), k = Math.max(0, Math.min(1, (tilt - .86) / .64));
      const d = (12.6 * Math.max(1, 1.18 / a) * (1 - k) + 15.5 * Math.max(1, 1.02 / a) * k) * view.zoom;
      return [Math.sin(view.yaw) * Math.cos(tilt) * d, Math.sin(tilt) * d, Math.cos(view.yaw) * Math.cos(tilt) * d + (tilt > 1.45 ? .001 : 0)]; };
    const orbit = (dx, dy, dz) => { camT = null; view.yaw -= dx * .0085; const t0 = view.tilt != null ? view.tilt : (view.top ? 1.5 : .86);
      view.tilt = Math.max(.42, Math.min(1.5, t0 + dy * .006)); if (dz) view.zoom = Math.max(.62, Math.min(1.45, view.zoom * dz));
      cam.position.set(...camPos()); cam.lookAt(0, -.3, 0); dirty = 2; };
    const aimCam = (now) => { const to = camPos(); if (now || !camT) { if (now) { cam.position.set(...to); cam.lookAt(0, -.3, 0); dirty = 2; return; } }
      const from = cam.position.toArray(), y0 = view._y0 != null ? view._y0 : view.yaw; camT = { t0: performance.now(), dur: 900, from, to }; };
    const setView = (yaw, top) => { const y0 = Math.atan2(cam.position.x, cam.position.z); view.yaw = yaw; view.top = top; view.tilt = null; view.zoom = 1; const to = camPos(), r0 = Math.hypot(cam.position.x, cam.position.z), h0 = cam.position.y;
      camT = { t0: performance.now(), dur: 1000, y0, y1: y0 + (((yaw - y0) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI, r0, r1: Math.hypot(to[0], to[2]), h0, h1: to[1] }; };
    // fija la cámara en una posición exacta (tablero bloqueado)
    const pose = (p) => { view.yaw = p.yaw; view.top = !!p.top; view.tilt = p.tilt; view.zoom = p.zoom || 1; camT = null; cam.position.set(...camPos()); cam.lookAt(0, -.3, 0); dirty = 2; };
    const tween = (o, to, dur, hop, done) => { tweens.push({ o, from: o.position.toArray(), to, t0: performance.now(), dur, hop: hop || 0, done }); };
    const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const loop = () => { if (dead) return; requestAnimationFrame(loop); const now = performance.now();
      for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i], k = Math.min(1, (now - tw.t0) / tw.dur), e = ease(k); const p = tw.from.map((v, j) => v + (tw.to[j] - v) * e); p[1] += Math.sin(Math.PI * k) * tw.hop; tw.o.position.set(...p); dirty = 2; if (k >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
      if (camT) { const k = Math.min(1, (now - camT.t0) / camT.dur), e = ease(k); if (camT.y0 != null) { const y = camT.y0 + (camT.y1 - camT.y0) * e, r = camT.r0 + (camT.r1 - camT.r0) * e, h = camT.h0 + (camT.h1 - camT.h0) * e; cam.position.set(Math.sin(y) * r, h, Math.cos(y) * r); } cam.lookAt(0, -.3, 0); dirty = 2; if (k >= 1) camT = null; }
      if (dirty > 0) { R.render(sc, cam); dirty--; } };
    const ro = new ResizeObserver(() => fit()); ro.observe(host); fit(); loop();
    const mark = (lm) => { if (!lm) { last.forEach(x => x.visible = false); } else [lm.f, lm.t].forEach((s, i) => { if (s < 0) { last[i].visible = false; return; } const [x, z] = sxz(s); last[i].position.set(x, .003, z); last[i].visible = true; }); dirty = 2; };
    const check = (s) => { chk.visible = s >= 0; if (s >= 0) { const [x, z] = sxz(s); chk.position.set(x, .005, z); } dirty = 2; };
    const select = (s, ms) => { dots.forEach(d => sc.remove(d)); dots = [];
      Object.entries(P).forEach(([q, o]) => { if (o.userData.up) { o.userData.up = false; tween(o, [o.position.x, 0, o.position.z], 140); } });
      for (const c of ['w', 'b']) { const o = hand[c]; if (o && o.userData.up) { o.userData.up = false; tween(o, handPos(c), 140); } }
      sel.visible = s >= 0; if (s < 0) { dirty = 2; return; } const [x, z] = sxz(s); sel.position.set(x, .004, z); const o = P[s]; if (o) { o.userData.up = true; tween(o, [x, .22, z], 160); }
      (ms || []).forEach(m => { const d = new THREE.Mesh(m.x ? ringG : dotG, dotM); const [a, b] = sxz(m.t); d.position.set(a, .006, b); sc.add(d); dots.push(d); }); dirty = 2; };
    const selectHand = (c, ms) => { select(-1); const o = hand[c]; if (!o) return; o.userData.up = true; tween(o, handPos(c, 1), 160); sel.visible = false;
      (ms || []).forEach(m => { const d = new THREE.Mesh(dotG, dotM); const [a, b] = sxz(m.t); d.position.set(a, .006, b); sc.add(d); dots.push(d); }); dirty = 2; };
    const drop = (st, m) => new Promise((res) => { // el dragón sale de su peana y aterriza en la casilla
      const c = st.w ? 'w' : 'b', o = hand[c]; hand[c] = null; select(-1); if (!o) { const n = makePiece(m.p, M); place(n, m.t); sc.add(n); P[m.t] = n; dirty = 2; res(); return; }
      const [x, z] = sxz(m.t), t0 = performance.now(), r0 = o.rotation.y; place(o, m.t); const r1 = o.rotation.y; o.rotation.y = r0; o.position.set(...handPos(c, o.userData.up)); o.userData.up = false;
      tween(o, [x, 0, z], 760, 1.6, () => { o.scale.setScalar(1); o.rotation.y = r1; P[m.t] = o; snd.dragon(); K.shake && K.shake('#chov .ch-cv', .35); dirty = 2; res(); });
      const spin = () => { const k = Math.min(1, (performance.now() - t0) / 760); o.rotation.y = r0 + (r1 - r0 + Math.PI * 2) * k; o.scale.setScalar(HS + (1 - HS) * k); dirty = 2; if (k < 1) requestAnimationFrame(spin); }; spin(); });
    // ¿tocó el dragón de la peana? devuelve 'w', 'b' o null
    const pickHand = (cx, cy) => { const r = R.domElement.getBoundingClientRect(); let best = null, bd = 1e9; const px = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * r.width + r.left, (1 - p.y) / 2 * r.height + r.top]; };
      const a = px(new THREE.Vector3(sxz(27)[0], 0, sxz(27)[1])), b = px(new THREE.Vector3(sxz(28)[0], 0, sxz(28)[1])), unit = Math.hypot(a[0] - b[0], a[1] - b[1]);
      for (const c of ['w', 'b']) { const o = hand[c]; if (!o) continue; for (const y of [.1, .5]) { const [u, v] = px(new THREE.Vector3(o.position.x, o.position.y + y, o.position.z)), d = Math.hypot(u - cx, v - cy); if (d < bd) { bd = d; best = c; } } }
      return best && bd < unit * .7 ? best : null; };
    const move = (st, m) => m.fl === '@' ? drop(st, m) : new Promise((res) => { // anima la jugada m desde la posición st
      const o = P[m.f]; if (!o) { res(); return; } select(-1); const [x, z] = sxz(m.t), hop = m.p.toLowerCase() === 'n' ? .9 : .18;
      const capSq = m.fl === 'e' ? m.t + (st.w ? 8 : -8) : m.x ? m.t : -1, victim = capSq >= 0 ? P[capSq] : null;
      delete P[m.f];
      const dist = Math.hypot(o.position.x - x, o.position.z - z), dur = Math.min(620, 260 + dist * 60);
      if (m.fl === 'k' || m.fl === 'q') { const rf = m.fl === 'k' ? m.t + 1 : m.t - 2, rt = m.fl === 'k' ? m.t - 1 : m.t + 1, ro = P[rf]; delete P[rf]; if (ro) { P[rt] = ro; const [a, b] = sxz(rt); setTimeout(() => tween(ro, [a, 0, b], 380, .5), 200); } }
      tween(o, [x, 0, z], dur, hop, () => {
        if (victim) { delete P[capSq]; const from = victim.position.clone(); sc.remove(victim); addCap(victim.userData.p, false, from); snd.take(); K.shake && K.shake('#chov .ch-cv', .7); } else if (m.fl === 'k' || m.fl === 'q') snd.castle(); else snd.tock();
        if (m.pr) { sc.remove(o); const np = makePiece(st.w ? m.pr.toUpperCase() : m.pr, M); place(np, m.t); np.scale.setScalar(.01); sc.add(np); P[m.t] = np; const t0 = performance.now(); const grow = () => { const k = Math.min(1, (performance.now() - t0) / 350); np.scale.setScalar(.01 + k * .99 + Math.sin(k * Math.PI) * .25); dirty = 2; if (k < 1) requestAnimationFrame(grow); }; grow(); }
        else P[m.t] = o;
        dirty = 2; res(); });
    });
    // tocar la pantalla: casilla del tablero o pieza (la cabeza de la pieza cuenta para su casilla)
    const pick = (cx, cy, prefer) => {
      const r = R.domElement.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = -(cy - r.top) / r.height * 2 + 1;
      const v = new THREE.Vector3(nx, ny, .5).unproject(cam), dir = v.sub(cam.position).normalize(), t = -cam.position.y / dir.y; let sq = -1;
      if (t > 0) { const x = cam.position.x + dir.x * t, z = cam.position.z + dir.z * t, f = Math.floor(x + 4), rk = Math.floor(4 - z); if (f >= 0 && f < 8 && rk >= 0 && rk < 8) sq = E.SQ(f, rk); }
      if (prefer) { let best = -1, bd = 1e9; const px = (s, y) => { const [a, b] = sxz(s), p = new THREE.Vector3(a, y, b).project(cam); return [(p.x + 1) / 2 * r.width + r.left, (1 - p.y) / 2 * r.height + r.top]; };
        const unit = Math.hypot(...px(27, 0).map((v, i) => v - px(28, 0)[i]));
        for (const s of Object.keys(P).map(Number)) { if (!prefer(s)) continue; for (const y of [.25, .6]) { const [a, b] = px(s, y), d = Math.hypot(a - cx, b - cy); if (d < bd) { bd = d; best = s; } } }
        if (best >= 0 && bd < unit * .55) return best; }
      return sq;
    };
    const scr = (s, y = 0) => { const r = R.domElement.getBoundingClientRect(), [a, b] = sxz(s), p = new THREE.Vector3(a, y, b).project(cam); return [(p.x + 1) / 2 * r.width + r.left, (1 - p.y) / 2 * r.height + r.top]; };
    const dispose = () => { dead = true; ro.disconnect(); try { R.dispose(); R.forceContextLoss && R.forceContextLoss(); } catch (e) { } R.domElement.remove(); };
    const handScr = (c) => { const o = hand[c]; if (!o) return null; const r = R.domElement.getBoundingClientRect(), p = new THREE.Vector3(o.position.x, o.position.y + .4, o.position.z).project(cam); return [(p.x + 1) / 2 * r.width + r.left, (1 - p.y) / 2 * r.height + r.top]; };
    return { scr, handScr, pickHand, selectHand, sync, move, mark, check, select, setView, pose, orbit, setCaps, pick, dispose, view, redraw: () => { dirty = 2; }, P };
  };

  // ---------- reloj de torneo ----------
  const fmt = (ms) => { if (ms <= 0) return '0:00'; const s = ms / 1000; if (s < 10) return '0:0' + s.toFixed(1); const m = Math.floor(s / 60), r = Math.floor(s % 60); if (m >= 60) return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ':' + String(r).padStart(2, '0'); return m + ':' + String(r).padStart(2, '0'); };
  const PRESETS = [[1, 0], [3, 2], [5, 0], [5, 3], [10, 0], [15, 10], [25, 10], [30, 0], [60, 0]];

  // ---------- partida ----------
  let S = null;
  const esSan = (t) => t.replace(/^D/, '竜').replace(/^([KQRBN])/, (a, p) => ({ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' })[p]).replace(/=([QRBN])/, (a, p) => '=' + ({ Q: 'D', R: 'T', B: 'A', N: 'C' })[p]);
  const say = (t, cls = '') => { const m = $('#chmsg'); if (!m) return; m.className = 'ch-msg show ' + cls; m.innerHTML = t; clearTimeout(say.t); say.t = setTimeout(() => { if (m) m.className = 'ch-msg'; }, 2200); };
  const sideOf = (w) => w ? 'w' : 'b';
  const player = (c) => S[c === 'w' ? 'white' : 'black'];
  const humanTurn = () => { const c = sideOf(S.st.w), p = player(c); return p.kind === 'human' && (S.mode !== 'live' || c === S.me); };
  const canMove = () => S && !S.over && !S.busy && !S.off && humanTurn() && !(S.clk && (S.clk.pend || S.clk.paused));
  const glyph = (p) => `<svg viewBox="0 0 45 45" class="ch-g ${E.isW(p) ? 'w' : 'b'}">${GL[p.toLowerCase()]}</svg>`;
  const GL = {
    p: '<circle cx="22.5" cy="14" r="6"/><path d="M16 21h13l-2 4c2 3 4 7 4 10H14c0-3 2-7 4-10z"/><rect x="11" y="35" width="23" height="5" rx="2"/>',
    r: '<path d="M12 8h5v4h3V8h5v4h3V8h5v8l-3 3v12l3 3v1H12v-1l3-3V19l-3-3z"/><rect x="10" y="35" width="25" height="5" rx="2"/>',
    b: '<circle cx="22.5" cy="7" r="3"/><path d="M22.5 10c-6 4-8 10-6 15h12c2-5 0-11-6-15z"/><path d="M17 27h11l2 8H15z"/><rect x="10" y="35" width="25" height="5" rx="2"/><path class="ln" d="M25 14l-5 7"/>',
    n: '<path d="M31 35H14c0-5 2-8 6-11l-1-2c-2 1-6 3-8 2-2-1-2-3-1-5l8-8c1-2 2-4 2-6l3 3c7 1 12 7 12 15 0 5-1 9-4 12z"/><rect x="10" y="35" width="25" height="5" rx="2"/>',
    q: '<path d="M9 14l5 14 3-13 5.5 12L28 15l3 13 5-14-3 17H12z"/><circle cx="9" cy="12" r="2.5"/><circle cx="17" cy="11" r="2.5"/><circle cx="22.5" cy="9" r="2.5"/><circle cx="28" cy="11" r="2.5"/><circle cx="36" cy="12" r="2.5"/><path d="M12 31h21l1 4H11z"/><rect x="10" y="35" width="25" height="5" rx="2"/>',
    d: '<path d="M31 35H14c0-5 2-8 6-11l-1-1.5-6 .5-6.5-.8-1-2.2 6.5-.6-6-2-.5-2.6 6-1.8 4-3.2 1.5-6 1.5 3.5 5-6.5-1.5 8.5 3 1.5 6-1.5-3 5h6l-4 5 5 1-4 4 3 3-4 2z"/><circle cx="9.6" cy="20.6" r="1.7" class="pl"/><rect x="10" y="35" width="25" height="5" rx="2"/>',
    k: '<path d="M21 3h3v4h4v3h-4v4h-3v-4h-4V7h4z"/><path d="M22.5 15c-8 0-12 6-10 15h20c2-9-2-15-10-15z"/><path d="M12 31h21l1 4H11z"/><rect x="10" y="35" width="25" height="5" rx="2"/>'
  };
  G.chGlyph = glyph; G.chGL = GL;

  const plHTML = (c) => { const p = player(c); return `<div class="ch-av ${c}">${p.skin ? `<img src="${esc(p.skin)}" alt="">` : p.kind === 'bot' ? ic(LEVELS[p.lv || 0].i) : esc((p.name || '?')[0])}</div><div class="ch-nm"><b>${esc(p.name)}</b><small>${c === 'w' ? 'Blancas' : 'Negras'}${p.kind === 'bot' ? ' · ' + LEVELS[p.lv || 0].n : ''}</small></div><button class="ch-hand" data-h="${c}" aria-label="Dragón en reserva"></button><div class="ch-caps" data-c="${c}"></div>`; };
  const bottomSide = () => S.view === 'b' ? 'b' : 'w';
  const drawPlayers = () => { const b = bottomSide(), t = b === 'w' ? 'b' : 'w'; $('#chpt').innerHTML = plHTML(t); $('#chpb').innerHTML = plHTML(b); drawCaps(); };
  const hasHand = (c) => !!(S && S.st.r && S.st.r.includes(c === 'w' ? 'D' : 'd'));
  const drawHand = () => $$('.ch-hand').forEach(el => { const c = el.dataset.h, on = hasHand(c); el.classList.toggle('on', on); el.classList.toggle('sel', on && S.selected === -2 && sideOf(S.st.w) === c);
    el.innerHTML = on ? `${glyph(c === 'w' ? 'D' : 'd')}<span>Dragón</span>` : ''; if (!el.onclick) el.onclick = (e) => { e.stopPropagation(); handTap(el.dataset.h); }; });
  const drawCaps = () => { drawHand(); const val = { p: 1, n: 3, b: 3, r: 5, q: 9, d: 8 }; let dw = 0; S.capList.forEach(p => { dw += (E.isW(p) ? -1 : 1) * val[p.toLowerCase()]; });
    $$('.ch-caps').forEach(el => { const c = el.dataset.c, got = S.capList.filter(p => E.isW(p) !== (c === 'w')).sort((a, b) => val[b.toLowerCase()] - val[a.toLowerCase()]); const adv = c === 'w' ? dw : -dw; el.innerHTML = got.map(glyph).join('') + (adv > 0 ? `<em>+${adv}</em>` : ''); });
    $$('.ch-pl').forEach(el => el.classList.toggle('on', !S.over && el.querySelector(`.ch-av.${sideOf(S.st.w)}`) != null)); };
  const drawMoves = () => { const el = $('#chmv'); if (!el) return; let h = ''; S.hist.forEach((x, i) => { if (i % 2 === 0) h += `<span class="n">${Math.floor(i / 2) + 1}.</span>`; h += `<span class="${i === S.hist.length - 1 ? 'last' : ''}">${esc(esSan(x.san))}</span>`; }); el.innerHTML = h || '<span class="muted">Las jugadas aparecen aquí</span>'; el.scrollLeft = el.scrollWidth; el.scrollTop = el.scrollHeight; };
  const hint = (t) => { const h = $('#chhint'); if (h) h.innerHTML = t; };
  const prompt = () => {
    if (!S || S.over) return; const c = sideOf(S.st.w), p = player(c); drawCaps();
    if (S.clk && S.clk.paused) return hint(ic('pausa') + ' Reloj en pausa');
    if (S.clk && S.clk.pend) { const mv = player(c === 'w' ? 'b' : 'w'); const mine = mv.kind === 'human' && (S.mode !== 'live' || (c === 'w' ? 'b' : 'w') === S.me); return hint(mine ? `${ic('reloj')} ${esc(mv.name)}: toca <b>tu botón del reloj</b>` : `Esperando que ${esc(mv.name)} toque el reloj…`); }
    if (p.kind === 'bot') { hint(`${ic(LEVELS[p.lv || 0].i)} ${esc(p.name)} está pensando<span class="ch-think"><i></i><i></i><i></i></span>`); botMove(); return; }
    if (!humanTurn()) return hint(`Turno de ${esc(p.name)}…`);
    hint(`Turno de <b>${esc(p.name)}</b> (${c === 'w' ? 'blancas' : 'negras'})${S.status && S.status.check ? ' · ¡Jaque!' : ''}${hasHand(c) && !S.hist.length ? ` · Toca tu <b>dragón</b> para ponerlo ${S.st.z === 'c' ? 'en el centro' : 'en tu primera fila'}` : ''}`);
  };
  const botMove = async () => {
    if (S.thinking) return; S.thinking = true; const me = S, lv = LEVELS[player(sideOf(S.st.w)).lv || 0], fen = E.toFEN(S.st), t0 = Date.now();
    const u = await think(fen, { depth: lv.depth, ms: lv.ms, noise: lv.noise }); await new Promise(r => setTimeout(r, Math.max(0, 650 - (Date.now() - t0))));
    if (S !== me || S.over) return; S.thinking = false; if (E.toFEN(S.st) !== fen) return; const m = u && E.fromUci(S.st, u); if (m) act({ t: 'mv', u: E.uci(m) });
  };
  const act = (a) => { if (S.mode === 'live' && !a.remote) S.link.send({ t: 'do', a }); apply(a); };
  const apply = async (a) => {
    if (!S || S.dead) return;
    if (a.t === 'mv') { if (S.over) return; const m = E.fromUci(S.st, a.u); if (!m) return; S.busy = true; S.selected = -1;
      const before = S.st, san = E.san(before, m); if (m.x) S.capList.push(m.x); if (m.fl === '@') say(`${glyph(m.p)} ¡Entra el dragón!`, 'gold');
      await S.g.move(before, m); if (!S || S.dead) return;
      S.keys.push(E.key(before)); S.hist.push({ u: a.u, san, fen: E.toFEN(before), caps: S.capList.length - (m.x ? 1 : 0) }); S.st = E.apply(before, m); S.last = m;
      S.g.mark(m); S.status = E.status(S.st, S.keys); S.g.check(S.status.check || (S.status.over && S.status.why === 'mate') ? E.kingSq(S.st.b, S.st.w) : -1); drawMoves();
      if (S.status.check && !S.status.over) { snd.check(); say('¡Jaque!', 'red'); }
      S.busy = false;
      if (S.status.over) return finish(S.status);
      if (S.clk) { S.clk.pend = true; if (S.clk.run == null) S.clk.run = sideOf(before.w); const mover = player(sideOf(before.w)); drawClock();
        if (mover.kind === 'bot') setTimeout(() => { if (S && !S.over && S.clk.pend) act({ t: 'press', c: sideOf(before.w), tm: S.clk.t.slice() }); }, 450); }
      else afterTurn();
      prompt(); return; }
    if (a.t === 'press') { const k = S.clk; if (!k || !k.pend || S.over) return; const mover = sideOf(!S.st.w); if (a.c !== mover) return;
      if (a.tm && a.remote) k.t = a.tm.slice(); const i = mover === 'w' ? 0 : 1; k.t[i] += k.inc * 1000; k.run = mover === 'w' ? 'b' : 'w'; k.pend = false; k.last = performance.now(); snd.press(); drawClock(); afterTurn(); prompt(); return; }
    if (a.t === 'clk') { if (!S.clk) return; Object.assign(S.clk, { t: a.tm.slice(), inc: a.inc, paused: a.paused }); S.clk.last = performance.now(); drawClock(); prompt(); return; }
    if (a.t === 'flag') { if (S.over) return; const loser = a.c, other = loser === 'w' ? 'b' : 'w'; S.clk.t[loser === 'w' ? 0 : 1] = 0; drawClock(); snd.flag();
      finish(E.noMate(S.st.b, other === 'w', S.st.r) ? { over: true, res: '½-½', why: 'tiempo-tablas' } : { over: true, res: other === 'w' ? '1-0' : '0-1', why: 'tiempo' }); return; }
    if (a.t === 'resign') { if (S.over) return; finish({ over: true, res: a.c === 'w' ? '0-1' : '1-0', why: 'abandono' }); return; }
    if (a.t === 'draw') { if (S.over) return; finish({ over: true, res: '½-½', why: 'acuerdo' }); return; }
    if (a.t === 'offer') { if (a.remote) drawOffer(a.c); return; }
    if (a.t === 'nodraw') { if (a.remote) say('No aceptó las tablas'); return; }
    if (a.t === 'bot') { const p = player(a.c); p.kind = 'bot'; p.lv = 1; p.name = p.name + ' (compu)'; drawPlayers(); prompt(); }
  };
  const afterTurn = () => { if (S.mode === 'local' && S.autoTurn && !S.lock && S.white.kind === 'human' && S.black.kind === 'human') { setTimeout(() => { if (S && !S.over) { S.view = sideOf(S.st.w); S.g.setView(S.view === 'b' ? Math.PI : 0, S.top); drawPlayers(); } }, 350); } };
  // tutorial.js: dónde tocar la primera vez (una pieza propia que se puede mover y su casilla), en píxeles de pantalla
  G.CH_TUTO = () => { try { if (!S || S.over || !S.g || !canMove()) return null; const ls = E.legal(S.st); if (!ls.length) return null; const pw = (m) => /p/i.test(String(S.st.b[m.f] || ''));
    const m = (S.selected >= 0 && ls.find(x => x.f === S.selected)) || ls.find(x => pw(x) && Math.abs(x.t - x.f) > 9 && [3, 4].includes(x.f % 8)) || ls.find(pw) || ls[0]; return [S.g.scr(m.f, .35), S.g.scr(m.t, 0)]; } catch (e) { return null; } };
  // dragón en reserva: tocarlo lo levanta y marca dónde puede entrar (S.selected = -2)
  const handTap = (c) => { if (!S || S.over) return; if (!canMove()) { if (S.clk && S.clk.pend) { say(ic('reloj') + ' Primero toca tu botón del reloj'); snd.bad(); } return; }
    if (c !== sideOf(S.st.w) || !hasHand(c)) return; if (S.selected === -2) { S.selected = -1; S.g.select(-1); drawHand(); return; }
    const ms = E.legal(S.st).filter(m => m.fl === '@'); if (!ms.length) { say('Ahora tu dragón no puede entrar: ' + (S.st.z === 'c' ? 'el centro está ocupado' : 'tu primera fila está llena'), 'red'); snd.bad(); return; }
    S.selected = -2; S.g.selectHand(c, ms); snd.lift(); drawHand(); };
  const tap = (ev) => {
    if (!S || S.over) return; const hc = S.st.r ? S.g.pickHand(ev.clientX, ev.clientY) : null; if (hc) return handTap(hc);
    if (!canMove()) { if (S.clk && S.clk.pend) { say(ic('reloj') + ' Primero toca tu botón del reloj'); snd.bad(); } return; }
    const w = S.st.w, mine = (s) => S.st.b[s] && E.isW(S.st.b[s]) === w, from = S.selected === -2 ? -1 : S.selected;
    const s = S.g.pick(ev.clientX, ev.clientY, S.selected !== -1 ? null : mine); if (s < 0) { S.selected = -1; S.g.select(-1); drawHand(); return; }
    if (S.selected === -1 || mine(s)) { if (!mine(s)) return; const ms = E.legal(S.st).filter(m => m.f === s); if (S.selected === s) { S.selected = -1; S.g.select(-1); return; } S.selected = s; S.g.select(s, ms); snd.lift(); drawHand(); return; }
    // destino: si toca una pieza enemiga alta, usa su casilla
    let to = s; const ms = E.legal(S.st).filter(m => m.f === from); if (!ms.some(m => m.t === to)) { const alt = S.g.pick(ev.clientX, ev.clientY, (q) => ms.some(m => m.t === q)); if (ms.some(m => m.t === alt)) to = alt; }
    const opts = ms.filter(m => m.t === to); if (!opts.length) { S.selected = -1; S.g.select(-1); drawHand(); snd.bad(); return; }
    if (opts.length > 1) return promo(w).then(pr => { if (pr && S && !S.over) act({ t: 'mv', u: E.uci(opts.find(m => m.pr === pr)) }); });
    act({ t: 'mv', u: E.uci(opts[0]) });
  };
  const promo = (w) => new Promise((res) => { const ov = document.createElement('div'); ov.className = 'ar-ov dark kp ch-pm'; ov.innerHTML = `<div class="modal center"><h3>¿En qué se convierte tu peón?</h3><div class="ch-promo">${'qrbn'.split('').map(p => `<button data-p="${p}">${glyph(w ? p.toUpperCase() : p)}</button>`).join('')}</div><button class="btn ghost" id="no">Cancelar</button></div>`;
    document.body.appendChild(ov); ov.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { ov.remove(); res(b.dataset.p); }); $('#no', ov).onclick = () => { ov.remove(); S.selected = -1; S.g.select(-1); res(null); }; });
  const drawOffer = (c) => { const ov = document.createElement('div'); ov.className = 'ar-ov dark kp ch-pm'; ov.innerHTML = `<div class="modal center"><h3>${ic('tablas')} ${esc(player(c).name)} ofrece tablas</h3><p>¿Aceptas terminar empatados?</p><div class="grid2"><button class="btn ghost" id="no">Seguir jugando</button><button class="btn" id="si">Aceptar</button></div></div>`;
    document.body.appendChild(ov); $('#si', ov).onclick = () => { ov.remove(); act({ t: 'draw' }); }; $('#no', ov).onclick = () => { ov.remove(); act({ t: 'nodraw' }); }; };
  const WHY = { mate: 'Jaque mate', ahogado: 'Rey ahogado: tablas', material: 'No queda material para dar mate: tablas', 50: 'Regla de las 50 jugadas: tablas', rep: 'Triple repetición: tablas', tiempo: 'Se acabó el tiempo', 'tiempo-tablas': 'Se acabó el tiempo, pero el rival no puede dar mate: tablas', abandono: 'Abandono', acuerdo: 'Tablas de común acuerdo' };
  const finish = (r) => {
    if (S.over) return; S.over = r; S.busy = false; if (S.clk) S.clk.run = null; drawClock(); drawCaps(); hint(WHY[r.why] || '');
    const win = r.res === '1-0' ? 'w' : r.res === '0-1' ? 'b' : null;
    if (r.why === 'mate') { sfx.levelup && sfx.levelup(); setTimeout(() => sfx.fanfare && sfx.fanfare(), 500); } else if (win) snd.check();
    const ess = {}; ['w', 'b'].forEach(c => { const p = player(c); if (p.kind !== 'human' || !p.pid || (S.mode === 'live' && c !== S.me)) return; const P = K.state.profiles[p.pid]; if (!P) return;
      P.games = P.games || {}; const g = P.games.ch = P.games.ch || { n: 0, w: 0, d: 0 }; g.n++; if (win === c) g.w++; if (!win) g.d++;
      ess[c] = G.reward ? G.reward(P, win === c ? 'win' : win ? 'lose' : 'draw', S.hist.length) : 0; K.save(P.id); });
    setTimeout(() => { if (!S || S.dead) return; const ov = document.createElement('div'); ov.className = 'ar-ov dark kp ch-pm ch-endov';
      const title = win ? `¡Ganan las ${win === 'w' ? 'blancas' : 'negras'}!` : 'Tablas', kanji = win ? (r.why === 'mate' ? '詰' : '勝') : '和';
      ov.innerHTML = `<div class="pz-win ch-end ${win ? 'won' : 'draw'}"><div class="pz-conf ch-conf">${Array.from({ length: 26 }, (_, k) => `<i class="c${k % 3}" style="--d:${k * .09}s;--x:${(k * 37) % 100}%;--r:${(k * 47) % 360}deg"></i>`).join('')}</div>
        <div class="ch-crest">${ic(win ? 'trofeo' : 'tablas')}<span>${kanji}</span></div><small class="ch-kick">${win ? 'Victoria' : 'Partida empatada'}</small><h2>${title}</h2><p class="ch-why">${esc(WHY[r.why] || '')}${win ? ' · ' + esc(player(win).name) : ''}</p>
        ${Object.entries(ess).filter(([, v]) => v).map(([c, v]) => `<p class="ch-ess">${ic('brillo')} ${esc(player(c).name)}: <b>+${v}</b> Esencia para sus criaturas</p>`).join('')}
        <div class="grid2" style="margin-top:14px"><button class="btn ghost" id="see">Ver tablero</button><button class="btn" id="ok">Salir</button></div>${S.mode !== 'live' ? `<button class="btn wide gold" id="again" style="margin-top:10px">${ic('girar')} Revancha (se cambian los colores)</button>` : ''}</div>`;
      document.body.appendChild(ov); $('#ok', ov).onclick = () => { ov.remove(); leave(); }; $('#see', ov).onclick = () => ov.remove();
      const ag = $('#again', ov); if (ag) ag.onclick = () => { ov.remove(); const cfg = Object.assign({}, S.cfg, { white: S.cfg.black, black: S.cfg.white }); leave(true); start(cfg); }; }, r.why === 'mate' ? 1300 : 700);
  };
  // reloj
  const clockHTML = () => `<div class="ck3"><div class="ck-case"><div class="ck-top"><button class="ck-b" data-c="w"><i></i></button><span class="ck-mid"></span><button class="ck-b" data-c="b"><i></i></button></div>
      <div class="ck-front"><div class="ck-face" data-f="w"><small>${dot('w')}${esc(S.white.name)}</small><b>0:00</b></div><div class="ck-face" data-f="b"><small>${dot('b')}${esc(S.black.name)}</small><b>0:00</b></div></div><div class="ck-foot"></div></div>
      <div class="ck-tools"><button class="btn sm ghost" id="ckp">${ic('pausa')} Pausa / corregir</button></div></div>`;
  const drawClock = () => { const k = S.clk; if (!k) return; ['w', 'b'].forEach((c, i) => { const f = $(`.ck-face[data-f="${c}"]`); if (!f) return; f.querySelector('b').textContent = fmt(k.t[i]); f.classList.toggle('run', k.run === c && !k.paused && !S.over); f.classList.toggle('low', k.t[i] < 10000);
      const b = $(`.ck-b[data-c="${c}"]`); const up = !S.over && (k.run == null ? c === 'w' : k.run === c); b.classList.toggle('up', up); b.classList.toggle('ready', up && k.pend && sideOf(!S.st.w) === c && player(c).kind === 'human' && (S.mode !== 'live' || c === S.me)); }); };
  const tick = () => { if (!S || S.dead || !S.clk) return; const k = S.clk, now = performance.now(), dt = now - (k.last || now); k.last = now; if (S.off) return drawClock();
    if (k.run && !k.paused && !S.over) { const i = k.run === 'w' ? 0 : 1; k.t[i] -= dt; if (k.t[i] <= 0) { k.t[i] = 0; if (S.mode !== 'live' || k.run === S.me || player(k.run).kind === 'bot') act({ t: 'flag', c: k.run }); else if (k.t[i] <= -1500) apply({ t: 'flag', c: k.run }); } }
    drawClock(); };
  const pressBtn = (c) => { if (!S || !S.clk || S.over) return; const k = S.clk; if (k.paused) return say('El reloj está en pausa');
    const mover = sideOf(!S.st.w); if (!k.pend || c !== mover) { if (c === sideOf(S.st.w) && !k.pend) say('Primero haz tu jugada y luego toca tu botón'); return; }
    const p = player(c); if (p.kind !== 'human' || (S.mode === 'live' && c !== S.me)) return; act({ t: 'press', c, tm: k.t.slice() }); };
  const editClock = () => { const k = S.clk; if (!k) return; const was = k.paused; act({ t: 'clk', tm: k.t.slice(), inc: k.inc, paused: true }); const t = k.t.slice(); let inc = k.inc;
    const ov = document.createElement('div'); ov.className = 'ar-ov dark kp ch-pm';
    const row = (i, c) => `<div class="ck-ed"><b>${dot(c)}${esc(player(c).name)}</b><div class="row"><button class="btn sm ghost" data-a="${i},-60">−1m</button><button class="btn sm ghost" data-a="${i},-10">−10s</button><span class="ck-v" id="v${i}"></span><button class="btn sm ghost" data-a="${i},10">+10s</button><button class="btn sm ghost" data-a="${i},60">+1m</button></div></div>`;
    ov.innerHTML = `<div class="modal center"><h3>${ic('pausa')} Reloj en pausa</h3><p class="small muted">Corrige el tiempo si alguien se equivocó.</p>${row(0, 'w')}${row(1, 'b')}<div class="ck-ed"><b>Incremento por jugada</b><div class="row"><button class="btn sm ghost" data-i="-1">−1s</button><span class="ck-v" id="vi"></span><button class="btn sm ghost" data-i="1">+1s</button></div></div><button class="btn wide" id="go">Reanudar</button></div>`;
    document.body.appendChild(ov); const show = () => { $('#v0', ov).textContent = fmt(t[0]); $('#v1', ov).textContent = fmt(t[1]); $('#vi', ov).textContent = inc + ' s'; };
    ov.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.a.split(',').map(Number); t[i] = Math.max(1000, Math.round(t[i] / 1000) * 1000 + d * 1000); show(); });
    ov.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { inc = Math.max(0, Math.min(60, inc + +b.dataset.i)); show(); });
    $('#go', ov).onclick = () => { ov.remove(); if (S) act({ t: 'clk', tm: t, inc, paused: false }); }; show(); };
  const undo = () => { if (!S || S.mode === 'live' || S.busy || !S.hist.length) return; if (S.over) { const o = document.querySelector('.ar-ov.dark'); o && o.remove(); S.over = null; }
    let n = 1; const lastMover = sideOf(!S.st.w); if (player(lastMover).kind === 'bot' && S.hist.length >= 2) n = 2;
    const h = S.hist[S.hist.length - n]; S.hist.length -= n; S.keys.length -= n; S.st = E.fromFEN(h.fen); S.capList.length = h.caps; S.thinking = false;
    S.last = S.hist.length ? E.fromUci(E.fromFEN(S.hist[S.hist.length - 1].fen), S.hist[S.hist.length - 1].u) : null; S.g.sync(S.st); S.g.setCaps(S.capList); S.g.mark(S.last); S.status = E.status(S.st, S.keys); S.g.check(S.status.check ? E.kingSq(S.st.b, S.st.w) : -1);
    if (S.clk) { S.clk.pend = false; if (S.clk.run) S.clk.run = sideOf(S.st.w); } S.selected = -1; drawMoves(); drawClock(); prompt(); say(ic('deshacer') + ' Jugada deshecha'); };
  // ---------- tablero fijo (bloqueado en una posición) ----------
  const LOCK = 'kotodama_chlock';
  const readLock = () => { try { return JSON.parse(localStorage.getItem(LOCK) || 'null'); } catch (e) { return null; } };
  const baseYaw = () => S.view === 'b' ? Math.PI : 0;
  const lockNudge = () => { const b = $('#chlk'); if (!b) return; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); say(ic('candado') + ' Tablero fijo: toca «Fijo» para poder girarlo'); };
  const setLock = (on, user, saved) => { if (!S) return; const b = $('#chlk'), st = $('#chst');
    if (on && saved) { S.g.pose({ yaw: baseYaw() + (saved.off || 0), tilt: saved.tilt, zoom: saved.zoom, top: saved.top }); S.top = !!saved.top; }
    S.lock = on; const v = S.g.view;
    if (b) { b.classList.toggle('on', on); b.querySelector('span').textContent = on ? 'Fijo' : 'Fijar'; }
    ['#chv', '#cht'].forEach(q => { const x = $(q); if (x) x.classList.toggle('off', on); });
    if (st) st.classList.toggle('locked', on); const rc = $('#chrc'); if (rc && on) rc.classList.remove('on');
    if (on) { const tilt = v.tilt != null ? v.tilt : (v.top ? 1.5 : .86); try { localStorage.setItem(LOCK, JSON.stringify({ on: 1, off: v.yaw - baseYaw(), tilt, zoom: v.zoom, top: !!v.top })); } catch (e) { } }
    else { try { localStorage.removeItem(LOCK); } catch (e) { } }
    if (user) { snd.tock(); say(on ? ic('candado') + ' Tablero fijo en esta posición' : 'Tablero libre: arrastra para girarlo'); } };
  const leave = (quiet) => { if (!S) return; S.dead = true; clearInterval(S.tk); S.re && S.re.stop(); K.live.bar && K.live.bar(null); if (S.mode === 'live') { K.live.forget('ch'); clearInterval(S.sv); if (S.room) K.live.dropHost('ch'); if (!S.over && S.link) S.link.send({ t: 'end' }); } try { S.g.dispose(); } catch (e) { } try { S.link && S.link.close(); S.room && S.room.close(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#chov'); if (o) o.remove(); if (!quiet) (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };

  const start = (cfg) => {
    const THREE = T3(); if (!THREE) return K.toast('No se pudo cargar el 3D');
    S = { cfg, P: cfg.P, mode: cfg.mode, white: Object.assign({}, cfg.white), black: Object.assign({}, cfg.black), me: cfg.me || null, link: cfg.link, room: cfg.room, code: cfg.code,
      st: E.fromFEN(cfg.fen), keys: [], hist: [], capList: [], selected: -1, over: null, busy: false, autoTurn: cfg.mode === 'local', top: false };
    // anfitrión en vivo: guarda la partida cada 2 s por si cierra la app (al volver abre la misma sala)
    if (cfg.mode === 'live' && cfg.room) { const me0 = S; S.sv = setInterval(() => { if (S !== me0 || S.dead) return clearInterval(me0.sv); if (S.over || S.mode !== 'live') { K.live.dropHost('ch'); return; }
      K.live.saveHost('ch', { code: S.code, me: S.me, wire: S.cfg.wire, moves: S.hist.map(h => h.u), clk: S.clk && { t: S.clk.t.slice(), run: S.clk.run, pend: S.clk.pend, inc: S.clk.inc, paused: true } }); }, 2000); }
    // partida en este aparato o contra la compu: autoguardado cada 2 s si cambió algo (guardado.js)
    if (cfg.mode !== 'live' && K.partidas) { const me0 = S; let sig = ''; S.sv = setInterval(() => { if (S !== me0 || S.dead) return clearInterval(me0.sv); const k = S.hist.length + ':' + !!S.over + ':' + (S.clk ? Math.round(S.clk.t[0] / 5000) + ',' + Math.round(S.clk.t[1] / 5000) : ''); if (k === sig) return; sig = k; K.partidas.auto('ch', S); }, 2000); }
    S.view = cfg.mode === 'live' ? cfg.me : (S.white.kind === 'bot' && S.black.kind === 'human') ? 'b' : 'w';
    S.clk = cfg.clock ? { t: [cfg.clock[0] * 60000, cfg.clock[0] * 60000], inc: cfg.clock[1], run: null, pend: false, paused: false, last: performance.now() } : null;
    document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
    const ov = document.createElement('div'); ov.id = 'chov'; ov.className = 'ch kp' + (S.clk ? ' clk' : '');
    ov.innerHTML = `<div class="pz-top"><button class="pz-x" id="chx" aria-label="Salir">✕</button><b>${S.st.r != null ? `<span class="ch-tdg">${glyph('D')}</span>Ajedrez con dragón` : `${ic('caballo')}Ajedrez`}</b>${S.code ? `<span class="pz-code">Sala ${esc(S.code)}</span>` : '<span></span>'}<button class="pz-x" id="chs" aria-label="Sonido">${ic(sfx.on ? 'sonido' : 'mudo')}</button></div>
      <div class="ch-main"><div class="ch-col"><div class="ch-pl" id="chpt"></div><div class="ch-stage" id="chst"><div class="ch-msg" id="chmsg"></div></div><div class="ch-pl" id="chpb"></div></div>
      <div class="ch-panel">${S.clk ? clockHTML() : ''}<div class="pz-hint" id="chhint"></div>
        <div class="ch-btns"><button class="btn sm ghost" id="chlk">${ic('candado')}<span>Fijar</span></button><button class="btn sm ghost" id="chv">${ic('girar')}<span>Girar</span></button><button class="btn sm ghost" id="cht">${ic('brujula')}<span>Vista</span></button>${S.mode !== 'live' && K.partidas ? `<button class="btn sm ghost" id="chg"><span class="gs-disk"></span><span>Guardar</span></button>` : ''}${S.mode !== 'live' ? `<button class="btn sm ghost" id="chu">${ic('deshacer')}<span>Deshacer</span></button>` : ''}<button class="btn sm ghost" id="chd">${ic('tablas')}<span>Tablas</span></button><button class="btn sm ghost" id="chr">${ic('bandera')}<span>Rendirse</span></button></div>
        <div class="ch-moves" id="chmv"></div></div></div>`;
    document.body.appendChild(ov);
    S.g = Scene3D($('#chst')); S.g.sync(S.st); S.g.setView(S.view === 'b' ? Math.PI : 0, false);
    const st = $('#chst'), ptrs = new Map(); let drag = null;
    const custom = () => { const b = $('#chrc'); if (b) b.classList.add('on'); };
    st.addEventListener('pointerdown', (e) => { if (!S) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); try { st.setPointerCapture(e.pointerId); } catch (_) {}
      if (ptrs.size === 1) { S.pd = [e.clientX, e.clientY]; drag = { x: e.clientX, y: e.clientY, moved: false }; } else { S.pd = null; drag = null; } });
    st.addEventListener('pointermove', (e) => { if (!S || !ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId);
      if (S.lock) { ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (drag && !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) { drag.moved = true; S.pd = null; lockNudge(); } return; }
      if (ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); ptrs.set(e.pointerId, [e.clientX, e.clientY]); const [c, d] = [...ptrs.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
        if (d0 > 10 && d1 > 10) { S.g.orbit((e.clientX - prev[0]) / 2, (e.clientY - prev[1]) / 2, d0 / d1); custom(); } return; }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) { drag.moved = true; S.pd = null; st.classList.add('orb'); }
      if (drag.moved) { S.g.orbit(e.clientX - prev[0], e.clientY - prev[1]); custom(); } });
    const up = (e) => { if (!S) return; const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (!ptrs.size) st.classList.remove('orb');
      if (e.type === 'pointerup' && was && S.pd && drag && !drag.moved && Math.hypot(e.clientX - S.pd[0], e.clientY - S.pd[1]) <= 14) tap(e);
      if (!ptrs.size) { drag = null; S.pd = null; } };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', (e) => { e.preventDefault(); if (S && S.lock) return lockNudge(); S && S.g.orbit(0, 0, e.deltaY > 0 ? 1.06 : 1 / 1.06); custom(); }, { passive: false });
    const rc = document.createElement('button'); rc.id = 'chrc'; rc.className = 'ch-rc'; rc.innerHTML = ic('diana') + ' Centrar'; st.appendChild(rc);
    rc.onclick = (e) => { e.stopPropagation(); rc.classList.remove('on'); S.g.setView(S.view === 'b' ? Math.PI : 0, S.top); };
    rc.addEventListener('pointerdown', (e) => e.stopPropagation()); rc.addEventListener('pointerup', (e) => e.stopPropagation());
    if (!S.lock && !localStorage.getItem('kotodama_chorb')) { localStorage.setItem('kotodama_chorb', '1'); const t = document.createElement('div'); t.className = 'ch-orbtip'; t.textContent = 'Arrastra el tablero para girarlo · pellizca para acercar'; st.appendChild(t); setTimeout(() => t.remove(), 4200); }
    $('#chx').onclick = () => { if (S.over || !S.hist.length || window.confirm('¿Salir de la partida?')) leave(); };
    $('#chs').onclick = (e) => { sfx.on = !sfx.on; e.currentTarget.innerHTML = ic(sfx.on ? 'sonido' : 'mudo'); };
    $('#chv').onclick = () => { if (S.lock) return lockNudge(); $('#chrc').classList.remove('on'); S.view = S.view === 'w' ? 'b' : 'w'; if (S.mode === 'local') S.autoTurn = false; S.g.setView(S.view === 'b' ? Math.PI : 0, S.top); drawPlayers(); };
    $('#cht').onclick = () => { if (S.lock) return lockNudge(); $('#chrc').classList.remove('on'); S.top = !S.top; S.g.setView(S.view === 'b' ? Math.PI : 0, S.top); };
    const u = $('#chu'); if (u) u.onclick = undo;
    // Guardar: abre las 5 ranuras de guardado.js (mismo botón que el disquete de arriba)
    const gb = $('#chg'); if (gb) gb.onclick = () => { const d = $('#chov .gs-save'); if (d) d.click(); };
    // Fijar: deja el tablero quieto en la posición actual (no se gira al arrastrar ni al cambiar de turno); se recuerda en este aparato
    $('#chlk').onclick = () => { setLock(!S.lock, true); };
    const lk = readLock(); if (lk && lk.on && S.mode !== 'live') setLock(true, false, lk);
    $('#chr').onclick = () => { if (S.over) return; const c = S.mode === 'live' ? S.me : (player(sideOf(S.st.w)).kind === 'human' ? sideOf(S.st.w) : sideOf(!S.st.w)); if (window.confirm(`¿${player(c).name} se rinde?`)) act({ t: 'resign', c }); };
    $('#chd').onclick = () => { if (S.over) return; const c = S.mode === 'live' ? S.me : sideOf(S.st.w), o = c === 'w' ? 'b' : 'w';
      if (player(o).kind === 'bot') { const ev = E.evaluate(S.st) * (sideOf(S.st.w) === o ? 1 : -1); if (ev < -120 || S.st.h > 30) act({ t: 'draw' }); else say('La compu no acepta tablas todavía'); return; }
      if (S.mode === 'live') { act({ t: 'offer', c }); say('Ofreciste tablas…'); return; } drawOffer(c); };
    if (S.clk) { $$('.ck-b').forEach(b => b.onclick = () => pressBtn(b.dataset.c)); $('#ckp').onclick = editClock; S.tk = setInterval(tick, 100); drawClock(); }
    drawPlayers(); drawMoves(); S.status = E.status(S.st, S.keys); prompt();
  };

  // ---------- en vivo ----------
  // si se corta (iPhone en segundo plano, wifi…): la partida se congela con el reloj parado; quien se unió vuelve solo
  // con el mismo código y los dos aparatos comparan jugadas para quedar iguales
  const wireLive = (link) => { S.link = link; S.off = false; K.live.bar && K.live.bar(null); prompt();
    link.on((m) => { if (!S || S.dead) return; if (m.t === 'do') apply(Object.assign({}, m.a, { remote: true }));
      else if (m.t === 'sync') syncTo(m.moves, m.clk);
      else if (m.t === 'end') { S.ended = true; K.toast('Tu rival salió de la partida'); if (!S.over) leave(); } });
    link.onclose = () => { if (!S || S.dead || S.over || S.ended || S.link !== link) return; S.off = true; say('Se cortó la conexión', 'red'); prompt();
      if (S.room) waitBack(); else { const me = S, P = S.P || {};
        S.re = K.live.rejoin({ code: S.code, hello: { t: 'hi', name: P.name, dev: K.live.dev(), skin: P.id ? skinOf(P) : '' }, onQuit: () => { if (S === me) leave(); },
          onGo: (l2, m) => { if (S !== me || S.dead) { l2.close(); return; } wireLive(l2); syncTo(m.moves, m.clk); l2.send({ t: 'sync', moves: S.hist.map(h => h.u) }); say(ic('envivo') + ' ¡De vuelta en la partida!'); } }); } }; };
  // anfitrión: espera a que su rival vuelva; si tarda, puede seguir contra la compu
  const waitBack = () => { const me = S; const show = (t) => { const b = K.live.bar(`<span>${ic('envivo')} ${t}</span><button data-c>${ic('compu')} Seguir con la compu</button><button data-q>Salir</button>`);
      b.querySelector('[data-q]').onclick = () => { K.live.bar(null); leave(); }; b.querySelector('[data-c]').onclick = () => { K.live.bar(null); if (S !== me) return; S.off = false; S.mode = 'cpu'; S.room && S.room.close(); S.room = null; apply({ t: 'bot', c: S.me === 'w' ? 'b' : 'w' }); }; };
    show(`Esperando a que ${esc(player(S.me === 'w' ? 'b' : 'w').name)} vuelva a la sala ${esc(S.code)}…`); };
  // alguien vuelve a entrar a la sala a media partida
  const resumeRival = (p, m) => { if (!S || S.dead || S.over || S.mode !== 'live' || !S.room) { p.send({ t: 'full' }); return; }
    const o = player(S.me === 'w' ? 'b' : 'w'); if (o.dev ? o.dev !== m.dev && o.name !== m.name : o.name !== m.name) { p.send({ t: 'full' }); return; }
    const old = S.link; S.link = null; if (old) { old.onclose = null; try { old.close(); } catch (e) { } }
    wireLive(p); p.send({ t: 'go', cfg: S.cfg.wire, me: S.me === 'w' ? 'b' : 'w', moves: S.hist.map(h => h.u), clk: S.clk && { t: S.clk.t.slice(), run: S.clk.run, pend: S.clk.pend, inc: S.clk.inc, paused: S.clk.paused } }); say(ic('envivo') + ' ¡Tu rival volvió!'); };
  // deja el tablero igual a la lista de jugadas (si la otra lista es más larga o distinta)
  const syncTo = (moves, clk) => { if (!S || !moves) return; const mine = S.hist.map(h => h.u);
    if (clk && S.clk) { Object.assign(S.clk, { t: clk.t.slice(), run: clk.run, pend: clk.pend, inc: clk.inc, paused: clk.paused }); S.clk.last = performance.now(); }
    if (moves.length <= mine.length && moves.every((u, i) => u === mine[i])) { drawClock && S.clk && drawClock(); prompt(); return; }
    let st = E.fromFEN(S.cfg.fen); S.hist = []; S.keys = []; S.capList = []; let last = null;
    for (const u of moves) { const m = E.fromUci(st, u); if (!m) break; if (m.x) S.capList.push(m.x); S.keys.push(E.key(st)); S.hist.push({ u, san: E.san(st, m), fen: E.toFEN(st), caps: S.capList.length - (m.x ? 1 : 0) }); st = E.apply(st, m); last = m; }
    S.st = st; S.last = last; S.selected = -1; S.busy = false; S.g.sync(S.st); S.g.setCaps(S.capList); S.g.mark(last); S.status = E.status(S.st, S.keys); S.g.check(S.status.check ? E.kingSq(S.st.b, S.st.w) : -1);
    drawMoves(); if (S.clk) drawClock(); if (S.status.over) return finish(S.status); prompt(); };

  // ---------- menús ----------
  const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov kp ch-pm ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };
  const skinOf = (P) => { const g = P.games || {}, a = P.arena && P.arena.coll, c = g.skin && a && a[g.skin]; return c && window.ARENA ? ARENA.img(c) : ''; };
  const me = (P) => ({ name: P.name, pid: P.id, kind: 'human', skin: skinOf(P) });
  const pref = (P) => { P.games = P.games || {}; return P.games.chp = P.games.chp || { lv: 1, clock: null, color: 'w' }; };
  // variante con dragón: VAR = null (clásico) o la entrada del dragón ('' primera fila, 'c' centro; ver DROPZ en chess-engine.js)
  let VAR = null; const varCfg = () => VAR == null ? {} : { fen: E.dragonFEN(VAR), dz: VAR };
  const DZ_TXT = { '': ['Primera fila', 'En vez de mover, lo pones en una casilla libre de tu primera fila (Dragon Chess de Illescas)'], c: ['Casillas del centro', 'En vez de mover, lo pones en una de las 4 casillas del centro que esté libre'] };
  const varTag = () => VAR == null ? '' : `<p class="ch-vtag">${glyph('D')}<span><b>Con dragón</b> · entra en ${DZ_TXT[VAR][0].toLowerCase()}</span></p>`;
  const dragonMenu = (P) => { const pr = pref(P); let dz = pr.dz === 'c' ? 'c' : '';
    const ov = ovl(`<div class="modal pz-menu ch-dmenu"><h3 class="ch-hd"><span class="ch-dgi">${glyph('D')}</span><span>Ajedrez con dragón<small>Cada jugador tiene un dragón guardado</small></span></h3>
      <div class="ch-drule"><div class="ch-dmini">${G.chDiag({ fen: '8/8/8/8/3D4/8/8/8 w - - 0 1', dots: 'd4', last: false })}</div><p>El dragón se mueve como <b>alfil</b> y también salta como <b>caballo</b>. Empieza fuera del tablero: cuando quieras, gastas tu turno en ponerlo.</p></div>
      <p class="small ch-dq">¿Dónde entra el dragón?</p><div class="ch-dz">${Object.entries(DZ_TXT).map(([k, [t, d]]) => `<button data-dz="${k}"><span class="ch-dzb">${G.chDiag({ fen: '8/8/8/8/8/8/8/8 w - - 0 1', hl: k === 'c' ? ['d4', 'e4', 'd5', 'e5'] : ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'], last: false })}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <button class="btn wide ch-opt" id="vsc">${ic('compu')}<span><b>Contra la compu</b><small>La compu también sabe usar su dragón</small></span></button>
      <button class="btn wide blue ch-opt" id="loc">${ic('familia')}<span><b>Dos personas en este aparato</b><small>El tablero gira para quien le toca</small></span></button>
      <button class="btn wide gold ch-opt" id="liv">${ic('envivo')}<span><b>En vivo</b><small>Cada quien en su aparato, con código de sala</small></span></button>
      <button class="btn wide ghost" id="bk" style="margin-top:10px">← Volver</button></div>`);
    const draw = () => ov.querySelectorAll('[data-dz]').forEach(b => b.classList.toggle('on', b.dataset.dz === dz)); draw();
    ov.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => { dz = b.dataset.dz; snd.tock(); draw(); });
    const go = (f) => () => { pr.dz = dz; K.save(P.id); VAR = dz; ov.remove(); f(P); };
    $('#vsc', ov).onclick = go(setupCpu); $('#loc', ov).onclick = go(setupLocal); $('#liv', ov).onclick = go(liveMenu);
    $('#bk', ov).onclick = () => { ov.remove(); G.chessMenu(P); }; };
  const clockPick = (cur) => `<div class="ch-cl"><span class="small">${ic('reloj')} Reloj de torneo</span><div class="ch-chips"><button data-ck="" class="${!cur ? 'on' : ''}">Sin reloj</button>${PRESETS.map(([m, i]) => `<button data-ck="${m},${i}" class="${cur && cur[0] === m && cur[1] === i ? 'on' : ''}">${m}${i ? '+' + i : ''} min</button>`).join('')}</div></div>`;
  const wireClock = (ov, set) => ov.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { ov.querySelectorAll('[data-ck]').forEach(x => x.classList.remove('on')); b.classList.add('on'); set(b.dataset.ck ? b.dataset.ck.split(',').map(Number) : null); });
  G.chessMenu = (P) => {
    const st = P.games && P.games.ch;
    const ov = ovl(`<div class="modal pz-menu"><h3 class="ch-hd">${ic('caballo', 'ch-hdi')}<span>Ajedrez<small>Tablero 3D de madera · piezas Staunton</small></span>${st ? `<span class="ch-rec"><b>${st.w}</b> ganadas<small>${st.n} partidas</small></span>` : ''}</h3><p class="ch-hdp"></p>
      <button class="btn wide ch-opt ch-dragbtn" id="drg"><span class="ch-dgi">${glyph('D')}</span><span><b>Ajedrez con dragón</b><small>Elige dónde entra: primera fila o centro</small></span></button>
      <button class="btn wide ch-opt" id="vsc">${ic('compu')}<span><b>Contra la compu</b><small>Cuatro rangos: 初 · 習 · 段 · 名</small></span></button>
      <button class="btn wide blue ch-opt" id="loc">${ic('familia')}<span><b>Dos personas en este aparato</b><small>El tablero gira para quien le toca</small></span></button>
      <button class="btn wide gold ch-opt" id="liv">${ic('envivo')}<span><b>En vivo</b><small>Cada quien en su aparato, con código de sala</small></span></button>
      <button class="btn wide ghost ch-opt" id="aca">${ic('birrete')}<span><b>Escuela de ajedrez</b><small>Piezas, aperturas, táctica y finales</small></span></button>
      <button class="btn wide ghost" id="cl" style="margin-top:10px">Cerrar</button></div>`);
    $('#cl', ov).onclick = () => ov.remove();
    $('#drg', ov).onclick = () => { ov.remove(); dragonMenu(P); };
    $('#vsc', ov).onclick = () => { VAR = null; ov.remove(); setupCpu(P); };
    $('#loc', ov).onclick = () => { VAR = null; ov.remove(); setupLocal(P); };
    $('#liv', ov).onclick = () => { VAR = null; ov.remove(); liveMenu(P); };
    $('#aca', ov).onclick = () => { ov.remove(); K.academy && K.academy.open(P, 'ajz'); };
  };
  const setupCpu = (P) => { const pr = pref(P); let lv = pr.lv, clock = pr.clock, color = pr.color || 'w';
    const ov = ovl(`<div class="modal pz-menu"><h3>${ic('compu')} Contra la compu</h3>${varTag()}<div class="ch-lv">${LEVELS.map((l, i) => `<button data-lv="${i}"><span>${ic(l.i)}</span><b>${l.n}</b></button>`).join('')}</div>
      <div class="ch-chips" style="margin:10px 0"><button data-co="w">${dot('w')}Blancas</button><button data-co="b">${dot('b')}Negras</button><button data-co="r">${ic('dado')} Al azar</button></div>${clockPick(clock)}
      <div class="grid2" style="margin-top:12px"><button class="btn ghost" id="bk">← Volver</button><button class="btn" id="go">¡Jugar!</button></div></div>`);
    const draw = () => { ov.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', +b.dataset.lv === lv)); ov.querySelectorAll('[data-co]').forEach(b => b.classList.toggle('on', b.dataset.co === color)); };
    ov.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { lv = +b.dataset.lv; draw(); }); ov.querySelectorAll('[data-co]').forEach(b => b.onclick = () => { color = b.dataset.co; draw(); }); wireClock(ov, (v) => clock = v); draw();
    $('#bk', ov).onclick = () => { ov.remove(); VAR != null ? dragonMenu(P) : G.chessMenu(P); };
    $('#go', ov).onclick = () => { Object.assign(pr, { lv, clock, color }); K.save(P.id); ov.remove(); const c = color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : color, bot = { name: 'Compu ' + LEVELS[lv].n, kind: 'bot', lv };
      start(Object.assign({ mode: 'cpu', white: c === 'w' ? me(P) : bot, black: c === 'w' ? bot : me(P), clock }, varCfg())); };
  };
  const setupLocal = (P) => { const ppl = K.order().map(id => K.state.profiles[id]).filter(Boolean); let wId = P.id, bId = (ppl.find(x => x.id !== P.id) || P).id, clock = pref(P).clock;
    const sel = (v, k) => `<select data-k="${k}">${ppl.map(x => `<option value="${x.id}" ${x.id === v ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
    const ov = ovl(`<div class="modal pz-menu"><h3>${ic('familia')} Dos personas, un aparato</h3>${varTag()}<p class="muted small">El tablero gira solo para quien le toca. Con reloj, cada quien toca su botón después de jugar.</p>
      <div class="pz-seats"><label class="pz-seat" style="--a:#f3ead6"><i></i><span>${dot('w')}Blancas</span>${sel(wId, 'w')}</label><label class="pz-seat" style="--a:#222"><i></i><span>${dot('b')}Negras</span>${sel(bId, 'b')}</label></div>${clockPick(clock)}
      <div class="grid2" style="margin-top:12px"><button class="btn ghost" id="bk">← Volver</button><button class="btn" id="go">¡Jugar!</button></div></div>`);
    ov.querySelectorAll('select').forEach(s => s.onchange = () => { if (s.dataset.k === 'w') wId = s.value; else bId = s.value; }); wireClock(ov, (v) => clock = v);
    $('#bk', ov).onclick = () => { ov.remove(); VAR != null ? dragonMenu(P) : G.chessMenu(P); };
    $('#go', ov).onclick = () => { pref(P).clock = clock; ov.remove(); const W = me(K.state.profiles[wId]), B = me(K.state.profiles[bId]); if (wId === bId) B.name += ' (2)'; start(Object.assign({ mode: 'local', white: W, black: B, clock }, varCfg())); };
  };
  // quien creó la sala cerró la app: abre la misma sala con la partida guardada y espera a su rival
  const restoreHost = async (P, sv) => { if (!sv || !sv.wire) { K.live.dropHost('ch'); G.chessMenu(P); return; }
    const room = await K.live.hostBack(sv.code, (p, m) => resumeRival(p, m), () => G.chessMenu(P)); if (!room) return;
    K.live.remember('ch', room.code); start(Object.assign({ mode: 'live', me: sv.me, room, code: room.code, P, wire: sv.wire }, sv.wire)); if (!S) return;
    syncTo(sv.moves, sv.clk); if (!S.link) { S.off = true; prompt(); waitBack(); } };
  const liveMenu = (P) => {
    const ov = ovl(`<div class="modal center pz-menu"><h3>${ic('envivo')} Ajedrez en vivo</h3>${varTag()}<p class="muted">Una persona crea la sala y la otra entra con el código en su aparato.</p>
      ${K.live.backHTML('ch')}<button class="btn wide" id="mk">Crear sala</button><div class="row" style="margin-top:12px;justify-content:center"><input id="cd" maxlength="4" placeholder="CÓDIGO" value="${K.live.recent('ch')}" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;width:150px;font-size:22px;padding:10px;border-radius:14px;border:2px solid var(--line)"><button class="btn blue" id="jn">Entrar</button></div>
      <p class="small muted" id="st"></p><button class="btn ghost" id="bk">← Volver</button></div>`);
    K.live.wireBack(ov, 'ch', (sv) => { ov.remove(); restoreHost(P, sv); }, (c) => { $('#cd', ov).value = c; $('#jn', ov).click(); });
    $('#bk', ov).onclick = () => { ov.remove(); VAR != null ? dragonMenu(P) : G.chessMenu(P); };
    $('#mk', ov).onclick = () => { ov.remove(); hostLobby(P); };
    $('#jn', ov).onclick = async () => { const code = $('#cd', ov).value.trim(); if (code.length < 4) return; $('#st', ov).textContent = 'Conectando…';
      try { const link = await K.live.enter(code); ov.remove(); guestLobby(P, link); } catch (e) { $('#st', ov).textContent = K.live.errText(e); } };
    return ov;
  };
  // invitaciones a la familia (invitar.js): abrir la mesa directo y entrar con el código de una invitación
  G.chHost = (P) => { VAR = null; hostLobby(P); };
  G.chJoin = (P, code) => { VAR = null; const ov = liveMenu(P); $('#cd', ov).value = code; $('#jn', ov).click(); };

  const hostLobby = async (P) => { let room = null, guest = null, link = null, color = 'w', clock = pref(P).clock;
    const ov = ovl(`<div class="modal center pz-menu"><h3>${ic('envivo')} Sala de ajedrez</h3>${varTag()}<div class="ar-code" id="code">····</div><p class="muted small">Dile este código a tu rival. Toca «Entrar» en su aparato.</p>
      <div class="ch-chips" style="margin:8px 0"><button data-co="w">Juego con ${dot('w')}</button><button data-co="b">Juego con ${dot('b')}</button><button data-co="r">${ic('dado')} Al azar</button></div>${clockPick(clock)}
      <p id="who" style="font-weight:800;margin:10px 0">Esperando rival…</p><div class="grid2"><button class="btn ghost" id="bk">Cancelar</button><button class="btn" id="go" disabled>¡Empezar!</button></div><p class="small muted" id="st">Abriendo sala…</p></div>`);
    const draw = () => ov.querySelectorAll('[data-co]').forEach(b => b.classList.toggle('on', b.dataset.co === color)); draw();
    ov.querySelectorAll('[data-co]').forEach(b => b.onclick = () => { color = b.dataset.co; draw(); }); wireClock(ov, (v) => clock = v);
    $('#bk', ov).onclick = () => { link && link.close(); room && room.close(); ov.remove(); G.chessMenu(P); };
    let started = false;
    try { room = await K.live.room((p) => { if (started) { p.on((m) => { if (m.t === 'hi') resumeRival(p, m); }); return; }
        p.on((m) => { if (m.t !== 'hi') return; if (link && link !== p) { if (m.dev && guest && guest.dev === m.dev) { link.onclose = null; try { link.close(); } catch (e) { } } else { p.send({ t: 'full' }); return; } } link = p; guest = { name: m.name, kind: 'human', skin: m.skin || '', dev: m.dev }; $('#who', ov).innerHTML = `${ic('listo')} ${esc(m.name)} está en la sala`; $('#go', ov).disabled = false; sfx.coin(); });
        p.onclose = () => { if (p === link && document.body.contains(ov)) { link = null; guest = null; $('#who', ov).textContent = 'Esperando rival…'; $('#go', ov).disabled = true; } }; });
      $('#code', ov).textContent = room.code; K.inv && K.inv.lobby(ov, 'ch', room.code, P); $('#st', ov).textContent = 'Sala abierta';
    } catch (e) { $('#st', ov).textContent = K.live.errText(e); }
    $('#go', ov).onclick = () => { if (!link) return; pref(P).clock = clock; const c = color === 'r' ? (Math.random() < .5 ? 'w' : 'b') : color, mine = me(P);
      const cfg = Object.assign({ white: c === 'w' ? mine : guest, black: c === 'w' ? guest : mine, clock }, varCfg()); link.send({ t: 'go', cfg, me: c === 'w' ? 'b' : 'w' }); ov.remove(); started = true; K.live.remember('ch', room.code);
      start(Object.assign({ mode: 'live', me: c, link, room, code: room.code, P, wire: cfg }, cfg)); wireLive(link); };
  };
  const guestLobby = (P, link) => { const ov = ovl(`<div class="modal center pz-menu"><h3>${ic('envivo')} Sala ${esc(link.code)}</h3><p class="muted small">Ya estás dentro. Espera a que tu rival toque «Empezar».</p><button class="btn ghost" id="bk">Salir</button></div>`);
    $('#bk', ov).onclick = () => { link.close(); ov.remove(); G.chessMenu(P); };
    link.on((m) => { if (m.t === 'full') { K.toast('La sala ya está ocupada'); link.close(); ov.remove(); }
      else if (m.t === 'go') { ov.remove(); K.live.remember('ch', link.code); start(Object.assign({ mode: 'live', me: m.me, link, code: link.code, P }, m.cfg)); wireLive(link); if (m.moves) { syncTo(m.moves, m.clk); link.send({ t: 'sync', moves: S.hist.map(h => h.u) }); } } });
    link.onclose = () => { if (document.body.contains(ov)) { K.toast('La sala se cerró'); ov.remove(); } };
    link.send({ t: 'hi', name: P.name, dev: K.live.dev(), skin: skinOf(P) });
  };

  // ---------- diagramas 2D para la escuela (amarillo = jugada que se explica) ----------
  G.chDiag = (o = {}) => {
    let st, last = null; if (o.moves != null) { const r = E.play(o.moves, o.fen); st = r.st; last = r.last; } else st = E.fromFEN(o.fen);
    const flip = !!o.flip, X = (s) => (flip ? 7 - E.FL(s) : E.FL(s)) * 45, Y = (s) => (flip ? E.RK(s) : 7 - E.RK(s)) * 45, c = (n) => E.parse(n);
    let h = `<svg viewBox="-12 0 372 372" class="ch-dg">`;
    for (let s = 0; s < 64; s++) h += `<rect x="${X(s)}" y="${Y(s)}" width="45" height="45" fill="${(E.FL(s) + E.RK(s)) % 2 ? '#ecd5a8' : '#a8743f'}"/>`;
    const hl = (o.hl || []).map(c).concat(last && o.last !== false ? [last.f, last.t] : []); hl.forEach(s => h += `<rect x="${X(s)}" y="${Y(s)}" width="45" height="45" fill="#ffd23f" opacity=".7"/>`);
    (o.red || []).map(c).forEach(s => h += `<rect x="${X(s)}" y="${Y(s)}" width="45" height="45" fill="#ff3b30" opacity=".45"/>`);
    for (let k = 0; k < 8; k++) { h += `<text x="${k * 45 + 22.5}" y="370" class="cd">${'abcdefgh'[flip ? 7 - k : k]}</text><text x="-6" y="${k * 45 + 27}" class="cd">${flip ? k + 1 : 8 - k}</text>`; }
    st.b.forEach((p, s) => { if (p) h += `<g transform="translate(${X(s)},${Y(s)})" class="ch-g ${E.isW(p) ? 'w' : 'b'}">${GL[p.toLowerCase()]}</g>`; });
    if (o.dots) { const s0 = c(o.dots); E.legal(Object.assign({}, st, { w: E.isW(st.b[s0]) })).filter(m => m.f === s0).forEach(m => h += `<circle cx="${X(m.t) + 22.5}" cy="${Y(m.t) + 22.5}" r="${m.x ? 19 : 7}" fill="${m.x ? 'none' : '#1f8f6a'}" stroke="${m.x ? '#1f8f6a' : 'none'}" stroke-width="4" opacity=".75"/>`); }
    (o.arrows || []).forEach(([a, b]) => { const A = c(a), B = c(b), x1 = X(A) + 22.5, y1 = Y(A) + 22.5, x2 = X(B) + 22.5, y2 = Y(B) + 22.5, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, ex = x2 - ux * 14, ey = y2 - uy * 14;
      h += `<g opacity=".85"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="#ffb000" stroke-width="9" stroke-linecap="round"/><path d="M${x2} ${y2}L${ex - uy * 13} ${ey + ux * 13}L${ex + uy * 13} ${ey - ux * 13}z" fill="#ffb000"/></g>`; });
    return h + '</svg>';
  };
  G.chess = { E, LEVELS, start, think }; G._chS = () => S;
  // autoguardado y 5 partidas guardadas (guardado.js)
  K.partidas && K.partidas.reg('ch', { n: 'Ajedrez', ico: 'chess', ov: 'chov', menu: 'chessMenu', cur: () => S, skip: (s) => s.mode === 'live', over: (s) => !!s.over,
    snap: (s) => ({ cfg: { mode: s.cfg.mode, white: s.cfg.white, black: s.cfg.black, clock: s.cfg.clock || null, fen: s.cfg.fen }, moves: s.hist.map(h => h.u), clk: s.clk && { t: s.clk.t.slice(), run: s.clk.run, pend: s.clk.pend, inc: s.clk.inc, paused: true } }),
    meta: (s) => ({ t: (s.st.r != null ? 'Ajedrez con dragón' : 'Ajedrez') + (s.mode === 'cpu' ? ' contra la compu' : ' en este aparato'), sub: `Jugada ${Math.floor(s.hist.length / 2) + 1} · mueven ${s.st.w ? 'blancas' : 'negras'}`, fen: E.toFEN(s.st),
      pl: [{ n: s.white.name, c: '#f3ead6' }, { n: s.black.name, c: '#222' }] }),
    open: (d, P) => { start(Object.assign({ P }, d.cfg)); if (!S) return; syncTo(d.moves || [], d.clk); } });
})();
